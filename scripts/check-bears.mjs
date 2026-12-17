import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';

const paint=new Proxy(function(){return paint;},{get(_,k){return k===Symbol.toPrimitive?()=>0:paint;}});
globalThis.document={createElement:()=>({getContext:()=>paint})};
globalThis.location={search:process.argv.includes('--lite')?'?quality=lite':'?quality=full'};
globalThis.matchMedia=()=>({matches:false});
globalThis.Path2D=function(){return paint;};

const {floatBear}=await import('../src/float-bear.js');
const {pedestrianBear,cabinBear}=await import('../src/ursus.js');
const {mobile,packSurface}=await import('../src/mobile.js?v=43.6');
const {Figure,bearBody,makeCast}=await import('../src/menagerie.js?v=54');
const {footfall,herdFeet}=await import('../src/footfalls.js?v=61');

function budgets(root,maxV,maxT,maxM){
  let V=0,T=0,M=0;
  root.traverseVisible(o=>{
    if(!o.isMesh)return;
    const g=o.geometry;
    if(mobile)packSurface(g);
    for(const key of ['position','color','normal'])assert(g.attributes[key].array.every(Number.isFinite),key);
    V+=g.attributes.position.count;
    T+=(g.index?.count??g.attributes.position.count)/3;
    M++;
  });
  assert(V<=maxV&&T<=maxT&&M<=maxM,JSON.stringify({V,T,M}));
  console.log(root.name,V,'vertices',T,'triangles',M,'meshes');
}

