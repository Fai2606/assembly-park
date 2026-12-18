import * as T from '../vendor/three.module.min.js';
import { Figure } from './menagerie.js?v=54';

const {sin,cos,PI}=Math,sides=[-1,1];
const ink=0x14283d,ivory=0xfff5db,poppy=0xc53738,lagoon=0x176966,
  ochre=0xe6a344,pewter=0x89a8b3,leather=0x342832;
const jackets=[0xf1eee1,0x20416a,poppy,lagoon];
const braid=[poppy,ochre,ink,ivory];

// Four cuts from one sheet of printed fabric. Leave a white swatch in the
// margin for solid-colour vertices so even the hardware shares this draw.
let cloth;
function tailoring(){
  if(cloth)return cloth;
  const sheet=document.createElement('canvas');
  sheet.width=sheet.height=256;
  const c=sheet.getContext('2d'),paper='#fff6df',night='#132f46';
  c.fillStyle='#fff';c.fillRect(0,0,256,256);
  const hex=n=>'#'+n.toString(16).padStart(6,'0');
  for(let i=0;i<4;i++){
    c.save();c.translate((i%2)*128+9,(i>>1)*128+9);
    const rect=(ink,x,y,w,h)=>{c.fillStyle=ink;c.fillRect(x,y,w,h);};
    rect(hex(jackets[i]),0,0,110,110);
    c.beginPath();c.rect(0,0,110,110);c.clip();
    // A sweeping contrast yoke, piped placket and woven trade colours.
    c.beginPath();c.moveTo(0,0);c.lineTo(110,0);c.lineTo(110,15);
    c.bezierCurveTo(65,12,58,39,0,32);c.closePath();
    c.fillStyle=[night,paper,night,paper][i];c.fill();
    c.strokeStyle=hex(braid[i]);c.lineWidth=3;c.stroke();
    rect(i===0?night:paper,36,23,1.7,87);
    for(let j=0;j<4;j++)rect(i===0?night:paper,39,41+j*15,2.5,2.5);
    rect(night,62,35,26,13);
    for(let j=0;j<3;j++)rect([paper,'#de4533','#f4bf4c'][j],64+j*8,37,6,5);
    rect(paper,65,44,14,1.6);
    c.save();c.beginPath();c.rect(0,64,110,18);c.clip();
    rect(i===2?paper:night,0,64,110,18);
    for(let j=-1;j<13;j++){
      const x=10*j;
      if(i===0||i===3){
        c.beginPath();c.moveTo(x,64);c.lineTo(x+5,73);c.lineTo(x,82);c.lineTo(x-5,73);
        c.fillStyle=i===0?paper:'#7ac7b0';c.fill();
      }else if(i===1)rect('#edb24e',x,64,4,18);
      else for(const y of [68,77]){
        c.beginPath();c.arc(x+(y===68?0:5),y,2.9,0,2*PI);c.fillStyle=night;c.fill();
      }
    }
    c.restore();
    for(const x of [7,69])rect(i===0?night:paper,x,91,26,2);
    c.restore();
  }
  const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;
  cloth=new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide});
  return cloth;
}

// White vertices belong to the tunic. Project around both flanks after
// welding so the trim continues across the facets without extra seams.
function dress(f,i,w,lo,hi){
  const body=f.finish().children.at(-1),g=body.geometry;
  const {position:p,color}=g.attributes,uv=new Uint16Array(2*p.count);
  const norm=v=>Math.round(65535*v/256);
  for(let k=0;k<p.count;k++){
    if(color.getX(k)!==1||color.getY(k)!==1||color.getZ(k)!==1)continue;
    const u=T.MathUtils.clamp(.5+p.getX(k)/w,0,1);
    const v=T.MathUtils.clamp((hi-p.getY(k))/(hi-lo),0,1);
    uv[k*2]=norm((i%2)*128+12+104*u);
    uv[k*2+1]=65535-norm((i>>1)*128+12+104*v);
  }
  g.setAttribute('uv',new T.BufferAttribute(uv,2,true));
  body.material=tailoring();
}

function pivot(parent,x,y,z){
  const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
}
function moving(f){f.finish().children.at(-1).userData.airborne=true;}

