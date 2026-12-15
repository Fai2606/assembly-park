import * as T from '../vendor/three.module.min.js';
import {cos,sin,tau,sides} from './scenics.js?v=42.5';
export const stone=0xc2c1b9,marble=0xe1ded1,shade=0xa0a29e,shadow=0x686e70,kelp=0x728778,rose=0xcc7460;
export function band(f,c,x,y,z,r,w,n=48,vertical=false,phase=0,end=tau){
  let prev;
  for(let i=0;i<=n;i++){
    const a=i*end/n+phase;
    const p=d=>vertical?[x+d*sin(a),y+d*cos(a),z]:[x+d*sin(a),y,z+d*cos(a)];
    const edge=[p(r),p(r+w)];
    if(i){
      const col=Array.isArray(c)?c[(i-1)%c.length]:c;
      f.tri(col,prev[0],edge[0],edge[1]);f.tri(col,edge[1],prev[1],prev[0]);
    }
    prev=edge;
  }
}
export function fan(f,x,y,z,r,col=rose,seed=0){
  function branch(a,b,angle,length,i){
    const next=[a[0]+length*sin(angle),a[1]+length*cos(angle),a[2]+.1*length*sin(3*angle+seed)];
    const tip=[next[0]+.12*length,next[1],next[2]+.028*r];
    f.tri(col,a,b,next);f.tri(col,b,tip,next);
    if(i)for(const s of sides)branch(next,tip,angle*.8+s*(.29+.22*sin(seed+i)),length*(s===1?.79:.73),i-1);
  }
  for(let i=-1;i<=1;i++)branch([x,y,z],[x+.12*r,y,z+.06*r],i*.7,.32*r,4);
}

// One tile of pitted, salt-streaked limestone. All nine heads, the harbour
// and the figure share it across visits, with no image download or shader noise.
let weathered;
function quarriedStone(){
  const n=128,data=new Uint8Array(n*n*4);
  let seed=876;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const noise=new Float32Array(n*n);
  for(const size of [4,8,16,32,64]){
    const grid=Float32Array.from({length:size*size},()=>rnd()-.5);
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const x=i*size/n,y=j*size/n,a=x|0,b=y|0;
      const row=k=>(1-x+a)*grid[k*size+a]+(x-a)*grid[k*size+(a+1)%size];
      noise[n*j+i]+=((1-y+b)*row(b)+(y-b)*row((b+1)%size))*(size<16?1:.55);
    }
  }
  for(let k=0;k<n*n;k++){
    const h=noise[k],a=k%n*tau/n,b=(k/n|0)*tau/n;
    const vein=Math.abs(sin(b*2+sin(a)+.71*h));
    const value=Math.max(104,225+42*h+(rnd()-.5)*27-(vein<.078?22:0)-(rnd()<.021?56:0));
    data[4*k]=Math.min(255,value-Math.max(0,-h)*22);
    data[4*k+1]=Math.min(255,value);
    data[4*k+2]=Math.min(255,value-6);data[4*k+3]=255;
  }
  const map=new T.DataTexture(data,n,n);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.minFilter=T.LinearMipMapLinearFilter;map.magFilter=T.LinearFilter;
  map.generateMipmaps=true;map.needsUpdate=true;
  return new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,map});
}
export function limestone(f,seed=0){
  const mesh=f.finish().children.at(-1),geom=mesh.geometry;
  const {position,normal,color}=geom.attributes;
  const uv=new Float32Array(position.count*2);
  for(let i=0;i<position.count;i+=3){
    const nx=Math.abs(normal.getX(i)),ny=Math.abs(normal.getY(i)),nz=Math.abs(normal.getZ(i));
    const up=ny>nx&&ny>nz;
    for(let j=i;j<i+3;j++){
      const x=position.getX(j),y=position.getY(j),z=position.getZ(j);
      uv[2*j]=(up||nz>=nx?x:z)*.175+seed*.43;
      uv[2*j+1]=(up?z:y)*.175+seed*.19;
      const moss=1-T.MathUtils.smoothstep(y+.53*sin(1.8*x+z),0,3.6);
      color.setXYZ(j,color.getX(j)*(1-.49*moss),color.getY(j)*(1-.24*moss),color.getZ(j)*(1-.32*moss));
    }
  }
  geom.setAttribute('uv',new T.BufferAttribute(uv,2));
  mesh.material=weathered??=quarriedStone();
}