// Require positive area round each embedded eye, in projection on the cheek.
// A flipped triangle here paints a dark sliver when looking up at the animal.
for(const [species,size] of [['pig',1],['bear',1],['bear',9.9]]){
  const stage=new T.Group(),cast=makeCast([],new Set());cast.skip();cast.skip();
  const obj=cast(stage,species,[0,0,0],size,0,'watch');
  const g=obj.getObjectByName('Head').children[0].children[0].geometry;
  const pig=species==='pig',n=pig?12:size===1?10:14;
  const eyeRim=pig?7*n:12*n+2;
  const {position:p,color}=g.attributes;
  const a=new T.Vector3(),b=a.clone(),c=a.clone();
  let count=0;
  for(let i=0;i<g.index.count;i+=3){
    const [k,l,m]=g.index.array.subarray(i,i+3);
    if(![k,l,m].some(j=>j>=eyeRim&&j<eyeRim+32))continue;
    a.fromBufferAttribute(p,k);b.fromBufferAttribute(p,l);c.fromBufferAttribute(p,m);
    assert(b.sub(a).cross(c.sub(a)).x*Math.sign(a.x)>1e-6,species+' eye fold');
    count++;
  }
  assert.equal(count,80);
  if(pig){
    const body=obj.children.find(o=>o.isMesh).geometry.attributes.position;
    assert(body.getX(48)*2<.7);
    const eyeCenter=3*n;
    assert(Math.abs(p.getY(eyeCenter)-.706)<.0001);
    const gap=p.getX(eyeCenter)-p.getX(eyeCenter+n/2);
    assert(gap>.32&&gap<.34);
    const hide=new T.Color().fromBufferAttribute(color,0);
    let tips=0;
    for(let i=0;i<p.count;i++)if(p.getY(i)>.906){
      assert(hide.equals(new T.Color().fromBufferAttribute(color,i)));
      tips++;
    }
    assert(tips>6);
    // A bare pig's ears, eyes, snout and recessed nostrils share the skull.
    // Each edge must have one opposite edge except at the moving neck.
    const directed=new Set(),ix=g.index.array;
    for(let i=0;i<ix.length;i+=3){
      for(let j=0;j<3;j++){
        const edge=ix[i+j]*p.count+ix[i+(j+1)%3];
        assert(!directed.has(edge),'duplicate edge on pig head');
        directed.add(edge);
      }
    }
    let open=0;
    for(const edge of directed){
      const start=Math.floor(edge/p.count),end=edge%p.count;
      if(directed.has(end*p.count+start))continue;
      assert(start<n&&end<n,'open seam on pig head');
      open++;
    }
    assert.equal(open,n);
    const joint=obj.getObjectByName('Head'),normal=g.attributes.normal;
    const avg=a.clone(),tmp=a.clone();
    // Include the extra movement from grazing and looking around.
    for(const yaw of [-.594,.594])for(const pitch of [-.282,.31])for(const roll of [-.063,.063]){
      joint.rotation.set(pitch,yaw,roll,'YXZ');
      obj.updateMatrixWorld(true);
      for(let i=0;i<ix.length;i+=3){
        const [u,v,w]=ix.subarray(i,i+3);
        a.fromBufferAttribute(p,u);b.fromBufferAttribute(p,v);c.fromBufferAttribute(p,w);
        avg.fromBufferAttribute(normal,u).add(tmp.fromBufferAttribute(normal,v)).add(tmp.fromBufferAttribute(normal,w));
        assert(b.sub(a).cross(c.sub(a)).dot(avg)>0,'folded pig head triangle');
      }
    }
    joint.rotation.set(0,0,0);
    obj.updateMatrixWorld(true);
    budgets(obj,780,1340,3);
  }else budgets(obj,size===1?700:1100,size===1?1300:1970,2);
}
// The herd shares a silhouette. Check the rest positions before and after
// movement, including the joint vertices duplicated at the shoulder.
{
  const lawn=new T.Group(),cast=makeCast([],new Set()),patterns=new Set();
  lawn.name='Parade scenery';
  let shape;
  for(let k=0;k<10;k++){
    const pig=cast(lawn,'pig',[0,0,0],.91,0,'grazing');
    const head=pig.getObjectByName('Head').children[0].children[0];
    const pattern=Math.floor(head.geometry.attributes.hidePosition.getW(0)/2);
    const first=!patterns.has(pattern);
    patterns.add(pattern);
    const poses=[],rest=[];
    pig.traverse(o=>{
      if(!o.isMesh)return;
      const {position:p,hidePosition:q}=o.geometry.attributes;
      poses.push(p.array.slice());
      if(!q)return;
      if(mobile)packSurface(o.geometry);
      assert.equal(q.itemSize,4);
      assert(q.array instanceof Int16Array);
      assert.equal(q.count,p.count);
      for(let i=0;i<p.count;i++){
        assert.equal(Math.floor(q.getW(i)/2),pattern);
        for(let j=0;j<3;j++)assert(Math.abs(q.array[4*i+j]-16384*p.array[3*i+j])<=.5);
      }
      rest.push([q,q.array.slice()]);
    });
    shape??=poses;
    assert.deepEqual(poses,shape);
    assert.equal(rest.length,pattern?6:1);
    if(!first)continue;
    const legs=pig.children.filter(l=>l.userData.step);
    assert.equal(legs.length,4);
    const a=new T.Vector3(),b=a.clone(),c=a.clone(),avg=a.clone(),tmp=a.clone();
    for(const [run,turn] of [[0,0],[1,0],[0,.94],[0,-.94]])for(let i=0;i<72;i++){
      const phase=i*Math.PI/36,bob=turn?0:(run?.024:.007)*(1-Math.cos(2*phase));
      herdFeet(legs,'pig',phase,1,run,bob,turn?0:undefined,turn);
      for(const leg of legs){
        const {index,attributes:{position:p,normal:n}}=leg.children[0].children[0].geometry;
        for(let j=0;j<index.count;j+=3){
          const u=index.getX(j),v=index.getX(j+1),w=index.getX(j+2);
          a.fromBufferAttribute(p,u);b.fromBufferAttribute(p,v);c.fromBufferAttribute(p,w);
          avg.fromBufferAttribute(n,u).add(tmp.fromBufferAttribute(n,v)).add(tmp.fromBufferAttribute(n,w));
          assert(b.sub(a).cross(c.sub(a)).dot(avg)>0,'pig leg fold');
        }
      }
    }
    for(const [q,initial] of rest)assert.deepEqual(q.array,initial);
  }
  assert.deepEqual([...patterns].sort(),[0,1,2]);
}
const ring=new T.Group(),swim=floatBear(ring,0xfffbec,0x2286be);
ring.name='Floating bear';
budgets(ring,2100,3800,6);
const paws=ring.children[0].children.filter(o=>o.isGroup&&o.name!=='Floating head');
assert.equal(paws.length,4);
const v=new T.Vector3();
let low=Infinity,high=-Infinity;
for(let i=0;i<=1200;i++){
  swim(i/60);ring.updateMatrixWorld(true);
  for(const paw of paws){
    const m=paw.children[0],p=m.geometry.attributes.position;
    let closest=Infinity;
    for(let k=0;k<p.count;k++){
      v.fromBufferAttribute(p,k).applyMatrix4(m.matrixWorld);
      closest=Math.min(closest,Math.hypot(Math.hypot(v.x,v.z)-.947,v.y)-.332);
    }
    assert(closest>=0,'paw or claw inside the tube');
    if(paw.name==='Resting paw'){
      low=Math.min(low,closest);high=Math.max(high,closest);
      assert(closest<.015,'forearm lifted off the ring');
    }
  }
}
console.log('Tube clearance',low.toFixed(4),high.toFixed(4));
const car=cabinBear();
budgets(car.bay,2400,3860,8);
// Neither hock may overlap a receiver mounted to the chassis.
const driver=car.pilot.children[0].children.find(o=>o.isMesh).geometry;
const triangle=new T.Triangle();
for(const sign of [-1,1]){
  const receiver=new T.Box3().setFromCenterAndSize(new T.Vector3(sign*.404,.148,-.55),new T.Vector3(.153,.292,.222));
  for(let i=0;i<driver.index.count;i+=3){
    const [a,b,c]=driver.index.array.subarray(i,i+3);
    triangle.a.fromBufferAttribute(driver.attributes.position,a);
    triangle.b.fromBufferAttribute(driver.attributes.position,b);
    triangle.c.fromBufferAttribute(driver.attributes.position,c);
    assert(!receiver.intersectsTriangle(triangle),'pilot inside receiver');
  }
}
for(let i=0;i<=240;i++){
  car.nod(Math.sin(Math.PI*i/120),i/30);car.bay.updateMatrixWorld(true);
  car.bay.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)));
}

