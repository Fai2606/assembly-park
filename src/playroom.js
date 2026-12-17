import * as T from '../vendor/three.module.min.js';
import { Figure } from './menagerie.js?v=54';
import { slideSteps,slideX } from './access.js?v=54';
import { lawn } from './land.js?v=43.6';
import {department} from './dispatch.js?v=56';
import {levels,levelAt,expressSlide} from './silver-slide.js?v=56';
import {article} from './wardrobe.js?v=56';
import {panel} from './scenics.js?v=54';

const {sin,cos,abs,PI}=Math;
const {clamp,lerp,smoothstep}=T.MathUtils;
const white=0xfff9ea,blue=0x1463bd,navy=0x163c6b,rose=0xe66a86,
  pink=0xf78fa1,red=0xd62c43,gold=0xffda41,aqua=0x23b9ae;

// Local +Z faces the escalators. The handrails, openings, cat and chase
// camera all use the same centreline, including both curved run-outs.
const deck=levels[2];
export const slideExtension=deck-lawn-6;
function chute(closed,x){
  // The separate blue tube keeps the original long, straight lead.
  const radius=closed?1.33:1,top=deck-lawn+radius;
  const bend=Math.sign(x)*3.2,hub=x-bend,depth=9.56;
  const points=[[x,top,1.8],[x,top,3.69],[x,top-.32,5.73],[x,top-.98,7.89]];
  for(let i=0;i<=40;i++){
    const a=i*PI/10;
    points.push([hub+bend*cos(a),lerp(top-1.48,radius+1.62,i/40),depth+abs(bend)*sin(a)]);
  }
  points.push([x,radius+1.12,11.27],[x,radius+.4,13.54],[x,radius+.105,15.35],[x,radius+.08,16.61]);
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  curve.arcLengthDivisions=512;
  return {curve,closed,radius,length:curve.getLength(),lane:37+x,hub,depth};
}
export const chutes=[expressSlide(),chute(true,10.8)];
export function inRoom(p){
  return p.y>=levels[0]-.3&&p.y<deck+3.27&&p.x>slideX-3.1&&p.x<slideX+7&&abs(p.z-37)<16;
}
export function nearSteps(p){
  return p.x>=slideSteps.x-5&&p.x<=slideX-3.1&&
    abs(p.y-slideSteps.heightAt(p.x-slideSteps.x))<.6&&abs(p.z-37)<(p.x<slideSteps.x?4:2.56);
}
export function slideFloor(x,z,y){
  return x>=slideX-3.1&&x<slideX+7&&abs(z-37)<16&&y>levels[0]-.66&&y<deck+3.25?levels[levelAt(y)]:null;
}
export function slidePick(camera,x,y,p){
  const ray=new T.Raycaster();
  ray.setFromCamera({x,y},camera);
  if(inRoom(p)){
    const pick=chutes[0].terminal?.pick(ray,p);
    if(pick)return pick;
  }
  const {origin,direction}=ray.ray;
  if(abs(direction.x)<.001)return null;
  const d=(slideX-3.12-origin.x)/direction.x;
  if(d<0||d>36)return null;
  const hit=ray.ray.at(d,new T.Vector3());
  const floor=levels[levelAt(p.y)];
  if(hit.y<floor-.42||hit.y>floor+3.7)return null;
  if(nearSteps(p)&&abs(hit.z-37)<3)return 'entry';
  if(inRoom(p))return chutes.find(s=>(!s.closed||floor===deck)&&abs(hit.z-s.lane)<1.55);
}

