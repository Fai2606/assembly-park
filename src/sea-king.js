import {Figure,group,finish,drum,oval,hose,arch,cos,sin,PI,tau,sides} from './scenics.js?v=38';
import {stone,marble,jade,slate,ink,gilt,patina,brass,mint,gold,pink,ice,blue,rose,band,crystal,column,fan,shafts} from './thalassa.js?v=38';
import {locks,pillars,trackX,trackZ} from './tideways.js?v=38';

function robe(f,l){
  // The folded mantle is one continuous shell, gathered above the belt.
  let prev;
  for(const [y,r,d,k] of [[5.55,4.55,3.83,.28],[5.83,4.59,3.85,.28],[6.15,4.34,3.7,.29],
    [7,4.13,3.58,.3],[10.7,3,2.82,.25],[12,2.87,2.45,.22],[12.5,2.67,2.39,.14]]){
    const row=Array.from({length:96},(_,i)=>{
      const a=i*tau/96,fold=cos(16*a+y*.43)*k;
      return [(r+fold)*sin(a),y+.15*sin(3*a),(d+fold)*cos(a)];
    });
    if(prev)f.join(y===5.83?gilt:y===6.15?patina:jade,prev,row);prev=row;
  }
  for(const [y,r,h,c] of [[12.05,2.95,.46,brass],[12.51,2.93,.18,gilt],[12,3,.115,gilt]])
    drum(f,c,0,y,0,r,h);
  oval(f,gilt,0,12.33,2.98,.83,.83,.29);
  oval(l,mint,0,12.33,3.28,.42,.43,.19);
  f.form(stone,0,0,0,[[12.48,5.26,4.44],[13.92,5.7,4.55],[15.75,7.92,4.83],[17.03,8.52,4.8],[17.82,6.23,3.61],[18.3,3.35,3.12]],.5);
  for(const s of sides){
    oval(f,stone,s*1.68,16.04,1.55,1.98,1.17,1.07);
    oval(f,stone,s*3.83,16.68,0,1.37,1.32,1.65);
  }
  for(let i=0;i<6;i++)hose(f,[i===0||i===5?gilt:i%2?jade:patina],.25,
    [[-4.57,16.9,.34],[-3.33,17.9-i*.23,1.77],[-1.96,16.8-i*.33,2.42],[.13,15.27-i*.32,2.57],[2.73,14.21-i*.35,1.41],[2.8,13.53-i*.25,.38]],19);
}
function countenance(f,l){
  // Recesses under the diadem, sculpted brows and overlapping curls.
  drum(f,stone,0,17,0,1.78,3,1.55);
  f.form(marble,0,0,.38,[[18.52,2.09,1.9,.62],[19.52,3.75,3.28,.25],[20.85,4.52,3.93,.12],
    [22.38,4.38,4.05,.05],[23.31,3.9,3.73],[23.8,2.8,2.95]],.61);
  f.form(stone,0,0,2.32,[[20.03,.44,.36,.29],[20.24,.78,.91,.18],[21.23,.43,.47],[21.68,.64,.48]],.42);
  for(const s of sides){
    oval(f,stone,s*1.37,20.34,1.87,.61,.7,.38);
    oval(f,ink,s*.91,20.98,2.28,.57,.22,.14);
    oval(l,mint,s*.9,20.99,2.4,.34,.095,.06);
    hose(f,[stone],.215,[[s*.15,21.17,2.5],[s*.76,21.47,2.49],[s*1.66,21.48,2.11],[s*1.98,21.26,1.62]],12);
    oval(f,stone,s*2.16,20.66,.37,.37,.75,.47);
    for(let j=0;j<5;j++)hose(f,[j%2?slate:patina],.46,
      [[s*1.24,23.31,-1.16+j*.43],[s*2.42,22.41,-1.95+j*.67],[s*(2.96-j*.14),20.48,-1.95+j*.76],
        [s*(2.69+j*.09),19.34,-2.13+j*.71],[s*(3.42-j*.27),18.14,-1.95+j*.71],[s*(3.64-j*.34),18.68,-2+j*.78]],17);
    for(let j=0;j<3;j++)hose(f,[j%2?jade:patina],.21,
      [[.08*s,20.1-j*.13,2.61],[s*.56,19.97-j*.16,2.92],[s*1.32,19.51-j*.1,2.71],[s*1.65,19.63,2.43]],11);
  }
  oval(f,slate,0,19.39,2.12,1.95,.64,.49);
  for(let i=-5;i<=5;i++){
    const x=i*.37,y=16.3+.29*Math.abs(i),z=3.39-.031*i*i;
    hose(f,[i%2?patina:slate],.274,[[x,19.59,2.45-i*i*.02],[x*1.07+.14,18.88,z-.35],[x-.15,18.06,z],
      [x*.86,y+.16,z+.18],[x*.75+.23,y,z+.34],[x*.65+.31,y+.24,z+.45]],16);
  }
  drum(f,patina,0,22.11,.4,2.54,1.13,2.66,36);
  drum(f,gilt,0,22.21,.4,2.62,.24,2.62,36);
  for(let k=0;k<18;k++){
    const a=k*tau/18;
    const p=(b,r,h)=>[r*sin(b),h,.4+r*cos(b)];
    const top=p(a,3.1,24.24+(k%2?.02:1.24));
    f.tri(gilt,p(a-.177,2.67,22.54),top,p(a,2.93,22.57));
    f.tri(brass,p(a,2.93,22.57),top,p(a+.177,2.67,22.54));
    oval(l,k%2?gold:mint,...p(a,2.9,22.77),.123,.18,.123,8,5);
  }
  crystal(l,[ice,gold,mint],0,21.89,3.38,.44,2.19);
}
function idol(root){
  const p=group(root),f=new Figure(p),l=new Figure(p);
  p.name='Poseidon • keeper of the tide clock';
  for(const [y,r,h,c] of [[4.51,6,.3,patina],[4.81,5.83,.18,gilt],[4.99,5.48,.46,stone],[5.45,5.69,.22,brass]])
    drum(f,c,0,y,0,r,h,r,48);
  robe(f,l);countenance(f,l);
  for(const s of sides){
    const hand=s>0?16.19:12.43;
    const elbow=[s*5.36,13.86,.7],wrist=[s*6.14,hand,3.26];
    f.rod(stone,[s*3.73,16.76,0],elbow,1.23,.87);
    oval(f,stone,...elbow,.94);
    f.rod(stone,elbow,wrist,.93,.57);
    f.rod(gilt,[s*5.97,.8*hand+2.77,2.74],wrist,.86,.76,18);
    oval(f,marble,s*6.18,hand+.16,3.71,.93,.55,1.02);
    for(let i=0;i<4;i++){
      const x=s*(5.56+i*.415);
      hose(f,[marble],.195,[[x,hand+.1,4.18],[x,hand+.3,4.81],[x,hand+.65,5.04],[x,hand+1.03-.05*i,5.04]],8);
    }
    oval(f,stone,s*5.32,hand+.57,3.75,.29,.58,.46);
  }
  // Lower palm cradles an enormous spiralling ammonite.
  const shell=[];
  for(let i=0;i<44;i++){
    const a=i*.34,r=1.79-i*.039;
    shell.push([-6.1+r*sin(a),14.19+r*cos(a),4.03+i*.019]);
  }
  hose(f,[marble,stone,marble,brass],.41,shell,62);
  finish(f,l);
  const orb=group(p,6.11,18.21,4.08),t=new Figure(orb),g=new Figure(orb);
  oval(g,0x80e5d9,0,0,0,1.38);
  for(let j=0;j<3;j++){
    const b=j*PI/3,pts=[];
    for(let i=0;i<=24;i++){
      const a=i%24*tau/24;pts.push([1.49*sin(a)*cos(b),1.49*cos(a),1.49*sin(a)*sin(b)]);
    }
    hose(t,[gilt],.071,pts,28);
  }
  finish(t,g);
  return (state,time)=>{p.position.set(state.slide*trackX,0,state.slide*trackZ);orb.rotation.set(.41,time*.55,.23);};
}
function seat(parent){
  const f=new Figure(parent),l=new Figure(parent);
  for(const [r,v,y,c] of [[6,6,.32,slate],[6,5.7,.53,marble],[5.7,5.47,.8,brass],[5.47,5.47,3.53,slate],
    [5.47,5.65,3.77,gilt],[5.65,5.97,4.12,jade],[5.97,5.97,4.42,brass]]){
    const y0=seatHeight(y);
    for(let j=0;j<56;j++){
      const a=j*tau/56,b=(j+1)*tau/56;
      const p=(d,h,u)=>[d*sin(u),h,d*cos(u)];
      f.tri(c,p(r,y0,a),p(v,y,a),p(r,y0,b));f.tri(c,p(v,y,a),p(r,y0,b),p(v,y,b));
    }
  }
  function seatHeight(y){const steps=[0,.32,.53,.8,3.53,3.77,4.12,4.42];return steps[steps.indexOf(y)-1];}
  band(f,slate,0,4.42,0,4.06,1.91,64);band(l,mint,0,4.45,0,4.12,.24);
  band(f,[marble,gilt,brass],0,4.46,0,4.56,1.05,48);
  for(let j=0;j<24;j++){
    const a=j*tau/24;
    drum(f,stone,5.44*sin(a),.8,5.44*cos(a),.22,2.73,.22,9);
  }
  // The plinth rolls back on two brass rails. They start outside the
  // well and finish on a low receiving drum clear of the rear colonnade.
  const dx=15*trackX,dz=15*trackZ,span=Math.hypot(dx,dz);
  const rail=(d,y,k)=>[(dx*d-dz*k)/span,y,(dz*d+dx*k)/span];
  drum(f,slate,dx,0,dz,4.38,.57,4);
  drum(f,brass,dx,.57,dz,4,.24,3.6);
  drum(f,patina,dx,.81,dz,3.6,2.84,3.38);
  drum(f,gilt,dx,3.65,dz,3.42,.18,3.51);
  drum(f,slate,dx,3.83,dz,3.51,.67,4.05);
  for(let i=0;i<18;i++){
    const a=i*tau/18;
    drum(f,jade,dx+3.47*sin(a),.81,dz+3.47*cos(a),.15,2.84,.1,8);
  }
  for(const s of sides){
    f.rod(slate,rail(5.27,3.83,1.58*s),rail(span-2,3.83,1.58*s),.35,.35,8);
    f.rod(gilt,rail(5.86,4.28,1.58*s),rail(span-3.4,4.28,1.58*s),.22,.22,12);
  }
  for(let i=0;i<6;i++){
    const d=6+i*.64;
    f.rod(brass,rail(d,3.95,-1.91),rail(d,3.95,1.91),.125);
    l.rod(mint,rail(d,4.09,-.63),rail(d,4.09,.63),.047);
  }
  for(const [x,z] of pillars)column(f,l,x,z,32,1.23,gold);
  for(const s of sides){
    for(let i=-1;i<3;i++)fan(f,28.37*s,0,i*10,6+i,i%2?rose:jade,i);
    for(let i=0;i<3;i++){
      const a=group(parent,s*25,0,-5+i*10,PI*.5),b=new Figure(a);
      arch(b,[slate,brass,jade],0,22,0,4.66,.98,2.45,21);finish(b);
    }
    for(let i=0;i<9;i++){
      const x=s*(22-i*2.2);
      const h=12+i*1.66;
      drum(f,patina,x,.1,-15,.83,h);drum(f,brass,x,h,-15,.95,.37);
      drum(l,gold,x,h+.38,-15,.69,.08);
    }
  }
  finish(f,l);
}
export function sanctuary(parent){
  const p=group(parent);seat(p);
  const king=idol(p);
  const halo=group(p,0,19.9,-11.45),h=new Figure(halo),l=new Figure(halo);
  for(const r of [6.88,9,9.36,10.28,10.56])band(r===9?l:h,r===9?gold:gilt,0,0,0,r,.12,92,true);
  for(let i=0;i<60;i++){
    const a=i*tau/60,pt=(r,b=a)=>[r*sin(b),r*cos(b),.04];
    h.tri(i%2?gilt:brass,pt(9.42,a-.04),pt(9.42,a+.04),pt(i%5?10.2:12));
    l.tri(mint,pt(8.84,a-.027),pt(8.84,a+.027),pt(i%5?8.61:7.1));
  }
  finish(h,l);
  const gems=locks.map(([x,z],i)=>{
    const f=new Figure(p),l=new Figure(p);
    drum(f,patina,x,0,z,2.15,.48,1.91);
    drum(f,gilt,x,.48,z,1.62,.5,1.37);
    drum(f,slate,x,.98,z,1.19,2.64,.81);
    drum(f,gilt,x,3.62,z,.86,1.05,1.56);
    drum(l,gold,x,4.68,z,1.42,.14,1.51);
    for(let j=0;j<6;j++){
      const a=j*PI/3;
      crystal(f,[brass,gilt,marble],x+1.33*sin(a),4.34,z+1.33*cos(a),.21,1.37);
    }
    band(f,brass,x,.5,z,5.61,.14);
    band(l,[gold,gold,ink],x,.54,z,5.95,.12,72);
    finish(f,l);
    const rock=group(p,x,5.56,z),cold=new Figure(rock),rim=new Figure(rock);
    crystal(cold,[0x236199,0x419fc0,0x99eed8],0,0,0,1.33,4.38);
    band(rim,mint,0,2.21,0,2.45,.074,32,true);finish(cold,rim);
    const lit=group(p,x,5.56,z),glow=new Figure(lit);
    crystal(glow,[0xffb044,0xffffdc,0xffda7c],0,0,0,1.49,4.67);
    for(let j=0;j<3;j++)band(glow,gold,0,1+j*.7,0,1.63+j*.22,.052,36);
    finish(new Figure(lit),glow);
    const wire=group(p),line=new Figure(wire);
    line.rod(mint,[x,9.43,z],[x,31,z],.055,.02);
    line.rod(gold,[x,.54,z],[0,.54,0],.103,.103);
    finish(new Figure(wire),line);
    return (state,t)=>{
      const ready=state.hit(i);
      rock.visible=!ready;wire.visible=lit.visible=ready;
      const q=ready?lit:rock;
      q.rotation.y=t*.45+i;q.position.y=5.59+.26*sin(t*1.78+i);
    };
  });
  const trail=group(p),marker=new Figure(trail);
  for(let j=0;j<4;j++)band(marker,mint,0,j*1.09,0,3.91-j*.54,.12);
  finish(new Figure(trail),marker);
  shafts(p,[[-11,33,-2,3.5,6],[8,33,5,3,10],[23,33,14,2,9],[-5,33,20,1.8,9]]);
  return (s,t)=>{
    king(s,t);halo.rotation.z=.027*t;
    for(const fn of gems)fn(s,t);
    trail.visible=s.slide>7;trail.position.y=5.08+(.97-(t%1))*.83;
  };
}
