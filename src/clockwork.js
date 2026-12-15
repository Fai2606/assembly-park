import { address } from './directory.js?v=54';
import * as T from '../vendor/three.module.min.js';
import { visitGroup } from './rooms.js?v=38';
import { belfryMap,belfry,galleryFinish } from './belfry.js?v=54';
import { Figure } from './menagerie.js?v=54';

const {PI,cos,sin}=Math;
const gold=0xb78c65,cream=0xfff4da,red=0xdc2b42,ink=0x142f50,sea=0x198584,pink=0xe99e95;
function group(parent,x=0,y=0,z=0){
  const g=new T.Group();
  parent.add(g);g.position.set(x,y,z);return g;
}
function oval(f,c,x,y,z,w,h,d){
  f.plumage(c,Array.from({length:9},(_,i)=>{
    const a=(i-4)*.385;
    return [y+h*sin(a),z,w*cos(a),d*cos(a),x];
  }),true,12);
}

export function mouseMill(parent,y,r){
  const g=group(parent,0,y),f=new Figure(g);
  g.name='Mouse power station';
  f.rod(ink,[0,-.19,0],[0,0,0],r+1.58,r+1.58,48);
  f.rod(gold,[0,-.219,0],[0,-.167,0],r+1.64,r+1.64,48);
  f.rod(sea,[0,0,0],[0,.039,0],r-.23,r-.23,48);
  f.rod(ink,[0,.039,0],[0,.08,0],r-1.04,r-1.04,48);
  const at=(a,h,d)=>[sin(a)*d,h,cos(a)*d];
  for(let i=0;i<16;i++){
    const a=(i+.5)*PI/8;
    f.rod(ink,at(a,0,r),at(a,2.42,r),.059);
    f.rod(gold,at(a,.07,r),at(a,.22,r),.1);
  }
  f.finish();
  const glass=new T.Mesh(new T.CylinderGeometry(r,r,2.42,64,1,true),
    new T.MeshBasicMaterial({color:0x91dcf4,opacity:.115,transparent:true,depthWrite:false}));
  glass.userData.solidGlass=true;glass.position.y=1.21;g.add(glass);
  const rotor=group(g),core=new Figure(rotor),lights=new Figure(rotor);
  rotor.name='Dynamo';
  core.rod(ink,[0,.074,0],[0,2.45,0],2.33,2.33,32);
  for(const h of [.16,.36,2,2.23])core.rod(gold,[0,h,0],[0,h+.12,0],2.56,2.56,32);
  for(let j=0;j<24;j++){
    const a=j*PI/12;
    if(j%3===0){
      const q=(u,v)=>at(a+u,v,2.385);
      lights.tri(gold,q(.036,1.92),q(-.159,1.15),q(.03,1.15));
      lights.tri(gold,q(-.046,.55),q(.16,1.37),q(-.029,1.37));
    }else core.rod(red,at(a,.43,2.32),at(a,2.02,2.32),.133);
    lights.rod(0x8fffee,at(a,.093,3.07),at(a+.127,.093,3.07),.054);
  }
  core.finish();
  lights.finish().children.at(-1).material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const runners=group(g),mice=[];
  runners.name='Running mice';
  for(let i=0;i<7;i++){
    const a=i*2*PI/7,p=group(runners,...at(a,.081,4.23));
    p.rotation.y=a+PI/2;
    const mouse=group(p),body=new Figure(mouse);
    const coat=[0xe0d1ac,0x8797a9,0x9a7466,0xfcf5e1,0x615c62,0xbd9d7c,0x9eaaaf][i];
    oval(body,coat,0,.52,-.09,.385,.443,.696);
    oval(body,cream,0,.408,.245,.286,.303,.32);
    oval(body,coat,0,.801,.483,.37,.371,.366);
    body.plumage(coat,[[.55,.733,.316,.286],[.855,.704,.194,.152],[1.071,.697,.056,.047]]);
    oval(body,pink,0,.7,1.068,.081,.067,.083);
    for(const s of [-1,1]){
      oval(body,coat,s*.32,1.094,.38,.221,.24,.094);
      oval(body,pink,s*.32,1.104,.445,.166,.179,.049);
      oval(body,0x161c27,s*.272,.865,.702,.054,.068,.051);
      for(const k of [-1,1])body.rod(cream,[s*.12,.681,.953],[s*.434,.7+k*.071,.958],.01,.004);
    }
    body.rod(i%2?red:gold,[0,.62,.326],[0,.74,.41],.368,.36,16);
    let last=[0,.386,-.63];
    for(let j=1;j<=11;j++){
      const next=[-.27*sin(j*.186),.35-.21*sin(j*.38),-.63-j*.11];
      body.rod(pink,last,next,.048-j*.0029,.045-j*.0029,7);last=next;
    }
    body.finish();
    const pairs=[];
    for(const s of [-1,1]){
      // Each diagonal pair pivots at shoulder/hip height. The torso
      // carries the roots with it through the whole running cycle.
      const pair=group(mouse),feet=new Figure(pair);
      pair.matrixAutoUpdate=false;
      for(const k of [-1,1]){
        const x=s*k*.244,z=k*.301-.052;
        feet.rod(coat,[x*.76,0,z],[x,-.336,z+.035],.112,.071);
        oval(feet,pink,x,-.369,z+.097,.088,.072,.154);
      }
      feet.finish();pairs.push(pair);
    }
    mice.push({mouse,pairs});
  }
  for(const n of [rotor,runners])n.traverse(o=>o.userData.airborne=true);
  const deck=g.getWorldPosition(new T.Vector3());
  return {rotor,runners,deck,run(t,dt,visitor){
    rotor.rotation.y=-t*1.16;
    runners.rotation.y=t*.944;
    if(visitor.distanceToSquared(deck)>85*85)return;
    mice.forEach(({mouse,pairs},i)=>{
      const phase=t*13.8+i*2.4;
      mouse.position.y=.026*Math.abs(cos(phase));
      mouse.rotation.x=.046*sin(phase*2);
      pairs.forEach((pair,j)=>{
        const a=phase+j*PI;
        // Shear about the common root so the two feet sweep together
        // without ever translating either upper leg out of the body.
        pair.matrix.set(1,0,0,0, 0,1-.215*Math.max(0,sin(a)),0,.45,
          0,-.56*cos(a),1,0, 0,0,0,1);
        pair.matrixWorldNeedsUpdate=true;
      });
    });
  }};
}

