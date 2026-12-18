// Centre lines in park metres, shared between the street atlas, scenery and driving.
// Height is relative to the lawn so this module can be used while constructing it.
import {CatmullRomCurve3,Vector3} from '../vendor/three.module.min.js';

const {abs,hypot,min,max,sin,cos,PI}=Math;
const ease=t=>t*t*(3-2*t);
export const roadPaint={asphalt:0x666e76,white:0xfff9e3};
export const circus={x:-49,z:42.5,r:9.4,deck:3.06,raise:2.46};
const ring=Array.from({length:81},(_,i)=>[circus.x+circus.r*cos(i*PI/40),circus.z+circus.r*sin(i*PI/40)]);
function bend(points){
  const c=new CatmullRomCurve3(points.map(([x,z])=>new Vector3(x,0,z)));
  return c.getSpacedPoints(Math.ceil(c.getLength()/1.18)).map(v=>[v.x,v.z]);
}
function straight(a,b,n){
  return Array.from({length:n+1},(_,i)=>a.map((v,k)=>v+(b[k]-v)*i/n));
}
// Straight trenches at both ends let the lawn, the underside and the water
// share the exact same rectangular cut. The glass gallery runs below the
// north side of the lake, deep enough to be discovered on a dive.
const west=[-33,30.5],east=[164,-63.8];
const runIn=straight(west,[7,-9.5],57),runOut=straight([109,-52.8],east,56);
const gallery=bend([runIn.at(-1),[23,-19],[42,-21],[64,-22],[82,-27],[93,-43],[100,-50.7],runOut[0]]);
function line(name,xz,width=3.65){
  let length=0;
  const p=xz.map(([x,z],i)=>{
    if(i)length+=hypot(x-xz[i-1][0],z-xz[i-1][1]);
    const closed=xz===ring;
    const a=xz[i-1]??(closed?xz.at(-2):xz[0]),b=xz[i+1]??(closed?xz[1]:xz.at(-1));
    const n=hypot(b[0]-a[0],b[1]-a[1]);
    return {x,z,s:length,dx:(b[0]-a[0])/n,dz:(b[1]-a[1])/n};
  });
  const road={name,p,length,width};
  for(const q of p){
    const d=q.end=min(q.s,length-q.s);
    q.y=0;
    if(name==='flyover')q.y=7.65*ease(min(1,max(0,d-6.8)/33));
    if(name==='tunnel'){
      // Clear the temple pediment first. Descend beside its far gable.
      const west=q.s<length-96;
      const depth=west?50:80,crest=depth+15;
      q.y=-.36*(d<10?d*d/20:d<crest-20?d-5:d<crest?depth-(crest-d)**2/40:depth);
      if(west)q.y-=10.8*ease(max(0,min(1,(q.s-79)/52)));
    }
  }
  return road;
}
export const inner=line('inner',bend([
  [-49,33.1],[-49,12],[-47,-17],[-48,-42],[-41,-59],[-20,-71],[-4,-72],
  [20,-80],[42,-84],[70,-81],[106,-80],[141,-84],[164,-79],[180,-67],
  [186,-43],[182,-25],[181,-3],[183,23],[183,46],[172,61],[151,64],
  [123,69],[94,73],[78,65],[56,59],[34,62],[18,62],[8,60.38],[3,60.59],
  [-15,69],[-32,74],[-46,67],[-49,51.9]
]));
export const roundabout=line('roundabout',ring,4);
export const flyover=line('flyover',bend([[-85.3,-35],[-73,-35],[-59,-40],[-48,-45],[-33,-52],[-19,-55],[-8.1,-59.5],[-4.65,-65],[-4,-72]]),3.89);
export const piers=flyover.p.filter((q,i)=>i%11===5&&q.y>1.1&&Math.abs(q.x+48)>6);
export const tube=line('tunnel',[...runIn.slice(0,-1),...gallery,...runOut.slice(1)],4.18);
// Circular glass and hull share the same chord at road level. The dry
// portal and its retaining walls retain the rectangular trench footprint.
const crown=6.68;
const axisHeight=(crown*crown-tube.width**2)/(2*crown);
export const casing={center:axisHeight,radius:crown-axisHeight,lip:.76};
export const surface=[inner,roundabout,
  line('west',bend([[-85.3,42.5],[-58.4,42.5]])),
  line('east',bend([[186,-43],[202,-40],[219.3,-40]])),
  line('market',bend([[44,60],[45,82],[45.6,104],[45.6,118.7],[45.6,158.3]])),
  line('inlet',bend([[-41.48,36.86],west]),tube.width),
  line('outlet',bend([east,[180,-67]]),tube.width)];
