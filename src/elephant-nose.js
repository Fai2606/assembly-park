import * as T from '../vendor/three.module.min.js';

const {sin,cos,PI}=Math;
const {smoothstep:ease,damp}=T.MathUtils;
const count=16,rings=14,root=.121,length=.749;
const circle=Array.from({length:count},(_,i)=>[cos(i*2*PI/count),sin(i*2*PI/count)]);

// Use one rounded lighting profile for the adjoining chest and cheek.
// Restrict it to the hide built so far, before inserting eyes, tusks or legs.
export function throatNormals(part,cheek=false){
  const last=part.xyz.length/3,prior=part.shapeNormals;
  part.shapeNormals=attributes=>{
    const {position,normal}=attributes,n=new T.Vector3(),throat=new T.Vector3();
    for(let i=0;i<last;i++){
      const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
      const w=cheek?(1-ease(y,1.26,1.42))*(1-ease(z,1.21,1.37)):ease(y,.75,.965)*ease(z,.74,.97);
      if(!w)continue;
      throat.set(x*1.62,(y-1.24)*1.6,z-.49).normalize();
      n.fromBufferAttribute(normal,i).lerp(throat,w).normalize();
      normal.setXYZ(i,n.x,n.y,n.z);
    }
    prior?.(attributes);
  };
}

// Loft the original crown down to a horizontal section between the tusks.
// At the lower edge both surfaces meet along the same circle, with the
// same normal. The back of the bridge rounds into the underside of the jaw.
export function brow(head,grey,dome){
  const rows=dome.slice(0,4).map(([z,lo,hi,w])=>[w*.5,(lo+hi)*.5,(hi-lo)*.5,z,z,z]);
  rows.push(
    [.358,1.455,.353,1.359,1.357,1.259,.075],
    [.264,1.377,.264,1.463,1.487,1.287,.092],
    [.204,1.287,.206,1.482,1.575,1.312,.07],
    [.161,1.174,.144,1.487,1.618,1.33,.038],
    [.133,1.037,.068,1.487,1.615,1.35,.006],
    [root,.915,0,1.487,1.487+root,1.487-root]
  );
  head.surface(grey,count,rows,([r,y,ry,z,top,bottom,chin=0],u,v)=>
    [u*r,y-v*ry-(v>0?chin*v*v:0),z+(v<0?z-top:bottom-z)*v],[0]);
  const first=(rows.length-1)*count;
  head.shapeNormals=({normal})=>{
    for(let j=0;j<count;j++){
      const [x,z]=circle[j];
      normal.setXYZ(first+j,x*inv,-taper*inv,-z*inv);
    }
  };
}

const taper=.11/length,inv=1/Math.sqrt(1+taper*taper);
const sections=Array.from({length:rings+1},(_,i)=>{
  const s=i/rings;
  return {s,r:root-.055*(2-s)*s,tilt:taper*(1-s),ramp:ease(s,0,.62),curl:ease(s,.65,1)};
});

// Integrate unit tangents, never interpolate the length of the trunk.
// The tip loosely folds back as it trails the step. Keep it moving through
// a stop while the elephant's foot cycle settles and re-phases.
function sweep(parent,nose,tip){
  parent.position.set(0,.915,1.487);
  const geo=nose.geometry,p=geo.attributes.position;
  const n=new T.BufferAttribute(new Float32Array(p.count*3),3);
  geo.setAttribute('normal',n);n.setUsage(T.DynamicDrawUsage);
  geo.boundingSphere=new T.Sphere(new T.Vector3(0,-.38,0),.75);
  nose.frustumCulled=true;
  const tipDir=new T.Vector3(),forward=new T.Vector3(0,0,1);
  let fore=0,side=0;
  return (time,dt,beat,move,turn,attention,climb)=>{
    fore=damp(fore,move*sin(beat-.63),12,dt);
    side=damp(side,move*cos(beat-.7),8,dt);
    const drift=.043*sin(1.38*time);
    const fold=.62+.19*sin(2.02*time+.6)+.31*side+.18*climb;
    let x=0,y=0,z=0,k=0;
    for(const {s,r,tilt,ramp,curl} of sections){
      const pitch=ramp*(.052+drift+.29*fore+.18*s*side+.082*attention+.41*climb)-curl*fold;
      const yaw=ramp*(turn*.68+.07*side+.043*sin(1.72*time-1.3*s));
      const a=sin(pitch),b=cos(pitch),u=sin(yaw),v=cos(yaw);
      const tx=u,ty=-b*v,tz=a*v;
      if(k){x+=tx*length/rings;y+=ty*length/rings;z+=tz*length/rings;}
      const norm=1/Math.sqrt(1+tilt*tilt);
      for(let j=0;j<count;j++){
        const c=circle[j][0],h=circle[j][1];
        const dx=c*v,dy=c*u*b+h*a,dz=-c*u*a+h*b;
        p.setXYZ(k,x+r*dx,y+r*dy,z+r*dz);
        n.setXYZ(k++,(dx+tilt*tx)*norm,(dy+tilt*ty)*norm,(dz+tilt*tz)*norm);
      }
      if(s===1)tipDir.set(tx,ty,tz);
    }
    p.needsUpdate=n.needsUpdate=true;
    tip.position.set(x,y,z);tip.quaternion.setFromUnitVectors(forward,tipDir);
  };
}
export const walkingNose={count,rings,sweep};
