import * as T from '../vendor/three.module.min.js';
import { Figure } from './menagerie.js?v=17';
import { garland } from './nightlights.js?v=13';
import { da,tunnel,bridge,landHeight,roadPoint,streetPlan } from './land.js?v=17';
import { rounded } from './streets.js?v=17';

const {hypot}=Math;
const {streets,junctions,gates,nearRoad}=streetPlan;
export {gates,nearRoad};

function sample(path){
  const points=[];
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],a=path[i][0]-x,b=path[i][1]-z;
    const n=Math.ceil(hypot(a,b)/1.05);
    for(let j=0;j<n;j++)points.push([x+a*j/n,z+b*j/n]);
  }
  points.push(path.at(-1));
  return points;
}
function lanes(points,closed){
  return points.map(([x,z],i)=>{
    const a=points[i-1]??(closed?points.at(-2):points[0]);
    const b=points[i+1]??(closed?points[1]:points.at(-1));
    const d=hypot(b[0]-a[0],b[1]-a[1])||1;
    return (w,h)=>{
      const u=x+(b[1]-a[1])*w/d,v=z-(b[0]-a[0])*w/d;
      return [u,landHeight(u,v)+h,v];
    };
  });
}
// Match the lamp arm to the kerb normal on both the avenues and coast.
// All the halos share a draw call. The road receives one soft pool per
// lamp using a height sampled fan, including on the sloped approaches.
function streetLights(park,night){
  const shopFronts=park.children.filter(g=>g.userData.shop);
  const bulbs=[],bases=[],positions=[],strength=[];
  const glow=new T.MeshLambertMaterial({color:0xf1f6f9,emissive:0xe8f2ff,emissiveIntensity:0});
  const steel=0xc8ced0,band=0xa4afb4;
  function post(base,target,highway){
    const [x,y,z]=base;
    if(bases.some(p=>hypot(p[0]-x,p[2]-z)<11))return false;
    // Leave the full storefront approach clear, including the diagonal
    // walk from the far corner of the pavement to the entrance.
    if(shopFronts.some(g=>hypot(g.position.x-x,g.position.z-z)<7.35))return false;
    const dx=target[0]-x,dz=target[2]-z;
    const g=new T.Group();g.name='Street light';g.position.set(x,y,z);park.add(g);
    g.rotation.y=Math.atan2(dx,dz);
    const f=new Figure(g),h=highway?7.24:5.56;
    f.rod(steel,[0,-.19,0],[0,.84,0],.24,.2);
    f.rod(band,[0,.74,0],[0,.91,0],.216);
    f.rod(steel,[0,.9,0],[0,h-.6,0],.137,.098);
    f.rod(band,[0,h-1.27,0],[0,h-1,0],.138);
    f.rod(steel,[0,h-.66,0],[0,h,.56],.119);
    f.rod(steel,[0,h,.49],[0,h,1.94],.102);
    f.rod(steel,[0,h-.32,1.94],[0,h+.09,1.94],.586,.134,10);
    f.rod(band,[0,h-.35,1.94],[0,h-.285,1.94],.57,.593,10);
    f.finish();
    const l=new Figure(g);
    l.rod(0xffffff,[0,h-.663,1.94],[0,h-.34,1.94],.21,.472,10);
    l.finish().children.at(-1).material=glow;
    bases.push(base);
    const a=g.rotation.y,u=Math.sin(a),v=Math.cos(a);
    bulbs.push([x+1.94*u,y+h-.56,z+1.94*v]);
    const point=(t,r)=>{
      const X=x+u*2.61+Math.sin(t)*r,Z=z+v*2.61+Math.cos(t)*r;
      return [X,landHeight(X,Z)+.115,Z];
    };
    for(let i=0;i<18;i++){
      positions.push(...point(0,0),...point(i*Math.PI/9,3.2),...point((i+1)*Math.PI/9,3.2));
      strength.push(1,0,0);
    }
    return true;
  }
  for(const [k,path] of streets.entries()){
    if(k>=6)continue;
    const edges=lanes(sample(path),!k);
    let side=1;
    for(let i=8;i<edges.length-2;i++){
      const center=edges[i](0,0);
      if(junctions.some(([x,z])=>hypot(x-center[0],z-center[2])<10))continue;
      const base=edges[i](side*4.39,0);
      if(nearRoad(base[0],base[2],.28))continue;
      if(post(base,center,false)){i+=14;side*=-1;}
    }
  }
  for(let i=0;i<512;i+=9){
    if(Math.abs(i-tunnel)<14||Math.abs(i-bridge)<19)continue;
    post(roadPoint(i*da,5.63),roadPoint(i*da),true);
  }
  garland(park,bulbs,0xe7f4ff,5.3);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('strength',new T.Float32BufferAttribute(strength,1));
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{night},
    vertexShader:`attribute float strength; varying float falloff;
      void main(){falloff=strength;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform float night; varying float falloff;
      void main(){gl_FragColor=vec4(.84,.93,1.,.269*night*smoothstep(0.,1.,falloff));}`
  });
  const pools=new T.Mesh(geometry,material);
  pools.name='Street light pools';park.add(pools);
}

