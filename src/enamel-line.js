import * as T from '../vendor/three.module.min.js';
import {makeCast} from './menagerie.js?v=54';
import {Figure,finish,group,drum,hose,oval,PI,tau,sin,cos,sides} from './scenics.js?v=54';
import {mobile} from './mobile.js?v=43.6';
import {localMaterial} from './rooms.js?v=38';
import {metalHose,roundel,gauge,droplet,cmy,trim,wheel,navy,ink,ivory,magenta,slate,cyan,alloy,yellow,bulb,steel,denim,shell} from './enamel-tools.js';
import {pulse,lift} from './enamel-show.js';

const {smoothstep:ease,clamp,lerp}=T.MathUtils;
const ramp=t=>clamp(t,0,1);
const trackZ=-5.76,receiver=2.71;
function hand(parent,x,y,z){
  const g=group(parent,x,y,z+.185),f=new Figure(g);
  f.rod(magenta,[0,-.061,0],[0,.345,0],.037,.012);finish(f);
  return g;
}

// The foreman works the release with his nose. The front edge of the
// compressor doubles as the service counter, with a small tool chest below.
function foreman(r,f){
  const size=1.44,x=-4.131,z=-5.905,deck=3.78,center=-3.858;
  f.block(navy,center,2.856,z,3.825,1.4,2.342,.084);
  f.block(steel,center,3.531,z,3.961,.236,2.46,.064);
  f.block(ink,center,3.695,z,3.897,.174,2.38,.066);
  f.box(yellow,center,3.527,z+1.232,3.898,.062,.071);
  for(let i=0;i<3;i++){
    f.block(slate,center,2.479+i*.334,z+1.189,3.536,.303,.111,.12);
    f.box(alloy,center,2.547+i*.334,z+1.263,3.047,.05,.053);
  }
  // Clear the backdrop around the striped silhouette and the moving tail.
  f.block(slate,center,5.475,-7.15,3.933,3.457,.185,.084);
  for(const s of sides){
    const sx=center+s*1.818;
    f.box(steel,sx,5.475,-7.019,.093,3.216,.098);
    for(const y of [3.922,7.032])roundel(f,alloy,sx,y,-6.99,.095,.062,8);
  }
  for(let i=0;i<3;i++){
    const sx=center-1.617+i*.152;
    f.rod(cmy[i],[sx,3.762,-6.941],[sx,7.543,-6.941],.062);
  }
  const bx=-2.449,bz=z+.54,button=5.744;
  drum(f,navy,bx,deck,bz,.225,1.618);
  drum(f,alloy,bx,5.298,bz,.303,.12);
  drum(f,ink,bx,5.407,bz,.274,.055);
  const key=group(r,bx,button,bz),k=new Figure(key);
  key.name='Paint release';
  drum(k,steel,0,-.426,0,.174,.33);
  drum(k,yellow,0,-.118,0,.243,.097);
  oval(k,yellow,0,-.026,0,.242,.026,.242,16,5,0);
  finish(k);
  const lamp=group(r,bx,4.96,bz+.215),b=new Figure(lamp);
  oval(b,bulb,0,0,0,.098,.098,.044,10,6);finish(new Figure(lamp),b);
  const station=group(r,x,deck,z,1.26);
  station.scale.setScalar(size);
  const moves=[],boss=makeCast(moves,new Set())(station,'zebra',[0,0,0],1,0,'watch');
  const head=boss.getObjectByName('Head'),neck=boss.getObjectByName('Neck');
  // Measure the nose in the actual mesh once. Drive the plunger by the
  // lower contour in booth coordinates, including shoulder and head pitch.
  const muzzle=[],p=new T.Vector3();
  head.traverse(o=>{
    if(!o.isMesh)return;
    const a=o.geometry.attributes.position;
    for(let i=0;i<a.count;i++){
      p.fromBufferAttribute(a,i);
      if(p.z>1.34&&p.y<1.66)muzzle.push(p.clone().add(o.parent.position));
    }
  });
  const idle=(time,dt,visitor)=>{for(const move of moves)move(time,dt,visitor);};
  return {
    idle,
    pose(t){
      const press=pulse(t,2.212,2.73,2.907,3.18);
      const operate=pulse(t,1.51,2.19,5.02,5.93);
      lamp.visible=t>2.635&&t<4.54;
      key.position.y=button;
      if(operate>0){
        const watch=pulse(t,3.14,3.73,4.04,4.82);
        const flinch=pulse(t,4.27,4.49,4.59,4.885);
        const pitch=.72*press+.043+.174*watch-.21*flinch;
        for(const [joint,share] of [[neck,.33],[head,.67]]){
          const rot=joint.rotation;
          rot.set(lerp(rot.x,pitch*share,operate),lerp(rot.y,(.262*watch-.275*flinch)*share,operate),
            lerp(rot.z,-.092*flinch*share,operate),'YXZ');
        }
        if(press>0){
          head.updateMatrix();neck.updateMatrix();
          for(const v of muzzle){
            p.copy(v).applyMatrix4(head.matrix).add(head.parent.position).applyMatrix4(neck.matrix);
            key.position.y=Math.min(key.position.y,deck+p.y*size);
          }
        }
      }
    }
  };
}

