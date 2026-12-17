import * as T from '../vendor/three.module.min.js';
import {restCat} from './footfalls.js?v=61';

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

// Tuck the hock and folded knee inside the seated coat. The paw still
// rests just outside the front one, with its own sock and contact pad.
// The fourteen sections in both paw builds, from sole to hip. Each
// gives height, back and front limits, half width, lateral offset and
// the rise across the instep. Keep the ankles low as the legs fold back.
const fold=[
  [0,.005,.168,.051,.004],[.015,-.009,.187,.061,.006,.002],
  [.037,-.018,.182,.064,.007,.006],[.058,-.032,.161,.061,.01,.012],
  [.074,-.061,.125,.056,.012,.019],[.088,-.107,.095,.053,.014,.024],
  [.102,-.158,.088,.058,.013,.03],[.121,-.208,.096,.065,.008,.033],
  [.16,-.254,.117,.076,-.003,.028],[.209,-.269,.125,.085,-.012,.021],
  [.28,-.29,.115,.084,-.02,.025],[.362,-.264,.105,.085,-.029,.019],
  [.439,-.203,.087,.079,-.04,.011],[.517,-.133,.057,.064,-.055]
];

function foldedLeg({hip,front,rows},cat,riseScale,depth){
  const geo=hip.children[0].geometry,p=geo.attributes.position;
  const target=p.clone(),anchor=new Float32Array(p.count);
  const {height,girth}=cat,side=Math.sign(hip.position.x);
  const sy=(height-.031)/.619,scale=Math.sqrt(girth);
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    anchor[i]=1-smoothstep(y+.619,front>0?.09:.083,front>0?.552:.525);
    if(front>0){
      // Stack the shoulder above the wrist. Keep just a sliver of air
      // between the pads, then widen into the sides of the white bib.
      const h=(y+.619)/.619,upper=smoothstep(h,.7,1.05);
      const track=(cat.bobtail?.065:.07)+.022*h;
      const at=.235-.039*upper;
      const width=1+.084*smoothstep(h,.12,.57)-.18*upper;
      target.setXYZ(i,x*width+side*track-hip.position.x/scale,
        (h*.722*riseScale-height+.031)/sy,
        z+(at*depth-hip.position.z)/hip.scale.z);
    }else{
      // Match the actual section plane, including Gugu's slanted socks.
      let j=0,error=Infinity;
      for(let k=0;k<rows.length;k++){
        const [h,at,,d,,,slope]=rows[k];
        const delta=Math.abs(y-h-(slope||0)*(z-at)/d);
        if(delta<error){j=k;error=delta;}
      }
      const [,at,w,d,,out=0]=rows[j];
      const [h,back,toe,r,offset,rise=0]=fold[j];
      const u=(x-out)/w,v=(z-at)/d;
      const track=.163*scale+offset;
      const sole=cat.bobtail&&j===0?y+.619:0;
      target.setXYZ(i,r*u+(side*track-hip.position.x)/scale,((h+v*rise+sole)*riseScale-height+.031)/sy,
        ((back+toe+v*(toe-back))*.5*depth-hip.position.z)/hip.scale.z);
    }
  }
  // One diagonal pair yields to the other. Each paw starts moving only
  // after it has cleared the floor, and finishes travelling before touchdown.
  const [start,end]=front<0?(side>0?[0,.253]:[.238,.519]):side>0?[.504,.737]:[.724,.97];
  const key=shapeKey(geo,target);
  const slide=front<0?.026:.016;
  const stride=front<0?.101:.079;
  const step=s=>clamp((s-start)/(end-start),0,1);
  return {restore:key.restore,blend(amount,press,from,release){
    // On takeoff let opposite diagonals leave in two beats. Even at
    // 15 Hz each pair gets a visible arc before receiving weight again.
    // A nudge midway through a sit releases the paw already in the air.
    const first=(front!==side)===(from>=.724||from<.253);
    const t=from?step(from)*(1-clamp(2*release-(first?0:1),0,1)):step(amount);
    const lift=Math.sin(Math.PI*t)**2;
    const fold=smootherstep(t,.09,.91);
    const away=side*slide*lift;
    const rise=stride*lift/sy;
    key.blend(amount,anchor,fold,away,rise,press/sy,front>0?-.046:.04);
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

function seatedBody(torso,rise,depth,width,inset,{bobtail}){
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
    back.setXYZ(i,w*x,bib-depth*z,rise*(h-.48));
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
  const paws=cat.legs.map(leg=>foldedLeg(leg,cat,rise,depth));
  const spine=seatedBody(torso,rise,depth,width,inset,cat);
  const neck=head.position.clone(),base=tail.position.clone();
  const rootY=(short?.132:.154)*tail.scale.x,rootZ=-.4*depth;
  let last=0;
  function restore(){
    if(!last)return;
    spine.restore();
    for(const paw of paws)paw.restore();
    torso.position.set(0,0,0);torso.rotation.x=0;torso.scale.setScalar(1);
    head.position.copy(neck);tail.position.copy(base);
    last=0;
  }
  function apply(amount,time,from=0,release=0){
    if(!amount){restore();return;}
    const breath=.005*Math.sin(time*3),press=.141*height*Math.sin(Math.PI*amount)**2;
    const bow=seatBow(amount);
    let transfer=0;
    if(amount!==1||last!==1){
      spine.blend(amount);
      for(const paw of paws)transfer+=paw.blend(amount,press,from,release);
    }
    // Load the opposite hip, lower the chest as the hocks fold, then
    // push up through the planted wrists. Keep breathing out of the feet.
    body.position.y=lerp(body.position.y,height*Math.cos(body.rotation.x),amount);
    torso.position.set(.022*transfer,(.48*rise-height+breath+.053*(1-amount))*amount-press,0);
    torso.rotation.x=-Math.PI*.5*amount+.122*bow;
    head.position.set(.024*transfer,lerp(neck.y,.993*rise-height+breath,amount)-1.39*press-.103*bow,
      lerp(neck.z,.247*depth,amount)+.38*press);
    tail.position.set(.018*transfer,lerp(base.y,rootY-height,amount)-.5*press+.045*bow,lerp(base.z,rootZ,amount));
    tail.rotation.x=lerp(tail.rotation.x,short?-1.24:-.26,amount);
    tail.rotation.z=lerp(tail.rotation.z,short?.54:1.668+.012*Math.sin(time*1.65),amount);
    last=amount;
  }
  return {restore,apply};
}

// Only count time in player control. A short nudge interrupts even a
// half-finished sit, without delaying the first step or restarting the gait.
export function catIdle(){
  const poses=new WeakMap();
  let still=0,progress=0,from=0,pose=null;
  function reset(){
    pose?.restore();
    pose=null;still=progress=from=0;
  }
  function update(cat,dt,quiet,sitNow=false){
    still=sitNow?5+dt:quiet?still+dt:0;
    if(sitNow)progress=Math.min(1,progress+dt/.57);
    else if(still>5)progress=Math.min(1,progress+Math.min(dt,still-5)/.98);
    else if(progress){
      if(!from)from=progress;
      progress=Math.max(0,progress-from*dt/.25);
    }
    if(!progress||sitNow||still>5)from=0;
    if(progress<1)pose?.restore();
    if(!progress)return 0;
    if(!pose){
      pose=poses.get(cat)??idlePose(cat);
      poses.set(cat,pose);
    }
    return smoothstep(progress,0,1);
  }
  return {reset,update,apply(amount,time){pose.apply(amount,time,smoothstep(from,0,1),from?1-progress/from:0);}};
}
