import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
const paint=new Proxy(function(){return paint;},{get(_,k){return k===Symbol.toPrimitive?()=>0:paint;}});
globalThis.document={createElement:()=>({getContext:()=>paint})};
globalThis.location={search:process.argv.includes('--lite')?'?quality=lite':'?quality=full'};
globalThis.Path2D=function(){return paint;};
globalThis.matchMedia=()=>({matches:false});
const {meridian,stepAt,run,returnWay}=await import('../src/meridian.js?v=43.6');
const {balcony,balustrade,onDancer}=await import('../src/cabaret.js?v=42.5');
const {clockGallery}=await import('../src/clockwork.js?v=43.6');
const {towerLift}=await import('../src/towers.js?v=43.6');
const {orchidHouse}=await import('../src/greenhouse.js?v=42.5');
const {controlRoom}=await import('../src/control-room.js?v=42.5');
function check(g){
  g.updateMatrixWorld(true);
  let count=0;
  g.traverse(n=>{
    assert(n.matrixWorld.elements.every(Number.isFinite));
    if(!n.isMesh)return;
    const pos=n.geometry.attributes.position;
    assert(pos.array.every(Number.isFinite));
    count+=pos.count;
  });
  assert(count>3000);
}
const tower=new T.Group(),dynamic=new Set(),jobs=[];
tower.position.set(40,-4.7,-107);tower.rotation.y=.16;
const clock=clockGallery(tower,dynamic,jobs);
const cat=new T.Vector3();

cat.set(...clock.point([0,.244,.62]));jobs[0](1,.1,cat,0,null,cat);check(tower);
assert(clock.sample(cat.x,cat.z,cat.y).r<.001);
const engine=new T.Group(),gen=meridian(engine);
let section;
do{section=gen.next();}while(!section.done);
section.value(6,run,0);check(engine);
assert(run<100&&stepAt(run).p.y===28);
for(let j=0;j<500;j++){
  const s=stepAt(run*j/500),b=stepAt(run*(j+1)/500);
  assert(s.p.distanceTo(b.p)<.72);
  assert(s.v.dot(b.v)>.36);
}
assert(stepAt(run).p.distanceTo(returnWay.getPointAt(0))<.001);
assert(stepAt(0).p.distanceTo(returnWay.getPointAt(1))<.001);
const disco=new T.Group();
const lift=towerLift(disco,dynamic,jobs,'disco');
lift.prepare(true);
for(const [x,z] of [[0,5],[4.77,3.65],[-4.77,3.65],[7.5,6.5],[7.5,0],[7.5,-6],[0,-6],[-7.5,-6],[-7.5,0],[-7.5,6.5],[0,0]]){
  assert(!balustrade(x,z));
  const [u,v]=lift.point(z+lift.dance,x),y=lift.upper+balcony(x,z);
  cat.set(u,y,v);
  assert(lift.inside(cat)&&!lift.occupied(x,z+lift.dance)&&lift.floor(u,v,y)===y);
  jobs[1](3,.1,cat,0,null,cat);
}
// Both side stairs join the arched crossing. One switch toggles the
// room lights, with a latch until the cat steps clear.
const sw=disco.getObjectByName('House lights');
assert(sw&&!disco.getObjectByName('Slow side')&&!disco.getObjectByName('Fast side'));
let time=5;
function visit(x,z){
  const [u,v]=lift.point(lift.dance+z,x);
  cat.set(u,lift.floor(u,v,lift.upper),v);
  assert(!lift.occupied(x,lift.dance+z));
  for(let i=0;i<45;i++)jobs[1](time+=1/60,1/60,cat,0,null,cat);
}
for(const s of [-1,1]){
  visit(7.3*s,-5.6);
  for(let j=14;j>=0;j--)visit(s*j/2,-5.6);
  visit(0,-4.418);
  if(s<0)assert(lift.blackout>.95&&sw.position.y<0);
  else assert(lift.blackout<.05&&sw.position.y>0);
}
check(disco);lift.release();
assert(!disco.getObjectByName('House lights'));
const plants=new T.Group(),nursery=orchidHouse(plants,dynamic,new T.MeshBasicMaterial());
for(const [a,d] of [[-.54,-.88],[3.99,2.42],[-4.65,1.05]]){
  const [x,z]=nursery.point(a,d);
  cat.set(x,-4.46,z);
  assert(nursery.clear(x,z,cat.y));
  for(let i=0;i<15;i++)nursery.update(cat,cat,'cat',.08);
  check(plants);
}
nursery.update(cat,null,'toy',0);
const lookout=new T.Group(),room=controlRoom(lookout);
room.run(1,.04,room.deck);check(lookout);
room.run(2,.04,new T.Vector3(132,0,0));
assert(!lookout.getObjectByName('Signal operators'));
console.log('Clock stairs both ways, disco balconies, orchid valves and tower streaming OK.');
