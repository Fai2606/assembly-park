import {climbRoute,door,approach,duration} from './bear-boarding.js';
import * as T from '../vendor/three.module.min.js';
import {hall,bayZ} from './passage.js?v=45';
const {PI,hypot,atan2,sin,cos}=Math,{smoothstep:smooth,lerp}=T.MathUtils;
const stop=hall.x+bayZ,straight=-PI/2;
export const clearance=4.86;

// A single angle drives both the steel race and the wheels above it.
// Latch only when the animal clears the swept volume of the car.
export function parkingTable(car){
  let age=0,turning=false;
  function reset(out=false){
    age=out?2.1:0;turning=out;
    car.userData.tableAngle=out?PI:0;
    car.userData.rotating=false;
  }
  reset();
  return {reset,advance(dt,visitor,leaving=false){
    if(leaving||visitor&&visitor.distanceTo(car.position)>clearance)turning=true;
    if(!turning||age>=2.1)return;
    age=Math.min(2.1,age+dt);
    car.userData.rotating=age<2.1;
    car.userData.tableAngle=PI*smooth(age,0,2.1);
    car.rotation.y=-(straight+car.userData.tableAngle);
  },get ready(){return age===2.1;}};
}

export function reception(car,angle,camera){
  const from=car.position.clone(),eye=camera.position.clone(),look=camera.quaternion.clone();
  const across=atan2(sin(straight-angle),cos(straight-angle));
  const target=new T.Vector3();
  const heading0=atan2(eye.z-from.z,eye.x-from.x);
  const radius0=hypot(eye.x-from.x,eye.z-from.z),height0=eye.y-hall.y;
  const approach=Math.max(.72,(from.x-stop)/7.58);
  let age=0;
  return (dt,view)=>{
    age+=dt;
    const t=age-approach,k=Math.min(age/approach,1);
    const along=1-(1-k)**2,center=smooth(k,0,.84);
    const x=lerp(from.x,stop,along),z=lerp(from.z,hall.z,center);
    const speed=hypot(x-car.position.x,z-car.position.z)/Math.max(.001,dt);
    car.position.set(x,hall.y+.064*(1-smooth(x-stop,2.24,4.9)),z);
    const heading=angle+across*smooth(k,0,.72);
    car.rotation.set(0,-heading,0,'YXZ');
    // Keep the orbit and lens. Look ahead of the bonnet as the bear clears it.
    const pan=smooth(age,0,approach+.83),jump=smooth(t,1.4,2.32);
    const portrait=view.aspect<.93;
    const endAngle=atan2(-(portrait?8.1:5.83)-jump*1.43,-3.2+1.96*jump);
    const orbit=heading0+pan*atan2(sin(endAngle-heading0),cos(endAngle-heading0));
    const reach=lerp(radius0,(portrait?8.66:6.68)+jump*.57,pan);
    // Orbit about the moving car rather than cutting a chord across the
    // foreground. Keep the driver framed through the turn even in portrait.
    view.position.set(x+reach*cos(orbit),hall.y+lerp(height0,3.17+.75*jump,pan),z+reach*sin(orbit));
    target.set(x+.22-2.87*jump,hall.y+1.16+.45*sin(jump*PI),z);
    view.up.set(0,1,0);view.lookAt(target);
    view.quaternion.slerp(look,1-smooth(age,0,.47));
    return {speed,heading,t,open:smooth(t,.32,1.29)*(1-smooth(t,2.54,3.32)),
      unplug:smooth(t,.05,.37),jump,done:t>=3.45};
  };
}
// Stage a distant return beside the table. A visitor already on the
// platform walks around the sill from the actual last foot position.
export function reboarding(car,root,bay,camera){
  const dx=root.position.x-stop,dz=root.position.z-hall.z;
  const near=hypot(dx,dz)<4.9&&Math.abs(root.position.y-hall.y)<.85;
  const side=near&&dz>0?1:-1;
  const start=near?atan2(dz,dx):side*1.98;
  const delta=(a,b)=>atan2(sin(b-a),cos(b-a));
  const radius=near?hypot(dx,dz):4.55,angle=delta(start,side*PI/2);
  const rotation=near?root.rotation.y:PI*.25;
  const initial=camera.position.clone(),look=camera.quaternion.clone();
  const portrait=camera.aspect<.93;
  const next=new T.Vector3(),target=next.clone();
  const climb=climbRoute(car,bay,side);
  const walkTime=Math.max(1.04,Math.abs(angle)*.86);
  const face=side<0?0:PI;
  const tangent=Math.sign(angle)*(PI/2)*smooth(Math.abs(angle),.13,1.1);
  const align=delta(rotation,face+tangent+angle);
  let age=0,approaching=0,climbing=0;
  return (dt,view)=>{
    age+=dt;
    if(!car.userData.rotating)approaching+=dt;
    const walk=smooth(approaching,0,walkTime);
    const forward=car.userData.rotating?1:-Math.sign(sin(car.rotation.y))||1;
    // Wait at walking radius until the turning body has cleared the path.
    const step=smooth(approaching,.59*walkTime,walkTime);
    climbing=Math.max(0,approaching-walkTime);
    const a=start+angle*walk,r=lerp(radius,3.15,walk);
    next.set(stop+lerp(r*cos(a),forward*door(car),step),hall.y,hall.z+lerp(r*sin(a),side*approach,step));
    const shift=!near&&age===dt?0:next.distanceTo(root.position);
    const heading=rotation+align*smooth(approaching,0,.26)-angle*walk-tangent*smooth(walk,.48,.96);
    root.rotation.set(0,heading,0,'YXZ');
    root.position.copy(next);root.scale.setScalar(1.21);
    const soles=climbing?climb(root,climbing,forward):null;
    next.copy(root.position);
    const arc=4*(climbing/duration)*Math.max(0,1-climbing/duration);
    const blend=near?smooth(age,0,.86):1;
    const reach=portrait?9.44:7.76;
    // Preserve the original camera timings independently of the paw tracks.
    const lens=Math.max(0,climbing-.13),pan=Math.min(1,lens/.89);
    const k=smooth(lens,.25,1.05);
    view.position.set(stop-3.1+k*1.42,hall.y+3.98, hall.z+side*reach).lerp(initial,1-blend);
    target.lerpVectors(car.position,next,.6);
    target.y=hall.y+1.24+.71*4*pan*(1-pan);
    view.up.set(0,1,0);view.lookAt(target);
    view.quaternion.slerp(look,1-blend);
    return {open:smooth(age,.09,.96),shift,arc,phase:approaching-walkTime,
      soles,turn:-side*forward,done:climbing>=duration};
  };
}

