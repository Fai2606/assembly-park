import {penguin} from './penguin.js?v=73';
import * as T from '../vendor/three.module.min.js';
import {foyer,obstructed,mat,enamel,foyerSight} from './palace-lobby.js';
import { makeCast } from './menagerie.js?v=54';
import { lawn } from './land.js?v=43.6';
import { address } from './directory.js?v=54';
import { slidingDoors,shaft } from './towers.js?v=57';
import { visitGroup } from './rooms.js?v=38';
import {facade,portico} from './palace-portico.js';
import { royalBox,dressHouse } from './palace.js?v=55';
import {frontRow,screen,ceiling,stall,stallFloor,stallWall} from './palace-house.js';
import { mobile } from './mobile.js?v=43.6';

const {abs,PI}=Math;
const teal=0x205366,red=0xb5304d;
const gold=new T.Color(0xc09356),eye=new T.Color(0xffd793);
const lo=.085,upper=7.22,shaftZ=-6.83,front=5.21,back=-9.71,depth=front-back,
  middle=(front+back)/2,door=front-shaftZ;
function group(parent,x,y,z){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
}
function panel(root,x,y,z,w,h,width,height,draw){
  const canvas=document.createElement('canvas');
  canvas.width=width;canvas.height=height;
  const c=canvas.getContext('2d');
  draw(c);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  const plane=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false}));
  plane.position.set(x,y,z);plane.userData.visitPanel=true;plane.userData.airborne=true;
  root.add(plane);return plane;
}
// The lagoon swimmers have swept-back feet and beaks. The ushers stand
// upright on both feet, with a white shirt front, red pillbox and bow tie.
function usher(parent,x,y,z,turn,pointing=true){
  const g=group(parent,x,y,z);g.rotation.y=turn;
  penguin(g,false,pointing);
  // Trace the ushers' existing inlaid eye rims in brighter gold. Keep the
  // park's small black pupil and curved profile, with no separate eyeballs.
  const {position,color}=g.children.at(-1).geometry.attributes;
  for(let i=0;i<position.count;i++){
    const y=position.getY(i);
    if(y>1.34&&y<1.452&&abs(color.getX(i)-gold.r)<.0001&&abs(color.getY(i)-gold.g)<.0001){
      color.setXYZ(i,eye.r,eye.g,eye.b);
    }
    const dy=y-1.417,dz=position.getZ(i)-.101;
    if(abs(position.getX(i))>.139&&dy*dy+dz*dz<.00063&&dy*dy+dz*dz>.00047){
      position.setY(i,1.417+1.21*dy);
      position.setZ(i,.101+1.21*dz);
    }
  }
  return g;
}
function playbill(plane,illustrate){
  if(typeof Image==='undefined')return;
  const cover=new Image(),map=plane.material.map;
  cover.onload=()=>{
    const c=map.image.getContext('2d');
    if(illustrate)illustrate(c,cover);
    else c.drawImage(cover,0,0,map.image.width,map.image.height);
    map.needsUpdate=true;
  };
  map.addEventListener('dispose',()=>{cover.onload=null;});
  cover.src=new URL('../assets/gugu-micky.webp',import.meta.url).href;
}

