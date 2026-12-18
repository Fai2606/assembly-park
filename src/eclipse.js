// The lift opens into a theatre beyond the footprint of No. 54.
// All theatre coordinates are relative to the upper sill. +Z faces the sun.
import * as T from '../vendor/three.module.min.js';
import {Figure,group,PI,tau,sin,cos,sides,oval,drum,ribbon,arch,sign,floorShade} from './scenics.js?v=54';
import {red,cream,teal,gold,ink,bronze,wine,midnight,foam,bulb,ring,rails,sconce,flywheel,cast} from './foundry.js?v=54';
import {makeCast,dairyCollar} from './menagerie.js?v=54';
import {crewMember} from './crew.js?v=54';
import {localMaterial} from './rooms.js?v=38';
import {mobile} from './mobile.js?v=43.6';
import {pedal,pedals,planet,turning,moonTints,enamel} from './orbital.js';
import {printPlates} from './pyramid-art.js';
const {abs,hypot}=Math,{smoothstep,lerp}=T.MathUtils;
const blue=0x234a78,lapis=0x172e52,brass=0xe8b459,ice=0x81fff5;
const stations=[[-6.7,8.68,'Engineer'],[6.7,8.68,'Navigator']];
function sparkle(f,x,y,z,size,col){
  const p=i=>[x+sin(i*PI/4)*size*(i%2?.215:.84),y+cos(i*PI/4)*size*(i%2?.215:1.34),z];
  for(let i=0;i<8;i++)f.tri(col,[x,y,z+.013],p(i),p(i+1));
}
function stalls(root,cartouche){
  const f=new Figure(root),l=new Figure(root);
  // The car, side lining and shutter run continuously through both levels.
  f.box(ink,0,8,-9.26,46,28,.16);
  // Only the shaft lining owns the visible faces at x = ±2. Bury the
  // wall ends inside the .20-thick lining, keeping both outer edges fixed.
  const outer=22.86,wallEnd=2.10,dadoEnd=2.06;
  for(const s of sides){
    f.box(lapis,s*(outer+wallEnd)/2,10.6,-4.93,outer-wallEnd,22,.73);
    f.box(teal,s*(outer+dadoEnd)/2,1.76,-4.42,outer-dadoEnd,3.52,.32);
    for(let i=0;i<6;i++){
      const x=s*(3.35+3.16*i);
      f.box(blue,x,8.23,-4.52,2.84,9.28,.19);
      for(const h of [1,3.46,12.91]){
        const cut=i===0&&h<4?1.293:0;
        f.box(gold,x+s*cut*.5,h,-4.19,3.16-cut,.086,.16);
      }
      if(i>0){
        for(const a of [-1,1])f.box(bronze,x+1.4*a,7.96,-4.37,.063,9.86,.14);
        ring(f,brass,x,8,-4.42,1.02,.053,.12);
        sparkle(l,x,8,-4.26,.71,bulb);
      }
      sconce(f,l,x,3.37,-4.02,1.36);
    }
    for(const [x,h] of [[2.25,6.4],[2.62,5.8],[2.94,5.2]]){
      drum(f,x===2.25?red:teal,x*s,0,-4.26,.192,h);
      for(const y of [0,.36,h-.26])drum(f,gold,x*s,y,-4.26,.24,.177);
    }
    for(let i=0;i<2;i++)l.rod(ice,[s*.66,.019,-3.53+i*.49],[0,.019,-3.94+i*.49],.043);
  }
  f.box(gold,0,8.56,-4.389,8.82,2.024,.107);
  cartouche(0,8.56,-4.324,8.68,1.902);
  for(const s of sides)cartouche(s*9.63,2.12,-4.224,10.69,1.949);
  // Overlap the wall ends above the arch without exposing a seam.
  f.box(lapis,0,13.42,-4.84,2*(wallEnd+.05),16.74,.67);
  arch(f,[wine],0,4.79,-4.81,1.983,.701,.832);
  arch(f,[gold],0,4.79,-4.32,2.11,.08,.481);
  f.box(ink,0,5.361,-4.19,4.2,.81,.32);
  sign(root,'01    /    PLANET WORKS',0,5.36,-4.022,3.95,.657);
  f.box(midnight,0,21.82,14,46,.33,48);
  f.box(lapis,0,10.79,36,46,22,.38);
  // The car is still levelling as the shutter rises. The same slab
  // forms the sill down past the lowest visible edge of the opening.
  f.box(0x315274,0,-.7525,15.65,46,1.5,40.45);
  for(let i=-8;i<=8;i++)f.box(teal,i*1.6,0,3.24,.031,.007,15.4);
  for(let i=0;i<10;i++)f.box(teal,0,0,-4+i*1.6,29,.012,.031);
  for(const s of sides){
    for(const x of [2.14,2.29,4.76,4.9,10.15])f.box(gold,s*x,.008,3.11,.049,.008,15.16);
    f.box(ink,s*8.65,.003,3.2,6.2,.011,15.36);
  }
  // Meridian brasswork leads to the one open sightline that lines up both discs.
  drum(f,lapis,0,.014,4.2,4.21,.01,4.21,96);
  for(const [r,w,c] of [[1.8,.16,gold],[2.1,.051,cream],[3.24,.061,foam],[3.51,.37,teal],[4.07,.1,gold]])
    ribbon(f,[c],0,.026,4.2,r,w,96);
  for(let i=0;i<48;i++){
    const a=i*PI/24,pt=(r,b=a)=>[r*sin(b),.028,4.2+r*cos(b)];
    f.tri(i%4?cream:brass,pt(i%4?3.11:2.36),pt(3.84,a-.033),pt(3.84,a+.033));
  }
  for(let j=-3;j<=1;j++)for(const s of sides)f.rod(gold,[s*.39,.026,j*.83],[0,.026,j*.83+.245],.025);
  // Celestial vault. Each ring is recessed to a different depth, leaving
  // the hook-up to the sun dial clear across the centre of the hall.
  for(const [r,w,c] of [[6,.158,brass],[6.42,.325,teal],[9.79,.067,bulb],[12.61,.18,gold],[13,.44,blue],[13.61,.084,gold],[15.5,.18,brass]]){
    ribbon(c===bulb?l:f,[c],0,21.53-r*.039,11,r,w,112);
  }
  for(let j=0;j<88;j++){
    const a=tau*j/88;
    oval(l,j%4?bulb:ice,sin(a)*13.31,20.85,11+cos(a)*13.31,j%4?.079:.14,.094,.106,7,4);
    if(j%4===0){
      const pt=r=>[sin(a)*r,21.42,11+cos(a)*r];
      f.rod(bronze,pt(6.84),pt(13.05),.044);
    }
    oval(l,bulb,17.31*sin(j*2.731),21.516,12+15.79*cos(j*4.75),.054,.059,.055,6,4);
  }
  // Orchestra pit and a low parapet.
  f.box(ink,0,.114,10.69,36,.23,.41);
  rails(f,-14,14,.224,10.69);
  for(const s of sides){
    const x=12.6*s;
    f.box(ink,x,.117,3,.41,.24,15.5);
    for(const y of [.34,1.074])f.rod(gold,[x,y,-4.64],[x,y,10.64],.059);
    for(let i=0;i<=15;i++)drum(f,bronze,x,.24,-4.42+i,.052,.89);
  }
  cast(f);cast(l,true);
}
function colonnade(root,s,cartouche){
  const wall=group(root,s*19.54,0,15.4,-s*PI/2),f=new Figure(wall),l=new Figure(wall);
  f.box(lapis,0,10.86,-1.59,42,22,.6);
  for(let i=-3;i<=3;i++){
    const x=i*5.67;
    f.box(i%2?blue:teal,x,6.35,-.94,5.66,12.69,.44);
    for(const a of [-1,1]){
      for(const h of [2,8.4]){
        const u=x+a*1.69;
        f.box(ink,u,h+1,-.61,1.15,4.06,.22);
        for(let j=0;j<5;j++)l.box(j===3?ice:bulb,u,h+j*.35,-.451,.67,.071,.121);
      }
    }
    const u=x-2.82;
    turning(f,u,0,0,.84,[[.46,.85,ink],[.73,.717,gold],[1.28,.56,red],[10.7,.45,0xe7c894],
      [10.86,.63,teal],[11.08,.64,gold],[11.76,1.23,teal],[11.97,1.25,gold],[12.22,.64,blue]],24);
    for(let j=-3;j<=3;j++)drum(f,j%2?brass:ink,u+j*.114,1.64,.47-j*j*.015,.065,8.98,.047,6);
    arch(f,[brass],x,11.96,0,2.5,.23,.67);
    arch(l,[bulb],x,11.96,.125,2.32,.048,.21);
    sconce(f,l,x,6.8,.69,2);
    cartouche(s*19.54,4.39,15.4+s*x,4.39,.925,-s*PI/2);
    // The flared papyrus capital opens into the arch above it.
    for(let j=0;j<12;j++){
      const a=j*PI/6;
      const pt=(r,y,b=a)=>[u+r*sin(b),y,r*cos(b)];
      f.tri(j%2?brass:cream,pt(.678,11.114),pt(1.249,11.753,a-.184),pt(1.249,11.753,a+.184));
    }
    for(let j=0;j<3;j++)sparkle(l,x+sin(i+j*3)*1.78,15.4+j*1.97,-1.1,.228+j*.046,j%2?ice:bulb);
  }
  for(const y of [.11,5.39,5.78,14.87,15.14,20.48])f.box(y===5.78?red:gold,0,y,.43,41,.21,1.89);
  if(!mobile)rails(f,-19,19,5.89,1.31);
  cast(f);cast(l,true);
}
function solarClock(root){
  // Keep the back of the moving ring clear of the clock face at its shallowest pitch.
  const wheel=group(root,0,9.62,30.68,PI),sun=new Figure(wheel),f=new Figure(wheel),dial=new Figure(wheel);
  wheel.scale.set(1.022,1.022,1);
  const rays=group(wheel),r=new Figure(rays);
  for(let i=0;i<72;i++){
    const a=tau*i/72,p=(radius,z,b=a)=>[radius*sin(b),radius*cos(b),z];
    const d=i%3?8.4:9.18;
    r.tri(i%3?0xffab55:0xffe7a2,p(6.21,.11,a-.036),p(6.21,.11,a+.036),p(d,.14));
    dial.rod(i%3?cream:brass,p(9.28,.4),p(i%3?9.45:9.71,.4),i%3?.034:.062);
    if(i%6===0)oval(dial,ice,...p(9.949,.37),.112);
  }
  for(const [radius,width,c] of [[6.12,.24,gold],[6.5,.04,cream],[8.67,.11,bronze],[9,.23,brass],[9.82,.09,cream],[10.14,.33,teal],[10.5,.1,brass]])
    ring(f,c,0,0,-.82,radius,width,1.01,112);
  // Cream to amber, like a backlit astronomical clock.
  sun.rod(0xffedb2,[0,0,0],[0,0,.21],4.82,4.82,96);
  for(const [radius,w,c] of [[4.81,.6,0xffdf8a],[5.41,.43,0xffd064],[5.84,.32,0xffab55],[6.16,.115,0xfff5b0]])
    ring(sun,c,0,0,.16,radius,w,.048,96);
  cast(f);cast(dial,true);cast(r,true);cast(sun,true);
  const sky=new Figure(wheel),skyline=new Figure(wheel);
  for(let i=0;i<(mobile?220:540);i++){
    const x=21*sin(i*23.722),y=.89+10.43*cos(i*32.6);
    sparkle(sky,x,y,-4.93,i%11?.052:.23,i%7?cream:ice);
  }
  for(const s of sides){
    for(let j=0;j<7;j++){
      const x=s*(10.61+j*1.4),y=4+sin(j*.986)*2.51;
      sparkle(skyline,x,y,-4.85,.34,ice);
      if(j)skyline.rod(foam,[x-s*1.4,4+sin((j-1)*.986)*2.51,-4.87],[x,y,-4.87],.033);
    }
  }
  const stars=[cast(sky,true),cast(skyline,true)];
  for(const m of stars){
    m.material=localMaterial(m.material.clone());
    m.material.transparent=true;m.material.depthWrite=false;
  }
  return (time,night)=>{
    rays.rotation.z=.066*time;
    for(const [i,m] of stars.entries())m.material.opacity=i?night:.18+.82*night;
  };
}