// The pitch radius grows with the tooth count. Four corners per tooth
// keep the gaps open right through the rim, even in a side view.
function gearBlank(teeth){
  const model=new T.Group(),m=new Figure(model),r=teeth*.075;
  const rim=[],inner=[];
  for(let i=0;i<teeth;i++){
    for(const edge of [-.329,-.144,.144,.329]){
      const a=2*PI*(i+edge)/teeth,b=r+(Math.abs(edge)<.2?.104:-.126);
      rim.push([b*cos(a),b*sin(a)]);
      inner.push([(r-.333)*cos(a),(r-.333)*sin(a)]);
    }
  }
  const face=(path,z)=>path.map(([x,y])=>[x,y,z]);
  const front=face(rim,.124),back=face(rim,-.124);
  const lip=face(inner,.124),rear=face(inner,-.124);
  m.join(0xf7e4b0,lip,front);
  m.join(0xad8046,front,back);
  m.join(0xaa6f3c,rear,lip);
  m.join(0xe9b976,back,rear);
  const count=teeth===36?8:6;
  for(let i=0;i<count;i++){
    const a=i*2*PI/count;
    m.rod(0xeaae68,[.14*cos(a),.14*sin(a),0],[(r-.29)*cos(a),(r-.29)*sin(a),0],.126,.087,6);
  }
  m.rod(0xffd383,[0,0,-.15],[0,0,.155],.32,.32,12);
  m.rod(0x724638,[0,0,.155],[0,0,.18],.227,.227,12);
  m.rod(0xffefa3,[0,0,.18],[0,0,.226],.148,.128,8);
  return m.finish().children[0].geometry;
}

