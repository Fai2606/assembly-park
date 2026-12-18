import * as T from '../vendor/three.module.min.js';
import {bound} from './bounding.js?v=65';

const {sin,cos,PI,min,max,abs}=Math;
const {smoothstep,clamp}=T.MathUtils;

// Flight time is measured from last push-off (0) to first contact (1).
// Negative and >1 samples belong to the cushion/ground, not to the arc.
function pulse(t,a,b,c){
  return smoothstep(t,a,b)*(1-smoothstep(t,b,c));
}
function loadAt(t){
  return pulse(t,-.12,-.061,0)+pulse(t,1,1.045,1.12);
}

// Local units. Body drop, planted ankle height, end of free shin,
// fore/hind lift, rearward travel and bend at the joint.
const profiles={
  pig:      [.062,.064,.302,.083,.077,.066,.046],
  sheep:    [.071,.069,.289,.098,.078,.077,.053],
  dachshund:[.043,.066,.315,.066,.06,.067,.04],
  rabbit:   [.041,.096,.346,.091,.052,.096,.052],
  koala:    [.074,.133,.423,.097,.086,.092,.064],
  goose:    [.074,.056,.291,0,.089,.11,.052],
  hen:      [.068,.056,.309,0,.093,.091,.06],
  hornbill: [.054,.059,.269,0,.077,.072,.043]
};

// Figure.surface appends self-contained rings and caps. Bind the intact
// pieces once, in body coordinates, so e.g. a web and all its individual
// triangles move together without splitting the material or welding toes.
function surfaces(geo,visit){
  const p=geo.attributes.position,ix=geo.index.array;
  let start=0,last=-1;
  function emit(){
    let low=Infinity,high=-Infinity,x=0,z=0;
    for(let i=start;i<=last;i++){
      low=min(low,p.getY(i));high=max(high,p.getY(i));
      z+=p.getZ(i);x+=p.getX(i);
    }
    const count=last+1-start;
    visit(start,last+1,low,high,x/count,z/count);
    start=last+1;
  }
  for(let i=0;i<ix.length;i+=3){
    const a=ix[i],b=ix[i+1],c=ix[i+2];
    if(last>=0&&min(a,b,c)>last)emit();
    last=max(last,a,b,c);
  }
  emit();
}

function skin(geo){
  const {position:p,normal:n}=geo.attributes;
  p.setUsage(T.DynamicDrawUsage);n.setUsage(T.DynamicDrawUsage);
  if(!geo.boundingSphere)geo.computeBoundingSphere();
  geo.boundingSphere.radius+=.24;
  return {p,n,home:p.array.slice(),rest:n.array.slice(),lo:p.count,hi:0};
}

function upload({p,n,lo,hi}){
  for(const attr of [p,n]){
    attr.clearUpdateRanges();
    attr.addUpdateRange(3*lo,3*(hi-lo));
    attr.needsUpdate=true;
  }
}

