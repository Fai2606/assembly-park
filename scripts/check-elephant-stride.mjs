// node scripts/check-elephant-stride.mjs [--lite]
// Track the same physical toe, heel and centre vertices, not a changing
// lowest point or the coordinates stored in the foot solver.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
const paint=new Proxy(function(){return paint;},{get(_,k){return k===Symbol.toPrimitive?()=>0:paint;}});
globalThis.document={createElement:()=>({getContext:()=>paint})};
globalThis.location={search:process.argv.includes('--lite')?'?quality=lite':'?quality=full'};
globalThis.matchMedia=()=>({matches:false});
globalThis.Path2D=function(){return paint;};
const {meadowElephants,walks}=await import('../src/meadow-elephants.js');
const {mobile,packSurface}=await import('../src/mobile.js?v=43.6');
const {groundAt,lawn,margin}=await import('../src/land.js?v=43.6');
const {max,min,hypot,sin,cos,abs,PI}=Math;
const angle=a=>Math.atan2(sin(a),cos(a));
const hz=mobile?15:60;
function rig(ground){
  const park=new T.Group(),dynamic=new Set();
  const herd=meadowElephants(park,dynamic,()=>{},ground,[],[]);
  assert.equal(dynamic.size,2);
  if(mobile)park.traverse(n=>{if(n.isMesh)packSurface(n.geometry);});
  return {park,herd,actors:park.children};
}
const point=new T.Vector3();
function inspect(g,ground){
  const mesh=g.getObjectByName('Feet'),p=mesh.geometry.attributes.position;
  assert.equal(p.count,4*133);
  assert.equal(mesh.geometry.attributes.normal.usage,T.DynamicDrawUsage);
  assert.equal(mesh.geometry.attributes.normal.array.constructor,Float32Array);
  const feet=Array.from({length:4},()=>({rim:Array.from({length:11},()=>new T.Vector3()),previous:null,high:0}));
  const stats={frames:0,low:1,centre:0,edge:0,minFeet:4,minGap:10,maxTurn:0,maxStep:0,minBank:Infinity,pairs:0,beats:[],lifts:[]};
  const {scale,position}=g,old=position.clone();
  let yaw=g.rotation.y,atRest=0;
  function track(){
    g.updateMatrixWorld(true);
    stats.frames++;
    const arc=abs(angle(g.rotation.y-yaw));
    stats.maxTurn=max(stats.maxTurn,arc);
    if(arc>.0001)assert(position.distanceTo(old)>.23*scale.x*arc,'turns without advancing');
    yaw=g.rotation.y;old.copy(position);
    let count=0;
    for(const [i,f] of feet.entries()){
      let lo=Infinity,hi=-Infinity;
      for(let j=0;j<11;j++){
        point.fromBufferAttribute(p,133*i+(j===10?80:j)).applyMatrix4(mesh.matrixWorld);
        const h=ground(point.x,point.z);
        assert.notEqual(h,null,'unsupported sole');
        lo=min(lo,point.y-h);hi=max(hi,point.y-h);
        if(ground===groundAt)stats.minBank=min(stats.minBank,margin(point.x,point.z,true));
        f.rim[j].copy(point);
      }
      f.high=max(f.high,hi);
      for(let j=10;j<133;j++){
        point.fromBufferAttribute(p,133*i+j).applyMatrix4(mesh.matrixWorld);
        lo=min(lo,point.y-(ground(point.x,point.z)??lawn));
      }
      stats.low=min(stats.low,lo);
      const loaded=hi<4e-8;
      if(loaded){
        count++;
        if(f.last){
          stats.pairs++;
          stats.centre=max(stats.centre,f.previous[10].distanceTo(f.rim[10]));
          for(let j=0;j<10;j++)stats.edge=max(stats.edge,f.previous[j].distanceTo(f.rim[j]));
        }
        if(f.last===false)stats.beats.push(i);
      }
      if(f.previous){
        stats.maxStep=max(stats.maxStep,f.rim[10].distanceTo(f.previous[10])/scale.x);
        for(let j=0;j<11;j++)f.previous[j].copy(f.rim[j]);
      }else f.previous=f.rim.map(p=>p.clone());
      f.last=loaded;
    }
    stats.minFeet=min(stats.minFeet,count);stats.feetDown=count;
    // A fully settled four-foot stand separates two walks. Check each one
    // independently since either hind foot may initiate the next walk.
    atRest=count===4?atRest+1:0;
    if(atRest===Math.ceil(hz*.5))stats.beats.push('|');
    for(let i=0;i<4;i++)for(let j=0;j<i;j++){
      const a=feet[i].rim[10],b=feet[j].rim[10];
      stats.minGap=min(stats.minGap,hypot(a.x-b.x,a.z-b.z)/scale.x-.454);
    }
  }
  function report(){
    const order=[2,3,0,1]; // right hind, right fore, left hind, left fore
    const beats=stats.beats;
    const wrong=beats.filter((f,i)=>i&&f!=='|'&&beats[i-1]!=='|'&&f!==order[(order.indexOf(beats[i-1])+1)%4]);
    return {...stats,beats:beats.filter(f=>f!=='|').length,wrong:wrong.length,first:beats.join('').split('|').map(s=>s.slice(0,12)).join(' '),lifts:feet.map(f=>f.high)};
  }
  return {track,report};
}
const results=[];
for(const [test,ground] of [['park',groundAt],['grade',(x,z)=>.093*x-.057*z-3.3]]){
  const {herd,actors}=rig(ground),checks=actors.map(g=>inspect(g,ground));
  for(let i=0;i<=hz*53;i++){
    herd.update(i/hz,i?1/hz:0);
    for(const c of checks)c.track();
  }
  for(const [i,c] of checks.entries()){
    const stats=c.report();
    console.log(test,i,JSON.stringify(stats));results.push({test,i,...stats});
  }
}
// Interrupt both legs of a turn. Stop before the bumper or cat and finish
// settling under the hips. Then let the actor leave, in the same simulation.
for(const kind of ['cat','car','bird','lane']){
  const {herd,actors}=rig(groundAt),g=actors[0],check=inspect(g,groundAt);
  const mark=new T.Vector3(77.45,lawn,44.72);
  const lane={near:(x,z,r)=>hypot(x-mark.x,z-mark.z)<r+.65};
  const contact=kind==='car'?1.87:kind==='bird'?1.08:.62;
  const goal=mark;
  assert(!herd.contact(goal.x,goal.y+.55,goal.z,contact),'test visitor starts inside');
  let stable=0,best=0,blocked=false,prev=g.position.clone(),paused=new T.Vector3();
  for(let i=0;i<24*hz;i++){
    const on=i<19*hz;
    herd.update(i/hz,1/hz,on&&kind==='car'?goal:null,on&&kind==='cat'?goal:null,on&&kind==='bird'?goal:null,on&&kind==='lane'?lane:null);
    check.track();
    if(on&&kind!=='lane'&&herd.contact(goal.x,goal.y+.55,goal.z,contact))blocked=true;
    if(on){
      if(i>18*hz)assert.equal(check.report().feetDown,4,'waiting with a raised foot');
      if(prev.distanceTo(g.position)<1e-5)stable++;
      else stable=0;
      best=max(best,stable/hz);
      paused.copy(g.position);
    }
    prev.copy(g.position);
  }
  const moved=paused.distanceTo(g.position);
  const stats=check.report();
  console.log(kind,JSON.stringify({best,moved,blocked,...stats}));
  results.push({test:kind,best,moved,blocked,...stats});
}
for(const r of results){
  assert(r.low>-1e-6,'below grass');
  assert(r.centre<.00001&&r.edge<.00001,'sole slip');
  assert(r.minGap>.016,'feet crossed');
  assert(r.minFeet>=2,'lost support');
  assert.equal(r.wrong,0,'foot order');
  assert(r.maxStep*hz<6.85,'snatched foot');
  if(r.i!=null){
    assert(r.beats>100);
    assert(r.lifts.every(y=>y>.13));
  }else{
    assert(r.best>1.7&&r.moved>1.2,'stop and resume');
    assert(!r.blocked,'visitor inside the coat');
  }
}
const {herd,actors}=rig(groundAt),cost={vertices:0,triangles:0,meshes:0};
actors[0].traverse(n=>{if(n.isMesh){
  cost.vertices+=n.geometry.attributes.position.count;
  cost.triangles+=(n.geometry.index?.count??n.geometry.attributes.position.count)/3;cost.meshes++;
}});
const durations=[];
for(let i=0;i<2000;i++){
  const t=performance.now();herd.update(i/hz,1/hz);
  if(i>=200)durations.push(performance.now()-t);
}
durations.sort((a,b)=>a-b);
console.log(JSON.stringify({hz,perActorNoShadow:cost,msForBoth:{n:1800,median:durations[900],p95:durations[1710]}}));
