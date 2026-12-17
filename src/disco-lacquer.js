import * as T from '../vendor/three.module.min.js';
import {localMaterial} from './rooms.js?v=38';
import {PI,cos,sin,tau} from './scenics.js?v=54';

// Fixed footlights and reflections painted into shared indexed profiles.
// Changing a span or an arch keeps its highlights on the moulding.
export const blue=0x0c1932, midnight=0x060f22, pine=0x0f4352, petrol=0x166670,
  opal=0xb4f9ea, ice=0xe3fff8, silver=0x96becc, steel=0x42617c, fir=0x163f59,
  ruby=0xb42242, wine=0x460f31, coral=0xf67b75, ivory=0xffefde;
const cache=new Map();
const colour=c=>{
  if(!cache.has(c))cache.set(c,new T.Color(c));
  return cache.get(c);
};
export class Lacquer{
  constructor(parent){
    this.parent=parent;
    this.p=[];this.rgb=[];this.ii=[];
  }
  // A row consists of [x,y,z,colour,exposure]. Exposure stays linear.
  rows(n,fn){
    let prev;
    for(let j=0;j<=n;j++){
      const row=fn(j/n,j),base=this.p.length/3;
      for(let k=0;k<row.length;k++){
        const [x,y,z,c,v=1]=row[k],a=colour(c),i=base+k;
        this.p.push(x,y,z);this.rgb.push(v*a.r,v*a.g,v*a.b);
        if(j&&k)this.ii.push(prev+k-1,i-1,i,prev+k-1,i,prev+k);
      }
      prev=base;
    }
  }
  // [radius,depth,tint,brightness] on a vertical rostrum or a turntable.
  rings(x,y,z,profile,n=56,vertical=true,start=0,span=tau){
    this.rows(n,t=>{
      const a=start+span*t,u=cos(a),v=sin(a);
      return profile.map(([r,h,c,lit])=>vertical?[x+u*r,y+v*r,z+h,c,lit]:[x+u*r,y+h,z+v*r,c,lit]);
    });
  }
  flush(name){
    if(!this.p.length)return;
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(this.rgb,3));
    g.setIndex(this.ii);
    const o=new T.Mesh(g,localMaterial(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})));
    o.name=name;this.parent.add(o);
    return o;
  }
}
// Rounded racetrack section in plan. The straight spans need only their
// endpoints. Inlay, chrome reveal and enamel face share a continuous seam.
export function vignette(g,x,z,span,steps,profile){
  g.rows(2*steps+1,(t,j)=>{
    const side=j<=steps?1:-1,angle=PI*(j<=steps?j/steps-.5:(j-steps-1)/steps+.5);
    return profile.map(([y,r,c,k])=>[x+side*span+r*cos(angle),y,z+r*sin(angle),c,k]);
  });
  g.rows(1,t=>profile.map(([y,r,c,k])=>[x+(t*2-1)*span,y,z-r,c,k]));
}
// Real radial spill on the receiving surface, batched per group.
// A falloff card is useful for a narrow opal seam in the dark room.
export class Spill{
  constructor(parent){this.parent=parent;this.xyz=[];this.rgba=[];this.ii=[];}
  pool(at,c,intensity=1,n=18){
    const col=colour(c),base=this.xyz.length/3;
    for(const [j,r] of [0,.22,.57,1].entries()){
      for(let i=0;i<(j?n:1);i++){
        const a=tau*i/n;
        this.xyz.push(...at(r*cos(a),r*sin(a)));
        this.rgba.push(col.r,col.g,col.b,[1,.65,.16,0][j]*intensity);
        if(j){
          const row=base+1+n*(j-1),k=row+i,b=row+(i+1)%n;
          if(j===1)this.ii.push(base,k,b);
          else this.ii.push(k-n,k,b,k-n,b,b-n);
        }
      }
    }
  }
  flush(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(this.xyz,3));
    g.setAttribute('color',new T.Float32BufferAttribute(this.rgba,4));
    g.setIndex(this.ii);
    const m=localMaterial(new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,
      blending:T.AdditiveBlending,side:T.DoubleSide,forceSinglePass:true}));
    const glow=new T.Mesh(g,m);glow.name='Bandstand light pools';this.parent.add(glow);
  }
}
