import {Figure,finish,oval,arch,drum,panel,group,sides,PI,sin,cos,tau,lampGlow} from './scenics.js?v=54';
import {CircleGeometry} from '../vendor/three.module.min.js';
import {Lacquer} from './disco-lacquer.js';
import {table,track,ramp} from './arcade-plan.js';
import {drain} from './pinball.js?v=75';
import {mobile} from './mobile.js?v=43.6';
const {width:w,back,front,lift,scale}=table;
const {inside,foot,top,rise}=ramp;
const shell=0x14334b,dark=0x102039,ruby=0xbc2947,red=0xe44451,peach=0xffac84,ivory=0xfff0d1,
  brass=0xc88256,patina=0x217174,bottle=0x164559,glow=0xfff6cd,mint=0x97f4df;
const n=mobile?24:40;
function cell(f,c,x0,x1,y,z0,z1,depth=.21){
  f.box(c,(x0+x1)/2,y-depth/2,(z0+z1)/2,x1-x0,depth,z1-z0);
}
// Keep both openings real. Seen through the glass, the balls are carried
// by the same curve as the rail. The lift car also passes through the floor.
function casework(root){
  const f=new Figure(root),l=new Figure(root),a=1.51/scale;
  const {left,right,near,far}=drain;
  for(const [x,u,z,v] of [[-w,w,back,near],[-w,left,near,far],[right,w,near,far],
      [-w,w,far,lift-a],[-w,-a,lift-a,front],[a,w,lift-a,front],[-a,a,lift+a,front]]){
    cell(f,shell,x,u,-.002,z,v);
  }
  f.box(dark,0,11.79,1.9,2*w,.18,front-back);
  for(const z of [back,front]){
    f.box(bottle,0,5.84,z,2*w,11.77,.25);
    for(const y of [.18,3.26,5.94,9.43])f.box(patina,0,y,z-Math.sign(z)*.207,26,.19,.19);
  }
  f.box(shell,0,5.4,lift+1.64,3.1,10.95,.51);
  f.box(patina,0,6.63,lift-.49,3.28,7.77,1.5);
  for(const s of sides){
    f.box(bottle,s*w,5.78,1.91,.16,11.72,front-back);
    for(let i=0;i<11;i++){
      const z=back+1.46+i*2.59,h=track(z);
      f.box(patina,s*(w-.113),6.03,z,.116,11.05,2.28);
      f.box(shell,s*(w-.19),6.04,z,.093,10.81,2.16);
      for(const y of [h+.41,h+.52,h+3.98]){
        f.box(y===h+.41?brass:ivory,s*(w-.27),y,z,.13,.047,2.55);
      }
      f.rod(peach,[s*12.61,h+1.4,z],[s*12.61,h+3.49,z],.096,.096,8);
      l.rod(mint,[s*12.52,h+1.48,z],[s*12.52,h+3.41,z],.057,.057,8);
    }
    // Porcelain ribs overhead, picked out by recessed cold tubes.
    for(let k=0;k<=6;k++){
      const z=back+.36+k*4.66;
      const curve=(r,h)=>Array.from({length:15},(_,i)=>{
        const a=i*PI/28;return [s*r*cos(a),7.47+h*sin(a),z];
      });
      f.sweep(patina,curve(12.78,4.01).map(p=>[...p,.18]),8);
      f.sweep(brass,curve(12.62,3.85).map(p=>[...p,.065]),6);
      l.sweep(ivory,curve(12.59,3.81).map(p=>[...p,.031]),6);
    }
  }
  // Close the flanking bays at the actual camera and walking limit.
  for(const s of sides){
    const x=s*7.245,z=lift-1.13;
    f.box(bottle,x,5.53,z+.16,11.49,11.58,.34);
    for(const h of [.18,.34,3.05,3.23,4.95])f.box(h>3?brass:patina,x,h,z-.069,11.42,.071,.129);
    for(let j=0;j<5;j++){
      const u=s*(2.77+2.22*j);
      f.block(patina,u,1.742,z-.012,2,2.36,.113,.23);
      f.block(shell,u,1.742,z-.083,1.88,2.23,.087,.24);
      f.rod(0xdf9457,[u,1.74,z-.12],[u,1.74,z-.167],.693,.674,32);
      f.rod(ruby,[u,1.74,z-.168],[u,1.74,z-.229],.612,.584,32);
      oval(l,j%2?mint:glow,u,1.74,z-.218,.204,.204,.074);
    }
    for(const [z,v] of [[8.94,.055],[11.49,.036]]){
      cell(f,brass,s>0?0:-12.54,s>0?12.54:0,.008,z,z+v,.012);
    }
    for(let i=1;i<=8;i++){
      const u=s*(.62+i*1.35);
      f.rod(0x387777,[u-s*.34,.009,9.95],[u,.009,10.224],.048,.048,6);
      f.rod(0x387777,[u,.009,10.224],[u-s*.34,.009,10.499],.048,.048,6);
    }
  }
  panel(root,0,3.785,lift-1.253,3.23,.83,PI,(c,W,H)=>{
    c.fillStyle='#0b273b';c.fillRect(0,0,W,H);c.fillStyle='#fcda9d';
    c.font='bold '+H*.57+'px Georgia,serif';c.textAlign='center';
    c.fillText('L I F T',W/2,H*.698);
  },384);
  finish(f,l);
}
// Silk-screened felt, with curved ink laid down once rather than lots of
// thin overlapping meshes. Draw the print around the actual bat spindles.
function printing(root){
  const print=panel(root,0,.005,-.64,10.71,10.97,0,(c,W,H)=>{
    c.scale(W/10.71,H/10.97);c.translate(5.355,6.125);
    const fill=c.createRadialGradient(0,0,0,0,0,7);
    fill.addColorStop(0,'#237976');fill.addColorStop(1,'#0c3049');
    c.fillStyle=fill;c.fillRect(-6,-7,12,13);
    function circle(x,y,r,w,k){
      c.beginPath();c.arc(x,y,r,0,tau);c.strokeStyle=k;c.lineWidth=w;c.stroke();
    }
    c.save();c.rotate(-.23);
    for(let i=0;i<16;i++){
      c.rotate(PI/8);
      c.fillStyle=i%2?'#206768':'#256e6d';
      c.beginPath();c.moveTo(0,0);c.lineTo(-.35,3.36);c.lineTo(.35,3.36);c.fill();
    }
    c.restore();
    for(const [r,v,k] of [[2.84,.027,'#eca580'],[2.99,.09,'#f4ddaf'],[3.12,.028,'#eca580'],
        [1.78,.32,'#11374a'],[1.46,.046,'#e2ac77'],[1.29,.042,'#e2ac77']])circle(0,0,r,v,k);
    for(let j=0;j<32;j++)circle(1.77*cos(tau*j/32),1.77*sin(tau*j/32),.055,.04,'#fcc6a2');
    for(const s of sides){
      for(let j=0;j<4;j++){
        c.beginPath();c.moveTo(s*(3.64+j*.178),-2.14);c.lineTo(s*(3.64+j*.178),1.61);
        c.quadraticCurveTo(s*(3.64+j*.178),2.36,s*(3.08+j*.164),2.69);
        c.strokeStyle=['#e35550','#f5aec3','#ffe5a0','#509aa0'][j];c.lineWidth=.113;c.stroke();
      }
    }
    c.fillStyle='#fff1cf';c.textAlign='center';c.font='italic bold 1.71px Georgia,serif';
    c.fillText('61',0,.516,1.85);
    c.font='bold .29px Georgia,serif';c.fillStyle='#ffcc9f';
    c.fillText('★   ★   ★',0,2.52);
  },mobile?512:1024);
  print.rotation.x=-PI/2;
}
// A smooth, walkable, double bank. The inner rails finish before the
// service doors. Both routes connect at the top without any state switch.
function incline(root,s){
  const f=new Figure(root),l=new Figure(root);
  const step=i=>foot+(top-foot)*i/n;
  const at=(x,i,h=0)=>[s*x,track(step(i))+h,step(i)];
  // The seams and runner share vertices along the ramp, including in Lite.
  const runner=new Lacquer(root);
  const profile=[[inside,-3.62,dark],[inside,-.92,patina],[inside,-.34,bottle],
    [inside-.025,-.29,shell],[inside-.025,-.25,shell],[inside-.03,-.23,brass],
    [inside-.03,-.19,peach],[inside-.025,-.17,shell],[inside-.025,-.04,shell],
    [inside,0,patina],[inside+.35,0,bottle],[inside+.4,.009,ruby],
    [inside+.5,.012,ruby],[inside+.52,.012,peach],[inside+.56,.012,ivory],
    [inside+.58,.012,ruby],[inside+1.48,.012,0xed4558],[w-.73,.012,ruby],
    [w-.71,.012,ivory],[w-.67,.012,peach],[w-.65,.012,ruby],[w-.52,.009,ruby],
    [w-.47,0,bottle],[w,0,dark]];
  runner.rows(n,(t,i)=>profile.map(([x,h,k])=>[...at(x,i,h),k,.9-.13*cos(8*PI*t)]));
  runner.flush('Banked velvet runner');
  for(const [y,r,c] of [[.077,.095,shell],[.37,.023,brass],[.682,.039,brass],[.767,.063,patina]]){
    f.sweep(c,Array.from({length:n+1},(_,i)=>[...at(inside,i,y),r]),8);
  }
  for(let i=0;i<=n;i+=n/8){
    const [x,y,z]=at(inside,i);
    drum(f,brass,x,y+.03,z,.044,.68,.045,8);
    drum(f,patina,x,y,z,.113,.192,.083,10);
    oval(l,ivory,x,y+.796,z,.083,.093,.083,10,5);
    if(i===0||i===n){
      drum(f,ruby,x,y+.61,z,.148,.184,.126,16);
      oval(l,glow,x,y+.916,z,.158,.158,.158);
    }
  }
  finish(f,l);
}
function service(root){
  const f=new Figure(root),l=new Figure(root);
  // Twin bells mark the hidden turn into the cabinet below the catwalk.
  cell(f,bottle,-w,w,rise,back,top,.31);
  const velvet=new Lacquer(root);
  const border=[[back+.5,bottle],[back+.54,ruby],[back+.68,ruby],[back+.7,peach],
    [back+.743,ivory],[back+.76,ruby],[-10,0xd72f51],[top-.54,ruby],[top-.52,ivory],
    [top-.477,peach],[top-.452,ruby],[top-.34,ruby],[top-.31,bottle]];
  velvet.rows(8,t=>border.map(([z,k])=>[(2*t-1)*(w-.5),rise+.013,z,k,.89-.13*cos(8*PI*t)]));
  velvet.flush('Bridge runner');
  for(const [y,c,r] of [[0,patina,.102],[.36,peach,.028],[.67,brass,.047],[.75,ivory,.044]]){
    f.rod(c,[-inside,y+rise,top],[inside,y+rise,top],r,r,10);
  }
  for(let i=-8;i<=8;i++){
    const x=inside*i/9;
    drum(f,brass,x,rise+.05,top,.039,.621,.039,8);
    drum(f,patina,x,rise,top,.096,.146,.068,10);
    if(i%2===0)oval(l,mint,x,rise+.767,top,.074);
  }
  f.box(dark,0,1.645,top-.407,9.51,3.29,.832);
  for(const s of sides){
    f.box(patina,s*(inside+.08),1.63,(top+back)/2,.16,3.28,top-back);
    const x=s*7.04;
    arch(f,[shell],x,1.26,top,1.94,.381,.52,24);
    arch(f,[ruby,red],x,1.26,top+.29,1.928,.297,.192,18);
    arch(l,[mint],x,1.26,top+.377,1.938,.055,.05);
    for(const j of sides){
      const a=x+2.105*j;
      f.box(shell,a,.624,top,.401,1.31,.528);
      f.box(ruby,a,.613,top+.319,.282,1.28,.129);
      f.box(brass,a,.2,top+.317,.41,.415,.21);
    }
    // A brass-lined floor leads behind the machine.
    for(let i=0;i<4;i++){
      const a=s*(1.46+2.66*i);
      f.box(patina,a,1.56,back+.212,2.45,3.11,.279);
      for(let k=0;k<3;k++){
        const y=.74+k*.55;
        if(!i)f.rod(k===1?red:brass,[0,y,back+.544],[s*9.26,y,back+.544],.147,.147,12);
        f.rod(ivory,[a-.063,y,back+.544],[a+.063,y,back+.544],.176,.176,12);
      }
    }
    for(const z of [-8.58,-11.48]){
      f.rod(brass,[0,.012,z],[s*7,.012,z],.029,.029,6);
      for(let j=0;j<7;j++)l.box(mint,s*(.33+j),3.16,z,.593,.07,.105);
    }
    for(let j=0;j<12;j++){
      const a=s*(.328+j*.581);
      f.box(j%2?red:ivory,a,.005,-10,.565,.013,1.43);
    }
  }
  finish(f,l);
}
function jackpot(root){
  const f=new Figure(root),l=new Figure(root),bulbs=[];
  // The original five mechanical drums sit in a stepped backglass.
  f.block(shell,0,2.34,-6.19,4.35,1.98,2.14,.28);
  for(const s of sides)f.rod(brass,[s*1.52,3.06,-6.29],[s*1.52,3.06,top-.18],.14,.14,12);
  f.block(ruby,0,2.34,-5.339,4.23,1.91,.481,.27);
  f.block(brass,0,2.25,-5.156,4.02,1.671,.162,.17);
  // Curved porcelain crown behind the ball elevator. The centre of the
  // service bridge stays open so the visitor can inspect the machinery.
  const z=back+.433;
  for(const [r,k,d,c] of [[6.96,.29,.17,dark],[6.74,.208,.204,patina],[6.67,.058,.25,ivory],
      [6.1,.56,.28,ruby],[6,.096,.32,brass],[5.9,.092,.38,ivory]]){
    arch(f,[c],0,rise,z,r,k,d,48);
  }
  for(let j=0;j<27;j++){
    const a=(j+.5)*PI/27,x=6.34*cos(a),y=rise+6.34*sin(a);
    oval(l,glow,x,y,z+.195,.103,.103,.115,8,5);
    bulbs.push([x,y,z+.298,.2]);
  }
  const radius=5.94;
  const logo=panel(root,0,rise,z+.14,radius*2,radius,0,(c,W,H)=>{
    c.translate(W/2,H/2);c.scale(W/(radius*2),H/radius);
    c.fillStyle='#103447';c.fillRect(-radius,-3,2*radius,6);
    for(let i=0;i<18;i++){
      const a=PI*i/9;
      c.fillStyle=i%2?'#164258':'#104353';c.beginPath();
      c.moveTo(0,0);c.lineTo(7*cos(a),7*sin(a));c.lineTo(7*cos(a+PI/9),7*sin(a+PI/9));c.fill();
    }
    c.textAlign='center';c.textBaseline='middle';c.translate(0,.224);c.rotate(-.075);
    c.font='italic bold 2.53px Georgia,serif';
    for(const [y,k] of [[.45,'#061f32'],[.365,'#fd8b72'],[.192,'#c21b41'],[.096,'#9a2436'],[0,'#fff0cc']]){
      c.fillStyle=k;c.fillText('Pinball',-.095,y,9.26);
    }
    c.font='bold .459px Georgia,serif';c.fillStyle='#ffb283';
    c.fillText('★   S I L V E R     •     6 1   ★',.114,-1.544);
    c.fillStyle='#f8cc89';c.font='bold .515px Georgia,serif';c.fillText('◆   ◆   ◆',0,1.872);
  },mobile?512:1024);
  // Match the 48 segments of the porcelain rim, including at grazing angles.
  logo.geometry.dispose();
  logo.geometry=new CircleGeometry(radius,48,0,PI);
  const uv=logo.geometry.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setY(i,2*uv.getY(i)-1);
  logo.name='Silver 61 backglass';
  for(const s of sides){
    for(let i=0;i<5;i++){
      const x=s*(7.71+.936*i),h=6.74-i*.81;
      drum(f,patina,x,rise,back+.431,.396,h,.396,12);
      drum(f,brass,x,rise+h-.58,back+.431,.409,.12,.409,12);
      drum(l,i%2?peach:mint,x,rise+h-.455,back+.431,.403,.42,.403,12);
      oval(f,patina,x,rise+h,back+.431,.407,.201,.407,12,4,0,PI/2);
    }
  }
  finish(f,l);lampGlow(root,bulbs);
}
// A launch advances the five pilot lights. No per-frame canvases.
export function* cabinet(root){
  casework(root);printing(root);yield;
  for(const s of sides){incline(root,s);yield;}
  service(root);yield;
  jackpot(root);yield;
  const lamps=[];
  for(let i=0;i<5;i++){
    const g=group(root,(i-2)*.511,3.037,-5.068),f=new Figure(g),l=new Figure(g);
    oval(f,shell,0,0,0,.174,.174,.083,14,6);
    oval(l,glow,0,0,.056,.116,.116,.075,14,6);
    finish(f,l);lamps.push(g.children.at(-1));
  }
  return (time,stats)=>lamps.forEach((light,i)=>{light.visible=i<1+(stats.fires%5);});
}