function skyBarge(root,s){
  // Miniatures mimic the capped pyramid outside. At totality their tops
  // float off to uncover a second, star-filled pyramid.
  const base=group(root,s*10.44,0,16.88),f=new Figure(base),lid=group(base,0,2.8,0),c=new Figure(lid),l=new Figure(base);
  lid.name='Pyramid cap';
  const edge=(r,h)=>[[-r,h,r],[r,h,r],[r,h,-r],[-r,h,-r]];
  turning(f,0,.05,0,4.33,[[.28,4.16,ink],[.41,4.15,gold],[1.34,3.8,teal],[1.48,4,brass],[1.8,4,wine],[1.8,0,midnight]]);
  for(let j=0;j<22;j++){
    const a=tau*j/22;
    drum(f,cream,3.98*sin(a),.51,3.98*cos(a),.106,.72,.106,8);
    oval(l,bulb,4*sin(a),1.644,4*cos(a),.075,.075,.075,7,4);
  }
  for(let j=0;j<9;j++){
    const r=2.67-.29*j;
    (j<2?f:c).join(j===7?teal:j%2?brass:0xfcd893,edge(r,j<2?1.8+j*.5:(j-2)*.5),edge(r-.29,j<2?2.3+j*.5:(j-1)*.5));
  }
  // Four inlaid collars on the sloping faces, raised just over the stone.
  for(let k=0;k<4;k++){
    const a=k*PI/2;
    const point=(x,h)=>{const z=2.112-.58*h;return [x*cos(a)+z*sin(a),h,z*cos(a)-x*sin(a)];};
    for(let j=-5;j<=5;j++){
      const x=j*.239,base=.127+.009*j*j;
      c.tri(j%2?lapis:teal,point(x-.109,base),point(x+.109,base),point(x,.532+.013*j*j));
      c.tri(cream,point(x-.106,.81+.009*j*j),point(x+.106,.81+.009*j*j),point(x,.58+.009*j*j));
    }
    for(const side of sides)for(let j=0;j<5;j++){
      const x=side*(.256+j*.135),h=2.239-.107*j;
      c.tri(lapis,point(x,h),point(x+side*.123,h-.1),point(x*.93,h-.462));
      c.tri(lapis,point(x+side*.123,h-.1),point(x*.93+side*.105,h-.561),point(x*.93,h-.462));
    }
    for(let j=0;j<18;j++){
      const edge=i=>point(.206*sin(i*PI/9),2.064+.206*cos(i*PI/9));
      c.tri(0xb44d28,point(0,2.064),edge(j),edge(j+1));
    }
  }
  c.join(gold,edge(.06,3.5),edge(.002,3.64));
  f.join(ink,edge(2.09,2.8),edge(.001,2.724));
  c.join(bronze,edge(2.09,0),edge(.001,0));
  const core=group(base,0,2.813,0),light=new Figure(core);
  core.name='Star pyramid';
  for(let j=0;j<12;j++)light.join(ice,edge(1.64-j*.136,j*.225),edge(1.6-j*.136,.056+j*.225));
  cast(light,true);
  cast(f);cast(c);cast(l,true);
  return (t,dark)=>{
    lid.position.y=2.8+dark*(4.12+.16*cos(t*1.81));
    lid.rotation.y=s*dark*.785;
    core.visible=dark>.014;
    core.scale.y=Math.max(.001,smoothstep(dark,0,.97));
  };
}

