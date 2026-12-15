import { cottage,houseColour,windowBays } from './cottages.js?v=43.7';
import { address } from './directory.js?v=42.5';
import * as T from '../vendor/three.module.min.js';
import { mobile } from './mobile.js?v=43.6';
import { Figure } from './menagerie.js?v=43.6';
import { armillary } from './observatory.js?v=42.5';
import { catHead,coats } from './kittens.js?v=42.5';
import { garland } from './nightlights.js?v=43.6';
import { lawn } from './land.js?v=43.6';
import { chutes,playroom,slideExtension } from './playroom.js?v=43.6';
import { slideSteps,slideX,treeHouse } from './access.js?v=42.5';

const {sin,cos,PI}=Math;
const white=0xfff9e9,blue=0x1665b9,navy=0x163c6b,pink=0xf78fa1,rose=0xb85064,
  red=0xd62c43,lemon=0xffdf45,gold=0xf1c34d;
const sides=[-1,1];
function building(park,name,x,z,yaw){
  const group=new T.Group();
  group.name=name;
  group.position.set(x,lawn,z);
  group.rotation.y=yaw;
  park.add(group);
  return group;
}
function quad(f,color,a,b,c,d){
  f.tri(color,a,b,c);
  f.tri(color,c,d,a);
}
function arch(f,color,x,y,z,r,s,angle=PI/2){
  const point=(a,d)=>[x+d*sin(a),y+d*cos(a),z];
  // Filled fanlights only need one triangle per step. Keep the broad
  // entrance and marquee arches round when seen from the street.
  const steps=mobile && !r ? 12 : 32;
  for(let i=0;i<steps;i++){
    const a=angle*(2*i/steps-1),b=angle*(2*(i+1)/steps-1);
    if(r)quad(f,color,point(a,r),point(b,r),point(b,s),point(a,s));
    else f.tri(color,point(b,s),point(a,s),[x,y,z]);
  }
}
function marquee(g,f){
  const cvs=document.createElement('canvas');
  cvs.width=1536;cvs.height=224;
  const ctx=cvs.getContext('2d');
  ctx.fillStyle='#ffe357';ctx.fillRect(0,0,cvs.width,cvs.height);
  ctx.fillStyle='#1353a6';ctx.font='900 235px Arial, sans-serif';
  ctx.textAlign='center';
  ctx.fillText('SUPER SLIDE!',768,197,1480);
  const map=new T.CanvasTexture(cvs);
  map.colorSpace=T.SRGBColorSpace;
  const pos=[],uv=[],faces=[],bulbs=[];
  const p=(a,r,z=3.67)=>[sin(a)*r,4.4+r*cos(a),z];
  for(let i=0;i<=48;i++){
    const u=i/48,a=(u-.5)*1.58;
    pos.push(...p(a,10.7),...p(a,13.9));uv.push(u,0,u,1);
    const j=2*i;
    if(i<48)faces.push(j,j+2,j+1,j+1,j+2,j+3);
    if(i%2===0){
      const tip=p(a,i%4?14.93:15.52,3.45);
      f.rod(gold,p(a,14,3.45),tip,.046);
      f.rod(white,tip,p(a,i%4?15.18:15.8,3.45),.11);
      bulbs.push(tip);
    }
    if(i){
      const b=a-1.58/48;
      for(const r of [10.46,14.14])quad(f,blue,p(a,r,2.7),p(b,r,2.7),p(b,r,3.64),p(a,r,3.64));
    }
  }
  arch(f,blue,0,4.4,3.64,10.45,14.15,.806);
  arch(f,blue,0,4.4,2.7,10.45,14.15,.806);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(faces);
  const sign=new T.Mesh(geo,new T.MeshBasicMaterial({map}));
  g.add(sign);
  garland(g,bulbs,[0xffedad,0xfff6dc],1.18,2.4);
}

