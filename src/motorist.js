import {slideTrip} from './corkscrew.js?v=54';
import * as T from '../vendor/three.module.min.js';
import {followDrag,followLag} from './motion.js?v=32.8';
import {walkingCamera} from './walking-camera.js?v=77';
import {freeCamera} from './free-camera.js';
import {hall,bayZ} from './passage.js?v=45';
import {overhang,gardenEye} from './base-camera.js';
import {turn as slideStart,playTop,playMouth,inner,slide,prismTunnel,switches,bridgeEnd} from './routes.js?v=45';
import {terrace,atTube,sofas,edge,ceiling,storey,bridges,local,place,landingAt,solid,flight,flightAngle,inSpace,cushion,midwayKey,midwayKeys,midwayZ,menu,surface} from './decks.js?v=45';
import {encore,seat} from './encore.js?v=45';
import {pedestrianBear} from './ursus.js?v=54';
import {scentPause} from './bear-attention.js';
import {bearMotion,bearBound} from './bear-motion.js';
import {footSwitch,settle,contactTime} from './treadles.js?v=54';
import {orderAt,meal} from './automat.js?v=54';
import {intake,washQueue} from './washline.js?v=36.2';
import {rinseRide} from './rinse-ride.js?v=45';
import {tubeTrip} from './pneumatic.js?v=54';

