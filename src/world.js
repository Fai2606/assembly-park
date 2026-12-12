import * as T from '../vendor/three.module.min.js';
import { clearanceAt, frameAt, pointAt, trackLength, tunnels } from './track.js';

const { PI, sin, cos } = Math;
const TAU = PI * 2;
const Y = new T.Vector3(0, 1, 0);
const v = (x, y, z) => new T.Vector3(x, y, z);
const sphere = new T.SphereGeometry(1, 24, 16);
const cloudPuff = new T.SphereGeometry(1, 18, 12);
const cube = new T.BoxGeometry(1, 1, 1);
const cylinder = new T.CylinderGeometry(1, 1, 1, 12);
const gem = new T.IcosahedronGeometry(1, 0);
const matrix = new T.Matrix4();
const dummy = new T.Object3D();
const zeroRotation = new T.Quaternion();

const colors = {
  violet: 0x994ded, grape: 0x472377, plum: 0x281452, lilac: 0xc7a2ff,
  pink: 0xff5caa, rose: 0xe7348a, blush: 0xffa8cd, blue: 0x4abde7,
  teal: 0x26d5c1, mint: 0x96f4d4, lemon: 0xffdd61, orange: 0xff985c,
  ivory: 0xfff2e2, white: 0xf6f5ff,
};
const material = (color, roughness = .55, options = {}) => new T.MeshStandardMaterial({ color, roughness, ...options });
const materials = Object.fromEntries(Object.entries(colors).map(([name, color]) => [name, material(color)]));
const gloss = Object.fromEntries(['pink', 'rose', 'blue', 'teal', 'lemon', 'violet', 'orange'].map(name => [
  name, material(colors[name], .27),
]));
const bulbs = Object.fromEntries(['pink', 'lemon', 'mint', 'white', 'blue'].map(name => [
  name, material(colors[name], .42, { emissive: colors[name], emissiveIntensity: .62 }),
]));
const cloudMats = [0xfdfdff, 0xf5ecff, 0xffeafa, 0xdfedff].map(color => material(color, .97));
const rockMats = [0xa584e9, 0xd295e3, 0x759cdc, 0xa19ce7].map(color => material(color, .85));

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
    add(geometry, surface, position, scale, quaternion = zeroRotation, cell = '') {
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
      zenith: { value: new T.Color(0x62b5e9) },
      horizon: { value: new T.Color(0xb8e9f7) },
      nadir: { value: new T.Color(0xe7b4e5) },
      halo: { value: new T.Color(0xfff0c8) },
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
        float sun = max(0.0, dot(ray, normalize(vec3(-0.45, 0.48, -0.7))));
        c = mix(c, halo, pow(sun, 12.0) * 0.33 + smoothstep(0.998, 0.9994, sun) * 0.55);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  mesh(scene, new T.SphereGeometry(690, 32, 20), sky, v(75, 16, 0)).renderOrder = -10;
  scene.fog = new T.FogExp2(0xc4e8f3, .0039);
  scene.add(new T.HemisphereLight(0xfffbf1, 0xd395e3, 2.15));
  const key = new T.DirectionalLight(0xfff0d6, 2.35);
  key.position.set(-90, 145, 80);
  scene.add(key);
  const rim = new T.DirectionalLight(0xbcecff, 1.2);
  rim.position.set(135, 90, -30);
  scene.add(rim);
}

function cloud(batch, position, scale, random, tint = 0) {
  const cell = [position.x, position.y, position.z].map(value => Math.floor(value / 105)).join(',');
  batch.add(cloudPuff, cloudMats[tint], position, [scale * 1.38, scale * .39, scale * .84], zeroRotation, cell);
  for (let i = 0; i < 12; i++) {
    const angle = random() * TAU;
    const offset = Math.sqrt(random());
    const size = scale * (.23 + random() * .41);
    const puff = position.clone().add(v(cos(angle) * scale * offset * 1.23, random() * scale * .37 - scale * .11, sin(angle) * scale * offset * .81));
    batch.add(cloudPuff, cloudMats[tint], puff, [size * 1.18, size * .91, size], zeroRotation, cell);
  }
}

