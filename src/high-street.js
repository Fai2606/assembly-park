import * as T from '../vendor/three.module.min.js';
import {Figure,group,finish,drum,oval,panel,cos,sin,PI,sides,navy,petrol,sea,cream,red,wine,light,lemon,foam} from './scenics.js?v=54';
import {reflectiveGlass} from './directory.js?v=54';
import {garland} from './nightlights.js?v=54';
import {visitGroup} from './rooms.js?v=38';
import {shops} from './shop-rooms.js?v=57';
import {mobile} from './mobile.js?v=43.6';
import {terrace} from './street-studies.js';
import {roomScale as scale} from './service-walls.js?v=57';
const brass=0xd49c58, door=3.5, halfDepth=8.9*scale;
const {abs,hypot}=Math, {smootherstep:smooth,damp}=T.MathUtils;

function canopy(f,x,w,clr,n){
  for(let j=0;j<n;j++){
    const color=j%2?cream:clr,a=x-w/2+w*j/n,b=a+w/n;
    // Quarter-round canvas ribs, each ending in a scallop.
    const edge=(u,i)=>[u,3.64+.94*cos(i*PI/12),3.65+1.29*sin(i*PI/12)];
    for(let i=0;i<6;i++){
      f.tri(color,edge(a,i),edge(b,i),edge(a,i+1));
      f.tri(color,edge(b,i),edge(b,i+1),edge(a,i+1));
      const p=t=>[a+(b-a)*t/6,3.64-.203*sin(t*PI/6),4.94];
      f.tri(color,edge(a,6),p(i),p(i+1));
    }
  }
}

export {terrace};
const singleBay=new Set(['post','keys','eggs','pillows',...Object.keys(terrace)]);
// Keep the street masonry neutral. Trade colours belong on the joinery,
// canopies and signs, independent of each shop's interior palette.
export const plaster={slate:0x9cabb8,zinc:0xb2bec6,pearl:0xc5ced3,steel:0xa7b7c4};
export const fronts={
  optics:[0x123d4a,0x43a9a1,plaster.zinc,0x153846,0xcf4333,'Double Take'],
  keys:[0x203652,0xbe793b,plaster.slate,0x162437,0x246967,'Turn Twice'],
  eggs:[0xb63529,0xffb42c,plaster.pearl,0x72291e,0xe64529,'Sunny Side'],
  music:[0x712139,0xdb984e,plaster.zinc,0x3b1c32,0x9b3354,'One Note'],
  pillows:[0x30365f,0x918ebd,plaster.steel,0x212e5a,0x6178ac,'Forty Winks'],
  tea:[0x144e49,0x52a49b,plaster.steel,0x213e3d,0xd04438,'One Lump'],
  rain:[0x143d70,0xd84a3a,plaster.steel,0x1a3051,0xf8bf2e,'Rain Check'],
  socks:[0xa52c40,0x509b9b,plaster.zinc,0x2a4c53,0x168a91,'Odd Socks'],
  photo:[0x382b48,0xce7951,plaster.pearl,0x312737,0x8c3750,'Still Life'],
  balloons:[0x165776,0xd83d42,plaster.pearl,0x1a2e55,0xe34953,'Light Air'],
  bakery:[wine,0xb75943,plaster.zinc,0x502529,red,'The Bakehouse'],
  toys:[petrol,sea,plaster.steel,navy,petrol,'Toy Railway'],
  post:[0x1c4263,0xbf3b37,plaster.pearl,navy,red,'Air Mail'],
  gelato:[0xb63748,0xe88484,plaster.pearl,0x803044,0xe86d75,'Bella Gelato'],
  books:[0x184a40,0x448073,plaster.zinc,0x37252b,0x245443,'The Long Page'],
  records:[0x402444,0xb14c40,plaster.steel,0x211936,0x773447,'Side B'],
  wool:[0x205370,0x518eaa,plaster.slate,0x192f4b,0xe25a42,'Wool & Weft'],
  flowers:[0x155642,0x679665,plaster.pearl,0x193934,0xd26568,'Bloom & Co.']
};
for(const [key,t] of Object.entries(terrace))
  fronts[key]=[t.colour,t.trim,plaster.steel,navy,t.stripe,t.title];
const hex=n=>'#'+n.toString(16).padStart(6,'0');

