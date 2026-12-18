import {displayFood} from './food-attention.js';
import {tableService,saucer} from './shop-meal.js';
import {panels} from './service-walls.js?v=57';
import {dairyCollar} from './menagerie.js?v=54';
import * as T from '../vendor/three.module.min.js';
import {Figure,group,finish,drum,oval,hose,arch,coin,ribbon,checks,performer,panel,sign,floorShade,
        sin,cos,PI,tau,sides,navy,ink,petrol,sea,foam,red,wine,salmon,cream,lemon,bronze,light} from './scenics.js?v=54';
import {register,feature,lettering} from './shop-counter.js?v=56';
import {mobile} from './mobile.js?v=43.6';

const brass=0xe3b05e,blue=0x204867,claret=0x922e39,walnut=0x61342b,pine=0x18463f;
const {abs,hypot}=Math,{smootherstep:ease}=T.MathUtils;
const pulse=(u,a,b,c,d)=>ease(u,a,b)*(1-ease(u,c,d));
const disk=(f,c,x,y,z,r,d=.04,n=20)=>f.rod(c,[x,y,z-d],[x,y,z],r,r,n);
function tile(f,c,x,z,w,d,y=.008){
  const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],p=[x-w/2,y,z+d/2],q=[x+w/2,y,z+d/2];
  f.tri(c,a,b,p);f.tri(c,p,b,q);
}

export {shell,service,tile,disk,pulse,pendant,brass};

// Only start a meal once the guest reaches the switch. Other trades can
// be triggered directly from anywhere in their usual interaction area.
function service(parent,{padZ,label,tint,duration,aisle,play,detail,meal}){
  const plate=feature(parent,0,padZ,tint);
  let time=0,started=-100;
  const distance=p=>hypot(p.x,p.z-padZ);
  function start(){
    if(time-started>=duration+(meal?.extra??0)){started=time;meal?.start();}
    return true;
  }
  return {
    meal,detail,counterSign:!!parent.userData.counterSign,
    padZ,plate,clear:(x,z)=>z<7.36&&aisle(x,z,.42),sight:(x,z)=>aisle(x,z,.126),
    title:p=>distance(p)<2.74?label:'Exit',
    action:p=>distance(p)<2.74&&start(),
    animate(t,p,coat,glasses){
      time=t;
      play(t,meal?meal.clock(t-started):t-started,Math.tanh(p.x*.39),coat,glasses,p);
    }
  };
}

// All three opening thresholds meet the same pavement. Only the joinery is
// shared. The narrow sorting room has a different span and a ribbed ceiling.
function shell(parent,half,wall,base,trim,floor,ceiling){
  const f=new Figure(parent),l=new Figure(parent);
  f.box(floor,0,-.062,0,half*2+.12,.124,17.86);
  f.box(ceiling,0,7.35,0,half*2,.22,17.8);
  for(let j=-3;j<=3;j++){
    f.box(trim,0,7.13,j*2.44,half*2,.22,.17);
    f.box(brass,0,7.002,j*2.44,half*2,.046,.066);
  }
  for(const s of sides){
    panels(parent.userData.windows?.[s],0,3.62,17.8,7.24,
      (u,y,w,h)=>f.box(wall,s*(half+.064),y,u,.128,h,w));
    f.box(base,s*(half-.052),.702,0,.104,1.404,17.8);
    for(const y of [.19,1.39,5.91,6.89]){
      f.box(trim,s*(half-.094),y,0,.192,.163,17.8);
      f.box(brass,s*(half-.162),y+.109,0,.116,.041,17.8);
    }
    for(let j=-4;j<=4;j++){
      const z=j*1.959;
      f.box(trim,s*(half-.13),.782,z,.068,.977,1.661);
      f.box(base,s*(half-.178),.782,z,.041,.871,1.55);
      for(const k of sides)l.box(light,s*(half-.16),6.417,z+.419*k,.062,.04,.757);
    }
  }
  panels(parent.userData.windows?.[0],0,3.62,half*2,7.24,
    (u,y,w,h)=>f.box(wall,u,y,-8.94,w,h,.14));
  for(const y of [.17,1.39,5.91,6.93])f.box(trim,0,y,-8.78,half*2,.18,.21);
  finish(f,l);
}
function pendant(f,l,x,z,y,c,r){
  drum(f,brass,x,y+.16,z,.03,6.97-y,.03,7);
  drum(f,c,x,6.92,z,.159,.13,.232,12);
  oval(l,0xffe8b1,x,y,z,r*.76,r*.88,r*.76,12,7);
  drum(f,c,x,y+.054,z,r,.221,r*.45,18);
  drum(f,brass,x,y+.033,z,r*1.015,.038,r*1.013,18);
  drum(f,brass,x,y+.27,z,r*.329,.17,r*.208,12);
}
function parcel(f,x,y,z,w,h,d,color){
  f.box(color,x,y+h/2,z,w,h,d);
  f.box(cream,x,y+h/2,z,.049,h+.016,d+.017);
  f.box(cream,x,y+h/2,z,w+.015,h+.025,.048);
  f.box(cream,x-w*.24,y+h*.6,z+d*.5+.009,w*.294,h*.394,.015);
  f.box(walnut,x-w*.245,y+h*.614,z+d*.5+.019,w*.19,.025,.011);
}
function pigeonholes(parent,x,z,yaw,n){
  const p=group(parent,x,0,z,yaw),f=new Figure(p);
  const w=n*.91;
  f.box(0x442b26,0,2.47,0,w,4.3,.16);
  for(let j=0;j<=6;j++){
    const y=.41+j*.694;
    f.box(0x98533b,0,y,.38,w+.08,.106,.75);
    f.box(brass,0,y+.047,.757,w+.094,.023,.027);
    if(j===6)break;
    for(let i=0;i<n;i++){
      const u=(i-(n-1)/2)*.91,k=i+5*j;
      if(k%4===1||k%4===2){
        for(let a=0;a<2+k%3;a++){
          f.box([cream,0xd2bda4,0xfff6dd][a%3],u+.07*sin(k+a),y+.092+a*.083,.46,.635,.076,.44);
        }
      }else if(k%7)parcel(f,u,y+.053,.403,.661,.401+.081*sin(k),.521,k%3?0xbf824b:0x67a6a2);
      f.box(brass,u,y,.777,.319,.115,.041);
      f.box(cream,u,y,.801,.21,.072,.021);
    }
  }
  for(let i=0;i<=n;i++)f.box(walnut,(i-n/2)*.91,2.49,.382,.078,4.19,.77);
  f.box(blue,0,.204,.38,w+.134,.408,.83);
  f.box(blue,0,4.704,.38,w+.144,.168,.87);
  finish(f);
}
function letter(f,x,y,z,r){
  f.block(cream,x,y,z,r*1.254,r*.82,.119,.057);
  for(const s of sides){
    f.rod(blue,[x+s*r*.6,y+r*.38,z+.067],[x,y-.043*r,z+.067],.018);
    f.rod(bronze,[x+s*r*.6,y-r*.39,z+.067],[x+s*r*.244,y+.103*r,z+.067],.013);
  }
  disk(f,red,x,y-r*.045,z+.101,r*.103);
}
function pillar(f,x,z){
  drum(f,blue,x,0,z,.561,.24,.495);
  drum(f,red,x,.24,z,.488,1.791);
  for(const y of [.28,1.463,1.88,2])drum(f,wine,x,y,z,.529,.059);
  drum(f,red,x,2.035,z,.583,.18,.35);
  oval(f,brass,x,2.241,z,.091);
  f.box(ink,x,1.684,z+.473,.56,.151,.042);
  f.box(brass,x,1.799,z+.49,.62,.046,.11);
  f.box(brass,x,1.011,z+.484,.496,.607,.056);
  f.box(cream,x,1.011,z+.513,.43,.541,.019);
  for(let i=0;i<4;i++)f.box(i?blue:red,x,1.164-i*.104,z+.528,i?.31:.25,.028,.012);
}
function airMailStripe(f,s,y){
  for(let j=0;j<45;j++){
    const z=-8.782+.39*j,c=[red,cream,blue,cream][j%4],x=s*3.976;
    const a=[x,y,z],b=[x,y,z+.391],d=[x,y+.37,z+.263],e=[x,y+.37,z+.654];
    f.tri(c,a,b,d);f.tri(c,b,d,e);
  }
}

