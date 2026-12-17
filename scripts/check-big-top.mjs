// Test actual meshes (including the induction cap), independently of the
// cross-sections used to fit the drivers. All finishes share one shape.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
const paint=new Proxy(function(){return paint;},{get(_,k){return k===Symbol.toPrimitive?()=>0:paint;}});
globalThis.document={createElement:()=>({getContext:()=>paint})};
globalThis.Path2D=function(){return paint;};
globalThis.location={search:process.argv.includes('--lite')?'?quality=lite':'?quality=full'};
globalThis.matchMedia=()=>({matches:false});
const {bigTop}=await import('../src/big-top.js');
function toTriangles(mesh){
  const {geometry:{attributes:{position},index}}=mesh;
  const point=i=>new T.Vector3().fromBufferAttribute(position,index?index.getX(i):i).applyMatrix4(mesh.matrix);
  const triangles=[];
  for(let i=0;i<(index?.count??position.count);i+=3){
    const tri=new T.Triangle(point(i),point(i+1),point(i+2));
    if(tri.getArea()<1e-10)continue;
    const bounds=new T.Box3().setFromPoints([tri.a,tri.b,tri.c]);
    triangles.push({tri,bounds});
  }return triangles;
}
const ray=new T.Ray(),v=new T.Vector3();
function edgeHit(a,b,{a:x,b:y,c:z}){
  ray.origin.copy(a);
  ray.direction.subVectors(b,a).normalize();
  return !!ray.intersectTriangle(x,y,z,false,v)&&v.distanceToSquared(a)<=a.distanceToSquared(b);
}
function touches(a,b){
  return edgeHit(a.a,a.b,b)||edgeHit(a.b,a.c,b)||edgeHit(a.c,a.a,b);
}

const bus=bigTop(true);bus.updateMatrixWorld(true);
const cast=bus.getObjectByName('Travelling company');
const groups={};
for(const p of cast.userData.pieces)groups[p.kind]=[];
const tri=toTriangles(cast);
let ti=0;for(let i=0;i<cast.geometry.index.count;i+=3){
 const a=cast.geometry.index.getX(i),piece=cast.userData.pieces.find(q=>a>=q.start&&a<q.end);
 const pts=[0,1,2].map(k=>new T.Vector3().fromBufferAttribute(cast.geometry.attributes.position,cast.geometry.index.getX(i+k)));
 if(new T.Triangle(...pts).getArea()>=1e-10)groups[piece.kind].push(tri[ti++]);
}
const surfaces=[...['Coachwork','Screens'].map(n=>[n,toTriangles(bus.getObjectByName(n))])];
function overlap(set,other,tag){
 let count=0;const box=new T.Box3();
 for(const a of set)for(const b of other)if(a.bounds.intersectsBox(b.bounds)&&(touches(a.tri,b.tri)||touches(b.tri,a.tri))){
   box.expandByPoint(v);count++;
 }
 assert.equal(count,0,tag+' intersections '+count+' at '+[...box.min.toArray(),...box.max.toArray()].map(x=>+x.toFixed(4)));
}
for(const [k,set] of Object.entries(groups)){
 const bounds=new T.Box3();for(const o of set)bounds.union(o.bounds);
 const clear=set.filter(t=>t.bounds.max.y>bounds.min.y+.001);
 console.log(k,[...bounds.min.toArray(),...bounds.max.toArray()].map(x=>+x.toFixed(4)));
 for(const [name,parts] of surfaces)overlap(clear,parts.filter(t=>t.bounds.max.y>bounds.min.y+.001),k+' / '+name);
 surfaces.push([k,set]);
}

function budget(){
 let v=0,t=0,draws=0;
 bus.traverseVisible(o=>{
  if(!o.isMesh)return;
  const g=o.geometry;
  v+=g.attributes.position.count;t+=(g.index?.count??g.attributes.position.count)/3;draws++;
 });
 return {v,t,draws};
}
console.log("near",budget());
const shell=surfaces[0][1];
for(let i=0;i<24;i++){
 bus.userData.roll(.455*i*Math.PI/12);
 bus.updateMatrixWorld(true);
 for(const name of ['Front wheels','Rear wheels','Swallowtails']){
  const o=bus.getObjectByName(name),m=o.isMesh?o:o.children[0];
  const ts=toTriangles({geometry:m.geometry,matrix:m.matrixWorld});
  const wall=name==='Swallowtails'?shell.filter(t=>t.bounds.max.y<3):shell.filter(t=>t.bounds.min.y<.95);
  overlap(ts,wall,name+' sample '+i);
 }
}
bus.userData.detail(6);console.log("far",budget());
assert.equal(budget().draws,1);
bus.userData.detail(9);assert.equal(budget().draws,1);
bus.userData.detail(12);assert.ok(cast.visible);
