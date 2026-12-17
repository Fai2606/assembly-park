import {prop} from './prop.js';
import * as T from '../vendor/three.module.min.js';
import {midwayKeys,midwayZ} from './decks.js?v=45';
import {treadle} from './treadles.js?v=54';
import {Figure,group,finish,flush,drum,oval,sign,parasol,arch,performer,
  navy,ink,petrol,sea,foam,red,wine,salmon,cream,lemon,ivory,bronze,light,sides,sin,cos,PI,tau} from './works.js?v=54';

const brass=0xcf9851,claret=0x993943,dark=0x244c4c,leaf=0x477962;
const {smoothstep}=T.MathUtils;
const point=(x,y,z,r,a)=>[x+r*cos(a),y+r*sin(a),z];
function wheel(g){
  const support=prop(g,'Midway wheel'),f=new Figure(support);
  const x=-5.68,y=3.891,z=-2.91,r=2.88;
  for(const s of sides){
    for(const k of sides){
      f.rod(cream,[x+k*1.76,.31,z+s*.927],[x,y,z+s*.456],.134,.079);
      f.rod(brass,[x+k*1.74,.38,z+s*.931],[x-k*.92,1.96,z+s*.716],.034);
    }
    f.rod(petrol,[x,y,z],[x,y,z+s*.648],.256);
  }
  f.finish();
  const rim=group(support,x,y,z),m=new Figure(rim),bulbs=new Figure(rim),cars=[];
  // The gondolas hang vertically as the rim spins.
  rim.name='Midway · wheel';
  for(const s of sides){
    const p=(i,radius)=>point(0,0,s*.353,radius,i*PI/32);
    for(let i=0;i<64;i++){
      m.rod(red,p(i,r),p(i+1,r),.064);
      m.rod(cream,p(i,r-.33),p(i+1,r-.33),.028);
      m.rod(brass,p(i,r),p(i+1,r-.33),.016);
      if(!(i%2))oval(bulbs,light,...p(i,r-.317),.047);
      if(!(i%4)){
        m.rod(ivory,p(i,0),p(i,r),.029);
        m.rod(brass,p(i,.921),p(i+4,r-.35),.015);
      }
    }
    m.rod(wine,[0,0,s*.34],[0,0,s*.667],.48,.376);
    oval(bulbs,light,0,0,s*.7,.114);
  }
  for(let j=0;j<16;j++){
    const car=group(rim,...point(0,0,0,r,tau*j/16)),c=new Figure(car);
    const tint=[sea,claret,lemon,foam][j%4];
    for(const s of sides)c.rod(bronze,[s*.191,-.35,0],[0,0,0],.014);
    c.block(tint,0,-.454,0,.622,.245,.523,.38);
    c.block(cream,0,-.354,0,.636,.052,.532,.24);
    c.rod(bronze,[0,0,-.384],[0,0,.384],.054);
    c.finish();cars.push(car);
  }
  finish(m,bulbs);
  return turn=>{
    rim.rotation.z=turn;
    for(const car of cars)car.rotation.z=-turn;
  };
}
function* railway(g,f,l){
  // The low straight passes through a real vaulted tunnel. Returning
  // high over the same valley, trains cross their first climb twice.
  const route=new T.CatmullRomCurve3([
    [-8.3,1.48,4.31],[-6.9,1.29,4.48],[-2.65,1.29,4.48],[.28,1.68,4.22],
    [3.93,4.18,3.71],[6.35,5.008,3.15],[8.36,3.59,1.4],[8.81,1.53,-1.41],
    [7.26,1.27,-4.22],[3.7,2.4,-5.16],[.57,4.37,-3.67],[.44,5.72,.13],
    [2.77,6.055,1.68],[5.32,4.84,-.21],[4.21,3.15,-2.62],[1.08,2.67,-2.03],
    [-1.96,2.316,1.35],[-5.02,2.65,1.71],[-8.51,3.18,1.39],[-9.23,2.38,2.96]
  ].map(p=>new T.Vector3(...p)),true);
  route.arcLengthDivisions=1000;
  const n=284,axis=new T.Vector3(),pos=axis.clone();
  function at(i,s=0,h=0){
    route.getPointAt(i/n,pos);route.getTangentAt(i/n,axis);
    const d=Math.hypot(axis.x,axis.z);
    return [pos.x+s*axis.z/d,pos.y+h,pos.z-s*axis.x/d];
  }
  for(let i=0;i<n;i++){
    if(i>0&&i%64===0)yield;
    for(const s of sides)f.rod(red,at(i,s*.244),at(i+1,s*.244),.048);
    f.rod(wine,at(i,0,-.128),at(i+1,0,-.128),.074);
    if(i%2===0)f.rod(cream,at(i,-.323,-.044),at(i,.323,-.044),.033);
    if(i%5===0)oval(l,light,...at(i,0,-.169),.043);
    if(i%9)continue;
    const [x,y,z]=at(i);
    if(z>3.8&&x>-7.36&&x< -2.41)continue;
    // Do not put a column through a lower section of the railway.
    let free=true;
    for(let j=0;j<n;j+=2){
      const [u,h,v]=at(j);
      if(h<y-.83&&Math.hypot(u-x,v-z)<1.17){free=false;break;}
    }
    if(!free)continue;
    const base=[x,.064,z];
    drum(f,brass,x,.046,z,.171,.189);
    f.rod(petrol,base,[x,y-.08,z],.072);
    for(const s of sides)f.rod(bronze,[x,y*.61,z],at((i+3*s+n)%n,0,-.126),.032);
  }
  flush(f,l);yield;
  const tunnel=group(g,-4.91,0,4.48,PI/2),m=new Figure(tunnel);
  // Leave the front arcade open at carriage height. From the controls,
  // a passing train flickers between the piers under the vault.
  const p=(a,r,b)=>[r*cos(a),1.89+r*sin(a),b];
  for(const s of sides){
    m.box(dark,s*1.226,.624,0,.512,.694,4.83);
    m.box(brass,s*1.226,.994,0,.544,.049,4.83);
    arch(m,[cream,claret],0,1.89,s*2.462,.901,.452,.151,18);
    m.box(claret,s*1.114,1.087,s*2.45,.409,1.607,.168);
    for(let j=0;j<14;j++)oval(m,brass,...p(j*PI/13,1.18,s*2.563),.04);
    const z=4.48+s*1.229;
    for(let i=0;i<6;i++){
      const x=-7.26+i*.94;
      f.box(petrol,x,1.45,z,.181,.89,.466);
      f.box(cream,x,1.486,z,.219,.068,.532);
      if(i===5)break;
      arch(f,[ivory],x+.47,1.52,z,.367,.098,.449,12);
      oval(l,light,x+.47,1.81,z+s*.182,.051);
    }
    f.box(dark,-4.91,1.974,z,4.81,.192,.517);
    f.box(brass,-4.91,2.043,z+s*.265,4.82,.045,.039);
  }
  arch(m,[dark],0,1.89,0,.98,.192,4.821,32);
  for(let i=0;i<7;i++)arch(m,[leaf],0,1.89,i*.637-1.907,1.165,.217,.511,20);
  m.finish();
  const train=Array.from({length:7},(_,i)=>{
    const car=group(g),b=new Figure(car);
    car.name='Midway · coach '+i;
    b.block(i%2?ivory:claret,0,.173,0,.571,.234,.64,.18);
    b.block(brass,0,.286,0,.588,.046,.663,.16);
    b.block(petrol,0,.36,-.218,.535,.148,.078,.39);
    for(const s of sides){
      for(const d of sides)b.rod(navy,[.202*s,.061,.181*d],[.272*s,.061,.181*d],.079,.079,10);
      oval(b,i%2?red:lemon,.12*s,.38,0,.087);
    }
    b.finish();return car;
  });
  return laps=>train.forEach((car,i)=>{
    const u=(laps+.134-i*.804/route.getLength()+1)%1;
    route.getPointAt(u,car.position);route.getTangentAt(u,axis);
    car.rotation.set(-Math.asin(axis.y),Math.atan2(axis.x,axis.z),0,'YXZ');
  });
}
function harbourLight(g,f,l,x,y,z){
  // A tiny rotating Fresnel lantern on the bluff under the high rail.
  for(let j=0;j<4;j++)drum(f,j%2?ivory:claret,x,y+.296*j,z,.404-.037*j,.296,.367-.037*j,16);
  for(const j of [-1,1])f.box(ink,x+.153*j,y+.765,z+.263,.066,.161,.039);
  drum(f,navy,x,y+1.184,z,.388,.079);
  drum(l,light,x,y+1.263,z,.199,.313);
  for(let i=0;i<6;i++)drum(f,bronze,x+.22*sin(i*PI/3),y+1.263,z+.22*cos(i*PI/3),.014,.313);
  drum(f,claret,x,y+1.576,z,.327,.27,.024);
  oval(f,brass,x,y+1.87,z,.063);
  const beam=group(g,x,y+1.42,z),b=new Figure(beam),lens=new Figure(beam);
  lens.rod(brass,[0,0,.174],[0,0,.274],.134,.149,16);
  oval(b,0xfff0c8,0,0,.264,.119,.115,.073);
  finish(lens,b);
  return beam;
}
function town(g,f,l){
  // The painted island has a continuous ferry channel around the edge.
  f.block(0x54998e,0,-.132,0,21.23,.304,14.32,.097);
  f.block(0xc9b381,0,.092,-.013,19.697,.148,11.82,.126);
  f.block(0x699071,0,.21,-.044,19.26,.157,11.475,.12);
  for(const [x,z,r,h] of [[-7.91,-4.47,1.16,.95],[-3.38,-4.61,1.18,1.41],[7.62,-3.192,1.19,.754],[6.115,3.933,1.63,1.91]]){
    for(let j=0;j<4;j++)drum(f,j%2?leaf:0x719461,x,.246+j*h*.25,z,r*(1-j*.186),h*.255,r*(.904-j*.186));
  }
  const beacon=harbourLight(g,f,l,6.115,2.1655,3.933);
  for(let i=0;i<44;i++){
    const x=-8.9+17.63*((i*.61)%1),z=i%2?-5.45+(i%7)*.16:5.26+(i%3)*.113;
    const h=.371+.41*(i%5)/4;
    if((z<0&&x>2)||(z>0&&x< -1.5))continue;
    drum(f,bronze,x,.273,z,.032,h*.5,.032,7);
    drum(f,i%3?dark:petrol,x,.258+h*.21,z,.183,h,.012,10);
  }
  const stalls=[[-7.22,-.55],[-6.04,-.6],[-4.85,-.61],[-3.64,-.65],
    [-1.67,-4.64],[-.531,-4.65],[.63,-4.65],[1.78,-4.65],[6.57,-1.42],[7.21,.057]];
  stalls.forEach(([x,z],i)=>{
    const c=[cream,claret,sea,salmon][i%4],h=.91+.3*(i%3);
    f.block(c,x,.29+h/2,z,.96,h,.996,.071);
    f.box(navy,x,.29+h,z,1.025,.106,1.034);
    f.box(cream,x,.36+h,z,.982,.069,.975);
    for(let j=-1;j<=1;j++)for(let k=0;k<2;k++){
      l.box((i+k)%3?light:foam,x+.23*j,h-.263+.27*k,z+.506,.118,.169,.024);
    }
    for(let j=-3;j<=3;j++)f.box(j%2?cream:red,x+j*.137,.779,z+.571,.137,.061,.269);
    f.box(navy,x,.459,z+.504,.164,.343,.026);
  });
  // Clockwork bandstand and a slow ring of carousel mounts.
  const rot=group(g,3.51,.304,.091),base=new Figure(rot);
  drum(base,wine,0,0,0,1.46,.171);
  drum(base,cream,0,.171,0,1.497,.067);
  drum(base,petrol,0,.237,0,.265,1.46);
  for(let i=0;i<8;i++){
    const a=i*PI/4,x=sin(a),z=cos(a);
    drum(base,brass,x,.176,z,.021,1.546,.021,6);
    const h=performer(rot,i%2?'horse':'zebra',.196,i).body;
    h.position.set(x,.371,z);h.rotation.y=a+PI/2;
  }
  parasol(base,0,1.683,0,1.571,1.13);base.finish();
  const boats=[];
  for(let i=0;i<4;i++){
    const boat=group(g),m=new Figure(boat);
    m.form(i%2?wine:navy,0,0,0,[[0,.347,.92],[.139,.494,1.144],[.19,.471,1.149]],.442);
    m.block(cream,0,.253,.057,.37,.162,.54);
    m.box(petrol,0,.273,.332,.324,.069,.017);
    drum(m,red,0,.304,-.13,.056,.232);
    m.finish();boats.push(boat);
  }
  const route=new T.CatmullRomCurve3([[-9.5,6.611],[0,6.654],[9.4,6.596],[10.136,5.413],[10.154,-5.432],
    [9.395,-6.559],[0,-6.569],[-9.42,-6.61],[-10.13,-5.38],[-10.122,5.41]].map(([x,z])=>new T.Vector3(x,.029,z)),true);
  const tangent=new T.Vector3();
  return t=>{
    rot.rotation.y=t*.433;
    beacon.rotation.y=t*2.34;
    for(const [i,b] of boats.entries()){
      const u=(t*.029+i/4)%1;route.getPointAt(u,b.position);
      route.getTangentAt(u,tangent);b.rotation.y=Math.atan2(tangent.x,tangent.z);
    }
  };
}

