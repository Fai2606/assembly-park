import * as T from '../vendor/three.module.min.js';
import { performer } from './performers.js?v=54';
import {mergeVertices} from '../vendor/BufferGeometryUtils.js';
import {smoothCorners} from './coat.js?v=42.5';
import { Figure } from './menagerie.js?v=54';
import {mobile} from './mobile.js?v=43.6';

const {sin,cos,PI}=Math;
// All three body shells use the same reference frame.
const steel=0x879aa6,bright=0xe8eeeb,tin=0xbdc8cc,ruby=0xc4553f,
  warm=0xffedc1,slate=0x354558,red=0xd04a37,white=0xfff4da;

// Glass and framing share edges at every change in slope. Rows specify
// height, width, depth and fore/aft centre along the cabin.
const glazing=new T.MeshPhongMaterial({color:0x59b6ef,transparent:true,opacity:.255,
  specular:0xd8f5ff,shininess:55,depthWrite:false});
export const clearGlass=glazing.clone();
clearGlass.opacity=.137;

// A mask shared by every livery keeps tyres and interior trim matte,
// even on the street car where the wheels are part of the same mesh.
const enamel=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,
  specular:0x889198,shininess:24});
enamel.name='Coach enamel';
enamel.customProgramCacheKey=()=>'coach-enamel';
enamel.onBeforeCompile=shader=>{
  shader.vertexShader='attribute float paintMask; varying float vPaintMask;\n'+
    shader.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\n vPaintMask = paintMask;');
  shader.fragmentShader='varying float vPaintMask;\n'+shader.fragmentShader.replace(
    '#include <specularmap_fragment>','#include <specularmap_fragment>\n specularStrength *= vPaintMask;');
};

// A vehicle gets one finish pass, before paint slots and shared instances
// are recorded. Leave sharp shut lines and cylinder caps flat. Join the
// normals across two-tone paint, keeping separate colours for resprays.
export class Coach extends Figure {
  finish(paints){
    const root=super.finish(null,{weld:false}),mesh=root.children.at(-1);
    const g=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry;
    if(g!==mesh.geometry)g.computeVertexNormals();
    smoothCorners(g.attributes.position,g.attributes.normal,1,58);
    mesh.geometry=mergeVertices(g,1e-5);
    if(paints){
      const {color}=mesh.geometry.attributes,sample=new T.Color();
      const mask=new Uint8Array(color.count);
      for(let i=0;i<mask.length;i++)if(paints.includes(sample.fromBufferAttribute(color,i).getHex()))mask[i]=255;
      mesh.geometry.setAttribute('paintMask',new T.BufferAttribute(mask,1,true));
      mesh.material=enamel;
    }
    return root;
  }
  form(color,x,y,z,rows,cut=.24,cap=color){
    if(rows[0][1]<.45||rows[0][2]<.4)return super.form(color,x,y,z,rows,cut,cap);
    loft(this,rows.map(([h,w,d,offset=0,dx=0,tint=color])=>[y+h,w,d,z+offset,cut,tint,x+dx]),cap);
  }
}

// A surface of revolution with two end caps. Adjacent colours meet at
// shared rings, so lenses, rims and wheel centres need no stacked discs.
export function turn(m,n,rows,point,capStart=true){
  let prev;
  for(const [offset,r,c] of rows){
    const ring=Array.from({length:n},(_,i)=>{
      const a=i*2*PI/n;
      return point(offset,r*cos(a),r*sin(a));
    });
    if(prev)m.join(c,prev,ring);
    else if(capStart)for(let i=1;i<n-1;i++)m.tri(c,ring[0],ring[i],ring[i+1]);
    prev=ring;
  }
  for(let i=1;i<n-1;i++)m.tri(rows.at(-1)[2],prev[0],prev[i+1],prev[i]);
}

