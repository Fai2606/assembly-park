import * as T from '../vendor/three.module.min.js';

const {sin,cos,PI,abs,min,max}=Math;
const tau=2*PI;
const {clamp}=T.MathUtils;

// Phase is distance in radians, one complete stride per turn. The planted
// part travels backwards at ground speed. The return arc starts and ends
// with that same velocity, and zero vertical velocity at both contacts.
export function footfall(phase,side,fore,run,pace,out){
  const lag=pace?.09:.233;
  const delay=(side<0?.5:0)+(fore?.5:-.5)*(lag+(.5-lag)*run);
  const clock=phase/tau-delay,u=clock-Math.floor(clock);
  const stance=.642-.238*run;
  const t=max(0,(u-stance)/(1-stance));
  out.sweep=stance*.5-u+t*t*(3-2*t);
  out.lift=sin(PI*t)**2;
  out.curl=out.lift*(1.45-1.22*t);
  return out;
}

// Skin each continuous leg to a paw, a lower leg and two upper segments.
// Bind once in its own coordinates. Small overlap zones round the joints,
// while all vertices of the sole stay rigid. The paint stays in rest space.
const rigs=new WeakMap();
function bind(joint,h,fore,cat){
  const sole=cat?.044:joint.userData.sole;
  // On the short dog's legs, centre the pivot above the heel and
  // spread the rotation over the hock so the inside never pinches.
  const ankle=joint.userData.ankle;
  const levels=[0,ankle?.height??.113*h,h*(cat?.346:.467),h*(cat?.666:.766),h*1.025];
  const depth=[sole,sole-(cat?.026:ankle?.back??.027),fore?.032*h:-.11*h,fore?-.043*h:.044*h,0];
  const spans=ankle?[.01,.091,.215,.201,.215]:[.01,.048,.098,.125,.215],parts=[];
  joint.traverse(node=>{
    if(!node.isMesh)return;
    const geo=node.geometry,{position:p,normal:n}=geo.attributes;
    // Cast legs can be modelled under an inverse pivot in body coordinates.
    const base=h+(node.parent===joint?0:node.parent.position.y);
    const centre=node.parent===joint?0:-node.parent.position.z;
    const weights=new Float32Array(2*p.count);
    const rim=joint.userData.rim??p.count;
    const falloff=rim<p.count?new Float32Array(rim):null;
    const fade=joint.userData.fade??[.126,.312];
    for(let i=0;i<p.count;i++){
      const y=p.getY(i)+base;
      if(falloff&&i<rim)falloff[i]=1-T.MathUtils.smoothstep(y,fade[0],fade[1]);
      let k=1;
      while(k<4&&y>levels[k]+spans[k]*h)k++;
      weights[2*i]=(k-1)*8;
      weights[2*i+1]=T.MathUtils.smoothstep(y,levels[k]-spans[k]*h,levels[k]+spans[k]*h);
    }
    p.setUsage(T.DynamicDrawUsage);
    n.setUsage(T.DynamicDrawUsage);
    if(!geo.boundingSphere)geo.computeBoundingSphere();
    geo.boundingSphere.radius+=h*.66;
    parts.push({p,n,weights,base,centre,rim,falloff,home:p.array.slice(),normal:n.array.slice()});
  });
  const rig={parts,levels,depth,moving:false};
  rigs.set(joint,rig);
  return rig;
}
export function restLeg(joint){
  const rig=rigs.get(joint);
  if(!rig?.moving)return;
  rig.moving=false;
  for(const {p,n,home,normal} of rig.parts){
    p.array.set(home);n.array.set(normal);
    p.needsUpdate=n.needsUpdate=true;
  }
}

