import * as T from '../vendor/three.module.min.js';
import {ceiling} from './decks.js?v=38';
import {Figure,group,finish,drum,oval,ribbon,performer,
  foam,salmon,cream,lemon,nickel,ivory,bronze,sides,sin,cos,PI,tau} from './scenics.js?v=38';

function globe(parent,x,y,z,r,c,tint,tilt){
  const g=group(parent,x,y,z),f=new Figure(g);g.rotation.order='YXZ';g.rotation.z=tilt;
  oval(f,c,0,0,0,r,r,r,30,17);
  for(let j=0;j<3;j++){
    const a=.13+j*.19,b=a+.09;
    drum(f,tint,0,a*r,0,Math.sqrt(1-a*a)*r+.016,(b-a)*r,Math.sqrt(1-b*b)*r+.016,32);
  }
  ribbon(f,[tint,tint,tint,tint,tint,tint,bronze,cream],0,0,0,1.31*r,.34*r,96);
  for(let i=0;i<5;i++)oval(f,i%2?cream:salmon,...[1.5*r*cos(i*tau/5),0,1.5*r*sin(i*tau/5)],r*.069);
  ribbon(f,[cream],0,.003,0,1.69*r,.049*r,56);f.finish();
  return g;
}
const centre=30;
// A spring follows a moving point on each orbit. The player and nearby
// planets can still send each marble off its track.
// Resolve the moving bear and ball pairs in short steps, including glancing
// hits, then reflect them off the walls and the central planet.
export function driftField(parent,rand){
  const swatches=[0xdd9282,0xe9d6b0,0x82b8aa,0xb76a57,0x5b8d8c,0xcfa464];
  const count=54,mesh=new T.InstancedMesh(new T.SphereGeometry(1,18,12),
    new T.MeshPhongMaterial({shininess:33,specular:0x625a48}),count);
  mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);parent.add(mesh);
  const M=new T.Matrix4(),S=new T.Vector3(),Q=new T.Quaternion(),D=new T.Vector3(),aim=new T.Vector3();
  const paw=new T.Vector3(),velocity=new T.Vector3(),last=new T.Vector3();
  const bodies=Array.from({length:count},(_,i)=>{
    const a=i?i*2.4:PI,rx=i?9+rand()*14:23,rz=8+rand()*5.6,rate=.118+rand()*.127;
    const home=new T.Vector3(centre+rx*cos(a),i?1.84+rand()*8.86:1.64,rz*sin(a));
    mesh.setColorAt(i,new T.Color(swatches[i%6]));
    return {a,rx,rz,rate,home,p:home.clone(),v:new T.Vector3(),r:.21+rand()**2*.51};
  });
  let prev=-1;
  const clamp=T.MathUtils.clamp;
  return (t,x,z,y)=>{
    const reset=prev<0||t-prev>.15,dt=clamp(t-prev,0,.075),n=Math.ceil(dt/.014),h=dt/(n||1);
    paw.set(x,y+.85,z);velocity.subVectors(paw,last);
    if(t-prev>.15||velocity.lengthSq()>4||dt<=0)velocity.setScalar(0);
    else velocity.multiplyScalar(1/dt).clampLength(0,10);
    prev=t;last.copy(paw);
    for(let k=0;k<n;k++)for(let i=0;i<count;i++){
      const {p,v,home,r,a,rx,rz,rate}=bodies[i],theta=a+rate*(t-dt+(k+1)*h);
      aim.set(centre+rx*cos(theta),home.y+.69*sin(theta*3),rz*sin(theta));
      if(reset&&k===0){p.copy(aim);v.setScalar(0);}
      v.addScaledVector(aim.sub(p),h*2.1).multiplyScalar(Math.exp(-1.9*h));
      p.addScaledVector(v,h);
      const d=D.subVectors(p,paw).length(),limit=r+1.1;
      if(d<limit){
        if(d<.001)D.set(0,0,1);else D.divideScalar(d);
        p.addScaledVector(D,limit-d);
        v.addScaledVector(D,Math.max(0,1.22*(velocity.dot(D)-v.dot(D))+1.14)).clampLength(0,10);
      }
      for(let j=0;j<i;j++){
        const b=bodies[j],len=D.subVectors(p,b.p).lengthSq(),reach=r+b.r;
        if(len>=reach*reach||len<1e-8)continue;
        const dist=Math.sqrt(len);D.divideScalar(dist);
        const kick=Math.max(0,.85*(D.dot(b.v)-D.dot(v)));
        v.addScaledVector(D,kick);b.v.addScaledVector(D,-kick);
        p.addScaledVector(D,.5*(reach-dist));b.p.addScaledVector(D,-.5*(reach-dist));
      }
      for(const axis of ['x','y','z']){
        const bound=clamp(p[axis],(axis==='x'?5:axis==='y'?.28:-14.6)+r,(axis==='x'?55.4:axis==='y'?ceiling-.65:14.6)-r);
        if(bound!==p[axis]){p[axis]=bound;v[axis]*=-.81;}
      }
      for(const [cx,cz,core] of [[centre,0,6.35]]){
        const radial=D.set(p.x-cx,0,p.z-cz).length();
        if(radial<core+r){
          D.normalize();p.addScaledVector(D,core+r-radial);
          v.addScaledVector(D,Math.max(0,-1.8*v.dot(D)));
        }
      }
    }
    bodies.forEach(({p,r},i)=>mesh.setMatrixAt(i,M.compose(p,Q,S.setScalar(r))));
    mesh.instanceMatrix.needsUpdate=true;
  };
}
export function nightOrbit(parent){
  const f=new Figure(parent),l=new Figure(parent);
  let seed=317;
  const rand=()=>((seed=(seed*16807)%2147483647)/2147483647);
  // Continue the star field below the orbit, with no visible plinth.
  for(let j=0;j<2640;j++){
    const x=4.6+50.93*rand(),y=.16+(ceiling-.54)*rand(),z=15.39-30.78*rand();
    const r=j%39?.012+rand()*.025:.074,c=j%8?0xaab5b9:j%3?cream:foam;
    const point=(u,v)=>j<1000?[x+u,y+v,j%2?-15.84:15.84]:j<1370?[55.76,y+v,z+u]:[x+u,j%2?ceiling-.12:.026,z+v];
    l.tri(c,point(-r,0),point(0,r*1.32),point(r,0));l.tri(c,point(-r,0),point(0,-r*1.32),point(r,0));
  }
  const drift=driftField(parent,rand);
  const planet=globe(parent,centre,6.24,0,3.49,0x76a49a,0xd8ad83,.39);
  const sun=globe(parent,31,5.21,-10,1.37,0xc17869,0xd7bea1,-.69);
  // An inclined brass armillary ring, with a clockwork moon running on it.
  const orbit=group(parent,centre,6.24,0),hoop=new Figure(orbit);orbit.rotation.order='YXZ';orbit.rotation.x=.93;
  ribbon(hoop,[bronze],0,0,0,5.59,.155,96);
  for(let j=0;j<72;j++){
    const a=j*PI/36;
    oval(hoop,j%6?cream:lemon,5.67*sin(a),0,5.67*cos(a),j%6?.042:.112);
  }
  hoop.finish();
  const moon=group(orbit),stone=new Figure(moon);
  oval(stone,ivory,0,0,0,.43);stone.finish();
  const passengers=['pig','satellite','sheep'].map((kind,i)=>{
    const satellite=group(parent);
    if(i===1){
      const m=new Figure(satellite);
      oval(m,0xc4a66b,0,0,0,.53);
      for(const s of sides){
        m.box(0x43636c,s*1.27,0,0,1.54,.056,.87);
        for(let j=0;j<6;j++)m.box(nickel,s*(.56+.282*j),0,0,.031,.083,.83);
      }
      drum(m,nickel,0,.34,0,.034,.59);
      oval(m,cream,0,.93,0,.108);m.finish();
    }else{
      const {body}=performer(satellite,kind,2.02+i*.19,i+1);
      body.position.y=-1.04;body.rotation.y=PI/2;
    }
    return satellite;
  });
  finish(f,l);
  return (t,x,z,y)=>{
    drift(t,x,z,y);
    planet.position.y=6.25+.27*sin(t*.76);planet.rotation.z=.42+.15*sin(t*.21);
    planet.rotation.y=t*.39;
    orbit.position.y=planet.position.y;orbit.rotation.y=-t*.164;
    sun.position.set(centre+20*cos(t*.139),7.14+1.94*cos(t*.32),11.93*sin(t*.139));
    sun.rotation.z=-.69+.11*cos(t*.68);sun.rotation.y=t*.56;
    moon.position.set(5.67*sin(t*.46),0,5.67*cos(t*.46));
    passengers.forEach((g,j)=>{
      const a=t*.202+j*tau/3,r=9.26+j*1.17;
      const u=centre+(r+4.9)*sin(a),v=r*cos(a),d=Math.hypot(x-u,z-v);
      const lift=1-Math.min(1,Math.max(0,(d-2.3)/2.82)),h=4.31+1.49*cos(a*2+j);
      g.position.set(u,h+lift*(ceiling-3.32-h),v);
      g.rotation.set(.19*cos(2*a),a,.37*sin(a*2)+a*.67);
    });
  };
}
