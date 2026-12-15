import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
const paint=new Proxy(function(){return paint;},{get(_,k){return k===Symbol.toPrimitive?()=>0:paint;}});
globalThis.document={createElement:()=>({getContext:()=>paint})};
globalThis.location={search:process.argv.includes('--lite')?'?quality=lite':'?quality=full'};
globalThis.Path2D=function(){return paint;};
globalThis.matchMedia=()=>({matches:false});
const {streetShops,frontage}=await import('../src/high-street.js?v=48');
const {belfryMap}=await import('../src/belfry.js?v=42.5');
const {catRooms}=await import('../src/cat-rooms.js?v=43.6');
const {playableCat}=await import('../src/bobtail.js?v=43.7');
// The lids move on the face while the iris remains fixed. Sample each pose
// and the intermediate frames so a hole or invalid projection cannot hide.
{
  const tabby=playableCat(new T.Group(),5);
  const eye=tabby.eyes.children[0].geometry,attr=eye.attributes;
  const heights=[];
  for(const amount of [-1,-.5,0,.5,1]){
    tabby.lids(amount);
    for(const name of ['position','uv','normal'])assert(attr[name].array.every(Number.isFinite));
    assert(attr.uv.array.every(n=>n>=0&&n<=1));
    const box=new T.Box3().setFromBufferAttribute(attr.position);
    heights.push(box.max.y-box.min.y);
  }
  assert(heights.every((h,i)=>!i||h>heights[i-1]));
  assert(heights[2]>heights[4]*.9,'eyes stay round at rest');
  tabby.root.updateMatrixWorld(true);
  const feet=tabby.legs.map(({hip})=>new T.Box3().setFromObject(hip).min.y);
  assert(feet.every(y=>Math.abs(y)<.0001),'all four paws on the ground');
}
const park=new T.Scene(),root=new T.Group(),camera=new T.PerspectiveCamera(75,16/9,.1,500);
const cat=playableCat(root,0),mark=new T.Mesh(new T.CircleGeometry(1,20));
const tower={name:'Clock tower',x:38,y:-.5,z:4,angle:.7};
const house=new T.Group();house.position.set(tower.x,tower.y,tower.z);house.rotation.y=tower.angle;tower.gallery=belfryMap(house);
const entries=[
  ['bakery',83.14,98,'Ring for cake'],['toys',59.02,98,'Dispatch train'],
  ['post',71.08,98,'Send a letter','Air mail carriage'],
  ['gelato',105.8,98,'Order gelato','Sundae trolley'],
  ['books',33.12,122,'Open the atlas','Paper midway'],
  ['records',17.03,122,'Spin the record','Turntable'],
  ['wool',194,18.03,'Weave a scarf','Woven scarf',Math.PI/2],
  ['flowers',168,-105,'Open the flower','Bloom',Math.PI]
].map(([id,x,z,badge,part,angle=0])=>({name:id,parlour:id,x,z,badge,part,y:-.5,angle}));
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
  const g=new T.Group();g.position.set(e.x,e.y,e.z);g.rotation.y=e.angle;park.add(g);frontage(g,e.parlour);
}
const shops=streetShops(park,entries);
for(const e of entries){
  const p=root.position;
  const u=Math.sin(e.angle),v=Math.cos(e.angle);
  p.set(e.x+9*u,e.y,e.z+9*v);
  const advance=()=>shops.update(1/60,camera.position,p);
  for(let j=0;j<90;j++)advance();
  assert(!rooms.check());
  assert(!shops.clear(e.x+2*v+3.5*u,e.z-2*u+3.5*v,e.y));
  assert(shops.fascia(p,-e.angle)>.95,e.name+' faces the approach');
  const {badge}=e;
  for(let j=0;j<245;j++){
    p.x-=u*.06;p.z-=v*.06;advance();p.y=shops.floor(p.x,p.z,p.y)??e.y;
    if((p.x-e.x)*u+(p.z-e.z)*v<3.95)assert(shops.clear(p.x,p.z,p.y),p.z);
    if(shops.title(p)===badge&&p.y>e.y+.16)break;
  }
  assert.equal(shops.title(p),badge);assert(p.y>e.y+.16);
  assert(shops.action(p));assert(!rooms.check());assert.equal(root.parent,park);
  const s=shops.active(p);assert(s.slot.current);
  for(let j=0;j<12;j++)advance();
  assert(s.room.getObjectByName('Service plunger').position.y<-.055);
  if(e.part){
    const prop=s.room.getObjectByName(e.part);
    const state=()=>[...prop.position,...prop.scale,...prop.quaternion,prop.visible];
    const rest=state();
    const actor={records:'zebra',wool:'sheep',flowers:'stag'}[e.name];
    const head=actor&&s.room.getObjectByName(actor).getObjectByName('Head');
    const top={records:1.355,wool:1.166,flowers:1.215}[e.name];
    const clearance=new T.Box3();
    for(let j=0;j<222;j++){
      advance();
      if(head&&j%12===0){
        s.room.updateMatrixWorld(true);
        assert(clearance.setFromObject(head,true).min.y>s.room.position.y+top*s.room.scale.y,e.name+' head clears counter');
      }
    }
    assert.notDeepEqual(state(),rest,e.name+' delivers on contact');
    for(let j=0;j<396;j++)advance();
    assert.equal(s.room.getObjectByName('Service plunger').position.y,.038);
    assert(shops.action(p));
    for(let j=0;j<12;j++)advance();
    assert(s.room.getObjectByName('Service plunger').position.y<-.055,'second cycle');
  }
  let verts=0;s.room.updateMatrixWorld(true);
  s.room.traverse(o=>{
    assert(o.matrixWorld.elements.every(Number.isFinite));
    if(o.geometry){
      const pos=o.geometry.attributes.position;
      assert(pos.array.every(Number.isFinite));
      verts+=pos.count;
    }
  });
  assert(verts>5000);console.log(e.name,verts,'vertices');
  shops.visit(p,e.parlour);assert.equal(shops.title(p),'Exit');
  let route;shops.action(p,{follow:a=>route=a});const [x,z]=route.at(-1);assert((x-e.x)*u+(z-e.z)*v>3.5);
  p.set(0,0,0);for(let i=0;i<100;i++)advance();
  assert(!s.slot.current);assert(!s.room.children.length);
}
// Cross the post office between both original shops without changing scenes.
const p=root.position;
p.set(entries[0].x,entries[0].y,98);
shops.visit(p,'bakery');
const first=shops.active(p);
p.z=105;
let clearGlass=false;
for(let j=0;j<224;j++){
  p.x=entries[0].x-j*.122;
  shops.update(1/60,camera.position,p);
  if(first.glass.opacity<.33)clearGlass=true;
}
p.set(entries[1].x,entries[1].y,98);
shops.update(1/60,camera.position,p);
const second=shops.active(p);
assert(clearGlass&&second.slot.current);
if(process.argv.includes('--lite'))assert(!first.slot.current&&first.glass.opacity>.97);
shops.release();
assert(!first.slot.current&&!second.slot.current);
assert.equal(second.glass.opacity,1);
root.position.set(...tower.gallery.point([0,.244,.62]));
assert.equal(rooms.check(),'clockwork');
rooms.open('clockwork','',camera);tick(.94);assert(!rooms.private);tick(6.3);assert(rooms.private);
assert.equal(rooms.title,'Climb to the dial');
rooms.action();tick(2);assert.equal(rooms.title,'Stop here');
rooms.action();tick(.4);rooms.action();tick(39);
assert.equal(rooms.title,'');
assert(camera.position.distanceTo(root.position)>7.95);
tick(.05,0,-1);tick(10);assert(rooms.active);tick(10);
assert(!rooms.active);assert.equal(root.parent,park);
assert(Math.abs(Math.hypot(root.position.x-tower.x,root.position.z-tower.z)-4.56)<.001);
console.log('Cat rooms - eight shops, service pads, release, climb, descent and return passed.');
