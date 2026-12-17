import {bigTop} from './big-top.js';
import {townCar,paints,fitDriver,distantDriver,roadShadow} from './town-car.js';
import {cabinBear} from './ursus.js?v=54';
import {mobile,packSurface} from './mobile.js?v=43.6';
import { Coach,turn,wheelWells,divePlanes,openPropeller,bearCoats,cabin,coachwork,caterpillars,clearGlass,comet,driver,isetta,radioDish,parasol,silverWheel } from './garage.js?v=54';
import * as T from '../vendor/three.module.min.js';
import { Figure,balancingElephant,balancingBear,polarCoat } from './menagerie.js?v=54';
import { woodenHorse,teaExpress } from './parade-toys.js';
import {tube,inner,roundabout,surface} from './city-plan.js?v=69';
import { roadPoint, lawn, segments, da, landHeight } from './land.js?v=43.6';

const {sin,cos,PI}=Math;
const {damp,clamp}=T.MathUtils;
const sides=[-1,1];
const tyre=0x243049,ice=0xfff6da,gold=0xffbf39,chrome=0xcfe6de;
function group(parent,x=0,y=0,z=0) {
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
}

// The big parade vehicles only use the coastal lanes. Work in +Z so
// each carved silhouette can be read from either side of the road.
const performers={
  black:  {order:0,act:balancingBear,    coat:0x383739,trim:0xb48c61,ball:0xffdf33,band:0xe34b5b},
  smoke:  {order:1,act:balancingElephant,coat:0x676f79,trim:0x545964,ball:0xd93540,band:0x325990},
  white:  {order:2,act:balancingBear,    ...polarCoat,band:0x55cce1},
  silver: {order:3,act:balancingElephant,coat:0xb7bdc2,trim:0x949da5,ball:0x059376,band:0x70caa2},
  brown:  {order:4,act:balancingBear,    coat:0x814932,trim:0xe2af70,ball:0xe66587,band:0xb6264d},
  mauve:  {order:5,act:balancingElephant,coat:0xb8b9c6,trim:0x969bab,ball:0x374883,band:0xffdf36},
};

function circusBall(car,chassis,style){
  const {act,coat,trim,ball:stripe,band,order}=style;
  car.name=act===balancingBear?'Balancing bear':'Balancing elephant';
  car.userData.paradeOrder=order;
  const colors=[stripe,ice,band,ice];
  const r=1.32,ball=group(chassis,0,r,0),m=new Figure(ball);
  const point=(i,j)=>[r*sin(i*PI/16),r*cos(i*PI/16)*cos(j*PI/12),r*cos(i*PI/16)*sin(j*PI/12)];
  for(let i=-8;i<8;i++)for(let j=0;j<24;j++){
    const c=i< -6||i>=6?gold:colors[Math.floor(j/2)%4];
    if(i<7)m.tri(c,point(i,j),point(i+1,j+1),point(i+1,j));
    if(i> -8)m.tri(c,point(i,j),point(i,j+1),point(i+1,j+1));
  }
  m.finish();
  const {normal,position}=ball.children[0].geometry.attributes;
  for(let i=0;i<position.count;i++)normal.setXYZ(i,position.getX(i)/r,position.getY(i)/r,position.getZ(i)/r);
  const balance=act(group(chassis,0,r,0),r,coat,trim,stripe);
  car.userData.roll=d=>{ball.rotation.x=d/r;balance(d);};
  return car;
}

function paradeFloat(fleet,kind,whiteHorse){
  const car=group(fleet),chassis=group(car);
  chassis.rotation.y=PI;
  if(performers[kind])return circusBall(car,chassis,performers[kind]);
  car.name=['Wooden horse','Bluefin tuna','Tea express'][kind];
  if(kind===0)return woodenHorse(car,chassis,whiteHorse);
  if(kind===2)return teaExpress(car,chassis);
  const m=new Coach(chassis),brass=0xefaf48,red=0xbc4938,green=0x227873;
  const dark=0x51353a,wood=0xde934d,deck=3.94,radius=.507,axles=[];
  m.block(dark,0,.606,0,1.66,.339,deck-.36);
  m.block(green,0,.859,0,1.84,.289,deck,.23);
  m.block(brass,0,1.016,0,1.88,.091,deck+.027);
  for(const s of sides){
    m.rod(ice,[s*.647,.834,deck/2-.061],[s*.647,.834,deck/2+.025],.092);
    m.block(red,s*.658,.84,-deck/2,.192,.113,.07);
    const axle=group(chassis,0,radius-.006,s*(deck/2-.68));
    axles.push(axle);
    const w=new Coach(axle);
    for(const u of sides){
      const disk=(t,a,b,r)=>w.rod(t,[u*a,0,0],[u*b,0,0],r,r,20);
      disk(tyre,.882,1.079,.507);disk(brass,1.074,1.105,.421);
      disk(dark,1.1,1.12,.357);
      for(let i=0;i<8;i++){
        const a=i*PI/4;
        w.rod(wood,[1.135*u,0,0],[1.135*u,.362*sin(a),.362*cos(a)],.033,.045);
      }
      disk(ice,1.107,1.18,.121);
    }
    w.finish();
  }
  const back=0x254562,blue=0x507f96,belly=0xd9e3dc,finlet=0xf5c344;
  m.rod(brass,[0,1,0],[0,1.73,0],.15);
  // Silver belly, steel-blue back, swept pectorals and a forked crescent tail.
  const sections=[[-1.674,.112,.11],[-1.223,.243,.24],[-.74,.42,.47],[.15,.704,.738],
    [.82,.688,.741],[1.49,.501,.514],[1.953,.212,.214],[2.163,.026,.053]];
  const ring=([z,w,h],j)=>[w*cos(j*PI/6),2.21+h*sin(j*PI/6),z];
  for(let i=1;i<sections.length;i++)for(let j=0;j<12;j++){
    const a=sections[i-1],b=sections[i],c=j>=7&&j<11?belly:j>=1&&j<=4?back:blue;
    m.tri(c,ring(a,j),ring(a,j+1),ring(b,j));
    m.tri(c,ring(b,j),ring(a,j+1),ring(b,j+1));
  }
  m.outline(back,[[.01,2.87,2.95,.074],[.15,2.93,3.415,.056],[.736,2.89,2.945,.086]]);
  m.outline(finlet,[[-1,2.58,2.624,.067],[-.81,2.58,3.037,.071],[-.33,2.71,2.804,.084]]);
  for(const s of sides){
    m.rod(ice,[s*.46,2.32,1.426],[s*.555,2.32,1.426],.112);
    m.rod(tyre,[s*.52,2.32,1.426],[s*.57,2.32,1.426],.081);
    m.rod(back,[s*.637,2.24,.922],[s*.766,2.176,.647],.069,.146);
    m.rod(back,[s*.766,2.176,.647],[s*1.026,1.89,-.34],.146,.018);
    for(let i=0;i<4;i++){
      const z=-1-.167*i,y=2.21+s*(.314-.061*i);
      m.tri(finlet,[0,y,z],[0,y+s*.147,z-.169],[0,y-s*.08,z-.15]);
    }
  }
  const fin=group(chassis,0,2.21,-1.57),tail=new Coach(fin);
  for(const s of sides){
    tail.tri(back,[0,0,.11],[0,s*.98,-.878],[0,s*.39,-.572]);
    tail.tri(blue,[0,0,.11],[0,s*.39,-.572],[0,0,-.27]);
    tail.rod(back,[0,0,.035],[0,s*.96,-.86],.086,.019);
  }
  tail.finish();
  m.finish();
  car.userData.roll=d=>{
    for(const a of axles)a.rotation.x=d/radius;
    fin.rotation.y=.46*sin(d*1.9);
  };
  return car;
}