// Store skin weights in rest space. The tip rotates as one piece, the
// middle joint folds behind it, and the upper rim stays sewn to the body.
function bind(body,profile,bird){
  const layers=[],limbs=new Map(),arms=[];
  const [,ankle,top]=profile;
  function leg(layer,first,end,fore,side,base=0,z0=0,roll=1){
    const id=side*(fore?2:1);
    if(!limbs.has(id))limbs.set(id,{fore,side,parts:[],pivot:0,count:0});
    const foot=limbs.get(id),paw=body.name==='rabbit'&&fore;
    const weights=new Float32Array((paw?5:3)*(end-first));
    for(let i=first,k=0;i<end;i++){
      const y=layer.home[3*i+1]+base;
      if(paw){
        // Only the long section spans the elbow. The other surfaces
        // share the rigid wrist transform all the way out to the toes.
        const arm=roll===0;
        weights[k++]=arm?smoothstep(y,.19,.382):0;
        weights[k++]=arm?smoothstep(y,.15,.235):0;
        weights[k++]=arm?1-smoothstep(y,0,.109):1;
        weights[k++]=arm?1-smoothstep(abs(y-.19),0,.132):0;
        weights[k++]=arm?1-smoothstep(y,.078,.317):1;
        continue;
      }
      const u=clamp((y-ankle)/(top-ankle),0,1);
      weights[k++]=1-u;
      weights[k++]=sin(PI*u);
      weights[k++]=roll*(1-smoothstep(u,0,.65));
      if(y<.004){foot.pivot+=layer.home[3*i+2]+z0;foot.count++;}
    }
    foot.parts.push({layer,first,end,weights,base,z0});
    layer.lo=min(layer.lo,first);layer.hi=max(layer.hi,end);
  }
  const joints=body.children.filter(o=>o.userData.step);
  if(joints.length){
    for(const joint of joints)joint.traverse(mesh=>{
      if(!mesh.isMesh)return;
      const layer=skin(mesh.geometry),local=mesh.parent===joint;
      layers.push(layer);
      leg(layer,0,joint.userData.rim??layer.p.count,joint.position.z>0,
        Math.sign(joint.position.x),local?joint.position.y:0,local?joint.position.z:0);
    });
  }else{
    const mesh=body.children.find(o=>o.isMesh),layer=skin(mesh.geometry);
    layers.push(layer);
    surfaces(mesh.geometry,(first,end,low,high,x,z)=>{
      const side=Math.sign(x),koala=body.name==='koala';
      // The rabbit's belly hangs lower than the top of the heel.
      // It spans both sides, unlike a thigh or a foot.
      if(body.name==='rabbit'&&abs(x)<.01)return;
      if(koala&&high>.9){
        // The seated rump is already on the pad. Compress just its underside.
        arms.push({layer,first,end,side:0});
      }else if(low<.1&&high<.8){
        const fore=!bird&&!koala&&z>.07;
        // The pads and haunch are separate surfaces. Rolling the entire
        // thigh about a long toe can invert the back of the hock.
        let roll=1;
        if(high>.16&&body.name==='rabbit')roll=0;
        if(high>.16&&body.name==='hen')roll=.37;
        leg(layer,first,end,fore,side,0,0,roll);
      }else if((bird&&abs(x)>.135&&low>.31&&high<.74)||(koala&&low>.16)){
        arms.push({layer,first,end,side});
      }else return;
      layer.lo=min(layer.lo,first);layer.hi=max(layer.hi,end);
    });
  }
  for(const foot of limbs.values())foot.pivot/=max(1,foot.count);
  return {layers,limbs:[...limbs.values()],arms};
}

function fold(foot,dy,dz,bend,pitch){
  const c=cos(pitch),s=sin(pitch);
  for(const {layer,first,end,weights,base,z0} of foot.parts){
    const {home,rest,p,n}=layer;
    for(let i=first*3+1,k=0;i<end*3;i+=3){
      const w=weights[k++],joint=weights[k++],toe=weights[k++];
      const y=home[i]+base,z=home[i+1]+z0-foot.pivot;
      p.array[i]=home[i]+w*dy+toe*((c-1)*y-s*z);
      p.array[i+1]=home[i+1]+w*dz+joint*bend+toe*(s*y+(c-1)*z);
      const turn=toe*s+joint*(2*w-1)*bend*6;
      const norm=1/Math.sqrt(1+turn*turn);
      n.array[i]=(rest[i]-turn*rest[i+1])*norm;
      n.array[i+1]=(rest[i+1]+turn*rest[i])*norm;
    }
  }
}

