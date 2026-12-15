// node scripts/check-streaming.mjs [--lite]
// Exercise the complete cold drive without a GPU. Force every generator
// yield into its own frame, independent of the host CPU's speed.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
const paint=new Proxy(function(){return paint;},{get:(_,k)=>k===Symbol.toPrimitive?()=>0:paint});
globalThis.document={createElement:()=>({getContext:()=>paint})};
globalThis.Path2D=function(){return paint;};
globalThis.location={search:process.argv.includes('--lite')?'?quality=lite':'?quality=full'};
globalThis.matchMedia=()=>({matches:false});
const {underground,tidalShaft}=await import('../src/abyss.js?v=45');
const {hatch,hall,sample,dry,landing,end}=await import('../src/passage.js?v=45');
const {storey}=await import('../src/decks.js?v=45');
const lights={key:new T.DirectionalLight(),rim:new T.DirectionalLight(),fill:new T.HemisphereLight(),sky:{night:{value:0}}};
const area=underground(tidalShaft(new T.Group()),{lights,time:0,wheel:0,distance:0});
const camera=new T.PerspectiveCamera(78,.58,.1,180),car=new T.Group(),shadow=new T.Group(),bear=new T.Group();
let world,scissor=false,target=null,uploads=0,reflections=0,now=0,time=0;
const seen=new WeakSet();
const renderer={
  getScissor(){return new T.Vector4();},setScissor(){},
  getScissorTest(){return scissor;},setScissorTest(value){scissor=value;},
  getRenderTarget(){return target;},setRenderTarget(value){target=value;},
  render(scene){
    if(scissor){
      const meshes=scene.children.filter(o=>o.isMesh);
      assert(meshes.length<=16);
      if(!target)for(const mesh of meshes){
        assert(!seen.has(mesh),'Repeated upload pass');
        seen.add(mesh);uploads++;
      }
    }else if(target)reflections++;
    else world=scene;
  }
};
const clock=globalThis.performance;
globalThis.performance={now:()=>now+=5};
function frame(s,onFoot=false){
  time+=1/30;
  const a=sample(s),b=sample(s-5),c=sample(s+5);
  car.position.set(hatch.x+a.x,hatch.y+a.y,hatch.z+a.z);
  camera.position.set(hatch.x+b.x,hatch.y+b.y+3,hatch.z+b.z);
  camera.lookAt(hatch.x+c.x,hatch.y+c.y+1,hatch.z+c.z);
  area.prepare(renderer,time,s,onFoot?bear:null);
  if(s>17)area.render(renderer,camera,time,car,shadow,s,onFoot?bear:null);
  assert(!scissor&&!target,'Render state leaked');
}
function wings(){
  const floors=[0,0,0,0];
  world.traverse(o=>{if(o.name.endsWith(' interior'))floors[Number(o.name.slice(0,2))-1]++;});
  return floors;
}
try{
  let atGate;
  for(let s=0;s<end;s+=(s<dry?12.4:35)/30){
    frame(s);
    if(s>=36)assert(world.getObjectByName('Pneumatic exchange')?.parent.visible);
    if(s>landing-45)assert(world.getObjectByName('Motor pool')?.visible);
    if(s>=landing){
      atGate??=uploads;
      assert.equal(uploads,atGate,'Late upload on arrival');
    }
  }
  frame(end);
  assert(reflections>0&&uploads>0);
  assert.deepEqual(wings(),[2,0,0,0]);
  assert(world.getObjectByName('Assembly Park · sublevel operations').visible);
  for(let l=0;l<3;l++){
    bear.position.set(hall.x,hall.y+l*storey,hall.z);
    for(let i=0;i<170;i++)frame(end,true);
    assert.deepEqual(wings(),[0,1,2,3].map(j=>j<=l+1?2:0));
  }
  const completed=uploads;
  for(let s=end;s>17;s-=2)frame(s);
  assert.equal(uploads,completed);
  assert(!world.getObjectByName('Motor pool').visible);
  console.log(location.search,'cold drive, staged floor visits and return passed.',atGate,'meshes prepared before the gate.');
}finally{globalThis.performance=clock;}
