import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
const lite=process.argv.includes('--lite');
const paint=new Proxy(function(){return paint;},{get(_,k){return k===Symbol.toPrimitive?()=>0:paint;}});
globalThis.document={createElement:()=>({getContext:()=>paint})};
globalThis.location={search:'?quality='+(lite?'lite':'full')};
globalThis.Path2D=function(){return paint;};globalThis.matchMedia=()=>({matches:lite});
const {buildParade}=await import('../src/parade.js?v=57');
const {createCat}=await import('../src/cat.js?v=57');
const scene=new T.Scene(),{terrain}=buildParade(scene,[],[],{value:0});
const player=createCat(scene,terrain,new T.Group()),eye=new T.PerspectiveCamera(75,lite?.54:1.6,.06,800);
player.change('calico');player.active(true);
const hz=lite?30:60;
function run(n=1,go=0){
  for(let i=0;i<n;i++){
    eye.fov=75;player.update(1/hz,eye,go,0,0);player.updateShops(1/hz,eye,true);eye.updateMatrixWorld();
    assert.ok(player.position.toArray().every(Number.isFinite));
  }
}
const shops=terrain.shops.filter(g=>g.glazing?.compact);

// Probe moving vertices in the local shop axes against the working faces.
// These guards do not replace a rendered sweep (in particular for triangles
// crossing an edge with both vertices outside the guard).
const tmp=new T.Vector3(),mat=new T.Matrix4(),inv=new T.Matrix4();
function vertices(room,part,fn){
  room.updateWorldMatrix(true,true);part.updateWorldMatrix(true,true);inv.copy(room.matrixWorld).invert();
  part.traverseVisible(n=>{
    if(!n.geometry||!n.isMesh)return;
    const a=n.geometry.attributes.position;mat.multiplyMatrices(inv,n.matrixWorld);
    for(let i=0;i<a.count;i++){tmp.fromBufferAttribute(a,i).applyMatrix4(mat);fn(tmp,n);}
  });
}
const hit={};
function report(t,name,p){
  const data=hit[name]??={first:t.toFixed(2),point:p.toArray().map(x=>+x.toFixed(3)),count:0};
  data.last=t.toFixed(2);data.count++;
}
function enter(id){
  player.visit(id);run(hz);
  const room=scene.getObjectByName(id);
  assert.ok(room,id);
  room.updateWorldMatrix(true,true);
  return room;
}
function tap(room,x,z,y=.231){
  const uv=room.localToWorld(new T.Vector3(x,y,z)).project(eye);
  player.pick(eye,uv.x,uv.y);
}
{
  const room=enter('china');
  const trunks=[];room.traverse(n=>{if(n.name==='Trunk')trunks.push(n);});
  for(const [i,r] of [.164,.211,.127].entries()){
    tap(room,(i-1)*1.923,-.873,1.204+r*.81);
    for(let t=0;t<4*hz;t++){
      run(1);
      vertices(room,trunks[i],(p)=>{
        const {y,z}=p,x=p.x-(i-1)*1.923;
        if(y>1.098&&y<1.203&&z> -1.149&&z<-.67&&x>-.78&&x<.21)report(t/hz,'through shelf '+i,p);
        if(y<1.314&&y>1.131&&Math.abs(x+.111)<.061&&z> -1.49&&z< -1.125)report(t/hz,'through socket '+i,p);
        const slider=room.getObjectByName('Cup slide '+i);
        if(Math.hypot(y-1.266,z-slider.position.z)<.033&&Math.abs(x)<.217)report(t/hz,'through rail '+i,p);
        const cup=room.getObjectByName('Cup '+(i+1));
        if(y>cup.position.y+.019&&y<cup.position.y+1.57*r&&Math.hypot(p.x-cup.position.x,z-cup.position.z)<.87*r)report(t/hz,'inside cup '+i,p);
      });
    }
  }
}
for(const coat of ['calico','ginger','tuxedo','silver','bobtail']){
 player.change(coat);
 const room=enter('salon');
 for(let j=0;j<3;j++){
  player.cross();
  for(let t=0;t<5*hz;t++){
   run(1);
   const lift=room.getObjectByName('Hydraulic salon chair').position.y;
   const y0=room.getObjectByName('Bakelite dryer').position.y;
   const test=(p,n)=>{
    const {x,y}=p,z=p.z-.521,r=Math.hypot(x,z),dy=y-lift;
    if(y>y0&&Math.hypot(r,(y-y0)*.98)>.664&&r<.725)report(t/hz,'dryer '+coat+' '+j,p);
    if(y>y0-.045&&y<y0+.045&&r>.648&&r<.737)report(t/hz,'rim '+coat,p);
    if(dy>.103&&dy<.706&&Math.abs(x)<.56&&z<-.762&&z>-.959)report(t/hz,'back '+coat,p);
    if(Math.hypot(Math.abs(x)-.719,dy-.353)<.073&&z>-.207&&z<.393)report(t/hz,'armrest '+coat,p);
   };
   vertices(room,player.root,test);
   vertices(room,room.getObjectByName('Cut '+j),test);
  }
 }
 const f=enter('fruit');player.cross();
 for(let i=0;i<hz*6.2;i++){
   run(1);
   const walls=f.getObjectByName('Fruit hamper'),top=.221+walls.scale.y*1.269;
   if(!walls.visible)continue;
   vertices(f,player.root,p=>{
     const {x,y}=p,z=p.z-.247;
     if(y<top&&y>.221&&((Math.abs(x)>=.998&&Math.abs(x)<1.085&&Math.abs(z)<1.015)||(Math.abs(z)>1.009&&Math.abs(z)<1.093&&Math.abs(x)<1.03)))report(i/hz,'box '+coat,p);
     if(Math.abs(y-top)<.037&&Math.abs(z)<1.09&&Math.abs(f.getObjectByName('Box lid').rotation.z)<.04)report(i/hz,'lid '+coat,p);
   });
 }
}
assert.deepEqual(hit,{});
console.log('14, 23, 34 clearance checks passed',hz,'Hz');