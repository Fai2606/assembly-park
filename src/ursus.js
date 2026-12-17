import {footfall} from './footfalls.js?v=61';
import * as T from '../vendor/three.module.min.js';
import {Figure,bearBody,naturalCoat} from './menagerie.js?v=54';
import {mobile} from './mobile.js?v=43.6';
import {bearFace} from './bear-shape.js';

const red=0xb82f30,size=1.21;
// The same skull fits the open-air walker and the induction cap.
export function bearHead(f,d,fur,z=0,y=0,scale=1,pilot=false){
  bearFace(f,d,fur,pilot?'pilot':'driver',
    {y:y+.023*Math.abs(scale),z:z-.022*scale,scale:scale*.714});
}

function bearBack(parent,style){
  const coat=new Figure(parent);
  const feet=bearBody(coat,0xffffff,style);
  return {mesh:coat.finish().children.at(-1),feet};
}

function scarf(hide){
  const cloth=new Figure(hide),ivory=0xffebc7;
  // Fold the band down at the throat. Both folds follow the shoulder rise.
  const band=[
    [.553,.523,1.304,.758],[.575,.507,1.337,.8],
    [.618,.529,1.331,.786],[.644,.552,1.324,.772],
    [.699,.594,1.297,.699],[.731,.644,1.266,.616],[.668,.774,1.199,.466]
  ];
  // The band bows forward over each shoulder. Separate the colours at
  // the two edges of the woven stripe without drawing an overlay.
  let previous;
  for(const [j,[z,lo,hi,w]] of band.entries()){
    const ring=Array.from({length:16},(_,i)=>{
      const a=i*Math.PI/8,u=Math.cos(a),v=Math.sin(a);
      const drape=.183*Math.max(0,v)*Math.abs(u)*(1-.09*j);
      return [w*.5*u,(lo+hi-(hi-lo)*v)*.5,z+.066*v+drape];
    });
    if(previous)cloth.join(j===3?ivory:red,previous,ring);
    previous=ring;
  }
  const cape=[
    [.584,.932,.414,.405,1.29],[.44,.878,.465,.43,1.12],
    [.215,.83,.477,.431,.741],[.056,.796,.433,.403,.429],
    [-.007,.788,.423,.39,.312],[-.11,.762,.409,.38,.119],[-.173,.751,.392,.375,.012]
  ];
  const point=([z,h,r,w,angle],u)=>[w*Math.sin(u*angle),h+r*Math.cos(u*angle),z];
  for(let j=1;j<cape.length;j++)for(let i=-4;i<4;i++){
    const p=cape[j-1],q=cape[j],a=i/4,b=a+.25,colour=j===4?ivory:red;
    cloth.tri(colour,point(p,a),point(p,b),point(q,a));
    cloth.tri(colour,point(p,b),point(q,b),point(q,a));
  }
  cloth.sweep(red,[[-.265,.813,.759,.039],[-.263,.747,.785,.089],
    [-.255,.667,.802,.072],[-.209,.505,.836,.049],[-.217,.445,.833,.011]],8);
  cloth.finish(null,{weld:true});
}

// Animate the four continuous ankle-to-shoulder surfaces. Feet and claws
// move rigidly in ground space, independently of the body's pitch and roll.
// The upper rings absorb that travel before reaching the fixed socket.
function bindStride(mesh,feet){
  const g=mesh.geometry,{position:p,normal:n}=g.attributes;
  const base=p.array.slice(),normal=n.array.slice();
  const ground=new T.Matrix4(),v=new T.Vector3(),a=new T.Vector3();
  const influence=[1,1,1,.93,.72,.5,.345,.18,.07];
  const roll=[1,1,1,.58,.17,0,0,0,0];
  // Soften the inside of the joint where the oblique rings come closer.
  const vertical=new Float32Array(p.count);
  for(const {first,end,claws,last} of feet)for(let i=first;i<last;i++){
    if(i>=end&&i<claws)continue;
    const w=influence[i<end?(i-first)>>3:0];
    vertical[i]=.65*w+.35*T.MathUtils.clamp((.47-base[3*i+1])/.378,0,1);
  }
  p.setUsage(T.DynamicDrawUsage);n.setUsage(T.DynamicDrawUsage);
  g.computeBoundingSphere();g.boundingSphere.radius+=.42;
  return function stride(phase,weight,jump,float,t,run,span){
    mesh.parent.updateMatrix();
    ground.copy(mesh.parent.matrix).invert();
    for(const leg of feet){
      const {sweep,lift,curl,fore,z,first,end,claws,last}=footfall(phase,leg.s,leg.fore,run,false,leg);
      const paddle=1.6*t+(leg.s>0?0:Math.PI)+(fore?2.4:0);
      const travel=weight*(span*sweep-(fore?.055:-.055))-.17*float*Math.sin(paddle);
      const rise=.116*weight*lift*(1-.65*jump)+.087*jump;
      const pitch=Math.min(.29*curl*weight+.18*jump,3.1*rise);
      const c=Math.cos(pitch),s=Math.sin(pitch);
      for(let i=first;i<last;i++){
        if(i>=end&&i<claws)continue;
        const row=i<end?(i-first)>>3:0,w=influence[row],r=roll[row];
        const j=i*3,h=base[j+1]-.098,d=base[j+2]-z;
        const flex=w*(1-w);
        const bend=flex*rise*(fore?-.96:.59);
        v.set(base[j],base[j+1]+rise+r*((c-1)*h-s*d),
          base[j+2]+travel+r*(s*h+(c-1)*d)).applyMatrix4(ground);
        p.setXYZ(i,base[j]+w*(v.x-base[j]),base[j+1]+vertical[i]*(v.y-base[j+1]),
          base[j+2]+w*(v.z-base[j+2])+bend);
        const ny=normal[j+1],nz=normal[j+2];
        a.set(normal[j],ny+r*((c-1)*ny-s*nz),nz+r*(s*ny+(c-1)*nz)).transformDirection(ground);
        v.fromArray(normal,j).lerp(a,w);
        v.y+=v.z*travel*flex*8;
        v.normalize();
        n.setXYZ(i,v.x,v.y,v.z);
      }
    }
    p.needsUpdate=n.needsUpdate=true;
  };
}