// An open annular gear leaves a clear sightline to the skylight above.
// The near and far crowns share one casting, with different drive ratios.
function crownGear(parent) {
  const mesh=new Figure(parent);
  const at=(i,r,h)=>[r*sin(i*PI/24),h,r*cos(i*PI/24)];
  const ring=(r,h)=>Array.from({length:48},(_,i)=>at(i,r,h));
  const tooth=h=>Array.from({length:48},(_,i)=>[-.5,-.29,-.18,.18,.29]
    .map((offset,j)=>at(i+offset,j===2||j===3?4.48:4.21,h))).flat();
  const front=tooth(-.18),back=tooth(.18);
  mesh.join(0x825846,front,back);
  const inner=h=>Array.from({length:front.length},(_,i)=>at(i/5-.5,3.91,h));
  mesh.join(0xc29672,front,inner(-.18));
  mesh.join(0x926b53,back,inner(.18));
  mesh.join(0x914226,ring(3.91,.18),ring(3.91,-.18));
  mesh.join(0xb78e6b,ring(3.91,.04),ring(3.88,-.12));
  mesh.join(0xa67c5f,ring(3.88,-.12),ring(3.74,-.24));
  mesh.join(0x77412b,ring(3.74,-.24),ring(3.74,.18));
  for(let i=0;i<48;i+=4){
    mesh.rod(0x91644e,at(i,3.81,0),at(i,3.21,0),.155,.108,6);
    mesh.rod(0xe2cbb3,at(i,4.05,-.17),at(i,4.05,-.26),.078,.055,6);
  }
  mesh.join(0xbc9975,ring(3.15,-.11),ring(3.31,-.11));
  mesh.join(0x875947,ring(3.15,-.11),ring(3.15,.12));
  mesh.join(0xa05b23,ring(3.31,-.11),ring(3.31,.12));
  mesh.finish();
  const gear=parent.children.at(-1);
  gear.scale.setScalar(.78);
  gear.material=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x36201d,shininess:27});
  gear.position.set(0,7.39,.62);
  const wheels=[gear];
  for(let i=1;i<4;i++){
    const upper=gear.clone();upper.position.y=7.39+i*1.08;
    upper.scale.setScalar([0,.861,.765,.935][i]);parent.add(upper);wheels.push(upper);
  }
  return time=>wheels.forEach((w,i)=>w.rotation.y=time*(i%2?-.247:.175)/(1+i*.34));
}
const trainLevels=[9.74];
function movement(casework){
  const metal=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,
    emissive:0x21191a,specular:0x5e4b40,shininess:22});
  const bronze=0xbba67c,brass=0xbda892,light=0xebe3d9;
  const sizes=new Map();
  function wheel(n,x,y,z,sign,color,rate=11,flat=false){
    if(!sizes.has(n))sizes.set(n,[]);
    sizes.get(n).push({x,y,z,color,flat,speed:sign*rate/n,phase:sign<0?PI/n:0});
  }
  const shaft=group(casework),spin=crownGear(shaft);
  shaft.name="Gallery trains";
  belfry(casework);
  const gallery=visitGroup(casework,'Clockmakers hall',galleryFinish,0);
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const rr=[.78,.861,.765,.935][i],r=(i%2?20:28)*.075;
      const h=7.39+1.08*i,x=4.36*rr+r;
      wheel(i%2?20:28,s*x,h,.62,i%2?1:-1,i%2?bronze:brass,11,true);
      wheel(16,s*x,h,.62-r-1.2,i%2?-1:1,light,11,true);
      wheel(16,s*x,h,.62+r+1.2,i%2?-1:1,light,11,true);
    }
    wheel(36,s*4.2,5.64,-4.36,s,light);
    wheel(20,s*4.2,1.44,-4.36,-s,brass);
  }
  const batches=[];
  for(const [n,parts] of sizes){
    const mesh=new T.InstancedMesh(gearBlank(n),metal,parts.length);
    mesh.name=n+'-tooth wheels';
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    parts.forEach(({color},i)=>mesh.setColorAt(i,new T.Color(color)));
    shaft.add(mesh);
    batches.push({mesh,parts});
    mesh.frustumCulled=false;
  }
  const pivot=group(casework,0,trainLevels[0],-2.83),bob=new Figure(pivot);
  const drop=trainLevels[0]-2.16;
  pivot.name='Gallery pendulum';
  bob.box(0xb78d6b,0,-drop/2,0,.16,drop,.11);
  bob.rod(0xb36d33,[0,-drop,-.06],[0,-drop,.06],.86,.86,32);
  for(const s of [-1,1]){
    bob.rod(gold,[0,-drop,s*.06],[0,-drop,s*.15],.86,.75,32);
    bob.rod(0xead7be,[0,-drop,s*.15],[0,-drop,s*.21],.61,.38,32);
  }
  bob.finish().children[0].material=metal;
  const pose=new T.Object3D();
  return (time,inside=false,p)=>{
    pivot.rotation.z=.408*sin(PI*time*.79);
    if(p){
      const range=Math.hypot(p.x,p.z,p.y);
      if(range<30)gallery.prepare(range<10)?.(time);
      if(range>36)gallery.release();
    }
    shaft.visible=inside;
    if(!inside)return;
    spin(time);
    for(const {mesh,parts} of batches){
      for(let i=0;i<parts.length;i++){
        const {x,y,z,speed,flat,phase,side}=parts[i];
        pose.position.set(x,y,z);
        pose.rotation.set(flat?PI/2:0,side?-side*PI/2:0,phase+speed*time);
        pose.updateMatrix();
        mesh.setMatrixAt(i,pose.matrix);
      }
      mesh.instanceMatrix.needsUpdate=true;
    }
  };
}

