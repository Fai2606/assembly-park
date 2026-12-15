import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
const paint=new Proxy(function(){return paint;},{get(_,k){return k===Symbol.toPrimitive?()=>0:paint;}});
const filmPlayer={
  plays:0,paused:true,
  play(){this.plays++;this.paused=false;this.onplaying();return Promise.resolve();},
  pause(){this.paused=true;},removeAttribute(key){delete this[key];},load(){}
};
globalThis.document={createElement:type=>type==='video'?filmPlayer:{getContext:()=>paint}};
globalThis.location={search:process.argv.includes('--lite')?'?quality=lite':'?quality=full'};
globalThis.Path2D=function(){return paint;};
globalThis.matchMedia=()=>({matches:false});

const {buildParade}=await import('../src/parade.js?v=51');
const scene=new T.Scene();
const {terrain,animateParade}=buildParade(scene,[],[],{value:0});
const list=terrain.addresses;
const {layout,findAddress}=await import('../src/park-map.js?v=54');
assert.deepEqual(list.map(a=>a.id),Array.from({length:80},(_,i)=>i+1).filter(id=>![9,10,11,31,32].includes(id)));
assert.equal(list.filter(a=>a.open).length,55);
const oldShopNumbers=Array.from({length:33},(_,i)=>i+3).filter(i=>![3,7,8,9,10,11,15,16,17,20,21,24,26,29,30,31,32,33].includes(i));
assert.deepEqual(list.filter(a=>a.legacy&&a.open&&a.sign==='#bf343c').map(a=>a.id),oldShopNumbers);
assert.equal(list.filter(a=>a.sign==='#1259b2').length,40);
assert.equal(list.filter(a=>a.sign==='#bfc5c7').length,20);
assert.equal(list.find(a=>a.id===36).name,'Clock Tower');
assert.equal(list[1].name,'Bakery');
for(const a of list) {
  assert([a.x,a.z,a.px,a.py,a.pz,a.angle].every(Number.isFinite),a.name);
  assert(a.py>-2.4&&a.py<-.6,'sign height '+a.name);
}
const signs=scene.getObjectByName('Enamel house numbers');
const bank=scene.getObjectByName('Market windows');
assert.equal(signs.children.length,2);
assert.equal(signs.children[1].geometry.attributes.position.count,50*list.length);
for(const n of signs.children)assert(n.geometry.attributes.position.array.every(Number.isFinite));
assert.equal(bank.geometry.attributes.color.count,oldShopNumbers.length*12);
for(const k of [.61,.78,1.44,2.32,3.7,7.22]){
  const r=Math.max(8.4,Math.min(16.5,7.25+2.73*k));
  const pin={x:83.14,z:105.4,dx:0,dz:-1};
  const labels=layout(list,k,r,pin);
  let closest=Infinity;
  for(const [i,p] of labels.entries()){
    assert(Math.hypot(p.x+p.dx-k*pin.x,p.y+p.dy-k*pin.z)>r+6);
    for(const q of labels.slice(0,i)){
      const d=Math.hypot(p.x+p.dx-q.x-q.dx,p.y+p.dy-q.y-q.dy);
      closest=Math.min(closest,d);
    }
  }
  assert(closest>=r*2-.5,'map scale '+k+' spacing '+closest+' for radius '+r);
}
const position=new T.Vector3(),passenger=new T.Vector3(0,20,0);
let time=0;
function visit(id,dist,frames=8,mode='cat'){
  const a=list.find(a=>a.id===id),d=a.front-a.centre+dist;
  position.set(a.x+Math.sin(a.angle)*d,-4.54,a.z+Math.cos(a.angle)*d);
  const viewer=position.clone();viewer.y+=.98;
  for(let j=0;j<frames;j++)animateParade(time+=.1,.1,viewer,0,passenger,.1,null,position,mode);
}
const park=scene.getObjectByName('Parade scenery');
// Include merged scenery. Looking only at the individual buildings misses
// props such as the rear foot of the observation wheel in the record bins.
park.updateMatrixWorld(true);
for(const id of [15,17,20,21,24,26,29,33]){
  const a=list.find(a=>a.id===id),point=new T.Vector3(),bounds=new T.Box3();
  const inside=new T.Box3().setFromCenterAndSize(new T.Vector3(a.x,-1.54,a.z),new T.Vector3(14.8,5.78,14.8));
  park.traverse(o=>{
    if(!o.isMesh)return;
    const geo=o.geometry;
    if(!geo.boundingBox)geo.computeBoundingBox();
    if(!bounds.copy(geo.boundingBox).applyMatrix4(o.matrixWorld).intersectsBox(inside))return;
    const pos=geo.attributes.position;
    for(let i=0;i<pos.count;i++){
      point.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);
      if(inside.containsPoint(point))assert.fail(a.name+' obstructed at '+point.toArray());
    }
  });
}
const glass=id=>{
  const g=park.children.find(g=>g.userData.address?.id===id),set=new Set();
  g.traverse(n=>{if(n.userData.streetGlass)set.add(n.material);});
  assert.equal(set.size,1,'shared opacity of windows and doors, '+id);
  return set.values().next().value;
};
const opacity=i=>bank.geometry.attributes.color.getW(12*oldShopNumbers.indexOf(i));
const goods=i=>park.children.find(g=>g.userData.address?.id===i).children.filter(n=>n.userData.interior);
visit(4,4);
assert(opacity(4)<.1&&opacity(25)===1);
assert(goods(4).length&&goods(4).every(n=>n.visible)&&goods(25).every(n=>!n.visible));
visit(4,15);
assert(opacity(4)>.1&&opacity(4)<.99&&goods(4).every(n=>n.visible));
visit(4,40);
assert(opacity(4)===1&&goods(4).every(n=>!n.visible));
for(let id=36;id<=40;id++){
  const pane=glass(id);
  if(id>=38){
    const house=park.children.find(g=>g.userData.address?.id===id);
    const fixed=house.children.filter(n=>n.userData.streetGlass&&n.userData.solidGlass);
    assert.equal(fixed.length,2);
    for(const n of fixed){
      const top=n.position.y+n.scale.y/2;
      assert(top>=(id===38?3.03:3.27)&&n.position.y-n.scale.y/2<.67,'window gap at '+id);
    }
  }
  visit(id,38);assert.equal(pane.opacity,1);
  visit(id,4);assert(pane.opacity<.1,'clear glass '+id);
  visit(id,15);assert(pane.opacity>.1&&pane.opacity<.99);
  visit(id,54);assert.equal(pane.opacity,1);
}
const nursery=park.children.find(g=>g.name==='Orchid house');
visit(37,15,1);
if(!nursery.userData.windowReady())assert.equal(glass(37).opacity,1);
visit(37,6);assert(nursery.userData.windowReady()&&glass(37).opacity<.1);
visit(37,4,1,'toy');assert(!nursery.userData.windowReady()&&glass(37).opacity===1);
console.log('Street map and 75 addresses, independent shop windows, lobbies and streamed nursery passed.');

