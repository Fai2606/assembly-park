// node scripts/check-procession.mjs [--lite]
// Exercise the actual coastal fleet and distance callbacks on both lanes.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';

const paint=new Proxy(function(){return paint;},{get(_,k){return k===Symbol.toPrimitive?()=>0:paint;}});
globalThis.document={createElement:()=>({getContext:()=>paint})};
globalThis.location={search:process.argv.includes('--lite')?'?quality=lite':'?quality=full'};
globalThis.matchMedia=()=>({matches:false});
globalThis.Path2D=function(){return paint;};

const {buildTraffic}=await import('../src/traffic.js');
const {mobile,packSurface}=await import('../src/mobile.js?v=43.6');
const scene=new T.Scene(),traffic=buildTraffic(scene,[]);
const units=scene.getObjectByName('Street traffic').children.filter(v=>v.userData.roll);

const kinds=['Wooden horse','Tea express','Balancing bear','Balancing elephant','Bluefin tuna'];
const batch=name=>units.filter(v=>v.name===name);
assert.deepEqual(kinds.map(name=>batch(name).length),[2,2,3,3,2]);
assert.deepEqual(units.map(v=>v.userData.paradeOrder).filter(Number.isInteger).sort(),[0,1,2,3,4,5]);
const close=(x,y,epsilon=1e-8)=>assert.ok(Math.abs(x-y)<=epsilon,`${x} != ${y}`);
const point=new T.Vector3();
function finite(car){
  car.traverse(o=>{
    assert.ok(o.matrixWorld.elements.every(Number.isFinite));
    if(!o.isMesh)return;
    for(const a of Object.values(o.geometry.attributes))assert.ok(a.array.every(Number.isFinite),car.name);
  });
}

