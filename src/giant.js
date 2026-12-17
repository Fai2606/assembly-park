import * as T from '../vendor/three.module.min.js';

const {sin,cos,PI}=Math;
const {smoothstep,lerp,clamp}=T.MathUtils;
const beat=1.35,carry=.16,land=.796,beats=14;

// The contact grid reads the very same position buffers as the renderer.
// Keep the toes on their world-space prints. Blend the correction out
// above the hock and flex the knee as the other leg takes the weight.
function bindLeg(foot){
  const geo=foot.sole.geometry;
  const {position,normal}=geo.attributes;
  position.setUsage(T.DynamicDrawUsage);
  normal.setUsage(T.DynamicDrawUsage);
  const rest=position.array.slice(),norm=normal.array.slice();
  const weights=new Float32Array(position.count);
  for(let i=0;i<weights.length;i++)weights[i]=1-smoothstep(position.getY(i),.34,1.68);
  geo.computeBoundingSphere();
  geo.boundingSphere.radius+=.49;
  foot.pose=(x,z,yaw,rise,rock,height)=>{
    const c=cos(yaw),s=sin(yaw),pos=position.array,n=normal.array;
    for(let i=0,j=0;i<weights.length;i++,j+=3){
      const w=weights[i];
      if(!w)continue;
      const u=rest[j]-foot.x,v=rest[j+2],y=rest[j+1],knee=4*w*(1-w);
      pos[j]=rest[j]+w*(x-foot.x+(c-1)*u+s*v);
      pos[j+1]=y+w*((y+rise+rock*v)/height-y);
      pos[j+2]=v+w*(z+(c-1)*v-s*u)+knee*rise*.61;
      // Correct for the rigid sole rotation and the shorter, sheared shin.
      const nx=norm[j],ny=norm[j+1],nz=norm[j+2];
      n[j]=nx+w*((c-1)*nx+s*nz);
      n[j+1]=ny+w*((height-1)*ny-rock*nz)+knee*((x-foot.x)*nx+rise*ny+z*nz);
      n[j+2]=nz+w*((c-1)*nz-s*nx);
    }
    position.needsUpdate=normal.needsUpdate=true;
  };
}

// Conservative line sweeps for the heel, toe fan, ankle and low tail.
// An actor can appear while a foot is in the air, so recheck the remaining
// swing each tick. The clearance includes the weight shift and foot roll.
function hazardZones(size){
  const zones=[];
  let used=0;
  function arc(a,b,x,z,r,pad){
    const u=zones[used]??={};
    used++;
    u.x=a.x+size*(cos(a.yaw)*x+sin(a.yaw)*z);
    u.z=a.z+size*(cos(a.yaw)*z-sin(a.yaw)*x);
    u.dx=b.x+size*(cos(b.yaw)*x+sin(b.yaw)*z)-u.x;
    u.dz=b.z+size*(cos(b.yaw)*z-sin(b.yaw)*x)-u.z;
    u.inv=1/Math.max(.000001,u.dx*u.dx+u.dz*u.dz);
    u.r=size*r+pad;
  }
  function sweep(leg,end,stance,body,next){
    used=0;
    for(let i=0;i<2;i++){
      const foot=i?stance:leg,to=i?stance:end;
      arc(foot,to,0,-.234,.361,.76);
      arc(foot,to,0,.108,.392,.76);
      arc(foot,to,0,.478,.405,.76);
    }
    arc(body,next,0,-.89,.65,1.09);
    arc(body,next,-.055,-1.41,.529,1.02);
    arc(body,next,-.086,-1.89,.435,1.02);
    arc(body,next,-.07,-2.36,.352,1.02);
    arc(body,next,.023,-2.79,.262,1.02);
    arc(body,next,.159,-3.153,.23,1.02);
    arc(body,next,.254,-3.313,.102,1.02);
  }
  function occupied(p,r,h,home){
    if(!p||p.y+h<home.y-.35||p.y>home.y+size*.84)return false;
    if(Math.abs(p.x-home.x)>size*4.2+r||Math.abs(p.z-home.z)>size*4.2+r)return false;
    for(let i=0;i<used;i++){
      const a=zones[i],x=p.x-a.x,z=p.z-a.z;
      const f=clamp((x*a.dx+z*a.dz)*a.inv,0,1);
      if((x-a.dx*f)**2+(z-a.dz*f)**2<(r+a.r)**2)return true;
    }
    return false;
  }
  return {sweep,occupied};
}