// The blue flume has separate transparent skylights. The silver flume
// uses the same moving frame, but only the lower half of its cross-section.
function flume(g,f,{curve,closed,radius,hub,depth}){
  const x=curve.points[0].x,y=curve.points[0].y;
  const half=mobile?8:12,segments=closed?half*2:half;
  const steps=mobile?76:100;
  for(let j=0;j<32;j++){
    const point=(k,r)=>[x+cos(k*PI/16)*r,y+sin(k*PI/16)*r,3.12];
    quad(f,rose,point(j,1.45),point(j+1,1.45),point(j+1,1.77),point(j,1.77));
  }
  // One mast inside each coil. Spokes meet the underside instead of
  // running through the lower lap on their way down to the lawn.
  f.rod(white,[hub,0,depth],[hub,y-1.5,depth],.38,.28,12);
  f.rod(blue,[hub,0,depth],[hub,.49,depth],.68,.59,12);
  f.rod(gold,[hub,y-1.72,depth],[hub,y-1.46,depth],.42,.42,12);
  f.rod(closed?blue:red,[hub,y-1.46,depth],[hub,y-.54,depth],.54,.04,12);
  const pos=[],shell=[],glass=[];
  const left=half*1.25,rightEdge=half*1.75;
  const edges=closed?[left,rightEdge]:[0,half];
  const start=Math.round(steps*.075),end=steps-start;
  const pane=i=>closed&&i>start&&i<=end&&(i-start)%((end-start)/4)!==0;
  let last;
  for(let i=0;i<=steps;i++){
    const t=i/steps,centre=curve.getPointAt(t),v=curve.getTangentAt(t);
    // Keep the throat level over the tiled floor. The spline otherwise
    // lifts and dips across the threshold, cutting wedges out of the lip.
    if(centre.z<3.6){
      centre.y=y+.026;
      v.set(0,0,1);
    }
    const right=new T.Vector3(v.z,0,-v.x).normalize();
    const up=v.clone().cross(right);
    const point=(j,r)=>centre.clone().addScaledVector(right,r*cos(PI*(j/half-1)))
      .addScaledVector(up,r*sin(PI*(j/half-1))).toArray();
    const ring=[];
    for(let j=0;j<=segments;j++){
      const p=point(j,radius),k=pos.length/3;
      pos.push(...p);
      ring.push(p);
      if(i>0&&j>0){
        const window=pane(i)&&j>left&&j<=rightEdge;
        const n=segments+1;
        (window?glass:shell).push(k-n-1,k-1,k,k-n-1,k,k-n);
        if(i===steps||closed&&pane(i)!==pane(i+1)&&j>left&&j<=rightEdge)
          f.rod(white,ring[j-1],p,.047,.047,6);
      }
    }
    if(!i){
      // Fill the corners of the rectangular opening to the exact polygon
      // of the tube, leaving the open flume clear above its two lips.
      const wall=p=>[p[0],p[1],2.61];
      const corner=p=>[p[0],y-radius,2.61];
      for(let j=0;j<half;j++){
        const a=ring[j],b=ring[j+1];
        quad(f,closed?blue:rose,wall(a),wall(b),corner(b),corner(a));
      }
      for(const s of sides)
        quad(f,closed?blue:rose,[x+s*radius,y-radius,2.61],[x+s*1.46,y-radius,2.61],
          [x+s*1.46,y+.026,2.61],[x+s*radius,y+.026,2.61]);
      const outer=p=>[x+(p[0]-x)*1.047,Math.max(y-radius,p[1]+(p[1]-y)*.047),p[2]];
      for(let j=0;j<segments;j++)
        quad(f,white,ring[j],ring[j+1],outer(ring[j+1]),outer(ring[j]));
    }
    // Continuous rolled lips use the same samples as the flume.
    const rim=edges.map(j=>[point(j-.16,radius),point(j,radius+.074),point(j+.16,radius)]);
    if(last&&(!closed||i>start&&i<=end))
      for(let k=0;k<2;k++)f.join(white,last[k],rim[k]);
    last=rim;
    if(i%Math.round(steps/10)===Math.round(steps*.05)){
      const [u,h,z]=ring[half/2];
      if(h>1&&Math.abs(z-depth)<3.65){
        f.rod(gold,[hub,h-.86,depth],[u,h-.16,z],.19,.125,8);
        f.rod(white,[u,h-.28,z],[u,h-.044,z],.32,.17,8);
      }
    }
  }
  function section(index,settings){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setIndex(index);geo.computeVertexNormals();
    const panel=new T.Mesh(geo,new T.MeshPhongMaterial({side:T.DoubleSide,shininess:50,...settings}));
    if(settings.transparent)panel.userData.solidGlass=true;
    g.add(panel);
  }
  section(shell,{color:closed?0x1263c2:0xb7cbd8,specular:closed?0x799dce:0xffffff});
  if(closed)section(glass,{color:0x91dbff,transparent:true,opacity:.25,depthWrite:false});
}

