import * as T from '../vendor/three.module.min.js';
const {min,max,sin,cos,abs,exp,atan2}=Math;
const {clamp,lerp,smoothstep:smooth}=T.MathUtils;
// Reduced PBD. A cross section is one dynamic mass with a compliant
// transverse fold. The visual edges are reprojected separately. Coordinate
// axes follow the deforming torso so a seated cat needs no special pose.
export function scarfMotion(index,n,width,geo){
 const checked=index>=9,p=geo.attributes.position,half=index<6?.058:.074;
 const sides=[-1,1].map((side,j)=>{
   const length=index<3?(j?.698:.593):index<6?(j?.511:.732):.566;
   const nodes=Array.from({length:n+1},()=>({x:0,y:0,z:0,vx:0,vy:0,vz:0}));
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
 const rings=[],tailFrame=new T.Matrix4();
 function tailPose(cat){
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
       rings.push({bind,v:new T.Vector3(),radius:r});
     }
   }
   cat.tail.updateMatrix();fur.updateMatrix();
   tailFrame.multiplyMatrices(toCoat,cat.tail.matrix).multiply(fur.matrix);
   for(const a of rings){
     a.v.copy(a.bind).applyMatrix4(tailFrame);
     a.r=a.radius*cat.tail.scale.x+.027;
   }
 }
 function project(q,a,t,side){
   const spread=half+.005+.036*t;
   q.x=side*clamp(side*q.x,lerp(abs(a.x),spread,smooth(t,0,.37)),abs(a.x)+.18*t+.028);
   const reach=index>=3&&index<6?half*smooth(t,.71,1):0;
   if(t>.35)for(const {v,r} of rings){
     let z=q.z-v.z-reach;
     if(abs(z)>r)continue;
     let y=q.y-v.y;
     if(abs(y)>r)continue;
     let x=q.x-v.x;
     x-=clamp(x,-half,half);
     const d=x*x+y*y+z*z;
     if(d>=r*r)continue;
     const amt=r/Math.sqrt(max(.000001,d))-1;
     q.x+=x*amt;q.y+=y*amt;q.z+=z*amt;
   }
   q.y=max(q.y,height(q.x,q.z)+.022);
 }
 function advance(b,h,reset,breeze){
   const {nodes:q,anchor:a,side:s,length:L}=b,ds=L/n;
   const drag=exp(-h*(7+3*wind)),d=wind*wind;
   q[0].x=a.x;q[0].y=a.y;q[0].z=a.z;
   // Semi-implicit integration. Gravity, drag, turn lag and a varying
   // pressure on the loose end act as forces, never as keyed positions.
   for(let i=1;i<=n;i++){
     const v=q[i],t=i/n;
     if(reset){
       v.x=a.x+s*.059*t;v.z=a.z-L*t;v.y=max(height(v.x,v.z)+.023,a.y-.52*t);
       v.vx=v.vy=v.vz=0;
     }
     v.bx=v.x;v.by=v.y;v.bz=v.z;
     const ripple=sin(clock*11.2-5.3*t+b.j*1.42);
     const fx=gravity.x*6-dv.x*t+turn*5.4*t+d*4.6*ripple*t;
     const fy=gravity.y*12-dv.y*t+d*(16.8+7.2*ripple*t)-breeze*t;
     const fz=gravity.z*12-dv.z*t-3.9-d*9;
     v.x+=(v.vx*drag+h*fx)*h;
     v.y+=(v.vy*drag+h*fy)*h;
     v.z+=(v.vz*drag+h*fz)*h;
   }
   // Inextensible warp, soft bending and a one-sided collision projection.
   for(let pass=0;pass<4;pass++){
     for(let u=1;u<=n;u++){
       const i=pass%2?u:n+1-u,v=q[i],r=q[i-1],t=i/n;
       if(i<n){
         const next=q[i+1],k=.093;
         v.x+=k*(r.x+next.x-2*v.x);v.y+=k*(r.y+next.y-2*v.y);v.z+=k*(r.z+next.z-2*v.z);
       }
       v.z=min(r.z-ds*.26,v.z);
       const x=v.x-r.x,y=v.y-r.y,z=v.z-r.z;
       const error=1-ds/Math.sqrt(x*x+y*y+z*z);
       const frac=i===1?1:.52;
       v.x-=x*error*frac;v.y-=y*error*frac;v.z-=z*error*frac;
       if(i>1){r.x+=x*error*.48;r.y+=y*error*.48;r.z+=z*error*.48;}
       project(v,a,t,s);
     }
   }
   // Finish from the fixed end, then prefer contact over extension error.
   for(let i=1;i<=n;i++){
     const v=q[i],r=q[i-1];
     const x=v.x-r.x,y=v.y-r.y,z=min(-ds*.19,v.z-r.z);
     const stretch=ds/Math.sqrt(x*x+y*y+z*z);
     v.x=r.x+x*stretch;v.y=r.y+y*stretch;v.z=r.z+z*stretch;
     project(v,a,i/n,s);
     v.vx=clamp((v.x-v.bx)/h,-2,2);
     v.vy=clamp((v.y-v.by)/h,-3,3);
     v.vz=clamp((v.z-v.bz)/h,-3,3);
   }
 }
 function draw({nodes,side,j}){
   for(let i=0;i<=n;i++){
     const v=nodes[i],t=i/n;
     const tilt=clamp(-side*.22+v.vx*.11+.11*wind*sin(clock*11.2-5.3*t+j),-.49,.49);
     for(let col=0;col<width;col++){
       const u=(checked?Math.ceil(col/2)*2/3:col*.5)-1;
       const a=u*half;
       const bias=index<3||checked?0:(index<6?side*a:abs(a))*smooth(t,.71,1);
       const x=v.x+a*cos(tilt),z=v.z+bias;
       const y=max(height(x,z)+.014,v.y+a*sin(tilt)+.006*(1-u*u));
       point.set(x,y,z).applyMatrix4(mat);
       const at=(j*n+i)*2*width+col;
       if(i<n)p.setXYZ(at,point.x,point.y,point.z);
       if(i)p.setXYZ(at-width,point.x,point.y,point.z);
     }
   }
 }
 return function step(cat,dt,wrap){
   const torso=cat.body.children.find(o=>o.isMesh);
   coords=torso.geometry.attributes.position;count=cat.bobtail?24:22;end=coords.count-2-count;
   torso.updateWorldMatrix(true,false);
   mat.copy(torso.matrix);toCoat.copy(mat).invert();
   tailPose(cat);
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
   wind=lerp(wind,clamp(speed.dot(fwd)/3.55,0,1),1-exp(-8*frame));
   dv.subVectors(speed,prevSpeed).applyQuaternion(inverse).multiplyScalar(.57/frame).clampLength(0,12);
   const breeze=6*abs(gravity.z);
   previous.copy(eye);lastDir.copy(fwd);prevSpeed.copy(speed);loaded=true;
   const steps=Math.ceil(frame*120),h=frame/steps;
   for(const b of sides){
     b.anchor.set(b.side*.055,.012,-.211).multiply(wrap.scale).applyQuaternion(wrap.quaternion).add(wrap.position).applyMatrix4(toCoat);
   }
   for(let k=0;k<steps;k++){
     clock+=h;
     for(const b of sides)advance(b,h,reset&&!k,breeze);
   }
   for(const b of sides)draw(b);
   p.needsUpdate=true;geo.computeVertexNormals();
 };
}