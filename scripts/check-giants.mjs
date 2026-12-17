import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';

const paint=new Proxy(function(){return paint;},{get(_,k){return k===Symbol.toPrimitive?()=>0:paint;}});
globalThis.document={createElement:()=>({getContext:()=>paint})};
globalThis.location={search:process.argv.includes('--lite')?'?quality=lite':'?quality=full'};
globalThis.matchMedia=()=>({matches:false});
globalThis.Path2D=function(){return paint;};

const {makeCast}=await import('../src/menagerie.js?v=54');

const {mobile,packSurface}=await import('../src/mobile.js?v=43.6');


const {lake}=await import('../src/track.js?v=13');
const {lawn,landHeight,streetPlan,roadSide}=await import('../src/land.js?v=43.6');
const {casing,tube,projectRoad}=await import('../src/city-plan.js?v=69');
const {oceanLife}=await import('../src/reef.js?v=54');

const {giantSteps}=await import('../src/giant.js');
const {animalPerches}=await import('../src/flight.js?v=54');
const far=new T.Vector3(350,0,400),stop=new T.Vector3(106.9,lawn+.085,168.8);
assert(!streetPlan.nearRoad(stop.x,stop.z,2.9)&&roadSide(stop.x,stop.z)<-8);
function rig(other=false){
  const park=new T.Group(),animations=[];
  park.name='Parade scenery';
  const build=makeCast(animations,new Set());
  const giant=build(park,'saurian',[128,lawn,178],10.9,-1.34);
  const sheep=other?build(park,'sheep',far.toArray(),1.32,0):null;
  if(mobile)giant.traverse(n=>{if(n.isMesh)packSurface(n.geometry);});
  const legs=giant.children.filter(n=>n.name.endsWith(' foot')).map(o=>o.children[0]);
  const step=giantSteps(park,giant);
  return {giant,park,legs,step,animations,sheep,impact:giant.userData.pace.impact};
}
const {giant,park,legs,step,impact,animations}=rig();
assert.equal(legs.length,2);
const tracker=animalPerches(park);
const spot=giant.localToWorld(new T.Vector3(0,0,.91)),bird=spot.clone(),axis=spot.clone();
const anchor=tracker.below(spot.x,spot.y+75,spot.z,75,giant);
assert(anchor?.object.userData.mobileHead);
tracker.attach(anchor,axis);
const mark=anchor.object.worldToLocal(anchor.point.clone());
const sample=legs.map(m=>{
  const a=m.geometry.attributes;
  assert(a.normal.array instanceof Float32Array,'lite must not pack animated normals');
  let sole=-1;
  for(let i=0;i<a.position.count;i++)if(a.position.getY(i)===0){sole=i;break;}
  assert(sole>=0);
  return {m,sole,at:new T.Vector3(),lastY:100};
});
const footprints=[];
const v=new T.Vector3(),pad=new T.Vector3();
const dt=1/60;
let pulse=0,minY=Infinity,skid=0,puffs=0,peak=0;
// Two full loops. Inspect the real sole vertices and terrain, not just the rig.
for(let i=0;i<2268;i++){
  const was=impact.count;
  const kick=step(dt,'drive',stop,stop,null);
  for(const animate of animations)animate(dt*(i+1),dt,stop);
  giant.updateWorldMatrix(true,true);
  if(park.getObjectByName('Soap bubbles').visible)puffs++;
  assert(tracker.follow(bird,axis));
  assert(bird.distanceTo(v.copy(mark).applyMatrix4(anchor.object.matrixWorld))<.00001);
  if(was!==impact.count){
    assert(kick>0,'each footfall must give a close visitor one impulse');
    assert.equal(impact.side,was%2?1:-1);
    pulse++;
    footprints.push([impact.x,impact.z]);
  }
  if(impact.age>.39)assert.equal(kick,0);
  assert(Math.abs(kick)<=.0141);
  assert(Math.abs(giant.rotation.y+1.34)<=.103);
  let contact=0;
  for(const a of sample){
    const pos=a.m.geometry.attributes.position;
    v.fromBufferAttribute(pos,a.sole).applyMatrix4(a.m.matrixWorld);
    const y=v.y-lawn;
    if(y<.0001){
      contact++;
      if(a.lastY<.0001)skid=Math.max(skid,v.distanceTo(a.at));
    }
    a.lastY=y;a.at.copy(v);peak=Math.max(peak,y);
    if(i%7)continue;
    for(let j=0;j<pos.count;j++){
      if(pos.getY(j)>.15)continue;
      pad.fromBufferAttribute(pos,j).applyMatrix4(a.m.matrixWorld);
      minY=Math.min(minY,pad.y-landHeight(pad.x,pad.z));
      assert(roadSide(pad.x,pad.z)<-5.7);
      assert(!streetPlan.nearRoad(pad.x,pad.z,.06));
    }
  }
  assert(contact>0,'both feet left the ground');
  if(i%9)continue;
  const body=giant.children.find(n=>n.isMesh);
  const pos=body.geometry.attributes.position;
  for(let j=0;j<pos.count;j++)if(pos.getZ(j)<-1.15){
    pad.fromBufferAttribute(pos,j).applyMatrix4(body.matrixWorld);
    minY=Math.min(minY,pad.y-landHeight(pad.x,pad.z));
    assert(roadSide(pad.x,pad.z)<-5.7);
    assert(!streetPlan.nearRoad(pad.x,pad.z,.06));
  }
}
assert.equal(pulse,28);
assert(puffs>600);
assert(peak>1&&peak<2);
assert(skid<.0001,'planted foot slipped '+skid);
assert(minY>-.005,'foot or tail under lawn '+minY);
for(let i=0;i<14;i++)assert.deepEqual(footprints[i],footprints[i+14]);
console.log('28 impacts, max planted displacement',skid.toFixed(6),'lowest sole or tail vs terrain',minY.toFixed(6));

