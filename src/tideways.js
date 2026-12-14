import * as T from '../vendor/three.module.min.js';
import {hatch} from './passage.js?v=36.2';
// The whole idol rides on the same diagonal ways as its collision hull.
export const trackX=.672,trackZ=-.514;
export const locks=[[-14,17],[14,17],[-14,0],[14,0]];
export const pillars=[-25,25].flatMap(x=>[-10,0,10,20].map(z=>[x,z]));
export const buttons=[[-35,8],[35,8]];
const {min,hypot,abs}=Math;
// Both wings are part of the lake. No change of space, no timed order.
// Contact, the large touch area and the action key operate the same plate.
export function tideways(){
  let lane=-1,mask=0,reveal=0,hint='',near=-1,hold=0;
  const age=[0,0],world=new T.Vector3(),ray=new T.Raycaster();
  function press(i){
    if(i<0||mask&(1<<i))return false;
    mask|=1<<i;near=-1;hold=2.5;return true;
  }
  function update(dt,p){
    if(mask===3)reveal=min(4.5,reveal+dt);
    for(let i=0;i<2;i++)if(mask&(1<<i))age[i]+=dt;
    hint='';near=lane=-1;hold=Math.max(0,hold-dt);
    if(!p)return;
    const x=p.x-hatch.x,y=p.y-hatch.y,z=p.z-hatch.z;
    // At ordinary lake depth the submerged arch is well below the camera.
    // Offer a ride to the courtyard, then let the visitor choose a wing.
    if((y>=16||abs(x)>41||z>64)&&y<50&&x> -50&&x<91&&z> -22&&z<81)lane=3;
    if(y>34||y<3||z< -22||z>64||abs(x)>49)return;
    if(y<16&&abs(x)<=41)lane=mask===3?reveal>=4.5?2:-1:mask===1?1:mask===2?0:Number(x>7);
    if(mask===3){
      hint=reveal<4.5?'The well is opening':y>11.72?'Dive to the light below Poseidon':'Swim into the glowing well';
      return;
    }
    for(const [i,[u,v]] of buttons.entries()){
      if(mask&1<<i)continue;
      const d=hypot(x-u,z-v);
      if(d<20&&y<16)near=i;
      if(d<6.44&&y<16)press(i);
    }
    if(mask===3){lane=-1;hint='The well is opening';return;}
    if(lane===3)return;
    if(lane>=0&&mask)lane=mask===1?1:0;
    hint=near>=0?'Pass over the button or tap it':
      hold?'Two crystals lit  ·  1 / 2':
      mask===1?'Gold arch on the right  ·  1 / 2':
      mask===2?'Green arch on the left  ·  1 / 2':'Two buttons open the base  ·  0 / 2';
  }
  return {
    update,press,
    tap(camera,x,y,p){
      if(!camera||near<0)return false;
      const [u,v]=buttons[near];
      ray.setFromCamera({x,y},camera);
      world.set(hatch.x+u,hatch.y+5,hatch.z+v);
      return ray.ray.distanceToPoint(world)<5.83&&press(near);
    },
    get lane(){return lane;},
    get action(){return near<0?null:'Press button';},act(){return press(near);},
    hit:i=>!!(mask&1<<(i%2)),age:i=>age[i],get hint(){return hint;},
    get open(){return reveal>=4.5;},get mask(){return mask;},
    get pressing(){return mask===3&&reveal<4.5;},get reveal(){return reveal;},
    get slide(){return T.MathUtils.smootherstep(reveal,.82,3.76)*15;},
    leave(){if(mask===3)reveal=4.5;near=lane=-1;hint='';},
    previewHall(){mask=3;age.fill(4);reveal=4.5;}
  };
}
// The optional current uses the same two real, column-free crossings as
// a pilot. Sample the park collider once, when a crossing is requested.
// Reaching the pressure plate still requires physical contact with it.
export function crossing(p,goal,blocked){
  const point=([x,z,y=8.2])=>new T.Vector3(hatch.x+x,hatch.y+y,hatch.z+z);
  const end=point(goal===3?[0,57,10]:goal===2?[0,0]:buttons[goal]);
  const u=p.x-hatch.x,s=Math.sign(u)||1;
  const v0=p.z-hatch.z;
  const routes=goal===3?[
    [[u,v0,29],[u,57],[0,62,10]],[[u,59,23],[0,62,11]],[[u,56],[0,62,10]],
    [[u,v0,16],[u,55],[0,62,10]],[[0,52,23],[0,62,10]],[[65,45,25],[54,54,12],[0,62,10]],
    [[0,55,10]],[[u,60,29],[0,62,10]]
  ]:goal===2?[[[0,6]],[[0,27],[0,10]],[[u,5.6],[0,5.6]],[[35*s,5.6],[0,5.6]],[[u,30],[0,30]],[[35*s,30],[0,30]]]:
    [[[end.x-hatch.x,29]],[[p.x-hatch.x,5.6],[end.x-hatch.x,5.6]],
     [[p.x-hatch.x,30],[end.x-hatch.x,30]],[[0,29],[end.x-hatch.x,29]],
     [[0,6],[end.x-hatch.x,6]],
     [[u,5.6],[s*19,5.6],[0,11],[-s*19,5.6],[end.x-hatch.x,5.6]],
     [[u,5.6],[s*19,5.6],[0,11],[-s*19,5.6]],
     [[0,11],[goal===0?-19:19,5.6]],
     [[s*35,30],[end.x-hatch.x,30]]];
  const v=new T.Vector3();
  function clear(a,b){
    const n=Math.ceil(a.distanceTo(b)/.55);
    for(let j=1;j<=n;j++){
      v.lerpVectors(a,b,j/n);
      if(blocked(v.x,v.y+.91,v.z,1.46,true))return false;
    }
    return true;
  }
  // Only the open forecourt and the spaces between the columns are lanes.
  const options=routes.map(r=>[p,...r.map(point),end]);
  if(goal!==3&&(Math.abs(p.x-end.x)<7||goal===2||p.z<hatch.z+14))options.push([p,end]);
  const distance=route=>route.slice(1).reduce((d,q,j)=>d+q.distanceTo(route[j]),0);
  const path=options.sort((a,b)=>distance(a)-distance(b)).find(r=>r.slice(1).every((q,j)=>clear(r[j],q)));
  if(path)return path.slice(1);
  // Search the safe gaps if the direct course would cut a corner.
  const waypoints=goal===3?[[0,62,10],[0,42,20],[u,58,18],[59,47,19],[u,v0,27],[51,32,28]]:
    [-35,-19,0,19,35].flatMap(x=>[[x,5.6],[x,29],[x,11.5],[x,-5]]);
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
