import * as T from '../vendor/three.module.min.js';
import {Figure,group,finish,drum,oval,hose,arch,panel,coin,cos,sin,PI,tau,sides} from './scenics.js?v=38';
import {localMaterial} from './rooms.js?v=38';
import {mobile} from './mobile.js?v=31';
import {band} from './thalassa.js?v=38';
const brass=0xcf9249,light=0xffde92,white=0xffedba,ox=0x804033,bronze=0x966034,teal=0x255557,
 iron=0x273034,black=0x151f2b,ink=0x102538,wood=0x995137,gilt=0xf3c67a,red=0x962e28;
const V=(x,y,z)=>new T.Vector3(x,y,z);
const clamp=T.MathUtils.clamp;
const path=[V(0,0,18),V(0,0,14.9),V(.28,0,12.88)];
for(let i=1;i<=70;i++){
  const a=i*PI/10,r=10.83+1.31*sin(a*2+.4)+1.18*cos(a*.53);
  path.push(V(r*sin(a),.5*i,r*cos(a)));
}
path.push(V(-2.46,35,-11.74),V(-5.06,35,-12.58),V(-5.32,35,-15.52));
export const stair=new T.CatmullRomCurve3(path);
stair.arcLengthDivisions=1800;
export const run=stair.getLength(),top=stair.getPointAt(1);
export function stepAt(d){
  const t=clamp(d/run,0,1),p=stair.getPointAt(t),v=stair.getTangentAt(t);
  return {p,v,yaw:Math.atan2(v.x,-v.z)};
}
// The outer pipe returns along the walls. Leave a clear view between
// the bridge and the dial at the very top by turning aside at once.
const drain=[top.clone(),V(-7.32,35,-15.52),V(-12.8,34.71,-16.1),V(-17.69,33.07,-12.13)];
for(let i=0;i<=33;i++){
  const a=-1.96+i*.38,r=19.36+.27*cos(3*a);
  drain.push(V(r*sin(a),32.2-i*.91,r*cos(a)));
}
drain.push(V(-18.38,1.64,4.26),V(-14.08,.91,14.1),V(-6,0,18),V(0,0,18));
export const returnWay=new T.CatmullRomCurve3(drain);
returnWay.arcLengthDivisions=1200;
function metallurgy(){
  const m=localMaterial(new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,specular:0xb28755,shininess:28}));
  m.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 localBrass;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalBrass=position;');
    s.fragmentShader='varying vec3 localBrass;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 p=localBrass;
      float grain=fract(sin(dot(floor(p*28.),vec3(17.1,22.7,3.41)))*4567.92);
      float streak=sin(p.y*90.+sin(p.z*7.)+sin(p.x*18.));
      float patina=sin(2.2*p.x+sin(p.y*2.))*cos(p.y*4.+p.z);
      diffuseColor.rgb*=0.93+.09*grain+.039*streak+.096*patina;
    `);
  };return m;
}
function cast(f,l,metal){
  if(f.xyz.length)f.finish().children.at(-1).material=metal;
  if(l?.xyz.length)finish(new Figure(l.parent),l);
}
function casting(n,hollow,metal){
  const q=new T.Group(),f=new Figure(q),l=new Figure(q),pitch=tau/n,hub=hollow?.79:.74;
  function segment(c,a,w,k,ri,ro,h,z=0){
    const pt=(u,r,v)=>[sin(u)*r,cos(u)*r,v];
    const e=v=>[pt(a-w,ri,v),pt(a-k,ro,v),pt(a+k,ro,v),pt(a+w,ri,v)];
    const left=e(z-h),right=e(z+h);
    f.join(c,left,right);
    for(const row of [left,right]){f.tri(c,row[0],row[1],row[2]);f.tri(c,row[0],row[2],row[3]);}
  }
  for(let j=0;j<n;j++){
    const a=pitch*j;
    segment(brass,a,.272*pitch,.191*pitch,.932,1.048,.06);
    segment(bronze,a,pitch*.5,pitch*.5,hub,.948,.044);
    if(j%2===0)f.rod(gilt,[.862*sin(a),.862*cos(a),-.058],[.862*sin(a),.862*cos(a),.058],.021,.021,6);
  }
  for(const z of [-.046,.046]){
    band(f,gilt,0,0,z,hub,.026,n*2,true);band(f,iron,0,0,z,.89,.016,n*2,true);band(f,gilt,0,0,z,.918,.021,n*2,true);
    if(hollow)band(l,light,0,0,z,.803,.014,64,true);
  }
  if(!hollow){
    for(let k=0;k<8;k++){
      const a=k*PI/4;
      segment(brass,a,.117,.064,.142,.75,.04);
      for(const z of [-.043,.043])segment(bronze,a,.052,.028,.2,.681,.006,z);
      const u=.652*sin(a),v=.652*cos(a);
      f.rod(gilt,[u,v,-.055],[u,v,.055],.03,.03,7);
    }
    for(const [r,d,c] of [[.222,.074,bronze],[.184,.113,brass],[.129,.13,iron],[.087,.18,gilt]])
      f.rod(c,[0,0,-d],[0,0,d],r,r,24);
  }
  cast(f,l,metal);return q;
}
function works(p,metal,spins){
  const castings=new Map();
  return (x,y,z,r,bearing=0,rate=.12,flat=false,bore=false)=>{
    const n=bore?36:r>=6?52:r>3?36:22,key=n+':'+bore;
    if(!castings.has(key))castings.set(key,casting(n,bore,metal));
    const g=group(p,x,y,z,bearing),k=castings.get(key).clone();
    if(flat)g.rotation.x=PI/2;
    k.scale.setScalar(r);g.add(k);spins.push(t=>{k.rotation.z=t*rate;});return g;
  };
}
function stairway(parent,metal,wheel){
  const f=new Figure(parent),l=new Figure(parent),n=Math.ceil(run/.57);
  let last;
  for(let j=0;j<=n-3;j++){
    const {p,v}=stepAt(j*run/n),u=V(-v.z,0,v.x).normalize();
    const at=(s,h=0)=>[p.x+u.x*s,p.y+h,p.z+u.z*s];
    if(last){
      for(const s of sides){
        const h=s*1.32;
        if(j<4)continue;
        for(const [y,r,c] of [[-.22,.119,iron],[.45,.032,bronze],[1.045,.058,brass]])f.rod(c,last(h,y),at(h,y),r,r,5);
        if(j%3===0){
          f.rod(teal,at(h,-.23),at(h,1.07),.069,.052,6);
          f.rod(brass,at(h,.84),at(h,1.06),.09);
          if(j%9===0)oval(l,light,...at(h,1.14),.088,.109,.088,6,4);
        }
      }
      const a=last(-1.36),b=last(1.36),c=at(1.36),d=at(-1.36);a[1]=b[1]=p.y;
      const col=j%2?0xb1754a:0x955b3b;
      f.tri(col,a,b,c);f.tri(col,a,c,d);
      const e=last(-1.36,-.119),k=last(1.36,-.119);
      f.tri(iron,a,b,k);f.tri(iron,a,e,k);
      f.tri(iron,e,k,at(1.36,-.119));f.tri(iron,e,at(-1.36,-.119),at(1.36,-.119));
      f.rod(brass,a,b,.025,.025,5);
    }
    if(j%23===17){
      const a=Math.atan2(p.x,p.z),r=Math.hypot(p.x,p.z);
      const bracket=(d,h)=>[sin(a)*d,p.y+h,cos(a)*d];
      f.rod(iron,bracket(r-1.34,-.46),bracket(r+1.34,-.46),.17);
      f.rod(bronze,bracket(r-1.21,-.5),bracket(r+1.34,-2.7),.1);
      f.rod(teal,bracket(r+1.34,-2.7),bracket(r+1.34,-.44),.16);
    }
    if(j>8&&j<n-19&&(j%62===26||j%62===48)){
      const hoop=wheel(p.x,p.y+1.78,p.z,3.19,Math.atan2(v.x,v.z),j%3?.28:-.26,false,true);
      const b=new Figure(hoop);
      for(const s of sides){
        b.box(teal,3.48*s,.46,0,.64,6.98,.72);
        b.box(gilt,3.48*s,2.77,0,.71,.16,.76);
        b.box(iron,3.48*s,3.93,0,1.12,.59,1.01);
      }
      b.box(iron,0,3.89,0,7.65,.46,.6);b.box(brass,0,3.78,.36,7.72,.086,.11);cast(b,null,metal);
    }
    last=at;
  }
  // Mitre the two paths at a single observation landing. The two short
  // ends meet the exact final stair and the first clear tube cross section.
  const tube=returnWay.getPointAt(2/400),v=returnWay.getTangentAt(2/400);
  const u=V(-v.z,0,v.x).normalize();
  const lip=s=>tube.clone().addScaledVector(u,s).toArray();
  const outline=[last(1.36),[-3.94,35,-15.42],[-4.096,35,-16.203],[-4.564,35,-16.74],
    [-5.35,35,-16.927],lip(1.44),lip(-1.44),last(-1.36)];
  const lift=([x,y,z],h)=>[x,y+h,z];
  for(let j=0;j<8;j++){
    const a=outline[j],b=outline[(j+1)%8];
    f.tri(teal,top.toArray(),a,b);
    f.tri(iron,lift(top.toArray(),-.21),lift(b,-.21),lift(a,-.21));
    if(j===5||j===7)continue;
    f.tri(bronze,a,b,lift(a,-.21));f.tri(bronze,lift(a,-.21),b,lift(b,-.21));
    for(const [h,r,c] of [[-.16,.098,iron],[.45,.028,bronze],[1.06,.05,brass]]){
      f.rod(c,lift(a,h),lift(b,h),r);
    }
  }
  for(const j of [0,1,3,5,6,7]){
    const a=outline[j];
    f.rod(teal,lift(a,-.18),lift(a,1.06),.046);
    oval(f,gilt,...lift(a,1.06),.075);
    if(j===3||j===6)oval(l,light,...lift(a,1.177),.082,.112,.082);
  }
  for(const r of [.93,1.018])band(f,gilt,top.x,35.02,top.z,r,.026,44);
  cast(f,l,metal);
}
function clockface(p,metal,spins){
  const g=group(p,0,38.1,-24.87),f=new Figure(g),l=new Figure(g);
  for(const [r,z,c] of [[17.8,-.6,iron],[17.61,-.31,brass],[17.24,.09,bronze],[16.76,.16,ink]])
    f.rod(c,[0,0,z-.39],[0,0,z],r,r,96);
  const face=panel(g,0,0,.19,33.5,33.5,0,(ctx,w)=>{
    ctx.translate(w/2,w/2);ctx.scale(w/1024,w/1024);
    const circle=(r,col,d=1)=>{ctx.strokeStyle=col;ctx.lineWidth=d;ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.stroke();};
    const disc=(r,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.fill();};
    disc(512,'#825831');
    const grad=ctx.createLinearGradient(-300,-400,300,400);
    for(const [a,c] of [[0,'#d6a465'],[.34,'#ffe6a0'],[.57,'#c28b46'],[.91,'#f6c06d'],[1,'#9a602e']])grad.addColorStop(a,c);
    disc(503,grad);disc(379,'#0d3251');disc(251,'#0b1f34');
    for(const r of [12,36,88,146,193,239,246,260,273,343,367,373,383,392,476,487,496])circle(r,r>380?'#5c351f':'#e6b15f',r%2?2:4);
    ctx.textAlign='center';ctx.textBaseline='middle';
    for(let j=0;j<120;j++){
      ctx.save();ctx.rotate(j*tau/120);
      ctx.fillStyle=j%10?'#794521':'#2c231c';ctx.fillRect(-1.5,-496,3,10);
      if(j%10===0){
        ctx.font='bold 62px Georgia';ctx.fillStyle='#241b17';
        ctx.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][j/10],0,-433);
        ctx.font='54px "Segoe UI Symbol",serif';ctx.fillStyle='#ffdb87';ctx.fillText(String.fromCharCode(0x2648+j/10),0,-307);
        ctx.rotate(PI/12);ctx.fillRect(-2,-486,4,246);
      }else{ctx.fillStyle='#cca054';ctx.fillRect(-1,-366,2,j%5?9:18);}
      ctx.restore();
    }
    for(let j=0;j<470;j++){
      const r=220*Math.sqrt((j*.87657)%1),a=j*3.883;
      ctx.fillStyle=j%3?'#9cb5b7':'#ffeab8';ctx.fillRect(r*sin(a),r*cos(a),1+j%4,2+j%3);
    }
    for(let j=0;j<12;j++){
      ctx.rotate(PI/6);ctx.beginPath();ctx.moveTo(-19,-43);ctx.lineTo(0,-(j%2?133:215));ctx.lineTo(19,-43);
      ctx.fillStyle=j%2?'#996635':'#dfae67';ctx.fill();
    }
  },mobile?1024:2048);
  face.material.alphaTest=.1;
  for(let i=0;i<72;i++){
    const a=tau*i/72;
    oval(i%3?f:l,i%3?brass:white,17.31*sin(a),17.31*cos(a),.118,.171,.17,.17,7,5);
  }
  for(const r of [12.45,12.76,16.82,17.67])band(f,gilt,0,0,.231,r,.126,120,true);
  for(const [i,r] of [10.48,15.31,16.1].entries()){
    const h=group(g,0,0,.33+i*.31),bl=new Figure(h);
    bl.rod(i===2?red:ink,[0,-3.84,0],[0,r-.11,0],i===2?.105:.41,i===2?.054:.152,8);
    if(i<2){
      bl.rod(gilt,[0,-3.62,.4],[0,r,.15],.081,.043,7);band(bl,gilt,0,r*.73,.26,.54,.18,28,true);
      bl.tri(ink,[-.73,r-1.82,.13],[.73,r-1.82,.13],[0,r+.24,.13]);
    }
    cast(bl,null,metal);spins.push(t=>{h.rotation.z=[.87,-1.14,-.13][i]-t*tau/[43200,3600,60][i];});
  }
  f.rod(brass,[0,0,1.01],[0,0,1.64],1.13,.78);oval(l,light,0,0,1.63,.37);cast(f,l,metal);
}
function engine(parent,metal,wheel,spins){
  const f=new Figure(parent),l=new Figure(parent);
  for(const [y,r,h,end,c] of [[-14,5.61,2,5.42,iron],[-12,5.1,6,5,teal],[-6,5.23,.49,5.2,brass],
    [-5.51,5.03,3.21,2.76,bronze],[-2.3,2.6,31,2.6,teal],[28.7,3.1,.69,2.71,brass],
    [29.39,2.57,1.77,1.21,bronze],[31.16,1.34,25,1.34,iron]])drum(f,c,0,y,0,r,h,end,32);
  for(let i=0;i<16;i++){
    const a=i*tau/16,u=sin(a),v=cos(a);
    drum(f,i%3?bronze:gilt,u*2.68,-2.25,v*2.68,.108,31);
    if(i%2===0)hose(f,[brass],.23,[[u*2.47,2,v*2.47],[u*3.92,2.31,v*3.92],[u*4.11,4,v*4.11],
      [u*4.11,6.33,v*4.11],[u*2.62,6.64,v*2.62]],14);
  }
  for(const [j,y] of [-3.16,1,7.64,9.2,15.34,21.13,22.83,27.8,51.43].entries()){
    wheel(0,y,0,j%2?5.38:6.24,0,j%2?.27:-.15,true);
    drum(f,bronze,0,y-.89,0,3.26,.35);drum(l,light,0,y-.69,0,3.28,.064);
  }
  for(let i=0;i<4;i++){
    const q=group(parent,0,0,0,i*PI/2),b=new Figure(q);
    const arm=group(q,0,11.58,3.15),shaft=new Figure(arm);
    for(let j=-2;j<=2;j++){
      const x=j*.57;
      drum(b,brass,x,9.93,3.02,.204,1.37);drum(b,bronze,x,13.53,3.02,.237,1.39);
      drum(shaft,gilt,x,-1.19,0,.103,3.72);drum(shaft,j%2?ox:iron,x,.49,0,.226,.61);
    }
    cast(shaft,null,metal);cast(b,null,metal);
    spins.push(t=>arm.position.y=11.71+.43*sin(t*3+i*1.59));
  }
  for(const s of sides){
    for(const z of [-11,0,11]){
      const x=s*(z?22.75:15.09);
      drum(f,iron,x,-14,z,.93,71);
      for(let i=0;i<=10;i++){
        const y=i*6-8;
        drum(f,brass,x,y,z,1.24,.21);drum(f,teal,x,y-.55,z,1.13,.52);
        if(i%2===0){
          wheel(x,y-1.12,z,z?2.47:1.84,0,s*.27,true);
          for(let j=0;j<12;j++)oval(f,gilt,x+1.24*sin(j*PI/6),y+.11,z+1.24*cos(j*PI/6),.08,.08,.08,6,4);
        }
      }
    }
    for(let j=0;j<6;j++){
      const x=s*(5.66+1.22*j),z=22.17;
      const top=46.15+.97*j;
      drum(f,j%2?bronze:teal,x,-14,z,.49,top+12);
      for(let k=0;k<9;k++){
        drum(f,brass,x,k*5,z,.58,.38);drum(f,iron,x,k*5+.11,z,.61,.13);
      }
      hose(f,[j%2?bronze:brass],.491,[[x,top-2,z],[x,top,z],[x,top+1,z-1.4],[x,top+1,z-13.47],[x,top+2,z-15],[x,56,z-15]],22);
    }
    for(let j=0;j<5;j++){
      const y=-7+j*13.11;
      wheel(s*22.87,y+1,0,8.26,PI/2,.129*s);
      for(const z of [-9.53,9.53])wheel(s*22.87,y+8.23,z,3.79,PI/2,-.29*s);
      for(let k=-1;k<=1;k++){
        const z=k*9.53,h=k?y+8.23:y+1;
        f.rod(brass,[s*26,h,z],[s*21.88,h,z],.46);
        f.rod(iron,[s*21.88,h,z],[s*21.73,h,z],.59);
      }
    }
    for(let k=0;k<4;k++){
      const z=k*9-13.5,x=s*24.91;
      f.box(ink,x,20,z,1.64,73,1.11);f.box(brass,x-s*.91,20,z,.23,73,.34);
      for(let j=0;j<10;j++)f.box(iron,x,j*7-8,z,2.11,.78,1.81);
    }
    for(let j=0;j<5;j++){
      const y=j*12.26-8;
      wheel(s*11.97,y,23.42,5.67,PI,s*.23);wheel(s*5.13,y+3.87,23.57,2.25,PI,-.51*s);
      f.rod(bronze,[s*11.97,y,26],[s*11.97,y,22.75],.46);
    }
    for(let j=0;j<7;j++){
      const x=s*(3.21+j*2.58);
      drum(f,j%2?bronze:iron,x,-14,-22.8,1.23,27+j*.99,1.05);
      drum(f,gilt,x,13+j*.99,-22.8,1.16,.35);drum(l,light,x,13.35+j*.99,-22.8,1,.14);
    }
  }
  for(const y of [5.08,14.4,18.6,25]){
    const ring=group(parent,0,y,-3.74),g=new Figure(ring);
    for(const [r,z,c] of [[1.28,.01,bronze],[1.16,.16,gilt],[1.06,.24,white]])g.rod(c,[0,0,z-.16],[0,0,z],r,r,32);
    for(let i=0;i<32;i++){
      const a=i*tau/32,pt=r=>[r*sin(a),r*cos(a),.275];g.rod(iron,pt(i%4?.9:.76),pt(.98),.026);
    }
    g.rod(red,[0,0,.29],[.66,.35,.29],.115,.026);oval(g,iron,0,0,.28,.16);cast(g,null,metal);
  }
  cast(f,l,metal);
}
function weightTrain(parent,metal,spins){
  const f=new Figure(parent),l=new Figure(parent);
  for(const s of sides)for(let i=0;i<5;i++){
    const x=s*(12.7+i*2.65),z=-18.92+.74*(i%2);
    const link=group(parent,x,0,z),b=new Figure(link),length=38-i*4.6;
    for(const d of sides)drum(b,bronze,d*.22,-length,0,.059,length);
    oval(b,brass,0,-length,0,.92,1.35,.92);
    for(let j=-2;j<=2;j++)drum(b,j%2?iron:gilt,0,-length+.21*j,0,1.01,.11);
    cast(b,null,metal);
    spins.push(t=>link.position.y=47+3.32*sin(t*.55+i*.72+s));
    drum(f,teal,x,41,z,.38,17);
  }
  const carrier=group(parent,0,30,-6.2),b=new Figure(carrier);
  for(const x of [-.18,.18])drum(b,gilt,x,-22,0,.083,22);
  for(const [r,z,c] of [[1.63,.19,brass],[1.41,.26,bronze],[1.19,.29,gilt]])
    b.rod(c,[0,-22,-z],[0,-22,z],r,r,36);
  cast(b,null,metal);spins.push(t=>carrier.rotation.z=.17*sin(1.46*t));
  for(const side of sides){
    const q=group(parent,side*6.07,4,0,side*PI/2),link=new Figure(q);
    for(let i=0;i<43;i++)for(const x of [-1.43,1.43]){
      const y=.58*i;
      link.rod(i%2?bronze:brass,[x,y,0],[x,y+.57,0],.154,.154,7);
      link.rod(gilt,[x,y,-.185],[x,y,.185],.083,.083,7);
    }
    cast(link,null,metal);spins.push(t=>q.position.y=4+(t*1.65%1.16));
    for(const y of [4.02,29.68])f.rod(iron,[side*2.32,y,0],[side*6.34,y,0],.174);
  }
  for(let i=0;i<8;i++){
    const a=tau*i/8;f.rod(brass,[6.25*sin(a),-12,6.25*cos(a)],[6.25*sin(a),55,6.25*cos(a)],.088);
  }
  for(const s of sides)for(let i=0;i<5;i++){
    const y=4+i*10.31;
    f.box(iron,s*17.17,y,-20.5,16,.82,1.46);f.box(brass,s*17.17,y-.35,-19.71,16,.12,.14);
    for(let j=0;j<13;j++){
      const x=(9.47+j*1.29)*s;
      drum(f,bronze,x,y+.27,-19.84,.063,1.69);
      if(j%3===0)oval(l,white,x,y+1.93,-19.84,.12);
    }
    f.rod(gilt,[s*9,y+1.87,-19.84],[s*25,y+1.87,-19.84],.075);
  }
  cast(f,l,metal);
}
function casing(parent,metal,spins){
  const f=new Figure(parent),l=new Figure(parent);
  f.box(black,0,-14.38,0,55,.5,55);
  for(const s of sides){
    f.box(ink,26.4*s,21,0,.42,73,53);
    f.box(black,0,21,26.4*s,53,73,.42);
    for(const z of [-22,-12,0,12,22]){
      const p=group(parent,25.84*s,0,z,-s*PI/2),b=new Figure(p),g=new Figure(p);
      for(let j=0;j<5;j++){
        const y=-9+j*13.6;
        g.box(0xffbc62,0,y+4,0,6,7.96,.22);
        arch(g,[light],0,y+7.9,.05,.01,3,.12,28);
        arch(b,[bronze,gilt,iron,brass],0,y+7.9,.24,3,.61,.59,24);
        for(let i=-3;i<=3;i++){
          const h=7.96+Math.sqrt(9-i*i);
          b.box(iron,i,y+h*.5,.34,.14,h,.29);
          b.box(iron,0,y+4+i,.34,6,.09,.23);
        }
      }
      cast(b,g,metal);
    }
  }
  for(let j=0;j<16;j++){
    const a=j*tau/16;
    f.rod(iron,[0,57,0],[26*sin(a),56,26*cos(a)],.343);
    for(let i=0;i<3;i++)oval(l,light,(8+5*i)*sin(a),56,(8+5*i)*cos(a),.28);
  }
  for(let i=0;i<9;i++)band(i%2?l:f,i%2?light:brass,0,56.42,0,3+i*2.5,.22);
  f.box(ink,0,57.71,0,54,.4,54);
  // Enamel landing around the lift's telescoping skirt.
  drum(f,teal,0,-15,18,1.76,14.78);
  drum(f,brass,0,-.34,18,2.16,.31);
  coin(f,iron,0,-.018,18,2.01,48);
  for(const r of [1.33,1.75])band(l,light,0,.008,18,r,.095);
  for(const s of sides)drum(f,gilt,s*1.49,-14,19.61,.088,19.46);
  const lift=group(parent,0,0,18),pl=new Figure(lift);
  drum(pl,bronze,0,-.57,0,1.85,.55);
  drum(pl,teal,0,-.059,0,1.73,.059);
  band(pl,gilt,0,.006,0,1.42,.115);cast(pl,null,metal);
  // Mount the bells on their own bridge beyond the shoulder of the dial.
  const bx=7.68,bz=-15.32;
  for(const s of sides){
    drum(f,brass,bx+s*1.97,40.78,bz,.087,16.31);
    oval(l,light,bx+s*1.97,40.78,bz,.194);
  }
  for(let j=0;j<5;j++){
    const b=group(parent,bx-1.54+.773*j,40.22,bz),bell=new Figure(b);
    drum(f,brass,b.position.x,40.22,bz,.034,1.02);
    drum(bell,j%2?bronze:brass,0,-1,0,.33,.86,.162);
    drum(bell,gilt,0,-1.09,0,.374,.18,.3);
    oval(bell,iron,0,-1.15,0,.113);cast(bell,null,metal);
    spins.push((t,k)=>{b.rotation.x=k>.965?.67*sin(t*5+j*1.16):0;});
  }
  f.rod(brass,[bx-2.1,41.16,bz],[bx+2.1,41.16,bz],.081);
  cast(f,l,metal);
  const geo=new T.BufferGeometry(),dust=[];
  for(let j=0;j<(mobile?1072:2641);j++)dust.push(24*cos(j*8.533),55*(j*.243%1)-8,24*sin(j*6.913));
  geo.setAttribute('position',new T.Float32BufferAttribute(dust,3));
  const motes=new T.Points(geo,localMaterial(new T.PointsMaterial({size:.056,color:0xffe8af,transparent:true,opacity:.68,depthWrite:false})));
  parent.add(motes);spins.push(t=>motes.position.y=.67*sin(t*.62));
  return lift;
}
function pneumatic(parent,metal){
  // Rings, quarter shell, fall protection and a train of treads all use
  // the path's parallel transport frame, even through the reversed bend.
  const f=new Figure(parent),l=new Figure(parent),n=400;
  let edge;
  for(let j=2;j<=n;j++){
    const t=j/n,p=returnWay.getPointAt(t),v=returnWay.getTangentAt(t);
    const a=V(-v.z,0,v.x).normalize(),b=a.clone().cross(v).normalize();
    const at=(u,y,z=0)=>p.clone().addScaledVector(a,u).addScaledVector(b,y).addScaledVector(v,z).toArray();
    const rim=(k,r=2.09)=>at(r*sin(k*tau/16),1.49+r*cos(k*tau/16));
    if(j>3&&j<n-4&&j%6===0){
      for(let k=0;k<16;k++){
        f.rod(j%12?brass:teal,rim(k),rim(k+1),.114,.114,6);
        if(k<3||k>12)l.rod(light,rim(k,1.93),rim(k+1,1.93),.042,.043,5);
      }
    }
    if(edge&&j<n-2){
      const [prev,old]=edge;
      for(const s of sides){
        f.rod(iron,prev(1.41*s,0),at(1.41*s,0),.12,.12,5);
        f.rod(brass,prev(1.41*s,1.08),at(1.41*s,1.08),.065,.065,5);
        if(j%3===0){
          f.rod(teal,at(1.41*s,0),at(1.41*s,1.08),.043);
          f.rod(brass,at(1.41*s,.89),at(1.41*s,1.08),.069);
        }
      }
      for(let k=0;k<16;k++){
        if(j<6||k>=5&&k<=11)continue;
        if(k>1&&k<15&&Math.floor(j/12)%3!==1)continue;
        const c=j%13===0?brass:k%2?teal:ink;
        f.tri(c,rim(k),rim(k+1),old(k));f.tri(c,old(k),old(k+1),rim(k+1));
      }
      const u=prev(-1.44,0),v=prev(1.44,0);
      f.tri(teal,u,v,at(-1.44,0));f.tri(teal,at(-1.44,0),at(1.44,0),v);
      f.rod(j%4?brass:gilt,u,v,.035,.035,5);
    }
    edge=[at,rim];
  }
  cast(f,l,metal);
}
export function* meridian(parent){
  const metal=metallurgy(),spins=[],wheel=works(parent,metal,spins);
  const lift=casing(parent,metal,spins);yield;
  clockface(parent,metal,spins);yield;
  engine(parent,metal,wheel,spins);yield;
  for(const s of sides)for(const y of [4.51,29.68])wheel(s*6.07,y,0,1.46,PI/2,-1.11);
  weightTrain(parent,metal,spins);yield;
  stairway(parent,metal,wheel);yield;
  pneumatic(parent,metal);
  return (time,d,heave)=>{lift.position.y=heave;for(const spin of spins)spin(time,d/run);};
}