export function pedestrianBear(){
  const root=new T.Group(),hide=new T.Group(),chin=new T.Group();
  root.name='The motorist';root.visible=false;root.scale.setScalar(size);
  root.add(hide);hide.add(chin);chin.position.set(0,1.078,.788);
  const {mesh,feet}=bearBack(hide,'driver'),stride=bindStride(mesh,feet);
  const face=new Figure(chin),detail=new Figure(chin);
  bearHead(face,detail,0xffffff);
  const fur=naturalCoat.clone();
  mesh.material=face.finish().children.at(-1).material=fur;
  detail.finish().children.at(-1).material=naturalCoat;
  scarf(hide);
  const shadow=new T.Mesh(new T.CircleGeometry(1,28),new T.MeshBasicMaterial({color:0x142439,depthWrite:false,transparent:true}));
  shadow.rotation.x=-Math.PI/2;root.add(shadow);
  let phase=0;
  return {root,fur,shadow,pose(t,walk,weight,jump,float,eat=0,nod=0,load=0){
    const run=T.MathUtils.smoothstep(weight,.38,.93),span=.78+.41*run;
    phase=(phase+walk*2*Math.PI/(span*size))%(Math.PI*2);
    const high=T.MathUtils.clamp(jump*1.6,0,1),effort=Math.min(1,weight*3.1);
    hide.position.y=.012*Math.sin(2.3*t)+.026*weight*Math.sin(phase*2)-.069*load;
    hide.rotation.z=.039*weight*Math.sin(phase)+float*.11*Math.cos(t*1.2);
    hide.rotation.x=float*.14*Math.sin(t*.92)-.045*eat+.041*nod;
    stride(phase,effort,high,float,t,run,span);
    chin.position.y=1.078+.047*eat-.019*nod;
    chin.rotation.set(.058*Math.sin(phase*2)*weight+.034*Math.cos(1.7*t)-.09*high+.021*eat+.247*nod+.097*load,
      .12*Math.sin(t*.94)*(1-weight)*(1-eat),-.025*Math.sin(phase));
    shadow.position.set(0,(.043-jump)/size,0);shadow.rotation.set(-Math.PI/2,0,0);
    shadow.scale.set(.55,.97,1);shadow.material.opacity=.29/(1+jump);
  }};
}

