import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
const paint=new Proxy(function(){return paint;},{get(_,k){return k===Symbol.toPrimitive?()=>0:paint;}});
globalThis.document={createElement:()=>({getContext:()=>paint})};
globalThis.location={search:process.argv.includes('--lite')?'?quality=lite':'?quality=full'};
globalThis.Path2D=function(){return paint;};
globalThis.matchMedia=()=>({matches:false});
const {streetShops,frontage}=await import('../src/high-street.js?v=57');
const {belfryMap}=await import('../src/belfry.js?v=42.5');
const {catRooms}=await import('../src/cat-rooms.js?v=57');
const {playableCat}=await import('../src/bobtail.js?v=57');
const {stepAt,run}=await import('../src/meridian.js?v=57');
// The lids move on the face while the pupil remains fixed. Sample each pose
// and the intermediate frames so a hole or invalid projection cannot hide.
{
  for(let coat=0;coat<=4;coat++){
    const model=playableCat(new T.Group(),coat);
    const {position,uv}=model.eyes.children[0].geometry.attributes;
    for(const sign of [-1,1]){
      const u=[],x=[],y=[];
      for(let i=0;i<position.count;i++)if(position.getX(i)*sign>0){
        u.push(uv.getX(i));x.push(position.getX(i));y.push(position.getY(i));
      }
      const span=a=>Math.max(...a)-Math.min(...a);
      assert(Math.abs(span(x)-span(y))<.0001,'round eyes');
      const inward=((Math.max(...u)+Math.min(...u))*.5-.5)/span(u);
      assert(Math.abs(inward-(coat===4?.07:0))<.001,'only Gugu looks slightly inwards');
    }
    model.blink(2.01);
    assert(uv.array.every(Number.isFinite));
  }
  const tabby=playableCat(new T.Group(),4);
  const eye=tabby.eyes.children[0].geometry,attr=eye.attributes;
  const heights=[];
  for(const amount of [-1,-.5,0,.5,1]){
    tabby.lids(amount);
    for(const name of ['position','uv','normal'])assert(attr[name].array.every(Number.isFinite));
    assert(attr.uv.array.every(n=>n>=0&&n<=1));
    const box=new T.Box3().setFromBufferAttribute(attr.position);
    heights.push(box.max.y-box.min.y);
  }
  assert(heights.every((h,i)=>!i||h>heights[i-1]));
  assert(heights[2]>heights[4]*.9,'eyes stay round at rest');
  tabby.root.updateMatrixWorld(true);
  const feet=tabby.legs.map(({hip})=>new T.Box3().setFromObject(hip).min.y);
  assert(feet.every(y=>Math.abs(y)<.0001),'all four paws on the ground');
}
const park=new T.Scene(),root=new T.Group(),camera=new T.PerspectiveCamera(75,16/9,.1,500);
const cat=playableCat(root,0),mark=new T.Mesh(new T.CircleGeometry(1,20));
const tower={name:'Clock tower',x:38,y:-.5,z:4,angle:.7};
const house=new T.Group();house.position.set(tower.x,tower.y,tower.z);house.rotation.y=tower.angle;tower.gallery=belfryMap(house);
const entries=[
  ['bakery',83.14,98,'Ring for cake'],['toys',59.02,98,'Dispatch train'],
  ['post',71.08,98,'Send a letter','Air mail carriage'],
  ['gelato',105.8,98,'Order gelato','Sundae trolley'],
  ['books',33.12,122,'Open the atlas','Paper midway'],
  ['records',17.03,122,'Spin the record','Turntable'],
  ['wool',194,14.01,'Weave a scarf','Woven scarf',Math.PI/2],
  ['flowers',168,-105,'Open the flower','Bloom',Math.PI],
  ['tea',194,-70.97,'Pour the tea','Tilt kettle',Math.PI/2],
  ['rain',-61,-6.01,'Test the umbrella','Rain canopy',-Math.PI/2],
  ['socks',-61,52.03,'Spin the wash','Running drum',-Math.PI/2],
  ['photo',-61,34.09,'Take a portrait','Portrait print',-Math.PI/2],
  ['balloons',194,54.12,'Inflate a fish','Flying fish',Math.PI/2],
  ['optics',-61,10.045,'Read the chart','Left trial lens',-Math.PI/2],
  ['keys',-61,22.08,'Open the safe','Mouse door',-Math.PI/2],
  ['eggs',194,-58.96,'Order sunrise','Fried sunrise',Math.PI/2],
  ['music',194,30.06,'Play one note','Triangle beater',Math.PI/2],
  ['pillows',194,42.09,'Count sheep','sheep',Math.PI/2]
].map(([id,x,z,badge,part,angle=0])=>({name:id,parlour:id,x,z,badge,part,y:-.5,angle}));
park.add(root);root.add(mark);
const rooms=catRooms(park,{shops:[tower,...entries]},root,mark,[]);
const tick=(t,pedal=0,turn=0)=>{
  for(let j=0;j<Math.round(t*60);j++){
    rooms.update(1/60,camera,cat,pedal,turn);
    assert([...camera.position,...camera.quaternion,...root.position].every(Number.isFinite));
    if(!rooms.active)break;
  }
};

