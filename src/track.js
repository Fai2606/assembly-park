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
  [104, 7, -76], [109, 22, -69], [107, 44, -55],
  [105.5, 60, -42], [109.2, 68.3, -36.5], [111.9, 69.8, -34.9],
);

const spiral = {
  x: 105, z: -12, top: 70, bottom: 15, turns: 2.5, innerRadius: 23.5, outerRadius: 30.5,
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
  [81, 12, 11], [69, 7, 9], [57, 8, 13], [46, 16, 26],
  [40, 28, 46], [34, 36, 66], [24, 39, 83], [6, 32, 96],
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
export const zones = [
  { name: 'Cloud Nine Station', start: 0 },
  { name: 'The Conservatory Lift', start: distanceAtControl(1.5) },
  { name: 'The Big Drop', start: distanceAtControl(5) },
  { name: 'The Vertical Loop', start: loopRun.start, inversion: true },
  { name: 'Polka-Dot Tunnel', start: loopRun.end, end: distanceAtControl(exitLoopIndex + 3.6) },
  { name: 'The Treetop Approach', start: distanceAtControl(exitLoopIndex + 3.6) },
  { name: 'The Great Tree Spiral', start: treeSpiral.start, spiral: true },
  { name: 'The Rooftop Parade', start: treeSpiral.end },
  { name: 'Lantern Grotto', start: distanceAtControl(spiralEndIndex + 2.4), end: distanceAtControl(spiralEndIndex + 4.6) },
  { name: 'The Parade Avenue', start: distanceAtControl(spiralEndIndex + 4.6) },
  { name: 'Cloud Nine Station', start: distanceAtControl(control.length - 3.6) },
];
export const tunnels = zones.filter(zone => zone.end);
export const pointAt = (distance, target) => curve.getPointAt(wrapDistance(distance) / trackLength, target);
export const tangentAt = (distance, target) => curve.getTangentAt(wrapDistance(distance) / trackLength, target);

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
    context.lineWidth = 4;
    context.strokeStyle = '#84a5a5';
    context.stroke(routePath);
    context.fillStyle = '#d4dccc';
    context.fillRect(xOf(station) - 3, yOf(station) - 3, 6, 6);
    pointAt(distance, position);
    context.beginPath();
    context.arc(xOf(position), yOf(position), 5, 0, Math.PI * 2);
    context.fillStyle = '#ef975d';
    context.fill();
    context.lineWidth = 2;
    context.strokeStyle = '#281e18';
    context.stroke();
  };
}
