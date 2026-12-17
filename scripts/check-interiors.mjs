// Run with node scripts/check-interiors.mjs [--lite]. Exercise geometry
// and interaction state in Three without rasterising the canvas textures.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';

const paint=new Proxy(function(){return paint;},{
  get(_,key){
    if(key===Symbol.toPrimitive)return ()=>0;
    if(key==='width'||key==='height')return 512;
    return paint;
  }
});
globalThis.document={createElement:()=>({getContext:()=>paint})};
globalThis.Path2D=function(){return paint;};
globalThis.location={search:process.argv.includes('--lite')?'?quality=lite':'?quality=full'};

const {operations}=await import('../src/operations.js?v=45');
const {storey,stops,place,surface,roof,bridges}=await import('../src/decks.js?v=45');
const {switches}=await import('../src/routes.js?v=45');
const {encore}=await import('../src/encore.js?v=45');
const {driftField}=await import('../src/biosphere.js?v=45');

const world=new T.Scene(),cam=new T.PerspectiveCamera(70,1.7,.16,180);
const park={lights:{sky:{night:{value:.5}}},wheel:0,distance:0,time:1};
const build=operations(world,park,()=>{});
let step;
do{step=build.next();}while(!step.done);
const base=step.value,room=world.children[0],car=new T.Group(),bear=new T.Group();
place(car.position,0,0,19.8);
let time=0;
function visit([x,z,l,a,h=0],dt=1/60){
  const height=l*storey+surface(x,z,l,h);
  place(bear.position,x,height,z);
  place(cam.position,x-4*Math.cos(a),height+2,z-4*Math.sin(a));
  cam.lookAt(bear.position.clone().add(new T.Vector3(0,1,0)));
  base.update(time+=dt,true,cam,bear,car);
}
visit(stops.atrium);
world.updateMatrixWorld(true);
const inverse=room.matrixWorld.clone().invert();
const monitors=room.children.filter(o=>o.name.startsWith('Monitor '));
assert.equal(monitors.length,3);
for(const monitor of monitors){
  const b=new T.Box3().setFromObject(monitor,true).applyMatrix4(inverse);
  assert(b.min.z> -25.6&&b.max.z< -16.34,monitor.name+' crossed a wall');
  assert(b.min.y>-.001&&b.max.y<storey-.6,monitor.name+' crossed a slab');
}
// A moulding on the outside of the octagon used to poke through both
// walls. Test in the hall frame, excluding the directory and stair landings.
const vertex=new T.Vector3(),matrix=new T.Matrix4();
// Inspect the finished hoop, glass, runner and trim, including the east
// feeds above the crossing. Protect the full span and both handrails.
room.getObjectByName('Pneumatic line · 04 to 01').traverse(m=>{
  if(!m.isMesh)return;
  matrix.multiplyMatrices(inverse,m.matrixWorld);
  const pos=m.geometry.attributes.position;
  for(let i=0;i<pos.count;i++){
    vertex.fromBufferAttribute(pos,i).applyMatrix4(matrix);
    const dy=vertex.y-storey*2;
    if(Math.abs(vertex.x)<17.1&&Math.abs(vertex.z-bridges[2])<2.04&&dy>-.55&&dy<3.35)
      assert.fail('Post crossed the floor 03 footbridge at '+vertex.toArray());
  }
});
for(const piece of room.children){
  if(!piece.isMesh||piece.isInstancedMesh)continue;
  matrix.multiplyMatrices(inverse,piece.matrixWorld);
  const pos=piece.geometry.attributes.position;
  for(let i=0;i<pos.count;i++){
    vertex.fromBufferAttribute(pos,i).applyMatrix4(matrix);
    if(Math.abs(vertex.x)>21&&vertex.y>.1&&Math.abs(vertex.z)<15.998)
      assert.fail('Hall equipment crossing into a wing at '+vertex.toArray());
  }
}
world.traverse(m=>{
  if(!m.isMesh)return;
  for(const key of ['position','normal']){
    const attr=m.geometry.attributes[key];
    if(attr)assert(attr.array.every(Number.isFinite),'Non-finite '+key+' in '+m.parent.name);
  }
});
for(const [name,stop] of Object.entries(stops)){
  visit(stop);
  if(Math.abs(stop[0])<17)continue;
  const wing=room.children.find(o=>o.name.startsWith('0'+(stop[2]+1)+'   /')&&o.scale.x===Math.sign(stop[0]));
  assert(wing?.visible,name+' room not visible');
}

