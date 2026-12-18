import {inBore,boreRoof,levelAt,projectRoad,tube as gallery,streetObstacle,railHit,streetView} from './city-plan.js?v=69';
import {arrivalRoute,submarineRoute,approachShot,shuffled,driveOff,retireParked} from './handoff.js?v=53';
import {HybridWheel,hubOffset} from './steering.js?v=49';
import {DriveDash,holdThrottle,speedLines} from './dash.js?v=44';
import {settle as switchSettle} from './foot-switch.js';
import {motorist} from './motorist.js?v=54';
import {paradeWatch} from './bear-attention.js';
import {stops} from './decks.js?v=45';
import * as T from '../vendor/three.module.min.js';
import {coast,margin,lawn,beachHeight,landHeight,tunnelHeight,outsideDeck,roadPoint,roadSide,da} from './land.js?v=43.6';
import { dragGuide } from './hints.js?v=49';
import { createCat } from './cat.js?v=57';
import { travelFraction,followLag } from './motion.js?v=32.8';
import {heads,saucer,shell,crossing} from './tideways.js?v=45';
import { hatch, sample, hall, obstructs, waterline, dock, dry, coil, radius as turnRadius, landing, end, rollRamp, clearRampLens, bayZ } from './passage.js?v=45';
import { underground, tidalShaft } from './abyss.js?v=57';
import { parkingTable,reception,reboarding,departure } from './motor-pool.js?v=45';
import { makeRover } from './traffic.js?v=54';
import { birdScale,makeBird } from './aviary.js?v=88';
import { birdJump } from './bird-jump.js';
import { birdPaving } from './bird-paving.js';
import { birdLife } from './bird-life.js';
import { animalPerches,wingTrails } from './flight.js?v=88';
import { treeHouse } from './access.js?v=54';
import { jump, lake, pointAt, trackLength } from './track.js?v=13';

const {sin,cos,PI}=Math;
const {clamp,damp,lerp}=T.MathUtils;
const vector=(...p)=>new T.Vector3(...p);
function treeDeck(x,z){
  const d=Math.hypot(x-treeHouse.x,z-treeHouse.z);
  if(d>treeHouse.radius-.16)return null;
  if(Math.hypot(x-treeHouse.x,z-treeHouse.z+treeHouse.landing)<1.61)return treeHouse.y+.128;
  return treeHouse.y+(d<8.8?.137:.083);
}

// Mesh bounds are used only to find candidates. A shop front, a curved
// branch and an open arch are tested against their actual triangles.
export function mapPark(park,groundAt,supports,shells=[],traffic,dynamic=new Set(),craft) {
  const bins=new Map();
  const cell=x=>Math.floor(x/8), key=(x,z)=>x+z*128;
  const point=vector(),nearest=vector(),triangle=new T.Triangle(),normal=vector();
  let stamp=0;
  const bounds=new T.Box3();
  const buildings=new Set(['Miniature street','Shop','Colour Works','Palace Cinema','Sphinx','Pyramid','Assembly tower','Skyline','Lido lookout','Pavilion','Clock arcade','Pipe organ promenade','Orchid house','High aviary','Slide Park','Big Top']);
  function insert(bounds,geometry,matrix,solid=true,roof=false,stair=false,moving=null,barrier=false,animal=null) {
    const {min,max}=bounds;
    if(max.y<lake.floor)return;
    // Collision only needs these two buffers. The render meshes may be batched
    // and discarded, together with their normals, colours and texture coordinates.
    const item={box:bounds.clone(),position:geometry?.attributes.position,index:geometry?.index?.array,
      matrix,solid,roof,stair,moving,barrier,animal,stamp:0};
    for(let i=cell(min.x);i<=cell(max.x);i++)for(let j=cell(min.z);j<=cell(max.z);j++) {
      const k=key(i,j);
      if(!bins.has(k))bins.set(k,[]);
      bins.get(k).push(item);
    }
  }
  const post=new T.CylinderGeometry(1,1,1,12);
  function proxy(x,y,z,w,h,d,geometry) {
    bounds.min.set(x-w,y-h,z-d);
    bounds.max.set(x+w,y+h,z+d);
    insert(bounds,geometry,geometry?new T.Matrix4().makeScale(w,2*h,d).setPosition(x,y,z):null);
  }
  park.updateMatrixWorld(true);
  for(const obj of park.children) {
    // Glass admits a view but still stops the bird and the camera.
    for(const pane of obj.userData.glazing?.panes??[]){
      bounds.makeEmpty();
      for(const corner of pane)bounds.expandByPoint(point.fromArray(corner));
      bounds.expandByScalar(.018).applyMatrix4(obj.matrixWorld);
      insert(bounds,null,null);
    }
    if(obj.userData.parlour){
      // Keep road traffic outside without extending a car-sized blocker
      // across the cat's opening. The street controller tests the leaves.
      const half=obj.userData.address.w/2-.34;
      bounds.min.set(-half,0,3.436);bounds.max.set(half,3.49,3.564);
      bounds.applyMatrix4(obj.matrixWorld);
      insert(bounds,null,null,true,false,true);
    }
    if(obj.name==='Garden terrace'||obj.userData.softRadius)continue;
    obj.traverse(n=>{
      if(!n.isMesh || (n.material.transparent&&!n.userData.solidGlass) || n.userData.airborne || n.userData.pavement)return;
      if(!n.geometry.boundingBox)n.geometry.computeBoundingBox();
      bounds.copy(n.geometry.boundingBox).applyMatrix4(n.matrixWorld);
      // Soft foliage brushes past the car. Posts and tree trunks stay solid.
      const moving=obj.name==='saurian'||n.userData.capstone||n.userData.strike||n.userData.mobileHead?n:null;
      // Keep the original climbing set for cats. Birds can also use the
      // level faces of stationary props, platforms and unnamed structures.
      const span=bounds.max.x-bounds.min.x>.5&&bounds.max.z-bounds.min.z>.5;
      let roof=buildings.has(obj.name)?'building':span&&bounds.max.y>lawn+.85?'perch':false;
      for(let parent=n;roof&&parent!==park;parent=parent.parent){
        if(parent.userData.animal||dynamic.has(parent)||parent.userData.movingDoor||moving)roof=false;
      }
      // Cover the entire patrol, including head turns and the tail sweep.
      if(n.userData.strike){bounds.expandByScalar(2.2);roof=false;}
      else if(n.userData.capstone)bounds.max.y+=n.userData.capstone;
      else if(n.userData.mobileHead)bounds.expandByScalar(n.userData.mobileHead);
      else if(moving)bounds.setFromCenterAndSize(obj.position,new T.Vector3(82,86,42));
      const barrier=obj.name==='Crash barriers'||roof==='building';
      // A sightline to an animal may cross its own flank or shoulder.
      // Keep that exception local to queries that supply the subject.
      let owner=n;
      while(owner&&owner!==park&&!owner.userData.animal)owner=owner.parent;
      insert(bounds,n.geometry,n.matrixWorld.clone(),obj.name!=='Leaf bed',roof,n.userData.stairDeck,moving,barrier,
        owner===park?null:owner);
    });
  }
  // Only the cat and its camera fit through the hollow tree.
  bounds.min.set(treeHouse.lowerX-1.66,lawn,treeHouse.lowerZ-10.15);
  bounds.max.set(treeHouse.lowerX+1.66,lawn+11.6,treeHouse.lowerZ-8.8);
  insert(bounds,null,null,true,false,true);
  for(const foot of supports)proxy(foot.x,foot.y+foot.height*.5,foot.z,.37,foot.height*.5,.37,post);
  for(const x of [-3.65,3.65])for(const z of [34,45,56])proxy(x,5, z,.65,10.13,.65,post);
  proxy(0,14.99,45,7.56,.64,18.5);
  // Leave the space under the elevated wheel open except for its real feet.
  proxy(-11,51,142.5,49.5,46.2,8);
  if(craft){
    const u=craft.scale,hub=lawn+craft.altitude;
    proxy(craft.x,hub,craft.z,9.44*u,2.5*u,9.44*u,post);
    proxy(craft.x,hub+3.26*u,craft.z,4.41*u,2.02*u,4.41*u,post);
  }
  // Keep both tunnel mouths open. Their walls use the rendered panels.
  for(const geometry of shells){
    geometry.computeBoundingBox();
    insert(geometry.boundingBox,geometry,new T.Matrix4(),true,false,false,null,false,true);
  }
  for(let i=0;i<trackLength;i+=1.7) {
    if(i>jump.start && i<jump.end)continue;
    const p=pointAt(i);
    const r=1.18;
    proxy(p.x,p.y+.19,p.z,r,r,r);
  }
  function updateVertices(b){
    if(b.moving&&!b.matrix.equals(b.moving.matrixWorld)){
      b.matrix.copy(b.moving.matrixWorld);
      if(b.vertices)b.vertices.copy(b.position).applyMatrix4(b.matrix);
    }
    b.vertices??=b.position.clone().applyMatrix4(b.matrix);
  }
  // Cache transformed positions only for meshes actually approached.
  function contact(x,y,z,r,car=false,out=null,checkTraffic=true,onFoot=false,flight=null,camera=false,ignored=null) {
    // Keep a flying bird and the chase boom outside a passing elephant.
    // Cat paws and car bumpers already go through the wildlife contacts.
    if((camera||!car)&&terrain.wildlife?.elephantContact?.(x,y,z,r,out,ignored))return true;
    if(streetObstacle(x,y-lawn,z,r,out))return car?'barrier':true;
    if(!camera&&(terrain.pedestrian?.contact(x,y,z,r,out)||terrain.diver?.contact(x,y,z,r,out)))return true;
    point.set(x,y,z);
    let best=r*r,strike=null,barrier=false;
    stamp++;
    for(let i=cell(x-r);i<=cell(x+r);i++)for(let j=cell(z-r);j<=cell(z+r);j++) {
      const list=bins.get(key(i,j));
      if(!list)continue;
      for(const b of list) {
        if(b.stamp===stamp || (ignored&&ignored===b.animal) || (car&&!b.solid) || (onFoot&&b.stair)) continue;
        b.stamp=stamp;
        if(b.box.clampPoint(point,nearest).distanceToSquared(point)>=best)continue;
        if(!b.position) {
          if(!out)return true;
          out.subVectors(point,nearest).normalize();
          strike=null;barrier=false;
          best=point.distanceToSquared(nearest);
          continue;
        }
        updateVertices(b);
        const v=b.vertices,idx=b.index;
        const count=idx?idx.length:v.count;
        for(let k=0;k<count;k+=3) {
          triangle.a.fromBufferAttribute(v,idx?idx[k]:k);
          triangle.b.fromBufferAttribute(v,idx?idx[k+1]:k+1);
          triangle.c.fromBufferAttribute(v,idx?idx[k+2]:k+2);
          if(Math.min(triangle.a.y,triangle.b.y,triangle.c.y)>y+r||
             Math.max(triangle.a.y,triangle.b.y,triangle.c.y)<y-r)continue;
          triangle.closestPointToPoint(point,nearest);
          const d2=nearest.distanceToSquared(point);
          if(d2>=best)continue;
          if(!out)return true;
          best=d2;
          strike=b.moving?.userData.strike;
          barrier=b.barrier;
          out.subVectors(point,nearest).normalize();
        }
      }
    }
    if(flight&&strike)strike(flight);
    if(checkTraffic&&traffic?.contact(x,y,z,Math.sqrt(best),out))return true;
    return car&&barrier?'barrier':best<r*r;
  }
  // Query the same world-space triangles as the collision map, before
  // the meshes are merged. Moving animals have their own landing surfaces.
  const ray=new T.Ray(vector(),new T.Vector3(0,-1,0)),hit=vector(),face=vector();
  function rooftop(x,y,z,out,feet=false,depth=8){
    let top=-Infinity;
    if(y>=treeHouse.y&&y<=treeHouse.y+8){
      top=treeDeck(x,z)??top;
      if(Number.isFinite(top)&&out)out.set(0,1,0);
    }
    ray.origin.set(x,y+.09,z);
    const list=bins.get(key(cell(x),cell(z)));
    if(!list)return Number.isFinite(top)?top:null;
    for(const b of list){
      const {min,max}=b.box;
      if(!b.roof||(feet&&b.roof!=='building')||max.y<y-depth||max.y<=top||min.y>y+.09||x<min.x||x>max.x||z<min.z||z>max.z)continue;
      updateVertices(b);
      const v=b.vertices,index=b.index;
      // Painted two-sided roofs are often wound backwards. Cache only the
      // usable triangles on first approach and orient their normals up.
      if(!b.tops){
        const tops=[];
        for(let k=0;k<(index?.length??v.count);k+=3){
          const a=index?index[k]:k,c=index?index[k+1]:k+1,d=index?index[k+2]:k+2;
          triangle.a.fromBufferAttribute(v,a);
          triangle.b.fromBufferAttribute(v,c);
          triangle.c.fromBufferAttribute(v,d);
          triangle.getNormal(face);
          if(Math.abs(face.y)>=(b.roof==='building'?.72:.96))tops.push(a,c,d);
        }
        b.tops=v.count>65535?new Uint32Array(tops):new Uint16Array(tops);
      }
      const t=b.tops;
      for(let k=0;k<t.length;k+=3){
        triangle.a.fromBufferAttribute(v,t[k]);
        triangle.b.fromBufferAttribute(v,t[k+1]);
        triangle.c.fromBufferAttribute(v,t[k+2]);
        if(!ray.intersectTriangle(triangle.a,triangle.b,triangle.c,false,hit)||hit.y<=top||hit.y<y-depth)continue;
        top=hit.y;
        if(out){
          triangle.getNormal(out);
          if(out.y<0)out.negate();
        }
      }
    }
    return top>lawn+(feet?.16:.85)?top:null;
  }
  function driveable(x,z,r=1.1) {
    if(outsideDeck(x,z,r)||margin(x,z,true)<r)return false;
    return !contact(x,landHeight(x,z)+.82,z,r,true);
  }
  // Round the bumper ends and give the bonnet a lower profile. The four
  // overlapping volumes turn with the car and fit inside its silhouette.
  const body=[[.92,.66,.724],[.32,.79,.849],[-.48,.78,.84],[-.97,.63,.668]];
  const shops=park.children.filter(g=>g.userData.shop).map(g=>({shell:g,x:g.position.x,y:g.position.y,z:g.position.z,angle:g.rotation.y,parlour:g.userData.parlour,glazing:g.userData.glazing,width:g.userData.address?.w,name:g.userData.shop,tent:g.userData.tent,gallery:g.userData.gallery}));
  const terrain={shops,rooftop,blocked:contact,roadTraffic:traffic?.contact,paradePosition:traffic?.paradePosition,
    cameraBlocked:(x,y,z,r,car,onFoot=false,ignored=null)=>contact(x,y,z,r,car,null,false,onFoot,null,true,ignored),
    driveable,groundAt,hitsCar,addReef,overlapsAnimal,freeCar};
  terrain.birdPaving=birdPaving(park.children.find(g=>g.name==='Park avenues'));
  terrain.bath=park.children.find(g=>g.userData.bath)?.userData.bath;
  terrain.rearGate=park.children.find(g=>g.userData.rearGate)?.userData.rearGate;
  terrain.lift=park.children.find(g=>g.userData.lift)?.userData.lift;
  function overlapsAnimal(x,z,a,out){
    if(!terrain.wildlife)return false;
    const dx=sin(a),dz=-cos(a);
    for(const [along,above,r] of body){
      const u=x+dx*along,v=z+dz*along;
      if(terrain.wildlife.jumpContact(u,beachHeight(u,v)+above,v,r,out))return true;
    }
    return false;
  }
  function clearShoulder(x,z,r) {
    if(outsideDeck(x,z,r)||margin(x,z,true)<r)return false;
    return !contact(x,landHeight(x,z)+1,z,r,true,null,false);
  }
  function hitsCar(x,z,a,out,ignoreAnimals=false,impactSpeed=0,height=lawn) {
    const dx=sin(a),dz=-cos(a);
    const route=levelAt(x,z,height-lawn);
    if(route){
      for(const [along,above,r] of body){
        const u=x+dx*along,v=z+dz*along;
        // Leave space for the visible wheel arches and the rolling body
        // beside the Aqua Express wall. The traffic hull stays compact.
        const railRadius=r+(route.road===gallery?.22:0);
        if(railHit(route,u,v,railRadius,out))return 'barrier';
        if(route.road===gallery&&traffic?.contact(u,height+above,v,r,normal)){
          out.set(normal.x,0,normal.z).normalize();return true;
        }
      }
      return false;
    }
    for(const [along,above,r] of body) {
      const u=x+dx*along,v=z+dz*along;
      if(outsideDeck(u,v,r)) {
        out.set(margin(u-.1,v,false)-margin(u+.1,v,false),0,
          margin(u,v-.1,false)-margin(u,v+.1,false)).normalize();
        return true;
      }
      const y=beachHeight(u,v)+above;
      if(terrain.doors?.car(u,v,r,out))return true;
      const hit=contact(u,y,v,r,true,normal,false)||traffic?.contact(u,y,v,r,normal,impactSpeed,a,clearShoulder);
      if(hit){
        out.set(normal.x,0,normal.z).normalize();
        return hit;
      }
    }
    return !ignoreAnimals&&overlapsAnimal(x,z,a,out);
  }
  // A moving animal can land on an already parked car. Search outwards
  // from the contact normal, cutting off each ray at the first solid obstacle.
  function freeCar(p,yaw,out){
    const axis=Math.atan2(out.x,out.z);
    let blocked=0;
    for(let d=.08;d<=6&&blocked!==0xffff;d+=.2){
      for(let i=0;i<16;i++){
        if(blocked&(1<<i))continue;
        const angle=axis+PI/8*(i%2?(i+1)/2:-i/2);
        const x=p.x+d*sin(angle),z=p.z+d*cos(angle);
        if(groundAt(x,z)==null||hitsCar(x,z,yaw,out,true)){
          blocked|=1<<i;
          continue;
        }
        if(overlapsAnimal(x,z,yaw,out))continue;
        p.x=x;p.z=z;
        return true;
      }
    }
    return false;
  }
  // Place the car in a clear corridor and allow space for its chase camera.
  const choices=[[34,56,.15],[102,92,0],[110,69,.1],[30,63,0],[85,84,.8],[25,7,PI],[96,102,.2],[20,118,1.15],[47,98,.14],[124,66,PI]];
  let spawn, best=-Infinity;
  for(const [x,z,base] of choices)for(let k=-4;k<5;k++){
    const a=base+k*.31,dx=sin(a),dz=-cos(a);
    if(!driveable(x,z,1.87)||!driveable(x-dx*4,z-dz*4,1.57))continue;
    let reach=0;
    while(reach<39&&driveable(x+dx*reach,z+dz*reach,1.26))reach+=1.45;
    const score=reach-.5*Math.abs(k);
    if(score>best){spawn={x,z,a};best=score;}
  }
  if(!spawn) {
    for(let z=80;z<134&&!spawn;z+=3)for(let x=25;x<120;x+=3) {
      if(driveable(x,z,2.32)){spawn={x,z,a:0};break;}
    }
  }
  // Start in the meadow with a clear run down the sloping bank.
  for(const [x,z,a] of [[84,56,.04],[79,57,.15],[88,52,0],[83,52,0],[76,51,.24],[62,49,-.08]]){
    let clear=true;
    for(let i=-6;i<=28;i+=.5){
      if(hitsCar(x+sin(a)*i,z-cos(a)*i,a,normal)){clear=false;break;}
    }
    if(clear&&driveable(x,z,1.7)){spawn={x,z,a};break;}
  }
  function addReef(sites,moving=false) {
    sites.updateWorldMatrix(true,true);
    sites.traverse(n=>{
      if(!n.isMesh||n.userData.pavement)return;
      n.geometry.computeBoundingBox();
      bounds.copy(n.geometry.boundingBox).applyMatrix4(n.matrixWorld);
      const mobile=moving||n.userData.tide||n.userData.slideX;
      if(n.userData.slideX){
        bounds.max.x+=n.userData.slideX;
        bounds.min.z+=n.userData.slideZ||0;
      }
      else if(mobile)bounds.expandByScalar(5);
      insert(bounds,n.geometry,n.matrixWorld.clone(),true,false,false,mobile?n:null,false);
    });
  }
  terrain.spawn=spawn;
  return terrain;
}