export function avenues(park,night){
  streetLights(park,night);
  const group=new T.Group();group.name='Park avenues';park.add(group);
  for(const [k,path] of streets.entries()){
    const points=sample(path),edges=lanes(points,!k);
    const last=edges.length-1;
    // Flare both kerbs into a tangent at each intersection. Independent
    // widths keep the short junctions from overlapping in the middle.
    const length=[0];
    for(let i=1;i<=last;i++)length.push(length[i-1]+hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
    const r=Math.min(8.6,(length[last]-9)*.46);
    const flare=(i)=>{
      if(k<6)return 0;
      const d=Math.min(length[i]-3.35,length[last]-length[i]-3.92);
      if(d>=r)return 0;
      return r-Math.sqrt(Math.max(0,r*r-(r-Math.max(0,d))**2));
    };
    const edge=(i,w,h)=>edges[i](w+Math.sign(w)*Math.max(0,(Math.abs(w)-2.44)/1.22)*flare(i),h);
    const f=new Figure(group);
    for(let i=1;i<edges.length;i++){
      const band=(c,l,r,h)=>{
        const a=edge(i-1,l,h),b=edge(i-1,r,h),u=edge(i,l,h),v=edge(i,r,h);
        f.tri(c,a,b,u);f.tri(c,u,b,v);
      };
      const [x,z]=points[i],d=Math.min(...junctions.map(([u,v])=>hypot(x-u,z-v)));
      const h=k<6?.059+k*.002:.071;
      for(let n=-3;n<3;n++)band(0x666e76,n*1.22,(n+1)*1.22,h);
      if(k>=6){
        const end=length[last]-length[i];
        if(length[i]>3.9&&end>4.7)for(const s of [-1,1]){
          const p=edges[i-1](s*(3.29+flare(i-1)),h+.026),q=edges[i](s*(3.29+flare(i)),h+.026);
          const a=edges[i-1](s*(3.16+flare(i-1)),h+.026),b=edges[i](s*(3.16+flare(i)),h+.026);
          f.tri(0xfff9e3,p,a,q);f.tri(0xfff9e3,q,a,b);
        }
        if(Math.min(length[i],end)>6&&Math.floor(length[i]/2)%2===0)band(0xfff9db,-.088,.088,h+.026);
        continue;
      }
      if(d<4.7)continue;
      if((i%6)<3)band(0xfff9db,-.088,.088,h+.033);
      const mouth=gates.some(([,a,b])=>hypot(x-a,z-b)<12);
      if(!mouth)for(const s of [-1,1])band(0xfff8da,s*3.19,s*3.29,h+.027);
      if(!mouth&&d>5.7&&d<7.5)for(let j=-4;j<=4;j++)band(0xfffdee,j*.65-.19,j*.65+.19,h+.036);
    }
    f.finish().children.at(-1).userData.pavement=true;
  }
  // Traffic follows long through routes. The express service uses both
  // the market street and the coast between the east and south exits.
  const lane=(path,side)=>lanes(sample(path),true).slice(0,-1).map(at=>new T.Vector3(...at(side,.094)));
  const express=[[92,108],[184,108],[204,61],...streets[6].filter((_,j)=>j%10===0)];
  for(let i=gates[0][0]+3;i<gates[1][0]-2;i+=2){
    const [x,,z]=roadPoint(i*da,.46);
    express.push([x,z]);
  }
  express.push(...streets[7].filter((_,j)=>j%10===0).reverse());
  const circuit=[[47,144],[47,108],[145,108],[145,144]];
  const museum=[[86,-137],[86,-115],[182,-115],[145,-137]];
  return [
    [lane(streets[0],1.65),14,8.3],
    [lane(streets[0],-1.65).reverse(),13,8.86],
    [lane(rounded(express,true),1.66),9,8.12],
    [lane(rounded(circuit,true),1.66),5,6.2],
    [lane(rounded(museum,true),1.66),5,7.1]
  ];
}
