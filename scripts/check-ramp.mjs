// node scripts/check-ramp.mjs
import assert from 'node:assert/strict';
import {dry,coil,landing,end,sample,widthAt,onRamp,rollRamp,clearRampLens,parked,bayZ,aperture,hatch,hall} from '../src/passage.js?v=45';
import * as T from '../vendor/three.module.min.js';
import {parkingTable,reception,reboarding,departure,clearance} from '../src/motor-pool.js?v=45';
const {abs,sin,cos,PI}=Math;
assert(Math.abs(landing-coil-3*PI*19.5)<1e-6);
assert.equal(widthAt(coil),6.5);
for(const s of [dry,coil,landing]){
  const a=sample(s-1e-5),b=sample(s+1e-5);
  assert(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)<.00003);
  assert(abs(widthAt(s-1e-5)-widthAt(s+1e-5))<1e-5);
}
assert(abs(widthAt(end)-6.7)<1e-6);
assert(abs(sample(coil+80).pitch)>.19);
for(let s=dry;s<=end;s+=.11){
  const q=sample(s);
  for(const side of [-1,1]){
    const d=side*(widthAt(s)+2.86);
    const eye=new T.Vector3(hatch.x+q.x+d*cos(q.yaw),hatch.y+q.y+3,hatch.z+q.z+d*sin(q.yaw));
    clearRampLens(eye,s);
    const hit=onRamp(eye.x-hatch.x,eye.z-hatch.z,s);
    assert(Math.abs(hit.shift)<widthAt(s)&&eye.y>hatch.y+q.y+3);
  }
  for(const d of [-4,0,4]){
    const {s:t,shift}=onRamp(q.x+d*cos(q.yaw),q.z+d*sin(q.yaw),s);
    assert(abs(t-s)<1e-8&&abs(d-shift)<1e-8,'Changed decks at '+s);
  }
}
for(const direction of [-1,1]){
  const start=direction>0?dry:end;
  const r={s:start,heading:sample(start).yaw+(direction>0?0:PI),shift:0};
  for(let i=0;i<6400;i++){
    const prev=r.s;
    // A virtual driver aims at the road just ahead. No help from the road.
    const q=sample(prev+direction*3.5);
    const yaw=q.yaw+(direction>0?0:PI)-direction*r.shift*.12;
    const steer=Math.max(-1,Math.min(1,sin(yaw-r.heading)*1.65));
    rollRamp(r,1/120,steer,13);
    assert(direction*(r.s-prev)>0&&abs(r.shift)<widthAt(r.s)-1.2);
    if(r.s>end||r.s<dry)break;
  }
  assert(direction>0?r.s>end:r.s<dry);
}
const free={s:coil+40,heading:sample(coil+40).yaw,shift:0};
const yaw=free.heading;
for(let i=0;i<60;i++)rollRamp(free,1/120,0,10);
assert.equal(free.heading,yaw);
assert(free.shift<-.4,'Course was auto-corrected');
for(let i=0;i<180&&!free.recoil;i++)rollRamp(free,1/120,0,10);
assert(free.recoil&&free.heading===yaw,'Rail changed steering');
for(const dir of [0,PI])for(const speed of [10,-10]){
  const r={s:coil+40,heading:yaw+dir+1.12,shift:0};
  for(let i=0;i<300&&!r.recoil;i++)rollRamp(r,1/120,0,speed);
  assert(r.recoil&&r.heading===yaw+dir+1.12,'Steering changed on impact');
}
const turn={s:dry+8,heading:PI/2,shift:-2.2};
for(let i=0;i<156;i++)rollRamp(turn,1/120,1,5);
assert(cos(turn.heading-PI/2)<-.99&&!turn.recoil);
const prev=turn.s;
rollRamp(turn,1/60,0,5);assert(turn.s<prev);
rollRamp(turn,1/60,0,-8);assert(turn.s>prev);
assert.equal(hatch.x+sample(end).x,hall.x+30);
assert.equal(hatch.z+sample(end).z,hall.z);
assert.equal(aperture(22),0);assert.equal(aperture(-14),0);
for(let d=-6;d<=6;d+=.25)assert.equal(aperture(d),1);
{
  const x=0;
  assert(parked(x,bayZ,PI/2)&&parked(x,bayZ,-PI/2));
  assert(!parked(x+2,bayZ,PI/2)&&!parked(x,bayZ+2,PI/2)&&!parked(x,bayZ,0));
}
// Test the side of the gate as well as the centreline. Stop directly in
// the middle, disconnect the crown before takeoff and keep the car in shot.
for(const [aspect,side,dt] of [[.52,4.5,1/30],[1.8,-4,1/60],[2.14,0,.048]]){
  const car=new T.Group(),cam=new T.PerspectiveCamera(65,aspect,.05,300);
  car.position.set(hall.x+33.2,hall.y,hall.z+side);
  cam.position.copy(car.position).add(new T.Vector3(6.74,2.88,0));
  cam.lookAt(car.position);cam.updateProjectionMatrix();
  const table=parkingTable(car),receive=reception(car,-PI/2+.12*side,cam);
  let open=false,air=false,arrived=false;
  for(let i=0;i<7/dt;i++){
    const frame=receive(dt,cam);
    cam.updateMatrixWorld();
    const center=car.position.clone().add(new T.Vector3(0,1,0)).project(cam);
    assert(Math.abs(center.x)<.94&&Math.abs(center.y)<.94,'Car left the shot');
    if(frame.open>.1)assert(frame.unplug===1);
    if(frame.open===1)open=true;
    if(frame.jump>0&&frame.jump<1){air=true;assert(open&&frame.open===1);}
    if(frame.done){arrived=true;assert.equal(frame.open,0);break;}
  }
  assert(arrived&&air);
  assert(Math.abs(car.position.x-hall.x-bayZ)<1e-6&&car.position.z===hall.z);
  const visitor=car.position.clone();visitor.z-=clearance-.1;
  table.advance(2.3,visitor);
  assert(!table.ready&&car.userData.tableAngle===0);
  visitor.z-=.2;table.advance(1.05,visitor);
  assert(abs(car.userData.tableAngle-PI/2)<1e-8&&car.userData.rotating);
  table.advance(1.06,visitor);
  assert(table.ready&&car.rotation.y===-PI/2&&!car.userData.rotating);
  // Nearby from either side, from another floor, and with the turn still in progress.
  for(const [side,far,rotating] of [[1,false,false],[-1,false,false],[-1,true,false],[-1,true,true]]){
    const root=new T.Group(),bay=new T.Group();
    root.position.copy(car.position).add(new T.Vector3(.23,far?29:-.064,side*3.17));
    bay.position.set(0,.58,.15);bay.scale.setScalar(.9);
    if(rotating){table.reset();table.advance(.16,null,true);}
    const enter=reboarding(car,root,bay,cam);
    let highest=0,done=false;
    for(let i=0;i<4/dt;i++){
      if(car.userData.rotating)table.advance(dt,null,true);
      const frame=enter(dt,cam);
      if(frame.arc>0)assert(frame.open===1&&!car.userData.rotating);
      highest=Math.max(highest,root.position.y-hall.y);
      if(frame.done){done=true;break;}
    }
    assert(done&&highest>1.57);
    assert(root.position.distanceTo(bay.position.clone().applyQuaternion(car.quaternion).add(car.position))<.001);
    assert(abs(root.scale.x-bay.scale.x)<.001);
  }
  const leave=departure(car,cam);
  let through=false;
  for(let i=0;i<4/dt;i++){
    const x=car.position.x,frame=leave(dt,cam);
    assert(car.position.x>=x&&car.position.z===hall.z);
    if(frame.done){through=true;break;}
  }
  assert(through&&car.position.x>hall.x+44);
  car.position.x=hall.x+bayZ;
  table.reset();
  const early=departure(car);
  for(let i=0;i<5.6/dt;i++){
    const x=car.position.x;
    table.advance(dt,null,true);
    const frame=early(dt,cam,table.ready);
    if(!table.ready)assert(car.position.x===x,'Leaving during the half-turn');
    if(frame.speed>0)assert(table.ready&&!frame.open&&!frame.unplug);
    cam.updateMatrixWorld();
    const center=car.position.clone().add(new T.Vector3(0,1,0)).project(cam);
    assert(abs(center.x)<.08&&abs(center.y)<.32,'Car slipped out of departure frame');
    if(frame.done)break;
  }
  assert(table.ready&&car.position.x>hall.x+44,'Early reboarding did not complete the turntable sequence');
}
console.log('Ramp passed, both directions, free steering, rail, auto-park, canopy sequence, turntable and exit.');
