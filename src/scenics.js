import * as T from '../vendor/three.module.min.js';
import {Figure as Facets} from './menagerie.js?v=54';

// The park animals retain their faceted hides. In the works, shade a swept
// tube across its seam without rounding its end caps or the adjacent boxes.
export class Figure extends Facets {
  bands=[];
  join(c,a,b){
    if(a.length>=6)this.bands.push(this.xyz.length/3,a.length);
    super.join(c,a,b);
  }
  rod(c,p,q,r,end=r,n=7){
    const radius=Math.max(r,end);
    super.rod(c,p,q,r,end,Math.max(n,radius>1?32:radius>.36?20:radius>.12?12:7));
  }
  finish(){
    const parent=super.finish(),normal=parent.children.at(-1).geometry.attributes.normal;
    const a=normal.array,vec=new T.Vector3(),adj=new T.Vector3();
    for(let i=0;i<this.bands.length;i+=2){
      const start=this.bands[i],n=this.bands[i+1];
      for(let j=0;j<n;j++){
        const b=start+6*j,k=start+6*((j+n-1)%n);
        vec.fromBufferAttribute(normal,b).add(adj.fromBufferAttribute(normal,k+4)).normalize();
        for(const v of [b,b+1,b+3,k+2,k+4,k+5])vec.toArray(a,3*v);
      }
    }
    for(const ball of this.balls||[]){
      const [base,last,x,y,z,w,h,d]=ball;
      for(let j=base;j<last;j+=3){
        vec.set((this.xyz[j]-x)/(w*w),(this.xyz[j+1]-y)/(h*h),(this.xyz[j+2]-z)/(d*d));
        vec.normalize().negate().toArray(a,j);
      }
    }
    return parent;
  }
}
// One uninterrupted tube. No coincident end caps at each elbow.
export function hose(f,colors,r,via,n=28){
  const loop=via[0].every((v,i)=>v===via.at(-1)[i]);
  const path=new T.CatmullRomCurve3((loop?via.slice(0,-1):via).map(p=>new T.Vector3(...p)),loop);
  const frames=path.computeFrenetFrames(n,loop);
  const sides=r>.48?16:r>.16?12:8;
  let prev;
  for(let i=0;i<=n;i++){
    const p=path.getPointAt(i/n);
    const ring=Array.from({length:sides},(_,j)=>p.clone().addScaledVector(frames.normals[i],r*cos(j*tau/sides))
      .addScaledVector(frames.binormals[i],r*sin(j*tau/sides)).toArray());
    if(prev)f.join(colors[(i-1)%colors.length],prev,ring);
    prev=ring;
  }
}
export {checks,coin,ribbon,floorShade} from './midway.js?v=32.10';
export {performer} from './performers.js?v=54';
export const {sin,cos,PI}=Math, tau=2*PI, sides=[-1,1];
export const navy=0x11283d,ink=0x0c182c,petrol=0x14595c,sea=0x278983,foam=0x90cec1,
  red=0xce3c32,wine=0x832634,salmon=0xec947b,cream=0xffefd3,lemon=0xf6bc46,
  nickel=0x85a0a9,ivory=0xe4e2c9,bronze=0xac7044,light=0xffdb8d;