// A single, sealed paint tin is ejected through the hatch and rolls on
// its two raised rims. Its flat lid and label rotate with the distance run.
function feed(r,f,tint){
  const start=-1.287,run=3.051,h=u=>4.69-.561*u;
  const y=h(0)+.463;
  roundel(f,steel,start,y,-7.28,.731,.231);
  roundel(f,navy,start,y,-7.06,.666,.216);
  roundel(f,ink,start,y,-6.851,.553,.027);
  for(const k of sides){
    const z=trackZ+k*.26;
    f.rod(alloy,[start,h(0),z],[start+run,h(1),z],.053);
    f.rod(steel,[start+k*.24,h(0)-.032,-6.9],[start+k*.24,h(0)-.032,trackZ],.041);
  }
  for(let i=0;i<=14;i++){
    const u=i/14,x=start+run*u,y=h(u)-.074;
    f.rod(i%2?navy:slate,[x,y,trackZ-.343],[x,y,trackZ+.343],.058);
    if(i===1||i===8){
      drum(f,navy,x,2.164,trackZ,.093,y-2.164);
      drum(f,alloy,x,y-.216,trackZ,.163,.17);
      drum(f,slate,x,2.19,trackZ,.18,.3);
    }
  }
  const cargo=group(r),b=new Figure(cargo);
  cargo.name='Paint tin';
  roundel(b,shell,0,0,-.27,.395,.54,28);
  const band=new Figure(cargo);
  roundel(band,navy,0,0,.264,.362,.052,32);
  roundel(band,ivory,0,0,.31,.323,.021,32);
  // A dark keyline keeps the light factory enamels legible too.
  const outline=[[0,.264],[-.074,.15]];
  for(let i=0;i<=18;i++){
    const a=PI*(.762+1.476*i/18);
    outline.push([.186*cos(a),.186*sin(a)-.062]);
  }
  outline.push([.074,.15]);
  for(const [part,scale,z,c] of [[band,1.13,.338,navy],[b,1,.347,shell]]){
    const pts=outline.map(([x,y])=>[x*scale,y*scale,z]);
    pts.forEach((p,i)=>part.tri(c,[0,0,z],p,pts[(i+1)%pts.length]));
  }
  oval(band,ivory,-.106,-.124,.354,.027,.045,.007,10,5);
  // This room is built after world.js grades the car's Figure material.
  // Reuse its colour pass and lighting uniform without changing shared paint.
  const sample=b.finish().children.at(-1);
  tint.onBeforeCompile=sample.material.onBeforeCompile;
  tint.customProgramCacheKey=sample.material.customProgramCacheKey;
  sample.material=tint;
  for(const side of sides){
    roundel(band,alloy,0,0,.262*side-.033,.409,.066,28);
    roundel(band,ivory,0,0,.175*side-.017,.397,.034,28);
  }
  finish(band);
  return t=>{
    const eject=ease(t,2.692,3.071),a=ramp((t-3.068)/.872)**1.68;
    const d=ramp((t-3.94)/.337);
    cargo.visible=t>2.689&&t<4.27;
    const k=1-ease(d,.477,1);
    cargo.scale.setScalar(k);
    cargo.rotation.z=-Math.hypot(run,.561)*a/.409-1.95*d;
    cargo.position.set(start+run*a+(receiver-start-run)*(1-(1-d)**1.56),h(a)+.468-.21*d-1.012*d*d,
      lerp(-7.169,trackZ,eject));
  };
}

