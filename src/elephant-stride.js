import * as T from '../vendor/three.module.min.js';
import {Figure,elephant,elephantLeg} from './menagerie.js?v=54';
import {softenCoat} from './coat.js?v=42.5';

const {sin,cos,PI,hypot,abs,min,max}=Math;
const {clamp,lerp,smoothstep,damp}=T.MathUtils;
const angle=a=>Math.atan2(sin(a),cos(a));
function joint(parent,name,x=0,y=0,z=0){
  const g=new T.Group();
  g.name=name;g.position.set(x,y,z);parent.add(g);
  return g;
}
const around=(parent,x,y,z)=>new Figure(joint(parent,'',-x,-y,-z));

// Store a print in park coordinates, including its bearing. On the way down,
// steer toward the next mid-stance. Once loaded, neither the toe nor the heel
// can swivel, even if the player has just stepped away or crossed the path.
function aim(f,t,swing,m){
  if(f.ready&&!swing){
    f.px=f.tx;f.pz=f.tz;f.yaw=f.angle;f.effort=0;return;
  }
  const last=max(0,swing-m.advance/(1-f.stance));
  if(f.ready&&last>=.94)return;
  const lead=f.ready?f.stance*.5+1-t:0;
  const a=m.yaw+m.turn*lead,c=cos(a),s=sin(a);
  const x=m.x+m.dx*lead,z=m.z+m.dz*lead;
  const across=(m.dx*m.c-m.dz*m.s)/m.size+f.z*m.turn;
  let spread=f.x+f.side*abs(across)*.2;
  const other=f.opposite;
  if(other.ready){
    const support=((other.px-x)*c-(other.pz-z)*s)/m.size;
    spread+=f.side*max(0,.484-f.side*(spread-support));
  }
  const u=x+m.size*(spread*c+f.z*s),v=z+m.size*(f.z*c-spread*s);
  f.tx=u;f.tz=v;f.angle=a;
  if(!f.ready){
    f.px=u;f.pz=v;f.yaw=a;f.ready=true;f.effort=0;
  }else{
    f.effort=max(f.effort,min(1,hypot(u-f.px,v-f.pz)/(.86*m.size)));
    const left=1-smoothstep(last,0,.94);
    const w=left>1e-7?1-(1-smoothstep(swing,0,.94))/left:1;
    f.px=lerp(f.px,u,w);f.pz=lerp(f.pz,v,w);
    f.yaw+=angle(a-f.yaw)*w;
  }
}