export function* post(parent){
  shell(parent,4.02,0xf1cba0,blue,red,0xe8d8b9,0xabbec2);
  const f=new Figure(parent),l=new Figure(parent);
  checks(f,0xa5bbb4,7.92,17.8,0,0,.003,.68);
  for(const s of sides){
    airMailStripe(f,s,5.32);
    tile(f,blue,s*1.452,3.1,.135,11.59);
    tile(f,red,s*1.317,3.1,.04,11.59);
    for(let j=-1;j<=1;j++)pendant(f,l,s*2.651,1.53+4.74*j,4.52,blue,.41);
    pigeonholes(parent,s*3.76,1.13,-s*PI/2,7);
    pillar(f,s*2.83,6.01);
  }
  pigeonholes(parent,0,-8.47,0,8);
  // The route clocks are set to local times across the park.
  for(let j=-1;j<=1;j++){
    const x=j*2.31,y=5.819;
    disk(f,blue,x,y,-8.04,.79,.21,32);disk(f,brass,x,y,-7.985,.716,.064,32);
    disk(f,cream,x,y,-7.942,.656,.049,32);
    for(let k=0;k<12;k++){
      const a=k*PI/6;
      f.rod(blue,[x+.523*sin(a),y+.523*cos(a),-7.93],[x+.598*sin(a),y+.598*cos(a),-7.93],.026);
    }
    f.rod(red,[x,y,-7.906],[x+.403,y+.351,-7.906],.022);
    f.rod(ink,[x,y,-7.89],[x+.367*sin(2*j+.7),y+.367*cos(2*j+.7),-7.89],.035);
    disk(f,brass,x,y,-7.842,.064);
    sign(parent,['LAGOON','MIDWAY','MOON'][j+1],x,4.71,-7.44,1.901,.377);
  }
  finish(f,l);yield;
  const desk=new Figure(parent),lit=new Figure(parent);
  desk.block(blue,0,.67,-3.29,6.87,1.34,1.52,.07);
  for(let j=-3;j<=3;j++){
    const x=j*.927;
    desk.box(0x46718a,x,.678,-2.528,.863,.942,.064);
    desk.box(blue,x,.678,-2.482,.774,.854,.033);
    if(abs(j)===3)letter(desk,x,.67,-2.39,.609);
  }
  desk.block(walnut,0,1.367,-3.29,7.012,.176,1.73,.083);
  desk.box(brass,0,1.348,-2.412,6.92,.049,.034);
  sign(parent,'P A R   A V I O N',0,.708,-2.419,3.71,.693,0,'#952735');
  const till=register(parent,-2.552,1.46,-3.26);
  const goose=performer(parent,'goose',1.943);
  goose.body.position.set(-1.272,.016,-5.152);goose.body.rotation.y=.312;
  // A postal visor fitted to the crown, following the goose's head joint.
  const cap=new Figure(goose.head);
  drum(cap,blue,0,.667,.013,.15,.103,.17,16);
  drum(cap,red,0,.684,.013,.154,.026,.16,16);
  oval(cap,navy,0,.676,.098,.154,.013,.181,12,4);
  disk(cap,brass,0,.728,.17,.038,.018);
  finish(cap);
  const button=group(parent,-.714,1.46,-3.404),stamp=new Figure(button);
  drum(desk,brass,-.714,1.447,-3.404,.199,.176,.179);
  drum(stamp,blue,0,.107,0,.122,.235);oval(stamp,red,0,.348,0,.185,.074,.185);
  finish(stamp);
  // A chain hoist carries the letter by a brass clip around the gantry.
  const route=new T.CatmullRomCurve3([[.3,2.02],[.3,3.34],[.487,3.865],[1.172,4.141],[1.99,4.052],[2.46,3.59],[2.46,2.13]].map(([x,y])=>new T.Vector3(x,y,-3.054)));
  for(const offset of [-.114,.114]){
    const rail=route.getPoints(18).map(v=>[v.x+offset,v.y,-3.251]);
    hose(desk,[brass],.052,rail,32);
  }
  for(const x of [.3,2.46]){
    desk.block(red,x,1.682,-3.049,1.409,.44,.689,.162);
    desk.box(ink,x,1.903,-3.049,1.197,.023,.291);
    for(const s of sides)disk(desk,brass,x+.532*s,1.68,-2.669,.054);
  }
  for(let i=0;i<16;i++){
    const p=route.getPointAt(i/15);
    disk(lit,light,p.x,p.y,-3.195,.042);
  }
  const mail=group(parent),m=new Figure(mail);
  mail.name='Air mail carriage';
  letter(m,0,0,0,.82);m.box(brass,0,.31,0,.193,.117,.203);finish(m);
  for(const s of sides){
    const x=s*3.26;
    disk(desk,navy,x,3.12,-4.533,.451,.069);disk(desk,brass,x,3.12,-4.479,.362);
    drum(desk,blue,x,0,-4.798,.115,6.71);
    desk.rod(brass,[x,6.415,-4.798],[x,6.415,-4.156],.054);
    for(const h of [1.49,3.12,4.638,5.54])drum(desk,brass,x,h,-4.798,.184,.09);
    letter(desk,x,3.12,-4.381,.397);
    for(let j=0;j<3;j++)parcel(desk,x*.86,.012+.49*j,-5.53,1.02,.484,.828,[red,0xd89c58,sea][j]);
  }
  lettering(parent,'Air Mail','ASSEMBLY   PARK    /    EXPRESS',0,6.302,-4.155,6.62,1.084,'#203c55');
  finish(desk,lit);
  floorShade(parent,.019,[[0,-2.73,4.32,.964],[-2.83,6.01,.89,.87],[2.83,6.01,.89,.87]]);
  yield;
  return service(parent,{padZ:-.53,label:'Send a letter',duration:5.8,tint:red,
    aisle:(x,z,r)=>z> -2.415+r&&abs(x)<2.871-r&&!sides.some(s=>hypot(x-s*2.83,z-6.01)<.57+r),
    play(t,u,look){
      const peck=pulse(u,0,.51,.63,1.06),lift=ease(u,.574,4.37);
      goose.head.rotation.set(.053+.317*peck+.038*sin(t*2.06)*(1-peck),.316*look*(1-peck)+.52*sin(PI*lift),.067*sin(t*1.24));
      button.position.y=1.46-.114*pulse(u,.41,.527,.638,.791);
      till(pulse(u,.59,.88,1.61,1.97));
      route.getPointAt(lift,mail.position);
      mail.position.y-=.611*ease(u,4.24,4.75);
      mail.rotation.z=-.128*sin(lift*tau);
      if(u>=4.75){mail.position.x=.3;mail.position.y=1.414+.606*ease(u,4.75,5.57);}
    }
  });
}

