import {rinseJump} from './rinse-jump.js?v=88';
import {prop} from './prop.js';
import * as T from '../vendor/three.module.min.js';
import {makeCast} from './menagerie.js?v=54';
import {herdFeet,strideLength} from './footfalls.js?v=61';
import {lane,ramZ,ramHeight,bed,detour,queueX,step,startZ,washQueue,merge,approachHeight} from './washline.js?v=36.2';
import {Figure,group,finish,flush,drum,oval,sign,rail,arch,checks,ribbon,floorShade,hose,parasol,
  navy,ink,petrol,sea,foam,red,wine,salmon,cream,nickel,ivory,bronze,light,sides,sin,cos,PI,tau} from './works.js?v=54';

const brass=0xd9a459,rouge=0xb63d36,aqua=0x489892,glint=0xd8fff3;
function transparent(f,color,opacity){
  const mesh=f.finish().children.at(-1);
  mesh.material=new T.MeshPhongMaterial({color,opacity,transparent:true,side:T.DoubleSide,
    shininess:84,specular:0x84b3a3,depthWrite:false});
}
function placard(parent,text,x,y,z,w,h,angle=0){
  const g=group(parent,x,y,z,angle),m=new Figure(g);
  m.block(brass,0,0,0,w+.16,h+.14,.15,.17);
  m.finish();
  sign(g,text,0,0,.081,w,h,0,'#144344','#fff0c8').scale.x=-1;
}
function instrument(f,x,y,z,r){
  const at=(a,b,v)=>[x+sin(a)*b*r,y+cos(a)*b*r,z+v];
  for(const [u,v,s,c] of [[0,.12,1,bronze],[.12,.15,.89,navy],[.15,.17,.8,cream]])
    f.rod(c,at(0,0,u),at(0,0,v),r*s,r*s,36);
  for(let i=-10;i<=10;i++)f.rod(i>6?red:ink,at(i*.218,i%5?.58:.47,.184),at(i*.218,.71,.184),i%5?.009:.024);
  f.rod(red,at(1.03,-.21,.2),at(1.03,.66,.2),.041,.009);
  f.rod(navy,at(0,0,.18),at(0,0,.23),r*.09);
}
function gangway(f,x,end,z,r=1.43){
  f.block(petrol,(x+end)/2,.167,z,end-x,.31,r*2+.34,.09);
  for(const side of sides){
    f.box(rouge,(x+end)/2,.34,z+(r+.05)*side,end-x,.205,.17);
    f.rod(brass,[x,.455,z+(r+.05)*side],[end,.455,z+(r+.05)*side],.042);
  }
  const n=Math.floor((end-x)/.242);
  for(let i=0;i<n;i++){
    const a=x+(end-x)*(i+.5)/n;
    f.rod(i%5?nickel:ivory,[a,bed-.105,z-r],[a,bed-.105,z+r],.105,.105,10);
  }
}
// The animal queue joins from the side of the carpet. Flare the inside
// shoulder before the arch so the curved approach is supported too.
function loadingRamp(f){
  const section=x=>{
    const y=approachHeight(x),left=lane-1.48-.84*(1-T.MathUtils.smoothstep(x,9.32,10.39));
    return [[x,y,left],[x,y,lane+1.48],[x,.022,lane+1.48],[x,.022,left]];
  };
  let last=section(queueX);
  for(let i=1;i<=22;i++){
    const next=section(queueX+(merge-queueX)*i/22);
    f.join(i<11?wine:petrol,last,next);
    for(let j=0;j<2;j++)f.rod(brass,last[j],next[j],.024);
    if(i>9&&i%2)f.rod(i%4===1?nickel:ivory,next[0],next[1],.016,.016,8);
    last=next;
  }
}
function* entrance(parent,f,l){
  checks(f,0xbcd1c2,27.6,29.6,18.8,0,.014,1.46);
  const route=group(parent,10.6,0,lane,-PI/2),m=new Figure(route),lit=new Figure(route);
  const bulbs=new Figure(route);
  for(const s of sides){
    const x=s*1.91;
    drum(m,petrol,x,.029,0,.209,4.62);
    for(const y of [.07,.29,1.28,3.2,4.23])drum(m,brass,x,y,0,.246,.086);
    drum(m,rouge,x,.38,0,.214,.88);
    for(let j=0;j<8;j++){
      const y=1.565+.208*j;
      m.rod(brass,[x,y,.173],[x,y,.234],.099,.096,12);
      oval(bulbs,0xffffff,x,y,.238,.081,.081,.065,10,6);
    }
  }
  arch(m,[cream,red],0,3.18,0,1.72,.376,.41,24);
  arch(lit,[light],0,3.18,.217,1.784,.037,.032,42);
  // Cantilever the canopy towards the queue. The rear hem and its ribs
  // end before the two striped shampoo supply loops.
  const canopy=group(route,0,5.67,.41),cloth=new Figure(canopy);
  canopy.name='Rinse canopy';
  parasol(cloth,0,0,0,2.54,1.46,rouge);
  cloth.finish();
  m.rod(brass,[0,5.13,0],[0,5.26,.41],.086);
  for(const s of sides)m.rod(brass,[s*1.91,4.52,0],[s*1.91,5.55,.41],.056);
  placard(route,'R I N S E   P A R A D E',0,4.09,.329,4.68,.755);
  finish(m,lit);
  const lights=bulbs.finish().children.at(-1);
  lights.name='Rinse dispatch lamps';
  lights.material=new T.MeshBasicMaterial({color:light,side:T.DoubleSide});
  for(const side of sides){
    const x=queueX+side*1.61;
    for(let j=0;j<4;j++){
      const section=new Figure(prop(parent,'Queue rail')),a=-13.76+j*4.345;
      rail(section,x,.05,a,x,a+4.345,.82);
      for(let i=0;i<5;i++){
        const z=startZ-i*step;
        if(z>=a&&z<a+4.345)oval(section,brass,x,.934,z,.098);
      }
      section.finish();
    }
  }
  f.block(0x3d6a64,queueX,.029,-5.06,3.26,.033,18.04,.07);
  for(let i=0;i<5;i++){
    const z=startZ-i*step;
    ribbon(f,[brass],queueX,.053,z,1.26,.032);
    ribbon(f,[cream,cream,rouge,rouge],queueX,.054,z,1.31,.092);
  }
  f.block(wine,6.35,.043,lane,4.11,.035,2.96,.16);
  loadingRamp(f);
  for(const s of sides){
    f.box(brass,6.47,.065,lane+s*1.32,3.78,.013,.048);
    for(let j=0;j<3;j++){
      const x=5.82+j*1.04;
      l.rod(j===0?foam:light,[x,.08,lane],[x-.53,.08,lane+.83*s],.034);
    }
  }
  const signpost=prop(parent,'Wash sign'),posts=new Figure(signpost);
  placard(signpost,'B E A R S    /    I N',6.46,1.52,lane+2.47,2.12,.516,-PI/2);
  for(const s of sides)drum(posts,bronze,6.46,.024,lane+2.47+s*.89,.043,1.34);
  posts.finish();
  flush(f,l);yield;
  gangway(f,merge,26,lane);
  // End the turn tangent to the circular piston. The final rollers used
  // to occupy the same space as the returning platform and its bellows.
  const bend=Math.acos((1.69+.108+.024)/3);
  for(let j=0;j<16;j++){
    const a=(j+.5)*bend/15.5;
    const arc=(r,h)=>[26+r*sin(a),h,ramZ+r*cos(a)];
    f.rod(nickel,arc(1.62,.352),arc(4.38,.352),.108);
    for(const s of sides)f.rod(petrol,arc(3+1.47*s,.03),arc(3+1.47*s,.432),.128);
  }
  // The stationary shoe follows the circular rim, leaving room for its
  // full vertical travel rather than projecting the rollers into it.
  let previous;
  for(let i=0;i<=20;i++){
    const r=1.56+2.88*i/20;
    const x=r*sin(bend)-3,z=r*cos(bend),d=Math.hypot(x,z);
    const at=(dist,h)=>[29+x*dist/d,h,ramZ+z*dist/d];
    const section=[at(d-.055,.329),at(1.742,.413),at(1.742,.137),at(d-.055,.137)];
    if(previous){
      f.join(petrol,previous,section);
      f.rod(brass,previous[1],section[1],.029);
    }
    previous=section;
  }
  gangway(f,12.32,20.16,-10.4);
  return rider=>lights.material.color.setHex(rider?.waiting?0xff522e:rider?.t<2.5?0x72ffd3:light);
}
function shampoo(parent,f,l){
  const wheels=[],flaps=[];
  for(let j=-6;j<=6;j++){
    const flap=group(parent,12.11,3.82,lane+j*.225);
    const b=new Figure(flap);
    b.block(j%2?foam:sea,0,-1.34,0,.043,2.71,.207);
    b.box(cream,0,-2.47,0,.05,.054,.21);
    b.finish();flaps.push(flap);
  }
  for(const s of sides){
    const z=lane+s*1.42,g=group(parent,15.24,bed,z),b=new Figure(g);
    drum(b,navy,0,0,0,.275,3.44);
    for(let i=0;i<22;i++){
      const c=i%9===2||i%9===3?cream:i%3?rouge:salmon;
      drum(b,c,0,.124+i*.134,0,.77,.13,.867,24);
      for(let j=0;j<19;j++){
        const p=(u,v,y)=>[u*sin(v+i*.19+j*tau/19),y+.129+i*.134,u*cos(v+i*.19+j*tau/19)];
        b.tri(c,p(.62,0,0),p(1.039,.24,.04),p(1.045,.25,.18));
        b.tri(c,p(.62,0,0),p(1.045,.25,.18),p(.598,0,.14));
      }
    }
    drum(b,cream,0,3.09,0,.77,.146,.51);
    b.finish();wheels.push(g);
    f.rod(bronze,[12.1,3.94,z],[15.24,3.94,z],.094);
    drum(f,petrol,15.24,3.83,z,.453,.64,.39);
    drum(f,nickel,15.24,4.26,z,.493,.077);
    hose(f,[sea,cream],.133,[[15.24,4.49,z],[15.19,5.81,z],[13.52,6.85,z],[13.25,5.26,z],[13.25,4.24,z]],18);
  }
  f.rod(petrol,[12.11,3.92,lane-1.78],[12.11,3.92,lane+1.78],.182);
  f.block(petrol,14.33,4.06,lane,5.34,.389,3.69,.2);
  f.box(cream,14.33,4.17,lane,5.37,.105,3.74);
  placard(parent,'01    /    SHAMPOO',14.35,4.12,lane+1.913,3.87,.587);
  for(let j=-4;j<=4;j++)drum(l,glint,13.66,3.74,lane+.371*j,.087,.133,.072);
  return (t,contact)=>{
    for(const [i,w] of wheels.entries())w.rotation.y=t*(i?5:-5);
    for(const [i,g] of flaps.entries())g.rotation.z=.095+contact*(1.12-.02*Math.abs(i-6))+.042*sin(i*.6+t*5);
  };
}
function bath(parent,f,l){
  const g=group(parent,22.01,0,lane),glass=new Figure(g),water=new Figure(g);
  g.name='Aerated glass bath';
  for(const s of sides){
    const z=s*1.834;
    glass.box(glint,0,2.21,z,7.79,3.52,.015);
    for(const y of [.462,3.947]){
      f.block(petrol,22.01,y,lane+z,8.217,.24,.284,.08);
      f.box(brass,22.01,y+.068,lane+z,8.224,.038,.303);
      for(let i=-8;i<=8;i++)oval(f,brass,22.01+i*.453,y-.031,lane+z+s*.137,.043);
    }
    for(const side of sides){
      const x=22.01+3.94*side;
      drum(f,bronze,x,.47,lane+z,.14,3.47);
      for(const y of [.6,3.53])drum(f,petrol,x,y,lane+z,.191,.28);
      drum(l,glint,x+.024*side,.94,lane+z+s*.125,.031,2.55);
      if(s>0)f.rod(cream,[x,.521,lane-z],[x,.521,lane+z],.061);
      if(s>0)f.rod(cream,[x,3.94,lane-z],[x,3.94,lane+z],.078);
    }
    for(let i=0;i<17;i++){
      const y=.823+i*.156;
      f.box(cream,18.58,y,lane+z*1.012,i%4?.12:.33,.023,.014);
    }
  }
  for(const side of sides){
    const x=22.01+3.97*side;
    f.rod(bronze,[x,4.084,lane-1.8],[x,4.084,lane+1.8],.091);
    for(let i=-2;i<=2;i++)drum(f,aqua,x,3.81,lane+i*.673,.17,.32,.104);
    instrument(f,x,4.53,lane+1.8,.378);
  }
  placard(parent,'02    /    TIDAL BATH',22.01,3.952,lane+2.025,4.478,.612);
  water.box(0x3dc3bf,0,1.435,0,7.82,1.93,3.62);
  transparent(water,0x39d5ce,.253);transparent(glass,0xc9fcff,.076);
  const top=new T.Mesh(new T.PlaneGeometry(7.806,3.61,38,15),
    new T.MeshPhongMaterial({color:0x77efde,transparent:true,opacity:.47,depthWrite:false,side:T.DoubleSide}));
  top.rotation.x=-PI/2;top.position.y=2.409;g.add(top);top.renderOrder=2;
  const pos=top.geometry.attributes.position.setUsage(T.DynamicDrawUsage);
  top.geometry.attributes.normal.setUsage(T.DynamicDrawUsage);
  return t=>{
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),z=pos.getY(i);
      pos.setZ(i,.042*sin(3*x+4*t)+.039*cos(5*z-x-4.6*t));
    }
    pos.needsUpdate=true;top.geometry.computeVertexNormals();
  };
}