// Swing behind the boot on a constant-radius arc.

export function departure(car,camera=null){
  const initial=camera?.position.clone(),look=camera?.quaternion.clone();
  const side=initial?.z>hall.z?1:-1;
  let age=0,travel=0;
  return (dt,view,ready=true)=>{
    age+=dt;
    if(ready)travel+=dt;
    const u=Math.min(1,Math.max(0,Math.min(age-.83,travel-.26)/2.24));
    const k=smooth(age,0,1.31),offset=24.4*u*u*(2-u);
    const speed=24.4/2.24*u*(4-3*u);
    car.position.set(stop+offset,hall.y+.064*(1-smooth(offset,2.24,4.9)),hall.z);
    if(ready)car.rotation.set(0,-PI/2,0,'YXZ');
    const distance=view.aspect<.9?7.65:6.68,arc=(1-k)*1.31;
    view.up.set(0,1,0);
    view.position.set(car.position.x-distance*cos(.245)*cos(arc),car.position.y+1.1+distance*sin(.245)+1.17*(1-k),hall.z+side*distance*cos(.245)*sin(arc));
    view.lookAt(car.position.x,car.position.y+lerp(1.3,1.1+distance*(sin(.245)-cos(.245)*Math.tan(.13)),k),hall.z);
    if(initial&&age<.75){
      const w=1-smooth(age,0,.75);
      view.position.lerp(initial,w);view.quaternion.slerp(look,w);
    }
    return {speed,open:1-smooth(age,.05,.69),unplug:1-smooth(age,.7,.83),done:u===1};
  };
}
