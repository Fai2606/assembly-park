import * as T from '../vendor/three.module.min.js';
import {lake} from './track.js?v=13';
import {beachHeight,roadPoint,roadSide,margin,coast,da,outsideDeck} from './land.js?v=43.6';

const {sin,cos,PI}=Math;
const {smoothstep,lerp}=T.MathUtils;
const forward=a=>new T.Vector3(sin(a),0,-cos(a));
export const traveller=v=>v==='cat'||v==='drive'||v==='fly';
export const attraction=v=>v==='onboard'||v==='wheel';

// A requested skin (for a bookmarked view) counts as the first draw.
export function shuffled(count){
  let bag=[],last=-1;
  return (pick=-1)=>{
    if(!bag.length){
      bag=Array.from({length:count},(_,i)=>i);
      for(let i=count-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [bag[i],bag[j]]=[bag[j],bag[i]];
      }
      if(count>1&&bag.at(-1)===last)[bag[0],bag[count-1]]=[bag[count-1],bag[0]];
    }
    const index=bag.indexOf(pick);
    return last=index<0?bag.pop():bag.splice(index,1)[0];
  };
}

// The wet car is still parked below the surface while a ride is playing.
// Only a visit to a ride unlocks a fresh dry start without surfacing.
export function passageRules(){
  let viaRide=false;
  return {
    locked(wet){return wet&&!viaRide;},
    enter(next,wet){
      if(!wet)viaRide=false;
      else if(attraction(next))viaRide=true;
      else if(next==='cat'||next==='fly'){viaRide=false;return true;}
      return false;
    },
    surface(){viaRide=false;}
  };
}

export function atGrade(point,car){
  point.y=beachHeight(point.x,point.z);
  if(car)point.y+=.079*(1-smoothstep(Math.abs(roadSide(point.x,point.z)),4.9,5.65));
  return point;
}

// Reserve the entire swept body, including the bumper or tail behind
// the opening mark and the nose beyond the last frame.
function arrivalLane(start,end,dir,car){
  const reach=car?.96:.45,r=car?1.21:.78;
  const x=start.x-dir.x*reach,z=start.z-dir.z*reach;
  const dx=end.x+dir.x*reach-x,dz=end.z+dir.z*reach-z;
  const size=dx*dx+dz*dz;
  return {
    near(px,pz,margin){
      const u=px-x,v=pz-z,t=Math.max(0,Math.min(1,(u*dx+v*dz)/size));
      return (u-t*dx)**2+(v-t*dz)**2<(r+margin)**2;
    },
    intersects(px,pz,w,d,angle=0){
      // Separating axes of a segment and an expanded, rotated lot.
      const c=cos(angle),s=sin(angle),u=px-x-dx*.5,v=pz-z-dz*.5;
      const a=dx*c-dz*s,b=dx*s+dz*c;
      return Math.abs(u*c-v*s)<=w+r+Math.abs(a)*.5&&
        Math.abs(u*s+v*c)<=d+r+Math.abs(b)*.5&&
        Math.abs(u*dz-v*dx)<=(w+r)*Math.abs(b)+(d+r)*Math.abs(a);
    }
  };
}

// A valid ground hit can be on the strip *outside* the continuous sea rail.
// Test the corners of the largest dry car, including its overhangs. roadSide
// follows the normal of the bridge as well as the curved parts of the road.
// The outer rail runs at +5. Leave room for posts and between-sample travel.
function supportsCar(terrain,x,z,dx,dz){
  for(const along of [-2.05,2.05]){
    const u=x+along*dx,v=z+along*dz;
    let height;
    for(const across of [-1.12,1.12]){
      const px=u+across*dz,pz=v-across*dx;
      const offset=roadSide(px,pz);
      if(offset>4.55||outsideDeck(px,pz,.15)||margin(px,pz,true)<.15)return false;
      // Wheels can pitch on a hill, but cannot follow a steep cross-slope.
      const y=beachHeight(px,pz);
      if(height!==undefined&&Math.abs(y-height)>.38)return false;
      // The inner rail has exits. Probe the actual mesh at the corners so
      // the rounded driving collider cannot clip a post while turning in.
      if(Math.abs(offset+5)<.8&&terrain.blocked?.(px,y+.75,pz,.4,true,null,false))return false;
      height=y;
    }
  }
  return true;
}

// Try ahead first, then a parallel exchange, then both directions along
// the road. The longest search needs to clear the giant's walking circuit.
const laneSteps=[3,0,-3];
for(let d=5;d<=21;d+=2)laneSteps.push(d,-d);

