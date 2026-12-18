import {trafficMarshal} from './traffic-tower.js';
import {buildCityRoads} from './city-roads.js?v=69';
import { address,buildings,hangSigns,streetWindows } from './directory.js?v=54';
import {doorways} from './doorways.js?v=51';
import { carousel } from './carousel.js?v=54';
import { mobile, packSurface } from './mobile.js?v=43.6';
import { clockGallery,roosterClock } from './clockwork.js?v=54';
import { colourWorks } from './paintworks.js?v=57';
import { palaceCinema } from './cinema.js?v=57';
import { towerLift } from './towers.js?v=57';
import { orchidHouse } from './greenhouse.js?v=57';
import { buildFairground } from './fairground.js?v=57';
import { buildEntrances } from './access.js?v=54';
import { garland } from './nightlights.js?v=54';
import { wildlife } from './wildlife.js?v=54';
import { kangarooRun } from './bounding.js?v=65';
import * as T from '../vendor/three.module.min.js';
import { mergeGeometries } from '../vendor/BufferGeometryUtils.js';
import { waterfront } from './esplanade.js?v=54';
import { da,roadPoint } from './land.js?v=43.6';
import { lawn,makeGround,groundAt,margin,shorePoint } from './land.js?v=43.6';
import { mapPark } from './explore.js?v=57';
import { buildTraffic } from './traffic.js?v=54';
import { town,facade } from './village.js?v=57';
import {streetLevel,lobbyHeight,slidingDoors} from './lobbies.js?v=68';
import { avenues,nearRoad } from './avenues.js?v=54';
import { desert } from './places.js?v=54';
import { plantGarden, orchard, orchardSpheres, winterGarden, dandelions } from './botany.js?v=54';
import { Figure, makeCast } from './menagerie.js?v=54';
import { clearanceAt, treeSpiral } from './track.js?v=13';
import {giantSteps} from './giant.js';
import { streetWalker } from './walker.js?v=54';
import { hollow } from './kite.js?v=54';

const { sin, cos, PI } = Math;
const TAU = PI * 2;
const vec = (x, y, z) => new T.Vector3(x, y, z);
const ball = new T.SphereGeometry(1, mobile ? 10 : 16, mobile ? 7 : 12);
const detailBall = new T.SphereGeometry(1, mobile ? 7 : 9, mobile ? 5 : 7);
const box = new T.BoxGeometry(1, 1, 1);
const column = new T.CylinderGeometry(1, 1, 1, mobile ? 12 : 18);
const cone = new T.ConeGeometry(1, 1, mobile ? 18 : 32);
const ringMesh = new T.TorusGeometry(1, .058, mobile ? 5 : 8, mobile ? 32 : 48);
const paint = (color, extra = {}) => new T.MeshLambertMaterial({ color, ...extra });
const ivory = paint(0xfff4da), ink = paint(0x183e68);
const turquoise = paint(0x46ac9b), leaf = paint(0x329162), moss = paint(0x95ba44);
const celery = paint(0xb4dc34), grape = paint(0x27667b);
const orchid = paint(0x408c93), blush = paint(0xeb809e), guava = paint(0xe65c75);
const persimmon = paint(0xe34859), maize = paint(0xffd543), cornflower = paint(0x447fea);
const ultramarine = paint(0x365784), ochre = paint(0xdb831e), fern = paint(0x61ac50);
const lantern = paint(0xffe57b, { emissive: 0xffc222, emissiveIntensity: 0 });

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

function stroke(group, points, width, material, segments = 22, sides = width > .5 ? 20 : 9) {
  const path = new T.CatmullRomCurve3(points.map(p => vec(...p)));
  return put(group, new T.TubeGeometry(path, segments, width, sides, false), material, [0, 0, 0]);
}

function pattern(background, foreground, style) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const c = canvas.getContext('2d');
  c.fillStyle = background;
  c.fillRect(0, 0, 512, 512);
  c.fillStyle = foreground;
  if(style==='dots'){
    // The outer row leaves a plain painted rim all around the lip.
    const unit=512/2.84;
    for(const [count,radius,r,offset] of [[1,0,.108,0],[6,.367,.107,.25],
      [11,.735,.112,0],[15,1.103,.109,.21]]){
      for(let j=0;j<count;j++){
        const a=TAU*j/count+offset;
        c.beginPath();
        c.arc(256+sin(a)*radius*unit,256+cos(a)*radius*unit,r*unit,0,TAU);
        c.fill();
      }
    }
  }else if(style==='spots'){
    const rows = 10;
    const unit = 512 / rows;
    for (let y = -1; y <= rows; y++) for (let x = -1; x <= rows; x++) {
      const cx = (x + (y % 2) * .5) * unit;
      const cy = y * unit;
      const jitter = sin(x * 12.5 + y * 21.1) * 9;
      c.beginPath();
      c.ellipse(cx + jitter, cy + jitter * .68, unit * (.203 + jitter * .005), unit * .14, jitter * .21, 0, TAU);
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


// Each petal is a smooth closed volume. Its rounded tip projects away from the flower centre.
function sculptBlade(isLeaf) {
  const geometry = new T.SphereGeometry(1, 16, 12);
  const surface = geometry.attributes.position;
  const tint = [];
  const vertex = new T.Vector3();
  for (let i = 0; i < surface.count; i++) {
    vertex.fromBufferAttribute(surface, i);
    const t = (vertex.y + 1) / 2;
    const arc = sin(PI * t);
    const x = vertex.x * (isLeaf ? .335 * arc ** .28 : .24 * (.65 + .61 * t));
    const lift = isLeaf ? .25 * arc - .16 * t : .095 * arc + .11 * t * t;
    const thickness = isLeaf ? .042 : .115;
    const fold = isLeaf ? -.29 * Math.abs(x) : .69 * x * x;
    surface.setXYZ(i, x, lift + fold - vertex.z * thickness, t);
    const rib = isLeaf ? Math.max(0, 1 - Math.abs(x) * 30) : 0;
    tint.push(1 + rib * 3.2, 1 + rib * .64, 1 + rib * .22);
  }
  geometry.setAttribute('color', new T.Float32BufferAttribute(tint, 3));
  if (isLeaf) {
    for (let i = 0; i < surface.count; i++) {
      geometry.attributes.uv.setXY(i, surface.getX(i) * 1.42 + .5, surface.getZ(i));
    }
  }
  geometry.computeVertexNormals();
  return geometry;
}
const petal = sculptBlade(false);
const blade = sculptBlade(true);
function leafPrint() {
  const atlas = document.createElement('canvas');
  atlas.width = 256;
  atlas.height = 512;
  const brush = atlas.getContext('2d');
  brush.fillStyle = '#f6f9e3';
  brush.fillRect(0, 0, 256, 512);
  brush.fillStyle = '#dbe7cc';
  brush.fillRect(0, 0, 128, 512);
  brush.strokeStyle = '#b5d1a6';
  for (let i = 0; i < 8; i++) {
    for (const dir of [-1, 1]) {
      const y = 491 - i * 56;
      brush.beginPath();
      brush.moveTo(128, y);
      brush.quadraticCurveTo(128 + dir * 66, y - 22, 128 + dir * 136, y - 118);
      brush.lineWidth = 3.2;
      brush.stroke();
    }
  }
  brush.strokeStyle = '#ffffff';
  brush.lineWidth = 6;
  brush.beginPath();
  brush.moveTo(128, 511);
  brush.lineTo(128, 3);
  brush.stroke();
  const texture = new T.CanvasTexture(atlas);
  texture.anisotropy = 4;
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}
const veins = leafPrint();
const leafSilks = [leaf, fern, turquoise, moss].map(material => {
  const silk = material.clone();
  silk.vertexColors = true;
  silk.map = veins;
  return silk;
});
const flowerSilks = [blush, guava, persimmon, cornflower, orchid, ivory, maize];

function fernFan(parent, position, size, tilt, swatch) {
  const fan = groupAt(parent, position, size, tilt);
  for (let i = 0; i < 5; i++) {
    const length = 1 - .075 * (i % 3);
    const frond = put(fan, blade, leafSilks[(swatch + i) % 4], [0, 0, 0], [.95, 1, length]);
    frond.rotation.set(-.21 - (i % 3) * .38, i * TAU / 5, 0, 'YXZ');
  }
  return fan;
}

function flowerHead(parent, position, scale, normal, swatch, count = 7) {
  const head = groupAt(parent, position, scale);
  head.name = 'Flower head';
  head.quaternion.setFromUnitVectors(vec(0, 1, 0), vec(...normal).normalize());
  for (let i = 0; i < count; i++) {
    const angle = i * TAU / count;
    const color = flowerSilks[swatch];
    const bloom = put(head, petal, color, [sin(angle) * .15, 0, cos(angle) * .15],
      [7.7 / count, .76, .90 + .035 * cos(3 * angle)]);
    bloom.rotation.y = angle;
  }
  put(head, ball, fern, [0, -.055, 0], [.27, .14, .27]);
  put(head, ball, swatch === 6 ? ochre : maize, [0, .085, 0], [.29, .17, .29]);
  for (let i = 0; i < 9; i++) {
    const a = TAU * i / 9;
    put(head, detailBall, lantern, [sin(a) * .19, .208, cos(a) * .19], [.033, .041, .033]);
  }
  return head;
}

function blossom(parent, position, size, tilt, swatch, kind = 0) {
  const flower = groupAt(parent, position, size, tilt);
  flower.name = 'Garden lily';
  const height = kind === 2 ? 2.51 : 1.78;
  const tip = [.16, height, .42];
  const joints = [[0, 0, 0], [-.04, height * .28, 0], [-.13, height * .49, .08], [0, height * .87, .22], tip];
  stroke(flower, joints, .062, fern, 28);
  for (let i = 0; i < 2; i++) {
    const frond = put(flower, blade, leafSilks[(swatch + i) % 4], joints[i + 1], [1.24, .84, 1.08]);
    frond.rotation.set(i ? .13 : -.08, i ? 1.51 : -1.31, i ? .48 : -.56, 'YXZ');
  }
  flowerHead(flower, tip, 1, [0, kind === 2 ? -.26 : .39, 1], swatch, kind === 1 ? 5 : 8);
  return flower;
}

// The painted cap and cream underside use the same lip and local tilt.
// Keep the ochre stalk upright. Its top ends inside the closed cap.
function mushroomShell(profile,paintedTop){
  const steps=mobile?32:44;
  const geo=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),steps);
  const {normal,uv}=geo.attributes;
  const count=profile.length,index=geo.index.array,faces=[];
  // A pole uses only one triangle per sector. Remove the collapsed mate.
  for(let k=0;k<index.length;k+=3){
    const tri=[index[k],index[k+1],index[k+2]];
    if(tri.filter(j=>profile[j%count][0]===0).length<2)faces.push(...tri);
  }
  geo.setIndex(faces);
  for(let k=0;k<=steps;k++)normal.setXYZ(k*count+(paintedTop?count-1:0),0,paintedTop?1:-1,0);
  if(paintedTop){
    // Unroll the dome by distance from the crown. No UV pinch at the
    // pole and no fragments of dots wrapped under the cream edge.
    let arc=0;
    for(let j=count-1;j>=0;j--){
      const [r,y]=profile[j];
      if(j<count-1)arc+=Math.hypot(r-profile[j+1][0],y-profile[j+1][1]);
      for(let k=0;k<=steps;k++){
        const a=TAU*k/steps;
        uv.setXY(k*count+j,.5+sin(a)*arc/2.84,.5+cos(a)*arc/2.84);
      }
    }
  }
  return geo;
}
const lip=[1.011,-.093];
const mushroomCap=mushroomShell([lip,[1.035,-.071],[1.044,-.031],[1.032,.04],
  [.993,.116],[.926,.196],[.805,.292],[.634,.387],[.431,.459],[.218,.499],[0,.511]],true);
const mushroomSkirt=mushroomShell([[0,-.184],[.353,-.174],[.732,-.148],
  [.945,-.128],[.984,-.113],lip]);
const stalk = new T.LatheGeometry([
  [.25, 0], [.29,.08], [.19,.33], [.135,.78], [.16,1.13], [.22,1.36], [.27,1.64],
].map(([x,y]) => new T.Vector2(x,y)), 25);

function mushroom(parent, position, size, capPaint, twist) {
  const g = groupAt(parent, position, size, twist);
  put(g, stalk, ochre, [0, 0, 0], [1, 1.27, 1]);
  const dome=groupAt(g,[.02,2.18,.03]);
  dome.rotation.z=.12*sin(twist);
  dome.scale.z=.97;
  put(dome,mushroomSkirt,ivory,[0,0,0]);
  put(dome,mushroomCap,capPaint,[0,0,0]);
  return g;
}

