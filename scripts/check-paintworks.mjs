import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
const paint=new Proxy(function(){return paint;},{get(_,k){return k===Symbol.toPrimitive?()=>0:paint;}});
globalThis.document={createElement:()=>({getContext:()=>paint})};
globalThis.location={search:process.argv.includes('--lite')?'?quality=lite':'?quality=full'};
globalThis.Path2D=function(){return paint;};
globalThis.matchMedia=()=>({matches:false});

const {buildParade}=await import('../src/parade.js?v=51');
const scene=new T.Scene();
const {terrain}=buildParade(scene,[],[],{value:0});
const list=terrain.addresses;
const {createExplorers}=await import('../src/explore.js?v=51');
globalThis.window={addEventListener(){}};
document.addEventListener=()=>{};document.getElementById=()=>paint;
if(!scene.getObjectByName('Polar Lagoon')){const lagoon=new T.Group();lagoon.name='Polar Lagoon';scene.add(lagoon);}
terrain.observatory??={hover(){}};
const game=createExplorers(scene,terrain,paint,null,null,{gate:{leave(){}}});
const eye=new T.PerspectiveCamera(75,location.search==='?quality=lite'?390/844:16/9,.07,900);
game.setMode('drive');
const body=scene.getObjectByName('Meadow roadster');
const {mobile,packSurface}=await import('../src/mobile.js?v=43.6');
if(mobile)body.traverse(n=>{if(n.isMesh)packSurface(n.geometry);});
const works=terrain.paintworks,site=list.find(a=>a.driveIn),normal=new T.Vector3();
const dt=mobile?1/30:1/60;
const {timing}=await import('../src/enamel-show.js');
const far=eye.far;
assert.equal(site.id,30);
const room=()=>scene.getObjectByName('Colour laboratory');
const screen=new T.Vector3(),shown=new Set();
let stage;
const dish=body.getObjectByName('Radio dish'),parasol=body.getObjectByName('Striped parasol');
const landed=new Set(),retracting=new Set(),opening=new Set();
function checkFittings(){
  const model=body.userData.style,stow=works.roofStow;
  for(const [name,fitting] of [['Diver',dish],['Isetta',parasol]]){
    assert.equal(fitting.visible,name===model&&stow<1,model+' fitting visibility');
    if(!fitting.visible)continue;
    assert(Math.abs(fitting.scale.y-(1-stow))<1e-6);
    if(stow>0)(works.rise>0?opening:retracting).add(model);
  }
}
function checkShot(){
  // Track the real animated props in camera space, not just the timeline.
  // The nose of the press and the tiny fold-away badge are out of view at rest.
  stage??=room();
  checkFittings();
  const drop=stage.getObjectByName('Trial drop');
  if(drop.visible||stage.getObjectByName('Enamel spray').visible){
    assert.equal(works.roofStow,1,'Keep the spray path clear');
  }
  if(drop.visible&&drop.scale.x>1.4){
    // Compare the actual paint mesh against the surface of the selected hood.
    const lid=body.getObjectByName('Cockpit hinge').children[0];
    const roof=lid.children.find(c=>c.visible);
    roof.updateWorldMatrix(true,true);drop.updateWorldMatrix(true,true);
    const surface=new T.Box3().setFromObject(roof,true).max.y;
    const tip=new T.Box3().setFromObject(drop,true).min.y;
    assert(Math.abs(tip-surface)<.006,body.userData.style+' paint gap '+(tip-surface));
    landed.add(body.userData.style);
  }
  eye.updateMatrixWorld();
  for(const name of ['Paint tin','Trial drop','Inspection seal','Paint charge']){
    const item=stage.getObjectByName(name);
    if(!item.visible||item.scale.x<.87)continue;
    item.getWorldPosition(screen).project(eye);
    assert(Math.max(Math.abs(screen.x),Math.abs(screen.y),Math.abs(screen.z))<=1,
      name+' outside shot at '+screen.toArray());
    shown.add(name);
  }
}
function run(seconds,key){
  if(key)game.key({code:key});
  for(let i=0;i<Math.round(seconds/dt);i++){
    eye.fov=mobile?86:70;eye.updateProjectionMatrix();
    game.update(dt,eye);
    assert(eye.position.toArray().every(Number.isFinite));
    if(works.active){
      checkShot();
      assert(!terrain.blocked(...eye.position.toArray(),.085,true,null,false),'Spray camera inside solid geometry');
      assert(eye.position.distanceTo(body.position)>4,'Camera should show the entire car');
    }
  }
  if(key)game.release();
}

