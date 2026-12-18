import * as T from '../vendor/three.module.min.js';

const {abs,atan2,cos,hypot,sin}=Math;
const {clamp,damp,smoothstep}=T.MathUtils;
// Camera-distance tuning, in rig order. The long pouch needs more
// clearance than a pigeon's short bill. Times here are in seconds.
const profiles=[
  {yaw:1.16,tip:.36,cant:.23,snap:32,hold:1,bank:.61,reach:.18},
  {yaw:.79,tip:.21,cant:.1,snap:17,hold:1.33,bank:.36,reach:.33},
  {yaw:.98,tip:.27,cant:.17,snap:26,hold:1.12,bank:.48,reach:.16},
  {yaw:.84,tip:.29,cant:.14,snap:22,hold:1.18,bank:.49,reach:.36}
];

// Cache the actual fruit positions once, including the different Lite crowns.
// The toucan and cats share these bins and query only the local nine cells.
const orchards=new WeakMap();
export function orchard(scene){
  if(orchards.has(scene))return orchards.get(scene);
  const mesh=scene.getObjectByName('Orchard spheres'),bins=new Map();
  const cell=x=>Math.floor(x/8),key=(i,j)=>i+j*128;
  if(mesh){
    mesh.updateWorldMatrix(true,false);
    const m=new T.Matrix4();
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,m);
      const v=new T.Vector3().setFromMatrixPosition(m).applyMatrix4(mesh.matrixWorld);
      const id=key(cell(v.x),cell(v.z));
      if(!bins.has(id))bins.set(id,[]);
      bins.get(id).push(v);
    }
  }
  const find=(p,bearing)=>{
    let best=8,target=null;
    const x=cell(p.x),z=cell(p.z);
    for(let i=x-1;i<=x+1;i++)for(let j=z-1;j<=z+1;j++){
      const group=bins.get(key(i,j));
      if(!group)continue;
      for(const v of group){
        const dy=v.y-p.y;
        if(dy<.65||dy>5.4)continue;
        const d=hypot(v.x-p.x,v.z-p.z),a=abs(bearing(v));
        if(d<1.25||d>6.8||a>1||dy>d*1.34)continue;
        const score=d+a*1.7;
        if(score<best){best=score;target=v;}
      }
    }
    return target;
  };
  if(mesh)orchards.set(scene,find);
  return find;
}