// Style, rise above the eaves and enamel colour. Keep a narrow terrace
// at the front for each shop's existing miniature sign and its plinth.
const enamel={blue:0x1665b9,navy:0x163c6b,teal:0x138579,red:0xd62c43};
const rooflines={
  rain:['gable',3.13,enamel.blue], optics:['hip',2.58,enamel.teal],
  keys:['spire',3.82,enamel.navy], photo:['twin',2.51,enamel.red],
  socks:['gable',3.42,enamel.teal], tea:['hip',3.28,enamel.teal],
  music:['twin',2.64,enamel.red], eggs:['spire',3.47,enamel.blue],
  pillows:['spire',3.1,enamel.navy], balloons:['hip',3.52,enamel.blue],
  bakery:['twin',2.81,enamel.red], toys:['gable',3.48,enamel.teal],
  post:['spire',3.71,enamel.navy], gelato:['hip',3.02,enamel.red],
  books:['gable',3.63,enamel.teal], records:['hip',2.9,enamel.navy],
  wool:['twin',2.38,enamel.blue], flowers:['gable',3.06,enamel.teal]
};
function shopRoof(f,id,cut,frame,trim){
  const [kind,rise,color]=rooflines[id],width=15.67-2*cut,half=width/2;
  const back=-12.77,front=1,mid=(back+front)/2,eave=7.167,peak=eave+rise;
  const face=(a,b,c,d,col)=>{f.tri(col,a,b,c);f.tri(col,a,c,d);};
  const shadow=new T.Color(color).multiplyScalar(.68).getHex();
  f.box(frame,0,7.102,mid,width,.13,front-back);
  f.box(trim,0,eave,front,width,.092,.137);
  if(kind==='spire'||kind==='hip'){
    // Folded hips. In the narrow bays the ridge closes to a single apex.
    const ridge=kind==='spire'?0:half*.444;
    for(const s of sides){
      const p=[s*ridge,peak,mid];
      f.tri(shadow,[s*half,eave,back],[s*half,eave,front],p);
      const z=s<0?back:front;
      const a=[-half,eave,z],b=[half,eave,z],r=[ridge,peak,mid],l=[-ridge,peak,mid];
      if(ridge)face(a,b,r,l,color);else f.tri(color,a,b,p);
      for(const side of sides){
        f.rod(brass,[side*half,eave,z],[side*ridge,peak,mid],.054,.054,5);
      }
    }
    if(ridge)f.box(trim,0,peak,mid,ridge*2+.14,.158,.167);
    else{
      drum(f,brass,0,peak-.12,mid,.07,.475,.061,7);
      oval(f,brass,0,peak+.393,mid,.186,.212,.186,8,4);
    }
    return;
  }
  const bays=kind==='twin'?2:1,w=half/bays;
  for(let j=0;j<bays;j++){
    const x=-half+(2*j+1)*w;
    for(const s of sides){
      const a=x+s*w;
      face([a,eave,back],[a,eave,front],[x,peak,front],[x,peak,back],s<0?color:shadow);
      // Standing seams give even the sunlit slope a readable scale at a distance.
      for(let i=1;i<4;i++){
        const u=x+s*w*i/4,y=peak-rise*i/4;
        const dx=.041,dy=s*rise/w*dx;
        face([u-dx,y+.039+dy,back],[u+dx,y+.039-dy,back],
          [u+dx,y+.039-dy,front],[u-dx,y+.039+dy,front],frame);
      }
    }
    f.box(trim,x,peak,mid,.149,.141,front-back+.174);
    for(const s of sides){
      const z=s>0?front:back;
      f.tri(frame,[x-w,eave,z],[x+w,eave,z],[x,peak,z]);
      for(const k of sides){
        face([x+k*w,eave-.039,z+s*.046],[x,peak-.039,z+s*.046],
          [x,peak-.19,z+s*.046],[x+k*w,eave-.19,z+s*.046],cream);
      }
      // Painted bargeboards and a small gilded lozenge under the ridge.
      const h=eave+rise*.39,r=rise*.125;
      face([x-r,h,z+s*.054],[x,h+r*1.35,z+s*.054],
        [x+r,h,z+s*.054],[x,h-r*1.35,z+s*.054],brass);
    }
  }
}

