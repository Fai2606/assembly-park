import {bearHead} from './ursus.js?v=42.5';
import * as T from '../vendor/three.module.min.js';
import { performer } from './performers.js?v=42.5';
import {softenCoat} from './coat.js?v=42.5';
import { Figure } from './menagerie.js?v=43.6';

const {sin,cos,PI}=Math;
// Body shells share the same axles, propellers and dive planes.
const steel=0x879aa6,bright=0xe8eeeb,tin=0xbdc8cc,ruby=0xc4553f,
  warm=0xffedc1,slate=0x354558,red=0xd04a37,white=0xfff4da;

// Glass and framing share edges at every change in slope. Rows specify
// height, width, depth and fore/aft centre along the cabin.
const glazing=new T.MeshPhongMaterial({color:0x59b6ef,transparent:true,opacity:.255,
  specular:0xd8f5ff,shininess:55,depthWrite:false});
export const clearGlass=glazing.clone();
clearGlass.opacity=.137;
// Loft from the underside over the waist and down the inside of the doors.
// Only the lowest ring and footwell have caps, leaving the cabin open.
export function coachwork(frame,rows){
  let last;
  for(const [y,w,d,z,cut,color] of rows){
    const x=w/2,b=d/2,l=x*(1-cut),k=b*(1-cut);
    const ring=[[-l,b],[-x,k],[-x,-k],[-l,-b],[l,-b],[x,-k],[x,k],[l,b]]
      .map(([u,v])=>[u,y,z+v]);
    if(last)frame.join(color,last,ring);
    else for(let i=1;i<7;i++)frame.tri(color,ring[0],ring[i],ring[i+1]);
    last=ring;
  }
  for(let i=1;i<7;i++)frame.tri(0x23364a,last[0],last[i+1],last[i]);
}
export function cabin(frame,rows,cut,post,centre,panes=2,open=false){
  const glass=new Figure(frame.parent);
  let lower;
  for(const [y,w,d,z] of rows){
    const x=w/2,b=d/2,l=x*(1-cut),k=b*(1-cut);
    const trim=Math.min(.042,x*.069),ring=[],ink=[];
    const add=(u,v,color)=>{ring.push([u,y,z+v]);ink.push(color);};
    for(const sign of [-1,1]){
      // Both ends of each side need their own bevel. Omitting the far
      // corner would stretch one pane diagonally across the windscreen.
      const bevel=Math.min(trim*.78,(x-l)*.4),rise=bevel*b/x;
      add(sign*(l-trim),-sign*b,null);
      add(sign*l,-sign*b,post);
      add(sign*(l+bevel),-sign*(b-rise),post);
      add(sign*x,-sign*k,null);
      for(let j=1;j<panes;j++){
        const a=k*(2*j/panes-1);
        add(sign*x,sign*(a-trim),null);
        add(sign*x,sign*(a+trim),centre);
      }
      add(sign*x,sign*k,null);
      add(sign*(l+bevel),sign*(b-rise),null);
      add(sign*l,sign*b,post);
      add(sign*(l-trim),sign*b,post);
    }
    if(lower)for(let i=0;i<ring.length;i++){
      const j=(i+1)%ring.length,m=ink[j]===null?glass:frame;
      m.tri(ink[j]??0xffffff,lower[i],ring[i],ring[j]);
      m.tri(ink[j]??0xffffff,lower[i],ring[j],lower[j]);
    }
    lower=ring;
  }
  // A dark sill inside the glass separates the upholstery from the bonnet.
  const [floor,w,d,z]=rows[0];
  const x=w/2-.012,b=d/2-.012,l=x*(1-cut),k=b*(1-cut);
  const sill=[[-l,b],[-x,k],[-x,-k],[-l,-b],[l,-b],[x,-k],[x,k],[l,b]]
    .map(([u,v])=>[u,floor+.009,z+v]);
  if(!open)for(let i=1;i<7;i++)frame.tri(0x30445a,sill[0],sill[i+1],sill[i]);
  glass.finish();
  const pane=frame.parent.children.at(-1);
  pane.name='Cabin glass';pane.material=glazing;
  return pane;
}

export const bearCoats=[0x79513a,0xf2e5ce,0x50362b,0xe3a357,0x836766];

