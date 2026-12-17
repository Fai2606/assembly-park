// The mezzanine looks out over the port; the observation glass faces +Z.
import * as T from '../vendor/three.module.min.js';
import {Figure,group,sin,cos,tau,sides,PI,drum,hose,floorShade} from './scenics.js?v=54';
import {cast} from './foundry.js?v=54';
import {enamel} from './dairy-panels.js';
import {gateZ,deckHeight} from './dairy-lab.js';
import {atRailing,gallery,screenZ} from './dairy-gallery.js';
import {turning} from './orbital.js';

const {rail,signal,light,amber,glassBlue}=enamel;
const black=0x091524,deep=0x112940,blue=0x274963,steel=0x53758c,
  pad=0x1c3656,sky=0x42dffd,gold=0xffaa53,green=0x84f6cb;
const helmZ=29.88;
export function bridgeLimit(x,z,r){
  return atRailing(x,z,r)||Math.abs(x)>14.24-r||z>screenZ(x)-.63-r||
    Math.hypot(x,Math.max(0,z-helmZ-1.04))<1.17+r&&z>helmZ+.87-r||
    Math.abs(x)>2.27-r&&Math.abs(x)<7.69+r&&z>28.42-r||
    Math.abs(x)>=7.69&&z>Math.min(29.42,screenZ(x)-2.38)-r;
}
function bulkhead(root){
  const f=new Figure(root),l=new Figure(root);
  gallery(root);
  for(const s of sides){
    const x=s*13.25;
    drum(f,deep,x,-deckHeight,gateZ+.54,.42,7.28,.42);
    turning(f,x,-2.25,gateZ+.54,.51,[[.36,.54,steel],[.66,.63,signal],[1.57,1.15,rail],[1.77,1.19,blue]]);
    f.box(black,s*14.13,2.21,26.97,.44,4.48,8.42);
    for(let i=0;i<14;i++){
      f.box(steel,s*13.855,2.14,23.43+i*.56,.16,3.92,.185);
      if(i%3===2)l.box(glassBlue,s*13.74,2.28,23.43+i*.56,.066,2.75,.127);
    }
    for(const x of [8.32,12.91]){
      f.box(steel,s*x,.014,25.31,.137,.014,8.25);
      l.box(glassBlue,s*x,.029,25.31,.045,.01,8.21);
    }
  }
  // Overhead coaming across the windscreen, recessed lights below the bridge.
  f.block(black,0,6.89,30.25,26.52,.531,9.92,.315);
  for(const s of sides){
    for(const x of [8.36,11.71]){
      f.box(blue,s*x,-.618,22.27,1.21,.127,3.34);
      l.box(glassBlue,s*x,-.701,22.27,.118,.094,2.682);
    }
    f.rod(blue,[s*2.88,6.58,33.2],[s*2.88,5.49,33.2],.116);
    f.rod(steel,[s*1.54,6.61,32.55],[s*11.03,6.688,28.51],.218);
  }
  for(const y of [.15,1.27,5.91,6.33]){
    let a;
    for(let i=-12;i<=12;i++){
      const x=i*1.21,z=screenZ(x);
      if(a){
        const b=[x,y,z];
        f.rod(y>5?blue:deep,a,b,y>5?.21:.26);
        if(y===5.91||y===1.27)l.rod(sky,[a[0],y,a[2]-.282],[x,y,z-.282],.041);
      }
      a=[x,y,z];
    }
  }
  for(const s of sides){
    for(const x of [6.67,11.98]){
      const p=(r,y)=>[r*s,y,screenZ(r)-.47];
      const u=p(x+1.4,1.1),v=p(x,3.95),w=p(x-2.94,6.14);
      f.rod(blue,u,v,.252,.237,8);
      f.rod(blue,v,w,.234,.29,8);
      f.rod(black,w,[s*(x-3.21),7.31,w[2]-1.94],.392);
      l.rod(sky,[v[0],v[1],v[2]-.25],[w[0],w[1],w[2]-.265],.039);
    }
    f.rod(blue,[0,6.83,31.11],[s*10,7.17,26.38],.388);
    const u=[s*1.13,6.41,32],v=[s*10.79,6.85,27.68];
    f.rod(steel,u,v,.321);
    l.rod(glassBlue,[u[0],u[1]-.32,u[2]],[v[0],v[1]-.32,v[2]],.076);
  }
  cast(f);cast(l,true);
}

// A bowed panoramic window looking out over the actual park.
function panorama(parent,outlook){
  const n=32,geom=new T.PlaneGeometry(29.32,6.32,n,1);
  const pos=geom.attributes.position;
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i);pos.setXYZ(i,x,pos.getY(i)+3.16,screenZ(x));
  }
  outlook.pane(parent,geom,'Observation window',true);
}