// Roof ornaments are part of the building, visible before the displays load.
function finial(f,id,x,frame,trim){
  const z=2.22;
  if(['keys','eggs','pillows','music','optics'].includes(id)){
    // Small silhouettes only. Repeated displays belong to the visit group.
    drum(f,frame,x,7,z,.32,.26,.23,10);
    drum(f,brass,x,7.26,z,.108,.49,.108,8);
    if(id==='optics'){
      for(const s of sides){
        const u=x+.463*s;
        f.rod(frame,[u,7.995,z-.071],[u,7.995,z+.091],.434,.434,16);
        f.rod(0x9cddd9,[u,7.995,z+.092],[u,7.995,z+.113],.334,.334,16);
        f.rod(cream,[u-.063,8.214,z+.128],[u-.208,8.045,z+.128],.033);
      }
      f.box(brass,x,8.06,z,.187,.093,.135);
    }else if(id==='keys'){
      f.box(brass,x,7.819,z,.163,1.127,.186);
      for(let i=0;i<2;i++)f.box(brass,x+.155,7.402+.27*i,z,.369,.132,.192);
      for(const [r,c] of [[.456,brass],[.226,frame]])f.rod(c,[x,8.461,z-r*.24],[x,8.461,z+.17-r*.11],r,r,16);
    }else if(id==='eggs'){
      oval(f,cream,x,7.963,z,.838,.677,.201,13,6);
      oval(f,0xffac22,x,8.034,z+.143,.363,.358,.25,12,6);
    }else if(id==='music'){
      for(let i=-1;i<=1;i++){
        const u=x+.443*i,h=1.213-.57*Math.abs(i);
        drum(f,trim,u,7.231,z,.138,h,.138,10);
        drum(f,brass,u,7.231+h,z,.14,.357,.277,10);
        drum(f,frame,u,7.589+h,z,.21,.009,.21,10);
      }
      f.box(frame,x,7.512,z,1.329,.213,.287);
    }else{
      const s=Math.sign(x);
      for(let j=0;j<16;j++){
        const pt=(i,r)=>[x+s*(r-.586*sin(PI*i/16)),8.06+.788*cos(i*PI/16),z];
        f.tri(lemon,pt(j,0),pt(j+1,0),pt(j,.456*sin(j*PI/16)));
        f.tri(lemon,pt(j,.456*sin(j*PI/16)),pt(j+1,0),pt(j+1,.456*sin((j+1)*PI/16)));
      }
      oval(f,cream,x+s*.293,8.359,z,.145);
    }
  }else if(id==='rain'){
    drum(f,brass,x,7,z,.048,1.94);
    for(let j=0;j<16;j++){
      const p=u=>[x+.969*sin(u*PI/8),8.14,z+.969*cos(u*PI/8)];
      f.tri(j%2?lemon:cream,[x,8.793,z],p(j),p(j+1));
    }
    oval(f,trim,x,8.94,z,.093);
  }else if(id==='socks'){
    drum(f,frame,x,7,z,.45,.38);
    f.block(cream,x+.139,8.018,z,.67,1.553,.515);
    f.block(trim,x-.097,7.534,z,1.14,.612,.521,.32);
    oval(f,frame,x-.624,7.549,z,.344,.303,.267);
    for(const y of [8.42,8.65])f.box(frame,x+.139,y,z,.692,.091,.526);
  }else if(id==='photo'){
    drum(f,brass,x,7,z,.345,.334);
    f.block(frame,x,7.958,z,1.944,1.296,.726);
    f.block(trim,x,8.643,z,.829,.301,.54);
    for(const [i,c] of [brass,navy,sea,navy].entries())f.rod(c,[x,7.94,z+.32+i*.092],[x,7.94,z+.426+i*.092],.56-.121*i,.56-.121*i,20);
    oval(f,cream,x+.642,8.355,z+.398,.114);
  }else if(id==='tea'){
    drum(f,brass,x,7,z,.459,.36);
    drum(f,cream,x,7.339,z,1.016,.134);
    drum(f,trim,x,7.471,z,.461,.89,.818);
    drum(f,cream,x,8.346,z,.842,.109);
    drum(f,0x693223,x,8.456,z,.738,.012);
    for(let i=0;i<12;i++){
      const pt=j=>[x+Math.sign(x)*(.71+.36*sin(j*PI/12)),7.98+.291*cos(j*PI/12),z];
      f.rod(cream,pt(i),pt(i+1),.073);
    }
  }else if(id==='balloons'){
    for(let i=-1;i<=1;i++){
      const u=x+i*.53,h=8.58-Math.abs(i)*.63;
      f.rod(brass,[x,7,z],[u,h,z],.024);
      oval(f,[lemon,trim,foam][i+1],u,h,z,.436,.602,.436,12,7);
    }
  }else if(id==='bakery'){
    f.box(trim,x,7.68,1.85,.78,1.55,.86);
    for(const h of [7.52,8.23,8.42])f.box(cream,x,h,1.85,.95,.113,1.02);
    drum(f,frame,x,8.45,1.85,.32,.52,.22);
  }else if(id==='toys'){
    drum(f,frame,x,7,z,.77,.67);
    drum(f,brass,x,7.65,z,.82,.112);
    drum(f,red,x,7.75,z,.88,1.27,.042);
    oval(f,brass,x,9.086,z,.132);
  }else if(id==='gelato'){
    drum(f,brass,x,7,z,.53,.18,.34);
    drum(f,0xe5a05c,x,7.16,z,.12,1.09,.55);
    for(let j=0;j<4;j++)drum(f,cream,x,7.49+.21*j,z,.272+.082*j,.058,.291+.082*j,16);
    oval(f,x<0?0x90c990:0xf69da0,x,8.51,z,.6,.59,.6);
    oval(f,red,x,9.12,z,.173);f.rod(frame,[x,9.2,z],[x+.12,9.49,z],.027);
  }else if(id==='records'){
    drum(f,brass,x,7,z,.52,.32,.31);
    // A single stepped record: the rear colour rings share their edges,
    // while the front label and spindle retain their raised relief.
    const grooves=[[.915,0x151323,.08],[.34,trim,.17],[.107,cream,.20]];
    const ring=(r,d)=>Array.from({length:28},(_,i)=>{
      const a=2*PI*i/28;
      return [x-r*cos(a),8.102+r*sin(a),z+d];
    });
    const face=(c,outer,inner,back)=>{
      for(let i=0;i<outer.length;i++){
        const j=(i+1)%outer.length;
        if(back){f.tri(c,outer[i],outer[j],inner[j]);f.tri(c,outer[i],inner[j],inner[i]);}
        else{f.tri(c,outer[i],inner[j],outer[j]);f.tri(c,outer[i],inner[i],inner[j]);}
      }
    };
    let previousDepth=-.08;
    for(const [i,[r,c,d]] of grooves.entries()){
      f.join(c,ring(r,previousDepth),ring(r,d));
      const next=grooves[i+1];
      if(next){
        face(c,ring(r,-.08),ring(next[0],-.08),true);
        face(c,ring(r,d),ring(next[0],d),false);
      }else{
        const rear=ring(r,-.08),front=ring(r,d);
        for(let j=1;j<rear.length-1;j++){
          f.tri(c,rear[0],rear[j],rear[j+1]);
          f.tri(c,front[0],front[j+1],front[j]);
        }
      }
      previousDepth=d;
    }
    for(const s of sides)f.rod(brass,[x+s*.28,7.61,z+.092],[x+s*.5,7.414,z+.094],.04);
  }else if(id==='wool'){
    drum(f,frame,x,7,z,.3,2.14);
    for(const y of [7.21,8.72])drum(f,brass,x,y,z,.78,.155);
    for(let i=0;i<9;i++)drum(f,i%4?trim:cream,x,7.36+.151*i,z,.613,.151);
    f.rod(cream,[x-.83,7.039,z+.52],[x+.74,9.456,z+.52],.046);
    oval(f,red,x+.74,9.456,z+.52,.105);
  }else if(id==='flowers'){
    drum(f,brass,x,7,z,.41,.54,.58);
    for(let j=-1;j<=1;j++){
      const a=x+.44*j,h=8.763-.462*Math.abs(j);
      f.rod(frame,[x,7.48,z],[a,h,z],.042);
      for(let i=0;i<6;i++)oval(f,j?cream:0xeb8080,a+.19*cos(i*PI/3),h+.19*sin(i*PI/3),z,.133,.133,.095,7,4);
      oval(f,brass,a,h,z+.084,.129);
    }
  }else if(id==='books'){
    for(let i=0;i<4;i++){
      const u=x+.08*cos(i*3),w=1.47-.09*i,y=7.21+i*.34;
      f.block([wine,trim,0x78382e,frame][i],u,y,z,w,.349,1.08);
      for(const s of sides)f.box(brass,u+s*(w*.5-.24),y,z+.545,.061,.31,.017);
    }
    oval(f,brass,x,8.68,z,.32);
  }else{
    f.box(frame,x,7.4,z,.34,1.4,.33);
    oval(f,brass,x,8.14,z,.13);
    for(const s of sides)f.box(trim,x,7.81+s*.11,z,.39,.074,.37);
    if(x>0)return;
    f.block(red,0,7.55,z,3.98,1.41,.31);
    f.box(cream,0,7.55,z+.17,2.06,1.124,.05);
    for(const s of sides){
      f.rod(frame,[s,8.081,z+.21],[0,7.403,z+.21],.039);
      f.rod(frame,[s,7.034,z+.21],[s*.35,7.624,z+.21],.03);
      for(let j=0;j<3;j++)f.box(cream,s*(1.55-.058*j),7.803-.22*j,z+.17,.63-.116*j,.093,.04);
    }
  }
}

