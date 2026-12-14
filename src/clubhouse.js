import * as T from '../vendor/three.module.min.js';
import { checks,coin,ribbon,hose,floorShade } from './midway.js?v=32.10';
import { Figure } from './menagerie.js?v=38';
import { localMaterial } from './rooms.js?v=38';
import { performer,milliner } from './performers.js?v=38';
import { cabaret,danceRoom } from './cabaret.js?v=38';
export { danceRoom };
import { travelFraction } from './motion.js?v=32.8';

const {sin,cos,PI,abs}=Math,tau=2*PI,{lerp,smoothstep}=T.MathUtils;
const navy=0x152d4e,teal=0x168e89,blue=0x174fb1,cream=0xfff5d9,red=0xda233f,
  gold=0xffbe35,steel=0x789ba6,coral=0xff7b79;
const enamel=0xbcd2e7,frame=0x42648f,rail=0x82aacb,porcelain=0xe0eef8;
const palette=[red,blue,0x209953];
const sides=[-1,1];
function node(parent,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
}
function rubber(parent,color,r,x,y,z){
  const ball=new T.Mesh(new T.SphereGeometry(r,10,7),localMaterial(new T.MeshLambertMaterial({color})));
  ball.position.set(x,y,z);parent.add(ball);return ball;
}
function cone(f,color,y,r,finished=false,x=0,z=0){
  const tip=[x,y+2.66*r,z-.32*r];
  const point=i=>[x+r*sin(i*PI/5),y,z+r*cos(i*PI/5)];
  for(let i=0;i<10;i++)f.tri(i%2?cream:color,point(i),point(i+1),tip);
  f.rod(color,[x,y-.17*r,z],[x,y+.08*r,z],1.07*r,r,10);
  if(finished)f.plumage(gold,[[-.32,.092],[-.21,.25],[0,.32],[.21,.25],[.32,.092]]
    .map(([dy,w])=>[tip[1]+dy*r,tip[2],w*r,w*r,x]),true,8);
}
export const hatRoom={radius:14.86,back:16.8,front:10.34,height:10.62,line:-5.92};
const boothX=10.42,booths=[-2.54,4.73];
export function nearCarousel(side,z,margin){
  return booths.some(b=>(side-boothX)**2+(b-z)**2<(1.88+margin)**2);
}

// A striped marquee over the carousel of finished hats.
function millinery(parent){
  const booth=node(parent),f=new Figure(booth);
  const point=(i,r,h)=>[sin(i*PI/8)*r,h,cos(i*PI/8)*r];
  f.rod(frame,[0,0,0],[0,.43,0],1.63,1.51,20);
  f.rod(enamel,[0,.41,0],[0,.53,0],1.54,1.61,20);
  f.rod(blue,[0,.53,0],[0,4.35,0],.247,.247,12);
  for(let i=0;i<16;i++){
    const tint=i%2?porcelain:red;
    const a=point(i,1.96,3.79),b=point(i+1,1.96,3.79);
    f.tri(tint,a,b,[0,4.79,0]);
    f.tri(tint,a,b,point(i+.5,1.94,3.46));
    if(i%4===0)f.rod(teal,point(i,1.48,.49),point(i,1.48,3.92),.058);
  }
  f.rod(gold,[0,4.67,0],[0,5,0],.19,.08,10);
  f.finish();
  const rack=node(booth),trays=new Figure(rack);
  for(let k=0;k<2;k++){
    const y=.67+1.42*k;
    trays.rod(teal,[0,y-.11,0],[0,y,0],1.36,1.4,24);
    trays.rod(porcelain,[0,y,0],[0,y+.05,0],1.4,1.4,24);
    for(let j=0;j<6;j++){
      const [x,,z]=point(j*16/6+k,1,0);
      cone(trays,palette[(j+k)%3],y+.14,.35,true,x,z);
    }
  }
  trays.finish();
  rack.name='Hat carousel';
  return booth;
}

