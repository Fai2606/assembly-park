import * as T from '../vendor/three.module.min.js';
import { GLTFLoader } from '../vendor/GLTFLoader.js';

const asset = name => new URL('../assets/' + name, import.meta.url).href;
const modelNames = [
  'alpaca', 'fox', 'horse-white', 'stag', 'lionfish', 'zebraclownfish',
];
const stripes = [
  ['#235869', '#e8d6ac', '#cc653c', '#a0ae71'],
  ['#393d73', '#e6a16a', '#f1d4ab', '#a95c58'],
  ['#244d41', '#75ac9d', '#ead1a8', '#41728b'],
  ['#62548d', '#c87d89', '#ebe0bd', '#80799d'],
];

function textureOf(canvas) {
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function stripePaint(palette, index) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const context = canvas.getContext('2d');
  const { width, height } = canvas;
  const bands = [0, .075, .14, .181, .31, .325, .37, .48, .541, .56, .65, .69, .77, .89, .938, 1];
  for (let i = 0; i < bands.length - 1; i++) {
    const y = bands[i] * height;
    context.fillStyle = palette[i % palette.length];
    context.fillRect(0, y, width, (bands[i + 1] - bands[i]) * height + 1);
    context.fillStyle = '#181b25a1';
    context.fillRect(0, y, width, 1.4);
    context.fillStyle = '#fff3c044';
    context.fillRect(0, y + 1.4, width, 1);
  }
  let state = 12103 + index * 811;
  const random = () => ((state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 31500; i++) {
    const x = random() * width;
    const y = random() * height;
    context.fillStyle = i % 2 ? '#fff5d316' : '#101a2626';
    context.fillRect(x, y, .7 + random() ** 3 * 7, .6 + random() * 1.65);
  }
  for (let sector = 0; sector < 12; sector++) {
    const x = sector / 12 * width;
    context.fillStyle = '#10192332';
    context.fillRect(x, 0, 2, height);
    context.fillStyle = '#fff4d32e';
    context.fillRect(x + 2, 0, 1, height);
    for (const fraction of [0.186, .305, .374, .478, .654, .897]) {
      context.fillStyle = '#272931ae';
      context.fillRect(x + 7, height * fraction, 3, 3);
      context.fillStyle = '#f2e1bf8a';
      context.fillRect(x + 8, height * fraction, 1, 1);
    }
  }
  return textureOf(canvas);
}

export function makeReflections() {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 192;
  const context = canvas.getContext('2d');
  const sky = context.createLinearGradient(0, 0, 0, 192);
  sky.addColorStop(0, '#839eab');
  sky.addColorStop(.44, '#cdc4ae');
  sky.addColorStop(.57, '#5b7886');
  sky.addColorStop(1, '#263943');
  context.fillStyle = sky;
  context.fillRect(0, 0, 384, 192);
  for (const [x, y, width, height, color] of [
    [27, 60, 42, 25, '#fff5d9'], [119, 45, 18, 19, '#cce7e9'],
    [207, 29, 30, 39, '#edf7f5'], [337, 87, 35, 9, '#e8baa1'],
  ]) {
    context.fillStyle = color;
    context.fillRect(x, y, width, height);
  }
  const texture = textureOf(canvas);
  texture.mapping = T.EquirectangularReflectionMapping;
  return texture;
}

export async function loadScenery() {
  const gltf = new GLTFLoader();
  const assets = await Promise.all([
    new T.TextureLoader().loadAsync(asset('cloud-atlas.png')),
    ...modelNames.map(name => gltf.loadAsync(asset('parade-' + name + '.glb'))),
  ]);
  const [cloudAtlas, ...loadedModels] = assets;
  const models = Object.fromEntries(modelNames.map((name, index) => [name, loadedModels[index]]));
  cloudAtlas.colorSpace = T.SRGBColorSpace;
  const clouds = Array.from({ length: 4 }, (_, index) => {
    const tile = cloudAtlas.clone();
    tile.repeat.set(.496, .494);
    tile.offset.set(index % 2 * .5 + .002, (1 - (index >> 1)) * .5 + .003);
    return new T.SpriteMaterial({ map: tile, transparent: true, depthWrite: false, toneMapped: false });
  });
  const paint = stripes.map((palette, index) => new T.MeshStandardMaterial({
    map: stripePaint(palette, index), roughness: .36, metalness: .24, envMapIntensity: 1.25,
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
