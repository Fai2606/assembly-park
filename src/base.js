import {footprint,planetWorks,deck} from './planet-works.js?v=43.6';
import {visitGroup} from './rooms.js?v=38';
import { crewMember } from './crew.js?v=42.5';
import * as T from '../vendor/three.module.min.js';
import { Figure,oval,hose,sign } from './scenics.js?v=42.5';

const {PI,sin,cos}=Math;
const deep=0x14293d,slate=0x244657,teal=0x30706e,frost=0xd8e8db,pearl=0xfff4d4,
  honey=0xffbb49,aqua=0x61efdc,signal=0xef653e;
const soft=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x0b1b21,emissiveIntensity:.45});
soft.defines={KEEP_GOLD:1};soft.userData.afterDark=.66;
const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
function part(parent,x=0,y=0,z=0){
  const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
}
function bake(f,material=soft,solid=false){
  const m=f.finish().children.at(-1);
  m.material=material;m.userData.airborne=!solid;
}
function hoop(f,c,r,y,d=.03){
  const pt=i=>[r*sin(i*PI/24),y,r*cos(i*PI/24)];
  for(let i=0;i<48;i++)f.rod(c,pt(i),pt(i+1),d,d,5);
}
function pilot(room,s,lab=false){
  const g=part(room,s*3.54,.077,s<0?1.74:.82);
  g.rotation.y=-s*.53;
  return crewMember(g,lab?'Scientist':s<0?'Navigator':'Engineer');
}

const poppy=0xc33635,ruby=0x79283c,brass=0xca8651,cream=0xffefcf,ink=0x112639;
function airlock(parent){
  const portal=part(parent),f=new Figure(portal),l=new Figure(portal),leaves=[];
  portal.name='Planet Works • airlock';
  portal.userData.movingDoor=true;
  for(const s of [-1,1]){
    const leaf=part(portal),m=new Figure(leaf);
    leaf.position.z=20.97;leaves.push({leaf,s});
    m.box(deep,s*1.043,2.17,0,2.096,4.36,.195);
    for(const side of [-1,1]){
      m.block(teal,s*1.035,2.18,side*.099,1.91,4.15,.098,.07);
      for(let j=0;j<6;j++)m.box(0x25585b,s*(.27+j*.302),2.18,side*.156,.11,3.84,.023);
      m.box(brass,s*.049,2.18,side*.144,.089,4.28,.072);
      for(const y of [.25,4.07])m.box(brass,s*1.03,y,side*.158,1.92,.088,.08);
      // The sun disc is split at its meridian, so nothing protrudes through a moving leaf.
      const at=(a,r,h)=>[s*r*cos(a),2.21+r*sin(a),side*h];
      for(let i=0;i<24;i++){
        const a=(i-12)*PI/24,b=a+PI/24;
        m.tri(poppy,[0,2.21,side*.208],at(a,.68,.21),at(b,.68,.21));
        m.rod(cream,at(a,.729,.218),at(b,.729,.218),.04);
        if(i%2)m.rod(brass,at(a,.86,.21),at(a,1.65,.21),.061,.12,6);
      }
      m.rod(brass,[s*.214,2.21,.219*side],[s*.214,2.21,.302*side],.141,.12,12);
    }
    bake(m);
    f.box(teal,s*2.029,2.14,16.19,.072,4.29,9.21);
    f.box(ruby,s*1.98,.54,16.19,.139,1.04,9.21);
    for(const y of [.19,1.06,3.41])f.box(brass,s*1.93,y,16.19,.157,.088,9.21);
    for(let i=0;i<5;i++){
      const z=11.79+i*2.18;
      f.box(cream,s*1.912,1.41,z,.212,2.78,.174);
      f.rod(cream,[s*1.91,2.78,z],[s*1.09,4.08,z],.136);
      f.box(cream,s*.55,4.08,z,1.12,.19,.161);
      l.box(0xffdb98,s*1.787,1.91,z,.075,.923,.115);
      if(i===4)continue;
      for(let j=0;j<3;j++){
        const x=s*(1.41+j*.173),y=4.14-j*.26;
        f.rod(j===0?poppy:brass,[x,y,z],[x,y,z+2.18],.076);
        f.rod(deep,[x,y,z-.06],[x,y,z+.06],.099);
        if(i===3)f.rod(deep,[x,y,z+2.12],[x,y,z+2.24],.099);
      }
    }
  }
  f.box(ink,0,4.269,16.19,4.04,.11,9.21);
  f.box(0x305557,0,.056,16.19,4.12,.038,9.48);
  for(let i=0;i<11;i++){
    const z=12.2+i*.81;
    for(let j=-2;j<=2;j++)f.box((i+j)%2?cream:deep,j*.737,.091,z,.731,.028,.797);
    l.box(i%2?0xffbd74:pearl,0,4.179,z,1.06,.072,.186);
  }
  bake(f);bake(l,lit);
  let aperture=0;
  parent.userData.lift.gate={blocks(x,z,r){
    const d=Math.abs(x-parent.position.x);
    return d<2.23&&Math.abs(z-parent.position.z-20.97)<r+.29&&d+r>aperture*2.15;
  }};
  return (guest,dt)=>{
    const open=guest&&guest.y<parent.position.y+4.39&&Math.abs(guest.x-parent.position.x)<3.43&&Math.abs(guest.z-parent.position.z-20.97)<5.32;
    aperture=dt?T.MathUtils.clamp(aperture+dt*(open?2.95:-1.72),0,1):Number(!!open);
    for(const {leaf,s} of leaves)leaf.position.x=2.15*s*aperture;
  };
}

