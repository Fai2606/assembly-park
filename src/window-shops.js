import {displayFood} from './food-attention.js';
import {localMaterial} from './rooms.js?v=38';
import * as T from '../vendor/three.module.min.js';
import {Figure,group,finish,drum,oval,hose,performer,panel,lampGlow,sign,cos,sin,PI,sides,navy,ink,petrol,sea,foam,red,wine,cream,light,lemon,bronze} from './scenics.js?v=54';
import {clerk,part,cue} from './curiosities.js?v=57';
import {footSwitch} from './treadles.js?v=54';
import {penguin} from './penguin.js?v=73';
import {mobile} from './mobile.js?v=43.6';

const {abs,hypot,min,max}=Math,{smootherstep:ease,clamp,damp}=T.MathUtils;
const brass=0xe2ac62,pearl=0xfff3db,plum=0x582639,wood=0x65342d,blush=0xec8278,blue=0x215485;
const tau=2*PI,bell=()=>cue([[0,659],[.113,988],[.28,1318,.25]]);
const hex=n=>'#'+n.toString(16).padStart(6,'0');
const window=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));
const aisle=(x,z)=>abs(x)<2.72&&z>-.78&&z<3.45;
const shade=(x,z)=>abs(x)<4.036&&z>-3.575&&z<3.82;
export function windowShops(lining){
  const make=(id,title,colour,trim,stripe,wall,tile,trade)=>({
    id,title,colour,trim,stripe,
    *build(p){
      lining(p,wall,colour,stripe,tile);yield;
      return yield* trade(p);
    }
  });
  return {
    lost:make(4,'Lost & Found',0x123e49,brass,0xb03d39,0xd8c6a3,0xad7252,lost),
    planets:make(6,'Pocket Planet',0x1c3552,brass,0x387b96,0x305679,0x376782,planets),
    lamps:make(13,'Lights Out',0x5d283f,brass,0xc7685a,0x805463,0xcc9569,lamps),
    salon:make(14,'Permanent Wave',0x166664,brass,0xd86866,0xf5d6b8,0x77b2a7,salon),
    cheese:make(22,'The Big Cheese',0x803b34,brass,0xe99c3b,0xf0d193,0xbc7952,cheese),
    china:make(23,'Handle with Care',0x1d4779,0x96c6c1,0x427da3,0xc1d6cf,0x68a1ac,china),
    fruit:make(34,'First Class Fruit',0x265749,brass,0xcf4b41,0xf4d7a5,0x997458,fruit),
    fans:make(35,'Fan Club',0x094654,brass,0xb34242,0x84bbb0,0x477887,fans)
  };
}

// All moving things live under the streamed room. Even a wig uses a local
// copy of the cat's head transform, never a new child of the shared actor.
function followHead(p,cat,g){
  cat.head.updateWorldMatrix(true,false);p.updateWorldMatrix(true,false);
  g.matrix.copy(p.matrixWorld).invert().multiply(cat.head.matrixWorld);
  g.matrix.decompose(g.position,g.quaternion,g.scale);
}
function fixture(p,kind,x,y,z,h,yaw=0){
  const rig=performer(p,kind,1,2),g=rig.body;
  g.rotation.y=yaw;
  const b=new T.Box3().setFromObject(g,true),r=h/(b.max.y-b.min.y);
  g.scale.setScalar(r);g.position.set(x,y-r*b.min.y,z);
  return rig;
}
function plaque(p,x,y,z,w,h,title,base=navy){
  const g=group(p,x,y,z),f=new Figure(g);
  f.block(brass,0,0,0,w+.088,h+.095,.079,.118);
  f.block(base,0,0,.04,w+.038,h+.041,.051,.101);
  finish(f);
  sign(g,title,0,0,.068,w,h,0,hex(base),'#ffebbf');
  return g;
}
function sideCases(p,colour,goods,n=3){
  for(const s of sides){
    const g=group(p,3.97*s,0,.128,-s*PI/2),f=new Figure(g);
    for(let j=-2;j<=2;j++){
      const x=j*1.11;
      f.block(colour,x,.66,.263,1.092,1.226,.61);
      f.box(wood,x,.701,.575,.963,1.016,.035);
      f.box(colour,x,.701,.597,.871,.932,.023);
      f.box(brass,x,.968,.624,.189,.079,.039);
    }
    for(let j=0;j<n;j++){
      const h=1.31+j*.999;
      if(j&&p.userData.windows?.[s]?.length)break;
      f.block(colour,0,h,.291,5.67,.118,.83,.048);
      f.box(brass,0,h+.018,.712,5.58,.032,.026);
      for(let i=-3;i<=3;i++){
        // Leave a hand's breadth of empty shelf between pairs or sets.
        if(i===(s>0?1:-1)*(j%2?2:1))continue;
        goods(f,i*.761,h+.06,.363,i+4+3*j+(s+1)*2,j);
      }
    }
    if(!p.userData.windows?.[s]?.length)for(const sign of sides){
      drum(f,brass,sign*2.73,1.37,.543,.037,n-.235);
      oval(f,brass,sign*2.73,n+1.16,.543,.084);
    }
    finish(f);
  }
}
function stage(f,x,z,w,h,d,c){
  f.block(ink,x,.069,z,w+.1,.123,d+.083,.104);
  f.block(c,x,(h+.023)/2,z,w,h-.162,d,.128);
  f.block(brass,x,h-.145,z,w+.052,.046,d+.054,.123);
  f.block(c,x,h-.062,z,w+.122,.124,d+.122,.126);
  for(const s of sides)f.box(brass,x+s*(w/2-.182),h/2,z+d/2,.041,h-.418,.026);
}
function dial(f,c,x,y,z,r){
  f.rod(brass,[x,y,z],[x,y,z+.065],r,r*.966,24);
  f.rod(c,[x,y,z+.066],[x,y,z+.077],r*.84,r*.84,24);
}
function cap(p,x,z,label,color){
  const g=group(p,x,0,z),f=new Figure(g);g.name='Pedal '+label;
  drum(f,ink,0,.01,0,.642,.076,.617,24);
  drum(f,brass,0,.087,0,.617,.054,.569,24);finish(f);
  const key=part(g,'Enamel',0,0,0,m=>{
    drum(m,color,0,.079,0,.523,.135,.488,24);
    drum(m,cream,0,.215,0,.434,.006,.433,24);
    drum(m,color,0,.222,0,.416,.007,.41,24);
  });
  key.children[0].userData.stairDeck=true;
  const caption=panel(key,0,.232,0,.7,.228,0,(c,w,h)=>{
    c.fillStyle=hex(color);c.fillRect(0,0,w,h);
    c.fillStyle='#fff4ce';c.textAlign='center';c.font='bold '+Math.round(h*.73)+'px Georgia';
    c.fillText(label,w/2,.747*h,w*.99);
  },192);
  caption.rotation.x=-PI/2;
  return {x,z,button:footSwitch(.41,.132,.231,.076,q=>{key.position.y=q.height-.231;})};
}

// A tap aims at an actual pedal, the approach uses the ordinary room path.
// Keep independent latches so one paw never repeats while parked.
function controls(p,labels,verb,act,update,options={}){
  const padZ=options.z??.69,keys=labels.map((l,i)=>cap(p,(i-(labels.length-1)/2)*(options.space??1.78),padZ,l,[wine,petrol,blue][i]));
  const nearest=x=>keys.reduce((a,b)=>abs(a.x-x)<abs(b.x-x)?a:b);
  const state=p.userData.shop={count:0,selected:-1};
  const trigger=i=>{
    if(act(i)===false)return;
    state.count++;state.selected=i;
  };
  return {padZ,order:true,plate:{height:.231,get lit(){return keys.some(k=>k.button.lit);},step(){return false;}},
    pick(x,z){return hypot(x-nearest(x).x,z-padZ)<.704?nearest(x):null;},
    support(x,z){const k=nearest(x);return k.button.support(hypot(x-k.x,z-padZ));},
    title:q=>q.z>2.86?'Exit':verb,clear:options.clear??aisle,sight:shade,
    action(q){if(q.z>2.86)return false;trigger(keys.indexOf(nearest(q.x)));return true;},
    contact(dt,q,grounded,cat,angle){
      let hit=false;
      for(const [i,k] of keys.entries()){
        if(k.button.step(dt,grounded?hypot(q.x-k.x,q.z-padZ):Infinity)){hit=true;trigger(i);}
      }
      update(dt,q,cat,angle,state);
      return hit?'impact':null;
    },animate(){},...options
  };
}

