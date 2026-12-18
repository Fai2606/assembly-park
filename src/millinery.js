// No. 38 · Special delivery. Coordinates in metres on the private upper floor.
import * as T from '../vendor/three.module.min.js';
import {Figure,group,oval,sign,hose,drum} from './scenics.js?v=54';
import {coin,ribbon,floorShade} from './midway.js?v=32.10';
import {mobile} from './mobile.js?v=43.6';
import {localMaterial} from './rooms.js?v=38';
import {pedal} from './orbital.js?v=54';
import {performer} from './performers.js?v=54';
import {colours,cone,firstHat} from './paper-hat.js';

const {sin,cos,PI,abs,hypot}=Math,{lerp,smoothstep:ease,clamp}=T.MathUtils;
const ink=0x152d4e,green=0x168e89,cream=0xfff5d9,gold=0xffbe35,
  steel=0x42648f,pale=0xbcd2e7,[red,blue]=colours;
const bx=5.26,bz=-1.68,dx=4.74,dz=8.42,mx=9.56,mz=8.75,slant=.195;
const w=3.38,h=2.59,cy=1.40;
const side=[-1,1];
function shopfront(root){
  // Split the wall around a real, recessed pair of pocket doors.
  const frame=group(root,dx,0,dz,PI),f=new Figure(frame),doors=[];
  frame.name='No. 38 · Dispatch';
  const x0=0,z0=0;
  f.block(ink,0,1.65,-1.41,4.96,3.36,.14);
  for(const s of side){
    f.box(steel,s*1.14,1.56,-.75,.09,3.12,1.32);
    f.box(pale,s*1.077,1.56,-.75,.04,3.12,1.32);
    f.block(green,s*1.82,1.62,.128,1.39,3.24,.35,.12);
    f.block(ink,s*1.74,1.64,.317,1.09,2.99,.08,.09);
    f.block(blue,s*1.74,1.65,.366,.958,2.83,.044,.12);
    for(let j=-2;j<=2;j++){
      const a=1.6+j*.499;
      f.tri(cream,[s*1.74,a+.22,.398],[s*1.91,a,.398],[s*1.74,a-.22,.398]);
      f.tri(red,[s*1.74,a+.22,.398],[s*1.57,a,.398],[s*1.74,a-.22,.398]);
    }
    f.rod(cream,[s*1.12,.08,.348],[s*1.12,3.22,.348],.071);
    for(const y of [.07,2.98]){
      f.rod(gold,[s*1.12,y,.348],[s*1.12,y+.16,.348],.108);
    }
    const leaf=group(frame),g=new Figure(leaf);
    g.block(ink,0,1.529,0,1.158,3.014,.10,.04);
    g.block(red,0,1.54,.046,1.09,2.89,.051,.05);
    g.block(0xa21739,0,.769,.082,.88,1.124,.03,.086);
    g.block(red,0,.771,.104,.796,1.005,.023,.071);
    for(const [c,v,r] of [[ink,.08,.39],[gold,.132,.341],[pale,.152,.294],[steel,.173,.263]])
      g.rod(c,[0,2.263,v-.028],[0,2.263,v],r,r,24);
    g.rod(cream,[-.122,2.161,.181],[.012,2.379,.181],.014);
    g.rod(cream,[-.047,2.161,.181],[.058,2.327,.181],.009);
    g.rod(gold,[-s*.375,1.355,.165],[-s*.375,1.784,.165],.031);
    for(const y of [1.355,1.784])g.rod(ink,[-s*.375,y,.071],[-s*.375,y,.176],.052);
    g.finish();doors.push(leaf);
  }
  f.box(steel,0,3.074,-.661,2.22,.1,1.42);
  f.block(ink,0,3.627,.13,5.04,1.27,.69,.21);
  f.block(green,0,3.641,.489,4.84,1.14,.11,.19);
  sign(frame,'D I S P A T C H',0,3.68,.553,3.795,.698);
  for(let i=-9;i<=9;i++)oval(f,cream,i*.235,3.148,.546,.046,.046,.047,7,4);
  for(const s of side)f.block(ink,1.844*s,.072,.41,1.481,.105,.065,.047);
  f.finish();
  const glassFrame=group(root,mx,0,mz,PI+slant);
  const rim=new Figure(glassFrame);
  rim.block(green,x0,1.713,z0-.152,4.35,3.57,.27,.23);
  rim.block(ink,x0,cy,z0-.058,w+.36,h+.215,.095,.073);
  for(const s of side){
    const x=x0+s*(w/2+.19);
    rim.rod(red,[x,.102,z0+.074],[x,3.227,z0+.074],.124);
    for(let j=0;j<7;j++){
      const y=.33+j*.423;
      rim.rod(cream,[x,y,z0+.074],[x,y+.136,z0+.074],.126);
      oval(f,cream,x,y+.06,z0+.211,.055,.055,.055,7,4);
    }
    rim.rod(gold,[x,.091,z0+.074],[x,.229,z0+.074],.157);
    rim.box(gold,x0+s*(w/2+.029),cy,z0+.034,.049,h+.09,.061);
    rim.box(gold,x0,cy+s*(h/2+.018),z0+.033,w+.067,.043,.062);
  }
  rim.block(ink,x0,3.115,z0+.05,4.37,.69,.324,.135);
  sign(glassFrame,'T H E   F I T T I N G   R O O M',x0,3.111,z0+.216,3.59,.493);
  for(let j=0;j<12;j++){
    const point=(i,r)=>[x0+1.68*r*cos(PI*i/12),3.45+.833*r*sin(PI*i/12),z0+.021];
    rim.tri(j%2?cream:colours[Math.floor(j/4)],point(j,1),point(j+1,1),point(0,0));
    rim.rod(gold,point(j,1),point(j+1,1),.035);
  }
  oval(f,gold,x0,3.52,z0+.172,.182);
  rim.finish();
  const base=new Figure(root);
  for(const [r,width,col] of [[1.61,.089,[ink]],[1.416,.19,[cream,green]],[1.365,.043,[gold]]])
    ribbon(base,col,mx,.013,7.127,r,width,40);
  ribbon(base,[green,cream],bx,.016,bz,1.154,.185,32);
  ribbon(base,[ink],bx,.017,bz,1.34,.06,32);
  // Enamel return pipe from the packing room to the call bell.
  hose(base,[red,red,cream],.107,[[dx,4.16,dz-.12],[dx,5.38,dz-.12],[dx-.48,5.96,dz-.12],
    [2.33,5.96,dz-.12],[.3,5.46,dz-.12],[0,5.164,7.44],[0,5.164,5.05]],28);
  for(let j=0;j<3;j++){
    const x=dx+(j-1)*.31;
    drum(base,ink,x,4.22,dz-.128,.117,.108);
    oval(base,colours[j],x,4.372,dz-.128,.103);
  }
  base.finish();
  floorShade(root,.021,[[dx,8.31,2.69,.57,.39],[mx,9.02,2.33,.385,.46]]);
  return open=>doors.forEach((p,k)=>p.position.x=side[k]*(.579+1.091*open));
}

