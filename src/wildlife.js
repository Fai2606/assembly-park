import {stageJump} from './stage-jump.js';
import * as T from '../vendor/three.module.min.js';
import {herdFeet,restLeg,strideLength} from './footfalls.js?v=61';
import { webbedFeet } from './bounding.js?v=65';
import { travelFraction } from './motion.js?v=32.8';
import { nearRoad } from './avenues.js?v=54';
import {meadowElephants} from './meadow-elephants.js';
import { margin,roadSide } from './land.js?v=43.6';

const {sin,cos,PI,hypot}=Math;
const up=new T.Vector3(0,1,0),tau=2*PI;
const pivotSpan=.94; // radians travelled in one four-beat cycle

// A walker follows a straight leg of its route, pivots, then follows the
// next one. Ease the actual yaw so both the feet and the body slow together.
function turnHeading(a,angle,dt,pace,fast){
  const yaw=a.g.rotation.y;
  let arc=a.arc;
  if(!arc||Math.abs(arc.end-yaw-angle)>.00001||arc.fast!==fast){
    if(Math.abs(angle)<.00001){a.arc=null;return yaw+angle;}
    const cadence=(fast?3.37:pace)/strideLength(a.legs,fast?1:0);
    const rate=pivotSpan*cadence*1.25;
    const cruise=Math.abs(angle)/rate;
    // Shorten both ramps on short turns. The integrated velocity still
    // covers exactly the requested angle at any frame rate.
    const ramp=Math.min(fast?.14:.34,cruise*.7);
    const duration=cruise+ramp;
    a.arc=arc={start:yaw,end:yaw+angle,time:0,fast,duration,ease:ramp/duration};
  }
  arc.time+=dt;
  if(arc.time>=arc.duration){a.arc=null;return arc.end;}
  return arc.start+(arc.end-arc.start)*travelFraction(arc.time/arc.duration,arc.ease,arc.ease);
}