function slidePark(g,animations){
  address(g,56,'Slide Park',true,32,10,{centre:-2,front:19,side:-2.91,stand:true});
  const upper=new T.Group();
  upper.position.y=slideExtension;g.add(upper);
  const f=new Figure(upper),trim=new Figure(upper),stairs=new Figure(g);
  const foot=slideX-slideSteps.x,landing=foot-slideSteps.landings[0].end;
  const height=slideSteps.height-lawn;
  playroom(upper,f,animations);
  for(const s of sides){
    const face=s===1?3.032:-7.032;
    for(let j=-19;j<=19;j++){
      const u=Math.abs(j*.8);
      const h=s===1&&(u<2.6||u>9&&u<12.6)?5.78:9.6;
      trim.box(0xd5788c,j*.8,(h-slideExtension)/2,face,.031,h+slideExtension,.022);
    }
    for(let j=1-Math.round(slideExtension/.8);j<12;j++){
      if(s<0||j<8)trim.box(0xd5788c,0,.8*j,face,32,.032,.02);
      else for(const sign of sides){
        trim.box(0xd5788c,sign*5.84,.8*j,face,6.8,.032,.02);
        trim.box(0xd5788c,sign*14.27,.8*j,face,3.46,.032,.02);
      }
      trim.box(0xd5788c,s*16.032,.8*j,-2,.02,.032,10);
      if(j>0)trim.box(0xd5788c,s*16.032,4.8-slideExtension/2,-7+j*10/12,.02,9.6+slideExtension,.032);
    }
    for(const y of [-6,-3,-.3,2.4,5.6,8]){
      for(const z of [-5.34,-2,.5]){
        trim.box(white,s*16.04,y,z,.1,1.17,1.3);
        trim.box(navy,s*16.1,y,z,.04,.92,1.09);
        trim.box(0x80cde4,s*16.13,y+.13,z,.035,.61,1.09);
      }
      for(let j=-5;j<=5;j++){
        const x=j*2.6;
        if(s>0&&(Math.abs(j)<3||Math.abs(j)===4&&y>4))continue;
        trim.box(white,x,y,face+s*.04,1.33,1.24,.12);
        trim.box(navy,x,y,face+s*.12,1.12,1,.05);
        trim.box(0x71afce,x,y+.13,face+s*.15,1.09,.67,.03);
      }
    }
    for(let j=0;j<40;j++)trim.box(white,-15.6+.8*j,10.34,face,.075,1,.075);
    trim.box(blue,0,10.85,face,32.1,.105,.12);
    trim.box(blue,s*16,10.85,-2,.12,.105,10.05);
    for(let j=0;j<13;j++)trim.box(white,s*16,10.34,j*.8-6.8,.075,1,.075);
    // Candy-striped gate towers either side of the raised glass doors.
    const x=4*s;
    f.rod(pink,[x,-slideExtension,3.64],[x,10.85,3.64],1.17,1.17,20);
    for(const h of [-7.24,-5.18,-3.12,-1.06,1,2.95,5.8,7.9,9.6,10.6])
      trim.rod(h===5.8?lemon:white,[x,h,3.64],[x,h+.16,3.64],1.23,1.23,20);
    trim.rod(blue,[x,10.85,3.64],[x,12.72,3.64],1.29,.075,20);
    trim.rod(lemon,[x,12.62,3.64],[x,12.98,3.64],.17);
    for(let j=0;j<2;j++){
      const u=(j?12:7)*s,z=j?-4.5:-1.6;
      trim.rod(white,[u,9.8,z],[u,12.24,z],.05);
      trim.rod(white,[u,10.35,z],[u,10.44,z],.87,.87,12);
      for(let k=0;k<12;k++){
        const edge=a=>[u+1.67*sin(a),11.76,z+1.67*cos(a)];
        trim.tri(k%2?white:j?blue:red,[u,12.44,z],edge(k*PI/6),edge((k+1)*PI/6));
      }
    }
    for(const [za,zb,ha,hb] of [[foot,landing,.18,height+.18],[landing,3,height+.18,height+.18]]){
      for(const h of [0,.78])stairs.rod(h?gold:blue,[2.53*s,ha+h,za],[2.53*s,hb+h,zb],h?.064:.19);
      const posts=Math.ceil((za-zb)/1.45);
      for(let k=0;k<posts;k++){
        const h=ha+(hb-ha)*k/posts,z=za+(zb-za)*k/posts;
        stairs.rod(blue,[2.53*s,h,z],[2.53*s,h+.78,z],.065);
      }
    }
  }
  // A stepped roof behind the arch supports the marquee from every angle.
  for(let i=0;i<15;i++){
    const x=i-7,h=4.65+Math.sqrt(10.07**2-(Math.abs(x)+.25)**2)-9.83;
    trim.box(pink,x,9.83+h/2,1.36,1,h,3.47);
  }
  f.box(blue,0,9.69,-2,32.46,.36,10.34);
  for(const [r,c,z] of [[10.1,pink,3.15],[9.45,white,3.19],[9.23,red,3.22],[8.94,0xffb6bd,3.25],[6.12,pink,3.28],[4.87,white,3.31],[4.51,navy,3.32]])
    if(r>=5.3)arch(trim,c,0,4.65,z,5.22,r,1.07);
  for(const s of sides)trim.box(navy,s*2.52,7.58,3.28,.189,3.3,.27);
  trim.box(navy,0,9.17,3.28,5.24,.16,.27);
  // One continuous stepped shell. Each riser and nosing has its own
  // height interval, with no coplanar box faces between adjacent treads.
  let base=0;
  for(const {start,end,y} of slideSteps.steps){
    const h=y-lawn,a=foot-start,b=foot-end,lip=.094;
    const band=(lo,hi,c)=>{
      if(hi<=lo)return;
      quad(stairs,c,[-2.5,lo,a],[2.5,lo,a],[2.5,hi,a],[-2.5,hi,a]);
    };
    band(base,h-lip,blue);
    band(Math.max(base,h-lip),h,white);
    quad(stairs,white,[-2.5,h,a],[2.5,h,a],[2.5,h,b],[-2.5,h,b]);
    for(const x of [-2.5,2.5]){
      quad(stairs,blue,[x,0,a],[x,h-lip,a],[x,h-lip,b],[x,0,b]);
      quad(stairs,white,[x,h-lip,a],[x,h,a],[x,h,b],[x,h-lip,b]);
    }
    base=h;
  }
  stairs.finish().children.at(-1).userData.stairDeck=true;
  marquee(upper,trim);
  const supports=new Figure(g);
  for(const chute of chutes)flume(g,supports,chute);
  supports.finish();
  f.finish();
  trim.finish().children.at(-1).userData.pavement=true;
}

// A little mechanical theatre in each tent. Keep the aisle clear to the
// apron of the stage and cull the moving pieces with the shop interiors.
function sideShow(g,r,act,animations,shows){
  const stage=new T.Group();
  stage.name=['Balancing seal','Hat trick','Flying fish','Juggling cat','Sleepy moon','Treetop observatory'][act];
  const pad=r*.38;
  stage.position.z=-r*.51;
  g.add(stage);
  const podium=new Figure(stage);
  const drum=(color,y,d,a,b=a)=>podium.rod(color,[0,y,0],[0,y+d,0],a,b,24);
  drum(navy,.06,.57,pad,pad*.94);
  drum(gold,.63,.09,pad*.98);
  drum(red,.72,.035,pad*.93);
  drum(white,.755,.02,pad*.74);
  for(let i=0;i<20;i++){
    const at=(k,y)=>[pad*sin(k*PI/10),y,pad*cos(k*PI/10)];
    podium.tri(i%2?red:white,at(i,.59),at(i+1,.59),at(i+.5,.13));
  }
  podium.finish();
  // Copies of the same act perform in sync. Only their stages and scales
  // differ. Share the meshes and animate once if any copy is in view.
  let show=shows.get(act);
  if(!show){
    show=buildAct(act);
    shows.set(act,show);
    animations.push(show.update);
  }
  const cast=show.cast();
  cast.position.y=.78;
  cast.scale.setScalar(Math.min(1.54,pad*.67));
  stage.add(cast);
}

const ink=0x182633,mint=0x29bda9;
function part(parent,x=0,y=0,z=0){
  const p=new T.Group();p.position.set(x,y,z);parent.add(p);
  return new Figure(p);
}
function oval(f,c,x,y,z,w,d=w,l=w){
  let last;
  const rows=f.smooth?12:6;
  for(let j=0;j<=rows;j++){
    const a=PI*j/rows;
    const ring=Array.from({length:2*rows},(_,k)=>[x+w*sin(a)*cos(k*PI/rows),y-d*cos(a),z+l*sin(a)*sin(k*PI/rows)]);
    if(last)f.join(c,last,ring);
    last=ring;
  }
}
function diamond(f,x,y,z,s){
  for(let j=0;j<8;j++){
    const point=i=>[x+s*(i%2?.34:1)*sin(i*PI/4),y+s*(i%2?.34:1)*cos(i*PI/4),z];
    f.tri(lemon,[x,y,z+.09*s],point(j),point(j+1));
  }
}

