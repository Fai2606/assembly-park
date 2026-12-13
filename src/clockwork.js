import * as T from '../vendor/three.module.min.js';
import { Figure } from './menagerie.js?v=31';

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
      const pair=group(p),feet=new Figure(pair);
      for(const k of [-1,1]){
        const x=s*k*.233,z=k*.39;
        feet.rod(coat,[x,.363,z],[x,.114,z+.035],.113,.071);
        oval(feet,pink,x,.081,z+.11,.088,.072,.154);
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
      mouse.position.y=.065*Math.abs(cos(phase));
      mouse.rotation.x=.069*sin(phase*2);
      pairs.forEach((foot,j)=>{
        const a=phase+j*PI;
        foot.position.set(0,.169*Math.max(0,sin(a)),.265*cos(a));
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

function movement(casework){
  const metal=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,
    emissive:0x361e0e,specular:0x654526,shininess:22});
  const bronze=0xbba67c,brass=0xe5d599,light=0xfff6d9;
  const sizes=new Map();
  function wheel(n,x,y,z,sign,color,rate=11,flat=false){
    if(!sizes.has(n))sizes.set(n,[]);
    sizes.get(n).push({x,y,z,color,flat,speed:sign*rate/n,phase:sign<0?PI/n:0});
  }
  // Three planes of gears. Each meshed pair advances the same number
  // of teeth per second in opposite directions.
  for(const s of [-1,1]){
    for(const y of [2,5.5]){
      wheel(12,s*1.2,y,-5.21,1,brass);
      wheel(20,s*3.6,y,-5.21,-1,bronze);
      wheel(12,s*6,y,-5.21,1,light);
    }
    wheel(20,4.2*s,3.8,-4.27,-1,brass);
    wheel(12,6.6*s,3.8,-4.27,1,light);
    for(const y of [1.4,6.2])wheel(12,4.2*s,y,-4.27,1,bronze);
    wheel(20,2.4*s,3.8,-3.3,-1,light,11/3);
    wheel(12,4.8*s,3.8,-3.3,1,bronze,11/3);
    wheel(12,6.6*s,3.8,-3.3,-1,brass,11/3);
    // Two shaft assemblies run horizontally along the side walls.
    for(const y of [1.25,3.8,6.35]){
      wheel(20,s*6.23,y,.25,1,brass,15,true);
      wheel(12,s*6.23,y,2.65,-1,light,15,true);
    }
  }
  wheel(36,0,3.8,-4.27,1,light);
  wheel(12,0,3.8,-3.3,1,brass,11/3);
  const batches=[];
  for(const [n,parts] of sizes){
    const mesh=new T.InstancedMesh(gearBlank(n),metal,parts.length);
    mesh.name=n+'-tooth wheels';
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    parts.forEach(({color},i)=>mesh.setColorAt(i,new T.Color(color)));
    casework.add(mesh);
    batches.push({mesh,parts});
  }
  const pivot=group(casework,0,7.17,-2.57),bob=new Figure(pivot);
  bob.box(0xffc85c,0,-2.64,0,.145,5.32,.11);
  bob.rod(0xb36d33,[0,-5.4,-.12],[0,-5.4,.04],.72,.72,24);
  bob.rod(gold,[0,-5.4,.04],[0,-5.4,.15],.72,.62,24);
  bob.rod(0xffe9a4,[0,-5.4,.15],[0,-5.4,.21],.49,.3,24);
  bob.finish();
  const pose=new T.Object3D();
  return time=>{
    pivot.rotation.z=.37*sin(PI*time);
    for(const {mesh,parts} of batches){
      for(let i=0;i<parts.length;i++){
        const {x,y,z,speed,flat,phase}=parts[i];
        pose.position.set(x,y,z);
        pose.rotation.set(flat?-PI/2:0,0,phase+speed*time);
        pose.updateMatrix();
        mesh.setMatrixAt(i,pose.matrix);
      }
      mesh.instanceMatrix.needsUpdate=true;
    }
  };
}

export function clockGallery(house,dynamic,animations){
  const front=6.15,width=2.32,aisle=4.43,rail=-1.87;
  const teal=0x164654,night=0x112739,oak=0x6f422e,brass=0xe5ae53;
  const frame=new Figure(house);
  frame.box(night,0,3.78,-5.87,15.64,7.56,.25);
  frame.box(teal,0,7.4,0,15.64,.2,12);
  frame.box(teal,0,6.48,front,15.66,2.04,.48);
  frame.box(cream,0,7.48,front,20.65,.33,1.36);
  frame.box(gold,0,7.22,front+.28,15.74,.09,.23);
  frame.box(brass,0,5.54,front+.28,15.74,.16,.23);
  // Inlaid fan above the sliding doors.
  for(const s of [-1,1]){
    for(const [x,h] of [[4.24,.1],[4.98,-.14],[5.67,-.38]]){
      frame.box(brass,s*x,6.53+h,6.43,2*(7.4-x),.083,.08);
    }
    for(const x of [width+.12,7.59]){
      frame.box(teal,s*x,2.8,front,.36,5.46,.68);
      frame.box(gold,s*x,2.8,6.501,.08,5.44,.039);
      for(const y of [.44,5.17])frame.box(cream,s*x,y,front,.55,.6,.8);
    }
    frame.box(teal,s*5, .58,front,4.83,.91,.49);
    frame.box(brass,s*5,1.08,front,4.83,.1,.6);
    for(const x of [4.2,5.8])frame.box(teal,s*x,3.27,front,.11,4.31,.2);
    // Low barriers hold the visitor clear of both the flywheels and pendulum.
    frame.box(teal,s*aisle,.32,1.72,.27,.35,7.46);
    frame.box(brass,s*aisle,1.16,1.72,.14,.12,7.46);
    for(let j=0;j<7;j++)frame.box(brass,s*aisle,.79,rail+1.2*j,.112,.7,.112);
  }
  for(let j=-5;j<=5;j++){
    const a=j*PI/11;
    frame.rod(gold,[sin(a)*.49,6.04+cos(a)*.49,6.46],[sin(a),6.04+cos(a),6.46],.036,.08,5);
  }
  frame.rod(gold,[0,6.04,6.39],[0,6.04,6.5],.38,.34,16);
  frame.box(teal,0,.31,rail,8.8,.32,.26);
  frame.box(brass,0,1.16,rail,8.85,.12,.14);
  for(let j=-3;j<=3;j++)frame.box(brass,j*1.11,.79,rail,.112,.74,.112);
  frame.finish();

  const floor=new Figure(house);
  for(let i=0;i<12;i++)floor.box(i%2?0xa76744:0x9b5e40,0,.11,i-5.33,15.62,.164,.996);
  for(const s of [-1,1])for(const x of [3.76,3.93])floor.box(brass,s*x,.196,2.18,.055,.006,7.96);
  floor.finish().children.at(-1).userData.pavement=true;

  const machine=group(house),rods=new Figure(machine);
  machine.name='Clock movement';
  machine.userData.interior=true;
  for(let j=-4;j<=4;j++){
    rods.box(oak,1.78*j,3.77,-5.63,.52,7.1,.18);
    rods.box(brass,1.78*j,3.77,-5.51,.084,7.1,.1);
  }
  for(const y of [.48,3.8,7.08])rods.box(0xb97a47,0,y,-5.49,15.5,.18,.22);
  for(const s of [-1,1]){
    for(const z of [.25,2.65]){
      rods.rod(oak,[s*6.23,.2,z],[s*6.23,7.31,z],.216,.216,10);
      for(const y of [.6,2.55,5.02,7])rods.rod(brass,[s*6.23,y-.15,z],[s*6.23,y+.15,z],.37,.37,10);
    }
    for(const x of [2.4,4.8,6.6])rods.rod(oak,[s*x,3.8,-3.12],[s*x,3.8,-3.85],.12);
    rods.box(0x9a6330,s*4.44,3.8,-3.82,5.7,.26,.21);
    rods.box(brass,s*7.24,3.8,-3.82,.2,7.32,.28);
    rods.box(oak,s*4.2,3.8,-4.73,.33,7.28,.27);
  }
  rods.rod(brass,[0,3.8,-5.76],[0,3.8,-3.29],.17,.17,10);
  rods.finish();
  const run=movement(machine);
  run(0);
  machine.traverse(n=>n.userData.airborne=true);
  machine.visible=false;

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
    if(!machine.visible&&!opening)return;
    if(machine.visible)run(time);
    house.worldToLocal(local.copy(p));
    const near=machine.visible&&local.y<5.6&&local.y>-.4&&Math.abs(local.x)<aisle&&Math.abs(local.z-front)<4.55;
    opening=dt?T.MathUtils.clamp(opening+dt*(near?2.8:-1.8),0,1):Number(near);
    const x=width*.5+T.MathUtils.smoothstep(opening,0,1)*(width+.05);
    doors[0].position.x=-x;
    doors[1].position.x=x;
  });
  return {front,width,aisle,rail};
}

