import * as T from '../vendor/three.module.min.js';
import { register } from './shop-counter.js?v=54';
import { Figure,hose,drum,oval,finish,arch } from './scenics.js?v=54';
import { makeCast } from './menagerie.js?v=54';
import { floorShade,checks } from './midway.js?v=32.10';
import { lawn } from './land.js?v=43.6';
import { address } from './directory.js?v=54';
import { slidingDoors,shaft } from './towers.js?v=54';
import { visitGroup } from './rooms.js?v=38';
import { mobile } from './mobile.js?v=43.6';

const {abs,PI,cos,sin}=Math;
const sides=[-1,1],cream=0xffeed0,rose=0xe19280,navy=0x152b45,teal=0x226971,green=0x78b5ad,
  gold=0xe4ad53,opal=0xffe394,red=0xbb253a,wine=0x691e35,black=0x19152b;
const portalHalf=1.34,runnerHalf=.95,sill=4.91,landingEdge=1.54;
const lo=.085,upper=7.22,shaftZ=-6.83,front=5.21,back=-9.71,depth=front-back,
  middle=(front+back)/2,door=front-shaftZ,screen=-21.5,frontRow=-12.51;
function group(parent,x,y,z){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
}
function panel(root,x,y,z,w,h,width,height,draw){
  const canvas=document.createElement('canvas');
  canvas.width=width;canvas.height=height;
  const c=canvas.getContext('2d');
  draw(c);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  const plane=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false}));
  plane.position.set(x,y,z);plane.userData.visitPanel=true;plane.userData.airborne=true;
  root.add(plane);return plane;
}
function sign(root,x,y,z,w,h,name,sub='',bright=false){
  const height=Math.round(1024*h/w);
  panel(root,x,y,z,w,h,1024,height,c=>{
    c.fillStyle=bright?'#941c32':'#122a3a';c.fillRect(0,0,1024,height);
    c.strokeStyle='#ffcb66';c.lineWidth=4;c.strokeRect(6,6,1012,height-12);
    if(bright){
      c.shadowBlur=9;c.shadowColor='#ff9825';
      for(let i=0;i<41;i++)for(const k of [17,height-17]){
        c.beginPath();c.arc(32+24*i,k,5,0,PI*2);c.fillStyle='#fff5bc';c.fill();
      }
    }
    const row=(text,size,y,span,color)=>{
      c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';
      c.font='bold '+size+'px Georgia, serif';
      for(let j=0;j<text.length;j++)c.fillText(text[j],512+span*(j-(text.length-1)/2),y,span*.97);
    };
    row(name,height*(sub ? .55 : .73),height*(sub ? .43 : .55),(bright?497:883)/name.length,'#fff2c7');
    if(sub)row(sub,height*.185,height*.765,53,'#ffce6d');
    if(bright)for(const s of sides){
      for(const j of [-1,0,1]){
        c.fillStyle=j?'#f8ad5b':'#fff2c7';
        c.fillRect(512+s*278,height*.51+j*18,s*(j?117:155),6);
      }
      c.beginPath();c.arc(512+s*455,height*.51,10,0,PI*2);c.fillStyle='#ffcc67';c.fill();
    }
  });
}

// Same weave, inlay and width either side of the glass. Upstairs the
// edges flare out only after the cat has cleared the telescoping doors.
function runner(f,start,end,base=lo,aisle=false){
  const strip=(c,a,b,y)=>{
    const edge=(u,z)=>[u*(aisle?1+.51*T.MathUtils.smoothstep(end-z,0,2.1):1),base+y,z];
    const split=aisle?[start,end-2.1,end]:[start,end];
    for(let i=1;i<split.length;i++){
      const z=split[i-1],w=split[i];
      f.tri(c,edge(a,z),edge(b,z),edge(a,w));f.tri(c,edge(b,z),edge(b,w),edge(a,w));
    }
  };
  const y=aisle?.01:.026;
  strip(red,-runnerHalf,runnerHalf,y);
  for(const s of sides){
    strip(gold,s*.897,s*.925,y+.003);
    strip(gold,s*.756,s*.772,y+.003);
    if(!aisle)for(let i=Math.ceil((start+.099)/.395);i*.395<end-.098;i++){
      const x=.835*s,z=.395*i;
      for(const j of sides)f.tri(cream,[x-.046,base+y+.004,z],[x+.046,base+y+.004,z],[x,base+y+.004,z+.097*j]);
    }
  }
}