// The lift replaces the aft console. Its well is open all the way through
// the ceiling, with the same sill at both landings.
function laboratory(room,parent){
  const front=-4.56,z=-6.65;
  const walls=new Figure(room),trim=new Figure(room);
  for(const s of [-1,1]){
    walls.box(deep,s*5.625,deck-.22,-6.905,7.25,.44,4.69);
    walls.box(slate,s*2.1,(deck+6.44)/2,-6.95,.2,deck+6.44,4.78);
    for(const v of [-8.91,-4.66]){
      walls.box(frost,s*1.91,(deck+6.44)/2,v,.15,deck+6.44,.19);
      trim.box(aqua,s*1.91,(deck+6.44)/2,v+.106,.076,deck+6.44,.036);
    }
    for(let i=0;i<20;i++)trim.box(i%5?aqua:honey,s*1.985,.4+i*.87,-6.61,.05,.069,2.92);
  }
  walls.box(deep,0,deck-.22,2.345,18.5,.44,13.81);
  walls.box(deep,0,(deck+6.46)/2,-9.27,4.4,deck+6.46,.17);
  for(const [y,sign] of [[.09,1],[deck,-1]]){
    for(const s of [-1,1])for(let i=0;i<2;i++){
      const h=y+2.68+.54*i;
      trim.rod(i?honey:aqua,[s*.62,h,-9.154],[0,h+.35*sign,-9.154],.074);
      trim.rod(aqua,[s*.52,y+.023,front+.91+i*.43],[0,y+.023,front+.59+i*.43],.04);
    }
  }
  const platform=part(room,0,.09,z);
  platform.name='Observatory lift';
  const plate=new Figure(platform),inlay=new Figure(platform);
  plate.box(teal,0,-.14,0,3.96,.28,4.14);
  plate.rod(slate,[0,0,0],[0,.012,0],1.738,1.738,32);
  hoop(inlay,aqua,1.665,.012,.036);hoop(inlay,honey,1.47,.012,.019);
  for(let i=0;i<12;i++){
    const a=i*PI/6;
    inlay.rod(pearl,[1.16*sin(a),.016,1.16*cos(a)],[1.31*sin(a),.016,1.31*cos(a)],.033);
  }
  bake(plate);bake(inlay,lit);
  parent.userData.lift={
    x:parent.position.x,z:parent.position.z+z,centerZ:parent.position.z,
    lower:parent.position.y+.09,upper:parent.position.y+deck,
    setHeight(y){platform.position.y=y-parent.position.y;},
    contains(x,z){return Math.abs(x-parent.position.x)<2&&z>parent.position.z-9.19&&z<parent.position.z+front;}
  };
  // Cream ribs converge over a bank of numbered pressure vessels.
  const lab=part(room,0,deck,0);
  lab.name='Specimen baths';
  walls.box(deep,0,deck+6.59,0,18.5,.36,18.5);
  const cage=new Figure(lab),line=new Figure(lab);
  for(let i=0;i<4;i++){
    const a=i*PI/2,x=sin(a),v=cos(a),across=i%2===1;
    const panel=(f,c,u,y,r,w,h,d)=>f.box(c,x*r+v*u,y,v*r-x*u,across?d:w,h,across?w:d);
    const at=(u,y,r)=>[x*r+v*u,y,v*r-x*u];
    for(const s of [-1,1]){
      const width=i===2?7.22:9.25,u=s*(9.25-width/2);
      panel(walls,0x3d807d,u,deck+3.25,9.14,width,6.5,.22);
      panel(cage,ruby,u,.83,8.84,width,1.66,.41);
      panel(cage,poppy,u,5.81,8.79,width,1.19,.5);
      for(const h of [.28,1.39,5.21,6.11])panel(cage,brass,u,h,8.485,width,.069,.19);
      for(const d of [2.42,5.48,8.54]){
        const k=s*d;
        panel(cage,cream,k,2.66,8.58,.263,5.32,.45);
        cage.rod(cream,at(k,5.23,8.58),at(k,6.34,7.53),.193);
        panel(cage,cream,k,6.31,3.74,.263,.172,7.55);
        panel(line,pearl,k,6.19,4.86,.156,.037,4.87);
        if(d===8.54)continue;
        const z=s*(d+1.53);
        panel(cage,ink,z,3.39,8.91,2.73,3.34,.26);
        for(let j=-2;j<=2;j++){
          const w=z+j*.492;
          cage.rod(j%2?brass:0x54a397,at(w,1.83,8.63),at(w,4.93,8.63),.121);
          for(const h of [2.15,4.56])cage.rod(cream,at(w,h,8.63),at(w,h+.147,8.63),.168);
          panel(line,(i+j)%2?aqua:honey,w,3.37,8.493,.086,.53+.97*cos(j*.68),.067);
        }
      }
    }
    if(i===2)continue;
    panel(cage,ink,0,3.47,8.83,4.34,3.35,.31);
    for(const s of [-1,1])for(let j=0;j<8;j++){
      const color=j<4?aqua:j<6?honey:signal;
      panel(line,color,s*.94,2.38+j*.303,8.634,.68+.615*cos(j*.97+i),.125,.123);
    }
  }
  for(let i=0;i<20;i++){
    const a=i*PI/10,b=a+PI/10;
    cage.tri(i%2?cream:0xba3845,[0,5.87,0],[4.23*sin(a),6.17,4.23*cos(a)],[4.23*sin(b),6.17,4.23*cos(b)]);
  }
  hoop(cage,brass,4.23,6.14,.109);
  hoop(line,pearl,4.23,6.01,.052);
  sign(lab,'SPECIMEN   BATHS',0,5.73,8.49,4.43,.76,PI,'#782436');
  for(let j=-9;j<9;j++)for(let k=-9;k<9;k++){
    if(k< -4&&j>=-2&&j<2)continue;
    const tint=(j+k)%2?0x29505b:0x38616b;
    cage.box(tint,j+.5,.004,k+.5,.988,.012,.988);
  }
  bake(cage);bake(line,lit);
  bake(walls,soft,true);bake(trim,lit);
  // Different suspended marine organisms in three transparent culture tanks.
  const cases=new Figure(lab),bulbs=new Figure(lab),life=[];
  const glass=new T.MeshPhongMaterial({color:0x79e9ee,opacity:.16,transparent:true,depthWrite:false,shininess:82});
  for(const [k,x,z,r,h,tint] of [[0,0,3.6,1.95,4.78,0x76ffe1],[1,-5.72,.83,1.17,3.52,0xff8fa9],[2,5.72,.83,1.17,3.52,0xffec78]]){
    for(const y of [0,h+.64]){
      cases.rod(poppy,[x,y,z],[x,y+.58,z],r+.33,r+.19,28);
      cases.rod(frost,[x,y+.39,z],[x,y+.51,z],r+.25,r+.24,28);
      bulbs.rod(tint,[x,y+.2,z],[x,y+.27,z],r+.3,r+.29,28);
    }
    for(let j=0;j<14;j++){
      const a=j*PI/7,u=x+(r+.274)*sin(a),v=z+(r+.274)*cos(a);
      cases.rod(brass,[u,.094,v],[u,.369,v],.044);
      bulbs.rod(pearl,[u,h+.677,v],[u,h+.786,v],.049);
    }
    for(const s of [-1,1]){
      const u=x+s*(r+.566);
      hose(cases,[brass],.107,[[u,.23,z],[u,h+.45,z],[u-.14*s,h+.83,z],[x+s*r*.71,h+.86,z]],14);
      for(const y of [.78,h+.12])cases.rod(cream,[u,y,z],[u,y+.17,z],.165);
    }
    sign(lab,'BATH   0'+(k+1),x,.293,z-r-.356,1.17,.33,PI,'#752738');
    const float=part(lab,x,0,z),air=new Figure(float);
    for(let j=0;j<17;j++){
      const a=j*2.39,d=r*(.65+.17*sin(j*1.7));
      oval(air,pearl,sin(a)*d,.95+(h-.68)*j/17,cos(a)*d,.039,.052,.042,6,3);
    }
    bake(air,lit);
    life.push(t=>{float.position.y=.217*sin(t+k);float.rotation.y=-.32*t;});
    const tank=new T.Mesh(new T.CylinderGeometry(r,r,h+.06,28,1,true),glass);
    tank.position.set(x,.61+h/2,z);lab.add(tank);
    // The low plinth and frame are solid. Glass also stops the camera.
    tank.userData.solidGlass=true;
    for(const s of [-1,1])cases.rod(teal,[x+s*r,.56,z],[x+s*r,h+.66,z],.092);
    const specimen=part(lab,x,0,z),jelly=new Figure(specimen);
    specimen.scale.setScalar(r*.56);
    let bottom=-.062;
    for(const [y,v,b,c] of [[.04,.98,1,tint],[.17,1,.93,pearl],[.25,.93,.83,tint],[.57,.83,.59,tint],[.79,.59,.26,tint],[.88,.26,.02,pearl]]){
      jelly.rod(c,[0,bottom,0],[0,y,0],v,b,18);
      bottom=y;
    }
    for(let j=0;j<10;j++){
      const a=j*PI/5;
      let from=[.8*sin(a),0,.8*cos(a)];
      for(let i=1;i<=6;i++){
        const d=.79-.056*i+.13*sin(i*1.46+a),to=[d*sin(a),-i*(.206+.067*sin(a*3)),d*cos(a)];
        jelly.rod(j%2?tint:pearl,from,to,.066-i*.006,.06-i*.006,6);from=to;
      }
    }
    bake(jelly,lit);
    life.push(t=>{
      specimen.position.y=h*.59+.29*sin(t*1.27+k*2);
      specimen.rotation.y=t*(k===1?-.38:.26);
      specimen.scale.y=r*(.56+.047*sin(t*2.54+k*4));
    });
  }
  bake(cases,soft,true);bake(bulbs,lit);
  const scientist=pilot(lab,-1,true);
  return (t,x,z,y)=>{lab.visible=y>deck-3.76;if(!lab.visible)return;for(const drift of life)drift(t);scientist(t,x,z);};
}

export function flightDeck(parent,dynamic,animations){
  const room=part(parent);room.name='Planet Works';dynamic.add(room);
  footprint(room);
  const lab=laboratory(room,parent),gate=airlock(parent);
  const factory=visitGroup(room,'Planet assembly floor',planetWorks,0);
  animations.push((t,dt,visitor,distance,passenger,cat,guest=cat)=>{
    const x=visitor.x-parent.position.x,z=visitor.z-parent.position.z,y=visitor.y-parent.position.y;
    gate(guest,dt);
    room.visible=Math.abs(x)<22&&Math.abs(z)<36&&y<deck+8;
    if(!room.visible){factory.release();return;}
    lab(t,x,z,y);
    if(y>deck+1||Math.abs(x)>17||Math.abs(z)>30)return;
    const run=factory.prepare(Math.abs(z)<17);
    if(run)run(t,x,z);
  });
}
