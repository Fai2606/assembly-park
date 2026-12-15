import * as T from '../vendor/three.module.min.js';
import {Figure,arch,oval,hose,PI,sin,cos,sides,group,tau,drum,floorShade,sign} from './scenics.js?v=54';
import {lawn,pool} from './land.js?v=43.6';
import {visitGroup} from './rooms.js?v=38';
import {poolColors,poolBalls} from './playroom.js?v=54';
import {gallery,ring,flywheel,cast,tile,sconce,ticket} from './foundry.js?v=54';
import {mouthOfTruth} from './grotto.js?v=54';

export const courtY=8.86,courtZ=-1;
const start=-20.86,end=-10.55,door=-22.42,track=door+.267,entry=courtZ-9.48;
const navy=0x17283b,jade=0x146163,ivory=0xffeec8,
  brass=0xc28654,gold=0xffc061,stone=0xdab773,slate=0x334654;
const enamel=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x251c20,emissiveIntensity:.68});
enamel.userData.afterDark=.78;
const lamp=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
function bake(f,mat=enamel,solid=false){
  const mesh=f.finish().children.at(-1);
  mesh.material=mat;mesh.userData.airborne=!solid;
}
function part(parent,x,y,z){
  const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
}
// The rear climb crosses the bath's back wall at the exact height of the upper deck.
const level=z=>.07+(courtY-.07)*T.MathUtils.clamp((z-start)/(end-start),0,1);
export function courtFloor(x,z,y){
  x=Math.abs(x-pool.x);z-=pool.z;y-=lawn;
  if(z<door-.46||z>courtZ+9.6||x>11.04)return;
  if(z<entry&&x<2.23&&Math.abs(y-level(z))<3.6)return lawn+level(z);
  if(z>=entry&&y>courtY-2.5&&y<courtY+8.8)return lawn+courtY;
}
export function passageWall(x,y,z){
  const d=z-pool.z,h=y-lawn-level(d),side=Math.abs(x-pool.x);
  return d>door-.3&&d<entry&&side<3.1&&h>-.36&&h<7.2&&
    (side>1.79||h>3.98-side*side*.29);
}
export function courtClear(x,z,y,r,gate){
  x=Math.abs(x-pool.x);z-=pool.z;y-=lawn;
  if(gate&&Math.abs(z-track)<r+.15&&y<4.8&&x<2.45&&x+r>gate.gap)return false;
  if(z<door||z>courtZ+9.6||x>11.04)return true;
  if(z<entry&&Math.abs(y-level(z))<2.65&&x<2.5)return x<2.02-r;
  if(y>courtY-.64&&y<courtY+4.8&&z>entry-.5)
    return (z>=entry+r||x<2-r)&&x<10.61-r&&z<courtZ+9.37-r;
  return true;
}