function innerEntrance(root){
  const wall=group(root,0,0,4.95);wall.rotation.y=PI;
  wall.name='Palace exit gallery';
  const f=new Figure(wall),l=new Figure(wall);
  for(const s of sides){
    // Recess the sliding handles behind the jambs. No trim crosses the opening.
    const x=s*(15.51+portalHalf)/2;
    f.box(wine,x,3.432,.154,15.51-portalHalf,6.68,.072);
    for(const [y,h,c] of [[.28,.37,navy],[.53,.085,gold],[.954,.731,teal],[1.34,.067,gold],
      [1.445,.09,navy],[5.42,.083,gold],[5.74,.525,teal],[6.04,.087,gold],[6.48,.74,wine]]){
      f.box(c,x,y,.235,15.51-portalHalf,h,.09);
    }
    for(let i=0;i<40;i++)f.box(green,s*(1.68+i*.344),.94,.294,.047,.693,.036);
    for(const a of [1.59,2.13,7.52,12.51,15.24]){
      const u=s*a;
      f.block(navy,u,3.41,.324,.47,6.67,.437);
      for(const b of [-.11,0,.11])f.box(b?gold:teal,u+b,3.48,.551,b?.032:.16,6.13,.059);
      for(const y of [.29,.67,2.68,5.47,6.41])f.block(gold,u,y,.32,.536,.091,.521);
      if(a===1.59)continue;
      for(const [r,h,c] of [[.32,1.64,navy],[.274,1.49,gold],[.23,1.41,red]]){
        f.rod(c,[u,2.87,.588],[u,2.87,.588+.07*(.33-r)*12],r,r,16);
      }
      for(let k=-1;k<=1;k++){
        const a=u+.113*k,b=3.53-.13*Math.abs(k);
        l.rod(opal,[a,2.43,.712],[a,b,.712],.045);
        for(const y of [b,2.415])f.box(gold,a,y,.712,.103,.071,.12);
      }
    }
    // Fluted velvet, gathered at the brass cord with twin tassels.
    for(let i=0;i<10;i++){
      const u=s*(1.928+i*.123),v=s*(1.978+i*.059),z=.632+.045*cos(i*PI);
      f.rod(i%2?0xc31c38:0x8d142f,[u,.17,z],[v,1.72,z],.09,.068,8);
      f.rod(i%2?0xd52c44:0x9b1831,[v,1.72,z],[u,5.42,z],.068,.107,8);
    }
    f.rod(gold,[1.88*s,1.68,.749],[2.62*s,1.82,.749],.057);
    for(const k of [0,1]){
      const u=s*(2.32+.135*k),y=1.18+.13*k;
      drum(f,gold,u,y,.782,.024,1.78-y);drum(f,gold,u,y-.232,.782,.087,.221,.043,10);
    }
    for(const a of [4.989,10.03,13.86]){
      const w=a>12?2.13:4.06,u=s*a;
      f.block(navy,u,3.444,.255,w,3.632,.201);
      f.box(gold,u,3.444,.368,w-.15,3.502,.032);
      f.box(teal,u,3.444,.395,w-.24,3.41,.024);
      const r=a>12?.642:1.31;
      for(let j=-7;j<=7;j++){
        const angle=j*.185;
        f.rod(j%2?gold:green,[u,2.25,.429],[u+r*1.284*sin(angle),2.25+2.727*cos(angle),.429],.021,.059,5);
      }
      for(const [radius,c,z] of [[.721,navy,.457],[.68,gold,.497],[.622,cream,.521]])
        f.rod(c,[u,3.52,z],[u,3.52,z+.033],r*radius,r*radius,28);
      for(let j=0;j<5;j++){
        const x=u+.39*r*sin(j*2*PI/5),y=3.52+.39*r*cos(j*2*PI/5);
        f.rod(wine,[x,y,.566],[x,y,.59],r*.149,r*.149,12);
      }
      f.rod(navy,[u,3.52,.557],[u,3.52,.59],r*.09);
      for(const k of [-1,0,1])f.box(gold,u,2.201+.123*k,.467,r*(k===1?1:1.55),.044,.041);
    }
  }
  f.box(teal,0,4.714,.144,2*portalHalf,4.144,.24);
  f.box(navy,0,2.751,.19,2.681,.239,.273);
  arch(f,[gold],0,2.77,.421,1.34,.105,.151);
  arch(f,[red,cream],0,2.77,.437,1.449,.291,.16,25);
  arch(f,[gold],0,2.77,.441,1.74,.064,.18);
  sign(wall,0,3.298,.47,2.156,.68,'EXIT');
  for(let i=0;i<17;i++){
    const a=PI*i/16;
    oval(l,opal,1.391*cos(a),2.766+1.391*sin(a),.532,.044,.044,.044,7,4);
  }
  for(const y of [4.73,5.34,6.06,6.55])f.box(gold,0,y,.309,3.63,.067,.23);
  const chase=[0,1,2].map(k=>{
    const g=group(wall,0,0,0),m=new Figure(g),b=new Figure(g);
    for(let i=-35+k;i<=35;i+=3)oval(b,opal,.423*i,5.745,.334,.061,.061,.061,7,4);
    finish(m,b);return g;
  });
  finish(f,l);
  return t=>{for(let i=0;i<3;i++)chase[i].visible=Math.floor(t*3)%3!==i;};
}

