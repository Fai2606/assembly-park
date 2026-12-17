// A pair of flight desks. Pressure and delivery share one chassis and read
// the actual pump, whisk and dosing travel. +Z faces the aisle.
import {Figure,group,PI,sin,cos,sides,floorShade} from './scenics.js?v=54';

import {cast} from './foundry.js?v=54';

export const enamel={
  ink:0x222b35,slate:0x425160,shell:0xebe9de,jade:0x668c89,
  rail:0xb1bdc1,steel:0x788791,pale:0xd2ddd9,signal:0xe5482e,oxide:0xb33128,
  amber:0xffba52,light:0xfff8e8,glassBlue:0xa1e7ef
};
const {ink,slate,shell,rail,steel,signal,amber,light}=enamel;
const black=0x12161f,mint=0x6fffd5,red=0xff553c;
const angle=1.13,X=8.04,Z=3.86,W=2.46;
// Continue the back of the rack into the service alley, leaving no gap
// between the cabinet and the wall into which the cat can wedge itself.
export function behindDesk(x,z,margin){
  const dx=Math.abs(x)-X,dz=z-Z;
  const u=dx*cos(angle)+dz*sin(angle);
  const v=-dx*sin(angle)+dz*cos(angle);
  return Math.hypot(Math.max(0,Math.abs(u)-W),Math.max(0,v-1.17))<margin||
    Math.hypot(u-1.49,v-1.579)<margin+.473;
}

// Chamfered front panel with one continuous edge and no buried back face.
function fascia(f,c,x,y,z,w,h,d,r=.065,trim=c){
  const rim=(v,b)=>{
    const a=w*.5-b,k=h*.5-b,m=r-b*.45;
    return [[-a+m,-k],[a-m,-k],[a,-k+m],[a,k-m],[a-m,k],[-a+m,k],[-a,k-m],[-a,-k+m]]
      .map(([u,t])=>[x+u,y+t,v]);
  };
  const b=Math.min(r*.52,d*.41),side=rim(z-b,0),front=rim(z,b);
  f.join(c,rim(z-d,0),side);f.join(trim,side,front);
  for(let i=1;i<7;i++)f.tri(c,front[0],front[i],front[i+1]);
}
function meter(f,l,parent,x){
  const y=.06;
  const disc=(c,z,r,d,fig=f)=>fig.rod(c,[x,y,z-d],[x,y,z],r,r,24);
  disc(steel,.064,.509,.086);disc(black,.088,.463,.04);
  disc(0xffecd1,.109,.408,.034,l);
  const mark=(a,r,z)=>[x+sin(a)*r,y+cos(a)*r,z];
  for(let i=-8;i<=8;i++){
    const a=i*.167,b=i%2?.018:.036;
    const r=i%2?.31:.255;
    const c=i>=5?signal:ink;
    l.tri(c,mark(a-b,.376,.12),mark(a+b,.376,.12),mark(a,r,.12));
  }
  l.box(ink,x,y-.229,.122,.178,.025,.012);
  const pivot=group(parent,x,y,.135),hand=new Figure(pivot);
  pivot.name='Gauge needle';
  hand.tri(0xd5311c,[-.033,-.098,0],[0,.362,0],[.033,-.098,0]);
  cast(hand,true);
  disc(black,.159,.069,.037);
  return pivot;
}

// A small raised switch with a luminous face. Ten triangles including
// the bevel, with no hidden bottom or separate bulb per key.
function key(f,l,x,y,z,w,h,c){
  const row=(v,t)=>[[x-w/2+t,y-h/2+t,v],[x+w/2-t,y-h/2+t,v],
    [x+w/2-t,y+h/2-t,v],[x-w/2+t,y+h/2-t,v]];
  const p=row(z,.018);
  f.join(c,row(z-.076,0),p);
  l.tri(c,p[0],p[1],p[2]);l.tri(c,p[0],p[2],p[3]);
}
function keyboard(parent,s){
  const g=group(parent,0,1.385,.407);
  g.rotation.x=-1.225;
  const f=new Figure(g),l=new Figure(g);
  fascia(f,shell,0,0,-.02,4.96,1.43,.239,.155);
  fascia(f,black,0,0,.015,4.69,1.21,.082,.092);
  const ivory=0xefe7cf;
  for(const side of sides){
    const u=side*1.456;
    fascia(f,slate,u,0,.04,1.483,.94,.047,.05);
    const sets=side*s>0?[0x79d9da,ivory,amber,red]:[ivory,red,0x97ecc3,ivory];
    for(let j=0;j<3;j++)for(let i=0;i<6;i++){
      const tint=j===0?(i%3===0?amber:ivory):sets[(Math.floor(i/2)+j-1)%4];
      key(f,l,u+(i-2.5)*.223,(j-1)*.277,.104,.19,.201,tint);
    }
    // A pair of mechanical faders on slotted guides.
    for(let i=0;i<2;i++){
      const x=side*(.158+i*.278);
      f.box(steel,x,0,.036,.1,.815,.031);
      f.box(black,x,0,.059,.048,.759,.027);
      const y=(i?.204:-.152)*s*side;
      f.box(rail,x,y,.096,.053,.073,.067);
      f.rod(i?signal:shell,[x-.108,y,.147],[x+.108,y,.147],.069,.069,8);
    }
  }
  cast(f);cast(l,true);
}