// The outfeed disappears into the red tower at the end of the line.
// The carriers take the high wire over the viewing aisle, then
// circle a display and disappear through its striped canopy.
function* aerialHats(room,s){
  const x=boothX*s,z=booths[s>0?0:1],end=hatRoom.line-2.86;
  const path=new T.CatmullRomCurve3([
    [6.96*s,5.42,end],[6.96*s,6.66,end],[6.12*s,7.27,end+.7],
    [3.3*s,7.11,end+2.51],[-.8*s,s>0?6.87:8.46,-3.9],
    [-2.23*s,s>0?6.57:8.37,-1.41],[.76*s,s>0?6.86:8.54,.05],
    [4.53*s,7.25,.21],[7.14*s,6.69,z-.37],[x,6.47,z-2.56],
    [x+2.4*s,6.12,z],[x,5.84,z+2.48],[x-1.73*s,5.43,z+.41],
    [x-.98*s,5.19,z],[x,5.07,z],[x,3.56,z]
  ].map(p=>new T.Vector3(...p)));
  const f=new Figure(room),points=path.getSpacedPoints(112);
  const c=s>0?red:teal;
  for(let i=1;i<points.length;i++){
    const p=points[i],q=points[i-1];
    const edge=(p,d)=>[p.x,p.y+.84+d,p.z];
    f.rod(i%7?c:porcelain,edge(q,0),edge(p,0),.102,.102,7);
    if(i%14===4){
      f.rod(frame,edge(p,.04),[p.x,hatRoom.height-.12,p.z],.036,.036,6);
      f.rod(gold,edge(p,-.13),edge(p,.14),.164,.164,8);
    }
  }
  f.rod(c,[s*6.96,5.35,end],[s*6.96,6.21,end],.37,.52,16);
  f.rod(cream,[s*6.96,6.18,end],[s*6.96,6.31,end],.589,.589,16);
  f.finish();
  yield;
  const cars=[],m=new T.Matrix4(),p=new T.Vector3();
  for(const color of palette){
    const hat=new Figure(new T.Group());
    cone(hat,color,0,.388,true);
    const mesh=hat.finish().children[0];
    const rack=new T.InstancedMesh(mesh.geometry,mesh.material,5);
    rack.frustumCulled=false;rack.instanceMatrix.setUsage(T.DynamicDrawUsage);
    cars.push(rack);room.add(rack);
  }
  return phase=>{
    for(const [k,rack] of cars.entries()){
      for(let i=0;i<5;i++){
        path.getPointAt(((phase+i*3+k+(s<0?1.5:0))%15)/15,p);
        rack.setMatrixAt(i,m.makeTranslation(p.x,p.y-.246,p.z));
      }
      rack.instanceMatrix.needsUpdate=true;
    }
  };
}

