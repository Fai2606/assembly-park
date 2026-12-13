import * as T from '../vendor/three.module.min.js';
import { Figure } from './menagerie.js?v=31.4';
import { garland } from './nightlights.js?v=32.9';
import { lawn } from './land.js?v=31';
import { hatShop, danceParty, danceCenter } from './clubhouse.js?v=32.9';

const {PI,sin,cos,abs}=Math, tau=2*PI;
const navy=0x193956,teal=0x21777e,blue=0x497db0,cream=0xfff3d6,red=0xd23541,
  gold=0xffc449,steel=0x608494,pale=0xd0e0e0;
const glass=new T.MeshLambertMaterial({color:0x82cff2,transparent:true,opacity:.16,
  side:T.DoubleSide,depthWrite:false});
glass.forceSinglePass=true;
const plane=new T.PlaneGeometry();
function node(parent,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
}
function pane(g,x,y,z,w,h,fixed=false){
  const sheet=new T.Mesh(plane,glass);
  sheet.position.set(x,y,z);sheet.scale.set(w,h,1);
  sheet.userData.solidGlass=fixed;
  g.add(sheet);
}
function sign(parent,text,y,z,w,h){
  const canvas=document.createElement('canvas');
  canvas.width=384;canvas.height=64;
  const c=canvas.getContext('2d');
  c.fillStyle='#173452';c.fillRect(0,0,384,64);
  c.font='bold 46px sans-serif';c.textAlign='center';c.fillStyle='#fff3cc';
  c.fillText(text,192,49,318);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const label=new T.Mesh(plane,new T.MeshBasicMaterial({map}));
  label.position.set(0,y,z);label.scale.set(w,h,1);parent.add(label);
}
function round(r,y,n=32){
  return Array.from({length:n},(_,i)=>[r*sin(i*tau/n),y,r*cos(i*tau/n)]);
}
function moving(g,dynamic){
  dynamic.add(g);
  g.traverse(n=>n.userData.airborne=true);
}

function slidingDoors(g,dynamic,y,z,entry=false){
  const width=entry?1.34:1.13,height=entry?2.56:2.53;
  const leaves=[-1,1].map(s=>{
    const leaf=node(g,s*width/2,y,z),f=new Figure(leaf);
    if(entry){
      pane(leaf,0,height/2,0,width-.035,height-.04);
      f.box(gold,-s*.48,1.19,0,.064,.86,.16);
      f.rod(pale,[-.38,1.46,.008],[.14,2.27,.008],.024);
      f.rod(pale,[-.19,1.46,.008],[.33,2.27,.008],.013);
    }else{
      f.box(steel,0,height/2,0,width,height,.076);
      f.box(navy,0,1.38,0,.88,2.08,.09);
      for(const u of [-.27,0,.27])f.box(gold,u,1.39,0,.032,1.53-abs(u),.108);
    }
    for(const u of [-1,1])f.box(entry?navy:gold,u*(width-.05)/2,height/2,0,.05,height,.117);
    for(const v of [.074,height-.074])f.box(entry?steel:navy,0,v,0,width,.148,.127);
    f.finish();moving(leaf,dynamic);return leaf;
  });
  let open=0;
  return (active,dt)=>{
    if(open===Number(active))return;
    open=dt?T.MathUtils.clamp(open+(active?3.8:-2.6)*dt,0,1):Number(active);
    const offset=width*(.5+T.MathUtils.smoothstep(open,0,1));
    leaves[0].position.x=-offset;leaves[1].position.x=offset;
  };
}