export function clockGallery(house,dynamic,animations){
  const front=6.15,width=2.32,aisle=4.43,rail=-1.87;
  const teal=0x164654,brass=0xbc997d;
  // Mirror the arcade surround, leaving the rear centre pane uninterrupted.
  const frame=new Figure(house);
  frame.box(teal,0,7.4,5.48,15.64,.2,1.06);
  frame.box(teal,0,6.48,front,15.66,1.956,.48);
  frame.box(cream,0,7.48,front,20.65,.33,1.36);
  frame.box(gold,0,7.22,front+.28,15.74,.09,.23);
  frame.box(brass,0,5.54,front+.28,15.74,.16,.23);
  // Inlaid fan above the sliding doors.
  for(const s of [-1,1]){
    for(const x of [width+.12,7.59]){
      frame.box(teal,s*x,2.8,front,.36,5.46,.68);
      frame.box(gold,s*x,2.8,6.501,.08,5.44,.039);
      for(const y of [.44,5.17])frame.box(cream,s*x,y,front,.55,.6,.8);
    }
    frame.box(teal,s*5, .58,front,4.83,.91,.49);
    frame.box(brass,s*5,1.08,front,4.83,.1,.6);
    for(const x of [4.2,5.8])frame.box(teal,s*x,3.27,front,.11,4.31,.2);
  }
  for(let j=-5;j<=5;j++){
    const a=j*PI/11;
    frame.rod(gold,[sin(a)*.49,6.04+cos(a)*.49,6.46],[sin(a),6.04+cos(a),6.46],.036,.08,5);
  }
  frame.rod(gold,[0,6.04,6.39],[0,6.04,6.5],.38,.34,16);
  const rear=frame.finish().children.at(-1).clone();
  rear.rotation.y=PI;
  house.add(rear);

  // Low barriers keep the visitor clear of the pendulum.
  const rails=new Figure(house);
  for(const s of [-1,1]){
    rails.box(teal,s*5.88,.32,rail,2.96,.35,.235);
    rails.box(brass,s*5.88,1.16,rail,2.96,.12,.116);
  }
  rails.box(teal,0,.31,rail,8.8,.32,.26);
  rails.box(brass,0,1.16,rail,8.85,.12,.14);
  for(let j=-3;j<=3;j++)rails.box(brass,j*1.11,.79,rail,.112,.74,.112);
  for(const y of [.31,5.36])rails.box(brass,0,y,-front,width*2,.19,.14);
  rails.finish();

  const floor=new Figure(house);
  for(let i=0;i<12;i++)floor.box(i%2?0xa76744:0x9b5e40,0,.11,i-5.33,15.62,.164,.996);
  for(const s of [-1,1])for(const x of [3.76,3.93])floor.box(brass,s*x,.196,2.18,.055,.006,7.96);
  floor.finish().children.at(-1).userData.pavement=true;

  const machine=group(house);
  machine.name='Clock movement';
  // The pendulum is visible from outside, even in toy view. Only the
  // upper shaft and its gear trains need the interior visibility test.
  dynamic.add(machine);
  const run=movement(machine);
  run(0,true);
  machine.traverse(n=>n.userData.airborne=true);

  const glass=new T.MeshPhongMaterial({color:0x8edbee,transparent:true,opacity:.22,
    depthWrite:false,side:T.DoubleSide,shininess:39});
  glass.forceSinglePass=true;
  const plane=new T.PlaneGeometry();
  function pane(parent,x,y,z,w,h){
    const sheet=new T.Mesh(plane,glass);
    sheet.userData.streetGlass=true;
    sheet.position.set(x,y,z);
    sheet.scale.set(w,h,1);
    parent.add(sheet);
    return sheet;
  }
  address(house,36,'Clock Tower',true,20.4*house.scale.x,2*front*house.scale.z,
    {side:-(width+.12)*house.scale.x,high:2.86,reach:1.56});
  // A clear guard separates the lift from the pendulum.
  const shield=new Figure(house);
  const a=7.62,z=rail-.15;
  const outline=y=>[[-a,y,z],[a,y,z]];
  const bottom=outline(.16),top=outline(7.4);
  for(let i=0;i<1;i++){
    shield.tri(cream,bottom[i],bottom[i+1],top[i+1]);
    shield.tri(cream,bottom[i],top[i+1],top[i]);
  }
  const guard=shield.finish().children.at(-1);
  guard.material=glass.clone();
  guard.material.opacity=.055;
  guard.userData.solidGlass=guard.userData.interior=true;

  pane(house,0,2.82,-front,15.56,5.32).userData.solidGlass=true;
  const doors=[];
  for(const s of [-1,1]){
    pane(house,s*5,3.28,front,4.82,4.33).userData.solidGlass=true;
    const leaf=group(house,s*width/2,0,front-.22),rim=new Figure(leaf);
    dynamic.add(leaf);
    pane(leaf,0,2.8,0,width-.08,5.16);
    for(const k of [-1,1])rim.box(teal,k*(width-.094)/2,2.8,0,.093,5.26,.127);
    for(const y of [.31,5.36])rim.box(brass,0,y,0,width,.19,.14);
    for(const side of [-1,1])rim.box(gold,-s*.87,2.06,side*.1,.078,1.45,.14);
    rim.finish();
    leaf.traverse(n=>n.userData.airborne=true);
    doors.push(leaf);
  }
  let opening=0;
  const local=new T.Vector3();
  animations.push((time,dt,visitor,distance,passenger,cat,guest=cat)=>{
    const p=guest??visitor;
    house.worldToLocal(local.copy(p));
    // Start the train outside the full glazing fade, even on a fast approach.
    const inside=local.x*local.x+local.z*local.z<42*42&&local.y<44;
    run(time,inside,local);
    const near=!!guest&&local.y<5.6&&local.y>-.4&&Math.abs(local.x)<aisle&&Math.abs(local.z-front)<4.85;
    opening=dt?T.MathUtils.clamp(opening+dt*(near?2.8:-1.8),0,1):Number(near);
    const x=width*.5+T.MathUtils.smoothstep(opening,0,1)*(width+.05);
    doors[0].position.x=-x;
    doors[1].position.x=x;
  });
  return {front:front*house.scale.z,width:width*house.scale.x,aisle:3.24*house.scale.x,rail:rail*house.scale.z,...belfryMap(house)};
}

