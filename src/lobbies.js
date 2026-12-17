import * as T from '../vendor/three.module.min.js';
import {Figure} from './menagerie.js?v=54';
import {garland} from './nightlights.js?v=54';
import {reflectiveGlass} from './directory.js?v=54';
import {lawn} from './land.js?v=43.6';

const {sin,cos,PI,abs}=Math;
const navy=0x284662,steel=0x638298,porcelain=0xe1e7e7,brass=0xd6ac6b;
const sides=[-1,1];
export const lobbyHeight=6.9,threshold=.042;
export const lobbyLeaf=1.62,lobbyLintel=4.08,officeRise=4.52;
const leaf=lobbyLeaf,lintel=lobbyLintel;

// All four elevations are in park metres, even on the shallow cinema lane,
// the scaled pavilions and the smaller of the two pipe organ buildings.
export function streetLevel(g,k,stone=0xc7d0d7,edge=0x849bab){
  const a=g.userData.address;
  a.streetLevel=true;
  const w=a.w,d=a.d,frame=new T.Group();
  frame.name='Ground floor '+a.id;
  frame.scale.set(1/g.scale.x,1/g.scale.y,1/g.scale.z);
  g.add(frame);
  const f=new Figure(frame),tiles=new Figure(frame),lamps=new Figure(frame),lights=[];
  const panes=[],accent=[0x2d5e72,0x445e78,0x325d87,0x344f6a,0x326272][k%5];
  // A flush terrazzo threshold, fine border and a coffered ceiling.
  tiles.box(0xbec8cb,0,.002,0,w,.08,d);
  for(const s of sides){
    tiles.box(steel,0,.046,s*(d/2-.54),w-1,.009,.095);
    tiles.box(steel,s*(w/2-.54),.046,0,.095,.009,d-1.175);
  }
  f.box(stone,0,6.63,0,w+.12,.54,d+.12);
  f.box(edge,0,6.65,0,w+.43,.24,d+.43);
  f.box(porcelain,0,6.41,0,w+.25,.12,d+.25);
  for(const s of sides){
    f.box(porcelain,0,6.24,s*(d/2-.51),w-.33,.28,.71);
    f.box(porcelain,s*(w/2-.51),6.24,0,.71,.28,d-1.74);
  }
  const nx=Math.max(1,Math.round(w/6.4)),nz=Math.max(1,Math.round(d/7.5));
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const x=w*((i+.5)/nx-.5),z=d*((j+.5)/nz-.5);
    f.rod(navy,[x,6.18,z],[x,6.38,z],.76,.83,16);
    f.rod(brass,[x,6.12,z],[x,6.19,z],.73,.76,16);
    lamps.rod(0xfff3d8,[x,6.05,z],[x,6.13,z],.6,.68,16);
    lights.push([x,6.01,z]);
  }
  for(let i=0;i<4;i++){
    const across=i%2,sign=i<2?1:-1;
    const half=(across?d:w)/2,at=(across?w:d)/2;
    const point=(x,y,z)=>across?[sign*(at+z),y,-sign*x]:[sign*x,y,sign*(at+z)];
    const box=(c,x,y,z,b,h,t)=>f.box(c,...point(x,y,z),across?t:b,h,across?b:t);
    const pane=(l,r,lo,hi)=>{
      const p=(x,y)=>point(x,y,-.092);
      panes.push(...p(l,lo),...p(r,lo),...p(r,hi),...p(l,lo),...p(r,hi),...p(l,hi));
    };
    const span=half-1.88,bays=Math.max(1,Math.round(span/2.62));
    // Full-height pilasters and a transom. There is no opaque box behind
    // the glazing or on the line of the sliding leaves.
    box(stone,0,6.04,-.055,half*2,.64,.27);
    box(accent,0,5.73,-.04,half*2,.17,.36);
    box(porcelain,0,5.58,.01,half*2,.119,.36);
    box(accent,0,4.14,-.03,half*2,.18,.31);
    box(brass,0,4.24,.113,half*2-.04,.06,.04);
    pane(-leaf,leaf,4.21,5.6);
    box(steel,0,4.88,-.09,.086,1.34,.113);
    for(const s of sides){
      const centre=s*(1.82+span/2);
      box(edge,centre,.368,-.065,span+.25,.736,.26);
      box(porcelain,centre,.742,-.045,span+.21,.108,.34);
      pane(s*1.79,s*(half-.11),.77,5.59);
      for(let j=1;j<bays;j++)box(steel,s*(1.82+j*span/bays),3.15,-.067,.13,4.89,.145);
      box(stone,s*1.764,2.83,-.08,.29,5.66,.36);
      box(accent,s*1.714,2.081,.089,.171,4.162,.113);
      box(brass,s*1.658,2.09,.15,.036,4.118,.035);
      box(navy,s*1.733,.259,.056,.32,.518,.236);
      box(edge,s*(half-.134),2.9,-.099,.297,5.8,.363);
    }
    // A sill connects the retracted doors to the pavement.
    tiles.box(steel,...point(0,.024,.221),across?.447:leaf*2,.039,across?leaf*2:.447);
    box(accent,0,4.374,.354,3.97,.175,1.036);
    box(brass,0,4.31,.89,3.98,.066,.044);
    for(const j of [-1,0,1]){
      lamps.box(0xffefcf,...point(j*1.28,4.274,.542),.19,.036,.19);
      lights.push(point(j*1.28,4.24,.542));
    }
  }
  tiles.finish().children.at(-1).userData.pavement=true;
  f.finish();
  const lit=lamps.finish().children.at(-1);
  lit.material=new T.MeshBasicMaterial({vertexColors:true});
  garland(frame,lights,0xffe5bf,1.21);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(panes,3));
  const glass=new T.Mesh(geo,reflectiveGlass());
  glass.userData.streetGlass=glass.userData.solidGlass=true;
  frame.add(glass);
}

