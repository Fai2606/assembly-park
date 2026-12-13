import * as T from '../vendor/three.module.min.js';

// Subdivide only where the track bends or banks. Test the frame as well as
// the centre so the outer rail stays aligned with the ties through a roll.
function railSamples(frames,tolerance) {
  const result=[frames[0]];
  const estimate=new T.Vector3();
  function span(first,last) {
    const a=frames[first],b=frames[last];
    let split=0,worst=tolerance;
    for(let i=first+1;i<last;i++){
      const t=(i-first)/(last-first),f=frames[i];
      const deviation=estimate.lerpVectors(a.point,b.point,t).distanceTo(f.point)
        +1.2*estimate.lerpVectors(a.right,b.right,t).distanceTo(f.right)
        +.72*estimate.lerpVectors(a.up,b.up,t).distanceTo(f.up);
      if(deviation>worst){worst=deviation;split=i;}
    }
    if(split){
      span(first,split);
      span(split,last);
    }else result.push(b);
  }
  span(0,frames.length-1);
  return result;
}

// Use the same banked frame for every tube, with a single draw per material.
// The two end rings are deliberately separate at the sky jump.
export function mobileRails(scene,frames,rail,tracer,spine) {
  const samples=railSamples(frames,.045);
  function sweep(material,offsets,height,radius,sides) {
    const count=samples.length*offsets.length*sides;
    const positions=new Float32Array(count*3),normals=new Float32Array(count*3);
    const Index=count>65535?Uint32Array:Uint16Array;
    const indices=new Index((samples.length-1)*offsets.length*sides*6);
    const centre=new T.Vector3(),normal=new T.Vector3(),vertex=new T.Vector3();
    let index=0,cursor=0;
    for(const offset of offsets){
      for(let i=0;i<samples.length;i++){
        const {point,right,up}=samples[i];
        centre.copy(point).addScaledVector(right,offset).addScaledVector(up,height);
        for(let j=0;j<sides;j++,index++){
          const angle=j*2*Math.PI/sides;
          normal.copy(right).multiplyScalar(Math.cos(angle)).addScaledVector(up,Math.sin(angle));
          vertex.copy(centre).addScaledVector(normal,radius).toArray(positions,3*index);
          normal.toArray(normals,3*index);
          if(i===0)continue;
          const next=j+1===sides?index+1-sides:index+1;
          indices.set([index-sides,index,next-sides,next-sides,index,next],cursor);
          cursor+=6;
        }
      }
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.BufferAttribute(positions,3));
    geometry.setAttribute('normal',new T.BufferAttribute(normals,3));
    geometry.setIndex(new T.BufferAttribute(indices,1));
    scene.add(new T.Mesh(geometry,material));
  }
  sweep(rail,[-1.03,1.03],.04,.158,6);
  sweep(tracer,[-1.03,1.03],.151,.056,4);
  sweep(spine,[0],-.43,.28,6);
}
