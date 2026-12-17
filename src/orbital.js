// Shared enamel foot switches, planet swatches and brass turnings.
import * as T from '../vendor/three.module.min.js';
import {Figure,group,tau,sin,cos,drum,ribbon} from './scenics.js?v=54';
import {ink,gold,cream,teal,bulb,cast} from './foundry.js?v=54';
import {localMaterial} from './rooms.js?v=38';
import {footSwitch,contactRing} from './treadles.js?v=54';
const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');

export const pigments=[0x41c4c6,0xee664b,0x9879cd];
export function turning(f,x,y,z,r,steps,n=40){
  // Outer profile only, without hidden (or coincident) caps.
  const rim=(a,b)=>Array.from({length:n},(_,i)=>[x+b*sin(tau*i/n),y+a,z+b*cos(tau*i/n)]);
  let prev=rim(0,r);
  for(const [height,radius,color] of steps){
    const next=rim(height,radius);
    f.join(color,prev,next);prev=next;
  }
}

export function pedal(root,x,y,z,r,colour,kind,fire,enabled=()=>true){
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
    drum(icon,cream,0,.135,0,.306,.006);
    if(kind==='Totality'){
      ribbon(icon,[cream,cream,colour,colour],0,.14,0,.384,.17,48);
      drum(icon,ink,.082,.142,0,.272,.006);
    }else{
      for(const s of [-1,1])icon.rod(cream,[s*.182,.149,s*.083],[s*.55,.149,s*.25],.035);
    }
    cast(press);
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

export function planet(root,r,choice){
  const g=group(root),body=group(g),f=new Figure(body);
  const c=pigments[choice],stripe=[0xbbfbec,0xffcc81,0xfec5de][choice];
  // Latitude bands on one surface eliminate interpenetrating polar caps.
  const bands=[-1,-.93,-.62,-.56,-.42,-.39,-.25,.22,.28,.4,.49,.55,.86,.94,1];
  const colors=[cream,stripe,c,cream,c,stripe,c,stripe,c,stripe,cream,c,stripe,cream];
  const n=r>1?56:20;
  let last;
  for(const [j,b] of bands.entries()){
    const d=Math.sqrt(1-b*b),next=Array.from({length:n},(_,i)=>[d*sin(tau*i/n),b,d*cos(tau*i/n)]);
    if(last)f.join(colors[j-1],last,next);last=next;
  }
  const globe=cast(f);
  globe.material=localMaterial(globe.material.clone());
  const disc=group(g),ring=new Figure(disc);
  ribbon(ring,[gold],0,0,0,1.15,.072,64);
  ribbon(ring,[cream],0,0,0,1.25,.23,64);
  ribbon(ring,[stripe],0,0,0,1.516,.065,64);
  cast(ring);
  disc.rotation.x=.2;g.rotation.z=[-.31,.23,-.45][choice];
  g.scale.setScalar(r);
  let lastChoice=choice;
  const tone=new T.Color();
  function paint(index){
    if(lastChoice===index)return;
    lastChoice=index;
    const attr=globe.geometry.attributes.color;
    for(let band=0;band<colors.length;band++){
      if(colors[band]!==c&&colors[band]!==stripe)continue;
      tone.setHex(colors[band]===c?pigments[index]:[0xbbfbec,0xffcc81,0xfec5de][index]);
      for(let j=band*n*6;j<(band+1)*n*6;j++)attr.setXYZ(j,tone.r,tone.g,tone.b);
    }
    attr.needsUpdate=true;
  }
  return {g,body,disc,globe,paint};
}