// Both the promenade and short neighbourhood circuits are parameterised
// by distance. New positions are also the collision centres for this tick.
// Compact shells by paint and detail, riders by species and detail.
function batchTraffic(scene,fleet,vehicles,levels,paradeCoach){
  const batches=[];
  const batch=(mesh,count,name)=>{
    if(mobile)packSurface(mesh.geometry);
    const copies=new T.InstancedMesh(mesh.geometry,mesh.material,count);
    copies.name=name;copies.frustumCulled=false;
    copies.instanceMatrix.setUsage(T.DynamicDrawUsage);
    batches.push(copies);
    fleet.add(copies);
    return copies;
  };
  const kinds=['Bear','pig','doe','sheep'];
  const drivers=kinds.map(kind=>{
    const mesh=driver(kind),local=fitDriver(vehicles[0].userData.seat,mesh.geometry);
    const far=distantDriver(mesh,local),count=Math.ceil(vehicles.length/kinds.length);
    return {local,driver:batch(mesh,count,kind+' drivers'),farDriver:batch(far,count,kind+' distant drivers')};
  });
  for(const entry of new Set(levels.values())){
    const shell=entry.model.children.at(-1),count=Math.ceil(vehicles.length/paints.length);
    entry.closeBatch=batch(shell,count,entry.model.name+' near');
    entry.mapBatch=batch({geometry:entry.far,material:shell.material},count,entry.model.name+' far');
  }
  const matrix=new T.Matrix4();
  const panes=batch(vehicles[0].getObjectByName('Cabin glass'),vehicles.length,'Saloon windows');
  vehicles.forEach((car,i)=>{
    const pane=car.getObjectByName('Cabin glass');
    const shell=car.children.at(-1),seat=drivers[(i+Math.floor(i/12))%drivers.length];
    car.remove(pane,shell);
    Object.assign(car.userData.seat,seat,{shell});
  });
  const contacts=batch(roadShadow(),vehicles.length,'Tyre shadows');
  const before=scene.onBeforeRender,frustum=new T.Frustum(),bounds=new T.Sphere();
  scene.onBeforeRender=function(renderer,world,camera){
    before.call(this,renderer,world,camera);
    if(!fleet.visible)return;
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    const px=renderer.domElement.height*.5*camera.projectionMatrix.elements[5];
    const p=camera.projectionMatrix.elements;
    paradeCoach.userData.detail(px/(p[15]-p[11]*paradeCoach.position.distanceTo(camera.position)));
    for(const copies of batches)copies.count=0;
    for(const car of vehicles){
      const {local,driver,farDriver,shell}=car.userData.seat;
      if(!car.visible||!shell.layers.test(camera.layers))continue;
      bounds.center.copy(car.position);bounds.radius=2.85;
      if(!frustum.intersectsSphere(bounds))continue;
      panes.setMatrixAt(panes.count++,car.matrix);
      const projection=camera.projectionMatrix.elements;
      const dist=projection[15]-projection[11]*car.position.distanceTo(camera.position);
      // Switch by projected size with a dead band for smooth zooms.
      // The physical car, glass and occupants stay intact.
      const detail=px*car.scale.y/dist;
      if(detail>9&&Math.abs(car.rotation.z)<.001)contacts.setMatrixAt(contacts.count++,car.matrix);
      const {near,far,closeBatch,mapBatch}=levels.get(car);
      if(detail<25)shell.geometry=far;
      else if(detail>31)shell.geometry=near;
      const distant=shell.geometry===far,body=distant?mapBatch:closeBatch;
      body.setMatrixAt(body.count++,car.matrix);
      if(detail*local.elements[5]<4)continue;
      matrix.multiplyMatrices(car.matrix,local);
      const pilot=distant?farDriver:driver;
      pilot.setMatrixAt(pilot.count++,matrix);
    }
    for(const copies of batches)if(copies.count)copies.instanceMatrix.needsUpdate=true;
  };
}

