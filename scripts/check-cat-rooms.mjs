import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
const paint=new Proxy(function(){return paint;},{get(_,k){return k===Symbol.toPrimitive?()=>0:paint;}});
globalThis.document={createElement:()=>({getContext:()=>paint})};
globalThis.location={search:process.argv.includes('--lite')?'?quality=lite':'?quality=full'};
globalThis.Path2D=function(){return paint;};
globalThis.matchMedia=()=>({matches:false});
const {catRooms}=await import('../src/cat-rooms.js?v=38');
const {playableCat}=await import('../src/bobtail.js?v=38');
const park=new T.Scene(),root=new T.Group(),camera=new T.PerspectiveCamera(75,16/9,.1,500);
const cat=playableCat(root,0),mark=new T.Mesh(new T.CircleGeometry(1,20));
const tower={name:'Clock tower',x:38,y:-.5,z:4,angle:.7};
const entries=['bakery','toys'].map((id,j)=>({name:id,parlour:id,x:87.16-24.12*j,z:98,y:-.5,angle:0}));
park.add(root);root.add(mark);
const rooms=catRooms(park,{shops:[tower,...entries]},root,mark,[]);
const tick=(t,pedal=0,turn=0)=>{
  for(let j=0;j<Math.round(t*60);j++){
    rooms.update(1/60,camera,cat,pedal,turn);
    assert([...camera.position,...camera.quaternion,...root.position].every(Number.isFinite));
    if(!rooms.active)break;
  }
};
for(const e of entries){
  root.position.set(e.x,e.y,e.z+3.31);
  assert.equal(rooms.check(),e.parlour);
  rooms.open(e.parlour);tick(.1);
  const site=root.parent;
  assert.notEqual(site,park);
  assert.equal(rooms.title,'Exit');
  const count=site.children.length;
  site.updateMatrixWorld(true);
  let verts=0;
  site.traverse(o=>{
    assert(o.matrixWorld.elements.every(Number.isFinite));
    if(o.geometry){
      const pos=o.geometry.attributes.position;
      assert(pos.array.every(Number.isFinite));
      verts+=pos.count;
    }
  });
  assert(verts>5000);console.log(e.name,verts,'vertices');
  tick(e.parlour==='bakery'?1.72:.9,1);
  assert.equal(rooms.title,e.parlour==='bakery'?'Ring for cake':'Dispatch train');
  assert(root.position.y>.11,'feet should rest on the pad');
  rooms.action();tick(5);
  assert(rooms.active);
  rooms.reverse();tick(2.65,1);
  assert(!rooms.active);
  assert.equal(root.parent,park);
  assert.equal(site.children.length,count-2);
  assert.equal(root.position.x,e.x);assert(root.position.z>e.z+4.8);
  rooms.open(e.parlour);tick(.12);rooms.action();tick(.12);assert(!rooms.active);
}
rooms.open('clockwork');tick(3);
assert.equal(rooms.title,'Climb to the dial');
rooms.action();tick(2);assert.equal(rooms.title,'Stop here');
rooms.action();tick(.4);rooms.action();tick(39);
assert.equal(rooms.title,'Tube to street');
assert(camera.position.distanceTo(root.position)>8);
rooms.action();tick(10);assert(rooms.active);tick(4);
assert(!rooms.active);assert.equal(root.parent,park);
assert(Math.abs(Math.hypot(root.position.x-tower.x,root.position.z-tower.z)-3.38)<.001);
console.log('Cat rooms - both entrances, service pads, release, climb, descent and return passed.');