// Off-axis reflection, with the pane itself as the near clipping rectangle.
// Draw only this private floor, the player and lights. No street or nested view.
function mirror(hall){
  const eye=new T.PerspectiveCamera(),stage=new T.Scene(),v=new T.Vector3(),inverse=new T.Matrix4();
  const target=new T.WebGLRenderTarget(mobile?384:704,mobile?294:540,{colorSpace:T.SRGBColorSpace});
  // Keep the workshop soft, but never fog the visitor, their clothes or shadow.
  // Both draws share the same depth buffer and off-axis lens.
  const subject=new T.Scene();
  subject.matrixWorldAutoUpdate=false;
  stage.fog=new T.Fog(0xaad2dc,1,5);stage.background=stage.fog.color;
  const silver=localMaterial(new T.MeshBasicMaterial({map:target.texture,fog:false}));
  silver.addEventListener('dispose',()=>target.dispose());
  const pane=new T.Mesh(new T.PlaneGeometry(w,h),silver);
  pane.name='Millinery glass';pane.rotation.y=PI+slant;pane.position.set(mx,cy,mz);hall.add(pane);
  const uv=pane.geometry.attributes.uv;
  for(let i=0;i<4;i++)uv.setX(i,1-uv.getX(i));
  const offset=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),slant);
  stage.matrixWorldAutoUpdate=false;
  let actor=null;
  function compose(camera){
    pane.updateWorldMatrix(true,false);
    const {x,y,z:d}=v.copy(camera.position).applyMatrix4(inverse.copy(pane.matrixWorld).invert());
    if(d<.01)return null;
    eye.position.set(x,y,-d).applyMatrix4(pane.matrixWorld);
    eye.quaternion.setFromRotationMatrix(hall.matrixWorld).multiply(offset);
    eye.near=d;eye.far=d+32;
    eye.projectionMatrix.makePerspective(x-w/2,x+w/2,h/2-y,-h/2-y,d,eye.far);
    eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
    eye.layers.mask=camera.layers.mask;
    eye.updateMatrixWorld();
    return eye;
  }
  pane.onBeforeRender=(renderer,scene,camera)=>{
    if(scene===stage||scene===subject||scene.overrideMaterial||!compose(camera))return;
    const previous=renderer.getRenderTarget(),auto=renderer.autoClear,shadow=renderer.shadowMap.autoUpdate;
    stage.fog.near=eye.near-4.3;stage.fog.far=eye.near+23.9;
    for(const light of scene.children)if(light.isLight){
      stage.children.push(light);subject.children.push(light);
    }
    stage.children.push(hall.parent);
    pane.visible=false;
    try{
      renderer.shadowMap.autoUpdate=false;renderer.autoClear=true;
      renderer.setRenderTarget(target);renderer.render(stage,eye);
      if(actor?.visible){
        subject.children.push(actor);
        renderer.autoClear=false;
        renderer.render(subject,eye);
      }
    }finally{
      renderer.setRenderTarget(previous);renderer.autoClear=auto;renderer.shadowMap.autoUpdate=shadow;
      stage.children.length=subject.children.length=0;pane.visible=true;
    }
  };
  return {compose,reflect(player){actor=player;}};
}

