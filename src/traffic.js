import { bearCoats,cabin,caterpillars,comet,driver,isetta } from './garage.js?v=31';
import * as T from '../vendor/three.module.min.js';
import { Figure,balancingElephant,balancingBear,polarCoat } from './menagerie.js?v=31';
import { roadPoint, lawn, segments, da, landHeight } from './land.js?v=31';

const {sin,cos,PI}=Math;
const {damp,clamp}=T.MathUtils;
const sides=[-1,1];
const tyre=0x243049,ice=0xfff6da,gold=0xffbf39,chrome=0xcfe6de;
const colors=[0xe84e37,0x347eca,0x079987,0xffd241,0x207687,0xef7355,0xd24268];
function group(parent,x=0,y=0,z=0) {
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
}

// Two curved brush strokes and a glint, fixed to the tyre contact patch.
function driftFlash(){
  const flash=new T.Group();
  flash.name='Drift flash';
  flash.visible=false;
  const stroke=new T.Shape();
  stroke.moveTo(0,0);
  stroke.quadraticCurveTo(.32,.015,.63,.42);
  stroke.quadraticCurveTo(.51,.06,0,0);
  const sweep=new T.Shape();
  sweep.moveTo(.08,0);
  sweep.quadraticCurveTo(.47,.05,.9,.22);
  sweep.quadraticCurveTo(.48,-.045,.08,0);
  const star=new T.Shape();
  star.moveTo(.69,.61);
  star.quadraticCurveTo(.705,.42,.85,.39);
  star.quadraticCurveTo(.7,.37,.67,.2);
  star.quadraticCurveTo(.66,.37,.53,.39);
  star.quadraticCurveTo(.67,.42,.69,.61);
  const goldInk=new T.MeshBasicMaterial({color:0xffdc38,side:T.DoubleSide,toneMapped:false});
  const paper=new T.MeshBasicMaterial({color:0xfffceb,side:T.DoubleSide,toneMapped:false});
  const highlight=new T.Mesh(new T.ShapeGeometry([stroke,star],6),paper);
  highlight.scale.set(.84,.83,1);
  highlight.position.set(.11,.068,.012);
  flash.add(new T.Mesh(new T.ShapeGeometry([stroke,sweep,star],6),goldInk),highlight);
  flash.rotation.x=.36;
  return flash;
}

function streetCar(k) {
  const car=new T.Group();
  car.name=['Coupe','Estate','Shuttle'][k%3];
  const m=new Figure(car),paint=colors[k%colors.length],bus=k%3===2;
  const h=bus?1.38:k%3===1?1.14:1.02;
  const front=bus?-.95:-.544,rear=k%3?1:.709;
  const d=rear-front,z=(front+rear)/2;
  m.block(tyre,0,.27,0,.96,.22,1.86,.28);
  m.form(paint,0,0,0,[[.243,.963,2.09],[.37,1.101,2.23],[.588,1.108,2.226],[.687,1.04,2.048]],.179);
  cabin(m,[[.687,1.036,d,z],[h-.051,.918,d-.24,z+.076]],.127,ice,ice,bus?3:k%3?2:1);
  car.userData.seat={size:h-.762,z:bus?-.334:k%3?-.084:.059};
  m.block(k%3?ice:paint,0,h,z+.052,.996,.112,d-.116,.26);
  for(const s of sides) {
    m.box(ice,s*.551,.576,0,.022,.058,1.81);
    for(const offset of [-.70,.70]){
      m.rod(tyre,[s*.406,.238,offset],[s*.576,.238,offset],.238,.238,12);
      m.rod(ice,[s*.572,.238,offset],[s*.59,.238,offset],.142,.142,12);
      m.rod(chrome,[s*.588,.238,offset],[s*.601,.238,offset],.089,.089,8);
    }
    m.box(tyre,s*.552,.485,z-.087,.033,.037,.139);
    m.rod(ice,[s*.345,.505,-1.062],[s*.345,.505,-1.126],.102,.095,10);
    m.box(0xff4129,s*.371,.502,1.097,.128,.144,.05);
    m.block(chrome,0,.325,s*1.098,.91,.086,.09);
    m.box(ice,0,.425,s*1.119,.244,.081,.027);
    m.block(paint,s*.565,.733,front+.12,.123,.1,.114);
  }
  if(k%3===1) {
    for(const a of [-.15,.65])m.box(tyre,0,h+.079,a,.876,.054,.075);
    m.block(k%2?gold:paint,0,h+.189,.226,.69,.212,.969,.34);
    for(const a of [0,.456])m.box(ice,0,h+.297,a,.63,.017,.05);
  }
  m.finish();
  return car;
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
    if(i<7)m.tri(c,point(i,j),point(i+1,j),point(i+1,j+1));
    if(i> -8)m.tri(c,point(i,j),point(i+1,j+1),point(i,j+1));
  }
  m.finish();
  const balance=act(group(chassis,0,r,0),r,coat,trim,stripe);
  car.userData.roll=d=>{ball.rotation.x=d/r;balance(d);};
  return car;
}