export function roosterClock(house,dynamic){
  const g=group(house,0,48.72,3.5),frame=new Figure(g);
  g.name='Rooster clock';
  frame.box(ink,0,-.34,-.34,5.48,1.12,7.98);
  frame.box(gold,0,.23,-.325,5.79,.19,8.3);
  frame.box(ink,0,2.28,-3.7,4.66,4.12,.23);
  frame.box(ink,0,4.29,-1.73,4.39,.123,4.11);
  for(const s of [-1,1]){
    frame.box(sea,s*2.137,2.238,-1.83,.346,4.15,3.935);
    frame.box(cream,s*2.122,2.242,.182,.367,4.144,.24);
    frame.rod(red,[0,5.09,-1.71],[s*2.97,4.09,-1.71],.13,.14);
    const v=(x,z)=>[s*x,5.31-x*.358,z];
    frame.tri(red,v(0,.68),v(2.9,.68),v(2.9,-4.24));
    frame.tri(red,v(0,-4.24),v(0,.68),v(2.9,-4.24));
    frame.rod(gold,v(0,.68),v(2.9,.68),.116);
  }
  frame.tri(ink,[-2.64,4.28,.34],[2.64,4.28,.34],[0,5.29,.34]);
  frame.rod(gold,[0,4.69,.34],[0,4.69,.47],.21);
  frame.finish();
  const show=group(g),doors=[];
  dynamic.add(show);
  for(const s of [-1,1]){
    const hinge=group(show,1.96*s,.35,.19),panel=new Figure(hinge);
    panel.box(ink,-s*.977,1.954,0,1.951,3.89,.13);
    panel.box(sea,-s*.987,1.954,.084,1.632,3.55,.044);
    for(const k of [0,1])for(const q of [-1,1]){
      const y=.978+k*1.917;
      panel.tri(gold,[-s*.976,y+.79,.119],[-s*.976+.576*q,y,.119],[-s*.976,y-.79,.119]);
    }
    panel.finish();doors.push({hinge,s});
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
  body.rod(gold,[0,2.419,1.039],[0,2.36,1.531],.19,.018,6);body.finish();
  const feet=[-1,1].map(s=>{
    const joint=group(chick,s*.286,0,0),leg=new Figure(joint);
    leg.rod(gold,[0,.049,0],[0,.862,0],.083);
    for(let i=-1;i<=1;i++)leg.rod(gold,[0,.063,-.078],[i*.135,.063,.272],.064,.034);
    leg.finish();return joint;
  });
  show.traverse(o=>o.userData.airborne=true);
  return hour=>{
    // One outing every three park hours, including midnight.
    const u=hour%3;
    const ease=(a,b)=>T.MathUtils.smootherstep(u,a,b);
    const open=ease(0,.055)*(1-ease(.46,.52));
    for(const {hinge,s} of doors)hinge.rotation.y=s*open*1.83;
    chick.visible=open>.015;
    if(!chick.visible)return;
    const walk=ease(.05,.172)*(1-ease(.34,.46)),phase=walk*PI*10;
    chick.position.z=-1.87+4.06*walk;
    chick.rotation.y=PI*ease(.288,.346);
    torso.rotation.x=.061*sin(phase)+.18*sin(u*84)*ease(.18,.207)*(1-ease(.258,.28));
    torso.position.y=.085*Math.abs(sin(phase));
    feet.forEach((leg,j)=>leg.position.set(sin(j*PI-PI/2)*.286,.159*Math.max(0,sin(phase+PI*j)),.228*sin(phase+j*PI)));
  };
}