function instruments(parent,s){
  const face=group(parent,0,2.33,-.18);
  face.rotation.x=-.195;
  const f=new Figure(face),l=new Figure(face),led=new Figure(face);
  fascia(f,shell,0,0,-.071,4.88,1.76,.7,.247,rail);
  fascia(f,ink,0,0,-.022,4.654,1.535,.095,.166);
  fascia(f,black,0,.073,.009,4.502,1.214,.07,.112);
  for(const u of sides){
    for(let j=0;j<5;j++)f.box(steel,2.07*u,.347-j*.133,.032,.188,.052,.039);
    f.rod(rail,[2.168*u,-.566,-.04],[2.168*u,-.566,.015],.047);
  }
  const first=meter(f,l,face,-1.339),second=meter(f,l,face,1.339);
  // Recessed phosphor scope, ruled graticule and a continuous trace.
  fascia(f,steel,0,.133,.057,1.391,.995,.065,.14);
  fascia(f,ink,0,.133,.085,1.291,.907,.044,.128);
  fascia(l,0x0e363b,0,.133,.106,1.126,.763,.043,.126);
  for(let i=-2;i<=2;i++)l.box(0x216264,i*.165,.133,.112,.011,.627,.005);
  for(let i=-1;i<=1;i++)l.box(0x206063,0,.133+i*.158,.113,1.027,.011,.005);
  for(let i=0;i<14;i++)key(f,led,(i-6.5)*.269,-.56,.059,.231,.104,i>10?red:i>7?amber:mint);
  cast(f);cast(l,true);
  const bar=cast(led,true),lit=bar.geometry.attributes.color.array.slice();
  const beam=new Figure(face);
  for(let i=0;i<32;i++){
    const x=i/32-.5;
    const p=(a,d)=>[a,.133+d,.134];
    beam.tri(mint,p(x,-.017),p(x,.017),p(x+1/32,.017));
    beam.tri(mint,p(x,-.017),p(x+1/32,.017),p(x+1/32,-.017));
  }
  const line=cast(beam,true);
  line.name='Phosphor trace';
  const pos=line.geometry.attributes.position,rest=pos.array.slice();
  let level=-1,phase=-1;
  return (a,b,clock)=>{
    first.rotation.z=1.166-2.41*a;
    second.rotation.z=1.166-2.41*b;
    const n=1+Math.round(13*Math.max(a,b));
    if(n!==level){
      level=n;
      const col=bar.geometry.attributes.color;
      for(let i=0;i<col.count;i++){
        const k=i<level*6?1:.077;
        col.setXYZ(i,k*lit[i*3],k*lit[i*3+1],k*lit[i*3+2]);
      }
      col.needsUpdate=true;
    }
    const tick=Math.floor(clock*18);
    if(tick===phase)return;
    phase=tick;
    for(let i=0;i<pos.count;i++){
      const x=rest[i*3],wave=sin((s<0?12:17)*x-tick*.28);
      pos.setY(i,rest[i*3+1]+(.038+.181*a)*wave+.059*b*sin(41*x+tick*.31));
    }
    pos.needsUpdate=true;
  };
}

export function instrumentBay(root,s,crewMember){
  const g=group(root,s*X,0,Z,-s*angle),f=new Figure(g);
  g.name=s<0?'Lift instruments':'Dosing instruments';
  // Tapered service plinth and an orange crash bar under the writing edge.
  f.form(ink,0,0,0,[[.015,4.56,1.67],[.16,4.66,1.66],[.233,4.46,1.51],
    [.33,4.17,1.44,-.03,0,rail],[.89,4.17,1.44,-.03,0,slate],
    [.994,4.74,1.72,.032,0,shell],[1.43,4.56,.563,-.467,0,steel]],.114);
  for(const u of sides){
    for(let i=0;i<9;i++)f.box(black,u*(.46+i*.15),.574,.694,.071,.366,.025);
    f.rod(rail,[u*2.055,.881,.626],[u*2.055,1.044,1.129],.086);
  }
  f.rod(signal,[-2.22,1.048,1.139],[2.22,1.048,1.139],.096,.096,12);
  f.box(steel,0,1.439,-.523,4.338,.527,.544);
  cast(f);
  floorShade(g,.023,[[0,0,3.285,1.274,.61],[1.49*s,1.579,.64,.49,.49]]);
  keyboard(g,s);
  const update=instruments(g,s);
  const station=group(g,s*1.49,0,1.579,PI),rig={station:true};
  const operator=crewMember(station,'Engineer',rig);
  station.name='Flight engineer';
  return (pressure,flow,whip,dose,clock)=>{
    const a=s<0?pressure:whip,b=s<0?flow:dose;
    update(a,b,clock);
    operator(clock+s,100,100);
    rig.head.rotation.x=.462-.27*a;
    rig.head.rotation.y=.26*sin(clock*1.31)+s*.44*b;
    rig.left.rotation.x=-1.116+.076*sin(clock*4.53+s);
    rig.right.rotation.x=-1.167+.104*cos(clock*4.22+s+3.14*a);
  };
}