// Keep the fittings on the round bearings, independent of each body's wheelbase.
const polished=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,
  specular:0xdbe9f1,shininess:43});
function fitting(parent,name,height,z){
  const rotor=new T.Group();
  rotor.name=name;
  rotor.position.set(0,height,z);
  parent.add(rotor);
  return rotor;
}

export function radioDish(parent){
  const rotor=fitting(parent,'Radio dish',2.124,.074);
  const m=new Figure(rotor);
  m.rod(slate,[0,0,0],[0,.038,0],.218,.214,20);
  m.rod(tin,[0,.038,0],[0,.086,0],.21,.179,20);
  m.rod(steel,[0,.086,0],[0,.13,0],.132,.129,18);
  // One tapered mast sits on the turntable axis and meets the rear hub.
  m.rod(steel,[0,.107,0],[0,.46,.102],.076,.056,18);
  const tilt=.59,point=(r,a,d)=>{
    const y=r*sin(a);
    return [r*cos(a),.53+y*cos(tilt)+d*sin(tilt),y*sin(tilt)-d*cos(tilt)];
  };
  const ring=(r,d)=>Array.from({length:48},(_,i)=>point(r,i*PI/24,d));
  // The front is a shallow paraboloid. Roll the lip back into a darker,
  // ribbed shell so the dish reads from the chase camera as it turns.
  // Continuous colour on either side lets normals blend across the
  // profile rings. Keep the rolled lip separate from both surfaces.
  const face=0xd4dfe5;
  let last=ring(.038,0);
  for(const [r,d,c] of [[.16,.023,face],[.275,.068,face],[.36,.117,face],
    [.428,.165,face],[.443,.168,bright],[.448,.146,steel],
    [.364,.083,steel],[.267,.023,steel],[.105,-.054,steel]]){
    const row=ring(r,d);m.join(c,last,row);last=row;
  }
  m.rod(slate,point(0,0,-.13),point(0,0,.008),.097,.116,24);
  m.rod(tin,point(0,0,-.146),point(0,0,-.13),.078,.096,24);
  for(let j=0;j<12;j++){
    const a=PI*j/6;
    m.rod(tin,point(.099,a,-.053),point(.294,a,.036),.015,.011,5);
    m.rod(tin,point(.294,a,.036),point(.43,a,.134),.011,.007,5);
    if(j%4===1)m.rod(slate,point(.389,a,.136),point(.034,a,.369),.009,.008,6);
  }
  m.rod(steel,point(0,0,.288),point(0,0,.373),.072,.042,12);
  m.rod(bright,point(0,0,.37),point(0,0,.415),.047,.047,12);
  m.rod(ruby,point(0,0,.414),point(0,0,.441),.043,.029,12);
  m.finish().children.at(-1).material=polished;
  softenCoat(rotor,1);
  return rotor;
}

export function parasol(parent){
  const rotor=fitting(parent,'Striped parasol',2.3,-.048);
  const m=new Figure(rotor),cherry=0xd92937,canvas=0xfffae9;
  m.rod(steel,[0,0,0],[0,.041,0],.112,.099,16);
  m.rod(bright,[0,.041,0],[0,.076,0],.098,.06,16);
  m.rod(tin,[0,.076,0],[0,.657,0],.025,.021,12);
  m.rod(cherry,[0,.221,0],[0,.294,0],.045,.045,12);
  const panels=10;
  // Each panel bows out between its ribs and hangs slightly below the edge.
  for(let i=0;i<panels;i++){
    const point=(t,u,drop=0)=>{
      const a=(i+u)*2*PI/panels,r=.61*t;
      return [r*cos(a),.65-.255*t*t+.038*t*sin(PI*u)-drop,r*sin(a)];
    };
    const colour=i%2?canvas:cherry;
    for(let k=0;k<4;k++){
      const u=k/4,v=(k+1)/4;
      let a=point(0,u),b=a;
      for(let j=1;j<=5;j++){
        const c=point(j/5,u),d=point(j/5,v);
        m.tri(colour,a,c,d);
        if(j>1)m.tri(colour,a,d,b);
        a=c;b=d;
      }
      const hem=t=>point(1,t,.04+.093*sin(t*PI));
      m.tri(colour,a,hem(u),hem(v));m.tri(colour,a,hem(v),b);
    }
    m.rod(steel,[0,.26,0],point(.69,0,.008),.01,.008,5);
    for(let j=0;j<4;j++)m.rod(tin,point(j/4,0,.005),point((j+1)/4,0,.005),.008,.008,5);
    m.rod(bright,point(1,0,.018),point(1,0,.062),.013,.012,7);
  }
  m.rod(cherry,[0,.645,0],[0,.691,0],.057,.033,12);
  m.rod(bright,[0,.69,0],[0,.732,0],.023,.015,10);
  m.finish();
  return rotor;
}