const melon=0x87c7ac,raspberry=0xc73b55,pink=0xf49d9d,milk=0xffefd7;
const flavours=[0x9ed17e,0xffdf99,0xff8593,0x97594b,0x9dcfe2,0xf9b753];

function sundae(f,x,y,z,i){
  displayFood(f.parent,x,y+.63,z,1.5);
  drum(f,sea,x,y,z,.201,.128,.063,12);drum(f,milk,x,y+.116,z,.058,.111,.119,12);
  drum(f,sea,x,y+.201,z,.126,.247,.317,14);
  drum(f,brass,x,y+.431,z,.331,.037,.324,14);
  for(let j=0;j<3;j++)oval(f,flavours[(i+j)%6],x+(j-1)*.127,y+.502+.136*(j===1),z+.063*sin(3+j),.151,.151,.151,9,6);
  f.rod(0xd5974c,[x+.061,y+.564,z-.05],[x+.339,y+.973,z-.142],.052);
  oval(f,red,x,y+.804,z,.068,.068,.068,8,5);
}
function booth(parent,x,z,s){
  const p=group(parent,x,0,z,-s*PI/2),f=new Figure(p),l=new Figure(p);
  // A fluted ice-cream banquette in front of a shell-shaped mirror.
  f.box(0x73aaa4,0,2.371,.073,4.195,2.38,.15);
  disk(f,0xa0d7ce,0,3.516,.13,2.093,.097,32);
  for(let j=0;j<=10;j++){
    const a=j*PI/10;
    f.rod(brass,[0,3.52,.178],[2.08*cos(a),3.52+2.08*sin(a),.178],.025);
  }
  arch(f,[cream],0,3.516,.194,2.101,.158,.24,30);
  arch(l,[0xffedbd],0,3.516,.333,2.116,.045,.027,30);
  for(const d of sides){
    f.box(cream,d*2.18,2.28,.214,.164,2.481,.22);
    f.box(brass,d*2.18,2.28,.336,.042,2.481,.037);
  }
  disk(f,milk,0,3.525,.231,.758,.036,28);
  disk(f,pink,0,3.525,.27,.648,.049,24);
  for(const d of sides){
    const u=d*.211;
    disk(f,raspberry,u,3.408,.312,.202);
    f.rod(petrol,[u,3.502,.312],[.036,3.934,.312],.026);
  }
  f.block(raspberry,0,.434,.831,4.221,.781,1.324,.19);
  f.block(pink,0,.879,.834,4.217,.221,1.357,.28);
  for(let j=-6;j<=6;j++){
    const u=j*.315;
    f.block(j%2?raspberry:0xdf5166,u,1.586,.532,.314,1.61-.012*j*j,.475,.47);
  }
  for(const h of [.213,.632])f.box(brass,0,h,1.491,4.09,.037,.029);
  drum(f,petrol,0,0,2.281,.582,.126,.438);
  drum(f,brass,0,.1,2.281,.082,1.102,.106,12);
  drum(f,sea,0,1.14,2.281,.977,.112,1.014,28);
  drum(f,milk,0,1.24,2.281,1.016,.084,1.009,28);
  for(const d of sides){
    sundae(f,d*.441,1.324,2.221,d*s+2);
    const u=d*1.43;
    drum(f,petrol,u,0,2.32,.368,.108,.277,14);
    drum(f,brass,u,.1,2.32,.084,.573,.082,10);
    drum(f,petrol,u,.639,2.32,.454,.099,.439,16);
    drum(f,raspberry,u,.733,2.32,.441,.145,.412,16);
  }
  pendant(f,l,0,2.28,3.871,raspberry,.457);
  finish(f,l);
}
function caseOfGelato(parent){
  const p=group(parent,4.274,0,-3.514),f=new Figure(p),l=new Figure(p);
  f.block(sea,0,.559,0,4.915,1.117,1.67,.147);
  f.block(melon,0,1.121,0,5.015,.184,1.822,.156);
  for(let j=0;j<6;j++){
    const x=(j-2.5)*.777;
    displayFood(p,x,1.47,.47,1.2);
    f.box(cream,x,.62,.842,.638,.687,.042);
    disk(f,flavours[j],x,.614,.896,.254);
    f.block(cream,x,1.252,0,.756,.187,1.411,.13);
    f.block(0x9d7462,x,1.345,0,.686,.069,1.283,.141);
    for(let i=0;i<5;i++)oval(f,flavours[j],x,1.387,-.5+i*.25,.307,.165+.054*sin(i+j),.182,10,5);
    f.rod(navy,[x,1.437,-.421],[x+.188,1.892,-.576],.036);
    f.box(cream,x,1.545,.684,.49,.214,.03);
    for(let k=-1;k<=1;k++)f.box(k?navy:raspberry,x+.12*k,1.537,.702,.042,.098,.009);
  }
  for(const s of sides){
    drum(f,brass,s*2.398,1.182,.784,.039,.944,.039,9);
    drum(f,brass,s*2.398,1.182,-.709,.039,.944,.039,9);
  }
  f.box(milk,0,2.143,.034,4.997,.132,1.676);
  l.box(light,0,2.06,-.36,4.731,.071,.073);
  for(let i=0;i<13;i++){
    const x=(i-6)*.382;
    f.box(i%2?cream:pink,x,2.194,.93,.381,.25,.117);
    disk(f,i%2?cream:pink,x,2.091,.986,.189,.115,12);
  }
  finish(f,l);
}
// A waffle funnel guides each flavour into a separate place on the
// same porcelain dish. No second dessert is created for the handoff.
function waffle(f){
  drum(f,0xc68238,0,2.8,.231,.141,.817,.389,24);
  for(let i=0;i<10;i++)for(const s of sides){
    const at=k=>{
      const a=tau*i/10+k*s*.212,r=.143+k*.0414;
      return [r*sin(a),2.8+.136*k,.231+r*cos(a)];
    };
    for(let k=0;k<6;k++)f.rod(0xf4b963,at(k),at(k+1),.009,.009,5);
  }
  drum(f,brass,0,2.779,.231,.165,.09,.171);
}
function fountain(parent){
  const p=group(parent,0,.479,-3.273),f=new Figure(p),l=new Figure(p);
  for(const s of sides){
    const x=s*1.453;
    drum(f,sea,x,.745,-.67,.199,3.579);
    for(const y of [.813,1.713,3.694,4.144])drum(f,brass,x,y,-.67,.241,.087);
    f.rod(cream,[x,3.896,-.67],[x,3.896,-.31],.126);
    f.rod(brass,[x,3.884,-.306],[0,3.884,-.306],.079);
    f.box(brass,s*.232,.802,.613,.056,.076,2.49);
  }
  drum(f,petrol,0,3.891,-.661,1.476,.211);
  drum(f,brass,0,4.083,-.661,1.514,.096);
  drum(f,raspberry,0,5.498,-.661,1.501,.177,1.356);
  oval(f,cream,0,5.677,-.661,1.324,.391,1.324,22,4,0);
  drum(f,brass,0,5.974,-.661,.124,.678);
  const rack=group(p,0,4.167,-.661),m=new Figure(rack);
  rack.name='Flavour carousel';
  for(let j=0;j<3;j++){
    const a=j*tau/3,x=sin(a)*.882,z=cos(a)*.882;
    drum(m,flavours[j],x,.07,z,.498,1.18,.491);
    for(const y of [.047,1.209])drum(m,brass,x,y,z,.523,.102);
    for(let i=-1;i<=1;i++)drum(m,milk,x,.639+.094*i,z,.501,.042,.501,20);
  }
  for(let j=0;j<24;j++)oval(l,light,1.46*sin(j*tau/24),4.005,-.661+1.46*cos(j*tau/24),.055,.061,.055,7,4);
  drum(f,cream,0,3.677,.231,.312,.221,.404);
  drum(f,brass,0,3.617,.231,.331,.071,.347);
  finish(f,l);finish(m);
  const funnel=new Figure(p);waffle(funnel);finish(funnel);
  const cart=group(p,0,.813,.231),plate=new Figure(cart);
  cart.name='Sundae trolley';
  drum(plate,raspberry,0,0,0,.323,.059,.314);
  drum(plate,milk,0,.059,0,.301,.034,.286);
  drum(plate,brass,0,.093,0,.203,.065,.192);
  finish(plate);
  const {dish,china}=saucer(parent,'Ice cream saucer',raspberry);
  const sundae=group(china);sundae.name='Three scoops';
  const scoops=flavours.slice(0,3).map((color,i)=>{
    const q=group(sundae,0,0,0,i*tau/3),s=new Figure(q);
    oval(s,color,0,0,0,.097,.09,.097,16,8);
    for(let j=0;j<10;j++){
      const a=j*tau/10,x=.078*sin(a),z=.078*cos(a);
      oval(s,color,x,-.043,z,.023,.019,.024,8,4);
      if(j%2)s.rod(j%3?milk:raspberry,[x*.55,.08,z*.55],[x*.55+.016*cos(a),.078,z*.55-.016*sin(a)],.004);
    }
    finish(s);return q;
  });
  const meal=tableService(parent,{dish,china,ready:4.15,home:[-1.82,-1.05],color:raspberry,
    focus:()=>sundae.visible&&(scoops[2].visible?scoops[2]:scoops[1].visible?scoops[1]:scoops[0]),
    portion(n,bite){
      sundae.visible=n<2.52;
      scoops.forEach((q,i)=>q.visible=q.visible&&n<i+.52);
      bite.edge=.115;
      return .249;
    }});
  function dispense(u){
    rack.rotation.y=-tau/3*(ease(u,.833,1.472)+ease(u,1.85,2.49)+ease(u,5.93,6.981));
    cart.position.z=.231+1.333*pulse(u,2.998,3.956,5.96,6.974);
    dish.position.set(0,p.position.y+cart.position.y+.159,p.position.z+cart.position.z);
    scoops.forEach((q,i)=>{
      const a=.367+1.03*i,k=T.MathUtils.clamp((u-a)/.468,0,1);
      q.visible=u>a&&u<7.44;
      const r=.115*ease(k,0,.89),angle=i*tau/3;
      q.position.set(r*sin(angle),T.MathUtils.lerp(1.908,.159,k*k),r*cos(angle));
    });
  }
  return {meal,dispense};
}