function* hatHall(room){
  const {radius,back,front,height:h,line}=hatRoom;
  const f=new Figure(room),z0=line-1.5;
  // Cut the inlay around the through-car so it cannot close over the shaft.
  checks(f,0x9bbbd2,2*radius-.4,front+back-.4,0,(front-back)/2,.003,1.215,
    (x,z)=>abs(x)<2.13&&abs(z-3.57)<2.13);
  for(const s of sides){
    for(const [dx,w,c] of [[6.24,.069,frame],[6.52,.368,teal],[6.8,.073,frame]]){
      f.box(c,s*dx,.007,1.51,w,.008,17.18);
    }
    for(let j=0;j<22;j++)coin(f,porcelain,6.52*s,.015,z0+.76*j,.114);
    for(const y of [.31,4.96,h-1]){
      f.box(frame,s*(radius-.25),y,-3.23,.17,.23,front+back-.56);
      f.box(frame,0,y,s>0?front-.25:-back+.25,2*radius-.56,.23,.17);
    }
    for(const z of [-14.66,-8.94,-3.22,2.5,8.22]){
      const x=s*(radius-.74);
      f.rod(frame,[x,0,z],[x,h,z],.413,.33,10);
      for(const y of [.16,4.95,h-.68])f.rod(porcelain,[x,y,z],[x,y+.33,z],.45,.49,10);
      hose(f,[rail],.172,[[x,4.96,z],[x-s*.33,h-2.82,z],[x-s*2,h-1.4,z],[x-s*5,h-.49,z],[0,h-.43,z]],16);
    }
    for(const z of booths){
      const x=boothX*s;
      coin(f,blue,x,.012,z,2.36,40);
      ribbon(f,[teal,cream],x,.017,z,1.9,.38,32);
      coin(f,porcelain,x,.021,z,1.86,32);
    }
    // Rising pneumatic feeds weave behind the overhead carriers.
    for(let j=0;j<3;j++){
      const x=s*(10.22+j*1.22),y=5.8+j*1.47,z=-11.4;
      hose(f,[palette[j],palette[j],porcelain],.251,[[x,0,z],[x,y-1.33,z],[x-s*.41,y-.35,z],
        [x-s*1.41,y,z],[x-s*3.56,y,z],[x-s*5.46,y,-13.76],[x-s*5.46,y,-back+.15]]);
    }
  }
  const z=-3.45;
  coin(f,frame,0,.014,z,2.28,48);
  ribbon(f,[teal,porcelain],0,.021,z,1.73,.44,32);
  coin(f,enamel,0,.025,z,1.67,40);
  ribbon(f,[red],0,.029,z,1.35,.06);
  for(let i=0;i<18;i++)coin(f,porcelain,1.12*sin(i*tau/18),.03,z+1.12*cos(i*tau/18),.083);
  // A striped billowing ceiling floats above both loops of the high wire.
  const ring=(i,r,y)=>[r*sin(i*PI/16),y,r*cos(i*PI/16)+z];
  for(let i=0;i<32;i++){
    f.tri(i%2?porcelain:rail,ring(0,0,10.38),ring(i,6.96,9.71),ring(i+1,6.96,9.71));
    f.tri(i%2?blue:teal,ring(i,6.96,9.71),ring(i+1,6.96,9.71),ring(i+.5,6.97,9.37));
  }
  f.rod(frame,ring(0,0,10.19),ring(0,0,10.49),.99,.99,20);
  f.rod(cream,ring(0,0,10.22),ring(0,0,10.05),.79,.75,20);
  f.finish();
  yield;
  const shade=[];
  for(const side of sides)for(const v of booths)shade.push([side*boothX,v,2.25,2.25,.48]);
  for(let i=-3;i<=3;i++)shade.push([i*2.22,line-1.91,1.97,.78,.37]);
  floorShade(room,.024,shade);
  const display=millinery(room),racks=[];
  for(const s of sides)for(const z of booths){
    const booth=racks.length?display.clone():display;
    booth.position.set(s*boothX,.026,z);room.add(booth);
    racks.push(booth.getObjectByName('Hat carousel'));
  }
  yield;
  const lines=[];
  for(const s of sides)lines.push(yield* aerialHats(room,s));
  return {lines,racks};
}

function pressureDial(room,f,x,z){
  const y=2.03;
  const centre=(offset)=>[x,y,z+offset];
  f.rod(navy,centre(0),centre(.076),.425,.406,20);
  f.rod(gold,centre(.074),centre(.103),.377,.357,20);
  f.rod(porcelain,centre(.101),centre(.118),.336,.336,20);
  for(let j=-5;j<=5;j++){
    const a=j*.43;
    const point=(r,da)=>[x+r*sin(a+da),y+r*cos(a+da),z+.127];
    f.tri(j>2?red:frame,point(.308,-.085),point(.308,.085),point(j%2?.228:.18,0));
  }
  f.rod(navy,centre(.124),centre(.166),.062,.062,8);
  const needle=node(room,x,y,z+.141);
  const dial=new Figure(needle);
  dial.tri(red,[-.033,-.094,0],[.033,-.094,0],[0,.26,0]);
  dial.finish();
  return needle;
}

