import * as T from '../vendor/three.module.min.js';
import {visitGroup} from './rooms.js?v=38';
import {meridian,stepAt,run,returnWay,scale} from './meridian.js?v=43.6';
import {clockLift,travelTime,transfer,disembark} from './clock-lift.js?v=43.6';
const {sin,cos,PI,abs,min,max}=Math,{clamp,damp,smootherstep}=T.MathUtils;
const turn=(a,b)=>Math.atan2(sin(b-a),cos(b-a));
const movement='clockwork';
export function catRooms(park,terrain,root,mark,water){
  const p=root.position,site=new T.Scene(),ball=new T.Vector3();
  const tower=terrain.shops.find(d=>d.name==='Clock tower');
  const slot=visitGroup(site,movement,g=>meridian(g,tower?.gallery?.clock),0);
  const lift=tower?.gallery?clockLift(park,site,tower):null;
  const key=new T.DirectionalLight(0xffdfaf,2.34);key.position.set(-10,29,9);
  const rim=new T.DirectionalLight(0xffc76b,1.72);rim.position.set(7,18,-22);
  const lamp=new T.PointLight(0xffdb9a,15,12);
  const sky=new T.HemisphereLight(0xfff4de,0x818aa3,1.33);
  site.add(key,rim,sky,lamp);site.background=new T.Color(0x13222f);
  site.fog=new T.FogExp2(0x1a2632,.021);sky.intensity=1.13;
  let revealTime=0,active=false,age=0,scene,d=0,yaw=0,head=0,tilt=0,auto=0,phase=0,go=1,stick,pan=0,
    down=-1,frame=0,boost=0,trip=-1,returning=false,turnLeft=0,walkLeft=false;
  const inside=()=>root.parent===site;
  const easeEye=new T.Vector3(),easeRot=new T.Quaternion();
  function stop(){stick=null;auto=boost=0;}
  function open(id,entry='',camera){
    if(id!==movement)return;
    active=true;age=0;down=-1;walkLeft=returning=false;turnLeft=0;
    d=entry==='chimes'||entry==='rooster'?run:entry==='gearwalk'?run*.51:0;
    revealTime=d===run?1:0;
    go=1;pan=frame=0;tilt=entry==='rooster'?.97:0;stop();
    trip=!entry&&lift&&camera?0:-1;
    if(trip===0){
      lift.start(p,camera);head=yaw=-tower.angle;scene=null;
      return;
    }
    scene=slot.prepare(true);site.add(root);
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
    trip=travelTime;returning=true;stop();easeEye.copy(camera.position);easeRot.copy(camera.quaternion);
  }
  function ride(dt,camera,cat){
    trip=clamp(trip+dt*(returning?-1:1),0,travelTime);
    const high=trip>=transfer;
    if(!scene)scene=slot.prepare(high);
    if(high!==inside()){
      (high?site:park).add(root);
      if(high)for(const obj of water)obj.visible=false;
    }
    const offset=lift.render(trip,p,camera,returning);
    if(high)scene(age,0,offset,trip<travelTime);
    const door=1-smootherstep(trip,0,.59)+smootherstep(trip,disembark,disembark+.29)*(1-smootherstep(trip,travelTime-.26,travelTime));
    if(returning){
      const ease=smootherstep(trip,travelTime-.47,travelTime);
      camera.position.lerp(easeEye,ease);camera.quaternion.slerp(easeRot,ease);
    }
    phase+=dt*14;
    head=yaw=high?(returning?PI:0):-tower.angle+PI*(returning?1:smootherstep(trip,.64,1.78));
    pose(cat,door,yaw);
    if(!returning&&trip>=travelTime){trip=-1;lift.hide();go=1;pan=tilt=0;frame=0;}
    if(returning&&trip===0)return close();
  }
  function pose(cat,travel,angle,climb=0){
    root.rotation.y=PI-angle;
    cat.body.position.y=cat.height+.013*sin(age*3)+.043*travel*abs(sin(phase));
    cat.body.rotation.set(-climb,0,.035*travel*sin(phase));
    cat.head.rotation.set(climb*.44-(d>run-2&&down<0&&trip<0?.32:0),.083*sin(age*2),.033*cos(age*2.14));
    cat.tail.rotation.set(-.29,0,.3+.33*sin(age*2.41));
    for(const {hip,sign,front} of cat.legs){
      hip.rotation.x=.55*sign*sin(phase)*travel;
      hip.scale.y=1-.14*max(0,sign*cos(phase))*travel;
    }
    mark.visible=true;mark.position.set(0,.031,0);mark.rotation.x=-PI/2;
    mark.scale.set(.33,.52,1);mark.material.opacity=.27;
    lamp.position.copy(p);lamp.position.y+=2.74;
  }
  function movementStep(dt,camera,cat,pedal,steer){
    let travel=0;
    // The left branch starts on the same landing. Walk the cat to the first
    // hoop, then let the pneumatic stair carry it the rest of the way.
    const left=stick?.force?-stick.force*sin(stick.direction):-steer;
    if(d>=run-.08&&down<0&&(left>.18||walkLeft||turnLeft>0)){
      if(!turnLeft){easeEye.copy(camera.position);easeRot.copy(camera.quaternion);}
      // Commit on the first deliberate left input, even when the player
      // lifts a finger halfway through the bend.
      walkLeft=true;
      const move=1;
      turnLeft=clamp(turnLeft+dt*move*3.63,0,2.66);
      const f=smootherstep(turnLeft,0,2.66);
      const t=turnLeft/returnWay.getLength();
      p.copy(returnWay.getPointAt(t));phase+=dt*move*12;
      pose(cat,abs(move),-PI*.5*smootherstep(turnLeft,0,.71));
      camera.position.set(-4.71+f*1.23,39.64-f*3.05,-5.68-f*9.49).multiplyScalar(scale);
      ball.set(-.85-11*f,37.42-f*1.27,-24.56+f*8.99).multiplyScalar(scale);camera.lookAt(ball);
      const blend=1-smootherstep(turnLeft,0,1.68);
      camera.position.lerp(easeEye,blend);camera.quaternion.slerp(easeRot,blend);
      if(turnLeft>=2.66){down=0;stop();easeEye.copy(camera.position);easeRot.copy(camera.quaternion);}
      scene(age,d,0);return false;
    }
    if(down>=0){
      down=min(1,down+dt/10.82);
      const start=2.66/returnWay.getLength(),t=start+(1-start)*(down*.46+.54*smootherstep(down,0,1));
      const pt=returnWay.getPointAt(t),look=returnWay.getPointAt(min(1,t+.021));
      const q=returnWay.getPointAt(max(0,t-.011)),v=returnWay.getTangentAt(t);
      p.copy(pt);pose(cat,.44,Math.atan2(v.x,-v.z),Math.asin(v.y));
      camera.position.copy(q).addScaledVector(v,-max(0,2.94-t*returnWay.getLength()));camera.position.y+=1.48;
      look.addScaledVector(v,3*smootherstep(down,.928,1));
      look.y+=1.24;camera.lookAt(look);
      const blend=1-smootherstep(down,0,.074);
      if(blend){camera.position.lerp(easeEye,blend);camera.quaternion.slerp(easeRot,blend);}
      scene(age,d,0);return down>=1;
    }
    {
      if(steer&&!stick)pan+=steer*dt*1.9;
      const demand=stick?.force?stick.force*Math.cos(stick.direction):pedal;
      if(demand||steer)auto=0;
      const dir=auto||Math.sign(demand)*go;
      const amt=auto?1:abs(demand);
      const start=d;
      d=clamp(d+dt*dir*amt*(auto?10.2:boost>0?15.4:7.53),0,run);
      if(d===run||d===0)auto=0;
      if(d===0&&dir<0&&age>.32)return true;
      travel=min(1,abs(start-d)/max(.001,dt*5));phase+=abs(d-start)*2.96;
      if(travel){pan=damp(pan,0,6,dt);tilt=damp(tilt,0,6,dt);}
    }
    const s=stepAt(d);
    // Even on auto-climb, ease back over two seconds for the final vista.
    revealTime=damp(revealTime,go>0?smootherstep(d,run-5,run):0,2.22,dt);
    const a=s.yaw+(go===1?0:PI);
    yaw+=turn(yaw,a)*(1-Math.exp(-15*dt));
    p.copy(s.p);
    const climb=Math.asin(s.v.y)*go;
    pose(cat,travel,yaw,climb);
    const rear=stepAt(d-3.47*go).p;
    if(d<3.47&&go>0)rear.z+=3.47-d;
    if(d>run-3.47&&go<0)rear.z-=d-run+3.47;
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
      ball.lerp(new T.Vector3(-.85+.85*loft,37.42+10*sin(tilt)+13.5*loft,-24.56+2.41*loft).multiplyScalar(scale),reveal);
    }
    camera.lookAt(ball);scene(age,d,0);return false;
  }
  return {
    open,check,close,stop,
    get active(){return active;},get private(){return inside();},get angle(){return head+pan;},
    get title(){
      if(trip>=0||down>=0||d>=run-.08)return '';
      if(d<.19&&go<0)return 'Ride down';
      return auto?'Stop here':go<0?'Downstairs':'Climb to the dial';
    },
    action(){
      if(down>=0||trip>=0)return;
      if(d>=run-.08){walkLeft=true;return;}
      auto=auto?0:go;
    },
    pad(g){stick=g;auto=0;},
    release(){stick=null;},
    reverse(){auto=0;go=-go;pan=tilt=0;},
    scroll(v){if(v<0)boost=.54;else this.reverse();},
    pan(dx,dy){pan+=dx;tilt=clamp(tilt+dy,-1.27,1.21);},
    jump(){},
    pick(camera,x,y){
      if(d>=run-.08){if(x<.12)walkLeft=true;return;}
      this.action();
    },
    update(dt,camera,cat,pedal,steer){
      age+=dt;boost=max(0,boost-dt);camera.up.set(0,1,0);
      if(trip>=0)return ride(dt,camera,cat);
      const done=movementStep(dt,camera,cat,pedal,steer);
      frame++;
      if(done)return descend(camera);
    },
    render(renderer,camera){
      const {near,far}=camera;
      camera.near=.07;camera.far=124;camera.updateProjectionMatrix();
      try{renderer.render(site,camera);}finally{camera.near=near;camera.far=far;camera.updateProjectionMatrix();}
    }
  };
}
