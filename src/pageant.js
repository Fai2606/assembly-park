import * as T from '../vendor/three.module.min.js';
import {Figure,group,drum,oval,foam,cream,red,sea,lemon,bronze,sin,cos,PI,tau} from './scenics.js?v=42.5';


// One continuous pneumatic route. Three polished runners show where the
// parcels are going, including when a section passes over the viewer.
export function* dispatch(parent,points,n,quantity,period){
  const path=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)),true);
  path.arcLengthDivisions=5*n;
  const f=new Figure(parent),frame=path.computeFrenetFrames(n,true);
  const point=(j,a)=>path.getPointAt(j/n).addScaledVector(frame.normals[j],.555*sin(a))
    .addScaledVector(frame.binormals[j],.555*cos(a)).toArray();
  for(let i=0;i<n;i++){
    if(i&&i%72===0)yield;
    for(let k=0;k<3;k++){
      const a=k*tau/3;f.rod(lemon,point(i,a),point(i+1,a),.066,.066,5);
    }
    if(i%4===0)for(let k=0;k<8;k++)f.rod(bronze,point(i,k*PI/4),point(i,(k+1)*PI/4),.059,.059,5);
  }
  f.finish();yield;
  const parcels=[];
  for(let i=0;i<quantity;i++){
    if(i>=4){
      const copy=parcels[i%4].clone();
      parent.add(copy);parcels.push(copy);
      continue;
    }
    const g=group(parent),b=new Figure(g);
    oval(b,[red,foam,cream,sea][i%4],0,0,0,.495,.495,.495,13,9);
    drum(b,i%4===2?red:cream,0,-.072,0,.498,.144,.498,14);b.finish();parcels.push(g);
  }
  return t=>parcels.forEach((g,i)=>{
    path.getPointAt((i/quantity+t/period)%1,g.position);g.rotation.x=t*2.6+i;
  });
}