// The masonry stays on the map independently of the displays.
export function frontage(g,id){
  const [frame,trim,,shade,stripe,title]=fronts[id];
  const small=singleBay.has(id),cut=small?4:0,mid=4.54-cut/2,bays=small?2:5;
  g.userData.parlour=id;g.userData.shop=id.toUpperCase();
  const f=new Figure(g),l=new Figure(g),bulbs=[];
  const compact=!!terrace[id];
  if(compact){
    f.box(fronts[id][2],0,6.83,0,7.92,.24,7);
    f.box(cream,0,6.764,3.525,7.98,.16,.44);
  }else{
    const z=door-halfDepth;
    f.box(frame,0,6.87,z,15.91-2*cut,.163,16.77);
    f.box(shade,0,7.006,z,15.65-2*cut,.117,16.51);
    shopRoof(f,id,cut,frame,trim);
  }
  f.box(frame,0,5.44,3.48,15.62-2*cut,2.74,.27);
  const pave=new Figure(g);
  pave.box(0xe4cead,0,.004,4.58,15.77-2*cut,.069,2.25);
  for(const s of sides){
    for(let i=0;i<bays;i++){
      const u=s*(1.65+(i+.5)*(small?.89:1.159));
      f.box(frame,u,.29,3.52,small?.9:1.163,.58,.22);
      f.box(trim,u,.288,3.645,small?.782:1.016,.38,.04);
      f.box(frame,u,.288,3.674,small?.711:.952,.315,.03);
      f.box(brass,u,3.874,3.585,.038,.74,.09);
      for(const k of sides)f.rod(brass,[u,3.39,3.61],[u+(small?.418:.56)*k,4.04,3.61],.026);
    }
    for(const u of [1.55,7.53-cut]){
      const height=u===1.55?4.62:6.3;
      f.box(frame,s*u,height/2,3.52,.38,height,.44);
      for(const k of [-1,0,1])drum(f,k?brass:trim,s*u+.081*k,.3,3.75,.026,4.3);
      for(const h of [.21,.54,3.35,4.5,6.04])if(h<height)f.box(trim,s*u,h,3.51,.53,.129,.64);
      oval(l,light,s*u,3.1,3.96,.159,.24,.159);
      drum(f,brass,s*u,3.3,3.96,.187,.101,.081);
      f.rod(brass,[s*u,3.37,3.7],[s*u,3.37,3.96],.043);
    }
    f.box(brass,s*mid,3.402,3.58,5.83-cut,.052,.11);
    f.box(trim,s*mid,.605,3.55,5.91-cut,.099,.45);
    if(!small)f.box(frame,s*mid,2.05,3.54,.066,2.72,.11);
    canopy(f,s*mid,small?1.56:5.56,stripe,small?5:13);
    if(!compact)finial(f,id,s*(6.83-cut),frame,trim);
    for(let i=0;i<6;i++){
      const X=s*(.3+i*.595);
      pave.box(i%2?frame:cream,X,.047,4.12,.592,.017,1.039);
    }
  }
  for(const h of [4.68,6.36,6.59])f.box(h===6.36?brass:trim,0,h,3.596,15.83-2*cut,.095,.345);
  const count=small?7:16;
  for(let i=-count;i<=count;i++){
    const x=i*.466;
    oval(l,light,x,6.167,3.714,.055,.055,.055,6,4);
    if(!(i%3))bulbs.push([x,6.167,3.715]);
  }
  f.box(shade,0,3.96,3.52,2.95,.89,.27);
  f.box(brass,0,3.51,3.558,2.98,.074,.331);
  f.box(frame,0,4.19,3.973,3.35,.16,1.119);
  f.box(brass,0,4.21,4.55,3.36,.046,.058);
  for(let i=-4;i<=4;i++)oval(l,light,i*.343,4.09,4.447,.062,.067,.062,7,4);
  panel(g,0,3.829,3.676,2.45,.49,0,(c,w,h)=>{
    c.fillStyle=hex(shade);c.fillRect(0,0,w,h);
    c.fillStyle='#ffd693';c.font='bold 45px Georgia';c.textAlign='center';c.fillText('O P E N',w/2,h*.71);
  },402);
  panel(g,0,5.419,3.636,14.71-2*cut,1.18,0,(c,w,h)=>{
    c.fillStyle=hex(frame);c.fillRect(0,0,w,h);
    c.fillStyle='#f8e8c6';c.strokeStyle='#e4b679';c.lineWidth=2;c.strokeRect(5,4,w-10,h-8);
    c.font='bold '+Math.floor(h*.66)+'px Georgia';c.textAlign='center';c.fillText(title,w/2,h*.72,w*.931);
  },small?640:1280);
  finish(f,l);finish(pave);g.children.at(-1).userData.pavement=true;
  garland(g,bulbs,light,.86);
}

