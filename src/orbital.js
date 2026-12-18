// Shared enamel foot switches, planet swatches and brass turnings.
import * as T from '../vendor/three.module.min.js';
import {Figure,group,tau,sin,cos,drum,ribbon} from './scenics.js?v=54';
import {ink,gold,cream,teal,bulb,cast} from './foundry.js?v=54';
import {localMaterial} from './rooms.js?v=38';
import {footSwitch,contactRing} from './treadles.js?v=54';
const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');

export const pigments=[0x269bdb,0xec8d28,0x8651d6];
export const moonTints=[0xffe8b6,0xbca2ff,0x8be6eb];
// The outdoor grade steers violet to blue, even on KEEP_GOLD surfaces.
// Use the same ungraded, visit-owned finish as the planet for these parts.
// Cloning also keeps the rest of the park's shared foundry material intact.
export function enamel(mesh){
  mesh.material=localMaterial(mesh.material.clone());
}
export function turning(f,x,y,z,r,steps,n=40){
  // Outer profile only, without hidden (or coincident) caps.
  const rim=(a,b)=>Array.from({length:n},(_,i)=>[x+b*sin(tau*i/n),y+a,z+b*cos(tau*i/n)]);
  let prev=rim(0,r);
  for(const [height,radius,color] of steps){
    const next=rim(height,radius);
    f.join(color,prev,next);prev=next;
  }
}

export function pedal(root,x,y,z,r,colour,kind,fire,enabled=()=>true,engrave){
  const frame=group(root,x,y,z),rim=new Figure(frame),key=group(frame);
  frame.name=kind+' pedal';
  frame.scale.set(r,1,r);
  const dairy=kind==='Gravity';
  if(dairy){
    // The seabed switch's patinated foot, brass line and graphite ferrule.
    turning(rim,0,-.04,0,1.13,[[.043,1.08,0x457871],[.064,1.065,0xc89455],
      [.082,1.037,0x313943],[.082,.848,0x313943],[.024,.848,ink]],40);
  }else{
  turning(rim,0,0,0,1.13,[[.037,1.07,ink],[.048,1.04,gold],[.048,.85,teal],[.006,.85,ink]]);
  ribbon(rim,[cream,ink,ink,ink],0,.05,0,.94,.064,64);
  }
  cast(rim);
  let lacquer;
  if(dairy){
    // Low sprung dome. Keep the full stroke in the socket and paint
    // specular highlights with the ship's lights. No printed face.
    lacquer=localMaterial(new T.MeshPhongMaterial({color:0xd6352a,
      specular:0xfff6e6,shininess:32,emissive:0x420604}));
    const profile=[[.854,-.055],[.854,.028],[.837,.056],[.787,.087],
      [.651,.111],[.43,.132],[.215,.139],[0,.14]];
    const dome=new T.Mesh(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),40),lacquer);
    dome.name='Dairy enamel';key.add(dome);
  }else{
    const press=new Figure(key),icon=new Figure(key);
    drum(press,ink,0,0,0,.858,.085,.858,48);
    turning(press,0,.072,0,.86,[[.035,.848,colour],[.06,.79,colour],[.06,0,colour]],48);
    ribbon(icon,[bulb],0,.136,0,.734,.018);
    if(engrave)engrave(icon);
    else drum(icon,cream,0,.135,0,.306,.006);
    if(kind==='Totality'){
      ribbon(icon,[cream,cream,colour,colour],0,.14,0,.384,.17,48);
      drum(icon,ink,.082,.142,0,.272,.006);
    }else if(!engrave){
      for(const s of [-1,1])icon.rod(cream,[s*.182,.149,s*.083],[s*.55,.149,s*.25],.035);
    }
    const shell=cast(press);
    if(kind==='Orbit'&&colour===pigments[2])enamel(shell);
    const inlay=cast(icon,true);
    inlay.scale.y=.085;inlay.position.y=.126;
  }
  key.name=kind+' cap';
  const light=new Figure(frame);
  ribbon(light,[0xfff3ad],0,dairy?.046:.055,0,dairy?.94:1.016,.045);
  const halo=cast(light,true);
  halo.material=localMaterial(halo.material.clone());
  const glow=contactRing(frame,0,.062,0,dairy?.881:.956,.12);
  const cap=.79*r,edge=1.13*r,clearance=.55,top=y+.164;
  let armed=false,lit=0;
  const plate=footSwitch(cap,clearance,top,.103,state=>{
    key.position.y=state.height-y-.14;
    if(lacquer){
      lacquer.color.setHex(state.lit?0xe5a442:0xd6352a);
      lacquer.emissive.setHex(state.lit?0xaa5e15:0x420604);
    }
    glow.press(reduced?.matches?{lit:state.lit,impact:0}:state);
    halo.visible=!state.lit&&lit>0;
  });
  return {
    signal(value){
      lit=reduced?.matches&&value>0?1:value;
      halo.visible=!plate.lit&&lit>0;
      if(halo.visible)halo.material.color.setScalar(lit);
    },
    support(px,pz,low,exact){
      const d=Math.hypot(px-x,pz-z);
      if(d>=edge)return low;
      const rim=low+(y+.05-low)*(1-T.MathUtils.smoothstep(d,r,edge));
      if(!exact)return plate.support(d,rim);
      if(dairy){
        const u=d/r;
        const crown=plate.height-.009*u*u-.10*Math.pow(u,4);
        return T.MathUtils.lerp(Math.max(rim,crown),rim,T.MathUtils.smoothstep(u,.79,.855));
      }
      // Feet see the actual bevel. The body travels over the smoother ramp.
      return T.MathUtils.lerp(plate.height,rim,T.MathUtils.smoothstep(d,cap,.86*r));
    },
    step(dt,px,pz,grounded){
      // Only the planet starter latches mechanically. Keep the contact
      // down through dispatch while its initial impact settles normally.
      if(kind==='Orbit'&&plate.lit&&!enabled())return plate.step(dt,0);
      const d=Math.hypot(px-x,pz-z);
      // Only a completed press gets the trailing-paw margin. A glancing
      // pass must immediately reverse rather than coast to the detent.
      if(!plate.value&&d>=cap)armed=true;
      if(d<cap&&!enabled())armed=false;
      const weight=grounded&&(plate.lit||armed&&d<cap);
      if(!plate.step(dt,weight?d:Infinity))return false;
      armed=false;
      fire();
      return true;
    },
    reset(){
      armed=false;
      plate.step(.1,Infinity);
    }
  };
}