function mixer(r,f,l){
  const x=receiver,z=trackZ;
  drum(f,navy,x,2.19,z,1.26,.183);
  drum(f,alloy,x,2.37,z,1.13,.103);
  drum(f,cyan,x,2.45,z,1.043,.77);
  drum(f,alloy,x,3.21,z,1.057,.094);
  drum(f,slate,x,3.299,z,.965,.319,.56);
  const lathe=(r,h)=>Array.from({length:36},(_,i)=>[x+r*sin(tau*i/36),h,z+r*cos(tau*i/36)]);
  let prev=lathe(.21,3.582);
  for(const [c,radius,y] of [[denim,.39,3.83],[magenta,.945,4.115],[alloy,.988,4.13],[alloy,.998,4.018],
      [ivory,.883,3.96],[magenta,.411,3.655],[alloy,.411,3.55]]){
    const next=lathe(radius,y);f.join(c,prev,next);prev=next;
  }
  gauge(f,x,2.982,-4.822,.504);
  const needle=hand(r,x,2.982,-4.822),valve=group(r,x-1.352,3.09,z+.467),v=new Figure(valve);
  wheel(v,0,0,0,.467,magenta);finish(v);
  f.rod(alloy,[x-1.35,3.08,z],[x,3.08,z],.176);
  roundel(f,navy,x-1.352,3.09,z,.194,.449);
  drum(f,ink,x,6.22,z,.38,1.22);
  for(let j=0;j<6;j++)drum(f,j%2?navy:yellow,x,6.181+j*.161,z,.426,.156);
  drum(f,alloy,x,6.127,z,.501,.117);
  const press=group(r,x,5.923,z),b=new Figure(press);
  drum(b,steel,0,0,0,.212,2.35);
  drum(b,navy,0,-.014,0,.718,.138,.323);
  drum(b,alloy,0,-.1,0,.771,.126);
  drum(b,magenta,0,-.133,0,.662,.044);
  finish(b);
  for(const k of sides){
    for(let i=0;i<3;i++){
      // Nested quarter bends. The tallest riser is innermost, so each
      // lower branch clears the two pipes beside it on the way to the tee.
      const x=k*(7.188-.46*i),z=-6.91,h=4.53+.82*i,d=.275;
      drum(f,steel,x,2.166,z,.218,.51);
      drum(f,cmy[i],x,2.651,z,.157,h-d-2.651);
      const path=Array.from({length:6},(_,j)=>{
        const a=PI*j/10;
        return [x+k*d*(1-cos(a)),h-d+d*sin(a),z];
      });
      hose(f,[cmy[i]],.157,path,mobile?6:10);
      f.rod(cmy[i],[x+k*d,h,z],[k*7.76,h,z],.157,.157,12);
      drum(f,alloy,x,h-d-.105,z,.174,.129);
      f.rod(alloy,[x+k*(d-.018),h,z],[x+k*(d+.105),h,z],.174,.174,12);
      oval(l,bulb,x,2.476,z+.205,.054);
    }
  }
  return t=>{
    const crush=pulse(t,4.12,4.536,4.83,5.85);
    press.position.y=5.923-1.686*crush;
    // Hide inside the ceiling sleeve even at the top of the stroke.
    press.scale.y=.33+.67*crush;
    valve.rotation.z=-tau*ease(t,4.48,5.83);
    needle.rotation.z=1.62-3.3*pulse(t,4.11,4.61,5.34,6.14)+.167*crush*sin(39*t);
  };
}

