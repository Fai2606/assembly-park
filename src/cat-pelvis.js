import * as T from '../vendor/three.module.min.js';
import {surface} from './cat-loaf.js?v=87';

const {lerp,smoothstep:ease,smootherstep,clamp}=T.MathUtils;
const {sin,cos,hypot,sqrt,atan2,PI}=Math;
const v=()=>new T.Vector3();
const seatTilt=-1.09,hockPitch=-1.561;

// The sacrum bears the tail and the two hip sockets. The whole frame
// settles vertically. Its lateral and fore/aft axes stay registered to
// the planted feet. The sockets roll on fixed radii about the sacrum.
// Leave the existing skin containers in body coordinates for gait,
// footwear and grooming. The joints below drive their skin directly.
export function pelvicRig(cat){
  const {body,tail,height}=cat;
  const frame=cat.pelvis??new T.Group();
  if(!cat.pelvis){
    cat.pelvis=frame;frame.name='Sacrum';
    body.add(frame);frame.add(tail);
  }
  const origin=tail.position.clone(),sacrum=origin.clone();
  const rear=cat.legs.filter(l=>l.front<0).map(l=>hindLeg(cat,l,origin));
  const seat=(cat.bobtail?.132:.154)*tail.scale.x;
  const drop=height+origin.y-seat;
  return {restore(){
    frame.position.y=0;
    for(const leg of rear)leg.restore();
  },settle(amount,from,release,rest){
    const tilt=seatTilt*amount;
    frame.position.y=-drop*amount;
    sacrum.copy(origin);sacrum.y+=height+frame.position.y;
    let transfer=0;
    for(const leg of rear)transfer+=leg.place(sacrum,tilt,amount,from,release,rest);
    return transfer;
  }};
}

