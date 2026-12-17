import {audio,unlock} from './park-sound.js?v=48';
import {streetLevel,lobbyHeight,lobbyLeaf,lobbyLintel,officeRise} from './lobbies.js?v=68';
import { address } from './directory.js?v=54';
import {frontage,fronts,plaster,terrace} from './high-street.js?v=57';
import {serviceWalls} from './service-walls.js?v=57';
import * as T from '../vendor/three.module.min.js';
import { mobile } from './mobile.js?v=43.6';
import { mouseMill } from './clockwork.js?v=54';
import { Figure } from './menagerie.js?v=54';
import { garland } from './nightlights.js?v=54';
import { lawn } from './land.js?v=43.6';
import { poolBalls,poolColors } from './playroom.js?v=54';

const cream=0xfff6db, ink=0x294457, brass=0xf3ad40, leaf=0x308261;
// The older, taller shops share the plaster colours of the low terraces.
const styles=[
  ['BAKERY',plaster.zinc,0x3269aa,0x254875],
  ['TOYS',plaster.steel,0x2160aa,0x123f73],
  ['FLOWERS',plaster.pearl,0x34755a,0x285447],
  ['GELATO',plaster.steel,0xec7a91,0x9d374b],
  ['POST',plaster.zinc,0xda3c48,0x982735],
  ['BOOKS',plaster.pearl,0x306ba5,0x144a78],
  ['CAFE',plaster.slate,0x327eb4,0x214a79],
  ['MARKET',plaster.steel,0x387653,0x205034]
];
const atlas=new Map();
const hex=c=>'#'+c.toString(16).padStart(6,'0');
const plane=new T.PlaneGeometry(),sides=[-1,1];
const glass=new T.MeshLambertMaterial({color:0x9cdef2,transparent:true,opacity:.17,depthWrite:false,side:T.DoubleSide});
// Both panes are flat and coplanar, so the second face pass adds no pixels.
glass.forceSinglePass=true;
function group(parent,name,x,z,a=0){
  const g=new T.Group();
  g.name=name;g.position.set(x,lawn,z);g.rotation.y=a;parent.add(g);return g;
}
function panel(g,x,y,z,w,h,angle,material){
  const mesh=new T.Mesh(plane,material);
  mesh.position.set(x,y,z);mesh.rotation.y=angle;mesh.scale.set(w,h,1);g.add(mesh);
}
function painted(key,w,h,draw,windows=false){
  if(atlas.has(key))return atlas.get(key);
  const scale=mobile ? (windows ? .35 : .5) : 1;
  const canvas=document.createElement('canvas');
  canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
  const ctx=canvas.getContext('2d');
  ctx.scale(canvas.width/w,canvas.height/h);
  draw(ctx);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=mobile?1:4;
  const m=windows?new T.MeshLambertMaterial({map}):new T.MeshBasicMaterial({map});
  m.userData.windows=windows;atlas.set(key,m);return m;
}
export function facade(base,color,floors,n,variant){
  return painted([base,color,floors,n,variant].join('-'),n*80,floors*90,c=>{
    const w=80*n;
    c.fillStyle=hex(base);c.fillRect(0,0,w,floors*90);
    // Fine tile joints, kept off the glass so its occupancy mask is intact.
    c.fillStyle='#30496952';
    for(let x=0;x<w;x+=20)c.fillRect(x,0,1.32,floors*90);
    for(let y=0;y<floors*90;y+=22.5)c.fillRect(0,y,w,1.32);
    for(let k=0;k<floors;k++){
      const y=k*90;
      c.fillStyle=hex(color);c.fillRect(0,y,w,4);
      c.fillStyle='#ffffff66';c.fillRect(0,y+4,w,4);
      const inset=[4,12,1][variant],top=y+[19,20,14][variant],h=[46,54,61][variant];
      for(let j=0;j<n;j++){
        const x=j*80+inset,b=80-2*inset;
        c.fillStyle='#565d5b';c.fillRect(x,top-4,b,h+8);
        // Store occupancy in texture alpha. The facade itself is opaque.
        const room=Math.sin(7.131*k+3.115*Math.floor(j/2)+j*.327+variant*37)*416.2;
        const occupancy=room-Math.floor(room);
        c.clearRect(x,top,b,h);
        c.fillStyle=['#527397','#608ab0','#3d6487','#6796b6'][(k*13+j*7+j*k)%4];
        c.globalAlpha=occupancy<.52?1:.22;
        c.fillRect(x,top,b,h);
        c.globalAlpha=1;
        c.fillStyle='#d7e4dd56';c.fillRect(x,top,b,(k+2*j)%7===1?h*.54:h*.19);
        c.fillStyle=hex(color);c.fillRect(x+b/2-1,top,2,h);
        if(variant===2)c.fillRect(x,top+h*.32,b,3);
      }
    }
  },true);
}
function storeys(g,m,y,w,d,count,base,edge,style,hollow=false){
  const h=count*officeRise;
  const nx=Math.max(2,Math.round(w*g.scale.x/3.05)),nz=Math.max(2,Math.round(d*g.scale.z/3.05));
  // The window panels are the exterior. Recess the opaque core so
  // distant cameras never resolve both surfaces to the same depth.
  if(!hollow)m.box(base,0,y+h/2,0,w-.4,h,d-.4);
  for(const s of sides){
    panel(g,0,y+h/2,s*(d/2+.022),w-.26,h,s===1?0:Math.PI,facade(base,edge,count,nx,style));
    panel(g,s*(w/2+.022),y+h/2,0,d-.24,h,s*Math.PI/2,facade(base,edge,count,nz,style));
    for(const k of sides)m.box(edge,s*(w/2-.04),y+h/2,k*d/2,.31,h+.28,.32);
  }
  if(!hollow)m.box(base,0,y+h,0,w+.24,.22,d+.38);
  return y+h;
}
function stock(f,style,x,y,z,j){
  const hues=[0xe26540,0xfada5e,0x25a493,0x356694,0xf2968d,0xf8e5b3];
  const c=hues[j%6];
  if(style===0){ // Baguettes and scored round loaves
    f.block(j%2?0xd98c37:0xf3b84e,x,y+.132,z,.62,.28,.45,.55);
    for(let i=-1;i<=1;i++)f.rod(cream,[x+.13*i,y+.26,z-.09],[x+.13*i+.062,y+.221,z+.18],.024);
  }else if(style===2){
    f.rod(0xc35c36,[x,y,z],[x,y+.24,z],.115,.177);
    for(const s of [-1,1]){
      f.rod(leaf,[x,y+.18,z],[x+s*.14,y+.48,z],.023);
      f.rod(c,[x+s*.14,y+.465,z],[x+s*.14,y+.55,z],.114,.08);
    }
  }else if(style===5){
    for(let k=0;k<4;k++){
      const u=x+(k-1.5)*.15;
      f.box(hues[(j+k)%6],u,y+.228,z,.14,.456+.06*Math.sin(k*j),.32);
      f.box(cream,u,y+.14,z+.164,.097,.042,.013);
    }
  }else if(style===3||style===7){
    f.block(style===3?cream:0x9e5327,x,y+.08,z,.62,.14,.39);
    for(const s of [-1,1])f.rod(c,[x+.14*s,y+.125,z],[x+.14*s,y+.32,z],.138,.11);
  }else if(style===4){
    f.box(0xc68b4f,x,y+.196,z,.56,.39,.39);
    f.box(cream,x,y+.197,z,.068,.4,.403);
    f.box(cream,x+.132,y+.22,z+.2,.1,.08,.014);
  }else if(style===1){
    // Wooden engines on the shelves and counters.
    f.box(c,x,y+.168,z,.55,.17,.27);
    f.box(hues[(j+3)%6],x-.13,y+.326,z,.238,.167,.25);
    f.box(cream,x-.13,y+.432,z,.29,.06,.31);
    f.rod(ink,[x+.146,y+.25,z],[x+.146,y+.387,z],.043,.063);
    for(const d of [-.16,.16])f.rod(ink,[x+d,y+.086,z-.16],[x+d,y+.086,z+.16],.085,.085,9);
  }else{
    f.rod(c,[x,y,z],[x,y+.26,z],.134,.169);
    f.rod(ink,[x,y+.26,z],[x,y+.271,z],.129);
    f.block(c,x+.164,y+.164,z,.142,.135,.06);
  }
}
// Reuse the same stock for each branch of a shop. Keep counter goods and
// rear shelves separate so their collision bounds don't span the aisle.
const displays=new Map();
function fitShop(g,style,roof,shade){
  if(!displays.has(style)){
    const rear=new Figure(g),front=new Figure(g);
    for(let i=-2;i<=2;i++)rear.box(shade,i*1.72,1.55,-2.93,.101,3,.73);
    for(let j=0;j<5;j++){
      const y=.23+.63*j;
      rear.box(roof,0,y,-2.92,7,.119,.8);
      rear.box(cream,0,y,-2.504,6.97,.067,.05);
      if(j<4)for(let i=0;i<8;i++)stock(rear,style,(i-3.5)*.86,y+.067,-2.84,i+j*3);
    }
    for(const s of sides){
      for(let k=0;k<3;k++)stock(front,style,s*(2.12+.656*k),1.22,2.78,k);
      if(style===6||style===3)stock(front,style,s*2.55,.98,0,3);
      else for(let i=0;i<4;i++)stock(front,style,s*2.71,1.1,.86-i*.49,i+4);
    }
    displays.set(style,[rear,front].map(figure=>{
      const display=figure.finish().children.at(-1);
      display.userData.interior=true;
      return display.clone();
    }));
  }else{
    for(const display of displays.get(style))g.add(display.clone());
  }
}
function shop(park,x,z,angle,style,levels){
  const g=group(park,'Shop',x,z,angle),m=new Figure(g);
  const [name,base,roof,shade]=styles[style];
  g.userData.shop=name;
  const paving=new Figure(g);
  paving.box(0xdbd7c2,0,.015,.91,7.93,.032,9.17);
  // Flat tile faces share a single front edge at the doorway.
  paving.tri(cream,[-4,.031,3.5],[4,.031,3.5],[4,.0685,3.5]);
  paving.tri(cream,[-4,.031,3.5],[4,.0685,3.5],[-4,.0685,3.5]);
  for(let i=0;i<8;i++)for(let j=0;j<7;j++){
    const tint=(i+j)%2?cream:0xe9c78c;
    const x=i-4,z=j-3.5,y=.0685;
    paving.tri(tint,[x,y,z],[x,y,z+1],[x+1,y,z+1]);
    paving.tri(tint,[x,y,z],[x+1,y,z+1],[x+1,y,z]);
  }
  paving.finish();g.children.at(-1).userData.pavement=true;
  // Separate wall leaves and transom leave a genuine walk-through doorway.
  // The cornice and the sign ends used to share the side wall's
  // outer plane at x = ±4. Terminate each piece at its own seam.
  const jamb=lobbyLeaf+.07,bay=3.88-jamb,mid=jamb+bay*.5;
  const head=5.18;
  m.box(cream,0,lobbyHeight-.104,0,7.92,.24,7);
  // Use the same openings for the enamel frames and the distant glass.
  g.userData.frontPanes=sides.map(s=>[s*mid,bay-.1,.71,head]);
  g.userData.frontPanes.push([0,2*lobbyLeaf,.052,lobbyLintel]);
  m.box(shade,0,(head+lobbyLintel)/2,3.48,2*jamb,head-lobbyLintel+.02,.237);
  m.box(cream,0,lobbyLintel+.035,3.583,2*jamb,.084,.143);
  for(const s of sides){
    m.box(roof,s*mid,.377,3.45,bay+.04,.75,.22);
    m.box(shade,s*mid,.394,3.575,bay-.24,.41,.048);
    m.box(roof,s*mid,.394,3.601,bay-.33,.32,.03);
    for(const u of [jamb,mid,3.88])m.box(shade,s*u,head/2,3.52,.135,head,.178);
    for(const u of [jamb,3.88])m.box(brass,s*u,2.565,3.624,.042,4.82,.041);
    m.box(cream,s*mid,lobbyLintel+.032,3.47,bay,.096,.23);
    m.box(roof,s*mid,.59,2.7,bay-.08,1.17,.97);
    m.box(cream,s*mid,1.18,2.7,bay-.04,.08,1.05);
  }
  fitShop(g,style,roof,shade);
  for(const s of sides){
    const counter=style===6||style===3;
    if(counter){
      m.rod(ink,[s*2.58,.07,0],[s*2.58,.86,0],.12);
      m.rod(roof,[s*2.58,.86,0],[s*2.58,.98,0],.88,.88,12);
      for(const k of sides)m.rod(shade,[s*2.51,.08,k*1.22],[s*2.51,.59,k*1.22],.29,.34,9);
    }else{
      m.block(shade,s*2.77,.51,.12,1.49,1.02,2.02);
      m.box(cream,s*2.77,1.04,.12,1.54,.12,2.10);
    }
    m.rod(shade,[s*1.83,lobbyHeight-.19,.38],[s*1.83,4.49,.38],.033);
    m.rod(roof,[s*1.83,4.18,.38],[s*1.83,4.53,.38],.54,.095,12);
    m.rod(0xffec95,[s*1.83,4.12,.38],[s*1.83,4.19,.38],.38,.41,12);
    panel(g,3.74*s,2.67,0,2.65,1.27,-s*Math.PI/2,painted('poster'+name,512,246,c=>{
      c.fillStyle=hex(shade);c.fillRect(0,0,512,246);
      c.strokeStyle='#faeb9a';c.lineWidth=7;c.strokeRect(13,13,486,220);
      c.fillStyle='#ffefc9';c.textAlign='center';c.font='bold 59px Helvetica,Arial';c.fillText(name,256,129);
      for(let i=-2;i<=2;i++)c.fillRect(249+i*36,171,14,14);
    }));
  }
  m.box(roof,0,5.979,3.49,7.87,1.645,.28);
  for(const y of [5.28,6.61])m.box(brass,0,y,3.64,7.85,.053,.063);
  panel(g,0,5.928,3.66,7.46,1.076,0,painted(name,1024,128,c=>{
    c.fillStyle=hex(shade);c.fillRect(0,0,1024,128);c.fillStyle=hex(cream);
    c.textAlign='center';
    c.font='bold 88px Helvetica,Arial';c.fillText(name,512,97);
    for(const i of [24,785]){c.fillRect(i,58,211,5);c.fillRect(i,71,211,5);}
  }));
  // The shop material is double-sided. One fold, no caps or inner shell.
  const fold=x=>[[x,5.19,3.60],[x,4.597,4.71],[x,4.25,4.71]];
  let left=fold(-3.85);
  for(let j=1;j<=17;j++){
    const right=fold(-3.85+j*7.7/17),color=j%2?roof:cream;
    for(let k=0;k<2;k++){
      m.tri(color,left[k],right[k],right[k+1]);
      m.tri(color,left[k],right[k+1],left[k+1]);
    }
    left=right;
  }
  const h=storeys(g,m,lobbyHeight,7.75,6.87,levels,base,0x96abc0,style%3);
  roofPlant(m,h,7.82,7,style);
  m.finish();
  return g;
}
function roofPlant(m,h,w,d,k){
  // Recessed flat roof, parapets, lift overrun and condenser grilles.
  // Keep the deck between the copings. A full-width deck shares their outer planes.
  m.box(0x959c96,0,h+.175,0,w-.4,.13,d-.4);
  for(const s of sides){
    m.box(0xdddcd2,0,h+.37,s*(d-.2)/2,w,.52,.2);
    m.box(0xdddcd2,s*(w-.2)/2,h+.37,0,.2,.52,d-.4);
  }
  const a=k%2?1:-1;
  m.box(0xb6b6ac,a*w*.21,h+.87,-d*.21,w*.32,1.34,d*.34);
  m.box(0xe1e1d9,a*w*.21,h+1.6,-d*.21,w*.33,.16,d*.36);
  for(let i=0;i<(k%3)+1;i++){
    const z=(i-1)*1.52;
    m.box(0xd5d7ce,-a*w*.23,h+.52,z,1.53,.68,1.31);
    for(let j=-1;j<=1;j++)m.box(0x697775,-a*w*.23,h+.87,z+.27*j,1.14,.046,.146);
  }
}
// The yoke turns in the direction of impact. Only contact with the moving
// casting or clapper rings it, never a camera collision or a nearby flyby.
function hangBell(tower,top){
  const pivot=new T.Group(),tongue=new T.Group();
  pivot.name='Skybridge bell';
  pivot.position.y=top+9.48;
  tower.add(pivot);pivot.add(tongue);
  const bell=new Figure(pivot),hammer=new Figure(tongue);
  const gold=0xffd34a,shade=0xb77727,ivory=0xffefaf;
  bell.rod(ink,[0,.06,0],[0,-.65,0],.33,.33,14);
  bell.rod(shade,[0,-.43,0],[0,-.76,0],.7,.83,20);
  const rim=(y,r)=>Array.from({length:28},(_,i)=>[r*Math.cos(i*Math.PI/14),-y,r*Math.sin(i*Math.PI/14)]);
  let last=rim(.63,.47);
  for(const [y,r,c] of [[.8,1,gold],[1.04,1.27,gold],[1.49,1.46,gold],[1.59,1.48,ivory],
    [1.76,1.5,shade],[1.85,1.51,ivory],[2.82,1.57,gold],[3.28,1.68,gold],[3.45,1.78,ivory],
    [3.56,1.86,shade],[3.78,2.12,gold],[3.94,2.16,ivory],[4.08,2.11,gold],[4.08,1.85,shade],
    [3.56,1.57,shade],[2.71,1.33,shade],[1.47,1.21,shade],[.78,.29,shade]]){
    const next=rim(y,r);
    bell.join(c,last,next);last=next;
  }
  hammer.rod(ink,[0,-.61,0],[0,-4.29,0],.115,.15,10);
  hammer.rod(shade,[0,-3.96,0],[0,-4.43,0],.21,.491,14);
  hammer.rod(gold,[0,-4.43,0],[0,-4.87,0],.491,.177,14);
  bell.finish();hammer.finish();
  let age=10;
  const axis=new T.Vector3();
  function strike(direction){
    if(age<1.25)return;
    age=0;
    axis.set(-direction.z,0,direction.x);
    if(axis.lengthSq()<1e-8)axis.x=1;
    axis.normalize();
    if(audio?.state!=='running')return;
    const now=audio.currentTime;
    for(const [hz,level,duration] of [[196,.043,3.5],[392,.085,2.9],[469,.035,2.1],[787,.027,1.8],[1054,.02,.94],[1592,.01,.44]]){
      const tone=audio.createOscillator(),amp=audio.createGain();
      tone.frequency.value=hz;
      amp.gain.setValueAtTime(0,now);
      amp.gain.linearRampToValueAtTime(level,now+.009);
      amp.gain.exponentialRampToValueAtTime(.0001,now+duration);
      tone.connect(amp).connect(audio.destination);
      tone.start(now);tone.stop(now+duration);
    }
  }
  pivot.traverse(o=>{if(o.isMesh)o.userData.strike=strike;});
  // A felt hammer followed by two decaying metal partials. Each new
  // switch advances the chord regardless of which path was taken.
  function signal(mask){
    if(audio?.state!=='running')return;
    const n=[1,2,4,8].filter(bit=>bit&mask).length;
    const hz=[0,392,493.88,587.33,783.99][n],now=audio.currentTime;
    for(const [pitch,delay,volume,life] of [[104,0,.08,.11],[hz,.04,.058,.81],[hz*2.01,.04,.018,.34]]){
      const note=audio.createOscillator(),gain=audio.createGain(),start=now+delay;
      note.frequency.value=pitch;
      gain.gain.setValueAtTime(0,start);
      gain.gain.linearRampToValueAtTime(volume,start+.006);
      gain.gain.exponentialRampToValueAtTime(.0001,start+life);
      note.connect(gain).connect(audio.destination);
      note.start(start);note.stop(start+life);
    }
  }
  return {pivot,unlock,signal,update(dt){
    if(age>=8)return;
    age+=dt;
    const fade=age>=8?0:Math.exp(-age*.78);
    pivot.quaternion.setFromAxisAngle(axis,.38*Math.sin(age*4.82)*fade);
    tongue.quaternion.setFromAxisAngle(axis,-.33*Math.sin(age*7.68)*fade);
    pivot.updateWorldMatrix(true,true);
  }};
}

