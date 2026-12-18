import {footfall} from './footfalls.js?v=61';
import * as T from '../vendor/three.module.min.js';
import {Figure,bearBody,naturalCoat} from './menagerie.js?v=54';
import {mobile} from './mobile.js?v=43.6';
import {bindRinse} from './rinse-bear.js';
import {bearFace} from './bear-shape.js';

const red=0xb82f30,size=1.21;
// The same skull fits the open-air walker and the induction cap.
export function bearHead(f,d,fur,z=0,y=0,scale=1,pilot=false,ears){
  bearFace(f,d,fur,pilot?'pilot':'driver',
    {y:y+.023*Math.abs(scale),z:z-.022*scale,scale:scale*.714,ears});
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
  return cloth.finish(null,{weld:true}).children.at(-1);
}

// A shared bend from shoulder to occiput. The upper back settles as the
// elbows fold, then the neck follows the head. The throat and shoulder
// sockets move less than the crest. Use the same field on the woven band
// and its cape, including both copies of each colour seam.
function bindNape(mesh,base,normal){
  const {position:p,normal:n}=mesh.geometry.attributes;
  p.setUsage(T.DynamicDrawUsage);n.setUsage(T.DynamicDrawUsage);
  const {smoothstep:s}=T.MathUtils;
  // Keep the pointed hem on the coat when the back rounds. Let the
  // broader cloth lie closer to the shoulder as the weight transfers.
  const hem=(x,y,z)=>base?0:-.022*(1-s(z,-.173,-.036))+
    (.010+.008*s(Math.abs(x),.16,.36))*s(y,.92,1.119)*s(z,-.079,.128)*(1-s(z,.435,.589));
  const chest=(x,y,z)=>hem(x,y,z)+.14*s(z,-.17,.53)*s(y,.415,1.116)
    +.131*(1-s(z,.22,.71))*s(y,.475,.81)
    +.088*s(Math.abs(x),.149,.328)*s(z,-.815,-.244)*(1-s(z,-.032,.32))*s(y,.42,.575)*(1-s(y,.63,.976));
  const neck=(y,z)=>.352*s(z,.143,.968)*s(y,.31,1.24);
  const taper=z=>(base ? .35 : .118)*s(z,.619,.838);
  // Cache the local slope once, including the lateral fall of the ribs.
  const points=[],h=.0001;
  for(let i=0;i<p.count;i++){
    const j=3*i,x=p.array[j],y=p.array[j+1],z=p.array[j+2];
    if(y<=.366)continue;
    points.push({i,j,x,y,xn:n.array[j],yn:n.array[j+1],zn:n.array[j+2],
      a:chest(x,y,z),b:neck(y,z),w:taper(z),
      ax:(chest(x+h,y,z)-chest(x-h,y,z))/(2*h),
      ay:(chest(x,y+h,z)-chest(x,y-h,z))/(2*h),by:(neck(y+h,z)-neck(y-h,z))/(2*h),
      az:(chest(x,y,z+h)-chest(x,y,z-h))/(2*h),bz:(neck(y,z+h)-neck(y,z-h))/(2*h),
      xz:x*(taper(z+h)-taper(z-h))/(2*h)});
  }
  const v=new T.Vector3();
  let lastChest=0,lastNeck=0;
  return (low,bend)=>{
    if(low===lastChest&&bend===lastNeck)return;
    lastChest=low;lastNeck=bend;
    for(const {i,j,x,y,xn,yn,zn,a,b,w,ax,ay,by,az,bz,xz} of points){
      const sy=1-ay*low-by*bend,sx=1-w*bend;
      const py=y-a*low-b*bend;
      p.setX(i,x*sx);p.setY(i,py);
      // Inverse transpose of the bend. Share the folded rest surface
      // with the stride solver before it plants the paws in ground space.
      const nx=(xn*sy+yn*ax*low)/sx;
      v.set(nx,yn,zn*sy+yn*(az*low+bz*bend)+nx*xz*bend);
      if(low||bend)v.normalize();
      n.setXYZ(i,v.x,v.y,v.z);
      if(base){
        base[j]=x*sx;base[j+1]=py;
        v.toArray(normal,j);
      }
    }
    p.needsUpdate=n.needsUpdate=true;
  };
}

