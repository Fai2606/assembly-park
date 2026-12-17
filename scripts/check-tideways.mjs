import assert from 'node:assert/strict';
import {contactTime,footSwitch,settle} from '../src/foot-switch.js';
import * as T from '../vendor/three.module.min.js';
import {tideways,heads,saucer,shell,crossing} from '../src/tideways.js?v=45';
import {hatch} from '../src/passage.js?v=45';
globalThis.location={search:process.argv.includes('--lite')?'?quality=lite':'?quality=full'};
const paint=new Proxy(function(){return paint;},{get(_,k){return k===Symbol.toPrimitive?()=>0:paint;}});
globalThis.document={createElement:()=>({getContext:()=>paint})};
globalThis.Path2D=function(){return paint;};
globalThis.matchMedia=()=>({matches:false});
const {buildReef,snorkeller}=await import('../src/reef.js?v=45');
const {mapPark}=await import('../src/explore.js?v=51');
const p=new T.Vector3(),at=(s,y,z=0)=>p.set(s.x,hatch.y+y,s.z+z);
const marker=new T.Object3D();
marker.position.set(78,hatch.y+18.8,76);
const positions=[heads,marker.position,saucer,shell];
function* orders(ids){
  if(!ids.length)yield [];
  for(const i of ids)for(const rest of orders(ids.filter(k=>k!==i)))yield [i,...rest];
}
const dry=await import('../src/treadles.js?v=54');
assert.equal(dry.footSwitch,footSwitch);
assert.equal(dry.settle,settle);
const close=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' != '+b);
close(contactTime,.10);
// Partial contact still releases a dry switch. At sea, the same stroke latches.
const floor=footSwitch(1,.5,.3,.1);
floor.step(.075,.9);close(floor.height,.275);
floor.step(.05,2);close(floor.height,.3);
assert(floor.step(.15,.8));close(floor.impact,contactTime);
assert(!floor.step(.05,1.4));close(floor.height,.2);
floor.step(.1,1.6);assert(!floor.lit);close(floor.height,.3);
for(const hz of [15,24,30,60,90,120]){
  for(const input of ['auto','key','tap']){
    const state=tideways(marker),camera=new T.PerspectiveCamera(60,1,.05,100);
    at(heads,8,8);state.update(.33,p);
    camera.position.copy(p);camera.lookAt(heads.x,hatch.y+4.25,heads.z);camera.updateMatrixWorld();
    assert(!state.tap(camera,.95,.95));
    if(input==='auto')at(heads,8,3);
    if(input==='key')assert(state.act());
    if(input==='tap')assert(state.tap(camera,0,0));
    const dt=1/hz;
    let stopped=0,hits=0;
    for(let j=1;j<=hz;j++){
      const was=state.hit(0);
      state.update(dt,p);
      assert.equal(state.hit(0),j*dt>=.15-1e-8);
      close(state.plate(0).height,-.189*Math.min(1,j*dt/.15)**2);
      if(!was&&state.hit(0)){hits++;close(state.impact,contactTime);close(state.age(0),0);}
      assert(!state.act()&&!state.tap(camera,0,0));
      stopped+=state.stop;
    }
    assert.equal(hits,1);close(stopped,contactTime);close(state.impact,0);
    state.leave();state.update(.1,null);state.update(.1,p);
    assert(state.plate(0).lit);close(state.plate(0).height,-.189);close(state.stop,0);
  }
}
// Entry without the submarine, pressing from below, early exit and silent preview.
for(const leave of [false,true]){
  const state=tideways(marker);
  state.update(.2,at(heads,2));assert.equal(state.action,null);assert(!state.plate(0));
  state.update(.1,at(heads,8));assert(state.plate(0));assert(!state.hit(0));
  if(leave)state.leave();
  state.update(.4,null);
  assert(!state.hit(0));assert(!state.plate(0));close(state.stop,0);
  state.previewHall();state.update(.1,p);assert(state.open&&state.mask===15);
  for(let i=0;i<4;i++)assert(state.plate(i).lit&&state.plate(i).impact===0);
}
for(const order of orders([0,1,2,3])){
  const state=tideways(marker);
  let mask=0;
  for(const i of order){
    const s=positions[i],y=i===1?22:8;
    state.update(.01,at(s,y,25));assert.equal(state.mask,mask);
    state.update(.33,at(s,y,7));if(i)assert(!state.action&&state.lid(i)<.6);
    state.update(.56,p);assert(state.action);assert(!state.hit(i));
    if(i%2)assert(state.act());
    else at(s,y,3);
    state.update(.075,p);assert.equal(state.mask,mask);assert(!state.act());
    close(state.plate(i).height,-.189*.25);
    state.update(.074,p);assert.equal(state.mask,mask);assert(!state.pressing);
    state.update(.001,p);mask|=1<<i;assert.equal(state.mask,mask);
    close(state.plate(i).height,-.189);close(state.impact,contactTime);
    assert(!state.act());close(state.reveal,0);
    state.update(.025,p);close(state.stop,.025);close(settle(state.impact),1);
    state.update(.04,p);assert(settle(state.impact)<0);
    state.update(.035,p);close(state.impact,0);close(state.reveal,0);assert.equal(state.mask,mask);
    if(mask!==15){state.leave();state.update(20,null);assert.equal(state.mask,mask);assert(!state.open);}
  }
  assert(state.pressing);state.update(2,p);assert(state.slide>0&&state.slide<14);
  state.update(3,p);state.leave();assert(state.open&&state.slide===14);
}
// Spawn next to the first switch. Its material is a reefFade clone until
// 550 ms, well after the strike. Both the clone and restored enamel must agree.
{
  const scene=new T.Scene(),diver=snorkeller(scene),{gate}=buildReef(scene,diver);
  at(heads,8,3);
  for(let j=1;j<=12;j++){
    gate.update(.05,p);
    const cap=scene.getObjectByName('Enamel switch 1');
    assert.equal(cap.material.color.getHex(),j<3?0xd6352a:0xe5a442);
    assert.equal(cap.material.emissive.getHex(),j<3?0x420604:0xaa5e15);
    if(j===3)assert(cap.material.opacity>0&&cap.material.opacity<1);
    if(j===12)assert.equal(cap.material.opacity,1);
  }
  gate.leave();gate.update(.1,null);assert(!scene.getObjectByName('Enamel switch 1'));
  for(let j=0;j<8;j++)gate.update(.1,p);
  const restored=scene.getObjectByName('Enamel switch 1');
  assert.equal(restored.material.color.getHex(),0xe5a442);
  close(restored.position.y,-.189);close(gate.impact,0);close(gate.stop,0);
}
for(let k=0;k<4;k++){
  const scene=new T.Scene(),diver=snorkeller(scene);
  const {sites,gate}=buildReef(scene,diver);
  if(k===0){
    const chest=scene.getObjectByName('The bathyscaphe courier');
    const cap=chest.getObjectByName('Enamel switch 2');
    assert(cap);
    assert.equal(diver.animal.getObjectByName(cap.name),cap,'switch stays mounted to the swimming elephant');
    assert.equal(cap.material.opacity,1);
  }
  const map=mapPark(new T.Group(),()=>-4.54,[]);
  map.diver=diver;map.addReef(sites);
  const {blocked}=map;
  // The submarine and its camera arm should hit the instrument bank
  // before their centres reach the pipe bundle at z = -5.97.
  for(const r of [1.38,.24]){
    for(const x of [-3,0,3])assert(blocked(saucer.x+x,hatch.y+8.2,saucer.z-5,r,true),'UFO rear gauges');
    for(const x of [-5.6,5.6])assert(blocked(saucer.x+x,hatch.y+4.4,saucer.z-1,r,true),'UFO desks');
    assert(!blocked(saucer.x,hatch.y+8.2,saucer.z-2,r,true),'UFO turning space');
  }
  function traverse(lane){
    const plan=crossing(p,lane,blocked);
    assert(plan?.length,'No crossing from '+p.toArray()+' to '+lane);
    for(const goal of plan){
      const n=Math.ceil(p.distanceTo(goal)/.18),start=p.clone();
      for(let j=1;j<=n;j++){
        p.lerpVectors(start,goal,j/n);
        assert(!blocked(p.x,p.y+.91,p.z,1.38,true),'Traffic at '+p.toArray());
        gate.update(.014,p);
      }
    }
  }
  p.set(80,-14.8,30);gate.update(.06,p);assert.equal(gate.lane,3);
  traverse(3);assert.equal(gate.mask,0);
  assert(blocked(hatch.x,hatch.y+9,hatch.z+5,1.38,true));
  const animal=diver.animal;
  const course=[heads,{x:animal.position.x,z:animal.position.z-2.77},saucer,shell];
  for(let m=0;m<4;m++){
    const i=(m+k)%4;
    for(let z=24;z>1;z-=.35){
      at(course[i],i===1?22:7.6,z);
      diver.walk(1,.03,p);gate.update(.03,p);
      const cap=scene.getObjectByName('Enamel switch '+(i+1));
      if(z<10){
        assert(cap);const ring=cap.parent.getObjectByName('Contact ring');
        assert.equal(ring.visible,!!(gate.mask&1<<i));
        if(ring.visible)close(cap.position.y,-.189);
        if(gate.impact===contactTime){
          assert(cap.userData.on);
          assert(ring.getObjectByName('Opal glow').geometry.attributes.radius.getX(0)>.24);
        }
      }
      assert(!blocked(p.x,p.y+.91,p.z,1.38,true),'Switch '+i+' approach blocked at '+p.toArray());
    }
    assert(gate.mask&1<<i);
    if(m<3){gate.leave();gate.update(.1,null);assert.equal(sites.getObjectByName('The drowned harbour'),undefined);}
  }
  assert(gate.pressing);assert(!gate.open);
  gate.update(2.05,p);
  const camera=new T.PerspectiveCamera();gate.reveal(camera);
  assert(Math.abs(camera.position.x-hatch.x)<6&&camera.position.z>hatch.z+23);
  scene.updateMatrixWorld(true);
  scene.traverse(o=>{
    assert(o.matrixWorld.elements.every(Number.isFinite));
    if(o.geometry)assert(o.geometry.attributes.position.array.every(Number.isFinite));
  });
  gate.update(2.6,p);assert(gate.open);assert.equal(gate.lane,2);
  traverse(2);assert(Math.hypot(p.x-hatch.x,p.z-hatch.z)<3.94&&p.y<hatch.y+12);
  gate.update(.03,null);gate.leave();assert(gate.open);
}
console.log('Harbour • accelerated stroke, latch and 100ms stop at 15/24/30/60/90/120 Hz, all 24 orders, surfacing, contact and key, moving saddle, four approach routes, reveal, clear shaft and unloading passed.');