export function passage(parent,dynamic){
  const g=part(parent,0,0,0),gate=parent.userData.rearGate={gap:0};
  g.name='Processional stair';dynamic.add(g);
  const f=new Figure(g),trim=new Figure(g),lit=new Figure(g),doors=[],pairs=[];
  // Stone archivolt and two curved leaves that retract behind its jambs.
  for(const s of sides){
    f.box(stone,s*3.62,4.3,door+.61,3.1,8.6,1.18);
    f.box(navy,s*2.41,1.32,door-.15,.72,2.64,.54);
    for(const y of [.18,.46,2.39,2.58])f.block(y<.3||y>2.5?ivory:brass,2.39*s,y,door-.19,.93,.19,.72);
    for(let k=-1;k<=1;k++)trim.box(brass,s*2.4+.146*k,1.4,door-.433,.052,1.54,.03);
    // The rails project 15 cm on either side of a leaf. Recess the track
    // into the side pockets so both faces clear the front stonework.
    const leaf=part(g,0,0,track),planks=new Figure(leaf);
    doors.push({leaf,s});
    for(let j=0;j<12;j++){
      const x=s*(j+.5)*.174,h=2.6+Math.sqrt(2.11**2-x*x);
      planks.box(j%2?jade:0x1e6d6b,x,h/2,0,.175,h,.2);
    }
    for(const t of sides){
      planks.box(brass,s*.046,2.32,t*.119,.085,4.6,.055);
      for(const y of [.37,2.74])planks.box(navy,s*1.06,y,t*.12,2,.18,.058);
    }
    bake(planks);
  }
  for(let j=0;j<22;j++){
    const p=(k,top)=>[2.1*cos(k*PI/22),top?8.65:2.6+2.1*sin(k*PI/22),door+.03];
    f.tri(stone,p(j),p(j+1),p(j,1));f.tri(stone,p(j+1),p(j+1,1),p(j,1));
  }
  arch(f,[navy],0,2.6,door-.12,2.04,.73,.56);
  arch(trim,[brass,ivory],0,2.6,door-.425,2.18,.39,.09,25);
  arch(lit,[gold],0,2.6,door-.47,2.09,.045,.04,32);
  trim.block(brass,0,5.02,door-.52,.41,.87,.22);
  // A continuous incline, with curved transverse ribs and paired sconces.
  const stops=[door,start,...Array.from({length:6},(_,j)=>start+(j+1)*(end-start)/6),entry+.03];
  for(let j=1;j<stops.length;j++){
    const z=stops[j-1],q=stops[j],y=level(z),v=level(q);
    const strip=(c,x,u,h,k)=>{
      const a=[x,y+h,z],b=[u,y+k,z],d=[x,v+h,q],e=[u,v+k,q];
      trim.tri(c,a,b,d);trim.tri(c,b,e,d);
    };
    strip(slate,-2.24,2.24,-.013,-.013);strip(0x86333a,-1.13,1.13,0,0);
    strip(0x152531,-2.24,2.24,4.58,4.58);
    for(const s of sides){
      strip(brass,s*1.04,s*.98,.008,.008);
      strip(j%2?0x234549:0x1b3b45,s*2.18,s*2.18,-.1,4.65);
      strip(navy,s*1.78,s*2.18,4.58,3.81);
      strip(brass,s*1.78,s*1.74,4.55,4.55);
      if(j>1){
        trim.box(jade,s*2.057,y+1.074,z,.3,2.668,.23);
        trim.box(brass,s*2.057,y+2.438,z,.334,.096,.256);
        trim.rod(brass,[s*2.03,y+1.17,z],[s*1.63,y+1.57,z],.074);
        trim.rod(navy,[s*1.63,y+1.51,z],[s*1.63,y+1.78,z],.107,.234,10);
        trim.rod(brass,[s*1.63,y+1.74,z],[s*1.63,y+1.84,z],.239,.24,10);
      }
    }
    if(j===1)continue;
    arch(trim,[brass],0,y+2.44,z,1.94,.19,.23,20);
    const flames=part(g,0,y+1.83,z),light=new Figure(flames);
    const wash=part(g,0,y+2,z),halo=new Figure(wash);
    for(const s of sides){
      light.form(0xff822e,s*1.63,0,0,[[0,.29,.31],[.22,.39,.38],[.52,.18,.16,0,s*.052],[.79,.018,.032,.07,-s*.04]],.39);
      oval(light,0xfff69c,s*1.63,.19,-.108,.118,.23,.127,7,4);
      oval(halo,0xffaa53,s*1.63,.14,0,.48,.67,.48,7,4);
    }
    bake(light,lamp);bake(halo,torchGlow);
    pairs.push({z,flames,wash,amount:0});
  }
  bake(f,enamel,true);bake(trim);bake(lit,lamp);
  let open=0;
  return (time,dt,guest)=>{
    const x=guest?Math.abs(guest.x-pool.x):Infinity,z=guest?guest.z-pool.z:-80;
    const here=x<3.84&&guest.y<lawn+13&&z>door-5.55&&z<entry+1;
    const request=here&&z<door+5.4;
    open=dt?T.MathUtils.clamp(open+dt*(request?2.53:-1.39),0,1):Number(request);
    gate.gap=2.15*T.MathUtils.smoothstep(open,0,1);
    for(const {leaf,s} of doors)leaf.position.x=s*gate.gap;
    for(const p of pairs){
      const on=here&&z>p.z-3.51;
      p.amount=T.MathUtils.clamp(p.amount+dt*(on?5.6:-2.6),0,1);
      p.flames.visible=p.wash.visible=p.amount>0;
      p.flames.scale.y=p.amount*(1+.13*sin(time*12+p.z)+.08*sin(time*19-p.z));
      p.wash.scale.setScalar(p.amount*(.91+.08*sin(time*11+p.z)));
    }
  };
}
const torchGlow=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.13,depthWrite:false,blending:T.AdditiveBlending});


