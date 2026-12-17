import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
// Dance through a complete solo and compare the posed toes to the
// walking surface. The second sample is the cueing claw on the deck.
const paint=new Proxy(function(){return paint;},{get(_,k){return k===Symbol.toPrimitive?()=>0:paint;}});
globalThis.document={createElement:()=>({getContext:()=>paint})};
globalThis.location={search:process.argv.includes('--lite')?'?quality=lite':'?quality=full'};
globalThis.Path2D=function(){return paint;};
globalThis.matchMedia=()=>({matches:false});
const {danceParty}=await import('../src/cabaret.js?v=54');
const {dancers,vinyl,stair,stairPoint,balcony,lounge,seat}=await import('../src/ballroom-plan.js?v=76');
const room=new T.Group(),visit=danceParty(room);
let q;
do{q=visit.next();}while(!q.done);
const stage=room.getObjectByName('Record ballroom'),desk=stage.getObjectByName('Record booth'),bear=stage.getObjectByName('Resident DJ').children[0];
const hands=bear.children.filter(o=>Math.abs(o.position.x)===.455);
const modes={};
const root=new T.Matrix4(),mat=new T.Matrix4(),p=new T.Vector3();
const stats=(key,n)=>{
  const a=modes[key]??={lo:Infinity,hi:-Infinity};a.lo=Math.min(a.lo,n);a.hi=Math.max(a.hi,n);
};
const group=stage.children.filter(o=>o.name.startsWith('Dancing '));
assert.equal(group.length,dancers.length);
const data=group.map(({children:[body]},i)=>{
  const meshes=[];
  body.traverse(o=>{if(o.isMesh)meshes.push(o);});
  return {meshes,name:body.name+' '+i};
});
const steps=stage.getObjectByName('On the stairs').children;
const sofas=stage.getObjectsByProperty('name','Listening booth');
assert.equal(steps.length,5);
assert.equal(sofas.length,3);
for(const key of ['Pressure gauge','Air socket','Bellows','Pressure line','Paw cushion','Glass conduit','Pressure pulse']){
  assert(!stage.getObjectByName(key));
}
function collect(g){
  const meshes=[];
  g.traverse(n=>{if(n.isMesh&&!n.material.transparent)meshes.push(n);});
  return meshes;
}
const watchers=steps.map(g=>({g,parts:collect(g)}));
const seats=sofas.map((g,i)=>{
  const cloth=g.getObjectByName('Velvet banquette').geometry.attributes.position;
  const guest=g.getObjectByName(['hen','rabbit','goose'][i]);
  const locate=x=>{
    let best=-1,d=Infinity;
    for(let k=0;k<cloth.count;k++){
      const delta=Math.abs(cloth.getX(k)-x);
      if(Math.abs(cloth.getZ(k))<1e-5&&Math.abs(cloth.getY(k)-seat.height)<1e-4&&delta<d){best=k;d=delta;}
    }
    assert(best>=0&&d<.27);
    return ()=>cloth.getY(best);
  };
  return {g,parts:collect(guest),left:locate(seat.left),right:locate(seat.right),air:0,rest:0};
});
const stride=(stair.z-stair.top)/stair.count;
let margin=10,rail=10;
function terraces(){
  root.copy(stage.matrixWorld).invert();
  for(const {g,parts} of watchers){
    let low=Infinity;
    for(const o of parts){
      const a=o.geometry.attributes.position;
      mat.multiplyMatrices(root,o.matrixWorld);
      for(let k=0;k<a.count;k++){
        const {x,y,z}=p.fromBufferAttribute(a,k).applyMatrix4(mat);
        const h=y-balcony(x,z,true);
        low=Math.min(low,h);
        if(h<.03)margin=Math.min(margin,stride*.5-Math.abs(z-g.position.z));
        if(h<1.19){
          const cx=stairPoint((stair.z-z)/stride,0,1)[0];
          rail=Math.min(rail,stair.outer-Math.abs(Math.abs(x)-cx));
        }
      }
    }
    assert(Math.abs(low)<1e-5,'floating or buried toes on a stair');
  }
  for(const s of seats){
    root.copy(s.g.matrixWorld).invert();
    const top=s.left();
    let low=Infinity;
    for(const o of s.parts){
      const a=o.geometry.attributes.position;
      mat.multiplyMatrices(root,o.matrixWorld);
      for(let k=0;k<a.count;k++){
        const {x,y,z}=p.fromBufferAttribute(a,k).applyMatrix4(mat);
        low=Math.min(low,y-top);
        if(y-top<.01)assert(x> -1.11&&x<-.31&&Math.abs(z)<.59,'toes outside velvet');
        if(y<1.75&&z<0)assert(z+.332*Math.sqrt(Math.max(0,1-(x/1.542)**2))>.002,'tail touches back');
      }
    }
    assert(low>-.00001,'visitor below velvet');
    if(low>.9)s.air++;
    if(top<seat.height-.03&&low<1e-5)s.rest++;
  }
}
let raised=0;
for(let j=0;j<536;j++){
  q.value((j+1)/60,0,0,0,1/60);room.updateMatrixWorld();terraces();
  root.copy(stage.matrixWorld).invert();
  for(const {name,meshes} of data){
    let bottom=Infinity;
    for(const n of meshes){
      const a=n.geometry.attributes.position,e=mat.multiplyMatrices(root,n.matrixWorld).elements;
      for(let i=0;i<a.count;i++){
        const u=a.getX(i),v=a.getY(i),w=a.getZ(i);
        const y=e[1]*u+e[5]*v+e[9]*w+e[13];
        if(y>.12+bottom)continue;
        const x=e[0]*u+e[4]*v+e[8]*w+e[12],z=e[2]*u+e[6]*v+e[10]*w+e[14];
        bottom=Math.min(bottom,y-vinyl(Math.hypot(x,z)));
      }
    }
    stats(name,bottom);
  }
  root.copy(desk.matrixWorld).invert();
  let closest=Infinity;
  for(const hand of hands){
    const side=Math.sign(hand.position.x);
    if(hand.rotation.z>2)raised++;
    const points=hand.children[0].geometry.attributes.position;
    mat.multiplyMatrices(root,hand.matrixWorld);
    for(let i=0;i<points.count;i++){
      p.fromBufferAttribute(points,i).applyMatrix4(mat);
      if(Math.hypot(p.x-side*1.28,p.z-1.089)<.72)closest=Math.min(closest,p.y-1.924);
    }
  }
  stats('DJ',closest);
}
assert(margin>.005&&rail>.11);
for(const [i,s] of seats.entries()){
  assert(s.air>0&&s.rest>0);
  const [x,z,a]=lounge[i],u=x+Math.cos(a)*seat.right+Math.sin(a)*.26,v=z-Math.sin(a)*seat.right+Math.cos(a)*.26;
  let compressed=false,launched=false;
  for(let k=0;k<14;k++){
    const up=q.value.bounce.press(i,1/120);
    assert(Math.abs(s.right()-q.value.bounce.floor(u,v))<1e-5);
    if(s.right()<seat.height-.05)compressed=true;
    if(up>0){launched=true;break;}
  }
  assert(compressed&&launched&&Math.abs(s.right()-seat.height)<1e-5);
}
console.log('Five spectators, three spring seats. Toe margin '+margin.toFixed(4)+', rail clearance '+rail.toFixed(4));
assert.equal(hands.length,2);
assert(modes.DJ.lo>0&&modes.DJ.hi<.01&&raised>40);
for(const [name,{lo,hi}] of Object.entries(modes)){
  if(name==='DJ')continue;
  assert(lo>-.00001,name);
  if(/goose|rabbit/.test(name))assert(hi>.05,name+' never left the floor');
  else assert(hi<.00001,name+' lost contact');
}
console.log(dancers.length+' dancers and DJ contacts passed at 536 samples.');
