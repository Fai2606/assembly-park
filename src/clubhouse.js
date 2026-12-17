import * as T from '../vendor/three.module.min.js';
import { checks,coin,ribbon,hose,floorShade } from './midway.js?v=32.10';
import { Figure,oval,sign } from './scenics.js?v=54';
import { localMaterial } from './rooms.js?v=38';
import { milliner } from './performers.js?v=54';
export { danceParty,danceRoom,onDancer } from './cabaret.js?v=54';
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
  const edge=(i,t)=>[x+(1-t)*r*sin(i*PI/15),y+t*2.66*r,z+(1-t)*r*cos(i*PI/15)-.32*r*t];
  for(let i=0;i<30;i++){
    f.tri(i%6<3?cream:color,edge(i,0),edge(i+1,0),tip);
    if(i%3===1){
      const a=edge(i+.5,.158);
      oval(f,gold,...a,.042*r,.042*r,.042*r,6,4);
    }
  }
  const rim=(c,a,b,w,d)=>f.rod(c,[x,y+a*r,z],[x,y+b*r,z],w*r,d*r,24);
  rim(navy,-.17,-.116,1.01,1.072);rim(color,-.116,.039,1.075,1.038);
  rim(gold,.039,.077,1.039,.98);rim(color,.077,.112,.98,.974);
  if(finished)oval(f,gold,...tip,.32*r,.32*r,.32*r,12,7);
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
  const lathe=(c,y,r,h,d=r)=>f.rod(c,[0,y,0],[0,y+h,0],r,d,40);
  lathe(navy,0,1.66,.095,1.7);lathe(gold,.095,1.7,.05);
  lathe(frame,.145,1.69,.264,1.58);lathe(enamel,.409,1.59,.12,1.68);
  lathe(teal,.529,1.68,.05,1.64);lathe(blue,.56,.247,3.85);
  for(const y of [1.68,3.16,3.71]){
    lathe(gold,y,.27,.047,.29);lathe(teal,y+.047,.29,.174,.37);
  }
  // Stitched gores curve into a scalloped pelmet with a rolled brass lip.
  const roof=(i,u)=>point(i,1.97*u,3.83+.99*(1-u)**1.64+.058*sin(i*PI)*u*(1-u));
  for(let i=0;i<16;i++){
    const tint=i%2?porcelain:red;
    for(let j=0;j<4;j++){
      const a=i+j/4,b=a+.25;
      for(let k=0;k<5;k++){
        const p=roof(a,k/5),q=roof(b,k/5),v=roof(a,(k+1)/5),w=roof(b,(k+1)/5);
        f.tri(tint,p,v,w);if(k)f.tri(tint,p,q,w);
        if(!j)f.rod(cream,p,v,.014);
      }
      const drop=n=>point(n,1.97,3.67-.21*sin((n-i)*PI));
      f.tri(tint,roof(a,1),drop(a),drop(b));f.tri(tint,drop(b),roof(a,1),roof(b,1));
      f.rod(gold,drop(a),drop(b),.021);
      f.rod(blue,roof(a,1),roof(b,1),.034);
    }
    oval(f,cream,...point(i+.5,1.99,3.68),.066);
    f.rod(teal,point(i,1.78,3.77),[0,4.1,0],.036);
    if(i%4===0){
      f.rod(teal,point(i,1.52,.49),point(i,1.52,3.95),.053);
      for(const y of [.58,.71,1.91,3.26,3.63,3.76])f.rod(gold,point(i,1.52,y),point(i,1.52,y+.064),.081);
    }
    for(const s of sides)oval(f,porcelain,...point(i+s*.24,1.645,.26),.044,.052,.044,7,4);
  }
  lathe(navy,3.705,1.68,.132,1.85);lathe(cream,3.69,1.652,.016);
  lathe(gold,4.67,.24,.29,.077);oval(f,gold,0,4.99,0,.113);
  f.finish();
  const rack=node(booth),trays=new Figure(rack);
  for(let k=0;k<2;k++){
    const y=.67+1.42*k;
    trays.rod(gold,[0,y-.108,0],[0,y-.075,0],1.385,1.385,36);
    trays.rod(teal,[0,y-.11,0],[0,y,0],1.36,1.4,24);
    trays.rod(porcelain,[0,y,0],[0,y+.05,0],1.4,1.4,24);
    for(let j=0;j<6;j++){
      const [x,,z]=point(j*16/6+k,1,0);
      trays.rod(gold,[x,y+.047,z],[x,y+.083,z],.401,.38,24);
      cone(trays,palette[(j+k)%3],y+.14,.35,true,x,z);
    }
  }
  trays.finish();
  rack.name='Hat carousel';
  return booth;
}

