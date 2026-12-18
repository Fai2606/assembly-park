// The Planet Works lends the walking lens one continuous tracking shot.
// All blocking and distances here are local to the lower floor of No. 54.
import {Vector3,Quaternion,MathUtils} from '../vendor/three.module.min.js';
const {lerp,smootherstep:ease}=MathUtils;
const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');

export function followLine(root,show,padZ){
  const base=new Vector3(),eye=new Vector3(),target=new Vector3(),normal=new Quaternion();
  let held=false,enter=0,leave=0,heading=null,pitch=0;
  function join(){
    if(held&&!leave)return;
    held=true;enter=leave=0;heading=null;
  }
  function stop(){held=false;}
  function frame(camera,p,bearing,tilt,dt){
    if(!held)return;
    if(reduced?.matches||show.index<0){stop();return;}
    root.getWorldPosition(base);
    if(heading==null){heading=bearing;pitch=tilt;}
    const away=Math.hypot(p.x-base.x,p.z-base.z-padZ);
    // Do not trap the player. Let the normal walk camera continue to
    // update underneath the shot, including its original collision tests.
    if(leave||away>2.116||p.y-base.y>.88||Math.cos(bearing-heading)<.976||Math.abs(tilt-pitch)>.154)
      leave+=dt;
    if(leave>=.472){stop();return;}
    const i=show.index,t=show.time;
    const pan=ease(t,.468,.979);
    const lift=i===2?ease(t,.552,.789):0;
    const depart=i===2?ease(t,.796,1):0;
    enter+=dt;
    const weight=ease(enter,0,.882)*(1-ease(leave,0,.472))*(1-depart);
    // Front-on proscenium framing. Track the axle across each span,
    // with a shallow rise rather than bobbing over every roller.
    const x=i===0?lerp(-5.654,0,pan):i===1?lerp(0,5.369,pan):5.369;
    const arc=i<2?Math.sin(Math.PI*pan):0;
    const aim=i===0?lerp(3.82,2.958,pan):i===1?lerp(2.958,3.78,pan):3.78;
    const h=i===0?lerp(6.32,4.96,pan):i===1?lerp(4.96,6.292,pan):6.292;
    const aperture=i===0?lerp(4.994,4.629,pan):i===1?lerp(4.629,5.248,pan):5.248;
    const close=i===2?ease(t,.323,.494)*(1-ease(t,.566,.761)):0;
    const y=aim+arc*.556+lift*1.816-.538*close;
    const z=i===0?lerp(1.136,.347,pan):i===1?lerp(.347,1.136,pan):1.136;
    const depth=6.471;
    const portrait=Math.max(1,aperture/(h*camera.aspect));
    eye.set(x,y-.392,z+depth*Math.min(1.214,portrait)).add(base);
    target.set(x,y,z).add(base);
    const viewHeight=Math.max(h+arc*.274-lift*.88-1.401*close,(aperture-.739*close)/camera.aspect);
    const angle=360/Math.PI*Math.atan(.5*viewHeight/eye.distanceTo(target));
    normal.copy(camera.quaternion);
    camera.position.lerp(eye,weight);
    // Determine the new optical axis from the dolly position, independent
    // of the walking rig, then blend without rolling the horizon.
    target.sub(eye).add(camera.position);
    camera.lookAt(target);
    camera.quaternion.slerp(normal,1-weight);
    camera.fov=lerp(camera.fov,Math.min(95,angle),weight);
    camera.updateProjectionMatrix();
  }
  return {join,stop,frame};
}