for(const e of entries){
  const g=new T.Group();g.position.set(e.x,e.y,e.z);g.rotation.y=e.angle;park.add(g);frontage(g,e.parlour);
}
const shops=streetShops(park,entries);
for(const e of entries){
  const p=root.position;
  const u=Math.sin(e.angle),v=Math.cos(e.angle);
  p.set(e.x+9*u,e.y,e.z+9*v);
  const advance=()=>{
    shops.update(1/60,camera.position,p,2);
    p.y=shops.floor(p.x,p.z,p.y)??e.y;
  };
  for(let j=0;j<90;j++)advance();
  assert(!rooms.check());
  assert(!shops.clear(e.x+2*v+3.5*u,e.z-2*u+3.5*v,e.y));
  assert(shops.fascia(p,-e.angle)>.95,e.name+' faces the approach');
  const {badge}=e;
  // Odd Socks now has its switch at the back of the entry ramp, inside the drum.
  for(let j=0;j<(e.name==='socks'?300:245);j++){
    p.x-=u*.06;p.z-=v*.06;advance();
    if((p.x-e.x)*u+(p.z-e.z)*v<3.95)assert(shops.clear(p.x,p.z,p.y),p.z);
    // The rim lifts the feet before there is enough weight to press.
    if(shops.title(p)===badge&&shops.active(p)?.slot.current.plate.value>0)break;
  }
  const landing=e.y+(e.name==='socks'?.475*.9:0);
  assert.equal(shops.title(p),badge);assert(p.y>landing+.16);
  assert(!rooms.check());assert.equal(root.parent,park);
  const s=shops.active(p);assert(s.slot.current);
  for(let j=1;j<9;j++){
    assert(!s.slot.current.plate.lit);
    advance();
  }
  assert(s.slot.current.plate.lit,'nine frames to full travel at 60 Hz');
  // Measure each performance from contact at the bottom of the stroke.
  for(let j=0;j<12;j++)advance();
  assert(s.room.getObjectByName('Opal glow'),e.name+' has gentle lamp halos');
  const plate=s.room.getObjectByName('Service plate');
  assert(plate.getObjectByName(e.name+' emblem')&&plate.getObjectByName('Contact ring').visible);
  assert(s.slot.current.plate.lit&&p.y<landing+.16,e.name+' settles with the switch');
  if(e.part){
    const prop=s.room.getObjectByName(e.part);
    const state=()=>[...prop.position,...prop.scale,...prop.quaternion,prop.visible];
    const rest=state();
    const atlas=e.name==='books'&&s.room.getObjectByName('West cover');
    if(atlas)assert(atlas.rotation.z< -3.1&&prop.rotation.x< -1.52,'book starts shut, insert folded');
    const actor={records:'zebra',wool:'sheep',flowers:'stag',socks:'rabbit'}[e.name];
    if(e.name==='records'){
      let hides=0;
      s.room.getObjectByName(actor).traverse(m=>{
        if(!m.material?.defines?.ZEBRA_STRIPES)return;
        assert(!m.material.map);
        const a=m.geometry.attributes;
        assert.equal(a.hidePosition.count,a.position.count);
        hides++;
      });
      assert(hides>=3,'Continuous zebra pattern across head, neck and breast');
    }
    const head=actor&&s.room.getObjectByName(actor).getObjectByName('Head');
    const top={records:1.355,wool:1.166,flowers:1.215,socks:1.151}[e.name];
    const clearance=new T.Box3();
    for(let j=0;j<222;j++){
      advance();
      if(head&&j%12===0){
        s.room.updateMatrixWorld(true);
        assert(clearance.setFromObject(head,true).min.y>s.room.position.y+top*s.room.scale.y,e.name+' head clears counter');
      }
    }
    if(e.name==='rain'){
      assert.equal(s.room.getObjectByName('Runoff'),undefined);
      assert(s.room.getObjectByName('Shower').visible&&prop.scale.x>.99,'rain above the open umbrella');
    }
    if(e.name==='socks'){
      assert(!plate.parent.visible&&plate.parent.position.y<.13,'the switch retracts below the running surface');
      assert(Math.abs(prop.rotation.z)>Math.PI,'the drum turned');
    }
    assert.notDeepEqual(state(),rest,e.name+' delivers on contact');
    if(atlas){
      assert(Math.abs(atlas.rotation.z)<.001&&Math.abs(prop.rotation.x)<.001,'boards and insert open completely');
      for(let j=0;j<372;j++){
        const angle=atlas.rotation.z;
        advance();
        assert(atlas.rotation.z<=angle+1e-5&&prop.scale.y===1,'fold at a hinge, no shrink');
      }
      assert(atlas.rotation.z< -3.14&&prop.rotation.x< -1.57,'book folds flat again');
    }
    if(e.name==='photo')assert.equal(prop.userData.coat,2,'Printed portrait matches the visitor');
    if(e.name==='keys'||e.name==='music'){
      const phone=new T.PerspectiveCamera(86,390/844,.06,800);
      phone.position.set(p.x+4.2*u,p.y+2.05,p.z+4.2*v);
      shops.frameDetail(p,phone,-e.angle,0);
      assert(e.name==='keys'?phone.fov<70:phone.fov>100&&phone.fov<=110,e.name+' phone view at the plate');
      phone.fov=86;
      shops.frameDetail(p,phone,Math.PI-e.angle,0);
      assert.equal(phone.fov,86,'free look releases the shop camera');
    }
    if(s.slot.current.counterSign){
      // At 21 the visitor leaves the sign behind when entering the drum.
      const approach=e.name==='socks'?p.clone().add(new T.Vector3(u*3,0,v*3)):p;
      assert(shops.counterView(approach,-e.angle,1.72)>.9);
      assert.equal(shops.counterView(approach,-e.angle,.46),0);
      assert.equal(shops.counterView(approach,Math.PI-e.angle,1.72),0);
    }
    for(let j=0;j<396;j++){
      if(e.name==='keys'&&(j===0||j===72||j===120||j===234)){
        const outer=s.room.getObjectByName('Bank door'),mouse=s.room.getObjectByName('Resident mouse');
        if(j===0)assert(outer.rotation.y>1.6&&prop.rotation.y< -1.3&&mouse.position.z>0,'A visitor inside both safes');
        if(j===72)assert(s.room.getObjectByName('Mouse paw').position.z>.51,'Paw on inside handle');
        if(j===120)assert(outer.rotation.y>1.6&&Math.abs(prop.rotation.y)<.001&&mouse.position.z<-.8,'Mouse shuts the little door first');
        if(j===234)assert(Math.abs(outer.rotation.y)<.001);
      }
      if(e.name==='pillows'&&(j===0||j===176||j===390)){
        const value=s.room.getObjectByName('Sheep counter').userData.reading;
        assert.equal(value,j===0?'002':j===176?'ZZZ':'000');
      }
      advance();
    }
    assert.equal(plate.position.y,.022);
    assert(shops.action(p));
    for(let j=0;j<12;j++)advance();
    assert.equal(plate.position.y,.022,'only the face moves inside the fixed collar');
    assert(plate.getObjectByName('Contact ring').visible,'still held during a second cycle');
  }
  let verts=0;s.room.updateMatrixWorld(true);
  s.room.traverse(o=>{
    assert(o.matrixWorld.elements.every(Number.isFinite));
    if(o.geometry){
      const pos=o.geometry.attributes.position;
      assert(pos.array.every(Number.isFinite));
      verts+=pos.count;
    }
  });
  assert(verts>5000);console.log(e.name,verts,'vertices');
  shops.visit(p,e.parlour);assert.equal(shops.title(p),'Exit');
  let route;shops.action(p,{follow:a=>route=a});const [x,z]=route.at(-1);assert((x-e.x)*u+(z-e.z)*v>3.5);
  p.set(0,0,0);for(let i=0;i<100;i++)advance();
  assert(!s.slot.current);assert(!s.room.children.length);
}
// Cross the post office between both original shops without changing scenes.
const p=root.position;
p.set(entries[0].x,entries[0].y,98);
shops.visit(p,'bakery');
const first=shops.active(p);
p.z=105;
let clearGlass=false;
for(let j=0;j<224;j++){
  p.x=entries[0].x-j*.122;
  shops.update(1/60,camera.position,p);
  if(first.glass.opacity<.33)clearGlass=true;
}
p.set(entries[1].x,entries[1].y,98);
shops.update(1/60,camera.position,p);
const second=shops.active(p);
assert(clearGlass&&second.slot.current);
if(process.argv.includes('--lite'))assert(!first.slot.current&&first.glass.opacity>.97);
shops.release();
assert(!first.slot.current&&!second.slot.current);
assert.equal(second.glass.opacity,1);
root.position.set(...tower.gallery.point([0,.244,.62]));
assert.equal(rooms.check(),'clockwork');
rooms.open('clockwork','',camera);tick(.94);assert(!rooms.private);
tick(2.01);
const cabin=root.parent;
assert(rooms.private&&cabin.getObjectByName('Meridian express')&&!cabin.getObjectByName('clockwork'));
tick(1.51);
assert.equal(root.parent,cabin,'only the cabin and passenger cross the change of coordinates');
tick(1.23);assert(rooms.private&&root.parent!==cabin);
rooms.pad({force:1,direction:0});rooms.scroll(-100);
let peak=0;
for(let i=0;i<138;i++){
  const prev=root.position.clone();tick(1/60);
  peak=Math.max(peak,root.position.distanceTo(prev)*60);
}
assert(peak<5.5,'gentle lift exit');
const rest=root.position.clone();tick(.55);
assert(root.position.distanceTo(rest)<.01,'no stale drag after the doors open');
assert.equal(rooms.title,'Ride up');
rooms.action();tick(2);
const onBelt=root.position.clone();
rooms.release();rooms.reverse();rooms.scroll(1);tick(2,-1,0);
assert(root.position.y>onBelt.y,'belt carries the rider uphill without input or on reverse');
tick(13);
assert.equal(rooms.title,'');
assert(camera.position.distanceTo(root.position)>7.95);
tick(.05,0,-1);tick(30,1);
assert.equal(rooms.title,'Ride again');
assert(root.position.distanceTo(rest)<.01,'return to the same landing');
tick(4);assert(rooms.active&&rooms.title==='Ride again');
rooms.reverse();tick(9);
assert(!rooms.active);assert.equal(root.parent,park);
assert(Math.abs(Math.hypot(root.position.x-tower.x,root.position.z-tower.z)-4.56)<.001);
for(const aspect of [.46,1.65]){
  camera.aspect=aspect;camera.fov=aspect<.85?86:75;camera.updateProjectionMatrix();
  rooms.open('clockwork','gearwalk');
  const pad={direction:0,force:1};
  rooms.pad(pad);
  const top=stepAt(run).p;
  for(let j=0;j<1200&&root.position.distanceTo(top)>.001;j++)tick(1/60);
  assert(root.position.distanceTo(top)<.001&&rooms.title==='');
  const spot=root.position.clone(),site=root.parent;
  const hand=site.getObjectByName('Dial minute'),bird=site.getObjectByName('Clock rooster');
  const pos=new T.Vector3(),clip=()=>{
    camera.updateMatrixWorld();
    return bird.getWorldPosition(pos).add(new T.Vector3(0,1.3,0)).project(camera);
  };
  tick(1.42);
  assert(Math.abs(hand.rotation.z+Math.PI*5/3)<.02);
  assert(bird.visible&&bird.position.z<0,'bird waits indoors');
  pad.direction=Math.PI;rooms.scroll(1);rooms.reverse();tick(3.6);
  assert(bird.visible&&bird.position.z<0&&Math.abs(hand.rotation.z+Math.PI*2)<.045);
  tick(.5);assert(bird.visible&&bird.position.z<0);
  tick(3);
  assert(bird.getWorldPosition(pos).z< -26.61*.8,'the whole body walks out past the shutter');
  const projected=clip();
  assert(Math.max(Math.abs(projected.x),Math.abs(projected.y))<.72&&Math.abs(projected.z)<1);
  assert(root.position.distanceTo(spot)<.001,'held stick and reverse cannot undo the climb');
  if(aspect<1){
    // The beak comes closest to the edge when the bird leans forward.
    tick(.8);camera.updateMatrixWorld();bird.updateWorldMatrix(true,true);
    const beak=bird.children[0].localToWorld(new T.Vector3(0,2.36,1.531)).project(camera);
    assert(Math.abs(beak.x)<.9,'keep beak inside portrait view');
  }
  tick(aspect<1?7.55:8.35);assert(bird.position.z<0,'returns indoors behind the shutter');
  for(let j=0;j<150;j++){
    tick(1/60);
    camera.updateMatrixWorld(true);root.updateMatrixWorld(true);
    for(const z of [-.58,.97]){
      const point=root.localToWorld(new T.Vector3(0,.94,z)).project(camera);
      assert(Math.abs(point.x)<.85&&Math.abs(point.y)<.85,'frame the turn and the first slide bend');
    }
    if(j===59)assert(root.position.x<spot.x-.25,'walk into the slide automatically');
  }
  tick(12.5);assert.equal(rooms.title,'Ride again','held stick must not send the cat to the lift');
  rooms.release();tick(.08);
  if(aspect<1)rooms.pad({direction:0,force:1});else rooms.action();
  tick(3);assert(root.position.y>rest.y+.5,'repeat climb from the junction');
  rooms.release();tick(45);assert.equal(rooms.title,'Ride again');
  if(aspect<1)rooms.scroll(100);else tick(.2,-1);
  tick(9);assert(!rooms.active);
}
console.log('Cat rooms - eighteen shops, lift speed, landing, dial, rooster and return passed.');
