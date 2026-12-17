// Uniforms for the flying dairy only. Vector ink uses a continuous
// cylindrical coordinate so the waist motifs wrap around the back.
import * as T from '../vendor/three.module.min.js';
import {crewMember} from './crew.js?v=54';

const fabric=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
fabric.customProgramCacheKey=()=>'flight-tailoring';
fabric.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec4 seam; varying vec4 stitch; varying float fore;\n'+shader.vertexShader.replace(
    '#include <begin_vertex>','#include <begin_vertex>\n stitch=seam; fore=position.z;');
  shader.fragmentShader=`
    varying vec4 stitch; varying float fore;
    float edgeInk(float d,float aa){return 1.-smoothstep(-aa,aa,d);}
    float tab(vec2 p,vec2 h,float aa){return edgeInk(max(abs(p.x)-h.x,abs(p.y)-h.y),aa);}
  `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 q=vec2(atan(stitch.x,fore*1.56+.000001)/3.14159265,stitch.y);
    float aa=clamp(.53*max(fwidth(q.x),fwidth(q.y)),.001,.093);
    if(stitch.w>.5){
      float role=stitch.z;
      vec3 night=vec3(.007,.027,.061),paper=vec3(1.,.895,.689),scarlet=vec3(.73,.055,.024);
      vec3 trim=role<.5?night:paper;
      vec3 coat=diffuseColor.rgb;
      // Curved shoulder seam, piping, brass studs and rank insignia.
      float yoke=q.y-.226+.065*sin(4.1*q.x);
      coat=mix(coat,role<.5||abs(role-2.)<.1?night:paper,edgeInk(yoke,aa));
      coat=mix(coat,role<.5?scarlet:vec3(.83,.43,.066),edgeInk(abs(yoke)-.012,aa));
      if(abs(q.x)<.48){
        coat=mix(coat,trim,edgeInk(abs(q.x+.048)-.006,aa)*smoothstep(.19,.29,q.y));
        vec2 pin=vec2(q.x+.019,mod(q.y-.27,.117)-.0585);
        coat=mix(coat,trim,edgeInk(length(pin)-.011,aa)*tab(q-vec2(0.,.48),vec2(.08,.215),aa));
        vec2 badge=q-vec2(.126,.403);
        coat=mix(coat,night,tab(badge,vec2(.081,.055),aa));
        for(int k=0;k<3;k++)coat=mix(coat,k==1?scarlet:k==0?paper:vec3(1.,.57,.077),
          tab(badge-vec2(float(k-1)*.047,-.011),vec2(.019,.025),aa));
        coat=mix(coat,paper,tab(badge-vec2(0.,.029),vec2(.047,.006),aa));
        coat=mix(coat,trim,tab(vec2(abs(q.x)-.151,q.y-.868),vec2(.072,.009),aa));
      }
      float f=q.y-.698;
      float xx=fract(q.x*10.)-.5;
      float shape=abs(xx)*.14+abs(f)-.065;
      if(abs(role-2.)<.1)shape=length(vec2(xx*.14,f))-.043;
      if(abs(role-1.)<.1)shape=abs(xx)*.13-.028;
      vec3 band=abs(role-2.)<.1?paper:night;
      vec3 diamond=role<.5?paper:role>2.5?vec3(.24,.74,.55):role<1.5?vec3(1.,.56,.092):night;
      band=mix(band,diamond,mix(edgeInk(shape,aa),.39,smoothstep(.019,.06,aa)));
      coat=mix(coat,band,edgeInk(abs(f)-.068,aa));
      diffuseColor.rgb=coat;
    }`);
};
function dress(f,role,w,lo,hi){
  const mesh=f.finish().children.at(-1);
  const g=mesh.geometry,p=g.attributes.position,c=g.attributes.color;
  const pos=new T.BufferAttribute(new Float32Array(4*p.count),4);
  for(let j=0;j<p.count;j++){
    if(c.getX(j)!==1||c.getY(j)!==1||c.getZ(j)!==1)continue;
    pos.setXYZW(j,p.getX(j),(hi-p.getY(j))/(hi-lo),role,1);
    c.setXYZ(j,...pigment[role]);
  }
  g.setAttribute('seam',pos);mesh.material=fabric;
}
const pigment=[0xf1eee1,0x20416a,0xc53738,0x176966].map(c=>new T.Color(c).toArray());

// Sweep the cloth from shoulder to cuff in one skin. Round the elbow on
// the bisector of the two bones, without two solid caps fighting each other.
function makeSleeve(a,joint,side,colour){
  const first=a.xyz.length/3,segments=9;
  const rows=[[.526,0],[.489,.088],[.402,.116],[.283,.104],
    [0,.095],[0,.095],[0,.093],[0,.09],[0,.088],[.30,.08],[.39,.069]];
  a.surface(colour,segments,rows,([d,r],u,v)=>[r*u,d,r*v],[]);
  const inv=new T.Quaternion(),swing=new T.Quaternion(),spin=new T.Quaternion();
  const down=new T.Vector3(0,-1,0),stem=new T.Vector3(.212*side,-1,.146).normalize();
  const upArm=new T.Vector3(),to=new T.Vector3(),mid=new T.Vector3(),ctr=new T.Vector3();
  const axis=new T.Vector3(),v=new T.Vector3();
  const circle=Array.from({length:segments},(_,j)=>[Math.cos(j*2*Math.PI/segments),Math.sin(j*2*Math.PI/segments)]);
  let geometry;
  return ()=>{
    const mesh=joint.children[0];
    if(!geometry){
      geometry=mesh.geometry;
      geometry.attributes.position.setUsage(T.DynamicDrawUsage);
      geometry.attributes.normal.setUsage(T.DynamicDrawUsage);
      geometry.boundingSphere=new T.Sphere(new T.Vector3(),.86);
      mesh.name='Seamless sleeve';
    }
    const {position,normal}=geometry.attributes;
    inv.copy(joint.quaternion).invert();
    upArm.copy(stem).applyQuaternion(inv);
    swing.setFromUnitVectors(down,upArm);
    const theta=down.angleTo(upArm);
    const radius=.142,dist=radius*Math.tan(theta*.5);
    mid.copy(upArm).add(down).normalize();
    axis.copy(down).sub(upArm).normalize();
    to.copy(axis).multiplyScalar(radius/Math.cos(theta*.5));
    let k=first;
    for(let j=0;j<rows.length;j++){
      const [d,r]=rows[j],t=T.MathUtils.clamp((j-4)/4,0,1);
      spin.identity().slerp(swing,1-t);
      if(j<4)ctr.copy(upArm).multiplyScalar(-Math.max(d,dist+.012));
      else if(j>8)ctr.copy(down).multiplyScalar(Math.max(d,dist+(j===9?.022:.09)));
      else ctr.copy(to).addScaledVector(axis,-radius*Math.cos((t-.5)*theta))
        .addScaledVector(mid,radius*Math.sin((t-.5)*theta));
      for(const [u,w] of circle){
        v.set(u,0,-w).applyQuaternion(spin);
        normal.setXYZ(k,v.x,v.y,v.z);
        v.multiplyScalar(r).add(ctr);
        position.setXYZ(k++,v.x,v.y,v.z);
      }
    }
    position.needsUpdate=normal.needsUpdate=true;
  };
}
export function flightCrew(list){
  const tailor={dress,sleeve(...args){list.push(makeSleeve(...args));}};
  return (group,role,rig)=>crewMember(group,role,rig,tailor);
}
