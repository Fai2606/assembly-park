import * as T from '../vendor/three.module.min.js';
import { Figure } from './menagerie.js?v=31';
import { sunMural } from './sun-mural.js?v=27';
import { ballPool } from './playroom.js?v=31';
import { flightDeck } from './base.js?v=31';
import { grotto } from './grotto.js?v=31';
import { lawn, groundAt, pool } from './land.js?v=31';
import { lake } from './track.js?v=13';

const {sin,cos,PI}=Math;
const sides=[-1,1],gold=0xffd340,sand=0xe6ac59,sun=0xffd586,light=0xffebae,
  teal=0x17646a,blue=0x174865,ink=0x253740;
const lamp=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
function group(parent,name,x,y,z){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g;
}
function finish(f,mat,paving=false){
  const n=f.finish().children.at(-1);
  if(mat)n.material=mat;
  if(paving)n.userData.pavement=true;
}
function flagstones(g,w,d,colors){
  const f=new Figure(g);
  for(let i=0;i<w;i++)for(let j=0;j<d;j++)
    f.box(colors[(i+j)%2],i+.5-w/2,.045,j+.5-d/2,1,.044,1);
  finish(f,null,true);
}
function portal(f,z,r,edge){
  for(const s of sides){
    f.box(teal,s*(r+.24),1.94,z,.48,3.88,.48);
    for(let j=0;j<6;j++)f.box(j%2?gold:light,s*(r+.24),.42+j*.52,z+.26,.35,.14,.056);
  }
  f.box(edge,0,3.78,z,2*r+1.49,.56,.61);
  f.box(teal,0,4.1,z,2*r+1.76,.14,.74);
  f.rod(gold,[0,3.82,z+.3],[0,3.82,z+.46],.39,.27,12);
  for(const s of sides)for(let k=0;k<4;k++)
    f.box(k%2?light:teal,s*(.46+k*.31),3.81+k*.044,z+.323,.25,.29-k*.035,.06);
}
const granite=0xb49661,stone=0xe5c580,limestone=0xf2d59a,lapis=0x223953,ochre=0xe4a335;
function glyph(f,x,y,z,r,k){
  const line=(a,b,c,d)=>f.rod(granite,[x+a*r,y+b*r,z],[x+c*r,y+d*r,z],.063*r,.063*r,5);
  line(0,-.68,0,.24);
  line(-.38,.04,.38,.04);
  if(k%3===0){
    for(let i=0;i<6;i++){
      const t=i*PI/3;
      line(.26*cos(t),.42+.32*sin(t),.26*cos(t+PI/3),.42+.32*sin(t+PI/3));
    }
  }else if(k%3===1){
    line(-.36,.12,0,.67);line(0,.67,.36,.12);
    line(-.24,-.56,.24,-.56);
  }else{
    line(-.4,-.31,-.4,.57);line(.4,-.31,.4,.57);line(0,0,0,.72);
  }
}
function littleSphinx(room,index){
  const model=group(room,'Little sphinx',0,0,0),m=new Figure(model);
  const stripe=index?teal:lapis;
  m.outline(stone,[[-.678,.085,.383,.293],[-.512,.069,.482,.504],[.06,.116,.483,.426],[.395,.074,.534,.395]],.44);
  for(const s of sides){
    m.block(limestone,s*.221,.201,-.423,.256,.368,.465,.48);
    m.block(limestone,s*.169,.11,.439,.223,.206,.617,.39);
    for(let i=-1;i<=1;i++)m.block(stone,s*.169+i*.066,.082,.746,.064,.141,.119,.43);
  }
  m.rod(ochre,[0,.278,-.605],[.306,.153,-.787],.049,.023);
  m.form(stripe,0,.389,.225,Array.from({length:10},(_,j)=>{
    const r=j/9;
    return [r*.636,.793-.545*r*r,.32+.107*sin(r*PI),.038*r,0,j%2?stripe:gold];
  }),.38);
  m.form(limestone,0,.526,.391,[[0,.223,.244],[.148,.337,.29],[.346,.333,.307],[.429,.251,.226]],.42);
  m.block(stone,0,.724,.543,.061,.133,.065,.33);
  m.box(granite,0,.628,.538,.117,.014,.015);
  m.rod(stripe,[0,.354,.483],[0,.562,.50],.048,.06,8);
  m.block(gold,0,.946,.513,.082,.123,.091,.32);
  for(const s of sides)m.block(lapis,s*.089,.789,.548,.066,.025,.022,.34);
  m.finish().children[0].userData.airborne=true;
  return model;
}
function tumblingCourt(g,dynamic,animations){
  const z0=-15.65,room=group(g,'Sphinx play court',0,.071,z0);
  dynamic.add(room);
  const shell=group(g,'Court entrance',0,.071,z0);
  const rail=new Figure(shell),trim=new Figure(shell);
  rail.box(lapis,0,2.87,5.86,9.95,5.94,.16);
  rail.box(teal,0,5.78,0,10,.16,11.86);
  for(const s of sides){
    rail.box(lapis,s*4.829,2.87,.06,.17,5.94,11.89);
    rail.box(stone,s*3.955,2.93,-6.02,3.49,6.16,1.14);
    for(let j=0;j<4;j++){
      rail.box(teal,s*4.69,2.74,-4.56+3.1*j,.16,5.6,.28);
      trim.box(gold,s*4.596,2.74,-4.56+3.1*j,.06,4.93,.11);
    }
    rail.box(lapis,s*2.42,2.18,-6.69,.61,4.4,.45);
    for(let j=0;j<4;j++)glyph(rail,s*2.42,.61+.93*j,-6.935,.59,j);
    for(let j=0;j<6;j++)trim.box(j%2?gold:light,s*2.083,.41+.52*j,-6.69,.082,.255,.414);
  }
  rail.box(stone,0,5.07,-6.04,7.4,2.12,1.12);
  rail.box(lapis,0,4.18,-6.7,6.04,.68,.52);
  rail.box(ochre,0,4.59,-6.75,6.31,.18,.58);
  trim.rod(gold,[0,4.19,-6.94],[0,4.19,-7.08],.358,.32,16);
  const sun=sunMural();
  sun.position.set(0,3.14,5.72);
  room.add(sun);
  finish(rail);finish(trim,lamp,true);
  const play=ballPool(room,4.39,4.91,0);
  const runners=[0,1].map(i=>({
    model:littleSphinx(room,i),p:new T.Vector3(),v:new T.Vector3(),cool:0,flight:0,spin:0,angle:i*2.18,pace:0
  }));
  const positions=runners.map(r=>r.p);
  animations.push((t,dt,visitor,distance,passenger,cat)=>{
    const x=visitor.x-pool.x,z=visitor.z-pool.z-z0;
    room.visible=Math.abs(x)<25&&Math.abs(z)<31;
    if(!room.visible)return;
    const inside=cat&&Math.abs(cat.y-lawn)<1.24&&Math.abs(x)<5&&Math.abs(z)<5.92;
    for(const [i,r] of runners.entries()){
      const {model,p,v}=r;
      r.angle+=dt*(1.35+.34*sin(2*t+i*PI));
      const tx=2.91*sin(r.angle),tz=3.42*cos(r.angle);
      if(!r.ready){p.set(tx,0,tz);r.ready=true;}
      const dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz);
      r.cool-=dt;
      if(inside&&d<.96&&r.cool<=0&&p.y<.35){
        const a=Math.atan2(dx,dz);
        v.set(6.8*sin(a),8.21,6.8*cos(a));
        r.flight=1;r.cool=1.52;r.spin=0;
      }
      if(r.flight){
        const steps=Math.max(1,Math.ceil(dt*90)),h=dt/steps;
        for(let j=0;j<steps;j++){
          v.y-=20*h;
          p.addScaledVector(v,h);
          for(const axis of ['x','z']){
            const limit=axis==='x'?3.7:4.34;
            if(Math.abs(p[axis])>limit){
              p[axis]=Math.sign(p[axis])*limit;v[axis]*=-.63;
            }
          }
          if(p.y<0){
            p.y=0;v.multiplyScalar(.47);v.y*=-.65;
            if(++r.flight>2){r.flight=0;r.pace=0;break;}
          }
        }
        r.spin=Math.min(2*PI,r.spin+dt*7.72);
        model.rotation.set(0,Math.atan2(v.x,v.z),r.spin,'YXZ');
      }else{
        // Rejoin the moving circuit on foot. Cap the return just above
        // the usual 4.3 units/s, even after a bounce across the room.
        const ax=tx-p.x,az=tz-p.z,gap=Math.hypot(ax,az);
        const turn=Math.atan2(ax,az)-model.rotation.y;
        const yaw=model.rotation.y+T.MathUtils.clamp(Math.atan2(sin(turn),cos(turn)),-dt*10,dt*10);
        r.pace=Math.min(5.15,r.pace+dt*27);
        const step=Math.min(1-Math.exp(-6*dt),r.pace*dt/Math.max(gap,.001))*Math.max(0,cos(turn));
        p.x+=ax*step;p.z+=az*step;
        model.rotation.set(.06*sin(t*9+i),yaw,.07*cos(t*7+i),'YXZ');
      }
      model.position.copy(p);model.position.y+=.058+.107*Math.abs(sin(8.5*t+i));
    }
    play(dt,x,z,inside,positions);
  });
}
function sphinx(park,dynamic,animations){
  const g=group(park,'Sphinx',pool.x,lawn,pool.z),f=new Figure(g);
  // The stone shell surrounds a cat-scale chamber. The passage stays open
  // all the way between the paws and under the false beard.
  f.box(stone,0,4,-9.11,15,8,1.14);
  f.form(stone,0,5.96,-5.8,[[0,21,33],[4,21,33],[7.1,19,29,1],[8.2,16,24,2]],.33);
  f.box(stone,0,8.6,10.4,6,6.43,5.68);
  f.form(stone,0,10.6,5,[[0,23,17],[3,23.6,17.3],[6.3,20.3,15.1],[9.5,14.5,14.1]],.42);
  for(const s of sides){
    f.form(0xd6b475,s*8.94,0,-4.5,[[0,6.7,33],[4.6,6.9,33],[9.7,6.9,31.6],[12.5,5.4,26]],.24);
    f.form(stone,s*10.24,0,-14.4,[[0,10.57,16],[4.8,10.61,16.2],[9.1,9.6,14],[12.7,6.91,10.2],[13.6,4.9,6.38]],.49);
    f.block(stone,s*12,2.4,-7.31,5.5,4.9,18,.48);
    f.box(stone,s*4.83,3.78,10.64,5.07,7.56,5.37);
    f.form(stone,s*8.84,0,8.5,[[0,9.9,13.67],[7.1,10.15,13.2],[11.7,9.69,12],[14.2,7.48,10.5],[15.54,5.8,8.5]],.56);
    // Long lion forearms, individual knuckles and rounded toes.
    f.form(limestone,s*8.13,0,17.08,[[0,8.65,18.1],[3,8.66,18.23],[5,7.94,17.13,-.42],[6.23,6.46,14.8,-1.04],[7.6,6.54,8.2,-4.86]],.23);
    for(let j=0;j<4;j++){
      const x=s*(5.16+2*j),z=25.18+.49*sin(j*PI/3);
      f.form(limestone,x,0,z,[[0,1.93,4.5],[2.12,1.98,4.7],[3.58,1.89,4.3,-.14],[4.22,1.48,3.53,-.32]],.38);
      f.block(stone,x,1.06,z+2.22,1.1,1.78,.44,.5);
    }
    f.block(stone,s*7.75,8.88,14.84,6.85,2.46,.69);
    for(let k=0;k<4;k++)glyph(f,s*(5.54+k*1.49),8.91,15.19,.89,k);
    f.box(granite,s*2.71,2.83,13.43,.97,5.66,.68);
    f.box(limestone,s*2.71,2.83,13.79,.83,5.5,.16);
    for(let i=0;i<5;i++)glyph(f,s*2.71,.65+i*1.09,13.892,.58,i);
  }
  f.box(granite,0,5.87,13.6,7.4,.63,1.04);
  f.box(limestone,0,6.24,13.61,7.77,.19,1.17);
  f.box(lapis,0,6.69,13.35,5.94,.76,.38);
  f.rod(ochre,[0,6.7,13.58],[0,6.7,13.83],.53,.48,12);
  for(const s of sides)for(let j=0;j<5;j++)
    f.block(j%2?stone:ochre,s*(.72+.44*j),6.73+.06*j,13.64,.39,.59-.06*j,.21);
  // Scale the headdress and face about the shoulders. The chest and the
  // entrance to the grotto keep their original footprint.
  const crownStart=f.xyz.length;
  // Pleated nemes. A continuous, widening backcloth and two forward
  // lappets give the crown its flared silhouette in three-quarter view.
  f.form(lapis,0,14,6.43,[
    [0,24,12],[1.26,27.4,13.2],[2.54,28,14,0,0,ochre],
    [3.8,27.8,14.48],[5.06,27.13,14.8,0,0,ochre],[6.33,26.32,14.8],
    [7.61,25.05,14.6,0,0,ochre],[8.87,23.81,14.5],[10.13,22.59,14.4,0,0,ochre],
    [11.4,21.61,14.48],[12.66,20.4,14.53,0,0,ochre],[13.93,19.21,14.82],
    [15.19,17.6,15.3,.14,0,ochre],[16.46,15.7,15.84,.43],[17.73,13.21,15.74,.54,0,ochre],
    [19.01,10.59,13.7,.57],[19.92,6.65,11.5,.46,0,ochre],[20.31,4.28,8,.38]
  ],.36);
  for(const s of sides){
    f.form(lapis,s*7.39,10.24,15.15,Array.from({length:7},(_,j)=>{
      const t=j/6;return [j*1.16,8.84+1.19*t,2.09+4.05*t,-3.78*t,s*1.08*t,j%2?lapis:ochre];
    }),.11);
  }
  f.form(stone,0,15.67,11.5,[[0,8.19,7.3],[1.69,9.5,9.15,.09],[4.3,11.5,9.62],
    [7.6,13.1,9.31],[10.06,13.12,8.92],[12.4,12.86,9.76],
    [14.8,12.09,9.46],[16.11,10.21,8.51]],.35);
  for(const s of sides){
    // Keep the temple and the earring in front of the striped headdress.
    f.form(stone,6.21*s,21.41,13.78,[[0,1.07,1.42],[.41,1.65,1.94],
      [2.85,1.99,2.18],[3.65,1.71,1.95],[3.94,1.07,1.48]],.46);
    f.rod(ochre,[6.42*s,21.76,14.31],[6.42*s,21.76,14.99],.63,.51,14);
    // A level lid over an uncarved stone eye, with no pinched inner brow.
    f.form(stone,s*2.99,24.08,15.77,[[0,2.04,.84],[.46,3.53,1.28],[1.41,3.69,1.26],[1.62,3.31,1.13]],.46);
    f.form(limestone,s*2.99,24.43,16.24,[[0,2.13,.37],[.31,2.95,.79],[1.17,2.8,.87]],.52);
    f.block(stone,s*2.91,25.99,16.21,4.55,.67,1.53,.63);
  }
  f.form(limestone,0,21.81,16.14,[[0,1.79,1.92,.58],[.43,1.99,2.49,.72],[4.47,1.31,1.69,.06]],.34);
  f.block(stone,0,20.17,16.31,3.94,.75,1.28,.45);
  f.block(granite,0,19.8,16.43,3.44,.114,.76);
  f.block(stone,0,19.47,16.26,3.27,.58,1.01,.4);
  f.block(stone,0,17.88,15.21,4.76,2.43,2.18,.54);
  f.form(0x893b29,0,8.17,17.94,Array.from({length:12},(_,j)=>{
    const t=j/11;return [9.32*t,2.16+.31*t,2.18,-2.66*t,0,j%2?0x893b29:ochre];
  }),.18);
  f.block(lapis,0,30.54,15.95,12.87,1.3,1.57);
  f.block(ochre,0,30.3,16.8,12.33,.39,.23);
  f.form(ochre,0,29.84,16.58,[[0,1.2,1],[2.2,1.63,1.06],[3.72,2.58,2.21,-.16],[4.73,2.41,2.76,.17],[5.1,1.68,2.4]],.47);
  f.block(lapis,0,33.77,18.1,1.94,.24,.46);
  for(let i=crownStart;i<f.xyz.length;i+=3){
    f.xyz[i]*=.82;
    f.xyz[i+1]=14+(f.xyz[i+1]-14)*.83;
    f.xyz[i+2]=12+(f.xyz[i+2]-12)*.91;
  }
  f.finish();
  grotto(g,dynamic,animations);
  tumblingCourt(g,dynamic,animations);
}
function cyclops(g,seat,dynamic) {
  const keeper=group(g,'Capstone keeper',0,seat,0);
  dynamic.add(keeper);
  const jade=0x55aea2,shade=0x327d7c,ivory=0xfff5d6;
  const globe=new T.SphereGeometry(1,24,16),paints=new Map();
  function oval(parent,tint,x,y,z,w,h,d){
    if(!paints.has(tint)){
      const mat=new T.MeshLambertMaterial({color:tint});
      if(tint===gold)mat.defines={KEEP_GOLD:1};
      paints.set(tint,mat);
    }
    const mesh=new T.Mesh(globe,paints.get(tint));
    mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh);
    return mesh;
  }
  oval(keeper,jade,0,-.17,0,4.52,2.45,2.43);
  const bib=new Figure(keeper);
  for(let j=0;j<13;j++){
    const a=(j-6)*.21,x=3.2*sin(a),z=2.34*cos(a);
    bib.rod(j%2?blue:gold,[x*1.06,.27,z*1.06],[x*.77,1.75,z*.77],.337,.258);
  }
  bib.finish();
  const head=group(keeper,'Cyclops',0,3.82,.1);
  head.scale.setScalar(.75);
  oval(head,jade,0,0,0,3.07,3,2.57);
  oval(head,jade,0,-1.35,.48,2.41,1.84,2.03);
  const details=new Figure(head);
  details.rod(ivory,[0,2.84,0],[0,4.55,0],.65,.023,16);
  details.rod(gold,[0,2.77,0],[0,3.14,0],.84,.71,16);
  const hands=[];
  for(const s of sides){
    details.rod(jade,[s*2.38,.09,0],[s*4.06,.94,-.67],.955,.06,9);
    oval(head,shade,s*3.01,.32,.264,.51,.27,.27).rotation.z=.47*s;
    oval(head,gold,s*3.14,-.23,.13,.28,.31,.26);
    const hand=group(keeper,'Gripping hand',s*3.24,0,0);
    hands.push(hand);
    oval(hand,jade,0,.33,3.6,.99,.98,2.2).rotation.x=.13;
    oval(hand,gold,0,.45,4.35,1.06,.95,.34);
    for(let j=-1;j<=1;j++){
      oval(hand,jade,j*.71,.39,5.29,.43,.66-.1*Math.abs(j),1.08-.1*Math.abs(j));
      oval(hand,ivory,j*.71,.48,6.24-.095*Math.abs(j),.24,.23,.138);
    }
  }
  details.finish();
  // The lids blink independently of the jaw, horn and head turn.
  const eye=group(head,'Golden eye',0,.42,2.26);
  eye.scale.set(.826,.895,.505);
  oval(eye,shade,0,.04,-.16,2,1.79,.99);
  oval(eye,ivory,0,0,0,1.8,1.61,1);
  const pupil=group(eye,'Gaze',0,0,0);
  oval(pupil,gold,0,0,.802,1.031,1.085,.41);
  oval(pupil,ink,0,0,1.075,.561,.751,.239);
  oval(pupil,0xffffff,-.292,.38,1.255,.17,.178,.093);
  oval(head,shade,0,-1.24,2.431,.49,.268,.32);
  oval(head,ink,0,-1.99,2.35,1.01,.315,.24);
  for(const s of sides)oval(head,ivory,.52*s,-1.91,2.54,.172,.218,.097);
  keeper.traverse(o=>o.userData.airborne=true);
  return (u,ease)=>{
    const peek=ease(.65,2.73)*(1-ease(8.97,11.1));
    keeper.visible=peek>0;
    if(!keeper.visible)return;
    keeper.position.y=seat-9.28*(1-peek)+.1*sin(3*u)*peek;
    const turn=(delay)=>-.76*ease(2.91+delay,3.48+delay)+1.53*ease(4.88+delay,5.51+delay)-.77*ease(7.12+delay,7.88+delay);
    head.rotation.set(.083+.116*sin(2*u),turn(.18),.087*sin(u*2.26),'YXZ');
    pupil.rotation.y=turn(0)*.34;
    eye.scale.y=.895*(1-.97*ease(6.45,6.56)*(1-ease(6.56,6.71)));
    for(const [i,hand] of hands.entries()){
      const grip=ease(2.21+i*.16,2.92+i*.16)*(1-ease(8.42+i*.1,9.04+i*.1));
      hand.position.z=-1.72*(1-grip);
      hand.position.y=.72*(1-grip)-.1*sin(3*u)*peek;
    }
  };
}
function pyramid(park,dynamic,animations){
  const g=group(park,'Pyramid',-9,lawn,-104),wall=new Figure(g),glow=new Figure(g);
  flagstones(g,24,26,[0x294b53,0x315860]);
  const cap=group(g,'Floating capstone',0,0,0),tip=new Figure(cap);
  dynamic.add(cap);
  const split=21,seat=split*1.19,width=(29-split)*.72;
  // Staggered limestone courses, with a small setback at each riser.
  const blocks=[0xeac582,0xeec988,0xe3ba73,0xe8c07c,0xecc57c,0xe8c17f];
  for(let j=0;j<29;j++){
    const a=(29-j)*.72,b=a-.72,y=1.19*j,h=y+1.19;
    for(let k=0;k<4;k++){
      const v=(x,y,d)=>[[x,y,d],[d,y,-x],[-x,y,-d],[-d,y,x]][k];
      const n=Math.max(1,Math.round(a*.61)+j%2);
      for(let i=0;i<n;i++){
        const l=i*2/n-1,r=(i+1)*2/n-1;
        const notch=k===0&&j<4;
        if(notch&&l*a>=-2.11&&r*a<=2.11)continue;
        const edge=(u,d)=>notch?Math.abs(u*d)<2.11?(l*a< -2.11?-2.11:2.11):u*d:u*d;
        const p=v(edge(l,a),y,a),q=v(edge(r,a),y,a),s=v(edge(l,b+.123),h-.05,b+.123),t=v(edge(r,b+.123),h-.05,b+.123);
        const c=j>=26?ochre:blocks[(j*7+i*13+k*17+Math.floor(i*j*.43))%blocks.length];
        const face=j<split?wall:tip;
        face.tri(c,p,q,t);face.tri(c,p,t,s);
        const ledge=j>=26?gold:0xf6d69b,left=v(edge(l,b),h,b),right=v(edge(r,b),h,b);
        face.tri(ledge,s,t,right);face.tri(ledge,s,right,left);
      }
    }
  }
  wall.box(lapis,0,seat-.14,0,width*2,.25,width*2);
  tip.box(gold,0,seat+.082,0,width*2,.164,width*2);
  tip.finish();
  const liftHeight=9.75;
  cap.children[0].userData.capstone=liftHeight;
  const peek=cyclops(g,seat,dynamic);
  animations.push(time=>{
    const u=(time+29)%38,ease=(a,b)=>T.MathUtils.smoothstep(u,a,b);
    cap.position.y=liftHeight*ease(0,2.25)*(1-ease(9.6,11.74));
    peek(u,ease);
  });
  // The long portico frames a second, smaller door to the flight deck.
  for(const s of sides){
    wall.box(0xd3aa65,s*2.63,2.39,14.22,1.12,4.78,13.73);
    wall.box(blue,s*5.14,2,7.48,7.16,4,.4);
    for(let j=0;j<7;j++)glow.box(0x67fdeb,s*2.061,2.03,8.15+1.91*j,.055,3.72,.07);
    wall.block(stone,s*2.85,2.65,20.77,1.64,5.3,1.99);
    for(let j=0;j<5;j++)glyph(wall,s*2.85,.61+j,21.77,.61,j);
    const x=s*6.1;
    wall.block(stone,x,.56,21.29,2.72,1.12,2.69);
    wall.form(stone,x,1.1,21.29,[[0,1.94,1.94],[7.75,1.23,1.23],[8.95,.09,.09,0,0,ochre]],.014);
    for(let j=0;j<5;j++)glyph(wall,x,2.1+j*1.28,22.22-j*.058,.72,j);
  }
  wall.box(sand,0,5.14,14.33,5.29,1.58,13.66);
  wall.box(lapis,0,5.59,20.88,8.17,.93,1.98);
  wall.box(ochre,0,6.16,20.88,8.48,.22,2.18);
  wall.box(blue,0,5.44,7.5,17.04,3.4,.4);
  portal(wall,7.74,1.52,sun);
  wall.finish();finish(glow,lamp);
  flightDeck(g,dynamic,animations);
}
function datePalm(park,x,z,h,seed){
  const g=group(park,'Date palm',x,groundAt(x,z),z),p=new Figure(g);
  g.rotation.y=seed*2.4;
  const trunk=t=>[h*.134*t*t,t*h,0];
  for(let j=0;j<12;j++){
    const r=h*(.047-j*.00145);
    p.rod(j%3?0xa07545:0xaf8550,trunk(j/12),trunk((j+1)/12),r,r*.84,8);
  }
  for(let j=0;j<14;j++){
    const a=j*2.4,reach=(.56-.016*j)*h;
    const point=(t,v)=>[h*.134+reach*t*cos(a)-v*sin(a),
      h+reach*(1.77*t*(1-t)+(.093*j-.45)*t)-Math.abs(v)*.46,reach*t*sin(a)+v*cos(a)];
    const c=[0x428349,0x427152,0x629737,0x79a443][j%4];
    for(let i=0;i<9;i++){
      const s=i/9,t=(i+1)/9;
      for(const side of sides){
        const w=side*reach*.18;
        const l=point(s+.064,w*Math.sin(PI*s)),r=point(t+.041,w*Math.sin(PI*t));
        const color=side===1?c:j%2?0x699249:0x3b7947;
        p.tri(color,point(s,0),l,r);p.tri(color,point(s,0),r,point(t,0));
      }
    }
    if(j<6)p.block(0xbb6b25,h*.134+.38*cos(a),h-.33,.38*sin(a),.46,.86,.45,.64);
  }
  p.finish();
}
export function desert(park,dynamic,animations){
  sphinx(park,dynamic,animations);pyramid(park,dynamic,animations);
  const palms=[[-65,-88,8.5],[-60,-83,7],[-59,-75,11.6],[-34,-76,8.6],
    [-30,-79,6.1],[-24,-71,11.1],[10,-75,9.75],[16,-92,12.2],[18,-98,7.1],
    [-65,-111,6.2],[-26,-85,6.2],[-29,-129,6],[-91,-78,10],[-86,-74,6.5],
    [-22,-149,8.4],[-25,-146,6.4],[16,-147,8.4]];
  palms.forEach(([x,z,h],i)=>datePalm(park,x,z,h,i));
  // Paired paving strips lead from the palms to the two doorways.
  for(const [x,z,len] of [[pool.x,pool.z+14,16],[-9,-83,11]]){
    const walk=new Figure(group(park,'Sandstone path',x,lawn,z));
    for(let i=0;i<len;i++)for(let j=-2;j<=2;j++)
      walk.box((i+j)%3?0xf4d696:0xedc985,j*1.01,.028,i,1,.056,.985);
    finish(walk,null,true);
  }
}