// The belt and pick-and-place cycle use the same phase. A pom is held by
// exactly one beak or one cone at a time, even across the wrap of the belt.
export function* hatShop(hall){
  const {racks,lines}=yield* hatHall(hall);
  const room=node(hall,0,0,hatRoom.line);
  const f=new Figure(room);
  const beltZ=-2.86,top=1.005,r=.388,stations=[2.45,4.47,6.51],pitch=1.6;
  const at=q=>(q-4.5)*pitch,needles=[];
  const feedPhase=(phase,k)=>(phase+5.08+k-stations[k])%3;
  f.box(steel,0,.777,beltZ,14.96,.12,1.66);
  f.box(navy,0,.882,beltZ,14.9,.165,1.29);
  for(const s of sides){
    f.box(rail,0,.946,beltZ+s*.748,14.95,.095,.066);
    f.box(frame,0,.395,s>0?-1.785:-8.12,14.9,.62,.11);
    f.block(s>0?red:blue,6.96*s,1.63,beltZ,1.49,2.38,2.02,.205);
    f.block(navy,6.18*s,1.53,beltZ,.16,1.44,1.31);
    f.box(enamel,6.96*s,1.59,beltZ+1.015,1.14,1.87,.04);
    needles.push(pressureDial(room,f,6.96*s,beltZ+1.034));
    for(let i=0;i<3;i++)f.box(frame,6.96*s,1.02+i*.157,beltZ+1.054,.81,.066,.059);
    f.rod(gold,[6.96*s,2.78,beltZ],[6.96*s,3.05,beltZ],.16,.13,12);
    for(let i=0;i<3;i++){
      const x=(5.93+i*.72)*s;
      f.rod(i===1?rail:enamel,[x,.8,-6.89],[x,5.67,-6.89],.23,.23,10);
      for(const y of [1.4,3.1,4.8])f.rod(steel,[x,y,-6.89],[x,y+.18,-6.89],.286,.286,10);
    }
  }
  for(let j=-6;j<=6;j++){
    const x=j*1.08;
    f.box(j%2?teal:blue,x,.398,-1.716,1.08,.51,.035);
    for(let k=0;k<3;k++)f.rod(porcelain,[x+(k-1)*.36,.39,-1.701],[x+(k-1)*.36,.39,-1.684],.103,.103,10);
  }
  f.box(porcelain,0,.71,-1.717,15.1,.066,.031);
  f.box(frame,0,.019,-1.32,16.94,.018,.08);
  for(let i=-13;i<=13;i++){
    const a=[i*.638,5.44,-7.01],b=[(i+.5)*.638,4.98,-7.01],c=[(i+1)*.638,5.44,-7.01];
    f.tri([porcelain,red,teal,blue][(i+13)%4],a,b,c);
  }
  for(const y of [1.05,4.21,5.49])f.box(rail,0,y,-8.31,17.02,.081,.1);
  f.finish();
  yield;
  const slats=node(room),belt=new Figure(slats);
  for(let i=-22;i<=22;i++)belt.box(steel,i*.32,.978,beltZ,.294,.052,1.25);
  belt.finish();
  const pom=rubber(room,gold,.129,0,0,0);
  const glass=localMaterial(new T.MeshLambertMaterial({color:0x86d8ff,transparent:true,opacity:.23,depthWrite:false}));
  const sphere=new T.SphereGeometry(.91,16,12);
  const bubbles=new T.InstancedMesh(pom.geometry,pom.material,48),matrix=new T.Matrix4();
  bubbles.instanceMatrix.setUsage(T.DynamicDrawUsage);room.add(bubbles);
  for(const s of sides){
    const tank=new T.Mesh(sphere,glass);
    tank.position.set(s*6.96,3.91,beltZ);room.add(tank);
    const cap=new Figure(room),x=s*6.96;
    for(const dir of sides){
      const y=3.91+dir*.76;
      cap.rod(frame,[x,y,beltZ],[x,y+.19*dir,beltZ],.57,.39,16);
      cap.rod(porcelain,[x,y,beltZ],[x,y+.06*dir,beltZ],.585,.586,16);
    }
    cap.rod(navy,[x,4.86,beltZ],[x,4.93,beltZ],.51,.51,16);
    cap.rod(teal,[x,4.93,beltZ],[x,5.51,beltZ],.302,.385,16);
    cap.rod(red,[x,4.94,beltZ],[x,5.08,beltZ],.319,.337,16);
    cap.rod(red,[x,3,beltZ],[x,3.14,beltZ],.268,.268,10);
    cap.finish();
  }
  yield;
  const hats=[];
  for(let k=0;k<3;k++){
    const cap=node(room),form=new Figure(cap);
    cone(form,palette[k],0,r);form.finish();
    for(let i=k;i<9;i+=3){
      const hat=i===k?cap:cap.clone(),ball=pom.clone();room.add(hat,ball);
      hats.push({hat,ball,k,i});
    }
    yield;
  }
  const workers=[],wheels=[];

  for(const [k,q] of stations.entries()){
    const x=at(q),color=palette[k],station=node(room,x,0,-4.17);
    // Run the pom-poms over the belt on twin miniature coaster rails.
    // One arrives in the tray just after each pick.
    const supply=new Figure(room),side=k===0?-1:1,drop=x+.98;
    const track=new T.CatmullRomCurve3([
      [6.96*side,3.83,beltZ],[5.98*side,3.81,k===1?-2.5:-3.37],
      [lerp(5.98*side,drop,.43),k===1?4.4:3.37,k===1?-2.49:-3.83],
      [drop+.44*side,3.32,-3.95],[drop,3.409,-3.95]
    ].map(p=>new T.Vector3(...p)));
    const samples=track.getSpacedPoints(k===1?24:15);
    for(const [n,p] of samples.entries()){
      if(!n)continue;
      const rail=(point,s)=>[point.x,point.y-.081,point.z+.083*s];
      for(const s of sides)supply.rod(color,rail(samples[n-1],s),rail(p,s),.031,.031,5);
      if(n%3===0)supply.rod(porcelain,rail(p,-1),rail(p,1),.034,.034,5);
    }
    supply.rod(color,[drop,3.235,-3.95],[drop,3.391,-3.95],.141,.257,12);
    supply.rod(porcelain,[drop,3.356,-3.95],[drop,3.433,-3.95],.27,.27,12);
    supply.finish();
    const delivery=pom.clone();room.add(delivery);
    const pick=milliner(station,k);
    const tools=new Figure(station);
    tools.block(frame,0,2.33,-3.91,2.91,3.57,.59,.14);
    const wheel=node(station,0,3.22,-3.53),spokes=new Figure(wheel);
    wheels.push(wheel);
    for(let j=0;j<16;j++){
      const p=(n,r)=>[r*cos(n*PI/8),r*sin(n*PI/8),.024];
      spokes.tri(j%2?porcelain:color,[0,0,.024],p(j,.81),p(j+1,.81));
      spokes.rod(enamel,p(j,.8),p(j+1,.8),.052,.052,6);
    }
    spokes.rod(gold,[0,0,.025],[0,0,.122],.218,.156,12);
    spokes.finish();
    for(const s of sides)tools.box(rail,s*.86,1.64,-3.58,.04,1.32,.09);
    tools.rod(navy,[0,5.12,0],[0,hatRoom.height-.17,0],.045);
    tools.rod(color,[0,4.74,0],[0,5.16,0],.78,.17,16);
    tools.rod(cream,[0,4.68,0],[0,4.74,0],.66,.69,16);
    tools.rod(steel,[.98,.74,.22],[.98,1.55,.22],.24,.18);
    tools.rod(color,[.98,1.5,.22],[.98,1.83,.22],.21,.43,12);
    for(let j=0;j<6;j++){
      const b=pom.clone();b.position.set(.98+.255*sin(j*PI/3),1.83,.22+.255*cos(j*PI/3));
      station.add(b);
    }
    tools.finish();
    const ball=pom.clone();
    station.add(ball);
    workers.push(time=>{
      const t=(time+k-q+12)%3-3;
      const feed=feedPhase(time,k)/3;
      track.getPointAt(Math.min(1,feed/.83),delivery.position);
      if(feed>.83)delivery.position.y-=1.56*((feed-.83)/.17)**2;
      const reach=smoothstep(t,-1.01,0);
      const take=smoothstep(t,-3,-2.16);
      const x=lerp(lerp(0,.98,take),0,reach);
      const y=lerp(lerp(top+2.66*r+.072,1.89,take),top+2.66*r+.072,reach)+.59*sin(PI*(take+reach))* (reach>0?-1:1);
      const z=lerp(lerp(1.31-.32*r,.22,take),1.31-.32*r,reach);
      pick(x,y,z);
      ball.visible=t>=-2.16;ball.position.set(x,y,z);

    });
    yield;
  }
  room.remove(pom);
  return time=>{
    const phase=time*.686;
    for(const carry of lines)carry(phase);
    // A short pressure drop as a ball leaves the tank, then a slow refill.
    for(const [i,needle] of needles.entries()){
      const load=i?Math.min(feedPhase(phase,1),feedPhase(phase,2)):feedPhase(phase,0);
      needle.rotation.z=-1.35+2.28*smoothstep(load,0,.13)*(1-smoothstep(load,.13,1.04));
    }
    for(const [i,rack] of racks.entries())rack.rotation.y=(i%2?1:-1)*time*.37;
    for(const [i,wheel] of wheels.entries())wheel.rotation.z=(i%2?1:-1)*phase*PI/4;
    for(let i=0;i<48;i++){
      const s=i<24?-1:1,a=i*2.4+time*s*1.51,b=i*1.81+time*(1.45+.094*(i%5));
      const r=.35+.087*(i%5);
      bubbles.setMatrixAt(i,matrix.makeTranslation(6.96*s+r*cos(a)*sin(b),3.91+r*cos(b),beltZ+r*sin(a)*sin(b)));
    }
    bubbles.instanceMatrix.needsUpdate=true;
    slats.position.x=pitch*(phase%.2);
    for(const {hat,ball,k,i} of hats){
      const q=(phase+i)%9;
      hat.position.set(at(q),top+.072,beltZ);
      ball.visible=q>=stations[k];
      ball.position.set(at(q),top+.072+2.66*r,beltZ-.32*r);
    }
    workers.forEach(move=>move(phase));
  };
}