// Travel a little beyond both ends so takeoff and landing are continuous.
function along(s,d,h){
  const t=clamp(d/s.length,0,1);
  const a=s.curve.getPointAt(t),v=s.curve.getTangentAt(t);
  const right=new T.Vector3(v.z,0,-v.x).normalize();
  const up=s.closed?v.clone().cross(right):new T.Vector3(0,1,0);
  a.addScaledVector(v,d-t*s.length).addScaledVector(up,h-s.radius);
  if(d>s.length)a.y=lerp(a.y,h,smoothstep(d-s.length,0,2.35));
  return new T.Vector3(slideX-a.z,lawn+a.y,37+a.x);
}
// Catch a cat dropping into the open run-out or jumping through the
// mouth of the tube. The outside of the roof and the sides stay solid.
export function slideExit(p){
  if(p.x<slideX-17.1||p.x>slideX-12||p.y>lawn+2)return null;
  for(const s of chutes){
    const depth=p.x-(slideX-s.curve.points.at(-1).z);
    if(depth<-.39||depth>4.45||abs(p.z-(s.out??s.lane))>s.radius-.29)continue;
    const bottom=along(s,s.length-Math.max(0,depth),0);
    const h=p.y-bottom.y;
    if(h>=-.17&&h<(s.closed?1.32:.89))return s;
  }
  return null;
}

// Use just the last few metres. Keep the camera on the visitor's side
// so the turn back out of the mouth never flips the view through the shell.
export function slideBack(s,root,camera){
  const entry=root.position.clone(),start=camera.position.clone(),heading=root.rotation.y;
  const depth=Math.max(.42,entry.x-(slideX-s.curve.points.at(-1).z));
  const duration=.64+depth*.104;
  const angle=-PI/2-heading,turn=Math.atan2(sin(angle),cos(angle));
  let time=0;
  return (dt,model)=>{
    time+=dt;
    const align=smoothstep(time,0,.23),t=smoothstep(time,.09,duration);
    const d=s.length+lerp(-depth,2.35,t);
    root.position.lerpVectors(entry,along(s,d,.025),align);
    root.rotation.y=heading+turn*align;
    const tuck=align*(1-smoothstep(t,.68,1));
    model.body.rotation.x=tuck*.08;
    model.body.position.y=lerp(model.height,.47,tuck);
    model.head.rotation.x=-.14*tuck;
    model.tail.rotation.x=-.69*tuck;
    for(const {hip} of model.legs)hip.rotation.x=-.84*tuck;
    camera.position.copy(start).sub(entry).add(root.position);
    return time>=duration;
  };
}

export function slideRide(s,root,camera){
  const entry=root.position.clone(),start=camera.position.clone();
  const view=camera.getWorldDirection(new T.Vector3());
  const heading=root.rotation.y;
  const from=s.starts?.[levelAt(entry.y)]??0;
  let distance=-1.65;
  return (dt,model)=>{
    distance+=dt*(4.3+6.5*smoothstep(distance,1,8));
    const d=Math.min(s.length+2.35,from+distance),blend=smoothstep(distance,-1.65,.18);
    const at=along(s,d,.025),dir=along(s,d+.12,.025).sub(at).normalize();
    if(!s.closed&&distance<1.18){
      const centre=along(s,from,.025);
      const t=smoothstep(distance,-1.65,.68);
      root.position.lerpVectors(entry,centre,t).lerp(at,smoothstep(distance,0,1.18));
    }else root.position.lerpVectors(entry,at,blend);
    const yaw=Math.atan2(dir.x,dir.z),diff=yaw-heading;
    root.rotation.y=heading+Math.atan2(sin(diff),cos(diff))*blend;
    model.body.rotation.x=-Math.asin(dir.y)*blend;
    model.body.position.y=lerp(model.height,.47,blend);
    model.head.rotation.x=-.14*blend;
    model.tail.rotation.x=-.69;
    for(const {hip} of model.legs)hip.rotation.x=-.84;
    const out=smoothstep(d,s.length-.54,s.length+2.35);
    // Keep the lens inside the tube on each bend and ease back on exit.
    const follow=lerp(2.74,2.34,smoothstep(d,4,8)*(1-smoothstep(d,s.length-8,s.length-4)));
    const eye=along(s,d-follow-1.46*out,1.59+.5*out);
    const aim=along(s,d+1.43,1.04);
    // Keep the rider in shot even on the steepest bend of the silver chute.
    const subject=at.clone();subject.y+=.68;
    aim.lerp(subject,.52*(1-out));
    if(s.closed){
      camera.position.lerpVectors(start,eye,blend);
      const forward=aim.sub(eye).normalize();
      camera.lookAt(view.clone().lerp(forward,blend).add(camera.position));
    }else{
      // Follow the track into the first corner rather than cutting through
      // the portal when the rider turns sideways on the shared spiral.
      const t=smoothstep(distance,-1.65,2.73);
      const dock=along(s,from,1.62);dock.x+=3.65;
      camera.position.lerpVectors(start,dock,blend).lerp(eye,t);
      const target=root.position.clone();target.y+=.64;
      camera.lookAt(target.lerp(aim,t*.56));
    }
    return d>=s.length+2.35;
  };
}

