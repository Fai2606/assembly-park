import * as T from '../vendor/three.module.min.js';
const {smoothstep:s,lerp,damp,clamp}=T.MathUtils;
const {sin,cos,PI}=Math;
const v=()=>new T.Vector3(), q=()=>new T.Quaternion();
const sides=14,links=16;

// Reuse the striped sweep from kittens.catTail. Colour boundaries have
// duplicated vertices, but both copies must use the very same frame.
function bind(cat){
  const mesh=cat.tail.children.find(c=>c.isMesh),g=mesh.geometry;
  const {position:p,normal:n}=g.attributes,ix=g.index.array;
  const frames=Array.from({length:links+1},()=>({
    rest:v(),point:v(),turn:q(),step:v(),vertices:[],pitch:0,swing:0
  }));
  const seen=new Set();
  for(let i=0;i<links;i++){
    const a=frames[i],b=frames[i+1];
    for(let j=0;j<sides;j++){
      const k=6*(i*sides+j);
      if(!i)a.rest.add(v().fromBufferAttribute(p,ix[k]));
      b.rest.add(v().fromBufferAttribute(p,ix[k+1]));
      a.vertices.push(ix[k]);b.vertices.push(ix[k+1]);
    }
    if(!i)a.rest.divideScalar(sides);
    b.rest.divideScalar(sides);
    b.step.subVectors(b.rest,a.rest);b.length=b.step.length();b.step.normalize();
  }
  // Rounded end travels with the last frame.
  for(let j=6*sides*links;j<ix.length;j++)frames[links].vertices.push(ix[j]);
  for(const a of frames){
    a.point.copy(a.rest);
    const ids=new Set(a.vertices);
    a.vertices=[];
    for(const id of ids){
      if(seen.has(id))continue;
      seen.add(id);
      a.vertices.push({id,offset:v().fromBufferAttribute(p,id).sub(a.rest),normal:v().fromBufferAttribute(n,id)});
    }
  }
  if(seen.size!==p.count)throw Error('Unexpected playable tail topology');
  p.setUsage(T.DynamicDrawUsage);n.setUsage(T.DynamicDrawUsage);
  // Conservative bounds for any bend of the fixed-length centreline.
  g.boundingSphere=new T.Sphere(v(),1.21);
  const tmp=v(),up=v(),dir=v(),rot=q(),euler=new T.Euler();
  const bindBow=frames[12],bow=frames[13],mount=v(),orientation=q();
  function fit(group,origin){
    // Tie at 75.6% of the old arc, including its tiny offset from the ring.
    orientation.copy(bindBow.turn).slerp(bow.turn,.096);
    mount.copy(bindBow.rest).lerp(bow.rest,.096);
    tmp.subVectors(origin,mount).applyQuaternion(orientation);
    group.position.copy(bindBow.point).lerp(bow.point,.096).add(tmp);
    group.quaternion.premultiply(orientation);
  }
  function skin(){
    for(const a of frames)for(const {id,offset,normal} of a.vertices){
      tmp.copy(offset).applyQuaternion(a.turn).add(a.point);
      p.setXYZ(id,tmp.x,tmp.y,tmp.z);
      tmp.copy(normal).applyQuaternion(a.turn);
      n.setXYZ(id,tmp.x,tmp.y,tmp.z); // also supports packed Lite normals
    }
    p.needsUpdate=n.needsUpdate=true;
    if(g.boundingBox)g.computeBoundingBox();
  }
  let timer=0,span=0,strength=0,carriage=0,drift=0,aim=0,seed=(cat.build+1)*37013,active=false;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function reset(){
    if(!active)return;
    timer=span=strength=drift=aim=0;active=false;
    for(const a of frames){a.point.copy(a.rest);a.turn.identity();a.pitch=a.swing=0;}
    skin();
  }
  function move(dt,seated,turn,trot,travel,low,phase,flick,alien){
    const tail=cat.tail;
    const prone=cat.prone||0;
    timer-=dt;
    if(timer<=0){
      // An occasional isolated tip fold, with a longer pause in repose.
      span=.77+.63*random();strength=(.67+.33*random())*(random()<.5?-1:1);
      aim=.23*strength;
      timer=span+.48+random()*1.73+seated*(.92+2.1*random())+prone*2;
    }
    const t=1-clamp(timer/span,0,1);
    const pulse=strength*sin(PI*t)**2*(1-.56*prone);
    const free=1-seated;
    const drive=(1-.84*low)*(1-.68*alien);
    // A shift from one side to the other takes longer than the tip flick.
    drift=damp(drift,aim,2.65,dt);
    const side=turn*.35-.046*travel*sin(phase)+(.13*pulse+drift*(1-.63*trot))*drive;
    // Keep the base continuous when the jump controller resets trot.
    carriage=active?damp(carriage,tail.rotation.x,14.5,dt):tail.rotation.x;
    tail.rotation.x=lerp(carriage,tail.rotation.x,seated);
    const pitch=tail.rotation.x;
    // The sacrum owns attachment and height. Transform the floor normal
    // into the same coordinate system as the sweep, including body roll.
    up.set(0,1,0).applyQuaternion(rot.copy(cat.body.quaternion).invert());
    const y=(cat.body.position.y+up.dot(tail.position)+up.y*(cat.pelvis?.position.y||0))/tail.scale.x;
    up.applyQuaternion(rot.copy(tail.quaternion).invert());
    for(let i=1;i<=links;i++){
      const a=frames[i-1],b=frames[i],u=(i-.5)/links;
      const middle=s(u,0,.76),end=s(u,.49,1);
      const rate=lerp(28,6.6,u);
      b.swing=damp(b.swing,side,rate,dt);
      b.pitch=active?damp(b.pitch,pitch,rate,dt):pitch;
      const lag=clamp(b.pitch-pitch,-.36,.36);
      const curl=end*drive*(.94*pulse+.74*flick);
      const sweep=middle*b.swing+end*(.23*trot+.42*b.swing-.61*pulse*drive);
      const raise=middle*(lag+.058*travel*cos(phase-2.8*u))+.36*end*trot;
      rot.setFromEuler(euler.set(free*(raise+curl)+seated*(.78*end+1.12*end*pulse),
        0,free*sweep));
      dir.copy(b.step).applyQuaternion(rot);
      // Lay the tail along the floor, with the end free to curl or lift
      // slightly. Correct direction, never joint positions or lengths.
      const h=y+up.dot(a.point),vertical=dir.dot(up);
      const cushion=.087+.065*(1-s(u,0,.43))+.025*end*Math.abs(pulse);
      const rest=lerp(vertical,clamp((cushion-h)/b.length,-.32,.32),s(seated,.66,.988));
      const lift=clamp(Math.max(rest,(.081-h)/b.length),-.99999,.99999);
      if(Math.abs(lift-vertical)>1e-6){
        dir.addScaledVector(up,-vertical).setLength(Math.sqrt(1-lift*lift)).addScaledVector(up,lift);
      }
      b.point.copy(a.point).addScaledVector(dir,b.length);
      b.turn.setFromUnitVectors(b.step,dir);
    }
    // Average neighbouring segment orientations at each interior seam.
    for(let i=1;i<links;i++)frames[i].turn.slerp(frames[i+1].turn,.5);
    skin();active=true;
  }
  return {frames,fit,move,reset};
}

export function carryTail(cat,dt,seated,turn,trot,travel,low,phase,flick,alien){
  if(cat.bobtail)return;
  cat.tailMotion??=bind(cat);
  cat.tailMotion.move(dt,seated,turn,trot,travel,low,phase,flick,alien?1:0);
}
