import { CatmullRomCurve3, MathUtils, Vector3 } from '../vendor/three.module.min.js';

const control = [
  [0, 16, 48], [0, 16, 24], [0, 20, -1], [3, 38, -28],
  [17, 70, -57], [41, 78, -83], [66, 50, -101], [91, 10, -115],
  [123, 1, -130], [156, 18, -121], [184, 41, -98], [182, 59, -65],
  [161, 51, -35], [145, 30, -9], [161, 11, 18], [168, 3, 46],
  [149, 18, 73], [118, 45, 93], [78, 63, 117], [36, 49, 135],
  [3, 30, 126], [-18, 18, 105], [-14, 16, 83], [-3, 16, 68],
];

export const curve = new CatmullRomCurve3(control.map(values => new Vector3(...values)), true);
curve.arcLengthDivisions = 3072;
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
  { name: 'Sugarspire Lift', start: distanceAtControl(1) },
  { name: 'The Big Drop', start: distanceAtControl(5) },
  { name: 'Prism Tunnel', start: distanceAtControl(7.18), end: distanceAtControl(9.56) },
  { name: 'Jelly Gardens', start: distanceAtControl(9.56) },
  { name: 'Afterglow Tunnel', start: distanceAtControl(13.72), end: distanceAtControl(16.2) },
  { name: 'Cloudbank Curve', start: distanceAtControl(16.2) },
  { name: 'Cloud Nine Station', start: distanceAtControl(22.35) },
];
export const tunnels = zones.filter(zone => zone.end);
export const pointAt = (distance, target) => curve.getPointAt(wrapDistance(distance) / trackLength, target);
export const tangentAt = (distance, target) => curve.getTangentAt(wrapDistance(distance) / trackLength, target);

const up = new Vector3(0, 1, 0);
const previous = new Vector3();
const next = new Vector3();
const turn = new Vector3();

export function frameAt(distance, frame = {}) {
  frame.point = pointAt(distance, frame.point);
  frame.forward = tangentAt(distance, frame.forward);
  frame.right ??= new Vector3();
  frame.up ??= new Vector3();
  frame.right.crossVectors(frame.forward, up).normalize();
  frame.up.crossVectors(frame.right, frame.forward).normalize();

  tangentAt(distance - 6, previous);
  tangentAt(distance + 6, next);
  turn.crossVectors(previous, next);
  const stationBank = MathUtils.smoothstep(Math.min(wrapDistance(distance), trackLength - wrapDistance(distance)), 12, 42);
  frame.bank = MathUtils.clamp(turn.y * 1.3, -.47, .47) * stationBank;
  frame.right.applyAxisAngle(frame.forward, frame.bank);
  frame.up.applyAxisAngle(frame.forward, frame.bank);
  return frame;
}

const routeSamples = Array.from({ length: 192 }, (_, index) => pointAt(trackLength * index / 192));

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
    context.strokeStyle = '#ad8fb6';
    context.stroke(routePath);
    context.fillStyle = '#593162';
    context.fillRect(xOf(station) - 3, yOf(station) - 3, 6, 6);
    pointAt(distance, position);
    context.beginPath();
    context.arc(xOf(position), yOf(position), 5, 0, Math.PI * 2);
    context.fillStyle = '#e72a83';
    context.fill();
    context.lineWidth = 2;
    context.strokeStyle = '#fff9f1';
    context.stroke();
  };
}
