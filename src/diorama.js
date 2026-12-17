import * as T from '../vendor/three.module.min.js';

import { coast } from './land.js?v=43.6';

const { clamp, lerp, smoothstep } = T.MathUtils;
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
  const lens=new T.PerspectiveCamera();
  const pivot=new T.Vector3();
  let orbit=0,flight=null,free=0,inward=null;

  // The eye starts on the live camera ray. Turn around the visitor before
  // moving the orbit axis to the island, so the departure point stays in view.
  function depart(look,from,visitor,inside=false){
    const canvas=renderer.domElement,portrait=canvas.width/canvas.height<.82;
    const back=new T.Vector3(0,0,1).applyQuaternion(from.quaternion);
    const azimuth=Math.atan2(back.x,back.z);
    const start=from.quaternion.clone();
    const distance=inside?31:clamp(from.position.distanceTo(visitor),3.6,10);
    const anchor=inside?visitor.clone():from.position.clone().addScaledVector(back,-distance);
    let still;
    if(inside){
      // Private rooms use a second scene. Keep its last frame over the
      // matching roof or lagoon while the exterior comes into view.
      still=document.createElement('canvas');
      still.width=canvas.width;still.height=canvas.height;
      still.getContext('2d').drawImage(canvas,0,0);
      still.className='room-departure';
      canvas.after(still);
      start.setFromEuler(new T.Euler(-1.19,azimuth,0,'YXZ'));
    }
    look.reset();
    orbit=azimuth+1.14-(portrait?1.93:baseAzimuth);
    flight={age:0,start,anchor,visitor:visitor.clone(),distance,still,
      half:distance*Math.tan(from.fov*Math.PI/360)};
    free=0;
  }
  function cancel(){
    inward=null;
    flight?.still?.remove();
    flight=null;
  }

  function pullBack(aspect,dt){
    const f=flight;
    const t=Math.min(1,f.age/2.78);
    f.age+=dt;
    if(t===1){cancel();return camera;}
    if(f.still){
      const k=smoothstep(t,0,.29);
      f.still.style.opacity=1-k;
      f.still.style.transform='scale('+(1-.23*k)+')';
      if(k===1){f.still.remove();f.still=null;}
    }
    const u=smoothstep(t,.025,1),turn=smoothstep(t,0,.92);
    const h=(camera.top-camera.bottom)*.5;
    const half=f.half*(h/f.half)**u;
    const d=f.distance*(radius/f.distance)**u;
    pivot.lerpVectors(f.anchor,f.visitor,smoothstep(t,0,.44));
    pivot.lerp(center,smoothstep((half-f.half)/(h-f.half),.025,1));
    lens.quaternion.slerpQuaternions(f.start,camera.quaternion,turn);
    lens.position.set(0,0,d).applyQuaternion(lens.quaternion).add(pivot);
    return project(aspect,t,u,half,d);
  }

  function project(aspect,t,u,half,d){
    lens.layers.set(0);
    lens.layers.enable(t<.52?1:2);
    // Interpolate the perspective divide at the moving focal plane.
    // This reaches the exact orthographic framing without a second pass.
    const ortho=smoothstep(t,.43,1),k=(1-ortho)/d;
    const near=lens.near=lerp(.065,camera.near,ortho),far=lens.far=camera.far;
    const wn=ortho+k*near,wf=ortho+k*far,a=-(wn+wf)/(far-near);
    const x=camera.projectionMatrix.elements[12]*u,y=camera.projectionMatrix.elements[13]*u;
    lens.aspect=aspect;
    lens.projectionMatrix.set(
      1/(half*aspect),0,-x*k,x*ortho,
      0,1/half,-y*k,y*ortho,
      0,0,a,a*near-wn,
      0,0,-k,ortho);
    lens.projectionMatrixInverse.copy(lens.projectionMatrix).invert();
    return lens;
  }

  // Keep the last pan, zoom and orbital angle. The destination is sampled
  // every frame, so the train and the flying bird need not stop for a cut.
  const anchor=new T.Vector3(),aim=new T.Vector3();
  function pushIn(scene,live,subject,dt,depth){
    const f=inward;
    const t=Math.min(1,f.age/2.18);
    f.age+=dt;
    if(t===1){inward=null;return false;}
    const u=smoothstep(t,0,1),rest=1-u;
    const distance=subject?clamp(live.position.distanceTo(subject),2.6,11):2.3;
    anchor.set(0,0,-distance).applyQuaternion(live.quaternion).add(live.position);
    aim.copy(subject||live.position);
    aim.lerp(anchor,smoothstep(t,.5,1));
    // Translate the island centre while the frame is still wide.
    pivot.lerpVectors(center,aim,smoothstep(t,0,.59));
    const d=radius*(distance/radius)**u;
    const h=(camera.top-camera.bottom)*.5;
    const half=h*(distance*Math.tan(live.fov*Math.PI/360)/h)**u;
    lens.quaternion.slerpQuaternions(camera.quaternion,live.quaternion,smoothstep(t,.34,1));
    lens.position.set(0,0,d).applyQuaternion(lens.quaternion).add(pivot);
    // Rise above intervening roofs during the sideways leg.
    lens.position.y+=Math.min(14,d*.24)*Math.sin(Math.PI*t)**2;
    lens.up.set(0,1,0);
    const head=lens.quaternion.clone();
    lens.lookAt(pivot);
    lens.quaternion.slerp(head,smoothstep(t,.62,.98));
    project(live.aspect,rest,rest,half,d);
    depth(lens.position);
    const fog=scene.fog;
    if(fog?.isFogExp2){
      thinFog.color.copy(fog.color);
      thinFog.density=fog.density*lerp(.121,1,smoothstep(t,.27,.88));
      scene.fog=thinFog;
    }
    try{renderer.render(scene,lens);}finally{scene.fog=fog;}
    return true;
  }

  function frameScene(look, aspect, intro) {
    // Orbit the actual model, ending exactly at the interactive overview.
    const portrait = aspect < .82;
    const azimuth = (portrait ? 1.93 : baseAzimuth) + look.yaw + orbit - 1.12*intro;
    const elevation = clamp((portrait ? .84 : baseElevation) + look.pitch * .51 - .18*intro, .064, 1.07);
    elevationVector.set(Math.sin(azimuth) * Math.cos(elevation), Math.sin(elevation),
      Math.cos(azimuth) * Math.cos(elevation));
    camera.position.copy(center).addScaledVector(elevationVector, radius);
    camera.lookAt(center);
    camera.updateMatrixWorld();
    const halfFrame = 1.1*Math.max((portrait ? 218 : 227)/aspect,178+95*(elevation-baseElevation));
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
    depart,cancel,pushIn,
    approach(){inward={age:0};},
    get approaching(){return !!inward;},
    centerOn(look,point) {
      const canvas=renderer.domElement;
      look.offset.set(0,0);
      frameScene(look,canvas.width/Math.max(1,canvas.height),0);
      const target=point.clone().project(camera);
      look.offset.set(-target.x/2,target.y/2);
    },
    render(scene, look, intro=0, dt=0, rotate=true) {
      const canvas = renderer.domElement;
      const aspect=canvas.width/Math.max(1,canvas.height);
      if(look.holding||flight||intro||!rotate)free=0;
      else{
        free+=dt;
        orbit=(orbit+dt*(Math.PI/75)*smoothstep(free,0,.86))%(2*Math.PI);
      }
      frameScene(look,aspect,intro);
      const active=flight?pullBack(aspect,dt):camera;
      const fog = scene.fog;
      if (fog?.isFogExp2) {
        thinFog.color.copy(fog.color);
        thinFog.density=fog.density*(flight?lerp(1,.121,smoothstep(flight.age,.18,2.15)):.121);
        scene.fog = thinFog;
      }
      try {
        renderer.render(scene, active);
      } finally {
        scene.fog = fog;
      }
    },
  };
}
