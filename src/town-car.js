import * as T from '../vendor/three.module.min.js';
import {Coach,clearGlass,turn} from './garage.js?v=54';
import {smoothCorners} from './coat.js?v=42.5';
import {mobile} from './mobile.js?v=43.6';
import {mergeVertices} from '../vendor/BufferGeometryUtils.js';

// One two-door saloon. Forward is -Z, as on the player cars. Keep the
// daylight opening, the painted returns and the fitting test on one profile.
export const paints=[
  ['Lagoon',0x197f81],['Poppy',0xda463a],['Honey',0xf0ab31],
  ['Marine',0x315986],['Pistachio',0x86baa0],['Morello',0x94354d]
];
const ivory=0xffefcb,ink=0x1c2a39,steel=0x81959d,chrome=0xd4e2de,bright=0xf8f8ed,
  tyre=0x242733,warm=0xffedaa,red=0xb91d35,amber=0xff8f21,slate=0x394c5a;
const {sin,cos,PI}=Math,sides=[-1,1];
const floor=.496,cut=.205;
// Height, width, length, centre. The bonnet is longer than the boot.
const glazing=[
  [.922,1.424,2.272,.158],
  [1.061,1.401,2.154,.186],
  [1.392,1.322,1.92,.22],
  [1.51,1.267,1.804,.232],
  [1.548,1.226,1.748,.235]
];
const well=[floor,1.164,2.078,.168];

function strip(m,c,a,b){
  for(let i=1;i<a.length;i++){
    m.tri(c,a[i-1],b[i-1],b[i]);
    m.tri(c,a[i-1],b[i],a[i]);
  }
}
function cap(m,c,row,flip=false){
  for(let i=1;i<row.length-1;i++)
    m.tri(c,row[0],row[flip?i:i+1],row[flip?i+1:i]);
}
// Four radiused corners, with the straight edges on the tangent.
function ring(y,w,d,z,rx,rz,steps=4){
  const x=w/2,b=d/2,row=[];
  for(const s of sides){
    for(let j=0;j<=steps;j++){
      const t=j*PI/(2*steps);
      row.push([s*(x-rx+rx*sin(t)),y,z-s*(b-rz+rz*cos(t))]);
    }
    for(let j=steps;j>=0;j--){
      const t=j*PI/(2*steps);
      row.push([s*(x-rx+rx*sin(t)),y,z+s*(b-rz+rz*cos(t))]);
    }
  }
  return row;
}
const postRadius=.06;
function section([y,w,d,z]){return ring(y,w,d,z,.154*w,postRadius*d);}

const axle=1.032,radius=.316,belt=.727;
function runningGear(m,paint,s,z){
  const wheel=(x,y,t)=>[s*x,radius+y,z+s*t];
  turn(m,mobile?14:16,[
    [.54,.286,tyre],[.57,radius,tyre],[.709,radius,tyre],[.747,.291,tyre],
    [.754,.202,tyre],[.767,.185,chrome],[.785,.145,ivory],[.794,.079,ivory]
  ],wheel);
  // The side skin actually stops at the wheel opening. Fold it back
  // over the tyre and line the well rather than laying a disc on a door.
  const n=mobile?10:12;
  const arc=(x,r)=>{
    const row=[];
    for(let j=0;j<=n;j++){
      const a=PI*(1-j/n);
      row.push([s*x,radius+r*sin(a),z+s*r*cos(a)]);
    }
    return row;
  };
  const outside=arc(.769,.391),round=arc(.796,.365),lip=arc(.791,.344),inside=arc(.53,.344);
  strip(m,paint,outside.map(([x,,t])=>[x,belt,t]),outside);
  strip(m,paint,outside,round);
  strip(m,paint,round,lip);
  strip(m,ink,lip,inside);
  cap(m,ink,inside);
}

