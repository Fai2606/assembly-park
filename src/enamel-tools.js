import * as T from '../vendor/three.module.min.js';
import {PI,tau,sin,cos,oval,sides} from './scenics.js?v=54';
import {mobile} from './mobile.js?v=43.6';

export const navy=0x273d59,ink=0x172439,ivory=0xf4f6f4,magenta=0xde377a,slate=0x526f91,
  cyan=0x08c0df,alloy=0xb7cedd,yellow=0xffd331,bulb=0xfff9e7,steel=0x839bb1,
  denim=0x394e6d,ice=0x97d9ec,shell=0xfff9ed;
export const cmy=[cyan,magenta,yellow];
// A single corrugated skin swept by arc length. Indexed contours share
// both their vertices and their normals across a fold, including on bends.
export function metalHose(f,points,radius,folds,sides){
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  const n=folds*3,frame=path.computeFrenetFrames(n,false);
  const rows=Array.from({length:n+1},(_,i)=>({
    p:path.getPointAt(i/n),a:frame.normals[i],b:frame.binormals[i],
    r:i%3?radius:radius*.856,c:i%3===0?denim:i%3===1?alloy:steel
  }));
  f.surface(row=>row.c,sides,rows,({p,a,b,r},u,v)=>[
    p.x+r*(u*a.x+v*b.x),p.y+r*(u*a.y+v*b.y),p.z+r*(u*a.z+v*b.z)
  ],[]);
  return path;
}
export function roundel(f,c,x,y,z,r,h,n=28){
  f.rod(c,[x,y,z],[x,y,z+h],r,r,n);
}
export function edge(f,c,r,w,y,x=0,z=0,n=64){
  for(let i=0;i<n;i++){
    const ring=a=>[r,r+w].map(d=>[x+d*sin(a),y,z+d*cos(a)]);
    const [a,b]=ring(tau*i/n),[p,q]=ring(tau*(i+1)/n);
    f.tri(Array.isArray(c)?c[i%c.length]:c,a,b,p);
    f.tri(Array.isArray(c)?c[i%c.length]:c,b,q,p);
  }
}
export function trim(f,x,y,z,r,w,c=alloy,n=32){
  for(let i=0;i<n;i++){
    const pt=(a,b)=>[x+sin(a)*b,y+cos(a)*b,z],a=i*tau/n,b=a+tau/n;
    f.tri(c,pt(a,r),pt(b,r),pt(a,r+w));
    f.tri(c,pt(a,r+w),pt(b,r),pt(b,r+w));
  }
}
// Water drop, fuller at the bottom.
export function droplet(f,c,x,y,z,r){
  // Smooth the curved paint sample across the shoulders as well as the seam.
  const profile=Array.from({length:9},(_,i)=>{
    const a=PI*((i+1)/10-.5);
    return [cos(a)*r*(1-.32*sin(a)),1.31*r*sin(a)];
  });
  // Use one vertex per pole instead of folding a ring down to a point.
  f.surface(c,mobile?12:18,profile,([w,h],u,v)=>u||v
    ? [x+w*u,y+h,z+w*v] : [x,y+Math.sign(h)*1.31*r,z]);
}
export function gauge(f,x,y,z,r){
  roundel(f,navy,x,y,z,r,.11);roundel(f,alloy,x,y,z+.109,r*.91,.034);
  roundel(f,ivory,x,y,z+.141,r*.815,.019);
  const pt=(a,d,o=0)=>[x+sin(a)*d*r,y+cos(a)*d*r,z+.164+o];
  for(let j=-6;j<=6;j++)
    f.rod(j>3?magenta:navy,pt(j*.33,j%2?.6:.49),pt(j*.33,.71),r*.03);
  roundel(f,navy,x,y,z+.165,r*.114,.058,14);
}
export function wheel(f,x,y,z,r,c){
  trim(f,x,y,z,r*.8,r*.2,c,32);
  for(let j=0;j<6;j++){
    const a=tau*j/6;
    f.rod(c,[x,y,z],[x+sin(a)*r*.87,y+cos(a)*r*.87,z],r*.065);
  }
  roundel(f,alloy,x,y,z-.05,r*.247,.1,12);
  oval(f,c,x,y,z+.06,r*.137,r*.137,r*.088,8,4);
}

// Turn a tyre around +Z. Closed, rounded section with recessed hub, a
// whitewall and six wheel nuts. Wall racks and fans share the same profile.
export function tyre(f,x,y,z,r,accent=ivory,n=28){
  const ring=(w,d)=>Array.from({length:n},(_,i)=>[x+r*w*sin(i*tau/n),y+r*w*cos(i*tau/n),z+d*r]);
  let a=ring(.59,-.165);
  for(const [w,d,c] of [[.85,-.186,ink],[.97,-.145,ink],[1,-.09,ink],[1,.09,ink],
      [.967,.152,ink],[.91,.189,ink],[.865,.197,ink],[.827,.197,accent],[.76,.198,ink],[.63,.177,ink],[.585,.151,navy],[.585,-.165,ink]]){
    const b=ring(w,d);f.join(c,a,b);a=b;
  }
  roundel(f,alloy,x,y,z-.149*r,r*.607,.31*r,n);
  roundel(f,navy,x,y,z+.158*r,r*.529,.012*r,n);
  roundel(f,steel,x,y,z+.165*r,r*.31,.058*r,16);
  roundel(f,ivory,x,y,z+.217*r,r*.167,.047*r,12);
  for(let i=0;i<6;i++){
    const a=i*tau/6;
    f.rod(alloy,[x+.28*r*cos(a),y+.28*r*sin(a),z+.196*r],
      [x+.55*r*cos(a),y+.55*r*sin(a),z+.152*r],.081*r,.095*r,6);
    roundel(f,ink,x+.238*r*cos(a),y+.238*r*sin(a),z+.221*r,r*.034,.037*r,6);
  }
}
// Open jaw, waisted handle and box end. Modelled in the same mesh as the
// rack, so the small tools require no additional materials or draw calls.
export function spanner(f,x,y,z,r,angle,c=ivory){
  const pt=(u,v,d=0)=>[x+r*(cos(angle)*u-sin(angle)*v),y+r*(sin(angle)*u+cos(angle)*v),z+r*d];
  const bar=(a,b,w=.072)=>f.rod(c,pt(...a),pt(...b),w*r,w*r,8);
  bar([0,-.696],[0,.629],.086);
  f.rod(steel,pt(0,-.532,.076),pt(0,.471,.076),.017*r,.017*r,6);
  const [bx,by]=pt(0,-.829);
  trim(f,bx,by,z+.048*r,.083*r,.084*r,c,14);
  for(const s of sides){
    bar([0,.603],[s*.176,.742],.111);
    bar([s*.176,.715],[s*.193,.94],.072);
    oval(f,c,...pt(s*.176,.735),.078*r,.078*r,.078*r,7,4);
  }
}
