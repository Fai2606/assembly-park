import {brow,throatNormals,walkingNose} from './elephant-nose.js';
import {bearFace} from './bear-shape.js';
import {neighbours} from './neighbours.js?v=67.1';
import {softenCoat,softness} from './coat.js?v=42.5';
import * as T from '../vendor/three.module.min.js';
import { mergeVertices } from '../vendor/BufferGeometryUtils.js';
import {giantPatrol} from './giant.js';
import { bubbleBlower } from './bubbles.js?v=22';

// Local +Z is the front of each figure. Colour lives in the mesh so a whole
// figure, including the painted details, uses one material and one draw.
const pigment = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
export const naturalCoat=pigment.clone();
naturalCoat.defines={ANIMAL_HIDE:1};
const ink=0x272422, chalk=0xfff9e5, coral=0xe9624d, gold=0xffbb41,
  lagoon=0x3fb097, blue=0x4288bd, green=0x54a63a, cocoa=0x704535;
const sides = [-1, 1];
const colors = new Map(), circles = new Map();
const vector = a => new T.Vector3(...a);
function rgbOf(color) {
  if(!colors.has(color))colors.set(color,new T.Color(color).toArray());
  return colors.get(color);
}
function unitCircle(n) {
  if(!circles.has(n)){
    circles.set(n,Array.from({length:n},(_,i)=>[Math.cos(2*Math.PI*i/n),Math.sin(2*Math.PI*i/n)]));
  }
  return circles.get(n);
}
function group(parent,x=0,y=0,z=0) {
  const g = new T.Group();
  g.position.set(x,y,z);
  parent.add(g);
  return g;
}

export class Figure {
  constructor(parent) {
    this.parent = parent;
    this.xyz = [];
    this.rgb = [];
  }
  tri(color,a,b,c) {
    const rgb=rgbOf(color);
    if(this.indices){
      const v=this.xyz.length/3;
      this.indices.push(v,v+1,v+2);
    }
    // Avoid allocating argument arrays per facet on every procedural model.
    this.xyz.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);
    const r=rgb[0],g=rgb[1],blue=rgb[2];
    this.rgb.push(r,g,blue,r,g,blue,r,g,blue);
  }
  join(c,a,b) {
    for (let i=0; i<a.length; i++) {
      const j=(i+1)%a.length;
      this.tri(c,a[i],b[i],b[j]);
      this.tri(c,a[i],b[j],a[j]);
    }
  }
  // Horizontal octagons in increasing height, with independent depth and
  // offset. The broken planes form a cheek, a rump or a shoulder in profile.
  form(color,x,y,z,profile,cut=.24,cap=color) {
    let base;
    for (const [dy,w,d,dz=0,dx=0,tint=color] of profile) {
      const a=w/2,b=d/2,l=a*(1-cut),k=b*(1-cut);
      const ring=[[-l,b],[-a,k],[-a,-k],[-l,-b],[l,-b],[a,-k],[a,k],[l,b]]
        .map(([u,v])=>[x+dx+u,y+dy,z+dz+v]);
      if(base) this.join(tint,base,ring);
      else for(let i=1;i<7;i++) this.tri(color,ring[0],ring[i],ring[i+1]);
      base=ring;
    }
    for(let i=1;i<7;i++) this.tri(cap,base[0],base[i+1],base[i]);
  }
  block(c,x,y,z,w,h,d,cut=.18) {
    const r=Math.min(w,h,d)*cut*.5;
    this.form(c,x,y,z,[[-h/2,w-r*2,d-r*2],[-h/2+r,w,d],[h/2-r,w,d],[h/2,w-r*2,d-r*2]],cut);
  }
  box(c,x,y,z,w,h,d) {
    const a=w*.5,b=d*.5;
    const face=h=>[[x-a,h,z+b],[x-a,h,z-b],[x+a,h,z-b],[x+a,h,z+b]];
    const bot=face(y-h/2),top=face(y+h/2);
    this.join(c,bot,top);
    this.tri(c,bot[0],bot[1],bot[2]);this.tri(c,bot[0],bot[2],bot[3]);
    this.tri(c,top[0],top[2],top[1]);this.tri(c,top[0],top[3],top[2]);
  }
  // Successive sections through the hips, ribs, withers and muzzle.
  // Each station specifies forward position, underside, back height and width.
  outline(c, sections, cut=.29, front=c) {
    let prev;
    for (const [z,lo,hi,w,tint=c] of sections) {
      const r=w*.5, f=r*(1-cut), h=(hi-lo)*cut*.5;
      const ring=[[-f,lo],[-r,lo+h],[-r,hi-h],[-f,hi],[f,hi],[r,hi-h],[r,lo+h],[f,lo]].map(([x,y])=>[x,y,z]);
      if(prev) this.join(tint,prev,ring);
      else for(let i=1;i<7;i++)this.tri(c,ring[0],ring[i],ring[i+1]);
      prev=ring;
    }
    for(let i=1;i<7;i++)this.tri(front,prev[0],prev[i+1],prev[i]);
  }
  eye(s,x,y,z,r) {
    this.rod(0x211f1a,[s*(x-r),y,z],[s*(x+r*.28),y,z],r,r,9);
  }
  rod(c,p,q,r,end=r,n=7) {
    const u=vector(p),v=vector(q),t=v.clone().sub(u).normalize();
    const e=new T.Vector3(0,0,1);
    if(Math.abs(t.z)>.92)e.set(0,1,0);
    const a=t.clone().cross(e).normalize(),b=a.clone().cross(t);
    const circle=unitCircle(n);
    const lo=[],hi=[];
    for(let i=0;i<circle.length;i++){
      const x=circle[i][0],y=circle[i][1],dx=a.x*x+b.x*y,dy=a.y*x+b.y*y,dz=a.z*x+b.z*y;
      lo.push([u.x+dx*r,u.y+dy*r,u.z+dz*r]);
      hi.push([v.x+dx*end,v.y+dy*end,v.z+dz*end]);
    }
    this.join(c,lo,hi);
    for(let i=1;i<n-1;i++) {
      this.tri(c,lo[0],lo[i],lo[i+1]);
      this.tri(c,hi[0],hi[i+1],hi[i]);
    }
  }
  // Oval sections along the spine (+Z), or up a curving neck (+Y).
  plumage(color,sections,upright=false,n=12) {
    this.smooth=true;
    let prev;
    for(const [along,offset,rx,radius,x=0] of sections){
      const ring=Array.from({length:n},(_,i)=>{
        const a=i*2*Math.PI/n,u=x+rx*Math.cos(a),v=radius*Math.sin(a);
        return upright?[u,along,offset+v]:[u,offset-v,along];
      });
      if(prev)this.join(color,prev,ring);
      else for(let i=1;i<n-1;i++)this.tri(color,ring[0],ring[i],ring[i+1]);
      prev=ring;
    }
    for(let i=1;i<n-1;i++)this.tri(color,prev[0],prev[i+1],prev[i]);
  }
  // Contours share their corner indices around the seam. A ring has n points
  // and no duplicate at 2π. Leave hard-edged accessories in the same draw.
  surface(color,n,rows,sample,ends=[0,1],skip) {
    const base=this.xyz.length/3;
    const ix=this.indices??=Array.from({length:base},(_,i)=>i);
    const tint=typeof color==='function';
    const rgb=tint?null:rgbOf(color);
    const paint=tint?(row,u,v)=>{
      const c=color(row,u,v);
      return typeof c==='number'?rgbOf(c):c;
    }:null;
    const circle=unitCircle(n);
    for(let j=0;j<rows.length;j++){
      const first=base+j*n;
      for(let i=0;i<n;i++){
        const [u,v]=circle[i];
        this.xyz.push(...sample(rows[j],u,v,i));
        this.rgb.push(...(tint?paint(rows[j],u,v):rgb));
        if(j&&!skip?.(j,i)){
          const a=first+i,b=first+(i+1)%n;
          ix.push(a-n,a,b,a-n,b,b-n);
        }
      }
    }
    // Centre fans keep a flat end (sole, nose, horn tip) symmetrical.
    // Embedded joints can omit the end fans inside the adjoining mesh.
    for(const end of ends){
      const k=base+end*(rows.length-1)*n,center=this.xyz.length/3;
      this.xyz.push(...sample(rows[end?rows.length-1:0],0,0));
      this.rgb.push(...(tint?paint(rows[end?rows.length-1:0],0,0):rgb));
      for(let i=0;i<n;i++){
        const a=k+i,b=k+(i+1)%n;
        if(end)ix.push(center,b,a);else ix.push(center,a,b);
      }
    }
  }
  // Along the spine: Z, belly, back, full width, lateral displacement.
  barrel(color,rows,n=12,ends,skip) {
    this.surface(color,n,rows,([z,lo,hi,w,x=0],u,v)=>[x+w*.5*u,(lo+hi-(hi-lo)*v)*.5,z],ends,skip);
  }
  // Replace two patches of the cheek with coloured rings in the same
  // surface. Eyes follow the taper of the muzzle, even in profile.
  face(color,rows,n,{row,y,h,d,rim,iris=0x201a17,pupil=.75,glint=false,ends,opening,brow}){
    const base=this.xyz.length/3;
    const skip=(j,i)=>(j===row||j===row+1)&&(i%(n/2)===0||(i+1)%(n/2)===0);
    this.barrel(color,rows,n,ends,opening?(j,i)=>skip(j,i)||opening(j,i):skip);
    // Unrimmed dot eyes can share one vertex with each edge of the socket.
    // Keep the extra samples only on models with a separate iris or glint.
    const count=rim==null?8:16;
    const [z,lo,hi,w]=rows[row],ix=this.indices,ring=unitCircle(count);
    const skin=typeof color==='function'?color(rows[row],1,0):color;
    const layers=rim==null?[[1,skin],[.868,iris]]:[[1,skin],[.94,rim],
      [pupil+.045,rim],[pupil,iris]];
    if(glint)layers.push([.17,iris,.31],[.117,0xfff6df,.31]);
    for(const s of sides){
      const at=(j,i)=>base+(row+j)*n+((s<0?n/2:0)+n+i)%n;
      const edge=[at(0,-1),at(1,-1),at(1,0),at(1,1),at(0,1),at(-1,1),at(-1,0),at(-1,-1)];
      const start=this.xyz.length/3;
      const point=(u,v)=>{
        const [end,bottom,top,width]=rows[row+(v<0?-1:1)],t=d*v/(end-z);
        const low=lo+(bottom-lo)*t,high=hi+(top-hi)*t;
        const height=y+h*u,q=(2*height-low-high)/(high-low);
        // Keep the small eyes upright on a steeply sloped brow.
        const widthAtY=(w+(width-w)*t)*.5*Math.sqrt(1-q*q);
        const lift=brow!=null&&Math.abs(u)<=1?.35*(height-y):0;
        return [s*(widthAtY+lift),height,z+d*v];
      };
      // Slide the upper socket edge up the same ellipse to clear a high eye.
      if(brow!=null)this.xyz.splice(3*at(0,-s),3,...point((brow-y)/h,0));
      for(const [r,tint,shift=0] of layers){
        const first=this.xyz.length/3;
        for(const [u,v] of ring){
          this.xyz.push(...point(s*r*u+shift,r*v+shift));
          this.rgb.push(...rgbOf(tint));
        }
        if(first===start)continue;
        for(let i=0;i<count;i++){
          const a=first+i,b=first+(i+1)%count;
          ix.push(a-count,b-count,b,a-count,b,a);
        }
      }
      // A sloping brow can make either diagonal of the cheek quad fold
      // across the eye. Choose the split with the larger signed area.
      const p=this.xyz;
      const area=(a,b,c)=>s*((p[3*b+1]-p[3*a+1])*(p[3*c+2]-p[3*a+2])
        -(p[3*b+2]-p[3*a+2])*(p[3*c+1]-p[3*a+1]));
      for(let k=0;k<8;k++){
        const a=edge[k],b=edge[(k+1)%8],c=start+k*count/8,e=start+((k+1)%8)*count/8;
        if(count===16)ix.push(a,b,c+1,a,c+1,c,b,e,c+1);
        else if(Math.min(area(a,b,c),area(b,e,c))>Math.min(area(a,b,e),area(a,e,c)))ix.push(a,b,c,b,e,c);
        else ix.push(a,b,e,a,e,c);
      }
      const center=at(0,0),end=this.xyz.length/3-count;
      const offset=glint?.31:0;
      this.xyz.splice(center*3,3,...point(offset,offset));
      this.rgb.splice(center*3,3,...rgbOf(layers.at(-1)[1]));
      for(let i=0;i<count;i++)ix.push(end+i,end+(i+1)%count,center);
    }
  }
  // Upright rings: height, centre Z, X radius, Z radius, centre X.
  upright(color,rows,n=10,ends) {
    this.surface(color,n,rows,([y,z,w,d,x=0],u,v)=>[x+u*w,y,z+v*d],ends);
  }
  // Tapered horns, tusks and tails. Transport the first axis round each bend.
  sweep(color,path,n=7) {
    const axis=new T.Vector3(1,0,0),dir=new T.Vector3();
    const rings=path.map((row,i)=>{
      dir.fromArray(path[Math.min(i+1,path.length-1)]).sub(vector(path[Math.max(0,i-1)])).normalize();
      if(Math.abs(dir.dot(axis))>.97){
        if(Math.abs(dir.y)>.9)axis.set(1,0,0);else axis.set(0,1,0);
      }
      axis.addScaledVector(dir,-dir.dot(axis)).normalize();
      return [row,axis.clone(),axis.clone().cross(dir)];
    });
    this.surface(color,n,rings,([[x,y,z,r],a,b],u,v)=>[
      x+r*(a.x*u+b.x*v),y+r*(a.y*u+b.y*v),z+r*(a.z*u+b.z*v)]);
  }
  finish(coat,{weld=this.smooth&&!this.indices}={}) {
    let geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(this.xyz,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(this.rgb,3));
    if(coat==='zebra'||coat==='cow'||coat==='leopard'){
      // Retain the same coordinates across moving joints and static batches.
      geometry.setAttribute('hidePosition',geometry.attributes.position.clone());
    }else if(coat) {
      const uv=[];
      for(let i=0;i<this.xyz.length;i+=3){
        const [x,y,z]=[this.xyz[i],this.xyz[i+1],this.xyz[i+2]];
        uv.push(.5+z*.32+x*.08,y*.218+x*.115);
      }
      geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    }
    // Only weld matching positions and colours. Animated figures rely on stable vertex ranges.
    if(this.indices)geometry.setIndex(this.indices);
    if(weld)geometry=mergeVertices(geometry);
    geometry.computeVertexNormals();
    this.shapeNormals?.(geometry.attributes);
    this.parent.add(new T.Mesh(geometry,coat?coats[coat]:pigment));
    return this.parent;
  }
}


// Continuous hide patterns cover adjacent facets, including the animal's back.
function giraffeHide() {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const c=canvas.getContext('2d');
  c.fillStyle='#f2cf86';
  c.fillRect(0,0,512,512);
  c.fillStyle='#97592f';
  // Rounded, individually varied patches, with the same offsets on
  // both sides of the tile seam. Leave honey-coloured space between.
  for(let j=0;j<=16;j++)for(let i=-1;i<=11;i++){
    const seed=((j%16)*11+(i+11)%11)*2.39996;
    const x=(i+(j%2)*.5)*512/11+2.2*Math.sin(seed);
    const y=j*32+1.6*Math.cos(4.2*seed);
    const edge=[];
    for(let k=0;k<7;k++){
      const a=k*2*Math.PI/7+.27*Math.sin(seed*.51)+.15*Math.cos(seed+k);
      const r=1+.102*Math.sin(seed+3.7*k)+.08*Math.cos(2.18*seed);
      edge.push([x+Math.sin(a)*19.2*r,y+Math.cos(a)*15.47*r]);
    }
    c.beginPath();
    const mid=(a,b)=>[(a[0]+b[0])*.5,(a[1]+b[1])*.5];
    c.moveTo(...mid(edge[6],edge[0]));
    edge.forEach((v,k)=>c.quadraticCurveTo(...v,...mid(v,edge[(k+1)%7])));
    c.fill();
  }
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.anisotropy=4;
  const material=new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide});
  material.defines={ANIMAL_HIDE:1};
  return material;
}
function patternedHide(name,fragment,format='vec3'){
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  material.defines=name==='pig-markings'?{PIG_MARKINGS:1}:name==='zebra-stripes'?{ZEBRA_STRIPES:1}:name==='snow-rosettes'?{SNOW_ROSETTES:1}:{HOLSTEIN_SPOTS:1};
  material.customProgramCacheKey=()=>name;
  material.onBeforeCompile=shader=>{
    shader.vertexShader='attribute '+format+' hidePosition; varying '+format+' hideXYZ;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\n hideXYZ=hidePosition;');
    shader.fragmentShader='varying '+format+' hideXYZ;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>','#include <color_fragment>\n'+fragment);
  };
  return material;
}
// Bend the bars into chevrons around the breast, where a side projection
// would collapse into a patch. Integrate fine stripes at pixel resolution.
const zebraHide=patternedHide('zebra-stripes',`
  float u=hideXYZ.z, v=hideXYZ.y-.45*sqrt(hideXYZ.x*hideXYZ.x+.0009);
  float breast=smoothstep(.28,.815,u);
  float phase=8.12*u+breast*4.35*(v-1.13)+min(v-.68,0.)*5.2;
  phase+=.17*sin(4.7*v+2.6*u)+.061*sin(10.*v-3.62*u);
  float duty=.397+.069*cos(6.*v+3.7*u);
  // Integrate the pulse across one pixel, including distant subpixel bands.
  float width=max(.001,fwidth(phase));
  vec2 edges=phase+.5*duty+vec2(-.5,.5)*width;
  vec2 integral=floor(edges)*duty+min(fract(edges),vec2(duty));
  float ink=mix((integral.y-integral.x)/width,duty,smoothstep(.6,1.4,width));
  diffuseColor.rgb*=mix(vec3(1.),vec3(.043,.038,.034),ink*smoothstep(.25,.72,diffuseColor.r));
`);

// Implicit curves in the resting animal's local space. Warp both flanks
// continuously over the spine, then filter only the edge at screen resolution.
const dairyHide=patternedHide('holstein-spots',`
  // Only the white coat carries ink. Ears, eyes, nose, hooves and hats
  // share those draws, but keep their own vertex colours.
  if(diffuseColor.b>.94){
    vec3 p=hideXYZ;
    vec2 q=vec2(p.z,p.y)+p.x*vec2(.09,-.08);
    q+=.034*sin(q.yx*vec2(14.,10.)+p.x*3.4+q.xy*vec2(3.,2.));
    q+=.015*sin(q.yx*vec2(29.,21.)-q.xy*vec2(9.,13.)+p.x*5.);
    // The black yoke reaches down one shoulder. Leave the brisket white.
    float yoke=q.x-.335-.45*(1.21-q.y);
    float neck=min(yoke,q.y-.84-.66*(q.x-.72));
    vec2 arm=(q-vec2(.431,.885))*vec2(6.18,2.93);
    float shoulder=min(-neck,.097*(dot(arm,arm)-1.));
    vec2 rib=(q-vec2(-.055,1.216))*vec2(3.92,2.45);
    rib.x+=.43*rib.y;
    vec2 flank=(q-vec2(-.315,1.323))*vec2(11.,3.81);
    vec2 rump=(q-vec2(-.866,1.191))*vec2(5.38,3.02);
    vec2 pin=(q-vec2(-.619,1.407))*vec2(10.45,5.32);
    float saddle=.14*(min(dot(rib,rib),dot(flank,flank))-1.);
    float hip=.12*(min(dot(rump,rump),dot(pin,pin))-1.);
    float field=min(shoulder,min(saddle,hip));
    if(p.z>.91){
      // A white blaze, broad at the poll and narrowing along the bridge.
      float blaze=.043+.042*smoothstep(1.34,1.57,p.y)+.009*sin(31.*p.y+5.*p.x);
      float jaw=1.202-.11*smoothstep(.95,1.24,p.z)+.007*sin(47.*p.z);
      float face=max(blaze-abs(p.x),max(jaw-p.y,p.z-1.371+.014*sin(42.*p.y)));
      field=mix(field,face,smoothstep(.92,1.017,p.z));
    }
    float aa=max(.0001,.59*fwidth(field));
    float spot=1.-smoothstep(-aa,aa,field);
    diffuseColor.rgb*=mix(vec3(1.),vec3(.041,.036,.039),spot);
  }else if(hideXYZ.z>1.45){
    // Project both nostrils onto the sloping nose leather in rest space.
    // A separate dark insert would disappear behind the curved tip.
    vec3 nose=vec3(abs(hideXYZ.x),hideXYZ.yz)-vec3(.075,1.118,1.516);
    float x=dot(nose,vec3(.88,.19,-.43))/.031;
    float y=dot(nose.yz,vec2(.91,.41))/.019;
    vec2 opening=vec2(x,y-.36*x+.24*x*x);
    float d=length(opening);
    float aa=max(.001,.55*fwidth(d));
    vec3 shade=mix(vec3(.039,.017,.014),vec3(.125,.045,.036),smoothstep(.36,1.,d));
    diffuseColor.rgb=mix(diffuseColor.rgb,shade,(1.-smoothstep(1.-aa,1.+aa,d))*smoothstep(1.45,1.489,hideXYZ.z));
  }
`);
// Filter the signed distances in pixels. Broad broken rosettes over
// the saddle give way to compact solid markings on the face and limbs.
// The coat coordinates remain attached to the animal as the head turns.
const snowHide=patternedHide('snow-rosettes',`
  vec3 p=hideXYZ;
  float side=sqrt(p.x*p.x+.0004);
  float face=smoothstep(.76,1.05,p.z);
  float limb=1.-smoothstep(.4,.785,p.y);
  float fine=max(face,limb);
  vec2 q=vec2(p.z-.78*side*smoothstep(.82,1.32,p.z)+.56*side*(1.-smoothstep(-.97,-.61,p.z)),
      p.y+.43*(.338-side)*smoothstep(.75,1.29,p.y));
  q+=.048*sin(q.yx*6.+3.*p.x)+.019*sin(q.yx*14.+q.xy*6.)+.009*sin(q.xy*29.+q.yx*14.);
  q*=vec2(6.58,5.91);
  // Stagger repeat centres and distort each ring independently. Use
  // the derivatives before fract() to keep the cell edges invisible.
  float px=length(fwidth(q));
  q.x+=.5*mod(floor(q.y),2.);
  vec2 cell=floor(q);
  vec2 seed=fract(vec2(17.13,27.61)*fract(dot(cell,vec2(.2157,.6131))));
  vec2 d=fract(q)-.5+(seed-.5)*.198;
  d.x+=.19*d.y*(seed.x-.5);
  vec2 oval=d*(.9+.21*seed);
  float r=length(oval);
  float edge=r-(.313+.048*seed.x-.022*sin(21.*d.x+7.*d.y));
  float hollow=length(oval+.097*(seed-.5))-.185-.036*sin(d.y*18.);
  vec2 axis=normalize(seed-.502);
  float split=dot(axis,d)-.165;
  float rosette=max(edge,-hollow);
  rosette=max(rosette,min(split,.039+.082*seed.y-abs(dot(vec2(d.y,-d.x),axis))));
  vec2 small=fract(2.*q+.1)-.5;
  float speck=length(small+.24*(seed-.5))*.5-.093+.028*seed.x;
  float aa=clamp(.45*px,.002,.18);
  float spot=length(fract(q+.5)-.5)-.071;
  float marking=mix(1.-smoothstep(-aa,aa,min(rosette,spot)),1.-smoothstep(-aa,aa,speck),fine);
  marking=mix(marking,.21,smoothstep(.27,.93,px));
  float eyes=length(vec3(side-.18,p.y-1.335,p.z-1.245));
  marking*=smoothstep(.066,.109,eyes);
  float belly=1.-smoothstep(.591,.803,p.y);
  float chin=face*(1.-smoothstep(1.156,1.283,p.y));
  float pale=max(max(max(belly*.41,chin),1.-smoothstep(.13,.28,p.y)),1.-smoothstep(.075,.119,eyes));
  vec3 coat=mix(vec3(.66,.685,.689),vec3(.984,.971,.916),pale);
  coat*=1.-.245*(1.-fine)*(1.-smoothstep(-aa,aa,hollow))*(1.-smoothstep(.22,.65,px));
  diffuseColor.rgb*=mix(coat,vec3(.039,.043,.052),marking*(1.-.71*pale));
`);
const coats={leopard:snowHide,cow:dairyHide,giraffe:giraffeHide(),zebra:zebraHide};

