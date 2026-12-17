import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
// Run from the game root. The optional --baseline mode measures an
// unmodified R84.1 copy without requiring the new attention module.
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const paint=new Proxy(function(){return paint},{get:(_,k)=>k===Symbol.toPrimitive?()=>0:paint});
globalThis.document={createElement:()=>({getContext:()=>paint})};
globalThis.location={search:process.argv.includes('--lite')?'?quality=lite':'?quality=full'};
globalThis.Path2D=function(){return paint};
globalThis.matchMedia=()=>({matches:false});
const load=file=>import(pathToFileURL(resolve(file.split('?')[0])).href+(file.includes('?')?'?'+file.split('?')[1]:''));
const T=await load('vendor/three.module.min.js');
const {playableCat}=await load('src/bobtail.js');
const {catStride,catFeet}=await load('src/footfalls.js?v=61');
const {catIdle}=await load('src/cat-sit.js');
const {wardrobe}=await load('src/wardrobe.js');
const {mobile,packSurface}=await load('src/mobile.js?v=43.6');

const v=new T.Vector3(),a=v.clone(),b=v.clone(),c=v.clone();
function volume(mesh){
 const geo=mesh.geometry,idx=geo.index,p=geo.attributes.position;
 let ar=0;
 for(let i=0;i<(idx?.count??p.count);i+=3){
    a.fromBufferAttribute(p,idx?idx.getX(i):i);
    b.fromBufferAttribute(p,idx?idx.getX(i+1):i+1);
    c.fromBufferAttribute(p,idx?idx.getX(i+2):i+2);
    ar+=a.dot(b.cross(c));
 }
 return Math.abs(ar/6*mesh.matrixWorld.determinant());
}
const before=process.argv.includes('--baseline');
function build(i){
  const cat=playableCat(new T.Group(),i);
  if(mobile)cat.root.traverse(m=>{if(m.isMesh)packSurface(m.geometry);});
  return cat;
}
function pads(cat){
  return cat.legs.map(({hip})=>{
    const mesh=hip.children[0],p=mesh.geometry.attributes.position;
    let toe=0;
    for(let k=1;k<p.count;k++)if(p.getY(k)<p.getY(toe))toe=k;
    return {mesh,p,toe};
  });
}
// Measure the SAME lowest pad vertex in world coordinates while planted.
// Airborne travel isn't sliding. In addition to frame displacement record
// the entire length between loading and releasing that contact.
function track(cat){
  const soles=pads(cat);
  let slip=0,drift=0,low=Infinity,support=4;
  return {
    frame(z=0){
      let count=0;
      for(const s of soles){
        v.fromBufferAttribute(s.p,s.toe).applyMatrix4(s.mesh.matrixWorld);
        v.z+=z;
        const y=new T.Box3().setFromObject(s.mesh,true).min.y;
        low=Math.min(low,y);
        s.lift=Math.max(s.lift??0,y);
        if(Math.abs(y)>.00001){s.last=null;continue;}
        count++;
        if(s.last){
          slip=Math.max(slip,Math.hypot(v.x-s.last.x,v.z-s.last.z));
          drift=Math.max(drift,Math.hypot(v.x-s.origin.x,v.z-s.origin.z));
        }else s.origin=v.clone();
        s.last=v.clone();
      }
      support=Math.min(support,count);
      return count;
    },
    result(){return {slip,drift,low,support,lift:soles.map(s=>s.lift)};}
  };
}
function sit(i,hz){
  const cat=build(i),body=cat.body,torso=body.children[0],idle=catIdle(),contact=track(cat);
  let base,ratio,min=Infinity,max=0,feet=0,last=0,up=0,allDown=true,samples=0;
  for(let f=0;f<7.25*hz;f++){
    const t=f/hz,dt=1/hz,seated=idle.update(cat,dt,t<6.75);
    if(t<4.93)continue;
    body.position.y=cat.height+.012*Math.sin(t*3);
    if(seated<1)catFeet(cat,0,0);
    if(seated)idle.apply(seated,t);
    cat.root.updateMatrixWorld(true);
    const volumeNow=volume(torso);
    if(!base)base=volumeNow;
    if(seated===1)ratio=volumeNow/base;
    min=Math.min(min,volumeNow/base);max=Math.max(max,volumeNow/base);
    feet=contact.frame();samples++;
    if(seated===1&&feet<4)allDown=false;
    if(seated&&t>=6.75)up+=dt;
    last=seated;
  }
  const r={hz,ratio,min,max,samples,up,...contact.result()};
  if(!before){
    assert(r.min>.93&&r.max<1.065&&ratio>.99,JSON.stringify(r));
    assert(r.low>-.0001&&r.support>=2&&r.drift<.0001,JSON.stringify(r));
    assert(r.lift.every(y=>y>.035)&&allDown&&feet===4&&last===0&&up<=.26,JSON.stringify(r));
  }
  return r;
}
function crossing(i,run,boot=7){
  const cat=build(i),contact=track(cat),clothes=wardrobe();
  clothes.wear(cat,2,boot);
  const span=catStride(cat,run)*(1-.164+.092*run);
  let min=Infinity;
  for(let j=0;j<=120;j++){
    const phase=j/120*2*Math.PI;
    cat.body.position.y=cat.height*.819+(.006+.016*run)*(1-Math.cos(phase*2))*.34;
    cat.body.rotation.set(.064,0,.027*Math.sin(phase),'YXZ');
    catFeet(cat,phase,1,run,()=>0,span,0,1);
    clothes.follow(1/120,1,0,0);
    cat.root.updateMatrixWorld(true);
    contact.frame(j/120*span);
    min=Math.min(min,new T.Box3().setFromObject(clothes.slots[2].root,true).min.y);
  }
  clothes.clear();
  const r={run,boot,bootLow:min,...contact.result()};
  assert(r.low>-.0001&&min>-.0001&&r.drift<.0001,JSON.stringify(r));
  return r;
}
function dress(i){
  const cat=build(i),clothes=wardrobe();
  const face=cat.head.children.at(-1),original=face.geometry,p=original.attributes.position,home=p.array.slice();
  for(const hat of [0,4,7,9,12]){
    cat.ears.set(1);
    assert.notDeepEqual(home,p.array);
    clothes.wear(cat,1,hat);
    assert(cat.ears.covered&&face.geometry.index.count<original.index.count);
    assert.equal(clothes.slots[1].root.parent,cat.head);
    const cap=face.geometry.attributes.position.array.slice();
    cat.ears.set(1,1,1);
    assert.deepEqual(face.geometry.attributes.position.array,cap);
    clothes.clear();
    assert(!cat.ears.covered&&face.geometry===original);
    assert.deepEqual(p.array,home);
  }
}
const cats=[];
for(let i=0;i<5;i++){
  const result={name:build(i).root.name,sit:[15,30,60].map(hz=>sit(i,hz))};
  if(!before){
    dress(i);
    result.crossing=[0,3,7,9].flatMap(boot=>[0,.276,1].map(run=>crossing(i,run,boot)));
  }
  cats.push(result);
}
if(!before){
  const {catAttention,onCarriageway}=await load('src/cat-attention.js');
  const {inner,flyover,tube}=await load('src/city-plan.js?v=69');
  const {lawn}=await load('src/land.js?v=43.6');
  for(const road of [inner,flyover,tube]){
    const p=road.p[Math.floor(road.p.length*.5)];
    assert(onCarriageway({...p,y:lawn+p.y+.096}),road.name);
    assert(!onCarriageway({...p,y:lawn+p.y+3.9}),road.name+' upper floor');
    if(road!==inner)assert(!onCarriageway({...p,y:lawn+.064}),road.name+' wrong layer');
  }
  assert(!onCarriageway({x:81,z:-74.3,y:lawn}));
  const scene=new T.Scene(),park=new T.Group(),subject=new T.Group();
  let blocked=true;
  park.name='Parade scenery';scene.add(park);park.add(subject);
  subject.userData.animal=true;
  subject.position.set(3,0,5);
  const scan=catAttention(scene,{shops:[],cameraBlocked:(...args)=>{
    assert.equal(args[6],subject);
    return blocked;
  }});
  const cat=build(4);scene.add(cat.root.parent);
  const tick=(allowed=true)=>scan.update(cat,1/30,0,0,0,null,allowed);
  for(let j=0;j<100;j++)assert.equal(tick().yaw,0);
  blocked=false;
  for(let j=0;j<28;j++)tick();
  assert(tick().yaw>.4);
  subject.visible=false;
  for(let j=0;j<30;j++)tick();
  assert(tick().yaw<.01);
  assert.equal(tick(false).focus,0);
}
console.log(JSON.stringify({before,mobile,cats},null,1));