import * as T from '../vendor/three.module.min.js';
import {Figure,group,finish,drum,oval,hose,arch,panel,coin,cos,sin,PI,tau,sides} from './scenics.js?v=54';
import {localMaterial} from './rooms.js?v=38';
import {mobile} from './mobile.js?v=43.6';
import {rooster} from './clockwork.js?v=54';
import {band} from './thalassa.js?v=54';
const brass=0xae8061,light=0xfaead4,white=0xfff6e8,ox=0x773d34,bronze=0x795441,teal=0x255557,
 iron=0x273034,black=0x151f2b,ink=0x102538,wood=0x80523d,gilt=0xc7a78a,red=0x962e28;
const V=(x,y,z)=>new T.Vector3(x,y,z);
const clamp=T.MathUtils.clamp;
const path=[V(0,0,18),V(0,0,14.9),V(.28,0,12.88)];
for(let i=1;i<=30;i++){
  const a=i*PI/10,r=10.83+1.31*sin(a*2+.4)+1.18*cos(a*.53)+.74*sin(a*1.33);
  path.push(V(r*sin(a),35*i/30,r*cos(a)));
}
path.push(V(-2.46,35,-11.74),V(-5.06,35,-12.58),V(-5.32,35,-15.52));
export const stair=new T.CatmullRomCurve3(path);
stair.arcLengthDivisions=1800;
const stairLength=stair.getLength(),top=stair.getPointAt(1);
function rawStep(d){
  const t=clamp(d/stairLength,0,1),p=stair.getPointAt(t),v=stair.getTangentAt(t);
  return {p,v,yaw:Math.atan2(v.x,-v.z)};
}
// The outer pipe returns along the walls. Leave a clear view between
// the bridge and the dial at the very top by turning aside at once.
const drain=[top.clone(),V(-7.32,35,-15.52),V(-12.8,34.71,-16.1),V(-17.69,33.07,-12.13)];
for(let i=0;i<=33;i++){
  const a=-1.96+i*.38,r=19.36+.27*cos(3*a);
  drain.push(V(r*sin(a),32.2-i*.91,r*cos(a)));
}
drain.push(V(-18.38,1.64,4.26),V(-14.08,.91,14.1),V(-6,0,18),V(-3.4,0,18),V(0,0,18));
const tubePath=new T.CatmullRomCurve3(drain);
tubePath.arcLengthDivisions=1200;
const bridgeHalf=1.754,footZ=18,chuteHalf=1.44;
export const scale=.8,run=stairLength*scale;
export const returnWay=new T.CatmullRomCurve3(drain.map(p=>p.clone().multiplyScalar(scale)));
returnWay.arcLengthDivisions=1200;
export function stepAt(d){
  const s=rawStep(d/scale);s.p.multiplyScalar(scale);return s;
}
function metallurgy(){
  const m=localMaterial(new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,specular:0x9b8370,shininess:28}));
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
    // Seat the luminous inlay outside the gilt lip, clear of the rivets.
    if(hollow)band(l,light,0,0,z,.821,.012,n*2,true);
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
// Sample each curved edge once. One draw for the whole moving flight,
// shared end points even through the tight turns. The first and last
// treads emerge from under fixed brass comb plates.
function travellingSteps(parent,n,spins){
  const count=n-11,rows=[],geo=new T.BufferGeometry(),uv=[],index=[];
  for(let j=0;j<=count;j++){
    const {p,v}=rawStep((4+j)*stairLength/n),u=V(-v.z,0,v.x).normalize();
    rows.push([p.x-1.264*u.x,p.z-1.264*u.z,p.x+1.264*u.x,p.z+1.264*u.z,p.y]);
    for(let k=0;k<2;k++){
      const i=8*j+k*4;
      index.push(i,i+1,i+2,i,i+2,i+3);
      uv.push(0,k*.5,1,k*.5,1,.5+k*.5,0,.5+k*.5);
    }
  }
  const verts=new T.BufferAttribute(new Float32Array((count+1)*24),3).setUsage(T.DynamicDrawUsage);
  geo.setIndex(index);geo.setAttribute('position',verts);
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const cv=document.createElement('canvas');cv.width=512;cv.height=256;
  const c=cv.getContext('2d');
  c.fillStyle='#203338';c.fillRect(0,0,512,256);
  for(let i=0;i<48;i++){
    c.fillStyle='#324a4c';c.fillRect(5+i*10.5,0,6,128);
    c.fillStyle='#9c7955';c.fillRect(5+i*10.5,128,8,128);
    c.fillStyle='#c69f73';c.fillRect(5+i*10.5,128,2,128);
  }
  c.fillStyle='#f6cc80';c.fillRect(0,128,512,8);
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
  const belt=new T.Mesh(geo,new T.MeshBasicMaterial({map,side:T.DoubleSide}));
  belt.userData.visitPanel=true;belt.name='Meridian escalator';parent.add(belt);
  let previous=-1;
  const row=new Float32Array(5),next=new Float32Array(5);
  function interpolate(x,out){
    const i=Math.min(count-1,Math.floor(x));
    for(let k=0;k<5;k++)out[k]=T.MathUtils.lerp(rows[i][k],rows[i+1][k],x-i);
  }
  function move(time,k){
    const phase=k*n%1;
    if(phase===previous)return;
    previous=phase;
    let h=rows[0][4];
    interpolate(0,row);
    for(let j=0;j<=count;j++){
      interpolate(Math.min(count,j+phase),next);
      const y=(row[4]+next[4])*.5,i=j*8;
      verts.setXYZ(i,row[0],y,row[1]);verts.setXYZ(i+1,row[2],y,row[3]);
      verts.setXYZ(i+2,next[2],y,next[3]);verts.setXYZ(i+3,next[0],y,next[1]);
      verts.setXYZ(i+4,row[0],h,row[1]);verts.setXYZ(i+5,row[2],h,row[3]);
      verts.setXYZ(i+6,row[2],y,row[3]);verts.setXYZ(i+7,row[0],y,row[1]);
      h=y;row.set(next);
    }
    verts.needsUpdate=true;
  }
  move(0,0);spins.push(move);
}
function stairway(parent,metal,wheel,spins){
  const f=new Figure(parent),l=new Figure(parent),n=Math.ceil(stairLength/.57);
  travellingSteps(parent,n,spins);
  let last;
  for(let j=0;j<=n-3;j++){
    const {p,v}=rawStep(j*stairLength/n),u=V(-v.z,0,v.x).normalize();
    // Flare the three fixed boards to meet the lift bridge. Their right
    // edge carries a continuous rail. The left edge fits the chute mouth.
    const at=(s,h=0)=>{
      if(j<3){
        if(s<0)return [-bridgeHalf,h,footZ-j*chuteHalf/2];
        return [bridgeHalf-.39*(j/3)**2,h,p.z];
      }
      return [p.x+u.x*s,p.y+h,p.z+u.z*s];
    };
    if(last){
      for(const s of sides){
        const h=s*1.32;
        if(s<0&&j<3)continue;
        for(const [y,r,c] of [[-.22,.119,iron],[.45,.032,bronze],[1.045,.058,brass]]){
          const joint=j===1&&y>1?1.137:j===3&&s<0&&y>1?1.08:y;
          f.rod(c,last(h,joint),at(h,y),r,r,6);
        }
        if(j%3===0||j===2){
          f.rod(teal,at(h,-.23),at(h,1.07),.069,.052,6);
          f.rod(brass,at(h,.84),at(h,1.06),.09);
          if(j%9===0)oval(l,light,...at(h,1.14),.088,.109,.088,6,4);
        }
      }
      if(j>=5&&j<=n-7){
        for(const s of sides){
          const h=1.295*s;
          f.rod(teal,last(h,-.056),at(h,-.056),.093,.093,6);
          f.rod(white,last(h,.064),at(h,.064),.031,.031,5);
        }
      }else{
      const a=last(-1.36),b=last(1.36),c=at(1.36),d=at(-1.36);
      a[1]=b[1]=c[1]=d[1]=(a[1]+c[1])*.5;
      const col=j%2?0xb1754a:0x955b3b;
      f.tri(col,a,b,c);f.tri(col,a,c,d);
      const e=last(-1.36,-.119),k=last(1.36,-.119);
      f.tri(iron,a,b,k);f.tri(iron,a,e,k);
      f.tri(iron,e,k,at(1.36,-.119));f.tri(iron,e,at(-1.36,-.119),at(1.36,-.119));
      f.rod(brass,a,b,.025,.025,5);
      }
    }
    if(j%23===17){
      const a=Math.atan2(p.x,p.z),r=Math.hypot(p.x,p.z);
      const bracket=(d,h)=>[sin(a)*d,p.y+h,cos(a)*d];
      f.rod(iron,bracket(r-1.34,-.46),bracket(r+1.34,-.46),.17);
      f.rod(bronze,bracket(r-1.21,-.5),bracket(r+1.34,-2.7),.1);
      f.rod(teal,bracket(r+1.34,-2.7),bracket(r+1.34,-.44),.16);
    }
    if([.109,.458,.853].some(t=>j===Math.round(n*t))){
      const hoop=wheel(p.x,p.y+1.78,p.z,j<n/3?3.19:3.69,Math.atan2(v.x,v.z),j%3?.28:-.26,false,true);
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
  const tube=tubePath.getPointAt(2/400),v=tubePath.getTangentAt(2/400);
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
// Change the machinery, the profile and the rhythm as the stair turns.
// Each assembly is built in the tangent frame of its own landing.
function workshops(parent,metal,spins){
  function dock(t){
    const {p,yaw}=rawStep(stairLength*t);
    return group(parent,p.x,p.y,p.z,-yaw);
  }
  const mint=0x73aba1,claret=0x842637;
  const jack=dock(.166),f=new Figure(jack),l=new Figure(jack);
  for(const s of sides){
    const x=s*2.67;
    // Steam accumulator with a travelling piston, gland and fluted skirt.
    drum(f,teal,x,-3,0,.777,4.1);oval(f,teal,x,1.1,0,.777,.624,.777);
    drum(f,bronze,x,1.54,0,.468,.326);
    for(let j=0;j<4;j++)drum(f,j%2?brass:claret,x,-.196+j*.32,0,.798,.101);
    for(let j=0;j<10;j++)drum(f,brass,x+.78*sin(j*tau/10),-2.89,.78*cos(j*tau/10),.026,2.64);
    const push=group(jack,x,0,0),rod=new Figure(push);
    drum(rod,gilt,0,.79,0,.195,3.836);
    drum(rod,claret,0,2.43,0,.491,.59);
    drum(rod,white,0,2.51,0,.497,.112);
    cast(rod,null,metal);spins.push(t=>push.position.y=s*.531*sin(t*3.82));
    for(let j=0;j<3;j++){
      const u=s*(2.31+j*.45),h=4.86+.434*j,z=2.22-1.35*j;
      hose(f,j===1?[red,white]:[j?teal:brass],.157,[[x,.77,-.31],[u,1.1,z],[u,h-.94,z],[u*.76,h,z],[0,h,z],[-u*.42,h+.32,z-.39],[-u*.54,h+2.4,z-.74]],26);
    }
    oval(l,white,x,1.98,1.14,.201);
  }
  f.box(iron,0,4.61,0,6.841,.711,.74);
  for(const c of [3.91,4.16])f.box(brass,0,c,0,6.88,.121,.84);
  cast(f,l,metal);
  // Corrugated ducts fan into a bank of animated pressure dials.
  const station=dock(.341),b=new Figure(station);
  for(let i=-2;i<=2;i++){
    const z=i*1.43,x=3.173+.073*i*i,y=2.2-.49*i;
    hose(b,[i%2?teal:red],.358,[[x,-3,z],[x,y,z],[x,y+1.61,z],[x+.55,y+2.18,z],[x+4,y+2.18,z]],18);
    for(const h of [y-1.61,y-1.41,y+1.33])drum(b,brass,x,h,z,.404,.116);
    for(const [k,r,c] of [[0,.769,iron],[.297,.691,brass],[.347,.612,white]])
      b.rod(c,[x-.31-k,y,z],[x-.51-k,y,z],r,r,28);
    for(let j=-7;j<=7;j++){
      const a=j*.303;
      b.rod(j>4?red:teal,[x-.871,y+.46*cos(a),z+.46*sin(a)],[x-.871,y+.56*cos(a),z+.56*sin(a)],.019);
    }
    const hand=group(station,x-.91,y,z),needle=new Figure(hand);
    needle.rod(red,[0,-.09,0],[0,.46,0],.061,.016);oval(needle,iron,0,0,0,.096);cast(needle,null,metal);
    spins.push(t=>hand.rotation.x=1.28*sin(t*2.87+i)+.25*sin(t*13+i));
  }
  for(let i=0;i<8;i++){
    const y=4.16+i*.18;
    hose(b,[i%3?bronze:claret],.042,[[3.48,y,4.89],[2.53,y+.926,3.1],[.96,y-.12,.36],[-2.85,y+1.61,-2.06],[-3.2,y+3,-3.16]],24);
  }
  cast(b,null,metal);
  const press=dock(.542),a=new Figure(press);
  for(let i=0;i<6;i++){
    const z=i*1.149-2.887,h=5.68-.493*z;
    a.rod(bronze,[1.96,h,z],[4.11,h,z],.21);
    const cam=group(press,2.63,h,z),ecc=new Figure(cam);
    for(const [r,d,c] of [[.89,.17,teal],[.73,.236,brass],[.47,.281,claret]])
      ecc.rod(c,[-d,.27,0],[d,.27,0],r,r,24);
    oval(ecc,gilt,-.31,.74,0,.135);
    cast(ecc,null,metal);
    const key=group(press,2.63,h,z),tip=new Figure(key);
    drum(tip,brass,0,-5.82,0,.105,4.95);
    drum(tip,iron,0,-1.01,0,.405,.11);
    for(let j=0;j<5;j++)drum(tip,j%2?white:red,0,-4+j*.31,0,.379,.31);
    cast(tip,null,metal);
    spins.push(t=>{const angle=t*3+i*1.047;cam.rotation.x=angle;key.position.y=h+.27*cos(angle);});
    drum(a,teal,2.63,-2.94,z,.52,h-2.31);
    drum(a,brass,2.63,h-5.31,z,.573,.251);
  }
  cast(a,null,metal);
  // An inverted theatre of chimes, played in waves by six hinged mallets.
  const rack=dock(.68),frame=new Figure(rack),glow=new Figure(rack);
  for(let i=0;i<7;i++){
    const x=(i-3)*1.106,h=4.36+1.54*Math.abs(sin(i*PI/6));
    drum(frame,bronze,x,h,0,.043,8.43-h);
    drum(frame,brass,x,h,0,.472,.49,.239);
    oval(frame,brass,x,h+.46,0,.253,.229,.253);
    drum(frame,claret,x,h-.073,0,.496,.098);
    const hammer=group(rack,x,h+.11,0),arm=new Figure(hammer);
    drum(arm,iron,0,-.27,0,.021,.381);
    oval(arm,light,0,-.296,0,.114);cast(arm,null,metal);
    spins.push(t=>hammer.rotation.z=.87*sin(t*4.7-i*1.26));
    oval(glow,i%2?light:mint,x,7.58,.38,.108);
  }
  for(const s of sides){
    drum(frame,teal,s*3.96,-3,0,.217,11.1);
    if(s===1)arch(frame,[red,white],0,3.11,0,3.82,.232,.39,21);
    for(let j=0;j<8;j++)drum(frame,j%2?brass:claret,s*3.96,j*.54,0,.293,.24);
  }
  frame.box(iron,0,8.39,0,8.33,.41,.55);
  cast(frame,glow,metal);
  const loom=dock(.787),rib=new Figure(loom);
  for(let j=0;j<12;j++){
    const z=5-j*.81,h=4.179+.319*j;
    const tint=j%3?teal:claret;
    hose(rib,[j%3?brass:white,tint],.121,[[3,-2,z],[2.77,h-1.03,z],[2.12,h,z-.62],[-.64,h+.27,z-.56],[-3.22,h+.12,z],[-4.71,h+2,z]],18);
    for(const u of [-.118,.118])drum(rib,gilt,2.611+u,1.35,z,.032,h-2.46);
    oval(rib,j%2?red:brass,2.61,1.354,z,.25,.53,.252);
  }
  cast(rib,null,metal);
}
function clockface(p,metal,spins,clock){
  const g=group(p,0,38.1,-24.87),f=new Figure(g),l=new Figure(g);
  for(const [r,z,c] of [[17.8,-.6,iron],[17.61,-.31,brass],[17.24,.09,bronze],[16.76,.16,ink]])
    f.rod(c,[0,0,z-.39],[0,0,z],r,r,96);
  const face=panel(g,0,0,.19,33.5,33.5,0,(ctx,w)=>{
    ctx.translate(w/2,w/2);ctx.scale(w/1024,w/1024);
    const circle=(r,col,d=1)=>{ctx.strokeStyle=col;ctx.lineWidth=d;ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.stroke();};
    const disc=(r,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.fill();};
    disc(512,'#755747');
    const grad=ctx.createLinearGradient(-300,-400,300,400);
    for(const [a,c] of [[0,'#c6b39c'],[.34,'#f8f0db'],[.57,'#baa48c'],[.91,'#e0ccad'],[1,'#9c806c']])grad.addColorStop(a,c);
    disc(503,grad);disc(379,'#114447');disc(251,'#621f2d');
    for(const r of [12,36,88,146,193,239,246,260,273,343,367,373,383,392,476,487,496])circle(r,r>380?'#5c351f':'#cead91',r%2?2:4);
    ctx.textAlign='center';ctx.textBaseline='middle';
    for(let j=0;j<120;j++){
      ctx.save();ctx.rotate(j*tau/120);
      ctx.fillStyle=j%10?'#664438':'#2c231c';ctx.fillRect(-1.5,-496,3,10);
      if(j%10===0){
        ctx.font='bold 62px Georgia';ctx.fillStyle='#241b17';
        ctx.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][j/10],0,-433);
        ctx.fillStyle='#ede1cd';ctx.font='bold 34px Georgia';
        ctx.fillText(String(j/2||60).padStart(2,'0'),0,-305);
        ctx.rotate(PI/12);ctx.fillRect(-2,-367,4,116);
      }else{ctx.fillStyle='#bfa88e';ctx.fillRect(-1,-366,2,j%5?9:18);}
      ctx.restore();
    }
    for(let j=0;j<48;j++){
      ctx.rotate(PI/24);
      ctx.beginPath();ctx.moveTo(-11,-91);ctx.lineTo(0,-(j%2?196:233));ctx.lineTo(11,-91);
      ctx.fillStyle=j%2?'#963e3b':'#ceac88';ctx.fill();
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
    cast(bl,null,metal);
    h.name=['Dial hour','Dial minute','Dial second'][i];h.visible=i!==2;
    spins.push(t=>{h.rotation.z=-tau*((clock?.hr??t/3600)%[12,1,1/60][i])/[12,1,1/60][i];});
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
    f.box(ink,26.4*s,24,1.49,.42,79,56);
    if(s>0)f.box(black,0,24,29.42,53,79,.42);
    else{
      // Pierced facade, not a painted black wall behind the shutter.
      f.box(black,0,20.81,-26.4,53,72.62,.42);
      for(const k of sides)f.box(black,k*14.29,60.31,-26.4,24.42,6.38,.42);
      f.box(black,0,62.67,-26.4,4.16,1.66,.42);
    }
    for(const z of [-22,-12,0,12,22]){
      const p=group(parent,25.84*s,0,z,-s*PI/2),b=new Figure(p),g=new Figure(p);
      for(let j=0;j<5;j++){
        const y=-9+j*13.6;
        g.box(0xd9d4c2,0,y+4,0,6,7.96,.22);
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
    // Terminate the centre rib at the inner ring, clear of the loft roof.
    const reach=j===8?13:26;
    f.rod(iron,[0,63,0],[reach*sin(a),63-reach/26,reach*cos(a)],.343);
    for(let r=8;r<reach;r+=5)oval(l,light,r*sin(a),62,r*cos(a),.28);
  }
  for(let i=0;i<9;i++)band(i%2?l:f,i%2?light:brass,0,62.42,0,3+i*2.5,.22);
  f.box(ink,0,63.71,0,54,.4,54);
  // A narrow bridge meets the open capsule. No floor spans the shaft.
  // End the bridge at the curved sill, never inside the rising car.
  const edge=18+(6.05-1.86)/scale;
  f.box(iron,0,-.19,(edge+17.94)/2,3.572,.348,edge-17.94);
  const step=(edge-footZ)/15;
  for(let j=0;j<15;j++)f.box(j%2?wood:ox,0,-.033,footZ+(j+.5)*step,2*bridgeHalf,.063,step-.009);
  for(const s of sides){
    const x=s*bridgeHalf,first=s<0?footZ+chuteHalf:footZ,count=s<0?6:8;
    for(let j=0;j<=count;j++){
      const z=T.MathUtils.lerp(first,edge,j/count);
      drum(f,teal,x,-.308,z,.067,1.497);
      if(j%2===0)oval(l,light,x,1.216,z,.094);
    }
    for(const y of [.061,.431,1.137])f.rod(brass,[x,y,first],[x,y,edge],.047);
    drum(f,brass,s*2.68,-14,25.56,.098,23.2);
  }
  const lift=group(parent,0,0,25.56),pl=new Figure(lift);
  drum(pl,iron,0,-.31,0,2.51,.29);
  band(pl,gilt,0,.003,0,2.231,.114);cast(pl,null,metal);
  // Mount the bells on their own bridge beyond the shoulder of the dial.
  const bx=7.68,bz=-15.32;
  for(const s of sides){
    drum(f,brass,bx+s*1.97,40.78,bz,.087,22.31);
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
  const motes=new T.Points(geo,localMaterial(new T.PointsMaterial({size:.056,color:0xf8ebd7,transparent:true,opacity:.68,depthWrite:false})));
  parent.add(motes);spins.push(t=>motes.position.y=.67*sin(t*.62));
  return lift;
}
function pneumatic(parent,metal){
  // Rings, quarter shell, fall protection and a train of treads all use
  // the path's parallel transport frame, even through the reversed bend.
  const f=new Figure(parent),l=new Figure(parent),n=400;
  let edge;
  for(let j=2;j<=n-2;j++){
    const t=j/n,p=tubePath.getPointAt(t),v=tubePath.getTangentAt(t);
    if(j===n-2)p.set(-bridgeHalf,0,footZ);
    const a=V(-v.z,0,v.x).normalize(),b=a.clone().cross(v).normalize();
    const at=(u,y,z=0)=>p.clone().addScaledVector(a,u).addScaledVector(b,y).addScaledVector(v,z).toArray();
    const rim=(k,r=2.09)=>at(r*sin(k*tau/16),1.49+r*cos(k*tau/16));
    if(j>3&&j<n-7&&j%6===0){
      for(let k=0;k<16;k++){
        f.rod(j%12?brass:teal,rim(k),rim(k+1),.114,.114,6);
        if(k<3||k>12)l.rod(light,rim(k,1.93),rim(k+1,1.93),.042,.043,5);
      }
    }
    if(edge){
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
        if(j<6||j>n-7||k>=5&&k<=11)continue;
        if(k>1&&k<15&&Math.floor(j/12)%3!==1)continue;
        const c=j%13===0?brass:k%2?teal:ink;
        f.tri(c,rim(k),rim(k+1),old(k));f.tri(c,old(k),old(k+1),rim(k+1));
      }
      const u=prev(-chuteHalf,0),v=prev(chuteHalf,0);
      f.tri(teal,u,v,at(-chuteHalf,0));f.tri(teal,at(-chuteHalf,0),at(chuteHalf,0),v);
      f.rod(j%4?brass:gilt,u,v,.035,.035,5);
    }
    edge=[at,rim];
  }
  cast(f,l,metal);
}
function sweep(parent,metal,spins){
  // The lowest face of each swinging bob is 2.25 metres above its tread.
  for(const [i,progress] of [.245,.544,.764].entries()){
    const {p,yaw}=rawStep(progress*stairLength);
    const frame=group(parent,p.x,p.y,p.z,-yaw),f=new Figure(frame),l=new Figure(frame);
    const joint=group(frame,0,9.26,0),part=new Figure(joint),lamps=new Figure(joint);
    for(const s of sides){
      f.box(iron,s*4.38,3.54,0,.42,12.21,.54);
      for(let j=0;j<5;j++)drum(f,bronze,s*4.38,j*2,0,.356,.186);
      for(let j=0;j<3;j++){
        const h=4.42+.51*j,a=s*(2.39+.41*j);
        hose(f,[j===0?teal:j===1?red:bronze,j===1?white:brass],.163,
          [[a,-2,1.44],[a,2,1.44],[a,h-.68,1.44],[a*.64,h,1.44],[0,h,1.44]],19);
      }
    }
    f.box(teal,0,9.34,0,9.72,.764,.531);
    f.rod(brass,[0,9.26,-.63],[0,9.26,.95],.641,.587);
    for(const k of sides)part.rod(brass,[k*.233,0,0],[k*.233,-5.59,0],.084);
    for(let j=1;j<5;j++)part.box(teal,0,-j,0,.84,.214,.213);
    if(i===1){
      const moving=group(frame),h=new Figure(moving);
      moving.name="Clock press";
      for(const j of [-1,0,1]){
        const x=2.17*j;
        drum(h,brass,x,3.33,0,.224,5.87);
        drum(h,red,x,3.37,0,.751,1.36,.711);
        for(const y of [3.22,3.58,4.49])drum(h,gilt,x,y,0,.811,.115);
        drum(h,ink,x,3.13,0,.622,.15);
      }
      cast(h,null,metal);spins.push((t,k)=>moving.position.y=-.79*cos((k-progress)*run*.51+1.65));
    }else{
      for(const [r,z,c] of [[1.28,.32,teal],[1.212,.404,brass],[1.072,.473,bronze],[.829,.527,i?red:teal],[.331,.556,gilt]]){
        part.rod(c,[0,-5.57,-z],[0,-5.57,z],r,r,40);
      }
      for(const s of sides)for(let i=0;i<16;i++)oval(lamps,light,.957*sin(i*PI/8),-5.57+.957*cos(i*PI/8),.49*s,.048);
      // The bob crosses the centre line while it is still ahead of the
      // rider, then swings out of the camera's path. Idle at either end.
      joint.name='Sweep '+i;
      spins.push((t,k)=>{
        const offset=(k-progress)*run+3.65;
        const lock=1-T.MathUtils.smootherstep(Math.abs(offset),8,14);
        const phase=T.MathUtils.lerp(sin(1.69*t+i),sin(offset*.345)*(i?-1:1),lock);
        joint.rotation.z=.728*phase;
      });
    }
    cast(f,l,metal);cast(part,lamps,metal);
  }
}

function loft(parent,metal,spins,clock,wheel){
  // Local +Z points outdoors. The back of the works is open to the gallery.
  const g=group(parent,0,57.08,-22.38,PI),f=new Figure(g),l=new Figure(g);
  g.name='Rooster loft';
  const march=rooster(g,true);
  f.box(wood,0,.19,2.1,3.97,.25,11.78);
  f.box(teal,0,.02,2.1,4.32,.23,11.92);
  f.box(gilt,0,-.11,2.1,4.44,.087,12);
  f.box(teal,0,4.48,3.65,4.75,.38,1.02);
  for(let i=0;i<9;i++)f.box(i%2?brass:bronze,0,.32,-3.38+i*1.28,3.88,.014,.035);
  for(const s of sides){
    f.box(teal,s*2.16,2.29,3.78,.32,4.29,.82);
    f.box(brass,s*2.09,2.29,3.31,.32,4.33,.15);
    for(let i=0;i<9;i++)oval(l,white,s*2.09,.53+i*.44,3.21,.064);
    f.rod(bronze,[s*1.81,-.09,-3.56],[s*1.81,-1.04,2.91],.095);
    for(const z of [-3.64,-1.48,.72,2.84,4.12,5.94,7.63]){
      drum(f,brass,s*1.89,.31,z,.047,.47);
      oval(l,light,s*1.89,.8,z,.069);
    }
    f.rod(gilt,[s*1.89,.72,-3.64],[s*1.89,.72,7.63],.038);
    // A pair of winding drums lifts the shutter via exposed cranks.
    const x=4.24*s;
    const gear=wheel(x,58.96,-24.54,1.81,0,0),pinion=wheel(6.92*s,58.96,-24.54,.88,0,0);
    f.rod(iron,[x,1.88,2.2],[x,1.88,3.94],.23);
    for(const a of [-.34,.34])f.rod(brass,[x+a,-.88,2.81],[x+a,4.68,2.81],.065);
    f.rod(bronze,[s*2,4.36,2.82],[x,4.36,2.82],.16);
    const weight=group(g,x,0,2.81),v=new Figure(weight);
    drum(v,red,0,0,0,.46,.86);
    for(const y of [0,.72])drum(v,brass,0,y,0,.48,.13);
    cast(v,null,metal);
    spins.push(()=>{
      const t=clock.seconds??-1,open=T.MathUtils.smootherstep(t,0,1.45)*(1-T.MathUtils.smootherstep(t,13.55,15));
      gear.rotation.z=s*open*2.26;pinion.rotation.z=-s*open*4.65;
      weight.position.y=3.35-3.74*open;
    });
  }
  for(let j=-5;j<=5;j++)oval(l,light,.403*j,4.48,3.09,.071);
  cast(f,l,metal);
  // A small slice of the park beyond the opening gives the bird a
  // readable destination. Only the skylight outside changes with time.
  const sky=panel(parent,0,60,-35,21,14,0,(c,w,h)=>{
    c.fillStyle='#f9fcff';c.fillRect(0,0,w,h);
    c.fillStyle='#91b1bd';
    for(let i=0;i<19;i++)c.fillRect(i*w/19,h*(.41+.15*sin(73*i)),w/18,h);
    c.strokeStyle='#526f80';c.lineWidth=4;c.translate(.55*w,.53*h);
    c.beginPath();c.arc(0,0,w*.149,0,tau);c.stroke();
    for(let i=0;i<16;i++){
      c.rotate(PI/8);c.beginPath();c.moveTo(0,0);c.lineTo(0,w*.149);c.stroke();
      c.fillStyle=i%2?'#973b39':'#ffc06c';c.fillRect(-11,w*.145,22,16);
    }
  },512);
  sky.material.fog=false;
  spins.push(t=>{march(clock.seconds??(t%20));if(clock.sky)sky.material.color.copy(clock.sky);});
}
export function* meridian(parent,clock){
  parent.scale.setScalar(scale);
  const metal=metallurgy(),spins=[],wheel=works(parent,metal,spins);
  const lift=casing(parent,metal,spins);yield;
  // The private dial stages a short performance without changing park time.
  const dial={};
  clockface(parent,metal,spins,dial);loft(parent,metal,spins,dial,wheel);yield;
  engine(parent,metal,wheel,spins);yield;
  for(const s of sides)for(const y of [4.51,29.68])wheel(s*6.07,y,0,1.46,PI/2,-1.11);
  weightTrain(parent,metal,spins);yield;
  stairway(parent,metal,wheel,spins);yield;
  workshops(parent,metal,spins);yield;
  sweep(parent,metal,spins);yield;
  pneumatic(parent,metal);
  return (time,d,heave,riding=false,show=null)=>{
    dial.sky=clock?.sky;dial.hr=show?.hr??clock?.hr;
    dial.seconds=show?.seconds??clock?.seconds;
    lift.visible=!riding;
    lift.position.y=heave;
    for(const spin of spins)spin(time,d/run);
  };
}

