import {displayFood} from './food-attention.js';
import {tableService,saucer,wedge,cloche} from './shop-meal.js';
import {MathUtils} from '../vendor/three.module.min.js';
import {herdFeet,strideLength} from './footfalls.js?v=61';
import {makeCast} from './menagerie.js?v=54';
import {Figure,group,finish,drum,oval,hose,arch,coin,ribbon,checks,panel,floorShade,
        sin,cos,PI,tau,sides,navy,ink,petrol,red,wine,cream,lemon,bronze,light} from './scenics.js?v=54';
import {register} from './shop-counter.js?v=56';
import {shell,service,tile,disk,pulse,pendant,brass} from './shop-trades.js?v=56';
import {part,cue,clerk,consoleDesk,header,seal,portrait} from './curiosities.js?v=57';

const {abs,max,min}=Math,{smootherstep:ease}=MathUtils;
const jade=0x167975,lagoon=0x80d5ce,bone=0xfff6dc,poppy=0xe54831,blue=0x245282,
  honey=0xf69b27,wood=0x733227,mahogany=0x542336,midnight=0x202846,plum=0x443463,
  lavender=0x9a9bcf,pearl=0xc9dfea,steel=0x7a98a1;

// Flat inlays keep the smaller fittings in the same draw as the case.
function lozenge(f,c,x,y,z,w,h){
  const l=[x-w,y,z],r=[x+w,y,z];
  for(const s of sides)f.tri(c,l,r,[x,y+s*h,z]);
}
function roundel(f,c,x,y,z,r,n=16){
  const at=i=>[x+r*sin(i*tau/n),y+r*cos(i*tau/n),z];
  for(let i=1;i<n-1;i++)f.tri(c,at(0),at(i),at(i+1));
}
function rim(f,colors,x,y,z,r,w,n=32){
  const pt=(i,r)=>[x+r*sin(i*tau/n),y+r*cos(i*tau/n),z];
  for(let i=0;i<n;i++){
    const c=colors[i%colors.length],a=pt(i,r),b=pt(i+1,r+w);
    f.tri(c,a,pt(i,r+w),b);f.tri(c,a,b,pt(i+1,r));
  }
}
function runner(f,padZ,base,trim){
  const z=(8.78+padZ)/2;
  tile(f,base,0,z,3.72,8.78-padZ,.009);
  for(const s of sides){
    for(const [x,w,c] of [[1.78,.06,brass],[1.48,.042,trim],[1.36,.027,trim]])
      tile(f,c,s*x,z,w,8.78-padZ,.012);
    for(let i=0;i<11;i++)coin(f,trim,s*1.621,.015,8.37-i*.655,.099,4);
  }
  seal(f,base,trim,padZ,1.88);
}
// Bays are built facing +Z and rotated onto the left and right walls.
// Each trade makes its own stock and display furniture inside the frame.
function gallery(p,s,half,frame,back,accent,display,aisleOnly=false){
  const g=group(p,s*(half-.23),0,aisleOnly?2.676:.08,-s*PI/2),f=new Figure(g),l=new Figure(g);
  const bays=aisleOnly?3:4;
  if(aisleOnly)g.scale.x=.86;
  for(let i=0;i<bays;i++){
    const x=(i-(bays-1)*.5)*3.972;
    f.box(frame,x,3.07,.016,3.971,5.575,.162);
    f.box(back,x,3.19,.112,3.723,4.931,.044);
    for(const y of [.395,5.714]){
      f.box(frame,x,y,.412,3.962,.243,.854);
      f.box(brass,x,y-.047,.843,3.922,.043,.037);
    }
    for(const k of sides){
      const u=x+k*1.876;
      f.box(frame,u,3.088,.411,.15,5.021,.647);
      f.box(accent,u,3.088,.743,.044,4.963,.032);
      for(const y of [.647,5.465])f.box(brass,u,y,.495,.186,.119,.619);
    }
    l.box(light,x,5.566,.39,3.437,.064,.079);
    display(f,l,x,i);
  }
  finish(f,l);
}
function reading(f,c,x,y,z,r){
  disk(f,ink,x,y,z,r,.132,24);
  disk(f,brass,x,y,z+.051,r*.926,.06,24);
  roundel(f,bone,x,y,z+.06,r*.81,24);
  for(let i=-5;i<=5;i++){
    const a=i*.401,at=u=>[x+r*u*sin(a),y+r*u*cos(a),z+.066];
    f.rod(abs(i)>3?poppy:c,at(i%2?.58:.48),at(.731),.021*r);
  }
  return part(f.parent,'Gauge needle',x,y,z+.085,m=>{
    m.rod(poppy,[0,-.2*r,0],[0,.677*r,0],.056*r,.018*r);
    disk(m,c,0,0,.024,r*.109);
  });
}
function bays(f,c,accent,w,z){
  for(let i=-w;i<=w;i++){
    const x=i*.465;
    f.box(i%2?c:accent,x,3.512,z,.464,6.871,.085);
    lozenge(f,brass,x,5.55,z+.05,.15,.402);
  }
}

