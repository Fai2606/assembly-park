import * as T from '../vendor/three.module.min.js';
import {bed,cycle,throwAt,queueX,startZ,step} from './washline.js?v=36.2';
import {restLeg} from './footfalls.js?v=61';

const {PI,sin,cos,min,max,hypot,atan2}=Math;
const {clamp,lerp,smoothstep:ease}=T.MathUtils;
const end=cycle-.08-throwAt, carpet=.045;
const pulse=(t,a,b,c)=>ease(t,a,b)-ease(t,b,c);

// Blocking for this machine, in seconds, local lengths and radians.
// front/rear are the actual profile rings at pastern, carpus/hock and
// elbow/stifle. Equids and deer share the builder, at different scales.
// Absolute timing (seconds): raise/pushGap before release, split between
// the fore contacts, hind/pair for the rear contacts, hang/sink for the
// chest. Unfold, trail, gather and send are fractions of the flight.
const long=[.158,.533,.8];
const styles={
  horse:{air:.785,arc:1.54,arcShift:-.012,dip:.128,rake:.33,fold:1.43,kick:1,split:.052,turn:.66,tail:.81,neck:.32},
  zebra:{air:.756,arc:1.44,dip:.118,rake:.329,fold:1.434,kick:1.01,split:.038,turn:.61,tail:.74,neck:.287,
    raise:.245,pushGap:.028,hind:.159,pair:.037,unfold:.395,project:.847,gather:.755,trail:.309,
    pack:1.13,send:.858,hang:.209,sink:.089,tailLag:.056,nod:.176},
  doe:  {air:.804,arc:1.64,dip:.14,rake:.278,fold:1.38,kick:1.07,split:.032,turn:.64,tail:.46,neck:.19},
  stag: {air:.767,arc:1.53,dip:.123,rake:.25,fold:1.26,kick:.97,split:.046,turn:.6,tail:.38,neck:.13},
  camel:{air:.753,arc:1.46,dip:.11,rake:.212,fold:1.048,kick:.976,split:.066,turn:.53,tail:.44,neck:.16,
    raise:.22,pushGap:.061,hind:.141,pair:.069,unfold:.227,project:.925,gather:.687,trail:.339,
    pack:.82,send:.716,spread:.101,part:.167,roll:.51,peel:.27,sink:.106,
    front:[.198,.507,.766]},
  dairy:{air:.727,arc:1.39,arcShift:.01175,dip:.134,rake:.288,fold:1.292,kick:.863,split:.049,turn:.54,tail:.738,neck:.23,
    raise:.23,pushGap:.04,hind:.166,pair:.045,unfold:.431,project:.797,gather:.799,trail:.321,
    spread:.083,pack:1.12,send:.859,hang:.209,sink:.113,tailLag:.048,
    front:[.127,.386,.575],rear:[.119,.415,.593]},
  bison:{air:.712,arc:1.37,dip:.148,rake:.202,fold:.88,kick:.837,split:.033,turn:.47,tail:.52,neck:.155,
    raise:.202,pushGap:.033,hind:.164,pair:.048,unfold:.17,project:.666,gather:.851,trail:.405,
    spread:.072,pack:.889,send:.898,hang:.216,sink:.126,part:.094,roll:.84,
    front:[.155,.426,.63],rear:[.154,.45,.643]},
  sheep:{air:.745,arc:1.41,dip:.156,rake:.205,fold:1.134,kick:.936,split:.055,turn:.438,tail:.48,neck:.205,
    raise:.191,pushGap:.021,hind:.129,pair:.023,unfold:.232,project:.796,gather:.57,trail:.177,
    pack:1.156,send:.692,spread:.013,hang:.148,sink:.073,cushion:.786,
    front:[.278,.489,.683]},
  pig:  {air:.703,arc:1.33,dip:.132,rake:.192,fold:1.037,kick:.783,split:.043,turn:.417,tail:.36,neck:.157,
    raise:.164,pushGap:.03,hind:.116,pair:.033,unfold:.285,project:.692,gather:.653,trail:.235,
    pack:.94,send:.681,spread:.052,hang:.139,sink:.082,roll:.83,cushion:.703,
    front:[.206,.342,.638],rear:[.208,.364,.655]}
};