// Match the cross-section at each open seam, including angled approach lanes.
for(const [end,lip] of [[surface.at(-2).p.at(-1),tube.p[0]],[surface.at(-1).p[0],tube.p.at(-1)]]){
  end.dx=lip.dx;end.dz=lip.dz;
}
export const roads=[...surface,flyover,tube];
export const crossings=[[-85.3,-35],[-85.3,42.5],[219.3,-40],[45.6,118.7],[45.6,158.3],
  [-4,-72],[186,-43],[44,60],[180,-67]];
export const entries=[[-49,33.1],[-49,51.9],[-58.4,42.5],[-41.48,36.86]];
const bins=new Map(),decks=new Map(),cell=x=>Math.floor(x/14),key=(x,z)=>x*1024+z;
for(const road of roads){
  for(let i=1;i<road.p.length;i++){
    const a=road.p[i-1],b=road.p[i],dx=b.x-a.x,dz=b.z-a.z;
    const piece={a,b,road,dx,dz,inv:1/(dx*dx+dz*dz)};
    // Pad for road width, camera boom and broad scenery clearance.
    for(let u=cell(min(a.x,b.x)-17);u<=cell(max(a.x,b.x)+17);u++)
      for(let v=cell(min(a.z,b.z)-17);v<=cell(max(a.z,b.z)+17);v++){
        const k=key(u,v);
        if(!bins.has(k))bins.set(k,[]);
        bins.get(k).push(piece);
        if(road===tube||road===flyover){
          if(!decks.has(k))decks.set(k,[]);
          decks.get(k).push(piece);
        }
      }
  }
}
const none=[];
export function projectRoad(x,z,route,radius=7){
  let best=radius**2,segment,t;
  const index=route===tube||route===flyover?decks:bins;
  for(const seg of index.get(key(cell(x),cell(z)))||none){
    if(route&&seg.road!==route)continue;
    const u=x-seg.a.x,v=z-seg.a.z;
    if(Math.abs(u)>radius+2||Math.abs(v)>radius+2)continue;
    const f=max(0,min(1,(u*seg.dx+v*seg.dz)*seg.inv));
    const d=(u-f*seg.dx)**2+(v-f*seg.dz)**2;
    if(d<best){segment=seg;best=d;t=f;}
  }
  if(!segment)return null;
  const {a,b,road,dx,dz}=segment,s=a.s+t*(b.s-a.s),end=min(s,road.length-s);
  const u=a.x+dx*t-x,v=a.z+dz*t-z;
  const d=Math.sqrt(best);
  return {road,s,end,d,y:a.y+(b.y-a.y)*t,nx:u/(d||1),nz:v/(d||1)};
}
export function nearCity(x,z,pad=0){
  if(hypot(x-circus.x,z-circus.z)<13.6+pad)return true;
  const range=4.55+pad;
  for(const {a,road,dx,dz,inv} of bins.get(key(cell(x),cell(z)))||none){
    if(road===tube&&a.end>30+pad)continue;
    const u=x-a.x,v=z-a.z;
    if(Math.abs(u)>range+2||Math.abs(v)>range+2)continue;
    const t=max(0,min(1,(u*dx+v*dz)*inv));
    if((u-dx*t)**2+(v-dz*t)**2<range*range)return true;
  }
  return false;
}
// Only enter at road level. The same x,z can also belong to the lower road,
// a grassy roof or the water outside the tube.
export function levelAt(x,z,height){
  if(!decks.has(key(cell(x),cell(z))))return null;
  for(const route of [tube,flyover]){
    const q=projectRoad(x,z,route,route.width+.12);
    if(q&&Math.abs(height-q.y)<1.16&&(route===tube||q.end>4.4))return q;
  }
  return null;
}
// The exposed trench is open to the sky. Beyond the portal only a point
// between the asphalt and the curved glass belongs to the passage. In
// particular the lawn, bridge and lake above it remain independent levels.
export function boreRoof(q){
  if(q.end>=55)return q.y+casing.center+Math.sqrt(max(0,casing.radius**2-q.d**2));
  return q.y+2.55+4.13*Math.sqrt(max(0,1-(q.d/tube.width)**2));
}
export function inBore(x,z,height){
  const q=projectRoad(x,z,tube,tube.width);
  if(!q||q.end<.0001||height<q.y-.48)return null;
  return height<(q.end<25.5?6:boreRoof(q))?q:null;
}
const portalEnds=[tube.p[0],tube.p.at(-1)].map(({x,z,dx,dz},i)=>{
  const sign=i?-1:1;
  return {x,z,dx:dx*sign,dz:dz*sign};
});
export function inPortalCut(px,pz,lo,hi){
  return portalEnds.some(({x,z,dx,dz})=>{
    const u=px-x,v=pz-z,along=u*dx+v*dz;
    return along>lo&&along<hi&&abs(u*-dz+v*dx)<4.25;
  });
}
export function portalCut(v,lo,hi){
  const f=x=>x.toFixed(6);
  return portalEnds.map(({x,z,dx,dz})=>{
    return `{
      vec2 delta=${v}-vec2(${f(x)},${f(z)});
      vec2 axis=vec2(${f(dx)},${f(dz)});
      float along=dot(delta,axis);
      if(along>${f(lo)}&&along<${f(hi)}&&abs(dot(delta,vec2(axis.y,-axis.x)))<4.25) discard;
    }`;
  }).join('\n');
}

