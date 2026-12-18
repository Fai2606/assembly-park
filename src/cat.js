import {contactTime,settle} from './treadles.js?v=54';
import {inBore,boreRoof,projectRoad,tube as gallery,streetView} from './city-plan.js?v=69';
import { courtFloor, courtClear, passageWall, courtY, courtZ } from './sphinx-works.js?v=54';
import {shuffled} from './handoff.js?v=53';
import {streetShops} from './high-street.js?v=57';
import {catRooms} from './cat-rooms.js?v=57';
import * as T from '../vendor/three.module.min.js';
import { chutes,inRoom,nearSteps,slideFloor,slidePick,slideRide,slideExit,slideBack } from './playroom.js?v=54';
import {wardrobe} from './wardrobe.js?v=56';
import {levelAt} from './silver-slide.js?v=56';
import { catWalk } from './catwalk.js?v=47';
import { solo, roomPulse } from './clubhouse.js?v=54';
import { dairyVisit } from './dairy.js?v=54';
import { travelFraction,followLag,followDrag } from './motion.js?v=32.8';
import { walkingCamera } from './walking-camera.js?v=77';
import { freeCamera } from './free-camera.js';
import { joint, coats } from './kittens.js?v=57';
import {cushion,seat,platter,hall,interval,galleryFloor,stairEye} from './ballroom-plan.js?v=76';
import { catFeet,catStride,restCat,shoulderDip,catLeap } from './footfalls.js?v=61';
import { catAttention,onCarriageway } from './cat-attention.js';
import {catHabits,catLedge,catDrop,balanceTail} from './cat-life.js';
import {carryTail} from './cat-tail.js';
import {catGroom} from './cat-groom.js?v=87';
import { catIdle } from './cat-sit.js?v=87';
import { playableCat } from './bobtail.js?v=57';
import { Figure, hose } from './scenics.js?v=54';
import { swimRing } from './menagerie.js?v=54';
import { kiteRide } from './kite.js?v=54';
import { lake } from './track.js?v=13';
import { pool,poolRadius,lawn,roadSide,streetPlan,beachHeight,outsideDeck } from './land.js?v=43.6';
import { stairs,wheelGate,treeHouse,slideSteps,slideX,accessFloor,boarding } from './access.js?v=54';

