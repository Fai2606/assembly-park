import * as T from '../vendor/three.module.min.js';
import {footSwitch} from './foot-switch.js';
import {hatch} from './passage.js?v=45';

// Positions are in lake coordinates. The second switch rides with the elephant.
export const heads={x:-16,z:24},saucer={x:99,z:-35},shell={x:128,z:64};
export const bore={y:8.5,r:5.84,aspect:.906,roll:-.117,back:8.46,front:14.22};
export const sitesClear=(x,z)=>!(Math.abs(x-hatch.x)<58&&Math.abs(z-hatch.z)<39)
  &&[heads,saucer,shell].every(s=>Math.hypot(x-s.x,z-s.z)>28);
const {min,hypot}=Math,{smootherstep}=T.MathUtils;
export function tideways(saddle){
  let lane=-1,mask=0,reveal=0,near=-1,framing=0,shoulder=0;
  const age=[0,0,0,0],lids=[1,0,0,0],ray=new T.Raycaster();
  const positions=[heads,null,saucer,shell].map((s,i)=>s?
    new T.Vector3(s.x,hatch.y+[4.25,0,4.58,4.26][i],s.z):new T.Vector3());
  // Crossing the rim, tapping and using the action key all trip the same
  // self-latching mechanism. Only the bottom of the stroke earns a light.
  // Keep it here, outside streamed models, so rebuilding a site is silent.
  const travel=.189,latched={height:-travel,lit:true,impact:0};
  let active=-1,plate=null,stop=0;
  function press(i){
    if(i<0||plate||(mask&1<<i))return false;
    active=i;plate=footSwitch(1,0,0,travel);
    near=lane=-1;return true;
  }
  function disengage(){active=-1;plate=null;stop=0;}
  function update(dt,p){
    if(!p)disengage();
    // The gate runs before vehicle integration. Consume only the part of
    // this frame spent stopped since the previous frame's impact.
    stop=min(dt,plate?.impact??0);
    if(mask===15)reveal=min(4.5,reveal+dt-stop);
    if(saddle)saddle.getWorldPosition(positions[1]);
    near=lane=-1;framing=shoulder=0;
    for(let i=0;i<4;i++){
      if(mask&1<<i)age[i]+=dt;
      if(i===1&&!saddle)continue;
      const q=positions[i],d=p?hypot(p.x-q.x,p.z-q.z):Infinity,h=p?p.y-q.y:Infinity;
      // Ease the chase camera up over the bonnet before reaching a low switch.
      if(p){
        const weight=(1-smootherstep(d,10,34))*(1-smootherstep(Math.abs(h),7,14));
        framing=Math.max(framing,weight*(i===2?.27:1));
        shoulder=Math.max(shoulder,weight*(i===2?.49:.33));
      }
      // Give the lids time to travel before a fast approach. The larger
      // closing radius stops the lid hunting at the edge of the trigger.
      if(i){
        const dist=hypot(d,h);
        if(dist<23)lids[i]=min(1,lids[i]+dt*1.48);
        if(dist>28)lids[i]=Math.max(0,lids[i]-dt*1.16);
      }
      if(plate||(mask&1<<i)||lids[i]<.86||h< -1.3||h>8.5)continue;
      if(i===2&&(Math.abs(p.x-q.x)>5.26||p.z-q.z>8.05||p.z-q.z< -6.4))continue;
      if(d<11.8)near=i;
      if(d<(i===1?4.8:5.15)&&h<6.75)press(i);
    }
    if(plate){
      if(plate.step(dt,0))mask|=1<<active;
      if(plate.lit&&plate.impact<1e-8){active=-1;plate=null;}
    }
    if(!p||near>=0||plate)return;
    const x=p.x-hatch.x,y=p.y-hatch.y,z=p.z-hatch.z;
    if(reveal>=4.5&&y<50&&hypot(x,z)<175)lane=2;
    else if(!mask&&y>31&&y<51&&x> -50&&x<91&&z> -22&&z<81)lane=3;
  }
  return {
    update,
    tap(camera,x,y){
      if(!camera||near<0)return false;
      ray.setFromCamera({x,y},camera);
      return ray.ray.distanceToPoint(positions[near])<4.8&&press(near);
    },
    plate:i=>i===active?plate:(mask&1<<i)?latched:null,
    get impact(){return plate?.impact??0;},
    get stop(){return stop;},
    get shoulder(){return shoulder;},
    get framing(){return framing;},
    get lane(){return lane;},
    get action(){return near<0?null:'Press button';},act(){return press(near);},
    hit:i=>!!(mask&1<<i),age:i=>age[i],lid:i=>smootherstep(lids[i],0,1),
    get open(){return reveal>=4.5;},get mask(){return mask;},
    get pressing(){return mask===15&&reveal<4.5;},get reveal(){return reveal;},
    get slide(){return smootherstep(reveal,.8,3.88)*14;},
    // Surfacing or switching characters dismisses the panel, not the discoveries.
    leave(){disengage();if(mask===15)reveal=4.5;near=lane=-1;framing=shoulder=0;lids.fill(0,1);},
    previewHall(){disengage();mask=15;age.fill(4);reveal=4.5;}
  };
}

// Optional current only serves the forecourt and the uncovered entrance.
// There is no prescribed order or route between the four discoveries.
export function crossing(p,goal,blocked){
  const point=([x,z,y=9])=>new T.Vector3(hatch.x+x,hatch.y+y,hatch.z+z);
  const end=point(goal===3?[0,57,10]:[0,0,8.2]),v=new T.Vector3();
  const u=p.x-hatch.x,z=p.z-hatch.z;
  function clear(a,b){
    const n=Math.ceil(a.distanceTo(b)/.55);
    for(let j=1;j<=n;j++){
      v.lerpVectors(a,b,j/n);
      if(blocked(v.x,v.y+.91,v.z,1.46,true))return false;
    }
    return true;
  }
  const waypoints=[[0,23],[0,38,14],[u,z+20],[u,z,27],[0,52,27],
    [46,43,18],[-63,54,21],[0,28,36],[u,z,38],[u,z+25,24],[65,10,23],[95,48,17]];
  const queue=[[p]],unused=new Set(waypoints.map(point));
  for(const trail of queue){
    const here=trail.at(-1);
    if(clear(here,end))return [...trail.slice(1),end];
    for(const next of unused){
      if(!clear(here,next))continue;
      unused.delete(next);queue.push([...trail,next]);
    }
  }
}
