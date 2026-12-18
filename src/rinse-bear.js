import * as T from '../vendor/three.module.min.js';
import {bed,pipeOut,pipeIn,throwAt,cycle,sampleWash} from './washline.js?v=36.2';

const {sin,cos,PI}=Math,{lerp,smoothstep:s,clamp}=T.MathUtils;
const landing=sampleWash(cycle-.08,{},true),land=landing.t-throwAt;
const beat=(t,a,b,c)=>s(t,a,b)*(1-s(t,b,c));
const arc=(u,a,b,out,incoming)=>lerp(a,b,u*u*(3-2*u))+u*(1-u)*((1-u)*out-u*incoming);
const core=.79,ankle=.098;

// Only the walking driver's existing hide and four paw ranges are involved.
// All distances below are pose choices in driver space. The belt, camera and
// queue continue to use the unmodified wash clock and trajectory.
export function bindRinse(mesh,feet,base,normal){
  const hide=mesh.parent,root=hide.parent;
  const {position:p,normal:n}=mesh.geometry.attributes;
  const foot=new T.Vector3(),pivot=foot.clone(),offset=foot.clone(),v=foot.clone(),a=foot.clone();
  const tucked=foot.clone();
  const rotation=new T.Quaternion(),inverse=new T.Quaternion(),angles=new T.Euler();
  // Only refit the deforming skin between the ball of the foot and the
  // socket. Keep the original normal at the shared body seam and the claws.
  const faces=[],indices=mesh.geometry.index.array;
  for(let i=0;i<indices.length;i+=3){
    const x=indices[i],y=indices[i+1],z=indices[i+2];
    if(feet.some(({first,end})=>Math.min(x,y,z)>=first+8&&Math.max(x,y,z)<end+8))faces.push(x,y,z);
  }
  const sums=new Float32Array(n.array.length),edge=new T.Vector3();
  function wristNormals(weight){
    sums.fill(0);
    for(let i=0;i<faces.length;i+=3){
      a.fromBufferAttribute(p,faces[i]);
      v.fromBufferAttribute(p,faces[i+1]).sub(a);
      edge.fromBufferAttribute(p,faces[i+2]).sub(a);
      v.cross(edge).normalize();
      for(let k=i;k<i+3;k++){
        const j=3*faces[k];
        sums[j]+=v.x;sums[j+1]+=v.y;sums[j+2]+=v.z;
      }
    }
    for(const {first,end} of feet)for(let i=first+16;i<end;i++){
      v.fromArray(sums,i*3).normalize();
      if(weight<1)v.lerp(a.fromArray(normal,i*3),1-weight).normalize();
      n.setXYZ(i,v.x,v.y,v.z);
    }
  }
  // Rings 0–3 and the claws form a single solid paw. Measure the carpus,
  // forearm (or hock) and socket on the undeformed walking model once.
  const limbs=feet.map(leg=>{
    const center=row=>{
      const c=new T.Vector3();
      for(let i=0;i<8;i++)c.add(a.fromArray(base,(leg.first+8*row+i)*3));
      return c.multiplyScalar(1/8);
    };
    return {...leg,rest: center(3),joint:center(4),proximal:center(5),socket:center(9)};
  });
  const wrist=foot.clone(),elbow=foot.clone(),upper=foot.clone();
  const arm=foot.clone(),d=foot.clone(),cuff=foot.clone(),rotateArm=new T.Quaternion();
  function limb({first,end,claws,last,fore,rest,joint,proximal,socket},bend,relax){
    const x=pivot.x;
    wrist.copy(rest).sub(pivot).applyQuaternion(rotation).add(pivot).add(offset);
    arm.subVectors(proximal,rest);
    const dx=wrist.x-rest.x,dy=wrist.y-rest.y,dz=wrist.z-rest.z;
    // Solve the elbow backwards and the rear leg forwards on their
    // respective rest-length spheres. Only the joints change direction.
    const side=clamp(-.42*dx,-.088,.088);
    if(fore){
      const lift=clamp(arm.y-.25*dy+.07*dz-.20*bend,.090,.193);
      elbow.set(side,lift,-Math.sqrt(Math.max(.0001,arm.lengthSq()-side*side-lift*lift)));
    }else{
      const forward=clamp(arm.z+.36*dy-.34*dz+.58*bend,-.028,.12);
      elbow.set(side,Math.sqrt(Math.max(.0005,arm.lengthSq()-side*side-forward*forward)),forward);
    }
    elbow.setLength(arm.length());
    rotateArm.setFromUnitVectors(arm.normalize(),d.copy(elbow).normalize());
    elbow.add(wrist).sub(proximal);
    d.subVectors(joint,rest);
    cuff.copy(d).applyQuaternion(rotateArm).sub(d);
    cuff.addScaledVector(d.set(dx,dy,dz).sub(elbow),.44);
    // Preserve the mean joint position while leaving room on the short
    // inside edge of the oblique upper rings when the limb folds.
    let y5=0;
    for(let j=0;j<8;j++){
      const bottom=(first+24+j)*3,mid=(first+40+j)*3,top=(end+j)*3;
      const h=base[bottom+1],w=(base[top+1]-base[mid+1])/(base[top+1]-h);
      y5+=w*(a.fromArray(base,bottom).sub(pivot).applyQuaternion(rotation).add(pivot).add(offset).y-h)/8;
    }
    const adjust=elbow.y-y5;
    for(let i=first;i<last;i++){
      if(i>=end&&i<claws)continue;
      const j=i*3,row=(i-first)>>3;
      v.fromArray(base,j);
      if(row<=3||i>=claws){
        v.sub(pivot).applyQuaternion(rotation).add(pivot).add(offset);
      }else{
        const k=(i-first)&7,b=(first+24+k)*3;
        const top=(end+k)*3,mid=(first+40+k)*3;
        a.fromBufferAttribute(p,first+24+k);
        upper.fromArray(base,top);
        d.fromArray(base,b);
        const span=upper.y-d.y;
        const w=clamp((upper.y-v.y)/span,0,1);
        const f=row===4?.44:1;
        const u=row<=5?1:row===6?.55:row===7?.18:.03;
        const gap=upper.y-a.y;
        v.y=upper.y-w*gap;
        const space=adjust+(fore?0:.72*Math.max(0,dy)*(upper.y-socket.y));
        if(row===4)v.y=base[j+1]+lerp(a.y-d.y,(upper.y-base[mid+1])/span*(a.y-d.y)+space,.44);
        else v.y+=space*u;
        v.x+=elbow.x*f*u+(a.x-d.x)*(1-f);
        v.z+=elbow.z*f*u+(a.z-d.z)*(1-f);
        if(!fore&&row>=6){
          const inside=clamp((.573-upper.y)/.105,0,1);
          const tuck=inside*s(dy,.005,.118);
          const fraction=clamp((base[j+1]-base[mid+1])/(upper.y-base[mid+1]),0,1);
          d.fromBufferAttribute(p,first+40+k).lerp(upper,fraction);
          v.lerp(d,tuck*.81);
        }
        if(row===4){
          v.add(cuff);
          const flex=clamp(Math.abs(rotation.x)*3,0,1);
          v.x+=.055*flex*(base[j]-x);
          v.z+=.14*flex*(base[j+2]-joint.z);
        }
        // Match the idle stride's vertical skin falloff over the final turn.
        // The entire paw (including ring 3) remains rigid on its tile.
        if(!fore&&relax){
          v.lerp(d.fromArray(base,j).addScaledVector(offset,w),relax);
        }
      }
      p.setXYZ(i,v.x,v.y,v.z);
      if(i<first+16||i>=claws){
        v.fromArray(normal,j).applyQuaternion(rotation);
        n.setXYZ(i,v.x,v.y,v.z);
      }
    }
  }
  // Plant every row of the pad and all claws as one rigid object. The lowest
  // feature switches from the sole to the claw tips when the heel turns up.
  function paw(leg,rise,travel,curl,bend,twist,flight,jump,relax){
    const {first,claws,last,z}=leg;
    const x=base[(first+2)*3];
    pivot.set(x,ankle,z);
    const c=cos(curl),sn=sin(curl);
    let bottom=Infinity;
    for(let i=first;i<last;i++){
      if(i===first+24)i=claws;
      bottom=Math.min(bottom,(base[i*3+1]-ankle)*c-(base[i*3+2]-z)*sn);
    }
    // Roll over the front of the pad without dragging the planted toe.
    const u=z+travel+.217*(1-c)+ankle*sn;
    foot.set(x*cos(twist)+u*sin(twist),rise-bottom,u*cos(twist)-x*sin(twist));
    offset.copy(foot).sub(hide.position).applyQuaternion(inverse).sub(pivot);
    if(flight){
      // In flight solve relative to the moving shoulder/hip. A foot target
      // fixed to the path would fold through the belly at the crown.
      v.copy(tucked).add(pivot).applyQuaternion(hide.quaternion).add(hide.position);
      v.y=Math.max(v.y,rise-bottom-jump);
      v.sub(hide.position).applyQuaternion(inverse).sub(pivot);
      offset.lerp(v,flight);
    }
    rotation.setFromEuler(angles.set(curl,twist,0,'YXZ')).premultiply(inverse);
    limb(leg,bend,relax);
  }
  return function rinse(actor,chin,shadow){
    const {t}=actor;
    if(t>=9.30&&t<pipeIn){
      // The air ram is support, not a jump. Let the unraised stride hold
      // the pads on the moving deck while shoulder and wrist take the load.
      const angle=-PI/2-root.rotation.y;
      root.rotation.y+=Math.atan2(sin(angle),cos(angle))*s(t,9.30,9.42);
      hide.position.y-=.064*beat(t,9.40,9.55,9.9)+.029*beat(t,9.96,10.07,10.29);
      chin.rotation.x+=.079*beat(t,9.44,9.61,9.95);
      shadow.position.y=.043/root.scale.y;shadow.material.opacity=.29;
      return false;
    }
    if(t<pipeOut)return false;
    // Finish the damped turn in the pose layer before movement is handed
    // back. Motorist already resumes with this exact heading.
    const heading=PI/2-root.rotation.y;
    root.rotation.y+=Math.atan2(sin(heading),cos(heading))*s(t,22.53,22.76);
    if(s(t,cycle-.04,22.76)===1)return false;
    const q=t-throwAt,after=q-land,scale=root.scale.y;
    const air=clamp(q/land,0,1);
    // Root yaw comes from motorist, including its smoothing. Keep the
    // original wind on the shoulders, with level paws and footprint.
    root.rotation.x=root.rotation.z=0;
    const wind=1-s(q,-.68,-.31);
    const load=s(q,-.53,-.13),drive=s(q,-.155,.024);
    const force=load*(1-drive),absorb=beat(after,-.012,.085,.217);
    const hips=beat(after,.026,.17,.38),recovery=beat(after,.21,.33,.51);
    const settle=s(after,.22,.51),floor=after>=0?(.014-actor.y)/scale:0;
    const turn=after>0?clamp(Math.atan2(sin(PI-root.rotation.y),cos(PI-root.rotation.y)),0,PI/2):0;
    const steps=sin(turn*2);
    const rock=.029*steps*sin(12*turn);
    let high,forward,drop=0;
    // Blend the speed of the scripted parabola at release and catch.
    // Wind up against the rollers, then carry the chest past the first plant.
    if(q<-.13){
      high=-.118*load;forward=-.028*load;
    }else if(q<0){
      const u=1+q/.13;
      high=arc(u,-.118,.161,0,.88);forward=arc(u,-.028,.122,0,.397);
    }else if(after<0){
      high=lerp(.161,.145,air)-.33*4*air*(1-air)-.032*s(air,.8,1);
      // Start descending a little earlier. Keep the apex, the scheduled
      // plant and the forward drift while reducing speed into the wrists.
      const fall=clamp((air-.4785)/.5215,0,1);
      drop=1.09*fall*fall*(1-fall);
      high-=drop;
      forward=lerp(.122,-.132,air);
    }else{
      const u=Math.min(1,after/.115);
      high=arc(u,.139,-.081,-.615,0)*(1-s(after,.115,.26))-.056*hips+.022*recovery;
      forward=arc(u,-.132,-.073,.24,0)*(1-s(after,.16,.59));
    }
    const pitch=actor.pitch*wind+.048*force-.223*drive*(1-s(q,.07,.61))+
      .198*s(q,.56,1.04)*(1-s(after,.012,.16))-.042*hips+.026*recovery;
    const roll=actor.roll*wind-.036*beat(q,-.28,-.12,.12)+.038*absorb+rock;
    const breath=hide.position.y*(wind+settle);
    hide.rotation.set(pitch,0,roll);
    hide.position.set(0,core,0).applyQuaternion(hide.quaternion).negate();
    hide.position.y+=core+high+floor-.014*s(t,22.56,22.76)/scale+breath+.009*steps*cos(24*turn);
    hide.position.z+=forward;
    inverse.copy(hide.quaternion).invert();
    const attention=s(q,-.63,-.24)*(1-settle);
    chin.rotation.x=lerp(chin.rotation.x,.121*force-.59*pitch+.122*beat(after,0,.115,.27),attention);
    chin.rotation.y=chin.rotation.y*(1-attention)-.129*steps;
    chin.rotation.z=lerp(chin.rotation.z,-roll*.47,attention);
    // Keep the original shadow on the belt or on the tile below the flight.
    const onBelt=actor.x>=12.32;
    const width=clamp((actor.x-12.32)/scale,0,.97);
    if(onBelt)shadow.scale.y=width;
    shadow.position.y=(.043+(onBelt?bed:0)-actor.y)/scale;
    shadow.material.opacity=.29*(onBelt?s(width,0,.3):s(q,.067,.21))/(1+actor.jump);
    const relax=s(t,22.57,22.76);
    for(const leg of limbs){
      const near=leg.s>0,fore=leg.fore;
      const lead=fore?near:!near;
      const start=fore?(lead?-.247:-.212):(lead?-.025:0);
      const touch=fore?(lead?0:.038):(lead?.116:.155);
      const plant=fore?(lead?-.127:-.154):(lead?-.012:-.048);
      const prep=fore?-.73:-.55;
      const step=lead?beat(q,prep,prep+.093,prep+.19):0;
      const grip=lead?(fore?-.035:.045)*s(q,prep,prep+.19):0;
      const pressure=fore?absorb:hips;
      // Set the forepads on bare deck inside the yellow strip. Transfer to
      // the thin inlay as the bear steps around, then blend to free walking.
      const support=fore?-landing.y/scale:floor;
      let flight=0,rise=0,travel=grip,curl=0,twist=0;
      let bend=force*.055+pressure*.058;
      if(q<=start){
        rise=.063*step;curl=.17*step;
        if(!fore)curl+=.16*s(q,start-.095,start);
        bend+=.026*step;
      }else if(after<touch){
        const lift=s(q,start,fore?.008:.167);
        const sweep=s(q,fore?.036:.002,fore?.264:.14);
        const fold=s(q,fore?.30:.19,fore?.617:.68);
        const open=s(q,fore?.644:.81,fore?1.045:1.146);
        const lower=s(after,touch-(fore?.094:.113),touch);
        flight=lift*(1-lower);
        twist=turn*lower;
        if(fore){
          const reach=lead?.13:.085;
          tucked.set(0,.049-.097*sweep+.073*fold-.034*open,
            -.031+reach*sweep-.154*fold+.163*open);
          travel=lerp(grip,plant+Math.min(.31,(actor.x-landing.x)/scale),open);
          rise=.032*beat(q,start,-.068,.063)+support*lower;
          if(!lead)rise+=.065*beat(after,-.13,-.014,touch);
          curl=(.215*lift+.228*sweep+.145*fold-.432*open)*(1-lower);
          bend+=.034*flight*(1-open);
        }else{
          // Bring the rear pads under the hips as they pass the outer rail.
          tucked.set(0,.033+.056*fold+.031*open,
            (lead?-.212:-.271)+.256*fold+.009*open+.125*beat(q/land,.63,.923,1.085));
          rise=.019*beat(q,start,.042,.124)+floor*lower;
          travel=lerp(grip,plant,lower);
          curl=(.16+.391*sweep-.18*fold-.194*open)*(1-lower);
          bend+=.021*flight*fold;
        }
      }else{
        // Replant on the way round, in world headings. Do not spin four
        // flat paws on the spot. Stagger the pairs using actual turned angle.
        const period=PI/6,phase=fore?(near?.89:.42):(near?.18:.66);
        let heading=0;
        for(let k=0;k<3;k++){
          const middle=(k+phase)*.485;
          const u=s(turn,Math.max(.052,middle-.099),middle+.099);
          const swing=sin(u*PI);
          rise+=.079*swing;curl+=.142*swing;bend+=.032*swing;
          heading+=period*u;
        }
        twist=turn-heading;
        travel=plant*(1-s(heading,fore?period:0,fore?2*period:period));
        // Only the far hind steps onto a raised check at the very end.
        rise+=fore?support:lerp(floor,-actor.y/scale,near?s(heading,2*period,3*period):0);
      }
      // The opening palms are partly in ground space before contact.
      // Take them down with the shoulders until the first plant.
      paw(leg,rise-drop,travel,curl,bend,twist,flight,actor.jump/scale,relax);
    }
    wristNormals(s(t,pipeOut,pipeOut+.26)*(1-s(t,22.55,22.76)));
    p.needsUpdate=n.needsUpdate=true;
    return true;
  };
}
