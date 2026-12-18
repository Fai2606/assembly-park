import * as T from '../vendor/three.module.min.js';
import {edge,storey,place,mailZ} from './decks.js?v=45';
import {cream,red,bronze,light,petrol,sign} from './scenics.js?v=54';
const {cos,sin,PI}=Math,{smoothstep}=T.MathUtils;
const points=[[10,8.01,-3.73],[10,7.99,-4.27],[10.46,7.76,-5.74],[11,7.38,-7.19]];
for(let i=0;i<=65;i++){
  const a=PI*(.5+i/26);
  points.push([7.22+3.88*sin(a),7.08-6.73*i/65,-8.5+3.88*cos(a)]);
}
points.push([6.19,.17,-12.57],[5.04,.09,-13.23],[4.22,.06,mailZ],[3.57,.04,mailZ]);
const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
path.arcLengthDivisions=460;
const length=path.getLength();
function sample(d){
  if(d<=0)return new T.Vector3(10,8.01,-3.73-d);
  if(d>=length)return new T.Vector3(3.57+length-d,.04,mailZ);
  return path.getPointAt(d/length);
}
function tangent(d){return sample(d+.05).sub(sample(d-.05)).normalize();}
export function spiralSlide(parent,f,l){
  const sections=126;
  const frame=d=>{
    const p=sample(d),v=tangent(d),n=Math.hypot(v.x,v.z);
    return (w,y)=>[p.x-v.z*w/n,p.y+y,p.z+v.x*w/n];
  };
  let a=frame(0);
  for(let i=1;i<=sections;i++){
    const b=frame(i*length/sections);
    const panel=(c,w,h,u,k,prevH=h,prevK=k)=>{
      f.tri(c,a(w,prevH),b(w,h),b(u,k));
      f.tri(c,a(w,prevH),b(u,k),a(u,prevK));
    };
    const lip=1-.85*smoothstep(i,sections-11,sections);
    panel(cream,-.82,0,.82,0);panel(petrol,1.43,-.15,-1.43,-.15);
    for(const s of [-1,1]){
      panel(0xefbd72,s*.82,0,s*1.06,.028);
      const old=1-.85*smoothstep(i-1,sections-11,sections);
      panel(red,s*1.06,.028,s*1.32,.27*lip,.028,.27*old);
      panel(red,s*1.32,.27*lip,s*1.44,.79*lip,.27*old,.79*old);
      panel(petrol,s*1.44,.79*lip,s*1.43,-.15,.79*old);
      f.rod(i%8<4?red:cream,a(s*1.44,.79*old),b(s*1.44,.79*lip),.119);
      l.rod(light,a(s*1.18,-.16),b(s*1.18,-.16),.026);
      if(i%7===0&&i<sections-14){
        f.rod(bronze,b(s*1.44,.68),b(s*1.44,1.11),.048);
        f.rod(petrol,b(s*1.44,1.11),frame((i+7)*length/sections)(s*1.44,1.11),.052);
      }
    }
    a=b;
  }
  for(const side of [-1,1])f.rod(petrol,[10+1.53*side,8,-3.59],[10+1.53*side,11.72,-3.59],.126);
  f.block(petrol,10,11.65,-3.59,3.55,.7,.22,.11);
  sign(parent,'SPIRAL   /   POST',10,11.64,-3.461,3.1,.53,0,'#204c50').scale.x*=-1;
}
export function slideTrip(from,camera){
  const origin=from.clone(),first=camera.position.clone(),start=camera.quaternion.clone();
  const point=(q,h=0)=>place(q,-edge-q.x,3*storey+q.y+h,q.z);
  let age=0;
  return {slide:true,update(dt,p,view){
    age+=dt;
    const t=Math.min(1,age/5.25),lead=smoothstep(age,0,.56);
    const d=(length+1.54)*(t-.086*sin(t*2*PI))-1.54;
    const v=tangent(d),yaw=Math.atan2(v.z,-v.x);
    p.lerpVectors(origin,point(sample(d)),lead);
    view.position.lerpVectors(first,point(sample(d-3.5),2.03),lead);
    view.up.set(0,1,0);view.lookAt(point(sample(d+1.09),1.04));
    view.quaternion.slerp(start,1-lead);
    return {yaw,pitch:Math.asin(v.y),roll:.082*sin(t*PI),done:t===1,jump:0,progress:t};
  }};
}