// A centre jet lifts the balls. The curved wall deflects them back down
// the outside. Only the glass, not each individual ball, is a park obstacle.
function lotteryGlobe(g,y,r){
  const shell=new T.Mesh(new T.SphereGeometry(r,32,10,0,2*Math.PI,.2*Math.PI,.6*Math.PI),glass);
  shell.position.y=y;shell.userData.solidGlass=true;g.add(shell);
  const hoop=new T.Mesh(new T.TorusGeometry(r+.044,.065,5,32),new T.MeshLambertMaterial({color:cream}));
  hoop.rotation.x=Math.PI/2;hoop.position.y=y;g.add(hoop);
  const mesh=poolBalls(mobile?46:59),color=new T.Color(),matrix=new T.Matrix4();
  mesh.position.y=y;mesh.name='Glass lottery drum';g.add(mesh);
  mesh.boundingSphere=new T.Sphere(new T.Vector3(),r);
  const balls=Array.from({length:mesh.count},(_,i)=>{
    mesh.setColorAt(i,color.setHex(poolColors[i%poolColors.length]));
    const a=i*2.4,d=1+2*(i%5)/5;
    return {p:new T.Vector3(d*Math.cos(a),4.5*i/mesh.count-2.25,d*Math.sin(a)),
      v:new T.Vector3(-Math.sin(a),5*Math.sin(7*a),Math.cos(a)),size:.422+.059*Math.cos(i*1.8)};
  });
  const n=new T.Vector3();
  function step(dt){
    for(let i=0;i<balls.length;i++){
      const {p,v,size}=balls[i];
      const jet=Math.max(0,1-(p.x*p.x+p.z*p.z)*.28);
      v.x+=dt*(-p.z*1.55-p.x*1.23-v.x*.72);
      v.z+=dt*(p.x*1.55-p.z*1.23-v.z*.72);
      v.y+=dt*(jet*40-15-v.y*.33);
      p.addScaledVector(v,dt);
      for(let j=0;j<i;j++){
        const b=balls[j],s=size+b.size;
        if(Math.abs(b.p.y-p.y)>s)continue;
        const d=p.distanceToSquared(b.p);
        if(d>=s*s||!d)continue;
        n.subVectors(p,b.p).normalize();
        const overlap=(s-Math.sqrt(d))*.5,impulse=Math.max(0,b.v.dot(n)-v.dot(n))*.86;
        p.addScaledVector(n,overlap);b.p.addScaledVector(n,-overlap);
        v.addScaledVector(n,impulse);b.v.addScaledVector(n,-impulse);
      }
    }
    for(const {p,v,size} of balls){
      const bound=r-size-.08;
      if(p.lengthSq()>bound*bound){
        n.copy(p).normalize();p.copy(n).multiplyScalar(bound);
        v.addScaledVector(n,-1.83*Math.max(0,v.dot(n)));
      }
      const limit=r*.809-size-.018;
      if(p.y < -limit){
        p.y=-limit;v.y=8+size*7;
        v.x-=p.x*1.8;v.z-=p.z*1.8;
      }else if(p.y>limit){p.y=limit;v.y=-Math.abs(v.y)*.8;}
    }
  }
  function update(time,dt){
    for(let left=Math.min(dt,.065);left>0;left-=1/60)step(Math.min(left,1/60));
    balls.forEach(({p,size},i)=>mesh.setMatrixAt(i,matrix.makeScale(size,size,size).setPosition(p)));
    mesh.instanceMatrix.needsUpdate=true;
  }
  update(0,.05);
  return {mesh,update};
}

