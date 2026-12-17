import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {hatch} from '../src/passage.js?v=45';
import {reefFade} from '../src/reef-fade.js?v=75';

const lite=process.argv.includes('--lite');
globalThis.location={search:lite?'?quality=lite':'?quality=full'};
const paint=new Proxy(function(){return paint;},{get(_,k){return k===Symbol.toPrimitive?()=>0:paint;}});
globalThis.document={createElement:()=>({getContext:()=>paint})};
globalThis.Path2D=function(){return paint;};
globalThis.matchMedia=()=>({matches:false});
const {buildLagoon}=await import('../src/lagoon.js?v=75');
const a=buildLagoon(new T.Scene(),()=>{});
const p=new T.Vector3(hatch.x,hatch.y+3,hatch.z+95);
a.update(1,1/30,p,p,false,false);
const u=new T.Vector3(),v=new T.Vector3(),w=new T.Vector3();
let blades=0,fish=0;
a.root.traverse(o=>{
  const g=o.geometry;
  if(g?.attributes.seaAlpha){
    const alpha=g.attributes.seaAlpha;
    for(let i=0;i<o.count;i++)if(alpha.getX(i)>0&&alpha.getX(i)<1)fish++;
  }
  if(!g?.attributes.tide)return;
  const {position:pos,tide,normal}=g.attributes;
  assert(pos.count===tide.count&&pos.count===normal.count);
  const faces=new Set();
  for(let i=0;i<g.index.count;i+=3){
    const [x,y,z]=g.index.array.subarray(i,i+3);
    const key=[x,y,z].sort((a,b)=>a-b).join(',');
    assert(!faces.has(key),'duplicate leaf face');
    faces.add(key);
    u.fromBufferAttribute(pos,x);
    v.fromBufferAttribute(pos,y).sub(u);
    w.fromBufferAttribute(pos,z).sub(u);
    assert(v.cross(w).lengthSq()>1e-16,'collapsed leaf face');
  }
  blades++;
});
assert(blades>0);
assert.equal(fish>0,lite);

const name='The drowned harbour',step=()=>a.gate.update(1/30,p,p);
step();
const port=a.root.getObjectByName(name);
let sample;
port.traverse(o=>{if(o.material&&!sample)sample=o;});
let prior=0;
for(let i=0;i<17;i++){
  const value=sample.material.opacity;
  assert(value>prior&&value-prior<.11);
  prior=value;
  step();
}
assert.equal(prior,1);
const original=sample.material;
p.z=hatch.z+145;
for(let i=0;i<8;i++)step();
assert(Math.abs(sample.material.opacity-.5)<.01);
p.z=hatch.z+168;
for(let i=0;i<15;i++)step();
assert(!port.visible&&port.parent);
p.z=hatch.z+100;
step();
assert(port.visible&&sample.material.opacity<.03);
p.z=hatch.z+171;
for(let i=0;i<20;i++)step();
assert.equal(a.root.getObjectByName(name),undefined);
assert.equal(sample.material,original);
const fade=reefFade(),glass=new T.MeshBasicMaterial({transparent:true,opacity:.26});
const item=new T.Mesh(undefined,[glass,glass]);
fade.update(item,40,50,.4);
assert.equal(glass.opacity,.26);
assert.equal(item.material[0].opacity,.13);
fade.clear();
assert.equal(item.material[0],glass);
console.log(blades,'sea gardens,',fish,'fading fish, harbour fade, reversal and release passed');