function portrait(parent,skin,i){
  const head=pivot(parent,0,2.46,.038),h=new Figure(head);
  head.userData.alienFace=true;
  // The forehead sweeps back into a long, low crest. The jaw stays narrow.
  h.plumage(skin,[
    [-.012,.093,.043,.059],[.035,.067,.087,.121],[.112,.038,.14,.158],
    [.174,.015,.168,.189],[.225,-.026,.175,.234],[.289,-.103,.167,.277],
    [.353,-.147,.13,.245],[.399,-.181,.072,.145],[.411,-.188,.035,.063]
  ],true,16);
  for(const s of sides){
    h.rod(0x0b1925,[s*.091,.159,.145],[s*.099,.16,.177],.025,.022,10);
    // Ceramic ear receivers, set into the temple without an aerial.
    h.rod(ink,[s*.14,.18,-.026],[s*.186,.18,-.026],.071,.065,12);
    h.rod(braid[i],[s*.185,.18,-.026],[s*.198,.18,-.026],.052,.044,12);
    h.rod(pewter,[s*.194,.18,-.026],[s*.201,.18,-.026],.019,.018);
  }
  h.rod(0x275355,[-.035,.07,.188],[.035,.07,.188],.005);
  moving(h);return head;
}

function desk(f){
  // Concave control counter with a rolled ivory edge and red enamel fascia.
  const section=(y,r)=>Array.from({length:13},(_,j)=>{
    const a=(j-6)*.121;
    return [r*sin(a),y,r*cos(a)-.32];
  });
  const line=(tone,a,b)=>{for(let j=0;j<12;j++){
    f.tri(tone,a[j],a[j+1],b[j]);f.tri(tone,a[j+1],b[j+1],b[j]);
  }};
  const centre=section(1.15,.92);
  let edge=section(1.31,.61);
  for(const [y,r,c] of [[.98,.67,ink],[.98,1.19,ink],[1.23,1.23,poppy],[1.265,1.24,ivory],[1.31,1.23,ink],[1.31,.61,pewter]]){
    const next=section(y,r);
    line(c,edge,next);
    for(const j of [0,12])f.tri(poppy,edge[j],next[j],centre[j]);
    edge=next;
  }
  f.rod(ink,[0,0,.58],[0,1.04,.58],.213,.138,10);
  for(let j=-3;j<=3;j++){
    const a=j*.175,x=.99*sin(a),z=.99*cos(a)-.32;
    f.box(j%2?ink:ivory,x,1.333,z,.108,.041,.137);
    f.box(j%2?ochre:poppy,x,1.36,z,.079,.024,.07);
  }
}

// A rolled sleeve bends at the elbow. Hand, tools and fingers move together.
function arm(g,coat,s,i,skin,tailor){
  const controls=i===2,free=s>0&&!controls;
  const e=pivot(g,.424*s,1.687,controls?.064:.059);
  if(!tailor)coat.plumage(jackets[i],[
    [1.636,e.position.z,.084,.078,.422*s],[1.76,.065,.098,.111,.416*s],
    [2.091,0,.111,.135,.34*s],[2.176,0,.088,.115,.317*s],
    [2.224,-.005,.045,.074,.282*s]
  ],true,8);
  const a=new Figure(e);
  if(!tailor)a.plumage(jackets[i],[[-.409,0,.064,.067],[-.29,0,.082,.09],[-.115,0,.092,.098],
    [0,0,.094,.093],[.072,0,.06,.06]],true,8);
  a.rod(ink,[0,-.442,0],[0,-.36,0],.072,.078,10);
  a.rod(braid[i],[0,-.39,0],[0,-.366,0],.078,.08,10);
  a.form(skin,0,0,0,[[-.572,.126,.077],[-.5,.138,.084],[-.429,.096,.076]],.39);
  for(const k of [-1,0,1])a.rod(skin,[.041*k,-.545,0],[.055*k,-.688+.036*Math.abs(k),.025],.021,.012,6);
  a.rod(skin,[-s*.057,-.5,0],[-s*.088,-.578,.049],.026,.016);
  if(!controls&&!free){
    if(i===1){
      // A brass armillary sight held by its bottom grip.
      for(let j=0;j<20;j++){
        const ring=k=>[.163*sin(k*PI/10),-.57,.22+.163*cos(k*PI/10)];
        a.rod(ochre,ring(j),ring(j+1),.014,.014,5);
      }
      a.rod(ink,[0,-.57,-.042],[0,-.57,.386],.016);
      a.rod(ivory,[-.159,-.57,.22],[.159,-.57,.22],.012);
    }else{
      // Sample bottle seated against the palm. Its height axis is local +Z.
      const at=v=>[0,-.539,v];
      a.rod(i===0?ivory:0xe67450,at(.026),at(.249),.074,.074,12);
      a.rod(ivory,at(.246),at(.313),.074,.038,12);
      a.rod(i===0?poppy:ink,at(.308),at(.35),.045,.045,12);
      a.rod(i===0?0x306696:lagoon,at(.13),at(.19),.077,.077,12);
    }
  }
  if(tailor)tailor.sleeve(a,e,s,jackets[i]);
  moving(a);
  e.rotation.order='YXZ';
  return e;
}

