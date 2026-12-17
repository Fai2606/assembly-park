// Geometry and gameplay invariants for the 16 streamed cottages.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../vendor/three.module.min.js';
import {cottageSites} from '../src/cottage-sites.js';
import {checkClearance} from './cottage-clearance.mjs';
import {plans,appointments,intersects} from '../src/cottage-plans.js';

const paint=new Proxy(function(){return paint;},{get(_,k){return k===Symbol.toPrimitive?()=>0:paint;}});
globalThis.document={createElement:()=>({getContext:()=>paint})};
globalThis.location={search:process.argv.includes('--lite')?'?quality=lite':'?quality=full'};
globalThis.Path2D=function(){return paint;};
globalThis.matchMedia=()=>({matches:false});
const {buildFairground}=await import('../src/fairground.js?v=54');
const {cottageGrowth}=await import('../src/cottages.js?v=57');
const park=new T.Group(),animate=[];
buildFairground(park,animate);
const controls=animate.slice(-cottageSites.length);
const signatures=new Set();
for(const name of ['cottages','cottage-plans','cottage-prints','cottage-joinery','cottage-workshop']){
  assert.doesNotMatch(readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8'),/television|fishScreen|case ['"]T['"]|\btv\b/i);
}
function overlap(a,b){
  return [a,b].every(m=>[[m.c,-m.s],[m.s,m.c]].every(([x,z])=>{
    const radius=n=>Math.abs(n.c*x-n.s*z)*n.w+Math.abs(n.s*x+n.c*z)*n.d;
    return Math.abs(x*(a.x-b.x)+z*(a.z-b.z))<radius(a)+radius(b)-.0001;
  }));
}
for(const [i,layout] of plans.entries()){
  const id=cottageSites[i].id,g=park.children.find(o=>o.userData.address?.id===id),{home,radius,front}=g.userData.tent;
  const scale=radius/5.44;
  const set=appointments(layout,1/cottageGrowth);
  const solids=set.flatMap(item=>item.boxes);
  const world=(x,z)=>g.localToWorld(new T.Vector3(x*scale,.137+.32,z*scale));
  const hit=(x,z,r=.031)=>{
    const p=world(x,z);return home.hit(p.x,p.y,p.z,r);
  };
  function animateAt(x,z,frames,dt=1/30){
    const player=world(x,z);
    for(let j=0;j<frames;j++)controls[i](j*dt,dt,player,0,false,player);
  }
  // Move into the door from outside, including the shallow staged loading band.
  animateAt(0,(front+14)/scale,1);assert(!home.ready);
  animateAt(0,front/scale,28);
  assert(home.ready&&home.opening>.95,id+' failed to open');
  const room=g.getObjectByName(layout.name);
  assert(room&&room.visible,id+' not streamed');
  const meshCount=()=>room.children.length;
  const count=meshCount();
  const visible=room.children.filter(o=>set.some(v=>v.type===o.name));
  assert.deepEqual(visible.map(o=>o.name),set.map(v=>v.type));
  signatures.add(JSON.stringify(set.filter(o=>o.bay<0).map(o=>[o.x,o.z,o.yaw,o.boxes.map(b=>[b.w,b.d,b.h])])));
  for(const [n,a] of set.entries()){
    for(const b of set.slice(n+1)){
      assert(!a.boxes.some(aa=>b.boxes.some(bb=>overlap(aa,bb))),id+' '+a.type+' touches '+b.type);
    }
    for(const box of a.boxes)assert(hit(box.x,box.z),id+' missing '+a.type+' collision');
  }
  assert(!hit(0,.33,.31));
  assert(layout.host, "missing resident "+id);
  if(layout.host)assert(hit(...layout.host));
  // A dense floor grid compares actual non-player blockers with the transformed
  // footprints. Excludes the porch where the moving door can also block.
  for(let x=-4.6;x<=4.6;x+=.126)for(let z=-4.6;z<2;z+=.13){
    const p=world(x,z);
    if(x*x+z*z>22)continue;
    assert.equal(home.hit(p.x,p.y,p.z,.18,true),intersects(solids,x,z,.32/scale,.18/scale),id+' stray collision '+x+','+z);
  }

  if(id===43||id>=81){
    const visitor=world(0,.3);
    checkClearance(id,layout,room,t=>controls[i](t,.04,visitor,0,false,visitor),hit);
  }
  if(id===52){
    // The baker's body is longer than the old circular footprint. Sample the
    // whole arc of the idle pose and walk a cat-sized loop behind the counter.
    const bear=room.getObjectByName('bear');
    assert(bear&&bear.getWorldScale(new T.Vector3()).x>1.2);
    const loop=[[0,.3],[0,-.69],[1.1,-.69],[1.14,-1.82],[1.55,-2.04],
      [2.24,-1.95],[3.14,-1.58],[3.14,.6],[2.4,1.91],[1.02,2.07],[0,1.7],[0,.3]];
    for(let t=0;t<8;t+=.13){
      const visitor=world(0,0);
      controls[i](t,.04,visitor,0,false,visitor);
      const pose=bear.parent.rotation.y;
      for(const [offset,radius] of layout.stance.contacts){
        const size=bear.scale.x;
        const x=layout.host[0]+Math.sin(pose)*size*offset;
        const z=layout.host[1]+Math.cos(pose)*size*offset;
        assert(hit(x,z)&&!intersects(solids,x,z,0,size*radius),'baker touches furniture');
      }
      for(let n=1;n<loop.length;n++){
        const [x,z]=loop[n-1],[u,v]=loop[n];
        for(let j=0;j<32;j++)assert(!hit(x+(u-x)*j/32,z+(v-z)*j/32,.31),'blocked near baker');
      }
    }
  }
  let disposed=0;
  room.traverse(n=>{
    if(!n.isMesh)return;
    const geom=n.geometry;
    assert(geom.attributes.position.array.every(Number.isFinite));
    if(n.userData.privatePrint)n.material.map.addEventListener('dispose',()=>disposed++);
  });
  animateAt(0,50,55,.1);
  assert(!home.ready&&!g.getObjectByName(layout.name)&&disposed>=2,id+' release');
  animateAt(0,.32,3);
  const again=g.getObjectByName(layout.name);
  assert(again!==room&&again.children.length===count&&home.ready,id+' reentry');
  console.log(id,layout.name,layout.loose.map(a=>a[0]).join('+'),'OK');
  animateAt(0,50,55,.1);
}
assert(plans.length===16&&cottageSites.length===16&&signatures.size===16);
console.log(location.search,signatures.size,'different floor plans, entry, collision, disposal and re-entry passed.');
