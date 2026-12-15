import * as T from '../vendor/three.module.min.js';
import { visitGroup,localMaterial } from './rooms.js?v=38';
import { hose,oval,finish,panel,sign,floorShade } from './scenics.js?v=54';
import { Figure,makeCast } from './menagerie.js?v=54';
import { address } from './directory.js?v=54';
import { lawn } from './land.js?v=43.6';
import { audio } from './park-sound.js?v=48';

const {PI,sin,cos}=Math,{smoothstep,lerp}=T.MathUtils;
const X=122.04,Z=-100.5,front=8,opening=5.7;
const iron=0x2d3c51,ink=0x122031,grey=0x8295ac,tin=0xbacbde,porcelain=0xe3ecf6,
  white=0xf9fbff,yellow=0xffd51b,red=0xf42b36,blue=0x196cfa,slate=0x465b75;
const sides=[-1,1],primaries=[red,yellow,blue];
function group(parent,x=0,y=0,z=0){
  const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
}
function decorative(f){
  const mesh=f.finish().children.at(-1);
  mesh.userData.airborne=true;
  return mesh;
}
function disc(f,c,x,y,z,r,h,n=24){
  f.rod(c,[x,y,z],[x,y+h,z],r,r,n);
}
function band(f,c,a,b,r,w,y){
  const p=(angle,k)=>[sin(angle)*k,y,cos(angle)*k];
  f.tri(c,p(a,r),p(b,r),p(b,r+w));
  f.tri(c,p(a,r),p(b,r+w),p(a,r+w));
}
function fascia(root){
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=144;
  const c=canvas.getContext('2d');
  c.fillStyle='#182734';c.fillRect(0,0,1024,144);
  c.strokeStyle='#dae5ed';c.lineWidth=2;c.strokeRect(8,8,1008,128);
  c.translate(41,0);c.scale(.87,1);
  for(const [i,colour] of ['#fc5040','#ffce32','#2085ff'].entries()){
    c.fillStyle=colour;
    const x=52+i*41;
    c.beginPath();c.moveTo(x+12,31);c.lineTo(x+34,86);c.arc(x+12,86,22,0,PI);
    c.lineTo(x+12,31);c.fill();
  }
  c.fillStyle='#ffffff';c.textBaseline='middle';c.font='bold 74px Arial';
  c.fillText('C O L O U R   W O R K S',202,61,794);
  c.font='bold 21px Arial';c.fillStyle='#d4e3ee';c.textAlign='center';c.fillText('Nº  30     •     A U T O M A T I C    E N A M E L     •     3   C O A T S',585,110);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const face=new T.Mesh(new T.PlaneGeometry(13.16,1.85),new T.MeshBasicMaterial({map,toneMapped:false}));
  root.add(face);face.position.set(0,6.84,8.72);
}
function shell(root){
  const walls=new Figure(root);
  walls.box(grey,0,3.99,-7.82,23.94,7.98,.36);
  walls.box(iron,0,7.92,0,23.94,.42,16);
  walls.box(tin,0,8.17,0,24.14,.18,16.24);
  walls.block(iron,0,6.76,7.87,14,2.2,1.63,.12);
  walls.box(white,0,5.65,8.1,11.7,.09,.66);
  for(const s of sides){
    walls.box(grey,11.76*s,3.9,0,.4,7.8,15.9);
    walls.box(tin,8.83*s,3.9,7.66,6.26,7.8,.68);
    walls.box(iron,8.83*s,.39,7.92,6.28,.78,.32);
    walls.box(iron,5.91*s,2.89,7.96,.42,5.78,.54);
    walls.box(yellow,5.9*s,2.84,8.25,.08,5.68,.06);
    walls.box(iron,9.22*s,4.11,8,4.04,4.72,.12);
    // Mip-filter recessed vanes as one surface. Close-spaced geometry
    // strobes at oblique angles and through the rotating blades.
    const grille=panel(root,9.22*s,4.11,8.096,3.97,4.62,0,(c,w,h)=>{
      c.fillStyle='#283b48';c.fillRect(0,0,w,h);
      const pitch=h/11;
      for(let j=0;j<11;j++){
        const y=(j+.24)*pitch;
        c.fillStyle='#516772';c.fillRect(0,y,w,pitch*.47);
        c.fillStyle='#6b8188';c.fillRect(0,y,w,pitch*.15);
      }
    },256);
    grille.userData.airborne=true;
    for(const y of [.84,1,1.12,6.71,7.31])walls.box(porcelain,9.03*s,y,8.071,5.69,.068,.077);
    for(const k of [-1,1]){
      walls.box(slate,(9.22+2.11*k)*s,4.11,8.07,.15,4.91,.19);
      walls.box(white,(9.22+2.11*k)*s,4.11,8.19,.054,4.62,.054);
    }
    walls.rod(iron,[9.22*s,4.11,8.19],[9.22*s,4.11,8.31],1.62,1.58,36);
    walls.rod(tin,[9.22*s,4.11,8.32],[9.22*s,4.11,8.36],1.5,1.48,36);
    walls.rod(ink,[9.22*s,4.11,8.37],[9.22*s,4.11,8.4],1.41,1.41,36);
    for(let i=0;i<3;i++)walls.box(primaries[i],(8.02+1.2*i)*s,6.99,8.05,1.12,.25,.14);
    for(let i=0;i<5;i++)walls.box(tin,11.94*s,3.86,i*3-6,.16,7.71,.23);
    // Raised inspection islands leave a wide, unobstructed camera orbit.
    walls.box(iron,9.81*s,.34,-.3,3.9,.68,13.6);
  }
  walls.box(iron,0,.34,-7.23,15.9,.68,.96);
  walls.finish();
  fascia(root);
  // Three paint pails tipping over the roof, with solid streams running
  // down behind the sign. The handles arch clear of the coloured rims.
  for(const [i,c] of primaries.entries()){
    const x=(i-1)*4.28,y=i===1?10.7:10.09;
    const pail=group(root,x,y,5.63);
    pail.rotation.set(2.11,0,.24*(1-i),'ZXY');
    const m=new Figure(pail);
    m.rod(porcelain,[0,-1.5,0],[0,1.38,0],1.26,1.56,20);
    m.rod(c,[0,-1.2,0],[0,.99,0],1.32,1.54,20);
    disc(m,iron,0,-1.56,0,1.32,.14);disc(m,tin,0,1.34,0,1.66,.16);
    disc(m,iron,0,1.5,0,1.49,.04);disc(m,c,0,1.54,0,1.39,.025);
    for(let j=0;j<12;j++){
      const pt=k=>[1.58*cos(k*PI/12),.45,-2.16*sin(k*PI/12)];
      m.rod(iron,pt(j),pt(j+1),.065,.065,6);
    }
    m.finish();
    const drip=new Figure(root);
    drip.rod(c,[x,y-1.32,7.23],[x,8.14,7.61],.53,.33,12);
    drip.rod(iron,[x,8.14,5.06],[x,y,5.06],.42);
    drip.finish();
  }
}
function forecourt(root){
  const f=new Figure(root);
  f.box(0x556271,0,-.029,.03,23.44,.08,15.82);
  f.box(iron,0,-.024,9.55,11.55,.08,3.14);
  for(const s of sides){
    f.box(porcelain,4.15*s,.017,6.79,.1,.01,6.6);
    f.box(yellow,4.4*s,.019,6.79,.066,.01,6.6);
    for(let i=0;i<9;i++)f.box(i%2?white:ink,5.22*s,.023,4.3+.66*i,.74,.012,.66);
    for(let i=0;i<3;i++){
      const z=6.48+i*1.38;
      f.tri(white,[0,.026,z],[.59*s,.026,z+.32],[.59*s,.026,z+.43]);
      f.tri(white,[0,.026,z],[0,.026,z+.11],[.59*s,.026,z+.43]);
    }
  }
  disc(f,ink,0,.012,0,4.29,.006,56);
  for(let i=0;i<60;i++)band(f,i%5?grey:yellow,i*PI/30,(i+.82)*PI/30,3.91,.26,.024);
  decorative(f);
}
// Two full-width leaves run behind the end pylons. Their glazing uses the
// same distance fade as the shops. Only the shell is present on the map.
function entrance(root,dynamic){
  const glass=new T.MeshBasicMaterial({transparent:true,depthWrite:false});
  const leaves=[],vents=[];
  for(const s of sides){
    const vent=group(root,s*9.22,4.11,8.51),v=new Figure(vent);
    vents.push(vent);dynamic.add(vent);
    for(let i=0;i<5;i++){
      const pt=(r,a)=>[r*sin(i*PI/2.5+a),r*cos(i*PI/2.5+a),.005];
      v.tri(0x415865,pt(.22,0),pt(1.31,.11),pt(1.31,.97));
      v.tri(0x415865,pt(.22,0),pt(.22,.74),pt(1.31,.97));
    }
    v.rod(yellow,[0,0,0],[0,0,.13],.34,.22,16);decorative(v);
    const leaf=group(root,0,0,7.16),f=new Figure(leaf);
    leaf.name=s<0?'Bay door left':'Bay door right';
    dynamic.add(leaf);leaves.push(leaf);
    const pane=new T.Mesh(new T.PlaneGeometry(5.69,5.57),glass);
    pane.position.set(2.85*s,2.8,0);
    pane.userData.airborne=pane.userData.streetGlass=true;leaf.add(pane);
    for(const u of [.051,1.42,2.85,4.28,5.66]){
      f.box(iron,u*s,2.8,0,u<.1?.102:.054,5.6,.11);
      f.box(tin,u*s,2.8,.06,.023,5.53,.023);
    }
    for(const [y,h,c] of [[.23,.46,slate],[.53,.051,porcelain],[1.71,.29,iron],[1.49,.044,yellow],[1.95,.044,yellow],[4.67,.08,iron],[5.48,.24,iron]]){
      f.box(c,s*2.85,y,0,5.69,h,.123);
    }
    for(let j=0;j<16;j++){
      const x=(.184+.355*j)*s,d=.105;
      const point=(a,b)=>[x+a,1.71+b,.068];
      const c=j%4===0?yellow:porcelain;
      f.tri(c,point(-d,0),point(0,d),point(d,0));
      f.tri(c,point(-d,0),point(0,-d),point(d,0));
    }
    for(let j=0;j<3;j++)f.box(primaries[j],s*(1+j*1.85),.29,.069,1.63,.059,.036);
    decorative(f);
  }
  let gap=0;
  return (time,dt,guest,ready,processing)=>{
    const d=guest?Z-guest.z-front:Infinity;
    const aligned=ready&&guest&&Math.abs(guest.x-X)<opening+.84&&Math.abs(guest.y-lawn)<3.4;
    const open=processing||aligned&&Math.abs(d)<(gap>.2?6.32:5.48);
    // The geometric minimum also handles a fast entry, a dropped frame,
    // reversing, or reappearing directly on the sill.
    gap=T.MathUtils.clamp(gap+(open?1:-1)*(dt>0?dt*(open?2.36:1.72):1),0,1);
    if(aligned)gap=Math.max(gap,1-smoothstep(Math.abs(d),2.68,5.43));
    for(const [i,s] of sides.entries()){
      leaves[i].position.x=s*5.8*smoothstep(gap,0,1);
      vents[i].rotation.z=s*time*.57;
    }
  };
}