// The same live acts also join the last curtain call.
export function circusPlayer(actRoot,act){
  const player=part(actRoot),p=player.parent;
  let perform;
  if(act===0){
    const slate=0x587892;
    player.form(slate,0,0,0,[[.04,1.08,.95,-.18],[.36,1.24,1,-.17],[.91,.79,.64],[1.25,.62,.54]],.51);
    oval(player,slate,0,1.32,0,.48,.44,.44);
    oval(player,0xe2ded2,0,1.484,.313,.285,.204,.242);
    oval(player,ink,0,1.694,.343,.118,.077,.108);
    player.rod(red,[0,.88,0],[0,1.084,0],.55,.36,15);
    for(const s of sides){
      oval(player,ink,s*.33,1.37,.316,.059);
      player.rod(slate,[s*.41,.59,0],[s*.93,.1,.46],.19,.112);
      for(let i=0;i<3;i++)player.rod(white,[s*.15,1.42,.51],[s*.6,1.31+i*.093,.44],.009);
    }
    const ball=part(p,0,2.21,.34);
    for(let j=0;j<8;j++)for(let i=0;i<12;i++){
      const at=(a,b)=>[.46*cos(a*PI/6)*sin(b*PI/8),-.46*cos(b*PI/8),.46*sin(a*PI/6)*sin(b*PI/8)];
      quad(ball,[red,white,blue,lemon][i%4],at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1));
    }
    ball.finish();
    perform=t=>{p.rotation.z=.106*sin(2*t);ball.parent.rotation.z=t*2.1;ball.parent.position.y=2.22+.19*Math.max(0,sin(3*t));};
  }else if(act===1){
    const hat=part(actRoot);
    // Revolve an open crown and brim. Nothing spans the rabbit's path.
    const ring=(y,r)=>Array.from({length:32},(_,i)=>[r*sin(i*PI/16),y,r*cos(i*PI/16)]);
    let edge=ring(.02,.52);
    for(const [y,r,tint=ink] of [[.51,.608],[.79,.64,red],[.79,.89],[.88,.89],
      [.88,.574],[.125,.49,0x0c1624],[.125,0,0x0c1624]]){
      const next=ring(y,r);
      hat.join(tint,edge,next);edge=next;
    }
    diamond(hat,0,.66,.652,.135);hat.finish();
    const fur=0xd8c9b3,earPink=0xd9988f;
    player.form(fur,0,0,0,[[.13,.61,.58,-.078],[.34,.73,.66,-.078],
      [.66,.59,.49,-.038],[.83,.39,.36,.012]],.47);
    const paws=new Figure(p);
    paws.smooth=true;
    oval(paws,white,0,.56,.133,.186,.254,.119);
    const head=part(p,0,.91,.006);
    head.outline(fur,[[-.267,-.084,.108,.215],[-.144,-.218,.244,.488],
      [.038,-.227,.266,.56],[.207,-.194,.196,.453],[.33,-.161,.062,.261],
      [.397,-.111,-.022,.124]],.45);
    const muzzle=new Figure(head.parent);
    muzzle.smooth=true;
    muzzle.form(0x9a615b,0,-.081,.407,[[0,.019,.018,.01],[.025,.074,.04,.006],
      [.041,.099,.046],[.052,.084,.033],[.056,.045,.016]],.52);
    head.rod(0x69443e,[0,-.076,.423],[0,-.135,.401],.006);
    const ears=[];
    for(const s of sides){
      paws.rod(fur,[s*.205,.657,.063],[s*.196,.429,.257],.097,.063,16);
      oval(paws,white,s*.196,.407,.302,.07,.064,.113);
      oval(muzzle,white,s*.081,-.111,.326,.093,.075,.083);
      oval(head,ink,s*.234,.064,.154,.037,.045,.044);
      oval(head,white,s*.254,.08,.183,.009);
      for(let j=-1;j<=1;j++)
        head.rod(0xd6c8ae,[s*.131,-.108+j*.018,.378],[s*(.396-.028*j*j),-.116+j*.088,.317],.005,.0015,4);
      // Narrow leaf-shaped ears with inset rather than overlapping lining.
      const ear=part(head.parent,s*.119,.16,-.113);
      let last;
      for(const [y,w,z] of [[0,.045,0],[.19,.082,-.055],[.468,.106,-.11],
        [.66,.074,-.122],[.753,.027,-.116],[.767,.004,-.111]]){
        const row=[[-1,0],[-.68,.36],[0,.14],[.68,.36],[1,0],[0,-.55]]
          .map(([x,d])=>[w*x,y,z+d*w]);
        if(last)for(let k=0;k<6;k++){
          const j=(k+1)%6;
          quad(ear,(k===1||k===2)&&y<.76?earPink:fur,last[k],row[k],row[j],last[j]);
        }
        last=row;
      }
      ears.push(ear.finish());
    }
    muzzle.finish();paws.finish();head.finish();
    perform=t=>{
      const rise=T.MathUtils.smoothstep(cos(1.39*t),-.82,.12);
      p.position.y=.045+.651*rise;
      p.rotation.y=.31*sin(1.63*t);
      head.parent.rotation.set(.32*(1-rise)+.045*sin(5*t),.34*sin(2.1*t),0,'YXZ');
      ears[0].rotation.z=.18+.12*Math.pow(Math.max(0,cos(4*t)),9);
      ears[1].rotation.z=-.27-.065*sin(3*t);
    };
  }else if(act===2){
    const shoal=[];
    for(let i=0;i<3;i++){
      const fish=part(p),tint=[lemon,mint,red][i];
      oval(fish,tint,0,0,0,.39,.32,.49);
      fish.tri(tint,[0,0,-.36],[0,.31,-.79],[0,-.31,-.79]);
      fish.rod(white,[0,-.285,0],[0,-.26,0],.221,.239);
      for(const s of sides){
        oval(fish,white,s*.276,.047,.262,.109);
        oval(fish,ink,s*.322,.072,.309,.059);
        fish.tri(tint,[s*.32,.02,0],[s*.61,-.19,-.16],[s*.19,-.14,-.23]);
      }
      fish.finish();shoal.push(fish.parent);
    }
    for(let j=0;j<5;j++)oval(player,0x56bbdb,(j-2)*.34,.16,0,.33,.23+.06*cos(j*3),.33);
    perform=t=>shoal.forEach((fish,i)=>{
      const a=t*1.71+i*2*PI/3;
      fish.position.set(.91*sin(a),1.37+.64*sin(a*2),.49*cos(a));
      fish.rotation.set(-.47*cos(a*2),PI/2+a,0,'YXZ');
    });
  }else if(act===3){
    const [,fur,patch,dark]=coats[2];
    const {head,eyes}=catHead(p,2,1.18,.167);
    head.scale.setScalar(1.19);
    const cap=new Figure(head);
    cap.rod(blue,[0,.162,-.071],[.043,.448,-.123],.103,.012);
    oval(cap,lemon,.043,.448,-.123,.046);
    cap.finish();
    player.form(dark,0,0,0,[[.01,.54,.6,-.154],[.31,.626,.59,-.146],
      [.56,.481,.475,-.044,0,fur],[.815,.49,.403,.032,0,patch],
      [1.046,.337,.304,.089,0,fur]],.44);
    player.rod(red,[0,.922,.066],[0,1.004,.087],.236,.211,12);
    player.tri(red,[-.167,.953,.246],[.167,.953,.246],[0,.744,.294]);
    const tail=[[0,.157,-.398],[.341,.118,-.421],[.548,.097,-.227],
      [.656,.096,.063],[.802,.121,.237],[.944,.195,.241]];
    for(let i=1;i<tail.length;i++)
      player.rod([dark,dark,patch,dark,fur][i-1],tail[i-1],tail[i],.094-i*.005,.089-i*.005,8);
    const paws=[];
    for(const s of sides){
      oval(player,s<0?patch:dark,s*.224,.244,-.015,.167,.222,.24);
      player.block(fur,s*.228,.083,.176,.182,.146,.319,.45);
      const arm=part(p,s*.183,.796,.106);
      arm.rod(s<0?dark:fur,[0,0,0],[s*.167,-.203,.109],.101,.074,8);
      arm.rod(s<0?fur:patch,[s*.167,-.203,.109],[s*.437,.047,.334],.079,.055,8);
      oval(arm,fur,s*.446,.062,.364,.083,.068,.107);
      paws.push(arm.finish());
    }
    const balls=[red,lemon,mint].map(color=>{
      const f=part(actRoot);oval(f,color,0,0,0,.131);f.finish();return f.parent;
    });
    perform=t=>{
      const beat=t*1.56;
      head.rotation.set(-.17+.076*cos(beat*PI*3),.32*sin(beat*PI),0);
      eyes.scale.y=.12+.88*T.MathUtils.smoothstep(Math.abs(t%3.63-1),0,.094);
      paws.forEach((arm,i)=>arm.rotation.x=.17*cos(PI*(3*beat+i)));
      balls.forEach((o,j)=>{
        const a=beat+2*j/3,b=a%1,s=Math.floor(a)%2?1:-1;
        o.position.set(.629*s*(1-2*b),.998+6.2*b*(1-b),.473);
      });
    };
  }else if(act===5){
    perform=armillary(p);
  }else{
    for(let j=0;j<5;j++)oval(player,white,(j-2)*.36,.38,.09,.42,.4+.105*cos(j*2),.38);
    const moon=part(p,0,1.56,0);
    for(let j=0;j<22;j++){
      const arc=(k,a)=>{const t=PI*(.28+1.44*k/22);return [a*cos(t)+(1-a)*.46,.91*sin(t),0];};
      quad(moon,lemon,arc(j,.92),arc(j+1,.92),arc(j+1,.34),arc(j,.34));
    }
    oval(moon,ink,-.58,.13,.033,.097,.027,.028);
    oval(moon,pink,-.59,-.012,.03,.086,.04,.038);
    diamond(moon,.34,.11,0,.42);diamond(moon,.87,.58,0,.134);
    moon.finish();
    perform=t=>{moon.parent.position.y=1.67+.14*sin(t*1.67);moon.parent.rotation.z=.2*sin(t*1.45);};
  }
  if(act!==5)player.finish();
  return perform;
}