// The short forearm must clear the brisket, even when the toes curl.
// Work from the ring centres of the rabbit in neighbours.js. The elbow
// hinges behind the wrist. Rotate the pad and all three toes together.
function rabbitArm(foot,offset,load,tuck,drive,reach){
  const sy=.317,sz=.118,ey=.19,ez=.172,wy=.078,wz=.209;
  const upper=.153*tuck-.119*reach;
  const lower=-.39*tuck-.32*reach;
  const wrist=.57*tuck+.068*drive-.106*reach;
  const ca=cos(upper),sa=sin(upper),cb=cos(lower),sb=sin(lower);
  const cc=cos(wrist),sc=sin(wrist);
  const glide=.044*tuck+.011*reach+.012*load;
  const elbowY=sy+ca*(ey-sy)-sa*(ez-sz);
  const elbowZ=sz+sa*(ey-sy)+ca*(ez-sz)+glide;
  const wristY=elbowY+cb*(wy-ey)-sb*(wz-ez);
  const wristZ=elbowZ+sb*(wy-ey)+cb*(wz-ez);
  const padY=wristY-offset*(1-tuck)+.018*tuck+.033*drive+.018*reach;
  const padZ=wristZ-.012*load;
  for(const {layer,first,end,weights} of foot.parts){
    const {p,n,home,rest}=layer;
    for(let k=first*3,j=0;k<end*3;k+=3){
      const y=home[k+1],z=home[k+2];
      const shoulder=weights[j++],above=weights[j++],pad=weights[j++];
      const middle=1-pad-above,elbow=weights[j++],planted=weights[j++];
      const frontY=elbowY+cb*(y-ey)-sb*(z-ez);
      const frontZ=elbowZ+sb*(y-ey)+cb*(z-ez);
      const u=above*ca+middle*cb+pad*cc,v=above*sa+middle*sb+pad*sc;
      const norm=1/Math.sqrt(u*u+v*v);
      p.array[k]=home[k]+foot.side*((1-shoulder)*(.016*tuck+.011*reach)+elbow*(.018*tuck+.026*load));
      p.array[k+1]=above*(sy+ca*(y-sy)-sa*(z-sz))+middle*frontY
        +pad*(padY+cc*(y-wy)-sc*(z-wz))+(planted-pad)*(padY-wristY);
      p.array[k+2]=above*(sz+sa*(y-sy)+ca*(z-sz)+glide*(1-shoulder))
        +middle*frontZ+pad*(padZ+sc*(y-wy)+cc*(z-wz))-.031*load*elbow;
      n.array[k+1]=norm*(u*rest[k+1]-v*rest[k+2]);
      n.array[k+2]=norm*(v*rest[k+1]+u*rest[k+2]);
    }
  }
}

function balance(arms,bird,load,air,spread){
  for(const {layer,first,end,side} of arms){
    const {home,p,rest,n}=layer;
    for(let i=first*3;i<end*3;i+=3){
      const y=home[i+1],z=home[i+2];
      if(!side){
        p.array[i+1]=y+load*(1-smoothstep(y,0,.32));
      }else if(bird){
        const w=1-smoothstep(z,-.56,.076);
        p.array[i]=home[i]+side*w*.089*spread;
        p.array[i+1]=y+w*.116*spread;
        // Normalize before writing back. In Lite an outdoor normal may
        // already be packed, so even a small overshoot would wrap its sign.
        const tilt=.188*spread*w,ny=rest[i+1],nz=rest[i+2];
        const norm=1/Math.sqrt(1+tilt*tilt);
        n.array[i+1]=(ny-tilt*nz)*norm;
        n.array[i+2]=(nz+tilt*ny)*norm;
      }else{
        const w=1-smoothstep(y,.35,.746);
        p.array[i+1]=y+w*(.131*air+.46*load);
        p.array[i+2]=z+w*.078*spread;
      }
    }
  }
}