// Project the visitor onto the nearest usable ground. Try both sides of
// the view before widening the search around a building or shoreline.
export function arrivalRoute(terrain,source,bearing,mode,parked,random=false){
  const flying=mode==='fly',car=mode==='drive';
  const normal=new T.Vector3();
  const clear=(q,a)=>{
    const {x,y,z}=q;
    if(flying)return y<130&&!terrain.blocked(x,y,z,2,false,null,false);
    if(!terrain.driveable(x,z,car?1.21:.79))return false;
    if(terrain.blocked(x,y+(car?1.72:.85),z,car?.99:.66,true,null,false))return false;
    if(terrain.wildlife?.catContact?.(x,y+.65,z,car?1.2:.78,normal))return false;
    return !car||!terrain.hitsCar(x,z,a,normal);
  };
  function tryPath(end,a,length){
    const dir=forward(a),q=end.clone();
    if(flying){
      end.y=Math.max(end.y,beachHeight(end.x,end.z)+9);
      end.y=Math.min(102,end.y);
    }else atGrade(end,car);
    const start=end.clone().addScaledVector(dir,-length);
    if(flying)start.y+=9;
    // Leave space to pull away, even for an instant change without a film.
    const exit=car?end.clone().addScaledVector(dir,1.8):end;
    let lane=null;
    if(!flying){
      lane=arrivalLane(start,exit,dir,car);
      if(lane.near(source.x,source.z,car?1.52:.86)||!car&&parked&&lane.near(parked.x,parked.z,2.04))return null;
      if(terrain.addresses?.some(b=>lane.intersects(b.x,b.z,b.w/2,b.d/2,b.angle)))return null;
      if(terrain.arrivalBlocked?.(lane)||terrain.wildlife?.blocksArrival?.(lane))return null;
    }
    const steps=Math.ceil(length/(flying?1.8:.45));
    const extra=car?4:0;
    let prev;
    for(let i=0;i<=steps+extra;i++){
      if(i<extra)q.lerpVectors(exit,end,i/extra);
      else q.lerpVectors(end,start,(i-extra)/steps);
      if(car&&!supportsCar(terrain,q.x,q.z,dir.x,dir.z))return null;
      if(!flying)atGrade(q,car);
      if((!flying&&i&&Math.abs(q.y-prev)>.55)||!clear(q,a))return null;
      prev=q.y;
    }
    start.copy(q);
    return {start,end,angle:a,lane};
  }
  if(!random){
    // Near the perimeter, look along the two traffic lanes before searching
    // across the road. This also recovers a visitor already beyond the rail.
    const offset=car?roadSide(source.x,source.z):null;
    if(car&&offset>=-5.2){
      const base=Math.atan2(source.z-coast.z,source.x-coast.x);
      const preferred=offset>=0?1:-1;
      for(const delta of laneSteps){
        for(const s of [preferred,-preferred]){
          const a=base+s*delta*da;
          const p=new T.Vector3(...roadPoint(a,s*2.18));
          const [x,,z]=roadPoint(a+s*.002,s*2.18);
          const angle=Math.atan2(x-p.x,p.z-z);
          const route=tryPath(p,angle,6)||tryPath(p,angle,3.2);
          if(route)return route;
        }
      }
    }
    const side=Math.random()<.5?1:-1;
    const forwardStep=flying?2.8:car?3.6:2.55;
    for(const reach of [0,3,7,12,19,28,40,56,78,103,136]){
      for(const offset of [0,.68,-.68,1.4,-1.4,2.2,-2.2,PI]){
        for(const s of [side,-side]){
          const angle=bearing+offset;
          const end=source.clone().addScaledVector(forward(angle),forwardStep+reach)
            .addScaledVector(forward(angle+PI/2),s*(car?3.4:2.36));
          if(flying)end.y+=reach?14+reach:8;
          const approach=angle-s*(flying?1.9:1.23);
          const route=tryPath(end,approach,flying?17:car?9:5.65)||
            (!flying&&tryPath(end,approach,car?3.2:2.05));
          if(route)return route;
        }
      }
    }
  }
  // A returned swimmer gets a new stretch of road, not a point on the lake.
  const base=Math.random()*2*PI;
  for(let i=0;i<80;i++){
    const a=(base+2.39996323*i)%(2*PI),p=new T.Vector3(...roadPoint(a,1.8));
    const [x,,z]=roadPoint(a+.002,1.8);
    if(flying)p.y+=20+Math.random()*24;
    const route=tryPath(p,Math.atan2(x-p.x,p.z-z),flying?17:car?8:5);
    if(route)return route;
  }
  if(!terrain.spawn)return null;
  const {x,z,a}=terrain.spawn,end=atGrade(new T.Vector3(x,0,z),car);
  if(flying)end.y+=54;
  return tryPath(end,a,flying?17:1.5);
}