function skin(mesh,extra){
  const g=mesh.geometry,{position:p,normal:n}=g.attributes;
  p.setUsage(T.DynamicDrawUsage);n.setUsage(T.DynamicDrawUsage);
  if(!g.boundingSphere)g.computeBoundingSphere();
  g.boundingSphere.radius+=extra;
  const home=p.array.slice(),normal=n.array.slice();
  return {p,n,home,normal,restore(){
    p.array.set(home);n.array.set(normal);
    p.needsUpdate=n.needsUpdate=true;
  }};
}

// A local rig for the cast in this room only. Nothing is added to the mesh.
// All the legs have an inverse parent, so their vertices are in body space.
function bind(leg,style){
  const {height:h,sole,rim,fade}=leg.userData,{x,z}=leg.position;
  const fore=z>0,side=Math.sign(x);
  const part=skin(leg.children[0].children[0],h);
  const {p,home}=part,count=rim??p.count;
  const rings=(fore?style.front:style.rear)??style.front??long;
  const y=[0,...rings.map(v=>v*h),h*1.137];
  const depth=[z+sole];
  for(let k=1;k<=3;k++){
    let lo=Infinity,hi=-Infinity;
    for(let i=0;i<count;i++)if(Math.abs(home[3*i+1]-y[k])<.012*h){
      lo=min(lo,home[3*i+2]);hi=max(hi,home[3*i+2]);
    }
    depth[k]=isFinite(lo)?(hi+lo)/2:z+(fore?-.034:.046)*h;
  }
  depth[4]=z;
  const len=[],angle=[];
  for(let i=0;i<4;i++){
    const a=y[i+1]-y[i],b=depth[i+1]-depth[i];
    len.push(hypot(a,b));angle.push(atan2(b,a));
  }
  const weight=new Float32Array(count),blend=new Float32Array(count);
  const span=[0,.041,.091,.102,.225];
  for(let i=0;i<count;i++){
    const u=home[3*i+1];
    let k=1;
    while(k<4&&u>y[k]+span[k]*h)k++;
    weight[i]=k-1+ease(u,y[k]-span[k]*h,y[k]+span[k]*h);
    blend[i]=rim?1-ease(u,fade[0],fade[1]):1;
  }
  return {...part,leg,x,z,fore,h,side,count,y,depth,len,angle,weight,blend};
}

// Skin between two neighbouring transforms. The shoe is rigid in all
// three axes. On the shin the transverse displacement and twist taper
// back into the limb. Joined sockets keep their original border ring.
const Y=new Float64Array(5),Z=new Float64Array(5);
const m=new Float64Array(40);
m[32]=m[35]=m[38]=1;
function deform(r,dx,yaw,pitch){
  const {p,n,home,normal,y,depth,x,h,count,len,angle,weight,blend}=r;
  const c=cos(yaw),s=sin(yaw),a=cos(pitch),b=sin(pitch);
  for(let k=0;k<4;k++){
    const u=Y[k+1]-Y[k],v=Z[k+1]-Z[k],i=8*k;
    const t=atan2(v,u)-angle[k];
    const C=cos(t),S=sin(t),d=hypot(u,v)/len[k]-1;
    // Scale only along the long axis, preserving the width of each ring.
    const l=cos(angle[k]),j=sin(angle[k]),f=d*cos(t+angle[k]),g=d*sin(t+angle[k]);
    m[i]=C+f*l;m[i+1]=-S+f*j;m[i+2]=S+g*l;m[i+3]=C+g*j;
    m[i+4]=Y[k]-m[i]*y[k]-m[i+1]*depth[k];
    m[i+5]=Z[k]-m[i+2]*y[k]-m[i+3]*depth[k];
    m[i+6]=C;m[i+7]=S;
  }
  const xyz=p.array,ns=n.array;
  for(let i=0,j=0;i<count;i++,j+=3){
    const q=weight[i],k=min(3,Math.floor(q))*8,t=q-k/8,w=1-t;
    const U=home[j],V=home[j+1],W=home[j+2],f=blend[i];
    const u=w*(m[k]*V+m[k+1]*W+m[k+4])+t*(m[k+8]*V+m[k+9]*W+m[k+12]);
    const v=w*(m[k+2]*V+m[k+3]*W+m[k+5])+t*(m[k+10]*V+m[k+11]*W+m[k+13]);
    // Apply stance yaw in the horizontal plane, undoing the trunk pitch.
    const span=1-ease(V,y[1],h),toe=1-ease(V,y[1],y[2]);
    const z=(u-Y[0])*b+(v-Z[0])*a;
    const twist=toe*((c-1)*z-s*(U-x));
    xyz[j]=U+f*(span*dx+toe*((c-1)*(U-x)+s*z));
    xyz[j+1]=V+f*(u-V+b*twist);
    xyz[j+2]=W+f*(v-W+a*twist);
    const C=1+f*(w*m[k+6]+t*m[k+14]-1),S=f*(w*m[k+7]+t*m[k+15]);
    const nx=normal[j],ny=C*normal[j+1]-S*normal[j+2],nz=S*normal[j+1]+C*normal[j+2];
    const d=ny*b+nz*a,rot=toe*((c-1)*d-s*nx);
    ns[j]=nx+toe*((c-1)*nx+s*d);ns[j+1]=ny+rot*b;ns[j+2]=nz+rot*a;
  }
  p.needsUpdate=n.needsUpdate=true;
}

