import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
const lite=process.argv.includes('--lite');
const paint=new Proxy(function(){return paint;},{get(_,k){return k===Symbol.toPrimitive?()=>0:paint;}});
globalThis.document={createElement:()=>({getContext:()=>paint})};
globalThis.location={search:'?quality='+(lite?'lite':'full')};
globalThis.Path2D=function(){return paint;};globalThis.matchMedia=()=>({matches:lite});
const {buildParade}=await import('../src/parade.js?v=57');
const {createCat}=await import('../src/cat.js?v=57');
const scene=new T.Scene(),{terrain}=buildParade(scene,[],[],{value:0});
const player=createCat(scene,terrain,new T.Group()),eye=new T.PerspectiveCamera(75,lite?.54:1.6,.06,800);
player.change('calico');player.active(true);
const hz=lite?30:60;
function run(n=1,go=0){
  for(let i=0;i<n;i++){
    eye.fov=75;player.update(1/hz,eye,go,0,0);player.updateShops(1/hz,eye,true);eye.updateMatrixWorld();
    assert.ok(player.position.toArray().every(Number.isFinite));
  }
}
const tmp=new T.Vector3(),mat=new T.Matrix4(),inv=new T.Matrix4();
function vertices(room,part,fn){
  room.updateWorldMatrix(true,true);part.updateWorldMatrix(true,true);inv.copy(room.matrixWorld).invert();
  part.traverseVisible(n=>{
    if(!n.geometry||!n.isMesh)return;
    const a=n.geometry.attributes.position;mat.multiplyMatrices(inv,n.matrixWorld);
    for(let i=0;i<a.count;i++){tmp.fromBufferAttribute(a,i).applyMatrix4(mat);fn(tmp,n);}
  });
}
// The plate retracts beneath the drum. Walk there, don't teleport onto it.
const local=room=>room.worldToLocal(player.position.clone());
let i=0;
for(const coat of ['calico','silver','tuxedo','ginger','bobtail']){
  player.change(coat);
  player.visit('socks');run(hz);
  const room=scene.getObjectByName('socks'),drum=room.getObjectByName('Running drum');
  const dock=room.getObjectByName("Drum tread"),button=dock.getObjectByName('Service plate'),actor=player.root.children.find(c=>c.isGroup&&c.visible&&c.name);
  assert(actor&&button);
  const key=button.getObjectByName('Service button');
  room.updateWorldMatrix(true,true);
  const pos=room.worldToLocal(key.getWorldPosition(new T.Vector3()));
  assert(pos.z<-3&&Math.abs(pos.x)<.01);
  const initial=actor.position.clone(),rest=actor.quaternion.clone();
  assert(Math.abs(Math.cos(drum.rotation.z)-1)<1e-4);
  assert.equal(player.door,'Exit');
  const method=i++%3;
  if(method===1){
    const point=key.localToWorld(new T.Vector3(.24,.16,0)).project(eye);
    player.pick(eye,point.x,point.y);
  }else if(method===2){
    player.position.copy(room.localToWorld(new T.Vector3(.62,0,3.28)));run(3);
    assert.equal(player.door,'Spin the wash');player.cross();
  }
  const active=()=>!player.door;
  for(let j=0;j<4*hz&&!active();j++){
    if(local(room).z> -2.5)assert(Math.abs(Math.cos(drum.rotation.z)-1)<1e-4,'early turn');
    run(1,method===0?1:0);
  }
  assert(active(),coat+' never started '+JSON.stringify(local(room)));
  assert(local(room).z< -2.46,'walk inside before starting');
  let span=0,minY=Infinity,maxPaw=0,contacts=0,samples=0,lowest=Infinity,highest=0,steps=0;
  let lifted=false;
  for(let j=0;j<7*hz&&active();j++){
    run(1,j>hz&&j<3*hz?1:0);
    const a=drum.rotation.z;
    assert(-a>=span-1e-5,'no reversing underfoot');
    span=-a;
    if(Math.abs(a)<.012||Math.abs(a+4*Math.PI)<.002)continue;
    if(j===2*hz)player.jump();
    samples++;
    const center=room.worldToLocal(actor.getWorldPosition(new T.Vector3()));
    assert(Math.abs(center.x)<.005&&Math.abs(center.z+3.42)<.005);
    lowest=Math.min(lowest,center.y);highest=Math.max(highest,center.y);
    let floor=Infinity,lead=Infinity;
    vertices(room,actor,p=>{
      const h=p.y-(2.13-Math.sqrt(1.95**2-p.x**2));
      floor=Math.min(floor,h);
      if(p.x>.077&&p.z<-3.42)lead=Math.min(lead,h);
      assert(p.z>-5.55&&p.z<-1.805,'drum clearance');
    });
    if(lead>.062&&!lifted)steps++;
    lifted=lead>.062;
    minY=Math.min(minY,floor);
    if(floor<.046)contacts++;
    maxPaw=Math.max(maxPaw,lead);
  }
  console.log(coat,method,JSON.stringify({span,lowest,highest,minY,maxPaw,steps,contacts,samples}));
  assert(span>=4*Math.PI-.01&&highest<.22&&lowest>.16&&samples>3*hz);
  assert(steps>=8&&maxPaw>.093&&contacts>.87*samples&&minY>-.006);
  assert.equal(player.door,'Spin the wash');
  assert(actor.position.distanceTo(initial)<.00001&&actor.quaternion.angleTo(rest)<.0001);
  run(6);player.cross();run(hz*2);
  assert(!player.door&&drum.rotation.z<-.5&&!dock.visible,'repeat turn');
  if(i%2)player.change('calico');else player.visit('rain');
  assert(actor.position.distanceTo(initial)<.00001&&actor.quaternion.angleTo(rest)<.0001,'restored coat on cancel');
  player.visit('rain');run(hz);
  const rain=scene.getObjectByName('rain');
  assert(!rain.getObjectByName('Runoff'));assert(rain.getObjectByName('Shower'));
}
console.log('Spin, exit state, travel and coat change passed',hz);