function taperedStroke(group, points, material, radii) {
  const path = new T.CatmullRomCurve3(points.map(p => vec(...p)));
  const steps = 23, sides = 12;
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

function pavilion(parent, pos, scale, tilt, type, decorated) {
  const g = groupAt(parent, pos, scale, tilt);
  const { redStripe, vioStripe, seaStripe } = decorated;
  address(g,70+type,['Factory pavilion','Pool house','Arcade pavilion'][type],type!==1,
    (type===1?2.61:2.59)*scale,1.82*scale,type===1?{}:{side:-1.84,high:2.64,reach:1.55});
  if (type===1) {
    // Streamlined pool house with one rounded end and a rooftop diving flag.
    put(g,box,ivory,[-.35,1.47,0],[1.74,2.94,1.74]);
    put(g,column,ivory,[.52,1.47,0],[.87,2.94,.87]);
    for(const y of [.61,1.56,2.51]) {
      put(g,box,turquoise,[-.35,y,0],[1.76,.52,1.78]);
      put(g,column,turquoise,[.52,y,0],[.89,.52,.89]);
      for(const s of [-1,1])for(let i=0;i<4;i++) {
        put(g,box,ultramarine,[-.97+.414*i,y,s*.9],[.32,.32,.04]);
      }
    }
    put(g,box,maize,[-.35,3.04,0],[1.91,.24,1.9]);
    put(g,column,maize,[.52,3.04,0],[.95,.24,.95]);
    garland(g,[-1,1].flatMap(s=>Array.from({length:10},(_,i)=>[-1.23+.19*i,3.04,s*.971])),0xffbd73,.58);
    put(g,column,ivory,[.47,3.75,0],[.025,1.25,.025]);
    put(g,box,persimmon,[.78,4.18,0],[.62,.33,.057]);
  } else {
    // Arcade halls with long barrel skylights or staggered factory glazing.
    const foot=lobbyHeight/scale,rows=type?2:1,h=foot+rows*4.56/scale;
    streetLevel(g,type);
    put(g,box,facade(0xb9cbd6,0x839dad,rows,3,type?1:0),[0,(foot+h)/2,0],[2.5,h-foot,1.72]);
    put(g,box,paint(0x839dad),[0,h,0],[2.59,.16,1.82]);
    if(type===0){
      for(let k=0;k<3;k++) {
        const x=-.82+.82*k;
        put(g,box,turquoise,[x,h+.24,0],[.75,.4,1.65]);
        put(g,box,ultramarine,[x,h+.44,0],[.91,.085,1.82]).rotation.z=.32;
        put(g,box,ivory,[x+.389,h+.336,0],[.056,.5,1.72]);
      }
    }else{
      const skylight=new T.CylinderGeometry(.82,.82,2.5,24,1,false,0,PI);
      put(g,skylight,seaStripe,[0,h+.08,0]).rotation.z=PI/2;
      for(const x of [-1.25,-.62,0,.62,1.25]) {
        put(g,new T.TorusGeometry(.82,.036,mobile?5:6,mobile?16:20,PI),ivory,[x,h+.08,0]).rotation.y=PI/2;
      }
    }
    for(const s of [-1,1]) {
      put(g,box,type?vioStripe:redStripe,[0,foot-.24,s*1.005],[2.42,.09,.44]).rotation.x=s*.22;
      for(const x of [-1.15,1.15])
        put(g,column,ivory,[x,(foot-.29)/2,s*1.166],[.036,foot-.29,.036]);
    }
  }
  return g;
}

function conservatoryRoof(g,orchids) {
  winterGarden(g,orchids);
  const canopy = paint(0x9dcfc4, { transparent: true, opacity: orchids?.13:.24, depthWrite:false,
    side:orchids?T.DoubleSide:T.FrontSide });
  canopy.forceSinglePass=true;
  const roofShape = new T.CylinderGeometry(1,1,1,mobile?16:36,1,true,0,PI);
  const roof = put(g, roofShape, canopy, [0,1.90,0], [1.10,4.12,1.11]);
  roof.rotation.z = PI/2;
  for (let bay = -5; bay <= 5; bay++) {
    const points = [];
    for (let step = 0; step <= 9; step++) {
      const a = PI * step / 9;
      points.push([bay*.388,1.89+sin(a)*1.135,cos(a)*1.117]);
    }
    stroke(g, points, .016, ivory, 16, mobile?5:9);
  }
  for (let step = 0; step < 9; step++) {
    const a = PI * step / 8;
    stroke(g,[[-2.1,1.89+sin(a)*1.136,cos(a)*1.122],[0,1.89+sin(a)*1.136,cos(a)*1.122],
      [2.1,1.89+sin(a)*1.136,cos(a)*1.122]],.014,ivory,1,mobile?5:9);
  }
}

function grass() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const brush = canvas.getContext('2d');
  let seed=23;
  const unit=() => ((seed=Math.imul(48271,seed)>>>0)/4294967296);
  brush.fillStyle='#f2f5e7';
  brush.fillRect(0,0,256,256);
  for(let i=0;i<9500;i++){
    const x=unit()*256, y=unit()*256;
    brush.fillStyle=i%3?'#98a23b42':'#ffffbb91';
    brush.beginPath();brush.moveTo(x,y);brush.lineTo(x+1.86,y);
    brush.lineTo(x+unit()*7-3,y-1.3-4*unit());brush.fill();
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.repeat.set(7,7);
  map.anisotropy=4;
  return map;
}
const turf=grass();
const pasture=paint(0x74a955,{map:turf});
function butterfly(parent, position, size, angle) {
  const insect = groupAt(parent, position, size, angle);
  const wings = [];
  for (const side of [-1, 1]) {
    const wing = groupAt(insect, [0, 0, 0]);
    const fore = put(wing, petal, maize, [0, 0, .02], [1.7, .54, 1.38]);
    fore.rotation.y = side * 1.08;
    const hind = put(wing, petal, persimmon, [0, 0, -.04], [1.22, .51, 1.02]);
    hind.rotation.y = side * 2.13;
    wings.push(wing);
  }
  put(insect, ball, ink, [0, 0, 0], [.072, .077, .45]);
  for (const s of [-1, 1]) {
    stroke(insect, [[0, .036, .34], [s * .099, .12, .49], [s * .17, .17, .60]], .018, ink, 10);
  }
  return { insect, wings };
}

// Merge in local space so the wheels and cars can still move as independent units.
// Solid colours share one Lambert program and vertex buffer per region.
const painted = new T.MeshLambertMaterial({vertexColors:true});
function plain(mat) {
  return mat.isMeshLambertMaterial && !mat.map && !mat.vertexColors && !mat.emissive.getHex() && mat.side === T.FrontSide;
}

export function mergeStaticScenery(root, dynamic = new Set()) {
  root.updateWorldMatrix(true,true);
  const local = root.matrixWorld.clone().invert();
  const batches = new Map();
  const world = new T.Vector3();
  function visit(object) {
    if (dynamic.has(object)) return;
    if (object.isMesh && !object.isSkinnedMesh && !object.material.transparent && !Array.isArray(object.material)) {
      world.setFromMatrixPosition(object.matrixWorld);
      const cell = [world.x, world.y, world.z].map(value => Math.floor(value / 60)).join(',');
      const layout = Object.keys(object.geometry.attributes).sort().join(',');
      const key = `${plain(object.material) ? "solid" : object.material.id}:${cell}:${layout}:${Boolean(object.geometry.index)}`;
      if (!batches.has(key)) batches.set(key, []);
      batches.get(key).push(object);
    }
    for (const child of object.children) visit(child);
  }
  visit(root);
  for (const objects of batches.values()) {
    if (objects.length < 2) continue;
    const solid = plain(objects[0].material);
    const meshes = objects.map(object => {
      const geometry = object.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(local, object.matrixWorld));
      if (solid) {
        const tint = new Float32Array(geometry.attributes.position.count * 3);
        for (let i=0; i<tint.length; i+=3) object.material.color.toArray(tint,i);
        geometry.setAttribute('color',new T.BufferAttribute(tint,3));
      }
      if (mobile) packSurface(geometry);
      return geometry;
    });
    const merged = mergeGeometries(meshes);
    for (const geometry of meshes) geometry.dispose();
    if (!merged) continue;
    const batch=new T.Mesh(merged,solid?painted:objects[0].material);
    root.add(batch);
    for (const object of objects) object.removeFromParent();
  }
}

const sculptedCrown = new T.SphereGeometry(1, 14, 10);
const crownColors = [paint(0x195e43), paint(0x2b7744), paint(0x55803f), paint(0x779644)];
const bark = paint(0x984a3a);
const barkHighlight = paint(0xbc6943);

function spiralTree(park, animal, dynamic) {
  const { x, z } = treeSpiral;
  const tree = groupAt(park, [x, -5.0, z]);
  tree.name = 'Canopy tree';
  const trunk = [[0,0,0],[1.7,15,-.7],[.8,30,1.1],[-1.5,49,.6],[-.2,67,-.8],[2.1,83,-.5],[3.9,99,2.0]];
  const launchers=hollow(tree,taperedStroke(tree,trunk,bark,[8.2,6.95,5.8,5.3,4.8,3.15,2.00]),dynamic);

  // Broader silhouette above the spiral. Leave the hollow, deck and launch at ride height.
  const crown=groupAt(tree,[0,0,0]);
  crown.scale.set(1.225,1,1.225);
  for (let i=0; i<7; i++) {
    const a = i*TAU/7+.24;
    const side = (r,y,offset=0) => [cos(a+offset)*r,y,sin(a+offset)*r];
    const start=61+(i%3)*6;
    const landing=96+(i%4)*3.25;
    const tip=23+i%3*3.5;
    taperedStroke(crown,[side(2,start),side(8,start+13,.06),side(12,landing-10,.08),side(tip,landing,.13)],
      i%3 ? bark : barkHighlight,[2.8,2.18,1.62,.58]);
    for (let j=0;j<4;j++) {
      const crownPos=side(tip-8+j*4,landing+j*.84,(j-1.5)*.14);
      const chunk=put(crown,sculptedCrown,crownColors[(i+j)%4],crownPos,[9.4+j*.8,5.3+(i+j)%3,8.6+j*.7]);
      chunk.rotation.set(.13+j*.24,i*.8,.14-i*.07);
    }
  }

  put(crown,sculptedCrown,crownColors[1],[4.0,109,0],[19,9,16]);
  put(crown,sculptedCrown,crownColors[3],[-6.9,109,6.6],[12,6.4,11]);
  // Large leaves, shelf fungi and a perched hornbill identify successive heights on the same helix.
  for (const [angle, y, size] of [[-.50, 73, 11], [1.39, 58, 10], [3.92, 47, 9], [5.19, 32, 10], [.76, 19, 8]]) {
    const branch = groupAt(tree, [0, y, 0], 1, angle);
    taperedStroke(branch, [[0, 0, y<50?6.8:0], [0, 1, y<50?7.4:5], [0, 2.8, 8], [0, 4, 10]], barkHighlight, [2, 1.45, .98, .6]);
    for (let j = -1; j <= 1; j++) {
      const frond = put(branch, blade, leafSilks[j + 1], [0, 4, 10], [size, size, size * .94]);
      frond.rotation.set(-.06 - .4 * (j === 0), j * .89, 0, 'YXZ');
    }
    if (y === 58 || y === 32) {
      stroke(branch, [[0, 4, 10], [0, 8, 9], [0, 12.35, 10]], .43, fern);
      flowerHead(branch, [0, 12.35, 10], 4.55, [0, .03, 1], y === 58 ? 1 : 6);
    }
  }
  for (const [azimuth, height, hue] of [[1.46, 43, persimmon], [-1.8, 64, maize], [-.46, 25, orchid]]) {
    const shelf = groupAt(tree, [0, height, 0], 1, azimuth);
    for (let i = 0; i < 3; i++) {
      const x = i === 1 ? 2.72 : -1.65;
      const z = (i === 1 ? 8.27 : 8.85)+(height===25?2.7:0);
      put(shelf, ball, ivory, [x, i * 2.85, z], [4, .85, 4.8]);
      put(shelf, ball, hue, [x, i * 2.85 + .56, z], [4.1, .98, 4.9]);
    }
  }
  treeFriends(tree,animal);
  const perch = groupAt(tree, [0, 46, 0], 1, 2.81);
  taperedStroke(perch, [[0, -2, 5.3], [0, -.56, 7], [0, 0, 12], [0, .7, 17]], bark, [2.3, 1.6, 1.08, .5]);
  put(perch, ball, barkHighlight, [0, .26, 11.9], [2.52, .97, 3.03]);
  animal(perch, 'hornbill', [0, .98, 12.9], 5.1, -.54);
  return launchers;
}

function floorShade() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const fade = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  fade.addColorStop(0, '#47244977');
  fade.addColorStop(.61, '#47244944');
  fade.addColorStop(1, '#47244900');
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 128, 128);
  return new T.MeshBasicMaterial({
    map: new T.CanvasTexture(canvas), transparent: true, depthWrite: false,
    polygonOffset: true, polygonOffsetUnits: -1,
  });
}
const footprint = new T.PlaneGeometry(1, 1);
const shade = floorShade();
function shadow(parent, x, z, w, d) {
  put(parent, footprint, shade, [x, .016, z], [w, d, 1]).rotation.x = -PI / 2;
}

