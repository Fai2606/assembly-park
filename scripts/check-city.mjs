// Exercise the real driving integration and chase camera, including both grades
// at the western crossing. No WebGL context is needed.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
const paint=new Proxy(function(){return paint;},{get(_,k){return k===Symbol.toPrimitive?()=>0:paint;}});
globalThis.document={createElement:()=>({getContext:()=>paint})};
globalThis.location={search:process.argv.includes('--lite')?'?quality=lite':'?quality=full'};
globalThis.Path2D=function(){return paint;};
globalThis.matchMedia=()=>({matches:false});
const {buildParade}=await import('../src/parade.js?v=57');
const {lawn,landHeight,streetPlan,margin}=await import('../src/land.js?v=43.6');
const scene=new T.Scene();
const {terrain,traffic}=buildParade(scene,[],[],{value:0});
// Terrain and tower height changes must keep the projector feet on
// their plinths. The station is added separately by the world builder.
{
  const {lightShow}=await import('../src/nightlights.js?v=54');
  const rig=new T.Group(),night={value:1},show=lightShow(rig,night);
  const plinths=[],cast=new T.Raycaster();
  scene.updateMatrixWorld(true);
  scene.getObjectByName('Parade scenery').traverseVisible(o=>{
    if(o.isMesh&&!o.material.transparent)plinths.push(o);
  });
  cast.ray.direction.set(0,-1,0);
  const lamps=rig.getObjectsByProperty('name','Searchlight');
  assert.equal(lamps.length,10);
  for(const stand of lamps){
    const {x,y,z}=stand.position;
    if(z===57)continue;
    cast.ray.origin.set(x,y+15,z);
    const roof=cast.intersectObjects(plinths,false)[0]?.point.y;
    assert(Math.abs(roof-y)<.002,'searchlight at '+x+' / '+z+' above '+roof);
  }
  for(const time of [0,.25,1,3.64,10]){
    show(time);
    rig.updateMatrixWorld(true);
    const beams=rig.getObjectByName('Sky lights').children;
    lamps.forEach((stand,i)=>{
      const pivot=stand.children[0],beam=beams[i].children[0];
      const point=pivot.localToWorld(new T.Vector3(0,.436,0));
      assert(point.distanceTo(beam.getWorldPosition(new T.Vector3()))<.002,'beam detached from lens');
      assert(pivot.quaternion.angleTo(beam.quaternion)<1e-6,'light pointing away from lens');
    });
  }
}
const {createExplorers}=await import('../src/explore.js?v=57');
const {buildLagoon}=await import('../src/lagoon.js?v=54');
const {roads,tube,flyover,inner,projectRoad,boreRoof,piers,streetObstacle,levelAt,railHit}=await import('../src/city-plan.js?v=69');
const events={};
globalThis.window={addEventListener(k,cb){events[k]=cb;}};
document.addEventListener=()=>{};document.getElementById=()=>paint;
const lagoon=buildLagoon(scene,()=>{});
terrain.diver=lagoon.diver; terrain.addReef(lagoon.sites);
terrain.observatory=paint;terrain.bell={unlock(){}};
const camera=new T.PerspectiveCamera(70,1.5,.05,900);
const drive=createExplorers(scene,terrain,paint,()=>{},paint,{gate:lagoon.gate});
drive.setMode("drive");
drive.cycle("drive","comet");
const p=drive.carPosition;
const {pointAt,trackLength}=await import('../src/track.js?v=13');
const normal=new T.Vector3();
for(const q of piers)assert(streetObstacle(q.x,0,q.z,.75,normal),'missing pier collision');
const gallery=tube.p.filter(q=>margin(q.x,q.z,true)<-tube.width);
assert(gallery.length>15,'a dive should reveal the glass gallery');
assert(gallery.every(q=>q.end>55&&lawn+q.y+6.78<-18),'shallow concrete visible from shore');
for(const q of tube.p){
  if(q.end<6)continue;
  const deck=levelAt(q.x,q.z,q.y);
  assert.equal(deck.road,tube);
  assert(railHit(deck,q.x+(tube.width-.1)*q.dz,q.z-(tube.width-.1)*q.dx,.8,normal));
  if(q.y< -2)assert.equal(levelAt(q.x,q.z,0),null,'driving above the tube catches the tunnel');
}
for(const r of roads){
  if(r===tube||r===flyover)continue;
  for(const q of r.p){
    for(const s of [0,1.65,-1.65,2.5,-2.5]){
      const x=q.x+s*q.dz,z=q.z-s*q.dx;
      assert(!terrain.blocked(x,lawn+.88,z,.86,true,null,false),r.name+' blocked at '+[x,z]);
    }
  }
}
for(let i=0;i<trackLength;i+=.5){
  const v=pointAt(i);
  for(const r of roads){
    const q=projectRoad(v.x,v.z,r,r.width+2.2);
    if(q)assert(Math.abs(v.y-q.y-lawn-2.75)>=5,r.name+' too close to coaster at '+i);
  }
}
for(const s of streetPlan.streets){
  for(let j=1;j<s.length;j++){
    const [x,z]=s[j-1],[xx,zz]=s[j],steps=Math.ceil(Math.hypot(x-xx,z-zz));
    for(let k=1;k<=steps;k++){
      const u=x+(xx-x)*k/steps,v=z+(zz-z)*k/steps;
      assert(!terrain.blocked(u,landHeight(u,v)+.85,v,1.2,true,null,false),'avenue blocked at '+[u,v]);
    }
  }
}
drive.visit('aquarium');
assert(drive.inRoadTunnel);
assert(drive.planArrival('drive','cat',camera,true)?.end.y>=lawn-.1);

