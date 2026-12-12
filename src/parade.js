import * as T from '../vendor/three.module.min.js';
import { mergeGeometries } from '../vendor/BufferGeometryUtils.js';
import { placeAnimal } from './scenery.js?v=4';
import { clearanceAt, pointAt, trackLength, treeSpiral } from './track.js?v=4';

const { sin, cos, PI } = Math;
const TAU = PI * 2;
const vec = (x, y, z) => new T.Vector3(x, y, z);
const ball = new T.SphereGeometry(1, 28, 20);
const detailBall = new T.SphereGeometry(1, 15, 11);
const box = new T.BoxGeometry(1, 1, 1);
const column = new T.CylinderGeometry(1, 1, 1, 18);
const cone = new T.ConeGeometry(1, 1, 32);
const ringMesh = new T.TorusGeometry(1, .058, 8, 48);
const paint = (color, extra = {}) => new T.MeshStandardMaterial({
  color, roughness: 1, envMapIntensity: .06, ...extra,
});
const ivory = paint(0xffe9b5), ink = paint(0x252054);
const turquoise = paint(0x0d997e), leaf = paint(0x147449), moss = paint(0x78a230);
const celery = paint(0xb8c74b), grape = paint(0x502a96);
const orchid = paint(0x865ada), blush = paint(0xeb809e), guava = paint(0xea4e78);
const persimmon = paint(0xe94c28), maize = paint(0xf5be34), cornflower = paint(0x447fea);
const ultramarine = paint(0x332681), ochre = paint(0xdb831e), fern = paint(0x159067);
const lantern = paint(0xffe57b, { emissive: 0xffc222, emissiveIntensity: .33 });

const put = (group, geometry, material, position, scale) => {
  const object = new T.Mesh(geometry, material);
  object.position.set(...position);
  if (scale) object.scale.set(...scale);
  group.add(object);
  return object;
};

function groupAt(parent, [x, y, z], size = 1, azimuth = 0) {
  const group = new T.Group();
  group.position.set(x, y, z);
  group.scale.setScalar(size);
  group.rotation.y = azimuth;
  parent.add(group);
  return group;
}

function stroke(group, points, width, material, segments = 22) {
  const path = new T.CatmullRomCurve3(points.map(p => vec(...p)));
  return put(group, new T.TubeGeometry(path, segments, width, 9, false), material, [0, 0, 0]);
}

function pattern(background, foreground, style) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const c = canvas.getContext('2d');
  c.fillStyle = background;
  c.fillRect(0, 0, 512, 512);
  c.fillStyle = foreground;
  if (style === 'dots' || style === 'spots') {
    const irregular = style === 'spots';
    const rows = irregular ? 10 : 8;
    const unit = 512 / rows;
    for (let y = -1; y <= rows; y++) for (let x = -1; x <= rows; x++) {
      const cx = (x + (y % 2) * .5) * unit;
      const cy = y * unit;
      const jitter = irregular ? sin(x * 12.5 + y * 21.1) * 9 : 0;
      c.beginPath();
      c.ellipse(cx + jitter, cy + jitter * .68, unit * (.203 + jitter * .005), unit * (irregular ? .14 : .203), jitter * .21, 0, TAU);
      c.fill();
    }
  } else if (style === 'diamond') {
    for (let y = -1; y < 9; y++) for (let x = -1; x < 9; x++) {
      const cx = (x + (y % 2) * .5) * 64;
      const cy = y * 64;
      c.beginPath();
      c.moveTo(cx, cy - 31); c.lineTo(cx + 30, cy);
      c.lineTo(cx, cy + 31); c.lineTo(cx - 30, cy);
      c.fill();
    }
  } else {
    for (let x = 0; x < 512; x += 64) c.fillRect(x, 0, 31, 512);
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return paint(0xffffff, { map });
}

const greenSpots = () => pattern('#157650', '#eed678', 'dots');