// Keep the sandstone passage outside. The ball hall uses the pool's
// lacquer colours and white metal fittings, independent of Planet Works.
const [cobalt,coral,snow,turquoise,lemon,ice,cherry]=poolColors;
const marine=0x123f78,alloy=0xc6e6f4,opal=0xfffcdf;
const courtPaint={ink:marine,midnight:0x23598e,teal:cobalt,green:turquoise,foam:ice,
  gold:alloy,bronze:0x538bb7,wine:cobalt,cream:snow,bulb:opal,
  window:0x267899,glass:0xacf0ff,shade:0x62c7ef,
  sign:'#145abd',border:'#8de7fb',type:'#ffffff',titleFont:'bold 68px Arial'};

export function ballWorks(room,landings){
  const f=new Figure(room);
  f.box(0x2664a4,0,4.78,9.476,21.91,9.56,.18);
  f.box(0x4b9dd6,0,9.5,0,21.92,.246,19.08);
  // The continuous courtFloor handles the ramp lip. No solid slab across its crest.
  for(const s of sides){
    f.box(turquoise,s*10.87,4.73,0,.18,9.46,19.08);
    f.box(marine,s*6.49,4.73,-9.53,8.83,9.46,.19);
    f.box(marine,s*9.92,.671,0,1.727,1.36,18.77);
    f.box(marine,s*8.42,.62,-3.84,1.42,1.24,5.62);
    f.box(marine,s*6.83,.603,8.37,4.94,1.223,1.92);
  }
  f.box(marine,0,6.982,-9.53,4.22,4.809,.17);
  f.box(marine,0,.49,8.81,7.04,.98,1.111);
  bake(f,enamel,true);
  const works=visitGroup(room,'Solar marble hall',solarHall,0);
  return (t,z,active)=>{
    if(!active){works.release();return;}
    const run=works.prepare(z> -12.71);
    run?.(t,landings);
  };
}
function* solarHall(room){
  tile(room,21.68,18.94,.003,0,true);
  const stoneFace=part(room,0,.83,-.185);
  stoneFace.rotation.y=PI;stoneFace.scale.setScalar(1.123);
  mouthOfTruth(stoneFace);
  yield;
  const motions=[sunMachine(room)];
  yield;
  organVault(room);yield;
  for(const s of sides){
    gallery(room,10.743*s,0,-s*PI/2,18.79,9.3,5,cobalt,courtPaint);yield;
    motions.push(marbleRun(room,s));yield;
  }
  floorShade(room,.009,[[0,8.727,6.22,2.4,.77],[8.21,-3.84,1.72,4.26,.72],[-8.21,-3.84,1.72,4.26,.72],
    [0,0,8.78,8.155,.62],[6.84,8.64,3.46,1.84,.68],[-6.84,8.64,3.46,1.84,.68]]);
  return (t,hits)=>{for(const act of motions)act(t,hits);};
}
// A pocket on the wheel and its ball share one angular clock. The ball
// leaves at top dead centre, travels along the rails and drops into the pit.
function marbleRun(room,s){
  const x=s*8.28,z=-3.84,y=3.694,r=2.593;
  const g=group(room,8.89*s,y,z,-s*PI/2);
  const wheel=flywheel(g,0,0,0,r*.89,cherry,8,courtPaint);
  const cups=part(room,x,y,z),bucket=new Figure(cups),m=new Figure(room),l=new Figure(room);
  const at=(a,d,u=0)=>[u,-d*cos(a),-d*sin(a)];
  for(let i=0;i<8;i++){
    const a=i*PI/4;
    bucket.rod(alloy,at(a,2.021,s*.602),at(a,2.29),.099);
    bucket.rod(turquoise,at(a,2.234),at(a,2.447),.141,.286);
    for(let j=0;j<12;j++){
      const edge=k=>at(a+.116*sin(k*PI/6),2.468,.291*cos(k*PI/6));
      bucket.rod(snow,edge(j),edge(j+1),.038);
    }
  }
  cast(bucket);
  const stand=group(room,x,0,z,-s*PI/2),f=new Figure(stand);
  f.form(turquoise,0,0,0,[[0,5.75,1.6],[.196,5.87,1.73,0,0,alloy],[.37,5.64,1.62],
    [.78,5.51,1.61],[.94,5.677,1.7,0,0,snow],[1.09,5.26,1.56,0,0,cobalt]]);
  f.rod(alloy,[0,y,-.99],[0,y,.944],.193);
  f.block(cherry,0,1.395,0,2.78,1.01,1.37);
  f.block(lemon,0,1.95,0,2.92,.104,1.41);
  for(let j=-4;j<=4;j++)f.box(marine,.26*j,1.478,.704,.14,.48,.052);
  for(const d of sides){
    f.rod(ice,[d*2.05,1,.714],[0,y,.714],.192,.127,12);
    f.rod(alloy,[d*2.05,1,.897],[0,y,.829],.041);
  }
  for(const [v,d,w,c] of [[.541,.823,.491,marine],[.821,.892,.441,alloy],[.89,.933,.336,snow],[.931,.991,.209,cobalt]])
    f.rod(c,[0,y,v],[0,y,d],w,w,28);
  ring(f,turquoise,0,y,-.81,2.947,.216,.253,64);
  ring(f,alloy,0,y,-.548,2.983,.064,.041,64);
  cast(f);
  sign(stand,s>0?'LIFT    /    01':'LIFT    /    02',0,.576,.85,2.135,.419,0,'#12488c');
  const curve=new T.CatmullRomCurve3([[x,y+r,z],[x,6.256,-2.05],[s*7.299,6.032,.428],
    [s*7.8,5.833,3.215],[s*6.55,5.039,5.53],[s*5.081,4.383,5.26],[s*4.56,3.958,3.81],
    [s*5.213,3.436,1.878],[s*4.811,2.986,.59],[s*3.587,2.473,-.196]].map(v=>new T.Vector3(...v)));
  const last=[];
  for(let i=0;i<=84;i++){
    const p=curve.getPointAt(i/84),d=curve.getTangentAt(i/84);
    const v=new T.Vector3(d.z,0,-d.x).normalize();
    const local=(a,h)=>[p.x+v.x*a,p.y+h,p.z+v.z*a];
    if(i%4===0){
      m.rod(cobalt,local(-.366,-.297),local(.366,-.297),.078);
      for(const t of sides){
        m.rod(lemon,local(.349*t,-.297),local(.349*t,.097),.037);
        oval(l,snow,...local(.349*t,.079),.057,.057,.057,8,4);
      }
    }
    if(i%20===8&&i<60){
      for(const t of sides){
        const a=local(.359*t,-.295);
        m.rod(alloy,a,[a[0],9.45,a[2]],.032);
        drum(m,turquoise,a[0],a[1]+.475,a[2],.095,.231);
      }
    }
    for(const [j,[a,h,c,w]] of [[-.17,-.232,snow,.053],[.17,-.232,snow,.053],[-.35,.046,turquoise,.044],[.35,.046,turquoise,.044]].entries()){
      const q=local(a,h);
      if(i)m.rod(c,last[j],q,w);
      last[j]=q;
    }
  }
  cast(m);cast(l,true);
  const balls=poolBalls(16,.26);
  const dummy=new T.Matrix4(),p=new T.Vector3();
  balls.frustumCulled=false;balls.name='Bucket line';room.add(balls);
  for(let i=0;i<balls.count;i++){
    const slot=(i*3+(s<0?1:4))%poolColors.length;
    balls.setColorAt(i,new T.Color(poolColors[slot]));
  }
  return (t,hits)=>{
    const phase=t/9+(s<0?.033:0);
    cups.rotation.x=tau*phase;
    wheel.rotation.z=-s*tau*phase;
    for(let i=0;i<balls.count;i++){
      const u=(phase+i/8)%2;
      if(u<.5)p.set(x,y-r*cos(tau*u),z-r*sin(tau*u));
      else if(u<1.91)curve.getPointAt((u-.5)/1.41,p);
      else{
        const v=(u-1.91)/.09;
        p.set(s*(3.587-v*2.08),2.473-.644*v-2.15*v*v,-.196-.964*v);
      }
      if(u>1.97&&p.y>.07)hits[s>0?1:0].copy(p);
      dummy.makeTranslation(p.x,p.y,p.z);
      if(u>=1.99)dummy.elements[0]=dummy.elements[5]=dummy.elements[10]=1-T.MathUtils.smoothstep(u,1.99,2);
      balls.setMatrixAt(i,dummy);
    }
    balls.instanceMatrix.needsUpdate=true;
  };
}
function sunMachine(room){
  const f=new Figure(room),l=new Figure(room);
  // A marble dial suspended in a working, backlit alloy escapement.
  const hub=part(room,0,4.403,8.96),rays=new Figure(hub);
  for(let i=0;i<48;i++){
    const a=i*PI/24,b=a+PI/48;
    const p=(a,r,z)=>[sin(a)*r,cos(a)*r,z];
    const apex=p(b,i%2?3.16:3.43,-.102);
    const left=p(a,2.419,-.12),right=p(a+PI/24,2.419,-.12),spine=p(b,2.42,-.305);
    rays.tri(0x86c9e9,left,spine,apex);rays.tri(0xe7faff,right,apex,spine);
    oval(l,opal,3.591*sin(a),4.403+3.591*cos(a),8.868,.066,.066,.066,9,5);
  }
  ring(rays,alloy,0,0,-.212,2.352,.117,.267,80);
  ring(f,cherry,0,4.403,8.97,3.416,.39,.214,80);
  ring(f,alloy,0,4.403,8.934,3.763,.068,.11,80);
  ring(f,snow,0,4.403,8.925,3.441,.05,.126,80);
  for(const s of sides){
    const x=s*6.501;
    for(const [y,r,h,c,d] of [[.01,1.79,.23,marine,1.89],[.24,1.88,.194,alloy,1.83],
      [.434,1.83,.73,cobalt,1.78],[1.164,1.87,.178,snow,1.87],[1.342,1.78,.218,turquoise,1.322]])
      f.block(c,x,y+h*.5,8.262,r*2.275,h,d);
    // Organ pipes: stepped ranks, tuning slots, turned feet and a common wind chest.
    for(let i=-3;i<=3;i++){
      const u=x+i*.603,c=[ice,snow,turquoise,snow,ice,snow,turquoise][i+3],h=7.39-i*i*.349;
      drum(f,marine,u,1.481,8.376,.282,h-1.45);
      drum(f,c,u,1.563,8.34,.268,h-1.57);
      for(const y of [1.66,2.63,h-.3])drum(f,alloy,u,y,8.34,.295,.113);
      drum(f,c,u,h-.13,8.34,.275,.37,.359);
      drum(f,snow,u,h+.22,8.34,.366,.076);
      f.box(marine,u,2.29,8.073,.236,.388,.061);
      l.box(i%2?ice:snow,u,2.265,8.041,.166,.235,.029);
    }
    for(let j=0;j<2;j++)hose(f,[j?snow:coral],.151,[[x+s*1.399,1.102,8.073],[x+s*2.625,1.53,8.073],
      [x+s*(2.934+j*.429),4,8.073],[x+s*(2.934+j*.429),7.6,8.073],
      [x+s*2.11,8.166+j*.436,8.073],[x-s*1.095,8.166+j*.436,8.073],[s*3.781,7.3,8.073],[s*3.78,6.38,8.073]],42);
    sign(room,s>0?'ALTO     /     I':'BASS     /     II',x,.811,7.342,2.47,.464,PI,'#134e9a');
  }
  f.block(turquoise,0,.497,8.43,7.23,1.054,1.489);
  for(const y of [.156,.856])f.box(alloy,0,y,7.674,7.17,.058,.076);
  ticket(room,'SOLARIUM','M A R B L E    O R G A N    •    N º   5 5',0,8.604,8.914,4.675,PI,courtPaint);
  cast(f);cast(l,true);cast(rays);
  return t=>hub.rotation.z=t*.113;
}
function organVault(room){
  const f=new Figure(room),l=new Figure(room);
  // Transverse ribs carry an oval, tiered circus skylight.
  for(let j=-3;j<=3;j++){
    const z=j*2.946;
    for(const s of sides){
      const rail=(h,d)=>[[s*10.108,h+5.61,z+d],[s*9.234,h+7.82,z+d],[s*7.583,h+8.579,z+d],[s*4.541,h+9.008,z+d],[0,h+9.119,z+d]];
      hose(f,[turquoise],.187,rail(0,0),20);
      hose(f,[alloy],.063,rail(-.233,0),20);
      for(const d of sides)hose(f,[cobalt],.061,rail(.016,d*.207),20);
      if(j%2!==0){
        const x=5.832*s;
        drum(f,alloy,x,7.64,z,.032,1.162);
        sconce(f,l,x,7.13,z,1.23,courtPaint);
      }
    }
  }
  const p=(a,r,y)=>[sin(a)*r,y,cos(a)*r*1.18];
  for(let i=0;i<64;i++){
    const a=i*PI/32,b=a+PI/32;
    for(let j=0;j<5;j++){
      const r1=1.14+j*.783,r2=r1+.783,at=(a,r)=>p(a,r,8.018+.0345*(r-1.14)**2);
      const c=i%4<2?snow:i%8<4?ice:cobalt;
      f.tri(c,at(a,r1),at(b,r1),at(a,r2));f.tri(c,at(b,r2),at(b,r1),at(a,r2));
      if(!(i%4))f.rod(alloy,at(a,r1),at(a,r2),.048);
    }
    for(const [y,r,c,w] of [[8.539,5.06,turquoise,.156],[8.367,5.06,alloy,.053],[8,1.14,cobalt,.146],[7.826,1.14,alloy,.047]])
      f.rod(c,p(a,r,y),p(b,r,y),w);
    if(i%2===0)oval(l,opal,...p(a,5.056,8.265),.066,.071,.066,8,5);
  }
  oval(l,0xffffe5,0,8.056,0,1.177,.539,1.334,36,16);
  for(const s of sides){
    for(let j=-3;j<=3;j++){
      const z=j*2.475;
      f.block(turquoise,s*9.477,.714,z,.961,1.252,2.367);
      for(let k=0;k<5;k++)f.box(marine,s*8.984,.464+k*.131,z,.051,.062,1.363);
    }
    for(const y of [.229,1.253])f.box(alloy,s*9.098,y,0,.394,.085,18.79);
    for(const j of [-1,0,1]){
      const x=s*(4.648+j*1.648);
      drum(f,j?turquoise:cobalt,x,.045,-9.08,.596,7.09);
      for(const h of [.184,1.241,5.96,6.827])drum(f,alloy,x,h,-9.08,.641,.149);
      for(let k=0;k<11;k++)l.box(k%3?snow:ice,x,2.04+k*.307,-8.489,.392,.087,.042);
    }
  }
  arch(f,[cherry,snow],0,2.439,-9.144,2.089,.424,.42,23);
  arch(f,[alloy],0,2.439,-8.917,2.494,.069,.172);
  for(const s of sides)f.box(cherry,s*2.277,1.218,-9.159,.487,2.436,.429);
  ticket(room,'PASSAGE','T O   T H E   T A I L',0,5.843,-9.297,4.332,0,courtPaint);
  cast(f);cast(l,true);
}