function delivery(r,f,tint){
  const route=metalHose(f,[[3.57,3.07,trackZ],[4.07,3.07,trackZ],[4.54,3.29,-5.71],
    [4.72,3.81,-5.55],[4.72,5.41,-5.12],[4.61,6.15,-4.83],[4.239,6.6,-3.77],
    [3.04,6.64,-2.08],[2.27,6.49,-.41],[1.66,6.46,-.027],[.39,6.46,0]],
    .319,mobile?54:66,mobile?9:12);
  // Flanged sockets receive a moving pressure indicator. The ceiling
  // guides have a larger bore than the indicator even at the elbows.
  const collar=(x,y,z,h,r,c)=>f.rod(c,[x,y,z],[x+h,y,z],r,r,24);
  for(const [x,y,z,back] of [[3.57,3.07,trackZ,.04],[1.216,6.46,0,1.08]]){
    collar(x-back,y,z,back+.33,.421,steel);
    collar(x+.15,y,z,.113,.464,navy);
    collar(x+.306,y,z,.067,.455,alloy);
  }
  for(const u of [.46,.704]){
    const p=route.getPointAt(u),tangent=route.getTangentAt(u);
    const side=new T.Vector3().crossVectors(tangent,new T.Vector3(0,1,0)).normalize();
    const up=new T.Vector3().crossVectors(side,tangent);
    const ring=Array.from({length:16},(_,i)=>p.clone().addScaledVector(up,.524*cos(tau*i/16))
      .addScaledVector(side,.524*sin(tau*i/16)).toArray());
    hose(f,[steel],.052,[...ring,ring[0]],16);
    const [x,y,z]=ring[0];
    drum(f,alloy,x,y,z,.066,7.61-y,.066,8);
    drum(f,navy,x,7.528,z,.127,.08,.127,12);
  }
  const pigment=group(r),a=new Figure(pigment);
  pigment.name='Paint charge';
  roundel(a,shell,0,0,-.131,.386,.262,24);
  a.finish().children.at(-1).material=tint;
  const rim=new Figure(pigment);
  for(const k of sides)roundel(rim,ivory,0,0,.139*k-.019,.402,.038,24);
  finish(rim);
  const axis=new T.Vector3(0,0,1),tangent=new T.Vector3();
  return t=>{
    const u=ease(t,4.73,5.994);
    pigment.visible=u>0&&u<1;
    if(!pigment.visible)return;
    const at=lerp(.016,.918,u);
    route.getPointAt(at,pigment.position);
    pigment.quaternion.setFromUnitVectors(axis,route.getTangentAt(at,tangent));
  };
}
export function dosingOffice(room,tint){
  const r=group(room),f=new Figure(r),l=new Figure(r);
  const boss=foreman(r,f),roll=feed(r,f,tint),press=mixer(r,f,l),pipe=delivery(r,f,tint);
  finish(f,l);
  return {
    idle:boss.idle,
    pose(t){boss.pose(t);roll(t);press(t);pipe(t);}
  };
}

// One skin for all the gores. Three broad CMY panels per repeat with
// narrow ivory seams. A flat pair of radii makes a matching face plate.
function circus(f,vertical,start,r,end,top,repeats=4){
  const n=12*repeats;
  const ring=(at,d)=>Array.from({length:n},(_,i)=>{
    const a=tau*(i-1.5)/n,x=d*cos(a),y=d*sin(a);
    return vertical?[x,at,y]:[x,y,at];
  });
  const p=ring(start,r),q=ring(end,top);
  for(let i=0;i<n;i++){
    const j=(i+1)%n,c=i%4===3?ivory:cmy[Math.floor(i/4)%3];
    f.tri(c,p[i],q[i],q[j]);f.tri(c,p[i],q[j],p[j]);
  }
}
function pipette(parent,tint){
  const f=new Figure(parent),l=new Figure(parent);
  drum(f,navy,0,6.48,0,.491,.94);
  drum(f,alloy,0,6.84,0,.654,.11);
  drum(f,steel,0,6.787,0,.61,.066);
  circus(f,true,6.121,1.364,6.802,.578);
  for(let i=0;i<24;i++){
    const a=tau*i/24;
    oval(l,bulb,cos(a)*1.18,5.963,sin(a)*1.18,.069);
  }
  drum(f,navy,0,5.986,0,1.397,.154,1.397,40);
  drum(f,yellow,0,6.073,0,1.41,.063,1.41,40);
  circus(f,true,5.771,.51,5.998,1.008);
  drum(f,navy,0,5.731,0,.572,.064);
  finish(f,l);
  const nib=group(parent),m=new Figure(nib);
  drum(m,steel,0,.36,0,.317,1.72);
  for(let i=0;i<4;i++)drum(m,alloy,0,.47+.176*i,0,.364,.048);
  drum(m,navy,0,.33,0,.487,.155);
  drum(m,steel,0,.063,0,.133,.296,.46);
  drum(m,navy,0,.09,0,.171,.034);
  drum(m,alloy,0,0,0,.145,.1);
  finish(m);
  const bead=group(parent),d=new Figure(bead);
  bead.name='Trial drop';
  droplet(d,ivory,0,0,0,.193);d.finish().children.at(-1).material=tint;
  return (t,roof)=>{
    nib.position.y=5.357-1.086*pulse(t,5.81,6.217,7.077,7.53)+.115*pulse(t,6.73,6.87,6.89,7.055);
    const u=ramp((t-6.733)/.305),v=pulse(t,6.074,6.69,7.215,7.42);
    bead.visible=v>0;
    if(!bead.visible)return;
    // Keep the lower pole on the rising bare roof as the paint flattens.
    const squash=ease(t,7.038,7.14);
    const h=v*lerp(1.2,.086,squash),w=v*(1+.43*squash);
    bead.position.y=lerp(nib.position.y-v*.178,roof+lift(t)+.193*1.31*h,u*u);
    bead.scale.set(w,h,w);
  };
}

