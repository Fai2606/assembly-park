import * as T from '../vendor/three.module.min.js';
const {sin,cos,PI,abs}=Math;
const p=(...a)=>new T.Vector3(...a);
const curve=new T.CatmullRomCurve3([[0,0,0],[0,.176,-.165],[.018,.5,-.221],[.063,.73,-.224],[.14,.88,-.2],[.245,.948,-.169]].map(a=>p(...a)));
// Physical ribbon tie. +Z faces the back of the animal. A tucked seam
// on each loop hides under the gathered centre. No plane decals.
function surface(){
 const v=[],c=[],ix=[];
 function grid(rows,cols,fn){
   const k=v.length/3;
   for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
     const [x,y,z,hue,shade=1]=fn(j/rows,2*i/cols-1,j,i);
     v.push(x,y,z);c.push(...new T.Color(hue).multiplyScalar(shade).toArray());
     if(i&&j){const d=v.length/3-1,b=d-cols-1;ix.push(b-1,d-1,d,b-1,d,b);}
   }
 }
 function finish(){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(v,3));
   g.setAttribute('color',new T.Float32BufferAttribute(c,3));
   g.setIndex(ix);g.computeVertexNormals();return g;
 }
 return {grid,finish};
}
const base=0x921632,lip=0xb52040,shade=0x6e0e29;
function wings(){
 const f=surface();
 for(const s of [-1,1]){
   const stations=[
     [.012,.002,-.012,.026],[.055,.012,-.021,.044],[.128,.029,-.03,.070],
     [.172,.036,-.022,.078],[.192,.037,-.009,.077],[.197,.037,.012,.075],
     [.188,.036,.031,.076],[.164,.034,.041,.076],[.112,.023,.040,.065],
     [.068,.01,.026,.048],[.032,.004,.014,.032],[.01,0,.011,.023]];
   f.grid(stations.length-1,8,(u,v,j)=>{
     const [x,y,z,w]=stations[j],turn=sin(PI*u);
     const fold=.013*cos(PI*v*1.36)*sin(PI*u)**2+.011*sin(PI*v*1.7)*(1-turn);
     return [s*(x-.012*v*v*turn+.008*v*turn),y+w*v,z+fold,
        j<=3?shade:abs(v)>.99?lip:base,(.61+.52*turn)*(1+.12*v+.11*cos(PI*v))];
   });
 }
 const knots=[[-.041,.026,.022],[-.037,.041,.033],[-.028,.047,.042],[-.018,.045,.041],[.012,.046,.042],[.026,.049,.043],[.036,.043,.037],[.041,.028,.021]];
 f.grid(knots.length-1,14,(t,v,i)=>{
   const [x,ry,rz]=knots[i],a=v*PI;
   return [x+.004*cos(a),ry*sin(a),.01+rz*cos(a),i===1||i===6?lip:0xa81937,i===0||i===7?.68:1];
 });
 return f.finish();
}
export function tie(cat){
 const {tail,bobtail:short}=cat;
 const material=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:24,specular:0x36131a});
 const group=new T.Group();tail.add(group);group.name='Grosgrain';
 const u=.756,origin=short?p(.007,.149,-.104):curve.getPointAt(u);
 const axis=short?p(.096,1,-.204).normalize():curve.getTangentAt(u);
 const radial=p(short?1:.14,0,short?.28:-1);radial.addScaledVector(axis,-radial.dot(axis)).normalize();
 group.position.copy(origin);
 group.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(p().crossVectors(axis,radial),axis,radial));
 const rest=group.quaternion.clone();
 const axle=p(),normal=p(),lateral=p(),frame=new T.Matrix4(),inv=new T.Quaternion();
 const right=p(1,0,0),upright=new T.Quaternion().setFromAxisAngle(p(0,1,0),PI);
 function centerBow(){
   // Roll the tie on the moving tail axis, using the cat's own left-right
   // axis. The knot stays on top of the bobtail even when it swings.
   axle.copy(axis).applyQuaternion(tail.quaternion);
   normal.crossVectors(right,axle).normalize();
   const lean=Math.hypot(axle.x,.03);
   knot.position.y+=.072*lean;
   knot.position.z=radius+.041+.021*lean;
   lateral.crossVectors(axle,normal).normalize();
   group.quaternion.setFromRotationMatrix(frame.makeBasis(lateral,axle,normal));
   inv.copy(group.quaternion).invert();
   knot.quaternion.copy(inv).multiply(upright);
   knot.rotateX(-.72+.12*lean);
   group.quaternion.premultiply(inv.copy(tail.quaternion).invert());
 }
 const radius=short?.076:.063;
 const band=surface();
 const levels=[[-1,-.005],[-.95,0],[-.81,.001],[0,.001],[.81,.001],[.95,0],[1,-.005]];
 band.grid(6,18,(u,v,i)=>{
   const [h,d]=levels[i],r=radius+d-h*.002;
   return [r*sin(PI*v),h*(short?.022:.027),r*cos(PI*v),i===1||i===5?lip:base];
 });
 // The back of the knot wraps into the tie and hides the gathered ends.
 band.grid(3,10,(t,v)=>{
   const r=[.023,.029,.026,.017][Math.round(t*3)];
   return [r*sin(v*PI),r*cos(v*PI)+(short?.026:0)*t,radius-.006+t*(short?.053:.045),shade];
 });
 const strap=new T.Mesh(band.finish(),material);group.add(strap);
 const knot=new T.Mesh(wings(),material);group.add(knot);knot.name='Claret velvet';
 knot.position.z=radius+(short?.048:.037);knot.scale.setScalar(short?.66:.87);
 knot.rotation.z=short?-.12:.06;
 const tails=[];
 const cloth=strap.geometry.attributes.position,raw=cloth.array.slice();
 group.traverse(o=>o.layers.mask=tail.layers.mask);

 function step(dt,t,motion,sit,turn){
   if(!short){
     group.quaternion.copy(rest);group.rotateY(-sit*1.39);
     cat.tailMotion?.fit(group,origin);
     knot.rotation.z=.06-.21*sit;
   }
   if(short){
     // Compress the underside of the tie on the resting bobtail.
     for(let j=0;j<133;j++)cloth.setZ(j,raw[3*j+2]*(raw[3*j+2]<0?1-.15*sit:1));
     cloth.needsUpdate=true;
     knot.position.y=.033+.01*motion+.009*sit;
     centerBow();
     // Carry the short fabric bridge with the knot while the band stays snug.
     for(let j=133;j<cloth.count;j++){
       const w=Math.floor((j-133)/11)/3;
       cloth.setXYZ(j,raw[3*j],raw[3*j+1]+w*(knot.position.y-.026),
         raw[3*j+2]+w*(knot.position.z-radius-.047));
     }
   }
 }
 step(0,0,0,0,0);
 return {step,group,knot,tails,strap};
}