// Keep the shell in body space, even for a moving hoof. Give the gait
// controller the actual front and back reach of the sole at ground level.
function legAt(m,x,z,height,sole,toe,animated=m.parent.userData.striding||m.parent.userData.animal==='walker'){
  if(!animated)return m;
  const hip=group(m.parent,x,height,z);
  Object.assign(hip.userData,{step:Math.sign(x*z),height,sole,toe});
  return new Figure(group(hip,-x,-height,-z));
}

// Sew a leg to a two-by-two opening in a 12-section barrel. Both the
// static and the walking cast use the same shoulder and haunch topology.
// The eight border vertices stay in body space while the ankle rolls.
function legSockets(rear,fore){
  return (j,i)=>(j===rear||j===rear+1||j===fore||j===fore+1)&&(i<2||i===4||i===5);
}
function joinLimb(body,leg,s,station,seams,colour,rings,sample,fade){
  const rim=[[0,0],[1,0],[1,1],[1,2],[0,2],[-1,2],[-1,1],[-1,0]]
    .map(([j,i])=>12*(station+j)+(s>0?i:6-i));
  const top=leg.xyz.length/3+8*rings.length;
  leg.surface(colour,8,[...rings,null],(row,u,v,i)=>{
    const j=rim[s>0?i:(12-i)%8];
    if(row){
      const pos=sample(row,u,v);
      // Interpolate toward the corresponding skin vertex as the leg
      // spreads onto the abdomen. This also follows the slope of the back.
      if(row===rings.at(-1)){
        const inner=sample(rings.at(-2),u,v),full=T.MathUtils.smoothstep(s*u,-.68,.92);
        for(let k=0;k<3;k++){
          const anchor=body.xyz[3*j+k];
          pos[k]=T.MathUtils.lerp(T.MathUtils.lerp(inner[k],anchor,.47),
            T.MathUtils.lerp(pos[k],anchor,.4),full);
        }
      }
      return pos;
    }
    seams.push([leg,top+i,j]);
    return body.xyz.slice(3*j,3*j+3);
  },[]);
  if(leg!==body){
    Object.assign(leg.parent.parent.userData,{rim:top,fade});
    leg.finish();
  }
}
function joinNormals(body,seams,head){
  body.shapeNormals=({normal:n})=>{
    const a=new T.Vector3(),b=new T.Vector3(),joins=new Map();
    for(const [part,i,j] of seams){
      if(!joins.has(j))joins.set(j,[[n,j]]);
      joins.get(j).push([part===body?n:part.parent.children[0].geometry.attributes.normal,i]);
    }
    for(const vertices of joins.values()){
      a.setScalar(0);
      for(const [normal,i] of vertices)a.add(b.fromBufferAttribute(normal,i));
      a.normalize();
      for(const [normal,i] of vertices)normal.setXYZ(i,a.x,a.y,a.z);
    }
    if(head)bindCollar(head.parent.parent,head.parent.children[0].geometry);
  };
}

// A dark, fine-boned shank below a heavier fleece. Its lower edge rises
// toward the flank, leaving the hock free on the return stroke.
function sheepLeg(m,coat,s,fore,seams){
  const x=s*.193,z=fore?.436:-.467;
  const stride=.05*s*(fore?1:-1),foot=z+stride;
  const w=.05,d=.066;
  const leg=legAt(m,x,z,.403,stride+.019,d*Math.sqrt(3)/2);
  leg.upright(ink,[[0,foot+.019,w,d,x],[.03,foot+.019,w,d,x],
    [.068,foot,.73*w,.67*d,x]],6,[0]);
  const shin=fore?-.017:-.059,k=fore?.113:.138;
  const lower=rgbOf(coat),upper=rgbOf(0xfff9e8);
  joinLimb(m,leg,s,fore?7:2,seams,row=>!row||row[0]>.25?upper:lower,[
    [.058,foot,.037,.043,0],[.112,foot-.016,.038,.048,0],
    [.197,z+shin+stride*.65,.048,.062,0],[.247,z+shin+stride*.4,.055,.068,.009],
    [.267,z-(fore?.021:.002)+stride*.15,k*.68,k*.799,.019],
    [.361,z-(fore?.017:0),k*1.12,k*1.24,.08]
  ],([y,cz,w,d,r],u,v)=>[x+u*w,y+r*u*s,cz+d*v],[.136,.436]);
}
// Accessories use the host's local coordinates so that a turn, bow or
// tumble carries the cloth along with the joint it dresses.
const paradeBlue=0x174ab3,paradeRed=0xda223e;
function partyCap(head,y,z,r,stripe=paradeBlue,tilt=0){
  const point=(x,h,d)=>[x,y+h*Math.cos(tilt)-d*Math.sin(tilt),z+h*Math.sin(tilt)+d*Math.cos(tilt)];
  const tip=point(0,2.66*r,-.32*r);
  const edge=i=>point(r*Math.sin(i*Math.PI/5),0,r*Math.cos(i*Math.PI/5));
  for(let i=0;i<10;i++)head.tri(i%2?chalk:stripe,edge(i),edge(i+1),tip);
  head.rod(stripe,point(0,-.17*r,0),point(0,.08*r,0),1.07*r,r,10);
  head.block(gold,0,tip[1],tip[2],r*.57,r*.57,r*.57,.54);
}
function frill(m,y,z,r,ink=paradeBlue){
  const edge=(i,t)=>{
    const a=i*Math.PI/8,d=r*(.69+t*.59);
    return [d*Math.sin(a),y-r*t*(.49+.29*(i%2)),z+d*Math.cos(a)];
  };
  for(let i=0;i<16;i++){
    const a=edge(i,0),b=edge(i+1,0),c=edge(i,1),d=edge(i+1,1);
    m.tri(i%2?ink:chalk,a,b,c);m.tri(i%2?ink:chalk,c,b,d);
  }
  m.rod(ink,[0,y-.085*r,z],[0,y+.11*r,z],r*.84,r*.77,16);
}
// Lower legs are lean even on the heavier animals. The hock points back,
// the stifle points forward and the thigh tapers into the rounded rump.
// The gait controller pivots the whole limb inside the shoulder or hip.
function limb(m,c,x,z,h,w,rear,stride,thigh,slender=false){
  const root=m.parent,ankle=z+stride,foot=.55*w,tip=.675*w;
  m=legAt(m,x,z,h*.81,stride+.14*w,tip*Math.sqrt(3)/2);
  const hoofHeight=h*(slender?.059:.074);
  m.upright(ink,[[0,ankle+.14*w,foot,tip,x],[hoofHeight*.27,ankle+.14*w,foot,tip,x],
    [hoofHeight,ankle,.39*w,.43*w,x]],6);
  const bend=rear?-1:slender?-.24:.24;
  const profile=[
    [hoofHeight*.79,ankle,.35*w,.385*w,x],
    [.128*h,ankle-.22*w,.405*w,.44*w,x],
    [.17*h,ankle-.18*w,.32*w,.326*w,x],
    [.368*h,z+stride*.62+bend*.066*h,.326*w,.381*w,x],
    [.432*h,z+stride*.55+bend*.063*h,.412*w,.465*w,x],
    [.507*h,z+stride*.47+bend*.041*h,.445*w,.536*w,x],
    // The diagonal from the stifle to the point of the buttock needs
    // to stay visible in profile as well as from behind a walking animal.
    ...(rear?[
      [.626*h,z+.054*h,thigh*.803,thigh*1.14,x*1.018],
      [.738*h,z+.04*h,thigh,thigh*1.536,x*1.065],
      [.852*h,z-.015*h,thigh*1.055,thigh*1.44,x],
      [h,z-.021*h,thigh*.596,thigh*.835,x*.7]
    ]:[
      [.648*h,z-(slender?.031:bend*.038)*h,.74*thigh,thigh*1.05,x*.98],
      [.755*h,z-bend*.034*h,thigh,thigh*1.49,x*.936],
      [.874*h,z+.016*h,thigh*.985,thigh*1.31,x*.856],
      [h,z+.014*h,thigh*.58,thigh*.79,x*.68]
    ])
  ];
  if(slender)profile.splice(2,1);
  m.upright(c,profile,slender?6:8);
  if(m.parent!==root)m.finish(root.name==='zebra'?'zebra':null);
}
// A small domed eye or nostril which stays visible in three-quarter view.
function bead(m,c,x,y,z,r,d=r){
  m.upright(c,[[y-r*.875,z,r*.48,d*.48,x],[y-r*.31,z,r,d,x],
    [y+r*.31,z,r,d,x],[y+r*.875,z,r*.48,d*.48,x]],6);
}
function saddleCloth(m,back){
  // Match the upper half of the 12-sided barrel, then hang straight down.
  const edge=z=>{
    const i=back.findIndex(k=>k[0]>=z),a=back[i-1],b=back[i];
    const [,lo,hi,w]=a.map((v,k)=>T.MathUtils.lerp(v,b[k],(z-a[0])/(b[0]-a[0])));
    // Flare the bottom corners clear of the moving thigh and shoulder.
    const flare=.044*T.MathUtils.smoothstep(Math.abs(z+.054),.125,.284);
    return Array.from({length:7},(_,j)=>{
      const t=j*Math.PI/6;
      return [-(w*.5+.026+flare*Math.cos(t)**2)*Math.cos(t),
        (lo+hi)*.5+(hi-lo+.046)*.5*Math.sin(t),z];
    });
  };
  let a=edge(-.342);
  for(let i=1;i<=6;i++){
    const b=edge(-.342+i*.096);
    for(let j=0;j<6;j++){
      m.tri(paradeBlue,a[j],b[j],a[j+1]);
      m.tri(paradeBlue,a[j+1],b[j],b[j+1]);
    }
    for(const k of [0,6]){
      const e=[a[k][0],.992,a[k][2]],f=[b[k][0],.992,b[k][2]];
      const tip=[(e[0]+f[0])/2,1.079,(e[2]+f[2])/2];
      m.tri(paradeBlue,e,a[k],tip);m.tri(paradeBlue,a[k],b[k],tip);m.tri(paradeBlue,b[k],f,tip);
      m.tri(i%2?chalk:gold,e,f,tip);
      m.rod(gold,e,f,.012,.012,5);
      m.rod(paradeBlue,e,[e[0],e[1]-.077,e[2]],.012,.022,4);
    }
    a=b;
  }
}
function horse(m,move,zebra=false) {
  const bay=zebra?chalk:0x975636,mane=zebra?0x282626:0x382b27;
  const coat=zebra?new Figure(m.parent):m;
  const back=[[-.977,1.028,1.287,.237],[-.918,.873,1.425,.501],[-.783,.801,1.512,.653],
    [-.589,.812,1.532,.696],[-.364,.785,1.477,.686],[-.153,.732,1.444,.717],
    [.073,.731,1.459,.759],[.302,.779,1.523,.731],[.531,.796,1.577,.65],
    [.715,.83,1.49,.574],[.82,.931,1.351,.398],[.873,1.07,1.26,.18]];
  if(zebra)for(const row of back){row[1]-=.061;row[3]*=1.075;}
  coat.barrel(bay,back);
  if(move.dressed)saddleCloth(m,back);
  const neck=move.watch([0,1.37,.55],.33),head=move.watch([0,1.91,.94],.67,neck);
  const thick=zebra?1.16:1;
  neck.upright(bay,[[1.058,.55,.27,.288],[1.315,.533,.281,.329],[1.55,.568,.224*thick,.28],
    [1.759,.676,.163*thick,.235],[1.921,.819,.133*thick,.211],[2.007,.925,.115,.143]]);
  const crest=zebra?new Figure(neck.parent):neck;
  crest.barrel(mane,zebra?
    [[.127,1.407,1.546,.074],[.323,1.461,1.794,.13],[.553,1.712,2.015,.125],
     [.79,1.844,2.129,.123],[.948,1.967,2.126,.082],[.988,1.989,2.054,.046]]:
    [[.132,1.434,1.508,.066],[.31,1.448,1.651,.146],[.473,1.59,1.83,.14],
     [.676,1.788,2.014,.13],[.882,1.923,2.086,.126],[1.04,1.946,2.033,.086]],6);
  head.face(bay,[[.79,1.825,1.979,.184],[.91,1.759,2.05,.317],[1.003,1.707,2.056,.36],
    [1.098,1.712,1.985,.33],[1.195,1.713,1.89,.254],[1.333,1.626,1.782,.193],
    [1.383,1.613,1.736,.17]],10,
    {row:3,y:1.877,h:.024,d:.024,iris:0x171618});
  head.barrel(mane,[[1.305,1.632,1.764,.173],[1.36,1.587,1.762,.226],
    [1.437,1.576,1.702,.228],[1.474,1.598,1.677,.147]],8);
  for(const s of sides){
    head.upright(bay,[[1.995,.93,.052,.052,s*.069],[2.084,.932,.055,.066,s*.099],
      [2.19+(zebra?.031:0),.964,.012,.019,s*.14]],6);
    bead(head,0x171618,s*.1,1.68,1.415,.021,.025);
    limb(coat,bay,s*.208,-.676,1.376,.142,true,s*(zebra?.079:-.1)-.019,zebra?.193:.178);
    limb(coat,bay,s*.207,.54,1.365,.133,false,s*(zebra?.069:-.084),zebra?.161:.143);
  }
  if(!zebra && m.parent.scale.x>8){
    const blue=0x244f96;
    for(const s of sides){
      head.rod(blue,[s*.117,2.031,.91],[s*.176,1.812,1.022],.029);
      head.rod(blue,[s*.176,1.812,1.022],[s*.109,1.647,1.322],.024);
      head.rod(gold,[s*.156,1.812,1.022],[s*.203,1.812,1.022],.053,.049);
      head.rod(gold,[s*.11,1.647,1.322],[s*.081,1.788,1.336],.017);
    }
    head.rod(blue,[0,2.024,1.064],[0,2.125,1.044],.074,.085);
    head.form(chalk,0,2.08,1.05,[[0,.046,.061],[.21,.122,.164,-.054],[.33,.082,.126,-.197],[.351,.049,.037,-.365]],.43);
  }
  if(zebra) {
    coat.finish('zebra');
    crest.finish();
  }
  neck.finish(zebra?'zebra':null);
  head.finish(zebra?'zebra':null);
  const tail=move(0,1.34,-.878,t=>[.09*Math.sin(t*1.35),.2*Math.sin(t*1.62),0]);
  if(zebra)tail.sweep(bay,[[0,0,0,.054],[0,-.227,-.165,.038],[0,-.663,-.359,.025]],6);
  tail.upright(mane,zebra?
    [[-1.04,-.475,.029,.027],[-.814,-.463,.077,.066],[-.591,-.345,.051,.057],[-.524,-.304,.032,.039]]:
    [[-1.052,-.482,.031,.061],[-.918,-.45,.088,.092],[-.674,-.35,.092,.094],
     [-.393,-.277,.076,.086],[-.147,-.167,.083,.099],[.03,-.038,.06,.086]],8);
  tail.finish();
}

// Holstein. Station heights set the silhouette: the low brisket is well
// ahead of the elbow, while a much higher flank exposes the hind thigh.
function dairyLeg(body,white,s,fore){
  const x=s*(fore?.168:.191),z=fore?.489:-.674,h=fore?1.13:1.164;
  const foot=z+s*(fore?.036:-.061)+(fore?.024:-.013);
  const leg=legAt(body,x,z,h,foot-z+.023,.092*Math.sqrt(3)/2);
  leg.upright(0x403633,[[0,foot+.023,.064,.092,x],[.031,foot+.023,.065,.092,x],
    [.084,foot,.051,.065,x]],6);
  // A narrow pastern above each hoof, straight front cannons and a
  // pronounced backward bend at the hock. The stifle comes forward of it.
  leg.upright(white,fore?[
    [.067,foot,.044,.05,x],[.143,foot-.029,.054,.059,x],
    [.227,foot-.025,.044,.048,x],[.372,foot-.016,.053,.06,x],
    [.436,foot-.014,.066,.074,x],[.513,z-.002+s*.02,.075,.088,x],
    [.65,z-.038,.105,.133,x],[.817,z-.014,.142,.179,x*1.035],
    [1.045,z+.014,.14,.184,x*1.03],[1.286,z+.011,.077,.107,x*.75]
  ]:[
    [.067,foot,.044,.052,x],[.139,foot-.026,.054,.065,x],
    [.24,foot-.042,.044,.049,x],[.412,foot-.055,.059,.073,x],
    [.483,z-.065,.073,.091,x],[.551,z-.036,.085,.096,x],
    [.69,z+.027,.119,.151,x*1.03],[.852,z+.062,.15,.221,x*1.065],
    [1.018,z+.037,.168,.235,x*1.085],[1.19,z+.003,.156,.212,x],
    [1.345,z+.035,.082,.132,x*.75]
  ],8,[]);
  if(leg!==body)leg.finish('cow');
}
function dairy(m,move) {
  const white=0xfbfcff,coat=new Figure(m.parent);
  // The rib cage widens low down, then tapers to the top line. The
  // position of the widest section migrates up towards the pin bones.
  coat.surface(white,12,[
    [-.93,.935,1.236,.306,-.1],[-.877,.84,1.366,.528,-.11],
    [-.748,.802,1.422,.61,-.1],[-.569,.826,1.448,.641,-.03],
    [-.435,.733,1.418,.627,.04],[-.273,.62,1.411,.699,.116],
    [-.078,.593,1.418,.746,.14],[.155,.626,1.444,.725,.124],
    [.353,.644,1.466,.649,.084],[.494,.614,1.492,.586,.04],
    [.608,.563,1.474,.552,.024],[.708,.598,1.39,.459,.024],
    [.792,.735,1.288,.334,0],[.813,.91,1.183,.214,0]
  ],([z,lo,hi,w,flare],u,v)=>[w*.5*u*(1+flare*v-.1*v*v),lo+(hi-lo)*(.5-.5*v),z]);
  for(const s of sides){
    dairyLeg(coat,white,s,false);
    dairyLeg(coat,white,s,true);
  }

  // The udder rises behind the flank and is cradled between the thighs.
  coat.upright(0xe2b19d,[[.563,-.517,.083,.091],[.593,-.517,.139,.16],
    [.661,-.515,.177,.2],[.755,-.545,.158,.218],[.894,-.576,.117,.172]],8,[0]);
  for(const s of sides)for(const t of sides)
    coat.upright(0xcd9182,[[.507,-.517+t*.078,.014,.014,s*.071],
      [.596,-.517+t*.067,.023,.023,s*.064]],5,[0]);
  coat.finish('cow');

  const neck=move.watch([0,1.154,.552],.34);
  neck.barrel(white,[[.478,.883,1.427,.395],[.649,.708,1.468,.47],
    [.767,.807,1.454,.424],[.89,1.005,1.458,.354],
    [1.022,1.123,1.496,.317],[1.117,1.186,1.427,.239]],8,[1]);
  neck.finish('cow');
  const head=move.watch([0,1.354,1.036],.66,neck);
  // Oblique rings run across the poll, cheeks, jaw and bridge. The face
  // hangs below the poll while the chin clears the throat on a turn.
  const face=([top,front,base,back,w],u,v)=>{
    const t=(1-v)*.5;
    return [u*w,base+(top-base)*t,back+(front-back)*t];
  };
  head.surface(white,10,[
    [1.503,1.013,1.297,.918,.11],[1.568,1.084,1.17,.98,.152],
    [1.569,1.176,1.113,1.047,.178],[1.504,1.269,1.084,1.134,.176],
    [1.395,1.331,1.085,1.213,.151],[1.278,1.398,1.058,1.3,.123],
    [1.195,1.447,1.044,1.384,.108]
  ],face,[0]); // The muzzle encloses this end of the bridge.
  head.surface(0xe7a596,12,[
    [1.207,1.417,1.057,1.324,.095],[1.21,1.465,1.037,1.379,.133],
    [1.181,1.503,1.039,1.435,.141],[1.153,1.521,1.056,1.482,.117],
    [1.131,1.526,1.082,1.507,.075]
  ],face,[1]);
  for(const s of sides){
    // Wide ears and shallow domed eyes sitting on the sloping face.
    head.surface(0x352e2e,5,[
      [.112,1.454,1.085,.034,.036],[.232,1.467,1.064,.082,.049],
      [.317,1.482,1.023,.07,.033],[.386,1.5,.991,.016,.013]
    ],([x,y,z,r,d],u,v)=>[s*x,y+u*r,z-s*v*d],[1]);
    head.surface(([d],u,v)=>rgbOf(d<.02?0x685047:v<-.92?0x947866:0x110e0e),8,
      [[.009,.032],[.02,.024]],([d,r],u,v)=>[
        s*(.154+.92*d)+.39*u*r,1.326-.82*v*r,1.235+.39*d-s*.92*u*r],[1]);
  }
  if(move.cap)partyCap(head,1.554,1.107,.091,move.cap,.06);
  head.finish('cow');
  const tail=move(0,1.323,-.849,t=>[.028+.037*Math.sin(t*1.43),0,.216*Math.sin(t*2.1)]);
  tail.sweep(ink,[[0,0,0,.038],[0,-.113,-.099,.032],[.014,-.317,-.128,.022]],5);
  tail.sweep(white,[[.014,-.303,-.127,.022],[.022,-.616,-.146,.018],
    [.028,-.775,-.154,.047],[.04,-.931,-.164,.043],[.045,-1.048,-.179,.008]],5);
  tail.finish();
}