// Carve the wheel travel out of the outside skin before it is welded.
// The arch and the clipping planes use the same polygon. Steering can then
// expose the inside of the wheel opening instead of slicing off a hubcap.
export function wheelWells(m,axles,stretch,back,rim,radius,paint,inner=.496,top=.376){
  const dark=0x223144,segments=16;
  const openings=[];
  for(const side of [-1,1])for(const axle of axles){
    const arc=Array.from({length:segments+1},(_,i)=>{
      const a=i*PI/segments;
      return [top+radius*sin(a),axle-radius*cos(a)/stretch];
    });
    const planes=[p=>side*p[0]-inner,p=>p[2]-arc[0][1],p=>arc.at(-1)[1]-p[2]];
    for(let i=1;i<arc.length;i++){
      const [y,z]=arc[i-1],[yy,zz]=arc[i];
      planes.push(p=>(p[2]-z)*(yy-y)-(p[1]-y)*(zz-z));
    }
    openings.push({side,axle,planes});
    const section=(x,r)=>{
      const a=arc.map(([y,z])=>[side*x,top+(y-top)*r/radius,axle+(z-axle)*r/radius]);
      return [[x*side,.26,a[0][2]],...a,[x*side,.26,a.at(-1)[2]]];
    };
    let prev=section(inner,radius);
    for(let i=2;i<prev.length;i++)m.tri(dark,prev[0],prev[i-1],prev[i]);
    for(const [x,r,c] of [[rim,radius,dark],...back.map(([x,r])=>[x,r,paint])]){
      const row=section(x,r);
      for(let i=1;i<row.length;i++){
        m.tri(c,prev[i-1],row[i-1],row[i]);m.tri(c,prev[i-1],row[i],prev[i]);
      }
      prev=row;
    }
  }
  const panel=Object.create(m);
  panel.tri=(c,a,b,d)=>{
    const polys=[[a,b,d]];
    for(const {side,axle,planes} of openings){
      if(Math.min(a[1],b[1],d[1])>top+radius||Math.max(side*a[0],side*b[0],side*d[0])<inner||
        Math.min(a[2],b[2],d[2])>axle+radius/stretch||Math.max(a[2],b[2],d[2])<axle-radius/stretch)continue;
      for(const source of polys.splice(0)){
        if(planes.some(f=>source.every(p=>f(p)<0))){polys.push(source);continue;}
        let pending=source;
        for(const distance of planes){
          const keep=[],rest=[];
          for(let i=0;i<pending.length;i++){
            const u=pending[i],v=pending[(i+1)%pending.length],du=distance(u),dv=distance(v);
            (du<0?keep:rest).push(u);
            if((du<0)!==(dv<0)){
              const p=u.map((x,k)=>x+(v[k]-x)*du/(du-dv));
              keep.push(p);rest.push(p);
            }
          }
          if(keep.length>=3)polys.push(keep);
          if(rest.length<3)break;
          pending=rest;
        }
      }
    }
    for(const poly of polys)for(let i=2;i<poly.length;i++)m.tri(c,poly[0],poly[i-1],poly[i]);
  };
  return panel;
}

