// No. 54. Brass rolling bridges over two open passages, a ring press
// and a high delivery rail to the two rotating cabinets of finished work.
import * as T from '../vendor/three.module.min.js';
import {Figure,group,PI,tau,sin,cos,oval,drum,hose,sides,floorShade,ribbon} from './scenics.js?v=54';
import {cast,flywheel} from './foundry.js?v=54';
import {turning,planet,pigments} from './orbital.js';
import {localMaterial} from './rooms.js?v=38';
import {workshop} from './pyramid-art.js';
const {ink,lapis,blue,gold,bronze,cream,bulb,teal,clay}=workshop;
const {smootherstep:ease,smoothstep:ramp,lerp}=T.MathUtils;

// Identical marbling on the bench and the smaller overhead delivery.
export function swirls(orb){
  // Bend the latitude seams into bands of marbled sugar. Deform each
  // shared parallel with the same analytic displacement on either side.
  const geo=orb.globe.geometry,p=geo.attributes.position,n=geo.attributes.normal;
  for(let j=0;j<p.count;j++){
    const a=Math.atan2(p.getZ(j),p.getX(j)),v=p.getY(j);
    const h=v+(1-v*v)*(.116*sin(a*2+v*3)+.042*cos(a*5-v*3)+.025*sin(a*7+v*1.4));
    const d=Math.sqrt(Math.max(0,1-h*h)),x=d*cos(a),z=d*sin(a);
    p.setXYZ(j,x,h,z);n.setXYZ(j,x,h,z);
  }
  return orb;
}
export const rimHeight=1.469;
export function span(a,b,u){
  const arch=sin(PI*u)**2;
  return [lerp(a[0],b[0],u),rimHeight+1.731*arch,lerp(a[1],b[1],u)+.413*arch];
}
// Vertical envelope of the two rails for a sphere centred at u. Keeping
// the centre a fixed radius above the track clips the ball on gradients.
export function roll(a,b,u,r){
  const [x,y,z]=span(a,b,u);
  let center=y+r-.048*sin(PI*u)**2;
  for(let j=0;j<=40;j++){
    const v=j/40,dx=(u-v)*(b[0]-a[0]);
    if(Math.abs(dx)>r+.078)continue;
    const arc=sin(PI*v)**2,dz=Math.abs(z-lerp(a[1],b[1],v)-.413*arc)-.329;
    const sq=(r+.078)**2-dx*dx-dz*dz;
    if(sq>0)center=Math.max(center,rimHeight+1.731*arc-.086+Math.sqrt(sq));
  }
  return [x,center,z];
}
export function bridge(host,a,b){
  const f=new Figure(host),chase=[];
  for(const s of sides){
    const path=Array.from({length:21},(_,i)=>{
      const [x,y,z]=span(a,b,i/20);
      return [x,y-.089,z+s*.329];
    });
    hose(f,[gold],.078,path,32);
    hose(f,[teal],.102,path.map(([x,y,z])=>[x,y-.164,z]),32);
    for(let i=2;i<19;i+=2){
      const [x,y,z]=path[i];
      f.rod(bronze,[x,y-.231,z-.104],[x,y-.231,z+.104],.094);
      if(s===1)f.rod(lapis,[x,y-.117,z],[x,y-.117,z-.659],.067);
    }
  }
  for(let i=0;i<7;i++){
    const u=.182+i*.106,[x,y,z]=span(a,b,u);
    const lamp=group(host,x,y-.247,z+.426),m=new Figure(lamp);
    f.rod(ink,[x,y-.247,z+.304],[x,y-.247,z+.425],.093,.093,10);
    oval(m,bulb,0,0,0,.085,.085,.065,8,4);cast(m,true);chase.push(lamp);
  }
  cast(f);
  return v=>{for(let i=0;i<7;i++)chase[i].visible=v>0&&Math.abs(v-(.182+i*.106))<.211;};
}

