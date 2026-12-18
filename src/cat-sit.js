import * as T from '../vendor/three.module.min.js';
import {restCat} from './footfalls.js?v=61';
import {pelvicRig} from './cat-pelvis.js?v=88';
import {loafPose} from './cat-loaf.js?v=87';

const {lerp,smoothstep,smootherstep,clamp}=T.MathUtils;

// Seated neck height, flank depth, haunch width and bib inset for each coat. The
// standing bodies differ in all three axes, especially the ginger and
// short-tail. Keep the same ribs as the spine changes direction.
const seats=[
  [1.136,1.207,.46,.016], [1.105,.759,.249,0], [.914,.664,.235,0],
  [1.086,.9,.293,0], [1.162,1.174,.367,.031]
];
export const seatedSize=cat=>seats[cat.build];
export const seatBow=s=>smoothstep(s,0,.212)*(1-smoothstep(s,.212,.59));

function seatedForeleg({hip},cat,riseScale,depth){
  const geo=hip.children[0].geometry,p=geo.attributes.position;
  const target=p.clone(),anchor=new Float32Array(p.count);
  const {height,girth}=cat,side=Math.sign(hip.position.x);
  const sy=(height-.031)/.619,scale=Math.sqrt(girth);
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    anchor[i]=1-smoothstep(y+.619,.09,.552);
    // Stack the shoulder above the wrist. Keep just a sliver of air
    // between the pads, then widen into the sides of the white bib.
    const h=(y+.619)/.619,upper=smoothstep(h,.7,1.05);
    const track=(cat.bobtail?.065:.07)+.022*h;
    const at=.235-.039*upper;
    const width=1+.084*smoothstep(h,.12,.57)-.18*upper;
    target.setXYZ(i,x*width+side*track-hip.position.x/scale,
      (h*.722*riseScale-height+.031)/sy,
      z+(at*depth-hip.position.z)/hip.scale.z);
  }
  // One diagonal pair yields to the other. Each paw starts moving only
  // after it has cleared the floor, and finishes travelling before touchdown.
  const [start,end]=side>0?[.504,.737]:[.724,.97];
  const key=shapeKey(geo,target);
  const slide=.016;
  const stride=.079;
  const step=s=>clamp((s-start)/(end-start),0,1);
  return {restore:key.restore,blend(amount,press,from,release,rest){
    // On takeoff let opposite diagonals leave in two beats. Even at
    // 15 Hz each pair gets a visible arc before receiving weight again.
    // A nudge midway through a sit releases the paw already in the air.
    const first=(side<0)===(from>=.724||from<.253);
    // Keep the rear pads planted until the wrists have braced the
    // chest. A short step then clears the flank as the hips rise.
    const brace=smoothstep(rest,.14,1.46);
    const delay=.25;
    const weight=lerp(release,clamp((release-delay)/(1-delay),0,1),brace);
    const t=from?step(from)*(1-clamp(2*weight-(first?0:1),0,1)):step(amount);
    const lift=Math.sin(Math.PI*t)**2;
    const fold=smootherstep(t,.09,.91);
    const away=side*slide*lift;
    const rise=stride*lift*(1-.18*brace)/sy;
    key.blend(amount,anchor,fold,away,rise,press/sy,-.046);
    return -side*lift;
  }};
}

function shapeKey(geo,target,coat){
  const {position:p,normal:n}=geo.attributes;
  const home=p.array.slice(),normal=n.array.slice();
  const uv=coat&&geo.attributes.uv,flat=uv?.array.slice();
  // Solve the new normals once in floats, including on phones where
  // the live normal buffer can use normalised signed bytes.
  const shape=new T.BufferGeometry().setIndex(geo.index).setAttribute('position',target);
  shape.computeVertexNormals();
  const toNormal=n.clone();
  const v=new T.Vector3();
  for(let i=0;i<n.count;i++){
    v.fromBufferAttribute(shape.attributes.normal,i);
    toNormal.setXYZ(i,v.x,v.y,v.z);
  }
  p.setUsage(T.DynamicDrawUsage);n.setUsage(T.DynamicDrawUsage);
  if(!geo.boundingSphere)geo.computeBoundingSphere();
  shape.computeBoundingSphere();
  geo.boundingSphere.union(shape.boundingSphere);
  return {
    restore(){
      if(uv){uv.array.set(flat);uv.needsUpdate=true;}
      p.array.set(home);n.array.set(normal);
      p.needsUpdate=n.needsUpdate=true;
    },
    blend(s,anchor,fold,away,rise,press,bend){
      if(uv){
        for(let i=1;i<flat.length;i+=2)uv.array[i]=lerp(flat[i],coat[i],s);
        uv.needsUpdate=true;
      }
      for(let j=0,i=0;i<home.length;j++,i+=3){
        // Blend the foot as a unit. The thigh keeps following the pelvis
        // while the pads wait, lift, step and take the weight again.
        const w=anchor?anchor[j]:0,k=anchor?lerp(s,fold,w):s;
        for(let a=i;a<i+3;a++){
          // Hock height follows the pelvis. Folding it as soon as
          // the paw steps in would flatten the entire ankle into a toe.
          p.array[a]=lerp(p.array[a],target.array[a],a===i+1?s:k);
          n.array[a]=lerp(n.array[a],toNormal.array[a],k);
        }
        if(anchor){
          p.array[i]+=away*w;
          p.array[i+1]+=rise*w-press*(1-w);
          p.array[i+2]+=4*w*(1-w)*bend*press/.11;
        }
      }
      p.needsUpdate=n.needsUpdate=true;
    }
  };
}