function buildAct(act){
  const actRoot=new T.Group();
  actRoot.userData.interior=true;
  // Lined backdrop, scalloped pelmet and the starry proscenium.
  const scene=new Figure(actRoot);
  const background=[navy,0x276466,0x125886,navy,0x174664,0x0b2147][act];
  if(act===5){
    // Continue the projection screen to the eaves. Keep the projector
    // clear of both the drum and the moving hoops from side angles.
    const at=(i,y,d=5.21)=>[d*sin(i*.059),y,2.914-d*cos(i*.059)];
    // The tent's gold cornice is capped. Give its underside a night sky.
    for(let j=0;j<48;j++){
      const rim=i=>[5.38*sin(PI*i/24),4.84,2.914+5.38*cos(PI*i/24)];
      scene.tri(j%2?0x102950:background,rim(j),rim(j+1),[0,4.79,2.914]);
    }
    for(let j=-26;j<26;j++){
      quad(scene,background,at(j,-.42),at(j+1,-.42),at(j+1,5.14),at(j,5.14));
      quad(scene,navy,at(j,-.42,5.19),at(j+1,-.42,5.19),at(j+1,.13,5.19),at(j,.13,5.19));
      scene.rod(gold,at(j,.13,5.17),at(j+1,.13,5.17),.022,.022,5);
      scene.tri(j%2?0xb12640:gold,at(j,4.87,5.16),at(j+1,4.87,5.16),at(j+.5,4.64,5.16));
      const [x,y,z]=at(j+.5,2.48+2.03*sin(j*4.03),5.115);
      diamond(scene,x,y,z,.032+.052*(1+cos(j*3.1))*.5);
    }
    for(const s of sides){
      for(let k=0;k<3;k++){
        const x=s*(4.74+k*.18),z=1.43+k*.66;
        const tone=[0xac1836,red,0x941733][k];
        scene.rod(tone,[x,-.42,z],[x,1.56,z],.48,.25,12);
        scene.rod(tone,[x,1.56,z],[x-s*.45,5.1,z],.25,.74,12);
        oval(scene,gold,x,1.56,z,.33,.13,.33);
      }
    }
  }else{
    for(let j=0;j<22;j++){
      const at=(i,y)=>[2.12*sin((i-11)*.11),y,.47-1.68*cos((i-11)*.11)];
      quad(scene,background,at(j,-.12),at(j+1,-.12),at(j+1,3.1),at(j,3.1));
      scene.tri(j%2?red:gold,at(j,3.11),at(j+1,3.11),at(j+.5,2.87));
      const [x,y,z]=at(j+.5,.32+2.29*(.5+.5*sin(j*2.4)));
      diamond(scene,x*.962,y,z+.064,.052+.077*(1+sin(j*1.08))*.5);
    }
    for(const s of sides){
      scene.rod(red,[s*1.83,-.34,0],[s*1.97,1.17,0],.33,.18);
      scene.rod(red,[s*1.97,1.17,0],[s*1.79,3.07,0],.18,.45);
      oval(scene,gold,s*1.96,1.17,.024,.24,.11,.24);
    }
  }
  scene.finish();
  const perform=circusPlayer(actRoot,act);
  actRoot.traverse(o=>o.userData.airborne=true);
  const copies=[];
  function cast(){
    const root=copies.length ? actRoot.clone() : actRoot;
    const joints=[];
    root.traverse(o=>{if(o.isGroup && o!==root)joints.push(o);});
    copies.push({root,joints});
    return root;
  }
  function update(t){
    if(!copies.some(copy=>copy.root.visible))return;
    perform(t);
    for(let i=1;i<copies.length;i++){
      const {root,joints}=copies[i];
      if(!root.visible)continue;
      for(let j=0;j<joints.length;j++){
        const source=copies[0].joints[j],target=joints[j];
        target.position.copy(source.position);
        target.quaternion.copy(source.quaternion);
        target.scale.copy(source.scale);
      }
    }
  }
  return {cast,update};
}