// No. 18. Two round eye charts on independent trunnions. Each flips
// over to reveal what a cat can see when the prescription is right.
function frames(f,x,y,z,r,c){
  for(const s of sides){
    const u=x+s*1.19*r;
    roundel(f,0x9ad6d4,u,y,z,r,12);
    rim(f,[c],u,y,z+.012,.82*r,.225*r,14);
    f.rod(bone,[u-.49*r,y+.23*r,z+.018],[u-.13*r,y+.56*r,z+.018],.053*r);
    f.box(c,u+s*r,y+.21*r,z-.134,.308*r,.263*r,.324);
  }
  f.box(c,x,y+.211*r,z,.655*r,.21*r,.047);
}
function goldfish(p,s){
  const body=part(p,'Goldfish',0,0,.267,f=>{
    oval(f,0xff9931,0,0,0,.491,.328,.159,17,8);
    oval(f,0xffc95c,.057,-.127,.017,.385,.199,.149,14,7);
    for(const [x,y] of [[-.26,.192],[-.159,.225],[-.053,.226]])
      f.tri(poppy,[x,y,.007],[x-.137,.453,.002],[x+.19,.236,.007]);
    for(const k of sides)f.tri(poppy,[-.04,-.032,k*.15],[-.28,-.217,k*.184],[-.147,.022,k*.143]);
    oval(f,bone,.258,.05,.151,.097,.097,.023);
    oval(f,navy,.287,.055,.176,.053,.053,.014);
    oval(f,poppy,.471,-.065,.026,.063,.046,.041);
  });
  body.scale.x=-s;
  const tail=part(body,'Fan tail',-.382,.016,0,f=>{
    for(const k of sides){
      f.tri(poppy,[.045,0,0],[-.328,.306*k,0],[-.253,0,0]);
      f.tri(honey,[.015,0,.007],[-.279,.223*k,.007],[-.239,.04*k,.007]);
    }
  });
  return t=>{
    body.position.x=.026*s+.067*sin(t*2.6);
    body.position.y=.094*cos(t*2.5+s);body.rotation.z=.096*sin(t*2.1+s);
    tail.rotation.y=.611*sin(t*10);tail.rotation.z=.14*sin(t*5);
  };
}
function trialLens(p,f,s){
  const x=s*1.257,y=3.312,z=-3.654;
  // Open rims leave room for the chart to turn around its horizontal axle.
  for(const [dz,c,w,r] of [[-.15,petrol,.153,1.024],[0,red,.179,1.017],[.013,brass,.043,1.122]]){
    rim(f,[c],x,y,z+dz,r,w,48);
  }
  for(let i=0;i<48;i++){
    const at=(k,d)=>[x+1.193*sin(k*tau/48),y+1.193*cos(k*tau/48),z+d];
    f.tri(wine,at(i,0),at(i+1,0),at(i,-.16));
    f.tri(wine,at(i,-.16),at(i+1,0),at(i+1,-.16));
  }
  for(const k of sides)f.rod(brass,[x+k*.94,y,z],[x+k*1.302,y,z],.06);
  const roll=group(p,x,y,z);roll.name=s<0?'Left trial lens':'Right trial lens';
  const m=new Figure(roll);disk(m,navy,0,0,.057,.977,.114,40);
  const card=panel(roll,0,0,.07,1.91,1.91,0,(c,w,h)=>{
    c.fillStyle='#fffae3';c.beginPath();c.arc(w/2,h/2,w*.5,0,tau);c.fill();
    c.textAlign='center';c.fillStyle='#152d39';
    for(const [txt,n,b] of [['E',113,128],['F   P',63,192],['T  O  Z',39,237],['L   P   E   D',26,270]]){
      c.font='bold '+n+'px Georgia';c.fillText(txt,w/2,b);
    }
    c.fillStyle=s<0?'#d74338':'#158575';c.fillRect(89,283,172,8);
  },350);
  card.material.alphaTest=.4;
  const pool=group(roll,0,0,0);pool.rotation.x=PI;
  const water=new Figure(pool);
  roundel(water,0x146975,0,0,.067,.944,40);
  rim(water,[lagoon],0,0,.072,.84,.015,40);
  for(let j=0;j<3;j++)rim(water,[bone],s*(.47-.137*j),.248+.161*j,.09,.035+.008*j,.014,10);
  finish(water);finish(m);
  const swim=goldfish(pool,s);
  return (t,u)=>{
    const delay=s>0?.53:0;
    roll.rotation.x=PI*pulse(u,.85+delay,1.82+delay,5.7+delay,6.78+delay);
    swim(t);
  };
}
// A fitting card above the counter makes the frames visible even with
// the walking camera behind the cat. The card retracts before the test.
function fittingCard(p,f){
  const z=-2.785;
  f.box(navy,0,1.661,z,3.284,.032,.245);
  for(const k of sides)f.box(brass,0,1.692,z+k*.103,3.31,.045,.047);
  const g=part(p,'Fitting card',0,0,z,m=>{
    disk(m,petrol,0,0,.046,1.527,.112,44);
    rim(m,[bone,poppy],0,0,.058,1.352,.121,44);
    rim(m,[brass],0,0,.059,1.296,.056,44);
    m.box(brass,0,-1.519,0,.127,.406,.124);
  });
  const card=panel(g,0,0,.068,2.613,2.613,0,()=>{},384);
  card.material.alphaTest=.45;
  let entered=-100,lower=-100,worn=false;
  return (t,u,coat,glasses,visitor)=>{
    const fitting=glasses&&visitor.z<8.39&&visitor.z> -8.9&&abs(visitor.x)<8.3&&abs(visitor.y)<3.56;
    if(fitting&&!worn){
      const map=card.material.map,cv=map.image,c=cv.getContext('2d'),w=cv.width;
      c.clearRect(0,0,w,w);c.save();
      c.beginPath();c.arc(w/2,w/2,w/2,0,tau);c.clip();
      c.translate(-.125*w,-.125*w);portrait(c,1.25*w,1.25*w*454/400,coat,true);
      c.restore();map.needsUpdate=true;g.userData.coat=coat;
      entered=t;lower=t+4.65;
    }
    if(!fitting||u<7.52)lower=min(lower,t);
    worn=fitting;
    const h=ease(t-entered,.035,.693)*(1-ease(t-lower,0,.599));
    g.position.y=.101+3.142*h;
    g.visible=h>.01;
  };
}
export function* optics(p){
  shell(p,8.3,lagoon,petrol,jade,0xe4f2de,0xb7e2db);
  const f=new Figure(p),l=new Figure(p),padZ=1.48;
  checks(f,0x92c8bb,16.49,17.73,0,0,.003,.76);
  seal(f,petrol,poppy,padZ,2.42);
  bays(f,0xc5e6d3,0x9edbce,16,-8.553);
  const turn=[],read=[],doctors=[];
  for(const s of sides){
    for(const z of [-3.1,1.53,6.13])pendant(f,l,s*4.617,z,5.07,petrol,.55);
    for(let j=0;j<4;j++){
      const z=-.65+2.361*j;
      rim(f,[cream],s*5.19,3.54,-8.38,1.06+j*.29,.115);
      for(const k of [1,2,3])ribbon(f,[k%2?jade:cream],s*4.617,.009,z,k*.261,.089,32);
    }
    disk(f,petrol,s*5.19,3.54,-8.37,1.064,.076,40);
    rim(f,[brass],s*5.19,3.54,-8.34,.924,.037,40);
    gallery(p,s,8.3,petrol,0xc6e6d0,brass,(m,lit,x,i)=>{
      for(let k=0;k<5;k++){
        const y=.71+k*.936;
        m.box(jade,x,y,.496,3.626,.115,.754);
        m.box(brass,x,y,.884,3.58,.033,.031);
        for(let j=-1;j<=1;j++){
          const a=x+1.168*j;
          m.box(bone,a,y+.104,.577,1.016,.101,.462);
          m.box(bronze,a,y+.29,.559,.044,.321,.049);
          frames(m,a,y+.421,.717,.222,[poppy,navy,brass,wood,jade][(1+j+i+2*k)%5]);
        }
      }
    });
    yield;
    consoleDesk(f,s*4.782,-3.451,4.193,1.235,jade,bone);
    const u=s*2.62;
    drum(f,petrol,u,1.22,-3.659,.124,2.651,.124,12);
    for(const y of [1.343,2.644,3.287,3.772])drum(f,brass,u,y,-3.659,.164,.079,.164,12);
    read.push(reading(f,petrol,u,3.317,-3.369,.324));
    turn.push(trialLens(p,f,s));
    doctors.push(clerk(p,'egret',s*4.527,.019,-5.586,3.599,-s*.391));
  }
  arch(f,[petrol],0,3.128,-7.929,3.166,.144,.176,44);
  arch(f,[red,cream],0,3.128,-7.966,3.31,.161,.128,44);
  f.block(petrol,0,.781,-3.614,5.378,1.562,1.839);
  for(let i=-5;i<=5;i++){
    const x=i*.434;
    lozenge(f,i%2?lagoon:brass,x,.802,-2.684,.195,.416);
    lozenge(f,petrol,x,.802,-2.679,.121,.295);
  }
  f.block(bone,0,1.583,-3.611,5.517,.153,2.008);
  for(let i=-3;i<=3;i++){
    drum(f,brass,i*.535,1.653,-3.05,.123,.109,.117,10);
    drum(f,i%2?red:petrol,i*.535,1.761,-3.05,.138,.105,.14,12);
  }
  f.rod(brass,[0,3.33,-3.637],[0,4.991,-3.637],.069);
  disk(f,navy,0,4.948,-3.555,.47,.18);
  const index=part(p,'Focus dial',0,4.948,-3.54,m=>{
    rim(m,[poppy,bone],0,0,0,.324,.115);
    disk(m,brass,0,0,.049,.214);disk(m,navy,.081,0,.064,.068);
  });
  const showFitting=fittingCard(p,f);
  const till=register(p,-5.63,1.245,-3.475);
  for(let i=0;i<3;i++)f.block([wood,poppy,petrol][i],5.677,1.332+i*.198,-3.38,1.331,.198,.53,.39);
  header(p,f,l,'Double Take','O P T I C I A N S     /     B E T T E R    O R    W O R S E ?',petrol,6.197,-3.06);
  floorShade(p,.022,[[0,-3.02,7.842,1.44]]);
  finish(f,l);yield;
  const sound=cue([[.412,387,.08],[.664,475,.083],[1.81,669],[2.34,784],[5.644,372],[6.3,292]]);
  return service(p,{padZ,label:'Read the chart',duration:7.52,tint:petrol,
    aisle:(x,z,r)=>abs(x)<6.85-r&&z> -2.534+r,
    play(t,u,look,coat,glasses,visitor){
      showFitting(t,u,coat,glasses,visitor);
      const focus=pulse(u,.12,1.44,5.524,7.193);
      index.rotation.z=-1.5*PI*focus;
      for(let i=0;i<2;i++){
        turn[i](t,u);
        read[i].rotation.z=1.349-2.58*focus+.081*sin(t*6);
        doctors[i](t,look-sides[i]*focus,.46*focus,sides[i]*.24*focus);
      }
      till(pulse(u,2.73,3.06,4.14,4.51));sound(u);
    }});
}

