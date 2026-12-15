import * as T from '../vendor/three.module.min.js';
import {Figure,group,finish,drum,oval,arch,ribbon,coin,hose,checks,performer,panel,floorShade,
  ink,petrol,sea,bronze,red,wine,cream,foam,salmon,light,sides,PI,sin,cos,tau} from './scenics.js?v=42.5';
import {localMaterial} from './rooms.js?v=38';
import {band} from './thalassa.js?v=42.5';
import {mobile} from './mobile.js?v=43.6';

// The Night Shift. A working record press doubles as the DJ's console.
// Stage coordinates put the spindle of the sprung dance floor at the origin.
export const danceRoom={radius:9.88,back:15.05,front:7.42,center:-7.16};
const left=6.14,right=9.07,foot=5.66,top=-2.89,level=3.14,lip=-4.61;
const bow=x=>Math.max(0,1-(x/left)**2)**2,edge=x=>lip+1.67*bow(x),deck=x=>level+.39*bow(x);
export const lightSwitch=[0,-4.418];
const gilt=0xd79b53,plum=0x55203a,velvet=0x9c3043,teak=0x753b30,turquoise=0x58c6b4;
const {abs,hypot,min,max}=Math;
const positions=[[-3.45,-1.67,'zebra',.72],[3.71,-1.25,'crane',1.14],
  [-4.02,1.18,'goose',1.22],[4.27,1.76,'pig',.93],[-2.46,2.59,'sheep',.86],[2.39,2.61,'doe',.92],
  [-5.39,8.37,'egret',1.15],[5.39,8.37,'goose',1.16]];
export function onDancer(x,z){return positions.some(([a,b])=>hypot(x-a,z-b)<.985);}
export function balcony(x,z,exact=false){
  const t=T.MathUtils.clamp((foot-z)/(foot-top),0,1);
  return abs(x)>left?level*(exact?Math.ceil(t*21)/21:t):z<edge(x)?deck(x):0;
}
export function balustrade(x,z){
  const a=abs(x);
  if(a>8.59||z< -6.18||z>10.52)return true;
  if(z<foot+.32&&z>lip-.4&&abs(a-left)<.39)return true;
  if(a<=left&&abs(z-edge(x))<.43||a<3.18&&z>edge(x)&&z< -1.95)return true;
  return a>4.2&&a<6.14&&z< -2.27&&z>edge(x);
}