// Both dairy counters use the same fittings, carried by the turning neck.
export function dairyCollar(cow,ribbon,metal){
  const joint=cow.getObjectByName('Neck'),{y,z}=joint.position;
  const band=new Figure(joint);
  band.barrel(ribbon,[
    [.804-z,.858-y,1.45-y,.391],[.814-z,.854-y,1.481-y,.434],
    [.918-z,.995-y,1.484-y,.387],[.928-z,1.05-y,1.463-y,.34]
  ],12,[]);
  band.barrel(metal,[[.852-z,.896-y,1.49-y,.426],[.875-z,.928-y,1.49-y,.414]],12,[]);
  band.sweep(metal,[[0,.948-y,.863-z,.027],[0,.815-y,.905-z,.026]],6);
  band.upright(metal,[[.688-y,.908-z,.112,.09],[.718-y,.908-z,.11,.087],
    [.781-y,.906-z,.072,.057],[.832-y,.905-z,.056,.044]],10);
  band.finish();
}

function sheep(m,move) {
  const wool=0xfff9e8, charcoal=0x423b35;
  const seams=[];
  // The brisket rises under the chin. Keep the shoulders narrow enough
  // that the long ears remain readable when the grazing head turns.
  m.surface(wool,12,[[-.755,.528,.762,.254],[-.684,.373,.913,.558],
    [-.469,.309,.993,.733],[-.253,.328,.97,.712],[-.131,.307,.954,.719],
    [.026,.293,.966,.745],[.216,.311,.95,.71],[.436,.339,.97,.704],
    [.604,.425,.925,.557],[.691,.529,.873,.434],[.754,.6,.816,.286]],
    ([z,lo,hi,w],u,v,i)=>{
      if((i===2||i===4)&&z<.65){u*=.617;v=.843;}
      return [w*u*.5,(lo+hi-(hi-lo)*v)*.5,z];
    },undefined,legSockets(2,7));
  const head=move.watch([0,.729,.689]),pivot=head.parent.parent;
  move.afterPose=()=>{
    const turn=Math.sin(pivot.rotation.y);
    pivot.position.z=.795+.067*turn*turn;
  };
  move.afterPose();
  head.face(charcoal,[[.466,.615,.793,.231],[.597,.559,.878,.333],
    [.711,.523,.89,.37],[.813,.523,.839,.339],[.924,.46,.718,.263],
    [1.029,.445,.614,.208],[1.079,.468,.576,.158]],10,
    {row:3,y:.719,h:.024,d:.023,iris:0x120e0b,ends:[1]});
  head.barrel(wool,[[.466,.786,.874,.238],[.606,.776,.953,.362],
    [.714,.83,.974,.378],[.809,.804,.932,.312],[.856,.804,.859,.159]],8,[1]);
  if(move.cap)partyCap(head,.941,.683,.11,move.cap);
  for(const s of sides){
    head.upright(([y],u,v)=>v>.52&&y<.81?0x6c5247:charcoal,[
      [.654,.718,.024,.012,s*.372],[.707,.721,.086,.042,s*.316],
      [.787,.71,.104,.05,s*.252],[.818,.701,.06,.039,s*.164]],7,[0]);
    head.barrel(0x271f1c,[[1.044,.523,.551,.029,s*.057],[1.081,.519,.548,.022,s*.053]],6,[1]);
    for(const fore of [false,true])sheepLeg(m,charcoal,s,fore,seams);
  }
  joinNormals(m,seams);
  head.finish();
  const tail=move(0,.784,-.644,t=>[.13*Math.cos(t*3),0,.51*Math.sin(t*3.75)]);
  tail.upright(wool,[[-.266,-.141,.046,.042],[-.184,-.127,.082,.074],
    [-.062,-.062,.093,.103],[.042,-.01,.052,.049]],7);
  tail.finish();
}

// The head can be posed by the meadow, a ride or an indoor performance.
// Counter-rotate only the twelve neck vertices whenever its joint changes.
// They then stay on the same ring in body space, at any viewing angle.
function bindCollar(joint,geometry){
  const {position,normal}=geometry.attributes;
  const home=position.array.slice(0,36),rest=normal.array.slice(0,36);
  const last=new T.Quaternion(),inverse=new T.Quaternion(),v=new T.Vector3();
  const update=joint.updateMatrix;
  position.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage);
  joint.updateMatrix=function(){
    update.call(this);
    if(last.equals(this.quaternion))return;
    inverse.copy(last.copy(this.quaternion)).invert();
    for(let i=0;i<36;i+=3){
      v.fromArray(home,i).sub(this.position).applyQuaternion(inverse).add(this.position).toArray(position.array,i);
      v.fromArray(rest,i).applyQuaternion(inverse).toArray(normal.array,i);
    }
    position.needsUpdate=normal.needsUpdate=true;
  };
}

function pigLeg(m,hide,s,fore,seams){
  const x=(fore?.151:.156)*s,z=fore?.226:-.457;
  const stride=s*(fore?.042:-.052),foot=z+stride+(fore?-.005:-.063);
  const toe=.059,leg=legAt(m,x,z,.53,stride+(fore?.01:-.048),toe);
  // A slightly tipped hoof, narrower at the heel.
  const ankle=[.059,foot-.004,.038,.044];
  leg.surface(cocoa,8,[[0,foot+.015,.049,toe],[.026,foot+.018,.05,toe],
    ankle],([y,cz,w,d],u,v)=>[x+w*u*(1+v*.16),y,cz+v*d],[0]);
  // Build the two load paths independently. The elbow points back into the
  // chest. The stifle is in front of the hock underneath the rounded ham.
  const rings=fore?[
    ankle,[.109,foot-.022,.041,.046],[.181,z-.019+stride*.7,.049,.054],
    [.242,z-.021+stride*.42,.057,.064],[.338,z-.031,.073,.086],
    [.455,z-.009,.113,.126]
  ]:[
    ankle,[.11,foot-.022,.04,.046],[.193,z-.096+stride*.7,.05,.063],
    [.245,z-.074+stride*.46,.062,.075],[.347,z-.006,.102,.142],
    [.46,z-.01,.165,.182]
  ];
  joinLimb(m,leg,s,fore?6:2,seams,hide,rings,(row,u,v)=>{
    const [y,cz,w,d]=row,blend=y>.43?1:y>.32?.31:0;
    return [x+u*w+s*blend*(fore?.012:.033),y+blend*(.071*u*s-.021),cz+d*v];
  },fore?[.181,.412]:[.192,.451]);
}
// Join two sections in the same indexed skin. A recess runs from the rim
// towards the centre in the same winding order as a projecting section.
function bridgeLoops(ix,outer,inner){
  for(let i=0;i<outer.length;i++){
    const j=(i+1)%outer.length;
    ix.push(outer[i],inner[i],inner[j],outer[i],inner[j],outer[j]);
  }
}

function pigSnout(head,bridge){
  const pink=0xd77d73,ix=head.indices,first=head.xyz.length/3;
  const loop=(start,n)=>Array.from({length:n},(_,i)=>start+i);
  // A low pad with a rounded rim. Its sides curve into the cheek
  // while the nostrils stay on the flat end.
  head.surface(pink,12,[[.988,.518,.642,.18,.008],[1.034,.521,.642,.187],
    [1.058,.537,.627,.163]],([z,lo,hi,w,wrap=0],u,v)=>
      [w*u*.5,(lo+hi-(hi-lo)*v)*.5,z-wrap*u*u],[]);
  bridgeLoops(ix,loop(bridge,12),loop(first,12));
  const pad=first+24,middle=head.xyz.length/3;
  head.xyz.push(0,.5825,1.058);
  head.rgb.push(...rgbOf(pink));
  for(const s of sides){
    // Split the pad along its centreline. Each half surrounds one real
    // inset nostril, so nothing is painted over a second face.
    const boundary=s>0?[0,1,2,3,null,9,10,11]:[null,3,4,5,6,7,8,9];
    const rim=head.xyz.length/3;
    head.surface(([z])=>z===1.058?pink:0x733934,8,
      [[1.058,.016,.016],[1.05,.013,.013]],([z,w,h],u,v)=>[s*.035+w*u,.586-h*v,z],[1]);
    bridgeLoops(ix,boundary.map(i=>i===null?middle:pad+i),loop(rim,8));
  }
}

function pigEar(head,hide,s){
  const base=head.xyz.length/3,ix=head.indices;
  head.surface(hide,8,[
    [.842,.641,.08,.041,.165,.26,.009,.563],
    [.891,.644,.091,.035,.195,.21,.029,.329],
    [.949,.651,.079,.028,.221,.24,.033,.174],
    [.987,.68,.045,.022,.251,.53,.019,.075],
    [1.022,.723,.011,.009,.278,.93,.003,.097]
  ],([y,z,w,r,x,a,fold,slope],u,v)=>{
    if(Math.abs(u)>.5&&Math.abs(v)>.5){u*=1.19;v*=.89;}
    const d=r*v+fold*(u*u-.35);
    return [s*x+u*w,y-d*Math.sin(a)-w*u*s*slope,z+d*Math.cos(a)-w*u*s*Math.min(.24,.12*a)];
  },[1]);
  // The two skull sections either side of the ear supply six boundary
  // points. Sew each half to the cupped eight-point ear root.
  for(const front of [true,false]){
    const step=front?-1:1;
    const a=(front?24:12)+(s>0?10:8)-step,b=a+step,c=b+step;
    const i=base+(front?0:4),j=base+(front?4:0);
    ix.push(a+12*step,i,a, a,i,i+1, a,i+1,i+2, a,i+2,b,
      b,i+2,i+3, b,i+3,c, c,i+3,j);
  }
}

// The fourth rest-space component stores two values. The pattern number
// stays constant across the mesh, the skin weight fades into the pink nose.
// Keep the original vertex colours for the eyes, feet and party hat.
const pigSkin=patternedHide('pig-markings',`
  vec3 p=hideXYZ.xyz/16384.;
  float pattern=floor(.5*hideXYZ.w+.01);
  float skin=clamp(hideXYZ.w-pattern*2.,0.,1.);
  if(pattern>.5){
    vec2 q=p.zy+vec2(.12,-.076)*p.x;
    q+=.011*sin(q.yx*vec2(13.,10.)+3.*p.x+q*3.);
    vec3 pink=diffuseColor.rgb,dark=vec3(.061,.05,.047);
    float field;
    if(pattern<1.5){
      // Isolated, round-ended patches, drawn across the spine. The ear
      // marking is a small three-dimensional oval, clear of the eye.
      vec2 hip=(q-vec2(-.498,.805))*vec2(4.86,3.68);
      hip.x+=.18*hip.y*hip.y;
      vec2 shoulder=(q-vec2(.152,.754))*vec2(6.82,5.22);
      shoulder.x-=.31*shoulder.y;
      vec2 fleck=(q-vec2(-.132,.601))*vec2(14.9,13.1);
      vec2 back=(q-vec2(-.087,.932))*vec2(12.6,10.1);
      vec3 tip=(p-vec3(.267,1.013,.688))*vec3(16.,13.,9.);
      float a=.1*(min(dot(hip,hip),dot(shoulder,shoulder))-1.);
      float b=.05*(min(dot(fleck,fleck),dot(back,back))-1.);
      field=min(min(a,b),.031*(dot(tip,tip)-1.));
      pink=vec3(.958,.784,.693);
    }else{
      // A single charcoal saddle, below the shoulder line at the back
      // and curving away smoothly before the neck.
      float edge=.686+.064*sin(6.1*q.x+.43)+.026*sin(12.1*q.x);
      edge+=.59*smoothstep(.025,.412,q.x);
      field=edge-q.y;
      dark=vec3(.082,.078,.084);
    }
    float aa=max(.002,.61*fwidth(field));
    float ink=1.-smoothstep(-aa,aa,field);
    vec3 coat=mix(pink,dark,ink);
    // Warm the lower jaw of the pale pig near the snout.
    float chin=smoothstep(.745,.934,p.z)*(1.-smoothstep(.495,.59,p.y));
    if(pattern<1.5)coat=mix(coat,diffuseColor.rgb,max(.74*chin,smoothstep(.86,.986,p.z)));
    diffuseColor.rgb=mix(diffuseColor.rgb,coat,skin);
  }
  // Closed lip under the nose. It wraps around the jowl and tapers out
  // toward the cheek. Filter the fine crease as it recedes from the camera.
  float t=p.y-(.505+.010*smoothstep(.018,.072,abs(p.x)));
  float px=max(.0001,fwidth(t));
  if(p.z>.815){
    float shade=1.-smoothstep(.0015,.021+px,abs(t));
    float lip=1.-smoothstep(.001,.0055+px,abs(t));
    float fade=smoothstep(.914,.963,p.z)*(1.-smoothstep(.051,.088,abs(p.x)));
    diffuseColor.rgb*=1.-vec3(.334,.519,.494)*fade*(.28*shade+.72*lip)*skin*min(1.,.011/px);
  }
`,'vec4');

const pigHide=0xe39983;
function markPig(mesh,pattern){
  const g=mesh.geometry,{position:p,color:c}=g.attributes;
  const [red,green,blue]=rgbOf(pigHide).map(Math.fround);
  // Eight bytes per vertex, including the mask. Animating the neck or legs
  // never rewrites this buffer. Shared seams get identical pattern coordinates.
  const rest=new Int16Array(4*p.count);
  for(let i=0;i<p.count;i++){
    rest[4*i]=Math.round(16384*p.getX(i));
    rest[4*i+1]=Math.round(16384*p.getY(i));
    rest[4*i+2]=Math.round(16384*p.getZ(i));
    const bare=c.getX(i)===red&&c.getY(i)===green&&c.getZ(i)===blue;
    rest[4*i+3]=2*pattern+(bare?1:0);
  }
  g.setAttribute('hidePosition',new T.BufferAttribute(rest,4));
  mesh.material=pigSkin;
}

function pig(m,move) {
  const hide=pigHide,seams=[];
  // Keep the pinned neck section behind the swept ear roots at full yaw.
  const collar=[.397,.397,.882,.462];
  // Keep the leg sockets above the full belly. Only the central rib
  // section needs the full width all the way round to the underside.
  const rump=[-.791,.525,.781,.233],haunch=[-.673,.432,.911,.504];
  const flank=[-.242,.298,.999,.611],belly=[-.084,.272,.977,.62],ribs=[.043,.291,.948,.617];
  m.surface(hide,12,[rump,haunch,[-.504,.397,.982,.645],flank,
    belly,ribs,[.225,.347,.918,.577],collar],(row,u,v,i)=>{
      let [z,lo,hi,w]=row;
      if(row!==collar){
        if(i===1||i===5)v=row===belly?.589:.408;
        if(i===2||i===4){
          u*=row===belly?.799:.59;
          v=row===belly?.811:lo<.31?.713:.792;
        }
        if(i===3&&row!==rump){
          // Ease the underside into a shallow arc between the leg sockets.
          v=row===haunch?.925:.918;
          if(row===flank){v=.958;z+=.032;}
          if(row===ribs){v=.954;z-=.021;}
        }
        if(i===0||i===6)u*=.982;
        if(i===8||i===10)v=-.916;
        if(row===rump){
          // Round the cap more tightly below the tail than above it.
          z+=.031*u*u+(v>0?.056:.031)*v*v;
        }
        if(row===haunch){
          if(v>0)z+=.044*v*v;
          if(i===8||i===10){z-=.053;v=-.781;}
        }
      }
      return [w*u*.5,(lo+hi-(hi-lo)*v)*.5,z];
    },[0],legSockets(2,6));
  const head=move.watch([0,.662,.552]);
  head.face(hide,[collar,[.59,.439,.892,.515],[.692,.427,.855,.485],
    [.777,.436,.802,.374],[.852,.454,.723,.316],[.937,.474,.666,.242],[.976,.488,.642,.184]],12,
    {row:3,y:.706,brow:.749,h:.019,d:.02,iris:0x291e1b,ends:[],opening:(j,i)=>j===2&&i>=7&&i<=10});
  for(let i=0;i<12;i++)seams.push([head,i,7*12+i]);
  pigSnout(head,6*12);
  if(move.cap)partyCap(head,.888,.581,.113,move.cap);
  for(const s of sides){
    pigEar(head,hide,s);
    for(const fore of [false,true])pigLeg(m,hide,s,fore,seams);
  }
  joinNormals(m,seams,head);
  move.pigHead=head.finish();
  const tail=move(0,.693,-.756,t=>[.12*Math.cos(t*3),.69*Math.sin(t*5),0]);
  const curl=[[0,0,0,.026],[0,.052,-.083,.021]];
  for(let i=0;i<=9;i++){
    const a=i*.8,r=.062-i*.0038;
    curl.push([i*.004,.111-r*Math.cos(a),-.136-r*Math.sin(a),.017-.00095*i]);
  }
  tail.sweep(hide,curl,5);
  move.pigTail=tail.finish();
}