// Pressed silver centre with a rolled bead and a ring of vent slots.
export function silverWheel(parent,side,tyre){
  const m=new Figure(parent);
  const disk=(c,x,y,r,q=r)=>m.rod(c,[side*x,0,0],[side*y,0,0],r,q,24);
  disk(tyre,-.147,.122,.373);
  disk(tyre,.122,.15,.373,.318);
  disk(tyre,.15,.155,.318,.27);
  disk(bright,.155,.166,.27,.26);
  disk(steel,.166,.172,.26,.238);
  disk(tin,.172,.177,.238,.193);
  for(let j=0;j<12;j++){
    const a=j*PI/6;
    m.rod(slate,[side*.175,.212*sin(a),.212*cos(a)],[side*.181,.212*sin(a),.212*cos(a)],.016,.016,8);
  }
  disk(slate,.177,.18,.19,.181);
  disk(bright,.18,.192,.181,.171);
  disk(steel,.192,.205,.171,.15);
  disk(tin,.205,.222,.15,.095);
  disk(bright,.222,.228,.095,.041);
  const mesh=m.finish().children.at(-1);
  mesh.name='Silver hubcap';mesh.material=polished;
  return mesh;
}

// Fixed upholstery, built into the body so it never turns with the pilot.
export function seat(f,y,z,w,h){
  // Open undersides are hidden by the sill. Build the contrast stitching
  // into the backrest instead of layering extra boxes onto each seat.
  const layer=(a,b,c,t)=>[[-a,b],[a,b],[a,c],[-a,c]].map(([x,d])=>[x*w,y+t*h,z+d*w]);
  const cap=(c,p)=>{f.tri(c,p[0],p[1],p[2]);f.tri(c,p[0],p[2],p[3]);};
  const cushion=layer(.5,-.37,.33,.17);
  f.join(0x41647a,layer(.5,-.37,.33,0),cushion);
  cap(0x6196a2,cushion);
  const back=layer(.48,.32,.47,.81),rim=layer(.415,.34,.48,.94);
  f.join(0x213956,layer(.5,.26,.44,0),back);
  f.join(0x72b5bc,back,rim);
  cap(warm,rim);
}

// Distant street traffic is instanced with a single mesh per species.
export function driver(kind){
  const rig=new T.Group(),detail=new Figure(rig),head=detail;
  rig.name=kind+' driver';
  let fur=bearCoats[1];
  if(kind==='Bear')bearHead(head,detail,fur,-.119,.542,-1.13);
  else{
    // Bake a park animal's head at the scale of the cabin. Keep the driver's
    // original profile and ears, including the sheep's forward neck offset.
    const {head:joint}=performer(new T.Group(),kind,1,2);
    const [size,y,colour]=kind==='pig'?[1.04,.44,0xe39983]:kind==='doe'?[1.32,.49,0xc49269]:[1.32,.54,0x423b35];
    fur=colour;
    const face=joint.children[0].children[0].geometry.attributes;
    const tint=new T.Color();
    for(let i=0;i<face.position.count;i++){
      const p=face.position;
      head.xyz.push(-size*p.getX(i),y+size*(p.getY(i)-joint.position.y),.074-size*(p.getZ(i)+joint.children[0].position.z));
      tint.fromBufferAttribute(face.color,i);head.rgb.push(tint.r,tint.g,tint.b);
    }
  }
  const coat=kind==='sheep'?0xfff9e8:fur;
  head.form(coat,0,0,.076,[[-.18,.65,.452],[.074,.715,.461],[.285,.436,.396]],.44);
  head.form(fur,0,0,.084,[[.14,.43,.332],[.36,kind==='Bear'?.64:.366,.398],[.56,kind==='Bear'?.445:.30,.34]],.45);
  if(kind==='Bear')head.form(fur,0,0,.162,[[.195,.58,.394],[.392,.594,.479],[.582,.486,.355],[.667,.282,.221]],.44);
  detail.rod(kind==='pig'?slate:red,[0,.175,.061],[0,.24,.061],.317,.292,10);
  for(const s of [-1,1]){
    head.rod(fur,[s*.247,.04,.04],[s*.32,.064,-.517],.139,.087,7);
    head.rod(kind==='Bear'?fur:0x342931,[s*.32,.065,-.482],[s*.338,.116,-.641],.095,.089,7);
    detail.rod(slate,[0,.08,-.625],[s*.345,.142,-.61],.031,.033,5);
  }
  // One continuous four-sided rim replaces twelve capped cylinders.
  const rim=(x,y,z)=>Array.from({length:12},(_,i)=>{
    const a=i*Math.PI/6;
    return [x*Math.cos(a),.08+y*Math.sin(a),-.625-.173*Math.sin(a)+z];
  });
  const rings=[rim(.385,.294,0),rim(.347,.256,.041),rim(.309,.218,0),rim(.347,.256,-.041)];
  rings.forEach((r,i)=>detail.join(0x251c23,r,rings[(i+1)%4]));
  detail.rod(slate,[0,.08,-.636],[0,-.16,-.91],.076,.048,6);
  detail.smooth=true;
  detail.finish();
  return rig;
}

