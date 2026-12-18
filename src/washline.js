import * as T from '../vendor/three.module.min.js';

// Local coordinates in the west wing. The machinery, cast and rider share
// these stations and the same clock, including the pause on the air ram.
const {PI,sin,cos}=Math,{clamp,lerp,smoothstep}=T.MathUtils;
export const period=3.6,cycle=6*period,lane=6.35,queueX=8.4,ramZ=3.35;
export const pipeIn=10.72,pipeOut=17.36,throwAt=20.34;
export const startZ=2.9,step=4.03,bed=.459;
export const merge=11.85;
const clearance=4.2;
export const approachHeight=x=>lerp(.064,bed,smoothstep(x,queueX,merge));
export const intake=(x,z)=>x>4.7&&x<7.36&&Math.abs(z-lane)<1.24;
// Wait until all four paws are aboard. Drop once the tail clears the
// pipe mouth, while the following passenger is still well back in the bend.
const riseAt=9.42,topAt=9.95,dropAt=pipeIn+.48,homeAt=dropAt+.41;
export const ramHeight=t=>bed+5.14*smoothstep(t,riseAt,topAt)*(1-smoothstep(t,dropAt,homeAt));
const elbows=[
  [29,bed+5.14,ramZ],[29,6.13,-1.66],[27.04,7.36,-5.2],[23.18,8.64,-4.2],
  [21.56,8.1,-.14],[18.03,7.32,1.67],[14.83,6.03,-1.01],
  [15.57,4.72,-4.59],[20.63,3.35,-3.62],[25.37,2.26,-5.74],
  [25.08,.47,-10.88],[20.14,bed,-10.4]
].map(p=>new T.Vector3(...p));
// Round off the tight return bends before measuring length. The inside
// rail needs a positive bend radius even when it turns back on itself.
const path=[];
for(let i=0;i<elbows.length-1;i++)for(let j=0;j<16;j++){
  const a=elbows[i],b=elbows[i+1],t=j/16,q=1-t;
  const prev=elbows[i-1]||a.clone().multiplyScalar(2).sub(b);
  const next=elbows[i+2]||b.clone().multiplyScalar(2).sub(a);
  path.push(a.clone().multiplyScalar((4-6*t*t+3*t**3)/6)
    .addScaledVector(b,(4-6*q*q+3*q**3)/6)
    .addScaledVector(prev,q**3/6).addScaledVector(next,t**3/6));
}
path.push(elbows.at(-1));
// The pipe begins level with the lift. Bend the actual path so that
// deck, runners, hooves and paws all use the same height and tangent.
for(const point of path){
  const distance=point.distanceTo(elbows[0]);
  if(distance>=3.54)break;
  point.y=lerp(elbows[0].y,point.y,smoothstep(distance,1.55,3.54));
}
export const detour=new T.CatmullRomCurve3(path);
detour.arcLengthDivisions=720;
const unit=(t,a,b)=>clamp((t-a)/(b-a),0,1);
const kick=(s,h)=>4*s*(1-s)*h;
const plane=new T.Vector3(),axis=new T.Vector3();
// Forward on a cast animal is +Z. Lift and splash are offsets from its
// support, so a wet passenger can paddle without submerging the track.
export function sampleWash(t,out,player=false,tail=3){
  let x,y=bed,z=lane,a=PI/2,pitch=0,roll=0,stride=0,jump=0,swim=0;
  if(t<1.8){
    const u=unit(t,0,1.8);
    if(player)x=lerp(6.38,merge,u);
    else{
      a=u*PI/2;x=merge-3.45*cos(a);z=startZ+3.45*sin(a);
    }
    y=approachHeight(x);stride=1;
    pitch=-Math.atan((approachHeight(x+.18)-approachHeight(x-.18))*sin(a)/.36);
  }else if(t<7.56){
    x=lerp(merge,26,unit(t,1.8,7.56));
    swim=smoothstep(x,18.5,20.5)*(1-smoothstep(x,23.9,25.83));
    y+=swim*(.594+.084*sin(7*t));
    roll=swim*.057*sin(t*6);
  }else if(t<9.3){
    const s=unit(t,7.56,9.3)*PI/2;
    a+=s;x=26+3*sin(s);z=ramZ+3*cos(s);
  }else if(t<pipeIn){
    a=PI;x=29;z=ramZ;y=ramHeight(t);
    jump=.32*sin(PI*unit(t,riseAt,topAt+.14));
  }else if(t<pipeOut){
    const s=unit(t,pipeIn,pipeOut);
    detour.getPointAt(s,plane);detour.getTangentAt(s,axis);
    x=plane.x;y=plane.y;z=plane.z;
    a=Math.atan2(axis.x,axis.z);pitch=-Math.asin(axis.y);
    roll=.073*sin(5*PI*s);
  }else if(t<throwAt){
    const u=unit(t,pipeOut,throwAt);
    x=lerp(20.14,12.75,u);z=-10.4;a=-PI/2;
    const wind=sin(PI*u);
    roll=wind*.092*sin(t*21);pitch=wind*.077;
  }else{
    const u=unit(t,throwAt,cycle-.08);
    x=lerp(12.75,player?5.06:queueX,u);
    z=lerp(-10.4,player?-10.4:startZ-step*tail,smoothstep(u,0,1));
    jump=kick(u,player?2.91:1.88);
    y=lerp(bed,.046,u)+jump;
    pitch=-.42*sin(2*PI*u);
    a=-PI/2+(player?PI/2*smoothstep(t,cycle-.04,22.76):PI/2*smoothstep(u,.6,1));
  }
  return Object.assign(out,{t,x,y,z,a,pitch,roll,stride,jump,swim});
}