// The carriers pass over the display, then take the outer return rail.
// Keeping one closed curve avoids a discontinuity as a trolley starts its next lap.
function* aerialHats(room,s){
  const x=boothX*s,z=booths[s>0?0:1],end=hatRoom.line-2.86;
  const path=new T.CatmullRomCurve3([
    [6.96*s,6.46,end],[6.12*s,7.27,end+.7],
    [3.3*s,7.11,end+2.51],[-.8*s,s>0?6.41:8.53,-3.9],
    [-2.23*s,s>0?6.43:8.29,-1.41],[.76*s,s>0?6.59:8.41,.05],
    [4.53*s,7.25,.21],[7.14*s,6.89,z-.37],[x,7.52,z-2.56],
    [x+2.4*s,7.12,z],[x,6.18,z+2.48],[x-1.73*s,5.65,z+.51],
    [x-.72*s,5.62,z-.51],[x+1.34*s,5.59,z-1.32],
    [12.63*s,6.11,z-3.41],[12.4*s,6.45,-8.18],[10.3*s,6.31,-9.77],[8.34*s,6.22,-9.6]
  ].map(p=>new T.Vector3(...p)),true);
  const f=new Figure(room),points=path.getSpacedPoints(184);
  const c=s>0?red:teal;
  for(let i=1;i<points.length;i++){
    const p=points[i],q=points[i-1];
    const edge=(p,d)=>[p.x,p.y+.84+d,p.z];
    f.rod(i%7?c:porcelain,edge(q,0),edge(p,0),.102,.102,7);
    if(i%14===4&&!(p.y<6.65&&(Math.abs(p.x)<1||Math.abs(p.x)>11))){
      f.rod(frame,edge(p,.04),[p.x,hatRoom.height-.12,p.z],.036,.036,6);
      f.rod(gold,edge(p,-.13),edge(p,.14),.164,.164,8);
    }
  }
  f.rod(c,[s*6.96,5.51,end],[s*6.96,5.74,end],.385,.529,20);
  f.rod(cream,[s*6.96,5.74,end],[s*6.96,5.83,end],.589,.589,24);
  f.rod(navy,[s*6.96,5.83,end],[s*6.96,5.848,end],.474,.474,24);
  f.finish();
  yield;
  const cars=[],m=new T.Matrix4(),p=new T.Vector3();
  for(const color of palette){
    const hat=new Figure(new T.Group());
    cone(hat,color,0,.388,true);
    // This row is viewed from below. Bind the inside rim and curl the
    // chin cord under the brim, leaving it clear of the receiving hopper.
    hat.rod(cream,[0,-.066,0],[0,-.081,0],.361,.354,28);
    hat.rod(0x253758,[0,-.081,0],[0,-.086,0],.331,.327,28);
    const cord=i=>[.321*cos(i*PI/12),-.088-.132*sin(i*PI/12),.137*sin(i*PI/12)];
    for(let i=0;i<12;i++)hat.rod(gold,cord(i),cord(i+1),.009);
    for(const d of sides)oval(hat,gold,d*.324,-.088,0,.026);
    hat.rod(gold,[0,1.07,-.124],[0,1.234,-.124],.035);
    hat.rod(navy,[0,1.121,-.124],[0,1.258,.061],.062,.098);
    hat.rod(steel,[0,1.252,-.149],[0,1.252,.149],.092);
    for(const d of sides){
      hat.rod(navy,[0,1.252,.119*d],[0,1.252,.176*d],.142,.127,12);
      hat.rod(gold,[0,1.252,.176*d],[0,1.252,.197*d],.075,.071,10);
    }
    const mesh=hat.finish().children[0];
    const rack=new T.InstancedMesh(mesh.geometry,mesh.material,5);
    rack.name='Millinery carriers';rack.frustumCulled=false;rack.instanceMatrix.setUsage(T.DynamicDrawUsage);
    cars.push(rack);room.add(rack);
  }
  return phase=>{
    for(const [k,rack] of cars.entries()){
      for(let i=0;i<5;i++){
        path.getPointAt(((phase*.82+i*3+k+(s<0?1.5:0))%15)/15,p);
        rack.setMatrixAt(i,m.makeTranslation(p.x,p.y-.41,p.z));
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
  // A wall of made-to-order silk spools and the glazed counting gallery.
  for(const s of sides){
    const wall=node(room,14.48*s,0,-3.22);wall.rotation.y=-s*PI/2;
    const a=new Figure(wall);
    for(const k of [-2,-1,0,1]){
      const x=5.72*(k+.5);
      a.block(frame,x,2.66,0,4.82,4.13,.25,.14);
      a.block(navy,x,2.66,.139,4.54,3.86,.09,.2);
      for(let j=0;j<3;j++){
        const y=1.41+j*1.16;
        a.box(rail,x,y-.49,.34,4.6,.128,.77);
        a.box(cream,x,y-.49,.735,4.59,.043,.028);
        for(let u=-2;u<=2;u++){
          const v=x+u*.855,thread=[blue,teal,red,porcelain,gold,coral][(u+2+j+2*(k+2))%6];
          a.rod(thread,[v,y-.32,.39],[v,y+.31,.39],.283,.283,16);
          for(const n of sides){
            a.rod(cream,[v,y+n*.31,.39],[v,y+n*.387,.39],.322,.328,16);
            a.rod(thread,[v,y+n*.15,.39],[v,y+n*.18,.39],.296,.296,16);
          }
          // A strand winds across the bobbin and ends at the retaining pin.
          const strand=j=>[v+.285*sin(j*PI/8),y-.033+j*.033,.39+.285*cos(j*PI/8)];
          for(let j=-3;j<4;j++){
            a.rod(cream,strand(j),strand(j+1),.009,.009,5);
          }
          a.rod(gold,[v,y+.38,.39],[v,y+.441,.39],.089);
        }
      }
      a.box(frame,x,7.23,0,4.79,3.83,.2);
      a.box(rail,x,7.23,.116,4.51,3.57,.05);
      for(let j=-2;j<=2;j++)a.box(enamel,x+j*.856,7.23,.152,.056,3.58,.051);
      for(const y of [5.64,7.68,8.65])a.box(enamel,x,y,.156,4.54,.059,.062);
      a.box(teal,x,5.16,.277,4.74,.27,.57);
      for(let j=-5;j<=5;j++)a.rod(gold,[x+j*.421,5.24,.51],[x+j*.421,6.18,.51],.029);
      a.rod(cream,[x-2.21,6.18,.51],[x+2.21,6.18,.51],.056);
    }
    a.finish();
    yield;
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
  for(let i=0;i<32;i++){
    f.rod(gold,ring(i,6.96,9.69),ring(i+1,6.96,9.69),.039);
    oval(f,cream,...ring(i+.5,6.94,9.496),.064);
  }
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
  // Tread plates, a sign writer's panel and a brass inspection rail.
  f.block(frame,0,7.07,-8.35,12.78,2.25,.43);
  f.block(teal,0,7.07,-8.1,12.39,2,.17);
  sign(room,'T H E    M I L L I N E R Y    W O R K S',0,7.23,-7.999,10.82,1.22,0,'#164568','#fff4cf');
  for(let j=-11;j<=11;j++)oval(f,cream,j*.524,6.332,-7.995,.077);
  // The lintel hangs from a pair of ceiling stays and feeds three loom bays.
  for(const x of [-5.97,5.97]){
    f.rod(navy,[x,8.17,-8.3],[x,10.59,-8.3],.068);
    for(const y of [8.15,8.41,10.17])f.rod(gold,[x,y,-8.3],[x,y+.128,-8.3],.129);
    f.box(frame,x,3.16,-8.43,.42,5.85,.42);
  }
  f.block(steel,0,2.83,-8.49,11.61,5.62,.28);
  for(const y of [.36,4.89,5.63]){
    f.rod(navy,[-5.88,y,-8.19],[5.88,y,-8.19],.094);
    f.rod(gold,[-5.88,y-.09,-8.13],[5.88,y-.09,-8.13],.023);
  }
  for(const s of sides){
    const x=s*6.96;
    for(const d of sides){
      f.rod(teal,[x+d*.625,.514,beltZ+.983],[x+d*.625,2.65,beltZ+.983],.074);
      for(const y of [.64,2.489])f.rod(gold,[x+d*.625,y,beltZ+.983],[x+d*.625,y+.092,beltZ+.983],.091);
      f.rod(steel,[x+d*.877,3.11,beltZ],[x+d*.877,4.71,beltZ],.044);
      for(const y of [3.12,4.71])f.rod(steel,[x,y,beltZ],[x+d*.877,y,beltZ],.044);
    }
    for(const y of [3.675,4.14]){
      const rim=j=>[x+.895*sin(j*PI/16),y,beltZ+.895*cos(j*PI/16)];
      for(let j=0;j<32;j++)f.rod(gold,rim(j),rim(j+1),.024);
      for(const d of sides)oval(f,navy,x+.9*d,y,beltZ,.068);
    }
    for(let j=0;j<11;j++)oval(f,porcelain,x+(j-5)*.105,2.653,beltZ+1.022,.026);
  }
  for(let j=-5;j<=5;j++){
    const x=j*1.15;
    for(const dz of [-.54,.54]){
      f.rod(frame,[x,.065,beltZ+dz],[x,.777,beltZ+dz],.094);
      f.rod(gold,[x,.013,beltZ+dz],[x,.139,beltZ+dz],.146,.121);
    }
    f.rod(steel,[x,.687,beltZ+.85],[x,.687,beltZ+1.18],.055);
  }
  f.rod(gold,[-6.69,.674,beltZ+1.167],[6.69,.674,beltZ+1.167],.049);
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
    const c=j%2?teal:blue;
    f.block(c,x,.389,-1.707,1.055,.528,.062,.08);
    f.block(navy,x,.389,-1.664,.784,.318,.036,.07);
    for(let k=-1;k<=1;k++)f.box(rail,x,.389+k*.089,-1.633,.685,.032,.053);
    for(const s of sides)f.rod(gold,[x+s*.46,.39,-1.68],[x+s*.46,.39,-1.639],.037);
  }
  f.box(navy,0,.078,-1.689,15.03,.095,.093);
  for(let i=-12;i<=12;i++){
    const x=i*.549;
    f.rod(navy,[x,.86,-2.21],[x,.86,-2.053],.108);
    f.rod(steel,[x,.86,-2.053],[x,.86,-2.011],.079);
    f.rod(cream,[x,.86,-2.011],[x,.86,-1.993],.038);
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
      cap.rod(frame,[x,y+.06*dir,beltZ],[x,y+.19*dir,beltZ],.57,.39,16);
      cap.rod(porcelain,[x,y,beltZ],[x,y+.06*dir,beltZ],.585,.586,16);
    }
    cap.rod(navy,[x,4.86,beltZ],[x,4.93,beltZ],.51,.51,16);
    cap.rod(teal,[x,4.93,beltZ],[x,5.51,beltZ],.302,.385,20);
    cap.rod(red,[x,4.94,beltZ],[x,5.08,beltZ],.319,.337,16);
    cap.rod(red,[x,2.92,beltZ],[x,2.997,beltZ],.268,.268,12);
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
      [lerp(5.98*side,drop,.43),k===1?3.988:3.37,k===1?-2.49:-3.83],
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
    // Enamel reel cabinet, graduated brass bezel and the lower treadle slots.
    tools.block(frame,0,2.29,-3.91,3.09,4.36,.57,.13);
    tools.block(navy,0,2.34,-3.603,2.82,4.08,.085,.13);
    tools.box(teal,0,2.31,-3.542,2.62,3.95,.052);
    tools.rod(frame,[0,3.22,-3.56],[0,3.22,-3.49],1.084,1.046,40);
    tools.rod(gold,[0,3.22,-3.49],[0,3.22,-3.443],1.043,1.022,40);
    tools.rod(navy,[0,3.22,-3.443],[0,3.22,-3.422],.967,.972,40);
    for(let i=0;i<32;i++){
      const at=r=>[r*sin(i*PI/16),3.22+r*cos(i*PI/16),-3.407];
      tools.rod(cream,at(.89),at(i%4?.932:.977),.013);
    }
    for(const h of [.23,.41,2.06,4.386])tools.box(cream,0,h,-3.47,2.96,.045,.068);
    for(const d of sides){
      tools.rod(rail,[d*1.423,.174,-3.457],[d*1.423,4.38,-3.457],.065);
      for(const h of [.384,1.996,4.12])tools.rod(gold,[d*1.423,h,-3.457],[d*1.423,h+.113,-3.457],.087);
      for(let i=0;i<7;i++)tools.box(navy,d*.672,.642+i*.174,-3.48,1.081,.091,.093);
      for(const h of [2.38,4.025])oval(tools,porcelain,d*1.143,h,-3.484,.066);
    }
    tools.block(frame,0,4.62,-3.84,2.82,.503,.38,.1);
    sign(station,['01    •    SCARLET','02    •    COBALT','03    •    CLOVER'][k],0,4.626,-3.635,2.64,.395,0,'#152f52','#fff5d9');
    const wheel=node(station,0,3.22,-3.37),spokes=new Figure(wheel);
    wheels.push(wheel);
    for(let j=0;j<16;j++){
      const p=(n,r)=>[r*cos(n*PI/8),r*sin(n*PI/8),.024];
      spokes.tri(j%2?porcelain:color,[0,0,.024],p(j,.81),p(j+1,.81));
      spokes.rod(enamel,p(j,.8),p(j+1,.8),.052,.052,6);
    }
    spokes.rod(gold,[0,0,.025],[0,0,.122],.218,.156,12);
    spokes.rod(navy,[0,0,.122],[0,0,.162],.128,.128,16);
    spokes.rod(porcelain,[0,0,.162],[0,0,.194],.072,.062,12);
    for(let j=0;j<8;j++)oval(spokes,gold,.645*sin(j*PI/4),.645*cos(j*PI/4),.035,.038);
    spokes.finish();

    // Scalloped enamel task shades, with a porcelain insulator and cord grip.
    for(let j=0;j<24;j++){
      const p=(k,y,r)=>[r*sin(k*PI/12),y,r*cos(k*PI/12)];
      tools.rod(gold,p(j,4.738,.789),p(j+1,4.738,.789),.025);
      if(j%3===0)tools.rod(porcelain,p(j,4.738,.789),p(j,5.16,.176),.016);
    }
    oval(tools,cream,0,4.689,0,.278,.169,.278);
    for(const h of [5.14,5.23,5.32])tools.rod(porcelain,[0,h,0],[0,h+.075,0],.124);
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

// Sixteen beats at 120 bpm. Footwork, a paw wave, a low spin and a
// freeze use the playable cat's own joints, including its coat and tail.
export function solo(t,root,yaw,bearing){
  const [x,z]=t.point(t.dance,t.danceSide),from=root.position.clone();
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
      const px=lerp(from.x,x,step)+cos(t.angle)*sway,pz=lerp(from.z,z,step)-sin(t.angle)*sway;
      root.position.set(px,t.floor(px,pz,t.upper),pz);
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
      const radius=(camera.aspect<.79?2.54:2.38)+.13*cos(b*.5)+1.48*low;
      camera.position.set(x-sin(a)*radius,t.upper+1.22+.37*cos(b*.25)+.98*low,z+cos(a)*radius);
      camera.lookAt(x,t.upper+.61,z);
      camera.position.lerp(startEye,1-mix);camera.quaternion.slerp(startAim,1-mix);
      return beat===16;
    },
    reset(){
      if(model)for(const {hip} of model.legs)hip.rotation.set(0,0,0);
    }
  };
}