// Dial/radar graphics are geometry on the angled luminous glass.
function avionics(g,w,h,mode){
  const f=new Figure(g),l=new Figure(g);
  f.block(black,0,0,0,w+.14,h+.155,.168,.126);
  f.block(steel,0,0,.086,w+.057,h+.078,.077,.112);
  f.block(0x063456,0,0,.131,w,h,.051,.128);
  // Flat, back-lit dial graphics. Two triangles per mark regardless
  // of width. The glass and its bezel are the only relief here.
  const line=(a,b,c,d,t=sky,r=.013)=>{
    const k=r/Math.hypot(a-c,b-d),u=k*(d-b),v=k*(a-c);
    const p=[a+u,b+v,.174],q=[a-u,b-v,.174],m=[c-u,d-v,.174],n=[c+u,d+v,.174];
    l.tri(t,p,q,m);l.tri(t,p,m,n);
  };
  const R=h*.389;
  for(let i=0;i<10;i++)line((i-4.5)*w*.086,-R,(i-4.5)*w*.086,-R+.072,i%3?green:amber,.019);
  for(const x of [-.39,.39])for(let i=0;i<6;i++){
    const y=(i-1.89)*h*.105,run=w*(.071+.041*sin(i*41+x));
    line(x*w-run/2,y,x*w+run/2,y,i%3?sky:gold,.016);
  }
  const axis=group(g,0,0,.208),needle=new Figure(axis);
  if(!mode){
    // Projected orbital approach. One moving point orbits the paired beacons.
    const node=(x,y,r,c)=>l.tri(c,[x-r,y-r,.194],[x+r,y-r,.194],[x,y+r,.194]);
    for(let i=-3;i<=3;i++)line(i*w*.071,-R*.642,i*w*.071,R*.851,0x115b74,.008);
    for(let i=-2;i<=2;i++)line(-w*.253,i*R*.343+.05,w*.253,i*R*.343+.05,0x115b74,.008);
    const point=a=>[cos(a)*w*.236,sin(a)*R*.476+.07+.103*cos(a),.186];
    for(let j=0;j<28;j++){
      const u=j*tau/28,v=(j+1)*tau/28,p=point(u),q=point(v);
      const bottom=([x,y,z])=>[x*.94,y*.91,z];
      l.tri(green,p,q,bottom(p));l.tri(green,bottom(p),bottom(q),q);
    }
    node(-.106,.124,.057,light);node(.167,-.021,.039,sky);
    needle.rod(amber,[.57*R,0,0],[.57*R,0,.018],.049,.049,8);
    cast(f);cast(l,true);cast(needle,true);return axis;
  }
  for(const r of [R*.54,R*.832]){
    const n=24;
    for(let i=0;i<n;i++){
      const a=i*tau/n,b=(i+1)*tau/n;
      const pt=a=>[r*sin(a),r*cos(a)+.054,.175];
      const tint=i%3?sky:glassBlue,base=a=>[(r-.023)*sin(a),.054+(r-.023)*cos(a),.175];
      l.tri(tint,pt(a),pt(b),base(a));l.tri(tint,pt(b),base(a),base(b));
    }
  }
  axis.position.y=.054;
  needle.rod(mode?amber:green,[-.1,0,0],[R*.84,0,0],.025,.009,6);
  l.rod(light,[0,-.021,.179],[0,.131,.179],.018);
  cast(f);cast(l,true);cast(needle,true);
  return axis;
}
function pilot(deck,s,crewMember){
  const station=group(deck,4.56*s,0,30.14,PI+s*.24);
  const f=new Figure(station),l=new Figure(station);
  // A high backed bucket chair with a split headrest and pivoting pedestal.
  turning(f,0,0,0,.751,[[.129,.715,steel],[.218,.418,black],[.72,.252,rail],[.8,.485,blue]]);
  f.form(black,0,0,0,[[.72,1.12,1.17],[.94,1.43,1.49],[1.032,1.35,1.41,0,0,steel],[1.13,1.25,1.29,0,0,pad]],.34);
  f.form(deep,0,0,0,[[.81,1.49,.43,.46],[1.46,1.56,.411,.65,0,blue],[2.14,1.36,.39,.83],
    [2.31,.85,.27,.857,0,steel],[2.44,.86,.28,.86,0,blue]],.3);
  for(const u of sides){
    f.rod(blue,[u*.587,.82,.47],[u*.729,1.494,.17],.122);
    f.block(steel,u*.704,1.51,0,.202,.147,1.013,.24);
    l.rod(sky,[u*.621,1.192,.816],[u*.506,2.132,1.034],.03);
    l.box(u*s>0?amber:green,.71*u,1.598,-.266,.119,.032,.26);
  }
  const row=group(station,0,1.631,-1.563);
  row.rotation.x=-.586;
  const hand=avionics(row,2.718,1.216,s>0);
  f.form(pad,0,0,.18,[[1.172,1.3,.214,.63],[1.42,1.337,.238,.72],[2.068,1.131,.197,.838],[2.177,.884,.144,.889,0,steel]],.27);
  f.block(steel,0,1.627,1.083,.581,.269,.114,.19);
  l.box(black,0,1.604,1.149,.49,.143,.022);
  for(let j=0;j<3;j++)l.box(j===2?amber:sky,(j-1)*.129,1.604,1.165,.085,.064,.012);
  f.form(blue,0,0,-1.79,[[0,3.69,1.05],[.86,3.22,.745],[1.34,3.73,1.04]],.23);
  for(let j=-5;j<=5;j++)l.box(j%3?glassBlue:gold,j*.289,1.312,-1.144,.15,.058,.197);
  cast(f);cast(l,true);
  floorShade(station,.017,[[0,0,1.13,1.076,.65]]);
  // Duty operators at the two side arrays monitor the trim of the ship.
  const wing=group(deck,s*9.89,0,31.48,PI+s*.56),bay=new Figure(wing);
  bay.form(blue,0,0,0,[[0,4.63,1.56],[.2,4.72,1.51],[1.4,4.06,1.12],[1.57,4.65,1.65,0,0,rail]],.12);
  cast(bay);
  const gauges=[hand];
  for(const u of sides){
    const a=group(wing,u*1.049,2.249,-.31);
    a.rotation.x=-.39;gauges.push(avionics(a,1.845,1.142,u<0));
  }
  const cap=group(deck,s*3.22,5.62,33.085,PI+s*.148);
  cap.rotation.x=.46;gauges.push(avionics(cap,3.02,1.02,s<0));
  const rig={station:true},staff=crewMember(group(wing,.65*s,0,1.251,PI),'Engineer',rig);
  return time=>{
    staff(time,100,100);
    rig.left.rotation.x=-1.49+.046*sin(time*3);
    rig.right.rotation.x=-1.47+.045*sin(time*3+s);
    rig.head.rotation.y=.61*sin(time*.63);
    for(const [j,g] of gauges.entries())g.rotation.z=j===0?-.44+.11*sin(time*.83+s):s*time*(.45+j*.167);
  };
}

