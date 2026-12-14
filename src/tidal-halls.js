import * as T from '../vendor/three.module.min.js';
import {Figure,group,finish,drum,oval,hose,arch,cos,sin,PI,tau,sides} from './scenics.js?v=38';
import {stone,marble,jade,slate,ink,gilt,patina,brass,mint,gold,pink,ice,blue,rose,band,crystal,column,fan,portal} from './thalassa.js?v=38';
import {buttons} from './tideways.js?v=38';
import {sanctuary} from './sea-king.js?v=38';

// An open oculus lets a diver drop through the roof. Keep the span low
// enough for the underwater coaster that passes from east to west.
function lantern(f,l){
  const X=25.94,Z=15.73,r=10.42;
  for(let j=0;j<88;j++){
    const pt=(i,h,outer)=>{
      const a=i*tau/88,u=sin(a),v=cos(a),d=outer?Math.min(X/Math.abs(u),Z/Math.abs(v)):r;
      return [u*d,h,5+v*d];
    };
    for(const h of [31.94,33.12]){
      const a=pt(j,h,0),b=pt(j,h,1),c=pt(j+1,h,1),d=pt(j+1,h,0);
      f.tri(j%2?patina:slate,a,b,c);f.tri(j%2?patina:slate,a,c,d);
    }
    for(const k of [0,1]){
      const a=pt(j,31.94,k),b=pt(j,33.12,k),c=pt(j+1,33.12,k),d=pt(j+1,31.94,k);
      f.tri(j%2?stone:jade,a,b,c);f.tri(j%2?stone:jade,a,c,d);
    }
    if(j%2===0)f.rod(brass,pt(j,31.91,0),pt(j,31.91,1),.078);
  }
  for(const y of [31.88,33.17]){
    band(f,[brass,gilt,marble,gilt],0,y,5,r-.1,1.81,88);
    band(l,mint,0,y,5,r+1.77,.17,88);
    band(f,gilt,0,y,5,r+2.5,.27,88);
  }
  for(const s of sides){
    const z=5+s*15.79;
    f.box(patina,0,31.92,z,52.97,2.09,1.87);
    f.box(gilt,0,30.88,z,53.37,.24,2.19);
    f.box(marble,0,33.12,z,53.06,.24,2.22);
    for(let i=-18;i<=18;i++){
      const x=i*1.393;
      f.box(jade,x,32,z+s*.951,1.22,1.57,.215);
      for(const v of sides)f.tri(i%3?gilt:marble,[x,32.7,z+1.066*s],[x+v*.497,32,z+1.066*s],[x,31.3,z+1.066*s]);
    }
    for(let i=0;i<3;i++){
      const x=s*(23.79-i*.68);
      f.rod(brass,[x,31.11-i*.26,20.82],[x,21.77-i*.27,20.82],.092);
      crystal(l,[ice,gold,mint],x,20.6-i*.27,20.82,.34,2.1);
    }
    const x=25*s;
    f.box(stone,x,31.31,5,2.58,1.27,31.78);
    f.box(brass,x,30.56,5,2.67,.23,31.89);
  }
}
// A tide clock in one aisle, a nautilus in the other. Opening the
// innermost shutters sends a visible response up the entire gallery.
function relief(root,i){
  const color=i?gold:mint;
  const hub=group(root),f=new Figure(hub),l=new Figure(hub);
  function layer(z,r,c){f.rod(c,[0,0,z-.22],[0,0,z],r,r,44);}
  layer(0,6.73,patina);layer(.17,6.38,brass);layer(.32,6.11,slate);layer(.48,5.48,ink);
  for(let j=0;j<36;j++){
    const a=j*tau/36;
    const at=(d,b=a)=>[d*sin(b),d*cos(b),.377];
    f.tri(j%2?gilt:stone,at(5.58,a-.061),at(5.58,a+.061),at(6.049));
  }
  band(l,color,0,0,.498,5.18,.08,64,true);
  const g=group(hub,0,0,.6),a=new Figure(g),b=new Figure(g);
  if(i){
    for(let j=0;j<16;j++){
      const u=j*PI/8;
      const q=(t,d,z)=>[d*sin(t),d*cos(t),z];
      for(const s of sides){
        a.tri(s>0?brass:gilt,q(u,1.59,.54),q(u+s*.161,2.41,0),q(u,j%2?3.7:4.79,.19));
        b.tri(color,q(u,1.84,.61),q(u+s*.035,2.16,.51),q(u,j%2?3.18:4.19,.31));
      }
    }
  }else{
    // Logarithmic shell with individually coloured chambers.
    const point=(u,k)=>[k*sin(u),k*cos(u),.085+.061*k];
    for(let j=0;j<87;j++){
      const u=j*.149,r=1.46+.27*u,h=1.46+.27*(u+.149);
      const c=[jade,stone,patina][Math.floor(j/4)%3];
      a.tri(c,point(u,r),point(u+.149,h),point(u,r-1.52));
      a.tri(c,point(u,r-1.52),point(u+.149,h-1.52),point(u+.149,h));
      b.rod(color,point(u,r),point(u+.149,h),.078);
      if(j%4===0)a.rod(gilt,point(u,r-1.51),point(u,r),.053);
    }
  }
  oval(b,color,0,0,.53,1.47,1.47,.41,22,8);
  band(a,gilt,0,0,.65,1.51,.12,36,true);
  finish(a,b);finish(f,l);
  // A smaller echo of the dial faces the cross-aisle.
  hub.position.set(i?35:-35,9.27,-14.17);
  const side=hub.clone();side.position.set(i?42.17:-42.17,8.86,6.21);
  side.rotation.y=(i?-1:1)*PI/2;side.scale.setScalar(.682);root.add(side);
  const other=side.children[0],surge=group(root),rays=new Figure(surge);
  for(let j=0;j<42;j++){
    const a=tau*j/42,pt=d=>[d*sin(a),d*cos(a),.6];
    rays.rod(color,pt(5.33),pt(j%2?6.18:7.33),.065,.029);
  }
  finish(new Figure(surge),rays);surge.position.copy(hub.position);
  return (state,t)=>{
    const age=state.age(i),kick=T.MathUtils.smootherstep(age,0,2.3);
    g.rotation.z=other.rotation.z=(i?1:-1)*(.056*t+tau*kick+.43*age);
    surge.visible=age>0;surge.rotation.z=-age*.43;
    surge.scale.setScalar(.633+.39*T.MathUtils.smootherstep(age,0,.69)+.027*sin(t*3));
    g.position.z=other.position.z=.6+1.82*kick;
  };
}

