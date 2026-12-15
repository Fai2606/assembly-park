import * as T from '../vendor/three.module.min.js';
import {Figure,group,finish,drum,oval,panel,cos,sin,PI,sides,navy,petrol,sea,cream,red,wine,light,lemon,foam} from './scenics.js?v=54';
import {garland} from './nightlights.js?v=54';
import {visitGroup} from './rooms.js?v=38';
import {shops} from './shop-rooms.js?v=54';
import {mobile} from './mobile.js?v=43.6';
const brass=0xd49c58, scale=.90, door=3.5, halfDepth=8.9*scale;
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

const fronts={
  tea:[0x144e49,0x52a49b,0xffcbb2,0x213e3d,0xd04438,'One Lump','TEA MERCHANT','PORCELAIN'],
  rain:[0x143d70,0xd84a3a,0xa5d6df,0x1a3051,0xf8bf2e,'Rain Check','UMBRELLAS','REPAIRS'],
  socks:[0xa52c40,0x509b9b,0xfad08e,0x2a4c53,0x168a91,'Odd Socks','LAUNDRY','PRESSING'],
  photo:[0x382b48,0xce7951,0xe2b499,0x312737,0x8c3750,'Still Life','PORTRAITS','FILM LAB'],
  balloons:[0x165776,0xd83d42,0x9cdcca,0x1a2e55,0xe34953,'Light Air','BALLOONS','GAS WORKS'],
  bakery:[wine,0xb75943,0xeabf96,0x502529,red,'The Bakehouse','PATISSERIE','BOULANGERIE'],
  toys:[petrol,sea,0x8bc0ae,navy,petrol,'Toy Railway','CLOCKWORK','MINIATURES'],
  post:[0x1c4263,0xbf3b37,0xf4d39a,navy,red,'Air Mail'],
  gelato:[0xb63748,0xe88484,0xf5bba4,0x803044,0xe86d75,'Bella Gelato','GELATERIA','SORBETTI'],
  books:[0x184a40,0x448073,0xd89b54,0x37252b,0x245443,'The Long Page','BOOKSELLERS','BINDERY'],
  records:[0x402444,0xb14c40,0xd38b52,0x211936,0x773447,'Side B','RECORDS','HI-FI'],
  wool:[0x205370,0x518eaa,0xf4bb6b,0x192f4b,0xe25a42,'Wool & Weft','YARNS','WEAVING'],
  flowers:[0x155642,0x679665,0xf2b49c,0x193934,0xd26568,'Bloom & Co.','FLORIST','CUT FLOWERS']
};
const hex=n=>'#'+n.toString(16).padStart(6,'0');