// A pair of bronze tongs feeds a fresh hoop off the mandrel. Its
// diameter and angle meet the particular globe currently in the press.
export const pickup={descend:.297,contact:.496,hoist:.568,loaded:.773,depart:.818,transfer:.942};
export function ringMill(host){
  const f=new Figure(host),x=1.582,z=-1.817;
  turning(f,x,.079,z,.776,[[.149,.79,ink],[.286,.764,gold],[1.928,.636,teal],
    [2.063,.691,cream],[2.191,.621,gold],[2.584,.347,bronze],[5.388,.298,lapis],
    [5.585,.431,gold],[5.792,.363,cream],[5.948,.196,teal],[5.974,0,gold]],20);
  const drive=flywheel(host,x,1.321,z+.693,.517,clay,8,workshop);
  for(let i=0;i<3;i++)drum(f,gold,x,3.876+i*.237,z,.359,.082,.359,16);
  hose(f,[bronze],.123,[[x,1.121,z],[2.118,2.456,z],[2.154,4.196,-1.617],[3.125,5.471,-.887],[3.424,5.47,-1.069]],14);
  // The whole yoke can run backwards on a short slide. The hoop has a
  // clear vertical exit past both jaws before the vacuum cup lifts it.
  f.rod(teal,[x,5.75,z],[-.099,5.75,z],.197);
  f.rod(bronze,[0,5.792,-2.704],[0,5.792,-1.345],.109);
  const head=group(host),bridge=new Figure(head);
  head.name='Ring press slide';
  bridge.rod(blue,[0,5.76,-1.481],[0,5.76,-.941],.219,.219,14);
  for(const s of sides){
    bridge.rod(gold,[.004,5.774,-1.033],[s*1.296,5.598,-.563],.086);
    drum(bridge,bronze,s*1.296,5.324,-.563,.172,.496,.179,14);
    drum(bridge,cream,s*1.296,5.349,-.563,.183,.105,.183,14);
  }
  cast(f);cast(bridge);
  const tools=[],tilt=new T.Quaternion();
  for(const s of sides){
    const rod=group(head,s*1.296,5.535,-.563),stem=new Figure(rod);
    drum(stem,gold,0,-1,0,.069,1,.066,10);cast(stem);
    const grip=group(head,s*1.296,4.537,-.563),claw=new Figure(grip);
    claw.rod(blue,[0,-.041,0],[s*.264,-.097,.528],.113,.163);
    claw.rod(gold,[s*.264,-.158,.528],[s*.264,.034,.528],.188,.181,14);
    claw.rod(ink,[s*.264,-.205,.528],[s*.264,-.161,.528],.127,.134,12);
    cast(claw);tools.push({rod,grip,s});
  }
  const flash=group(host),rim=new Figure(flash);
  ribbon(rim,[0xffe48b],0,.007,0,1.096,.469,64);
  ribbon(rim,[bulb],0,-.007,0,1.096,.469,64);cast(rim,true);
  return (phase,disc,orb,lit,raise)=>{
    const ready=phase>=pickup.transfer;
    const t=ready?0:Math.min(1,phase/.681);
    head.position.z=-1.587*(ease(phase,.315,.473)-ease(phase,.912,1));
    const lower=ease(t,.073,.321),clip=ease(t,.242,.401),back=ease(t,.339,.519);
    const park=4.894+.348*raise;
    const y=lerp(park,orb.position.y,lower);
    const jaw=lerp(park,y,1-back)+.218;
    const resize=ease(t,.136,.316),radius=lerp(1.086,orb.scale.x,resize);
    drive.rotation.z=(lower+back)*PI;
    for(const {rod,grip,s} of tools){
      grip.position.y=jaw-.401*s*clip*(1-back);
      rod.scale.y=5.535-grip.position.y;
      grip.scale.x=lerp(1,.223,resize*(1-back));
      grip.rotation.z=s*1.416*(ease(t,.31,.377)-ease(t,.564,.727));
    }
    disc.position.set(orb.position.x*lower,y,ready?head.position.z:orb.position.z*lower);
    disc.visible=!ready||phase>pickup.transfer;
    disc.scale.setScalar(radius*(ready?ease(phase,pickup.transfer,1):1));
    disc.rotation.set(-.214+.464*clip,0,.048*(1-lower),'ZYX');
    if(clip>0)disc.quaternion.premultiply(tilt.copy(orb.quaternion).slerp(identity,1-clip));
    flash.visible=lit&&!ready&&t<.316;
    flash.position.copy(disc.position);flash.scale.copy(disc.scale);flash.rotation.copy(disc.rotation);
  };
}
const identity=new T.Quaternion();

