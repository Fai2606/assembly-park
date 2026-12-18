import {prop} from './prop.js';

import * as T from '../vendor/three.module.min.js';
import {Figure} from './menagerie.js?v=54';
import {slideSteps as belt,slideX} from './access.js?v=54';
import {lawn} from './land.js?v=43.6';
import {garland} from './nightlights.js?v=54';

const ivory=0xfff6de,navy=0x173961,blue=0x175bab,brass=0xf2ba61,teal=0x199c94,
  crimson=0xc93351,steel=0x9bbdce,ink=0x263b55;
const sides=[-1,1];

export function terminalWindows(g,f,extension){
  // Exterior relief leaves the department store and slide mouths clear.
  const light=new Figure(g);
  for(const s of sides)for(const flank of [false,true]){
    const plane=flank?16*s:s<0?-7:3;
    function piece(builder,color,u,y,d,w,h,t){
      const face=plane+s*d;
      if(flank)builder.box(color,face,y,u,t,h,w);
      else builder.box(color,u,y,face,w,h,t);
    }
    const trim=(...args)=>piece(f,...args);
    const wide=flank?10:32,middle=flank?-2:0;
    const span=(y,h,d,c)=>{
      if(flank||s<0||y< -3.25)trim(c,middle,y,d,wide,h,d*1.65);
      else for(const edge of sides){
        trim(c,edge*6.01,y,d,6.56,h,d*1.65);
        trim(c,edge*14.32,y,d,3.27,h,d*1.65);
      }
    };
    for(const y of [.36,4.55,9.08,13.58,17.26]){
      span(y-extension,.16,.072,0xd3647d);
      span(y+.107-extension,.052,.088,0xffb7b6);
    }
    const count=flank?2:7;
    for(let j=0;j<=count;j++){
      const u=middle+(j/count-.5)*(wide-.62);
      const opening=Math.abs(u)<2.6||Math.abs(Math.abs(u)-10.9)<1.55;
      const top=!flank&&s>0&&opening?-3.16:9.53;
      trim(0xde7484,u,(top-extension)/2,.014,.054,top+extension,.021);
    }
    const bays=flank?[-4.4,.4]:s<0?[-13.2,-8.8,-4.4,0,4.4,8.8,13.2]:[-14.03,-10.8,-7.28,7.28,10.8,14.03];
    for(const [floor,h] of [2.42,6.86,11.38,15.54].entries())for(const [j,x] of bays.entries()){
      const front=!flank&&s>0;
      if(front&&(floor===3&&x===10.8||floor>=1&&x===-10.8))continue;
      const y=h-extension,w=front?2.5:3.03,b=floor===3?2.45:2.81;
      const lit=(floor*3+j*2+(flank?1:0))%5<2;
      trim(0xc85672,x,y-.025,.062,w+.22,b+.18,.083);
      trim(ivory,x,y,.129,w,b,.115);
      trim(navy,x,y,.202,w-.19,b-.19,.064);
      const glass=lit?light:f;
      piece(glass,0x5083aa,x,y,.244,w-.345,b-.34,.025);
      piece(glass,0x82bbd5,x,y+b*.121,.263,w-.345,b*.638,.013);
      trim(0xe9f5f1,x,y+b*.216,.288,w-.19,.066,.05);
      for(const side of sides)trim(ivory,x+side*w*.221,y,.283,.069,b-.18,.068);
      trim(0xffe7ca,x,y-b/2,.25,w+.29,.126,.46);
      trim(0xc55268,x,y+b/2+.06,.217,w+.19,.126,.338);
      trim(ivory,x,y+b/2+.115,.253,w+.23,.074,.41);
    }
  }
  const windows=light.finish().children.at(-1);
  windows.userData.pavement=true;
  windows.material=windows.material.clone();
  windows.material.emissive.set(0xffe4a2);
  windows.material.emissiveIntensity=0;
}

