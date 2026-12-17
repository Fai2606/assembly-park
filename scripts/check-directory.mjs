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

const {buildParade}=await import('../src/parade.js?v=57');
const {pool,lawn,streetPlan,groundAt}=await import('../src/land.js?v=43.6');
const scene=new T.Scene();
const {terrain,animateParade}=buildParade(scene,[],[],{value:0});
const list=terrain.addresses;
const {layout,findAddress,buildingReview}=await import('../src/park-map.js?v=54');
assert.deepEqual(list.map(a=>a.id),Array.from({length:84},(_,i)=>i+1).filter(id=>![9,10,11,31,32,69].includes(id)));
const review=buildingReview(list);
assert.equal(findAddress(list,61).name,'Pinball');
assert.deepEqual(review.filter(a=>a.review==='Same model').map(a=>a.id),[73,74]);
assert.deepEqual(review.filter(a=>a.review==='Same entrance').map(a=>a.id),[58,59,60,62,63,64,65,66,70,72]);
assert(review.every(a=>a.open&&findAddress(list,a.id).sign==='#1259b2'));
assert.equal(list.filter(a=>a.open).length,72);
const compactIDs=[4,5,6,12,13,14,22,23,34,35];
assert.deepEqual(list.filter(a=>a.compact&&a.open&&a.sign==='#1259b2').map(a=>a.id),compactIDs);
assert.equal(list.filter(a=>a.legacy||a.sign==='#bf343c').length,0);
assert.equal(list.filter(a=>a.sign==='#1259b2').length,72);
assert.equal(list.filter(a=>a.sign==='#bfc5c7').length,6);
assert.equal(findAddress(list,69),undefined);
assert.equal(scene.getObjectByName('Palm house'),undefined);
const mounts=scene.getObjectByName('Carousel').children.filter(o=>o.isGroup);
assert.equal(mounts.length,8);
for(const seat of mounts){
  assert.equal(seat.children.length,1);
  const {index,attributes}=seat.children[0].geometry;
  assert(index&&index.count>attributes.position.count*2,'shared carved horse contours');
  assert(attributes.normal.array.every(Number.isFinite));
}
assert.equal(list.find(a=>a.id===36).name,'Clock Tower');
assert.equal(list[1].name,'Bakery');
for(const a of list) {
  assert([a.x,a.z,a.px,a.py,a.pz,a.angle].every(Number.isFinite),a.name);
  assert(a.py>-2.4&&a.py<-.6,'sign height '+a.name);
}
// Sample the actual collision meshes with the shoulder and head radii used
// by the walking cat. Check both sides of the path, including door sills.
for(const [lane,x,z,dx,dz] of [
  ['cinema service lane',101,141.03,34,0],
  ['workshop lane',-59.84,-7,0,22],
  ['former palm house',-59.84,4,13,0],
  ['generator passage',189.4,67.3,15,0],
  ['passage between 23 and 65',-78.3,85,17,0],
  ['photo studio passage',-78.3,42.56,18,0]
]){
  const n=Math.ceil(Math.hypot(dx,dz)*4);
  for(let i=0;i<=n;i++)for(const side of [-.20,.20]){
    const u=x+dx*i/n+(dz?side:0),v=z+dz*i/n+(dx?side:0);
    for(const [h,r] of [[.43,.405],[.8,.516]]){
      assert(!terrain.blocked(u,lawn+h,v,r,true,null,true,true),lane+' blocked at '+u+', '+v);
    }
  }
}
const signs=scene.getObjectByName('Enamel house numbers');
const bank=scene.getObjectByName('Market windows');
assert.equal(signs.children.length,2);
assert.equal(signs.children[1].geometry.attributes.position.count,50*list.length);
for(const n of signs.children)assert(n.geometry.attributes.position.array.every(Number.isFinite));
assert.equal(bank,undefined,'all short bays now use their own operable frontages');
const compact=terrain.shops.filter(g=>g.glazing?.compact);
assert.equal(compact.length,10);
assert.equal(new Set(compact.map(g=>g.parlour)).size,10);
for(const g of compact){
  assert(g.glazing.panes.length>=2&&g.width===7.98,'short store has rear glazing and unchanged width');
}
for(const k of [.61,.78,1.44,2.32,3.7,7.22]){
  const r=Math.max(8.4,Math.min(16.5,7.25+2.73*k));
  const pin={x:83.14,z:116.1,dx:0,dz:-1};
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
  position.set(a.x+Math.sin(a.angle)*d,lawn,a.z+Math.cos(a.angle)*d);
  const viewer=position.clone();viewer.y+=.98;
  for(let j=0;j<frames;j++)animateParade(time+=.1,.1,viewer,0,passenger,.1,null,position,mode);
}
const park=scene.getObjectByName('Parade scenery');
// Include merged scenery. Looking only at the individual buildings misses
// props such as the rear foot of the observation wheel in the record bins.
park.updateMatrixWorld(true);
for(const id of [15,17,18,19,20,21,24,25,26,27,28,29,33]){
  const a=list.find(a=>a.id===id),point=new T.Vector3(),bounds=new T.Box3();
  const inside=new T.Box3().setFromCenterAndSize(new T.Vector3(a.x,-1.54,a.z),new T.Vector3(14.8,5.78,a.w-1));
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
// The compact windows now share the permanent fitted shops' glass test.
for(let id=36;id<=40;id++){
  const pane=glass(id);
  if(id>=38){
    const house=park.children.find(g=>g.userData.address?.id===id);
    const fixed=house.children.filter(n=>n.userData.streetGlass&&n.userData.solidGlass);
    assert.equal(fixed.length,2);
    for(const n of fixed){
      const top=n.position.y+n.scale.y/2;
      assert(top>=6.4&&n.position.y-n.scale.y/2<.67,'window gap at '+id);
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
console.log('Street map and 78 addresses, independent shop windows, lobbies and streamed nursery passed.');

const {createCat}=await import('../src/cat.js?v=57');
const player=createCat(scene,terrain,new T.Group()),eye=new T.PerspectiveCamera(75,1.6,.06,800);
player.change('bobtail');
player.active(true);
player.visit('orchid');
const frameCat=(frames,go=0,turn=0)=>{
  for(let i=0;i<frames;i++)player.update(1/60,eye,go,turn,!!turn);
};
const torso=()=>player.root.children.find(o=>o.name===player.name&&o.visible).children[0].children.find(o=>o.isMesh);
frameCat(300);
assert.equal(torso().rotation.x,0,'five seconds of quiet before sitting');
frameCat(20);
assert(torso().rotation.x<-.2&&torso().rotation.x>-1.4,'ease down');
player.pan(.16,0);
frameCat(45);
assert(torso().rotation.x<-1.5,'camera orbit leaves the cat seated');
const here=player.position.clone();
frameCat(1,1);
assert(player.position.distanceTo(here)>.001,'move immediately from a sit');
frameCat(15,1);
assert.equal(torso().rotation.x,0);
player.visit('orchid');
frameCat(322);
frameCat(15,0,1);
assert.equal(torso().rotation.x,0,'turn interrupts an incomplete sit');
frameCat(390);
assert(torso().rotation.x<-1.5);
player.jump();frameCat(1);
assert(!player.grounded&&torso().rotation.x===0,'jump from a sit');
assert.equal(player.name,'Short-tailed tabby');
player.visit('orchid');
for(const shot of ['front','side','full','profile','right','back']){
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
// Walk both ways through all sides of the empty halls, including scaled
// buildings, the narrow cinema lane, and the two organ promenades.
assert.equal(terrain.doors.entrances.length,review.length*4);
assert.equal(scene.getObjectByName('Lobby doors').count,review.length*8);
const crossHall=()=>{
  player.cross();
  for(let i=0;i<84;i++)player.update(1/30,eye,0,0,0);
};
for(const a of review){
  const gates=terrain.doors.entrances.filter(d=>d.lobby===a.id);
  assert.equal(gates.length,4);
  visit(a.id,1);
  assert(gates[0].open>.98,'sliding door opens for walker '+a.id);
  visit(a.id,35);
  assert(gates.every(d=>d.open===0),'sliding doors close '+a.id);
  for(const d of gates){
    const distance=()=>(player.position.x-d.x)*d.u+(player.position.z-d.z)*d.v;
    assert(terrain.doors.car(d.x,d.z,.72,new T.Vector3()),'car barrier '+a.id);
    const start=new T.Vector3(d.x+d.u*1.18,lawn,d.z+d.v*1.18);
    player.visit(a,{start,angle:-d.angle});
    assert.equal(player.door,'Enter','arrival '+a.id);
    crossHall();
    assert(distance()<-1.2&&terrain.doors.inside(player.position),'walk into '+a.id);
    assert.equal(player.door,'Exit','inside '+a.id);
    crossHall();
    assert(distance()>.69&&!terrain.doors.inside(player.position),'walk out of '+a.id);
  }
}
console.log('All 52 hall entrances and exits, automatic doors and car barriers passed.');
for(const a of list.filter(a=>a.compact)){
  player.visit(a);shopWalk(24);
  assert.equal(player.door,'Enter','storefront '+a.id);
  player.cross();shopWalk(145);
  assert(player.door&&player.door!=='Enter','inside '+a.id);
  player.pan(Math.PI,0);
  for(let i=0;i<48&&player.door!=='Exit';i++)shopWalk(1,1);
  assert.equal(player.door,'Exit','at the threshold of '+a.id);
  player.cross();shopWalk(175);
  assert.equal(player.door,'Enter','outside storefront '+a.id);
}
player.visit('shops');
player.update(1/60,eye,0,0,0);
assert(player.position.y>lawn+.05,'stand on the avenue');
console.log('Bobtail portraits, jump, landing and street surface passed.');

// Visit via house number, rather than the interior preview shortcut. This
// crosses the real kerb, sliding door, room floor and auto-exit path.
const specs=()=>{
  const pairs=[];
  player.root.traverseVisible(n=>{if(n.name==='Double Take spectacles')pairs.push(n);});
  assert(pairs.length<=1,'Only one pair of spectacles per visitor');
  return pairs[0];
};
function shopWalk(frames,go=0){
  for(let i=0;i<frames;i++){
    eye.fov=75;
    player.update(1/60,eye,go,0,0);
    player.updateShops(1/60,eye,true);
    assert(eye.position.toArray().every(Number.isFinite));
  }
}
// Check the view the visitor actually gets after the Disco lift. The
// neighbouring gelateria must never block the straight walk to the cinema.
{
  const disco=list.find(a=>a.id===39),palace=list.find(a=>a.id===8);
  const street=new T.Vector3(palace.x,0,palace.z-palace.d/2);
  player.visit('party');shopWalk(45);assert.equal(player.door,'Ride down');
  player.cross();shopWalk(440);
  assert(Math.abs(player.position.y-lawn)<.13);
  const gaze=eye.getWorldDirection(new T.Vector3()).setY(0).normalize();
  const toCinema=street.sub(player.position).setY(0).normalize();
  assert(gaze.dot(toCinema)>.999,'Disco lobby should face the Palace marquee');
  assert(Math.abs(gaze.x-Math.sin(disco.angle))<.01);
  shopWalk(100,1);
  assert(Math.abs(player.position.y-lawn-.054)<.005,'walk on the Disco approach');
  shopWalk(151,1);
  assert.equal(player.door,'Auditorium','unobstructed route across the street');
  player.visit('discoexit');shopWalk(10);assert.equal(player.door,'Disco');
  player.cross();
  for(let i=0;i<540&&player.door!=='Ride down';i++)shopWalk(1);
  const club=terrain.towers.find(t=>t.party);
  const {hall,lightSwitch,level}=await import('../src/ballroom-plan.js?v=76');
  assert(club.privateVisit&&club.inside(player.position),'ride the lift back to the private foyer');
  assert.equal(player.door,'Ride down');
  const atPad=([x,z],height)=>{
    const [a,b]=club.point(club.dance+z*club.danceScale,club.danceSide+x*club.danceScale);
    assert(Math.hypot(player.position.x-a,player.position.z-b)<.43,'walk to switch at '+[x,z]);
    const landing=club.upper+height*club.danceScale;
    const top=club.floor(a,b,landing);
    assert(top>=landing&&top<=landing+.21,'correct switch level');
    assert(Math.abs(player.position.y-top)<.025,'feet on switch');
  };
  player.walkToButton();shopWalk(440);atPad([0,0],0);
  // Steering should always take over from the centre switch, even
  // during a solo. Walk between the sheep and the dachshund
  // in both directions using normal player input and collision substeps.
  function steerTo(x,z,limit=110){
    const [a,b]=club.point(club.dance+z*club.danceScale,club.danceSide+x*club.danceScale);
    for(let i=0;i<limit;i++){
      const u=a-player.position.x,v=b-player.position.z;
      if(Math.hypot(u,v)<.11){player.releasePad();return;}
      player.pad({heading:Math.atan2(u,-v),force:1,freeLook:true,touch:true});
      shopWalk(1);
    }
    assert.fail('Disco path blocked heading to '+[x,z]+' from '+[club.side(player.position)-club.danceSide,club.depth(player.position)-club.dance].map(a=>a/club.danceScale));
  }
  steerTo(0,2.34,42);
  steerTo(-3.12,2.34);steerTo(-3.12,1.34);steerTo(-3.12,2.34);
  steerTo(-5.31,2.34);steerTo(0,2.34);steerTo(0,8.1);steerTo(0,12);
  player.visit('balcony');
  atPad([hall.balconyView.x,hall.balconyView.z],level);
  player.walkToButton();shopWalk(140);atPad(lightSwitch,level);
  player.visit('workshops');shopWalk(15);
  const toLane=new T.Vector3(-60.3,0,42.56).sub(player.position).setY(0);
  assert(toLane.length()>8&&toLane.length()<18,'workshop lawn preview');
  assert(eye.getWorldDirection(new T.Vector3()).setY(0).normalize().dot(toLane.normalize())>.98,'view towards the passage between workshops');
}
for(const [id,name,action] of [[3,'Air Mail','Send a letter'],[7,'Bella Gelato','Order gelato'],[16,'The Long Page','Open the atlas'],
  [15,'Side B','Spin the record'],[26,'Wool & Weft','Weave a scarf'],[33,'Bloom & Co.','Open the flower'],
  [24,'One Lump','Pour the tea'],
  [17,'Rain Check','Test the umbrella'],
  [21,'Odd Socks','Spin the wash'],
  [20,'Still Life','Take a portrait'],
  [29,'Light Air','Inflate a fish'],
  [18,'Double Take','Read the chart'],[19,'Turn Twice','Open the safe'],
  [25,'Sunny Side','Order sunrise'],[27,'One Note','Play one note'],
  [28,'Forty Winks','Count sheep']]){
  const a=list.find(a=>a.id===id);
  assert.equal(a.name,name);
  assert.equal(a.sign,'#1259b2');
  player.visit(a);shopWalk(40);
  if(id===18)assert(!specs(),'Window shopping does not fit glasses');
  if(id===19)assert(specs(),'Keep the frames at the next address');
  assert.equal(player.door,'Enter');
  player.cross();shopWalk(150);
  assert.equal(player.door,'Exit');
  const pair=specs();
  if(id===18){
    assert(pair,'Crossing the door fits glasses before pressing anything');
    const card=scene.getObjectByName('Fitting card');
    assert(card.visible&&card.userData.coat===4,'Bobtail portrait appears on arrival');
  }
  player.cross();shopWalk(180);
  assert.equal(player.door,'Enter');
  assert.equal(specs(),pair,'The same frames leave with the cat');
  player.cross();shopWalk(180);
  assert.equal(specs(),pair,'No second pair on re-entry');
  for(let i=0;i<70&&player.position.y<lawn+.14;i++)shopWalk(1,1);
  assert(player.position.y>=lawn+.14,name+' reaches the plunger');
  assert.equal(player.door,action);
  if(id===19){
    shopWalk(225);
    assert(eye.fov<50,'Zoom into the open safe when watching from the central mark');
    shopWalk(247);
    assert.equal(eye.fov,75,'Release the camera after the small door shuts');
  }
}
console.log('New blue addresses, real doorways, return trips and triggers passed.');

// A tap on the near edge of the marker should walk to its centre.
player.visit('keys');shopWalk(26);
const button=scene.getObjectByName('keys').getObjectByName('Service plate');
const middle=button.getWorldPosition(new T.Vector3());
const light=button.getObjectByName('Contact ring'),face=button.getObjectByName('Service button');
const bird=middle.clone();
bird.y=player.birdStep(bird.x,bird.z,player.position.y);
assert(Number.isFinite(bird.y));
for(let i=0;i<20;i++)player.updateShops(1/60,eye,false,bird);
assert(Math.abs(face.scale.y-1)<1e-6);
assert(!light.visible,'a landed bird cannot press the switch');
shopWalk(1);
eye.updateProjectionMatrix();eye.updateMatrixWorld();
const tap=button.localToWorld(new T.Vector3(.12,.105,.839)).project(eye);
player.pick(eye,tap.x,tap.y);shopWalk(169);
assert(Math.hypot(player.position.x-middle.x,player.position.z-middle.z)<.039);
assert.equal(player.door,'Open the safe');
assert(light.visible&&face.scale.y<.2);
assert(Math.abs(player.position.y-face.localToWorld(new T.Vector3(0,.164,0)).y)<.0001);
for(let i=0;i<6;i++)player.updateShops(1/60,eye,false,bird);
assert(!light.visible&&Math.abs(face.scale.y-1)<1e-6,'switching to a bird releases the key');

// Time the stop from the actual ring lighting, including a held touch
// and a release while the paws are still planted.
for(const [hz,touch,release] of [[60,false,false],[30,true,false],[60,false,true],[30,true,true]]){
  player.visit('keys');shopWalk(9);
  if(touch)player.pad({heading:player.bearing,force:1,touch:true,freeLook:true});
  function tick(forward=true){
    player.update(1/hz,eye,!touch&&forward?1:0,0,0);
    player.updateShops(1/hz,eye,true);
  }
  for(let i=0;i<2*hz&&!light.visible;i++)tick();
  assert(light.visible,'walking onto the shop button closes the contact');
  const contact=player.position.clone();
  for(let i=0;i<hz/10;i++){
    if(release&&touch&&i===2)player.releasePad();
    tick(!release||i<2);
    assert(light.visible&&player.position.equals(contact),'stay planted for 100 ms at '+hz+' Hz');
  }
  tick(!release);
  assert.equal(player.position.equals(contact),release,'only held controls resume after contact');
  if(release){
    if(touch)player.pad({heading:player.bearing,force:1,touch:true,freeLook:true});
    tick();
  }
  assert(player.position.distanceTo(contact)>.0001,'a held plate must not extend the pause');
  if(touch)player.releasePad();
}
console.log('Shop button pause, held input and release at 30 and 60 Hz passed.');

player.visit('photo');shopWalk(30);
for(let i=0;i<90&&player.position.y<lawn+.14;i++)shopWalk(1,1);
shopWalk(189);
assert.equal(scene.getObjectByName('Portrait print').userData.glasses,true,'The cat wears the frames in its printed portrait');
const fitted=new Set();
for(let i=0;i<5;i++){
  player.visit('optics');shopWalk(2);
  fitted.add(player.name);
  const pair=specs();
  assert(pair&&pair.parent.layers.mask===pair.layers.mask,'Fitted to '+player.name);
  shopWalk(360);
  const seatedTorso=torso();
  assert(seatedTorso.rotation.x<-1.5,'sit whilst wearing spectacles');
  player.change();shopWalk(8);
  assert.equal(seatedTorso.rotation.x,0);
  assert.equal(torso().rotation.x,0,'fresh idle clock on a coat change');
  assert(!specs(),'Another cat gets bare eyes even inside the shop');
  player.visit('shops');shopWalk(2);
  assert(!specs());
}
assert.equal(fitted.size,5);
console.log('All five visitors keep their glasses until an exchange, including at Still Life.');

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
// Look straight at the building from the same spot in both modes. The
// miniature must not keep the portico or foyer in the scene.
visit(8,3);
const detail=scene.getObjectByName('Palace portico');
assert(detail&&scene.getObjectByName('Palace foyer'));
let freed=0;
detail.traverse(o=>{if(o.userData.visitPanel)o.material.map.addEventListener('dispose',()=>freed++);});
visit(8,3,1,'toy');
assert(!scene.getObjectByName('Palace portico')&&!scene.getObjectByName('Palace foyer'));
assert(freed>0,'Close-up sign textures released in Toy View');
assert(cinema.obstructed(2.77,cinema.front+1.25));
assert(!cinema.obstructed(0,cinema.front+1.25));
assert(!scene.getObjectByName('Palace auditorium'));
player.visit(entrance);
walk(24,null,0);
assert.equal(player.door,'Enter');
player.cross();walk(161,null,0);
assert.equal(player.door,'Auditorium');
assert(scene.getObjectByName('Palace foyer'));
const royalBox=scene.getObjectByName('Royal Box Express');
assert(royalBox);
const firstStop=royalBox.position.x;
walk(72,null,0);
assert.notEqual(royalBox.position.x,firstStop,'Popcorn chair moves above the counters');
assert(!scene.getObjectByName('Palace auditorium'));
player.cross();walk(512,null,0);
assert(player.indoors);
assert.equal(player.door,'Front row');
assert.equal(filmPlayer.plays,0);
const auditorium=scene.getObjectByName('Palace auditorium');
assert(!scene.getObjectByName('Palace portico'));
assert(auditorium.getObjectByName('Palace projector'));
assert.equal(auditorium.getObjectByName('Light from projection booth').layers.mask,8);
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
    const corner=new T.Vector3(x,y,0).applyMatrix4(film.matrixWorld);
    const sightline=new T.Raycaster(eye.position,corner.clone().sub(eye.position).normalize(),0,eye.position.distanceTo(corner)-.005);
    sightline.layers.set(3);
    assert(!sightline.intersectObject(auditorium,true).some(hit=>hit.object.isMesh&&!hit.object.material.transparent),
      'Unobstructed film corner at '+aspect);
    corner.project(eye);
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
assert(scene.getObjectByName('Royal Box Express'),'Foyer rebuilt on descent');
console.log('Palace Cinema detail, Toy View, foyer, lift, sightlines, replay, return and release passed.');
assert.deepEqual(list.filter(a=>a.cottage).map(a=>a.id),[41,42,43,44,45,46,47,48,49,50,51,52,81,82,83,84]);
for(const a of list.filter(a=>a.cottage)){
  const distance=a.front-a.centre;
  const px=a.x+Math.sin(a.angle)*distance,pz=a.z+Math.cos(a.angle)*distance;
  assert(terrain.doors.car(px,pz,.72,new T.Vector3()),a.name+' car barrier');
  assert(terrain.doors.inside(new T.Vector3(a.x,lawn+.45,a.z)),a.name+' interior');
  const g=park.children.find(g=>g.userData.address?.id===a.id);
  const panes=g.getObjectsByProperty('name','Cottage glass');
  assert.equal(panes.length,2,a.name+' casements');
  assert(panes.every(n=>n.userData.solidGlass));
  const home=g.userData.tent.home;
  player.visit(a);
  if(a.id>=81){
    const {x,z}=player.position;
    assert(!streetPlan.nearRoad(x,z,.45),a.name+' arrival on the road');
    const r=g.userData.tent.radius*1.03;
    assert(!streetPlan.nearRoad(a.x,a.z,r),a.name+' interrupts traffic');
    for(let i=0;i<32;i++){
      const theta=i*Math.PI/16;
      assert.equal(groundAt(a.x+r*Math.cos(theta),a.z+r*Math.sin(theta)),lawn,a.name+' uneven foundation');
    }
  }
  let swing=0;
  const q=walk(106,()=>{swing=Math.max(swing,home.opening);});
  assert(home.ready&&swing>.82,a.name+' open leaves');
  assert(Math.hypot(q.x-a.x,q.z-a.z)<a.front,a.name+' inside');
  assert(panes.every(n=>n.material.opacity<.1),a.name+' real view');
  const host={41:'otter',42:'rabbit',43:'horse',45:'koala',46:'seaLion',47:'hen',50:'hedgehog',81:'crane',82:'pig',83:'sheep',84:'doe'}[a.id];
  if(a.id===43){
    assert(!g.getObjectByName('terrapin'));
    const point=g.localToWorld(new T.Vector3(-1.01,.31,-.27));
    assert(!home.hit(point.x,point.y,point.z,.31),'clear the old resident collision too');
  }
  if(host){
    const resident=g.getObjectByName(host);
    assert(resident,a.name+' missing resident');
    // Check the resident in world space, independent of the larger room.
    const size=resident.getWorldScale(new T.Vector3()).x;
    if(host==='hedgehog')assert(Math.abs(size-.72*5.48/5.44)<1e-6);
    if(host==='horse')assert(Math.abs(size-2.3)<1e-6);
    if(host==='rabbit')assert(Math.abs(size-1.22*.7*6.49/5.44)<1e-6);
    resident.traverse(o=>{
      if(!o.isMesh)return;
      assert(o.geometry.index,host+' lost smooth surfaces in cottage');
      if(o.name==='Stargazer scarf')assert.equal(o.geometry.index.count,219,'three uninterrupted bands');
    });
  }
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
console.log('16 cottages, sphinx passage and solar hall, airlock and raised lift passed.');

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