function shopWindow(park,entry){
  const {x,y,z,parlour:id}=entry;
  const compact=!!entry.glazing?.compact,extent=compact?door:halfDepth;
  const small=singleBay.has(id),half=(entry.width??(small?7.86:15.8))/2;
  const angle=entry.angle??0,u=sin(angle),v=cos(angle);
  const frame=group(park,x+door*u,y,z+door*v,angle);
  const room=group(park,x+(door-extent)*u,y+.07,z+(door-extent)*v,angle);
  // Test in metres along the shop axes. Only fittings use miniature units.
  const q=room.position;
  const side=(x,z)=>(x-q.x)*v-(z-q.z)*u,depth=(x,z)=>(x-q.x)*u+(z-q.z)*v;
  const point=(a,b)=>[q.x+scale*(v*a+u*b),q.z+scale*(v*b-u*a)];
  room.scale.setScalar(scale);
  const slot=visitGroup(room,id,root=>{
    root.userData.windows=entry.glazing?.windows;
    root.userData.warmLamps=true;
    return (terrace[id]?.build??shops[id])(root);
  },0);
  const glass=reflectiveGlass();
  // Soft oblique highlights make even fully clear shop glass legible.
  const glints=new Figure(frame);
  for(const s of sides)for(const u of small?[1.91,2.26]:[2.07,2.47,5.17]){
    const x=s<0?-u-1.02:u,w=u===2.47||u===2.26?.056:.192;
    const a=[x,.672,.026],b=[x+w,.672,.026],c=[x+1.016,3.359,.026],d=[x+1.016+w,3.359,.026];
    glints.tri(cream,a,b,c);glints.tri(cream,b,c,d);
  }
  function pane(g,x,y,w,h,z){
    const n=new T.Mesh(new T.PlaneGeometry(w,h),glass);n.position.set(x,y,z);g.add(n);
  }
  // Group the panes with the fixed front glass. Each shop has one tint
  // for all four elevations and no per-window materials or draw calls.
  const glassFaces=[],fixed=(a,b,c,d)=>glassFaces.push(...a,...c,...b,...b,...c,...d);
  const windows=[];
  for(const pane of entry.glazing?.panes??[]){
    const near=pane.map(([x,y,z])=>[x,y,z-door]);
    fixed(...near);
    const [a,b,c]=near,glint=(u,v)=>a.map((n,i)=>n+(b[i]-n)*v+(c[i]-n)*u);
    const p=glint(.16,.042),q=glint(.24,.042),r=glint(.824,.954),t=glint(.744,.954);
    glints.tri(cream,p,q,r);glints.tri(cream,p,r,t);
    windows.push([(near[0][0]+near[2][0])/2,(near[0][2]+near[2][2])/2+extent]);
  }
  glints.finish().children.at(-1).material=new T.MeshBasicMaterial({
    color:0xe7f6fb,transparent:true,opacity:.12,depthWrite:false,side:T.DoubleSide
  });
  const doors=sides.map(s=>{
    const x=s*(small?2.54:4.54),dx=small?.88:2.88;
    fixed([x-dx,.625,.018],[x-dx,4.115,.018],[x+dx,.625,.018],[x+dx,4.115,.018]);
    const g=group(frame,s*.701,0,.071),f=new Figure(g),c=fronts[id][0];
    pane(g,0,1.79,1.393,3.436,0);
    for(const k of sides)f.box(c,.673*k,1.77,0,.066,3.41,.078);
    for(const h of [.147,1.073,3.377])f.box(c,0,h,0,1.35,.121,.091);
    for(const k of sides)drum(f,brass,-s*.457,1.01,.085*k,.035,.549);
    f.finish();return g;
  });
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(glassFaces,3));
  frame.add(new T.Mesh(geo,glass));
  return {entry,half,extent,compact,room,slot,doors,glass,windows,angle,side,depth,point,threshold:frame.position,open:0,opacity:1,distance:Infinity};
}

