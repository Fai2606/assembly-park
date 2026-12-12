import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const width = 512;
const height = 288;
const size = 72;
const atlasWidth = width * 2;
const atlasHeight = height * 2;
const pixels = Buffer.alloc((atlasWidth * 4 + 1) * atlasHeight);
const clamp = (value, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, value));
const lerp = (a, b, t) => a + (b - a) * t;
const fade = t => t * t * (3 - 2 * t);

function hash(x, y, z, seed) {
  let state = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2246822519) ^ seed;
  state = Math.imul(state ^ (state >>> 13), 1274126177);
  return ((state ^ (state >>> 16)) >>> 0) / 4294967295;
}

function noise(x, y, z, seed) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const dx = fade(x - ix), dy = fade(y - iy), dz = fade(z - iz);
  const row = (j, k) => lerp(hash(ix, j, k, seed), hash(ix + 1, j, k, seed), dx);
  return lerp(lerp(row(iy, iz), row(iy + 1, iz), dy), lerp(row(iy, iz + 1), row(iy + 1, iz + 1), dy), dz);
}

function volume(seed) {
  const fields = [];
  for (let i = 0; i < 9; i++) {
    const position = (i / 8 - .5) * 1.36;
    const spread = 1 - Math.abs(position) * .55;
    fields.push([
      position + (hash(i, 1, 5, seed) - .5) * .16,
      -.09 + (hash(i, 7, 2, seed) - .5) * .44 * spread,
      (hash(i, 9, 7, seed) - .5) * .37,
      (.22 + hash(i, 2, 9, seed) * .25) * spread,
      (.27 + hash(i, 4, 4, seed) * .55) * spread,
      (.35 + hash(i, 3, 7, seed) * .29) * spread,
    ]);
  }
  const grid = new Float32Array(size ** 3);
  for (let k = 0; k < size; k++) for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const x = (i / (size - 1) - .5) * 2.42;
    const y = (j / (size - 1) - .5) * 1.96;
    const z = (k / (size - 1) - .5) * 2.25;
    let shape = -1;
    for (const [cx, cy, cz, rx, ry, rz] of fields) {
      const distance = 1 - Math.hypot((x - cx) / rx, (y - cy) / ry, (z - cz) / rz);
      const blend = Math.max(.38 - Math.abs(shape - distance), 0) / .38;
      shape = Math.max(shape, distance) + blend * blend * .095;
    }
    if (shape < -.4) continue;
    let detail = 0;
    for (const [frequency, amplitude] of [[3.1, .43], [6.5, .27], [14, .16], [28, .088], [51, .044]]) {
      detail += (noise(x * frequency + 2.1, y * frequency, z * frequency, seed) - .53) * amplitude;
    }
    grid[(k * size + j) * size + i] = fade(clamp((shape + detail - .025) / .52));
  }
  return grid;
}

function sample(grid, x, y, z) {
  if (x < 0 || x >= size - 1 || y < 0 || y >= size - 1 || z < 0 || z >= size - 1) return 0;
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
  const base = (k * size + j) * size + i;
  const slice = kOffset => {
    const offset = base + kOffset;
    return lerp(lerp(grid[offset], grid[offset + 1], x - i), lerp(grid[offset + size], grid[offset + size + 1], x - i), y - j);
  };
  return lerp(slice(0), slice(size * size), z - k);
}

function bake(index, seed) {
  const grid = volume(seed);
  const light = new Float32Array(grid.length);
  for (let k = 0; k < size; k++) for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const point = (k * size + j) * size + i;
    if (!grid[point]) continue;
    let depth = 0;
    for (let step = 1; step <= 12; step++) {
      depth += sample(grid, i - step * 1.39, j + step * 2.25, k + step * 1.05);
    }
    const bounce = .13 * (j / (size - 1));
    light[point] = .24 + bounce + .66 * Math.exp(-depth * .40);
  }
  for (let py = 0; py < height; py++) for (let px = 0; px < width; px++) {
    const x = px / (width - 1) * (size - 1);
    const y = (1 - py / (height - 1)) * (size - 1);
    let opacity = 0;
    let brightness = 0;
    for (let z = size - 2.01; z > 0 && opacity < .998; z -= 1.1) {
      const density = sample(grid, x, y, z);
      if (density < .002) continue;
      const alpha = (1 - Math.exp(-density * .31)) * (1 - opacity);
      opacity += alpha;
      brightness += alpha * sample(light, x, y, z);
    }
    if (opacity < .002) continue;
    const illumination = Math.min(1, (brightness / opacity) ** .84 * 1.075);
    const edge = fade(clamp(Math.min(px, py, width - px - 1, height - py - 1) / 13));
    const pixel = ((index >> 1) * height + py) * (atlasWidth * 4 + 1) + 1 + ((index % 2) * width + px) * 4;
    pixels[pixel] = Math.round(lerp(112, 255, illumination));
    pixels[pixel + 1] = Math.round(lerp(139, 245, illumination));
    pixels[pixel + 2] = Math.round(lerp(166, 222, illumination));
    pixels[pixel + 3] = Math.round(opacity * edge * 255);
  }
}

function chunk(type, data) {
  const header = Buffer.alloc(8);
  const checksum = Buffer.alloc(4);
  header.writeUInt32BE(data.length);
  header.write(type, 4);
  let crc = 0xffffffff;
  for (const byte of Buffer.concat([header.subarray(4), data])) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  checksum.writeUInt32BE((crc ^ 0xffffffff) >>> 0);
  return Buffer.concat([header, data, checksum]);
}

[191, 2269, 17503, 96841].forEach((seed, index) => bake(index, seed));
const format = Buffer.alloc(13);
format.writeUInt32BE(atlasWidth);
format.writeUInt32BE(atlasHeight, 4);
format.set([8, 6, 0, 0, 0], 8);
writeFileSync(new URL('../assets/cloud-atlas.png', import.meta.url), Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk('IHDR', format), chunk('IDAT', deflateSync(pixels, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
]));
