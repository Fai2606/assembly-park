import {neighbours} from './neighbours.js?v=43.6';
import {softenCoat,softness} from './coat.js?v=42.5';
import * as T from '../vendor/three.module.min.js';
import { mergeVertices } from '../vendor/BufferGeometryUtils.js';
import { bubbleBlower } from './bubbles.js?v=22';

// Local +Z is the front of each figure. Colour lives in the mesh so a whole
// figure, including the painted details, uses one material and one draw.
const pigment = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
const naturalCoat=pigment.clone();
naturalCoat.defines={ANIMAL_HIDE:1};
const ink=0x272422, chalk=0xfff9e5, coral=0xe9624d, gold=0xffbb41,
  lagoon=0x3fb097, blue=0x4288bd, green=0x54a63a, cocoa=0x704535;
const sides = [-1, 1];
const colors = new Map(), circles = new Map();
const vector = a => new T.Vector3(...a);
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
    if (!colors.has(color)) colors.set(color, new T.Color(color).toArray());
    const rgb = colors.get(color);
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
    let circle=circles.get(n);
    if(!circle){
      circle=Array.from({length:n},(_,i)=>[Math.cos(2*Math.PI*i/n),Math.sin(2*Math.PI*i/n)]);
      circles.set(n,circle);
    }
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
  finish(coat) {
    let geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(this.xyz,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(this.rgb,3));
    if(coat==='zebra'){
      // Retain the same coordinates across moving joints and static batches.
      geometry.setAttribute('hidePosition',geometry.attributes.position.clone());
    }else if(coat) {
      const uv=[];
      for(let i=0;i<this.xyz.length;i+=3){
        const [x,y,z]=[this.xyz[i],this.xyz[i+1],this.xyz[i+2]];
        uv.push(.5+z*.32+x*.08, y*(coat==='giraffe'?.218:.49)+x*.115);
      }
      geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    }
    // Only weld matching positions and colours on soft feather contours.
    if(this.smooth)geometry=mergeVertices(geometry);
    geometry.computeVertexNormals();
    this.parent.add(new T.Mesh(geometry,coat?coats[coat]:pigment));
    return this.parent;
  }
}


// Continuous hide patterns cover adjacent facets, including the animal's back.
function hide(kind) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const c=canvas.getContext('2d');
  c.fillStyle=kind==='giraffe'?'#f2cf86':kind==='cow'?'#ffffff':'#fffdf2';
  c.fillRect(0,0,512,512);
  c.fillStyle=kind==='giraffe'?'#97592f':'#413932';
  function spot(x,y,w,h,seed) {
    c.beginPath();
    for(let j=0;j<14;j++){
      const a=j*Math.PI/7;
      const r=1+.168*Math.cos(3*a+seed)+.12*Math.sin(5*a-seed);
      c.lineTo(x+Math.cos(a)*r*w,y+Math.sin(a)*r*h);
    }
    c.fill();
  }
  if(kind==='giraffe'){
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
  }else if(kind==='leopard'){
    // Broken black rosettes over silver guard hairs. Smaller solid spots
    // around the ankles and face, larger rings along the spine.
    for(let j=0;j<=16;j++)for(let i=-1;i<=18;i++){
      const a=((j%16)*18+(i+18)%18)*2.4;
      const x=(i+(j%2)*.5)*512/18+3*Math.cos(a),y=j*32+4*Math.sin(3*a);
      const ring=j>6&&j<=10&&x>92&&x<411;
      c.fillStyle='#1c2029';
      if(ring){
        spot(x,y,10+2*Math.cos(a),11+2*Math.sin(a),a);
        c.fillStyle='#b9bfc4';
        spot(x+2*Math.sin(a),y+2*Math.cos(a),5.6,6.1,a+.1);
      }else spot(x,y,5+1.4*Math.sin(a),6+2*Math.cos(a),a);
      c.fillStyle='#242933';
      spot(x+13,y+9,2.3,3.4,a);
    }
  }else if(kind==='cow'){
    for(const [i,p] of [[141,202,41,61],[214,224,37,36],[298,181,52,49],[358,267,31,45],
      [89,260,24,45],[248,323,23,26],[163,317,26,23],[390,211,27,22],[195,141,32,34],
      [320,284,16,17],[267,246,18,24],[109,119,29,39]].entries())spot(...p,i*1.6);
  }
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.anisotropy=4;
  const material=new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide});
  if(kind==='giraffe')material.defines={ANIMAL_HIDE:1};
  return material;
}
// Evaluate stripes at fragment resolution. Bend the bars into chevrons
// around the breast, where a side projection would collapse into a patch.
function zebraHide(){
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  material.defines={ZEBRA_STRIPES:1};
  material.customProgramCacheKey=()=>'zebra-stripes';
  material.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec3 hidePosition; varying vec3 hideXYZ;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\n hideXYZ=hidePosition;');
    shader.fragmentShader='varying vec3 hideXYZ;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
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
  };
  return material;
}
const coats={leopard:hide('leopard'),cow:hide('cow'),giraffe:hide('giraffe'),zebra:zebraHide()};

