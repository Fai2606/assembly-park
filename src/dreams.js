import {stageJump} from './stage-jump.js';
import {prop} from './prop.js';
import * as T from '../vendor/three.module.min.js';
import {contactRing} from './treadles.js?v=54';
import {spiralSlide} from './corkscrew.js?v=54';
import {Figure,group,finish,flush,drum,oval,sign,panel,arch,checks,ribbon,coin,floorShade,hose,performer,
  navy,ink,sea,red,wine,cream,lemon,nickel,ivory,bronze,light,sides,sin,cos,PI,tau} from './works.js?v=54';
import {ceilingToys} from './pendulums.js?v=54';
import {prismNet} from './trails.js?v=43.6';
import {galleries} from './galleries.js?v=54';
import {switches,spectators} from './routes.js?v=45';
import {playhouse} from './playhouse.js?v=54';
import {pads,swell,ceiling} from './decks.js?v=45';

function trampoline(f,p,c){
  const [x,z,r,h]=p,y=h+.05;
  // The toroidal roll-off is also the walkable approach. Top and ribbing
  // meet edge to edge, so there are no stacked discs to shimmer at a distance.
  const section=t=>Array.from({length:64},(_,j)=>[x+r*t*sin(j*PI/32),.05+h*swell(t),z+r*t*cos(j*PI/32)]);
  let prev=section(.69);
  coin(f,c,x,y,z,.69*r,64);
  for(let i=0;i<=8;i++){
    const next=section(.72+.035*i);
    f.join(i===0||i===5?cream:i>5?navy:c,prev,next);prev=next;
  }
  ribbon(f,[cream],x,y+.014,z,r*.57,r*.016,64);
  ribbon(f,[lemon,cream],x,y+.014,z,r*.26,r*.075,32);
  for(let j=0;j<20;j++){
    const a=j*PI/10;
    coin(f,cream,x+.63*r*sin(a),y+.018,z+.63*r*cos(a),r*.026);
  }
}
function barometer(parent,x,z){
  const g=group(parent,x,6.32,z,z<0?0:PI),f=new Figure(g),l=new Figure(g);
  // The needles are mechanically coupled to the jump height in each lane.
  for(const [r,h,c] of [[1.44,.13,wine],[1.32,.28,bronze],[1.23,.33,cream]])
    f.rod(c,[0,0,h-.2],[0,0,h],r,r,40);
  for(let i=-12;i<=12;i++){
    const a=i*PI/17,p=r=>[r*sin(a),r*cos(a),.366];
    f.rod(i>7?red:navy,p(i%4?.96:.79),p(1.12),i%4?.017:.039);
  }
  for(let i=0;i<3;i++){
    const u=(i-1)*.26;oval(l,[sea,lemon,red][i],u,-.64,.35,.078);
  }
  const hand=group(g,0,0,.416),m=new Figure(hand);
  m.rod(red,[0,-.31,0],[0,.94,0],.083,.017);
  m.rod(navy,[0,0,0],[0,0,.1],.147);m.finish();
  finish(f,l);return hand;
}