// The eclipse is also an advert for a certain off-world dairy. The hanging
// automaton is small enough to fit in front of the planet inside its ring.
function midnightMatinee(carriage){
  const scene=group(carriage,0,6.76,-5.34,PI);
  scene.name='Midnight milk run';
  const saucer=group(scene,0,1.08),f=new Figure(saucer),l=new Figure(saucer);
  turning(f,0,-.232,0,.47,[[.18,1.26,red],[.29,1.31,cream],[.42,1.13,teal],[.55,.68,gold],
    [.58,.63,teal],[.58,0,ink]]);
  oval(l,0x98ebf2,0,.281,0,.619,.493,.62,22,9,0,PI/2);
  for(let i=0;i<14;i++){
    const a=tau*i/14;
    oval(l,bulb,1.28*sin(a),0,1.28*cos(a),.073,.073,.073,7,4);
  }
  drum(l,bulb,0,-.242,0,.495,.036);
  cast(f);cast(l,true);
  const tractor=group(saucer,0,-.23,0),rays=new Figure(tractor);
  for(const s of sides)rays.rod(ice,[.43*s,0,0],[1.34*s,-2.98,0],.02);
  for(let i=0;i<16;i++){
    const a=i*2.4,h=.26+(i%7)*.39;
    oval(rays,ice,(.39+h*.27)*sin(a),-h,.58*cos(a),.029,.033,.034,5,3);
  }
  cast(rays,true);
  const cone=new T.Mesh(new T.CylinderGeometry(.42,1.31,2.98,24,1,true),
    localMaterial(new T.MeshBasicMaterial({color:0x49fff4,transparent:true,opacity:.21,depthWrite:false})));
  cone.position.y=-1.49;tractor.add(cone);
  const castAnimal=makeCast([],new Set());
  castAnimal.skip();
  const cow=castAnimal(scene,'dairy',[0,-2,0],.841,1.226);
  dairyCollar(cow,red,gold);
  return phase=>{
    const appears=smoothstep(phase,3.89,4.82),done=smoothstep(phase,9.18,10.21);
    scene.visible=appears>0&&done<1;
    if(!scene.visible)return;
    const collect=smoothstep(phase,5.18,8.47);
    const q=appears*(1-done);
    scene.scale.setScalar(q);
    saucer.rotation.y=phase*1.25;
    saucer.position.y=1.11+.077*sin(phase*3);
    tractor.rotation.y=-saucer.rotation.y;
    tractor.scale.y=Math.max(.001,smoothstep(phase,4.76,5.42)-smoothstep(phase,8.03,8.87));
    cow.visible=collect<1;
    cow.scale.setScalar(.841*(1-smoothstep(collect,.64,1)));
    cow.position.set(.094*sin(phase*2.1),-2.02+2.895*collect,0);
    cow.rotation.y=1.21+3.91*collect;
    cow.rotation.z=-.19*sin(PI*collect);
  };
}