// Resting limb contours, from the pad through the wrist or ankle.
// Place the trailing edge on the deck. The leading edge rolls over the
// planted paw. The last ring before the socket returns to the shoulder.
// Lateral centre, half width, depth centre, half depth, height, roll, fullness, heel drop.
const arm=[
  null,null,
  [.246,.121,.744,.17,.094,.012,.002,.064],
  [.252,.132,.654,.176,.108,.056,.005,.045],
  [.245,.144,.562,.187,.092,.076,.005,.009],
  [.235,.155,.453,.196,.091,.082,.004,0],
  [.228,.18,.429,.207,.109,.081,.026,0],
  [.225,.197,.418,.226,.123,.076,.046,0]
];

const hock=[
  null,null,
  [.309,.119,-.445,.171,.065,.012,.005,.039],
  [.297,.133,-.501,.182,.072,.031,.015,.03],
  [.279,.154,-.538,.194,.073,.047,.03,.016],
  [.265,.172,-.548,.218,.081,.045,.039,.026],
  [.256,.185,-.547,.23,.110,.037,.069,.015],
  [.25,.191,-.542,.251,.124,.041,.069,0]
];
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
  const vertical=new Float32Array(p.count),fold=new Float32Array(p.array.length);
  for(const {first,end,claws,last,fore,s} of feet)for(let i=first;i<last;i++){
    if(i>=end&&i<claws)continue;
    const row=i<end?(i-first)>>3:0,w=influence[row];
    if(row>0){
      const u=Math.cos((i-first)*Math.PI/4),l=Math.sin((i-first)*Math.PI/4);
      const section=(fore?arm:hock)[row];
      if(section){
        const [x,width,z,depth,y,rollY,bulge,drop]=section;
        // As the carpus folds, the back of the paw rolls down first.
        const heel=Math.max(0,-l);
        v.set(s*x+u*width,y+l*rollY+bulge*u*s-heel*drop,z+l*depth).toArray(fold,3*i);
      }else if(row===1)fold[3*i+1]=.009-.029*Math.max(0,-l);
      else if(row===8)fold[3*i+1]=fore ? .046*Math.max(0,l):
        .009*(1-T.MathUtils.smoothstep(Math.abs(base[i*3]),.103,.27));
    }
    vertical[i]=.65*w+.35*T.MathUtils.clamp((.47-base[3*i+1])/.378,0,1);
  }
  p.setUsage(T.DynamicDrawUsage);n.setUsage(T.DynamicDrawUsage);
  g.computeBoundingSphere();g.boundingSphere.radius+=.42;
  // Soft underside between the leg openings. Leave the entire socket
  // boundary alone, including the duplicate vertices at the leg seams.
  const belly=[];
  for(let i=0;i<feet[0].first;i++){
    const j=3*i;
    if(base[j+1]<.427&&Math.abs(base[j+2])<.36)belly.push(j+1);
  }
  // Re-fit normals only on the rings that actually roll onto the floor.
  const tri=g.index.array,patch=[],sum=new Float32Array(n.array.length);
  const ab=new T.Vector3(),ac=new T.Vector3();
  for(let i=0;i<tri.length;i+=3){
    const x=tri[i],y=tri[i+1],z=tri[i+2];
    if(feet.some(leg=>Math.min(x,y,z)>=leg.first&&Math.max(x,y,z)<leg.claws))patch.push(x,y,z);
  }
  function rollNormals(k){
    sum.fill(0);
    for(let i=0;i<patch.length;i+=3){
      const x=patch[i],y=patch[i+1],z=patch[i+2];
      a.fromBufferAttribute(p,x);
      ab.fromBufferAttribute(p,y).sub(a);ac.fromBufferAttribute(p,z).sub(a);
      ab.cross(ac).normalize();
      for(let j=i;j<i+3;j++){
        const q=3*patch[j];
        sum[q]+=ab.x;sum[q+1]+=ab.y;sum[q+2]+=ab.z;
      }
    }
    for(const leg of feet)for(let i=leg.first+8;i<leg.end;i++){
      a.fromArray(sum,i*3).normalize();
      v.fromBufferAttribute(n,i).lerp(a,k).normalize();
      n.setXYZ(i,v.x,v.y,v.z);
    }
  }
  function stride(phase,weight,jump,float,t,run,span,act,walking){
    mesh.parent.updateMatrix();
    ground.copy(mesh.parent.matrix).invert();
    for(const j of belly){
      p.array[j]=base[j]-(act?.belly||0)*(Math.abs(base[j-1])<.05?.049:.033);
    }
    for(const leg of feet){
      // Keep four distinct beats into a running walk. A hind paw is
      // coming under the hip before the forepaw on that side lands.
      const beat=walking?phase+(leg.fore?1:-1)*.222*Math.PI*run:phase;
      const {sweep,lift,curl,fore,z,first,end,claws,last}=footfall(beat,leg.s,leg.fore,run,false,leg);
      const paddle=1.6*t+(leg.s>0?0:Math.PI)+(fore?2.4:0);
      let travel=act?(fore?act.fore+leg.s*act.split:act.hind+leg.s*(act.stagger||0)):
        weight*(span*sweep-(fore?.055:-.055))-.17*float*Math.sin(paddle);
      let rise=act?(fore?act.lift+leg.s*act.unweight:act.kick+leg.s*(act.heel||0)):.116*weight*lift*(1-.65*jump)+.087*jump;
      let pitch=act?(fore?act.curl:act.toe):Math.min(.29*curl*weight+.18*jump,3.1*rise);
      if(act?.mix){
        travel=T.MathUtils.lerp(travel,weight*(span*sweep-(fore?.055:-.055)),act.mix);
        rise=T.MathUtils.lerp(rise,.116*weight*lift,act.mix);
        pitch=T.MathUtils.lerp(pitch,Math.min(.29*curl*weight,3.1*rise),act.mix);
      }
      const foot=act?.soles?.[(leg.s>0?2:0)+(fore?1:0)];
      const spread=foot?foot.x:act?(fore?leg.s*act.wide+(act.flare||0):leg.s*act.hip+(act.flank||0)):0;
      if(foot){
        pitch=foot.pitch;
        travel=foot.z+.059*(1-Math.cos(pitch))+.098*Math.sin(pitch);
        rise=foot.y-.098*(1-Math.cos(pitch))+.059*Math.sin(pitch);
      }
      const c=Math.cos(pitch),s=Math.sin(pitch);
      for(let i=first;i<last;i++){
        if(i>=end&&i<claws)continue;
        const row=i<end?(i-first)>>3:0,w=influence[row],r=roll[row];
        const j=i*3,h=base[j+1]-.098,d=base[j+2]-z;
        if(act){
          // A ground-space pad and a fixed socket. Use height rather than
          // ring index as the leg folds against the belly: the inner edge
          // of a thigh ring is much lower than its outer edge.
          const f=fore?.425+.22*(Math.abs(base[j])-.1):.391+.55*(Math.abs(base[j])-.1);
          const q=1-T.MathUtils.clamp((base[j+1]-.031)/f,0,1);
          v.set(base[j]+spread,.098+rise+c*h-s*d,z+travel+s*h+c*d).applyMatrix4(ground);
          const dx=v.x-base[j],dy=v.y-base[j+1],dz=v.z-base[j+2];
          let px=base[j]+dx*q,py=base[j+1]+dy*q,pz=base[j+2]+dz*q;
          if(act.belly&&row){
            const k=act.belly;
            if(row===1||row===8)py+=k*fold[j+1];
            else{
              v.fromArray(fold,j);
              // Keep the wrist attached to its paw as one side steps back.
              const grip=(8-row)/6;
              if(fore){
                v.x+=grip*(spread-leg.s*.032);
                v.y+=grip*rise;
                v.z+=grip*(travel-.1675);
              }else{
                v.x+=grip*(spread-leg.s*.098);
                v.y+=grip*rise;
                v.z+=grip*(travel-.115)+act.shift*(row-2)*.13;
              }
              v.applyMatrix4(ground);
              px+=k*(v.x-px);py+=k*(v.y-py);pz+=k*(v.z-pz);
            }
          }
          p.setXYZ(i,px,py,pz);
          const ny=normal[j+1],nz=normal[j+2];
          a.set(normal[j],c*ny-s*nz,s*ny+c*nz).transformDirection(ground);
          v.fromArray(normal,j).lerp(a,q);
          if(row>1&&q>0){
            v.y=(f*v.y+dx*v.x+dz*v.z)/Math.max(.09,f-dy);
          }
          v.normalize();
          n.setXYZ(i,v.x,v.y,v.z);
          continue;
        }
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
    if(act?.belly)rollNormals(act.belly);
    p.needsUpdate=n.needsUpdate=true;
  }
  return {stride,rinse:bindRinse(mesh,feet,base,normal),neck:bindNape(mesh,base,normal)};
}

// Tilt the two existing ear cups about their buried roots. No extra draws.
function bindEars(mesh,ears){
  const {position:p,normal:n}=mesh.geometry.attributes;
  const base=p.array.slice(),norm=n.array.slice();
  const v=new T.Vector3(),q=new T.Quaternion(),e=new T.Euler();
  p.setUsage(T.DynamicDrawUsage);n.setUsage(T.DynamicDrawUsage);
  let previous=0,last=0;
  return function listen(amount,flick=0){
    if(previous===amount&&last===flick)return;
    previous=amount;last=flick;
    for(const {first,end,s} of ears){
      q.setFromEuler(e.set(.29*amount+s*.143*flick,-s*.12*amount,s*.17*amount+.325*flick));
      for(let i=first;i<end;i++){
        const x=s*.159;
        v.fromArray(base,i*3);
        v.x-=x;v.y-=.147;v.z-=.038;
        v.applyQuaternion(q);
        p.setXYZ(i,v.x+x,v.y+.147,v.z+.038);
        v.fromArray(norm,i*3).applyQuaternion(q);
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
  const {mesh,feet}=bearBack(hide,'driver'),{stride,rinse,neck}=bindStride(mesh,feet);
  const face=new Figure(chin),detail=new Figure(chin);
  const ears=[];
  bearHead(face,detail,0xffffff,0,0,1,false,ears);
  const fur=naturalCoat.clone(),skull=face.finish().children.at(-1);
  const listen=bindEars(skull,ears);
  mesh.material=skull.material=fur;
  detail.finish().children.at(-1).material=naturalCoat;
  const collar=bindNape(scarf(hide));
  const shadow=new T.Mesh(new T.CircleGeometry(1,28),new T.MeshBasicMaterial({color:0x142439,depthWrite:false,transparent:true}));
  shadow.rotation.x=-Math.PI/2;root.add(shadow);
  let phase=0;
  return {root,fur,shadow,pose(t,walk,weight,jump,float,eat=0,nod=0,load=0,scent,act){
    const run=T.MathUtils.smoothstep(weight,.38,.93),span=.78+.41*run;
    phase=(phase+walk*2*Math.PI/(span*size))%(Math.PI*2);
    const high=T.MathUtils.clamp(jump*1.6,0,1),effort=Math.min(1,weight*3.1);
    // A slow walk carries more sideways weight. At speed let the nose
    // trail the shoulder and damp the swing instead of shaking faster.
    const gait=scent?T.MathUtils.smoothstep(weight,.033,.52)*(.73-.39*run)*(act?act.mix:1):0;
    const sway=gait*Math.sin(phase-1.15),dip=gait*Math.cos(phase*2-2.44-.27*run);
    hide.position.x=.033*sway;
    hide.position.y=(act?.soles?0:.012*Math.sin(2.3*t))+(scent||act?-.064*dip:.026*weight*Math.sin(phase*2))-.069*load;
    hide.rotation.z=(scent||act?-.077*sway:.039*weight*Math.sin(phase))+float*.11*Math.cos(t*1.2);
    hide.rotation.x=float*.14*Math.sin(t*.92)-.045*eat+.041*nod;
    const reach=scent?.reach||0,lean=scent?.lean||0,press=scent?.load||0;
    hide.rotation.x+=press;
    hide.rotation.z-=.19*lean;
    hide.position.z=.041*reach-press*.87;
    if(act){
      const pitch=(act.front-act.back)/1.12;
      hide.position.y-=.47*act.front+.53*act.back;
      hide.rotation.x+=pitch;
      hide.position.z+=act.shift-.81*Math.sin(pitch);
    }
    const wash=root.userData.bathing;
    const low=act?.belly||0,bend=act?.nape||0;
    neck(low,bend);collar(low,bend);
    if(!wash)stride(phase,effort,high,float,t,run,span,act,scent);
    if(act)hide.position.y+=act.offset/size;
    listen((scent?.ears||0)+(act?.ears||0),act?.splay);
    chin.position.set(.137*lean+.025*sway,1.078+.047*eat-.019*nod+.036*reach-.77*press+(act?.nose||0)-.019*dip,
      .788+.039*reach+(act?.reach||0));
    const breath=(scent||act ? .011 : .034)*Math.cos(1.7*t);
    const nodStep=(scent||act) ? .086*gait*Math.cos(phase*2-3.11) : .058*Math.sin(phase*2)*weight;
    chin.rotation.set(nodStep+breath+
      (act?act.head:-.09*high)+.021*eat+.247*nod+.097*load+(scent?.pitch||0),
      (act?act.turn:scent?scent.yaw:.12*Math.sin(t*.94)*(1-weight)*(1-eat))+.182*gait*Math.sin(phase-1.93),
      act?act.tilt:scent?-.031*sway+.169*lean:-.025*Math.sin(phase));
    shadow.position.set(0,(.043-jump)/size,0);shadow.rotation.set(-Math.PI/2,0,0);
    shadow.scale.set(.55+(act?.hip||0),.97+(act?.wide||0),1);shadow.material.opacity=.29/(1+jump);
    if(wash&&!rinse(wash,chin,shadow))stride(phase,effort,0,float,t,run,span);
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
  receivers.finish(null,{weld:true});
  const wires=leads.finish().children.at(-1);
  const trace=signals.finish(null,{weld:true}).children.at(-1);
  trace.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const coat=naturalCoat.clone();
  hide.material=skull.material=coat;
  pilot.userData.coat=coat.color;
  // Leave the floor, pickups, canopy hinge and unplug stroke alone.
  // A little lateral shear loads the near shoulder without sliding a paw.
  // Carry the top of each flexible lead with its earpiece.
  const wire=wires.geometry.attributes.position,rest=wire.array.slice();
  wire.setUsage(T.DynamicDrawUsage);
  const v=new T.Vector3(),base=new T.Vector3(),pivot=chin.position.clone();
  let peeking=false;
  pilot.peek=side=>{
    peeking=!!side;
    const lift=Math.abs(side),shift=.084*side;
    trunk.matrixAutoUpdate=!peeking;
    trunk.matrix.set(1,shift/1.078,0,0, 0,1+.014*lift,0,0, 0,0,1,0, 0,0,0,1);
    trunk.matrixWorldNeedsUpdate=true;
    helmet.position.x=chin.position.x=shift;
    helmet.position.z=chin.position.z=pivot.z-.021*lift;
    helmet.rotation.set(-.127*lift,.145*side,-.046*side);
    chin.rotation.x+=helmet.rotation.x;
    chin.rotation.y+=helmet.rotation.y;
    chin.rotation.z+=helmet.rotation.z;
    for(let i=0;i<wire.count;i++){
      base.fromArray(rest,i*3);
      const k=T.MathUtils.smoothstep(base.y,.395,1.04);
      v.copy(base).sub(pivot).applyQuaternion(helmet.quaternion).add(chin.position);
      base.lerp(v,k);
      wire.setXYZ(i,base.x,base.y,base.z);
    }
    wire.needsUpdate=true;
  };
  return {bay,pilot,helmet,loom,nod(steer,time){
    if(peeking)pilot.peek(0);
    const gain=.75+.24*Math.abs(steer)+.11*Math.sin(9*time);
    trace.scale.y=gain;trace.position.y=.151*(1-gain);
    chin.rotation.set(.021*Math.sin(time*1.96),-.094*steer,-.033*steer);
  }};
}