// No. 19. A safe inside a safe. Positive yaw opens the outer door to
// the right. The little occupant pulls the inner one shut to the left.
function key(f,x,y,z,c,k){
  const r=.133+.019*(k%3);
  rim(f,[c],x,y,z,r*.53,r*.47,14);
  f.box(c,x,y-.323,z,.067,.473,.048);
  for(let i=0;i<=k%3;i++)f.box(c,x+.053,y-.51+.089*i,z,.155,.056,.052);
  roundel(f,bronze,x,y+.057,z+.015,.039,8);
}
function vaultDoor(p,r,s){
  const hinge=group(p,s*r,0,0),leaf=group(hinge,-s*r,0,0);
  hinge.name=s>0?'Bank door':'Mouse door';
  leaf.scale.setScalar(r);
  const f=new Figure(leaf);
  disk(f,navy,0,0,.124,.961,.237,48);
  disk(f,steel,0,0,.155,.929,.043,48);
  disk(f,blue,0,0,.173,.84,.025,40);
  rim(f,[brass],0,0,.175,.777,.021,40);
  rim(f,[brass,wood],0,0,.178,.623,.063,52);
  for(let j=0;j<16;j++){
    const a=j*PI/8;
    disk(f,brass,.884*sin(a),.884*cos(a),.181,.031,.039,8);
  }
  for(const k of sides){
    f.box(steel,s*.914,.38*k,0,.243,.167,.178);
    drum(f,brass,s,.38*k-.174,0,.103,.348,.103,12);
    f.box(ink,-s*.619,k*.319,.201,.155,.049,.056);
  }
  // Locking bolts on the inside are visible once the leaf swings out.
  disk(f,steel,0,0,-.106,.862,.025,36);
  disk(f,blue,0,0,-.124,.796,.02,36);
  rim(f,[brass],0,0,-.149,.718,.021,36);
  for(let i=0;i<8;i++){
    const a=i*PI/4,x=sin(a),y=cos(a);
    f.rod(steel,[.229*x,.229*y,-.161],[.868*x,.868*y,-.161],.041,.057,8);
    f.rod(brass,[.602*x,.602*y,-.161],[.729*x,.729*y,-.161],.073,.073,8);
  }
  disk(f,navy,0,0,-.136,.301,.057,16);
  disk(f,brass,0,0,-.175,.155,.045,12);
  // Link the handle on the inside of the small door to the mouse's paw.
  if(s<0){
    f.box(brass,-.268,-.016,-.163,.086,.241,.132);
    drum(f,poppy,-.269,-.213,-.231,.052,.372,.052,9);
  }
  disk(f,brass,0,0,.193,.473,.047,32);
  disk(f,ink,0,0,.215,.435,.03,32);
  for(let j=0;j<36;j++){
    const a=j*tau/36;
    f.rod(j%3?bone:lemon,[.404*sin(a),.404*cos(a),.22],[(j%3?.36:.308)*sin(a),(j%3?.36:.308)*cos(a),.22],.009);
  }
  f.tri(poppy,[-.061,.549,.202],[.061,.549,.202],[0,.443,.202]);
  finish(f);
  const wheel=part(leaf,'Combination wheel',0,0,.249,m=>{
    disk(m,brass,0,0,.053,.229,.11);
    disk(m,wood,0,0,.071,.129,.023);
    for(let i=0;i<3;i++){
      const a=i*tau/3;
      m.rod(brass,[0,0,.034],[.398*sin(a),.398*cos(a),.034],.028);
      oval(m,i?brass:poppy,.398*sin(a),.398*cos(a),.034,.056,.056,.056,8,5);
    }
  });
  return {hinge,wheel};
}
function tenant(parent){
  const fur=0x948477,ear=0xf58b78,paw=0xe4ac89;
  const mouse=part(parent,'Resident mouse',0,-.764,-.831,m=>{
    oval(m,fur,0,.341,-.062,.296,.394,.242);
    oval(m,cream,0,.371,.114,.198,.291,.085);
    for(const s of sides)oval(m,paw,.152*s,.047,.021,.114,.048,.168);
    hose(m,[ear],.024,[[.081,.137,-.185],[.371,.045,-.242],[.481,.065,-.136],[.529,.141,-.19]],12);
    m.rod(fur,[.21,.553,.027],[.167,.346,.198],.08,.061);
    oval(m,paw,.167,.346,.203,.075,.068,.057);
  });
  const head=part(mouse,'Mouse head',0,.787,0,m=>{
    oval(m,fur,0,.047,0,.303,.274,.275,18,10);
    for(const s of sides){
      oval(m,fur,.235*s,.246,-.044,.166,.183,.065);
      oval(m,ear,.241*s,.248,-.002,.125,.141,.046);
      oval(m,ink,.131*s,.082,.246,.038,.046,.033);
      oval(m,bone,.126*s,.094,.277,.01,.012,.011,7,4);
      oval(m,bone,s*.064,-.043,.239,.119,.086,.12);
      for(let j=-1;j<=1;j++)m.rod(cream,[s*.093,-.04+j*.019,.336],[s*.383,-.055+j*.079,.325],.005,.002);
    }
    oval(m,0x492432,0,-.003,.358,.052,.041,.026);
    drum(m,navy,0,.272,0,.179,.037,.181,16);
    drum(m,navy,0,.309,0,.127,.129,.117,16);
    drum(m,brass,0,.316,0,.132,.036,.129,16);
  });
  const hand=part(parent,'Mouse paw',0,0,0,f=>oval(f,paw,0,0,0,.074,.063,.064));
  const sleeve=part(parent,'Pulling arm',0,0,0,f=>drum(f,fur,0,0,0,.077,1,.054,9));
  const up=sleeve.position.clone().set(0,1,0),axis=up.clone();
  return (t,u,angle)=>{
    const peer=pulse(u,2.97,3.582,5.088,5.563);
    mouse.position.z=-.831+.855*peer;
    head.rotation.y=.54*pulse(u,3.6,3.88,4.03,4.358)-.79*pulse(u,4.44,4.838,5.429,5.756);
    head.rotation.z=-.209*pulse(u,3.312,3.783,4.192,4.659);
    head.rotation.x=.077*sin(4*t)+.306*pulse(u,4.846,5.19,5.443,5.796);
    const grab=pulse(u,4.577,4.992,5.61,5.88);
    sleeve.position.set(-.178,-.22,mouse.position.z+.113);
    hand.position.set(-.175,-.375,mouse.position.z+.206);
    // The grip rotates with the door about the left hinge.
    axis.set(.8*(-1+.731*cos(angle)-.231*sin(angle)),-.021,.8*(-.731*sin(angle)-.231*cos(angle)));
    hand.position.lerp(axis,grab);
    axis.subVectors(hand.position,sleeve.position);
    sleeve.scale.y=axis.length();sleeve.quaternion.setFromUnitVectors(up,axis.normalize());
  };
}
export function* keys(p){
  const padZ=1.325,slate=0x263e54,verdigris=0x427d79;
  shell(p,4.02,0x87a59b,slate,verdigris,0xe4c29c,0x284356);
  const f=new Figure(p),l=new Figure(p);
  checks(f,0x996240,7.97,17.681,0,0,.004,.568);
  runner(f,padZ,slate,verdigris);
  for(const s of sides){
    gallery(p,s,4.02,slate,0x152338,brass,(m,lit,x,i)=>{
      for(let j=-2;j<=2;j++){
        const a=x+j*.692;
        for(let k=0;k<6;k++){
          const y=.962+k*.824,n=(i*3+k*7+j+35)%7;
          m.box(verdigris,a,y,.208,.643,.763,.116);
          if(k<2||i%3===0){
            m.box(slate,a,y,.297,.583,.695,.13);
            m.box(brass,a,y+.147,.375,.302,.164,.036);
            m.box(bone,a,y+.147,.398,.23,.091,.011);
            disk(m,brass,a,y-.091,.419,.054,.064,8);
          }else if(n!==6)key(m,a,y+.208,.336,[brass,bone,honey][n%3],n);
        }
      }
    },true);
    yield;
    for(const z of [-1.55,2.19,5.95])pendant(f,l,s*2.336,z,4.818,verdigris,.402);
    for(let j=0;j<3;j++){
      const x=s*(2.08+j*.393);
      drum(f,steel,x,.18,-7.409,.127,6.531,.127,10);
      for(let k=0;k<5;k++)drum(f,brass,x,.651+1.205*k,-7.409,.158,.084,.16,10);
    }
  }
  consoleDesk(f,0,-3.182,6.04,1.199,verdigris,wood,7);
  const till=register(p,-2.297,1.199,-3.16);
  const keeper=clerk(p,'otter',-2.397,.034,-5.146,2.974,.383);
  const z=-4.448,y=3.235;
  f.block(slate,0,1.401,z-.649,3.449,.621,1.694);
  // A stepped, hollow barrel. Both open doors have to frame the
  // mouse without hiding it behind a cylinder cap.
  const section=(r,d)=>Array.from({length:48},(_,j)=>[r*sin(j*PI/24),y+r*cos(j*PI/24),z-d]);
  const profile=[[1.814,2.17],[1.814,.212,slate],[1.694,.212,brass],[1.61,.493,navy],
    [1.425,.493,brass],[1.11,.493,verdigris],[.906,.493,navy],[.81,.562,brass],[.81,2.17,ink]];
  for(let i=1;i<profile.length;i++)f.join(profile[i][2],section(...profile[i-1]),section(...profile[i]));
  for(let i=0;i<24;i++)lozenge(f,bone,1.271*cos(i*PI/12),y+1.271*sin(i*PI/12),z-.481,.071,.071);
  const outer=group(p,0,y,z),big=vaultDoor(outer,1.546,1);
  // The smaller chamber is hollow, with a shelf at the sill. Its back
  // sits well behind the mouse so retreat is possible before latching.
  const inner=group(p,0,y,z-.427),small=vaultDoor(inner,.8,-1);
  const box=new Figure(inner);
  disk(box,ink,0,0,-1.282,1.14,.117,36);
  rim(box,[brass],0,0,-.115,.788,.149,40);
  box.block(wood,0,-.827,-.532,1.19,.126,1.43);
  finish(box);
  const mouse=tenant(inner);
  for(const s of sides){
    for(let j=0;j<4;j++){
      const x=s*(.463+j*.298);
      f.box(brass,x,1.43,-2.907,.26,.454,.184);
      roundel(f,wood,x,1.484,-2.808,.059,9);
    }
  }
  header(p,f,l,'Turn Twice','K E Y S    /    S A F E S    /    P R I V A C Y',slate,6.177,-3.36);
  floorShade(p,.024,[[0,-3.12,3.631,1.044]]);
  finish(f,l);yield;
  const sound=cue([[.26,180,.08],[.79,227,.08],[1.24,138,.18],[2.208,502],[2.678,633],[5.63,147,.081],[5.715,98,.18],[7.101,163]]);
  const detail={y:y+.21,z:inner.position.z,width:5.62,height:5.88,amount:0};
  return service(p,{padZ,detail,label:'Open the safe',tint:verdigris,duration:8.25,
    aisle:(x,v,r)=>abs(x)<2.891-r&&v> -2.493+r&&!(x>.79-r&&v< -1.11+r),
    play(t,u,look){
      detail.amount=pulse(u,1.28,3.23,5.826,7.457);
      big.wheel.rotation.z=3.1*pulse(u,.036,.551,.616,1.094)-1.56*pulse(u,.434,1.039,7.2,8.05);
      big.hinge.rotation.y=1.704*pulse(u,1.139,2.246,6.33,7.317);
      small.wheel.rotation.z=-4.88*pulse(u,2.045,2.72,5.671,6.19);
      const shut=ease(u,5.205,5.659);
      small.hinge.rotation.y=-1.365*ease(u,2.64,3.31)*(1-shut)-.086*pulse(u,5.655,5.717,5.719,5.812);
      mouse(t,u,small.hinge.rotation.y);
      keeper(t,look+.85*pulse(u,2,3,5.693,6.501),-.566*pulse(u,3.482,4.02,5.629,5.832),.16*pulse(u,5.63,5.88,6.241,6.733));
      till(pulse(u,7.047,7.313,7.69,8.243));sound(u);
    }});
}