export function* gelato(parent){
  shell(parent,8.3,0xf7b3a1,sea,milk,0xffe5c2,melon);
  const f=new Figure(parent),l=new Figure(parent);
  checks(f,0x88c8bd,16.6,17.799,0,0,.002,.864);
  const shade=[[0,-3.431,8.312,1.791]];
  for(const s of sides){
    tile(f,raspberry,s*2.283,2.978,.192,11.792);
    tile(f,cream,s*2.11,2.978,.111,11.792);
    for(const z of [.233,5.076]){
      booth(parent,s*7.901,z,s);shade.push([s*5.713,z,1.161,2.27]);
    }
    for(let j=0;j<8;j++){
      const x=s*(.486+j*.984);
      f.box(j%2?milk:pink,x,3.42,-8.541,.976,6.84,.112);
    }
    for(let j=-2;j<=2;j++){
      const x=s*4.974+j*.975;
      f.box(petrol,x,1.977,-8.175,.934,3.11,.433);
      for(let k=0;k<4;k++){
        const y=.619+.731*k;
        f.box(cream,x,y,-7.867,.964,.071,.614);
        drum(f,flavours[(j+2+k)%6],x,y+.055,-7.81,.222,.423,.269,12);
        drum(f,milk,x,y+.478,-7.81,.289,.065,.272,12);
        drum(f,brass,x,y+.232,-7.81,.256,.052,.26,12);
      }
    }
    for(const y of [.363,3.556])f.box(sea,s*4.975,y,-7.982,5.237,.183,1.107);
    panel(parent,s*5.079,4.843,-7.945,4.814,2.176,0,(c,w,h)=>{
      c.fillStyle='#a12c40';c.fillRect(0,0,w,h);
      c.strokeStyle='#ffd9a4';c.lineWidth=3;c.strokeRect(10,10,w-20,h-20);
      c.fillStyle='#ffefc3';c.textAlign='center';c.font='italic 70px Georgia';
      c.fillText(s<0?'Gelati':'Sorbetti',w/2,90);
      c.font='35px Georgia';c.textAlign='left';
      const list=s<0?['Pistacchio','Crema','Fragola']:['Limone','Mandarino','Amarena'];
      list.forEach((flavour,i)=>{
        const y=158+68*i;c.fillText(flavour,65,y);c.fillText('0'+(i+1),w-116,y);
        c.fillRect(w*.49,y-7,w*.26,2);
      });
    });
    pendant(f,l,s*3.543,-2.246,4.44,sea,.546);
  }
  // Radial stripes and the double ring of the terrazzo floor surround.
  for(let j=0;j<48;j++){
    const pt=(i,r)=>[sin(i*tau/48)*r,.012,1.461+cos(i*tau/48)*r];
    f.tri(j%2?cream:0xf5a29a,pt(j,1.88),pt(j+1,1.88),pt(0,0));
  }
  ribbon(f,[raspberry],0,.015,1.461,1.819,.111,48);
  ribbon(f,[milk,sea],0,.016,1.461,1.941,.139,48);
  finish(f,l);yield;
  caseOfGelato(parent);
  const bar=new Figure(parent);
  bar.block(raspberry,-2.513,.602,-3.532,8.511,1.204,1.699,.105);
  for(let i=-17;i<=17;i++){
    const x=-2.513+i*.237;
    drum(bar,i%2?pink:raspberry,x,.137,-2.695,.117,.976,.117,9);
  }
  for(const y of [.127,1.116])bar.box(brass,-2.513,y,-2.54,8.216,.059,.081);
  bar.block(cream,-2.513,1.201,-3.521,8.554,.162,1.89,.092);
  const till=register(parent,-5.954,1.282,-3.366);
  for(let j=0;j<3;j++)sundae(bar,-5.031+.691*j,1.282,-3.162,j+2);
  bar.block(sea,-3.62,.235,-5.902,3.756,.47,3.241,.089);
  bar.block(cream,-3.62,.483,-5.902,3.796,.066,3.326,.062);
  for(const s of sides){
    const x=s*6.938;
    for(let j=0;j<2;j++){
      const z=-4.721-1.204*j;
      drum(bar,foam,x,0,z,.504,1.289,.491);
      drum(bar,milk,x,1.282,z,.491,.248,.278);
      drum(bar,sea,x,1.512,z,.331,.113);
      for(const y of [.14,1.167])drum(bar,brass,x,y,z,.52,.048);
    }
  }
  finish(bar);yield;
  const cow=performer(parent,'dairy',1.952,1);
  cow.body.position.set(-3.62,.527,-6.074);cow.body.rotation.y=.447;
  dairyCollar(cow.body,raspberry,brass);
  const {meal,dispense}=fountain(parent);
  lettering(parent,'Bella Gelato','PISTACCHIO   /   CREMA   /   FRAGOLA',0,6.371,-2.208,6.31,1.142,'#b33149');
  floorShade(parent,.02,shade);
  return service(parent,{meal,padZ:1.461,label:'Order gelato',duration:7.5,tint:raspberry,
    aisle:(x,z,r)=>abs(x)<7.076-r&&z> -2.456+r&&
      !(abs(x)<.642+r&&z< -1.069+r)&&
      !(abs(x)>4.544-r&&(abs(z-.233)<2.121+r||abs(z-5.076)<2.121+r)),
    play(t,u,look){
      dispense(u);till(pulse(u,2.9,3.539,4.662,5.017));
      const serve=pulse(u,0,1.4,5.729,6.947);
      cow.head.rotation.set(.072+.127*sin(t*1.601)-serve*.29,.19*look+.31*serve,.084*sin(t*1.206));
    }
  });
}