// A shallow stepped silhouette, ribbon windows and a single illuminated fascia.
// The entry stays on the old shopfront line, clear of the avenue and rear towers.
function facade(g){
  const shell=new Figure(g),trim=new Figure(g);
  shell.box(cream,0,6.1,back+.12,31.6,12.2,.24);
  for(const s of sides){
    shell.box(rose,15.69*s,6.1,middle,.22,12.2,depth);
    shell.box(cream,(15.8+portalHalf)*.5*s,3.45,5.08,15.8-portalHalf,6.9,.24);
    shell.box(rose,10.7*s,9.55,5,10.2,5.3,.36);
    shell.box(green,8.68*s,6.95,middle,14.28,.27,depth);
    const edge=shaftZ+s*1.54,end=s>0?front:back;
    shell.box(green,0,6.95,(edge+end)/2,3.09,.27,abs(edge-end));
    for(const x of [2.03,6.61,11.06,15.31]){
      trim.box(teal,s*x,3.27,5.27,.49,6.54,.33);
      trim.box(gold,s*x,3.28,5.46,.087,6.45,.04);
    }
    for(const x of [4.32,8.83,13.17]){
      trim.box(teal,x*s,2.76,5.24,3.66,4.29,.18);
      trim.box(green,x*s,2.76,5.36,3.32,3.95,.12);
      trim.box(navy,x*s,2.76,5.45,2.94,3.66,.09);
      for(const k of [-1,0,1]){
        const a=x*s+k*.87;
        trim.box(0x598493,a,2.78,5.52,.77,3.39,.07);
        trim.box(0xbde0d7,a,4.06,5.57,.79,.81,.05);
      }
    }
    for(const y of [8.25,10.72]){
      trim.box(teal,s*10.64,y,5.21,10.21,1.63,.18);
      for(let j=0;j<8;j++)trim.box(0x689aaa,s*(6.41+1.19*j),y,5.32,1.02,1.33,.12);
      trim.box(cream,s*10.64,y-.82,5.27,10.39,.14,.38);
    }
    for(const x of [3.56,4.25,4.94]){
      trim.box(cream,x*s,10.12,5.58,.36,8.52-(x-3.56)*1.6,.49);
    }
    trim.box(teal,s*10.61,5.85,5.27,10.43,1.2,.22);
    for(let i=0;i<8;i++){
      const x=s*(6.35+1.2*i);
      for(const dy of [-.49,.49])trim.tri(i%2?rose:cream,[x-.54,5.85,5.39],[x+.54,5.85,5.39],[x,5.85+dy,5.39]);
    }
  }
  shell.box(cream,0,4.81,5.09,2*portalHalf,4.33,.22);
  shell.box(rose,0,10.24,3.45,11.29,6.78,4);
  shell.box(cream,0,13.97,3.49,8.58,.72,3.8);
  shell.box(rose,0,14.68,3.65,5.74,.87,3.44);
  shell.box(teal,0,12.22,middle,31.86,.29,depth+.16);
  shell.finish();
  // Sunburst in the central bay, with an oversize film reel.
  for(let i=-5;i<=5;i++){
    const a=i*.226;
    trim.rod(gold,[0,8.86,5.51],[3.2*sin(a),8.86+4.62*cos(a),5.51],.03,.11,5);
  }
  trim.rod(teal,[0,10.11,5.55],[0,10.11,5.84],1.95,1.95,24);
  trim.rod(cream,[0,10.11,5.85],[0,10.11,5.91],1.69,1.69,24);
  for(let j=0;j<6;j++){
    const x=1.02*sin(j*PI/3),y=10.11+1.02*cos(j*PI/3);
    trim.rod(teal,[x,y,5.92],[x,y,5.99],.43,.43,12);
  }
  trim.rod(rose,[0,10.11,5.92],[0,10.11,6.01],.29,.29,10);
  trim.box(teal,0,3.34,6.22,11.88,.25,2.87);
  for(let i=-10;i<=10;i++)trim.box(i%2?red:cream,i*.55,3.61,6.22,.55,.38,2.83);
  trim.box(wine,0,4.88,7.17,11.5,2.63,.97);
  for(const y of [3.67,6.18])trim.box(gold,0,y,7.19,11.74,.14,1.08);
  sign(g,0,4.94,7.67,11.38,2.34,'PALACE','CINEMA',true);
  const poster=panel(g,4.32,1.97,5.63,2.52,2.67,384,408,c=>{
    c.fillStyle='#eab562';c.fillRect(0,0,384,408);
    c.fillStyle='#182c3c';c.fillRect(7,7,370,394);
    for(const h of [24,361])for(let i=0;i<14;i++){
      c.fillStyle='#f1b856';c.fillRect(23+25*i,h,13,17);
    }
    c.fillStyle='#fff0cf';c.font='bold 30px Georgia';c.textAlign='center';
    c.fillText('NOW  PLAYING',192,86);
    c.fillStyle='#b5293c';c.fillRect(18,110,348,193);
    c.font='italic bold 48px Georgia';c.fillStyle='#ffdd91';
    c.fillText('Gugu',192,192);c.fillText('& Micky',192,255);
    c.font='bold 21px Georgia';c.fillText('P A L A C E    •    0 8',192,342);
  });
  const second=poster.clone();second.position.x=-4.32;g.add(second);
  trim.finish().children.at(-1).userData.airborne=true;
  const floor=new Figure(g);floor.box(teal,0,lo/2,middle,31.59,lo,depth);
  floor.box(0xbfcdbf,0,.042,6.39,5.74,.11,2.42);
  runner(floor,sill,7.6);
  floor.finish().children.at(-1).userData.pavement=true;
}

