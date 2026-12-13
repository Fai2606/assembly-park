import * as T from '../vendor/three.module.min.js';
import { Figure } from './menagerie.js?v=31.4';

const {PI,sin,cos}=Math;
const deep=0x14293d,slate=0x244657,teal=0x30706e,frost=0xd8e8db,pearl=0xfff4d4,
  honey=0xffbb49,aqua=0x61efdc,signal=0xef653e;
const soft=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x0b1b21,emissiveIntensity:.45});
soft.userData.afterDark=.66;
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
function pilot(room,s){
  const chief=s<0,skin=chief?0x9acfb2:0x86cbbc,accent=chief?signal:0x34888b;
  const g=part(room,s*3.54,.077,chief?1.74:.82);
  g.name=chief?'Navigator':'Engineer';
  g.rotation.y=-s*.53;
  const f=new Figure(g),badge=new Figure(g);
  // Pressurised flight suit, ribbed boots, oxygen pack and wrist seals.
  for(const k of [-1,1]){
    const x=k*.197;
    f.form(deep,x,0,0,[[0,.334,.54,.067],[.13,.34,.54,.067],[.23,.289,.32],[.71,.231,.24]],.4);
    f.form(frost,x,0,0,[[.25,.28,.32],[.34,.306,.35,0,0,accent],[.49,.259,.3],[.63,.29,.318],[1.07,.331,.4,0,-x*.29]],.45);
    f.rod(deep,[k*.19,.86,-.36],[k*.19,1.69,-.36],.172,.195);
    f.rod(accent,[k*.19,1.52,-.36],[k*.19,1.62,-.36],.201);
  }
  f.form(frost,0,0,0,[[.86,.61,.46],[.99,.691,.49],[1.11,.65,.479,0,0,deep],
    [1.23,.597,.442],[1.68,.852,.55],[1.82,.78,.47,0,0,accent],[1.89,.45,.39]],.36);
  f.rod(skin,[0,1.72,0],[0,2.18,0],.173,.14);
  f.rod(deep,[0,1.824,0],[0,1.94,0],.309,.32,12);
  f.block(deep,0,1.471,.251,.5,.31,.123,.24);
  for(let i=0;i<3;i++)badge.box(i===1?honey:aqua,(i-1)*.13,1.52,.32,.088,.046,.02);
  badge.box(pearl,0,1.41,.32,.364,.055,.019);
  // Narrow chin, swept temples and almond eyes recessed into the brow.
  const neck=part(g,0,2,0),face=new Figure(neck);
  face.form(skin,0,0,0,[[0,.245,.268,.118],[.084,.447,.43,.102],[.315,.928,.738,.061],
    [.59,1.191,.91,-.016],[.863,1.181,.944,-.06],[1.064,.866,.72,-.09],[1.161,.474,.473,-.096],[1.19,.148,.16,-.076]],.53);
  face.rod(0x326466,[-.079,.169,.381],[.079,.169,.381],.013);
  const eyes=[];
  let forearm;
  for(const k of [-1,1]){
    const eye=part(neck,.267*k,.461,.394);
    eye.rotation.set(0,k*.446,k*.47,'YXZ');eyes.push(eye);
    const lens=new Figure(eye);
    lens.form(0x112239,0,0,0,[[-.133,.086,.09],[-.084,.303,.135],[0,.428,.174],[.098,.33,.139],[.154,.115,.075]],.56);
    lens.rod(0x3c6270,[-.099,.066,.083],[.083,.092,.078],.021,.01);
    bake(lens);
    face.rod(deep,[k*.48,.568,0],[k*.616,.568,0],.197,.172,12);
    face.rod(accent,[k*.601,.568,0],[k*.666,.568,0],.152,.135,12);
    face.rod(pearl,[k*.663,.568,0],[k*.685,.568,0],.079,.079);
    if(k===s){
      face.rod(deep,[k*.63,.647,0],[k*.75,1.06,-.187],.027);
      face.rod(honey,[k*.75,1.049,-.187],[k*.75,1.125,-.187],.059,.052);
    }
    const active=chief?k===s:k!==s;
    const elbow=part(g,k*.586,active?1.478:1.271,active?.218:.09);
    f.rod(accent,[k*.339,1.68,0],[elbow.position.x,elbow.position.y,elbow.position.z],.157,.127,9);
    const arm=new Figure(elbow);
    elbow.rotation.set(active?(chief?.41:1.52):2.71,0,k*(active?(chief?-.5:.39):-.042),'ZXY');
    if(active)forearm=elbow;
    arm.rod(deep,[0,-.07,0],[0,.09,0],.13);
    arm.rod(frost,[0,.065,0],[0,.395,0],.128,.103);
    arm.rod(accent,[0,.351,0],[0,.447,0],.124);
    arm.block(skin,0,.516,0,.193,.212,.104,.31);
    for(let j=-1;j<=1;j++)arm.rod(skin,[j*.072,.55,0],[j*.126,.785-.039*Math.abs(j),.04],.044,.029);
    bake(arm);
  }
  if(!chief){
    f.block(deep,0,1.25,.58,1.22,.185,.666);
    f.rod(slate,[0,0,.58],[0,1.22,.58],.138);
    for(let i=-2;i<=2;i++)badge.box(i%2?honey:aqua,i*.2,1.35,.61,.123,.02,.187);
  }
  bake(f,soft,true);bake(badge,lit);bake(face);
  return (t,x,z)=>{
    const dx=x-g.position.x,dz=z-g.position.z,d=Math.hypot(dx,dz);
    const near=1-T.MathUtils.smoothstep(d,4,10);
    neck.rotation.y=near*.79*sin(Math.atan2(dx,dz)-g.rotation.y)+.074*sin(t*1.62+s);
    neck.rotation.x=(chief?.04:.29)+.205*near+.054*sin(t*2.2);
    forearm.rotation.z=chief?.33+near*.47*sin(t*5.2):-.68+.206*sin(t*2.45);
    if(!chief)forearm.rotation.x=1.57+.132*cos(4*t);
    for(const eye of eyes)eye.scale.y=1-.96*Math.pow(Math.max(0,cos(t*1.43+s)),145);
  };
}