// All three lifts open towards +Z on the street and -Z upstairs.
function lobby(g,dynamic,label,front,w,h){
  const f=new Figure(g),tint=label==='Sky deck'?blue:teal;
  const bottom=lawn-g.position.y+.085;
  const paving=new Figure(g);
  paving.box(0xefe2bd,0,bottom-.06,0,w,.12,front*2+.12);
  for(let i=-2;i<=2;i++){
    const x=i*1.7;
    paving.box(0xc5ae8f,x,bottom+.004,0,.03,.008,front*2);
  }
  paving.box(tint,0,bottom+.01,front-1.82,2.53,.018,3.76);
  for(const s of [-1,1])paving.box(gold,s*1.12,bottom+.023,front-1.8,.048,.012,3.68);
  paving.finish().children.at(-1).userData.pavement=true;
  f.box(teal,0,h/2,-front,w,h,.2);
  for(const s of [-1,1]){
    f.box(tint,s*(w/2-.1),h/2,0,.2,h,front*2);
    for(const y of [.28,h-.26])f.box(cream,s*(w/2-.19),y,0,.1,.16,front*2);
    const bay=w*.5-1.4;
    f.box(steel,s*(1.4+bay/2),.32,front,bay,.64,.24);
    f.box(cream,s*(1.4+bay/2),.62,front,bay,.1,.32);
    pane(g,s*(1.4+bay/2),1.67,front,bay,2.15,true);
    const n=w>12?4:2;
    for(let j=0;j<=n;j++)f.box(pale,s*(1.4+bay*j/n),1.44,front,.13,2.88,.25);
    f.box(gold,s*1.405,1.42,front+.145,.05,2.66,.058);
    // Fluted porcelain pilasters frame the elevator.
    const x=s*2.78;
    f.box(tint,x,h/2,front-3.84,.67,h,.69);
    for(const u of [-.18,0,.18])f.box(cream,x+u,h/2,front-3.485,.044,h-.52,.04);
    for(const y of [.19,h-.19])f.box(gold,x,y,front-3.84,.75,.14,.78);
  }
  f.box(steel,0,h-.25,front,w,.5,.32);
  f.box(red,0,2.99,front+.24,4.53,.6,.83);
  f.box(gold,0,2.73,front+.66,4.54,.074,.037);
  sign(g,label.toUpperCase(),3.02,front+.666,3.71,.48);
  garland(g,[-1.96,1.96].map(x=>[x,3.02,front+.68]),0xffe9b5,.92);
  f.finish();
  return slidingDoors(g,dynamic,bottom,front-.19,true);
}

function shaft(g,dynamic,z,lo,hi,height){
  const casing=node(g,0,0,z),walls=new Figure(casing),lining=new Figure(casing);
  dynamic.add(casing);
  const length=hi-lo,top=hi+height;
  walls.box(teal,0,top-.061,0,3.04,.12,3.04);
  for(const s of [-1,1]){
    walls.box(teal,s*1.51,(top+lo)/2,0,.16,top-lo,3.08);
    // The far wall on one floor becomes the opening on the other.
    const start=s>0?lo+2.58:lo,end=s>0?top:hi;
    walls.box(navy,0,(start+end)/2,s*1.47,3.02,end-start,.125);
    for(const x of [-1.07,1.07])lining.box(steel,x,(start+end)/2,s*1.39,.082,end-start,.08);
    for(let i=4;i<length-.75;i+=2.63){
      lining.box(i%5<2?cream:teal,0,lo+i,s*1.385,2.8,.087,.05);
    }
  }
  const landings=[lo,hi].map((y,i)=>{
    const dir=i?-1:1,gate=node(casing,0,y,0);gate.rotation.y=i?PI:0;
    const f=new Figure(gate),h=i?height:3.3;
    for(const s of [-1,1]){
      f.box(navy,s*1.57,h/2,1.66,.89,h,.18);
      f.box(gold,s*1.17,1.31,1.764,.066,2.62,.06);
      f.box(steel,s*1.82,h/2,1.78,.17,h,.19);
      f.box(teal,s*1.76,h/2,1.5,.87,h,.05);
      for(const j of [0,1]){
        const v=2.78+j*.164;
        f.rod(gold,[s*.23,v-.062*dir,1.79],[0,v+.062*dir,1.79],.033);
      }
    }
    f.box(navy,0,(h+2.54)/2,1.66,2.41,h-2.54,.17);
    f.box(gold,0,2.58,1.765,2.4,.063,.06);
    f.finish();
    return slidingDoors(gate,dynamic,0,1.565);
  });
  walls.finish();
  lining.finish().children.at(-1).userData.airborne=true;
  const platform=node(casing,0,lo),p=new Figure(platform);
  p.box(steel,0,-.114,0,2.83,.22,2.79);
  p.rod(navy,[0,-.015,0],[0,.012,0],1.29,1.29,24);
  p.join(gold,round(1.08,.016,24),round(1.14,.016,24));
  p.finish();moving(platform,dynamic);
  casing.traverse(n=>n.layers.enable(3));
  return {platform,landings};
}

