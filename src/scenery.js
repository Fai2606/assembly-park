import * as T from '../vendor/three.module.min.js';

// Sun-faded enamel. Share the tramway blues and warm cream across the set.
const stripes = [
  ['#557998', '#f4e6c9', '#d67558', '#e9b563'],
  ['#6478a1', '#f5e5c8', '#ce7872', '#887896'],
  ['#458e88', '#edf0cd', '#97b262', '#5a8eab'],
  ['#dc7661', '#e8b864', '#f7eacb', '#a25f72'],
];

function textureOf(canvas) {
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function stripePaint(palette, index) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const context = canvas.getContext('2d');
  const { width, height } = canvas;
  const bands = index % 2 ? [0, .18, .29, .42, .58, .71, .82, 1]
    : [0, .13, .27, .31, .48, .52, .69, .73, .87, 1];
  for (let i = 0; i < bands.length - 1; i++) {
    const y = bands[i] * height;
    context.fillStyle = palette[i % palette.length];
    context.fillRect(0, y, width, (bands[i + 1] - bands[i]) * height + 1);
  }
  if (index === 2) {
    context.fillStyle = palette[1];
    for (let longitude = 0; longitude < 16; longitude++) {
      context.beginPath();
      context.ellipse((longitude + .5) / 16 * width, height * .60, 4, 5, 0, 0, Math.PI * 2);
      context.fill();
    }
  }
  return textureOf(canvas);
}

export const paintedRamp = new T.DataTexture(new Uint8Array([112, 179, 255]), 3, 1, T.RedFormat);
paintedRamp.minFilter = T.NearestFilter;
paintedRamp.magFilter = T.NearestFilter;
paintedRamp.needsUpdate = true;

export function loadScenery() {
  const paint = stripes.map((palette, index) => new T.MeshToonMaterial({
    map: stripePaint(palette, index), gradientMap: paintedRamp,
  }));
  return { paint };
}