// Contact coordinates live in the deck frame. The right fore opens the
// turn, the opposite hind steps out, then their partners follow through.
// Forward and lateral body travel never drags a planted hoof around.
function limb(r,d){
  const {h,x,fore,side,y,depth,len,angle}=r;
  const {t,u,after,pitch,turn,land,cy,px,pz,reach,style,wind}=d;
  const {air,split,fold,kick}=style;
  const leading=side<0,late=leading?split:0;
  // 'raise' is measured back from final toe-off. The gap between the
  // pushing hind feet need not equal the gap between landing forefeet.
  const release=fore?-(style.raise??.225)+late:leading?0:-(style.pushGap??split*.79);
  const impact=fore?late:(style.hind??.139)+(leading?0:(style.pair??split));
  const depart=ease(t,release,fore?.028:release+.143);
  const arrive=ease(after,impact-(fore?.121:.153),impact);
  const free=depart-arrive;
  const open=fore?(leading?.438:.177):(leading?.292:.571);
  const stride=clamp((after-open)/.148,0,1);
  const lift=sin(PI*stride)**2,w=ease(stride,0,1);
  const yaw=land*(turn-w);
  const c=cos(pitch),s=sin(pitch);
  const foot=depth[0];
  // Initial footprint on the carpet and the final one are both fixed.
  // Move the lifted limb between the two, then invert the trunk transform.
  const ca=cos(land),sa=sin(land),a=land*(1-turn);
  const stamp=fore?foot+(leading?.064:-.031)*h:foot-.42*reach;
  const X=lerp(ca*x+sa*stamp,x,w)-px;
  const D=lerp(-sa*x+ca*stamp,foot,w)-pz;
  const dx=u<.5?0:cos(a)*X-sin(a)*D-x;
  // Peel from the front edge of the shoe while the belt still supports it.
  const peel=(style.peel??.529)*ease(t,release-(fore?.056:.079),release+.022);
  const roll=u<.5?peel:lift*(fore?.37:.241);
  const toe=r.leg.userData.toe;
  const dz=u<.5?foot+toe*(1-cos(peel)):sin(a)*X+cos(a)*D;
  const height=u<.5?toe*sin(peel):lift*h*(fore?.164:.132);
  // Only use ground constraints up to release and from first impact on.
  const plane=height-cy;
  Y[0]=d.h+c*plane+s*dz;
  Z[0]=c*dz-s*plane;
  const heel=roll-pitch;
  Y[1]=Y[0]+len[0]*cos(angle[0]+heel);
  Z[1]=Z[0]+len[0]*sin(angle[0]+heel);
  const bend=clamp(Y[1]-y[1],0,.25*h);
  const f=fore?1:-1, travel=Z[1]-depth[1];
  Y[2]=y[2]+.51*(Y[1]-y[1]);
  Y[3]=y[3]+.173*(Y[1]-y[1]);
  Z[2]=depth[2]+.63*travel+f*bend*.64;
  Z[3]=depth[3]+.285*travel-f*bend*.454;
  Y[4]=y[4];Z[4]=depth[4];

  if(free>0){
    // In suspension use forward kinematics. The hoof follows the cannon
    // after the elbow opens. The hock gathers later than the wrist.
    // Normalized phases in suspension. Carpal opening and hock
    // collection have independent clocks. 'project' limits how far
    // forward the hoof reaches, 'send' times the return under the hip.
    const beat=(t-(fore?late:leading?0:(style.pair??split))*1.46)/air;
    const {unfold=.315,gather=.717,send=.796,project=1,pack=1,roll:compact=1}=style;
    const close=1-ease(beat,unfold,unfold+.422);
    const stretch=project*pulse(beat,unfold+.03,unfold+.429,1.128);
    const trail=1-ease(beat,style.trail??.273,gather-.077);
    const tuck=pack*pulse(beat,(style.trail??.273)+.011,gather,1.31);
    const sweep=ease(beat,send,1.19);
    // Compensate the upward chest rotation on extension. Split both
    // hocks in profile, even before the closer one begins to gather.
    const sideLead=side*(style.part??.136);
    // While folded, the leading carpus is slightly higher. Advancing
    // the opposite thigh keeps the pair distinct as the belly tips.
    const stagger=style.pushGap?side*split*1.83:0;
    const top=fore?-fold*close*(1+stagger)-(.971+sideLead)*stretch:
      angle[2]+kick*(.484*tuck+(.359+sideLead)*trail-.394*sweep);
    const shin=fore?.85*fold*close*(1-.57*stagger)-(.854+sideLead)*stretch:
      kick*((.953+sideLead)*trail-(.763-sideLead)*tuck-.264*sweep);
    const hoof=angle[0]+(fore?compact*(1.52*close+.076*stretch):compact*(1.06*tuck+1.06*trail-.34*sweep));
    let v=y[3]+h*(fore?-.046*close:.024*tuck);
    let b=depth[3]+h*(fore?.048*close+.063*stretch:kick*(-.151*trail-.069*tuck+.165*sweep));
    b+=h*stagger*(fore?.59*close:-.68*tuck);
    Y[3]=lerp(Y[3],v,free);Z[3]=lerp(Z[3],b,free);
    v-=len[2]*cos(top);b-=len[2]*sin(top);
    Y[2]=lerp(Y[2],v,free);Z[2]=lerp(Z[2],b,free);
    v-=len[1]*cos(shin);b-=len[1]*sin(shin);
    Y[1]=lerp(Y[1],v,free);Z[1]=lerp(Z[1],b,free);
    v-=len[0]*cos(hoof);b-=len[0]*sin(hoof);
    Y[0]=lerp(Y[0],v,free);Z[0]=lerp(Z[0],b,free);
    // Keep the shoe rigid through extreme changes of angle. The second
    // fore stays clear during the first compression, then takes its load.
    const theta=lerp(angle[0]+heel,hoof,free);
    const alpha=theta-angle[0]+pitch;
    const clearance=u<.5?.112*h*ease(t,release,release+.089)*(1-ease(t,.007,.127)):
      (fore?.077:.26)*h*(1-ease(after,impact-(fore?.064:.147),impact))*ease(u,.741,.971);
    const liftTo=max(0,clearance+toe*Math.abs(sin(alpha))-
      (c*(Y[0]-d.h)-s*Z[0]+cy));
    Y[0]+=c*liftTo;Z[0]-=s*liftTo;
    Y[1]=Y[0]+len[0]*cos(theta);Z[1]=Z[0]+len[0]*sin(theta);
    Y[2]+=.486*c*liftTo;Z[2]+=.357*f*liftTo;
  }
  // Fade the last trace of the dryer's original wind at the entry seam.
  if(wind)for(let i=0;i<4;i++){
    Y[i]=lerp(Y[i],y[i],wind);Z[i]=lerp(Z[i],depth[i],wind);
  }
  deform(r,lerp(dx,side*h*(fore?.026:(style.spread??.047)),free),u>=.5?yaw*arrive:0,pitch);
}