// Shared podiums keep shopfronts at street scale. Above them the skyline
// alternates between glass ribbons, setbacks and observation galleries.
// Keep the silhouettes staggered. A higher floor means fewer, wider bays,
// including the compressed rear elevations along the cinema lane.
const firstFloor=lobbyHeight+.41;
function skyline(g,m,k,base,edge,w,d){
  const sill=0xe1dfcb,metal=0x687a7b,glass=0x456268,champagne=0xd3ad68;
  const drum=(c,y,r,h,r2=r)=>m.rod(c,[0,y,0],[0,y+h,0],r,r2,32);
  function windows(y,r,h,rows,columns=20,style=0,r2=r){
    const geom=new T.CylinderGeometry(r2,r,h,32,1,true);
    const wall=new T.Mesh(geom,facade(metal,edge,rows,columns,style));
    wall.position.y=y+h/2;g.add(wall);
  }
  function gallery(y,r){
    drum(metal,y,r*.39,1.59,r*.79);
    drum(sill,y+1.56,r*.79,.91,r);
    drum(champagne,y+2.45,r,.28);
    drum(sill,y+5.14,r, .53,r*.96);
    drum(edge,y+5.64,r*.96,.98,r*.49);
    drum(glass,y+6.61,r*.51,.51,r*.32);
    const bulbs=Array.from({length:32},(_,i)=>[Math.sin(i*Math.PI/16)*r,y+2.59,Math.cos(i*Math.PI/16)*r]);
    garland(g,bulbs,0xffd384,1.53);
  }
  function aerial(y,h){
    drum(metal,y,.28,h,.125);
    drum(champagne,y+h-.25,.24,.44);
    garland(g,[[0,y+h,0]],0xff7344,2.03);
  }
  if(k===9){
    const top=storeys(g,m,firstFloor,w,d,1,base,edge,0),h=top+13;
    drum(base,top,3.68,2,1.57);
    drum(base,top+2,1.57,h-top-2,1.18);
    for(let j=0;j<6;j++){
      const a=j*Math.PI/3;
      m.rod(metal,[1.52*Math.sin(a),top+2,1.52*Math.cos(a)],[1.17*Math.sin(a),h,1.17*Math.cos(a)],.106);
    }
    gallery(h,6.42);
    drum(sill,h+7,1.7,1,.75);
    aerial(h+7.9,4.83);
    return mouseMill(g,h+2.76,5.98);
  }else if(k===3){
    // Triangular legs support a pair of pearl-like viewing rooms.
    for(let j=0;j<3;j++){
      const x=Math.sin(j*2*Math.PI/3),z=Math.cos(j*2*Math.PI/3);
      m.rod(base,[4.34*x,firstFloor-.1,4.34*z],[x,15,z],.85,.73,12);
      m.rod(sill,[1.61*x,15,1.61*z],[1.61*x,39.4,1.61*z],.49,.46,12);
    }
    for(let y=21;y<40;y+=3.46)drum(metal,y,1.73,.48);
    drum(glass,16,.64,23);
    for(const [y,r] of [[15.2,6.33],[43.07,4.46]]){
      for(let i=-5;i<5;i++){
        const a=i*Math.PI/10,b=a+Math.PI/10;
        const lo=y+r*Math.sin(a),hi=y+r*Math.sin(b);
        const u=Math.max(.1,r*Math.cos(a)),v=Math.max(.1,r*Math.cos(b));
        if(y>40){
          if(i<-3||i>=3)drum(i===-4||i===3?champagne:edge,lo,u,hi-lo,v);
        }else if(i===0||i===-1)windows(lo,u,hi-lo,1,12,2,v);
        else drum(i===1||i===-2?champagne:i>=2?edge:base,lo,u,hi-lo,v);
      }
      if(y<40)drum(sill,y-.12,r+.14,.25);
      garland(g,Array.from({length:24},(_,i)=>[r*Math.sin(i*Math.PI/12),y,r*Math.cos(i*Math.PI/12)]),0x92f2ed,1.71);
    }
    drum(edge,47,1.48,5,.64);
    drum(metal,51.91,1.52,1.36,1.08);
    aerial(53.2,5.6);
    return {globe:lotteryGlobe(g,43.07,4.46)};
  }else if(k===6){
    const top=storeys(g,m,firstFloor,w,d,12,base,edge,2);
    // Frame a genuine opening with two outward leaning piers and a skybridge.
    for(const s of sides){
      m.form(metal,s*3.43,top,0,[[0,3.84,d],[9.62,1.55,d*.64,0,s*1.53]],.16);
      for(let i=0;i<2;i++){
        const t=i?1:-1;
        m.rod(sill,[s*5.26,top,t*d*.48],[s*5.68,top+9.6,t*d*.308],.18,.16);
      }
      for(let i=0;i<4;i++)m.box(sill,s*(4.45+i*.18),top+.53+i*2.32,0,1.68,.15,d*(.98-i*.083));
    }
    m.box(metal,0,top+10.62,0,w+.18,2.31,d*.66);
    m.box(sill,0,top+11.86,0,w+.32,.27,d*.71);
    for(const s of sides)panel(g,0,top+10.66,s*(d*.33+.083),w-.3,1.77,s>0?0:Math.PI,facade(metal,edge,1,4,2));
    garland(g,[[-5.3,top+12.1,0],[5.3,top+12.1,0]],0xff9c58,2);
    return hangBell(g,top);
  }else if(k===7){
    // One pale flue, with two opposing runs of narrow inset windows.
    const foot=firstFloor,top=69.36,baseR=5.27,capR=3.43;
    const radius=y=>baseR-(baseR-capR)*(y-foot)/(top-foot);
    drum(0xd5dbdb,foot,baseR,top-foot,capR);
    drum(0xe9eae3,foot,baseR+.13,.65);
    drum(0xe9eae3,top-.52,capR+.26,.61);
    drum(0x586674,top+.09,capR-.28,.04);
    for(const s of sides)for(let j=0;j<6;j++){
      const y=12+j*10.4;
      const pane=(w,h,lift,c)=>{
        const p=(u,v)=>[u*w,y+v*h,s*(radius(y+v*h)+lift)];
        m.tri(c,p(-1,-1),p(1,-1),p(1,1));
        m.tri(c,p(-1,-1),p(1,1),p(-1,1));
      };
      pane(1.04,1.77,.03,0xf5f3e9);
      pane(.88,1.61,.061,0x415772);
      pane(.78,1.48,.085,0x6990a5);
    }
  }else{
    let y=storeys(g,m,firstFloor,w,d,k===2?6:4,base,edge,k===2?1:0);
    for(let i=1;i<=2;i++){
      const a=w-i*2,b=d-i*1.75;
      m.box(sill,0,y,0,a+1.32,.44,b+1.33);
      y=storeys(g,m,y+.15,a,b,i===1?2:1,base,edge,2);
    }
    m.form(metal,0,y,0,[[0,w-4,d-3.5],[1.81,w-6.67,d-6.34]],.23);
    aerial(y+1.75,k===2?5:2.9);
  }
}
function tower(park,x,z,k,n){
  const g=group(park,'Assembly tower',x,z),m=new Figure(g);
  const colors=[[0xc3cdd4,0x95a8b8],[0xabc2d2,0x688ea9],[0xb5c8d7,0x849db1],[0xc8d1d7,0x97aab9],[0x9db5c5,0x647f97]];
  const [base,edge]=k===7?[0xd5dbdb,0xb5bfc2]:colors[k%colors.length];
  const w=[11.6,10.6,11.94,10.9][k%4],d=k%2?10.93:9.9;
  if(k===1){
    storeys(g,m,lobbyHeight,w,d,1,base,edge,0,true);
    m.finish();
    return {skyDeck:g};
  }
  if(k===4){
    // The through-car rises inside the hollow tower. The enlarged set
    // itself is only built for passengers on the upper floor.
    const roof=storeys(g,m,lobbyHeight,w,d,n,base,edge,k%3,true);
    m.box(base,0,roof,0,w+.24,.22,d+.38);
    roofPlant(m,roof,w+.17,d+.17,k);
    m.finish();
    return {pinballTower:g};
  }
  const id=[58,null,59,60,61,62,63,64,65,66][k];
  if(k===2||k===3)g.scale.z=.68; // Rear service lane behind Palace Cinema
  address(g,id,k===9?'Generator tower':'Assembly tower',true,w-.42,(d-.5)*g.scale.z,{side:-1.84,high:2.64,reach:1.55});
  streetLevel(g,k,base,edge);
  m.box(edge,0,firstFloor-.205,0,w+.46,.42,d+.52);
  if([2,3,5,6,7,9].includes(k)){
    if(k===3){
      // The lottery drum, balls and beacon move as one above the original lobby.
      const lantern=new T.Group();
      lantern.scale.set(1.19,1.23,1.19/g.scale.z);
      lantern.position.y=firstFloor*(1-lantern.scale.y);
      g.add(lantern);
      const upper=new Figure(lantern);
      const fixture=skyline(lantern,upper,k,base,edge,w,d);
      upper.finish();
      m.finish();
      return fixture;
    }
    const fixture=skyline(g,m,k,base,edge,w,d);
    m.finish();
    return fixture;
  }
  const y=storeys(g,m,firstFloor,w,d,n,base,edge,k%3);
  if(k%3===0)for(const s of sides){
    m.box(base,s*w*.315,(y+firstFloor)/2,d*.5,.89,y-firstFloor,.51);
    m.box(edge,s*w*.315,(y+firstFloor)/2,d*.5+.26,.18,y-firstFloor,.04);
  }
  roofPlant(m,y,w+.17,d+.17,k);
  m.finish();
}
// Staggered porcelain dots follow the curved fascia. Paint them onto the
// surface to keep them flush against the rounded shoulders from every angle.
function rotunda(park,x,z,small){
  const g=group(park,'Pavilion',x,z,small?-.33:.19),f=new Figure(g);
  const {sin,cos,PI}=Math,blue=0x144f9f,navy=0x143865,red=0xdd2340,gold=0xffd54a;
  address(g,small?68:67,small?'Blue rotunda':'Red rotunda',false,8.68,8.68,{side:0,round:true});
  const glaze=small?blue:red,accent=small?red:blue;
  const sides=mobile?32:48;
  const ring=(y,r,h,c,r2=r)=>f.rod(c,[0,y,0],[0,y+h,0],r,r2,sides);
  const at=(a,r,y)=>[r*sin(a),y,r*cos(a)];
  const polar=(k,r,y)=>at(k*PI/8,r,y);
  const dots=new T.MeshLambertMaterial({map:painted('porcelain'+glaze,1024,256,c=>{
    c.fillStyle=hex(glaze);c.fillRect(0,0,1024,256);
    c.fillStyle='#fff9ec';
    for(let i=0;i<16;i++)for(let j=0;j<3;j++){
      c.beginPath();c.ellipse(i*64+(j===1?48:16),48+j*80,14,23,0,0,2*PI);c.fill();
    }
  }).map});
  const curve=(y,r,h)=>{
    const path=[],rows=mobile?10:16;
    for(let j=0;j<=rows;j++){
      const a=(j/rows-.5)*PI*.91;
      path.push(new T.Vector2(r+1.36*cos(a),y+h*.5*(1+sin(a))));
    }
    g.add(new T.Mesh(new T.LatheGeometry(path,mobile?48:64),dots));
  };
  const windows=(y,r,h,columns)=>{
    const wall=new T.Mesh(new T.CylinderGeometry(r,r,h,sides,1,true),facade(cream,navy,1,columns,2));
    wall.position.y=y+h/2;g.add(wall);
  };
  ring(-.11,4.91,.41,navy);
  ring(.3,4.79,.27,gold,4.43);
  ring(.57,4.28,3.34,cream);
  // Deep, arched cobalt bays with fanlights and gold mullions.
  for(let j=0;j<12;j++){
    const a=j*PI/6;
    for(const [h,r,w,c] of [[2.43,4.28,.814,glaze],[2.41,4.34,.69,navy]]){
      f.rod(c,at(a,r-.18,h),at(a,r+.048,h),w,w,mobile?16:20);
      const p=(s,y)=>at(a+s*Math.atan(w/r),Math.hypot(r+.035,w),y);
      f.tri(c,p(-1,.58),p(1,.58),p(-1,h));
      f.tri(c,p(1,.58),p(-1,h),p(1,h));
    }
    f.rod(gold,at(a,4.435,.58),at(a,4.435,3.05),.034);
    f.rod(cream,at(a-.156,4.46,2.36),at(a+.156,4.46,2.36),.044);
  }
  ring(3.42,4.52,.54,accent,5.44);ring(3.96,5.57,.19,gold);
  curve(4.13,4.845,3.79);
  ring(7.89,5.43,.22,cream,5.16);ring(8.11,5.17,.21,navy);
  windows(8.32,4.62,2.47,16);
  for(let j=0;j<16;j++)f.rod(cream,polar(j,4.65,8.26),polar(j,4.65,10.81),.076);
  ring(10.79,5.11,.17,gold);ring(10.96,5.09,.24,cream,4.9);
  if(small){
    ring(11.2,4.65,1.12,accent,2.63);ring(12.32,2.77,.24,navy);
    windows(12.56,2.48,1.84,12);ring(14.4,3.1,.23,gold);
  }
  const y=small?14.63:11.2,r=small?3.22:4.95,h=small?4.9:3.49;
  const point=(j,t)=>polar(j,r*(small?1-.91*t:cos(t*1.48)),y+h*(small?t:sin(t*1.48)));
  // The pointed roof has straight seams. Only the rounded one needs rings.
  const rows=small?1:mobile?6:10;
  for(let j=0;j<16;j++)for(let i=0;i<rows;i++){
    const a=point(j,i/rows),b=point(j+1,i/rows),u=point(j,(i+1)/rows),v=point(j+1,(i+1)/rows);
    f.tri(j%2?cream:accent,a,b,u);f.tri(j%2?cream:accent,b,v,u);
  }
  ring(y+h-.15,.69,.46,gold,.34);ring(y+h+.31,.067,2.13,navy);
  f.tri(glaze,[0,y+h+2.44,0],[0,y+h+1.17,0],[2.42,y+h+2.07,-.37]);
  ring(y+h+2.42,.17,.25,gold,.08);
  f.finish();
  garland(g,Array.from({length:48},(_,i)=>polar(i/3,5.57,4.03)),0xffe8b3,1.24,1.4);
}

