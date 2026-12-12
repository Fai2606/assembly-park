import * as T from '../vendor/three.module.min.js';
import { clearanceAt, frameAt, loopRun, trackLength, tunnels } from './track.js?v=4';
import { loadScenery, paintedRamp } from './scenery.js?v=4';
import { buildParade } from './parade.js?v=4';

const { PI, sin, cos } = Math;
const TAU = PI * 2;
const Y = new T.Vector3(0, 1, 0);
const v = (x, y, z) => new T.Vector3(x, y, z);
const sphere = new T.SphereGeometry(1, 16, 12);
const cube = new T.BoxGeometry(1, 1, 1);
const cylinder = new T.CylinderGeometry(1, 1, 1, 12);
const gem = new T.IcosahedronGeometry(1, 0);
const matrix = new T.Matrix4();
const dummy = new T.Object3D();
const zeroRotation = new T.Quaternion();

const colors = {
  petrol: 0x148875, iron: 0x422997, black: 0x29214f, zinc: 0x6262a5,
  copper: 0xf7753c, rail: 0xd94136, rust: 0xf68956, blue: 0x2f71ce,
  glass: 0x169e89, cyan: 0x61d7cd, sulfur: 0xf3be34, vermilion: 0xea5244,
  bone: 0xf6e6ae, white: 0xfff3d0,
};
const material = (color, options = {}) => new T.MeshToonMaterial({ color, gradientMap: paintedRamp, ...options });
const materials = Object.fromEntries(Object.entries(colors).map(([name, color]) => [name, material(color)]));
const bulbs = Object.fromEntries(['copper', 'sulfur', 'cyan', 'white', 'blue'].map(name => [
  name, material(colors[name], { emissive: colors[name], emissiveIntensity: .45 }),
]));