// All coordinates are relative to the room, including the deck height.
export function pedals(...keys){
  return {
    support(x,z,low,exact){
      let h=low;
      for(const key of keys)h=key.support(x,z,h,exact);
      return h;
    },
    step(dt,x,z,grounded){
      let hit=false;
      for(const key of keys)if(key.step(dt,x,z,grounded))hit=true;
      return hit;
    },
    reset(){for(const key of keys)key.reset();}
  };
}

// One indexed skin. Two rows at a change of paint, shared vertices
// along a parallel, no overlapping polar caps or zero-area pole faces.
const dyes=[...pigments,0xd5bc96,0x749ab9],enamels=[0xb8ecff,0xffde85,0xd6c1ff,0xffeed1,0xdfebdd];
export function planet(root,r,choice){
  const g=group(root),body=group(g),disc=group(g);
  const n=r>1?56:20, bands=[-1,-.94,-.65,-.56,-.42,-.35,.21,.29,.44,.56,.87,.95,1];
  const pattern=[2,0,1,0,2,0,1,0,2,0,1,2];
  const geo=new T.BufferGeometry(),xyz=[],indices=[],rows=[];
  for(let j=0;j<pattern.length;j++){
    const start=xyz.length/3;
    for(const v of [bands[j],bands[j+1]]){
      const d=Math.sqrt(1-v*v);
      for(let i=0;i<(d?n:1);i++)xyz.push(d*sin(tau*i/n),v,d*cos(tau*i/n));
    }
    for(let i=0;i<n;i++){
      const next=(i+1)%n,lo=start+i,hi=start+(j?n:1);
      if(j)indices.push(lo,start+next,hi+(j===pattern.length-1?0:i));
      if(j<pattern.length-1)indices.push(start+(j?next:0),hi+next,hi+i);
    }
    rows.push([start,xyz.length/3,pattern[j]]);
  }
  geo.setIndex(indices);
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('normal',new T.Float32BufferAttribute(xyz,3));
  const attr=new T.Float32BufferAttribute(new Float32Array(xyz.length),3).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('color',attr);
  const globe=new T.Mesh(geo,localMaterial(new T.MeshPhongMaterial({vertexColors:true,
    specular:0x5e4940,shininess:24,emissive:0x14101c})));
  globe.material.defines={KEEP_GOLD:1};globe.userData.airborne=true;
  body.add(globe);
  const ring=new Figure(disc),segments=r>1?80:32;
  ribbon(ring,[gold],0,0,0,1.11,.082,segments);
  ribbon(ring,[cream],0,0,0,1.23,.196,segments);
  ribbon(ring,[gold],0,0,0,1.49,.066,segments);
  cast(ring);
  disc.rotation.x=.2;g.rotation.z=[-.31,.23,-.39,0,-.264][choice];
  g.scale.setScalar(r);
  const tints=dyes.map((c,i)=>[c,enamels[i],cream].map(c=>new T.Color(c)));
  const ink=new T.Color();
  let target,source,amount;
  function paint(index,from=index,progress=1){
    if(index===target&&from===source&&amount===progress)return;
    target=index;source=from;amount=progress;
    for(const [start,end,k] of rows){
      // The glaze reaches the top first.
      const u=T.MathUtils.smoothstep(progress,(1-xyz[start*3+1])*.28,.44+(1-xyz[start*3+1])*.28);
      ink.copy(tints[from][k]).lerp(tints[index][k],u);
      for(let j=start;j<end;j++)attr.setXYZ(j,ink.r,ink.g,ink.b);
    }
    attr.needsUpdate=true;
  }
  paint(choice);
  return {g,body,disc,globe,paint};
}