const leather=[0xb04a39,0x356861,0xdaa253,0x6b8890,0x753047,0x94683d,0x2a4051,0xad7343];
// Only the edges of bindings need to project from the shelves. Tooling is
// drawn as flat gilt strips on the spine, including on the light renderer.
function stacks(parent,x,z,yaw,n){
  const p=group(parent,x,0,z,yaw),f=new Figure(p),l=new Figure(p);
  const bay=2.529,w=n*bay,count=mobile?12:14;
  f.box(0x322123,0,3.259,0,w,6.51,.19);
  for(let j=0;j<5;j++){
    const y=.29+j*.976;
    f.box(walnut,0,y,.431,w,.094,.784);
    f.box(brass,0,y-.031,.831,w,.021,.031);
    for(let b=0;b<n;b++)for(let i=0;i<count;i++){
      const k=i+b*17+j*23,h=.677+.189*(.5+.5*sin(33.441*k)),d=.495+.09*cos(k*12.776);
      const pitch=(bay-.256)/count,u=(b-n/2)*bay+.128+(i+.5)*pitch;
      if(k%17===2)continue;
      f.box(leather[(k*3+Math.floor(k/4))%8],u,y+.052+h/2,d,pitch-.016,h,.381);
      for(const t of k%3?[.18,.776]:[.62]){
        const mark=y+.064+t*h,r=pitch*.391,v=d+.194,a=t===.62?.049:.013;
        f.tri(brass,[u-r,mark-a,v],[u+r,mark-a,v],[u+r,mark+a,v]);
        f.tri(brass,[u-r,mark-a,v],[u+r,mark+a,v],[u-r,mark+a,v]);
      }
    }
  }
  for(let b=0;b<=n;b++){
    const u=(b-n/2)*bay;
    f.box(pine,u,3.242,.526,.228,6.484,.91);
    f.box(brass,u,3.42,1,.05,5.463,.051);
    for(const y of [.47,5.194,6.407])f.box(0x326252,u,y,.55,.314,.152,1.082);
    if(!b)continue;
    const a=u-bay*.5;
    disk(f,0x813d31,a,5.591,.622,1.103,.183,24);
    arch(f,[brass],a,5.473,.788,1.111,.071,.112,22);
    for(let j=-3;j<=3;j++){
      const t=j*.312;
      f.rod(brass,[a,5.49,.734],[a+.982*sin(t),5.49+.982*cos(t),.734],.021);
    }
    disk(l,light,a,5.726,.807,.253);
    f.box(pine,a,5.412,.714,bay-.17,.416,.139);
    f.box(brass,a,5.48,.821,1.066,.184,.021);
    f.box(walnut,a,5.49,.843,.963,.122,.026);
  }
  for(const y of [.168,6.731])f.box(pine,0,y,.543,w+.268,.242,1.044);
  f.rod(brass,[-w*.5,4.842,1.203],[w*.5,4.842,1.203],.054);
  finish(f,l);
}
function ladder(parent,x,z,yaw){
  const p=group(parent,x,0,z,yaw),f=new Figure(p);
  for(const s of sides){
    const u=s*.53;
    f.rod(0xc48141,[u,.1,1.366],[u,5.383,-.11],.072);
    f.rod(brass,[u,.1,1.366],[u,.41,1.279],.083);
    disk(f,navy,u,.128,1.411,.127,.114);
    disk(f,brass,u,4.843,.115,.16,.139);
  }
  for(let i=0;i<11;i++){
    const y=.363+i*.419;
    f.box(0xdd9a53,0,y,1.394-y*.28,1.127,.093,.196);
  }
  finish(f);
}
function volumes(f,x,y,z,n,k){
  for(let j=0;j<n;j++){
    const u=x+.061*sin(j*2),v=z+.046*cos(j*4),h=y+.157*j;
    const c=leather[(k+j*3)%8];
    f.box(cream,u,h+.076,v,.947,.111,.676);
    for(const d of sides)f.box(c,u,h+.078+d*.064,v,.999,.025,.738);
    f.box(c,u-.479,h+.078,v,.061,.133,.733);
  }
}
function readingLamp(f,l,x,y,z){
  drum(f,brass,x,y,z,.257,.072,.209,14);
  drum(f,bronze,x,y+.058,z,.041,.586,.036,9);
  for(const s of sides)f.rod(brass,[x,y+.503,z],[x+s*.353,y+.797,z],.029);
  f.rod(0x1d8360,[x-.386,y+.817,z],[x+.386,y+.817,z],.211,.211,16);
  l.box(light,x,y+.639,z+.055,.646,.1,.292);
  f.rod(brass,[x+.309,y+.711,z+.092],[x+.309,y+.388,z+.092],.011);
  oval(f,brass,x+.309,y+.383,z+.092,.038);
}
function bookTable(parent,x,z){
  const f=new Figure(parent),l=new Figure(parent);
  f.block(walnut,x,.994,z,3.124,.195,1.467,.082);
  f.box(brass,x,.994,z+.735,2.979,.041,.023);
  for(const s of sides){
    for(const d of sides){
      const u=x+1.327*s,v=z+d*.539;
      drum(f,walnut,u,0,v,.091,.937,.136,9);drum(f,brass,u,.103,v,.111,.042,.111,9);
    }
    volumes(f,x+.926*s,1.096,z,s<0?3:5,s+3);
  }
  readingLamp(f,l,x,1.096,z-.166);
  finish(f,l);
}
function atlasCover(g){
  // The outside of the turning board. Hot-foil tent and printer's rules.
  const cover=panel(g,-1.265,-.337,0,2.299,1.955,0,(c,w,h)=>{
    c.scale(w/600,h/510);c.fillStyle='#872638';c.fillRect(0,0,600,510);
    const gold='#f7ca76',ivory='#ffefd5',pine='#153e41';
    c.strokeStyle=gold;c.lineWidth=4;c.strokeRect(12,12,576,486);
    c.lineWidth=1.5;c.strokeRect(22,22,556,466);
    for(const x of [46,554])for(const y of [46,464]){
      c.beginPath();c.arc(x,y,9,0,tau);c.stroke();
    }
    c.textAlign='center';c.fillStyle=ivory;
    c.font='bold 58px Georgia';c.fillText('Assembly Park',300,103);
    c.fillStyle=gold;c.font='bold 19px Georgia';c.fillText('A   F O L D I N G   A T L A S',300,453);
    c.beginPath();c.arc(300,270,135,0,tau);c.fillStyle=pine;c.fill();c.stroke();
    for(let j=0;j<9;j++){
      c.fillStyle=j%2?'#d04c38':ivory;
      c.beginPath();c.moveTo(300,180);c.lineTo(192+j*24,284);c.lineTo(216+j*24,284);c.fill();
      c.fillRect(210+j*20,284,20,73);
    }
    c.fillStyle=pine;c.beginPath();c.arc(300,325,24,PI,tau);c.fillRect(276,325,48,34);c.fill();
    c.fillStyle=gold;c.fillRect(298,149,4,39);
    c.beginPath();c.moveTo(302,151);c.lineTo(352,160);c.lineTo(302,170);c.fill();
    for(const s of sides)for(let i=0;i<5;i++){
      const x=300+s*(166+21*(i%2)),y=163+i*54;
      c.beginPath();c.moveTo(x-10,y);c.lineTo(x,y-16);c.lineTo(x+10,y);c.lineTo(x,y+16);c.fill();
    }
  },mobile?384:768);
  cover.rotation.set(PI/2,0,PI);
}