// The upper floor uses the park's private interior layer. Its deeper stage
// never becomes a roof, street collision or backdrop to the neighbouring row.
function* auditorium(root){
  root.userData.warmLamps=true;
  const project=yield* dressHouse(root,screen,usher);
  yield;
  // Keep the smallest guests along the aisle.
  const repertoire=[
    ['otter','rabbit','hen','pig','goose','dachshund','koala','sheep'],
    ['doe','goose','pig','zebra','rabbit','egret','otter','bear'],
    ['sheep','stag','bear','horse','crane','zebra','dairy','giraffe'],
    ['doe','dairy','giraffe','bison','stag','camel','horse','crane']
  ];
  const motions=[],animal=makeCast(motions,new Set());
  for(const [j,row] of repertoire.entries()){

    for(let i=0;i<row.length;i++){
      const {x,y:h,z:v}=stall(j,i);
      const guest=animal(root,row[i],[x,h,v],1.18,PI+Math.atan2(x,v-screen));
      const box=new T.Box3().setFromObject(guest),span=box.getSize(new T.Vector3());
      const scale=Math.min(1.86/span.x,1.81/span.z,(1.82+.31*j)/span.y,1.52);
      guest.scale.multiplyScalar(scale);
      guest.position.y=h+(h-box.min.y)*scale;
      guest.position.z=v+(v-box.getCenter(new T.Vector3()).z)*scale;
      guest.userData.audience=true;
      if(i%3===2)yield;
    }

    yield;
  }
  const plane=panel(root,0,3.93,screen,10.72,6.03,960,540,c=>{
    c.fillStyle='#211727';c.fillRect(0,0,960,540);
    c.fillStyle='#ffda89';c.textAlign='center';c.font='italic bold 88px Georgia';
    c.fillText('Gugu & Micky',480,288);
  });
  plane.name='Gugu & Micky';
  playbill(plane);
  const target=new T.Vector3(),ray=new T.Raycaster();
  ray.layers.set(3);
  const poster=plane.material.map;
  const video=document.createElement('video');
  video.playsInline=true;video.preload='auto';
  video.src=new URL(mobile?'../assets/gugu-micky-540p.mp4':'../assets/gugu-micky.mp4',import.meta.url).href;
  const movie=new T.VideoTexture(video);
  movie.colorSpace=T.SRGBColorSpace;
  let time=0,watching=false,waiting=false,done=false,closed=false;
  function pause(){
    watching=false;
    video.pause();
  }
  function visibility(){if(document.hidden)pause();}
  document.addEventListener?.('visibilitychange',visibility);
  video.onended=()=>{done=true;plane.material.map=poster;};
  video.onplaying=()=>{
    if(!watching||closed){video.pause();return;}
    plane.material.map=movie;
  };
  // iOS may require a fresh gesture for sound after a long lift ride.
  // Start silently there. A tap on the screen enables the soundtrack.
  function play(){
    if(waiting||closed||!watching)return;
    waiting=true;
    video.play().catch(()=>{
      if(closed||!watching||video.muted)return;
      video.muted=true;
      return video.play();
    }).catch(()=>{}).finally(()=>{waiting=false;});
  }
  return {
    tick(dt,inPlace){
      time+=dt;
      project(time,inPlace);
      plane.getWorldPosition(target);
      for(const run of motions)run(time,dt,target,4);
      if(!dt||!inPlace||document.hidden){if(watching)pause();return;}
      if(!watching){watching=true;if(!done)play();}
    },
    pause,
    dispose(){
      closed=true;pause();
      document.removeEventListener?.('visibilitychange',visibility);
      video.onplaying=video.onended=null;video.removeAttribute('src');video.load();
      plane.material.map=poster;movie.dispose();
    },
    pick(camera,x,y){
      ray.setFromCamera({x,y},camera);
      if(!watching||!ray.intersectObject(plane).length)return false;
      if(done){done=false;video.currentTime=0;}
      video.muted=false;
      if(video.paused)play();
      return true;
    }
  };
}
export function palaceCinema(park,dynamic,animations){
  const x=118.06,z=130.4-shaftZ;
  const g=group(park,x,lawn,130.4);
  g.name='Palace Cinema';g.rotation.y=PI;
  address(g,8,g.name,true,31.6,depth,{front,centre:middle,side:-6.53,high:2.43,reach:1.94});
  facade(g);mat(g);
  // The moving leaves and projecting handles run behind the solid door cheeks.
  const entrance=slidingDoors(g,dynamic,lo,front-.35,true);
  const core=group(g,0,0,0);
  const car=shaft(core,dynamic,shaftZ,lo,upper,3.66,{trim:teal,seat:red});
  enamel(core);
  const lobby=group(g,0,0,0),suite=group(g,0,upper,shaftZ);
  const street=group(g,0,0,0),canopy=visitGroup(street,'Palace portico',root=>portico(root,playbill,usher),0);
  dynamic.add(street);dynamic.add(lobby);dynamic.add(suite);
  const stalls=visitGroup(lobby,'Palace foyer',root=>foyer(root,playbill,usher,royalBox),0),house=visitGroup(suite,'Palace auditorium',auditorium);
  let ticket=false;
  function releaseHouse(){
    ticket=false;
    house.current?.dispose();
    house.release();
  }
  const lift={
    x,z,angle:PI,cinema:true,stop:'cinema',room:'screening',label:'Auditorium',spin:0,ride:null,
    lower:lawn+lo,upper:lawn+upper,front:door,foyer:door-3.65,landing:-4.52,frontRow,
    approach:{x,z:z-door-3,size:3.44},
    side:p=>x-p.x,depth:p=>z-p.z,point:(d,a=0)=>[x-a,z-d],
    setCarHeight(py){car.setCarHeight(py-lawn);},
    occupied(a,d){
      return d> -2.28&&(abs(a)>.72||d>-.9)||abs(a)>1.15||d<frontRow-.28;
    },
    obstructed(a,d){return obstructed(a,d+shaftZ);},
    floor(px,pz,py){
      const a=abs(px-x),d=z-pz;
      if((ticket||this.ride)&&py>=this.upper-.25&&py<this.upper+4&&a<11.75&&d> -22.65&&d<1.69)return this.upper;
      if(py<this.lower+3.84&&a<15.8&&d+shaftZ>back-.12&&d+shaftZ<(a<6.085?7.602:front+.12))return this.lower;
      return null;
    },
    inside(p){return p.y>=this.upper-.18&&this.floor(p.x,p.z,p.y)!=null;},
    roomWall(px,py,pz){
      const a=x-px,d=z-pz,h=py-this.upper;
      return abs(a)>11.52||d<screen||d> -1.93||h>ceiling-.47||stallWall(a,h,d);
    },
    get refreshments(){return stalls.root;},
    foyerWall(px,py,pz){return foyerSight(x-px,py-lawn,z-pz+shaftZ);},
    cameraFloor(px,pz){
      return this.upper+stallFloor(abs(x-px),z-pz);
    },
    prepare(complete){ticket=true;return house.prepare(complete);},
    release(){releaseHouse();stalls.release();canopy.release();},
    pause(){house.current?.pause();},
    inPlace(p){return this.depth(p)<=frontRow+.55&&abs(this.side(p))<1.1;},
    tick(dt,p){house.current?.tick(dt,this.inPlace(p));},
    pick(camera,u,v){return house.current?.pick(camera,u,v);},
    // At the centre aisle the projection fills the short dimension of the
    // device. Looking around or walking away restores the ordinary cat camera.
    frame(camera){
      const distance=frontRow+2.6-screen;
      camera.fov=360/PI*Math.atan(Math.max(4.23,6.09/camera.aspect)/distance);
      camera.updateProjectionMatrix();
      camera.position.set(x,this.upper+2.27,z-frontRow-2.6);
      camera.lookAt(x,this.upper+(camera.aspect>1.2?4.08:3.72),z-screen);
    }
  };
  animations.push((time,dt,visitor,distance,passenger,cat,guest=cat,mode)=>{
    const ride=lift.ride,d=cat?lift.depth(cat):Infinity,side=cat?abs(lift.side(cat)):Infinity;
    const ground=cat&&abs(cat.y-lift.lower)<3.4;
    const above=cat&&ticket&&cat.y>lift.upper-.42&&cat.y<lift.upper+4&&side<10&&d> -17&&d<2;
    const ready=side<1.96&&(!ride||ride.t<.47||ride.leaving);
    entrance(!!guest&&abs(guest.y-lift.lower)<3.4&&abs(lift.depth(guest)-door)<4.97&&abs(lift.side(guest))<2.88,guest?dt:0);
    car(ride?cat.y-lawn:above?upper:lo,ride,ready&&ground&&d>-.25&&d<4.44,ready&&above&&d<.25&&d>-4.44,dt);
    const near=mode!=='toy'&&guest&&abs(guest.y-lift.lower)<5&&abs(guest.x-x)<19&&abs(guest.z-z)<27;
    const returning=ride&&!ride.up;
    // The miniature retains the canopy, its programme and sculpted roof.
    const eye=guest||visitor;
    const range=mode==='toy'||!eye?Infinity:Math.hypot(eye.x-x,eye.z-(z-door),eye.y-lift.lower);
    if(range>48||above&&!returning)canopy.release();
    else if(range<39)canopy.prepare(range<15&&!returning)?.(time);
    core.visible=!!(near||ride||above);
    // On descent build one section per frame behind the closed lift doors.
    if(returning||near)stalls.prepare(returning?ride.leaving:
      lift.depth(guest)<door+5&&abs(lift.side(guest))<4)?.(time);
    else stalls.release();
    if(!ride&&!above){if(ticket)releaseHouse();return;}
    lift.prepare(above);
  });
  return lift;
}