// 04. Two numbered drawers come out of a stationary archive
// instead of allocating a mesh, a label material and a pivot per drawer.
function* lost(p){
  const f=new Figure(p);
  stage(f,0,-2.81,6.74,1.04,1.33,petrol);
  // Two deep, open pigeonholes continue into brass drawer slides. The
  // other records remain shut. No solid facade across the working bays.
  f.block(wood,0,2.842,-3.558,6.82,3.624,.092,.062);
  for(let i=-3;i<=3;i++)f.box(wood,i*1.086,2.84,-3.19,.067,3.57,.715);
  for(let i=0;i<=4;i++)f.box(wood,0,i?1.082+.872*i:1.068,-3.177,6.611,.065,.708);
  const front=(m,x,y,z)=>{
    m.block(petrol,x,y,z,.993,.761,.105,.073);
    m.box(brass,x,y+.112,z+.059,.543,.261,.037);
    m.rod(brass,[x-.117,y-.163,z+.115],[x+.117,y-.163,z+.115],.043);
    for(const s of sides)m.rod(brass,[x+s*.109,y-.163,z+.051],[x+s*.109,y-.163,z+.115],.024);
  };
  const numbers=[];
  for(let r=0;r<4;r++)for(let i=0;i<6;i++){
    if(!r&&(i===2||i===3))continue;
    const x=(i-2.5)*1.086,y=1.523+r*.872;
    front(f,x,y,-2.818);numbers.push({x,y,i:r*6+i+1});
  }
  const labels=panel(p,0,0,0,2,1,0,(c,w,h)=>{
    c.fillStyle='#ffefd3';c.fillRect(0,0,w,h);
    c.fillStyle='#122e39';c.textAlign='center';c.font='bold '+Math.round(h*.17)+'px Georgia';
    for(let i=0;i<24;i++)c.fillText(String(i+1).padStart(2,'0'),(i%6+.5)*w/6,(Math.floor(i/6)+.74)*h/4);
  },768);
  const vertices=[],uv=[];
  for(const {x,y,i} of numbers){
    for(const [a,b] of [[-1,1],[-1,-1],[1,1],[1,1],[-1,-1],[1,-1]]){
      vertices.push(x+.233*a,y+.112+.105*b,-2.737);
      uv.push(((i-1)%6+.5+a*.47)/6,1-(Math.floor((i-1)/6)+.5-b*.465)/4);
    }
  }
  labels.geometry.dispose();
  const geo=labels.geometry=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  for(const x of [-2.35,2.35])stage(f,x,-1.96,1.69,1.186,1.38,wood);
  stage(f,0,-1.276,2.442,.975,2.169,wine);
  for(const s of sides)for(const d of sides)
    f.box(brass,.543*s+.376*d,1.039,-1.292,.066,.128,2.189);
  finish(f);
  plaque(p,0,4.928,-3,4.24,.505,'C L A I M S    /    01 – 24',petrol);
  yield;
  const nod=clerk(p,'dachshund',-2.354,1.189,-1.984,.843,.896);
  const parcels=(m,x,y,z,i)=>{
    const col=[plum,petrol,0xd28249][i%3],h=.369+.09*(i%3);
    m.block(col,x,y+.5*h,z,.625,h,.464,.116);
    for(const s of sides)m.box(brass,x+.183*s,y+.5*h,z+.234,.045,h,.016);
    m.box(cream,x,y+.5*h,z+.24,.139,.089,.019);
    hose(m,[wood],.021,[[x-.087,y+h,z],[x-.071,y+h+.079,z],[x+.071,y+h+.079,z],[x+.087,y+h,z]],6);
  };
  sideCases(p,wood,parcels);
  const bin=part(p,'Collection bell',2.39,1.188,-1.83,m=>{
    drum(m,navy,0,0,0,.48,.131,.43);
    oval(m,brass,0,.149,0,.391,.318,.391,16,8,0);
    drum(m,wood,0,.438,0,.049,.115);oval(m,brass,0,.563,0,.102,.046,.102);
  });
  const drawers=sides.map((s,i)=>{
    const tray=part(p,'Slide 0'+(3+i),.543*s,1.179,-3.155,m=>{
      m.block(wood,0,-.041,0,.963,.07,.66,.111);
      m.box(pearl,0,-.004,0,.884,.01,.615);
      for(const d of sides)m.box(brass,d*.459,.016,0,.044,.09,.649);
    });
    const door=part(tray,'Drawer 0'+(3+i),0,.344,.365,m=>front(m,0,0,0));
    sign(door,'0'+(3+i),0,.112,.081,.463,.203,0,'#ffefd3','#122e39');
    return {tray,door};
  });
  const jaw=(f,s)=>{
    oval(f,blush,0,.221+s*.156,0,.366,.062,.218,14,6);
    for(let i=-5;i<=5;i++){
      const a=i*.285;
      const center={x:.315*sin(a),y:.221+s*.078,z:.192*cos(a)};
      // Orient the enamel along the dental arch, then bake it in the batch.
      const offset=f.xyz.length;f.block(pearl,0,0,0,.062+.018*cos(a),.113,.064,.41);
      for(let j=offset;j<f.xyz.length;j+=3){
        const x=f.xyz[j],z=f.xyz[j+2];
        f.xyz[j]=center.x+x*cos(a)+z*sin(a);
        f.xyz[j+1]+=center.y;
        f.xyz[j+2]=center.z-x*sin(a)+z*cos(a);
      }
    }
  };
  const teeth=part(drawers[0].tray,'Loose teeth',0,.002,0,m=>jaw(m,-1));
  const top=part(teeth,'Upper teeth',0,0,0,m=>jaw(m,1));
  teeth.scale.setScalar(.705);
  const phone=part(drawers[1].tray,'Rotary phone',0,.002,0,m=>{
    m.block(ink,0,.043,0,.697,.084,.516,.34);
    m.form(red,0,0,0,[[.07,.669,.493],[.119,.691,.497],[.373,.501,.211,-.123],[.419,.462,.163,-.124]],.307);
    for(const s of sides){
      for(const z of [-.187,-.046])drum(m,red,.192*s,.389,z,.037,.111,.026,8);
    }
    const path=Array.from({length:49},(_,i)=>[-.366+.037*cos(i*.945),.109+i*.006,-.16+.037*sin(i*.945)]);
    path.unshift([-.288,.118,-.147]);path.push([-.299,.443,-.126]);hose(m,[ink],.014,path,54);
  });
  const dial=part(phone,'Finger wheel',0,.245,.102,m=>{
    m.rod(ink,[0,0,-.023],[0,0,.025],.167,.164,26);
    m.rod(brass,[0,0,.026],[0,0,.041],.149,.15,26);
    m.rod(pearl,[0,0,.041],[0,0,.048],.071,.069,16);
    for(let j=0;j<10;j++){
      const a=j*.519-.58,x=.113*cos(a),y=.113*sin(a);
      m.rod(ink,[x,y,.041],[x,y,.047],.025,.025,8);
    }
  });
  dial.rotation.x=-.808;
  const receiver=part(phone,'Receiver',0,.479,-.126,m=>{
    hose(m,[ink],.055,[[-.295,-.025,0],[-.253,.049,0],[0,.082,0],[.253,.049,0],[.295,-.025,0]],12);
    for(const s of sides){
      drum(m,ink,s*.299,-.08,0,.108,.117,.072,12);
      drum(m,brass,s*.299,-.073,0,.11,.015,.104,12);
    }
  });
  const chime=bell(),chatter=cue([[0,366,.054],[.287,289,.062]]);
  const ring=cue([[0,1130],[.119,925],[.24,1130],[.6,1130],[.719,925],[.84,1130]]);
  let t=Infinity,index=0,clock=0;
  const detail={amount:0,width:4.42,height:3.06,y:1.449,z:-.69};
  return controls(p,['TEETH','PHONE'],'Claim',i=>{
    if(t<5.84)return false;
    index=i;t=0;
  },(dt,q)=>{
    clock+=dt;
    if(t>=6){nod(clock,.64+.09*q.x,0);return;}
    t+=dt;
    // The numbered front descends only after clearing the worktop.
    const {tray,door}=drawers[index];
    tray.position.z=-3.155+2.748*window(t,.139,1.644,4.197,5.79);
    door.position.y=.344-.716*window(t,1.647,2.056,3.725,4.19);
    bin.rotation.z=.076*sin(33*t)*window(t,1.356,1.51,1.69,1.81);chime(t-1.44);
    detail.amount=window(t,.444,1.626,4.022,5.436);
    const live=window(t,2.12,2.31,3.451,3.691);
    if(!index){
      const gape=window(t,2.16,2.438,2.472,2.55)+window(t,2.578,2.765,2.77,2.852);
      top.rotation.x=-.317*gape;top.position.y=.038*gape;chatter(t-2.55);
    }else{
      dial.rotation.z=-2.275*window(t,1.999,2.376,2.39,3.17);
      receiver.rotation.z=.051*live*sin(53*t);
      receiver.position.y=.479+.028*live*abs(sin(53*t));ring(t-2.44);
    }
    nod(clock,.82,.78*live);
  },{detail,z:1.41,clear:(x,z)=>aisle(x,z)&&(abs(x)>1.39||z>.831)});
}