// Return along the south bank and through the roundabout. Each direction
// has its own lane through the glass, with a continuous loop on dry land.
export function aquaRoute(sign){
  const inlet=surface.find(r=>r.name==='inlet'),outlet=surface.find(r=>r.name==='outlet');
  const at=(q,w)=>new T.Vector3(q.x+w*q.dz,lawn+.096+q.y,q.z-w*q.dx);
  const lane=sign*2.03,side=sign*1.57;
  const east=inner.p.findIndex(q=>q.x>180&&q.z> -67);
  const road=[...inlet.p.slice(4,-1),...tube.p,...outlet.p.slice(1,-4)].map(q=>at(q,lane));
  const avenue=inner.p.slice(east+4,-5).map(q=>at(q,side));
  const ring=(sign>0?roundabout.p.slice(24,69):roundabout.p.slice(0,17).reverse()
    .concat(roundabout.p.slice(76,80).reverse())).map(q=>at(q,sign>0?1.57:-1.43));
  // Tangential joins keep all wheels on asphalt at the two turnoffs.
  function turn(a,b,c){
    return new T.QuadraticBezierCurve3(a,b,c).getSpacedPoints(8).slice(1,-1);
  }
  const loop=[...road,...turn(road.at(-1),at(inner.p[east],side),avenue[0]),...avenue,
    ...turn(avenue.at(-1),at(inner.p.at(-1),side),ring[0]),...ring,
    ...turn(ring.at(-1),at(inlet.p[0],lane),road[0])];
  return sign>0?loop:loop.reverse();
}

