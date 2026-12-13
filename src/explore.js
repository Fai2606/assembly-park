import * as T from '../vendor/three.module.min.js';
import {coast,margin,lawn,beachHeight,landHeight,tunnelHeight,outsideDeck,roadPoint,roadOffset,da} from './land.js?v=17';
import { createCat } from './cat.js?v=24';
import { makeRover } from './traffic.js?v=24';
import { Figure } from './menagerie.js?v=17';
import { jump, lake, pointAt, trackLength } from './track.js?v=13';

const {sin,cos,PI}=Math;
const {clamp,damp,lerp}=T.MathUtils;
const vector=(...p)=>new T.Vector3(...p);
const group=(parent,x=0,y=0,z=0)=>{
  const g=new T.Group();
  g.position.set(x,y,z);
  parent.add(g);
  return g;
};
const sides=[-1,1];

// Mesh bounds are used only to find candidates. A shop front, a curved
// branch and an open arch are tested against their actual triangles.
export function mapPark(park,groundAt,supports,shells=[],traffic) {
  const bins=new Map();
  const cell=x=>Math.floor(x/8), key=(x,z)=>x+z*128;
  const point=vector(),nearest=vector(),triangle=new T.Triangle(),normal=vector();
  let stamp=0;
  const bounds=new T.Box3();
  const buildings=new Set(['Miniature street','Shop','Sphinx','Pyramid','Assembly tower','Skyline','Lido lookout','Pavilion','Clock arcade','Pipe organ promenade','Palm house','Orchid house','High aviary','Slide Park','Big Top']);
  function insert(bounds,geometry,matrix,solid=true,roof=false,stair=false,moving=null) {
    const {min,max}=bounds;
    if(max.y<lake.floor)return;
    const item={box:bounds.clone(),geometry,matrix,solid,roof,stair,moving,stamp:0};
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
    if(obj.name==='Garden terrace'||obj.userData.softRadius)continue;
    obj.traverse(n=>{
      if(!n.isMesh || n.material.transparent || n.userData.airborne || n.userData.pavement)return;
      if(!n.geometry.boundingBox)n.geometry.computeBoundingBox();
      bounds.copy(n.geometry.boundingBox).applyMatrix4(n.matrixWorld);
      // Soft foliage brushes past the car. Posts and tree trunks stay solid.
      let roof=buildings.has(obj.name);
      if(roof)for(let parent=n;parent!==obj;parent=parent.parent){
        if(parent.userData.animal){roof=false;break;}
      }
      const moving=obj.name==='saurian'||n.userData.capstone?n:null;
      // Cover the entire patrol, including head turns and the tail sweep.
      if(n.userData.capstone)bounds.max.y+=n.userData.capstone;
      else if(moving)bounds.setFromCenterAndSize(obj.position,new T.Vector3(82,86,42));
      insert(bounds,n.geometry,n.matrixWorld.clone(),obj.name!=='Leaf bed',roof,n.userData.stairDeck,moving);
    });
  }
  for(const foot of supports)proxy(foot.x,foot.y+foot.height*.5,foot.z,.37,foot.height*.5,.37,post);
  for(const x of [-3.65,3.65])for(const z of [34,45,56])proxy(x,5, z,.65,10.13,.65,post);
  proxy(0,14.99,45,7.56,.64,18.5);
  // Leave the space under the elevated wheel open except for its real feet.
  proxy(-8,47,129,45,42,8);
  proxy(66,-2,-4,4.1,11,4.5,post);
  proxy(94,36,-40,9.4,3,9.4,post);
  // Keep both tunnel mouths open. Their walls use the rendered panels.
  for(const geometry of shells){
    geometry.computeBoundingBox();
    insert(geometry.boundingBox,geometry,new T.Matrix4());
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
      if(b.vertices)b.vertices.copy(b.geometry.attributes.position).applyMatrix4(b.matrix);
    }
    b.vertices??=b.geometry.attributes.position.clone().applyMatrix4(b.matrix);
  }
  // Cache transformed positions only for meshes actually approached.
  function contact(x,y,z,r,car=false,out=null,checkTraffic=true,onFoot=false) {
    point.set(x,y,z);
    let best=r*r;
    stamp++;
    for(let i=cell(x-r);i<=cell(x+r);i++)for(let j=cell(z-r);j<=cell(z+r);j++) {
      const list=bins.get(key(i,j));
      if(!list)continue;
      for(const b of list) {
        if(b.stamp===stamp || (car&&!b.solid) || (onFoot&&b.stair)) continue;
        b.stamp=stamp;
        if(b.box.clampPoint(point,nearest).distanceToSquared(point)>=best)continue;
        if(!b.geometry) {
          if(!out)return true;
          out.subVectors(point,nearest).normalize();
          best=point.distanceToSquared(nearest);
          continue;
        }
        updateVertices(b);
        const v=b.vertices,idx=b.geometry.index?.array;
        const count=idx?idx.length:v.count;
        for(let k=0;k<count;k+=3) {
          triangle.a.fromBufferAttribute(v,idx?idx[k]:k);
          triangle.b.fromBufferAttribute(v,idx?idx[k+1]:k+1);
          triangle.c.fromBufferAttribute(v,idx?idx[k+2]:k+2);
          triangle.closestPointToPoint(point,nearest);
          const d2=nearest.distanceToSquared(point);
          if(d2>=best)continue;
          if(!out)return true;
          best=d2;
          out.subVectors(point,nearest).normalize();
        }
      }
    }
    return checkTraffic && traffic?.contact(x,y,z,Math.sqrt(best),out) || best<r*r;
  }
  // Query the same world-space triangles as the collision map, before
  // the meshes are merged. Never perch on a bounding box, wire or animal.
  const ray=new T.Ray(vector(),new T.Vector3(0,-1,0)),hit=vector(),face=vector();
  function rooftop(x,y,z,out,feet=false){
    let top=-Infinity;
    ray.origin.set(x,y+.09,z);
    const list=bins.get(key(cell(x),cell(z)));
    if(!list)return null;
    for(const b of list){
      const {min,max}=b.box;
      if(!b.roof||max.y<y-8||max.y<=top||min.y>y+.09||x<min.x||x>max.x||z<min.z||z>max.z)continue;
      updateVertices(b);
      const v=b.vertices,index=b.geometry.index?.array;
      for(let k=0;k<(index?.length??v.count);k+=3){
        triangle.a.fromBufferAttribute(v,index?index[k]:k);
        triangle.b.fromBufferAttribute(v,index?index[k+1]:k+1);
        triangle.c.fromBufferAttribute(v,index?index[k+2]:k+2);
        if(!ray.intersectTriangle(triangle.a,triangle.b,triangle.c,false,hit)||hit.y<=top)continue;
        triangle.getNormal(face);
        if((feet?Math.abs(face.y):face.y)<.72)continue;
        top=hit.y;
        if(out)out.copy(face);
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
  const body=[[.63,.66,.724],[.18,.79,.849],[-.47,.78,.84],[-.72,.63,.668]];
  const shops=park.children.filter(g=>g.userData.shop).map(g=>({x:g.position.x,y:g.position.y,z:g.position.z,angle:g.rotation.y,name:g.userData.shop,tent:g.userData.tent}));
  const terrain={shops,rooftop,blocked:contact,driveable,groundAt,hitsCar,addReef,overlapsAnimal,freeCar};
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
  function hitsCar(x,z,a,out,ignoreAnimals=false,impactSpeed=0) {
    const dx=sin(a),dz=-cos(a);
    for(const [along,above,r] of body) {
      const u=x+dx*along,v=z+dz*along;
      if(outsideDeck(u,v,r)) {
        out.set(margin(u-.1,v,false)-margin(u+.1,v,false),0,
          margin(u,v-.1,false)-margin(u,v+.1,false)).normalize();
        return true;
      }
      const y=beachHeight(u,v)+above;
      if(contact(u,y,v,r,true,normal,false)||traffic?.contact(u,y,v,r,normal,impactSpeed,a,clearShoulder)){
        out.set(normal.x,0,normal.z).normalize();
        return true;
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
  function addReef(sites) {
    sites.updateWorldMatrix(true,true);
    sites.traverse(n=>{
      if(!n.isMesh||n.userData.pavement)return;
      n.geometry.computeBoundingBox();
      insert(bounds.copy(n.geometry.boundingBox).applyMatrix4(n.matrixWorld),n.geometry,n.matrixWorld.clone());
    });
  }
  terrain.spawn=spawn;
  return terrain;
}

// Keep the camera distance independent of wingspan. The folded feet,
// contact shadow and approach clearance all follow the model scale.
const birdScale=.76,footHeight=.315*birdScale,birdClearance=.64*birdScale;
function makeBird(scene,kind){
  const bird=group(scene);
  bird.scale.setScalar(birdScale);
  const pelican=kind===1,toucan=kind===2;
  bird.name=['White pigeon','Pelican','Toucan'][kind];
  bird.visible=false;
  const white=toucan?0x283142:0xfffdf2, cool=toucan?0x283646:pelican?0x444c59:0xd6dcdf,
    gray=toucan||pelican?0x242f41:0x939ca6, beak=0xf0a750, feet=0xde6641;
  const body=new Figure(bird);
  body.outline(white,[[-.72,-.01,.131,.23],[-.41,-.157,.205,.426],[.08,-.209,.248,.532],[.376,-.104,.226,.36]],.47);
  const swivel=group(bird,0,0,.285);
  const head=new Figure(group(swivel,0,0,-.285));
  if(pelican){
    head.form(white,0,0,.281,[[-.072,.364,.322],[.29,.295,.26,.066],[.59,.263,.264,.076],[.764,.351,.371,.177],[.884,.235,.273,.155]],.434);
    head.outline(0xea9c48,[[.492,.54,.736,.259],[.773,.269,.719,.297],[1.046,.353,.721,.234],[1.373,.631,.699,.089]],.41);
    head.rod(0xffc75b,[0,.729,.509],[0,.693,1.386],.091,.058,8);
    head.rod(0xbf6844,[0,.709,1.381],[0,.61,1.395],.058,.028);
    for(const s of sides)head.eye(s,.181,.774,.507,.027);
  }else if(toucan){
    head.form(white,0,0,.245,[[-.068,.396,.361],[.257,.426,.439,.012],[.526,.459,.482,.074],[.647,.287,.351,.065]],.43);
    head.block(0xffe8b8,0,.324,.452,.368,.526,.277,.37);
    head.outline(0xe6923e,[[.472,.341,.61,.287],[.664,.322,.682,.333,0x79b58c],
      [.917,.32,.652,.302,0xffc543],[1.154,.297,.559,.238],[1.279,.218,.344,.126,0x32283a]],.47);
    head.rod(0xe87d40,[0,.371,.567],[0,.303,1.19],.039,.029);
    body.block(0xce503d,0,.031,-.54,.331,.254,.23);
    for(const s of sides){
      head.rod(0x50c8b1,[.188*s,.491,.382],[.231*s,.491,.382],.079,.062,9);
      head.eye(s,.245,.492,.4,.031);
    }
  }else{
    head.form(white,0,0,.263,[[-.071,.414,.356],[.242,.309,.316,.067],[.447,.31,.28,.104],[.549,.179,.17,.087]],.46);
    head.rod(beak,[0,.369,.455],[0,.338,.643],.064,.011);
    for(const s of sides)head.eye(s,.151,.419,.414,.025);
  }
  head.finish();
  for(const s of sides){
    for(let i=0;i<3;i++){
      body.rod(i===2?cool:white,[.083*s,.035,-.459],[s*(i+.42)*.091,.085,(toucan?-1.314:-1.016)+i*.048],.088,.064);
    }
  }
  body.finish();
  const joints=[];
  for(const s of sides) {
    const hip=group(bird,s*.087,-.13,0);
    const leg=new Figure(hip);
    leg.rod(feet,[0,0,0],[0,-.17,-.03],.021);
    for(const i of [-1,0,1])leg.rod(feet,[0,-.161,-.035],[i*.04,-.18,.097],.015,.008);
    leg.finish();
    const shoulder=group(bird,s*.169,.083,.113);
    shoulder.scale.x=pelican?1.238:toucan?.89:1;
    const wing=new Figure(shoulder);
    wing.form(white,s*.204,0,-.136,[[-.058,.586,.531],[0,.694,.642],[.053,.538,.45]],.32);
    wing.finish();
    const wrist=group(shoulder,s*.483,.012,.062);
    const feathers=new Figure(wrist);
    for(let i=0;i<7;i++){
      const length=.667-.047*i;
      const z=-.062*i;
      const end=z-.081-i*.043;
      const tint=toucan&&i>4?0xebe6cc:i===0?white:i<5?cool:gray;
      const a=[0,0,z+.124],b=[s*length,.015,end+.073],c=[s*(length-.035),.007,end-.07],d=[0,0,z-.094];
      feathers.tri(tint,a,b,c);feathers.tri(tint,c,d,a);
    }
    feathers.finish();
    joints.push({s,shoulder,wrist,hip});
  }
  bird.rotation.order='YXZ';
  return {bird,joints,swivel};
}

export function createExplorers(scene,terrain,canvas,boardRide) {
  const {car,animate,choose}=makeRover(scene);
  const cat=createCat(scene,terrain,car);
  const aviary=[0,1,2].map(i=>makeBird(scene,i));
  let {bird,joints,swivel}=aviary[0];
  let lastCar=-1,lastBird=-1;
  function cycle(view){
    if(view==='cat')cat.change();
    else if(view==='drive'){
      choose(lastCar=(lastCar+1)%4);
      animate(0,sub,steer,speed);
    }else if(view==='fly'){
      const old=bird;
      ({bird,joints,swivel}=aviary[lastBird=(lastBird+1)%aviary.length]);
      bird.position.copy(old.position);
      bird.quaternion.copy(old.quaternion);
      old.visible=false;
      bird.visible=true;
    }
  }
  const {blocked,groundAt,driveable,spawn}=terrain;
  const whale=scene.getObjectByName('Blue whale');
  const floats=scene.getObjectByName('Street traffic').children
    .filter(car=>car.userData.paradeOrder!=null)
    .sort((a,b)=>a.userData.paradeOrder-b.userData.paradeOrder);
  for(const name of ['Wooden horse','Bluefin tuna','Tea express'])floats.push(scene.getObjectByName(name));
  let paradeIndex=0;
  const penguins=scene.getObjectByName('Polar Lagoon').children.filter(g=>g.name==='Diving penguin');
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
  let mode='',pointer=0,horizontal=0,vertical=0,throttle=0;
  let turnSpeed=0,followYaw=0,followPitch=0,cameraHeight=0,arm=0,lift=0,cooldown=0;
  let diving=false,launchDive=false,sub=0,heave=0,slope=0;
  let yaw=0,speed=0,kick=0,steer=0,heading=0,pitch=0,bank=0,boost=0,flap=0;
  let reverse=0,perched=false,launch=0,wingFold=0,pathTime=0;
  const roofNormal=vector(),skyUp=new T.Vector3(0,1,0),shadowAxis=new T.Vector3(0,0,1);
  let perchY=null;
  const look=vector(),cam=vector(),goal=vector();
  function reset(which) {
    if(which==='cat')cat.visit('lake');
    if(which==='drive') {
      diving=launchDive=false;sub=heave=slope=0;
      animate(0,0,0,0);carShadow.visible=true;
      cooldown=0;yaw=spawn.a;
      speed=kick=steer=0;
      car.position.set(spawn.x,groundAt(spawn.x,spawn.z),spawn.z);
      car.rotation.set(0,-yaw,0);
      carShadow.position.copy(car.position).y+=.04;
    }
    if(which==='fly') {
      turnSpeed=0;
      heading=-.36; pitch=bank=boost=reverse=launch=flap=wingFold=0;
      perched=false;perchY=null;
      bird.position.set(98,59,106);
    }
  }
  reset('drive');reset('fly');
  bird.visible=birdShadow.visible=false;
  const pad=document.getElementById('thumbpad');
  let gesture=null,viewCamera;
  function letGo(){
    if(gesture?.touch&&mode==='drive'&&!kick){speed*=.18;heave*=.21;steer=0;}
    if(gesture?.touch||gesture?.pan)horizontal=vertical=0;
    gesture=null;pointer=throttle=0;pad.hidden=true;
    canvas.classList.remove('panning');
    cat.releasePad();
  }
  function release(){
    letGo();cat.halt();
    horizontal=vertical=0;
    keys.clear();
  }
  function stick(e) {
    const rect=canvas.getBoundingClientRect();
    horizontal=clamp((e.clientX-rect.left)/rect.width*2-1,-1,1);
    vertical=clamp(1-(e.clientY-rect.top)/rect.height*2,-1,1);
  }
  function beat(){
    if(perched){
      perched=false;launch=.98;pitch=.72;
      if(perchY!==null)launch=1.13;
    }
    boost=1;flap=0;
  }
  canvas.addEventListener('wheel',event=>{
    if(mode!=='cat'||event.ctrlKey||!event.deltaY)return;
    event.preventDefault();
    cat.scroll(event.deltaY*(event.deltaMode===1?32:event.deltaMode===2?100:1));
  },{passive:false});
  canvas.addEventListener('contextmenu',event=>event.preventDefault());
  function dragPad(dx,dy){
    const distance=Math.hypot(dx,dy),radius=51;
    const force=clamp((distance-7)/(radius-7),0,1);
    const ux=dx/(distance||1),uy=-dy/(distance||1);
    pad.firstElementChild.style.transform='translate('+ux*force*radius+'px,'+(-uy*force*radius)+'px)';
    if(mode==='cat'){
      const pace=clamp((Math.abs(dy)-7)/(radius-7),0,1);
      cat.pad(ux*force,uy*force,pace);
    }
    else {
      horizontal=clamp(ux*force*1.41,-1,1);
      vertical=diving?uy*force:0;
      throttle=force*(diving?1:uy<-.24?-1:1);
    }
  }
  canvas.addEventListener('pointerdown',event=>{
    if(pointer||![0,2].includes(event.button))return;
    event.preventDefault();
    canvas.focus({preventScroll:true});
    canvas.setPointerCapture(event.pointerId);
    pointer=event.pointerId;
    const x=event.clientX,y=event.clientY;
    const touch=event.pointerType!=='mouse'&&mode!=='fly';
    const pan=mode==='cat'&&event.button===2;
    gesture={x,y,lastX:x,lastY:y,pan,touch,moved:false,at:performance.now(),
      sample:event.timeStamp,velocity:0};
    if(mode==='cat')cat.halt();
    if(touch){
      pad.style.left=x+'px';pad.style.top=y+'px';pad.hidden=false;
      dragPad(0,0);return;
    }
    if(pan){canvas.classList.add('panning');return;}
    stick(event);
    if(mode==='cat'){
      // Keep a neutral strip just above the cat. Sample it once so stairs,
      // camera tilt and the walking animation cannot change the throttle.
      const chest=cat.position.clone();
      chest.y+=.55;
      const rest=viewCamera?clamp(chest.project(viewCamera).y+.11,-.24,0):-.16;
      gesture.rest=clamp(vertical,rest,0);
    }
    if(mode==='drive'){
      throttle=event.button===2?-1:1;
      if(!kick&&!diving&&Math.abs(speed)<1.88)speed=throttle*3.7;
    }else if(mode==='fly')beat();
  });
  canvas.addEventListener('pointermove',e=>{
    if(!pointer){if(e.pointerType==='mouse')stick(e);return;}
    if(e.pointerId!==pointer||!gesture)return;
    const g=gesture,dx=e.clientX-g.x,dy=e.clientY-g.y;
    if(Math.hypot(dx,dy)>(g.touch?7:4))g.moved=true;
    if(g.touch){dragPad(dx,dy);return;}
    if(g.pan){
      if(g.moved){
        const angle=(e.clientX-g.lastX)*Math.PI*2/Math.max(540,canvas.clientWidth);
        const dt=Math.max(1,e.timeStamp-g.sample)*.001;
        g.velocity=damp(g.velocity,angle/dt,21,dt);
        g.sample=e.timeStamp;
        cat.pan(angle,(e.clientY-g.lastY)*1.27/Math.max(380,canvas.clientHeight));
        g.lastX=e.clientX;g.lastY=e.clientY;
      }
      return;
    }
    stick(e);
  });
  canvas.addEventListener('pointerup',e=>{
    if(pointer!==e.pointerId||!gesture)return;
    const g=gesture;
    letGo();
    if(mode!=='cat')return;
    if(g.pan){
      if(!g.moved)cat.reverseView();
      else if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
        const age=e.timeStamp-g.sample;
        cat.flick(g.velocity*(1-T.MathUtils.smoothstep(age,18,100)));
      }
      return;
    }
    if(g.moved)return;
    if(performance.now()-g.at>(g.touch?370:205))return;
    const b=canvas.getBoundingClientRect();
    const x=2*(e.clientX-b.left)/b.width-1,y=1-2*(e.clientY-b.top)/b.height;
    if(!boardRide(x,y))cat.pick(viewCamera,x,y);
  });
  canvas.addEventListener('pointercancel',release);
  canvas.addEventListener('lostpointercapture',e=>{if(e.pointerId===pointer)letGo();});
  canvas.addEventListener('pointerleave',e=>{if(!pointer && e.pointerType==='mouse')horizontal=vertical=0;});
  window.addEventListener('blur',release);
  document.addEventListener('visibilitychange',release);
  window.addEventListener('keyup',e=>keys.delete(e.code));
  const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b));
  const deadzone=n=>Math.sign(n)*Math.max(0,(Math.abs(n)-.045)/.955);
  function mouseSteer(x){
    const a=clamp((Math.abs(x)-.055)/.91,0,1);
    return Math.sign(x)*a*(.27+.73*a);
  }
  const normal=vector(),slide=vector(),stepVector=vector();
  function driveLand(dt,pedal,escaping) {
    const p=car.position;
    cooldown=Math.max(0,cooldown-dt);
    kick=Math.max(0,kick-dt);
    if(!kick)speed=damp(speed,pedal*(pedal>0?16:10),pedal?5.2:7.5,dt);
    // Steering eases off at speed. Reverse follows the actual wheel travel
    // even while coasting. A parked car can't pivot under a hovering mouse.
    const turnRate=2.93-.94*T.MathUtils.smoothstep(Math.abs(speed),5,16);
    const nextYaw=yaw+steer*turnRate*dt*clamp(speed/4.35,-1,1)*(kick?.22:1);
    if(!terrain.hitsCar(p.x,p.z,nextYaw,normal,escaping))yaw=nextYaw;
    if(!kick)terrain.wildlife.startle(p,yaw,speed,dt);
    const vx=sin(yaw)*speed*dt,vz=-cos(yaw)*speed*dt;
    if(!terrain.hitsCar(p.x+vx,p.z+vz,yaw,normal,escaping,kick?0:speed)) {
      p.x+=vx;p.z+=vz;
    }else{
      const into=Math.min(0,vx*normal.x+vz*normal.z);
      const headOn=-into>Math.abs(speed)*dt*.76;
      const sx=vx-normal.x*into,sz=vz-normal.z*into;
      if(!headOn && !terrain.hitsCar(p.x+sx,p.z+sz,yaw,normal,escaping)){
        p.x+=sx;p.z+=sz;
      }else if(!cooldown && Math.abs(speed)>1.75) {
        speed=-Math.sign(speed)*clamp(Math.abs(speed)*.32,2.7,5.4);
        kick=.145;cooldown=.56;
      }else speed=0;
    }
  }
  const buoyancy=vector();
  function swim(dt,turn,rise,pedal) {
    const p=car.position;
    const input=axis('KeyW','KeyS')||((pedal||pointer)&&Math.abs(rise)>.13?rise:0);
    const thrust=pedal<0?9.5:15;
    speed=damp(speed,pedal*thrust*(1-.3*Math.abs(input)),4.1,dt);
    yaw+=steer*dt*(pedal<0?-1:1)*1.65;
    // The first few metres carry the cabin clear of the beach. Neutral
    // thereafter holds depth. The bow follows the dive, not the camera.
    if(input || p.y<=lake.level-5.12)launchDive=false;
    const sink=launchDive?clamp((p.y-lake.level+5.25)*1.7,0,5.4):0;
    heave=damp(heave,input ? 13.8*input : -sink,5.2,dt);
    stepVector.set(sin(yaw)*speed,heave,-cos(yaw)*speed).multiplyScalar(dt);
    // The hall below the lawn is open from coast to coast. Dive under the
    // shelf or return to the sand near the surface.
    buoyancy.copy(p).add(stepVector);
    const gap=-margin(buoyancy.x,buoyancy.z,true);
    if(gap<10.88 && p.y>=lake.level-5.99 && input>=-.18) {
      diving=false;heave=0;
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

  function drive(dt,turn,rise,escaping) {
    const p=car.position;
    const pedal=axis('ArrowUp','ArrowDown')||throttle;
    // Keep the neutral zone for lane corrections. Add leverage through
    // the middle of the throw, tapering off near full lock.
    if(!diving){
      const a=Math.abs(turn);
      const gain=lerp(gesture?.touch ? .124 : .255,.065,T.MathUtils.smoothstep(a,.47,1));
      turn*=1+gain*T.MathUtils.smoothstep(a,.026,.18);
    }
    const unwinding=turn*steer<0||Math.abs(turn)<Math.abs(steer);
    steer=damp(steer,turn,diving?(unwinding?24:10.5):(unwinding?28:13.4),dt);
    if(diving)swim(dt,turn,rise,pedal);
    else driveLand(dt,pedal,escaping);
    const gap=-margin(p.x,p.z,true);
    const bump=sin(kick*PI/.145);
    if(!diving) {
      const ax=sin(yaw)*.84,az=-cos(yaw)*.84;
      const front=beachHeight(p.x+ax,p.z+az),back=beachHeight(p.x-ax,p.z-az);
      const roadDist=Math.abs(margin(p.x,p.z,false)-roadOffset);
      const bed=(front+back)*.5+.079*(1-T.MathUtils.smoothstep(roadDist,4.9,5.65));
      const y=bed+.023*bump;
      p.y=p.y<y-.48?damp(p.y,y,15,dt):y;
      slope=damp(slope,Math.atan2(front-back,1.68),17,dt);
      if(gap<0)terrain.wildlife.hit(p,yaw,speed);
      if(gap>10.98){diving=launchDive=true;kick=0;heave=-3.8;}
    }
    sub=damp(sub,diving?1:T.MathUtils.smoothstep(gap,4,10),7.3,dt);
    car.rotation.set(slope-.043*bump,-yaw,-steer*speed*(.003+.008*sub),'YXZ');
    carShadow.visible=!diving && gap<.17 && p.y>lake.level;
    carShadow.position.set(p.x,p.y+.044,p.z);
    carShadow.rotation.set(-PI*.5+slope,-yaw,0,'YXZ');
    animate(dt,sub,steer,speed);
  }

  // Steering is relative to the horizon. The bird's bank is visual only.
  // Inside the soft boundary the pilot always owns the heading.
  function fly(dt,turn,rise) {
    const p=bird.position;
    if(!perched) {
      const edge=margin(p.x,p.z,false);
      const inward=Math.atan2(coast.x-p.x,p.z-coast.z);
      const error=Math.atan2(sin(inward-heading),cos(inward-heading));
      if(!reverse && edge>9 && Math.abs(error)>PI/2)reverse=Math.sign(error);
      if(reverse && Math.abs(error)<.12)reverse=0;
      const aim=reverse?reverse*2.09:turn*(1.38+.95*Math.abs(turn));
      turnSpeed=damp(turnSpeed,aim,reverse?6:9.4,dt);
      heading+=turnSpeed*dt;
      bank=damp(bank,clamp(turnSpeed*.39,-.71,.71),6,dt);
      const dx=sin(heading),dz=-cos(heading);
      const descend=rise<-.24 && !launch;
      const surface=descend?terrain.rooftop(p.x,p.y,p.z):null;
      const low=clamp((p.y-(surface??lawn))/6,0,1);
      const cruise=descend?lerp(3.8,12,low):12;
      const distance=(cruise+boost*9.4)*dt;
      const desired=launch>0?.71:rise*(.78+.28*Math.abs(rise));
      pitch=damp(pitch,desired,7.5,dt);
      const advance=launch>.66?.14:cos(pitch);
      stepVector.set(dx*advance,sin(pitch),dz*advance).multiplyScalar(distance);
      // Glide along surfaces instead of forcing a U-turn at each tree or rail.
      const nx=p.x+stepVector.x,ny=p.y+stepVector.y,nz=p.z+stepVector.z;
      const deck=descend?terrain.rooftop(nx,p.y,nz,roofNormal):null;
      const pad=deck!==null&&ny<=deck+(birdClearance+.025)/roofNormal.y&&p.y>=deck+.18*birdScale&&
        !blocked(nx,deck+.85*birdScale,nz,.48*birdScale,false,null,false);
      if(pad){
        perchY=deck;
        p.set(nx,deck+footHeight,nz);
        perched=true;pitch=bank=reverse=turnSpeed=boost=0;
      }else if(launch>.65&&perchY!==null&&p.y<perchY+1.22){
        p.y+=distance*.85;
      }else if(blocked(nx,ny,nz,birdClearance,false,normal)) {
        const dot=stepVector.dot(normal);
        slide.copy(stepVector).addScaledVector(normal,-Math.min(0,dot)*1.06);
        if(slide.lengthSq()<distance*distance*.26){
          slide.y+=(descend && Math.abs(normal.y)<.3?-.63:.76)*distance;
        }
        if(!blocked(p.x+slide.x,p.y+slide.y,p.z+slide.z,birdClearance))p.add(slide);
        else if(!blocked(p.x,p.y+distance,p.z,birdClearance))p.y+=distance;
      }else p.add(stepVector);
      if(perchY!==null&&!perched&&(!launch||p.y>perchY+1.22))perchY=null;
      const roof=tunnelHeight(p.x,p.z);
      const turf=roof!==null && p.y>lawn+6.42 ? roof:groundAt(p.x,p.z);
      const lakeSide=margin(p.x,p.z,true);
      // A low pass over water curves upward gently before the far bank.
      const waterLimit=lake.level+1.72;
      const bankHeight=1-T.MathUtils.smoothstep(-lakeSide,0,10);
      const floor=pad?deck+footHeight:turf!==null?turf+footHeight:lerp(waterLimit,lawn+1.06,bankHeight);
      if(p.y<=floor && turf!==null && descend && driveable(p.x,p.z,.63*birdScale)){
        perched=true;pitch=bank=reverse=turnSpeed=boost=0;
      }
      p.y=clamp(p.y,floor,131);
      if((p.y===floor&&pitch<0)||(p.y>=131&&pitch>0))pitch=0;
      launch=Math.max(0,launch-dt);
      boost=Math.max(0,boost-dt*1.12);
      flap+=dt*(7.85+boost*14);
    }
    if(perched)flap+=dt*5;
    wingFold=damp(wingFold,perched?1:0,11,dt);
    bird.rotation.set(-pitch,PI-heading,bank,'YXZ');
    // A glance into the turn shows the profile of the bill without moving the camera.
    const glance=perched?.71*sin(flap*.191):.39*sin(flap*.118)-.31*turnSpeed;
    swivel.rotation.y=damp(swivel.rotation.y,clamp(glance,-.92,.92),5,dt);
    for(const {s,shoulder,wrist,hip} of joints) {
      const beat=sin(flap)*(.32+boost*.62);
      shoulder.rotation.set(0,s*1.26*wingFold,s*lerp(beat,-.23,wingFold),'YXZ');
      wrist.rotation.set(0,s*.54*wingFold,s*lerp(.38*sin(flap-.9),-.23,wingFold),'YXZ');
      hip.rotation.x=1.15*(1-wingFold);
    }
    const roof=perchY??terrain.rooftop(p.x,p.y,p.z,roofNormal);
    const surface=roof??landHeight(p.x,p.z);
    const altitude=p.y-surface;
    birdShadow.visible=(roof!==null||groundAt(p.x,p.z)!==null)&&altitude<8;
    birdShadow.material.opacity=.24*clamp((8-altitude)/8,0,1);
    birdShadow.position.set(p.x,surface+.037,p.z);
    birdShadow.quaternion.setFromUnitVectors(shadowAxis,roof!==null?roofNormal:skyUp);
  }

  // Spring arm with separate, frame-rate independent yaw, pitch and length.
  // Probe toward the desired eye, retract immediately and ease back out.
  const ray=vector();
  function probeArm(angle,ax,az,length) {
    ray.set(-ax*cos(angle),-sin(angle),-az*cos(angle));
    for(let r=.46;r<length+.26;r+=.32) {
      cam.copy(goal).addScaledVector(ray,r);
      if(cam.y<landHeight(cam.x,cam.z)+.62) {
        const gap=-margin(cam.x,cam.z,true);
        const behindWall=gap<9.65 && cam.y> -11.74 && cam.y<beachHeight(cam.x,cam.z)+.29;
        if(behindWall || cam.y<lake.floor+.5 || (margin(cam.x,cam.z,false)>-2 && cam.y<lawn))
          return Math.max(.36,r-.34);
      }
      if(blocked(cam.x,cam.y,cam.z,.24,mode==='drive',null,false))return Math.max(.36,r-.34);
    }
    return length;
  }
  function chase(camera,dt,driving) {
    const p=driving?car.position:bird.position;
    const targetYaw=driving?yaw:heading;
    const beach=driving && diving && p.y>-15 && -margin(p.x,p.z,true)<18;
    const targetPitch=driving?(beach?-.85:clamp(slope*.79-.39+.17*sub,-1.03,.56)):perched?-.28:clamp(pitch*.73-.39,-1.16,.63);
    const narrow=camera.aspect<.9;
    const targetLength=driving?(narrow?7.65:6.68)+sub*.98:perched?4.24:(narrow?6.66:5.4)+boost*.38;
    const anchor=driving?1.1:birdScale*(perched?.39:.19);
    if(!pathTime) {
      followYaw=targetYaw;followPitch=targetPitch;
      arm=targetLength;cameraHeight=anchor;lift=0;
    }
    followYaw=damp(followYaw,targetYaw,driving?13:9.5,dt);
    followPitch=damp(followPitch,targetPitch,6.1,dt);
    cameraHeight=damp(cameraHeight,anchor,8,dt);
    goal.copy(p);goal.y+=cameraHeight;
    // Keep the bird below centre without tying the camera to either wing.
    const ax=sin(followYaw),az=-cos(followYaw);
    // Gain elevation when the eye backs into scenery. Hysteresis keeps the
    // camera steady while clearing a row of pillars, then eases it down.
    const baseLimit=probeArm(followPitch,ax,az,targetLength);
    let targetLift=0;
    if(baseLimit<3.8+lift) {
      let best=baseLimit;
      for(let i=1;i<=4;i++) {
        const delta=Math.min(followPitch+1.32,i*.31);
        const reach=probeArm(followPitch-delta,ax,az,targetLength);
        if(reach>best+.53){targetLift=delta;best=reach;}
        if(best>=targetLength||delta<i*.31)break;
      }
    }
    lift=damp(lift,targetLift,targetLift>lift?9:3.6,dt);
    if(lift<.002)lift=0;
    let angle=Math.max(-1.32,followPitch-lift);
    let limit=lift?probeArm(angle,ax,az,targetLength):baseLimit;
    // A wall may close in faster than the spring can retract. Move up
    // immediately on that frame, before the camera reaches the vehicle.
    if(driving&&limit<3.18&&targetLift>lift){
      lift=targetLift;angle=followPitch-lift;
      limit=probeArm(angle,ax,az,targetLength);
    }
    if(driving&&!diving&&limit<2.7){
      const overhead=probeArm(-1.5,ax,az,targetLength);
      if(overhead>limit){angle=-1.5;limit=overhead;}
    }
    ray.set(-ax*cos(angle),-sin(angle),-az*cos(angle));
    arm=Math.min(limit,damp(arm,limit,4.7,dt));
    camera.position.copy(goal).addScaledVector(ray,arm);
    if(!diving&&driving&&margin(camera.position.x,camera.position.z,true)>0){
      camera.position.y=Math.max(camera.position.y,landHeight(camera.position.x,camera.position.z)+.64);
    }
    const elevation=angle+(driving?.115+.08*sub:perched?.044:.135);
    look.set(ax*cos(elevation),sin(elevation),az*cos(elevation)).add(camera.position);
    camera.up.set(0,1,0);
    camera.lookAt(look);
    pathTime+=dt;
  }

  // Explicit travel shortcuts never steer the free camera or hold a heading.
  function visit(place) {
    if(mode!=='drive')return;
    release();reset('drive');pathTime=0;
    const p=car.position;
    if(place==='parade'){
      const float=floats[paradeIndex++%floats.length].position;
      const a=Math.atan2(float.z-coast.z,float.x-coast.x);
      const s=Math.sign(margin(float.x,float.z,false)-roadOffset);
      // Face the oncoming float from our own lane, leaving both lanes clear.
      for(const distance of [.117,.093,.148,.179,.216,.246,.279]){
        const angle=a+s*distance;
        const [x,y,z]=roadPoint(angle,-s*2.18);
        const q=roadPoint(angle-s*.008,-s*2.18);
        yaw=Math.atan2(q[0]-x,z-q[2]);
        p.set(x,y+.085,z);
        if([-6,-3,0,3,6].every(d=>!blocked(x+d*sin(yaw),y+.87,z-d*cos(yaw),1.24,true)))break;
      }
    }else if(place==='divers'){
      diving=true;sub=1;
      const diver=scene.getObjectByName('Diving cat');
      const a=diver.rotation.y+.48;
      yaw=-a;
      p.copy(diver.position).add(vector(7*sin(a),-2.36,7*cos(a)));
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
    }else if(place==='stone'){
      diving=true;sub=1;
      p.set(127,lake.floor+6.3,83);yaw=0;
    }else if(place==='shops'){
      p.set(66,beachHeight(66,108),108);yaw=PI/2;
    }else if(place==='road'){
      // Pick an empty stretch, including room behind the car for the view.
      for(let i=313;i>=300;i--){
        const a=i*da;
        const [x,y,z]=roadPoint(a,2.13);
        const q=roadPoint(a+.002,2.13);
        yaw=Math.atan2(q[0]-x,z-q[2]);
        p.set(x,y+.082,z);
        if([-5,-2.5,0,2.5,5].every(d=>!blocked(x+d*sin(yaw),y+.87,z-d*cos(yaw),1.29,true)))break;
      }
    }else if(place==='surface'){
      p.set(83,lake.level-1.93,23);yaw=PI-.04;
      diving=true;sub=1;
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
    }else if(place==='wreck'||place==='ruins'||place==='king'){
      diving=true;sub=1;
      if(place==='wreck'){p.set(62,lake.floor+9.5,-4);yaw=.815;}
      else if(place==='king'){p.set(23,lake.floor+11,6);yaw=0;}
      else {p.set(33,lake.floor+14,35);yaw=-.194;}
    }
    carShadow.visible=!diving;
    carShadow.position.copy(p).y+=.044;
    carShadow.rotation.set(-PI/2,-yaw,0,'YXZ');
    car.rotation.set(0,-yaw,0);
    animate(0,sub,0,0);
  }
  return {
    visit,
    cat,
    cycle,
    get birdName(){return bird.name;},
    setMode(next) {
      if(next===mode)return;
      if(mode==='drive')animate(0,sub,0,0);
      release();mode=next;cat.active(next==='cat');
      bird.visible=mode==='fly'||perched;
      birdShadow.visible=perched;
      pathTime=0;
    },
    reset(){release();reset(mode);pathTime=0;},
    key(event) {
      if(mode==='cat'){
        if(event.code==='KeyS'||event.code==='ArrowDown'){if(!event.repeat)cat.reverseView();return true;}
        if(event.code==='Space'){if(!event.repeat)cat.jump();return true;}
        if(['KeyW','KeyA','KeyS','KeyD'].includes(event.code)){keys.add(event.code);return true;}
      }
      if(event.code.startsWith('Arrow') || (mode==='drive' && ['KeyW','KeyS'].includes(event.code))){keys.add(event.code);return true;}
      if(event.code==='Space'&&mode==='fly') {if(!event.repeat)beat();return true;}
      return false;
    },
    get diving(){return diving;},
    get underLawn(){return diving && margin(car.position.x,car.position.z,true)>-12;},
    get lakeDistance(){return Math.ceil(Math.hypot(lake.x-car.position.x, lake.z-car.position.z));},
    get lakeBearing(){return Math.atan2(lake.x-car.position.x,car.position.z-lake.z)-yaw;},
    get depth(){return Math.max(0,Math.round(lake.level-car.position.y-1));},
    get driving(){return mode==='drive';},
    get carPosition(){return car.position;},
    get birdPosition(){return bird.position;},
    get landed(){return perched;},
    get velocity(){return mode==='drive'?speed:perched?0:12+boost*9.4;},
    update(dt,camera) {
      viewCamera=camera;
      const driving=mode==='drive';
      const lateral=axis('ArrowRight','ArrowLeft');
      if(mode==='cat'){
        const walking=gesture&&!gesture.touch&&!gesture.pan&&
          (gesture.moved||performance.now()-gesture.at>205);
        // Halfway from the neutral line to the top already means full speed.
        const pull=walking?clamp((vertical-gesture.rest-.025)/((1-gesture.rest)*.5-.025),0,1):0;
        const pace=keys.has('ArrowUp')||keys.has('KeyW')?1:pull*(.55+.45*pull);
        const turn=lateral||axis('KeyD','KeyA')||(walking?mouseSteer(horizontal):0);
        cat.update(dt,camera,pace,turn,Boolean(turn));
        return;
      }
      const turn=lateral||(driving&&!gesture?.touch?mouseSteer(horizontal):deadzone(horizontal));
      const rise=axis('ArrowUp','ArrowDown')||deadzone(vertical);
      const n=Math.max(1,Math.ceil(dt/.012));
      let escaping=false;
      if(driving&&!diving&&terrain.overlapsAnimal(car.position.x,car.position.z,yaw,normal)){
        if(terrain.freeCar(car.position,yaw,normal)){
          speed=kick=0;
          cooldown=.15;
        }else{
          // In a tight corner allow the driver to back out of the animal.
          // Walls, traffic and the edge of the island still block movement.
          escaping=true;
        }
      }
      for(let i=0;i<n;i++){
        if(driving)drive(dt/n,turn,rise,escaping);else fly(dt/n,turn,rise);
      }
      chase(camera,dt,driving);
    }
  };
}
