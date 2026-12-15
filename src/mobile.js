import * as T from '../vendor/three.module.min.js';

const quality = new URLSearchParams(location.search).get('quality');
export const mobile = quality === 'lite' || (quality !== 'full' &&
  (matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints > 0 && Math.min(screen.width,screen.height) < 900)));

// Keep world positions and collision tests at full precision. WebGL unpacks
// normalised bytes directly into the colour and normal shader inputs.
export function packSurface(geometry) {
  for (const name of ['normal','color']) {
    const a = geometry.attributes[name];
    if (!a || a.itemSize !== 3 || a.usage !== T.StaticDrawUsage || !(a.array instanceof Float32Array)) continue;
    const normal = name === 'normal';
    const values = normal ? new Int8Array(a.array.length) : new Uint8Array(a.array.length);
    const scale = normal ? 127 : 255;
    for (let i=0; i<values.length; i++) {
      values[i] = Math.round(T.MathUtils.clamp(a.array[i], normal ? -1 : 0, 1) * scale);
    }
    geometry.setAttribute(name, new T.BufferAttribute(values, 3, true));
  }
}

export function prepareMobile(scene, park) {
  const seen = new Set();
  const maps = new Set();
  scene.traverse(node => {
    const map = node.material?.map;
    if (map?.isCanvasTexture && !maps.has(map)) {
      maps.add(map);
      const { image } = map;
      // Static painted decorations, including the large interior murals.
      if (!map.userData.mobileAtlas && image.width * image.height >= 512 * 256) {
        const small = document.createElement('canvas');
        small.width = Math.ceil(image.width / 2);
        small.height = Math.ceil(image.height / 2);
        small.getContext('2d').drawImage(image, 0, 0, small.width, small.height);
        map.image = small;
        map.needsUpdate = true;
      }
      map.anisotropy = 1;
    }
    const g = node.geometry;
    if (!node.isMesh || !node.frustumCulled || node.material.isShaderMaterial ||
        g.attributes.position?.usage !== T.StaticDrawUsage || seen.has(g)) return;
    seen.add(g);
    packSurface(g);
  });

  // Cull whole groups only when their details are just a few pixels across.
  // Keep their simulation and collision active, and restore them on zoom.
  const details = park.children.filter(g => g.userData.striding || g.userData.circuit ||
    g.userData.softRadius || g.name === 'Dandelion meadow');
  const before = scene.onBeforeRender;
  scene.onBeforeRender = function(renderer, world, camera) {
    before.call(this, renderer, world, camera);
    const pixels = renderer.domElement.height * .5 * camera.projectionMatrix.elements[5];
    for (const group of details) {
      const meadow = group.name === 'Dandelion meadow';
      const cutoff = T.MathUtils.lerp(6,meadow ? 4 : group.userData.softRadius ? 3 : 2.4,camera.projectionMatrix.elements[15]);
      const distance = meadow ? 1 : camera.projectionMatrix.elements[15] -
        camera.projectionMatrix.elements[11] * camera.position.distanceTo(group.position);
      group.visible = pixels / distance >= cutoff;
    }
  };
}
