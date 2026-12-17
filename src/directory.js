import * as T from '../vendor/three.module.min.js';
import { Figure } from './menagerie.js?v=54';
import { mobile } from './mobile.js?v=43.6';

const {sin,cos,PI}=Math;
const {damp,smootherstep}=T.MathUtils;

// Keep the address on the building, before scenery is merged. Distances
// are metres along the final facade, even for scaled miniature buildings.
export function address(g,id,name,open,w,d,{front=d/2,side=-1.54,high=2.48,reach=1.23,
  centre=0,round=false,stand=false,legacy=false}={}){
  g.userData.address={id,name,open,w,d,front,side,high,reach,centre,round,stand,legacy,sign:!open?'#bfc5c7':legacy?'#bf343c':'#1259b2'};
  return g;
}

export function buildings(park){
  const list=[];
  park.updateWorldMatrix(true,true);
  park.traverse(g=>{
    const a=g.userData.address;
    if(!a)return;
    const m=g.matrixWorld.elements,angle=Math.atan2(m[8],m[10]),u=sin(angle),v=cos(angle);
    const {side,centre,high,front,reach}=a;
    list.push({...a,number:String(a.id).padStart(2,'0'),angle,
      x:m[12]+u*centre,z:m[14]+v*centre,
      px:m[12]+v*side+u*(front+reach),py:m[13]+high,pz:m[14]-u*side+v*(front+reach)});
  });
  return list.sort((a,b)=>a.id-b.id);
}

// Both sides carry upright type. A single atlas serves the entire island.
// The projecting bracket goes under each canopy, then steps up beyond it.
export function hangSigns(park,list){
  const sheet=document.createElement('canvas'),cells=9,size=mobile?68:96;
  sheet.width=sheet.height=cells*size;
  const c=sheet.getContext('2d'),vertices=[],uv=[],index=[];
  const root=new T.Group();root.name='Enamel house numbers';
  const iron=new Figure(root),ink=0x183b50,brass=0xd79f53;
  c.textAlign='center';c.textBaseline='middle';
  c.font='bold '+Math.round(.51*size)+'px Arial, sans-serif';
  for(const [i,{angle:a,px,py,pz,open,number,sign,stand,reach,high,side}] of list.entries()){
    const x=(i%cells+.5)*size,y=(Math.floor(i/cells)+.5)*size;
    c.fillStyle=sign;c.fillRect(x-size/2,y-size/2,size,size);
    c.lineWidth=size*.018;c.strokeStyle=open?'#ffefd0':'#6b747a';
    c.beginPath();c.arc(x,y,size*.418,0,PI*2);c.stroke();
    c.fillStyle=open?'#fff':'#454e56';c.fillText(number,x,y+size*.024,size*.729);
    const tilt=a-Math.sign(side)*.655,u=sin(tilt),v=cos(tilt);
    const face=(x,y,z)=>[px+x*v+z*u,py+y,pz-x*u+z*v];
    const at=(h,t)=>[px+t*sin(a),py+h,pz+t*cos(a)];
    if(stand){
      iron.rod(ink,at(-high-.03,-reach),at(.75,-reach),.062);
      iron.rod(brass,at(-high,-reach),at(.37-high,-reach),.145,.087);
    }else{
      iron.rod(ink,at(.064,-reach-.075),at(.064,-.69),.052);
      iron.rod(brass,at(.064,-reach-.028),at(.064,-reach+.105),.139,.099);
      iron.rod(ink,at(.023,-.69),at(.75,-.69),.045);
    }
    iron.rod(ink,at(.72,stand?-reach:-.72),at(.72,.077),.047);
    iron.rod(brass,at(.49,0),at(.796,0),.052,.056);
    iron.rod(ink,face(0,0,-.06),face(0,0,.06),.571,.571,24);
    for(const s of [-1,1]){
      const start=vertices.length/3;
      for(let j=-1;j<24;j++){
        const t=j*PI/12,h=j<0?0:cos(t),k=j<0?0:sin(t);
        vertices.push(...face(h*s*.542,k*.542,s*.064));
        uv.push((x+h*.455*size)/sheet.width,1-(y-k*.455*size)/sheet.height);
        if(j>=0)index.push(start,start+1+j,start+1+(j+1)%24);
      }
    }
  }
  iron.finish();
  const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;map.userData.mobileAtlas=true;
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(index);
  root.add(new T.Mesh(geo,new T.MeshBasicMaterial({map})));
  root.children.forEach(n=>n.userData.airborne=true);
  park.add(root);
}