// The lagoon swimmers have swept-back feet and beaks. The ushers stand
// upright on both feet, with a white shirt front, red pillbox and bow tie.
function usher(parent,x,y,z,turn,pointing=true){
  const g=group(parent,x,y,z);g.rotation.y=turn;
  const body=new Figure(g);
  body.form(black,0,0,0,[[.08,.41,.39,-.07],[.38,.67,.53],[.83,.62,.48],[1.14,.39,.36],[1.37,.47,.42,.038],[1.55,.38,.36,.04],[1.61,.16,.22,.03]],.49);
  body.form(cream,0,0,0,[[.13,.21,.12,.124],[.49,.52,.23,.19],[.8,.49,.19,.185],[1.17,.28,.11,.16]],.5);
  body.rod(gold,[0,1.32,.209],[0,1.28,.56],.097,.013,6);
  for(const s of sides){
    body.block(gold,s*.158,.059,.11,.267,.118,.46,.32);
    body.rod(cream,[s*.143,1.405,.18],[s*.151,1.405,.224],.051,.05,9);
    body.rod(black,[s*.143,1.405,.225],[s*.151,1.405,.239],.033,.033,8);
    body.rod(red,[0,1.073,.237],[s*.14,1.08,.27],.038,.088,5);
    body.rod(black,[s*.245,.946,0],[s*(s<0&&pointing ? .79 : .45),s<0&&pointing?1.18:.35,.11],.115,.041,7);
  }
  body.rod(red,[0,1.52,0],[0,1.724,0],.207,.245,12);
  body.rod(gold,[0,1.561,0],[0,1.604,0],.228,.229,12);
  body.finish();return g;
}
function pillars(f,x,z){
  f.rod(teal,[x,lo,z],[x,6.88,z],.44,.4,12);
  for(let i=0;i<10;i++){
    const u=x+.419*cos(i*PI/5),v=z+.419*sin(i*PI/5);
    f.rod(gold,[u,.76,v],[u,6,v],.036,.035,5);
  }
  for(const [y,r,h,color] of [[.085,.64,.27,navy],[.355,.58,.12,gold],[.47,.52,.31,red],[.78,.55,.07,gold],[5.76,.54,.13,gold],[5.89,.59,.47,red],[6.36,.79,.19,gold],[6.55,.87,.29,cream]])
    f.rod(color,[x,y,z],[x,y+h,z],r,r,12);
}
function playbill(plane){
  if(typeof Image==='undefined')return;
  const cover=new Image(),map=plane.material.map;
  cover.onload=()=>{
    const c=map.image.getContext('2d');
    c.drawImage(cover,0,0,map.image.width,map.image.height);map.needsUpdate=true;
  };
  map.addEventListener('dispose',()=>{cover.onload=null;});
  cover.src=new URL('../assets/gugu-micky.webp',import.meta.url).href;
}