// Raised gardens use a streamlined deck with recessed portholes and
// slender fluted piers. The bays between the piers remain open to traffic.
const marine=paint(0x217987), porcelain=paint(0xfff8e6), shadowBlue=paint(0x315976);
function promenadeDeck(g,width,depth,y,h,finish){
  const a=width/2,b=depth/2,r=Math.min(1.04,b*.42,a*.42);
  const s=new T.Shape();
  s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);
  s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);
  s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);
  s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);
  const geo=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:6});
  const deck=new T.Mesh(geo,finish);
  deck.rotation.x=-Math.PI/2;deck.position.y=y-h*.5;g.add(deck);
}

// Low parade stands. The rail, cove, dado and foot meet on shared
// profiles. The raised promenade above and the little pavilion stay separate.
function flowerStand(g,w,d,h,primary,trim){
  const gilt=trim.color.getHex(),cream=ivory.color.getHex(),paint=primary.color.getHex();
  const green=leaf.color.getHex(),dark=0x20665a,deep=0x184854;
  const shelf=-h*.5-.39;
  const steps=mobile?3:4;
  const contour=(y,pad)=>{
    const a=w/2-.56,b=d/2-.56,r=.56+pad,points=[];
    for(let j=0;j<4;j++)for(let i=0;i<=steps;i++){
      const t=(j+i/steps)*PI/2;
      points.push([(j<2?a:-a)+r*sin(t),y,(j===0||j===3?b:-b)+r*cos(t)]);
    }
    return points;
  };
  const lower=new Figure(g),upper=new Figure(g);
  let last=contour(-h-.025,-.113);
  function band(f,y,pad,c){
    const next=contour(y,pad);
    f.join(c,next,last);
    last=next;
  }
  for(const [y,pad,c] of [[-h+.118,-.113,deep],[-h+.15,-.091,dark],[-h+.223,-.091,green],
      [-h+.279,-.112,dark],[-h+.316,-.112,gilt],[shelf-.274,-.112,green],
      [shelf-.208,-.102,dark],[shelf-.126,-.075,cream],[shelf-.075,-.03,green],
      [shelf,-.03,dark],[shelf+.044,-.078,gilt],[shelf+.044,-.33,dark]]){
    band(lower,y,pad,c);
  }
  for(const [y,pad,c] of [[-.71,-.33,paint],[-.68,-.285,deep],[-.617,-.23,cream],
      [-.553,-.099,cream],[-.52,.027,deep],[-.487,.087,paint],[-.235,.087,paint],
      [-.196,.14,gilt],[-.104,.14,gilt],[-.073,.084,cream],[-.047,.016,cream],[0,0,green]]){
    band(upper,y,pad,c);
  }
  // Preserve the original grass surface and level under all four hooves.
  lower.finish(null,{weld:true});upper.finish(null,{weld:true});
  const path=new T.Shape(last.map(([x,,z])=>new T.Vector2(x,-z)));
  const grass=new T.ShapeGeometry(path);
  const uv=grass.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/w+.5,uv.getY(i)/d+.5);
  put(g,grass,pasture,[0,0,0]).rotation.x=-PI/2;
  function daisy(f,x,y,z,r,twist,petals){
    const u=.28*sin(twist),v=.42+.17*cos(twist);
    const p=(a,dist,rise)=>{
      const dx=sin(a)*dist,dy=cos(a)*dist;
      return [x+dx*r,y+dy*r,z+(rise+dx*u-dy*v)*r];
    };
    const centre=p(0,0,.31),calyx=p(0,0,-.139),heart=petals===cream?gilt:0xd28a31;
    const count=mobile?5:6;
    const rim=Array.from({length:count},(_,j)=>p(twist+TAU*(j-.5)/count,.349,.078));
    for(let j=0;j<count;j++){
      const a=twist+TAU*j/count,root=rim[j],next=rim[(j+1)%count];
      const left=p(a-.41,.712,.151),right=p(a+.41,.712,.151),tip=p(a,1,.351);
      f.tri(heart,centre,root,next);f.tri(green,calyx,next,root);
      f.tri(petals,root,left,right);f.tri(petals,root,right,next);
      if(mobile)f.tri(petals,left,tip,right);
      else{
        const l=p(a-.206,.954,.31),q=p(a+.206,.954,.31);
        f.tri(petals,left,l,q);f.tri(petals,left,q,right);f.tri(petals,l,tip,q);
      }
    }
  }
  for(let edge=0;edge<4;edge++){
    const side=groupAt(g,[0,0,0],1,edge*PI/2);
    side.translateZ((edge%2?w:d)/2);
    const len=(edge%2?d:w)-1.16,count=Math.max(2,Math.round(len/4.5)),span=len/count;
    for(let i=0;i<=count;i++){
      const X=(i-count*.5)*span;
      const f=new Figure(groupAt(side,[X,0,0]));
      // Narrow fluted enamel uprights framed by stepped capitals.
      const top=-.67,bottom=shelf+.026;
      f.box(cream,0,(top+bottom)*.5,-.266,.207,top-bottom,.155);
      f.box(gilt,0,(top+bottom)*.5,-.178,.043,top-bottom-.18,.026);
      f.box(cream,0,top-.097,-.247,.316,.182,.243);
      f.box(cream,0,(shelf-.23-h+.246)/2,-.109,.166,h+shelf-.476,.117);
      f.finish(null,{weld:true});
      if(i===count)continue;
      const bay=new Figure(groupAt(side,[X+span*.5,0,0]));
      const half=span*.5-.135;
      // A flared trough with an inward return and a recessed bed.
      let ring;
      for(const [y,inset,depth,c] of [[.036,.14,.126],[.095,.085,.196,deep],
          [.233,.028,.287,dark],[.254,0,.311,green],[.324,0,.311,cream],
          [.352,.03,.282,gilt],[.352,.089,.224,dark],[.306,.089,.224,deep]]){
        const a=half-inset,b=shelf+y;
        const row=[[-a,b,-.337],[-a,b,depth-.065],[.063-a,b,depth],[a-.063,b,depth],
          [a,b,depth-.065],[a,b,-.337]];
        if(ring)for(let k=0;k<5;k++){
          bay.tri(c,ring[k],row[k],row[k+1]);
          bay.tri(c,ring[k],row[k+1],ring[k+1]);
        }else for(let k=1;k<5;k++)bay.tri(deep,row[0],row[k+1],row[k]);
        ring=row;
      }
      for(let k=1;k<5;k++)bay.tri(0x60493b,ring[0],ring[k],ring[k+1]);
      // Each bouquet is a small fan of folded leaves. The centre daisy
      // has a little more height, with two smaller flower heads beside it.
      for(let j=-1;j<=1;j++){
        const x=j*half*.58,angle=(edge+i)*2.4+1.85*j,y=shelf+.303;
        const size=j===0?.293:.211+.018*cos(angle),lift=j===0?.432:.308+.034*sin(angle);
        const root=[x,y,-.056];
        bay.rod(green,root,[x,y+lift,.315],.024,.027,3);
        const leaves=mobile?4:8;
        for(let n=0;n<leaves;n++){
          const a=TAU*n/leaves+(mobile?.46:.177)*sin(angle),run=(.55+.08*cos(n*2.431+angle))*Math.min(1,half/1.72);
          const dx=sin(a)*run,dy=.259+.17*cos(a),dz=.112+.077*cos(angle+n);
          const centre=[x+.64*dx,y+.8*dy+.039,dz*.72];
          const tip=[x+dx,y+dy,dz+.043],u=.154*cos(a),v=.118*sin(a);
          const left=[centre[0]-u,centre[1]+v,centre[2]-.094];
          const right=[centre[0]+u,centre[1]-v,centre[2]-.094];
          const one=n%2?green:0x478c4a,two=mobile?one:n%2?0x25855d:0x68a84c;
          bay.tri(one,root,left,centre);bay.tri(one,centre,left,tip);
          bay.tri(two,root,centre,right);bay.tri(two,centre,tip,right);
        }
        daisy(bay,x,y+lift,.327,size,angle,j===0?gilt:cream);
      }
      bay.finish(null,{weld:true});
    }
  }
  return g;
}

function pedestal(park,pos,[w,d],rotation,primary,trim) {
  const g=groupAt(park,pos,1,rotation);
  const h=pos[1]-lawn;
  const tall=h>6.8;
  if(tall){
    const band=primary===persimmon?marine:primary;
    for(const [y,height,pad,finish] of [
      [-.14,.28,.25,porcelain],[-.39,.22,.03,band],[-.64,.32,.08,porcelain],
      [-1.12,.68,-.18,marine],[-1.56,.22,-.04,porcelain],[-1.82,.34,-.42,shadowBlue]
    ]) promenadeDeck(g,w+pad,d+pad,y,height,finish);
    // Seat every corner of the capital inside the rounded soffit. The
    // underside steps in .21 and the quadratic corner takes another .26.
    const r=Math.min(.55,(Math.min(w,d)-1.54)*.1);
    const inset=.21+.26+1.415*r+.11;
    for(let edge=0;edge<4;edge++){
      const side=groupAt(g,[0,0,0],1,edge*PI/2);
      const z=(edge%2?w:d)/2-inset;
      const span=(edge%2?d:w)-2*inset;
      const x=-span/2;
      // The deck and the other three supports can be behind the visitor.
      const pier=groupAt(side,[x,-h,z]);
      put(pier,box,porcelain,[0,(h-1.84)/2,0],[2*r,h-1.84,2*r]);
      for(const [y,thick,k,finish] of [[.36,.72,2.4,marine],[.82,.21,2.36,porcelain],
        [h-2.71,.53,2.3,porcelain],[h-2.32,.31,2.63,marine],[h-2.05,.32,2.83,porcelain]]){
        put(pier,box,finish,[0,y,0],[r*k,thick,r*k]);
      }
      for(let j=0;j<4;j++){
        const rib=groupAt(pier,[0,0,0],1,j*PI*.5);
        for(const s of [-1,1])put(rib,box,marine,[s*r*.32,(h-2)/2,r],[.076,h-4.57,.035]);
      }
      const holes=Math.max(3,Math.round(((edge%2?d:w)-1.54)/2.64));
      for(let i=0;i<holes;i++){
        const t=(i+.5)/holes;
        const hole=groupAt(side,[(t-.5)*((edge%2?d:w)-1.54),-1.12,z+inset-.09]);
        for(const [rad,depth,finish] of [[.253,.07,porcelain],[.195,.12,shadowBlue]]){
          put(hole,column,finish,[0,0,0],[rad,depth,rad]).rotation.x=PI/2;
        }
      }
    }
    return g;
  }
  if(h>=1.3)return flowerStand(g,w,d,h,primary,trim);
  const apron=Math.min(h,.94);
  put(g,box,primary,[0,-apron*.56,0],[w+.15,apron,d+.15]);
  put(g,box,trim,[0,-.22,0],[w+.28,.27,d+.28]);
  put(g,box,ivory,[0,-.069,0],[w,.138,d]);
  return g;
}

// The gold and enamel share every seam, including the chevrons. The top
// socket rises past the spring line so it also covers the angled tube ends.
function columnShaft(park,pos,rise,radius,surface,trim) {
  const g=groupAt(park,pos),f=new Figure(g);
  const base=surface.color.getHex(),gold=trim.color.getHex();
  let prev;
  function course(r,h,color,zig=0){
    const next=Array.from({length:24},(_,j)=>{
      const a=j*TAU/24;
      return [r*radius*cos(a),rise*h+zig*(j%2?1:-1),r*radius*sin(a)];
    });
    if(prev)f.join(color,prev,next);
    prev=next;
  }
  const wave=radius*.175;
  course(1.28,0,base);
  course(1.28,.047,base);
  course(1.28,.076,gold);
  course(1.06,.087,base);
  course(1.03,.109,base,wave);
  course(1.03,.142,gold,wave);
  course(.83,.156,base);
  course(.695,.72,base);
  course(.96,.768,base,wave);
  course(1.03,.803,gold,wave);
  course(1.07,.849,base);
  course(1.22,.872,base,wave);
  course(1.22,.908,gold,wave);
  course(1.23,.978,base);
  course(1.23,1.007,gold);
  for(let i=1;i<prev.length-1;i++)f.tri(gold,prev[0],prev[i+1],prev[i]);
  f.finish();
  return g;
}