// Die-cut cards share a fold along the x axis. The blanks fit between
// the pages at full scale, including all the moving parts of the wheel.
function paperPark(parent){
  const slope=.48,base=1.252+.335*cos(slope)+1.04*sin(slope);
  const p=group(parent,-1.225,base,-2.864);
  p.rotation.x=slope;p.name='Folding atlas';
  const cradle=new Figure(parent);
  // The linen-covered reading rest meets the lower cover on the same plane.
  const a=1.252,b=a+2.08*sin(slope),z=p.position.z-.335*sin(slope);
  const front=z+1.04*cos(slope),back=z-1.04*cos(slope);
  const pt=(s,rear,low)=>[s*2.542,low?1.246:(rear?b:a)-.004,rear?back:front];
  for(const s of sides){
    cradle.tri(walnut,pt(s,0,0),pt(s,1,0),pt(s,1,1));
    cradle.rod(brass,[s*2.531,a,front],[s*2.531,b,back],.023);
  }
  for(const t of [0,1]){
    const A=pt(-1,1,0),B=pt(1,1,0),C=pt(1,t,t),D=pt(-1,t,t);
    cradle.tri(pine,A,B,C);cradle.tri(pine,A,C,D);
  }
  finish(cradle);
  const boards=sides.map(s=>{
    const g=group(p),a=new Figure(g);
    g.name=s<0?'West cover':'East cover';
    a.block(wine,s*1.25,-.277,0,2.491,.116,2.079,.05);
    a.block(0xe8cb8e,s*1.227,-.151,0,2.324,.139,1.982,.046);
    a.box(cream,s*1.229,-.073,0,2.319,.019,1.952);
    for(let j=0;j<3;j++)a.box(bronze,s*1.23,-.187+.035*j,.993,2.232,.006,.01);
    for(const v of sides)a.box(brass,1.217*s,-.06,.869*v,2.036,.005,.022);
    a.box(brass,s*2.225,-.06,0,.022,.005,1.746);
    finish(a);
    if(s<0)atlasCover(g);
    return g;
  });
  const spine=new Figure(p);
  spine.rod(wine,[0,0,-1.029],[0,0,1.029],.071,.071,12);
  for(const z of [-.95,-.863,.863,.95])spine.rod(brass,[0,0,z-.018],[0,0,z+.018],.079,.079,12);
  finish(spine);
  const cards=[];
  function hinge(side,tier,name){
    const sign=side?1:-1;
    const leaf=group(boards[side],sign*1.237,-.057+tier*.023,[.54,.682,.814][tier]);
    leaf.name=name;
    cards.push({leaf,ratio:[.204,.224,.361][tier]});
    return leaf;
  }
  // Draw both halves of each paper face once. No degenerate joined rings.
  function strip(f,c,x,y,u,v,w,z=0){
    const d=hypot(v-y,u-x),a=(v-y)*w/d/2,b=(x-u)*w/d/2;
    const A=[x+a,y+b,z],B=[x-a,y-b,z],C=[u-a,v-b,z],D=[u+a,v+b,z];
    f.tri(c,A,B,C);f.tri(c,A,C,D);
  }
  const rect=(f,c,x,y,w,h,z=0)=>strip(f,c,x,y,x,y+h,w,z);
  function round(f,c,x,y,z,r,n=12){
    const pt=i=>[x+r*cos(i*tau/n),y+r*sin(i*tau/n),z];
    for(let i=0;i<n;i++)f.tri(c,[x,y,z],pt(i),pt(i+1));
  }
  for(const i of [0,1]){
    const f=new Figure(hinge(i,0,'Scalloped hills'));
    for(let j=0;j<4;j++){
      const x=(j-1.5)*.462,h=.731+.348*cos(1.9*j+i);
      const z=.002*j;
      f.tri(j%2?sea:0x679675,[x-.329,0,z],[x+.328,0,z],[x,h,z]);
      f.tri(cream,[x-.081,h*.761,z+.002],[x+.081,h*.761,z+.002],[x,h+.008,z+.002]);
    }
    finish(f);
    const shops=new Figure(hinge(i,2,'Paper midway'));
    for(let j=0;j<5;j++){
      const x=(j-2)*.401,h=.192+.115*(j%2);
      const colour=[petrol,red,sea,wine,blue][(j+2*i)%5];
      rect(shops,colour,x,0,.395,h);
      shops.tri(colour,[x-.197,h,0],[x+.197,h,0],[x,h+.137,0]);
      rect(shops,cream,x,0,.078,h*.61,.003);
      for(const d of sides)rect(shops,lemon,x+.117*d,h*.442,.046,.065,.003);
      for(let k=-3;k<=3;k++)rect(shops,k%2?colour:cream,x+.054*k,h-.039,.054,.053,.004);
    }
    finish(shops);
  }
  const tent=new Figure(hinge(0,1,'Big top'));
  rect(tent,brass,0,1.38,.024,.277);
  tent.tri(red,[0,1.667,.002],[.445,1.594,.002],[0,1.523,.002]);
  for(let i=-5;i<=5;i++){
    const col=i%2?red:cream;
    const a=(i-.5)/5.5,b=(i+.5)/5.5;
    const pt=t=>[t*.834,.8-.063*t*t,0];
    tent.tri(col,[0,1.463,0],pt(a),pt(b));
    rect(tent,col,.126*i,0,.126,.786,-.003);
    round(tent,col,.151*i,.77-.051*a*b,.003,.079);
  }
  round(tent,brass,0,.442,.003,.226,18);rect(tent,brass,0,0,.452,.444,.004);
  round(tent,navy,0,.442,.006,.195,18);rect(tent,navy,0,0,.39,.444,.007);
  for(let i=-5;i<=5;i++)round(tent,lemon,.15*i,.841-.057*i*i/25,.006,.021,8);
  finish(tent);
  const stand=hinge(1,1,'Wheel trestle'),legs=new Figure(stand);
  for(const s of sides)strip(legs,petrol,0,.923,s*.583,0,.085);
  const pivot=group(stand,0,.921,.006),wheel=new Figure(pivot);
  pivot.name='Paper wheel';
  for(let j=0;j<12;j++){
    const a=j*PI/6,b=(j+1)*PI/6,x=.668*sin(a),y=.668*cos(a);
    strip(wheel,brass,0,0,x,y,.019);
    strip(wheel,wine,x,y,.668*sin(b),.668*cos(b),.048,.002);
    round(wheel,j%2?petrol:red,x,y,.004,.103);round(wheel,cream,x,y,.006,.058);
  }
  round(wheel,red,0,0,.004,.116);round(wheel,lemon,0,0,.006,.066);
  finish(wheel);finish(legs);
  const unfold=u=>{
    const open=pulse(u,.124,3.19,6.633,9.683);
    // Hinges start on each board. tan(fold) is bounded by clearance
    // at the spine, keeping the two stacks apart while the lid turns.
    const half=open*PI/2;
    p.position.x=-1.225*(1-ease(open,0,.78));
    boards[0].rotation.z=-PI*(1-open);
    for(const {leaf,ratio} of cards)
      leaf.rotation.x=-Math.atan2(cos(half),ratio*sin(half));
    pivot.rotation.z=-tau*ease(u,2.38,7.382);
  };
  unfold(0);return unfold;
}