function* foyer(root){
  root.userData.warmLamps=true;
  const floor=new Figure(root);
  floor.box(cream,0,lo+.003,middle,31.16,.006,14.47);
  checks(floor,0x92b1a8,31,14,0,middle,lo+.01,.81);
  runner(floor,shaftZ+landingEdge,sill);
  for(const s of sides){
    for(const x of [8.65,13.89])pillars(floor,x*s,.82);
    for(const y of [.41,2.78,6.14]){
      floor.box(y<1?teal:gold,0,y,-9.28,31.24,y<1?.64:.092,.26);
      floor.box(y<1?teal:gold,s*15.39,y,middle,.3,y<1?.64:.092,14.18);
    }
    for(const a of [3.1,5.3,7.5]){
      const x=s*a,z=-.76;
      drum(floor,navy,x,lo,z,.225,.059,.221,12);
      drum(floor,gold,x,lo+.054,z,.197,.127,.062,12);
      drum(floor,gold,x,.243,z,.043,.72,.041,8);
      oval(floor,gold,x,.994,z,.084);
      if(a<7)hose(floor,[wine],.052,[[x,.91,z],[x+s*1.1,.584,z],[x+s*2.2,.91,z]],12);
    }
  }
  floor.finish();
  floorShade(root,lo+.046,[[1.71,-3.43,.51,.39],...sides.flatMap(s=>[
    [s*5.43,-2.91,3.27,1.16,.47],[s*8.65,.82,1,.94],[s*13.89,.82,1,.94]
  ])]);
  yield;
  const marquee=innerEntrance(root);
  yield;
  const deskStaff=[];
  for(const s of sides){
    const booth=group(root,5.41*s,lo,-2.71);
    const f=new Figure(booth),l=new Figure(booth);
    const tint=s<0?teal:wine;
    for(const [c,w,y,h,d] of [[navy,4.69,.086,.172,.777],[gold,4.77,.179,.047,.805],
      [tint,4.72,.602,.806,.792],[gold,4.81,.99,.059,.866],[cream,4.932,1.072,.119,.968]]){
      f.block(c,0,y,0,w,h,d,.096);
    }
    for(let j=-12;j<=12;j++){
      const x=j*.181;
      f.box(gold,x,.592,.402,.019,j%2?.663:.51,.025);
      f.rod(j%2?cream:gold,[x,.591,.411],[x,.591,.437],j%2?.034:.064,.034,6);
    }
    for(const u of sides){
      const x=u*2.138;
      drum(f,gold,x,1.12,-.164,.049,2.32);
      for(const y of [1.15,1.38,2.97])drum(f,tint,x,y,-.164,.092,.156,.092,10);
      for(let j=0;j<4;j++)oval(l,opal,x,1.72+j*.31,-.164,.082);
    }
    f.block(tint,0,3.625,-.127,4.968,.94,1.26,.172);
    for(const y of [3.21,4.036])f.block(gold,0,y,-.127,5.119,.038,1.34,.121);
    for(let k=-9;k<=9;k++)oval(l,opal,k*.246,3.124,.379,.063,.068,.063,8,5);
    sign(booth,0,3.61,.519,4.51,.663,s<0?'TICKETS':'POPCORN');
    register(booth,-s*1.198,1.134,-.005);
    if(s<0){
      for(let j=0;j<3;j++){
        const x=-1.61+.394*j;
        f.rod(j===1?gold:red,[x,1.337,-.149],[x,1.337,.141],.192,.192,18);
        f.rod(cream,[x,1.337,.145],[x,1.337,.151],.149,.149,18);
        f.rod(navy,[x,1.337,.152],[x,1.337,.16],.071,.071,12);
        f.box(cream,x,1.149,.331,.241,.023,.393);
        for(let n=0;n<3;n++)f.box(red,x,1.163,.212+.105*n,.193,.007,.022);
      }
    }else{
      for(let j=0;j<4;j++){
        const x=.359+.417*j;
        drum(f,cream,x,1.132,0,.143,.356,.193,16);
        for(let k=0;k<16;k+=2){
          const v=(n,y,r)=>[x+r*sin(n*PI/8),y,r*cos(n*PI/8)];
          f.join(red,[v(k,1.14,.149),v(k+1,1.14,.149),v(k+1,1.14,.146),v(k,1.14,.146)],
            [v(k,1.486,.196),v(k+1,1.486,.196),v(k+1,1.486,.193),v(k,1.486,.193)]);
        }
        for(let i=0;i<9;i++)oval(f,i%3?cream:opal,x+.127*sin(i*2.4),1.503+i*.008,.123*cos(i*2.4),.071,.078,.068,6,4);
      }
    }
    finish(f,l);
    const step=new Figure(booth);
    drum(step,navy,0,0,-1.202,.523,.54);step.finish();
    deskStaff.push(usher(booth,0,.54,-1.202,-s*.24,false));
    yield;
    const x=11.7*s,z=-9.139,b=new Figure(root);
    b.box(teal,x,3.087,z,6.21,4.22,.3);
    b.box(gold,x,3.087,z+.18,5.94,3.61,.12);
    b.box(navy,x,3.087,z+.255,5.764,3.434,.1);
    playbill(panel(root,x,3.087,z+.321,5.51,3.1,768,432,c=>{c.fillStyle='#161529';c.fillRect(0,0,768,432);}));
    for(let j=-2;j<=2;j++){
      const a=x+j*.991;
      b.block(wine,a,.431,-6.87,.975,.522,1.22,.15);
      b.block(red,a,.716,-6.87,.971,.182,1.244,.121);
      b.block(red,a,1.134,-7.431,.976,1.127,.245,.12);
      for(const t of sides)oval(b,gold,a+.19*t,1.287,-7.302,.037);
      b.box(teal,a,6.682,-1.43,.174,.166,12.5);
    }
    b.finish();
  }
  const f=new Figure(root),l=new Figure(root);
  for(const s of sides){
    for(let k=0;k<3;k++)f.box(k%2?gold:teal,s*(2.19+k*.147),3.381,-5.764,.134,6.69,.22);
    f.box(teal,3.43*s,6.659,-.62,.341,.291,11.08);
  }
  f.box(teal,0,4.96,-5.326,4.253,3.07,.27);
  sign(root,0,3.99,-5.168,3.856,.77,'AUDITORIUM');
  // Brass fan over the lift and concentric opaline chandeliers.
  for(let i=-6;i<=6;i++){
    const a=.201*i;
    f.rod(i%2?gold:cream,[0,4.54,-5.154],[1.881*sin(a),4.54+1.928*cos(a),-5.154],.018,.07,7);
  }
  for(const [x,z,r] of [[0,.575,1.35],[-5.41,1.43,.83],[5.41,1.43,.83],[-11,-2.92,.95],[11,-2.92,.95]]){
    drum(f,teal,x,6.628,z,1.4*r,.162,1.416*r);
    drum(f,gold,x,6.574,z,1.162*r,.055,1.24*r);
    drum(f,gold,x,4.62,z,.049,2.04);
    for(const [n,y,w] of [[16,5.434,.92],[10,4.999,.577]]){
      drum(f,gold,x,y,z,r*w,.087,r*w);
      for(let j=0;j<n;j++){
        const a=2*PI*j/n,u=x+w*r*sin(a),v=z+w*r*cos(a);
        if(j%2===0)f.rod(gold,[u,y,v],[x,6.38,z],.014);
        oval(l,0xffe7a3,u,y-.169,v,.099*r,.226*r,.099*r,8,6);
        oval(f,gold,u,y-.405*r,v,.038);
      }
    }
    oval(l,0xffe4a2,x,4.57,z,.219*r,.253*r,.219*r);
  }
  finish(f,l);
  const guide=usher(root,1.71,lo,-3.43,-.61);
  return t=>{
    marquee(t);
    guide.rotation.y=-.61+.17*sin(1.8*t);
    deskStaff.forEach((a,i)=>{a.rotation.y=(i?-.24:.24)+.24*cos(1.37*t+i*PI);});
  };
}