export function buildTraffic(scene,blocks) {
  const fleet=group(scene);fleet.name='Street traffic';
  const cars=[];
  // The same body in six finishes. Paint and driver vary independently.
  const models=paints.map((_,i)=>{
    const model=townCar(i);
    return {model,near:model.children.at(-1).geometry,far:townCar(i,true).children.at(-1).geometry};
  });
  let paradeCoach;
  const levels=new Map(),vehicles=[];
  function roadCar(size){
    const entry=models[vehicles.length%models.length];
    const car=entry.model.clone();
    levels.set(car,entry);
    vehicles.push(car);car.scale.setScalar(size);
    fleet.add(car);
    return car;
  }
  const next=new T.Vector3(),dir=new T.Vector3(),near=new T.Vector3();
  function route(points,count,pace,size,seed,floats=[],bore=false,coach=false) {
    const curve=new T.CatmullRomCurve3(points,true);
    curve.arcLengthDivisions=Math.max(250,points.length*4);
    const lap=curve.getLength();
    const line=[];
    for(let j=0;j<count;j++){
      const kind=floats[j];
      const object=kind==null?roadCar(size):paradeFloat(fleet,kind,seed<35);
      const performer=performers[kind];
      const length=kind==null?size*object.userData.length:performer?(performer.act===balancingBear?1.33:2.68):[2.62,2.49,2.74][kind];
      const width=kind==null?size*object.userData.width:performer?1.33:kind===2?1.25:1.14;
      const height=kind==null?size*object.userData.height:performer?5.8:[5.06,3.53,3.03][kind];
      const distance=lap*((seed*.618034+j/count)%1);
      const unit={object,curve,lap,distance,pace,bore,speed:pace,length,width,height,dx:0,dz:0};
      setPose(unit,distance);cars.push(unit);line.push(unit);
    }
    // One coach follows the balancing bear. Keep every ordinary car's
    // position, driver and paint batch intact, including the opposite lane.
    if(coach){
      const object=bigTop(true),{length,width,height}=object.userData;
      paradeCoach=object;
      fleet.add(object);
      const distance=(line[3].distance+lap-36)%lap;
      const unit={object,curve,lap,distance,pace,bore,speed:pace,length,width,height,dx:0,dz:0};
      setPose(unit,distance);cars.push(unit);line.splice(3,0,unit);
    }
    line.forEach((v,i)=>{
      v.leader=line[(i+1)%line.length];
      v.follower=line[(i+line.length-1)%line.length];
    });
  }
  function setPose(v,d){
    if(v.object.userData.roll){
      v.travel=(v.travel||0)+d-v.distance;
      v.object.userData.roll(v.travel);
    }
    v.distance=(d%v.lap+v.lap)%v.lap;
    const t=v.distance/v.lap;
    v.curve.getPointAt(t,v.object.position);
    v.curve.getTangentAt(t,dir);
    // A pitch changes the road height, not the length of its horizontal
    // basis. Both the bumper test and the yielding test use this frame.
    const span=Math.hypot(dir.x,dir.z)||1;
    v.dx=dir.x/span;v.dz=dir.z/span;v.grade=dir.y/span;
    v.object.rotation.set(Math.asin(dir.y),Math.atan2(-dir.x,-dir.z),0,'YXZ');
    v.object.userData.alignWheels?.(v.curve.points,dir);
  }
  for(const [i,[path,count,pace]] of blocks.entries()){
    route(path,count,pace,1,i+1);
  }
  for(const s of sides) {
    const pts=Array.from({length:segments},(_,i)=>new T.Vector3(...roadPoint(s*i*da,s*2.18,.089)));
    const floats=s===1?{1:1,3:'black',5:0,7:'silver',9:2,11:'brown'}:
      {0:2,2:'mauve',4:1,6:'white',8:0,10:'smoke'};
    route(pts,12,s===1?8.7:9.55,1.06,s+35,floats,false,s===1);
  }
  for(const sign of sides)route(aquaRoute(sign),11,sign>0?8.25:8.8,1,44+sign,[],true);
  batchTraffic(scene,fleet,vehicles,levels,paradeCoach);
  // Keep the lane coordinate reserved while the knocked vehicle is off
  // its spline. Try both shoulders and shorten the throw near barriers.
  function knock(v,hitSpeed,yaw,x,z,clear){
    const p=v.object.position,force=clamp(Math.abs(hitSpeed)/14,.2,1);
    const hx=sin(yaw)*Math.sign(hitSpeed),hz=-cos(yaw)*Math.sign(hitSpeed);
    const forward=hx*v.dx+hz*v.dz;
    const across=hx*v.dz-hz*v.dx;
    const side=Math.sign(Math.abs(across)>.32?across:(p.x-x)*v.dz-(p.z-z)*v.dx)||1;
    const step=1.9+2.65*force;
    const R=Math.min(1.47,v.width+.37);
    let best=0,delta=0,lateral=0;
    for(const s of [side,-side]){
      const push=s*(2.65+force*1.56);
      const along=step*(Math.abs(forward)<.36?-.35:forward);
      for(let i=1;i<=8;i++){
        const a=i/8,dx=(along*v.dx+push*v.dz)*a,dz=(along*v.dz-push*v.dx)*a;
        if(!clear(p.x+dx,p.z+dz,R))break;
        const score=a*(s===side?1.25:1);
        if(score>best){best=score;delta=along*a;lateral=push*a;}
      }
    }
    const end=p.clone();
    end.x+=v.dx*delta+v.dz*lateral;
    end.z+=v.dz*delta-v.dx*lateral;
    end.y=landHeight(end.x,end.z)+.089;
    v.bump={time:0,home:p.clone(),end,force,spin:Math.sign(lateral)||side,back:0};
    v.speed=0;
  }
  function recover(v,dt,player,bird,cat){
    const b=v.bump,p=v.object.position;
    b.time+=dt;
    const u=Math.min(1,b.time/.87),ease=1-(1-u)**3;
    if(b.time>1.02){
      const progress=Math.min(1,b.back+dt/.89);
      const blend=T.MathUtils.smoothstep(progress,0,1);
      next.lerpVectors(b.end,b.home,blend);
      const blocked=[player,bird,cat].some(other=>{
        if(!other||Math.abs(other.y-next.y)>v.height+1)return false;
        const radius=v.length+(other===player?1.87:.9);
        // Allow separation if the player stopped on the far shoulder.
        return next.distanceToSquared(other)<radius*radius &&
          next.distanceToSquared(other)<=p.distanceToSquared(other)+1e-6;
      });
      if(!blocked)b.back=progress;
    }
    const t=T.MathUtils.smoothstep(b.back,0,1);
    p.lerpVectors(b.home,b.end,ease*(1-t));
    p.y+=4*u*(1-u)*(.58+1.28*b.force);
    const heading=Math.atan2(-v.dx,-v.dz);
    const turning=Math.atan2(b.home.x-b.end.x,b.home.z-b.end.z);
    const bank=Math.atan2(sin(heading+turning),cos(heading+turning));
    v.object.rotation.set(.19*sin(u*2*PI),heading+b.spin*2*PI*ease-bank*.52*sin(t*PI),
      b.spin*(.31*sin(u*PI)+.064*sin(PI*t*2)),'YXZ');
    if(b.back>=1){
      v.bump=null;
      setPose(v,v.distance);
    }
  }
  // On a descent the next car is already more than a metre below us
  // before the bumpers meet. Project onto the road, keeping traffic on a
  // different deck independent. A car joining an occupied lane after a
  // warp can yield along its own spline, without moving the player.
  function makeRoom(v,sign,requested,first=v){
    const nextCar=sign<0?v.follower:v.leader;
    if(nextCar===first||v.bump)return 0;
    const space=(sign*(nextCar.distance-v.distance)+v.lap)%v.lap;
    let room=Math.max(0,space-v.length-nextCar.length-.38);
    // A queue behind a stopped car must yield together. Move the last
    // car first, respecting the gap between every pair on the same lane.
    if(room<requested)room+=makeRoom(nextCar,sign,requested-room,first);
    const step=Math.min(requested,room);
    if(step>0)setPose(v,v.distance+sign*step);
    v.speed=0;
    return step;
  }
  function yieldInBore(v,player,dt){
    const p=v.object.position;
    if(!player||p.y>lawn+.2||player.y>lawn+.4||Math.min(player.y,p.y)>lawn-.05)return false;
    const x=player.x-p.x,z=player.z-p.z;
    if(x*x+z*z>64)return false;
    const along=x*v.dx+z*v.dz,side=Math.abs(x*v.dz-z*v.dx);
    if(side>v.width+1.74||Math.abs(player.y-p.y-along*v.grade)>1.58)return false;
    const gap=v.length+1.78-Math.abs(along);
    if(gap<=.001)return false;
    makeRoom(v,along>=0?-1:1,Math.min(gap,dt*5));
    return true;
  }
  function update(dt,player,bird,cat,lane) {
    if(!dt)return;
    for(const v of cars) {
      if(v.bump){recover(v,dt,player,bird,cat);continue;}
      const p=v.object.position;
      if(v.bore&&yieldInBore(v,player,dt))continue;
      const gap=(v.leader.distance-v.distance+v.lap)%v.lap;
      let pace=Math.min(v.pace,Math.max(0,gap-v.length-v.leader.length-.96)*1.9);
      // Shared lanes and crossings. Yield to the vehicle ahead, or to the
      // earlier arrival on an intersecting route. Break ties by fleet order.
      for(const b of cars){
        if(b.bump||b.curve===v.curve)continue;
        const q=b.object.position,x=q.x-p.x,z=q.z-p.z;
        if(x*x+z*z>120||Math.abs(q.y-p.y)>2)continue;
        const along=x*v.dx+z*v.dz,side=x*v.dz-z*v.dx;
        const dot=v.dx*b.dx+v.dz*b.dz,cross=v.dx*b.dz-v.dz*b.dx;
        if(dot>.72&&along>0&&Math.abs(side)<v.width+b.width+.16){
          pace=Math.min(pace,Math.max(0,along-b.length-v.length-.58)*1.89);
        }else if(Math.abs(cross)>.32){
          const us=(x*b.dz-z*b.dx)/cross,them=side/cross;
          if(us<=0||them< -b.length-v.width-.3||them>8)continue;
          if(them<us-.16||Math.abs(them-us)<=.16&&b.object.id<v.object.id)
            pace=Math.min(pace,Math.max(0,us-v.length-b.width-.66)*2.14);
        }
      }
      for(const other of [player,bird,cat]){
        if(!other)continue;
        const x=other.x-p.x,z=other.z-p.z;
        if(x*x+z*z>144)continue;
        const ahead=x*v.dx+z*v.dz;
        const dy=other.y-p.y-ahead*v.grade;
        if(dy>v.height+.68||dy<-.9)continue;
        const radius=other===player?(v.bore?1.81:1.49):.72;
        const side=Math.abs(x*v.dz-z*v.dx);
        if(ahead>0&&side<v.width+.08+radius*.83){
          pace=Math.min(pace,Math.max(0,ahead-v.length-radius-.49)*2.35);
        }
        // Swept clearance on the tight hairpins, including a parked player.
        v.curve.getPointAt(((v.distance+dt*v.speed+.12)%v.lap)/v.lap,next);
        const d=(next.x-other.x)**2+(next.z-other.z)**2;
        if(d<x*x+z*z&&Math.abs((next.x-other.x)*v.dz-(next.z-other.z)*v.dx)<v.width+radius&&
          d<(v.length+.21+radius)**2)pace=0;
      }
      v.speed=damp(v.speed,pace,pace<v.speed?14:2.15,dt);
      if(pace===0)v.speed=0;
      if(lane){
        v.curve.getPointAt(((v.distance+dt*v.speed)%v.lap)/v.lap,next);
        const r=Math.hypot(v.width,v.length);
        if(lane.near(next.x,next.z,r)&&!lane.near(p.x,p.z,r))v.speed=0;
      }
      setPose(v,v.distance+dt*v.speed);
    }
  }
  function contact(x,y,z,r,normal,speed=0,yaw=0,clear=null){
    if(y-r>lawn+20||y+r<lawn-39)return false;
    let best=r*r;
    for(const vehicle of cars){
      if(vehicle.bump)continue;
      const {object,dx,dz,length,width,height}=vehicle;
      const pos=object.position,u=x-pos.x,v=z-pos.z;
      if(u*u+v*v>(r+length)**2+(r+width)**2)continue;
      const a=u*dx+v*dz,b=v*dx-u*dz;
      const da=a-clamp(a,-length,length),db=b-clamp(b,-width,width);
      const dy=y-clamp(y,pos.y+.07,pos.y+height);
      const d=da*da+db*db+dy*dy;
      if(d>=best)continue;
      if(clear&&pos.y>=lawn&&Math.abs(speed)>.01){
        knock(vehicle,speed,yaw,x,z,clear);
        continue;
      }
      if(!normal)return true;
      best=d;near.set(dx*da-dz*db,dy,dz*da+dx*db);
      normal.copy(near).normalize();
    }
    return best<r*r;
  }
  // The upper culled scene must not take the underwater cars, window
  // batches or drivers with it. They continue to use the same moving rigs.
  function setDepth(below){
    for(const {object} of cars)object.visible=!below||object.position.y<lawn-.3;
  }
  // Place the visitor ahead of a moving float when the opening title clears.
  // Only sampled at entry. Traffic continues to follow the original route.
  function paradePosition(object,seconds){
    const v=cars.find(c=>c.object===object);
    if(!v||!seconds)return object.position;
    return v.curve.getPointAt(((v.distance+seconds*v.pace)%v.lap)/v.lap);
  }
  return {update,contact,setDepth,paradePosition};
}