const {PI,sin,cos,abs,hypot}=Math,{damp,clamp,lerp,smoothstep}=T.MathUtils;
const delta=(a,b)=>Math.atan2(sin(b-a),cos(b-a));
const launchDistance=3.72;
export function motorist(car,pilot){
  const {root,fur,pose,shadow}=pedestrianBear(),p=root.position;
  const scent=scentPause(),reduce=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  const motion=bearMotion(),bound=bearBound();
  // The contact patch belongs on the floor during the leap. Account for
  // the change of scale and lean, independently of the leg animation.
  function bayShadow(){
    shadow.quaternion.copy(root.quaternion).invert();
    shadow.position.set(0,(hall.y+.043-p.y)/root.scale.y,0).applyQuaternion(shadow.quaternion);
    shadow.rotateY(root.rotation.y);shadow.rotateX(-PI/2);
  }
  const chase=walkingCamera(.78,6.66,7.5,11.3);
  const lens=freeCamera(true);
  let resume=false;
  const target=new T.Vector3(),ray=new T.Raycaster(),end=new T.Vector3(),eye=new T.Vector3();
  let level=0,clock=0,ride=null,cooldown=0,heading=0,yaw=0,bearing=0,tilt=0;
  let drift=0,speed=0,height=0,vy=0,pad=null,dest=null,coast=0,burst=0,move=0,arm=5,turn=0,spin=0;
  let chute=null,arrivalYaw=0,lastRadius=0;
  let eyeY=0,viewYaw=0,lag=0,follow=0,clearance=0,wide=0;
  let looking=null,pressed=-1,holdCourse=null;
  function faceMidway(dt,steer){
    const key=level===1&&!ride?midwayKey(hall.z-p.z-edge,p.x-hall.x,feet()+height):-1;
    if(key>=0&&key!==pressed){
      // Frame the whole model with a slight bias towards the active side.
      const towards=Math.atan2(hall.x-2.174-p.x,edge+[14.3,17.5,19][key]-(hall.z-p.z));
      looking={a:bearing,b:delta(bearing,towards),tilt,age:0};
      // Keep an existing drag on its world heading while the lens pans.
      if(!holdCourse&&pad?.force&&!pad.freeLook)holdCourse={pad,angle:pad.direction,heading};
      coast=spin=0;
    }
    pressed=key;
    if(steer||ride||level!==1)looking=null;
    if(!looking)return;
    looking.age+=dt;
    const k=smoothstep(looking.age,0,.78);
    bearing=looking.a+looking.b*k;
    tilt=lerp(looking.tilt,-.114,k);
    if(k===1)looking=null;
  }
  let journey=null,sofa=null,leap=0,respite=0;
  const takeoff=new T.Vector3(),landing=new T.Vector3();
  const alightEye=new T.Vector3(),alightLook=new T.Quaternion();
  let alight=0,alightTime=.34;
  const line=root.userData.line=washQueue();
  const prize=root.userData.prize=encore();
  // The bear and each room read the same moving floor, even during a
  // scripted meal or when the room's scenery has just streamed back in.
  const key=(x,z,r)=>({x,z,h:0,plate:footSwitch(r,.84,.258,.103)});
  const keys=root.userData.floorKeys={
    menu:menu.map(({x,z})=>key(x,z,1.06)),
    midway:midwayKeys.map(x=>key(x,midwayZ,1.156)),
    prism:switches.map(([x,z,h])=>({x,z,h,plate:footSwitch(1.4,.84,.196,.109)}))
  };
  const banks=Object.values(keys);
  const bankAt=u=>level===1?(u<0?keys.menu:keys.midway):level===3&&u<0?keys.prism:null;
  const feet=()=>p.y-height-hall.y-storey*level;
  const ground=(x,z,foot=feet())=>{
    const u=hall.z-z,v=x-hall.x;
    if(!level&&(prize.stage==='ready'||prize.stage==='done')&&hypot(u,v)<4.42)return hall.y+seat;
    let floor=surface(u,v,level,foot);
    const bank=bankAt(u);
    if(bank)for(const key of bank){
      const d=hypot(abs(u)-edge-key.x,v-key.z);
      if(d<1.7&&abs(floor-key.h)<.38)floor=key.h+key.plate.support(d,floor-key.h);
    }
    return hall.y+storey*level+floor;
  };
  let footStop=0;
  function weigh(dt,walking){
    footStop=walking?Math.max(0,footStop-dt):0;
    const [u,v]=local(p),active=walking&&!height&&!ride&&!leap&&!chute?bankAt(u):null;
    const y=feet();
    let supported=false;
    for(const bank of banks)for(const {x,z,h,plate} of bank){
      if(active===bank&&abs(y-h)<.38){
        const d=hypot(abs(u)-edge-x,v-z);
        if(plate.step(dt,d)){footStop=contactTime;speed=0;}
        if(d<1.7)supported=true;
      }else if(plate.value)plate.step(dt,Infinity);
    }
    if(supported)p.y=ground(p.x,p.z);
  }
  function halt(){speed=coast=burst=turn=0;pad=dest=holdCourse=null;}
  // The shoulders are the widest point. Three smaller circles follow the
  // muzzle and hindquarters instead of reserving a square around the bear.
  const outline=[[0,.53],[.64,.455],[1.13,.31],[-.65,.45]];
  function parkedBody(x,z,r){
    const a=-car.rotation.y,bx=x-car.position.x,bz=z-car.position.z;
    if(car.userData.rotating)return hypot(bx,bz)<2.38+r;
    return abs(bx*cos(a)+bz*sin(a))<1.23+r&&abs(bx*sin(a)-bz*cos(a))<1.98+r;
  }
  function free(x,z,angle=yaw){
    const dx=cos(angle),dz=sin(angle);
    for(const [d,r] of outline){
      const u=x+d*dz,v=z-d*dx;
      if(!level&&parkedBody(u,v,r))return false;
      const q=hall.z-v,w=u-hall.x;
      if(solid(q,w,level,r,0,feet(),sofa)){
        if(d&&landingAt(hall.z-z,x-hall.x,level)&&Math.abs(q)>15.55&&Math.abs(q)<17.3)continue;
        return false;
      }
    }
    return true;
  }
  function tubeWeight(){
    if(ride||chute)return 0;
    const u=hall.z-p.z,v=p.x-hall.x;
    if(level===2&&(abs(v)>inner||u>=edge+playMouth))
      return smoothstep(u-edge,playMouth-6,playMouth);
    if(level===3&&u< -edge)return prismTunnel(-u-edge,v,feet());
    if(level===3)return (1-smoothstep(abs(u),15.15,21))*(1-smoothstep(abs(v-bridges[3]),2,4));
    return 0;
  }
  // Probe the extended paw positions just when a new action is due. No
  // waiting on a switch, narrow passage, stair, pool, lift or moving deck.
  function canRest(headOnly=false){
    const [u,v]=local(p);
    if(headOnly&&level===2&&u>edge+bridgeEnd&&u<edge+40.5&&abs(v)<1.12)return true;
    if(landingAt(u,v,level)||atPost()||atWash()||tubeWeight()>.03||
      (level===2&&u>edge+30&&u<edge+44&&abs(v)<8)||
      (!level&&prize.stage==='ready'&&hypot(u,v)<5.9))return false;
    const bank=bankAt(u);
    if(bank?.some(k=>k.plate.value||hypot(abs(u)-edge-k.x,v-k.z)<1.91))return false;
    for(const a of [-.98,1.28])for(const b of [-.39,.39]){
      const x=p.x+a*sin(yaw)+b*cos(yaw),z=p.z-a*cos(yaw)+b*sin(yaw);
      if(abs(ground(x,z)-p.y)>.012||!level&&parkedBody(x,z,.23)||
        solid(hall.z-z,x-hall.x,level,.23,0,feet()))return false;
    }
    return true;
  }
  // A turn in a narrow tube may sweep the muzzle into the rail. Pivot
  // around the obstructed end in short, collision-tested increments.
  function pivot(next,dt){
    const turn=clamp(next-yaw,-5*dt,5*dt);
    for(let d=turn;abs(d)>.0005;d*=.5){
      const a=yaw+d;
      for(const anchor of [1.13,-.65]){
        const x=p.x+anchor*(sin(yaw)-sin(a)),z=p.z-anchor*(cos(yaw)-cos(a));
        if(!free(x,z,a))continue;
        p.set(x,ground(x,z)+height,z);yaw=a;return;
      }
    }
  }
  function dismount(angle,start){
    scent.arrive();motion.arrive();bound.reset();
    weigh(.1,false);
    level=0;root.scale.setScalar(1.21);
    if(start){
      prize.preview(start[6]);
      const [x,z,l,a,h=0]=start;
      level=l;angle=a;place(p,x,l*storey+surface(x,z,l,h),z);
    }else if(abs(angle+PI/2)<.001&&abs(car.position.x-hall.x-bayZ)<.001){
      const x=car.position.x-launchDistance,z=car.position.z;
      if(!free(x,z,angle)||abs(ground(x,z)-hall.y)>.012)return false;
      p.set(x,hall.y,z);
    }else{
      let found=false;
      for(const d of [2.24,2.85,3.3,3.9]){
        for(const n of [0,8,1,7,-1,9,2,6,-2,10,3,5,-3,11,4,12]){
          const a=angle+n*PI/8,x=car.position.x+d*cos(a),z=car.position.z+d*sin(a);
          if(!free(x,z,angle)||abs(ground(x,z)-car.position.y)>.75)continue;
          p.set(x,ground(x,z),z);found=true;break;
        }
        if(found)break;
      }
      if(!found)return false;
    }
    root.userData.outletOpen=0;looking=null;pressed=-1;root.userData.padHit=null;
    root.userData.order=root.userData.bathing=null;
    journey=chute=sofa=null;alight=leap=respite=root.userData.compression=0;root.userData.splash=0;root.userData.sliding=false;
    pilot.visible=false;root.visible=true;
    fur.color.copy(pilot.userData.coat);
    heading=yaw=angle;bearing=start?.[7]??angle;tilt=start?.[5]??0; height=vy=spin=move=cooldown=0;arm=5;drift=0;ride=root.userData.ride=null;
    eyeY=p.y;clearance=wide=0;viewYaw=bearing;lag=0;follow=tubeWeight();root.rotation.set(0,PI-yaw,0,'YXZ');
    chase.reset();lens.reset();resume=false;
    halt();return true;
  }
  function near(){return !level&&p.distanceTo(car.position)<4.25;}
  function atPost(){
    return height<.1&&!cooldown&&!ride&&!chute&&atTube(...local(p),level);
  }
  function send(service=true){
    prize.exit();halt();spin=height=vy=drift=0;journey=service;
  }
  function atWash(){
    return !level&&!cooldown&&height<.14&&!ride&&intake(hallCoordinate(),p.x-hall.x);
  }
  function hallCoordinate(){return p.z-hall.z-edge;}
  function travel(dt,camera){
    if(journey==='spiral')journey=slideTrip(p,camera);
    if(journey===true)journey=tubeTrip(level,p,camera);
    if(journey==='wash')journey=rinseRide(line,p,camera);
    if(journey.name)journey=meal(journey,p,camera);
    const {yaw:a,pitch,done,roll=0,walk=0,jump,swim=0,eat=0,nod=0,progress}=journey.update(dt,p,camera);
    root.userData.outletOpen=journey.gate||0;
    root.userData.bathing=journey.actor||null;
    root.userData.order=journey.order||null;
    root.visible=true;
    yaw+=delta(yaw,a)*(1-Math.exp(-15*dt));
    root.rotation.set(-pitch,PI-yaw,roll,'YXZ');
    pose(clock,dt*3*walk,walk,jump??(done||journey.order?0:.29),swim,eat,nod,0,null,
      journey.slide?motion.slide(progress,false,pitch):null);
    if(done){
      const washed=!!journey.actor,dined=!!journey.order;
      level=journey.slide?3:dined?1:0;root.userData.sliding=false;journey=root.userData.order=root.userData.bathing=null;cooldown=.52;
      if(washed)p.y=hall.y;
      yaw=heading=a;bearing=viewYaw=washed?PI/2:a;tilt=0;eyeY=p.y;lag=move=clearance=0;arm=washed?3.84:dined?5.2:3.33;
      follow=tubeWeight();
      alight=alightTime=.34;
      alightEye.copy(camera.position);alightLook.copy(camera.quaternion);
      halt();
    }
  }
  function flightHere(){
    if(ride||height>.05||cooldown>0)return 0;
    return landingAt(...local(p),level);
  }
  function board(direction){
    prize.exit();
    const [x]=local(p);
    ride=root.userData.ride={side:Math.sign(x),from:p.clone(),direction,level:direction>0?level:level-1,age:0};
    halt();height=vy=spin=0;
  }
  function carry(dt){
    const r=ride;r.age+=dt;
    const t=clamp((r.age-.5)/4.5,0,1),exit=smoothstep(r.age,5,5.55);
    const a=r.direction>0?t:1-t;
    const [x,y,z]=flight(r.side,r.level,a);
    place(p,x+exit*r.side*2.6,y+.061*(1-exit),z);
    p.lerp(r.from,1-smoothstep(r.age,0,.5));
    const theta=flightAngle(a);
    const tangent=Math.atan2(r.direction*cos(theta),-r.direction*r.side*sin(theta));
    const face=tangent+delta(tangent,r.side>0?0:PI)*exit;
    heading+=delta(heading,face)*Math.min(1,dt*8);
    bearing+=delta(bearing,face)*Math.min(1,dt*5);
    tilt=damp(tilt,(r.direction>0?-.17:.21)*(1-exit),6,dt);
    if(exit===1){
      level+=r.direction;ride=root.userData.ride=null;cooldown=.62;
      halt();
    }
  }
  function descend(dt){
    chute.age+=dt;
    const t=clamp((chute.age-.48)/1.84,0,1),s=t*(.39+.61*t);
    const [x,h,z]=slide(s),[a,b,c]=slide(s+.012),[u,v,w]=slide(s-.012);
    const launch=smoothstep(chute.age,0,.48),land=clamp((chute.age-2.32)/.44,0,1);
    const face=PI+Math.atan2(w-c,u-a);
    place(p,edge+x-2.47*(1-(1-land)**2),level*storey+h-(h-.21)*land*land,z);
    p.lerp(chute.from,1-launch);
    if(land>.15&&land<.47)root.userData.splash=1;
    heading+=delta(heading,face)*(1-Math.exp(-18*dt));
    bearing+=delta(bearing,PI+delta(PI,face)*.48)*(1-Math.exp(-9*dt));
    tilt=damp(tilt,(.087+.41*sin(PI*t))*(1-land),8,dt);
    chute.slope=Math.atan2(b-v,Math.hypot(a-u,w-c))*(1-land);
    if(land===1){
      motion.splash();
      chute=null;root.userData.sliding=false;cooldown=.28;halt();
    }
  }
  function lounge(dt,dx,dz){
    const u=p.z-hall.z-edge,v=p.x-hall.x;
    respite=Math.max(0,respite-dt);
    root.userData.compression*=Math.exp(-13*dt);
    if(!sofa&&!respite&&height<.66){
      for(const chair of sofas){
        const d=(u-chair.x)*chair.face,s=v-chair.z;
        // Only approach the upholstered front, within the armrests. A
        // sideways pass or reversing into a cushion must stay on foot.
        if(d<1.03||d>2.76||abs(s)>chair.w/2-.37)continue;
        if(-chair.face*dz<=Math.max(.00001,.72*hypot(dx,dz))||chair.face*cos(yaw)<.57)continue;
        sofa=chair;
        takeoff.copy(p);leap=.58;bound.launch('vault');
        const offset=clamp(s,-chair.w/2+.96,chair.w/2-.96);
        place(landing,-edge-chair.x-.48*chair.face,storey+.844,chair.z+offset);
        break;
      }
    }
    if(!sofa)return;
    if(leap){
      // The first arc clears the front piping. Keep the ordinary
      // input live, so a held drag can carry straight on after touchdown.
      leap=Math.max(0,leap-dt);
      const t=1-leap/.58;
      p.lerpVectors(takeoff,landing,smoothstep(t,0,1));
      p.y=lerp(takeoff.y,landing.y,t)+4*t*(1-t)*2.31;
      height=p.y-ground(p.x,p.z);vy=0;
      if(leap)return;
    }
    const d=(p.z-hall.z-edge-sofa.x)*sofa.face;
    const onSeat=d>-.46&&d<1.12&&abs(p.x-hall.x-sofa.z)<sofa.w/2-.28;
    if(onSeat&&height<=.758&&vy<=0){
      root.userData.compression=1;
      height=.758;vy=9.7;bound.launch('seat',vy);
    }else if(!onSeat&&height<=.001){
      sofa=null;respite=.34;
    }
    return onSeat;
  }
  function step(dt,pace,steer){
    root.userData.outletOpen=Math.max(0,root.userData.outletOpen-dt*1.65);
    root.userData.splash=Math.max(0,root.userData.splash-dt*.86);
    if(chute){descend(dt);return 0;}
    if(ride){carry(dt);return 0;}
    cooldown=Math.max(0,cooldown-dt);
    if(steer||pace){dest=pad=null;}
    let drive=pace,limit=Infinity;
    if(dest){
      limit=hypot(dest.x-p.x,dest.z-p.z);
      heading=Math.atan2(dest.x-p.x,p.z-dest.z);
      drive=1;
    }else if(pad){
      if(holdCourse&&(holdCourse.pad!==pad||abs(delta(holdCourse.angle,pad.direction))>.12||!pad.force||pad.freeLook))holdCourse=null;
      if(pad.force)heading=holdCourse?holdCourse.heading:pad.freeLook?pad.heading:bearing+pad.direction;
      drive=pad.force;
    }else if(steer||pace){
      turn=damp(turn,steer*2.86,17,dt);
      bearing+=turn*dt;heading=bearing;
    }
    const [u,v]=local(p),orbit=inSpace(u,v,level),priorY=p.y;
    const impulse=cushion(u,v,level);
    if(impulse&&!height){vy=impulse;bound.launch('pad',vy);root.userData.padHit={x:u-edge,z:v};}
    drift=damp(drift,orbit?1:0,3,dt);
    if(orbit){
      const altitude=3.65+1.74*sin(clock*.97);
      vy+=((altitude-height)*2.54-1.65*vy)*dt;
    }else if(height||vy>0)vy-=lerp(22,4.7,drift)*dt;
    height=clamp(height+vy*dt,0,5.7);
    if(!height||height===5.7)vy=0;
    speed=damp(speed,drive*(orbit?5.2:7.4),drive?15:24,dt);
    const distance=Math.min(limit,speed*dt)+clamp(burst,-7*dt,11.6*dt);
    burst-=clamp(burst,-7*dt,11.6*dt);
    const x=p.x,z=p.z,dx=sin(heading)*distance,dz=-cos(heading)*distance;
    if(abs(dx)>.000001&&free(x+dx,z))p.x+=dx;
    if(abs(dz)>.000001&&free(p.x,z+dz))p.z+=dz;
    const onSeat=level===1&&u< -edge&&!ride&&lounge(dt,dx,dz);
    const moved=hypot(p.x-x,p.z-z);
    if(dest&&(limit<.09||moved<distance*.1)){dest=null;speed=0;}
    const floor=ground(p.x,p.z);
    if(height&&!leap){
      const top=Math.min(5.7,ceiling-2.72-(floor-hall.y-level*storey));
      height=clamp(height+ground(x,z)-floor,0,top);
      if(height===top||!height)vy=0;
    }
    p.y=floor+height;
    bound.advance(dt,height,vy,priorY-p.y,onSeat,orbit);
    if(moved&&level===1&&!cooldown&&height<.18&&u< -edge){
      const choice=orderAt(hallCoordinate(),p.x-hall.x);
      if(choice&&!keys.menu.some(k=>k.plate.lit)){send(choice);return moved;}
    }
    if(moved&&atWash()&&dz>.00001){send('wash');return moved;}
    if(moved&&atPost()&&abs(u)<edge+1.83&&u*dz>0){
      send();return moved;
    }
    if(level===3&&abs(u+edge+10)<1.16&&v< -2.04&&v> -3.7&&dx<0&&moved&&
       floor-hall.y-3*storey>7.93&&height<.16){
      halt();spin=height=vy=drift=0;root.userData.sliding=true;journey='spiral';return moved;
    }
    if(level===2&&u>edge+slideStart&&u<edge+slideStart+1.91&&abs(v)<1.56&&
      moved&&dz>0&&floor>=hall.y+2*storey+playTop-.01&&height<.22){
      halt();height=vy=spin=0;chute={age:0,slope:0,from:p.clone()};root.userData.sliding=true;
      return moved;
    }
    if(level!==3)prize.contact(...local(p),level,p.y-hall.y-level*storey);
    if(prize.stage==='up'){arrivalYaw=yaw;lastRadius=hypot(...local(p));}
    const f=flightHere();
    if(f&&abs(u)<18.47&&moved&&abs(local(p)[0])<abs(u))board(f);
    else if(dest)bearing+=delta(bearing,heading)*(1-Math.exp(-lerp(4,14,follow)*dt));
    return moved;
  }
  function cameraArm(camera,dt){
    const high=ride?0:height;
    const base=hall.y+level*storey,foot=feet();
    const free=!ride&&!chute&&!sofa&&!looking&&!prize.busy;
    const ease=chase.enabled&&free;
    if(ease)chase.update(p,bearing,tilt,dt);
    else chase.reset();
    const angle=ease?chase.yaw:viewYaw,pitchOffset=ease?chase.tilt:tilt;
    const backX=-sin(angle),backZ=cos(angle);
    // Frame the full arc from a steady point above the cushions. The
    // supporting seat must never occlude a ray that starts inside it.
    wide=damp(wide,sofa?1:0,sofa?8.5:5.5,dt);
    target.copy(p);
    target.y=lerp((ease?eyeY:p.y)+lerp(1.24-.066*high,1.31,follow),base+2.75+.06*height,wide);
    // Lift the sightline towards the skyline when facing the model.
    const apron=level===1&&hall.z-p.z>edge+7&&!ride?
      smoothstep(backX,.54,.944)*smoothstep(p.x-hall.x,5.13,7.05)*(1-smoothstep(p.x-hall.x,10.8,13)):0;
    target.y+=1.142*apron;
    const pool=level===2? smoothstep(hall.z-p.z-edge,30,36)*(1-smoothstep(hall.z-p.z-edge,41,46))*
      (1-smoothstep(abs(p.x-hall.x),5.6,7.84))*(1-smoothstep(backZ,-.98,-.46)):0;
    const pitch=clamp(.288+pitchOffset-.076*apron+.315*pool,-1.02+.95*wide,1.19);
    eye.set(backX*cos(pitch),sin(pitch),backZ*cos(pitch));
    const selected=free?chase.distance(dt):6.66;
    const range=ease&&lens.enabled?6.66:selected;
    let distance=ride?4.08:lerp(range+.21*high+.93*apron,9.36,wide);
    let ahead=0,horizon=target.y;
    if(follow){
      // Like the cat, trail the paws vertically and look past the head.
      // The lean reverses when looking back up a slope.
      const lean=clamp(-root.rotation.x,-.32,.32)*cos(angle-yaw);
      const scale=range/6.66;
      const full=(level===3?4.2:3.65)*scale+lag,boom=clamp(pitchOffset,-.24,1.1);
      const eyeHeight=eyeY+1.31+(1.05+sin(boom)*3.26)*scale-2.57*lean;
      end.set(backX*cos(boom), (eyeHeight-target.y)/full, backZ*cos(boom));
      eye.lerp(end,follow);
      distance=lerp(distance,full,follow);
      ahead=1.58*follow;
      horizon=lerp(target.y,eyeY+1.31+1.38*lean-1.58*Math.tan(clamp(pitchOffset,-1,1)),follow);
    }
    if(ride){
      // Follow the curve of the stair, outside the revolving cage.
      const a=ride.direction>0?(ride.age-.5)/4.5:1-(ride.age-.5)/4.5;
      const [x,y,z]=flight(ride.side,ride.level,a-ride.direction*.106,5.78);
      place(end,x,y+2.54,z);
      eye.lerp(end.sub(target).normalize(),smoothstep(ride.age,0,.78)*(1-smoothstep(ride.age,4.83,5.55))).normalize();
    }
    if(chute)distance=3.82;
    const extra=(selected-range)*hypot(eye.x,eye.z)*lerp(1,(level===3?4.2:3.65)/6.66,follow);
    if(ease){eye.x+=chase.x/distance;eye.z+=chase.z/distance;}
    const inDrum=level===3&&!ride&&abs(hall.z-p.z)<edge+1.2&&abs(p.x-hall.x-bridges[3])<2.1;
    // Walk the ray along the same deck. On a steep descent the floor at
    // the camera can be several steps higher than the one at the bear.
    let deck=foot;
    function blocked(q){
      const {x,y,z}=q,u=hall.z-z,v=x-hall.x,h=y-base;
      if(inDrum&&abs(u)<15.15&&hypot(v-bridges[3],h-2.04)>2.55)return true;
      const floor=ground(x,z,deck);
      if(y-floor<.2||solid(u,v,level,.22,h,deck,sofa,true))return true;
      if(follow&&(level===2||level===3))deck=floor-base;
      return false;
    }
    if(ease&&lens.enabled){
      const x=eye.x*distance,z=eye.z*distance;
      let y=target.y+eye.y*distance;
      if(level===2&&p.z>hall.z+edge-2){
        const lift=gardenEye(p.z-hall.z-edge,p.x-hall.x,p.y-base+1.06,z,x);
        y=lerp(y,Math.max(y,p.y+1.06+lift),1-smoothstep(abs(pitchOffset),.13,.54));
      }
      const look=lerp(.38,ahead,follow),lead=.7*distance/(distance+look);
      const vx=-backX*look+chase.x*lead-x,vz=-backZ*look+chase.z*lead-z;
      const aim=Math.atan2(horizon-y,hypot(vx,vz));
      const turn=Math.atan2(vx,-vz)-Math.atan2(-x,z);
      arm=lens.update(dt,camera,{p,x,y,z,extra,aim,look:delta(0,turn),tilt:pitchOffset,resume,
        head:q=>root.localToWorld(q.set(0,1.078,.788)),
        blocked(x,y,z){
          if(!level&&y<car.position.y+1.87&&parkedBody(x,z,.145))return true;
          if(overhang(hall.z-z,x-hall.x,y-base,level))return true;
          deck=foot;
          return blocked(end.set(x,y,z));
        }
      });
      if(!alight)chase.compensate(camera,dt,lens.space);
      root.visible=true;resume=false;
      alighting(camera,dt);
      return;
    }
    lens.reset();resume=true;
    function clearLength(limit=distance){
      deck=foot;
      for(let sample=.42;sample<limit+.21;sample+=.21){
        const d=Math.min(sample,limit);
        end.copy(target).addScaledVector(eye,d);
        if(blocked(end))return Math.max(.24,d-.23);
      }
      return limit;
    }
    const wanted=distance;
    let margin=0;
    if(!chute&&!ride){
      // First try to see over the low side of the obstruction. A narrow
      // handrail should not pull a six-metre chase camera into the fur.
      const flat=clearLength();
      const slope=eye.y;
      let best=flat,raise=0;
      if(flat<distance-.15&&!inDrum&&follow<.12&&tilt>-.38){
        for(const amount of [.17,.36,.61]){
          eye.y=slope+amount;
          const test=clearLength();
          if(test>best+.31){best=test;raise=amount;}
          if(test===distance)break;
        }
      }
      clearance=damp(clearance,raise,raise>clearance?13:5,dt);
      eye.y=slope+clearance;
      // Only use the extra length already cleared by the rising camera.
      // Pull in ahead of the wall and take longer on the way back out.
      const reach=ease?clearLength(distance+.76):clearance>.001?clearLength():flat;
      if(ease)margin=.3*(1-smoothstep(reach-distance,0,.53));
      distance=Math.min(reach,distance);
    }else clearance=0;
    const reserve=Math.max(margin,distance<5&&!follow&&!chute&&!ride?.44:0);
    arm=Math.min(distance,damp(arm,Math.max(.32,distance-reserve),arm>distance?18:ease?3.7:4.4,dt));
    camera.position.copy(target).addScaledVector(eye,arm);
    if(wide>.05&&arm<7.8){
      // At the bookshelf, trade lost horizontal clearance for elevation.
      const up=wide*Math.min(4.24,(7.8-arm)*.83);
      end.copy(camera.position);
      const top=camera.position.y+up;
      while(end.y+.12<top){
        end.y+=.12;
        if(blocked(end))break;
        camera.position.y=end.y;
      }
    }
    const close=1-smoothstep(arm,.57,3.74);
    if(close&&!chute&&!ride){
      // Raise the eye above the shoulders at a solid wall. Stop below
      // an overhead gallery or the curved roof of a playhouse tunnel.
      end.copy(camera.position);
      const lift=p.y+lerp(2.07+close*1.92,1.83+.83*close,follow);
      while(end.y+.073<lift){
        end.y+=.073;
        if(blocked(end))break;
        camera.position.y=end.y;
      }
    }
    const look=lerp(.38+1.37*close,ahead,follow);
    target.set(p.x-backX*look,horizon,p.z-backZ*look);
    if(ease){
      const lead=.7*arm/(arm+look);
      target.x+=chase.x*lead;
      target.z+=chase.z*lead;
      const span=hypot(camera.position.x-target.x,camera.position.z-target.z);
      const elevation=chase.pitch(Math.atan2(target.y-camera.position.y,span),dt);
      // Keep the bear centred by adjusting lens height when it is clear.
      const y=target.y-Math.tan(elevation)*span;
      end.copy(camera.position);
      if(abs(y-end.y)<1.65){
        const steps=Math.ceil(abs(y-end.y)/.1);
        const start=end.y;
        for(let i=1;i<=steps;i++){
          end.y=lerp(start,y,i/steps);
          if(blocked(end))break;
          camera.position.y=end.y;
        }
      }
      target.y=camera.position.y+Math.tan(elevation)*span;
    }
    root.visible=arm>1.1||camera.position.y>p.y+1.9;
    camera.up.set(0,1,0);camera.lookAt(target);
    if(free&&!alight)chase.compensate(camera,dt,distance/wanted);
    alighting(camera,dt);
  }
  function alighting(camera,dt){
    if(alight>0){
      alight=Math.max(0,alight-dt);
      const weight=smoothstep(alight,0,alightTime);
      camera.position.lerp(alightEye,weight);
      camera.quaternion.slerp(alightLook,weight);
    }
  }
  return {
    root,dismount,halt,
    emerge(t,k,camera){
      // Measure from the footwell. The car points along -X. Only the
      // airborne part moves forward, at constant horizontal velocity.
      const phase=(t-1.77)/.662,u=clamp(phase,0,1);
      const bay=pilot.parent,scale=lerp(bay.scale.x,1.21,smoothstep(u,.32,.94));
      const pitch=-.263*sin(2*PI*u);
      const y=(.064+bay.position.y)*(1-u)+1.28*4*u*(1-u);
      p.set(car.position.x+lerp(bay.position.z,-launchDistance,u)+.75*scale*sin(pitch),
        hall.y+y+.75*scale*(1-cos(pitch)),car.position.z);
      root.scale.setScalar(scale);
      root.rotation.set(pitch,PI-yaw,0,'YXZ');
      const leap=motion.leap(phase);
      pose(t,0,0,p.y-hall.y,0,0,0,0,null,leap);
      bayShadow();
      root.visible=true;eyeY=p.y;
      alight=alightTime=.89;alightEye.copy(camera.position);alightLook.copy(camera.quaternion);
    },
    standForCar(dt){
      if(!motion.stand(dt,true))return true;
      clock+=dt;
      pose(clock,0,0,0,0,0,0,0,null,motion.pose);
      return false;
    },
    climbIn(dt,{shift,phase,soles,turn}){
      scent.reset();
      clock+=dt;
      halt();root.visible=true;
      const climb=soles?motion.climb(phase,soles,turn):null;
      pose(clock,climb?0:shift,climb?0:Math.min(1,shift/(dt*3+.001)),p.y-hall.y,0,0,0,0,null,climb);
      bayShadow();
    },
    leave(){journey=root.userData.order=root.userData.bathing=null;prize.interrupt();pilot.visible=true;root.visible=false;root.scale.setScalar(1.21);ride=root.userData.ride=null;halt();},
    get following(){return root.visible&&!journey&&!prize.busy&&!chute;},
    get inPost(){return !!journey&&!journey.slide&&!journey.actor&&!journey.order;},
    get inTransit(){return !!journey;},
    get hint(){
      if(journey)return '';
      if(prize.stage!=='ready')return '';
      return level?'The round lift is waiting in the lobby':'Step onto the round lift';
    },
    get action(){
      if(prize.busy||journey)return null;
      if(chute||ride||cooldown>0)return null;
      if(atWash())return 'Join wash';
      if(atPost())return 'Tube to 01';
      const d=flightHere();
      if(d)return d>0?'Up to 0'+(level+2):'Down to 0'+level;
      return near()?'Get in':'Return to car';
    },
    act(){
      if(prize.busy||journey||chute||ride||cooldown>0)return false;
      if(atWash()){send('wash');return false;}
      if(atPost()){send();return false;}
      const direction=flightHere();
      if(direction){board(direction);return false;}
      return true;
    },
    pad(input){if(!journey&&!prize.busy&&!ride&&!chute){pad=input;coast=0;dest=null;}},
    releasePad(){if(pad?.touch)speed=0;pad=holdCourse=null;},
    pan(dx,dy){
      if(journey||prize.busy||chute||ride)return;
      const nextTilt=clamp(tilt-dy,-1.23,.95);
      looking=null;
      bearing+=dx;
      chase.pan(dx,nextTilt-tilt);
      lens.pan();
      viewYaw=bearing;
      tilt=nextTilt;
      dest=null;
    },
    flick(v){if(!journey&&!prize.busy&&!chute)coast=chase.enabled&&!sofa?clamp(v*.022,-.11,.11):clamp(v*.055,-.34,.34);},
    get lookSensitivity(){return chase.enabled&&!sofa?.8:1;},
    get bearing(){return bearing;},
    reverseView(){if(!journey&&!prize.busy&&!chute&&!ride){looking=null;halt();spin=PI;tilt=0;}},
    jump(){
      if(!journey&&!prize.busy&&!chute&&!ride&&(!height||drift>.6)){
        vy=5.22;bound.launch('hop',vy);
      }
    },
    zoom(delta){
      if(journey||prize.busy||chute||ride||sofa||looking||alight)return;
      chase.zoom(delta);
    },
    scroll(n){
      if(journey||prize.busy||chute||ride)return;
      dest=null;if(!pad)heading=bearing;
      burst=n>0?-Math.min(3,abs(burst)+n*.014):4.95;
    },
    pick(camera,x,y){
      if(journey||prize.busy||chute||ride)return;
      ray.setFromCamera({x,y},camera);
      // Only rendered bodywork counts as a tap. Hidden car variants and
      // the speed effect must not steal a walk target beside the wheels.
      if(level===0){
        car.updateWorldMatrix(true,true);
        const parts=[];
        car.traverseVisible(o=>{if(o.isMesh)parts.push(o);});
        const hit=ray.intersectObjects(parts,false)[0];
        if(hit&&hit.point.distanceTo(car.position)<4.4){
          let clear=true;
          for(let d=.24;d<hit.distance-.1;d+=.19){
            ray.ray.at(d,end);
            if(solid(...local(end),0,.06,end.y-hall.y,0,null,true)){clear=false;break;}
          }
          if(clear)return 'car';
        }
      }
      const q=ray.ray;
      for(let d=.2;d<58;d+=.13){
        q.at(d,end);
        if(end.y>ground(end.x,end.z))continue;
        if(atPost()&&atTube(...local(end),level))send();
        else if(landingAt(...local(end),level)&&flightHere()===landingAt(...local(end),level))board(flightHere());
        else dest=end.clone();
        return;
      }
    },
    update(dt,camera,pace,steer){
      clock+=dt;
      if(!level)line.advance(dt);
      const tracking=dest||burst;
      // Retain a tap destination, scroll burst or jump impulse while the
      // paws come under the body. A released direction cannot cause a run.
      const standing=motion.stand(dt,tracking||pace||steer||pad?.force||vy||spin);
      const travelTime=standing?0:Math.max(0,dt-footStop);
      const n=Math.ceil(travelTime/.013);let walked=0;
      for(let i=0;i<n&&!prize.busy&&!journey;i++)walked+=step(travelTime/n,pace,steer);
      if(journey){
        scent.reset();motion.reset();bound.reset();
        chase.reset();lens.reset();resume=false;
        travel(dt,camera);
        weigh(dt,!journey||!!journey.order);
        return;
      }
      weigh(dt,true);
      if(level===3)prize.contact(...local(p),level,feet()+height,keys.prism);
      if(prize.busy){
        scent.reset();motion.reset();bound.reset();
        chase.reset();lens.reset();resume=false;
        halt();spin=move=0;root.visible=true;
        const boarding=prize.stage==='up'&&prize.age<.68;
        if(prize.stage==='lit')cameraArm(camera,dt);
        prize.frame(dt,camera,p,target);
        if(prize.stage!=='lit'&&prize.stage!=='reveal'&&prize.stage!=='ready'){
          tilt=height=vy=drift=0;heading=bearing=-PI/2;
          yaw=boarding?arrivalYaw+delta(arrivalYaw,heading)*smoothstep(prize.age,0,.65):heading;
          root.rotation.set(0,PI-yaw,0,'YXZ');
        }
        const radius=hypot(...local(p)),stride=boarding?Math.max(0,lastRadius-radius):0;
        pose(clock,stride,Math.min(1,stride/(dt*5+.001)),0,0);
        lastRadius=radius;
        return;
      }
      if(pad&&walked&&!holdCourse)bearing+=followDrag(pad,dt);
      const release=1-Math.exp(-9*dt);
      bearing+=(coast+spin)*release;heading+=spin*release;
      coast*=1-release;spin*=1-release;
      follow=tubeWeight();
      if(!ride&&walked&&!pad?.freeLook)tilt=damp(tilt,lerp(.035,pad?.force?.055:0,follow),lerp(3,8,follow),dt);
      faceMidway(dt,steer);
      viewYaw=bearing+delta(bearing,viewYaw)*((pad||tracking||abs(spin)+abs(coast)>.0001)?0:follow*Math.exp(-14*dt));
      eyeY=chase.enabled&&!ride&&!chute?damp(eyeY,p.y-height*.52,11,dt):follow?damp(eyeY,p.y,height?7:16,dt):p.y;
      lag=follow?followLag(lag,tracking?walked:0,dt):0;
      const next=yaw+delta(yaw,heading)*(1-Math.exp(-14*dt));
      if(chute||ride||free(p.x,p.z,next))yaw=next;
      else if(follow)pivot(next,Math.min(.03,dt));
      else if(walked<.001&&Math.abs(delta(yaw,heading))>.24){
        // The nose can be flush with a post. Make space for a turn by
        // stepping back, without translating through an opposing wall.
        const step=Math.min(.067,dt*2.1);
        const x=p.x-sin(yaw)*step,z=p.z+cos(yaw)*step;
        if(free(x,z,next)){p.set(x,ground(x,z)+height,z);yaw=next;}
      }
      const dx=.59*sin(yaw),dz=-.59*cos(yaw);
      const rise=ground(p.x+dx,p.z+dz)-ground(p.x-dx,p.z-dz);
      const incline=chute?chute.slope:ride?ride.direction*Math.atan(storey/(5.5*(2*PI-.96)))*smoothstep(ride.age,.47,.91)*(1-smoothstep(ride.age,4.59,5)):height?0:clamp(Math.atan(rise/1.18),-.32,.32);
      root.rotation.set(damp(root.rotation.x,-incline,13,dt),PI-yaw,0,'YXZ');
      move=damp(move,clamp(walked/Math.max(dt,.0001)/5,0,1),18,dt);
      const x=hallCoordinate(),z=p.x-hall.x;
      const exploring=!ride&&!chute&&!sofa&&!looking&&!cooldown&&!footStop&&!height&&drift<.001;
      const safe=exploring&&!alight&&!reduce?.matches&&x>3&&x<32&&
        (level===1&&!keys.menu.some(k=>k.plate.value||hypot(k.x-x,k.z-z)<1.94)||
         level===2&&(x<8.35||x>13.38)&&abs(feet()-(x<8.35?0:terrace))<.001)&&
        abs(rise)<.01&&abs(root.rotation.x)<.02&&
        !solid(-edge-x+1.5*cos(yaw),z+1.5*sin(yaw),level,.59,1.21);
      const still=!pace&&!steer&&!dest&&!pad?.force&&!burst&&abs(spin)<.001&&
        abs(speed)<.05&&move<.025&&abs(delta(yaw,heading))<.02;
      const sniff=scent.update(dt,level,x,z,yaw,safe&&!motion.down,still);
      if(ride||chute||footStop)bound.reset();
      const pause=motion.explore(dt,walked,still,exploring&&!reduce?.matches&&abs(rise)<.01&&abs(root.rotation.x)<.02,canRest);
      const act=chute?motion.slide(chute.age/2.76,true,chute.slope):
        standing?pause:bound.pose()||pause;
      pose(clock,walked,chute?0:move*(1-drift),height,drift,0,0,settle(footStop),exploring?sniff:null,act);
      cameraArm(camera,dt);
    }
  };
}
