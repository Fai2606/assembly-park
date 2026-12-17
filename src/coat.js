import * as T from '../vendor/three.module.min.js';

export const softness=.65;
// Reuse the normal buffer data for identical pieces, not the geometry itself.
// Each visitor can still be disposed independently. Bound the cache on phones.
const done=new WeakSet(),memo=new Map(),maxBytes=4*1024*1024;
let bytes=0;
function keyFor(p,c,amount,crease){
  let h=2166136261,g=5381;
  for(const a of [p.array,c.array]){
    const words=new Uint32Array(a.buffer,a.byteOffset,a.length);
    for(let j=0;j<words.length;j++){
      h=Math.imul(h^words[j],16777619);
      g=(Math.imul(g,33)^words[j])|0;
    }
  }
  return [p.count,h,g,amount,crease].join(':');
}
// Only combine corners belonging to the same colour and within the crease.
// Already indexed, smooth surfaces (e.g. the flexible trunk) keep their normals.
export function softenCoat(root,amount=softness,crease=78){
  if(!amount)return;
  root.traverse(o=>{
    if(!o.isMesh||o.geometry.index||done.has(o.geometry))return;
    const {position:p,normal:n,color:c}=o.geometry.attributes;
    if(!p||!n||!c||!p.count)return;
    done.add(o.geometry);
    const key=keyFor(p,c,amount,crease),hit=memo.get(key);
    if(hit){
      n.array.set(hit);n.needsUpdate=true;
      memo.delete(key);memo.set(key,hit);return;
    }
    smoothCorners(p,n,amount,crease,c);
    if(n.array.byteLength>maxBytes)return;
    while(bytes+n.array.byteLength>maxBytes){
      const first=memo.keys().next().value;
      bytes-=memo.get(first).byteLength;memo.delete(first);
    }
    memo.set(key,n.array.slice());bytes+=n.array.byteLength;
  });
}

// Angle-weighted normals for triangle soups. Pass colours for coat markings
// that should split a surface. Enamel stripes can share their lighting.
export function smoothCorners(p,n,amount,crease,c){
  const threshold=Math.cos(crease*Math.PI/180);
  const a=new T.Vector3(),b=a.clone(),u=a.clone(),v=a.clone(),sum=a.clone();
  const bins=new Map(),angles=new Float32Array(p.count),from=n.clone();
  for(let i=0;i<p.count;i++){
    const j=i-i%3;
    a.fromBufferAttribute(p,i);
    u.fromBufferAttribute(p,j+(i+1)%3).sub(a);
    v.fromBufferAttribute(p,j+(i+2)%3).sub(a);
    angles[i]=u.angleTo(v);
    const hash=Math.imul(Math.round(a.x*1e4),73856093)^Math.imul(Math.round(a.y*1e4),19349663)^Math.imul(Math.round(a.z*1e4),83492791);
    const list=bins.get(hash);
    if(list)list.push(i);else bins.set(hash,[i]);
  }
  for(const corners of bins.values())for(const i of corners){
    a.fromBufferAttribute(from,i);sum.setScalar(0);
    for(const j of corners){
      if(c&&(c.getX(i)!==c.getX(j)||c.getY(i)!==c.getY(j)||c.getZ(i)!==c.getZ(j))||
        Math.abs(p.getX(i)-p.getX(j))>.0001||Math.abs(p.getY(i)-p.getY(j))>.0001||Math.abs(p.getZ(i)-p.getZ(j))>.0001)continue;
      b.fromBufferAttribute(from,j);
      if(a.dot(b)>threshold)sum.addScaledVector(b,angles[j]);
    }
    if(sum.lengthSq()>.000001){
      a.lerp(sum.normalize(),amount).normalize();n.setXYZ(i,a.x,a.y,a.z);
    }
  }
  n.needsUpdate=true;
}