// A wild boar carries most of its mass over the forequarters. Let the
// long sloping bridge follow the skull as it noses through the grass.
function boar(m,move){
  const bristle=0x47372f,hide=0x70513e,flank=0x86654d,soot=0x352d2a;
  const seams=[];
  const mantle=([z],u,v)=>rgbOf(v<-.66?bristle:v>.72?0x543e32:z<-.26?flank:hide);
  m.surface(mantle,12,[[-.977,.535,.747,.217],[-.917,.41,.866,.445],[-.77,.342,.942,.585],
    [-.619,.321,.983,.645],[-.38,.342,1.031,.622],[-.172,.313,1.127,.668],
    [.036,.284,1.202,.735],[.163,.316,1.24,.779],[.414,.333,1.207,.735],
    [.563,.394,1.11,.642],[.69,.472,.984,.516],[.783,.533,.871,.412]],([z,lo,hi,w],u,v,i)=>{
    if(i===2||i===4){u*=.61;v=.817;}
    return [u*w*.5,(hi+lo-v*(hi-lo))*.5,z];
  },undefined,legSockets(3,8));
  // Combed guard hairs form a continuous ridge above the shoulders.
  m.barrel(bristle,[[-.542,.91,.99,.094],[-.318,.996,1.083,.189],
    [-.032,1.046,1.243,.296],[.133,1.084,1.305,.321],[.269,1.13,1.332,.289],
    [.404,1.104,1.302,.259],[.569,.986,1.19,.21],[.698,.91,1.052,.18]],8);
  for(const s of sides)for(const fore of [true,false]){
    const z=fore?.388:-.616,x=s*(fore?.229:.203),stagger=s*(fore?.065:-.053);
    const foot=z+stagger,w=fore?.073:.064;
    const leg=legAt(m,x,z,.565,stagger+.018,.081);
    leg.upright(0x292426,[[0,foot+.018,w,.081,x],[.035,foot+.018,w,.081,x],
      [.093,foot-.006,.052,.052,x]],8,[0]);
    const hock=fore?-.019:-.082;
    // The guard hair and the lower edge of the flank share their
    // colours with the leg at each of the eight attachment points.
    joinLimb(m,leg,s,fore?8:3,seams,row=>{
      if(row)return row[0]<.19?soot:row[0]<.337?bristle:fore?hide:flank;
      const j=seams.at(-1)[2];
      return m.rgb.slice(3*j,3*j+3);
    },[
      [.082,foot-.006,.05,.052,0],[.129,foot-.021,.047,.05,0],
      [.225,foot+hock*.8,.058,.066,0],[.312,z+stagger*.57+hock,.074,.087,.017],
      [.343,z+(fore?-.031:.011),.092,.112,.025],
      [.468,z+(fore?-.018:.009),fore?.182:.169,.134,.124]
    ],([y,cz,w,d,r],u,v)=>[x+u*w,y+r*u*s,cz+d*v],[.145,.449]);
  }
  joinNormals(m,seams);
  const h=move.watch([0,.713,.611]);
  h.face(([z],u,v)=>v>.71?0x9c795a:z>1.082?bristle:hide,[
    [.466,.499,1.038,.424],[.635,.442,1.076,.612],[.808,.413,1.009,.607],
    [.936,.394,.873,.529],[1.049,.389,.748,.416],[1.172,.411,.661,.315],
    [1.288,.464,.636,.25]],10,{row:3,y:.687,h:.027,d:.029,iris:0x1c1919});
  h.barrel(soot,[[1.245,.45,.632,.244],[1.288,.447,.651,.289],[1.32,.46,.638,.261]],10,[1]);
  for(const s of sides){
    h.upright(([y],u,v)=>rgbOf(v>.36&&y>1?0xa56759:bristle),[
      [.881,.677,.092,.074,s*.192],[.992,.69,.115,.079,s*.242],
      [1.107,.659,.075,.049,s*.298],[1.212,.598,.009,.012,s*.328]],7,[1]);
    bead(h,0x17151a,s*.059,.555,1.32,.023,.011);
    h.sweep(0xffebbd,[[.138*s,.447,1.074,.049],[.207*s,.484,1.121,.046],
      [.249*s,.555,1.124,.032],[.261*s,.623,1.091,.016],[.26*s,.651,1.063,.004]],7);
  }
  h.finish();
  const brush=move(0,.766,-.908,t=>[.068*Math.sin(t*2),0,.19*Math.cos(t*2.43)]);
  brush.sweep(bristle,[[0,0,0,.031],[.019,-.113,-.112,.023],
    [.028,-.268,-.173,.021],[.031,-.322,-.192,.044],[.027,-.424,-.217,.012]],7);
  brush.finish();
}

// A buffalo's flank rises between the legs. Sew the ham and shoulder to
// that skin so their thickness reads below the low rib cage even in profile.
function buffaloLeg(body,colour,s,fore,seams){
  const x=s*(fore?.26:.248),z=fore?.522:-.877;
  const stride=s*(fore?.062:-.077),foot=z+stride,w=fore?.178:.174;
  const h=fore?1.318:1.241,toe=.675*w*Math.sqrt(3)/2;
  const leg=legAt(body,x,z,h*.81,stride+.14*w,toe);
  const ankle=[h*.074,foot,.055,.063],sole=foot+.14*w;
  leg.upright(ink,[[0,sole,.49*w,toe,x],[.029,sole,.49*w,toe,x],[...ankle,x]],8,[0]);
  // Narrow pasterns above the loaded hoof. The forearm descends fairly
  // straight while the hind leg runs from the stifle back to the hock.
  const rings=fore?[
    ankle,[.165,foot-.021,.055,.062],[.272,foot-.016,.058,.066],
    [.363,z+.012+stride*.7,.073,.083],[.455,z+.006+stride*.53,.091,.104],
    [.558,z-.016,.137,.164,.032],[.721,z-.008,.216,.232,.062]
  ]:[
    ankle,[.155,foot-.024,.054,.062],[.257,foot-.036,.056,.067],
    [.362,z-.078+stride*.66,.072,.093],[.453,z-.061+stride*.46,.096,.12],
    [.574,z+.026,.145,.195,.047],[.724,z+.02,.233,.25,.064]
  ];
  joinLimb(body,leg,s,fore?7:2,seams,colour,rings,([y,cz,r,d,lift=0],u,v)=>
    [x+r*u,y+lift*s*u,cz+d*v],fore?[.21,.72]:[.296,.738]);
}

// Keep the bison key for existing perches, traffic and room casts. The
// buffalo has a broad level back and horns that arc out, back, then up.
function buffalo(m,move) {
  const umber=0x645043,dark=0x4b3c35,seams=[];
  // The last two values open the outer and inner edges of each
  // socket along the stride, independently of the back and belly.
  const collar=[.8,.574,1.431,.714];
  m.surface(umber,12,[
    [-1.195,.815,1.259,.334],[-1.073,.672,1.427,.715,-1.101,-1.135],
    [-.901,.66,1.49,.824],[-.628,.611,1.485,.855,-.597,-.504],
    [-.29,.552,1.482,.905],[.071,.537,1.492,.923],[.39,.554,1.526,.929,.308,.244],
    [.59,.491,1.522,.836],collar
  ],([z,lo,hi,w,outer=z,inner=z],u,v,i)=>{
    if(z>=-1.073&&z<.8){
      if(i===0||i===6)z=outer;
      if(i===1||i===5){z=inner;v=.386;}
      if(i===2||i===4){z=inner;u*=.456;v=.659;}
      if(i===3){
        v=z<-.4?.916:.968;
        if(z===.59)z=.658;
      }
      if(i===8||i===10)v=-.924;
    }
    return [w*.5*u,lo+(hi-lo)*(.5-.5*v),z];
  },[0],legSockets(2,7));
  for(const s of sides){
    buffaloLeg(m,umber,s,false,seams);
    buffaloLeg(m,umber,s,true,seams);
  }
  // Carry the poll forward on a short neck. Pin the base of the neck
  // to the brisket so the back stays level when the animal looks around.
  const head=move.watch([0,1.125,.972]);
  head.face(row=>row===collar?umber:row[0]<1.517?dark:0x352d2b,[collar,[1.143,.88,1.372,.461],
    [1.243,.864,1.439,.538],[1.36,.853,1.368,.481],[1.462,.825,1.212,.39],
    [1.517,.808,1.116,.331],[1.565,.799,1.087,.373],[1.643,.821,1.057,.354],
    [1.679,.857,1.016,.264]],12,
    {row:3,y:1.171,h:.028,d:.028,iris:0x151311,ends:[]});
  for(let i=0;i<12;i++)seams.push([head,i,8*12+i]);
  joinNormals(m,seams,head);
  // Recess the nostrils into the last muzzle ring.
  const middle=head.xyz.length/3;
  head.xyz.push(0,.9365,1.679);
  head.rgb.push(...rgbOf(0x352d2b));
  for(const s of sides){
    const edge=s>0?[0,1,2,3,null,9,10,11]:[null,3,4,5,6,7,8,9];
    const rim=head.xyz.length/3;
    head.surface(([z])=>z===1.679?0x352d2b:0x1c1918,8,
      [[1.679,.029,.022],[1.661,.022,.017]],([z,w,h],u,v)=>[s*.076+w*u,.953-h*v,z],[1]);
    bridgeLoops(head.indices,edge.map(i=>i===null?middle:8*12+i),edge.map((_,i)=>rim+i));
  }
  if(move.cap)partyCap(head,1.411,1.23,.128,move.cap,.29);
  for(const s of sides) {
    head.sweep(dark,[[s*.186,1.166,1.139,.058],[s*.356,1.102,1.101,.079],[s*.469,1.068,1.055,.027]],6);
    head.sweep(0xbfa980,[[s*.158,1.324,1.208,.095],[s*.325,1.339,1.23,.079],
      [s*.497,1.364,1.223,.059],[s*.616,1.431,1.134,.043],[s*.631,1.529,1.055,.025],
      [s*.584,1.642,1.103,.004]],7);
  }
  head.finish();
  m.sweep(dark,[[0,1.25,-1.082,.041],[0,1.049,-1.208,.033],[.04,.509,-1.291,.022],[.045,.328,-1.331,.02]],6);
  m.sweep(ink,[[.044,.363,-1.325,.022],[.049,.296,-1.34,.056],[.07,.181,-1.39,.018]],6);
}

function bearMask(head,fur,giant,trim=0xae7c50,blend=0x966641,inside=0x443027){
  // Let the mask taper into the muzzle on one uninterrupted surface.
  head.face(([z],u,v)=>z>1.273||z>1.223&&v>.32?trim:
    z>1.213||z>1.16&&v>.48?blend:fur,[
    [.587,.704,1.071,.402],[.726,.622,1.146,.568],[.862,.606,1.167,.593],
    [.979,.613,1.132,.547],[1.089,.609,1.05,.461],[1.153,.606,.978,.411],
    [1.19,.602,.935,.382],[1.228,.6,.902,.36],[1.257,.602,.891,.348],
    [1.33,.614,.864,.315],[1.409,.639,.814,.25],[1.451,.667,.779,.164]],giant?16:10,
    {row:4,y:.911,h:.024,d:.025,iris:0x171410});
  head.barrel(ink,[[1.357,.745,.844,.178],[1.425,.724,.863,.218],[1.473,.755,.833,.153]],8);
  const earStart=head.xyz.length;
  for(const s of sides){
    head.upright(([y],u,v)=>v>.69&&y>1.1&&y<1.213?inside:fur,[[1.039,.871,.079,.051,s*.154],[1.14,.886,.095,.066,s*.193],
      [1.218,.899,.063,.044,s*.205],[1.232,.904,.033,.029,s*.21]],giant?10:7,[1]);
  }
  return earStart;
}

// A single skin around the shoulder blades, ribs, haunches and legs.
// The walking motorist receives just the vertex ranges below each socket.
// The upper rings stay sewn to the back as its weight rolls across the paw.
export function bearBody(m,fur,style){
  const giant=style==='giant',walker=style==='driver',small=walker||style==='pilot';
  const seams=[],feet=[];
  const rows=small?[
    [-.98,.609,.828,.229],[-.933,.474,.991,.478],[-.796,.413,1.092,.662],
    [-.557,.395,1.16,.775],[-.339,.367,1.166,.75],[-.147,.349,1.157,.741],
    [.027,.355,1.193,.787],[.216,.401,1.271,.812],[.441,.453,1.312,.821],
    [.634,.589,1.279,.691],[.757,.709,1.223,.552],[.857,.848,1.157,.377],[.941,.938,1.134,.262]
  ]:[
    [-1.106,.595,.813,.279],[-1.059,.476,.963,.539],[-.925,.394,1.08,.759],
    [-.676,.368,1.153,.919],[-.398,.346,1.159,.861],[-.165,.311,1.139,.864],
    [.029,.313,1.174,.86],[.252,.345,1.255,.895],[.49,.393,1.288,.863],
    [.674,.498,1.247,.732],[.804,.61,1.174,.572],[.895,.707,1.097,.401]
  ];
  m.surface(fur,12,rows,([z,lo,hi,w],u,v,i)=>{
    // Keep the belly narrow between the legs and the shoulders full.
    if(i===2||i===4){u*=.55;v=.844;}
    if(i===3)v=.915;
    // Open each socket along the stride so the lifted thigh clears the belly.
    if(i===1||i===5||i===2||i===4){
      const f=i===1||i===5?1:.72;
      if(z===rows[4][0])z+=.136*f;
      if(z===rows[7][0])z-=.139*f;
      if(z===rows[2][0])z-=.084*f;
      if(z===rows[9][0])z+=.09*f;
    }
    return [w*u*.5,(lo+hi-(hi-lo)*v)*.5,z];
  },undefined,legSockets(3,8));
  for(const s of sides)for(const fore of [false,true]){
    const x=s*(small?(fore?.213:walker?.218:.19):(fore?.236:.252));
    const z=small?(walker?(fore?.526:-.598):(fore?.456:-.589)):
      (fore?.517:-.679)+s*(fore?.068:-.051);
    const paws=r=>!r||r[0]>.106?fur:r[0]<.04?(small?0x967e6c:0x422d22):(small?0xd2c6b8:0x573c2a);
    const first=m.xyz.length/3,stagger=small?0:s*(fore?.068:-.051);
    const w=small?.928:1;
    const sole=[
      [0,z+.059,.106,.158,0],[.037,z+.071,.126,.184,0],
      [.092,z+.056,.124,.169,0],[.158,z-.008,.115,.123,0]
    ];
    // Narrow wrist under the trailing elbow. The rear hock projects
    // further back, then the front of the thigh rounds into the flank.
    const top=fore?[
      [.229,z-.044,.119,.122,.009],[.323,(small?.389:.426)+stagger*.54,.149,.159,.046],
      [.426,small?.388:.433,.193,.216,.087],[.557,small?.428:.483,.214,.26,.145]
    ]:[
      [.228,z-.048,.119,.127,.013],[.303,(small?-.616:-.708)+stagger*.51,.148,.148,.042],
      [.408,small?-.559:-.642,.2,.22,.081],[.532,small?-.542:-.651,.242,.282,.137]
    ];
    if(walker)top.splice(2,0,[.368,fore?.385:-.585,.179,.192,.067]);
    joinLimb(m,m,s,fore?8:3,seams,paws,sole.concat(top),([y,d,a,b,r],u,v)=>[
      x+u*a*w,y+r*u*s,d+b*v
    ]);
    for(let i=1;i<7;i++)m.indices.push(first,first+i,first+i+1);
    const end=m.xyz.length/3-8;

    if(giant||small)for(let j=-1;j<=1;j++){
      const toe=z+w*(.23-.033*j*j),px=x+j*.061*w;
      m.barrel(small?0x644e41:0x382b22,[[toe-.031,.028,.077,.04,px],
        [toe+.021,.022,.053,.029,px],[toe+.042,.012,.025,.009,px]],5,[1]);
    }
    if(walker)feet.push({s,fore,z,first,end,claws:end+8,last:m.xyz.length/3});
  }
  if(small)m.barrel(0xe9decd,[[-1.038,.699,.796,.087],[-1.009,.674,.835,.151],
    [-.931,.68,.848,.166]],8,[0]);
  joinNormals(m,seams);
  return feet;
}

function bear(m,move) {
  const giant=m.parent.scale.x>6,fur=0x674837,style=giant?'giant':'bear';
  bearBody(m,fur,style);
  const head=move.watch([0,.897,.774]);
  bearFace(head,head,fur,style,{y:.897,z:.774});
  if(giant){
    // A cinched bow, with its inner folds meeting behind the knot.
    for(const s of sides)head.surface(([a])=>a===0?0x9e1e36:0xcd3446,8,[
      [0,.014,.042,.042],[1,.119,.077,.054],[2,.22,.101,.041],[3,.243,.081,.033]
    ],([,x,h,r],u,v)=>[s*x,.604+h*u,1.019-s*r*v], [1]);
    head.barrel(0xa52439,[[.786,.565,.715,.166],[.934,.579,.685,.154],[1.013,.559,.669,.129]],7,[]);
    bead(head,0xe64a49,0,.605,1.06,.076,.074);
  }
  head.finish();
}
// A checked kerchief with a long point in front and a knot behind the mane.
function kerchief(m){
  const blue=0x24559e;
  function edge(i,j){
    const a=i*Math.PI/12,t=j/6,front=Math.max(0,Math.cos(a));
    const y=3.611-.324*t-.287*t*front**3;
    return [(.205+.045*t)*Math.sin(a),y,1.096+.37*(y-3.575)+(.212+.064*t)*Math.cos(a)];
  }
  for(let i=0;i<24;i++)for(let j=0;j<6;j++){
    const c=(i+j)%2?blue:chalk;
    const a=edge(i,j),b=edge(i+1,j),d=edge(i,j+1),e=edge(i+1,j+1);
    m.tri(c,a,d,b);m.tri(c,b,d,e);
  }
  m.block(blue,0,3.47,.795,.187,.181,.225,.55);
  for(const s of sides){
    const a=[0,3.49,.76],b=[s*.172,3.39,.565],c=[s*.03,3.51,.53];
    m.tri(chalk,a,b,c);m.tri(blue,b,c,[s*.23,3.26+.129*s,.285]);
  }
}
function giraffe(m,move) {
  const honey=0xf2ca79,caramel=0x97572c;
  const coat=new Figure(m.parent);
  coat.barrel(chalk,[[-.988,1.418,1.693,.265],[-.928,1.262,1.837,.491],
    [-.756,1.177,1.954,.676],[-.576,1.159,2,.732],[-.361,1.19,2.031,.722],
    [-.125,1.181,2.076,.731],[.15,1.2,2.159,.762],[.392,1.245,2.243,.739],
    [.562,1.342,2.231,.665],[.708,1.481,2.16,.491],[.812,1.672,1.981,.24]]);
  const neck=move.watch([0,2.022,.503],.17),head=move.watch([0,3.921,1.21],.83,neck);
  neck.upright(chalk,[[1.648,.463,.27,.312],[1.988,.49,.264,.341],[2.211,.568,.229,.301],
    [2.435,.673,.206,.259],[2.948,.892,.173,.205],[3.477,1.067,.145,.167],
    [3.75,1.14,.133,.156],[3.941,1.193,.144,.163],[4.012,1.199,.109,.138]],10);
  // The coat ends below the knee. Keep the long stockings pale and the
  // weight in the shoulders and hindquarters rather than the shins.
  for(const s of sides)for(const fore of [false,true]){
    const x=s*.215,z=fore?.52:-.644,b=fore?-.018:-.135;
    const d=(fore?.092:-.093)*s+(fore?0:-.116),foot=z+d;
    const limb=legAt(m,x,z,fore?1.48:1.35,d+.026,.083);
    const upper=limb===m?coat:new Figure(limb.parent);
    upper.upright(chalk,[
      [.61,z+d*.58+b,.046,.045,x],[.731,z+d*.53+b,.067,.072,x],
      [.848,z+d*.49+b,.059,.068,x],[1.099,z+d*.28+b*.41,.084,.117,x],
      [1.237,z-b*.33,.117,.17,x],[1.446,z-b*.43,.162,.232,x*.95],
      [fore?1.681:1.599,z,.169,.223,x*.838],[fore?1.899:1.789,z,.102,.145,x*.754]
    ],8);
    limb.upright(0xf1cf91,[[.073,foot,.044,.057,x],[.17,foot-.021,.058,.054,x],
      [.27,foot-.016,.045,.043,x],[.633,z+d*.58+b,.05,.051,x]],6);
    limb.upright(0x584238,[[0,foot+.026,.069,.083,x],[.04,foot+.026,.07,.083,x],
      [.119,foot,.052,.063,x]],8);
    if(limb!==m){upper.finish('giraffe');limb.finish();}
  }
  coat.sweep(chalk,[[0,1.736,-.876,.044],[0,1.553,-.987,.036],[.013,1.071,-1.053,.021],
    [.014,.855,-1.109,.017]],6);
  coat.finish('giraffe');
  neck.finish('giraffe');
  const mane=new Figure(neck.parent);
  mane.upright(caramel,[[2.112,.239,.051,.081],[2.4,.388,.063,.098],[2.94,.651,.058,.084],
    [3.448,.867,.051,.087],[3.738,.962,.046,.068],[3.923,1.029,.035,.051]],6);
  if(m.parent.scale.x>8)kerchief(mane);
  mane.finish();
  const cheek=[1.375,3.752,4.072,.324];
  head.barrel(chalk,[[1.017,3.871,4.024,.179],[1.133,3.783,4.106,.337],
    [1.246,3.735,4.132,.395],[1.321,3.739,4.109,.38],cheek],10);
  head.finish('giraffe');
  const face=new Figure(head.parent);
  face.barrel(honey,[cheek,[1.42,3.763,4.032,.302],[1.539,3.735,3.951,.244],
    [1.694,3.691,3.881,.218],[1.764,3.686,3.864,.211]],10);
  face.barrel(0xfce1a9,[[1.663,3.718,3.857,.206],[1.74,3.659,3.897,.265],
    [1.824,3.66,3.874,.232],[1.86,3.695,3.832,.17]],8);
  for(const s of sides){
    face.upright(honey,[[3.978,1.172,.069,.053,s*.144],[4.041,1.157,.114,.067,s*.23],
      [4.131,1.119,.093,.051,s*.31],[4.177,1.098,.026,.023,s*.373]],7);
    face.upright(caramel,[[4.021,1.23,.041,.046,s*.089],[4.132,1.204,.032,.034,s*.099],
      [4.264,1.165,.023,.027,s*.115]],6);
    bead(face,cocoa,s*.115,4.257,1.163,.048);
    bead(face,0x211d19,s*.164,3.964,1.369,.026);
    bead(face,0x714736,s*.112,3.806,1.814,.016);
  }
  face.finish();
  m.sweep(caramel,[[.014,.943,-1.087,.028],[.014,.816,-1.134,.058],
    [.023,.684,-1.198,.032],[.032,.611,-1.237,.006]],6);
}