function auditorium(stage){
  const f=new Figure(stage),l=new Figure(stage);
  checks(f,0x2c454e,18.3,11.22,0,1.19,.002,.73);
  // A bowed bridge over the mixing desk, on two banks of organ pipes.
  const row=(x,y)=>[[x,deck(x)+y,-7.59],[x,deck(x)+y,edge(x)]];
  for(let i=0;i<48;i++){
    const x=18.24*(i/48-.5),u=x+.38;
    f.join(plum,[...row(x,0),...row(x,-.343).reverse()],[...row(u,0),...row(u,-.343).reverse()]);
    for(const [y,r,c] of [[-.04,.045,gilt],[-.308,.031,gilt],[-.191,.05,i%2?salmon:light]])
      (y===-.191?l:f).rod(c,[x,deck(x)+y,edge(x)],[u,deck(u)+y,edge(u)],r);
    for(const d of [1.47,1.57]){
      const at=a=>[a,deck(a)+.013,edge(a)-d];
      f.rod(bronze,at(x),at(u),.017);
    }
  }
  f.box(petrol,0,1.433,-6.14,18.24,2.866,2.998);
  for(let i=-10;i<10;i++){
    const x=.86*i+.43;
    f.box(ink,x,1.32,-4.59,.747,2.48,.066);
    for(let k=-1;k<=1;k++)drum(f,bronze,x+.19*k,.42,-4.51,.028,2.121);
  }
  // Pleated canopy, individually shaped gores and festoons, following the vault.
  const roof=(i,z,r)=>[r*cos(PI*i/40),1.52+r*sin(PI*i/40),z];
  for(let j=0;j<40;j++){
    const c=[0x482238,0x632138,0x8d3846,0x65273b][j%4];
    const a=roof(j,-7.59,9.53),b=roof(j+1,-7.59,9.53),u=roof(j,14.28,9.53),v=roof(j+1,14.28,9.53);
    f.tri(c,a,b,u);f.tri(c,b,u,v);
    if(!(j%4))f.rod(gilt,a,u,.044);
  }
  for(const z of [-6.77,-2.12,3.65,9.32,13.97]){
    arch(f,[petrol],0,1.54,z,9.17,.33,.21,42);
    arch(l,[light],0,1.54,z,9.16,.048,.241,42);
    for(let j=0;j<33;j++){
      const a=PI*j/32;
      oval(l,j%4?light:salmon,9.052*cos(a),1.52+9.052*sin(a),z,.086,.086,.086,6,4);
    }
  }
  const rail=(a,b,n)=>{
    for(let i=0;i<=n;i++){
      const [x,y,z]=a.map((u,j)=>T.MathUtils.lerp(u,b[j],i/n));
      drum(f,gilt,x,y,z,.031,1.057);
      if(!(i%3))oval(l,light,x,y+1.113,z,.068,.094,.068,7,4);
    }
    for(const [h,r,c] of [[.06,.08,gilt],[.33,.027,bronze],[.85,.032,bronze],[1.04,.069,teak]])
      f.rod(c,[a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]],r);
  };
  for(let i=0;i<32;i++){
    const r=j=>{const x=left*(j/16-1);return [x,deck(x),edge(x)];};
    rail(r(i),r(i+1),1);
  }
  for(const s of sides){
    const x=s*(right+left)*.5,w=right-left;
    const dz=(foot-top)/21;
    for(let j=0;j<21;j++){
      const y=level*(j+1)/21,z=foot-(j+.5)*dz;
      f.box(velvet,x,y-.122,z,w,.244,dz-.003);
      f.box(gilt,x,y-.018,z+dz*.49,w,.034,.026);
      for(const k of sides)f.box(teak,x+1.31*k,y+.002,z,.239,.013,dz-.01);
      f.box(plum,s*left,y/2-.006,z,.152,y,dz);
      if(j%2)l.box(light,s*(left-.082),y-.135,z,.017,.054,.224);
      // Slender brass flutes and double inlays follow the rise of the balcony.
      if(j>1){
        const a=s*(left-.081);
        f.box(teak,a,(y-.18)*.5,z,.023,y-.28,dz-.052);
        f.box(gilt,a-s*.024,(y-.18)*.5,z,.026,y-.33,.038);
        for(const h of [.107,y-.25])l.box(j%4?light:salmon,a-s*.05,h,z,.027,.061,.121);
      }
    }
    f.box(velvet,x,level-.151,(lip+top)/2,w,.302,top-lip);
    rail([s*left,0,foot],[s*left,level,top],23);
    rail([s*left,level,top],[s*left,level,lip],5);
    for(let i=0;i<4;i++){
      const z=-4+i*3.638;
      for(const x of [5.917,6.11]){
        hose(f,[i%2?sea:gilt],.067,[[s*x,0,z],[s*x,3,z],[s*x,6.33,z],[s*(x-.94),7.74,z],[s*3,8.39,z+.44],[s*1.2,9.83,1.32]],28);
      }
      for(const y of [1.23,3.11,5.1])drum(f,gilt,s*6.11,y,z,.106,.227);
    }
    // Segmented acoustic shells on either side of the decks.
    const x0=s*5.22;
    for(let j=0;j<3;j++){
      const y=.89+j*1.634,z=-3.51;
      f.box(teak,x0,y,z,1.75,1.621,1.37);
      f.box(ink,x0,y,z+.699,1.56,1.452,.082);
      for(const [u,r,c] of [[.758,.684,bronze],[.804,.631,plum],[.852,.53,ink],[.899,.243,gilt]]){
        f.rod(c,[x0,y,z+u],[x0,y,z+u+.069],r,r*.96,24);
      }
      for(let k=-4;k<=4;k++){
        const h=.126*k,r=Math.sqrt(.615**2-h*h);
        f.rod(gilt,[x0-r,y+h,z+.978],[x0+r,y+h,z+.978],.012);
      }
    }
    for(let j=0;j<7;j++){
      const x=s*(2.76+.388*j),h=5.91+.38*cos(j*1.033);
      hose(f,j%2?[red,cream]:[bronze],.126,[[x,.19,-4],[x,h,-4],[x+.253*s,h+.65,-4.36],[x+.863*s,h+1.32,-6.54]],18);
    }
    const bal=group(stage,s*8.99,0,1,-s*PI/2),u=new Figure(bal),v=new Figure(bal);
    for(let j=-2;j<=4;j++){
      const x=s*j*2.73,h=1.58+balcony(7,1+s*x);
      u.box(petrol,x,h-1,0,2.69,2.38,.158);
      arch(u,[bronze],x,h,0,1.203,.122,.22);
      arch(v,[j%2?foam:salmon],x,h,.018,1.141,.052,.221);
      for(const k of sides)drum(u,gilt,x+k*1.25,h-1.99,.046,.091,2.04);
      for(let k=-3;k<=3;k++){
        const a=k*PI/8;
        u.rod(cream,[x,h,.133],[x+1.2*sin(a),h+1.2*cos(a),.133],.016);
      }
      oval(v,light,x,h,.18,.139);
    }
    finish(u,v);
  }
  finish(f,l);
}