// A sitting cat carries its weight on the haunches. Reshape the same
// coat rings from the rump to the neck, keeping the bib facing forwards.
// Coat station, height, rear and front outlines and half width.
const outline=[
  [0,.007,-.34,-.091,.154],[.026,.013,-.401,-.043,.213],
  [.075,.05,-.451,.005,.277],[.12,.128,-.484,.106,.314],
  [.16,.214,-.501,.146,.341],[.24,.321,-.494,.178,.349],
  [.32,.419,-.467,.222,.323],[.4,.508,-.42,.297,.281],
  [.5,.587,-.36,.348,.257],[.61,.667,-.279,.388,.239],
  [.71,.746,-.183,.399,.216],[.798,.807,-.106,.392,.191],
  [.887,.873,-.027,.367,.17],[.95,.925,.075,.325,.152],
  [1,.976,.142,.284,.112]
];

function seatedBody(torso,rise,depth,width,inset,{bobtail,tail}){
  // Keep the haunch over its sacral attachment on the slender coats.
  const rump=Math.min(0,tail.position.z-.048*tail.scale.x+.482*depth);
  const geo=torso.geometry,{position:p,uv}=geo.attributes;
  const back=p.clone(),coat=bobtail?uv.array.slice():null;
  for(let i=0;i<p.count;i++){
    const station=uv.getX(i);
    let j=1;
    while(j<outline.length-1&&station>outline[j][0])j++;
    const a=outline[j-1],b=outline[j],t=(station-a[0])/(b[0]-a[0]);
    const h=lerp(a[1],b[1],t),rear=lerp(a[2],b[2],t),front=lerp(a[3],b[3],t);
    const w=lerp(a[4],b[4],t)*width/.349;
    // UVs mirror at the back and belly. The final pair close the ends.
    const theta=(1-uv.getY(i))*Math.PI;
    const cap=i>=p.count-2;
    const x=cap?0:Math.sign(p.getX(i))*Math.sin(theta);
    const v=cap?0:Math.cos(theta);
    // Model both haunches in the flank itself. Bring the outer arcs
    // forward over each paw without moving the spine or the centre bib.
    const knee=smoothstep(h,0,.165)*(1-smoothstep(h,.285,.52));
    const z=.5*(front+rear-v*(front-rear))+.133*knee*x*x*(1-v);
    // Keep a little room below the chin for the saucer as the larger
    // chests settle. The flank carries the volume behind the forelegs.
    const bib=inset*smoothstep(h,.42,.72)*(1-smoothstep(h,.84,.99));
    const flank=.68+.32*smoothstep(v,-.991,-.85);
    const seat=1-smoothstep(h,.27,.61);
    back.setXYZ(i,w*x*(1+.135*seat*rump),bib-depth*z-rump*seat*flank,rise*(h-.48));
    // Keep Gugu's white bib between the shoulders as the knees turn
    // forward. Pin both centre lines and ease back to the standing coat.
    if(coat){
      const belly=1-uv.getY(i);
      const tuck=smoothstep(h,.245,.409)*(1-smoothstep(h,.555,.77));
      coat[2*i+1]+=.174*tuck*smoothstep(belly,.35,.77)*(1-smoothstep(belly,.77,1));
    }
  }
  return shapeKey(geo,back,coat);
}