// Map the two ends of each segment to their targets. Scale only along
// its axis so the shins keep their thickness as the leg reaches forward.
const matrix=new Float64Array(40),y=new Float64Array(5),z=new Float64Array(5);
// The fifth transform blends the very top of the leg into the fixed torso.
matrix[32]=matrix[35]=matrix[38]=1;
function bone(k,levels,depth){
  const u=levels[k+1]-levels[k],v=depth[k+1]-depth[k];
  const a=y[k+1]-y[k],b=z[k+1]-z[k];
  const inv=1/(u*u+v*v),r=Math.sqrt(inv/max(1e-10,a*a+b*b));
  const j=8*k;
  matrix[j]=u*a*inv+v*b*r;
  matrix[j+1]=v*a*inv-u*b*r;
  matrix[j+2]=u*b*inv-v*a*r;
  matrix[j+3]=v*b*inv+u*a*r;
  matrix[j+4]=y[k]-matrix[j]*levels[k]-matrix[j+1]*depth[k];
  matrix[j+5]=z[k]-matrix[j+2]*levels[k]-matrix[j+3]*depth[k];
  matrix[j+6]=(u*a+v*b)*r;
  matrix[j+7]=(u*b-v*a)*r;
}
function flex(joint,h,fore,cat,side,rise,reach,lift,pitch,fold,caution=0){
  if(abs(side)+abs(rise)+abs(reach)+abs(lift)<.00001){restLeg(joint);return;}
  const rig=rigs.get(joint)??bind(joint,h,fore,cat);
  rig.moving=true;
  const {levels,depth}=rig,dir=fore?1:-1;
  y[0]=rise;z[0]=depth[0]+reach;
  y[1]=rise+levels[1]*cos(pitch)-(depth[1]-depth[0])*sin(pitch);
  z[1]=z[0]+levels[1]*sin(pitch)+(depth[1]-depth[0])*cos(pitch);
  // The leading paw reaches out from a trailing elbow. Keep the wrist on
  // the forearm line instead of pushing it past the toe at mid-swing.
  y[2]=levels[2]+(cat?.77:.63)*rise;
  y[3]=levels[3]+.31*rise;
  if(fore&&fold){
    z[2]=depth[2]+(cat?.73:.62)*reach-lift*fold[0];
    z[3]=depth[3]+.36*reach-lift*fold[1];
  }else{
    z[2]=depth[2]+(cat?.773:.627)*reach+dir*lift*(fore?1.01:.49);
    z[3]=depth[3]+.41*reach-dir*lift*(fore?.39:.62);
  }
  if(caution){
    // Fold from the elbow and hock, keeping the lower pad in the
    // contact frame while the shoulders duck between the forelegs.
    z[2]-=(fore?.019:.017)*caution;
    z[3]+=(fore?-.057:.026)*caution;
  }
  y[4]=levels[4];
  z[4]=(fore?.154:.086)*reach;
  for(let k=0;k<4;k++)bone(k,levels,depth);
  const m=matrix;
  for(const {p,n,home,normal,weights,base,centre,rim,falloff} of rig.parts){
    const xyz=p.array,ns=n.array;
    for(let i=0,j=0;i<3*rim;i+=3,j+=2){
      const k=weights[j],t=weights[j+1],s=1-t;
      const u=home[i+1]+base,v=home[i+2]-centre;
      const influence=falloff?falloff[j>>1]:1;
      xyz[i]=home[i]+influence*side*clamp((h-u)/(.84*h),0,1);
      xyz[i+1]=s*(m[k]*u+m[k+1]*v+m[k+4])+t*(m[k+8]*u+m[k+9]*v+m[k+12])-base;
      xyz[i+2]=s*(m[k+2]*u+m[k+3]*v+m[k+5])+t*(m[k+10]*u+m[k+11]*v+m[k+13])+centre;
      if(influence<1){
        xyz[i+1]=home[i+1]+influence*(xyz[i+1]-home[i+1]);
        xyz[i+2]=home[i+2]+influence*(xyz[i+2]-home[i+2]);
      }
      const c=1+influence*(s*m[k+6]+t*m[k+14]-1),a=influence*(s*m[k+7]+t*m[k+15]);
      ns[i+1]=c*normal[i+1]-a*normal[i+2];
      ns[i+2]=a*normal[i+1]+c*normal[i+2];
    }
    p.needsUpdate=n.needsUpdate=true;
  }
}

const sample={};
// Keep opposite tracks apart when pivoting. Each side needs room for
// half a foot plus a quarter of the lateral sweep (half a cycle apart).
// Rotate about the body centre so the planted foot stays put in the world.
function turnStep(x,z,width,forward,turn,side,weight){
  const reach=sample.sweep*weight;
  const spread=max(0,.28*abs(turn*z+side)+width-.94*abs(x));
  const offset=Math.sign(x)*weight*spread;
  const a=turn*reach,c=cos(a)-1,s=sin(a);
  sample.dx=offset+side*reach+(x+offset)*c+z*s;
  sample.dz=forward*reach+z*c-(x+offset)*s;
  return sample;
}

export function strideLength(legs,run){
  const h=legs[0]?.userData.height??1;
  return (.18+.88*h)*(1+.76*run);
}

// Wrist draw-back, elbow draw-back and toe roll. Equines and cattle
// keep their distinct carpal lift. Short shins need very little curl.
const feline=[.24,.52,.49],deer=[.087,.34,.33];
const forelegs={pig:[.19,.29,.24],boar:[.16,.35,.28],sheep:[.14,.29,.26],
  dachshund:[.19,.49,.36],stag:deer,doe:deer,camel:[.06,.275,.29]};

// Travel is in body coordinates per cycle. Rotate the foot about the body
// centre to keep the outside step longer than the inside one on a turn.
export function herdFeet(legs,species,phase,weight,run,bob,forward=strideLength(legs,run),turn=0,side=0){
  const fold=forelegs[species];
  for(const leg of legs){
    const fore=leg.position.z>0,h=leg.userData.height;
    const {lift}=footfall(phase,leg.position.x,fore,run,species==='camel',sample);
    const up=lift*weight*h*((species==='dairy'||species==='bison'?.111:.12)+.075*run);
    const x=leg.position.x,z=leg.position.z+leg.userData.sole;
    const {dx,dz}=turnStep(x,z,leg.userData.toe,forward,turn,side,weight);
    // A short-legged dog has nearly as much toe as a full-sized cow.
    // Limit the roll by the clearance actually available under the tip.
    const clearance=species==='dachshund'?.51:.74;
    const pitch=min(sample.curl*weight*(fore?(fold?.[2]??.65):.37),clearance*up/leg.userData.toe);
    flex(leg,h,fore,false,dx,up-bob,dz,up,pitch,fold);
  }
}

