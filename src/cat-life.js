import {MathUtils} from '../vendor/three.module.min.js';

const {smoothstep:s,damp,lerp}=MathUtils;
const {abs,sin,cos,max,min}=Math;

// Look over the lip, not down every slope. Compare a short pair of samples
// along each ray so a long grade, a step and a real drop read differently.
// The outer island boundary has no ground mesh beyond it.
export function catLedge(floor,beyond,blocked){
  const lip={side:0,amount:0};
  let due=0,side=0,found=false,dir=0;
  function reset(){due=side=dir=lip.side=lip.amount=0;found=false;}
  function sample(p,yaw,angle){
    const dx=sin(yaw+angle),dz=-cos(yaw+angle);
    const x=p.x+1.14*dx,z=p.z+1.14*dz;
    const far=beyond(x,z,0);
    if(!far){
      const low=floor(x,z);
      if(p.y-low<.83)return false;
      const mid=floor(p.x+.61*dx,p.z+.61*dz);
      if(max(p.y-mid,mid-low)<.73)return false;
    }
    // Ignore the other side of a wall. The player's own height, not
    // the distant floor, is the reference for the sightline.
    if(blocked?.(p.x+.54*dx,p.y+.61,p.z+.54*dz,.12,false,true)||
       blocked?.(p.x+.92*dx,p.y+.46,p.z+.92*dz,.12,false,true))return false;
    side=-angle;
    return true;
  }
  function update(dt,p,yaw,enabled){
    if(!enabled){reset();return lip;}
    due-=dt;
    if(due<=0||abs(sin((yaw-dir)*.5))>.2){
      dir=yaw;due=.139;
      found=sample(p,yaw,0)||sample(p,yaw,.78)||sample(p,yaw,-.78);
    }
    lip.amount=damp(lip.amount,found?1:0,found?7:10,dt);
    if(!found&&lip.amount<.001)lip.amount=0;
    lip.side=damp(lip.side,side,8,dt);
    return lip;
  }
  return {update,reset};
}

