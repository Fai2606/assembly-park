import { courtFloor, courtClear, passageWall, courtY, courtZ } from './sphinx-works.js?v=54';
import {shuffled} from './handoff.js?v=53';
import {streetShops} from './high-street.js?v=54';
import {catRooms} from './cat-rooms.js?v=54';
import * as T from '../vendor/three.module.min.js';
import { chutes,inRoom,nearSteps,slideFloor,slidePick,slideRide,slideExit,slideBack } from './playroom.js?v=54';
import { catWalk } from './catwalk.js?v=47';
import { solo } from './clubhouse.js?v=54';
import { dairyVisit } from './dairy.js?v=54';
import { travelFraction,followLag,followDrag } from './motion.js?v=32.8';
import { joint, coats } from './kittens.js?v=54';
import { playableCat } from './bobtail.js?v=54';
import { swimRing } from './menagerie.js?v=54';
import { kiteRide } from './kite.js?v=54';
import { lake } from './track.js?v=13';
import { pool,poolRadius,lawn,roadSide,streetPlan,beachHeight,outsideDeck } from './land.js?v=43.6';
import { stairs,wheelGate,treeHouse,slideSteps,slideX,accessFloor,boarding } from './access.js?v=54';

const {sin,cos,PI,abs,max,min}=Math;
const {damp,clamp,lerp}=T.MathUtils;
export function createCat(scene,terrain,car){
  const root=joint(scene),p=root.position;
  root.name='Park cats';root.visible=false;
  const cats=coats.map((_,k)=>playableCat(root,k));
  const shortTail=playableCat(root,coats.length);
  cats.push(shortTail);
  for(const cat of cats)cat.root.visible=false;
  const mark=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({
    color:0x45334b,transparent:true,depthWrite:false,side:T.DoubleSide
  }));
  root.add(mark);
  const tube=joint(root);tube.name='Swim ring';tube.visible=false;
  swimRing(tube,.377,.566,.103,0xe55937);
  const ripples=Array.from({length:3},()=>{
    const ring=new T.Mesh(new T.RingGeometry(.947,1,32),new T.MeshBasicMaterial({
      color:0xc6f8f5,transparent:true,depthWrite:false,side:T.DoubleSide
    }));
    ring.rotation.x=-PI/2;ring.renderOrder=3;root.add(ring);return ring;
  });
  const drawCoat=shuffled(cats.length);
  let cat=cats[0],yaw=0,speed=0,turn=0,rise=0,clock=0,phase=0;
  let ledge=null,dash=null,back=0,lag=0;
  let swimming=false,air=false,buffer=0,squash=0,eyeY=0,arm=4.2,lean=0;
  const size=.76;
  for(const model of cats)model.root.scale.setScalar(size);
  const surface=(x,z)=>poolRadius(x,z)<1?pool.level:lake.level;
  const flotation=(x,z)=>surface(x,z)-.641*size;
  const normal=new T.Vector3();
  const tents=terrain.shops.filter(s=>s.tent);
  const homes=tents.filter(t=>t.tent.home);
  function cottageWall(x,y,z,r,lens=false){
    for(const t of homes){
      if(y<t.y-.55||y>t.y+5.6||abs(x-t.x)>t.tent.radius+1||abs(z-t.z)>t.tent.radius+1)continue;
      if(t.tent.home.hit(x,y,z,r,lens))return true;
    }
    return false;
  }
  const lift=terrain.lift;
  const dairy=dairyVisit(scene,terrain.saucer,root,mark);
  const towers=terrain.towers,garden=terrain.greenhouse;
  const belfry=terrain.shops.find(d=>d.name==='Clock tower')?.gallery;
  const street=streetShops(scene,terrain.shops);
  const chambers=catRooms(scene,terrain,root,mark,[tube,...ripples]);
  function nearTower(x=p.x,z=p.z){
    return towers.find(t=>abs(x-t.x)<(t.party?21:18)&&abs(z-t.z)<(t.party?21:18));
  }
  function towerAction(){
    if(air)return;
    const walk=belfry?.action(p)??garden.action(p);
    if(walk)return walk;
    const t=nearTower();
    if(!t)return;
    const d=t.depth(p),a=abs(t.side(p));
    if(abs(p.y-t.lower)<.24){
      const front=t.front??5.21;
      if(d>front-.27&&d<front+5.27&&a<3.43)return {title:'Enter',path:[t.point(front+1.08),t.point(t.foyer??front-2.02)]};
      if(d>1&&d<=front-.27&&a<2.48)return {title:t.label,path:[t.point(2.69),t.point(1.11)]};
    }else if(abs(p.y-t.upper)<.24){
      if(t.revolving&&Math.hypot(a,d)<6.96){
        // Once the floor has turned, walk around the fixed lift core
        // instead of asking the cat to cross through it.
        const path=[],angle=Math.atan2(t.side(p),-d);
        const count=Math.ceil(abs(angle)/.49);
        for(let i=0;i<count;i++){
          const u=angle*(1-i/count);
          path.push(t.point(-3.89*cos(u),3.89*sin(u)));
        }
        path.push(t.point(-3.61),t.point(-1.11));
        return {title:'Ride down',path};
      }
      if(t.cinema&&d<-2.28&&!t.inPlace(p))return {title:'Front row',path:[t.point(t.frontRow)]};
      if(d<-1&&d>(t.party?t.dance-1.26:t.cinema?t.frontRow-1:-4.99)&&a<2.53){
        return {title:'Ride down',path:[t.point(-2.66),t.point(-1.11)]};
      }
    }
  }
  function carryDeck(){
    const t=nearTower();
    if(!t?.revolving||air||route.active||abs(p.y-t.upper)>.16)return;
    const x=p.x-t.x,z=p.z-t.z,r=Math.hypot(x,z);
    if(r<2.75||r>6.96)return;
    const a=t.spin*T.MathUtils.smoothstep(r,2.75,3.52);
    p.x=t.x+x*cos(a)+z*sin(a);p.z=t.z+z*cos(a)-x*sin(a);
    bearing-=a;yaw-=a;
    if(aim!==null)aim-=a;
  }
  const kite=kiteRide(root,terrain);
  function launch(){
    cancel();speed=buffer=rise=0;ledge=null;air=true;
    mark.visible=tube.visible=false;kite.begin();
  }
  let riding=null,liftOccupied=false,danceReady=true;
  function enterLift(){
    if(riding)return;
    const t=nearTower();
    if(!air&&t){
      const d=t.depth(p),side=t.side(p),up=abs(p.y-t.lower)<.16;
      if(t.party&&abs(p.y-t.upper)<.15){
        const r=Math.hypot(side,d-t.dance);
        if(r>1.46)danceReady=true;
        if(danceReady&&r<.69){
          danceReady=false;
          cancel();speed=rise=buffer=bodyLag=0;ledge=null;
          riding={dance:solo(t,root,yaw,bearing),t:0};
          return;
        }
      }
      if((up||abs(p.y-t.upper)<.17)&&abs(side)<.85&&abs(d)<1.42&&d*(up?1:-1)>.8){
        cancel();speed=buffer=rise=bodyLag=0;ledge=null;
        looking=dragBearing=false;tilt=0;
        t.ride=riding={tower:t,t:0,start:p.clone(),up,angle:yaw};
        return;
      }
    }
    if(!lift)return;
    // The landing is shared by both floors. Stepping out re-arms it,
    // so staying on the platform (or jumping on it) never sends us back.
    if(!lift.contains(p.x,p.z)){liftOccupied=false;return;}
    if(liftOccupied||air||abs(p.x-lift.x)>1.6||p.z>lift.z+1.67)return;
    if(Math.min(abs(p.y-lift.lower),abs(p.y-lift.upper))>.22)return;
    liftOccupied=true;
    cancel();
    speed=buffer=rise=0;ledge=null;
    const up=p.y<lift.upper-.22;
    riding={t:0,start:p.clone(),end:up?lift.upper:lift.lower,angle:yaw};
    tilt=0;
  }
  function rideLift(dt){
    const ride=riding;
    ride.t+=dt;
    if(ride.tower){
      const {tower:t,start,up}=ride;
      const center=T.MathUtils.smoothstep(ride.t,0,.61);
      const move=travelFraction((ride.t-.83)/3.9,.21,.23);
      ride.leaving=move>=.99;
      const exit=travelFraction((ride.t-5.04)/1.22,.21,.31);
      const [x,z]=t.point((up?t.landing:3.47)*exit);
      const stride=Math.hypot(p.x-lerp(start.x,x,center),p.z-lerp(start.z,z,center));
      phase+=stride*3.82;
      p.set(lerp(start.x,x,center),lerp(start.y,up?t.upper:t.lower,move),lerp(start.z,z,center));
      eyeY=p.y;
      yaw=bearing=ride.angle+angle(ride.angle,(up?0:PI)-t.angle)*T.MathUtils.smoothstep(ride.t,0,.54);
      if(exit>=1){
        safe.copy(p);riding=t.ride=null;cancel();speed=buffer=rise=0;
      }
      return stride;
    }
    const centre=T.MathUtils.smoothstep(ride.t,0,.61);
    const move=T.MathUtils.smootherstep(ride.t,.61,3.26);
    p.set(lerp(ride.start.x,lift.x,centre),lerp(ride.start.y,ride.end,move),lerp(ride.start.z,lift.z,centre));
    yaw=bearing=ride.angle+angle(ride.angle,PI)*T.MathUtils.smoothstep(ride.t,.16,1.13);
    lift.setHeight(p.y);
    if(move===1){
      safe.copy(p);riding=null;cancel();speed=buffer=rise=0;
    }
  }
  const deckDistance=(x,z)=>Math.hypot(x-treeHouse.x,z-treeHouse.z);
  const onTree=()=>p.y>treeHouse.y-1&&deckDistance(p.x,p.z)<treeHouse.radius;
  function liftStop(){
    if(air)return null;
    if(onTree())return deckDistance(p.x,p.z)>treeHouse.landing-.74?'tree':null;
    if(abs(p.y-lawn)<.6&&Math.hypot(p.x-treeHouse.lowerX,p.z-treeHouse.lowerZ)<3.2)return 'treetop';
    return null;
  }
  function floor(x,z,exact=false) {
    const secret=courtFloor(x,z,p.y);if(secret!=null)return secret;
    const ramp=terrain.carousel?.floor(x,z);
    if(ramp!=null)return ramp;
    if(dairy.inside)return dairy.h;
    if(riding?.tower)return p.y;
    const landing=street.floor(x,z,p.y);if(landing!=null)return landing;
    const step=belfry?.sample(x,z,p.y,exact);
    if(step)return step.y;
    const gardenFloor=garden.floor(x,z,p.y,exact);
    if(gardenFloor!=null)return gardenFloor;
    const towerFloor=nearTower(x,z)?.floor(x,z,p.y,exact);
    if(towerFloor!=null)return towerFloor;
    if(lift&&abs(x-lift.x)<14&&abs(z-lift.centerZ+1)<13){
      if(riding&&lift.contains(x,z))return p.y;
      if(p.y>=lift.upper-.18&&p.y<lift.upper+6.2&&abs(x-lift.x)<9.25&&abs(z-lift.centerZ)<9.25)return lift.upper;
      if(p.y<lift.lower+4)return lift.lower;
    }
    if(p.y>treeHouse.y-1&&deckDistance(x,z)<treeHouse.radius)return treeHouse.y+.137;
    const pit=slideFloor(x,z,p.y);
    if(pit!=null)return pit;
    for(const t of tents)if(abs(p.y-t.y)<4&&(x-t.x)**2+(z-t.z)**2<t.tent.radius**2)return t.y+.137;
    const r=poolRadius(x,z);
    if(r<1)return lawn-1.32*(1-T.MathUtils.smoothstep(r,.73,1));
    const deck=accessFloor(x,z,p.y,exact);
    if(deck!=null)return deck;
    const h=beachHeight(x,z);
    if(abs(roadSide(x,z))<5.16)return h+.089;
    // The inland avenues have a separate raised surface and painted edges.
    // Keep paws on the paint without bobbing the body at each centre dash.
    const d=streetPlan.distance(x,z,3.68);
    if(d>=3.68)return h;
    return h+(exact&&(d<.1||abs(d-3.24)<.1)?.101:.064);
  }
  const route=catWalk(scene,p,terrain.shops,(x,z)=>max(floor(x,z),flotation(x,z)));
  // Optional in-world portraits, released by the first movement or pan.
  const portraits={
    front:{angle:0},side:{angle:.63},profile:{angle:1.15,full:true},
    right:{angle:-1.36,full:true},back:{angle:-2.25,full:true,high:true}
  };
  const portraitTarget=new T.Vector3();
  let portrait=0,bearing=0,tilt=0,joystick=null,aim=null;
  let coast=0,lastDash=-Infinity,looking=false,dragBearing=false,bodyLag=0;
  const angle=(from,to)=>Math.atan2(sin(to-from),cos(to-from));
  function faceView(){
    if(!looking)return;
    bodyLag=angle(0,angle(yaw,bearing)+bodyLag);
    yaw=bearing;looking=dragBearing=false;coast=0;
  }
  function cancel(){
    portrait=0;
    route.stop();aim=null;joystick=null;turn=back=coast=0;dash=null;
  }
  function change(coat){
    cat.root.scale.setScalar(size);
    cat.root.visible=false;
    cat=cats[drawCoat(coat==='bobtail'?cats.indexOf(shortTail):coat==='ginger'?0:-1)];
    cat.root.visible=true;
  }
  let sliding=null,returning=false;
  function goToPool(){
    cancel();speed=0;
    const points=[];
    if(p.x<=slideSteps.x)points.push([slideSteps.x-.15,37]);
    points.push([Math.max(slideSteps.x,p.x),37],[slideX+2.65,37]);
    route.follow(points);
  }
  function goToSlide(s){
    cancel();speed=0;
    route.follow([[slideX+2.46,p.z],[slideX+2.46,s.lane],[slideX-1.89,s.lane]]);
  }
  // Every facade has a local +Z side. Test the actual pavement and a
  // short step towards the door before placing the walker on a busy street.
  function doorstep(a){
    const u=sin(a.angle),v=cos(a.angle),d0=a.front-a.centre;
    const x=a.x+u*d0,z=a.z+v*d0;
    const distance=a.id===53?5.6:a.id===77?5:a.legacy?3.17:4.35;
    let fallback=null;
    for(const dx of [0,1.06,-1.06,2.12,-2.12,3.18,-3.18,4.24,-4.24]){
      for(const d of [distance,distance-.9,distance+1.1,2.02,5.82,7.22]){
        const px=x+d*u+dx*v,pz=z+d*v-dx*u;
        p.set(px,lawn,pz);
        p.y=floor(px,pz,true);
        if(!Number.isFinite(p.y)||p.y<flotation(px,pz)||!clear(px,pz))continue;
        const angle=Math.atan2(x-px,pz-z);
        if(!fallback)fallback=[px,p.y,pz,angle];
        if(clear(px+.6*sin(angle),pz-.6*cos(angle))){
          yaw=angle;return;
        }
      }
    }
    if(fallback){p.set(...fallback);yaw=fallback[3];return;}
    // Keep the last safe position if the entire approach is obstructed.
    p.copy(safe);
  }
  function visit(which,arrival){
    chambers.close();
    dairy.reset();
    for(const tower of towers)tower.release();
    if(riding?.tower)riding.tower.ride=null;
    riding?.dance?.reset();
    danceReady=true;
    riding=null;liftOccupied=false;kite.reset();
    for(const model of cats)model.root.scale.setScalar(size);
    if(lift)lift.setHeight(lift.lower);
    sliding=null;root.rotation.x=0;
    const site=typeof which==='object'?which:null;
    if(site)which=({56:'slides',79:'steps',80:'gate'})[site.id]??'doorstep';
    const a=which==='steps'?stairs:which==='gate'?wheelGate:which==='slides'?slideSteps:null;
    yaw=a?-a.angle:terrain.spawn.a;
    const [x,z]=a?a.point(0,a===slideSteps?-1.36:-3.22):[terrain.spawn.x+sin(yaw)*6.72,terrain.spawn.z-cos(yaw)*6.72];
    const stop={tree:[treeHouse.lowerX,treeHouse.lowerZ],bear:[72,31],shops:[83.14,105.4],toyfront:[59.02,105.4],sphinx:[pool.x,pool.z+34],lagoon:[pool.x,pool.z+2.18],pyramid:[-9,-76],base:[-9,-97.9]}[which];
    const parlour=terrain.shops.find(d=>d.parlour&&d.parlour===which);
    const tent=terrain.shops.find(d=>d.tent&&d.tent.stop===which);
    const clock=['clock','chimes','clockstairs','gearwalk','rooster'].includes(which)&&terrain.shops.find(d=>d.name==='Clock tower');
    const tower=towers.find(t=>t.room===which||t.stop===which||which==='balcony'&&t.party||which==='hatdisplay'&&t.workshop||which==='foyer'&&t.cinema);
    if(arrival){p.copy(arrival.start);yaw=arrival.angle;}
    else if(site?.id===78||which==='carousel'||which==='carouselExit')yaw=terrain.carousel.place(p,which==='carouselExit');
    else if(which==='doorstep')doorstep(site);
    else if(which==='ufo'||which==='dairy'){
      dairy.visit(which);yaw=0;
    }else if(which==='orchid'||which==='orchidroof'){
      const top=which==='orchidroof';
      const [a,b]=top?garden.point(-2.71,0):garden.point(0,10.65);
      p.set(a,top?garden.upper:lawn,b);yaw=(top?PI/2:0)-garden.angle;
    }else if(tower){
      const above=which==='balcony',display=which==='hatdisplay',top=which===tower.room||above||display;
      const [a,b]=above?tower.point(tower.dance-5.18,2.89):display?tower.point(-2.2,6.64):tower.point(top?tower.landing:which==='foyer'?tower.foyer:(tower.front??5.21)+4.13);
      p.set(a,above?tower.floor(a,b,tower.upper):top?tower.upper:lawn,b);
      yaw=(above?PI+1.31:display?.77:0)-tower.angle;
      if(top)tower.prepare(true);
    }else if(which==='wheel'||which==='onboard'){
      const landing=which==='wheel'?wheelGate:stairs;
      const [x,z]=landing.point(0,which==='wheel'?10.7:26.34);
      yaw=PI-landing.angle;
      p.set(x,landing.height,z);
    }else if(which==='lift'&&lift){p.set(lift.x,lift.lower,lift.z+3.22);yaw=0;}
    else if(which==='lobby'){p.set(135,lawn,131);yaw=-PI/2;}
    else if(which==='hollow'){p.set(treeHouse.lowerX,lawn,treeHouse.lowerZ-12.36);yaw=0;}
    else if(which==='court'){p.set(pool.x,lawn,pool.z-28.12);yaw=PI;}
    else if(which==='ballworks'){p.set(pool.x,lawn+courtY,pool.z+courtZ-7.27);yaw=PI;}
    else if(which==='pool'){p.set(slideX+2.65,slideSteps.height,37);yaw=PI/2;}
    else if(clock){
      const d=clock.gallery.front+4.85;
      yaw=-clock.angle;
      p.set(clock.x+d*sin(clock.angle),lawn,clock.z+d*cos(clock.angle));
      if(which==='clockstairs')p.set(...belfry.point([0,.192,5.13]));
      if(which==='gearwalk'||which==='chimes'||which==='rooster')chambers.open('clockwork',which);
    }else if(parlour){
      street.visit(p,which);yaw=-parlour.angle;
    }else if(tent){
      const d=tent.tent.front+3.65;
      yaw=-tent.angle;
      p.set(tent.x+d*sin(tent.angle),tent.y+.137,tent.z+d*cos(tent.angle));
    }else if(stop){yaw=0;p.set(stop[0],beachHeight(...stop),stop[1]);}
    else p.set(x,beachHeight(x,z),z);
    cancel();looking=dragBearing=false;bodyLag=0;bearing=yaw;tilt=0;lastDash=-Infinity;
    ledge=null;swimming=air=false;
    speed=turn=rise=buffer=squash=lean=lag=0;eyeY=p.y;arm=4.2;
    safe.copy(p);
  }
  const collision=new T.Vector3(),safe=new T.Vector3();
  visit('lake');
  function animalAt(x,z){
    const y=p.y+.43;
    return terrain.wildlife?.catContact(x,y,z,.49,normal);
  }
  function clear(x,z,skipAnimal=false){
    if(cottageWall(x,p.y+.43,z,.31))return false;
    if(!courtClear(x,z,p.y,.46,terrain.rearGate)||lift?.gate?.blocks(x,z,.46))return false;
    if(terrain.carousel&&!terrain.carousel.clear(x,z))return false;
    if(dairy.inside)return dairy.clear(x,z);
    const shop=street.clear(x,z,p.y);if(shop!=null)return shop;
    const step=belfry?.sample(x,z,p.y);
    if(step!=null)return !!step;
    const passage=garden.clear(x,z,p.y);
    if(passage!=null)return passage;
    if(onTree()&&deckDistance(x,z)>treeHouse.radius-.57)return false;
    const t=nearTower();
    if(t?.cinema&&p.y<t.lower+3.4&&t.obstructed(t.side({x,z}),t.depth({x,z})))return false;
    if(t&&p.y>=t.upper-.17&&p.y<t.upper+(t.party?6.6:3.66)){
      const h=t.floor(p.x,p.z,p.y);
      if(h!=null){
        if(t.floor(x,z,p.y)==null)return false;
        const side=t.side({x,z}),a=abs(side),d=t.depth({x,z});
        if(t.revolving&&(x-t.x)**2+(z-t.z)**2>6.32**2)return false;
        if(t.occupied(side,d))return false;
        if(!t.revolving)return true;
      }
    }
    const h=max(flotation(x,z),floor(x,z));
    if(outsideDeck(x,z,.35)||h>p.y+.48)return false;
    const top=accessFloor(x,z,Infinity,true);
    if(top!=null&&top>p.y+1.08&&top<p.y+1.76)return false;
    const y=max(p.y,h);
    if(car.visible&&abs(car.position.y-y)<1.46&&Math.hypot(x-car.position.x,z-car.position.z)<1.73)return false;
    if(!skipAnimal&&animalAt(x,z))return false;
    // Keep a turn-in-place envelope. A nose probe tied to yaw used to
    // reject both the turn and the only step out of a narrow aisle.
    return !terrain.blocked(x,y+.43,z,.405,true,null,true,true)&&
      !terrain.blocked(x,y+.8,z,.516,true,null,true,true);
  }
  // Landing on a moving animal must not lock out walking. Find a short
  // unobstructed step out, stopping each search at the first wall.
  function separate(){
    if(swimming||!animalAt(p.x,p.z))return;
    const axis=Math.atan2(normal.x,normal.z);
    let mask=0;
    for(let d=.09;d<4.5;d+=.18){
      for(let i=0;i<12;i++){
        if(mask&(1<<i))continue;
        const a=axis+PI/6*(i%2?(i+1)/2:-i/2),x=p.x+sin(a)*d,z=p.z+cos(a)*d;
        if(!clear(x,z,true)){mask|=1<<i;continue;}
        if(!animalAt(x,z)){p.x=x;p.z=z;return;}
      }
    }
  }
  function step(dt,pedal,steer,pivot){
    if(buffer>0&&!air&&!swimming){rise=11.45;buffer=0;air=true;}
    buffer=max(0,buffer-dt);
    const pace=swimming?4.55:7.44;
    // Wheel input queues a bounded distance. Use the same collision
    // substeps as walking, even when a trackpad sends a burst of events.
    const beforeYaw=yaw;
    const following=route.active;
    const target=route.next();
    if(following&&!target)speed=0;
    if(target||aim!==null){
      const diff=angle(yaw,target?.heading??aim);
      yaw+=clamp(target?damp(0,diff,17,dt):diff,-dt*7.7,dt*7.7);
      turn=0;
      if(aim!==null&&abs(diff)<.01)aim=null;
      if(target){
        // Ramp up in 130 ms and brake over the last half-metre. Keep
        // checking the actual distance when a wall deflects the path.
        const aligned=1-T.MathUtils.smoothstep(abs(diff),.045,.29);
        const braking=Math.sqrt(target.distance/(pace*.083));
        speed=min(speed+dt*pace/.13,pace*aligned,pace*braking);
      }else speed=0;
    }
    const dashing=!!dash;
    let run=0;
    if(dash){
      dash.time+=dt;
      const progress=travelFraction(dash.time/dash.duration,.15,.48);
      run=dash.length*(progress-dash.progress);
      dash.progress=progress;
      if(progress>=1)dash=null;
      speed=0;
    }else if(back>0){
      run=-min(back,pace*.83*dt);back+=run;speed=0;
    }else if(joystick)speed=damp(speed,joystick.force*pace,16,dt);
    else if(!target&&aim===null)speed=damp(speed,pedal*pace,air?3.6:swimming?6.5:pedal?13:25,dt);
    turn=damp(turn,joystick?clamp(bodyLag*4,-1,1):pivot||pedal&&!run?steer:0,17,dt);
    if(!joystick)yaw+=dt*turn*(swimming?1.96:2.86)*(pivot?1:clamp(speed/2,0,1));
    const length=target?min(target.distance,speed*dt):run+speed*dt;
    const dx=sin(yaw)*length,dz=-cos(yaw)*length;
    const x=p.x,z=p.z;
    if(abs(dx)+abs(dz)>.00001){
      if(clear(x+dx,z+dz)){p.x+=dx;p.z+=dz;}
      else if(abs(dx)>.00001&&clear(x+dx,z))p.x+=dx;
      else if(abs(dz)>.00001&&clear(x,z+dz))p.z+=dz;
    }
    const stride=Math.hypot(p.x-x,p.z-z);
    if(target)route.progress(dt,length>.0001&&stride<length*.2);
    if(abs(run)>.0001&&stride<abs(run)*.1){dash=null;back=0;}
    lag=followLag(lag,target||dashing?stride:0,dt);
    if(swimming)phase+=dt*(4.4+abs(speed)*1.57);
    else if(!air){
      const pawTravel=Math.max(stride,abs(yaw-beforeYaw)*.46);
      phase+=pawTravel*3.82*(Math.sign(length)||1);
    }
    const ground=floor(p.x,p.z);
    const floatLevel=flotation(p.x,p.z);
    let limit=max(ground,floatLevel);
    // Follow a shelf or counter under the centre paw on descent. A roof
    // above the cat must never pull it through a shop ceiling.
    const indoors=air||ledge!=null?dairy.inside||street.active(p)||garden.inside(p)||belfry?.sample(p.x,p.z,p.y)||nearTower()?.inside(p):false;
    if(!indoors&&((air&&rise<=0)||ledge!=null)){
      ledge=terrain.rooftop(p.x,p.y,p.z,null,true);
      if(ledge!=null&&ledge<=p.y+.09)limit=max(limit,ledge);
    }
    if(p.y>limit+.135)air=true;
    if(ledge!=null&&ledge<=ground)ledge=null;
    if(air){
      rise-=22.1*dt;
      const overhead=accessFloor(p.x,p.z,Infinity,true);
      if(rise>0&&overhead!=null&&overhead>p.y+1.08&&overhead<p.y+1.87+rise*dt)rise=0;
      if(indoors&&rise>0&&garden.ceiling(p,rise*dt))rise=0;
      if(!indoors&&rise>0&&terrain.blocked(p.x,p.y+1.19+rise*dt,p.z,.21,true,collision,false,true))rise=0;
      p.y+=rise*dt;
    }
    if(!air||p.y<=limit){
      if(air){
        squash=min(1,-rise*.1);
        dash=null;
      }
      p.y=limit;air=false;rise=0;
    }
    swimming=!air&&ground<floatLevel;
    squash=damp(squash,0,10,dt);
    return stride;
  }
  function update(dt,camera,pedal,steer,pivot){
    if(terrain.bath)terrain.bath.eye=camera.position;
    clock+=dt;
    dairy.update(dt);
    if(!chambers.active&&!riding&&!sliding&&!air&&!kite.active&&!dairy.inside){
      const inside=chambers.check();
      if(inside){
        cancel();speed=buffer=rise=lag=lean=0;ledge=null;swimming=air=looking=dragBearing=false;
        chambers.open(inside,'',camera);
      }
    }
    if(chambers.active){
      const out=chambers.update(dt,camera,cat,pedal,steer);
      if(out==null)return;
      cancel();speed=rise=buffer=bodyLag=lag=0;bearing=yaw=out;arm=2.81;tilt=0;
      eyeY=p.y;safe.copy(p);
    }
    if(kite.active){
      if(kite.update(dt,camera,cat,steer)){
        yaw=kite.yaw;bearing=yaw+kite.orbit;looking=abs(kite.orbit)>.001;
        tilt=lean=bodyLag=lag=0;arm=4.2;
        ledge=terrain.rooftop(p.x,p.y,p.z,null,true);
        const landing=max(ledge??-Infinity,floor(p.x,p.z),flotation(p.x,p.z));
        air=p.y>landing+.14;
        if(!air)p.y=landing;
        eyeY=p.y;safe.copy(p);
        cancel();speed=buffer=rise=0;
      }
      return;
    }
    if(!sliding&&!riding){
      const exit=slideExit(p);
      const chute=exit||(inRoom(p)&&!air&&p.x<slideX-1.31&&chutes.find(s=>abs(p.z-s.lane)<.78));
      if(chute){
        cancel();buffer=rise=speed=0;
        returning=!!exit;
        sliding=(returning?slideBack:slideRide)(chute,root,camera);
        air=swimming=dragBearing=false;
        tube.visible=false;
        ledge=null;mark.visible=false;
      }
    }
    if(sliding){
      if(sliding(dt,cat)){
        sliding=null;
        yaw=PI-root.rotation.y;looking=returning;
        if(!returning){bearing=yaw;tilt=0;}
        lean=lag=bodyLag=coast=0;arm=4.2;
        p.y=floor(p.x,p.z);eyeY=p.y;safe.copy(p);
        cancel();speed=rise=buffer=0;
        for(const {hip} of cat.legs)hip.rotation.x=0;
      }
      return;
    }
    if((pedal||pivot)&&(route.active||aim!==null||joystick))cancel();
    if(pedal||pivot||riding||route.active||aim!==null)faceView();
    if(coast){
      const rest=damp(coast,0,10.6,dt);
      bearing+=coast-rest;
      coast=abs(rest)<.0003?0:rest;
    }
    if(!riding){carryDeck();separate();}
    const count=max(1,Math.ceil(dt/.011));
    const startYaw=yaw;
    let moved=0;
    if(riding?.dairy){
      riding.t+=dt;
      const heading=riding.dairy(riding.t,cat);
      if(heading==null)return;
      yaw=bearing=heading;
      safe.copy(p);riding=null;cancel();tilt=0;eyeY=p.y;arm=4.2;
    }else if(riding?.dance){
      riding.t+=dt;
      if(!riding.dance.play(riding.t,cat,camera,mark))return;
      riding.dance.reset();
      safe.copy(p);riding=null;cancel();tilt=0;arm=1.96;
    }else if(riding)moved=rideLift(dt)||0;
    else for(let i=0;i<count;i++){
      moved+=step(dt/count,pedal,steer,pivot);
      if(!air&&!swimming){
        const event=dairy.start(camera,yaw);
        if(event){
          cancel();looking=dragBearing=false;
          speed=buffer=rise=bodyLag=lag=0;ledge=null;
          riding={dairy:event,t:0};return;
        }
      }
      enterLift();
      if(riding)break;
    }
    if(!air&&!riding)separate();
    // When descending past a shelf lip the floor may be clear under
    // the centre of the cat but still overlap its flank. Release the
    // smallest possible distance, or retrace to the last clear footing.
    if(!riding&&!swimming&&!slideExit(p)&&!clear(p.x,p.z,true)){
      let released=false;
      for(let i=1;i<=8&&!released;i++)for(let j=0;j<12;j++){
        const a=Math.atan2(safe.x-p.x,safe.z-p.z)+j*PI/6;
        const x=p.x+.073*i*sin(a),z=p.z+.073*i*cos(a);
        if(clear(x,z)){p.x=x;p.z=z;released=true;break;}
      }
      if(!released){
        p.copy(safe);air=false;rise=0;speed=0;
        ledge=terrain.rooftop(p.x,p.y,p.z,null,true);
      }
    }else if(!air)safe.copy(p);
    // Carry a held stick with the view between input events. Keep the
    // camera still against a wall so a sideways push can clear it.
    if(joystick&&moved){
      const pan=followDrag(joystick,dt);
      bearing+=pan;
      yaw+=pan;
    }
    pose(dt,camera,moved,startYaw,pedal,pivot);
  }
  function arrive(dt,camera,q){
    // The approach samples base terrain. Snapping to a raised pavement
    // must not count as a stride while the new cat waits for its cue.
    const moved=Math.hypot(q.x-p.x,q.z-p.z);
    p.copy(q);p.y=floor(p.x,p.z);
    safe.copy(p);clock+=dt;phase+=moved*3.82;
    pose(dt,camera,moved,yaw,1,false);
  }
  function pose(dt,camera,moved,startYaw,pedal,pivot){
    if(moved||pedal||pivot||joystick||riding||air)portrait=0;
    const pivotStride=air?0:abs(yaw-startYaw)*.46;
    let dx=sin(yaw),dz=-cos(yaw),travel=clamp(max(moved,pivotStride)/max(dt,.0001)/5,0,1);
    const floatLevel=flotation(p.x,p.z);
    const slope=clamp((max(floatLevel,floor(p.x+dx*.36,p.z+dz*.36))-
      max(floatLevel,floor(p.x-dx*.36,p.z-dz*.36)))/.72,-.94,.94);
    lean=damp(lean,swimming?0:air?rise*.028:Math.atan(slope),15,dt);
    bodyLag=damp(bodyLag,0,21,dt);
    root.rotation.y=PI-yaw+bodyLag;
    const {body,head,legs,tail}=cat;
    body.position.y=(swimming?.65:cat.height)+(swimming?.034*sin(clock*4.71):.012*sin(clock*3)+.042*travel*abs(sin(phase))-.112*squash);
    body.rotation.set(-lean,0,.036*travel*sin(phase)+.062*turn,'YXZ');
    head.rotation.set(.56*lean+.048*cos(phase)*travel,-.28*turn+.115*sin(clock*1.87),.03*sin(clock*2));
    if(cat===shortTail){
      const listen=T.MathUtils.smoothstep(sin(.81*clock-1.58),.46,.94)*(1-travel);
      const blink=T.MathUtils.smoothstep(abs(clock%5.39-2.38),.012,.14);
      cat.lids((1+listen)*blink-1);
      head.rotation.x-=.117*listen;
      head.rotation.z-=.055*listen;
      head.rotation.y=head.rotation.y*.62+listen*(portrait?.angle<0?-.4:.4);
    }
    tail.rotation.set(swimming?-1.21+.097*sin(clock*6):-.205+.121*cos(clock*2.42),0,.36+.305*sin(clock*3.08)+turn*.36);
    if(cat===shortTail&&!swimming)tail.rotation.x-=.63-.3*travel;
    for(const {hip,sign,front} of legs){
      const swing=sign*sin(phase),lift=max(0,sign*cos(phase));
      hip.rotation.x=swimming?-.37*front+.74*swing:air?-.72*front:.56*swing*travel;
      const at=hip.position.z-(cat.height-.06)*sin(hip.rotation.x);
      const x=p.x+size*(dx*at+dz*hip.position.x),z=p.z+size*(dz*at-dx*hip.position.x);
      const support=ledge!=null?0:(floor(x,z,true)-p.y)/size;
      const length=body.position.y-.031+hip.position.z*sin(lean)-support-.127*lift*travel;
      hip.scale.y=swimming?.85:air?.74:clamp(length/(.619*cos(hip.rotation.x-lean)),.43,1.53);
    }
    tube.visible=swimming;
    if(swimming){
      tube.position.y=surface(p.x,p.z)-p.y+.042+.022*sin(clock*4.71);
      tube.rotation.set(.034*cos(clock*4.71),0,.047*sin(phase));
    }
    for(const [i,ring] of ripples.entries()){
      ring.visible=swimming;
      if(!swimming)continue;
      const q=(i/3+clock*.81)%1;
      ring.position.set(0,surface(p.x,p.z)-p.y+.042,-q*speed*.347);
      ring.scale.setScalar(.32+q*.81);ring.material.opacity=.74*(1-q);
    }
    mark.visible=ledge==null&&!swimming&&abs(slope)<.22&&accessFloor(p.x,p.z,p.y)==null;
    mark.rotation.x=-PI/2;mark.position.y=floor(p.x,p.z)-p.y+.027;
    mark.scale.set(.29*cat.girth,.50*cat.length,1);mark.material.opacity=.21/(1+max(0,-mark.position.y));
    if(!camera)return;
    if(portrait){
      const {angle:a,full,high}=portrait;
      const y=full?.553:size*(cat.height+head.position.y)+.039;
      const z=full?.056:size*(head.position.z+.095);
      const d=(full?2.47:1.245)*max(1,(full?.96:.69)/camera.aspect);
      const elevation=high?.51:full?.115:.025;
      camera.fov=36;
      camera.updateProjectionMatrix();
      camera.position.set(sin(a)*cos(elevation)*d,y+sin(elevation)*d,z+cos(a)*cos(elevation)*d);
      root.localToWorld(camera.position);
      camera.up.set(0,1,0);
      camera.lookAt(root.localToWorld(portraitTarget.set(0,y,z)));
      return;
    }
    if(!joystick&&!looking)bearing+=angle(bearing,yaw)*(1-Math.exp(-14*dt));
    // The eye can tilt freely. Walking brings the path back into view and
    // keeps the chase camera level even when the cat climbs a steep bank.
    const walking=joystick?joystick.force&&!joystick.freeLook:!looking&&(pedal||pivot||route.active||dash||back);
    if(walking)tilt=damp(tilt,joystick?.force ? .055 : 0,8,dt);
    const cameraLean=(walking?clamp(lean,-.28,.28):lean)*cos(bearing-yaw);
    dx=sin(bearing);dz=-cos(bearing);
    eyeY=damp(eyeY,p.y,air?7:16,dt);
    // Include the extra follow distance in the wall probe.
    const trip=riding?.tower?riding:null;
    const cabin=trip?T.MathUtils.smoothstep(trip.t,0,.51)*(1-T.MathUtils.smoothstep(trip.t,5.24,6.26)):0;
    const full=lerp(4.2+lag,1.02,cabin);
    let reach=full;
    // Orbit overhead on the way down. Looking up, stop the boom above
    // the lawn and let just the gaze continue into the sky.
    // Inside the clock tower, bring the eye over the cat as it looks up.
    // Otherwise the camera can stay outside, looking at the entrance canopy.
    const door=tilt<-.26?route.nearby():null;
    const overhead=door?.gallery?T.MathUtils.smoothstep(3.5-door.depth(p),0,1.2)*
      T.MathUtils.smoothstep(-tilt,.26,1.36):0;
    const boom=clamp(tilt,-.225,1.355)*(1-overhead),span=cos(boom)*(1-overhead);
    const inGarden=garden.inside(p),inClock=belfry?.sample(p.x,p.z,p.y);
    const eye=max(eyeY+(dairy.inside?2.92:2.09)+sin(boom)*3.7-cameraLean*.89,swimming?surface(p.x,p.z)+1.74:-Infinity);
    const building=nearTower(),landing=building&&abs(p.y-building.upper)<(building.party?6.6:3.47);
    const inSuite=landing&&building.inside(p);
    // Use the player's clock so opening titles, map and hidden tabs pause the show.
    if(inSuite&&building.cinema&&!trip)building.tick(dt,p);
    if(inSuite&&building.cinema&&!trip&&!walking&&!looking&&building.inPlace(p)&&
      cos(bearing+building.angle)>.94&&abs(tilt)<.14){
      building.frame(camera);
      return;
    }
    const lobby=building&&abs(p.y-building.lower)<.34&&abs(building.side(p))<2.14&&building.depth(p)>0?
      T.MathUtils.smoothstep((building.front??5.21)+.16-building.depth(p),0,1.74)*Math.max(0,cos(bearing+building.angle))*(1-cabin):0;
    // Open the view gradually at the Palace so the bulbs and both ticket
    // counters fit. Keep the Sky Deck dial below the title at reception.
    const palace=building?.cinema&&!trip&&abs(p.y-building.lower)<.36?
      max(0,cos(bearing+building.angle))*(1-T.MathUtils.smoothstep(abs(building.side(p)),1,4))*
      T.MathUtils.smoothstep(building.depth(p),1.6,4.5)*(1-T.MathUtils.smoothstep(building.depth(p),13,16)):0;
    const reception=building?.revolving?lobby*T.MathUtils.smoothstep(building.depth(p),1.46,2.9):0;
    if(palace||reception){
      camera.fov=lerp(camera.fov,camera.aspect<.85?98:80,palace||reception);
      camera.updateProjectionMatrix();
    }
    if(lobby)reach=min(reach,lerp(4.2,building.cinema?2.68:2.04,lobby));
    const wall=(x,y,z)=>cottageWall(x,y,z,.123,true)||passageWall(x,y,z)?true:dairy.inside?dairy.wall(x,z,y):inGarden?garden.wall(x,y,z):inClock?belfry.wall(x,y,z):inSuite?building.roomWall(x,y,z):
      street.wall(x,y,z)??terrain.blocked(x,y,z,.165,true,null,false,true);
    const blockDoor=building&&!riding&&(landing||abs(p.y-building.lower)<3.14);
    for(let d=.46;cabin<1&&d<full+.23;d+=.23){
      const sample=min(d,full);
      const x=p.x-sample*dx*span,z=p.z-sample*dz*span,y=lerp(p.y+.85,eye,sample/full);
      if(blockDoor&&abs(building.depth({x,z}))<1.78&&abs(building.side({x,z}))<1.64){
        reach=max(.38,sample-.18);break;
      }
      if(floor(x,z)>y-.14||wall(x,y,z)){
        reach=max(.35,sample-.25);break;
      }
    }
    arm=min(reach,damp(arm,4.2,6,dt));
    const distance=min(arm+lag,reach)*span;
    camera.position.set(p.x-dx*distance,max(lerp(p.y+1.04,eye,arm/4.2),p.y+1.03,
      floor(p.x-dx*distance,p.z-dz*distance)+.54),p.z-dz*distance);
    // When backed against a wall lift the camera above the ears, under
    // any ceiling. Keep its bearing, so steering still points forward.
    const close=1-T.MathUtils.smoothstep(arm,.42,2.56);
    if(close>0){
      const q=camera.position;
      const lift=p.y+1.18+close*(1-cabin)*(building?.party&&inSuite ? 1.03 : building ? .52 : 1.57);
      for(let y=q.y+.09;y<lift;y+=.09){
        if(wall(q.x,y,q.z))break;
        q.y=y;
      }
    }
    if(inSuite&&building.party&&!trip){
      const q=camera.position,u=building.side(q),v=building.depth(q)-building.dance;
      // Bound the real lens, including the near plane, after the stair
      // height correction. A short arm alone can still end behind the record.
      const a=clamp(u,-8.71,8.71),b=max(v,-6.24);
      const [x,z]=building.point(b+building.dance,a);
      q.set(x,min(q.y,building.upper+1.27+Math.sqrt(8.9**2-a*a)),z);
    }
    camera.up.set(0,1,0);
    const focus=arm/4.2;
    // Leave space between the entrance marquees and the top controls.
    const horizon=eyeY+1.21+cameraLean*.89;
    const targetY=lerp(p.y+.7,horizon,focus);
    const pitch=Math.atan2(targetY-camera.position.y+sin(boom)*3.7*focus,arm+lag+1.58*focus+.77*close);
    const interior=landing&&!trip&&(building.workshop||building.party)?Math.max(0,cos(bearing+building.angle)):0;
    const stair=Math.abs(p.x-pool.x)<2.36&&p.y<lawn+12?
      T.MathUtils.smoothstep(p.z-pool.z,-22.62,-18.4)*(1-T.MathUtils.smoothstep(p.z-pool.z,-12.93,-9.91)):0;
    const incline=Math.atan2(p.y+.99-camera.position.y,Math.max(.7,distance))-.68*tilt;
    const foundry=lift&&abs(p.x-lift.x)<14&&p.y<lift.upper-2&&p.z>lift.centerZ-14 ? 1-T.MathUtils.smoothstep(p.z-lift.centerZ,9.43,14):0;
    const court=abs(p.x-pool.x)<11&&abs(p.z-pool.z-courtZ)<9.5&&abs(p.y-lawn-courtY)<2.2?
      T.MathUtils.smoothstep(p.z-pool.z,-10.47,-8.21):0;
    // A short camera arm near the tail used to aim almost straight at
    // the sand. Retain a view of the arch when walking up to the gate.
    const approachZ=p.z-pool.z;
    const gateView=(1-T.MathUtils.smoothstep(abs(p.x-pool.x),1.42,3.6))*
      (1-T.MathUtils.smoothstep(abs(approachZ+27),3.18,5.37))*T.MathUtils.smoothstep(-cos(bearing),.8,1);
    const gatePitch=Math.atan2(p.y+1.32-camera.position.y,Math.max(1,distance-22.42-approachZ));
    const elevation=clamp(lerp(lerp(pitch,gatePitch,gateView*(1-.5*close))-tilt,incline,stair)+.216*foundry+.189*court+(dairy.inside?.24:0)+(inClock&&p.y<0?.177:0)+(inGarden?min(cameraLean*.72,.16):0)+.23*cabin+.105*lobby+.19*palace+.055*reception+.184*interior+.175*street.fascia(p,bearing)+.174*street.counterView(p,bearing,camera.aspect),-1.51,1.51);
    // Watch from one corner on the ride so the tail clears the dial.
    const offset=trip ? .53*T.MathUtils.smoothstep(trip.t,.48,1.34)*(1-T.MathUtils.smoothstep(trip.t,4.19,5.15)) : 0;
    camera.position.x-=dz*offset;camera.position.z+=dx*offset;
    const heading=bearing-Math.atan2(offset,1.52);
    camera.lookAt(camera.position.x+sin(heading)*cos(elevation),camera.position.y+sin(elevation),camera.position.z-cos(heading)*cos(elevation));
  }
  // Run out past the edge opposite the incoming actor. Only the joints
  // move the cat here; the new actor already owns the tracking camera.
  function runOff(route,camera,repeat=false){
    // A second coat has a separate skeleton. Lend the old one to the
    // departing cat until it has left the frame, then return it to the pool.
    const actor=cat,model=repeat?joint(scene):root;
    const pos=model.position.copy(p);
    const shade=repeat?mark.clone():null;
    if(repeat){
      model.quaternion.copy(root.quaternion);
      model.add(actor.root,shade);
    }
    model.visible=true;
    // Start from the visible pose. The steering input can already point
    // elsewhere while the body is still catching up after a quick turn.
    const forward=root.getWorldDirection(new T.Vector3());
    const start=Math.atan2(forward.x,-forward.z);
    const origin=p.clone(),side=new T.Vector3(1,0,0).applyQuaternion(camera.quaternion);
    const sign=side.dot(new T.Vector3().subVectors(route.start,p))>0?-1:1;
    const away=Math.atan2(side.x*sign,-side.z*sign);
    const grounded=ledge==null&&!swimming&&!air&&!sliding&&!riding;
    const pass=(x,z)=>!route.lane?.near(x,z,.91)&&clear(x,z)&&
      abs(floor(x,z)-origin.y)<.49;
    let target=start,distance=0;
    if(grounded)for(const offset of [0,.48,-.48,1,-1,1.56,-1.56,2.2,-2.2,PI]){
      const a=away+offset;
      let d=0;
      while(d<12&&pass(p.x+sin(a)*(d+.25),p.z-cos(a)*(d+.25)))d+=.25;
      if(d>distance){distance=d;target=a;}
      if(d>=7)break;
    }
    const sweep=angle(start,target),turnTime=min(.34,abs(sweep)/8);
    if(grounded&&!repeat)bodyLag=0;
    const frustum=new T.Frustum(),matrix=new T.Matrix4(),ball=new T.Sphere(new T.Vector3(),.85);
    let t=0,travel=0,heading=start,gait=phase;
    const fading=new Map();
    function hide(){
      model.visible=false;
      if(repeat){
        actor.root.visible=false;
        root.add(actor.root);
        model.removeFromParent();
      }
      for(const [mesh,material] of fading){mesh.material.dispose();mesh.material=material;}
      fading.clear();
    }
    return (dt,done)=>{
      if(!model.visible)return;
      if(repeat)actor.root.visible=true;
      t+=dt;
      if(done){hide();return;}
      if(grounded){
        const prev=heading;
        // Pivot on the spot before taking the first stride along the clear path.
        heading=start+sweep*(turnTime?T.MathUtils.smoothstep(t,0,turnTime):1);
        const run=max(0,t-turnTime);
        const d=min(distance,travel+min(dt,run)*6.7*T.MathUtils.smoothstep(run,0,.18));
        const x=origin.x+sin(target)*d,z=origin.z-cos(target)*d;
        const moved=d>travel&&pass(x,z)?d-travel:0;
        if(moved){pos.set(x,floor(x,z),z);travel=d;}
        gait+=moved*4.5+.87*abs(heading-prev);
        if(repeat){
          // A copied quaternion can decompose to half-turns on X and Z.
          // Set the whole rotation so the model's +Z always follows its stride.
          model.rotation.set(0,PI-heading,0);
          const pace=clamp(max(moved,.19*abs(heading-prev))/max(dt,.0001)/5,0,1);
          actor.body.position.y=actor.height+.044*pace*abs(sin(gait));
          actor.body.rotation.set(0,0,.036*pace*sin(gait),'YXZ');
          actor.head.rotation.set(.049*pace*cos(gait),0,0);
          actor.lids?.(0);
          actor.tail.rotation.set(actor===shortTail?-.83+.3*pace:-.31,0,.35*sin(gait*.57));
          for(const {hip,sign} of actor.legs){
            hip.rotation.x=sign*.57*pace*sin(gait);
            const lift=.127*pace*max(0,sign*cos(gait));
            hip.scale.y=(actor.body.position.y-.031-lift)/(.619*cos(hip.rotation.x));
          }
        }else{
          yaw=heading;phase=gait;clock+=dt;
          pose(dt,null,moved,prev,1,false);
        }
      }
      camera.updateMatrixWorld();
      frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
      ball.center.copy(pos);ball.center.y+=.44;
      if(t>.26&&!frustum.intersectsSphere(ball)){hide();return;}
      // In a cul-de-sac there may be no clear path out of the frame.
      // Fade in place instead of running through the nearest wall.
      if(t>2.01){
        if(!fading.size)model.traverseVisible(n=>{
          if(!n.isMesh)return;
          fading.set(n,n.material);n.material=n.material.clone();n.material.transparent=true;
        });
        const k=1-T.MathUtils.smoothstep(t,2.01,2.46);
        for(const [mesh,material] of fading)mesh.material.opacity=material.opacity*k;
        if(!k)hide();
      }
    };
  }
  root.traverse(n=>n.layers.enable(3));
  return {position:p,root,change,visit,arrive,update,runOff,
    portrait(view){portrait=Object.hasOwn(portraits,view)?portraits[view]:0;},
    onHorse(at,heading,age,t){
      const jump=sin(t*PI);
      p.copy(at);
      root.rotation.y=PI-yaw+angle(PI-yaw,heading)*T.MathUtils.smoothstep(t,.14,.94);
      mark.visible=false;
      cat.body.position.y=cat.height-.113*sin(PI*min(age/.13,1))-.062*sin(min(1,max(0,(age-.87)/.24))*PI);
      cat.body.rotation.set(-.27*jump*cos(PI*t),0,0);
      cat.head.rotation.set(.05,-.19*jump,0);
      cat.tail.rotation.set(-.32-.69*jump,0,.16);
      for(const {hip,front} of cat.legs){
        hip.rotation.x=-front*.84*jump;
        hip.scale.y=(cat.body.position.y-.031)/.619*(1-.31*jump);
      }
    },
    updateShops(dt,camera,walking,bird=null){street.update(dt,camera.position,walking?p:bird,cats.indexOf(cat));},
    birdStep(x,z,y){
      if(cottageWall(x,y+.29,z,.207))return false;
      if(!courtClear(x,z,y,.36,terrain.rearGate))return false;
      const secret=courtFloor(x,z,y);if(secret!=null)return secret;
      if(y>lawn+3.4)return;
      if(lift?.gate?.blocks(x,z,.36)||lift?.contains(x,z))return false;
      const shop=street.clear(x,z,y);
      if(shop!=null)return shop?street.floor(x,z,y):false;
      const clock=belfry?.sample(x,z,y);
      if(clock!=null)return clock&&clock.r>2.13?clock.y:false;
      const glass=garden.clear(x,z,y);
      if(glass!=null)return glass?garden.floor(x,z,y)??lawn:false;
      const tower=nearTower(x,z);
      if(tower&&tower.floor(x,z,y)!=null){
        const point={x,z};
        if(tower.obstructed?.(tower.side(point),tower.depth(point)))return false;
        if(abs(tower.side(point))<1.61&&abs(tower.depth(point))<1.56)return false;
      }
    },
    shopWall(x,y,z){return cottageWall(x,y,z,.12,true)||street.wall(x,y,z);},
    get chamber(){return chambers.private;},
    get clockLight(){return chambers.active?1:0;},
    renderChamber:chambers.render,
    pauseScreening(){towers.find(t=>t.cinema)?.pause();},
    get screening(){
      const t=nearTower();
      return t?.cinema&&t.inside(p);
    },
    get indoors(){
      if(dairy.inside)return true;
      const t=nearTower();
      return t&&!t.revolving&&p.y>t.upper-4&&p.y<t.upper+(t.party?6.6:3.82)&&t.floor(p.x,p.z,t.upper)!=null;
    },
    get gliding(){return kite.active;},
    pick(camera,x,y){
      if(chambers.active)return chambers.pick(camera,x,y);
      if(sliding||riding||kite.active)return;
      const building=nearTower();
      if(building?.cinema&&building.inside(p)&&building.pick(camera,x,y))return;
      if(!air&&kite.ready&&kite.picked(camera,x,y))return launch();
      const hit=slidePick(camera,x,y,p);
      if(hit==='entry')return goToPool();
      if(hit)return goToSlide(hit);
      cancel();speed=0;route.pick(camera,x,y);
    },
    get door(){
      if(chambers.active)return chambers.title;
      if(street.active(p))return street.title(p);
      if(sliding||riding||kite.active)return null;
      const action=towerAction();
      if(action)return action.title;
      if(!air&&kite.ready)return 'Launch';
      const stop=liftStop();
      if(stop)return stop==='tree'?'Ride down':'Treetop circus';
      if(nearSteps(p))return 'Enter';
      if(inRoom(p))return 'Slide';
      const d=route.nearby();
      return d?(d.depth(p)<3.7?'Exit':'Enter'):null;
    },
    cross(){
      if(chambers.active)return chambers.action();
      if(street.active(p)){cancel();speed=0;street.action(p,route);return;}
      if(sliding||riding||kite.active)return;
      const action=towerAction();
      if(action){
        if(action.title==='Ride down')danceReady=false;
        cancel();speed=0;route.follow(action.path);return;
      }
      if(!air&&kite.ready)return launch();
      const stop=liftStop();
      if(stop)return visit(stop);
      if(nearSteps(p))return goToPool();
      if(inRoom(p))return goToSlide(chutes[p.z<37?0:1]);
      const d=route.nearby();
      if(d){cancel();speed=0;route.through(d);}
    },
    pan(dx,dy){
      if(chambers.active)return chambers.pan(dx,dy);
      if(riding)return;
      if(kite.active)return kite.pan(dx,dy);
      if(!joystick){cancel();speed=0;}
      looking=true;dragBearing=false;
      bearing+=dx;
      tilt=clamp(tilt-dy,-1.72,1.45);
    },
    flick(velocity){
      if(chambers.active)return;
      if(kite.active||riding)return;
      // A quick release adds up to 21 degrees, independent of frame rate.
      coast=Math.sign(velocity)*min(.37,max(0,abs(velocity)-.72)*.061);
    },
    get kiteSteering(){return kite.flying;},
    reverseView(){if(chambers.active)return chambers.reverse();if(riding)return;faceView();cancel();speed=0;aim=yaw+PI;tilt=0;},
    get bearing(){return chambers.active?chambers.angle:bearing;},
    pad(input){
      if(chambers.active)return chambers.pad(input);
      if(riding||sliding||kite.active)return;
      route.stop();coast=0;aim=null;
      joystick=input;
      if(!input.force)return;
      // Move along the ray immediately, easing only the visible body.
      bodyLag=angle(0,bodyLag+angle(yaw,input.heading));
      yaw=input.heading;
      looking=true;dragBearing=!input.freeLook;
    },
    releasePad(){
      if(chambers.active)return chambers.release();
      if(joystick?.touch)speed=turn=0;
      joystick=null;
    },
    halt(){if(chambers.active)return chambers.stop();cancel();speed=0;},
    active(on){
      if(!on&&chambers.active){yaw=bearing=chambers.close();safe.copy(p);eyeY=p.y;}
      cancel();root.visible=on;speed=turn=buffer=lag=0;
      if(on&&!cat.root.visible)change();
      if(!on){
        street.release();
        for(const tower of towers)tower.release();
      }
      dairy.active(on);
    },
    scroll(delta){
      if(chambers.active)return chambers.scroll(delta);
      if(riding||sliding||kite.active)return;
      if(!joystick&&!dragBearing)faceView();
      if(delta<0){
        // A short ground sprint, including the usual wall and animal checks.
        const repeated=clock-lastDash<.17;
        lastDash=clock;
        if(repeated||air)return;
        const held=joystick;cancel();joystick=held;speed=buffer=0;
        dash={time:0,progress:0,length:swimming?3.25:5.74,duration:swimming?.51:.47};
      }else{
        const distance=back+delta*.014;
        cancel();
        back=min(3.4,distance);
        lastDash=-Infinity;
      }
    },
    jump(){
      if(chambers.active)return chambers.jump();
      if(air||riding||sliding||kite.active)return;
      dash=null;back=0;
      if(swimming){rise=6.4;air=true;swimming=false;}
      else buffer=.152;
    },
    get swimming(){return swimming;},
    get name(){return cat.root.name;},
    get ride(){return !chambers.active&&boarding(p.x,p.y,p.z);},
    get grounded(){return !air;}
  };
}