// Spin a monotone cubic through the existing tent sections. Use the same
// slope at both ends of a seam, even where the colour changes across it.
function canvasRoof(parent,profile,h,r,lift,kind,hue,n){
  const roof=new Figure(parent),normals=[];
  const count=mobile?2:3,across=mobile?2:3;
  const slope=profile.slice(1).map(([w,y],i)=>(w-profile[i][0])/(y-profile[i][1]));
  const tangents=profile.map((_,k)=>{
    if(!k)return slope[0];
    if(k===slope.length)return slope[k-1];
    const a=slope[k-1],b=slope[k];
    return a*b>0?2*a*b/(a+b):0;
  });
  let last;
  for(let j=1;j<profile.length;j++){
    const [a,base]=profile[j-1],[b,top]=profile[j],dh=top-base;
    const m=tangents[j-1]*dh,p=tangents[j]*dh;
    for(let k=j===1?0:1;k<=count;k++){
      const t=k/count,s=t*t*(3-2*t);
      const radius=r*(a+(b-a)*s+m*t*(1-t)**2-p*t*t*(1-t));
      const slope=(6*t*(1-t)*(b-a)+m*(1-t)*(1-3*t)-p*t*(2-3*t))/(dh*lift);
      const y=h+.2+r*lift*(base+t*dh),q=1/Math.hypot(1,slope);
      const row=Array.from({length:n*across},(_,i)=>{
        const angle=i*2*PI/(n*across)+(kind===1?(j-1+t)*.082:0);
        const x=sin(angle),z=cos(angle);
        return [[x*radius,y,z*radius],[x*q,-slope*q,z*q]];
      });
      if(last)for(let i=0;i<row.length;i++){
        const next=(i+1)%row.length;
        const tint=j>profile.length-3||Math.floor(i/across)%2===0?hue:white;
        quad(roof,tint,last[i][0],last[next][0],row[next][0],row[i][0]);
        for(const v of [last[i],last[next],row[next],row[next],row[i],last[i]])normals.push(...v[1]);
      }
      last=row;
    }
  }
  const mesh=roof.finish().children.at(-1);
  mesh.name='Striped canopy';
  mesh.geometry.attributes.normal.array.set(normals);
}

