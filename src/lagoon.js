import * as T from '../vendor/three.module.min.js';
import { mobile } from './mobile.js?v=31';
import { lake, clearanceAt } from './track.js?v=13';
import { coast, shorePoint, ribbon, margin, segments, strata } from './land.js?v=31';
import { buildReef, oceanLife, escape, sandWalk, snorkeller } from './reef.js?v=38';
import { hatch } from './passage.js?v=36.2';
import { otters } from './otters.js?v=36.2';
import { Figure,bearRig,polarCoat,swimRing } from './menagerie.js?v=38';

const {sin,cos,PI,atan2}=Math, tau=PI*2;
const vec=(...p)=>new T.Vector3(...p);
const mat=color=>new T.MeshLambertMaterial({color,side:T.DoubleSide});
const rock=new T.DodecahedronGeometry(1,0);
const shell=new T.SphereGeometry(1,6,5);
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
  body.outline(snow,[[-1.42,-.19,.18,.51],[-1.13,-.45,.49,.94],[-.56,-.53,.53,1.09],[.26,-.48,.55,1.13],[.74,-.32,.58,.91],[1.26,-.15,.44,.58]],.49);
  body.block(snow,0,.18,-1.43,.25,.26,.26,.45);
  const head=add(bear,new T.Group(),0,.17,1.09);
  const face=new Figure(head);
  face.outline(snow,[[-.15,-.29,.28,.57],[.16,-.34,.38,.71],[.43,-.28,.29,.58],[.58,-.22,.14,.412],[.84,-.164,.1,.29]],.44);
  face.block(black,0,.041,.849,.281,.167,.137,.34);
  const feet=[];
  for(const s of [-1,1]){
    face.rod(snow,[s*.207,.283,.019],[s*.251,.332,.084],.121,.106,10);
    face.rod(0x96867e,[s*.23,.333,.081],[s*.25,.342,.099],.072,.063,10);
    face.eye(s,.296,.084,.442,.043);
    for(const fore of [false,true]){
      const shoulder=add(bear,new T.Group(),s*.348,-.15,fore?.61:-.92);
      const leg=new Figure(shoulder);
      leg.form(snow,0,0,0,[[-.72,.29,.31,-.19],[-.52,.36,.43,-.133],[-.19,.46,.57],[.15,.37,.39]],.4);
      const wrist=add(shoulder,new T.Group(),0,-.62,-.16);
      const flipper=new Figure(wrist);
      flipper.form(snow,0,0,0,[[-.53,.287,.26,.099],[-.41,.24,.28,.043],[0,.305,.33],[.095,.28,.31]],.39);
      flipper.block(paw,0,-.506,.195,.33,.186,.485,.34);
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
  const {coat,trim,ball}=polarCoat;
  const {neck,arms,legs}=bearRig(float,-1.205,coat,trim,ball);
  swimRing(float,.947,.947,.332,0xe8364e);
  let ox=0,oz=0;
  return (t,dt,p,bird)=>{
    const x=68+4.23*sin(.157*t),z=30+1.65*cos(.214*t);
    const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
    const push=bird?0:Math.min(2.35,Math.max(0,5.7-Math.hypot(d,p.y-lake.level)))/Math.max(d,.1);
    ox=T.MathUtils.damp(ox,push*dx,2.2,dt);
    oz=T.MathUtils.damp(oz,push*dz,2.2,dt);
    float.position.set(x+ox,lake.level+.085+.091*sin(2.2*t),z+oz);
    float.rotation.set(.043*sin(2.2*t),.72*sin(.34*t),.071*cos(1.81*t),'YXZ');
    neck.rotation.set(.107+.055*cos(2.6*t),.32*cos(1.3*t),.063*sin(1.6*t));
    for(const {s,shoulder} of arms)shoulder.rotation.set(-.63+.064*s*sin(2*t),0,s*.26);
    for(const {s,hip} of legs){
      const angle=-.29+s*.36*sin(3.41*t);
      hip.rotation.x=angle;
      hip.position.set(.268*s,.81*(1-cos(angle)),-.81*sin(angle));
    }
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
      shape(joint,rock,jade,[s*2.85,0,0],[4.08,.76,1.75]);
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
  m.outline(swatch,[[-1.24,-.41,.45,.08],[-.72,-.096,.09,.13],[-.4,-.398,.451,.36],[-.25,-.52,.55,.43,cream],[.197,-.48,.52,.48],[.356,-.442,.448,.44,cream],[.677,-.266,.239,.311],[.849,-.107,.067,.163]],.44);
  for(const s of [-1,1])m.eye(s,.209,.081,.477,.058);
  m.tri(swatch,[0,.421,-.38],[0,.735,-.44],[0,.47,.28]);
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
  m.outline(blue,[[-1.8,-.04,.1,.32],[-.72,-.24,.31,1.51],[.59,-.274,.36,1.9],[1.43,-.17,.207,1.37]],.42);
  m.outline(pale,[[-1.24,-.18,-.12,.68],[.5,-.33,-.09,1.84],[1.41,-.194,-.05,1.32]],.46);
  m.rod(blue,[0,0,-1.25],[0,.164,-3.9],.082,.012);
  const wings=[];
  for(const s of [-1,1]){
    m.rod(sky,[s*.578,.02,1.22],[s*.73,.044,2.034],.191,.082);
    m.rod(0xffda69,[s*.662,.083,1.162],[s*.83,.096,1.203],.118);
    m.eye(s,.837,.1,1.204,.073);
    const wing=add(ray,new T.Group(),s*.69,0,0);
    const f=new Figure(wing);
    const edge=[[0,0,1.28],[1.06,.013,.946],[3.22,.09,.246],[2.33,0,-.08],[.75,-.04,-.928],[-.37,0,-1.25],[-.34,0,1.11]];
    edge.forEach(([a,b,c],j)=>{
      const [u,v,w]=edge[(j+1)%edge.length];
      f.tri(j===0?sky:blue,[s*a,b,c],[s*u,v,w],[s*.65,.247,.07]);
      f.tri(pale,[s*a,b,c],[s*u,v,w],[s*.65,-.175,.07]);
    });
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
  m.form(suit,0,0,0,[[0,2.71,2.71],[.19,2.88,2.88],[.7,2.36,2.36],[1.02,1.42,1.42],[1.12,.73,.73]],.58);
  for(let j=0;j<8;j++){
    const a=PI*j/4,u=cos(a),v=sin(a);
    m.rod(0xffefbc,[1.25*u,.16,1.25*v],[1.27*u,-.13,1.27*v],.177,.154,7);
    m.rod(suit,[u,0,v],[u*.79,-1.38,v*.79],.097,.066);
    m.rod(0xffefbc,[u*.79,-1.38,v*.79],[u*1.21,-2.27-k%3*.59,v*1.21],.071,.021);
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

// A small number of broad blades, shelf corals and scallops break up the
// sand. The details share the habitat's batched vertex-colour material.
function tidePool(plant,i) {
  const f=new Figure(plant);
  if(i%7===0) {
    for(const u of [-1,0,1]){
      const height=5.3+1.68*cos(u+i),base=u*1.05;
      const blade=(n,k)=>{
        const a=n/10;
        const leaf=Math.sqrt(Math.max(0,sin(PI*a)))*(.86+.19*cos(n*PI));
        return [base+sin(7.1*a+i+u)*.32+u*a*.87+k*leaf,a*height,cos(a*6+i)*.37-.24*Math.abs(k)];
      };
      for(let n=0;n<10;n++){
        for(const s of [-1,1]){
          const a=blade(n,0),b=blade(n,s),c=blade(n+1,s),d=blade(n+1,0);
          const tint=s<0?0x19987f:0x43ba85;
          f.tri(tint,a,b,c);f.tri(tint,a,d,c);
          if(n>0&&n<9&&n%2===0)f.tri(0x95d77b,a,d,blade(n+1,s*.71));
        }
      }
    }
  }else if(i%7===1){
    for(let n=0;n<4;n++){
      const x=cos(n*4)*1.13,z=sin(n*4)*1.12,y=1+n*.67;
      f.rod(0xd7635e,[x*.39,.38,z*.39],[x,y,z],.35,.48,6);
      f.rod(0xfe9073,[x,y,z],[x,y+.32,z],.32,1.61,10);
      f.rod(0xffd685,[x,y+.32,z],[x,y+.397,z],1.61,1.41,10);
    }
  }else {
    for(const up of [false,true]){
      const fan=(n,r)=>{
        const a=(n/16-.5)*2.5;
        return [2.22*r*sin(a),1.08+(up?2.82*r*cos(a):.31*r)+.13*(n%2),-1.18+2.68*r*cos(a)*(up?.32:1)];
      };
      for(let j=0;j<16;j++){
        const c=j%2?0xd6708d:0xfab496;
        f.tri(c,fan(0,0),fan(j,1),fan(j+1,1));
        f.tri(0xffedb5,fan(j,1),fan(j,1.09),fan(j+1,1.09));
        f.tri(0xffedb5,fan(j,1),fan(j+1,1),fan(j+1,1.09));
      }
    }
    shape(plant,shell,pearl,[0,2.021,.09],[.79,.79,.79]);
  }
  f.finish();
}
// A stony fan branches in one plane. The shorter beds grow as cupped
// sea lettuce, narrow eelgrass, or feathered fronds with paired leaflets.
function reefGarden(plant,kind,seed){
  const f=new Figure(plant);
  if(kind===3){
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
  }else if(kind===4){
    // Wavy, flared leaves. The outer skirt drapes over the rock.
    const shades=seed%2?[0x338263,0x80c958,0x99d975]:[0x1a8067,0x1ea595,0x69d2a4];
    for(let i=0;i<10;i++){
      const a=seed+i*2.4;
      const leaf=(t,v)=>{
        const r=t*(2.56-.178*i),b=a+v*.64;
        return [r*sin(b),.61+t*(.68+.24*i)+.83*sin(t*PI)+t*t*.22*cos(v*9+a),r*cos(b)];
      };
      for(let j=0;j<4;j++)for(let k=-3;k<3;k++){
        const t=j*.25,u=t+.25,v=k/3,w=(k+1)/3;
        const c=shades[j===3?2:i%2];
        f.tri(c,leaf(t,v),leaf(u,v),leaf(u,w));
        if(j)f.tri(c,leaf(t,v),leaf(u,w),leaf(t,w));
      }
    }
  }else if(kind===5){
    for(let i=0;i<6;i++){
      const a=seed+i*2.4,h=3.6+2.6*cos(i*1.11)**2;
      const point=(t,w)=>[1.93*t*sin(a)+w*cos(a),t*h,1.93*t*cos(a)-w*sin(a)];
      f.rod(0x217852,point(.08,0),point(1,0),.11,.037,5);
      for(let j=2;j<9;j++)for(const s of [-1,1]){
        const t=j*.1,w=s*.79*sin(t*PI);
        const tip=point(t+.13,w);
        f.tri(j%2?0x4dbe83:0x2c9f74,point(t,0),tip,point(t+.083,0));
        f.tri(0x8dd075,point(t+.083,0),tip,point(t+.164,w*.64));
      }
    }
  }else{
    const shade=[0x409e72,0x92b84a,0x167466,0x4ac0a6][seed%4];
    for(let n=0;n<14;n++){
      const a=n*2.4+seed,h=2.4+3.33*sin(n*3.81+seed)**2;
      const edge=(t,s)=>[(.83+1.15*t)*cos(a)+1.41*t*t+s*.143*(1-t**4),
        t*h,(.83+1.15*t)*sin(a)+.34*sin(6*t+a)];
      for(let k=0;k<6;k++){
        const t=k/6,u=(k+1)/6,c=n%4===0?0xaacb65:shade;
        f.tri(c,edge(t,-1),edge(t,1),edge(u,-1));
        if(k<5)f.tri(c,edge(u,-1),edge(t,1),edge(u,1));
      }
    }
  }
  f.finish();
}

const pearl=mat(0xfffaee);
// The same animals can perform on a local stage without an approaching
// submarine or depth constraints from the lake.
export const lagoonCast={nessie,swimmer,manta,jelly,starfish,reefFish};
function starfish(parent,x,z,a,size,colour,y=lake.floor+.047){
  const f=new Figure(add(parent,new T.Group(),x,y,z));
  const point=n=>{
    const r=(n%2?.48:1.58)*size;
    return [r*cos(a+n*PI/5),.04,r*sin(a+n*PI/5)];
  };
  for(let j=0;j<10;j++){
    f.tri(colour,[0,.39*size,0],point(j),point(j+1));
    if(j%2===0){
      const [x,,z]=point(j);
      f.tri(0xffed9c,[.81*x,.17*size,.81*z],[x*.31+.074,.38*size,z*.31],[x*.31-.074,.38*size,z*.31]);
    }
  }
  f.finish();
}

// Each bed is a fan of folded kelp fronds. Two relative displacements
// move the current up the blade without moving the holdfast off the rock.
function kelpForest(root,beds){
  const f=new Figure(root);
  for(const [i,[x,z]] of beds.entries()){
    const strands=3+(i*3)%5;
    for(let j=0;j<strands;j++){
      const seed=i*1.82+j*2.4, length=(18+5.48*sin(i*3.4))*(1-.53*j/strands);
      const width=1.23+.58*cos(seed*3.52);
      function edge(k,side){
        const t=k/18,angle=seed*.63+.55*sin(4*t+seed);
        const w=width*Math.pow(Math.max(0,sin(PI*t)),.55)*(1+.14*cos(35*t+seed));
        const lean=(.84+j*1.33)*t+.76*sin(t*7+seed)*t;
        const rib=side===0?.25*w:.12*sin(30*t+side+seed)*w;
        return [x+lean*cos(seed)+side*w*cos(angle)-rib*sin(angle),
          lake.floor+length*t,
          z+lean*sin(seed)+side*w*sin(angle)+rib*cos(angle)];
      }
      for(let k=0;k<18;k++)for(const side of [-1,1]){
        const a=edge(k,0),b=edge(k,side),c=edge(k+1,side),d=edge(k+1,0);
        const tint=(j%2?[0x358f65,0x61ac68]:[0x147e72,0x2b9b79])[side>0?1:0];
        f.tri(tint,a,b,c);f.tri(tint,a,c,d);
      }
    }
  }
  const kelp=f.finish().children.at(-1);
  kelp.name='Kelp beds';
  const geo=kelp.geometry,pos=geo.attributes.position;
  geo.morphTargetsRelative=true;
  geo.morphAttributes.position=[0,PI/2].map(shift=>{
    const delta=new T.BufferAttribute(new Float32Array(pos.count*3),3);
    for(let i=0;i<pos.count;i++){
      const h=(pos.getY(i)-lake.floor)/21;
      const phase=shift+.083*pos.getX(i)+.07*pos.getZ(i)-4*h;
      delta.setXYZ(i,1.84*h*h*sin(phase),0,.77*h*h*cos(phase));
    }
    return delta;
  });
  kelp.updateMorphTargets();
  return t=>{
    kelp.morphTargetInfluences[0]=cos(.81*t);
    kelp.morphTargetInfluences[1]=sin(.81*t);
  };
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
    uniforms:{mist,depth:{value:0},cover:{value:0},night:{value:0}},
    vertexShader:`varying vec3 place;
      void main(){vec4 p=modelMatrix*vec4(position,1.);
        place=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`varying vec3 place;uniform float depth,cover,night;uniform vec3 mist;
      void main(){
        vec2 p=place.xz;
        float edge=clamp(length((p-vec2(72.,6.))/vec2(41.5,36.)),0.,1.);
        vec3 c=mix(vec3(.008,.35,.71),vec3(.054,.73,.79),edge*.91);
        c=mix(c,vec3(.45,.94,.91),depth*.63);
        c*=mix(vec3(1.),vec3(.34,.46,.73),night);
        c=mix(c,mist,depth*smoothstep(31.,112.,distance(place,cameraPosition)));
        // A clear view overhead, with more colour at grazing angles.
        // Keep the familiar top surface from the island and toy camera.
        vec3 ray=place-cameraPosition;
        float up=clamp(ray.y/max(length(ray),.001),0.,1.);
        float alpha=ray.y>0. ? mix(.44,.14,smoothstep(0.,.77,up)) : .74;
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
  const bed=mat(0xf1da9a);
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
    return path>10&&margin(px,pz,false)<-14&&Math.hypot(px-89,pz+31)>38&&
      !(Math.abs(px-23)<46&&pz>-36&&pz<25)&&Math.hypot(px-127,pz-72)>31;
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
  for(let i=0;i<99;i++){
    const a=random()*tau,r=163*Math.sqrt(random());
    const [px,,pz]=i<65?[61+r*cos(a),0,r*sin(a)]:shorePoint(a,false,-23-random()*19);
    const gap=22+random()*13;
    if(clear(px,pz)&&patches.every(([x,z])=>Math.hypot(px-x,pz-z)>gap))patches.push([px,pz]);
  }
  const sway=kelpForest(root,beds);
  const communities=[
    [3,1,3,4,6],[4,5,4,0,6],[5,6,0,6,5],[6,2,6,1,4],
    [1,4,1,3,5],[0,6,4,2,0],[2,1,4,6,1]
  ];
  for(const [k,[cx,cz]] of patches.entries()){
    const tall=k<beds.length;
    const mix=communities[k%communities.length],angle=random()*tau;
    const count=2+Math.floor(5*random()),width=4+4*random();
    const scale=.81+.55*random();
    for(let j=0;j<count;j++){
      const i=k*7+j,a=j*2.4+.66*random(),r=j===0?0:width*Math.sqrt(j);
      const u=cos(a)*r,v=sin(a)*r*(k%2?.51:.87);
      const px=cx+u*cos(angle)-v*sin(angle),pz=cz+u*sin(angle)+v*cos(angle);
      const s=scale*(j===0?1.31+.54*random():.55+.67*random());
      if(!clear(px,pz)||clearanceAt(px,floor+4*s,pz)<9)continue;
      const kind=mix[j%mix.length];
      const h=kind===4?.97:1.28;
      shape(habitat,rock,stones[k%3],[px,floor,pz],[s*(1.94+random()),h*s,s*(1.28+.95*random())]).rotation.y=i;
      if(!j&&tall)continue;
      const plant=add(habitat,new T.Group(),px,floor,pz);
      plant.rotation.y=angle+random()*PI;
      plant.scale.set(s,s*(.84+.32*random()),s);
      if(kind<3)tidePool(plant,k*7+kind);
      else reefGarden(plant,kind,i);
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
  merge(habitat);
  const {sites,gate}=buildReef(root);
  const {moveLife,clearWhales}=oceanLife(root);
  const diver=snorkeller(root);
  const swim=swimmer(root),monster=nessie(root,merge),raft=otters(root),bear=floatingBear(root);
  const drifters=[
    manta(root,88,-42,-8,1.79,0),
    manta(root,-9,-33,65,1.53,2),
    manta(root,37,-30,35,1.83,4),
    manta(root,112,-46,42,2.18,3),
    manta(root,103,-32,80,1.52,4),
    manta(root,-33,-44,-9,2.3,1),
  ];
  for(const [x,y,z] of [[96,-48,4],[70,-38,-12],[18,-33,32],[43,-38,69],[-22,-50,3],[59,-35,45],[140,-45,49],[132,-37,-55],[20,-38,-65]]) {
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
      raft(t,dt,intruder);bear(t,dt,intruder,bird);
      moveLife(t,dt,intruder);
      diver.walk(t,dt,intruder);
      for(const drift of drifters)drift(t,dt,intruder,clearWhales);
      // Keep nearby schools in a dense prefix of each instance buffer.
      if(mobile)for(const batch of batches)batch.count=0;
      for(const {batch,index,k,i,off,angle,x,y,z} of schools){
        if(mobile && (overview ? y < -17 :
          (x-visitor.x)**2+(y-visitor.y)**2+(z-visitor.z)**2 > 70*70))continue;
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
        batch.setMatrixAt(mobile ? batch.count++ : index,pose.matrix);
      }
      for(const batch of batches)batch.instanceMatrix.needsUpdate=true;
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