const slateGlass=paint(0x526b71);
function lookout(park){
  // Pale vertical piers, a glazed drum and a recessed rooftop plant.
  const g=groupAt(park,[195.2,lawn,-5.27]);
  g.name='Lido lookout';
  address(g,75,g.name,false,14.52,14.52,{side:0,round:true,reach:1.51});
  const limestone=paint(0xe1dfd2),ash=paint(0x929b96);
  const drum=new T.CylinderGeometry(1,1,1,48);
  const band=(mat,r,y,h)=>put(g,drum,mat,[0,y+h/2,0],[r,h,r]);
  band(limestone,8.44,0,.33);
  // This closed drum has no doors. Match the height and window rhythm
  // of the street across the lake without moving its upper lookout.
  band(slateGlass,7.25,.33,lobbyHeight-.75);
  band(ash,8.12,lobbyHeight-.42,.42);
  const h=39.79-lobbyHeight;
  put(g,new T.CylinderGeometry(7.19,7.19,h,48,1,true),facade(0xaebdca,0x6c8499,7,16,2),[0,lobbyHeight+h/2,0]);
  for(let i=0;i<16;i++){
    const a=i*TAU/16;
    put(g,box,limestone,[7.27*sin(a),20.03,7.27*cos(a)],[.38,39.55,.49]).rotation.y=a;
  }
  band(limestone,7.72,39.76,.88);
  band(slateGlass,7.32,40.64,1.29);
  band(limestone,8.05,41.93,.64);
  band(slateGlass,7.82,42.57,2.54);
  for(let i=0;i<48;i++){
    const a=i*TAU/48;
    put(g,box,ash,[7.819*sin(a),43.84,7.819*cos(a)],[.083,2.55,.105]).rotation.y=a;
  }
  band(limestone,8.12,45.11,.56);
  band(ash,6.96,45.67,.42);
  band(limestone,4.26,46.09,1.35);
  band(ash,3.2,47.44,.26);
  garland(g,Array.from({length:48},(_,i)=>{
    const t=i*TAU/48;return [8.14*sin(t),42.18,8.14*cos(t)];
  }),0xffdb98,1.58);
}

function smallArch(park,pos,width,height,thick,azimuth,shaft,stripe) {
  const g=groupAt(park,pos,1,azimuth);
  g.name = 'Gateway';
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

// Each building is authored in local coordinates. The street front points to +Z.
// Round each right angle with a tangent quarter circle. Straight sockets
// enter the wall squarely, with the whole rim inside the corner columns.
function pipeOrgan(parent,points,radius,finish,bend){
  const path=new T.CurvePath(),p=points.map(q=>vec(...q));
  let start=p[0];
  for(let i=1;i<p.length-1;i++){
    const a=p[i].clone().sub(p[i-1]).normalize(),b=p[i+1].clone().sub(p[i]).normalize();
    const from=p[i].clone().addScaledVector(a,-bend),to=p[i].clone().addScaledVector(b,bend);
    const handle=bend*.552285;
    path.add(new T.LineCurve3(start,from));
    path.add(new T.CubicBezierCurve3(from,from.clone().addScaledVector(a,handle),
      to.clone().addScaledVector(b,-handle),to));
    start=to;
  }
  path.add(new T.LineCurve3(start,p.at(-1)));
  const segments=(points.length-2)*(mobile?10:18);
  put(parent,new T.TubeGeometry(path,segments,radius,mobile?16:24,false),finish,[0,0,0]);
}

function promenade(parent, position, turn, scale, decor) {
  const hall = groupAt(parent, position, scale, turn);
  hall.name = 'Pipe organ promenade';
  address(hall,scale===1?73:74,hall.name,true,30*scale,12*scale,{side:-1.84,high:2.64,reach:1.55});
  const post=mobile ? new T.CylinderGeometry(1,1,1,6) : column;
  const stone=paint(0xc3cfd8),shade=paint(0x7f97a8);
  streetLevel(hall,4);
  // Keep the snow leopard's rooftop fixed. Lift the lowest balcony clear
  // of the whole lobby and re-space the remaining verandas above it.
  const foot=lobbyHeight/scale,first=foot+1.29,pitch=(37-first)/3;
  const wall=count=>facade(0xc1d1dc,0x889eac,6,count,0);
  put(hall,box,stone,[0,(foot+39.5)/2,0],[28,39.5-foot,11]);
  put(hall,box,wall(scale===1?6:5),[0,(first+37)/2,5.55],[20,37-first,.32]);
  for (let floor = 0; floor < 4; floor++) {
    const y = first + floor * pitch;
    const extent = 11.7 - floor * .29;
    const front = 8.35 + (floor % 2) * .9;
    const depth = front - 5;
    put(hall, box, shade, [0, y - .61, (front + 5) / 2], [extent * 2, 1.3, depth]);
    put(hall, box, ivory, [0, y + .09, (front + 5) / 2], [extent * 2 + .21, .29, depth + .29]);
    for (const side of [-1, 1]) {
      const end = side * extent;
      put(hall, column, shade, [end, y - .61, 5], [depth, 1.3, depth]);
      put(hall, column, ivory, [end, y + .09, 5], [depth + .13, .29, depth + .13]);
    }
    const line = [];
    for (let i = 0; i <= 24; i++) {
      const x = extent * (i / 12 - 1);
      line.push([x, y + 1.94, front - .11]);
    }
    for (let i = 1; i <= 8; i++) {
      const a = i * PI / 16;
      for (const side of [-1, 1]) {
        const point = [side * (extent + (depth - .11) * sin(a)), y + 1.94, 5 + (depth - .11) * cos(a)];
        if (side === 1) line.push(point);
        else line.unshift(point);
      }
    }
    stroke(hall, line, .105, maize, mobile?40:80, mobile?5:9);
    garland(hall,line.map(([x,y,z])=>[x,y+.15,z]),0xffbb66,2.59);
    for (let i = 0; i < line.length; i += 2) {
      const [x, , z] = line[i];
      put(hall, post, maize, [x, y + 1.10, z], [.068, 1.75, .068]);
    }
    if (floor < 3) {
      for (const x of [-9.9, 9.9]) {
        put(hall, column, ivory, [x,y+(pitch-1.17)/2,6.25],[.39,pitch-1.09,.39]);
        put(hall, column, maize, [x,y+pitch-1.64,6.25], [.56, .72, .56]);
      }
    }
  }
  put(hall, box, shade, [0, 39.7, 0], [29, 1.29, 12.3]);
  put(hall, box, ivory, [0, 40.36, 0], [29.4, .27, 12.6]);
  put(hall,box,stone,[-3,41.72,-.75],[13.5,2.8,7.2]);
  put(hall,box,ivory,[-3,43.15,-.75],[13.9,.26,7.6]);
  for(const x of [6.6,9.9]){
    put(hall,box,shade,[x,41.28,1],[2.8,1.6,3.6]);
    for(let j=-1;j<2;j++)put(hall,box,stone,[x,42.12,1+j*.8],[2.45,.16,.46]);
  }
  pipeOrgan(hall,[[-11.96,32,4.8],[-11.96,32,11.24],[-3,32,11.24],
    [-3,22,11.24],[6,22,11.24],[6,22,4.8]],1.58,decor.vioStripe,3.96);
  pipeOrgan(hall,[[12,first+4.4,4.8],[12,first+4.4,10.64],[4.6,first+4.4,10.64],[4.6,0,10.64]],1.28,turquoise,3.54);
  // A second facade faces the tree and the other rides.
  put(hall,box,wall(scale===1?7:6),[0,(first+37)/2,-5.56],[24,37-first,.18]);
  for (const side of [-1, 1]) {
    put(hall,box,wall(scale===1?3:2),[side*14.02,(first+37)/2,-.4],[.14,37-first,9.8]);
  }
  for (const x of [-6, 0, 5]) {
    const pot = put(hall, column, shade, [x, 37.96, 6.46], [1.13, 1.54, 1.13]);
    fernFan(hall, [x, pot.position.y + .73, 6.46], 3.8, x, 1);
  }
  return hall;
}

function clockHouse(parent, position, heading, animations, dynamic) {
  const house = groupAt(parent, position, 1, heading);
  house.name = 'Clock arcade';
  house.scale.set(1.23,1,1.35);
  const rise=21.8;
  house.userData.updateRooster=roosterClock(house,dynamic,rise);
  house.userData.shop='Clock tower';
  house.userData.gallery=clockGallery(house,dynamic,animations);
  // One continuous stone shaft. The little lancets frame the lift shaft
  // without hinting at a stack of office floors behind the clock.
  const slate=paint(0x818f99),stone=paint(0xaebbc3),ashlar=paint(0xd3d9d9),reveal=paint(0x627588);
  const glass=facade(0x758ba0,0x394f64,1,1,2);
  const bay=new T.PlaneGeometry();
  function lancet(face,x,y,z){
    put(face,box,reveal,[x,y,z],[1.64,5.08,.16]);
    put(face,column,reveal,[x,y+2.54,z],[.82,.16,.98]).rotation.x=PI/2;
    put(face,bay,glass,[x,y+.03,z+.09],[1.22,4.63,1]);
    put(face,column,ink,[x,y+2.37,z+.083],[.607,.043,.77]).rotation.x=PI/2;
    put(face,box,ashlar,[x,y-2.51,z+.05],[2.04,.21,.35]);
  }
  for (const side of [-1,1]) {
    const face=groupAt(house,[0,0,0],1,side<0?PI:0);
    put(face,box,stone,[0,18.75+rise/2,5.89],[19,22.5+rise,.22]);
    put(face,box,slate,[9,16+rise/2,0],[2.4,32+rise,13]);
    put(face,box,ashlar,[9,32+rise,0],[3.2,1,14]);
    put(face,box,ashlar,[0,9.07,6],[16,.43,.53]);
    for(const s of [-1,1]){
      put(face,box,ashlar,[s*7.62,18.75+rise/2,6.24],[.44,22.5+rise,.67]);
      put(face,box,slate,[s*6.99,18.75+rise/2,6.02],[.21,22.5+rise,.17]);
      lancet(face,s*2.07,21.3,6.04);
    }
    const flank=groupAt(face,[0,0,0],1,PI/2);
    lancet(flank,0,34.25,10.25);
  }
  // Move the whole clock and rooster together, leaving the entrance intact.
  const crown=groupAt(house,[0,rise,0]);
  put(crown,box,ashlar,[0,29.75,0],[20.7,1.62,14]);
  put(crown,box,reveal,[0,28.84,0],[20.16,.33,13.62]);
  put(crown,box,slate,[0,36.25,0],[14,12,11]);
  // The train and the cuckoo open on the same elevation.
  put(crown,column,slate,[0,41.95,0],[7,10.99,7]).rotation.x=PI/2;
  for (const side of [-1,1]){
    for (const x of [-8.7,-7.68,7.68,8.7]) {
      put(crown,box,maize,[x,34,side*5.95],[.38,10-2*(Math.abs(x)-7.68),.62]);
    }
    // Read the time from either side of the island. Only the park-facing
    // elevation has a door for the mechanical rooster.
    const clock=groupAt(crown,[0,38.8,side*5.74],1,side===1?0:PI);
    clock.scale.set(1.04,1.04*house.scale.x,1);
    garland(clock,Array.from({length:36},(_,j)=>[5.52*cos(j*TAU/36),5.52*sin(j*TAU/36),.5]),0xffc061,2.88);
    garland(crown,Array.from({length:17},(_,j)=>[1.17*(j-8),30,side*7.14]),0xffdb8c,2.65);
    for (const [r, z, surface] of [[5.68, 0, ultramarine], [5.38, .23, maize], [4.96, .48, paint(0xfff6dc,{emissive:0xffe4a2,emissiveIntensity:0})]]) {
      put(clock, column, surface, [0, 0, z], [r, .35, r]).rotation.x = PI / 2;
    }
    for (let hour = 0; hour < 12; hour++) {
      const angle = TAU * hour / 12;
      put(clock, box, grape, [sin(angle) * 4.17, cos(angle) * 4.17, .72],
        [.25, hour % 3 === 0 ? 1.02 : .56, .12]).rotation.z = -angle;
    }
    for(const [name,length,width,z,col] of [
      ['Hour hand',2.42,.46,.811,ink],['Minute hand',3.59,.28,.893,ink],['Second hand',4.18,.118,.971,persimmon]
    ]){
      const hand=groupAt(clock,[0,0,z]);hand.name=name;dynamic.add(hand);
      const back=name==='Second hand'?1.09:.24;
      put(hand,box,col,[0,(length-back)/2,0],[width,length+back,.061]);
    }
    put(clock, ball, persimmon, [0, 0, 1.028], [.403, .403, .21]);
  }
  // Reserve the approach for the cat and the camera, including the
  // clearing where a visitor can stop to open the glass doors.
  const {x,z}=house.localToWorld(vec(0,0,house.userData.gallery.front+4.1));
  return {x,z,size:5.1};
}

function parachuteTop(fabric){
  const canopy=new T.Group(),f=new Figure(canopy),gold=0xffce64;
  f.smooth=true;
  // Eight puffed fabric panels fall lower where the suspension cords attach.
  const edge=(i,j)=>{
    const a=i*PI/32,t=j*PI/16,puff=Math.sin((i%8)*PI/8);
    const r=(3.02+.18*puff)*sin(t);
    return [r*sin(a),-.66+2.83*cos(t)+.24*puff*sin(t)**3,r*cos(a)];
  };
  for(let i=0;i<64;i++){
    const color=i%16<8?fabric.color.getHex():0xfffcf0;
    for(let j=0;j<8;j++){
      const a=edge(i,j),b=edge(i+1,j),c=edge(i+1,j+1),d=edge(i,j+1);
      if(j)f.tri(color,a,d,b);
      f.tri(color,b,d,c);
    }
    f.rod(gold,edge(i,8),edge(i+1,8),.039,.039,5);
    if(i%16===8){
      const [x,,z]=edge(i,8);
      f.rod(gold,edge(i,8),[x*.795,-3.96,z*.795],.062,.054,7);
    }
  }
  f.rod(gold,[0,2.15,0],[0,2.4,0],.2,.105,12);
  f.rod(gold,[0,2.4,0],[0,2.54,0],.105,.014,12);
  f.finish();
  return canopy;
}

function wheelGarden(parent, position, heading, animate, animal, dynamic) {
  const park=groupAt(parent,position,1,heading);
  park.name='Sunwheel';
  const r=42*1.10,hub=r+8.6; // Bottom cabin still meets the boarding deck.
  const wheel=groupAt(park,[0,hub,0]);
  const cabins=[],fabrics=[persimmon,cornflower,guava,turquoise];
  const parachutes=fabrics.map(parachuteTop);
  const candy=paint(0xe86645,{emissive:0xff6679,emissiveIntensity:0});
  const frost=paint(0xfff3d8,{emissive:0xffcf7e,emissiveIntensity:0});
  candy.userData.afterDark=.91;frost.userData.afterDark=1.02;
  const point=(a,rad,z)=>[cos(a)*rad,sin(a)*rad,z];
  for(const side of [-1,1]) {
    // Tuck the back pair of footings inside the gap beside shop 15.
    // Keep the boarding side and both ends of the axle fixed.
    const span=side<0?12.45:17;
    for(const foot of [-span,span]) {
      const footZ=side<0?-10:5.7;
      stroke(park,[[foot,0,footZ],[foot*.5,hub/2,footZ],[0,hub,side<0?-8.6:4]],1,turquoise,6);
      put(park,box,maize,[foot,.6,footZ],[4,1.83,4]);
    }
    put(park,column,ink,[0,hub,side<0?-8.84:4.45],[3.25,.77,3.25]).rotation.x=PI/2;
    put(park,ball,maize,[0,hub,side<0?-9.3:5],[2.66,2.66,.84]);
    for(const rad of [r*.90,r]){
      put(wheel,new T.TorusGeometry(rad,.31,8,128),rad===r?candy:frost,[0,0,side*.85]);
    }
  }
  put(park,column,maize,[0,hub,-2],[2.46,13.3,2.46]).rotation.x=PI/2;
  put(wheel,new T.TorusGeometry(7.8,.38,8,56),turquoise,[0,0,0]);
  const passengers=['horse','pig','sheep',null,'koala','zebra','doe','goose','bison','pig','sheep','dairy','koala','stag','goose','zebra'];
  const count=passengers.length;
  let seat;
  const rimGlow=[],spokes=[],inner=[];
  const jewels=[0x48d9ff,0x5192ff,0xff7393,0xffdd52];
  for(let i=0;i<count;i++) {
    const a=TAU*i/count;
    const joint=point(a,r,0);
    const mid=point(a+PI/count,r*.90,0);
    stroke(wheel,[[0,0,0],point(a,7.8,0),joint],.175,maize,4);
    for(const s of [-1,1]){
      const border=point(a+s*PI/count,r,0);
      stroke(wheel,[point(a+s*PI/count,7.8,0),point(a+s*PI/count,18,0),border],.106,ivory,3);
      const tip=point(a+(1+s)*PI/count,r,0);
      stroke(wheel,[mid,mid.map((q,j)=>(q+tip[j])/2),tip],.16,turquoise,3);
      put(wheel,detailBall,lantern,[border[0],border[1],s*.96],[.43,.43,.43]);
    }
    for(const s of [-1,1]){
      for(let j=0;j<4;j++){
        put(wheel,detailBall,lantern,point(a+TAU*j/(4*count),r,s*1.05),[.347,.347,.347]);
      }
    }
    const hue=jewels[Math.floor(i/2)%4];
    for(const s of [-1,1]){
      for(let j=0;j<11;j++){
        const t=a+TAU*j/(11*count);
        rimGlow.push([...point(t,r,s*1.35),t*8]);
        inner.push([...point(t,r*.90,s*1.31),t*4,hue]);
      }
      for(let j=0;j<4;j++)inner.push([...point(a+TAU*j/(4*count),7.8,s*.61),a*3,0xffc453]);
      for(let j=0;j<17;j++){
        spokes.push([...point(a,8.8+j*(r-14.64)/16,s*.38),j*.41+a*2,hue]);
        if(j%2===0)spokes.push([...point(a+PI/count,8.8+j*(r-14.64)/16,s*.27),j*.4-a*2,0xffbf55]);
      }
    }
    const mount=groupAt(wheel,joint);
    const cabin=groupAt(mount,[0,0,-4.42]);
    const color=fabrics[i%fabrics.length];
    put(mount,column,maize,[0,0,-1.94],[.25,5.72,.25]).rotation.x=PI/2;
    cabin.add(parachutes[i%fabrics.length].clone());
    put(cabin,column,ivory,[0,-4.13,0],[2.56,.31,2.56]);
    put(cabin,ball,color,[0,-4.32,0],[2.63,1,2.63]);
    put(cabin,column,ivory,[0,-3.97,0],[2.54,.34,2.54]);
    put(cabin,new T.TorusGeometry(2.47,.084,7,36),maize,[0,-3.42,0]).rotation.x=PI/2;
    const name=passengers[i];
    if(name) {
      const size=['pig','sheep','goose'].includes(name)?2.36:['horse','zebra','stag','doe'].includes(name)?1.37:1.63;
      animal(cabin,name,[0,-3.36,0],size,i%2?2.02:-2.09,'grazing');
    } else {
      seat=groupAt(cabin,[0,-1.93,-.83]);
      seat.name='Wheel camera';
      // A single empty gondola, with a paw medallion facing the landing.
      cabin.name='Cat gondola';
      put(cabin,ball,maize,[0,-.55,-3],[.66,.66,.113]);
      put(cabin,ball,ink,[0,-.708,-3.109],[.274,.187,.043]);
      for(const x of [-.31,-.115,.115,.31]){
        put(cabin,ball,ink,[x,Math.abs(x)>.2?-.47:-.322,-3.095],[.093,.127,.047]);
      }
    }
    const trim=[];
    for(let j=0;j<16;j++){
      const t=TAU*j/16,d=j%2?3.2:3.02;
      trim.push([d*cos(t),j%2?-.43:-.66,d*sin(t),t,0xffc96a],
        [2.62*cos(t),-4.08,2.62*sin(t),t,hue]);
    }
    garland(cabin,trim,0xffcb66,2.76,1.6);
    mergeStaticScenery(mount,dynamic);
    cabins.push(mount);
  }
  garland(wheel,rimGlow,0xffac42,5.75,2.4);
  garland(wheel,inner,0x73edff,5.34,-2.2);
  garland(wheel,spokes,0x66d6e4,5.17,2.92);
  for(const z of [-9.6,5.3]){
    garland(park,Array.from({length:32},(_,i)=>[3.33*cos(i*PI/16),hub+3.33*sin(i*PI/16),z,i*PI/4]),0xff8831,5.14,3.9);
  }
  mergeStaticScenery(wheel,new Set(cabins));
  wheel.traverse(n=>n.userData.airborne=true);
  // Use the same clock for the platform prompt and the actual rotation.
  // Ease in and out of a single five-second stop per revolution.
  const dock=-PI/2-TAU*passengers.indexOf(null)/count;
  const speed=.094,ramp=1.8,hold=5,travel=TAU/speed+ramp,period=travel+hold;
  function spin(time){
    const phase=time===0?0:(time+period-8)%period;
    const t=Math.max(0,phase-hold);
    const turn=t<ramp ? speed*t*t/(2*ramp)
      : t>travel-ramp ? TAU-speed*(travel-t)**2/(2*ramp)
      : speed*(t-ramp/2);
    seat.userData.boardingIn=t===0?0:period-phase;
    wheel.rotation.z=dock+turn;
    for(const cabin of cabins) cabin.rotation.z=-wheel.rotation.z;
    return wheel.rotation.z;
  }
  animate.push(spin);
  return {wheel,spin};
}

function treeFriends(tree,animal) {
  // Each short branch has a flattened crotch to support feet or haunches.
  for (const [a,y,species,size,turn] of [
    [1.08,70,'koala',3.7,-.23],[.41,55,'egret',3.36,-.68],
    [-1.92,52,'koala',3.9,.55],[2.09,37,'egret',3.68,.7],
    [.03,29,'koala',3.14,.24],[-1.11,21,'egret',2.55,-.91]
  ]) {
    const b=groupAt(tree,[0,y,0],1,a);
    taperedStroke(b,[[0,-5,y<48?6.35:1],[0,-2.3,7],[0,-.8,12],[0,-.72,16],[0,.6,16.6]],
      bark,[1.83,1.36,1.01,.7,.21]);
    put(b,ball,barkHighlight,[0,-.58,13.2],[2.09,.91,2.49]);
    animal(b,species,[0,.29,13.2],size,turn);
    if(species==='egret') animal(b,'egret',[.03,-.13,15.8],size*.69,-turn);
    else {
      taperedStroke(b,[[0,-.36,11.6],[-1.34,1.1,11.5],[-1.43,3.6,11.8],[-2.19,5,12.55]],barkHighlight,[.73,.58,.32,.1]);
      fernFan(b,[-2.19,5,12.55],2.82,.9,1);
    }
    fernFan(b,[0,.6,16.6],1.72,.15,1);
  }
}

// A single moving surface. Adjacent blades share a seam, so the iris
// stays closed at rest without overlapping triangles fighting for depth.
function iris(ship){
  const n=10,r=2.42;
  const geometry=new T.BufferGeometry(),colors=[];
  const vertices=new T.BufferAttribute(new Float32Array(n*12*3),3);
  vertices.setUsage(T.DynamicDrawUsage);
  for(let i=0;i<n;i++){
    for(const color of [0x172a44,i%2?0x529fad:0x398597]){
      const tint=new T.Color(color);
      for(let j=0;j<6;j++)colors.push(tint.r,tint.g,tint.b);
    }
  }
  geometry.setAttribute('position',vertices);
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const blades=put(ship,geometry,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),[0,-2.46,0]);
  blades.name='Beam iris';
  let last=-1;
  function set(open){
    if(open===last)return;
    last=open;
    let k=0;
    function corner(i,inner){
      const a=i*TAU/n+(inner ? .47*(1-open) : 0),rad=inner?open*r:r;
      vertices.setXYZ(k++,sin(a)*rad,0,cos(a)*rad);
    }
    function panel(a,b){
      corner(a,true);corner(b,true);corner(b,false);
      corner(b,false);corner(a,false);corner(a,true);
    }
    for(let i=0;i<n;i++){
      panel(i,i+.046);panel(i+.046,i+1);
    }
    vertices.needsUpdate=true;
  }
  set(0);
  return set;
}

