import * as T from '../vendor/three.module.min.js';
import {catFeet} from './footfalls.js?v=61';
import {visitGroup} from './rooms.js?v=38';
import {meridian,stepAt,run,returnWay,scale} from './meridian.js?v=57';
import {clockLift,travelTime,departure,arrival,transfer,disembark} from './clock-lift.js?v=57';
const {sin,cos,PI,abs,min,max}=Math,{clamp,damp,smootherstep}=T.MathUtils;
const turn=(a,b)=>Math.atan2(sin(b-a),cos(b-a));
const movement='clockwork';
export function catRooms(park,terrain,root,mark,water){
  const p=root.position,site=new T.Scene(),ball=new T.Vector3();
  const tower=terrain.shops.find(d=>d.name==='Clock tower');
  const slot=visitGroup(site,movement,g=>meridian(g,tower?.gallery?.clock),0);
  const lift=tower?.gallery?clockLift(park,site,tower):null;
  const key=new T.DirectionalLight(0xfff1d6,1.82);key.position.set(113,197,-64);
  const rim=new T.DirectionalLight(0xffebc6,.79);rim.position.set(-138,90,8);
  const lamp=new T.PointLight(0xffedd3,2.2,8);
  const sky=new T.HemisphereLight(0xfff9ee,0xc4cdda,2.06);
  site.add(key,rim,sky,lamp);site.background=new T.Color(0x13222f);
  site.fog=new T.FogExp2(0x1a2632,.021);
  let revealTime=0,active=false,age=0,scene,d=0,yaw=0,head=0,tilt=0,auto=0,phase=0,stick,pan=0,
    down=-1,frame=0,trip=-1,returning=false,turnLeft=0,waiting=false,settle=0;
  const inside=()=>root.parent===site||root.parent===lift?.cabin;
  const easeEye=new T.Vector3(),easeRot=new T.Quaternion(),tubeRot=new T.Quaternion();
  let pace=0,landed=false,held=false,show=null;
  const stageEye=new T.Vector3(),stageAim=new T.Vector3(),detail=new T.Vector3();
  const strike=5.1,curtain=strike+11.72;
  function stop(){stick=null;auto=pace=0;}
  function summit(skip=0){
    landed=true;pan=tilt=0;auto=pace=0;
    show={time:skip,hour:show?.hour??Math.floor(tower?.gallery?.clock?.hr??10)};
  }
  function advanceDial(dt){
    const t=show.time+=dt;
    // Keep the hands ticking during the descent.
    show.seconds=((t-strike)%20)*1.47;
    show.hr=show.hour+1+(t<strike?-(1-clamp((t-1.55)/(strike-1.55),0,1))/6:(t-strike)/20);
    return t;
  }
  function performance(dt,camera){
    const t=advanceDial(dt);
    const rise=smootherstep(t,.29,1.77),follow=smootherstep(t,1.65,strike);
    // Look up the inside of the clock. Keep the mechanism and chapter
    // ring in frame as the bird walks AWAY from us, through the facade.
    const close=smootherstep(t,strike-1.65,strike+.82);
    const portrait=1-smootherstep(camera.aspect,.48,1.32);
    const x=-(1-follow)*(2.49+4.07*portrait);
    const mix=rise*(1-smootherstep(t,strike+9.83,curtain));
    if(!mix)return;
    stageEye.set(x,45+4*follow,-7.61);
    stageAim.set(x,44.81+4.37*follow,-24.66);
    stageEye.lerp(detail.set(6.75-3.6*portrait,59.77,-8.92+2*portrait),close);
    stageAim.lerp(detail.set(-.18,55.84,-23.5),close);
    camera.position.lerp(stageEye.multiplyScalar(scale),mix);
    ball.lerp(stageAim.multiplyScalar(scale),mix);
  }
  function open(id,entry='',camera){
    if(id!==movement)return;
    active=true;age=0;down=-1;waiting=returning=held=landed=false;turnLeft=settle=0;show=null;
    d=entry==='chimes'||entry==='rooster'?run:entry==='gearwalk'?run*.51:0;
    revealTime=d===run?1:0;
    pan=frame=tilt=0;stop();
    if(d===run)summit(entry==='rooster'?strike-.85:0);
    trip=!entry&&lift&&camera?0:-1;
    if(trip===0){
      lift.start(p,camera);head=yaw=-tower.angle;scene=null;
      return;
    }
    scene=slot.prepare(true);site.add(root);lift?.dock();
    for(const obj of water)obj.visible=false;
    const s=stepAt(d);p.copy(s.p);head=yaw=s.yaw;
  }
  function close(){
    if(!active)return;
    park.add(root);lift?.hide();
    p.set(...tower.gallery.point([0,.192,4.56]));
    root.rotation.set(0,tower.angle,0);
    slot.release();scene=null;active=false;stop();
    return PI-tower.angle;
  }
  function check(){
    if(active)return;
    const sample=tower?.gallery?.sample(p.x,p.z,p.y);
    if(sample&&sample.r<.96)return movement;
  }
  function descend(camera){
    if(!lift)return close();
    waiting=false;trip=travelTime;returning=true;stop();easeEye.copy(camera.position);easeRot.copy(camera.quaternion);
  }
  function ride(dt,camera,cat){
    trip=clamp(trip+dt*(returning&&trip<1.78?-.77:returning?-1:1),0,travelTime);
    const high=trip>=transfer;
    if(!scene)scene=slot.prepare(high);
    const target=trip>=departure&&trip<=arrival?lift.cabin:high?site:park;
    if(root.parent!==target){
      target.add(root);
      if(target!==park)for(const obj of water)obj.visible=false;
    }
    const offset=lift.render(trip,p,camera,returning);
    if(high)scene(age,0,offset,true);
    const door=1-smootherstep(trip,0,.59)+smootherstep(trip,disembark,disembark+.29)*(1-smootherstep(trip,travelTime-.26,travelTime));
    if(returning){
      const ease=smootherstep(trip,travelTime-.47,travelTime);
      camera.position.lerp(easeEye,ease);camera.quaternion.slerp(easeRot,ease);
    }
    const gait=returning&&trip<1.78?smootherstep(trip,0,.36)*(1-smootherstep(trip,1.37,1.77)):door;
    phase+=dt*12*gait;
    head=yaw=high?(returning?PI*smootherstep(travelTime-trip,0,.32):0):-tower.angle+PI*(returning?1:smootherstep(trip,.64,1.78));
    pose(cat,gait,yaw);
    if(!returning&&trip>=travelTime){trip=-1;stop();pan=tilt=0;frame=0;}
    if(returning&&trip===0)return close();
  }
  function pose(cat,travel,angle,climb=0){
    root.rotation.y=PI-angle;
    cat.body.position.y=cat.height+.01*sin(age*3)+.013*travel*(1-cos(phase*2));
    cat.body.rotation.set(-climb,0,.035*travel*sin(phase));
    cat.head.rotation.set(climb*.44-(d>run-2&&down<0&&trip<0?.32*(1-smootherstep(turnLeft,0,.38)):0),.083*sin(age*2),.033*cos(age*2.14));
    cat.blink(age);
    cat.tail.rotation.set(-.29,0,.3+.33*sin(age*2.41));
    catFeet(cat,phase,down<0?travel:0);
    mark.visible=true;mark.position.set(0,.031,0);mark.rotation.x=-PI/2;
    mark.scale.set(.33,.52,1);mark.material.opacity=.27;
    lamp.position.copy(p);lamp.position.y+=3.54;
    lamp.intensity=trip<0?2.2:2.2*smootherstep(trip,disembark,travelTime);
  }
  function movementStep(dt,camera,cat,pedal,steer){
    let travel=0;
    // Leave the cat room to turn left after the show, even in portrait.
    const portrait=1-smootherstep(camera.aspect,.48,1.16),aimX=-.85-4.91*portrait;
    // Once the camera is back on the landing, turn before striding into
    // the chute. No input or markers are needed during the performance.
    if(landed&&down<0&&show.time>=curtain+.2){
      if(!turnLeft){easeEye.copy(camera.position);easeRot.copy(camera.quaternion);}
      advanceDial(dt);
      turnLeft+=dt;
      const distance=clamp((turnLeft-.24)*3.26,0,2.66);
      const f=smootherstep(distance,0,2.66);
      const t=distance/returnWay.getLength(),stride=smootherstep(turnLeft,0,.31);
      p.copy(returnWay.getPointAt(t));phase+=dt*stride*12;
      pose(cat,stride,T.MathUtils.lerp(yaw,-PI*.5,smootherstep(turnLeft,0,.31)));
      camera.position.set(-4.71+f*1.23,39.64-f*3.05,-5.68-f*9.49).multiplyScalar(scale);
      ball.set(T.MathUtils.lerp(aimX,-11.85,f),37.42-f*1.27,-24.56+f*8.99).multiplyScalar(scale);camera.lookAt(ball);
      const blend=1-smootherstep(turnLeft,.125,.69);
      camera.position.lerp(easeEye,blend);camera.quaternion.slerp(easeRot,blend);
      if(distance>=2.66){down=0;easeEye.copy(camera.position);easeRot.copy(camera.quaternion);}
      scene(age,d,0,!!lift,show);return;
    }
    if(down>=0){
      advanceDial(dt);
      down=min(1,down+dt/10.82);
      const brake=clamp((down-.92)/.08,0,1);
      const progress=down+.08*brake*brake*(1-brake);
      const start=2.66/returnWay.getLength(),t=start+(1-start)*(progress*.46+.54*smootherstep(progress,0,1));
      const pt=returnWay.getPointAt(t),look=returnWay.getPointAt(min(1,t+.021));
      const q=returnWay.getPointAt(max(0,t-.011)),v=returnWay.getTangentAt(t);
      p.copy(pt);pose(cat,.44,Math.atan2(v.x,-v.z),Math.asin(v.y));
      camera.position.copy(q).addScaledVector(v,-max(0,2.94-t*returnWay.getLength()));camera.position.y+=1.48;
      look.addScaledVector(v,3*smootherstep(down,.928,1));
      look.y+=1.24;camera.lookAt(look);
      const blend=1-smootherstep(down,0,.074);
      if(blend){camera.position.lerp(easeEye,blend);camera.quaternion.slerp(easeRot,blend);}
      // Keep the rider in shot as the lens crosses the first bend.
      if(portrait&&down<.15){
        tubeRot.copy(camera.quaternion);camera.lookAt(p.x,p.y+.91,p.z);
        const follow=smootherstep(down,0,.039)*(1-smootherstep(down,.072,.15));
        camera.quaternion.slerp(tubeRot,1-.79*portrait*follow);
      }
      scene(age,d,0,!!lift,show);
      if(down===1){
        // This is the same junction as the foot of the escalator. The lift
        // stays parked across the bridge until the visitor chooses it.
        held=!!(pedal||steer||stick?.force);waiting=true;settle=1;
        d=turnLeft=revealTime=pan=tilt=auto=pace=0;landed=false;show=null;down=-1;
        head=yaw=0;easeEye.copy(camera.position);easeRot.copy(camera.quaternion);
      }
      return;
    }
    if(!landed){
      if(!pedal&&!steer&&!stick?.force)held=false;
      const push=held||settle?0:stick?.force?stick.force*cos(stick.direction+pan):pedal;
      if(waiting&&(returning||push<-.36))return descend(camera);
      if(settle)held=!!(pedal||steer||stick?.force);
      if(settle||held)steer=0;
      if(steer&&!stick)pan+=steer*dt*1.9;
      // Once the cat steps on, the belt carries it all the way up.
      // Looking around, releasing, or dragging back cannot reverse a flight.
      if(push>(waiting?.32:.1)||d>0)auto=1;
      if(auto)waiting=false;
      const limit=min(8.35,2.36+2.25*d,1.98+2.7*(run-d));
      const start=d;
      pace=auto?damp(pace,limit,8.2,dt):0;
      d=min(run,d+dt*pace);
      travel=min(1,(d-start)/max(.001,dt*3))*(1-smootherstep(d,1.4,2.13)+smootherstep(d,run-3.6,run-2.25));
      phase+=dt*travel*12;
      if(d>run-8){pan=damp(pan,0,6,dt);tilt=damp(tilt,0,6,dt);}
      if(d>=run-.025){
        d=run;summit();
      }
    }
    const s=stepAt(d);
    // Even on auto-climb, ease back over two seconds for the final vista.
    revealTime=damp(revealTime,smootherstep(d,run-7,run),2.22,dt);
    const a=s.yaw;
    yaw+=turn(yaw,a)*(1-Math.exp(-15*dt));
    p.copy(s.p);
    const climb=Math.asin(s.v.y);
    settle=max(0,settle-dt);
    const pivot=smootherstep(settle,.2,1);
    if(settle){travel=.42*sin(PI*settle);phase+=dt*10;}
    pose(cat,travel,yaw+PI*.5*pivot,climb);
    const rear=stepAt(d-3.47).p;
    if(d<3.47)rear.z+=3.47-d;
    const bearing=Math.atan2(p.x-rear.x,rear.z-p.z);
    head+=turn(head,bearing)*(frame?1-Math.exp(-10*dt):1);
    const dir=head+pan;
    camera.position.set(p.x-3.47*sin(dir),p.y+1.43-.98*climb,p.z+3.47*cos(dir));
    ball.set(p.x+3.7*sin(dir),p.y+1.11+3.71*climb+5.5*sin(tilt),p.z-3.7*cos(dir));
    // Rise above the railing to frame the cat against the clock.
    const reveal=revealTime*(1-smootherstep(abs(pan),.03,.91));
    if(reveal){
      const loft=smootherstep(tilt,.12,.97);
      camera.position.lerp(new T.Vector3(-4.71+11.66*loft,39.64+18.36*loft,-5.68-11.61*loft).multiplyScalar(scale),reveal);
      ball.lerp(new T.Vector3(aimX*(1-loft),37.42+10*sin(tilt)+13.5*loft,-24.56+2.41*loft).multiplyScalar(scale),reveal);
    }
    if(landed)performance(dt,camera);
    else if(d>run-29){
      const hour=tower?.gallery?.clock?.hr??10;
      show??={hour:Math.floor(hour)};
      show.hr=T.MathUtils.lerp(hour,show.hour+5/6,smootherstep(d,run-29,run-11));
      show.seconds=-1;
    }else show=null;
    camera.lookAt(ball);
    if(settle){
      const mix=smootherstep(settle,0,1);
      camera.position.lerp(easeEye,mix);camera.quaternion.slerp(easeRot,mix);
    }
    scene(age,d,0,!!lift,show);
  }
  return {
    open,check,close,stop,
    get active(){return active;},get private(){return inside();},get angle(){return head+pan;},
    get title(){
      if(trip>=0||landed||settle||returning)return '';
      if(waiting)return 'Ride again';
      return auto||d>0?'':'Ride up';
    },
    action(){
      if(landed||trip>=0||settle||returning)return;
      auto=1;
    },
    pad(g){if(trip<0)stick=g;},
    release(){stick=null;},
    reverse(){if(waiting&&!settle&&!auto)returning=true;},
    scroll(v){
      if(v<0)this.action();
      else if(v>0)this.reverse();
    },
    pan(dx,dy){
      if(trip>=0||settle||landed)return;
      pan+=dx;tilt=clamp(tilt+dy,-1.27,1.21);
    },
    jump(){},
    pick(camera,x,y){
      if(waiting){
        const ray=new T.Raycaster();
        ray.setFromCamera({x,y},camera);
        const floor=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3());
        if(!floor||Math.abs(floor.x)>1.6)return;
        if(floor.z>p.z+.5)return this.reverse();
        if(floor.z>p.z-.5)return;
      }
      this.action();
    },
    update(dt,camera,cat,pedal,steer){
      age+=dt;camera.up.set(0,1,0);
      if(trip>=0)return ride(dt,camera,cat);
      const out=movementStep(dt,camera,cat,pedal,steer);
      frame++;
      return out;
    },
    render(renderer,camera){
      const {near,far}=camera;
      camera.near=.07;camera.far=124;camera.updateProjectionMatrix();
      try{
        renderer.render(root.parent,camera);
      }finally{camera.near=near;camera.far=far;camera.updateProjectionMatrix();}
    }
  };
}