// Enamel induction cap. The high front rim clears the eyes and the low
// back edge seats the two pickup coils behind the jaw.
function headset(chin){
  const h=new Figure(chin),ivory=0xfff3d6,navy=0x182d46,tin=0xc7d6d4,teal=0x197574;
  let lower;
  for(const [height,r,c] of [[-.016,.986,navy],[.012,1,navy],[.038,1.01,tin],
    [.065,1,red],[.155,.945,ivory],[.227,.791,ivory],[.29,.51,ivory],[.315,.22,ivory]]){
    const rim=Array.from({length:20},(_,i)=>{
      const a=(i+.5)*Math.PI/10;
      return [.292*r*Math.cos(a),height+.111*r*Math.sin(a)*(1-height/.32),.305*r*Math.sin(a)-.039];
    });
    if(lower)for(let j=0;j<20;j++){
      const k=(j+1)%20,paint=height>.065&&j%10===4?red:c;
      h.tri(paint,lower[j],rim[j],rim[k]);h.tri(paint,lower[j],rim[k],lower[k]);
    }
    lower=rim;
  }
  h.rod(navy,[0,.304,-.039],[0,.329,-.039],.077,.069,14);
  h.rod(tin,[0,.329,-.039],[0,.352,-.039],.056,.041,12);
  for(const s of [-1,1]){
    // Each earphone is one stepped profile. Adjacent rings replace
    // the overlapping end plates hidden inside the original cylinders.
    let prior;
    const count=mobile?10:12;
    for(const [x,u,r,c] of [[.19,.28,.132,navy],[.28,.31,.126,tin],[.31,.329,.109,teal],
      [.329,.342,.081,ivory],[.342,.354,.057,red],[.354,.361,.024,ivory]]){
      const ring=t=>Array.from({length:count},(_,k)=>{
        const a=k*2*Math.PI/count;
        return [t*s,.018+r*Math.cos(a),-.067+s*r*Math.sin(a)];
      });
      const seat=ring(x),top=ring(u);
      if(prior)h.join(prior.colour,prior.top,seat);
      else for(let k=2;k<count;k++)h.tri(c,seat[0],seat[k],seat[k-1]);
      h.join(c,seat,top);
      prior={top,colour:c};
    }
    for(let k=2;k<count;k++)h.tri(ivory,prior.top[0],prior.top[k-1],prior.top[k]);
  }
  h.finish(null,{weld:true});
}

// The driver's shoulders sit low between the windows. All four paws
// carry weight on the deck, with space for the bent wrists and hocks.
export function cabinBear(){
  const bay=new T.Group(),pilot=new T.Group(),trunk=new T.Group(),chin=new T.Group();
  bay.name='Induction cabin';bay.rotation.y=Math.PI;bay.add(pilot);
  pilot.name='Induction pilot';
  pilot.add(trunk,chin);

  const {mesh:hide}=bearBack(trunk,'pilot');
  scarf(trunk);
  chin.position.set(0,1.078,.788);
  const head=new Figure(chin),face=new Figure(chin);
  bearHead(head,face,0xffffff,0,0,1,true);
  const skull=head.finish().children.at(-1);
  face.finish().children.at(-1).material=naturalCoat;
  const helmet=new T.Group(),loom=new T.Group();
  helmet.name='Induction crown';helmet.position.copy(chin.position);
  bay.add(helmet,loom);headset(helmet);
  const leads=new Figure(loom);
  const receivers=new Figure(bay),signals=new Figure(pilot);
  for(const s of [-1,1]){
    // Screened leads run from each earpiece along the flank to the floor.
    const cable=new T.CatmullRomCurve3([[.314,1.092,.678],[.433,1.07,.539],[.485,.794,.429],
      [.512,.443,.15],[.52,.481,-.133],[.475,.51,-.37],[.404,.336,-.55]]
      .map(([x,y,z])=>new T.Vector3(x*s,y,z))).getPoints(16);
    leads.sweep(([[,,,,j]])=>j===2||j===14?0xe9c57a:0x192d43,
      cable.map((p,j)=>[p.x,p.y,p.z,.026,j]),mobile?5:6);
    // Two little oscilloscopes stay bolted to the car when the bear leaves.
    const x=.404*s;
    receivers.block(0x20455c,x,.148,-.55,.153,.292,.222,.29);
    receivers.block(0xe5cf9e,x,.157,-.653,.134,.202,.032,.29);
    receivers.block(0x0b2532,x,.157,-.67,.122,.18,.029,.33);
    receivers.rod(0xcac5a1,[x,.293,-.55],[x,.347,-.55],.053,.046,10);
    for(let i=0;i<4;i++)receivers.box(0x142939,x+.074*s,.104+.032*i,-.55,.013,.014,.11);
    const trace=s>0?[0,0,2,-3,5,-1,0,0,1,0]:[0,1,0,-1,3,-4,1,0,0,0];
    const point=i=>[x+.011*(i-4.5),.151+trace[i]*.015,-.687];
    // The emissive trace is flat against the display. Join at the
    // peaks to preserve its pulse when the instrument scales vertically.
    const edge=(i,sign)=>{const [x,y,z]=point(i);return [x,y+.01*sign,z];};
    for(let i=1;i<trace.length;i++){
      signals.tri(0x80fce2,edge(i-1,1),edge(i-1,-1),edge(i,-1));
      signals.tri(0x80fce2,edge(i-1,1),edge(i,-1),edge(i,1));
    }
  }
  receivers.finish(null,{weld:true});leads.finish();
  const trace=signals.finish(null,{weld:true}).children.at(-1);
  trace.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const coat=naturalCoat.clone();
  hide.material=skull.material=coat;
  pilot.userData.coat=coat.color;
  return {bay,pilot,helmet,loom,nod(steer,time){
    const gain=.75+.24*Math.abs(steer)+.11*Math.sin(9*time);
    trace.scale.y=gain;trace.position.y=.151*(1-gain);
    chin.rotation.set(.021*Math.sin(time*1.96),-.094*steer,-.033*steer);
  }};
}
