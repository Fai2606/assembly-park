import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {tideways,buttons,crossing} from '../src/tideways.js?v=38';
import {hatch} from '../src/passage.js?v=36.2';
globalThis.location={search:process.argv.includes('--lite')?'?quality=lite':'?quality=full'};
const paint=new Proxy(function(){return paint;},{get(_,k){return k===Symbol.toPrimitive?()=>0:paint;}});
globalThis.document={createElement:()=>({getContext:()=>paint})};
globalThis.Path2D=function(){return paint;};
globalThis.matchMedia=()=>({matches:false});
const {buildReef}=await import('../src/sunken.js?v=38');
const p=new T.Vector3();
for(const side of [0,1]){
  const state=tideways();
  const visit=(i,z)=>{const [x,b]=buttons[i];p.set(x+hatch.x,hatch.y+8,z+hatch.z+b);state.update(.05,p);};
  visit(side,14);assert(state.action);assert(!state.hit(side));
  visit(side,3);assert(state.hit(side)&&state.hit(side+2));
  visit(side,0);assert(!state.hit(1-side)&&!state.open);
  visit(1-side,15);assert(state.act());assert(state.pressing);
  assert(!state.act());state.update(2,p);assert(state.slide>0&&state.slide<15);
  state.update(3,p);assert(state.open&&state.slide===15);
}
const {gate,sites}=buildReef(new T.Scene());
for(const [x,z] of [[127,72],[89,-31],[23,7],[-12,-5.5],[58,-5.5]]){
  gate.update(.12,p.set(x,hatch.y+7,z));
  sites.updateMatrixWorld(true);
  sites.traverse(o=>{
    assert(o.matrixWorld.elements.every(Number.isFinite));
    if(o.geometry)assert(o.geometry.attributes.position.array.every(Number.isFinite));
  });
}
gate.update(5,p);assert(gate.open);gate.update(.1,null);
const {mapPark}=await import('../src/explore.js?v=38');
for(const first of [0,1]){
  const {gate,sites}=buildReef(new T.Scene());
  const terrain=mapPark(new T.Group(),()=>-4.54,[]);
  terrain.addReef(sites);
  const blocked=terrain.blocked;
  function traverse(lane){
    const plan=crossing(p,lane,blocked);
    assert(plan?.length,'No crossing from '+p.toArray()+' to '+lane);
    for(const goal of plan){
      const n=Math.ceil(p.distanceTo(goal)/.18);
      const start=p.clone();
      for(let j=1;j<=n;j++){
        p.lerpVectors(start,goal,j/n);
        assert(!blocked(p.x,p.y+.91,p.z,1.38,true),'Traffic at '+p.toArray());
        gate.update(.014,p);
        if(lane<2&&gate.lane!==lane)return;
      }
    }
  }
  p.set(80,-14.8,30);gate.update(.06,p);assert.equal(gate.lane,3);
  traverse(3);assert.equal(gate.lane,0);
  if(first===1){p.x+=11;gate.update(.02,p);}
  assert.equal(gate.lane,first);traverse(first);
  assert.equal(gate.lane,1-first);assert(!gate.open);
  const mid=crossing(p,gate.lane,blocked)[0];
  p.lerp(mid,.4);gate.update(.03,p);
  assert.equal(gate.lane,1-first);
  traverse(1-first);assert(gate.pressing);assert(!gate.open);
  gate.update(2.55,p);
  const camera=new T.PerspectiveCamera();
  gate.reveal(camera);
  assert(Math.abs(camera.position.x-hatch.x)<6&&camera.position.z>hatch.z+23);
  gate.update(2.1,p);assert(gate.open);assert.equal(gate.lane,2);
  traverse(2);assert(Math.hypot(p.x-hatch.x,p.z-hatch.z)<3.94&&p.y<hatch.y+12);
  gate.update(.03,null);
}
console.log('Temple • two wings in either order, key and proximity, interrupted guidance, four jewels, reveal, passage through the well, build and release passed.');
