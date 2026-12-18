import { address } from './directory.js?v=54';
import * as T from '../vendor/three.module.min.js';
import { Figure } from './menagerie.js?v=54';
import { ballWorks, passage, courtY, courtZ } from './sphinx-works.js?v=54';
import { ballPool } from './playroom.js?v=54';
import { flightDeck } from './base.js?v=54';
import { grotto } from './grotto.js?v=54';
import { lawn, groundAt, pool } from './land.js?v=43.6';


const {sin,cos,PI}=Math;
const sides=[-1,1],gold=0xffd340,sand=0xe6ac59,sun=0xffd586,light=0xffebae,
  teal=0x17646a,blue=0x174865,ink=0x253740;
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
const alabaster=0xeccf93,granite=0xb49661,stone=0xe5c580,limestone=0xf2d59a,lapis=0x223953,ochre=0xe4a335;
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
  const z0=courtZ,room=group(g,'Sphinx play court',0,courtY,z0);
  dynamic.add(room);
  const landings=[new T.Vector3(),new T.Vector3()];
  const operate=ballWorks(room,landings),illuminate=passage(g,dynamic);
  const play=ballPool(room,5.94,5.89,0);
  const runners=[0,1].map(i=>({
    model:littleSphinx(room,i),p:new T.Vector3(),v:new T.Vector3(),cool:0,flight:0,spin:0,angle:i*2.18,pace:0
  }));
  const positions=runners.map(r=>r.p);
  animations.push((t,dt,visitor,distance,passenger,cat,guest=cat)=>{
    illuminate(t,dt,guest);
    const x=visitor.x-pool.x,z=visitor.z-pool.z-z0;
    room.visible=Math.abs(x)<18&&Math.abs(z)<22&&visitor.y>lawn+3.2;
    for(const hit of landings)hit.y=Infinity;
    operate(t,z,room.visible);
    if(!room.visible)return;
    const inside=cat&&Math.abs(cat.y-lawn-courtY)<1.24&&Math.abs(x)<6.2&&Math.abs(z)<6.2;
    for(const [i,r] of runners.entries()){
      const {model,p,v}=r;
      r.angle+=dt*(1.35+.34*sin(2*t+i*PI));
      const tx=4.32*sin(r.angle),tz=4.49*cos(r.angle);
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
            const limit=axis==='x'?5.24:5.19;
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
    positions.length=runners.length;
    for(const hit of landings)if(hit.y<.53)positions.push(hit);
    play(dt,x,z,inside,positions);
  });
}
// Both working rooms are kept clear. Cut only the sandstone shell, then
// weld the shared vertices so that the shoulders and back shade smoothly.
function hollowCourt(f){
  const indices=f.indices;
  const flatten=data=>indices.flatMap(i=>data.slice(i*3,i*3+3));
  f.xyz=flatten(f.xyz);f.rgb=flatten(f.rgb);f.indices=null;
  carve(f,[[0,1,11.04],[0,-1,11.04],[1,1,18.56],[1,-1,-8.75],[2,1,8.62],[2,-1,10.64]]);
  carve(f,[[0,1,11.18],[0,-1,11.18],[1,1,8.28],[2,1,7.67],[2,-1,8.46]]);
}
function carve(f,planes){
  const xyz=f.xyz,rgb=f.rgb;
  f.xyz=[];f.rgb=[];
  for(let j=0;j<xyz.length;j+=9){
    let poly=[xyz.slice(j,j+3),xyz.slice(j+3,j+6),xyz.slice(j+6,j+9)];
    for(const [k,d,w] of planes){
      if(!poly.length)break;
      const outer=[],inner=[];
      let prev=poly.at(-1),a=prev[k]*d-w;
      for(const p of poly){
        const b=p[k]*d-w;
        if((a>0)!==(b>0)){
          const q=p.map((v,i)=>prev[i]+(v-prev[i])*a/(a-b));
          inner.push(q);outer.push(q);
        }
        (b>0?outer:inner).push(p);prev=p;a=b;
      }
      for(let i=2;i<outer.length;i++){
        f.xyz.push(...outer[0],...outer[i-1],...outer[i]);
        f.rgb.push(...rgb.slice(j,j+9));
      }
      poly=inner;
    }
  }
}
// Cut the mask, nose and pleats from bevelled, flat-faced sections.
// The two small round inlays stay level on the face.
function royalPortrait(g){
  const m=new Figure(g),gold=0xf2bd3e,blue=0x174682;
  // Flat faces with a small radius at the four corners. A common cross
  // section keeps the stripes flush, including where they turn a corner.
  function carved(c,x,rows,cut,ends,skip){
    m.surface(c,20,rows,([y,w,d,z],u,v,i)=>{
      if(i===undefined)return [x,y,z];
      const k=Math.floor(i/5),a=k*PI/2+(i%5)*PI/8;
      const sx=k===0||k===3?1:-1,sz=k<2?1:-1;
      return [x+w*.5*(sx*(1-cut)+cut*cos(a)),y,z+d*.5*(sz*(1-cut)+cut*sin(a))];
    },ends,skip);
  }
  function pleats(x,rows,cut){
    for(let i=1;i<rows.length;i++)carved(i%2?blue:gold,x,[rows[i-1],rows[i]],cut,
      i===1?[0]:i===rows.length-1?[1]:[]);
  }
  pleats(0,[[18.63,17,10.6,5.81],[20.16,20.5,11.3,6.34],[21.17,21.6,12.1,6.86],
    [22.71,21.6,12.4,7.08],[23.71,21.3,12.5,7.12],[25.22,20.2,12.53,7.38],
    [26.22,18.4,12.66,7.76],[27.69,16.1,12.71,8.19],[28.59,14.4,12.82,8.48],
    [30.55,12.5,13.27,8.92],[31.23,11.97,13,9.34],[32.4,10.87,12.54,9.44],
    [33.2,9.52,11.68,9.52],[33.53,8.93,11.02,9.53]],.33);
  for(const s of sides){
    pleats(s*7.27,[[13.41,4.65,3.64,13.76],[15.03,5.07,4.32,13.55],
      [16.04,5.2,4.43,13.31],[17.59,5.35,4.54,12.96],[18.63,5.58,4.75,12.7],
      [20.16,6.29,5.12,12.42],[21.17,6.85,5.24,12.25],[22.71,6.88,5.3,12.13],
      [23.71,6.76,5.27,12.02],[25.22,6.1,5.13,11.94],[26.22,4.98,4.87,11.76],
      [27.69,3.33,4.49,11.55],[28.59,1.52,3.95,11.26],[29.13,.18,3.15,10.97]],.185);
  }
  carved(alabaster,0,[[18.66,4.36,4.14,13.66],[18.86,4.99,4.61,13.66],
    [19.31,5.71,5.03,13.55],[20.4,7.18,5.46,13.46],[21.74,8.91,6.32,13.184],
    [22.62,9.69,6.83,12.99],[23.53,9.96,6.91,12.97],[27.98,9.96,6.91,12.97],
    [29.29,9.76,6.86,12.95],[30.42,9.3,6.51,12.83]],.375,[0,1],(j,i)=>j===4&&i===4);
  for(const s of sides){
    m.block(alabaster,s*5.11,24.09,13.48,1.06,2.43,2.22,.32);
    const x=s*2.59;
    m.rod(alabaster,[x,25.58,16.37],[x,25.58,16.68],.858,.801,16);
    m.rod(0x382a22,[x,25.58,16.65],[x,25.58,16.72],.532,.532,16);
  }
  carved(alabaster,0,[[21.99,1.98,2.08,17.32],[22.09,2.31,2.56,17.48],
    [22.34,2.48,2.76,17.56],[23.98,2.48,2.76,17.56],[24.36,2.42,2.65,17.49],
    [26.84,1.98,.89,16.39]],.31);
  // The front panel between chin rows 3 and 4 is open. Connect its
  // exact four edges to the bevel, reveal and back of the carved slot.
  const lip=(x,y,recess=0)=>[x,y,16.19+.154*(y-20.4)/1.34-recess];
  const chin=[lip(-8.91*.3125,21.74),lip(8.91*.3125,21.74),
    lip(7.18*.3125,20.4),lip(-7.18*.3125,20.4)];
  const slot=(x,h,d)=>[lip(-x,21.04+h,d),lip(x,21.04+h,d),
    lip(x,21.04-h,d),lip(-x,21.04-h,d)];
  const opening=slot(1.31,.441,0),edge=slot(1.224,.377,.093),back=slot(1.18,.363,.85);
  m.join(alabaster,chin,opening);
  m.join(0xd5b679,opening,edge);
  for(let i=0;i<4;i++){
    const c=[0x775435,0xaa7e48,0xe1bf7d,0xaa7e48][i],j=(i+1)%4;
    m.tri(c,edge[i],back[i],back[j]);m.tri(c,edge[i],back[j],edge[j]);
  }
  m.tri(0x553c2a,back[0],back[2],back[1]);
  m.tri(0x553c2a,back[0],back[3],back[2]);
  m.block(blue,0,16.03,15.56,1.61,5.94,1.45,.24);
  m.block(gold,0,13.24,15.56,1.69,.52,1.61,.2);
  carved(blue,0,[[28.59,12.75,9.97,11.84],[28.81,13.02,10.31,11.84],
    [29.23,13.07,10.35,11.84],[30.55,12.52,10.03,11.78]],.265,[0]);
  carved(gold,0,[[30.55,12.52,10.03,11.78],[31.23,11.34,9.94,11.39]],.265,[1]);
  carved(gold,0,[[28.85,.61,.66,16.74],[30.02,1.09,1.03,16.71],
    [31.86,1.86,1.25,16.71],[32.53,1.56,1.16,16.71],[32.81,1.1,.84,16.71]],.47);
  m.finish();
}
function sphinx(park,dynamic,animations){
  const g=group(park,'Sphinx',pool.x,lawn,pool.z),f=new Figure(g);
  address(g,55,'Sphinx',true,25,44,{front:13.3,side:-2.77});
  // Two hollow chambers sit back to back. Leave the entry between the
  // forelegs and the climbing passage between the haunches open.
  f.box(alabaster,0,4.35,-9.11,18.2,8.7,1.14);
  for(const s of sides){
    f.box(alabaster,s*6.91,4.25,-16.2,4.76,8.5,12.1);
    f.box(alabaster,s*5.95,4.35,10.54,7.3,8.7,5.56);
    f.box(granite,s*2.71,2.83,13.43,.97,5.66,.68);
    f.box(alabaster,s*2.71,2.83,13.79,.83,5.5,.16);
    for(let i=0;i<5;i++)glyph(f,s*2.71,.65+i*1.09,13.892,.58,i);
  }
  f.box(alabaster,0,7.1,10.41,5.12,3.29,5.6);
  f.box(granite,0,5.87,13.6,7.4,.63,1.04);
  f.box(alabaster,0,6.24,13.61,7.77,.19,1.17);
  f.box(lapis,0,6.69,13.35,5.94,.76,.38);
  f.rod(ochre,[0,6.7,13.58],[0,6.7,13.83],.53,.48,16);
  for(const s of sides)for(let j=0;j<5;j++)
    f.block(j%2?alabaster:ochre,s*(.72+.44*j),6.73+.06*j,13.64,.39,.59-.06*j,.21);
  f.finish();

  const hide=new Figure(g);
  // Horizontal sections around the rib cage. A high, gently domed
  // spine leaves the upper court intact without a square roofline.
  const pow=(t,n)=>Math.sign(t)*Math.abs(t)**n;
  hide.surface(alabaster,32,[
    [8.32,-4.76,12.54,17.65,.57],[10.4,-4.91,12.94,17.66,.56],
    [13.8,-5.02,12.96,17.49,.56],[16.48,-4.91,12.65,16.94,.54],
    [18.77,-4.8,12.1,16.4,.54],[19.74,-3.97,10.95,14.83,.63],
    [20.59,-2.8,8.26,12.05,.83],[20.98,-1.2,4.12,8.13,.97]
  ],([y,z,w,d,n],u,v)=>[w*pow(u,n),y,z+d*pow(v,n)], [1]);
  hide.upright(alabaster,[[7.1,11.53,3.65,1.91],[8.1,10.26,6.88,3.45],
    [10.51,9.71,9.25,4.51],[13.62,9.04,10.41,5.73],[16.29,8.55,9.79,6.54],
    [18.78,8.46,8.06,6.56],[20.67,8.77,6.17,5.57],[22.21,9.2,5.25,4.88]],24);
  for(const s of sides){
    // A shoulder rolls forward over each forearm. The back feet tuck
    // against the ribs and the hocks sit lower than the broad haunches.
    const side=(tint,rows,n=16)=>hide.upright(tint,rows.map(([y,z,w,d,x])=>[y,z,w,d,s*x]),n);
    side(alabaster,[[-.15,-2,2.45,13.97,11.46],[2.32,-2.3,2.76,15.6,11.59],
      [6.43,-2.91,2.39,14.82,11.2],[9.45,-3,2.01,12.76,10.93]]);
    side(alabaster,[[-.12,-14,4.86,8.49,10.06],[2.46,-13.81,5.74,9.53,10.18],
      [5.72,-13.53,5.77,9.79,10.21],[9.75,-13.74,5.49,9.11,10.29],
      [13.27,-14.1,4.56,7.72,10.2],[16.33,-14.44,3.45,5.91,9.34],
      [18.36,-13.49,2.64,4.13,8.21],[19.21,-12.93,1.52,2.79,7.12]],20);
    side(alabaster,[[-.08,-6.86,2.58,9.3,13.46],[1.69,-6.55,2.93,9.58,13.44],
      [3.58,-7.01,2.66,8.88,13.12],[5.24,-9.83,1.54,5.45,12.74]]);
    side(alabaster,[[-.14,9.99,4.2,5.83,9.6],[4.39,10.15,4.32,6.11,9.43],
      [8.62,9.42,4.18,6.16,9.81],[12.45,8.01,4.23,6.77,10.18],
      [15.57,6.91,3.89,6.51,10.08],[18.62,5.46,3.39,5.33,9.08],
      [20.4,4.28,2.27,3.86,7.9],[21.21,3.96,1.24,2.46,7.18]],18);
    hide.barrel(alabaster,[[9.12,-.1,10.55,8.28,9.19*s],[12,-.18,9.32,8.86,8.88*s],
      [15.7,-.36,7.45,8.08,8.53*s],[18.77,-.38,5.88,7.23,8.42*s],
      [21.12,-.32,5.41,7.13,8.36*s],[23.7,-.23,5.3,7.91,8.34*s],
      [25.86,-.21,4.34,8.34,8.33*s],[27.23,-.15,3.21,6.93,8.31*s]],16);
    for(let j=0;j<4;j++){
      const x=5.22+j*2.07,z=26.55+.94*sin(j*PI/3),d=sin(j*PI/3)*.41;
      side(alabaster,[[-.14,z,1.08,2.12,x],[.76,z,1.18,2.18,x],[1.88,z-.02,1.18,2.09,x],
        [2.81+d,z-.21,1.07,1.94,x],[3.49+d,z-.83,.89,1.65,x],[3.81+d,z-1.28,.42,.93,x]],12);
    }
  }
  hide.sweep(alabaster,[[13.61,4.54,-16.48,1.34],[15.43,3.52,-15.07,1.22],
    [16.11,2.69,-11.91,1.11],[16.25,2.16,-7.6,.92],[16.01,1.74,-3.01,.81],
    [16.04,1.23,.91,.75],[16.65,1.17,3.43,.69],[17.59,1.19,4.56,.86],
    [18.12,1.3,5.86,1.02],[18.02,1.24,7.04,.65],[17.67,1.16,7.83,.08]],10);
  // Crop the smooth shell to the same room used for contact, including
  // places where the folds of the shoulders curve into the doorway.
  hollowCourt(hide);
  hide.smooth=true;
  hide.finish();
  royalPortrait(g);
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
  oval(head,ink,0,-1.99,2.35,1.01,.315,.24);
  for(const s of sides)oval(head,ivory,.52*s,-1.91,2.54,.172,.218,.097);
  keeper.traverse(o=>o.userData.airborne=true);
  return (u,ease)=>{
    const peek=ease(.65,2.73)*(1-ease(8.97,11.1));
    keeper.visible=peek>0;
    if(!keeper.visible)return;
    keeper.position.y=seat-9.28*(1-peek)+.1*sin(3*u)*peek;
    // The lower body folds inside the plinth while the face rises through it.
    const recess=Math.max(0,21.05-keeper.position.y);
    keeper.position.y+=recess;
    keeper.scale.y=1-recess/7.54;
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
  const g=group(park,'Pyramid',-9,lawn,-104),wall=new Figure(g);
  address(g,54,'Pyramid',true,41.76,41.76,{front:21.77,side:-3.47});
  // The works has its own inset ceramic floor.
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
    wall.box(0xd3aa65,s*2.63,2.39,16.51,1.12,4.78,9.15);
    wall.box(blue,s*5.14,2,11.93,7.16,4,.4);

    wall.block(stone,s*2.85,2.65,20.77,1.64,5.3,1.99);
    for(let j=0;j<5;j++)glyph(wall,s*2.85,.61+j,21.77,.61,j);
    const x=s*6.1;
    wall.block(stone,x,.56,21.29,2.72,1.12,2.69);
    wall.form(stone,x,1.1,21.29,[[0,1.94,1.94],[7.75,1.23,1.23],[8.95,.09,.09,0,0,ochre]],.014);
    for(let j=0;j<5;j++)glyph(wall,x,2.1+j*1.28,22.22-j*.058,.72,j);
  }
  wall.box(sand,0,5.14,16.53,5.29,1.58,9.26);
  wall.box(lapis,0,5.59,20.88,8.17,.93,1.98);
  wall.box(ochre,0,6.16,20.88,8.48,.22,2.18);
  wall.box(blue,0,5.44,11.92,17.04,3.4,.4);
  portal(wall,12.16,1.52,sun);
  wall.finish();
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
  const palms=[[-68,-92,8.5],[-66,-82,7],[-63.5,-74.5,10.2],[-31,-73.7,8.6],
    [-29,-80,6.1],[-67.5,-103,10.8],[9,-87,9.75],[16,-92,12.2],[18,-98,7.1],
    [-68,-112,6.2],[-23.8,-80.1,6.2],[-29,-129,6],[-99,-78,10],[-96,-74,6.5],
    [-22,-159,8.4],[-25,-141,6.4],[16,-159,8.4]];
  palms.forEach(([x,z,h],i)=>datePalm(park,x,z,h,i));
  // Paired paving strips lead from the palms to the two doorways.
  for(const [x,z,len] of [[pool.x,pool.z+14,16],[-9,-83,11]]){
    const walk=new Figure(group(park,'Sandstone path',x,lawn,z));
    for(let i=0;i<len;i++)for(let j=-2;j<=2;j++)
      walk.box((i+j)%3?0xf4d696:0xedc985,j*1.01,.028,i,1,.056,.985);
    finish(walk,null,true);
  }
}
