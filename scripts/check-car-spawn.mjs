// Run from the game root. Full/Lite exercise the same geometry without WebGL.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {arrivalRoute,submarineRoute,driveOff} from '../src/handoff.js?v=53';
import {margin,roadPoint,roadSide,da,segments,outsideDeck,streetPlan,tunnel,bridge} from '../src/land.js?v=43.6';
const paint=new Proxy(function(){return paint;},{get(_,k){return k===Symbol.toPrimitive?()=>0:paint;}});
globalThis.document={createElement:()=>({getContext:()=>paint})};
globalThis.location={search:process.argv.includes('--lite')?'?quality=lite':'?quality=full'};
globalThis.Path2D=function(){return paint;};
globalThis.matchMedia=()=>({matches:false});
const {buildParade}=await import('../src/parade.js?v=57');
const scene=new T.Scene();
const {terrain,traffic}=buildParade(scene,[],[],{value:0});
const make=(i,side=2.18)=>new T.Vector3(...roadPoint(i*da,side,.079));
const heading=(p,q)=>Math.atan2(q.x-p.x,p.z-q.z);
const side=p=>roadSide(p.x,p.z);

const {makeRover}=await import('../src/traffic.js?v=54');
const {lake}=await import('../src/track.js?v=13');
const {sin,cos,hypot,abs,PI}=Math;
const quick=process.argv.includes('--quick'),lite=process.argv.includes('--lite');

// Derive the actual visible bounds for every skin so a larger replacement
// model cannot silently grow past the clearance used for these tests.
const {car,choose,animate}=makeRover(new T.Scene());
const bound=new T.Box3(),v=new T.Vector3();
for(let i=0;i<3;i++){
  choose(i);animate(0,0,0,0);car.updateMatrixWorld(true);
  car.traverseVisible(o=>{
    if(!o.isMesh)return;
    const a=o.geometry.attributes.position;
    for(let j=0;j<a.count;j++)bound.expandByPoint(v.fromBufferAttribute(a,j).applyMatrix4(o.matrixWorld));
  });
}
const width=Math.max(bound.max.x,-bound.min.x),length=Math.max(bound.max.z,-bound.min.z);
assert(width<1.12&&length<2.05,'check dry car bounds');