// Where the neck or tail is continuous with the barrel, bend its existing
// profile. The upper back rounds gently, leaving belly seams untouched.
function balance(body,head,tail,h){
  const kind=body.name,parts=[],anchor=head.position.clone();
  const deer=kind==='doe'||kind==='stag',camel=kind==='camel';
  const neck=deer||camel,ny=camel?1.3:1.33,nz=camel?.74:.52;
  const ty=camel?1.619:deer?1.278:1.25,tz=camel?-.968:deer?-.772:-1.082;
  // The fitted edges are welded visually, but reside in different
  // buffers. Pin matching torso vertices too, including collar rings.
  const pins=new Set();
  const key=(p,i)=>p[i]+','+p[i+1]+','+p[i+2];
  for(const leg of body.children)if(leg.userData.rim){
    const p=leg.children[0].children[0].geometry.attributes.position.array;
    for(let i=leg.userData.rim*3;i<p.length;i+=3)pins.add(key(p,i));
  }
  if(kind==='bison'||kind==='pig'){
    const p=head.children[0].children[0].geometry.attributes.position.array;
    for(let i=0;i<36;i+=3)pins.add(key(p,i));
  }
  for(const mesh of body.children)if(mesh.isMesh){
    const part=skin(mesh,.86),{home,p}=part;
    const weights=new Float32Array(p.count*3),slope=new Float32Array(p.count);
    for(let i=0;i<home.length;i+=3){
      const y=home[i+1],z=home[i+2];
      if(pins.size&&pins.has(key(home,i)))continue;
      const w=ease(y/h,1.05,1.31),k=clamp(Math.abs(z)/.536,0,1);
      weights[i]=w*(1-ease(k,0,1));
      slope[i/3]=-Math.sign(z)*w*6*k*(1-k)/.536;
      if(neck)weights[i+1]=ease(z,nz-.09,nz+.316)*ease(y,ny-.18,ny+.196);
      if(!tail)weights[i+2]=ease(tz-z,.052,deer?.14:.135)*(1-ease(y,ty-.26,ty));
    }
    parts.push({...part,weights,slope});
  }
  function bend(arch,look,flick){
    if(neck){
      const v=anchor.y-ny,b=anchor.z-nz;
      head.position.set(0,ny+v*cos(look)-b*sin(look),nz+b*cos(look)+v*sin(look));
    }
    for(const {p,n,home,normal,weights,slope} of parts){
      const xyz=p.array,ns=n.array;
      for(let i=0;i<home.length;i+=3){
        const angle=weights[i+1]*look+weights[i+2]*flick;
        const a=weights[i+1]?ny:ty,b=weights[i+1]?nz:tz;
        const c=cos(angle),s=sin(angle),y=home[i+1]-a,z=home[i+2]-b;
        xyz[i+1]=a+c*y-s*z+arch*weights[i];xyz[i+2]=b+s*y+c*z;
        ns[i+1]=c*normal[i+1]-s*normal[i+2];ns[i+2]=s*normal[i+1]+c*normal[i+2]-arch*slope[i/3]*normal[i+1];
      }
      p.needsUpdate=n.needsUpdate=true;
    }
  }
  return {bend,reset(){for(const part of parts)part.restore();head.position.copy(anchor);}};
}

