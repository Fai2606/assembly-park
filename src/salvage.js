import * as T from '../vendor/three.module.min.js';
import {bore} from './tideways.js?v=42.5';
import {localMaterial} from './rooms.js?v=38';
import {Figure,finish,drum,oval,hose,cos,sin,PI,tau,sides} from './scenics.js?v=42.5';
import {fan,rose,kelp,band} from './thalassa.js?v=42.5';

const enamel=0xd7d6bd,red=0xaf4637,sea=0x317472,rust=0x96533f,
  dark=0x1c3341,trim=0xc08c53,alloy=0x84978e,light=0xffcf80,glass=0x16384b;
const quad=(f,c,a,b,d,e)=>{f.tri(c,a,b,d);f.tri(c,a,d,e);};
const {y:Y,r:R,aspect}=bore;
const port=(a,r,z)=>[sin(a)*r,Y+cos(a)*r*aspect,z];

// The diaphragm sits at the back of a real bore. The blades recede
// into the annulus rather than sticking out past the hull as they open.
function aperture(root){
  const count=12,sub=6,xyz=new T.BufferAttribute(new Float32Array(count*sub*18*3),3);
  const geometry=new T.BufferGeometry(),tint=new T.BufferAttribute(new Float32Array(xyz.count*3),3);
  // Never pack the still-empty buffers during mobile room preparation.
  xyz.setUsage(T.DynamicDrawUsage);tint.setUsage(T.DynamicDrawUsage);
  geometry.setAttribute('position',xyz);geometry.setAttribute('color',tint);
  const material=localMaterial(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  const iris=new T.Mesh(geometry,material);
  iris.name='Salvage lock · twelve recessed blades';
  geometry.boundingSphere=new T.Sphere(new T.Vector3(0,Y,11.22),6.2);
  root.add(iris);
  const shades=[0x729a90,0x527e7c,0x314e52,0x243b43,0xbe8657].map(c=>new T.Color(c));
  let last=-1;
  return open=>{
    if(open===last)return;
    last=open;iris.visible=open<.999;
    if(!iris.visible)return;
    const space=tau/count;
    let id=0;
    function strip(a,b,c,d,k){
      for(const q of [a,b,c,a,c,d]){
        xyz.setXYZ(id,...q);
        const col=shades[k];tint.setXYZ(id++,col.r,col.g,col.b);
      }
    }
    for(let i=0;i<count;i++)for(let j=0;j<sub;j++){
      const at=(u,v)=>{
        const r=(R+.075)*(open+(1-open)*v);
        return port((i+u)*space-.46*v+.36*open,r,11.2+(1-u)*.072);
      };
      const u=j/sub,v=(j+1)/sub;
      strip(at(u,0),at(v,0),at(v,.035),at(u,.035),4);
      strip(at(u,.035),at(v,.035),at(v,.18),at(u,.18),i%2+2);
      strip(at(u,.18),at(v,.18),at(v,1),at(u,1),j===0?3:i%2);
    }
    xyz.needsUpdate=true;tint.needsUpdate=true;
    geometry.computeVertexNormals();
  };
}

export function* salvage(root){
  const f=new Figure(root),l=new Figure(root);
  const polar=(a,r,h)=>[sin(a)*r,h,cos(a)*r];
  const round=(c,y,r,h,r2=r)=>drum(f,c,0,y,0,r,h,r2,60);
  round(dark,-.92,10.32,2.87,15.93);
  round(rust,1.95,15.93,.28,16.31);
  round(alloy,2.23,16.31,.58,16.46);
  round(dark,2.81,16.46,.13,16.43);
  // A dish formed from concentric courses. Each course meets the bezel
  // on both sides. Only the torn starboard panels expose the framing.
  const levels=[[16.4,2.94,dark],[19.14,4.2,sea],[19.54,4.62,trim],[19.54,5.12,dark],
    [19.39,5.23,enamel],[19.39,6.59,red],[19.51,6.67,trim],[19.43,7.04,alloy],
    [18.84,7.25,enamel],[17.23,8.38,enamel],[16.83,8.49,sea],[16.51,8.74,trim],
    [14.71,10.29,enamel],[14.18,10.37,dark],[13.86,10.52,sea],[11.27,13.02,sea],
    [10.04,13.52,trim],[9.77,14.06,alloy]];
  const cut=7.12;
  function hull(i,j,lift=0){
    const [r,y]=levels[j],angle=Math.asin(cut/r);
    return polar(angle+(tau-2*angle)*i/54,r+lift,y);
  }
  const damaged=i=>i>=2&&i<6;
  for(let i=0;i<54;i++){
    for(let j=1;j<levels.length;j++){
      const out=levels[j][2],scar=damaged(i)&&j>6&&j<16;
      const c=scar?dark:out===enamel&&i%7===0?0xb3b8a8:out;
      const p=(n,k)=>hull(i+n,k,scar?-1.18:0);
      quad(f,c,p(0,j-1),p(1,j-1),p(1,j),p(0,j));
      if((i%3===0||damaged(i))&&j>=8&&j<=16)
        f.rod(damaged(i)?rust:alloy,hull(i,j-1,.026),hull(i,j,.026),damaged(i)?.153:.051);
    }
    const point=r=>hull(i+.5,5,r).map((v,k)=>k===1?5.91:v);
    f.rod(dark,point(-.21),point(.1),.557,.52,12);
    f.rod(trim,point(.1),point(.176),.432,.423,12);
    (i%5&& !damaged(i)?l:f).rod(i%5&&!damaged(i)?light:glass,point(.176),point(.219),.348,.322,12);
    if(i%2===0&&!damaged(i))for(const j of [9,12,15])
      oval(f,trim,...hull(i+.52,j,.061),.082);
  }
  for(const s of sides){
    const at=j=>hull(s<0?54:0,j);
    const cheek=j=>{
      const h=levels[j][1],a=Math.acos(Math.max(-1,Math.min(1,(h-Y)/5.56)));
      return [s*cut*sin(a),h,13.33-.39*(h-Y)];
    };
    for(let j=1;j<levels.length;j++){
      quad(f,j===5?red:j>13?sea:alloy,at(j-1),at(j),cheek(j),cheek(j-1));
      f.rod(dark,at(j-1),at(j),.11);
      f.rod(trim,cheek(j-1),cheek(j),.125);
    }
    // Plate over the outer cheek joints and down into the throat.
    for(let i=0;i<32;i++){
      const p=(j,r,z)=>port(s*j*PI/32,r,z);
      const edge=j=>[s*cut*sin(j*PI/32),Y+5.56*cos(j*PI/32),13.33-2.1684*cos(j*PI/32)];
      quad(f,sea,edge(i),edge(i+1),p(i+1,6.43,13.78),p(i,6.43,13.78));
    }
  }
  // Shared riveted flange, recessed seals and warm running lights.
  for(const [r,z,r2,z2,c] of [[6.43,13.78,6.49,14.03,dark],[6.49,14.03,6.31,14.22,trim],
    [6.31,14.22,5.96,14.22,enamel],[5.96,14.22,R,14.06,red],
    [R,14.06,R,13.43,sea],[R,13.43,R,13.22,trim],[R,13.22,R,11.41,dark],
    [R,11.41,R,11.31,enamel],[R,11.31,R,8.83,sea],[R,8.83,R+.32,8.46,trim]]){
    for(let i=0;i<64;i++){
      const a=i*PI/32,b=a+PI/32;
      quad(f,c,port(a,r,z),port(b,r,z),port(b,r2,z2),port(a,r2,z2));
    }
  }
  for(let i=0;i<32;i++){
    const a=i*PI/16;
    f.rod(dark,port(a,6.137,14.213),port(a,6.137,14.303),.086,.068,6);
    if(i%2)l.rod(light,port(a,5.86,12.04),port(a,5.86,13.15),.052);
  }
  for(const s of sides){
    for(let k=0;k<4;k++){
      const a=s*(.6+.56*k);
      f.rod(alloy,port(a,R,9.28),port(a,R,10.48),.147);
    }
    const corner=[s*cut,14.06,Math.sqrt(9.77**2-cut**2)];
    f.tri(sea,corner,[0,14.06,11.16],[0,14.06,0]);
    f.rod(trim,[s*5.91,2.93,8.5],[s*5.91,2.93,15.08],.14);
  }
  finish(f,l);yield;
  const m=new Figure(root),lit=new Figure(root);
  // Cockpit, curved divided lights and a bent radio mast.
  const roof=[[9.78,14,dark],[9.97,14.36,red],[9.71,14.57,trim],
    [9.41,14.72,enamel],[8.68,16.35,glass],[8.31,16.48,trim],[7.27,17.64,enamel],
    [5.56,18.57,sea],[3.2,19.16,sea],[0,19.33,sea]];
  for(let i=0;i<56;i++){
    const pt=(u,j,d=0)=>polar(u*PI/28,roof[j][0]+d,roof[j][1]);
    for(let j=1;j<roof.length;j++){
      const c=roof[j][2];
      quad(m,c===glass&&i%8===0?0x42818b:c,pt(i,j-1),pt(i+1,j-1),pt(i+1,j),pt(i,j));
      if(j===4&&i%2===0)m.rod(enamel,pt(i,3,.065),pt(i,4,.065),.129,.119,8);
      if(i%7===0&&j>4)m.rod(trim,pt(i,j-1,.036),pt(i,j,.036),.062);
    }
    if(i%2)lit.rod(0x91d5bd,pt(i+.2,3,.064),pt(i+.8,3,.064),.068);
  }
  for(const [j,r] of [2.38,1.86,1.18].entries())drum(m,[dark,trim,red][j],0,19.18+j*.32,0,r,.36,r-.155,28);
  m.rod(dark,[0,20.1,0],[.64,21.7,.61],.36,.21);
  m.rod(trim,[.64,21.7,.61],[3.74,22.46,.3],.217,.096);
  oval(m,red,3.74,22.46,.3,.49);
  for(const j of [2,3,4,5]){
    hose(m,[j%2?rust:trim],.129,[hull(j+.36,16),hull(j+.38,14,-.49),hull(j+.14,11,-.11),
      hull(j+.4,8),[11+j*1.44,4,14.41-j],[9+j*1.87,1.37,17.2-j]],15);
  }
  // Cutaway deck inside. A pilot's bench and brass consoles flank the switch.
  for(let i=0;i<28;i++){
    const a=.78+i*(tau-1.56)/28,b=.78+(i+1)*(tau-1.56)/28;
    const p=(a,r,h)=>polar(a,r,h);
    quad(m,i%2?0x263c45:0x243841,p(a,9,2.91),p(b,9,2.91),p(b,9,13.96),p(a,9,13.96));
    if(i%2===0)m.rod(alloy,p(a,8.8,2.93),p(a,8.8,13.92),.14);
    if(i%4===0)lit.rod(0x9ce6df,p(a,8.62,5.31),p(a,8.62,11.74),.091);
  }
  drum(m,dark,0,13.81,0,10.01,.22,10.02,48);
  band(lit,light,0,13.79,0,4.51,.19);
  for(const r of [3.75,6.16,6.33])band(m,trim,0,2.97,0,r,.065);
  for(const s of sides){
    // Carry the curved reveal all the way back to the cabin wall.
    m.box(dark,s*6.42,8.44,7.42,.29,11.04,2.26);
    for(let i=0;i<32;i++){
      const a=port(s*i*PI/32,R+.32,8.46),b=port(s*(i+1)*PI/32,R+.32,8.46);
      quad(m,alloy,a,b,[s*6.44,b[1],8.46],[s*6.44,a[1],8.46]);
    }
    const u=s*3.01;
    m.block(sea,u,7.37,-6.84,4.6,7.52,1.52,.25);
    m.block(trim,u,8.12,-6.12,4.09,4.91,.19);
    m.block(glass,u,8.12,-6,3.91,4.74,.16);
    for(let j=0;j<3;j++){
      const x=u+(j-1)*1.15;
      m.rod(trim,[x,9.36,-5.99],[x,9.36,-5.81],.53,.51);
      lit.rod(light,[x,9.36,-5.8],[x,9.36,-5.78],.44,.44);
      m.rod(dark,[x,9.19,-5.74],[x+.28*cos(j*5+s),9.65,-5.74],.045,.017);
      for(let k=0;k<8;k++)(k<4+j?lit:m).box(k<4+j?0x8ee9d7:alloy,x,6.38+k*.28,-5.88,.65,.11,.13);
    }
    for(let j=0;j<5;j++){
      const x=s*(.29+j*.091);
      hose(m,[j%2?trim:red],.081,[[x,4,-5.97],[x,10,-5.97],[x*1.2,11.52,-6.28],[x*4,12.6,-6.12],[s*4.23,13.82,-5.71]],10);
    }
    const x=5.53*s;
    m.block(dark,x,3.12,-3.44,2.2,.34,3.34);
    m.form(red,x,0,-3.41,[[3.26,2.01,3.22],[3.52,2.28,3.64],[4.48,2.28,3.64],[4.66,2.37,3.88]],.18);
    m.block(trim,x,4.68,-3.41,2.39,.13,3.91);
    m.block(enamel,x,4.82,-3.41,2.4,.19,3.94);
    m.block(dark,x,4.93,-3.41,2.04,.12,3.58);
    for(let i=0;i<6;i++)m.box(dark,x,3.59+.13*i,-1.574,1.28,.073,.083);
    for(let i=0;i<9;i++)drum(i%4?m:lit,[light,sea,red,trim][i%4],s*(5.04+i%3*.49),4.99,-4.64+.52*(i/3|0),.15,.13);
    m.rod(alloy,[x,4.94,-2.38],[x-.31*s,5.8,-2.61],.085);
    oval(m,red,x-.31*s,5.8,-2.61,.229);
    for(const t of sides)m.rod(trim,[x+.77*t,4.46,-1.56],[x+.77*t,3.53,-1.56],.042);
    m.rod(dark,[s*3.2,2.96,8],[s*3.2,2.96,15.31],.067);
    for(let i=0;i<17;i++){
      const x=8.27+.47*i;
      if(s>0)m.box(i%3?alloy:enamel,0,2.96,x,6.12,.08,.43);
      if(i%2===0)lit.box(light,3.21*s,3.04,x,.104,.054,.25);
    }
    for(let j=0;j<8;j++){
      const x=s*(9.54+1.39*j),z=17-.87*j+.95*sin(21*j);
      m.form(j%2?0x778b80:0x90786c,x,-.95+.45*s,z,[[0,3.9,2.7],[1.49+.43*sin(j),3.22,2.55,.13],[2.12+.33*cos(j*21),1.72,1.49,.27,.33]],.47);
      fan(m,x,-.29+s*.91,z,2.97+2.39*cos(.73*j),j%2?kelp:rose,j);
    }
  }
  for(let j=0;j<39;j++){
    const p=hull(50+1.6*sin(j*44),9,.26+.61*cos(j*8));
    const [x,y,z]=p,r=.148+.108*cos(j*7);
    drum(m,enamel,x,y-.22+.19*sin(j),z,r,.31+r,r*.64,7);
    drum(m,dark,x,y+.094+r+.19*sin(j),z,r*.46,.011,r*.46,7);
  }
  finish(m,lit);
  return aperture(root);
}