export function giantPatrol(g,feet){
  const home=g.position.clone(),heading=g.rotation.y,size=g.scale.x;
  const zones=hazardZones(size);
  // The long tail has a reserved strip of grass. Trace a closed oval
  // with the hips while the shoulders gently turn toward the avenue.
  function print(out,i,foot){
    const t=i*(2*PI/beats),side=-.202*size*sin(t),along=.238*size*(1-cos(t));
    const yaw=heading-.102*sin(t);
    out.x=home.x+side*cos(heading)+along*sin(heading)+foot.x*size*cos(yaw);
    out.z=home.z-side*sin(heading)+along*cos(heading)-foot.x*size*sin(yaw);
    out.yaw=yaw;
  }
  function middle(out,a,b){
    out.x=(a.x+b.x)*.5;out.z=(a.z+b.z)*.5;out.yaw=(a.yaw+b.yaw)*.5;
  }
  const body={},goal={},target={};
  let index=0,t=0,wait=0,moving,planted;
  function plan(){
    moving=feet[index%2];planted=feet[1-index%2];
    print(target,(index+1)%beats,moving);
    middle(goal,target,planted.to);
  }
  function bind(){
    for(const f of feet){
      f.from={};f.to={};
      print(f.from,0,f);print(f.to,0,f);
      bindLeg(f);
    }
    middle(body,feet[0].to,feet[1].to);
    plan();
  }
  function pose(phase){
    const a=clamp((phase-carry)/(land-carry),0,1),u=smoothstep(a,0,1);
    const foot=moving.to,from=moving.from;
    foot.x=lerp(from.x,target.x,u);foot.z=lerp(from.z,target.z,u);
    foot.yaw=lerp(from.yaw,target.yaw,u);
    middle(body,foot,planted.to);
    const c=cos(body.yaw),s=sin(body.yaw);
    const load=sin(PI*phase)**2*planted.s*.047*size;
    const settle=phase<=land?0:sin(PI*(phase-land)/(1-land))**2;
    const rise=.123*sin(PI*a)**1.34,rock=-.42*rise*cos(PI*a);
    const height=1+.084*rise-.012*settle;
    g.position.x=body.x+c*load;g.position.z=body.z-s*load;
    g.rotation.y=body.yaw;
    g.scale.y=size*height;
    for(const f of feet){
      const x=(f.to.x-g.position.x)/size,z=(f.to.z-g.position.z)/size;
      f.pose(c*x-s*z,s*x+c*z,f.to.yaw-body.yaw,f===moving?rise:0,f===moving?rock:0,height);
    }
  }
  const impact={count:0,x:0,z:0,y:home.y,age:1,side:0};
  function obstructed(car,cat,bird,herd){
    zones.sweep(moving.to,target,planted.to,body,goal);
    if(zones.occupied(car,2.68,3.6,home)||zones.occupied(cat,1.24,1.93,home)||
       zones.occupied(bird,1.47,1.52,home))return true;
    if(herd)for(const a of herd)if(zones.occupied(a.g.position,a.r,a.h,home))return true;
    return false;
  }
  function pace(dt,car,cat,bird,herd){
    if(!(dt>0)){impact.age=1;return;}
    if(!moving)bind();
    let dirty=false;
    while(dt>1e-8){
      const h=Math.min(dt,beat-t);
      impact.age+=h;
      dt-=h;
      // With both feet grounded, always finish absorbing the last step.
      if(t<land*beat&&obstructed(car,cat,bird,herd)){
        wait=.24;
        impact.age+=dt;
        break;
      }
      if(wait>0){
        wait=Math.max(0,wait-h);
        continue;
      }
      if(t<land*beat&&t+h>=land*beat){
        impact.x=target.x;impact.z=target.z;impact.side=moving.s;
        impact.age=t+h-land*beat;impact.count++;
      }
      t+=h;
      pose(t/beat);dirty=true;
      if(t>=beat-1e-8){
        Object.assign(moving.from,moving.to);
        t=0;index=(index+1)%beats;plan();
      }
    }
    if(dirty)g.updateWorldMatrix(true,true);
  }
  // The outdoor rig must declare dynamic float normals before prepareMobile
  // packs static normals to signed bytes. Leave the rotunda model static.
  if(size>=4)bind();
  pace.impact=impact;
  return pace;
}

// The same touchdown drives proximity feedback and the contact animation.
// Return an offset as a fraction of half the viewport height. Each chase
// applies it once after solving the unshaken view, before all render passes.
export function giantSteps(park,giant,pedestrian){
  const pace=giant.userData.pace,hit=pace.impact;
  // Share wildlife's measured extents. Keep checking simulated positions
  // even if the mobile detail culler temporarily hides an animal.
  const herd=park.children.filter(g=>g!==giant&&g.userData.animal)
    .map(g=>({g,r:g.userData.clearance??1.9*g.scale.x,h:g.scale.y*3}));
  if(pedestrian)herd.push({g:pedestrian.g,r:3.31,h:9});
  const head=giant.getObjectByName('Head'),anchor=new T.Vector3();
  let age=1;
  return function advance(dt,mode,visitor,car,cat,landed){
    const bird=mode==='fly'?visitor:null;
    const count=hit.count;
    pace(dt,car,cat,bird,herd);
    // The first visible frame always gets the impact, even at low FPS.
    age=dt<=0?1:count!==hit.count?0:age+dt;
    const p=mode==='drive'?car:mode==='cat'?cat:bird;
    if(!p||age>=.36)return 0;
    const d=Math.hypot(p.x-hit.x,p.z-hit.z);
    let strength=(1-smoothstep(d,9,45))*(1-smoothstep(Math.abs(p.y-hit.y),3,12));
    // Carry a smaller jolt up the neck to a bird resting on the crown.
    // A bird passing overhead does not receive the ground impulse.
    if(bird&&landed){
      const r=head.getWorldPosition(anchor).distanceTo(p)/giant.scale.x;
      strength=Math.max(strength,.38*(1-smoothstep(r,1.1,1.6)));
    }
    return .014*strength*Math.exp(-9.8*age)*cos(38*age)*(1-smoothstep(age,.21,.36));
  };
}