// One observer owned by createExplorers. No scene hooks, timers, or writes
// to the perch, controls or camera. All dimensions outside the rig are world units.
export function birdLife(scene,terrain){
  const fruit=orchard(scene),wheel=scene.getObjectByName('Running mice');
  const v=new T.Vector3(),origin=v.clone(),last=v.clone();
  let idle,age,wait,probe,action,subject,side,initial,elevation,spent,flare;
  let p,fx,fz,rotation;
  const bearing=q=>atan2((q.x-p.x)*fz-(q.z-p.z)*fx,(q.x-p.x)*fx+(q.z-p.z)*fz);

  function reset(head){
    head.rotation.set(0,0,0,'YXZ');
    idle=age=wait=probe=flare=0;
    action=subject=spent=null;
  }
  function release(){
    action=subject=null;
    idle=probe=0;
  }
  function notice(what,sign,mouse=null){
    action=spent=what;
    last.copy(p);
    side=sign;
    subject=mouse;
    age=0;
    wait=4;
  }
  function find(kind,animal,support){
    const deck=terrain.generatorDeck;
    if(!animal&&wheel?.visible&&deck&&abs(p.y-deck.y)<.5){
      const radius=hypot(p.x-deck.x,p.z-deck.z);
      if(radius>=6.18&&radius<7.65){
        probe=.105;
        if(rotation===wheel.rotation.y)return;
        rotation=wheel.rotation.y;
        // Only a runner on our side of the transparent drum, just before
        // it crosses the bill. Never transfer attention to its neighbour.
        for(const mount of wheel.children){
          const mouse=mount.children[0];
          mouse.localToWorld(v.set(0,.8,.48));
          const a=bearing(v);
          if(a<.16||a>(kind===0?.48:.68)||p.distanceToSquared(v)>14.44)continue;
          initial=a;
          notice('runner',1,mouse);
          return;
        }
        return;
      }
    }
    if(animal){
      // The mount itself must have moved since the feet came to rest.
      probe=.105;
      const dx=p.x-origin.x,dz=p.z-origin.z;
      if(p.distanceToSquared(origin)>.0064)notice('ride',Math.sign(dx*fz-dz*fx)||1);
      return;
    }
    if(kind===2){
      const berry=fruit(p,bearing);
      if(berry){
        // Reject a solid trunk or wall between the eye and this cluster.
        // Foliage is soft and has no collision proxy.
        const n=Math.ceil(p.distanceTo(berry)/.47);
        for(let i=1;i<n;i++){
          v.lerpVectors(p,berry,i/n);
          if(terrain.blocked(v.x,v.y+.23*(1-i/n),v.z,.24,false,null,false))return;
        }
        initial=bearing(berry);
        elevation=clamp(atan2(berry.y-p.y-.28,hypot(berry.x-p.x,berry.z-p.z)),.17,.43);
        notice('berry',Math.sign(initial)||1);
        return;
      }
    }
    // Test the support ahead of each shoulder, without changing roofNormal
    // or asking animalPerches to move its anchor. A railing vetoes the lean.
    for(const s of [1,-1]){
      const x=p.x+.61*fx+.64*s*fz,z=p.z+.61*fz-.64*s*fx;
      const y=terrain.rooftop(x,p.y,z,null,false,1.6)??terrain.groundAt(x,z);
      if(y!=null&&support-y<1.25)continue;
      if(!terrain.blocked(x,p.y+.09,z,.23,false,null,false)){
        notice('edge',s);
        return;
      }
    }
  }

  // The input is the already resolved flight/ground pose. No steering output.
  function pose(dt,kind,{bird,swivel},ground,busy,animal,support,approach,turn,acrobatic,reduced){
    const profile=profiles[kind],rot=swivel.rotation,bank=bird.rotation.z;
    p=bird.position;
    if(ground)flare=0;
    else{
      const near=approach===null?0:1-smoothstep(p.y-approach,.36,1.86);
      flare=Math.max(near,damp(flare,near,13,dt));
      if(acrobatic)flare=0;
      // Flare the visual torso and level the wings as the feet reach.
      // The spring still reads the pilot's pitch, and flight keeps its vector.
      bird.rotation.x+=(-.075-bird.rotation.x)*flare;
      bird.rotation.z*=1-flare;
    }
    let yaw=0,tip=0,cant=0,rate=22;
    wait=Math.max(0,wait-dt);
    if(!ground||busy||reduced){
      release();
      if(!ground)spent=null;
      if(!ground&&!acrobatic&&!reduced){
        const cruise=1-flare;
        yaw=clamp(-turn*.21,-.43,.43)*cruise;
        cant=clamp(-bank*profile.bank,-.31,.31)*cruise;
        tip=clamp(-bird.rotation.x*.32,-.18,.15)+flare*.095;
        rate=18;
      }
    }else{
      if(!idle){
        origin.copy(p);
        rotation=wheel?.rotation.y;
      }
      idle+=dt;
      // One inspection per stop. Nudging the view, standing through the
      // next revolution, or turning in place cannot restart the same look.
      if(spent&&spent!=='ride'&&last.distanceToSquared(p)>2.25)spent=null;
      if(!spent&&!wait&&idle>.48&&idle<2.4&&(probe-=dt)<=0){
        // A static ledge or tree needs only one test at this stop.
        probe=Infinity;
        fx=sin(bird.rotation.y);fz=cos(bird.rotation.y);
        const ahead=kind===1?.48:kind===2?.41:.32;
        if(!terrain.doors?.inside(p)&&!terrain.observatory.inside(p)&&
          !terrain.blocked(p.x+fx*ahead,p.y+.19,p.z+fz*ahead,.31,false,null,false)){
          find(kind,animal,support);
        }
      }
      if(action){
        age+=dt;
        const t=age/profile.hold;
        rate=profile.snap;
        if(action==='runner'){
          subject.localToWorld(v.set(0,.8,.48));
          const a=bearing(v);
          if(!wheel.visible||age>.98||a<-.82||a>.77||p.distanceToSquared(v)>16)release();
          else{
            // Present one side of the face, hold it still, then make one
            // smaller correction as that same animal crosses the midline.
            const catchUp=1-smoothstep(a,-.21,-.025);
            // Wait for a more head-on pass for the short bill. At the
            // portrait follow distance it otherwise disappears behind the cheek.
            const first=kind===0?clamp(initial-1.32,-1.02,-.94):Math.max(initial-1.29,-profile.yaw*.78);
            yaw=clamp(first-catchUp*.31,-profile.yaw,0);
            cant=profile.cant*smoothstep(t,.06,.18)*(1-.67*catchUp);
            tip=-.105*smoothstep(t,0,.1);
          }
        }else if(action==='berry'){
          if(t>1.34)release();
          else{
            yaw=clamp(initial-side*.64*(1-smoothstep(t,.52,.67)),-profile.yaw,profile.yaw);
            tip=-elevation*(.8*smoothstep(t,.095,.26)+.2*smoothstep(t,.59,.74));
            cant=side*profile.cant*(1-smoothstep(t,.48,.69));
          }
        }else if(t>1.04)release();
        else{
          const lean=action==='edge'?1:.73;
          yaw=side*profile.yaw*lean;
          tip=profile.tip*lean*smoothstep(t,.15,.31)*(1-.58*smoothstep(t,.75,.88));
          cant=-side*profile.cant*smoothstep(t,.05,.19);
        }
      }
    }
    rot.set(damp(rot.x,tip,rate,dt),damp(rot.y,yaw,rate,dt),damp(rot.z,cant,rate,dt),'YXZ');
    return -profile.reach;
  }
  return {reset,pose,get action(){return action},get flare(){return flare}};
}