// Keep the existing crane, including the two pivots used on the pom line.
// The legs of this stationary performer are baked into one mesh. Deform
// only its own shanks/toes with independent planted and passing phases.
function courier(hall){
  const actor=group(hall),{body,head,neck}=performer(actor,'crane',1);
  actor.name='Head milliner';
  const feet=body.children.find(c=>c.isMesh).geometry.attributes.position;
  const points=[[],[]];
  for(let i=0;i<feet.count;i++){
    const x=feet.getX(i),y=feet.getY(i),z=feet.getZ(i);
    if(y<.70&&abs(x)<.202&&z<.076&&z>-.394)
      points[x<0?0:1].push({i,y,z,k:1-ease(y,.044,.706),heel:Math.max(0,1-abs(y-.443)/.33)});
  }
  feet.setUsage(T.DynamicDrawUsage);
  floorShade(actor,.022,[[0,-.11,.295,.479,.435]]);
  const parcel=group(actor),gifts=[];
  for(const c of colours){
    const cap=group(parcel),f=new Figure(cap);
    cone(f,c,.021,.127,true);f.finish();cap.scale.set(1.88,1.76,1.875).multiplyScalar(.76);
    cap.position.set(0,-(.021+.127*2.66)*cap.scale.y,.127*.32*cap.scale.z);
    gifts.push(cap);
  }
  const tip=new T.Vector3();
  actor.visible=false;
  return {parcel,actor,
    pose(t,k,changed){
      actor.visible=t>.88&&t<8.30;
      if(!actor.visible)return;
      const out=ease(t,1.41,3.87),back=ease(t,6.11,7.92);
      const walk=out+back,phase=walk*8,weight=Math.min(1,6*(out-back),12*Math.abs(walk-1));
      const present=ease(t,3.24,4.03)-ease(t,5.33,5.85);
      const turn=ease(t,5.63,6.39);
      const bob=.021*weight*(1-cos(2*PI*phase));
      body.position.set(.022*weight*sin(PI*phase),bob,0);
      for(let j=0;j<2;j++){
        const q=(phase+j)%2,lift=q>1?sin(PI*(q-1))*weight:0;
        const reach=.405*weight*(q<=1?.5-q:ease(q,1,2)-.5);
        for(const {i,y,z,k,heel} of points[j]){
          feet.setY(i,y+(.128*lift-bob)*k);
          feet.setZ(i,z+reach*k-.096*heel*lift);
        }
      }
      feet.needsUpdate=true;
      actor.position.set(dx,0,9.213-3.33*(out-back));
      actor.rotation.y=PI+.324*present-PI*turn;
      const dip=ease(t,3.61,3.94)-ease(t,3.94,4.17);
      const high=ease(t,3.96,4.26)-.46*ease(t,4.32,4.58)+.39*ease(t,4.62,4.82)-.93*ease(t,5.01,5.54);
      neck.rotation.set(.125+.055*weight*sin(2*PI*phase)+.11*dip-.195*high,.109*present,0,'YXZ');
      head.rotation.set(.109+.17*dip-.458*high,.169*present,-.096*present,'YXZ');
      parcel.visible=!changed;
      for(let i=0;i<3;i++)gifts[i].visible=k===i;
      // Place the top knot just below the tip, irrespective of neck angle.
      tip.set(0,-.025,.675);
      actor.worldToLocal(head.localToWorld(tip));
      parcel.position.copy(tip);parcel.position.y-=.024;
      parcel.rotation.set(-.074*high,0,.096*sin(2*PI*phase)*weight+.097*high);
    }
  };
}