// Both belts share a single instanced strip of moving pads. Distance is
// measured along two straights and two semicircles, including in reverse.
export function caterpillars(parent){
  const frame=new T.Group();parent.add(frame);frame.name='Comet tracks';
  const m=new Figure(frame),tyre=0x17273b;
  const r=.35,axle=.827,span=2*axle,arc=Math.PI*r,lap=2*(span+arc),count=32;
  const pos=new T.Object3D(),phase=[0,0];
  const pads=new T.InstancedMesh(new T.BoxGeometry(.354,.052,.108),
    new T.MeshLambertMaterial({color:0x405168}),count*2);
  pads.instanceMatrix.setUsage(T.DynamicDrawUsage);
  pads.frustumCulled=false;frame.add(pads);
  for(const s of [-1,1]){
    const section=(x,radius)=>{
      const points=[];
      for(const end of [-1,1])for(let i=0;i<=12;i++){
        const a=i*Math.PI/12;
        points.push([x*s,end*radius*Math.cos(a),end*(axle+radius*Math.sin(a))]);
      }
      return points;
    };
    const rim=section(.989,r);
    m.join(tyre,section(.675,r),rim);
    m.join(tyre,rim,section(.989,r-.073));
    m.join(slate,section(.989,r-.073),section(.943,r-.073));
    m.block(tyre,s*.806,0,0,.262,.539,1.715,.24);
    for(const z of [-axle,-axle/3,axle/3,axle]){
      for(const [x,u,c] of [[.948,.275,tyre],[.969,.215,white],[.98,.159,red],[.996,.068,steel]])
        m.rod(c,[s*(x-(c===tyre?.28:.024)),0,z],[s*x,0,z],u,u,12);
    }
  }
  m.finish();
  return (dt,amount,speed,steer)=>{
    frame.position.y=.376+.165*amount;
    frame.scale.set(1-.16*amount,1-.32*amount,1-.13*amount);
    for(let i=0;i<2;i++){
      const s=i?1:-1;
      phase[i]=(phase[i]+dt*speed*(1-steer*s*.19)*(1-amount)+lap)%lap;
      for(let j=0;j<count;j++){
        const d=(phase[i]+j*lap/count)%lap,side=d<span+arc?1:-1;
        const t=d%(span+arc),a=Math.max(0,t-span)/r;
        const z=t<span?t-axle:axle+r*Math.sin(a);
        pos.position.set(s*.832,-side*r*Math.cos(a),side*z);
        pos.rotation.x=-a;
        pos.updateMatrix();pads.setMatrixAt(i*count+j,pos.matrix);
      }
    }
    pads.instanceMatrix.needsUpdate=true;
  };
}

