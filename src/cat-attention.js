import * as T from '../vendor/three.module.min.js';
import {beachHeight,lawn,roadSide,streetPlan} from './land.js?v=43.6';
import {projectRoad,inner,flyover,tube} from './city-plan.js?v=69';

const {abs,atan2,hypot,sin,cos}=Math;
const {clamp,smoothstep,damp}=T.MathUtils;

// Use the painted margins, not the much wider building exclusion zone.
// A roadway overhead (or the aquarium below) is a different walkable layer.
export function onCarriageway({x,y,z}){
  const matches=q=>q&&q.d<q.road.width-.42&&abs(y-(lawn+q.y+.096))<.116;
  const city=projectRoad(x,z,null,4.2);
  if(matches(city))return true;
  if(city&&(city.road===flyover||city.road===tube)&&matches(projectRoad(x,z,inner,inner.width)))return true;
  const h=beachHeight(x,z);
  if(abs(roadSide(x,z))<4.52&&abs(y-h-.089)<.032)return true;
  return abs(y-h-.064)<.047&&streetPlan.distance(x,z,3.24)<3.24;
}

// Take references to real actors once. The parked cat never searches a
// scene graph per tick. While following a subject, only its anchor moves.
export function catAttention(scene,terrain){
  const park=scene.getObjectByName('Parade scenery'),traffic=scene.getObjectByName('Street traffic');
  const actors=[];
  // A plinth or an enclosure can own an animal too. Index these once.
  // Never flatten an animated animal to its parent's local origin.
  park?.traverse(g=>{
    if(!g.userData.animal)return;
    const size=g.getWorldScale(new T.Vector3()).x;
    actors.push({g,animal:true,nested:g.parent!==park,head:g.getObjectByName('Head'),
      y:.64*size,size,large:size>3.6,base:new T.Vector3()});
  });
  for(const g of traffic?.children??[]){
    if(g.userData.seat||g.userData.roll)actors.push({g,y:g.userData.seat?.86:1.39,car:true});
  }
  const doorways=terrain.shops.filter(s=>s.parlour).map(s=>({
    g:s.shell,point:new T.Vector3(s.x+3.96*sin(s.angle),s.y+1.54,s.z+3.96*cos(s.angle))
  }));
  const eye=new T.Vector3(),goal=eye.clone(),plate={point:eye.clone()};
  let target,last,cooldown,hold,probe,horizontal,vertical,focus,listen,ear,beat,previous;
  const local=eye.clone(),basis=new T.Quaternion();
  let age,eyeX,eyeY,stretch,swivel;
  const expression={yaw:0,pitch:0,focus:0,eyeX:0,eyeY:0};
  function reset(cat){
    cat?.ears.set();
    if(focus||eyeX||eyeY)cat?.lids?.(0);
    age=eyeX=eyeY=swivel=0;stretch=1;
    target=last=null;cooldown=.64;hold=probe=horizontal=vertical=focus=beat=previous=0;
    listen=1.44;ear=1;
  }
  function locate(subject){
    if(subject.point)goal.copy(subject.point);
    else if(subject.head)subject.head.getWorldPosition(goal);
    else {subject.g.getWorldPosition(goal);goal.y+=subject.y;}
    if(subject.large){
      // Follow the line of the neck up from its footprint. Even if the
      // head is directly overhead, there is a stable direction to look.
      subject.g.getWorldPosition(subject.base);
      goal.x=.66*subject.base.x+.34*goal.x;
      goal.z=.66*subject.base.z+.34*goal.z;
    }
  }
  function sight(subject,shop){
    if(subject.g&&!subject.g.parent)return false;
    for(let node=subject.g;node;node=node.parent)if(!node.visible)return false;
    if(subject===plate&&shop?.slot.current!==plate.room)return false;
    if(subject!==plate&&shop)return false;
    locate(subject);
    const dx=goal.x-eye.x,dz=goal.z-eye.z,dy=goal.y-eye.y,d=hypot(dx,dz);
    if(d<.42||d>(subject.large?24:subject.animal?14.8:12))return false;
    if(dy< -3.1||dy>(subject.animal?maxHeight(subject):3.1))return false;
    // A line of overlapping small spheres uses the existing collision
    // bins, including terrain and real walls. Stop at the target's skin.
    const margin=subject.car?1.48:subject===plate?.33:subject.animal?clamp(subject.size*.4,.42,3.4):.42;
    const rayLength=hypot(d,dy);
    // For a giant, the visible chest is enough. Following the ray to
    // the crown would probe hundreds of empty cells beyond the neck.
    const end=subject.large?Math.min(rayLength-margin,15):rayLength-margin;
    for(let r=.23;r<end;r+=.205){
      const t=r/rayLength,x=eye.x+dx*t,y=eye.y+dy*t,z=eye.z+dz*t;
      if(shop){
        if(shop.slot.current?.sight&&!shop.slot.current.sight(shop.side(x,z)/shop.room.scale.x,shop.depth(x,z)/shop.room.scale.x))return false;
      }else if(terrain.cameraBlocked?.(x,y,z,.112,false,true,subject.g)||y<beachHeight(x,z)+.08)return false;
    }
    return true;
  }
  const maxHeight=item=>Math.max(3.1,4.5*item.size);
  let sx,cz;
  function select(shop,road,nearOnly=false){
    let best=Infinity,subject,second=Infinity,other;
    function consider(item){
      const p=item.nested?item.g.getWorldPosition(item.base):item.point??item.g.position;
      const dx=p.x-eye.x,dz=p.z-eye.z,d2=dx*dx+dz*dz;
      if(d2<.22||d2>(item.large?441:129)||abs(p.y-eye.y)>(item.large?item.size:3.4))return;
      if(nearOnly&&(d2>7.84||!item.animal||item===target||item.large))return;
      const ahead=dx*sx+dz*cz;
      if(ahead<(item.animal?.1:.32)*Math.sqrt(d2))return;
      const score=d2*(item.car&&road?.29:item.large?.32:item.point&&item!==plate?1.8:1)+(last===item&&previous>0?80:0);
      if(score>=second)return;
      for(let node=item.g;node;node=node.parent)if(!node.visible)return;
      if(score<best){
        second=best;other=subject;best=score;subject=item;
      }else{second=score;other=item;}
    }
    if(shop){
      const room=shop.slot.current;
      if(room?.padZ!=null){
        const [x,z]=shop.point(0,room.padZ);
        plate.point.set(x,shop.room.position.y+shop.room.scale.y*room.plate.height,z);
        plate.room=room;
        consider(plate);
      }
    }else{
      for(const actor of actors)if(!road||actor.car)consider(actor);
      if(!road)for(const door of doorways)consider(door);
    }
    if(subject&&sight(subject,shop))return subject;
    if(other&&sight(other,shop))return other;
  }
  function update(cat,dt,seated,travel,road,shop,canLook,trot=0,turnYaw=0,walkPitch=0){
    const {head,ears,root}=cat;
    expression.animal=null;expression.age=expression.distance=expression.height=0;
    if(!canLook){
      reset(cat);
      expression.yaw=expression.pitch=expression.focus=expression.eyeX=expression.eyeY=0;
      return expression;
    }
    beat+=dt;probe-=dt;cooldown-=dt;previous-=dt;
    let yaw=0,pitch=0,right=0,up=0;
    const crossing=road>.18;
    const heading=root.parent.rotation.y;
    sx=sin(heading);cz=cos(heading);
    if(target||cooldown<=0){
      head.getWorldPosition(eye);
      // A face crossing the path may interrupt a distant view. Keep
      // the existing subject when two animals are already side by side.
      let newcomer;
      if(target&&probe<=0&&travel>.35&&!crossing&&!shop&&age>.65&&goal.distanceToSquared(eye)>16){
        newcomer=select(shop,false,true);
      }
      if(!target||newcomer){
        target=newcomer||select(shop,crossing);
        // An animal keeps its identity through walking, sitting and
        // blinking. Vehicles merit a shorter check on a crossing.
        age=0;
        hold=target?.animal?20+3.8*cos(beat*.77):
          target?.car?(crossing?1.36:3.15):4.5+.9*cos(beat*.9);
        cooldown=.41;probe=target?.car?.108:.21;
      }
      if(target){
        const check=probe<=0;
        let visible=true;
        if(check){
          visible=sight(target,shop);
          probe=target.car?.108:.21;
        }else locate(target);
        const dx=goal.x-eye.x,dz=goal.z-eye.z;
        const d=hypot(dx,dz),a=atan2(dx*cz-dz*sx,dx*sx+dz*cz);
        age+=dt;hold-=dt;
        const abandon=crossing&&!target.car;
        const behind=abs(a)>(crossing?1.36:target.animal?1.94:1.58);
        if(!visible||abandon||behind||d<.39||d>(target.large?24:target.animal?14.8:12.5)||hold<=0){
          last=target;target=null;previous=7;
          cooldown=abandon?.08:!visible?.47:behind?.77:1.83+.33*sin(beat*1.82);
        }else{
          // Resolve the bearing in the actual shoulder frame. Pitch and
          // yaw must not double up with a turn or tilt on a slope.
          head.parent.getWorldQuaternion(basis);
          local.subVectors(goal,eye).applyQuaternion(basis.invert());
          const bearing=atan2(local.x,local.z);
          const elevation=atan2(local.y,hypot(local.x,local.z));
          const limit=crossing?.59:1.21-.09*travel-.33*trot;
          const neck=clamp(bearing,-limit,limit);
          // The pupils land first. As the neck catches up they hold
          // a smaller eccentricity in the same direction.
          const lead=smoothstep(age,.069,.205);
          yaw=(neck-turnYaw)*lead;
          if(target.animal){
            expression.animal=target.g;expression.age=age;
            expression.distance=d;expression.height=goal.y-eye.y;
          }
          const tilt=clamp(-.88*elevation,target.animal?-.69:-.36,.254);
          pitch=(tilt-walkPitch)*lead;
          right=.19*Math.tanh(4.4*(bearing-horizontal-turnYaw)+1.15*sin(bearing));
          up=.165*Math.tanh(3.15*(elevation+vertical+walkPitch)+.9*sin(elevation));
        }
      }
    }
    // Rapid eye fixation, slower neck movement and a softer return.
    // These values affect only the face, never heading or the lens.
    const response=target?8.4:6.4;
    horizontal=damp(horizontal,yaw,response,dt);
    vertical=damp(vertical,pitch,response*.92,dt);
    focus=damp(focus,target?1:0,target?16:response,dt);
    eyeX=damp(eyeX,right,target?35:11,dt);
    eyeY=damp(eyeY,up,target?19:11,dt);
    if(!target&&focus<.0002)focus=horizontal=vertical=eyeX=eyeY=0;
    expression.yaw=horizontal;expression.pitch=vertical;expression.focus=focus;
    expression.eyeX=eyeX;expression.eyeY=eyeY;
    // One ear turns, waits, then relaxes more slowly. A little variation
    // in each hold keeps the alternating ears from marking a fixed beat.
    if(seated>.992&&!road&&!ears.covered){
      listen-=dt;
      if(listen<=0){
        const t=-listen/stretch;
        swivel=smoothstep(t,0,.59)*(1-smoothstep(t,1.73,2.48));
        if(t>=2.48){
          ear=-ear;listen=5.36+1.22*cos(beat*1.76);
          stretch=1+.13*sin(beat*1.07);
        }
      }
    }else{
      listen=1.44;
      swivel=ears.covered?0:damp(swivel,0,11,dt);
      if(swivel<.001)swivel=0;
    }
    ears.set(ear<0?swivel:0,ear>0?swivel:0,road);
    return expression;
  }
  reset();
  return {reset,update};
}