// Independently intersect the whole straight swept rectangle, expanded by
// the rail thickness, against esplanade.js chords. Include both rails and
// the real inner gates. A path entirely seaward would also miss all chords,
// so test whether its centre starts inside the closed outer polygon.
const outer=Array.from({length:segments+1},(_,i)=>make(i,5)),rails=[];
for(let i=0;i<segments;i++){
  rails.push([outer[i],outer[i+1],i,'outer']);
  const gate=streetPlan.gates.some(([k])=>Math.min(abs(i+.5-k),segments-abs(i+.5-k))<5.5);
  if(!gate||abs(i+.5-bridge)<=17||abs(i+.5-tunnel)<11)rails.push([make(i,-5),make(i+1,-5),i,'inner']);
}
function checkSweep(start,end,a,exit=0){
  const dx=sin(a),dz=-cos(a);
  const dist=hypot(end.x-start.x,end.z-start.z)+exit;
  const cx=start.x+dx*dist/2,cz=start.z+dz*dist/2;
  const w=width+.13,l=length+dist/2+.13;
  let inside=false;
  for(let i=0;i<segments;i++){
    const p=outer[i],q=outer[i+1];
    if((p.z>start.z)!==(q.z>start.z)&&start.x<p.x+(q.x-p.x)*(start.z-p.z)/(q.z-p.z))inside=!inside;
  }
  assert(inside,'beyond the coastal rail at '+start.toArray());
  for(const [p,q,i,name] of rails){
    if(abs(cx-p.x)>l+w+6||abs(cz-p.z)>l+w+6)continue;
    const x=(p.x+q.x)*.5-cx,z=(p.z+q.z)*.5-cz,u=(p.x-q.x)*.5,t=(p.z-q.z)*.5;
    const along=u*dx+t*dz,across=u*dz-t*dx;
    if(abs(x*dx+z*dz)>l+abs(along)||abs(x*dz-z*dx)>w+abs(across))continue;
    if(abs(x*t-z*u)<=w*abs(along)+l*abs(across))
      assert.fail(JSON.stringify({i,name,start,end,a,exit}));
  }
  const steps=Math.max(1,Math.ceil(dist/.3));
  for(let i=0;i<=steps;i++){
    for(const d of [dist*i/steps-length,dist*i/steps+length]){
      for(const b of [-width,width]){
        const x=start.x+d*dx+b*dz,z=start.z+d*dz-b*dx;
        assert(!outsideDeck(x,z)&&margin(x,z,true)>=0,'missing ground');
      }
    }
  }
}
let count=0,ring=0,max=0;
function verify(r){
  assert(r?.lane,'missing arrival');
  checkSweep(r.start,r.end,r.angle,1.8);
  assert(r.lane.near(r.end.x+sin(r.angle)*1.8,r.end.z-cos(r.angle)*1.8,0));
  count++;
  return r;
}
const rng=Math.random;
try{
  // Identical fixture with the two random choices from the original search.
  for(const hand of [.1,.9]){
    Math.random=()=>hand;
    for(let i=0;i<segments;i+=quick?32:2)for(const s of [2.18,-2.18]){
      const p=make(i,s),d=heading(p,make(i+Math.sign(s)*.01,s));
      for(const angle of [0,PI/2,PI,PI*1.5]){
        const r=verify(arrivalRoute(terrain,p,d+angle,'drive',p));
        if(abs(side(r.end))<5)ring++;
        max=Math.max(max,hypot(p.x-r.end.x,p.z-r.end.z));
      }
    }
  }
  console.log({samples:count,ring,maxMove:max});
  assert.equal(ring,count);assert(max<55);
  // A saved bad pose outside the fence, inner banks and the bridge approaches.
  for(let i=0;i<segments;i+=quick?32:4){
    Math.random=()=>((i*31+7)%521)/521;
    for(const s of [13.6,6.8,-7.5,-15]){
      const p=make(i+.31,s);
      verify(arrivalRoute(terrain,p,Math.PI*Math.random()*2,'drive',p));
    }
    verify(arrivalRoute(terrain,make(i),0,'drive',null,true));
  }
  const open={driveable:()=>true,hitsCar:()=>false,blocked:()=>false};
  const p=make(96),before=p.clone();
  const r=verify(arrivalRoute(terrain,p,-.00800094906931803,'drive',p));
  assert(abs(side(r.end))<4.6&&p.distanceTo(r.end)<45);
  for(const k of [bridge-16,bridge,bridge+16,0,80,158,213,282,448]){
    const q=make(k),r=verify(arrivalRoute(open,q,0,'drive',q));
    assert(q.distanceTo(r.end)<14&&abs(side(r.end))<4.6);
  }
  const meadow=new T.Vector3(79,0,57);
  assert(verify(arrivalRoute(open,meadow,.15,'drive',meadow)).end.distanceTo(meadow.setY(-4.54))<6);
  const spawn={x:79,z:57,a:.15};
  const fallback={...open,spawn,driveable:(x,z)=>hypot(x-spawn.x,z-spawn.z)<2.5};
  const safe=verify(arrivalRoute(fallback,p,.8,'drive',p,true));
  assert.equal(safe.end.x,spawn.x);
  assert.equal(safe.end.z,spawn.z);
  const off=make(96,13);
  assert.equal(arrivalRoute({...open,spawn:{x:off.x,z:off.z,a:0},driveable:(x,z)=>roadSide(x,z)>6},p,0,'drive',p,true),null);
  assert.equal(arrivalRoute({...open,spawn,driveable:()=>false},p,0,'drive',p),null);
  assert(p.equals(before),'a failed search moved the existing car');
  const sub=submarineRoute(open,new T.Vector3(lake.x,lake.floor+10,lake.z),0);
  assert(sub?.underwater&&sub.end.y<lake.level);
  // Outgoing cars cannot coast over a rail, while finding an escape.
  const camera=new T.PerspectiveCamera(70,1.5,.05,900),shadow=new T.Group();
  for(const k of [0,80,96,158,bridge,448]){
    car.position.copy(make(k));car.visible=true;
    car.rotation.set(0,-heading(car.position,make(k,5)),0);
    camera.position.copy(car.position).add(new T.Vector3(0,9,14));camera.lookAt(car.position);
    const depart=driveOff(terrain,car,shadow,animate,{end:meadow,angle:0},camera,new Map());
    for(let j=0;j<80;j++){
      depart(.05,j===79);checkSweep(car.position,car.position,-car.rotation.y);
    }
  }
  console.log('Geometry, random, recovery, fallback and departures OK',count);
}finally{Math.random=rng;}