// Follow a point ahead on the centre line with only keyboard steering. Assert
// that the wheels stay on the requested level without entering submarine mode.
function ride(stop,path,dir=1,fps=60,until=0){
  drive.visit(stop);
  const dt=1/fps;
  drive.key({code:'ArrowUp'});drive.update(dt,camera);
  let pos=p.clone(),angle=0,peak=0,err=0,low=Infinity,high=-Infinity,prevClip,dist=0;
  const steer=(code,active)=>active?drive.key({code}):events.keyup({code});
  const start=projectRoad(p.x,p.z,path,9);
  angle=Math.atan2(dir*path.p.find(q=>q.s>=start.s).dx,-dir*path.p.find(q=>q.s>=start.s).dz);
  for(let i=0;i<fps*60;i++){
    const hit=projectRoad(p.x,p.z,path,10);
    if(!hit)throw Error(stop+' lost '+p.toArray());
    const s=hit.s;
    const target=path.p.find(q=>q.s>=s+dir*6.5)||path.p.at(-1);
    const bearing=Math.atan2(target.x-p.x,p.z-target.z);
    const input=Math.atan2(Math.sin(bearing-angle),Math.cos(bearing-angle));
    steer('ArrowRight',input>.026);steer('ArrowLeft',input<-.026);
    pos.copy(p);
    drive.update(dt,camera);
    if(i>fps&&drive.velocity<4)throw Error(stop+' stuck '+s+' '+p.toArray()+' '+drive.velocity);
    const step=p.distanceTo(pos);
    assert(!drive.diving&&!drive.inPassage&&step<1.5,stop+' left roadway at '+s);
    if(step>.001)angle=Math.atan2(p.x-pos.x,pos.z-p.z);
    if(hit.end>0)peak=Math.max(peak,hit.d);
    if(path===tube||path===flyover){
      const next=projectRoad(p.x,p.z,path,9);
      err=Math.max(err,Math.abs(p.y-lawn-.096-next.y));
      const eye=projectRoad(camera.position.x,camera.position.z,path,10);
      if(eye&&eye.end>2){
        const height=camera.position.y-lawn-eye.y;
        const ceiling=2.55+4.13*Math.sqrt(Math.max(0,1-(eye.d/4.18)**2));
        if(height<.1||path===tube&&(eye.d>=4.18||eye.end>26&&height>ceiling))prevClip??=[s,eye.d,height,ceiling];
      }
    }
    low=Math.min(low,p.y);high=Math.max(high,p.y);
    dist+=step;
    if(dir===1?s>=path.length-until:s<=until){
      events.keyup({code:'ArrowUp'});steer('ArrowRight',false);steer('ArrowLeft',false);
      assert.equal(prevClip,undefined,stop+' camera outside at '+prevClip);
      assert(peak<2&&err<.13,stop+' drifted '+[peak,err]);
      if(path===inner)assert(high<lawn+.3&&low>=lawn-.1,'switched to upper level');
      if(path===flyover)assert(high>lawn+7,'missed bridge');
      if(path===tube)assert(low<lawn-28&&!drive.inRoadTunnel,'missed tunnel or exit');
      console.log(stop,fps+' fps',Math.round(dist)+'m');
      return;
    }
  }
  throw Error(stop+' timed out');
}
ride('tunnel',tube);
ride('returntube',tube,-1,30);
ride('flyover',flyover);
ride('underpass',inner,1,60,1);