function paradeFloat(fleet,kind){
  const car=group(fleet),chassis=group(car);
  chassis.rotation.y=PI;
  if(performers[kind])return circusBall(car,chassis,performers[kind]);
  car.name=['Wooden horse','Bluefin tuna','Tea express'][kind];
  const m=new Figure(chassis),brass=0xefaf48,red=0xbc4938,green=0x227873,
    dark=0x51353a,oak=0xb36738,wood=0xde934d;
  const paint=[red,green,0x395477][kind],axles=[];
  const deck=kind===0?4.33:3.94;
  m.block(dark,0,.606,0,1.66,.339,deck-.36);
  m.block(paint,0,.859,0,1.84,.289,deck,.23);
  m.block(brass,0,1.016,0,1.88,.091,deck+.027);
  for(const s of sides){
    m.rod(ice,[s*.647,.834,deck/2-.061],[s*.647,.834,deck/2+.025],.092);
    m.block(red,s*.658,.84,-deck/2,.192,.113,.07);
    const axle=group(chassis,0,.501,s*(deck/2-.68));
    axles.push(axle);
    const w=new Figure(axle);
    for(const u of sides){
      const disk=(t,a,b,r)=>w.rod(t,[u*a,0,0],[u*b,0,0],r,r,18);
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
  let action=()=>{};
  if(kind===0){
    // Planks on the barrel, a laminated mane, studded bridle and felt saddle.
    m.outline(oak,[[-1.822,2.18,3.14,.8],[-1.57,1.98,3.36,1.226,wood],
      [-1.041,1.86,3.44,1.38],[-.48,1.84,3.37,1.389,wood],[.054,1.838,3.36,1.357],
      [.652,1.831,3.44,1.359,wood],[1.209,1.91,3.491,1.282],[1.497,2.23,3.42,.903,wood]]);
    m.form(oak,0,0,1.023,[[2.54,1.253,1.394],[3.51,1.032,1.201],[4.379,.711,.792,.23]]);
    m.outline(wood,[[.844,4,4.52,.55],[1.197,3.805,4.702,.86],[1.65,3.897,4.555,.768],
      [2.261,3.659,4.161,.556],[2.379,3.61,4.102,.588,red],[2.615,3.63,4.011,.534,oak]]);
    m.outline(dark,[[.014,3.36,3.478,.297],[.496,3.266,4.086,.312],[.819,3.939,4.726,.313],[1.247,4.463,4.79,.307]]);
    m.outline(dark,[[-2.424,1.735,2.129,.32],[-2.217,1.936,2.806,.49],[-1.96,2.64,3.11,.393],[-1.51,2.791,3.232,.352]]);
    m.block(green,0,3.409,-.308,1.439,.179,1.334);
    m.block(dark,0,3.542,-.31,1.18,.206,1.004);
    for(const s of sides){
      for(const end of sides){
        m.form(oak,s*.387,0,end*1.279,[[1.045,.448,.555],[1.28,.454,.533,0,0,dark],
          [1.32,.378,.485,0,0,brass],[2.012,.469,.596,-end*.087],[2.65,.514,.701,-end*.087]]);
      }
      m.form(wood,s*.238,4.527,1.202,[[0,.235,.377],[.53,.079,.089,.09,.07*s]]);
      m.rod(dark,[.35*s,4.32,1.547],[.422*s,4.32,1.547],.073,.073,9);
      m.rod(dark,[s*.23,3.887,2.509],[s*.273,3.887,2.509],.048);
      m.rod(red,[s*.409,4.592,1.327],[s*.419,3.911,1.358],.061);
      m.rod(brass,[s*.419,3.968,1.336],[s*.32,3.826,2.321],.037);
      m.rod(red,[s*.322,3.813,2.312],[s*.665,3.095,1.119],.031);
      m.rod(red,[s*.665,3.095,1.119],[s*.38,3.59,.092],.032);
      m.block(brass,s*.696,3.061,-.308,.109,.883,1.306);
      m.block(green,s*.746,3.104,-.31,.061,.841,1.214);
      m.rod(ice,[s*.777,3.345,-.493],[s*.777,3.345,-.097],.05);
      m.rod(ice,[s*.777,3.345,-.295-s*.198],[s*.777,2.867,-.295+s*.12],.05);
      for(let i=0;i<5;i++)m.rod(brass,[s*.74,2.735,-.786+i*.24],[s*.794,2.735,-.786+i*.24],.026);
    }
  } else if(kind===1){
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
    const fin=group(chassis,0,2.21,-1.57),tail=new Figure(fin);
    for(const s of sides){
      tail.tri(back,[0,0,.11],[0,s*.98,-.878],[0,s*.39,-.572]);
      tail.tri(blue,[0,0,.11],[0,s*.39,-.572],[0,0,-.27]);
      tail.rod(back,[0,0,.035],[0,s*.96,-.86],.086,.019);
    }
    tail.finish();action=t=>{fin.rotation.y=.46*sin(t*1.9);};
  } else {
    m.form(0x278985,0,1,0,[[.02,1.43,1.837],[.234,1.91,2.22],[.838,2.145,2.53],[1.237,2.04,2.304,0,0,ice],
      [1.664,1.514,1.68],[1.697,1.629,1.728,0,0,brass],[1.952,.613,.62,0,0,red]],.56);
    m.rod(brass,[0,2.931,0],[0,3.184,0],.16,.237);
    m.rod(green,[0,1.702,.827],[0,2.226,1.761],.433,.214);
    m.rod(green,[0,2.153,1.673],[0,2.959,2.035],.259,.284);
    m.rod(brass,[0,2.887,2.01],[0,3.054,2.085],.317,.38);
    for(let j=0;j<10;j++){
      const a=i=>[0,2.042+.749*sin(i*.363-1.815),-1.076-.728*cos(i*.363-1.815)];
      m.rod(brass,a(j),a(j+1),.113);
    }
    const steam=[];
    for(let i=0;i<3;i++){
      const puff=new T.Mesh(new T.IcosahedronGeometry(.21,0),new T.MeshLambertMaterial({color:ice}));
      chassis.add(puff);steam.push(puff);
    }
    action=t=>steam.forEach((p,i)=>{
      const u=(t*.22+i/3)%1;
      p.position.set(.139*sin(5*u),3.143+u*1.38,2.147-u*u*1.37);
      p.scale.setScalar(.13+1.27*sin(PI*u));
    });
  }
  m.finish();
  car.userData.roll=d=>{
    for(const a of axles)a.rotation.x=d/.507;
    action(d);
  };
  return car;
}

// Both the promenade and short neighbourhood circuits are parameterised
// by distance. New positions are also the collision centres for this tick.
// Copies of each glazing profile are drawn together, as are the bears.
// Only the fur batch takes instance colours. Use the same transforms as
// the moving car, including a spin or jump after a collision.
function fleetInteriors(scene,fleet,vehicles){
  const batch=(mesh,count,name)=>{
    const copies=new T.InstancedMesh(mesh.geometry,mesh.material,count);
    copies.name=name;copies.frustumCulled=false;
    copies.instanceMatrix.setUsage(T.DynamicDrawUsage);
    fleet.add(copies);
    return copies;
  };
  const [fur,uniform]=driver().children;
  const coats=batch(fur,vehicles.length,'Drivers'),details=batch(uniform,vehicles.length,'Driver details');
  const windows=new Map(),seat=new T.Object3D(),matrix=new T.Matrix4();
  vehicles.forEach((car,i)=>{
    const pane=car.getObjectByName('Cabin glass');
    if(!windows.has(car.name)){
      const copies=batch(pane,vehicles.filter(v=>v.name===car.name).length,car.name+' windows');
      windows.set(car.name,copies);
    }
    car.remove(pane);
    const {size,z}=car.userData.seat;
    seat.position.set(0,.704,z);seat.scale.set(Math.max(.395,size),size,size);
    seat.updateMatrix();
    car.userData.seat={local:seat.matrix.clone(),color:new T.Color(bearCoats[i%bearCoats.length])};
  });
  const before=scene.onBeforeRender,frustum=new T.Frustum(),bounds=new T.Sphere();
  scene.onBeforeRender=function(renderer,world,camera){
    before.call(this,renderer,world,camera);
    if(!fleet.visible)return;
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    const px=renderer.domElement.height*.5*camera.projectionMatrix.elements[5];
    let count=0;
    for(const panes of windows.values())panes.count=0;
    for(const car of vehicles){
      bounds.center.copy(car.position);bounds.radius=2.6;
      if(!frustum.intersectsSphere(bounds))continue;
      const pane=windows.get(car.name);
      pane.setMatrixAt(pane.count++,car.matrix);
      const {local,color}=car.userData.seat;
      const dist=camera.isOrthographicCamera?1:car.position.distanceTo(camera.position);
      if(px*local.elements[5]<2*dist)continue;
      matrix.multiplyMatrices(car.matrix,local);
      coats.setMatrixAt(count,matrix);details.setMatrixAt(count,matrix);
      coats.setColorAt(count++,color);
    }
    coats.count=details.count=count;
    if(count)coats.instanceColor.needsUpdate=true;
    for(const copies of [coats,details,...windows.values()])if(copies.count)copies.instanceMatrix.needsUpdate=true;
  };
}

export function buildTraffic(scene,blocks) {
  const fleet=group(scene);fleet.name='Street traffic';
  const cars=[];
  // Paint and body repeat independently. Estates also have two luggage colours.
  const models=new Map(),vehicles=[];
  function roadCar(k,size){
    const key=[k%3,k%colors.length,k%3===1 && k%2===1].join('/');
    if(!models.has(key))models.set(key,streetCar(k));
    const car=models.get(key).clone();
    vehicles.push(car);car.scale.setScalar(size);
    fleet.add(car);
    return car;
  }
  const next=new T.Vector3(),dir=new T.Vector3(),near=new T.Vector3();
  function route(points,count,pace,size,seed,floats=[]) {
    const curve=new T.CatmullRomCurve3(points,true);
    curve.arcLengthDivisions=Math.max(250,points.length*4);
    const lap=curve.getLength();
    const line=[];
    for(let j=0;j<count;j++){
      const kind=floats[j];
      const object=kind==null?roadCar(cars.length,size):paradeFloat(fleet,kind);
      const performer=performers[kind];
      const length=kind==null?size*1.075:performer?(performer.act===balancingBear?1.33:2.68):[2.62,2.49,2.34][kind];
      const width=kind==null?size*.53:performer?1.33:1.14;
      const height=kind==null?size*(object.name==='Shuttle'?1.38:1.11):performer?5.8:[5.06,3.53,3.2][kind];
      const distance=lap*((seed*.618034+j/count)%1);
      const unit={object,curve,lap,distance,pace,speed:pace,length,width,height,dx:0,dz:0};
      setPose(unit,distance);cars.push(unit);line.push(unit);
    }
    line.forEach((v,i)=>v.leader=line[(i+1)%count]);
  }
  function setPose(v,d){
    if(v.object.userData.roll){
      v.travel=(v.travel||0)+d-v.distance;
      v.object.userData.roll(v.travel);
    }
    v.distance=d%v.lap;
    const t=v.distance/v.lap;
    v.curve.getPointAt(t,v.object.position);
    v.curve.getTangentAt(t,dir);
    v.dx=dir.x;v.dz=dir.z;
    v.object.rotation.set(Math.asin(dir.y),Math.atan2(-dir.x,-dir.z),0,'YXZ');
  }
  for(const [i,[path,count,pace]] of blocks.entries()){
    route(path,count,pace,1.12,i+1);
  }
  for(const s of sides) {
    const pts=Array.from({length:segments},(_,i)=>new T.Vector3(...roadPoint(s*i*da,s*2.18,.089)));
    const floats=s===1?{1:1,3:'black',5:0,7:'silver',9:2,11:'brown'}:
      {0:2,2:'mauve',4:1,6:'white',8:0,10:'smoke'};
    route(pts,12,s===1?8.7:9.55,1.19,s+35,floats);
  }
  fleetInteriors(scene,fleet,vehicles);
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
  function update(dt,player,bird,cat) {
    if(!dt)return;
    for(const v of cars) {
      if(v.bump){recover(v,dt,player,bird,cat);continue;}
      const p=v.object.position;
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
        if(!other||other.y>p.y+v.height+.68||other.y<p.y-.6)continue;
        const x=other.x-p.x,z=other.z-p.z;
        const radius=other===player?1.49:.72;
        if(x*x+z*z>144)continue;
        const ahead=x*v.dx+z*v.dz;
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
      setPose(v,v.distance+dt*v.speed);
    }
  }
  function contact(x,y,z,r,normal,speed=0,yaw=0,clear=null){
    if(y-r>lawn+20||y+r<lawn)return false;
    let best=r*r;
    for(const vehicle of cars){
      if(vehicle.bump)continue;
      const {object,dx,dz,length,width,height}=vehicle;
      const pos=object.position,u=x-pos.x,v=z-pos.z;
      if(u*u+v*v>(r+length)**2+width*width)continue;
      const a=u*dx+v*dz,b=v*dx-u*dz;
      const da=a-clamp(a,-length,length),db=b-clamp(b,-width,width);
      const dy=y-clamp(y,pos.y+.07,pos.y+height);
      const d=da*da+db*db+dy*dy;
      if(d>=best)continue;
      if(clear&&Math.abs(speed)>.01){
        knock(vehicle,speed,yaw,x,z,clear);
        continue;
      }
      if(!normal)return true;
      best=d;near.set(dx*da-dz*db,dy,dz*da+dx*db);
      normal.copy(near).normalize();
    }
    return best<r*r;
  }
  return {update,contact};
}

// A compact four-wheel bathyscaphe. The pressure cabin stays in place
// while the fins deploy, the two jets telescope out and the wheels tuck in.
export function makeRover(scene){
  const car=group(scene);car.name='Meadow roadster';
  const bodies=['Diver','Comet','Isetta'].map(name=>{
    const body=group(car);body.name=name;
    return body;
  });
  const m=new Figure(bodies[0]);
  const red=0xe93f58,blue=0x1c60b9,gold=0xffe047;
  const glass=0x305e85,ice=0xfffbee,tyre=0x1c3455;
  m.form(tyre,0,0,0,[[.19,1.02,1.92],[.35,1.72,2.55],[.61,1.73,2.54]],.35);
  m.outline(blue,[[-1.45,.52,.76,.815],[-1.33,.367,.91,1.42],[-.83,.289,1.012,1.717],
    [.585,.287,1.06,1.796],[1.236,.37,.91,1.541],[1.382,.525,.801,1.035]],.306);
  m.form(gold,0,.921,.082,[[0,1.626,2.17],[.083,1.54,2.057],[.127,1.476,1.935]],.284);
  cabin(m,[[1.048,1.463,1.91,.091],[1.36,1.368,1.604,.091],[1.558,1.131,1.349,.109]],.284,gold,ice);
  m.form(ice,0,1.558,.117,[[0,1.251,1.511],[.099,1.154,1.43],[.179,.781,1.134]],.283);
  for(const s of sides) {
    for(const k of sides) {
      m.rod(tyre,[.52*s,.738,k*1.129],[.52*s,.738,k*1.41],.161,.158,14);
      m.rod(k>0?red:ice,[.52*s,.738,k*1.406],[.52*s,.738,k*1.438],.113,.111,14);
    }
    m.rod(tyre,[s*.786,.704,-.046],[s*.903,.704,-.046],.22,.22,16);
    m.rod(ice,[s*.903,.704,-.046],[s*.925,.704,-.046],.172,.169,16);
    m.rod(blue,[s*.925,.704,-.046],[s*.931,.704,-.046],.121,.121,16);
    for(let j=0;j<5;j++)m.rod(gold,[s*.804,.9,j*.28-.552],[s*.836,.9,j*.28-.552],.031);
    m.rod(tyre,[.657*s,1.113,-.546],[.913*s,1.174,-.51],.023);
    m.block(red,.925*s,1.176,-.504,.154,.113,.127,.31);
    m.box(chrome,.925*s,1.176,-.433,.116,.081,.014);
    m.block(ice,0,.435,s*1.32,1.216,.112,.152,.377);
  }
  for(const [y,z,r,color] of [[1.743,0,.299,blue],[1.803,0,.23,red],[1.866,0,.152,gold]]){
    m.rod(color,[0,y-.038,z],[0,y+.038,z],r,r,16);
  }
  for(let i=-3;i<=3;i++)m.box(tyre,i*.079,.691,-1.429,.046,.163,.062);
  m.block(tyre,0,.653,1.393,.654,.22,.058,.316);
  for(let i=-2;i<=2;i++)m.box(chrome,i*.088,.654,1.426,.029,.116,.024);
  // Bolted pressure window, sloped to match the aft cabin.
  const hatch=group(bodies[0],0,1.316,.958);
  hatch.rotation.x=-.485;
  const port=new Figure(hatch);
  for(const [r,z,c] of [[.315,.053,blue],[.276,.08,gold],[.219,.092,tyre],[.186,.098,glass]]){
    port.rod(c,[0,0,-.016],[0,0,z],r,r,22);
  }
  for(let j=0;j<8;j++){
    const x=.251*sin(PI*j*.25),y=.251*cos(PI*j*.25);
    port.rod(ice,[x,y,.076],[x,y,.101],.017,.017,6);
  }
  port.rod(0x8ddada,[-.122,.013,.099],[-.047,.115,.099],.017);
  port.finish();
  m.finish();
  comet(bodies[1]);isetta(bodies[2]);
  const tracks=caterpillars(bodies[1]),pilot=driver();
  car.add(pilot);
  pilot.children[0].material=pilot.children[0].material.clone();
  const seats=[[.493,1.069,-.147],[.503,1.193,-.086],[.508,1.229,-.146]];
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
  // A single set of articulated parts. Repaint its vertex colours only
  // when switching models, even if the car is already underwater.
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
  function choose(index){
    skin=index;
    for(const {geometry,swatches} of parts){
      // Mobile packing replaces the float attribute with normalised bytes.
      const colors=geometry.attributes.color;
      for(let i=0;i<swatches.length;i++){
        const {r,g,b}=trim[skin][swatches[i]];
        colors.setXYZ(i,r,g,b);
      }
      colors.needsUpdate=true;
    }
    bodies.forEach((body,i)=>{body.visible=i===skin;});
    car.userData.style=bodies[skin].name;
    const [size,y,z]=seats[skin];
    pilot.position.set(0,y,z);pilot.scale.setScalar(size);
    pilot.children[0].material.color.setHex(bearCoats[skin]);
    for(const {wheel} of wheels)wheel.visible=skin!==1;
  }
  const wheels=[],fins=[],jets=[];
  const artwork=driftFlash();
  let flashTime=0;
  for(const s of sides){
    for(const f of sides) {
      const wheel=group(car,s*.816,.376,f*.838),w=new Figure(wheel);
      for(const [x1,x2,r,color] of [[-.147,.122,.373,tyre],[.12,.151,.308,tyre],[.15,.163,.249,ice],[.16,.173,.176,blue],[.172,.186,.067,gold]]) {
        w.rod(color,[x1*s,0,0],[x2*s,0,0],r,r,18);
      }
      for(let j=0;j<6;j++){
        const a=j*PI/3;
        w.rod(chrome,[.171*s,.124*sin(a),.124*cos(a)],[.187*s,.124*sin(a),.124*cos(a)],.021);
      }
      const flash=f>0?artwork.clone():null;
      if(flash)car.add(flash);
      w.finish();wheels.push({wheel,s,front:f<0,flash});
    }
    const fin=group(car,s*.69,.722,.113);
    const f=new Figure(fin);
    f.form(blue,s*.431,0,.05,[[-.063,.963,.679],[.01,1.09,.844],[.082,.879,.577]],.39);
    f.block(ice,.883*s,.011,.087,.074,.134,.519,.24);
    f.block(red,.987*s,.073,.053,.153,.361,.577,.36);divePart(f);
    fins.push(fin);
    const pod=group(car,s*.477,.697,.99);
    const j=new Figure(pod);
    j.rod(gold,[0,0,-.32],[0,0,.033],.202,.312,20);
    j.rod(tyre,[0,0,.041],[0,0,.11],.312,.29,20);
    j.rod(blue,[0,0,.105],[0,0,.124],.249,.249,18);
    j.rod(ice,[0,0,.126],[0,0,.248],.094,.066,12);divePart(j);
    const rotor=group(pod,0,0,.151),prop=new Figure(rotor);
    for(let i=0;i<3;i++){
      const a=i*PI*2/3;
      prop.rod(gold,[0,0,0],[.183*sin(a),.183*cos(a),.017],.034,.059,6);
    }
    divePart(prop);jets.push({pod,rotor,s});
  }
  const scope=group(car,0,1.85,0);
  const pole=new Figure(scope);
  pole.rod(blue,[0,0,0],[0,.525,0],.076,.076,12);
  pole.rod(ice,[0,.23,0],[0,.29,0],.081,.081,12);
  pole.rod(red,[0,.518,.071],[0,.518,-.228],.122,.128,12);
  pole.rod(glass,[0,.518,-.225],[0,.518,-.24],.095,.095,10);divePart(pole);
  choose(0);
  const wake=new T.InstancedMesh(new T.SphereGeometry(1,7,5),
    new T.MeshBasicMaterial({color:0xb6fff8,transparent:true,depthWrite:false,opacity:.61}),24);
  car.add(wake);wake.frustumCulled=false;
  const bubble=new T.Object3D();
  let clock=0;
  function animate(dt,amount,steer,speed,drift=0) {
    flashTime=drift?flashTime+dt:0;
    pilot.rotation.y=steer*.16;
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
    for(const {wheel,s,front,flash} of wheels){
      wheel.position.x=s*T.MathUtils.lerp(skin===2?(front?.815:.361):.816,.727,amount);
      wheel.position.z=(front?-1:1)*(skin===2?.751:.838);
      wheel.position.y=.376+.15*amount;
      wheel.rotation.order='YXZ';
      wheel.rotation.x-=speed*dt/.376*(1-amount*.87);
      wheel.rotation.y=front?-steer*.49*(1-amount):0;
      if(flash){
        flash.visible=drift>.01;
        if(flash.visible){
          const k=drift*(1-.18*s*steer)*(1+.065*sin(32*flashTime+s));
          flash.position.set(wheel.position.x+s*.06,.092,wheel.position.z+.31);
          flash.scale.set(s*k,k,k);
        }
      }
    }
    for(const fin of fins){
      fin.visible=skin===0||amount>.08;
      fin.scale.x=.106+.894*amount;
    }
    for(const {pod,rotor,s} of jets){
      pod.visible=skin===0||amount>.09;
      pod.position.z=.987+amount*.466;
      rotor.rotation.z+=s*dt*(4+speed*1.4);
    }
    scope.visible=skin===0||amount>.05;
    scope.position.y=[1.855,1.715,1.865][skin];
    scope.position.z=skin===1?.091:0;
    scope.scale.y=.52+.69*amount;
    wake.visible=amount>.95 && car.position.y< -12;
    if(wake.visible){
      clock+=dt*(.54+Math.abs(speed)*.06);
      for(let j=0;j<wake.count;j++){
        const t=(clock+j*.179)%1,s=j%2?1:-1;
        bubble.position.set(s*(.47+t*.154)+t*.17*sin(j*3),.701+t*t*.8+t*.15*sin(j),1.73+t*(.73+Math.abs(speed)*.138));
        bubble.scale.setScalar(.077*(1-t)*(.58+.43*cos(j*3.72)));
        bubble.updateMatrix();wake.setMatrixAt(j,bubble.matrix);
      }
      wake.instanceMatrix.needsUpdate=true;
    }
  }
  animate(0,0,0,0);
  return {car,animate,choose,carCount:bodies.length};
}