function island(batch, position, size, random, tint) {
  for (let index = 0; index < 11; index++) {
    const angle = index * TAU / 11;
    const radius = size * (.26 + random() * .33);
    const depth = size * (.52 + random() * .68);
    const base = position.clone().add(v(cos(angle) * size * .55, -depth * .34, sin(angle) * size * .42));
    const rotation = new T.Quaternion().setFromEuler(new T.Euler((random() - .5) * .4, angle, (random() - .5) * .4));
    batch.add(gem, rockMats[(index + tint) % rockMats.length], base, [radius, depth, radius * .9], rotation);
  }
  cloud(batch, position, size, random, tint);
}

function ring(parent, radius, tube, surface, position, rotation) {
  const torus = mesh(parent, new T.TorusGeometry(radius, tube, 10, 64), surface, position);
  if (rotation) torus.rotation.set(...rotation);
  return torus;
}

function makeTrack(scene, batch) {
  const frames = Array.from({ length: 620 }, (_, i) => frameAt(trackLength * i / 620));
  const sampledRail = (side, below, radius, surface) => {
    const points = frames.map(({ point, right, up }) => point.clone().addScaledVector(right, side).addScaledVector(up, below));
    const path = new T.CatmullRomCurve3(points, true);
    mesh(scene, new T.TubeGeometry(path, 720, radius, 8, true), surface, v(0, 0, 0));
  };
  sampledRail(-1.03, .04, .16, gloss.rose);
  sampledRail(1.03, .04, .16, gloss.rose);
  sampledRail(-1.03, .14, .071, materials.blush);
  sampledRail(1.03, .14, .071, materials.blush);
  sampledRail(0, -.42, .22, materials.grape);
  const tieCount = Math.ceil(trackLength / 1.8);
  const frame = {};
  const rotation = new T.Quaternion();
  for (let i = 0; i < tieCount; i++) {
    frameAt(i * trackLength / tieCount, frame);
    frameMatrix(rotation, frame);
    batch.add(cube, i % 4 === 0 ? materials.lemon : materials.ivory,
      frame.point.clone().addScaledVector(frame.up, -.09), [2.5, .15, .38], rotation);
    if (i % 4 === 0) {
      const keel = frame.point.clone().addScaledVector(frame.up, -.46);
      strut(batch, keel, frame.point.clone().addScaledVector(frame.right, -.95), .072, materials.violet);
      strut(batch, keel, frame.point.clone().addScaledVector(frame.right, .95), .072, materials.violet);
    }
  }

  for (let i = 0; i < Math.floor(trackLength / 15); i++) {
    const distance = 10 + i * 15;
    if (tunnels.some(tunnel => distance > tunnel.start - 3 && distance < tunnel.end + 3)) continue;
    frameAt(distance, frame);
    const center = frame.point.clone().addScaledVector(frame.up, -.55);
    const foot = center.clone().add(v(0, -10 - 6 * (i % 3), 0));
    const left = center.clone().addScaledVector(frame.right, -1.2);
    const right = center.clone().addScaledVector(frame.right, 1.2);
    strut(batch, left, foot, .13, materials.lilac);
    strut(batch, right, foot, .13, materials.lilac);
    if (i % 2 === 0) {
      batch.add(sphere, materials.teal, foot, [.49, .68, .49]);
      batch.add(sphere, materials.lemon, foot.clone().add(v(0, -.8, 0)), [.22, .3, .22]);
    }
  }
}