// Keep the camera distance independent of wingspan. The folded feet,
// contact shadow and approach clearance all follow the model scale.
const footHeight=.315*birdScale,birdClearance=.64*birdScale;
export function createExplorers(scene,terrain,canvas,boardRide,zeppelin,surface) {
  const rover=makeRover(scene);
  const {car,pilot,animate,choose,canopy,carCount}=rover;
  const table=parkingTable(car),works=terrain.paintworks;
  const tube=tidalShaft(scene),gate=surface.gate;
  const cat=createCat(scene,terrain,car);
  const wheel=new HybridWheel();
  let bear;
  let walking=false,walker=cat;
  const onFoot=()=>walking||mode==='cat';
  const aviary=[0,1,2,3].map(i=>makeBird(scene,i,true));
  const attention=birdLife(scene,terrain);
  const perches=animalPerches(scene),trails=wingTrails(scene);
  const landingGear=birdJump(terrain.birdPaving,lawn,perches);
  let {bird,joints,swivel}=aviary[0];
  const drawCar=shuffled(carCount);
  let lastBird=-1;
  function cycle(view,vehicle){
    if(view==='cat')cat.change();
    else if(view==='drive'){
      lookout.reset();
      parkedCars.delete(car);
      if(walking)mount(true);
      yaw=works.unload(car,carShadow,yaw);
      const selected=['diver','comet','isetta'].indexOf(vehicle);
      choose(drawCar(selected));
      animate(0,sub,steer,speed);
    }else if(view==='fly'){
      const old=bird;
      attention.reset(swivel);
      ({bird,joints,swivel}=aviary[lastBird=(lastBird+1)%aviary.length]);
      attention.reset(swivel);
      bird.position.copy(old.position);
      bird.quaternion.copy(old.quaternion);
      old.visible=false;
      bird.visible=true;
    }
  }
  const {blocked,groundAt,driveable,spawn,observatory}=terrain;
  const whale=scene.getObjectByName('Blue whale');
  const floats=scene.getObjectByName('Street traffic').children
    .filter(car=>car.userData.paradeOrder!=null)
    .sort((a,b)=>a.userData.paradeOrder-b.userData.paradeOrder);
  for(const name of ['Wooden horse','Bluefin tuna','Tea express'])floats.push(scene.getObjectByName(name));
  const firstFloat=['bear','elephant','white','silver','brown','mauve','horse','fish','tea']
    .indexOf(new URLSearchParams(location.search).get('float'));
  let paradeIndex=Math.max(firstFloat,0);
  const lookout=paradeWatch(floats);
  const penguins=scene.getObjectByName('Polar Lagoon').children.filter(g=>g.name==='Diving penguin');
  const offPark=vector(10000,-1000,10000);
  const carShadow=shadow(1.67),birdShadow=shadow(.654*birdScale);
  function shadow(r){
    const m=new T.Mesh(new T.CircleGeometry(r,24),new T.MeshBasicMaterial({
      color:0x3b4158,transparent:true,opacity:.22,depthWrite:false
    }));
    m.rotation.x=-PI/2;
    scene.add(m);
    return m;
  }
  const keys=new Set();
  let carOrbit=0,carTilt=0,backTime=0,birdTurn=0,pilotView=0;
  let rebound=null;
  const reverseDuration=.6;
  const dash=new DriveDash(),streaks=speedLines(car);
  const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
  let lag=0,hopIn=0,hopOut=0;
  let autoLand=false,avoidTime=0,avoidTurn=0,hopBack=0,hopGoal=null;
  let crestReady=false,airTime=0,airSpeed=0,clearance=0;
  let mode='',pointer=0,horizontal=0,vertical=0,throttle=0;
  let turnSpeed=0,followYaw=0,followPitch=0,cameraHeight=0,arm=0,lift=0,cooldown=0;
  let diving=false,launchDive=false,sub=0,heave=0,slope=0;
  let yaw=0,speed=0,kick=0,steer=0,heading=0,pitch=0,bank=0,boost=0,flap=0;
  let reverse=0,perched=false,launch=0,wingFold=0,pathTime=0;
  const roofNormal=vector(),skyUp=new T.Vector3(0,1,0),shadowAxis=new T.Vector3(0,0,1);
  let perchY=null;
  let rollAge=1,rollSign=1,rush=0,bounce=0;
  let flightLooking=false,orbit=0,tilt=0,hopPhase=0,hopHeight=0,stride=0;
  let climbRelease=null;
  function levelOff(){
    climbRelease=null;
    rollAge=1;rush=bounce=0;
    trails.clear();
  }
  const look=vector(),cam=vector(),goal=vector();
  let passage=null,atBase=false,releaseHatch=false,below=null;
  let parking=null;
  function canPark(){
    return mode==='drive'&&atBase&&!passage&&!diving&&!walking;
  }
  function mount(leaving=false){
    release();
    if(leaving&&viewCamera){
      if(!parking)parking={board:null};
      speed=0;return;
    }
    bear.leave();walking=false;walker=cat;
    canopy(0,0);parking=leaving?'turn':null;
    carOrbit=carTilt=pathTime=lag=lift=0;
  }
  function dismount(start){
    if(!canPark())return;
    bear??=motorist(car,pilot);
    if(!bear.dismount(yaw,start))return;
    release();walker=bear;walking=true;
    speed=steer=kick=0;rebound=null;
    car.rotation.set(slope,-yaw,0,'YXZ');
    animate(0,0,0,0);
  }
  function receive(){
    release();passage=null;atBase=true;table.reset();slope=kick=0;rebound=null;
    carOrbit=carTilt=pathTime=lift=lag=0;refreshDrivePad();
    parking={arrive:reception(car,yaw,viewCamera)};
  }
  function parkStep(dt,camera){
    if(parking.arrive){
      const frame=parking.arrive(dt,camera);
      yaw=frame.heading;speed=frame.speed;
      canopy(frame.open,frame.unplug);
      if(frame.t>=1.36){
        if(!walking)dismount();
        if(walking)bear.emerge(frame.t,frame.jump,camera);
      }
      if(frame.done){
        parking=null;release();speed=0;yaw=-PI/2;
      }
    }else if(parking.board!==undefined){
      if(!parking.board){
        if(!bear.standForCar(dt))return;
        parking.board=reboarding(car,bear.root,pilot.parent,camera);
      }
      if(car.userData.rotating)table.advance(dt,null,true);
      yaw=-car.rotation.y;
      const frame=parking.board(dt,camera);
      canopy(frame.open,1);bear.climbIn(dt,frame);
      if(frame.done){
        // Only exchange the two rigs once all four paws are in the footwell.
        bear.leave();walking=false;walker=cat;release();
        carOrbit=carTilt=pathTime=lag=lift=0;
        parking={leave:departure(car,camera)};
      }
    }else{
      table.advance(dt,null,true);
      yaw=-car.rotation.y;
      if(parking==='turn')parking={leave:departure(car)};
      const frame=parking.leave(dt,camera,table.ready);
      canopy(frame.open,frame.unplug);
      speed=frame.speed;
      if(frame.done){
        parking=null;release();yaw=PI/2;
        embark(false);passage.s=end-(car.position.x-hall.x-30);passage.age=1;
        passage.heading=yaw;passage.follow=yaw;pathTime=lift=lag=0;
      }
    }
    carShadow.position.copy(car.position).y+=.045;
    carShadow.rotation.set(-PI/2,-yaw,0,'YXZ');animate(dt,0,0,speed);
  }
  let current=null,courseWarning=0;
  function followTide(lane,retry=false){
    const route=crossing(car.position,lane,blocked);
    current=null;
    if(!route){
      courseWarning=3;
      return;
    }
    if(!retry){release();carTilt=carOrbit=0;}
    speed=heave=courseWarning=0;
    current={route,lane,age:0,retry,best:Infinity,stalled:0};
  }
  function driverAction(){
    if(parking)return;
    if(diving&&!passage){
      if(current){current=null;speed=heave=0;return;}
      if(gate.action)terrain.bell.unlock();
      if(gate.act())return;
      if(gate.lane>=0&&!releaseHatch){
        followTide(gate.lane);
        return;
      }
    }
    if(!walking)return;
    if(bear.act())mount(true);
    else release();
  }
  function reset(which) {
    if(walking)mount();
    if(which==='cat')cat.visit('lake');
    if(which==='drive') {
      lookout.reset();
      works.reset();
      gate.leave();courseWarning=0;passage=null;atBase=releaseHatch=false;parking=null;table.reset();canopy(0,0);
      carShadow.material.opacity=.22;
      if(car.parent!==scene)scene.add(car,carShadow);
      diving=launchDive=false;sub=heave=slope=0;
      animate(0,0,0,0);carShadow.visible=true;
      carOrbit=carTilt=backTime=pilotView=0;wheel.center();
      crestReady=false;airTime=airSpeed=clearance=0;
      cooldown=0;rebound=null;yaw=spawn.a;
      speed=kick=steer=0;
      car.position.set(spawn.x,groundAt(spawn.x,spawn.z),spawn.z);
      car.rotation.set(0,-yaw,0);
      carShadow.position.copy(car.position).y+=.04;
    }
    if(which==='fly') {
      landingGear.reset();
      attention.reset(swivel);
      levelOff();perches.release();birdTurn=0;flightLooking=false;
      orbit=tilt=hopPhase=hopHeight=stride=0;
      turnSpeed=0;
      heading=-.36; pitch=bank=boost=reverse=launch=flap=wingFold=0;
      perched=false;perchY=null;
      bird.position.set(98,59,106);
    }
  }
  reset('drive');reset('fly');
  bird.visible=birdShadow.visible=false;
  const guide=dragGuide(document.getElementById('thumbpad'));
  let gesture=null,viewCamera;
  let mouse=null,overOrb=false,nudgeX=0,nudgeY=0,pitchTrim=0;
  function hoverSphere(on){
    if(overOrb===on)return;
    overOrb=on;
    observatory.hover(on);
    canvas.classList.toggle('over-sphere',on);
  }
  function refreshHover(){
    if(!mouse||gesture||!atSphere()||!viewCamera)return hoverSphere(false);
    hoverSphere(observatory.hit(viewCamera,mouse.x,mouse.y));
  }
  function clearHover(){
    mouse=null;
    nudgeX=nudgeY=pitchTrim=0;
    hoverSphere(false);
  }
  function typePointer(e,stage){
    if(mode!=='cat'||!viewCamera||!cat.isTyping)return false;
    const b=canvas.getBoundingClientRect();
    return cat.typePointer(viewCamera,2*(e.clientX-b.left)/b.width-1,
      1-2*(e.clientY-b.top)/b.height,stage);
  }
  function letGo(spring=false){
    if(gesture?.typing)cat.typePointer(null,0,0,"cancel");
    if(gesture?.glide&&gesture.moved&&vertical>0&&pitch>0&&!perched&&!autoLand&&!bounce){
      climbRelease={from:pitch,time:0};
    }
    if(gesture?.touch&&mode==='drive'&&!walking&&!kick){speed*=.18;heave*=.21;steer=0;}
    if(mode==='drive'&&!walking&&gesture&&!gesture.pan&&!diving)steer=0;
    horizontal=vertical=0;
    gesture=null;pointer=throttle=0;wheel.center();
    if(spring)guide.release();else guide.end();
    canvas.classList.remove('panning');
    walker.releasePad();
  }
  function release(){
    current=null;
    clearHover();
    letGo();walker.halt();backTime=hopBack=0;
    dash.cancel();streaks(0,0,0);
    lag=0;
    autoLand=false;hopGoal=null;
    horizontal=vertical=0;
    keys.clear();
  }

  function birdInside(){return perched&&terrain.doors?.inside(bird.position);}
  function beat(){
    if(birdInside())return;
    autoLand=false;hopGoal=null;hopBack=0;
    if(perched){
      landingGear.push(bird.position,hopPhase);
      faceFlightView();
      perches.release();
      followYaw=heading+Math.atan2(sin(followYaw-heading),cos(followYaw-heading));
      orbit=tilt=hopPhase=hopHeight=stride=0;
      horizontal=vertical=0;
      perched=false;launch=.98;pitch=birdRoad()?.25:.72;
      if(perchY!==null)launch=1.13;
    }
    boost=1;flap=0;
  }
  function roll(){
    if(perched||rollAge<1||bounce)return;
    rollAge=0;rollSign=horizontal<0?-1:1;
  }
  // Use the shortest signed arc, including when crossing the bottom of
  // the pad. Subtract body rotation from the orbit to hold the view still.
  const wrapAngle=a=>Math.atan2(sin(a),cos(a));
  function pointBird(target){
    const delta=wrapAngle(target-heading);
    heading+=delta;orbit-=delta;
    birdTurn=wrapAngle(birdTurn+delta);
    return delta;
  }
  function faceFlightView(){
    flightLooking=false;
    if(orbit){
      pointBird(heading+orbit);
      orbit=turnSpeed=reverse=0;
    }
  }
  // A pitch impulse on the completed pose only. Never feed it into the
  // controls, spring, boom or target. Each follow pose starts from lookAt.
  function footfall(camera){
    if(terrain.footfall&&!reduceMotion.matches)camera.rotateX(terrain.footfall/camera.projectionMatrix.elements[5]);
  }
  function lookAround(dx,dy){
    // A second thumb can orbit without redirecting an ongoing drag.
    // The next movement gesture takes over the new view as usual.
    if(gesture&&!gesture.pan&&!gesture.freeLook){
      if(onFoot())gesture.base=walker.bearing;
      gesture.freeLook=true;
    }
    if(onFoot()){
      const sensitivity=walker.lookSensitivity;
      walker.pan(dx*sensitivity,dy*sensitivity);
    }else if(mode==='drive'&&!walking){
      carOrbit+=dx;
      if(Math.abs(carOrbit)>PI){
        const wrap=Math.sign(carOrbit)*2*PI;
        carOrbit-=wrap;followYaw-=wrap;
      }
      carTilt=clamp(carTilt+dy,-1.68,2.42);
    }
    else if(mode==='fly'){
      flightLooking=true;
      orbit+=dx*(perched?.61:1);
      if(Math.abs(orbit)>PI){
        const wrap=Math.sign(orbit)*2*PI;
        orbit-=wrap;followYaw-=wrap;
      }
      tilt=clamp(tilt+dy,-1.95,2.32);
    }
  }
  function atSphere(){
    return mode==='fly'?perched&&observatory.inside(bird.position):
      mode==='cat'&&observatory.inside(cat.position);
  }
  function scroll(delta){
    if(mode==='drive'&&parking)return;
    if(onFoot())walker.scroll(delta);
    else if(mode==='drive'&&!walking){
      if(delta<0){
        backTime=0;
        if(!kick)dash.start(speed,diving);
      }
      else {
        dash.cancel();
        backTime=diving?Math.min(.63,backTime+.0036*delta+.025):reverseDuration;
      }
    }else if(mode==='fly'){
      if(perched){
        if(delta>0){hopGoal=null;hopBack=Math.min(.59,hopBack+.0022*delta);}
      }else if(delta<0){
        autoLand=false;if(!gesture?.glide&&flightLooking)faceFlightView();roll();
      }else if(!autoLand){
        autoLand=true;levelOff();boost=launch=avoidTime=0;
      }
    }
  }
  // One downward trackpad gesture gives one reverse pulse or landing.
  // Ignore its inertia even if the car has stopped or the bird has landed.
  let scrollCommand='',lastScroll=-Infinity;
  canvas.addEventListener('wheel',event=>{
    if(!['cat','drive','fly'].includes(mode)||event.ctrlKey||!event.deltaY)return;
    event.preventDefault();
    const delta=event.deltaY*(event.deltaMode===1?32:event.deltaMode===2?100:1);
    // Keep every trackpad increment on foot. The touch action buttons
    // call scroll() directly and still send movement commands.
    if(onFoot()){
      if(!shot&&(!walking||!parking))walker.zoom(delta);
      return;
    }
    if(delta<0||event.timeStamp-lastScroll>155||scrollCommand!==mode)scrollCommand='';
    lastScroll=event.timeStamp;
    if(delta>0){
      if(scrollCommand)return;
      if((mode==='fly'&&!perched)||(mode==='drive'&&!walking&&!diving))scrollCommand=mode;
    }
    scroll(delta);
  },{passive:false});
  const catDragSpeed=1.1;
  // Ground movement follows the current screen axes, even on one long
  // drag. A deliberate second-thumb look keeps its own reference frame.
  function dragPad(g,dx,dy){
    const distance=Math.hypot(dx,dy),dead=g.touch?7:4;
    const radius=g.touch?(onFoot()?32:44):clamp(canvas.clientHeight*.115,76,104);
    guide.stretch(dx,dy,radius);
    g.force=clamp((distance-dead)/(radius-dead),0,1);
    if(g.force){
      g.direction=Math.atan2(dx,-dy);
      if(!g.freeLook&&mode!=='fly')g.base=onFoot()?walker.bearing:followYaw;
      g.heading=g.base+g.direction;
    }else{
      g.heading=g.direction=g.steadyDirection=null;
      g.base=onFoot()?walker.bearing:followYaw;
    }
    horizontal=vertical=0;
    if(onFoot()){
      g.force*=catDragSpeed*(g.touch?1:.55+.45*g.force);
      walker.pad(g);
    }
  }
  function drivePad(g,event){
    const dx=g.lastX-g.x,dy=g.lastY-g.y;
    const span=g.touch?44:diving?clamp(canvas.clientHeight*.2,96,170):clamp(canvas.clientHeight*.115,76,104);
    const distance=Math.hypot(dx,dy);
    if(diving){
      wheel.center();
      guide.stretch(dx,dy,span,span);
      horizontal=clamp(dx/span,-1,1);
      vertical=clamp(-dy/span,-1,1);
      throttle=g.touch?clamp((distance-7)/(span-7),0,1):1;
      return;
    }
    const width=canvas.clientWidth;
    // A frame can contain the return to centre and the entire next pull.
    const samples=event?.getCoalescedEvents?.();
    if(samples)for(const p of samples)wheel.drag(p.clientX-g.x,p.clientY-g.y,g.touch,width);
    const backing=wheel.drag(dx,dy,g.touch,width);
    horizontal=wheel.value;
    if(backing)backTime=0;
    const reach=Math.max(0,Math.hypot(dx,dy-hubOffset)-hubOffset);
    guide.wheel(horizontal,Math.min(1,reach/span),g.touch,backing);
    vertical=0;
    const limit=lerp(1,holdThrottle,wheel.easeOff);
    throttle=backing?-limit:Math.min(limit,lerp(holdThrottle,1,Math.max(0,-dy/Math.max(span,distance))));
  }
  function refreshDrivePad(){
    if(gesture&&!gesture.pan)drivePad(gesture);
  }
  function panMouse(dx,dy){
    const angle=dx*Math.PI*2/Math.max(540,canvas.clientWidth);
    lookAround(angle,-dy*3.45/Math.max(370,canvas.clientHeight));
    return angle;
  }
  canvas.addEventListener('pointerdown',event=>{
    // The tunnel switches and Colour Works share the park audio context.
    if(mode==='fly'||mode==='drive'||mode==='cat')terrain.bell.unlock();
    if((mode==='drive'&&parking)||gesture||![0,2].includes(event.button))return;
    event.preventDefault();
    canvas.focus({preventScroll:true});
    canvas.setPointerCapture(event.pointerId);
    pointer=event.pointerId;
    const x=event.clientX,y=event.clientY;
    const ground=mode==='fly'&&perched;
    const touch=event.pointerType==='touch';
    const pan=event.pointerType!=='touch'&&event.button===2;
    const glide=mode==='fly'&&!ground&&!pan;
    if(ground&&!pan){hopGoal=null;hopBack=0;}
    gesture={x,y,lastX:x,lastY:y,pan,touch,ground,glide,moved:false,at:performance.now(),
      base:onFoot()?walker.bearing:followYaw,force:0,sample:event.timeStamp,velocity:0};
    if(onFoot())walker.halt();
    if(!pan&&typePointer(event,"down")){gesture.typing=true;return;}
    if(mode==='drive'&&!walking&&!pan)backTime=0;
    if(!pan)guide.start(gesture);
    if(pan){guide.end();horizontal=vertical=0;canvas.classList.add('panning');return;}
    horizontal=vertical=0;
    if(mode==='drive'&&!walking)drivePad(gesture);
  });
  canvas.addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse'){
      const b=canvas.getBoundingClientRect();
      const x=2*(e.clientX-b.left)/b.width-1,y=1-2*(e.clientY-b.top)/b.height;
      // Gentle course corrections follow mouse travel, not cursor position.
      // A stationary pointer must never keep the bird turning.
      if(mouse&&mode==='fly'&&!perched&&!gesture&&!e.buttons&&!autoLand&&!keys.size){
        nudgeX=clamp(nudgeX+.88*(x-mouse.x),-.22,.22);
        nudgeY=clamp(nudgeY+.68*(y-mouse.y),-.18,.18);
      }
      mouse={x,y};
    }
    if(!gesture){
      if(e.pointerType==='mouse')refreshHover();
      return;
    }
    if(e.pointerId!==pointer||!gesture)return;
    if(gesture.typing){typePointer(e,"move");return;}
    const g=gesture,dx=e.clientX-g.x,dy=e.clientY-g.y;
    if(Math.hypot(dx,dy)>(g.touch?7:4))g.moved=true;
    // With left held, the secondary button changes arrive as pointermove.
    // A quick right click can still jump during a continuous drag.
    if(mode==='drive'&&!walking&&!g.touch&&!g.pan&&g.chord&&!(e.buttons&1)){
      // Releasing the accelerator before the look button is a pointermove.
      throttle=horizontal=vertical=0;
      wheel.center();
      guide.end();
      g.pan=g.moved=true;g.chord=null;
      g.lastX=e.clientX;g.lastY=e.clientY;
      return;
    }
    if(!g.pan&&e.button===2&&(e.buttons&1)){
      if(e.buttons&2)g.chord={x:e.clientX,y:e.clientY};
      else if(g.chord){
        if(onFoot())walker.jump();
        if(mode==='drive'&&!walking){
          if(g.chord.looking)g.freeLook=false;
          g.resumeGrip=true;
        }
        if(mode==='fly'&&perched)beat();
        g.chord=null;
      }
      return;
    }
    if(mode==='drive'&&!walking&&g.chord&&(e.buttons&2)){
      // Move the pad origin along with the mouse while looking so the
      // same throttle and steering resume on right-button release.
      const c=g.chord,x=e.clientX-c.x,y=e.clientY-c.y;
      if(c.looking||Math.hypot(x,y)>4){
        c.looking=true;c.x=e.clientX;c.y=e.clientY;
        panMouse(x,y);
        g.x+=x;g.y+=y;g.lastX+=x;g.lastY+=y;
        guide.start(g);drivePad(g);
      }
      return;
    }
    if(g.chord&&Math.hypot(e.clientX-g.chord.x,e.clientY-g.chord.y)>4)g.chord=null;
    if(g.pan){
      if(g.moved){
        const angle=panMouse(e.clientX-g.lastX,e.clientY-g.lastY);
        const dt=Math.max(1,e.timeStamp-g.sample)*.001;
        g.velocity=damp(g.velocity,angle/dt,21,dt);
        g.sample=e.timeStamp;
        g.lastX=e.clientX;g.lastY=e.clientY;
      }
      return;
    }
    if(!g.moved)return;
    if(onFoot()&&walker.gliding){
      const span=g.touch?32:clamp(canvas.clientWidth*.09,62,96);
      guide.stretch(dx,dy,span,span);
      horizontal=clamp(dx/span,-1,1);
    }else if(mode==='drive'&&!walking){
      g.lastX=e.clientX;g.lastY=e.clientY;
      drivePad(g,e);
    }else if(g.glide){
      const span=g.touch?44:clamp(canvas.clientHeight*.2,96,170);
      guide.stretch(dx,dy,span,span);
      horizontal=clamp(dx/span,-1,1);
      vertical=clamp(-dy/span,-1,1);
      autoLand=false;
    }else dragPad(g,dx,dy);
  });
  canvas.addEventListener('pointerup',e=>{
    if(pointer!==e.pointerId||!gesture)return;
    const g=gesture;
    // A touch grants audio activation on release, including a tap on the cap.
    if(mode==='drive'&&e.pointerType==='touch')terrain.bell.unlock();
    if(Math.hypot(e.clientX-g.x,e.clientY-g.y)>(g.touch?7:4))g.moved=true;
    if(g.typing){g.typing=false;typePointer(e,'up');letGo();return;}
    letGo(mode==='drive'&&!walking&&!diving&&!g.pan);
    if(!g.pan&&!g.moved&&viewCamera){
      const b=canvas.getBoundingClientRect();
      const x=2*(e.clientX-b.left)/b.width-1,y=1-2*(e.clientY-b.top)/b.height;
      if(mode==='drive'&&!walking&&diving&&!passage&&gate.tap(viewCamera,x,y,car.position))return;
      if(atSphere()&&observatory.hit(viewCamera,x,y)){
        observatory.activate();
        return;
      }
    }
    if(g.glide&&!g.moved&&!perched&&mode==='fly'&&e.pointerType!=='touch')beat();
    if(g.ground){
      horizontal=vertical=0;
      if(perched&&g.pan&&!g.moved)beat();
      else if(perched&&!g.moved&&viewCamera)walkTo(e);
      return;
    }
    if(!onFoot())return;
    if(g.pan){
      if(!g.moved)walker.jump();
      else if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
        const age=e.timeStamp-g.sample;
        walker.flick(g.velocity*(1-T.MathUtils.smoothstep(age,18,100)));
      }
      return;
    }
    if(g.moved)return;
    if(performance.now()-g.at>(g.touch?370:205))return;
    const b=canvas.getBoundingClientRect();
    const x=2*(e.clientX-b.left)/b.width-1,y=1-2*(e.clientY-b.top)/b.height;
    if(viewCamera&&walking){
      if(bear.pick(viewCamera,x,y)==='car')mount(true);
    }else if(viewCamera&&!boardRide(x,y))walker.pick(viewCamera,x,y);
  });
  canvas.addEventListener('pointercancel',e=>{if(e.pointerId===pointer)release();});
  canvas.addEventListener('lostpointercapture',e=>{
    if(e.pointerId!==pointer)return;
    // Chrome may drop capture more than once after right-button release.
    // Keep the same wheel origin until the driver actually lets go.
    if(gesture?.resumeGrip&&!gesture.pan&&e.pointerType==='mouse'&&e.buttons===1&&canvas.isConnected){
      canvas.setPointerCapture(e.pointerId);
      if(canvas.hasPointerCapture(e.pointerId))return;
    }
    letGo();
  });
  // A release over a HUD control can arrive before capture takes effect.
  window.addEventListener('pointerup',e=>{
    if(e.pointerId===pointer&&gesture?.resumeGrip)letGo();
  });
  canvas.addEventListener('pointerleave',e=>{clearHover();if(!gesture && e.pointerType==='mouse')horizontal=vertical=0;});
  window.addEventListener('blur',release);
  document.addEventListener('visibilitychange',release);
  window.addEventListener('keyup',e=>keys.delete(e.code));
  const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b));
  const deadzone=n=>Math.sign(n)*Math.max(0,(Math.abs(n)-.045)/.955);
  function mouseSteer(x){
    const a=clamp((Math.abs(x)-.055)/.91,0,1);
    return Math.sign(x)*a*(.27+.73*a);
  }
  // In the air and underwater, side travel sets a continuous turn rate.
  const turnRateLimit=1.65;
  function steerAxis(current,target,dt,land=false){
    const release=target*current<0||Math.abs(target)<Math.abs(current);
    return damp(current,target,land?(release?28:10):(release?24:10.5),dt);
  }
  const normal=vector(),slide=vector(),stepVector=vector();
  function carContact(x,z,angle,out,escaping,impact){
    if(!atBase)return terrain.hitsCar(x,z,angle,out,escaping,impact,car.position.y);
    const pad=1.16+.76*Math.abs(cos(angle));
    if(!obstructs(x,z,pad))return false;
    // Keep sliding along console edges when the front corner brushes one.
    const test=(x,z)=>Number(obstructs(x,z,pad));
    out.set(test(x-.17,z)-test(x+.17,z),0,test(x,z-.17)-test(x,z+.17)).normalize();
    return true;
  }
  const kickDuration=.145;
  function hitBarrier(){
    const sign=Math.sign(speed),v=Math.abs(speed);
    if(cooldown||!sign||normal.lengthSq()<.5)return false;
    const nx=normal.x,nz=normal.z;
    const approach=clamp(sign*(nz*cos(yaw)-nx*sin(yaw)),0,1);
    const away=sign*(nx*cos(yaw)+nz*sin(yaw));
    // Give rails and walls the same short push. Keep the turning time
    // independent of the distance so the tail can still swing clear.
    const distance=.5*(.34+Math.min(.65,v*(.022+.035*approach)));
    const turn=atBase?0:(Math.sign(away)||sign*Math.sign(steer)||1)*(Math.asin(approach)+.13)/3;
    const duration=kickDuration+Math.max(0,Math.abs(turn)-.4)*.27;
    rebound={nx,nz,distance,turn,duration,age:0,sign};
    speed*=.76*(1-approach*approach);
    kick=kickDuration;cooldown=duration+.38;dash.cancel();
    return true;
  }
  function driveLand(dt,pedal,escaping) {
    const p=car.position;
    cooldown=Math.max(0,cooldown-dt);
    if(rebound){
      // Integrate the outward impulse in collision-checked substeps.
      if(kick>0){
        const push=rebound.distance*(kick**2-Math.max(0,kick-dt)**2)/kickDuration**2;
        const x=p.x+rebound.nx*push,z=p.z+rebound.nz*push;
        if(!carContact(x,z,yaw,normal,escaping)){p.x=x;p.z=z;}
      }
      // A steep impact takes longer to straighten than to bounce.
      // Let the driver back out immediately after the initial impulse.
      const remaining=1-rebound.age/rebound.duration;
      rebound.age+=dt;
      const a=yaw+rebound.turn*(remaining**2-Math.max(0,1-rebound.age/rebound.duration)**2);
      if(!carContact(p.x,p.z,a,normal,escaping))yaw=a;
      if(rebound.age>=rebound.duration||(kick<=dt&&pedal*rebound.sign<=0))rebound=null;
    }
    kick=Math.max(0,kick-dt);
    // Brake promptly even from a dash, then follow the fading reverse input.
    if(!kick)speed=dash.groundSpeed(speed,pedal,dt,backTime>0||throttle<0);
    // Steering eases off at speed. Reverse follows the actual wheel travel
    // even while coasting. A parked car can't pivot under a hovering mouse.
    const turnRate=2.93-.94*T.MathUtils.smoothstep(Math.abs(speed),5,20);
    const step=steer*turnRate*dt*clamp(speed/4.35,-1,1)*(kick?.22:1);
    if(step){
      const hit=carContact(p.x,p.z,yaw+step,normal,escaping);
      if(!hit)yaw+=step;
      else if(hit==='barrier')hitBarrier();
    }
    if(!atBase&&!kick&&Math.abs(p.y-lawn)<2)terrain.wildlife.startle(p,yaw,speed,dt);
    let vx=sin(yaw)*speed*dt,vz=-cos(yaw)*speed*dt;
    if(rebound){
      const inward=Math.min(0,vx*rebound.nx+vz*rebound.nz);
      vx-=inward*rebound.nx;vz-=inward*rebound.nz;
    }
    const loading=dash.left>0&&speed<0;
    const hit=carContact(p.x+vx,p.z+vz,yaw,normal,escaping,kick||loading?0:speed);
    if(!hit) {
      p.x+=vx;p.z+=vz;
    }else if(loading){
      // A wall just behind the bumper should not cancel the forward launch.
      speed=0;
    }else if(hit!=='barrier'||!hitBarrier()){
      const into=Math.min(0,vx*normal.x+vz*normal.z);
      // Leave a little clearance at seams between wall and rail panels.
      const barrier=hit==='barrier';
      const headOn=-into>Math.abs(speed)*dt*(barrier?.94:.76);
      const correction=into-(barrier?.003:0);
      const sx=vx-normal.x*correction,sz=vz-normal.z*correction;
      if(!headOn && !carContact(p.x+sx,p.z+sz,yaw,normal,escaping)){
        p.x+=sx;p.z+=sz;
        // Sliding on the same wall is one impact. If wedged in a corner,
        // let the timer expire so the car can bounce clear again.
        if(barrier)cooldown=Math.max(cooldown,.18);
      }else if(!cooldown && Math.abs(speed)>1.75) {
        speed=-Math.sign(speed)*clamp(Math.abs(speed)*.32,2.7,5.4);
        kick=kickDuration;cooldown=.56;dash.cancel();
      }else speed=0;
    }
  }
  const buoyancy=vector();
  function swim(dt,turn,rise,pedal) {
    const p=car.position;
    const input=axis('KeyW','KeyS')||((pedal||gesture)&&Math.abs(rise)>.13?rise:0);
    const thrust=pedal<0?9.5:18;
    speed=damp(speed,pedal*thrust*(1-.3*Math.abs(input)),4.1,dt);
    yaw+=steer*dt*(pedal<0?-1:1)*turnRateLimit;
    // The first few metres carry the cabin clear of the beach. Neutral
    // thereafter holds depth. The bow follows the dive, not the camera.
    if(input || p.y<=lake.level-5.12)launchDive=false;
    const sink=launchDive?clamp((p.y-lake.level+5.25)*1.7,0,5.4):0;
    heave=damp(heave,input ? 13.8*input : -sink,5.2,dt);
    stepVector.set(sin(yaw)*speed,heave,-cos(yaw)*speed).multiplyScalar(dt);
    courseWarning=Math.max(0,courseWarning-dt);
    if(current){
      current.age+=dt;
      const arrived=current.lane===3&&current.route.at(-1).distanceTo(p)<.36;
      if(arrived||pedal||input||turn||current.age>24){
        current=null;
        if(!pedal){speed=heave=0;stepVector.setScalar(0);}
      }else{
        const path=current.route;
        if(path.length>1&&path[0].distanceTo(p)<.42){
          path.shift();current.best=Infinity;
        }
        stepVector.subVectors(path[0],p);
        // A swimmer can enter a clear channel after we have set off.
        // Recheck the route once, then give control back promptly.
        const remaining=stepVector.length();
        if(remaining<current.best-.09){
          current.best=remaining;current.stalled=0;
        }else if((current.stalled+=dt)>1.8){
          if(!current.retry)followTide(current.lane,true);
          else{current=null;speed=heave=0;courseWarning=3;}
          return;
        }
        const angle=stepVector.x||stepVector.z?wrapAngle(Math.atan2(stepVector.x,-stepVector.z)-yaw):0;
        yaw+=angle*(1-Math.exp(-6.2*dt));
        speed=damp(speed,Math.max(0,Math.cos(angle))*(current.lane===3?16.5:12.65),6,dt);
        stepVector.clampLength(0,speed*dt);
        heave=dt?stepVector.y/dt:0;
        if(current.lane===3&&path.length===1)carTilt=damp(carTilt,.138,2.2,dt);
      }
    }
    // The hall below the lawn is open from coast to coast. Dive under the
    // shelf or return to the sand near the surface.
    buoyancy.copy(p).add(stepVector);
    const gap=-margin(buoyancy.x,buoyancy.z,true);
    if(!current && gap<10.88 && p.y>=lake.level-5.99 && input>=-.18) {
      diving=false;heave=0;gate.leave();refreshDrivePad();
      p.x=buoyancy.x;p.z=buoyancy.z;
      return;
    }
    if(margin(buoyancy.x,buoyancy.z,false)>-8) {
      const inward=normal.set(coast.x-p.x,0,coast.z-p.z).normalize();
      stepVector.addScaledVector(inward,-Math.min(0,stepVector.dot(inward))*1.32);
      speed*=.95;
    }
    const cap=gap<10.6?-15.8:lake.level-1.92;
    const bed=lake.floor+6.1;
    if(p.y>cap+.15&&gap<10.6){
      stepVector.x=stepVector.z=0;
    }
    stepVector.y=clamp(p.y+stepVector.y,bed,Math.max(cap,p.y))-p.y;
    if(stepVector.y===0)heave*=.79;
    // Follow solid underwater rails on contact instead of crossing them.
    const obstructed=step=>blocked(p.x+step.x,p.y+.91+step.y,p.z+step.z,1.38,true,normal);
    if(obstructed(stepVector)) {
      stepVector.addScaledVector(normal,-Math.min(0,stepVector.dot(normal))*1.1);
      if(obstructed(stepVector)) {
        // At a rail, yardarm or ledge keep independent depth control.
        const {x,z}=stepVector;
        stepVector.set(0,clamp(heave*dt,bed-p.y,Math.max(cap-p.y,0)),0);
        if(!stepVector.y || obstructed(stepVector)){
          stepVector.set(x,0,z);
          if(obstructed(stepVector))stepVector.set(0,0,0);
        }
      }
    }
    p.add(stepVector);
    slope=damp(slope,clamp(heave*.055,-.69,.63),5.9,dt);
  }

  // A current pulls the car through the flooded U. On the dry track the
  // driver can turn, brake or reverse anywhere, including between levels.
  function embark(inbound){
    current=null;dash.cancel();
    const direction=inbound?1:-1;
    passage={direction,s:inbound?Math.max(0,hatch.y+9-car.position.y):end,
      shift:inbound?0:hall.z-car.position.z,heading:yaw,free:!inbound,age:0,from:car.position.clone(),
      yaw,pitch:slope,eye:viewCamera.position.clone(),aim:viewCamera.quaternion.clone()};
    atBase=false;rebound=null;
    carOrbit=carTilt=heave=kick=steer=0;
    if(gesture)gesture.freeLook=false;
    refreshDrivePad();
  }
  function rampDrive(dt,turn,pedal){
    const r=passage,p=car.position;
    steer=turn*.9;
    speed=dash.groundSpeed(speed,pedal,dt,backTime>0||throttle<0);
    speed=rollRamp(r,dt,steer,speed);
    const q=sample(r.s);
    yaw=r.heading;
    const angle=yaw-q.yaw;
    const grade=Math.tan(q.pitch)*turnRadius/(turnRadius-r.shift);
    slope=Math.atan(grade*cos(angle));
    const bank=-Math.atan(grade*sin(angle));
    p.set(hatch.x+q.x+cos(q.yaw)*r.shift,hatch.y+q.y,hatch.z+q.z+sin(q.yaw)*r.shift);
    const bump=sin(PI*(r.recoil||0)/.17);
    const rock=reduceMotion.matches?0:.04*(dash.thrust*(1-T.MathUtils.smoothstep(speed,17,32))-dash.load);
    car.rotation.set(slope+rock-.026*bump,-yaw,bank-steer*speed*.0017,'YXZ');
    carShadow.visible=true;carShadow.material.opacity=.22;
    carShadow.position.copy(p).y+=.062;
    carShadow.rotation.set(q.pitch-PI/2,-q.yaw,0,'YXZ');
    animate(dt,0,steer,speed);
    if(pedal&&!gesture?.pan&&!gesture?.freeLook){
      carTilt=damp(carTilt,0,4,dt);carOrbit=damp(carOrbit,0,4,dt);
    }
    if(r.s<dry){
      // Re-enter the current from either gear, even after a U-turn.
      r.direction=-1;r.free=false;r.age=0;r.yaw=yaw;r.pitch=slope;r.from.copy(p);
      r.eye.copy(viewCamera.position);r.aim.copy(viewCamera.quaternion);
      speed=Math.abs(speed);dash.cancel();
    }else if(r.s>=end-3.2){
      receive();
    }
  }
  function runPassage(dt,turn,pedal){
    const route=passage,sign=route.direction,p=car.position;
    route.age+=dt;
    if(route.free){rampDrive(dt,turn,pedal);return;}
    const aligned=T.MathUtils.smootherstep(route.age,0,sign>0?1.06:.48);
    steer=0;
    const crossing=T.MathUtils.smoothstep(route.s,dock-2,dock+11)*(1-T.MathUtils.smoothstep(route.s,dry-6,dry));
    const current=(sign>0?12.4:lerp(3.2,12.4,T.MathUtils.smoothstep(route.s,5,15)))-2.6*crossing;
    speed=damp(speed,current,4,dt);
    route.s=clamp(route.s+sign*speed*dt*(sign>0?aligned:1),0,end);
    const s=route.s;
    const q=sample(s);
    yaw=route.yaw+wrapAngle(q.yaw+(sign<0?PI:0)-route.yaw)*aligned;
    slope=lerp(route.pitch,q.pitch*sign,aligned);
    p.set(hatch.x+q.x,hatch.y+q.y,hatch.z+q.z);
    p.lerp(route.from,1-aligned);
    // Level out above the lip and glide away from Poseidon on the return.
    if(sign<0&&s<17){
      yaw-=PI/2*(1-T.MathUtils.smootherstep(s,6,17));
      slope*=T.MathUtils.smoothstep(s,0,3.9);
      p.z+=6.6*Math.max(0,1-s/4.1)**1.45;
    }
    // Only the slipway crosses the pool. The lower levels are dry.
    sub=s<dock?1:s>=dry?0:1-T.MathUtils.smootherstep(q.y,waterline-3.8,waterline+2.2);
    const underwater=sub>.42;
    if(diving!==underwater){diving=underwater;refreshDrivePad();}
    car.rotation.set(slope,-yaw,0,'YXZ');
    carShadow.material.opacity=.22*(1-T.MathUtils.smoothstep(sub,0,.35));
    carShadow.visible=carShadow.material.opacity>0;
    carShadow.position.copy(p).y+=.055;
    carShadow.rotation.set(slope-PI/2,-yaw,0,'YXZ');
    animate(dt,sub,0,speed);
    if(!gesture?.pan&&!gesture?.freeLook&&pedal){
      carTilt=damp(carTilt,0,4,dt);carOrbit=damp(carOrbit,0,4,dt);
    }
    if(sign>0&&s>=dry){
      route.free=true;route.heading=yaw;route.shift=0;
      refreshDrivePad();
    }else if(sign<0&&s<=0){
      passage=null;releaseHatch=true;yaw=PI;slope=0;speed=3;steer=heave=0;
      car.rotation.set(0,-PI,0);scene.add(car,carShadow);
      carOrbit=carTilt=pathTime=lift=lag=0;
      horizontal=vertical=0;refreshDrivePad();
    }
  }
  function drive(dt,turn,rise,escaping) {
    if(parking||atBase)return;
    const p=car.position;
    const reversePedal=diving?-1:-T.MathUtils.smoothstep(backTime,0,.42);
    const choosing=!diving&&gesture&&!gesture.pan&&wheel.choosing;
    const pedal=dash.advance(dt,axis('ArrowUp','ArrowDown')||(backTime>0?reversePedal:choosing?0:throttle));
    if(backTime>0){rise=0;backTime=Math.max(0,backTime-dt);}
    if(passage){runPassage(dt,turn,pedal);return;}
    if(pilotView&&(pedal||pilotView<1))pilotView=Math.max(0,pilotView-dt*1.55);
    // Looking around never changes the wheel heading. Bring the camera
    // back behind the car under power, also when reversing.
    if(pedal&&!gesture?.pan&&!gesture?.freeLook){
      carOrbit=damp(carOrbit,0,4.5,dt);
      carTilt=damp(carTilt,0,5.5,dt);
    }
    // Ground steering follows the input immediately in both gears.
    steer=diving?steerAxis(steer,turn,dt):turn*.9;
    if(diving){
      swim(dt,turn,rise,pedal);
      const distance=Math.hypot(p.x-hatch.x,p.z-hatch.z);
      if(distance>5)releaseHatch=false;
      if(gate.open&&!releaseHatch&&distance<3.94&&p.y<hatch.y+12&&heave<3.5){
        embark(true);return;
      }
    }
    else {
      if(!works.active){
        const previousZ=p.z;
        driveLand(dt,pedal,escaping);
        works.enter(p,previousZ,yaw,rover);
      }
      if(works.active){
        speed=steer=kick=cooldown=carOrbit=carTilt=backTime=pilotView=0;
        crestReady=false;airSpeed=airTime=clearance=0;rebound=null;dash.cancel();
        yaw=works.advance(dt,p,rover);
      }
    }
    const route=!atBase&&!diving&&levelAt(p.x,p.z,p.y-lawn);
    const gap=route?-1:-margin(p.x,p.z,true);
    const bump=sin(kick*PI/kickDuration);
    if(!diving) {
      const ax=sin(yaw)*.84,az=-cos(yaw)*.84;
      const height=(x,z)=>route?lawn+.096+(projectRoad(x,z,route.road)?.y??route.y):beachHeight(x,z);
      const front=height(p.x+ax,p.z+az),back=height(p.x-ax,p.z-az);
      const roadDist=Math.abs(roadSide(p.x,p.z));
      const bed=(front+back)*.5+.079*(1-T.MathUtils.smoothstep(roadDist,4.9,5.65));
      // Unload the suspension at a crest. Require a real climb first, so
      // bridge joints, reversing, steering in place and sand never trigger it.
      const grade=(front-back)/1.68;
      if(route||speed<9.8||gap>0||kick)crestReady=false;
      else if(grade>.14&&bed>lawn+.48&&!airTime)crestReady=true;
      if(crestReady&&grade<.064){
        crestReady=false;
        if(grade>-.18&&bed>lawn+.58){
          airTime=.001;airSpeed=2.12+.19*(speed-9.8);
        }
      }
      if(airTime){
        airTime+=dt;
        airSpeed-=17.6*dt;
        clearance=clamp(clearance+airSpeed*dt,0,.34);
        if(!clearance||gap>0||kick)airTime=airSpeed=clearance=0;
      }
      const y=bed+.023*bump+clearance+works.rise;
      p.y=!route&&p.y<y-.48?damp(p.y,y,15,dt):y;
      slope=damp(slope,Math.atan2(front-back,1.68),17,dt);
      if(!route&&gap<0&&!airTime)terrain.wildlife.hit(p,yaw,speed);
      if(gap>10.98){diving=launchDive=true;kick=0;rebound=null;heave=-3.8;dash.cancel();refreshDrivePad();}
    }
    sub=damp(sub,atBase?0:diving?1:T.MathUtils.smoothstep(gap,4,10),7.3,dt);
    const rock=reduceMotion.matches?0:.04*(dash.thrust*(1-T.MathUtils.smoothstep(speed,17,32))-dash.load);
    car.rotation.set(slope-.043*bump+.012*airSpeed+rock,-yaw,-steer*speed*(.003+.008*sub),'YXZ');
    carShadow.visible=atBase||!diving && gap<.17 && (!!route||p.y>lake.level);
    carShadow.position.set(p.x,p.y+.044-clearance,p.z);
    carShadow.rotation.set(-PI*.5+slope,-yaw,0,'YXZ');
    animate(dt,sub,steer,speed,works.roofStow);
  }

  const birdRoad=()=>inBore(bird.position.x,bird.position.z,bird.position.y-lawn);
  function syncPerch(){
    const p=bird.position;
    if(!perched||!perches.follow(p,roofNormal))return;
    perchY=p.y;
    birdShadow.position.copy(p).y+=.037;
    birdShadow.quaternion.setFromUnitVectors(shadowAxis,roofNormal);
    p.y+=footHeight+hopHeight;
  }
  function settle(x,y,z,animal){
    autoLand=false;
    if(animal)perches.attach(animal,roofNormal);
    perchY=y;
    bird.position.set(x,y+footHeight,z);
    perched=true;pitchTrim=pitch=bank=reverse=turnSpeed=boost=0;
    levelOff();
  }
  function walkTo(event){
    const box=canvas.getBoundingClientRect();
    const ray=new T.Raycaster();
    viewCamera.updateMatrixWorld();
    ray.setFromCamera({x:2*(event.clientX-box.left)/box.width-1,
      y:1-2*(event.clientY-box.top)/box.height},viewCamera);
    const base=bird.position.y-footHeight-hopHeight;
    const point=vector();
    // Pick the current perch plane or follow the slope of the lawn.
    // Each hop checks the actual support, including the edge of a roof.
    for(let t=.1;t<=46;t+=.08){
      ray.ray.at(t,point);
      const q=birdRoad()&&projectRoad(point.x,point.z,gallery,gallery.width);
      const y=q?lawn+.096+q.y:perchY!==null||base>lawn+6.42?base:groundAt(point.x,point.z);
      if(y!=null&&point.y<=y+.03){
        hopGoal={x:point.x,z:point.z,first:true};
        faceFlightView();
        turnSpeed=0;
        return;
      }
    }
  }
  function hop(dt){
    const p=bird.position;
    const drag=gesture?.ground&&!gesture.pan&&gesture.moved;
    let pace=axis('ArrowUp','ArrowDown')||(hopBack>0?-1:drag?gesture.force:0);
    const turn=axis('ArrowRight','ArrowLeft');
    hopBack=Math.max(0,hopBack-dt);
    if(turn||pace)hopGoal=null;
    if(drag&&gesture.force){
      pointBird(gesture.heading);
      turnSpeed=0;flightLooking=!!gesture.freeLook;
    }else if((turn||pace)&&!gesture?.freeLook)faceFlightView();
    if(hopGoal){
      const dx=hopGoal.x-p.x,dz=hopGoal.z-p.z;
      const dist=Math.hypot(dx,dz);
      const angle=Math.atan2(dx,-dz)-heading;
      const diff=Math.atan2(sin(angle),cos(angle));
      if(dist<.095)hopGoal=null;
      else{
        heading+=clamp(damp(0,diff,15,dt),-4.6*dt,4.6*dt);
        if(Math.abs(diff)<.12)pace=dist<.9?dist/.817:1;
      }
    }
    turnSpeed=damp(turnSpeed,turn*(1.71+.52*Math.abs(turn)),turn?10:19,dt);
    heading+=turnSpeed*dt;
    if(!flightLooking)tilt=damp(tilt,0,4.5,dt);
    if(!hopPhase&&!pace)return;
    if(!hopPhase){
      stride=pace;
      hopIn=hopGoal?.first ? .38 : 0;
      hopOut=hopGoal&&Math.hypot(hopGoal.x-p.x,hopGoal.z-p.z)<.9 ? .42 : 0;
      if(hopGoal)hopGoal.first=false;
    }
    const prior=hopPhase;
    hopPhase=Math.min(1,hopPhase+dt*(3.89+1.18*Math.abs(stride)));
    const distance=(travelFraction(hopPhase,hopIn,hopOut)-travelFraction(prior,hopIn,hopOut))*stride*.817;
    const x=p.x+sin(heading)*distance,z=p.z-cos(heading)*distance;
    const base=p.y-hopHeight-footHeight;
    hopHeight=4*hopPhase*(1-hopPhase)*(.079+.085*Math.abs(stride));
    // Only advance onto a nearby supporting surface. A short hop at the
    // edge of a roof or an animal's back can't drop the bird through it.
    const animal=perches.resting?perches.below(x,base+.12,z,.44):null;
    let y=animal?.point.y;
    if(!perches.resting){
      if(perchY!==null)y=terrain.rooftop(x,base+.12,z,roofNormal);
      else {
        const tunnel=tunnelHeight(x,z);
        y=tunnel!==null&&base>lawn+6.42?tunnel:groundAt(x,z);
      }
    }
    const road=inBore(x,z,base-lawn)??(birdRoad()&&projectRoad(x,z,gallery,gallery.width+1));
    const room=road?.end>.0001?
      road.d<gallery.width-.4&&!terrain.roadTraffic?.(x,base+.29,z,.23)?lawn+.096+road.y:false:
      perchY===null?cat.birdStep(x,z,base):undefined;
    if(typeof room==='number')y=room;
    if(room!==false&&y!=null&&Math.abs(y-base)<.24&&(animal||room!=null||!blocked(x,y+.27,z,.2))){
      if(animal)perches.attach(animal,roofNormal);
      if(perchY!==null)perchY=y;
      p.set(x,y+footHeight+hopHeight,z);
      landingGear.step(!prior,distance);
    }else {hopGoal=null;p.y=base+footHeight+hopHeight;landingGear.step(!prior,0);}
    if(hopPhase===1)hopPhase=stride=0;
  }
  // Steering is relative to the horizon. The bird's bank is visual only.
  // Inside the soft boundary the pilot always owns the heading.
  function fly(dt,turn,rise) {
    const p=bird.position;
    let approach=null;
    if(perched)hop(dt);
    else {
      if(keys.size)autoLand=false;
      if(gesture||keys.size||autoLand||bounce||launch||rollAge<1)nudgeX=nudgeY=0;
      else{
        nudgeX=damp(nudgeX,0,3.6,dt);
        nudgeY=damp(nudgeY,0,3.6,dt);
        turn+=nudgeX;
      }
      const steering=gesture?.glide&&gesture.moved&&!keys.size&&!autoLand;
      if(keys.size||(steering&&!gesture.freeLook))faceFlightView();
      if(autoLand){
        avoidTime=Math.max(0,avoidTime-dt);
        rise=avoidTime>0?(p.y<lawn+8?.31:.105):-1;
        turn=avoidTime>.21?avoidTurn:0;
      }
      if(!flightLooking)tilt=damp(tilt,0,5,dt);
      rollAge=Math.min(1,rollAge+dt);
      rush=T.MathUtils.smoothstep(rollAge,0,.17)*(1-T.MathUtils.smootherstep(rollAge,.36,1));
      bounce=Math.max(0,bounce-dt);
      const edge=margin(p.x,p.z,false);
      const inward=Math.atan2(coast.x-p.x,p.z-coast.z);
      const error=Math.atan2(sin(inward-heading),cos(inward-heading));
      // During automatic descent start the bank before the coastline so
      // there is still solid ground beneath the turn.
      if(!reverse && edge>(autoLand?-8:9) && Math.abs(error)>PI/2)reverse=Math.sign(error);
      if(reverse && Math.abs(error)<.12)reverse=0;
      if(!reverse&&!bounce&&(steering||!turn)){
        turnSpeed=steerAxis(turnSpeed,turn*turnRateLimit,dt);
        if(steering&&Math.abs(rise)<=.13)rise=0;
      }else{
        const aim=reverse?reverse*2.09:turn*(1.38+.95*Math.abs(turn));
        turnSpeed=damp(turnSpeed,bounce?0:aim,reverse?6:9.4,dt);
      }
      heading+=turnSpeed*dt;
      bank=damp(bank,clamp(turnSpeed*.39,-.71,.71),6,dt);
      const dx=sin(heading),dz=-cos(heading);
      const descend=rise<-.24&&!launch&&!bounce&&rollAge===1;
      const bore=birdRoad();
      const animal=descend&&!bore?perches.below(p.x,p.y,p.z,6):null;
      const surface=bore?null:animal?.point.y??(descend?terrain.rooftop(p.x,p.y,p.z,null,false,autoLand?34:8):null);
      const low=clamp((p.y-(surface??lawn))/6,0,1);
      const water=!bore&&autoLand&&surface===null&&groundAt(p.x,p.z)===null;
      const cruise=water?12:descend?lerp(3.8,12,low):12;
      const distance=(cruise+Math.max(boost*9.4,rush*14.5))*dt;
      const desired=launch>0?(bore?.167:.71):autoLand&&descend?(water?-.42:-1.18):rise*(.78+.28*Math.abs(rise));
      pitchTrim=damp(pitchTrim,nudgeY,8,dt);
      if(launch||autoLand||bounce||rise||steering||pitch<=0)climbRelease=null;
      if(climbRelease){
        // Carry the climb into a five-second glide with zero slope at level.
        climbRelease.time=Math.min(5,climbRelease.time+dt);
        pitch=climbRelease.from*(1-climbRelease.time/5)**2;
      }else if(!bounce)pitch=damp(pitch,desired,7.5,dt);
      // Brake over a roof before coming down so a narrow flat top doesn't
      // slip behind the bird while it pitches into its landing approach.
      const flyingPitch=pitch+pitchTrim;
      const advance=launch>.66 ? .14 : autoLand&&surface!==null ? (animal?.095:.01) : cos(flyingPitch);
      stepVector.set(dx*advance,sin(flyingPitch),dz*advance).multiplyScalar(distance);
      // Glide along surfaces instead of forcing a U-turn at each tree or rail.
      const fromX=p.x,fromY=p.y,fromZ=p.z;
      const nx=p.x+stepVector.x,ny=p.y+stepVector.y,nz=p.z+stepVector.z;
      // Inside the trench and glass arch the lake and the lawn are
      // overhead. Glide with the grade, leaving the pilot free to change
      // altitude, land and take off again. Keep clear of traffic and ribs.
      const lane=bore?projectRoad(nx,nz,gallery,gallery.width+1):inBore(nx,nz,ny-lawn);
      if(lane?.end>.0001 && (bore||lane.d<gallery.width-.32)){
        const clearance=Math.max(birdClearance,.46);
        let x=nx,z=nz;
        const offset=Math.max(0,lane.d+clearance+.18-gallery.width);
        if(offset){x+=lane.nx*offset;z+=lane.nz*offset;}
        const road=lawn+lane.y+.096+footHeight;
        const ceiling=lawn+boreRoof(lane)-clearance-.24;
        const high=ceiling+(1-T.MathUtils.smoothstep(lane.end,8,24))*Math.max(0,lawn+5.6-ceiling);
        const glide=ny+(bore?lane.y-bore.y:0);
        const y=clamp(glide,road,high);
        if(!terrain.roadTraffic?.(x,y,z,clearance,normal))p.set(x,y,z);
        else if(!terrain.roadTraffic?.(p.x,y,p.z,clearance,normal))p.y=y;
        if(p.y===road&&descend){
          settle(p.x,road-footHeight,p.z);
          perchY=null;hopHeight=hopPhase=launch=rush=0;
        }else if(glide!==y)pitch=pitchTrim=0;
        launch=Math.max(0,launch-dt);boost=Math.max(0,boost-dt*1.12);
        flap+=dt*(7.85+boost*14);
        poseBird(dt,descend?road-footHeight:null);
        return;
      }
      const host=descend?perches.below(nx,p.y,nz,1):null;
      const deck=host?.point.y??(descend?terrain.rooftop(nx,p.y,nz,roofNormal):null);
      const pad=host?ny<=deck+.52&&p.y>=deck-.08:
        deck!==null&&ny<=deck+(birdClearance+.025)/roofNormal.y&&p.y>=deck+.18*birdScale&&
        !blocked(nx,deck+.85*birdScale,nz,.48*birdScale,false,null,false);
      const impact=zeppelin.contact(slide.set(nx,ny,nz),.58,normal);
      if(impact){
        p.copy(slide).addScaledVector(normal,impact+.08);
        const out=stepVector.normalize();
        out.addScaledVector(normal,Math.max(.82-out.dot(normal),-2*out.dot(normal))).normalize();
        const target=Math.atan2(out.x,-out.z);
        heading+=Math.atan2(sin(target-heading),cos(target-heading));
        pitch=Math.asin(clamp(out.y,-.98,.98));
        levelOff();bounce=.43;boost=.86;turnSpeed=reverse=launch=0;
      }else if(pad){
        settle(nx,deck,nz,host);
      }else if(launch>.65&&perchY!==null&&p.y<perchY+1.22){
        p.y+=distance*.85;
      }else if(blocked(nx,ny,nz,birdClearance,false,normal,!animal,false,stepVector)) {
        // Slide off the edge of rooftop equipment instead of leaving the
        // roof. A wall or a blocked approach still uses the wide turn below.
        if(autoLand&&surface!==null&&!animal&&ny-surface<3&&Math.abs(normal.y)<.94){
          const x=p.x+normal.x*distance,z=p.z+normal.z*distance;
          if(!blocked(x,p.y,z,birdClearance)&&terrain.rooftop(x,p.y,z)!==null){
            p.set(x,p.y,z);
            return;
          }
        }
        // If an obstacle interrupts the approach, swing clear and try
        // again instead of repeatedly descending into the same ledge.
        if(autoLand&&!avoidTime){
          // A low approach needs a wider turn to clear fences. Higher up
          // a shallow sidestep keeps the bird moving past towers and rails.
          const lowApproach=p.y<lawn+8;
          avoidTime=lowApproach?.95:.68;
          const side=normal.x*cos(heading)+normal.z*sin(heading)<0?-1:1;
          avoidTurn=side*(lowApproach?1:.64);
        }
        const dot=stepVector.dot(normal);
        slide.copy(stepVector).addScaledVector(normal,-Math.min(0,dot)*1.06);
        if(slide.lengthSq()<distance*distance*.26){
          slide.y+=(descend && Math.abs(normal.y)<.3?-.63:.76)*distance;
        }
        if(!blocked(p.x+slide.x,p.y+slide.y,p.z+slide.z,birdClearance))p.add(slide);
        else if(!blocked(p.x,p.y+distance,p.z,birdClearance))p.y+=distance;
      }else p.add(stepVector);
      if(!perched&&terrain.doors?.inside(p)){
        // A low glide through an open frontage ends in a landing.
        const support=cat.birdStep(p.x,p.z,lawn);
        if(support===false){
          p.set(fromX,fromY,fromZ);pitch=.31;
        }else{
          settle(p.x,support??lawn,p.z,null);
          perchY=null;hopHeight=hopPhase=launch=rush=0;
        }
      }
      if(perchY!==null&&!perched&&(!launch||p.y>perchY+1.22))perchY=null;
      const roof=tunnelHeight(p.x,p.z);
      const landing=p.y>=treeHouse.y?treeDeck(p.x,p.z):null;
      const turf=landing??(roof!==null && p.y>lawn+6.42 ? roof:groundAt(p.x,p.z));
      if(descend&&!impact)approach=deck??surface??turf;
      const lakeSide=margin(p.x,p.z,true);
      // A low pass over water curves upward gently before the far bank.
      const waterLimit=lake.level+1.72;
      const bankHeight=1-T.MathUtils.smoothstep(-lakeSide,0,10);
      const floor=pad?deck+footHeight:turf!==null?turf+footHeight:
        animal?lake.level+.24:lerp(waterLimit,lawn+1.06,bankHeight);
      if(!pad&&landing===null&&p.y<=floor&&turf!==null&&descend){
        if(driveable(p.x,p.z,.63*birdScale)){
          autoLand=false;perchY=null;
          perched=true;pitchTrim=pitch=bank=reverse=turnSpeed=boost=0;
        }else if(autoLand){
          avoidTime=.74;avoidTurn=.72;
        }
      }
      p.y=clamp(p.y,floor+.6*rush,131);
      if((p.y===floor&&pitch<0)||(p.y>=131&&pitch>0))pitch=0;
      launch=Math.max(0,launch-dt);
      boost=Math.max(0,boost-dt*1.12);
      flap+=dt*(7.85+boost*14);
    }
    poseBird(dt,approach);
  }
  function poseBird(dt,approach=null){
    const p=bird.position;
    if(perched)flap+=dt*5;
    wingFold=damp(wingFold,perched?1:0,11,dt);
    const spin=rollAge<1?rollSign*2*PI*travelFraction(rollAge,.29,.65):0;
    birdTurn=damp(birdTurn,0,21,dt);
    bird.rotation.set(-pitch-pitchTrim+hopHeight*.38,PI-heading+birdTurn,bank+spin,'YXZ');
    const track=birdRoad();
    const playing=mode==='fly'&&!shot;
    const busy=keys.size||gesture||hopPhase||hopGoal||hopBack||Math.abs(turnSpeed)>.03||
      Math.abs(birdTurn)>.03||overOrb||track;
    const kind=Math.max(0,lastBird);
    // Let the folded primaries clear the perch before pitching the tail down.
    if(playing&&launch)bird.rotation.x*=T.MathUtils.smoothstep(1-wingFold,0,.56);
    const reach=playing?attention.pose(dt,kind,aviary[kind],perched,busy,perches.resting,
      p.y-footHeight,approach,turnSpeed,rollAge<1||bounce,reduceMotion.matches):0;
    if(!playing)swivel.rotation.y=damp(swivel.rotation.y,.39*sin(flap*.118)-.31*turnSpeed,5,dt);
    const flare=playing?attention.flare:0;
    const brake=perched?1:flare;
    const feathered=kind===0||kind===3;
    const fold=feathered?.12:kind===1?-.1:-.23;
    // Keep pumping in the flare but arrest the low sweep before touchdown.
    const beat=sin(flap)*(.32+boost*.62)*(1-.79*rush);
    const primary=.38*sin(flap-.9);
    for(const {s,shoulder,wrist} of joints) {
      shoulder.rotation.set(0,s*1.26*wingFold,s*lerp(lerp(beat,.16,brake*.83),-.23,wingFold),'YXZ');
      wrist.rotation.set(feathered?.107*sin(flap-.82)*(1-wingFold):0,
        s*(.54*wingFold+(feathered?.105*(1-wingFold)*(1-cos(flap)):0)),
        s*lerp(lerp(primary,.12,brake*.75),fold,wingFold),'YXZ');
    }
    const remaining=hopPhase?(1-travelFraction(hopPhase,hopIn,hopOut))*stride*.817:0;
    const paving=landingGear.pose(dt,aviary[kind],kind,perched,hopPhase,hopHeight,stride,
      lerp(1.15*(1-wingFold),reach,flare),flare,perchY!==null?roofNormal:null,track,remaining,heading);
    trails.update(joints,rush,dt);
    const roof=track?null:perchY??terrain.rooftop(p.x,p.y,p.z,roofNormal);
    const surface=track?lawn+.096+track.y:roof??landHeight(p.x,p.z);
    const altitude=p.y-surface;
    birdShadow.visible=(!!track||roof!==null||groundAt(p.x,p.z)!==null)&&altitude<8;
    birdShadow.material.opacity=.24*clamp((8-altitude)/8,0,1);
    birdShadow.position.set(p.x,surface+paving+.037,p.z);
    birdShadow.quaternion.setFromUnitVectors(shadowAxis,roof!==null?roofNormal:skyUp);
  }

  // Spring arm with separate, frame-rate independent yaw, pitch and length.
  // Probe toward the desired eye, retract immediately and ease back out.
  const ray=vector();
  let cameraRoad=null;
  function probeArm(angle,ax,az,length) {
    ray.set(-ax*cos(angle),-sin(angle),-az*cos(angle));
    for(let r=.46;r<length+.26;r+=.32) {
      cam.copy(goal).addScaledVector(ray,r);
      if(atBase&&mode==='drive'){
        if(cam.y<hall.y+.22||cam.y>hall.y+18||obstructs(cam.x,cam.z,.24))return Math.max(.36,r-.34);
        continue;
      }
      if(cameraRoad){
        const road=cameraRoad.road,q=projectRoad(cam.x,cam.z,road,road.width+4);
        if(q&&q.end>0){
          const h=cam.y-lawn-q.y;
          const roof=2.55+4.05*Math.sqrt(Math.max(0,1-(q.d/road.width)**2));
          if(h<.56||road===gallery&&(q.d>road.width-.36||q.end>25&&h>roof-.4))
            return Math.max(.36,r-.34);
          continue;
        }
      }
      if(cam.y<landHeight(cam.x,cam.z)+.62) {
        const gap=-margin(cam.x,cam.z,true);
        const behindWall=gap<9.65 && cam.y> -11.74 && cam.y<beachHeight(cam.x,cam.z)+.29;
        if(behindWall || cam.y<lake.floor+.5 || (margin(cam.x,cam.z,false)>-2 && cam.y<lawn))
          return Math.max(.36,r-.34);
      }
      if(mode==='fly'&&perched&&cat.shopWall(cam.x,cam.y,cam.z))return Math.max(.36,r-.34);
      if(terrain.cameraBlocked(cam.x,cam.y,cam.z,.24,mode==='drive'))return Math.max(.36,r-.34);
    }
    return length;
  }
  function chase(camera,dt,driving) {
    const p=driving?car.position:bird.position;
    cameraRoad=!driving?birdRoad():!diving&&!atBase?levelAt(p.x,p.z,p.y-lawn):null;
    const targetYaw=driving?(works.active?works.viewYaw:yaw+carOrbit):heading+orbit;
    const beach=driving && diving && p.y>-15 && -margin(p.x,p.z,true)<18;
    const deck=terrain.controlDeck;
    const atWindow=!driving&&perched&&Math.abs(p.y-deck.y)<1.2&&Math.hypot(p.x-deck.x,p.z-deck.z)<13;
    const power=terrain.generatorDeck;
    const atGenerator=!driving&&perched&&Math.abs(p.y-power.y)<1.2&&Math.hypot(p.x-power.x,p.z-power.z)<8;
    const inTent=atWindow||atGenerator||(!driving&&perched&&observatory.inside(p));
    const hallView=driving&&diving?(1-T.MathUtils.smoothstep(Math.hypot(p.x-hatch.x,p.z-hatch.z),58,92))*
      (1-T.MathUtils.smoothstep(p.y-hatch.y,16,33)):0;
    const inspection=driving&&diving?gate.framing:0;
    const booth=driving?works.framing:0;
    const offset=driving?.115+.085*booth+.08*sub+Math.max(.151*hallView,.155*inspection):inTent?.26:perched?.044:.135;
    const basePitch=driving?(atBase?-.245:beach?-.85:slope*.79*cos(carOrbit)-.39+.17*sub-Math.max(.225*hallView,.48*inspection)):
      (perched?(inTent?-.13:-.28):pitch*.73*cos(orbit)-.39);
    const targetPitch=clamp(lerp(basePitch+(driving?carTilt:tilt),-.235,booth),-1.51-offset,1.51-offset);
    const narrow=camera.aspect<.9;
    const targetLength=driving?lerp(narrow?7.65:6.68,narrow?5.22:3.92,pilotView)+sub*1.63+Math.max(2.62*hallView,1.65*inspection):perched?4.24:(narrow?6.66:5.4)+boost*.38+rush*.48;
    const anchor=driving?1.1+.49*booth:inTent?.97:birdScale*(perched?.39:.19);
    if(!pathTime) {
      followYaw=targetYaw;followPitch=targetPitch;
      arm=targetLength;cameraHeight=anchor;lift=0;
    }
    const tracking=driving||(!perched&&gesture?.glide&&gesture.moved&&!flightLooking);
    followYaw+=damp(0,wrapAngle(targetYaw-followYaw),tracking?13:perched?6.3:7.6,dt);
    followPitch=damp(followPitch,targetPitch,6.1,dt);
    cameraHeight=damp(cameraHeight,anchor,8,dt);
    goal.copy(p);goal.y+=cameraHeight;
    // Keep the bird below centre without tying the camera to either wing.
    // Track from over the starboard wing as the switch comes into view.
    // Keep steering relative to the vehicle and probe the actual camera arm.
    const shoulder=inspection?gate.shoulder*(narrow?.6:1):0;
    const ax=sin(followYaw-shoulder),az=-cos(followYaw-shoulder);
    // Gain elevation when the eye backs into scenery. Hysteresis keeps the
    // camera steady while clearing a row of pillars, then eases it down.
    // The arm stops at the lawn. The gaze can continue upward without
    // an automatic camera lift reversing the user's vertical drag.
    const grounded=driving?!diving:perched;
    const boomPitch=clamp(followPitch,-1.5,grounded?-.038:1.5);
    const bayLimit=driving?works.cameraReach(p,az):Infinity;
    const baseLimit=Math.min(bayLimit,probeArm(boomPitch,ax,az,targetLength+lag));
    let targetLift=0;
    if(baseLimit<3.8+lift&&!(driving?carTilt:flightLooking)) {
      let best=baseLimit;
      for(let i=1;i<=4;i++) {
        const delta=Math.min(boomPitch+1.5,i*.31);
        const reach=probeArm(boomPitch-delta,ax,az,targetLength+lag);
        if(reach>best+.53){targetLift=delta;best=reach;}
        if(best>=targetLength||delta<i*.31)break;
      }
    }
    lift=damp(lift,targetLift,targetLift>lift?9:3.6,dt);
    if(lift<.002)lift=0;
    let angle=Math.max(-1.5,boomPitch-lift);
    let limit=lift?probeArm(angle,ax,az,targetLength+lag):baseLimit;
    // A wall may close in faster than the spring can retract. Move up
    // immediately on that frame, before the camera reaches the vehicle.
    if(driving&&limit<3.18&&targetLift>lift){
      lift=targetLift;angle=boomPitch-lift;
      limit=probeArm(angle,ax,az,targetLength);
    }
    if(driving&&!diving&&limit<2.7&&!carTilt){
      const overhead=probeArm(-1.5,ax,az,targetLength);
      if(overhead>limit){angle=-1.5;limit=overhead;}
    }
    ray.set(-ax*cos(angle),-sin(angle),-az*cos(angle));
    arm=Math.min(limit,damp(arm,targetLength,4.7,dt));
    camera.position.copy(goal).addScaledVector(ray,Math.min(limit,arm+lag,bayLimit));
    if(booth&&narrow){
      camera.fov=lerp(86,Math.min(108,Math.max(86,360/PI*Math.atan(.407/camera.aspect))),booth);
      camera.updateProjectionMatrix();
    }
    if(!cameraRoad&&!atBase&&!diving&&driving&&margin(camera.position.x,camera.position.z,true)>0){
      camera.position.y=Math.max(camera.position.y,landHeight(camera.position.x,camera.position.z)+.64);
    }
    const elevation=clamp(angle+followPitch-boomPitch+offset,-1.51,1.51);
    const sight=followYaw-shoulder*.36;
    look.set(sin(sight)*cos(elevation),sin(elevation),-cos(sight)*cos(elevation)).add(camera.position);
    camera.up.set(0,1,0);
    camera.lookAt(look);
    if(driving&&works.active)works.direct(camera);
    pathTime+=dt;
  }

  function passageCamera(camera){
    const {s,direction,age,eye,aim}=passage;
    const f=T.MathUtils.smoothstep(s,dock-3,dry);
    // Pull in before the camera swings over the stone rim on ascent.
    const lip=direction<0?1-T.MathUtils.smoothstep(s,2.2,4.4):0;
    const boom=lerp(5.55,camera.aspect<.92?8.46:7.14,f)-lip*1.07;
    // Trail the turn by about ten degrees. A short stretch of track
    // behind the axle also softens the pitch change at the waterline.
    const tracking=passage.free,tilt=clamp(carTilt,-.91,.28)*f;
    const reveal=tracking?T.MathUtils.smoothstep(s,coil-12,coil+10)*(1-T.MathUtils.smoothstep(s,landing-12,landing+6)):0;
    const aimYaw=yaw+carOrbit*f+.127*reveal*cos(yaw-sample(s).yaw)*Math.max(0,1-Math.abs(carOrbit));
    if(tracking){
      const dt=passage.age-(passage.lastEye??passage.age);
      passage.lastEye=passage.age;
      const prev=passage.follow??aimYaw;
      passage.follow=prev+damp(0,wrapAngle(aimYaw-prev),13,dt);
    }
    const angle=tracking?passage.follow:aimYaw;
    const incline=tracking?slope*cos(carOrbit):direction*sample(s-direction*3.6).pitch;
    const elev=slope+tilt+.48*(incline-slope)*T.MathUtils.smoothstep(s,10,17);
    const up=vector(-sin(angle)*sin(elev),cos(elev),cos(angle)*sin(elev));
    ray.set(sin(angle)*cos(elev),sin(elev),-cos(angle)*cos(elev));
    goal.copy(car.position).addScaledVector(up,1.08);
    camera.position.copy(goal).addScaledVector(ray,-boom).addScaledVector(up,lerp(.92,2.07,f)+reveal*1.39);
    // A side glance should stop inside the two narrow doorways.
    if(s>dock-3&&s<dry){
      const z=camera.position.z-hatch.z;
      camera.position.z=hatch.z+lerp(clamp(z,-4.75,4.75),z,T.MathUtils.smoothstep(s,dry-7,dry));
    }else if(tracking){
      camera.position.y=Math.max(camera.position.y,car.position.y+1.08);
      if(s>=dry&&s<landing+18)clearRampLens(camera.position,s);
      if(s>landing+18)camera.position.z=hall.z+clamp(camera.position.z-hall.z,-6.24,6.24);
    }
    camera.up.copy(up);
    camera.lookAt(goal.addScaledVector(ray,1.55).addScaledVector(up,.36));
    if(s>landing+10){
      // Meet the free-driving spring with identical framing, also on portrait phones.
      const k=T.MathUtils.smootherstep(s,landing+10,end);
      const a=clamp(-.245+carTilt,-1.625,1.395),pitch=clamp(a,-1.5,-.038);
      const length=camera.aspect<.9?7.65:6.68;
      cam.set(-sin(angle)*cos(pitch)*length,1.1-sin(pitch)*length,cos(angle)*cos(pitch)*length).add(car.position);
      cam.z=hall.z+clamp(cam.z-hall.z,-6.24,6.24);
      camera.position.lerp(cam,k);
      exitView.setFromEuler(exitAngles.set(a+.115,-angle,0,'YXZ'));
      camera.quaternion.slerp(exitView,k);
    }
    if(direction<0&&s<1.75){
      const exit=1-T.MathUtils.smoothstep(s,0,1.75);
      const distance=camera.aspect<.9?8.63:7.66;
      cam.copy(car.position);cam.y+=1.1+distance*sin(.22);cam.z+=distance*cos(.22);
      camera.position.lerp(cam,exit);
      camera.quaternion.slerp(exitAim,exit);
    }
    const t=T.MathUtils.smootherstep(age,0,direction>0?1.07:.53);
    camera.position.lerp(eye,1-t);
    camera.quaternion.slerp(aim,1-t);
    followYaw=yaw;
  }

  const exitAim=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-.025);
  const exitView=new T.Quaternion(),exitAngles=new T.Euler();
  // Explicit travel shortcuts never steer the free camera or hold a heading.
  function visit(place,openingTime=0) {
    const stop={bakery:2,toys:1,clock:36,carousel:78,pyramid:54}[place];
    if(mode==='fly'&&['tunnel','aquarium','returntube'].includes(place)){
      const q=streetView(place,true);
      release();reset('fly');pathTime=0;heading=q.yaw;roofNormal.copy(skyUp);
      settle(q.x,lawn+.096+q.y,q.z);
      perchY=null;wingFold=1;return;
    }
    if(mode==='fly'&&(place==='orchard'||place==='lifefruit')){
      // Start on the grass facing the fruit, with the canopy beyond
      // the bird. Keep the original orchard flight stop.
      const fruit=place==='lifefruit';
      release();reset('fly');pathTime=0;heading=fruit?3.01657:0;roofNormal.copy(skyUp);
      if(fruit)settle(81.032,groundAt(81.032,-75.25),-75.25);
      else settle(81,lawn,-74.3);
      perchY=null;wingFold=1;return;
    }
    if(mode==='fly'&&stop){
      const a=terrain.addresses.find(b=>b.id===stop),d=a.front-a.centre+4.5;
      release();reset('fly');pathTime=0;heading=-a.angle;roofNormal.copy(skyUp);
      settle(a.x+sin(a.angle)*d,lawn,a.z+cos(a.angle)*d);
      perchY=null;wingFold=1;return;
    }
    if(mode==='fly'&&(place==='treetop'||place==='observatory')){
      release();reset('fly');pathTime=0;heading=PI;
      const x=treeHouse.x,z=treeHouse.z-(place==='treetop'?treeHouse.landing:2.4);
      roofNormal.copy(skyUp);
      settle(x,treeDeck(x,z),z);
      wingFold=1;
      return;
    }
    if(mode==='fly'&&place==='mice'){
      const {x,y,z}=terrain.generatorDeck;
      release();reset('fly');pathTime=heading=0;
      roofNormal.copy(skyUp);
      settle(x,y,z+6.8);
      wingFold=1;return;
    }
    if(mode==='fly'&&place==='control'){
      const {x,y,z}=terrain.controlDeck;
      release();reset('fly');pathTime=heading=0;
      roofNormal.copy(skyUp);
      settle(x,y,z+12.14);
      wingFold=1;
      return;
    }
    if(mode==='fly'&&['saurian','nessie','giraffe','bear'].includes(place)){
      const host=perches.find(place==='nessie'?'Nessie':place);
      if(!host)return;
      const spot=host.localToWorld(vector(0,0,place==='nessie'?8:place==='saurian'?.91:0));
      const hit=perches.below(spot.x,spot.y+75,spot.z,75,host);
      if(!hit)return;
      release();reset('fly');pathTime=0;
      heading=PI-host.rotation.y-host.parent.rotation.y;
      settle(spot.x,hit.point.y,spot.z,hit);
      wingFold=1;
      return;
    }
    if(mode==='fly'&&place==='bell'){
      release();reset('fly');pathTime=heading=0;
      terrain.bell.pivot.getWorldPosition(bird.position);
      bird.position.z+=36;
      bird.position.y-=3.46;
      return;
    }
    if(mode!=='drive')return;
    release();reset('drive');pathTime=0;
    const p=car.position;
    if(['descent','coil','gate'].includes(place)){
      gate.previewHall();
      const s=place==='gate'?landing+13:place==='coil'?coil+117:dry+2.5,q=sample(s);
      p.set(hatch.x+q.x,hatch.y+q.y,hatch.z+q.z);yaw=q.yaw;slope=q.pitch;
      passage={direction:1,s,free:true,heading:yaw,age:2,shift:0,from:p.clone(),yaw,pitch:slope,eye:p.clone(),aim:new T.Quaternion()};
    }else if(place==='base'||Object.hasOwn(stops,place)){
      gate.previewHall();
      const preview=place!=='base';
      atBase=true;p.set(hall.x+(preview?bayZ:32.4),hall.y+(preview?.064:0),hall.z);
      yaw=preview?PI/2:-PI/2;
      table.reset(preview);parking=preview?null:'receive';canopy(0,preview?1:0);
    }else if(['market','socks','roundabout','inner','underpass','flyover','tunnel','aquarium','returntube'].includes(place)){
      const q=streetView(place);
      p.set(q.x,lawn+.096+q.y,q.z);yaw=q.yaw;slope=q.pitch;
    }else if(place==='orchard'){
      p.set(81,lawn+.096,-75.8);yaw=0;
    }else if(place==='glassway'){
      diving=true;sub=1;
      p.set(59,-27,-5);yaw=.23;carTilt=-.072;
    }else if(place==='giant'){
      // The giant now walks on the south lawn, east of the old stop.
      p.set(106.9,lawn+.085,168.8);
      yaw=2.045;carTilt=.49;
    }else if(place==='parade'){
      const subject=floats[paradeIndex++%floats.length];
      const float=terrain.paradePosition?.(subject,openingTime)??subject.position;
      const a=Math.atan2(float.z-coast.z,float.x-coast.x);
      const s=Math.sign(roadSide(float.x,float.z));
      // Face the oncoming float from our own lane, leaving both lanes clear.
      // During the full title, leave space for the next car in this lane
      // to advance while the selected float approaches in the opposite lane.
      const offsets=openingTime?[.052,.044,.061,.075,.093,.117,.148,.179]:[.117,.093,.148,.179,.216,.246,.279];
      for(const distance of offsets){
        const angle=a+s*distance;
        const [x,y,z]=roadPoint(angle,-s*2.18);
        const q=roadPoint(angle-s*.008,-s*2.18);
        yaw=Math.atan2(q[0]-x,z-q[2]);
        p.set(x,y+.085,z);
        if([-6,-3,0,3,6].every(d=>!blocked(x+d*sin(yaw),y+.87,z-d*cos(yaw),1.24,true)))break;
      }
      // Frame the selected float beside the player's roof.
      if(firstFloat>=0){
        carOrbit=wrapAngle(Math.atan2(float.x-p.x,p.z-float.z)-yaw)-.29;
        carTilt=.146;
      }
    }else if(place==='elephant'){
      diving=true;sub=1;
      const a=terrain.diver.animal;
      const angle=a.rotation.y+1.32;
      p.copy(a.position).add(vector(25*sin(angle)-2.77*sin(a.rotation.y),22,25*cos(angle)-2.77*cos(a.rotation.y)));
      yaw=-angle;carTilt=-.211;
    }else if(place==='divers'){
      diving=true;sub=1;
      const diver=scene.getObjectByName('Diving cat');
      const a=diver.rotation.y+.48;
      yaw=-a;
      p.copy(diver.position).add(vector(7*sin(a),-2.36,7*cos(a)));
    }else if(place==='manatees'){
      diving=true;sub=1;
      const adult=scene.getObjectByName('Manatee');
      const a=adult.rotation.y+1.16;
      yaw=-a;
      p.copy(adult.position).add(vector(9.9*sin(a),-2.83,9.9*cos(a)));
    }else if(place==='penguins'){
      diving=true;sub=1;
      // Set the initial position once. The flock never rotates the camera.
      const pod=penguins.slice(6,12);
      const centre=pod.reduce((q,n)=>q.add(n.position),vector()).multiplyScalar(1/pod.length);
      const facing=pod[2].rotation.y;
      for(const offset of [1.31,-1.31,1.96,-1.96,0]){
        const a=facing+offset;
        yaw=-a;
        p.set(centre.x+sin(a)*11,centre.y-2.55,centre.z+cos(a)*11);
        if(!blocked(p.x,p.y+1,p.z,2,true))break;
      }
    }else if(place==='shops'){
      p.set(66,beachHeight(66,118.7),118.7);yaw=PI/2;
    }else if(place==='paintworks'){
      const {x,z}=works.approach;
      // Leave room behind the car for the approach shot. If the avenue
      // is occupied, start on the apron, clear of passing traffic.
      const road=terrain.hitsCar(x,z-14,PI,normal)?z-9.9:z-14;
      p.set(x,beachHeight(x,road),road);yaw=PI;carTilt=.275;
    }else if(place==='road'||place==='pilot'){
      if(place==='pilot'){carOrbit=-1.84;carTilt=.296;pilotView=1;}
      // Pick an empty stretch, including room behind the car for the view.
      for(let i=313;i>=300;i--){
        const a=i*da;
        const [x,y,z]=roadPoint(a,2.13);
        const q=roadPoint(a+.002,2.13);
        yaw=Math.atan2(q[0]-x,z-q[2]);
        p.set(x,y+.082,z);
        if([-5,-2.5,0,2.5,5].every(d=>!blocked(x+d*sin(yaw),y+.87,z-d*cos(yaw),1.29,true)))break;
      }
    }else if(place==='kelp'){
      diving=true;sub=1;
      p.set(70,lake.floor+10,54);yaw=0;
    }else if(place==='whales'){
      // Start beside the pod once. The visitor owns the camera from here.
      diving=true;sub=1;
      p.copy(whale.position);
      p.z+=29;
      p.y-=5.5;
      yaw=0;
    }else if(place==='ship'){
      diving=true;sub=1;p.set(102,hatch.y+9.9,55);yaw=0;carTilt=-.12;
    }else if(['wreck','ruins','temple','maze','king','passage','leftwing','rightwing','stone','moai','scallop'].includes(place)){
      diving=true;sub=1;
      const site=['stone','moai','leftwing'].includes(place)?heads:place==='wreck'?saucer:['scallop','rightwing'].includes(place)?shell:hatch;
      const distance=site===hatch?place==='king'?22:59:site===heads?21:26;
      p.set(site.x,hatch.y+(place==='king'?12:site===hatch?10:8),site.z+distance);
      yaw=0;carTilt=place==='king'?.112:site===hatch?.138:site===heads?.043:-.037;
    }
    carShadow.visible=!diving;
    carShadow.position.copy(p).y+=.044;
    carShadow.rotation.set(-PI/2,-yaw,0,'YXZ');
    car.rotation.set(0,-yaw,0);
    animate(0,sub,0,0);
    if(Object.hasOwn(stops,place))dismount(stops[place]);
  }

  // The old camera is still intact here. Run the incoming model through
  // its usual joints and suspension while the visitor controls are paused.
  // The two selectable visitors are real models in the overview. Draw
  // their next appearance only when the previous one has been used.
  let catWaiting=false,birdWaiting=false,orbitPhase=0;
  function circleIsland(dt){
    orbitPhase+=dt*.375;
    const a=orbitPhase;
    bird.position.set(73+32*cos(a),74+2*sin(2*a),24+32*sin(a));
    heading=a+PI;pitch=.114*cos(2*a);bank=-.24;
    flap+=dt*7.1;poseBird(dt);
  }
  function populateToy(){
    if(!catWaiting){
      const path=arrivalRoute(terrain,cat.position,0,'cat',car.visible?car.position:null,true);
      cat.change();catWaiting=true;
      if(path)cat.visit('arrival',{start:path.end,angle:path.angle});
      else cat.visit('lake');
    }
    cat.root.visible=true;
    cat.arrive(0,null,cat.position);
    if(!birdWaiting){
      cycle('fly');reset('fly');birdWaiting=true;
    }
    bird.visible=true;circleIsland(0);
  }
  function fromToy(next){
    if(next==='drive'&&!diving){
      const route=arrivalRoute(terrain,cat.position,0,'drive',null,true);
      if(!route)return false;
      cycle('drive');reset('drive');
      car.position.copy(route.end);
      car.rotation.set(0,-route.angle,0);
      carShadow.position.copy(car.position).y+=.044;
      yaw=route.angle;
    }
    return true;
  }
  const parkedCars=new Map();
  let shot=null;
  let departingRover;
  function leaveCopy(route,camera){
    if(mode==='cat'){
      route.depart=cat.runOff(route,camera,true);
    }else if(mode==='drive'){
      // Built only on the first exchange. A duplicate shares neither the
      // cockpit's changing paint buffer nor the wheel and propeller joints.
      departingRover??={...makeRover(scene),shade:shadow(1.67)};
      const {car:out,shade,choose,animate}=departingRover;
      parkedCars.delete(out);
      choose(rover.skin,rover.finish);
      out.visible=true;out.position.copy(car.position);out.quaternion.copy(car.quaternion);
      shade.visible=!route.underwater;shade.position.copy(carShadow.position);shade.quaternion.copy(carShadow.quaternion);
      animate(0,route.underwater?1:0,steer,speed);
      route.depart=driveOff(terrain,out,shade,animate,route,camera,parkedCars);
    }else{
      const out=bird,wings=joints,angle=heading,q=bird.position.clone();
      let age=0;
      route.depart=(dt,done)=>{
        age+=dt;
        out.visible=!done&&age<2.55;
        if(!out.visible)return;
        q.copy(out.position);
        q.x+=dt*10*sin(angle);q.z-=dt*10*cos(angle);q.y+=dt*5;
        if(!blocked(q.x,q.y,q.z,birdClearance))out.position.copy(q);
        for(const {s,shoulder,wrist} of wings){
          shoulder.rotation.set(0,0,s*.35*sin(age*9));
          wrist.rotation.z=s*.41*sin(age*9-.9);
        }
      };
    }
  }
  function planArrival(from,next,camera,random){
    const start=from==='cat'?cat.position:from==='drive'?car.position:bird.position;
    const sight=camera.getWorldDirection(vector());
    if(diving&&from==='drive'&&next==='drive')return submarineRoute(terrain,start,Math.atan2(sight.x,-sight.z));
    return arrivalRoute(terrain,start,Math.atan2(sight.x,-sight.z),next,
      random?terrain.spawn:car.visible?car.position:null,random);
  }
  function arrive(from,camera,cinematic,route,random){
    if(random)reset('drive');
    const {angle}=route;
    if(mode==='cat')cat.visit('arrival',route);
    else if(mode==='fly'){
      reset('fly');pitchTrim=0;heading=angle;
    }else{
      if(route.underwater){
        current=null;launchDive=false;sub=1;diving=true;
        courseWarning=heave=speed=steer=slope=backTime=carOrbit=carTilt=pilotView=0;
        dash.cancel();carShadow.visible=false;
        animate(0,1,0,0);
      }else reset('drive');
      yaw=angle;car.rotation.set(0,-yaw,0);
    }
    const p=mode==='cat'?cat.position:mode==='drive'?car.position:bird.position;
    p.copy(cinematic?route.start:route.end);
    if(!cinematic){
      if(from==='drive'&&mode!=='drive')car.visible=carShadow.visible=false;
      return;
    }
    terrain.arrivalLane=route.lane;
    const leaving=route.depart??(from==='cat'?cat.runOff(route,camera):
      from==='drive'?driveOff(terrain,car,carShadow,animate,route,camera,parkedCars):null);
    if(from==='fly')bird.visible=true;
    const frame=approachShot(camera,mode,route,blocked,leaving?.4:0);
    shot=dt=>{
      const done=frame(dt,(q,t)=>{
        if(from==='fly'&&mode!=='fly'&&!perched){
          bird.position.x+=dt*12*sin(heading);bird.position.z-=dt*12*cos(heading);
          bird.position.y+=dt*3;flap+=dt*8;poseBird(dt);
        }
        if(mode==='cat'){cat.arrive(dt,camera,q);return;}
        if(mode==='drive'){
          const velocity=dt?q.distanceTo(p)/dt:0;
          const x=sin(yaw)*.84,z=-cos(yaw)*.84;
          slope=route.underwater?0:Math.atan2(beachHeight(q.x+x,q.z+z)-beachHeight(q.x-x,q.z-z),1.68);
          p.copy(q);car.rotation.set(slope,-yaw,0,'YXZ');
          carShadow.position.copy(p).y+=.044;
          carShadow.rotation.set(-PI/2+slope,-yaw,0,'YXZ');
          animate(dt,route.underwater?1:0,0,velocity);
        }else{
          p.copy(q);flap+=dt*8;pitch=-.57*(1-t);bank=.23*sin(t*PI);poseBird(dt);
        }
        chase(camera,dt,mode==='drive');
      });
      leaving?.(dt,done);
      if(done){
        terrain.arrivalLane=null;
        if(from==='fly'&&mode!=='fly'&&!perched)bird.visible=birdShadow.visible=false;
        shot=null;
      }
    };
  }
  return {
    arrive,planArrival,leaveCopy,fromToy,circleIsland,
    followOrbit(camera,dt){circleIsland(dt);chase(camera,dt,false);},
    recallCar(){reset('drive');},
    get arriving(){return !!shot;},
    driverAction,
    get walking(){return walking;},
    get inTransit(){return !!parking||works.active||walking&&bear.inTransit;},
    get inFinale(){return walking&&bear.root.userData.prize.busy;},
    get prismMeter(){return walking?bear.root.userData.prize.meter:null;},
    get tideProgress(){
      return diving&&!passage&&gate.mask?gate.mask:null;
    },
    get baseHint(){
      if(works.active)return 'Colour Works · Automatic respray';
      if(diving&&!passage&&courseWarning>0)return 'Move clear, then try again';
      if(current)return current.lane===3?'Diving to the ruins':'The secret passage';
      return walking?bear.hint:'';
    },
    get prompt(){
      if(parking)return null;
      if(walking)return bear.action;
      if(diving&&!passage){
        if(current)return 'Stop here';
        if(gate.action||releaseHatch)return gate.action;
        return gate.lane===2?'Enter the base':gate.lane===3?'Dive to the ruins':null;
      }
      return null;
    },
    get parking(){return !!parking;},
    leap(){walker.jump();},
    visit,
    cat,
    cycle,
    syncPerch,lookAround,
    get skyPrompt(){return atSphere()?observatory.prompt:null;},
    get skyEvent(){return observatory.active;},
    get skyTime(){return observatory.remaining;},
    summon(){if(atSphere())observatory.activate();},
    flap(){if(mode==='fly'){terrain.bell.unlock();beat();}},
    scroll,
    get birdName(){return bird.name;},
    setMode(next) {
      if(next===mode)return;
      if(walking)mount();
      if(mode==='drive'&&atBase)parking='turn';
      if(mode==='drive'){
        lookout.reset();
        yaw=works.unload(car,carShadow,yaw);
        speed=heave=steer=0;
        animate(0,sub,0,0);
      }
      if(mode==='fly'){attention.reset(swivel);levelOff();}
      release();mode=next;cat.active(next==='cat');
      if(mode==='drive'){parkedCars.delete(car);car.visible=true;carShadow.visible=!diving;}
      if(mode==='cat')catWaiting=false;
      if(mode==='fly')birdWaiting=false;
      if(mode==='fly')terrain.bell.unlock();
      bird.visible=mode==='fly'||perched;
      birdShadow.visible=perched;
      if(mode==='toy')populateToy();
      pathTime=0;
    },
    release,
    reset(){release();reset(mode);pathTime=0;},
    key(event) {
      if(!event.repeat&&(mode==='fly'||mode==='drive'||mode==='cat'))terrain.bell.unlock();
      if(mode==='cat'&&cat.shopKey(event))return true;
      if(mode==='cat'&&event.code==='KeyE'&&cat.door){if(!event.repeat)cat.cross();return true;}
      if(mode==='drive'&&event.code==='KeyE'){if(!event.repeat)driverAction();return true;}
      if(onFoot()){
        if(event.code==='KeyS'||event.code==='ArrowDown'){if(!event.repeat)walker.reverseView();return true;}
        if(event.code==='Space'){if(!event.repeat)walker.jump();return true;}
        if(['KeyW','KeyA','KeyS','KeyD'].includes(event.code)){keys.add(event.code);return true;}
      }
      if(event.code.startsWith('Arrow') || (mode==='drive' && ['KeyW','KeyS'].includes(event.code))){keys.add(event.code);return true;}
      if(event.code==='Space'&&mode==='fly') {if(!event.repeat)beat();return true;}
      return false;
    },
    get inRoadTunnel(){
      if(mode==='cat')return cat.inTunnel;
      if(mode==='fly')return !!birdRoad();
      const p=car.position;
      return mode==='drive'&&!diving&&!atBase&&p.y<lawn-.6&&levelAt(p.x,p.z,p.y-lawn)?.road===gallery;
    },
    get atBaseGate(){return passage?passage.s>=landing-3:atBase&&!walking&&car.position.x>hall.x+24;},
    get inPassage(){return !!passage;},
    get belowGround(){return atBase||!!passage&&passage.s>(passage.direction>0?17:33);},
    renderBelow(renderer,camera,time,dt){
      // Prime the submerged chamber on the approach, before crossing the lip.
      if(!passage&&!atBase&&diving&&gate.open&&!releaseHatch&&
        Math.hypot(car.position.x-hatch.x,car.position.z-hatch.z)<24&&car.position.y<hatch.y+21){
        below??=underground(tube,surface);
        below.prepare(renderer,time,-1);
      }
      if(atBase||passage){
        below??=underground(tube,surface);
        below.prepare(renderer,time,atBase?end:passage.s,walking?bear.root:null);
        if(atBase||passage.s>coil)bear??=motorist(car,pilot);
      }
      if(!this.belowGround){
        if(car.parent!==scene)scene.add(car,carShadow);
        return false;
      }
      below.render(renderer,camera,time,car,carShadow,atBase?end:passage.s,walking?bear.root:null);
      return true;
    },
    get diving(){return diving;},
    get underLawn(){return diving && margin(car.position.x,car.position.z,true)>-12;},
    get lakeDistance(){return Math.ceil(Math.hypot(lake.x-car.position.x, lake.z-car.position.z));},
    get depth(){return Math.max(0,Math.round(lake.level-car.position.y-1));},
    get driving(){return mode==='drive';},
    get reversing(){return !diving&&!walking&&!!wheel.backing;},
    get activeActor(){return mode==='cat'?cat.root:mode==='drive'?car:mode==='fly'?bird:null;},
    get carPosition(){return car.visible?car.position:offPark;},
    get birdPosition(){return bird.position;},
    get landed(){return perched;},
    get birdIndoors(){return birdInside();},
    get blocksTraffic(){return !perches.resting&&(mode==='fly'||perched);},
    get velocity(){return mode==='drive'?speed:perched?0:12+Math.max(boost*9.4,rush*14.5);},
    update(dt,camera) {
      viewCamera=camera;
      if(parkedCars.size&&!cat.chamber)retireParked(parkedCars,camera);
      if(shot){shot(dt);return;}
      refreshHover();
      const driving=mode==='drive';
      if(driving&&parking){
        if(parking==='receive'){
          camera.position.copy(car.position);camera.position.x+=7.3;camera.position.y+=2.94;
          camera.lookAt(car.position.x-1.2,car.position.y+1.07,car.position.z);
          receive();
        }
        parkStep(dt,camera);return;
      }
      if(driving&&diving&&gate.pressing&&!gate.impact){
        car.rotation.set(slope,-yaw,0,'YXZ');
        current=null;
        speed=heave=steer=0;
        if(gesture||dash.left||backTime)release();
        chase(camera,dt,true);
        gate.reveal(camera);
        return;
      }
      const lateral=axis('ArrowRight','ArrowLeft');
      if(onFoot()){
        const kite=walker.gliding&&gesture?.moved&&!gesture.pan;
        const pace=keys.has('ArrowUp')||keys.has('KeyW')?1:0;
        const turn=lateral||axis('KeyD','KeyA')||(kite?deadzone(horizontal):0);
        const before=walking&&bear.root.userData.prize.mask;
        walker.update(dt,camera,pace,turn,Boolean(turn));
        if(terrain.footfall&&!walking&&!cat.indoors&&!cat.chamber)footfall(camera);
        if(walking){table.advance(dt,bear.root.position);yaw=-car.rotation.y;}
        if(walking&&bear.root.userData.prize.mask>before)terrain.bell.signal(bear.root.userData.prize.mask);
        return;
      }
      if(driving&&!diving&&gesture&&!gesture.pan){
        const value=wheel.advance(dt,(performance.now()-gesture.at)*.001);
        if(horizontal!==value){horizontal=value;guide.indicate(value);}
      }
      // Soften small corrections in either gear without losing full lock.
      const returning=guide.recenter(dt);
      const input=driving&&!diving?(horizontal||returning):gesture?.touch?deadzone(horizontal):mouseSteer(horizontal);
      const turn=lateral||(driving&&!diving?input*(.6+.4*Math.abs(input)):input);
      const rise=driving?deadzone(vertical):axis('ArrowUp','ArrowDown')||deadzone(vertical);
      // Only the submarine takes the hit stop. Keep the camera live and
      // preserve the throttle and depth commands across the brief pause.
      const stop=driving&&diving&&!passage?Math.min(dt,gate.stop):0;
      const travel=dt-stop,n=Math.max(1,Math.ceil(travel/.012));
      let escaping=false;
      if(driving&&!passage&&!atBase&&!diving&&!levelAt(car.position.x,car.position.z,car.position.y-lawn)&&terrain.overlapsAnimal(car.position.x,car.position.z,yaw,normal)){
        if(terrain.freeCar(car.position,yaw,normal)){
          speed=kick=0;
          cooldown=.15;
        }else{
          // In a tight corner allow the driver to back out of the animal.
          // Walls, traffic and the edge of the island still block movement.
          escaping=true;
        }
      }
      const pos=driving?car.position:bird.position;
      for(let i=0;i<n;i++){
        const x=pos.x,z=pos.z;
        const easing=driving?dash.left>0:perched&&hopGoal;
        if(!driving)fly(dt/n,turn,rise);
        else if(!stop||travel>0)drive(travel/n,turn,rise,escaping);
        const distance=easing?Math.hypot(pos.x-x,pos.z-z):0;
        lag=followLag(lag,distance*(driving?.4:1),dt/n);
      }
      if(driving&&diving&&(gate.impact||stop)){
        if(stop)animate(stop,sub,steer,0);
        // A small bow dip and elastic return about the hull pivot. Never
        // change the collision centre, depth or chase camera's target pitch.
        if(!reduceMotion.matches)car.rotation.x=slope-.12*switchSettle(gate.impact);
      }
      if(driving&&parking){parkStep(0,camera);return;}
      if(driving&&passage)passageCamera(camera);
      else chase(camera,dt,driving);
      if(terrain.footfall&&(driving ? !diving&&!atBase&&!passage : !birdInside()))footfall(camera);
      if(driving){
        const p=car.position;
        // A settled straight press earns a smaller look. Steering, a change
        // of gear, acceleration and uneven surfaces take priority.
        const rolling=throttle===holdThrottle&&!wheel.choosing&&speed>11.4&&speed<12.1;
        const free=!atBase&&!passage&&!diving&&!works.active&&!reduceMotion.matches&&
          !airTime&&!kick&&!cooldown&&!rebound&&!escaping&&!backTime&&!dash.left&&
          !turn&&!steer&&!axis('ArrowUp','ArrowDown')&&(rolling||!throttle&&speed>=0&&speed<6.4)&&
          sub<.001&&Math.abs(slope)<.083&&Math.abs(roadSide(p.x,p.z))<4.9;
        const glance=lookout.update(dt,p,yaw,free,rolling);
        if(glance&&!atBase&&!diving&&!passage&&!works.active)pilot.peek(glance);
        const intensity=reduceMotion.matches?0:dash.thrust*T.MathUtils.smoothstep(speed,6,20);
        streaks(dt,intensity,steer);
        if(!reduceMotion.matches&&(dash.load||intensity)){
          camera.fov+=4.5*intensity-3*dash.load;
          camera.updateProjectionMatrix();
        }
      }
    }
  };
}