// The lamp lip is part of the wing. The outer loop follows the original
// wing stations, the inner loop is circular. Zip the loops in angle order
// so the flatter areas below the light don't need extra body cross sections.
function headlight(m,paint,s,rows){
  const cx=.534,cy=.665;
  const panel=rows.map((row,j)=>{
    const [,y,z]=row[10];
    return [[s*[.318,.318,.318,.385,.402,.441][j],y,z],...row.slice(10,15).map(([x,y,z])=>[s*x,y,z])];
  });
  const edge=[...panel.map(a=>a[0]),...panel.at(-1).slice(1),
    ...panel.slice(0,-1).reverse().map(a=>a[5]),...panel[0].slice(1,5).reverse()];
  // Work clockwise on both wings, with consistent winding at the lip.
  if(s<0)edge.reverse();
  const n=mobile?16:20,step=2*PI/n;
  const circle=(r,z)=>Array.from({length:n},(_,i)=>{
    const a=-i*step;
    return [s*cx+r*cos(a),cy+r*sin(a),typeof z==='function'?z(sin(a),s*cos(a)):z];
  });
  const rim=circle(.175,(y,x)=>-1.608+.044*Math.max(0,y)**2+.044*Math.max(0,x)**2);
  // Unroll the rising bonnet for the angle calculation. Viewed head-on,
  // the edge near the screen is heavily foreshortened.
  const phase=([x,y,z])=>Math.round(-Math.atan2(y-cy+Math.max(z+1.57,0)*Math.max(0,y-.72)*5,x-s*cx)/step);
  for(let i=0;i<edge.length;i++){
    const a=edge[i],b=edge[(i+1)%edge.length];
    let j=(phase(a)+n)%n;
    const count=(phase(b)-j+2*n)%n;
    for(let k=0;k<Math.floor(count/2);k++,j++)m.tri(paint,rim[j%n],a,rim[(j+1)%n]);
    m.tri(paint,rim[j%n],a,b);
    for(let k=Math.floor(count/2);k<count;k++,j++)m.tri(paint,rim[j%n],b,rim[(j+1)%n]);
  }
  let last=rim;
  for(const [r,z,c] of [[.155,-1.617,paint],[.146,-1.626,chrome],[.123,-1.63,bright],
    [.111,-1.63,steel],[.096,-1.645,warm]]){
    const next=circle(r,z);
    m.join(c,next,last);last=next;
  }
  // One apex on a shallow lens lets the normal interpolation do the rest.
  const centre=[s*cx,cy,-1.663];
  for(let i=0;i<n;i++)m.tri(0xfffad2,centre,last[i],last[(i+1)%n]);
  return panel.map(a=>a[0]);
}

function lowerBody(m,paint){
  // Straight returns between the four wheel openings and the rounded ends.
  const ends=[[.264,1.467,3.061],[.316,1.538,3.148],[.574,1.538,3.211],[belt,1.538,3.178]];
  let last;
  // Between the sill and the scuttle, leave the two wings open.
  const noses=[];
  for(const [y,w,d] of ends){
    const row=ring(y,w,d,0,.225,d/2-1.423);
    if(last)for(const start of y===.316?[5,15]:[15]){
      const edge=a=>Array.from({length:10},(_,j)=>a[(start+j)%20]);
      strip(m,paint,edge(last),edge(row));
    }
    if(y>=.316)noses.push(row);
    last=row;
  }
  for(const row of [ring(.799,1.525,3.133,.004,.243,.183),
    ring(.864,1.483,2.994,.018,.25,.22),ring(.896,1.446,2.855,.042,.238,.255)]){
    // Run each front wing across the top of the lens. The crown
    // belongs above the lamp, not around the side of the car.
    const lip=row[10][2],right=row[14][0];
    const end=row[10][1]===.799?-1.407:row[10][1]===.864?-1.384:-1.319;
    for(let j=0;j<5;j++){
      const t=j/4,x=.478+(right-.478)*t,z=lip+(end-lip)*t*t;
      row[10+j]=[x,row[10][1],z];row[9-j]=[-x,row[10][1],z];
    }
    const back=a=>[...a.slice(14),...a.slice(0,6)];
    strip(m,paint,back(last),back(row));
    noses.push(row);last=row;
  }
  const [left,right]=sides.map(s=>headlight(m,paint,s,noses));
  for(let i=1;i<left.length;i++)strip(m,paint,[left[i-1],right[i-1]],[left[i],right[i]]);
  return last;
}