export function* flightDeck(root,crewMember,outlook){
  const deck=group(root,0,deckHeight,0);deck.name='Navigation bridge';
  bulkhead(deck);
  panorama(deck,outlook);
  yield;
  const pilots=[];
  for(const s of sides){pilots.push(pilot(deck,s,crewMember));yield;}
  const helm=group(deck,0,0,helmZ);
  const f=new Figure(helm),l=new Figure(helm);
  f.form(blue,0,0,1.66,[[0,2.39,1.39],[.214,2.33,1.34,0,0,steel],[1,1.73,.886],[1.34,2.47,1.39,0,0,black]],.315);
  const panel=group(helm,0,1.784,1.66,PI);panel.rotation.x=-.59;
  const bar=avionics(panel,2.38,1.19,true);
  f.block(black,0,1.452,1.978,2.384,.89,.78,.21);
  for(let j=-3;j<=3;j++)f.block(j%2?green:gold,j*.163,1.39,.99,.112,.069,.156,.17);
  // A fixed yoke on the console. The only moving parts are the dials.
  const stick=new Figure(group(helm,0,.978,.773));
  stick.rod(steel,[0,0,.035],[0,0,.66],.165);
  stick.rod(black,[0,0,-.088],[0,0,.072],.196);
  stick.rod(amber,[0,0,-.099],[0,0,-.061],.084);
  hose(stick,[rail],.067,[[-.942,.47,0],[-.925,.127,0],[-.78,.018,0],[0,0,0],[.78,.018,0],[.925,.127,0],[.942,.47,0]],22);
  for(const s of sides){
    drum(stick,signal,.942*s,.195,0,.105,.373,.103,10);
    drum(stick,amber,.942*s,.567,0,.069,.047,.061,10);
  }
  cast(stick);
  for(const s of sides)for(let j=0;j<5;j++){
    const x=s*(1.084-j*.111);
    l.box(j<2?sky:green,x,1.363,1.051,.073,.038,.136);
  }
  cast(f);cast(l,true);
  return time=>{
    for(const act of pilots)act(time);
    bar.rotation.z=-1.57+.077*sin(.54*time);
  };
}