const elephantBody=[[-1.213,.953,1.314,.436],[-1.107,.71,1.514,.874],
  [-.927,.562,1.722,1.173],[-.656,.557,1.839,1.294],[-.36,.493,1.893,1.335],
  [.045,.47,1.907,1.403],[.371,.502,1.892,1.38],[.652,.555,1.818,1.253],
  [.878,.645,1.681,1.067],[1.071,.857,1.496,.785]];

// The circus cloth and the underwater pack straps follow these same rings.
export function elephantBand(z,offset,s,j){
  const i=elephantBody.findIndex(row=>row[0]>=z),a=elephantBody[i-1],b=elephantBody[i];
  const part=k=>T.MathUtils.lerp(a[k],b[k],(z-a[0])/(b[0]-a[0]));
  const lo=part(1),hi=part(2),angle=j*Math.PI/8;
  return [s*Math.sin(angle)*(part(3)*.5+offset),(lo+hi)*.5+Math.cos(angle)*((hi-lo)*.5+offset),z];
}

export function elephantLeg(m,grey,x=0,z=0,lean=0){
  m.upright(grey,[[0,z,.169,.197,x],[.045,z,.194,.221,x],[.132,z,.193,.209,x],
    [.236,z-.015,.159,.176,x],[.465,z-.024+lean*.45,.165,.173,x],
    [.672,z+lean*.71,.187,.203,x],[.912,z+lean,.224,.272,x*.971],[1.22,z+lean,.244,.293,x*.86]],10);
  for(const i of [-1,0,1]){
    const w=x+i*.093,d=z+.204-Math.abs(i)*.032;
    m.upright(0xd9d1bf,[[.01,d,.035,.022,w],[.048,d,.038,.023,w],[.085,d,.014,.009,w]],5);
  }
}

export function elephant(m,move,grey=0x878da0,shade=0x757683) {
  const balancing=m.parent.userData.balancing;
  m.barrel(grey,elephantBody,16);
  throatNormals(m);
  const head=move.watch([0,1.412,.946]);
  const outer=new T.Color(shade).toArray(),inner=new T.Color(0xa38d99).toArray();
  const ear=([y],u,v)=>v>.77&&y>1&&y<1.85?inner:outer;
  const dome=[[.711,1.152,1.773,.584],[.892,1.019,1.925,.89],
    [1.05,.988,1.969,.976],[1.219,1.031,1.937,.892],[1.359,1.11,1.808,.715],
    [1.481,1.177,1.629,.486],[1.546,1.24,1.469,.334]];
  if(move.roaming)brow(head,grey,dome);
  else if(balancing&&!move.goggles)head.face(grey,dome,14,{row:4,y:1.447,h:.031,d:.03,iris:0x191a20});
  else head.barrel(grey,dome,14);
  throatNormals(head,true);
  for(const s of sides) {
    for(const z of [-.82,.683]){
      if(move.leg){move.leg(s,z);continue;}
      if(balancing){
        const h=group(m.parent,s*.351,0,z*.68);
        const leg=new Figure(h);
        elephantLeg(leg,grey,0,0,z*.219);
        leg.finish();
        balancing.push({h,side:z*s,dir:Math.sign(z)});
        continue;
      }
      elephantLeg(m,grey,s*.368,z+s*.051,-z*.097);
    }
    // The ear is broad at the crown and folds back behind the cheek.
    (move.ears??head).upright(ear,[[.913,.65,.081,.096,s*.484],[1.028,.692,.156,.226,s*.536],
      [1.253,.76,.239,.328,s*.609],[1.517,.806,.289,.364,s*.645],
      [1.746,.85,.265,.326,s*.644],[1.899,.91,.191,.237,s*.591],
      [1.94,.944,.095,.12,s*.501]],10);
    head.sweep(0xffedc6,[[s*.174,1.207,1.271,.078],[s*.214,1.092,1.447,.059],
      [s*.26,1.009,1.65,.037],[s*.279,1.011,1.773,.023],[s*.308,1.08,1.913,.004]],7);
    if(!balancing&&!move.goggles)bead(head,0x191a20,s*.326,1.447,1.383,.028);
  }
  if(balancing){
    head.upright(([y])=>y>2.231||y<1.97?gold:0xc9283c,[
      [1.914,1.04,.275,.275],[1.95,1.04,.283,.283],[1.969,1.039,.275,.275],
      [1.976,1.039,.265,.265],[2.227,1.01,.075,.075],[2.234,1.01,.074,.074],
      [2.27,1.01,.084,.084],[2.312,1.01,.072,.072],[2.34,1.01,.034,.034]],12);
    for(const s of sides){
      // Turn the blanket into the coat at either end. A one-sided edge
      // above the rump used to leave a ribbon of sky when viewed from behind.
      for(const z of [-.688,.292])for(let j=0;j<4;j++){
        const a=elephantBand(z,.029,s,j),b=elephantBand(z,.029,s,j+1);
        const c=elephantBand(z,-.018,s,j),d=elephantBand(z,-.018,s,j+1);
        m.tri(0x234878,a,b,c);m.tri(0x234878,b,d,c);
      }
      for(let i=0;i<5;i++){
        const z=-.688+.196*i;
        for(let k=0;k<4;k++){
          const a=elephantBand(z,.029,s,k),b=elephantBand(z+.196,.029,s,k);
          const c=elephantBand(z,.029,s,k+1),d=elephantBand(z+.196,.029,s,k+1);
          m.tri(0x2a5991,a,b,c);m.tri(0x2a5991,c,b,d);
          if(k===3){
            m.rod(gold,c,d,.019,.019,6);
            const [x,y]=elephantBand(z+.098,.029,s,4);
            m.rod(gold,[x,y,z+.098],[x,y-.146,z+.098],.015,.034,5);
          }
        }
      }
    }
  }
  if(m.parent.scale.x>8){
    const navy=0x23344b;
    head.rod(navy,[0,1.918,1.05],[0,1.967,1.05],.537,.537,20);
    head.rod(navy,[0,1.96,1.05],[0,2.355,1.05],.322,.364,20);
    head.rod(0xdb3743,[0,1.974,1.05],[0,2.081,1.05],.328,.342,20);
    head.rod(gold,[0,2.026,1.375],[0,2.026,1.412],.068,.061,8);
  }
  head.finish();
  m.parent.userData.animateTrunk=trunkMotion(head.parent,grey,move.roaming?walkingNose:null);
  const tail=move.tail??m;
  tail.sweep(shade,[[0,1.273,-1.143,.042],[0,1.012,-1.265,.031],[0,.385,-1.3,.017]],6);
  tail.sweep(ink,[[0,.411,-1.306,.024],[0,.314,-1.323,.047],[.012,.202,-1.33,.016]],6);
}

// A flat sole at the centre height cuts through the crown of the ball.
// Fit its tangent plane to this print, fading to the original shape at
// the shin. The diagonal rhythm, high step and pivot transforms are unchanged.
function sphereSole(leg,radius){
  const geo=leg.children[0].geometry,{position,normal}=geo.attributes;
  const rest=position.array.slice(),norm=normal.array.slice();
  const weights=new Float32Array(position.count);
  for(let i=0;i<weights.length;i++){
    const j=3*i+1;
    weights[i]=1-T.MathUtils.smoothstep(rest[j],.134,.746);
    // A soft pad takes up about half of the gap between the analytical
    // sphere and a rolling face of the 16 by 24 ball.
    rest[j]-=.007*radius*(1-T.MathUtils.smoothstep(rest[j],0,.072));
  }
  position.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage);
  // Allow for toe rotation below the ankle.
  geo.computeBoundingSphere();geo.boundingSphere.radius+=.32;
  return (z,lift)=>{
    const x=leg.position.x,depth=Math.sqrt(radius*radius-x*x-z*z);
    leg.position.set(x,depth-radius+lift,z);
    // Shortest rotation from +Y to the radial normal. Rotate the pads as
    // a rigid piece so the outside toes do not stretch down to a point.
    const a=x/radius,b=depth/radius,c=z/radius,inv=1/(1+b);
    for(let i=0,j=0;i<weights.length;i++,j+=3){
      const w=weights[i];
      if(!w)continue;
      const u=rest[j],v=rest[j+2],y=rest[j+1],h=Math.min(y,.159);
      const dot=a*u+c*v,k=w*(h-dot*inv);
      position.setXYZ(i,u+a*k,y+w*((b-1)*h-dot),v+c*k);
      const nx=norm[j],ny=norm[j+1],nz=norm[j+2],d=a*nx+c*nz;
      const t=w*(ny-d*inv);
      normal.setXYZ(i,nx+a*t,ny+w*((b-1)*ny-d),nz+c*t);
    }
    position.needsUpdate=normal.needsUpdate=true;
  };
}

// The performing elephant shares the big elephant's head and trunk.
export function balancingElephant(pivot,radius,grey,shade){
  const size=1.33,animal=group(pivot,0,radius,0),legs=[];
  animal.scale.setScalar(size);
  animal.userData.balancing=legs;
  const body=new Figure(animal);
  elephant(body,{watch:()=>new Figure(group(animal))},grey,shade);
  body.finish();softenCoat(animal);
  for(const leg of legs)leg.place=sphereSole(leg.h,radius/size);
  const target=new T.Vector3();
  return d=>{
    pivot.rotation.set(.086*Math.sin(d*1.04),0,.069*Math.cos(d*1.53));
    animal.userData.animateTrunk(d*.29,0,target,0);
    for(const {place,side,dir} of legs){
      const sign=Math.sign(side);
      place(dir*.504+sign*.057*Math.cos(3*d),.113*Math.max(0,sign*Math.sin(3*d)));
    }
  };
}

// A two-footed walker. Feet follow the sphere while the opposite paws
// counterbalance the steps. The face and hat turn together.
// Shared by the lake swimmer and the white bear in the road parade.
export const polarCoat={coat:0xfffbec,trim:0xe8cdb0,ball:0x2286be};

export function swimRing(parent,width,length,radius,stripe){
  const ring=new Figure(parent);
  const point=(i,j)=>{
    const a=i*Math.PI/24,b=j*Math.PI/5;
    return [Math.sin(a)*(width+radius*Math.cos(b)),radius*Math.sin(b),Math.cos(a)*(length+radius*Math.cos(b))];
  };
  for(let i=0;i<48;i++)for(let j=0;j<10;j++){
    const color=Math.floor((i+3)/6)%2?stripe:0xfff7e7;
    const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),d=point(i,j+1);
    ring.tri(color,a,b,c);ring.tri(color,a,c,d);
  }
  ring.finish();
}

export function bearRig(pivot,radius,fur,muzzle,ribbon){
  const bear=group(pivot,0,radius,0),body=new Figure(bear);
  const dark=0x171619,hat=0x263647,legs=[],arms=[];
  // Upright plantigrade silhouette, from the broad haunches to the
  // shoulder hump and the neck that carries the head forward.
  body.form(fur,0,0,0,[[.526,.63,.631,-.137],[.739,.984,.918,-.11],
    [1.043,1.119,1.057,-.026],[1.336,1.112,1.135,.017],
    [1.694,1.04,1.04,.019],[1.978,1.113,.98,.013],
    [2.139,.913,.836,.036],[2.309,.641,.696,.124],[2.43,.48,.511,.19]],.43);
  body.block(fur,0,.81,-.59,.199,.215,.17,.54);
  const neck=group(bear,0,2.334,.246),head=new Figure(neck);
  head.outline(fur,[[-.265,-.172,.203,.404],[-.046,-.217,.368,.655],
    [.173,-.204,.382,.695],[.336,-.146,.297,.574],[.432,-.126,.183,.419]],.434);
  head.outline(muzzle,[[.344,-.092,.141,.349],[.549,-.107,.129,.303],
    [.673,-.096,.079,.242]],.43);
  head.outline(dark,[[.613,.053,.127,.23],[.674,.011,.138,.237],[.708,.047,.114,.177]],.394);
  head.block(dark,0,-.049,.677,.176,.016,.013,.23);
  for(const s of sides){
    head.rod(fur,[s*.248,.305,-.075],[s*.284,.342,.052],.113,.096,10);
    head.rod(muzzle,[s*.277,.336,.05],[s*.28,.34,.062],.057,.056,10);
    const x=s*.195;
    head.rod(dark,[x,.152,.361],[x+s*.017,.15,.425],.038,.032,9);
    head.rod(chalk,[x+s*.017,.159,.423],[x+s*.017,.159,.433],.009);
    const hip=group(bear,s*.268,0,0),leg=new Figure(hip);
    leg.form(fur,0,0,0,[[0,.285,.457,.093],[.114,.324,.495,.091],
      [.245,.281,.355,-.027],[.478,.38,.484,-.058],[.688,.506,.611,.004],
      [.953,.547,.648,-.047],[1.139,.434,.582,-.061]],.384);
    const shoulder=group(bear,.455*s,1.984,0),arm=new Figure(shoulder);
    arm.form(fur,0,0,0,[[-.88,.2,.217,.508,s*.251],[-.789,.269,.254,.472,s*.251],
      [-.61,.236,.285,.412,s*.219],[-.44,.349,.357,.247,s*.18],
      [-.314,.406,.426,.103,s*.145],[-.089,.405,.502,.031,s*.084],
      [.077,.346,.418,0,0],[.14,.251,.286,0,-s*.066]],.417);
    for(let j=-1;j<=1;j++){
      leg.rod(dark,[j*.081,.058,.306],[j*.087,.017,.367],.022,.005,5);
      const u=s*.255+j*.061;
      arm.rod(dark,[u,-.844,.571],[u,-.923,.557],.019,.004,5);
    }
    leg.finish();legs.push({s,hip});
    arm.finish();arms.push({s,shoulder});
  }
  // A narrow parade collar keeps the shoulder line readable.
  body.rod(ribbon,[0,2.153,.079],[0,2.241,.122],.493,.432,16);
  body.rod(gold,[0,2.132,.078],[0,2.16,.084],.503,.493,16);
  body.rod(gold,[0,2.104,.53],[0,2.104,.61],.081,.073,10);
  head.rod(hat,[0,.362,.057],[0,.394,.057],.26,.26,16);
  head.rod(hat,[0,.39,.057],[0,.605,.057],.156,.179,14);
  head.rod(ribbon,[0,.401,.057],[0,.451,.057],.166,.169,14);
  head.finish();body.finish();softenCoat(bear);
  return {neck,legs,arms};
}


export function paradeBear(pivot,radius,fur,muzzle,ribbon){
  // Keep the same pivots as the old tightrope act. The pool swimmer has its
  // own posture and accessories, and continues to use bearRig.
  const bear=group(pivot,0,radius,0),torso=new Figure(bear);
  const dark=0x282128,hat=0x213249,legs=[],arms=[];
  const paw=new T.Color(fur).multiplyScalar(.62).toArray();
  torso.upright(fur,[
    [.507,-.118,.175,.226],[.591,-.111,.376,.374],[.731,-.067,.491,.483],
    [.916,-.031,.541,.554],[1.144,.006,.566,.583],[1.317,.043,.558,.602],
    [1.537,.045,.53,.558],[1.741,.011,.509,.524],[1.92,-.006,.545,.505],
    [2.029,-.004,.529,.481],[2.158,.032,.45,.431],[2.282,.068,.351,.357],
    [2.367,.139,.27,.301],[2.425,.157,.214,.223]],14);
  torso.upright(fur,[[.7,-.522,.053,.063],[.767,-.563,.097,.117],
    [.831,-.552,.104,.123],[.92,-.511,.052,.062]],8);
  const neck=group(bear,0,2.334,.246),head=new Figure(neck);
  neck.name='Balancing head';
  const mid=new T.Color(fur).lerp(new T.Color(muzzle),.55).getHex();
  // Reuse the meadow bear's tapered muzzle, ears, nose and inset eyes.
  const earStart=bearMask(head,fur,false,muzzle,mid,paw);
  const a=.19,c=Math.cos(a),sine=Math.sin(a);
  for(let i=0;i<head.xyz.length;i+=3){
    const y=head.xyz[i+1]-.897,z=head.xyz[i+2]-.774;
    head.xyz[i]*=1.126;
    if(i>=earStart){
      // Splay only the upper ear. Keep its root planted below the brim.
      const w=T.MathUtils.smoothstep(y,.14,.232);
      head.xyz[i]+=Math.sign(head.xyz[i])*w*(.091-Math.abs(head.xyz[i])*.142);
    }
    head.xyz[i+1]=.049+1.124*(y*c+z*sine);
    head.xyz[i+2]=.016+1.11*(z*c-y*sine);
  }
  if(ribbon!==null){
    // A narrow brim between the ears with the ribbon sewn into the hat.
    head.upright(hat,[[.317,-.014,.142,.138],[.334,-.014,.16,.163],
      [.358,-.014,.184,.186],[.383,-.014,.183,.184],[.393,-.014,.138,.142]],16);
    head.upright(([y])=>y>.402&&y<.467?ribbon:hat,[
      [.38,-.014,.137,.135],[.401,-.014,.14,.137],[.408,-.014,.148,.145],
      [.454,-.014,.151,.148],[.461,-.014,.147,.144],[.469,-.014,.149,.146],
      [.58,-.014,.17,.163],[.604,-.014,.166,.159],[.612,-.014,.152,.147]],16,[1]);
    torso.upright(([y])=>y<2.163?gold:ribbon,[
      [2.109,.02,.488,.458],[2.128,.028,.504,.481],[2.157,.031,.495,.473],
      [2.167,.034,.494,.472],[2.204,.053,.461,.45],[2.233,.064,.446,.433],
      [2.248,.063,.423,.423]],18,[]);
    torso.barrel(gold,[[.465,2.006,2.214,.197],[.539,2.005,2.215,.204],
      [.559,2.024,2.194,.174]],12);
  }
  for(const s of sides){
    const hip=group(bear,s*.268,0,0),leg=new Figure(hip);
    hip.name='Balancing leg';
    leg.upright(([y])=>y<.102?paw:fur,[
      [0,.037,.119,.182],[.031,.079,.154,.253],[.082,.078,.161,.258],
      [.131,.049,.154,.223],[.187,-.012,.137,.166],[.288,-.052,.15,.179],
      [.425,-.034,.181,.229],[.556,.006,.219,.279],[.731,.001,.263,.331],
      [.917,-.046,.272,.326,-s*.026],[1.058,-.081,.236,.297,-s*.073],
      [1.155,-.07,.166,.245,-s*.112]],10,[0]);
    const shoulder=group(bear,.455*s,1.984,0),arm=new Figure(shoulder);
    shoulder.name='Balancing arm';
    arm.upright(([y])=>y<-.802?paw:fur,[
      [-.901,.531,.073,.082,s*.25],[-.864,.518,.119,.112,s*.25],
      [-.805,.494,.141,.124,s*.244],[-.729,.476,.13,.129,s*.231],
      [-.637,.424,.122,.154,s*.214],[-.534,.321,.143,.178,s*.193],
      [-.432,.205,.17,.209,s*.171],[-.303,.082,.201,.23,s*.145],
      [-.12,.006,.226,.253,s*.076],[.022,-.014,.218,.246,s*.017],
      [.107,-.017,.167,.221,-s*.038],[.169,-.016,.096,.156,-s*.106]],10);
    for(let j=-1;j<=1;j++){
      const cut=j*j*.034;
      leg.rod(dark,[j*.075,.071,.292-cut],[j*.082,.034,.36-cut],.022,.005,5);
      const u=s*.248+j*.061;
      arm.rod(dark,[u,-.851,.586],[u,-.931+cut*.45,.573],.018,.004,5);
    }
    leg.finish();arm.finish();
    legs.push({s,hip,place:radius?sphereSole(hip,radius):null});
    arms.push({s,shoulder});
  }
  head.finish();torso.finish();softenCoat(bear);
  return {neck,legs,arms};
}

export function balancingBear(pivot,radius,fur,muzzle,ribbon){
  const {neck,legs,arms}=paradeBear(pivot,radius,fur,muzzle,ribbon);
  return d=>{
    const step=d*2.65;
    pivot.rotation.set(.039*Math.sin(step*.5),0,.072*Math.sin(step));
    neck.rotation.set(.117+.047*Math.cos(step*2),.257*Math.sin(.74*d),-.044*Math.sin(step));
    for(const {s,place} of legs){
      place(s*.158*Math.cos(step),.143*Math.max(0,s*Math.sin(step)));
    }
    for(const {s,shoulder} of arms){
      shoulder.rotation.z=s*.275+.236*Math.sin(step+.63);
      shoulder.rotation.x=-.20+s*.215*Math.cos(step);
    }
  };
}

