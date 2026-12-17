import * as T from '../vendor/three.module.min.js';
import { lake } from './track.js?v=13';

// Each vehicle gets its own crossing detector and short-lived spray.
// Keep the foam on the lake, even after the car has travelled on.
export function makeSplash(scene,train=false) {
  const count=train?92:58;
  const drops=new T.InstancedMesh(new T.SphereGeometry(1,7,5),
    new T.MeshBasicMaterial({transparent:true,opacity:.9,depthWrite:false}),count);
  drops.name=train?'Coaster spray':'Rover spray';
  drops.frustumCulled=false;
  drops.instanceMatrix.setUsage(T.DynamicDrawUsage);
  drops.renderOrder=4;
  const ring=new T.Mesh(new T.RingGeometry(.91,1,44),
    new T.MeshBasicMaterial({color:0xa4eeef,transparent:true,depthWrite:false,side:T.DoubleSide}));
  ring.rotation.x=-Math.PI/2;
  ring.renderOrder=3;
  scene.add(drops,ring);
  drops.visible=ring.visible=false;
  const jets=Array.from({length:count},(_,i)=>{
    drops.setColorAt(i,new T.Color([0xe8ffff,0x99e9f0,0x69d5e2,0xfffef5][i%4]));
    return {p:new T.Vector3(),v:new T.Vector3()};
  });
  const previous=new T.Vector3(),up=new T.Vector3(0,1,0),unit=new T.Object3D();
  const random=Math.random,dir=new T.Vector3(),motion=new T.Vector3();
  let ready=false,wet=false,age=2,intensity=1;
  // The bow throws a second, finer fan alongside the front seat. Keep
  // it in the seat frame so looking backwards still shows the real wake.
  const mist=train?new T.InstancedMesh(drops.geometry,
    new T.MeshBasicMaterial({color:0xceffff,transparent:true,opacity:.76,depthWrite:false}),62):null;
  if(mist){
    mist.name='Bow spray';mist.frustumCulled=false;mist.visible=false;
    mist.renderOrder=5;scene.add(mist);
  }
  function bow(frame){
    if(!mist)return;
    mist.visible=Boolean(frame)&&age<.68;
    if(!mist.visible)return;
    let n=0;
    for(let i=0;i<62;i++){
      const j=jets[i];
      const t=(age-j.wait*1.5)/(.287+j.r*.56);
      if(t<0||t>1)continue;
      const side=i%2?1:-1;
      const across=side*(.86+j.r*2.8+t*(1.1+j.wait*6.6));
      const lift=.73+t*(3.5+2.24*Math.sin(i*5.7))-2.91*t*t;
      unit.position.copy(frame.point).addScaledVector(frame.forward,3.9-t*2.54)
        .addScaledVector(frame.up,lift).addScaledVector(frame.right,across);
      motion.copy(frame.up).multiplyScalar(3.5+2.24*Math.sin(i*5.7)-5.82*t)
        .addScaledVector(frame.right,side*1.62).addScaledVector(frame.forward,-2.54);
      unit.quaternion.setFromUnitVectors(up,motion.normalize());
      const r=(.029+j.r*.26)*Math.sin(Math.PI*t);
      unit.scale.set(r,2.03*r,r);
      unit.updateMatrix();mist.setMatrixAt(n++,unit.matrix);
    }
    mist.count=n;mist.instanceMatrix.needsUpdate=true;
  }
  return (p,dt,frame,dry=false)=>{
    // Use the bow at the waterline. A warp to a dive site isn't an impact.
    const level=lake.level-(train?.18:.42);
    const inside=p.y<level+(wet?.06:-.06);
    const travel=dir.subVectors(p,previous).length();
    if(dry||ready&&travel>Math.max(7,dt*120)){
      drops.visible=ring.visible=false;
      if(mist)mist.visible=false;
    }
    if(!dry && ready && dt>0 && wet!==inside && travel<Math.max(2,dt*120)){
      const ratio=T.MathUtils.clamp((level-previous.y)/dir.y,0,1);
      ring.position.copy(previous).lerp(p,ratio).y=lake.level+.045;
      intensity=T.MathUtils.clamp(.64+travel/dt*.032,.74,train?1.68:1.2);
      dir.y=0;dir.normalize();
      age=0;
      drops.visible=ring.visible=true;
      for(const [i,j] of jets.entries()){
        const sign=i%2?1:-1,fan=(.6+random()*.74)*sign;
        const along=(train?1.35:0)+(random()-.5)*2.2;
        const power=(2.1+random()*3.2)*intensity;
        j.p.copy(ring.position).addScaledVector(dir,along);
        j.p.x+=fan*dir.z;j.p.z-=fan*dir.x;
        j.v.set(dir.z*sign*power,(inside?5.6:4.5)*(.6+random()*.95)*intensity,-dir.x*sign*power);
        j.v.addScaledVector(dir,(train?14:2.2)*random()*intensity);
        j.r=(.04+.135*random()**2)*intensity;
        j.wait=random()*(train?.155:.087);
      }
    }
    wet=inside;previous.copy(p);ready=true;
    if(!drops.visible)return;
    age+=dt;
    bow(frame);
    const t=Math.min(1,age/1.18);
    ring.scale.setScalar(1.11+intensity*4.2*t);
    ring.material.opacity=.58*(1-t)**2;
    let n=0;
    for(const j of jets){
      const s=age-j.wait;
      if(s<0||s>j.v.y/10)continue;
      unit.position.copy(j.p).addScaledVector(j.v,s);
      unit.position.y-=10*s*s;
      motion.copy(j.v);motion.y-=20*s;
      unit.quaternion.setFromUnitVectors(up,motion.normalize());
      const r=j.r*(1-(s*10/j.v.y)**3);
      unit.scale.set(r,r*(1.42+Math.abs(motion.y)),r);
      unit.updateMatrix();drops.setMatrixAt(n++,unit.matrix);
    }
    drops.count=n;
    drops.instanceMatrix.needsUpdate=true;
    if(t===1&&!n)drops.visible=ring.visible=false;
  };
}