// Stop before starting AND interrupt a swing if a new actor enters it.
// Culling a simulated sheep for lite should not disable its safety margin.
for(const who of ['drive','cat','fly','sheep','tail'])for(const pre of [0,.557]){
  const test=rig(true),{giant,step,sheep,impact}=test;
  const [x,z]=footprints[0];
  const actor=who==='tail'?giant.localToWorld(new T.Vector3(.18,.1,-3.18)):new T.Vector3(x,lawn,z);
  const mode=who==='tail'?'cat':who;
  if(pre)step(pre,'drive',far,far,null);
  const before=giant.matrixWorld.clone();
  if(who==='sheep'){sheep.position.copy(actor);sheep.visible=false;}
  for(let i=0;i<90;i++){
    const offset=step(.033,mode,actor,mode==='drive'?actor:null,mode==='cat'?actor:null);
    assert.equal(offset,0);
    assert(giant.matrixWorld.equals(before),who+' did not yield');
  }
  assert.equal(impact.count,0);
  sheep.position.copy(far);
  for(let i=0;i<49;i++)step(.033,'drive',far,far,null);
  assert.equal(impact.count,1,'did not resume after '+who);
}
for(const mode of ['drive','cat','fly','overhead','toy','distant','below']){
  const {step,impact}=rig();
  const p=stop.clone();
  if(mode==='overhead')p.set(128,35,178);
  if(mode==='distant')p.copy(far);
  if(mode==='below')p.y=-30;
  const actual=mode==='overhead'?'fly':['distant','below'].includes(mode)?'drive':mode;
  let active=0;
  for(let i=0;i<91;i++){
    const old=impact.count;
    const a=step(.12,actual,p,actual==='drive'?p:null,actual==='cat'?p:null);
    if(old!==impact.count&&a>0)active++;
  }
  assert.equal(impact.count,8);
  assert.equal(active,['drive','cat','fly'].includes(mode)?8:0,mode);
  assert.equal(step(0,actual,p,p,null),0);
  assert.equal(impact.count,8);
}
{
  const {giant,step}=rig();
  const p=giant.localToWorld(new T.Vector3(0,3.44,.91));
  const pulse=step(1.12,'fly',p,null,null,p);
  assert(pulse>.003&&pulse<.006,'bird on the crown should get a smaller jolt');
}
console.log('Giant patrol, flight anchor, interrupted swings, safe resumption and distance response passed.');

const ocean=new T.Group(),life=oceanLife(ocean);
const pods=ocean.children.filter(w=>w.name.endsWith('whale'));
assert.deepEqual(pods.map(w=>w.name),['Blue whale'],'keep only the whale at the dive stop');
assert.equal(pods[0].scale.x,2.79);
const vertex=new T.Vector3(),sub=new T.Vector3(400,300,400);
const wake=new T.Vector3();
let minWake=Infinity,minBore=Infinity,top=-Infinity,low=Infinity,gaps=0,hits=0;
for(const w of pods){
  if(mobile)w.traverse(o=>{if(o.isMesh)packSurface(o.geometry);});
  const meshes=[];w.traverse(m=>{if(m.isMesh)meshes.push(m);});
  w.parts=meshes;
  assert.equal(meshes.length,3);
  const skin=meshes.find(o=>o.morphTargetInfluences);
  assert.equal(skin.morphTargetInfluences.length,2);
}
for(let i=0;i<=375;i++){
  const t=i/5;
  life.moveLife(t,.2,sub);
  for(const w of pods){
    w.updateMatrixWorld(true);
    for(const o of w.parts){
      const g=o.geometry;
      for(let j=i%3;j<g.attributes.position.count;j+=3){
        o.getVertexPosition(j,vertex).applyMatrix4(o.matrixWorld);
        const {x,y,z}=vertex;
        low=Math.min(low,y);top=Math.max(top,y);
        const q=projectRoad(x,z,tube,9);
        if(q&&q.end>25){
          const d=Math.hypot(q.d,y-lawn-q.y-casing.center)-casing.radius;
          minBore=Math.min(minBore,d);
          if(d<0)hits++;
        }
        // Sample the actual skinned shape against its avoidance wake,
        // including fully rolled flippers and the raised tips of the flukes.
        wake.copy(vertex);life.clearWhales(wake,y>w.position.y?-19:-40,0,0);
        const delta=Math.abs(wake.y-y);
        minWake=Math.min(minWake,delta);
        if(delta<.005)gaps++;
      }
    }
  }
}
console.log({minWake,low,top,minBore:Number.isFinite(minBore)?minBore:'outside tunnel search radius',gaps,hits});

assert.equal(hits,0,'glass tunnel breach');
assert.equal(gaps,0,'vertex outside the wake');
assert(top<lake.level-.5 && low>lake.floor+.5);
console.log('Single blue whale, fin clearances, waterline, seabed and glass tunnel passed.');