function orbit(m,col,x,y,z,r,tube=.016,vertical=false,n=28){
  const path=Array.from({length:n+1},(_,i)=>{
    const a=tau*(i%n)/n;
    return [x+r*cos(a),y+(vertical?r*sin(a):0),z+(vertical?0:r*sin(a))];
  });
  hose(m,[col],tube,path,n);
}
function globe(m,x,y,z,r,i){
  const paint=[0xdb6242,0x51a8ae,lemon,0x608acb,blush];
  oval(m,paint[i%5],x,y,z,r);
  if(i%2===0)orbit(m,brass,x,y,z,1.425*r,.082*r,false,17);
}
function star(f,x,y,z,r,c=cream){
  for(let i=0;i<8;i++){
    const edge=j=>[x+r*cos(j*PI/4)*(j%2?.32:1),y+r*sin(j*PI/4)*(j%2?.32:1.48),z];
    f.tri(c,[x,y,z],edge(i),edge(i+1));
  }
}
function* planets(p){
  const f=new Figure(p),l=new Figure(p);
  stage(f,0,-2.27,6.946,.893,1.719,navy);
  for(let i=-6;i<=6;i++)dial(f,i%2?blue:petrol,i*.439,.45,-1.416,.117);
  for(let j=0;j<43;j++){
    const x=3.67*sin(j*11.31),y=3.764+1.27*cos(j*7.51);
    if(abs(x)<1.92&&y<4.4)continue;
    star(l,x,y,-3.471,.029+.037*(j%3));
  }
  {
    const s=-1;
    drum(f,brass,s*2.486,.90,-2.213,.523,.179,.474,22);
    drum(f,navy,s*2.486,1.083,-2.213,.488,.43,.49);
    drum(f,brass,s*2.486,1.51,-2.213,.489,.056,.437);
  }
  for(const [y,r,h,color] of [[.89,1.095,.12,brass],[1.011,.974,.26,blue],[1.272,.973,.12,brass],[1.393,.391,.22,navy]])
    drum(f,color,0,y,-2.12,r,h,r*.97,32);
  orbit(f,brass,0,3.138,-3.052,1.746,.031,true,50);
  for(let j=0;j<36;j++){
    const a=tau*j/36;oval(f,j%3?brass:pearl,1.746*sin(a),3.138+1.746*cos(a),-3.052,j%3?.034:.056,.05,.034,7,4);
  }
  f.rod(brass,[0,3.14,-3.48],[0,3.14,-2.12],.067);
  oval(l,0xffbd47,0,3.14,-2.12,.357);
  finish(f,l);yield;
  const tracks=Array.from({length:3},(_,i)=>{
    const r=.612+.409*i;
    const g=part(p,'Orbit '+i,0,3.14,-2.12,m=>{
      orbit(m,brass,0,0,0,r,.018,false,30);
      m.rod(brass,[r-.103,0,0],[r,0,0],.023);
      globe(m,r,0,0,.092+i*.044,i);
      oval(m,cream,-r,0,0,.048);
    });
    g.rotation.order='ZXY';g.rotation.x=.988+.29*i;g.rotation.z=i*.357;return g;
  });
  const nod=clerk(p,'egret',-2.486,1.57,-2.219,1.63,.467);
  sideCases(p,navy,(m,x,y,z,i)=>{
    drum(m,brass,x,y,z,.158,.086,.127,10);
    drum(m,bronze,x,y+.082,z,.029,.224,.021,7);
    globe(m,x,y+.43,z,.113+.025*(i%3),i);
  },2);
  const dome=group(p,2.486,1.57,-2.213);dome.name='Park in glass';
  const town=new Figure(dome);
  const sleeve=part(p,'Concertina sleeve',2.486,.902,-2.213,m=>{
    const hoop=(h,r)=>Array.from({length:24},(_,i)=>[r*cos(tau*i/24),h,r*sin(tau*i/24)]);
    let last=hoop(0,.632);
    for(let j=1;j<=10;j++){
      const a=hoop(j*.096,j%2?.596:.631);
      m.join(j%2?blue:navy,last,a);last=a;
    }
    m.join(brass,last,hoop(.998,.63));
  });
  const cap=part(p,'Hinged lid',2.486,1.903,-2.843,m=>{
    drum(m,brass,0,0,.63,.657,.065,.638,26);
    drum(m,blue,0,.066,.63,.548,.044,.49,26);
    oval(m,brass,0,.111,.63,.093,.074,.093);
  });
  const lift=part(p,'Exhibition lift',2.486,.892,-2.213,m=>{
    drum(m,navy,0,0,0,.488,.856,.49);
    for(let j=0;j<12;j++)drum(m,brass,.482*sin(tau*j/12),0,.482*cos(tau*j/12),.016,.848);
  });
  drum(town,brass,0,-.016,0,.519,.056,.514,24);
  drum(town,sea,0,.026,0,.419,.076,.429,32);
  drum(town,0x7cac63,0,.103,0,.401,.031,.401,32);
  drum(town,wood,.035,.114,-.091,.047,.362,.032);
  for(let j=0;j<7;j++)oval(town,j%2?petrol:0x509051,.035+.109*cos(j),.437+.052*sin(j*5),-.091+.096*sin(j),.116,.105,.118);
  drum(town,cream,.035,.517,-.091,.077,.088);
  for(let i=0;i<12;i++){
    const edge=j=>[.035+.108*cos(j*PI/6),.602,-.091+.108*sin(j*PI/6)];
    town.tri(i%2?red:cream,edge(i),edge(i+1),[.035,.727,-.091]);
  }
  orbit(town,lemon,-.22,.321,.078,.157,.011,true,22);
  for(let i=0;i<8;i++){
    const x=-.22+.155*cos(i*PI/4),y=.321+.155*sin(i*PI/4);
    town.rod(cream,[-.22,.321,.078],[x,y,.078],.005);
    oval(town,i%2?red:cream,x,y,.078,.024);
  }
  for(let i=-1;i<=1;i++){
    town.box(cream,i*.136,.195,.213,.105,.122,.102);
    drum(town,i?blue:red,i*.136,.256,.213,.086,.093,0,6);
  }
  const lid=group(dome,0,.325,0),shell=new Figure(lid);
  oval(shell,0x96dcf5,0,0,0,.509,.544,.509,24,14,-.529);
  finish(shell);finish(town);
  const glass=lid.children[0];glass.material=new T.MeshBasicMaterial({color:0xadf6ff,opacity:.178,transparent:true,depthWrite:false});
  localMaterial(glass.material);
  const meridian=new Figure(lid);
  hose(meridian,[brass],.016,Array.from({length:23},(_,j)=>[.544*cos((j-3)*PI/16),.544*sin((j-3)*PI/16),0]),24);
  for(const i of [-1,1])star(meridian,.264*i,.238,.377,.04);
  finish(meridian);
  const release=bell(),latch=cue([[0,392,.14],[.25,261,.18]]);
  let t=0,age=Infinity;
  return controls(p,['SPIN'],'Spin',()=>{
    // Never reset a raised platform on a second tap or a returning paw.
    if(age<9.42)return false;
    age=0;
  },(dt,q,cat,angle,state)=>{
    t+=dt;age+=dt;
    const boost=window(age,0,.355,1.45,2.456);
    tracks.forEach((g,i)=>g.rotation.y+=dt*(.467+.189*i+(i===1?6.8:1.34)*boost)*(i===1?-1:1));
    // Clear the hinge before raising the park. Let the park settle
    // into its recess again before the lid can swing shut.
    const open=window(age,1.51,3.27,6.681,8.495);
    const lidAngle=window(age,.62,1.473,8.537,9.412);
    cap.rotation.x=-lidAngle*1.594;
    const fold=1-.94*open;
    sleeve.scale.y=fold;cap.position.y=.905+.998*fold;
    dome.position.y=.916+.859*open;lift.scale.y=max(.002,open);
    dome.rotation.y+=dt*(.67+boost);
    state.park=open;release(age-2.85);latch(age-9.09);nod(t,.51,open*.68);
  });
}