// Traverse from dry land, allowing the normal hop, jump and traffic code
// to run. Only the keyboard turns the traveller, including at the S-bend.
function crossOnFoot(mode,dir){
  drive.setMode(mode);
  const cat=mode==='cat',stop=dir>0?'tunnel':'returntube';
  if(cat)drive.cat.visit(stop);else drive.visit(stop);
  const p=cat?drive.cat.position:drive.birdPosition,rest=p.y-lawn;
  const start=dir>0?tube.p[0]:tube.p.at(-1),before=new T.Vector3();
  let angle=Math.atan2(dir*start.dx,-dir*start.dz),entered=false;
  const key=(code,down)=>down?drive.key({code}):events.keyup({code});
  key('ArrowUp',true);
  for(let i=0;i<3400;i++){
    const q=projectRoad(p.x,p.z,tube,10);
    const target=tube.p.find(a=>a.s>=q.s+dir*(cat?4:2.5))??tube.p.at(-1);
    const b=Math.atan2(target.x-p.x,p.z-target.z)-angle;
    const turn=Math.atan2(Math.sin(b),Math.cos(b));
    key('ArrowRight',turn>.052);key('ArrowLeft',turn<-.052);
    traffic.update(1/30,null,cat?null:p,cat?p:null);
    before.copy(p);drive.update(1/30,camera);
    if(p.distanceTo(before)>.001)angle=Math.atan2(p.x-before.x,before.z-p.z);
    const next=projectRoad(p.x,p.z,tube,10);
    if(next.end>1){
      assert(drive.inRoadTunnel&&next.d<1,mode+' left tunnel at '+next.s);
      const h=p.y-lawn-next.y-rest;
      assert(h>-.001&&h<(cat?.001:.166),mode+' incorrect floor '+h);
      const view=projectRoad(camera.position.x,camera.position.z,tube,10);
      assert(view&&camera.position.y>lawn+view.y+.1,'camera under asphalt');
      if(view.end>26)assert(camera.position.y<lawn+boreRoof(view),'camera through glass');
      if(next.y< -24)entered=true;
    }
    if(dir===1?next.s>=tube.length:next.s<=0){
      drive.release();
      assert(entered&&!drive.inRoadTunnel,mode+' failed to exit');
      return;
    }
  }
  assert.fail(mode+' stuck at '+p.toArray());
}
for(const mode of ['cat','fly'])for(const dir of [1,-1])crossOnFoot(mode,dir);
drive.visit('aquarium');
drive.flap();
for(let i=0;i<126;i++){
  if(i===62)drive.key({code:'ArrowDown'});
  drive.update(1/30,camera);
  const p=drive.birdPosition,q=projectRoad(p.x,p.z,tube);
  assert(drive.inRoadTunnel&&p.y<lawn+boreRoof(q)-.25,'bird escaped arch');
  if(i===44)assert(!drive.landed&&p.y>lawn+q.y+2);
}
assert(drive.landed,'bird cannot land inside');
drive.release();
const fleet=scene.getObjectByName('Street traffic').children.filter(g=>g.userData.seat);
// Check the actual assembled driver (including all four legs, ears and
// induction cap) against every cross-section of the coachwork.
const combinations=new Set(),point=new T.Vector3();
assert.equal(new Set(fleet.map(car=>car.name)).size,6);
assert.equal(new Set(fleet.map(car=>car.userData.seat.shell.geometry.attributes.position)).size,1,'common body shell');
assert.equal(new Set(fleet.map(car=>car.userData.seat.shell.geometry.attributes.color)).size,6,'paint choices');
assert.equal(scene.getObjectByName('Street traffic').children.filter(c=>c.name.endsWith(' windows')).length,1);
for(const car of fleet){
  const {local,driver,floor,well,glazing,cut}=car.userData.seat;
  const key=car.name+' / '+driver.name;
  if(combinations.has(key))continue;
  combinations.add(key);
  const skin=driver.geometry.attributes.position;
  const minY=[Infinity,Infinity,Infinity,Infinity];
  assert(local.elements[5]>.5&&local.elements[5]===local.elements[0]&&local.elements[0]===local.elements[10],key+' squashed driver');
  assert(glazing[0][0]-floor>.38,key+' needs a recessed footwell');
  assert(glazing[0][0]>car.userData.height*.53,key+' low waist or tall glass');
  assert(glazing[0][2]<car.userData.length*1.45,key+' missing bonnet or boot');
  const frames=[well,...glazing];
  for(let i=0;i<skin.count;i++){
    const {x,y,z}=point.fromBufferAttribute(skin,i).applyMatrix4(local);
    const quadrant=Number(x>0)+2*Number(z>well[3]);
    minY[quadrant]=Math.min(minY[quadrant],y);
    assert(y<frames.at(-1)[0]-.03,key+' through roof');
    const n=frames.findIndex(([height],j)=>j>0&&height>=y);
    const [lower,w,d,z0]=frames[n-1],[upper,W,D,Z]=frames[n];
    const t=(y-lower)/(upper-lower);
    const side=Math.abs(2*x)/(w+(W-w)*t),end=Math.abs(2*(z-z0-(Z-z0)*t))/(d+(D-d)*t);
    assert(side<.99&&end<.99&&side+end<2-cut-.01,key+' through body or glass');
  }
  assert(minY.every(y=>Math.abs(y-floor)<.005),key+' feet off the floor '+minY);
}
assert.equal(combinations.size,24);
// One car through a zoom cycle. Check both sides of the hysteresis band.
{
  const testView=new T.PerspectiveCamera(60,1,.01,900),subject=fleet[0],shell=subject.userData.seat.shell;
  const close=shell.geometry,renderer={domElement:{height:720}};
  function zoom(detail){
    testView.position.copy(subject.position);
    testView.position.z+=360*testView.projectionMatrix.elements[5]*subject.scale.y/detail;
    testView.lookAt(subject.position);testView.updateMatrixWorld();
    scene.onBeforeRender(renderer,scene,testView);
    return shell.geometry;
  }
  assert.equal(zoom(45),close);
  const distant=zoom(15);
  assert(distant.index.count<close.index.count*.45,'map car too detailed');
  const {driver,farDriver}=subject.userData.seat;
  assert(farDriver.geometry.index.count<driver.geometry.index.count,'remove hidden geometry in distant driver');
  const mapBatch=scene.getObjectByName(subject.name+' far');
  assert.equal(distant,mapBatch.geometry);
  assert(mapBatch.count>=1,'missing distant shell');
  const count=mapBatch.count,riders=farDriver.count;
  shell.layers.mask=0;
  zoom(15);
  assert.equal(mapBatch.count,count-1,'hidden car still in opaque batch');
  assert.equal(farDriver.count,riders-1,'hidden rider still in opaque batch');
  shell.layers.mask=1;
  assert.equal(zoom(28),distant);
  assert.equal(mapBatch.count,count);
  assert.equal(zoom(38),close);
  assert.equal(zoom(28),close);

  // Changing the level of detail must not mutate shared paint or neighbouring cars.
  const bodyMat=mapBatch.material;
  zoom(15);zoom(38);zoom(15);
  assert.equal(mapBatch.count,count);
  assert.equal(mapBatch.material,bodyMat);
  assert.equal(bodyMat.opacity,1);
}
console.log(fleet.length,'cars, one body, six colours, 24 standing driver fits passed.');
const last=new Map(),directions=new Set();
for(let i=0;i<900;i++){
  traffic.update(.1);
  let deep=0;
  for(const car of fleet){
    const p=car.position;
    if(p.y>lawn-18)continue;
    const q=projectRoad(p.x,p.z,tube,4.2);
    assert(q&&q.d<3.05,'traffic left glass');
    const prev=last.get(car);
    if(prev?.i===i-1&&Math.abs(q.s-prev.s)>.1)directions.add(Math.sign(q.s-prev.s));
    last.set(car,{i,s:q.s});deep++;
  }
  assert(deep>0,'no visible traffic in gallery');
}
assert.equal(directions.size,2);