export function comet(parent,roof=parent) {
  const m=new Figure(parent);
  coachwork(m,[
    [.29,1.18,2.21,0,.4,slate],[.46,1.52,2.67,-.05,.48,white],
    [.67,1.64,2.90,-.16,.57,white],[.79,1.64,2.90,-.16,.57,red],
    [.98,1.54,2.45,-.02,.43,white],[1.06,1.342,2.092,-.011,.42,white],
    [1.06,1.26,2.02,-.011,.32,slate],[.58,1.18,1.92,.01,.29,0x23364a]]);
  const canopy=new Figure(roof);
  cabin(canopy,[[1.06,1.342,2.092,-.011],[1.55,1.314,1.91,.002],[1.816,1.182,1.742,.016],
    [1.989,.97,1.416,.034],[2.094,.566,.84,.025]],.42,white,white,1,true).material=clearGlass;

  canopy.form(white,0,2.094,.025,[[0,.566,.84],[.028,.466,.735]],.46);canopy.finish();
  for(const s of [-1,1]){
    const x=.726*s;
    m.rod(white,[x,.703,-1.121],[x,.703,1.047],.174,.239,12);
    m.rod(red,[x,.703,-1.344],[x,.703,-1.106],.023,.181,12);
    // The swept fin seats on top of the white pod, ahead of its red nozzle.
    m.form(red,x,.894,.417,[[0,.184,1.042],[.084,.19,1.024,.021],[.8,.143,.446,.381],[1.019,.108,.26,.453,0,white]],.12);
    m.rod(red,[x,.698,.957],[x,.698,1.284],.243,.186,14);
    m.rod(slate,[x,.698,1.28],[x,.698,1.333],.169,.176,14);
    m.rod(warm,[x,.698,1.331],[x,.698,1.36],.115,.108,14);
    m.rod(red,[.854*s,.796,-.632],[.899*s,.737,.586],.051);
  }
  for(const [r,z,c] of [[.45,1.36,slate],[.383,1.389,tin],[.313,1.424,red],[.266,1.44,slate],[.176,1.448,0xf49338],[.11,1.465,warm]])
    m.rod(c,[0,.697,z-.15],[0,.697,z],r,r,18);
  m.finish();
}