// Leave open sand between the inward-facing figures.
export function colossi(sites){
  const court=group(sites,'The Watchers',127,lake.floor,72);
  for(let i=0;i<9;i++){
    const a=(i+.5)*PI*2/9;
    const g=group(court,'Stone guardian',sin(a)*22,0,cos(a)*22);
    g.rotation.y=a+PI;
    const h=i===4?1.38:.73+.26*(1+sin(i*4.07));
    g.scale.setScalar(h);
    const m=new Figure(g);
    const basalt=0x356570,patina=0x51918c,rock=0x689390;
    m.block(basalt,0,.75,0,7.1,1.9,6.3,.27);
    m.form(rock,0,1.64,0,[[0,5.67,4],[6,4.66,3.95],[8.5,6.71,4.37],[9.4,4.5,4.14]],.21);
    m.form(patina,0,9,0,[[0,3.27,4],[1,4.88,5],[6.1,5.39,5.05],[7.84,4.47,4.49]],.24);
    m.form(rock,0,11.54,2.44,[[0,1.29,2.31],[.71,1.14,2.3],[3.18,.77,1]],.18);
    m.box(basalt,0,10.82,2.58,2.64,.21,.33);
    for(const s of sides){
      m.block(basalt,s*1.24,13.83,2.51,1.31,.28,.16);
      m.block(rock,s*2.61,12.93,0,.87,3.94,1.17);
      m.rod(basalt,[s*2.57,8.1,1.37],[s*2.54,4.39,1.98],1.07,.95,7);
      m.rod(rock,[s*2.56,4.39,1.98],[s*.22,5.68,2.47],.96,.67,7);
      for(let j=0;j<3;j++)m.rod(patina,[s*2.3,8.56-j*.49,2.06],[0,7-j*.5,2.3],.122);
    }
    if(i%3!==1)m.form(basalt,0,16.32,0,[[0,6.1,5.73],[.92,6.25,5.81],[1.96,4.83,4.97]],.23);
    if(i===4)for(let j=-2;j<=2;j++)
      m.rod(rock,[j*.78,17.3,0],[j*1.27,22-.81*Math.abs(j),0],.57,.32,5);
    m.finish();
  }
  return court;
}