// One continuous coordinate system. Only the fittings behind the windows
// stream. Even at the loading boundary the cat and the lens stay on the street.
export function streetShops(park,entries,canLand=()=>true){
  const sites=entries.filter(e=>e.parlour).map(e=>shopWindow(park,e));
  // The shorter plots have the same sign height, without a streamed shop.
  const rug=sites.find(s=>s.entry.parlour==='carpet');
  const airborne=()=>rug?.slot.current?.flight?.outside;
  const safe=(u,v)=>{
    const [x,z]=rug.point(u,v);
    return canLand(x,rug.room.position.y,z);
  };
  const oldFronts=entries.filter(e=>e.glazing&&!e.parlour).map(e=>({
    x:e.x,z:e.z,y:e.y,angle:e.angle,u:sin(e.angle),v:cos(e.angle)
  }));
  function signView(d,side,angle){
    return smooth(d,1,3.25)*(1-smooth(d,7,13))*(1-smooth(abs(side),5,10))*smooth(cos(angle),.48,1);
  }
  const local=new T.Vector3(),empty=new T.Vector3(80,0,80);
  let clock=0,nearest,dining=null,flying=null,hop=null,pop=null,airFlow=0;
  function locate(x,y,z){
    return sites.find(s=>abs(s.side(x,z))<s.half+.09&&abs(s.depth(x,z))<s.extent+(s.compact?.22:.76)&&abs(y-s.room.position.y)<5.92);
  }
  function coords(s,p){return local.set(s.side(p.x,p.z),p.y-s.room.position.y,s.depth(p.x,p.z)).divideScalar(scale);}
  const target=new T.Vector3(),normal=new T.Quaternion();
  const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  // Frame the mouse in the safe, or leave room for both organ horns on
  // a phone. Turning away or backing off restores the walking lens.
  function frameDetail(p,camera,bearing,tilt){
    if(active(p)?.slot.current?.frame?.(camera))return;
    const s=nearest,detail=s?.slot.current?.detail;
    if(!detail?.amount||reduced?.matches||abs(p.y-s.room.position.y)>1.6)return;
    const d=hypot(s.side(p.x,p.z),s.depth(p.x,p.z)-scale*s.slot.current.padZ);
    const weight=detail.amount*(1-smooth(d,1.05,2.67))*
      smooth(cos(bearing+s.angle),.872,.994)*(1-smooth(abs(tilt),.078,.35));
    if(!weight)return;
    const [x,z]=s.point(0,detail.z);
    target.set(x,s.room.position.y+scale*detail.y,z);
    const height=scale*Math.max(detail.height,detail.width/camera.aspect);
    const fov=360/PI*Math.atan(.5*height/camera.position.distanceTo(target));
    const end=detail.wide?Math.max(camera.fov,Math.min(110,fov)):Math.min(camera.fov,fov);
    camera.fov=T.MathUtils.lerp(camera.fov,end,weight);
    camera.updateProjectionMatrix();
    if(detail.wide)return;
    normal.copy(camera.quaternion);
    camera.lookAt(target);
    camera.quaternion.slerp(normal,1-weight);
  }
  const optician=sites.find(s=>s.entry.parlour==='optics');
  function atOptician(p){
    if(!optician||abs(p.y-optician.room.position.y)>3.2)return false;
    const z=optician.depth(p.x,p.z);
    return z<halfDepth-.46&&z> -halfDepth&&abs(optician.side(p.x,p.z))<optician.half-.11;
  }
  function update(dt,eye,guest,coat,glasses=false,canPress=true,diner=null,steering=false){
    let pressed=false;
    dining=flying=hop=pop=null;airFlow=0;
    clock+=dt;
    const viewer=guest||eye;
    for(const s of sites){
      const {x,y,z}=s.threshold;
      const u=s.side(viewer.x,viewer.z),v=s.depth(viewer.x,viewer.z);
      let d2=(viewer.x-x)**2+(viewer.z-z)**2;
      for(const [a,b] of s.windows)d2=Math.min(d2,(u-a)**2+(v-b)**2);
      s.distance=Math.sqrt(d2+(viewer.y-y)**2);
      // Hysteresis along a row of windows, with priority at the actual door.
      const approaching=abs(u)<1.55&&abs(v-s.extent)<3.6;
      if(approaching||!nearest||s.distance<nearest.distance-1.74)nearest=s;
    }
    for(const s of sites){
      const {entry:e,slot,glass,doors,distance:d}=s;
      const inside=guest&&(airborne()?s===rug:locate(guest.x,guest.y,guest.z)===s);
      s.occupied=inside;
      const near=inside||d<(mobile?21:30)&&(!mobile||nearest===s);
      if(near){
        // On compact devices, hand over after the other window has misted.
        const ready=inside||d<8||!mobile||!sites.some(s0=>s0!==s&&s0.slot.current&&s0.opacity<.972);
        if(ready)slot.prepare(inside);
      }
      const tint=near&&slot.current?(inside?.067:.077+.923*smooth(d,9,mobile?19:26)):1;
      s.opacity=damp(s.opacity,tint,9.2,dt);glass.opacity=s.opacity>.996?1:s.opacity;
      if(!near&&(glass.opacity===1||d>36||mobile&&glass.opacity>=.972))slot.release();
      // A landed bird opens the doors and streams the displays just like
      // a cat, but only a grounded cat can close the contact.
      const room=slot.current;
      if(room){
        const p=guest?coords(s,guest):empty;
        const d=canPress&&inside&&abs(p.y)<(room.contactHeight??.27)?hypot(p.x,p.z-room.padZ):Infinity;
        const fire=room.plate.step(dt,inside&&room.hold?.active?0:d);
        const event=room.contact?.(dt,p,canPress&&inside,inside?diner:null,s.angle,steering,safe);
        if(inside&&room.wind)airFlow=room.wind();
        room.animate(clock,p,coat,glasses);
        if(fire){pressed=true;room.action(p,true);}
        const flight=room.flight;
        if(inside&&flight?.active){
          flying=flight;
          if(flight.lock){
            const [x,z]=s.point(flight.x,flight.z);
            dining={x,z,sitting:true,meal:flight};
          }
        }
        if(event==='hop')hop=s.point(0,s.extent/scale+2.9);
        if(event==='shed')hop=s.point(p.x,p.z+.042);
        if(event==='impact')pressed=true;
        if(event==='pop')pop=s.point(0,2.32);
        if(inside&&room.hold?.active){
          const {hold}=room,[x,z]=s.point(hold.x,hold.z);
          dining={x,z,sitting:hold.sitting,meal:hold,
            face:hold.face==null?null:hold.face-s.angle};
        }
        if(room.meal){
          room.meal.present(canPress&&inside?diner:null,p,room.padZ,s.angle,clock);
          if(inside&&room.meal.busy){
            const [x,z]=s.point(0,room.padZ);
            dining={x,z,sitting:room.meal.sitting,meal:room.meal};
          }
        }
      }
      const gap=guest&&s.depth(guest.x,guest.z)-s.extent;
      const arriving=room?.flight?.active||guest&&abs(guest.y-e.y)<2.55&&abs(s.side(guest.x,guest.z))<2.49&&gap> -4.52&&gap<3.76;
      s.open=damp(s.open,arriving&&slot.current?1:0,12.6,dt);
      doors.forEach((g,i)=>g.position.x=sides[i]*(.701+1.403*s.open));
    }
    return pressed;
  }
  function clear(x,z,y){
    const s=airborne()?rug:locate(x,y,z);if(!s)return;
    const u=s.side(x,z)/scale,v=s.depth(x,z)/scale;
    const gap=v-s.extent/scale;
    if(s.slot.current?.flight?.active)return s.slot.current.clear(u,v);
    if(gap>.65)return;
    if(gap> -1.62){
      if(abs(u)>1.149)return gap>-.62?false:s.slot.current?.clear(u,s.compact?v:7.28)??false;
      return s.open>.63||gap<-.49||gap>.52;
    }
    const room=s.slot.current;
    return !!room&&room.clear(u,v)&&!room.meal?.blocks(u,v);
  }
  function floor(x,z,y){
    const s=airborne()?rug:locate(x,y,z);if(!s)return;
    const q=s.room.position,u=s.side(x,z)/scale,v=s.depth(x,z)/scale;
    const room=s.slot.current;
    return q.y+(room?scale*(room.support?.(u,v)??room.plate.support(hypot(u,v-room.padZ))):0);
  }
  function wall(x,y,z){
    const s=locate(x,y,z);if(!s)return;
    const q=s.room.position,u=s.side(x,z)/scale,v=s.depth(x,z)/scale;
    // The short bays end at the glass, not at the back of the pavement.
    // Honour the actual moving aperture. A probe passing through the door
    // jamb otherwise treats the occupied building as one exterior blocker.
    if(s.compact&&s.occupied&&v>s.extent/scale-.24&&
        (abs(u)*scale>1.403*s.open-.51))return true;
    return v>s.extent/scale-.73?abs(u)*scale>s.half-.78||y>q.y+3.3:!s.slot.current?.sight(u,v);
  }
  function visit(p,id){
    const s=sites.find(s=>s.entry.parlour===id);if(!s)return;
    s.slot.prepare(true);s.opacity=s.glass.opacity=.07;s.open=1;
    const [x,z]=s.point(0,s.compact?2.58:6.12);p.set(x,s.room.position.y,z);nearest=s;
  }
  function active(p){
    if(airborne())return rug;
    const s=locate(p.x,p.y,p.z);
    return s&&s.depth(p.x,p.z)<s.extent?s:null;
  }
  // A grazing ray hits the front lip before the intended point on the
  // floor. Treat the whole striped plate as one tap target.
  function pickPlate(p,camera,x,y){
    const s=active(p),pad=s?.slot.current?.padZ;
    if(pad==null||!camera)return;
    camera.updateMatrixWorld();
    if(s.slot.current.point){
      const cast=new T.Raycaster();
      cast.setFromCamera({x,y},camera);
      const part=s.slot.current.point(cast);
      if(part)return s.point(part.x,part.z);
    }
    const ray=local.set(x,y,.5).unproject(camera).sub(camera.position);
    if(ray.y>=0)return;
    const target=s.slot.current.pick;
    if(target){
      const t=(s.room.position.y+s.slot.current.plate.height*scale-camera.position.y)/ray.y;
      if(t<=0)return;
      const a=camera.position.x+ray.x*t,b=camera.position.z+ray.z*t;
      const key=target(s.side(a,b)/scale,s.depth(a,b)/scale);
      if(key)return s.point(key.x,key.z);
      return;
    }
    const [cx,cz]=s.point(0,pad);
    const floor=s.room.position.y-camera.position.y;
    const bottom=floor/ray.y,top=(floor+s.slot.current.plate.height*scale)/ray.y;
    if(bottom<=0)return;
    const dx=cx-camera.position.x,dz=cz-camera.position.z;
    const nearest=(ray.x*dx+ray.z*dz)/Math.max(1e-10,ray.x*ray.x+ray.z*ray.z);
    const d=T.MathUtils.clamp(nearest,Math.max(0,top),bottom);
    if(hypot(d*ray.x-dx,d*ray.z-dz)<1.08*scale)return [cx,cz];
  }
  return {update,clear,floor,wall,visit,active,atOptician,frameDetail,pickPlate,
    typing(p){return !!active(p)?.slot.current?.typing;},
    key(p,e){return active(p)?.slot.current?.key?.(e);},
    get dining(){return dining;},
    get wind(){return airFlow;},
    get flying(){return flying;},
    get hop(){return hop;},get pop(){return pop;},
    leaveMeal(){dining?.meal.cancel();flying?.cancel();dining=flying=hop=pop=null;airFlow=0;for(const s of sites)s.slot.current?.blur?.();},
    // The suspended signs sit above the service counters. In landscape,
    // tilt gently as the cat approaches so they clear the two-line logo.
    counterView(p,bearing,aspect){
      const s=nearest;
      if(!s?.slot.current?.counterSign||abs(p.y-s.room.position.y)>2.3)return 0;
      const depth=s.depth(p.x,p.z)/scale;
      const underSign=smooth(-depth,.17,1.8);
      return Math.max(underSign,smooth(aspect,.68,1.35))*smooth(cos(bearing+s.angle),.64,.988)*
        (1-smooth(abs(s.side(p.x,p.z)),1.67,4.9))*smooth(depth,-3.4,-.82)*(1-smooth(depth,1.21,6.72));
    },
    release(){
      for(const s of sites){
        s.slot.release();
        s.opacity=s.glass.opacity=1;s.open=0;
        s.doors.forEach((g,i)=>g.position.x=sides[i]*.701);
      }
      nearest=null;dining=flying=hop=pop=null;airFlow=0;
    },
    // Tip the sightline up a little from the street, clear of the wordmark.
    fascia(p,bearing){
      let view=0;
      if(nearest&&abs(p.y-nearest.entry.y)<=1.7)
        view=signView(nearest.depth(p.x,p.z)-nearest.extent,nearest.side(p.x,p.z),bearing+nearest.angle);
      for(const s of oldFronts){
        const x=p.x-s.x,z=p.z-s.z;
        if(abs(p.y-s.y)>1.7||abs(x)>17||abs(z)>17)continue;
        view=Math.max(view,signView(x*s.u+z*s.v-door,x*s.v-z*s.u,bearing+s.angle));
      }
      return view;
    },
    title(p){const s=active(p);return dining?null:s?.slot.current?.title(coords(s,p));},
    action(p,route){
      const s=active(p);if(!s?.slot.current)return false;
      const room=s.slot.current,q=coords(s,p);
      // A remote order means walk to the switch first. This prevents a
      // booking from a cancelled tap and keeps the aisle open for the waiter.
      if((room.meal||room.flight?.docked||room.order)&&route&&room.title(q)!=='Exit'&&!room.plate.lit){
        route.follow([s.point(room.targetX??0,room.padZ)]);
      }else if(!room.action(q))route.follow(exitPath(s,q));
      return true;
    }
  };
}