export function idlePose(cat){
  restCat(cat);
  const {body,head,tail,height,bobtail:short}=cat;
  const torso=body.children.find(o=>o.isMesh);
  const [rise,depth,width,inset]=seatedSize(cat);
  const paws=cat.legs.filter(l=>l.front>0).map(leg=>seatedForeleg(leg,cat,rise,depth));
  const pelvis=pelvicRig(cat);
  const spine=seatedBody(torso,rise,depth,width,inset,cat);
  const neck=head.position.clone();
  let last=0,loaf;
  function restore(){
    if(!last)return;
    loaf?.clear();
    spine.restore();
    for(const paw of paws)paw.restore();
    torso.position.set(0,0,0);torso.rotation.x=0;torso.scale.setScalar(1);
    head.position.copy(neck);pelvis.restore();
    last=0;
  }
  function apply(amount,time,from=0,release=0,rest=0,wake=0){
    if(!amount){restore();return;}
    const changed=loaf?.active;
    if(changed&&!rest)loaf.clear();
    const breath=.005*Math.sin(time*3),press=.141*height*Math.sin(Math.PI*amount)**2;
    const bow=seatBow(amount);
    let transfer=0;
    if(amount!==1||last!==1||changed&&!rest){
      spine.blend(amount);
      transfer+=pelvis.settle(amount,from,release,rest);
      for(const paw of paws)transfer+=paw.blend(amount,press,from,release,rest);
    }
    // Load the opposite hip, lower the chest as the hocks fold, then
    // push up through the planted wrists. Keep breathing out of the feet.
    body.position.y=lerp(body.position.y,height*Math.cos(body.rotation.x),amount);
    torso.position.set(.022*transfer,(.48*rise-height+breath+.053*(1-amount))*amount-press,0);
    torso.rotation.x=-Math.PI*.5*amount+.122*bow;
    head.position.set(.024*transfer,lerp(neck.y,.993*rise-height+breath,amount)-1.39*press-.103*bow,
      lerp(neck.z,.247*depth,amount)+.38*press);
    tail.rotation.x=lerp(tail.rotation.x,short?-1.24:-.26,amount);
    tail.rotation.z=lerp(tail.rotation.z,short?.54:1.668+.012*Math.sin(time*1.65),amount);
    if(rest){
      loaf??=loafPose(cat,torso,width);
      loaf.apply(rest,wake,time,amount);
    }
    last=amount;
  }
  return {restore,apply};
}

// Time spent descending into the seat doesn't count as seated time.
// A dining chair can request a sit but never accumulates a long rest.
export function catIdle(){
  const poses=new WeakMap();
  let still=0,progress=0,from=0,pose=null,seated=0,rest=0,rising=null,scripted=false;
  function reset(){
    pose?.restore();
    pose=rising=null;still=progress=from=seated=rest=0;scripted=false;
  }
  function wake(){
    if(!progress||rising)return;
    from=progress;
    const low=smoothstep(rest,0,1.46);
    // Preserve the quarter-second hand-back at the end of a service.
    rising={time:0,delay:.18*low,span:scripted?.15:.14+.32*progress};
    scripted=false;
  }
  function update(cat,dt,quiet,sitNow=false,canLie=true){
    if(rest>1.72&&cat.legs[2].booted)rest=1.72;
    if(sitNow){
      // The waiter can still be holding the tray when the last lick ends.
      // Stay seated from that frame, counting a fresh 20 seconds at rest.
      still=5;seated=rest=from=0;rising=null;scripted=true;
      progress=Math.min(1,progress+dt/.57);
    }else if(rising){
      // Finish a rise even after a brief tap. Released directions never
      // produce a step. A new direction can replace the old one at any time.
      still=seated=0;
      rising.time+=dt;
      progress=from*(1-clamp((rising.time-rising.delay)/rising.span,0,1));
      if(!progress){rising=null;from=rest=0;}
    }else{
      still=quiet?still+dt:0;
      if(still>5){
        const available=Math.min(dt,still-5),lower=Math.min(available,(1-progress)*.98);
        progress=Math.min(1,progress+lower/.98);
        if(progress===1){
          seated+=available-lower;
          if(seated>.32)scripted=false;
          // A boot keeps its rigid toe. Let the cat stretch out normally
          // and resume the wrist sequence after the boots come off.
          if(canLie)rest=Math.min(cat.legs[2].booted?1.72:4.4,
            rest+Math.min(dt,Math.max(0,seated-20)));
          else if(!rest)seated=Math.min(20,seated);
        }
        from=0;
      }else if(progress){
        // Non-player displacement or release from a scripted seat.
        scripted=false;
        if(!from)from=progress;
        progress=Math.max(0,progress-from*dt/.25);
        seated=rest=0;
        if(!progress)from=0;
      }
    }
    if(progress<1)pose?.restore();
    if(!progress)return 0;
    if(!pose){
      pose=poses.get(cat)??idlePose(cat);
      poses.set(cat,pose);
    }
    return smoothstep(progress,0,1);
  }
  return {reset,update,wake,get rising(){return !!rising;},get resting(){return rest>0;},
    get seatedTime(){return seated;},
    get restTime(){return rest;},
    apply(amount,time){
      pose.apply(amount,time,smoothstep(from,0,1),from?1-progress/from:0,rest,rising?.time||0);
    }};
}