// Real rover, moving traffic, ordinary acceleration and both arrival modes.
const {createExplorers}=await import('../src/explore.js?v=57');
const {buildLagoon}=await import('../src/lagoon.js?v=54');
const events={};
globalThis.window={addEventListener(k,cb){events[k]=cb;}};
document.addEventListener=()=>{};document.getElementById=()=>paint;
const lagoon=buildLagoon(scene,()=>{});
terrain.diver=lagoon.diver;terrain.addReef(lagoon.sites);
terrain.observatory=paint;terrain.bell={unlock(){}};
const camera=new T.PerspectiveCamera(70,1.5,.05,900);
const drive=createExplorers(scene,terrain,paint,()=>{},paint,{gate:lagoon.gate});
drive.setMode('drive');
drive.cycle('drive','diver');
const dt=lite?1/15:1/30,skins=['Diver','Comet','Isetta'];
const skin=()=>drive.activeActor.children.find(b=>b.visible&&skins.includes(b.name)).name;
function step(){
  traffic.update(dt,drive.carPosition,null,null,terrain.arrivalLane);
  drive.update(dt,camera);
}
const positions=quick?[96,bridge,158]:[0,45,80,96,102,113,158,213,282,337,372,bridge,406,448,511];
const seen=new Set();
let films=0,instant=0,frames=0,minTravel=Infinity;
for(const i of positions)for(const s of [2.18,-2.18]){
  const p=make(i,s),a=heading(p,make(i+Math.sign(s)*.02,s));
  drive.arrive('drive',camera,false,{end:p,angle:a},false);
  for(let j=0;j<3;j++){
    const old=skin(),film=j%2===0;
    const b=a+PI*j/2;
    camera.position.copy(drive.carPosition).add(new T.Vector3(-5*sin(b),2,5*cos(b)));
    camera.lookAt(drive.carPosition);
    const route=verify(drive.planArrival('drive','drive',camera,false));
    if(film){drive.leaveCopy(route,camera);films++;}else instant++;
    drive.cycle('drive');
    drive.arrive('drive',camera,film,route,false);
    assert.notEqual(skin(),old);
    seen.add(skin());
    for(let k=0;k<150&&drive.arriving;k++){
      step();
      const q=drive.carPosition;
      assert(side(q)<5&&!outsideDeck(q.x,q.z));
      frames++;
    }
    assert(!drive.arriving&&!terrain.arrivalLane);
    for(let k=0;k<5;k++)step();
    const at=drive.carPosition.clone();
    assert(hypot(at.x-route.end.x,at.z-route.end.z)<.04,'displaced after stop');
    checkSweep(at,at,route.angle);
    drive.key({code:'ArrowUp'});
    for(let k=0;k<Math.ceil(.25/dt);k++)step();
    events.keyup({code:'ArrowUp'});
    const moved=(drive.carPosition.x-at.x)*sin(route.angle)-(drive.carPosition.z-at.z)*cos(route.angle);
    assert(moved>.35,JSON.stringify({i,s,j,moved,at,angle:route.angle}));
    minTravel=Math.min(moved,minTravel);
  }
}
assert.equal(seen.size,3);
drive.visit('kelp');
assert(drive.diving);
const wet=drive.planArrival('drive','drive',camera,false);
assert(wet?.underwater);
drive.arrive('drive',camera,false,wet,false);
assert(drive.diving);
console.log({lite,films,instant,frames,minTravel,seen:[...seen]});