function petalGeometry(scallops = 0) {
  const verts = [], uvs = [], indices = [];
  for (let row = 0; row <= 11; row++) {
    const t = row / 11;
    const width = sin(PI * t) ** .79 * (.53 + .25 * t) * (1 + scallops * .33 * cos(t * TAU * 3.7));
    for (let side = 0; side <= 6; side++) {
      const s = side / 3 - 1;
      verts.push(s * width, .37 * sin(t * PI / 1.72) + s ** 2 * .30 * sin(PI * t), t);
      uvs.push(side / 6, t);
      if (row > 0 && side > 0) {
        const index = row * 7 + side;
        indices.push(index - 8, index - 7, index, index - 8, index, index - 1);
      }
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

const petal = petalGeometry();
const lobed = petalGeometry(1);
const leafSilks = [leaf, moss, fern, turquoise, celery].map(material => {
  const surface = material.clone();
  surface.side = T.DoubleSide;
  return surface;
});
const flowerSilks = [blush, guava, persimmon, cornflower, orchid, ivory, maize].map(material => {
  const surface = material.clone();
  surface.side = T.DoubleSide;
  return surface;
});

function fernFan(parent, position, size, tilt, swatch, broad) {
  const g = groupAt(parent, position, size, tilt);
  const silhouette = broad ? lobed : petal;
  for (let i = 0; i < (broad ? 6 : 9); i++) {
    const angle = i * TAU / (broad ? 6 : 9);
    const blade = put(g, silhouette, leafSilks[(i + swatch) % 5], [0, .02, 0], [broad ? .72 : .44, .75, .66 + (i % 3) * .14]);
    blade.rotation.set(-.24 - (i % 3) * .23, angle, 0, 'YXZ');
  }
  return g;
}

function blossom(parent, position, size, tilt, swatch, kind) {
  const flower = groupAt(parent, position, size, tilt);
  const stemHeight = kind === 2 ? 2.5 : 1.62;
  stroke(flower, [[0, 0, 0], [.1, stemHeight * .28, 0], [-.12, stemHeight * .68, .1], [.17, stemHeight, .25]], .045, moss, 15);
  for (let i = 0; i < 3; i++) {
    const blade = put(flower, i % 2 ? petal : lobed, leafSilks[(swatch + i + 1) % 5], [0, .42 + .27 * i, 0], [.55, .6, .72]);
    blade.rotation.set(-.36 - i * .08, i * 2.12, 0, 'YXZ');
  }
  const head = groupAt(flower, [.17, stemHeight, .25], 1, .2);
  head.rotation.x = kind === 2 ? 2.63 : .56;
  const blades = kind === 0 ? 10 : kind === 1 ? 5 : 7;
  for (let i = 0; i < blades; i++) {
    const size = kind === 1 ? 1.05 : .80;
    const blade = put(head, kind === 2 ? lobed : petal, flowerSilks[(swatch + (i % 4 === 0 ? 1 : 0)) % 7],
      [0, 0, 0], [kind === 0 ? .39 : .79, kind === 2 ? 1.7 : .87, size]);
    blade.rotation.y = TAU * i / blades;
  }
  put(head, detailBall, kind === 1 ? ink : maize, [0, .08, 0], [.22, .13, .22]);
  for (let i = 0; i < 9; i++) {
    const angle = i * TAU / 9;
    put(head, detailBall, lantern, [sin(angle) * .17, .19, cos(angle) * .17], [.029, .035, .029]);
  }
  return flower;
}

const mushroomCap = new T.LatheGeometry([
  [.01, -.22], [.38, -.20], [.78, -.12], [1.03, .015], [1.04, .14],
  [.94, .29], [.72, .48], [.48, .61], [.23, .68], [.012, .7],
].map(([x,y]) => new T.Vector2(x,y)), 42);
const stalk = new T.LatheGeometry([
  [.25, 0], [.29,.08], [.19,.33], [.135,.78], [.16,1.13], [.22,1.36], [.27,1.64],
].map(([x,y]) => new T.Vector2(x,y)), 25);

function mushroom(parent, position, size, capPaint, twist) {
  const g = groupAt(parent, position, size, twist);
  put(g, stalk, ochre, [0, 0, 0], [1, 1.27, 1]);
  put(g, mushroomCap, ivory, [.02, 2.06, .03], [.96, .37, .93]);
  put(g, mushroomCap, capPaint, [.02, 2.18, .03], [1, .73, .97]).rotation.z = .12 * sin(twist);
  for (let y = .49; y <= 1.72; y += .58) {
    const collar = put(g, ringMesh, y > 1.2 ? guava : orchid, [.02, y, 0], [.30, .30, .48]);
    collar.rotation.x = PI / 2;
  }
  return g;
}

function eyes(g, x, y, z, width, facing = 1) {
  const dot = put(g, detailBall, ink, [x, y, z + width * .44],
    [width * .34, width * .31, width * .20]);
  dot.rotation.set(0, facing * .43, facing * -.14);
}

function taperedStroke(group, points, material, radii) {
  const path = new T.CatmullRomCurve3(points.map(p => vec(...p)));
  const steps = 45, sides = 18;
  const normals = path.computeFrenetFrames(steps, false);
  const positions = [], tex = [], indices = [];
  for (let row = 0; row <= steps; row++) {
    const p = row / steps;
    const n = (radii.length - 1) * p;
    const i = Math.min(radii.length - 2, Math.floor(n));
    const radius = T.MathUtils.lerp(radii[i], radii[i + 1], n - i);
    const center = path.getPointAt(p);
    for (let side = 0; side <= sides; side++) {
      const a = side * TAU / sides;
      const vertex = center.clone().addScaledVector(normals.normals[row], cos(a) * radius)
        .addScaledVector(normals.binormals[row], sin(a) * radius);
      positions.push(...vertex);
      tex.push(side / sides, p);
      if (row > 0 && side > 0) {
        const k = row * (sides + 1) + side;
        indices.push(k - sides - 2, k - sides - 1, k, k - sides - 2, k, k - 1);
      }
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(tex, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return put(group, geometry, material, [0, 0, 0]);
}

function elephant(parent, position, size, heading, patternPaint) {
  const g = groupAt(parent, position, size, heading);
  const skin = paint(0xa6a0d6);
  put(g, ball, skin, [0, 1.27, -.26], [.84, .73, 1.04]);
  put(g, ball, patternPaint, [0, 1.66, -.35], [.77, .40, .72]);
  put(g, ball, ivory, [0, 1.98, -.37], [.31, .13, .42]);
  put(g, ball, skin, [0, 1.67, .73], [.66, .72, .65]);
  const trunk = groupAt(g, [0, 1.58, 1.05]);
  taperedStroke(trunk, [[0,0,0], [.03,-.27,.46], [.13,-.25,.85], [.33,.03,1.25], [.41,.53,1.36], [.34,.75,1.36]],
    skin, [.32, .257, .214, .157, .133, .106]);
  put(trunk, ball, skin, [.34,.75,1.36], [.11,.13,.114]);
  put(trunk, detailBall, ink, [.38,.797,1.454], [.042,.026,.016]);
  put(trunk, detailBall, ink, [.294,.797,1.451], [.035,.026,.016]);
  for (const s of [-1, 1]) {
    const ears = groupAt(g, [s * .63, 1.66, .54], 1, s * -.30);
    put(ears, ball, skin, [s * .14, -.035, 0], [.39, .55, .15]).rotation.z = s * -.22;
    put(ears, ball, blush, [s * .18, -.049, .075], [.286, .40, .087]).rotation.z = s * -.22;
    eyes(g, s * .42, 1.83, 1.153, .123, s);
    taperedStroke(g, [[s*.39,1.34,1.07],[s*.49,1.25,1.39],[s*.54,1.29,1.60]], ivory, [.087,.063,.015]);
    for (const z of [-.83, .32]) {
      put(g, ball, skin, [s*.48,.49,z], [.245,.55,.28]);
      put(g, ball, skin, [s*.48,.15,z+.06], [.28,.16,.306]);
      for (const i of [-1,0,1]) put(g, detailBall, ivory, [s*.48+i*.115,.10,z+.306], [.055,.064,.046]);
    }
  }
  stroke(g, [[0,1.24,-1.12],[.13,.96,-1.37],[.25,.72,-1.47]], .057, skin);
  put(g, ball, grape, [.25,.72,-1.47], [.085,.12,.07]);
  put(g, detailBall, maize, [0,2.125,1.036], [.213,.071,.055]);
  return { g, trunk };
}

function giraffe(parent, position, size, heading, spots) {
  const g = groupAt(parent, position, size, heading);
  put(g, ball, spots, [0,1.4,-.4], [.49,.49,.8]);
  taperedStroke(g, [[0,1.28,.15],[0,1.93,.48],[.09,2.72,.36],[.22,3.28,.47],[.23,3.61,.65]], spots, [.31,.24,.175,.13,.155]);
  put(g, ball, spots, [.23,3.60,.73], [.263,.240,.38]);
  put(g, ball, ivory, [.23,3.49,1.083], [.24,.17,.22]);
  for (const s of [-1,1]) {
    eyes(g,.23+s*.2,3.68,.91,.082,s);
    const ear = put(g, ball, spots, [.23+s*.25,3.76,.63], [.21,.074,.14]);
    ear.rotation.z = s*.55;
    put(g, column, ochre, [.23+s*.116,3.89,.62], [.033,.24,.033]);
    put(g, detailBall, guava, [.23+s*.116,4.02,.62], [.066,.066,.067]);
    for (const z of [-.83,.12]) {
      put(g, ball, spots, [s*.26,.71,z], [.116,.69,.104]).rotation.x = z > 0 ? .12 : -.15;
      put(g, detailBall, ink, [s*.26,.106,z+.085], [.133,.11,.155]);
    }
  }
  stroke(g, [[0,1.53,-1.11],[-.21,1.18,-1.37],[-.27,.87,-1.4]], .035, ochre);
  put(g, detailBall, ink, [-.27,.86,-1.40], [.069,.133,.066]);
  return g;
}

function treeFrog(parent, position, size, heading, dot) {
  const g = groupAt(parent, position, size, heading);
  put(g, ball, dot, [0,.61,0], [.79,.55,.7]);
  put(g, ball, leaf, [0,1,.36], [.72,.38,.48]);
  put(g, ball, celery, [0,.74,.624], [.58,.24,.218]);
  stroke(g, [[-.42,.81,.756],[0,.73,.823],[.41,.827,.749]], .034, leaf, 16);
  for (const s of [-1,1]) {
    put(g, ball, leaf, [s*.43,1.23,.42], [.221,.248,.23]);
    eyes(g,s*.43,1.287,.593,.11,s);
    const haunch = put(g, ball,turquoise,[s*.66,.351,-.28],[.29,.30,.52]);
    haunch.rotation.y = s*.43;
    stroke(g,[[s*.43,.72,.44],[s*.65,.30,.79],[s*.73,.13,1.03]],.093,leaf,15);
    for (const i of [0,1,2]) {
      const toe = [s*(.71+i*.13),.082,1.22-i*.084];
      stroke(g,[[s*.72,.13,1.03],[(toe[0]+s*.73)/2,.092,1.12],toe],.035,celery,8);
      put(g,detailBall,maize,toe,[.048,.030,.063]);
    }
  }
  return g;
}

function penguin(parent, pos, scale, azimuth, collar) {
  const g = groupAt(parent, pos, scale, azimuth);
  put(g,ball,ink,[0,.75,0],[.43,.71,.37]);
  put(g,ball,ivory,[0,.69,.195],[.31,.53,.238]);
  put(g,ball,ink,[0,1.31,.046],[.37,.34,.34]);
  for (const s of [-1,1]) {
    put(g,ball,ivory,[s*.147,1.34,.314],[.086,.091,.066]);
    eyes(g,s*.149,1.354,.357,.066,s);
    put(g,ball,persimmon,[s*.175,.084,.12],[.14,.074,.21]);
    put(g,ball,ink,[s*.38,.83,-.02],[.123,.36,.121]).rotation.z = s*.46;
  }
  put(g,ball,maize,[0,1.26,.43],[.10,.054,.14]);
  put(g,ball,collar,[0,1.096,.29],[.34,.09,.12]);
  put(g,cone,collar,[.048,1.68,.01],[.192,.29,.192]).rotation.z = -.29;
  put(g,detailBall,maize,[.089,1.831,.01],[.041,.041,.041]);
  return g;
}

function arcadeFacade(wall, frame, glass) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 768;
  const c = canvas.getContext('2d');
  c.fillStyle = wall;
  c.fillRect(0, 0, 512, 768);
  for (let row = 0; row < 3; row++) {
    const base = 52 + row * 232;
    for (let bay = 0; bay < 3; bay++) {
      const x = 24 + bay * 167;
      const arch = (left, top, width, height) => {
        c.beginPath();
        c.moveTo(left, top + height);
        c.lineTo(left, top + width / 2);
        c.arc(left + width / 2, top + width / 2, width / 2, PI, TAU);
        c.lineTo(left + width, top + height);
        c.closePath();
        c.fill();
      };
      c.fillStyle = frame;
      arch(x, base, 134, 177);
      c.fillStyle = glass;
      arch(x + 10, base + 12, 114, 153);
      c.fillStyle = '#c4c5ad';
      c.fillRect(x + 66, base + 25, 3, 139);
      c.fillRect(x + 14, base + 86, 105, 4);
      c.fillRect(x + 14, base + 126, 105, 3);
      c.fillStyle = '#112b45';
      c.fillRect(x + 18, base + 92, 44, 30);
      c.fillRect(x + 72, base + 132, 47, 29);
      c.fillStyle = frame;
      c.fillRect(x - 3, base + 177, 140, 6);
    }
    c.fillStyle = frame;
    c.fillRect(0, base + 200, 512, 13);
    c.fillStyle = '#2c436758';
    c.fillRect(0, base + 213, 512, 5);
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 5;
  return paint(0xffffff, { map });
}

const dome = new T.LatheGeometry([
  [1.06, 0], [1.04, .1], [.91, .30], [.77, .56], [.54, .76], [.28, .91], [.017, .98],
].map(([x,y]) => new T.Vector2(x,y)), 36);
const tentRoof = new T.LatheGeometry([
  [1.04, 0], [1, .16], [.78, .28], [.55, .49], [.34, .77], [.14, 1.15], [.017, 1.42],
].map(([x,y]) => new T.Vector2(x,y)), 32);

function pennants(scene, a, b, sag, colors) {
  const ends = [vec(...a), vec(...b)];
  const nodes = [];
  const positions = [];
  const faceColors = [];
  const sand = .09;
  for (let i = 0; i <= 17; i++) {
    const t = i / 17;
    const path = ends[0].clone().lerp(ends[1], t);
    path.y -= sin(t * PI) * sag;
    nodes.push(path);
  }
  for (let i = 0; i < nodes.length - 1; i++) {
    const start = nodes[i].clone().lerp(nodes[i + 1], sand);
    const end = nodes[i].clone().lerp(nodes[i + 1], 1 - sand);
    const tip = start.clone().lerp(end, .55);
    tip.y -= Math.min(2.4, start.distanceTo(end) * .69);
    tip.z += i % 2 ? .36 : -.22;
    positions.push(...start, ...end, ...tip);
    const { r,g,b } = colors[i % colors.length].color;
    faceColors.push(r,g,b,r,g,b,r,g,b);
  }
  stroke(scene, nodes.map(point => [...point]), .037, ivory, 40);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new T.Float32BufferAttribute(faceColors, 3));
  geometry.computeVertexNormals();
  put(scene, geometry, paint(0xffffff, { vertexColors: true, side: T.DoubleSide }), [0,0,0]);
}

function pavilion(parent, pos, scale, tilt, type, decorated) {
  const g = groupAt(parent, pos, scale, tilt);
  const { redStripe, vioStripe, seaStripe, counterCheck, facades } = decorated;
  const base = [ivory, turquoise, guava, grape][type];
  if (type === 1 || type === 3) {
    const roof = type === 1 ? dome : tentRoof;
    const bodyHeight = type === 1 ? 3.3 : 2.22;
    put(g, column, ivory, [0,.13,0], [1.49,.26,1.49]);
    put(g, column, base, [0,bodyHeight/2,0], [1.17,bodyHeight,1.17]);
    put(g, roof, type === 1 ? vioStripe : redStripe, [0,bodyHeight,0], [1.42,1.35,1.42]);
    put(g, column, maize, [0,bodyHeight,0], [1.44,.151,1.44]);
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12;
      const p = [cos(a) * 1.2, bodyHeight / 2, sin(a) * 1.2];
      put(g, column, ivory, p, [.048,bodyHeight,.048]);
      put(g, detailBall, lantern, [p[0]*1.198,bodyHeight-.15,p[2]*1.198],[.084,.085,.084]);
      const pane = put(g, box, i % 3 ? ultramarine : grape,
        [cos(a+.245)*1.13,bodyHeight*.57,sin(a+.245)*1.13],[.31,bodyHeight*.49,.077]);
      pane.rotation.y = PI/2 - a - .245;
    }
    put(g, ball, maize, [0,bodyHeight+(type === 1 ? 1.40 : 2.05),0],[.12,.14,.12]);
  } else {
    const h = type === 0 ? 3.7 : 4.65;
    put(g, box, facades[type === 0 ? 0 : 1], [0,h/2,0], [2.05,h,1.63]);
    put(g, box, ivory, [0,.12,0], [2.29,.24,1.85]);
    put(g, box, ivory, [0,h+.09,0], [2.33,.24,1.92]);
    put(g, box, counterCheck, [0,h+.264,0], [2.12,.18,1.74]);
    put(g, dome, type === 0 ? seaStripe : vioStripe, [0,h+.343,0], [1.064,1.17,.81]);
    for (const s of [-1,1]) for (const z of [-.86,.86]) {
      put(g, column, ivory, [s*1.06,h*.5,z],[.089,h,.089]);
      put(g, detailBall, maize, [s*1.05,h+.437,z],[.085,.104,.085]);
    }
    put(g, column, ochre, [0,h+1.62,0],[.026,.47,.026]);
    put(g, detailBall, maize, [0,h+1.86,0],[.087,.094,.087]);
  }
  return g;
}

function conservatory(parent, pos, scale, angle, decor) {
  const g = groupAt(parent, pos, scale, angle);
  put(g, box, ivory, [0,.18,0], [4.23,.36,2.48]);
  put(g, box, decor.facades[2], [0,1.08,0], [4.02,1.67,2.2]);
  const canopy = paint(0x9dbf9e, { metalness: .10, roughness: .27, transparent: true, opacity: .69 });
  const roofShape = new T.CylinderGeometry(1,1,1,36,1,true,0,PI);
  const roof = put(g, roofShape, canopy, [0,1.90,0], [1.10,4.12,1.11]);
  roof.rotation.z = PI/2;
  for (let bay = -5; bay <= 5; bay++) {
    const points = [];
    for (let step = 0; step <= 9; step++) {
      const a = PI * step / 9;
      points.push([bay*.388,1.89+sin(a)*1.135,cos(a)*1.117]);
    }
    stroke(g, points, .016, ivory, 16);
  }
  for (let step = 0; step < 9; step++) {
    const a = PI * step / 8;
    stroke(g,[[-2.1,1.89+sin(a)*1.136,cos(a)*1.122],[0,1.89+sin(a)*1.136,cos(a)*1.122],
      [2.1,1.89+sin(a)*1.136,cos(a)*1.122]],.014,ivory,5);
  }
  return g;
}

const landShapes = Array.from({length:4},(_,index)=>{
  const turf = new T.CylinderGeometry(1.025, 1.095, .15, 21, 1);
  const rock = new T.CylinderGeometry(1.10, .29, .93, 21, 3);
  for(const shape of [turf,rock]) {
    const positions=shape.attributes.position;
    for(let i=0;i<positions.count;i++) {
      const x=positions.getX(i),z=positions.getZ(i);
      const a=Math.atan2(z,x);
      const outline=1+.092*cos(a*3+index)+.062*sin(a*5-index*.68)+.074*cos(a*2-index*.8);
      positions.setXYZ(i,x*outline,positions.getY(i)-.035*sin(a*7+index)*Math.hypot(x,z),z*outline);
    }
    shape.computeVertexNormals();
  }
  return { turf, rock };
});
function garden(scene, position, size, variant) {
  const g = groupAt(scene, position, size, variant * .39);
  const {turf,rock}=landShapes[variant%landShapes.length];
  put(g, rock, variant % 2 ? grape : ultramarine, [0,-.43,0], [1,1,.85]);
  put(g, turf, variant % 2 ? moss : leaf, [0,0,0], [1.04,1,.88]);
  put(g, turf, fern, [0,.061,0], [.89,.38,.8]);
  return g;
}

function butterfly(parent, position, size, angle, upperPaint, spotPaint) {
  const g = groupAt(parent, position, size, angle);
  const wings = [];
  for (const s of [-1, 1]) {
    const wing = groupAt(g, [s*.064,0,0]);
    wing.rotation.z = .2 * s;
    const front = put(wing, petal, upperPaint, [s*.06,0,0],[.8,.45,1.35]);
    front.rotation.y = s * 1.07;
    const rear = put(wing, lobed, flowerSilks[s === 1 ? 4 : 3], [s*.035,0,.08],[.66,.45,1.01]);
    rear.rotation.y = s*2.0;
    const spot = put(wing, detailBall, spotPaint, [s*.61,.25,.46],[.096,.047,.098]);
    spot.rotation.y = s*1.16;
    wings.push(wing);
  }
  put(g,ball,ink,[0,0,0],[.075,.084,.45]);
  for (const s of [-1,1]) {
    stroke(g,[[0,.036,.34],[s*.099,.12,.49],[s*.17,.17,.60]],.018,ink,10);
    put(g,detailBall,maize,[s*.17,.17,.60],[.031,.031,.031]);
  }
  return { g, wings };
}

function palm(parent,pos,size,azimuth) {
  const g=groupAt(parent,pos,size,azimuth);
  taperedStroke(g,[[0,0,0],[.04,1.17,0],[.22,2.18,.02],[.47,3.08,.17]],ochre,[.172,.128,.107,.088]);
  for(let i=0;i<10;i++){
    const a=i*TAU/10;
    const leaf=put(g,lobed,leafSilks[i%5],[.46,3.02,.17],[.27,.59,1.4+(i%4)*.17]);
    leaf.rotation.set(i%3*.14,a,0,'YXZ');
  }
  for(let i=0;i<4;i++) put(g,detailBall,maize,[.45+i*.08,2.92,.16+i%2*.11],[.075,.104,.075]);
}

function mergeStaticScenery(root, dynamic) {
  root.updateMatrixWorld(true);
  const batches = new Map();
  const world = new T.Vector3();
  function visit(object) {
    if (dynamic.has(object)) return;
    if (object.isMesh && !object.isSkinnedMesh && !object.material.transparent && !Array.isArray(object.material)) {
      world.setFromMatrixPosition(object.matrixWorld);
      const cell = [world.x, world.y, world.z].map(value => Math.floor(value / 60)).join(',');
      const layout = Object.keys(object.geometry.attributes).sort().join(',');
      const key = `${object.material.id}:${cell}:${layout}:${Boolean(object.geometry.index)}`;
      if (!batches.has(key)) batches.set(key, []);
      batches.get(key).push(object);
    }
    for (const child of object.children) visit(child);
  }
  visit(root);
  for (const objects of batches.values()) {
    if (objects.length < 2) continue;
    const meshes = objects.map(object => object.geometry.clone().applyMatrix4(object.matrixWorld));
    const merged = mergeGeometries(meshes);
    for (const geometry of meshes) geometry.dispose();
    if (!merged) continue;
    root.add(new T.Mesh(merged, objects[0].material));
    for (const object of objects) object.removeFromParent();
  }
}

const sculptedCrown = new T.IcosahedronGeometry(1, 2);
const crownColors = [paint(0x1a744d), paint(0x079669), paint(0x33a151), paint(0x84bc3c)];
const bark = paint(0x783d70);
const barkHighlight = paint(0x9c4d6f);
const barkShade = paint(0x572963);

function spiralTree(park) {
  const { x, z } = treeSpiral;
  const tree = groupAt(park, [x, -5.0, z]);
  tree.name = 'Canopy tree';
  const trunk = [[0,0,0],[1.7,15,-.7],[.8,30,1.1],[-1.5,49,.6],[-.2,67,-.8],[2.1,83,-.5],[3.9,99,2.0]];
  taperedStroke(tree, trunk, bark, [8.2,6.95,5.8,5.3,4.8,3.15,2.00]);
  for (let i=0; i<7; i++) {
    const a = i * TAU / 7;
    const point = (r,y,twist=0) => [r*cos(a+twist),y,r*sin(a+twist)];
    taperedStroke(tree, [point(4.8,21),point(6.6,12),point(8.8,4,.17),point(14.2,.35,.24)],
      i%3 ? barkShade : barkHighlight, [2.05,1.91,1.18,.22]);
    for (let crease=0; crease<3; crease++) {
      const turn = crease * .08;
      stroke(tree,[point(7.9,2,turn),point(7.4,13,turn+.19),point(5.5,33,turn+.10),
        point(5.23,49,turn-.045),point(5.02,66,turn-.16)],.105,crease%2 ? barkShade : barkHighlight);
    }
  }
  // Especially the lower forks stay inside the radius of the running rails.
  for (let i=0; i<7; i++) {
    const a = i*TAU/7+.24;
    const side = (r,y,offset=0) => [cos(a+offset)*r,y,sin(a+offset)*r];
    const start=61+(i%3)*6;
    const landing=94+(i%4)*3;
    const tip=23+i%3*3.5;
    taperedStroke(tree,[side(2,start),side(8,start+13,.06),side(12,landing-10,.08),side(tip,landing,.13)],
      i%3 ? bark : barkHighlight,[2.8,2.18,1.62,.58]);
    for (let j=0;j<4;j++) {
      const crownPos=side(tip-8+j*4,landing+j*.84,(j-1.5)*.14);
      const chunk=put(tree,sculptedCrown,crownColors[(i+j)%4],crownPos,[9+j*.8,4.8+(i+j)%3,8+j*.7]);
      chunk.rotation.set(.13+j*.24,i*.8,.14-i*.07);
      for (let print=0;print<2;print++) {
        const blade=put(tree,lobed,leafSilks[(i+j+print)%5],
          [crownPos[0]+(print===0?-5:3),crownPos[1]+1.0,crownPos[2]-4],
          [7.4,6.1,12.2]);
        blade.rotation.set(-.23 + print*.4,a+.6+print*.97,0,'YXZ');
      }
    }
  }
  put(tree,sculptedCrown,crownColors[1],[4.0,109,0],[19,9,16]);
  put(tree,sculptedCrown,crownColors[3],[-6.9,109,6.6],[12,6.4,11]);
  for(let i=0;i<5;i++) {
    const a=i*TAU/5;
    const x=7.1*cos(a),z=7.1*sin(a);
    const y=34+i*5.2;
    const slot=put(tree,detailBall,barkShade,[x*.74,y,z*.74],[.75,2.4,.36]);
    slot.rotation.y=PI/2-a;
    const trim=put(tree,detailBall,maize,[x*.76,y+.31,z*.76],[.45,1.26,.34]);
    trim.rotation.y=PI/2-a;
  }
}

function pedestal(park, pos, [width, depth, height], rotation, primary, trim) {
  const g = groupAt(park,pos,1,rotation);
  put(g,box,primary,[0,-height*.55,0],[width,height,depth]);
  put(g,box,trim,[0,-.38,0],[width*1.05,.72,depth*1.06]);
  put(g,box,ivory,[0,-.069,0],[width, .138, depth]);
  return g;
}

const shaftGeometry = new T.LatheGeometry([
  [1.28,0],[1.28,.065],[1.08,.08],[1.01,.12],[.83,.14],
  [.695,.72],[.86,.77],[1.01,.79],[1.07,.85],[1.2,.87],[1.23,.98],
].map(([r,y])=>new T.Vector2(r,y)),28);

function columnShaft(park,pos,rise,radius,surface,trim) {
  const g=groupAt(park,pos);
  put(g,shaftGeometry,surface,[0,0,0],[radius,rise,radius]);
  for(const fraction of [.064,.122,.785,.883,.973]) {
    const outer=fraction===.064?1.26:fraction===.122?1.04:fraction<.8?1.0:1.22;
    put(g,column,trim,[0,rise*fraction,0],[radius*outer,rise*.031,radius*outer]);
  }
  return g;
}

const terraceDots = new T.SphereGeometry(1,12,8);

function paradeTower(park,pos,radius,height,design) {
  const {wall,brick,band,metal,domePaint}=design;
  const g=groupAt(park,pos);
  g.name='Circus terrace tower';
  put(g,column,ivory,[0,.35,0],[radius*1.13,.70,radius*1.13]);
  put(g,column,metal,[0,height*.058,0],[radius*1.03,height*.09,radius*1.03]);
  put(g,column,wall,[0,height*.487,0],[radius,height*.854,radius]);
  for (const [deckIndex,deckFraction] of [.235,.49,.745,.91].entries()) {
    const deck=height*deckFraction;
    put(g,column,brick,[0,deck-1.5,0],[radius*1.017,2.8,radius*1.017]);
    put(g,column,band,[0,deck,0],[radius*1.203,.70,radius*1.203]);
    put(g,column,metal,[0,deck+.49,0],[radius*1.225,.31,radius*1.225]);
    const line=put(g,ringMesh,metal,[0,deck+2.08,0],[radius*1.174,radius*1.174,1.16]);
    line.rotation.x=PI/2;
    for(let i=0;i<14;i++){
      const angle=i*TAU/14;
      const px=cos(angle)*radius*1.18;
      const pz=sin(angle)*radius*1.18;
      put(g,column,metal,[px,deck+1.26,pz],[.11,1.6,.11]);
      if (deckIndex===1 || deckIndex===2) {
        const alcove=put(g,box,ultramarine,[cos(angle)*radius,deck+4.8,sin(angle)*radius],
          [radius*.39,3.9,.19]);
        alcove.rotation.y=PI/2-angle;
        const frame=put(g,box,ivory,[cos(angle)*radius*1.01,deck+6.2,sin(angle)*radius*1.01],
          [radius*.42,.23,.18]);
        frame.rotation.y=PI/2-angle;
      }
    }
  }
  put(g,dome,domePaint,[0,height*.933,0],[radius*.98,height*.24,radius*.98]);
  put(g,detailBall,maize,[0,height*1.17,0],[.42,.51,.42]);
  for(let i=0;i<16;i++){
    const a=i*TAU/16;
    put(g,terraceDots,lantern,[cos(a)*radius*1.225,height*.745+.11,sin(a)*radius*1.225],[.29,.29,.29]);
  }
  return g;
}

function smallArch(park,pos,width,height,thick,azimuth,shaft,stripe) {
  const g=groupAt(park,pos,1,azimuth);
  const crownY=height*.58;
  for(const s of [-1,1]) columnShaft(g,[s*width/2,0,0],crownY,thick*1.08,shaft,maize);
  const points=Array.from({length:15},(_,i)=>{
    const a=i*PI/14;
    return [cos(a)*width/2,crownY+sin(a)*height*.42,0];
  });
  stroke(g,points,thick,stripe,38);
  const cap=put(g,detailBall,maize,[0,height+.45,0],[thick*.8,.85,thick*.8]);
  cap.scale.y=1.05;
  return g;
}

function conduit(park, points, radius, stripe, collar) {
  const pipe=stroke(park,points,radius,stripe,47);
  pipe.name='Striped pedestrian tube';
  const curve=pipe.geometry.parameters.path;
  for(const t of [.06,.29,.48,.69,.92]) {
    const position=curve.getPointAt(t);
    const joint=put(park,ringMesh,collar,[...position],[radius*1.045,radius*1.045,2.85]);
    joint.quaternion.setFromUnitVectors(vec(0,0,1),curve.getTangentAt(t));
  }
}

function liftGallery(park, position, width, length, rise, wall, roof) {
  const gallery = groupAt(park, position);
  gallery.name = 'Carnival lift gallery';
  const beam = (from, to, material, size) => {
    const start = vec(...from), end = vec(...to);
    const brace = put(gallery, box, material, [...start.clone().lerp(end, .5)],
      [size, start.distanceTo(end), size]);
    brace.quaternion.setFromUnitVectors(vec(0, 1, 0), end.clone().sub(start).normalize());
  };
  const edge = width * .39;
  const bays = [-.43, -.14, .14, .43].map(offset => offset * length);
  for (const x of [-edge, edge]) {
    for (const z of bays) columnShaft(gallery, [x, 0, z], rise, 1.18, wall, maize);
    for (const tier of [.3, .59, .89]) {
      put(gallery, box, grape, [x, rise * tier, 0], [1.65, .92, length]);
      for (let bay = 0; bay < bays.length - 1; bay++) {
        beam([x, rise * (tier - .23), bays[bay]], [x, rise * tier, bays[bay + 1]], maize, .41);
        beam([x, rise * tier, bays[bay]], [x, rise * (tier - .23), bays[bay + 1]], maize, .41);
      }
    }
  }
  put(gallery, box, grape, [0, rise, 0], [width, 1.7, length]);
  put(gallery, box, maize, [0, rise + .95, 0], [width * 1.06, .38, length * 1.03]);
  put(gallery, box, wall, [0, rise + 2.6, 0], [width * .92, 3.1, length * .98]);
  put(gallery, box, maize, [0, rise + 4.05, 0], [width, .56, length]);
  const awning = put(gallery, column, roof, [0, rise + 7.25, -length * .31],
    [width * .43, length * .31, width * .43]);
  awning.rotation.x = PI / 2;
  for (const x of [-edge, edge]) {
    put(gallery, box, maize, [x, rise + 8.3, -length * .31], [.3, .3, length * .31]);
    for (const z of [-.456, -.165, -.32]) {
      put(gallery, box, persimmon, [x, rise + 6.03, z * length], [.34, 4.9, .37]);
    }
  }
  return rise + 4.34;
}

function perchedHornbill(park, position, size, heading) {
  const bird = groupAt(park, position, size, heading);
  bird.name = 'Hornbill parade figure';
  put(bird, ball, ultramarine, [0,.88,-.26], [.46,.5,.86]);
  put(bird, ball, ivory, [0,.94,.28], [.405,.352,.46]);
  put(bird, ball, ultramarine, [0,1.37,.52], [.366,.339,.42]);
  put(bird, ball, maize, [0,1.31,.89], [.27,.218,.66]);
  put(bird, ball, persimmon, [0,1.31,1.30], [.228,.144,.30]);
  put(bird, detailBall, ochre, [0,1.58,.94], [.25,.13,.31]);
  stroke(bird, [[-.19,1.25,1.29],[0,1.23,1.49],[.21,1.24,1.27]], .018, ochre, 14);
  for (const side of [-1, 1]) {
    eyes(bird, side * .23, 1.44, .781, .078, side);
    stroke(bird, [[side*.18,.56,-.31],[side*.19,.26,-.19],[side*.2,.07,-.22]], .054, ochre, 12);
    for (const offset of [-.09, 0, .09]) {
      stroke(bird, [[side*.2,.08,-.23],[side*.21+offset,.05,-.07],[side*.21+offset,.035,.07]], .037, ochre, 8);
    }
    const wing = groupAt(bird, [side*.29,.78,-.26]);
    wing.rotation.z = side * .19;
    for (let i = 0; i < 4; i++) {
      const feather = put(wing, lobed, flowerSilks[(i + 3) % 7],
        [side*.095,i*.035,-i*.082], [.36,.54,1.42-i*.16]);
      feather.rotation.y = side * (1.84 + i*.24);
    }
  }
  for (let i = -1; i <= 1; i++) {
    const feather = put(bird, petal, flowerSilks[3 + i], [i*.135,.73,-.88], [.32,.63,.87]);
    feather.rotation.y = PI + i * .35;
  }
}

export function buildParade(scene, models, random) {
  const animations = [];
  const mixers = [];
  const dynamic = new Set();
  const park = groupAt(scene, [0, 0, 0]);
  park.name = 'Parade scenery';
  const redStripe = pattern('#f05632', '#ffdc85', 'stripes');
  const vioStripe = pattern('#5531b8', '#f3bdde', 'stripes');
  const seaStripe = pattern('#118971', '#edce42', 'stripes');
  const counterCheck = pattern('#342b88', '#ffdc83', 'diamond');
  const elephantCoat = pattern('#ee5334', '#f7c63f', 'diamond');
  const giraffeSpots = pattern('#eeb146', '#a44544', 'spots');
  const frogSpots = greenSpots();
  const caps = [
    pattern('#ee597e', '#ffe6a5', 'dots'), pattern('#6b45ca', '#ffbcd7', 'dots'),
    pattern('#f6ba36', '#fff1c1', 'dots'), pattern('#1d865f', '#f7df68', 'dots'),
  ];
  const decor = {
    redStripe, vioStripe, seaStripe, counterCheck, facades: [
      arcadeFacade('#ffe28c', '#e15055', '#5842a6'),
      arcadeFacade('#f6a3b6', '#7348c2', '#464296'),
      arcadeFacade('#eac449', '#21927d', '#278f9e'),
    ],
  };
  const designs = [
    { wall: persimmon, brick: ultramarine, band: grape, metal: maize, domePaint: vioStripe },
    { wall: turquoise, brick: vioStripe, band: ultramarine, metal: maize, domePaint: seaStripe },
    { wall: grape, brick: redStripe, band: guava, metal: ivory, domePaint: counterCheck },
    { wall: maize, brick: grape, band: persimmon, metal: ivory, domePaint: redStripe },
  ];
  const flags = [maize, guava, cornflower, ivory, fern, orchid, persimmon];
  // Broad city terraces are tied together below track level. The small decks step up from them.
  const grounds = [
    { position: [-25, 1, 21], size: 38, profile: [1.08, .41, .96] },
    { position: [24, -4, 26], size: 29, profile: [1.0, .49, 1.35] },
    { position: [82, -6, -12], size: 44, profile: [1.08, .49, 1.5] },
    { position: [120, -5, -21], size: 34, profile: [1.09, .50, 1.3] },
    { position: [67, -7, -79], size: 26, profile: [1.19, .63, .88] },
    { position: [36, -5, 68], size: 29, profile: [1.3, .53, .98] },
    { position: [-20, 0, 83], size: 15, profile: [1.0, .55, .82] },
    { position: [29, 6, -53], size: 11, profile: [1.14, .5, 1.3] },
    { position: [145, -3, 64], size: 13, profile: [1.20, .7, .91] },
    { position: [-12, -4, -51], size: 20, profile: [1.13, .46, 1.40] },
    { position: [-29, -4, 94], size: 20, profile: [1.23, .48, 1.38] },
  ];
  for (const [i,{position,size,profile}] of grounds.entries()) {
    const land = garden(park, position, size, i);
    land.scale.multiply(vec(...profile));
  }

  const samples = Array.from({length: Math.ceil(trackLength/1.05)},
    (_,i)=>pointAt(i*1.05));
  function keepClear(x, z, bottom, top, radius) {
    return samples.every(p => p.y < bottom - 3.8 || p.y > top + 3.8 ||
      (p.x-x) ** 2+(p.z-z) ** 2 > (radius+3.8) ** 2);
  }
  function towerAt(pos,rise,radius,type,direction) {
    const [x,bottom,z]=pos;
    const step=vec(...direction).normalize().multiplyScalar(2.15);
    for(let i=0;i<=9;i++){
      const cx=x+i*step.x,cz=z+i*step.z;
      if(keepClear(cx,cz,bottom-2,bottom+rise*1.2,radius*1.25)){
        pedestal(park,[cx,bottom,cz],[radius*1.8,radius*1.8,4.2],.31,grape,maize);
        return paradeTower(park,[cx,bottom,cz],radius,rise,designs[type]);
      }
    }
  }
  // The two faces of the station boulevard are intentionally different in scale and height.
  towerAt([-23,3,-16],45,11.7,0,[-1,0,.07]);
  towerAt([26,2,5],52,11.6,1,[1,0,0]);
  towerAt([32,0,-36],40,9.6,3,[1,0,-.4]);
  towerAt([-25,3,27],34,8.5,2,[-1,0,.22]);
  towerAt([50,-3,-98],37,12.8,1,[0,0,-1]);
  towerAt([145,-4,-58],40,10.0,2,[1,0,-.1]);
  towerAt([146,-3,-3],55,10.5,0,[1,0,.05]);
  towerAt([127,-3,41],30,9.3,3,[1,0,1]);
  towerAt([83,-3,44],43,11.0,2,[.1,0,1]);
  towerAt([44,-3,82],34,10.5,0,[0,0,1]);
  towerAt([17,1,55],32,8,1,[1,0,.2]);
  towerAt([-37,0,64],38,9.6,3,[-1,0,0]);
  towerAt([-26,-4,115],42,9.7,2,[-.34,0,1]);

  const westLift = [-16, 4, -50];
  const eastLift = [34, 1, -47];
  const westDeck = liftGallery(park, westLift, 14, 29, 43, redStripe, seaStripe);
  const eastDeck = liftGallery(park, eastLift, 12, 33, 55, vioStripe, redStripe);
  const elephantPlatform = [westLift[0], westLift[1] + westDeck, westLift[2] + 5.2];
  const {trunk: liftTrunk} = elephant(park, elephantPlatform, 5.75, .64, elephantCoat);
  dynamic.add(liftTrunk);
  animations.push(time => { liftTrunk.rotation.z = sin(time * 1.12) * .07; });
  perchedHornbill(park, [eastLift[0], eastLift[1] + eastDeck, eastLift[2] + 7.1], 6.6, -.79);

  const pillarLines=[
    { y: 3, height:31, r:2.25, shell:vioStripe, trim:maize, points:[[-10.6,32],[-11.8,18],[-14.0,3],[-16.4,-12]] },
    { y: 5, height:39, r:2.65, shell:counterCheck, trim:ivory, points:[[11.5,27],[12.5,13],[13.2,-2],[16.0,-15]] },
    { y:-2, height:36, r:3.1, shell:seaStripe, trim:maize, points:[[34,-62],[51,-58],[69,-57]] },
    { y:-4, height:34, r:2.65, shell:redStripe, trim:maize, points:[[35,28],[48,35],[63,48],[78,55]] },
    { y:-4, height:46, r:2.8, shell:vioStripe, trim:maize, points:[[132,-52],[138,-38],[142,-25]] },
  ];
  for(const {y,height,r,shell,trim,points} of pillarLines) {
    for(const [i,[x,z]] of points.entries()) {
      const rise=height+i%3*3;
      if(keepClear(x,z,y-3,y+rise,r*1.28)){
        pedestal(park,[x,y,z],[r*3,r*3,3],.18,grape,turquoise);
        columnShaft(park,[x,y,z],rise,r,shell,trim);
      }
    }
  }

  for(const [pos,width,height,thick,azimuth,shaft,stripe] of [
    [[0,4,20],23.8,30.5,1.9,0,redStripe,vioStripe],
    [[1.5,1,-14],26.4,46.6,2.15,-.1,seaStripe,redStripe],
    [[16.5,-3,-60],26.0,87.0,2.35,-.46,counterCheck,redStripe],
    [[47,-5,-79],23.5,40,2.65,-PI/2,redStripe,counterCheck],
    [[57,-5,26],22.6,27.2,1.93,PI*.57,vioStripe,redStripe],
    [[23,-2,85],31.8,58.6,2.45,-.66,seaStripe,vioStripe],
    [[-1,-1,72],24.8,36.6,2.15,-.26,redStripe,seaStripe],
  ]){
    const [x,y,z]=pos;
    const side=(lx,ly)=>[x+cos(azimuth)*lx,y+ly,z-sin(azimuth)*lx];
    const span=Array.from({length:16},(_,i)=>side(cos(i*PI/15)*width/2,height*.58+sin(i*PI/15)*height*.42));
    const feet=[side(-width/2,0),side(width/2,0)];
    if(span.every(p=>clearanceAt(...p)>thick+4.1) && feet.every(([cx,cy,cz])=>keepClear(cx,cz,cy,cy+height*.58,thick*1.38))){
      for(const foot of feet)pedestal(park,foot,[thick*3.3,thick*3.3,4],.16,grape,maize);
      smallArch(park,pos,width,height,thick,azimuth,shaft,stripe);
    }
  }

  const conduits=[
    { points:[[-26,31,1],[-18,33,-7],[-13,39,-15],[-17,47,-27],[-27,47,-41]], r:2.35, stripe:vioStripe, collar:maize },
    { points:[[27,28,19],[18,29,10],[17,35,-4],[27,40,-13],[33,34,-30]], r:2.45, stripe:redStripe, collar:ivory },
    { points:[[-36,44,-15],[-21,53,-18],[4,52,-23],[17,45,-30],[29,42,-32]], r:2.2, stripe:seaStripe, collar:maize },
    { points:[[148,20,-52],[142,23,-45],[141,29,-34],[141,39,-25],[145,39,-10]], r:3.0, stripe:vioStripe, collar:maize },
    { points:[[91,23,39],[83,27,45],[70,30,47],[63,28,57],[60,20,66]],r:2.4,stripe:counterCheck,collar:maize },
    { points:[[27,28,77],[24,34,70],[13,38,75],[6,40,86],[-5,34,93]],r:2.5,stripe:seaStripe,collar:ivory },
  ];
  for(const {points,r,stripe,collar} of conduits) {
    const path=new T.CatmullRomCurve3(points.map(p=>vec(...p)));
    if(path.getPoints(34).every(p=>clearanceAt(...p)>r+4.1)) conduit(park,points,r,stripe,collar);
  }

  spiralTree(park);
  conservatory(park,[-41,2,14],3.9,.31,decor);
  pavilion(park,[14,2,28],3.0,.63,3,decor);
  pavilion(park,[32,2,36],3.5,.12,2,decor);
  pavilion(park,[-36,3,-30],4.8,-.27,1,decor);
  pavilion(park,[94,-3,64],4.1,.36,3,decor);
  conservatory(park,[35,-2,102],5.25,.11,decor);
  pavilion(park,[-36,2,90],4.4,-.23,0,decor);

  for (const [x, z, rise, radius, size, surface, bloom] of [
    [-1.5, -62.0, 63, 3.05, 7.8, counterCheck, 0],
    [14.5, 73.5, 40, 3.15, 7.15, redStripe, 1],
    [34.5, 96.5, 37, 4.07, 8.05, seaStripe, 4],
    [-10.5, 88.0, 29, 2.8, 5.8, vioStripe, 2],
  ]) {
    const crown = rise - 2;
    if (!keepClear(x, z, -2, crown + size * 2.5, Math.max(radius * 1.9, size * 1.18))) continue;
    pedestal(park, [x, -2, z], [radius * 3.2, radius * 3.2, 4.4], .29, grape, maize);
    columnShaft(park, [x,-2,z], rise, radius, surface, maize);
    put(park, column, cornflower, [x, crown - .35, z], [radius * 1.52, .7, radius * 1.52]);
    put(park, column, maize, [x, crown - .82, z], [radius * 1.58, .30, radius * 1.58]);
    blossom(park, [x, crown, z], size, -(bloom * .8), bloom, 2);
    fernFan(park, [x, crown, z], size * .65, bloom * .66, bloom % 5, true);
  }

  for (const [i,[x,y,z,r]] of [
    [-22,3,36,9.1], [21,2,14,7.8], [-23,4,6,8.5], [28,3,-18,10.6], [-18,3,-30,10.9],
    [46,-4,-61,8.6],[84,-3,-61,7.4],[128,-5,-57,8.2],[146,-3,35,9.5],[94,-3,35,6.1],
    [70,-2,42,7.1],[44,-2,53,11.0],[21,-1,81,8.2],[-25,2,68,6.7],
  ].entries()) {
    if(!keepClear(x,z,y-1,y+r*2.9,r*1.1)) continue;
    pedestal(park,[x,y,z],[r*.72,r*.72,4.1],i*.34,turquoise,maize);
    mushroom(park,[x,y,z],r,caps[i%4],i*.49);
  }
  for(const [i,[x,y,z,r]] of [
    [-12,4,38,4.3],[13,5,37,4.8],[-15,4,19,6.4],[14,4,13,6.5],
    [-15,7,-9,9],[17,6,-27,8],[-11,14,-38,7.7],[48,0,-60,7.4],[73,2,-63,7.6],
    [125,-2,-38,7.5],[143,-2,-10,9],[129,3,29,8],[92,-3,40,9],
    [57,-4,53,6.6],[36,1,64,8],[11,2,85,7.7],[-18,4,61,6.5],
  ].entries()) {
    if(!keepClear(x,z,y,y+r*2.7,r*.96)) continue;
    pedestal(park,[x,y,z],[r*1.01,r*.84,3.6],i*.51,turquoise,maize);
    const stalk=blossom(park,[x,y,z],r,i*.46,i%7,(i+1)%3);
    if (i % 4 === 0) {
      dynamic.add(stalk);
      animations.push(time=>{stalk.rotation.z=.022*sin(time*1.15+i);});
    }
    fernFan(park,[x,y,z],r*.95,.32,i%5,true);
  }
  for(const [i,{position,size,profile}] of grounds.entries()) {
    for(let j=0;j<8;j++){
      const angle=random()*TAU;
      const reach=size*(.31+random()*.44);
      const x=position[0]+cos(angle)*reach*profile[0];
      const z=position[2]+sin(angle)*reach*profile[2];
      const y=position[1]+size*.072*profile[1];
      const height=1.45+random()*2.4;
      if(!keepClear(x,z,y,y+height*2.7,height*1.22))continue;
      fernFan(park,[x,y,z],height,angle,(i+j)%5,j%4===0);
      if(j%3===0) blossom(park,[x,y,z],height,angle,(i+j)%7,(i+j)%3);
      if(j===3&&i%2===0) palm(park,[x,y,z],height*1.21,angle);
    }
  }

  const greeters=[
    { at:[17.8,8.7,3.6],size:7.5,turn:-.39,stand:[15,15,6.3],paint:elephantCoat },
    { at:[136.5,-.8,27.5],size:8.4,turn:-1.60,stand:[17,19,8.1],paint:seaStripe },
    { at:[25,1.5,93],size:7.05,turn:2.42,stand:[19.0,14.0,5.5],paint:counterCheck },
  ];
  for(const [i,{at,size,turn,stand,paint:coat}] of greeters.entries()) {
    pedestal(park,at,stand,turn*.5,grape,maize);
    const {g,trunk}=elephant(park,at,size,turn,coat);
    g.name='Elephant parade figure';
    dynamic.add(trunk);
    animations.push(time=>{trunk.rotation.z=sin(time*1.20+i)*.065;trunk.rotation.x=cos(time*.93+i)*.045;});
  }
  for(const [x,y,z,scale,turn] of [
    [-16.8,4.7,-7.4,6.1,.41], [-23,7.5,-49,9.1,1.36], [25.5,3.4,-69,8.1,-.39],
    [70,-1,-70,7.3,-1.13], [123.8,-2,-49,7.9,-.94], [52,0,44,6.6,2.79], [-25.5,1.5,70,7.6,.86],
  ]) {
    pedestal(park,[x,y,z],[scale*1.2,scale*1.55,4.1],turn,fern,maize);
    const animal=giraffe(park,[x,y,z],scale,turn,giraffeSpots);
    animal.name='Giraffe parade figure';
  }
  for(const [x,y,z,scale,turn] of [
    [-11,24,-18,4.45,.46], [24,24,9,5.2,-.74], [137,18,-32,5.7,-1.31], [39,8,63,5.4,2.34],
  ]) {
    const plinthHeight=y>15 ? y-3 : 5.5;
    pedestal(park,[x,y,z],[scale*1.65,scale*1.6,plinthHeight],turn,grape,turquoise);
    const animal=treeFrog(park,[x,y,z],scale,turn,frogSpots);
    animal.name='Tree frog parade figure';
  }
  for(const [i,[x,y,z,turn]] of [[-9.6,15.1,35,.33],[10.8,16.5,21,-.48],[132,10,-41,-1.58],[43,7.2,77,2.21]].entries()) {
    const stage=pedestal(park,[x,y,z],[10.0,3.6,y-2.2],turn*.45,ultramarine,maize);
    for(let j=0;j<5;j++) {
      const bird=penguin(stage,[(j-2)*1.65,.08,.56*sin(j*.7)],1.25+j%2*.28,turn+(j-2)*.14,flags[(i+j)%7]);
      bird.name='Penguin parade figure';
    }
  }
  for(const [name,pos,scale,angle,clip,stageSize] of [
    ['alpaca',[20,6.2,50],10.2,-.45,'Eating',[12,11,6]],
    ['fox',[-20,10,33],6.8,.75,'Idle',[8,8,7]],
    ['horse-white',[-31,6,13],13,.6,'Idle',[13,15,6]],
    ['stag',[132.1,4.3,53],15,-1.23,'Idle_2',[16,18,6]],
  ]) {
    pedestal(park,pos,stageSize,angle*.45,grape,turquoise);
    if(!models[name])continue;
    const {object,mixer}=placeAnimal(park,models[name],vec(...pos),scale,angle,clip);
    object.name='Standing ' + name;
    dynamic.add(object);
    mixers.push(mixer);
  }

  for(const [a,b,sag] of [
    [[-17,36,28],[18,38,28],3.7], [[-18,42,3],[23,46,1],4.7],
    [[-22,52,-36],[25,54,-40],3.5], [[44,31,-65],[73,37,-59],3.2],
    [[135,52,-47],[151,45,-24],3.4], [[63,37,56],[89,39,54],4.0],
    [[3,40,71],[33,40,71],4.0], [[-24,33,54],[-11,33,72],3.1],
  ]) {
    const path=new T.CatmullRomCurve3([vec(...a),vec(...a).lerp(vec(...b),.5).add(vec(0,-sag-2,0)),vec(...b)]);
    if(path.getPoints(16).every(p=>clearanceAt(...p)>4.15)) pennants(park,a,b,sag,flags);
  }
  for(const [x,y,z] of [[-14,23,17],[17,24,2],[25,38,-37],[120,27,-25],[128,35,3],[46,23,59]]) {
    for(let i=0;i<2;i++){
      const pos=[x+(random()-.5)*5,y+(random()-.5)*5,z+(random()-.5)*4];
      if(clearanceAt(...pos)<7.0)continue;
      const phase=random()*TAU;
      const moth=butterfly(park,pos,1.12+random()*.92,phase,flowerSilks[i+3],i?ivory:maize);
      dynamic.add(moth.g);
      animations.push(time=>{
        moth.g.position.set(pos[0]+sin(time*.97+phase)*1.34,pos[1]+cos(time*1.33+phase)*.7,pos[2]+sin(time*.69+phase)*1.2);
        for(const [side,wing] of moth.wings.entries())wing.rotation.z=(side?1:-1)*(.17+sin(time*8+i+phase)*.72);
      });
    }
  }
  mergeStaticScenery(park,dynamic);
  return (time,dt)=>{
    for(const animate of animations)animate(time);
    for(const mixer of mixers)mixer.update(dt);
  };
}