function randomSource(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function mesh(parent, geometry, surface, position, scale) {
  const object = new T.Mesh(geometry, surface);
  object.position.copy(position);
  if (scale) object.scale.set(...scale);
  parent.add(object);
  return object;
}

function pipe(parent, points, radius, surface, segments = 28) {
  const path = new T.CatmullRomCurve3(points);
  return mesh(parent, new T.TubeGeometry(path, segments, radius, 8, false), surface, v(0, 0, 0));
}

function frameMatrix(quaternion, frame) {
  matrix.makeBasis(frame.right, frame.up, frame.forward.clone().negate());
  quaternion.setFromRotationMatrix(matrix);
}

function makeBatch(scene) {
  const batches = new Map();
  return {
    add(geometry, surface, position, scale, quaternion = zeroRotation) {
      const cell = [position.x, position.y, position.z].map(value => Math.floor(value / 110)).join(',');
      const key = geometry.id + ':' + surface.id + ':' + cell;
      if (!batches.has(key)) batches.set(key, { geometry, surface, matrices: [] });
      dummy.position.copy(position);
      dummy.scale.set(...scale);
      dummy.quaternion.copy(quaternion);
      dummy.updateMatrix();
      batches.get(key).matrices.push(dummy.matrix.clone());
    },
    flush() {
      for (const { geometry, surface, matrices } of batches.values()) {
        const instances = new T.InstancedMesh(geometry, surface, matrices.length);
        matrices.forEach((transform, index) => instances.setMatrixAt(index, transform));
        instances.instanceMatrix.needsUpdate = true;
        scene.add(instances);
      }
    },
  };
}

function strut(batch, start, end, radius, surface) {
  const axis = end.clone().sub(start);
  const rotation = new T.Quaternion().setFromUnitVectors(Y, axis.clone().normalize());
  batch.add(cylinder, surface, start.clone().lerp(end, .5), [radius, axis.length(), radius], rotation);
}

function setSky(scene) {
  const sky = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: {
      zenith: { value: new T.Color(0x1076ce) },
      horizon: { value: new T.Color(0x61bee9) },
      nadir: { value: new T.Color(0x309fd8) },
      halo: { value: new T.Color(0xffedbd) },
    },
    vertexShader: `
      varying vec3 direction;
      void main() {
        direction = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 zenith, horizon, nadir, halo;
      varying vec3 direction;
      void main() {
        vec3 ray = normalize(direction);
        vec3 c = mix(horizon, zenith, smoothstep(-0.05, 0.66, ray.y));
        c = mix(c, nadir, smoothstep(0.04, 0.84, -ray.y));
        float sun = max(0.0, dot(ray, normalize(vec3(-0.57, 0.39, -0.7))));
        c = mix(c, halo, pow(sun, 14.0) * 0.075 + smoothstep(0.9991, 0.9994, sun) * 0.84);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  mesh(scene, new T.SphereGeometry(695, 32, 20), sky, v(60, 22, 0)).renderOrder = -10;
  scene.fog = new T.FogExp2(0x7ec8ef, .00148);
  scene.add(new T.HemisphereLight(0xfff4df, 0x8e95df, 1.52));
  const key = new T.DirectionalLight(0xfff1d2, 1.85);
  key.position.set(-90, 145, 80);
  scene.add(key);
  const rim = new T.DirectionalLight(0x95caff, .59);
  rim.position.set(135, 90, -30);
  scene.add(rim);
}

function cloud(scene, textures, position, scale, random, variant = 0) {
  const puff = new T.Sprite(textures[variant % textures.length]);
  puff.position.copy(position);
  puff.scale.set(scale * (2.7 + random() * .5), scale * (1.45 + random() * .39), 1);
  scene.add(puff);
  return puff;
}

function ring(parent, radius, tube, surface, position, rotation) {
  const torus = mesh(parent, new T.TorusGeometry(radius, tube, 10, 64), surface, position);
  if (rotation) torus.rotation.set(...rotation);
  return torus;
}

function makeTrack(scene, batch) {
  const railSegments = Math.ceil(trackLength * 1.3);
  const frames = Array.from({ length: railSegments }, (_, i) => frameAt(trackLength * i / railSegments));
  const sampledRail = (side, below, radius, surface) => {
    const points = frames.map(({ point, right, up }) => point.clone().addScaledVector(right, side).addScaledVector(up, below));
    const path = new T.CatmullRomCurve3(points, true);
    mesh(scene, new T.TubeGeometry(path, railSegments, radius, 8, true), surface, v(0, 0, 0));
  };
  sampledRail(-1.03, .04, .158, materials.rail);
  sampledRail(1.03, .04, .158, materials.rail);
  sampledRail(-1.03, .151, .056, materials.rust);
  sampledRail(1.03, .151, .056, materials.rust);
  sampledRail(0, -.43, .28, materials.iron);
  const tieCount = Math.ceil(trackLength / 1.8);
  const frame = {};
  const rotation = new T.Quaternion();
  for (let i = 0; i < tieCount; i++) {
    frameAt(i * trackLength / tieCount, frame);
    frameMatrix(rotation, frame);
    batch.add(cube, i % 4 === 0 ? materials.sulfur : materials.bone,
      frame.point.clone().addScaledVector(frame.up, -.09), [2.5, .15, .38], rotation);
    if (i % 4 === 0) {
      const keel = frame.point.clone().addScaledVector(frame.up, -.46);
      strut(batch, keel, frame.point.clone().addScaledVector(frame.right, -.95), .072, materials.petrol);
      strut(batch, keel, frame.point.clone().addScaledVector(frame.right, .95), .072, materials.petrol);
    }
  }

  for (let i = 0; i < Math.floor(trackLength / 15); i++) {
    const distance = 10 + i * 15;
    if (distance > loopRun.start - 11 && distance < loopRun.end + 10) continue;
    if (tunnels.some(tunnel => distance > tunnel.start - 3 && distance < tunnel.end + 3)) continue;
    frameAt(distance, frame);
    const center = frame.point.clone().addScaledVector(frame.up, -.55);
    const foot = center.clone().add(v(0, -10 - 6 * (i % 3), 0));
    const left = center.clone().addScaledVector(frame.right, -1.2);
    const right = center.clone().addScaledVector(frame.right, 1.2);
    strut(batch, left, foot, .17, materials.iron);
    strut(batch, right, foot, .17, materials.iron);
    if (i % 2 === 0) {
      batch.add(sphere, materials.glass, foot, [.49, .68, .49]);
      batch.add(sphere, materials.sulfur, foot.clone().add(v(0, -.8, 0)), [.22, .3, .22]);
    }
  }
}

function createTunnel(scene, batch, tunnel, dark) {
  const panelCount = 16;
  const slices = Math.ceil((tunnel.end - tunnel.start) / 1.55);
  const radius = dark ? 5.5 : 6.2;
  const shade = document.createElement('canvas');
  shade.width = shade.height = 256;
  const c = shade.getContext('2d');
  c.fillStyle = '#fff6df';
  c.fillRect(0,0,256,256);
  c.fillStyle = dark ? '#e9a34e' : '#bc76c5';
  for (let row = -1; row < 9; row++) for (let column = -1; column < 9; column++) {
    const x=column*32+(row%2)*16, y=row*32;
    c.beginPath();
    if (dark) {
      c.moveTo(x,y-6);c.lineTo(x+5,y);c.lineTo(x,y+6);c.lineTo(x-5,y);
    } else c.arc(x,y,6.5,0,TAU);
    c.fill();
  }
  const map = new T.CanvasTexture(shade);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.anisotropy = 4;
  const tunnelMats = (dark ? [0xd74e47, 0x63349f, 0xda883a, 0x6240b3] : [0x8751cb, 0x2a91a7, 0xf5c758, 0xb94297])
    .map(color => material(color, { map, side: T.DoubleSide, emissive: color, emissiveIntensity: .15 }));
  const panelVertices = [];
  const uv = [];
  const indices = [];
  const rings = [];
  for (let slice = 0; slice <= slices; slice++) {
    const part = slice / slices;
    const distance = T.MathUtils.lerp(tunnel.start, tunnel.end, part);
    const frame = frameAt(distance);
    const center = frame.point.clone().addScaledVector(frame.up, 1.9);
    const flare = 1 + .29 * Math.max(0, 1 - Math.min(part, 1 - part) * 12);
    const row = [];
    for (let facet = 0; facet <= panelCount; facet++) {
      const angle = TAU * facet / panelCount;
      const vertex = center.clone().addScaledVector(frame.right, cos(angle) * radius * flare)
        .addScaledVector(frame.up, sin(angle) * radius * flare);
      row.push(vertex);
      panelVertices.push(vertex.x, vertex.y, vertex.z);
      uv.push(facet * .35, part * (tunnel.end - tunnel.start) * .16);
    }
    rings.push(row);
    const entrance = slice === 0 || slice === slices;
    if (entrance) {
      const angle = new T.Quaternion();
      frameMatrix(angle, frame);
      for (let stripe = 0; stripe < 5; stripe++) {
        const rim = ring(scene, radius * flare + stripe * .34, .22,
          [materials.bone, materials.copper, materials.iron, materials.glass, materials.sulfur][stripe],
          center.clone().addScaledVector(frame.forward, stripe * (slice ? -.145 : .145)));
        rim.quaternion.copy(angle);
      }
    }
    if (slice % (dark ? 5 : 3) === 0 || entrance) {
      const rib = dark ? materials.copper : materials.bone;
      const glow = dark ? [bulbs.copper, bulbs.blue, bulbs.cyan][Math.floor(slice / 5) % 3] : bulbs.sulfur;
      for (let facet = 0; facet < panelCount; facet++) {
        strut(batch, row[facet], row[facet + 1], entrance ? .23 : .105, rib);
        if (facet % 2 === 0) {
          const bulb = row[facet].clone().lerp(center, .065);
          batch.add(sphere, materials.iron, bulb, [.26, .26, .26]);
          batch.add(sphere, glow, bulb.clone().lerp(center, .03), [.145, .145, .145]);
        }
      }
    }
  }
  const geometry = new T.BufferGeometry();
  for (let facet = 0; facet < panelCount; facet++) {
    const offset = indices.length;
    for (let slice = 0; slice < slices; slice++) {
      const a = slice * (panelCount + 1) + facet;
      const b = a + panelCount + 1;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
    geometry.addGroup(offset, indices.length - offset, (facet + 1) % tunnelMats.length);
  }
  geometry.setAttribute('position', new T.Float32BufferAttribute(panelVertices, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  mesh(scene, geometry, tunnelMats, v(0, 0, 0));
  for (const facet of [1, 4, 6, 10, 13]) {
    const path = rings.map(row => row[facet].clone().lerp(row[(facet + 8) % panelCount], .04));
    pipe(scene, path, .071, facet % 2 ? materials.black : dark ? bulbs.cyan : bulbs.sulfur, slices * 2);
  }
  for (let i = 1; i < slices; i++) {
    const frame = frameAt(tunnel.start + i / slices * (tunnel.end - tunnel.start));
    const rotation = new T.Quaternion();
    frameMatrix(rotation, frame);
    for (const side of [-1, 1]) {
      const mount = frame.point.clone().addScaledVector(frame.right, side * 2.17).addScaledVector(frame.up, .12);
      batch.add(cube, materials.iron, mount, [.65, .18, 1.43], rotation);
      if (i % 3 === 0) {
        batch.add(cube, side < 0 ? bulbs.copper : bulbs.cyan, mount.clone().addScaledVector(frame.up, .11), [.17, .07, .65], rotation);
      }
    }
  }
  if (dark) {
    for (let i = 5; i < slices; i += 5) {
      const frame = frameAt(tunnel.start + i / slices * (tunnel.end - tunnel.start));
      const mount = frame.point.clone().addScaledVector(frame.up, 3.9).addScaledVector(frame.right, i % 2 ? 2.8 : -2.8);
      batch.add(gem, i % 2 ? bulbs.copper : bulbs.cyan, mount, [.29, .61, .3]);
    }
  }
}

function signTexture(line, smallLine) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 224;
  const context = canvas.getContext('2d');
  context.fillStyle = '#33217c';
  context.beginPath();
  context.roundRect(4, 4, 760, 216, 14);
  context.fill();
  context.lineWidth = 6;
  context.strokeStyle = '#ffd35b';
  context.beginPath();
  context.roundRect(15, 15, 738, 194, 9);
  context.stroke();
  context.textAlign = 'center';
  context.fillStyle = '#fff1cc';
  context.font = 'bold 78px Helvetica, "Helvetica Neue", Arial, sans-serif';
  context.fillText(line, 384, 111);
  context.fillStyle = '#ffd35b';
  context.font = 'bold 28px Helvetica, "Helvetica Neue", Arial, sans-serif';
  context.fillText(smallLine, 384, 166);
  context.fillStyle = '#f26d65';
  for (const x of [34, 734]) for (const y of [34, 190]) {
    context.beginPath();
    context.arc(x, y, 5, 0, TAU);
    context.fill();
  }
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function deckFinish() {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 256;
  const context = tile.getContext('2d');
  context.fillStyle = '#fff1cb';
  context.fillRect(0, 0, 256, 256);
  context.fillStyle = '#389d9b';
  for (let y=0; y<8; y++) for (let x=0; x<8; x++) {
    if ((x+y)%2) context.fillRect(x*32,y*32,32,32);
  }
  context.strokeStyle = '#c3b393';
  context.lineWidth = 1;
  for (let line=0; line<=256; line+=32) {
    context.beginPath();context.moveTo(line,0);context.lineTo(line,256);context.stroke();
    context.beginPath();context.moveTo(0,line);context.lineTo(256,line);context.stroke();
  }
  const random = randomSource(81421);
  for (let i = 0; i < 8600; i++) {
    context.fillStyle = i % 3 ? '#14263014' : '#e5ddc42a';
    context.fillRect(random() * 256, random() * 256, 1 + random() ** 3 * 8, .5 + random());
  }
  const map = new T.CanvasTexture(tile);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(1, .3);
  map.anisotropy = 6;
  return material(0xffffff, { map });
}

function makeStation(scene, assets, random) {
  const station = new T.Group();
  station.position.set(0, 15.8, 45);
  scene.add(station);
  const plate = deckFinish();
  for (const side of [-1, 1]) {
    mesh(station, cube, materials.iron, v(side * 4.6, -.63, 1), [5.9, .82, 35]);
    mesh(station, cube, materials.copper, v(side * 4.72, -1.06, 1), [5.6, .22, 35]);
    mesh(station, cube, materials.sulfur, v(side * 1.72, -.16, 1), [.13, .063, 34.6]);
    for (let i = 0; i < 24; i++) {
      const z = -15.4 + i * 1.43;
      mesh(station, cube, plate, v(side * 4.61, -.19, z), [5.42, .09, 1.37]);
      if (i % 3 === 0) mesh(station, cube, materials.bone, v(side * 1.95, -.124, z), [.33, .018, .064]).rotation.y = side * -.46;
    }
    for (let z = -14; z <= 16; z += 3.75) {
      mesh(station, cylinder, materials.bone, v(side * 7.4, .80, z), [.102, 1.95, .102]);
      mesh(station, sphere, bulbs.sulfur, v(side * 7.4, 1.78, z), [.109, .067, .109]);
      mesh(station, cube, materials.black, v(side * 7.4, -.15, z), [.38, .24, .38]);
    }
    for (const y of [.67, 1.41]) {
      pipe(station, [v(side * 7.4, y, -14), v(side * 7.4, y, 1), v(side * 7.4, y, 16)], .057, y > 1 ? materials.bone : materials.glass);
    }
    for (const z of [-13, 12]) {
      const x = side * 6.35;
      for (let course = 0; course < 9; course++) {
        const color = [materials.iron, materials.copper, materials.sulfur][course % 3];
        const width = course === 0 ? 1.26 : course === 8 ? 1.16 : .91;
        mesh(station, cylinder, color, v(x, .43 + course * .84, z), [width, .845, width]);
      }
      mesh(station, cube, materials.iron, v(x, 7.81, z), [2.45, .53, 2.45]);
      mesh(station, sphere, bulbs.sulfur, v(x, 8.21, z), [.34, .28, .34]);
    }
    cloud(scene, assets.clouds, v(side * 21, 3, 49), 11, random, 1);
  }
  for (const z of [-13, 12]) {
    for (const depth of [-.53, .53]) {
      const arch = [];
      for (let i = 0; i <= 16; i++) {
        const a = i * PI / 16;
        arch.push(v(4.5 * cos(a), 1.7 + 4.9 * sin(a), z + depth));
      }
      pipe(station, arch, .159, depth<0 ? materials.iron : materials.copper, 40);
      for (let i = 0; i < arch.length; i++) {
        const point = arch[i];
        mesh(station, cube, i % 2 ? materials.bone : materials.glass, v(point.x, point.y, z), [.22, .24, 1.07]);
        if (i % 4 === 2) mesh(station, cube, bulbs.sulfur, v(point.x * .965, point.y - .11, point.z), [.30, .12, .33]).rotation.z = (i - 8) * .16;
      }
    }
    for (const side of [-1, 1]) {
      mesh(station, cube, materials.copper, v(side * 4.53, .76, z), [.63, 1.92, 1.3]);
      mesh(station, cube, materials.bone, v(side * 4.53, .05, z), [.99, .28, 1.58]);
    }
  }
  const sign = new T.MeshBasicMaterial({ map: signTexture('CLOUD NINE', 'RIDE STATION'), transparent: true, side: T.DoubleSide, depthWrite: false });
  mesh(station, new T.PlaneGeometry(5.6, 1.64), sign, v(0, 6.64, -12.39));
}

const paintedSphere = new T.SphereGeometry(1, 48, 32);

function stripedSphere(scene, paint, position, size, index, tilt, ringed) {
  const unit = new T.Group();
  unit.position.copy(position);
  unit.rotation.set(tilt * .65, index * .54, tilt);
  unit.scale.setScalar(size);
  scene.add(unit);
  const shell = mesh(unit, paintedSphere, paint[index % paint.length], v(0, 0, 0));
  if (ringed) {
    ring(unit, 1.28, .065, index % 2 ? materials.iron : materials.glass, v(0, 0, 0), [1.04, -.27, .31]);
  }
  return { unit, shell };
}

function relayGate(scene, batch, distance, radius) {
  const frame = frameAt(distance);
  const group = new T.Group();
  group.position.copy(frame.point).addScaledVector(frame.up, 2.8);
  frameMatrix(group.quaternion, frame);
  scene.add(group);
  ring(group, radius, .14, materials.iron, v(0, 0, 0));
  ring(group, radius + .48, .12, materials.bone, v(0, 0, .19));
  group.updateMatrixWorld(true);
  for (let i = 0; i < 13; i++) {
    const angle = i * TAU / 13;
    const anchor = v(cos(angle) * (radius + .25), sin(angle) * (radius + .25), .15).applyMatrix4(group.matrixWorld);
    const rotation = group.quaternion.clone().multiply(new T.Quaternion().setFromAxisAngle(v(0, 0, 1), angle));
    batch.add(cube, i % 3 ? materials.black : materials.copper, anchor, [.72, .29, .58], rotation);
    if (i % 3 === 0) batch.add(sphere, bulbs.cyan, anchor.clone().addScaledVector(frame.forward, -.36), [.14, .14, .14]);
  }
}

function populateAir(scene, batch, assets, random) {
  const floats = [];
  const spheres = [
    [-20, 48, -12, 5.6, 2, -.32, true], [27, 48, -7, 4.4, 1, -.31, false],
    [45, 66, -67, 5.5, 3, .47, false], [67, 37, -97, 5, 0, .55, false],
    [138, 56, -35, 4.1, 2, -.68, true], [145, 31, 8, 5.2, 0, .35, false],
    [90, 40, 57, 4.6, 3, -.28, true], [18, 39, 105, 4.5, 1, .62, false],
    [-20, 27, 60, 4.2, 0, .41, false],
  ];
  for (const [x, y, z, size, color, tilt, ringed] of spheres) {
    if (clearanceAt(x, y, z) < size * (ringed ? 1.38 : 1) + 3.5) continue;
    const { unit, shell } = stripedSphere(scene, assets.paint, v(x, y, z), size, color, tilt, ringed);
    floats.push({ object: unit, shell, y, angle: tilt, amplitude: .48 + random() * .70, period: 7 + random() * 6, phase: random() * TAU });
  }
  for (const tunnel of tunnels) relayGate(scene, batch, tunnel.start - 5.8, 5.2);
  for (const [x, y, z, scale, variant] of [
    [-61, 56, -112, 20, 0], [33, 104, -151, 24, 1], [93, 82, -115, 14, 0],
    [169, 74, -82, 31, 0], [188, 42, 59, 26, 3], [18, 58, 146, 18, 2],
  ]) cloud(scene, assets.clouds, v(x, y, z), scale, random, variant);
  for (let i = 0; i < 26; i++) {
    const position = v(-165 + random() * 500, 25 + random() * 99, -260 + random() * 440);
    const size = 9 + random() * 22;
    if (clearanceAt(position.x, position.y, position.z) > size * 1.8 + 32) cloud(scene, assets.clouds, position, size, random, i);
  }
  for (let i = 0; i < 15; i++) {
    const position = v(-110 + random() * 360, -37 - random() * 33, -142 + random() * 320);
    cloud(scene, assets.clouds, position, 14 + random() * 16, random, i);
  }
  return floats;
}


function makeCart(scene, body, hood) {
  const cart = new T.Group();
  cart.scale.set(.9, .86, 1.03);
  scene.add(cart);
  mesh(cart, paintedSphere, body, v(0, .65, -.73), [1.07, .56, 1.88]);
  mesh(cart, paintedSphere, hood, v(0, .91, -1.25), [.95, .5, 1.26]);
  const stripes = [v(0, 1.37, -.68), v(0, 1.423, -1.25), v(0, 1.352, -1.93), v(0, 1.13, -2.34)];
  for (const x of [-.16, .16]) pipe(cart, stripes.map(point => point.clone().add(v(x, -.014, 0))), .054, materials.bone);
  mesh(cart, sphere, materials.iron, v(0, .92, .05), [.78, .37, .9]);
  mesh(cart, sphere, materials.petrol, v(0, 1.12, .7), [.79, .71, .26]);
  mesh(cart, sphere, materials.zinc, v(0, 1.35, .68), [.62, .2, .26]);
  const lapBar = [v(-.87, .79, -.13), v(-.73, 1.22, -.41), v(0, 1.27, -.72), v(.73, 1.22, -.41), v(.87, .79, -.13)];
  pipe(cart, lapBar, .075, materials.sulfur);
  for (const side of [-1, 1]) {
    mesh(cart, sphere, materials.iron, v(side, .51, -.57), [.22, .25, 1.32]);
    mesh(cart, sphere, bulbs.sulfur, v(side * .67, .84, -2.04), [.19, .11, .2]);
    const panel = [v(side * .42, 1.26, -.72), v(side * .51, 1.34, -1.26), v(side * .47, 1.28, -1.82), v(side * .32, 1.20, -2.17)];
    pipe(cart, panel, .018, materials.zinc, 23);
    for (const bolt of panel) mesh(cart, sphere, materials.bone, bolt, [.034, .022, .034]);
    for (const z of [-1.19, .4]) {
      const wheel = mesh(cart, cylinder, materials.black, v(side, .19, z), [.24, .2, .24]);
      wheel.rotation.z = PI / 2;
    }
  }
  for (const z of [-1.33, -1.51, -1.69, -1.87]) {
    const rib = mesh(cart, cube, materials.black, v(0, 1.424 - (z + 1.32) ** 2 * .13, z), [.33, .02, .038]);
    rib.rotation.y = .015;
  }
  return cart;
}

export async function buildWorld() {
  const scene = new T.Scene();
  setSky(scene);
  const assets = await loadScenery();
  const batch = makeBatch(scene);
  const random = randomSource(92063);
  makeTrack(scene, batch);
  makeStation(scene, assets, random);
  tunnels.forEach((tunnel, index) => createTunnel(scene, batch, tunnel, index === 1));
  const floats = populateAir(scene, batch, assets, random);
  const animateParade = buildParade(scene, assets.models, random);
  batch.flush();
  const park = scene.getObjectByName('Parade scenery');
  const overviewBounds = new T.Box3().setFromObject(park ?? scene);
  const cart = makeCart(scene, materials.sulfur, materials.blue);
  const trailing = [
    makeCart(scene, materials.rail, materials.iron),
    makeCart(scene, materials.glass, materials.copper),
  ];
  const trailingFrame = {};
  return {
    scene,
    overviewBounds,
    update(frame, time, dt, distance = 0) {
      cart.position.copy(frame.point);
      frameMatrix(cart.quaternion, frame);
      for (const [index, car] of trailing.entries()) {
        frameAt(distance - (index + 1) * 3.67, trailingFrame);
        car.position.copy(trailingFrame.point);
        frameMatrix(car.quaternion, trailingFrame);
      }
      animateParade(time, dt);
      for (const { object, shell, y, angle, amplitude, period, phase } of floats) {
        const motion = time * TAU / period + phase;
        object.position.y = y + sin(motion) * amplitude;
        object.rotation.z = angle + cos(motion) * .045;
        if (shell) shell.rotation.y = time * .09;
      }
    },
  };
}