function body(m,paint){
  let prev=lowerBody(m,paint);
  const join=(c,row)=>{m.join(c,prev,row);prev=row;};
  // Split the bonnet at the same two stations as the wings.
  const scuttle=section([.916,1.428,2.292,.155]);
  const split=(a,x)=>[...a.slice(0,10),[-x,a[10][1],a[10][2]],[x,a[10][1],a[10][2]],...a.slice(10)];
  m.join(paint,split(prev,.441),split(scuttle,.342));prev=scuttle;
  const shoulder=m.xyz.length;
  // The wing is a continuous rolled panel, even at a steeper change
  // of slope than the separate chrome, glass and door returns.
  m.shapeNormals=({position,normal})=>{
    const part=a=>new T.BufferAttribute(a.array.subarray(0,shoulder),3);
    smoothCorners(part(position),part(normal),1,118);
  };
  join(paint,section(glazing[0]));
  join(paint,section([.922,1.358,2.196,.158]));
  join(slate,section(well));
  cap(m,ink,prev);
  m.box(ink,0,.24,0,1.06,.115,2.886);
  for(const s of sides){
    for(const end of sides)runningGear(m,paint,s,end*axle);
    const rail=(x,y)=>[-1,1].map(u=>[s*x,y,s*u*(axle-.391)]);
    strip(m,paint,rail(.724,.258),rail(.769,.316));
    strip(m,paint,rail(.769,.316),rail(.769,belt));
  }
  const seam=new T.Color(paint).multiplyScalar(.47).getHex();
  for(const s of sides){
    // Short front wing, a single long door and a small rear quarter window.
    for(const z of [-.599,.52]){
      const path=[[.77,.323,z],[.77,belt,z],[.764,.799,z],[.742,.864,z],[.724,.896,z],[.713,.922,z]];
      strip(m,seam,path.map(([x,y,t])=>[x*s,y,t]),path.map(([x,y,t])=>[x*s,y,t+.009]));
    }
    m.box(seam,.771*s,.325,-.035,.005,.009,1.122);
    m.box(steel,.771*s,.653,.345,.028,.041,.177);
    m.rod(chrome,[.8*s,.656,.253],[.8*s,.656,.432],.018,.018,7);
    for(const z of [.268,.417])m.box(chrome,.784*s,.655,z,.033,.026,.029);
    // The painted scuttle runs on into the bonnet. Narrow shut lines
    // leave the middle of the panel uninterrupted.
    const hood=[[.332,.924,-.978],[.333,.918,-.991],[.364,.898,-1.385],[.371,.866,-1.479],[.375,.8,-1.565]];
    strip(m,seam,hood.map(([x,y,z])=>[s*x,y,z]),hood.map(([x,y,z])=>[s*(x+.008),y,z]));
  }
}

