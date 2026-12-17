// node scripts/check-gate-clearance.mjs [--lite]
// Check the physical slot against the complete shaft, not just the facade.
import * as T from '../vendor/three.module.min.js';
import assert from 'node:assert/strict';
const paint=new Proxy(function(){return paint;},{get:(_,k)=>k===Symbol.toPrimitive?()=>0:paint});
globalThis.document={createElement:()=>({getContext:()=>paint})};
globalThis.Path2D=function(){return paint;};
globalThis.location={search:process.argv.includes('--lite')?'?quality=lite':'?quality=full'};
globalThis.matchMedia=()=>({matches:false});
const {receiving}=await import('../src/arrivals.js?v=54');
const {exchange}=await import('../src/exchange.js?v=54');
const {hatch,hall,aperture}=await import('../src/passage.js?v=45');
const scene=new T.Group(),shaft=new T.Group(),room=new T.Group();
scene.add(shaft,room);
shaft.position.copy(hatch);room.position.copy(hall);room.rotation.y=Math.PI/2;
for(const step of exchange(shaft,[])){}
const gen=receiving(room);
let update=gen.next();while(!update.done)update=gen.next();
const slider=room.getObjectByName('Receiving lock');
const [a,b]=slider.children;
scene.updateMatrixWorld();
const local=slider.matrixWorld.clone().invert(),mat=new T.Matrix4();
const v=(x,y,z)=>new T.Vector3(x,y,z);
const slot=new T.Box3(v(-14.301,.002,-.45),v(14.301,8.6,.45));
const top=new T.Box3(v(-14.301,8.6,-.282),v(14.301,10.681,.282));
// Ignore the existing floor chevrons (top .11 m).
const road=new T.Box3(v(-6.34,.12,-8.5),v(6.34,6,2.5));
function check(root,boxes){
  const triangle=new T.Triangle(),box=new T.Box3();
  let hits=0,n=0;
  root.traverse(o=>{
    if(!o.isMesh)return;
    const {index,attributes:{position}}=o.geometry;
    mat.multiplyMatrices(local,o.matrixWorld);
    const at=(v,i)=>v.fromBufferAttribute(position,index?index.getX(i):i).applyMatrix4(mat);
    for(let i=0;i<(index?.count??position.count);i+=3){
      at(triangle.a,i);at(triangle.b,i+1);at(triangle.c,i+2);
      box.makeEmpty().expandByPoint(triangle.a).expandByPoint(triangle.b).expandByPoint(triangle.c);
      n++;
      for(const volume of boxes)if(volume.intersectsBox(box)&&volume.intersectsTriangle(triangle)){
        if(hits++<4)console.error('Obstruction',o.parent.name,i,triangle.a.toArray(),triangle.b.toArray(),triangle.c.toArray());
      }
    }
  });
  assert.equal(hits,0,'Clearance violated');
  return n;
}
const distances=[];
for(let i=-160;i<=220;i++)distances.push(i/10);
let count=0;
for(const d of [...distances,...distances.reverse()]){
  update.value(0,d,null);
  assert.equal(a.position.x,-7.22*aperture(d));
  assert.equal(b.position.x,7.22*aperture(d));
  count++;
}
update.value(0,0,null);
scene.updateMatrixWorld();
const full=check(scene,[road]);
const travel=check(slider,[new T.Box3(v(-15,0,.451),v(15,11,1)),new T.Box3(v(-15,0,-1),v(15,11,-.451))]);
slider.removeFromParent();
const fixed=check(scene,[slot,top]);
console.log(location.search,{count,full,travel,fixed},'Road and both pockets clear.');