// A quarter round with short tangent flats. Use the same stations for
// the body, glazing, pillars and roof to keep the seams watertight.
const corner=[0,.14,.31,.5,.69,.86,1];
function section(w,d,cut){
  const x=w/2,b=d/2,f=t=>t*t;
  return corner.map(t=>[x*(1-cut*f(1-t)),b*(1-cut*f(t))]);
}
function loft(frame,rows,cap){
  let last;
  for(const [y,w,d,z,cut,color,x=0] of rows){
    const arc=section(w,d,cut),ring=[];
    for(const s of [-1,1]){
      for(const [u,v] of arc)ring.push([x+s*u,y,z-s*v]);
      for(let i=arc.length-1;i>=0;i--)ring.push([x+s*arc[i][0],y,z+s*arc[i][1]]);
    }
    if(last)frame.join(color,last,ring);
    else for(let i=1;i<ring.length-1;i++)frame.tri(color,ring[0],ring[i],ring[i+1]);
    last=ring;
  }
  for(let i=1;i<last.length-1;i++)frame.tri(cap,last[0],last[i+1],last[i]);
}
// Return down the inside of the doors. Only the underside and footwell
// have caps, leaving the cabin open.
export function coachwork(frame,rows){loft(frame,rows,0x23364a);}
export function cabin(frame,rows,cut,post,centre,panes=2,open=false){
  const glass=new Coach(frame.parent);
  let lower;
  for(const [y,w,d,z] of rows){
    const arc=section(w,d,cut),l=arc[0][0],[x,k]=arc.at(-1);
    const trim=Math.min(.042,x*.069),ring=[],ink=[];
    const add=(u,v,color)=>{ring.push([u,y,z+v]);ink.push(color);};
    for(const sign of [-1,1]){
      add(sign*(l-trim),-sign*d/2,null);
      for(let i=0;i<arc.length;i++)add(sign*arc[i][0],-sign*arc[i][1],i<2?post:null);
      for(let j=1;j<panes;j++){
        const a=k*(2*j/panes-1);
        add(sign*x,sign*(a-trim),null);
        add(sign*x,sign*(a+trim),centre);
      }
      for(let i=arc.length-1;i>=0;i--)add(sign*arc[i][0],sign*arc[i][1],i===0?post:null);
      add(sign*(l-trim),sign*d/2,post);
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

// The two sides share one set of painted vertices. Mount the planes in
// car space so that changing a wheelbase never stretches a round float.
function outriggers(root){
  const blue=0x1c60b9,gold=0xffe047,porcelain=0xfffbee;
  const bridge=new Coach(root);
  turn(bridge,14,[[0,.411,blue],[.119,.409,blue],[.55,.316,blue],[.743,.28,blue]],
    (x,y,z)=>[x,.053*x+y*.211,z+.085*x]);
  bridge.finish();
  const float=new Coach(root);
  turn(float,16,[[-.59,.038,gold],[-.574,.083,gold],[-.524,.129,gold],
    [-.414,.164,gold],[-.253,.177,gold],[.176,.171,gold],[.268,.16,porcelain],
    [.392,.136,gold],[.474,.108,gold],[.511,.085,blue],[.528,.056,blue]],
    (z,x,y)=>[x,y+.029*z,z]);
  float.finish();
}

// Flattened foil sections turn up around the outer elbow of the wing.
// The last two rows carry the same light tip as the Comet's tail.
function sweptPlanes(root){
  const m=new Coach(root);
  const rows=[
    // span, rise, sweep, half chord, thickness, angle, paint
    [0,0,0,.565,.069,0,white],[.168,0,.086,.522,.067,0,white],
    [.544,.02,.351,.351,.054,.09,white],[.685,.04,.437,.308,.051,.27,red],
    [.758,.077,.48,.272,.048,.68,red],[.807,.151,.521,.232,.043,1.04,red],
    [.893,.351,.621,.163,.035,1.21,red],[.923,.445,.668,.123,.029,1.26,white],
    [.931,.47,.687,.093,.022,1.27,white]
  ];
  turn(m,14,rows.map((row,i)=>[i,1,row[6]]),(i,u,v)=>{
    const [x,y,z,chord,thick,a]=rows[i],r=u*thick*(1-.34*v);
    return [x-r*sin(a),y+r*cos(a),z+chord*v];
  });
  m.finish();
}

const cherry=0xd92937,canvas=0xfffae9;
// Five solid leaves on one pin. The wider front leaf has a centre
// section to hold the curve of its outer edge between the two bevels.
function fanLeaf(m,half,reach,height,c,sections){
  let last;
  for(const u of sections){
    const bevel=Math.max(0,(Math.abs(u)-.88)/.12);
    const end=reach-.016*u*u-.015*bevel;
    const row=[[.045,.009],[end-.018,.01],[end,.004],
      [end,-.004],[end-.018,-.01],[.045,-.009]]
      .map(([r,h])=>[r,height+h,r*u*Math.tan(half)]);
    if(last)m.join(c,last,row);
    if(Math.abs(u)===1){
      const edge=u===1?row:row.slice().reverse();
      for(let k=1;k<edge.length-1;k++)m.tri(c,edge[0],edge[k],edge[k+1]);
    }
    last=row;
  }
}

const fanColours=[0x154bc4,0xffd336,0xf88aaa,0x147448];
function parasolPlanes(root){
  const front=new Coach(root),silver=0xbac6ce,pearl=0xeaf1f1;
  fanLeaf(front,.274,.865,.054,cherry,[-1,-.88,0,.88,1]);
  turn(front,10,[[-.082,.067,steel],[.069,.078,silver],[.089,.068,pearl],[.094,.034,steel]],
    (y,x,z)=>[x,y,z]);
  front.finish();
  root.children[0].name='Ray panel';
  // One mesh and one draw per side for all four coloured leaves.
  const leaf=new Coach(new T.Group());
  fanLeaf(leaf,.158,.845,0,0xffffff,[-1,-.88,.88,1]);
  const blade=leaf.finish().children[0];
  const leaves=new T.InstancedMesh(blade.geometry,blade.material,fanColours.length);
  leaves.name='Fan leaves';
  fanColours.forEach((c,i)=>leaves.setColorAt(i,new T.Color(c)));
  leaves.instanceMatrix.setUsage(T.DynamicDrawUsage);
  leaves.boundingSphere=new T.Sphere(new T.Vector3(),.9);
  root.add(leaves);
}

const fanMatrix=new T.Matrix4();
function openFan(side,s,t){
  // Come out edge-on. The broad leading leaf swings forward and draws
  // the successive leaves after it. Reversing in mid-travel retraces it.
  const slide=T.MathUtils.smoothstep(t,0,.23);
  const unfold=T.MathUtils.smoothstep(t,.11,.47);
  side.position.set(s*(.812+.068*slide-.015*unfold),.876,-.203);
  side.scale.set(s*slide,slide,slide);
  side.rotation.z=-s*1.41*(1-unfold);
  const [front,leaves]=side.children;
  // Seat the trailing leaf against the taper of the tub once clear of
  // the panel slot. The other leaves fan out from this fixed rear stop.
  const start=1.29+.244*T.MathUtils.smoothstep(t,.31,.63);
  const lead=start-1.186*T.MathUtils.smoothstep(t,.18,.95);
  front.rotation.y=-lead;
  for(let k=0;k<fanColours.length;k++){
    // A tab on each leaf catches the next one at its travel limit.
    // Until then the remaining leaves stay stacked behind it.
    const angle=Math.min(start,lead+.376+.27*k);
    fanMatrix.makeRotationY(-angle).setPosition(0,.027*(1-k),0);
    leaves.setMatrixAt(k,fanMatrix);
  }
  leaves.instanceMatrix.needsUpdate=true;
}

// A small exposed three-blade screw. The spindle slides clear of the
// rear grille before the blades extend. Mirror the pitch on the port side.
export function openPropeller(){
  const motor=new T.Group(),casework=new Coach(motor);
  turn(casework,12,[[-.571,.088,steel],[.009,.095,tin],[.073,.078,bright],
    [.085,.052,slate],[.137,.042,slate]],
    (z,x,y)=>[x,y,z]);
  casework.finish();
  const prop=new Coach(motor);
  turn(prop,10,[[-.036,.052,steel],[.029,.063,bright],[.053,.05,red],
    [.065,.025,red]],(z,x,y)=>[x,y,z]);
  for(let j=0;j<3;j++){
    const angle=2*j*PI/3;
    turn(prop,6,[[.04,.02,tin],[.169,.043,bright],[.312,.052,bright],
      [.347,.031,bright]],(r,u,v)=>{
      const x=u+.11*r;
      return [x*cos(angle)-r*sin(angle),x*sin(angle)+r*cos(angle),u*(.72-r)+.27*v];
    });
  }
  prop.finish();
  const rotor=motor.children[1];
  rotor.name='Open blades';rotor.position.z=.142;
  return motor;
}

export function divePlanes(car){
  const pairs=[outriggers,sweptPlanes,parasolPlanes].map((build,i)=>{
    const pair=new T.Group(),right=new T.Group();
    pair.name=['Diver floats','Comet swept wings','Isetta fans'][i];
    build(right);
    const left=right.clone();
    pair.add(right,left);
    car.add(pair);
    return pair;
  });
  let travel=0,active=-1;
  function deploy(skin,amount=travel){
    // The lake controller damps towards the endpoints. Stop submitting
    // folded geometry on land even when the last value is a tiny residual.
    if(amount<.005)amount=0;
    if(amount>.999)amount=1;
    if(active===skin&&amount===travel)return;
    if(active>=0&&active!==skin)pairs[active].visible=false;
    active=skin;travel=amount;
    const pair=pairs[skin];
    pair.visible=amount>0;
    if(!pair.visible)return;
    const t=T.MathUtils.smoothstep(amount,0,1);
    for(let i=0;i<2;i++){
      const s=i?-1:1,side=pair.children[i];
      if(skin===0){
        const [arm,pontoon]=side.children;
        side.position.set(s*.846,.755,0);
        side.scale.x=s;
        arm.scale.x=Math.max(.012,t);
        pontoon.position.set(-.085+.812*t,.044*t,.064*t);
        pontoon.scale.setScalar(.36+.64*T.MathUtils.smoothstep(amount,0,.32));
      }else if(skin===1){
        // Clear the running gear before lifting the wing tips.
        side.position.set(s*(.749+.036*t),.884,-.12);
        side.scale.set(s*(.012+.988*t),.18+.82*T.MathUtils.smoothstep(amount,.23,1),.53+.47*t);
      }else openFan(side,s,amount);
    }
  }
  for(const pair of pairs)pair.visible=false;
  return {pairs,deploy,get travel(){return travel;}};
}

export function radioDish(parent){
  const rotor=fitting(parent,'Radio dish',2.124,.074);
  const m=new Coach(rotor);
  m.rod(slate,[0,0,0],[0,.038,0],.218,.214,16);
  m.rod(tin,[0,.038,0],[0,.086,0],.21,.179,16);
  m.rod(steel,[0,.086,0],[0,.13,0],.132,.129,14);
  // One tapered mast sits on the turntable axis and meets the rear hub.
  m.rod(steel,[0,.107,0],[0,.46,.102],.076,.056,8);
  const tilt=.59,point=(r,a,d)=>{
    const y=r*sin(a);
    return [r*cos(a),.53+y*cos(tilt)+d*sin(tilt),y*sin(tilt)-d*cos(tilt)];
  };
  const count=mobile?24:32;
  const ring=(r,d)=>Array.from({length:count},(_,i)=>point(r,i*2*PI/count,d));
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
  m.rod(slate,point(0,0,-.13),point(0,0,.008),.097,.116,14);
  m.rod(tin,point(0,0,-.146),point(0,0,-.13),.078,.096,12);
  for(let j=0;j<12;j++){
    const a=PI*j/6;
    m.rod(tin,point(.099,a,-.053),point(.294,a,.036),.015,.011,5);
    m.rod(tin,point(.294,a,.036),point(.43,a,.134),.011,.007,5);
    if(j%4===1)m.rod(slate,point(.389,a,.136),point(.034,a,.369),.009,.008,6);
  }
  m.rod(steel,point(0,0,.288),point(0,0,.373),.072,.042,8);
  m.rod(bright,point(0,0,.37),point(0,0,.415),.047,.047,8);
  m.rod(ruby,point(0,0,.414),point(0,0,.441),.043,.029,8);
  m.finish().children.at(-1).material=polished;
  return rotor;
}

export function parasol(parent){
  const rotor=fitting(parent,'Striped parasol',2.3,-.048);
  const m=new Coach(rotor);
  m.rod(steel,[0,0,0],[0,.041,0],.112,.099,10);
  m.rod(bright,[0,.041,0],[0,.076,0],.098,.06,10);
  m.rod(tin,[0,.076,0],[0,.657,0],.025,.021,8);
  m.rod(cherry,[0,.221,0],[0,.294,0],.045,.045,8);
  const panels=10;
  // Each panel bows out between its ribs and hangs slightly below the edge.
  for(let i=0;i<panels;i++){
    const point=(t,u,drop=0)=>{
      const a=(i+u)*2*PI/panels,r=.61*t;
      return [r*cos(a),.65-.255*t*t+.038*t*sin(PI*u)-drop,r*sin(a)];
    };
    const colour=i%2?canvas:cherry;
    const steps=mobile?3:4;
    for(let k=0;k<steps;k++){
      const u=k/steps,v=(k+1)/steps;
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
    // The four spans of each rib share their three interior rings.
    turn(m,4,Array.from({length:5},(_,j)=>[j/4,.008,tin]),(t,x,y)=>{
      const [u,h,v]=point(t,0,.005),a=i*2*PI/panels;
      return [u-x*sin(a),h+y,v+x*cos(a)];
    },false);
    m.rod(bright,point(1,0,.018),point(1,0,.062),.013,.012,5);
  }
  m.rod(cherry,[0,.645,0],[0,.691,0],.057,.033,8);
  m.rod(bright,[0,.69,0],[0,.732,0],.023,.015,10);
  m.finish();
  return rotor;
}

// Pressed silver centre with a rolled bead and a ring of vent slots.
export function silverWheel(parent,tyre){
  const m=new Coach(parent);
  turn(m,24,[[-.147,.344,tyre],[-.122,.373,tyre],[.103,.373,tyre],[.133,.356,tyre],
    [.15,.318,tyre],[.155,.27,tyre],[.166,.26,bright],[.172,.238,steel],[.177,.193,tin],
    [.18,.181,slate],[.192,.171,bright],[.205,.15,steel],[.222,.095,tin],[.228,.041,bright]],
    (x,y,z)=>[x,y,z]);
  for(let j=0;j<12;j++){
    // The vent mouths face outwards, just clear of the rolled rim.
    // Only their original front faces contribute to the wheel pattern.
    const a=j*PI/6,y=.212*sin(a),z=.212*cos(a);
    const vent=Array.from({length:8},(_,k)=>{
      const b=k*PI/4,u=y+.016*sin(b),v=z+.016*cos(b);
      return [.1795,u,v];
    });
    for(let k=2;k<vent.length;k++)m.tri(slate,vent[0],vent[k-1],vent[k]);
  }
  const mesh=m.finish().children.at(-1);
  mesh.name='Silver hubcap';
  return mesh;
}

// Bake the four-legged park cast in their natural standing pose. The only
// accessory is a spun induction cap. Drivers still share one draw per species.
const caps={Bear:[1.153,.868,.196,.171],pig:[.839,.633,.166,.155],
  sheep:[.942,.821,.158,.145],doe:[1.858,.781,.135,.126]};
export function driver(kind){
  const {body}=performer(new T.Group(),kind==='Bear'?'bear':kind,1,2);
  const [y,z,w,d]=caps[kind],cap=new Figure(body);
  const [shell,rim,edge]=kind==='Bear'||kind==='doe'?[0xb6c2cd,0xeaf5ff,0x677684]:[0xd79639,0xffde86,0x865327];
  cap.upright(([h])=>h<y+.015?edge:h<y+.034?rim:shell,
    [[0,1],[.019,1.045],[.035,1.045],[.086,.88],[.116,.52],[.122,.26]]
      .map(([h,r])=>[y+h,z,w*r,d*r]),mobile?8:10,[1]);
  for(const s of [-1,1]){
    cap.rod(edge,[s*w*.68,y+.026,z],[s*w*1.07,y-.061,z],.038,.052,mobile?5:6);
    cap.rod(rim,[s*w*1.06,y-.061,z],[s*w*1.17,y-.061,z],.047,.042,mobile?5:6);
  }
  cap.finish();
  body.rotation.y=PI;
  body.updateMatrixWorld(true);
  const pos=[],rgb=[],normals=[],indices=[],v=new T.Vector3();
  // The grazing pig looks up through the windscreen. Ease the lift
  // through the shoulders, keeping the hat, ears and snout together
  // and both sides of the neck seam coincident. All feet stay planted.
  const shoulder=new T.Vector3(0,.57,-.17),across=new T.Vector3(1,0,0);
  body.traverse(o=>{
    if(!o.isMesh)return;
    const {index,attributes:{position:p,normal:n,color:c}}=o.geometry,base=pos.length/3;
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);
      const lift=kind==='pig'?.218*T.MathUtils.smoothstep(-v.z,.12,.45)*T.MathUtils.smoothstep(v.y,.19,.42):0;
      if(lift)v.sub(shoulder).applyAxisAngle(across,lift).add(shoulder);
      v.toArray(pos,pos.length);
      v.fromBufferAttribute(n,i).transformDirection(o.matrixWorld);
      if(lift)v.applyAxisAngle(across,lift);
      v.toArray(normals,normals.length);
      v.fromBufferAttribute(c,i).toArray(rgb,rgb.length);
    }
    for(let i=0;i<(index?.count??p.count);i++)indices.push(base+(index?index.getX(i):i));
  });
  const geo=new T.BufferGeometry();
  for(const [key,data] of [['position',pos],['normal',normals],['color',rgb]])
    geo.setAttribute(key,new T.Float32BufferAttribute(data,3));
  geo.setIndex(indices);
  geo.computeBoundingBox();
  return new T.Mesh(geo,body.children.at(-1).material);
}

// Both belts share a single instanced strip of moving pads. Distance is
// measured along two straights and two semicircles, including in reverse.
export function caterpillars(parent){
  const frame=new T.Group();parent.add(frame);frame.name='Comet tracks';
  const m=new Coach(frame),tyre=0x17273b;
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
    const back=section(.943,r-.073);
    m.join(slate,section(.989,r-.073),back);
    for(const x of [.943,.675]){
      const plate=x===.943?back:section(x,r);
      for(let j=1;j<plate.length-1;j++)m.tri(tyre,plate[0],plate[j],plate[j+1]);
    }
    for(const z of [-axle,-axle/3,axle/3,axle]){
      turn(m,mobile?14:16,[[.939,.258,tyre],[.964,.205,tyre],
        [.97,.177,steel],[.985,.153,white],[.993,.087,white],[.998,.061,steel]],(x,y,d)=>[x*s,y,z+s*d],false);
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
  const m=new Coach(parent);
  coachwork(m,[
    // Recess the tub inside the folded tracks, then flare above their travel.
    // Keep the transom at z=1.235 up to the shoulder, clear of the jet rim.
    [.29,1.02,2.21,0,.19,slate],[.46,1.05,2.62,-.075,.19,white],
    [.594,1.066,2.811,-.1705,.23,white],[.681,1.072,2.845,-.1875,.265,white],
    [.809,1.076,2.831,-.1805,.26,red],
    [.828,1.56,2.7815,-.15575,.47,white],
    [.87,1.616,2.7305,-.13025,.495,white],[.98,1.54,2.45,-.02,.43,white],
    [1.041,1.405,2.18,-.008,.415,white],[1.06,1.342,2.092,-.011,.42,white],
    [1.06,1.26,2.02,-.011,.32,slate],[.82,1.026,1.943,.01,.29,0x23364a],[.58,1.014,1.92,.01,.29,0x23364a]]);
  const canopy=new Coach(roof);
  cabin(canopy,[[1.06,1.342,2.092,-.011],[1.338,1.337,2.012,-.004],[1.55,1.314,1.91,.002],
    [1.713,1.26,1.824,.01],[1.816,1.182,1.742,.016],[1.911,1.081,1.606,.027],
    [1.989,.953,1.421,.031],[2.052,.79,1.143,.029],[2.094,.566,.84,.025]],
    .42,white,white,1,true).material=clearGlass;
  canopy.form(white,0,2.094,.025,[[0,.566,.84],[.018,.47,.705],[.028,.291,.448]],.42);
  canopy.finish([white]);
  for(const s of [-1,1]){
    // A tapered pod with a rolled intake, a slim running light and an
    // inset exhaust. The outside edge clears the moving track pads.
    const x=.726*s;
    // Station, half-width, finish, sill and crown. Tuck the underside
    // around the track arc and keep the outer jets circular.
    const pod=[[-1.482,.063,warm],[-1.472,.085,bright],[-1.454,.103,tin],
      [-1.402,.123,red],[-1.23,.158,red],[-1.15,.168,red,.638,.875],
      [-1.088,.176,white,.704,.899],[-.84,.183,white,.817,.921],
      [.821,.218,white,.817,.931],[.96,.236,red,.765,.934],
      [1.079,.233,red,.697,.931],[1.182,.218,red,.599,.916],
      [1.242,.204,red],[1.269,.195,red],[1.302,.182,tin],[1.306,.152,slate],
      [1.343,.116,slate],[1.36,.092,warm]];
    turn(m,mobile?14:16,pod.map(([,r,c],i)=>[i,r,c]),(i,u,v)=>{
      const [z,r,,lo=.698-r,hi=.698+r]=pod[i];
      return [x+u,(hi+lo+(hi-lo)*v/r)*.5,z];
    });
    // Rolled leading edge, slim trailing edge and a continuous pale tip.
    let last;
    for(const [h,z,d,w,c] of [[.858,.403,1.11,.196,white],[1.046,.464,.999,.162,white],[1.642,.78,.502,.137,red],[1.702,.817,.45,.131,red],
      [1.847,.877,.312,.118,white],[1.899,.891,.257,.103,white],[1.922,.907,.183,.072,white]]){
      const row=Array.from({length:16},(_,j)=>{
        const a=j*PI/8;
        const edge=.5*w*sin(a)*(1+.34*cos(a));
        return [x+edge+s*.034*(1.922-h),h===1.046?h-.51*s*edge:h,z-.5*d*cos(a)];
      });
      if(last)m.join(c,last,row);
      last=row;
    }
    for(let j=1;j<last.length-1;j++)m.tri(white,last[0],last[j+1],last[j]);
  }
  // All three nozzles end on the same thrust planes as the original jets.
  turn(m,mobile?18:22,[[1.06,.363,white],[1.256,.377,white],[1.321,.439,slate],
    [1.36,.418,tin],[1.384,.352,tin],[1.411,.306,red],[1.424,.263,slate],
    [1.436,.209,slate],[1.448,.167,0xf49338],[1.457,.104,warm]],(z,u,v)=>[u,.697+v,z],false);
  m.finish([red,white]);
}

// The Isetta's wide single front door, wraparound glass and tapering tail
// follow one continuous set of sections. +Z is aft.
export function isetta(parent,roof=parent){
  const f=new Coach(parent),glass=new Coach(roof),canopy=new Coach(roof),silver=0xbac6ce,pearl=0xeaf1f1,trim=0x344652;
  // Insert narrow strips at each pillar, sharing both edges with the panes.
  const half=[0,1,2,3,3.75,4.12,5,6,7,8,8.18,9,10,11,11.91,12.53,13,14,15,16];
  const angles=half.concat(half.slice(1,-1).reverse().map(i=>32-i));
  const curve=v=>Math.sign(v)*Math.abs(v)**.75;
  const ring=([y,w,front,back])=>angles.map(i=>{
    const a=i*Math.PI/16,t=-curve(Math.cos(a));
    return [w*curve(Math.sin(a))*(1-.17*Math.max(0,t)**2),y,(back-front+(back+front)*t)/2];
  });
  const tail=wheelWells(f,[.751],1.14,[[.612,.349],[.588,.367],[.43,.368]],.609,.339,silver,.202,.312);
  const shell=wheelWells(tail,[-.751],1.14,[[1,.452],[.971,.488],[.906,.52],[.814,.535],[.552,.541]],.99,.437,silver);
  const cap=(row,c,top=true,target=canopy)=>{
    for(let i=0;i<row.length;i++){
      const a=row[i],b=row[(i+1)%row.length];
      target.tri(c,[0,a[1],0],top?b:a,top?a:b);
    }
  };
  const hull=[[.31,.555,1.196,1.027],[.406,.676,1.328,1.178],
    [.501,.737,1.378,1.245],[.627,.782,1.398,1.285],[.749,.804,1.397,1.3],
    [.853,.813,1.381,1.292],[.95,.81,1.351,1.271],[1.036,.798,1.314,1.24],
    [1.138,.779,1.259,1.186],[1.168,.78,1.243,1.168]].map(ring);
  cap(hull[0],trim,false,shell);
  for(let i=1;i<hull.length;i++)shell.join(i===hull.length-1?pearl:silver,hull[i-1],hull[i]);
  let last=hull.at(-1);
  const lip=ring([1.168,.741,1.20,1.124]),floor=ring([.685,.651,1.12,1.07]);
  // The floor belongs to the tub, including while the canopy is raised.
  f.join(trim,last,lip);f.join(slate,lip,floor);cap(floor,trim,true,f);
  for(const profile of [[1.435,.765,1.164,1.105],[1.605,.747,1.115,1.04],
    [1.755,.725,1.059,.968],[1.89,.699,.985,.88],[2.012,.671,.894,.788],[2.143,.636,.793,.672]]){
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
  for(const profile of [[2.162,.654,.818,.697],[2.184,.653,.814,.692],[2.22,.632,.785,.665],
    [2.252,.593,.734,.622],[2.273,.544,.657,.548],[2.285,.493,.575,.474],[2.304,.478,.555,.45]]){
    const row=ring(profile);
    canopy.join(profile[0]>2.29?trim:silver,last,row);last=row;
  }
  cap(last,trim);canopy.finish([silver,pearl]);
  glass.finish();
  const pane=roof.children.at(-1);
  pane.name='Cabin glass';pane.material=clearGlass;

  // Rolled mudguards wrap the front tyres. The narrow rear axle tucks
  // under the body, leaving a distinctive pear-shaped plan view.
  for(const s of [-1,1]){
    f.rod(silver,[s*.658,1.028,-.68],[s*.82,1.055,-.746],.109,.12,10);
    turn(f,mobile?14:18,[[-.636,.042,silver],[-.742,.129,silver],[-.828,.164,silver],[-.932,.173,silver],
      [-.96,.179,bright],[-.994,.17,bright],[-1.009,.139,bright],[-1.034,.111,warm],[-1.044,.061,warm]],
      (z,x,y)=>[.825*s+x,1.055+y,z]);
    // Trace the shut line from the base of the windscreen to the bumper.
    const seam=hull.map(row=>row[s>0?4:row.length-4]);
    for(let i=2;i<seam.length;i++)f.rod(steel,seam[i-1],seam[i],.012,.012,5);
    for(const k of [-1,1]){
      const edge=hull[1],at=j=>{
        const [x,,z]=edge[(j+edge.length)%edge.length];
        return [x*1.09,.435,z*1.078+(k>0?.155:0)];
      };
      if(s===1){
        const path=Array.from({length:11},(_,i)=>at((k>0?19:0)+i-5));
        turn(f,8,path.map((_,i)=>[i,.04,bright]),(i,x,y)=>{
          const [u,h,v]=path[i],a=path[Math.max(0,i-1)],b=path[Math.min(10,i+1)];
          const angle=Math.atan2(b[2]-a[2],b[0]-a[0]);
          return [u-x*sin(angle),h+y,v+x*cos(angle)];
        });
      }
      f.rod(steel,[s*.32,.434,k*(k>0?1.054:1.092)],[s*.32,.434,k*(k>0?1.333:1.361)],.037);
    }
    f.rod(bright,[s*.526,.716,1.029],[s*.556,.716,1.115],.112,.107,10);
    f.rod(ruby,[s*.556,.716,1.115],[s*.56,.716,1.155],.086,.063,10);
    for(let j=0;j<4;j++)f.rod(trim,[s*.072,.833+.057*j,1.296-j*.012],
      [s*.351,.833+.057*j,1.251-j*.012],.016,.016,6);
  }
  f.rod(bright,[-.425,1.036,-1.251],[-.213,1.036,-1.317],.027);
  const wiper=new Coach(roof);
  wiper.rod(steel,[.445,1.174,-1.147],[-.174,1.247,-1.228],.015);
  wiper.rod(trim,[-.315,1.225,-1.211],[.116,1.278,-1.211],.014);wiper.finish();
  turn(f,mobile?8:12,[[-1.337,.068,bright],[-1.364,.068,bright],[-1.369,.061,bright],
    [-1.369,.048,bright],[-1.374,.046,0x276298]],(z,x,y)=>[x,.967+y,z]);
  for(const [k,z] of [[-1,-1.393],[1,1.284]]){
    f.block(slate,0,.637,z,.47,.166,.039,.17);
    f.box(white,0,.637,z+.024*k,.311,.061,.018);
  }
  f.finish([silver,pearl]);
}