// A fine crescent grows around the dark limb. Its last fleck of
// daylight moves along the rim and returns on the opposite side.
function limb(parent){
  const g=group(parent,0,7.6,0),r=new Figure(g);
  g.name='Solar corona';
  ribbon(r,[cream],0,0,0,4.694,.082,96);
  for(let j=0;j<96;j++){
    const a=tau*j/96,p=(d,u=a)=>[d*sin(u),0,d*cos(u)];
    const len=.049+.18*Math.pow(.5+.5*cos(9*a+.74*sin(5*a)),3);
    r.tri(j%3?0xffc97a:0xffeda9,p(4.775,a-.032),p(4.775,a+.032),p(4.776+len));
  }
  g.rotation.x=PI/2;
  const corona=cast(r,true);
  corona.material=localMaterial(corona.material.clone());corona.material.transparent=true;
  corona.material.depthWrite=false;
  const bead=group(parent),flare=new Figure(bead);
  sparkle(flare,0,0,0,.58,0xfff6c7);
  oval(flare,0xffea94,0,0,.021,.177,.177,.095,12,6);cast(flare,true);
  return (phase,dark)=>{
    const glow=smoothstep(dark,.51,.975);
    g.visible=glow>0;corona.material.opacity=glow;
    const enter=phase<7,k=enter?phase:14.8-phase;
    const open=smoothstep(k,2.89,3.61)-smoothstep(k,3.61,4.39);
    const a=.17+1.08*smoothstep(k,2.85,4.45);
    bead.visible=open>0;
    bead.position.set(-4.73*cos(a),7.6+(enter?1:-1)*4.73*sin(a),-.08);
    bead.rotation.z=enter?-a:a;
    bead.scale.setScalar(open);
  };
}

