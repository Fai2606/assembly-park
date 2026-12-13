import * as T from '../vendor/three.module.min.js';
import { Figure } from './menagerie.js?v=31.4';

const {PI,cos,sin}=Math;
const gold=0xffd65b,cream=0xfff4da,red=0xdc2b42,ink=0x142f50,sea=0x198584,pink=0xe99e95;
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
  mesh.join(0xb1753e,front,back);
  const inner=h=>Array.from({length:front.length},(_,i)=>at(i/5-.5,3.91,h));
  mesh.join(0xffde83,front,inner(-.18));
  mesh.join(0xb48346,back,inner(.18));
  mesh.join(0x914226,ring(3.91,.18),ring(3.91,-.18));
  mesh.join(0xeda946,ring(3.91,.04),ring(3.88,-.12));
  mesh.join(0xe3ae4f,ring(3.88,-.12),ring(3.74,-.24));
  mesh.join(0x77412b,ring(3.74,-.24),ring(3.74,.18));
  for(let i=0;i<48;i+=4){
    mesh.rod(0xd89240,at(i,3.81,0),at(i,3.21,0),.155,.108,6);
    mesh.rod(0xffe2a8,at(i,4.05,-.17),at(i,4.05,-.26),.078,.055,6);
  }
  mesh.join(0xffca57,ring(3.15,-.11),ring(3.31,-.11));
  mesh.join(0xad6332,ring(3.15,-.11),ring(3.15,.12));
  mesh.join(0xa05b23,ring(3.31,-.11),ring(3.31,.12));
  mesh.finish();
  const gear=parent.children.at(-1);
  gear.material=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x60351b,shininess:27});
  gear.position.set(0,12.35,.68);
  const upper=gear.clone();
  upper.position.y=21.35;upper.scale.setScalar(.84);
  parent.add(upper);
  return time=>{gear.rotation.y=time*.154;upper.rotation.y=-time*.242;};
}