// Nine animals, six inside at once. An unscheduled bear takes the next
// dispatch. The line holds for one beat, then the extra animal at the
// tail walks forward with everybody else. No animal is swapped or hidden.
export function washQueue(){
  const entries=Array.from({length:9},(_,i)=>({id:i,age:i<6?i*period:-1,
    slot:i-6,tail:3,from:startZ-(i-6)*step,z:startZ-(i-6)*step,pose:{}}));
  const waiting=entries.slice(6);
  let clock=0,phase=0,reserved=null;
  function clearOfMerge({age,pose}){
    if(age<0||age>7.56)return true;
    return pose.x>=merge&&Math.hypot(pose.x-merge,pose.z-lane)>=clearance;
  }
  function tick(dt){
    clock+=dt;phase+=dt;
    for(const entry of entries){
      if(entry.age<0)continue;
      const prev=entry.age;
      entry.age+=dt;
      if(prev<throwAt&&entry.age>=throwAt)entry.tail=waiting.length;
      if(entry.age>=cycle-.08){
        // Keep the NPC landing clock across the hand-off to the stationary queue.
        entry.rejoined=clock-(entry.age-(cycle-.08));
        entry.age=-1;entry.slot=waiting.length;
        entry.z=entry.from=startZ-step*entry.slot;
        waiting.push(entry);
      }else sampleWash(entry.age,entry.pose,false,entry.tail);
    }
    if(phase>=period){
      phase-=period;
      if(reserved){
        // The bear takes a whole slot. Never start on an estimate of
        // how far the last animal might have travelled by the next beat.
        if(entries.every(clearOfMerge)){
          reserved.start=clock-phase;
          reserved=null;
        }
      }else{
        const next=waiting.shift();
        next.age=phase;
        sampleWash(phase,next.pose);
        for(const [i,e] of waiting.entries()){e.slot=i;e.from=e.z;}
      }
    }
    for(const e of waiting){
      const f=smoothstep(phase,.28,2.11);
      e.z=lerp(e.from,startZ-e.slot*step,f);
      const walking=e.z!==e.from&&f<1;
      Object.assign(e.pose,{t:-1,settling:clock-(e.rejoined??-cycle),x:queueX,y:.045,z:e.z,a:0,pitch:0,roll:0,
        stride:walking?Math.min(1,f*9,(1-f)*9):0,jump:0,swim:0});
    }
  }
  tick(2.18);
  return {entries,
    advance(dt){
      // Honor every transfer, even if a background tab missed a frame.
      while(dt>0){const h=Math.min(.06,dt);tick(h);dt-=h;}
    },
    insert(){
      const slot=reserved={start:Infinity};
      return ()=>clock-slot.start;
    }
  };
}