// One binding per jumping performer. No change to the resting cast,
// outdoor bounding cycle, navigation, collision or player skeletons.
export function stageJump(body){
  if(body.name==='kangaroo')return (t,power=1)=>bound(body,.16+.68*t,.59*power,0);
  const name=body.name,profile=profiles[name];
  // A newly added species can still use the gameplay arc until it has
  // an anatomical profile. The rehearsal checks the live cast list.
  if(!profile)return ()=>0;
  const bird=!profile[3],seated=name==='koala',rabbit=name==='rabbit';
  const {layers,limbs,arms}=bind(body,profile,bird);
  let resting=true;
  return (t,power=1)=>{
    if(!power||t<=-.12||t>=1.12){
      if(resting)return 0;
      for(const layer of layers){
        const {p,n,home,rest}=layer;
        p.array.set(home);n.array.set(rest);upload(layer);
      }
      resting=true;
      return 0;
    }
    resting=false;
    const load=power*loadAt(t),air=power*pulse(t,0,.47,1);
    const drop=profile[0]*load;
    const stroke=power*(pulse(t,-.048,.018,.235)+.54*pulse(t,.8,.978,1.04));
    const push=stroke*(rabbit?.034:seated?.047:.023);
    const offset=push-drop;
    const spread=power*(pulse(t,-.11,.045,.48)+pulse(t,.56,.91,1.088));
    balance(arms,bird,drop,air,spread);
    for(const foot of limbs){
      const {side,fore}=foot;
      // Hooves leave ahead of the hind push. The first forefoot takes
      // load while the hinds are still gathering under the pelvis.
      const trail=side<0?0:.021;
      const start=bird?trail*.39:seated?0:fore?(rabbit?-.095:-.066)+trail:rabbit?0:trail*.35;
      const end=bird?1+trail*.53:seated?1:fore?1+trail:1+(rabbit?.077:.055+trail*.44);
      const u=clamp((t-start)/(end-start),0,1);
      const tuck=power*pulse(u,0,fore?.385:.52,1);
      const drive=power*pulse(u,0,.174,.54),reach=power*pulse(u,.46,.828,1);
      if(rabbit&&fore){
        rabbitArm(foot,offset,load,tuck,drive,reach);
        continue;
      }
      const lift=profile[fore?3:4]*tuck+.026*reach+.019*drive;
      const stride=profile[5];
      let travel=fore?stride*(.86*reach-1.04*tuck):stride*(.74*reach-1.09*drive+.18*tuck);
      if(bird)travel=stride*(.81*reach-.8*drive-.47*tuck);
      if(seated)travel=.054*tuck;
      const flex=profile[6]*(.84*load+(fore?.95:.79)*tuck-.32*stroke);
      const pitch=bird?.46*drive+.23*tuck-.115*reach:
        seated?.18*tuck:fore?.51*tuck-.068*reach:(rabbit?.39:.247)*drive+.133*tuck;
      fold(foot,lift-offset,travel,seated?flex:-flex,pitch);
    }
    for(const layer of layers)upload(layer);
    return offset;
  };
}

// The two singers have a short single shank. Keep the toes horizontal
// through the dip, let the heel trail on the way up and brake before landing.
export function platterFeet(joints){
  let height=0;
  const pair=joints.map(({hip})=>{
    const layer=skin(hip.children[0].geometry),{p}=layer;
    const weights=new Float32Array(3*p.count);
    layer.hi=p.count;layer.lo=0;
    let sole=0;
    for(let i=0;i<p.count;i++)sole=max(sole,-p.getY(i));
    height=max(height,sole-hip.position.y);
    for(let i=0;i<p.count;i++){
      const w=smoothstep(-p.getY(i),.035,.13);
      weights[3*i]=weights[3*i+2]=w;
    }
    return {pivot:-.03,parts:[{layer,weights,first:0,end:p.count,base:sole,z0:0}]};
  });
  return (t,flight=0)=>{
    const tuck=pulse(t,0,.4,1),drop=.046*loadAt(t)*(1-flight);
    const foldUp=max(flight,tuck);
    for(const foot of pair){
      fold(foot,drop+.072*foldUp,-.096*foldUp+.054*pulse(t,.48,.84,1),0,.68*foldUp);
      upload(foot.parts[0].layer);
    }
    return height-drop;
  };
}