// The first train sits well above the 7.5-unit gallery. The 4.2 pitch
// spacing lets a 36-tooth wheel mesh with a 20-tooth wheel in either axis.
const trainLevels=[11.9,16.1,20.3,24.5];
const sideZ=-2.42,shaftZ=[1.9,4.3],shaftX=6.12;
function towerShaft(parent){
  const f=new Figure(parent),lights=new Figure(parent);
  const teal=0x15505a,iron=0x24394b,gilt=0xd58c38,bronze=0x895433;
  // Deep wall recesses, long shafts and braces across successive levels.
  for(const s of [-1,1]){
    f.box(0x102938,0,18.3,s*5.69,15.6,21.64,.12);
    f.box(0x133044,s*7.74,18.3,0,.1,21.64,11.4);
    for(const z of [-5.14,5.14]){
      f.box(teal,7.21*s,18.16,z,.62,21.99,.66);
      f.box(gilt,6.93*s,18.16,z,.14,21.99,.28);
      for(const y of [8.1,15.9,24.9,28.38]){
        f.box(iron,0,y,z,15.22,.46,.56);
        f.box(gilt,0,y-.21,z,15.22,.085,.62);
        if(y>9)f.rod(teal,[7.2*s,y-2.7,z],[4.35*s,y,z],.18,.16,6);
        lights.box(0xffcd73,3.1*s,y-.28,z,5.55,.06,.15);
      }
    }
    for(const z of shaftZ){
      const x=s*shaftX;
      f.rod(bronze,[x,8.1,z],[x,28.8,z],.216,.216,10);
      for(const y of [8.1,12.35,15.9,21.35,24.9,28.38]){
        f.rod(gilt,[x,y-.34,z],[x,y+.34,z],.346,.346,10);
        f.rod(0xffd878,[x,y-.1,z],[x,y+.1,z],.391,.391,10);
      }
    }
    for(const x of [2.9,4.62]){
      const z=4.87;
      f.rod(gilt,[x*s,8.1,z],[x*s,28.8,z],.081,.081,7);
      const y=(s*x>0?12:20)+x*.45;
      f.rod(gilt,[x*s,y-1.72,z],[x*s,y+1.72,z],.37,.37,12);
      for(const u of [-1,1])f.rod(bronze,[s*x,y+u*1.39,z],[s*x,y+u*1.61,z],.43,.43,12);
    }
    for(const y of [8.1,15.9,24.9,28.38]){
      f.box(teal,s*5.96,y,0,1.46,.27,10.4);
      f.box(gilt,s*5.23,y,0,.14,.42,10.5);
      for(let j=0;j<=8;j++)f.box(gilt,s*5.23,y+.47,1.22*j-4.88,.068,1,.069);
      f.box(gilt,s*5.23,y+.98,0,.092,.085,9.88);
    }
    for(const y of trainLevels){
      f.rod(bronze,[s*7.72,y,sideZ],[s*6.93,y,sideZ],.24,.24,10);
      f.rod(gilt,[s*7.57,y,sideZ],[s*7.43,y,sideZ],.49,.49,10);
    }
    for(const x of [4.2,0])if(x||s>0){
      f.box(bronze,x*s,18.3,-5.42,.42,21.77,.3);
      for(const y of trainLevels)f.rod(gilt,[x*s,y,-5.43],[x*s,y,-4.23],.152);
    }
  }
  // The nearer trains sit on two crossbars. The first central axle
  // extends through the small wheel to carry the long pendulum.
  for(const y of [trainLevels[0],trainLevels[2]]){
    f.box(iron,0,y,-3.83,12.6,.28,.21);
    for(let i=-2;i<=2;i++)f.rod(gilt,[i*2.4,y,-3.88],
      [i*2.4,y,!i&&y===trainLevels[0]?-2.48:-3.36],.137,.137,10);
  }
  // A backlit chapter ring at the top of the shaft.
  const point=(i,r,h)=>[r*sin(i*PI/30),h,.68+r*cos(i*PI/30)];
  f.box(iron,0,29,0,15.56,.17,11.3);
  f.rod(gilt,[0,28.63,.68],[0,28.96,.68],4.74,4.74,60);
  lights.rod(0xffe7aa,[0,28.52,.68],[0,28.6,.68],4.51,4.51,60);
  for(let i=0;i<60;i++){
    const hour=i%5===0;
    f.rod(iron,point(i,hour?3.42:3.94,28.47),point(i,4.29,28.47),hour?.129:.053,.054,4);
    if(hour)f.rod(bronze,point(i,.25,28.42),point(i,3.45,28.42),.07,.045,5);
  }
  f.finish();
  f.parent.children.at(-1).material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x161827});
  lights.finish().children.at(-1).material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  return crownGear(parent);
}

