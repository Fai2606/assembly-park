// node scripts/check-sight.mjs [--lite]
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {readFileSync,readdirSync} from 'node:fs';

// A legacy URL must never revive a second camera render path, even for a streamed room.
const src=new URL('../src/',import.meta.url);
for(const f of readdirSync(src).filter(n=>n.endsWith('.js'))){
  const code=readFileSync(new URL(f,src),'utf8');
  assert.doesNotMatch(code,/bear-sight|disco-view|near-view|sightLines|bearSight|sightUnit|sightRanges|sightBatch|watchRoom|world\.follow\.|params\.get\(['\"]sight['\"]\)/,f);
}
const cam=new T.PerspectiveCamera(70,1.6,.16,180);
// Build and stream the real lobby and eight rooms just as the driver does.
const ctx=new Proxy(function(){return ctx;},{get(_,key){
  if(key===Symbol.toPrimitive)return ()=>0;
  if(key==='width'||key==='height')return 512;
  return ctx;
}});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
globalThis.Path2D=function(){return ctx;};
globalThis.location={search:process.argv.includes('--lite')?'?quality=lite':'?quality=full'};
const {operations}=await import('../src/operations.js?v=57');
const {motorist}=await import('../src/motorist.js?v=54');
const {place,solid,surface,stops}=await import('../src/decks.js?v=45');
const world=new T.Scene();
const park={lights:{sky:{night:{value:.5}}},wheel:0,distance:0,time:1};
const build=operations(world,park,()=>{});
let step;
do{
  step=build.next();
}while(!step.done);
const base=step.value,car=new T.Group(),pilot=new T.Group();
pilot.userData.coat=new T.Color();
place(car.position,0,0,19.8);
const driver=motorist(car,pilot),actor=driver.root;
let clock=0;
function tick(dt=1/60){
  driver.update(dt,cam,0,0);
  base.update(clock+=dt,true,cam,actor,car);
  assert(cam.position.toArray().every(Number.isFinite));
  assert(cam.quaternion.toArray().every(Number.isFinite));
  base.restore();
}
function visit(name){
  const p=stops[name],[x,z,l,,h=0]=p;
  assert(!solid(x,z,l,.55,0,surface(x,z,l,h)),name+' spawn obstructed');
  driver.dismount(0,p);
  for(let i=0;i<150;i++)driver.update(1/60,cam,0,0);
  assert(driver.following);
  tick(.21);
}
for(const name of ['atrium','plant','pot','desk','modelrim','dryer','washback','brush'])visit(name);
const still=cam.position.clone(),rot=cam.quaternion.clone();
const opaque=new Map();
world.traverse(n=>{if(n.isMesh&&n.material?.opacity===1&&!n.material.transparent)opaque.set(n,n.material);});
assert(opaque.size>30);
for(let i=0;i<540;i++){
  tick(1/30);
  assert(cam.position.distanceTo(still)<.001);
  assert(rot.angleTo(cam.quaternion)<.001);
  if(!(i%30))for(const [m,mat] of opaque){assert.equal(m.material,mat);assert.equal(mat.opacity,1);assert(!mat.transparent);}
}
assert(solid(-32.24,7.77,0,.22,2));
assert(solid(-32.24,7.77,0,.22,2,0,null,true),'the lens stops at the wash rollers');
assert(solid(-51.5,0,0,.22,2,0,null,true),'rear wall must still constrain the lens');
// The animated machinery cannot pan the eye. A deliberate turnaround
// still follows the bear, with the same angular rate at either frame rate.
const direction=new T.Vector3();
const azimuth=()=>{cam.getWorldDirection(direction);return Math.atan2(direction.x,-direction.z);};
const turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
for(const fps of [30,60]){
  visit('atrium');
  const from=azimuth(),position=actor.position.clone();
  let last=from,peak=0;
  driver.reverseView();
  for(let i=0;i<2*fps;i++){
    driver.update(1/fps,cam,0,0);
    const next=azimuth();
    peak=Math.max(peak,Math.abs(turn(last,next))*fps);
    last=next;
  }
  assert(Math.abs(turn(from,last))>3.1,'the camera completes the turnaround');
  assert(peak>=2.85&&peak<=3.051,'the rendered turn has a frame-rate independent speed cap');
  assert(actor.position.distanceTo(position)<.001,'turning the lens leaves the bear in place');
  driver.pan(.2,0);driver.update(1/fps,cam,0,0);
  assert(Math.abs(turn(last,azimuth())-.2)<.002,'manual orbit responds immediately');
}
console.log('Checked solid materials through 18 seconds of rotating brushes, eight base positions, orbit and turning speed.');