export function crewMember(g,role,rig,tailor){
  const i=['Technician','Navigator','Engineer','Scientist'].indexOf(role);
  g.name=role;
  const skin=[0x73bfae,0x90c4ab,0x7ba8ba,0x87bcba][i];
  const f=new Figure(g),hem=i===3?1.03:i===0?1.228:1.38;
  const trousers=i===1?0x293e59:ink;
  for(const s of sides){
    const x=s*.184,z=s*(i===2?.038:.092);
    const leg=rig?.legs?new Figure(pivot(g,0,1.31,0)):f;
    leg.form(leather,x,0,z,[[0,.20,.37,.067],[.064,.214,.378,.067],[.126,.182,.299,.028],[.222,.147,.158]],.48);
    leg.plumage(trousers,[[.154,z,.111,.13,x],[.32,z,.09,.098,x],[.57,z-.022,.106,.135,x],
      [.82,z+.024,.1,.129,x*.93],[1.19,.003,.119,.126,x*.697],[1.455,0,.113,.104,x*.612]],true,8);
    if(leg!==f){
      moving(leg);
      leg.parent.children[0].position.y=-1.31;
      rig.legs.push(leg.parent);
    }
  }
  f.plumage(0xffffff,[[hem,0,.343,.249],[1.493,0,.3,.204],[1.643,0,.246,.167],
    [1.999,.008,.304,.206],[2.129,0,.358,.184],[2.198,-.016,.311,.15],[2.253,0,.164,.133]],true,12);
  f.rod(skin,[0,2.223,0],[0,2.572,.063],.119,.084,12);
  f.rod(ink,[0,2.212,0],[0,2.329,.018],.194,.153,12);
  f.rod(braid[i],[0,2.279,.012],[0,2.315,.017],.174,.167,12);
  const head=portrait(g,skin,i),left=arm(g,f,-1,i,skin,tailor),right=arm(g,f,1,i,skin,tailor);
  if(rig)Object.assign(rig,{head,left,right});
  if(i===2&&!rig?.station)desk(f);
  (tailor?.dress??dress)(f,i,.727,hem,2.253);
  return (time,x,z,open=0)=>{
    const t=time+i*1.43,dx=x-g.position.x,dz=z-g.position.z;
    const near=1-T.MathUtils.smoothstep(Math.hypot(dx,dz),3.2,8);
    const gaze=near*sin(Math.atan2(dx,dz)-g.rotation.y);
    const focus=.5+.5*cos(t*.87);
    head.rotation.y=T.MathUtils.lerp(.63*gaze-.26*focus+.064*sin(t),1.027,open);
    head.rotation.x=(i===2?.43:.162)+.175*near+.093*focus-.27*open;
    if(i===2){
      for(const [j,a] of [left,right].entries()){
        a.rotation.set(-1.059+.056*sin(t*3.4+j*PI),(.144+.15*sin(t*1.7+j))*(j?-1:1),0,'YXZ');
      }
    }else{
      left.rotation.set(-1.62-.24*focus,.444+.07*focus,0,'YXZ');
      right.rotation.set(-.169-.06*sin(t*1.16)-1.42*open,1.86*open,.052+.2*open,'YXZ');
    }
  };
}