function saucer(park,animal,animations,dynamic,night) {
  const field=groupAt(park,[94,lawn,-40]);
  field.name='Flying saucer';
  address(field,77,'Flying dairy',true,14.24,14.24,{front:5.93,side:-4.82,round:true,stand:true});
  field.userData.beamTarget=vec(94,18,-40);
  // The ship, beam aperture and flight collision volumes share this profile.
  const altitude=48.75,scale=1.8,aperture=2.185*scale;
  const ship=groupAt(field,[0,altitude,0],scale);
  const saucer={x:field.position.x,z:field.position.z,altitude,scale,lit:false,ascent:null};
  const lens=lantern.clone();
  lens.emissiveIntensity=0;
  const halos=[];
  const shell=(material,...profile)=>put(ship,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),40),material,[0,0,0]);
  // Open annular profiles leave a real well up through the belly.
  shell(ivory,[3.39,-2.34],[6.75,-1.54],[9.36,-.38],[9.36,.11],[6.8,1.09],[4.25,1.52],[0,1.52]);
  shell(persimmon,[9.03,-.48],[9.44,-.48],[9.44,.18],[9.03,.18]);
  shell(turquoise,[3.44,-2.34],[5.5,-2.34],[5.5,-1.58]);
  shell(lens,[2.18,-2.4],[2.18,-2.535],[2.42,-2.535],[2.47,-2.33]);
  shell(ink,[2.43,-2.51],[3.57,-2.51],[3.57,-2.24]);
  shell(maize,[3.24,-2.53],[3.37,-2.53],[3.37,-2.48]);
  shell(paint(0x216085),[0,1.09],[2.45,1.09],[2.45,-2.43]);
  for(const y of [-1.89,-.65,.67])shell(lens,[2.31,y+.09],[2.31,y],[2.46,y]);
  const dome=new T.SphereGeometry(1,mobile?10:16,mobile?5:7,0,TAU,0,PI/2);
  put(ship,dome,paint(0x42b5bc),[0,1.27,0],[4.33,3.72,4.33]);
  put(ship,column,maize,[0,1.47,0],[4.56,.47,4.56]);
  put(ship,column,ink,[0,5.36,0],[.12,1.52,.12]);
  put(ship,detailBall,persimmon,[0,6.23,0],[.58,.58,.58]);
  for(let i=0;i<16;i++) {
    const a=i*TAU/16;
    put(ship,detailBall,i%2?lens:ivory,[9.34*cos(a),-.15,9.34*sin(a)],[.31,.26,.31]);
    if(i%2) put(ship,ball,ultramarine,[4.01*cos(a),2.64,4.01*sin(a)],[.54,.62,.54]);
  }
  mergeStaticScenery(ship);
  saucer.shutter=iris(ship);
  // Two travelling waves, at different speeds, on the rim and underside.
  for(const [n,r,y,rate,size,colors] of [
    [64,9.68,-.15,4.26,4.8,[0x68edff,0xffb858,0xbf92ff,0x6cf6d0]],
    [32,5.55,-2.34,-3.21,3.82,[0x69d6ff,0xffb76b]]
  ]){
    const path=Array.from({length:n},(_,i)=>{
      const a=i*TAU/n;
      return [r*cos(a),y,r*sin(a),a*colors.length,colors[Math.floor(i*colors.length/n)]];
    });
    const halo=garland(ship,path,colors,size,rate,false);
    halo.name='Saucer halo';
    halos.push(halo);
  }
  const tractor=groupAt(field,[0,0,0]);
  tractor.name='Tractor beam';
  const glow=new T.MeshBasicMaterial({color:0xfcff98,transparent:true,opacity:.25,depthWrite:false,side:T.DoubleSide});
  const beam=put(tractor,new T.CylinderGeometry(aperture,7.08,1,36,1,true),glow,[0,19,0],[1,37.55,1]);
  const pool=put(tractor,new T.CircleGeometry(7.17,44),glow,[0,.19,0]);
  pool.rotation.x=-PI/2;
  const rings=[];
  const lit=new T.MeshBasicMaterial({color:0xffffd2,transparent:true,opacity:.77,depthWrite:false});
  for(let i=0;i<4;i++){
    const rim=put(tractor,new T.TorusGeometry(1,.014,5,40),lit,[0,.33,0]);
    rim.rotation.x=PI/2;
    rings.push(rim);
  }
  const cows=[3.3,2.33].map((size,i)=>{
    const base=[i?3.35:-3.35,size*.7,-.88];
    const pivot=groupAt(field,base);
    const cow=animal(pivot,'dairy',[0,-size*.7,0],size,0,'grazing');
    const shade=groupAt(field,[base[0],0,base[2]]);
    shadow(shade,0,0,size*1.34,size*3.24);
    mergeStaticScenery(pivot,dynamic);
    dynamic.add(pivot);
    return {pivot,cow,shade,base};
  });
  for(const item of [ship, ...cows.map(c=>c.pivot)]) {
    dynamic.add(item);
    item.traverse(node=>node.userData.airborne=true);
  }
  animal(field,'dairy',[-7.3,0,6.08],2.18,2.32,'onlooker');
  animal(field,'dairy',[7.41,0,6.17],2.63,-2.39,'onlooker');
  let clearance=0;
  animations.push((t,dt)=>{
    // All effects use the same dusk threshold, including manual clock changes.
    const power=saucer.ascent?1:T.MathUtils.smoothstep(night.value,.15,.72);
    const lift=saucer.ascent?1:T.MathUtils.smoothstep(night.value,.37,.96);
    saucer.lit=power>.11;
    lens.emissiveIntensity=1.43*power;
    tractor.visible=power>0;
    // Both walls of the beam are visible behind a passing luminous ring.
    // Keep their combined transmission above 60 percent at full power.
    glow.opacity=.21*power;
    lit.opacity=.77*power;
    for(const halo of halos){
      halo.visible=tractor.visible;
      halo.material.uniforms.power.value=power;
    }
    ship.position.y=altitude+sin(t*1.52)*.52;
    ship.rotation.y=t*.48;
    const height=ship.position.y-2.48*ship.scale.y;
    // The last part of the shot looks straight up through the beam.
    // Ease the upper cow below that camera, including on a portrait screen.
    const clear=saucer.ascent?T.MathUtils.smoothstep(saucer.ascent.altitude,25.5,35):0;
    clearance=dt?T.MathUtils.damp(clearance,clear,clear ? 13 : 2.1,dt):clear;
    saucer.height=height;
    beam.scale.y=height;
    beam.position.y=height/2;
    for(const [i,rim] of rings.entries()){
      const f=(i/4+t*.126)%1;
      rim.position.y=.24+f*(height-.32);
      rim.scale.setScalar(T.MathUtils.lerp(7.08,aperture,f)*.994);
    }
    cows.forEach(({pivot,shade,base},i)=>{
      const a=t*.87+2.9*i;
      const mix=(ground,air)=>T.MathUtils.lerp(ground,air,lift);
      pivot.position.set(mix(base[0],cos(a)*.82),mix(base[1],26.55-i*14+3.49*sin(a)),mix(base[2],sin(a)*.92));
      if(i===0)pivot.position.y-=5.35*clearance;
      pivot.rotation.set(.29*sin(a+.35)*lift,mix(i?-.38:.38,1.96+.48*sin(t*(i?-.67:.56))),.25*cos(a)*lift,'YXZ');
      if(saucer.ascent){
        // Keep the cow's long axis tangent to the helix during a pass.
        const {angle,altitude}=saucer.ascent;
        const weight=1-T.MathUtils.smoothstep(Math.abs(altitude-pivot.position.y),3.3,7.4);
        pivot.position.x=T.MathUtils.lerp(pivot.position.x,-.46*sin(angle),weight);
        pivot.position.z=T.MathUtils.lerp(pivot.position.z,-.46*cos(angle),weight);
        const turn=angle+PI/2-pivot.rotation.y;
        pivot.rotation.y+=Math.atan2(sin(turn),cos(turn))*weight;
      }
      shade.rotation.y=pivot.rotation.y;
      shade.scale.setScalar(1-lift);
      shade.visible=lift<1;
    });
  });
  return {liftedCows:cows.map(c=>c.cow),saucer};
}