// Small reactions are invitations, not a queue. Never hold a movement
// input. Each encounter makes a single draw, independent of frame rate.
const times={paw:2.15,flank:2.30,scratch:2.35};
export function catHabits(random=Math.random){
  const pose={kind:null,t:0,weight:0,sniff:0,tail:0,flick:0};
  let still,sat,next,rest,invitation,delay,road,shop,scent,near,away,breath,fade,interest,wave;
  function reset(){
    still=sat=rest=invitation=road=shop=delay=away=fade=interest=wave=0;
    next=0;near=null;scent=breath=0;
    pose.kind=null;pose.sniff=pose.t=pose.weight=pose.tail=pose.flick=0;
  }
  function afterEvent(){
    if(rest>0||invitation>0)return;
    // Even if the cat keeps walking, the moment passes.
    invitation=7.5;delay=.65+random()*.95;
    if(random()>.68)delay=Infinity;
  }
  function begin(kind){
    pose.kind=kind;pose.t=0;pose.weight=1;
    fade=0;invitation=0;rest=8+random()*5;
  }
  function update(dt,q){
    const {calm,seated,allowed,onRoad,inShop,edge,glance,boots,trot}=q;
    rest=max(0,rest-dt);
    invitation=max(0,invitation-dt);delay-=dt;
    if(inShop){shop+=dt;invitation=0;}
    else if(shop){if(shop>.45)afterEvent();shop=0;}
    if(onRoad){road+=dt;invitation=0;}
    else if(road){if(road>.23)afterEvent();road=0;}
    const clear=allowed&&!onRoad&&!edge;
    const animal=clear&&glance.animal;
    const close=animal&&glance.distance<2.04+.4*trot&&abs(glance.height)<1.12&&abs(glance.yaw)<.98;
    if(close){
      if(near!==animal&&scent<=0&&seated<.05&&!pose.kind){
        near=animal;
        if(random()<.73){breath=.92;scent=4.6;}
      }
      away=0;
    }else if((away+=dt)>1.9)near=null;
    scent-=dt;breath-=dt;
    if(!close||near!==animal||seated>.04||pose.kind)breath=0;
    const sniff=breath>0?s(.92-breath,0,.24)*s(breath,0,.24)*(.76+.24*cos(17*breath)):0;
    pose.sniff=damp(pose.sniff,sniff,breath>0?26:17,dt);
    if(pose.sniff<.001||!allowed)pose.sniff=0;
    // A newly noticed face gets the first beat, an old gaze can relax.
    const fresh=glance.food||animal&&glance.age<2.1;
    const free=calm&&clear&&!inShop&&pose.sniff===0&&!fresh;
    still=calm?still+dt:0;
    if(free&&seated===1){
      if(!sat)next=4.4+random()*5;
      sat+=dt;
    }else sat=0;
    if(pose.kind){
      const sitting=pose.kind==='scratch';
      if(!free||(sitting?seated<1:seated>0)||fade){
        fade+=dt;
        pose.weight=1-s(fade,0,.14);
        if(!allowed||pose.weight===0){pose.weight=0;pose.kind=null;}
      }else{
        pose.t=min(1,pose.t+dt/times[pose.kind]);
        if(pose.t>=1){pose.kind=null;pose.weight=0;}
      }
    }else if(free&&rest<=0){
      if(sat&&sat>=next&&q.canScratch!==false){
        begin('scratch');next=sat+19+random()*18;
      }else if(invitation>0&&delay<=0&&still>.52&&still<2.49&&!seated){
        begin(boots||random()<.32?'flank':'paw');
      }
    }
    // The tip makes one double beat at acquisition, then settles. A tail
    // held in greeting is quieter than a tail balancing a tight turn.
    const t=animal?glance.age:0;
    const flick=animal&&t<1.35?sin(t*10)*sin(Math.PI*t/1.35)**2:0;
    interest=damp(interest,animal?1:0,4.6,dt);
    wave=damp(wave,flick,14,dt);
    pose.tail=interest;pose.flick=wave;
    return pose;
  }
  reset();
  return {reset,afterEvent,update};
}

// A lower destination, not distance fallen from the apex of an ordinary
// jump, earns the long reach. Use the same support as the collision solver.
export function catDrop(){
  let start=null,load=0,elapsed=0;
  const pose={reach:0,land:0,rear:0};
  function reset(){start=null;load=elapsed=pose.reach=pose.land=pose.rear=0;}
  function step(dt,y,base,falling,rise,departure=y){
    if(!falling){start=null;return;}
    if(start===null){start=departure;load=0;}
    const lower=s(start-base,.34,1.28);
    pose.reach=damp(pose.reach,lower*s(-rise,.2,4.9),17,dt);
    if(y<=base&&rise<=0){
      load=lower;elapsed=0;start=null;pose.reach=0;
    }
  }
  function settle(dt,air){
    if(!air)pose.reach=0;
    pose.land=load*(1-s(elapsed,.032,.23));
    pose.rear=load*(1-s(elapsed,0,.121));
    elapsed+=dt;
    return pose;
  }
  return {step,settle,reset};
}

export function balanceTail(cat,mood,drop,lip,seated,low,clock){
  if(cat.bobtail)return;
  const t=cat.tail.rotation;
  const free=(1-seated)*(1-low);
  const greet=mood.tail*free,peek=lip.amount*free;
  t.x+=.159*greet-.31*peek-.98*drop.reach-.46*drop.land;
  t.z=lerp(t.z,.123+.068*sin(clock*2.2),greet*.89);
  t.z+=.21*mood.flick*free;
  // Rotate around the long axis so a resting tail stays on its side.
  t.y+=.47*mood.flick+.21*peek*sin(clock*3.1);
}