export function rinseJump(body,legs,head){
  // The queue clock still fixes first contact. Give the arc a little
  // more time by leaving the rollers earlier, not by slowing playback.
  const base=styles[body.name],scale=body.scale.x;
  const lead=.046;
  const style={...base,air:base.air+lead,
    raise:(base.raise??.225)-lead*.52,sink:(base.sink??.097)+.018};
  const neck=body.getObjectByName('Neck');
  const tail=body.children.find(o=>o.isGroup&&!o.userData.step&&o.position.z<0);
  const limbs=legs.map(leg=>bind(leg,style));
  const h=legs.reduce((sum,l)=>sum+l.position.y,0)/legs.length;
  const back=balance(body,head,tail,h),d={style,h};
  const {air,rake,dip,sink:absorb}=style,belt=7.39/2.98;
  const takeOff=12.75+belt*lead;
  const arc=base.arc*.925+(base.arcShift??0);
  const up=rake*.57,down=rake*.352;
  const reach=.191*h,footfall=.215;
  // The forelegs take load as the body passes over the planted toes.
  // Shorter legs have less room for a braking stride.
  const plantPower=clamp(2.42*footfall/(reach*scale),2.3,3.48);
  const settleDepth=(style.cushion??lerp(.625,.437,ease(scale*h,.70,1.095)))*dip,compression=down+settleDepth;
  // Reduce the slope only in the last third. The shorter flights need
  // a little more braking to avoid compressing the drop into one frame.
  const ramp=4*arc+bed-carpet+scale*h*(up-down);
  const brake=ramp*(.33-1.1*(base.air-.727));
  const speed=(ramp-brake)/air;
  // Continue the same vertical speed into a finite shoulder stroke.
  const weight=speed*absorb/(scale*h*compression);
  let active=false;
  return (pose,slot)=>{
    const clock=pose.t<0?end+pose.settling:pose.t-throwAt;
    const t=clock+lead;
    if(!(t>=-.51&&clock<1.525)){
      if(active){
        for(const r of limbs)r.restore();
        back.reset();neck?.rotation.set(0,0,0);tail?.rotation.set(0,0,0);
        active=false;
      }
      return false;
    }
    if(!active)for(const r of limbs)restLeg(r.leg);
    active=true;

    const u=clamp(t/air,0,1),after=t-air;
    const wait=1-ease(t,-.51,-.345);
    const load=pulse(t,-.396,-.15,0);
    const hind=style.hind??.139;
    const sink=pulse(after,0,absorb,.27+hind-.139);
    const turn=ease(after,.181,.702);
    const plant=1-(1-clamp(after/footfall,0,1))**plantPower;
    const land=-style.turn*(slot===4?1.09:1);
    const carry=reach*(1-plant);
    const px=-sin(land)*carry+.034*h*sin(4*PI*turn);
    const pz=-cos(land)*carry-.045*h*sin(PI*turn);
    const yaw=lerp(-PI/2,land,ease(u,slot===4?.25:.174,.976))-land*turn;
    const push=clamp(1+t/.149,0,1);
    // Keep pitching through first contact instead of pausing with
    // the shoulder low before the hind legs gather under the hips.
    const rock=u+.12*clamp(after/(style.hang??.167),0,1);
    const tip=rake*(.145*pulse(t,-.39,-.25,-.166)-pulse(t,-.212,.055,air*.62)
      +.857*pulse(rock,.363,.96,1.12)-.144*pulse(after,hind-.058,hind+.04,hind+.151));
    const pitch=lerp(tip,pose.pitch,wait);
    const transfer=pulse(after,hind-.023,hind+.035,hind+.136);
    const bounce=pulse(after,hind+.037,hind+.123,hind+.216);
    // Progressively load the wrist. Preserve the approach velocity
    // at first touch, then bring the chest back up as the hips descend.
    const travel=clamp(after/absorb,0,1);
    const cushion=(1-travel)*(1-min(.82,.19*(weight-1))*travel**2);
    const offset=t<0?up*push**2-dip*load:
      after<0?lerp(up,down,u):
      compression*cushion**weight-settleDepth*(1-ease(after,.65*absorb,hind+.109))
        -.083*dip*transfer+.012*bounce-.022*sin(PI*turn)**2-.017*sin(4*PI*turn)**2;
    const cy=h*(1+offset);
    const approach=(1-u)*max(0,(u-.67)/.33)**2;
    const y=lerp(bed,carpet,u)+arc*4*u*(1-u)+scale*cy-brake*approach;
    const targetZ=startZ-step*slot;
    const advance=clamp(clock/base.air,0,1);
    const onward=plantPower*reach*base.air/footfall*(1-advance)*advance**2;
    // The final slot is assigned at throwAt. Leave the belt tangent
    // intact until then, including when the bear takes a dispatch.
    const across=ease(clock,0,base.air);
    const x=t<0?pose.x:lerp(takeOff,queueX,ease(u,0,1))-belt*air*u*(1-u)**2
      +scale*(px*across-sin(land)*onward);
    const z=t<0?pose.z:lerp(-10.4,targetZ,across)+scale*(pz*across-cos(land)*onward);
    body.rotation.set(pitch,yaw,pose.roll*wait,'YXZ');
    const pivot=h*scale*(1-wait);
    body.position.set(x-sin(yaw)*sin(pitch)*pivot,y-h*scale+(1-cos(pitch))*pivot,
      z-cos(yaw)*sin(pitch)*pivot);

    const fly=pulse(t,-.18,air*.359,air+.074);
    const aim=ease(u,.43,.97)*(1-ease(turn,.34,1));
    const look=style.neck*(.444*load+.81*fly-.374*ease(u,.62,.965)*(1-plant)+.427*sink-.145*bounce)
      +(style.nod??0)*pulse(u,.187,.594,1);
    const flick=style.tail*(.204*load+.92*pulse(t,-.198,.196,.797)+1.034*pulse(t,.328,air+(style.tailLag??0),air+.341));
    const steer=.25*aim-.072*load;
    const settle=ease(after,.44,.713);
    const idle=wait+settle;
    neck?.rotation.set(look,.5*steer,-.044*aim);
    head.rotation.set(idle*head.rotation.x-.48*pitch+.45*look+.064*transfer,
      idle*head.rotation.y+steer,idle*head.rotation.z+.027*aim);
    tail?.rotation.set(flick,-.277*aim+.08*sin(PI*u),-.125*aim);
    back.bend(.043*h*fly,look,flick);

    Object.assign(d,{t,u,after,pitch,turn,land,px,pz,reach,wind:wait,
      cy:t<0||after>=0?cy:h*(1+(u<.5?up:down))});
    for(const r of limbs)limb(r,d);
    return true;
  };
}
