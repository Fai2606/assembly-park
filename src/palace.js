// The Palace close-up sets. Built in sections at street level or during
// the lift ride. All dimensions here are local to their respective rooms.
import * as T from '../vendor/three.module.min.js';
import { Figure,group,oval,drum,finish,arch,lampGlow } from './scenics.js?v=54';
import {salon} from './palace-house.js';
import { localMaterial } from './rooms.js?v=38';
import {Joinery,print,type} from './palace-mouldings.js';
import {reverse} from './palace-lobby.js';

const {PI,sin,cos}=Math,tau=2*PI,sides=[-1,1];
const claret=0x64152d,scarlet=0xbd2038,berry=0x922039,peach=0xf18f77,
  brass=0xecac53,gilt=0xffda88,bronze=0x9b5b36,pearl=0xffedcd,opal=0xffedaf,
  coal=0x221727,ink=0x142839,jade=0x14515a;
function quad(f,c,a,b,d,e){
  f.tri(c,a,b,d);f.tri(c,a,d,e);
}
// Open strips, no caps at every segment of a curved moulding.
function band(f,col,n,point){
  let a=point(0,0),b=point(0,1);
  for(let i=1;i<=n;i++){
    const d=point(i/n,1),e=point(i/n,0);
    quad(f,col[(i-1)%col.length],a,b,d,e);a=e;b=d;
  }
}
// Small lamps use triangulated lenses. Glow comes from a single point batch.
function bulb(f,x,y,z,r=.047,col=opal){
  const p=[x,y,z+r*.7];
  for(let i=0;i<8;i++){
    const edge=j=>[x+r*sin(j*PI/4),y+r*cos(j*PI/4),z];
    f.tri(col,p,edge(i),edge(i+1));
  }
}
function spool(p,x,y,z,r){
  const wheel=group(p,x,y,z),m=new Joinery(),small=r<.2;
  // The film reel flanges and the dark recess behind each opening share the
  // radial profile. A bogie wheel uses a single solid hub instead.
  const profile=[ [.001,0,bronze],[.862,0,bronze],[1,.043,brass],[1,.123,bronze],[.939,.166,gilt],
    [.861,.183,brass],[.231,.207,gilt],[.169,.213,coal],[.13,.297,ink],[.001,.297,ink] ];
  m.sweep(small?12:22,profile,(u,w,d)=>[w*r*cos(u*tau),w*r*sin(u*tau),d*r,.84+.15*sin(tau*u)]);
  if(!small)for(let i=0;i<6;i++){
    const p=.536*r*sin(i*PI/3),q=.536*r*cos(i*PI/3);
    m.sweep(9,[[.001,.213,ink],[.16,.211,ink],[.204,.211,0x532733]],
      (u,w,d)=>[p+w*r*cos(u*tau),q+w*r*sin(u*tau),d*r]);
  }
  m.finish(wheel,'Spoked brass spool');return wheel;
}