// Sagittal chain, from the hip through the forward stifle and rear
// tarsus to the metatarsophalangeal joint. Use a fixed-length chain
// in model units even on the wide and short-legged coats.
function hindLeg(cat,leg,origin){
  const {hip,rows}=leg,mesh=hip.children[0],side=Math.sign(hip.position.x);
  const {base,p,finish,restore}=surface(mesh,true);
  const {x:sx,y:sy,z:sz}=hip.scale,center=hip.position;
  const x=center.x,z=center.z,y=cat.height+center.y;
  const seatOrigin=hip.position.clone().sub(origin);
  const rest=[
    v().set(x,y,z),
    v().set(x,.395*sy,z+.109*sz),
    v().set(x,.212*sy,z-.084*sz),
    v().set(x,.054*sy,z-.015*sz)
  ];
  const [P,K,H,T]=rest.map(q=>q.clone());
  const femur=rest[0].distanceTo(rest[1]),tibia=rest[1].distanceTo(rest[2]),met=rest[2].distanceTo(rest[3]);
  // Land farther forward while the leg is free. Keep that footprint
  // through the sit and the whole rest. Measure pad length at the
  // widest 14-sided section, allowing for the narrower coat stances.
  const hipZ=origin.z+sin(seatTilt)*seatOrigin.y+cos(seatTilt)*seatOrigin.z;
  const splay=.033*side*sx;
  const paw=2*rows[1][3]*sz*cos(PI/14);
  // Reserve room for the longest soles even if equipped mid-rest.
  const stepIn=paw*[1,.14,.16,.49,1][cat.build];
  const mtpZ=hipZ+.009*cat.length-sqrt(met*met-splay*splay)*sin(hockPitch)+stepIn;
  const pitch=(a,b)=>atan2(a.z-b.z,a.y-b.y);
  const thigh0=pitch(rest[0],rest[1]),shin0=pitch(rest[1],rest[2]),foot0=pitch(rest[2],rest[3]);
  const first=cat.bobtail?36:42,indices=mesh.geometry.index.array;
  const band=new Uint8Array(p.count);
  for(let j=0;j<13;j++)for(let i=0;i<84;i++){
    const k=i%6;
    band[indices[first+j*84+i]]=j+(k===1||k===2||k===4?1:0);
  }
  for(let i=first+13*84;i<first+13*84+36;i++)band[indices[i]]=13;
  const ankle=cat.bobtail?5:6,knee=cat.bobtail?9:10;
  const pts=rows.map(([h,at,,,color,out=0])=>v().set(x+out*sx,y+h*sy,z+at*sz));
  const sections=pts.map(q=>({at:q.clone(),c:1,s:0}));
  const a=v(),b=v();
  const step=s=>clamp((s-(side>0?.055:.26))/(side>0?.205:.26),0,1);
  const pose={hip:P,stifle:K,hock:H,mtp:T,femur,tibia,met};
  function place(sacrum,tilt,amount,from,release,restTime){
    // Reverse the same steps with the pelvis. On a mid-sit interruption
    // this releases the reaching paw before the hip can overtake its heel.
    // From a full seat give both hind feet their own lift window even
    // on a slow frame, with very little clearance under the folded knee.
    const back=clamp((release-(side>0?.33:.59))/(side>0?.26:.31),0,1);
    const t=from>=.9?1-back:step(amount);
    const stride=smootherstep(t,.09,.91),lift=sin(PI*t)**2;
    const c=cos(tilt),s=sin(tilt);
    P.set(x,sacrum.y+c*seatOrigin.y-s*seatOrigin.z,sacrum.z+s*seatOrigin.y+c*seatOrigin.z);
    T.copy(rest[3]);
    T.x=lerp(x,side*.178*sx,stride)+side*.02*lift;
    T.z=lerp(T.z,mtpZ,stride);
    const low=Math.max(ease(restTime,.14,1.46),from?ease(amount,.1,.44):0);
    T.y+=.079*lift*(1-.74*low)+(cat.height-cat.body.position.y)*(1-amount);
    const swing=lerp(foot0,hockPitch,amount+.14*stride*(1-amount));
    const spread=splay*amount,projected=sqrt(met*met-spread*spread);
    H.set(T.x-spread,T.y+projected*cos(swing),T.z+projected*sin(swing));
    // Intersect the two segment circles in the plane of flexion.
    // Subtract the small lateral offset first. Always take the forward
    // solution, including the reversal of an interrupted sit.
    K.x=lerp(P.x,H.x,.61)+side*.018*sx*amount;
    const dy=H.y-P.y,dz=H.z-P.z,d=hypot(dy,dz);
    const r2=femur*femur-(K.x-P.x)**2,l2=tibia*tibia-(K.x-H.x)**2;
    const axial=(d*d+r2-l2)/(2*d),height=sqrt(Math.max(0,r2-axial*axial));
    K.y=P.y+(dy*axial+dz*height)/d;
    K.z=P.z+(dz*axial-dy*height)/d;
    leg.fold=pose;
    const thigh=pitch(P,K)-thigh0,shin=pitch(K,H)-shin0,foot=swing-foot0;
    // Rotate a section about its two neighbouring joint centres.
    // Taper the rotation at each crease, keeping the pads rigid.
    function rotate(dst,point,joint,bind,angle){
      const dy=point.y-bind.y,dz=point.z-bind.z;
      dst.set(joint.x+point.x-bind.x,joint.y+dy*cos(angle)-dz*sin(angle),
        joint.z+dz*cos(angle)+dy*sin(angle));
    }
    for(let j=0;j<rows.length;j++){
      const q=sections[j],pt=pts[j],f=ease(j,2,ankle);
      let ang=0;
      if(j<=2){
        q.at.copy(pt).add(T).sub(rest[3]);
      }else if(j<=ankle){
        rotate(a,pt,T,rest[3],foot);
        rotate(b,pt,H,rest[2],foot);
        q.at.lerpVectors(a,b,f);
        ang=foot*ease(j,2,4.5)*(1-.23*ease(j,ankle-1,ankle));
        q.at.y-=ease(amount,.34,1)*sy*(j===3?.026:j===4?.014:.005);
      }else if(j<=knee){
        rotate(a,pt,H,rest[2],shin);
        rotate(b,pt,K,rest[1],shin);
        q.at.lerpVectors(a,b,ease(j,ankle,knee));
        ang=lerp(shin,thigh,.45*ease(j,knee-2,knee));
      }else{
        rotate(a,pt,K,rest[1],thigh);
        rotate(b,pt,P,rest[0],thigh);
        q.at.lerpVectors(a,b,ease(j,knee,12));
        ang=thigh;
      }
      // Once the thigh touches the shin the coat bridges them as one
      // surface. Follow their outer envelope instead of folding the
      // thickest two sections back through one another.
      if(j>ankle){
        const close=ease(shin-thigh,.18,1.21);
        const h=(j-ankle)/(13-ankle),u=ease(h,.27,1);
        a.lerpVectors(H,K,.59*ease(h,0,.61)).lerp(P,.83*u);
        a.y=lerp(H.y,Math.max(P.y,K.y)+.155*sy,h);
        a.x=lerp(H.x,P.x,u)-side*.069*sx*ease(h,0,.6);
        q.at.lerp(a,close);
        ang=lerp(ang,-.17*sin(PI*h),close);
      }
      q.c=cos(ang);q.s=sin(ang);
    }
    const live=Math.max(ease(amount,0,.12),ease(t,.01,.27));
    // catFeet already compensated for the standing breath before the
    // body was seated. Remove that correction from the remaining gait.
    const breath=(1-live)*amount*(cat.height-cat.body.position.y)/sy;
    for(let i=0;i<p.count;i++){
      const j=band[i],at=pts[j],q=sections[j];
      const dy=base.getY(i)*sy+y-at.y,dz=base.getZ(i)*sz+z-at.z;
      const px=base.getX(i)+(q.at.x-at.x)/sx;
      const py=(q.at.y-y+dy*q.c-dz*q.s)/sy;
      const pz=(q.at.z-z+dz*q.c+dy*q.s)/sz;
      p.setXYZ(i,lerp(p.getX(i),px,live),lerp(p.getY(i),py,live)-breath,lerp(p.getZ(i),pz,live));
    }
    finish(live,amount);
    return -side*lift;
  }
  return {place,restore(){leg.fold=null;restore();}};
}
