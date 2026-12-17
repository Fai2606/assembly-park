import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
const paint=new Proxy(function(){return paint;},{get(_,k){return k===Symbol.toPrimitive?()=>0:paint;}});
globalThis.document={createElement:()=>({getContext:()=>paint})};
globalThis.location={search:process.argv.includes('--lite')?'?quality=lite':'?quality=full'};
globalThis.Path2D=function(){return paint;};
globalThis.matchMedia=()=>({matches:false});
const {meridian,stepAt,run,returnWay}=await import('../src/meridian.js?v=43.6');
const {balcony,balustrade,lightSwitch,boothWall}=await import('../src/cabaret.js?v=42.5');
const {hall,stairPoint,stair,level,booth,dancers,vinyl}=await import('../src/ballroom-plan.js?v=76');
const {clockGallery}=await import('../src/clockwork.js?v=43.6');
const {towerLift}=await import('../src/towers.js?v=50');
const {orchidHouse}=await import('../src/greenhouse.js?v=50');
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
for(const [x,z] of [[0,5],[.8,4.08],[-.8,4.08],[9.65,6.5],[11.6,0],[8.16,-6.31],[-8.55,1.5],[-7.5,6.5],[13.34,-6.52],[0,0]]){
  assert(!balustrade(x,z),[x,z].join(','));
  const s=lift.danceScale;
  const [u,v]=lift.point(z*s+lift.dance,lift.danceSide+x*s),y=lift.upper+s*balcony(x,z);
  cat.set(u,y,v);
  assert(lift.inside(cat)&&!lift.occupied(lift.danceSide+x*s,z*s+lift.dance));
  assert(Math.abs(lift.floor(u,v,y)-y-s*vinyl(Math.hypot(x,z))-(x===0&&z===0?.139:0))<1e-8);
  jobs[1](3,x===0&&z===0?1/60:.1,cat,0,null,cat);
}
const paw=disco.getObjectByName('Dance switch');
assert(paw&&paw.position.y<.139&&paw.position.y>.043);
for(let i=0;i<8;i++)jobs[1](3,0,cat,0,null,cat,cat,'cat',1/60);
assert(Math.abs(paw.position.y-.043)<1e-6);
const turnHeight=vinyl(0)*lift.danceScale;
assert(Math.abs(lift.floor(cat.x,cat.z,cat.y)-lift.upper-turnHeight-.043)<1e-6);
const origin=paw.getWorldPosition(new T.Vector3()).y;
const stage=disco.getObjectByName('Record ballroom');
assert(Math.abs(origin-stage.getWorldPosition(new T.Vector3()).y-turnHeight-.043)<1e-6,'scaled stage moved switch surface');
const trim=stage.getObjectByName('Lift surround and lanterns');
assert(trim?.children.length>=2,'the lamp and door trim are mounted above the lift');
assert(trim.children.some(n=>n.isMesh&&n.material.opacity===1),'solid foyer surround');
assert(lift.impact>0&&!lift.performing,'latch holds before the downbeat');
for(let i=0;i<5;i++)jobs[1](3,0,cat,0,null,cat,cat,'cat',1/60);
assert(!lift.performing);
jobs[1](3,0,cat,0,null,cat,cat,'cat',1/60);
assert(lift.performing,'solo did not start on release');
const platter=stage.getObjectByName('Revolving record'),groove=stage.getObjectByName('Glass rings');
const start=platter.rotation.y,begin=groove.geometry.attributes.color.array.slice();
assert(!stage.getObjectByName('Pinball score')&&!stage.getObjectByName('Mirror pinball'));
assert(!stage.getObjectByName('Return slot shutter'));
for(let i=0;i<8*60+1;i++)jobs[1](3+i/60,1/60,cat,0,null,cat);
assert(!lift.performing&&Math.abs(platter.rotation.y-start)>1);
assert(groove.geometry.attributes.color.array.some((v,i)=>Math.abs(v-begin[i])>.01));
const species=new Set(dancers.map(d=>d[2]));
assert(species.size>=11&&dancers.length>=18&&['horse','dairy','camel'].every(name=>species.has(name)));
for(const [x,z,name] of dancers){
  assert(stage.getObjectByName(name));
  assert(lift.occupied(lift.danceSide+x*lift.danceScale,lift.dance+z*lift.danceScale));
}
// Nothing from the old arcade may bar either approach to the record.
for(const [x,z] of [[5.31,2.34],[-4,2.34],[3.96,2.34],[7.57,6.88],[5.72,6.88]]){
  assert(!balustrade(x,z)&&!boothWall(x,2,z));
}
assert(stage.getObjectByName('Resident DJ')&&stage.getObjectByName('The record keeper'));
assert(balustrade(...booth)&&balustrade(hall.liftX,10.3)&&!balustrade(0,10.3));
assert(Math.abs(lift.danceSide)>7*lift.danceScale&&-lift.dance>16*lift.danceScale);
for(const s of [-1,1])for(let i=0;i<=64;i++){
  const x=i*.084*s,z=2.34;
  assert(!lift.occupied(lift.danceSide+x*lift.danceScale,lift.dance+z*lift.danceScale),'trapped at '+[x,z]);
}
// Flood the playable area around the dancers from the arch. This catches
// tiny pockets between three individually legal collision shapes.
{
  const pitch=1/16,width=30/pitch,depth=33/pitch;
  const free=new Set();
  for(let j=0;j<depth;j++)for(let i=0;i<width;i++){
    const x=i*pitch-15,z=j*pitch-12;
    if(!lift.occupied(lift.danceSide+x*lift.danceScale,lift.dance+z*lift.danceScale))free.add(j*width+i);
  }
  const seed=(20/pitch)*width+width/2;
  assert(free.delete(seed));
  const queue=[seed];
  while(queue.length){
    const i=queue.pop(),x=i%width;
    for(const j of [i-width,i+width,i-1,i+1]){
      if(Math.abs(j%width-x)<=1&&free.delete(j))queue.push(j);
    }
  }
  assert.equal(free.size,0,'isolated walkable pocket on the dance floor');
}
const sw=disco.getObjectByName('House lights');
assert(sw&&!disco.getObjectByName('Slow side')&&!disco.getObjectByName('Fast side'));
let time=12;
function visit(x,z){
  const [u,v]=lift.point(lift.dance+z*lift.danceScale,lift.danceSide+x*lift.danceScale);
  cat.set(u,lift.floor(u,v,lift.upper),v);
  assert(!lift.occupied(lift.danceSide+x*lift.danceScale,lift.dance+z*lift.danceScale),[x,z].join(','));
  for(let i=0;i<45;i++)jobs[1](time+=1/60,1/60,cat,0,null,cat);
}
for(let j=0;j<=24;j++)visit(hall.liftX*(1-j/24),14.21);
for(let j=0;j<=30;j++)visit(0,14.21-j*.245);
for(const side of [1,-1]){
  for(let j=0;j<=24;j++)visit(-side*stair.x*j/24,6.88);
  for(let j=0;j<=stair.count*4;j++){
    const [x,y,z]=stairPoint(j/4,0,side),exact=balcony(x,z,true),smooth=balcony(x,z);
    assert(Math.abs(y-smooth)<1e-6&&exact>=smooth-1e-8&&exact-smooth<.14);
    for(const r of [stair.inner,stair.outer]){
      const [u,,v]=stairPoint(j/4,r,side);
      assert(balustrade(u,v),'missing rail');
      if(!j||j===stair.count*4)assert(boothWall(u,y+1.25,v),'lamp above the rail');
    }
    visit(x,z);
  }
  assert(Math.abs(cat.y-lift.upper-level*lift.danceScale)<1e-6);
}
for(let j=-20;j<=20;j++)visit(j*.25,-9.31);
for(const s of [-1,1]){
  visit(lightSwitch[0]-1.8,lightSwitch[1]);
  visit(...lightSwitch);
  assert(s<0?lift.blackout>.95:lift.blackout<.05);
  assert(sw.position.y<0&&sw.parent.getObjectByName('Contact ring').visible);
  visit(lightSwitch[0]-1.8,lightSwitch[1]);
  assert(sw.position.y>0&&!sw.parent.getObjectByName('Contact ring').visible);
  assert(s<0?lift.blackout>.95:lift.blackout<.05,'Releasing the switch leaves the lights alone');
}
check(disco);lift.release();
assert(!disco.getObjectByName('House lights'));
const plants=new T.Group(),nursery=orchidHouse(plants,dynamic,new T.MeshBasicMaterial());
for(const [a,d] of [[-.54,-.88],[3.99,2.42],[-4.65,1.05]]){
  const [x,z]=nursery.point(a,d);
  cat.set(x,-4.46,z);
  assert(nursery.clear(x,z,cat.y));
  for(let i=0;i<15;i++)nursery.update(cat,cat,'fly',.08);
  const lit=()=>plants.getObjectsByProperty('name','Contact ring').filter(o=>o.visible).length;
  assert.equal(lit(),0,'The bird stands on an orchid valve without opening it');
  const top=nursery.floor(x,z,cat.y);
  for(let i=0;i<9;i++)nursery.update(cat,cat,'cat',1/60);
  assert.equal(lit(),1);assert(Math.abs(top-nursery.floor(x,z,cat.y)-.1)<1e-6);
  for(let i=0;i<6;i++)nursery.update(cat,cat,'fly',1/60);
  assert.equal(lit(),0);assert.equal(nursery.floor(x,z,cat.y),top);
  check(plants);
}
nursery.update(cat,null,'toy',0);
const lookout=new T.Group(),room=controlRoom(lookout);
room.run(1,.04,room.deck);check(lookout);
room.run(2,.04,new T.Vector3(132,0,0));
assert(!lookout.getObjectByName('Signal operators'));
console.log('Clock stairs both ways, record ballroom, twin curved staircases and DJ booth, orchid valves and tower streaming OK.');