// No. 25. The two toast lifts part like curtains and the yolk takes
// the place of the sun. The rays all pivot about the same brass axle.
function friedEgg(f,x,y,z,r){
  const edge=i=>{
    const a=i*PI/16,d=r*(1+.092*cos(3*a)+.042*sin(7*a));
    return [x+1.12*d*sin(a),y+d*cos(a),z];
  };
  for(let i=0;i<32;i++)f.tri(bone,edge(i),edge(i+1),[x,y,z+.045*r]);
  oval(f,honey,x,y,z+.042*r,r*.613,r*.57,r*.266,14,8);
  oval(f,0xffdc41,x,y+.042*r,z+.082*r,r*.55,r*.529,r*.272,14,8);
  oval(f,bone,x-.181*r,y+.243*r,z+.31*r,r*.121,r*.058,.023*r,9,4);
}
function toast(f){
  for(const [r,c,z] of [[.661,wood,.165],[.603,honey,.187],[.527,0xffd48a,.205]]){
    f.block(c,0,-.016,0,2*r,1.09+r*.368,z,.179);
    for(const s of sides)disk(f,c,s*r*.48,.485,z*.5,.537*r,z,18);
  }
  for(let i=-3;i<=3;i++)for(let j=0;j<4;j++){
    const x=i*.131;
    roundel(f,0xe9ad53,x+.031*sin(j*2+i),-.381+.245*j+.03*cos(i),.11,.021+.01*cos(i*3+j),8);
  }
  f.block(lemon,.037,.084,.136,.398,.337,.061);
  f.box(0xffed85,.037,.216,.169,.342,.026,.009);
}
function crockery(f,x,y,z,c){
  displayFood(f.parent,x,y+.42,z,1.2);
  drum(f,cream,x,y,z,.242,.063,.315,12);
  drum(f,c,x,y+.063,z,.133,.324,.197,12);
  drum(f,bone,x,y+.382,z,.21,.034,.21,12);
  drum(f,wood,x,y+.416,z,.17,.008,.17,12);
  for(let i=0;i<5;i++){
    const at=j=>[x+.163+.113*sin(j*PI/5),y+.233+.122*cos(j*PI/5),z];
    f.rod(c,at(i),at(i+1),.027);
  }
}
export function* eggs(p){
  const padZ=1.29,butter=0xffcd65,milk=0xfff7db,tomato=0xd63c23;
  shell(p,4.02,butter,tomato,bone,milk,0x90cfc4);
  const f=new Figure(p),l=new Figure(p);
  checks(f,0x79b7a5,7.92,17.751,0,0,.003,.639);
  tile(f,tomato,0,padZ,4.436,4.436);
  for(const s of sides)for(let i=0;i<12;i++){
    const x=s*1.941,z=8.411-.652*i;
    tile(f,i%2?milk:tomato,x,z,.532,.654,.012);
  }
  seal(f,butter,tomato,padZ,1.878);
  for(const s of sides){
    const side=group(p,s*3.721,0,0,-s*PI/2),m=new Figure(side),lit=new Figure(side);
    for(let i=-2;i<=2;i++){
      const x=i*3.12;
      m.box(jade,x,3.47,-.065,3.109,4.371,.168);
      m.box(lagoon,x,3.437,.027,2.912,4.08,.044);
      for(const u of [-1,0,1]){
        m.box(bone,x+1.442*u,3.45,.079,.072,4.192,.068);
      }
      for(const v of sides)m.box(bone,x,3.42+.92*v,.089,2.914,.065,.053);
      for(let j=-4;j<=4;j++){
        m.box(j%2?bone:tomato,x+j*.343,5.244,.284,.341,.612,.566);
        disk(m,j%2?bone:tomato,x+j*.343,4.947,.574,.17,.543,10);
      }
      // Enamel plates for the three breakfast specials.
      const plate=abs(i);
      disk(m,tomato,x,3.377,.181,.738,.076,24);
      disk(m,milk,x,3.377,.193,.69,.017,24);
      rim(m,[tomato],x,3.377,.205,.599,.029,24);
      if(plate===0){
        roundel(m,jade,x,3.377,.215,.576,20);
        friedEgg(m,x,3.377,.232,.426);
      }else if(plate===1){
        m.block(tomato,x,3.297,.246,.634,.466,.067,.12);
        m.box(jade,x,3.021,.239,.761,.052,.041);
        rim(m,[tomato],x+.291,3.298,.25,.097,.056,16);
        for(const k of [-1,0,1])m.box(wood,x+k*.145,3.684,.246,.029,.181,.034);
      }else{
        roundel(m,honey,x,3.377,.212,.473,20);
        for(let j=-2;j<=2;j++){
          const w=.867-.059*j*j;
          m.box(wood,x+j*.142,3.377,.224,.031,w,.012);
          m.box(wood,x,3.377+j*.142,.224,w,.031,.012);
        }
        m.block(lemon,x+.071,3.416,.253,.236,.199,.04);
      }
      // The wall on the left faces the opposite direction. Keep both
      // sets of tables in front of the counter and out of the cook’s way.
      if(i*s<0)continue;
      m.block(tomato,x,.561,.444,3.085,1.088,.932,.166);
      for(let j=-4;j<=4;j++)m.block(j%2?poppy:tomato,x+j*.334,1.405,.161,.33,1.142,.371,.364);
      m.block(milk,x,1.079,.516,3.034,.189,1.063,.176);
      drum(m,steel,x,.012,1.353,.412,.074,.382,12);
      drum(m,steel,x,.085,1.353,.079,1.213,.079,10);
      drum(m,red,x,1.273,1.353,.695,.146,.691,24);
      drum(m,cream,x,1.414,1.353,.687,.041,.687,24);
      crockery(m,x-.301,1.456,1.37,tomato);
      for(let j=0;j<3;j++)drum(m,bone,x+.24,1.46+.068*j,1.37,.233,.061,.273,12);
      displayFood(m.parent,x+.24,1.795,1.375,1.2);
      oval(m,cream,x+.24,1.795,1.375,.136,.18,.136,10,6);
      pendant(m,lit,x,1.39,3.999,tomato,.413);
    }
    finish(m,lit);yield;
  }
  // Radial enamel backsplash and a slotted toaster with two rails.
  const z=-4.165;
  const ray=(i,r)=>[r*sin(i*PI/20),3.02+r*cos(i*PI/20),-8.583];
  for(let i=0;i<40;i++)f.tri(i%2?milk:butter,ray(i,3.821),ray(i+1,3.821),ray(0,0));
  for(const r of [2.911,3.071,3.45])rim(f,[tomato],0,3.02,-8.522,r,.063,40);
  f.block(jade,0,.614,-3.291,7.642,1.228,1.649);
  f.block(milk,0,1.218,-3.291,7.743,.18,1.821);
  for(let j=-10;j<=10;j++){
    f.box(j%2?tomato:bone,j*.346,.671,-2.439,.341,.882,.049);
    lozenge(f,j%2?bone:tomato,j*.346,.67,-2.399,.122,.142);
  }
  f.box(steel,0,1.182,-2.372,7.551,.067,.057);
  // Front and rear cheeks leave the top slot physically open.
  for(const s of sides){
    f.block(tomato,0,2.028,z+s*.33,4.478,1.568,.412,.28);
    f.block(tomato,s*2.183,2.006,z,.166,1.531,.768,.26);
    f.box(brass,s*2.116,1.547,z+.037,.049,.475,.786);
    f.box(steel,0,2.821,z+s*.312,4.427,.093,.367);
    f.box(steel,0,1.408,z+s*.414,4.417,.106,.32);
    f.rod(steel,[s*1.21,2.098,z+.552],[s*1.96,2.098,z+.552],.048);
    for(let j=0;j<4;j++)disk(f,j%2?cream:butter,s*(1.256+.19*j),1.831,z+.567,.058);
  }
  const lever=part(p,'Toast lever',2.217,2.54,z+.149,m=>{
    m.box(steel,.237,0,0,.554,.09,.11);m.block(honey,.545,0,0,.332,.173,.427);
  });
  const gauge=reading(f,red,0,2.024,z+.583,.479);
  const till=register(p,3.119,1.314,-2.947);
  for(const s of sides)crockery(f,s*1.646,1.312,-2.86,jade);
  f.block(jade,-2.981,.606,-5.311,1.726,1.212,2.193);
  const cook=clerk(p,'hen',-2.948,1.219,-5.182,1.965,.402);
  header(p,f,l,'Sunny Side','B R E A K F A S T    /    A L L    D A Y',tomato,6.146,-3.215);
  floorShade(p,.022,[[0,-3.094,4.532,1.126]]);
  finish(f,l);yield;
  const bread=sides.map(s=>part(p,'Toast',s*.732,2.108,z,toast));
  for(const slice of bread)displayFood(slice,0,.761,.11,1.55,true);
  const pass=new Figure(p);
  pass.block(jade,0,1.242,-2.334,.708,.122,.59,.23);
  pass.block(milk,0,1.327,-2.334,.718,.047,.598,.21);
  drum(pass,brass,0,1.351,-2.18,.17,.079,.155);
  finish(pass);
  const lid=cloche(p,0,1.351,-2.18,.363,tomato,'Breakfast cloche');
  const {dish,china}=saucer(p,'Sunrise saucer',jade);
  // Keep the sunrise as the cook's illuminated backdrop. A separate
  // breakfast is revealed under the red cloche at its serving size.
  const sun=part(p,'Fried sunrise',0,0,0,m=>friedEgg(m,0,0,0,.882));
  const breakfast=group(china,0,.069,0);
  breakfast.name='Breakfast portions';
  const parts=[0,1,2].map(i=>{
    const g=group(breakfast,0,0,0,i*PI*2/3),m=new Figure(g);
    wedge(m,bone,0,.018,.206,.065);
    wedge(m,honey,.018,.033,.116);
    oval(m,butter,0,.035,.091,.065,.045,.057,12,6);
    oval(m,cream,-.016,.073,.097,.018,.008,.011);
    finish(m);return g;
  });
  const meal=tableService(p,{dish,china,ready:5.27,home:[-1.39,-1.49],color:tomato,
    focus:()=>lid.rotation.x<-.81&&breakfast.visible?breakfast:bread[0].position.y>2.21?bread[0]:null,topY:.08,
    portion(n,bite){
      parts.forEach((part,i)=>part.visible=n<i+.52);
      breakfast.visible=n<2.52;
      bite.edge=.091;
      return .149;
    }});
  const beams=part(p,'Morning rays',0,0,0,m=>{
    for(let i=0;i<22;i++){
      const a=i*PI/11;
      const pt=(r,o)=>[r*sin(a+o),r*cos(a+o),0];
      m.tri(i%2?lemon:bone,pt(1.033,-.075),pt(i%2?1.426:1.28,0),pt(1.033,.075));
    }
  });
  const sound=cue([[.563,213,.097],[1.307,622],[1.453,932],[2.67,523],[2.972,659],[3.344,784],[3.766,1046,.58]]);
  return service(p,{meal,padZ,label:'Order sunrise',duration:8.1,tint:jade,
    aisle:(x,v,r)=>abs(x)<2.552-r&&v> -2.332+r&&!(abs(x)>1.612-r&&v> -1.79-r),
    play(t,u,look){
      const heat=pulse(u,0,.59,1.16,1.39),rise=pulse(u,2.186,3.84,6.14,7.148);
      lever.position.y=2.54-.96*heat;gauge.rotation.z=1.82-3.49*pulse(u,.329,1.328,4.482,7.772);
      const pop=min(1,max(0,(u-1.23)/.91));
      bread.forEach((g,i)=>{
        const side=sides[i],spread=pulse(u,1.71,2.54,6.869,7.438);
        g.position.x=side*(.733+.671*spread);
        g.position.y=2.144-.182*heat+1.029*pop+4.764*pop*(1-pop)-1.029*ease(u,7.51,8.069);
        g.rotation.z=-side*.284*spread;
      });
      const reveal=pulse(u,4.15,5.21,6.22,7.35);
      lid.rotation.x=-1.81*reveal;
      dish.position.set(0,1.431,-2.18);
      const y=1.49+2.619*rise;
      sun.position.set(0,y,z-.639);
      sun.rotation.z=.211*sin(t*2)*rise;
      sun.visible=rise>.004;
      beams.visible=rise>.004;
      beams.position.set(0,y,z-.72);
      beams.scale.setScalar(.011+.989*pulse(u,3.025,3.671,5.667,6.547));
      beams.rotation.z=u*.494;
      cook(t,look+.532*rise,heat-.886*rise,.173*sin(t*3)*rise);
      till(pulse(u,4.127,4.451,5.059,5.407));sound(u);
    }});
}