const turn=(a,b,t)=>a+Math.atan2(sin(b-a),cos(b-a))*t;
const angles=new T.Euler(0,0,0,'YXZ');
function view(c){
  return {pos:c.position.clone(),angle:angles.setFromQuaternion(c.quaternion).clone(),fov:c.fov};
}
function blend(c,from,k){
  const u=ease(k,0,1);
  c.position.lerp(from.pos,1-u);
  const a=from.angle,b=angles.setFromQuaternion(c.quaternion);
  c.quaternion.setFromEuler(b.set(lerp(a.x,b.x,u),turn(a.y,b.y,u),0));
  c.fov=lerp(from.fov,c.fov,u);
  c.updateProjectionMatrix();
}
function frustum(c){
  c.updateMatrixWorld();
  return new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse));
}
function empty(camera,glass,cat,arrive,parcel){
  // Test the whole live hierarchy (clothes and floor shadow included).
  // Also protect the space the tallest new hat and tail will occupy.
  const eye=glass.compose(camera);
  if(!eye)return false;
  cat.root.parent.updateWorldMatrix(true,true);
  const box=new T.Box3().setFromObject(cat.root,true);
  for(const item of cat.root.parent.children)
    if(item.isMesh&&item.visible)box.union(new T.Box3().setFromObject(item,true));
  const entry=new T.Sphere(arrive,1.17);
  const carried=new T.Sphere(parcel.getWorldPosition(new T.Vector3()),.64);
  return [frustum(camera),frustum(eye)].every(f=>!f.intersectsBox(box)&&!f.intersectsSphere(entry)&&!f.intersectsSphere(carried));
}