// A flexible tube stays attached to the animated face. Sweep a series of
// cross sections around the centreline, with no extra allocations per frame.
function trunkMotion(head,grey,custom) {
  const parent=group(head,0,1.28,1.386);
  parent.name='Trunk';
  const {rings=24,count=12}=custom??{};
  const geo=new T.BufferGeometry();
  const positions=new T.BufferAttribute(new Float32Array((rings+1)*count*3),3);
  positions.setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position',positions);
  const indices=[];
  for(let i=0;i<rings;i++) for(let j=0;j<count;j++){
    const a=i*count+j,b=i*count+(j+1)%count;
    indices.push(a,b,a+count,a+count,b,b+count);
  }
  geo.setIndex(indices);
  const nose=new T.Mesh(geo,new T.MeshLambertMaterial({color:grey,side:T.DoubleSide}));
  nose.frustumCulled=false;
  parent.add(nose);
  const end=new Figure(group(parent));
  end.rod(grey,[0,0,-.022],[0,0,.018],.068,.08,12);
  for(const side of sides)end.rod(0x493e4b,[side*.032,0,.013],[side*.032,0,.022],.019);
  end.finish();
  if(custom)return custom.sweep(parent,nose,end.parent);
  const [a,b,c,d,h,p,t,u,v,aim]=Array.from({length:10},()=>new T.Vector3());
  // Bury the open first ring inside the cheek. The outlet and gesture
  // targets remain in the original coordinates for the performing rigs.
  a.set(0,.075,-.103);
  const path=new T.CatmullRomCurve3([a,b,c,d,h]);
  const forward=new T.Vector3(0,0,1);
  const smooth=T.MathUtils.smoothstep;
  return (time,dt,car,distance)=>{
    const reach=smooth(distance,38,63)*(1-smooth(distance,67,83));
    const wind=Math.sin(time*1.58);
    aim.copy(car);
    aim.x=-3.42;
    aim.z=T.MathUtils.clamp(car.z-7,-26,-21);
    aim.y=T.MathUtils.clamp(car.y+1.3,28.5,34);
    parent.worldToLocal(aim).clampLength(.78,1.34);
    b.set(.014*wind,-.36,.08+reach*.07);
    c.set(.045*wind,-.783,.16).lerp(p.copy(aim).multiplyScalar(.51).addScaledVector(forward,.05),reach);
    c.y-=.34*reach;
    d.set(.071*wind,-1.05,.34).lerp(p.copy(aim).multiplyScalar(.85),reach);
    d.y-=.2*reach;
    h.set(.103*wind,-.87+.071*Math.cos(time*1.9),.55).lerp(aim,reach);
    for(let i=0;i<=rings;i++){
      const w=i/rings;
      path.getPoint(w,p);
      path.getTangent(w,t);
      if(i===0)u.set(1,0,0);
      u.addScaledVector(t,-u.dot(t)).normalize();
      v.crossVectors(t,u);
      const radius=.066+.125*(1-w)**2+.003*Math.cos(i*Math.PI);
      for(let j=0;j<count;j++){
        const angle=2*Math.PI*j/count;
        const x=radius*Math.cos(angle),y=radius*Math.sin(angle);
        positions.setXYZ(i*count+j,p.x+u.x*x+v.x*y,p.y+u.y*x+v.y*y,p.z+u.z*x+v.z*y);
      }
    }
    positions.needsUpdate=true;
    geo.computeVertexNormals();
    end.parent.position.copy(h);
    end.parent.quaternion.setFromUnitVectors(forward,t);
  };
}

function koala(m,move) {
  const fur=0x888984,bib=0xf4edda,coal=0x2c2828,slate=0x626360;
  // The spine bows over the hips. The pale bib follows the throat
  // and the soft belly, without a second surface over the chest.
  m.upright(([y],u,v)=>v>.68&&y>.17?bib:v>.58&&y>.13?0xc6c3b5:fur,[
    [0,-.107,.203,.195],[.049,-.124,.31,.268],[.152,-.1,.376,.342],
    [.294,-.074,.397,.378],[.442,-.05,.386,.37],[.582,-.048,.356,.343],
    [.738,-.019,.327,.306],[.821,.033,.287,.268],[.922,.088,.219,.212],
    [.991,.123,.161,.17]],16,[0]);
  for(const s of sides){
    // Knees at the sides, long hind feet turned slightly in.
    m.upright(fur,[[.019,-.011,.129,.151,s*.281],[.093,.042,.171,.221,s*.299],
      [.215,.078,.187,.253,s*.31],[.319,.102,.168,.227,s*.32],
      [.408,.121,.125,.156,s*.313],[.465,.093,.059,.09,s*.29]],10);
    m.upright(slate,[[0,.286,.074,.173,s*.236],[.046,.28,.094,.206,s*.233],
      [.096,.239,.09,.156,s*.24],[.151,.194,.069,.112,s*.254]],8,[0]);
    // Each arm wraps around a knee and finishes in a relaxed grip.
    m.sweep(fur,[[s*.225,.776,.04,.092],[s*.307,.691,.064,.133],
      [s*.367,.573,.098,.125],[s*.414,.471,.159,.098],
      [s*.416,.419,.24,.096],[s*.363,.379,.332,.09],
      [s*.281,.347,.395,.071]],10);
    m.sweep(slate,[[s*.29,.351,.386,.062],[s*.249,.324,.423,.072],
      [s*.204,.276,.442,.054],[s*.18,.244,.447,.031]],8);
    for(let i=-1;i<=1;i++){
      const x=s*(.195+i*.033),y=.262+i*.012;
      m.upright(coal,[[y-.063,.457,.004,.004,x-s*.014],[y-.037,.482,.01,.01,x],
        [y,.473,.015,.019,x]],5,[]);
    }
  }
  const head=move.watch([0,.904,.114]);
  // Broad cheeks, low forehead and a continuous folded ear with a
  // recessed centre. The rim thickens towards the outside of the head.
  head.upright(([y],u,v)=>y<.982&&v>.31?bib:fur,[
    [.853,.207,.126,.112],[.89,.209,.204,.164],[.951,.195,.263,.201],
    [1.027,.171,.291,.228],[1.102,.148,.283,.229],
    [1.192,.136,.246,.207],[1.253,.123,.183,.158],
    [1.291,.12,.112,.097],[1.304,.12,.046,.053]],16);
  for(const s of sides){
    head.surface(([,,c])=>c,16,[
      [.29,.004,slate],[.72,.024,slate],[.94,.061,fur],[1,.123,fur],
      [.93,.177,0xa09e97],[.77,.205,0xd5d0bf],[.61,.198,bib],
      [.49,.174,0xe3d4c2],[.22,.157,0xb59b84]
    ],([r,z],u,v)=>[s*.285+r*(.151*u-s*.018*v),1.172-r*.174*v,z-.034*s*r*u]);
    bead(head,0x251d18,s*.144,1.067,.359,.022,.019);
  }
  head.barrel(bib,[[.318,.882,1.035,.293],[.393,.891,1.012,.242],
    [.437,.908,.984,.154],[.445,.93,.962,.075]],10,[1]);
  head.upright(coal,[[.942,.443,.043,.024],[.977,.438,.08,.048],
    [1.015,.424,.085,.057],[1.061,.402,.073,.05],
    [1.11,.378,.055,.041],[1.139,.354,.029,.024]],12);
  head.finish();
}

// Give the overlapping white breast and moving neck one rounded light
// contour in the rest pose. Only the feather roots share these normals.
function softenBreast(figure,shortNeck=false){
  const count=figure.xyz.length/3,offset=figure.parent.name==='Neck'?figure.parent.position:new T.Vector3();
  figure.shapeNormals=({position,normal})=>{
    const p=new T.Vector3(),n=new T.Vector3(),target=new T.Vector3();
    const {smoothstep}=T.MathUtils;
    for(let i=0;i<count;i++){
      const {x,y,z}=p.fromBufferAttribute(position,i).add(offset);
      const blend=shortNeck
        ?smoothstep(z,.154,.27)*smoothstep(y,.435,.582)*(1-smoothstep(y,.689,.805))
        :smoothstep(z,.046,.168)*smoothstep(y,.844,1.026)*(1-smoothstep(y,1.145,1.309));
      if(!blend)continue;
      if(shortNeck)target.set(1.28*x,y-.502,z-.269).normalize();
      else target.set(1.37*x,.79*(y-1.032),z-.148).normalize();
      n.fromBufferAttribute(normal,i).lerp(target,blend).normalize();
      normal.setXYZ(i,n.x,n.y,n.z);
    }
  };
}

function egret(m,move,crane=false){
  const white=0xfffdf5,pearl=0xe9edeb,slate=0x343942,leg=crane?0x3c3e44:0x343033;
  // A heron's back sweeps up into fine plumes. The crane carries a
  // deeper breast and black, drooping secondaries above the short tail.
  m.barrel(white,crane?[
    [-.791,.93,1.004,.091],[-.663,.878,1.083,.226],[-.43,.806,1.183,.432],
    [-.201,.748,1.236,.53],[.021,.744,1.249,.513],[.194,.788,1.236,.393],
    [.305,.867,1.199,.28],[.362,.956,1.142,.148]
  ]:[
    [-.811,1.075,1.107,.063],[-.651,1,1.133,.206],[-.454,.918,1.188,.341],
    [-.257,.834,1.212,.414],[-.085,.786,1.199,.445],[.071,.79,1.185,.426],
    [.172,.815,1.18,.373],[.247,.859,1.174,.302],[.297,.92,1.158,.218],
    [.323,.974,1.132,.144],[.334,1.011,1.098,.069]
  ],12);
  if(!crane)softenBreast(m);
  for(const s of sides){
    m.barrel(([z],u,v)=>crane&&z<-.384?slate:v>.42?0xdce3e3:pearl,crane?[
      [-.846,.816,.849,.035,.088*s],[-.729,.841,1.02,.125,.121*s],
      [-.581,.876,1.109,.163,.147*s],[-.402,.89,1.175,.174,.188*s],
      [-.367,.889,1.192,.181,.199*s],[-.152,.886,1.217,.169,.218*s],
      [.031,.927,1.199,.114,.212*s],[.161,1.013,1.157,.068,.162*s]
    ]:[
      [-.886,1.116,1.14,.029,.07*s],[-.662,1.029,1.158,.105,.118*s],
      [-.438,.944,1.194,.132,.151*s],[-.243,.89,1.19,.139,.178*s],
      [-.04,.886,1.179,.119,.191*s],[.102,.943,1.131,.073,.18*s],
      [.165,1.013,1.099,.043,.148*s]
    ],8);
    // A shallow hock and slightly staggered feet, with three toes
    // spreading forwards and a short rear toe for balance.
    const x=s*(crane?.103:.081),z=-.151+s*.051,w=crane?.022:.016;
    m.upright(leg,[[.016,z,w*1.3,.034,x],[.058,z-.007,w,w,x],
      [.403,z-.041,w,w,x],[.443,z-.052,w*1.38,w*1.47,x],
      [.479,z-.045,w*1.13,w*1.16,x],[.695,-.142+s*.024,w*1.24,w*1.19,x],
      [.861,-.089,w*1.91,w*1.96,x]],6,[]);
    for(const toe of [-1,0,1,2]){
      const dx=toe===2?.023*s:toe*.076,dz=toe===2?-.095:.19-.041*Math.abs(toe);
      m.upright(leg,[[0,z+dz*.88,.007,.013,x+dx],[.013,z+dz*.64,.011,.028,x+dx*.69],
        [.028,z,.014,.03,x]],4,[]);
    }
  }
  // Preserve both working pivots and the exact bill tip used by the
  // hat workshop and switchboard. The neck curves between the pivots.
  const neck=move.watch([0,1.097,.202],.18,null,true);
  neck.upright(([y],u,v)=>crane&&y>.308&&v>-.51?slate:white,crane?[
    [-.162,-.026,.147,.169],[0,.019,.121,.134],[.124,.035,.102,.106],
    [.228,.032,.093,.091],[.315,-.014,.082,.084],[.341,-.022,.077,.081],[.371,-.031,.073,.078],
    [.457,-.043,.069,.072],[.532,-.041,.067,.067],[.627,-.025,.066,.064],
    [.735,.016,.074,.075],[.801,.047,.08,.084]
  ]:[
    // Bury the lower rings in the breast, widening over the joint before
    // tapering into the S-bend. The first ring stays hidden during a bow.
    [-.161,-.062,.05,.061],[-.123,-.052,.104,.12],[-.081,-.031,.134,.154],
    [-.036,-.01,.147,.163],[.013,.017,.142,.153],[.065,.045,.123,.128],
    [.109,.064,.102,.107],[.151,.073,.084,.09],[.188,.069,.074,.08],
    [.23,.04,.064,.076],[.327,-.043,.055,.067],[.439,-.104,.049,.06],
    [.511,-.124,.047,.056],[.568,-.125,.046,.055],[.625,-.108,.046,.055],
    [.671,-.081,.048,.058],[.711,-.043,.051,.06],[.756,.016,.054,.064],
    [.798,.059,.05,.054]
  ],10,[]);
  const head=move.watch([0,.794,.064],.82,neck);
  if(crane){
    // Two contiguous rings define the colour break at the base of the
    // bill, so the feather line stays clean at close range.
    head.barrel(([z],u,v)=>{
      if(z>.19)return v>.45?0x837653:0xb5a365;
      return v>-.55&&z>-.055?slate:white;
    },[
      [-.088,.767,.849,.062],[-.032,.716,.891,.16],[.039,.682,.916,.221],
      [.106,.689,.901,.207],[.154,.722,.877,.163],[.187,.742,.843,.139],
      [.193,.743,.84,.137],[.239,.745,.831,.118],[.297,.748,.816,.089],
      [.508,.755,.8,.062],[.69,.762,.782,.029],[.739,.766,.772,.007]
    ],12);
    head.barrel(0xc53631,[[-.047,.858,.888,.052],[.015,.889,.93,.132],
      [.077,.875,.924,.14],[.121,.862,.899,.091],[.154,.852,.872,.044]],8);
    for(const s of sides){
      bead(head,0xbd822f,s*.091,.813,.116,.021);
      bead(head,0x181713,s*.104,.814,.12,.013);
    }
  }else{
    // A flatter skull behind the long, slender bill. The eye is set
    // into the tapered cheek just behind the ochre lores.
    head.face(([z],u,v)=>z<.161?white:v>.45?0xd58426:0xf2b433,[
      [-.048,.778,.831,.047],[-.012,.743,.866,.119],[.033,.719,.883,.161],
      [.079,.713,.888,.17],[.119,.731,.874,.139],[.156,.752,.847,.103],
      [.163,.754,.844,.099],[.215,.759,.833,.085],[.295,.758,.812,.069],
      [.506,.759,.795,.047],[.69,.764,.777,.021],[.739,.766,.772,.006]
    ],12,{row:4,y:.809,h:.0155,d:.014,rim:0xe5a82c,pupil:.68});
  }
  if(!crane)softenBreast(neck);
  neck.finish();
  head.finish();
}
// A shallow side-facing dome shares the surrounding indexed draw.
function sideDot(m,color,s,x,y,z,r){
  m.surface(color,9,[0],(_,u,v)=>[s*(x+r*.45*(1-u*u-v*v)),y+r*u,z+s*r*v],[1]);
}
function hornbill(m,move) {
  const raven=0x242936,wing=0x38444c,ivory=0xfff2d5,amber=0xf8ae25;
  // Folded primaries sit over a white vent and a banded tail.
  m.barrel(([z],u,v)=>rgbOf(v>.46&&z<.054?ivory:raven),[
    [-.563,.37,.52,.158],[-.421,.254,.582,.35],[-.212,.193,.651,.483],
    [-.017,.19,.689,.499],[.137,.242,.695,.421],[.246,.364,.676,.293],
    [.291,.474,.634,.158]],8);
  m.barrel(([z])=>rgbOf(z>-.57||z<-.858?ivory:raven),[
    [-1.03,.327,.352,.195],[-.956,.326,.38,.273],[-.878,.343,.394,.277],
    [-.847,.344,.406,.27],[-.608,.374,.461,.245],[-.552,.382,.479,.237],
    [-.36,.409,.522,.199]],5,[0]);
  for(const s of sides){
    m.barrel(([z])=>rgbOf(z<-.534?ivory:wing),[
      [-.698,.389,.424,.052,.108*s],[-.547,.347,.501,.106,.147*s],
      [-.519,.34,.517,.113,.157*s],[-.298,.327,.611,.156,.193*s],
      [-.068,.374,.643,.144,.197*s],[.065,.452,.583,.068,.188*s]],6);
    const x=s*.09;
    m.upright(ink,[[.03,-.164,.029,.034,x],[.124,-.184,.032,.036,x],[.273,-.105,.042,.05,x]],5,[]);
    for(const j of [-1,1])m.upright(ink,[[0,-.079,.013,.024,x+s*j*.029],
      [.037,-.094,.024,.045,x+s*j*.022],[.058,-.159,.023,.033,x]],4,[]);
  }
  const neck=move.watch([0,.54,.202],.18,null,true);
  neck.upright(raven,[[-.138,-.056,.157,.143],[.014,-.014,.148,.141],
    [.159,.017,.12,.115],[.283,.051,.103,.107]],8,[]);
  const head=move.watch([0,.262,.064],.82,neck);
  head.face(raven,[[-.095,.197,.291,.102],[-.021,.135,.384,.243],
    [.102,.119,.421,.278],[.176,.151,.398,.235],[.237,.194,.352,.166]],8,
    {row:2,y:.282,h:.024,d:.024,iris:0x0f1013});
  // Curve the bill down underneath the rising orange casque.
  head.barrel(([z],u,v)=>rgbOf(z<.235?0xb54a24:v>.65?0xd67a1b:0xffcb40),[
    [.155,.182,.362,.161],[.245,.17,.372,.19],[.38,.179,.359,.181],
    [.537,.178,.31,.136],[.663,.158,.236,.081],[.732,.119,.178,.047],
    [.754,.094,.127,.017]],8,[1]);
  head.barrel(([z],u,v)=>rgbOf(v<0&&z<.39?0xea5424:amber),[
    [.117,.33,.382,.123],[.193,.329,.466,.152],[.293,.345,.483,.157],
    [.397,.33,.456,.119],[.484,.342,.446,.076],[.537,.402,.47,.034]],6);
  neck.finish();head.finish();
}

function deer(m,move,stag) {
  const fawn=stag?0xa77551:0xc49269;
  // Roll the rib sections upright into the throat. The top and bottom
  // points advance independently so there is no cut across the withers.
  m.surface(([z],u,v)=>v>.72&&z>.51?0xe9c497:v>.8?0xd5a779:fawn,12,[
    [-.886,.994,1.207,.229],[-.801,.839,1.345,.445],[-.657,.751,1.407,.537],
    [-.487,.776,1.39,.514],[-.211,.823,1.346,.507],[.056,.763,1.34,.55],
    [.256,.733,1.357,.572,.225],[.421,.749,1.401,.546,.326],
    [.538,.801,1.447,.48,.382],[.635,.943,1.502,.402,.426],
    [.67,1.16,1.553,.31,.47],[.746,1.332,1.625,.257,.543],
    [.813,1.512,1.708,.23,.606],[.84,1.656,1.763,.218,.657]
  ],([vent,lo,hi,w,back=vent],u,v)=>
    [u*w*.5,(lo+hi-(hi-lo)*v)*.5,(vent+back+(vent-back)*v)*.5]);
  const head=move.watch([0,1.70,.738]);
  if(!stag&&move.cap===paradeRed)partyCap(head,1.865,.792,.091,paradeRed);
  if(move.dressed)frill(m,1.535,.609,.229);
  head.face(([z],u,v)=>v>.53&&z>.76?0xf3d2a0:fawn,[
    [.601,1.677,1.803,.136],[.687,1.623,1.871,.247],[.766,1.586,1.89,.303],
    [.866,1.591,1.853,.291],[.94,1.603,1.78,.215],[1.058,1.563,1.704,.161],
    [1.143,1.56,1.668,.158],[1.166,1.582,1.658,.121]],12,
    {row:3,y:1.744,h:.024,d:.024,iris:0x211d1a});
  head.barrel(0x342822,[[1.123,1.6,1.665,.133],[1.161,1.599,1.678,.144],[1.192,1.612,1.66,.095]],6);
  for(const s of sides){
    limb(m,fawn,s*.154,-.612,1.256,.101,true,.098*s-.061,.134,true);
    limb(m,fawn,s*.154,.414,1.212,.091,false,.102*s,.106,true);
    head.upright(fawn,[[1.775,.746,.035,.044,s*.081],[1.855,.702,.079,.046,s*.174],
      [1.936,.668,.058,.036,s*.23],[1.981,.656,.009,.009,s*.28]],6);
    head.upright(0xe6b68d,[[1.809,.76,.021,.01,s*.13],[1.858,.741,.054,.017,s*.17],
      [1.955,.689,.011,.008,s*.256]],5);
    if(stag){
      head.sweep(cocoa,[[s*.079,1.823,.805,.034],[s*.186,1.979,.775,.031],
        [s*.249,2.108,.655,.026],[s*.314,2.245,.554,.021],[s*.365,2.374,.482,.005]],6);
      head.sweep(cocoa,[[s*.211,2.024,.742,.025],[s*.191,2.154,.811,.018],[s*.182,2.285,.843,.004]],5);
      head.sweep(cocoa,[[s*.293,2.19,.592,.02],[s*.388,2.287,.654,.014],[s*.429,2.351,.671,.004]],5);
    }
  }
  head.finish();
  m.sweep((row,u,v)=>v>.4?fawn:chalk,[[0,1.278,-.772,.058],
    [0,1.205,-.898,.076],[0,1.136,-.959,.055],[0,1.067,-.982,.009]],6);
}