// Fixed skirt, moving steps and player share a single height profile.
export function escalators(g,animations){
  const foot=slideX-belt.x,z=d=>foot-d,y=d=>belt.heightAt(d)-lawn;
  const bulbs=[],deck=y(belt.end);
  const path=[-.84,-.42,0,.2,.4,.6,.8,13.2,13.4,13.6,13.8,14,14.42,14.84];
  // The park merges static triangles once. Supply an owner per physical
  // rail before that merge so the final batch preserves all three spans.
  const frame=new Figure(prop(g,'Escalator frame'));
  const rails=[-1,0,1].map(s=>new Figure(prop(g,'Escalator rail '+s)));
  let f=frame;
  const panel=(c,x,w,h,t,a,b)=>{
    const end=d=>[[x-w/2,y(d)+h,z(d)],[x+w/2,y(d)+h,z(d)],
      [x+w/2,y(d)+h-t,z(d)],[x-w/2,y(d)+h-t,z(d)]];
    f.join(c,end(a),end(b));
  };
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i];
    panel(blue,0,5.18,-.255,.52,a,b);
  }
  // Open truss leaves room for a cat to cross underneath.
  for(const s of sides){
    for(const d of [7.7,11.38,15]){
      const x=s*2.2;
      f.rod(blue,[x,0,z(d)],[x,y(d)-.54,z(d)],.187,.172,12);
      f.rod(navy,[x,0,z(d)],[x,.33,z(d)],.318,.3,12);
      f.rod(brass,[x,.27,z(d)],[x,.36,z(d)],.297,.297,12);
      f.rod(blue,[x,Math.max(.36,y(d)-1.88),z(d)],[x,y(d-1.16)-.57,z(d-1.16)],.117);
    }
    f.box(blue,2.49*s,deck-.23,3.6,.16,.51,1.22);
    f.rod(blue,[2.49*s,deck,4.08],[2.49*s,deck+.9,4.08],.09);
    f.rod(navy,[2.49*s,deck+.91,4.2],[2.49*s,deck+.91,3],.089);
  }
  f.box(blue,0,deck-.537,3.62,5.15,.92,1.24);
  f.box(steel,0,deck-.034,3.62,4.96,.091,1.24);
  f.box(steel,0,.009,z(-1.16),5.13,.043,.66);
  for(const d of [-.86,14.86]){
    f.box(brass,0,y(d)+.035,z(d),4.98,.037,.097);
    for(let j=-24;j<=24;j++)f.box(ink,j*.101,y(d)+.029,z(d+(d<0?-.119:.122)),.043,.021,.164);
  }
  for(const x of [-2.5,0,2.5]){
    f=rails[1+Math.sign(x)];
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i];
      panel(navy,x,.274,.156,.674,a,b);
      panel(brass,x,.29,.105,.056,a,b);
      panel(steel,x,.114,.87,.714,a,b);
      panel(ivory,x,.143,.8,.087,a,b);
    }
    for(const d of [-.84,14.84]){
      f.block(navy,x,y(d)-.16,z(d),.275,.646,.124);
      f.block(steel,x,y(d)+.5,z(d),.125,.72,.092);
    }
  }
  // Direction discs and independent handrails on both sides of the divider.
  for(const sign of sides){
    const c=sign>0?teal:crimson;
    for(const edge of sides){
      const x=-sign*1.25+edge*1.102;
      f=rails[1+Math.round(x/2.5)];
      let prev;
      for(const end of sides){
        const d=end<0?-.84:14.84;
        prev=null;
        for(let j=0;j<=12;j++){
          const angle=j*Math.PI/12;
          const a=[x,y(d)+.544+.412*Math.cos(angle),z(d)-end*.412*Math.sin(angle)];
          if(prev)f.rod(c,prev,a,.074,.074,10);
          prev=a;
        }
        const face=z(d)-end*.517;
        f.rod(navy,[x,y(d)+.566,z(d)],[x,y(d)+.566,face],.148,.148,18);
        f.rod(sign*end<0?teal:crimson,[x,y(d)+.566,face],[x,y(d)+.566,face-end*.035],.129,.129,18);
        const bar=(a,b,h,k)=>f.rod(ivory,[x+a,y(d)+.566+h,face-end*.046],[x+b,y(d)+.566+k,face-end*.046],.021);
        if(sign*end>0)bar(-.087,.087,0,0);
        else{
          bar(0,0,-.083,.083);
          for(const e of sides)bar(.073*e,0,.017,.083);
        }
      }
      prev=null;
      for(const d of path){
        const a=[x,y(d)+.956,z(d)];
        if(prev)f.rod(c,prev,a,.074,.074,10);
        prev=a;
      }
      for(let j=1;j<14;j+=2){
        f.rod(navy,[x,y(j)+.095,z(j)],[x,y(j)+.851,z(j)],.042);
        bulbs.push([x,y(j)+.28,z(j)]);
      }
    }
  }
  for(const part of [frame,...rails])part.finish().children.at(-1).userData.stairDeck=true;
  garland(g,bulbs,0xffdfae,.68);
  movingBelts(g,animations,z,y);
}

