import { address } from './directory.js?v=54';
import * as T from '../vendor/three.module.min.js';
import { Figure } from './menagerie.js?v=54';
import { garland } from './nightlights.js?v=54';

const red=0xd92f40,white=0xfffdf3,gold=0xffce5b,navy=0x254775,jade=0x158882;
const {sin,cos,PI}=Math,tau=PI*2;
const polar=(r,a,y)=>[r*sin(a),y,r*cos(a)];

// A galloping wooden horse with bent knees, bridle and a diamond saddlecloth.
function pony(g,coat,trim,mane){
  const m=new Figure(g);
  m.outline(coat,[[-1.21,-.29,.27,.46],[-.94,-.4,.48,.78],[-.3,-.43,.42,.86],
    [.47,-.35,.46,.81],[.94,-.06,.58,.57]],.45);
  m.form(coat,0,0,0,[[.01,.77,.84,.54],[.49,.54,.72,.71],[1.03,.395,.51,.86],[1.23,.34,.39,.98]],.48);
  m.outline(coat,[[.77,1,1.26,.26],[.98,.83,1.37,.46],[1.19,.78,1.26,.43],[1.61,.67,.97,.35]],.42);
  m.outline(mane,[[.01,.56,.66,.18],[.48,.67,1.25,.17],[.96,1.23,1.4,.145]]);
  m.outline(mane,[[-1.99,-.57,-.51,.11],[-1.83,-.51,-.23,.19],[-1.52,-.32,.29,.32],[-1.08,.09,.34,.24]]);
  m.block(trim,0,.285,-.264,.925,.35,1.013,.39);
  m.block(0x73422d,0,.501,-.241,.721,.17,.752,.38);
  for(const s of [-1,1]){
    m.eye(s,.215,1.123,1.144,.04);
    m.rod(coat,[s*.114,1.23,.952],[s*.18,1.594,.88],.115,.014);
    m.rod(trim,[s*.16,.83,1.51],[s*.22,1.307,.974],.037);
    m.rod(gold,[s*.15,.795,1.45],[s*.281,.795,1.45],.065);
    m.rod(mane,[s*.255,.79,1.45],[s*.34,.28,.74],.018);
    m.rod(mane,[s*.34,.28,.74],[s*.27,.59,.14],.018);
    m.tri(trim,[s*.46,.26,-.755],[s*.46,.26,.23],[s*.46,-.32,-.24]);
    m.tri(gold,[s*.465,.21,-.581],[s*.465,.21,.096],[s*.465,-.188,-.24]);
    for(const h of [-1,1]){
      const knee=[s*.276,-.6+.23*h*s,h*1.01+.26*s];
      const foot=[s*.294,-1.07+.12*h*s,h*1.158+.45*s];
      // A single carved leg. The knee shares a ring on the bisector
      // of the bend, and the two end caps sit inside the body and hoof.
      m.sweep(coat,[[s*.143,.105,h*.59,.126],[s*.209,-.068,h*.669,.211],
        [...knee,.112],[...foot,.085]],8);
      m.block(mane,foot[0],foot[1],foot[2],.226,.18,.263);
    }
  }
  m.finish(null,{weld:true});
}

// The walking surface, boarding trigger and painted ramp all share
// distances in metres measured outwards from the axle.
function gangway(g,x,y,z,scale){
  const a=g.rotation.y,u=sin(a),v=cos(a);
  const top=6.75*scale,foot=top+5.91,rise=scale*1.47+.025;
  const width=1.31;
  const deck=new T.Group();g.add(deck);deck.scale.setScalar(1/scale);
  const m=new Figure(deck),lights=[];
  const h=d=>rise*(foot-d)/(foot-top);
  const point=(s,d,above=0)=>[s,h(d)+above,d];
  const quad=(col,a,b,c,d)=>{m.tri(col,a,b,c);m.tri(col,c,d,a);};
  function strip(col,l,r,d,f,level=0){
    quad(col,point(l,d,level),point(l,f,level),point(r,f,level),point(r,d,level));
  }
  strip(jade,-width,width,top,foot);
  for(let i=1;i<20;i++){
    const d=top+i*(foot-top)/20;
    strip(0x136568,-1.07,1.07,d,d+.025,.007);
    if(i%4===0){
      const front=point(0,d-.32,.019),back=point(0,d-.18,.019);
      for(const s of [-1,1])quad(white,front,back,point(s*.49,d+.04,.019),point(s*.49,d-.10,.019));
    }
  }
  for(const s of [-1,1]){
    strip(gold,s*.99,s*1.055,top,foot,.012);
    strip(red,s*1.055,s*width,top,foot,.012);
    quad(navy,point(s*width,top),point(s*width,foot),[s*width,-.04,foot],[s*width,-.04,top]);
    m.rod(gold,point(s*width,top),point(s*width,foot),.07);
    for(let j=0;j<16;j++){
      const d=top+j*(foot-top)/16,f=top+(j+1)*(foot-top)/16;
      m.rod(j%2?white:red,point(s*width,d,.84),point(s*width,f,.84),.074);
      if(j%4===0||j===15){
        const q=j===15?f:d;
        m.rod(navy,point(s*width,q),point(s*width,q,.84),.059);
        m.rod(gold,point(s*width,q,.79),point(s*width,q,.92),.093);
        lights.push(point(s*width,q,.97));
      }
    }
  }
  m.finish();
  deck.children.at(-1).userData.stairDeck=true;
  garland(deck,lights,0xffe4a6,.38,2.2);
  const along=(px,pz)=>(px-x)*u+(pz-z)*v;
  const side=(px,pz)=>Math.abs((px-x)*v-(pz-z)*u);
  return {
    approach:{x:x+u*foot,z:z+v*foot,size:3.55},
    place(p,exit){
      const d=foot+(exit?1.26:1.94);
      p.set(x+u*d,y,z+v*d);
      return (exit?PI:0)-a;
    },
    floor(px,pz){
      const d=along(px,pz);
      if(d>=top&&d<=foot&&side(px,pz)<=width)return y+h(d);
    },
    clear(px,pz){
      const d=along(px,pz),s=side(px,pz);
      return d<top||d>foot+.24||s>width+.32||s<width-.31;
    },
    ready(p){
      const d=along(p.x,p.z);
      return d>=top&&d<top+1.41&&side(p.x,p.z)<width-.2&&Math.abs(p.y-y-h(d))<.13;
    }
  };
}

