import * as T from '../vendor/three.module.min.js';

const {PI,sin,cos,hypot,atan2}=Math;
const {lerp,smoothstep}=T.MathUtils;
const rigs=new WeakMap();

// Both hind feet leave and land together. The paired parts can share
// sagittal transforms and stay in the same indexed draw as the coat.
function bind(animal){
  const geo=animal.children.find(o=>o.isMesh).geometry;
  const {position,normal}=geo.attributes;
  position.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage);
  if(animal.name==='kangaroo')geo.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),2.35);
  const rig={position,normal,home:position.array.slice(),rest:normal.array.slice(),
    head:animal.getObjectByName('Head'),standing:true};
  rigs.set(animal,rig);
  return rig;
}

function rotate(rig,start,end,y,z,toY,toZ,angle){
  const c=cos(angle),s=sin(angle),dy=toY-c*y+s*z,dz=toZ-s*y-c*z;
  const {home,rest,position,normal}=rig,p=position.array,n=normal.array;
  for(let i=start;i<end;i+=3){
    p[i+1]=dy+c*home[i+1]-s*home[i+2];
    p[i+2]=dz+s*home[i+1]+c*home[i+2];
    n[i+1]=c*rest[i+1]-s*rest[i+2];
    n[i+2]=s*rest[i+1]+c*rest[i+2];
  }
}

// The toes trail the push-off and reach forward before the next landing.
// Rotate in the same body mesh so the flock costs no extra draw calls.
export function webbedFeet(bird,step,weight=1){
  const feet=bird.userData.webbedFeet;
  if(!feet)return;
  const standing=step<=1e-6||step>=1-1e-6||!weight;
  let rig=rigs.get(bird);
  if(standing&&(!rig||rig.standing))return;
  rig??=bind(bird);
  const {position,normal}=rig,start=feet[0].start,end=feet[1].end;
  if(standing){
    position.array.set(rig.home.subarray(start,end),start);
    normal.array.set(rig.rest.subarray(start,end),start);
  }else{
    const lift=weight*sin(PI*step),kick=sin(2*PI*step);
    for(const foot of feet){
      const swing=lift*(.108+.348*kick+.053*foot.side);
      const pitch=lift*(.229+.419*kick+.065*foot.side);
      const c=cos(swing),s=sin(swing);
      const y=.298-.271*c+.015*s,z=-.064-.271*s-.015*c;
      rotate(rig,foot.start,foot.ankle,.298,-.064,.298,-.064,swing);
      rotate(rig,foot.ankle,foot.end,.027,-.079,y,z,pitch);
    }
  }
  rig.standing=standing;
  for(const attr of [position,normal]){
    attr.clearUpdateRanges();attr.addUpdateRange(start,end-start);
    attr.needsUpdate=true;
  }
}

const hipY=.845,hipZ=-.186,kneeY=.514,kneeZ=.109,heelY=.084,heelZ=-.345;
const thigh=hypot(kneeY-hipY,kneeZ-hipZ),shin=hypot(heelY-kneeY,heelZ-kneeZ);
const thighAngle=atan2(kneeZ-hipZ,kneeY-hipY),shinAngle=atan2(heelZ-kneeZ,heelY-kneeY);

