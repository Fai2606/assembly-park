import { CatmullRomCurve3, MathUtils, Vector3 } from '../vendor/three.module.min.js';

const control = [
  [0, 16, 48], [0, 16, 24], [0, 20, -1], [3, 38, -28],
  [13, 62, -53], [25, 73, -74], [36, 62, -83], [44, 32, -87],
  [51, 10, -87.5], [57, 5, -87.5], [63, 4.8, -87],
];
const firstLoopIndex = control.length - 1;
const loopPointCount = 40;
for (let step = 1; step <= loopPointCount; step++) {
  const progress = step / loopPointCount;
  const theta = progress * Math.PI * 2;
  control.push([
    63 + 31 * progress + 23 * Math.sin(theta) - 1.6 * Math.sin(2 * theta),
    4.8 + 50 * (1 - Math.cos(theta)) / 2,
    -87 + 9 * progress + .85 * Math.sin(theta),
  ]);
}
const exitLoopIndex = control.length - 1;

control.push(
  [103,5.8,-76.7], [116,8.2,-76.2], [126,4.8,-78],
  [136, 7, -76], [141, 22, -69], [139, 44, -55],
  [137.5, 60, -42], [141.2, 68.3, -36.5], [143.9, 69.8, -34.9],
);

const spiral = {
  x: 137, z: -12, top: 70, bottom: 15, turns: 2.5, innerRadius: 23.5, outerRadius: 30.5,
};
const spiralStartIndex = control.length;
const spiralPointCount = 84;
for (let step = 0; step <= spiralPointCount; step++) {
  const progress = step / spiralPointCount;
  const angle = -1.12 + spiral.turns * Math.PI * 2 * progress;
  const radius = MathUtils.lerp(spiral.innerRadius, spiral.outerRadius, progress);
  control.push([
    spiral.x + Math.cos(angle) * radius,
    MathUtils.lerp(spiral.top, spiral.bottom, progress),
    spiral.z + Math.sin(angle) * radius,
  ]);
}
const spiralEndIndex = control.length - 1;

control.push(
  // Both portals lie in the lake. The left bend continues under the lawn.
  [109,11,12], [94,1,10], [82,-11,10], [65,-21,10],
  [40,-26,1], [17,-23,1], [-4,-29,15], [-4,-42,40],
  [17,-51,56], [45,-48,53], [69,-35,36], [75,-20,23],
  [70,-8,20], [59,7,24], [47,19.5,32],
  [40, 36.6, 46], [34, 47.4, 66], [24, 49.2, 83], [6, 36, 96],
  [-8, 24, 99], [-17, 19, 97], [-23, 16.3, 90], [-24, 16, 82],
  [-19, 16, 76], [-10, 16, 73], [-3.3, 16, 69],
  [0, 16, 64], [0, 16, 58],
);

export const curve = new CatmullRomCurve3(control.map(values => new Vector3(...values)), true);
curve.arcLengthDivisions = 12288;
const lengths = curve.getLengths();
export const trackLength = lengths.at(-1);
export const wrapDistance = distance => MathUtils.euclideanModulo(distance, trackLength);

export function distanceAtControl(index) {
  const fraction = index / control.length * curve.arcLengthDivisions;
  const lower = Math.floor(fraction);
  return MathUtils.lerp(lengths[lower], lengths[lower + 1], fraction - lower);
}

export const loopRun = {
  start: distanceAtControl(firstLoopIndex),
  end: distanceAtControl(exitLoopIndex),
};
export const treeSpiral = {
  ...spiral, start: distanceAtControl(spiralStartIndex), end: distanceAtControl(spiralEndIndex),
};
export const lake = {
  x: 72, z: 6, rx: 41.5, rz: 36, level: -9.4, floor: -63.4,
  approach: treeSpiral.end - 6,
  dive: distanceAtControl(spiralEndIndex + 3),
  bear: distanceAtControl(spiralEndIndex + 6.4),
  surface: distanceAtControl(spiralEndIndex + 13),
};
export const jump = {start: treeSpiral.start + 89, end: treeSpiral.start + 123};
export const zones = [
  { name: 'Cloud Nine Station', start: 0 },
  { name: 'The Conservatory Lift', start: distanceAtControl(1.5) },
  { name: 'The Big Drop', start: distanceAtControl(5) },
  { name: 'The Vertical Loop', start: loopRun.start, inversion: true },
  { name: 'Tidal Tunnel', start: distanceAtControl(exitLoopIndex + 3), end: distanceAtControl(exitLoopIndex + 6.6) },
  { name: 'The Treetop Approach', start: distanceAtControl(exitLoopIndex + 6.6) },
  { name: 'The Great Tree Spiral', start: treeSpiral.start, spiral: true },
  { name: 'Sky Jump', start: jump.start - 12 },
  { name: 'The Great Tree Spiral', start: jump.end + 6, spiral: true },
  { name: 'Loch Ness', start: lake.approach },
  { name: 'Polar Lagoon', start: lake.dive },
  { name: 'Lakeside Rise', start: lake.surface },
  { name: 'Lantern Grotto', start: distanceAtControl(spiralEndIndex + 13.92), end: distanceAtControl(spiralEndIndex + 18.34) },
  { name: 'The Parade Avenue', start: distanceAtControl(spiralEndIndex + 18.34) },
  { name: 'Cloud Nine Station', start: distanceAtControl(control.length - 3.6) },
];
export const tunnels = zones.filter(zone => zone.end);
const railPoint = (distance, target) => curve.getPointAt(wrapDistance(distance) / trackLength, target);
const railDirection = (distance, target) => curve.getTangentAt(wrapDistance(distance) / trackLength, target);

