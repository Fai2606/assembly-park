import {foodFinder} from './food-attention.js';
import * as T from '../vendor/three.module.min.js';
import {beachHeight,lawn,roadSide,streetPlan} from './land.js?v=43.6';
import {projectRoad,inner,flyover,tube} from './city-plan.js?v=69';
import {treeHouse} from './access.js?v=54';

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
export function catAttention(scene,terrain,dairy){
  // These rooms are built after the first park scan, then destroyed on
  // exit. Index each completed deck once, including nested moving faces.
  const liftRoom=terrain.lift,crews=new WeakMap();
  function deckAt(p){
    if(dairy?.inside)return dairy.crewDeck;
    if(liftRoom&&(liftRoom.inHall||abs(p.x-liftRoom.x)<14&&
      abs(p.z-liftRoom.centerZ+1)<13&&abs(p.y-liftRoom.lower)<4))return liftRoom.crewDeck;
  }
  function crew(deck){
    let people=crews.get(deck);
    if(!people){
      people=[];
      deck.traverse(head=>{
        if(head.userData.alienFace)people.push({g:head.parent,head,deck,nested:true,base:new T.Vector3()});
      });
      crews.set(deck,people);
    }
    return people;
  }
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
  const food=foodFinder(scene,terrain,dairy);
  const eye=new T.Vector3(),goal=eye.clone(),plate={point:eye.clone()};
  // No. 53 is a walk-by invitation. Trigger around the red mat and
  // follow the double chevron above it, well short of the hollow tree.
  const {lowerX,lowerZ}=treeHouse;
  const lift={point:new T.Vector3(lowerX,lawn+3.97,lowerZ-1.22)};
  let noticed=false,recheck=0;
  let target,last,cooldown,hold,probe,horizontal,vertical,focus,listen,ear,beat,previous;
  const local=eye.clone(),basis=new T.Quaternion();
  let age,eyeX,eyeY,stretch,swivel,bank,deck;
  const expression={yaw:0,pitch:0,focus:0,eyeX:0,eyeY:0};
  function reset(cat,interrupted=false){
    if(!interrupted)noticed=false;
    recheck=0;
    cat?.ears.set();
    if(focus||eyeX||eyeY)cat?.lids?.(0);
    food.reset();expression.food=expression.alien=null;deck=null;age=eyeX=eyeY=swivel=bank=0;stretch=1;
    target=last=null;cooldown=.64;hold=probe=horizontal=vertical=focus=beat=previous=0;
    listen=1.44;ear=1;
  }
  function locate(subject){
    if(subject.local)subject.g.localToWorld(goal.copy(subject.local));
    else if(subject.point)goal.copy(subject.point);
    else if(subject.deck)subject.head.localToWorld(goal.set(0,.16,.17));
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
    if(subject.deck&&(!subject.head.visible||subject.deck!==deck||!deck.parent))return false;
    if(subject.g&&!subject.g.parent)return false;
    for(let node=subject.g;node;node=node.parent)if(!node.visible)return false;
    if(subject===plate&&shop?.slot.current!==plate.room)return false;
    if(subject.root&&(!subject.root.parent||shop&&shop.slot.root!==subject.root))return false;
    if(subject!==plate&&!subject.food&&shop)return false;
    locate(subject);
    const dx=goal.x-eye.x,dz=goal.z-eye.z,dy=goal.y-eye.y,d=hypot(dx,dz);
    if(d<.42||d>(subject.large?24:subject.animal?14.8:12))return false;
    if(dy< -3.1||dy>(subject.food?5.4:subject===lift?4.1:subject.animal?maxHeight(subject):3.1))return false;
    // A line of overlapping small spheres uses the existing collision
    // bins, including terrain and real walls. Stop at the target's skin.
    const margin=subject.food?subject.margin:subject.car?1.48:subject===plate?.33:subject.animal?clamp(subject.size*.4,.42,3.4):.42;
    const rayLength=hypot(d,dy);
    // For a giant, the visible chest is enough. Following the ray to
    // the crown would probe hundreds of empty cells beyond the neck.
    // Stop just outside a dairy worker exclusion radius (.91) in plan, including
    // the reach from their feet to their tilted eye line.
    const end=subject.deck&&dairy?.inside?rayLength*(1-1.16/d):subject.large?Math.min(rayLength-margin,15):rayLength-margin;
    for(let r=.23;r<end;r+=.205){
      const t=r/rayLength,x=eye.x+dx*t,y=eye.y+dy*t,z=eye.z+dz*t;
      if(shop){
        if(shop.slot.current?.sight&&!shop.slot.current.sight(shop.side(x,z)/shop.room.scale.x,shop.depth(x,z)/shop.room.scale.x))return false;
      }else if(subject.food){
        if(food.wall(subject,x,y,z))return false;
      }else if(subject.deck){
        if(dairy?.inside?dairy.wall(x,z,y,true):liftRoom.inHall?
          liftRoom.upperWall(x,y,z):liftRoom.lowerWall(x,z,y))return false;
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
      if(nearOnly&&(d2>7.84||(!item.animal&&!item.deck)||item===target||item.large))return;
      const ahead=dx*sx+dz*cz;
      if(ahead<(item.animal||item.deck ? .1 : .32)*Math.sqrt(d2))return;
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
      if(!road&&deck)for(const person of crew(deck))consider(person);
      for(const actor of actors)if(!road||actor.car)consider(actor);
      if(!road)for(const door of doorways)consider(door);
    }
    if(subject&&sight(subject,shop))return subject;
    if(other&&sight(other,shop))return other;
  }
  function update(cat,dt,seated,travel,road,shop,canLook,trot=0,turnYaw=0,walkPitch=0){
    const {head,ears,root}=cat;
    expression.food=expression.alien=expression.animal=null;expression.age=expression.distance=expression.height=0;
    if(!canLook){
      reset(cat,true);
      expression.yaw=expression.pitch=expression.focus=expression.eyeX=expression.eyeY=0;
      return expression;
    }
    beat+=dt;probe-=dt;cooldown-=dt;previous-=dt;
    let yaw=0,pitch=0,right=0,up=0;
    const crossing=road>.18;
    const heading=root.parent.rotation.y;
    sx=sin(heading);cz=cos(heading);
    const p=root.parent.position,x=lowerX-p.x,z=lowerZ-p.z,d2=x*x+z*z;
    deck=deckAt(p);
    if(target?.deck&&target.deck!==deck){target=null;cooldown=0;}
    if(last?.deck&&last.deck!==deck)last=null;
    if(d2>8.5**2)noticed=false;
    // The shoulder can be abreast of the sign even after the nose
    // has passed it. Skip the rear approach and every other deck.
    const near=!shop&&!crossing&&abs(p.y-lawn)<.6&&z<1.42&&d2<(target===lift?8.5:6.4)**2;
    recheck-=dt;
    const invite=near&&!noticed&&dt>0&&recheck<=0;
    head.getWorldPosition(eye);
    // A visible serving or local food display takes precedence over
    // incidental looks. The existing crossing and action locks still win.
    const edible=crossing?null:food.pick(dt,p,shop,eye,sx,cz,target,sight);
    if(target?.food&&!edible){target=null;cooldown=0;}
    if(target||cooldown<=0||invite||edible){
      // A face crossing the path may interrupt a distant view. Keep
      // the existing subject when two animals are already side by side.
      let newcomer=edible!==target?edible:null;
      if(invite&&!edible){
        recheck=.16;
        const dx=lift.point.x-eye.x,dz=lift.point.z-eye.z;
        if(dx*sx+dz*cz>-.42*hypot(dx,dz)&&sight(lift,shop)){
          newcomer=lift;
          noticed=true;
        }
      }
      if(!edible&&!newcomer&&target&&target!==lift&&probe<=0&&travel>.35&&!crossing&&!shop&&age>.65&&goal.distanceToSquared(eye)>16){
        newcomer=select(shop,false,true);
      }
      if(newcomer||(!target&&cooldown<=0)){
        target=newcomer||select(shop,crossing);
        // An animal keeps its identity through walking, sitting and
        // blinking. Vehicles merit a shorter check on a crossing.
        age=0;
        hold=target?.food?(target.fresh?12:3.65):target===lift?6.4:target?.deck?9.7:target?.animal?20+3.8*cos(beat*.77):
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
        const abandon=target===lift?!near:crossing&&!target.car;
        const behind=abs(a)>(crossing?1.36:target===lift?2.08:target.animal||target.deck||target.food?1.94:1.58);
        if(!visible||abandon||behind||d<.39||d>(target.food&&!target.fresh?7.45:target.large?24:target.animal?14.8:12.5)||hold<=0){
          if(target.food&&hold<=0)food.rest(target);
          last=target.food?null:target;target=null;previous=7;
          cooldown=abandon?.08:!visible?.47:behind?.77:1.83+.33*sin(beat*1.82);
        }else{
          // Resolve the bearing in the actual shoulder frame. Pitch and
          // yaw must not double up with a turn or tilt on a slope.
          head.parent.getWorldQuaternion(basis);
          local.subVectors(goal,eye).applyQuaternion(basis.invert());
          const bearing=atan2(local.x,local.z);
          const elevation=atan2(local.y,hypot(local.x,local.z));
          const limit=crossing?.59:1.21-.09*travel-(target===lift?.09:.33)*trot;
          const neck=clamp(bearing,-limit,limit);
          // The pupils land first. As the neck catches up they hold
          // a smaller eccentricity in the same direction.
          const lead=smoothstep(age,.069,.205);
          yaw=(neck-turnYaw)*lead;
          if(target.food)expression.food=target.g;
          if(target.deck)expression.alien=target.g;
          if(target.animal){
            expression.animal=target.g;expression.age=age;
            expression.distance=d;expression.height=goal.y-eye.y;
          }
          const tilt=clamp(-.88*elevation,target.animal||target.deck||target.food?-.69:target===lift?-.48:-.36,target.food?.34:.254);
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
    // Only the ear shells borrow the crossing rig. No road, gait or
    // sniff signal. Eyes lead, then both cups fan out and ease back.
    const wary=expression.alien&&!road&&!ears.covered;
    bank=damp(bank,wary ? .92*smoothstep(age,.09,.32) : 0,wary?14:7,dt);
    if(bank<.001)bank=0;
    else if(bank>.919)bank=.92;
    // One ear turns, waits, then relaxes more slowly. A little variation
    // in each hold keeps the alternating ears from marking a fixed beat.
    if(seated>.992&&!road&&!wary&&!ears.covered){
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
    ears.set(ear<0?swivel:0,ear>0?swivel:0,Math.max(road,bank),dt);
    return expression;
  }
  // Project only the active head and its accessories during the brief
  // cue. The camera and the pose are final when this is called.
  const box=new T.Box3(),view=new T.Matrix4();
  function notice(mark,camera,head,reduced){
    if(!camera||target!==lift||age>=.62){
      if(!mark.hidden)mark.hidden=true;
      return;
    }
    camera.updateMatrixWorld();
    head.getWorldPosition(local).project(camera);
    view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    const top=box.setFromObject(head).applyMatrix4(view).max.y;
    const y=(1-top)*innerHeight/2-8;
    mark.hidden=abs(local.x)>.98||abs(local.z)>1||y<24||y>innerHeight;
    if(mark.hidden)return;
    const rise=reduced?1:smoothstep(age,0,.12),leave=smoothstep(age,.46,.62);
    const scale=reduced?1:.48+.62*rise-.1*smoothstep(age,.12,.21)-.18*leave;
    mark.style.left=clamp((1+local.x)*innerWidth/2,12,innerWidth-12)+'px';
    mark.style.top=y+'px';
    mark.style.opacity=smoothstep(age,0,.052)*(1-leave);
    mark.style.transform=`translate(-50%,-100%) translateY(${reduced?0:7*(1-rise)-6*leave}px) scale(${scale})`;
  }
  reset();
  return {reset,update,notice};
}
