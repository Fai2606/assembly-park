import * as T from '../vendor/three.module.min.js';
import {ceiling} from './decks.js?v=43.6';
import {Figure,group,finish,drum,ribbon,performer,
  foam,cream,nickel,ivory,sides,sin,cos,PI,tau} from './scenics.js?v=42.5';

// Self-lit porcelain with a soft edge. Each group of drifting orbs shares
// one instanced surface and one camera-facing halo, with no point lights.
function lanterns(parent,count){
  const ink=halo=>new T.ShaderMaterial({
    transparent:halo,depthWrite:!halo,blending:halo?T.AdditiveBlending:T.NormalBlending,
    vertexShader:`
      varying vec3 tint;
      varying vec3 n;
      void main(){
        tint=instanceColor;
        n=normalMatrix*normal;
        vec4 eye=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
        #ifdef HALO
          n=position;
          eye.xy+=position.xy*length(instanceMatrix[0].xyz)*2.05;
        #else
          eye=modelViewMatrix*instanceMatrix*vec4(position,1.);
        #endif
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      varying vec3 tint;
      varying vec3 n;
      void main(){
        #ifdef HALO
          float a=1.-smoothstep(.35,1.,length(n.xy));
          gl_FragColor=vec4(tint,.38*a*a);
        #else
          vec3 v=normalize(n);
          float glow=pow(1.-max(0.,v.z),2.);
          float lit=clamp(.55+dot(v,vec3(-.25,.44,.23)),0.,1.);
          vec3 colour=tint*(.69+.69*lit)+vec3(.18*glow+.068*lit*lit);
          gl_FragColor=vec4(colour,1.);
        #endif
        #include <colorspace_fragment>
      }`,
    defines:halo?{HALO:1}:{}
  });
  const dense=count===1;
  const balls=new T.InstancedMesh(new T.SphereGeometry(1,dense?44:18,dense?28:12),ink(false),count);
  const halos=new T.InstancedMesh(new T.PlaneGeometry(2,2),ink(true),count);
  balls.setColorAt(0,new T.Color(0xffffff));
  halos.instanceColor=balls.instanceColor;halos.instanceMatrix=balls.instanceMatrix;
  balls.frustumCulled=halos.frustumCulled=false;
  balls.instanceMatrix.setUsage(T.DynamicDrawUsage);
  parent.add(balls,halos);
  return balls;
}
function orb(g,x,y,z,r,c){
  const ball=lanterns(g,1);
  ball.setColorAt(0,new T.Color(c));
  ball.setMatrixAt(0,new T.Matrix4().makeScale(r,r,r).setPosition(x,y,z));
}
function globe(parent,x,y,z,r,c,tint,tilt){
  const g=group(parent,x,y,z),f=new Figure(g);g.rotation.order='YXZ';g.rotation.z=tilt;
  orb(g,0,0,0,r,c);
  ribbon(f,[tint],0,0,0,1.25*r,.34*r,108);
  f.finish();
  return g;
}
const centre=30;
// A spring follows a moving point on each orbit. The player and nearby
// planets can still send each marble off its track.
// Resolve the moving bear and ball pairs in short steps, including glancing
// hits, then reflect them off the walls and the central planet.
export function driftField(parent,rand){
  const swatches=[0xdd9282,0xe9d6b0,0x82b8aa,0xb76a57,0x5b8d8c,0xcfa464];
  const count=54,mesh=lanterns(parent,count);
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
export function* nightOrbit(parent){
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
  yield;const drift=driftField(parent,rand);yield;
  const planet=globe(parent,centre,6.24,0,3.49,0x76a49a,0xd8ad83,.39);
  const sun=globe(parent,31,5.21,-10,1.37,0xc17869,0xd7bea1,-.69);
  const orbit=group(parent,centre,6.24,0),moon=group(orbit);
  orbit.rotation.order='YXZ';orbit.rotation.x=.93;
  orb(moon,0,0,0,.43,ivory);
  const passengers=['pig','satellite','sheep'].map((kind,i)=>{
    const satellite=group(parent);
    if(i===1){
      const m=new Figure(satellite);
      orb(satellite,0,0,0,.53,0xc4a66b);
      for(const s of sides){
        m.box(0x43636c,s*1.27,0,0,1.54,.056,.87);
        for(let j=0;j<6;j++)m.box(nickel,s*(.56+.282*j),0,0,.031,.083,.83);
      }
      drum(m,nickel,0,.34,0,.034,.59);
      orb(satellite,0,.93,0,.108,cream);m.finish();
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