// The Isetta's wide single front door, wraparound glass and tapering tail
// follow one continuous set of sections. +Z is aft.
export function isetta(parent,roof=parent){
  const f=new Figure(parent),glass=new Figure(roof),canopy=new Figure(roof),silver=0xbac6ce,pearl=0xeaf1f1,trim=0x344652;
  f.smooth=glass.smooth=canopy.smooth=true;
  // Insert narrow strips at each pillar, sharing both edges with the panes.
  const half=[0,1,2,3,3.75,4.12,5,6,7,8,8.18,9,10,11,11.91,12.53,13,14,15,16];
  const angles=half.concat(half.slice(1,-1).reverse().map(i=>32-i));
  const curve=v=>Math.sign(v)*Math.abs(v)**.75;
  const ring=([y,w,front,back])=>angles.map(i=>{
    const a=i*Math.PI/16,t=-curve(Math.cos(a));
    return [w*curve(Math.sin(a))*(1-.17*Math.max(0,t)**2),y,(back-front+(back+front)*t)/2];
  });
  const cap=(row,c,top=true)=>{
    const target=top?canopy:f;
    for(let i=0;i<row.length;i++){
      const a=row[i],b=row[(i+1)%row.length];
      target.tri(c,[0,a[1],0],top?b:a,top?a:b);
    }
  };
  const hull=[[.31,.555,1.196,1.027],[.406,.676,1.328,1.178],
    [.627,.782,1.398,1.285],[.853,.813,1.381,1.292],[1.036,.798,1.314,1.24],
    [1.138,.779,1.259,1.186],[1.168,.78,1.243,1.168]].map(ring);
  cap(hull[0],trim,false);
  for(let i=1;i<hull.length;i++)f.join(i===6?pearl:silver,hull[i-1],hull[i]);
  let last=hull.at(-1);
  const lip=ring([1.168,.741,1.20,1.124]),floor=ring([.685,.651,1.12,1.07]);
  f.join(trim,last,lip);f.join(slate,lip,floor);cap(floor,trim);
  for(const profile of [[1.435,.765,1.164,1.105],[1.755,.725,1.059,.968],
    [2.012,.671,.894,.788],[2.143,.636,.793,.672]]){
    const row=ring(profile);
    for(let i=0;i<row.length;i++){
      const j=(i+1)%row.length;
      const mid=(angles[i]+(angles[j]||32))/2,side=Math.min(mid,32-mid);
      const post=(side>3.75&&side<4.12)||(side>8&&side<8.18)||(side>11.91&&side<12.53);
      const mesh=post?canopy:glass,c=post?pearl:0xffffff;
      mesh.tri(c,last[i],row[i],row[j]);
      mesh.tri(c,last[i],row[j],last[j]);
    }
    last=row;
  }
  for(const profile of [[2.182,.652,.815,.693],[2.248,.593,.734,.622],
    [2.285,.493,.575,.474],[2.304,.478,.555,.45]]){
    const row=ring(profile);
    canopy.join(profile[0]>2.29?trim:silver,last,row);last=row;
  }
  cap(last,trim);canopy.finish();
  glass.finish();
  const pane=roof.children.at(-1);
  pane.name='Cabin glass';pane.material=clearGlass;

  // Rolled mudguards wrap the front tyres. The narrow rear axle tucks
  // under the body, leaving a distinctive pear-shaped plan view.
  for(const s of [-1,1]){
    const arch=(x,r)=>Array.from({length:15},(_,i)=>{
      const a=i*Math.PI/14;
      return [x*s,.376+r*Math.sin(a),-.751+s*r*Math.cos(a)];
    });
    let prev=arch(.993,.399);
    for(const [width,radius] of [[1,.44],[.951,.485],[.85,.527],[.53,.531]]){
      const band=arch(width,radius);
      for(let j=0;j<14;j++){
        f.tri(silver,prev[j],band[j],band[j+1]);
        f.tri(silver,prev[j],band[j+1],prev[j+1]);
      }
      prev=band;
    }
    const lamp=(z,u,r,d,c)=>f.rod(c,[.825*s,1.055,z],[.825*s,1.055,u],r,d,14);
    f.rod(silver,[s*.658,1.028,-.68],[s*.82,1.055,-.746],.109,.12,10);
    lamp(-.636,-.811,.042,.159,silver);lamp(-.811,-.951,.159,.17,silver);
    lamp(-.951,-1.009,.18,.162,bright);lamp(-1.009,-1.044,.139,.091,warm);
    // Trace the shut line from the base of the windscreen to the bumper.
    const seam=hull.map(row=>row[s>0?4:row.length-4]);
    for(let i=2;i<seam.length;i++)f.rod(steel,seam[i-1],seam[i],.012,.012,5);
    for(const k of [-1,1]){
      const edge=hull[1],at=j=>{
        const [x,,z]=edge[(j+edge.length)%edge.length];
        return [x*1.09,.435,z*1.078];
      };
      for(let i=0;i<5;i++){
        const j=(k>0?19:0)+s*i;
        f.rod(bright,at(j),at(j+s),.04,.04,7);
      }
      f.rod(steel,[s*.4,.434,k*1.092],[s*.4,.434,k*(k>0?1.211:1.361)],.037);
    }
    f.rod(bright,[s*.526,.716,1.029],[s*.556,.716,1.115],.112,.107,12);
    f.rod(ruby,[s*.556,.716,1.115],[s*.56,.716,1.155],.086,.063,12);
    for(let j=0;j<4;j++)f.rod(trim,[s*.072,.833+.057*j,1.296-j*.012],
      [s*.351,.833+.057*j,1.251-j*.012],.016,.016,6);
  }
  f.rod(bright,[-.425,1.036,-1.251],[-.213,1.036,-1.317],.027);
  const wiper=new Figure(roof);
  wiper.rod(steel,[.445,1.174,-1.147],[-.174,1.247,-1.228],.015);
  wiper.rod(trim,[-.315,1.225,-1.211],[.116,1.278,-1.211],.014);wiper.finish();
  f.rod(bright,[0,.967,-1.337],[0,.967,-1.369],.068,.068,14);
  f.rod(0x276298,[0,.967,-1.369],[0,.967,-1.374],.048,.048,12);
  for(const [k,z] of [[-1,-1.393],[1,1.284]]){
    f.block(slate,0,.637,z,.47,.166,.039,.17);
    f.box(white,0,.637,z+.024*k,.311,.061,.018);
  }
  f.finish();
  parent.children.at(-1).material=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,
    specular:0x56616a,shininess:32});
}