function goose(m,move) {
  const foot=0xed832a;
  m.barrel(chalk,[[-.849,.588,.64,.094],[-.631,.415,.656,.339],
    [-.455,.289,.68,.485],[-.227,.224,.702,.563],[.034,.219,.706,.57],
    [.225,.255,.687,.487],[.389,.343,.655,.359],[.492,.449,.614,.196]],10);
  softenBreast(m,true);
  for(const s of sides){
    // A low folded wing follows the back into the narrow tail.
    m.barrel(0xf1ece1,[[-.736,.52,.579,.079,s*.126],[-.437,.396,.631,.166,s*.193],
      [-.184,.362,.636,.167,s*.245],[.029,.406,.635,.139,s*.236],
      [.154,.479,.601,.066,s*.206]],8,[0]);
  }
  const feet=[];
  for(const s of sides){
    const x=s*.112,start=m.xyz.length;
    m.upright(foot,[[.027,-.079,.03,.035,x],[.146,-.113,.029,.034,x],
      [.298,-.064,.042,.046,x]],6,[]);
    const ankle=m.xyz.length;
    // One uninterrupted web per foot, scalloped between the toe tips.
    const toes=[[-.035,-.113],[-.065,.109],[-.026,.094],[.012,.147],
      [.048,.106],[.095,.112],[.032,-.107]].map(([u,z])=>[x+u*s,0,z]);
    for(let j=0;j<toes.length;j++){
      const a=toes[j],b=toes[(j+1)%toes.length];
      m.tri(foot,[x,.052,-.077],a,b);m.tri(foot,[x,0,-.059],b,a);
    }
    feet.push({start,ankle,end:m.xyz.length,side:s});
  }
  if(m.parent.userData.animal==='walker')m.parent.userData.webbedFeet=feet;
  const head=move.watch([0,.562,.382]);
  head.face(chalk,[[.261,1.093,1.19,.127],[.343,1.042,1.255,.23],
    [.458,1.03,1.275,.247],[.535,1.063,1.229,.192],[.583,1.083,1.178,.123]],8,
    {row:2,y:1.161,h:.017,d:.017,iris:0x211f1a});
  head.upright(chalk,[[.441,.306,.142,.138],[.606,.345,.128,.14],
    [.739,.387,.09,.103],[.875,.379,.073,.079],[.996,.368,.069,.074],
    [1.082,.386,.083,.092],[1.136,.42,.093,.095]],8,[]);
  softenBreast(head,true);
  head.barrel(([z],u,v)=>rgbOf(v>.4?foot:0xffad33),[
    [.512,1.061,1.181,.147],[.604,1.054,1.138,.145],[.738,1.05,1.106,.142],
    [.798,1.055,1.095,.098]],6,[1]);
  if(move.dressed)frill(head,.919,.372,.138,0xd73750);
  if(move.cap===paradeRed)partyCap(head,1.261,.401,.085,paradeRed);
  head.finish();
}

function camel(m,move){
  const coat=0xd2a36c,ruff=0x986746;
  // Narrow the crown of the single hump without pinching the ribcage.
  const back=[[-1.09,1.279,1.556,.274],[-1.026,1.103,1.688,.517],
    [-.863,1.027,1.785,.72],[-.667,1.004,1.839,.786],[-.531,.981,2.008,.803],
    [-.374,.946,2.194,.805],[-.238,.919,2.248,.81],[-.105,.898,2.228,.822],
    [.034,.881,2.091,.839],[.195,.89,1.86,.857],[.353,.92,1.794,.849],
    [.535,.979,1.776,.808],[.718,1.052,1.697,.715],[.896,1.213,1.549,.417]];
  m.surface(coat,12,back,([z,lo,hi,w],u,v)=>{
    const y=(lo+hi-(hi-lo)*v)*.5;
    return [u*w*.5*(1-.42*T.MathUtils.smoothstep(y,1.557,2.184)),y,z];
  });
  // Follow the low throat forward before curling back under the jaw.
  m.sweep(coat,[[0,1.374,.583,.296],[0,1.317,.821,.266],[0,1.33,1.03,.228],
    [0,1.433,1.218,.224],[0,1.624,1.339,.196],[0,1.831,1.393,.168],
    [0,2.076,1.367,.156],[0,2.358,1.288,.161]],10);
  m.sweep(ruff,[[0,1.619,-.968,.073],[0,1.367,-1.104,.052],[.012,.899,-1.151,.036],
    [.023,.765,-1.191,.079],[.04,.584,-1.258,.019]],6);
  for(const s of sides)for(const fore of [false,true]){
    const x=s*.243,z=fore?.611:-.757,b=fore?-.018:-.142;
    const stride=s*(fore?-.067:.093)+(fore?.015:-.064),foot=z+stride;
    const leg=legAt(m,x,z,1.22,stride+.063,.147,true);
    leg.upright(ruff,[[0,foot+.063,.088,.147,x],[.059,foot+.063,.099,.149,x],
      [.134,foot+.008,.068,.084,x]],8);
    leg.upright(coat,[[.109,foot+.009,.067,.077,x],[.241,foot-.034,.059,.062,x],
      [.469,z+b*.8+stride*.6,.049,.057,x],[.619,z+b+stride*.54,.082,.086,x],
      [.712,z+b*.874+stride*.42,.069,.071,x],[.935,z+stride*.195,.088,.121,x],
      [1.118,z-b*.34,.141,.186,x*.955],[1.335,z,.181,.26,x*.857],
      [1.565,z,.122,.164,x*.762]],7);
    leg.finish();
  }
  if(move.dressed)frill(m,2.084,1.36,.273);
  const h=move.watch([0,2.28,1.29]);
  h.face(coat,[[1.063,2.266,2.466,.15],[1.174,2.178,2.542,.306],
    [1.308,2.16,2.599,.387],[1.432,2.187,2.552,.371],[1.534,2.204,2.468,.291],
    [1.701,2.201,2.424,.252],[1.786,2.225,2.418,.243]],10,
    {row:3,y:2.409,h:.026,d:.026,iris:0x261c14});
  h.barrel(0xeac08b,[[1.652,2.248,2.406,.226],[1.757,2.195,2.431,.295],
    [1.862,2.217,2.416,.271],[1.902,2.245,2.357,.218]],8);
  for(const s of sides){
    h.upright(ruff,[[2.443,1.219,.056,.054,s*.123],[2.548,1.196,.073,.053,s*.174],
      [2.621,1.167,.041,.038,s*.184],[2.651,1.148,.017,.019,s*.186]],6);
    bead(h,0x67452c,s*.126,2.354,1.859,.018,.025);
  }
  h.finish();
}

function komodo(m,move){
  const hide=0x84764b,throat=0xc6a669,claw=0x413833;
  // A single skin from the off-centre tip to the shoulders. The heavy
  // belly hangs between the girdles and rises under the throat.
  const skin=([z],u,v)=>rgbOf(v>.64?throat:v<-.76?0x726642:hide);
  m.barrel(skin,[[-2.664,.018,.052,.023,-.451],[-2.514,.012,.077,.063,-.345],
    [-2.303,.014,.118,.106,-.213],[-2.082,.02,.168,.16,-.112],
    [-1.855,.031,.244,.219,-.04],[-1.623,.052,.329,.285,.007],
    [-1.398,.079,.405,.351,.027],[-1.149,.107,.485,.427,.02],
    [-.931,.151,.552,.534],[-.747,.166,.599,.625],[-.559,.148,.643,.697],
    [-.336,.11,.673,.773],[-.109,.096,.687,.802],[.124,.112,.683,.768],
    [.343,.145,.665,.674],[.525,.18,.643,.611],[.682,.218,.612,.52],
    [.833,.256,.601,.455],[.984,.302,.59,.383]],12);
  for(const s of sides)for(const fore of [true,false]){
    const z=(fore?.489:-.58)+s*(fore?.063:-.098);
    const bend=fore?-.176:.14,wrist=fore?.038:-.144;
    const r=fore?.149:.179;
    m.sweep(hide,[[.173*s,.416,z,r],[.329*s,.379,z+.22*bend,r*1.025],
      [.441*s,.338,z+.69*bend,r*.836],[.534*s,.29,z+bend,r*.668],
      [.59*s,.223,z+bend*.807,.091],[.605*s,.153,z+(bend+wrist)*.5,.084],
      [.587*s,.079,z+wrist,.063]],8);
    m.upright(hide,[[0,z+wrist+.045,.079,.069,.621*s],
      [.054,z+wrist+.05,.106,.104,.617*s],[.117,z+wrist,.062,.069,.592*s]],7);
    // Five splayed toes, with the claws following the individual rays.
    for(let j=-2;j<=2;j++){
      const angle=(fore?.17:.54)+j*.448,dx=s*Math.sin(angle),dz=Math.cos(angle);
      const length=.234-.026*j*j+.013*j,at=(t,y,r)=>[.62*s+dx*t,y,z+wrist+.07+dz*t,r];
      m.sweep(([row])=>rgbOf(row[3]<.021?claw:hide),[
        at(.033,.051,.034),at(length*.59,.038,.028),
        at(length*.868,.035,.019),at(length,.009,.005)],5);
    }
  }
  const h=move.watch([0,.427,.829]);
  h.face(hide,[[.69,.288,.566,.366],[.813,.257,.621,.448],[.953,.262,.659,.526],
    [1.087,.276,.645,.534],[1.204,.304,.587,.477],[1.364,.316,.521,.425],
    [1.475,.318,.471,.351],[1.52,.336,.438,.243]],10,
    {row:3,y:.505,h:.028,d:.032,iris:0x29251c});
  h.barrel(throat,[[.756,.254,.359,.332],[.869,.204,.359,.41],
    [1.046,.201,.364,.489],[1.236,.217,.359,.45],
    [1.428,.258,.349,.369],[1.506,.289,.344,.266]],8);
  for(const s of sides){
    bead(h,claw,.172*s,.426,1.463,.013);
    bead(h,0x544632,.258*s,.404,.945,.022,.035);
  }
  const tongue=group(h.parent,0,.319,1.488),fork=new Figure(tongue);
  fork.sweep(0xcf7b78,[[0,0,0,.019],[0,-.021,.097,.018],[0,-.04,.172,.014]],6);
  for(const s of sides)fork.rod(0xc66b73,[0,-.04,.17],[s*.05,-.074,.307],.014,.003,5);
  fork.finish();h.finish();
  m.parent.userData.tongue=tongue;
}

function crocodile(m,move){
  const hide=0x42865a,scute=0x285f49,belly=0xd6d982;
  const back=[[-2.634,.021,.057,.03,.373],[-2.434,.019,.119,.086,.243],
    [-2.192,.026,.191,.149,.138],[-1.92,.042,.262,.222,.069],
    [-1.67,.05,.347,.342,.023],[-1.396,.069,.409,.418],[-1.141,.089,.477,.515],
    [-.874,.105,.566,.623],[-.594,.119,.606,.708],[-.311,.11,.651,.808],
    [-.031,.125,.667,.835],[.232,.136,.659,.759],[.45,.169,.611,.676],
    [.649,.199,.58,.54],[.81,.223,.526,.453],[1.035,.285,.542,.363]];
  m.barrel((row,u,v)=>rgbOf(v>.72?belly:hide),back);
  // Paired crests sit on the same sections as the hide, shrinking into
  // one low keel where the tail starts to curl.
  for(let i=1;i<back.length-2;i++){
    const [z,lo,hi,w,x=0]=back[i],r=Math.min(.106,w*.225);
    for(const s of i<4?[0]:sides){
      const cx=x+s*.211*w,y=hi-(s?.071:.023)*(hi-lo);
      const a=[cx-r*.645,y-r*.29,z],b=[cx+r*.645,y-r*.29,z];
      const aft=[cx,y-r*.645,z-r*1.44],fore=[cx,y-r*.15,z+r*1.037];
      const point=[cx,y+r*.93,z-r*.318];
      m.tri(scute,a,fore,point);m.tri(scute,fore,b,point);
      m.tri(scute,b,aft,point);m.tri(scute,aft,a,point);
    }
  }
  for(const s of sides)for(const front of [true,false]){
    const z=(front?.503:-.684)+s*(front?.045:-.058),k=front?-.16:.139;
    const heel=z+(front?.066:-.164);
    m.sweep(hide,[[s*.195,.369,z,.146],[s*.373,.321,z+k*.55,.14],
      [s*.515,.277,z+k,.11],[s*.56,.201,z+k*.88,.093],
      [s*.559,.132,z+(heel-z)*.45,.074],[s*.533,.074,heel,.067]],7);
    m.upright(hide,[[0,heel+.055,.103,.113,s*.568],[.043,heel+.051,.111,.13,s*.57],
      [.109,heel,.063,.074,s*.536]],6);
    for(let j=-1;j<=1;j++){
      const x=s*(.576+.041*j);
      m.sweep(hide,[[x,.044,heel+.083,.042],[x+s*(.04+j*.058),.022,heel+.248-.029*j*j,.017]],5);
    }
  }
  const h=move.watch([0,.387,.806]);
  h.barrel(hide,[[.657,.24,.546,.423],[.874,.226,.609,.544],[1.047,.244,.606,.58],
    [1.205,.284,.532,.513],[1.372,.309,.474,.436],[1.678,.304,.442,.339],
    [1.836,.297,.457,.332],[1.953,.302,.472,.311],[2.018,.332,.433,.18]],10);
  h.barrel(belly,[[.756,.209,.338,.357],[1.019,.186,.364,.51],[1.301,.201,.366,.431],
    [1.685,.23,.352,.323],[1.934,.241,.351,.314],[2.014,.271,.353,.189]],8);
  for(const s of sides){
    h.upright(hide,[[.471,1.081,.126,.159,s*.153],[.582,1.062,.114,.127,s*.17],
      [.645,1.081,.082,.092,s*.174],[.666,1.096,.046,.052,s*.178]],7);
    bead(h,0x1d211a,s*.255,.592,1.125,.036);
    bead(h,scute,s*.088,.447,1.91,.023,.034);
    for(let j=0;j<5;j++){
      const z=1.264+j*.147,x=s*(.235-.018*j);
      h.upright(chalk,[[j%2?.302:.284,z,.004,.005,x],[.367,z,.019,.028,x]],5);
    }
  }
  h.finish();
}

function kangaroo(m,move) {
  const fur=0xbc8964,sand=0xffdaa0,tip=0x673829;
  // Keep the paired legs in the body draw. The pad and the circuits
  // use the same leg ranges, with different spans and body lean.
  const ends={};
  const bib=([y],u,v)=>rgbOf(v>.71&&y>.531?sand:fur);
  m.upright(bib,[[.473,-.21,.127,.14],[.587,-.171,.234,.279],[.739,-.136,.273,.356],
    [.898,-.109,.284,.364],[1.021,-.047,.249,.332],[1.154,.076,.196,.274],
    [1.259,.183,.169,.224],[1.345,.252,.124,.168],
    [1.451,.304,.102,.126],[1.56,.343,.102,.119]],10,[0]);
  ends.trunk=m.xyz.length;
  m.sweep(fur,[[0,.764,-.17,.204],[0,.679,-.396,.211],[0,.502,-.622,.157],
    [0,.312,-.849,.118],[0,.164,-1.086,.09],[.01,.079,-1.327,.064],
    [.033,.049,-1.527,.043],[.065,.043,-1.719,.024],[.104,.071,-1.87,.009]],7);
  ends.tail=m.xyz.length;
  // The two adults on each circuit carry a joey. The smaller
  // kangaroo and the static casts keep their original silhouette.
  if(m.parent.userData.animal==='bounding'&&m.parent.scale.x>1.5){
    m.upright(sand,[[.553,.123,.081,.081],[.611,.196,.131,.129],
      [.7,.239,.163,.168],[.784,.262,.157,.169]],9,[0]);
    m.upright(0x754330,[[.763,.274,.156,.16],[.786,.275,.16,.165],
      [.798,.275,.145,.15]],9,[1]);
    ends.pouch=m.xyz.length;
    const down=0xd9a173;
    m.upright(down,[[.727,.316,.062,.066],[.823,.325,.078,.079],[.899,.35,.072,.068]],8,[]);
    m.barrel(down,[[.274,.852,.944,.091],[.329,.813,1.009,.184],
      [.399,.826,1.008,.201],[.457,.839,.962,.157],[.548,.852,.923,.078]],8);
    m.barrel(tip,[[.526,.881,.923,.076],[.558,.878,.914,.066],[.568,.887,.907,.047]],6,[1]);
    for(const s of sides){
      m.upright(([y],u,v)=>rgbOf(y>1.08?tip:v>.65?0x915e48:down),[[.959,.354,.023,.026,.04*s],[1.017,.341,.038,.034,.066*s],
        [1.084,.317,.029,.021,.102*s],[1.12,.299,.006,.006,.121*s]],6,[1]);
      m.upright(0x241816,[[.904,.434,.009,.008,.087*s],[.922,.434,.016,.017,.087*s],
        [.94,.434,.008,.008,.087*s]],5);
    }
    ends.joey=m.xyz.length;
  }
  const head=move.watch([0,1.489,.335]);
  head.face(fur,[[.18,1.512,1.67,.16],[.291,1.45,1.788,.294],
    [.385,1.45,1.806,.32],[.484,1.474,1.751,.288],[.582,1.481,1.666,.217],
    [.697,1.495,1.627,.164],[.747,1.521,1.608,.126]],10,
    {row:3,y:1.646,h:.024,d:.023,iris:0x221916});
  head.barrel(tip,[[.676,1.56,1.632,.132],[.737,1.547,1.641,.157],[.778,1.561,1.617,.115]],6,[1]);
  const ear=([y],u,v)=>rgbOf(y>2.037?tip:v>.65?0x915e48:fur);
  const wrist=ends.pouch?.213:.148;
  for(const s of sides){
    head.upright(ear,[[1.72,.346,.039,.031,s*.064],[1.83,.312,.069,.048,s*.109],
      [1.945,.276,.071,.036,s*.158],[2.035,.229,.052,.031,s*.199],
      [2.102,.19,.012,.011,s*.23]],7,[1]);
    const z=.38+.032*s;
    m.sweep(fur,[[s*.124,1.205,.165,.084],[s*.205,1.096,.127,.067],
      [s*.207,.974,.13,.053],[s*(wrist+.03),.95,z-.138,.047],[s*wrist,.918,z,.037]],6);
  }
  ends.wrists=m.xyz.length;
  for(const s of sides){
    const z=.38+.032*s;
    m.sweep(tip,[[s*wrist,.922,z-.012,.04],[s*(wrist-.009),.884,z+.054,.044],
      [s*(wrist-.006),.805,z+.078,.017]],6);
  }
  ends.arms=m.xyz.length;
  for(const s of sides){
    const x=s*.19;
    m.upright(fur,[[.424,.104,.063,.079,x],[.483,.092,.109,.158,x],
      [.596,.021,.139,.219,x],[.733,-.086,.167,.269,x*.981],
      [.857,-.164,.162,.269,x*.951],[.977,-.198,.128,.214,x*.852],
      [1.047,-.201,.077,.123,x*.674]],8);
  }
  ends.thighs=m.xyz.length;
  for(const s of sides){
    const x=s*.19;
    m.sweep(fur,[[x,.562,.131,.091],[x,.461,.077,.086],
      [x,.267,-.171,.063],[x,.084,-.345,.05]],7);
  }
  ends.shins=m.xyz.length;
  for(const s of sides){
    const x=s*.19;
    // The two lower vertices of each six-sided ring form a flat sole.
    m.surface(([z],u,v)=>z<-.31&&v<-.3?fur:tip,6,[
      [-.424,.058,.098,.062],[-.399,.02,.132,.12],[-.355,0,.145,.143],
      [-.278,0,.123,.136],[-.104,0,.094,.129],[.084,0,.09,.141],
      [.176,.009,.076,.117],[.248,.027,.055,.051]],
      ([z,lo,hi,w],u,v)=>[x+u*w*.5,(lo+hi)*.5-v*(hi-lo)/Math.sqrt(3),z]);
  }
  if(['bounding','performer'].includes(m.parent.userData.animal))m.parent.userData.hopRanges=ends;
  head.finish();
}
function saurian(m,move) {
  const g=m.parent,small=g.scale.x<4,shale=0x394655,mist=0x647587,light=0x89999f;
  const plate=0x617887,horn=0xe3d5b8;
  // Continuous S-curve from a laid-down, slightly hooked tail into the
  // sternum and nape. The neck narrows behind the moving skull.
  // Z, height, half beam, depth, spine pitch, lateral bend.
  const spine=[
    [-3.334,.143,.013,.014,0,.259],[-3.271,.137,.048,.048,.01,.201],
    [-3.102,.147,.089,.094,.08,.123],[-2.827,.199,.149,.152,.187,.024],
    [-2.507,.285,.219,.207,.245,-.066],[-2.133,.406,.293,.263,.311,-.102],
    [-1.743,.583,.387,.365,.453,-.091],[-1.417,.796,.474,.48,.547,-.054],
    [-1.103,1.022,.563,.638,.655,-.019],[-.799,1.221,.657,.769,.768,0],
    [-.492,1.393,.757,.891,.953,0],[-.227,1.564,.802,.927,1.109,0],
    [.007,1.803,.764,.873,1.259,0],[.186,2.071,.703,.807,1.341,0],
    [.312,2.302,.653,.729,1.387,0],[.404,2.498,.551,.614,1.391,0],
    [.506,2.682,.43,.509,1.394,0],[.636,2.851,.358,.415,1.459,0],
    [.712,3.015,.314,.328,1.53,0],[.759,3.126,.231,.244,1.57,0]
  ];
  m.surface(([z],u,v)=>z< -1.2?shale:v>.863?light:v>.66?mist:shale,small?14:16,spine,
    ([z,y,w,r,a,x],u,v)=>[x+w*u,y-r*v*Math.cos(a),z+r*v*Math.sin(a)]);
  // Rounded paddle crests grow out of the curved surface. Narrow pairs
  // protect the ribs, then dwindle to a single line along the tail.
  for(const [i,r] of [[4,.155],[5,.245],[6,.334],[7,.43],[8,.496],[9,.536],
    [10,.571],[11,.583],[12,.516],[13,.421],[14,.311],[15,.213],[16,.116]]){
    const [cz,cy,w,d,a,offset]=spine[i];
    for(const s of i>=(small?10:8)&&i<=(small?11:13)?[-1,0,1]:[0]){
      const h=s?.56*r:1.126*r,v=s?.841:1;
      const x=offset+s*.474*w,y=cy+v*d*Math.cos(a),z=cz-v*d*Math.sin(a);
      const lean=.45+.379*a,ca=Math.cos(lean),sa=Math.sin(lean);
      const lobes=s?[[-.38,.226,.27],[.47,.151,.334],[1,.064,.107]]:
        [[-.23,.153,.261],[.355,.16,.291],[.741,.091,.221],[1,.04,.076]];
      m.surface(([t])=>t<.04?shale:t>.91?0x889da5:plate,s?5:6,lobes,
        ([t,b,c],u,f)=>[x+h*(u*b+s*.264*t),y+h*(t*ca+(f*c-.1*t*t)*sa),
          z+h*((f*c-.1*t*t)*ca-t*sa)],[1]);
    }
  }
  const feet=[];
  for(const s of sides){
    const leg=group(g),foot=new Figure(leg),x=.584*s;
    leg.name=s<0?'Port foot':'Starboard foot';
    // A flat heel pad sits below the hock, the knee in front of the hip.
    foot.upright(shale,[[.128,-.167,.229,.254,x],[.288,-.224,.226,.284,x],
      [.43,-.287,.218,.253,x],[.563,-.265,.234,.298,x],
      [.737,-.098,.284,.378,x],[.895,.054,.343,.431,x],
      [1.039,.077,.411,.48,x*.99],[1.202,.019,.456,.554,x*.966],
      [1.426,-.068,.42,.521,x*.923],[1.627,-.134,.329,.415,x*.821],
      [1.787,-.131,.206,.271,x*.74],[1.861,-.116,.139,.188,x*.64]],small?10:12,[]);
    foot.upright(shale,[[0,.051,.281,.461,x],[.048,.05,.337,.533,x],
      [.124,.044,.359,.544,x],[.216,.015,.325,.487,x],
      [.324,-.082,.261,.339,x],[.382,-.16,.178,.198,x]],small?10:12);
    for(let j=-1;j<=1;j++){
      const z=.731-.083*j*j;
      foot.barrel(shale,[[.161,.012,.244,.209,x+j*.16],[.376,.001,.251,.256,x+j*.189],
        [z-.126,.001,.206,.235,x+j*.213],[z-.052,.005,.182,.198,x+j*.223],
        [z-.004,.011,.126,.152,x+j*.234]],small?6:8,[1]);
      foot.barrel(horn,[[z-.069,.026,.141,.122,x+j*.217],[z-.024,.024,.154,.154,x+j*.228],
        [z+.053,.018,.108,.121,x+j*.24],[z+.103,.013,.047,.041,x+j*.253]],7,[1]);
    }
    foot.finish();
    feet.push({s,x,sole:leg.children[0]});
    // Keep the elbows low and palms tucked in, with three short curled digits.
    m.sweep(shale,[[.393*s,2.384,.411,.181],[.578*s,2.293,.438,.256],
      [.709*s,2.107,.476,.249],[.808*s,1.966,.497,.204],
      [.838*s,1.899,.571,.181],[.819*s,1.871,.719,.165],
      [.761*s,1.876,.904,.133],[.719*s,1.855,1.017,.112]],9);
    m.barrel(shale,[[.937,1.744,1.944,.184,.754*s],
      [1.046,1.695,1.969,.268,.725*s],[1.149,1.697,1.906,.287,.698*s],
      [1.221,1.728,1.843,.218,.681*s]],8);
    for(let j=-1;j<=1;j++){
      const u=.687*s+j*.089;
      m.sweep(([p])=>p[1]<1.692?horn:shale,[[u,1.805,1.17,.054],
        [u,1.768,1.258-.028*j*j,.052],[u,1.686,1.309-.031*j*j,.041],
        [u,1.619,1.299-.037*j*j,.012]],5);
    }
  }
  g.userData.pace=giantPatrol(g,feet);

  const h=move.watch([0,2.897,.691]),head=h.parent.parent;
  // An elongated, low bridge with a soft rounded nose, jaw corner and
  // inset pin eyes. The crown remains wide enough for a landing bird.
  // Paint the mouth lining on the palate and tongue on the inside of
  // the lower jaw. No second tongue volume can peek through the chin.
  h.face(([z],u,v)=>v>.89&&z>=.938&&z<=1.805?0x412f37:shale,
    [[.262,2.907,3.097,.208],[.374,2.817,3.281,.548],
    [.569,2.735,3.416,.783],[.771,2.709,3.467,.873],[.938,2.727,3.443,.896],
    [1.096,2.783,3.393,.831],[1.237,2.831,3.298,.747],
    [1.381,2.857,3.221,.682],[1.56,2.854,3.205,.647],
    [1.694,2.856,3.213,.631],[1.805,2.874,3.176,.524],
    [1.882,2.912,3.122,.342],[1.921,2.965,3.068,.139]],small?12:14,
    {row:5,y:3.127,h:.055,d:.052,iris:0x171d26,rim:small?undefined:0xc7a26a,pupil:.82});
  for(const s of sides){
    h.upright(0x1d2634,[[3.052,1.727,.014,.021,s*.277],[3.085,1.718,.024,.051,s*.273],
      [3.117,1.699,.015,.034,s*.265]],7);
    for(const z of [1.317,1.589]){
      const x=s*(z>1.4?.224:.253);
      h.upright(horn,[[2.822,z,.009,.01,x],[2.889,z,.033,.044,x],
        [3.038,z-.021,.048,.058,x]],6,[0]);
    }
  }
  const hinge=group(h.parent,0,2.818,.927),jaw=new Figure(hinge);
  jaw.barrel(([z],u,v)=>v<-.86&&z>=.015&&z<=.751?0xad5a60:mist,[[-.321,-.027,.152,.357],[-.178,-.147,.127,.602],
    [.015,-.183,.093,.742],[.183,-.166,.049,.692],
    [.356,-.136,.038,.632],[.59,-.107,.049,.547],
    [.751,-.072,.064,.513],[.883,-.022,.096,.395],[.955,.019,.119,.194]],10);
  jaw.finish();
  const mouth=group(h.parent,0,2.66,1.878);
  move.afterPose=bubbleBlower(g.parent,head,hinge,mouth);
  h.finish();
}