// The fly loft follows the barrel roof. The two wings gather at waist
// height, then flare out onto the stage either side of the dancers.
function proscenium(f,z,w){
  const ceiling=x=>1.49+Math.sqrt(w*w-x*x);
  const velvet=[0x642238,0x963148,0xaf3743,0x7c2940];
  const piping=0xf3b66f;
  for(const s of sides){
    const fold=(i,j)=>{
      const t=i/32,u=j/24;
      const x=lerp(5.48-.849*(1-Math.min(1,u*3))**2-4.49*u**3,6.94,t);
      return [x*s,ceiling(x)*u,z+.09+.167*(1+cos(i*PI/2))+.05*sin(u*PI*3)];
    };
    for(let i=0;i<32;i++)for(let j=0;j<24;j++){
      const a=fold(i,j),b=fold(i+1,j),c=fold(i,j+1),d=fold(i+1,j+1);
      const tint=j===7?piping:velvet[i%4];
      f.tri(tint,a,b,c);f.tri(tint,b,d,c);
      if(!i)f.rod(piping,a,c,.03,.03,6);
    }
  }
  // Three overlapping swags leave a dark recess for the mirror ball.
  for(let j=-1;j<=1;j++){
    const at=(i,u)=>{
      const t=i/32,x=j*3.32+(t-.5)*3.84;
      const depth=.92+.98*sin(PI*t);
      return [x,ceiling(x)-depth*u,z+.62+.16*(1-j*j)+.063*cos(i*PI/2)];
    };
    for(let i=0;i<32;i++){
      const c=velvet[i%4],a=at(i,1),b=at(i+1,1);
      f.tri(c,a,b,at(i,0));f.tri(c,b,at(i,0),at(i+1,0));
      f.rod(piping,a,b,.037,.037,6);
    }
  }
}