// No. 27. A pair of enormous wind chests feed one concert triangle.
function organPipe(f,x,y,z,h,r,c){
  drum(f,bronze,x,y,z,r*.583,.351,r,10);
  drum(f,c,x,y+.347,z,r,h-.347,r,12);
  for(const u of [.336,.763,h-.211,h-.072])drum(f,brass,x,y+u,z,r*1.087,.067,r*1.087,12);
  f.box(ink,x,y+.628,z+r*.958,r*1.07,.175,.026);
  f.box(brass,x,y+.541,z+r,r*1.123,.041,.052);
  f.box(bone,x-r*.34,y+(h+.641)*.5,z+r*.956,.024,h-1.131,.021);
}
function keyboard(f,x,y,z,n,w){
  f.box(ink,x,y,z,n*w+.15,.153,.92);
  for(let i=0;i<n;i++){
    const a=x+(i-(n-1)*.5)*w;
    f.box(bone,a,y+.109,z+.018,w-.014,.088,.858);
    if(i%7!==2&&i%7!==6&&i!==n-1)f.box(ink,a+w/2,y+.223,z-.164,w*.581,.146,.503);
  }
}
function lyre(f,x,y,z,c){
  for(const s of sides){
    const pt=j=>[x+s*(.28+.289*sin(j*PI/7)),y+.147+.217*j,z];
    for(let i=0;i<7;i++)f.rod(i%2?brass:c,pt(i),pt(i+1),.073,.069,7);
    disk(f,c,x+s*.293,y+1.731,z+.064,.151,.125,12);
    roundel(f,brass,x+s*.293,y+1.731,z+.072,.084,10);
  }
  f.rod(brass,[x-.449,y+1.379,z],[x+.449,y+1.379,z],.052);
  f.block(c,x,y+.201,z,.827,.311,.272);
  for(let j=-2;j<=2;j++)f.rod(j?cream:lemon,[x+j*.129,y+.286,z],[x+j*.129,y+1.366,z],.012);
}
function windChest(p,s){
  const x=s*4.996,z=-4.639;
  const f=new Figure(p);
  f.block(mahogany,x,1.253,z,2.543,.323,1.934);
  for(const k of sides){
    drum(f,brass,x+1.156*k,1.392,z-.638,.069,2.38,.069,9);
    oval(f,lemon,x+1.156*k,3.78,z-.638,.121);
  }
  hose(f,[brass],.141,[[x,1.232,z-.185],[x,.691,z-.197],[x-s*.536,.425,z-.426],
    [s*2.462,.488,-5.483],[s*2.108,.996,-5.471],[s*2.108,4.794,-5.471],[s*1.23,5.073,-5.471]],27);
  const folds=part(p,'Pleated bellows',x,1.401,z,m=>{
    for(let j=0;j<7;j++){
      const h=j/7;
      m.form(mahogany,0,h,0,[[0,1.904,1.186],[.069,2.198,1.4,0,0,wine],[1/7,1.904,1.186,0,0,poppy]],.06);
      m.box(brass,0,h+.069,.708,2.071,.012,.021);
    }
  });
  const lid=part(p,'Bellows weight',x,0,z,m=>{
    m.block(wood,0,.12,0,2.535,.24,1.821,.093);
    m.box(brass,0,.147,.915,2.377,.057,.046);
    drum(m,brass,0,.24,0,.164,1.392,.164,12);
  });
  f.block(mahogany,x,4.226,z,1.009,1.191,1.109,.201);
  for(const y of [3.661,4.687])drum(f,honey,x,y,z,.661,.148,.661,16);
  const gauge=reading(f,wine,x,4.223,z+.688,.459);
  // Each horn is turned out towards the aisle and lit down its throat.
  const horn=group(p,x,4.905,z,-s*.297);horn.rotation.x=-.338;
  const m=new Figure(horn),lit=new Figure(horn);
  for(const [a,b,r,R] of [[0,.561,.188,.308],[.561,.959,.308,.443],[.959,1.32,.443,1.069]])
    m.rod(brass,[0,0,a],[0,0,b],r,R,24);
  disk(m,wood,0,0,1.352,1.017,.038,28);
  for(let j=0;j<16;j++){
    const at=(i,r)=>[sin(i*PI/8)*r,cos(i*PI/8)*r,1.363];
    m.tri(j%2?honey:bronze,at(j,.945),at(j+1,.945),[0,0,1.363]);
  }
  rim(m,[lemon],0,0,1.374,.955,.111,32);
  disk(m,ink,0,0,1.386,.28,.04,20);
  oval(lit,light,0,0,1.403,.123);
  finish(m,lit);finish(f);
  return u=>{
    const pump=pulse(u,.21,.624,4.411,4.93);
    const h=1.493+pump*(.468*sin(7.212*u+s*PI*.5)-.131);
    folds.scale.y=h;lid.position.y=1.401+h;
    gauge.rotation.z=1.673-3.107*pulse(u,.18,4.096,4.41,4.72)+pump*.186*sin(7.212*u);
    horn.rotation.x=-.338-.089*pump*cos(u*7+s);
  };
}
export function* music(p){
  const padZ=1.36;
  shell(p,8.3,0xbc6648,wine,mahogany,0x623026,0x4e212e);
  const f=new Figure(p),l=new Figure(p),pump=[];
  for(let i=-16;i<=16;i++){
    for(let j=-2;j<=2;j++){
      tile(f,[0x994737,0xb66b46,0xa05b3b][(i+j*7+30)%3],i*.499,3.541*j,.488,3.532,.004);
    }
  }
  runner(f,padZ,wine,lemon);
  for(const s of sides){
    for(const z of [.678,5.441])pendant(f,l,s*3.371,z,5.023,mahogany,.527);
    gallery(p,s,8.3,mahogany,wine,brass,(m,lit,x,i)=>{
      for(let j=0;j<9;j++){
        const u=x+(j-4)*.349;
        organPipe(m,u,2.646,.404,2.765-.291*abs(j-4),.136,j%3?brass:bronze);
      }
      m.box(wood,x,2.543,.436,3.591,.199,.901);
      m.box(brass,x,2.569,.891,3.541,.049,.039);
      for(const k of sides)lyre(m,x+k*.863,.583,.483,k<0?lemon:petrol);
      for(let j=-4;j<=4;j++)lozenge(m,j%2?cream:lemon,x+j*.376,2.542,.929,.082,.074);
    });
    yield;
    pump.push(windChest(p,s));
    consoleDesk(f,s*4.887,-3.97,3.906,1.107,mahogany,wood);
    for(let j=0;j<5;j++){
      const x=s*(3.25+j*.786);
      lozenge(f,brass,x,.611,-3.326,.217,.263);
      lozenge(f,wine,x,.611,-3.318,.164,.201);
    }
  }
  // Fan of graduated pipe lengths, framing a velvet-lined sound box.
  for(let i=-14;i<=14;i++){
    const x=i*.529,h=6.738-.117*abs(i)-.482*(1-cos(i*.9));
    organPipe(f,x,.021,-7.472,h,.214,i%3?brass:bronze);
  }
  const z=-4.203;
  disk(f,mahogany,0,3.366,z-.992,2.443,.211,48);
  disk(f,0x852139,0,3.366,z-.904,2.272,.1,48);
  for(let j=0;j<40;j++){
    const at=i=>[2.134*sin(i*PI/20),3.366+2.134*cos(i*PI/20),z-.89];
    if(j%2)f.tri(0x631e3b,at(j),at(j+1),[0,3.366,z-.89]);
    const [x,y]=at(j);
    oval(l,light,x,y,z-.834,.069,.069,.069,7,4);
  }
  rim(f,[brass],0,3.366,z-.832,2.236,.051,48);
  for(const s of sides){
    const x=s*1.88;
    drum(f,brass,x,1.36,z-.066,.062,3.987,.062,10);
    disk(f,brass,x,5.249,z+.034,.202,.193,16);
    disk(f,wine,x,5.249,z+.047,.126);
  }
  f.box(brass,0,5.257,z-.071,3.701,.146,.149);
  f.rod(cream,[0,5.257,z],[0,4.613,z],.022);
  f.block(mahogany,0,.692,-3.518,6.12,1.384,2.023);
  for(let i=-9;i<=9;i++){
    const x=i*.301;
    lozenge(f,i%2?wine:brass,x,.691,-2.489,.14,.483);
    lozenge(f,wood,x,.691,-2.474,.094,.362);
  }
  f.block(wood,0,1.412,-3.533,6.177,.201,2.184);
  keyboard(f,0,1.559,-3.061,28,.161);
  const till=register(p,-2.687,1.524,-3.421);
  // Leave the left side clear for the baton’s arc.
  drum(f,wood,2.573,1.497,-3.586,.614,.213,.594,20);
  drum(f,brass,2.573,1.716,-3.586,.612,.067,.616,20);
  const conductor=clerk(p,'hornbill',2.573,1.79,-3.565,1.672,-.846);
  header(p,f,l,'One Note','T H E    F U L L    O R C H E S T R A',mahogany,6.315,-3.246);
  floorShade(p,.025,[[0,-3.182,7.831,1.873]]);finish(f,l);yield;
  const chime=part(p,'Concert triangle',0,4.629,z,m=>{
    const a=[.519,-.86,0],b=[1.205,-2.135,0],c=[-1.205,-2.135,0],top=[0,0,0],d=[.351,-.566,0];
    for(const [v,w] of [[a,b],[b,c],[c,top],[top,d]])m.rod(bone,v,w,.069,.069,12);
    for(const pt of [a,b,c,top,d])oval(m,bone,...pt,.071,.071,.071,9,5);
  });
  const striker=part(p,'Triangle beater',-1.834,2.592,z+.018,m=>{
    m.rod(bone,[0,0,0],[.926,0,0],.043,.043,9);
    m.rod(wood,[0,0,0],[.292,0,0],.064,.064,10);
    oval(m,brass,.926,0,0,.091);
    disk(m,honey,0,0,.104,.174,.201);
  });
  const sound=cue([[4.42,1610,1.35],[4.42,2431,.873],[4.42,3972,.416]]);
  const detail={y:3.27,z:-3.75,width:12.7,height:0,amount:1,wide:true};
  return service(p,{padZ,detail,label:'Play one note',duration:6.94,tint:wine,
    aisle:(x,v,r)=>abs(x)<6.72-r&&v> -2.423+r,
    play(t,u,look){
      for(const pumpSide of pump)pumpSide(u);
      const wind=pulse(u,1.183,4.267,4.266,4.416);
      const strike=pulse(u,4.217,4.419,4.421,4.633);
      striker.rotation.z=MathUtils.lerp(1.084+.839*wind,.578,strike);
      const dt=max(0,u-4.42);
      chime.rotation.z=-.102*sin(20*dt)*Math.exp(-2.09*dt);
      conductor(t,look-.612,1.14*strike-.746*wind,.18*pulse(u,4.52,4.826,5.839,6.63));
      till(pulse(u,4.94,5.17,5.742,6.097));sound(u);
    }});
}

