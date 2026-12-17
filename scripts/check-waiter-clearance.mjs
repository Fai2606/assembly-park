import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
const paint=new Proxy(function(){return paint;},{get(_,k){return k===Symbol.toPrimitive?()=>0:paint;}});
globalThis.document={createElement:()=>({getContext:()=>paint})};
globalThis.location={search:process.argv.includes('--lite')?'?quality=lite':'?quality=full'};
globalThis.Path2D=function(){return paint;};
globalThis.matchMedia=()=>({matches:false});

const {buildParade}=await import('../src/parade.js?v=57');
const scene=new T.Scene();
const {terrain}=buildParade(scene,[],[],{value:0});
const {createCat}=await import('../src/cat.js?v=57');
const player=createCat(scene,terrain,new T.Group()),eye=new T.PerspectiveCamera(75,1.6,.06,800);
player.change('calico');player.active(true);
const shops={bakery:'Cake saucer',gelato:'Ice cream saucer',tea:'Tea trolley',eggs:'Sunrise saucer'};
const step=(dt,go=0)=>{eye.fov=75;player.update(dt,eye,go,0,0);player.updateShops(dt,eye,true);};
const vec=()=>new T.Vector3();
const mat=new T.Matrix4(),inv=new T.Matrix4();
const A=vec(),B=vec(),C=vec();
const local=new T.Box3(vec().set(-2.65,.055,-2.87),vec().set(1,2.05,2.13));
const ray=new T.Ray(),hit=vec();
function line(a,b,u,v,w){
  ray.origin.copy(a);ray.direction.subVectors(b,a);
  const length=ray.direction.length();
  if(length<.00001)return false;
  ray.direction.divideScalar(length);
  if(!ray.intersectTriangle(u,v,w,false,hit))return false;
  const t=hit.distanceTo(a);return t>.00001&&t<length-.00001;
}
function crossed(a,b,c,u,v,w){
  return line(a,b,u,v,w)||line(a,c,u,v,w)||line(c,b,u,v,w)||line(u,v,a,b,c)||line(u,w,a,b,c)||line(v,w,a,b,c);
}
function tris(obj,each){
  obj.traverseVisible(mesh=>{
    if(!mesh.geometry||mesh.material.transparent)return;
    const g=mesh.geometry,pos=g.attributes.position,index=g.index;
    mat.multiplyMatrices(inv,mesh.matrixWorld);
    const pt=(v,i)=>v.fromBufferAttribute(pos,index?index.getX(i):i).applyMatrix4(mat);
    for(let i=0;i<(index?.count??pos.count);i+=3){
      pt(A,i);pt(B,i+1);pt(C,i+2);
      if(Math.max(A.y,B.y,C.y)<.055)continue;
      each(mesh);
    }
  });
}
const box=new T.Box3();
// Bin triangles around the pickup and dining area in room space. Ignore
// the expected contacts of the flippers with the handles and the wheels
// with the floor. This sweep checks non-coplanar, opaque mesh crossings.
function bins(obj){
  const cells=new Map();
  function cover(callback){
    box.makeEmpty().expandByPoint(A).expandByPoint(B).expandByPoint(C).intersect(local);
    if(box.isEmpty())return;
    for(let x=Math.floor(5*box.min.x);x<=Math.floor(5*box.max.x);x++)
    for(let y=Math.floor(5*box.min.y);y<=Math.floor(5*box.max.y);y++)
    for(let z=Math.floor(5*box.min.z);z<=Math.floor(5*box.max.z);z++)callback(10000*x+100*y+z);
  }
  for(const item of obj)tris(item,m=>{
    let record;
    cover(key=>{
      if(!cells.has(key))cells.set(key,[]);
      record??=[A.clone(),B.clone(),C.clone(),m,box.clone()];
      cells.get(key).push(record);
    });
  });
  return function check(thing,report){
    tris(thing,m=>cover(key=>{
      const candidates=cells.get(key);
      if(candidates)for(const [a,b,c,src,bounds] of candidates){
        if(!bounds.intersectsBox(box))continue;
        if(crossed(a,b,c,A,B,C))report(m,src);
      }
    }));
  };
}
for(const coat of ['calico','tuxedo','bobtail','silver','ginger']){
 player.change(coat);
 for(const [id,name] of Object.entries(shops)){
  player.active(false);player.active(true);player.visit(id);step(.033);player.walkToButton();
  const dish=scene.getObjectByName(name),room=dish.parent,waiter=room.getObjectByName('Penguin waiter'),tongue=room.getObjectByName('Lapping'),china=dish.getObjectByName('Porcelain liner');
  const label=m=>m.name||m.parent.name||m.parent.parent?.name||'mesh';
  const fixed=room.children.filter(o=>o!==waiter&&o!==dish&&o!==tongue&&o.name!=='Service plate'&&o.isMesh);
  room.updateWorldMatrix(true,true);inv.copy(room.matrixWorld).invert();
  const check=bins([...fixed,...room.children.filter(o=>Math.abs(o.position.x)>3.4&&Math.abs(o.position.z)<4)]);
  const clashes={};
  let first=null;
  for(let i=0;i<30*14;i++){
    step(1/30);

    room.updateWorldMatrix(true,true);
    const report=(m,n)=>{
      const key=label(m)+' - '+label(n);
      clashes[key]??={a:i,b:i,pt:hit.toArray().map(x=>+x.toFixed(3))};
      clashes[key].b=i;
    };
    check(waiter,report);check(dish,report);
    const moving=['Breakfast cloche','Sundae trolley','Serving shelf','Tea carriage','Cake cover'].map(n=>room.getObjectByName(n)).filter(Boolean);
    const mech=bins(moving);
    mech(waiter,report);mech(dish,report);
    const grasp=bins([china]);grasp(waiter,report);
    if(tongue.visible&&id==='tea')grasp(tongue,(m,n)=>{if(label(n)!=='Tea level')report(m,n)});
    if(waiter.userData.holding)first??=i;
    if(first&&i-first>181)break;
  }
  assert(first!==null,coat+' '+id+' no pickup');
  assert.deepEqual(clashes,{},coat+' '+id+' '+JSON.stringify(clashes));
  console.log(coat,id,'30 Hz service sweep clear');
 }
}