function windows(parent,m,paint,far){
  const glass=new Coach(parent);
  // Divide the side into a door window and a quarter light. The A-post
  // moves aft as the screen rises. All four panes stop at the same lip.
  function row(profile,inset){
    const [y,w,d,z]=profile,base=section(profile),row=[],tints=[];
    const add=(p,c)=>{row.push(p);tints.push(c);};
    for(const s of sides){
      const k=s===-1?0:10;
      const p=(x,t)=>[s*x,y,z+s*t];
      const h=w/2,b=d*(.5-postRadius);
      const post=.52-z;
      for(let j=0;j<=4;j++)add(base[k+j],j>=3?paint:null);
      add(p(h,-b+.01+inset),paint);
      const t=s*post;
      add(p(h,t-.026-inset),null);
      add(p(h,t+.026+inset),paint);
      add(p(h,b-.01-inset),null);
      for(let j=5;j<10;j++)add(base[k+j],j<=7?paint:null);
    }
    return {row,tints};
  }
  let last;
  for(const [profile,inset,tint] of [
    [glazing[0],.032],[[.95,1.419,2.252,.163],.032,paint],[[.984,1.415,2.226,.169],0],
    [glazing[1],0],[glazing[2],0],[[1.459,1.291,1.854,.227],0],
    [glazing[3],.046],[glazing[4],.046,paint]
  ]){
    const {row:r,tints}=row(profile,inset);
    if(last)for(let i=0;i<r.length;i++){
      const j=(i+1)%r.length;
      const c=tint??tints[j];
      const surface=c==null?glass:m;
      surface.tri(c??0xffffff,last[i],r[i],r[j]);
      surface.tri(c??0xffffff,last[i],r[j],last[j]);
    }
    last=r;
  }
  const pane=glass.finish().children.at(-1);
  pane.name='Cabin glass';pane.material=clearGlass;
  const roof=section(glazing.at(-1));
  let prev=roof;
  for(const [y,w,d,z,c] of [
    [1.55,1.301,1.821,.235,steel],[1.568,1.301,1.821,.235,chrome],
    [1.615,1.244,1.759,.236,ivory],[1.657,1.01,1.462,.238,ivory],
    [1.672,.68,1.018,.238,ivory]
  ]){
    if(far&&(y===1.55||y===1.672))continue;
    // Use twice the corner samples on the exposed rim only.
    const band=ring(y,w,d,z,w*.166,d*.076,far||y>=1.657?4:8);
    if(prev.length===band.length)m.join(c,prev,band);
    else{
      const up=prev.length<band.length;
      const [inner,outer]=up?[prev,band]:[band,prev];
      const tri=(a,b,d)=>up?m.tri(c,a,b,d):m.tri(c,a,d,b);
      for(let i=0,j=0;i<inner.length;i++){
        const a=inner[i],b=inner[(i+1)%inner.length];
        if(i%5!==4){
          tri(a,outer[j],outer[j+1]);
          tri(a,outer[j+1],b);
          tri(b,outer[j+1],outer[j+2]);
          j+=2;
        }else{
          tri(a,outer[j],outer[(j+1)%outer.length]);
          tri(a,outer[(j+1)%outer.length],b);
          j++;
        }
      }
    }
    prev=band;
  }
  cap(m,ivory,prev);
  if(far)return;
  for(const s of sides){
    m.rod(steel,[.706*s,.879,-1.032],[.837*s,.99,-.993],.019,.015,6);
    turn(m,mobile?10:12,[[-1.022,.049,chrome],[-.968,.071,chrome],[-.968,.062,chrome],[-.961,.062,slate]],
      (z,x,y)=>[.834*s+x,.99+y,z]);
    const x=s*.232;
    m.rod(steel,[x+.101,.924,-.986],[x,.982,-.955],.008,.008,5);
    m.rod(ink,[x-.173,.972,-.96],[x+.144,.992,-.949],.008,.008,5);
  }
}