// One period starts at maximum compression. Support lasts 32% of a
// stride. The hip follows a ballistic arc with matching velocity into
// the spring at each landing. The root tracks the lowest point of the
// toes so the shadow and the park collision test see the same clearance.
export function bound(roo,phase,weight,span){
  const rig=rigs.get(roo)??bind(roo);
  const {position,normal,head}=rig;
  if(!weight){
    if(!rig.standing){
      position.array.set(rig.home);normal.array.set(rig.rest);
      position.needsUpdate=normal.needsUpdate=true;
      head.position.set(0,1.489,.335);rig.standing=true;
    }
    return 0;
  }
  rig.standing=false;
  const e=roo.userData.hopRanges,u=phase-Math.floor(phase);
  const support=.16,flight=1-2*support,v=T.MathUtils.clamp((u-support)/flight,0,1);
  const dt=Math.min(u,1-u);
  const arc=dt<support?2*support/flight*((dt/support)**2-1):4*v*(1-v);
  const lift=.49*weight*arc,clearance=.333*weight*sin(PI*v)**2;
  const hip=hipY+lift-clearance;
  // Tip forward over the hips. The neck rises out of the shoulders
  // and the head keeps its own gaze while the forearms trail behind.
  const lean=weight*(.812+.089*cos(2*PI*(u+.025)));
  const c=cos(lean),s=sin(lean);
  rotate(rig,0,e.trunk,hipY,hipZ,hip,hipZ,lean);
  const shoulder=hip+c*(1.205-hipY)-s*(.165-hipZ);
  const forward=hipZ+s*(1.205-hipY)+c*(.165-hipZ);
  const neck=lean-.624*weight,cosNeck=cos(neck),sinNeck=sin(neck);
  for(let i=0;i<e.trunk;i+=3){
    if(rig.home[i+1]<1.25)continue;
    const y=rig.home[i+1]-1.205,z=rig.home[i+2]-.165;
    const w=smoothstep(y,0,.229);
    const p=position.array;
    p[i+1]=lerp(p[i+1],shoulder+y*cosNeck-z*sinNeck,w);
    p[i+2]=lerp(p[i+2],forward+y*sinNeck+z*cosNeck,w);
    const a=lean+(neck-lean)*w,ca=cos(a),sa=sin(a);
    normal.array[i+1]=ca*rig.rest[i+1]-sa*rig.rest[i+2];
    normal.array[i+2]=sa*rig.rest[i+1]+ca*rig.rest[i+2];
  }
  head.position.set(0,shoulder+.284*cosNeck-.17*sinNeck,forward+.284*sinNeck+.17*cosNeck);
  // A delayed flick lifts the tip as the feet reach for the ground.
  rotate(rig,e.trunk,e.tail,hipY,hipZ,hip,hipZ,weight*(.385+.095*cos(2*PI*(u-.107))));
  const flick=weight*(.109+.097*sin(2*PI*(u-.46)));
  for(let i=e.trunk;i<e.tail;i+=3)
    position.array[i+1]+=flick*smoothstep(-rig.home[i+2],1.1,1.89);
  if(e.pouch){
    // Carry the opening on the belly. The joey pivots at its neck so
    // it keeps looking ahead as the mother's shoulders come down.
    const y=.789-hipY,z=.323-hipZ;
    rotate(rig,e.tail,e.pouch,hipY,hipZ,hip,hipZ,lean);
    rotate(rig,e.pouch,e.joey,.789,.323,hip+c*y-s*z,hipZ+s*y+c*z+.068*weight,
      .58*lean+.064*weight*sin(2*PI*u));
  }
  const arm=weight*(.119+.137*sin(2*PI*(u-.028)));
  rotate(rig,e.joey??e.tail,e.wrists,1.205,.165,shoulder,forward,arm);
  // The two paws hang at slightly different depths at rest.
  const middle=(e.wrists+e.arms)/2;
  for(let hand=0;hand<2;hand++){
    const wrist=hand?.412:.348;
    const wristY=shoulder-.287*cos(arm)-(wrist-.165)*sin(arm);
    const wristZ=forward-.287*sin(arm)+(wrist-.165)*cos(arm);
    rotate(rig,hand?middle:e.wrists,hand?e.arms:middle,.918,wrist,wristY,wristZ,weight*1.93+arm);
  }

  // Sweep the long feet back on take-off, tuck them under the belly,
  // then extend both toes ahead. During support cancel ground travel.
  const reach=smoothstep(span,1,2);
  const pitch=weight*(.93+.32*reach)*smoothstep(v,0,.253)*(1-smoothstep(v,.25,.906));
  const ankleZ=heelZ+weight*(.086-span*(u-smoothstep(v,0,1))-
    (.39+.24*reach)*sin(PI*v)**2*(1-v)**2);
  let ankleY=0;
  const cs=cos(pitch),sn=sin(pitch);
  for(let i=e.shins;i<rig.home.length;i+=3)
    ankleY=Math.max(ankleY,sn*(rig.home[i+2]-heelZ)-cs*(rig.home[i+1]-heelY));
  // Intersect the circles of the femur and shin. Choose the forward
  // knee, preserving bone lengths through take-off and compression.
  const dy=ankleY-hip,dz=ankleZ-hipZ,d=hypot(dy,dz);
  const along=(thigh*thigh-shin*shin+d*d)/(2*d);
  const outward=Math.sqrt(Math.max(0,thigh*thigh-along*along));
  const y=hip+(along*dy+outward*dz)/d,z=hipZ+(along*dz-outward*dy)/d;
  rotate(rig,e.arms,e.thighs,hipY,hipZ,hip,hipZ,atan2(z-hipZ,y-hip)-thighAngle);
  rotate(rig,e.thighs,e.shins,heelY,heelZ,ankleY,ankleZ,atan2(ankleZ-z,ankleY-y)-shinAngle);
  rotate(rig,e.shins,rig.home.length,heelY,heelZ,ankleY,ankleZ,pitch);
  position.needsUpdate=normal.needsUpdate=true;
  return clearance;
}

// Stagger four hops and an upright lookout around each of the three
// circuits. Offset the start angles by the mean speed so neighbours
// keep their spacing while one of them pauses.
export function kangarooRun(roo,shadow,groundAt,start,radius,lane){
  const {x,y,z}=roo.position,size=roo.scale.x;
  const step=2*PI/19,span=step*radius/size;
  const head=roo.getObjectByName('Head');
  return time=>{
    const beat=time*1.64+lane*7/3;
    const lap=Math.floor(beat/7),t=beat-7*lap;
    const weight=t<4?1:1-smoothstep(t,4,4.78)+smoothstep(t,6.25,7);
    const hops=4*lap+Math.min(4,t)-4*lane/3;
    const a=start+2*PI*lane/3+step*hops;
    const px=x+radius*cos(a),pz=z+radius*sin(a);
    const surface=groundAt(px,pz)??y;
    const lift=bound(roo,Math.min(t,4),weight,span);
    roo.position.set(px,surface+size*lift,pz);
    roo.rotation.y=-a;
    // The watch animation has already posed the head for this frame.
    head.rotation.y*=1-.74*weight;
    head.rotation.x=lerp(head.rotation.x,.105+.076*cos(2*PI*t),weight*.74);
    shadow.position.set(px,surface,pz);shadow.rotation.y=-a;
    shadow.scale.setScalar(1-.81*lift);
  };
}