// Keep the cabin below the shoreline shelf, above the bed and out of
// swimmers, pillars, the wreck and the entire opening of the tidal shaft.
function openWater(terrain,q){
  if(margin(q.x,q.z,false)>-9||margin(q.x,q.z,true)>-11&&q.y>-16.1)return false;
  return !terrain.blocked(q.x,q.y+.97,q.z,1.56,true);
}
export function submarineRoute(terrain,source,bearing){
  const hand=Math.random()<.5?1:-1;
  for(const reach of [0,3,7,12,18,27,39]){
    for(const offset of [0,.71,-.71,1.43,-1.43,2.18,-2.18,PI]){
      for(const sign of [hand,-hand]){
        const a=bearing+offset,angle=a-sign*1.24,dir=forward(angle);
        const end=source.clone().addScaledVector(forward(a),4.4+reach)
          .addScaledVector(forward(a+PI/2),sign*4.09);
        const top=margin(end.x,end.z,true)>-11?-16.2:lake.level-2.86;
        for(const lift of [0,3.8,-3.8,9,-10,19]){
          end.y=T.MathUtils.clamp(source.y+lift,lake.floor+6.3,top);
          const q=end.clone();
          let length=-1;
          for(let d=-1.25;d<=10.25;d+=.25){
            q.copy(end).addScaledVector(dir,-d);
            if(!openWater(terrain,q))break;
            length=d-1.25;
          }
          if(length<2.5)continue;
          const start=end.clone().addScaledVector(dir,-length);
          const lane=arrivalLane(start,end,dir,true);
          if(!lane.near(source.x,source.z,1.7))return {start,end,angle,lane,underwater:true};
        }
      }
    }
  }
  return null;
}

// Use the live chase camera as the precise last frame. Orbit in polar
// coordinates so the crossing from the side never passes through the actor.
export function approachShot(camera,mode,route,blocked,hold=0){
  const flying=mode==='fly',car=mode==='drive';
  const first=camera.position.clone(),rotation=camera.quaternion.clone();
  const focus=new T.Vector3(),offset=new T.Vector3(),eye=new T.Vector3(),sample=new T.Vector3();
  const finalRotation=new T.Quaternion();
  const duration=flying?2.85:car?2.6:2.45;
  let age=0;
  return (dt,move)=>{
    age+=dt;
    const t=Math.max(0,Math.min(1,(age-hold)/duration));
    const u=flying?t:smoothstep(t,.072,.85);
    sample.lerpVectors(route.start,route.end,u);
    if(flying)sample.y=lerp(route.start.y,route.end.y,1-(1-t)**2);
    else if(!route.underwater)atGrade(sample,car);
    move(sample,t);
    if(t===1)return true;
    focus.copy(sample);focus.y+=flying?.24:car?1.01:.55;
    finalRotation.copy(camera.quaternion);
    const sweep=smoothstep(t,.085,.61),follow=smoothstep(t,.44,1);
    offset.subVectors(first,focus);
    const initial=Math.atan2(offset.x,offset.z);
    const radius=Math.hypot(offset.x,offset.z);
    offset.subVectors(camera.position,focus);
    const behind=Math.atan2(offset.x,offset.z);
    const arc=initial+Math.atan2(sin(behind-initial),cos(behind-initial))*follow;
    const span=lerp(lerp(radius,car?6.7:flying?6.15:3.95,sweep),Math.hypot(offset.x,offset.z),follow);
    const height=lerp(lerp(first.y-focus.y,flying?-2.6:car?1.7:.91,sweep),offset.y,follow);
    eye.set(span*sin(arc),height,span*cos(arc)).add(focus);
    // Retain the opening pan, then guard the dolly with the park's solids.
    if(t>.2&&t<.97){
      const d=eye.distanceTo(focus);
      for(let r=.48;r<d;r+=.34){
        sample.lerpVectors(focus,eye,r/d);
        if(blocked(sample.x,sample.y,sample.z,.24,car,null,false)){
          const guard=smoothstep(t,.2,.38)*(1-smoothstep(t,.85,.97));
          eye.lerp(focus,guard*(1-Math.max(.65,r-.36)/d));break;
        }
      }
    }
    const ground=beachHeight(eye.x,eye.z)+.37;
    if(!route.underwater&&eye.y<ground)eye.y=lerp(eye.y,ground,smoothstep(t,0,.14)*(1-smoothstep(t,.88,1)));
    camera.position.copy(eye);
    camera.lookAt(focus);
    camera.quaternion.slerp(rotation,1-smoothstep(t,0,flying?.28:.33));
    camera.quaternion.slerp(finalRotation,smoothstep(t,.61,1));
    return false;
  };
}