const {createCat}=await import('../src/cat.js?v=50');
const player=createCat(scene,terrain,new T.Group()),eye=new T.PerspectiveCamera(75,1.6,.06,800);
player.change('bobtail');
player.active(true);
assert.equal(player.name,'Short-tailed tabby');
player.visit('orchid');
for(const shot of ['front','side','profile','right','back']){
  player.portrait(shot);
  player.update(1/60,eye,0,0,0);
  assert(eye.position.toArray().every(Number.isFinite));
  assert(eye.fov<50&&eye.position.distanceTo(player.position)<3);
}
player.jump();
let jumped=false;
for(let j=0;j<96;j++){
  eye.fov=75;
  player.update(1/60,eye,0,0,0);
  if(!player.grounded)jumped=true;
}
assert(jumped&&player.grounded&&eye.fov===75,'jump leaves portrait view and lands');
player.visit('shops');
player.update(1/60,eye,0,0,0);
const {pool,lawn}=await import('../src/land.js?v=43.6');
assert(player.position.y>lawn+.05,'stand on the avenue');
console.log('Bobtail portraits, jump, landing and street surface passed.');

// Visit via house number, rather than the interior preview shortcut. This
// crosses the real kerb, sliding door, room floor and auto-exit path.
for(const [id,name,action] of [[3,'Air Mail','Send a letter'],[7,'Bella Gelato','Order gelato'],[16,'The Long Page','Open the atlas'],
  [15,'Side B','Spin the record'],[26,'Wool & Weft','Weave a scarf'],[33,'Bloom & Co.','Open the flower'],
  [24,'One Lump','Pour the tea'],
  [17,'Rain Check','Test the umbrella'],
  [21,'Odd Socks','Spin the wash'],
  [20,'Still Life','Take a portrait'],
  [29,'Light Air','Inflate a fish']]){
  const a=list.find(a=>a.id===id);
  assert.equal(a.name,name);
  assert.equal(a.sign,'#1259b2');
  const advance=(frames,go=0)=>{
    for(let i=0;i<frames;i++){
      player.update(1/60,eye,go,0,0);
      player.updateShops(1/60,eye,true);
      assert(eye.position.toArray().every(Number.isFinite));
    }
  };
  player.visit(a);advance(40);
  assert.equal(player.door,'Enter');
  player.cross();advance(150);
  assert.equal(player.door,'Exit');
  player.cross();advance(180);
  assert.equal(player.door,'Enter');
  player.cross();advance(180);
  for(let i=0;i<70&&player.position.y<lawn+.14;i++)advance(1,1);
  assert(player.position.y>=lawn+.14,name+' reaches the plunger');
  assert.equal(player.door,action);
}
console.log('New blue addresses, real doorways, return trips and triggers passed.');