function fireworks(g){
  const burst=new T.InstancedMesh(new T.SphereGeometry(1,7,4),new T.MeshBasicMaterial(),432);
  const mat=new T.Matrix4(),origin=new T.Color();
  burst.frustumCulled=false;burst.name='Midway · fireworks';g.add(burst);
  const palette=[0xffc665,0xe84838,0x8dead3,0xffdfb3,0xf28d75,0xfaf1d3];
  let last=-1;
  return t=>{
    burst.visible=t>=0&&t<5.14;
    if(!burst.visible)return;
    const start=Math.floor(t/.574);
    for(let i=0;i<432;i++){
      const k=i%144,j=start-Math.floor(i/144);
      const a=t-j*.574,life=Math.max(0,a-.461),b=k*2.399963,dy=(k%48)/23.5-1;
      const v=Math.sqrt(1-dy*dy),r=(2.731+.32*sin(j))*(1-Math.exp(-life*2.89));
      const w=(j<0||j>6)?0:a<.461?k<6?.101:0:.082*(1-smoothstep(life,.51,1.235));
      const x=6.13*sin(j*2.063),h=8.34+1.131*cos(j*2.15);
      const y=life?h+r*dy-.912*life*life:1+(h-1)*a/.461;
      burst.setMatrixAt(i,mat.makeScale(w,w*1.254,w).setPosition(x+v*r*cos(b),y,-6.96+v*r*sin(b)));
      if(last!==start)burst.setColorAt(i,origin.set(palette[(j+12+(k%6?0:3))%6]));
    }
    burst.instanceMatrix.needsUpdate=true;
    if(last!==start)burst.instanceColor.needsUpdate=true;
    last=start;
  };
}
export function* pocketPark(parent){
  const g=group(parent,17.5,1.107,-2.174),f=new Figure(g),l=new Figure(g);
  g.name='Midway · working model';
  for(const [y,w,d,h,c] of [[-.927,21.122,14.24,.281,navy],[-.543,21.36,14.338,.655,petrol],
    [-.183,21.632,14.6,.142,brass],[-.102,21.761,14.61,.096,cream]]){
    f.block(c,0,y,0,w,h,d,.079);
  }
  for(const s of sides)for(let i=-31;i<=31;i++){
    const x=.308*i;
    f.box(i%3?sea:foam,x,-.529,7.18*s,.125,.47,.052);
    if(i%2===0)oval(l,light,x,-.094,s*7.322,.042);
  }
  yield;
  const turn=wheel(g);yield;
  const run=yield* railway(g,f,l);yield;
  const boats=town(g,f,l),burst=fireworks(g);yield;
  const keys=['WHEEL','COASTER','FIREWORKS'].map((label,i)=>{
    const x=midwayKeys[i];
    sign(g,label,x-17.5,-.533,7.244,3.343,.56,0,'#622736');
    return {duration:[5,8.3,5.14][i],show:treadle(parent,x,midwayZ,label,[sea,wine,0xc17d31][i]),down:false,age:60};
  });
  finish(f,l);
  // Integrate a trapezoidal speed curve analytically. Every run parks
  // on its exact mark even if a frame crosses the end of the brake ramp.
  function progress(t,d,a,b){
    if(t>=d)return 1;
    const span=d-(a+b)/2;
    if(t<a)return t*t/(2*a*span);
    if(t>d-b)return 1-(d-t)**2/(2*b*span);
    return (t-a*.5)/span;
  }
  let contacts=0,cycles=0,halfTurns=0;
  return (dt,t,plates)=>{
    for(const [i,key] of keys.entries()){
      const plate=plates?.[i].plate,hit=!!plate?.lit;
      if(hit&&!key.down&&key.age>=key.duration){
        contacts++;key.age=0;
        if(i===0)halfTurns++;
        if(i===1)cycles++;
      }
      key.down=hit;
      key.age+=dt;
      key.show(plate);
    }
    const laps=cycles-1+progress(keys[1].age,keys[1].duration,.69,.92);
    turn(PI*(halfTurns-1+progress(keys[0].age,keys[0].duration,.35,1.46)));
    run(laps);boats(t);burst(keys[2].age);
    return {contacts,laps};
  };
}