// The front of the temple is completely open to the sea. The rollercoaster
// crosses above the roof of the two side galleries.
export function arcade(root){
  const f=new Figure(root),l=new Figure(root);
  lantern(f,l);
  for(const s of sides){
    f.box(slate,22.04*s,.21,6,35.9,.42,46);
    if(s>0){
      f.box(slate,0,.21,16.56,8.18,.42,24.88);
      f.box(slate,0,.21,-10.55,8.18,.42,12.9);
    }
    for(let j=0;j<5;j++)f.box(j%2?jade:stone,20*s,.37-j*.077,29.56+j*1.16,40,.09,1.16);
    f.box(jade,s*34.68,19.46,5,18.72,1.16,41.26);
    f.box(gilt,s*34.68,18.77,5,19.06,.23,41.51);
    f.box(patina,s*34.68,20.43,5,19.74,.83,42.16);
    for(let j=0;j<5;j++){
      const x=s*34.68;
      f.box(j%2?stone:jade,x,20.96+j*.56,5,18-j*3.19,.57,40-j*1.08);
    }
    f.box(stone,s*43.08,9.51,5,1.54,19,41);
    f.box(patina,34.5*s,9.68,-15,18.53,19.34,1.4);
    for(let i=0;i<5;i++){
      const x=s*(9.86+i*3.53);
      drum(f,i%2?jade:patina,x,0,-17.26,1.62,33-i*2.47);
      drum(f,brass,x,33-i*2.47,-17.26,1.68,.54);
      crystal(l,[ice,mint,gold],x,33.53-i*2.47,-17.26,.84,2.43);
    }
    for(let j=0;j<4;j++){
      const x=s*(4.16+j*1.88);
      f.box(gilt,x,.481,22,.075,.063,13.84);
    }
    for(let j=0;j<10;j++){
      const x=s*(3+j*3.32),z=26.5+2.58*sin(j*.31);
      for(const v of sides)l.rod(s<0?mint:gold,[x-1.02*s,.53,z+v*.84],[x,.53,z],.102);
    }
  }
  f.box(ink,0,15.7,-18.28,21.37,31.4,1.08);
  arch(f,[slate,stone,brass,patina],0,20,-15.9,11.56,2.23,1.91,60);
  arch(l,[gold],0,20,-14.89,11.43,.13,.19,60);
  finish(f,l);
}
function switchPlate(root,i){
  const [x,z]=buttons[i],p=group(root,x,0,z),c=i?gold:mint;
  const base=new Figure(p),rim=new Figure(p);
  for(const [h,r,t,b,k] of [[0,6.1,.72,5.62,stone],[.72,5.82,.31,5.82,gilt],[1.03,5.47,1.21,4.91,patina],
    [2.24,5.11,.21,5.11,brass],[2.45,4.91,.49,4.91,ink]])drum(base,k,0,h,0,r,t,b,42);
  for(let j=0;j<24;j++)oval(rim,c,5.22*sin(j*tau/24),1.68,5.22*cos(j*tau/24),.17);
  finish(base,rim);
  const pad=group(p),a=new Figure(pad),b=new Figure(pad);
  drum(a,red,0,0,0,4.28,1.62,4.19,48);
  drum(b,c,0,1.62,0,4.19,.24,4.04,48);
  drum(a,patina,0,1.87,0,3.71,.08,3.76,48);
  band(b,c,0,1.97,0,3.16,.115);
  for(let j=-1;j<=1;j++)for(const s of sides)b.rod(c,[1.56*s,2,.97*j-.47],[0,2,.97*j+.41],.124);
  finish(a,b);
  const cue=group(p,0,7.94,0),arrow=new Figure(cue);
  for(let j=0;j<3;j++)for(const s of sides)arrow.rod(c,[s*1.74,j*1.42+1.2,0],[0,j*1.42,0],.193,.216);
  for(let j=0;j<4;j++)band(arrow,c,0,j*1.23-2.23,0,3.84+.17*j,.079);
  finish(new Figure(cue),arrow);
  const wave=group(p),g=new Figure(wave);
  for(let j=0;j<3;j++)band(g,c,0,4.91-.27*j,0,1+j*.15,.08);
  finish(new Figure(wave),g);
  return (s,t)=>{
    const age=s.age(i);
    pad.position.y=2.6-1.32*T.MathUtils.smootherstep(age,0,.32);
    cue.visible=!s.hit(i);cue.position.y=7.41+.72*sin(t*3.12);
    wave.visible=age>0&&age<1.03;wave.scale.set(2+age*5,1,2+age*5);
  };
}
// The forward windows of a phone can frame the statue but neither arch.
// Cast a pair of luminous currents into that central field of view. After
// the first visit, the current runs across the nave to the opposite aisle.
function currents(root){
  const streams=[];
  for(const side of sides){
    const c=side<0?mint:gold,prototype=group(root),m=new Figure(prototype);
    for(const v of sides){
      const a=[-1.18,v*.91,0],b=[.2,0,0],d=[.68,0,0],e=[-.96,v*1.13,0];
      m.tri(c,a,b,d);m.tri(c,d,e,a);
      m.tri(c,[-1.12,0,0],[-.69,v*.205,0],[-.15,0,0]);
    }
    finish(new Figure(prototype),m);
    const fish=[prototype];
    while(fish.length<5){const next=prototype.clone();root.add(next);fish.push(next);}
    function curve(samples){
      return new T.CatmullRomCurve3(samples.map(([x,z,y=4])=>new T.Vector3(x*side,y,z)));
    }
    const entry=curve([[3.61,39,5.31],[14,36],[29.4,33],[35,27],[35,16,4.86]]);
    const across=curve([[-32,7,5.32],[-24,5.46],[-16,6.17],[-7,10.33],[0,11],[7,10.33],[16,6.17],[24,5.46],[32,7,5.32]]);
    const home=curve([[32,7,5.23],[23,5.46],[15,5.94],[9,7.24],[3.66,5.28,6.41]]);
    const ahead=new T.Vector3();
    streams.push((state,t)=>{
      const path=state.open?home:state.mask?across:entry;
      const lit=state.hit(side>0?1:0);
      for(const [i,q] of fish.entries()){
        q.visible=state.open||!lit;
        if(!q.visible)continue;
        const u=(t*(path===across?.122:.171)+i/fish.length)%1;
        path.getPointAt(u,q.position);path.getPointAt(Math.min(1,u+.014),ahead);
        ahead.sub(q.position);
        q.rotation.y=Math.atan2(-ahead.z,ahead.x);
        q.position.y+=.28*sin(3*t+i);
        q.scale.setScalar(Math.min(1,10*u,10*(1-u))*(path===entry?1:.77));
      }
    });
  }
  return (s,t)=>{for(const update of streams)update(s,t);};
}
const red=0xe2503d;
export function* tidalHalls(root){
  const moves=[currents(root)];
  for(const [i,[x,z]] of buttons.entries()){
    const s=i?1:-1,c=i?gold:mint;
    portal(root,x,24.12,0,c,true);
    const f=new Figure(root),l=new Figure(root);
    for(const j of [-1,0,1]){
      const a=group(root,35*s,0,j*10.43);
      portal(a,0,1,0,c);
      column(f,l,41.45*s,j*10.43+1,18.54,1,c);
      fan(f,40.13*s,.42,j*10.43+2,5.22,j?jade:rose,j);
    }
    for(const k of [-1,1])for(let j=0;j<7;j++){
      const x=s*35+k*5.42,v=6+j*3.3;
      oval(l,c,x,.65,v,.24,.09,.37);
    }
    for(let j=0;j<8;j++){
      const a=-.4+j*.23;
      const u=26.12+12.27*sin(a),v=22.91+8*cos(a);
      oval(l,c,u*s,.66,v,.27,.12,.34);
    }
    for(let j=0;j<3;j++){
      const a=s*(17.76+2.71*j);
      column(f,l,a,-13.66,26.51-j*2,.86,c);
    }
    const color=[c,ice,gold];
    crystal(l,color,x,21.89,23,.94,4.11);
    for(let j=-3;j<=3;j++)f.rod(brass,[x+j*2.16,19.19,26.46],[x+j*2.16,20.43,26.46],.152);
    // Flooded ceiling ribs and the thin inlaid channel between pad and hall.
    for(let j=0;j<11;j++){
      const v=23-j*3.53;
      f.box(slate,x,18.49,v,18,.31,.64);
      l.box(c,x,18.29,v,9.91,.073,.16);
    }
    for(const a of [4.63,5.17,5.64]){
      const col=a===5.17?c:gilt;
      (a===5.17?l:f).rod(col,[s*7,.62,a],[s*32,.62,a],.069);
    }
    finish(f,l);moves.push(switchPlate(root,i),relief(root,i));yield;
  }
  moves.push(sanctuary(root));yield;
  return (state,time)=>moves.forEach(fn=>fn(state,time));
}
