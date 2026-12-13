import * as T from '../vendor/three.module.min.js';

import { coast } from './land.js?v=31';

const { clamp, lerp } = T.MathUtils;
const baseAzimuth = 3.45;
const baseElevation = .55;

// One zoom unit reaches the old close-up. The second keeps the same
// proportional magnification, including on narrow portrait screens.
export function overviewScale(zoom,portrait){
  const rest=portrait?.76:.82;
  return zoom<0?lerp(rest,1.4,-zoom):rest*(.34/rest)**zoom;
}

export function createDiorama(renderer, bounds) {
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, .8, 1500);
  camera.layers.enable(2);
  // Keep the island on the orbit axis even when scenery extends past one shore.
  const center = bounds.getCenter(new T.Vector3());
  center.x = coast.x;
  center.z = coast.z;
  const extent = bounds.getSize(new T.Vector3());
  const radius = Math.max(130, extent.length() * 1.12);
  const elevationVector = new T.Vector3();
  const thinFog = new T.FogExp2();

  function frameScene(look, aspect, intro) {
    // Orbit the actual model, ending exactly at the interactive overview.
    const portrait = aspect < .82;
    const azimuth = (portrait ? 1.93 : baseAzimuth) + look.yaw - 1.12*intro;
    const elevation = clamp((portrait ? .84 : baseElevation) + look.pitch * .51 - .18*intro, .064, 1.07);
    elevationVector.set(Math.sin(azimuth) * Math.cos(elevation), Math.sin(elevation),
      Math.cos(azimuth) * Math.cos(elevation));
    camera.position.copy(center).addScaledVector(elevationVector, radius);
    camera.lookAt(center);
    camera.updateMatrixWorld();
    const halfFrame = Math.max((portrait ? 218 : 227)/aspect,178+95*(elevation-baseElevation));
    const scale=overviewScale(look.ahead,portrait);
    const halfHeight = halfFrame * lerp(scale,portrait ? .34 : .41,intro);
    const shiftX = (look.offset?.x ?? 0)*2*halfHeight*aspect;
    const shiftY = (look.offset?.y ?? 0)*2*halfHeight;
    camera.left = -halfHeight * aspect - shiftX;
    camera.right = halfHeight * aspect - shiftX;
    const lift = lerp(1,6,intro) * (1 - clamp(look.ahead,0,1));
    camera.bottom = -halfHeight - lift + shiftY;
    camera.top = halfHeight - lift + shiftY;
    camera.updateProjectionMatrix();
  }

  return {
    centerOn(look,point) {
      const canvas=renderer.domElement;
      look.offset.set(0,0);
      frameScene(look,canvas.width/Math.max(1,canvas.height),0);
      const target=point.clone().project(camera);
      look.offset.set(-target.x/2,target.y/2);
    },
    render(scene, look, intro=0) {
      const canvas = renderer.domElement;
      frameScene(look, canvas.width / Math.max(1, canvas.height), intro);
      const fog = scene.fog;
      if (fog?.isFogExp2) {
        thinFog.color.copy(fog.color);
        thinFog.density = fog.density * .121;
        scene.fog = thinFog;
      }
      try {
        renderer.render(scene, camera);
      } finally {
        scene.fog = fog;
      }
    },
  };
}