// A gramophone mouth is a turned bell with a curled gilt edge and a dark throat.
function horn(f,x,y,z,r){
  let last;
  for(const [k,d,c] of [[.16,-1.61,teak],[.23,-.96,gilt],[.31,-.59,bronze],[.5,-.3,gilt],[.79,-.1,bronze],
    [.974,0,gilt],[1,.06,cream],[.969,.13,gilt],[.74,.068,0xc58742],[.49,-.15,bronze],[.28,-.46,teak],[.092,-.74,ink],[0,-.79,ink]]){
    const loop=Array.from({length:32},(_,j)=>{
      const a=j*tau/32,k1=k*r*(1+.044*cos(a*8));
      return [x+k1*sin(a),y+k1*cos(a),z+d*r];
    });
    if(last)f.join(c,last,loop);last=loop;
  }
}
function press(stage){
  const f=new Figure(stage),l=new Figure(stage),discs=[],meters=[];
  const record=group(stage,0,6.68,-7.22),v=new Figure(record);
  v.rod(ink,[0,0,-.19],[0,0,.103],3.487,3.487,92);
  for(let j=0;j<24;j++){
    const a0=tau*(j+.06)/24,a1=tau*(j+.924)/24;
    const p=(a,r)=>[sin(a)*r,cos(a)*r,.11];
    const tint=[0x102639,0x173247,0x214558,0x1a3a53,0x142337,0x091623][j%6];
    v.tri(tint,p(a0,1),p(a1,1),p(a0,3.39));
    v.tri(tint,p(a1,1),p(a1,3.39),p(a0,3.39));
  }
  for(let j=0;j<21;j++)band(v,j%7?0x426476:gilt,0,0,.119,1.12+j*.111,.018,80,true);
  for(const [r,z,c] of [[1.14,.142,cream],[1.049,.186,red],[.284,.249,bronze],[.142,.381,cream]])
    v.rod(c,[0,0,.12],[0,0,z],r,r,46);
  for(let j=0;j<18;j++){
    const a=tau*j/18;
    oval(v,gilt,.861*sin(a),.861*cos(a),.204,.033,.032,.033,6,4);
  }
  finish(v);
  for(const [r,w,c] of [[3.49,.068,light],[3.61,.153,bronze],[3.79,.043,foam]])band(l,c,0,6.68,-7.19,r,w,96,true);
  for(let i=-22;i<=22;i++){
    const a=i*.104;
    oval(l,i%2?light:cream,3.929*sin(a),6.68+3.929*cos(a),-7.21,.071,.071,.071,6,4);
  }
  const tone=group(stage,3.82,8.91,-6.799),arm=new Figure(tone);
  for(const [u,z,r,c] of [[0,0,.49,ink],[0,.07,.389,gilt],[0,.18,.213,red]])arm.rod(c,[u,0,-.41],[u,0,z],r,r);
  hose(arm,[gilt],.081,[[0,0,.17],[-.28,-1.01,.17],[-1.61,-2.62,.17],[-2.15,-2.87,.17]],18);
  arm.block(cream,-2.179,-2.87,.136,.548,.327,.255);
  arm.box(red,-2.18,-2.901,.283,.439,.066,.054);finish(arm);
  f.block(petrol,0,.633,-3.62,4.848,1.27,1.49);
  f.box(bronze,0,1.276,-3.62,4.91,.084,1.53);
  for(const y of [.094,.212,1.128])f.box(gilt,0,y,-2.838,4.86,.051,.072);
  for(let i=-11;i<=11;i++)f.box(teak,i*.201,.679,-2.841,.098,.79,.104);
  // Decks, meters and the two flared horns are driven independently.
  for(const s of sides){
    const x=s*1.39;
    const deck=group(stage,x,1.326,-3.47),pl=new Figure(deck);
    drum(pl,ink,0,0,0,.624,.088,.624,42);
    for(const r of [.338,.464,.516,.578])ribbon(pl,[0x5f7579],0,.092,0,r,.008);
    coin(pl,s<0?red:sea,0,.094,0,.222,28);
    drum(pl,gilt,0,.098,0,.046,.096);
    for(let i=0;i<14;i++)oval(pl,cream,.588*sin(i*tau/14),.099,.588*cos(i*tau/14),.018,.014,.018,5,3);
    finish(pl);discs.push(deck);
    hose(f,[gilt],.028,[[x+s*.757,1.317,-3.99],[x+s*.77,1.521,-3.946],[x+s*.356,1.48,-3.32]],8);
    f.box(cream,x+s*.359,1.463,-3.311,.159,.082,.129);
    for(let i=-1;i<2;i++){
      const u=s*(.21+i*.134);
      f.box(ink,u,1.325,-3.26,.058,.021,.55);
      f.box(i?cream:red,u,1.362,-3.21-.12*i,.107,.053,.081);
    }
    for(let j=0;j<3;j++){
      const u=s*(3.24+j*1.31),y=5.1+.942*j,z=-3.08;
      hose(f,j%2?[teak]:[gilt],.137,[[s*4.83,.5,-4.18],[u,2.56,-4.21],[u,y-.55,-4.3],[u,y,-4.28],[u,y,-4.13]],17);
      horn(f,u,y,z,.753+j*.11);
    }
    for(let i=0;i<7;i++){
      const g=group(stage,s*(.953+.185*i),.298,-2.763),led=new Figure(g);
      for(let j=0;j<7;j++)led.box(j<4?turquoise:j<6?light:salmon,0,.054+j*.097,0,.128,.072,.053);
      finish(new Figure(g),led);meters.push(g);
    }
  }
  const player=group(stage,0,.44,-4.037);
  const {neck,head}=performer(player,'crane',1.17,1);
  const cans=new Figure(head);
  for(const s of sides){
    cans.rod(ink,[s*.104,0,.014],[s*.247,0,.014],.13,.138,16);
    cans.rod(gilt,[s*.237,0,.014],[s*.268,0,.014],.106,.104,16);
  }
  arch(cans,[ink],0,0,.014,.19,.034,.103,18);finish(cans);
  panel(stage,0,.684,-2.731,1.642,.78,0,(c,w,h)=>{
    c.fillStyle='#5e1928';c.fillRect(0,0,w,h);c.strokeStyle='#e6b574';c.lineWidth=7;c.strokeRect(9,9,w-18,h-18);
    c.fillStyle='#ffe0a9';c.textAlign='center';c.font='bold 56px Georgia';c.fillText('ON  AIR',w/2,h*.6);
  },348);
  finish(f,l);
  return (phase,act)=>{
    record.rotation.z=-phase*.094;
    tone.rotation.z=-.12+.092*cos(phase*.121);
    discs.forEach((g,i)=>g.rotation.y=phase*(i?1:-1)*.71);
    meters.forEach((g,i)=>g.scale.y=.296+.704*(.5+.5*sin(phase*2+i*.96))*abs(cos(i*1.26+phase*.44)));
    neck.rotation.x=.21+.43*max(0,cos(phase*2))**3;
    neck.rotation.y=.43*sin(phase*.51)+act*.27;
    head.rotation.set(.15-.21*cos(phase*2),.166*sin(phase),.19*cos(phase*.5));
  };
}
function chandelier(stage){
  const f=new Figure(stage),l=new Figure(stage);
  const pivot=group(stage,0,6.21,1.38),ball=new Figure(pivot),glow=new Figure(pivot);
  const cols=mobile?24:36,rows=mobile?14:22;
  const glass=[0xffdb96,0x497b85,0xa1d6cb,0xceb9a6,0x578785,0xf59f88,0x39566a,0xf6e8be,0x65b5ae];
  const pt=(i,j)=>{
    const r=1.085*cos(j*PI/rows);
    return [r*sin(i*tau/cols),1.085*sin(j*PI/rows),r*cos(i*tau/cols)];
  };
  for(let j=-rows/2;j<rows/2;j++)for(let i=0;i<cols;i++){
    const tint=glass[(i*73+(j+rows)**2*11+i*j)%glass.length];
    const a=pt(i,j),b=pt(i+.938,j),c=pt(i+.938,j+.936),d=pt(i,j+.936);
    const v=(i+6*j)%13===0?glow:ball;
    v.tri(tint,a,b,c);v.tri(tint,a,c,d);
  }
  finish(ball,glow);
  const mirror=pivot.children[0];
  mirror.material=localMaterial(new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:10,specular:0xffebd8}));
  // The satellite balls share the faceted shell and the mirror material.
  const satellites=sides.map(s=>{
    const g=pivot.clone(),x=3.57*s,z=1.19;
    g.scale.setScalar(.46);g.position.set(x,4.858,z);stage.add(g);
    drum(f,gilt,x,5.34,z,.021,4.72);
    for(const y of [5.342,5.48])drum(f,bronze,x,y,z,.135,.119,.091);
    return g;
  });
  drum(f,gilt,0,7.29,1.38,.083,3.693);
  for(const [r,y,c] of [[.47,7.37,petrol],[.83,7.68,velvet],[1.32,7.91,gilt],[1.76,8.21,petrol],[2.43,8.44,velvet]]){
    drum(f,c,0,y,1.38,r*.74,.29,r);
    ribbon(l,[light],0,y-.014,1.38,r*.75,.072,56);
  }
  const carousel=group(stage,0,8.58,1.38),frame=new Figure(carousel),lamps=new Figure(carousel);
  for(let i=0;i<16;i++){
    const a=i*PI/8,at=(r,h)=>[r*sin(a),h,r*cos(a)];
    frame.rod(gilt,at(.21,.19),at(3.208,-.47),.056);
    frame.rod(cream,at(3.17,-.46),at(3.17,-.97-(i%2)),.018);
    const y=-1.13-i%2;
    oval(lamps,i%2?light:foam,...at(3.17,y),.118,.258,.118,8,5);
    drum(frame,gilt,3.17*sin(a),y+.178,3.17*cos(a),.168,.111,.053);
  }
  finish(frame,lamps);
  const rays=[];
  // Cheap open cones, no shadow maps or full-screen post-processing.
  for(let j=0;j<6;j++){
    const a=tau*j/6,g=group(stage,4.41*sin(a),7.446,1.04+4.19*cos(a),a);
    const spot=new Figure(g);drum(spot,ink,0,-.201,0,.269,.39,.218);drum(spot,gilt,0,-.24,0,.294,.08);finish(spot);
    const beam=new T.Mesh(new T.ConeGeometry(.981,7.48,16,1,true).translate(0,-3.74,0),
      localMaterial(new T.MeshBasicMaterial({color:j%2?0xfca287:0x85edd9,transparent:true,opacity:.081,depthWrite:false,blending:T.AdditiveBlending})));
    g.add(beam);rays.push(g);
    f.rod(bronze,[g.position.x,7.41,g.position.z],[g.position.x,8.65,g.position.z],.038);
  }
  finish(f,l);
  return (p,act)=>{
    pivot.rotation.y=p*.301;carousel.rotation.y=-p*.097;
    pivot.rotation.x=.21*cos(p*.21);
    satellites.forEach((g,k)=>{g.rotation.y=(k?1:-1)*p*.52;g.rotation.x=.32*sin(p*.67+k);});
    rays.forEach((g,j)=>{
      g.rotation.order='YXZ';g.rotation.x=.43+.231*cos(p*.57+j*1.049);g.rotation.z=.29*sin(p*.48+j);
      g.children[1].material.opacity=.048+act*(.18+.053*cos(p+j))+.019*cos(p*2);
    });
  };
}