// Everyone upstairs stands. One kernel of popcorn gets a private velvet
// armchair, opera glasses, a return ticket and a dedicated overhead railway.
export function* royalBox(root,ushers,drawers){
  const f=new Figure(root),l=new Figure(root);
  yield;
  const rail=-.946,axle=5.894;
  const reels=[];
  for(const s of sides){
    const x=s*6.477;
    f.box(jade,x,6.137,rail-.246,.198,1.344,.224);
    f.box(bronze,x,6.693,rail-.246,.526,.164,.488);
    for(const u of [-1,1])f.rod(gilt,[x+.246*u,5.751,rail-.117],[x+.602*u,6.803,rail+.178],.055);
    f.rod(brass,[x,axle-.243,rail-.303],[x,axle-.243,rail+.034],.133);
    reels.push(spool(root,x,axle-.243,rail+.028,.582));
    f.rod(brass,[s*5.397,5.518,rail],[s*5.397,6.758,rail-.819],.045);
    f.box(bronze,5.39*s,6.709,rail-.815,.498,.126,.337);
    for(const u of [0,1,2])f.box(u===1?pearl:scarlet,s*(5.692+u*.151),5.763,rail+.042,.141,.194,.143);
  }
  f.box(ink,0,5.504,rail,12.94,.375,.169);
  for(const y of [5.282,5.715])f.box(brass,0,y,rail,12.94,.069,.224);
  print(root,1152,36,c=>{
    c.fillStyle='#281b2a';c.fillRect(0,0,1152,36);
    for(let i=0;i<96;i++)for(const y of [2,28]){c.fillStyle='#ffdf8c';c.fillRect(2+i*12,y,7,6);}
    for(let i=0;i<32;i++){c.fillStyle=i%2?'#8d3637':'#b05243';c.fillRect(i*36+1,11,33,14);}
  },[(u,v)=>[(u-.5)*12.54,5.325+.348*v,rail+.089]]);
  const carriage=group(root,0,axle,rail+.042),seat=group(carriage,0,0,.337);
  carriage.name='Royal Box Express';
  const wheels=sides.map(s=>spool(carriage,s*.412,0,.059,.144));
  const box=new Figure(seat),lit=new Figure(seat);
  box.block(ink,0,0,-.123,1.217,.143,.149,.23);
  for(const s of sides){
    box.rod(gilt,[s*.409,.003,-.139],[s*.719,-.371,0],.034);
    box.rod(gilt,[s*.719,-.371,0],[s*.719,-1.622,0],.034);
    for(const y of [-.381,-1.619])oval(box,brass,s*.719,y,0,.077,.077,.077,8,4);
    box.block(claret,s*.559,-1.326,.077,.193,.421,.794,.105);
    box.block(scarlet,s*.559,-1.115,.078,.213,.123,.841,.187);
    for(const y of [-1.232,-1.417])bulb(lit,s*.555,y,.48,.035);
  }
  box.block(brass,0,-1.622,.092,1.594,.094,1.138,.1);
  box.block(jade,0,-1.719,.092,1.516,.138,1.066,.069);
  box.block(scarlet,0,-1.428,.088,.923,.201,.876,.122);
  box.block(claret,0,-.912,-.326,1.173,1.184,.212,.122);
  arch(box,[brass],0,-.731,-.291,.555,.053,.089);
  box.block(berry,0,-.921,-.203,.974,1.159,.126,.224);
  for(let i=-3;i<=3;i++)box.box(peach,i*.141,-.945,-.123,.012,.763,.021);
  // Butterfly popcorn lobes, exposed amber centre and two brass eyepieces.
  for(const [u,v,w,r,c] of [[0,-.988,.18,.319,0xffd779],[-.273,-.791,.192,.217,0xfff9ea],
    [.233,-.842,.193,.222,pearl],[-.089,-.574,.146,.237,0xfff8dc],[.187,-.654,.071,.174,0xffe896],
    [.031,-.708,.316,.137,opal],[-.22,-1.163,.205,.134,gilt],[.225,-1.173,.192,.128,gilt]]){
    oval(box,c,u,v,w,r,r*.928,r*.952,9,5);
  }
  for(let j=0;j<16;j++)band(box,[j%2?scarlet:pearl],1,(u,v)=>{
    const a=(j+u-.5)*PI/8,r=.275+.059*v;
    return [r*sin(a),-1.347+.242*v,.205+r*cos(a)];
  });
  box.rod(bronze,[-.16,-.96,.519],[.16,-.96,.519],.025);
  for(const s of sides)for(const [r,d,c] of [[.123,.417,ink],[.148,.587,gilt],[.115,.624,coal],[.076,.658,jade]]){
    box.rod(c,[.16*s,-.964,d],[.16*s,-.964,d+(d<.5?.181:.039)],r);
  }
  print(seat,288,72,c=>{
    c.fillStyle='#ffdc8c';c.fillRect(0,0,288,72);
    c.fillStyle='#712035';c.fillRect(4,4,280,64);
    type(c,'V • I • P',144,40,54,238,'#fff1c1');
  },[(u,v)=>[(u-.5)*.99,-1.832+v*.256,.68]]);
  finish(box,lit);finish(f,l);
  return time=>{
    // Pause at each counter while that till opens. The chair swings as it
    // starts and brakes, and both cashiers watch the distinguished passenger.
    const phase=time*.655,x=4.996*T.MathUtils.clamp(1.13*cos(phase),-1,1);
    carriage.position.x=x;
    seat.rotation.z=.073*cos(phase)-.034*sin(3*phase);
    seat.rotation.y=-.192*sin(phase);
    for(const wheel of wheels)wheel.rotation.z=-x/.144;
    for(const [i,s] of sides.entries()){
      reels[i].rotation.z=-x/.582;
      const check=T.MathUtils.smoothstep(s*cos(phase),.876,.983);
      drawers[i](check);
      ushers[i].rotation.y=Math.atan2(x-s*6.381,4.325);
      ushers[i].rotation.x=0;
    }
  };
}