function movement(casework){
  const metal=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,
    emissive:0x361e0e,specular:0x654526,shininess:22});
  const bronze=0xbba67c,brass=0xe5d599,light=0xfff6d9;
  const sizes=new Map();
  function wheel(n,x,y,z,sign,color,rate=11,flat=false){
    if(!sizes.has(n))sizes.set(n,[]);
    sizes.get(n).push({x,y,z,color,flat,speed:sign*rate/n,phase:sign<0?PI/n:0});
  }
  const shaft=group(casework),spin=towerShaft(shaft);
  for(const [i,y] of trainLevels.entries()){
    const large=i%2===0;
    wheel(large?36:20,0,y,-4.27,large?-1:1,large?light:bronze);
    for(const s of [-1,1]){
      wheel(large?20:36,4.2*s,y,-4.27,large?1:-1,brass);
      wheel(large?36:20,7.13*s,y,sideZ,large?-1:1,light,15);
      sizes.get(large?36:20).at(-1).side=s;
    }
    if(large){
      wheel(12,0,y,-3.35,-1,brass,11/3);
      for(const s of [-1,1]){
        wheel(20,2.4*s,y,-3.35,1,light,11/3);
        wheel(12,4.8*s,y,-3.35,-1,bronze,11/3);
      }
    }
  }
  for(const s of [-1,1])for(const y of [10.1,18.5,26.9]){
    wheel(20,s*shaftX,y,shaftZ[0],1,brass,15,true);
    wheel(12,s*shaftX,y,shaftZ[1],-1,light,15,true);
  }
  // The last rotor lies flat, silhouetted against the light well.
  wheel(36,0,27.83,.68,-1,bronze,9,true);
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
  const pivot=group(casework,0,trainLevels[0],-2.57),bob=new Figure(pivot);
  const drop=trainLevels[0]-2.16;
  pivot.name='Gallery pendulum';
  bob.box(0xffc85c,0,-drop/2,0,.16,drop,.11);
  bob.rod(0xb36d33,[0,-drop,-.06],[0,-drop,.06],.86,.86,32);
  for(const s of [-1,1]){
    bob.rod(gold,[0,-drop,s*.06],[0,-drop,s*.15],.86,.75,32);
    bob.rod(0xffe9a4,[0,-drop,s*.15],[0,-drop,s*.21],.61,.38,32);
  }
  bob.finish().children[0].material=metal;
  const pose=new T.Object3D();
  return (time,inside=false)=>{
    pivot.rotation.z=.236*sin(PI*time);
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
  const teal=0x164654,brass=0xe5ae53;
  // Mirror the arcade surround, leaving the rear centre pane uninterrupted.
  const frame=new Figure(house);
  frame.box(teal,0,7.4,5.48,15.64,.2,1.06);
  frame.box(teal,0,6.48,front,15.66,2.04,.48);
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
    rails.box(teal,s*aisle,.32,1.72,.27,.35,7.46);
    rails.box(brass,s*aisle,1.16,1.72,.14,.12,7.46);
    for(let j=0;j<7;j++)rails.box(brass,s*aisle,.79,rail+1.2*j,.112,.7,.112);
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
  run(0);
  machine.traverse(n=>n.userData.airborne=true);

  const glass=new T.MeshPhongMaterial({color:0x8edbee,transparent:true,opacity:.22,
    depthWrite:false,side:T.DoubleSide,shininess:39});
  glass.forceSinglePass=true;
  const plane=new T.PlaneGeometry();
  function pane(parent,x,y,z,w,h){
    const sheet=new T.Mesh(plane,glass);
    sheet.position.set(x,y,z);
    sheet.scale.set(w,h,1);
    parent.add(sheet);
    return sheet;
  }
  // A single three-sided glass guard keeps a jumping cat clear of the
  // moving parts. The collision map only needs these six static triangles.
  const shield=new Figure(house);
  const a=aisle+.15,z=rail-.15;
  const outline=y=>[[-a,y,front],[-a,y,z],[a,y,z],[a,y,front]];
  const bottom=outline(.16),top=outline(7.4);
  for(let i=0;i<3;i++){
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
    for(const x of [-.43,-.12])rim.rod(0xcce6df,[x,3.39,.012],[x+.65,4.74,.012],.029,.029,4);
    rim.finish();
    leaf.traverse(n=>n.userData.airborne=true);
    doors.push(leaf);
  }
  let opening=0;
  const local=new T.Vector3();
  animations.push((time,dt,visitor,distance,passenger,cat)=>{
    const p=cat??visitor;
    house.worldToLocal(local.copy(p));
    const inside=Math.abs(local.x)<7.8&&local.z<front&&local.z>rail-1&&local.y>-.4&&local.y<8;
    run(time,inside);
    const near=local.y<5.6&&local.y>-.4&&Math.abs(local.x)<aisle&&Math.abs(local.z-front)<4.55;
    opening=dt?T.MathUtils.clamp(opening+dt*(near?2.8:-1.8),0,1):Number(near);
    const x=width*.5+T.MathUtils.smoothstep(opening,0,1)*(width+.05);
    doors[0].position.x=-x;
    doors[1].position.x=x;
  });
  return {front,width,aisle,rail};
}