// Only the occupied flight advances. Changing floors and visiting
// a different gallery cannot start the three remaining decks by accident.
const stairMeshes=room.children.filter(o=>o.isInstancedMesh&&o.name.startsWith('Escalator '));
assert.equal(stairMeshes.length,2);
for(const stair of stairMeshes){
  const other=stairMeshes.find(o=>o!==stair);
  visit(stops.stairs);
  const a=stair.instanceMatrix.array.slice(),b=other.instanceMatrix.array.slice();
  visit(stops.stairs,.37);
  assert.deepEqual(stair.instanceMatrix.array,a);
  for(const direction of [-1,1]){
    const side=Number(stair.name.split(' ')[1]);
    bear.userData.ride={direction,side,level:1,age:.4};visit(stops.stairs);
    assert.deepEqual(stair.instanceMatrix.array,a);
    bear.userData.ride.age=1.14;visit(stops.stairs);
    assert.deepEqual(other.instanceMatrix.array,b);
    const leg=a.length/3,m=stair.instanceMatrix.array;
    assert.deepEqual(m.slice(0,leg),a.slice(0,leg));
    assert.deepEqual(m.slice(2*leg),a.slice(2*leg));
    assert.notDeepEqual(m.slice(leg,2*leg),a.slice(leg,2*leg));
    bear.userData.ride=null;visit(stops.stairs);
    assert.deepEqual(stair.instanceMatrix.array,a);
  }
}
const beds=[];
world.traverse(m=>{if(m.geometry?.attributes.flowering)beds.push(m.geometry.attributes.flowering.array);});
assert.equal(beds.length,6);
const opened=()=>beds.reduce((sum,bed)=>sum+bed.reduce((s,h)=>s+h,0),0);
const entrance=[-18,0,2,Math.PI];
visit(entrance,18);
const rest=opened();
for(let i=0;i<24;i++)visit(stops.bloom,.08);
assert(opened()>rest+25,'No wave of blooms');
visit(entrance,2);
assert(opened()>rest+25,'Blooms closed immediately');
for(let i=0;i<150;i++)visit(entrance,.1);
assert(Math.abs(opened()-rest)<.01,'Flower buds did not recover');

const indicators=[],chase=[];
room.traverse(o=>{
  if(o.name.startsWith('Prism indicator '))indicators.push(o);
  if(o.name==='Prism rail lights')chase.push(o);
});
const lit=arr=>arr.filter(o=>o.visible).length;
assert.equal(indicators.length,4);
const prize=bear.userData.prize=encore();
assert.equal(prize.stage,'idle');
for(const [x,z,h] of switches)prize.contact(-17-x,z,3,h-3);
assert.equal(prize.mask,0,'Underpass lit a switch');
for(const [index,[x,z,h]] of switches.entries()){
  prize.contact(-17-x,z,3,h);visit([-17-x,z,3,Math.PI,h]);assert.equal(lit(indicators),index+1);
}
assert(lit(chase)>0,'No finale on the bridge');
for(let i=0;i<90;i++)visit(stops.prism,.1);
assert.equal(lit(indicators),4,'Lost progress after leaving the platform');
const focus=new T.Vector3();
function frames(n){
  for(let i=0;i<n;i++){
    const reveal=prize.stage==='reveal';
    prize.frame(.05,cam,bear.position,focus);
    const lens=room.worldToLocal(cam.position.clone());
    if(reveal)assert(lens.y<roof-5&&lens.z<10,'Reveal outside the atrium');
    if(!reveal&&Math.abs(lens.y-roof)<1.5)assert(prize.open===1&&Math.hypot(lens.x,lens.z)<4.5,'Blocked by shutter');
    base.update(time+=.05,true,cam,bear,car);
    assert(cam.position.toArray().every(Number.isFinite));
  }
}
frames(23);assert.equal(prize.stage,'reveal');
frames(88);assert.equal(prize.stage,'ready');
prize.contact(0,0,0,0);frames(123);assert.equal(prize.stage,'show');
world.updateMatrixWorld(true);
world.traverse(m=>{
  assert(m.matrixWorld.elements.every(Number.isFinite),m.name);
  if(m.isInstancedMesh)assert(m.instanceMatrix.array.every(Number.isFinite));
});
frames(152);assert.equal(prize.stage,'show');
frames(10);assert.equal(prize.stage,'down');
frames(110);assert.equal(prize.stage,'done');
const slow=encore();
slow.preview('encore');
const tick=dt=>slow.frame(dt,cam,bear.position,focus);
tick(4.4);slow.contact(0,0,0,0);tick(6.1);
for(let i=0;i<30;i++)tick(.26);
assert.equal(slow.stage,'show');
tick(.2);assert.equal(slow.stage,'down');
slow.interrupt();assert.equal(slow.stage,'ready');
assert(!slow.open&&slow.mask===15);
for(const name of ['Nessie','Polar bear','Reef manta'])assert(room.getObjectByName(name),name);

// Use identical initial conditions. Only one run has a passing bear.
function orbit(withBear){
  const g=new T.Group(),update=driftField(g,()=>.41);
  for(let i=0;i<90;i++)update(i/60,withBear?5+i*.069:-100,0,.79);
  const balls=g.children[0];assert.equal(balls.count,54);
  return balls.instanceMatrix.array;
}
{
  const g=new T.Group(),update=driftField(g,()=>.41);
  update(0,-100,0,0);
  const mesh=g.children[0],base=mesh.instanceMatrix.array.slice();
  for(let j=1;j<=180;j++)update(j/60,-100,0,0);
  for(let i=12;i<base.length;i+=16){
    const m=mesh.instanceMatrix.array;
    assert(Math.hypot(m[i]-base[i],m[i+2]-base[i+2])>1,'Stationary sphere');
  }
}
const before=orbit(false),after=orbit(true);
let apart=0;
for(let i=12;i<before.length;i+=16){
  const d=Math.hypot(...[i,i+1,i+2].map(j=>before[j]-after[j]));
  apart=Math.max(apart,d);
}
assert(apart>1,'Floating balls did not respond to impact');
console.log(location.search,'Monitor bounds, room geometry, visibility, blooms, four switches, finale and sphere impacts passed.');
