import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {tideways,heads,saucer,shell,crossing} from '../src/tideways.js?v=42.5';
import {hatch} from '../src/passage.js?v=42.5';
globalThis.location={search:process.argv.includes('--lite')?'?quality=lite':'?quality=full'};
const paint=new Proxy(function(){return paint;},{get(_,k){return k===Symbol.toPrimitive?()=>0:paint;}});
globalThis.document={createElement:()=>({getContext:()=>paint})};
globalThis.Path2D=function(){return paint;};
globalThis.matchMedia=()=>({matches:false});
const {buildReef,snorkeller}=await import('../src/reef.js?v=43.6');
const {mapPark}=await import('../src/explore.js?v=43.8');
const p=new T.Vector3(),at=(s,y,z=0)=>p.set(s.x,hatch.y+y,s.z+z);
const marker=new T.Object3D();
marker.position.set(78,hatch.y+18.8,76);
const positions=[heads,marker.position,saucer,shell];
function* orders(ids){
  if(!ids.length)yield [];
  for(const i of ids)for(const rest of orders(ids.filter(k=>k!==i)))yield [i,...rest];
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
    else state.update(.1,at(s,y,3));
    mask|=1<<i;assert.equal(state.mask,mask);
    assert(!state.act());
    state.update(.1,p);assert.equal(state.mask,mask);
    if(mask!==15){state.leave();state.update(20,null);assert.equal(state.mask,mask);assert(!state.open);}
  }
  assert(state.pressing);state.update(2,p);assert(state.slide>0&&state.slide<14);
  state.update(3,p);state.leave();assert(state.open&&state.slide===14);
}
for(let k=0;k<4;k++){
  const scene=new T.Scene(),diver=snorkeller(scene);
  const {sites,gate}=buildReef(scene,diver);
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
console.log('Harbour • all 24 orders, surfacing, contact and key, moving saddle, four approach routes, reveal, clear shaft and unloading passed.');