function instruments(room,i){
  const angle=i*PI/4;
  const bay=part(room,8.6*sin(angle),0,8.6*cos(angle));bay.rotation.y=angle;
  const f=new Figure(bay),led=new Figure(bay);
  f.box(slate,0,3.5,0,7.24,7,.39);
  f.block(deep,0,3.878,-.261,6.16,3.47,.26,.46);
  f.form(deep,0,0,-.84,[[0,6.32,1.26],[.35,6.21,1.15],[1.22,5.96,1.14],[1.31,6.32,1.97,-.16,0,teal],
    [1.46,6.31,1.92,-.16,0,frost],[2,5.89,.67,.31,0,slate]],.1);
  for(const s of [-1,1]){
    f.form(teal,s*3.338,0,-.3,[[0,.486,.8],[4.92,.47,.68],[6.98,.51,2.43,-.92]],.23);
    led.box(aqua,s*3.336,2.91,-.66,.086,3.24,.076);
    for(let j=0;j<5;j++)f.box(slate,1.74*s,.434+j*.146,-1.47,1.46,.071,.09);
  }
  f.box(deep,0,6.27,-.24,5.66,.86,.46);
  led.box(i%3===0?honey:pearl,0,6.25,-.492,4.14,.154,.11);
  for(let j=0;j<14;j++){
    const x=(j-6.5)*.38;
    led.box(j%4?aqua:honey,x,1.438,-1.966,.196,.061,.052);
    for(let k=0;k<3;k++)led.box((j+k+i)%7===1?honey:k===1?teal:0x76bfd8,x,1.61+.125*k,-1.636+.29*k,.192,.062,.14);
  }
  // Radars alternate with constellation maps and orbit plots.
  const draw=(x,y,u,v,c=aqua,r=.019)=>led.rod(c,[x,y,-.42],[u,v,-.42],r,r,5);
  const orbit=(r,h,c)=>{
    for(let j=0;j<40;j++){
      const a=j*PI/20,b=a+PI/20;
      draw(r*sin(a),3.86+h*cos(a),r*sin(b),3.86+h*cos(b),c);
    }
  };
  if(i%2===0){
    for(const r of [.39,.8,1.23])orbit(r*(i===4?1.87:1),r,0x448d95);
    draw(-2.49,3.86,2.49,3.86,0x428087);
    draw(0,2.48,0,5.24,0x428087);
    draw(0,3.86,1.04,4.48,aqua,.037);
    for(let j=0;j<16;j++){
      const a=j*2.4+i,r=.39*(1+j%3);
      const x=r*(i===4?1.87:1)*sin(a),y=3.86+r*cos(a);
      led.rod(j%4?aqua:honey,[x,y,-.422],[x,y,-.476],j%4?.046:.096);
    }
  }else{
    for(let j=0;j<40;j++){
      const x=2.577*sin(j*7.2),y=3.85+1.287*sin(j*5.61+i);
      led.rod(0x88bbbf,[x,y,-.402],[x,y,-.429],.02);
    }
    let y=3.76;
    for(let j=0;j<8;j++){
      const x=-2.24+.64*j,h=3.77+.29*cos(j*4.8)+.79*sin(j*1.36+i);
      if(j)draw(x-.64,y,x,h,0x6bcdca);
      led.rod(j%3?pearl:honey,[x,h,-.42],[x,h,-.53],j%3?.064:.109);
      y=h;
    }
  }
  bake(f,soft,true);bake(led,lit);
}