function tent(g,r,h,kind,act,stop,animations,shows=new Map(),number=0){
  const x=0,z=0;
  const f=new Figure(g);
  const hue=number?houseColour(number):[red,blue,gold,0x138579,red,navy][kind],n=kind?16:24;
  const trim=number?[0x315e5b,0x963947,0x274261,0x2e5968][number%4]:navy;
  const cutouts=new Set();
  if(number)for(const bay of windowBays(number)){
    const i=(7-bay)*n/8;
    cutouts.add(i-1);cutouts.add(i);
  }
  const gap=kind?1:2,angle=gap*PI*2/n;
  const front=r*.97*cos(angle),width=r*.97*sin(angle);
  g.userData.shop='Circus';
  g.userData.tent={front,width,radius:r,stop};
  const p=(i,y,radius,twist=0)=>[x+radius*sin(i*2*PI/n+twist),y,z+radius*cos(i*2*PI/n+twist)];
  const drum=(tone,y1,y2,width)=>f.rod(tone,[x,y1,z],[x,y2,z],width,width,2*n);
  // A nearly flush floor, with an actual opening through the wall.
  const floor=new Figure(g);
  floor.rod(navy,[0,-.16,0],[0,.124,0],r,r,2*n);
  floor.rod(number?navy:act===5?0x445780:white,[0,.124,0],[0,.137,0],r*.96,r*.96,2*n);
  floor.finish().children.at(-1).userData.pavement=true;
  const bulbs=[];
  for(let i=0;i<n;i++){
    if(i<gap||i>=n-gap)continue;
    const color=i%2?white:hue;
    if(!cutouts.has(i)){
      quad(f,navy,p(i,0,r*.978),p(i+1,0,r*.978),p(i+1,.49,r*.978),p(i,.49,r*.978));
      quad(f,color,p(i,.48,r*.97),p(i+1,.48,r*.97),p(i+1,h,r*.97),p(i,h,r*.97));
    }
    f.tri(i%2?navy:gold,p(i,h,r*1.03),p(i+1,h,r*1.03),p(i+.5,h-r*.15,r*1.025));
    if(act!==5)bulbs.push(p(i+.5,h+.1,r*(number?1.065:1.052)));
    if(!number&&i%2===0){
      const a=2*PI*(i+.5)/n;
      const left=p(i+.5,1.27,r*.97);
      const panel=new T.Group();
      g.add(panel);panel.position.set(...left);panel.rotation.y=a;
      const win=new Figure(panel),w=r*.154,b=h*.49;
      for(const [c,k,d] of [[gold,1.18,.026],[navy,1,.08]]){
        win.box(c,0,b/2,d,2*w*k,b,.06);
        arch(win,c,0,b,d+.032,0,w*k);
      }
      win.box(white,0,b*.55,.13,.082,b*1.1,.078);
      win.box(white,0,b,.13,2*w,.084,.078);
      win.box(gold,0,0,.12,2.56*w,.21,.28);
      win.finish().children[0].userData.pavement=true;
    }
  }
  drum(gold,h-.035,h+.22,r*(number?1.027:1.048));
  const profile=kind===3?[[1.05,0],[1,.18],[.76,.3],[.62,.5],[.59,.86],[.66,.91],[.59,1.13],[.27,1.41],[.03,2.33]]:
    kind===4?[[1.02,0],[1,.3],[.8,.59],[.43,.9],[.31,1.26],[.26,1.55],[.13,1.7],[.038,1.98]]:
    kind===5?[[1.05,0],[.98,.11],[.6,.44],[.47,.63],[.47,1.1],[.55,1.11],[.45,1.39],[.29,1.59],[.037,1.72]]:
    kind===2?[[1.025,0],[1,.25],[.88,.51],[.68,.75],[.42,.93],[.12,1.02],[.05,1.41]]:
    [[1.025,0],[1.01,.18],[.93,.39],[.76,.58],[.5,.8],[.331,1.04],[.238,1.28],[.11,1.58],[.035,1.97]];
  const lift=number?[.79,1.02,.86,.75,.94,.91,.65,.87,.79,1.03,.81,.74][number-41]:kind===1?1.55:1;
  canvasRoof(g,profile,h,r,lift,kind,hue,n);
  const [neck,rise]=profile.at(-3),bandY=h+.2+rise*r*lift;
  drum(gold,bandY-.11,bandY+.1,r*neck*1.055);
  const peak=h+.2+profile.at(-1)[1]*r*lift;
  f.rod(gold,[x,peak-.2,z],[x,peak+3.17,z],.075);
  const flag=kind===1?red:blue;
  f.tri(flag,[x,peak+3.14,z],[x,peak+1.75,z],[x+3.47,peak+2.84,z-.28]);
  f.rod(gold,[x,peak+3.14,z],[x,peak+3.47,z],.18);
  const lintel=3.05,w=Math.min(width-.06,2.86);
  for(let i=0;i<20;i++){
    const u=i*PI/20,v=(i+1)*PI/20;
    quad(f,hue,[w*cos(u),lintel+w*sin(u),front],[w*cos(v),lintel+w*sin(v),front],
      [w*cos(v),h+.05,front],[w*cos(u),h+.05,front]);
    if(!number&&i%2===0)bulbs.push([w*.91*cos(u),lintel+w*.91*sin(u),front+.16]);
  }
  for(const s of sides){
    f.box(navy,s*(width-.084),h/2,front,.34,h,.36);
    if(number)continue;
    f.rod(hue,[s*(w-.13),0,front+.13],[s*(w-.06),1.65,front+.13],.29,.16);
    f.rod(hue,[s*(w-.06),1.65,front+.13],[s*(w-.3),lintel+w*.44,front+.13],.16,.52);
    f.rod(gold,[s*(w-.06),1.57,front+.13],[s*(w-.06),1.72,front+.13],.22);
  }
  if(!number){
    arch(f,gold,0,lintel,front+.073,w*.8,w*1.03);
    arch(f,navy,0,lintel,front+.111,w*.84,w*.98);
  }
  if(kind===3||kind===5)for(let i=0;i<8;i++){
    const a=i*PI/4;
    const y=h+.2+r*(kind===3?.68:.87)*lift;
    const d=r*(kind===3?.61:.47);
    const disk=(s,c,radius)=>f.rod(c,[sin(a)*(d+s-.07),y,cos(a)*(d+s-.07)],
      [sin(a)*(d+s),y,cos(a)*(d+s)],radius,radius,12);
    disk(.062,gold,.16*r);disk(.074,navy,.126*r);
  }
  // Stitch a row of gold or blue lozenges into the lower valance.
  for(let i=0;i<n;i++){
    const a=p(i,h+.25,r*1.055),b=p(i+1,h+.25,r*1.055);
    if(number){
      quad(f,trim,p(i,h+.254,r*1.071),p(i+1,h+.254,r*1.071),p(i+1,h-.061,r*1.071),p(i,h-.061,r*1.071));
      if(number%3===0)f.tri(i%2?gold:white,p(i,h+.232,r*1.075),p(i+1,h+.232,r*1.075),p(i+.5,h-.06,r*1.075));
    }else f.tri(i%2?gold:navy,a,b,p(i+.5,h+r*.43,r*(kind===4?.958:1.03)));
  }
  if(number)cottage(g,number,r,h,front,w,animations,n);
  else sideShow(g,r,act,animations,shows);
  if(act===5){
    // Line the cornice and the high, narrow gold collar of the observatory.
    for(let j=0;j<2*n;j++)bulbs.push(p(j*.5,h+.106,r*1.077));
    for(let j=0;j<12;j++)bulbs.push(p(j*2,h+.2+r*1.28,r*.268));
    bulbs.push([0,peak+3.51,0]);
  }
  garland(g,bulbs,[0xffedbc,0xfff9e2],act===5?2.85:1.32,1.74);
  f.finish();
}
function treetopCircus(park,animations){
  const {x,y,z,radius:r,lowerX,lowerZ}=treeHouse;
  const top=building(park,'Big Top',x,z,PI);
  top.position.y=y;
  tent(top,8.8,8.3,0,5,'treetop',animations);
  top.userData.tent.landing=treeHouse.landing;
  const deck=new Figure(top),rail=new Figure(top);
  for(const [c,from,to,r1,r2] of [[navy,-4.82,-1.35,r*.6,r-.38],[gold,-1.36,-1.16,r,r],
    [red,-1.16,-.19,r-.16,r-.16],[gold,-.19,-.08,r,r],[0xd2e6e5,-.08,.083,r-.06,r-.06]])
    deck.rod(c,[0,from,0],[0,to,0],r1,r2,48);
  const at=(j,h,d=r-.24)=>[d*sin(j*PI/24),h,d*cos(j*PI/24)];
  const bulbs=[];
  for(let j=0;j<48;j++){
    deck.tri(white,at(j,-.19,r-.14),at(j+.5,-1.14,r-.14),at(j+1,-.19,r-.14));
    rail.rod(navy,at(j,.135),at(j,1.02),.057);
    rail.rod(gold,at(j,1.04),at(j+1,1.04),.071);
    rail.rod(white,at(j,.58),at(j+1,.58),.036);
    bulbs.push(at(j,1.16));
  }
  garland(top,bulbs,0xfff7c6,2.48,1.18);
  deck.finish().children.at(-1).userData.pavement=true;
  rail.finish();

  // Matching up and down arrows on the two lift landings.
  const bottom=building(park,'Tree lift',lowerX,lowerZ,0);
  address(bottom,53,'Treetop Circus',true,4.2,3.2,{side:-2,front:-1.42,reach:1.7});
  for(const [g,h,d,sign] of [[bottom,0,0,1],[top,.088,treeHouse.landing,-1]]){
    const pad=new Figure(g);
    for(const [j,c] of [gold,navy,red].entries())
      pad.rod(c,[0,h-.08,d],[0,h+.015+j*.008,d],1.64-.175*j,1.64-.175*j,32);
    for(const s of sides)for(const k of [-.4,.29]){
      const p=(x,z)=>[s*x,h+.04,d+sign*(k+z)];
      quad(pad,white,p(0,-.4),p(.78,.07),p(.78,.39),p(0,-.08));
    }
    pad.finish().children.at(-1).userData.pavement=true;
  }
  const archway=new Figure(bottom),lights=[];
  for(const s of sides){
    for(let j=0;j<8;j++)archway.rod(j%2?white:red,[2*s,.42*j,-1.42],[2*s,.42*(j+1),-1.42],.127);
    archway.rod(gold,[2*s,0,-1.42],[2*s,.3,-1.42],.217);
  }
  arch(archway,red,0,3.36,-1.42,1.82,2.14);
  for(let j=0;j<=12;j++)lights.push([1.97*cos(PI*j/12),3.36+1.97*sin(PI*j/12),-1.33]);
  garland(bottom,lights,0xfff7cb,1.33);
  archway.rod(gold,[0,3.97,-1.56],[0,3.97,-1.28],1.038,1.038,32);
  archway.rod(navy,[0,3.97,-1.29],[0,3.97,-1.24],.92,.92,32);
  for(const s of sides)for(const j of [3.71,4.2]){
    const p=(x,y)=>[s*x,j+y,-1.22];
    quad(archway,white,p(0,.401),p(.53,-.037),p(.53,-.34),p(0,.103));
  }
  archway.finish();
}