export function entrances(addresses){
  const doors=[];
  for(const a of addresses)if(a.streetLevel)for(let side=0;side<4;side++){
    const angle=a.angle+side*PI/2,u=sin(angle),v=cos(angle);
    const depth=side%2?a.w:a.d;
    doors.push({x:a.x+u*depth/2,z:a.z+v*depth/2,y:lawn,angle,u,v,
      lobby:a.id,span:(side%2?a.d:a.w)/2,depth,open:0});
  }
  return doors;
}

// Every door uses the same hardware. Two instanced draws serve the entire
// park, and the instance matrices only change while a door is sliding.
export function slidingDoors(park,doors){
  const leafGroup=new T.Group(),f=new Figure(leafGroup);
  for(const s of sides){
    f.box(navy,s*(leaf/2-.043),lintel/2,0,.086,lintel,.083);
    f.box(navy,0,s<0?.163:lintel-.087,0,leaf-.16,s<0?.254:.172,.083);
    f.rod(brass,[-.571,1.22,s*.098],[-.571,2.19,s*.098],.039,.039,8);
    for(const y of [1.32,2.09])f.box(brass,-.571,y,.061*s,.078,.077,.107);
  }
  f.box(steel,0,1.048,0,leaf-.15,.074,.076);
  const metal=f.finish().children[0];
  const casings=new T.InstancedMesh(metal.geometry,metal.material,doors.length*2);
  const glass=reflectiveGlass();glass.opacity=.29;
  const pane=new T.PlaneGeometry(leaf-.09,lintel-.27).translate(0,lintel/2+.052,0);
  const leaves=new T.InstancedMesh(pane,glass,doors.length*2);
  casings.name='Lobby doors';leaves.name='Lobby door glass';
  park.add(casings,leaves);
  const matrix=new T.Matrix4();
  function place(d,i){
    for(const s of sides){
      const x=s*leaf*(.5+d.open),z=.227;
      matrix.makeRotationY(d.angle+(s<0?PI:0));
      matrix.setPosition(d.x+x*d.v+z*d.u,lawn+threshold,d.z-x*d.u+z*d.v);
      const index=i*2+(s>0?1:0);
      casings.setMatrixAt(index,matrix);leaves.setMatrixAt(index,matrix);
    }
  }
  doors.forEach(place);
  for(const mesh of [casings,leaves]){
    mesh.userData.airborne=true; // Exclude moving leaves from baked midday shadows.
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.computeBoundingSphere();mesh.boundingSphere.radius+=leaf;
  }
  return (guest,dt)=>{
    let dirty=false;
    for(let i=0;i<doors.length;i++){
      const d=doors[i];
      const x=guest?guest.x-d.x:Infinity,z=guest?guest.z-d.z:Infinity;
      const near=guest&&abs(guest.y-lawn)<3.6&&abs(x*d.v-z*d.u)<2.48&&abs(x*d.u+z*d.v)<3.48;
      const target=near?1:0;
      if(d.open===target)continue;
      const next=T.MathUtils.damp(d.open,target,12.6,dt);
      d.open=abs(next-target)<.004?target:next;
      place(d,i);dirty=true;
    }
    if(dirty)casings.instanceMatrix.needsUpdate=leaves.instanceMatrix.needsUpdate=true;
  };
}