// The lift replaces the aft console. Its well is open all the way through
// the ceiling, with the same sill at both landings.
function laboratory(room,parent){
  const deck=7.42,front=-4.56,z=-6.65;
  const walls=new Figure(room),trim=new Figure(room);
  for(const s of [-1,1]){
    walls.box(deep,s*5.625,deck-.22,-6.905,7.25,.44,4.69);
    walls.box(slate,s*2.1,6.93,-6.95,.2,13.86,4.78);
    for(const v of [-8.91,-4.66]){
      walls.box(frost,s*1.91,6.93,v,.15,13.86,.19);
      trim.box(aqua,s*1.91,6.93,v+.106,.076,13.86,.036);
    }
    for(let i=0;i<15;i++)trim.box(i%5?aqua:honey,s*1.985,.4+i*.884,-6.61,.05,.069,2.92);
  }
  walls.box(deep,0,deck-.22,2.345,18.5,.44,13.81);
  walls.box(deep,0,6.94,-9.27,4.4,13.88,.17);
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
  // A wraparound star field and illuminated ribs frame the specimen gallery.
  const lab=part(room,0,deck,0);
  lab.name='Xenobiology lab';
  walls.box(deep,0,14.01,0,18.5,.36,18.5);
  for(let i=0;i<4;i++){
    const a=i*PI/2,x=sin(a),v=cos(a);
    const across=i%2===1;
    const panel=(f,c,u,y,r,w,h,d)=>f.box(c,x*r+v*u,deck+y,v*r-x*u,across?d:w,h,across?w:d);
    for(const s of [-1,1]){
      const width=i===2?7.22:9.25;
      panel(walls,deep,s*(9.25-width/2),3.25,9.14,width,6.5,.22);
      for(const h of [.32,5.9]){
        panel(walls,teal,s*(9.25-width/2),h,8.87,width,.67,.39);
        panel(trim,aqua,s*(9.25-width/2),h,8.662,width,.08,.046);
      }
      for(const u of [2.43,5.49,8.55])panel(walls,slate,s*u,3.12,8.91,.14,5.23,.3);
    }
    for(let j=0;j<88;j++){
      const u=8.9*sin(j*7.133+a),y=3.12+2.27*cos(j*2.237+a);
      if(i===2&&Math.abs(u)<2.24)continue;
      const r=j%7?.043:.095;
      panel(trim,j%4?0x9bdded:pearl,u,y,8.99,r,r,.034);
    }
    for(const s of [-1,1])panel(trim,aqua,3.14*s,6.34,2.73,.15,.052,4.98);
  }
  bake(walls,soft,true);bake(trim,lit);
  // Different suspended marine organisms in three transparent culture tanks.
  const cases=new Figure(lab),bulbs=new Figure(lab),life=[];
  const glass=new T.MeshPhongMaterial({color:0x79e9ee,opacity:.16,transparent:true,depthWrite:false,shininess:82});
  for(const [k,x,z,r,h,tint] of [[0,0,3.6,1.95,4.78,0x76ffe1],[1,-5.72,.83,1.17,3.52,0xff8fa9],[2,5.72,.83,1.17,3.52,0xffec78]]){
    for(const y of [0,h+.64]){
      cases.rod(slate,[x,y,z],[x,y+.58,z],r+.33,r+.19,28);
      cases.rod(frost,[x,y+.39,z],[x,y+.51,z],r+.25,r+.24,28);
      bulbs.rod(tint,[x,y+.2,z],[x,y+.27,z],r+.3,r+.29,28);
    }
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
  const scientist=pilot(lab,-1);
  return (t,x,z)=>{for(const drift of life)drift(t);scientist(t,x,z);};
}

export function flightDeck(parent,dynamic,animations){
  const room=part(parent);room.name='Orbital observatory';dynamic.add(room);
  for(let i=1;i<8;i++)if(i!==4)instruments(room,i);
  const lab=laboratory(room,parent);
  const base=new Figure(room),lights=new Figure(room);
  for(let j=0;j<8;j++){
    if(j===4)continue;
    const a=j*PI/4;
    base.rod(slate,[2.41*sin(a),6.81,2.41*cos(a)],[8.42*sin(a),6.81,8.42*cos(a)],.21);
  }
  for(const [y,h,r,u,c] of [[.063,.26,2.42,2.31,deep],[.31,.246,2.31,1.61,teal],
    [.52,.714,1.61,1.37,slate],[1.21,.254,1.39,2.17,frost],[1.45,.261,2.17,2.14,deep],
    [1.7,.107,2.14,1.95,teal],[6.55,.442,2.58,2.93,slate]]){
    base.rod(c,[0,y,0],[0,y+h,0],r,u,36);
  }
  for(const [r,y,c] of [[2.54,.088,aqua],[2.72,.09,teal],[2.157,1.612,honey],[1.68,1.813,aqua],
    [1.28,1.814,aqua],[2.43,6.535,aqua],[1.18,6.539,pearl]])hoop(lights,c,r,y);
  for(let j=0;j<48;j++){
    const a=j*PI/24,x=sin(a),z=cos(a);
    lights.rod(j%6?teal:honey,[x*2.92,.092,z*2.92],[x*3.17,.092,z*3.17],.034);
    lights.rod(j%4?teal:aqua,[x*1.55,.73,z*1.55],[x*1.48,1.058,z*1.48],.052);
  }
  for(let i=0;i<19;i++)for(const s of [-1,1])lights.box(i%4?teal:aqua,1.09*s,.083,3.75+i*.9,.099,.022,.55);
  bake(base,soft,true);bake(lights,lit);
  // A suspended planetary model, with orbiting satellites and a tilted
  // equatorial ring. Its animated parts stay above the walkable floor.
  const globe=part(room,0,4,0);
  const sphere=new Figure(globe),planet=[0x64dfe2,0x1a8eab,0x64dfe2,0xffdf8c,0xdf753f,0xe99551,0xffdc8b,0x56c9c3,0x32869f,0x8dedde];
  for(let i=0;i<10;i++){
    const a=(i-5)*PI/10,b=a+PI/10;
    sphere.rod(planet[i],[0,1.39*sin(a),0],[0,1.39*sin(b),0],1.39*cos(a),1.39*cos(b),32);
  }
  hoop(sphere,pearl,2.02,0,.059);hoop(sphere,honey,2.18,0,.025);
  hoop(sphere,teal,2.43,0,.013);
  bake(sphere,lit);
  const moons=part(globe),beads=new Figure(moons);
  for(const [x,r,c] of [[2.43,.176,honey],[-2.43,.252,aqua]]){
    beads.rod(c,[x,-r,0],[x,0,0],.017,r,10);
    beads.rod(c,[x,0,0],[x,r,0],r,.017,10);
  }
  bake(beads,lit);
  const crew=[pilot(room,-1),pilot(room,1)];
  animations.push((t,dt,visitor)=>{
    const x=visitor.x-parent.position.x,z=visitor.z-parent.position.z;
    room.visible=Math.abs(x)<22&&Math.abs(z)<38;
    if(!room.visible)return;
    lab(t,x,z);
    globe.rotation.set(.125,t*.157,-.321,'YXZ');
    globe.position.y=3.97+.136*sin(t*1.36);
    moons.rotation.y=t*.93;
    for(const act of crew)act(t,x,z);
  });
}
