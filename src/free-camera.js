import {Vector3,MathUtils} from '../vendor/three.module.min.js';

const {sin,cos,abs,atan2,hypot,min,max,tan,exp}=Math,{clamp,smoothstep,lerp}=MathUtils;
const wrap=a=>atan2(sin(a),cos(a));
const axis=()=>({value:0,speed:0});
function start(a,value){
  a.value=value;a.speed=0;
}
// Exact critically damped step for a stationary destination. Keep momentum
// across changes of destination, including a reversal before reaching it.
function approach(a,to,dt,rate,limit){
  const x=a.value-to,b=a.speed+rate*x,k=exp(-rate*dt);
  a.value+=clamp((x+b*dt)*k-x,-limit*dt,limit*dt);
  a.speed=clamp((a.speed-rate*b*dt)*k,-limit,limit);
  return a.value;
}

// The walking controller supplies the free orbit, with its own heading
// and trailing displacement already applied. The lens alone owns the
// displacement around that orbit. It never changes an input or a heading.
const sideSteps=[.22,-.22,.43,-.43],corners=[.78,-.78,1.13,-1.13,1.43,-1.43];
const parked={enabled:false,reset(){},pan(){}};
export function freeCamera(bear=false){
  // Keep the R89 comparison available to the camera test only by opt-in.
  // Normal play follows the player's bearing, including during wheel zoom.
  const enabled=new URLSearchParams(globalThis.location?.search).get('camera')==='r89';
  if(!enabled)return parked;
  const chest=bear?1.06:.54,hub=bear?1.19:.79,comfort=bear?3.32:2.35;
  const near=bear?1.74:1.02;
  const radial=axis(),orbit=axis(),height=axis(),pitch=axis();
  const last=new Vector3(),previous=new Vector3(),face=new Vector3(),point=new Vector3();
  const trial=new Vector3(),next=new Vector3(),safe=new Vector3(),anchor=new Vector3();
  let ready=false,manual=0,elapsed=0,lost=0,clear=0,hold=0;
  let offset=0,rise=0,cut=0,bearing=0,interruption=0,space=1;
  function reset(){
    ready=false;manual=elapsed=lost=clear=hold=offset=rise=cut=interruption=0;
  }
  function pan(){manual=.42;}
  function update(dt,camera,{p,x,z,y,aim,look=0,tilt,head,blocked,floor,resume=false,extra=0}){
    const q=camera.position,full=max(.1,hypot(x,z)),base=atan2(-x,z);
    const pivot=p.y+hub,relaxed=1-smoothstep(abs(tilt),.24,.65);
    const half=tan(camera.fov*Math.PI/360);
    if(ready&&previous.distanceToSquared(p)>9)reset();
    const first=!ready,initial=first&&!(resume&&q.distanceToSquared(p)<100&&!blocked(q.x,q.y,q.z));
    if(first){
      previous.copy(p);last.copy(q);anchor.set(p.x,pivot,p.z);bearing=base;
      if(!initial){
        bearing=atan2(p.x-q.x,q.z-p.z);
        start(orbit,wrap(bearing-base));start(radial,hypot(q.x-p.x,q.z-p.z));
        start(height,q.y);
        camera.getWorldDirection(point);start(pitch,Math.asin(clamp(point.y,-1,1)));
      }
    }
    const slope=(y-pivot)/full,bias=aim-atan2(p.y+chest-y,full);
    // Shorten and lower together. A short arm must never turn a ceiling or
    // the back of the player's head into an automatic overhead shot.
    function eye(a,d,lift,out){
      const u=p.x-sin(a)*d,v=p.z+cos(a)*d;
      let h=pivot+(slope+lift)*d;
      h=max(h,lerp(near,hub,smoothstep(d,0,comfort))+p.y);
      h=lerp(h,min(h,p.y+chest+.76*d+.16),relaxed);
      out.set(u,max(h,floor?.(u,v)??-Infinity),v);
    }
    function reach(a,d,lift,dx=0,dz=0){
      eye(a,d,lift,trial);
      const u=(trial.x-p.x)/d,v=(trial.z-p.z)/d,h=(trial.y-pivot)/d;
      for(let t=.32;t<d+.24;t+=.24){
        const s=min(d,t);
        if(blocked(p.x+dx+u*s,pivot+h*s,p.z+dz+v*s))return max(.18,s-.32);
      }
      return d;
    }
    // Sample only the head and two torso points. Ignore the extremities
    // and the last fraction of the ray at the actor's own contact patch.
    function obscured(x,y,z){
      const u=trial.x-x,v=trial.z-z,h=trial.y-y;
      const n=Math.ceil(hypot(u,v,h)/.33);
      for(let i=1;i<n;i++)if(blocked(x+u*i/n,y+h*i/n,z+v*i/n))return true;
      return false;
    }
    // Small planes in the near frustum account for a broad foreground
    // wall even when none of the central sight lines touches it.
    function loss(a,d){
      const u=sin(a),v=cos(a),e=atan2(p.y+chest-trial.y,d)+bias*smoothstep(d,.44,comfort);
      const c=cos(e),s=sin(e);
      let cover=0;
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
        const across=i*.61*half*camera.aspect,up=j*.59*half;
        const x=u*(c-s*up)+v*across,z=-v*(c-s*up)+u*across,y=s+c*up;
        for(let t=.43;t<min(1.62,d*.81);t+=.46){
          if(trial.y+y*t<p.y+.17)continue;
          if(blocked(trial.x+x*t,trial.y+y*t,trial.z+z*t)){
            cover+=t<1?1:.88;break;
          }
        }
      }
      const dx=face.x-p.x,dz=face.z-p.z;
      const hidden=obscured(face.x,face.y,face.z)||
        obscured(p.x+.41*dx,p.y+chest,p.z+.41*dz)&&obscured(p.x-.54*dx,p.y+chest*.92,p.z-.54*dz);
      return (hidden?3:0)+max(0,cover-1.55)*.72;
    }
    // Recheck the original view, even while avoiding something. Compare
    // alternatives at the places where the eye would actually end up.
    function plan(time){
      head(face);
      const straight=reach(base,full,0);
      const miss=loss(base,full);
      const tight=straight<comfort,hit=blocked(trial.x,trial.y,trial.z);
      if(!hit&&miss<.28&&straight===full){
        lost=0;clear+=time;
        if(clear>.36)offset=rise=cut=0;
        return;
      }
      lost+=time;clear=0;
      if(!first&&((!hit&&!tight&&lost<.145)||hold>0))return;
      let best=Infinity,angle=0,lift=0,inset=0;
      function consider(turn,h=0,shorten=0){
        const a=base+turn;
        const d=reach(a,full*(1-shorten),h);
        if(d<.34)return;
        eye(a,d,h,trial);
        if(blocked(trial.x,trial.y,trial.z))return;
        const price=1.47*(1-d/full)+max(0,1-d/comfort)*3+
          abs(turn)*1.07+h*2.55+(offset*turn<0?.64:0);
        if(price>best+.22)return;
        const score=loss(a,d)+price-(turn===offset&&h===rise&&shorten===cut?.18:0);
        if(score<best){best=score;angle=turn;lift=h;inset=shorten;}
      }
      if((!manual||!offset)&&(offset||rise||cut))consider(offset,rise,cut);
      consider(0);
      if(manual<=0)for(const a of sideSteps)consider(a);
      if(miss&&straight>comfort){
        consider(0,0,.16);
        consider(0,0,.29);
      }
      if(relaxed>.5&&best>.38){
        consider(0,.14);consider(0,.28);
      }
      if(tight&&best>1.35&&(!manual||straight<comfort*.43))
        for(const a of corners)if(abs(a)<1||straight<comfort*.58)consider(a);
      offset=angle;rise=lift;cut=inset;hold=manual?.08:.17;
    }
    manual=max(0,manual-dt);hold=max(0,hold-dt);elapsed+=dt;
    if(first||elapsed>=.078){plan(elapsed);elapsed=0;}
    if(initial)start(orbit,offset);
    let a=base+approach(orbit,offset,dt,offset?9:5,offset?1.62:1.06);
    if(!initial){
      // The controller already eases normal steering. Track it directly.
      // Keep deliberate dragging responsive, including a low-frame-rate pan.
      const turn=manual?max(.205,4.7*dt):3.42*dt;
      a=bearing+clamp(wrap(a-bearing),-turn,turn);
    }
    // Choose the safe side at the original walking radius. Zoom can then
    // extend that arm, without scoring a new orbit on the far side of a
    // wall. A deliberate cut for foreground clearance keeps its priority.
    const extended=full+extra;
    const limit=reach(a,extended,rise);
    let dest=!cut&&abs(wrap(a-base-offset))<.0001?limit:reach(base+offset,cut?full*(1-cut):extended,rise);
    if(limit<dest&&(!offset||limit>comfort||!first&&abs(wrap(a-base-offset))<.08))
      dest=limit;
    let retract=6.6;
    if(!first&&dt>.0001){
      const dx=p.x-previous.x,dz=p.z-previous.z,turn=wrap(a-bearing);
      if(abs(dx)+abs(dz)+abs(turn)>.001){
        // Reserve room to brake on the approach to a moving corner.
        const k=min(10,.19/dt),future=reach(a+turn*k,extended,rise,dx*k,dz*k);
        dest=min(dest,max(future,limit-1.46));
        // A long arm can still be outside a doorway when the player
        // sidesteps past its jamb. Budget time to pull the extension
        // through first. Never turn the view based on this prediction.
        const lateral=dx*cos(a)+dz*sin(a);
        if(extra>.01&&!manual&&abs(turn)<dt&&abs(lateral)>max(dt,.65*hypot(dx,dz))){
          // Keep the current depth. A diagonal step away from the wall
          // cannot give the lens that extra clearance until it happens.
          const travel=lateral*min(.9,.52+extra*.11)/dt;
          const u=cos(a)*travel,v=sin(a)*travel;
          if(!blocked(p.x+u,pivot,p.z+v)){
            const edge=reach(a,extended,rise,u,v);
            dest=min(dest,max(edge,.54*comfort));
            retract=min(8.8,6.6+.75*extra);
          }
        }
      }
    }
    // In an aisle too narrow to orbit, stop the turn at the wall.
    // Repeated attempts to pan must not pull the lens into the actor.
    const minimum=min(full,bear?1.92:1.12);
    if(initial)start(radial,dest);
    dest=max(dest,min(minimum,radial.value));
    space=dest/extended;
    const before=radial.value,inward=dest<before;
    const d=max(.18,min(minimum,before),approach(radial,dest,dt,inward?13:5,inward?retract:3.4));
    eye(a,d,rise,next);
    if(initial)start(height,next.y);
    next.y=approach(height,next.y,dt,manual?23:14,manual?7:4.8);
    // A clear endpoint alone can strand the camera on the other side of
    // a doorway. Keep a clear route back to the last visible player pivot.
    function visible(to){
      const dx=to.x-p.x,dz=to.z-p.z,dy=to.y-pivot;
      const n=Math.ceil(hypot(dx,dy,dz)/.20);
      for(let i=2;i<n;i++){
        if(blocked(p.x+dx*i/n,pivot+dy*i/n,p.z+dz*i/n))return false;
      }
      return true;
    }
    function sweep(from,to){
      const d=from.distanceTo(to),n=d<1e-5?1:4*Math.ceil(d/.22);
      for(let i=1;i<=n;i++){
        point.lerpVectors(from,to,i/n);
        if(blocked(point.x,point.y,point.z))return false;
      }
      return true;
    }
    let clearPath=initial||sweep(last,next),onSide=visible(next);
    if(!initial&&clearPath&&!onSide&&!manual&&previous.distanceToSquared(p)<1e-7&&
      abs(p.x-anchor.x)+abs(p.z-anchor.z)<.01&&!visible(last)){
      // An animated prop has entered an otherwise still shot. Give a
      // passing silhouette time to clear. Allow the eye to step laterally
      // while preserving its distance, without crossing the prop itself.
      interruption+=dt;
      if(interruption<.145){
        next.copy(last);radial.speed=height.speed=orbit.speed=0;
      }else if(interruption<.72&&(offset||rise)){
        const dx=next.x-p.x,dz=next.z-p.z;
        trial.set(p.x+dx*before/d,next.y,p.z+dz*before/d);
        if(sweep(last,trial)){next.copy(trial);radial.speed=0;}
      }else clearPath=false;
    }else{
      interruption=0;
      clearPath=clearPath&&onSide;
    }
    if(!initial&&!clearPath){
      // Prefer a smaller turn to a sudden dolly. When the player has
      // already rounded a corner, retreat along the last verified arm
      // until both the line of sight and the travelled segment are free.
      const inside=visible(last);
      if(inside)anchor.set(p.x,pivot,p.z);
      const length=last.distanceTo(anchor);
      const speed=inside?4.8:8.8;
      const keep=inside?min(minimum,hypot(last.x-p.x,last.z-p.z)):0;
      const step=min(.95,dt*speed/max(.1,length),1-keep/max(.01,hypot(last.x-anchor.x,last.z-anchor.z)));
      safe.lerpVectors(last,anchor,step);
      if(!sweep(last,safe)){
        // A grazing corner can clip the last small step too. Probe the
        // two tangents in the plane of travel, including rotated rooms.
        const x=safe.x-last.x,z=safe.z-last.z;
        for(const b of [.48,-.48,.98,-.98,1.52,-1.52]){
          safe.x=last.x+x*cos(b)-z*sin(b);
          safe.z=last.z+z*cos(b)+x*sin(b);
          if(sweep(last,safe))break;
          if(b===-1.52)safe.copy(last);
        }
      }
      for(const t of [.67,.36,.12]){
        trial.lerpVectors(safe,next,t);
        if(hypot(trial.x-p.x,trial.z-p.z)<keep-1e-6)continue;
        if(visible(trial)&&sweep(last,trial)){
          safe.copy(trial);break;
        }
      }
      next.copy(safe);onSide=visible(next);
      radial.speed=min(0,radial.speed);
    }
    if(blocked(next.x,next.y,next.z)){
      // A spawn, a moving surface or a scripted shot can begin inside a
      // collider. Reacquire a free point on the player's side of it.
      for(let i=0;i<12;i++){
        eye(a+i*Math.PI/6,i?.82:limit,rise,next);
        if(!blocked(next.x,next.y,next.z))break;
      }
      onSide=visible(next);
    }
    if(onSide)anchor.set(p.x,pivot,p.z);
    q.copy(next);last.copy(q);previous.copy(p);ready=true;
    bearing=atan2(p.x-q.x,q.z-p.z);
    const span=hypot(p.x-q.x,p.z-q.z);
    orbit.value=wrap(bearing-base);height.value=q.y;radial.value=span;
    const focus=atan2(p.y+chest-q.y,span);
    const frame=smoothstep(span,.44,comfort);
    const goal=focus+bias*frame;
    if(initial)start(pitch,goal);
    const elevation=approach(pitch,goal,dt,manual?23:12,manual?3:1.16);
    const border=Math.atan(.85*half),angle=bearing+look*frame;
    const gaze=clamp(elevation,focus-border,focus+border);
    camera.up.set(0,1,0);
    camera.lookAt(q.x+sin(angle)*cos(gaze),q.y+sin(gaze),q.z-cos(angle)*cos(gaze));
    return span;
  }
  return {enabled,reset,pan,update,get space(){return space;}};
}