function leopard(m,move){
  const black=0x292c33,white=0xfffefa,fur=new Figure(m.parent);
  // Rounded shoulder blades and a higher, tucked flank behind the ribs.
  fur.barrel(white,[[-.988,.851,1.039,.186],[-.954,.751,1.141,.384],
    [-.876,.654,1.228,.529],[-.751,.604,1.298,.619],[-.613,.609,1.32,.663],
    [-.479,.669,1.287,.604],[-.31,.704,1.249,.524],[-.176,.675,1.236,.532],
    [.023,.601,1.243,.589],[.219,.551,1.261,.664],[.398,.535,1.303,.708],
    [.552,.564,1.354,.711],[.683,.637,1.382,.631],[.782,.753,1.395,.544],
    [.892,.899,1.421,.474],[1.002,1.042,1.402,.374]],14);
  for(const s of sides){
    const hip=-.667+.115*s,shoulder=.582-.087*s;
    // The near hind foot reaches under the body. The far hock stays
    // further aft, carrying the other side of the pelvis.
    for(const fore of [false,true]){
      const x=s*(fore?.213:.205),z=fore?shoulder:hip,toe=z+(fore?.083:.029);
      if(fore)fur.upright(white,[
        [.113,z+.021,.074,.091,x],[.186,z+.016,.079,.096,x],
        [.262,z+.004,.072,.086,x],[.388,z-.004,.081,.093,x],
        [.542,z-.019,.095,.113,x],[.67,z-.068,.107,.156,x],
        [.791,z-.062,.137,.176,x*1.07],[.966,z-.021,.151,.208,x*1.12],
        [1.098,z+.016,.134,.203,x*1.05],[1.214,z+.021,.097,.143,x*.797],
        [1.264,z,.056,.095,x*.606]],10,[]);
      else fur.upright(white,[
        [.108,z-.027,.073,.09,x],[.186,z-.051,.077,.081,x],
        [.312,z-.136,.071,.091,x],[.402,z-.163,.084,.104,x],
        [.492,z-.106,.092,.129,x],[.616,z+.018,.119,.164,x],
        [.706,z+.084,.159,.198,x*1.06],[.821,z+.048,.181,.236,x*1.112],
        [.968,z-.015,.184,.248,x*1.087],[1.11,z-.036,.155,.217,x],
        [1.219,z-.027,.098,.125,x*.817],[1.255,z-.018,.046,.083,x*.58]],10,[]);
      // Wide, furred paws with a shallow notch either side of the middle toe.
      m.surface(white,12,[[0,.096,.125,0],[.043,.113,.154,.004],
        [.091,.112,.145,.003],[.14,.093,.11,-.028],[.178,.075,.084,-.056]],
        ([y,w,d,at],u,v)=>[x+w*u,y,toe+at+d*v-(v>.78&&Math.abs(u)>.35?.013:0)]);
    }
  }
  fur.finish('leopard');
  const head=move.watch([0,1.198,.918]),skull=new Figure(head.parent);
  skull.barrel(white,[[.738,1.109,1.412,.294],[.821,1.028,1.511,.471],
    [.942,.994,1.577,.591],[1.049,1.001,1.593,.635],[1.145,1.036,1.551,.577],
    [1.213,1.077,1.473,.505],[1.277,1.124,1.361,.344],
    [1.337,1.157,1.292,.179]],14);
  skull.finish('leopard');
  for(const s of sides){
    // Rounded ears with the characteristic pale central patches.
    head.upright(black,[[1.409,.925,.091,.068,.19*s],[1.508,.944,.113,.073,.229*s],
      [1.588,.94,.084,.056,.253*s],[1.637,.929,.053,.033,.252*s],
      [1.65,.93,.02,.014,.25*s]],9,[1]);
    head.barrel(0xe5ded4,[[.993,1.504,1.605,.117,.24*s],
      [1.024,1.511,1.598,.103,.236*s]],8);
    head.barrel(white,[[.863,1.471,1.578,.096,.234*s],[.9,1.461,1.579,.117,.234*s]],8);
    // Set each eye into the rounded cheek, angled out along the skull.
    const eye=(c,r,depth)=>head.surface(c,12,[0],(_,u,v)=>{
      const lift=depth+.006*(1-u*u-v*v);
      return [s*(.181+.862*r*u+.4*lift),1.335+.89*r*v+.1*r*u+.23*lift,
        1.25-.522*r*u-.36*r*v+.9*lift];
    },[1]);
    eye(black,.054,.001);eye(0x9cbbb5,.041,.008);eye(black,.026,.015);
    head.barrel(white,[[1.16,1.078,1.219,.206,s*.102],
      [1.268,1.053,1.236,.229,s*.098],[1.357,1.068,1.23,.198,s*.087],
      [1.405,1.101,1.196,.113,s*.069]],9);
    for(let j=0;j<3;j++){
      const x=.04+.031*j,y=1.144+.02*(j%2);
      head.surface(black,7,[0],(_,u,v)=>[s*(x+.008*u),y+.008*v,1.406],[1]);
    }
  }
  head.upright(0x49373a,[[1.167,1.39,.012,.015],[1.224,1.381,.074,.04],
    [1.244,1.367,.058,.03]],8);
  head.barrel(white,[[1.121,1.001,1.147,.24],[1.269,1.014,1.129,.265],
    [1.354,1.033,1.103,.179]],8);
  head.finish();
  // A continuous thick tail, with the axis transported around the curl.
  const tail=move(0,.951,-.841,t=>[.082*Math.sin(1.36*t),.18*Math.cos(.86*t),0]);
  const path=[[0,0,0,.116],[.025,-.046,-.21,.108],[.03,-.179,-.363,.102],
    [.02,-.358,-.477,.095],[-.027,-.542,-.586,.092],[-.118,-.645,-.735,.096],
    [-.223,-.671,-.922,.103],[-.339,-.593,-1.044,.107],[-.423,-.437,-1.12,.109],
    [-.437,-.279,-1.14,.098],[-.4,-.176,-1.09,.076],[-.369,-.151,-1.043,.031]];
  const rings=[path[0]];
  for(let i=1;i<path.length;i++){
    for(const t of [.08,.92])rings.push(path[i].map((x,j)=>T.MathUtils.lerp(path[i-1][j],x,t)).concat(i));
  }
  tail.sweep(([row])=>rgbOf(row[4]%2||row[4]>=10?black:0xe0ded7),rings,10);
  tail.finish();
}

// Maximum yaw, upward and downward pitch, reaction time, and sight distance.
const limits={
  leopard:[1.03,.35,.38,.22,59],
  camel:[.95,.36,.46,.23,42], kangaroo:[1,.49,.42,.21,29],
  komodo:[.79,.27,.126,.21,31], crocodile:[.72,.29,.131,.26,39], saurian:[.74,.31,.38,.24,64],
  seaLion:[.85,.36,.39,.24,15],rabbit:[1.04,.47,.42,.22,18],
  dachshund:[.98,.42,.63,.17,22],otter:[1.08,.47,.34,.22,20],
  hen:[1.38,.36,.49,.13,19],hedgehog:[.81,.33,.32,.19,13],
  koala:[1.04,.37,.48,.29,48], egret:[1.26,.42,.47,.21,49],
  horse:[1.24,.32,.48,.21,49], zebra:[1.16,.39,.48,.18,55],
  dairy:[.91,.46,.32,.24,57], giraffe:[1.17,.38,.405,.23,68],
  bison:[.60,.32,.18,.28,51], bear:[.82,.42,.26,.21,48],
  elephant:[.52,.23,.104,.29,54], pig:[.53,.26,.24,.18,37],boar:[.54,.29,.245,.23,36],
  crane:[1.27,.34,.45,.17,50], hornbill:[1.31,.48,.43,.15,36],
  sheep:[.71,.31,.28,.16,29], stag:[1.04,.42,.36,.23,34],
  doe:[1.04,.42,.36,.17,32], goose:[.86,.31,.34,.18,29],
};
const cast={ ...neighbours,boar,leopard,camel,kangaroo,saurian,crocodile,komodo,koala, egret, horse, stag:(m,move)=>deer(m,move,true), doe:(m,move)=>deer(m,move,false), goose, zebra:(m,move)=>horse(m,move,true), elephant, dairy, giraffe, bear, bison:buffalo, sheep, pig,
  crane:(m,move)=>egret(m,move,true), hornbill };

export function makeCast(animations,dynamic,amount=softness) {
  let serial=0;
  // Count pasture pigs independently of costumes, drivers and animation phases.
  let herdPig=0;
  const markings=[0,1,2,1,0,2,0,1,0,2];
  function animal(parent,name,at,size,heading,mode='watch') {
    const g=group(parent,...at);
    g.name=name;
    if(name==='crocodile')size*=.85;
    g.scale.setScalar(size);
    g.rotation.y=heading;
    g.userData.animal=mode;
    if(name==='saurian')g.userData.perch=size*3.45;
    if(size>=4.4&&['giraffe','bear','elephant','horse','zebra','pig','dairy','bison','sheep','leopard','camel'].includes(name)){
      g.userData.perch=size*2;
      dynamic.add(g);
    }
    g.userData.striding=parent.name==='Parade scenery'&&
      (['zebra','stag','doe','bison','dairy','horse','pig','boar','sheep','dachshund'].includes(name)||name==='camel'&&mode==='meadow');
    if(name==='sheep'||g.userData.striding)dynamic.add(g);
    const phase=++serial*2.399963;
    const browsing=name==='sheep'||['grazing','meadow','walker'].includes(mode);
    const joints=[];
    function move(x,y,z,motion,parent=g) {
      const joint=group(parent,x,y,z);
      dynamic.add(joint);
      if(motion)animations.push(time=>joint.rotation.set(...motion(time+phase)));
      return new Figure(joint);
    }

    // Parts modelled in body coordinates keep their original UVs. Translate
    // back from the pivot unless the mesh was built directly at the joint.
    move.watch=(pivot,share=1,neck=null,local=false)=>{
      const joint=group(neck?neck.parent:g,...pivot);
      joint.name=share<.5?'Neck':'Head';
      dynamic.add(joint);
      joints.push({joint,share});
      return new Figure(local?joint:group(joint,...pivot.map(v=>-v)));
    };
    const body=new Figure(g);
    move.dressed=size>6||size>1.1&&serial%3===1;
    move.cap=move.dressed?paradeBlue:size>.94&&serial%5<2?paradeRed:null;
    cast[name](body,move);
    // A zebra without a saddle has no plain body mesh beside its striped coat.
    if(body.xyz.length)body.finish();
    if(name==='pig'){
      const herd=(g.userData.striding||parent.name==='Pasture')&&size<4.4;
      const pattern=herd?markings[herdPig++%markings.length]:0;
      if(pattern)g.traverse(o=>{if(o.isMesh&&o.parent!==move.pigTail)markPig(o,pattern);});
      else markPig(move.pigHead.children[0],0);
    }
    softenCoat(g,amount);
    if(g.userData.perch)for(const {joint} of joints){
      joint.traverse(part=>{if(part.isMesh)part.userData.mobileHead=size;});
    }
    if(['doe','stag','camel','kangaroo','horse','giraffe','bear'].includes(name)||Object.hasOwn(neighbours,name)){
      g.traverse(part=>{if(part.material===pigment)part.material=naturalCoat;});
    }
    const [turn,up,down,lag,reach]=limits[name];
    const pose=(yaw,pitch,roll)=>{
      for(const {joint,share} of joints)joint.rotation.set(pitch*share,yaw*share,roll*share,'YXZ');
    };

    // Aim at the visitor in the animal's local coordinate space. These
    // coordinates include the heading of any parent plinth or tree branch.
    const pivot=new T.Vector3(), target=new T.Vector3();
    const last=joints[joints.length-1].joint;
    last.getWorldPosition(pivot);
    g.worldToLocal(pivot);
    let yaw=0,pitch=0,walking=0;
    const scale=g.getWorldScale(new T.Vector3()).x;
    const distance=mode==='meadow'?reach*.65:reach;
    animations.push((time,dt,visitor)=>{
      if(!dt){ pose(0,0,0);yaw=pitch=0;move.afterPose?.(0);return; }
      const t=time+phase;
      const interest=mode==='onlooker'?parent.userData.beamTarget:visitor;
      g.worldToLocal(target.copy(interest)).sub(pivot);
      const range=target.length()*scale;
      const angle=Math.atan2(target.x,target.z);
      const elevation=Math.atan2(-target.y,Math.hypot(target.x,target.z));
      const attention=(1-T.MathUtils.smoothstep(range,distance*.55,distance))
        *(1-T.MathUtils.smoothstep(Math.abs(angle),2.18,2.94));
      const idle=.63+.37*Math.sin(t*.67);
      const rest=.22+.78*(1-attention)*idle;
      // A grazer can take a step with its muzzle still down. Transfer
      // weight through the neck and chest together, including brief stops.
      if(browsing&&g.userData.striding)walking=T.MathUtils.clamp(walking+(g.userData.walking?dt/.36:-dt/.42),0,1);
      const settled=1-T.MathUtils.smoothstep(walking,0,1);
      const nibble=browsing?settled*T.MathUtils.smoothstep(Math.sin(t*.89),.32,.93):0;
      const aim=T.MathUtils.clamp(angle,-turn,turn)*attention;
      const tilt=T.MathUtils.clamp(elevation-.063,-up,down)*attention;
      yaw=T.MathUtils.damp(yaw,aim,.999/lag,dt);
      pitch=T.MathUtils.damp(pitch,tilt,1.14/lag,dt);
      const graze=name==='sheep'?.69*nibble*(1-.52*attention):down*rest*.89*nibble;
      pose(yaw+rest*turn*(.41*Math.sin(t*1.09)+.13*Math.sin(t*2.89)),
        pitch+rest*down*.38*Math.sin(t*1.42)+graze,.063*Math.sin(t*1.53));
      if(name==='sheep'&&!g.userData.displaced){
        g.scale.y=size*(1+settled*.026*Math.sin(t*2.81)-graze*.1);
        if(!g.userData.striding)g.rotation.z=.032*Math.sin(t*2.31);
      }
      if(name==='komodo'){
        const tongue=g.userData.tongue;
        const flick=T.MathUtils.smoothstep(Math.cos(t*2.28),.19,.82);
        tongue.visible=flick>.04;
        tongue.scale.z=.02+flick*(.89+.11*Math.sin(t*23));
      }
      move.afterPose?.(time);
    });
    if(name==='elephant') animations.push((t,dt,visitor,d,passenger)=>g.userData.animateTrunk(t,dt,passenger,d));
    return g;
  }
  // Keep the hats and animation phases of subsequent animals stable
  // when we leave a place in a herd empty.
  animal.skip=()=>{serial++;};
  return animal;
}