export function playroom(g,f,animations){
  const base=-2.8;
  f.box(pink,0,(base-slideExtension)/2,-2,32,base+slideExtension,10);
  f.box(pink,0,9.42,-2,32,.36,10);
  const detail=new Figure(g);
  for(const [k,level] of levels.entries()){
    const y=level-lawn-slideExtension,high=k===2?3.24:4.12;
    // Floor slabs stop around the lift. The elevator has a moving floor.
    const slab=(x,z,w,d)=>detail.box(0xf1e7df,x,y-.138,z,w,.276,d);
    slab(0,-.34,31.4,6.04);
    slab(-4.43,-5.04,22.54,3.36);
    slab(13.48,-5.04,4.44,3.36);
    const wall=(x,z,w,d)=>f.box(pink,x,y+high/2,z,w,high+.009,d);
    wall(0,-6.86,31.4,.28);
    for(const s of [-1,1])wall(15.85*s,-2,.30,10);
    let start=-15.7;
    const holes=[[-10.8,1.42],[0,2.42]];
    if(k===2)holes.push([10.8,1.42]);
    for(const [x,w] of holes){
      wall((start+x-w)/2,2.85,x-w-start,.30);start=x+w;
      const h=x===0?3.06:2.81;
      f.box(pink,x,y+(h+high)/2,2.85,w*2,high-h,.30);
      if(x!==0){
        for(const s of [-1,1]){
          detail.box(navy,x+s*1.415,y+1.4,3.02,.119,2.8,.17);
          detail.box(white,x+s*1.399,y+1.4,3.124,.055,2.79,.07);
        }
        detail.box(navy,x,y+2.84,3.075,2.95,.13,.17);
      }
    }
    wall((start+15.7)/2,2.85,15.7-start,.30);
    if(k!==0){
      // The two upper displays face the park through real glass.
      const win=new T.Mesh(new T.PlaneGeometry(4.84,3.04),
        new T.MeshBasicMaterial({color:0x90bfd6,transparent:true,opacity:.18,depthWrite:false,side:T.DoubleSide}));
      win.forceSinglePass=true;win.position.set(0,y+1.54,2.99);g.add(win);
      for(const s of [-1,1])detail.box(white,s*.91,y+1.54,3.065,.058,3.06,.13);
      detail.box(navy,0,y+.07,3.069,4.98,.13,.194);
      // Permanent window samples make the department legible from the
      // street without loading all three fitting rooms. Leave an open
      // strip of glass above the display for the view from inside.
      detail.block(k===1?0x364476:0x782d3a,0,y+.313,2.761,4.702,.566,.419,.137);
      detail.box(0xeebd8c,0,y+.589,2.72,4.766,.036,.48);
      for(let j=-1;j<=1;j++){
        const a=1.517*j;
        const h=y+.641+(k===1?.378:0);
        detail.rod(white,[a,y+.608,2.694],[a,y+.648,2.694],.237,.228,18);
        if(k===1){
          detail.rod(gold,[a,y+.648,2.694],[a,h,2.694],.034,.05);
          detail.rod(navy,[a,h-.114,2.694],[a,h,2.694],.116,.099,16);
        }
        const sample=article(g,k,[1,4,7][j+1]);
        sample.position.set(a,h,2.674);
        sample.scale.setScalar(k===1?1.56:2.19);
        sample.rotation.y=k===1?j*.16:-.86;
      }
    }
    const name=['SCARVES','HATS','BOOTS'][k];
    panel(g,0,y+3.31,3.43,4.89,.51,0,(ctx,W,H)=>{
      ctx.fillStyle='#143c53';ctx.fillRect(0,0,W,H);
      ctx.font='bold '+H*.58+'px Georgia';ctx.fillStyle='#fff7df';
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('0'+(k+1)+'    /    '+name,W/2,H*.53);
    },512);
  }
  detail.finish().children.at(-1).userData.pavement=true;
  const shop=department(g,chutes,animations);
  for(const s of chutes)s.terminal=shop;
  const glass=new T.MeshBasicMaterial({color:0x83c8ef,opacity:.21,transparent:true,depthWrite:false,side:T.DoubleSide});
  glass.forceSinglePass=true;
  const doors=[];
  for(const s of [-1,1]){
    const leaf=new T.Group();g.add(leaf);
    leaf.position.y=base+1.556;
    const m=new Figure(leaf);
    leaf.add(new T.Mesh(new T.PlaneGeometry(2.24,2.93),glass));
    for(const edge of [-1,1]){
      m.box(navy,1.16*edge,0,0,.125,3.04,.13);
      m.box(navy,0,1.464*edge,0,2.43,.115,.13);
      m.rod(0xe6b075,[-s*.93,-.45,edge*.108],[-s*.93,.33,edge*.108],.051);
    }
    m.box(navy,0,-.3,0,2.18,.048,.092);
    m.finish().children.at(-1).userData.airborne=true;
    leaf.userData.movingDoor=true;leaf.position.z=3.364;doors.push(leaf);
  }
  animations.push((time,dt,v,distance,passenger,cat,guest=cat)=>{
    const d=guest&&abs(guest.y-levels[0])<1.9?Math.hypot(guest.x-(slideX-3),guest.z-37):Infinity;
    doors.forEach((leaf,i)=>leaf.position.x=(i?1:-1)*(1.23+2.37*(1-smoothstep(d,3,7))));
  });
}