function floor(stage){
  const f=new Figure(stage),l=new Figure(stage);
  const colors=[[0x1a6766,0x328383,0xf8dfaa,0xe8986f,0x972642,0x64344d],
    [0x572344,0xb94e51,0xe78c69,0xf2c894,0x41867e,0x185665],
    [0x5c2947,0x8b3040,0xc54838,0xf39c4b,0xfddf8a,0xde6f45]];
  const tile=new Figure(stage),pattern=[];
  // The floor is one mesh. Each lit wedge gets a phase offset so the ripples
  // travel between the cat's paws and the musicians on the far side.
  for(let j=0;j<8;j++){
    const n=12+j*6,r=.82+j*.443;
    for(let i=0;i<n;i++){
      const polar=(a,r)=>[sin(a*tau/n)*r,.019,cos(a*tau/n)*r];
      const a=i+.033,b=i+.966,u=r+.41;
      tile.tri(cream,polar(a,r),polar(a,u),polar(b,u));
      tile.tri(cream,polar(a,r),polar(b,u),polar(b,r));
      pattern.push([j,i/n]);
    }
  }
  finish(tile);const tiles=stage.children.at(-1),tint=new T.Color();
  tiles.material=localMaterial(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  const attr=tiles.geometry.attributes.color;attr.setUsage(T.DynamicDrawUsage);
  for(const [r,w,c] of [[.72,.061,light],[4.387,.067,gilt],[4.51,.183,[cream,ink]],[4.76,.044,gilt]])
    band(f,c,0,.022,0,r,w,88);
  coin(f,wine,0,.03,0,.698,42);
  for(let k=0;k<4;k++)oval(l,cream,.315*sin((k-1.5)*.844),.042,-.315*cos((k-1.5)*.844),.068,.016,.094,9,4);
  oval(l,cream,0,.042,.144,.207,.015,.145);
  finish(f,l);
  floorShade(stage,.029,positions.map(([x,z])=>[x,z,.911,1.021,.513]));
  const [x0,z0]=lightSwitch,base=group(stage,x0,deck(x0)+.027,z0);
  const bezel=new Figure(base),sw=group(base),knob=new Figure(sw),stars=new Figure(sw);
  sw.name='House lights';
  drum(bezel,ink,0,0,0,.845,.061,.81,40);
  ribbon(bezel,[gilt,cream],0,.065,0,.714,.087,40);
  drum(knob,red,0,-.01,0,.703,.134,.629,40);
  ribbon(stars,[light],0,.13,0,.516,.032,40);
  for(let i=0;i<26;i++){
    const pt=j=>[.27*sin(.62+j*.194),.136,.27*cos(.62+j*.194)];
    stars.rod(cream,pt(i),pt(i+1),.038);
  }
  stars.rod(cream,[0,.136,.409],[0,.136,.063],.042);
  finish(bezel);finish(knob,stars);
  const sign=group(stage,0,deck(0)+.087,-5.65);
  panel(sign,0,0,0,2.07,.487,0,(c,w,h)=>{
    c.fillStyle='#3b1b31';c.fillRect(0,0,w,h);c.fillStyle='#ffe1a2';c.textAlign='center';c.font='bold 39px Georgia';c.fillText('HOUSE LIGHTS',w/2,h*.66);
  },416).rotation.x=-PI/2;
  let held=false,dark=false,act=0,last=-1;
  return (time,x,z,dt)=>{
    const hit=hypot(x-x0,z-z0)<.851;
    if(hit&&!held)dark=!dark;
    held=hit;
    act=T.MathUtils.damp(act,dark?1:0,6,dt);
    sw.position.y=.048-.101*act;
    const key=Math.floor(time*12);
    if(last!==key){
      last=key;
      let i=0;
      for(const [j,a] of pattern){
        const hue=Math.floor(2*j-12*a+key*.276*act+6)%6;
        const pulse=.39+.43*(.5+.5*cos(a*6*PI+j*.931-key*.64));
        tint.setHex(colors[act>.5?(j%2?0:2):1][(hue+6)%6]).multiplyScalar(pulse*(1+act*1.57));
        for(let k=0;k<6;k++)attr.setXYZ(i++,tint.r,tint.g,tint.b);
      }
      attr.needsUpdate=true;
    }
    return act;
  };
}

export function* danceParty(room){
  const stage=group(room,0,0,danceRoom.center);
  auditorium(stage);yield;
  const mix=floor(stage),dj=press(stage);yield;
  const lights=chandelier(stage);yield;
  const guests=[];
  for(const [i,[x,z,kind,size]] of positions.entries()){
    const base=group(stage,x,0,z,Math.atan2(-x,-z));
    const {body,head,neck}=performer(base,kind,size,i%2);
    guests.push((p,act)=>{
      const phrase=p+i*.632,leap=(i%2?1:-1)===act?.184:.076;
      body.position.y=.038+leap*max(0,sin(phrase*2));
      body.rotation.y=.273*cos(phrase*.52);
      body.rotation.z=.057*sin(phrase);
      head.rotation.set(.169*sin(2*phrase),.23*cos(phrase),.091*sin(phrase));
      if(neck)neck.rotation.x=.219+.241*sin(phrase);
    });
    if(i%2)yield;
  }
  // One draw call for the rotating flecks cast by the mirror ball.
  const scatter=group(stage,0,.061,.32),flakes=new Figure(scatter);
  for(let i=0;i<84;i++){
    const a=i*2.4,r=1.28+4.51*((i*.347)%1);
    oval(flakes,[light,foam,cream,salmon][i%4],r*sin(a),0,r*cos(a),.076,.009,.048,6,3);
  }
  finish(new Figure(scatter),flakes);
  let last=0,phase=0;
  return (time,x=Infinity,z=Infinity)=>{
    const dt=max(0,min(time-last,.085));last=time;
    const act=mix(time,x,z,dt);
    phase+=dt*tau*(1+act*.234);
    scatter.rotation.y=phase*.054;scatter.visible=act>.28;
    lights(phase,act);dj(phase,act);
    for(const dance of guests)dance(phase,act>.5?1:0);
    return act;
  };
}