export function buildFairground(park,animations){
  treetopCircus(park,animations);
  slidePark(building(park,'Slide Park',slideX,37,-PI/2),animations);
  const yaw=.66*PI;
  const layout=[
    [-94,75,yaw,7.92,6.8,0,0,'circus'],
    [236,-4,-1.65,5.8,6.51,3,1,'rabbit'],
    [100,-151,-.26,6.1,7.45,5,2,'fish'],
    [43,-152,.31,4.81,6.3,4,3,'juggler'],
    [223,65,-1.83,4.75,6.2,1,4,'moon'],
    [-70,119,1.81,5.6,6.9,2,0,'seal'],
    [-85,-37,1.32,4.86,6.6,5,3,'brass'],
    [179,86,-1.76,4.06,6,4,1,'hat'],
    [52,168,-2.92,3.94,6.3,3,2,'shoal'],
    [146,86,-.56,3.88,5.74,2,4,'stars']
  ];
  for(const s of [-1,1]){
    const x=s<0?-14.11:14.29,z=s<0?6.15:5.88;
    layout.push([-91+x*cos(yaw)+z*sin(yaw)+(s<0?-3:3),76+z*cos(yaw)-x*sin(yaw)-(s<0?6:3)*s,yaw+s*.89,
      s<0?3.54:3.91,s<0?7.68:6.31,s<0?1:2,s<0?1:4,s<0?'blue':'gold']);
  }
  const shows=new Map();
  const numbers={circus:41,rabbit:42,fish:43,juggler:44,moon:45,seal:46,brass:47,hat:48,shoal:49,stars:50,blue:51,gold:52};
  for(const [x,z,a,...params] of layout){
    const g=building(park,'Big Top',x,z,a);
    const number=numbers[params.at(-1)];
    params[0]=[8.22,6.49,6.85,6.14,5.67,6.58,6.13,5.46,5.56,5.48,5.49,5.48][number-41];
    params[1]=Math.max(params[1],6.24);
    tent(g,...params,animations,shows,number);
    const {front,width,radius,stop}=g.userData.tent;
    const label=g.userData.tent.home.name;
    address(g,numbers[stop],label,true,2*radius,2*radius,{front,side:.084-width,reach:1.5,round:true});
  }
}
