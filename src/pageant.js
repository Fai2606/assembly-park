import * as T from '../vendor/three.module.min.js';
import {Figure,flush,drum,oval,foam,cream,red,sea,lemon,bronze,sin,cos,PI,tau} from './works.js?v=45';


// One continuous pneumatic route. Three polished runners show where the
// parcels are going, including when a section passes over the viewer.
export function* dispatch(parent,points,n,quantity,period){
  const path=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)),true);
  path.arcLengthDivisions=5*n;
  const f=new Figure(parent),frame=path.computeFrenetFrames(n,true);
  const point=(j,a)=>path.getPointAt(j/n).addScaledVector(frame.normals[j],.555*sin(a))
    .addScaledVector(frame.binormals[j],.555*cos(a)).toArray();
  for(let i=0;i<n;i++){
    if(i&&i%48===0){flush(f);yield;}
    for(let k=0;k<3;k++){
      const a=k*tau/3;f.rod(lemon,point(i,a),point(i+1,a),.066,.066,5);
    }
    if(i%4===0)for(let k=0;k<8;k++)f.rod(bronze,point(i,k*PI/4),point(i,(k+1)*PI/4),.059,.059,5);
  }
  f.finish();yield;
  const parcels=[],pose=new T.Matrix4(),centre=new T.Vector3();
  for(let i=0;i<4;i++){
    const g=new T.Group(),b=new Figure(g);
    oval(b,[red,foam,cream,sea][i%4],0,0,0,.495,.495,.495,13,9);
    drum(b,i===2?red:cream,0,-.072,0,.498,.144,.498,14);
    const part=b.finish().children[0];
    const batch=new T.InstancedMesh(part.geometry,part.material,Math.ceil((quantity-i)/4));
    batch.frustumCulled=false;batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
    parent.add(batch);parcels.push(batch);
  }
  function run(t){
    for(let i=0;i<quantity;i++){
      path.getPointAt((i/quantity+t/period)%1,centre);
      parcels[i%4].setMatrixAt(i>>2,pose.makeRotationX(t*2.6+i).setPosition(centre));
    }
    for(const batch of parcels)batch.instanceMatrix.needsUpdate=true;
  }
  run(0);return run;
}