// Descending through the waterline is dry in either direction. A real
// crossing without the tube must still produce both foam and drops.
{
  const {makeSplash}=await import('../src/splash.js?v=13');
  const splashScene=new T.Scene(),spray=makeSplash(splashScene);
  for(const y of [-9,-9.4,-9.96,-10.1,-9.5,-9,-8.9]){
    spray(new T.Vector3(0,y,0),1/30,null,y< -9.2);
    assert(!splashScene.children.some(o=>o.visible),'spray in enclosed road');
  }
  spray(new T.Vector3(0,-10,0),1/30);
  assert(splashScene.children.every(o=>o.visible));
  const {casing}=await import('../src/city-plan.js?v=69');
  const q=tube.p.find(q=>q.s>103),keel=q.y+casing.center-casing.radius;
  assert(streetObstacle(q.x,keel,q.z,.19,normal)&&normal.y<-.98,'keel contact');
  assert(!streetObstacle(q.x,keel-.6,q.z,.19,normal),'space beneath glass');
  for(const part of ['glass','keel']){
    const g=scene.getObjectByName('Aqua Express '+part).geometry;
    assert(g.index&&g.attributes.normal.array.every(Number.isFinite));
  }
}
{
  // Find real downhill traffic on both ramps. Leave a car in its lane
  // long enough for it to catch up, then reproduce an embedded bumper.
  for(const direction of [-1,1]){
    let npc;
    for(let step=0;step<1200&&!npc;step++){
      traffic.update(1/30);
      npc=fleet.find(car=>{
        const q=projectRoad(car.position.x,car.position.z,tube);
        return q&&q.end>25&&q.end<41&&car.rotation.x<-.29&&Math.sign(tube.length/2-q.s)===direction&&car.position.y<lawn-5;
      });
    }
    assert(npc,'no descending traffic');
    const forward=new T.Vector3(0,0,-1).applyQuaternion(npc.quaternion);
    const player=npc.position.clone().addScaledVector(forward,7.42);
    for(let j=0;j<215;j++){
      traffic.update(1/30,player);
      assert(player.distanceTo(npc.position)>3.05,'rear-ended on a descent');
    }
    assert(player.distanceTo(npc.position)<4.83);
    player.copy(npc.position).addScaledVector(forward,1.17);
    const before=player.clone();
    for(let j=0;j<60;j++)traffic.update(1/60,player);
    assert(player.equals(before)&&npc.position.distanceTo(player)>3.06,'embedded traffic still pinning the player');
    const heading=Math.atan2(forward.x,-forward.z);
    assert(!terrain.hitsCar(player.x,player.z,heading,normal,false,0,player.y),'player still blocked');
    for(const gear of [-1,1]){
      const target=player.clone().addScaledVector(forward,gear*.024);
      assert(!terrain.hitsCar(target.x,target.z,heading,normal,false,0,target.y),'unable to move in gear '+gear);
    }
  }
  console.log('Both downhill queues, embedded-car recovery, dry portals and rounded hull passed.');
}
console.log('Both portals, four pedestrian crossings, bird takeoff and landing, 90 s of two-way underwater traffic passed.');