// Exercise the actual borrowed model, including the pose left by a stick turn.
// Its local +Z is the nose direction. Compare it with every step in world space.
const exchanges=new Set();
for(let i=0;i<12;i++){
  player.visit('shops');
  player.visit('arrival',{start:player.position,angle:i*Math.PI/6});
  player.pan((i%4-1)*Math.PI/4,0);
  const dt=1/[60,30,20][i%3];
  if(i===4)player.pad({heading:-.7,force:1,freeLook:true});
  player.update(dt,eye,0,0,0);
  player.releasePad();
  const actor=player.root.getObjectByName(player.name);
  exchanges.add(actor.name);
  const side=new T.Vector3(1,0,0).applyQuaternion(eye.quaternion).multiplyScalar(i%2?1:-1);
  const route={start:player.position.clone().addScaledVector(side,4),angle:Math.atan2(-side.x,side.z)};
  const leave=player.runOff(route,eye,true);
  const old=actor.parent,previous=old.position.clone(),step=new T.Vector3(),nose=new T.Vector3();
  player.change();
  player.visit('arrival',route);
  const incoming=player.root.getObjectByName(player.name),next=route.start.clone();
  let distance=0;
  for(let tick=0;tick*dt<1.3&&old.visible;tick++){
    next.copy(route.start).addScaledVector(side,-2*tick*dt);
    player.arrive(dt,null,next);
    incoming.getWorldDirection(nose);
    assert(nose.dot(side)<-.9999,'incoming cat faces its route');

    leave(dt,false);
    if(!old.visible)break;
    step.subVectors(old.position,previous).y=0;
    previous.copy(old.position);
    if(step.length()<1e-8)continue;
    distance+=step.length();
    actor.getWorldDirection(nose).y=0;
    const alignment=nose.normalize().dot(step.normalize());
    assert(alignment>.9999,'outgoing cat '+i+' at frame '+tick+' facing along path, dot '+alignment);
  }
  assert(distance>.2,'outgoing cat '+i+' must take forward steps');
  leave(dt,true);
  assert(actor.parent===player.root&&!actor.visible&&player.root.getObjectByName(player.name).visible);
}
assert.equal(exchanges.size,5);
assert(!exchanges.has('Siamese'));
console.log('All five coats turn before departure and run nose first on both sides of the camera.');