// Circular wings and inset lenses frame a shallow grille. The bumpers
// return around both corners, following the plan of the painted body.
function trim(m,paint){
  for(const s of sides){
    turn(m,mobile?6:8,[[-1.582,.05,chrome],[-1.61,.051,chrome],[-1.61,.042,chrome],[-1.633,.032,amber]],
      (z,x,y)=>[s*.567+x,.447+y,z],false);
    turn(m,8,[[1.534,.103,chrome],[1.605,.093,chrome],[1.613,.077,ink],
      [1.643,.068,red],[1.651,.052,0xe83235]],(z,x,y)=>[s*.563+x,.61+1.49*y,z],false);
    m.rod(warm,[.566*s,.54,1.638],[.566*s,.54,1.65],.034,.029,6);
    for(const end of sides)m.box(steel,.394*s,.34,1.612*end,.044,.149,.08);
  }
  for(const end of sides){
    let last;
    for(const [y,w,d,c] of [[.27,1.544,3.271,steel],[.295,1.601,3.315,chrome],
      [.358,1.609,3.324,chrome],[.377,1.561,3.273,bright]]){
      const r=ring(y,w,d,0,.222,d*.5-1.358);
      const half=Array.from({length:10},(_,j)=>r[((end>0?5:15)+j)%20]);
      if(last)strip(m,c,last,half);
      last=half;
    }
    for(const x of sides)m.box(ink,.398*x,.332,end*1.656,.072,.163,.07);
  }
  // A gently pinched grille and a tiny enamel diamond on the bonnet.
  turn(m,mobile?14:16,[[-1.56,1,chrome],[-1.618,.98,chrome],[-1.625,.875,bright],[-1.626,.855,ink]],
    (z,x,y)=>[.369*x,.559+.138*y,z],false);
  for(let i=-1;i<=1;i++){
    const w=i===0?.297:.255;
    m.box(steel,0,.559+i*.051,-1.631,2*w,.014,.015);
  }
  m.box(chrome,0,.559,-1.641,.032,.209,.02);
  for(const end of sides){
    turn(m,4,[[1.543,.066,chrome],[1.59,.065,chrome],[1.59,.046,chrome],
      [1.597,.046,ink],[1.597,.026,ink],[1.601,.026,amber]],(z,x,y)=>[x,.765+y,end*z],false);
  }
  m.box(chrome,0,.551,1.602,.459,.173,.047);
  m.box(ink,0,.551,1.631,.421,.14,.012);
  // Inlaid registration strokes, AP 26, in the same mesh as the body.
  const glyphs=[
    [[0,0,1,3,2,0],[.651,1.15,1.349,1.15]],[[0,0,0,3,1.7,3,1.7,1.5,.194,1.5]],
    [[0,3,1.7,3,1.7,1.5,0,1.5,0,0,1.7,0]],[[1.7,3,0,3,0,0,1.7,0,1.7,1.5,.194,1.5]]
  ];
  glyphs.forEach((glyph,i)=>{
    const start=[-.154,-.083,.039,.115][i];
    for(const path of glyph){
      const edge=j=>Math.atan2(path[j+3]-path[j+1],path[j+2]-path[j]);
      const l=[],r=[];
      for(let j=0;j<path.length;j+=2){
        const a=edge(Math.max(j-2,0)),b=edge(Math.min(j,path.length-4));
        const w=.005/(1+cos(a-b)),x=.026*path[j]+start,y=.026*path[j+1]+.512;
        const dx=w*(sin(a)+sin(b)),dy=-w*(cos(a)+cos(b));
        l.push([x+dx,y+dy,1.64]);r.push([x-dx,y-dy,1.64]);
      }
      strip(m,ivory,l,r);
    }
  });
  m.rod(chrome,[-.119,.679,1.604],[.119,.679,1.604],.017,.017,7);
}

// At map scale the chrome rings are subpixel. Preserve the window openings,
// wheelbase, lighting and paint but omit small fittings and panel returns.
function distant(m,paint){
  let prev=ring(.264,1.453,3.06,0,.213,.173);
  cap(m,ink,prev,true);
  for(const row of [ring(belt,1.509,3.187,0,.225,.185),
    ring(.873,1.477,2.977,.018,.252,.23),section(glazing[0])]){
    m.join(paint,prev,row);prev=row;
  }
  const inner=section(well);
  m.join(slate,prev,inner);cap(m,ink,inner);
  for(const s of sides){
    for(const z of [axle,-axle])
      turn(m,8,[[.54,radius,tyre],[.777,radius,tyre],[.785,.176,tyre],
        [.793,.167,ivory]],(x,y,t)=>[s*x,radius+y,z+s*t]);
    m.rod(warm,[s*.533,.665,-1.491],[s*.533,.665,-1.643],.169,.131,6);
    m.box(red,s*.563,.61,1.61,.152,.223,.079);
    m.box(chrome,0,.324,s*1.604,1.53,.096,.116);
  }
  turn(m,8,[[-1.587,1,chrome],[-1.622,.872,chrome],[-1.625,.846,ink]],
    (z,x,y)=>[.369*x,.559+.138*y,z]);
  m.box(ink,0,.551,1.612,.41,.142,.049);
}