// Measure without the world yaw, contact shadows, or the car's antenna.
// Grazers use mobile body colliders. Keep the static triangle map for
// the taller exhibits and articulated figures that stay on their stands.
export function wildlife(park,dynamic,shadow,liftedCows=[],plants=[],ground=null) {
  const footprints=[],small=[],jumpers=[],walkers=[],zebras=[];
  const bounds=new T.Box3(),local=new T.Box3(),inverse=new T.Matrix4(),matrix=new T.Matrix4();
  const normal=new T.Vector3(),turn=new T.Quaternion(),next=new T.Vector3();
  park.updateMatrixWorld(true);
  for(const g of [...park.children]){
    if(!g.userData.animal)continue;
    if(g.name==='kangaroo'){jumpers.push(g);continue;}
    bounds.makeEmpty();
    inverse.copy(g.matrixWorld).invert();
    g.traverse(n=>{
      if(!n.isMesh||n.material.transparent)return;
      if(!n.geometry.boundingBox)n.geometry.computeBoundingBox();
      bounds.union(local.copy(n.geometry.boundingBox).applyMatrix4(matrix.multiplyMatrices(inverse,n.matrixWorld)));
    });
    const size=g.scale.x,d=bounds.getSize(new T.Vector3()).multiplyScalar(size);
    const reach=size*Math.hypot(Math.max(Math.abs(bounds.min.x),Math.abs(bounds.max.x)),
      Math.max(Math.abs(bounds.min.z),Math.abs(bounds.max.z)));
    g.userData.clearance=reach;
    footprints.push({g,reach,path:g.userData.circuit});
    const tooBig=d.z>=2.83||d.x>=1.92||d.y>=1.8;
    if(g.userData.striding&&tooBig){
      dynamic.add(g);g.traverse(n=>n.userData.airborne=true);
      const a=walker(g,size);
      a.length=g.name==='camel'?1.06:g.name==='bison'||g.name==='dairy'?.89:g.name==='sheep'||g.name==='pig'?.48:.66;
      a.width=g.name==='camel'?.39:g.name==='bison'||g.name==='dairy'?.41:.32;
      a.height=d.y;
      if(!g.children.some(n=>n.material?.transparent))shadow(g,0,0,a.width*3.48,2.78*a.length+1);
      walkers.push(a);
      if(g.name==='zebra')zebras.push(a);
      continue;
    }
    if(tooBig)continue;
    dynamic.add(g);
    for(const n of [...g.children])if(n.material?.transparent)n.removeFromParent();
    g.traverse(n=>n.userData.airborne=true);
    const shade=new T.Group();
    park.add(shade);dynamic.add(shade);
    shadow(shade,0,0,d.x*1.71,d.z*1.23);
    shade.position.copy(g.position);shade.rotation.y=g.rotation.y;
    small.push({stroll:g.userData.striding&&!g.userData.circuit?walker(g,size):null,
      g,shade,size,home:g.position.clone(),heading:g.rotation.y,yaw:g.rotation.y,clock:0,h:d.y*.5,r:Math.min(.87,.33*d.z),
      width:Math.min(d.x*.5,d.z*.37),front:bounds.max.z*size,back:-bounds.min.z*size,
      path:g.userData.circuit,legs:g.children.filter(n=>n.userData.step),
      p:g.position.clone(),v:new T.Vector3(),axis:new T.Vector3(),mode:'idle',timer:0,locked:false});
  }
  // Add the two longer circuits after the ordinary herd. They steer and
  // plant their own feet, without consuming any of the existing cast slots.
  const elephants=ground?meadowElephants(park,dynamic,shadow,ground,plants,footprints):null;
  function walker(g,size){
    const i=small.length+walkers.length;
    return {g,size,home:g.position.clone(),heading:g.rotation.y,start:g.position.clone(),
      goal:g.position.clone(),phase:i*1.311,delay:.16+(i*1.917)%3.82,
      mode:'idle',arc:null,sway:0,load:0,reach:0,side:0,turn:0,run:0,rest:0,trips:0,legs:g.children.filter(n=>n.userData.step)};
  }
  let terrain;
  function launch(a,x,z,power){
    a.g.userData.displaced=true;
    a.jump?.(0,0);
    if(a.g.userData.webbedFeet)webbedFeet(a.g,0);
    if(a.stroll){
      a.stroll.mode='idle';a.stroll.arc=null;a.stroll.delay=2;a.stroll.sway=0;
      a.stroll.load=a.stroll.reach=a.stroll.turn=a.stroll.side=0;
      a.g.userData.walking=false;
    }
    a.progress=0;
    a.mode='tumble';a.timer=0;a.locked=true;
    a.p.copy(a.g.position);a.p.y+=a.h;
    a.yaw=a.g.rotation.y;
    a.axis.set(z,.3,-x).normalize();
    a.v.set(x*power,6.75+.32*power,z*power);
    a.g.scale.setScalar(a.size);
    for(const leg of a.legs)restLeg(leg);
    a.jump??=stageJump(a.g);
  }
  function hit(p,yaw,speed){
    const dx=sin(yaw),dz=-cos(yaw);
    for(const a of small){
      const q=a.g.position,x=q.x-p.x,z=q.z-p.z;
      const along=x*dx+z*dz,side=x*dz-z*dx;
      if(Math.abs(along)>1.48+a.r||Math.abs(side)>.89+a.r||Math.abs(q.y-p.y)>1.58){
        a.locked=false;continue;
      }
      if((a.mode!=='idle'&&a.mode!=='return')||a.locked||Math.abs(speed)<.62||along*speed<-.18)continue;
      const angle=yaw+(speed<0?PI:0)-side*.29+.09*sin(q.x);
      launch(a,sin(angle),-cos(angle),6.5+.61*Math.abs(speed));
    }
  }
  // The bumper and the startle response share the same capsule. Test
  // just ahead of the bumper before a collision has reversed the speed.
  function startle(p,yaw,speed,dt){
    if(Math.abs(speed)<.46)return;
    const s=Math.sign(speed),dx=sin(yaw)*s,dz=-cos(yaw)*s;
    const reach=.77+Math.abs(speed)*dt;
    const x=p.x+dx*reach,z=p.z+dz*reach;
    for(const a of zebras){
      if(a.rest>0||a.mode==='dash')continue;
      const q=a.g.position,u=q.x-p.x,v=q.z-p.z;
      if(u*dx+v*dz<-.09||Math.abs(p.y-q.y)>2.15||u*u+v*v>49)continue;
      const sx=sin(a.g.rotation.y),sz=cos(a.g.rotation.y);
      const t=T.MathUtils.clamp((x-q.x)*sx+(z-q.z)*sz,-a.size*.66,a.size*.69);
      if(hypot(x-q.x-sx*t,z-q.z-sz*t)<.97+.32*a.size)excursion(a,true);
    }
  }
  // A cow's muzzle extends much farther forward than the rump. Test the
  // same footprint when the animal steps towards the car and vice versa.
  const obstacles=walkers.concat(liftedCows.map(g=>({
    g,size:g.scale.x,width:.41,height:g.scale.x*1.45,length:.89,anchor:new T.Vector3()
  })));
  const radial=new T.Vector3();
  function distanceSq(a,x,z,yaw){
    const dx=sin(yaw),dz=cos(yaw);
    const cow=a.g.name==='dairy';
    const d=T.MathUtils.clamp(x*dx+z*dz,-a.size*(cow?.77:a.length),a.size*(cow?1.21:a.length));
    return radial.set(x-d*dx,0,z-d*dz).lengthSq();
  }
  function jumpContact(x,y,z,r,out){
    if(elephants?.contact(x,y,z,r,out))return true;
    for(const a of obstacles){
      const p=a.anchor||a.g.position;
      if(Math.abs(x-p.x)>r+2*a.size||Math.abs(z-p.z)>r+2*a.size)continue;
      if(y+r<p.y||y-r>p.y+a.height)continue;
      const yaw=a.anchor?a.g.parent.rotation.y:a.g.rotation.y;
      if(distanceSq(a,x-p.x,z-p.z,yaw)<(r+a.width*a.size)**2){
        if(radial.lengthSq()<1e-10)radial.set(cos(yaw),0,-sin(yaw));
        out.copy(radial).normalize();return true;
      }
    }
    for(const g of jumpers){
      const p=g.position;
      if(Math.abs(x-p.x)>r+2||Math.abs(z-p.z)>r+2||y+r<p.y||y-r>p.y+g.scale.x*1.8)continue;
      if(hypot(x-p.x,z-p.z)<r+.47*g.scale.x){
        out.set(x-p.x,0,z-p.z).normalize();return true;
      }
    }
    return false;
  }
  // Test small grazers as well as large animals for a cat. A car still
  // launches the small ones instead of treating them as solid obstacles.
  function catContact(x,y,z,r,out){
    if(jumpContact(x,y,z,r,out))return true;
    for(const a of small){
      const q=a.g.position;
      const reach=Math.max(a.front,a.back)+r;
      if(Math.abs(q.x-x)>reach||Math.abs(q.z-z)>reach||
        y+r<q.y||y-r>q.y+2*a.h)continue;
      const dx=sin(a.g.rotation.y),dz=cos(a.g.rotation.y);
      const t=T.MathUtils.clamp((x-q.x)*dx+(z-q.z)*dz,Math.min(0,a.width-a.back),Math.max(0,a.front-a.width));
      out.set(x-q.x-t*dx,0,z-q.z-t*dz);
      if(out.lengthSq()<(a.width+r)**2){out.normalize();return true;}
    }
    return false;
  }
  // A rolling animal's lowest point can be an ear, a hoof or its back.
  // Apply the floor constraint after all joint and body transforms.
  function supportTumblers(){
    for(const a of small){
      if(a.mode!=='tumble'&&a.mode!=='recover'&&a.mode!=='return')continue;
      const g=a.g;
      g.updateWorldMatrix(true,true);
      let low=Infinity;
      g.traverse(n=>{
        if(!n.isMesh||n.material.transparent||!n.visible)return;
        const v=n.geometry.attributes.position,m=n.matrixWorld.elements;
        for(let i=0;i<v.count;i++){
          low=Math.min(low,m[1]*v.getX(i)+m[5]*v.getY(i)+m[9]*v.getZ(i)+m[13]);
        }
      });
      g.position.y+=Math.max(0,a.shade.position.y+.006-low);
    }
  }
  function advance(a,dt){
    const {p,v,h,r}=a;
    a.timer+=dt;
    v.y-=23*dt;
    next.copy(p).addScaledVector(v,dt);
    const floor=terrain.groundAt(next.x,next.z);
    normal.set(0,0,0);
    let bounce=floor==null||margin(next.x,next.z,true)<r||margin(next.x,next.z,false)>-r;
    if(!bounce)bounce=terrain.blocked(next.x,next.y,next.z,r,true,normal)
      ||jumpContact(next.x,next.y,next.z,r,normal);
    if(!bounce)for(const b of small){
      if(b===a)continue;
      const q=b.mode==='tumble'?b.p:b.g.position;
      if(Math.abs(next.x-q.x)>r+b.r||Math.abs(next.z-q.z)>r+b.r)continue;
      normal.subVectors(next,q);if(b.mode!=='tumble')normal.y-=b.h;
      if(normal.lengthSq()<(r+b.r)**2&&normal.dot(v)<0){
        normal.normalize();bounce=true;
        if(b.mode==='idle'&&v.length()>6) {
          const len=hypot(v.x,v.z)||1;
          launch(b,v.x/len,v.z/len,Math.max(4,len*.69));
        }
        break;
      }
    }
    if(bounce){
      if(normal.lengthSq()<.01)normal.set(-v.x,0,-v.z).normalize();
      const approach=v.dot(normal);
      if(approach<0)v.addScaledVector(normal,-1.63*approach);
      // Separate along the surface normal without allowing back-to-back
      // hits to hold a falling body in the air.
      next.copy(p).addScaledVector(v,dt);
      if(terrain.groundAt(next.x,next.z)==null||terrain.blocked(next.x,next.y,next.z,r,true)){
        next.x=p.x;next.z=p.z;
      }
    }
    p.copy(next);
    const ground=terrain.groundAt(p.x,p.z)??a.shade.position.y;
    const base=ground+(Math.abs(roadSide(p.x,p.z))<5?.085:0);
    a.shade.position.set(p.x,base,p.z);
    a.shade.scale.setScalar(Math.max(.55,1-(p.y-h-base)*.105));
    if(p.y<=base+h&&v.y<0){
      p.y=base+h;
      a.mode='recover';a.spin=a.timer*12.65;a.timer=0;
    }
  }
  // Try nearby headings before shortening a walk. Every trip ends at
  // its own starting patch, with changes of bearing and staggered pauses.
  function excursion(a,run){
    const {g,size}=a,from=g.position;
    const reach=size*(run?3.45:1.47+.54*cos(a.phase));
    const yaw=g.rotation.y+(run?0:1.09*sin(++a.trips*2.4+a.phase));
    // The visitor can brush through leaves. Grazers allow space to turn
    // their whole body before committing to the outward and return path.
    const room=(a.length+a.width)*size+.32;
    const beds=plants.filter(b=>(from.x-b.x)**2+(from.z-b.z)**2<(reach+room+b.size)**2);
    let best=0,dir=yaw;
    for(const offset of [0,.41,-.41,.87,-.87,1.44,-1.44,2.1,-2.1,PI]){
      const angle=yaw+offset;
      let d=0;
      for(let i=.47;i<=reach;i+=.47){
        const x=from.x+sin(angle)*i,z=from.z+cos(angle)*i;
        const floor=terrain.groundAt(x,z);
        if(floor===null||nearRoad(x,z,size*1.3)||margin(x,z,true)<size||margin(x,z,false)>-size*1.5||
          beds.some(b=>(x-b.x)**2+(z-b.z)**2<(room+b.size)**2)||
          terrain.blocked(x,floor+size,z,size*.86,true)||
          walkers.some(b=>b!==a&&(
            hypot(b.g.position.x-x,b.g.position.z-z)<(b.size+size)*1.04||
            (b.mode!=='idle'&&hypot(b.goal.x-x,b.goal.z-z)<(b.size+size)*.95))))break;
        d=i;
      }
      if(d>best+.35){dir=angle;best=d;}
      if(best>=reach*.82)break;
    }
    a.start.copy(from);
    a.goal.set(from.x+sin(dir)*best,0,from.z+cos(dir)*best);
    a.mode=run?'dash':'stroll';
    a.delay=0;a.rest=run?2.9:0;
  }
  // Blend the effective stride, not the phase or the travel path. At the
  // last forward step the first pivot can cover almost zero radians, but
  // a raw pivot / cycles switches instantly from 0 to a full turning arc.
  function transfer(a,dt,cycles=0,forward=0,angle=0,pivot=0){
    if(!a.load&&!cycles)return;
    const blend=1-Math.exp(-9*dt);
    const inv=1/Math.max(cycles,dt*.4,.0001);
    a.load+=(cycles*inv-a.load)*blend;
    a.reach+=(forward*cos(angle)*inv-a.reach)*blend;
    a.side+=(forward*sin(angle)*inv-a.side)*blend;
    a.turn+=(pivot*inv-a.turn)*blend;
    const {g,home,size,phase,load}=a;
    const p=g.position;
    const ground=terrain.groundAt(p.x,p.z)??home.y;
    if(!cycles&&load<.001){
      a.load=a.reach=a.turn=a.side=0;
      for(const leg of a.legs)restLeg(leg);
      p.y=ground;
      return;
    }
    const bob=(.007+.017*a.run)*load*(1-cos(phase*2));
    herdFeet(a.legs,g.name,phase,load,a.run,bob,a.reach/load,a.turn/load,a.side/load);
    p.y=ground+size*bob;
  }
  function walk(a,dt,car,cat){
    const {g,home,goal,size}=a,p=g.position;
    a.rest-=dt;
    if(a.mode==='idle'){
      a.delay-=dt;
      if(a.delay>0){if(a.load)transfer(a,dt);return;}
      excursion(a,false);
    }
    const fast=a.mode==='dash',back=a.mode==='back';
    const target=back?home:goal;
    const x=target.x-p.x,z=target.z-p.z,d=hypot(x,z);
    const facing=d>.015?Math.atan2(x,z):back?a.heading:g.rotation.y;
    const diff=facing-g.rotation.y;
    const error=Math.atan2(sin(diff),cos(diff));
    const pace=g.name==='camel'?.54:g.name==='bison'?.51:g.name==='dairy'?.61:g.name==='zebra'?.78:.72;
    const yaw=turnHeading(a,error,dt,pace,fast);
    const stride=Math.min(d,dt*size*(fast?3.37:pace)*Math.max(0,cos(error))**3);
    if(terrain.arrivalLane?.near(p.x,p.z,g.userData.clearance+stride+.12)){
      a.arc=null;
      g.userData.walking=false;a.sway=0;
      transfer(a,dt);
      return;
    }
    const catNear=cat&&Math.abs(cat.y-p.y)<1.8&&Math.hypot(cat.x-p.x,cat.z-p.z)<size*1.9+1;
    if(catNear||car&&Math.abs(car.y-p.y)<2.2){
      const visitor=catNear?cat:car;
      const u=visitor.x-p.x,v=visitor.z-p.z,step=d>.015?stride/d:0;
      const nextDistance=distanceSq(a,u-x*step,v-z*step,yaw);
      // Leave room for both bumpers, including when turning in place.
      if(nextDistance<(a.width*size+(catNear?.68:1.52))**2&&nextDistance<=distanceSq(a,u,v,g.rotation.y)){
        g.userData.walking=false;
        a.arc=null;a.sway=0;
        transfer(a,dt);
        return;
      }
    }
    const pivot=yaw-g.rotation.y;
    g.rotation.y=yaw;
    g.userData.walking=stride>.00001||Math.abs(error)>.18||a.sway>.006;
    if(d>.015&&stride>0){
      p.x+=x/d*stride;p.z+=z/d*stride;
    }else if(d<=.015&&!a.arc){
      if(back){
        p.copy(home);g.rotation.y=a.heading;
        // Carry the last pivot through its weight transfer before sleeping.
        if(a.sway<.006){
          a.mode='idle';a.delay=1.63+1.31*(1+sin(a.phase));
        }
      }else if(a.mode==='retrace'){
        a.mode='back';
      }else if((a.delay+=dt)>(fast?.52:1.44)){
        a.mode=a.start.distanceToSquared(home)>.09?'retrace':'back';
        a.goal.copy(a.start);
      }
    }
    // Integrate the distance actually walked. Turning on the spot still
    // needs four separate footfalls, even if the centre barely moves.
    const forward=d>.015?stride/size:0;
    a.run=T.MathUtils.damp(a.run,fast&&forward>dt*pace?1:0,9,dt);
    const cycles=Math.max(forward/strideLength(a.legs,a.run),Math.abs(pivot)/pivotSpan);
    a.phase+=tau*cycles;
    a.sway=T.MathUtils.damp(a.sway,Math.min(1,cycles/Math.max(.0001,dt*.4)),19,dt);
    if(a.mode==='idle'){
      p.copy(home);a.sway=0;
      g.userData.walking=false;
    }
    transfer(a,dt,cycles,forward,error-pivot,pivot);
  }
  // Most flights end on open grass. Only search for a path when something
  // actually cuts the line home. Use the same terrain triangles as the car.
  function routeHome(a){
    const {home,g,h,r}=a,start=g.position;
    const beds=plants.filter(b=>Math.hypot(b.x-home.x,b.z-home.z)<48+b.size);
    const pass=(x,z)=>{
      const y=terrain.groundAt(x,z);
      return y!==null&&margin(x,z,true)>r&&margin(x,z,false)<-r&&
        !beds.some(b=>(x-b.x)**2+(z-b.z)**2<(r+b.size+.24)**2)&&
        !terrain.blocked(x,y+Math.max(h,.54),z,r*.81,true,null,false);
    };
    const clear=p=>{
      const dx=home.x-p.x,dz=home.z-p.z,n=Math.ceil(hypot(dx,dz)/.48);
      for(let i=1;i<n;i++)if(!pass(p.x+dx*i/n,p.z+dz*i/n))return false;
      return true;
    };
    if(clear(start))return [];
    const open=[{x:start.x,z:start.z,i:0,j:0}],seen=new Set([0]);
    for(let k=0;k<open.length&&k<1100;k++){
      const p=open[k];
      if(k&&clear(p)){
        const route=[];
        for(let q=p;q.prev;q=q.prev)route.push(q);
        return route;
      }
      for(let l=0;l<8;l++){
        const i=p.i+Math.round(cos(l*PI/4)),j=p.j+Math.round(sin(l*PI/4)),key=i*256+j;
        if(seen.has(key))continue;
        seen.add(key);
        const x=start.x+i*.79,z=start.z+j*.79;
        if(pass(x,z))open.push({x,z,i,j,prev:p});
      }
    }
    return [];
  }
  function returnHop(a,dt){
    const {g,shade,home,route,size}=a,p=g.position;
    const target=route.at(-1)??home;
    const dx=target.x-p.x,dz=target.z-p.z,d=hypot(dx,dz);
    const turn=d>.02?Math.atan2(dx,dz):a.heading;
    const diff=turn-g.rotation.y,err=Math.atan2(sin(diff),cos(diff));
    g.rotation.y+=T.MathUtils.clamp(err,-dt*6.8,dt*6.8);
    if(Math.abs(err)>1.04&&!a.timer){
      shade.rotation.y=g.rotation.y;
      return;
    }
    // Retain the length for the whole arc, even on the last short hop.
    // Move only in flight. Grounded toes must not slide towards home.
    if(!a.timer)a.span=Math.min(d,1.47);
    const duration=.38;
    const u=Math.min(1,(a.timer+=dt)/duration);
    const air=T.MathUtils.clamp((u-.17)/.65,0,1);
    const time=u<.17?.12*(u/.17-1):u>.82?1+.12*(u-.82)/.18:air;
    const t=T.MathUtils.smoothstep(air,0,1);
    const reach=Math.min(d,a.span*(t-a.progress));
    a.progress=t;
    if(d>.001){p.x+=dx/d*reach;p.z+=dz/d*reach;}
    const power=Math.min(1,a.span/.38),bounce=4*air*(1-air)*power;
    const y=terrain.groundAt(p.x,p.z)??home.y;
    shade.position.set(p.x,y,p.z);
    shade.rotation.y=g.rotation.y;shade.scale.setScalar(1-bounce*.12);
    p.y=y+size*(.21*bounce+a.jump(time,power));
    g.rotation.x=-.08*sin(tau*air)*bounce;
    if(u<1)return;
    a.timer=a.progress=0;
    if(d-reach>.021)return;
    if(route.length){route.pop();return;}
    if(Math.abs(Math.sin((a.heading-g.rotation.y)*.5))>.035)return;
    p.copy(home);g.rotation.set(0,a.heading,0,'YXZ');g.scale.setScalar(size);
    shade.position.copy(home);shade.rotation.y=a.heading;
    a.mode='idle';g.userData.displaced=false;
  }
  function update(time,dt,stepTime,car,cat,bird){
    elephants?.update(time,dt,car,cat,bird,terrain.arrivalLane);
    for(const a of walkers)if(dt||a.mode!=='idle')walk(a,stepTime,car,cat);
    for(const a of small){
      const {g,shade,path,p,h,size}=a;
      if(a.mode!=='idle'&&terrain.arrivalLane?.near(g.position.x,g.position.z,
        g.userData.clearance+.12+stepTime*(a.v.length()+9)))continue;
      if(a.mode==='return'){returnHop(a,stepTime);continue;}
      if(a.mode==='idle'){
        if(!path){
          if(a.stroll&&dt){
            a.stroll.length=Math.max(0,Math.max(a.front,a.back)-a.width)/size;
            a.stroll.width=a.width/size;
            walk(a.stroll,dt,null,cat);
            shade.position.copy(g.position);
            shade.position.y=terrain.groundAt(g.position.x,g.position.z)??a.home.y;
            shade.rotation.y=g.rotation.y;
          }
          continue;
        }
        const {x,z,r,phase}=path;
        a.clock+=dt;
        const leap=g.name==='goose',cycle=a.clock*1.69+phase;
        const step=Math.min(1,Math.max(0,(cycle%1-.16)/.84));
        const arc=leap?4*step*(1-step):0;
        const gait=T.MathUtils.smoothstep(cos(time*1.03+x),-.45,.25);
        if(!leap)path.a+=dt*.47*gait;
        const angle=path.a+(leap?tau*(Math.floor(cycle)+step)/24:0);
        const px=x+cos(angle)*r,pz=z+sin(angle)*r;
        const y=terrain.groundAt(px,pz);
        if(y===null)continue;
        shade.position.set(px,y,pz);shade.rotation.y=-angle;shade.scale.setScalar(1-.28*arc);
        g.position.set(px,y+arc*size*.71,pz);
        a.home.set(px,y,pz);a.heading=-angle;
        g.rotation.set(leap?-.101*sin(tau*step):0,-angle,0,'YXZ');
        g.scale.y=size*(1-.059*arc);
        if(leap)webbedFeet(g,step);
        if(a.legs.length){
          const span=strideLength(a.legs,0);
          herdFeet(a.legs,g.name,angle*r*tau/(size*span),Math.min(1,4*gait),0,0,span,-span*size/r);
        }
        continue;
      }
      if(a.mode==='tumble'){
        const n=Math.max(1,Math.ceil(stepTime/.012));
        for(let i=0;i<n&&a.mode==='tumble';i++)advance(a,stepTime/n);
      }
      // An impact has no anticipatory crouch. Fold as the animal rolls,
      // then open the feet before the last contact of the righting hop.
      let angle=a.timer*12.65,hop=0;
      let righting=Math.min(.43,a.timer*3.7);
      if(a.mode==='recover'){
        a.timer+=stepTime;
        const u=Math.min(1,a.timer/.47);
        angle=T.MathUtils.lerp(a.spin,tau*Math.ceil((a.spin+.46)/tau),1-(1-Math.min(1,u/.77))**2);
        righting=u<.77?.43+.57*u/.77:1+.12*(u-.77)/.23;
        hop=.81*sin(PI*Math.min(1,u/.77));
        shade.scale.setScalar(1-hop*.23);
        if(u===1){
          a.mode='return';angle=0;a.timer=0;
          a.route=routeHome(a);
        }
      }
      turn.setFromAxisAngle(a.axis,angle);
      if(a.mode==='return')g.rotation.set(0,a.yaw,0,'YXZ');
      else g.quaternion.setFromAxisAngle(up,a.yaw).premultiply(turn);
      const offset=a.jump(righting,a.mode==='return'?0:.81);
      g.position.copy(up).applyQuaternion(turn).multiplyScalar(-h).add(p);
      g.position.y+=hop+size*offset;
    }
  }
  function syncLift(){
    supportTumblers();
    for(const a of obstacles)if(a.anchor)a.g.getWorldPosition(a.anchor);
  }
  function blocksArrival(lane){
    return footprints.some(({g,reach,path})=>
      lane.near(g.position.x,g.position.z,reach+(g.name==='saurian'?5:.22))||
      path&&lane.near(path.x,path.z,path.r+reach));
  }
  return {bind(map){terrain=map;map.wildlife={hit,startle,jumpContact,catContact,blocksArrival,elephantContact:elephants?.contact};syncLift();},update,syncLift};
}