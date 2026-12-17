import {schoolFade} from './reef-fade.js?v=75';
import {flipper,bandedFish} from './marine.js?v=73';
import {portalCut} from './city-plan.js?v=69';
import * as T from '../vendor/three.module.min.js';
import { mobile } from './mobile.js?v=43.6';
import { lake, clearanceAt } from './track.js?v=13';
import { coast, shorePoint, ribbon, margin, segments, strata } from './land.js?v=43.6';
import {sitesClear} from './tideways.js?v=45';
import { buildReef, oceanLife, escape, sandWalk, snorkeller } from './reef.js?v=57';
import { hatch } from './passage.js?v=45';
import { otters } from './otters.js?v=54';
import {floatBear} from './float-bear.js';
import { Figure,polarCoat } from './menagerie.js?v=54';

const {sin,cos,PI,atan2}=Math, tau=PI*2;
const vec=(...p)=>new T.Vector3(...p);
const mat=color=>new T.MeshLambertMaterial({color,side:T.DoubleSide});
const rock=new T.DodecahedronGeometry(1,0);
const paddle=new T.SphereGeometry(1,14,9);
function add(parent,object,x=0,y=0,z=0) {
  object.position.set(x,y,z);
  parent.add(object);
  return object;
}
function shape(parent,geometry,finish,point,scale=[1,1,1]) {
  const body=add(parent,new T.Mesh(geometry,finish),...point);
  body.scale.set(...scale);
  return body;
}
// One continuous skin from the curled tail through the egg-shaped ribcage
// to the throat. Rotate each elliptical slice as the neck rises.
function lakeSerpent() {
  // z, height, radius across, radius through the back, tilt
  const sections=[
    [-16,5.6,0,0,-1.34],[-15.72,4.41,.49,.58,-1.04],[-14,2.3,1.32,1.16,-.48],
    [-11,.86,2.21,1.83,-.12],[-8.3,.15,3.85,3.37,0],[-5,0,5.55,5.18,0],
    [-1.6,0,6.23,5.94,0],[1.36,0,5.98,5.74,0],[4.36,.1,4.8,4.65,.15],
    [6.44,.88,3.28,3.14,.61],[7.31,3.14,1.99,1.83,1.34],
    [7.25,6.45,1.51,1.48,1.7],[6.43,10.87,1.22,1.25,1.68],
    [6.05,15.2,1.07,1.08,1.54],[6.47,18.33,.98,1.04,1.18],[7.98,20,.88,.91,.32]
  ];
  const curve=(i,j,k)=>new T.CatmullRomCurve3(sections.map(p=>vec(p[i],p[j],p[k])),false,'catmullrom');
  const path=curve(0,1,4),radii=curve(2,3,0),slices=(sections.length-1)*4,sides=32;
  const xyz=[],uv=[],faces=[];
  for(let i=0;i<=slices;i++){
    const t=i/slices, {x:z,y,z:tilt}=path.getPoint(t),r=radii.getPoint(t);
    for(let j=0;j<=sides;j++){
      const u=j/sides,a=tau*(u-.5),h=r.y*cos(a);
      xyz.push(r.x*sin(a),y+h*cos(tilt),z-h*sin(tilt));
      uv.push(t,u);
      if(i&&j){
        const d=i*(sides+1)+j,b=d-sides-1;
        faces.push(b-1,d-1,d,b-1,d,b);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(faces);
  geo.computeVertexNormals();
  // The UV seam runs along the stomach. Paint the markings directly onto
  // the skin so their silhouette stays smooth even at the waterline.
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=512;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#31ac89';ctx.fillRect(0,0,1024,512);
  ctx.fillStyle='#ffe29f';
  for(const side of [-1,1]){
    ctx.beginPath();
    for(let i=0;i<=128;i++){
      const x=i*8,w=256-96*T.MathUtils.smoothstep(x,105,343)+31*T.MathUtils.smoothstep(x,485,763);
      ctx.lineTo(x,256+side*w);
    }
    ctx.lineTo(1024,256+256*side);ctx.lineTo(0,256+256*side);ctx.fill();
  }
  ctx.fillStyle='#177b69';
  for(const [x,y,w,h] of [[209,0,10,24],[289,-28,18,18],[318,48,11,14],
    [386,6,41,28],[448,-59,15,17],[491,47,25,20],[547,-13,11,12],
    [593,68,13,22],[672,-65,12,27],[774,79,15,34],[842,-49,9,24]]){
    ctx.beginPath();ctx.ellipse(x,256+y,w,h,0,0,tau);ctx.fill();
  }
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  return new T.Mesh(geo,new T.MeshLambertMaterial({map,side:T.DoubleSide}));
}

// Both swimmers have a moving body frame. Ease the head back to its swim
// cycle as the rider passes behind, without turning the whole animal around.
function watchRider(head,reach,turn,up,down) {
  head.name='Head';
  const aim=vec();
  let yaw=0,pitch=0;
  return (dt,visitor,idlePitch,idleYaw,roll)=>{
    if(!dt || !visitor) {
      pitch=idlePitch;yaw=idleYaw;
    } else {
      const body=head.parent;
      body.worldToLocal(aim.copy(visitor)).sub(head.position);
      const a=Math.atan2(aim.x,aim.z);
      const b=Math.atan2(-aim.y,Math.hypot(aim.x,aim.z));
      const {smoothstep,clamp,damp,lerp}=T.MathUtils;
      const weight=(1-smoothstep(aim.length()*body.scale.x,reach*.53,reach))
        *(1-smoothstep(Math.abs(a),1.96,2.94));
      yaw=damp(yaw,lerp(idleYaw,clamp(a,-turn,turn),weight),5.6,dt);
      pitch=damp(pitch,lerp(idlePitch,clamp(b,-up,down),weight),6.2,dt);
    }
    head.rotation.set(pitch,yaw,roll,'YXZ');
  };
}

function swimmer(parent,size=2.93) {
  const bear=add(parent,new T.Group());
  bear.name='Polar bear';
  bear.scale.setScalar(size);
  const snow=0xfff9e7, paw=0xf2e7c9, black=0x292533;
  const body=new Figure(bear);
  body.barrel(snow,[[-1.51,-.04,.23,.27],[-1.4,-.23,.39,.712],[-1.15,-.422,.501,1.01],
    [-.77,-.51,.51,1.122],[-.33,-.543,.52,1.17],[.15,-.495,.554,1.134],
    [.49,-.426,.57,1.027],[.77,-.312,.543,.85],[1.07,-.162,.485,.648],[1.3,-.13,.409,.53]],16);
  body.barrel(snow,[[-1.627,.145,.224,.107],[-1.57,.094,.3,.223],[-1.365,.046,.334,.31]],8);
  const head=add(bear,new T.Group(),0,.17,1.09);
  const face=new Figure(head);
  face.face(snow,[[-.2,-.279,.29,.526],[-.034,-.313,.353,.67],[.183,-.326,.357,.68],
    [.351,-.297,.319,.618],[.445,-.261,.245,.539],[.556,-.2,.173,.431],
    [.692,-.179,.119,.361],[.812,-.153,.091,.309],[.867,-.09,.033,.218]],12,
    {row:4,y:.055,h:.038,d:.036,rim:0x51413c,pupil:.85});
  face.barrel(black,[[.73,.036,.102,.195],[.81,-.014,.135,.267],[.876,-.046,.1,.248],[.909,.017,.079,.128]],10);
  const feet=[];
  for(const s of [-1,1]){
    face.upright(snow,[[.18,.036,.084,.075,s*.205],[.287,.046,.115,.102,s*.217],
      [.36,.033,.089,.074,s*.236],[.397,.018,.043,.036,s*.24]],10);
    face.rod(0x96867e,[s*.227,.31,.106],[s*.237,.323,.138],.069,.051,10);
    for(const fore of [false,true]){
      const shoulder=add(bear,new T.Group(),s*.348,-.15,fore?.61:-.92);
      const leg=new Figure(shoulder);
      leg.upright(snow,[[-.742,-.171,.08,.085],[-.657,-.163,.148,.167],[-.491,-.126,.178,.21],
        [-.253,-.085,.222,.26],[-.052,-.021,.25,.314],[.158,.02,.226,.256],[.343,.025,.136,.161]],12);
      const wrist=add(shoulder,new T.Group(),0,-.62,-.16);
      const flipper=new Figure(wrist);
      flipper.upright(snow,[[-.516,.077,.129,.135],[-.414,.047,.14,.14],
        [-.262,.012,.128,.123],[-.084,0,.151,.16],[.044,0,.15,.15],[.129,0,.088,.085]],10);
      flipper.barrel(paw,[[-.074,-.534,-.425,.163],[.029,-.601,-.369,.295],
        [.181,-.606,-.397,.345],[.316,-.607,-.415,.364],[.423,-.599,-.465,.277],[.45,-.544,-.504,.155]],10);
      for(let i=-1;i<=1;i++)flipper.rod(black,[i*.091,-.555,.398],[i*.091,-.567,.469],.023,.009);
      leg.finish();flipper.finish();
      feet.push({shoulder,wrist,s,fore});
    }
  }
  body.finish();face.finish();
  const drift=vec();
  const watch=watchRider(head,35,.82,.48,.49);
  return (t,dt,visitor)=>{
    const a=t*.43+.49;
    const stroke=t*3.82;
    if(visitor){
      bear.position.set(15+7.6*cos(a),-16.43+.46*sin(2*a)+.14*cos(stroke),18+5.77*sin(a));
      escape(bear.position,drift,visitor,9,dt,4);bear.position.add(drift);
    }
    bear.rotation.set(-.079*cos(2*a),visitor?-a:0,.086*sin(stroke),'YXZ');
    watch(dt,visitor,.09*cos(stroke),-.23+.123*cos(a),0);
    for(const {shoulder,wrist,s,fore} of feet) {
      const phase=stroke+(s<0?PI:0)+(fore?0:PI+.45);
      shoulder.rotation.set((fore?-.19:1.06)+(fore?.85:.44)*sin(phase),0,s*(.25+.16*cos(phase)));
      wrist.rotation.x=(fore?.38:.18)+.49*cos(phase-.56);
    }
  };
}

function floatingBear(parent){
  const float=add(parent,new T.Group());
  float.name='Polar bear in a swim ring';
  float.scale.setScalar(1.62);
  const paddle=floatBear(float,polarCoat.coat,polarCoat.ball);
  let ox=0,oz=0;
  return (t,dt,p,bird)=>{
    const x=68+4.23*sin(.157*t),z=30+1.65*cos(.214*t);
    const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
    const push=bird?0:Math.min(2.35,Math.max(0,5.7-Math.hypot(d,p.y-lake.level)))/Math.max(d,.1);
    ox=T.MathUtils.damp(ox,push*dx,2.2,dt);
    oz=T.MathUtils.damp(oz,push*dz,2.2,dt);
    float.position.set(x+ox,lake.level+.085+.091*sin(2.2*t),z+oz);
    float.rotation.set(.043*sin(2.2*t),.72*sin(.34*t),.071*cos(1.81*t),'YXZ');
    paddle(t);
  };
}

// Sweep soft elliptical sections from the nape to the snout. Share
// vertices around each ring to keep the cheek and jaw normals continuous.
function snout(head,color,profile){
  const axis=new T.CatmullRomCurve3(profile.map(([z,y,w])=>vec(z,y,w)),false,'catmullrom');
  const depth=new T.CatmullRomCurve3(profile.map(([z,y,,h])=>vec(z,y,h)),false,'catmullrom');
  const vertices=[],faces=[],steps=(profile.length-1)*4,n=32;
  for(let i=0;i<=steps;i++){
    const {x:z,y,z:w}=axis.getPoint(i/steps),h=depth.getPoint(i/steps).z;
    for(let j=0;j<n;j++){
      vertices.push(w*sin(j*tau/n),y+h*cos(j*tau/n),z);
      if(i){
        const a=(i-1)*n+j,b=(i-1)*n+(j+1)%n;
        faces.push(a,a+n,b,b,a+n,b+n);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setIndex(faces);geo.computeVertexNormals();
  head.add(new T.Mesh(geo,mat(color)));
}

function nessie(parent,merge,[x,y,z,yaw]=[67,lake.level-3.89,-5,.94]) {
  const beast=add(parent,new T.Group(),x,y,z);
  beast.name='Nessie';
  beast.rotation.y=yaw;
  const jade=mat(0x279e82);
  beast.add(lakeSerpent());
  const head=add(beast,new T.Group(),0,20,8);
  head.scale.setScalar(.71);
  const paddles=[];
  snout(head,0x31ac89,[[-1.72,0,0,0],[-1.39,.11,1.16,1.17],[-.43,.22,1.79,1.77],
    [.62,.24,1.89,1.81],[1.49,.14,1.75,1.59],[2.6,-.24,1.42,1.11],
    [3.98,-.32,1.216,.917],[4.55,-.37,.795,.701],[4.82,-.4,0,0]]);
  // Hinge the lower jaw behind the cheek. Both lips turn with the head.
  const jaw=add(head,new T.Group(),0,-1,.89),chin=add(jaw,new T.Group(),0,1,-.89);
  jaw.name='Yawning jaw';
  snout(chin,0xffdf92,[[.26,-1.03,0,0],[1.12,-1.16,1,.432],[2.14,-1.22,1.324,.41],
    [3.82,-1.21,1.144,.378],[4.51,-1.14,.786,.28],[4.76,-1.067,0,0]]);
  const dot=new T.SphereGeometry(1,14,10),black=mat(0x192e30),eyes=[];
  const mouth=mat(0x6a2733);
  const inside=shape(chin,dot,mouth,[0,-.976,2.83],[1.09,.198,1.715]);
  const tongue=shape(chin,dot,mat(0xeb8086),[0,-.837,3.28],[.762,.135,1.092]);
  for(const s of [-1,1]){
    eyes.push(shape(head,dot,black,[s*1.733,.56,1.25],[.142,.211,.213]));
    shape(head,dot,black,[s*.652,.387,4.16],[.112,.094,.151]);
    for(const front of [true,false]){
      // Put the socket inside the ribs so the blade stays attached as it turns.
      const joint=add(beast,new T.Group(),s*3.49,-1.22,front?3.69:-4.52);
      joint.name=front?'Front flipper':'Rear flipper';
      shape(joint,paddle,jade,[s*2.85,0,0],[4.08,.76,1.75]);
      paddles.push({joint,s,front});
    }
  }
  merge?.(beast,new Set([head,...paddles.map(p=>p.joint)]));
  const watch=watchRider(head,48,1.13,.57,.68);
  return (t,dt,visitor)=>{
    beast.rotation.y=yaw+.065*sin(t*.62);
    beast.position.y=y+.32*sin(t);
    // Pull down and back, then turn the blade edge-on for the slower return.
    // The hind pair follows the front pair by part of a stroke.
    const beat=t*2.65+.21*sin(t*.81);
    for(const {joint,s,front} of paddles){
      const phase=beat-(front?0:.94)+s*.09;
      const a=phase+.22*(1-cos(phase));
      const sweep=front?.23-.63*cos(a):.36-.42*cos(a);
      const dip=.29+(front?.48:.35)*sin(a);
      joint.rotation.set(.12-.46*sin(a-.36),s*sweep,-s*dip,'YZX');
    }
    const phase=(t+20.4)%29;
    const open=T.MathUtils.smoothstep(phase,0,1.43)*(1-T.MathUtils.smoothstep(phase,2.33,3.68));
    const stretch=T.MathUtils.smoothstep(phase,0,1.91)*(1-T.MathUtils.smoothstep(phase,2.37,4.26));
    jaw.rotation.x=.51*open;
    inside.visible=tongue.visible=open>.03;
    for(const eye of eyes)eye.scale.y=.211*(1-.91*stretch);
    watch(dt,visitor,.23+.119*cos(t*.91),.25+.44*sin(t*.72),.067*sin(t));
    head.rotation.x-=.324*stretch;
  };
}

function reefFish(parent,swatch) {
  const school=add(parent,new T.Group());
  const m=new Figure(school);
  const cream=0xffedaf;
  bandedFish(m,swatch,cream,[[-.83,0,.082,.086],[-.639,0,.12,.119],[-.505,.01,.258,.216],
    [-.435,.018,.363,.29,1],[-.33,.022,.463,.377,1],[-.264,.024,.501,.42],
    [-.039,.027,.54,.483],[.198,.018,.503,.48],[.25,.012,.487,.471,1],[.363,.007,.442,.441,1],
    [.404,.006,.415,.426],[.557,.018,.358,.4],[.699,.014,.262,.329],
    [.804,-.015,.14,.196],[.853,-.026,.063,.091]],10,
    {row:11,y:.067,h:.038,d:.038});
  for(const s of [-1,1]){
    flipper(m,swatch,s,[[.153,.015,.2,.02,.056],[.226,-.026,.118,.075,.121],
      [.272,-.064,-.007,.077,.129],[.291,-.097,-.154,.024,.044]],6);
  }
  m.upright(swatch,[[.309,-.045,.083,.423],[.508,-.072,.067,.379],
    [.597,-.135,.04,.273],[.629,-.254,.017,.079]],6,[1]);
  m.upright(swatch,[[-.396,-1.166,.012,.028],[-.34,-1.113,.026,.094],[-.188,-.979,.038,.164],
    [0,-.861,.057,.187],[.191,-.97,.042,.171],[.362,-1.13,.025,.091],[.408,-1.181,.013,.029]],6);
  m.finish();
  return school;
}

// Flexible wings, a pale belly and paired cephalic lobes give the rays
// distinct silhouettes from above, below and from the front seat.
function manta(root,x,y,z,size,phase) {
  const off=vec();
  const ray=add(root,new T.Group());
  ray.name='Reef manta';
  const m=new Figure(ray),blue=0x213e71,pale=0xa7ede1,sky=0x4796b3;
  m.face((row,u,v)=>v>.22?pale:blue,[[-1.84,-.037,.067,.155],[-1.52,-.109,.173,.524],
    [-1.117,-.199,.249,1.126],[-.68,-.286,.311,1.562],[.108,-.331,.378,1.92],
    [.659,-.28,.354,1.91],[1.07,-.243,.285,1.733],[1.275,-.199,.236,1.661],[1.446,-.126,.107,1.237]],16,
    {row:7,y:.054,h:.039,d:.041,iris:0x121727});
  m.sweep(blue,[[0,0,-1.56,.097],[0,.04,-2.36,.053],[0,.103,-3.41,.025],[0,.16,-3.9,.01]]);
  const wings=[];
  for(const s of [-1,1]){
    m.barrel((row,u,v)=>v>.14?pale:sky,[[1.014,-.131,.17,.339,s*.598],[1.276,-.167,.157,.357,s*.584],
      [1.535,-.134,.139,.34,s*.622],[1.811,-.082,.095,.234,s*.654],[2.008,.009,.112,.138,s*.747],[2.066,.061,.11,.082,s*.784]],10);
    const wing=add(ray,new T.Group(),s*.655,0,0);
    const f=new Figure(wing);
    flipper(f,([x],u,v)=>v<-.18?pale:s*u>.72||x>2.74?sky:blue,s,
      [[-.325,0,.06,.264,1.27],[.038,.001,.094,.261,1.176],[.34,.011,.089,.236,1.066],
        [.854,.026,.07,.192,.875],[1.36,.052,.074,.146,.673],[1.921,.092,.086,.114,.46],
        [2.461,.134,.118,.077,.276],[2.942,.182,.168,.047,.143],[3.232,.257,.188,.018,.041]],12);
    f.finish();wings.push({wing,s});
  }
  m.finish();ray.scale.setScalar(size);
  return (t,dt,p,clearWhales)=>{
    const a=t*.26+phase;
    ray.position.set(x+7*cos(a),y+1.3*sin(a*2.4),z+5*sin(a));
    if(p){
      escape(ray.position,off,p,11,dt,3*phase);ray.position.add(off);
      clearWhales(ray.position,y,4*size,1.84*size);
    }
    ray.rotation.set(-.06*cos(a),Math.atan2(-7*sin(a),5*cos(a)),.135,'YXZ');
    for(const {wing,s} of wings)wing.rotation.z=s*.446*sin(t*1.74+phase);
  };
}

function jelly(root,x,y,z,size,k){
  const pod=add(root,new T.Group(),x,y,z);
  const m=new Figure(pod);
  const suit=[0xff8367,0x62e7da,0xb391fb][k%3];
  m.surface(([y])=>y<.074?0xffefbc:suit,32,[[.06,1.19,.092],[.039,1.35,.094],
    [.091,1.41,.089],[.286,1.399,.034],[.565,1.277,0],[.808,1.04,0],[.985,.753,0],
    [1.112,.377,0],[1.152,.114,0]],([h,r,w],u,v,i)=>[u*r,h+w*cos((i??0)*PI*.5),v*r]);
  for(let j=0;j<8;j++){
    const a=PI*j/4,u=cos(a),v=sin(a),len=2.35+.52*(k%3)+.213*cos(j*PI);
    m.sweep(([[,y]])=>y<-.52*len?0xffefbc:suit,[[1.103*u,.124,1.103*v,.125],
      [u,-len*.18,v,.09],[.797*u,-len*.362,.797*v,.079],[.765*u,-len*.51,.765*v,.073],
      [.84*u,-len*.598,.84*v,.063],[1.175*u,-len*.81,1.175*v,.044],[1.214*u,-len,1.214*v,.017]],6);
  }
  m.finish();
  const off=vec();
  return (t,dt,p,clearWhales)=>{
    const a=t*1.65+k;
    pod.scale.set(size*(1+.123*cos(a)),size*(1-.13*cos(a)),size*(1+.123*cos(a)));
    pod.position.set(x+.8*cos(a*.29),y+1.38*sin(a*.5),z+.86*sin(a*.52));
    if(p){
      escape(pod.position,off,p,6,dt,k);pod.position.add(off);
      clearWhales(pod.position,y,size*1.82,size*3.95);
    }
    pod.rotation.z=.12*sin(a*.48);
  };
}

// A small number of broad blades, shelf corals and anemones break up the
// sand. The details share the habitat's batched vertex-colour material.
function tidePool(plant,i) {
  const f=new Figure(plant);
  if(i%7===1){
    for(let n=0;n<4;n++){
      const x=cos(n*4)*1.13,z=sin(n*4)*1.12,y=1+n*.67;
      f.rod(0xd7635e,[x*.39,.38,z*.39],[x,y,z],.35,.48,6);
      f.rod(0xfe9073,[x,y,z],[x,y+.32,z],.32,1.61,10);
      f.rod(0xffd685,[x,y+.32,z],[x,y+.397,z],1.61,1.41,10);
    }
  }else {
    // Short wax anemones with a dark throat and two rings of bent tentacles.
    const c=[0xc25a56,0x6987b1,0x854967][i%3];
    for(let n=0;n<17;n++){
      const a=n*2.4,r=n<10?1.51:.81,h=2.12+.89*cos(n*19.7+i)+.71*(n>=10);
      const joint=[r*.79*sin(a),1.79,r*.79*cos(a)];
      const tip=[r*1.39*sin(a+.28),h+.54,r*1.39*cos(a+.28)];
      f.rod(c,[sin(a)*.49,.77,.49*cos(a)],joint,.25,.19,5);
      f.rod(n%3?0xf19673:0xf9cb88,joint,tip,.19,.078,5);
    }
    f.rod(0x754456,[0,.62,0],[0,1.49,0],.26,.7,8);
  }
  f.finish();
}
// A stony fan branches in one plane.
function reefFan(plant,seed){
  const f=new Figure(plant);
  const c=[0xf25569,0xe89b37,0xe57192][seed%3];
  const branch=(a,angle,len,r,depth)=>{
    const b=[a[0]+sin(angle)*len,a[1]+cos(angle)*len,a[2]+.19*sin(angle*5+seed)];
    f.rod(c,a,b,r,r*.68,5);
    if(!depth)return;
    const fork=.33+.15*cos(5*angle+seed);
    branch(b,angle*.83-fork,len*.72,r*.69,depth-1);
    branch(b,angle*.83+fork,len*.78,r*.72,depth-1);
  };
  branch([0,0,0],.15*sin(seed),1.83,.28,4);
  f.finish();
}

// The same animals can perform on a local stage without an approaching
// submarine or depth constraints from the lake.
export const lagoonCast={nessie,swimmer,manta,jelly,starfish,reefFish};
function starfish(parent,x,z,a,size,colour,y=lake.floor+.047){
  const f=new Figure(add(parent,new T.Group(),x,y,z));
  const arm=[1.51,.87,.652,.536,.5,.536,.652,.87];
  f.surface(([y])=>y>.27?0xffd684:colour,40,[[.008,.92],[.035,1],[.126,.956],[.219,.77],[.279,.51],[.337,.213]],
    ([y,k],u,v,i=0)=>{
      const r=k*size*(k<.52?.589:arm[i%8]);
      return [(u*cos(a)-v*sin(a))*r,size*y*(1-.51*k*(arm[i%8]- .48)),(v*cos(a)+u*sin(a))*r];
    });
  f.finish();
}

// Each blade is a single indexed surface. The rib, rolled shoulder and
// pale growing edge share vertices, including one common tip. No decals.
function seaGarden(){
  const clock={value:0};
  const leaf=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
  leaf.customProgramCacheKey=()=>'sea-current';
  leaf.onBeforeCompile=shader=>{
    shader.uniforms.seaTime=clock;
    shader.vertexShader='attribute vec3 tide; uniform float seaTime;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>',`#include <begin_vertex>
        transformed.xz += vec2(tide.x*sin(seaTime)+tide.y*cos(seaTime),
          .42*(tide.x*cos(seaTime)-tide.y*sin(seaTime)))*tide.z;`);
  };
  function grow(plant,kind,seed){
    const giant=kind===7,low=kind===4,fern=kind===5,thin=kind===6;
    plant.name=giant?'Kelp beds':low?'Sea lettuce':fern?'Feather weed':thin?'Eelgrass':'Ribbon kelp';
    const f=new Figure(plant),flex=[],tint=new T.Color();
    f.indices=[];
    // Vertices along a row run from one margin to the other. For the
    // smaller fronds the middle row alone carries the fold.
    function blade(n,point,root,tip,wide=false){
      const cols=wide?[-1,-.13,0,.13,1]:[-1,0,1];
      const base=new T.Color(root),bud=new T.Color(tip),stride=cols.length;
      const phase=seed*.71+flex.length*.005;
      for(let i=0;i<=n;i++){
        const t=i/n,start=f.xyz.length/3;
        for(const u of i===n?[0]:cols){
          const p=point(t,u);
          f.xyz.push(...p);
          tint.copy(base).lerp(bud,.06+.94*t**1.45);
          if(!u)tint.lerp(bud,wide?.31:.135);
          else if(Math.abs(u)===1)tint.multiplyScalar(.97+.09*u);
          f.rgb.push(tint.r,tint.g,tint.b);
          const height=p[1]/(giant?21:6),a=phase-3.2*height;
          flex.push(cos(a),sin(a),(giant?1.47:.27)*height*height);
        }
        if(!i)continue;
        for(let j=0;j<stride-1;j++){
          const a=start-stride+j,b=start+j;
          if(i===n)f.indices.push(a,a+1,start);
          else f.indices.push(a,a+1,b,b,a+1,b+1);
        }
      }
    }
    const count=giant?4+seed%4:low?9:fern?4:thin?12:5;
    for(let j=0;j<count;j++){
      const a=seed*1.82+j*2.4,dx=cos(a),dz=sin(a),rank=j/count;
      const local=(r,y,w)=>[dx*r-dz*w,y,dz*r+dx*w];
      if(low){
        const span=2.78-1.86*rank;
        blade(mobile?6:8,(t,u)=>{
          const w=(.13+.72*sin(PI*t)**.57)*(1-.29*rank);
          const wave=.081*sin(14*t+u*2+a)*u*u;
          return local(.09+span*t,.64+(.46+rank*2.29)*t+(.92-.33*rank)*sin(PI*t)+w*(.22*u*u+wave),u*w);
        },seed%2?0x146545:0x086756,j%3?0x98cf59:0x59dda0);
      }else if(fern){
        const h=4.15+1.79*sin(a)**2;
        const axis=(t,w)=>local(.24+1.85*t*t+.11*sin(5*t+a),t*h,w);
        blade(9,(t,u)=>axis(t,u*(.081-.05*t)),0x186c59,0x76c96c);
        for(let k=0;k<6;k++)for(const s of [-1,1]){
          const b=.23+k*.111+s*.019,len=.84*sin(b*PI);
          blade(3,(t,u)=>{
            const p=axis(b+.163*t*t+u*(.006+.042*sin(PI*t)),s*(.018+len*t));
            p[2]+=.17*t*sin(a+k)+.039*(1-u*u)*sin(t*PI);
            return p;
          },0x208668,k%2?0x6bd396:0x9acd6e);
        }
      }else if(thin){
        blade(6,(t,u)=>{
          const p=local(.58+1.23*t,(2.83+2.74*sin(a)**2)*t,u*(.121+.043*sin(a))*(1-.58*t));
          p[0]+=1.12*t*t+.24*sin(6*t+a);p[2]+=.22*sin(4*t+a)+.046*u*u;
          return p;
        },0x11685d,j%3?0x58c798:0xb0ca62);
      }else{
        const h=(giant?19.7+3.67*sin(3.4*seed):6.81+.49*cos(seed))*(1-.54*rank);
        const width=(giant?1.27:.654)*(1+.21*cos(a));
        const reach=giant?1.2+j*.92:.38+j*.49;
        blade(giant?(mobile?15:21):(mobile?10:14),(t,u)=>{
          const w=width*(.082+.918*sin(PI*t)**.69)*(1+.082*cos(18*t+a));
          const twist=.61*sin(4*t+a)+.41*t;
          const roll=w*(.28*u*u+.082*u*u*sin(19*t+a+u)+.061*(1-Math.abs(u)));
          const lean=.17+reach*t**1.42+.049*h*sin(6*t+a)*t;
          return local(lean+roll*cos(twist)+w*u*sin(twist),
            t*h-.069*h*t**7+.094*w*u*sin(13*t+a),w*u*cos(twist)-roll*sin(twist)+.047*h*sin(6*t+a));
        },j%2?0x086050:0x09566a,[0x5bd196,0x9ac961,0x41c5aa][j%3],true);
      }
    }
    const mesh=f.finish().children.at(-1);
    mesh.geometry.setAttribute('tide',new T.Float32BufferAttribute(flex,3));
    mesh.material=leaf;
  }
  return {grow,sway:t=>{clock.value=t*.78;}};
}

// The top of the basin stays visible from the miniature and above the lake.
// Use a calm, unbroken patch of colour above the moving swimmers.
export function buildLagoon(scene,merge) {
  const root=add(scene,new T.Group());
  root.name='Polar Lagoon';
  const {x,z,rx,rz,level,floor}=lake;
  const mist={value:new T.Color(0x55d7d4)};
  const water=new T.ShaderMaterial({
    side:T.DoubleSide, transparent:true,depthWrite:false,
    uniforms:{mist,depth:{value:0},cover:{value:0},night:{value:0},swimmer:{value:new T.Vector3(0,1e4,0)}},
    vertexShader:`varying vec3 place;
      void main(){vec4 p=modelMatrix*vec4(position,1.);
        place=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`varying vec3 place;uniform float depth,cover,night;uniform vec3 mist,swimmer;
      void main(){
        vec2 p=place.xz;
        ${portalCut('p',15,44)}
        float edge=clamp(length((p-vec2(72.,6.))/vec2(41.5,36.)),0.,1.);
        vec3 c=mix(vec3(.008,.35,.71),vec3(.054,.73,.79),edge*.91);
        c=mix(c,vec3(.45,.94,.91),depth*.63);
        c*=mix(vec3(1.),vec3(.34,.46,.73),night);
        c=mix(c,mist,depth*smoothstep(31.,112.,distance(place,cameraPosition)));
        // A clear view overhead, with more colour at grazing angles.
        // Keep the familiar top surface from the island and toy camera.
        vec3 ray=place-cameraPosition;
        float up=clamp(ray.y/max(length(ray),.001),0.,1.);
        // Diffuse the deeper northern shelf when looking down from the bank.
        // Looking up from a dive still shows the clear glass and its traffic.
        float shelf=1.-smoothstep(6.,23.,abs(place.z+22.));
        float alpha=ray.y>0. ? mix(.44,.14,smoothstep(0.,.77,up)) : mix(.74,.946,shelf);
        // A swimmer straddles the surface. Clear just the foreground
        // water between the lens and the swimmer, preserving the distant
        // shelf and the view from the bank and above the island.
        vec3 delta=swimmer-cameraPosition;
        float along=dot(delta,ray)/max(dot(ray,ray),.001);
        float radius=length(delta-max(.0,along)*ray);
        float clear=(1.-smoothstep(.85,1.62,radius))*smoothstep(.74,1.,along);
        alpha=mix(alpha,min(alpha,.15),clear);
        gl_FragColor=vec4(c,mix(alpha,1.,cover));
        #include <colorspace_fragment>
      }`,
  });
  // One connected volume reaches the whole underside of the island. Only
  // its top is occluded by the meadow when viewed from above.
  function cap(y,pad,finish) {
    const geo=new T.CircleGeometry(1,segments);
    const pos=geo.attributes.position;
    pos.setXYZ(0,coast.x,y,coast.z);
    for(let i=0;i<=segments;i++)pos.setXYZ(i+1,...shorePoint(tau*i/segments,false,pad,y));
    geo.computeVertexNormals();
    return shape(root,geo,finish,[0,0,0]);
  }
  const surface=cap(level,-1.04,water);
  surface.renderOrder=2;
  const habitat=add(root,new T.Group());
  const h=level-floor;
  const wall=new T.ShaderMaterial({
    uniforms:{mist,night:water.uniforms.night,inside:water.uniforms.depth},
    transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`varying vec3 p;
      void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 p; uniform vec3 mist; uniform float inside,night;
      void main(){
        float f=smoothstep(-63.4,-9.4,p.y);
        vec3 c=mix(vec3(.006,.10,.27),vec3(.024,.68,.76),f);
        c+=.034*f*smoothstep(.56,.94,sin(p.x*.22+p.z*.094+sin(p.y*.1)));
        c*=mix(vec3(1.),vec3(.29,.34,.69),night);
        gl_FragColor=vec4(mix(c,mist,inside),mix(.63-.24*f,1.,inside));
        #include <colorspace_fragment>
      }`,
  });
  const curtain=ribbon(root,wall,[false,-1,level],[false,-5,floor-.05]);
  curtain.renderOrder=1;
  const plinth=floor-26;
  strata(root,false,floor,plinth);
  ribbon(root,mat(0x634740),[false,-5.9,plinth],[false,-7.25,plinth-1.1]);
  const bed=mat(0xdbc39c);
  bed.userData.sand=true;
  // Fan the sand out from the shaft rather than covering it with a disc.
  const sand=new T.RingGeometry(1,2,segments);
  const vertices=sand.attributes.position;
  for(let i=0;i<=segments;i++){
    const pt=shorePoint(tau*i/segments,false,-5,floor);
    const a=atan2(pt[2]-hatch.z,pt[0]-hatch.x);
    vertices.setXYZ(i,hatch.x+hatch.r*cos(a),floor,hatch.z+hatch.r*sin(a));
    vertices.setXYZ(i+segments+1,...pt);
  }
  sand.computeVertexNormals();
  shape(root,sand,bed,[0,0,0]);
  function addKeel(){
    const rock=new Figure(root);
    const edge=(scale,depth,n)=>Array.from({length:n},(_,i)=>{
      const a=tau*i/n,[px,,pz]=shorePoint(a,false,-7.25);
      const fault=scale*(1-scale)*(4*sin(7*a)+2*cos(17*a));
      return [coast.x+(px-coast.x)*scale,plinth-depth+fault,coast.z+(pz-coast.z)*scale];
    });
    let last=edge(1,1.1,segments);
    for(const [scale,depth,tone] of [[.97,6,0x674842],[.84,22,0x976d57],[.8,26,0xd5a678],
      [.64,44,0x805853],[.56,51,0x684749],[.32,74,0x533e44],[.22,85,0x74514c]]){
      // Match the entire rim but halve the resolution on the way down.
      const next=edge(scale,depth,Math.max(segments/8,last.length/2));
      if(next.length===last.length)rock.join(tone,last,next);
      else for(let i=0;i<next.length;i++){
        const a=next[i],b=next[(i+1)%next.length],mid=last[i*2+1];
        rock.tri(tone,last[i*2],a,mid);
        rock.tri(tone,mid,a,b);
        rock.tri(tone,mid,b,last[(i*2+2)%last.length]);
      }
      last=next;
    }
    // Clip the last rock layer on a level plane, leaving a small flat base.
    const tip=plinth-111,bottom=tip+11;
    const base=last.map(([x,y,z])=>{
      const t=(bottom-tip)/(y-tip);
      return [coast.x+(x-coast.x)*t,bottom,coast.z+(z-coast.z)*t];
    });
    rock.join(0x443542,last,base);
    const centre=[coast.x,bottom,coast.z];
    for(let i=0;i<base.length;i++)rock.tri(0x443542,base[i],centre,base[(i+1)%base.length]);
    rock.finish().children.at(-1).name='Tapered bedrock';
  }
  const ice=[mat(0xfff7dc),mat(0x8dd3dd),mat(0xb2eee3)];
  const stones=[mat(0x5782a5),mat(0x7ac3bd),mat(0xebb969)];
  // Concentrate the reef in outcrops, leaving lanes of uninterrupted sand.
  const beds=[],patches=[];
  function clear(px,pz){
    const path=Math.abs(Math.hypot(px-sandWalk.x,pz-sandWalk.z)-sandWalk.r);
    return path>10&&Math.hypot(px-102,pz-29)>17&&margin(px,pz,false)<-14&&sitesClear(px,pz);
  }
  for(const [a,b] of [[56,26],[85,29],[-18,55],[70,-62],[174,-50],[129,10],
    [-69,-54],[26,-143],[155,-121],[221,26],[90,143],[-28,125]]){
    if(!clear(a,b)||[3,8,13,18,23].some(y=>clearanceAt(a,floor+y,b)<11))continue;
    beds.push([a,b]);patches.push([a,b]);
  }
  // Keep a stable layout between visits. Each outcrop has a dominant
  // species and its own length, direction and mix of smaller neighbours.
  let seed=4881;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<(mobile?131:164);i++){
    const a=random()*tau,r=163*Math.sqrt(random());
    const [px,,pz]=i<(mobile?95:120)?[61+r*cos(a),0,r*sin(a)]:shorePoint(a,false,-23-random()*19);
    const gap=17+random()*10;
    if(clear(px,pz)&&patches.every(([x,z])=>Math.hypot(px-x,pz-z)>gap))patches.push([px,pz]);
  }
  const {grow,sway}=seaGarden();
  for(const [i,[x,z]] of beds.entries())grow(add(habitat,new T.Group(),x,floor,z),7,i);
  const communities=[
    [3,1,3,4,6],[4,5,4,0,6],[5,6,0,6,5],[6,2,6,1,4],
    [1,4,1,3,5],[0,6,4,2,0],[2,1,4,6,1]
  ];
  for(const [k,[cx,cz]] of patches.entries()){
    const tall=k<beds.length;
    const mix=communities[k%communities.length],angle=random()*tau;
    const count=3+Math.floor((mobile?3:5)*random()),width=3+4*random();
    const scale=.81+.55*random();
    for(let j=0;j<count;j++){
      const i=k*7+j,a=j*2.4+.66*random(),r=j===0?0:width*Math.sqrt(j);
      const u=cos(a)*r,v=sin(a)*r*(k%2?.51:.87);
      const px=cx+u*cos(angle)-v*sin(angle),pz=cz+u*sin(angle)+v*cos(angle);
      const s=scale*(j===0?1.38+.71*random():.56+.73*random());
      if(!clear(px,pz)||clearanceAt(px,floor+4*s,pz)<9)continue;
      const kind=mix[j%mix.length];
      const h=kind===4?.97:1.28;
      shape(habitat,rock,stones[k%3],[px,floor,pz],[s*(1.94+random()),h*s,s*(1.28+.95*random())]).rotation.y=i;
      if(!j&&tall)continue;
      const plant=add(habitat,new T.Group(),px,floor,pz);
      plant.rotation.y=angle+random()*PI;
      plant.scale.set(s,s*(.84+.32*random()),s);
      if(kind===1||kind===2)tidePool(plant,(k+j)*7+kind);
      else if(kind===3)reefFan(plant,i);
      else grow(plant,kind,i);
    }
    for(let n=0;n<k%3;n++){
      const a=k*2.4+.31*n;
      if(!clear(cx+13*cos(a),cz+12*sin(a)))continue;
      starfish(habitat,cx+13*cos(a),cz+12*sin(a),a,1.12+.35*sin(k+n),
        [0xfb7d3e,0xec5e77,0xf4af37][k%3]);
    }
    if(k%5===0&&clear(cx+4,cz+5))for(let j=-1;j<=1;j++){
      const growth=new T.LatheGeometry([[.41,0],[.75,1],[.69,2.5],[.97,3.64],[.73,3.72],[.51,3.54],[.16,1.56]].map(([r,y])=>new T.Vector2(r,y)),9);
      const sponge=shape(habitat,growth,ice[k%3],[cx+4+j*1.41,floor,cz+5+.63*j],[1,1.31+sin(k+j)*.51,1]);
      sponge.rotation.z=-j*.14;
    }
  }
  habitat.name='Seabed';
  merge(habitat);
  const diver=snorkeller(root);
  const {sites,gate}=buildReef(root,diver);
  const {moveLife,clearWhales}=oceanLife(root);
  const swim=swimmer(root),monster=nessie(root,merge),raft=otters(root),bear=floatingBear(root);
  const drifters=[
    manta(root,88,-42,-8,1.79,0),
    manta(root,-9,-33,65,1.53,2),
    manta(root,37,-30,35,1.83,4),
    manta(root,112,-46,42,2.18,3),
    manta(root,103,-32,80,1.52,4),
    manta(root,-33,-44,-9,2.3,1),
  ];
  for(const [x,y,z] of [[96,-48,4],[70,-38,-12],[18,-33,32],[43,-38,69],[-22,-50,3],[59,-35,45],[140,-45,49],[129,-39,-75],[20,-38,-65]]) {
    for(let j=0;j<5;j++){
      const px=x+6*sin(j*2.37),py=y+j*3-6,pz=z+5*cos(j*2.37);
      if(clearanceAt(px,py,pz)>11)drifters.push(jelly(root,px,py,pz,.79+.42*cos(j*3+x),j));
    }
  }
  const schools=[],batches=[0xf98140,0xffbf31,0x5475cf,0xd9748a].map(swatch=>{
    const {geometry,material}=reefFish(new T.Group(),swatch).children[0];
    const batch=new T.InstancedMesh(geometry,material,512);
    batch.name='Reef fish';batch.count=0;batch.frustumCulled=false;
    batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
    if(mobile)schoolFade(batch);
    root.add(batch);return batch;
  });
  const pose=new T.Object3D(),base=vec();
  for(const [k,[cx,cy,cz,angle]] of [
    [48,-16,-7,.47],[15,-14,-13,1.38],[-19,-23,21,1.92],
    [22,-22,36,2.3],[65,-17,60,.9],[100,-14,0,-.3],[100,-20,47,1.35],
    [-12,-17,59,-1.1],[12,-18,71,-1],[48,-21,34,.46],[55,-15,19,1.6],
    [77,-45,2,.94],[93,-45,-2,1.86],[83,-32,-15,.74],[70,-41,13,-.97],[96,-49,-11,.67],
    [20,-53,42,-.9],[-21,-53,23,-.72],[26,-45,73,1.24],[53,-36,39,-.86],[53,-23,52,2.18],
    ...Array.from({length:132},(_,i)=>{
      const a=i*2.4,r=Math.sqrt((i+.5)/132);
      return [61+169*r*cos(a),-19-i*19%33,177*r*sin(a),a+1.4];
    })
  ].entries()){
    if(clearanceAt(cx,cy,cz)<10 || (Math.hypot(cx-89,cz+31)<42 && cy<-31)
        || (Math.abs(cx-23)<25 && Math.abs(cz+11)<20 && cy<-30))continue;
    const batch=batches[k%4];
    for(let i=0;i<10;i++){
      const u=(i%3-1)*2.96,v=(Math.floor(i/3)-1.5)*3.36+sin(4*i);
      schools.push({batch,index:batch.count++,k,i,off:vec(),angle,
        x:cx+u*cos(angle)+v*sin(angle),y:cy+sin(i*2.3)*1.77,
        z:cz+v*cos(angle)-u*sin(angle)});
    }
  }
  const bubbles=new T.InstancedMesh(new T.SphereGeometry(1,7,5),new T.MeshBasicMaterial({
    color:0xebffff,transparent:true,opacity:.45,depthWrite:false
  }),224);
  root.add(bubbles);
  const bubble=new T.Object3D();
  return {root,sites,gate,diver,addKeel,night:water.uniforms.night,dive(blend,tint,cover){
    water.uniforms.depth.value=blend;
    water.uniforms.cover.value=cover;
    mist.value.copy(tint);
  },
    update(t,dt,visitor,sub,bird,overview) {
      sway(t);
      swim(t,dt,visitor);monster(t,dt,visitor);
      const intruder=sub??visitor;
      const swimmer=water.uniforms.swimmer.value;
      if(!overview&&intruder&&Math.abs(intruder.y-level)<1.74)swimmer.copy(intruder);
      else swimmer.set(0,1e4,0);
      raft(t,dt,intruder);bear(t,dt,intruder,bird);
      moveLife(t,dt,intruder);
      diver.walk(t,dt,intruder);
      for(const drift of drifters)drift(t,dt,intruder,clearWhales);
      // Keep nearby schools in a dense prefix of each instance buffer.
      if(mobile)for(const batch of batches)batch.count=0;
      for(const {batch,index,k,i,off,angle,x,y,z} of schools){
        let opacity=1;
        if(mobile){
          const d2=(x-visitor.x)**2+(y-visitor.y)**2+(z-visitor.z)**2;
          if(overview?y< -17:d2>=70*70)continue;
          if(!overview)opacity=1-T.MathUtils.smoothstep(d2,50*50,70*70);
        }
        const a=t*.63+k+i*.071;
        const yaw=angle+PI*.5*(1-cos(a));
        base.set(x+sin(angle)*4*sin(a)+cos(angle)*1.6*cos(a),y+.65*sin(a*2+i),
          z+cos(angle)*4*sin(a)-sin(angle)*1.6*cos(a));
        escape(base,off,intruder,10.8,dt,i+k);
        pose.position.copy(base).add(off);
        clearWhales(pose.position,y,1.52,1.1);
        const turn=Math.min(1,off.length()*.48);
        pose.rotation.set(-.07*cos(a*2)-off.y*.092,
          yaw+atan2(sin(atan2(off.x,off.z)-yaw),cos(atan2(off.x,off.z)-yaw))*turn+.14*cos(4*t+i),0,'YXZ');
        pose.scale.setScalar(.83+.29*cos(i*4.7));
        pose.updateMatrix();
        const slot=mobile?batch.count++:index;
        if(mobile){
          batch.geometry.attributes.seaAlpha.setX(slot,opacity);
        }
        batch.setMatrixAt(slot,pose.matrix);
      }
      for(const batch of batches){
        batch.instanceMatrix.needsUpdate=true;
        if(mobile)batch.geometry.attributes.seaAlpha.needsUpdate=true;
      }
      for(let i=0;i<bubbles.count;i++){
        const k=i%8;
        const a=t*.911+i;
        bubble.position.set(32+cos(k*2.4)*39+.69*cos(a),floor+((i*7.139+t*2.68)%(h-.48)),26+sin(k*2.4)*29+.82*sin(a));
        if(i<8&&diver.animal.visible){
          const age=(t*.64+i/8)%1;
          bubble.position.copy(diver.vent);
          bubble.position.x+=age*sin(a)*.66;
          bubble.position.y+=age*5;
          bubble.position.z+=age*cos(a)*.71;
        }else if(i>95){
          const b=i*2.39996;
          bubble.position.set(76+31*sin(b)+sin(a),floor+((i*11.473+t*2.79)%(h-1)),11+28*cos(b)+cos(a));
        }
        bubble.scale.setScalar(.047+.13*(1+sin(i*6.47)));
        bubble.updateMatrix();
        bubbles.setMatrixAt(i,bubble.matrix);
      }
      bubbles.instanceMatrix.needsUpdate=true;
    }
  };
}
