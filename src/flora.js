import * as T from '../vendor/three.module.min.js';
import {mobile} from './mobile.js?v=43.6';
import {parterres,stairStart,terrace} from './decks.js?v=43.6';

const {sin,cos,PI}=Math,tau=2*PI;
export const species=['Papaver','Leucanthemum','Ranunculus','Digitalis','Tulipa','Cosmos'];
// A botanical specimen has a rosette, a leaning stem and one or more
// corollas. The closed and open positions share the same petal topology.
const palettes=[
  [0x912c35,0xd93a32,0xff7960,0x342536],  // crinkled poppy
  [0xce9565,0xffefc5,0xfffdf1,0xe6a032],  // oxeye daisy
  [0xb93851,0xf58a93,0xffd6bd,0x987226],  // double ranunculus
  [0x57446e,0x9474a8,0xe3b9ce,0xffd5ae],  // foxglove
  [0xc04c27,0xf9a43b,0xffe797,0x5f4125],  // apricot tulip
  [0x912d4c,0xcf4a62,0xffb2a1,0xffb94b]   // notched cosmos
];

function specimen(kind){
  const positions=[],closed=[],tones=[],phases=[],indices=[];
  const [base,mid,edge,heart]=palettes[kind].map(c=>new T.Color(c));
  const green=new T.Color([0x547742,0x719344,0x376c46,0x647d52,0x648863,0x527755][kind]);
  function vertex(p,c,b=p,phase=-1){
    positions.push(...p);closed.push(...b);tones.push(c.r,c.g,c.b);phases.push(phase);
    return phases.length-1;
  }
  const quad=(a,b,c,d)=>indices.push(a,b,c,c,d,a);
  const h=[.94,.76,.79,1.48,1,.98][kind];
  const stem=t=>[.102*t*t,t*h,.048*sin(t*PI)];
  for(let k=0;k<=3;k++){
    const [x,y,z]=stem(k/3);
    for(let j=0;j<5;j++){
      const a=j*tau/5;
      const i=vertex([x+.018*cos(a),y,z+.018*sin(a)],green.clone().multiplyScalar((.62+.31*sin(a))*(.72+.16*k)));
      if(k){const b=j<4?i+1:i-4;quad(i-5,b-5,b,i);}
    }
  }
  // Folded blades, lighter at the central vein. Broad, upright tulip leaves
  // and alternating small leaves on the tall spikes have different habits.
  for(let j=0;j<8;j++){
    const t=.028+.058*j,[x,y,z]=stem(t),a=j*2.4;
    const length=(kind===4?.46:.48)*(1-.065*j);
    const width=(kind===5?.074:kind===3?.127:.104)*(1-.032*j);
    const leaf=(u,v,r)=>[x+cos(a)*u+sin(a)*v,y+r,z+sin(a)*u-cos(a)*v];
    const tint=green.clone().lerp(new T.Color(0x98ab4e),j%3*.105).multiplyScalar(.53+.09*j);
    const from=vertex([x,y,z],tint.clone().multiplyScalar(.36));
    const rise=kind===4?.53:.13+.061*sin(j*2);
    for(let m=1;m<=2;m++)for(let s=-1;s<=1;s++){
      const u=m/3,w=width*(m===1?1:.8);
      vertex(leaf(u*length,s*w,rise*u+.125-.052*Math.abs(s)),
        tint.clone().multiplyScalar(s===0?1.32:s===-1?.72:1));
    }
    vertex(leaf(length,0,rise-.033),tint.clone().multiplyScalar(1.21));
    for(let k=0;k<2;k++){
      const b=from+k+1;
      indices.push(from,b,b+1,from+7,b+4,b+3);
      quad(b,b+1,b+4,b+3);
    }
  }
  // Build each flower around its own tilted axis. Layering offsets the
  // inner petals in time as well as in space.
  function flower(t,scale,tilt,rot){
    const [x,y,z]=stem(t);
    scale*=1.32;
    const pt=(u,v,d)=>[x+scale*((u*cos(tilt)+d*sin(tilt))*cos(rot)-v*sin(rot)),
      y+scale*(d*cos(tilt)-u*sin(tilt)),z+scale*((u*cos(tilt)+d*sin(tilt))*sin(rot)+v*cos(rot))];
    const rings=kind===2?3:kind===4?2:1;
    for(let layer=0;layer<rings;layer++){
      const n=[6,13,8-layer,5,3,8][kind];
      const R=[.313,.258,.301,.168,.222,.309][kind]*(1-.215*layer);
      const W=[.189,.048,.136,.115,.169,.116][kind]*(1-.133*layer);
      const H=[.117,.017,.079,.32,.303,.068][kind]+layer*.067;
      for(let k=0;k<n;k++){
        const a=k*tau/n+layer*1.033,shade=1-.085*(k%3);
        const delay=.071*layer+.066*(k%2);
        const polar=(r,w,b)=>pt(cos(a)*r+sin(a)*w,sin(a)*r-cos(a)*w,b);
        const start=vertex(polar(.018,0,0),base,pt(0,0,0),delay);
        const rows=kind===3||kind===1?2:3;
        for(let j=1;j<=rows;j++)for(let s=-1;s<=1;s++){
          const u=j/rows,q=Math.abs(s);
          const shape=j===rows?(kind===5?.77:kind===1?.28:.5):sin(PI*(.06+u*.81));
          const wiggle=kind===0?.025*sin(4*k+s*2+j):0;
          const d=H*u+.048*sin(u*PI)+q*.029*u+wiggle+.013*(k%2)*u;
          const radius=.02+R*u-(j===rows&&s===0&&kind===5?.057:0);
          const budRadius=.008+(.032-.007*layer)*sin(PI*u*.986);
          const full=polar(radius,W*s*shape,d);
          const bud=polar(budRadius,(budRadius*3.54/n)*s,(kind===4?.113:.088)*u);
          const color=u<.55?base.clone().lerp(mid,u*1.79):mid.clone().lerp(edge,(u-.55)*1.74);
          const i=vertex(full,color.multiplyScalar(shade*(1-q*.143)),bud,delay);
          if(s>-1){
            if(j===1)indices.push(start,i-1,i);else quad(i-4,i-3,i,i-1);
          }
        }
      }
    }
    // Sculpted centre and pollen ring.
    const size=[.072,.066,.046,.04,.064,.073][kind];
    const center=vertex(pt(0,0,.116),heart,pt(0,0,.103),.1);
    for(let j=0;j<10;j++){
      const a=j*tau/10;
      for(const k of [0,1]){
        const r=size*(k?.02+1:.78);
        const i=vertex(pt(cos(a)*r,sin(a)*r,k?.027:.087+.007*(j%2)),
          k?base:heart.clone().multiplyScalar(1.25-j%2*.28),pt(0,0,.077),.1);
        const b=j?i-2:i+18;
        if(k)quad(i-1,b-1,b,i);else indices.push(i,center,b);
      }
    }
  }
  if(kind===3){
    for(let k=0;k<7;k++)flower(.49+.082*k,.68-.044*k,1.69-.097*k,k*2.46);
  }else flower(1,1,kind===4?.25:.48,1.4);
  const geometry=new T.BufferGeometry();
  for(const [name,items,n] of [['position',positions,3],['furled',closed,3],['pigment',tones,3],['phase',phases,1]])
    geometry.setAttribute(name,new T.Float32BufferAttribute(items,n));
  geometry.setIndex(indices);
  geometry.computeBoundingSphere();geometry.boundingSphere.radius+=.25;
  return geometry;
}