export const shoulderDip=low=>.064*low;
export function catStride(cat,run){
  return min(cat.length*(.88+.715*run),cat.height*(1.46+1.57*run));
}
export function restCat(cat){
  for(const {hip} of cat.legs){restLeg(hip);hip.rotation.set(0,0,0);}
}
export function catFeet(cat,phase,weight,run=0,support=null,forward=catStride(cat,run),turn=0,caution=0,landingPitch=0,impact=0,trail=0){
  const {body,height}=cat,scale=(height-.031)/.619;
  const dip=shoulderDip(caution)+landingPitch,tilt=dip-body.rotation.x,roll=body.rotation.z;
  const sine=sin(dip),cosine=cos(dip)-1;
  const ct=cos(tilt),st=sin(tilt),cr=cos(roll),sr=sin(roll);
  for(const {hip,front} of cat.legs){
    const fore=front>0;
    const {lift}=footfall(phase,hip.position.x,fore,run,false,sample);
    const up=lift*weight*(.119+.048*run)*(1-.305*caution)+(fore?0:.136*trail);
    const lateral=hip.position.x,along=hip.position.z+.045*hip.scale.z;
    const {dx:stepX,dz}=turnStep(lateral,along,.071*hip.scale.x,forward,turn,0,weight);
    const dx=stepX+Math.sign(lateral)*lift*weight*run*(fore?-.024:.091);
    const x=lateral+dx,z=along+dz;
    const ground=support?support(x,z):z*st+height*(1-ct);
    // Counter-roll at the shoulder keeps the entire paw flat even
    // when the cat transfers its weight to the other side.
    // Undo the extra crouch pitch *around the hip*, leaving the slope
    // intact. The shoulder drops farther than the pelvis and the planted
    // pad stays parallel to the ground instead of digging in at the toe.
    const pivot=sr*lateral-.031*cr;
    const rise=height-.031-pivot+(ground+up-body.position.y-st*z)/ct;
    const vertical=rise-cosine*pivot+sine*hip.position.z;
    const travel=dz-sine*pivot-cosine*hip.position.z;
    const shift=dx+caution*(lateral*(1-cr)-.031*sr);
    hip.rotation.set(-dip,0,-roll,'ZXY');hip.scale.y=scale;
    flex(hip,.619,fore,true,shift/hip.scale.x,clamp(vertical/scale,-.21,.27),travel/hip.scale.z,
      up/hip.scale.z+(fore?.081:.117)*impact,min(sample.curl*weight*(fore?feline[2]:.59)+(fore?0:.48*trail),up/(.114*scale)),feline,caution);
  }
}

// Only the player rigs use these targets. Preserve the paw, wrist, elbow,
// hock and knee bindings of the walk. +Z points along the nose. The
// carpus comes forwards while the toes roll under it and the elbow trails.
const foldedWrist=[-.40,.49];
export function catLeap(cat,t,strength=1,pace=1,trail=0){
  const ease=T.MathUtils.smoothstep;
  const reach=ease(t,.31,.69)*(1-ease(t,.74,1));
  const tuck=ease(t,0,.17)*(1-ease(t,.29,.56));
  const push=ease(t,.025,.22)*(1-ease(t,.33,.57));
  const release=ease(t,.79,1);
  const gather=ease(t,.31,.71)*(1-release);
  const trailing=trail*release;
  const load=1-ease(t,.012,.125);
  const sy=(cat.height-.031)/.619;
  for(const {hip,front} of cat.legs){
    const fore=front>0;
    const s=Math.sign(hip.position.x);
    const lift=fore?.225*tuck+.099*reach:.184*gather+.011*push+.136*trailing;
    const draw=fore?(tuck*.047+.144*reach)*pace:(-.093*push+.148*gather)*pace;
    const arc=fore?.122*tuck+.46*pace*reach:-.62*push*pace+.053*gather;
    const curl=fore?1.06*tuck+.17*reach:.57*push+.81*gather+.48*trailing;
    const flexion=fore?.173*tuck+.049*reach:.175*gather+.044*push+.136*trailing;
    hip.scale.y=sy;
    hip.rotation.set(-arc*strength,0,0);
    flex(hip,.619,fore,true,s*(fore?.014*reach:.021*gather)*strength,
      (lift+.128*load)*strength,draw*strength,(flexion+.127*load)*strength,
      curl*strength,foldedWrist);
  }
}