// Follow walkable aisles back to the street, including the far side of the
// roundabout. Simplify the shortest grid path into straight visible legs.
function exitPath(s,p){
  const test=s.slot.current.clear;
  const start=[p.x,Math.min(7.27,p.z)],end=[0,s.compact?2.42:6.26],queue=[start],back=new Map([[start,null]]),seen=new Set();
  function clear(a,b){
    const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.12);
    for(let i=1;i<=n;i++)if(!test(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;
    return true;
  }
  let points=[end];
  for(let i=0;i<queue.length&&i<1400;i++){
    const a=queue[i];
    if(clear(a,end)){
      const path=[];
      for(let u=a;u;u=back.get(u))path.unshift(u);
      path.push(end);points=[];
      for(let k=0;k<path.length-1;){
        let j=path.length-1;while(j>k+1&&!clear(path[k],path[j]))j--;
        points.push(path[j]);k=j;
      }
      break;
    }
    for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const b=[a[0]+dx*.45,a[1]+dz*.45],key=Math.round(b[0]*10)*1000+Math.round(b[1]*10);
      if(seen.has(key)||!test(...b))continue;
      seen.add(key);back.set(b,a);queue.push(b);
    }
  }
  return [...points,[0,s.extent/scale+2.9]].map(([x,z])=>s.point(x,z));
}
