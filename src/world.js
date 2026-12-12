import * as T from '../vendor/three.module.min.js';
import { clearanceAt, frameAt, loopRun, trackLength, tunnels } from './track.js?v=3';
import { loadScenery, makeReflections } from './scenery.js?v=3';
import { buildParade } from './parade.js?v=3';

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
  petrol: 0x4e8986, iron: 0x485485, black: 0x293854, zinc: 0x8a91a1,
  copper: 0xcb775c, rail: 0xc45849, rust: 0xe9b488, blue: 0x507ba7,
  glass: 0x6ba69c, cyan: 0xb5dcc7, sulfur: 0xe9b44d, vermilion: 0xd76945,
  bone: 0xe4cda7, white: 0xf7e6c5,
};
const material = (color, roughness = .55, options = {}) => new T.MeshStandardMaterial({ color, roughness, ...options });
const materials = Object.fromEntries(Object.entries(colors).map(([name, color]) => [name, material(color, .56, { metalness: .2 })]));
const gloss = Object.fromEntries(['copper', 'rail', 'blue', 'glass', 'sulfur', 'petrol', 'vermilion'].map(name => [
  name, material(colors[name], .29, { metalness: .29 }),
]));
const bulbs = Object.fromEntries(['copper', 'sulfur', 'cyan', 'white', 'blue'].map(name => [
  name, material(colors[name], .42, { emissive: colors[name], emissiveIntensity: .96 }),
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
      zenith: { value: new T.Color(0x4c92b4) },
      horizon: { value: new T.Color(0x92d0d3) },
      nadir: { value: new T.Color(0xe2b7b8) },
      halo: { value: new T.Color(0xffddad) },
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
        vec3 c = mix(horizon, zenith, smoothstep(-0.04, 0.69, ray.y));
        c = mix(c, nadir, smoothstep(0.04, 0.89, -ray.y));
        float sun = max(0.0, dot(ray, normalize(vec3(-0.57, 0.32, -0.7))));
        c = mix(c, halo, pow(sun, 7.0) * 0.51 + smoothstep(0.996, 0.9986, sun) * 0.52);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  mesh(scene, new T.SphereGeometry(714, 32, 20), sky, v(170, 16, 0)).renderOrder = -10;
  scene.fog = new T.FogExp2(0xa7ccce, .0023);
  scene.environment = makeReflections();
  scene.environmentIntensity = .58;
  scene.add(new T.HemisphereLight(0xe1f5f4, 0xb297af, 2.04));
  const key = new T.DirectionalLight(0xffe7c1, 2.55);
  key.position.set(-90, 145, 80);
  scene.add(key);
  const rim = new T.DirectionalLight(0xaae5f7, 1.05);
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
  const frames = Array.from({ length: 1310 }, (_, i) => frameAt(trackLength * i / 1310));
  const sampledRail = (side, below, radius, surface) => {
    const points = frames.map(({ point, right, up }) => point.clone().addScaledVector(right, side).addScaledVector(up, below));
    const path = new T.CatmullRomCurve3(points, true);
    mesh(scene, new T.TubeGeometry(path, 1320, radius, 8, true), surface, v(0, 0, 0));
  };
  sampledRail(-1.03, .04, .16, gloss.rail);
  sampledRail(1.03, .04, .16, gloss.rail);
  sampledRail(-1.03, .14, .071, materials.rust);
  sampledRail(1.03, .14, .071, materials.rust);
  sampledRail(0, -.42, .22, materials.iron);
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
    strut(batch, left, foot, .13, materials.zinc);
    strut(batch, right, foot, .13, materials.zinc);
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
  c.fillStyle = dark ? '#e5bd86' : '#db9eb7';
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
  const tunnelMats = (dark ? [0xb87471, 0x70698b, 0xd39a69, 0x8971a4] : [0x987dab, 0x679590, 0xdbb591, 0xbe8c9a])
    .map(color => material(color, .73, { map, side: T.DoubleSide, emissive: color, emissiveIntensity: dark ? .18 : .14 }));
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
          [materials.bone, gloss.copper, materials.iron, gloss.glass, materials.sulfur][stripe],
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
  context.fillStyle = '#324c70';
  context.beginPath();
  context.roundRect(4, 4, 760, 216, 14);
  context.fill();
  context.lineWidth = 6;
  context.strokeStyle = '#e7b878';
  context.beginPath();
  context.roundRect(15, 15, 738, 194, 9);
  context.stroke();
  context.textAlign = 'center';
  context.fillStyle = '#f5e8cf';
  context.font = 'bold 78px Helvetica, "Helvetica Neue", Arial, sans-serif';
  context.fillText(line, 384, 111);
  context.fillStyle = '#efc785';
  context.font = 'bold 28px Helvetica, "Helvetica Neue", Arial, sans-serif';
  context.fillText(smallLine, 384, 166);
  context.fillStyle = '#d3996b';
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
  context.fillStyle = '#f2d8a7';
  context.fillRect(0, 0, 256, 256);
  context.fillStyle = '#7195a1';
  for (let y=0; y<8; y++) for (let x=0; x<8; x++) {
    if ((x+y)%2) context.fillRect(x*32,y*32,32,32);
  }
  context.strokeStyle = '#d6b796';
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
  return material(0xffffff, .81, { map, metalness: .05 });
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
const medallion = new T.CylinderGeometry(1, 1, .24, 26);

function stripedSphere(scene, paint, position, size, index, tilt, ringed) {
  const unit = new T.Group();
  unit.position.copy(position);
  unit.rotation.set(tilt * .65, index * .54, tilt);
  unit.scale.setScalar(size);
  scene.add(unit);
  const shell = mesh(unit, paintedSphere, paint[index % paint.length], v(0, 0, 0));
  for (const end of [-1, 1]) {
    mesh(unit, medallion, materials.iron, v(0, end * .955, 0), [.27, .29, .27]);
    ring(unit, .235, .032, materials.zinc, v(0, end * 1.01, 0), [PI / 2, 0, 0]);
    mesh(unit, sphere, index % 2 ? bulbs.cyan : bulbs.sulfur, v(0, end * 1.038, 0), [.084, .035, .084]);
  }
  if (ringed) {
    const gimbal = new T.Group();
    gimbal.rotation.set(.86, -.3, .3);
    unit.add(gimbal);
    ring(gimbal, 1.31, .052, materials.iron, v(0, 0, 0));
    ring(gimbal, 1.405, .021, materials.zinc, v(0, 0, -.054));
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6;
      mesh(gimbal, cube, i % 2 ? materials.zinc : materials.copper, v(cos(a) * 1.31, sin(a) * 1.31, 0), [.125, .125, .13]).rotation.z = a;
    }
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
    [33, 61, -46, 7.8, 1, -.31, true], [49, 45, -2, 5.3, 0, .45, false],
    [-19, 44, -23, 6.2, 2, -.32, true], [8, 41, -38, 2.25, 3, .3, false],
    [56, 93, -121, 10, 3, .47, false], [111, 56, -153, 7.1, 2, -.68, true],
    [150, 36, -176, 4.5, 1, .51, false], [173, 53, -82, 8.2, 0, .35, false],
    [234, 54, -145, 8.6, 1, -.28, true], [270, 36, -70, 5.3, 3, .62, false],
    [318, 64, -110, 7.4, 2, .52, true], [371, 80, -47, 8.8, 0, -.58, false],
    [311, 77, 40, 8, 1, .81, true], [260, 54, 75, 7.5, 3, -.43, false],
    [199, 56, 112, 9.3, 0, -.39, true], [98, 78, 130, 9.2, 2, .41, false],
    [26, 45, 167, 8.1, 2, .63, false], [-39, 30, 78, 6.5, 1, .43, true],
  ];
  for (const [x, y, z, size, color, tilt, ringed] of spheres) {
    const { unit, shell } = stripedSphere(scene, assets.paint, v(x, y, z), size, color, tilt, ringed);
    floats.push({ object:unit, shell, y, angle:tilt, amplitude:.48+random()*.70, period:7+random()*6, phase:random()*TAU });
  }
  relayGate(scene, batch, tunnels[0].start - 12.5, 5.5);
  relayGate(scene, batch, tunnels[1].end + 12.5, 5.7);
  for (const [x, y, z, scale, variant] of [
    [35, 86, -130, 23, 1], [45, 41, -126, 16, 0], [98, 49, -188, 25, 3],
    [12, 9, -81, 17, 2], [160, 85, -87, 34, 0], [268, 59, -189, 32, 2],
    [338, 46, 77, 19, 2], [116, 61, 99, 15, 0], [42, 37, 86, 18, 2],
  ]) cloud(scene, assets.clouds, v(x,y,z), scale, random, variant);
  for (let i = 0; i < 85; i++) {
    const position = v(-160 + random() * 690, -57 + random() * 192, -310 + random() * 617);
    const size = 7 + random() * 24;
    if (clearanceAt(position.x, position.y, position.z) > size * 1.6 + 12) cloud(scene, assets.clouds, position, size, random, i);
  }
  for (let i = 0; i < 28; i++) {
    const position = v(-157 + random() * 650, -34 - random() * 47, -245 + random() * 545);
    cloud(scene, assets.clouds, position, 18 + random() * 23, random, i);
  }
  return floats;
}


function makeCart(scene) {
  const cart = new T.Group();
  cart.scale.set(.9, .86, 1.03);
  scene.add(cart);
  mesh(cart, paintedSphere, gloss.rail, v(0, .65, -.73), [1.07, .56, 1.88]);
  mesh(cart, paintedSphere, gloss.petrol, v(0, .91, -1.25), [.95, .5, 1.26]);
  pipe(cart, [v(0, 1.37, -.68), v(0, 1.423, -1.25), v(0, 1.352, -1.93), v(0, 1.13, -2.34)], .023, materials.copper);
  mesh(cart, sphere, materials.iron, v(0, .92, .05), [.78, .37, .9]);
  mesh(cart, sphere, materials.petrol, v(0, 1.12, .7), [.79, .71, .26]);
  mesh(cart, sphere, materials.zinc, v(0, 1.35, .68), [.62, .2, .26]);
  const lapBar = [v(-.87, .79, -.13), v(-.73, 1.22, -.41), v(0, 1.27, -.72), v(.73, 1.22, -.41), v(.87, .79, -.13)];
  pipe(cart, lapBar, .075, gloss.sulfur);
  for (const side of [-1, 1]) {
    mesh(cart, sphere, gloss.glass, v(side, .51, -.57), [.22, .25, 1.32]);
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
  const cart = makeCart(scene);
  return {
    scene,
    update(frame, time, dt) {
      cart.position.copy(frame.point);
      frameMatrix(cart.quaternion, frame);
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
