import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {curtains} from '../src/curtain.js';

let overlay,covered=false,removed=false;
globalThis.window={addEventListener(){}};
globalThis.document={createElement:()=>({
  setAttribute(){},append(){},dataset:{},style:{setProperty(){},removeProperty(){}},
  getContext:()=>({drawImage(){}}),remove(){removed=true;}
})};
const root={append(layer){overlay=layer;},classList:{add(){covered=true;},remove(){covered=false;}}};
const motion={matches:false},cut=curtains(root,motion);
const live=new T.PerspectiveCamera(70,1,.065,1040);
live.layers.enable(1);
const world={scene:{fog:new T.FogExp2(0xffffff,.0056)},setDepth(p){this.eye=p.clone();}};
const sample=()=>{
  const original=live.clone();
  let pose;
  const drawn=cut.draw({render(scene,lens){
    assert.equal(scene,world.scene);
    assert(!pose,'extra render');
    assert(world.eye.equals(lens.position));
    pose=lens.clone();
  }},world,live);
  assert.equal(drawn,!!pose);
  assert(live.position.equals(original.position)&&live.quaternion.equals(original.quaternion));
  assert.equal(live.fov,original.fov);
  assert.equal(live.layers.mask,original.layers.mask);
  assert.equal(world.scene.fog.density,.0056);
  return pose;
};
function frame(mode,t){
  const wheel=mode==='wheel';
  live.position.set(wheel?-8+3*t:2+t,wheel?42+2*t:17,wheel?126:45-7*t);
  live.rotation.set(wheel?-.22:0,wheel?-.26:Math.PI+(t-1.8)*.9,0,'YXZ');
  live.fov=wheel?70:66;
}
for(const aspect of [1.8,.46]){
  for(const [from,to] of [['onboard','wheel'],['wheel','onboard'],['cat','wheel'],['drive','fly'],['wheel','fly'],['onboard','cat']]){
    live.aspect=aspect;
    let commits=0,mode=from;
    frame(from,0);
    cut.start(false,film=>{assert(!film);mode=to;commits++;},{from,to});
    cut.start(false,()=>assert.fail('reentry'));
    assert(covered&&!overlay.hidden);
    assert.equal(overlay.dataset.kind,'flight');
    let last=sample(),across=false;
    assert(last.position.equals(live.position));
    assert(last.quaternion.angleTo(live.quaternion)<1e-6);
    for(let i=1;i<180&&cut.busy;i++){
      cut.update(1/60,false);
      frame(mode,i/60);
      const pose=sample()??live;
      assert(pose.projectionMatrix.elements.every(Number.isFinite));
      assert(last.position.distanceTo(pose.position)<7,'position jump');
      assert(last.quaternion.angleTo(pose.quaternion)<.18,'orientation jump');
      if(pose.position.y>100&&(from!=='wheel'&&to!=='wheel'||pose.position.z>60&&pose.position.z<110))across=true;
      if(mode==='wheel'&&pose.position.y-live.position.y>1.2&&pose.position.y-live.position.y<4.6)
        assert(Math.hypot(pose.position.x-live.position.x,pose.position.z-live.position.z+.83)>3.3,'canopy clearance');
      if(!cut.busy){
        assert(last.position.distanceTo(live.position)<.3);
        assert(last.quaternion.angleTo(live.quaternion)<.04);
        assert(Math.abs(last.fov-live.fov)<.05);
      }
      last=pose;
    }
    assert(across&&commits===1&&!cut.busy&&!covered&&overlay.hidden);
  }
}

// A steep glance away from the park used to flip the view as soon as
// the camera tried to look back at the cabin.
for(const yaw of [-1.94,0,Math.PI]){
  frame('wheel',0);
  live.rotation.set(1.17,yaw,0,'YXZ');
  cut.start(false,()=>frame('onboard',0),{from:'wheel',to:'onboard'});
  let prev=sample();
  for(let i=0;i<135&&cut.busy;i++){
    cut.update(1/60,false);
    const pose=sample()??live;
    assert(prev.quaternion.angleTo(pose.quaternion)<.24,'abrupt change while looking up');
    prev=pose;
  }
  assert(!cut.busy);
}

let calls=[];
const commit=film=>calls.push(film);
cut.start(false,commit,{from:'cat',to:'wheel',roof:new T.Vector3(50,30,30)});
cut.update(.1,false);
assert(!sample());
cut.capture({width:100,height:200});
cut.update(.04,false);
assert(sample().position.y>47);
for(let i=0;i<20;i++)cut.update(.12,false);
assert(removed&&!cut.busy);
cut.start(false,commit,{from:'cat',to:'onboard',nearby:true});
for(let i=0;i<12;i++){cut.update(.12,false);sample();}
assert(!cut.busy);
cut.start(true,commit);
cut.update(.1,true);
assert(!sample()&&cut.busy);
cut.update(.32,false);
for(const reduced of [false,true]){
  motion.matches=reduced;
  cut.start(false,commit,{fade:!reduced});
  assert.equal(overlay.dataset.kind,'fade');
  for(let i=0;i<4;i++){cut.update(.1,false);assert(!sample());}
  assert(!cut.busy&&!covered);
}
assert.deepEqual(calls,[false,false,true,false,false]);
console.log('Camera travel, moving targets, cabin clearance, private room and reduced motion OK');