// Daylight tints the reflection. Each shop still controls its own opacity
// as the interior streams in, including the panes in moving doors.
export function reflectiveGlass(color=0x9cc9d8,depthWrite=false){
  const mat=new T.MeshBasicMaterial({color,transparent:true,side:T.DoubleSide,depthWrite,forceSinglePass:true});
  mat.userData.reflectsSky=true;
  return mat;
}

// The small shops share one draw. Four-component vertex colours let each
// shop mist over separately, including a clear walk-through centre pane.
export function streetWindows(park){
  const sites=[],p=[],index=[];
  for(const g of park.children){
    const a=g.userData.address;
    if(!a?.open||g.userData.parlour)continue;
    const site={a,x:g.position.x,z:g.position.z,y:g.position.y,u:sin(g.rotation.y),v:cos(g.rotation.y),
      ready:g.userData.windowReady,alpha:1,goods:[]};
    if(g.name==='Shop'){
      site.first=p.length/3;
      const pt=new T.Vector3();
      function quad(corners){
        const j=p.length/3;
        for(const v of corners){
          pt.fromArray(v).applyMatrix4(g.matrixWorld);
          p.push(pt.x,pt.y,pt.z);
        }
        index.push(j,j+2,j+1,j+2,j+3,j+1);
      }
      for(const [x,w,lo,hi] of g.userData.frontPanes){
        const pane=[];
        for(const s of [-1,1])for(const y of [lo,hi])pane.push([x+s*w/2,y,3.507]);
        quad(pane);
      }
      for(const pane of g.userData.glazing?.panes??[])quad(pane);
      site.count=p.length/3-site.first;
      site.goods=g.children.filter(n=>n.userData.interior);
    }else{
      g.traverse(n=>{
        if(n.userData.streetGlass)n.material=site.glass??=reflectiveGlass();
      });
      if(!site.glass)continue;
    }
    sites.push(site);
  }
  const rgba=new T.BufferAttribute(new Uint8Array(p.length/3*4).fill(255),4,true).setUsage(T.DynamicDrawUsage);
  if(p.length){
    const geo=new T.BufferGeometry(),mat=reflectiveGlass();mat.vertexColors=true;
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
    geo.setAttribute('color',rgba);geo.setIndex(index);
    const bank=new T.Mesh(geo,mat);bank.name='Market windows';park.add(bank);
  }
  return (viewer,mode,dt)=>{
    let dirty=false;
    for(const b of sites){
      const {a,u,v}=b,dx=viewer.x-b.x,dz=viewer.z-b.z;
      // Distance from the footprint, including the side and rear windows.
      const x=Math.max(0,Math.abs(dx*v-dz*u)-a.w/2);
      const z=Math.max(0,Math.abs(dx*u+dz*v-a.centre)-a.d/2);
      const d=Math.hypot(x,z,Math.max(0,Math.abs(viewer.y-b.y-1.6)-2));
      const ready=mode!=='toy'&&(!b.ready||b.ready());
      const target=ready?smootherstep(d,8,mobile?19:26):1;
      let t=ready&&dt>0&&d<33?damp(b.alpha,target,9.2,dt):target;
      if(t>.996)t=1;
      if(t<.004)t=0;
      // Old displays reuse eight stock geometries. Mount before the fade
      // starts, and keep them through the last translucent frame.
      for(const n of b.goods)n.visible=ready&&(t<1||d<(mobile?21:28));
      if(t===b.alpha)continue;
      b.alpha=t;
      const alpha=.075+.925*t;
      if(b.glass)b.glass.opacity=alpha;
      else{
        for(let i=0;i<b.count;i++)rgba.setW(b.first+i,i>=8&&i<12?t:alpha);
        dirty=true;
      }
    }
    if(dirty)rgba.needsUpdate=true;
  };
}