export function carousel(parent,x,y,z,scale,dynamic,animations){
  const g=new T.Group();
  g.name='Pavilion';g.position.set(x,y,z);g.scale.setScalar(scale);parent.add(g);
  g.rotation.y=-.54;
  address(g,78,'Carousel',true,14.36*scale,14.36*scale,{side:2.18,front:9.47,round:true,stand:true});
  const ramp=gangway(g,x,y,z,scale);
  const m=new Figure(g);
  const trim=(r,h0,h1,col)=>m.rod(col,[0,h0,0],[0,h1,0],r,r,60);
  function stripe(profile,n,colors) {
    for(let i=0;i<n*3;i++){
      const a=i*tau/(3*n),b=(i+1)*tau/(3*n),c=colors[Math.floor(i/3)%colors.length];
      for(let j=1;j<profile.length;j++){
        const [r,h]=profile[j-1],[u,k]=profile[j];
        m.tri(c,polar(r,a,h),polar(r,b,h),polar(u,a,k));
        m.tri(c,polar(r,b,h),polar(u,b,k),polar(u,a,k));
      }
    }
  }
  // Round stepped apron, carved centre drum and mirrored panels.
  trim(7.18,0,.23,navy);trim(7,.23,.34,gold);
  trim(6.81,.34,1.18,red);trim(6.91,1.18,1.31,gold);trim(6.79,1.31,1.47,white);
  trim(2.44,1.47,1.88,navy);trim(2.27,1.88,2.06,gold);
  stripe([[2.13,2.06],[2.13,7.86]],24,[jade,0x75bdbe]);
  trim(2.39,7.86,8.12,gold);trim(2.69,8.12,8.55,red);
  for(let i=0;i<12;i++){
    const a=tau*i/12;
    m.rod(gold,polar(2.16,a,2.06),polar(2.16,a,7.86),.066);
    m.rod(white,polar(2.17,a,4.94),polar(2.17,a,5.83),.33,.016,6);
    m.rod(white,polar(2.17,a,4.94),polar(2.17,a,4.05),.33,.016,6);
  }
  // Swollen eaves taper to a tall, solid scarlet cap and a forked pennant.
  trim(6.96,8.55,8.72,navy);trim(7.18,8.72,8.96,gold);
  stripe([[7.12,8.96],[7.04,9.6],[6.76,10.18],[6.17,10.77],[5.14,11.46],
    [3.72,12.43],[2.39,13.78],[1.53,15.05],[1.16,15.89]],20,[red,white]);
  trim(1.33,15.89,16.12,gold);
  stripe([[1.36,16.12],[.81,17.24],[.4,18.49],[.136,19.72]],20,[red]);
  m.rod(gold,[0,19.68,0],[0,22.26,0],.062);
  m.rod(gold,[0,22.14,0],[0,22.39,0],.14);
  const fly=[[0,22.05,0],[1.39,22,.39],[3.73,22.28,.2],[2.73,21.5,.29],
    [3.26,21.22,.14],[1.39,20.73,.39],[0,20.65,0]];
  for(const [a,b,c] of [[0,1,5],[0,5,6],[1,2,3],[1,3,5],[3,4,5]])m.tri(navy,fly[a],fly[b],fly[c]);
  const bulbs=[];
  for(let j=0;j<40;j++){
    const a=tau*j/40,b=a+tau/40,k=(a+b)/2;
    m.tri(white,polar(6.84,a,1.17),polar(6.84,b,1.17),polar(6.86,k,.355));
    m.tri(j%2?red:navy,polar(7.09,a,8.73),polar(7.09,b,8.73),polar(7.09,k,8.03));
    m.rod(gold,polar(7.09,k,8.04),polar(7.09,k,7.87),.095,.076);
    m.rod(white,polar(7.1,a,8.84),polar(7.29,a,8.84),.098,.095);
    bulbs.push(polar(7.32,a,8.84));
  }
  garland(g,bulbs,0xffdf91,.59,2.8);
  garland(g,Array.from({length:20},(_,i)=>polar(1.37,i*tau/20,16)),0xffde8a,.44);
  m.finish();
  const ride=new T.Group(),seats=[],poles=new Figure(ride);
  ride.name='Carousel';g.add(ride);dynamic.add(ride);
  const colors=[[white,red,0xc67532],[0x814127,jade,0x462d27],[0x263e55,red,0xffd96b],[0xe99857,navy,0x7c3c25]];
  for(let i=0;i<8;i++){
    const a=tau*i/8;
    const seat=new T.Group();
    seat.position.set(...polar(4.94,a,4));seat.rotation.y=a-PI/2;ride.add(seat);
    pony(seat,...colors[i%4]);seats.push(seat);
    const pole=a-.077;
    poles.rod(gold,polar(4.94,pole,1.46),polar(4.94,pole,8.6),.078);
    for(const h of [1.7,8.31])poles.rod(0xb46a30,polar(4.94,pole,h-.25),polar(4.94,pole,h+.25),.165,.126);
  }
  poles.finish();
  // The circular platform is the obstacle. Moving horses never leave it.
  ride.traverse(o=>o.userData.airborne=true);
  const rate=.37;
  animations.push(t=>{
    ride.rotation.y=-rate*t;
    seats.forEach((seat,i)=>{
      seat.position.y=4.27+.82*sin(2.4*t+3*i);
      seat.rotation.x=.087*cos(2.4*t+3*i);
    });
  });
  // Pick the horse which will pass the ramp at the end of the jump.
  const mount=new T.Vector3(),radial=new T.Vector3(),side=new T.Vector3();
  const start=new T.Vector3(),first=new T.Vector3(),target=new T.Vector3(),eye=new T.Vector3();
  const facing=new T.Quaternion(),facingEnd=new T.Quaternion(),rotation=new T.Euler();
  const {lerp,smoothstep}=T.MathUtils;
  let age=0,seat,quiet;
  const jump=.87;
  return {
    ...ramp,position:mount,
    board(cat,camera,reduced){
      quiet=reduced;age=0;
      start.copy(cat.position);mount.copy(start);
      first.copy(camera.position);facing.copy(camera.quaternion);
      const phase=-ride.rotation.y+(quiet?0:rate*jump);
      seat=seats[Math.round(phase*8/tau)%8];
      cat.root.visible=true;
    },
    ride(dt,cat,camera,view){
      age+=dt;
      seat.localToWorld(mount.set(0,.593,-.36));
      radial.set(mount.x-x,0,mount.z-z).normalize();
      side.set(radial.z,0,-radial.x);
      const u=quiet?1:T.MathUtils.clamp((age-.13)/(jump-.13),0,1);
      const t=quiet?1:smoothstep(age,jump-.17,jump+.81);
      const lift=4*u*(1-u);
      target.lerpVectors(start,mount,u);
      target.y+=lift*2.27;
      cat.root.visible=t<.97;
      if(cat.root.visible)cat.onHorse(target,Math.atan2(radial.x,radial.z),age,u);
      // Turn over the shoulder on the tail side of the brass pole.
      const yaw=Math.atan2(radial.x,radial.z)-view.yaw;
      const pitch=T.MathUtils.clamp(view.pitch-.19,-1.46,1.46);
      const arc=PI*t,pull=lerp(4.17,.51,t);
      eye.copy(target).addScaledVector(radial,cos(arc)*pull+.8*t)
        .addScaledVector(side,sin(arc)*pull);
      eye.y+=lerp(2.26,.81,t);
      camera.position.lerpVectors(first,eye,quiet?1:smoothstep(age,0,.78));
      camera.up.set(0,1,0);
      target.y+=.47;
      camera.lookAt(target);
      camera.quaternion.slerp(facing,quiet?0:1-smoothstep(age,0,.42));
      facingEnd.setFromEuler(rotation.set(pitch,yaw+PI,0,'YXZ'));
      camera.quaternion.slerp(facingEnd,smoothstep(t,.48,1));
    }
  };
}