export function* springPark(parent){
  const f=new Figure(parent),l=new Figure(parent),pets=[],pistons=[];
  checks(f,0x507886,29,31,19.6,0,.014,1.28);
  const beds=pads.map((p,i)=>{
    const bed=group(parent),fabric=new Figure(bed);
    bed.name='Trampoline '+(i+1);
    trampoline(fabric,p,[red,sea,0x37588c,0x4260a2,wine,sea,red][i]);fabric.finish();
    return {bed,hit:-Infinity};
  });
  let previousHit=null;
  // Balloon gantry: two different arches, seen from above mid-jump.
  for(const [i,x] of [6.4,16.08,24.13].entries()){
    const f=new Figure(prop(parent,'Balloon arch')),c=i===1?sea:red;
    for(let k=0;k<5;k++)drum(f,k%2?cream:c,x,k*.612,0,.619,.61,.619);
    drum(f,navy,x,0,0,.723,.32);
    if(i===2){oval(f,red,x,3.05,0,.617);f.finish();continue;}
    const end=i?24.13:16.08;
    const p=a=>[(x+end)/2-(end-x)*.5*cos(a*PI/28),3.05+4.39*sin(a*PI/28),0];
    hose(f,[c,c,cream,cream],.614,Array.from({length:29},(_,j)=>p(j)),32);
    f.finish();
  }
  // Tiered banks of vertical bellows. A level in the sight glass follows
  // the nearest jumper and the plunger rises with the same pressure.
  for(const side of sides)for(let i=0;i<9;i++){
    const x=8.75+2.85*i,z=side*14.44,c=[red,sea,0x32538d][i%3];
    const unit=prop(parent,'Spring piston'),f=new Figure(unit);
    const base=1+.65*(i%3);
    for(let j=0;j<4;j++)drum(f,j%2?c:cream,x,j*base/4,z,.94,base/4-.009,1);
    drum(f,navy,x,base,z,1.05,.23);
    const piston=group(unit,x,base+.24,z),m=new Figure(piston);
    drum(m,c,0,0,0,.78,1);drum(m,lemon,0,.94,0,.81,.052);m.finish();
    const cap=group(unit,x,0,z),dome=new Figure(cap);
    oval(dome,c,0,0,0,.78,.73,.78,18,7,0);dome.finish();
    pistons.push({piston,cap,x,z,base});
    for(let k=0;k<8;k++)f.box(k%2?cream:lemon,x+1.19,2.52+k*.62,z+side*.82,k%2?.23:.42,.055,.08);
    f.finish();
  }
  yield;
  const tumble=yield* playhouse(parent,f,l);yield;
  flush(f,l);yield;
  const pendants=ceilingToys(parent,chessBall,true);
  const jumpers=['kangaroo','goose','pig','sheep','koala','hornbill'];
  for(const [i,kind] of jumpers.entries()){
    const [x,z,,h]=pads[i],{body,head}=performer(parent,kind,[1.31,1.72,1.51,1.58,1.73,1.64][i],i);
    body.position.set(x,h+.05,z);body.rotation.set(0,z>0?-2.38:-.73,0,'YXZ');
    floorShade(beds[i].bed,h+.078,[[x,z,1.1,1.17,.42]]);
    beds[i].pose=stageJump(body);
    beds[i].head=head;
    pets.push(body);
  }
  // Keep the through lanes to the slide open. Spectators sit in the
  // unused edges of the round landings, well off both bridge axes.
  const audience=spectators.map(({idx,kind,x,y,z,size,a})=>{
    const {body,head}=performer(parent,kind,size,idx);
    body.name='Gallery spectator '+kind;
    body.position.set(x,y+.023,z);body.rotation.y=a;
    floorShade(body,.003/size,[[0,0,.59/size,.64/size,.35]]);
    return {head,x};
  });
  let last=0;
  const gauges=[];
  for(const s of sides){
    for(const x of [10.56,17.43,24.32,31.21])gauges.push({x,s,hand:barometer(parent,x,15.53*s)});
    for(let i=0;i<3;i++){
      const x=10.56+6.87*i;
      hose(f,[bronze],.073,[[x+1.37,6.32,15.61*s],[x+2.18,6.32,15.61*s],
        [x+2.77,7.14,15.33*s],[x+4.13,7.14,15.33*s],[x+4.64,6.32,15.61*s],[x+5.5,6.32,15.61*s]],22);
    }
  }
  yield;
  // Three landing targets have overhead hoops. Air travels through the
  // translucent slit between the two enamel rims as the pad fires.
  yield;
  const crowns=[];
  for(const n of [3,4,5]){
    yield;
    const hoop=prop(parent,'Air hoop'),cables=new Figure(hoop);
    const [x,z,r]=pads[n],g=group(hoop,x,7.79,z),m=new Figure(g),a=new Figure(g);
    const p=(i,t,y)=>[r*t*sin(i*PI/32),y,r*t*cos(i*PI/32)];
    for(let i=0;i<64;i++){
      const section=j=>[p(j,.65,0),p(j,.65,.29),p(j,.737,.29),p(j,.737,0)];
      m.join(i%8<4?red:cream,section(i),section(i+1));
      if(i%4===0)oval(a,light,...p(i,.694,-.061),.082);
    }
    for(let i=0;i<64;i+=16){
      const at=(u,h)=>{const [a,b,c]=p(i+8,u,h);return [a+x,b,c+z];};
      cables.rod(nickel,at(.69,8.05),at(.69,ceiling),.041);
    }
    ribbon(a,[0xffcc75],0,-.012,0,r*.638,.065,64);
    finish(m,a);
    cables.finish();
    const ring=group(hoop,x,7.64,z),rim=new Figure(ring);
    ribbon(rim,[lemon,lemon,cream],0,0,0,r*.56,.125,48);rim.finish();
    crowns.push({ring,x,z,r});
  }
  // Ribbed canopy lighting and fine parallel supply pipes.
  for(let i=-3;i<=3;i++){
    const z=i*3.65;
    f.rod(wine,[.1,ceiling-.35,z],[34.89,ceiling-.35,z],.13);
    for(let j=0;j<8;j++)l.rod(light,[1.3+j*4.2,ceiling-.54,z],[3.58+j*4.2,ceiling-.54,z],.066);
  }
  finish(f,l);
  return (t,x,z,y,state,rotation)=>{
    tumble(t,x,z,y,rotation);
    if(state?.padHit&&state.padHit!==previousHit){
      previousHit=state.padHit;
      const k=pads.findIndex(([u,v,r])=>Math.hypot(previousHit.x-u,previousHit.z-v)<r*.71);
      if(k>=0)beds[k].hit=t;
    }
    pendants(Math.min(.08,Math.max(0,t-last)),0,x,z,y,rotation);last=t;
    for(const pet of audience)if(pet.head)pet.head.rotation.y=.17*sin(t*2.08+pet.x);
    beds.forEach(({bed,hit,pose,head},j)=>{
      const body=pets[j],[u,v,,h]=pads[j],hz=.69+.052*j,a=(t*hz+j*.29)%1;
      const clear=1-T.MathUtils.smoothstep(Math.hypot(u-x,v-z),1.65,3.1);
      // Anchor the hem, depress on impact and let the tension overshoot once.
      const age=t-hit,phase=(a>.8?a-1:a)/hz;
      const kick=age<.46?.225*sin(16*(age+.03))*Math.exp(-5.7*age):0;
      const pet=body?(1-clear)*(.127*Math.exp(-125*phase*phase)-.035*Math.exp(-94*(phase-.183)**2)):0;
      const drop=T.MathUtils.clamp(kick+pet,-.07,.27*h);
      bed.scale.y=1-drop/h;
      bed.position.y=.05*(1-bed.scale.y);
      if(!body)return;
      // Centre the support interval on maximum bed travel. Keep the
      // original period, apex and reserved space above the visitor.
      const footTime=(a-.16)/.68,flight=T.MathUtils.clamp(footTime,0,1);
      const arc=4*flight*(1-flight),bounce=(2.5+.5*(j%3))*arc;
      const offset=body.scale.y*pose(footTime);
      const lift=bounce+offset;
      body.position.y=h+.05-drop+lift+Math.max(0,y+2.34-lift-h)*clear;
      const pitch=sin(tau*flight)*arc;
      body.rotation.x=-(j===0?.046:j===4?.176:.118)*pitch;
      body.rotation.z=.074*sin(tau*a)*arc;
      head.rotation.x=.092*pitch+.047*cos(tau*a);
    });
    for(const {ring,x:u,z:v,r} of crowns){
      const near=Math.max(0,1-Math.hypot(x-u,z-v)/r);
      ring.position.y=7.58-.41*near*y;
      ring.rotation.y=t*1.06;
      ring.scale.setScalar(1+.062*near*y);
    }
    for(const {x:u,s,hand} of gauges){
      const near=Math.max(0,1-Math.abs(u-x)/8)*(z*s>0?1:0);
      const h=pets[(s>0?0:3)+Math.max(0,Math.min(2,Math.floor((u-8)/8)))].position.y;
      hand.rotation.z=1.92-.69*(near*y+(1-near)*h);
    }
    for(const {piston,cap,x:u,z:v,base} of pistons){
      const dist=Math.hypot(x-u,z-v);
      const a=Math.max(0,1-dist/11);
      const rise=1.1+.74*sin(2.16*t+u*.37+v)+a*.54*y;
      piston.scale.y=rise;cap.position.y=base+.24+rise;
    }
  };
}