// Keep the grazing groups on a single level of lawn, outside the footprints
// of scenery, rails, and bridge supports.
function pastureGroups(park,animal,groundAt,supports,clearings){
  park.updateMatrixWorld(true);
  const obstacles=[];
  for(const obj of park.children) {
    if(obj.name==='Garden terrace')continue;
    obj.traverse(n=>{
      if(!n.isMesh)return;
      const b=new T.Box3().setFromObject(n);
      if(b.min.y<3&&b.max.y>-5.72)obstacles.push(b);
    });
  }
  const occupied=supports.map(p=>[p.x,p.z,.55]);
  for(const x of [-3.65,3.65])for(const z of [34,45,56])occupied.push([x,z,.76]);
  for(const {x,z,size} of clearings)occupied.push([x,z,size]);
  occupied.push([94,-40,7.5],[-47,-71,2.4],[-9,-76,2.4]);
  const patch=vec(0,0,0);
  const herds=[
    [-23,33,'doe',2.21,6],[4,-25,'sheep',1.64,7],
    [-15,-49,'stag',2.25,5],[21,-51,'bison',2.03,5],[21,-84,'horse',2.41,4],
    [85,-87,'sheep',1.8,6],[116,-88,'pig',1.68,5],
    [177,-77,'zebra',2.46,4],[152,-36,'doe',2.06,6],[169,1,'sheep',1.87,7],
    [118,62,'dairy',2.7,5],[-52,77,'stag',2.15,5],
    [33,53,'dairy',2.46,6],[44,78,'horse',2.3,5],
    [-18,100,'pig',1.83,6],[-31,82,'sheep',1.95,6],[-22,58,'zebra',2.28,3],
    [5,74,'sheep',1.92,7],[162,-62,'bison',2.31,4],[7,-70,'stag',2.48,6],
    [-55,-24,'sheep',2,7],[-42,-32,'doe',2.11,5],[56,85,'zebra',2.83,6],
    [171,56,'bison',2.57,5],[145,56,'pig',2.66,8],[-52,9,'horse',2.59,4],
    [118,-116,'dairy',2.53,6],[-38,-61,'stag',2.7,5],
    [130,-34,'dairy',2.35,4],[22,86,'dairy',2.25,4],[-51,34,'dairy',2.31,4],
    [-75,-36,'dachshund',1.29,1],[-61,110,'dachshund',1.11,1],
    [-30,99,'boar',1.89,3]
  ];
  // Trim one place per small species across the park. Grazing groups
  // alternate adult and young, so skip a young animal in a full group.
  const trim=new Set(['goose','sheep','pig']);
  // Reserve the swept path of each flock, including the space above
  // each bounce. Never send a bird across a building, planter or pier.
  function circuit(cx,cz,r,count,kind,size) {
    for(let i=0;i<210;i++){
      const x=cx+2.2*Math.sqrt(i)*cos(i*2.4),z=cz+2.2*Math.sqrt(i)*sin(i*2.4);
      const reach=r+1.59;
      if(nearRoad(x,z,reach)||margin(x,z,false)>-21-reach || margin(x,z,true)<reach)continue;
      if(occupied.some(([u,v,w])=>Math.hypot(x-u,z-v)<w+reach))continue;
      patch.set(x,lawn+1.1,z);
      if(obstacles.some(b=>b.distanceToPoint(patch)<reach))continue;
      if(Array.from({length:24},(_,k)=>groundAt(x+r*cos(k*PI/12),z+r*sin(k*PI/12))).some(y=>y!==lawn))continue;
      const total=count>5 && trim.delete(kind) ? count-1 : count;
      for(let j=0;j<total;j++){
        const a=j*TAU/total;
        const g=animal(park,kind,[x+r*cos(a),lawn,z+r*sin(a)],size*(1-.09*(j%3)),-a,'walker');
        g.userData.circuit={x,z,r,a,phase:j*.18};
      }
      if(total<count)animal.skip();
      occupied.push([x,z,reach]);return;
    }
  }
  for(const [x,z] of [[91,54],[9,19],[60,-75],[16,94],[92,-149],[176,109]])circuit(x,z,4.18,6,'goose',1.12);
  circuit(75,67,3.23,3,'sheep',1.39);
  circuit(174,2,3.8,4,'pig',1.26);
  for(const [k,[cx,cz,kind,size,count]] of herds.entries()) {
    let n=0;
    for(let i=0;i<94 && n<count;i++){
      const a=k+i*2.4, step=2.07*Math.sqrt(i);
      const x=cx+cos(a)*step,z=cz+sin(a)*step;
      const y=groundAt(x,z);
      if(y===null)continue;
      const s=(kind==='pig'&&n%2?1.24:kind==='sheep'&&n%2?1.41:size)*(.88+.18*sin(a*3.2));
      const r=s*(['goose','sheep','pig'].includes(kind)?1.21:1.76);
      if(nearRoad(x,z,r)||margin(x,z,false)>-53-r)continue;
      if(occupied.some(([u,v,w])=>Math.hypot(x-u,z-v)<w+r+.27))continue;
      if(clearanceAt(x,y+s,z)<r+5.4)continue;
      patch.set(x,y+s,z);
      if(obstacles.some(b=>b.distanceToPoint(patch)<r+.29))continue;
      if([0,1,2,3,4,5,6,7].some(j=>groundAt(x+r*cos(j*PI/4),z+r*sin(j*PI/4))!==y)) continue;
      const species=kind==='stag' && n>0?'doe':kind;
      if(n>=5 && n%2 && n===count-1 && trim.delete(kind))animal.skip();
      else animal(park,species,[x,y,z],s,2.37*k+.63*sin(a*5),n===0?'meadow':'grazing');
      occupied.push([x,z,r]);
      n++;
    }
  }
}

