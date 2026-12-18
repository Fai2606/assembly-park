import {MathUtils} from '../vendor/three.module.min.js';
import {menu,parterres,solid,surface,edge} from './decks.js?v=45';

const {clamp,smoothstep:ease}=MathUtils;
const {abs,hypot,sin,cos}=Math;
const pulse=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));

// In both rooms X increases into the wing and Z runs along the aisle.
// Pick once, after the feet settle. Never retarget the other side mid-sniff.
function scent(level,x,z,yaw){
  const fx=-cos(yaw),fz=sin(yaw),low=level===2;
  // Probe the ends of both pairs of paws once, after stopping. The centre
  // of the aisle can be level while one paw is already on a raised edging.
  const h=surface(-edge-x,z,level);
  for(const a of [-.83,.91])for(const b of [-.36,.36]){
    if(abs(surface(-edge-x-a*fx+b*fz,z+a*fz+b*fx,level)-h)>.01)return null;
  }
  let best=Infinity,angle=null;
  for(const q of low?parterres:menu){
    // The leading edge of the flower bed, or the dish under its glass bell.
    const dx=low?clamp(x+2.4*fx,q.x-q.w/2+.18,q.x+q.w/2-.18)-x:19+q.caseX-x;
    const dz=low?clamp(z+2.4*fz,q.z-q.d/2+.18,q.z+q.d/2-.18)-z:-8+q.caseZ-z;
    const range=hypot(dx,dz),along=fx*dx+fz*dz,across=fx*dz-fz*dx;
    if(range>(low?3.8:8.4)||along<(low?1.35:2.2)||along<range*.59)continue;
    const score=range+abs(across)*.53;
    if(score>=best)continue;
    if(!low&&hypot(x-q.x,z-q.z)>5.2)continue;
    // Give the nose room and reject cases behind the drum and gardeners.
    let clear=true;
    for(let d=.65;d<range-(low?0:.93);d+=.34){
      if(solid(-edge-x-d*dx/range,z+d*dz/range,level,.22,1.29)){
        clear=false;break;
      }
    }
    if(clear){
      best=score;
      angle=clamp(Math.atan2(across,along)*.97,-.49,.49);
    }
  }
  return angle;
}

export function scentPause(){
  const pose={ears:0,yaw:0,reach:0,pitch:0,load:0,lean:0};
  let rest=0,age=0,delay=0,last=0,px=0,pz=0,angle=0,low=false,release=0;
  function reset(){
    age=rest=release=0;
    pose.ears=pose.yaw=pose.reach=pose.pitch=pose.load=pose.lean=0;
  }
  function update(dt,level,x,z,yaw,safe,still){
    delay=Math.max(0,delay-dt);
    if(last&&(level!==last||hypot(x-px,z-pz)>5.6))last=0;
    if(!safe){reset();return pose;}
    if(!still){rest=0;if(age&&!release)release=.145;}
    if(release){
      const k=Math.max(0,1-dt/release);
      for(const key in pose)pose[key]*=k;
      release=Math.max(0,release-dt);
      if(!release)reset();
      return pose;
    }
    if(!age){
      if(!still||delay||last||rest<0)return pose;
      rest+=dt;
      if(rest<.46)return pose;
      angle=scent(level,x,z,yaw);
      if(angle==null){rest=-1;return pose;}
      last=level;px=x;pz=z;low=level===2;delay=12;
      age=Math.max(.00001,rest-.46);
    }else age+=dt;
    const t=age;
    // Square the ears, stretch and stop. A shorter second intake at the
    // kitchen. The weight comes off the forepaws last.
    pose.ears=pulse(t,0,.19,.86,1.44);
    pose.yaw=angle*pulse(t,.08,.58,1.17,1.91);
    pose.lean=angle*pulse(t,.14,.71,1.21,2.03);
    pose.reach=pulse(t,.09,.5,1.23,1.87);
    const sample=pulse(t,.39,.68,.83,1.06);
    if(low){
      pose.pitch=.315*pulse(t,.19,.78,.99,1.69)-.09*pulse(t,1.27,1.52,1.58,1.97);
      pose.load=.063*pulse(t,.18,.86,1.03,1.91);
    }else{
      pose.pitch=-.218*pulse(t,.28,.72,1.24,1.86)-.095*sample-.119*pulse(t,.97,1.15,1.27,1.52);
      pose.load=.028*pulse(t,.05,.27,.3,.57)-.064*pulse(t,.31,.84,1.31,2.02);
    }
    if(t>=2.04)reset();
    return pose;
  }
  return {reset,update,arrive(){reset();delay=last=0;}};
}

// Only the six high balancing acts on the coastal road. Require opposite
// travel, an adjacent lane and an actual approach, not a static landmark.
export function paradeWatch(floats){
  const acts=floats.filter(f=>f.userData.paradeOrder!=null);
  let focus=null,scan=0,wait=0,age=0,side=0,prevX=0,prevZ=0,weight=0;
  let latched=false,x=0,z=0;
  function reset(){
    focus=null;weight=age=scan=0;
    wait=0;latched=false;
  }
  function update(dt,p,yaw,free,rolling=false){
    if(!dt)return 0;
    wait=Math.max(0,wait-dt);
    if(latched&&hypot(p.x-x,p.z-z)>12)latched=false;
    if(!free){
      focus=null;scan=.16;
      weight=Math.max(0,weight-dt*8);
      return side*weight;
    }
    const s=sin(yaw),c=cos(yaw);
    if(!focus){
      if(weight){weight=Math.max(0,weight-dt*6);return side*weight;}
      if(wait||latched||(scan-=dt)>0)return 0;
      scan=.16;
      for(const actor of acts){
        const q=actor.position,dx=q.x-p.x,dz=q.z-p.z;
        const ahead=s*dx-c*dz,across=-c*dx-s*dz;
        if(!actor.visible||ahead<(rolling?13:8)||ahead>(rolling?27:21)||abs(q.y-p.y)>1.15||
           abs(across)<1.8||abs(across)>7.8||cos(yaw+actor.rotation.y)>-.8)continue;
        focus=actor;side=Math.sign(across)*(rolling ? .68 : 1);
        prevX=q.x;prevZ=q.z;age=0;
        break;
      }
      return 0;
    }
    const q=focus.position,ahead=s*(q.x-p.x)-c*(q.z-p.z);
    const approach=c*(q.z-prevZ)-s*(q.x-prevX);
    const across=side*(-c*(q.x-p.x)-s*(q.z-p.z));
    const end=rolling?5.5:2.8;
    if(!focus.visible||ahead<end||approach<=0||across<1||abs(q.y-p.y)>1.4||age>1.58){
      focus=null;
      weight=Math.max(0,weight-dt*5);
    }else{
      if(!age){x=p.x;z=p.z;latched=true;wait=16;}
      prevX=q.x;prevZ=q.z;age+=dt;
      weight=pulse(age,0,rolling ? .32 : .46,.98,1.58)*ease(ahead,end,end+(rolling?7:4.8));
    }
    return side*weight;
  }
  return {update,reset};
}