function meter(c,w,h){
  c.translate(w/2,h/2);c.scale(w/512,h/512);
  function circle(r,col){c.fillStyle=col;c.beginPath();c.arc(0,0,r,0,2*PI);c.fill();}
  circle(256,'#243443');circle(248,'#c1d0df');circle(242,'#1b2635');circle(231,'#f4f9ff');
  circle(182,'#8294aa');circle(180,'#e8f0fb');
  c.textAlign='center';c.textBaseline='middle';
  for(let i=0;i<=60;i++){
    const a=(i-30)*.075;
    c.save();c.rotate(a);
    c.fillStyle=i<49?'#1f3e45':'#e91926';c.fillRect(-1.5,-215,3,i%5?11:26);
    c.restore();
    if(i%5===0){c.font='bold 19px Arial';c.fillText(String(i*2),162*sin(a),-162*cos(a));}
  }
  c.fillStyle='#172434';c.font='bold 28px Arial';c.fillText('ONE DROP',0,68);
  c.font='bold 12px Arial';c.fillText('D O S I N G   O F F I C E',0,94);
  primaries.forEach((col,i)=>{c.fillStyle='#'+col.toString(16).padStart(6,'0');c.fillRect(-94+i*64,119,58,24);});
  c.fillStyle='#1547ce';c.font='bold 15px Arial';c.fillText('Model  30',0,185);
}