function bellows(room,s){
  const pump=group(room,s*7.64,2.15,0,-s*PI/2);
  // Build along local +Z so both mirrored heads have the same stroke.
  const f=new Figure(pump),l=new Figure(pump);
  for(const [z,r,h,c] of [[-.61,1.223,.73,navy],[.06,1.245,.085,alloy],[.141,1.16,.139,s<0?magenta:cyan]])
    roundel(f,c,0,0,z,r,h);
  for(let i=0;i<16;i++)oval(l,bulb,1.08*cos(tau*i/16),1.08*sin(tau*i/16),.297,.061);
  finish(f,l);
  const hose=group(pump,0,0,.261),b=new Figure(hose);
  let prev;
  for(let i=0;i<=16;i++){
    const ring=Array.from({length:24},(_,j)=>[(i%2?.94:.664)*cos(tau*j/24),(i%2?.94:.664)*sin(tau*j/24),i/16]);
    if(prev)b.join(i%2?slate:denim,prev,ring);prev=ring;
    if(i%2)b.join(0xa0bbd2,ring,ring.map(([x,y,z])=>[x,y,z+.008]));
  }
  for(const k of sides)roundel(b,alloy,k*1.022,0,-.012,.064,1.017,9);
  finish(b);
  const lip=group(pump),m=new Figure(lip);
  roundel(m,navy,0,0,0,1.129,.099);
  roundel(m,alloy,0,0,.09,1.152,.07);
  circus(m,false,.151,1.059,.452,.474);
  roundel(m,alloy,0,0,.41,.58,.089);
  m.rod(alloy,[0,0,.49],[0,0,.721],.495,.836,28);
  roundel(m,navy,0,0,.72,.842,.041);
  trim(m,0,0,.765,.764,.07,ivory);
  circus(m,false,.769,.766,.784,.359);
  roundel(m,alloy,0,0,.758,.409,.041,32);
  roundel(m,navy,0,0,.796,.363,.043,32);
  roundel(m,ink,0,0,.837,.207,.014);
  for(let i=0;i<12;i++){
    const a=tau*i/12;
    roundel(m,alloy,.664*cos(a),.664*sin(a),.757,.037,.047,7);
  }
  finish(m);
  return t=>{
    const u=pulse(t,6.862,7.548,9.123,9.964);
    hose.scale.z=.17+u*(3.16+.199*cos(21*(t-7.55)));
    lip.position.z=hose.position.z+hose.scale.z;
    return 7.64-lip.position.z-.839;
  };
}