// Pack the shop signs and facades separately. Their two shaders can then
// share one draw each per neighbourhood, keeping lit windows in the alpha
// channel. Reuse UVs for every branch of the same shop.
function packPanels(shops,windows){
  const panels=shops.flatMap(g=>g.children.filter(n=>
    n.geometry===plane&&n.material.userData.windows===windows));
  const tiles=new Map(panels.map(n=>[n.material,n.material.map.image]));
  const sheet=document.createElement('canvas'),pad=3,boxes=[];
  let x=0,y=0,row=0,width=0;
  for(const [material,image] of [...tiles].sort((a,b)=>b[1].height-a[1].height)){
    const w=image.width+2*pad,h=image.height+2*pad;
    if(x+w>1050){y+=row;row=x=0;}
    boxes.push({material,image,x:x+pad,y:y+pad});
    row=Math.max(row,h);
    width=Math.max(width,x+=w);
  }
  sheet.width=width;sheet.height=y+row;
  const ctx=sheet.getContext('2d'),uvs=new Map();
  for(const {material,image,x,y} of boxes){
    const {width:w,height:h}=image;
    // Extend edge pixels into the gutter for filtering at oblique angles.
    for(const [u,sw,dx,dw] of [[0,1,-pad,pad],[0,w,0,w],[w-1,1,w,pad]]){
      for(const [v,sh,dy,dh] of [[0,1,-pad,pad],[0,h,0,h],[h-1,1,h,pad]])
        ctx.drawImage(image,u,v,sw,sh,x+dx,y+dy,dw,dh);
    }
    const panel=plane.clone(),uv=panel.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,(x+w*uv.getX(i))/width,1-(y+h*(1-uv.getY(i)))/sheet.height);
    uvs.set(material,panel);
  }
  const common=panels[0].material.clone(),map=new T.CanvasTexture(sheet);
  map.colorSpace=T.SRGBColorSpace;
  map.userData.mobileAtlas=true;
  common.map=map;
  for(const n of panels){
    n.geometry=uvs.get(n.material);
    n.material=common;
  }
  for(const [key,material] of atlas)if(tiles.has(material))atlas.delete(key);
}