// Each face is coloured individually but shares the same radial normal.
function chessBall(f,x,y,z,r){
  const base=f.xyz.length;
  const p=(i,j)=>{
    const a=i*PI/16,b=(j-8)*PI/16;
    return [x+r*cos(b)*sin(a),y+r*sin(b),z+r*cos(b)*cos(a)];
  };
  for(let i=0;i<32;i++)for(let j=0;j<16;j++){
    const c=((i>>1)+(j>>1))%2?ink:cream;
    f.tri(c,p(i,j),p(i,j+1),p(i+1,j+1));
    f.tri(c,p(i,j),p(i+1,j+1),p(i+1,j));
  }
  (f.balls??=[]).push([base,f.xyz.length,x,y,z,r,r,r]);
}

const cobalt=0x405a6c,poppy=0xb84f4b,rose=0xce9187,citron=0xd2a660,jade=0x407c71;
function sky(c,w,h){
  const dawn=c.createLinearGradient(0,0,0,h);
  dawn.addColorStop(0,'#447380');dawn.addColorStop(.54,'#98bbb4');
  dawn.addColorStop(.75,'#f3d4ae');dawn.addColorStop(1,'#c27d75');
  c.fillStyle=dawn;c.fillRect(0,0,w,h);
  for(let j=0;j<10;j++){
    const x=w*((j*.417)%1),y=h*(.13+.53*((j*.623)%1)),r=h*(.031+j*.002);
    c.fillStyle=j%2?'#eddfc4':'#deb8ad';
    c.beginPath();
    for(let k=0;k<5;k++)c.arc(x+(k-2)*r,y,r*(1.81-.43*Math.abs(k-2)),0,tau);
    c.fill();
  }
}
function colonnade(parent,x,z,angle){
  const wall=group(parent,x,0,z,angle),f=new Figure(wall);
  wall.scale.y=(ceiling-.06)/9;
  wall.scale.x=.966;
  panel(wall,0,4.55,0,29.82,8.92,0,sky,1024);
  for(let j=0;j<5;j++){
    const a=j*5.92-11.84,c=[poppy,cobalt,citron,jade,rose][j];
    arch(f,[ink],a,4.79,.28,2.39,.57,.29);
    arch(f,[c],a,4.79,.55,2.47,.39,.34);
    for(const s of sides){
      f.box(ink,a+2.675*s,2.38,.28,.57,4.78,.29);
      f.box(c,a+2.665*s,2.38,.55,.39,4.78,.34);
    }
    for(let i=-3;i<=3;i++)f.box(i%2?cream:ink,a+i*.84,8.32,.36,.834,.69,.23);
  }
  f.box(cobalt,0,.41,.35,29.77,.82,.48);
  f.box(poppy,0,7.84,.37,29.77,.22,.43);f.finish();
}