function panorama(g,dynamic,y,height,r){
  const f=new Figure(g);
  // The open trunk flares into the floor. None of its rings cap the lift.
  const profile=[[9.05,3.7,pale],[11,2.38,0x94b6d8],[29,2.31,0x94b6d8],
    [31.2,5.87,steel],[y-.4,7.46,cream],[y,7.46,red]];
  for(let i=1;i<profile.length;i++){
    const [a,b]=profile[i-1],[c,d,tint]=profile[i];
    f.join(tint,round(b,a),round(d,c));
  }
  for(let j=0;j<6;j++){
    const a=j*PI/3;
    f.rod(steel,[2.38*sin(a),11,2.38*cos(a)],[2.31*sin(a),29,2.31*cos(a)],.093);
  }
  const roof=y+height;
  f.rod(cream,[0,roof,0],[0,roof+.7,0],7.49,7.22,40);
  f.rod(blue,[0,roof+.7,0],[0,roof+2.08,0],7.22,3.74,40);
  f.rod(steel,[0,roof+2.08,0],[0,roof+2.8,0],3.75,1.83,32);
  f.rod(cream,[0,roof+2.8,0],[0,roof+3.94,0],1.84,.74,24);
  f.rod(steel,[0,roof+3.94,0],[0,roof+8.68,0],.28,.124,12);
  f.rod(red,[0,roof+8.68,0],[0,roof+9.11,0],.24,.24,12);
  f.finish();
  garland(g,[[0,roof+9,0]],0xff744f,1.99);
  const drum=node(g,0,y),trim=new Figure(drum);
  drum.rotation.y=PI/20;
  drum.name='Revolving sky deck';
  const n=20;
  const at=(i,r,h)=>[sin(i*tau/n)*r,h,cos(i*tau/n)*r];
  for(let i=0;i<n;i++){
    const a=at(i,1.64,0),b=at(i+1,1.64,0),c=at(i,r,0),d=at(i+1,r,0);
    const tint=i%2?0xbbdbd5:0xa9ced0;
    trim.tri(tint,a,b,d);trim.tri(tint,a,d,c);
    trim.rod(steel,at(i,r,0),at(i,r,height),.061,.061,6);
    trim.rod(cream,at(i,r-.07,.52),at(i+1,r-.07,.52),.044);
    trim.rod(gold,at(i,r-.1,height-.27),at(i+1,r-.1,height-.27),.046);
    trim.tri(cream,at(i-.12,5.95,.014),at(i+.12,5.95,.014),at(i,6.39,.014));
    trim.box(i%2?cream:gold,...at(i,7.43,-.18),.17,.26,.17);
  }
  for(const [h,r1,r2,tint] of [[0,r,7.46,cream],[.01,2.32,2.46,navy],[.01,5.7,5.79,gold],
    [.01,6.57,r,steel],[height-.015,r-.64,r,navy]]){
    trim.join(tint,round(r1,h,n),round(r2,h,n));
  }
  trim.finish();moving(drum,dynamic);
  garland(drum,round(7.51,-.16,40),0xffd68c,1.5);
  const windows=new T.Mesh(new T.CylinderGeometry(r,r,height,n,1,true),glass);
  windows.position.y=y+height/2;
  windows.userData.solidGlass=true;g.add(windows);
  return drum;
}

function privateFloor(g,y,center,party){
  const shell=node(g,0,y),f=new Figure(shell);
  const w=party?4.43:8.68,d=party?6.47:8.68,h=party?1.55:50.35-y;
  for(const s of [-1,1]){
    f.box(party?navy:teal,(w-.09)*s,h/2,0,.18,h,2*d);
    f.box(party?navy:teal,0,h/2,(d-.09)*s,2*w-.36,h,.18);
    f.box(party?navy:cream,(w+1.5)/2*s,-.092,0,w-1.5,.18,2*d);
    const end=center+s*1.5;
    f.box(party?navy:cream,0,-.092,(end+s*d)/2,3,.18,abs(end-s*d));
  }
  if(party){
    // A dark curved lining follows the actual striped roof, including its ends.
    const liner=new T.Mesh(new T.CylinderGeometry(4.23,4.23,12.67,20,1,false,-PI/2,PI),
      new T.MeshBasicMaterial({color:0x112541,side:T.BackSide}));
    liner.rotation.x=-PI/2;liner.position.y=1.53;shell.add(liner);
  }else{
    f.box(cream,0,h-.08,0,2*w,.16,2*d);
  }
  // The machinery has one fixed footprint. Individual hats never enter
  // the collision map, including when the belt is moving.
  if(!party)f.box(navy,0,.37,-4.96,15.12,.74,6.3);
  f.finish();
  return shell;
}