// Two independent departments must authorise one drop of enamel.
// The pads stand beyond the turntable and clear the approach and camera.
function permits(room){
  const presses=[];
  const pulse=(t,a,b,c,d)=>smoothstep(t,a,b)*(1-smoothstep(t,c,d));
  for(const s of sides){
    const colour=s<0?red:blue,x=s*2.54,z=-3.52;
    const center=group(room,x,0,z);
    center.name=s<0?'Request stamp':'Confirmation stamp';
    const f=new Figure(center);
    disc(f,ink,0,.04,0,.9,.17,24);
    disc(f,slate,0,.21,0,.721,.88,24);
    for(const h of [.303,.437,1.047])disc(f,porcelain,0,h,0,.735,.068,24);
    for(let j=0;j<18;j++){
      const a=j*PI/9;
      disc(f,grey,.706*sin(a),.54,.706*cos(a),.039,.43,6);
    }
    f.block(ink,0,1.194,0,1.86,.212,1.37);
    f.block(white,0,1.327,0,1.79,.087,1.24);
    f.block(colour,0,1.4,0,1.49,.069,1.03);
    disc(f,iron,0,6.02,0,.564,1.71);
    f.finish();
    const carriage=group(center),sleeve=new Figure(carriage);
    disc(sleeve,tin,0,5.693,0,.499,.583);
    disc(sleeve,colour,0,5.565,0,.571,.309);
    for(let j=0;j<5;j++)disc(sleeve,j%2?iron:porcelain,0,5.081+j*.103,0,.397,.104);
    sleeve.finish();
    const head=group(carriage),m=new Figure(head);
    head.name='Rubber stamp';
    m.block(ink,0,.077,0,1.54,.154,1.077);
    m.block(porcelain,0,.234,0,1.896,.196,1.28);
    m.block(colour,0,.501,0,1.812,.414,1.23);
    m.block(iron,0,.735,0,1.51,.114,.966);
    disc(m,colour,0,.771,0,.539,.214);
    m.rod(colour,[0,.94,0],[0,1.61,0],.383,.209,18);
    oval(m,colour,0,1.806,0,.631,.513,.567,18,9);
    disc(m,tin,0,2.263,0,.19,.179,14);
    for(const j of sides)m.box(white,j*.681,.518,.621,.276,.075,.03);
    m.finish();
    sign(head,s<0?'01':'02',0,.494,.632,.553,.364,0,'#142139','#ffffff');
    const rod=group(carriage,0,5.14,0),r=new Figure(rod);
    disc(r,grey,0,-1,0,.17,1,12);r.finish();
    const tick=group(center,0,1.079,.76),led=new Figure(tick);
    for(const [p,q] of [[[-.267,-.084,.035],[-.069,-.257,.035]],[[-.069,-.257,.035],[.263,.14,.035]]])
      led.rod(yellow,p,q,.056);
    finish(new Figure(tick),led);
    presses.push({head,rod,tick,s,carriage});
  }
  const syringe=group(room),m=new Figure(syringe);
  syringe.name='Single drop dispenser';
  m.rod(tin,[0,0,0],[0,.55,0],.079,.28,14);
  disc(m,ink,0,.47,0,.33,.16);disc(m,porcelain,0,.622,0,.368,1.51);
  for(let j=0;j<9;j++)m.box(ink,-.08,.821+j*.129,.367,j%2?.121:.247,.018,.021);
  disc(m,yellow,0,.612,0,.383,.131);
  for(const h of [1.988,2.16])disc(m,red,0,h,0,.41,.17);
  m.finish();
  const bead=new T.Mesh(new T.SphereGeometry(1,14,10),localMaterial(new T.MeshLambertMaterial()));
  bead.name='One drop';bead.visible=false;room.add(bead);
  return (t,tint)=>{
    for(const {head,rod,tick,s,carriage} of presses){
      carriage.position.y=1.39*(1-pulse(t,.39,.949,3.62,4.16));
      const a=s<0?1.21:1.82;
      const slam=k=>pulse(t,k-.294,k,k+.071,k+.354);
      const down=slam(a)+(s<0?slam(2.44):0);
      head.position.y=2.66-1.224*down;
      rod.scale.y=5.14-(head.position.y+2.394);
      tick.visible=t>=a&&t<4.21;
    }
    syringe.position.y=5.15-1.04*pulse(t,2.38,2.89,3.47,3.98);
    bead.visible=t>2.83&&t<3.467;
    if(bead.visible){
      const u=smoothstep(t,2.83,3.14),fall=Math.max(0,(t-3.14)/.327);
      bead.material.color.copy(tint);
      bead.scale.set(.177*u,.259*u*(1+.39*fall),.177*u);
      bead.position.y=syringe.position.y-.18*u-1.92*fall*fall;
    }
  };
}