export function roosterClock(house,dynamic){
  const g=group(house,0,48.72),frame=new Figure(g);
  g.name='Rooster clock';
  // The two clock faces share a continuous roof and landing. A thin
  // centre wall separates the two birds when they retreat inside.
  frame.box(ink,0,-.34,0,5.48,1.12,14.3);
  frame.box(gold,0,.23,0,5.79,.19,14.65);
  frame.box(ink,0,2.28,0,4.55,4.12,.1);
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
  // Animate one local rig. Each moving part draws both its front and
  // rear copy in a single call, rotated to face out of its own doorway.
  const show=new T.Group(),doors=[];
  show.position.z=3.5;
  const stage=group(g),birds=group(stage);
  dynamic.add(stage);
  const reverse=new T.Matrix4().makeRotationY(PI),back=new T.Matrix4();
  function pair(parent,figure){
    const joint=figure.finish(),{geometry,material}=joint.children[0];
    const mesh=new T.InstancedMesh(geometry,material,2);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.boundingSphere=new T.Sphere(new T.Vector3(0,2,0),8);
    mesh.userData.airborne=true;
    parent.add(mesh);
    return ()=>{
      mesh.setMatrixAt(0,joint.matrixWorld);
      mesh.setMatrixAt(1,back.multiplyMatrices(reverse,joint.matrixWorld));
      mesh.instanceMatrix.needsUpdate=true;
    };
  }
  for(const s of [-1,1]){
    const hinge=group(show,1.96*s,.35,.19),panel=new Figure(hinge);
    panel.box(ink,-s*.977,1.954,0,1.951,3.89,.13);
    panel.box(sea,-s*.987,1.954,.084,1.632,3.55,.044);
    for(const k of [0,1])for(const q of [-1,1]){
      const y=.978+k*1.917;
      panel.tri(gold,[-s*.976,y+.79,.119],[-s*.976+.576*q,y,.119],[-s*.976,y-.79,.119]);
    }
    doors.push({hinge,s,update:pair(stage,panel)});
  }
  const chick=group(show,0,.341,0),torso=group(chick),body=new Figure(torso);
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
  const updateBody=pair(birds,body);
  const feet=[-1,1].map(s=>{
    const joint=group(chick,s*.286,0,0),leg=new Figure(joint);
    leg.rod(gold,[0,.049,0],[0,.862,0],.083);
    for(let i=-1;i<=1;i++)leg.rod(gold,[0,.063,-.078],[i*.135,.063,.272],.064,.034);
    return {joint,update:pair(birds,leg)};
  });
  // Use the minute hand's phase for the whole sequence, including when
  // the player changes the time. Remain behind closed doors after 15s.
  let lastOpen;
  return seconds=>{
    const ease=(a,b)=>T.MathUtils.smootherstep(seconds,a,b);
    const open=ease(0,1.45)*(1-ease(13.55,15));
    if(open!==lastOpen){
      for(const {hinge,s,update} of doors){
        hinge.rotation.y=s*open*1.83;
        hinge.updateWorldMatrix(true,false);
        update();
      }
      lastOpen=open;
    }
    birds.visible=open>.015;
    if(!birds.visible)return;
    const walk=ease(1.3,4.6)*(1-ease(10.25,13.6)),phase=walk*PI*10;
    chick.position.z=-1.87+4.06*walk;
    chick.rotation.y=PI*ease(8.55,10.25);
    torso.rotation.x=.061*sin(phase)+.18*sin(seconds*5.3)*ease(4.6,5.3)*(1-ease(7.9,8.55));
    torso.position.y=.085*Math.abs(sin(phase));
    feet.forEach(({joint},j)=>joint.position.set(sin(j*PI-PI/2)*.286,.159*Math.max(0,sin(phase+PI*j)),.228*sin(phase+j*PI)));
    chick.updateWorldMatrix(true,true);
    updateBody();
    for(const foot of feet)foot.update();
  };
}