// Single draw for both clouds. Let the paint wrap past the roof, then
// drift out of frame. The mechanical jets stop before the car is presented.
function mist(room,tint){
  const n=mobile?86:144;
  // Feather the outside of each puff with vertex alpha. The camera is on
  // the +Z side for this entire shot. No texture, depth writes or sorting.
  const geo=new T.CircleGeometry(1,12);
  const rgba=new T.Float32BufferAttribute(new Float32Array(geo.attributes.position.count*4),4);
  for(let i=0;i<rgba.count;i++)rgba.setXYZW(i,1,1,1,i?0:1);
  geo.setAttribute('color',rgba);
  const paint=localMaterial(new T.MeshBasicMaterial({transparent:true,vertexColors:true,depthWrite:false,opacity:.52}));
  paint.onBeforeCompile=tint.onBeforeCompile;
  paint.customProgramCacheKey=tint.customProgramCacheKey;
  paint.color=tint.color;
  const clouds=new T.InstancedMesh(geo,paint,n);
  clouds.frustumCulled=false;clouds.instanceMatrix.setUsage(T.DynamicDrawUsage);
  clouds.name='Enamel spray';room.add(clouds);
  const m=new T.Matrix4();
  return {
    pose(t,z){
      const e=pulse(t,7.55,7.805,8.645,9.27);
      clouds.visible=e>0;
      if(!clouds.visible)return;
      paint.opacity=.59*e;
      for(let i=0;i<n;i++){
        const age=((i*.618+t*1.53)%1),a=i*1.953+t*4.11,side=i%2?1:-1;
        const cone=age*(1.573+.36*sin(i*97.3));
        const r=e*(.187+.581*age)*(.95+.22*cos(i*71))*(i%7?1:.184);
        m.makeScale(r*1.43,r,r);
        m.setPosition((z-3.4*age)*side,2.15+cone*sin(a)+age*age*.307,cone*cos(a));
        clouds.setMatrixAt(i,m);
      }
      clouds.instanceMatrix.needsUpdate=true;
    }
  };
}

function qualitySeal(room){
  // Lower the seal beside the car, clear of the aerial and parasol.
  const bracket=new Figure(room);
  bracket.rod(navy,[-1.786,5.64,0],[-1.786,7.34,0],.181,.181,16);
  drum(bracket,alloy,-1.786,5.66,0,.234,.096);
  drum(bracket,magenta,-1.786,5.755,0,.218,.315);
  bracket.rod(steel,[-1.786,6.4,0],[0,6.4,0],.095);finish(bracket);
  const badge=group(room,-1.786,3.72,0),f=new Figure(badge),l=new Figure(badge);
  badge.name='Inspection seal';
  roundel(f,magenta,0,0,0,.604,.102,32);
  for(let j=0;j<20;j++){
    const a=tau*j/20;
    roundel(f,magenta,.577*cos(a),.577*sin(a),0,.098,.093,10);
  }
  roundel(f,alloy,0,0,.097,.559,.058,28);
  roundel(f,cyan,0,0,.153,.471,.038,28);
  for(const k of sides){
    f.rod(magenta,[.166*k,-.355,0],[.377*k,-.835,0],.151,.111,10);
    f.rod(alloy,[.344*k,-.756,0],[.378*k,-.841,0],.123,.115,10);
  }
  for(const [a,b] of [[[-.248,.038,.213],[-.069,-.167,.213]],[[-.069,-.167,.213],[.246,.215,.213]]])
    l.rod(shell,a,b,.064,.064,12);
  finish(f,l);
  const stem=group(room,-1.786,0,0),b=new Figure(stem);
  drum(b,alloy,0,0,0,.052,1);finish(b);
  return t=>{
    const check=pulse(t,9.48,9.96,10.47,10.913);
    stem.visible=badge.visible=check>0;
    badge.position.y=5.72-3.312*check;
    badge.scale.setScalar(check*(1+.108*sin((t-9.8)*24)*pulse(t,9.74,9.92,9.94,10.36)));
    badge.rotation.y=.635+ease(t,9.78,10.47)*.339;
    stem.position.y=badge.position.y;stem.scale.y=5.84-stem.position.y;
  };
}

export function atomisers(room,tint){
  const drip=pipette(room,tint),pumps=sides.map(s=>bellows(room,s)),spray=mist(room,tint),pass=qualitySeal(room);
  // Centre of the closed canopy after the car's headroom adjustment.
  const heights=[2.2835,2.276,2.469];
  let roof=heights[0];
  return {
    load(skin){
      roof=heights[skin]??heights[0];
    },
    pose(t){
      drip(t,roof);
      const z=pumps[0](t);pumps[1](t);
      spray.pose(t,z);pass(t);
    }
  };
}