// The projector lives on a projecting balcony. Its lens, reels and beam share
// one optical axis, so the beam still meets the picture from a side view.
function projection(root,screen){
  const base=new Figure(root),x=0,y=7.286,z=-3.308;
  // Stand on the rear centre of the lower gallery, between the two rails.
  drum(base,ink,x,5.649,z,.55,.17,.42,20);
  drum(base,bronze,x,5.8,z,.41,1.072,.217,12);
  drum(base,brass,x,6.84,z,.35,.11,.35,16);
  base.finish();
  const g=group(root,x,y,z),f=new Figure(g),l=new Figure(g);
  g.name='Palace projector';
  const aim=new T.Vector3(-x,4.704-y,screen-z);
  const length=aim.length();
  g.rotation.order='YXZ';g.rotation.y=Math.atan2(aim.x,aim.z);g.rotation.x=-Math.asin(aim.y/length);
  f.block(ink,0,0,0,.777,.764,1.291,.134);
  f.block(bronze,-.392,0,-.05,.061,.674,1.041,.06);
  f.block(coal,-.429,0,-.05,.032,.599,.917,.044);
  for(let j=-3;j<=3;j++)f.box(brass,-.454,.069,j*.093,.036,.236,.034);
  const reels=[];
  for(const s of sides){
    const mount=group(g,-.175,.792,s*.558,-PI/2);
    f.rod(bronze,[0,.189,0],[0,.792,s*.558],.053);
    f.rod(ink,[-.213,.792,s*.558],[.198,.792,s*.558],.069);
    reels.push(spool(mount,0,0,0,.509));
  }
  for(const [v,r,d,c] of [[.587,.262,.187,brass],[.744,.207,.257,coal],[.977,.253,.111,gilt]]){
    f.rod(c,[0,0,v],[0,0,v+d],r,r,16);
  }
  f.rod(coal,[0,0,1.087],[0,0,1.114],.221);
  oval(l,0xfff8be,0,0,1.129,.171,.171,.079,12,6);
  finish(f,l);lampGlow(g,[[0,0,1.162,.411]]);
  const reach=length-1.26;
  const cone=new T.CylinderGeometry(1.369,.143,reach,24,1,true);
  cone.rotateX(PI/2);cone.translate(0,0,1.151+reach/2);
  const beam=new T.Mesh(cone,localMaterial(new T.ShaderMaterial({
    blending:T.AdditiveBlending,transparent:true,depthWrite:false,side:T.FrontSide,
    uniforms:{intensity:{value:1}},
    vertexShader:`
      varying float travel;
      varying vec3 ray,radial;
      void main(){
        vec4 q=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*q;
        ray=-q.xyz;
        radial=normalMatrix*normal;
        travel=uv.y;
      }`,
    fragmentShader:`
      varying float travel;
      varying vec3 ray,radial;
      uniform float intensity;
      void main(){
        float glow=pow(max(0.,dot(normalize(ray),normalize(radial))),1.58);
        float gain=(.44+.56*exp(-4.*travel))*(1.-smoothstep(.67,1.,travel));
        gl_FragColor=vec4(1.,.708,.33,glow*gain*intensity);
      }`
  })));
  beam.name='Light from projection booth';g.add(beam);
  let spin=0,last=0;
  return (t,showing)=>{
    spin+=(t-last)*(showing?2.46:.64);last=t;
    for(const reel of reels)reel.rotation.z=spin;
    beam.material.uniforms.intensity.value=(showing?.052:.14)*(1+.039*cos(t*27));
  };
}
export function* dressHouse(root,screen,usher){
  const house=yield* salon(root,usher);
  yield;
  reverse(root);
  yield;
  const project=projection(root,screen);
  return (time,showing)=>{project(time,showing);house(time,showing);};
}
