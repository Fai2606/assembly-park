import * as T from '../vendor/three.module.min.js';
import { mergeGeometries } from '../vendor/BufferGeometryUtils.js';
import { placeAnimal } from './scenery.js?v=3';

const { sin, cos, PI } = Math;
const TAU = PI * 2;
const vec = (x, y, z) => new T.Vector3(x, y, z);
const ball = new T.SphereGeometry(1, 28, 20);
const detailBall = new T.SphereGeometry(1, 15, 11);
const box = new T.BoxGeometry(1, 1, 1);
const column = new T.CylinderGeometry(1, 1, 1, 18);
const cone = new T.ConeGeometry(1, 1, 32);
const ringMesh = new T.TorusGeometry(1, .058, 8, 48);
const paint = (color, extra = {}) => new T.MeshStandardMaterial({ color, roughness: .67, ...extra });
const ivory = paint(0xffe9c5), ink = paint(0x23364c), white = paint(0xfff4df);
const turquoise = paint(0x4d9d97), leaf = paint(0x357558), moss = paint(0x687e45);
const celery = paint(0xa9ad56), grape = paint(0x655287);
const orchid = paint(0x9d78b0), blush = paint(0xcd8f9e), guava = paint(0xce6f69);
const persimmon = paint(0xcf5a37), maize = paint(0xe1b14d), cornflower = paint(0x587eb7);
const ultramarine = paint(0x44558e), ochre = paint(0xb7784a), fern = paint(0x467b5d);
const lantern = paint(0xf8dd9d, { emissive: 0xfdbf75, emissiveIntensity: .45 });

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