// Drive the outgoing car along a constant-radius arc. Probe the full body
// again as it moves since other traffic can enter the shot after the cut.
export function driveOff(terrain,car,shadow,animate,route,camera,parked){
  const origin=car.position.clone(),start=-car.rotation.y,normal=new T.Vector3();
  const q=origin.clone();
  function sample(d,bend){
    const a=start+bend*d;
    q.x=origin.x+(bend?(cos(start)-cos(a))/bend:d*sin(a));
    q.z=origin.z+(bend?(sin(start)-sin(a))/bend:-d*cos(a));
    if(!route.underwater)atGrade(q,true);
    return a;
  }
  function clear(a){
    if(!route.underwater&&!supportsCar(terrain,q.x,q.z,sin(a),-cos(a)))return false;
    if(route.underwater?!openWater(terrain,q):terrain.hitsCar(q.x,q.z,a,normal))return false;
    if(!route.lane)return true;
    for(const reach of [-.92,.92])if(route.lane.near(q.x+reach*sin(a),q.z-reach*cos(a),1.05))return false;
    return true;
  }
  let limit=0,curve=0,best=0;
  const ahead=forward(route.angle),side=forward(route.angle+PI/2);
  for(const direction of [1,-1]){
    for(const bend of [0,.117,-.117,.23,-.23]){
      let d=0;
      while(d<15&&clear(sample((d+.25)*direction,bend)))d+=.25;
      // Leave braking room. Prefer crossing out of the new composition
      // over driving straight into the distance behind the incoming cat.
      if(d<4)continue;
      const end=(d-1)*direction;
      sample(end,bend);
      q.sub(route.end);
      const lateral=Math.abs(q.dot(side)),depth=Math.max(0,q.dot(ahead)+4);
      const score=d+Math.min(8,lateral-depth*.72)-(direction<0?4:0)-Math.abs(bend);
      if(score>best){best=score;limit=end;curve=bend;}
    }
    if(best>12)break;
  }
  let t=0,d=0;
  return (dt,done)=>{
    if(!car.visible)return;
    t+=dt;
    const room=Math.abs(limit-d);
    const speed=Math.min(limit<0?6:10,Math.sqrt(25*room))*smoothstep(t,0,.5);
    const step=Math.sign(limit)*Math.min(room,dt*speed);
    const a=sample(d+step,curve);
    if(step&&clear(a)){
      d+=step;
      car.position.copy(q);
      const u=.84*sin(a),v=-.84*cos(a);
      const tilt=route.underwater?0:Math.atan2(beachHeight(q.x+u,q.z+v)-beachHeight(q.x-u,q.z-v),1.68);
      car.rotation.set(tilt,-a,0,'YXZ');
      shadow.position.copy(q).y+=.044;shadow.rotation.set(tilt-PI/2,-a,0,'YXZ');
      animate(dt,route.underwater?1:0,curve*2.8,step/dt);
    }else animate(dt,route.underwater?1:0,0,0);
    if(t>.28&&offscreen(car,camera)){
      car.visible=shadow.visible=false;
    }else if(done){
      animate(0,route.underwater?1:0,0,0);
      parked.set(car,shadow);
    }
  };
}

// Keep a blocked car and its shadow solid, even after control returns.
// Only reclaim them once the whole vehicle has left the camera frustum.
const bounds=new T.Sphere(new T.Vector3(),3.15),matrix=new T.Matrix4(),frustum=new T.Frustum();
function offscreen(car,camera){
  camera.updateMatrixWorld();
  frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  bounds.center.copy(car.position).y+=1.06;
  return !frustum.intersectsSphere(bounds);
}
export function retireParked(parked,camera){
  for(const [car,shadow] of parked){
    if(!offscreen(car,camera))continue;
    car.visible=shadow.visible=false;
    parked.delete(car);
  }
}
