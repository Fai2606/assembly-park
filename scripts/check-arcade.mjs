// Simulate the real lift and hand steering, including the two crossing
// heights at the same plan position. This complements check-pinball.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';

const paint=new Proxy(function(){return paint;},{get(_,k){return k===Symbol.toPrimitive?()=>0:paint;}});
globalThis.document={createElement:()=>({getContext:()=>paint})};
const lite=process.argv.includes('--lite');
globalThis.location={search:lite?'?quality=lite':'?quality=full'};
globalThis.Path2D=function(){return paint;};
globalThis.matchMedia=()=>({matches:false});
const {buildParade}=await import('../src/parade.js?v=57');
const {createCat}=await import('../src/cat.js?v=57');
const {ramp,table,fieldBlock}=await import('../src/arcade-plan.js');
const scene=new T.Scene(),{terrain,animateParade}=buildParade(scene,[],[],{value:0});
const room=terrain.towers.find(t=>t.pinball),cat=createCat(scene,terrain,new T.Group());
const cam=new T.PerspectiveCamera(75,lite?.48:1.6,.06,800),dt=1/(lite?30:60),p=cat.position;
const s=table.scale;
let time=0,frames=0;
const local=()=>[room.side(p)/s,(p.y-room.upper)/s,table.lift+room.depth(p)/s].map(v=>+v.toFixed(3));
function tick(count=1){
  for(let j=0;j<count;j++){
    frames++;time+=dt;
    animateParade(time,dt,p,8,false,dt,null,p,'cat');
    cam.fov=75;
    cat.update(dt,cam,0,0,0);
    cat.updateShops(dt,cam,true);
    assert([...cam.position.toArray(),...p.toArray()].every(Number.isFinite));
  }
}
function until(ok,reason){
  for(let i=0;i<10/dt;i++){tick();if(ok())return;}
  assert.fail(reason+' at '+local()+' / '+cat.door);
}
function go(x,z,expected=0){
  const [a,b]=room.point((z-table.lift)*s,x*s);
  until(()=>{
    const dx=a-p.x,dz=b-p.z;
    if(Math.hypot(dx,dz)<.157)return true;
    cat.pad({heading:Math.atan2(dx,-dz),force:1,freeLook:true,touch:true});
    return false;
  },'could not reach '+[x,z]);
  cat.releasePad();tick(3);
  assert(cat.indoors&&room.inside(p),'in bounds at '+local());
  assert(Math.abs(local()[1]-expected)<.05,'deck at '+local()+' expected '+expected);
}
function leapInto(x,z,dx,dz){
  const [a,b]=room.point((z-table.lift+dz)*s,(x+dx)*s);
  const heading=Math.atan2(a-p.x,p.z-b);
  cat.jump();
  let apex=-Infinity;
  for(let i=0;i<1.35/dt;i++){
    cat.pad({heading,force:1,freeLook:true,touch:true});tick();
    const [u,h,v]=local();apex=Math.max(apex,h);
    assert(!fieldBlock(u,v,h,null),'inside fixture at '+local());
  }
  cat.releasePad();tick(6);
  assert(apex>.7&&cat.grounded&&local()[1]<.08,'jump landed on intended floor at '+local());
}
cat.change('calico');cat.active(true);
cat.visit('pinball');tick(4);assert.equal(cat.door,'Enter');
cat.cross();tick(Math.round(2.5/dt));assert.equal(cat.door,'Pinball');
cat.cross();until(()=>!room.ride&&cat.indoors&&cat.door==='Ride down','ascend');tick(10);
assert(scene.getObjectByName('Silver Arcade'));
const glass=scene.getObjectByName('Pinball score'),start=glass.userData.points;
const lamp=scene.getObjectByName('Multiplier').children.at(-1);
for(const dir of [-1,1]){
  const h=ramp.rise;
  go(0,9.74);go(dir*11,9.74);go(dir*11,-10,h);go(0,-10,h);
  if(dir<0)assert(!lamp.visible,'walking above the relay');
  go(-dir*11,-10,h);
  go(-dir*11,9.74);go(-dir*7,9.74);
  // Pass the outboard lift on its open side.
  if(dir===1){
    go(-7,-4);go(-7,-10);go(0,-10,.075/s);go(7.35,-10);go(7.35,-4.93);go(9.16,-.04);
    go(9.16,1.8);go(9.16,7.63);go(5.7,9.74);
  }else{
    go(9.16,8);go(9.16,.02);go(7.35,-4.93);go(7.35,-10);
    leapInto(7.35,-10,5,0);go(7.35,-10);
    go(0,-10,.075/s);go(-7,-10);go(-7,9.74);
  }
  assert(lamp.visible,'underpass relay engaged');
  go(0,9.74);go(0,0);
  if(dir<0){
    go(-2.265,0);leapInto(-2.265,0,0,-4.08);
    go(-2.265,0);go(0,0);
  }
  go(0,-3.17);tick(25);go(0,9.74);
}
assert.notEqual(glass.userData.points,start,'the machine runs autonomously throughout the visit');
go(0,10.47);assert.equal(cat.door,'Ride down');
cat.cross();until(()=>!room.ride&&cat.door==='Pinball'&&!cat.indoors,'descend');tick(12);
assert(!scene.getObjectByName('Silver Arcade'),'release private room');
assert(!room.privateVisit);
cat.cross();until(()=>!room.ride&&cat.indoors&&cat.door==='Ride down','second visit');
assert(!scene.getObjectByName('Multiplier').children.at(-1).visible,'reset relay on next visit');
cat.cross();until(()=>!room.ride&&cat.door==='Pinball'&&!cat.indoors,'second exit');
tick(12);
assert(!scene.getObjectByName('Silver Arcade'),'release after second trip');
console.log('Street, lobby, lift up/down, two circuits on both levels, chute, live score and release passed.',{frames,lite});