// 13. A porcelain pull on a counterweighted flex. The mouth of the
// actual giraffe determines both the pull's length and its lateral swing.
function* lamps(p){
  const f=new Figure(p);
  stage(f,0,-2.271,6.66,.321,1.868,plum);
  for(const s of sides){
    stage(f,s*2.78,-2.284,1.101,1.186,1.313,petrol);
    drum(f,brass,s*2.78,1.186,-2.284,.327,.104,.261);
    drum(f,brass,s*2.78,1.29,-2.284,.046,.87);
    drum(f,s<0?sea:wine,s*2.78,1.96,-2.284,.47,.653,.257,18);
    drum(f,brass,s*2.78,1.942,-2.284,.484,.031,.479,18);
  }
  for(const h of [1.23,2.17,3.11,4.05])f.rod(brass,[-3.43,h,-3.406],[3.43,h,-3.406],.022);
  finish(f);
  sideCases(p,plum,(m,x,y,z,i)=>{
    drum(m,brass,x,y,z,.202,.067,.177,12);
    drum(m,brass,x,y+.065,z,.027,.352);
    oval(m,[sea,blush,blue][i%3],x,y+.182,z,.132,.17,.132,8,5);
    drum(m,i%2?cream:0xe99867,x,y+.372,z,.244,.326,i%3?.13:.219,12);
    drum(m,brass,x,y+.369,z,.25,.032,.24,12);
  },2);
  yield;
  const {body,head,neck}=fixture(p,'giraffe',.986,.326,-2.461,4.065,-1.217);
  const lamps=[];
  for(const [i,[x,y,z,r]] of [[-2.51,3.02,.86,.379],[2.51,3.02,.86,.379],[-2.135,3.47,-.221,.293],[2.135,3.47,-.221,.293],
    [-1.847,4.06,-1.084,.322],[1.847,4.06,-1.084,.322],[-.889,4.071,-1.156,.252],[.889,4.071,-1.156,.252],[0,4.511,-1.242,.391]].entries()){
    const g=group(p,x,y,z),m=new Figure(g);
    drum(m,brass,0,r,0,.019,7.285-y-r,.019,8);
    drum(m,brass,0,r*.714,0,.103,.147,.074);
    for(let j=0;j<16;j++){
      const pt=(a,t)=>[r*sin(a*PI/8)*(t?.251:1),t?r*.833:.038,r*cos(a*PI/8)*(t?.251:1)];
      const c=j%2?(i%3?petrol:wine):plum;
      m.tri(c,pt(j,0),pt(j+1,0),pt(j,1));m.tri(c,pt(j,1),pt(j+1,0),pt(j+1,1));
    }
    drum(m,brass,0,.006,0,r*1.022,.034,r,16);finish(m);
    const bulb=part(g,'Opal shade',0,-.04,0,a=>oval(a,cream,0,0,0,r*.763,r*.738,r*.763));
    const d=bulb.children[0];d.material=new T.MeshBasicMaterial({color:0x958479});localMaterial(d.material);
    lamps.push(d);
  }
  lampGlow(p,lamps.map(d=>{
    const g=d.parent.parent.position;
    return [g.x,g.y-.082,g.z,.473];
  }));
  const glows=p.children.at(-1);
  // Shop-local exposures. The other shops and all outdoor performers
  // keep their shared materials, including when this room unloads.
  const actor=new Set(),ambient=[],subject=[],fixtures=[],copies=new Map();
  body.traverse(o=>actor.add(o));
  p.traverse(o=>{
    if(o.isPoints&&o!==glows)fixtures.push(o);
    if(!o.isMesh||!o.material?.color||lamps.includes(o))return;
    const target=actor.has(o)?subject:ambient;
    const source=o.material;
    if(!copies.has(source))copies.set(source,new Map());
    const group=copies.get(source);
    if(!group.has(target)){
      const m=localMaterial(source.clone());
      group.set(target,m);target.push([m,source.color.clone()]);
    }
    o.material=group.get(target);
  });
  const colour=(set,level,red,green)=>{
    for(const [material,base] of set){
      material.color.setRGB(base.r*level*red,base.g*level*green,base.b*level);
    }
  };
  // A single elliptical cone thrown diagonally from the ceiling. The cut
  // along the dais matches the footprint, with falloff at the penumbra.
  part(p,'Follow spot',-.81,6.65,-2.37,m=>{
    drum(m,brass,0,.272,0,.052,.342);
    drum(m,ink,0,.032,0,.183,.276,.222,16);
    drum(m,brass,0,-.052,0,.268,.089,.183,16);
    drum(m,cream,0,-.065,0,.229,.024,.209,16);
  });
  const beam=new T.CylinderGeometry(.221,1.629,1,36,1,true);
  const xyz=beam.attributes.position;
  for(let j=0;j<xyz.count;j++){
    const t=xyz.getY(j)+.5;
    xyz.setXYZ(j,xyz.getX(j)+.562-1.372*t,.335+6.249*t,xyz.getZ(j)*.559-2.32-.05*t);
  }
  beam.computeVertexNormals();
  const haze=localMaterial(new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{power:{value:0}},
    vertexShader:`varying vec3 eye,n; varying float rise;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        eye=-p.xyz; n=normalMatrix*normal;rise=uv.y;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`varying vec3 eye,n; varying float rise; uniform float power;
      void main(){
        float edge=smoothstep(.0,.68,dot(normalize(eye),normalize(n)));
        gl_FragColor=vec4(1.,.876,.604,power*edge*(.16+.26*rise));
      }`
  }));
  const cone=new T.Mesh(beam,haze);cone.name='Giraffe spotlight';p.add(cone);
  const pool=panel(p,.562,.335,-2.32,3.26,1.825,0,(c,w,h)=>{
    c.translate(w/2,h/2);c.scale(w/2,h/2);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'#ffe398');g.addColorStop(.79,'#f6b961');g.addColorStop(1,'rgba(250,200,100,0)');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);
  },256);
  pool.name='Spotlight pool';pool.rotation.x=-PI/2;
  Object.assign(pool.material,{transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  function expose(t){
    const full=window(t,.02,1.42,3.35,3.69),spot=window(t,3.55,3.94,5.64,6.25);
    colour(ambient,.164+1.42*full-.071*spot,.612+.54*full,.738+.272*full);
    colour(subject,.256+1.192*full+1.68*spot,.761+.36*full+.521*spot,.846+.189*full+.27*spot);
    for(const g of fixtures)g.visible=full>.46;
    cone.visible=pool.visible=spot>.001;
    haze.uniforms.power.value=spot;pool.material.opacity=.594*spot;
    return spot;
  }
  expose(10);
  const hook=new T.Vector3(-.042,-.186,.658);
  const pull=part(p,'Master pull',0,0,0,m=>{
    oval(m,red,0,0,0,.073,.104,.073);drum(m,brass,0,.082,0,.041,.062);
  });
  const cord=part(p,'Silk pull cord',0,0,0,m=>drum(m,brass,0,0,0,.013,1,.013,8));
  const score=cue([...lamps.map((_,i)=>[.143*i,263*2**(i/9),.215]),[3.4,176,.241]]);
  const look=new T.Vector3(),end=new T.Vector3();
  const lip=()=>p.worldToLocal(head.localToWorld(look.copy(hook)));
  const rest=lip().clone();rest.y+=.022;
  let t=10;
  return controls(p,['LIGHT'],'Switch on',()=>{
    if(t<6.25)return false;t=0;
  },(dt,q,cat,angle,state)=>{
    t+=dt;score(t);
    const grip=window(t,1.71,2.347,3.418,3.883);
    const tug=window(t,2.349,3.397,3.55,4.656);
    head.rotation.x=.065-.065*grip+.153*tug;
    neck.rotation.x=.18*tug;head.rotation.z=-.069*grip;
    end.copy(rest).lerp(lip(),grip);pull.position.copy(end);
    cord.position.set(end.x,end.y+.116,end.z);cord.scale.y=7.28-cord.position.y;
    let n=0;
    lamps.forEach((d,i)=>{
      const k=window(t,.143*i,.143*i+.12,3.412,3.484);
      if(k>.5)n++;
      d.material.color.setHex(0x615358).lerp(warm,k);
    });
    glows.geometry.setDrawRange(0,n);glows.visible=n>0;
    state.lit=n;state.spot=expose(t);
  });
}
const warm=new T.Color(0xfff2af);

function* salon(p){
  const f=new Figure(p),l=new Figure(p);
  stage(f,0,-2.479,6.82,1.11,1.46,petrol);
  for(const s of sides){
    const x=s*1.187;
    dial(f,petrol,x,2.325,-3.48,1.146);
    dial(f,0xb6dad6,x,2.325,-3.377,.957);
    for(let i=0;i<18;i++){
      const a=tau*i/18;oval(l,light,x+1.061*cos(a),2.325+1.061*sin(a),-3.34,.051,.051,.051,8,4);
    }
    for(let i=0;i<3;i++)bottle(f,x+.31*i-.29,1.11,-2.877,i+s+3);
  }
  for(const z of [-1.066,-.71]){
    drum(f,bronze,0,0,z,.208,.164);
    drum(f,brass,0,.164,z,.047,2.891);
  }
  hose(f,[brass],.07,[[0,3.05,-1.066],[0,3.363,-1.03],[0,3.433,-.61],[0,3.433,.526]],17);
  const z=.521;
  // Red leather bucket with an open front, a scalloped valance and a
  // polished hydraulic foot. The seat rises only after the paws settle.
  drum(f,navy,0,.012,z,.908,.104,.842,34);
  drum(f,brass,0,.116,z,.844,.056,.825,34);
  finish(f,l);yield;
  sideCases(p,petrol,(m,x,y,z,i)=>{bottle(m,x,y,z,i);},2);
  const nod=clerk(p,'sheep',2.596,1.11,-2.476,1.142,-.78);
  const seat=part(p,'Hydraulic salon chair',0,.241,z,m=>{
    drum(m,plum,0,-.148,0,.744,.139,.729,32);drum(m,red,0,-.079,0,.746,.083,.707,32);
    for(const s of sides){
      for(const a of [-.141,.313])drum(m,brass,s*.719,-.061,a,.033,.413);
      m.rod(brass,[s*.334,-.081,-.504],[s*.334,.123,-.87],.043);
      m.rod(wine,[s*.719,.353,-.207],[s*.719,.353,.393],.073);
    }
    m.block(wine,0,.394,-.879,1.213,.632,.161,.209);
    m.block(red,0,.395,-.812,1.085,.522,.091,.219);
    for(const i of [-1,0,1])oval(m,brass,.311*i,.399,-.754,.039);
  });
  seat.children[0].userData.stairDeck=true;
  const piston=part(p,'Chair lift',0,.069,z,m=>drum(m,brass,0,0,0,.271,1,.271,20));
  const hood=part(p,'Bakelite dryer',0,2.731,z,m=>{
    oval(m,0xe2756a,0,0,0,.71,.73,.71,22,8,0,PI/2);
    oval(m,plum,0,.005,0,.672,.69,.672,22,8,0,PI/2);
    orbit(m,brass,0,0,0,.691,.047,false);
    drum(m,petrol,0,.63,0,.259,.167,.179);
  });
  const shaft=part(p,'Suspension',0,0,z,m=>drum(m,brass,0,0,0,.062,1));
  const styles=[wood,lemon,plum].map((c,index)=>part(p,'Cut '+index,0,0,0,m=>{
    const n=[7,5,9][index];
    for(let j=0;j<n;j++){
      const u=j/(n-1),x=(u-.5)*.486,y=.167+.084*sin(u*PI);
      oval(m,c,x,y,.029,.081,index===1?.114+.137*u:.076,.139,10,6);
      if(index===2)oval(m,c,x,.248+.164*sin(u*PI),.007,.083,.126,.103,10,6);
    }
    if(index===0)for(const s of sides)for(let j=0;j<3;j++)
      oval(m,c,.224*s,.116-.069*j,-.078,.077,.092,.115);
  }));
  const hiss=cue([[.67,124,.36],[1.93,261],[2.21,314],[2.47,415],[3.15,698],[3.35,1046]]);
  let t=Infinity,style=-1,active=false;
  const hold={get active(){return active;},get x(){return 0;},get z(){return z;},sitting:true,face:PI,
    cancel(){active=false;styles.forEach(g=>g.visible=false);t=Infinity;}};
  hold.cancel();
  const plate=footSwitch(.352,.26,.244,.048);
  return {padZ:z,plate,hold,order:true,contactHeight:.46,
    title:q=>q.z>2.866?'Exit':'Style',sight:shade,
    clear:(x,v)=>aisle(x,v)&&!(abs(x)<.588&&v<-.035)&&!(abs(abs(x)-.73)<.273&&v<1.06),
    action(q){
      if(q.z>2.866)return false;
      if(!active){t=0;active=true;style=(style+1)%3;p.userData.style=style;}
      return true;
    },
    support(x,v){return seat.position.y*(1-ease(hypot(x,v-z),.61,.965));},
    animate(){},blur:hold.cancel,
    contact(dt,q,on,cat){
      if(!cat&&active)hold.cancel();
      t+=dt;hiss(t);
      const height=window(t,.719,1.374,3.49,4.158);
      seat.position.y=plate.height+.644*height;piston.scale.y=max(.06,seat.position.y-.186);
      const cover=window(t,1.361,1.966,2.82,3.453);
      hood.position.y=2.655-.887*cover;
      hood.rotation.y=cover*2*t;
      shaft.position.y=hood.position.y+.755;shaft.scale.y=3.45-shaft.position.y;
      styles.forEach((g,i)=>{
        g.visible=!!cat&&i===style&&t>2.19&&t<17;
        if(g.visible){
          followHead(p,cat,g);g.scale.multiplyScalar(window(t,2.19,2.66,16.46,17));
        }
      });
      if(t>4.42)active=false;nod(t===Infinity?0:t,-.817,cover);
    }
  };
}
function bottle(m,x,y,z,i){
  const c=[blush,foam,cream,0xb64a47][i%4];
  drum(m,c,x,y,z,.125,.312,.137,10);
  drum(m,c,x,y+.311,z,.137,.096,.051,10);
  drum(m,brass,x,y+.408,z,.053,.094,.053,9);
  drum(m,ink,x,y+.498,z,.096,.033,.096,10);
  m.box(cream,x,y+.192,z+.129,.162,.126,.023);
  m.box(petrol,x,y+.192,z+.146,.102,.027,.01);
}

// 22. Open tunnels, including their inner rind. A single little shopkeeper
// travels behind the cheese and reappears through another hole.
function cheeseWheel(m,x,y,z,r,i){
  const col=i%3===1?wine:lemon;
  drum(m,col,x,y,z,r,r*.797,r,14);
  drum(m,i%2?cream:0xffd369,x,y+.12*r,z,r+.005,.533*r,r+.005,14);
  drum(m,col,x,y+.77*r,z,r,.119*r,r*.92,14);
}
function* cheese(p){
  const m=new Figure(p),wax=0xef952d,curd=0xffce54;
  stage(m,0,-2.202,6.716,.72,2,plum);
  for(let j=0;j<5;j++){
    const x=(j-2)*1.252,y=1.445;
    const outline=(a,r,z,square=false)=>{
      const v=sin(a),u=cos(a),k=square?1/max(abs(u),abs(v)):1;
      return [x+r*k*u,y+r*k*v,z];
    };
    for(let i=0;i<24;i++){
      const a=i*PI/12,b=(i+1)*PI/12;
      const face=(c,A,B,C,D)=>{m.tri(c,A,B,C);m.tri(c,B,D,C);};
      face(j%2?curd:0xffb438,outline(a,.413,-1.443),outline(b,.413,-1.443),outline(a,.619,-1.443,true),outline(b,.619,-1.443,true));
      face(wax,outline(a,.413,-1.443),outline(b,.413,-1.443),outline(a,.386,-1.56),outline(b,.386,-1.56));
      face(0xab5f24,outline(a,.386,-1.56),outline(b,.386,-1.56),outline(a,.371,-2.796),outline(b,.371,-2.796));
      face(wax,outline(a,.619,-1.443,true),outline(b,.619,-1.443,true),outline(a,.619,-2.813,true),outline(b,.619,-2.813,true));
    }
    for(let i=0;i<7;i++){
      const a=1.7*j+2.496*i;
      oval(m,0xdc8125,x+.517*cos(a),y+.517*sin(a),-1.438,.046+(i%2)*.045,.065,.009,9,4);
    }
    for(let k=0;k<3-j%3;k++)cheeseWheel(m,x,2.066+.364*k,-2.079,.411,j+k);
  }
  m.box(wood,0,1.39,-2.845,6.273,1.325,.061);
  plaque(p,0,3.867,-3.21,3.48,.468,'THE CHEESE CELLAR',plum);
  for(const s of sides){
    m.rod(wood,[s*.976,3.874,-3.21],[s*.976,3.874,-1.469],.038);
    m.rod(brass,[s*.918,3.874,-1.469],[s*1.034,3.874,-1.469],.067);
  }
  finish(m);sideCases(p,wood,(a,x,y,z,i)=>{
    cheeseWheel(a,x,y,z,.277,i);
    if(i%3!==0)cheeseWheel(a,x+.041,y+.246,z,.241,i+1);
  },3);
  yield;
  const mouse=part(p,'Cheesemonger',0,1.388,-2.265,f=>{
    oval(f,0x887570,0,0,-.173,.183,.187,.331);
    oval(f,0xb3a297,0,.049,.094,.187,.17,.221);
    oval(f,0xd5c5ab,0,.011,.263,.111,.103,.154);
    oval(f,plum,0,.038,.407,.043,.038,.037);
    for(const s of sides){
      oval(f,0x998984,s*.151,.181,.044,.093,.106,.044);
      oval(f,0xdb9887,s*.153,.183,.067,.072,.079,.036);
      oval(f,ink,s*.109,.093,.255,.022);
      oval(f,blush,s*.112,-.112,.132,.044,.047,.118);
      for(const j of [-1,0,1])f.rod(cream,[s*.074,.014,.346],[s*.283,.01+.039*j,.343],.004,.002);
      oval(f,wine,s*.062,-.091,.222,.071,.049,.037);
    }
    oval(f,brass,0,-.085,.246,.034);
  });
  const badge=plaque(p,0,2.911,-1.433,2.67,.385,'M A N A G E R',petrol);
  const drop=part(p,'Badge chains',0,0,-1.469,m=>{
    for(const s of sides)m.rod(brass,[s*.976,0,0],[s*.976,1,0],.014);
  });
  const seq=[2,0,3,1,4],state=p.userData.shop={count:0,manager:false};
  let age=0,place=0,next=0,time=0;
  const play=bell();
  const point=i=>(seq[i]-2)*1.252;
  const padZ=-.208;
  return {padZ,order:true,get targetX(){return point(next);},
    point(ray){if(ray.intersectObject(mouse,true).length)return {x:point(place),z:padZ};},
    plate:{height:.021,step:()=>false},support:()=>0,
    clear:aisle,sight:shade,title:q=>q.z>2.86?'Exit':'Chase',animate(){},
    action:()=>false,
    pick(x,z){if(z<.304&&abs(x-point(place))<.76)return {x:point(place),z:padZ};},
    contact(dt,q,on){
      age+=dt;time+=dt;
      const distance=hypot(q.x-point(place),q.z-padZ);
      if(age>.692&&on&&distance<.506&&(!state.manager||age>=4.54)){
        state.count++;
        next=(place+1)%seq.length;age=0;
        state.manager=next===0;
      }
      if(age>.201)place=next;
      drop.visible=badge.visible=state.manager&&age>.19;
      if(badge.visible){
        badge.position.y=3.721-.73*ease(age,.19,.64);
        drop.position.y=badge.position.y;drop.scale.y=3.874-drop.position.y;
        badge.scale.setScalar(max(.001,ease(age,.189,.501)));
        play(age-.313);
      }
      const peer=state.count?1-window(age,0,.197,.211,.566):1;
      mouse.position.set(point(place),1.438+.037*sin(time*4),-2.416+1.062*peer);
      mouse.rotation.y=.22*clamp(q.x-mouse.position.x,-1,1)*peer;
      mouse.rotation.z=state.manager?.126*sin(time*5):0;
      state.hole=seq[place];
    }
  };
}

function porcelain(m,x,y,z,r,i,stock=false){
  const col=i%2?blue:petrol,n=stock?10:16;
  const ring=(a,b)=>Array.from({length:n},(_,j)=>[x+a*r*sin(j*tau/n),y+b*r,z+a*r*cos(j*tau/n)]);
  const rings=[[.57,0],[.66,.119],[.68,.249],[.923,.52],[1,1.48],[1,1.599],[.898,1.599],[.811,.61],[.5,.369],[0,.369]];
  for(let j=1;j<rings.length;j++)m.join([cream,brass,col,cream,pearl,col,brass,cream,cream,cream][j],ring(...rings[j-1]),ring(...rings[j]));
  if(!stock)for(let j=0;j<8;j++){
    const a=j*PI/4;
    oval(m,col,x+.95*r*cos(a),y+r*.95,z+.95*r*sin(a),.104*r,.182*r,.104*r,6,4);
  }
  hose(m,[col],r*.11,[[x+.921*r,y+1.284*r,z],[x+1.47*r,y+1.31*r,z],[x+1.344*r,y+.623*r,z],[x+.842*r,y+.529*r,z]],stock?5:9);
}
function* china(p){
  const f=new Figure(p);
  for(let j=0;j<3;j++){
    const x=(j-1)*1.923;
    stage(f,x,-2.605,1.849,j===1?.886:.957,1.807,blue);
    const u=x-.652;
    drum(f,navy,u,.018,-.903,.192,.082,.159);
    drum(f,brass,u,.091,-.903,.045,1.027);
    f.block(blue,x-.288,1.134,-.91,.994,.071,.477,.069);
    f.block(cream,x-.288,1.182,-.91,.986,.041,.481,.066);
    f.box(brass,x-.288,1.137,-.659,.946,.018,.03);
    f.box(blue,x-.111,1.155,-1.29,.122,.073,.36);
    f.rod(brass,[x-.111,1.266,-1.474],[x-.111,1.266,-1.126],.042);
    f.box(brass,x-.111,1.207,-1.215,.067,.124,.072);
  }
  finish(f);sideCases(p,blue,(m,x,y,z,i)=>{
    drum(m,blue,x,y,z,.255,.04,.28,14);
    porcelain(m,x,y+.043,z,i%4===0?.221:.165,i,true);
  },3);yield;
  plaque(p,0,3.421,-3.235,3.42,.536,'F I N E   C H I N A',blue);
  const slots=[],cups=[];
  for(let i=0;i<3;i++){
    const x=(i-1)*1.923,k=[.627,.778,.493][i],floor=i===1?.89:.961;
    const {body}=performer(p,'elephant',1,2);body.scale.setScalar(k);
    body.position.set(x,floor,-2.51);
    const trunk=body.getObjectByName('Trunk'),[skin,nose]=trunk.children;
    localMaterial(skin.material);
    const r=[.164,.211,.127][i],cup=part(p,'Cup '+(i+1),x,1.204,-.873,m=>porcelain(m,0,0,0,r,i));
    // A spring-loaded brass rail behind each cup travels with the pedal.
    const nudge=part(p,'Cup slide '+i,x,1.225,-.873-r,m=>{
      m.rod(brass,[-.21,.041,0],[.21,.041,0],.033);
      m.rod(wood,[-.111,.041,-.551],[-.111,.041,0],.017);
    });
    cups.push(cup.children[0]);
    const clink=cue([[0,520+i*120,.086],[.526,955+i*160,.213]]);
    const tip=new T.Vector3(),base=new T.Vector3(),delta=new T.Vector3();
    const points=Array.from({length:6},()=>new T.Vector3());
    const path=new T.CatmullRomCurve3(points);
    const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),v=new T.Vector3();
    const pos=skin.geometry.attributes.position;
    skin.geometry.attributes.normal.setUsage(T.DynamicDrawUsage);
    // Repose the park's own continuous trunk. Its outlet and the bottom
    // of the falling porcelain meet at one shared point in room space.
    function bend(){
      trunk.updateWorldMatrix(true,false);
      tip.applyMatrix4(p.matrixWorld);trunk.worldToLocal(tip);
      points[1].set(.195/k,-.26,.146);
      points[2].set(.551/k,min(-.491,tip.y-.234),tip.z*.584);
      points[3].copy(tip).add(delta.set(.174/k,-.214,0));
      points[4].copy(tip).add(delta.set(0,-.106,0));
      points[5].copy(tip);
      const rings=pos.count/12-1;
      a.set(1,0,0);
      for(let j=0;j<=rings;j++){
        const t=j/rings,rad=.066+.125*(1-t)**2;
        path.getPoint(t,c);path.getTangent(t,v);a.addScaledVector(v,-a.dot(v)).normalize();b.crossVectors(v,a);
        for(let k=0;k<12;k++){
          const phi=k*PI/6,u=rad*cos(phi),w=rad*sin(phi);
          pos.setXYZ(12*j+k,c.x+a.x*u+b.x*w,c.y+a.y*u+b.y*w,c.z+a.z*u+b.z*w);
        }
      }
      pos.needsUpdate=true;skin.geometry.computeVertexNormals();
      nose.position.copy(tip);nose.quaternion.setFromUnitVectors(c.set(0,0,1),v);
    }
    slots.push({age:Infinity,play(dt,t){
      const u=this.age+=dt;
      clink(u);
      const off=ease(u,0,.239),fall=clamp((u-.239)/.32,0,1)**2;
      const lift=ease(u,.62,1.189),back=ease(u,1.216,1.736);
      const drift=window(u,.084,.509,1.612,1.925);
      const h=1.204-.562*fall+.818*lift-.256*ease(u,1.478,1.791);
      nudge.position.z=-.873-r+.392*window(u,0,.218,.245,.446);
      cup.position.set(x+.242*drift,h,-.873+.478*off-.478*back);
      cup.rotation.z=-.283*window(u,.112,.498,.523,.62);
      const catchUp=window(u,0,.531,1.883,2.317);
      base.set(x+.461+.048*sin(t*1.732+i),floor+.521*k,-.637+.029*cos(t*2+i));
      // The lip takes the weight before the trunk slides clear.
      const returning=window(u,1.58,1.761,1.911,2.206);
      tip.set(cup.position.x+.415*returning,u<.559?.642:h,
        u<.559?-.395:cup.position.z+.12*returning);
      tip.y-=.023*k;tip.lerp(base,1-catchUp);bend();
      return u>=.559&&u<1.189;
    }});
  }
  let time=0;
  return controls(p,['TEA','COCOA','TINY'],'Tip a cup',i=>{
    if(slots[i].age<2.397)return false;
    slots[i].age=0;
  },(dt,q,cat,angle,state)=>{
    time+=dt;state.caught=0;
    for(const s of slots)if(s.play(dt,time))state.caught++;
  },{clear:(x,z)=>aisle(x,z)&&z>.436,space:1.923,z:1.16,
    point(ray){
      const hit=ray.intersectObjects(cups,false)[0];
      if(hit)return {x:(cups.indexOf(hit.object)-1)*1.923,z:1.16};
    }} );
}

// 34. The shop weighs, wraps and stamps its customer. The four walls of
// the gift rise outside the scale. Both leaves hinge clear before the hop.
function produce(f,x,y,z,i,r=.197){
  displayFood(f.parent,x,y+r,z);
  const c=[0xbb3330,0xf49d31,0x97bc59,0xdb6252,0x588f54][i%5];
  const h=i%5===2?r*1.31:r;
  oval(f,c,x,y+h,z,r,h,r,10,6);
  f.rod(wood,[x,y+h*1.778,z],[x+.027,y+h*2.346,z],.013,.009);
  oval(f,petrol,x+.079,y+h*2.072,z,r*.429,.026,.057,7,4);
}
function* fruit(p){
  const f=new Figure(p);
  stage(f,0,-2.487,6.765,1.055,1.485,petrol);
  for(let j=0;j<5;j++){
    const x=(j-2)*1.275;
    if(j===3)continue;
    for(let row=0;row<3;row++){
      const z=-1.968-.432*row,h=1.07+row*.205;
      f.block(wood,x,h+.109,z,1.247,.214,.437,.037);
      f.box(brass,x,h+.162,z+.223,1.153,.051,.022);
      for(let i=-1;i<=1;i++)produce(f,x+.374*i,h+.191,z,j,.183);
    }
  }
  for(const s of sides){
    drum(f,brass,1.435*s,.04,.16,.053,3.458);
    drum(f,petrol,1.435*s,.04,.16,.114,.426);
    oval(f,brass,1.435*s,3.477,.16,.119);
    f.rod(petrol,[s*1.435,3.285,.16],[s*.409,3.285,.16],.055);
  }
  dial(f,plum,0,3.164,.16,.671);dial(f,cream,0,3.164,.246,.543);
  for(let j=-9;j<=9;j++){
    const a=j*.237;
    f.rod(navy,[.368*sin(a),3.164+.368*cos(a),.326],[.423*sin(a),3.164+.423*cos(a),.326],.012);
  }
  const z=.247;
  f.block(petrol,0,.094,z,2.189,.177,2.181,.071);
  f.block(brass,0,.186,z,2.101,.026,2.092,.071);
  finish(f);
  sideCases(p,petrol,(m,x,y,z,i)=>{
    m.block(cream,x,y+.106,z,.708,.208,.526,.041);
    m.box(wine,x,y+.109,z+.263,.692,.056,.019);
    produce(m,x,y+.192,z,i,.206);
  },2);
  yield;
  const nod=clerk(p,'hedgehog',1.265,1.064,-2.38,.697,.04);
  const hand=part(p,'Scales',0,3.164,.355,m=>{
    m.rod(red,[0,-.072,0],[0,.374,0],.041,.005);
    m.rod(brass,[0,0,-.02],[0,0,.048],.062);
  });
  const platform=part(p,'Scale tray',0,.289,z,m=>{
    m.block(cream,0,-.055,0,1.923,.103,1.923,.044);
    for(const s of sides)m.box(blush,.786*s,-.004,0,.038,.009,1.877);
    oval(m,petrol,0,0,.094,.203,.008,.121);
    for(const i of [-1.5,-.5,.5,1.5])oval(m,petrol,i*.126,.003,-.121+.045*abs(i),.053,.009,.081);
  });
  const walls=group(p,0,.221,z);walls.name='Fruit hamper';
  // Leave room for the seated cat's ears and the tallest fitted crown.
  const boxHeight=1.42;
  const leaves=[];
  for(const s of sides){
    const side=part(walls,'Laquered side',s*1.045,0,0,m=>{
      m.block(wine,0,.634,0,.081,1.269,2.07,.022);
      m.box(brass,s*.045,.664,0,.021,1.182,.173);
    });
    const end=part(walls,'Ribbon',0,0,s*1.051,m=>{
      m.block(0x982c36,0,.634,0,2.056,1.269,.084,.029);
      for(const h of [.092,1.188])m.box(brass,0,h,.046*s,2.035,.033,.017);
      m.box(brass,0,.64,s*.047,.171,1.245,.021);
    });
    const leaf=part(p,'Box lid',s*1.09,1.491,z,m=>{
      m.block(wine,-s*.544,0,0,1.082,.074,2.202,.026);
      m.box(brass,-s*.544,.045,0,1.082,.018,.191);
      hose(m,[lemon],.039,[[-s*1.041,.079,0],[-s*.874,.207,0],[-s*.626,.231,0],[-s*.612,.129,0],[-s*.98,.072,0]],14);
    });
    leaves.push({side,end,leaf,s});
  }
  const seal=plaque(p,0,.221+boxHeight*.5,z+1.148,1.367,.417,'P R E M I U M',0xab772d);
  // A deliberate, temporary costume around the seated actor. It is gone
  // before free play resumes. The scale, shop and fixtures remain occluders.
  const net=part(p,'Pear wrapper',0,0,0,m=>{
    // Two crossed families of flexible cords around the haunches.
    for(let j=0;j<14;j++)for(const s of sides){
      const pts=[];
      for(let k=0;k<=6;k++){
        const a=(j+s*.233*k)*tau/14;
        const radius=.397-.052*k/6;
        pts.push([radius*cos(a),.174+.073*k,(radius+.066)*sin(a)-.022]);
      }
      hose(m,[pearl],.018,pts,7);
    }
  });
  const chime=cue([[.33,364],[.639,474],[1.103,592],[1.62,746],[2.15,889],[2.79,432],[3.14,218],[3.87,209],[4.34,237],[5.279,784],[5.43,1567]]);
  const button=footSwitch(.39,.169,.292,.066);
  let active=false,t=Infinity;
  const hold={get active(){return active;},x:0,z,sitting:true,face:PI,
    cancel(){active=false;t=Infinity;net.visible=walls.visible=seal.visible=false;for(const {leaf} of leaves)leaf.visible=false;}};
  hold.cancel();
  return {padZ:z,order:true,hold,plate:button,contactHeight:.39,blur:hold.cancel,
    support(x,v){return platform.position.y*(1-ease(max(abs(x),abs(v-z)),.948,1.234));},
    title:q=>q.z>2.86?'Exit':'Weigh',sight:shade,
    clear:(x,v)=>aisle(x,v)&&(abs(abs(x)-1.435)>.446||abs(v-.16)>.426),
    action(q){
      if(q.z>2.86)return false;
      if(!active&&t>7.09){active=true;t=0;}
      return true;
    },
    animate(){},
    contact(dt,q,ground,cat){
      if(!cat&&t<Infinity)hold.cancel();
      t+=dt;chime(t);nod(t===Infinity?0:t,-.44,window(t,4.28,4.71,5.48,5.85));
      hand.rotation.z=1.837-window(t,.18,.83,5.36,5.97)*(3.381+.106*sin(min(t,6)*22));
      // The lid clears the tips first. The spring under the scale then
      // lifts the two ears into view and pauses before ejection.
      platform.position.y=button.height+.325*window(t,4.606,4.986,5.284,5.676);
      const k=window(t,1.615,2.339,5.132,5.334);
      const wobble=window(t,3.57,3.77,3.94,4.107)+window(t,4.126,4.264,4.359,4.539);
      walls.visible=k>.001;walls.scale.y=max(.001,k*boxHeight/1.269);
      walls.rotation.y=.049*wobble*sin(42*min(t,6));
      const lid=window(t,2.348,2.929,4.438,4.801);
      for(const {s,leaf} of leaves){
        leaf.visible=k>.001;leaf.position.y=walls.position.y+.006+k*boxHeight;leaf.position.x=s*1.09*cos(walls.rotation.y);
        leaf.position.z=z-s*1.09*sin(walls.rotation.y);
        leaf.rotation.order='YXZ';leaf.rotation.z=-s*(1-lid)*PI*.487;
        leaf.rotation.y=walls.rotation.y;
        leaf.scale.x=max(.001,k);
      }
      seal.visible=t>2.95&&t<5.15;
      seal.position.x=1.148*sin(walls.rotation.y);seal.position.z=z+1.148*cos(walls.rotation.y);seal.rotation.y=walls.rotation.y;
      if(seal.visible)seal.scale.setScalar(ease(t,2.95,3.224)+.061*sin(t*37)*window(t,3.16,3.2,3.23,3.45));
      net.visible=!!cat&&t>.651&&t<7.07;
      if(net.visible){
        const at=p.worldToLocal(cat.root.getWorldPosition(new T.Vector3()));
        net.position.copy(at);net.rotation.set(0,.733*t,0);
        const rise=ease(t,.651,1.531),loose=ease(t,6.325,7.07);
        net.scale.set(1+loose*.661,rise*(1-.844*loose),1+loose*.661);
        net.position.y-=loose*.266;
      }
      if(active&&t>=5.29){active=false;p.userData.unboxed=true;return 'pop';}
    }
  };
}

function* fans(p){
  const f=new Figure(p);
  stage(f,0,-2.341,6.93,.893,1.72,petrol);
  const blades=[];
  function fan(m,x,y,z,r,rotors){
    drum(m,navy,x,y,z,r*.497,r*.162,r*.467,16);
    drum(m,brass,x,y+r*.161,z,r*.081,r*1.106,r*.065,8);
    const v=y+r*1.327;
    m.rod(petrol,[x,v,z-.405*r],[x,v,z+.05*r],r*.251,r*.207);
    if(rotors){
      orbit(m,brass,x,v,z+.172*r,r,.034*r,true,20);
      orbit(m,bronze,x,v,z+.17*r,.584*r,.017*r,true,17);
      for(let j=0;j<9;j++){
        const a=tau*j/9;
        m.rod(brass,[x,v,z+.191*r],[x+r*cos(a),v+r*sin(a),z+.171*r],r*.015);
      }
    }else{
      // Thin stamped guard on the little counter stock. Only the working
      // fans need a round tube and nine separate wire spokes.
      const edge=(a,b)=>[x+r*a*cos(b),v+r*a*sin(b),z+.172*r];
      for(let j=0;j<16;j++){
        const a=j*PI/8,b=(j+1)*PI/8;
        m.tri(brass,edge(.9,a),edge(1,a),edge(1,b));
        m.tri(brass,edge(.9,a),edge(1,b),edge(.9,b));
        if(!(j%4))m.tri(brass,edge(.052,a-PI/2),edge(.052,a+PI/2),edge(1,a));
      }
    }
    m.rod(wine,[x,v,z+.178*r],[x,v,z+.247*r],r*.214,r*.217,12);
    const paddle=(b,x,y,z)=>{
      for(let j=0;j<4;j++){
        const point=(u,v)=>[x+(u*cos(j*PI/2)-v*sin(j*PI/2))*r,y+(v*cos(j*PI/2)+u*sin(j*PI/2))*r,z];
        let last=point(.128,-.081);
        for(const [u,v] of [[.484,-.21],[.733,-.188],[.877,-.082],[.894,.132],[.751,.319],[.582,.291],[.119,.04]]){
          const a=point(u,v);b.tri(0xb26d38,point(.329,.03),last,a);last=a;
        }
      }
    };
    if(rotors)rotors.push(part(p,'Rotor',x,v,z+.079*r,b=>paddle(b,0,0,0)));
    else paddle(m,x,v,z+.079*r);
  }
  for(let i=-2;i<=2;i++)fan(f,i*1.304,.902,-2.269,i===0?.616:i%2?.52:.593,blades);
  for(let i=-1;i<=1;i++){
    const x=i*1.816;
    f.block(petrol,x,2.534,-3.012,1.884,.122,.771);
    fan(f,x,2.598,-2.938,.729,blades);
  }
  finish(f);yield;
  sideCases(p,petrol,(m,x,y,z,i)=>fan(m,x,y,z,.228+.025*(i%4)),mobile?1:2);
  const stand=group(p,-1.089,.083,-.973,.29);stand.name='First flight';
  const podium=new Figure(p);drum(podium,brass,-1.089,.01,-.973,.46,.069,.446);finish(podium);
  stand.scale.setScalar(.868);penguin(stand);
  const wings=stand.children.filter(g=>g.name==='Flipper');
  const tie=part(stand,'Windsock',0,1.139,.211,m=>{
    for(let j=0;j<5;j++)m.box(j%2?cream:wine,0,-.071-.12*j,0,.078+.017*j,.122,.038);
  });
  const letters=Array.from({length:7},(_,i)=>part(p,'Receipt',0,0,0,m=>{
    m.box(cream,0,0,0,.197,.012,.308);
    for(let j=-1;j<=1;j++)m.box(plum,0,.009,.062*j,.161,.007,.022);
  }));
  // Follow the whisker tips rather than editing any of the coat meshes.
  // A few open ribbons are enough to show the breeze when seen in profile.
  const whiskers=[false,true].map(short=>{
    const tips=[];
    const group=part(p,'Breeze',0,0,0,b=>{
      for(const s of sides)for(let i=short?0:-1;i<=(short?3:1);i++){
        const v=short?[s*(.353-.028*i),-.067-.055*i,.13-.011*i]:[s*(.311-.021*i*i),-.111+.058*i,.156];
        const [x,y,z]=v;
        tips.push([x,y,z,s,i]);
        b.tri(pearl,[x,y-.0018,z],[x,y+.0018,z],[x+s*.043,y,z]);
      }
    });
    group.visible=false;
    const mesh=group.children[0],pos=mesh.geometry.attributes.position;
    pos.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;
    return (cat,t,power)=>{
      group.visible=power>.12&&!!cat&&!!cat.bobtail===short;
      if(!group.visible)return;
      followHead(p,cat,group);
      for(const [j,[x,y,z,s,i]] of tips.entries()){
        const wave=.047*sin(22*t+i*.65+s);
        pos.setXYZ(j*3+2,x+s*.132*power,y+power*(.085+wave),z-power*(.092+wave));
      }
      pos.needsUpdate=true;
    };
  });
  let power=0,setting=0,age=0,time=0;
  const whirr=cue([[0,133,.458],[.171,204,.513],[.386,303,.448]]);
  return controls(p,['I','II','III'],'Blow',i=>{
    setting=i+1;age=0;
  },(dt,q,cat,angle,state)=>{
    time+=dt;age+=dt;whirr(setting?age:Infinity);
    if(age>11.24)setting=0;
    power=damp(power,setting/3,3.1,dt);state.wind=power;
    blades.forEach((g,i)=>g.rotation.z-=dt*(.382+power*(11.98+i*.241)));
    for(const flap of whiskers)flap(cat,time,power);
    const up=ease(power,.682,.964);
    stand.position.y=.082+up*(1.69+.257*sin(time*4.47));
    stand.rotation.z=.122*up*sin(5.53*time);
    wings.forEach((g,i)=>g.rotation.z=(i?1:-1)*(.284+up*(1.201+.271*sin(time*25))));
    tie.rotation.x=-power*(1.146+.127*sin(time*18));
    for(const [i,g] of letters.entries()){
      const u=(time*.507+.31*i)%1;
      g.visible=power>.18;
      if(!g.visible)continue;
      g.position.set((i%2?1:-1)*(2.53+.19*sin(i*1.326)**2+.107*cos(i+u*7)),1.347+power*(u*1.63+.377*cos(u*4+i)),-1.45+u*4.21);
      g.rotation.set(u*8+i,u*2.75+i,u*4.31);g.scale.setScalar(window(u,0,.137,.87,1)*power);
    }
  },{wind:()=>power,clear:(x,z)=>aisle(x,z)&&hypot(x+1.089,z+.973)>.844});
}