// The upper floor uses the park's private interior layer. Its deeper stage
// never becomes a roof, street collision or backdrop to the neighbouring row.
function* auditorium(root){
  root.userData.warmLamps=true;
  const room=new Figure(root),light=new Figure(root);
  // Leave the car well clear all the way to the landing. A floor spanning
  // the shaft would pass straight through the lens as the cabin arrives.
  room.box(black,0,-.15,-(23+landingEdge)/2,24,.3,23-landingEdge);
  room.box(black,0,8.86,-10.76,24,.24,24.5);
  room.box(wine,0,4.38,-23,24,8.8,.18);
  runner(room,-19.18,-landingEdge,0,true);
  for(const s of sides){
    room.box(black,s*11.94,4.37,-12,.22,8.74,22.7);
    room.box(wine,s*6.85,4.37,-1.54,10.55,8.74,.18);

    for(let i=0;i<7;i++){
      const z=-3.24-2.974*i;
      room.box(wine,11.72*s,4.31,z,.29,8.62,2.74);
      for(const v of sides)room.box(gold,11.5*s,4.31,z+v*1.31,.091,8.62,.058);
      for(let j=-5;j<=5;j++){
        const a=j*.179;
        room.rod(gold,[11.46*s,4.22,z],[11.46*s,4.22+2.6*cos(a),z+1.53*sin(a)],.012,.047,5);
      }
      room.rod(gold,[11.35*s,3.35,z],[11.35*s,3.75,z],.133,.341,12);
      oval(light,opal,11.35*s,3.95,z,.27,.396,.27);
    }
    for(let j=0;j<4;j++){
      const z=frontRow+j*2.78,h=.078+j*.377;
      room.box(wine,6.6*s,h/2,z,10.19,h,2.779);
      room.box(navy,1.572*s,h/2,z,.158,h+.02,2.743);
      room.box(gold,1.527*s,h+.027,z,.092,.043,2.736);
      for(const a of [-1,0,1])oval(light,opal,1.486*s,h-.027,z+a*.885,.064);
      for(const x of [1.71,4.85,7.96,11.27]){
        drum(room,gold,s*x,h,z-1.324,.032,.669,.032,8);
        oval(room,gold,s*x,h+.673,z-1.324,.069);
      }
      room.rod(gold,[1.71*s,h+.672,z-1.324],[s*11.27,h+.672,z-1.324],.045);
      room.rod(red,[1.71*s,h+.391,z-1.324],[s*11.27,h+.391,z-1.324],.031);
    }
  }
  drum(room,gold,0,.022,frontRow,.876,.01,.876,36);
  drum(room,teal,0,.034,frontRow,.821,.011,.821,36);
  oval(room,cream,0,.05,frontRow+.119,.312,.009,.221);
  for(const i of [-1.5,-.5,.5,1.5])oval(room,cream,i*.233,.05,frontRow-.246+.063*i*i,.091,.009,.121);
  finish(room,light);
  yield;
  const stage=group(root,0,0,screen+15.1),hall=new Figure(stage);
  const backdrop=-15.1;
  hall.block(wine,0,.29,-14.8,18.73,.58,3.84,.12);
  for(const y of [.12,.5])hall.box(gold,0,y,-12.863,17.68,.048,.065);
  for(let i=-16;i<=16;i++)hall.rod(opal,[i*.49,.59,-13.15],[i*.49,.71,-13.15],.11,.056,8);
  hall.box(black,0,3.93,backdrop-.13,11.42,6.61,.21);
  for(const s of sides){
    hall.box(gold,s*5.488,3.93,backdrop,.044,6.25,.08);
    hall.box(gold,0,3.93+s*3.086,backdrop,11,.048,.08);
    // Full height, gathered velvet legs with a brass tie-back.
    for(let j=0;j<11;j++){
      const x=5.6+.342*j,m=6.83+j*.216,z=-14.7+.15*cos(j*PI);
      for(const [a,b,h,k] of [[x,m,.55,2.95],[m,x,2.95,8.52]])
        hall.rod(j%2?0x861732:0xc72839,[a*s,h,z],[b*s,k,z],.276,.282,8);
    }
    hall.box(gold,s*7.92,2.95,-14.23,2.76,.16,.19);
    hall.rod(gold,[s*6.77,2.97,-14.21],[s*6.61,2.18,-14.17],.051,.09);
    hall.rod(opal,[s*6.61,2.18,-14.17],[s*6.61,1.79,-14.17],.07,.158);
  }
  for(let j=-2;j<=2;j++)for(let k=0;k<16;k++){
    const v=k/16,w=(k+1)/16,x=j*3.64-1.82+3.64*v,u=x+3.64/16;
    const a=8.38-.99*sin(PI*v),b=8.38-.99*sin(PI*w);
    const z=-14.36+.1*cos(k*PI);
    hall.tri(k%2?wine:red,[x,a,z],[u,b,z],[x,8.61,z]);
    hall.tri(k%2?wine:red,[x,8.61,z],[u,b,z],[u,8.61,z]);
    hall.rod(gold,[x,a,z],[u,b,z],.059,.059,5);
  }
  // Indirect light in the radial ceiling above the proscenium.
  for(let i=0;i<24;i++){
    const a=i*PI/12,b=(i+1)*PI/12;
    const rim=angle=>[6.1*sin(angle),8.41,-8.85+6.1*cos(angle)];
    hall.tri(i%2?0x22243b:0x302338,[0,8.41,-8.85],rim(a),rim(b));
    hall.rod(0xb16a48,rim(a),rim(b),.034,.034,5);
    if(i%2===0)hall.rod(0x734744,[0,8.37,-8.85],rim(a),.026,.026,5);
  }
  for(const [r,y,color] of [[3.67,8.29,wine],[3.56,8.23,gold],[3.5,8.19,black],[2.16,8.12,wine],[2.07,8.05,gold],[1.93,7.98,black],[1.6,7.92,0xffbd71]]){
    hall.rod(color,[0,y,-8.85],[0,y+.09,-8.85],r,r,32);
  }
  hall.finish();
  yield;
  // Stepped standing terraces leave the only open place at the centre rail.
  const repertoire=[
    ['otter','rabbit','hen','pig','goose','dachshund','koala','sheep'],
    ['doe','goose','pig','zebra','rabbit','egret','otter','bear'],
    ['bear','stag','sheep','horse','crane','zebra','dairy','giraffe'],
    ['horse','dairy','giraffe','bison','stag','camel','doe','crane']
  ];
  const motions=[],animal=makeCast(motions,new Set());
  for(const [j,row] of repertoire.entries()){
    const z=frontRow+j*2.78,h=.078+j*.377;
    for(let i=0;i<row.length;i++){
      const x=(i<4?-1:1)*(2.73+2.43*(i%4)),v=z+.104*sin(i*2.69);
      const guest=animal(root,row[i],[x,h,v],1.18,PI+Math.atan2(x,v-screen));
      const box=new T.Box3().setFromObject(guest),span=box.getSize(new T.Vector3());
      const scale=Math.min(2.05/span.x,2.38/span.z,(1.93+.53*j)/span.y,1.52);
      guest.scale.multiplyScalar(scale);
      guest.position.y=h+(h-box.min.y)*scale;
      guest.position.z=v+(v-box.getCenter(new T.Vector3()).z)*scale;
      guest.userData.audience=true;
      if(i%3===2)yield;
    }
    floorShade(root,h+.01,sides.flatMap(s=>[0,1,2,3].map(k=>[s*(2.73+2.43*k),z,.76,.87,.46])));
    yield;
  }
  const plane=panel(root,0,3.93,screen,10.72,6.03,960,540,c=>{
    c.fillStyle='#211727';c.fillRect(0,0,960,540);
    c.fillStyle='#ffda89';c.textAlign='center';c.font='italic bold 88px Georgia';
    c.fillText('Gugu & Micky',480,288);
  });
  plane.name='Gugu & Micky';
  playbill(plane);
  const target=new T.Vector3(),ray=new T.Raycaster();
  ray.layers.set(3);
  const poster=plane.material.map;
  const video=document.createElement('video');
  video.playsInline=true;video.preload='auto';
  video.src=new URL(mobile?'../assets/gugu-micky-540p.mp4':'../assets/gugu-micky.mp4',import.meta.url).href;
  const movie=new T.VideoTexture(video);
  movie.colorSpace=T.SRGBColorSpace;
  let time=0,watching=false,waiting=false,done=false,closed=false;
  function pause(){
    watching=false;
    video.pause();
  }
  function visibility(){if(document.hidden)pause();}
  document.addEventListener?.('visibilitychange',visibility);
  video.onended=()=>{done=true;plane.material.map=poster;};
  video.onplaying=()=>{
    if(!watching||closed){video.pause();return;}
    plane.material.map=movie;
  };
  // iOS may require a fresh gesture for sound after a long lift ride.
  // Start silently there. A tap on the screen enables the soundtrack.
  function play(){
    if(waiting||closed||!watching)return;
    waiting=true;
    video.play().catch(()=>{
      if(closed||!watching||video.muted)return;
      video.muted=true;
      return video.play();
    }).catch(()=>{}).finally(()=>{waiting=false;});
  }
  return {
    tick(dt,inPlace){
      time+=dt;
      plane.getWorldPosition(target);
      for(const run of motions)run(time,dt,target,4);
      if(!dt||!inPlace||document.hidden){if(watching)pause();return;}
      if(!watching){watching=true;if(!done)play();}
    },
    pause,
    dispose(){
      closed=true;pause();
      document.removeEventListener?.('visibilitychange',visibility);
      video.onplaying=video.onended=null;video.removeAttribute('src');video.load();
      plane.material.map=poster;movie.dispose();
    },
    pick(camera,x,y){
      ray.setFromCamera({x,y},camera);
      if(!watching||!ray.intersectObject(plane).length)return false;
      if(done){done=false;video.currentTime=0;}
      video.muted=false;
      if(video.paused)play();
      return true;
    }
  };
}
export function palaceCinema(park,dynamic,animations){
  const x=113.06,z=119.7-shaftZ;
  const g=group(park,x,lawn,119.7);
  g.name='Palace Cinema';g.rotation.y=PI;
  address(g,8,g.name,true,31.6,depth,{front,centre:middle,side:-1.57,high:2.37,reach:2.63});
  facade(g);
  const entrance=slidingDoors(g,dynamic,lo,front-.2,true);
  const core=group(g,0,0,0);
  const car=shaft(core,dynamic,shaftZ,lo,upper,3.66,{trim:teal,seat:red});
  const lobby=group(g,0,0,0),suite=group(g,0,upper,shaftZ);
  dynamic.add(lobby);dynamic.add(suite);
  const stalls=visitGroup(lobby,'Palace foyer',foyer,0),house=visitGroup(suite,'Palace auditorium',auditorium);
  let ticket=false;
  function releaseHouse(){
    ticket=false;
    house.current?.dispose();
    house.release();
  }
  const lift={
    x,z,angle:PI,cinema:true,stop:'cinema',room:'screening',label:'Auditorium',spin:0,ride:null,
    lower:lawn+lo,upper:lawn+upper,front:door,foyer:door-3.65,landing:-4.52,frontRow,
    approach:{x,z:z-door-3,size:3.44},
    side:p=>x-p.x,depth:p=>z-p.z,point:(d,a=0)=>[x-a,z-d],
    occupied(a,d){
      return d> -2.28&&(abs(a)>.72||d>-.9)||abs(a)>1.15||d<frontRow-.28;
    },
    obstructed(a,d){
      const u=abs(a),v=d+shaftZ;
      return u<16&&v>back&&v<front&&(
        u>2.77&&u<8.04&&v> -6.38&&v< -1.75||
        v< -8.39||u<3.28&&v< -5.07&&u>.75||u>9.5&&v< -5.85||
        [3.1,5.3,7.5].some(m=>Math.hypot(u-m,v+.76)<.45)||
        [8.65,13.89].some(m=>Math.hypot(u-m,v-.82)<.88)||
        Math.hypot(a-1.71,v+3.43)<.79);
    },
    floor(px,pz,py){
      const a=abs(px-x),d=z-pz;
      if((ticket||this.ride)&&py>=this.upper-.25&&py<this.upper+4&&a<11.75&&d> -22.65&&d<1.69)return this.upper;
      if(py<this.lower+3.84&&a<15.8&&d+shaftZ>back-.12&&d+shaftZ<front+.12)return this.lower;
      return null;
    },
    inside(p){return p.y>=this.upper-.18&&this.floor(p.x,p.z,p.y)!=null;},
    roomWall(px,py,pz){return abs(x-px)>11.52||z-pz<screen||z-pz> -1.93||py>this.upper+8.26;},
    prepare(complete){ticket=true;return house.prepare(complete);},
    release(){releaseHouse();stalls.release();},
    pause(){house.current?.pause();},
    inPlace(p){return this.depth(p)<=frontRow+.55&&abs(this.side(p))<1.1;},
    tick(dt,p){house.current?.tick(dt,this.inPlace(p));},
    pick(camera,u,v){return house.current?.pick(camera,u,v);},
    // At the centre aisle the projection fills the short dimension of the
    // device. Looking around or walking away restores the ordinary cat camera.
    frame(camera){
      const distance=frontRow+2.6-screen;
      camera.fov=360/PI*Math.atan(Math.max(4.23,6.09/camera.aspect)/distance);
      camera.updateProjectionMatrix();
      camera.position.set(x,this.upper+2.27,z-frontRow-2.6);
      camera.lookAt(x,this.upper+3.72,z-screen);
    }
  };
  animations.push((time,dt,visitor,distance,passenger,cat,guest=cat)=>{
    const ride=lift.ride,d=cat?lift.depth(cat):Infinity,side=cat?abs(lift.side(cat)):Infinity;
    const ground=cat&&abs(cat.y-lift.lower)<3.4;
    const above=cat&&ticket&&cat.y>lift.upper-.42&&cat.y<lift.upper+4&&side<10&&d> -17&&d<2;
    const ready=side<1.96&&(!ride||ride.t<.47||ride.leaving);
    entrance(!!guest&&abs(guest.y-lift.lower)<3.4&&abs(lift.depth(guest)-door)<4.97&&abs(lift.side(guest))<2.88,guest?dt:0);
    car(ride?cat.y-lawn:above?upper:lo,ride,ready&&ground&&d>-.25&&d<4.44,ready&&above&&d<.25&&d>-4.44,dt);
    const near=guest&&abs(guest.y-lift.lower)<5&&abs(guest.x-x)<19&&abs(guest.z-z)<27;
    core.visible=!!(near||ride||above);
    if(near)stalls.prepare(abs(lift.depth(guest)-door)<5||lift.depth(guest)<door)?.(time);
    else stalls.release();
    if(!ride&&!above){if(ticket)releaseHouse();return;}
    lift.prepare(above);
  });
  return lift;
}
