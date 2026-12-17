// Validate the meshes used on the island and by the rotunda.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
const paint=new Proxy(function(){return paint;},{get(_,k){return k===Symbol.toPrimitive?()=>0:paint;}});
globalThis.document={createElement:()=>({getContext:()=>paint})};
globalThis.location={search:process.argv.includes('--lite')?'?quality=lite':'?quality=full'};
globalThis.matchMedia=()=>({matches:false});
globalThis.Path2D=function(){return paint;};
const {seaCast}=await import('../src/reef.js?v=73');
const {lagoonCast}=await import('../src/lagoon.js?v=73');
const {penguin}=await import('../src/penguin.js?v=73');
const {otter}=await import('../src/otters.js?v=73');
const {makeBird}=await import('../src/aviary.js?v=73');

function inspect(root,move){
  const name=root.name;
  let count=0,points=0,indexed=0;
  root.traverse(m=>{
    if(!m.isMesh)return;
    const {index,attributes}=m.geometry;
    const {position:p,normal:n}=attributes;
    assert.equal(p.count,n.count,name);
    for(const attr of Object.values(attributes))assert(attr.array.every(Number.isFinite),name+' invalid vertex');
    if(index){
      indexed++;
      assert(index.array.every(i=>i<p.count),name+' index outside buffer');
    }
    points+=p.count;
    count+=index?.count??p.count;
  });
  assert(points&&count%3===0&&indexed>0,name+' invalid mesh');
  const first=new T.Box3().setFromObject(root,true);
  let changed=false;
  for(let i=0;i<16&&move;i++){
    move(i*.085,1/60);
    root.updateMatrixWorld(true);
    root.traverse(m=>assert(m.matrixWorld.elements.every(Number.isFinite),name+' invalid movement'));
    if(!new T.Box3().setFromObject(root,true).equals(first))changed=true;
  }
  if(move)assert(changed,name+' static throughout stroke');
  console.log(name,points,'vertices',count/3,'triangles');
}
function model(name,build){
  const g=new T.Group();g.name=name;
  const step=build(g);
  inspect(g,typeof step==='function'?step:null);
}
for(const animal of seaCast.slice(0,5))model(animal.name,g=>animal(g,1));
for(const point of [false,true])model('Usher',g=>penguin(g,false,point));
model('Reef manta',g=>lagoonCast.manta(g,0,0,0,1,0));
model('Jellyfish',g=>lagoonCast.jelly(g,0,0,0,1,0));
model('Starfish',g=>lagoonCast.starfish(g,0,0,.24,1,0xe3734a,0));
model('Reef fish',g=>lagoonCast.reefFish(g,0xae7842));
model('Polar bear',g=>lagoonCast.swimmer(g,1));
for(const speed of [-.21,.3])model('Otter',g=>{
  const swim=otter(g,[0,0,1,1,speed,1,0x895539],0);
  const observer=new T.Vector3(100,0,0);
  return (t,dt)=>swim(t,dt,observer);
});
for(const k of [0,1,2,3])inspect(makeBird(new T.Group(),k).bird);
