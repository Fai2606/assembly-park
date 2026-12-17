// Shared profiles and painted enamel for the Palace. Dimensions are in metres.
import * as T from '../vendor/three.module.min.js';
import {mobile} from './mobile.js?v=43.6';
const {PI,sin,cos}=Math,tau=PI*2;
export const fabric=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,toneMapped:false});
const color=new T.Color(), cache=new Map();
function pigment(c){
  if(!cache.has(c))cache.set(c,color.setHex(c).toArray());
  return cache.get(c);
}
// Shared vertices across each continuous run. Construction joints get a
// separate normal. Raked light and reflected colour are painted at the folds.
export class Joinery{
  p=[];rgb=[];ix=[];
  grid(n,m,point){
    const stride=n+1;
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const [x,y,z,tint,light=1]=point(i/n,j/m,i,j),c=pigment(tint),k=this.p.length/3;
      this.p.push(x,y,z);
      this.rgb.push(c[0]*light,c[1]*light,c[2]*light);
      if(i&&j)this.ix.push(k-stride-1,k-stride,k,k-stride-1,k,k-1);
    }
  }
  sweep(n,section,point){
    this.grid(n,section.length-1,(u,v,i,j)=>{
      const [a,b,c,k=1]=section[j], [x,y,z,w=1]=point(u,a,b,i);
      return [x,y,z,c,k*w];
    });
  }
  finish(root,name){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(this.rgb,3));
    g.setIndex(this.ix);
    g.computeVertexNormals();
    const mesh=new T.Mesh(g,fabric);mesh.name=name;root.add(mesh);return mesh;
  }
}

// UVs follow the curve rather than projecting letterforms onto a flat sign.
// Repeat patterns across both walls in one buffer and reuse the same paint.
export function print(root,width,height,draw,spans,steps=1){
  const canvas=document.createElement('canvas');
  const k=mobile&&width>=384?.75:1;
  canvas.width=Math.round(width*k);canvas.height=Math.round(height*k);
  const c=canvas.getContext('2d');c.scale(k,k);draw(c);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const p=[],uv=[],ix=[];
  for(const point of spans){
    for(let i=0;i<=steps;i++){
      const u=i/steps,a=p.length/3;
      p.push(...point(u,0),...point(u,1));uv.push(u,0,u,1);
      if(i)ix.push(a-2,a,a-1,a-1,a,a+1);
    }
  }
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(ix);geom.computeVertexNormals();
  const panel=new T.Mesh(geom,new T.MeshBasicMaterial({map,side:T.DoubleSide,toneMapped:false}));
  panel.userData.visitPanel=true;panel.userData.airborne=true;root.add(panel);
  return panel;
}
export function gradient(c,h,colors){
  const fill=c.createLinearGradient(0,0,0,h);
  colors.forEach((v,i)=>fill.addColorStop(i/(colors.length-1),v));
  c.fillStyle=fill;
}
export function type(c,text,x,y,size,w,colour,font='Georgia'){
  c.textBaseline='middle';c.textAlign='center';c.fillStyle=colour;
  c.font='bold '+size+'px '+font+', serif';c.fillText(text,x,y,w);
}
export function circle(c,x,y,r,col){
  c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
}

// A straight run near the centre, two quarter turns and a return on the
// sides. Only the curved parts need intermediate points.
export function rounded(x,z,w,d,r,n=6){
  const p=[];
  for(let j=0;j<4;j++)for(let i=0;i<=n;i++){
    const a=(j+i/n)*PI/2;
    p.push([x+(j<2?1:-1)*(w/2-r),z+(j===0||j===3?1:-1)*(d/2-r),sin(a),cos(a)]);
  }
  p.push(p[0]);
  const point=(i,b,h)=>{
    const [cx,cz,nx,nz]=p[i];
    return [cx+(r+b)*nx,h,cz+(r+b)*nz,.83+.14*nz-.08*nx];
  };
  return (mesh,section,cover=true)=>{
    const n=p.length-1;
    mesh.sweep(n,section,(u,b,h,i)=>point(i,b,h));
    if(cover){
      const [b,h,c,k=1]=section.at(-1);
      mesh.grid(n,1,(u,v,i)=>{
        const [a,y,d,t]=point(i,b,h);
        return [v?a:x,y,v?d:z,c,k*(v?t:1)];
      });
    }
  };
}
// Opal fan sconces share one curved relief on each floor. Local front is +Z.
export function sconce(m,x,y,z,size=1,angle=0){
  const at=(u,v,d)=>[x+size*(u*cos(angle)+d*sin(angle)),y+size*v,z+size*(d*cos(angle)-u*sin(angle))];
  for(let j=0;j<3;j++){
    m.grid(10,3,(u,v,i,k)=>{
      const a=(u-.5)*1.84,r=(.138+.514*v)*(1+.24*j);
      return [...at(sin(a)*r,.194*j+r*cos(a),.112+.078*(i%2)+.058*j+.056*v),
        [0xffbf7d,0xfff4db,0xffedae,0xffc785][k],i%2?1:.69];
    });
  }
  m.sweep(10,[[-.226,.063,0x452c3b],[-.194,.086,0xe7a35d],[.057,.196,0xb16138],[.088,.204,0xffdb93],[.148,.186,0x80391c]],
    (u,h,r)=>at(r*cos(PI*u),h,.052+r*sin(PI*u)));
}
