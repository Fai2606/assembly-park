import * as T from '../vendor/three.module.min.js';
import { GLTFLoader } from '../vendor/GLTFLoader.js';

const asset = name => new URL('../assets/' + name, import.meta.url).href;
const modelNames = [
  'alpaca', 'fox', 'horse-white', 'stag',
];
const stripes = [
  ['#2958ae', '#f9e9bd', '#ef553d', '#f7be35'],
  ['#7237bd', '#f4d4eb', '#e74679', '#43209a'],
  ['#178a77', '#e6ecb0', '#74af45', '#127baf'],
  ['#df4b48', '#ffca46', '#ffefcf', '#aa3370'],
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

function paintedClouds(source) {
  const canvas = document.createElement('canvas');
  canvas.width = source.image.width;
  canvas.height = source.image.height;
  const context = canvas.getContext('2d');
  context.drawImage(source.image, 0, 0);
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
  const colors = [[149, 193, 229], [199, 223, 241], [248, 245, 230]];
  for (let i = 0; i < pixels.data.length; i += 4) {
    if (pixels.data[i + 3] === 0) continue;
    const shade = pixels.data[i] > 230 ? 2 : pixels.data[i] > 201 ? 1 : 0;
    pixels.data.set(colors[shade], i);
    pixels.data[i + 3] = Math.min(255, Math.max(0, (pixels.data[i + 3] - 27) * 2.55));
  }
  context.putImageData(pixels, 0, 0);
  source.dispose();
  return textureOf(canvas);
}

export const paintedRamp = new T.DataTexture(new Uint8Array([112, 179, 255]), 3, 1, T.RedFormat);
paintedRamp.minFilter = T.NearestFilter;
paintedRamp.magFilter = T.NearestFilter;
paintedRamp.needsUpdate = true;

export async function loadScenery() {
  const gltf = new GLTFLoader();
  const assets = await Promise.all([
    new T.TextureLoader().loadAsync(asset('cloud-atlas.png')),
    ...modelNames.map(name => gltf.loadAsync(asset('parade-' + name + '.glb'))),
  ]);
  const [bakedClouds, ...loadedModels] = assets;
  const cloudAtlas = paintedClouds(bakedClouds);
  const models = Object.fromEntries(modelNames.map((name, index) => [name, loadedModels[index]]));
  const clouds = Array.from({ length: 4 }, (_, index) => {
    const tile = cloudAtlas.clone();
    tile.repeat.set(.496, .494);
    tile.offset.set(index % 2 * .5 + .002, (1 - (index >> 1)) * .5 + .003);
    return new T.SpriteMaterial({ map: tile, transparent: true, depthWrite: false, toneMapped: false });
  });
  const paint = stripes.map((palette, index) => new T.MeshToonMaterial({
    map: stripePaint(palette, index), gradientMap: paintedRamp,
  }));
  return { clouds, models, paint };
}

export function placeAnimal(parent, asset, position, size, heading, animation) {
  const copy = new T.Group();
  const { scene, animations } = asset;
  copy.add(scene);
  const bounds = new T.Box3().setFromObject(copy);
  const center = bounds.getCenter(new T.Vector3());
  const extent = bounds.getSize(new T.Vector3());
  scene.position.sub(center);
  scene.position.y += extent.y / 2;
  copy.position.copy(position);
  copy.scale.setScalar(size / Math.max(extent.x, extent.y, extent.z));
  copy.rotation.y = heading;
  parent.add(copy);
  const mixer = new T.AnimationMixer(scene);
  const clip = animations.find(candidate => candidate.name.endsWith('|' + animation));
  if (clip) mixer.clipAction(clip).play();
  return { object: copy, mixer };
}
