import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
const paint=new Proxy(function(){return paint;},{get(_,k){return k===Symbol.toPrimitive?()=>0:paint;}});
globalThis.document={createElement:()=>({getContext:()=>paint})};
globalThis.location={search:process.argv.includes('--lite')?'?quality=lite':'?quality=full'};
globalThis.Path2D=function(){return paint;};
globalThis.matchMedia=()=>({matches:false});

const {buildParade}=await import('../src/parade.js?v=51');
const scene=new T.Scene();
const {terrain}=buildParade(scene,[],[],{value:0});
const list=terrain.addresses;
const {createExplorers}=await import('../src/explore.js?v=51');
globalThis.window={addEventListener(){}};
document.addEventListener=()=>{};document.getElementById=()=>paint;
if(!scene.getObjectByName('Polar Lagoon')){const lagoon=new T.Group();lagoon.name='Polar Lagoon';scene.add(lagoon);}
terrain.observatory??={hover(){}};
const game=createExplorers(scene,terrain,paint,null,null,{gate:{leave(){}}});
const eye=new T.PerspectiveCamera(75,location.search==='?quality=lite'?390/844:16/9,.07,900);
game.setMode('drive');
const body=scene.getObjectByName('Meadow roadster');
const {mobile,packSurface}=await import('../src/mobile.js?v=43.6');
if(mobile)body.traverse(n=>{if(n.isMesh)packSurface(n.geometry);});
const works=terrain.paintworks,site=list.find(a=>a.driveIn),normal=new T.Vector3();
const dt=mobile?1/30:1/60;
function run(seconds,key){
  if(key)game.key({code:key});
  for(let i=0;i<Math.round(seconds/dt);i++){
    game.update(dt,eye);
    assert(eye.position.toArray().every(Number.isFinite));
    if(works.active){
      assert(!terrain.blocked(...eye.position.toArray(),.085,true,null,false),'Spray camera inside solid geometry');
      assert(eye.position.distanceTo(body.position)>4,'Camera should show the entire car');
    }
  }
  if(key)game.release();
}

// Real steering, collision, finish buffers and camera. Start just outside
// the door, cross the sill, wait on the turntable, then back in twice.
const models=['Diver','Comet','Isetta'];
const finish=i=>body.getObjectByName(models[i]).children[0].geometry.attributes.color.array.slice();
const defaults=models.map((_,i)=>finish(i)),first=[];
for(const side of [-3,0,3]){
  for(let d=-8;d<3;d+=.4){
    assert(!terrain.hitsCar(site.x+side,site.z+d,Math.PI,normal,true),'Doorway obstructed');
  }
}
assert(terrain.hitsCar(site.x+7.3,site.z-8,Math.PI,normal,true),'Keep the facade solid beside the entrance');
for(const [i,name] of models.entries()){
  game.cycle('drive',name.toLowerCase());
  assert.equal(body.userData.style,name);
  game.visit('paintworks');
  assert.deepEqual(finish(i),defaults[i],'A different model must retain its own paint');
  run(.95,'ArrowUp');
  assert(works.active);
  run(2.78);assert.deepEqual(finish(i),defaults[i],'Stamping alone cannot change the paint');run(3.4);
  assert(!works.active&&Math.abs(body.position.z-site.z)<.01&&Math.cos(body.rotation.y)>.999);
  assert(!terrain.blocked(...eye.position.toArray(),.12,true,null,false),'Back wall obscures the exit');
  first[i]=finish(i);
  assert.notDeepEqual(first[i],defaults[i]);
  run(.6);assert.deepEqual(finish(i),first[i],'Idle car must not respray twice');
}
for(const [i,name] of models.entries()){
  game.cycle('drive',name.toLowerCase());
  assert.deepEqual(finish(i),first[i],'Switching vehicles must restore the selected paint');
  let second;
  for(let j=0;j<2;j++){
    run(.64,'ArrowUp');run(.3);
    assert(body.position.z<site.z-9.7&&!works.active,'Clear of entrance');
    run(1.55,'ArrowDown');assert(works.active);
    run(5.9);
    assert(!works.active&&Math.cos(body.rotation.y)>.999);
    if(!j){
      second=finish(i);assert.notDeepEqual(second,first[i]);assert.notDeepEqual(second,defaults[i]);
    }else assert.deepEqual(finish(i),defaults[i],'Third visit restores factory paint');
  }
}
// A passing car, an angled entry from each side, cancellation and rearming.
const p=new T.Vector3(site.x,site.py,site.z-11);
let count=0;
const sample={nextColour:new T.Color(0x205678),respray(){count++;}};
works.enter(p,p.z,0,sample);assert(!works.active);
for(const side of [-1,1]){
  works.reset();
  p.set(site.x+side*3.4,-4.54,site.z-6.3);
  const yaw=Math.PI+side*.43;
  works.enter(p,site.z-6.63,yaw,sample);
  for(let step=0;works.active&&step<220;step++){
    const angle=works.advance(.03,p,sample);
    assert(!terrain.hitsCar(p.x,p.z,angle,normal,true),'Angled entry should stay inside the bay');
  }
  assert(!works.active);
  works.enter(p,site.z-6.63,yaw,sample);assert(!works.active);
}
assert.equal(count,2);
game.visit('paintworks');run(.88,'ArrowUp');assert(works.active);
game.reset();assert(!works.active);
console.log(location.search,'Colour Works passage, camera, two entry directions and three independent paint cycles passed.');
