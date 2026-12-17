// MODE 56. A department, its fitting bay and its lift share one local
// coordinate system. Only the garments stay alive when the shop unloads.
import * as T from '../vendor/three.module.min.js';
import {slideX} from './access.js?v=54';
import {visitGroup} from './rooms.js?v=38';
import {levels,levelAt} from './silver-slide.js?v=56';
import {salon,cabin,callZ} from './salons.js?v=56';

import {names,mirrorX,glassZ,liftX,rackX,rack,padAt,stand,counterFront,liftPad,stockCount,specials,atCabinet,cabinetX,waymark} from './maison.js?v=56';

const {PI,sin,cos,abs,hypot}=Math,{clamp,lerp,smoothstep:ease}=T.MathUtils;
const xOf=p=>p.z-37,zOf=p=>slideX-p.x;
const point=(x,z)=>[slideX-z,37+x];
const path=(p,x,z)=>({path:abs(xOf(p)-x)<.315?[point(x,z)]:[point(xOf(p),-.49),point(x,-.49),point(x,z)]});
const samplePath=(p,k,i)=>path(p,rackX(i,k),padAt(k,i));
const to=(p,x,y,z)=>p.set(slideX-z,y,37+x);
const turn=(from,to,t)=>from+Math.atan2(sin(to-from),cos(to-from))*t;
const slide=(u,k)=>abs(u+10.8)<1||k===2&&abs(u-10.8)<1;
const base=levels[2]-6;
function frame(camera,y,x,h,z,a,b,d,fov){
  camera.fov=fov;camera.updateProjectionMatrix();
  camera.up.set(0,1,0);to(camera.position,x,y+h,z);camera.lookAt(slideX-d,y+b,37+a);
}
// Interpolate from the last gameplay view, using separate yaw and pitch
// so even a pan from the opposite side keeps the shop horizon level.
const angles=new T.Euler(0,0,0,'YXZ');
function takeView(camera){
  return {eye:camera.position.clone(),look:angles.setFromQuaternion(camera.quaternion).clone(),fov:camera.fov};
}
function glide(camera,from,t,clearance=0){
  const q=ease(t,0,1);
  // Pull clear of a counter before crossing the aisle if the player
  // had rotated the chase camera back towards the stock.
  const p=camera.position,a=from.eye;
  p.set(lerp(a.x,p.x,ease(t,0,1-.4*clearance)),lerp(a.y,p.y,q),
    lerp(a.z,p.z,ease(t,.26*clearance,1)));
  const b=angles.setFromQuaternion(camera.quaternion);
  camera.quaternion.setFromEuler(b.set(lerp(from.look.x,b.x,q),turn(from.look.y,b.y,q),0));
  camera.fov=lerp(from.fov,camera.fov,q);
  camera.updateProjectionMatrix();
}
function floorOffset(u,d,k){
  if((abs(u)<5.4||atCabinet(u,k))&&d<.292){
    const i=rack(u,k),r=hypot(u-rackX(i,k),d-padAt(k,i));
    return .022+.105*(1-ease(r,.21,.466));
  }
  if(hypot(u-mirrorX,d+2.149)<1.63)return .032;
  if(abs(d-callZ)<.54&&abs(u-liftX)<1.754){
    const j=Math.round((u-liftX)/1.17)+1;
    return .012+.14*(1-ease(hypot(u-liftPad(j),d-callZ),.289,.514));
  }
  return slide(u,k)&&d>.56?.029:.01;
}
function sync(stock,selected){
  for(const [i,item] of stock.entries())item.g.visible=i!==selected;
}
export function department(parent,chutes,animations){
  const floors=levels.map((y,k)=>visitGroup(parent,'Mode 56 / '+names[k],root=>{
    root.position.y=y-base;
    return salon(root,k);
  },0));
  const car=visitGroup(parent,'Mode lift',cabin,0);
  let job=null,wear=null,shown=-1;
  function show(k){
    const view=floors[k].prepare(true);
    if(shown!==k){
      floors.forEach((floor,i)=>{if(floor.root)floor.root.visible=i===k;});
      shown=k;
      sync(view.stock,wear?.slots[k]?.id);
    }
    return view;
  }
  function reset(p){
    if(p&&job&&!job.fitting){
      const k=abs(p.y-levels[job.k])<abs(p.y-levels[job.j])?job.k:job.j;
      to(p,liftX,levels[k]+.01,-.69);
    }
    for(const [k,r] of floors.entries())if(r.current){
      r.current.mirror(null);r.current.open(0);
      r.current.pads.forEach(g=>g.position.y=.107);
      sync(r.current.stock,wear?.slots[k]?.id);
    }
    if(car.root)car.root.visible=false;
    job=null;
  }
  animations.push((time,dt,v)=>{
    if(shown>=0)floors[shown].current.move?.(time);
    if(job)return;
    const d=(v.x-slideX)**2+(v.z-37)**2+(v.y-levels[1])**2;
    if(d>65*65){
      if(shown>=0)reset();
      for(const r of floors)r.release();
      car.release();shown=-1;return;
    }
    if(d<49*49&&shown<0&&floors[0].prepare(d<20*20))show(0);
  });
  function refresh(p,cat,outfit,walking){
    wear=outfit;
    if(!walking||abs(xOf(p))>16||p.y<levels[0]-.3||zOf(p)>3.12||zOf(p)<-7||p.y>levels[2]+3.27){
      if(shown>=0)floors[shown].current.mirror(walking?cat.root:null);
      return;
    }
    if(job&&!job.fitting)return;
    const k=levelAt(p.y),view=show(k);
    view.mirror(cat.root);
    if(!job&&view.picked!==outfit.slots[k]?.id){
      view.picked=outfit.slots[k]?.id;sync(view.stock,view.picked);
    }
  }

  function pick(ray,p){
    const {origin,direction}=ray.ray,k=levelAt(p.y),y=levels[k];
    const project=(a,h)=>{
      const t=(h-origin[a])/direction[a];
      return t>0&&t<28?ray.ray.at(t,new T.Vector3()):null;
    };
    // Intersect a continuous bank, including a temporarily vacant stand.
    const q=project('y',y+.168);
    if(q){
      const u=xOf(q),d=zOf(q),i=rack(u,k),j=1+Math.round((u-liftX)/1.17);
      if(hypot(u-rackX(i,k),d-padAt(k,i))<.513)return samplePath(p,k,i);
      if(j>=0&&j<3&&j!==k&&hypot(u-liftPad(j),d-callZ)<.558)return path(p,liftPad(j),callZ);
    }
    const board=project('x',slideX+3.067);
    if(board&&abs(xOf(board)-5.916)<.54&&board.y>y+.342&&board.y<y+2.352){
      const j=clamp(Math.round((board.y-y-.891)/.434),0,2);
      return j===k?path(p,liftX,-.695):path(p,liftPad(j),callZ);
    }
    // Angled and receding showcases cannot use one plane for every item.
    // Pick the nearest occupied display volume, even when its sample is worn.
    for(const side of [-1,1]){
      const sign=project('x',slideX+2.576);
      if(sign&&abs(xOf(sign)-side*5.933)<.693&&abs(sign.y-y-2.632)<.175)
        return side<0?chutes[0]:path(p,liftX,-.695);
    }
    for(const bay of specials[k]){
      const mark=waymark(k,bay),hit=project('x',slideX-mark.z);
      if(hit&&abs(xOf(hit)-mark.x)<mark.w/2+.046&&abs(hit.y-y-mark.y)<.176)
        return path(p,bay.side*cabinetX,-.746);
    }
    let nearest=Infinity,index=-1;
    for(let i=0;i<stockCount(k);i++){
      const {x,z}=stand(k,i),sample=project('x',slideX-z);
      if(!sample||abs(xOf(sample)-x)>(i>=9?.391:.59)||sample.y<y+.316||sample.y>y+2.374)continue;
      const dist=sample.distanceToSquared(origin);
      if(dist<nearest){nearest=dist;index=i;}
    }
    if(index>=0)return samplePath(p,k,index);
    const lift=project('x',slideX+3.09);
    if(lift&&abs(xOf(lift)-liftX-1.822)<.59){
      const j=show(k).buttons.findIndex(h=>abs(h+y-lift.y)<.217);
      if(j>=0&&j!==k)return path(p,liftPad(j),callZ);
    }
  }
  function action(p){
    const u=xOf(p),k=levelAt(p.y);
    if(atCabinet(u,k)||u>=-5.62&&u<=5.4){
      const i=rack(u,k);
      return {title:wear?.slots[k]?.id===i?'Return':'Try on',...samplePath(p,k,i)};
    }
    if(u< -9.4||k===2&&abs(u-10.8)<1.003&&zOf(p)>.31)
      return {title:'Slide',chute:chutes[u<0?0:1]};
    if(u< -5.62)return {title:'Browse',...path(p,0,-1.047)};
    let j=clamp(1+Math.round((u-liftX)/1.17),0,2);
    if(j===k)j=(k+1)%3;
    return {title:names[j]+(j>k?' ↑':' ↓'),...path(p,liftPad(j),callZ)};
  }
  function touch(p,yaw,outfit){
    const k=levelAt(p.y),u=xOf(p),d=zOf(p),i=rack(u,k),j=1+Math.round((u-liftX)/1.17);
    const start={k,u,d,yaw,t:0};
    wear=outfit;
    if(hypot(u-rackX(i,k),d-padAt(k,i))<.338){
      const put=wear.slots[k]?.id===i?null:i;
      // The chosen rack fixes the entrance side for both try-on and return.
      job={...start,fitting:true,i,put,entry:rackX(i,k)<mirrorX?-1:1};
      show(k);
    }else if(j>=0&&j<=2&&k!==j&&hypot(u-liftPad(j),d-callZ)<.395){
      job={...start,j};
      show(k);
      floors[j].prepare(true).open(0);
      floors[j].root.visible=false;
      car.prepare(true);car.root.visible=true;
    }
    return !!job;
  }
  function lift(p,camera){
    const {k,j,t,u,d,yaw}=job,first=levels[k],last=levels[j];
    const end=2.22+.55*abs(k-j),entry=ease(t,.49,1.476),exit=ease(t,end+.447,end+1.562);
    const m=ease(t,1.917,end);
    const h=lerp(first,last,m),a=lerp(u,liftX,entry),z=lerp(lerp(d,-5.32,entry),-.69,exit);
    const current=m<.5?k:j;
    const view=show(current);
    view.open(current===k?ease(t,.018,.43)-ease(t,1.442,1.88):ease(t,end,end+.43)-ease(t,end+1.478,end+1.944));
    to(p,a,h+floorOffset(a,z,current)+(entry-exit)*.014,z);
    car.root.position.y=h-base;
    car.current.show(Math.round(lerp(k,j,m)));
    const phone=camera.aspect<.83;
    if(t>1.412&&t<end+.51)
      frame(camera,h,.588+liftX,1.013,-3.915,liftX,.672,-5.437,phone?81:62);
    else frame(camera,h,liftX+.44,1.536,.966,liftX,1.038,-3.598,phone?73:51);
    if(t>=end+1.96){car.root.visible=false;job=null;}
    const entering=turn(yaw,PI/2,ease(t,0,.33));
    return entering+PI*(ease(t,end+.015,end+.464)-ease(t,end+1.493,end+1.924));
  }

  // Leave the shopper on the pedal until the view has settled on the
  // empty mirror. Only then exchange the stock and stage the walk-in.
  function fit(p,camera,cat){
    const {t,k,i,put,entry}=job,y=levels[k],view=show(k),chaseFov=camera.fov;
    view.pads[i].position.y=.107-.076*(ease(t,0,.123)-ease(t,.18,.353));
    if(!job.start){
      job.start=takeView(camera);
      const p0=job.start.eye;
      job.clearance=ease(-zOf(p0),.96,3.42);
      const distance=hypot(xOf(p0)-mirrorX-entry*1.5,zOf(p0)-.202);
      job.arrival=.67+.43*ease(distance,1,13)+.464*ease(distance,14,21)+.19*job.clearance;
    }
    const phone=camera.aspect<.83;
    const atMirror=t-job.arrival;
    // Shoot over the shoulder on the rack side. Keep the real cat and
    // its reflection clear of the frame until the exchange is complete.
    const side=entry*(phone?1.04:1.77);
    // Keep the fixed Park title away from the brass fitting sign on desktop.
    const aim=lerp(1.04,.765,ease(camera.aspect,.68,1.08))-.28*clamp((camera.aspect-2.23)/1.08,0,1);
    const halfHeight=Math.min(.67/camera.aspect,clamp(.339/camera.aspect,.357,.559));
    frame(camera,y,mirrorX+side,1.178,.202,mirrorX+entry*.028,aim,glassZ,2*Math.atan(halfHeight)*180/PI);
    if(atMirror<.11){
      if(atMirror<0)glide(camera,job.start,t/job.arrival,job.clearance);
      return turn(job.yaw,PI/2,ease(t,0,.44));
    }
    if(!job.changed){
      wear.wear(cat,k,put);
      sync(view.stock,put);view.picked=put??undefined;
      job.changed=true;
    }
    const t0=.232,walk=clamp((atMirror-t0)/1.737,0,1);
    // Reflect the walk and turn together, leaving the shop and clothes as built.
    const s=walk<.21?walk*walk/.42:walk>.79?.79-(1-walk)**2/.42:walk-.105;
    const u=mirrorX+entry*3.48*(1-s/.79);
    const z=-1.823-.961*ease(walk,.087,.688)-.252*ease(walk,.624,1);
    to(p,u,y+floorOffset(u,z,k),z);
    const pose=atMirror-t0-1.737;
    const angle=.323*ease(walk,.05,.35)+1.248*ease(walk,.575,.982);
    if(pose>1.95){
      job.mirror??=takeView(camera);
      job.back=clamp((pose-1.95)/.63,0,1);
      // Let the normal chase solver compute its exact destination,
      // including the current aspect ratio and wall clearance.
      camera.fov=chaseFov;
      camera.updateProjectionMatrix();
    }
    const facing=angle-.883*(ease(pose,.212,.671)-ease(pose,1.472,2.009));
    return entry<0?PI-facing:facing;
  }
  return {
    get busy(){return !!job;},
    get inLift(){return job&&!job.fitting;},
    get handingBack(){return !!job?.back;},
    handBack(camera){
      if(job.back<1)glide(camera,job.mirror,job.back);
      else job=null;
    },
    pick,action,touch,reset,refresh,
    step(dt,p,camera,cat){job.t+=dt;return job.fitting?fit(p,camera,cat):lift(p,camera);},
    clear(x,y,z){
      const u=z-37,d=slideX-x,k=levelAt(y);
      if(abs(u)>(atCabinet(u,k)?13.723:13.1)||d<(abs(u)<5.57?counterFront(u,k):-3.61))return false;
      if(abs(u-5.916)<.912&&d< -2.62)return false;
      if(abs(u-liftX)<2.88&&d< -2.872)return false;
      if(abs(u)>11.02&&d< -3.22)return false;
      if(d>1.561&&abs(abs(abs(u)-5.928)-2.34)<.705)return false;
      if(d<1.982)return true;
      return (k===0&&abs(u)<1.986&&d<3.45)||(slide(u,k)&&d<2.543);
    },
    floor(x,y,z){const k=levelAt(y);return levels[k]+floorOffset(z-37,slideX-x,k);},
    ceiling(y){const k=levelAt(y);return levels[k]+(k===2?2.91:3.79);},
    wall(x,y,z,p){
      const u=z-37,d=slideX-x,k=levelAt(p.y);
      const limit=abs(u-5.916)<.697?-2.964:abs(u-liftX)<2.829?-2.947:abs(u)>5.56?-3.542:counterFront(u,k)-.387;
      if(abs(u)>13.728||d<limit)return true;
      if(y>this.ceiling(p.y)-.078||y<levels[k]+.198)return true;
      return d>2.16&&!(k===0&&abs(u)<1.954&&y<levels[0]+2.613)&&!(slide(u,k)&&d<3.372&&y<levels[k]+2.16);
    }
  };
}