function silk(){
  return new T.ShaderMaterial({
    side:T.DoubleSide,
    uniforms:{clock:{value:0},visitor:{value:new T.Vector2(-100,0)}},
    vertexShader:`
      attribute vec3 furled,pigment;
      attribute float phase,flowering;
      varying vec3 tint;
      uniform float clock;
      uniform vec2 visitor;
      void main(){
        vec3 p=position;
        vec3 seed=instanceMatrix[3].xyz;
        float sway=clock*1.57+seed.x*1.2+seed.z*.84;
        float value=1.;
        if(phase>=0.){
          float f=smoothstep(phase,.85+phase,flowering);
          p=mix(furled,position,f);
          p.y+=sin(f*3.14159)*.073;
          value=.46+.76*f;
        }
        // First the stem uncoils, then the petals part. Displace away
        // from the paws in deck coordinates so random plant yaw is harmless.
        p.y*=.46+.54*smoothstep(.0,.69,flowering)+.088*sin(3.14159*flowering);
        p.x+=.031*p.y*p.y*sin(sway);
        p.z+=.022*p.y*p.y*cos(sway*.87);
        tint=pigment*value*(.94+.1*cos(seed.x*15.56+seed.z));
        vec4 world=instanceMatrix*vec4(p,1.);
        vec2 delta=seed.xz-visitor;
        float touch=(1.-smoothstep(.18,1.58,length(delta)))*p.y;
        world.xz+=delta/max(.28,length(delta))*touch*(.59+.11*sin(10.*clock+seed.z));
        world.y-=.24*touch;
        gl_Position=projectionMatrix*modelViewMatrix*world;
      }`,
    fragmentShader:`
      varying vec3 tint;
      void main(){
        gl_FragColor=vec4(tint,1.);
        #include <colorspace_fragment>
      }`
  });
}