export function town(park){
  rotunda(park,107.2,85.7,false);
  rotunda(park,68.7,-138.7,true);
  // Street frontage uses one scale throughout. Height comes from floors.
  // The first house number on each row stays fixed as blocks are rebuilt.
  const rows=[
    [71.08,98,0,1,3],[55,118,Math.PI,3,4],[102,98,0,1,7],
    [155,98,0,3,12],[21,122,0,2,15],[-61,6,-Math.PI/2,4,17],[-61,56,-Math.PI/2,3,21],
    [194,-67,Math.PI/2,2,24],[194,22,Math.PI/2,4,26],
    [168,-105,Math.PI,1,33],[49,-127,Math.PI,2,34]
  ];
  const doubleFront={front:3.5,centre:-4.51,side:-1.55,reach:2.23,high:2.58};
  frontage(address(group(park,'Shop',59.02,98),1,'Toy Shop',true,15.8,16.56,doubleFront),'toys');
  frontage(address(group(park,'Shop',83.14,98),2,'Bakery',true,15.8,16.56,doubleFront),'bakery');
  // Leave the passage between the two original shops at its actual width.
  // Extended corner stores use the free end of their row, preserving the next door.
  const newFronts=new Map([
    [24,['tea','One Lump',194,-70.97,15.8]],
    // Keep the two streets continuous. Slide the end bays along the same
    // pavement to give the optician and the organ works a double frontage.
    [17,['rain','Rain Check',-61,-6.01,15.8]],
    [18,['optics','Double Take',-61,10.045,15.8]],
    [19,['keys','Turn Twice',-61,22.08,7.86]],
    [25,['eggs','Sunny Side',194,-58.96,7.86]],
    [27,['music','One Note',194,30.06,15.8]],
    [28,['pillows','Forty Winks',194,42.09,7.86]],
    [21,['socks','Odd Socks',-61,52.03,15.8]],
    [20,['photo','Still Life',-61,34.09,15.8]],
    [29,['balloons','Light Air',194,54.12,15.8]],
    [3,['post','Air Mail',71.08,98,7.86]],
    [7,['gelato','Bella Gelato',105.8,98,15.8]],
    [15,['records','Side B',17.03,122,15.8]],
    [16,['books','The Long Page',33.12,122,15.8]],
    [26,['wool','Wool & Weft',194,14.01,15.8]],
    [33,['flowers','Bloom & Co.',168,-105,15.8]]
  ]);
  const shops=[];
  for(const [x,z,a,n,first] of rows){
    for(let i=0;i<n;i++){
      const id=first+i,trade=newFronts.get(id);
      if(trade){
        const [key,name,u,v,w]=trade;
        frontage(address(group(park,'Shop',u,v,a),id,name,true,w,16.56,doubleFront),key);
        continue;
      }
      const style=((id-3)*5+4)%8;
      const u=x+8.04*i*Math.abs(Math.cos(a)),v=z+8.04*i*Math.abs(Math.sin(a)),levels=1+((id-2)%3);
      const key=Object.keys(terrace).find(k=>terrace[k].id===id);
      if(key){
        const g=address(group(park,'Shop',u,v,a),id,terrace[key].title,true,7.98,7,
          {side:-1.69,high:2.64,reach:2.05});
        g.userData.address.compact=true;
        frontage(g,key);
        const m=new Figure(g);
        const h=storeys(g,m,lobbyHeight,7.75,6.87,levels,fronts[key][2],0x96abc0,style%3);
        roofPlant(m,h,7.82,7,style);
        m.finish();
        continue;
      }
      const g=shop(park,u,v,a,style,levels);
      address(g,first+i,g.userData.shop,true,7.98,7,{side:-1.69,high:2.64,reach:2.05,legacy:true});
      g.userData.address.row=i-(n-1)*.5;
      shops.push(g);
    }
  }
  const plots=park.children.filter(g=>g.name==='Shop'&&g.userData.address);
  // Keep shared walls together. The two western terraces leave an opening
  // onto the roundabout and the cinema still faces its partner across the street.
  for(const g of plots){
    const {id}=g.userData.address;
    const [dx,dz]=id<=6?[0,10.7]:id===7?[5,10.7]:id<=14?[10,10.7]:
      id<=16?[-2,12]:id<=20?[-13.3,-6]:id<=23?[-13.3,5]:
      id<=29?[14.4,id<=25?-6:2]:id===33?[11,-11.6]:[-1,-13.8];
    g.position.x+=dx;g.position.z+=dz;
  }
  serviceWalls(plots,g=>{
    if(g.userData.parlour)return fronts[g.userData.parlour];
    const [,base,roof,shade]=styles.find(([name])=>name===g.userData.shop);
    return [shade,roof,base,ink,roof];
  });
  if(mobile&&shops.length){
    packPanels(shops,true);
    packPanels(shops,false);
  }
  const towers=[[57,131,3],[72,131],[109,134.97],[124,134.97],[160,119,5],
    [99,-126],[114,-126],[129,-126],[-56,87.4,2],[184,70.8]];
  let bell,mill,skyDeck,globe,pinballTower;
  towers.forEach(([x,z,n],k)=>{
    const fixture=tower(park,61+(x-61)*1.1,1+(z-1)*1.1,k,n);
    if(fixture?.pivot)bell=fixture;
    if(fixture?.runners)mill=fixture;
    if(fixture?.skyDeck)skyDeck=fixture.skyDeck;
    if(fixture?.pinballTower)pinballTower=fixture.pinballTower;
    if(fixture?.globe)globe=fixture.globe;
  });
  return {bell,mill,skyDeck,globe,pinballTower};
}