// One small mask, instanced along the grade of each road. The four
// darker contacts follow the tyre positions in the same local frame.
export function roadShadow(){
  const w=32,h=64,pixels=new Uint8Array(w*h*4);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const x=Math.abs(2*(i+.5)/w-1),z=Math.abs(2*(j+.5)/h-1);
    const base=1-T.MathUtils.smoothstep(Math.hypot(x*x,z*z),.12,1);
    const patch=Math.max(0,1-((x-.65)*4.5)**2-((z-.54)*6.4)**2);
    pixels.set([255,255,255,Math.round(base*76+patch*patch*121)],4*(j*w+i));
  }
  const map=new T.DataTexture(pixels,w,h);
  map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true;
  const plane=new T.PlaneGeometry(2.06,3.84).rotateX(-PI/2).translate(0,.009,0);
  return new T.Mesh(plane,new T.MeshBasicMaterial({color:0x111427,map,transparent:true,
    depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
}

// Fit the standing cast once, including the curled tail and the top
// of the induction cap. Use the same fit in the inspection view.
export function fitDriver(seat,geometry){
  const {glazing,well,floor,cut}=seat,{boundingBox:box,attributes:{position:p}}=geometry;
  const centre=(box.max.z+box.min.z)*.5;
  function fits(size){
    for(let i=0;i<p.count;i++){
      const y=floor+size*p.getY(i),x=size*Math.abs(p.getX(i)),z=well[3]+size*(p.getZ(i)-centre);
      if(y>glazing.at(-1)[0]-.042)return false;
      let a=well,b=glazing[0];
      for(let j=1;y>b[0];j++){a=b;b=glazing[j];}
      const t=(y-a[0])/(b[0]-a[0]);
      const at=j=>a[j]+t*(b[j]-a[j]);
      const side=(x+.034)*2/at(1),end=(Math.abs(z-at(3))+.043)*2/at(2);
      if(side>1||end>1||side+end>2-cut)return false;
    }
    return true;
  }
  let size=1.06;
  while(size>.3&&!fits(size))size-=.005;
  return new T.Matrix4().makeScale(size,size,size).setPosition(0,floor,well[3]-size*centre);
}

// The opaque footwell hides the lower legs in the map model. Keep every
// triangle crossing the cut, with generous space below the bottom of the glass.
export function distantDriver(mesh,local){
  const g=mesh.geometry,p=g.attributes.position,indices=g.index.array;
  const limit=(glazing[0][0]-.14-local.elements[13])/local.elements[5],faces=[];
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i],b=indices[i+1],c=indices[i+2];
    if(Math.max(p.getY(a),p.getY(b),p.getY(c))>=limit)faces.push(a,b,c);
  }
  const visible=g.clone();
  visible.setIndex(faces);
  return new T.Mesh(mergeVertices(visible,1e-5),mesh.material);
}

function saloon(far){
  const car=new T.Group(),m=new Coach(car),paint=paints[0][1];
  if(far)distant(m,paint);
  else body(m,paint);
  windows(car,m,paint,far);
  if(!far)trim(m,paint);
  const shell=m.finish([paint]).children.at(-1);
  shell.geometry.computeBoundingBox();
  const {min,max}=shell.geometry.boundingBox;
  car.userData.height=max.y;
  car.userData.length=Math.max(-min.z,max.z);
  car.userData.width=Math.max(-min.x,max.x);
  car.userData.seat={floor,well,glazing,cut};
  return car;
}

// Build and smooth each shape once. Only the colour attribute differs
// between liveries. Keep the template out of the scene and mobile packing.
const templates=[];
export function townCar(index,far=false){
  const template=templates[+far]??=saloon(far);
  const [name,paint]=paints[index],car=template.clone();
  car.name='Saloon · '+name;
  const shell=car.children.at(-1),base=shell.geometry,g=new T.BufferGeometry();
  g.setIndex(base.index);
  g.setAttribute('position',base.attributes.position);
  g.setAttribute('normal',base.attributes.normal);
  g.setAttribute('paintMask',base.attributes.paintMask);
  const colours=base.attributes.color.clone(),c=new T.Color();
  const from=paints[0][1],line=c.setHex(from).multiplyScalar(.47).getHex();
  const enamel=new T.Color(paint),seam=enamel.clone().multiplyScalar(.47);
  if(index)for(let i=0;i<colours.count;i++){
    const code=c.fromBufferAttribute(colours,i).getHex();
    const to=code===from?enamel:code===line?seam:null;
    if(to)colours.setXYZ(i,to.r,to.g,to.b);
  }
  g.setAttribute('color',colours);
  g.boundingBox=base.boundingBox.clone();
  shell.geometry=g;
  return car;
}
