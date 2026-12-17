import * as T from '../vendor/three.module.min.js';
import {Figure,group,oval,hose,arch,drum,PI,tau,sin,cos,sides,ribbon,floorShade,sign} from './scenics.js?v=54';
import {crewMember} from './crew.js?v=54';
import {localMaterial} from './rooms.js?v=38';
import {ink,midnight,teal,green,foam,gold,bronze,red,wine,cream,bulb,ring,flywheel,gallery,cast,sconce,tile,ticket,rails} from './foundry.js?v=54';

import {pedal,pedals,planet,pigments,turning} from './orbital.js';
const colors=[...pigments,0x96b9bc,0xe2b370,0xb64b4b];
export const deck=11.32;
const posts=[[-5.38,2.76,.845,'Navigator'],[5.31,2.697,-.818,'Engineer'],[9.59,-4.41,-1.314,'Technician'],[-9.33,-6.71,1.34,'Scientist']];
// Collision is built with the park. The more expensive foundry machinery
// only joins the scene on the approach to the portico.
export function footprint(room){
  const f=new Figure(room);
  f.box(ink,0,deck/2,-13.88,28,deck,.24);
  for(const s of sides){
    f.box(ink,s*13.88,deck/2,-.96,.24,deck,26);
    f.box(ink,s*8,deck/2,11.89,12,deck,.22);
    f.box(ink,s*11.5,deck-.32,-.96,4.5,.22,26);
    f.box(ink,s*7.13,1.7,0,2.14,3.4,2.45);
    f.box(ink,s*12.87,.74,-.97,1.47,1.48,24.75);
    f.box(ink,s*10.55,.36,11.03,5.23,.72,1.33);
  }
  f.box(ink,0,7.71,11.89,4,7.23,.23);
  for(const z of [-11.61,10.56])f.box(ink,0,deck-.32,z,18.5,.22,z<0?4.72:2.62);
  f.box(ink,0,.63,0,12.36,1.1,1.49);
  for(const x of [-3,3])drum(f,ink,x,.07,-1.36,.57,1.48);

  for(const [x,z] of posts)drum(f,ink,x,.08,z,.254,.87);
  // The lift opens towards +Z. Its rear doubles as a partition.
  f.box(ink,0,5.49,-9.43,4.45,10.98,.18);
  const collider=cast(f,false,true);
  collider.visible=false;
}
function globe(root){
  // A printed school atlas on a turning spindle, including the two polar ice caps.
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;
  const c=canvas.getContext('2d');
  const sea=c.createLinearGradient(0,0,0,512);
  for(const [k,tint] of [[0,'#98ddd2'],[.41,'#368f95'],[.63,'#21737b'],[1,'#0d4255']])sea.addColorStop(k,tint);
  c.fillStyle=sea;c.fillRect(0,0,1024,512);
  for(let k=0;k<2;k++){
    const at=k?512:0;
    c.fillStyle='#e6eed9';c.beginPath();c.moveTo(0,at);
    for(let i=0;i<=128;i++)c.lineTo(i*8,at+(k?-1:1)*(32+9*sin(i*.49)+4*sin(i*1.96)));
    c.lineTo(1024,at);c.fill();
  }
  for(const [x,y,r,b,n] of [[111,132,89,59,8],[203,302,45,103,6],[500,245,68,98,6],[613,154,183,69,11],
      [792,364,49,36,6],[860,225,17,31,6],[386,131,25,38,6],[927,169,23,15,7],[320,107,26,21,9],[697,292,17,28,7]]){
    c.beginPath();
    for(let j=0;j<120;j++){
      const t=j*tau/120,d=1+.14*sin(n*t+x)+.07*cos(t*21)+.16*cos(3*t+y)+.035*sin(t*39);
      c.lineTo(x+r*d*sin(t)-.25*b*cos(t),y+b*d*cos(t));
    }
    c.closePath();c.fillStyle='#d9c092';c.strokeStyle='#76bbc0';c.lineWidth=7;c.stroke();c.fill();
    c.strokeStyle='#ffe6b4';c.lineWidth=2;c.stroke();
  }
  c.fillStyle='#ffebbf5c';
  for(let i=0;i<24;i++)c.fillRect(1024*i/24,0,1.55,512);
  for(let i=0;i<12;i++)c.fillRect(0,512*i/12,1024,i===6?3:1.55);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const atlas=group(root,0,6.84,0);atlas.rotation.z=-.31;
  const earth=new T.Mesh(new T.SphereGeometry(2.143,56,36),localMaterial(new T.MeshPhongMaterial({
    map,shininess:34,specular:0x66594c,emissive:0x0c2025})));
  earth.material.defines={KEEP_GOLD:1};earth.name='Turning atlas';earth.userData.visitPanel=true;atlas.add(earth);
  const bezel=group(atlas),f=new Figure(bezel),l=new Figure(bezel);
  ring(f,gold,0,0,-.097,2.38,.18,.194,80);
  ring(f,wine,0,0,.098,2.416,.109,.014,80);
  for(let i=0;i<72;i++){
    const p=r=>[r*sin(tau*i/72),r*cos(tau*i/72),.123];
    f.rod(cream,p(2.422),p(i%3?2.471:2.526),i%3?.009:.016);
  }
  for(const s of sides){
    drum(f,bronze,0,2*s,0,.132,.57*s,.132);
    oval(f,gold,0,2.361*s,0,.231,.15,.231);
  }
  cast(f);
  const orbit=group(root,0,6.84,0);orbit.rotation.x=1.17;
  const rings=new Figure(orbit);
  ring(rings,red,0,0,-.057,2.776,.134,.114,80);
  ring(rings,gold,0,0,-.031,3.052,.053,.062,80);
  oval(rings,bronze,2.94,0,0,.33);
  oval(l,bulb,2.94,0,0,.34);
  oval(rings,foam,-2.943,0,0,.204);
  cast(rings);cast(l,true);
  return t=>{earth.rotation.y=t*.233;bezel.rotation.y=.73+.38*sin(t*.28);orbit.rotation.z=-t*.478;};
}
function press(root,order,keys){
  // A stepped cam indexes the cups by one pitch, then stops while the die is down.
  const press=group(root),f=new Figure(press),l=new Figure(press);
  press.name='Ring press';
  // A hollow bell fits around the work, with a captive ring on the moving lip.
  turning(f,0,0,0,.81,[[0,1.03,bronze],[.13,1.03,bronze],[.211,1.055,cream],[.351,.989,red],
    [.951,.902,wine],[1.11,.731,red],[1.233,.42,gold],[1.233,0,bronze]],48);
  turning(f,0,0,0,.81,[[.71,.81,ink],[.78,0,bronze]]);
  drum(f,foam,0,1.211,0,.414,1.391);
  const cargo=group(press),rim=new Figure(cargo);
  ribbon(rim,[gold],0,0,0,.497,.19,40);cast(rim);
  for(let i=0;i<32;i++){
    const a=i*PI/16;
    f.rod(red,[.976*sin(a),.363,.976*cos(a)],[.91*sin(a),.923,.91*cos(a)],.036);
    oval(l,bulb,1.041*sin(a),.169,1.041*cos(a),.037,.037,.037,7,4);
  }
  cast(f);cast(l,true);
  const carriers=[];
  for(let i=0;i<10;i++){
    const tray=group(root),cup=new Figure(tray);
    drum(cup,bronze,0,0,0,.36,.072,.46);
    drum(cup,cream,0,.072,0,.46,.048,.46);
    drum(cup,teal,0,.12,0,.46,.113,.429);
    cast(cup);
    const blank=planet(tray,.438,i%3);
    blank.g.position.y=.581;
    carriers.push({tray,...blank,choice:i%3});
  }
  return t=>{
    for(const [i,key] of keys.entries())key.signal(Number(i===order.choice));
    const beat=t/2.28,frac=beat%1;
    const stroke=T.MathUtils.smootherstep(frac,.37,.64)-T.MathUtils.smootherstep(frac,.76,.992);
    press.position.y=2.864-stroke*.974;
    cargo.visible=frac<.66;
    for(const [i,blank] of carriers.entries()){
      const {tray,g,disc}=blank;
      const slot=(Math.floor(beat)+i)%10;
      const x=1.45*(slot-5+T.MathUtils.smootherstep(frac,0,.36));
      tray.position.set(x,1.273,0);
      // Stamp the selected recipe as each carrier reaches the die.
      if(slot===4&&frac>.3){
        blank.choice=order.choice;
        blank.paint(order.choice);
      }
      const release=slot===4?T.MathUtils.smoothstep(frac,.74,1):1;
      g.rotation.z=[-.31,.23,-.45][blank.choice]*release;
      disc.rotation.x=.18*release;
      disc.visible=slot>=5||(slot===4&&frac>=.66);
      g.rotation.y=-sin(t*1.1+i)*.4;
    }
  };
}
function conveyor(g){
  const f=new Figure(g),l=new Figure(g);
  for(const [y,w,h,d,c] of [[.157,13.6,.14,1.85,bronze],[.312,13.6,.17,1.78,wine],
    [.691,13.6,.59,1.61,red],[.973,13.6,.136,1.768,gold],[1.087,13.6,.116,1.86,cream],[1.19,13.6,.085,1.65,teal]])
    f.box(c,0,y,0,w+(c===gold?.022:0),h,d);
  for(let i=-22;i<=22;i++){
    const x=i*.269;
    f.rod(0x658285,[x,1.163,-.81],[x,1.163,.81],.113,.113,10);
    for(const s of sides){
      if(i%5===0)oval(l,bulb,x,.98,s*.896,.051);
      f.box(wine,x,.652,.815*s,.111,.362,.039);
    }
  }
  for(const s of sides){
    const x=s*7.15,c=s>0?teal:red;
    f.block(c,x,1.911,0,2.25,3.52,2.59,.155);
    for(const [y,r,h,u,tint] of [[.07,1.69,.263,1.56,ink],[.333,1.56,.146,1.55,gold],[3.53,1.36,.15,1.35,gold],
      [3.68,1.35,.251,1.17,cream],[3.93,1.17,.119,1.09,bronze],[4.049,1.09,.321,.85,c],
      [4.37,.85,.17,.85,gold],[4.54,.85,2.03,.85,midnight],[6.57,.85,.259,.98,c],[6.829,.98,.16,.99,gold],
      [6.989,.99,.299,.64,cream],[7.288,.64,.172,.56,c]])
      drum(f,tint,x,y,0,r,h,u);
    for(let j=0;j<12;j++){
      const a=j*PI/6;
      const u=x+.846*sin(a),v=.846*cos(a);
      drum(f,bronze,u,4.54,v,.046,2.03);
      drum(l,j%3===0?0x81ebdf:bulb,x+.853*sin(a+.26),4.77,.853*cos(a+.26),.06,1.54);
    }
    for(const side of sides){
      const q=group(g,x,0,side*1.303,side<0?PI:0),m=new Figure(q);
      m.block(cream,0,1.873,.037,1.91,2.91,.186);
      m.block(c,0,1.847,.151,1.743,2.709,.089);
      for(let j=0;j<4;j++)m.box(ink,0,.75+j*.118,.214,1.203,.072,.049);
      ring(m,gold,0,2.223,.219,.67,.075,.099);
      m.rod(midnight,[0,2.223,.212],[0,2.223,.253],.681,.681,40);
      for(const d of sides)for(const y of [.651,3.044])oval(m,gold,.737*d,y,.207,.042);
      cast(m);
      sign(q,s<0?'01    /    CAST':'03    /    PACK',0,1.429,.215,1.306,.297);
    }
    hose(f,[c],.42,[[x,7.35,0],[x,8.51,0],[s*7.77,9.166,0],[s*9.36,9.166,0],[s*10.36,8.5,0],[s*10.36,6.13,0]],30);
    for(const h of [7.68,7.91,8.14])drum(f,gold,x,h,0,.446,.092);
    for(const v of sides)hose(f,[bronze],.119,[[x+v*1.033,3.58,.71],[x+v*1.37,4.12,.71],[x+v*1.37,6.56,.71],[x+v*.694,7.08,.71]],24);
    const a=group(g,s*3,0,-1.36),m=new Figure(a);
    for(const [y,r,h,c] of [[1.3,.709,.17,green],[1.47,.69,.093,gold],[1.56,.591,.77,wine],[2.33,.626,.1,cream],[2.43,.681,.12,red],[2.55,.242,1.93,bronze]])
      drum(m,c,0,y,0,r,h);
    // Clear travelling cups at the inspection stations.
    drum(m,teal,0,.08,0,.606,1.22);
    hose(m,[green],.203,[[0,4.42,0],[0,4.11,.51],[0,3.63,1.35],[0,3.27,1.35]],22);
    drum(m,gold,0,3.09,1.35,.47,.19,.273);
    cast(m);
  }
  for(const [y,r,h,u,c] of [[3.994,.641,.13,.643,bronze],[4.124,.643,.22,.89,red],[4.344,.89,.084,.91,gold],
    [9.272,.439,.19,.439,bronze],[9.462,.439,.398,1.22,wine],[9.86,1.22,.168,1.35,cream],[10.03,1.35,.28,1.674,teal]])
    drum(f,c,0,y,0,r,h,u);
  cast(f);cast(l,true);
}
// The banks on either side have different jobs. One holds pigment under
// pressure while the other winds the chronometer for the indexing cam.
function flank(root,s,movers){
  const wall=group(root,s*12.08,0,-.83,-s*PI/2),f=new Figure(wall),l=new Figure(wall);
  f.box(teal,0,.84,0,23.53,1.515,.43);
  for(let j=-8;j<=8;j++){
    f.block(ink,j*1.32,.83,.23,1.24,1.17,.21);
    for(let k=0;k<5;k++)f.box(green,j*1.32,.46+k*.178,.347,.891,.083,.038);
  }
  for(const y of [.273,1.329,1.563])f.box(gold,0,y,.279,23.58,.068,.21);
  for(const i of [-1,0,1]){
    const x=i*7.44;
    if(s<0){
      for(let j=-2;j<=2;j++){
        const a=x+j*1.184,col=colors[(j+3+i+6)%6];
        drum(f,ink,a,1.61,0,.459,4.84);
        drum(f,col,a,1.921,0,.47,2.1+sin(i+j)*.85);
        for(const y of [1.573,1.86,5.568,5.848])drum(f,y===1.86||y===5.568?gold:cream,a,y,0,.533,.175);
        for(let k=0;k<17;k++)f.box(cream,a-.12,2.224+k*.184,.462,k%4?.108:.238,.026,.019);
        drum(f,bronze,a,6.02,0,.211,.713);
      }
    }else{
      const big=flywheel(wall,x-.683,4.149,.17,1.957,red,10);
      const small=flywheel(wall,x+2.269,3.417,.17,.91,foam,6);
      movers.push(t=>{big.rotation.z=.289*t;small.rotation.z=-.621*t;});
    }
    for(const v of sides){
      const u=x+3.43*v;
      drum(f,bronze,u,1.55,.19,.089,5.26);
      for(const y of [1.91,5.87])drum(f,cream,u,y,.19,.162,.164);
    }
    sconce(f,l,x,5.94,1.205,1.36);
    drum(f,bronze,x,6.469,1.205,.041,.919);
  }
  cast(f);cast(l,true);
}
function vault(g){
  const f=new Figure(g),l=new Figure(g);
  for(let j=0;j<40;j++){
    const a=tau*j/40,b=tau*(j+1)/40;
    const p=(u,d)=>[(1.26+7.79*d)*sin(u),10.231+.562*d-.332*sin(PI*d),(.956+6.86*d)*cos(u)];
    for(let k=0;k<6;k++){
      const d=k/6,e=(k+1)/6,c=j%2?cream:0xac4144;
      if(cos(a)<-.7&&e>.46)continue;
      f.tri(c,p(a,d),p(a,e),p(b,d));f.tri(c,p(a,e),p(b,e),p(b,d));
      if(j%2===0)f.rod(bronze,p(a,d),p(a,e),.045);
    }
    if(cos(a)<-.7)continue;
    f.rod(gold,p(a,1),p(b,1),.081);
    if(j%2===0&&Math.abs(cos(a))>.12){
      const [x,y,z]=p(a,.875);
      drum(f,bronze,x,y-1.103,z,.033,1.123);
      sconce(f,l,x,y-1.54,z,1.19);
    }
  }
  for(const s of sides){
    // Fluted lift surround and graduated enamel floor indicator.
    const x=2.199*s;
    f.form(red,x,0,-4.586,[[0,.81,.712],[.42,.84,.733],[.55,.736,.663,0,0,gold],[6.72,.736,.663],[7.07,.928,.736,0,0,cream],[10.91,.79,.69]]);
    for(let j=-1;j<=1;j++)drum(f,j?bronze:gold,x+j*.162,.51,-4.245,.043,6.22);
    f.box(cream,x,8.1,-4.24,.214,2.03,.14);
    f.box(gold,x,8.1,-4.147,.068,1.666,.097);
  }
  arch(f,[wine],0,4.91,-4.261,1.915,.605,.42);
  arch(f,[gold],0,4.91,-4.04,1.978,.078,.077);
  f.box(ink,0,8.779,-4.378,4.187,4.568,.183);
  sign(g,'SOLAR   THEATRE    /    02',0,5.479,-3.991,3.816,.49,0,'#782639');
  for(const side of sides){
    const wall=group(g,0,0,side>0?-13.35:11.49,side>0?0:PI);
    const d=new Figure(wall);
    ticket(wall,'PLANET   WORKS','D E P A R T M E N T   O F   S M A L L   W O R L D S',0,7.36,.568,8.17);
    for(const s of sides){
      const x=s*7.85;
      d.block(teal,x,5.25,0,10.75,10.53,.39);
      for(const y of [.54,1.96,6.39,10.12])d.box(gold,x,y,.336,10.58,.114,.281);
      for(let j=-3;j<=3;j++){
        const a=x+j*1.34;
        d.block(ink,a,4.19,.28,1.209,3.85,.231);
        drum(d,j%2?red:green,a,2.44,.48,.333,3.45);
        for(const h of [2.48,5.51])drum(d,cream,a,h,.48,.425,.246);
        for(let k=0;k<8;k++)d.box(k>Math.abs(j)+3?teal:foam,a,3.08+.268*k,.827,.396,.088,.051);
      }
      rails(d,x-4.77,x+4.77,6.47,1.06);
      d.box(wine,x,6.21,.59,10.1,.39,1.29);
      for(let j=-2;j<=2;j++){
        const u=x+j*1.62;
        for(const v of sides)drum(d,bronze,u+v*.748,6.47,.483,.048,3.7);
        arch(d,[cream],u,8.891,.468,.683,.111,.177,16);
      }
    }
    cast(d);
  }
  cast(f);cast(l,true);
}
// The packer feeds a switchback rail over the right-hand aisle. Once a
// recipe has been stamped its colour travels with that world to the lift.
function dispatch(root,order){
  const f=new Figure(root),lights=new Figure(root);
  const via=[[7.15,4.19,-.28],[7.15,5.48,-1.67],[6.56,6.42,-3.05],[5.08,6.89,-3.48],
    [2.51,7.55,-3.51],[1.03,7.98,-3.42],[0,8.35,-3.46],[0,9.12,-3.53],[0,10.31,-3.53],[0,11.54,-3.53]];
  const curve=new T.CatmullRomCurve3(via.map(p=>new T.Vector3(...p)));
  const basis=curve.computeFrenetFrames(56,false);
  const rails=[[],[]];
  for(let i=0;i<=56;i++){
    const v=curve.getPointAt(i/56);
    const a=basis.normals[i],b=basis.binormals[i];
    const at=(x,y)=>v.clone().addScaledVector(a,x).addScaledVector(b,y).toArray();
    for(const j of [0,1])rails[j].push(at(j?.713:-.713,0));
    if(i%7)continue;
    let last;
    for(let k=0;k<=24;k++){
      const u=tau*k/24,point=at(.721*sin(u),.721*cos(u));
      if(last)f.rod(i%14?gold:teal,last,point,.048);
      last=point;
    }
    oval(lights,bulb,...at(0,.722),.083);
  }
  for(const path of rails)hose(f,[bronze],.066,path,68);
  for(const [h,r,c] of [[9.67,.86,red],[10.01,.93,cream],[10.16,.98,teal]])
    drum(f,c,0,h,-3.53,r,h===10.16?.65:h===10.01?.15:.34,r+.042);
  // Inlaid wayfinding follows the two clear paths round the conveyor.
  for(const s of sides){
    for(const x of [9.45,9.87])f.box(bronze,x*s,.105,.9,.041,.008,9.48);
    for(let j=0;j<6;j++)for(const a of sides){
      const z=4.83-j*1.49;
      lights.rod(bulb,[9.66*s+a*.146,.113,z],[9.66*s,.113,z-.132],.014);
    }
    for(let i=0;i<4;i++)for(const a of sides){
      const x=s*(2.06+i*2);
      lights.rod(bulb,[x,.113,-3.24+a*.146],[x-.18*s,.113,-3.24],.015);
    }
  }
  cast(f);cast(lights,true);
  const sample=planet(root,.381,order.choice);
  sample.g.name='Dispatch';
  let ticket;
  return (t)=>{
    const k=t/3.57,now=Math.floor(k);
    if(now!==ticket){
      ticket=now;
      sample.paint(order.choice);
      sample.g.rotation.z=[-.31,.23,-.45][order.choice];
    }
    curve.getPointAt(k-now,sample.g.position);
    sample.g.rotation.y=t*.71;
  };
}
export function* planetWorks(root,order){
  const ceiling=new Figure(root);
  for(const s of sides)ceiling.box(midnight,11.47*s,10.94,-.98,4.75,.17,26.2);
  for(const v of [-11.57,10.63])ceiling.box(midnight,0,10.94,v,18.5,.17,v<0?4.67:2.78);
  ceiling.box(ink,0,8.38,11.86,4.48,8.49,.17);
  cast(ceiling);
  tile(root,27.64,25.74,.085,-.988);
  const movers=[];
  for(const s of sides){
    gallery(root,13.73*s,-.94,-s*PI/2,25.44,10.84,6,s<0?teal:wine);yield;
    flank(root,s,movers);yield;
  }
  vault(root);yield;
  conveyor(root);yield;
  const keys=pigments.map((colour,i)=>pedal(root,(i-1)*2.45,.096,3.49,.93,colour,'Orbit',
    ()=>{order.choice=i;}));
  movers.push(press(root,order,keys),globe(root));yield;
  movers.push(dispatch(root,order));yield;
  const shadows=[[0,0,9,2.51,.63],[0,0,5.04,3.19,.36]];
  for(const s of sides){
    for(const j of sides){
      const wheel=flywheel(root,s*7.15,2.223,j*1.595,.587,red);
      if(j<0)wheel.rotation.y=PI;
      movers.push(t=>wheel.rotation.z=t*s*.73);
    }
    shadows.push([s*7.14,0,2.54,2.09,.72],[s*12.4,0,2,18,.66]);
  }
  const crew=[];
  for(const [x,z,a,role] of posts){
    const g=group(root,x,.088,z,a);
    crew.push(crewMember(g,role));
    shadows.push([x,z,.895,.547,.682,a]);
    yield;
  }
  floorShade(root,.094,shadows);
  const run=(t,x,z)=>{
    for(const move of movers)move(t);
    for(const work of crew)work(t,x,z);
  };
  return {run,pads:pedals(...keys)};
}