export function roosterClock(house,dynamic,rise=0){
  const g=group(house,0,48.72+rise),frame=new Figure(g);
  g.name='Rooster clock';
  frame.box(ink,0,-.34,1.56,5.48,1.12,11.18);
  frame.box(gold,0,.23,1.56,5.79,.19,11.41);
  frame.box(ink,0,2.28,-3.63,4.55,4.12,.15);
  frame.box(ink,0,4.29,0,4.39,.123,7.65);
  for(const s of [-1,1]){
    frame.box(sea,s*2.137,2.238,0,.346,4.15,7.28);
    const v=(x,z)=>[s*x,5.31-x*.358,z];
    frame.tri(red,v(0,4.18),v(2.9,4.18),v(2.9,-4.18));
    frame.tri(red,v(0,-4.18),v(0,4.18),v(2.9,-4.18));
    for(const face of [-1,1]){
      frame.box(cream,s*2.122,2.242,face*3.682,.367,4.144,.24);
      frame.rod(gold,v(0,face*4.18),v(2.9,face*4.18),.116);
    }
    const z=s*3.84;
    frame.tri(ink,[-2.64,4.28,z],[2.64,4.28,z],[0,5.29,z]);
    frame.rod(gold,[0,4.69,z],[0,4.69,z+s*.13],.21);
  }
  frame.finish();
  const stage=group(g);dynamic.add(stage);
  const animate=rooster(stage);
  const time=house.userData.time={seconds:17,hr:0,sky:new T.Color(0xc6e3f7)};
  return (seconds,hr,sky)=>{
    time.seconds=seconds;time.hr=hr;
    if(sky)time.sky.copy(sky);
    animate(seconds);
  };
}
// Both views share the shutter, stride and beat of the same clock.
export function rooster(stage,interior=false){
  const show=group(stage,0,0,3.5),doors=[];show.name="Rooster hatch";
  const chick=group(show,0,.341,0),torso=group(chick),body=new Figure(torso);
  chick.name='Clock rooster';
  function attach(figure){figure.finish().children.at(-1).userData.airborne=true;}
  // The same rolling shutter opens on both sides of the illusion.
  // Its slats round the eaves and lie flat above the bird, keeping the
  // full length of the runway visible from the side gallery.
  const step=3.89/10;
  for(let j=0;j<10;j++){
    const slat=group(show),panel=new Figure(slat);
    panel.box(ink,0,0,0,3.91,step,.087);
    for(const s of [-1,1]){
      panel.box(sea,0,0,s*.053,3.71,step-.037,.03);
      for(const a of [-1,1]){
        const u=.97*a,v=j%5-2,r=.67-.25*Math.abs(v),w=.61-.25*Math.abs(v);
        panel.box(gold,u,0,s*.074,w+r,step-.052,.022);
      }
    }
    attach(panel);doors.push(slat);
  }
  oval(body,cream,0,1.33,0,.758,.81,1.073);
  oval(body,0xffdc7c,0,1.976,.53,.479,.702,.483);
  oval(body,cream,0,2.476,.649,.488,.492,.493);
  for(const s of [-1,1]){
    oval(body,0xe6c38b,s*.641,1.422,-.094,.205,.466,.693);
    oval(body,ink,s*.418,2.526,.837,.069,.091,.074);
    oval(body,red,s*.094,2.08,1.05,.128,.198,.114);
  }
  for(let i=-1;i<=1;i++){
    oval(body,red,0,3.028-.108*i*i,.648+.233*i,.13,.279,.194);
    body.rod(i===0?ink:sea,[0,1.31,-.528],[i*.436,2.246-.26*i*i,-1.35],.212,.128);
  }
  body.rod(gold,[0,2.419,1.039],[0,2.36,1.531],.19,.018,6);
  attach(body);
  const feet=[-1,1].map(s=>{
    const joint=group(chick,s*.286,0,0),leg=new Figure(joint);
    leg.rod(gold,[0,.049,0],[0,.862,0],.083);
    for(let i=-1;i<=1;i++)leg.rod(gold,[0,.063,-.078],[i*.135,.063,.272],.064,.034);
    attach(leg);return {joint};
  });
  // Use the minute hand's phase for the whole sequence, including when
  // the player changes the time. Remain behind closed doors after 15s.
  let lastOpen;
  return seconds=>{
    const ease=(a,b)=>T.MathUtils.smootherstep(seconds,a,b);
    const open=ease(0,1.45)*(1-ease(13.55,15));
    if(open!==lastOpen){
      doors.forEach((slat,j)=>{
        const y=(j+.5)*step+.35+open*4.03;
        const angle=T.MathUtils.clamp((y-3.77)/.4,0,PI/2);
        slat.rotation.x=-angle;
        slat.position.set(0,Math.min(3.77,y)+.4*sin(angle),
          .19+.4*(cos(angle)-1)-Math.max(0,y-3.77-PI*.2));
      });
      lastOpen=open;
    }
    chick.visible=interior||open>.015;
    if(!chick.visible)return open;
    const walk=ease(1.3,4.6)*(1-ease(10.25,13.6)),phase=walk*PI*(interior?16:10);
    // Even the tail clears the shutter. The gallery has a longer rail.
    chick.position.z=interior?-4.84+7.73*walk:-1.87+4.06*walk;
    chick.rotation.y=PI*(ease(8.55,10.25)+ease(13.61,15));
    torso.rotation.x=.061*sin(phase)+.18*sin(seconds*5.3)*ease(4.6,5.3)*(1-ease(7.9,8.55));
    torso.position.y=.085*Math.abs(sin(phase));
    feet.forEach(({joint},j)=>joint.position.set(sin(j*PI-PI/2)*.286,.159*Math.max(0,sin(phase+PI*j)),.228*sin(phase+j*PI)));
    return open;
  };
}
