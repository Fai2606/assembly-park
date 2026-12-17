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
const parked=new T.Group();
const player=createCat(scene,terrain,parked),eye=new T.PerspectiveCamera(75,lite?.54:1.6,.06,800);
player.change('calico');player.active(true);
const hz=lite?30:60;
function run(n=1,go=0){
  for(let i=0;i<n;i++){
    eye.fov=75;player.update(1/hz,eye,go,0,0);player.updateShops(1/hz,eye,true);eye.updateMatrixWorld();
    assert.ok(player.position.toArray().every(Number.isFinite));
  }
}
const shops=terrain.shops.filter(g=>g.glazing?.compact);
assert.ok(shops.some(g=>g.parlour==='carpet')&&shops.some(g=>g.parlour==='typewriter'));
for(const s of shops)assert.equal(s.width,7.98);
const key=(key,code=key,repeat=false)=>!!player.shopKey({key,code,repeat});
player.visit('typewriter');run(hz);
const room=scene.getObjectByName('typewriter'),page=room.getObjectByName('Typed page');
room.updateWorldMatrix(true,true);
const text=()=>page.userData.text;
const input='QWERTYUIOPASDFGHJKLZXCVBNM';
assert.equal(key('w','KeyW'),false);
assert.equal(key('Enter'),true);
assert.equal(player.door,'Finish');
for(const c of input){assert.ok(key(c.toLowerCase(),'Key'+c));run(3);}
assert.equal(text().replaceAll('\n',''),input);
assert.ok(key('a','KeyA',true));assert.equal(text().replaceAll('\n',''),input);
key('Backspace');key(' ','Space');key('Enter');key('w','KeyW');
assert.ok(text().endsWith('VBN \nW'));
while(text().length)key('Backspace');
assert.equal(key('Escape'),true);
assert.equal(key('e','KeyE'),false);
function tap(x,z){
  // Aim at the surface of the key in world space and exercise actual picking,
  // route braking and paw placement. Keep the selected key inside the frustum.
  const point=room.localToWorld(new T.Vector3(x,.204,z));
  if(player.door!=='Finish'){player.cross();run(3);}
  const start=eye.matrixWorld.clone();
  eye.updateMatrixWorld();const uv=point.project(eye);assert.ok(Math.abs(uv.x)<1&&Math.abs(uv.y)<1);
    player.pick(eye,uv.x,uv.y);run(3*hz);
  assert.ok(start.equals(eye.matrixWorld));
  const v=room.worldToLocal(player.position.clone());
  assert.ok(Math.hypot(v.x-x,v.z-z)<.03,JSON.stringify({x,z,actual:v}));
}
for(let i=0;i<6;i++){
  tap((i-4.5)*.708,-.77);assert.equal(text(),input.slice(0,i+1));
}
tap(.354,-.77);assert.equal(text(),'QWERTYY');
tap(3.186,-.77);assert.equal(text(),'QWERTYYP');
tap(-3.186,-.77);assert.equal(text(),'QWERTYYPQ');
tap(-2.48,1.424);tap(0,1.424);tap(2.48,1.424);tap(0,.688);
assert.equal(text(),'QWERTYYP \nV');
console.log('05',hz,'Hz, full alphabet, repeat, edit, QWERTY by paw, direct travel P to Q, newline');
// A stationary paw may preview a letter indefinitely. A drag across
// several caps types exactly one letter on release. Cancel never prints.
const pointer=(name,stage)=>{
  const x=('QWERTYUIOP'.indexOf(name)-4.5)*.708;
  const uv=room.localToWorld(new T.Vector3(x,.204,-.77)).project(eye);
  assert(player.typePointer(eye,uv.x,uv.y,stage));
};
const before=text(),keys=room.getObjectByName('Ivory keys');
pointer('T','down');run(2*hz);
assert.equal(keys.userData.selected,'T');assert.equal(text(),before);
pointer('P','move');run(2*hz);
assert.equal(keys.userData.selected,'P');assert.equal(text(),before);
pointer('P','up');run(hz);
assert.equal(text(),before+'P');
pointer('P','down');run(hz);pointer('P','up');run(hz);assert.equal(text(),before+'PP');
pointer('Q','down');run(3*hz);pointer('Q','cancel');run(hz);assert.equal(text(),before+'PP');
assert.equal(keys.userData.selected,'Q');
pointer('Y','down');pointer('Y','up');run(2*hz);assert.equal(text(),before+'PPY');
console.log('05 hold, drag, release, repeat, cancel, fast click passed');
player.visit('carpet');run(hz);
assert.equal(key('Enter'),false);
for(const coat of ['calico','ginger','tuxedo','silver','bobtail']){
  player.change(coat);player.visit('carpet');run(hz);
  assert.equal(player.door,'Ride');
  const carpet=scene.getObjectByName('carpet'),spool=carpet.getObjectByName('Flying kilim');
  carpet.updateWorldMatrix(true,true);
  player.cross();
  const gap=()=>carpet.worldToLocal(player.position.clone()).distanceTo(spool.position);
  for(let i=0;i<3*hz;i++){
    run(1);
    if(i>hz&&spool.userData.phase==='lift')assert(gap()<.095,'rider slipped on takeoff '+gap());
  }
  assert.equal(player.door,'Land');
  run(hz,1);
  const pos=()=>carpet.worldToLocal(player.position.clone());
  assert(pos().z<-.46,JSON.stringify(pos()));
  player.jump();run(hz);assert(spool.position.y>2.46,spool.position.y);
  assert(pos().distanceTo(spool.position)<.038);
  if(coat!=='ginger'){
    // Try both sides of the opening. Reserve the usual grass landing
    // for the player's car on one run.
    const angle=coat==='silver'?.097:coat==='bobtail'?-.097:0;
    parked.visible=coat==='tuxedo';
    if(parked.visible)parked.position.copy(carpet.localToWorld(new T.Vector3(-3.65,0,16.52)));
    player.pan(Math.PI+angle,0);run(12);
    const states=new Set();
    let elapsed=0,airborne=0,drop=0,launched=0,top=0;
    for(let j=0;j<21*hz;j++){
      const phase=spool.userData.phase;
      states.add(phase);
      if(phase==='street'){
        if(!airborne){player.jump();player.pad({force:.93,heading:Math.PI/2,touch:true,freeLook:true});}
        airborne++;if(airborne===3*hz)player.releasePad();
      }
      if(['street','home','out'].includes(phase)){
        assert(gap()<.046,'rider gap '+gap());
        if(pos().z>3.89)elapsed+=1/hz;
        if(phase==='out'&&pos().z>2.63&&pos().z<5.21){
          // Full width of the rug including knots through the moving door.
          assert(Math.abs(pos().x)+.93<1.43);
          assert(pos().y+.033<1.38);
        }
        if(phase==='street')assert(pos().y>3&&Math.abs(pos().x)<11.73);
      }
      if(phase==='away'){
        top=Math.max(top,spool.position.y);launched=Math.max(launched,pos().y);
        if(pos().y<.13)drop++;
      }
      run(1,phase==='flying'?1:0);
    }
    assert.deepEqual([...states],['flying','out','street','home','away','ready']);
    assert(airborne>9*hz&&elapsed>10&&elapsed<20&&launched>2.5&&drop&&top>45);
    assert(pos().y<.12&&pos().z>16.28);
    if(parked.visible)assert(parked.position.distanceTo(player.position)>2.19,'avoid the car');
    console.log('12',coat,pos().toArray().map(n=>n.toFixed(2)),'door, flight, ejection, walkable landing',elapsed.toFixed(2));continue;
  }
  player.cross();
  for(let i=0;i<4*hz;i++){
    run(1);
    if(spool.userData.phase==='land')assert(gap()<.17,'rider slipped on descent '+gap());
  }
  assert.equal(player.door,'Enter',JSON.stringify(pos()));
  assert.equal(spool.userData.phase,'ready');
  console.log('12',coat,'free flight, lift, landing, exit OK');
}
// No dismount on traffic. With every site occupied the rider gets
// steering back over the road, then takes the next clear approach.
player.visit('carpet');run(hz);player.cross();run(3*hz);player.pan(Math.PI,0);
const rug=scene.getObjectByName('carpet').getObjectByName('Flying kilim');
const blocked=terrain.blocked;
let diverted=false,piloted=false;
try{
  for(let i=0;i<39*hz;i++){
    const state=rug.userData.phase;
    if(!diverted&&state==='home')terrain.blocked=()=>true;
    if(state==='retry'){diverted=true;terrain.blocked=blocked;}
    if(diverted&&state==='street')piloted=true;
    if(state==='away')assert(piloted,'released into an obstruction');
    if(state==='ready'&&piloted)break;
    run(1,state==='flying'?1:0);
  }
}finally{terrain.blocked=blocked;}
assert(diverted&&piloted&&rug.userData.phase==='ready','no stuck landing');
console.log('12 blocked landing, retry, recovery passed');
player.visit('carpet');run(hz);player.cross();run(2*hz);
player.visit('typewriter');run(hz);assert.equal(player.door,'Type');
player.cross();assert.equal(player.door,'Finish');player.visit('bakery');run(hz);
assert.equal(key('w','KeyW'),false);
console.log('Travel and input release OK');