// A compact four-wheel bathyscaphe. The pressure cabin stays in place
// while the fins deploy, the two jets telescope out and the wheels tuck in.
// Each model has its own enamel and coachline. Slot zero is the factory finish.
export const liveries=[
  [[0x1c60b9,0xffe047],[0xf25344,0xffeabb],[0x12b599,0x173965],[0x713d77,0x97ebdf],[0xff9932,0x15476d]],
  [[0xfff4da,0xd04a37],[0x42b8cc,0xffebbd],[0x392e69,0xff9252],[0xc82947,0xbce8ff],[0x26384f,0xffce42]],
  [[0xbac6ce,0xeaf1f1],[0xffb330,0x293e57],[0xb43257,0xffead8],[0x5dc9ae,0xfff3d9],[0x8084cf,0xffde86]]
].map(row=>row.map(pair=>pair.map(c=>new T.Color(c))));

export function makeRover(scene){
  const car=group(scene);car.name='Meadow roadster';
  const bodies=['Diver','Comet','Isetta'].map(name=>{
    const body=group(car);body.name=name;
    return body;
  });
  // All three hoods pivot about the back sill, with fittings mounted
  // in unscaled car coordinates. Only the shell receives wheelbase scaling.
  const hinge=group(car,0,1.06,1.33),lid=group(hinge,0,-1.06,-1.33);
  hinge.name='Cockpit hinge';
  const roofs=bodies.map(()=>group(lid)),roof=new Coach(roofs[0]);
  const m=new Coach(bodies[0]);
  const red=0xe93f58,blue=0x1c60b9,gold=0xffe047;
  const glass=0x305e85,ice=0xfffbee,tyre=0x1c3455;
  const shell=wheelWells(m,[-.838,.838],1.18,[[.928,.428],[.91,.453],[.785,.463]],.916,.411,blue);
  coachwork(shell,[
    [.19,1.02,1.92,0,.35,tyre],[.304,1.586,2.421,0,.37,tyre],
    [.368,1.703,2.55,0,.36,tyre],[.484,1.757,2.705,-.012,.32,blue],
    [.602,1.781,2.739,-.014,.31,blue],[.774,1.79,2.739,-.014,.31,blue],
    [.856,1.77,2.67,-.006,.31,blue],[.93,1.722,2.486,.007,.31,blue],
    [.977,1.593,2.179,.035,.284,blue],[1.035,1.492,2.045,.035,.284,gold],
    [1.048,1.463,2.018,.035,.284,gold],[1.048,1.354,1.926,.035,.25,gold],
    [.975,1.332,1.927,.035,.25,tyre],[.56,1.22,1.93,.035,.25,0x344b64]]);
  cabin(roof,[[1.048,1.463,2.018,.035],[1.44,1.421,1.932,.047],[1.69,1.364,1.864,.06],
    [1.836,1.299,1.768,.078],[1.948,1.212,1.603,.095]],.284,gold,ice,1,true).material=clearGlass;
  roof.form(ice,0,1.948,.095,[[0,1.274,1.681],[.023,1.296,1.7],[.058,1.263,1.662],
    [.12,1.119,1.504],[.161,.947,1.306],[.179,.736,1.095]],.302);
  roof.finish([gold,ice]);
  // The painted buckets blend into the nose. A rolled lip, one glass
  // lens and a matching domed mirror repeat the saloon's simple circles.
  for(const s of sides){
    const lamp=(z,x,y)=>[.53*s+x,.717+y,-z];
    turn(m,mobile?16:20,[[1.14,.177,blue],[1.391,.177,blue],[1.404,.165,chrome],[1.408,.132,ice],
      [1.418,.115,0xffe8a4],[1.43,.067,0xfff9da]],lamp,false);
    turn(m,mobile?10:14,[[1.18,.133,blue],[1.362,.133,blue],[1.376,.12,chrome],
      [1.383,.098,red],[1.408,.073,red]],(z,x,y)=>[.523*s+x,.725+y,z],false);
    m.rod(tyre,[.72*s,.997,-.557],[.891*s,1.137,-.526],.022,.018,7);
    turn(m,mobile?8:10,[[-.58,.034,red],[-.558,.073,red],[-.512,.086,red],[-.497,.074,red],[-.491,.065,chrome]],
      (z,x,y)=>[.9*s+x,1.149+y*.87,z]);
  }
  for(const end of sides){
    const front=end<0,z=front?1.383:1.355;
    const soft=x=>Math.sign(x)*Math.pow(Math.abs(x),.68);
    // Keep the lip in front of the nose, with a constant-width reveal.
    turn(m,mobile?20:24,[[z-.032,1,chrome],[z+.014,1,chrome],[z+.019,1,chrome],[z+.016,.993,tyre]],
      (d,x,y)=>{
        const inset=d>=z+.016 ? .009 : 0;
        return [(.327-inset)*soft(x),.664+(.125-inset)*soft(y),end*d];
      },false);
    for(const t of [-1,1])m.rod(chrome,[-.24,.664+t*.033,end*(z+.024)],[.24,.664+t*.033,end*(z+.024)],.012,.012,5);
    // Stop the rounded ends clear of the fenders. Only the two stays
    // run into the body, on the flat part of the apron.
    for(const s of sides)m.rod(tyre,[.436*s,.458,end*(z-.088)],[.436*s,.458,end*(z+.029)],.033,.033,6);
    let prev;
    for(const [x,depth,angle,size=1] of [[-.797,-.135,-1.35,.43],[-.783,-.094,-1.2,.94],[-.731,-.035,-.66],[-.647,-.006,-.21],
      [.647,-.006,.21],[.731,-.035,.66],[.783,-.094,1.2,.94],[.797,-.135,1.35,.43]]){
      const row=Array.from({length:10},(_,i)=>{
        const a=i*PI/5,r=.056*size*cos(a);
        return [x+sin(angle)*r,.458+.059*size*sin(a),end*(z+.051+depth+r*cos(angle))];
      });
      if(prev)m.join(ice,prev,row);
      if(size<.5)for(let j=1;j<row.length-1;j++){
        if(x>0)m.tri(ice,row[0],row[j+1],row[j]);
        else m.tri(ice,row[0],row[j],row[j+1]);
      }
      prev=row;
    }
  }
  m.finish([blue,gold]);
  comet(bodies[1],roofs[1]);isetta(bodies[2],roofs[2]);
  const dish=radioDish(lid),shade=parasol(lid);
  const tracks=caterpillars(bodies[1]),{bay,pilot,nod,helmet,loom}=cabinBear();
  const carriage=group(lid);
  carriage.rotation.y=PI;carriage.add(helmet);
  const ramSides=mobile?6:8;
  const struts=sides.map(s=>{
    const link=group(car,s*.56,.88,.91),tube=new Coach(link);
    link.name='Hood hydraulic ram';
    tube.rod(tyre,[0,0,0],[0,.346,0],.046,.046,ramSides);
    for(const y of [.043,.287,.344])tube.rod(chrome,[0,y,0],[0,y+.026,0],.051,.051,ramSides);
    tube.rod(chrome,[-.061,0,0],[.061,0,0],.055,.055,ramSides);tube.finish();
    const piston=group(link,0,.33),rod=new Coach(piston);
    rod.rod(chrome,[0,0,0],[0,1,0],.025,.025,ramSides);rod.finish();
    const top=group(lid,s*.56,1.2,.57),lug=new Coach(top);
    lug.rod(tyre,[-.069,0,0],[.069,0,0],.056,.056,ramSides);
    lug.rod(chrome,[s*.07,0,0],[s*.082,0,0],.035,.035,ramSides);
    lug.rod(tyre,[0,0,0],[s*.104,-.135,0],.045,.038,ramSides);lug.finish();
    return {link,piston};
  });
  function canopy(k,unplug){
    hinge.rotation.x=k*1.20;
    hinge.position.y=1.06+.28*k;
    helmet.position.y=1.078+.069*unplug;
    loom.visible=unplug<1;
    loom.scale.y=1-unplug;loom.position.y=.336*unplug;
    const a=hinge.rotation.x,y=hinge.position.y+.14*cos(a)+.76*sin(a)-.88,z=.42+.14*sin(a)-.76*cos(a);
    for(const {link,piston} of struts){
      link.rotation.x=Math.atan2(z,y);piston.scale.y=Math.hypot(y,z)-.33;
    }
  }
  canopy(0,0);
  car.add(bay);
  // Uniform bear scale, footwell height, longitudinal offset and wheelbase factor.
  const cabins=[[.956,.56,.185,1.18],[.925,.58,.114,1.18],[1.021,.685,.13,1.14]];
  // Grow the glasshouse from its own sill. Tyres, hydraulics and the
  // physical width stay fixed, including as the open canopy pivots.
  const sills=[1.048,1.06,1.168],headroom=.145;
  const raised=(y,i)=>y+(y-sills[i])*headroom;
  bodies.forEach((body,i)=>{
    body.scale.z=roofs[i].scale.z=cabins[i][3];
    roofs[i].scale.y=1+headroom;
    roofs[i].position.y=-sills[i]*headroom;
  });
  dish.position.y=raised(dish.position.y,0);
  shade.position.y=raised(shade.position.y,2);
  const exhaust=group(bodies[1]);
  exhaust.name='Rocket exhaust';
  const fire=new T.ConeGeometry(1,1,11).rotateX(PI/2).translate(0,0,.5);
  const plumes=[];
  for(const s of [0,-1,1]){
    const jet=group(exhaust,s*.726,.698,s?1.36:1.457);
    plumes.push(jet);
    for(const [color,r,l,opacity] of [[0xff5418,1,1,.63],[0xffad28,.84,.79,.86],[0xfff5bf,.61,.55,1]]){
      const flame=new T.Mesh(fire,new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false}));
      flame.scale.set(r,r,l);flame.renderOrder=opacity*10;
      jet.add(flame);
    }
  }
  let heat=0;
  let skin=0;
  // Shared ducted jets and periscope. Repaint their vertex colours only
  // when switching models or finishes, even if the car is underwater.
  const trim=[
    [blue,red,gold,ice,tyre,glass],
    [0xfff4da,0xd04a37,0xd04a37,0xfff4da,0x354558,0x31536a],
    [0xb9c3cb,0x879aa6,0x879aa6,0xeaf1f1,0x3c5b70,0x31536a]
  ].map(row=>row.map(c=>new T.Color(c)));
  const parts=[],slots=new Map(trim[0].map((c,i)=>[c.getHex(),i]));
  function divePart(figure){
    const geometry=figure.finish().children.at(-1).geometry;
    const colors=geometry.attributes.color;
    const swatches=new Uint8Array(colors.count);
    const color=new T.Color();
    for(let i=0;i<colors.count;i++){
      color.fromBufferAttribute(colors,i);
      swatches[i]=slots.get(color.getHex());
    }
    parts.push({geometry,swatches});
  }
  function nextFinish(){
    return (finishes[skin]+1)%liveries[skin].length;
  }
  function enamel(index,finish){
    const pair=liveries[index][finish];
    for(const {geometry,slots} of panels[index]){
      const colors=geometry.attributes.color;
      slots.forEach((vertices,k)=>{
        const {r,g,b}=pair[k];
        for(const j of vertices)colors.setXYZ(j,r,g,b);
      });
      colors.needsUpdate=true;
    }
    finishes[index]=finish;
  }
  function choose(index,finish=finishes[index]){
    skin=index;
    if(finish!==finishes[index])enamel(index,finish);
    const [base,accent]=liveries[skin][finish],palette=trim[skin].slice();
    if(finish){
      palette[0]=base;
      palette[2]=accent;
      if(skin===1){palette[1]=accent;palette[3]=base;}
    }
    for(const {geometry,swatches} of parts){
      // Mobile packing replaces the float attribute with normalised bytes.
      const colors=geometry.attributes.color;
      for(let i=0;i<swatches.length;i++){
        const {r,g,b}=palette[swatches[i]];
        colors.setXYZ(i,r,g,b);
      }
      colors.needsUpdate=true;
    }
    bodies.forEach((body,i)=>{body.visible=roofs[i].visible=i===skin;});
    planes.deploy(skin);
    positionJets(0,planes.travel,0);
    car.userData.style=bodies[skin].name;
    const [size,y,z]=cabins[skin];
    // Keep soles clear of the painted floor even after Float32 rounding.
    bay.position.set(0,y+.001,z);bay.scale.setScalar(size);
    carriage.position.copy(bay.position);carriage.scale.copy(bay.scale);
    pilot.userData.coat.setHex(bearCoats[skin]);
    for(const {wheel,painted,silver} of wheels){
      wheel.visible=skin!==1;
      painted.visible=skin===0;
      silver.visible=skin===2;
    }
  }
  const wheels=[],jets=[],planes=divePlanes(car),screw=openPropeller();
  // Share the two tyre profiles across the axles. Turn the left meshes
  // 180 degrees at the hub, leaving spin and steering pivots independent.
  const rims=new T.Group(),w=new Coach(rims);
  turn(w,mobile?16:20,[[-.147,.321,tyre],[-.115,.371,tyre],[.086,.373,tyre],[.132,.346,tyre],
    [.148,.262,tyre],[.161,.236,chrome],[.179,.19,ice],[.189,.098,ice]],(x,y,z)=>[x,y,z]);
  const enamelRim=w.finish().children.at(-1),metalRim=silverWheel(rims,tyre);
  for(const s of sides){
    for(const f of sides) {
      const wheel=group(car,s*.816,.376,f*.838),painted=enamelRim.clone(),silver=metalRim.clone();
      if(s<0)painted.rotation.y=silver.rotation.y=PI;
      wheel.add(painted,silver);
      wheels.push({wheel,s,front:f<0,painted,silver});
    }
    const pod=group(car,s*.477,.697,.99);
    pod.name='Dive propeller';
    const duct=group(pod);
    const j=new Coach(duct);
    const rings=mobile?14:18;
    j.rod(gold,[0,0,-.32],[0,0,.033],.202,.312,rings);
    j.rod(tyre,[0,0,.041],[0,0,.11],.312,.29,rings);
    j.rod(blue,[0,0,.105],[0,0,.124],.249,.249,rings);
    j.rod(ice,[0,0,.126],[0,0,.248],.094,.066,10);divePart(j);
    const rotor=group(duct,0,0,.151),prop=new Coach(rotor);
    for(let i=0;i<3;i++){
      const a=i*PI*2/3;
      prop.rod(gold,[0,0,0],[.183*sin(a),.183*cos(a),.017],.034,.059,6);
    }
    divePart(prop);
    const open=screw.clone();
    pod.add(open);
    jets.push({pod,duct,rotor,open,s});
  }
  function positionJets(dt,amount,speed){
    const exposed=skin===2,spin=dt*(4+speed*1.4);
    const stroke=exposed?T.MathUtils.smoothstep(amount,.12,.74):0;
    const reach=exposed?.15+.85*T.MathUtils.smoothstep(amount,.48,.96):0;
    for(const {pod,duct,rotor,open,s} of jets){
      pod.visible=exposed?stroke>.005:amount>.09;
      duct.visible=!exposed;open.visible=exposed;
      if(!pod.visible)continue;
      if(exposed){
        pod.position.set(.491*s,.925,1.215+.413*stroke);
        open.scale.set(s*stroke,stroke,stroke);
        const blades=open.children[1];
        blades.scale.set(reach,reach,1);
        blades.rotation.z+=spin; // Mirrored parent counter-rotates the other screw.
      }else{
        pod.position.set(.477*s,.697,.987*cabins[skin][3]+amount*.466);
        rotor.rotation.z+=s*spin;
      }
    }
  }
  const scope=group(car,0,2.12,0);
  const pole=new Coach(scope);
  pole.rod(blue,[0,0,0],[0,.525,0],.076,.076,12);
  pole.rod(ice,[0,.23,0],[0,.29,0],.081,.081,12);
  pole.rod(red,[0,.518,.071],[0,.518,-.228],.122,.128,12);
  pole.rod(glass,[0,.518,-.225],[0,.518,-.24],.095,.095,10);divePart(pole);
  // Record only original enamel vertices, before mobile colour packing.
  // Never match a new finish against the last one, glass, lights or the pilot.
  const finishes=new Uint8Array(bodies.length);
  const panels=bodies.map((body,i)=>{
    const pieces=[],sample=new T.Color(),codes=liveries[i][0].map(c=>c.getHex());
    function collect(mesh){
      if(!mesh.isMesh||mesh.material.transparent)return;
      const {geometry}=mesh,colors=geometry.attributes.color;
      if(!colors)return;
      const slots=[[],[]];
      for(let j=0;j<colors.count;j++){
        const k=codes.indexOf(sample.fromBufferAttribute(colors,j).getHex());
        if(k>=0)slots[k].push(j);
      }
      if(slots.some(s=>s.length))pieces.push({geometry,slots});
    }
    body.traverse(collect);roofs[i].traverse(collect);
    planes.pairs[i].children[0].traverse(collect); // The mirror shares its geometry.
    if(!i)collect(enamelRim);
    return pieces;
  });
  choose(0);
  const wake=new T.InstancedMesh(new T.SphereGeometry(1,7,5),
    new T.MeshBasicMaterial({color:0xb6fff8,transparent:true,depthWrite:false,opacity:.61}),24);
  car.add(wake);wake.frustumCulled=false;
  const bubble=new T.Object3D();
  let clock=0,breath=0,spin=0;
  function animate(dt,amount,steer,speed,roofStow=0) {
    breath+=dt;nod(steer,breath);
    if(skin===1)tracks(dt,amount,speed,steer);
    exhaust.visible=skin===1 && amount<.012 && speed>.31;
    if(exhaust.visible){
      heat+=dt;
      plumes.forEach((jet,i)=>{
        const r=(i?.103:.204)*(.96+.06*sin(heat*43+i));
        const length=(i?.64:1.04)*(.29+Math.min(1,Math.abs(speed)/14))*(1+.14*sin(heat*37+i)+.08*sin(heat*59-i));
        jet.scale.set(r,r,length);
        jet.rotation.x=.05*sin(heat*22+i);
      });
    }
    for(const {wheel,s,front} of wheels){
      // Stow the wheels inside their wells without pushing a tyre through
      // the crown. The Isetta has a narrower, smaller rear pair.
      const narrow=skin===2&&!front;
      const size=narrow?.83:1;
      wheel.scale.setScalar(size*(1-.36*amount));
      wheel.position.x=s*T.MathUtils.lerp(narrow?.418:.816,narrow?.376:.727,amount);
      wheel.position.z=(front?-1:1)*(skin===2?.751:.838)*cabins[skin][3];
      wheel.position.y=size*(.376+.126*amount);
      wheel.rotation.order='YXZ';
      wheel.rotation.x-=speed*dt/.376*(1-amount*.87);
      wheel.rotation.y=front?-steer*.49*(1-amount):0;
    }
    planes.deploy(skin,amount);
    positionJets(dt,amount,speed);
    // Stow the roof fitting before the periscope rises through its socket.
    const deployed=1-Math.max(roofStow,T.MathUtils.smoothstep(amount,.04,.42));
    dish.visible=skin===0&&deployed>0;
    shade.visible=skin===2&&deployed>0;
    const rotor=skin===0?dish:shade;
    const rolling=Math.abs(speed);
    spin=damp(spin,rolling>.15?Math.min(1.55,.39+rolling*.04):0,9,dt);
    if(rotor.visible){
      rotor.scale.setScalar(deployed);
      rotor.rotation.y+=dt*spin*(skin===0?3.14:1.96);
    }
    scope.visible=amount>.42;
    scope.position.y=raised([2.12,2.11,2.29][skin],skin);
    scope.position.z=[.074,.025,-.048][skin];
    scope.scale.setScalar(T.MathUtils.smoothstep(amount,.42,.96));
    scope.scale.y*=1.21;
    wake.visible=amount>.95 && car.position.y< -12;
    if(wake.visible){
      clock+=dt*(.54+Math.abs(speed)*.06);
      for(let j=0;j<wake.count;j++){
        const t=(clock+j*.179)%1,s=j%2?1:-1;
        bubble.position.set(s*(.47+t*.154)+t*.17*sin(j*3),.701+t*t*.8+t*.15*sin(j),1.99+t*(.73+Math.abs(speed)*.138));
        bubble.scale.setScalar(.077*(1-t)*(.58+.43*cos(j*3.72)));
        bubble.updateMatrix();wake.setMatrixAt(j,bubble.matrix);
      }
      wake.instanceMatrix.needsUpdate=true;
    }
  }
  animate(0,0,0,0);
  return {car,pilot,animate,choose,canopy,get skin(){return skin;},carCount:bodies.length,
    get finish(){return finishes[skin];},
    get nextColour(){return liveries[skin][nextFinish()][0];},
    respray(){choose(skin,nextFinish());}
  };
}