export function counter(hall){
  const open=shopfront(hall),glass=mirror(hall),bird=courier(hall);
  const local=new T.Vector3(),aim=new T.Vector3();
  const to=(v,x,y,z)=>hall.localToWorld(v.set(x,y,z));
  const key=pedal(hall,bx,.023,bz,1.003,red,'Gravity',()=>{});
  open(0);
  let job=null;
  function cancel(){
    job=null;open(0);bird.actor.visible=false;key.reset();
  }
  return {
    reflect:glass.reflect,cancel,
    blocked(x,z){return z>7.22&&x>2.05&&x<7.67||z>7.791+.195*(x-mx)&&x>=7.67&&x<12.07||
      Math.abs(x)>10.19&&z<5.74;},
    wall(x,y,z){return y<4.62&&(x>2.05&&x<7.51&&z>7.56||x>=7.51&&x<11.78&&z>8.31+.195*(x-mx)||
      Math.abs(x)>10.52&&z<5.61);},
    approach(p){
      const {x,z}=hall.worldToLocal(local.copy(p));
      if(x>-.4&&x<7.69&&z<.51&&z>-6.42&&(x>1.52||z<-.055)){
        to(local,bx,0,bz);return [local.x,local.z];
      }
    },
    support(x,z,exact){return key.support(x,z,0,exact);},
    weigh(dt,p,grounded,yaw,cat,clothes,camera){
      const {x,z}=hall.worldToLocal(local.copy(p));
      if(!camera||job||!key.step(dt,x,z,grounded))return false;
      const prev=clothes.slots[1]?.id;
      job={t:0,cat,clothes,prev,k:prev>=firstHat?(prev-firstHat+1)%3:0,
        x,z,yaw,origin:view(camera),angle:hall.getWorldQuaternion(new T.Quaternion())};
      return true;
    },
    get busy(){return !!job;},
    get handingBack(){return !!job?.returning;},
    get repositioned(){return !!job?.moved;},
    handBack(camera){
      if(job.returning<1)blend(camera,job.final,job.returning);
      else cancel();
    },
    step(dt,p,camera,cat){
      const j=job,t=j.t+=dt;
      const forward=aim.set(0,0,1).applyQuaternion(j.angle);
      const facing=Math.atan2(forward.x,-forward.z);
      if(j.cat!==cat){cancel();return j.yaw;}
      j.moved=false;
      const {x,z}=hall.worldToLocal(local.copy(p));
      key.step(dt,x,z,true);
      open(ease(t,1.01,1.82)-ease(t,7.66,8.27));
      bird.pose(t,j.k,j.changed);
      const phone=1-ease(camera.aspect,.55,1.03);
      const mirrorFov=360/PI*Math.atan(Math.min(.685/camera.aspect,lerp(.365,.56,phone)));
      const frame=(x,y,z,a,b,d,fov)=>{
        to(camera.position,x,y,z);camera.up.set(0,1,0);
        camera.lookAt(to(aim,a,b,d));camera.fov=fov;camera.updateProjectionMatrix();
      };
      // Once the push has passed the player, let it walk up the aisle
      // behind the lens, leaving both the key and the reflected field.
      if(t>3.18&&!j.changed){
        const u=ease(t,3.18,5.96);
        to(p,lerp(j.x,4.15,u),0,lerp(j.z,3.24,u));
        p.y+=key.support(lerp(j.x,4.15,u),lerp(j.z,3.24,u),0,false);
      }
      if(t<5.07){
        const push=ease(t,1.92,4.11);
        const shift=lerp(.633,.267,phone);
        frame(lerp(j.x+shift,6.49,push),lerp(1.156,1.657,push),lerp(j.z-1.068,3.459,push),
          lerp(dx,4.48,push),lerp(1.58,1.878,push),lerp(dz,5.51,push),
          lerp(54+16*phone,39+19*phone,push));
        if(t<1.03){
          const u=clamp((t-.097)/.933,0,1);
          blend(camera,j.origin,u);
          // Pass above a trailing hat when arriving from the far side.
          camera.position.y+=.78*sin(PI*u)**2;
        }
        j.close=view(camera);
        return turn(j.yaw,facing,ease(t,.101,.646));
      }
      const at=t-6.25;
      const base=camera.fov;
      frame(7.58+.57*phone,1.06,4.57,mx+.08,.784+.245*phone,mz,mirrorFov);
      if(at<0){blend(camera,j.close,(t-5.07)/1.18);return facing;}
      const entry=to(aim,5.36,.66,6.485);
      if(!j.changed){
        if(empty(camera,glass,cat,entry,bird.parcel)){
          j.clear=(j.clear??0)+dt;
          if(j.clear>=.135&&j.clothes.slots[1]?.id===j.prev){
            j.clothes.wear(cat,1,firstHat+j.k);
            j.changed=j.moved=true;j.when=t;
            bird.parcel.visible=false;
          }
        }else j.clear=0;
        if(!j.changed){
          if(at>.6){j.final=view(camera);j.returning=ease(at,.6,1.25);camera.fov=base;camera.updateProjectionMatrix();}
          return facing;
        }
      }
      const u=clamp((t-j.when-.09)/1.834,0,1);
      const walk=(u<.2?u*u/.4:u>.8?.8-(1-u)**2/.4:u-.1)/.8;
      const pose=t-j.when-1.924;
      to(p,lerp(5.36,mx,walk),0,6.485+.558*ease(walk,.12,.91)+.247*ease(walk,.81,1));
      const yaw=facing-PI/2+.148*ease(walk,0,.19)+(1.423+slant)*ease(walk,.694,1);
      if(pose>2.04){
        j.final??=view(camera);j.returning=ease(pose,2.04,2.856);
        camera.fov=base;camera.updateProjectionMatrix();
      }
      return yaw-slant*ease(pose,1.58,2.39)+.598*(ease(pose,.14,.683)-ease(pose,1.29,1.856));
    }
  };
}