export function buildParade(scene, supports, shells, night) {
  const animations = [];
  const dynamic = new Set();
  const animal = makeCast(animations, dynamic);
  const park = groupAt(scene, [0, 0, 0]);
  park.name = 'Parade scenery';
  const redStripe = pattern('#f05632', '#ffdc85', 'stripes');
  const vioStripe = pattern('#316890', '#ffdda2', 'stripes');
  const seaStripe = pattern('#408c76', '#f9d267', 'stripes');
  const caps = [
    pattern('#ee597e', '#ffe6a5', 'dots'), pattern('#346cb1', '#ffbcd7', 'dots'),
    pattern('#f6ba36', '#fff1c1', 'dots'), pattern('#1d865f', '#f7df68', 'dots'),
  ];
  const decor = {
    redStripe,vioStripe,seaStripe,
    conservatory:facade(0xd6d5ca,0x959c96,3,8,2),
  };
  const plots = [
    [-4, 22, 47, 57], [8, -44, 48, 49], [47, -86, 43, 40], [124, -77, 45, 38],
    [141, -13, 62, 63], [178, -6, 32, 38], [72, 45, 46, 44], [46, 79, 36, 38],
    [-10, 90, 44, 41], [-38, 66, 19, 27], [83, 80, 17, 14], [25, 45, 23, 37], [-8,121,28,18],[-53,-32,39,54],[-52,56,34,62],[148,77,47,49],[92,106,37,43],[147,-85,50,66],[39,-110,76,45],
  ];
  const terrace=makeGround(park,turf);
  dynamic.add(terrace);
  function stage(position, width, depth, turn = 0, color = turquoise) {
    const stand = pedestal(park, position, [width, depth], turn, color, maize);
    stand.name = 'Plinth';
    stand.children[2].material = pasture;
    return stand;
  }
  function exhibit(name, at, size, turn, width, depth, stageColor) {
    const deck = stage(at, width, depth, turn, stageColor);
    shadow(deck, 0, 0, width*.99, depth*.97);
    animal(deck, name, [0,0,0], size, 0);
    deck.name = name;
    return deck;
  }
  function lily(at, size, turn, hue, kind = 0) {
    const height = at[1] + 5.85;
    const radius = size * .39;
    const planter = groupAt(park, at);
    planter.name = 'Planter';
    const shaft = hue % 2 ? turquoise : fern;
    put(planter, column, shaft, [0, -height / 2, 0], [radius * .89, height, radius * .89]);
    if (height > 19) {
      for (const y of [-height + 1.5, -height + 2.5, -4.16]) {
        put(planter, column, maize, [0, y, 0], [radius * .96, .34, radius * .96]);
      }
      const vine = [];
      for (let i = 0; i <= 36; i++) {
        const t = i / 36;
        const a = TAU * (1.6 * t + turn);
        vine.push([radius * .876 * sin(a), 1.85 - height + t * (height - 4), radius * .876 * cos(a)]);
      }
      stroke(planter, vine, .17, moss, 64);
      for (const i of [7, 14, 22, 29]) {
        const frond = put(planter, blade, leafSilks[(i + hue) % 4], vine[i], [size * .68, size * .6, size * .67]);
        frond.rotation.set(-.56, TAU * (1.6 * i / 36 + turn), 0, 'YXZ');
      }
    }
    put(planter, column, turquoise, [0, -.97, 0], [radius * 1.36, 1.78, radius * 1.36]);
    put(planter, column, maize, [0, -.09, 0], [radius * 1.44, .32, radius * 1.44]);
    blossom(planter, [0, 0, 0], size, turn, hue, kind);
    fernFan(planter, [0, 0, 0], size * .86, turn - 1.4, 1);
  }
  function porch(at, size, turn, type) {
    if(type===1){
      const base = stage(at, size * 3, size * 3, turn);
      base.children[2].material = ivory;
    }else at[1]=lawn;
    pavilion(park, at, size, turn, type, decor).name = 'Pavilion';
  }

  // A procession of sheep alongside a much larger, side-on bay horse.
  const flock = stage([-7.75, 16.2, 21.7], 10.6, 4.6, 1.03, fern);
  flock.name = 'Sheep walk';
  for (const [x,z,size,yaw] of [[-3.65,-.29,1.43,1.41],[-1.19,.52,1.04,1.08],[.99,-.49,1.18,1.34],[3.24,.47,1.35,1.56]]) {
    shadow(flock,x,z,size*2.36,size*1.16);
    animal(flock, 'sheep',[x,0,z],size,yaw);
  }
  exhibit('horse', [-18.6, 13.9, 1.2], 10.2, -.86, 10.3, 21.4, fern);
  const promenadeRoof=promenade(park, [21.5, lawn, 10], -PI / 2, 1, decor);
  exhibit('elephant', [-18.6, 13.1, -34.7], 11.52, 1.10, 19.7, 26.2, grape);
  lily([12.7, 14.7, -16.8], 6.6, -.42, 1, 1);
  lily([-7.6, 7.3, -13.4], 3.24, .26, 6);
  lily([-31.2, 9.1, 15.7], 4.6, .86, 2, 1);
  const ponies=carousel(park,-22,lawn,48,1.4,dynamic,animations);
  exhibit('pig', [-15.69, 10.4, 30.8], 4.5, .04, 5.85, 9.62, fern);

  // The crane stays on the roof. Keep the shaft clear of the mid-storey trim.
  const gallery = groupAt(park, [27, -4.7, -39.5], 1, -.68);
  gallery.name = 'High aviary';
  const ash=paint(0xafb8b3),limestone=paint(0xe3e0d4);
  // Nine large courses above reception. Put the belt on a sill, clear of the glass.
  const wallH=50.6-lobbyHeight,belt=lobbyHeight+wallH*4/9;
  const offices=facade(0xbecbd3,0x879dab,9,6,2),face=new T.PlaneGeometry(17.6,wallH);
  for(const s of [-1,1]){
    put(gallery,face,offices,[0,lobbyHeight+wallH/2,s*8.8]).rotation.y=s>0?0:PI;
    put(gallery,face,offices,[s*8.8,lobbyHeight+wallH/2,0]).rotation.y=s*PI/2;
    put(gallery,box,ash,[0,belt,s*8.85],[18.4,.5,.7]);
    put(gallery,box,ash,[s*8.85,belt,0],[.7,.5,17]);
  }
  for(const x of [-8.68,8.68])for(const z of [-8.68,8.68])
    put(gallery,box,limestone,[x,25.5,z],[.82,51,.82]);
  put(gallery,box,ash,[0,50.6,0],[18.4,.5,18.4]);
  put(gallery,box,limestone,[0,51.56,0],[18.7,1.88,18.7]);
  for(const x of [-6.8,6.8])put(gallery,box,ash,[x,53.05,-6.4],[2.24,1.12,3.56]);
  animal(gallery, 'crane', [0, 52.505, 0], 9.75, -.94);
  lily([-.5, 54.5, -58], 8.7, -.02, 1, 2);
  lily([19, 12, -122], 8.85, -.87, 6, 1);
  smallArch(park, [18.5, -4.65, -59], 28, 88.3, 1.78, -.45, turquoise, redStripe);
  const forecourt=clockHouse(park, [38, -4.7, -117], .16, animations, dynamic);
  exhibit('zebra', [45.73, .5, -65], 8.9, 2.14, 10.1, 20, guava);
  promenade(park, [109, lawn, -62], PI, .78, { ...decor, vioStripe: seaStripe, redStripe: vioStripe });
  const farm = exhibit('dairy', [70, -.7, -106.5], 10.82, -1.19, 20.75, 25.2, fern);
  for (const [x,z,size] of [[-8.02,-7,2.14],[-8,-1,2.51],[-8,5.3,2.28]]) {
    shadow(farm,x,z,size,size*2.5);
    animal(farm,'sheep',[x,0,z],size,.16);
  }
  lily([99, 6, -100], 8.3, -.83, 4);
  porch([157.8, -3.7, -106.8], 4.4, -.69, 0);
  lily([126, 23, -52], 7.2, 2.48, 6, 2);

  // Each turn reveals a different part of the tree, with landmarks beyond its canopy.
  const launchers=spiralTree(park, animal, dynamic);
  const savanna=groupAt(park,[164,lawn,-31],1,-.43);
  savanna.name='Savanna';
  shadow(savanna,0,0,16,30);
  const giraffe=animal(savanna,'giraffe',[0,-1-lawn,0],15.71,0);
  // Stretch only the part below the belly, leaving head and neck pivots untouched.
  for(const mesh of giraffe.children)if(mesh.isMesh){
    const attr=mesh.geometry.attributes.position;
    for(let i=0;i<attr.count;i++){
      const y=attr.getY(i);
      if(y<1.15)attr.setY(i,y-(-1-lawn)/15.71*(1-y/1.15));
    }
    attr.needsUpdate=true;
    mesh.geometry.computeVertexNormals();
    mesh.geometry.computeBoundingBox();
  }
  lookout(park);
  lily([169, 8, 10], 9.3, -1.75, 2, 1);
  exhibit('bison', [154, 2.25, 39.1], 8.92, -1.69, 16, 25.2, orchid);
  exhibit('bear', [124, 17.4, 41], 9.9, -2.03, 13.8, 23.8, cornflower);
  // Face the doors down the long axis of the barrel roof. Leave a walkable
  // apron instead of the solid plinth used by the model pavilions.
  // Look down the open lane to Palace Cinema, clear of the gelateria's end wall.
  const danceHall=groupAt(park,[133,lawn,95.7],1,-.469);
  danceHall.name='Pavilion';
  const hallScale=5.25,arch=groupAt(danceHall,[0,0,0],hallScale,PI/2);
  const panel=new T.PlaneGeometry();
  const base=lobbyHeight/hallScale,run=3.14-base,midWall=base+run/2;
  const longWall=facade(0xb7c5cd,0x869caa,2,4,1),endWall=facade(0xb7c5cd,0x869caa,2,3,1);
  put(arch,box,ivory,[0,.002,0],[3,.012,3]).userData.pavement=true;
  for(const s of [-1,1]){
    put(arch,panel,longWall,[0,midWall,s*.861],[2.5,run,1]).rotation.y=s>0?0:PI;
    put(arch,panel,endWall,[s*1.25,midWall,0],[1.72,run,1]).rotation.y=s*PI/2;
    put(arch,box,vioStripe,[0,base-.14,s*1.005],[2.42,.045,.44]).rotation.x=s*.22;
    for(const x of [-1.15,-.31,1.15])put(arch,column,ivory,[x,(base-.18)/2,s*1.166],[.024,base-.18,.024]);
    for(const x of [-1.25,1.25])put(arch,box,ivory,[x,midWall,s*.86],[.029,run,.028]);
  }
  // The dance hall projects out over the side awnings and rear wall.
  const radius=5.46,front=6.58,back=8.94,mid=(front-back)/2;
  put(danceHall,box,maize,[0,16.48,mid],[2*radius+.49,.8,front+back+.52]);
  put(danceHall,box,ivory,[0,15.93,mid],[2*radius+.12,.31,front+back+.14]);
  const vault=new T.CylinderGeometry(radius,radius,front+back,24,1,false,0,PI);
  vault.rotateZ(PI/2).rotateY(PI/2);
  put(danceHall,vault,seaStripe,[0,16.88,mid]);
  const rib=new T.TorusGeometry(radius,.175,5,24,PI);
  for(let i=0;i<=4;i++){
    put(danceHall,rib,ivory,[0,16.88,-back+(front+back)*i/4]);
  }
  const {liftedCows,saucer:tractor}=saucer(park,animal,animations,dynamic,night);
  lily([150, 6, 78], 7.97, -.34, 3, 1);
  for (const [i, pos] of [[150, lawn, -47], [169, lawn, 26], [174, lawn, 50], [52, lawn, -43]].entries()) {
    mushroom(park, pos, i === 0 ? 7.1 : 5.9, caps[i], i * .69).name = 'Toadstool';
  }

  // The return ridge looks down on the wheel and the flower market.
  const greenhouse=orchidHouse(groupAt(park,[94,lawn,56],1,-.56),dynamic,decor.conservatory);
  conservatoryRoof(greenhouse.roof,true);
  exhibit('dairy', [67, 4.1, 77], 12.1, -2.06, 16.2, 28.8, turquoise);
  lily([51, 18.5, 52], 4.32, -.79, 2, 1);
  lily([18, 22, 76], 8.08, 1.84, 4);
  smallArch(park, [25.4, -5.2, 81], 26, 57.2, 1.73, -.55, ultramarine, seaStripe);
  const {wheel:rotor,spin} = wheelGarden(park, [-11, lawn, 144.5], -.09, animations, animal, dynamic);
  dynamic.add(rotor);
  porch([-36.7, -3.6, 98], 4.32, 1.27, 2);
  lily([-34, 4.3, 84], 7.2, 1.32, 6, 1);
  const pen=stage([-8.7, 7.7, 85.7], 12.3, 13, -1.1, persimmon);
  pen.name='Pasture';
  for (const [x,z,s,yaw] of [[-3,-3,2.66,.24],[-1,2.57,3.21,.77],[3.4,-1.1,3.28,-.17]]) {
    shadow(pen,x,z,s*1.75,s*2.23);
    animal(pen,'pig',[x,0,z],s,yaw);
  }
  porch([18.3, -3.8, 44.6], 5.7, -.74, 1);
  desert(park,dynamic,animations);
  for(const [x,z,size] of [[-67,-61,3.14],[-55,-62,2.35],[-50,-69,2.73]]){
    animal(park,'camel',[x,lawn,z],size,-Math.PI/2,'meadow');
  }
  const {bell,mill,skyDeck,globe,pinballTower}=town(park);
  dynamic.add(globe.mesh);
  animations.push(globe.update);
  const towers=[towerLift(skyDeck,dynamic,animations,'skydeck'),towerLift(gallery,dynamic,animations,'hatworks'),
    towerLift(danceHall,dynamic,animations,'disco'),palaceCinema(park,dynamic,animations),
    towerLift(pinballTower,dynamic,animations,'pinball')];
  const paintworks=colourWorks(park,dynamic);
  dynamic.add(mill.rotor);
  dynamic.add(mill.runners);
  animations.push(mill.run);
  dynamic.add(bell.pivot);
  for (const [i, [x, y, z]] of [[-3, 29.5, 10], [17, 42, -27], [127, 30.5, -23], [148, 64, -25], [28, 36, 52]].entries()) {
    const { insect, wings } = butterfly(park, [x, y, z], 1.2 + i * .18, .62 * i);
    insect.name = 'Butterfly';
    dynamic.add(insect);
    animations.push(time => {
      insect.position.set(x + sin(time + i) * 1.18, y + cos(time * 1.33 + i) * .65, z + sin(time * .73 + i) * .9);
      wings[0].rotation.z = -.27 - sin(time * 6 + i) * .57;
      wings[1].rotation.z = -wings[0].rotation.z;
    });
  }
  // A much smaller herd follows the bend below the summit.
  for(const [species,locations] of [
    ['sheep',[[38,-95,2.4],[43,-94,2.1],[48,-92,2.2],[53,-91,1.64],[57,-90,1.88]]],
    ['pig',[[81,-92,1.97],[86,-91,2.15],[91,-92,1.65]]],
    ['zebra',[[154,-19,3.1],[159,-11,2.31]]]
  ]){
    for (const [x,z,size] of locations) {
      const y=groundAt(x,z);
      if (y===null) continue;
      const herd=animal(park,species,[x,y,z],size,1.19+.18*sin(x));
      shadow(herd,0,0,1.3,2.6);
    }
  }
  buildFairground(park,animations);
  buildEntrances(park,animations,dynamic);
  const exhibits=[
    [319,-24,'saurian',10.9],[353,-22,'camel',4.6],[359,-17,'camel',3.3],
    [365,-19,'camel',2.46],[187,-15,'komodo',3],[193,-19,'komodo',2.4],[130,-26,'crocodile',3.7],
    [135,-27,'crocodile',2.79],[304,-15,'crocodile',3.46],
    [467,-29,'komodo',3.56],
    [170,-27,'camel',4.48],[175,-29,'camel',2.67]
  ];
  const exhibitBounds=[];
  let giant;
  for(const [k,u,name,size] of exhibits){
    let p=roadPoint(k*da,u);
    // Give the long tail a strip of lawn away from the tunnel and the avenue.
    if(name==='saurian')p=[128,lawn,178];
    else if(k===304||k===467||nearRoad(p[0],p[2],size*1.62)){
      const clearings={170:[-16,166.4],175:[-26,166.8],467:[185,-91],193:[-64,116],
        187:[-44,116],304:[-58,-67],353:[-5,-150],359:[10,-151],365:[23,-153]};
      const q=clearings[k];
      if(q)p=[q[0],groundAt(q[0],q[1]),q[1]];
    }
    if(groundAt(p[0],p[2])===null)continue;
    const body=animal(park,name,p,size,name==='saurian'?-1.34:k===170?-1.49:PI*.5-k*da+1.12*sin(k), 'watch');
    if(name==='saurian'){giant=body;dynamic.add(giant);}
    // Reserve the full animal, including the tip of the tail, before adding its shadow.
    else exhibitBounds.push(new T.Box3().setFromObject(body,true));
    shadow(body,0,0,1.18,name==='crocodile'||name==='komodo'?3.65:2.03);
  }
  // Broad leafy borders unify the platforms. Reserve empty space for each building, animal and rail.
  park.updateMatrixWorld(true);
  const reserved = park.children.filter(node => node.name !== 'Garden terrace')
    .map(node => new T.Box3().setFromObject(node));
  // Leave the entire jumping circuits open, even between animation frames.
  // Keep the southern herd west of the giant's entire oval patrol.
  const kangarooRuns=[[94,70,177],[321,-65,-49],[22,223,-19]];
  const clearings=[ponies.approach,forecourt,greenhouse.approach,paintworks.approach,...towers.map(t=>t.approach)];
  for(const [,x,z] of kangarooRuns){
    // Reserve the full circuit for both herd placement and future walks.
    // The outer lane reaches 8.28 units before allowing for heads and tails.
    const size=11;
    clearings.push({x,z,size});
    reserved.push(new T.Box3().setFromCenterAndSize(vec(x,lawn+1,z),vec(2*size,8,2*size)));
  }
  reserved.push(new T.Box3(vec(7,lawn,145),vec(38,lawn+8,154)));
  // Wildlife uses the same exclusion discs when choosing new walks.
  const planted = clearings.slice();
  const ground = new T.Vector3();
  for (const [index, [cx, cz, width, depth]] of plots.entries()) {
    for (let i = 0; i < 24; i++) {
      const angle = i * 2.39996 + index * 1.9;
      const reach = i % 3 === 0 ? .51 : .82;
      const x = cx + cos(angle) * width * reach;
      const z = cz + sin(angle) * depth * reach;
      const size = 3.3 + 4.9 * (.5 + .5 * cos(index + i * 7.41));
      if(nearRoad(x,z,size)||groundAt(x,z)===null||margin(x,z,true)<size||margin(x,z,false)>-53-size)continue;
      const y = lawn-.18;
      if (supports.some(p=>Math.hypot(p.x-x,p.z-z)<size+.8)) continue;
      ground.set(x, y + size * .4, z);
      if (reserved.some(box => box.distanceToPoint(ground) < size * 1.04)) continue;
      if (planted.some(bed => Math.hypot(bed.x - x, bed.z - z) < (size + bed.size) * .93)) continue;
      if (clearanceAt(x, y + size * .7, z) < size + 7.5) continue;
      const fronds = fernFan(park, [x, y, z], size, angle, i % 4);
      fronds.name = 'Leaf bed';
      fronds.userData.softRadius = size;
      planted.push({ x, z, size });
    }
  }
  // Small stands of trees, anchored to the highest patch of turf at each site.
  const berries=[];
  for(const [cx,cz,rows,bearing] of [[49,-93.3,3,.14],[72,-91,4,-.02],[81,-72,3,.05],
    [150,-46,4,.55],[160,19,4,.79],[21,-50,4,.26],[94,86,5,1.04],
    [36,77,6,.74],[-27,72,5,.91],[-31,0,4,1.7],[13,-19,5,.44]]){
    for (let i=0;i<rows;i++) {
      const x=cx+5*i*cos(bearing), z=cz+5*i*sin(bearing);
      const y=groundAt(x,z);
      if(y===null) continue;
      ground.set(x,y+2.1,z);
      if(nearRoad(x,z,2.8)||supports.some(p=>Math.hypot(p.x-x,p.z-z)<2.85) ||
        reserved.some(b=>b.distanceToPoint(ground)<2.32) ||
        planted.some(b=>Math.hypot(b.x-x,b.z-z)<b.size+2.15) ||
        clearanceAt(x,y+3.2,z)<8.5) continue;
      const tree=groupAt(park,[x,y-.06,z]);
      tree.name='Orchard';
      const r=1.38+.47*cos(x+i);
      orchard(tree,r*.91,cx+cz+1.73*i,berries);
      shadow(tree,0,0,1.02*r,1.23*r);
      planted.push({x,z,size:r});
    }
  }
  plantGarden(park,reserved,planted,supports);
  const tower=waterfront(park,exhibitBounds);
  const pedestrian=streetWalker(park,shadow);
  dynamic.add(pedestrian.g);
  dynamic.add(tower.rotor);
  animations.push(tower.run);
  for(const [k,x,z] of kangarooRuns){
    for(let j=0;j<3;j++){
      const radius=(k===94?5.9:6.9)+j*.69;
      const size=j===2?1.37:1.91;
      const roo=animal(park,'kangaroo',[x,lawn,z],size,0,'bounding');
      roo.traverse(n=>n.userData.airborne=true);
      dynamic.add(roo);
      const foot=groupAt(park,[x,lawn,z]);
      dynamic.add(foot);shadow(foot,0,0,1.3,2.88);
      animations.push(kangarooRun(roo,foot,groundAt,k,radius,j));
    }
  }
  pastureGroups(park,animal,groundAt,supports,clearings);
  const leopard=animal(promenadeRoof,'leopard',[-2.62,43.28,-.75],7.38,-1.39);
  shadow(leopard,0,0,.99,1.85);
  const traffic=buildTraffic(scene,avenues(park,night));
  for(const obj of park.children)if(obj.userData.animal){
    const circuit=obj.userData.circuit;
    if(circuit){
      const {x,z,r}=circuit;
      reserved.push(new T.Box3().setFromCenterAndSize(vec(x,lawn+1,z),vec(2*r+3,6,2*r+3)));
    }else reserved.push(new T.Box3().setFromObject(obj).expandByScalar(.62));
  }
  const fauna=wildlife(park,dynamic,shadow,liftedCows,planted,groundAt);
  const paceGiant=giantSteps(park,giant,pedestrian);
  // Rotate each soft plant at the root. A new pass starts a damped
  // oscillation, which continues for a moment after the visitor leaves.
  const flexible=[];
  for(const g of park.children)if(g.userData.softRadius){
    dynamic.add(g);
    flexible.push({g,age:2,inside:false,tilt:g.rotation.z,yaw:g.rotation.y});
  }
  const terrain=mapPark(park,groundAt,supports,shells,traffic,dynamic,tractor);
  buildCityRoads(park,scene);
  animations.push(trafficMarshal(park,dynamic,shadow));
  terrain.addresses=buildings(park);
  terrain.doors=doorways(terrain.addresses);
  terrain.mapTrees=park.children.filter(g=>['Orchard','Coast pine','Canopy tree'].includes(g.name))
    .map(g=>[g.position.x,g.position.z]);
  terrain.towers=towers;
  terrain.paintworks=paintworks;
  terrain.greenhouse=greenhouse;
  terrain.saucer=tractor;
  terrain.launchers=launchers;
  terrain.bell=bell;
  terrain.generatorDeck=mill.deck;
  terrain.controlDeck=tower.deck;
  terrain.pedestrian=pedestrian;
  terrain.carousel=ponies;
  fauna.bind(terrain);
  terrain.arrivalBlocked=lane=>kangarooRuns.some(([,x,z])=>lane.near(x,z,11))||
    lane.intersects(22.5,149.5,15.5,4.5);
  // Keep small indoor goods out of the far-view draw batches. Their
  // collision shapes stay in the park even when the camera is outside.
  const interiors=[];
  park.traverse(n=>{
    if(n.userData.movingDoor)dynamic.add(n);
    if(n.userData.interior){
      dynamic.add(n);
      if(n.parent.name!=='Shop')interiors.push({mesh:n,origin:n.getWorldPosition(new T.Vector3())});
    }
  });
  mergeStaticScenery(terrace);
  mergeStaticScenery(park, dynamic);
  // Map the solid world first. Number plates and the clear centre panes
  // should never become obstacles, perches or targets for the chase camera.
  const updateWindows=streetWindows(park);
  const updateLobbies=slidingDoors(park,terrain.doors.entrances);
  hangSigns(park,terrain.addresses);
  orchardSpheres(park,berries);
  // These low flowers are scenery only, outside the collision map.
  const scatter=dandelions(park,terrain.spawn,reserved,planted,supports,night);
  return {terrain,traffic,spin,animateParade(time,dt,visitor,distance,passenger,step,car,cat,mode,walkingBird=null){
    bell.update(dt);
    const pedestrianGuest=cat||walkingBird;
    greenhouse.update(visitor,pedestrianGuest,mode,dt,step);
    for(const {mesh,origin} of interiors)mesh.visible=mode!=='toy'&&origin.distanceToSquared(visitor)<65*65;
    paintworks.update(time,dt,visitor,mode==='drive'?car:pedestrianGuest,mode);
    updateWindows(visitor,mode,step);
    updateLobbies(pedestrianGuest,step);
    const walker=mode==='cat'?cat:mode==='drive'?car:null;
    scatter(walker,mode==='drive',dt>0);
    for(const plant of flexible){
      const {g}=plant,p=g.position;
      const r=g.userData.softRadius*.74+(mode==='cat'?.45:1.17);
      const inside=walker&&Math.abs(walker.y-p.y)<3.3&&(walker.x-p.x)**2+(walker.z-p.z)**2<r*r;
      if(inside&&!plant.inside)plant.age=0;
      plant.inside=inside;
      if(plant.age<1.42){
        plant.age=dt?plant.age+dt:1.42;
        const t=plant.age;
        const swing=t>=1.42?0:Math.exp(-2.84*t)*Math.sin(t*17);
        // Broad leaves sweep sideways around the root to keep the tips
        // above the grass. Taller stems flex about their planted base.
        if(g.name==='Leaf bed')g.rotation.y=plant.yaw+.43*swing;
        else g.rotation.z=plant.tilt+.46*swing;
      }
    }
    pedestrian.walk(time,dt,mode==='drive'?car:null,cat,mode==='fly'?visitor:null);
    fauna.update(time,dt,step,car,cat,mode==='fly'?visitor:null);
    terrain.footfall=paceGiant(dt,mode,visitor,car,cat,walkingBird);
    for (const animate of animations) animate(time,dt,visitor,distance,passenger,cat,pedestrianGuest,mode,step);
    fauna.syncLift();
  }};
}
