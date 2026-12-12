import { CatmullRomCurve3, MathUtils, Vector3 } from '../vendor/three.module.min.js';

const control = [
  [0, 16, 48], [0, 16, 24], [0, 20, -1], [3, 38, -28],
  [17, 74, -57], [41, 88, -83], [64, 61, -106], [83, 17, -125],
  [96, 5, -130], [109, 4, -130],
];
const firstLoopIndex = control.length - 1;
const loopPoints = 32;
const loopHeights = [53, 57, 52, 57, 51];
const laneAdvance = 39;
const sideAdvance = 6.6;
for (const [loop, height] of loopHeights.entries()) {
  for (let step = 1; step <= loopPoints; step++) {
    const progress = step / loopPoints;
    const theta = progress * Math.PI * 2;
    const offset = loop + progress;
    control.push([
      109 + offset * laneAdvance + 24 * Math.sin(theta) - 1.65 * Math.sin(2 * theta),
      4 + height * (1 - Math.cos(theta)) / 2,
      -130 + offset * sideAdvance + .8 * Math.sin(theta),
    ]);
  }
}
const exitLoopIndex = control.length - 1;
control.push(
  [322, 4, -94], [347, 12, -85], [368, 31, -64], [366, 61, -28],
  [338, 69, 15], [301, 49, 45], [259, 23, 61], [222, 9, 72],
  [192, 7, 83], [170, 22, 105], [143, 46, 132], [98, 66, 155],
  [54, 54, 154], [17, 33, 139], [-7, 20, 119], [-13, 16, 101],
  [-11, 16, 82], [-3, 16, 67],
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

export const zones = [
  { name: 'Cloud Nine Station', start: 0 },
  { name: 'The Conservatory Lift', start: distanceAtControl(1.5) },
  { name: 'The Big Drop', start: distanceAtControl(5) },
  ...loopHeights.map((_, index) => ({
    name: `Loop ${index + 1} of ${loopHeights.length}`,
    start: distanceAtControl(firstLoopIndex + index * loopPoints),
    inversion: true,
  })),
  { name: 'Polka-Dot Tunnel', start: distanceAtControl(exitLoopIndex + .6), end: distanceAtControl(exitLoopIndex + 3.43) },
  { name: 'The Rooftop Parade', start: distanceAtControl(exitLoopIndex + 3.43) },
  { name: 'Lantern Grotto', start: distanceAtControl(exitLoopIndex + 7.57), end: distanceAtControl(exitLoopIndex + 10.15) },
  { name: 'The Floating Gardens', start: distanceAtControl(exitLoopIndex + 10.15) },
  { name: 'Cloud Nine Station', start: distanceAtControl(control.length - 3.6) },
];
export const tunnels = zones.filter(zone => zone.end);
export const loopRun = {
  start: distanceAtControl(firstLoopIndex),
  end: distanceAtControl(exitLoopIndex),
};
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
  const stationBank = MathUtils.smoothstep(Math.min(wrapDistance(distance), trackLength - wrapDistance(distance)), 12, 42);
  frame.bank = MathUtils.clamp(turn.y * 1.3, -.47, .47) * stationBank * (1 - loopFrame);
  frame.inversion = loopFrame;
  frame.right.applyAxisAngle(frame.forward, frame.bank);
  frame.up.applyAxisAngle(frame.forward, frame.bank);
  return frame;
}

const routeSamples = Array.from({ length: 384 }, (_, index) => pointAt(trackLength * index / 384));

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