function pattern(background, foreground, style, roughness = .63) {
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
  for (let i = 0; i < 3200; i++) {
    const x = (i * 234.52) % 512, y = (i * 173.49) % 512;
    c.fillStyle = i % 2 ? '#fcf0bf19' : '#27223d13';
    c.fillRect(x, y, 1.1, .8);
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return paint(0xffffff, { map, roughness });
}

const greenSpots = () => pattern('#315e4b', '#e0d78e', 'dots');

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
  put(g, ball, white, [x, y, z], [width, width * 1.14, width * .49]).rotation.y = facing * .30;
  put(g, detailBall, ink, [x + facing * width * .17, y, z + width * .41], [width * .51, width * .71, width * .26]).rotation.y = facing * .30;
  put(g, detailBall, white, [x + facing * width * .1, y + width * .23, z + width * .63], [width * .19, width * .19, width * .12]);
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
  const skin = paint(0x8d94b8);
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
    put(g, ball, leaf, [s*.43,1.27,.42], [.245,.33,.232]);
    eyes(g,s*.43,1.33,.593,.142,s);
    put(g, detailBall, guava, [s*.50,.92,.719], [.095,.046,.028]);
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
    put(g,ball,ivory,[s*.137,1.34,.27],[.146,.178,.106]);
    eyes(g,s*.139,1.362,.354,.062,s);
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
  c.fillStyle = '#17314738';
  for (let i = 0; i < 2000; i++) c.fillRect((i * 349.13) % 512, (i * 126.77) % 768, 1.1, 1.4);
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

function octopus(parent, position, size, turn, patternPaint, animate, dynamic) {
  const g = groupAt(parent, position, size, turn);
  dynamic.add(g);
  put(g,ball,patternPaint,[0,.91,0],[.81,.79,.73]);
  put(g,ball,turquoise,[0,.665,.55],[.55,.53,.31]);
  for (const s of [-1,1]) eyes(g,s*.24,.96,.756,.14,s);
  stroke(g,[[-.13,.69,.832],[0,.64,.859],[.19,.70,.831]],.031,ink,14);
  for (let i=0; i<8; i++) {
    const a = i*TAU/8;
    const radial = (radius,y,k=0) => [cos(a+k)*radius,y,sin(a+k)*radius];
    const arm = groupAt(g,[0,.41,0]);
    taperedStroke(arm,[radial(.41,.073),radial(.75,-.15),radial(1.20,-.31,.13),radial(1.44,-.16,.24),
      radial(1.54,.13+(i%3)*.20,.35),radial(1.41,.31+(i%3)*.22,.42)],i%2? patternPaint:turquoise,[.19,.16,.126,.079,.052,.022]);
    for (let sucker=0; sucker<4; sucker++) {
      const p=radial(.76+sucker*.13,-.195-sucker*.02,.04+sucker*.038);
      put(arm,detailBall,ivory,p,[.083,.034,.083]);
    }
    animate.push(time => { arm.rotation.y = .19 * sin(time * 1.7 + i * .69); arm.rotation.x = .068 * cos(time * 2.2 + i); });
  }
  animate.push(time => { g.position.y = position[1] + .75 * sin(time * 1.1); });
}

function skyWhale(parent, position, size, heading, skin, animate, dynamic) {
  const g = groupAt(parent, position, size, heading);
  dynamic.add(g);
  put(g, ball, skin, [0,0,-.34], [.72,.59,1.55]);
  put(g, ball, cornflower, [0,.025,.82], [.69,.56,.76]);
  put(g, ball, ivory, [0,-.30,.53], [.55,.28,.97]);
  put(g, ball, ivory, [0,-.27,1.03], [.56,.22,.49]);
  for (const s of [-1,1]) {
    eyes(g,s*.52,.115,1.21,.102,s);
    put(g,detailBall,blush,[s*.613,-.023,1.307],[.079,.043,.048]);
    stroke(g,[[s*.50,-.136,1.38],[s*.32,-.194,1.48],[s*.083,-.186,1.514]],.017,ink,18);
    const fin = put(g,lobed,flowerSilks[3],[s*.47,-.21,-.02],[.59,.78,1.22]);
    fin.rotation.set(.40,s*1.32,s*-.28);
    animate.push(time=>{fin.rotation.z=s*(-.28+.17*sin(time*1.75));});
  }
  const tail=groupAt(g,[0,-.025,-1.36]);
  taperedStroke(tail,[[0,0,0],[0,.039,-.46],[0,.12,-.86]],cornflower,[.32,.22,.125]);
  for(const s of [-1,1]) {
    const fluke = put(tail,petal,flowerSilks[3],[s*.058,.075,-.79],[.61,.84,.95]);
    fluke.rotation.y = s*1.93;
  }
  animate.push(time=>{
    tail.rotation.x = .23*sin(time*1.72);
    g.position.y = position[1]+1.45*sin(time*.8+heading);
    g.position.z = position[2]+cos(time*.53)*2.5;
    g.rotation.z = .07*sin(time*.72+heading);
  });
  return g;
}

function hornbill(parent, position, size, heading, animate, dynamic) {
  const bird = groupAt(parent,position,size,heading);
  dynamic.add(bird);
  put(bird,ball,ultramarine,[0,0,-.26],[.46,.50,.86]);
  put(bird,ball,ivory,[0,.01,.28],[.405,.352,.46]);
  put(bird,ball,ultramarine,[0,.49,.52],[.366,.339,.42]);
  put(bird,ball,maize,[0,.431,.89],[.27,.218,.66]);
  put(bird,ball,persimmon,[0,.436,1.30],[.228,.144,.30]);
  stroke(bird,[[-.19,.373,1.29],[0,.355,1.49],[.21,.361,1.27]],.018,ochre,14);
  for(const s of [-1,1]) {
    eyes(bird,s*.23,.561,.781,.078,s);
    const wing=groupAt(bird,[s*.25,.02,-.21]);
    for(let i=0;i<4;i++){
      const feather=put(wing,lobed,flowerSilks[(i+3)%7],[s*.105,i*.011,-i*.082],[.48,.54,1.42-i*.16]);
      feather.rotation.y=s*(1.42+i*.18);
    }
    animate.push(time=>{wing.rotation.z=s*(.25+sin(time*4.8+heading)*.33);});
  }
  for(let i=-1;i<=1;i++) {
    const feather=put(bird,petal,flowerSilks[3+i],[i*.135,-.035,-.88],[.32,.63,.87]);
    feather.rotation.y=PI+i*.35;
  }
  animate.push(time=>{
    bird.position.y=position[1]+sin(time*1.2+heading)*1.88;
    bird.position.x=position[0]+sin(time*.73+heading)*2.65;
  });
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

export function buildParade(scene, models, random) {
  const animation = [];
  const mixers = [];
  const dynamic = new Set();
  const park = groupAt(scene,[0,0,0]);
  park.name = 'Parade scenery';
  const redStripe = pattern('#b95349','#efdbb2','stripes');
  const vioStripe = pattern('#69588c','#e7bdba','stripes');
  const seaStripe = pattern('#427a76','#d7d69e','stripes');
  const counterCheck = pattern('#353970','#f2d5a7','diamond');
  const elephantCoat = pattern('#bd6656','#f8dca3','diamond');
  const giraffeSpots = pattern('#cf9951','#734b51','spots');
  const frogSpots = greenSpots();
  const octoDots = pattern('#568d88','#d2cb82','dots');
  const whaleSpots = pattern('#546ca4','#ecb0bc','spots', .39);
  const caps = [
    pattern('#b95c70','#ecc39d','dots'), pattern('#6066a0','#d79caa','dots'),
    pattern('#c48343','#f3ddb0','dots'), pattern('#607e68','#d9c27a','dots'),
  ];
  const decor = { redStripe, vioStripe, seaStripe, counterCheck, facades: [
    arcadeFacade('#efddb2','#a96454','#466e8f'), arcadeFacade('#dbc3b2','#5e648c','#486789'),
    arcadeFacade('#ebd9ae','#638879','#7f9a8f'),
  ] };

  const grounds = [
    [-16,12,37,10], [16,12,25,10], [27,8,3,13], [-21,8,-9,15], [44,18,-26,16], [23,23,-51,12],
    [54,31,-75,13], [75,0,-151,13], [114,-12,-101,14], [153,-15,-158,15], [184,-12,-77,17],
    [223,-12,-147,13], [253,-9,-69,14], [294,-8,-130,14], [328,-3,-63,15], [375,4,-97,14],
    [388,42,-29,16], [361,38,28,15], [320,34,3,10], [291,11,78,15], [242,-7,36,14],
    [220,-14,106,15], [176,5,133,16], [133,27,111,15], [92,29,177,17], [55,20,126,14],
    [13,11,159,16], [-35,3,106,16], [8,1,80,11], [-36,8,58,13],
    [332,42,55,15],[305,38,22,14],[286,28,76,12],[321,39,72,14],
    [70,34,181,15],[53,33,175,15],[70,28,131,13],[108,38,172,14],
  ];
  const vibrantFlags = [maize, guava, cornflower, ivory, fern, orchid, persimmon];
  for (let index=0; index<grounds.length; index++) {
    const [x,y,z,r]=grounds[index];
    garden(park,[x,y-1,z],r,index);
    for (let cluster=0; cluster<7; cluster++) {
      const a=random()*TAU;
      const radius=r*(.32+random()*.62);
      const point=[x+cos(a)*radius,y+.06,z+sin(a)*radius*.84];
      fernFan(park,point,1.2+random()*3.7,a,(index+cluster)%5,cluster%3!==0);
      if(cluster%3===0) blossom(park,[point[0]+.6,y,point[2]],1.03+random()*2.9,a,(index+cluster)%7,(index+cluster)%3);
    }
    if(index%3!==1) pavilion(park,[x+r*.22,y,z-r*.1],1.58+random()*2.7,random()*.8,index%4,decor);
    if(index%4===0) pavilion(park,[x-r*.31,y,z+r*.16],1.5+random()*1.5,random(),(index+3)%4,decor);
    if(index%3===0) for(let i=0;i<3;i++) palm(park,[x-r*.3+i*.23*r,y,z+.21*r],1.15+random()*1.5,index+i);
    if(index%2===0) for(let i=0;i<3;i++) {
      mushroom(park,[x-r*.3+i*.28*r,y,z+(.38-i*.13)*r],1.2+random()*3.6,caps[(index+i)%4],random()*TAU);
    }
  }

  conservatory(park,[-28,8,-7],4.5,.20,decor);
  pavilion(park,[29,9,-17],5.25,.10,1,decor);
  pavilion(park,[42,16,-32],6.0,-.3,0,decor);
  pavilion(park,[57,11,-44],3.95,.4,3,decor);
  conservatory(park,[315,34,20],5.5,.30,decor);
  conservatory(park,[53,20,122],4.9,.7,decor);
  pavilion(park,[324,46,58],5.1,-.54,0,decor);
  pavilion(park,[301,39,29],4.6,.45,2,decor);
  pavilion(park,[68,37,178],4.95,.22,3,decor);
  pavilion(park,[54,38,167],5.1,.45,2,decor);
  for(const [x,y,z,r,k] of [[39,10,-11,6,1],[33,13,-11,6.25,0],[-19,9,10,5.2,0],[-35,12,-21,7.5,2],
    [61,32,-74,6.8,3],[136,-11,-86,8.9,2],[214,-10,-141,10.0,1],[268,-7,-58,9,0],
    [382,42,-31,6.7,2],[358,40,21,7.4,0],[236,-6,34,6.1,0],[152,28,115,8.4,1],
    [338,46,53,7.3,1],[279,26,36,7.7,3],[72,39,131,7.0,0],[55,37,185,8.3,1]]) {
    mushroom(park,[x,y,z],r,caps[k],.31*k);
  }
  for(const [x,y,z,r,k] of [[13,12,24,3.2,1], [20,11,12,5.0,0], [31,9,-6,5.9,3],
    [-15,12,30,3.3,0],[-25,10,7,5.4,4],[-15,11,-7,4.6,2],[49,22,-22,5.2,1],
    [405,42,-30,6,0],[188,8,137,6.4,5],[45,22,127,4.3,3],[339,51,45,6.6,4],
    [311,51,58,4.4,0],[73,46,176,6.8,1],[65,40,135,5.8,4]]) {
    const stalk = blossom(park,[x,y,z],r,.32,k,k%3);
    dynamic.add(stalk);
    animation.push(time=>{stalk.rotation.z=.05*sin(time*1.1+k);});
    fernFan(park,[x,y,z],r*1.8,.32,k,true);
  }

  const greeter=elephant(park,[21,12,11],7.3,-.57,elephantCoat);
  const skyElephant=elephant(park,[238,-11,-143],7.2,.93,elephantCoat);
  const homeElephant=elephant(park,[59,20,130],8.5,2.18,seaStripe);
  for(const [i,{ trunk }] of [greeter,skyElephant,homeElephant].entries()) {
    dynamic.add(trunk);
    animation.push(time=>{trunk.rotation.z=sin(time*1.2+i)*.12;trunk.rotation.x=cos(time*.93+i)*.072;});
  }
  for(const [x,y,z,r,turn] of [[-21,9,-13,5.5,-.19],[35,17,-22,7.7,-.91],[51,24,-64,8.2,-.6],[116,-10,-103,6.8,-.96],
    [284,-8,-132,7.7,.25],[371,4,-93,6.5,-.46],[138,28,106,6.2,2.7]]) {
    const animal=giraffe(park,[x,y,z],r,turn,giraffeSpots);
    dynamic.add(animal);
    animation.push(time=>{animal.rotation.z=sin(time*.94+x)*.023;});
  }
  for(const [x,y,z,r,turn] of [[29,34,-26,5.4,-.7],[-34,20,-18,4.9,1.1],[184,-7,-77,7.3,-2.3],
    [313,54,57,6.6,1.5],[184,7,139,7.6,2.8],[70,53,176,6.2,2.4],[11,15,76,4.3,-1.2]]) {
    const animal=treeFrog(park,[x,y,z],r,turn,frogSpots);
    dynamic.add(animal);
    animation.push(time=>{animal.position.y=y+Math.max(0,sin(time*1.28+x))**3*.52;});
  }
  for(const [x,y,z,turn] of [[13,15,34,-.27],[43,20,-25,-.63], [156,-11,-158,1.65], [360,38,34,.84], [-27,5,102,2.3]]) {
    for(let i=0;i<5;i++) {
      const animal=penguin(park,[x+(i-2)*1.73,y,z+sin(i*.9)*.9],.85+i%3*.26,turn+(i-2)*.18,vibrantFlags[i]);
      dynamic.add(animal);
      animation.push(time=>{animal.rotation.z=sin(time*3.2+i+x)*.094;});
    }
  }
  octopus(park,[267,10,-57],7.9,.3,octoDots,animation,dynamic);
  octopus(park,[371,66,12],8.4,-.98,vioStripe,animation,dynamic);
  for(const [pos,size,heading] of [[[-8,106,-91],9.5,-.26],[[331,86,60],10.3,2.5],[[66,76,184],10.2,2.6]]) {
    skyWhale(park,pos,size,heading,whaleSpots,animation,dynamic);
  }
  for(const [pos,size,heading] of [[[13,42,-29],4.4,.7],[[50,95,-100],4.9,-.28],[[186,58,-80],4.0,1.4],
    [[304,74,45],4.1,2.4],[[86,66,138],4.1,1.9],[[13,44,113],4.3,-1.7]]) {
    hornbill(park,pos,size,heading,animation,dynamic);
  }
  for(const [name,pos,scale,angle,clip] of [
    ['alpaca',[31,10,12],9,.5,'Eating'],
    ['fox',[-10,18,60],7.8,.7,'Idle'],
    ['horse-white',[-38,10,10],17,.72,'Idle'],
    ['stag',[197,-11,-75],21,2.62,'Idle_2'],
    ['lionfish',[65,54,-42],12,-.12,'Swimming_Normal'],
    ['zebraclownfish',[332,59,-73],22,2.16,'Swimming_Normal'],
  ]) {
    const {object,mixer}=placeAnimal(park,models[name],vec(...pos),scale,angle,clip);
    dynamic.add(object);
    mixers.push(mixer);
    if (clip === 'Swimming_Normal') {
      animation.push(time=>{
        object.position.set(pos[0]+sin(time*.58)*4,pos[1]+cos(time*.88)*2,pos[2]+sin(time*.44)*5);
        object.rotation.z=sin(time*.77)*.11;
      });
    }
  }
  for(const [a,b,sag] of [
    [[-17,29,13],[22,28,13],4], [[-34,38,-12],[22,40,-15],6], [[29,41,-37],[65,39,-61],5],
    [[96,25,-110],[122,27,-70],5], [[169,14,-155],[206,15,-157],4],
    [[292,21,-130],[314,24,-151],3], [[351,85,-11],[389,82,-18],5],
    [[320,69,68],[290,59,72],4], [[233,19,43],[260,22,80],5], [[143,48,111],[176,36,135],5],
    [[73,62,183],[44,59,187],3], [[64,44,128],[27,43,146],4], [[-31,30,81],[15,29,72],6],
  ]) pennants(park,a,b,sag,vibrantFlags);

  const mothTones = [flowerSilks[1],flowerSilks[3],flowerSilks[4],flowerSilks[6],leafSilks[2]];
  for(const [x,y,z] of [[20,27,8],[-19,37,-21],[72,60,-82],[123,19,-149],[175,65,-114],[225,44,-83],
    [285,70,-128],[332,30,-61],[372,79,-6],[304,73,43],[226,22,102],[152,72,138],[67,59,142],[-15,30,101]]){
    for(let i=0;i<4;i++) {
      const pos=[x+(random()-.5)*14,y+(random()-.5)*7,z+(random()-.5)*12];
      const drift=random()*TAU;
      const moth=butterfly(park,pos,1.0+random()*1.59,drift,mothTones[i],i%2?ivory:maize);
      dynamic.add(moth.g);
      animation.push(time=>{
        moth.g.position.set(pos[0]+sin(time*.97+drift)*2.9,pos[1]+cos(time*1.33+drift)*1.1,pos[2]+sin(time*.69+drift)*2.4);
        moth.g.rotation.y=drift+sin(time*.8+drift)*.33;
        for(const [side,wing] of moth.wings.entries()) wing.rotation.z=(side?1:-1)*(.17+sin(time*8+i+drift)*.82);
      });
    }
  }
  mergeStaticScenery(park, dynamic);
  return (time,dt) => {
    for(const callback of animation) callback(time);
    for(const mixer of mixers) mixer.update(dt);
  };
}