// The two launch ramps match the position and slope of both the helix
// and a ballistic arc. Horizontal velocity is constant across the gap.
const run = 22, span = jump.end - jump.start;
const start = railPoint(jump.start), finish = railPoint(jump.end);
const rise = 5.6;
const rampIn = jump.start - run, rampOut = jump.end + run;
const approach = railPoint(rampIn), departure = railPoint(rampOut);
const into = railDirection(rampIn), out = railDirection(rampOut);
const launch = finish.clone().sub(start).divideScalar(span);
const landing = launch.clone();
launch.y += 4 * rise / span;
landing.y -= 4 * rise / span;
function ramp(p, a, b, va, vb, t) {
  const t2 = t*t, s = 1-t;
  return p.copy(a).lerp(b,t2*(3-2*t))
    .addScaledVector(va,run*t*s*s).addScaledVector(vb,-run*t2*s);
}
export function pointAt(distance, p = new Vector3()) {
  const d = wrapDistance(distance);
  if (d < rampIn || d > rampOut) return railPoint(d,p);
  if (d < jump.start) return ramp(p,approach,start,into,launch,(d-rampIn)/run);
  if (d > jump.end) return ramp(p,finish,departure,landing,out,(d-jump.end)/run);
  const t = (d-jump.start)/span;
  p.copy(start).lerp(finish,t);
  p.y += 4*rise*t*(1-t);
  return p;
}
const before = new Vector3();
export function tangentAt(distance, target = new Vector3()) {
  const d = wrapDistance(distance);
  if (d < rampIn || d > rampOut) return railDirection(d,target);
  return pointAt(d+.02,target).sub(pointAt(d-.02,before)).normalize();
}

const up = new Vector3(0, 1, 0);
const loopSide = new Vector3(0, 0, 1);
const previous = new Vector3();
const next = new Vector3();
const turn = new Vector3();

export function frameAt(distance, frame = {}) {
  frame.point = pointAt(distance, frame.point);
  frame.forward = tangentAt(distance, frame.forward);
  frame.right ??= new Vector3();
  frame.up ??= new Vector3();
  const along = wrapDistance(distance);
  const loopFrame = MathUtils.smoothstep(along, loopRun.start - 11, loopRun.start - 2)
    * (1 - MathUtils.smoothstep(along, loopRun.end + 2, loopRun.end + 10));
  if (loopFrame === 1) frame.right.copy(loopSide);
  else frame.right.crossVectors(frame.forward, up).normalize().lerp(loopSide, loopFrame);
  frame.right.addScaledVector(frame.forward, -frame.right.dot(frame.forward)).normalize();
  frame.up.crossVectors(frame.right, frame.forward).normalize();

  tangentAt(distance - 6, previous);
  tangentAt(distance + 6, next);
  turn.crossVectors(previous, next);
  const stationBank = MathUtils.smoothstep(Math.min(along, trackLength - along), 12, 42);
  frame.bank = MathUtils.clamp(-turn.y * 1.3, -.47, .47) * stationBank * (1 - loopFrame);
  frame.inversion = loopFrame;
  frame.right.applyAxisAngle(frame.forward, frame.bank);
  frame.up.applyAxisAngle(frame.forward, frame.bank);
  return frame;
}

const routeSamples = Array.from({ length: 768 }, (_, index) => pointAt(trackLength * index / 768));

export function clearanceAt(x, y, z) {
  let minimum = Infinity;
  for (const point of routeSamples) {
    minimum = Math.min(minimum, (point.x - x) ** 2 + (point.y - y) ** 2 + (point.z - z) ** 2);
  }
  return Math.sqrt(minimum);
}

export function zoneAt(distance) {
  const position = wrapDistance(distance);
  return zones.findLast(zone => zone.start <= position);
}

export function buildMap(canvas) {
  const context = canvas.getContext('2d');
  const width = 148;
  const height = 96;
  canvas.width = width;
  canvas.height = height;
  const xs = routeSamples.map(point => point.x);
  const zs = routeSamples.map(point => point.z);
  const centerX = (Math.max(...xs) + Math.min(...xs)) / 2;
  const centerZ = (Math.max(...zs) + Math.min(...zs)) / 2;
  const scale = Math.min((width - 22) / (Math.max(...zs) - Math.min(...zs)), (height - 17) / (Math.max(...xs) - Math.min(...xs)));
  const xOf = point => width / 2 + (point.z - centerZ) * scale;
  const yOf = point => height / 2 - (point.x - centerX) * scale;
  const routePath = new Path2D();
  routeSamples.forEach((point, index) => {
    if (index === 0) routePath.moveTo(xOf(point), yOf(point));
    else routePath.lineTo(xOf(point), yOf(point));
  });
  routePath.closePath();
  const position = new Vector3();
  const station = pointAt(0);

  return distance => {
    context.clearRect(0, 0, width, height);
    context.lineJoin = 'round';
    context.lineWidth = 5;
    context.strokeStyle = '#74ddb6';
    context.stroke(routePath);
    context.fillStyle = '#d4dccc';
    context.fillRect(xOf(station) - 3, yOf(station) - 3, 6, 6);
    pointAt(distance, position);
    context.beginPath();
    context.arc(xOf(position), yOf(position), 7, 0, Math.PI * 2);
    context.fillStyle = '#ffd52e';
    context.fill();
    context.lineWidth = 2;
    context.strokeStyle = '#281e18';
    context.stroke();
  };
}
