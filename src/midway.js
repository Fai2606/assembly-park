import * as T from '../vendor/three.module.min.js';

const {sin,cos,PI}=Math;

// Soft contact patches leave the inlaid floor visible underneath. Each
// room needs just one transparent surface, regardless of the number of feet.
const shade=new T.MeshBasicMaterial({color:0x102137,vertexColors:true,transparent:true,depthWrite:false});
export function floorShade(parent,height,footprints){
  const xyz=[],rgba=[],indices=[],n=16;
  for(const [x,z,w,d,alpha=.32,a=0] of footprints){
    const start=xyz.length/3;
    for(const r of [0,.51,1]){
      const count=r?n:1;
      for(let i=0;i<count;i++){
        const u=r*w*sin(2*PI*i/n),v=r*d*cos(2*PI*i/n);
        xyz.push(x+u*cos(a)+v*sin(a),height,z+v*cos(a)-u*sin(a));
        rgba.push(255,255,255,Math.round(255*alpha*(1-r*r)));
      }
    }
    for(let i=0;i<n;i++){
      const p=start+1+i,q=start+1+(i+1)%n;
      indices.push(start,p,q,p,p+n,q,q,p+n,q+n);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('color',new T.Uint8BufferAttribute(rgba,4,true));
  g.setIndex(indices);
  const patches=new T.Mesh(g,shade);
  patches.userData.airborne=true;patches.renderOrder=-1;
  parent.add(patches);
}

// Print the pattern directly into the room's static colour batch. These
// are flat inlays with no backs, bevels or individual material switches.
export function checks(f,color,w,d,x,z,y,pitch,omit){
  const point=(i,j)=>[x-w/2+i*w/Math.ceil(w/pitch),y,z-d/2+j*d/Math.ceil(d/pitch)];
  for(let i=0;i<Math.ceil(w/pitch);i++)for(let j=i%2;j<Math.ceil(d/pitch);j+=2){
    if(omit){const [u,,v]=point(i+.5,j+.5);if(omit(u,v))continue;}
    f.tri(color,point(i,j),point(i+1,j),point(i,j+1));
    f.tri(color,point(i+1,j),point(i+1,j+1),point(i,j+1));
  }
}
export function coin(f,color,x,y,z,r,n=12){
  const edge=i=>[x+r*sin(i*2*PI/n),y,z+r*cos(i*2*PI/n)];
  for(let i=1;i<n-1;i++)f.tri(color,edge(0),edge(i),edge(i+1));
}
export function ribbon(f,tints,x,y,z,r,width,n=48){
  const edge=(i,d)=>[x+d*sin(i*2*PI/n),y,z+d*cos(i*2*PI/n)];
  for(let i=0;i<n;i++){
    const c=tints[i%tints.length],a=edge(i,r),b=edge(i+1,r+width);
    f.tri(c,a,b,edge(i,r+width));f.tri(c,a,b,edge(i+1,r));
  }
}

// Sweep one section along a hose. Shared edges leave no cracks on bends.
export function hose(f,colors,r,via,n=28){
  const path=new T.CatmullRomCurve3(via.map(p=>new T.Vector3(...p)));
  const frames=path.computeFrenetFrames(n,false);
  let prev;
  for(let k=0;k<=n;k++){
    const p=path.getPointAt(k/n);
    const ring=Array.from({length:8},(_,i)=>p.clone().addScaledVector(frames.normals[k],r*cos(i*PI/4))
      .addScaledVector(frames.binormals[k],r*sin(i*PI/4)).toArray());
    if(prev)f.join(colors[(k-1)%colors.length],prev,ring);
    prev=ring;
  }
}