function movingBelts(g,animations,z,y){
  const root=new T.Group(),sample=new T.Object3D();
  root.userData.interior=true;root.name='Escalator belts';g.add(root);
  function repeat(name,build,capacity){
    const holder=new T.Group(),f=new Figure(holder);
    build(f);
    const model=f.finish().children[0];
    const mesh=new T.InstancedMesh(model.geometry,model.material,capacity);
    mesh.name=name;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.userData.airborne=mesh.userData.stairDeck=true;
    mesh.boundingSphere=new T.Sphere(new T.Vector3(0,7,12),12);
    root.add(mesh);
    return mesh;
  }
  // A continuous ribbon for each lane. Instanced treads were individually
  // fading at paw level. A single stairDeck uses the existing foot-contact
  // test, and two quads per step replace hundreds of grooved box faces.
  const half=belt.run/2,slots=Math.ceil(16.1/belt.run)+2;
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=128;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#263b55';ctx.fillRect(0,0,512,128);
  ctx.fillStyle='#819aae';ctx.fillRect(0,0,512,64);
  ctx.fillStyle='#526c86';
  for(let i=0;i<18;i++)ctx.fillRect(7+i*28,2,9,53);
  ctx.fillStyle='#f2ba61';ctx.fillRect(0,54,512,10);
  // Carry the yellow nosing onto the vertical face. From below, even a
  // perfectly lit top surface is hidden behind the next step.
  ctx.fillRect(0,87,512,11);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const material=new T.MeshLambertMaterial({map,side:T.DoubleSide});
  const lanes=sides.map(dir=>{
    const body=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(slots*24),3);
    body.setAttribute('position',pos.setUsage(T.DynamicDrawUsage));
    const uv=[],index=[],normals=[];
    for(let j=0;j<slots;j++){
      for(const top of [true,false]){
        const k=uv.length/2;
        index.push(k,k+2,k+1,k,k+3,k+2);
        uv.push(0,top?.99:.27,1,top?.99:.27,1,top?.506:.04,0,top?.506:.04);
        for(let i=0;i<4;i++)normals.push(0,top?1:0,top?0:1);
      }
    }
    body.setIndex(index);
    body.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    body.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
    body.boundingSphere=new T.Sphere(new T.Vector3(0,7,12),12);
    const mesh=new T.Mesh(body,material);
    mesh.userData.stairDeck=mesh.userData.airborne=true;
    mesh.name='Interlocking steps';mesh.position.x=-dir*1.25;
    root.add(mesh);
    return ()=>{
      for(let j=0;j<slots;j++){
        const d=(j-4)*belt.run+dir*belt.phase;
        const near=z(T.MathUtils.clamp(d-half,-.86,14.86));
        const far=z(T.MathUtils.clamp(d+half,-.86,14.86));
        // The lower landing sits on the lawn. Give the rendered belt a small
        // clearance there, without changing the shared walking profile.
        const h=Math.max(.012,y(d)),lo=Math.max(.012,y(d-belt.run)),k=j*8;
        pos.setXYZ(k,-1.115,h,far);pos.setXYZ(k+1,1.115,h,far);
        pos.setXYZ(k+2,1.115,h,near);pos.setXYZ(k+3,-1.115,h,near);
        pos.setXYZ(k+4,-1.115,h,near);pos.setXYZ(k+5,1.115,h,near);
        pos.setXYZ(k+6,1.115,lo,near);pos.setXYZ(k+7,-1.115,lo,near);
      }
      pos.needsUpdate=true;
    };
  });
  const cuffs=repeat('Handrail seams',f=>{
    f.rod(ivory,[0,0,-.097],[0,0,.097],.087,.087,10);
    f.rod(brass,[0,0,-.031],[0,0,.031],.098,.098,10);
  },48);
  let shift=0;
  function update(dt){
    shift=(shift+dt*belt.speed)%(belt.run*6);
    belt.phase=shift%belt.run;
    let m=0;
    for(const move of lanes)move();
    for(const dir of sides){
      for(let j=-1;j<11;j++){
        const d=j*belt.run*6+dir*shift;
        if(d<-.84||d>14.84)continue;
        sample.rotation.x=Math.atan2(y(d+.08)-y(d-.08),.16);
        for(const edge of sides){
          sample.position.set(-dir*1.25+edge*1.102,y(d)+.956,z(d));
          sample.updateMatrix();cuffs.setMatrixAt(m++,sample.matrix);
        }
      }
    }
    cuffs.count=m;
    cuffs.instanceMatrix.needsUpdate=true;
  }
  update(0);
  animations.push((time,dt,v,distance,passenger,p,guest,mode,step=dt)=>{if(root.visible)update(step);});
}