// No. 28. One sheep clocks in for all three shifts.
function pillow(f,x,y,z,w,c,edge){
  const path=(i,k,h)=>{
    const a=PI*i/12,u=cos(a),v=sin(a);
    const round=t=>Math.sign(t)*Math.pow(abs(t),.52);
    return [x+.5*w*k*round(u),y+w*(h+.056*k*(u*v)**2),z+.321*w*k*round(v)];
  };
  const ring=(k,h)=>Array.from({length:24},(_,i)=>path(i,k,h));
  const profile=[[0,-.125],[.674,-.106],[.929,-.048],[1,-.009],[1,.009],[.931,.049],[.667,.105],[0,.127]];
  for(let i=1;i<profile.length;i++)f.join(i===4?edge:c,ring(...profile[i-1]),ring(...profile[i]));
  for(const s of sides)coin(f,edge,x+s*w*.173,y+.124*w,z,.027*w,8);
}
function crescent(f,x,y,z,r,c){
  for(let i=0;i<28;i++){
    const at=(i,k)=>{
      const a=i*PI/28;
      return [x+r*(.341-k*sin(a)-.18*cos(a)),y+r*cos(a),z];
    };
    f.tri(c,at(i,1.14),at(i,.385),at(i+1,.385));
    f.tri(c,at(i,1.14),at(i+1,.385),at(i+1,1.14));
  }
}
function cloud(f,x,y,z,w){
  for(let i=-2;i<=2;i++){
    const r=w*(.36-.049*abs(i));
    oval(f,i%2?pearl:bone,x+w*i*.257,y-.041*w*i*i,z+.044*cos(3*i),r,.884*r,.54*r,10,6);
  }
}
function tally(p,z){
  const f=new Figure(p);
  f.block(plum,0,4.94,z,2.463,.982,.412);
  for(const y of [4.47,5.41])f.box(brass,0,y,z+.168,2.299,.037,.114);
  for(const x of [-.715,0,.715])f.box(brass,x,4.94,z+.204,.668,.737,.085);
  const board=panel(p,0,4.94,z+.256,2.063,.693,0,()=>{},384);
  board.name='Sheep counter';
  finish(f);
  return text=>{
    if(board.userData.reading===text)return;
    board.userData.reading=text;
    const map=board.material.map,cv=map.image,c=cv.getContext('2d');
    c.fillStyle='#efc578';c.fillRect(0,0,cv.width,cv.height);
    for(let i=0;i<3;i++){
      const x=64+i*128;
      c.fillStyle='#161934';c.fillRect(x-59,0,118,cv.height);
      c.font='bold 101px Georgia';c.fillStyle='#fff6ce';c.textAlign='center';c.fillText(text[i],x,99);
      c.fillStyle='#352f4a';c.fillRect(x-59,cv.height/2,118,3);
    }
    map.needsUpdate=true;
  };
}
export function* pillows(p){
  const padZ=1.352,night=0x192746,periwinkle=0x646fa4;
  shell(p,4.02,lavender,midnight,periwinkle,night,0x49466c);
  const f=new Figure(p),l=new Figure(p);
  for(let i=-5;i<=5;i++)tile(f,i%2?periwinkle:plum,i*.723,0,.716,17.68,.006);
  runner(f,padZ,midnight,lavender);
  for(const s of sides){
    for(const z of [-.391,2.87,6.231]){
      const x=2.28*s;
      drum(f,brass,x,5.449,z,.024,1.763,.024,8);
      drum(f,brass,x,5.343,z,.132,.146,.096,12);
      oval(l,light,x,5.023,z,.291,.392,.291);
      for(let k=0;k<3;k++)drum(f,brass,x,4.922+.097*k,z,.304,.017,.304,16);
      drum(f,brass,x,4.521,z,.057,.143,.116,9);
      crescent(l,x-.078*s,4.196,z,.409,light);
    }
    gallery(p,s,4.02,midnight,plum,lavender,(m,lit,x,i)=>{
      for(let j=0;j<4;j++){
        const y=.628+1.209*j;
        m.box(periwinkle,x,y,.531,3.613,.101,.924);
        m.box(brass,x,y,.998,3.607,.036,.032);
        for(const k of sides){
          for(let d=0;d<(i+j+k+3)%3+1;d++){
            const c=[lavender,pearl,bone,0xd98987,0x79b5bf][(i+2*j+k+1+d)%5];
            const u=x+k*.862+.052*sin(3*d+i),h=y+.231+.32*d;
            // Small folded stock has a single piped seam. Keep the full
            // upholstered profiles for the cushions on the counter.
            m.block(c,u,h,.58,1.442,.331,.799,.399);
            m.box(bone,u,h,.984,.938,.019,.015);
            m.box(brass,u+.379,h,.993,.121,.105,.024);
          }
        }
      }
    },true);
    yield;
  }
  // Dark alcove with pearl pin lights and a hanging crescent.
  f.box(night,0,3.446,-7.641,7.841,6.868,.153);
  for(let i=0;i<79;i++){
    const x=3.674*sin(i*14.91),y=3.929+2.64*cos(i*8.119);
    lozenge(l,i%3?bone:pearl,x,y,-7.542,.031+.049*(i%4===1),.047+.092*(i%4===1));
  }
  crescent(l,1.511,4.517,-7.353,1.015,light);
  f.block(midnight,0,.674,-4.173,7.817,1.348,3.192,.067);
  f.block(periwinkle,0,1.31,-4.202,7.913,.207,3.458,.09);
  for(let j=-8;j<=8;j++){
    const x=j*.43;
    lozenge(f,lavender,x,.687,-2.561,.199,.398);
    lozenge(f,j%2?plum:brass,x,.687,-2.555,.141,.292);
  }
  for(const s of sides){
    // Hide the trip back behind the wings at either end of the apron.
    f.box(midnight,s*3.106,3.201,-3.807,1.731,3.887,.221);
    for(let i=0;i<6;i++){
      const x=s*(2.292+i*.281);
      drum(f,i%2?periwinkle:plum,x,1.55,-3.669,.164,3.481,.164,10);
      oval(f,brass,x,5.04,-3.661,.15,.081,.198);
    }
    cloud(f,s*2.852,2.474,-3.415,1.088);
    cloud(f,s*2.116,1.872,-3.276,1.098);
    cloud(f,s*1.657,4.949,-3.826,.849);
    for(let j=0;j<3;j++)pillow(f,2.738*s,1.613+.353*j,-2.952,1.461,[plum,bone,lavender][j],brass);
  }
  // Present the fence in three-quarter view from the front of the shop.
  const hurdle=group(p,0,0,-4.799,.728),fence=new Figure(hurdle);
  for(const dz of [-.777,.777]){
    fence.box(bone,0,1.953,dz,.131,1.076,.144);
    oval(fence,brass,0,2.511,dz,.104);
  }
  for(const y of [1.772,2.23])fence.box(bone,0,y,0,.123,.147,1.608);
  finish(fence);
  const bed=group(p,0,0,-3.297),bedding=new Figure(bed);
  pillow(bedding,0,1.638,0,2.071,pearl,plum);finish(bedding);
  const nod=clerk(p,'koala',-2.681,2.488,-2.971,1.479,.388);
  const till=register(p,2.787,2.498,-3.019);
  const board=tally(p,-4.046);
  header(p,f,l,'Forty Winks','P I L L O W S    /    N I G H T    S H I F T',midnight,6.185,-3.611);
  floorShade(p,.023,[[0,-3.194,4.414,1.371]]);
  finish(f,l);yield;
  const build=makeCast([],new Set());
  build.skip();
  const sheep=build(p,'sheep',[0,0,0],.937,PI/2,'walker');
  sheep.rotation.order='YXZ';
  const legs=sheep.children.filter(k=>k.userData.step),head=sheep.getObjectByName('Head');
  const sound=cue([[1.52,659,.391],[3.38,523,.566],[5.24,392,.8]]);
  return service(p,{padZ,label:'Count sheep',duration:9.86,tint:plum,
    aisle:(x,v,r)=>abs(x)<2.841-r&&v> -2.343+r,
    play(t,u,look){
      const elapsed=u-.485,pass=Math.floor(elapsed/1.86),v=elapsed/1.86-pass;
      sheep.visible=pass>=0&&pass<3&&v<.939;
      const x=(v/.938-.5)*6.434,flight=max(0,1-(x/2.167)**2);
      sheep.position.set(x,1.434+1.698*flight,-4.799);
      sheep.rotation.x=.288*x*flight;
      head.rotation.x=-.273*x*flight;
      herdFeet(legs,'sheep',x*2*PI/(sheep.scale.x*strideLength(legs,1)),1-flight,1,0);
      for(const leg of legs)leg.rotation.x=.671*flight*Math.sign(leg.position.z);
      const count=min(3,max(0,Math.floor((u-1.52)/1.86)+1));
      const sleeping=pulse(u,5.321,6.149,8.28,9.566);
      board(u>9.34?'000':sleeping>.58?'ZZZ':'00'+count);
      nod(t,look*(1-sleeping),sleeping*2.263+.64*flight*sheep.visible,.259*sleeping);
      bed.position.y=-.079*sleeping*(.5+.5*cos(t*3));
      till(pulse(u,8.363,8.61,9.1,9.477));sound(u);
    }});
}