// Five sale samples share a single indexed mesh per shelf. They have
// no live glaze, spindle or fitting jaws of their own.
function shelf(parent,k){
  const xyz=[],normals=[],colours=[],indices=[],n=14;
  const row=[-1,-.88,-.52,-.33,.22,.37,.76,.929,1];
  const trims=[0xb8ecff,0xffde85,0xd6c1ff];
  const tone=new T.Color(),normal=new T.Vector3();
  for(let j=0;j<5;j++){
    const a=tau*j/5,x=1.083*cos(a),z=1.083*sin(a),id=(j+k)%3;
    const tilt=(j%2?.352:-.386);
    const vertex=(u,v,w,c)=>{
      xyz.push(x+u*cos(tilt)-v*sin(tilt),v*cos(tilt)+u*sin(tilt),z+w);
      normals.push(normal.x*cos(tilt)-normal.y*sin(tilt),normal.y*cos(tilt)+normal.x*sin(tilt),normal.z);
      tone.setHex(c);colours.push(tone.r,tone.g,tone.b);
    };
    for(let b=0;b<row.length-1;b++){
      const base=xyz.length/3,c=b===2||b===4||b===6?trims[id]:pigments[id];
      for(const v of [row[b],row[b+1]]){
        const d=Math.sqrt(1-v*v);
        for(let q=0;q<(d?n:1);q++){
          normal.set(d*sin(tau*q/n),v,d*cos(tau*q/n));
          vertex(.344*normal.x,.344*v,.344*normal.z,c);
        }
      }
      const top=base+(b?n:1);
      for(let q=0;q<n;q++){
        const t=(q+1)%n;
        if(b)indices.push(base+q,base+t,top+(b===row.length-2?0:q));
        if(b<row.length-2)indices.push(base+(b?t:0),top+t,top+q);
      }
    }
    normal.set(0,1,0);
    const base=xyz.length/3;
    for(let q=0;q<20;q++){
      const b=tau*q/20,t=base+q*2,l=base+(q+1)%20*2;
      for(const r of [.39,.501])vertex(r*sin(b),0,r*cos(b),cream);
      indices.push(t,t+1,l,l,t+1,l+1);
    }
  }
  const geometry=new T.BufferGeometry();
  for(const [key,values] of [['position',xyz],['color',colours],['normal',normals]])
    geometry.setAttribute(key,new T.Float32BufferAttribute(values,3));
  geometry.setIndex(indices);
  const mat=localMaterial(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  mat.defines={KEEP_GOLD:1};
  const samples=new T.Mesh(geometry,mat);
  samples.userData.airborne=true;
  parent.add(samples);
}

// Twin canopy showcases in the front wings. The planets clear the
// poles, with daylight between the canopy and the upper orbit.
export function cabinets(room){
  const rotors=[],shadows=[];
  for(const s of sides){
    const x=s*8.399,z=7.424,root=group(room,x,0,z),f=new Figure(root),light=new Figure(root);
    root.name='Planet carousel';
    turning(f,0,.082,0,1.773,[[.206,1.798,ink],[.261,1.798,gold],[.581,1.668,teal],
      [.641,1.733,cream],[.718,1.663,gold],[.718,0,lapis]],24);
    drum(f,teal,0,.734,0,.146,3.739,.217,16);
    for(const k of [0,1]){
      const y=.829+1.574*k;
      drum(f,gold,0,y,0,1.629,.063,1.613,28);
      drum(f,blue,0,y+.063,0,1.613,.093,1.563,28);
      const rotor=group(root,0,y+.788,0);
      shelf(rotor,k);
      rotors.push({rotor,rate:s*(k?-.218:.203)});
    }
    for(let j=0;j<16;j++){
      const a=tau*j/16,point=(u,y,r)=>[r*sin(a+u*PI/8),y,r*cos(a+u*PI/8)];
      if(j%4===0)f.rod(gold,point(0,.711,1.74),point(0,4.042,1.74),.047);
      for(let n=0;n<4;n++){
        const u=n/4,v=(n+1)/4,edge=k=>point(k,4.083-.241*sin(PI*k),2.003);
        const top=point(0,5.084,0),p=point(u,4.249,2),q=point(v,4.249,2);
        const c=j%2?cream:s<0?blue:teal;
        f.tri(c,top,p,q);f.tri(c,p,q,edge(u));f.tri(c,q,edge(u),edge(v));
      }
      oval(light,bulb,...point(.5,4.089,2.012),.057,.057,.057,7,4);
    }
    drum(f,gold,0,4.935,0,.239,.251,.114,14);cast(f);cast(light,true);
    shadows.push([x,z,2.673,2.534,.779]);
  }
  floorShade(room,.094,shadows);
  return t=>{for(const {rotor,rate} of rotors)rotor.rotation.y=rate*t;};
}

// High-level dispatch line. Curves are sampled by distance, not point
// index, so loads keep their velocity through the return bends.
export function dispatch(root,origin){
  const path=new T.CatmullRomCurve3([[origin[0],6.342,origin[1]],[6.058,6.767,3.811],[8.355,6.798,5.46],
    [9.257,6.946,7.667],[8.192,7.101,9.127],[3.997,7.538,8.379],[0,7.236,7.458],
    [-4.67,7.356,8.416],[-8.211,7.104,9.103],[-9.68,6.404,7.546],[-8.372,6.144,5.396],
    [-5.872,6.876,3.653],[-4.263,7.32,1.239],[-4.663,7.759,-2.361],
    [0,8.34,-4.278],[4.532,7.851,-2.913],[5.569,7.096,-.879]].map(p=>new T.Vector3(...p)),true);
  const f=new Figure(root),track=path.getSpacedPoints(128);
  for(let i=1;i<track.length;i++){
    const p=track[i],q=track[i-1],at=(p,h)=>[p.x,p.y+h,p.z];
    f.rod(i%8?bronze:cream,at(q,1.004),at(p,1.004),.072,.072,7);
    if(i%8===4){
      f.rod(gold,at(p,1.051),at(p,10.794-p.y),.033);
      f.rod(ink,at(p,.971),at(p,1.178),.133,.136,10);
    }
  }
  cast(f);
  // All cars have the same suction bell. The three nested barrels stay
  // in the loading bay and couple to whichever car is at the detent.
  const carriers=[];
  const seat=r=>Math.sqrt(r*r-Math.min(.274,r*.43)**2);
  const lip=.404,first=path.getPointAt(0),home=first.y+lip;
  for(let i=0;i<7;i++){
    const car=group(root),hook=new Figure(car);
    car.name='Sky carrier';
    drum(hook,teal,0,.824,0,.142,.184,.172,14);
    drum(hook,gold,0,.872,0,.169,.064,.169,14);
    cast(hook);
    const cup=group(car,0,lip,0),bell=new Figure(cup);
    cup.name='Vacuum cup';
    // Compliant double-lip gasket, flared mouth, collar and neck.
    turning(bell,0,0,0,.274,[[.014,.354,ink],[.072,.355,ink],[.087,.362,gold],
      [.133,.347,gold],[.233,.205,teal],[.263,.211,cream],[.308,.195,blue],
      [.332,.226,gold],[.395,.214,bronze],[.412,.137,teal],[.489,.111,gold]],20);
    cast(bell);
    const cargo=swirls(planet(car,.438,i%3));
    carriers.push({car,cup,cargo,size:.438});
  }
  const boom=group(root,first.x,home,first.z),pipes=[];
  boom.name='Vacuum hoist';
  for(let j=0;j<3;j++){
    const sleeve=group(boom),barrel=new Figure(sleeve);
    const r=.181-.036*j;
    turning(barrel,0,0,0,r,[[.071,r,gold],[.091,r-.015,bronze],[.911,r-.015,j%2?cream:teal],
      [.928,r,gold],[1,r,gold]],14);
    cast(barrel);pipes.push(sleeve);
  }
  const lamp=group(boom),band=new Figure(lamp);
  lamp.name='Vacuum seal';
  turning(band,0,.251,0,.221,[[.073,.224,0x97ffec]],20);cast(band,true);
  const at=new T.Vector3();
  let indexed=false,attached=false;
  return (dt,mode,t,ball,info)=>{
    if(!mode&&indexed){
      carriers.unshift(carriers.pop());
      indexed=false;attached=false;
    }
    const advance=mode?ease(t,pickup.depart,1):0;
    if(advance===1)indexed=true;
    const sealed=mode&&t>=pickup.contact;
    const reach=mode?ease(t,pickup.descend,pickup.contact)-ease(t,pickup.hoist,pickup.loaded):0;
    // The workpiece stays on the bed until the seal is complete. From
    // then on the cup, not a free trajectory, drives the centre height.
    const contact=rimHeight+info.radius+seat(info.radius);
    const drop=reach*(home-contact);
    const squeeze=mode?ease(t,pickup.contact-.024,.528)-ease(t,.561,.632):0;
    const socket=1-.176*squeeze;
    const extension=drop+.424*(1-socket);
    boom.visible=extension>.0001;
    for(const [j,sleeve] of pipes.entries()){
      sleeve.position.y=.43-extension*(j+1)/3;
      sleeve.scale.y=extension/3+.017;
    }
    lamp.visible=sealed&&t<pickup.loaded;
    lamp.position.y=-drop-.047*squeeze;
    const load=carriers[0];
    // Keep the original full-detail mesh and ring all the way up and
    // around the bend. Only then hand the load to the smaller stock mesh.
    if(mode&&t>=pickup.transfer&&!attached){
      load.size=info.radius;
      load.cargo.paint(info.choice);
      load.cargo.g.rotation.copy(ball.g.rotation);
      load.cargo.body.rotation.copy(ball.body.rotation);
      load.cargo.disc.rotation.x=.25;
      attached=true;
    }
    for(let j=0;j<carriers.length;j++){
      const unit=carriers[j],{car,cargo,cup}=unit;
      path.getPointAt((j+advance)/carriers.length,at);
      car.position.copy(at);
      cup.position.y=lip-(j?0:drop);
      if(j===0&&sealed&&!attached){
        ball.g.position.set(at.x-origin[0],at.y+cup.position.y-seat(info.radius),at.z-origin[1]);
      }
      cup.scale.y=j?1:socket;
      // Keep the product full-size throughout pickup and the journey to
      // the first cabinet. On the next cycle it joins the miniature stock.
      if(j===1&&advance===1)unit.size=.438;
      const size=j===1?lerp(unit.size,.438,ease(advance,0,.692)):unit.size;
      const scale=j===carriers.length-1?size*(1-ease(advance,0,.62)):size;
      const width=j===0&&!attached?1:Math.min(1,size*.43/.274);
      cup.scale.x=cup.scale.z=width;
      cargo.g.visible=(j!==0||attached)&&scale>.001;
      cargo.g.scale.setScalar(scale);
      cargo.g.position.y=lip-seat(scale);
      if(j!==0)cargo.body.rotation.y+=dt*.481;
    }
  };
}