// Treat decks as solids from outside, leaving the grade-separated road beneath
// the bridge open. A snorkeller can swim around the gallery but not through it.
export function streetObstacle(x,h,z,r,out){
  const ax=x-circus.x,az=z-circus.z;
  // Keep the street footprint. Above the original island clear only
  // the new canopy and flag so the bird can still pass close by.
  const roof=h-r-circus.raise;
  const radius=h<6.9+r?5.23:roof<5.6?3.28:1.5;
  if(roof<7.5&&h>-r&&ax*ax+az*az<(radius+r)**2){
    out?.set(ax,0,az).normalize();return true;
  }
  if(h>9+r||!decks.has(key(cell(x),cell(z))))return false;
  if(h> -r&&h<7.1+r)for(const post of piers){
    const dx=x-post.x,dz=z-post.z;
    if(h<post.y-.58+r&&dx*dx+dz*dz<(.62+r)**2){
      out?.set(dx,0,dz).normalize();return true;
    }
  }
  for(const route of [flyover,tube]){
    if(route===flyover?h< -1-r:h>1.63+r)continue;
    const q=projectRoad(x,z,route,route.width+r+.72);
    if(!q||q.end<(route===tube?.001:6.8))continue;
    if(route===tube&&q.end>=54){
      const dy=h-q.y-casing.center-.086;
      if(q.d**2+dy**2>(casing.radius+.17+r)**2)continue;
      out?.set(-q.nx*q.d,dy,-q.nz*q.d).normalize();
      return true;
    }
    if(q.d>route.width+r+.38)continue;
    const ramp=route===tube&&q.end<26;
    const bottom=q.y-.57;
    const top=route===flyover?q.y+1.02:ramp?1.31:q.y+2.65+4.13*Math.sqrt(max(0,1-(q.d/4.28)**2));
    if(h+r<bottom||h-r>top)continue;
    if(out){
      if(h<bottom)out.set(0,-1,0);
      else if(h>top)out.set(0,1,0);
      else if(q.end<r+.36){
        const sign=q.s<route.length/2?-1:1;
        const p=sign<0?route.p[0]:route.p.at(-1);
        out.set(p.dx*sign,0,p.dz*sign);
      }else out.set(-q.nx,0,-q.nz);
    }
    return true;
  }
  return false;
}
export function railHit(level,x,z,r,out){
  const q=projectRoad(x,z,level.road,level.road.width+3);
  if(!q||q.end<(level.road===tube?.12:6.8)||q.d+r<level.road.width-.09)return false;
  out.set(q.nx,0,q.nz);return true;
}
export function streetView(place,pedestrian=false){
  if(place==='market')return {x:43.98,y:0,z:134.7,yaw:0,pitch:0};
  if(place==='socks')return {x:-86.92,y:0,z:59.5,yaw:0,pitch:0};
  if(place==='tunnel'||place==='returntube'){
    const sign=place==='tunnel'?1:-1,q=sign>0?tube.p[0]:tube.p.at(-1);
    return {x:q.x-sign*q.dx*7.2,z:q.z-sign*q.dz*7.2,y:0,yaw:Math.atan2(sign*q.dx,-sign*q.dz),pitch:0};
  }
  const [r,d,dir=1]={
    roundabout:[inner,18,-1],underpass:[inner,12],flyover:[flyover,10],inner:[inner,267],
    aquarium:[tube,99]
  }[place];
  const i=r.p.findIndex(q=>q.s>=d),q=r.p[i];
  const a=r.p[i-1],b=r.p[i+1];
  const side=place==='roundabout'?-1.62:place==='aquarium'&&!pedestrian?1.85:0;
  return {...q,x:q.x+side*q.dz,z:q.z-side*q.dx,yaw:Math.atan2(dir*q.dx,-dir*q.dz),pitch:Math.atan2(dir*(b.y-a.y),b.s-a.s)};
}