// Check painted trim is made of real, non-degenerate faces. Identical
// triangles, even in the reverse winding, would flicker when moving.
function faces(geo){
  const pos=geo.attributes.position,index=geo.index;
  const distinct=new Set(),p=new T.Vector3(),q=new T.Vector3(),r=new T.Vector3();
  const vertex=(v,i)=>v.fromBufferAttribute(pos,index?index.getX(i):i);
  const key=v=>v.toArray().map(t=>Math.round(t*1e6)).join(',');
  for(let i=0;i<(index?.count??pos.count);i+=3){
    vertex(p,i);vertex(q,i+1);vertex(r,i+2);
    const id=[key(p),key(q),key(r)].sort().join('/');
    assert.ok(!distinct.has(id),'Duplicate toy face '+id);distinct.add(id);
    assert.ok(q.sub(p).cross(r.sub(p)).lengthSq()>1e-17,'Collapsed face '+id);
  }
}
function toy(car){
  const horse=car.name===kinds[0],root=car.children[0];
  const pairs=root.children.filter(o=>o.name==='Wheel pair'),steam=root.children.filter(o=>o.name==='Steam');
  const body=root.children.find(o=>o.isMesh&&o.name!=='Steam');
  assert.equal(pairs.length,2);assert.equal(steam.length,horse?0:3);
  assert.equal(pairs[0].children[0].geometry,pairs[1].children[0].geometry);
  for(const m of [body,pairs[0].children[0]])faces(m.geometry);
  const bounds=new T.Box3().setFromObject(body,true);
  assert.ok(bounds.max.y<=(horse?5.06:3.03));
  assert.ok(Math.max(bounds.max.z,-bounds.min.z)<=(horse?2.62:2.74));
  assert.ok(Math.max(bounds.max.x,-bounds.min.x)<=(horse?1.14:1.25));
  const pos=body.geometry.attributes.position;
  if(horse)for(let i=0;i<pos.count;i++)if(pos.getY(i)<1.53&&pos.getZ(i)>-1.65){
    assert.ok(Math.abs(pos.getX(i))>.23&&Math.abs(pos.getZ(i))>.69,'Deck or cross axle below the horse');
  }
  const r=horse?.41:.374,period=horse?2*Math.PI*r:1/.22;
  const vapor=steam.map(o=>o.position.clone());
  assert.ok(pairs[0].position.z*pairs[1].position.z<0);
  for(let i=-6;i<=60;i++){
    const d=i*period/60;
    car.userData.roll(d);car.updateMatrixWorld(true);
    for(const axle of pairs){
      close(axle.rotation.x,d/r);
      const mesh=axle.children[0],a=mesh.geometry.attributes.position;
      const lowest=[Infinity,Infinity];
      for(let j=0;j<a.count;j++){
        point.fromBufferAttribute(a,j).applyMatrix4(mesh.matrixWorld);
        const side=point.x>0?1:0;
        lowest[side]=Math.min(lowest[side],point.y);
        if(horse)assert.ok(Math.abs(point.x)>.58,'A wheel carrier spans both hooves');
      }
      for(const y of lowest)assert.ok(y>=-1e-6&&y<=.0051,'Floating or buried wheel '+y);
    }
    for(const [k,o] of steam.entries()){
      assert.ok(o.scale.x>0&&o.position.y>2.72);
      if(i===60)close(o.position.distanceTo(vapor[k]),0);
    }
  }
}
function acrobat(car){
  const bear=car.name===kinds[2],[ball,pivot]=car.children[0].children,animal=pivot.children[0];
  const legs=bear?animal.children.filter(o=>o.name==='Balancing leg'):animal.userData.balancing.map(o=>o.h);
  const arms=animal.children.filter(o=>o.name==='Balancing arm');
  const head=animal.getObjectByName('Balancing head');
  const caster=new T.Raycaster(),dir=new T.Vector3(),centre=new T.Vector3(0,1.32,0);
  assert.equal(legs.length,bear?2:4);
  if(bear)assert.equal(arms.length,2);
  else assert.ok(animal.getObjectByName('Trunk'));
  let low=Infinity,high=-Infinity;
  for(let i=0;i<=240;i++){
    const d=22*i/240,step=d*2.65;
    car.userData.roll(d);car.updateMatrixWorld(true);
    close(ball.rotation.x,d/1.32);
    // Preserve the R80 tightrope performance independently of the new mesh.
    if(bear){
      close(pivot.rotation.x,.039*Math.sin(step*.5));close(pivot.rotation.z,.072*Math.sin(step));
      close(head.rotation.x,.117+.047*Math.cos(step*2));close(head.rotation.y,.257*Math.sin(.74*d));
      close(head.rotation.z,-.044*Math.sin(step));close(head.position.y,2.334);close(head.position.z,.246);
      for(const arm of arms){
        const side=Math.sign(arm.position.x);
        close(arm.position.x,side*.455);close(arm.position.y,1.984);
        close(arm.rotation.x,-.20+side*.215*Math.cos(step));
        close(arm.rotation.z,side*.275+.236*Math.sin(step+.63));
      }
    }
    let support=Infinity,raised=0;
    for(const leg of legs){
      if(bear){
        const side=Math.sign(leg.position.x),z=side*.158*Math.cos(step);
        close(leg.position.x,side*.268);close(leg.position.z,z);
        close(leg.position.y,Math.sqrt(1.32**2-.268**2-z*z)-1.32+.143*Math.max(0,side*Math.sin(step)));
      }
      const mesh=leg.children[0],{position,normal}=mesh.geometry.attributes;
      assert.equal(normal.usage,T.DynamicDrawUsage);
      assert.ok(normal.array instanceof Float32Array);
      let nearest=Infinity;
      for(let j=0;j<position.count;j++){
        point.fromBufferAttribute(position,j).applyMatrix4(mesh.matrixWorld);
        const r=point.distanceTo(centre);
        if(r<nearest){dir.copy(point).sub(centre).normalize();nearest=r;}
      }
      // Read the rolling triangle under the nearest pad, not the ideal sphere.
      caster.set(centre,dir);
      const gap=nearest-caster.intersectObject(ball.children[0],false)[0].distance;
      support=Math.min(gap,support);raised=Math.max(raised,gap);
    }
    low=Math.min(low,support);high=Math.max(high,support);
    if(!i||i%60===0)finite(car);
    if(i===1||i===2)assert.ok(raised>.02,'Foot failed to lift');
  }
  assert.ok(low>-.011&&high<.011,'Foot clearance '+[low,high]);
  return [low,high].map(x=>+x.toFixed(5));
}
// Measure against the two actual asphalt triangles of each cross-section,
// independently of the contact approximation. Sample both coastal lanes.
const {segments,da,roadPoint}=await import('../src/land.js?v=43.6');
const deck=[];
for(let i=0;i<segments;i++){
  const [a,b,c,d]=[[i,-1],[i+1,-1],[i+1,1],[i,1]]
    .map(([j,s])=>new T.Vector3(...roadPoint(j*da,s*5.2,.076)));
  deck.push([a,b,c],[a,c,d]);
}
const ray=new T.Ray(new T.Vector3(),new T.Vector3(0,-1,0)),hit=new T.Vector3();
function runLane(car,s){
  const points=Array.from({length:segments},(_,j)=>new T.Vector3(...roadPoint(s*j*da,s*2.18,.089)));
  const curve=new T.CatmullRomCurve3(points,true),dir=new T.Vector3(),chassis=car.children[0];
  curve.arcLengthDivisions=segments*4;
  const pairs=chassis.children.filter(o=>o.name==='Wheel pair');
  const side=car.name===kinds[0]?.781:1.031;
  let low=Infinity,high=-Infinity;
  for(let i=0;i<segments*4;i++){
    const t=i/(segments*4);
    curve.getPointAt(t,car.position);curve.getTangentAt(t,dir);
    car.rotation.set(Math.asin(dir.y),Math.atan2(-dir.x,-dir.z),0,'YXZ');
    car.userData.alignWheels(points,dir);
    car.updateMatrixWorld(true);
    for(const {position} of pairs)for(const sign of [-1,1]){
      point.set(sign*side,0,position.z).applyMatrix4(chassis.matrixWorld);
      ray.origin.copy(point);ray.origin.y+=1;
      let y=-Infinity;
      for(const tri of deck)if(Math.abs(tri[0].x-point.x)<14&&ray.intersectTriangle(...tri,false,hit))y=Math.max(y,hit.y);
      low=Math.min(low,point.y-y);high=Math.max(high,point.y-y);
    }
  }
  console.log(car.name,'lane',s,segments*16,'wheel contacts',low.toFixed(4),high.toFixed(4));
  assert.ok(low>-.025&&high<.025,'Tyre outside the asphalt tolerance');
}
for(const [i,name] of kinds.entries()){
  let summary;
  for(const [j,car] of batch(name).entries()){
    if(i<2){
      runLane(car,j?1:-1);
      car.children[0].rotation.set(0,Math.PI,0);car.children[0].position.y=0;
    }
    car.position.set(0,0,0);car.rotation.set(0,0,0);car.updateMatrixWorld(true);
    let meshes=0,triangles=0;
    car.traverse(o=>{
      if(!o.isMesh)return;
      meshes++;
      const geo=o.geometry;
      if(mobile&&geo.attributes.position.usage===T.StaticDrawUsage)packSurface(geo);
      triangles+=(geo.index?.count??geo.attributes.position.count)/3;
    });
    const contact=i<2?toy(car):i<4?acrobat(car):null;
    finite(car);
    if(i<4){
      assert.equal(meshes,[3,6,7,9][i]);
      assert.ok(triangles<=[7000,6000,3700,4300][i]);
    }
    summary=contact?{meshes,triangles,contact}:{meshes,triangles};
  }
  console.log(name,batch(name).length,summary);
}
console.log('Coastal parade OK',mobile?'Lite':'full');

// A title must not cause a named parade link to miss its subject.
const projected=units.map(v=>traffic.paradePosition(v,4.2));
for(const [i,v] of units.entries()){
  close(traffic.paradePosition(v,0).distanceTo(v.position),0);
  assert.ok(projected[i].distanceTo(v.position)>30,v.name);
}
for(let i=0;i<126;i++)traffic.update(1/30,null,null,null);
for(const [i,v] of units.entries())assert.ok(projected[i].distanceTo(v.position)<.05,v.name);