const ballGeometry=new T.SphereGeometry(1,12,8),ballFinish=new T.MeshLambertMaterial();
export const poolColors=[blue,rose,white,aqua,gold,0x87d8f3,red];
export function poolBalls(count,radius=1){
  // Moving lines leave with their room. Give those batches local geometry
  // so unloading one cannot dispose the permanent pool's shared unit sphere.
  const geometry=radius===1?ballGeometry:new T.SphereGeometry(radius,12,8);
  const batch=new T.InstancedMesh(geometry,ballFinish,count);
  batch.userData.airborne=true;
  batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
  return batch;
}
export function ballPool(g,width,depth,y,z0=0){
  const bumper=new Figure(g);
  for(let j=0;j<48;j++){
    const at=k=>{
      const a=k*PI/24;
      const round=v=>Math.sign(v)*Math.sqrt(abs(v));
      return [width*round(sin(a)),y+.115,z0+depth*round(cos(a))];
    };
    bumper.rod([blue,aqua,white,rose,gold,white][j%6],at(j),at(j+1),.169,.169,9);
  }
  bumper.finish().children.at(-1).userData.pavement=true;
  // Balls keep their positions between visits. A local contact grid lets
  // a nudge travel through the pile without checking every possible pair.
  const balls=[];
  for(let j=0;j<Math.floor((depth-.38)*2/.525);j++)for(let i=0;i<Math.floor((width-.4)*2/.568);i++){
    const x=i*.568-width+.69+j%2*.28,z=z0-depth+.69+j*.525;
    if((x/(width-.35))**4+((z-z0)/(depth-.37))**4>1)continue;
    balls.push({x:x+.048*sin(i*2.7+j),z:z+.056*cos(i*7-j*2.2),
      vx:0,vz:0,size:.263+.029*cos(i*2+j*3.82)});
  }
  const batch=poolBalls(balls.length);
  batch.name='Ball pool';batch.userData.airborne=batch.userData.interior=true;
  const dummy=new T.Object3D(),tint=new T.Color();
  balls.forEach((b,i)=>{
    batch.setColorAt(i,tint.setHex(poolColors[Math.floor(371.4+338.3*sin(i*12.12))%poolColors.length]));
  });
  g.add(batch);
  batch.frustumCulled=false;
  const cells=new Int16Array(32*24),next=new Int16Array(balls.length);
  const neighbours=[-33,-32,-31,-1,0,1,31,32,33];
  function nudge(a,x,z,step){
    const dx=a.x-x,dz=a.z-z,d=Math.hypot(dx,dz);
    if(d>=.54+a.size)return;
    const impulse=Math.min(5,42*(.54+a.size-d))*Math.min(1,step*28)/Math.max(.01,d);
    a.vx+=dx*impulse;a.vz+=dz*impulse;
  }
  function simulate(step,x,z,inside,players){
    cells.fill(-1);
    const drag=Math.exp(-4.3*step);
    for(let i=0;i<balls.length;i++){
      const a=balls[i];
      if(inside)nudge(a,x,z,step);
      if(players)for(const p of players)if(p.y<.53)nudge(a,p.x,p.z,step);
      a.vx*=drag;a.vz*=drag;
      a.x+=a.vx*step;a.z+=a.vz*step;
      const cell=16+Math.floor(a.x/.64)+32*(12+Math.floor((a.z-z0)/.64));
      for(const offset of neighbours)for(let j=cells[cell+offset];j>=0;j=next[j]){
        const b=balls[j],u=a.x-b.x,v=a.z-b.z,r=a.size+b.size;
        if(u*u+v*v>=r*r)continue;
        const sep=Math.max(.0001,Math.hypot(u,v)),nx=u/sep,nz=v/sep;
        const push=.5*(r-sep);
        a.x+=nx*push;a.z+=nz*push;b.x-=nx*push;b.z-=nz*push;
        const hit=Math.min(0,(a.vx-b.vx)*nx+(a.vz-b.vz)*nz)*.69;
        a.vx-=nx*hit;a.vz-=nz*hit;b.vx+=nx*hit;b.vz+=nz*hit;
      }
      next[i]=cells[cell];cells[cell]=i;
    }
    // The bumper is a rounded rectangle with a fourth-power profile.
    let moving=false;
    for(const b of balls){
      const rx=width-.17-b.size,rz=depth-.17-b.size;
      const u=b.x/rx,v=(b.z-z0)/rz,d=u**4+v**4;
      if(d>1){
        const a=u**3/rx,c=v**3/rz;
        const n=Math.hypot(a,c),nx=a/n,nz=c/n;
        const hit=1.46*Math.max(0,b.vx*nx+b.vz*nz);
        b.vx-=nx*hit;b.vz-=nz*hit;
        const k=d**(-.25);
        b.x*=k;b.z=(b.z-z0)*k+z0;
      }
      if(b.vx*b.vx+b.vz*b.vz<.0009)b.vx=b.vz=0;
      else moving=true;
    }
    return moving;
  }
  let active=true,previousX,previousZ;
  return (dt,x,z,inside,players)=>{
    if(!players&&!active&&(!inside||x===previousX&&z===previousZ))return;
    previousX=x;previousZ=z;
    const steps=Math.max(1,Math.ceil(dt*90));
    for(let j=0;j<steps;j++)active=simulate(dt/steps,x,z,inside,players);
    balls.forEach((b,i)=>{
      dummy.position.set(b.x,y+.01+b.size,b.z);
      dummy.scale.setScalar(b.size);dummy.updateMatrix();batch.setMatrixAt(i,dummy.matrix);
    });
    batch.instanceMatrix.needsUpdate=true;
  };
}