function createTunnel(scene, batch, tunnel, dark) {
  const panelCount = 11;
  const slices = Math.ceil((tunnel.end - tunnel.start) / 1.55);
  const radius = dark ? 5.3 : 5.8;
  const tunnelMats = (dark ? [0x35215e, 0x502775, 0x673385, 0x263265] : [0xd552a5, 0x7b50c0, 0x337fba, 0x5b50b5])
    .map(color => material(color, .7, { side: T.DoubleSide, emissive: color, emissiveIntensity: dark ? .09 : .18 }));
  const panelVertices = [];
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
    }
    rings.push(row);
    const entrance = slice === 0 || slice === slices;
    if (entrance) {
      const angle = new T.Quaternion();
      frameMatrix(angle, frame);
      for (let stripe = 0; stripe < 5; stripe++) {
        const rim = ring(scene, radius * flare + stripe * .34, .22,
          [materials.grape, gloss.pink, materials.lemon, gloss.teal, materials.lilac][stripe],
          center.clone().addScaledVector(frame.forward, stripe * (slice ? -.145 : .145)));
        rim.quaternion.copy(angle);
      }
    }
    if (slice % (dark ? 5 : 3) === 0 || entrance) {
      const rib = dark ? materials.grape : materials.lilac;
      const glow = dark ? [bulbs.pink, bulbs.blue, bulbs.mint][Math.floor(slice / 5) % 3] : bulbs.lemon;
      for (let facet = 0; facet < panelCount; facet++) {
        strut(batch, row[facet], row[facet + 1], entrance ? .23 : .105, rib);
        if (facet % 2 === 0) {
          batch.add(sphere, glow, row[facet].clone().lerp(center, .052), [.19, .19, .19]);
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
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  mesh(scene, geometry, tunnelMats, v(0, 0, 0));
  for (const facet of [1, 4, 6, 9]) {
    const path = rings.map(row => row[facet].clone().lerp(row[(facet + 5) % panelCount], .046));
    pipe(scene, path, .066, dark ? bulbs.blue : bulbs.mint, slices * 2);
  }
  if (dark) {
    for (let i = 5; i < slices; i += 5) {
      const frame = frameAt(tunnel.start + i / slices * (tunnel.end - tunnel.start));
      const mount = frame.point.clone().addScaledVector(frame.up, 3.9).addScaledVector(frame.right, i % 2 ? 2.8 : -2.8);
      batch.add(gem, i % 2 ? bulbs.pink : bulbs.mint, mount, [.29, .61, .3]);
    }
  }
}

function signTexture(line, smallLine) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const context = canvas.getContext('2d');
  context.fillStyle = '#fff3ce';
  context.beginPath();
  context.roundRect(4, 4, 504, 152, 50);
  context.fill();
  context.lineWidth = 10;
  context.strokeStyle = '#e5448f';
  context.beginPath();
  context.roundRect(15, 15, 482, 130, 38);
  context.stroke();
  context.textAlign = 'center';
  context.fillStyle = '#431d59';
  context.font = '900 italic 58px Barlow, sans-serif';
  context.fillText(line, 256, 81);
  context.font = '700 24px Outfit, sans-serif';
  context.fillText(smallLine, 256, 116);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function makeStation(scene, batch, random) {
  const station = new T.Group();
  station.position.set(0, 15.8, 45);
  scene.add(station);
  const ground = material(0xe9b8f4, .65);
  for (const side of [-1, 1]) {
    mesh(station, cube, ground, v(side * 4.6, -.55, 1), [5.9, .65, 35]);
    mesh(station, cube, materials.grape, v(side * 4.6, -.94, 1), [5.9, .22, 35.1]);
    mesh(station, cube, materials.lemon, v(side * 1.72, -.19, 1), [.16, .065, 34.6]);
    for (let step = -15; step < 18; step += 3.8) {
      mesh(station, cube, step % 2 < 1 ? materials.blush : materials.lilac, v(side * 4.6, -.2, step), [5.42, .08, 1.14]);
    }
    for (let post = -14; post <= 16; post += 5) {
      mesh(station, cylinder, materials.grape, v(side * 7.4, .84, post), [.115, 2.05, .115]);
      mesh(station, sphere, bulbs.lemon, v(side * 7.4, 1.92, post), [.17, .17, .17]);
    }
    pipe(station, [v(side * 7.4, 1.56, -14), v(side * 7.4, 1.56, 1), v(side * 7.4, 1.56, 16)], .087, gloss.teal);
    cloud(batch, v(side * 16, 8.5, 48), 8.4, random, 1);
  }
  for (const z of [-13, 12]) {
    for (let stripe = 0; stripe < 3; stripe++) {
      const arch = [];
      for (let i = 0; i <= 12; i++) {
        const angle = i * PI / 12;
        arch.push(v((4.5 + stripe * .34) * cos(angle), 2 + (4.6 + stripe * .34) * sin(angle), z + stripe * .18));
      }
      pipe(station, arch, .175, [gloss.rose, gloss.orange, gloss.teal][stripe]);
    }
    for (const side of [-1, 1]) {
      mesh(station, cylinder, materials.violet, v(side * 5.02, .75, z), [.53, 2.5, .53]);
      mesh(station, sphere, materials.blush, v(side * 5.02, 2.04, z), [.62, .36, .62]);
    }
  }
  const sign = new T.MeshBasicMaterial({ map: signTexture('CLOUD NINE', 'RIDE STATION'), transparent: true, side: T.DoubleSide, depthWrite: false });
  mesh(station, new T.PlaneGeometry(5.8, 1.82), sign, v(0, 6.62, -12.4));
}

function balloon(parent, position, size, palette, tilt) {
  const object = new T.Group();
  object.position.copy(position);
  object.rotation.z = tilt;
  object.scale.setScalar(size);
  parent.add(object);
  const points = [
    [.012, -.79], [.24, -.65], [.51, -.4], [.72, -.08],
    [.77, .23], [.67, .52], [.42, .71], [.012, .8],
  ].map(([x, y]) => new T.Vector2(x, y));
  const silhouette = new T.SplineCurve(points).getPoints(26);
  const section = TAU / 12;
  const panel = new T.LatheGeometry(silhouette, 5, 0, section + .0005);
  for (let i = 0; i < 12; i++) {
    const stripe = mesh(object, panel, palette[i % palette.length], v(0, 0, 0));
    stripe.rotation.y = i * section;
  }
  ring(object, .29, .037, materials.lemon, v(0, -.64, 0), [PI / 2, 0, 0]);
  for (const side of [-1, 1]) {
    pipe(object, [v(side * .24, -.66, 0), v(side * .17, -.99, 0), v(side * .12, -1.15, 0)], .016, materials.grape, 8);
  }
  mesh(object, sphere, gloss.teal, v(0, -1.17, 0), [.2, .11, .18]);
  mesh(object, sphere, materials.lemon, v(0, -1.26, 0), [.087, .073, .083]);
  return object;
}

function mascot(parent, position, size, palette, rotation, eyes = 2) {
  const object = new T.Group();
  object.position.copy(position);
  object.rotation.y = rotation;
  object.scale.setScalar(size);
  parent.add(object);
  mesh(object, sphere, palette[0], v(0, 0, 0), [.94, .87, .72]);
  mesh(object, sphere, palette[1], v(0, -.22, .38), [.64, .54, .39]);
  for (const side of [-1, 1]) {
    const flipper = mesh(object, sphere, palette[0], v(side * .9, -.09, -.01), [.23, .21, .47]);
    flipper.rotation.y = side * .41;
    mesh(object, sphere, palette[2], v(side * .64, -.12, .54), [.145, .086, .105]);
    const antenna = [v(side * .47, .58, 0), v(side * .68, .92, -.02), v(side * .55, 1.14, -.13), v(side * .33, 1.13, -.19)];
    pipe(object, antenna, .075, palette[0]);
    mesh(object, sphere, palette[2], antenna.at(-1), [.148, .133, .142]);
    const tail = [v(side * .56, -.5, -.23), v(side * .64, -.87, -.1), v(side * .53, -1.13, .14), v(side * .7, -1.27, .24)];
    pipe(object, tail, .083, palette[1]);
    mesh(object, sphere, palette[2], tail.at(-1), [.09, .105, .09]);
  }
  const eyeXs = eyes === 3 ? [-.43, 0, .43] : [-.29, .29];
  for (const x of eyeXs) {
    const scale = eyes === 3 ? .79 : 1;
    const height = x === 0 ? .33 : .205;
    mesh(object, sphere, materials.ivory, v(x, height, .637 - Math.abs(x) * .15), [.218 * scale, .247 * scale, .177]);
    mesh(object, sphere, materials.plum, v(x - .039, height - .008, .787 - Math.abs(x) * .15), [.106 * scale, .137 * scale, .063]);
    mesh(object, sphere, materials.white, v(x - .065, height + .047, .838 - Math.abs(x) * .15), [.038 * scale, .038 * scale, .02]);
  }
  pipe(object, [v(-.155, -.22, .761), v(-.082, -.275, .776), v(.005, -.283, .78), v(.105, -.253, .773)], .032, materials.grape, 18);
  return object;
}

function sugarspire(scene, batch, position, height, primary, secondary) {
  const width = height * .17;
  const taper = [
    [0, 0], [.93, 0], [1, .07], [.68, .18], [.56, .42], [.47, .64], [.38, .84], [.18, .96], [0, 1],
  ].map(([x, y]) => new T.Vector2(x * width, y * height));
  mesh(scene, new T.LatheGeometry(new T.SplineCurve(taper).getPoints(25), 30), primary, position);
  const helix = [];
  for (let i = 0; i <= 90; i++) {
    const part = i / 90;
    const r = width * (.66 - part * .43);
    helix.push(position.clone().add(v(cos(part * TAU * 3.1) * r, height * (.18 + .76 * part), sin(part * TAU * 3.1) * r)));
  }
  pipe(scene, helix, width * .082, secondary, 110);
  batch.add(sphere, secondary, position.clone().add(v(0, height * 1.03, 0)), [width * .24, width * .23, width * .24]);
}

function starGeometry() {
  const outline = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const angle = PI / 2 + i * PI / 5;
    const radius = i % 2 ? .48 : 1;
    const x = cos(angle) * radius;
    const y = sin(angle) * radius;
    if (i === 0) outline.moveTo(x, y);
    else outline.lineTo(x, y);
  }
  outline.closePath();
  const shape = new T.ExtrudeGeometry(outline, { depth: .2, bevelThickness: .08, bevelSize: .075, bevelSegments: 2 });
  shape.translate(0, 0, -.1);
  return shape;
}

const star = starGeometry();

function orbital(scene, position, size, surface, band) {
  const body = new T.Group();
  body.position.copy(position);
  scene.add(body);
  mesh(body, sphere, surface, v(0, 0, 0), [size, size * .89, size]);
  ring(body, size * 1.48, size * .067, band, v(0, 0, 0), [1.08, .26, -.24]);
  ring(body, size * 1.66, size * .024, materials.ivory, v(0, 0, 0), [1.08, .26, -.24]);
  const moon = mesh(body, star, bulbs.lemon, v(size * 1.46, size * .2, size * .5), [size * .24, size * .24, size * .24]);
  moon.rotation.z = .3;
  return body;
}

function starGate(scene, distance, radius) {
  const frame = frameAt(distance);
  const group = new T.Group();
  group.position.copy(frame.point).addScaledVector(frame.up, 3);
  frameMatrix(group.quaternion, frame);
  scene.add(group);
  ring(group, radius, .23, materials.grape, v(0, 0, 0));
  ring(group, radius + .38, .24, gloss.teal, v(0, 0, .13));
  ring(group, radius + .76, .22, gloss.pink, v(0, 0, .27));
  for (let i = 0; i < 12; i++) {
    const angle = TAU * i / 12 + PI / 12;
    const token = mesh(group, star, i % 2 ? materials.lemon : materials.ivory,
      v(cos(angle) * (radius + .84), sin(angle) * (radius + .84), .62), [.39, .39, .39]);
    token.rotation.z = i * .22;
  }
}

function populate(scene, batch, random) {
  const floats = [];
  const float = (object, amplitude, period) => {
    floats.push({ object, y: object.position.y, angle: object.rotation.z, amplitude, period, phase: random() * TAU });
  };
  island(batch, v(29, 12, -3), 13, random, 2);
  float(mascot(scene, v(24, 28, -5), 9.2, [gloss.violet, materials.lilac, gloss.orange], -.27, 3), .8, 5.8);
  sugarspire(scene, batch, v(38, 15, -13), 16, gloss.pink, materials.lemon);
  sugarspire(scene, batch, v(37, 15, 4), 10, gloss.blue, materials.ivory);
  float(balloon(scene, v(39, 47, -30), 10.7, [gloss.pink, materials.ivory, gloss.rose, materials.ivory], -.27), 1.5, 7.6);
  float(balloon(scene, v(-22, 34, 9), 6.4, [gloss.orange, materials.ivory, gloss.lemon, materials.ivory], .19), .8, 6.9);
  float(orbital(scene, v(10, 66, -85), 7.3, gloss.orange, gloss.pink), 1.1, 6);
  float(orbital(scene, v(54, 55, -62), 4.2, gloss.blue, materials.lemon), 1.25, 7.5);
  island(batch, v(27, 45, -97), 18, random, 0);
  island(batch, v(-24, 6, -48), 21, random, 3);
  sugarspire(scene, batch, v(-25, 13, -47), 24, gloss.teal, materials.ivory);
  sugarspire(scene, batch, v(-36, 11, -39), 17, gloss.violet, materials.blush);

  island(batch, v(121, -15, -141), 19, random, 1);
  island(batch, v(136, -14, -106), 13, random, 2);
  float(mascot(scene, v(123, 12, -155), 8.1, [gloss.teal, materials.mint, gloss.pink], .25), 1, 7);
  float(balloon(scene, v(173, 70, -122), 10, [gloss.teal, materials.mint, gloss.blue, materials.ivory], .2), 1.4, 7.3);
  island(batch, v(204, 19, -67), 17, random, 3);
  sugarspire(scene, batch, v(204, 22, -62), 23, gloss.violet, materials.lemon);
  island(batch, v(154, 17, -61), 15, random, 2);
  float(mascot(scene, v(153, 42, -61), 9.7, [gloss.orange, materials.lemon, gloss.pink], 1.76, 3), 1.2, 7.1);
  float(orbital(scene, v(132, 67, -36), 9, gloss.pink, materials.lemon), 1.7, 7.5);
  island(batch, v(187, -12, 30), 17, random, 1);
  island(batch, v(151, -15, 45), 12, random, 3);
  island(batch, v(118, 17, 113), 20, random, 0);
  float(mascot(scene, v(114, 45, 122), 9, [gloss.blue, materials.mint, gloss.lemon], 2.8), 1.3, 6.8);
  sugarspire(scene, batch, v(125, 27, 118), 31, gloss.pink, materials.lemon);
  float(balloon(scene, v(48, 74, 96), 8.8, [gloss.violet, materials.ivory, gloss.pink, materials.ivory], .3), 1.4, 7.3);
  island(batch, v(31, 26, 155), 18, random, 2);
  float(orbital(scene, v(12, 54, 155), 9, gloss.teal, materials.ivory), 1.5, 7.8);
  island(batch, v(-35, 5, 94), 20, random, 1);
  sugarspire(scene, batch, v(-34, 10, 87), 21, gloss.blue, materials.lemon);
  float(mascot(scene, v(-29, 29, 62), 6.1, [gloss.pink, materials.blush, gloss.violet], 1.5, 3), .8, 5.6);

  starGate(scene, tunnels[0].start - 15, 5.2);
  starGate(scene, tunnels[1].end + 16, 5.1);

  for (let i = 0; i < 72; i++) {
    const position = v(-190 + random() * 560, -68 + random() * 207, -266 + random() * 506);
    const size = 6 + random() * 19;
    if (clearanceAt(position.x, position.y, position.z) > size * 1.8 + 9) cloud(batch, position, size, random, i % 4);
  }
  for (let i = 0; i < 19; i++) {
    const position = v(-130 + random() * 440, -51 - random() * 25, -210 + random() * 438);
    cloud(batch, position, 16 + random() * 19, random, i % 4);
  }
  const confetti = [materials.pink, materials.lemon, materials.teal, materials.violet, materials.ivory];
  for (let i = 0; i < 285; i++) {
    const along = pointAt(random() * trackLength);
    const position = along.add(v((random() - .5) * 99, (random() - .48) * 65, (random() - .5) * 110));
    if (clearanceAt(position.x, position.y, position.z) < 8.8) continue;
    const size = .23 + random() ** 2 * .95;
    const rotation = new T.Quaternion().setFromEuler(new T.Euler(random() * 2, random() * TAU, random() * TAU));
    batch.add(i % 3 ? gem : star, confetti[i % 5], position, [size, size, size], rotation);
  }
  return floats;
}

function makeCart(scene) {
  const cart = new T.Group();
  cart.scale.set(.9, .86, 1.03);
  scene.add(cart);
  mesh(cart, sphere, gloss.rose, v(0, .65, -.73), [1.07, .56, 1.88]);
  mesh(cart, sphere, gloss.pink, v(0, .91, -1.25), [.95, .5, 1.26]);
  mesh(cart, sphere, materials.grape, v(0, .92, .05), [.78, .37, .9]);
  mesh(cart, sphere, materials.violet, v(0, 1.12, .7), [.79, .71, .26]);
  mesh(cart, sphere, materials.lilac, v(0, 1.35, .68), [.62, .2, .26]);
  const lapBar = [v(-.87, .79, -.13), v(-.73, 1.22, -.41), v(0, 1.27, -.72), v(.73, 1.22, -.41), v(.87, .79, -.13)];
  pipe(cart, lapBar, .075, gloss.lemon);
  for (const side of [-1, 1]) {
    mesh(cart, sphere, gloss.teal, v(side, .51, -.57), [.22, .25, 1.32]);
    mesh(cart, sphere, bulbs.lemon, v(side * .67, .84, -2.04), [.19, .11, .2]);
    for (const z of [-1.19, .4]) {
      const wheel = mesh(cart, cylinder, materials.plum, v(side, .19, z), [.24, .2, .24]);
      wheel.rotation.z = PI / 2;
    }
  }
  const badge = mesh(cart, star, materials.lemon, v(0, 1.405, -1.32), [.19, .19, .19]);
  badge.rotation.x = -PI / 2;
  return cart;
}

export function buildWorld() {
  const scene = new T.Scene();
  setSky(scene);
  const batch = makeBatch(scene);
  const random = randomSource(92063);
  makeTrack(scene, batch);
  makeStation(scene, batch, random);
  tunnels.forEach((tunnel, index) => createTunnel(scene, batch, tunnel, index === 1));
  const floats = populate(scene, batch, random);
  batch.flush();
  const cart = makeCart(scene);
  return {
    scene,
    update(frame, time) {
      cart.position.copy(frame.point);
      frameMatrix(cart.quaternion, frame);
      for (const { object, y, angle, amplitude, period, phase } of floats) {
        const motion = time * TAU / period + phase;
        object.position.y = y + sin(motion) * amplitude;
        object.rotation.z = angle + cos(motion) * .045;
      }
    },
  };
}