export function towerLift(g,dynamic,animations,stop){
  const workshop=stop==='hatworks',party=stop==='disco',enclosed=workshop||party;
  const label=workshop?'Hat works':party?'Disco':'Sky deck';
  const front=workshop?8.78:party?6.62:5.21,w=workshop?17.58:party?9.17:10.3;
  const y=workshop?44.44:party?15.32:29+2.7*1.4,height=workshop?50.35-y:party?3.82:2.47*1.4;
  const center=front-5.21,lo=lawn+.085-g.position.y,r=6.96;
  const entrance=lobby(g,dynamic,label,front,w,workshop?3.53:3.77);
  const cap=new Figure(g);
  const h=workshop?3.43:3.77;
  // Ceiling strips around the open shaft and upper ledge.
  for(const top of enclosed?[h]:[h,9.05])for(const s of [-1,1]){
    cap.box(pale,s*(w/4+.87),top-.11,0,w/2-1.3,.24,front*2+.54);
    const far=s*(front+.27),end=center+s*1.52;
    cap.box(pale,0,top-.11,(far+end)/2,3.04,.24,abs(far-end));
  }
  cap.finish();
  const {platform,landings}=shaft(g,dynamic,center,lo,y,height);
  const drum=enclosed?null:panorama(g,dynamic,y,height,r);
  const shop=enclosed?privateFloor(g,y,center,party):null;
  if(shop){dynamic.add(shop);shop.visible=false;}
  let build,work;
  const angle=g.rotation.y,u=sin(angle),v=cos(angle);
  const x=g.position.x+center*u,z=g.position.z+center*v;
  const lift={x,z,angle,workshop,party,label,stop,lower:lawn+.085,upper:g.position.y+y,spin:0,ride:null,
    room:workshop?'hatshop':party?'party':'panorama',landing:workshop?-3.76:party?-3.25:-5.56,
    dance:party?danceCenter-center:null,revolving:!!drum,
    approach:{x:x+8.23*u,z:z+8.23*v,size:3.44},
    side:p=>(p.x-x)*v-(p.z-z)*u,depth:p=>(p.x-x)*u+(p.z-z)*v,
    point:(d,side=0)=>[x+d*u+side*v,z+d*v-side*u],
    floor(px,pz,py){
      const a=(px-x)*v-(pz-z)*u,b=(px-x)*u+(pz-z)*v;
      if(py>this.upper-.25&&py<this.upper+height){
        if(party?abs(a)<4.43&&abs(b+center)<6.47:workshop?abs(a)<8.64&&abs(b+center)<8.64:a*a+b*b<r*r)return this.upper;
      }
      if(py<this.lower+3.84&&abs(a)<w/2&&abs(b+center)<front+.12)return this.lower;
      return null;
    },
    prepare(complete=false){
      if(!shop||work)return;
      build??=party?danceParty(shop):hatShop(shop);
      let step;
      do{step=build.next();}while(complete&&!step.done);
      if(step.done){
        work=step.value;
        shop.traverse(n=>n.layers.set(3));
      }
      if(complete){shop.visible=true;work(0);}
    }
  };
  animations.push((time,dt,visitor,distance,passenger,cat)=>{
    lift.spin=drum?tau*dt/60:0;
    if(drum)drum.rotation.y+=lift.spin;
    const near=cat&&abs(cat.x-x)<16&&abs(cat.z-z)<16;
    const d=near?lift.depth(cat):Infinity,side=near?abs(lift.side(cat)):Infinity;
    const above=near&&cat.y>lift.upper-.42&&cat.y<lift.upper+height,ground=near&&cat.y<lift.lower+3.4;
    const ride=near&&lift.ride;
    entrance(ground&&abs(d-5.21)<3.13&&side<2.88,dt);
    landings[0](ground&&side<1.96&&d>-.25&&d<4.44&&(!ride||ride.t<.47||ride.leaving),dt);
    landings[1](above&&side<1.96&&d<.25&&d>-4.44&&(!ride||ride.t<.47||ride.leaving),dt);
    platform.position.y=ride?cat.y-g.position.y:above?y:lo;
    if(shop){
      if(ride||above)lift.prepare(above);
      shop.visible=!!(work&&near&&cat.y>lift.upper-5&&cat.y<lift.upper+height);
      if(shop.visible&&work)work(time);
    }
  });
  return lift;
}