// Drive the public Motorist API. Check the soles in world space after
// bob, roll, crouch, jump, swim and landing, across two complete cycles.
const ranges=bearBody(new Figure(new T.Group()),0xffffff,'driver');
for(const gait of ['walk','run','jump','swim','press']){
  const {root,pose}=pedestrianBear();
  root.visible=true;root.children.at(-1).visible=false;
  const mesh=root.children[0].children.find(o=>o.isMesh);
  const {position:p,normal}=mesh.geometry.attributes;
  if(gait==='walk')budgets(root,1300,2250,4);
  else if(mobile)packSurface(mesh.geometry);
  assert.equal(p.usage,T.DynamicDrawUsage);
  assert.equal(normal.usage,T.DynamicDrawUsage);
  const weight=gait==='walk'?.36:gait==='run'?1:0,run=weight===1?1:0;
  const span=(.78+.41*run)*root.scale.x;
  const rest=p.array.slice(),prev=new Map();
  for(let i=0;i<=240;i++){
    const step=i?span/120:0,t=i/60,phase=i/120*Math.PI*2;
    const jump=gait==='jump'?Math.max(0,Math.sin(t*Math.PI)):0;
    const down=gait==='press'?.5-.5*Math.cos(Math.PI*t):0;
    root.position.z=weight?span*i/120:0;
    pose(t,weight?step:0,weight,jump,gait==='swim'?1:0,0,down,down);
    root.updateMatrixWorld(true);
    assert(p.array.every(Number.isFinite)&&normal.array.every(Number.isFinite));
    for(const leg of ranges){
      const {lift}=footfall(phase,leg.s,leg.fore,run,false,{});
      const {first,end,claws,last}=leg;
      assert.deepEqual(p.array.subarray(3*end,3*claws),rest.subarray(3*end,3*claws));
      const planted=jump<1e-8&&(!weight||lift<1e-8);
      for(let k=first;k<last;k++){
        v.fromBufferAttribute(p,k).applyMatrix4(mesh.matrixWorld);
        assert(v.y>=-1e-5,gait+' under floor');
        if(planted&&k<first+8)assert(Math.abs(v.y)<1e-5,gait+' planted sole');
        if(weight&&k===first){
          if(planted&&prev.has(leg))assert(Math.abs(prev.get(leg)-v.z)<.00001,gait+' slipping');
          if(planted)prev.set(leg,v.z);else prev.delete(leg);
        }
      }
    }
  }
}
// A soft normal can mask a folded triangle until the camera goes past it.
const walker=pedestrianBear(),skin=walker.root.children[0].children.find(o=>o.isMesh).geometry;
assert.equal(walker.shadow,walker.root.children.at(-1));
const {position,normal}=skin.attributes,faces=[];
for(let i=0;i<skin.index.count;i+=3){
  const face=skin.index.array.subarray(i,i+3);
  if(ranges.some(leg=>face.every(k=>k>=leg.first&&k<leg.claws)))faces.push(face);
}
assert(faces.length>0);
const a=new T.Vector3(),b=a.clone(),c=a.clone(),n=a.clone();
for(const gait of ['walk','run','press','jump','float','eat','nod']){
  for(let i=0;i<1440;i++){
    const t=i/60,w=gait==='run'?1:gait==='walk'?i/1440:Math.sin(i*.0018)**2;
    walker.pose(t,.031,w,gait==='jump'?.9:0,gait==='float'?1-w:0,
      gait==='eat'?1:0,gait==='nod'?1:0,gait==='press'?1:0);
    for(const [j,k,l] of faces){
      n.fromBufferAttribute(normal,j).add(a.fromBufferAttribute(normal,k)).add(b.fromBufferAttribute(normal,l));
      a.fromBufferAttribute(position,j);b.fromBufferAttribute(position,k);c.fromBufferAttribute(position,l);
      if(!(b.sub(a).cross(c.sub(a)).dot(n)>0))assert.fail(gait+' limb fold at frame '+i);
    }
  }
}
console.log('Bear and pig checks passed',mobile?'Lite':'Full');