// Four continuous legs share one draw. A rigid pad includes the nails and
// the first three rings. The deformation fades through the wrist and hock,
// leaving the seam at the shoulder in the original coat coordinates.
function legs(geo,ground){
  const {position,normal}=geo.attributes;
  position.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage);
  const rest=position.array.slice(),norm=normal.array.slice();
  const weight=new Float32Array(position.count),slope=new Float32Array(position.count);
  for(let i=0;i<weight.length;i++){
    const u=clamp((rest[3*i+1]-.154)/.974,0,1);
    weight[i]=1-u*u*(3-2*u);slope[i]=-6*u*(1-u)/.974;
  }
  geo.computeBoundingSphere();geo.boundingSphere.radius+=.72;
  const side=new T.Vector3(),up=new T.Vector3(),ahead=new T.Vector3();
  const p=position.array,n=normal.array;
  function bend(f,m,body,rise,pitch,knee){
    const {px,pz}=f,u=px-m.x,v=pz-m.z;
    const dx=(u*m.c-v*m.s)/m.size-f.x-body.position.x;
    const dz=(u*m.s+v*m.c)/m.size-f.z;
    const h=ground(px,pz)??m.y,d=.15*m.size;
    const dy=(h-m.y)/m.size+rise-body.position.y;
    const gx=((ground(px+d,pz)??h)-(ground(px-d,pz)??h))/(2*d);
    const gz=((ground(px,pz+d)??h)-(ground(px,pz-d)??h))/(2*d);
    const a=gx*m.c-gz*m.s,b=gx*m.s+gz*m.c;
    const twist=f.yaw-m.yaw,s=sin(twist),c=cos(twist);
    up.set(-a,1,-b).normalize();
    ahead.set(s,a*s+b*c,c).normalize();
    side.crossVectors(up,ahead);
    const cp=cos(pitch),sp=sin(pitch);
    const xx=side.x-1,xy=up.x*cp+ahead.x*sp,xz=ahead.x*cp-up.x*sp;
    const yx=side.y,yy=up.y*cp+ahead.y*sp-1,yz=ahead.y*cp-up.y*sp;
    const zx=side.z,zy=up.z*cp+ahead.z*sp,zz=ahead.z*cp-up.z*sp-1;
    for(let i=f.first,j=i*3;i<f.end;i++,j+=3){
      const w=weight[i];
      if(!w)continue;
      const x=rest[j]-f.x,y=rest[j+1],z=rest[j+2]-f.z;
      const ax=dx+xx*x+xy*y+xz*z,ay=dy+yx*x+yy*y+yz*z,az=dz+zx*x+zy*y+zz*z;
      p[j]=rest[j]+w*ax;
      p[j+1]=y+w*ay;
      p[j+2]=rest[j+2]+w*(az+4*(1-w)*knee);
      // Rotate the pad normals with the sole and correct the shear at the knee.
      const nx=norm[j],ny=norm[j+1],nz=norm[j+2];
      n[j]=nx+w*(xx*nx+xy*ny+xz*nz);
      n[j+2]=nz+w*(zx*nx+zy*ny+zz*nz);
      const shear=ax*n[j]+(az+4*(1-2*w)*knee)*n[j+2];
      n[j+1]=(ny+w*(yx*nx+yy*ny+yz*nz)-slope[i]*shear)/(1+slope[i]*ay);
    }
  }
  return (feet,phase,move,m,body)=>{
    for(const f of feet){
      const cycle=phase+f.offset,t=cycle-Math.floor(cycle);
      const swing=max(0,(t-f.stance)/(1-f.stance));
      aim(f,t,swing,m);
      const lift=sin(PI*swing)**2*max(f.effort,move);
      const pitch=lift*(f.fore?.36:.31)*cos(PI*swing);
      bend(f,m,body,lift*(f.fore?.117:.132),pitch,lift*(f.fore?-.078:.087));
    }
    position.needsUpdate=normal.needsUpdate=true;
  };
}

