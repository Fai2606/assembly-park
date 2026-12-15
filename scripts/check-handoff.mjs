import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {shuffled,passageRules,arrivalRoute,approachShot,driveOff,retireParked} from '../src/handoff.js?v=53';
import {ballPit} from '../src/ball-pit.js?v=45';
import {bridgeHeight,pitFront,bridgeStart,bridgeEnd,playSolid} from '../src/routes.js?v=45';

for(const n of [3,5]){
  const draw=shuffled(n);
  let prev=-1;
  for(let i=0;i<120;i++){
    const group=new Set();
    for(let j=0;j<n;j++){
      const k=draw(i+j===0?1:-1);
      if(!i&&!j)assert.equal(k,1);
      assert(k>=0&&k<n&&prev!==k);
      group.add(k);prev=k;
    }
    assert.equal(group.size,n);
  }
}
for(const ride of ['wheel','onboard'])for(const other of ['cat','fly']){
  const rules=passageRules();
  assert(rules.locked(true));
  assert(!rules.enter(ride,true));assert(!rules.locked(true));
  assert(!rules.enter('drive',true));assert(!rules.locked(true));
  assert(rules.enter(other,true));assert(!rules.locked(false));
  assert(!rules.enter('drive',false));assert(rules.locked(true));
}
const terrain={driveable:()=>true,hitsCar:()=>false,blocked:()=>false};
const source=new T.Vector3(0,0,0);
{
  const car=new T.Mesh(),shadow=new T.Mesh(),camera=new T.PerspectiveCamera(70,1,.05,900);
  const blocked={hitsCar:()=>true},parked=new Map(),paint=car.material;
  shadow.material.opacity=.22;
  camera.position.set(0,2,7);camera.lookAt(source);
  const leaving=driveOff(blocked,car,shadow,()=>{},{end:source.clone(),angle:0},camera,parked);
  for(let frame=0;frame<=180;frame++){
    leaving(1/60,frame===180);
    assert(car.visible&&shadow.visible&&car.material===paint&&paint.opacity===1&&shadow.material.opacity===.22);
    assert(car.position.length()===0,'no move into wall');
  }
  retireParked(parked,camera);assert(parked.size===1&&car.visible);
  camera.lookAt(0,2,12);retireParked(parked,camera);
  assert(!parked.size&&!car.visible&&!shadow.visible);
}
for(const mode of ['cat','drive','fly']){
  const route=arrivalRoute(terrain,source,1.1,mode,source);
  assert(Math.hypot(route.end.x,route.end.z)<6);
  if(mode==='fly')assert(route.start.y>route.end.y);
  const cam=new T.PerspectiveCamera();
  cam.position.set(4,8,-3);cam.lookAt(source);
  const frame=approachShot(cam,mode,route,terrain.blocked);
  const p=new T.Vector3();
  let done=false;
  for(let i=0;i<200&&!done;i++){
    done=frame(.016,q=>{
      p.copy(q);cam.position.copy(p).add(new T.Vector3(0,2,5));cam.lookAt(p);
    });
    assert(Number.isFinite(cam.position.length()+cam.quaternion.w));
  }
  assert(done&&p.distanceTo(route.end)<1e-5);
  assert(cam.position.distanceTo(p.clone().add(new T.Vector3(0,2,5)))<1e-6);
}

assert.equal(bridgeHeight(bridgeStart),0);assert.equal(bridgeHeight(bridgeEnd),.21);
assert(bridgeHeight(pitFront)>1.3);
assert(playSolid(pitFront,5,.45,0,0)&&!playSolid(pitFront,0,.45,0,0));
for(const lite of [false,true]){
  const {balls,update}=ballPit(lite);
  const advance=(x,z,y)=>update(1/60,x,z,y,0);
  for(let i=0;i<100;i++)advance(0,0,0);
  assert(!advance(0,0,0));
  const before=balls.map(b=>[b.x,b.z]);
  for(let i=0;i<220;i++){
    advance(40.55-.068*i,0,Math.max(.21,.71-.019*i));
    for(const b of balls){
      assert(b.y>=b.r+.21&&b.y<2.25);
      assert(b.x>=pitFront+.28+b.r&&b.x<=47.51-b.r&&Math.abs(b.z)<=6.97-b.r);
    }
  }
  assert(!advance(0,0,0));
  const moved=balls.filter((b,i)=>Math.hypot(b.x-before[i][0],b.z-before[i][1])>.2);
  assert(moved.length>8&&moved.length<balls.length*.45);
}
console.log('Visitor arrivals, shuffle, submerged returns, arched exit and persistent ball contacts OK.');