const peacock=0x235854;
function die(f,i,x,y,z,k,col){
  const n=[40,3,4,6][i],a=i===2?PI/4:0;
  const p=(j,r)=>[x+r*sin(a+j*tau/n),y,z+r*cos(a+j*tau/n)];
  for(let j=0;j<n;j++){
    f.tri(col,p(j,k),p(j+1,k),p(j,k*.81));
    f.tri(col,p(j,k*.81),p(j+1,k),p(j+1,k*.81));
  }
}
// Four enamel dials on the reverse of the balcony sign repeat the floor
// inlays. Their centres light up one by one, even in reverse route order.
const tints=[poppy,citron,jade,rose];
function* tally(parent){
  const dial=group(parent,.226,8.37,0,PI/2);
  const bezel=new Figure(dial),pilot=[],chase=[];
  for(const s of sides){
    for(const y of [-.737,.737])bezel.box(bronze,0,y,.023,11.83,.028,.038);
    for(let j=0;j<3;j++)bezel.box(bronze,4.344*s,.19*(j-1),.038,j===1?2.75:2.264,.047,.054);
    oval(bezel,cream,6.103*s,0,.045,.127);
  }
  for(let j=0;j<4;j++){
    const x=(j-1.5)*1.497;
    bezel.rod(bronze,[x,0,0],[x,0,.105],.662,.638,36);
    bezel.rod(ink,[x,0,.103],[x,0,.148],.587,.587,36);
    const g=group(dial,x,0,.152),m=new Figure(g);
    g.rotation.x=PI/2;
    die(m,j,0,0,0,.491,tints[j]);
    m.finish();
    const lamp=group(g);lamp.name='Prism indicator '+(j+1);
    const lens=new Figure(lamp);
    die(lens,j,0,.012,0,.491,0xffe6a4);
    oval(lens,cream,0,.014,0,.094,.043,.094);
    finish(new Figure(lamp),lens);
    lamp.visible=false;pilot.push(lamp);
  }
  bezel.finish();
  // Lamps wired in six parallel runs chase down both bridge rails.
  for(let j=0;j<6;j++){
    const strip=group(parent),lit=new Figure(strip);strip.name='Prism rail lights';
    for(const {frames,w} of prismNet.lines)for(const side of sides)for(let i=j;i<frames.length;i+=6)
      oval(lit,j%2?0xffde9c:cream,...frames[i].p(side*w,1.215),.065,.065,.065,7,4);
    finish(new Figure(strip),lit);strip.visible=false;chase.push(strip);yield;
  }
  return (t,mask,encore)=>{
    pilot.forEach((lamp,i)=>lamp.visible=!!(mask&(1<<i)));
    chase.forEach((strip,j)=>strip.visible=encore>0&&((Math.floor(t*11)+j)%6<2));
  };
}
export function* prism(parent){
  const f=new Figure(parent),l=new Figure(parent),tops=[],plates=[],rotors=[];
  for(const s of sides)for(const u of [16.95,45.64])colonnade(parent,u,s*15.44,s>0?PI:0);
  colonnade(parent,57.89,0,-PI/2);
  f.box(0xd8c8ad,30.8,.009,0,53.04,.022,30.7);
  checks(f,0x253844,53,30,30.8,0,.031,1.5);
  for(let i=-6;i<=6;i++)f.box(i%2?0xbc796f:0x88a099,30.8,ceiling-.13,2.35*i,53.21,.12,2.345);
  yield;
  yield* galleries(prismNet,parent,f,l,false);yield;
  spiralSlide(parent,f,l);yield;
  // Cantilevered hourglass piers with flared capitals and a ring of
  // illuminated windows, clear of both overpasses.
  for(const [x,z,h] of [[51,9.22,8.85],[10,10.39,7.4],[34,-9.9,7.9]]){
    for(const [y,r,d,q,col] of [[.05,1.61,.27,1.54,wine],[.32,1.48,.086,1.48,citron],[.406,1.45,.71,.952,jade],
      [1.11,.95,h-3.08,.72,peacock],[h-1.97,.78,1.18,1.67,cobalt],[h-.79,1.75,.39,2.42,rose]])
      drum(f,col,x,y,z,r,d,q,28);
    for(let j=0;j<10;j++){
      const a=j*PI/5,p=(r,y)=>[x+r*cos(a),y,z+r*sin(a)];
      f.rod(bronze,p(1,1),p(.8,h-1.93),.069);
      l.rod(0xffdfae,p(1.069,1.4),p(.886,h-2.05),.026);
    }
    ribbon(l,[cream],x,h-.797,z,1.44,.281);yield;
  }
  const court=[],score=yield* tally(parent),hoists=[];yield;
  for(const [i,[x,z,h]] of switches.entries()){
    const tint=tints[i];
    drum(f,navy,x,h+.024,z,1.514,.045,1.493,56);
    ribbon(f,[bronze],x,h+.071,z,1.208,.24,56);
    ribbon(f,[ink],x,h+.074,z,1.23,.18,56);
    const top=group(parent,x,h+.196,z),m=new Figure(top),lit=new Figure(top);
    top.name='Prism plunger '+(i+1);
    drum(m,wine,0,-.166,0,1.193,.119,1.185,48);
    drum(m,tint,0,-.047,0,1.19,.048,1.13,48);
    ribbon(m,[cream],0,.003,0,1.04,.024,48);
    die(lit,i,0,.007,0,.827,cream);
    finish(m,lit);yield;
    const halo=contactRing(parent,x,h+.08,z,1.222,.201);
    const wave=group(parent,x,h+.103,z),rays=new Figure(wave);
    ribbon(rays,[0xffdd93],0,0,0,.952,.048,60);
    ribbon(rays,[cream],0,.01,0,.84,.014,60);
    for(let j=0;j<24;j++){
      const a=j*PI/12;
      rays.rod(j%3?cream:0xffca6b,[.92*sin(a),0,.92*cos(a)],[sin(a),j%3?.51:1,cos(a)],.019,.006);
    }
    finish(new Figure(wave),rays);
    plates.push({top,halo,wave,x,z,h,charge:0,latched:false,age:2});
  }
  for(const [j,s] of sides.entries()){
    const c=j?jade:poppy,x=j?43:7.22,z=j?10:-8.5;
    const pedestal=prop(parent,'Prism globe'),f=new Figure(pedestal),l=new Figure(pedestal);
    drum(f,peacock,x,0,z,2.01,.29,2);
    drum(f,c,x,.29,z,1.88,2.72,.064);
    ribbon(f,[citron],x,.297,z,1.909,.067);
    const g=group(pedestal,x,4.78,z),m=new Figure(g);
    chessBall(m,0,0,0,1.39);
    for(const tilt of sides){
      const at=k=>[1.83*sin(k*PI/20),tilt*1.159*cos(k*PI/20),1.43*cos(k*PI/20)];
      hose(m,[tilt>0?citron:rose],.061,Array.from({length:40},(_,k)=>at(k)).concat([at(0)]),56);
    }
    m.finish();yield;tops.push(g);court.push([x,z,3.27,3.27,.49]);
    finish(f,l);
    const u=j?36:26,v=j?10.87:-5.32;
    {
      const unit=prop(parent,'Prism lift'),f=new Figure(unit),l=new Figure(unit);
      for(let k=0;k<16;k++)drum(f,k%2?0x263947:ivory,u,k*.532,v,1.098,.53);
      drum(f,bronze,u,8.51,v,1.21,.149);
      // Two helical cages carry the inlaid balls the long way to the roof.
      const p=(t,d)=>[u+d*sin(t*tau*2),.84+t*9.72,v+d*cos(t*tau*2)];
      for(const d of [1.379,1.701])hose(f,[c,c,ivory,ivory],.093,Array.from({length:73},(_,i)=>p(i/72,d)),96);
      const spindle=group(unit,u,9.8,v),rotor=new Figure(spindle);
      for(let k=0;k<6;k++){
        const a=k*tau/6,pt=(r,d,y)=>[r*sin(a+d),y,r*cos(a+d)];
        rotor.tri(c,pt(.15,0,0),pt(2.2,.72,.125),pt(2.2,.23,.235));
        rotor.rod(bronze,pt(.19,0,.01),pt(2.27,.24,.273),.038);
        oval(rotor,k%2?citron:rose,...pt(2.27,.24,.273),.135);
      }
      drum(rotor,bronze,0,-1.18,0,.161,1.81);
      rotor.finish();rotors.push(spindle);
      const beads=[];hoists.push({p,beads});
      court.push([u,v,1.88,1.88,.31]);
      for(let k=0;k<4;k++){
        const bead=group(unit),ball=new Figure(bead);
        oval(ball,k%2?citron:rose,0,0,0,.295);ball.finish();
        beads.push(bead);
      }
      // High serpentine headers cross above the stair system, not through it.
      hose(f,[c,c,ivory,ivory],.238,[[u,10.24,v],[u,12.21+j*.7,v],[u-3,12.44+j*.71,v],
        [22,12.44+j*.71,-v],[x,12.36+j*.67,z],[x,9.72,z]],83);
      drum(f,bronze,x,9.65,z,.52,.37,.386);
      oval(l,0xffe2aa,x,9.59,z,.376,.118,.376);
      finish(f,l);
    }
  }
  floorShade(parent,.046,court);
  const mobiles=ceilingToys(parent,chessBall);
  finish(f,l);
  let prev=0,phase=0;
  return (t,x,z,y,state,rotation)=>{
    const dt=Math.max(0,Math.min(.1,t-prev));prev=t;
    const mask=state?.prize?.mask||0,encore=mask===15?1:0;
    for(const [i,b] of plates.entries()){
      const on=!!(mask&(1<<i));
      b.age=on&&!b.latched?0:b.age+dt;
      b.latched=on;
      b.charge+=((on?1:0)-b.charge)*(1-Math.exp(-dt*(on?28:7)));
      const pulse=on?Math.min(1,b.age/.92):1;
      const plate=state?.floorKeys?.prism[i].plate;
      b.top.position.y=b.h+(plate?.height??.196);
      b.halo.press(plate);
      b.wave.visible=pulse<1;
      const radius=1.42+1.53*(1-(1-pulse)**2);
      b.wave.scale.set(radius,.02+1.42*sin(pulse*PI)**2,radius);
      b.wave.position.y=b.h+.112-.13*pulse**5;
    }
    score(t,mask,encore);
    const power=encore>0?1:0;
    mobiles(dt,.105+plates[3].charge*.5+1.61*power,x,z,y,rotation);
    phase+=dt*(.064+.16*plates[0].charge+.25*power);
    for(let i=0;i<2;i++){
      const top=tops[i],lift=plates[i+1].charge;
      top.position.y=4.764+.269*sin(t*.976+i)+lift*2.07;
      top.rotation.set(t*.22,phase*4+.54*i,phase*2.51);
      const {beads,p}=hoists[i];
      for(const [j,bead] of beads.entries()){
        const q=(phase+j*.25)%1;bead.position.set(...p(q,1.54));
        bead.scale.setScalar(Math.min(1,16*q,16*(1-q)));
      }
      rotors[i].rotation.y+=dt*(.35+2*lift+power*2);
    }
  };
}