// Six instanced draws for the entire planting. Only one float per plant
// changes on the CPU. All folded petals and leaves share the same buffer.
export function* plantBeds(parent){
  const batches=species.map(()=>[]);
  const material=silk();
  let seed=4729;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  for(const bed of parterres){
    const {x,z,w,d,species:k}=bed, pitch=mobile?.846:.676;
    const nx=Math.round((w-.32)/pitch),nz=Math.round((d-.32)/pitch);
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      const u=(i+.35+random()*.3)/nx,v=(j+.35+random()*.3)/nz;
      const pos=x+(u-.5)*(w-.32),lane=z+(v-.5)*(d-.32);
      const height=Math.min(1,Math.min(u,1-u,v,1-v)*3.47);
      const kind=random()<.21?[1,0,5,2,0,1][k]:k;
      const scale=.68+height*.47+random()*.41;
      const matrix=new T.Matrix4().makeRotationY(tau*random());
      matrix.scale(new T.Vector3(scale,scale,scale));
      matrix.setPosition(pos,.157+(x<stairStart?0:terrace),lane);
      const rest=0;
      batches[kind].push({x:pos,z:lane,matrix,rest,hold:0,reach:4.48+1.38*random()});
    }
  }
  for(const [i,list] of batches.entries()){
    const g=specimen(i),bloom=new T.InstancedBufferAttribute(new Float32Array(list.length),1);
    bloom.setUsage(T.DynamicDrawUsage);
    g.setAttribute('flowering',bloom);
    const mesh=new T.InstancedMesh(g,material,list.length);
    mesh.name=species[i];
    list.forEach((plant,j)=>{
      mesh.setMatrixAt(j,plant.matrix);
      bloom.setX(j,plant.rest);
    });
    parent.add(mesh);
    if(i===2)yield;
  }
  const fields=parent.children.filter(m=>m.material===material);
  let prev=-1;
  return (t,x,z)=>{
    const dt=prev<0?0:Math.max(0,t-prev);
    material.uniforms.clock.value=t;
    material.uniforms.visitor.value.set(x,z);
    prev=t;
    let count=0,opened=0;
    for(const [i,list] of batches.entries()){
      const state=fields[i].geometry.attributes.flowering;
      let changed=false;
      for(let j=0;j<list.length;j++){
        const p=list[j],value=state.getX(j);
        const d=Math.hypot(p.x-x,p.z-z);
        // The leading edge opens in ripples. The trail lasts long enough
        // to turn around at the next aisle and see the bed in full bloom.
        if(x>2.8&&d<p.reach)p.hold=t+8.2+.85*Math.sin(p.z*3.1+p.x);
        const target=p.hold>t?1:p.rest;
        const next=target>value?Math.min(target,value+Math.min(dt,.12)*(1.91+.35*Math.max(0,p.reach-d)))
          :Math.max(target,value-dt*.37);
        if(next!==value){state.setX(j,next);changed=true;}
        count++;opened+=next;
      }
      if(changed)state.needsUpdate=true;
    }
    return opened/count;
  };
}