// The enclosed hall can extend beyond the street-facing awnings.
const formation=[[-3.57,-2.09],[-4.33,.16],[-2.92,3.12],[2.92,3.12],
  [4.33,.16],[3.57,-2.09],[-2.55,7.02],[2.55,7.02]].map(([x,z])=>[x,z]);
export function onDancer(x,z){
  return formation.some(([u,v])=>(u-x)**2+(v-z)**2<1.02**2);
}
const disco=[0xd64d46,0x5ba698,0xe7ac52,0x518297,0xd78186,0xffefc3];
export function* danceParty(room){
  const stage=node(room,0,0,danceRoom.center),f=new Figure(stage);
  const back=-danceRoom.back-danceRoom.center,front=danceRoom.front-danceRoom.center;
  const width=danceRoom.radius-.21;
  const radial=(a,r,y)=>[sin(a)*r,y,cos(a)*r];
  proscenium(f,back+.206,width);
  const show=yield* cabaret(stage);
  // A seven-inch single marks the centre of the dance floor.
  for(const [radius,y,tint] of [[3.74,.006,teal],[3.51,.011,gold],[3.43,.016,navy],[.84,.023,red],[.76,.026,cream]]){
    f.rod(tint,[0,-.04,0],[0,y,0],radius,radius,48);
  }
  coin(f,0x19213e,0,.032,0,.71,32);
  for(const r of [.42,.53,.64])ribbon(f,[frame],0,.034,0,r,.021,32);
  coin(f,red,0,.036,0,.334,24);coin(f,cream,0,.038,0,.081);
  for(const s of sides){
    for(let j=0;j<3;j++){
      const y=.63+j*.185,c=[red,cream,gold][j];
      if(s>0)f.box(c,0,y,back+.23,width*2,.074,.064);
      f.box(c,s*width,y,(front+back)/2,.074,.074,front-back-.4);
    }
    for(const z of [8.48]){
      const x=s*6.77;
      f.block(blue,x,1.26,z,1.21,2.56,1.05);
      f.box(navy,x,1.25,z+.52,1.04,2.31,.064);
      for(const y of [.71,1.84]){
        for(const [dz,r,c] of [[.55,.47,gold],[.59,.4,teal],[.64,.31,navy],[.7,.16,cream]]){
          f.rod(c,[x,y,z+dz],[x,y,z+dz+.062],r,r*.94,16);
        }
      }
    }
  }
  // Suspend the mirror ball over the far edge so it is visible from the lift.
  const lampY=5.73,lampZ=-1.35;
  f.rod(gold,[0,lampY+.53,lampZ],[0,1.58+width,lampZ],.06);
  f.finish();
  yield;
  // Inexpensive moving light pools and matching shafts share one spinning rig.
  const skew=node(stage),rays=new Figure(skew),spots=new Figure(skew);
  skew.matrixAutoUpdate=false;
  skew.matrix.elements[6]=lampZ/lampY;
  const rig=node(skew);
  for(let i=0;i<6;i++){
    const a=i*PI/3,at=radial(a,2.17,.045),c=disco[i];
    for(let j=0;j<14;j++){
      const edge=k=>[at[0]+.55*cos(k*PI/7),.045,at[2]+.55*sin(k*PI/7)];
      rays.tri(c,[0,lampY,0],edge(j),edge(j+1));
      spots.tri(c,at,edge(j),edge(j+1));
    }
  }
  for(const [fig,opacity] of [[rays,.085],[spots,.34]]){
    const m=fig.finish().children.at(-1);
    rig.add(m);
    m.material=localMaterial(new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity,
      blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));
    m.material.forceSinglePass=true;
  }
  const globe=node(stage,0,lampY,lampZ),mirrors=new Figure(globe);
  const mirror=(i,j)=>{
    const lat=(j/10-.5)*PI;
    return radial(i*PI/8,.99*cos(lat),.99*sin(lat));
  };
  for(let i=0;i<16;i++)for(let j=0;j<10;j++){
    const c=(i+j)%4===0?cream:disco[(j*7+5*i)%6];
    const a=mirror(i,j),b=mirror(i+.97,j),d=mirror(i,j+.96),e=mirror(i+.97,j+.96);
    mirrors.tri(c,a,b,e);mirrors.tri(c,a,d,e);
  }
  const emit=localMaterial(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  mirrors.finish().children.at(-1).material=emit;
  const arch=new Figure(stage);
  for(let i=0;i<6;i++){
    const z=lerp(back+1.12,front-.34,i/5);
    for(let j=0;j<22;j++){
      const p=i=>[width*cos(i*PI/22),1.51+width*sin(i*PI/22),z];
      arch.rod(j%2?gold:cream,p(j),p(j+1),.039,.039,5);
    }
  }
  arch.finish().children.at(-1).material=emit;
  yield;
  const tiles=new T.InstancedMesh(new T.BoxGeometry(.467,.012,.467),localMaterial(new T.MeshBasicMaterial()),121);
  tiles.instanceMatrix.setUsage(T.StaticDrawUsage);
  const m=new T.Matrix4(),patterns=[],tint=new T.Color();
  for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
    const r=Math.hypot(i,j);
    if(r<2.3||r>5.68)continue;
    tiles.setMatrixAt(patterns.length,m.makeTranslation(.5*i,.026,.5*j));
    patterns.push(Math.floor(r*1.6+2*Math.atan2(i,j)+8));
  }
  tiles.count=patterns.length;stage.add(tiles);
  let last=-1;
  const shadows=formation.map(([x,z])=>[x,z,.66,.94,.61,Math.atan2(-x,-z)]);
  for(const side of sides)for(const z of [8.48])shadows.push([side*6.77,z,1.13,.956,.51]);
  floorShade(stage,.036,shadows);
  const dancers=[];
  const guests=[['goose',1.04],['sheep',.921],['crane',.875],['pig',.91],['doe',.851],
    ['goose',1.09],['egret',.875],['pig',.9],['sheep',.93]];
  for(const [i,[x,z]] of formation.entries()){
    const pair=node(stage,x,0,z),[kind,size]=guests[i];
    pair.rotation.y=Math.atan2(-x,-z);
    const {body,head,neck}=performer(pair,kind,size,i%2);
    dancers.push(t=>{
      const beat=t*PI*2+i*.47,hop=Math.max(0,sin(2*beat));
      body.position.y=.022+(neck?.15:kind==='goose'?.202:.083)*hop;
      body.rotation.y=.215*cos(beat);
      head.rotation.set(.176*sin(2*beat),.26*cos(beat),.079*sin(beat));
      if(neck)neck.rotation.x=.21+.22*sin(beat);
    });
    yield;
  }
  return (t,x=Infinity,z=Infinity)=>{
    const act=show(t,x,z);
    const beat=Math.floor(t*(act===1?6:act===-1?3:4));
    if(beat!==last){
      last=beat;
      patterns.forEach((key,i)=>tiles.setColorAt(i,tint.setHex(disco[(key+Math.floor(beat/2)+6+act*2)%6])
        .multiplyScalar((beat+key)%4===0?.86:.31)));
      tiles.instanceColor.needsUpdate=true;
    }
    rig.rotation.y=t*(act?act*1.7:.74);globe.rotation.y=t*1.31;
    rig.scale.setScalar(act?1.31+.24*sin(t*6):1);
    dancers.forEach(dance=>dance(t));
  };
}

