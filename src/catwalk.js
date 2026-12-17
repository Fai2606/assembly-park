import * as T from '../vendor/three.module.min.js';
import { lawn } from './land.js?v=43.6';

const {sin,cos,abs,hypot,atan2}=Math;
// Project each storefront into its own coordinates. Positive depth points
// out to the street. The same door works on all four sides of a block.
export function catWalk(scene,p,shops,floor,entrances=[]){
  const doors=shops.concat(entrances).map(({x,y=lawn,z,angle,name,tent,gallery,parlour,width,glazing,lobby,span,depth})=>{
    const u=sin(angle),v=cos(angle);
    // Translate the plane of a larger door into the same frame as the shops.
    // Retain the circular floor for detecting visitors at the sides and back.
    const offset=lobby?-3.5:(tent?.front??gallery?.front??3.5)-3.5;
    x+=offset*u;z+=offset*v;
    return {name,x,y,z,u,v,tent,gallery,parlour,width,offset,compact:glazing?.compact,lobby,span,length:depth,
      side:q=>(q.x-x)*v-(q.z-z)*u,
      depth:q=>(q.x-x)*u+(q.z-z)*v,
      at:(depth,side=0)=>({x:x+depth*u+side*v,z:z+depth*v-side*u})};
  });
  const ray=new T.Raycaster(),spot=new T.Vector3();
  const marker=new T.Mesh(new T.RingGeometry(.28,.37,32),new T.MeshBasicMaterial({
    color:0xfff095,transparent:true,depthWrite:false,side:T.DoubleSide
  }));
  marker.rotation.x=-Math.PI/2;
  marker.layers.enable(3);
  scene.add(marker);
  const queue=[];
  let stuck=0;
  function stop(){
    queue.length=0;stuck=0;marker.visible=false;
  }
  stop();
  function nearby(){
    // From an empty hall any of the four thresholds is a possible exit.
    // Prefer the nearest opening, including when there is a shop next door.
    let gate,nearest=Infinity;
    for(const d of doors)if(d.lobby&&abs(p.y-d.y)<3.4){
      const side=abs(d.side(p)),gap=d.depth(p)-3.5;
      if(gap>5.12||gap< -d.length||side>(gap>0?2.27:d.span))continue;
      const dist=side*side+gap*gap;
      if(dist<nearest){gate=d;nearest=dist;}
    }
    if(gate&&gate.depth(p)<=3.5)return gate;
    return doors.find(d=>{
      if(d.lobby)return false;
      if(abs(p.y-d.y)>3.4)return false;
      if(d.tent){
        const z=d.depth(p)+d.offset;
        return hypot(z,d.side(p))<d.tent.radius||z>=d.tent.front-.15&&
          z<d.tent.front+5.12&&abs(d.side(p))<d.tent.width+1.2;
      }
      if(d.parlour)return abs(d.side(p))<(d.width??15.8)/2-.11&&d.depth(p)>(d.compact?-3.49:-12.7)&&d.depth(p)<9.3;
      if(d.gallery)return abs(d.side(p))<d.gallery.aisle&&d.depth(p)>d.gallery.rail-d.offset&&d.depth(p)<8.6;
      return abs(d.side(p))<4.015&&d.depth(p)>-3.5&&d.depth(p)<8.6;
    })??gate;
  }
  // Keep the cat within the narrow service lane behind the cinema.
  const exitDepth=d=>d.lobby&&d.length<7.4?4.61:5.38;
  function exit(d){
    // Cross the aisle before approaching the jamb. This also works from
    // behind a display counter, where a straight line cuts its corner.
    if(d.tent){
      const z=d.depth(p)+d.offset,side=d.side(p);
      if(z<0)queue.push(d.at(.22*d.tent.radius-d.offset,Math.sign(side)*Math.min(d.tent.radius*.61,abs(side))));
      queue.push(d.at(2),d.at(d.tent.landing?d.tent.landing-d.offset:6.19));
    }else queue.push(d.at(Math.min(d.depth(p),2.9)),d.at(exitDepth(d)));
  }
  function show(){
    const {x,z}=queue.at(-1);
    marker.position.set(x,floor(x,z)+.143,z);
    marker.visible=true;
  }
  function through(d){
    stop();
    if(d.lobby){
      const depth=d.depth(p),inside=depth<3.7,approach=inside?2.44:4.62;
      if(abs(d.side(p))>.45||(inside?depth<approach:depth>approach))queue.push(d.at(approach));
      queue.push(d.at(inside?exitDepth(d):.31));
      show();return;
    }
    const current=nearby();
    if(current&&current.depth(p)<3.7)exit(current);
    if(d!==current||d.depth(p)>=3.7){
      if(d.depth(p)<4.64&&abs(d.side(p))>.64)queue.push(d.at(4.89,d.side(p)));
      if(abs(d.side(p))>.39||d.depth(p)>5.1)queue.push(d.at(4.91));
      queue.push(d.at(d.tent?d.tent.radius*.22-d.offset:d.compact?2.18:.31));
    }
    show();
  }
  function pick(camera,x,y){
    if(!camera)return;
    camera.updateMatrixWorld();
    ray.setFromCamera({x,y},camera);
    const {origin:o,direction:a}=ray.ray;
    let t=Infinity,door=null;
    // March to the first walkable surface, including slopes and stairs.
    for(let s=.1;s<=49;s+=.16){
      ray.ray.at(s,spot);
      if(spot.y<=floor(spot.x,spot.z)+.083){t=s;break;}
    }
    const current=nearby();
    for(const d of doors){
      const dot=a.x*d.u+a.z*d.v;
      if(abs(dot)<.001)continue;
      if(d.lobby){
        if(dot>0&&d.lobby!==current?.lobby||d.depth(p)<3.5-d.length)continue;
      }else if(dot>0&&d!==current||d.depth(p)<(d.gallery?d.gallery.rail-d.offset:-3.45))continue;
      const k=(3.5-d.depth(o))/dot;
      if(k<0||k>Math.min(t+.18,46))continue;
      ray.ray.at(k,spot);
      if(spot.y<d.y-.13||spot.y>d.y+5.55||abs(d.side(spot))>(d.tent?.width??d.gallery?.width??3.98))continue;
      // Do not mistake the front wall behind the cat for the door ahead.
      if(d.parlour&&abs(d.side(spot))>1.48)continue;
      if(d.lobby&&(abs(d.side(spot))>1.62||spot.y>d.y+4.08))continue;
      if(dot<0&&d.depth(p)<3.65)continue;
      door=d;t=k;
    }
    if(door){through(door);return;}
    stop();
    if(!Number.isFinite(t))return;
    ray.ray.at(t,spot);
    if(current&&current.depth(p)<3.65&&current.depth(spot)>3.5)exit(current);
    if(hypot(spot.x-p.x,spot.z-p.z)>.16)queue.push({x:spot.x,z:spot.z});
    if(queue.length)show();
  }
  // Return a steering command. Only the cat's normal collision solver
  // can advance the paws. Cancel a blocked route rather than pushing.
  function next(){
    if(stuck>.38)stop();
    while(queue.length){
      const dx=queue[0].x-p.x,dz=queue[0].z-p.z;
      const distance=hypot(dx,dz);
      if(distance>(queue.length===1 ? .012 : .064))return {heading:atan2(dx,-dz),distance};
      queue.shift();
    }
    if(marker.visible)stop();
    return null;
  }
  return {pick,stop,nearby,through,next,
    follow(points,mark=true){
      stop();
      for(const [x,z] of points)queue.push({x,z});
      if(mark)show();
    },
    progress(dt,blocked){stuck=blocked?stuck+dt:0;},
    get active(){return queue.length>0;}
  };
}
