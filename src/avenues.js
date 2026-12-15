import * as T from '../vendor/three.module.min.js';
import { Figure } from './menagerie.js?v=54';
import { garland } from './nightlights.js?v=54';
import { da,tunnel,bridge,landHeight,roadPoint,streetPlan } from './land.js?v=43.6';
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
  const shopFronts=park.children.filter(g=>g.userData.shop||g.userData.address?.driveIn);
  const bulbs=[],bases=[],positions=[],strength=[];
  const glow=new T.MeshLambertMaterial({color:0xf1f6f9,emissive:0xe8f2ff,emissiveIntensity:0});
  const steel=0xc8ced0,band=0xa4afb4;
  function post(base,target,highway){
    const [x,y,z]=base;
    if(bases.some(p=>hypot(p[0]-x,p[2]-z)<11))return false;
    // Leave the full storefront approach clear, including the diagonal
    // walk from the far corner of the pavement to the entrance.
    if(shopFronts.some(g=>hypot(g.position.x-x,g.position.z-z)<(g.userData.address?.driveIn?12.8:g.userData.parlour?10.3:7.35)))return false;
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
      if(junctions.some(([x,z])=>hypot(x-center[0],z-center[2])<13))continue;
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

// Find the two ends of each kerb return on the sampled road edges. Trim
// only the markings on the side with an entrance. The opposite verge
// stays continuous, including on bends and at four-way crossings.
function streetSurfaces(group){
  const roads=streets.map((path,k)=>{
    const points=sample(path),edges=lanes(points,!k),length=[0];
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1];
      length.push(length[i-1]+hypot(x-points[i][0],z-points[i][1]));
    }
    return {edges,points,length,skip:{1:new Set(),'-1':new Set()}};
  });
  const joints=new Figure(group),asphalt=0x666e76,white=0xfff9e3;
  const nearest=(points,x,z)=>{
    let best=Infinity,index=0;
    for(let i=0;i<points.length;i++){
      const d=(points[i][0]-x)**2+(points[i][1]-z)**2;
      if(d<best){index=i;best=d;}
    }
    return index;
  };
  const line=(f,a,b,c,d)=>{
    f.tri(white,a,b,c);f.tri(white,c,b,d);
  };
  function mouth(k,end,main){
    const {points,edges,length,skip}=roads[k],last=edges.length-1;
    const [x,z]=points[end?last:0],coast=main==null;
    const skew=end&&(k===1||k===2||k===4);
    const reach=Math.min(coast?11.6:skew?(k===2?17:12):9.5,length[last]*.46);
    const start=length.findIndex(v=>v>=(end?length[last]-reach:reach));
    const [sx,sz]=points[start],ux=sx-x,uz=sz-z;
    const target=roads[main],count=coast?512:target.points.length-1;
    const wrap=i=>(i+count)%count;
    const centre=coast?gates[k-6][0]:nearest(target.points,x,z);
    const mainEdge=(i,w,h)=>coast?roadPoint(i*da,-w,h):target.edges[wrap(i)](w,h);
    const [px,,pz]=mainEdge(centre,0,0),[nx,,nz]=mainEdge(centre,1,0);
    const bank=coast?1:Math.sign((nx-px)*ux+(nz-pz)*uz)||1;
    const [tx,,tz]=mainEdge(centre+1,0,0);
    const cuts=[];
    for(const side of [-1,1]){
      for(let i=end?start+1:1;i<=(end?last:start);i++)skip[side].add(i);
      const [ex,,ez]=edges[start](side,0);
      const dir=Math.sign((ex-sx)*(tx-px)+(ez-sz)*(tz-pz))||1;
      let at=centre;
      if(coast)at+=dir*5;
      else while(Math.abs(at-centre)<count/2){
        const [a,,b]=mainEdge(at,0,0);
        if(hypot(a-x,b-z)>(skew?reach:9.2))break;
        at+=dir;
      }
      cuts.push(at);
      // Cubic tangents follow the branch and receiving pavement. Use the
      // exact same curve for the white stripe and its asphalt shoulder.
      function curve(w,h){
        const a=edges[start](side*w,h),b=edges[start+(end?1:-1)](side*w,h);
        const d=mainEdge(at,bank*(coast?4.52+(w-3.24)*1.62:w),h);
        const c=mainEdge(at-dir,bank*(coast?4.52+(w-3.24)*1.62:w),h);
        const tangent=(p,q)=>{
          const scale=.394*hypot(a[0]-d[0],a[2]-d[2])/hypot(q[0]-p[0],q[2]-p[2]);
          for(const i of [0,2])q[i]=p[i]+(q[i]-p[i])*scale;
        };
        tangent(a,b);tangent(d,c);
        return j=>{
          const t=j/20,s=1-t;
          const bez=i=>s*s*s*a[i]+3*s*t*(s*b[i]+t*c[i])+t*t*t*d[i];
          const u=bez(0),v=bez(2);
          return [u,landHeight(u,v)+h,v];
        };
      }
      const edge=curve(3.66,.078),l=curve(3.18,.101),r=curve(3.30,.101);
      const hub=[x,landHeight(x,z)+.078,z];
      // Complete both shoulders to the centrelines, even on skew junctions.
      joints.tri(asphalt,hub,edges[start](0,.078),edge(0));
      for(let j=1;j<=20;j++){
        joints.tri(asphalt,hub,edge(j-1),edge(j));
        line(joints,l(j-1),r(j-1),l(j),r(j));
      }
      joints.tri(asphalt,hub,edge(20),mainEdge(at,0,.078));
    }
    if(!coast)for(let i=Math.min(...cuts);i<Math.max(...cuts);i++)target.skip[bank].add(wrap(i)+1);
  }
  for(let k=1;k<roads.length;k++){
    mouth(k,false,k===3||k===4?1:k===5?2:0);
    mouth(k,true,k<6?0:null);
  }
  joints.finish().children.at(-1).userData.pavement=true;
  for(const [k,{points,edges,length,skip}] of roads.entries()){
    const f=new Figure(group),h=.055+k*.0014;
    for(let i=1;i<edges.length;i++){
      const band=(c,l,r,y)=>{
        const a=edges[i-1](l,y),b=edges[i-1](r,y),u=edges[i](l,y),v=edges[i](r,y);
        f.tri(c,a,b,u);f.tri(c,u,b,v);
      };
      for(let n=-3;n<3;n++)band(asphalt,n*1.22,(n+1)*1.22,h);
      for(const s of [-1,1])if(!skip[s].has(i))band(white,s*3.18,s*3.30,.101);
      const [x,z]=points[i],d=Math.min(...junctions.map(([u,v])=>hypot(x-u,z-v)));
      if(d<5.4||(k>=6&&length.at(-1)-length[i]<6))continue;
      if(k<6&&d>10.2&&d<12.2&&![1,-1].some(s=>skip[s].has(i))&&!gates.some(([,a,b])=>hypot(x-a,z-b)<14)){
        for(let j=-4;j<=4;j++)band(white,j*.65-.19,j*.65+.19,.102);
      }else if(d>8&&length[i]%5.1<2.64)band(white,-.088,.088,.10);
    }
    f.finish().children.at(-1).userData.pavement=true;
  }
}

export function avenues(park,night){
  streetLights(park,night);
  const group=new T.Group();group.name='Park avenues';park.add(group);
  streetSurfaces(group);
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
    [lane(streets[0],1.65),12,8.3],
    [lane(streets[0],-1.65).reverse(),12,8.86],
    [lane(rounded(express,true),1.66),8,8.12],
    [lane(rounded(circuit,true),1.66),5,6.2],
    [lane(rounded(museum,true),1.66),5,7.1]
  ];
}