// Sixteen beats at 120 bpm. Footwork, a paw wave, a low spin and a
// freeze use the playable cat's own joints, including its coat and tail.
export function solo(t,root,yaw,bearing){
  const [x,z]=t.point(t.dance),from=root.position.clone();
  const startEye=new T.Vector3(),startAim=new T.Quaternion();
  let started=false,model;
  return {
    play(seconds,cat,camera,mark){
      if(!started){
        started=true;startEye.copy(camera.position);startAim.copy(camera.quaternion);
      }
      model=cat;
      const beat=Math.min(16,seconds*2),b=beat*PI;
      const mix=smoothstep(beat,0,1.35)*(1-smoothstep(beat,14.65,16));
      const step=smoothstep(beat,0,1.32);
      const wave=smoothstep(beat,3.5,4.4)*(1-smoothstep(beat,7.4,8.3));
      const spin=smoothstep(beat,8,11.8);
      const low=sin(spin*PI),freeze=smoothstep(beat,12,13.1)*(1-smoothstep(beat,14.65,16));
      const sway=mix*(.178*sin(b)*(1-low)+.17*freeze);
      const hop=(1-low)*mix*(.112*Math.max(0,sin(2*b))+.22*Math.max(0,1-abs(beat-11.92)*2));
      root.position.set(lerp(from.x,x,step)+cos(t.angle)*sway,t.upper,lerp(from.z,z,step)-sin(t.angle)*sway);
      root.rotation.y=PI-yaw+tau*spin+mix*(.35*cos(b)+.52*freeze);
      const {head,body,tail,legs}=cat;
      body.position.y=cat.height+hop-.21*low+.126*wave+.106*freeze-.054*mix*cos(2*b);
      body.rotation.set(-.58*wave-.29*freeze+.094*mix*sin(2*b),.17*mix*cos(b),-.16*mix*sin(b)-.22*freeze);
      head.rotation.set(.36*wave+.18*mix*cos(2*b),-.36*mix*sin(b),.24*freeze);
      tail.rotation.set(-.19-.78*low,.19*sin(b),.36+.43*mix*sin(b+.6));
      for(const {hip,front,sign} of legs){
        const s=front*sign,raise=front>0?wave*(.77+.23*s*sin(b))+freeze*(s>0?1:0):0;
        hip.rotation.set(-.97*raise+.34*mix*sign*sin(b)+.8*s*low,0,s*(.56*raise+.26*low));
        const anchor=body.position.y-.031+hip.position.x*body.rotation.z-hip.position.z*body.rotation.x;
        const length=T.MathUtils.clamp((anchor-hop-.14*mix*Math.max(0,sign*sin(b)))/.619,.38,1.22);
        hip.scale.y=lerp(length,.87,raise);
      }
      mark.position.y=.052;mark.visible=true;
      const a=bearing+tau*travelFraction(beat/16,.14,.16);
      const radius=(camera.aspect<.79?2.18:1.99)+.10*cos(b*.5);
      camera.position.set(x-sin(a)*radius,t.upper+1.22+.37*cos(b*.25),z+cos(a)*radius);
      camera.lookAt(x,t.upper+.61,z);
      camera.position.lerp(startEye,1-mix);camera.quaternion.slerp(startAim,1-mix);
      return beat===16;
    },
    reset(){
      if(model)for(const {hip} of model.legs)hip.rotation.set(0,0,0);
    }
  };
}