const lamps=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
export function group(parent,x=0,y=0,z=0,yaw=0){
  const g=new T.Group();g.position.set(x,y,z);g.rotation.y=yaw;parent.add(g);return g;
}
// The opaque shade masks the centre of each soft disc. All shades in
// one lighting batch share a shader and a single draw call.
const halo=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{height:{value:1}},
  vertexShader:`
    attribute float radius;
    uniform float height;
    varying float alpha;
    void main(){
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      float px=height*projectionMatrix[1][1]*length(modelViewMatrix[0].xyz)*radius/max(.01,gl_Position.w);
      gl_PointSize=clamp(4.2*px,1.,220.);
      alpha=.32*smoothstep(.8,3.,px);
    }`,
  fragmentShader:`
    varying float alpha;
    void main(){
      vec2 uv=2.*gl_PointCoord-1.;
      gl_FragColor=vec4(1.,.79,.41,alpha*max(0.,exp(-4.7*dot(uv,uv))-.01));
    }`
});
export function lampGlow(parent,bulbs){
  if(!bulbs.length)return;
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(bulbs.flatMap(([x,y,z])=>[x,y,z]),3));
  geometry.setAttribute('radius',new T.Float32BufferAttribute(bulbs.map(b=>b[3]),1));
  const light=new T.Points(geometry,halo);
  light.name='Opal glow';
  light.onBeforeRender=renderer=>{halo.uniforms.height.value=renderer.domElement.height;};
  parent.add(light);
}
export function finish(f,l){
  if(f.xyz.length)f.finish();
  if(l?.xyz.length){
    const parent=l.finish();
    parent.children.at(-1).material=lamps;
    if(!l.balls?.length)return;
    let root=parent;
    while(root&&!root.userData.warmLamps)root=root.parent;
    if(root)lampGlow(parent,l.balls.filter(b=>b[5]>=.055&&b[6]<2.25*b[5]&&b[7]>.45*b[5]).map(b=>b.slice(2,6)));
  }
}
// Close a batch at a natural room or rail boundary so dense meshes can
// prepare their normals and release the construction arrays between frames.
export function flush(f,l){
  finish(f,l);
  for(const part of [f,l])if(part){
    part.xyz=[];part.rgb=[];part.bands=[];part.balls=[];
  }
}
export function drum(f,c,x,y,z,r,h,top=r,n=24){
  f.rod(c,[x,y,z],[x,y+h,z],r,top,n);
}
// Latitude bands. Use for domes without smoothing the rest of the batch.
export function oval(f,c,x,y,z,w,h=w,d=w,n=12,m=7,start=-PI/2,stop=PI/2){
  const base=f.xyz.length,size=Math.max(w,h,d);
  if(size>.39){n=Math.max(n,size>1.32?32:18);m=Math.max(m,Math.ceil((stop-start)*3.6));}
  let prev;
  for(let j=0;j<=m;j++){
    const a=start+j*(stop-start)/m,b=cos(a),ring=[];
    for(let i=0;i<n;i++)ring.push([x+w*b*sin(i*tau/n),y+h*sin(a),z+d*b*cos(i*tau/n)]);
    if(prev)f.join(c,prev,ring);prev=ring;
  }
  (f.balls??=[]).push([base,f.xyz.length,x,y,z,w,h,d]);
}
export function arch(f,colors,x,y,z,r,thick,d,n=30){
  let prev;
  for(let i=0;i<=n;i++){
    const a=PI*i/n;
    const p=(t,v)=>[x+cos(a)*t,y+sin(a)*t,z+v];
    const ring=[p(r,-d/2),p(r,d/2),p(r+thick,d/2),p(r+thick,-d/2)];
    if(prev)f.join(colors[(i-1)%colors.length],prev,ring);
    prev=ring;
  }
}
// Cut gores with a rolled scalloped hem. Each seam follows a curved rib.
export function parasol(f,x,y,z,r,h,tint=red,n=16){
  const at=(a,u,v)=>[x+r*u*sin(a),y+v,z+r*u*cos(a)];
  for(let j=0;j<n;j++){
    const c=j%2?cream:tint;
    for(let k=0;k<6;k++){
      const edge=(i,u)=>at((j+i/6)*tau/n,u,h*(1-u)**1.33+.044*sin(i*PI/6)*u);
      for(let m=0;m<4;m++){
        const a=edge(k,m/4),b=edge(k+1,m/4),p=edge(k,(m+1)/4),q=edge(k+1,(m+1)/4);
        f.tri(c,a,p,q);if(m)f.tri(c,a,q,b);
      }
      const hem=i=>at((j+i/6)*tau/n,1,-r*(.033+.092*sin(i*PI/6)));
      f.tri(c,edge(k,1),edge(k+1,1),hem(k));
      f.tri(c,hem(k),hem(k+1),edge(k+1,1));
      f.rod(bronze,hem(k),hem(k+1),.025,.025,5);
    }
    const a=j*tau/n;
    f.rod(bronze,at(a,.035,-.44),at(a,.994,-.038),.034);
  }
  drum(f,bronze,x,y-.5,z,.072,h+.78);
  oval(f,lemon,x,y+h+.33,z,r*.049);
}
export function panel(parent,x,y,z,w,h,a,draw,resolution=768){
  const cv=document.createElement('canvas');cv.width=resolution;cv.height=Math.round(resolution*h/w);
  draw(cv.getContext('2d'),cv.width,cv.height);
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
  mesh.position.set(x,y,z);mesh.rotation.y=a;mesh.userData.visitPanel=true;parent.add(mesh);
  return mesh;
}
export function sign(parent,text,x,y,z,w,h,a=0,bg='#122b40',fg='#ffebbc'){
  return panel(parent,x,y,z,w,h,a,(ctx,W,H)=>{
    ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
    ctx.strokeStyle=fg;ctx.lineWidth=Math.max(1,H*.015);ctx.strokeRect(6,5,W-12,H-10);
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=fg;
    ctx.font='bold '+Math.floor(.59*H)+'px Arial';
    ctx.fillText(text,W/2,H*.54,W*.9);
  });
}
export function rail(f,x,y,z,u,v,h=1.18){
  const count=Math.ceil(Math.hypot(u-x,v-z)/2.25);
  for(let i=0;i<=count;i++){
    const a=x+(u-x)*i/count,b=z+(v-z)*i/count;
    drum(f,bronze,a,y,b,.052,h,.052,6);
  }
  for(const k of [.21,.52,1])f.rod(k===1?lemon:nickel,[x,y+h*k,z],[u,y+h*k,v],k===1?.073:.04);
}
export function lamp(f,l,x,y,z,s=1){
  drum(f,bronze,x,y-.12,z,.082*s,.12,.082*s,8);
  drum(f,petrol,x,y-.33*s,z,.57*s,.24*s,.18*s,14);
  oval(l,0xffebbc,x,y-.38*s,z,.45*s,.28*s,.45*s,12,5,-PI/2,0);
}
export function palm(f,x,z,s=1){
  drum(f,wine,x,.04,z,.48*s,.79*s,.62*s,10);
  drum(f,cream,x,.76*s,z,.651*s,.11*s,.65*s,10);
  drum(f,navy,x,.87*s,z,.56*s,.04*s,.56*s,10);
  for(let i=0;i<11;i++){
    const a=i*2.4,r=s*(.71+.43*sin(i*1.7)),y=s*(1.53+.59*cos(i*1.7));
    const c=[0x256456,0x448c61,0x78ab55,0x326e59][i%4];
    const at=(t,l,h)=>[x+t*r*sin(a)+l*s*cos(a),h,z+t*r*cos(a)-l*s*sin(a)];
    const b=at(0,0,.83*s),mid=at(.64,0,.89*s+y),end=at(1,0,.56*s+y);
    for(const j of sides){
      const edge=at(.58,j*.19,.79*s+y);
      f.tri(c,b,edge,mid);f.tri(c,mid,edge,end);
    }
  }
}