const {sin,cos,PI,abs,max,min}=Math;
const {damp,clamp,lerp}=T.MathUtils;
// The frames ride on the skull, not the blinking eye mesh. The bobtail’s
// pupils are closer together. Leave both lenses clear of the eyelids.
function spectacles(head,bobtail){
  const g=joint(head),f=new Figure(g),rim=0x9f222a,gold=0xffc65d;
  const cx=bobtail?.089:.097,cy=bobtail?.015:.012,r=bobtail?.069:.073;
  g.name='Double Take spectacles';
  for(const s of [-1,1]){
    const point=(a,b)=>{
      const u=(r+.0092*cos(b))*cos(a);
      return [s*(cx+u),cy+(r+.0092*cos(b))*sin(a),.239-.185*u+.0092*sin(b)];
    };
    let prev;
    for(let i=0;i<=32;i++){
      const ring=Array.from({length:7},(_,j)=>point(i*PI/16,j*PI*2/7));
      if(prev)f.join(rim,prev,ring);
      prev=ring;
    }
    const x=s*(cx+r);
    f.rod(gold,[x,cy+.009,.226],[s*.2,cy+.012,.21],.008);
    f.rod(rim,[s*.199,cy+.012,.21],[s*.236,.052,.054],.0082);
    f.rod(gold,[s*.23,.044,.081],[s*.237,.053,.052],.009);
    hose(f,[rim],.009,[[s*.236,.052,.054],[s*.236,.062,-.031],[s*.224,.054,-.091],[s*.207,.011,-.125]],9);
    f.rod(0xfffadc,point(1.9,1.3),point(2.255,1.3),.0026);
  }
  hose(f,[gold],.0074,[[-.026,cy+.007,.242],[0,cy+.021,.245],[.026,cy+.007,.242]],7);
  f.finish();
  g.traverse(o=>o.layers.mask=head.layers.mask);
  return g;
}
export function createCat(scene,terrain,car){
  const root=joint(scene),p=root.position;
  const chase=walkingCamera(.5,4.2,4.9,7.8);
  const lens=freeCamera();
  let resumeClub=false,framed=false;
  const store=chutes[0].terminal;
  root.name='Park cats';root.visible=false;
  const cats=coats.map((_,k)=>playableCat(root,k));
  const shortTail=playableCat(root,coats.length);
  cats.push(shortTail);
  // Keep each rig's fittings (including its cached bow) with that rig.
  const outfits=cats.map(()=>wardrobe());
  let clothes=outfits[0];
  // Blend the contact shadow onto the ground before drawing the cat.
  // On a slope the disc can intersect a paw even with a tiny height bias.
  for(const cat of cats){
    cat.root.visible=false;
    cat.root.traverse(m=>{if(m.isMesh)m.renderOrder=2;});
  }
  const mark=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({
    color:0x45334b,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,
    blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,
    blendDstAlpha:T.OneMinusSrcAlphaFactor,depthWrite:false,side:T.DoubleSide
  }));
  mark.renderOrder=1;
  root.add(mark);
  const tube=joint(root);tube.name='Swim ring';tube.visible=false;
  swimRing(tube,.377,.566,.103,0xe55937);
  const ripples=Array.from({length:3},()=>{
    const ring=new T.Mesh(new T.RingGeometry(.947,1,32),new T.MeshBasicMaterial({
      color:0xc6f8f5,transparent:true,depthWrite:false,side:T.DoubleSide
    }));
    ring.rotation.x=-PI/2;ring.renderOrder=3;root.add(ring);return ring;
  });
  const drawCoat=shuffled(cats.length),idle=catIdle();
  const habits=catHabits(),drop=catDrop(),groom=catGroom();
  const lip=catLedge((x,z)=>max(floor(x,z),flotation(x,z),
    ledge==null?-Infinity:terrain.rooftop(x,p.y,z,null,true)??-Infinity),outsideDeck,terrain.cameraBlocked);
  let caution=0,nose=null,roadCheck=0,roadHere=false;
  const neckHome=new T.Vector3();
  function releasePose(){
    groom.restore();
    if(nose){nose.position.copy(neckHome);nose=null;}
  }
  function resetPose(){
    cat.tailMotion?.reset();
    releasePose();groom.reset();idle.reset();attention.reset(cat);caution=0;
    habits.reset();drop.reset();lip.reset();roadCheck=0;roadHere=false;
  }
  let cat=cats[0],yaw=0,speed=0,turn=0,rise=0,clock=0,phase=0;
  let ledge=null,dash=null,back=0,lag=0;
  let swimming=false,air=false,buffer=0,squash=0,eyeY=0,arm=4.2,lean=0;
  let launched=0,launchY=0,flight=0,gap=0,impactAge=1;
  const size=.76;
  let direction=1,trot=0,effort=0,advance=0,corner=0;
  for(const model of cats)model.root.scale.setScalar(size);
  const bath=terrain.bath;
  const surface=(x,z)=>bath?.inside?bath.surface(x,z):poolRadius(x,z)<1?pool.level:lake.level;
  const tunnel=()=>!bath?.inside&&inBore(p.x,p.z,p.y-lawn);
  const flotation=(x,z)=>tunnel()?-Infinity:surface(x,z)-.641*size;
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
  const attention=catAttention(scene,terrain,dairy);
  const towers=terrain.towers,garden=terrain.greenhouse;
  const club=towers.find(t=>t.party),arcade=towers.find(t=>t.pinball);
  const mill=towers.find(t=>t.workshop);
  const controlsLocked=()=>store.busy||mill?.milliner?.busy||bath?.concert?.active;
  const inArcade=()=>arcade?.privateVisit&&p.y>=arcade.upper-.24;
  const inClub=()=>club?.privateVisit&&p.y>=club.upper-.24;
  const belfry=terrain.shops.find(d=>d.name==='Clock tower')?.gallery;
  const street=streetShops(scene,terrain.shops,(x,y,z)=>
    (!car.visible||Math.hypot(car.position.x-x,car.position.z-z)>2.19)&&
    !terrain.blocked(x,y+.79,z,.75,true,null,true,true)&&
    !terrain.wildlife?.catContact(x,y+.47,z,.73,normal));
  const chambers=catRooms(scene,terrain,root,mark,[tube,...ripples]);
  function nearTower(x=p.x,z=p.z){
    // The enlarged private set overlaps other addresses in plan.
    if(bath?.inside)return;
    if(arcade?.privateVisit&&p.y>arcade.upper-4)return arcade;
    if(club?.privateVisit&&p.y>club.upper-4)return club;
    let nearest,d2=Infinity;
    for(const t of towers){
      const dx=abs(x-t.x),dz=abs(z-t.z),radius=18;
      if(dx>=radius||dz>=radius)continue;
      const d=dx*dx+dz*dz;
      if(d<d2){d2=d;nearest=t;}
    }
    return nearest;
  }
  function towerAction(){
    if(air||bath?.inside)return;
    const walk=belfry?.action(p)??garden.action(p);
    if(walk)return walk;
    const t=nearTower();
    if(!t)return;
    if(t.workshop&&t.inside(p)){
      const button=t.milliner?.approach(p);
      if(button)return {title:'Try a hat',path:[button]};
    }
    const d=t.depth(p),a=abs(t.side(p));
    if(abs(p.y-t.lower)<.24){
      const front=t.front??5.21;
      if(d>front-.27&&d<front+5.27&&a<3.43){
        const path=[t.point(front+1.08),t.point(t.foyer??front-2.02)];
        if(t.cinema&&a>1.22&&d>front+2.34)path.unshift(t.point(front+2.66));
        return {title:'Enter',path};
      }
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
      if(d<-1&&d>(t.party||t.pinball?-9.62:t.cinema?t.frontRow-1:-4.99)&&a<2.53){
        return {title:'Ride down',path:(t.party||t.pinball)&&a<.49?[t.point(-1.11)]:[t.point(-2.66),t.point(-1.11)]};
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
    launched=flight=gap=0;impactAge=1;
    cancel();speed=buffer=rise=0;ledge=null;air=true;
    mark.visible=tube.visible=false;kite.begin();
  }
  let riding=null,liftOccupied=false,danceReady=true;
  function leaveSolo(){
    if(!riding?.dance)return;
    riding.dance.reset();
    lens.reset();resumeClub=true;
    cat.ears.set();cat.lids(0);cat.head.rotation.set(0,0,0);restCat(cat);
    riding=null;safe.copy(p);eyeY=p.y;habits.afterEvent();
  }
  // A held key or touch put the cat on the switch. Only a new command
  // interrupts the shot. Do not realign the player to a camera cut.
  function ballroomShot(dt,camera,keys){
    const show=inClub()&&club.discoShow;
    if(!riding&&show?.active&&camera&&!air){
      if(!danceReady){show.cancel();return false;}
      danceReady=false;
      riding={dance:solo(show,camera),heldKeys:keys,heldPad:!!joystick?.force};
      cancel();resetPose();restCat(cat);
      speed=rise=buffer=bodyLag=lag=effort=lean=shopPause=squash=trot=0;
      ledge=null;root.rotation.y=PI-yaw;
      cat.body.position.y=cat.height;cat.body.rotation.set(0,0,0);
      cat.tail.rotation.set(cat.bobtail?-.835:-1.196,0,.27);
      mark.visible=true;mark.position.y=.027;
    }
    if(!riding?.dance)return false;
    if(!keys)riding.heldKeys=false;
    if(!show?.active||!camera||keys&&!riding.heldKeys){leaveSolo();return false;}
    p.y=floor(p.x,p.z,true);
    const dx=sin(yaw),dz=-cos(yaw);
    catFeet(cat,0,0,0,(side,at)=>{
      const x=p.x+size*(dx*at+dz*side),z=p.z+size*(dz*at-dx*side);
      return (floor(x,z,true)-p.y)/size;
    });
    riding.dance.play(cat,clothes.slots[1]?.id);
    clothes.follow(dt,0,0,yaw);
    return true;
  }
  function enterLift(){
    if(riding)return;
    const t=nearTower();
    if(!air&&t){
      const d=t.depth(p),side=t.side(p),up=abs(p.y-t.lower)<.16;
      if(t.party&&abs(p.y-t.upper)<.32){
        const r=Math.hypot(side-t.danceSide,d-t.dance);
        if(r>=1.3*t.danceScale)danceReady=true;
      }
      if((up||abs(p.y-t.upper)<.17)&&abs(side)<.85&&abs(d)<1.42&&d*(up?1:-1)>.8){
        cancel();speed=buffer=rise=bodyLag=0;ledge=null;
        looking=dragBearing=false;tilt=0;
        if(t.party||t.pinball)t.privateVisit=up;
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
      direction=1;
      p.set(lerp(start.x,x,center),lerp(start.y,up?t.upper:t.lower,move),lerp(start.z,z,center));
      t.setCarHeight(p.y);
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
    if(bath?.inside)return bath.floor(x,z);
    if(bath&&p.y<lawn+3.4&&bath.corridor(x,z))return lawn+.069;
    if(lift?.inHall)return riding?p.y:lift.support(x,z,exact);
    if(dairy.inside)return dairy.floor(x,z,exact);
    if(inArcade())return arcade.floor(x,z,p.y)??arcade.upper;
    if(inClub())return club.floor(x,z,p.y,exact)??club.upper;
    const track=tunnel()?projectRoad(x,z,gallery,gallery.width+.4):inBore(x,z,p.y-lawn);
    if(track)return lawn+.096+track.y;
    const secret=courtFloor(x,z,p.y);if(secret!=null)return secret;
    const ramp=terrain.carousel?.floor(x,z);
    if(ramp!=null)return ramp;
    if(riding?.tower)return p.y;
    const lobby=terrain.doors?.floor?.(x,z,p.y);if(lobby!=null)return lobby;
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
      if(p.y<lift.lower+4)return lift.support(x,z,exact);
    }
    if(p.y>treeHouse.y-1&&deckDistance(x,z)<treeHouse.radius)return treeHouse.y+.137;
    if(store.inLift)return p.y;
    const pit=slideFloor(x,z,p.y);
    if(pit!=null)return store.floor(x,p.y,z);
    for(const t of tents)if(abs(p.y-t.y)<4&&(x-t.x)**2+(z-t.z)**2<t.tent.radius**2)return t.y+.137;
    const r=poolRadius(x,z);
    if(r<1)return lawn-1.32+1.377*T.MathUtils.smoothstep(r,.73,1);
    if(r<1.31&&abs(z-pool.z)<8.21&&p.y<lawn+3.6)
      return lawn+.076-.03*T.MathUtils.smoothstep(r,1.16,1.31);
    const deck=accessFloor(x,z,p.y,exact);
    if(deck!=null)return deck;
    const h=beachHeight(x,z);
    if(abs(roadSide(x,z))<5.16)return h+.089;
    // The inland avenues have a separate raised surface and painted edges.
    // Keep paws on the paint without bobbing the body at each centre dash.
    const d=streetPlan.distance(x,z,3.68);
    // The raised white bands in avenues.js sit at 0.131. Only the
    // walking foot samples need the extra clearance, never the camera.
    if(exact&&caution){
      const sample=streetPlan.junctionY;
      // Toe, heel and both edges can touch a raised lip before the centre.
      const apron=sample?max(sample(x,z),sample(x+.082,z),sample(x-.082,z),
        sample(x,z+.082),sample(x,z-.082)):-Infinity;
      if(abs(apron-p.y)<.18)return apron;
      const deck=projectRoad(x,z,null,4.2);
      if(deck&&deck.d<deck.road.width&&abs(p.y-lawn-deck.y)<.18){
        const stripe=deck.d<.13||abs(deck.d-deck.road.width+.42)<.12;
        return lawn+deck.y+(stripe?.131:.096);
      }
      if(d<.13||abs(d-3.24)<.12)return h+.131;
    }
    if(d>=3.68)return h;
    return h+(exact&&(d<.1||abs(d-3.24)<.1)?.101:.064);
  }
  const route=catWalk(scene,p,terrain.shops,(x,z)=>max(floor(x,z),flotation(x,z)),terrain.doors?.entrances);
  // Optional in-world portraits, released by the first movement or pan.
  const portraits={
    front:{angle:0},side:{angle:.63},full:{angle:-.36,full:true,elevation:.35},profile:{angle:1.15,full:true},
    right:{angle:-1.36,full:true},back:{angle:-2.25,full:true,high:true}
  };
  const portraitTarget=new T.Vector3();
  let portrait=0,bearing=0,tilt=0,joystick=null,aim=null,facingTime=0;
  let coast=0,lastDash=-Infinity,looking=false,dragBearing=false,bodyLag=0;
  const angle=(from,to)=>Math.atan2(sin(to-from),cos(to-from));
  function faceView(){
    if(!looking)return;
    bodyLag=angle(0,angle(yaw,bearing)+bodyLag);
    yaw=bearing;looking=dragBearing=false;coast=0;
  }
  function cancel(){
    portrait=0;watchCounter=false;
    route.stop();aim=null;joystick=null;turn=back=coast=facingTime=0;dash=null;
  }
  let inOptics=false,shopPause=0,ballTap=0,watchCounter=false;
  // A tapped display can send the cat sideways. Keep the player's chosen
  // view during that short walk, just like holding free look by hand.
  function watchDisplay(){
    if(route.active&&street.active(p)?.slot.current?.order)watchCounter=looking=true;
  }
  function change(coat){
    leaveSolo();
    bath?.concert?.cancel();
    mill?.milliner?.cancel();
    street.leaveMeal();
    // During an on-screen exchange runOff owns the detached rig until hide().
    if(cat.root.parent===root){
      cat.root.visible=false;
      clothes.clear();
    }
    store.reset(p);
    shopPause=0;
    resetPose();
    cat.root.scale.setScalar(size);
    const pick=coat==='bobtail'?coats.length:coats.findIndex(([name])=>name.split(' ')[0].toLowerCase()===coat);
    const next=drawCoat(pick);
    cat=cats[next];clothes=outfits[next];
    cat.root.position.y=0;
    restCat(cat);
    direction=1;trot=effort=advance=corner=0;
    if(cat.specs)cat.specs.visible=false;
    cat.root.visible=true;
  }
  let sliding=null,returning=false;
  function goToPool(){
    cancel();speed=0;
    const points=[],x=slideSteps.x,up=slideSteps.z-1.25;
    // Cross the landing before joining a lane, never through its divider.
    if(p.x<x-1.18||p.z>37&&p.x<x+15.18)points.push([x-1.62,p.z],[x-1.62,up]);
    if(p.x<x+15.18)points.push([x+15.53,up]);
    points.push([slideX+1.1,37]);
    route.follow(points);
  }
  function goToSlide(s){
    cancel();speed=0;
    route.follow([[slideX+.46,p.z],[slideX+.46,s.lane],[slideX-2.31,s.lane]]);
  }
  // Every facade has a local +Z side. Test the actual pavement and a
  // short step towards the door before placing the walker on a busy street.
  function doorstep(a){
    const u=sin(a.angle),v=cos(a.angle),d0=a.front-a.centre;
    const x=a.x+u*d0,z=a.z+v*d0;
    const distance=a.id===53?5.6:a.id===77?5:a.legacy?3.47:4.35;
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
    leaveSolo();
    bath?.concert?.cancel(true);
    if(bath)bath.inside=which==='lagoon';
    street.leaveMeal();
    store.reset();
    chase.reset();lens.reset();resumeClub=false;
    resetPose();
    chambers.close();
    restCat(cat);
    direction=1;trot=effort=advance=corner=0;
    dairy.reset();
    for(const tower of towers)tower.release();
    if(riding?.tower)riding.tower.ride=null;
    danceReady=true;
    riding=null;liftOccupied=false;kite.reset();
    for(const model of cats)model.root.scale.setScalar(size);
    lift?.pads?.reset();
    if(lift)lift.setHeight(lift.lower);
    sliding=null;root.rotation.x=0;
    const site=typeof which==='object'?which:null;
    if(site)which=({56:'slides',79:'steps',80:'gate'})[site.id]??'doorstep';
    const a=which==='steps'?stairs:which==='gate'?wheelGate:which==='slides'?slideSteps:null;
    yaw=a?-a.angle:terrain.spawn.a;
    const [x,z]=a?a.point(a===slideSteps?-1.25:0,a===slideSteps?-1.86:-3.22):[terrain.spawn.x+sin(yaw)*6.72,terrain.spawn.z-cos(yaw)*6.72];
    // Face across the parade route as the black bear rolls past.
    const stop={motorcade:[82.75,162.44,.41],jugglerpass:[-124.94,-11.08,1.48],coach:[-131.7,-16.4,1.48],orchard:[81,-74.3,0],horses:[43,74.2,-2.91],zebras:[63.9,67.5,-3.03],deer:[-16.85,-54.4,2.78],
      cows:[114.8,66.4,.51],buffalo:[6,-51,.82],
      boars:[-34,108.5,2.01],geese:[16,101.1,0],komodo:[-48,110.2,2.552],passage:[-80,85,Math.PI/2],
      pigs:[85.4,-85.3,.027],sheep:[42.6,-86.34,.19],roos:[-65.11,-40.23,0],
      camels:[-59,-55.31,.459],dog:[-62.88,-37.13,-1.18],crocodile:[-64.1,-60.27,.54],
      toycorner:[48.55,113.37,.84],toyglass:[48.15,104.78,1.57],flowerside:[189.12,-112.64,-1.74],
      shoplane:[-57.4,55.4,-.51],shopfronts:[-96.8,-22.6,2.42],
      tree:[treeHouse.lowerX,treeHouse.lowerZ],bear:[72,31],shops:[83.14,116.1],toyfront:[59.02,116.1],sphinx:[pool.x,pool.z+34],lagoon:[pool.x,(bath?.pool.z??pool.z)+12.86],pyramid:[-9,-76],base:[-9,-97.9]}[which];
    const parlour=terrain.shops.find(d=>d.parlour&&d.parlour===which);
    const tent=terrain.shops.find(d=>d.tent&&d.tent.stop===which);
    const clock=['clock','chimes','clockstairs','gearwalk','rooster'].includes(which)&&terrain.shops.find(d=>d.name==='Clock tower');
    const tower=towers.find(t=>t.room===which||t.stop===which||(which==='balcony'||which==='ballroom')&&t.party||which==='hatdisplay'&&t.workshop||which==='foyer'&&t.cinema);
    if(arrival){p.copy(arrival.start);yaw=arrival.angle;}
    else if(['tunnel','aquarium','returntube'].includes(which)){
      const q=streetView(which,true);
      p.set(q.x,lawn+.096+q.y,q.z);yaw=q.yaw;
    }
    else if(site?.id===78||which==='carousel'||which==='carouselExit')yaw=terrain.carousel.place(p,which==='carouselExit');
    else if(which==='doorstep')doorstep(site);
    else if(which==='workshops'){
      p.set(-49.1,lawn,38.4);yaw=-PI/2-.31;
    }else if(which==='discoexit'){
      const hall=towers.find(t=>t.party);
      const [x,z]=hall.point(3.47);
      p.set(x,hall.lower,z);yaw=PI-hall.angle;
    }else if(which==='ufo'||which==='dairy'){
      dairy.visit(which);yaw=0;
    }else if(which==='orchid'||which==='orchidroof'){
      const top=which==='orchidroof';
      const [a,b]=top?garden.point(-2.71,0):garden.point(0,10.65);
      p.set(a,top?garden.upper:lawn,b);yaw=(top?PI/2:0)-garden.angle;
    }else if(tower){
      const above=which==='balcony',ballroom=which==='ballroom',display=which==='hatdisplay';
      const top=which===tower.room||above||display||ballroom;
      const [a,b]=above?tower.point(tower.dance+hall.balconyView.z*tower.danceScale,tower.danceSide+hall.balconyView.x*tower.danceScale):
        ballroom?tower.point(tower.dance+8.68*tower.danceScale,tower.danceSide):display?tower.point(-2.2,6.64):tower.point(top?tower.landing:which==='foyer'?tower.foyer:(tower.front??5.21)+4.13);
      p.set(a,above?tower.floor(a,b,tower.upper):top?tower.upper:lawn,b);
      yaw=(above?hall.balconyView.yaw:display?.77:0)-tower.angle;
      if(top)tower.prepare(true);
    }else if(which==='wheel'||which==='onboard'){
      const landing=which==='wheel'?wheelGate:stairs;
      const [x,z]=landing.point(0,which==='wheel'?10.7:26.34);
      yaw=PI-landing.angle;
      p.set(x,landing.height,z);
    }else if(which==='lift'&&lift){p.set(lift.x,lift.lower,lift.z+3.22);yaw=0;}
    else if(which==='lobby'){p.set(142.4,lawn,144);yaw=-PI/2;}
    else if(which==='treetop'){p.set(treeHouse.x,treeHouse.y+.137,treeHouse.z-treeHouse.landing);yaw=PI;}
    else if(which==='hollow'){p.set(treeHouse.lowerX,lawn,treeHouse.lowerZ-12.36);yaw=0;}
    else if(which==='court'){p.set(pool.x,lawn,pool.z-28.12);yaw=PI;}
    else if(which==='ballworks'){p.set(pool.x,lawn+courtY,pool.z+courtZ-7.27);yaw=PI;}
    else if(which==='pool'){p.set(slideX+1.1,slideSteps.height,37);yaw=PI/2;}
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
    }else if(stop){yaw=stop[2]??0;p.set(stop[0],beachHeight(stop[0],stop[1]),stop[1]);}
    else p.set(x,beachHeight(x,z),z);
    cancel();looking=dragBearing=false;bodyLag=0;bearing=yaw;tilt=0;lastDash=-Infinity;
    ledge=arrival?.ledge??null;swimming=air=false;
    launched=flight=gap=0;impactAge=1;
    shopPause=speed=turn=rise=buffer=squash=lean=lag=0;eyeY=p.y;arm=4.2;
    safe.copy(p);
  }
  const collision=new T.Vector3(),safe=new T.Vector3();
  visit('lake');
  function animalAt(x,z){
    const y=p.y+.43;
    return terrain.wildlife?.catContact(x,y,z,.49,normal);
  }
  function clear(x,z,skipAnimal=false){
    if(bath?.inside)return bath.clear(x,p.y,z);
    if(lift?.inHall)return lift.upperClear(x,z);
    if(dairy.inside)return dairy.clear(x,z);
    if(inRoom(p))return store.clear(x,p.y,z);
    if(!slideSteps.permits(p,x,z))return false;
    if(inArcade())return !arcade.occupied(arcade.side({x,z}),arcade.depth({x,z}),p.y);
    if(inClub())return !club.occupied(club.side({x,z}),club.depth({x,z}));
    const passageRoad=inBore(x,z,p.y-lawn)??(tunnel()&&projectRoad(x,z,gallery,gallery.width+1));
    if(passageRoad?.end>.0001){
      return passageRoad.d<gallery.width-.57&&p.y-lawn+1.23<boreRoof(passageRoad)&&
        !terrain.roadTraffic?.(x,p.y+.47,z,.44);
    }
    if(cottageWall(x,p.y+.43,z,.31))return false;
    if(bath?.atWall(x,p.y,z))return false;
    if(!courtClear(x,z,p.y,.46,terrain.rearGate)||lift?.gate?.blocks(x,z,.46))return false;
    if(terrain.carousel&&!terrain.carousel.clear(x,z))return false;
    const shop=street.clear(x,z,p.y);if(shop!=null)return shop;
    const step=belfry?.sample(x,z,p.y);
    if(step!=null)return !!step;
    const passage=garden.clear(x,z,p.y);
    if(passage!=null)return passage;
    if(onTree()&&deckDistance(x,z)>treeHouse.radius-.57)return false;
    const t=nearTower();
    if(t?.cinema&&p.y<t.lower+3.4&&t.obstructed(t.side({x,z}),t.depth({x,z})))return false;
    if(t&&p.y>=t.upper-.17&&p.y<t.upper+(t.party||t.pinball?8.7:3.66)){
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
    if(bath?.inside||lift?.inHall||dairy.inside||swimming||!animalAt(p.x,p.z))return;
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
    // Hold the paws on contact. Keep the camera and shop running, and
    // resume the current input or tap route with any time left in this step.
    if(shopPause>0){
      const held=min(dt,shopPause);
      shopPause-=held;
      lag=followLag(lag,0,held);
      dt-=held;
      if(dt<1e-8)return 0;
    }
    // Finish the short step from the rim to the centre of the switch.
    // Keep the zero-motion path in pose() so free look and the shop run.
    if(street.dining){
      const {x,z,face}=street.dining;
      if(face!=null)yaw+=angle(yaw,face)*(1-Math.exp(-dt*10));
      const d=Math.hypot(x-p.x,z-p.z);
      const stride=min(d,dt*4.78);
      if(d>0){p.x+=(x-p.x)*stride/d;p.z+=(z-p.z)*stride/d;}
      lag=followLag(lag,0,dt);
      return stride;
    }
    // Hold only voluntary travel until the paws have taken the weight.
    // Contact, platform carry, ground tests and the camera keep their clock.
    const stride=idle.rising?0:walkStep(dt,pedal,steer,pivot);
    return groundStep(dt,pedal,pivot,stride);
  }
  function walkStep(dt,pedal,steer,pivot){
    if(buffer>0&&!air&&!swimming){rise=11.45;buffer=0;air=true;}
    buffer=max(0,buffer-dt);
    const pace=street.flying?2.68:swimming?4.55:7.44;
    // Wheel input queues a bounded distance. Use the same collision
    // substeps as walking, even when a trackpad sends a burst of events.
    const following=route.active;
    const target=route.next();
    if(following&&!target)speed=0;
    if(target||aim!==null){
      const diff=angle(yaw,target?.heading??aim);
      // Ease an automatic turn from rest and brake as the head lines up.
      // Dragging the stick still follows the finger immediately.
      facingTime+=dt;
      const limit=dt*4.31*T.MathUtils.smoothstep(facingTime,0,.119);
      yaw+=clamp(damp(0,diff,15,dt),-limit,limit);
      turn=0;
      if(aim!==null&&abs(diff)<.003)aim=null;
      if(target){
        // Ramp up in 130 ms and brake over the last half-metre. Keep
        // checking the actual distance when a wall deflects the path.
        const aligned=1-T.MathUtils.smoothstep(abs(diff),.045,.29);
        const braking=Math.sqrt(target.distance/(pace*.083));
        speed=min(speed+dt*pace/.13,pace*aligned,pace*braking);
      }else speed=0;
    }else facingTime=0;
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
    bath?.cross(p,z);
    const stride=Math.hypot(p.x-x,p.z-z);
    if(target)route.progress(dt,length>.0001&&stride<length*.2);
    if(abs(run)>.0001&&stride<abs(run)*.1){dash=null;back=0;}
    lag=followLag(lag,target||dashing?stride:0,dt);
    if(swimming)phase+=dt*(4.4+abs(speed)*1.57);
    else if(!air&&stride>.000001)direction=Math.sign(length)||1;
    return stride;
  }
  function groundStep(dt,pedal,pivot,stride){
    // Platform motion is independent of walking, so resting paws stay still.
    if(!air){
      if(inClub()&&club.recordSpeed){
        const u=club.side(p)-club.danceSide,v=club.depth(p)-club.dance;
        const r=Math.hypot(u,v)/club.danceScale;
        if(r>1.04&&r<platter.radius){
          const a=club.recordSpeed*dt;
          const [x,z]=club.point(club.dance+v*cos(a)-u*sin(a),club.danceSide+u*cos(a)+v*sin(a));
          if(clear(x,z)){
            p.x=x;p.z=z;
            if(!joystick&&!pedal&&!route.active&&!pivot&&!dash&&aim===null)yaw-=a;
          }
        }
      }
      const belt=slideSteps.carry(p);
      if(belt&&clear(p.x+belt*dt,p.z))p.x+=belt*dt;
    }
    // Keep both paws on the velvet through the downstroke. The same
    // contact sets the launch height before the next substep.
    const pad=inClub()&&club.cushions&&cushion((club.side(p)-club.danceSide)/club.danceScale,
      (club.depth(p)-club.dance)/club.danceScale);
    if(pad&&!air){
      if(p.y<club.upper+.69&&pad.v<seat.open-.035&&stride>0){
        if(pad.v>seat.edge){rise=7.24;air=true;}
      }else if(pad.v<=seat.edge){
        const launch=club.cushions.press(pad.i,dt);
        if(launch){p.y=floor(p.x,p.z);rise=launch;air=true;}
      }
    }
    const ground=floor(p.x,p.z);
    const floatLevel=flotation(p.x,p.z);
    let limit=max(ground,floatLevel);
    // Follow a shelf or counter under the centre paw on descent. A roof
    // above the cat must never pull it through a shop ceiling.
    const road=tunnel();
    const indoors=bath?.inside||lift?.inHall||road||inRoom(p)||(air||ledge!=null?dairy.inside||street.active(p)||terrain.doors?.floor?.(p.x,p.z,p.y)!=null||garden.inside(p)||belfry?.sample(p.x,p.z,p.y)||nearTower()?.inside(p):false);
    if(!indoors&&((air&&rise<=0)||ledge!=null)){
      ledge=terrain.rooftop(p.x,p.y,p.z,null,true);
      if(ledge!=null&&ledge<=p.y+.09)limit=max(limit,ledge);
    }
    if(p.y>limit+.135)air=true;
    if(ledge!=null&&ledge<=ground)ledge=null;
    const departure=p.y;
    impactAge+=dt;
    if(air){
      // Read the actual impulse, including cushions, a shop pop and a
      // breach from water. Walking over a lip starts in the fall phase.
      if(!flight){launchY=p.y;launched=max(0,rise);impactAge=1;squash=0;}
      flight+=dt;
      // Updraught reaches the jump apex without lifting a walking cat.
      const draft=street.wind;
      rise-=(22.1-16.5*draft*T.MathUtils.smoothstep(p.y-ground,1.81,2.81)*
        (1-T.MathUtils.smoothstep(rise,0,5.2)))*dt;
      const overhead=bath?.inside?null:accessFloor(p.x,p.z,Infinity,true);
      if(rise>0&&overhead!=null&&overhead>p.y+1.08&&overhead<p.y+1.87+rise*dt)rise=0;
      if(road&&rise>0&&p.y+1.29+rise*dt>lawn+boreRoof(road))rise=0;
      if(inRoom(p)&&rise>0&&p.y+1.33+rise*dt>store.ceiling(p.y))rise=0;
      if(inArcade()&&rise>0&&arcade.roomWall(p.x,p.y+1.17+rise*dt,p.z))rise=0;
      if(!bath?.inside&&!road&&indoors&&rise>0&&garden.ceiling(p,rise*dt))rise=0;
      if(rise>0&&p.y<lawn+3.4&&bath?.corridor(p.x,p.z)&&p.y+1.28+rise*dt>lawn+3.52)rise=0;
      if(!indoors&&rise>0&&terrain.blocked(p.x,p.y+1.19+rise*dt,p.z,.21,true,collision,false,true))rise=0;
      p.y+=rise*dt;
    }
    drop.step(dt,p.y,limit,air,rise,departure);
    if(!air||p.y<=limit){
      if(air){
        squash=min(1,-rise*.1);
        impactAge=0;
        dash=null;
      }
      p.y=limit;air=false;rise=0;
    }
    if(!air)flight=0;
    gap=air?max(0,p.y-limit):0;
    swimming=!air&&ground<floatLevel;
    if(swimming)drop.reset();
    squash=damp(squash,0,10,dt);
    return stride;
  }
  let steeringKeys=false;
  function update(dt,camera,pedal,steer,pivot){
    releasePose();
    steeringKeys=!!(pedal||joystick);
    if(bath)bath.eye=camera.position;
    clock+=dt;
    dairy.update(dt);
    if((riding?.dance||club?.privateVisit)&&ballroomShot(dt,camera,!!(pedal||pivot)))return;
    if(!bath?.inside&&!lift?.inHall&&!chambers.active&&!riding&&!sliding&&!air&&!kite.active&&!dairy.inside){
      const inside=chambers.check();
      if(inside){
        cancel();speed=buffer=rise=lag=lean=0;ledge=null;swimming=air=looking=dragBearing=false;
        chambers.open(inside,'',camera);
      }
    }
    if(chambers.active||kite.active||sliding||riding){resetPose();chase.reset();}
    if(chambers.active){
      const out=chambers.update(dt,camera,cat,pedal,steer);
      if(out==null){clothes.follow(dt,Math.abs(pedal),0,yaw);return;}
      habits.afterEvent();
      cancel();speed=rise=buffer=bodyLag=lag=0;bearing=yaw=out;arm=2.81;tilt=0;
      eyeY=p.y;safe.copy(p);
    }
    if(kite.active){
      restCat(cat);
      const landed=kite.update(dt,camera,cat,steer);
      clothes.follow(dt,1,0,kite.yaw);
      if(landed){
        habits.afterEvent();
        flight=0;impactAge=0;squash=.64;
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
    if(bath?.inside&&bath.concert){
      const x=p.x,z=p.z,previous=yaw;
      if(bath.concert.advance(dt,p,swimming,yaw,camera,bath.clock)){
        cancel();chase.reset();direction=1;safe.copy(p);
        looking=dragBearing=false;
        buffer=rise=speed=lag=lean=bodyLag=tilt=0;arm=4.2;eyeY=p.y;
        yaw=bearing=bath.concert.yaw;
        const travel=Math.hypot(p.x-x,p.z-z);
        phase+=dt*4.4+travel*1.57;
        // Preserve the real floating rig, accessories and water contact.
        // The bath composes its shot after the three swimmers are posed.
        pose(dt,camera,travel,previous,0,false);
        return;
      }
    }
    const service=mill?.milliner;
    if(service?.busy)shopPause=max(0,shopPause-dt);
    if(service?.busy||store.busy||(!sliding&&!riding&&!air&&inRoom(p)&&store.touch(p,yaw,clothes))){
      const tailor=service?.busy?service:store;
      const x=p.x,z=p.z,old=yaw;
      cancel();resetPose();chase.reset();
      speed=buffer=rise=bodyLag=lag=lean=tilt=0;direction=1;
      looking=dragBearing=false;
      yaw=tailor.step(dt,p,camera,cat);
      safe.copy(p);eyeY=p.y;
      const resume=tailor.handingBack;
      if(resume){bearing=yaw;arm=4.2;}
      pose(dt,resume?camera:null,tailor.repositioned?0:Math.hypot(x-p.x,z-p.z),old,1,false);
      if(resume)tailor.handBack(camera);
      else if(!tailor.busy){bearing=yaw;arm=2.66;}
      return;
    }
    if(!sliding&&!riding){
      const exit=slideExit(p);
      const chute=exit||(inRoom(p)&&!air&&p.x<slideX-1.68&&chutes.find(s=>(!s.closed||levelAt(p.y)===2)&&abs(p.z-s.lane)<.935));
      if(chute){
        cancel();buffer=rise=speed=0;
        returning=!!exit;
        resetPose();
        chase.reset();
        sliding=(returning?slideBack:slideRide)(chute,root,camera);
        air=swimming=dragBearing=false;
        tube.visible=false;
        ledge=null;mark.visible=false;
      }
    }
    if(sliding){
      restCat(cat);
      const finished=sliding(dt,cat);
      clothes.follow(dt,1,0,PI-root.rotation.y);
      if(finished){
        sliding=null;
        habits.afterEvent();
        yaw=PI-root.rotation.y;looking=returning;
        if(!returning){bearing=yaw;tilt=0;}
        lean=lag=bodyLag=coast=0;arm=4.2;
        p.y=floor(p.x,p.z);eyeY=p.y;safe.copy(p);
        cancel();speed=rise=buffer=0;
        for(const {hip} of cat.legs)hip.rotation.x=0;
      }
      return;
    }
    if(street.dining){pedal=steer=0;pivot=false;}
    if((pedal||pivot)&&(route.active||aim!==null||joystick))cancel();
    if(!street.dining&&!street.flying&&!riding&&!air&&!swimming&&
      (pedal||pivot||joystick?.force||route.active||aim!==null||dash||back||buffer))idle.wake();
    if(pedal||pivot||riding||(route.active&&!watchCounter)||aim!==null)faceView();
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
      restCat(cat);
      riding.t+=dt;
      const heading=riding.dairy(riding.t,cat);
      if(heading==null){clothes.follow(dt,0,0,yaw);return;}
      yaw=bearing=heading;
      habits.afterEvent();
      safe.copy(p);riding=null;cancel();tilt=0;eyeY=p.y;arm=4.2;
    }else if(riding)moved=rideLift(dt)||0;
    else for(let i=0;i<count;i++){
      const interval=dt/count;
      moved+=step(interval,pedal,steer,pivot);
      if(bath?.inside)continue;
      // Same physics clock as the paws. The plate continues its stroke
      // during a contact stop, without freezing the camera or the show.
      const inWorks=lift?.pads&&(lift.inHall||
        abs(p.x-lift.x)<14&&abs(p.z-lift.centerZ+1)<13&&p.y<lift.lower+4);
      if(service&&mill.inside(p)){
        const down=!air&&!swimming&&!ledge;
        if(service.weigh(interval,p,down,yaw,cat,clothes,camera)){
          shopPause=contactTime;
          cancel();speed=turn=effort=buffer=rise=bodyLag=0;
          p.y=floor(p.x,p.z);
          break;
        }
        if(down)p.y=floor(p.x,p.z);
      }else if(dairy.inside||inWorks){
        const grounded=!air&&!swimming&&ledge==null;
        const hit=dairy.inside?dairy.weigh(interval,grounded):lift.weigh(interval,p,grounded);
        if(grounded)p.y=floor(p.x,p.z);
        if(hit){
          shopPause=contactTime;
          speed=turn=effort=moved=0;
        }
      }
      if(!air&&!swimming){
        const event=dairy.start(camera,yaw);
        if(event){
          cancel();looking=dragBearing=false;
          speed=buffer=rise=bodyLag=lag=0;ledge=null;
          resetPose();chase.reset();riding={dairy:event,t:0};return;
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
    if(bath?.concert?.active)bath.concert.cancel();
    if(bath)bath.inside=false;
    // The approach samples base terrain. Snapping to a raised pavement
    // must not count as a stride while the new cat waits for its cue.
    const moved=Math.hypot(q.x-p.x,q.z-p.z);
    p.copy(q);p.y=floor(p.x,p.z);
    safe.copy(p);clock+=dt;direction=1;
    pose(dt,camera,moved,yaw,1,false);
  }
  function pose(dt,camera,moved,startYaw,pedal,pivot){
    releasePose();
    if(moved||pedal||pivot||joystick||riding||air)portrait=0;
    const pivotAngle=air?0:angle(yaw,startYaw),pivotStride=abs(pivotAngle)*.46;
    let dx=sin(yaw),dz=-cos(yaw);
    const velocity=moved/max(dt,.0001);
    const onBelt=slideSteps.carry(p),free=!air&&!swimming&&!riding&&!onBelt;
    const streetShop=street.active(p);
    const natural=free&&!!camera&&!controlsLocked()&&!street.dining&&!street.flying&&!streetShop?.slot.current?.typing&&!shopPause;
    const outside=natural&&!bath?.inside&&!streetShop&&!inRoom(p)&&!lift?.inHall&&!dairy.inside&&ledge==null;
    // Keep visual contact with raised asphalt after the ears and gait
    // relax. Leave the controller, collision height and camera at p.
    const surfaceAt=outside&&streetPlan.pavementY;
    const roadY=surfaceAt?surfaceAt(p.x,p.z,p.y):-Infinity;
    let roadLift=0;
    if(roadY>p.y){
      // A centre dash beneath the belly should not lift all four feet.
      const bed=min(roadY,surfaceAt(p.x+.22,p.z,p.y),surfaceAt(p.x-.22,p.z,p.y),
        surfaceAt(p.x,p.z+.22,p.y),surfaceAt(p.x,p.z-.22,p.y));
      roadLift=max(0,bed-p.y);
    }
    cat.root.position.y=roadLift;
    // A stationary cat in a live lane is still on the road.
    roadCheck-=dt;
    if(!outside){roadHere=false;roadCheck=0;}
    else if(velocity>.045||roadCheck<=0){roadHere=onCarriageway(p);roadCheck=.22;}
    const crossing=roadHere;
    const edge=lip.update(dt,p,yaw,natural&&!bath?.inside&&!streetShop&&!inRoom(p)&&!dairy.inside&&!lift?.inHall&&
      !inClub()&&!inArcade()&&!crossing&&velocity<3.1);
    const impactPose=drop.settle(dt,air);
    caution=natural?damp(caution,crossing?1:0,crossing?14:9.2,dt):0;
    if(caution<.002)caution=0;
    if(!swimming&&!air){
      // The simulation can substep a dash many times. Advance the gait
      // once from the distance actually cleared, including backing up.
      trot=damp(trot,T.MathUtils.smoothstep(velocity,1.65,5.9),19,dt);
      // Shorter, lower steps without changing the actual walking speed.
      const length=catStride(cat,trot)*(1-caution*(.164-.092*trot));
      const cycles=max(moved/(size*length),abs(pivotAngle)/1.2);
      if(cycles>.000001){
        advance=moved/(size*cycles);
        corner=pivotAngle/(cycles*direction);
        phase+=direction*2*PI*min(cycles,dt*(4.75+2.97*caution));
      }
      effort=damp(effort,clamp(max(velocity,pivotStride/max(dt,.0001))/.76,0,1),22,dt);
      if(effort<.001)effort=0;
    }else effort=trot=0;
    const travel=swimming?clamp(velocity/5,0,1):effort;
    const floatLevel=flotation(p.x,p.z);
    const slope=clamp((max(floatLevel,floor(p.x+dx*.36,p.z+dz*.36))-
      max(floatLevel,floor(p.x-dx*.36,p.z-dz*.36)))/.72,-.94,.94);
    // The airborne pitch is a pose, never a ground normal for the paws.
    const grade=Math.atan(slope)*(onBelt?.88:1);
    lean=damp(lerp(lean,grade,impactPose.rear),swimming?0:air?rise*.028:grade,15,dt);
    if(!idle.rising)bodyLag=damp(bodyLag,0,21,dt);
    root.rotation.y=PI-yaw+bodyLag;
    const {body,head,legs,tail}=cat;
    // Panning the camera is fine. Walking into a wall, following a path
    // or waiting in a moving lift is not a rest.
    if(!free){idle.reset();caution=0;}
    const quiet=!street.dining&&!pedal&&!pivot&&!joystick?.force&&!dash&&!back&&
      !route.active&&aim===null&&!buffer&&velocity<.01&&abs(turn)<.01&&abs(speed)<.01;
    const seated=free?idle.update(cat,dt,quiet&&!crossing&&edge.amount<.1,street.dining?.sitting||!!street.flying,
      natural&&ledge==null&&abs(slope)<.08):0;
    // The button bottoms out under the paws. Fold the knees, then let
    // the heavier head and loose tail catch up, without moving the lens.
    const weight=settle(shopPause);
    const bounce=travel*(.006+.016*trot)*(1-cos(phase*2))*(1-.66*caution);
    const low=caution*(1-seated);
    const impact=air||swimming?0:clamp(squash*2.16*T.MathUtils.smoothstep(impactAge,0,.079),0,1);
    const trail=squash*(1-T.MathUtils.smoothstep(impactAge,0,.085));
    body.position.y=(swimming?.65:cat.height)+(swimming?.034*sin(clock*4.71):.012*sin(clock*3)*(1-travel)+bounce-clamp(.148*impact+.094*weight,-.024,.157))-cat.height*.181*low;
    // Resume the ground lean from the landing pose. The camera's
    // independent smoothing can still contain some descent velocity.
    const settled=T.MathUtils.smoothstep(impactAge,0,.143);
    // Road paint can sit above the root. Never stack a landing crouch
    // and a road crouch past the travel available in the short legs.
    if(low&&impactAge<.42){
      const raised=clamp((floor(p.x,p.z,true)-p.y-roadLift)/size,0,.175);
      const room=.218*(cat.height-.031)/.619;
      body.position.y=max(body.position.y,cat.height+raised-room);
    }
    // Share the new wrist / hock sequence with a downward jump. Extra
    // separation between front and rear contact belongs only to a drop.
    const stretch=impactPose.reach;
    body.position.y+=.184*impactPose.rear-.045*impactPose.land;
    const landingPitch=.274*impactPose.rear;
    body.rotation.set(-lean*settled+shoulderDip(low)+landingPitch,0,.027*travel*sin(phase)+.062*turn,'YXZ');
    if(cat.bobtail||swimming){
      tail.rotation.set(swimming?-1.21+.097*sin(clock*6):-.205+.121*cos(clock*2.42),0,.36+.305*sin(clock*3.08)+turn*.36);
      if(cat===shortTail&&!swimming)tail.rotation.x-=.63-.3*travel;
    }else tail.rotation.set(-.24-.50*trot+.042*travel*cos(phase*.5),0,.185+.11*turn);
    tail.rotation.x-=low*(cat===shortTail?.235:.69);
    if(shopPause>0)tail.rotation.x+=.17*settle(shopPause+contactTime*.125);
    let flightPitch=0;
    if(air){
      const up=rise>0,fromGround=launched>.01;
      // Resolve the descent against remaining clearance, including a
      // roof or platform above the original launch height.
      const left=2*gap/(Math.sqrt(rise*rise+44.2*gap)+abs(rise)+.0001);
      const brace=launched>=7?.043:0;
      const t=up?.5*(1-clamp(rise/max(.01,launched-22.1*brace),0,1)):
        .5+.5*(1-T.MathUtils.smoothstep(left,0,clamp(launched/22.1,.27,.52)));
      const power=fromGround?clamp(.46+launched*.047,.55,1):T.MathUtils.smoothstep(flight,0,.13)*.8;
      const load=up?1-T.MathUtils.smoothstep(t,.012,.125):0;
      const reach=clamp(.57+velocity*.077,.57,1);
      const preload=brace?T.MathUtils.smoothstep(flight,0,brace):1;
      body.position.y=cat.height-.128*load*power*preload;
      body.rotation.x=lerp(power*(up?-.28:.226)*sin(2*PI*(up?t:1-t)),.48,stretch);
      body.position.y+=.119*cat.length*stretch;
      const hide=up?T.MathUtils.smoothstep(flight,0,.052):1;
      tail.rotation.x-=power*hide*(cat.bobtail?.33:.937)*sin(PI*t);
      tail.rotation.z*=1-.8*power*sin(PI*t);
      flightPitch=-.71*body.rotation.x+.071*power*sin(PI*t)-.56*lean;
      if(brace&&flight<=brace&&up)catFeet(cat,phase,0,0,null,0,0,0,0,power*preload);
      else catLeap(cat,t,power,reach,clamp(-rise*.1,0,1));
      // Spend the first two or three visual frames bending at the ankle.
      // The simulated root has already jumped and the player can steer.
      if(brace&&flight<.173){
        const release=T.MathUtils.smoothstep(flight,brace,.173);
        body.position.y-=max(0,min(gap,p.y-launchY))*(1-release)/size;
      }
    }else if(swimming){
      restCat(cat);
      for(const {hip,sign,front} of legs){
        hip.rotation.x=-.37*front+.74*sign*sin(phase);
        hip.scale.y=.85;
      }
    }else if(seated<1){
      catFeet(cat,phase,effort*(1-.89*trail)*(1-impactPose.rear),trot,ledge!=null?null:(side,at)=>{
        const x=p.x+size*(dx*at+dz*side),z=p.z+size*(dz*at-dx*side);
        let ground=floor(x,z,true);
        if(surfaceAt){
          const pad=surfaceAt(x,z,p.y);
          if(pad!==-Infinity)ground=max(pad,surfaceAt(x+.077,z,p.y),surfaceAt(x-.077,z,p.y),
            surfaceAt(x,z+.077,p.y),surfaceAt(x,z-.077,p.y));
        }
        return (ground-p.y-roadLift)/size+(at<0?.249*impactPose.rear:0);
      },advance,corner,low,landingPitch,impact,trail*(1-impactPose.rear));
    }
    if(seated){
      idle.apply(seated,clock);
      // Once seated the legs blend away from the gait solver. Carry
      // the resting pose onto any painted edge beneath the paws.
      if(roadY!==-Infinity){
        let top=roadY;
        for(const {hip} of legs){
          const side=hip.position.x*size,at=(hip.position.z+.045*hip.scale.z)*size;
          const x=p.x+dx*at+dz*side,z=p.z+dz*at-dx*side;
          top=max(top,surfaceAt(x,z,p.y),surfaceAt(x+.072,z,p.y),surfaceAt(x-.072,z,p.y),
            surfaceAt(x,z+.072,p.y),surfaceAt(x,z-.072,p.y));
        }
        cat.root.position.y+=seated*clamp(top-p.y-roadLift,0,.08);
      }
    }
    const turnYaw=-.28*turn,walkPitch=.56*lean*settled+.024*cos(phase*2)*travel+.119*weight+.049*low+flightPitch+.102*impact;
    const glance=attention.update(cat,dt,seated,travel,low,streetShop,natural,trot,turnYaw,walkPitch);
    const peek=edge.amount;
    const mood=habits.update(dt,{
      canScratch:false,allowed:natural&&!idle.resting&&!idle.rising&&!inClub()&&!inArcade(),onRoad:crossing,inShop:!!streetShop||inRoom(p),
      calm:quiet&&abs(slope)<.13&&caution<.04&&!impactPose.land,edge:peek>.05,glance,seated,
      boots:!!clothes.slots[2],trot
    });
    const yawHead=lerp(clamp(turnYaw+glance.yaw,-1.23,1.23),edge.side,peek);
    const pitchHead=lerp(clamp(walkPitch+glance.pitch,-.69,.34),.54,peek)+(cat.restPitch||0);
    const tiltHead=.019*sin(clock*2)-.113*yawHead-.026*glance.focus*sin(3*yawHead);
    head.rotation.set(pitchHead+.065*mood.sniff-.13*stretch-.197*impactPose.rear,yawHead,tiltHead,glance.focus||peek?'YXZ':'XYZ');
    if(mood.sniff||peek>.0001){
      nose=head;neckHome.copy(head.position);
      const extend=.073*mood.sniff+.047*peek;
      head.position.x+=extend*sin(yawHead);
      head.position.z+=extend*cos(yawHead);
      head.position.y-=.037*mood.sniff+.048*peek;
    }
    cat.blink(clock,max(glance.focus,peek),glance.eyeX*(1-peek),lerp(glance.eyeY,-.155,peek));
    balanceTail(cat,glance.alien?{tail:0,flick:0}:mood,impactPose,edge,seated,low,clock);
    const tailTurn=abs(turn)>.01?turn:clamp(pivotAngle/max(.0001,dt*3),-1,1);
    carryTail(cat,dt,seated,tailTurn,trot,travel,low,phase,glance.alien?0:mood.flick,glance.alien);
    if(mood.kind)groom.apply(cat,mood.kind,mood.t,mood.weight);
    // A shop can drive the paws after locomotion. Fit the outfit once,
    // after the last pose of this frame, so boots and scarf move together.
    if(!street.dining?.meal.gait)clothes.follow(dt,travel,seated,yaw);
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
    mark.rotation.x=-PI/2;mark.position.y=max(floor(p.x,p.z),roadY)-p.y+.027;
    mark.scale.set((.29+.033*seated)*cat.girth,(.50-.08*seated)*cat.length,1);mark.material.opacity=.21/(1+max(0,-mark.position.y));
    if(!camera)return;
    framed=false;
    if(portrait){
      chase.reset();lens.reset();resumeClub=false;
      const {angle:a,full,high}=portrait;
      const y=full?.553:size*(cat.height+head.position.y)+.039;
      const z=full?.056:size*(head.position.z+.095);
      const d=(full?2.47:1.245)*max(1,(full?.96:.69)/camera.aspect);
      const elevation=portrait.elevation??(high?.51:full?.115:.025);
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
    const ease=chase.enabled&&!riding&&!swimming;
    if(ease)chase.update(p,bearing,tilt,dt);
    else chase.reset();
    const viewYaw=ease?chase.yaw:bearing,pitchOffset=ease?chase.tilt:tilt;
    const cameraLean=(walking?clamp(lean,-.28,.28):lean)*cos(viewYaw-yaw);
    dx=sin(viewYaw);dz=-cos(viewYaw);
    eyeY=damp(eyeY,p.y,air?7:ease?11:16,dt);
    // Include the extra follow distance in the wall probe.
    const trip=riding?.tower?riding:null;
    const cabin=trip?T.MathUtils.smoothstep(trip.t,0,.51)*(1-T.MathUtils.smoothstep(trip.t,5.24,6.26)):0;
    const building=nearTower(),landing=building&&abs(p.y-building.upper)<(building.party||building.pinball?8.7:3.47);
    const inSuite=landing&&building.inside(p);
    const inBallroom=inSuite&&building.party&&!trip;
    const freeOrbit=inBallroom&&ease&&lens.enabled;
    const selected=riding?4.2:chase.distance(dt);
    const range=freeOrbit?4.2:selected;
    const full=lerp(range+lag,.90,cabin);
    const onPyramidLift=lift&&liftOccupied&&lift.contains(p.x,p.z);
    let reach=bath?bath.boom(p,full):full;
    // Orbit overhead on the way down. Looking up, stop the boom above
    // the lawn and let just the gaze continue into the sky.
    // Inside the clock tower, bring the eye over the cat as it looks up.
    // Otherwise the camera can stay outside, looking at the entrance canopy.
    const door=pitchOffset<-.26?route.nearby():null;
    const overhead=door?.gallery?T.MathUtils.smoothstep(3.5-door.depth(p),0,1.2)*
      T.MathUtils.smoothstep(-pitchOffset,.26,1.36):0;
    const boom=clamp(pitchOffset,-.225,1.355)*(1-overhead),span=cos(boom)*(1-overhead);
    const inGarden=garden.inside(p),inClock=belfry?.sample(p.x,p.z,p.y);
    // Lengthen the original sight line. Keep the pitch of a manual
    // orbit and the height at nearby obstacles independent of zoom.
    const swing=sin(boom)*3.7*range/4.2;
    const followHeight=eyeY+(dairy.inside?2.92:2.09)+swing+.295*(range-4.2)-cameraLean*.89;
    // On the playable felt the silver balls roll just above eye level.
    // Look down over them without chasing any one ball with the camera.
    const inArcadeRoom=inSuite&&building.pinball&&!trip;
    const tableView=inArcadeRoom?building.tableView(p):0;
    const eye=max(followHeight+2.27*tableView,swimming?surface(p.x,p.z)+1.74:-Infinity);
    // Use the player's clock so opening titles, map and hidden tabs pause the show.
    if(inSuite&&building.cinema&&!trip)building.tick(dt,p);
    if(inSuite&&building.cinema&&!trip&&!walking&&!looking&&building.inPlace(p)&&
      cos(bearing+building.angle)>.94&&abs(tilt)<.14){
      chase.reset();
      framed=true;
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
    // Keep the Palace crown below the park title and the cat on the carpet.
    // Ease back to the normal orbit as soon as the player looks away.
    const facing=building?.cinema&&(!trip||trip.leaving)?max(0,cos(bearing+building.angle))*
      (1-T.MathUtils.smoothstep(abs(tilt),.08,.65)):0;
    const canopy=facing&&abs(p.y-building.lower)<.36?
      facing*T.MathUtils.smoothstep(building.depth(p),12.3,15)*
      (1-T.MathUtils.smoothstep(building.depth(p),16.48,17.98))*
      (1-T.MathUtils.smoothstep(abs(building.side(p)),1,6)):0;
    const stalls=facing&&inSuite?facing*T.MathUtils.smoothstep(-building.depth(p),2.36,4.49):0;
    // On the pyramid ride, ease into the upper room's portrait framing
    // by height. Changing the render layer must not change the lens.
    const hallView=onPyramidLift&&riding?
      T.MathUtils.smootherstep(p.y,lift.lower+2,lift.upper-1.3):lift?.inHall?1:0;
    if((hallView||dairy.inside)&&camera.aspect<.88){
      const widen=(dairy.inside?1:hallView)*(1-T.MathUtils.smoothstep(camera.aspect,.5,.88));
      camera.fov=lerp(camera.fov,103,widen);
      camera.updateProjectionMatrix();
    }
    if(palace||reception||canopy||stalls){
      const portrait=camera.aspect<.85;
      camera.fov=lerp(camera.fov,portrait?98:palace?86:80,palace||reception);
      camera.fov=lerp(camera.fov,portrait?108:96,canopy);
      camera.fov=lerp(camera.fov,portrait?100:84,stalls);
      camera.updateProjectionMatrix();
    }
    if(lobby)reach=min(reach,lerp(range,building.cinema?2.68:2.04,lobby));
    const road=tunnel();
    const wall=(x,y,z)=>{
      if(bath?.inside)return bath.wall(x,y,z);
      if(p.y<lawn+3.4&&bath?.corridor(p.x,p.z)&&bath.atWall(x,y,z))return true;
      if(lift?.inHall)return lift.upperWall(x,y,z);
      if(lift&&abs(p.x-lift.x)<14&&abs(p.z-lift.centerZ)<14&&p.y<lift.upper&&lift.lowerWall(x,z,y))return true;
      if(dairy.inside)return dairy.wall(x,z,y);
      if(inSuite&&(building.party||building.pinball))return building.roomWall(x,y,z);
      if(building?.cinema&&!inSuite&&!riding&&building.foyerWall?.(x,y,z))return true;
      if(inRoom(p))return store.wall(x,y,z,p);
      if(road){
        const q=projectRoad(x,z,gallery,gallery.width+6);
        if(q?.end>.0001)return q.d>gallery.width-.23||q.end>25&&y>lawn+boreRoof(q)-.22;
      }
      return cottageWall(x,y,z,.123,true)||passageWall(x,y,z)?true:inGarden?garden.wall(x,y,z):inClock?belfry.wall(x,y,z):inSuite?building.roomWall(x,y,z):
      street.wall(x,y,z)??terrain.cameraBlocked(x,y,z,.165,true,true);
    };
    const eyeFloor=(x,z)=>inSuite&&building.cinema?building.cameraFloor(x,z):floor(x,z);
    // The dance hall has its own wall profile, including the foyer and
    // gallery. Test it along the boom before applying the outer limits.
    if(freeOrbit){
      const s=building.danceScale,side=(building.side(p)-building.danceSide)/s;
      const depth=(building.depth(p)-building.dance)/s;
      if(camera.aspect<.56&&abs(side)>11.45){
        const edge=T.MathUtils.smoothstep(abs(side),11.45,13.32);
        const across=T.MathUtils.smoothstep(-Math.sign(side)*sin(viewYaw+building.angle),-.04,.884);
        const limit=clamp(360/PI*Math.atan(.531/camera.aspect),camera.fov,98);
        camera.fov=lerp(camera.fov,limit,edge*across);
        camera.updateProjectionMatrix();
      }
      const hallPitch=(camera.aspect>=1?.112:.184)*max(0,cos(bearing+building.angle));
      const aim=Math.atan2(eyeY+1.21+cameraLean*.89-eye+swing,full+1.58)-pitchOffset+hallPitch;
      const x=-dx*span*full+chase.x,z=-dz*span*full+chase.z;
      arm=lens.update(dt,camera,{p,x,z,extra:(selected-range)*span,
        y:eye,aim,tilt:pitchOffset,resume:resumeClub,head:q=>head.getWorldPosition(q),
        blocked:(x,y,z)=>building.roomWall(x,y,z),
        floor(x,z){
          const a=(building.side({x,z})-building.danceSide)/s,b=(building.depth({x,z})-building.dance)/s;
          return building.upper+max(galleryFloor(a,b)*s+.79,stairEye(a,b,side,depth)*s);
        }
      });
      chase.compensate(camera,dt,lens.space);
      resumeClub=false;roomPulse(camera,building.discoShow);
      return;
    }
    lens.reset();resumeClub=!!trip?.tower.party;
    const blockDoor=building&&!riding&&(landing||abs(p.y-building.lower)<3.14);
    // Sample from the actual player to the trailing eye, so the lag
    // cannot carry the lens through a corner. Probe just beyond the boom.
    const shiftX=ease?chase.x:0,shiftZ=ease?chase.z:0;
    const rayX=-dx*span+shiftX/full,rayZ=-dz*span+shiftZ/full;
    const probe=full+(ease?.57:0);
    let wallDistance=Infinity;
    if(onPyramidLift){
      // The pyramid's open platform turns the rider around in a narrow
      // well. Keep the trailing lens within the same well during that turn.
      for(let d=.25;d<probe+.2;d+=.20){
        const sample=min(d,probe);
        if(!lift.contains(p.x+sample*rayX,p.z+sample*rayZ)){
          wallDistance=max(.28,sample-.32);
          break;
        }
      }
    }
    for(let d=.46;cabin<1&&d<probe+.23;d+=.23){
      const sample=min(d,probe);
      const x=p.x+sample*rayX,z=p.z+sample*rayZ,y=lerp(p.y+.85,eye,min(1,sample/full));
      if(blockDoor&&abs(building.depth({x,z}))<1.78&&abs(building.side({x,z}))<1.64){
        wallDistance=min(wallDistance,max(.38,sample-.18));break;
      }
      if(eyeFloor(x,z)>y-.14||wall(x,y,z)){
        wallDistance=min(wallDistance,max(.35,sample-.25));break;
      }
    }
    if(wallDistance!==Infinity)reach=ease?min(reach,wallDistance):wallDistance;
    const margin=ease&&wallDistance!==Infinity?.21*(1-T.MathUtils.smoothstep(wallDistance-full,0,.37)):0;
    arm=min(reach,damp(arm,ease?min(range,max(.35,reach-margin)):range,ease?3.7:6,dt));
    const length=min(arm+lag,reach),distance=length*span;
    const cameraX=p.x+rayX*length,cameraZ=p.z+rayZ*length;
    const behindFloor=eyeFloor(cameraX,cameraZ);
    const clearance=inGarden&&behindFloor>p.y+.28?.86:.54;
    camera.position.set(cameraX,max(lerp(p.y+1.04,eye,arm/range),p.y+1.03,
      inBallroom?building.upper+.54:behindFloor+clearance),cameraZ);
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
    let headroom=-Infinity;
    if(inBallroom){
      const q=camera.position,u=building.side(q)-building.danceSide,v=building.depth(q)-building.dance;
      const s=building.danceScale,w=(hall.half-.55)*s,a=clamp(u,-w,w),b=clamp(v,(hall.rear+.48)*s,(hall.front-.46)*s);
      const [x,z]=building.point(b+building.dance,a+building.danceSide);
      // A sideways tail just fills a tall phone when the wall cuts the
      // boom short. Ease from the distance to the wall and the viewing
      // direction, never from the discontinuous length of a blocked ray.
      const side=building.side(p)-building.danceSide;
      if(camera.aspect<.56&&abs(side)>11.45*s){
        const edge=T.MathUtils.smoothstep(abs(side)/s,11.45,13.32);
        const across=T.MathUtils.smoothstep(-Math.sign(side)*sin(viewYaw+building.angle),-.04,.884);
        const limit=clamp(360/PI*Math.atan(.531/camera.aspect),camera.fov,98);
        camera.fov=lerp(camera.fov,limit,edge*across);
        camera.updateProjectionMatrix();
      }
      const under=building.upper+galleryFloor(a/s,b/s)*s+.79;
      headroom=building.upper+stairEye(a/s,b/s,side/s,(building.depth(p)-building.dance)/s)*s;
      q.set(x,min(max(q.y,under,headroom),building.upper+hall.spring*s+.49*Math.sqrt(w*w-a*a)),z);
    }
    camera.up.set(0,1,0);
    const focus=min(1,arm/4.2);
    // Leave space between the entrance marquees and the top controls.
    const horizon=eyeY+1.21+cameraLean*.89;
    const targetY=lerp(p.y+.7,horizon,focus);
    const pitch=Math.atan2(targetY-camera.position.y+swing*arm/range,arm+lag+1.58*focus+.77*close);
    const interior=landing&&!trip&&(building.workshop||building.party||building.pinball)?Math.max(0,cos(bearing+building.angle)):0;
    const hallPitch=((building?.party||building?.pinball)&&camera.aspect>=1?.112:.184)*(1-tableView);
    const stair=!bath?.inside&&Math.abs(p.x-pool.x)<2.36&&p.y<lawn+12?
      T.MathUtils.smoothstep(p.z-pool.z,-22.62,-18.4)*(1-T.MathUtils.smoothstep(p.z-pool.z,-12.93,-9.91)):0;
    const incline=Math.atan2(p.y+.99-camera.position.y,Math.max(.7,distance))-.68*pitchOffset;
    const foundry=lift&&!lift.inHall&&abs(p.x-lift.x)<14&&p.y<lift.upper-2&&p.z>lift.centerZ-14 ? 1-T.MathUtils.smoothstep(p.z-lift.centerZ,9.43,14):0;
    const court=abs(p.x-pool.x)<11&&abs(p.z-pool.z-courtZ)<9.5&&abs(p.y-lawn-courtY)<2.2?
      T.MathUtils.smoothstep(p.z-pool.z,-10.47,-8.21):0;
    // A short camera arm near the tail used to aim almost straight at
    // the sand. Retain a view of the arch when walking up to the gate.
    const approachZ=p.z-pool.z;
    const gateView=bath?.inside?0:(1-T.MathUtils.smoothstep(abs(p.x-pool.x),1.42,3.6))*
      (1-T.MathUtils.smoothstep(abs(approachZ+27),3.18,5.37))*T.MathUtils.smoothstep(-cos(bearing),.8,1);
    const gatePitch=Math.atan2(p.y+1.32-camera.position.y,Math.max(1,distance-22.42-approachZ));
    const wantedPitch=clamp(lerp(lerp(pitch,gatePitch,gateView*(1-.5*close))-pitchOffset,incline,stair)+.216*foundry+.189*court+(dairy.inside?.28:lift?.inHall?.21:0)+(inClock&&p.y<0?.177:0)+(inGarden?min(cameraLean*.72,.16):0)+.23*cabin+.105*lobby+.19*palace+.363*canopy+.204*stalls+.055*reception+hallPitch*interior+.175*street.fascia(p,bearing)+.174*street.counterView(p,bearing,camera.aspect),-1.51,1.51);
    // Watch from one corner on the ride so the tail clears the dial.
    const offset=trip ? .42*T.MathUtils.smoothstep(trip.t,.48,1.34)*(1-T.MathUtils.smoothstep(trip.t,4.19,5.15)) : 0;
    camera.position.x-=dz*offset;camera.position.z+=dx*offset;
    const lead=.3*length/full;
    let elevation=ease?chase.pitch(wantedPitch,dt):wantedPitch;
    if(ease&&distance<2.65&&abs(tilt)<.24){
      // When the boom closes faster than the view can tilt, lower the eye
      // enough to keep the cat in frame, subject to the same floor and walls.
      const q=camera.position;
      const span=Math.hypot(p.x-q.x,p.z-q.z);
      const chest=p.y+.53;
      const frameEdge=Math.atan(.73*Math.tan(camera.fov*PI/360));
      const safeHeight=max(eyeFloor(q.x,q.z)+.54,p.y+.69,headroom);
      const desired=max(safeHeight,chest-Math.tan(elevation-frameEdge)*span);
      if(desired<q.y){
        const steps=Math.ceil((q.y-desired)/.09),start=q.y;
        for(let i=1;i<=steps;i++){
          const y=lerp(start,desired,i/steps);
          if(wall(q.x,y,q.z))break;
          q.y=y;
        }
      }
      elevation=min(elevation,Math.atan2(chest-q.y,span)+frameEdge);
    }
    if(inArcadeRoom){
      // Ease up over the high rail when looking back onto the table. The
      // service corridor has the same XZ, so the gallery test includes Y.
      const blend=building.overlook(p)*T.MathUtils.smoothstep(-cos(viewYaw+building.angle),.08,.83);
      if(blend>0){
        const q=camera.position;
        q.y=lerp(q.y,max(q.y,p.y+min(4.95,1.21+distance*1.48)),blend);
        elevation=lerp(elevation,Math.atan2(p.y-q.y-2.1,distance+4.9)-pitchOffset*.7,blend);
      }
    }
    if(!riding)chase.compensate(camera,dt,reach/range);
    if(inBallroom||inArcadeRoom){
      // Frame the live pivot even during a turn, when floor height or the
      // walls displace the eye from its ideal orbit. Leave room for the
      // nearest paws at the bottom of the frame.
      const q=camera.position,sx=p.x-q.x,sz=p.z-q.z;
      const range=Math.hypot(sx,sz);
      const limit=Math.atan(.85*Math.tan(camera.fov*PI/360));
      elevation=min(elevation,Math.atan2(p.y-q.y-.08,max(.01,range-.56))+limit);
      const heading=Math.atan2(sx,-sz);
      camera.lookAt(q.x+sin(heading)*cos(elevation),q.y+sin(elevation),q.z-cos(heading)*cos(elevation));
      if(inBallroom)roomPulse(camera,building.discoShow);
      return;
    }
    if(bath)elevation=bath.frame(p,camera.position,elevation);
    const heading=Math.atan2(dx*(distance+1.52)-lead*shiftX,-dz*(distance+1.52)+lead*shiftZ)-Math.atan2(offset,1.52);
    camera.lookAt(camera.position.x+sin(heading)*cos(elevation),camera.position.y+sin(elevation),camera.position.z-cos(heading)*cos(elevation));
    const fov=camera.fov;
    street.frameDetail(p,camera,bearing,tilt);
    if(foundry)lift.pads?.frame?.(camera,p,bearing,tilt,dt);
    framed=camera.fov!==fov;
  }
  // Run out past the edge opposite the incoming actor. Only the joints
  // move the cat here; the new actor already owns the tracking camera.
  function runOff(route,camera,repeat=false){
    leaveSolo();
    resetPose();
    // A second coat has a separate skeleton. Lend the old one to the
    // departing cat until it has left the frame, then return it to the pool.
    const actor=cat,model=repeat?joint(scene):root;
    // Both cats can be in the shot. The outgoing rig still owns its fitted
    // pieces and their motion until its last visible frame.
    const outgoing=repeat?clothes:null;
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
      outgoing?.clear();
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
        if(repeat){
          gait+=2*PI*min(dt*4.75,max(moved/(size*catStride(actor,1)),abs(heading-prev)/1.2));
          // A copied quaternion can decompose to half-turns on X and Z.
          // Set the whole rotation so the model's +Z always follows its stride.
          model.rotation.set(0,PI-heading,0);
          const pace=clamp(max(moved,.19*abs(heading-prev))/max(dt,.0001)/5,0,1);
          actor.body.position.y=actor.height+.044*pace*abs(sin(gait));
          actor.body.rotation.set(0,0,.036*pace*sin(gait),'YXZ');
          actor.head.rotation.set(.049*pace*cos(gait),0,0);
          actor.lids(0);
          actor.tail.rotation.set(actor===shortTail?-.83+.3*pace:-.31,0,.35*sin(gait*.57));
          catFeet(actor,gait,pace,1);
          outgoing.follow(dt,pace,0,heading);
        }else{
          yaw=heading;direction=1;clock+=dt;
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
    notice(mark,camera,reduced){attention.notice(mark,camera,cat.head,reduced);},
    // Explicit local rehearsal only. Never alter saved outfits or shop rewards.
    studyFit(){clothes.wear(cat,0,10);clothes.setTailBow(cat,true);},
    portrait(view){portrait=Object.hasOwn(portraits,view)?portraits[view]:0;},
    onHorse(at,heading,age,t){
      resetPose();
      restCat(cat);
      const jump=sin(t*PI);
      p.copy(at);
      root.rotation.y=PI-yaw+angle(PI-yaw,heading)*T.MathUtils.smoothstep(t,.14,.94);
      mark.visible=false;
      cat.body.position.y=cat.height-.113*sin(PI*min(age/.13,1))-.062*sin(min(1,max(0,(age-.87)/.24))*PI);
      cat.body.rotation.set(-.27*jump*cos(PI*t),0,0);
      cat.head.rotation.set(.05,-.19*jump,0);
      cat.tail.rotation.set(-.32-.69*jump,0,.16);
      if(t>0&&t<1)catLeap(cat,t,1);
      else catFeet(cat,phase,0,0,null,0,0,0,0,(cat.height-cat.body.position.y)/.113);
      clothes.follow(0,1,0,heading);
    },
    get isTyping(){return street.typing(p);},
    typePointer(camera,x,y,stage){
      const keys=street.active(p)?.slot.current;
      if(!keys?.typing)return false;
      if(stage==='cancel'){
        keys.preview('cancel');cancel();speed=0;return true;
      }
      const key=street.pickPlate(p,camera,x,y);
      keys.preview(stage,!!key);
      if(key){cancel();speed=0;route.follow([key],false);}
      else if(stage==='up'){cancel();speed=0;}
      return true;
    },
    shopKey(e){
      if(chambers.active)return false;
      const typing=street.typing(p),handled=street.key(p,e);
      if(handled&&typing!==street.typing(p)){cancel();speed=turn=buffer=0;}
      return handled;
    },
    walkToButton(){
      if(street.dining)return;
      const site=street.active(p),room=site?.slot.current;
      if(room)route.follow([site.point(0,room.padZ)]);
      else{
        const t=nearTower();
        if(t?.party&&t.inside(p)){
          const above=t.depth(p)<t.dance-5.34*t.danceScale&&p.y>t.upper+1,s=t.danceScale;
          if(above)return;
          // Follow the foyer runner through the arch to the record.
          const path=t.depth(p)>t.dance+interval.wall*s?[[0,14.19],[0,8.46],[0,0]]:[[0,0]];
          route.follow(path.map(([x,z])=>t.point(t.dance+z*s,t.danceSide+x*s)));
        }
      }
    },
    updateShops(dt,camera,walking,bird=null){
      if(walking&&bath?.inside){bath.afterMove(p,dt,camera);return;}
      store.refresh(p,cat,clothes,walking);
      mill?.milliner?.reflect(walking?root:null);
      if(walking&&inClub())club.dusk?.cat(root);
      // Read the posed bones this frame, including a leap or a turn.
      // A small head response never takes steering away from the player.
      if(walking&&inArcade()){
        ballTap=max(arcade.playfield(cat,dt),ballTap*Math.exp(-dt*14));
        if(!riding&&ballTap>.001)cat.head.rotation.x-=.079*ballTap;
      }else ballTap=0;
      // Only crossing the threshold fits a pair. Looking through the
      // window, switching cats in the room or flying in cannot do it.
      const entered=walking&&street.atOptician(p);
      if(entered&&!inOptics){
        cat.specs??=spectacles(cat.head,cat===shortTail);
        cat.specs.visible=true;
      }
      inOptics=entered;
      const grounded=walking&&!air&&!riding&&!swimming;
      const wasDining=street.dining;
      const gait=walking&&wasDining?.meal.gait;
      if(gait)gait.boots=!!clothes.slots[2];
      const pressed=street.update(dt,camera.position,walking?p:bird,cats.indexOf(cat),walking&&!!cat.specs?.visible,grounded,cat,steeringKeys);
      if(gait)clothes.follow(dt,gait.effort,0,yaw);
      if(wasDining&&!street.dining)habits.afterEvent();
      if(!wasDining&&street.dining){
        if(street.dining.face!=null)looking=true;
        cancel();speed=turn=buffer=effort=bodyLag=0;
      }
      const impact=pressed?contactTime:grounded?max(garden.impact??0,nearTower()?.impact??0):0;
      if(impact>shopPause){
        shopPause=impact;
        habits.afterEvent();
        speed=turn=effort=0;
      }else if(!grounded)shopPause=0;
      // This update follows locomotion. Keep the paws on the moving face
      // this frame as well, without pulling a jumping cat to the floor.
      if(grounded&&(street.hop||street.pop)){
        const target=street.hop||street.pop;
        cancel();speed=turn=buffer=0;rise=street.pop?7.871:3.82;air=true;
        yaw=Math.atan2(target[0]-p.x,p.z-target[1]);route.follow([target],false);
        if(street.pop)watchDisplay();
      }else if(grounded)p.y=street.floor(p.x,p.z,p.y)??p.y;
    },
    birdStep(x,z,y){
      if(bath?.atWall(x,y,z))return false;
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
    get inBath(){return !!bath?.inside;},
    get chamber(){return chambers.private;},
    get clockLight(){return chambers.active?1:0;},
    renderChamber:chambers.render,
    pauseScreening(){towers.find(t=>t.cinema)?.pause();},
    get screening(){
      const t=nearTower();
      return t?.cinema&&t.inside(p);
    },
    get ballroom(){return inClub()&&!riding?.tower?club:null;},
    get inTunnel(){return !!tunnel();},
    get indoors(){
      if(bath?.inside||dairy.inside||lift?.inHall)return true;
      const t=nearTower();
      return t&&!t.revolving&&p.y>t.upper-4&&p.y<t.upper+(t.party||t.pinball?8.7:3.82)&&t.floor(p.x,p.z,t.upper)!=null;
    },
    get gliding(){return kite.active;},
    pick(camera,x,y){
      if(controlsLocked())return;
      if(street.dining)return;
      if(street.typing(p)){
        const key=street.pickPlate(p,camera,x,y);
        if(key){cancel();speed=0;route.follow([key],false);}
        return;
      }
      if(chambers.active)return chambers.pick(camera,x,y);
      if(bath?.inside){cancel();speed=0;route.pick(camera,x,y);return;}
      leaveSolo();
      if(sliding||riding||kite.active)return;
      const building=nearTower();
      if(building?.cinema&&building.inside(p)&&building.pick(camera,x,y))return;
      if(!air&&kite.ready&&kite.picked(camera,x,y))return launch();
      const hit=slidePick(camera,x,y,p);
      if(hit?.path){cancel();speed=0;route.follow(hit.path);return;}
      if(hit==='entry')return goToPool();
      if(hit)return goToSlide(hit);
      cancel();speed=0;
      const plate=street.pickPlate(p,camera,x,y);
      if(plate){route.follow([plate]);watchDisplay();}
      else route.pick(camera,x,y);
    },
    get door(){
      if(controlsLocked()||bath?.inside)return null;
      if(chambers.active)return chambers.title;
      if(street.active(p))return street.title(p);
      if(sliding||riding||kite.active)return null;
      const action=towerAction();
      if(action)return action.title;
      if(!air&&kite.ready)return 'Launch';
      const stop=liftStop();
      if(stop)return stop==='tree'?'Ride down':'Treetop circus';
      if(nearSteps(p))return 'Enter';
      if(inRoom(p))return store.action(p).title;
      const d=route.nearby();
      return d?(d.depth(p)<3.7?'Exit':'Enter'):null;
    },
    cross(){
      if(controlsLocked()||bath?.inside)return;
      if(street.dining)return;
      if(chambers.active)return chambers.action();
      if(street.active(p)){
        cancel();speed=0;
        const inside=street.title(p)!=='Exit';
        street.action(p,route);if(inside)watchDisplay();return;
      }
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
      if(inRoom(p)){
        const next=store.action(p);
        if(next.chute)return goToSlide(next.chute);
        cancel();speed=0;route.follow(next.path);return;
      }
      const d=route.nearby();
      if(d){cancel();speed=0;route.through(d);}
    },
    pan(dx,dy){
      if(controlsLocked())return;
      if(street.typing(p))return;
      if(chambers.active)return chambers.pan(dx,dy);
      if(riding)return;
      if(kite.active)return kite.pan(dx,dy);
      if(!joystick){cancel();speed=0;}
      looking=true;dragBearing=false;
      const nextTilt=clamp(tilt-dy,-1.72,1.45);
      bearing+=dx;
      chase.pan(dx,nextTilt-tilt);
      lens.pan();
      tilt=nextTilt;
    },
    flick(velocity){
      if(controlsLocked())return;
      if(street.typing(p))return;
      if(chambers.active)return;
      if(kite.active||riding)return;
      coast=chase.enabled&&!swimming?clamp(velocity*.022,-.11,.11):
        Math.sign(velocity)*min(.37,max(0,abs(velocity)-.72)*.061);
    },
    get lookSensitivity(){return chase.enabled&&!swimming&&!chambers.active&&!kite.active?.8:1;},
    get kiteSteering(){return kite.flying;},
    reverseView(){
      if(controlsLocked()||street.dining||street.typing(p))return;
      if(chambers.active)return chambers.reverse();if(riding)return;faceView();cancel();speed=0;aim=yaw+PI;tilt=0;},
    get bearing(){return chambers.active?chambers.angle:bearing;},
    pad(input){
      if(controlsLocked())return;
      if(street.typing(p))return;
      if(street.dining)return;
      if(chambers.active)return chambers.pad(input);
      if(riding?.heldPad)return;
      if(input.force)leaveSolo();
      if(riding||sliding||kite.active)return;
      route.stop();coast=0;aim=null;
      joystick=input;
      if(!input.force)return;
      idle.wake();
      // Move along the ray immediately, easing only the visible body.
      bodyLag=angle(0,bodyLag+angle(yaw,input.heading));
      yaw=input.heading;
      looking=true;dragBearing=!input.freeLook;
    },
    releasePad(){
      if(riding?.dance)riding.heldPad=false;
      if(chambers.active)return chambers.release();
      if(joystick?.touch)speed=turn=0;
      joystick=null;
    },
    halt(){if(chambers.active)return chambers.stop();cancel();speed=0;},
    active(on){
      if(!on&&bath?.concert?.active)bath.concert.cancel();
      if(!on)leaveSolo();
      if(!air){launched=flight=gap=0;impactAge=1;}
      chase.reset();lens.reset();resumeClub=false;
      resetPose();
      if(!on&&chambers.active){yaw=bearing=chambers.close();safe.copy(p);eyeY=p.y;}
      cancel();root.visible=on;shopPause=speed=turn=buffer=lag=0;
      if(on&&!cat.root.visible)change();
      if(!on){
        lift?.pads?.reset();
        store.reset(p);
        street.release();
        for(const tower of towers)tower.release();
      }
      dairy.active(on);
    },
    zoom(delta){
      if(framed||portrait||riding||sliding||kite.active||chambers.active||controlsLocked()||
        street.dining||street.flying||street.typing(p)||club?.performing)return;
      chase.zoom(delta);
    },
    scroll(delta){
      if(controlsLocked())return;
      if(street.typing(p))return;
      if(street.dining)return;
      if(street.flying){if(delta<0)street.flying.lift();return;}
      if(chambers.active)return chambers.scroll(delta);
      leaveSolo();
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
      if(controlsLocked())return;
      if(street.typing(p))return;
      if(street.dining)return;
      if(street.flying){street.flying.lift();return;}
      if(chambers.active)return chambers.jump();
      leaveSolo();
      if(air||riding||sliding||kite.active)return;
      dash=null;back=0;
      if(swimming){rise=6.4;air=true;swimming=false;}
      else buffer=.152;
    },
    get swimming(){return swimming;},
    get inConcert(){return !!bath?.concert?.active;},
    get name(){return cat.root.name;},
    get ride(){return !chambers.active&&boarding(p.x,p.y,p.z);},
    get grounded(){return !air;}
  };
}