export function* books(parent){
  shell(parent,8.3,0xa9764d,pine,walnut,0x6d4134,0x784638);
  const f=new Figure(parent),l=new Figure(parent),shade=[];
  for(let i=-18;i<=18;i++)for(let j=0;j<7;j++){
    const z=-8.9+2.97*j-(i%2===0?1.48:0),a=Math.max(-8.9,z),b=Math.min(z+2.959,8.9);
    if(b>a)tile(f,[0xb5774a,0xba8255,0x9e643d,0xb47c54][(i+j*7+28)%4],i*.448,(a+b)/2,.439,b-a);
  }
  tile(f,claret,0,2.171,5.82,12.437,.012);
  for(const s of sides){
    for(const [x,w] of [[2.71,.049],[2.243,.072],[2.074,.032]])tile(f,brass,s*x,2.168,w,12.201,.015);
    for(let j=-6;j<=6;j++){
      const z=2.313+.893*j;
      coin(f,brass,s*2.491,.016,z,.182,4);coin(f,pine,s*2.491,.019,z,.116,4);
      coin(f,0xaf4951,s*1.352,.016,z,.344,4);
      coin(f,claret,s*1.352,.018,z,.257,4);
    }
    for(const z of [-4.44,.3,5.17])pendant(f,l,s*3.53,z,4.626,pine,.673);
    bookTable(parent,s*4.842,5.526);
    shade.push([s*4.842,5.526,2.353,1.196]);
  }
  for(let j=-7;j<=7;j++)tile(f,brass,j*.38,8.384,.092,.186,.019);
  finish(f,l);
  stacks(parent,0,-8.527,0,6);yield;
  for(const s of sides){
    stacks(parent,7.844*s,0,-s*PI/2,6);
    ladder(parent,6.694*s,.238,-s*PI/2);
    shade.push([s*5.593,.238,.774,1.124]);
    yield;
  }
  const desk=new Figure(parent),lit=new Figure(parent);
  // A long bookseller's bench and the revolving terrestrial globe.
  desk.block(pine,0,.569,-2.833,10.574,1.138,2.106,.061);
  desk.block(walnut,0,1.156,-2.833,10.748,.179,2.379,.041);
  desk.box(brass,0,1.184,-1.629,10.427,.036,.033);
  for(let j=-3;j<=3;j++){
    const x=j*1.472;
    desk.box(0x447063,x,.571,-1.753,1.384,.806,.066);
    desk.box(pine,x,.571,-1.705,1.263,.712,.041);
    for(const d of sides)desk.tri(brass,[x-.208,.562,-1.68],[x+.208,.562,-1.68],[x,.561+.293*d,-1.68]);
  }
  sign(parent,'P O P - U P     E D I T I O N S',0,.608,-1.632,3.957,.624,0,'#722638');
  const till=register(parent,-3.244,1.246,-2.466);
  readingLamp(desk,lit,3.213,1.251,-2.719);
  volumes(desk,4.423,1.246,-2.551,4,1);
  volumes(desk,3.974,1.246,-3.414,3,3);
  drum(desk,brass,-4.47,1.247,-2.803,.451,.085,.364);
  drum(desk,brass,-4.47,1.323,-2.803,.091,.36);
  arch(desk,[brass],-4.47,2.257,-2.803,.739,.045,.044);
  const globe=group(parent,-4.47,2.257,-2.803),world=new Figure(globe);
  oval(world,0x407c82,0,0,0,.673);
  for(let j=0;j<39;j++){
    const a=j*2.421,b=sin(j*.061+2*sin(j*1.8))*.959;
    oval(world,0xe5b36b,.592*sin(a)*cos(b),.592*sin(b),.592*cos(a)*cos(b),.129,.152,.137,8,5);
  }
  ribbon(world,[brass],0,0,0,.67,.047,40);finish(world);
  lettering(parent,'The Long Page','BOOKS    /    ATLASES    /    FINE  BINDING',0,5.946,-6.819,7.618,1.343,'#163e37');
  for(const s of sides)drum(desk,brass,s*3.37,6.52,-6.849,.029,.56);
  finish(desk,lit);
  const keeper=performer(parent,'giraffe',1.19,1);
  keeper.body.position.set(3.746,.021,-5.618);keeper.body.rotation.y=-.832;
  const unfold=paperPark(parent),detail={amount:0,width:6.15,height:4.26,y:2.473,z:-2.66};
  floorShade(parent,.023,[...shade,[0,-2.349,6.771,1.681],[3.746,-5.618,1.087,1.74,.344,-.832]]);
  return service(parent,{padZ:1.273,label:'Open the atlas',duration:9.8,tint:pine,detail,
    aisle:(x,z,r)=>abs(x)<6.47-r&&z> -1.645+r&&
      !(abs(x)>5.151-r&&abs(z-.238)<.682+r)&&
      !(abs(x)>3.268-r&&abs(z-5.526)<.761+r),
    play(t,u,look){
      detail.amount=pulse(u,0,1.14,8.49,9.72);
      unfold(u);till(pulse(u,.19,.57,1.02,1.48));
      const read=pulse(u,.357,2.112,7.162,9.682);
      keeper.neck.rotation.x=.06+.229*read+.021*sin(t*1.24);
      keeper.head.rotation.set(.141+.336*read,.213+.215*look-.25*read,.076*sin(t*1.09));
      globe.rotation.y=t*.178;globe.rotation.z=.265;
    }
  });
}