// Roof ornaments are part of the building, visible before the displays load.
function finial(f,id,x,frame,trim){
  const z=2.22;
  if(id==='rain'){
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
    for(const [r,c,d] of [[.915,0x151323,0],[.34,trim,.09],[.107,cream,.12]]){
      f.rod(c,[x,8.102,z-.08],[x,8.102,z+.08+d],r,r,28);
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
  const [frame,trim,body,shade,stripe,title,left,right]=fronts[id];
  const small=id==='post',cut=small?4:0,mid=4.54-cut/2,bays=small?2:5;
  g.userData.parlour=id;g.userData.shop=id.toUpperCase();
  const f=new Figure(g),l=new Figure(g),bulbs=[];
  const z=door-halfDepth;
  f.box(body,0,3.38,z-8.27,15.66-2*cut,6.76,.2);
  f.box(frame,0,6.87,z,15.91-2*cut,.163,16.77);
  f.box(shade,0,7.006,z,15.65-2*cut,.117,16.51);
  f.box(frame,0,5.44,3.48,15.62-2*cut,2.74,.27);
  const pave=new Figure(g);
  pave.box(0xe4cead,0,.004,4.58,15.77-2*cut,.069,2.25);
  for(const s of sides){
    f.box(body,s*(7.73-cut),3.38,z,.2,6.76,16.51);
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
    finial(f,id,s*(6.83-cut),frame,trim);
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
    c.font='bold '+Math.floor(h*.66)+'px Georgia';c.textAlign='center';c.fillText(title,w/2,h*.72);
    if(small)return;
    for(const s of sides){
      const x=w/2+s*458;
      c.font='bold 21px Georgia';c.fillStyle='#edca93';
      c.fillText(s<0?left:right,x,h*.586);
      for(const v of sides)c.fillRect(x-103,h*.5+v*19,206,1.8);
    }
  },small?640:1280);
  finish(f,l);finish(pave);g.children.at(-1).userData.pavement=true;
  garland(g,bulbs,light,.86);
}

function shopWindow(park,entry){
  const {x,y,z,parlour:id}=entry;
  const small=id==='post',half=(entry.width??(small?7.86:15.8))/2;
  const angle=entry.angle??0,u=sin(angle),v=cos(angle);
  const frame=group(park,x+door*u,y,z+door*v,angle);
  const room=group(park,x+(door-halfDepth)*u,y+.07,z+(door-halfDepth)*v,angle);
  // Test in metres along the shop axes. Only fittings use miniature units.
  const q=room.position;
  const side=(x,z)=>(x-q.x)*v-(z-q.z)*u,depth=(x,z)=>(x-q.x)*u+(z-q.z)*v;
  const point=(a,b)=>[q.x+scale*(v*a+u*b),q.z+scale*(v*b-u*a)];
  room.scale.setScalar(scale);
  const slot=visitGroup(room,id,root=>{
    root.userData.warmLamps=true;
    return shops[id](root);
  },0);
  const glass=new T.MeshBasicMaterial({color:0x9cc9d8,transparent:true,side:T.DoubleSide,depthWrite:false});
  glass.forceSinglePass=true;
  // Soft oblique highlights make even fully clear shop glass legible.
  const glints=new Figure(frame);
  for(const s of sides)for(const u of small?[1.91,2.26]:[2.07,2.47,5.17]){
    const x=s<0?-u-1.02:u,w=u===2.47||u===2.26?.056:.192;
    const a=[x,.672,.026],b=[x+w,.672,.026],c=[x+1.016,3.359,.026],d=[x+1.016+w,3.359,.026];
    glints.tri(cream,a,b,c);glints.tri(cream,b,c,d);
  }
  glints.finish().children.at(-1).material=new T.MeshBasicMaterial({color:0xe7f6fb,transparent:true,opacity:.12,depthWrite:false,side:T.DoubleSide});
  function pane(g,x,y,w,h,z){
    const n=new T.Mesh(new T.PlaneGeometry(w,h),glass);n.position.set(x,y,z);g.add(n);
  }
  const doors=sides.map(s=>{
    pane(frame,s*(small?2.54:4.54),2.37,small?1.76:5.76,3.49,.018);
    const g=group(frame,s*.701,0,.071),f=new Figure(g),c=fronts[id][0];
    pane(g,0,1.79,1.393,3.436,0);
    for(const k of sides)f.box(c,.673*k,1.77,0,.066,3.41,.078);
    for(const h of [.147,1.073,3.377])f.box(c,0,h,0,1.35,.121,.091);
    for(const k of sides)drum(f,brass,-s*.457,1.01,.085*k,.035,.549);
    f.finish();return g;
  });
  return {entry,half,room,slot,doors,glass,angle,side,depth,point,threshold:frame.position,open:0,opacity:1,distance:Infinity};
}

// One continuous coordinate system. Only the fittings behind the windows
// stream. Even at the loading boundary the cat and the lens stay on the street.
export function streetShops(park,entries){
  const sites=entries.filter(e=>e.parlour).map(e=>shopWindow(park,e));
  const local=new T.Vector3(),empty=new T.Vector3(80,0,80);
  let clock=0,nearest;
  function locate(x,y,z){
    return sites.find(s=>abs(s.side(x,z))<s.half+.09&&abs(s.depth(x,z))<halfDepth+.76&&abs(y-s.room.position.y)<5.92);
  }
  function coords(s,p){return local.set(s.side(p.x,p.z),p.y-s.room.position.y,s.depth(p.x,p.z)).divideScalar(scale);}
  function update(dt,eye,cat,coat){
    clock+=dt;
    const viewer=cat||eye;
    for(const s of sites){
      const {x,y,z}=s.threshold;
      s.distance=hypot(viewer.x-x,viewer.z-z,viewer.y-y);
      if(!nearest||s.distance<nearest.distance-1.74)nearest=s;
    }
    for(const s of sites){
      const {entry:e,slot,glass,doors,distance:d}=s;
      const inside=cat&&locate(cat.x,cat.y,cat.z)===s;
      const near=inside||d<(mobile?21:30)&&(!mobile||nearest===s);
      if(near){
        // On compact devices, hand over after the other window has misted.
        const ready=inside||d<8||!mobile||!sites.some(s0=>s0!==s&&s0.slot.current&&s0.opacity<.972);
        if(ready)slot.prepare(inside);
      }
      const tint=near&&slot.current?(inside?.067:.077+.923*smooth(d,9,mobile?19:26)):1;
      s.opacity=damp(s.opacity,tint,9.2,dt);glass.opacity=s.opacity>.996?1:s.opacity;
      if(!near&&(glass.opacity===1||d>36||mobile&&glass.opacity>=.972))slot.release();
      if(slot.current)slot.current.animate(clock,cat?coords(s,cat):empty,coat);
      const gap=cat&&s.depth(cat.x,cat.z)-halfDepth;
      const arriving=cat&&abs(cat.y-e.y)<2.55&&abs(s.side(cat.x,cat.z))<2.49&&gap> -4.52&&gap<3.76;
      s.open=damp(s.open,arriving&&slot.current?1:0,12.6,dt);
      doors.forEach((g,i)=>g.position.x=sides[i]*(.701+1.403*s.open));
    }
  }
  function clear(x,z,y){
    const s=locate(x,y,z);if(!s)return;
    const u=s.side(x,z)/scale,v=s.depth(x,z)/scale;
    if(v>9.55)return;
    if(v>7.28){
      if(abs(u)>1.149)return v>8.28?false:s.slot.current?.clear(u,Math.min(v,7.28))??false;
      return s.open>.63||v<8.41||v>9.42;
    }
    return s.slot.current?.clear(u,v)??false;
  }
  function floor(x,z,y){
    const s=locate(x,y,z);if(!s)return;
    const q=s.room.position,u=s.side(x,z)/scale,v=s.depth(x,z)/scale;
    const pad=s.slot.current?.padZ;
    return q.y+(pad==null?0:.116*scale*(1-smooth(hypot(u,v-pad),.53,.93)));
  }
  function wall(x,y,z){
    const s=locate(x,y,z);if(!s)return;
    const q=s.room.position,u=s.side(x,z)/scale,v=s.depth(x,z)/scale;
    return v>8.17?abs(u)*scale>s.half-.78||y>q.y+3.3:!s.slot.current?.sight(u,v);
  }
  function visit(p,id){
    const s=sites.find(s=>s.entry.parlour===id);if(!s)return;
    s.slot.prepare(true);s.opacity=s.glass.opacity=.07;s.open=1;
    const [x,z]=s.point(0,6.12);p.set(x,s.room.position.y,z);nearest=s;
  }
  function active(p){
    const s=locate(p.x,p.y,p.z);
    return s&&s.depth(p.x,p.z)<halfDepth?s:null;
  }
  return {update,clear,floor,wall,visit,active,
    // The suspended signs sit above the service counters. In landscape,
    // tilt gently as the cat approaches so they clear the two-line logo.
    counterView(p,bearing,aspect){
      const s=nearest;
      if(!s?.slot.current?.counterSign||abs(p.y-s.room.position.y)>2.3)return 0;
      const depth=s.depth(p.x,p.z)/scale;
      return smooth(aspect,.68,1.35)*smooth(cos(bearing+s.angle),.64,.988)*
        (1-smooth(abs(s.side(p.x,p.z)),1.67,4.9))*smooth(depth,-3.4,-.82)*(1-smooth(depth,1.21,6.72));
    },
    release(){
      for(const s of sites){
        s.slot.release();
        s.opacity=s.glass.opacity=1;s.open=0;
        s.doors.forEach((g,i)=>g.position.x=sides[i]*.701);
      }
      nearest=null;
    },
    // Tip the sightline up a little from the street, clear of the wordmark.
    fascia(p,bearing){
      if(!nearest)return 0;
      const {y}=nearest.entry,d=nearest.depth(p.x,p.z)-halfDepth;
      if(d<=0||d>13||abs(p.y-y)>1.7)return 0;
      return smooth(d,1,3.6)*(1-smooth(d,7,13))*(1-smooth(abs(nearest.side(p.x,p.z)),5,10))*smooth(cos(bearing+nearest.angle),.48,1);
    },
    title(p){const s=active(p);return s?.slot.current?.title(coords(s,p));},
    action(p,route){
      const s=active(p);if(!s?.slot.current)return false;
      if(!s.slot.current.action(coords(s,p)))route.follow(exitPath(s,coords(s,p)));
      return true;
    }
  };
}

// Follow walkable aisles back to the street, including the far side of the
// roundabout. Simplify the shortest grid path into straight visible legs.
function exitPath(s,p){
  const test=s.slot.current.clear;
  const start=[p.x,Math.min(7.27,p.z)],end=[0,6.26],queue=[start],back=new Map([[start,null]]),seen=new Set();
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
  return [...points,[0,11.8]].map(([x,z])=>s.point(x,z));
}