function* workshop(room){
  room.userData.warmLamps=true;
  const motions=[],animal=makeCast(motions,new Set()),cans=[];
  const f=new Figure(room),l=new Figure(room);
  const wheel=group(room,0,3.75,-7.22);
  const face=panel(wheel,0,0,.285,4.98,4.98,0,meter,768);
  face.material.transparent=true;face.material.alphaTest=.5;
  f.rod(ink,[0,3.75,-7.62],[0,3.75,-7.01],2.86,2.77,56);
  f.rod(tin,[0,3.75,-7.01],[0,3.75,-6.98],2.64,2.58,56);
  const needle=group(wheel,0,0,.334),n=new Figure(needle);
  n.rod(red,[0,-.49,0],[0,2.02,0],.064,.017,7);
  n.rod(iron,[0,0,0],[0,0,.09],.21,.16,16);finish(n);
  for(let i=0;i<28;i++){
    const a=i*PI/14;
    oval(f,porcelain,2.71*sin(a),3.75+2.71*cos(a),-6.977,.043,.043,.04,6,4);
  }
  for(const s of sides){
    for(let j=0;j<13;j++){
      const z=-6.3+j;
      for(let i=0;i<4;i++)f.box((i+j)%2?0x45576a:0x526477,(4.76+i*.86)*s,.014,z,.853,.004,.986);
    }
    for(let i=0;i<3;i++){
      const x=(3.99+i*2.34)*s,y=3.62+.31*i,z=-5.78;
      const c=primaries[s===1?2-i:i];
      disc(f,ink,x,.05,z,1.013,.38,24);
      disc(f,white,x,.43,z,.831,y-.43,24);
      disc(f,c,x,1.02,z,.836,y-1.52,24);
      oval(f,c,x,y,z,.833,.61,.833,20,6,0);
      for(const h of [.52,.91,y-.49,y-.18,y+.01])disc(f,iron,x,h,z,.86,.06,20);
      disc(f,yellow,x,y+.58,z,.31,.14);
      f.box(iron,x,2.16,z+.84,.49,1.79,.07);
      f.box(slate,x,2.16,z+.882,.38,1.65,.018);
      for(let j=0;j<14;j++)f.box(j%4?tin:white,x,1.46+j*.107,z+.904,j%4?.133:.284,.023,.022);
      for(const k of sides)disc(f,tin,x+.341*k,1.15,z+.77,.033,2.01,7);
      // Every colour follows its own pipe to the suspended mixer.
      const h=6.23+i*.508;
      hose(f,[c,c,c,c,c,white],.131,[[x,y+.61,z],[x,h-.7,z],[x,h,z+.84],[x,h,-1.08],[x-.64*s,h,-.22],[2*s,h,0],[.48*s,h,0]],32);
      for(const u of [-4.38,-1.36])f.rod(tin,[x,h,u],[x,h,u+.14],.187,.187,10);
      disc(f,tin,x,y+.92,z,.194,.14,12);
      const t=x+.639*s;
      hose(f,[tin],.053,[[t,.47,z+.69],[t,2.03,z+.69],[t,2.13,z+1.13]],10);
      for(let j=0;j<12;j++){
        const pt=j=>[t+.256*sin(j*PI/6),2.13+.256*cos(j*PI/6),z+1.142];
        f.rod(red,pt(j),pt(j+1),.036,.036,6);
        if(j%3===0)f.rod(yellow,[t,2.13,z+1.14],pt(j),.022);
      }
    }
    yield;
  }
  finish(f,l);yield;
  for(const s of sides){
    const m=new Figure(room),lit=new Figure(room),x=9.73*s;
    m.box(slate,x,.704,-.13,3.93,.08,13.38);
    m.box(yellow,7.85*s,.748,-.3,.09,.032,13.56);
    for(let j=0;j<9;j++){
      const z=-5.53+j*1.42;
      m.box(iron,11.48*s,3.91,z,.14,7.56,1.411);
      m.box(0x879bb0,11.38*s,3.9,z,.085,7.28,1.343);
      for(const y of [1.02,5.68,6.05,6.33])m.box(tin,11.32*s,y,z,.04,.061,1.42);
      lit.box(white,11.28*s,5.93,z,.04,.095,1.42);
    }
    // Colour samples roll through a pair of monochrome inspectors' booths.
    for(const z of [-3.56,5.85]){
      m.block(tin,10.76*s,3.31,z,1.24,4.82,.81,.16);
      m.block(ink,10.76*s,4.21,z,1.09,1.46,.88,.07);
      for(let j=0;j<4;j++)m.box(j%2?red:white,10.76*s,5.05+.12*j,z,1.26,.1,.83);
    }
    for(const [y,c,w] of [[3.49,ink,1.19],[3.37,tin,1.24],[3.25,slate,1.18]]){
      m.box(c,10.78*s,y,1.14,w,.113,9.63);
    }
    for(let j=0;j<37;j++)m.rod(grey,[10.19*s,3.55,-3.41+j*.25],[11.22*s,3.55,-3.41+j*.25],.078,.078,7);
    for(let j=0;j<8;j++){
      const can=group(room,10.77*s,3.63,0),p=new Figure(can);
      disc(p,porcelain,0,0,0,.34,.74,12);
      disc(p,primaries[(j+(s>0?1:0))%3],0,.102,0,.342,.483,12);
      for(const y of [0,.701])disc(p,iron,0,y,0,.368,.066,12);
      p.rod(tin,[-.353,.49,0],[-.21,.95,0],.014);
      p.rod(tin,[.353,.49,0],[.21,.95,0],.014);
      p.rod(ink,[-.21,.95,0],[.21,.95,0],.028);
      finish(p);cans.push({can,j,s});
    }
    // Each zebra operates three banks of colour keys.
    const z=1.32;
    m.block(iron,8.23*s,1.14,z,1.13,.88,4.35,.096);
    for(let i=0;i<23;i++)m.box(slate,7.65*s,1.15,z-1.98+i*.18,.072,.74,.107);
    m.block(white,8.21*s,1.638,z,1.24,.164,4.45,.079);
    m.block(red,8.21*s,1.765,z,1.15,.107,4.34,.045);
    m.rod(yellow,[7.54*s,.81,z-2.08],[7.54*s,.81,z+2.08],.046);
    for(let j=0;j<12;j++){
      const v=z-1.69+.307*j;
      m.box(white,8.35*s,1.84,v,.73,.081,.272);
      m.box(primaries[Math.floor(j/4)],8*s,1.862,v,.212,.099,.241);
      m.box(primaries[Math.floor(j/4)],7.597*s,1.41,v,.047,.086,.228);
      if(j%3!==2)m.box(ink,8.5*s,1.907,v+.149,.336,.089,.151);
    }
    for(const t of [-1,1]){
      const a=8.2*s,b=z+t*2.47;
      disc(m,iron,a,.664,b,.116,2.17);
      disc(m,tin,a,2.71,b,.219,.121);
      oval(lit,white,a,2.904,b,.157,.18,.157,10,5);
      m.rod(tin,[a,.99,b],[a,1.03,b+t*1.51],.05);
    }
    sign(room,s<0?'01    /    REQUEST':'02    /    CONFIRM',8.26*s,4.86,1.21,3.64,.66,-s*PI/2,'#1c2b40','#f6faff');
    for(const k of sides)disc(m,tin,8.26*s,5.16,1.21+k*1.42,.021,2.61,6);
    finish(m,lit);
    yield;
    animal(room,'zebra',[x,.755,1.23],1.28,-s*1.24);
    floorShade(room,.754,[[x,1.27,1.26,1.51,.56]]);
    yield;
  }
  const canopy=new Figure(room),bulbs=new Figure(room);
  disc(canopy,iron,0,5.84,0,1.052,1.91);
  disc(canopy,tin,0,5.72,0,2.36,.41,48);
  disc(canopy,slate,0,5.59,0,2.33,.2,48);
  for(let i=0;i<64;i++){
    const a=i*PI/32,b=(i+1)*PI/32;
    band(bulbs,white,a,b,1.91,.138,5.57);
    band(canopy,i%4<2?red:white,a,b,.38,1.45,5.56);
    const pt=(u,r,y)=>[r*sin(u),y,r*cos(u)];
    canopy.tri(i%4<2?tin:iron,pt(a,2.36,6.1),pt(b,2.36,6.1),pt(b,1,6.83));
    canopy.tri(i%4<2?tin:iron,pt(a,2.36,6.1),pt(a,1,6.83),pt(b,1,6.83));
    if(i%2===0)oval(bulbs,white,...pt(a,2.38,5.98),.064,.06,.064,7,4);
  }
  for(const s of sides)for(let j=-3;j<=3;j++){
    const u=j*2.21;
    canopy.box(iron,s*8,7.58,u,7.4,.149,.39);
    bulbs.box(white,s*8,7.48,u,6.94,.047,.237);
  }
  for(let i=0;i<12;i++){
    const a=i*PI/6,x=sin(a)*1.48,z=cos(a)*1.48;
    canopy.rod(primaries[i%3],[x,5.65,z],[x,5.12,z],.218,.115,10);
    disc(canopy,tin,x,5.19,z,.163,.071,10);
    disc(canopy,ink,x,5.08,z,.124,.1,10);
  }
  finish(canopy,bulbs);
  yield;
  const stamp=permits(room);
  const table=group(room),deck=new Figure(table);
  table.name='Enamel turntable';
  disc(deck,grey,0,.018,0,3.79,.009,52);
  disc(deck,iron,0,.027,0,3.47,.003,48);
  for(let j=0;j<48;j++)band(deck,j%2?ink:white,j*PI/24,(j+1)*PI/24,3.52,.22,.034);
  for(const s of sides){
    deck.box(grey,s*1.58,.032,0,.069,.004,5.7);
    for(let i=0;i<19;i++)deck.box(0x405461,s*.77,.032,-2.65+i*.294,.75,.004,.21);
  }
  decorative(deck);
  const light=localMaterial(new T.MeshBasicMaterial({color:white}));
  const marker=new T.Mesh(new T.RingGeometry(3.8,3.88,56),light);
  marker.rotation.x=-PI/2;marker.position.y=.03;room.add(marker);
  const dial=new T.Mesh(new T.CircleGeometry(.31,18),light);
  dial.position.set(0,3.75,-6.75);room.add(dial);
  const mist=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
    localMaterial(new T.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:.58})),108);
  mist.frustumCulled=false;mist.visible=false;room.add(mist);
  const drop=new T.Object3D();
  marker.userData.airborne=dial.userData.airborne=mist.userData.airborne=true;
  function spray(t){
    const amount=smoothstep(t,3.39,3.67)*(1-smoothstep(t,3.76,4.18));
    mist.visible=amount>0;
    if(!mist.visible)return;
    for(let j=0;j<mist.count;j++){
      const a=j*PI/6,fall=(t*1.77+j*.618)%1;
      const b=a+fall*.38,r=1.48+sin(j*2.4+fall*6)*fall*.98;
      drop.position.set(r*sin(b),5.08-4.72*fall,r*cos(b));
      drop.scale.setScalar((.056+.49*fall)*amount);
      drop.updateMatrix();mist.setMatrixAt(j,drop.matrix);
    }
    mist.instanceMatrix.needsUpdate=true;
  }
  return {table,light,mist,spray,animate(time,dt,visitor,t){
    const approvals=[1.21,1.82,2.44].reduce((sum,k)=>sum+smoothstep(t,k,k+.182),0);
    needle.rotation.z=1.62+.069*sin(time*2)-1.16*approvals*(1-smoothstep(t,3.67,4.94));
    stamp(t,light.color);
    for(const {can,j,s} of cans)can.position.z=1.15+s*((time*.78+j*1.17)%9.36-4.68);
    for(const move of motions)move(time,dt,visitor);
  }};
}