export function* eclipseHall(root,deck,order){
  root.position.y=deck;
  const cartouche=printPlates(root,true);
  stalls(root,cartouche);yield;
  const machines=[];
  for(const s of sides){
    colonnade(root,s,cartouche);yield;
    machines.push(skyBarge(root,s));
  }
  const sky=solarClock(root);yield;
  let phase=16;
  const sunKey=pedal(root,0,.03,4.2,1.45,red,'Totality',
    ()=>{phase=0;},()=>phase>=15.1);
  const f=new Figure(root),l=new Figure(root);
  const g=group(root,0,0,22.9),dolly=new Figure(g);
  g.name='Eclipse carriage';
  for(const y of [.671,1.457,1.735]){
    f.rod(y<1?bronze:gold,[-19,y,22.9],[19,y,22.9],.126);

  }
  for(const s of sides)drum(f,teal,18*s,0,22.9,.86,2.12);
  for(let j=-23;j<=23;j++){
    f.box(teal,j*.754,1.074,22.9,.17,1.31,.45);
    l.box(bulb,j*.754,1.057,22.648,.13,.38,.092);
  }
  dolly.block(wine,0,1.98,0,5.61,1.42,2.44,.28);
  for(const s of sides){
    for(const a of sides)drum(dolly,brass,s*.56,2.45,a*.51,.182,2.13);
    const wheel=flywheel(g,s*1.8,1.65,-1.29,.79,teal);
    wheel.rotation.y=PI;
    machines.push(()=>wheel.rotation.z=-g.position.x/.79);
  }
  turning(dolly,0,2.61,0,1.21,[[.3,1.44,gold],[.56,1.47,teal],[.83,1.59,red],[1.07,2.23,gold],[1.07,0,midnight]]);
  cast(dolly);cast(f);cast(l,true);
  const orb=planet(g,4.65,order.choice);
  orb.g.position.y=7.6;
  orb.disc.name='Great rings';
  const corona=limb(g);
  // A high tilted orbit keeps the moons above the eclipse trolley.
  const moon=group(orb.g,0,.917,0),satellite=new Figure(moon);
  moon.name='Theatre moons';
  oval(satellite,cream,.967,0,0,.1,.1,.1,14,8);
  const total=order.count??1;
  for(let j=1;j<total;j++){
    const a=j*2*Math.PI/total;
    oval(satellite,moonTints[j],.967*Math.cos(a),0,.967*Math.sin(a),.087,.087,.087,12,7);
  }
  const cluster=cast(satellite);
  if(total>1)enamel(cluster);
  yield;
  const matinee=midnightMatinee(g);
  const actors=[];
  for(const [x,z,role] of stations){
    const actor=group(root,x,.026,z,x>0?-.81:.81);
    actors.push(crewMember(actor,role));
  }
  floorShade(root,.035,stations.map(([x,z])=>[x,z,.92,.59,.46]));
  const shadow=new T.Color(0x141934),dusk=new T.Color(0x405293),day=new T.Color(0xffffff);
  // Tint only these local castings. No scene lights or shared park materials change.
  const shaded=new Map();
  root.traverse(node=>{
    if((node.material?.isMeshPhongMaterial||node.name==='Winged rosette')&&node!==orb.globe){
      const m=node.material;
      if(!shaded.has(m))shaded.set(m,localMaterial(m.clone()));
      node.material=shaded.get(m);
    }
  });
  const shade=orb.globe.material;
  const glow=shade.emissive.clone();
  return {
    pads:pedals(sunKey),
    clear(x,z){
      if(z< -3.46)return abs(x)<1.37&&z> -8.26;
      return z<9.87&&abs(x)<11.83&&stations.every(([a,b])=>hypot(x-a,z-b)>1.22);
    },
    wall(x,y,z){
      if(z< -4.18)return abs(x)>1.59||z< -8.785||y>4.8;
      return abs(x)>13.19||z>12.65||y>18||z< -3.89&&abs(x)>1.7;
    },
    animate(t,dt,x,z){
      phase=Math.min(16,phase+dt);
      const engage=smoothstep(phase,0,4.4)-smoothstep(phase,10.4,15.1);
      const night=smoothstep(engage,.47,.986);
      g.position.x=11.88*(1-engage);
      orb.disc.rotation.x=.229+.085*sin(t*.67)+night*.115;
      moon.rotation.y=t*.429;
      corona(phase,night);
      shade.color.copy(day).lerp(shadow,night);
      shade.emissive.copy(glow).multiplyScalar(1-night);
      for(const m of shaded.values())m.color.copy(day).lerp(dusk,night);
      sunKey.signal(phase<15.1?.14:.53+.43*sin(3*t));
      matinee(phase);
      sky(t,night);
      for(const work of machines)work(t,night);
      for(const act of actors)act(t,x,z,night);
    }
  };
}
