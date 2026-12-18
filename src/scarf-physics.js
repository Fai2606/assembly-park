import * as T from '../vendor/three.module.min.js';
const {min,max,sin,cos,abs,exp,atan2}=Math;
const {clamp,lerp,smoothstep:smooth}=T.MathUtils;
// A cross section is one dynamic mass with a compliant
// transverse fold. The visual edges are reprojected separately. Coordinate
// axes follow the deforming torso so a seated cat needs no special pose.
export function scarfMotion(index,n,width,geo){
 const checked=index>=9,p=geo.attributes.position,half=index<6?.058:.074;
 const sides=[-1,1].map((side,j)=>{
   const length=index<3?(j?.698:.593):index<6?(j?.511:.732):.566;
   const nodes=Array.from({length:n+1},()=>({x:0,y:0,z:0,vx:0,vy:0}));
   return {side,j,length,nodes,anchor:new T.Vector3()};
 });
 let loaded=false,clock=0,turn=0,wind=0;
 const eye=new T.Vector3(),previous=new T.Vector3(),speed=new T.Vector3(),prevSpeed=new T.Vector3(),dv=new T.Vector3();
 const inverse=new T.Quaternion(),gravity=new T.Vector3(),fwd=new T.Vector3(),lastDir=new T.Vector3();
 const mat=new T.Matrix4(),toCoat=new T.Matrix4(),world=new T.Matrix4(),point=new T.Vector3();
 let coords,count,end;
 // Conservative upper surface from the actual animated coat sections.
 // Roll down the flanks with the measured width of each station.
 function height(x,z){
   let a=0,b=end;
   while(b-a>count){
     const m=a+Math.floor((b-a)/count*.5)*count;
     if(coords.getZ(m)<z)a=m;else b=m;
   }
   const w=clamp((z-coords.getZ(a))/max(.0001,coords.getZ(b)-coords.getZ(a)),0,1);
   const top=lerp(coords.getY(a),coords.getY(b),w);
   const quarter=Math.floor(count/4);
   const radius=max(.06,lerp(coords.getX(a+quarter),coords.getX(b+quarter),w));
   const fall=lerp(coords.getY(a)-coords.getY(a+quarter),coords.getY(b)-coords.getY(b+quarter),w);
   const off=min(.96,abs(x)/radius);
   return top-min(.105,max(0,fall)*.455*off*off)-min(.13,max(0,coords.getZ(0)-z)*.58);
 }
 // A moving chain of overlapping spheres follows the tail. Derive it
 // once from the successive bands of triangles, before applying joint pose.
 const rings=[],tailFrame=new T.Matrix4(),skull=new T.Vector3();
 let clearance,shoulder;
 // A reaching front leg can briefly rise above the spine during a push
 // off the floor. Measure only during the low pose, in coat coordinates.
 function shoulderTop(cat){
   if(!cat.prone)return -Infinity;
   let top=-Infinity;
   for(const leg of cat.legs){
     if(leg.front<0)continue;
     const mesh=leg.hip.children[0],p=mesh.geometry.attributes.position;
     leg.hip.updateMatrix();mesh.updateMatrix();
     tailFrame.multiplyMatrices(toCoat,leg.hip.matrix).multiply(mesh.matrix);
     for(let i=0;i<p.count;i++){
       point.fromBufferAttribute(p,i).applyMatrix4(tailFrame);
       if(point.z<skull.z-.09)top=max(top,point.y);
     }
   }
   return top+.023;
 }
 function tailPose(cat,torso){
   const fur=cat.tail.children.find(o=>o.isMesh);
   if(!rings.length){
     const g=fur.geometry,ix=g.index?.array,attr=g.attributes.position;
     const block=14*6;
     for(let k=0;k+block<=(ix?.length??attr.count);k+=block){
       const bind=new T.Vector3();
       for(let b=k;b<k+block;b++)bind.add(point.fromBufferAttribute(attr,ix?ix[b]:b));
       bind.multiplyScalar(1/block);
       let r=0;
       for(let b=k;b<k+block;b++)r=max(r,point.fromBufferAttribute(attr,ix?ix[b]:b).distanceTo(bind));
       // A scarf can be fitted mid-bend. Unpose the two rounded end bands.
       const frames=cat.tailMotion?.frames;
       if(frames&&rings.length>=frames.length-1){
         const tip=frames.at(-1);
         bind.sub(tip.point).applyQuaternion(tip.turn.clone().invert()).add(tip.rest);
       }
       rings.push({bind,v:new T.Vector3(),radius:r});
     }
   }
   // The seated rig reparents the tail to its moving sacrum.
   fur.updateWorldMatrix(true,false);
   tailFrame.copy(torso.matrixWorld).invert().multiply(fur.matrixWorld);
   const frames=cat.tailMotion?.frames;
   for(let i=0;i<rings.length;i++){
     const a=rings[i];
     if(frames){
       const last=frames.length-1;
       if(i<last)a.v.copy(frames[i].point).lerp(frames[i+1].point,.5);
       else a.v.subVectors(a.bind,frames[last].rest).applyQuaternion(frames[last].turn).add(frames[last].point);
     }else a.v.copy(a.bind);
     a.v.applyMatrix4(tailFrame);
     a.r=a.radius*cat.tail.scale.x+.027;
   }
 }
 function project(q,a,t,side){
   const spread=half+.004+.012*t;
   // A turned neck can carry both ends to one side. Measure from
   // the signed anchor instead of mirroring the inner end at the seam.
   const start=side*a.x;
   q.x=side*clamp(side*q.x,lerp(start,spread,smooth(t,0,.37)),abs(start)+.18*t+.028);
   const reach=index>=3&&index<6?half*smooth(t,.71,1):0;
   q.y=max(q.y,height(q.x,q.z)+.029,shoulder-.24*smooth(t,.22,.62));
   // Keep the width of a row clear as the chin and shoulders fold.
   if(t>.14)q.z=min(q.z,skull.z-.17);
   if(q.z>skull.z-clearance){
     const dx=max(0,abs(q.x-skull.x)-half);
     const dy=max(0,abs(q.y-skull.y)-.03);
     const inner=clearance*clearance-dx*dx-dy*dy;
     if(inner>0)q.z=min(q.z,skull.z-Math.sqrt(inner));
   }
   if(t>.35)for(const {v,r} of rings){
     let z=q.z-v.z;
     z-=clamp(z,-reach,reach);
     if(abs(z)>r)continue;
     let y=q.y-v.y;
     y-=clamp(y,-.029,.029);
     if(abs(y)>r)continue;
     let x=q.x-v.x;
     x-=clamp(x,-half,half);
     const d=x*x+y*y+z*z;
     if(d>=r*r)continue;
     const amt=r/Math.sqrt(max(.000001,d))-1;
     q.x+=x*amt;q.y+=y*amt;q.z+=z*amt;
   }
   q.y=max(q.y,height(q.x,q.z)+.029,shoulder-.24*smooth(t,.22,.62));
 }
 // The two ends share an airflow but not a phase. A soft arch leaves
 // the knot, then a travelling fold increases towards the free edge.
 // Each row has inertia transverse to the warp. Reconstruct its remaining
 // depth from the fixed stitch length, as on the Christmas scarf.
 function advance({nodes:q,anchor:a,side:s,length:L,j},h,reset){
   const ds=L/n,drop=abs(gravity.z);
   q[0].x=a.x;q[0].y=a.y;q[0].z=a.z;
   for(let i=1;i<=n;i++){
     const v=q[i],r=q[i-1],u=i/n,u2=u*u;
     const phase=clock-6.45*u+j*1.39;
     const sway=(turn*.038+.045*wind*sin(.78*phase)+.045*gravity.x)*u2;
     const x=a.x+s*(.043*u+.026*smooth(u,0,.49))+sway;
     const back=height(x,a.z-L*u)+.031;
     const fold=.058*(1-smooth(u,0,.45))+.032*sin(Math.PI*u);
     const lift=wind*(.085*sin(Math.PI*u)+u2*(.179+.098*sin(phase)+.032*sin(phase*1.63)));
     const y=lerp(a.y,back+fold,smooth(u,0,.43))+lift-.04*drop*u;
     if(reset){
       v.x=x;v.y=y;v.vx=v.vy=0;
     }
     const bx=v.x,by=v.y;
     const k=32-14*u;
     v.vx+=h*(k*k*(x-v.x)-1.44*k*v.vx-dv.x*u);
     v.vy+=h*(k*k*(y-v.y)-1.32*k*v.vy-dv.y*u);
     const dx=clamp(v.x+h*v.vx-r.x,-ds*.49,ds*.49);
     const dy=clamp(v.y+h*v.vy-r.y,-ds*.74,ds*.74);
     v.x=r.x+dx;v.y=r.y+dy;v.z=r.z-Math.sqrt(ds*ds-dx*dx-dy*dy);
     project(v,a,u,s);
     v.vx=reset?0:clamp((v.x-bx)/h,-2,2);
     v.vy=reset?0:clamp((v.y-by)/h,-3,3);
   }
 }
 const row=width*2,normal=geo.attributes.normal;
 const along=new T.Vector3(),across=new T.Vector3(),up=new T.Vector3();
 function draw({nodes,side,j},brim){
   for(let i=0;i<=n;i++){
     const v=nodes[i],t=i/n,phase=clock-6.45*t+j*1.39;
     const tilt=-side*.16+t*(.26*wind*sin(phase+.44)+v.vx*.09);
     const w=half*(.5+.5*smooth(t,0,.32));
     const before=nodes[max(0,i-1)],after=nodes[min(n,i+1)];
     along.subVectors(after,before).normalize();
     for(let col=0;col<width;col++){
       const u=(checked?Math.ceil(col/2)*2/3:col*.5)-1;
       const a=u*w;
       const bias=index<3||checked?0:(index<6?side*a:abs(a))*smooth(t,.71,1);
       const x=v.x+a*cos(tilt),z=v.z+bias;
       const seam=v.y+a*sin(tilt)+.009*(1-u*u);
       const y=i?max(height(x,z)+.023,shoulder-.24*smooth(t,.22,.62),seam):seam;
       // Smooth the shading through duplicate colour seams. Round the
       // outer edges into the lining without extra rings or a second pass.
       for(let face=0;face<2;face++){
         const sign=face?-1:1;
         point.set(x,y+sign*.006,z).applyMatrix4(mat);
         if(brim&&i)point.y=min(point.y,brim(point.x,point.z,.043)-.022+sign*.006);
         across.set(cos(tilt),sin(tilt)-.018*u/w-sign*.57*u**5,0);
         up.crossVectors(across,along).multiplyScalar(sign);
         if(i===n)up.addScaledVector(along,.54);
         up.transformDirection(mat);
         const at=(j*n+i)*2*row+col+face*width;
         if(i<n){p.setXYZ(at,point.x,point.y,point.z);normal.setXYZ(at,up.x,up.y,up.z);}
         if(i){p.setXYZ(at-row,point.x,point.y,point.z);normal.setXYZ(at-row,up.x,up.y,up.z);}
       }
     }
   }
 }
 return function step(cat,dt,wrap,knotDepth,brim){
   const torso=cat.body.children.find(o=>o.isMesh);
   coords=torso.geometry.attributes.position;count=cat.bobtail?24:22;end=coords.count-2-count;
   torso.updateWorldMatrix(true,false);
   mat.copy(torso.matrix);toCoat.copy(mat).invert();
   tailPose(cat,torso);
   skull.copy(cat.head.position).applyMatrix4(toCoat);
   shoulder=shoulderTop(cat);
   clearance=.227*cat.head.scale.x+.012;
   inverse.setFromRotationMatrix(world.extractRotation(torso.matrixWorld)).invert();
   gravity.set(0,-1,0).applyQuaternion(inverse);
   fwd.set(0,0,1).transformDirection(cat.body.matrixWorld);
   eye.setFromMatrixPosition(cat.root.matrixWorld);
   const reset=!loaded||dt<=0||dt>.16||eye.distanceToSquared(previous)>1.44;
   const frame=reset?1/60:clamp(dt,.001,.067);
   if(reset){speed.setScalar(0);prevSpeed.setScalar(0);wind=turn=0;lastDir.copy(fwd);}
   else speed.subVectors(eye,previous).multiplyScalar(1/dt);
   const twist=atan2(lastDir.z*fwd.x-lastDir.x*fwd.z,lastDir.dot(fwd))/frame;
   turn=lerp(turn,clamp(twist,-3,3),1-exp(-9*frame));
   const breeze=clamp(speed.dot(fwd)/4.7+.09*abs(speed.y),0,1);
   wind=lerp(wind,breeze,1-exp(-(breeze>wind?6:4.4)*frame));
   dv.subVectors(speed,prevSpeed).applyQuaternion(inverse).multiplyScalar(.57/frame).clampLength(0,12);

   previous.copy(eye);lastDir.copy(fwd);prevSpeed.copy(speed);loaded=true;
   const steps=Math.ceil(frame*120),h=frame/steps;
   for(const b of sides){
     b.anchor.set(b.side*.041,.004,-knotDepth).multiply(wrap.scale).applyQuaternion(wrap.quaternion).add(wrap.position).applyMatrix4(toCoat);
   }
   for(let k=0;k<steps;k++){
     clock+=h*(2.2+9.1*wind);
     for(const b of sides)advance(b,h,reset&&!k);
   }
   for(const b of sides)draw(b,brim);
   p.needsUpdate=true;normal.needsUpdate=true;
 };
}