export function walkingElephant(park,{size,coat,shade,phase},ground,roaming=false){
  const g=joint(park,'elephant'),body=joint(g,'Body');
  g.scale.setScalar(size);
  Object.assign(g.userData,{animal:'meadow',striding:true,clearance:2.63*size});
  const head=joint(body,'Head',0,1.412,.946);
  const ears=joint(head,'Ears'),tail=joint(body,'Tail',0,1.273,-1.143);
  const hide=new Figure(body),boots=new Figure(body),feet=[];
  const flaps=around(ears,0,1.412,.946),brush=around(tail,0,1.273,-1.143);
  elephant(hide,{
    roaming,
    watch:()=>around(head,0,1.412,.946),ears:flaps,tail:brush,
    leg(side,z){
      const fore=z>0,x=side*.368,first=boots.xyz.length/3;
      elephantLeg(boots,coat,x,z,-z*.097);
      // Hind, same-side fore, opposite hind, opposite fore.
      feet.push({side,fore,x,z,first,end:boots.xyz.length/3,
        offset:(side>0?0:.5)+(fore?.805:0),stance:fore?.68:.64});
    }
  },coat,shade);
  for(let i=0;i<4;i++)feet[i].opposite=feet[(i+2)%4];
  hide.finish();flaps.finish();brush.finish();
  const feetMesh=boots.finish().children.at(-1);feetMesh.name='Feet';
  const swing=body.userData.animateTrunk;
  delete body.userData.animateTrunk;
  const trunk=head.getObjectByName('Trunk');
  if(!roaming){
    swing(phase,0,new T.Vector3(),0);
    trunk.children[0].frustumCulled=true;
    trunk.children[0].geometry.attributes.position.setUsage(T.StaticDrawUsage);
  }
  softenCoat(g);
  const walk=legs(feetMesh.geometry,ground),m={size};
  g.traverse(o=>o.userData.airborne=true);
  let move=0,look=0,lag=0,interest=0,settle=0;
  function pose(t,dt,at,lead,visitor){
    const {x,z,yaw}=at,p=g.position;
    const s=sin(yaw),c=cos(yaw),turn=dt?angle(yaw-g.rotation.y):0;
    const dx=dt?x-p.x:0,dz=dt?z-p.z:0;
    const cycles=hypot((dx*s+dz*c)/(1.14*size),(dx*c-dz*s)/(.57*size),turn/.74);
    m.advance=max(dt*.72,cycles);
    const inv=m.advance?1/m.advance:0;
    m.dx=dx*inv;m.dz=dz*inv;m.turn=turn*inv;
    m.x=x;m.z=z;m.yaw=yaw;m.s=s;m.c=c;m.y=ground(x,z);
    p.set(x,m.y,z);g.rotation.y=yaw;
    // Re-phase only after all four pads have finished their old steps.
    // Starting in the last few percent of swing could otherwise snatch the
    // first foot across the grass in a single frame.
    if(settle<=0)phase=phase%1>=.5?.8:.3;
    phase+=m.advance;
    const beat=phase*2*PI,walking=cycles>1e-7;
    if(walking)settle=2.05;
    move=damp(move,min(1,cycles/max(1e-6,dt*.68)),12,dt);
    g.userData.walking=walking;
    // Finish setting down the trailing feet once after stopping. Only the
    // head, ears, trunk and tail remain animated while waiting.
    if(!feet[0].ready||settle>0){
      body.position.set(.036*move*sin(beat-.61),.025*move*sin(2*beat-.54),0);
      if(!walking&&settle<=dt)body.position.set(0,0,0);
      walk(feet,phase,move,m,body);settle-=dt;
    }
    let watch=0,near=0;
    if(visitor){
      const u=visitor.x-x,v=visitor.z-z,a=Math.atan2(u*c-v*s,u*s+v*c);
      near=(1-smoothstep(hypot(u,v),3.6,10))*(1-smoothstep(abs(a),1.86,2.68));
      watch=near*clamp(.46*a,-.28,.28);
    }
    interest=damp(interest,near,4,dt);
    look=damp(look,clamp(lead*.41+watch,-.34,.34),6.6,dt);
    lag=damp(lag,look,4.2,dt);
    // Anticipate rising terrain beneath the tip before the head dips.
    const rise=roaming?((ground(x+1.65*s*size,z+1.65*c*size)??m.y)-m.y)/size:0;
    const climb=clamp((rise-.016)/.16,0,1);
    const nod=-.203*climb+.022*move*sin(2*beat)+.021*sin(1.64*t)+.076*interest;
    head.rotation.set(nod,look+.04*sin(1.31*t),.021*move*sin(beat-.84),'YXZ');
    ears.rotation.set(.05*move*sin(2*beat-1.29),lag-look,-.035*move*sin(beat-1.39),'YXZ');
    if(roaming)swing(t,dt,beat,move,lag-look,interest,climb);
    else trunk.rotation.set(-.07-.082*sin(1.36*t)+.035*move*sin(2*beat-1.44)-.19*interest,
      lag-look,.084*sin(1.81*t)+.107*move*sin(beat-1.72),'YXZ');
    tail.rotation.z=.15*sin(1.86*t)-.125*move*sin(beat-.94);
  }
  return {g,pose};
}
