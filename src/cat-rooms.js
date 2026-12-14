import * as T from '../vendor/three.module.min.js';
import {visitGroup} from './rooms.js?v=38';
import {meridian,stepAt,run,returnWay,top} from './meridian.js?v=38';
import {shops} from './shop-rooms.js?v=38';
const {sin,cos,PI,abs,min,max}=Math,{lerp,clamp,damp,smootherstep}=T.MathUtils;
const turn=(a,b)=>Math.atan2(sin(b-a),cos(b-a));
const movement='clockwork';
export function catRooms(park,terrain,root,mark,water){
  const p=root.position,site=new T.Scene(),ball=new T.Vector3(),ray=new T.Raycaster();
  const tower=terrain.shops.find(d=>d.name==='Clock tower');
  const plans={clockwork:meridian,...shops},entries={clockwork:tower};
  for(const s of terrain.shops)if(s.parlour)entries[s.parlour]=s;
  const spaces=Object.fromEntries(Object.entries(plans).map(([id,b])=>[id,visitGroup(site,id,b,0)]));
  const key=new T.DirectionalLight(0xffdfaf,2.34);key.position.set(-10,29,9);
  const rim=new T.DirectionalLight(0xffc76b,1.72);rim.position.set(7,18,-22);
  const lamp=new T.PointLight(0xffdb9a,15,12);
  const sky=new T.HemisphereLight(0xfff4de,0x818aa3,1.33);
  site.add(key,rim,sky,lamp);site.background=new T.Color(0x13222f);
  let storeArm=4.16,revealTime=0,kind='',age=0,scene,d=0,yaw=0,head=0,tilt=0,auto=0,phase=0,jump=0,go=1,stick,pan=0,
    leaving=false,down=-1,target=null,frame=0,ready=false,boost=0;
  const towerMode=()=>kind===movement;
  function stop(){
    stick=null;target=null;auto=boost=0;
  }
  function open(id,entry=''){
    const gearbox=id===movement;
    kind=id;age=0;ready=false;leaving=false;down=-1;
    d=entry==='chimes'?run:entry==='gearwalk'?run*.51:0;
    if(entry)age=3;
    revealTime=entry==='chimes'?1:0;
    go=1;tilt=pan=frame=jump=0;stop();
    scene=spaces[id].prepare(true);
    site.fog=gearbox?new T.FogExp2(0x1a2632,.021):null;
    sky.intensity=gearbox?1.13:1.82;key.intensity=gearbox?2.29:1.73;
    rim.intensity=gearbox?1.76:.65;
    lamp.intensity=gearbox?16:3;
    site.add(root);
    for(const obj of water)obj.visible=false;
    if(gearbox){const s=stepAt(d);p.copy(s.p);head=yaw=s.yaw;}
    else{p.set(0,0,6.12);yaw=head=0;}
  }
  function close(){
    if(!kind)return;
    const entry=entries[kind],lift=towerMode();
    park.add(root);
    if(entry){
      const r=lift?3.38:5.54;
      p.set(entry.x+r*sin(entry.angle),entry.y+(lift?.192:.069),entry.z+r*cos(entry.angle));
      root.rotation.set(0,entry.angle,0);
    }
    spaces[kind].release();scene=null;kind='';stop();
    return PI-(entry?.angle||0);
  }
  function check(){
    if(kind)return;
    const lift=tower?.gallery?.sample(p.x,p.z,p.y);
    if(lift&&lift.r<.96)return movement;
    for(const id of Object.keys(shops)){
      const s=entries[id];if(!s||abs(p.y-s.y)>.4)continue;
      const x=p.x-s.x,z=p.z-s.z;
      if(abs(x)<.99&&z<3.45&&z>1.22)return id;
    }
  }
  function pose(cat,travel,angle,climb=0){
    root.rotation.y=PI-angle;
    cat.body.position.y=cat.height+.013*sin(age*3)+.043*travel*abs(sin(phase));
    cat.body.rotation.set(-climb,0,.035*travel*sin(phase));
    cat.head.rotation.set(climb*.44-(towerMode()&&d>run-2&&down<0?.32:0),.083*sin(age*2),.033*cos(age*2.14));
    cat.tail.rotation.set(-.29,0,.3+.33*sin(age*2.41));
    for(const {hip,sign,front} of cat.legs){
      hip.rotation.x=jump?-.72*front:.55*sign*sin(phase)*travel;
      hip.scale.y=jump?.74:1-.14*max(0,sign*cos(phase))*travel;
    }
    mark.visible=!jump;mark.position.set(0,.031,0);mark.rotation.x=-PI/2;
    mark.scale.set(.33,.52,1);mark.material.opacity=.27;
    lamp.position.copy(p);lamp.position.y+=2.74;
  }
  function movementStep(dt,camera,cat,pedal,steer){
    const elevator=age<2.55;
    let offset=0,travel=0;
    if(down>=0){
      const from=camera.position.clone(),orient=camera.quaternion.clone();
      down=min(1,down+dt/13.4);
      const t=down*.46+.54*smootherstep(down,0,1);
      const pt=returnWay.getPointAt(t),look=returnWay.getPointAt(min(1,t+.021));
      const q=returnWay.getPointAt(max(0,t-.011)),v=returnWay.getTangentAt(t);
      p.copy(pt);pose(cat,.44,Math.atan2(v.x,-v.z),Math.asin(v.y));
      camera.position.copy(q).addScaledVector(v,-max(0,2.94-t*returnWay.getLength()));camera.position.y+=1.48;
      if(down>.976)look.addScaledVector(v,3);
      look.y+=1.24;camera.lookAt(look);
      const blend=1-smootherstep(down,0,.051);
      if(blend){camera.position.lerp(from,blend);camera.quaternion.slerp(orient,blend);}
      scene(age,d,0);return down>=1;
    }
    if(elevator)offset=-11.8*(1-smootherstep(age,0,2.55));
    if(!elevator){
      if(steer&&!stick)pan+=steer*dt*1.9;
      const demand=stick?.force?stick.force*Math.cos(stick.direction):pedal;
      if(demand||steer)auto=0;
      const dir=auto||Math.sign(demand)*go;
      const amt=auto?1:abs(demand);
      const start=d;
      d=clamp(d+dt*dir*amt*(auto?10.2:boost>0?15.4:7.53),0,run);
      if(d===run||d===0)auto=0;
      if(d===0&&dir<0&&age>3.1)return true;
      travel=min(1,abs(start-d)/max(.001,dt*5));phase+=abs(d-start)*2.96;
      if(travel){pan=damp(pan,0,6,dt);tilt=damp(tilt,0,6,dt);}
    }
    const s=stepAt(d);
    // Even on auto-climb, ease back over two seconds for the final vista.
    revealTime=damp(revealTime,go>0?smootherstep(d,run-5,run):0,2.22,dt);
    const a=s.yaw+(go===1?0:PI);
    yaw+=turn(yaw,a)*(1-Math.exp(-15*dt));
    p.copy(s.p);p.y+=offset;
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
    if(elevator)ball.y+=2.56*(1-smootherstep(age,1.51,2.55));
    // Rise above the railing to frame the cat against the clock.
    const reveal=revealTime*(1-smootherstep(abs(pan),.03,.91));
    if(reveal){
      camera.position.lerp(new T.Vector3(-4.71,39.64,-5.68),reveal);
      ball.lerp(new T.Vector3(-.85,37.42+12*sin(tilt),-24.56),reveal);
    }
    camera.lookAt(ball);scene(age,d,offset);return false;
  }
  function storeStep(dt,camera,cat,pedal,steer){
    if(target){
      const x=target.x-p.x,z=target.z-p.z;
      if(Math.hypot(x,z)<.28)target=null;
      else yaw=Math.atan2(x,-z);
    }
    if(stick?.force)yaw=stick.heading;
    else if(!target)yaw+=steer*dt*2.64;
    const v=target?1:stick?.force||pedal,dist=v*dt*(boost?8:4.2);
    const beforeX=p.x,beforeZ=p.z;
    const x=p.x+sin(yaw)*dist,z=p.z-cos(yaw)*dist;
    if(scene.clear(x,p.z))p.x=x;
    if(scene.clear(p.x,z))p.z=z;
    const pad=Math.hypot(p.x,p.z-scene.padZ);
    p.y=.116*(1-smootherstep(pad,.53,.93))+(jump?7.4*jump*(.68-jump):0);
    if(dist&&p.x===beforeX&&p.z===beforeZ)target=null;
    if(p.z>7.23&&abs(p.x)<1.63)return true;
    if(dist){phase+=abs(dist)*3.8;pan=damp(pan,0,5,dt);tilt=damp(tilt,0,5,dt);}
    head+=turn(head,yaw)*(1-Math.exp(-8*dt));
    pose(cat,min(1,v),yaw);
    const a=head+pan;
    const ax=-sin(a),az=cos(a);
    // Rise above the cat before the lens would enter the carousel or
    // a display. Ease out again once the aisle behind the cat is clear.
    let reach=4.16;
    for(let r=.21;r<=4.16;r+=.19){
      if(!scene.sight(p.x+ax*r,p.z+az*r)){
        reach=Math.min(4.16,r+.11);break;
      }
    }
    storeArm=frame?min(reach+.12,damp(storeArm,reach,reach<storeArm?16:4,dt)):reach;
    const lift=smootherstep(4.16-storeArm,0,3.84);
    camera.position.set(p.x+ax*storeArm,2.04+lift*.7+p.y*.25,min(8.19,p.z+az*storeArm));
    camera.lookAt(p.x-ax*.65*storeArm,1.11+p.y*.29+4*sin(tilt),p.z-az*.65*storeArm);
    scene.animate(age,p);
    return leaving;
  }
  return {
    open,check,close,stop,
    get active(){return !!kind;},get angle(){return head+pan;},
    get title(){
      if(!towerMode())return scene.title(p);
      if(age<2.55||down>=0)return '';
      if(d>=run-.08)return 'Tube to street';
      if(d<.19&&go<0)return 'Ride down';
      return auto?'Stop here':go<0?'Downstairs':'Climb to the dial';
    },
    action(){
      if(!towerMode()){if(!scene.action(p))leaving=true;return;}
      if(down>=0||age<2.55)return;
      if(d>=run-.08){down=0;stop();}
      else if(d<.19&&go<0)leaving=true;
      else auto=auto?0:go;
    },
    pad(g){stick=g;auto=0;target=null;},
    release(){stick=null;},
    reverse(){auto=0;if(towerMode())go=-go;else yaw+=PI;pan=tilt=0;},
    scroll(v){if(v<0)boost=.54;else this.reverse();},
    pan(dx,dy){pan+=dx;tilt=clamp(tilt+dy,-1.27,1.21);},
    jump(){if(!jump&&!towerMode())jump=.68;},
    pick(camera,x,y){
      if(towerMode()){this.action();return;}
      ray.setFromCamera({x,y},camera);
      const dest=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),ball);
      if(dest&&scene.clear(dest.x,dest.z))target=dest.clone();
    },
    update(dt,camera,cat,pedal,steer){
      age+=dt;boost=max(0,boost-dt);jump=max(0,jump-dt);
      camera.up.set(0,1,0);
      const done=towerMode()?movementStep(dt,camera,cat,pedal,steer):storeStep(dt,camera,cat,pedal,steer);
      frame++;
      if(done||leaving)return close();
    },
    render(renderer,camera){
      const {near,far}=camera;
      camera.near=.07;camera.far=124;camera.updateProjectionMatrix();
      try{renderer.render(site,camera);}finally{camera.near=near;camera.far=far;camera.updateProjectionMatrix();}
    }
  };
}