// Real steering, collision, finish buffers and camera. Start just outside
// the door, cross the sill, wait on the turntable, then reverse in for the rest of the colour cycle.
const models=['Diver','Comet','Isetta'];
const finish=i=>body.getObjectByName(models[i]).children[0].geometry.attributes.color.array.slice();
const defaults=models.map((_,i)=>finish(i)),first=[];
function checkColour(i){
  const paint=stage.getObjectByName('Enamel spray').material.color;
  for(const name of ['Paint tin','Paint charge','Trial drop']){
    assert(stage.getObjectByName(name).children[0].material.color.equals(paint),name+' mismatches spray');
  }
  const colours=body.getObjectByName(models[i]).children[0].geometry.attributes.color;
  const value=new T.Color(),epsilon=colours.normalized ? .5/255 : 1e-6;
  for(let j=0;j<colours.count;j++){
    value.fromBufferAttribute(colours,j);
    if(Math.max(Math.abs(value.r-paint.r),Math.abs(value.g-paint.g),Math.abs(value.b-paint.b))<=epsilon)return;
  }
  assert.fail(models[i]+' does not carry the colour just sprayed');
}
for(const side of [-3,0,3]){
  for(let d=-8;d<3;d+=.4){
    assert(!terrain.hitsCar(site.x+side,site.z+d,Math.PI,normal,true),'Doorway obstructed');
  }
}
assert(terrain.hitsCar(site.x+7.3,site.z-8,Math.PI,normal,true),'Keep the facade solid beside the entrance');
for(const [i,name] of models.entries()){
  game.cycle('drive',name.toLowerCase());
  assert.equal(body.userData.style,name);
  game.visit('paintworks');
  assert.deepEqual(finish(i),defaults[i],'A different model must retain its own paint');
  run(.95,'ArrowUp');
  assert(works.active);
  run(timing.paint-1.19);
  assert.deepEqual(finish(i),defaults[i],'Loading a tin alone cannot change the paint');
  for(let tick=0;tick<1/dt&&works.rise<.64;tick++)run(dt);
  assert(works.rise>.63&&Math.abs(body.position.y+4.54-works.rise)<.001,'Lift the car for painting');
  assert.deepEqual(finish(i),defaults[i],'Wait for spray contact');
  assert(eye.far<far,'Cull the street while facing the sealed back wall');
  run(timing.end-timing.paint+1.4);
  assert.equal(eye.far,far);assert.equal(works.rise,0);
  assert(!works.active&&Math.abs(body.position.z-site.z)<.01&&Math.cos(body.rotation.y)>.999);
  assert(!terrain.blocked(...eye.position.toArray(),.12,true,null,false),'Back wall obscures the exit');
  checkFittings();
  checkColour(i);
  first[i]=finish(i);
  assert.notDeepEqual(first[i],defaults[i]);
  run(.6);assert.deepEqual(finish(i),first[i],'Idle car must not respray twice');
}
for(const [i,name] of models.entries()){
  game.cycle('drive',name.toLowerCase());
  assert.deepEqual(finish(i),first[i],'Switching vehicles must restore the selected paint');
  const seen=[defaults[i],first[i]];
  const buffers=[];
  body.traverse(o=>{if(o.isMesh)buffers.push([o,o.geometry,o.geometry.attributes.color,o.material]);});
  for(let visit=2;visit<=5;visit++){
    run(.64,'ArrowUp');run(.3);
    assert(body.position.z<site.z-9.7&&!works.active,'Clear of entrance');
    run(1.55,'ArrowDown');assert(works.active);
    run(timing.end+.36);
    assert(!works.active&&Math.cos(body.rotation.y)>.999);
    checkColour(i);
    const current=finish(i);
    if(visit===5)assert.deepEqual(current,defaults[i],'Fifth visit restores factory paint');
    else{
      for(const prior of seen)assert.notDeepEqual(current,prior,name+' must have five distinct finishes');
      seen.push(current);
    }
    let n=0;
    body.traverse(o=>{
      if(!o.isMesh)return;
      const [mesh,geometry,colours,material]=buffers[n++];
      assert(o===mesh&&o.geometry===geometry&&geometry.attributes.color===colours&&o.material===material,
        'Repaint the same meshes, colour buffers and materials');
    });
    assert.equal(n,buffers.length);
  }
}
assert.deepEqual([...landed],models);
for(const seen of [opening,retracting])assert.deepEqual([...seen],['Diver','Isetta']);
assert.equal(shown.size,4,'All hero props appeared in the shot');
// A passing car, an angled entry from each side, cancellation and rearming.
const p=new T.Vector3(site.x,site.py,site.z-11);
let count=0;
const sample={nextColour:new T.Color(0x205678),respray(){count++;}};
works.enter(p,p.z,0,sample);assert(!works.active);
for(const side of [-1,1]){
  works.reset();
  p.set(site.x+side*3.4,-4.54,site.z-6.3);
  const yaw=Math.PI+side*.43;
  works.enter(p,site.z-6.63,yaw,sample);
  const before=count;
  for(let step=0;works.active&&step<Math.ceil(timing.end/.03)+2;step++){
    const angle=works.advance(.03,p,sample);
    assert.equal(count,before+Number((step+1)*.03>=timing.paint),'Exactly one change at spray contact');
    assert(!terrain.hitsCar(p.x,p.z,angle,normal,true),'Angled entry should stay inside the bay');
  }
  assert(!works.active);
  works.enter(p,site.z-6.63,yaw,sample);assert(!works.active);
}
assert.equal(count,2);
game.visit('paintworks');run(.88,'ArrowUp');assert(works.active);
game.reset();assert(!works.active);
// Interrupt at the press, the lift and immediately after the enamel sets.
for(const t of [4.7,7.71,8.49]){
  game.visit('paintworks');
  run(.95,'ArrowUp');
  assert(works.active);
  for(let tick=0;tick<7/dt&&works.rise===0&&t>7;tick++)run(dt);
  run(t>7?t-6.884:t-.4);
  assert(works.active&&eye.far<far);
  if(t>7)assert(works.rise>.6);
  if(t===7.71)game.cycle('drive','diver');
  else game.setMode('cat');
  assert(!works.active&&works.rise===0&&eye.far===far,'Cancelled visit must restore lift and camera');
  assert(Math.abs(body.position.y+4.54)<.01&&Math.cos(body.rotation.y)>.999,'Cancelled car faces the street at ground level');
  assert(!room().getObjectByName('Enamel spray').visible);
  assert(!room().getObjectByName('Paint tin').visible);
  game.setMode('drive');
  checkFittings();
  run(.68,'ArrowUp');assert(body.position.z<site.z-9.7&&!works.active);
}
// Walk-in visitors prepare the same cabinet, with no car or running cycle.
// Release borrowed and owned resources separately, then approach again.
const at=new T.Vector3(site.x,-4.54,site.z),away=at.clone().addScalar(55);
const previous=room();
let disposed=0;
previous.getObjectByName('Enamel spray').material.addEventListener('dispose',()=>disposed++);
works.update(3,dt,away,null,'cat');
assert(!room()&&disposed===1,'Leave to free the set and local paint');
for(let i=0;i<3;i++){
  works.update(3+i,dt,at,at,'cat');
  assert(room()&&room()!==previous&&!works.active);
  assert(!room().getObjectByName('Enamel spray').visible);
  works.update(5+i,dt,away,null,'toy');
  assert(!room());
}
console.log(location.search,'Colour Works #30 passage, camera, lift, both directions, 15 resprays in place, cancellation, cat visits and resource release passed.');