function clunk(hz){
  if(audio?.state!=='running')return;
  const t=audio.currentTime,n=audio.createOscillator(),g=audio.createGain();
  n.type='triangle';n.frequency.setValueAtTime(hz,t);n.frequency.exponentialRampToValueAtTime(hz*.33,t+.084);
  g.gain.setValueAtTime(.079,t);g.gain.exponentialRampToValueAtTime(.0001,t+.153);
  n.connect(g).connect(audio.destination);n.start(t);n.stop(t+.165);
}

// A short two-note release bell uses the park's already unlocked audio device.
function bell(){
  if(audio?.state!=='running')return;
  for(const [i,hz] of [659,988].entries()){
    const t=audio.currentTime+.125*i,n=audio.createOscillator(),g=audio.createGain();
    n.frequency.value=hz;g.gain.setValueAtTime(.038,t);g.gain.exponentialRampToValueAtTime(.0001,t+.49);
    n.connect(g).connect(audio.destination);n.start(t);n.stop(t+.5);
  }
}
export function colourWorks(park,dynamic){
  const root=group(park,X,lawn,Z);
  root.name='Colour Works';root.rotation.y=PI;
  address(root,30,root.name,true,23.94,16,{side:-6.34,high:2.76,reach:1.03});
  root.userData.address.driveIn=true;
  shell(root);forecourt(root);
  const doors=entrance(root,dynamic),rack=group(root);
  dynamic.add(rack);
  const bay=visitGroup(rack,'Colour laboratory',workshop,0);
  root.userData.windowReady=()=>!!bay.current;
  const start=new T.Vector3();
  let elapsed=0,active=false,armed=true,angle=0,align=0,exit=0,viewYaw=0;
  function stop(){
    active=false;
    if(!bay.current)return;
    const {mist,table,light}=bay.current;
    mist.visible=false;table.rotation.y=0;light.color.setHex(white);
  }
  return {
    approach:{x:X,z:Z,size:15},
    indoorLight(p){
      if(Math.abs(p.x-X)>11.8||Math.abs(p.y-lawn)>5.4||p.z>Z+7.7)return 0;
      return smoothstep(p.z-Z,-8.6,-5.18);
    },
    update(time,dt,visitor,guest,mode){
      const d=Math.hypot(Math.max(0,Math.abs(visitor.x-X)-11.9),Math.max(0,Math.abs(visitor.z-Z)-front),visitor.y-lawn-1);
      if(active||mode!=='toy'&&d<26)bay.prepare(active||d<9);
      else if(mode==='toy'||d>32)bay.release();
      doors(time,dt,guest,!!bay.current,active);
      rack.visible=!!bay.current&&d<27;
      if(rack.visible)bay.current.animate(time,dt,visitor,active?elapsed:0);
    },
    get active(){return active;},
    get viewYaw(){return viewYaw;},
    // The long portrait boom otherwise ends behind the sliding glass on
    // arrival and inside the dial on departure. Account for reversing too.
    cameraReach(p,az){
      if(Math.abs(p.x-X)>opening||Math.abs(p.y-lawn)>3.4)return Infinity;
      const z=p.z-Z;
      if(z< -front||z>front)return Infinity;
      if(az>0&&z> -1.9)return lerp(8.7,6.49,smoothstep(z,-1.9,-.13))/az;
      if(az<0&&z<5.8)return (6.32-z)/-az;
      return Infinity;
    },
    get framing(){return active?smoothstep(elapsed,.13,.84)*(1-smoothstep(elapsed,3.78,4.99)):0;},
    reset(){stop();armed=true;},
    // Test a real crossing by the player car, never proximity, a camera,
    // an arriving model, a walking guest or a parked vehicle.
    enter(p,previousZ,yaw,rover){
      if(p.z<Z-front-1.7)armed=true;
      const trigger=Z-front+1.56;
      if(!armed||previousZ>=trigger||p.z<trigger||Math.abs(p.x-X)>opening)return;
      armed=false;active=true;elapsed=0;start.copy(p);angle=viewYaw=yaw;
      // Backing into the booth needs only alignment, no extra half turn.
      align=Math.round(yaw/PI)*PI;
      exit=cos(align)<0?align+PI:align;
      const {light,mist}=bay.prepare(true);
      light.color.copy(rover.nextColour);mist.material.color.copy(light.color);
    },
    advance(dt,p,rover){
      const {table,spray}=bay.current;
      const prev=elapsed;
      elapsed+=dt;
      const turn=smoothstep(elapsed,3.53,5.12),centre=smoothstep(elapsed,-.24,.93);
      // Start with forward motion, easing to rest on the turntable.
      const k=(centre-smoothstep(0,-.24,.93))/(1-smoothstep(0,-.24,.93));
      p.x=lerp(start.x,X,k);p.z=lerp(start.z,Z,k);
      const axis=lerp(angle,align,smoothstep(elapsed,0,.84));
      table.rotation.y=(align-exit)*turn;
      const inspection=cos(align)<0?align:align-PI;
      viewYaw=lerp(lerp(angle,inspection,smoothstep(elapsed,0,1.02)),exit,smoothstep(elapsed,3.92,5.49));
      spray(elapsed);
      if(prev<1.21&&elapsed>=1.21)clunk(231);
      if(prev<1.82&&elapsed>=1.82)clunk(275);
      if(prev<2.44&&elapsed>=2.44)clunk(231);
      if(prev<3.46&&elapsed>=3.46)rover.respray();
      if(prev<4.42&&elapsed>=4.42)bell();
      if(elapsed>=5.68)stop();
      return lerp(axis,exit,turn);
    }
  };
}