for(const a of list){
  player.visit(a);
  const p=player.position.clone();
  const dist=Math.hypot(p.x-a.x,p.z-a.z);
  player.update(1/60,eye,0,0,0);
  const direction=eye.getWorldDirection(new T.Vector3());
  const to=(a.x-p.x)*direction.x+(a.z-p.z)*direction.z;
  const offset=(p.x-a.x)*Math.sin(a.angle)+(p.z-a.z)*Math.cos(a.angle)+a.centre-a.front;
  assert(to>=0&&offset>=1&&offset<=8&&p.distanceTo(player.position)<=.22&&eye.position.distanceTo(player.position)>=2.25,
    'visit '+a.number+' '+a.name+' at offset '+offset);
  assert([p.x,p.y,p.z,dist,to].every(Number.isFinite),a.name);
}

function walk(frames,step,drive=frames){
  const q=player.position;
  for(let i=0;i<frames;i++){
    animateParade(time+=1/60,1/60,q,0,passenger,.01,null,q,'cat');
    player.update(1/60,eye,Number(i<drive),0,0);
    step?.(q,i);
  }
  return q;
}
const garage=findAddress(list,30);
assert(garage.driveIn&&garage.name==='Colour Works');
for(const id of [31,32])assert.equal(findAddress(list,id),garage);
player.visit(garage);
const insideWorks=walk(104,()=>{
  assert(!terrain.paintworks.active,'Walking into the garage cannot start a paint cycle');
  assert.equal(scene.getObjectByName('Enamel turntable').rotation.y,0);
});
assert(Math.abs(insideWorks.z-garage.z)<3,'Cat can walk through the wide bay');
console.log('Colour Works on foot and former street numbers passed.');
const cinema=terrain.towers.find(t=>t.cinema);
const entrance=list.find(a=>a.id===8);
assert.equal(entrance.name,'Palace Cinema');
for(const number of ['08','09','10','11'])assert.equal(findAddress(list,number),entrance);
assert.equal(findAddress(list,80).id,80);
assert.equal(entrance.sign,'#1259b2');
assert(!scene.getObjectByName('Palace auditorium'));
player.visit(entrance);
walk(24,null,0);
assert.equal(player.door,'Enter');
player.cross();walk(161,null,0);
assert.equal(player.door,'Auditorium');
assert(scene.getObjectByName('Palace foyer'));
assert(!scene.getObjectByName('Palace auditorium'));
player.cross();walk(512,null,0);
assert(player.indoors);
assert.equal(player.door,'Front row');
assert.equal(filmPlayer.plays,0);
const auditorium=scene.getObjectByName('Palace auditorium');
assert.equal(auditorium.children.filter(o=>o.userData.audience).length,32);
auditorium.updateWorldMatrix(true,true);
const probe=new T.Raycaster(new T.Vector3(cinema.x,cinema.upper+1.7,cinema.z),new T.Vector3(0,-1,0),0,2.4);
probe.layers.set(3);
assert.equal(probe.intersectObject(auditorium,true).length,0,'No auditorium floor in lift shaft');
player.cross();walk(209,null,0);
assert.equal(player.door,'Ride down');
assert.equal(filmPlayer.plays,1);
assert(Math.abs(player.position.y-cinema.upper)<.01);
const film=scene.getObjectByName('Gugu & Micky');
assert(film&&film.layers.mask===8);
for(const aspect of [.46,1.6,2.2]){
  eye.aspect=aspect;
  walk(1,null,0);eye.updateMatrixWorld();film.updateWorldMatrix(true,false);
  for(const x of [-5.36,5.36])for(const y of [-3.015,3.015]){
    const corner=new T.Vector3(x,y,0).applyMatrix4(film.matrixWorld).project(eye);
    assert(Math.abs(corner.x)<.99&&Math.abs(corner.y)<.99&&Math.abs(corner.z)<1,'screen fits at '+aspect);
  }
}
assert(film.material.map.isVideoTexture);
assert(filmPlayer.src.endsWith(process.argv.includes('--lite')?'-540p.mp4':'micky.mp4'));
await new Promise(resolve=>setImmediate(resolve));
filmPlayer.pause();filmPlayer.onended();
assert(film.material.map.isCanvasTexture);
player.pick(eye,0,0);
assert.equal(filmPlayer.plays,2,'replay');
assert(film.material.map.isVideoTexture);
eye.aspect=1.6;
player.cross();walk(705,null,0);
assert(!player.indoors);
assert(!filmPlayer.src&&filmPlayer.paused);
assert(Math.abs(player.position.y-cinema.lower)<.01);
assert(!scene.getObjectByName('Palace auditorium'));
console.log('Palace Cinema entry, foyer, lift, screen, replay, return and release passed.');
for(const a of list.filter(a=>a.id>=41&&a.id<=52)){
  const g=park.children.find(g=>g.userData.address?.id===a.id);
  const panes=g.getObjectsByProperty('name','Cottage glass');
  assert.equal(panes.length,2,a.name+' casements');
  assert(panes.every(n=>n.userData.solidGlass));
  const home=g.userData.tent.home;
  player.visit(a);
  let swing=0;
  const q=walk(106,()=>{swing=Math.max(swing,home.opening);});
  assert(home.ready&&swing>.82,a.name+' open leaves');
  assert(Math.hypot(q.x-a.x,q.z-a.z)<a.front,a.name+' inside');
  assert(panes.every(n=>n.material.opacity<.1),a.name+' real view');
  visit(a.id,39,14);
  assert(panes.every(n=>n.material.opacity===1),a.name+' distant glass');
}
const {courtY,courtZ}=await import('../src/sphinx-works.js?v=43.6');
player.visit('court');
const atSun=walk(310);
assert(atSun.z>pool.z+courtZ+5&&Math.abs(atSun.y-lawn-courtY)<.12,'walk from the tail through the inclined passage');
assert.equal(scene.getObjectsByProperty('name','Little sphinx').length,2);
const lines=scene.getObjectsByProperty('name','Bucket line');
assert.equal(lines.length,2);
const poolBatch=scene.getObjectByName('Sphinx play court').getObjectByName('Ball pool');
const {poolColors}=await import('../src/playroom.js?v=54');
for(const line of lines){
  assert.equal(line.material,poolBatch.material);
  const colors=new Set(),color=new T.Color();
  for(let i=0;i<line.count;i++){line.getColorAt(i,color);colors.add(color.getHex());}
  assert.deepEqual(colors,new Set(poolColors));
  assert.notEqual(line.geometry,poolBatch.geometry);
}
player.visit('pyramid');
const leaves=scene.getObjectByName('Planet Works • airlock').children.slice(0,2);
assert(leaves.every(n=>n.children.some(c=>c.isMesh)),'door panels must remain attached to the moving leaves');
let opened=false;
const hall=walk(192,()=>{
  if(leaves[0].position.x< -2&&leaves[1].position.x>2)opened=true;
});
assert(opened&&hall.z< -97&&leaves.every(n=>Math.abs(n.position.x)<.001),'airlock opens, permits entry and closes');
assert(scene.getObjectByName('Ring press'));
player.visit('lift');
const lab=walk(255,null,35);
assert(Math.abs(lab.y-terrain.lift.upper)<.05,'reach the specimen baths');
console.log('12 cottages, sphinx passage and solar hall, airlock and raised lift passed.');

// Follow all the individual trolleys for a full lap including the seam.
const {hatShop}=await import('../src/clubhouse.js?v=43.6');
const hats=new T.Group(),build=hatShop(hats);
let result;
do{result=build.next();}while(!result.done);
const racks=hats.getObjectsByProperty('name','Millinery carriers');
assert.equal(racks.length,6);
const previous=Array.from({length:30},()=>new T.Vector3()),start=[];
const mat=new T.Matrix4(),point=new T.Vector3();
for(let i=0;i<=540;i++){
  result.value((i/540)*15/(.686*.82));
  let j=0;
  for(const rack of racks)for(let n=0;n<rack.count;n++){
    assert(rack.visible);
    rack.getMatrixAt(n,mat);point.setFromMatrixPosition(mat);
    assert(point.y>5.04,'hat clears the canopy');
    if(!i)start.push(point.clone());
    else assert(previous[j].distanceTo(point)<.17,'continuous overhead rail');
    if(i===540)assert(start[j].distanceTo(point)<.001,'closed loop');
    previous[j++].copy(point);
  }
  assert.equal(j,30);
}
console.log('Millinery carts stay in view around both complete overhead circuits.');