function pressureLift(parent,f,l){
  const x=29,z=ramZ;
  const plunger=group(parent,x,0,z),m=new Figure(plunger);
  plunger.name='Rinse pressure lift';
  drum(m,wine,0,-.324,0,1.68,.274);
  drum(m,brass,0,-.108,0,1.69,.057);
  drum(m,petrol,0,-.051,0,1.64,.051);
  ribbon(m,[cream,red],0,.009,0,1.29,.313,32);m.finish();
  const bellows=group(parent,x,.127,z),b=new Figure(bellows);
  drum(b,nickel,0,0,0,.66,1);
  for(let i=0;i<13;i++){
    drum(b,i%2?wine:red,0,i/13,0,.843,.038,1.175);
    drum(b,rouge,0,i/13+.038,0,1.175,.038,.843);
  }
  b.finish();
  for(const side of sides){
    const u=x+side*1.91,v=z-.432;
    drum(f,bronze,u,.023,v,.119,9.23);
    drum(f,brass,u,.037,v,.321,1.127,.267);
    for(let k=0;k<14;k++)oval(l,k%3?light:glint,u+.095,1.69+.472*k,v,.049);
    for(const y of [1.22,5.61,8.85])drum(f,petrol,u,y,v,.236,.231);
  }
  drum(f,petrol,x,8.87,z,2.114,.285);
  ribbon(f,[cream,red],x,8.86,z,1.529,.514,48);
  drum(l,light,x,8.799,z,1.52,.084);
  parasol(f,x,9.27,z,2.29,1.57,sea);
  // Stand the enamel plate clear of the roof, including its scalloped eave.
  for(const s of sides){
    const u=x+1.43*s;
    f.rod(brass,[u,9,z+1.36],[u,9,z+2.62],.071);
    f.rod(petrol,[u,9.1,z+1.58],[u,9.26,z+2.62],.05);
  }
  placard(parent,'03    /    AIR MAIL',x,9.032,z+2.68,3.95,.67);
  return h=>{plunger.position.y=h;bellows.scale.y=Math.max(.014,h-.446);};
}
function* bypass(parent,f,l){
  const glass=new Figure(parent),n=128;
  let prev;
  for(let i=0;i<=n;i++){
    const s=i/n,point=detour.getPointAt(s),a=detour.getTangentAt(s);
    const {x,y,z}=point;
    const d=Math.hypot(a.x,a.z);
    const p=(u,v)=>[x+u*a.z/d,y+v,z-u*a.x/d];
    const at=(j,r)=>p(r*cos(j*PI/12),1.29+r*sin(j*PI/12));
    const rim=Array.from({length:24},(_,j)=>at(j,1.635));
    const runner=[p(-.98,0),p(.98,0),p(.94,-.104),p(-.94,-.104)];
    if(prev&&i>5){
      const opaque=i>=51&&i<=58||i>84&&i<=88;
      if(opaque)f.join(i%4<2?ivory:rouge,prev.rim,rim);
      else glass.join(glint,prev.rim,rim);
    }
    if(i>5){
      f.join(petrol,prev.runner,runner);
      for(const j of [0,1])f.rod(i%6<3?cream:rouge,prev.runner[j],runner[j],.052);
    }
    if(i===5||i>6&&i%8===0){
      for(let j=0;j<24;j++){
        f.rod(i%24===0?rouge:bronze,at(j,1.64),at(j+1,1.64),.078);
        if(!(j%4))oval(l,light,...at(j,1.706),.059);
      }
      if(i>0&&i<122&&!(i%16)){
        drum(f,bronze,x,y+2.94,z,.04,13.54-y-2.94);
        drum(f,brass,x,y+2.89,z,.19,.15);
      }
    }
    prev={runner,rim};
    if(i===40||i===80||i===120){flush(f,l);yield;}
  }
  transparent(glass,0xa3ddd9,.119);
}
function wind(parent,f,l){
  const spinners=[];
  for(const [i,x] of [18.5,16.73,14.96].entries()){
    const g=group(parent,x,0,-10.4,-PI/2),m=new Figure(g);
    const c=i===1?rouge:petrol;
    // A cantilever on the far side leaves a clear view from the aisle.
    m.block(c,1.613,1.254,0,.34,2.46,.78);
    for(const y of [.34,1.42,2.34])m.box(brass,1.613,y,0,.374,.069,.811);
    oval(m,brass,-1.616,2.472,0,.172,.094,.372);
    arch(m,[c],0,2.48,0,1.442,.347,.783);
    arch(m,[cream,cream,rouge,rouge],0,2.48,.396,1.451,.09,.05,40);
    m.finish();
    const rotor=group(g,0,4.729,.53),b=new Figure(rotor);
    f.rod(bronze,[x+.709,4.729,-10.4],[x-.519,4.729,-10.4],.862);
    f.rod(ink,[x-.512,4.729,-10.4],[x-.539,4.729,-10.4],.766);
    for(let j=0;j<7;j++){
      const wing=(r,a)=>[r*cos(a+j*tau/7),r*sin(a+j*tau/7),.047];
      b.tri(foam,wing(.122,0),wing(.694,.17),wing(.62,.78));
      b.tri(ivory,wing(.122,0),wing(.62,.78),wing(.16,.55));
    }
    oval(b,rouge,0,0,.127,.161);
    b.finish();spinners.push(rotor);
    for(let j=-4;j<=4;j++){
      const r=Math.sqrt(.707**2-(j*.16)**2);
      f.rod(nickel,[x-.741,4.729-r,-10.4+j*.16],[x-.741,4.729+r,-10.4+j*.16],.018);
    }
    for(let j=-3;j<=3;j++)drum(l,glint,x,3.15,-10.4+j*.257,.082,.4,.13);
    f.box(bronze,x,3.795,-10.4,.67,.533,1.49);
  }
  placard(parent,'04    /    BLOW DRY',16.76,3.69,-11.95,4.86,.627,PI);
  return t=>spinners.forEach((s,i)=>s.rotation.z=t*(i%2?8:-8));
}
function suds(parent){
  const batch=new T.InstancedMesh(new T.SphereGeometry(1,8,5),
    new T.MeshBasicMaterial({color:0xe0fff7,depthWrite:false,transparent:true,opacity:.656}),262);
  batch.frustumCulled=false;
  batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
  parent.add(batch);
  const m=new T.Matrix4(),frac=x=>x-Math.floor(x);
  return (t,agitate)=>{
    for(let i=0;i<batch.count;i++){
      const a=frac(i*.3702),s=frac(i*.6211),r=.023+.062*frac(i*.776);
      if(i<144){
        const h=frac(i*.491+t*(.44+s*.38));
        const size=r*(.47+h+agitate*.35);
        m.makeScale(size,size,size).setPosition(18.35+7.37*a+.076*sin(7*t+i),.586+h*1.85,lane+3.32*(s-.5));
      }else if(i<199){
        const u=frac(s+1.22*t);
        m.makeScale(.023,.113,.018).setPosition(13.68+.246*sin(a*17),3.68-u*3.04,lane+(a-.5)*2.87);
      }else if(i<238){
        const h=frac(a+t*2);
        m.makeScale(.128,.024,.025).setPosition(18.79-5.95*h,.69+2.15*s,-10.4+.94*sin(i*2.614+h*2));
      }else{
        const h=frac(a+t*.7);
        m.makeScale(r,r,r).setPosition(15.61+sin(i+t),.69+h*2.32,lane+1.28*cos(i));
      }
      batch.setMatrixAt(i,m);
    }
    batch.instanceMatrix.needsUpdate=true;
  };
}
function* patrons(parent){
  const cast=makeCast([],new Set());
  const order=[['zebra',1.01],['pig',1.09],['sheep',1.18],['doe',1.11],['dairy',.96],
    ['bison',.91],['camel',.86],['horse',1.02],['stag',.92]];
  const riders=[];
  for(const [kind,scale] of order){
    const body=cast(parent,kind,[0,0,0],scale,0,'walker');
    const head=body.getObjectByName('Head'),legs=body.children.filter(o=>o.userData.step);
    riders.push({body,head,legs,jump:rinseJump(body,legs,head),phase:riders.length*.604});
    if(riders.length%2===0)yield;
  }
  return (t,{id,pose:p,age,tail})=>{
    const rider=riders[id],{body,head,legs}=rider;
    const run=age<0?.16:.58,gait=p.stride+.71*p.swim;
    const distance=Math.hypot(p.x-body.position.x,p.z-body.position.z);
    const span=strideLength(legs,run);
    if(gait&&distance<2)rider.phase+=2*Math.PI*distance/(body.scale.x*span);
    const bob=.013*gait*(1-Math.cos(2*rider.phase));
    body.position.set(p.x,p.y+bob,p.z);
    body.rotation.set(p.pitch,p.a,p.roll,'YXZ');
    if(head)head.rotation.set(.062*sin(t*2.36+id)-.23*p.swim,.127*sin(t*1.52+id),.051*cos(2*t+id));
    if(!rider.jump(p,tail))herdFeet(legs,body.name,rider.phase,gait,run,bob,span);
  };
}
export function* rinseWorks(parent){
  const f=new Figure(parent),l=new Figure(parent);
  const signal=yield* entrance(parent,f,l);flush(f,l);yield;
  const tunnel=prop(parent,'Wash chute'),rims=new Figure(tunnel),lamps=new Figure(tunnel);
  yield* bypass(tunnel,rims,lamps);finish(rims,lamps);yield;
  const machines=new Map();
  const machine=(label,build)=>{
    const g=prop(parent,label),frame=new Figure(g),lit=new Figure(g);
    machines.set(build,g);
    const run=build(g,frame,lit);finish(frame,lit);return run;
  };
  const brush=machine('Shampoo rollers',shampoo);yield;
  const pool=machine('Bath',bath);yield;
  const lift=machine('Pressure lift',pressureLift);yield;
  const dry=machine('Dryer',wind);yield;
  const foamUp=suds(parent),passenger=yield* patrons(parent);yield;
  for(const [x,z,c] of [[13.3,-1.6,rouge],[27,-1,petrol]]){
    const f=new Figure(prop(parent,'Soap tank'));
    drum(f,wine,x,.04,z,1.23,.247);
    drum(f,c,x,.276,z,1.103,3.32);
    for(const y of [.469,.62,3.44])drum(f,cream,x,y,z,1.118,.062);
    oval(f,c,x,3.59,z,1.102,.53,1.102,24,6,0);
    instrument(f,x,2.16,z+1.06,.637);f.finish();
  }
  const coil=[[13.3,4.07,-1.6],[12.04,6.71,-1.6],[11.77,9.68,-1.6],[13.12,11.4,-1.6]];
  for(let i=0;i<=54;i++)coil.push([14.12+i*.197,11.23+1.03*cos(i*PI/9),-1.6+sin(i*PI/9)]);
  hose(f,[cream,rouge],.159,[...coil,[26.87,11.3,-1],[27,8.86,-1],[27,4,-1]],126);
  for(const side of sides){
    const z=side*13.61;
    hose(f,[sea,cream],.184,[[1.41,13.39,z],[2.21,8.3,z],[6.41,7.35,z],[28.9,7.35,z],[32.42,6.1,z],[32.42,.08,z]],54);
  }
  floorShade(machines.get(shampoo),.038,[[14.71,6.3,5.4,3.4]]);
  floorShade(machines.get(bath),.038,[[22.3,6.3,8.6,3.4]]);
  floorShade(machines.get(wind),.038,[[17.4,-10.4,7,3.4]]);
  floorShade(machines.get(pressureLift),.038,[[28.8,3.2,3,3]]);
  floorShade(parent,.038,[[33.74,0,3.68,16.7,.44]]);
  finish(f,l);
  const idle=washQueue();
  let last=0;
  return (t,data)=>{
    if(!data?.line)idle.advance(Math.max(0,Math.min(t-last,.16)));
    last=t;
    let h=bed,flap=0,ripple=0;
    function sense(p){
      // Keep following the ram clock after its passenger has left the platform.
      h=Math.max(h,ramHeight(p.t));
      if(Math.abs(p.z-lane)<.5)flap=Math.max(flap,1-T.MathUtils.smoothstep(Math.abs(p.x-12.08),.71,1.74));
      ripple=Math.max(ripple,p.swim);
    }
    for(const animal of (data?.line||idle).entries){
      sense(animal.pose);passenger(t,animal);
    }
    if(data?.bathing)sense(data.bathing);
    signal(data?.bathing);
    brush(t,flap);pool(t);dry(t);lift(h);foamUp(t,ripple);
  };
}
