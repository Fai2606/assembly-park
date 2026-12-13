import * as T from '../vendor/three.module.min.js';
import { Figure } from './menagerie.js?v=27';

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

export function noonClock(house,dynamic){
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
    const u=hour%12;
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