function hoof(m,col,x,z,h,w,fore,stride,foot=ink) {
  const zebra=m.parent.name==='zebra',piglet=m.parent.name==='pig';
  const stout=piglet||m.parent.name==='horse'||m.parent.name==='dairy'||zebra||m.parent.name==='bison';
  const thigh=fore?1:stout?1.58:1.24;
  const walk=m.parent.userData.animal==='walker'||m.parent.userData.striding;
  if(walk){
    // The pivot is inside the belly. Keep the moving joint narrower
    // than the ribcage, even at the end of a running stride.
    const hip=group(m.parent,x,h*.84,z);
    hip.userData.step=(fore?1:-1)*Math.sign(x);
    hip.userData.height=h*.84;
    hip.userData.sole=stride*h+.021;
    hip.userData.toe=.455*w;
    m=new Figure(group(hip,-x,-h*.84,-z));
  }
  const bend=fore?.03:-.102;
  const offset=stride*h;
  m.form(col,x,0,z,[
    [0,w*.72,w*.91,offset+.021,0,foot],
    [.073*h,w*.631,w*.747,offset,0,foot],
    [.14*h,w*.49,w*.58,offset-.028],
    [.44*h,w*.61,w*.75,bend*h+offset*.59],
    [.57*h,w*(fore?.62:.78),w*(fore?.75:.94),bend*h+offset*.4],
    [.72*h,w*.83*thigh,w*(fore?1.04:1.39*thigh),.018*h,-x*.068],
    [.855*h,w*.94*thigh,w*(fore?1.17:1.59*thigh),piglet?-z*.096:.024*h,-x*.21],
    [h,w*.70*thigh,w*.96*thigh,-z*(piglet?.19:.055),-x*.36]
  ],.23);
  if(walk)m.finish(zebra?'zebra':null);
}
function pinna(m,c,s,x,y,z,dx,h,zTip,r) {
  m.form(c,s*x,y,z,[[0,r,r*.68],[h*.46,r*1.22,r*.54,zTip*.54,s*dx*.55],
    [h,.016,.012,zTip,s*dx]],.29);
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
function saddleCloth(m,back,cut){
  // Follow the same bevels and the same change of slope as the back.
  const row=i=>{
    const mid=back[3],end=back[i<2?2:4],z=mid[0]+(i-2)*.125;
    const t=(z-mid[0])/(end[0]-mid[0]);
    const [,lo,hi,w]=mid.map((v,k)=>T.MathUtils.lerp(v,end[k],t));
    const half=w*.5+.021,top=w*.5*(1-cut)+.01;
    const y=hi-(hi-lo)*cut*.5+.01;
    return [[-half,1.11,z],[-half,y,z],[-top,hi+.022,z],
      [top,hi+.022,z],[half,y,z],[half,1.11,z]];
  };
  let a=row(0);
  for(let i=1;i<=6;i++){
    const b=row(i);
    for(let j=1;j<4;j++){
      m.tri(paradeBlue,a[j],b[j],a[j+1]);
      m.tri(paradeBlue,a[j+1],b[j],b[j+1]);
    }
    for(const [k,j] of [[0,1],[5,4]]){
      const e=a[k],f=b[k],tip=[(e[0]+f[0])/2,1.247,(e[2]+f[2])/2];
      m.tri(0x2669bb,e,a[j],tip);m.tri(0x2669bb,a[j],b[j],tip);m.tri(0x2669bb,b[j],f,tip);
      m.tri(i%2?chalk:gold,e,f,tip);
      m.rod(gold,e,f,.014);
      m.rod(paradeBlue,e,[e[0],e[1]-.092,e[2]],.012,.024,5);
    }
    a=b;
  }
}
function horse(m,move,zebra=false) {
  const bay=zebra?chalk:0x975636;
  const mane=0x382b27;
  const coat=zebra?new Figure(m.parent):m;
  const back=[[-.961,.886,1.316,.38],[-.788,.78,1.503,.626],[-.56,.779,1.537,.653],
    [-.194,.726,1.442,.692],[.31,.759,1.47,.703],[.54,.79,1.562,.627],[.785,.901,1.463,.461],[.843,1.104,1.417,.297]];
  const cut=.29;
  coat.outline(bay,back,cut);
  if(move.dressed)saddleCloth(m,back,cut);
  const neck = move.watch([0,1.37,.55],.33);
  const head = move.watch([0,1.91,.94],.67,neck);
  neck.form(bay,0,0,0,[[1.055,.494,.563,.523],[1.504,.425,.535,.58],
    [1.836,.271,.417,.789],[2.015,.224,.287,.936]],.41);

  const crest = zebra ? new Figure(neck.parent) : neck;
  crest.outline(mane,[[.135,1.464,1.493,.052],[.383,1.513,1.656,.133],[.68,1.789,1.986,.121],[.889,1.927,2.074,.096],[1.003,1.972,2.042,.078]]);
  head.outline(bay,[[.811,1.876,2.003,.179],[.974,1.752,2.054,.335],[1.088,1.711,1.993,.327],
    [1.329,1.634,1.794,.194],[1.398,1.58,1.742,.203,mane],[1.457,1.579,1.683,.169,mane]],.36,0x49302b);
  for(const s of sides){
    pinna(head,bay,s,.07,2.011,.936,.047,.197,.056,.086);
    head.eye(s,.163,1.891,1.073,.016);
    head.eye(s,.104,1.697,1.372,.013);
    head.rod(0x211c1a,[s*.048,1.644,1.456],[s*.048,1.644,1.462],.016,.014,8);
    hoof(coat,bay,s*.221,-.669,1.129,.156,false,s*(zebra?.082:-.096)-.018);
    hoof(coat,bay,s*.213,.572,1.097,.139,true,s*(zebra?.072:-.09));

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
  const tail=move(0,1.314,-.863,t=>[.09*Math.sin(t*1.35),.2*Math.sin(t*1.62),0]);
  tail.form(mane,0,0,0,[[-.872,.065,.158,-.52],[-.64,.161,.175,-.451],[-.25,.131,.151,-.16],[.042,.12,.185,0]]);
  tail.finish();
}

function dairy(m,move) {
  const chalk=0xf9fcff;
  const coat=new Figure(m.parent);
  coat.outline(chalk,[[-1.075,.632,1.259,.55],[-.836,.582,1.366,.783],[-.351,.492,1.292,.883],
    [.213,.518,1.33,.811],[.582,.543,1.381,.698],[.859,.697,1.252,.464],[1.128,.813,1.173,.34]]);
  coat.finish('cow');
  m.form(0xe4ab87,0,0,-.579,[[.315,.213,.206],[.397,.386,.445],[.672,.456,.533]],.4);
  for(const s of sides){
    hoof(m,chalk,s*.245,-.802,.957,.145,false,-.028+s*.052);
    hoof(m,chalk,s*.245,.563,.894,.153,true,s*.066);
  }
  const head=move.watch([0,.992,1],1,null,true);
  if(move.cap)partyCap(head,.253,.095,.105,move.cap,.09);
  const nose=0xe69b82;
  head.outline(chalk,[[-.136,-.117,.122,.343],[.079,-.156,.246,.432],[.239,-.18,.21,.39],
    [.464,-.26,.063,.253],[.552,-.276,-.043,.296,nose],[.622,-.246,-.077,.23,nose]],.29,nose);
  for(const s of sides){
    head.rod(0x433d35,[s*.142,.127,.099],[s*.357,.143,.048],.075,.04,5);
    head.rod(0xe7c18b,[s*.134,.156,.13],[s*.23,.323,.091],.039,.019);
    head.rod(0xe7c18b,[s*.23,.323,.091],[s*.245,.354,.146],.02,.002);
    head.eye(s,.196,.082,.233,.018);
    head.eye(s,.136,-.128,.561,.017);
  }
  head.finish();
  const tail=move(0,1.216,-1.02,t=>[.087*Math.sin(t*1.7),0,.379*Math.sin(t*2.8)]);
  tail.rod(chalk,[0,0,0],[.066,-.898,-.131],.031,.015);
  tail.rod(ink,[.066,-.86,-.127],[.085,-1.019,-.164],.039,.024);
  tail.finish();
}
function sheep(m,move) {
  const wool=0xfff9e8, charcoal=0x423b35;
  m.outline(wool,[[-.711,.338,.862,.502],[-.494,.301,.94,.687],[.436,.302,.922,.673],[.64,.409,.874,.417]],.217);
  // A short neck projects beyond the fleece. Extend it as the sheep
  // looks sideways, keeping the trailing ear clear of the shoulder.
  m.form(charcoal,0,0,0,[[.54,.24,.23,.585],[.704,.275,.394,.663],[.825,.207,.25,.668]],.4);
  const head=move.watch([0,.729,.689]),pivot=head.parent.parent;
  move.afterPose=()=>{
    const turn=Math.sin(pivot.rotation.y);
    pivot.position.z=.802+.215*turn*turn;
  };
  move.afterPose();
  if(move.cap)partyCap(head,.893,.694,.115,move.cap);
  head.outline(charcoal,[[.513,.591,.812,.306],[.711,.564,.906,.381],[.917,.461,.807,.246],[1.064,.458,.632,.177]]);
  for (const s of sides) {
    head.rod(charcoal,[s*.155,.811,.772],[s*.353,.767,.782],.054,.031,6);
    head.eye(s,.156,.743,.837,.013);
    for(const dir of sides)hoof(m,charcoal,s*.213,.493*dir,.445,.115,dir===1,.085*s);
  }
  head.finish();
  const tail=move(0,.781,-.66,t=>[.13*Math.cos(t*3),0,.51*Math.sin(t*3.75)]);
  tail.rod(wool,[0,0,0],[0,-.247,-.118],.086,.062);
  tail.finish();
}

function pig(m,move) {
  const hide=0xe39983,ear=0xbc6d59;
  m.outline(hide,[[-.954,.284,.68,.289],[-.727,.201,.949,.617],[-.412,.198,1.03,.701],
    [.233,.206,.992,.729],[.556,.313,.909,.551],[.622,.376,.796,.406]],.43);
  const head=move.watch([0,.623,.556]);
  if(move.cap)partyCap(head,.891,.59,.123,move.cap);
  head.outline(hide,[[.445,.389,.824,.428],[.556,.313,.909,.55],[.794,.351,.728,.419],[1.019,.371,.596,.236],[1.079,.361,.592,.224,ear]],.43,0xb76057);
  for (const s of sides){
    pinna(head,ear,s,.161,.736,.617,.058,.225,.107,.156);
    head.eye(s,.207,.622,.792,.014);
    head.rod(0x693833,[s*.048,.48,1.078],[s*.048,.48,1.083],.018,.015,8);
    for(const dir of sides)hoof(m,hide,s*.205,dir===1?.366:-.6,.54,.129,dir===1,s*.086,cocoa);
  }
  head.finish();
  const tail=move(0,.666,-.906,t=>[.12*Math.cos(t*3),.69*Math.sin(t*5),0]);
  tail.rod(hide,[0,0,0],[0,.097,-.148],.037,.018);tail.finish();
}

function bison(m,move) {
  const umber=0x72503a, dark=0x51392a;
  m.outline(umber,[[-1.266,.674,1.078,.323],[-.976,.496,1.238,.627],[-.434,.438,1.367,.734],
    [.168,.367,1.632,.873],[.506,.31,1.687,.911,dark],[.797,.448,1.436,.848,dark],[.965,.524,1.091,.604,dark]]);
  const head=move.watch([0,.857,.937]);
  // Sit forward of the shoulder hump and follow the brow between the horns.
  if(move.cap)partyCap(head,1.107,1.189,.144,move.cap,.68);
  head.outline(dark,[[.755,.587,1.246,.555],[1.06,.399,1.211,.704],[1.279,.338,.968,.531],[1.488,.321,.638,.381],[1.536,.342,.609,.358,ink]]);
  head.form(dark,0,0,1.09,[[.132,.045,.023],[.523,.348,.388]],.41);
  for(const s of sides) {
    hoof(m,umber,.213*s,-.932,.791,.171,false,-s*.082);
    hoof(m,dark,.268*s,.521,.816,.199,true,s*.044);
    head.rod(0xe4cb9a,[s*.286,.94,1.047],[s*.476,1.033,1.146],.077,.044);
    head.rod(0xe4cb9a,[s*.464,1.025,1.14],[s*.496,1.248,1.221],.046,.007);
    head.eye(s,.274,.774,1.256,.021);
  }
  head.finish();
  m.rod(dark,[0,.974,-1.223],[0,.28,-1.403],.041,.016);
  m.rod(ink,[0,.356,-1.385],[0,.178,-1.416],.06,.028);
}
function bear(m,move) {
  const fur=0x674837;
  m.outline(fur,[[-1.065,.335,.801,.404],[-.724,.346,1.135,.695],[-.39,.35,1.184,.76],
    [.123,.312,1.151,.773],[.54,.406,1.298,.741],[.835,.639,1.124,.502]],.32);
  const head=move.watch([0,.897,.774]);
  head.outline(fur,[[.654,.668,1.136,.488],[.813,.659,1.147,.492],[1.019,.674,1.096,.436],[1.247,.607,.89,.336],[1.406,.614,.799,.24,0xae7c50],[1.46,.683,.809,.221,ink]],.32);
  for(const s of sides){
    head.eye(s,.205,.921,1.092,.014);
    head.rod(fur,[s*.129,1.043,.91],[s*.205,1.169,.912],.076,.067);
    for(const z of [-.682,.555]){
      m.form(fur,.21*s,0,z+s*.072,[[0,.187,.301,.091],[.114,.187,.224,.043],[.286,.163,.225,-.039],[.629,.286,.396],[.845,.279,.388]],.274);
    }
  }
  if(m.parent.scale.x>6){
    for(const s of sides)head.form(0xc62f43,s*.14,.603,1.073,[[-.109,.12,.07,0,s*.082],[0,.252,.144],[.11,.12,.067,0,s*.085]],.28);
    head.block(0xe94542,0,.603,1.127,.15,.142,.119,.53);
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
  const honey=0xf2ca79, caramel=0x97572c;
  const coat=new Figure(m.parent);
  coat.outline(chalk,[[-.979,1.319,1.794,.367],[-.633,1.173,2.002,.714],[.451,1.253,2.224,.683],[.763,1.541,2.107,.486]]);
  const neck=move.watch([0,2.022,.503],.17);
  const head=move.watch([0,3.921,1.21],.83,neck);
  neck.form(chalk,0,0,0,[[1.679,.586,.604,.472],[2.175,.429,.542,.543],
    [3.575,.304,.339,1.095],[4.029,.239,.287,1.187]],.46);
  for(const s of sides) {
    hoof(coat,chalk,.214*s,-.662,1.626,.142,false,-.083+.054*s);
    hoof(coat,chalk,.218*s,.532,1.796,.129,true,.068*s);
  }
  // Project the hide in body space, including the tail and the moving skull.
  coat.rod(chalk,[0,1.736,-.894],[.014,.855,-1.109],.043,.018);
  coat.finish('giraffe');
  neck.finish('giraffe');
  const mane=new Figure(neck.parent);
  mane.rod(caramel,[0,2.117,.301],[0,3.714,.972],.061,.044);
  if(m.parent.scale.x>8)kerchief(mane);
  mane.finish();
  // End the patterned coat just behind the eyes. The muzzle shares that
  // section with the cheeks, so the unmarked bridge meets both sides.
  const cheek=[1.371,3.757,4.09,.33];
  head.outline(chalk,[[1.045,3.839,4.068,.217],[1.28,3.755,4.121,.374],cheek]);
  head.finish('giraffe');
  const face=new Figure(head.parent);
  face.outline(honey,[cheek,[1.457,3.759,4.06,.289],
    [1.749,3.686,3.893,.232],[1.854,3.652,3.876,.211,0xfae0a2]]);
  for(const s of sides){
    pinna(face,honey,s,.139,3.993,1.18,.236,.209,-.088,.11);
    face.rod(caramel,[s*.088,4.016,1.241],[s*.099,4.284,1.17],.03,.027);
    face.block(cocoa,s*.099,4.268,1.17,.079,.087,.077,.38);
    face.eye(s,.162,3.961,1.388,.022);
    face.eye(s,.111,3.818,1.793,.011);
  }
  face.finish();
  m.rod(caramel,[.014,.907,-1.099],[0,.658,-1.206],.051,.018);
}

export const elephantBody=[[-1.18,.737,1.205,.643],[-.943,.553,1.673,1.141],[-.592,.483,1.854,1.281],[.191,.456,1.911,1.353],[.673,.589,1.828,1.161],[1.055,.743,1.537,.925]];
export function elephant(m,move,grey=0x878da0,shade=0x757683) {
  const balancing=m.parent.userData.balancing;
  m.outline(grey,elephantBody,.4);
  const head=move.watch([0,1.412,.946]);
  for(const s of sides) {
    for(const z of [-.82,.683]){
      if(move.leg){move.leg(s,z);continue;}
      if(balancing){
        const h=group(m.parent,s*.351,0,z*.68);
        const leg=new Figure(h);
        leg.form(grey,0,0,0,[[0,.32,.38],[.14,.36,.415],[.44,.319,.334,z*.115],[.98,.46,.489,z*.25]],.43);
        leg.finish();
        balancing.push({h,side:z*s,dir:Math.sign(z)});
        continue;
      }
      m.form(grey,s*.363,0,z+s*.04,[[0,.344,.378],[.098,.36,.414],[.441,.293,.298],[.789,.335,.44],[1.16,.464,.552]],.48);
    }
    head.form(shade,s*.43,0,.91,[[.87,.095,.071,-.347],[1.048,.313,.446,-.231,s*.156],
      [1.516,.322,.908,-.172,s*.253],[1.866,.203,.624,-.079,s*.209],[1.962,.143,.277,-.056,s*.041]],.34);
    head.rod(0xffedc6,[s*.18,1.113,1.309],[s*.234,.931,1.652],.063,.033);
    head.rod(0xffedc6,[s*.234,.933,1.647],[s*.249,.99,1.861],.034,.006);
  }
  head.outline(grey,[[.732,1.037,1.707,.634],[.989,.946,1.954,.91],[1.227,1.077,1.916,.796],[1.487,1.091,1.634,.518],[1.543,1.239,1.471,.393]],.449);
  if(!move.goggles)for(const s of sides)head.eye(s,.309,1.386,1.393,.018);
  if(balancing){
    head.rod(0xc9283c,[0,1.92,1.04],[0,2.25,1.01],.284,.07,12);
    head.rod(gold,[0,2.21,1.01],[0,2.33,1.01],.079,.073);
    for(const s of sides){
      m.block(0x2a5991,s*.662,1.318,-.19,.064,.57,.98);
      m.block(gold,s*.672,1.029,-.19,.082,.068,1);
      for(let j=0;j<5;j++)m.rod(gold,[s*.671,1.04,j*.216-.63],[s*.671,.88,j*.216-.63],.014,.034);
    }
    m.block(0x2a5991,0,1.711,-.19,1.35,.409,.98,.38);
  }
  if(m.parent.scale.x>8){
    const navy=0x23344b;
    head.rod(navy,[0,1.918,1.05],[0,1.967,1.05],.537,.537,20);
    head.rod(navy,[0,1.96,1.05],[0,2.355,1.05],.322,.364,20);
    head.rod(0xdb3743,[0,1.974,1.05],[0,2.081,1.05],.328,.342,20);
    head.rod(gold,[0,2.026,1.375],[0,2.026,1.412],.068,.061,8);
  }
  head.finish();
  m.parent.userData.animateTrunk=trunkMotion(head.parent,grey);
  m.rod(shade,[0,1.32,-1.106],[0,.376,-1.31],.034,.018);
  m.rod(ink,[0,.411,-1.306],[0,.236,-1.323],.044,.024);
}

// The performing elephant shares the big elephant's head and trunk.
export function balancingElephant(pivot,radius,grey,shade){
  const size=1.33,animal=group(pivot,0,radius,0),legs=[];
  animal.scale.setScalar(size);
  animal.userData.balancing=legs;
  const body=new Figure(animal);
  elephant(body,{watch:()=>new Figure(group(animal))},grey,shade);
  body.finish();softenCoat(animal);
  const target=new T.Vector3();
  return d=>{
    pivot.rotation.set(.086*Math.sin(d*1.04),0,.069*Math.cos(d*1.53));
    animal.userData.animateTrunk(d*.29,0,target,0);
    for(const {h,side,dir} of legs){
      const z=h.position.z=dir*.504+Math.sign(side)*.057*Math.cos(3*d);
      const offset=radius/size;
      h.position.y=Math.sqrt(offset**2-h.position.x**2-z*z)-offset+.113*Math.max(0,Math.sign(side)*Math.sin(3*d));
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

export function balancingBear(pivot,radius,fur,muzzle,ribbon){
  const {neck,legs,arms}=bearRig(pivot,radius,fur,muzzle,ribbon);
  return d=>{
    const step=d*2.65;
    pivot.rotation.set(.039*Math.sin(step*.5),0,.072*Math.sin(step));
    neck.rotation.set(.117+.047*Math.cos(step*2),.257*Math.sin(.74*d),-.044*Math.sin(step));
    for(const {s,hip} of legs){
      const z=hip.position.z=s*.158*Math.cos(step);
      hip.position.y=Math.sqrt(radius*radius-hip.position.x**2-z*z)-radius+.143*Math.max(0,s*Math.sin(step));
    }
    for(const {s,shoulder} of arms){
      shoulder.rotation.z=s*.275+.236*Math.sin(step+.63);
      shoulder.rotation.x=-.20+s*.215*Math.cos(step);
    }
  };
}

// A flexible tube stays attached to the animated face. Sweep a series of
// cross sections around the centreline, with no extra allocations per frame.
function trunkMotion(head,grey) {
  const parent=group(head,0,1.28,1.386);
  parent.name='Trunk';
  const rings=24, count=12;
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
  const [a,b,c,d,h,p,t,u,v,aim]=Array.from({length:10},()=>new T.Vector3());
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
  const fur=0x888985,bib=0xf4edda,coal=0x312e2e,slate=0x676868;
  // Weight on the haunches, back curved forward over the tucked hind paws.
  m.plumage(fur,[[0,-.059,.248,.218],[.088,-.078,.357,.307],[.278,-.052,.406,.379],
    [.466,-.029,.378,.346],[.702,.006,.329,.295],[.844,.064,.29,.237],[.954,.111,.18,.166]],true);
  m.plumage(bib,[[.226,.263,.09,.059],[.402,.258,.214,.097],[.592,.229,.207,.103],
    [.797,.225,.17,.085],[.901,.246,.116,.067]],true,10);
  for(const s of sides){
    m.plumage(fur,[[.037,.059,.107,.176,.297*s],[.161,.14,.178,.244,.318*s],
      [.302,.222,.161,.218,.343*s],[.421,.283,.124,.153,.36*s],[.466,.291,.055,.059,.36*s]],true,9);
    m.plumage(slate,[[.219,.115,.113,.101,.295*s],[.356,.095,.102,.086,.235*s],
      [.466,.068,.095,.067,.205*s],[.516,.062,.056,.044,.188*s]],false,8);
    // The elbows hang outside the knees, wrists curve back across them.
    m.plumage(fur,[[.326,.415,.053,.056,.249*s],[.389,.362,.092,.099,.317*s],
      [.475,.207,.107,.142,.391*s],[.549,.094,.105,.119,.374*s],
      [.728,.099,.122,.145,.297*s],[.847,.109,.067,.081,.248*s]],true,9);
    m.rod(slate,[s*.276,.351,.411],[s*.192,.29,.454],.071,.062,8);
    for(const d of [-1,0,1]){
      const x=s*(.197+d*.036);
      m.rod(coal,[x,.305,.486],[x-.022*s,.242,.479],.014,.004,5);
    }
  }
  const head=move.watch([0,.904,.114]);
  head.plumage(fur,[[.874,.217,.142,.128],[.942,.211,.241,.195],
    [1.065,.177,.277,.222],[1.191,.142,.251,.202],[1.261,.131,.184,.153],[1.304,.135,.082,.074]],true);
  for(const s of sides){
    // One continuous ear with a rolled rim and recessed pale lining.
    // The outer shell ends at the rim, leaving no grey disk behind the bowl.
    let prev;
    for(const [r,z,tint] of [[.03,.008,slate],[.68,.036,slate],[.96,.092,fur],
      [1,.146,fur],[.89,.192,fur],[.76,.207,0xc8c6b9],[.62,.184,bib],[.39,.165,0xe1d8c5],[.015,.161,0xbaa99b]]){
      const ring=Array.from({length:16},(_,i)=>{
        const a=i*Math.PI/8;
        return [s*(.297+r*.149*Math.cos(a)),1.197+r*.16*Math.sin(a),z-.028*r*Math.cos(a)];
      });
      if(prev)head.join(tint,prev,ring);
      prev=ring;
    }
    for(let j=1;j<15;j++)head.tri(0xbaa99b,prev[0],prev[j],prev[j+1]);
    head.rod(ink,[s*.128,1.092,.343],[s*.139,1.092,.374],.016,.014,8);
  }
  head.plumage(bib,[[.305,.958,.163,.094],[.396,.956,.126,.066],[.437,.959,.076,.039]],false,10);
  head.plumage(coal,[[.956,.442,.047,.03],[.992,.433,.083,.053],[1.05,.413,.075,.055],
    [1.111,.389,.056,.036],[1.134,.38,.034,.017]],true,10);
  head.finish();
}

function egret(m,move,crane=false){
  const white=0xfffdf2;
  m.plumage(white,[[-.87,1.09,.027,.018],[-.64,1.055,.136,.096],[-.43,1.018,.218,.172],
    [-.16,.992,.254,.228],[.024,.993,.235,.232],[.185,1.017,.188,.202],[.298,1.055,.112,.144],[.34,1.066,.033,.071]]);
  for(const s of sides){
    m.plumage(crane?0x536066:0xe9ece5,[[-.806,1.12,.012,.013,.12*s],[-.495,1.062,.079,.091,.145*s],
      [-.22,1.02,.093,.157,.183*s],[.008,1.031,.08,.154,.177*s],[.157,1.055,.032,.084,.147*s]],false,9);
    m.rod(ink,[s*.086,.022,-.201],[s*.086,.455,-.237],.016,.021);
    m.rod(ink,[s*.086,.455,-.237],[s*.085,.867,-.105],.021,.027);
    for(const toe of [-1,0,1])m.rod(ink,[s*.086,.02,-.201],[s*.086+toe*.069,.01,-.028-.04*Math.abs(toe)],.012,.006,5);
  }
  const neck=move.watch([0,1.097,.202],.18,null,true);
  neck.plumage(white,[[-.128,-.029,.134,.121],[.023,.027,.113,.107],[.155,.05,.091,.09],
    [.272,.023,.081,.085],[.421,-.045,.073,.078],[.535,-.075,.066,.073],
    [.639,-.068,.064,.074],[.722,-.028,.071,.082],[.796,.014,.078,.081]],true,10);
  const head=move.watch([0,.794,.064],.82,neck);
  head.plumage(white,[[-.121,.8,.015,.012],[-.083,.804,.071,.069],[-.018,.8,.101,.104],
    [.064,.794,.107,.111],[.137,.795,.091,.091],[.198,.789,.051,.048]]);
  for(const s of sides)head.eye(s,.101,.819,.101,.014);
  if(crane)head.plumage(0xbc4c37,[[-.046,.88,.018,.008],[.038,.899,.063,.024],[.121,.871,.019,.006]],false,8);
  head.rod(0xf2c743,[0,.794,.14],[0,.769,.739],.048,.003,9);
  neck.finish();
  head.finish();
}
function hornbill(m,move) {
  const plumage=0x2e393c,rise=.196;
  m.outline(plumage,[[-.877,rise+.309,rise+.358,.14],[-.505,rise+.069,rise+.421,.403],
    [-.091,rise,rise+.476,.508],[.305,rise+.134,rise+.446,.249]],.46);
  for(const s of sides){
    m.rod(ink,[s*.083,.037,-.206],[s*.083,rise+.101,-.117],.036);
    m.box(ink,s*.083,.019,-.131,.071,.038,.224);
    m.rod(ink,[s*.155,rise+.275,-.134],[s*.099,rise+.367,-.792],.135,.037);
  }
  const neck=move.watch([0,rise+.344,.202],.18,null,true);
  const h=.262;
  neck.form(plumage,0,0,0,[[-.142,.24,.24],[h*.25,.168,.177,.056],[h*.71,.149,.154,-.056],[h,.149,.164,.016]],.34);
  const head=move.watch([0,h,.064],.82,neck);
  head.outline(plumage,[[-.103,h-.059,h+.041,.112],[.062,h-.117,h+.123,.21],[.199,h-.059,h+.064,.137]],.455);
  for(const s of sides)head.eye(s,.091,h+.025,.117,.014);
  head.rod(gold,[0,h,.142],[0,h-.016,.74],.087,.024);
  neck.finish();
  head.finish();
}
function deer(m,move,stag) {
  const fawn=stag?0xa77551:0xc49269;
  m.outline(fawn,[[-.85,.74,1.22,.32],[-.66,.697,1.406,.519],[.005,.774,1.333,.546],
    [.436,.759,1.405,.463],[.662,.978,1.296,.33]],.33);
  m.form(fawn,0,0,0,[[.931,.339,.359,.454],[1.358,.323,.432,.521],[1.767,.218,.235,.741]],.4);
  const head=move.watch([0,1.70,.738]);
  if(!stag&&move.cap===paradeRed)partyCap(head,1.884,.792,.091,paradeRed);
  if(move.dressed)frill(m,1.535,.609,.229);
  head.outline(fawn,[[.61,1.666,1.812,.123],[.793,1.587,1.899,.295],[.91,1.583,1.819,.239],
    [1.133,1.557,1.698,.142],[1.177,1.56,1.671,.113,ink]]);
  for(const s of sides){
    hoof(m,fawn,s*.146,-.598,.976,.116,false,.098*s-.075);
    hoof(m,fawn,s*.161,.438,.962,.102,true,.12*s);
    pinna(head,fawn,s,.082,1.772,.731,.182,.186,-.106,.086);
    head.eye(s,.128,1.748,.883,.019);
    if(stag) {
      const fork=[s*.222,2.063,.698];
      head.rod(cocoa,[s*.077,1.81,.826],fork,.037,.03);
      head.rod(cocoa,fork,[s*.359,2.37,.462],.032,.008);
      head.rod(cocoa,fork,[s*.184,2.273,.853],.023,.004);
      head.rod(cocoa,[s*.292,2.214,.574],[s*.416,2.341,.67],.018,.004);
    }
  }
  head.finish();
  m.rod(chalk,[0,1.234,-.786],[0,1.101,-.996],.086,.028);
}
function goose(m,move) {
  m.outline(chalk,[[-.832,.584,.624,.158],[-.555,.316,.669,.425],[-.08,.227,.703,.562],
    [.331,.296,.671,.442],[.513,.463,.653,.211]],.43);
  for(const s of sides){
    m.rod(0xff9633,[s*.094,.038,-.09],[s*.09,.367,-.022],.032);
    m.box(0xff9633,s*.096,.02,-.009,.109,.041,.246);
  }
  const head=move.watch([0,.562,.382]);
  head.form(chalk,0,0,0,[[.457,.205,.214,.374],[.732,.185,.219,.425],[1.114,.138,.158,.392]]);
  head.outline(chalk,[[.263,1.046,1.207,.099],[.397,1.007,1.267,.252],[.561,1.041,1.208,.177]]);
  if(move.dressed)frill(head,.919,.414,.149,0xd73750);
  if(move.cap===paradeRed)partyCap(head,1.254,.401,.085,paradeRed);
  head.rod(gold,[0,1.103,.545],[0,1.084,.813],.074,.029);
  for(const s of sides)head.eye(s,.112,1.16,.458,.013);
  head.finish();
}

function camel(m,move){
  const coat=0xd2a36c,ruff=0x986746;
  m.outline(coat,[[-1.08,1.17,1.62,.44],[-.83,1.03,1.78,.75],[-.53,1,2.22,.72],
    [-.34,.95,2.24,.63],[.13,.93,1.71,.74],[.53,1,1.76,.8],[.93,1.17,1.59,.54]],.46);
  m.form(coat,0,0,0,[[1.18,.44,.44,.77],[1.43,.49,.56,1.08],[1.92,.347,.44,1.36],[2.35,.308,.38,1.29]],.52);
  m.rod(ruff,[0,1.54,-.92],[0,.79,-1.19],.086,.04);
  m.rod(ruff,[0,.85,-1.18],[0,.57,-1.26],.088,.043);
  for(const s of sides)for(const u of sides){
    const z=u*.72,x=s*.248;
    const hip=group(m.parent,x,1.22,z);
    Object.assign(hip.userData,{step:s*u,height:1.22,sole:.058,toe:.151});
    const leg=new Figure(group(hip,-x,-1.22,-z));
    leg.form(coat,x,0,z,[[.075,.123,.2],[.41,.12,.112,.031*u],[.61,.16,.174,-.094*u],[.84,.135,.156],[1.21,.25,.32],[1.46,.233,.37]]);
    leg.block(ruff,x,.066,z+.058,.184,.134,.302);
    leg.finish();
  }
  if(move.dressed)frill(m,2.084,1.33,.282);
  const h=move.watch([0,2.28,1.29]);
  h.outline(coat,[[1.073,2.24,2.47,.14],[1.32,2.183,2.601,.392],[1.54,2.22,2.52,.36],[1.87,2.21,2.425,.265]],.4);
  for(const s of sides){
    h.rod(ruff,[s*.12,2.47,1.24],[s*.19,2.657,1.19],.069,.038);
    h.eye(s,.189,2.428,1.41,.027);h.eye(s,.137,2.36,1.839,.022);
  }
  h.finish();
}

function reptile(m,move,croc){
  const c=croc?0x4b905f:0x827644,belly=croc?0xc7d15a:0xc3a460;
  m.outline(c,[[-2.63,.04,.094,.053],[-1.37,.068,.44,.44],[-.65,.142,.643,.677],[.11,.139,.691,.78],
    [.62,.19,.58,.61],[1.03,.306,.61,.35]],.5);
  for(const s of sides) {
    for(const k of sides){
      const z=k*.49;
      if(!croc){
        // Broad shoulders, bowed elbows and weight-bearing five-toed feet.
        const knee=[s*.558,.255,z-k*.156],wrist=[s*.543,.095,z+.096];
        m.rod(c,[s*.167,.422,z],knee,k>0?.202:.235,.151,8);
        m.rod(c,knee,wrist,.154,.105,8);
        m.block(c,s*.55,.068,z+.137,.258,.129,.247,.43);
        for(let j=-2;j<=2;j++){
          const tip=[s*(.561+j*.079),.038,z+.345-.027*j*j];
          m.rod(c,[s*(.55+j*.045),.071,z+.162],tip,.041,.025,6);
          m.rod(0x403932,tip,[tip[0]+s*j*.016,.016,tip[2]+.069],.026,.005,5);
        }
        continue;
      }
      m.rod(c,[s*.19,.4,z],[s*.56,.241,z-.145],.154,.105);
      m.rod(c,[s*.56,.241,z-.145],[s*.49,.078,z+.103],.104,.074);
      for(let j=-1;j<=1;j++)m.rod(c,[s*.49,.055,z+.083],[s*.51+j*.116,.039,z+.297],.046,.02);
    }
    if(croc)for(let i=0;i<10;i++){
      const t=i/9;
      m.rod(0x2e6952,[s*(.163-.104*t),.51-.35*t,.51-2.48*t],[s*(.163-.104*t),.77-.41*t*t,.51-2.48*t],.115,.025,4);
    }
  }
  const h=move.watch([0,.427,.829]);
  const end=croc?1.996:1.509;
  if(!croc){
    h.outline(c,[[.719,.275,.596,.424],[.96,.244,.65,.503],[1.157,.263,.632,.489],
      [1.372,.285,.546,.403],[end,.301,.471,.323]],.33);
    h.outline(belly,[[.798,.25,.328,.395],[1.124,.213,.325,.472],[end-.012,.257,.316,.319]],.32);
    for(const s of sides){
      h.eye(s,.249,.529,1.104,.026);
      h.eye(s,.185,.432,1.45,.012);
    }
    const tongue=group(h.parent,0,.313,1.488),fork=new Figure(tongue);
    fork.rod(0xcc6960,[0,0,0],[0,-.046,.171],.022,.017);
    for(const s of sides)fork.rod(0xcc6960,[0,-.046,.17],[s*.044,-.077,.307],.016,.004);
    fork.finish();h.finish();
    m.parent.userData.tongue=tongue;
    return;
  }
  h.outline(c,[[.78,.294,.602,.372],[1.04,.28,.725,.522],[1.25,.265,.538,.396],[end,.261,.451,.257]],.39);
  // A short lower lip keeps the jaw caps on separate depth planes.
  h.outline(belly,[[.94,.228,.304,.415],[end+.022,.216,.308,.284]]);
  for(const s of sides){
    h.rod(c,[s*.159,.605,1.069],[s*.168,.71,1.097],.111,.089);
    h.eye(s,.258,.682,1.113,.04);
    for(let i=0;i<5;i++){
      const x=s*(.198-i*.011);
      h.rod(chalk,[x,.355,1.26+i*.145],[x,.205,1.26+i*.145],.047,.006,4);
    }
  }
  h.finish();
}
function kangaroo(m,move) {
  const fur=0xbc8964,sand=0xffdaa0,tip=0x673829;
  m.outline(fur,[[-1.73,.042,.091,.08],[-.97,.13,.367,.18],[-.45,.46,.858,.38],[-.22,.49,1.11,.592],[.19,.71,1.316,.459],[.397,1.157,1.64,.241]],.47);
  m.rod(sand,[0,.805,.132],[0,1.442,.416],.18,.081);
  const head=move.watch([0,1.428,.32]);
  head.outline(fur,[[.199,1.494,1.671,.163],[.357,1.451,1.81,.309],[.57,1.493,1.721,.246],[.744,1.52,1.61,.127]]);
  head.block(tip,0,1.58,.738,.145,.083,.109);
  for(const s of sides){
    head.eye(s,.141,1.663,.493,.028);
    head.rod(fur,[s*.059,1.688,.353],[s*.154,2.093,.218],.071,.034);
    head.rod(tip,[s*.079,1.8,.394],[s*.154,2.09,.242],.042,.026);
    m.rod(fur,[s*.146,1.222,.259],[s*.216,.941,.245],.093,.055);
    m.rod(tip,[s*.216,.941,.245],[s*.149,.807,.494],.056,.039);
    m.form(fur,s*.22,0,-.165,[[.439,.131,.24,.254],[.639,.252,.497,.078],[.887,.278,.531],[1.057,.117,.241]],.55);
    m.rod(fur,[s*.237,.544,.124],[s*.173,.125,-.344],.102,.051);
    m.rod(tip,[s*.174,.082,-.357],[s*.167,.059,.181],.078,.063);
  }
  head.finish();
}
function saurian(m,move) {
  const g=m.parent;
  const shale=0x424956,light=0x686f78,plate=0x78838e;
  m.outline(shale,[[-3.34,.079,.18,.124],[-2.44,.13,.529,.518],[-1.35,.245,1.19,.957],
    [-.721,.54,2.05,1.491],[-.14,.62,2.58,1.729],[.38,.725,2.953,1.59],
  ],.46);
  // Continue the last torso section forward. The light belly and dark
  // flanks meet along shared edges, including below the moving arms.
  let lower;
  for(const [y,width,side,z,belly,front,mid] of [
    [.725,.4293,.344,.38,.18,.38,.38],
    [.806,.487,.394,.56,.225,.669,.726],
    [1.23744,.795,.617,.676,.381,.872,.937],
    [1.82,.795,.597,.788,.401,.957,1.012],
    [2.12,.795,.564,.801,.367,.984,1.037],
    [2.44056,.795,.537,.826,.308,.97,1.012],
    [2.953,.4293,.39,.749,.218,.94,.984]
  ]){
    const row=[[-width,y,.38],[-side,y,z],[-belly,y,front],[0,y,mid],
      [belly,y,front],[side,y,z],[width,y,.38]];
    if(lower)for(let i=0;i<row.length-1;i++){
      const color=i===2||i===3?light:shale;
      m.tri(color,lower[i],lower[i+1],row[i+1]);
      m.tri(color,lower[i],row[i+1],row[i]);
    }
    lower=row;
  }
  const nape=[0,3.126,.747];
  for(let i=0;i<lower.length;i++)m.tri(shale,nape,lower[i],lower[(i+1)%lower.length]);
  // Stop the plates before the tail narrows below the depth of their roots.
  for(const [y,z,r] of [[.79,-1.86,.36],
    [1.122,-1.44,.55],[1.625,-1.075,.68],[2.049,-.734,.81],[2.452,-.357,.74],[2.723,.026,.54],[2.94,.375,.315]]){
    for(const s of [-1,0,1]){
      const h=r*(s?.62:1),rise=h*.84;
      m.form(plate,s*r*.45,y-.32,z,[[0,h*.32,h*.565],[.263+rise*.41,h*.27,h*.762,-rise*.34],
        [.267+rise*.75,h*.193,h*.405,-rise*.52],[.29+rise,.04,.041,-rise*.632]],.27);
    }
  }
  const legs=[];
  for(const s of sides){
    const leg=group(m.parent),foot=new Figure(leg);
    legs.push({s,leg});
    foot.form(shale,.59*s,0,-.192,[[.08,.59,.639],[.532,.551,.638,-.151],[1.012,.93,.962,.203],[1.498,.825,1.267],[1.89,.375,.653]],.42);
    foot.block(shale,.59*s,.166,.092,.711,.334,1.081,.32);
    m.rod(shale,[s*.484,2.42,.386],[s*.851,1.77,.585],.376,.236);
    m.rod(shale,[s*.851,1.77,.585],[s*.719,1.941,1.214],.238,.159);
    for(let j=-1;j<2;j++){
      foot.rod(0xd5cfb6,[.59*s+j*.191,.148,.443],[.59*s+j*.241,.058,.837],.146,.026);
      m.rod(0xd5cfb6,[.719*s+j*.085,1.944,1.183],[.71*s+j*.112,1.856,1.431],.064,.01);
    }
    foot.finish();
  }
  // Shift the weight over each foot, then swing the other one to its
  // new planted point. Pause when a visitor is close to the feet or tail.
  const home=g.position.clone(),heading=g.rotation.y;
  let clock=0;
  g.userData.pace=(dt,car,cat)=>{
    for(const p of [car,cat])if(p && Math.abs(p.y-home.y)<6){
      const x=p.x-g.position.x,z=p.z-g.position.z;
      const u=x*Math.cos(g.rotation.y)-z*Math.sin(g.rotation.y);
      const v=x*Math.sin(g.rotation.y)+z*Math.cos(g.rotation.y);
      if(Math.abs(u)<(v< -13?7:14)&&v>-40&&v<12)return;
    }
    clock=(clock+dt)%32;
    const poses=[[0,0],[4.1,.145],[1.4,-.095],[4.59,-.14],[0,0]];
    const i=Math.floor(clock/8),phase=clock%8;
    const [start,a]=poses[i],[stop,b]=poses[i+1];
    const left=T.MathUtils.smoothstep(phase,1,2.38),right=T.MathUtils.smoothstep(phase,2.38,3.76);
    const blend=(left+right)/2;
    const turn=T.MathUtils.lerp(a,b,blend);
    const stride=T.MathUtils.lerp(start,stop,blend);
    g.position.x=home.x+Math.sin(heading)*stride;
    g.position.z=home.z+Math.cos(heading)*stride;
    g.rotation.y=heading+turn;
    for(const {leg,s} of legs){
      const u=s<0?left:right,step=Math.sin(Math.PI*u);
      const offset=(u-blend)*((stop-start)/g.scale.x+s*.59*(b-a));
      leg.position.set(0,.128*step,offset);
      leg.rotation.y=(b-a)*(u-blend);
    }
    g.updateWorldMatrix(true,true);
  };
  const h=move.watch([0,2.83,.747]);
  const head=h.parent.parent;
  h.outline(shale,[[.29,2.693,3.143,.636],[.695,2.635,3.539,1.225],[1.197,2.74,3.39,1.159],[1.754,2.801,3.26,.921]],.34);
  // Inset the gum along the taper of the snout, above the closed lower lip.
  h.outline(0x3c2a31,[[1.066,2.774,2.913,.956],[1.21,2.769,2.951,.971],
    [1.58,2.769,2.966,.833],[1.694,2.776,2.974,.743]],.19);
  const hinge=group(h.parent,0,2.737,.868),jaw=new Figure(hinge);
  jaw.block(light,0,-.07,.404,.967,.183,.901,.26);
  jaw.block(0xa55552,0,.026,.422,.698,.057,.71,.3);
  jaw.finish();
  const mouth=group(h.parent,0,2.615,1.73);
  move.afterPose=bubbleBlower(g.parent,head,hinge,mouth);
  const eyes=group(h.parent,0,3.204,1.141),gaze=new Figure(eyes);
  for(const s of sides){
    gaze.rod(0xecbb64,[s*.535,0,0],[s*.598,0,0],.079,.069,8);
    gaze.eye(s,.619,0,.024,.037);
    h.eye(s,.478,3.062,1.698,.047);
    // Bury each root inside the taper of the snout. Leave clearance above
    // the closed jaw, the highest position it reaches between bubbles.
    for(let i=0;i<4;i++){
      const z=1.185+i*.157,x=.581-i*.0335;
      h.rod(chalk,[s*(x-.079),2.879+i*.014,z],[s*(x-.012),2.772+i*.003,z+.01],.056,.005,6);
    }
  }
  gaze.finish();
  h.finish();
}

// Maximum yaw, upward and downward pitch, reaction time, and sight distance.
// A horse shares the turn between the base of the neck and the poll.
function leopard(m,move){
  const black=0x20232a,white=0xfffefa,fur=new Figure(m.parent);
  fur.outline(white,[[-.96,.71,1.1,.32],[-.78,.57,1.26,.6],[-.51,.63,1.29,.59],
    [-.27,.69,1.245,.5],[.22,.56,1.26,.63],[.58,.56,1.34,.65],[.84,.78,1.39,.47],
    [1.023,.99,1.43,.39]],.53);
  for(const s of sides){
    const hip=-.67+.115*s,shoulder=.58-.088*s;
    fur.form(white,s*.21,0,hip,[[.089,.138,.14,-.045],[.335,.15,.168,-.13],
      [.471,.18,.238,-.1],[.65,.228,.35,.08],[.885,.28,.491,.04],[1.153,.183,.289]],.51);
    fur.form(white,s*.214,0,shoulder,[[.088,.125,.165,.047],[.27,.134,.16],
      [.55,.187,.23,-.058],[.93,.25,.36,.004],[1.207,.171,.248]],.48);
    for(const z of [hip+.023,shoulder+.104]){
      m.block(white,s*.21,.083,z,.196,.166,.267,.45);
      for(const x of [-.045,.045])m.box(0x959da1,s*.21+x,.056,z+.134,.009,.068,.005);
    }
  }
  fur.finish('leopard');
  const head=move.watch([0,1.198,.918]),skull=new Figure(head.parent);
  skull.outline(white,[[.777,1.101,1.481,.342],[.93,1.021,1.586,.568],
    [1.124,1.032,1.555,.566],[1.266,1.087,1.401,.382]],.48);
  skull.finish('leopard');
  for(const s of sides){
    head.rod(black,[s*.219,1.522,.893],[s*.232,1.54,.998],.118,.104,12);
    head.rod(white,[s*.229,1.549,.97],[s*.236,1.55,1.01],.066,.066,10);
    head.rod(black,[s*.19,1.321,1.18],[s*.22,1.336,1.253],.058,.052,12);
    head.rod(0x9ccdc2,[s*.218,1.336,1.25],[s*.223,1.336,1.259],.036,.036,12);
    head.rod(black,[s*.221,1.336,1.258],[s*.225,1.336,1.265],.021);
    head.block(white,s*.089,1.158,1.297,.219,.164,.246,.47);
    for(let j=0;j<3;j++)head.rod(black,[s*(.064+.033*j),1.16+.018*(j%2),1.412],
      [s*(.064+.033*j),1.16+.018*(j%2),1.423],.009);
  }
  head.block(black,0,1.237,1.412,.128,.072,.071,.39);
  head.block(white,0,1.069,1.272,.213,.092,.188,.36);
  head.finish();
  // A snow leopard's thick, banded tail curls up clear of the roof.
  const tail=move(0,.943,-.84,t=>[.082*Math.sin(1.36*t),.18*Math.cos(.86*t),0]);
  const path=[[0,0,0],[.025,-.046,-.21],[.03,-.179,-.363],[.02,-.358,-.477],
    [-.027,-.542,-.586],[-.118,-.645,-.735],[-.223,-.671,-.922],[-.339,-.593,-1.044],
    [-.423,-.437,-1.12],[-.437,-.279,-1.14],[-.4,-.176,-1.09]];
  for(let i=1;i<path.length;i++){
    const c=i===10||i%2?black:white;
    const a=path[i-1],b=path[i];
    tail.rod(c,a,b,.083,i===10?.066:.083,10);
    tail.block(c,...b,.16,.16,.16,.55);
  }
  tail.finish();
}

const limits={
  leopard:[1.03,.35,.38,.22,59],
  camel:[.95,.36,.46,.23,42], kangaroo:[1,.49,.42,.21,29],
  komodo:[.79,.27,.126,.21,31], crocodile:[.72,.29,.131,.26,39], saurian:[.74,.31,.38,.24,64],
  seaLion:[.85,.36,.39,.24,15],rabbit:[1.04,.47,.42,.22,18],
  dachshund:[.98,.42,.63,.17,22],otter:[1.08,.47,.34,.22,20],
  terrapin:[.84,.49,.23,.34,14],hen:[1.38,.36,.49,.13,19],hedgehog:[.81,.33,.32,.19,13],
  koala:[1.04,.37,.48,.29,48], egret:[1.26,.42,.47,.21,49],
  horse:[1.24,.32,.48,.21,49], zebra:[1.16,.39,.48,.18,55],
  dairy:[.91,.46,.32,.24,57], giraffe:[1.17,.38,.405,.23,68],
  bison:[.60,.32,.18,.28,51], bear:[.82,.42,.26,.21,48],
  elephant:[.52,.23,.104,.29,54], pig:[.53,.26,.24,.18,37],
  crane:[1.27,.34,.45,.17,50], hornbill:[1.31,.48,.43,.15,36],
  sheep:[.71,.31,.28,.16,29], stag:[1.04,.42,.36,.23,34],
  doe:[1.04,.42,.36,.17,32], goose:[.86,.31,.34,.18,29],
};
const cast={ ...neighbours,leopard,camel,kangaroo,saurian,crocodile:(m,j)=>reptile(m,j,true),komodo:(m,j)=>reptile(m,j,false),koala, egret, horse, stag:(m,move)=>deer(m,move,true), doe:(m,move)=>deer(m,move,false), goose, zebra:(m,move)=>horse(m,move,true), elephant, dairy, giraffe, bear, bison, sheep, pig,
  crane:(m,move)=>egret(m,move,true), hornbill };

export function makeCast(animations,dynamic,amount=softness) {
  let serial=0;
  function animal(parent,name,at,size,heading,mode='watch') {
    const g=group(parent,...at);
    g.name=name;
    g.scale.setScalar(size);
    g.rotation.y=heading;
    g.userData.animal=mode;
    if(name==='saurian')g.userData.perch=size*3.45;
    if(size>=4.4&&['giraffe','bear','elephant','horse','zebra','pig','dairy','bison','sheep','leopard','camel'].includes(name)){
      g.userData.perch=size*2;
      dynamic.add(g);
    }
    g.userData.striding=parent.name==='Parade scenery'&&
      (['zebra','stag','doe','bison','dairy','horse','pig','sheep','dachshund'].includes(name)||name==='camel'&&mode==='meadow');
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
    body.finish();softenCoat(g,amount);
    if(g.userData.perch)for(const {joint} of joints){
      joint.traverse(part=>{if(part.isMesh)part.userData.mobileHead=size;});
    }
    if(['doe','stag','camel','kangaroo','horse','giraffe'].includes(name)||Object.hasOwn(neighbours,name)){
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
    let yaw=0,pitch=0;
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
      const nibble=browsing&&!g.userData.walking?T.MathUtils.smoothstep(Math.sin(t*.89),.32,.93):0;
      const aim=T.MathUtils.clamp(angle,-turn,turn)*attention;
      const tilt=T.MathUtils.clamp(elevation-.063,-up,down)*attention;
      yaw=T.MathUtils.damp(yaw,aim,.999/lag,dt);
      pitch=T.MathUtils.damp(pitch,tilt,1.14/lag,dt);
      const graze=name==='sheep'?.69*nibble*(1-.52*attention):down*rest*.89*nibble;
      pose(yaw+rest*turn*(.41*Math.sin(t*1.09)+.13*Math.sin(t*2.89)),
        pitch+rest*down*.38*Math.sin(t*1.42)+graze,.063*Math.sin(t*1.53));
      if(name==='sheep'&&!g.userData.displaced){
        g.scale.y=g.userData.walking?size:size*(1+.026*Math.sin(t*2.81)-graze*.1);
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
