import {reefFade} from './reef-fade.js?v=75';
import {flipper,bandedFish} from './marine.js?v=73';
import {penguin as emperor} from './penguin.js?v=73';
import {projectRoad,tube} from './city-plan.js?v=69';
import {softenCoat} from './coat.js?v=42.5';
import * as T from '../vendor/three.module.min.js';
import { kitten,coats } from './kittens.js?v=57';
import { Figure,elephant,elephantLeg } from './menagerie.js?v=54';
export {buildReef} from './sunken.js?v=54';
import { lake } from './track.js?v=13';
const {cos,sin,PI,atan2,hypot}=Math, tau=2*PI;
const sand=0xffdb8c,cream=0xfff5cd,ink=0x24263a,gold=0xffbb28,aqua=0x20caba,blue=0x1a678f;
const sides=[-1,1];
function node(parent,name,x=0,y=0,z=0) {
  const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g;
}
function cloth(m,c,a,b,d,e) {m.tri(c,a,b,d);m.tri(c,a,d,e);}
function groundShade(parent,x,z,w,d){
  const mesh=new T.Mesh(shadeCircle,shadeInk);
  mesh.rotation.x=-PI/2;mesh.scale.set(w,d,1);mesh.position.set(x,.053,z);
  mesh.userData.pavement=true;parent.add(mesh);
}
const shadeCircle=new T.CircleGeometry(1,24);
const shadeInk=new T.MeshBasicMaterial({color:0x364c6b,transparent:true,depthWrite:false,opacity:.18});

// One skin from the notched flukes to the swept upper lip. The blowholes
// sit on the crown, well behind the end of the broad, flattened rostrum.
function whale(g,k) {
  const finWhale=k===2;
  const m=new Figure(g),coat=finWhale?0x38556b:0x2a5478;
  const flank=finWhale?0x56758a:0x507e98,chin=0xd7ebe5;
  const {smoothstep}=T.MathUtils;
  // Station along the spine, half beam, keel, jaw seam, crown.
  const stations=[
    [-12.42,.19,.026,.129,.18],[-11.8,.57,-.08,.11,.298],
    [-11.05,.647,-.154,.084,.379],[-10.26,.531,-.29,.052,.47],
    [-9.39,.529,-.479,.018,.572],[-8.2,.644,-.739,-.03,.776],
    [-7.12,.85,-1.057,-.123,1.078],[-5.93,1.161,-1.437,-.26,1.376],
    [-4.28,1.66,-1.861,-.383,1.767],[-2.45,2.116,-2.158,-.53,2.105],
    [-.49,2.407,-2.365,-.706,2.287],[1.3,2.5,-2.46,-.816,2.357],
    [2.79,2.437,-2.405,-.83,2.267],[3.87,2.328,-2.213,-.703,2.123],
    [4.62,2.232,-1.985,-.533,1.981],[5.29,2.105,-1.764,-.388,1.853],
    [5.89,1.99,-1.568,-.232,1.684],[6.55,1.857,-1.355,-.073,1.399],
    [7.48,1.665,-1.058,.1,1.142],[8.41,1.385,-.788,.234,.964],
    [9.12,1.028,-.515,.296,.854],[9.58,.679,-.167,.353,.749],
    [9.83,.362,.142,.411,.618],[9.94,.098,.388,.48,.526]
  ];
  // Uneven angular spacing leaves a pair of close rows for the seam
  // and seven shallow folds on either side of the throat.
  const arc=[[0,1],[.199,.961],[.445,.866],[.698,.708],[.883,.491],
    [.974,.28],[1,.15],[1.004,.072],[1.004,.024],[.994,0],[1.003,-.041]];
  for(let i=1;i<=14;i++){
    const a=i*PI/28;
    arc.push([cos(a),-.041-.959*sin(a)]);
  }
  const n=(arc.length-1)*2;
  const profile=(row,u,v,i)=>{
    const [z,w,lo,y,hi]=row;
    if(i==null)return [0,y,z];
    const j=Math.min(i,n-i),[width,t]=arc[j];
    const pleat=(j>10&&j%2?.027:0)*smoothstep(z,-2,2)*(1-smoothstep(z,8.41,9.83));
    const ridge=j===0?.117*smoothstep(z,4.6,6.8)*(1-smoothstep(z,8.41,9.83)):0;
    const beam=finWhale?1-.161*smoothstep(z,3,9.6):1;
    return [Math.sign(v)*w*width*beam*(1-pleat),y+t*(t>0?hi-y:y-lo)*(1-pleat)+ridge,z];
  };
  const color=([z],u,v)=>{
    if(!u&&!v)return coat;
    const j=Math.round(Math.acos(T.MathUtils.clamp(u,-1,1))*n/tau);
    const top=new T.Color(coat).lerp(new T.Color(flank),smoothstep(j,1,7)*.87);
    if(j===9)top.lerp(new T.Color(0x112c44),smoothstep(z,3.87,5.29));
    if(j>=10){
      const under=new T.Color(chin);
      if(j%2)under.lerp(new T.Color(0x93b6bf),1-smoothstep(z,7.48,9.63));
      top.lerp(under,smoothstep(z,-6.5,.2)*smoothstep(j,9,11));
    }
    return top.toArray();
  };
  m.surface(color,n,stations,profile);
  // Small dark eyes nest in the flat just above the rear of the gape.
  for(const s of sides){
    const x=2.232*(finWhale?.976:1);
    m.upright(0x192938,[[-.353,4.62,.041,.038,s*x],[-.315,4.62,.064,.099,s*x],
      [-.251,4.62,.068,.123,s*x],[-.192,4.62,.054,.103,s*x],[-.158,4.62,.022,.05,s*x]],8);
    m.barrel(0x183447,[[4.68,1.828,1.921,.073,s*.289],
      [4.92,1.808,1.969,.19,s*.233],[5.16,1.778,1.918,.178,s*.178],
      [5.369,1.69,1.865,.062,s*.109]],8);
  }
  // Small, recurved fin well aft of the shoulders.
  m.upright(coat,[[.913,-5.66,.193,1.48],[1.395,-5.724,.19,1.009],
    [1.609,-5.991,.159,.531],[1.886,-6.365,.109,.337],
    [2.059,-6.676,.061,.236],[2.109,-6.845,.023,.093]]
    .map(([y,z,r,d])=>[y+(finWhale?.27:0)*smoothstep(y,1.4,2),z,r,d]),10,[1]);
  const fins=[];
  for(const s of sides){
    flipper(m,(_,u,v)=>v<-.2?0x779bad:coat,s,[
      [.091,.116,-11.33,.084,.811],[.376,.127,-11.465,.178,1.103],
      [.963,.144,-11.548,.231,1.231],[1.86,.157,-11.684,.223,1.137],
      [2.846,.136,-11.97,.184,.94],[3.817,.106,-12.423,.129,.681],
      [4.56,.113,-13.047,.084,.457],[5.023,.189,-13.693,.055,.268],
      [5.204,.283,-14.216,.022,.06]],10);
    const fin=node(g,'Flipper',s*1.9,-.6,2.47);fins.push({fin,s});
    const f=new Figure(fin);
    flipper(f,([x],u,v)=>v<-.3?0xa3c9cf:x<1.1||v<0?flank:coat,s,[
      [.01,.162,.201,.343,.715],[.546,.068,.03,.438,.89],
      [1.046,-.147,-.474,.389,1.022],[1.642,-.436,-1.209,.295,1.156],
      [2.477,-.827,-2.133,.204,1.109],[3.203,-1.123,-3.046,.144,.844],
      [3.785,-1.258,-3.997,.082,.531],[4.107,-1.237,-4.689,.048,.243],
      [4.191,-1.196,-4.945,.019,.066]],10);
    f.finish();
  }
  const body=m.finish().children.at(-1);
  // Two relative shapes encode a travelling wave. Identical Z gives the
  // same displacement across fin roots and flukes. No rotating tail joint,
  // per-frame buffer uploads or CPU normal rebuilds, including on lite.
  const geo=body.geometry,p=geo.attributes.position;
  for(const mode of [sin,cos]){
    const delta=new T.BufferAttribute(new Float32Array(p.count*3),3);
    const dn=delta.clone();
    const wave=z=>{
      const f=smoothstep(-z,2,14);
      return 2.21*f*mode(.208*z);
    };
    const normal=geo.attributes.normal;
    for(let i=0;i<p.count;i++){
      const z=p.getZ(i);
      if(z>=-2)continue;
      const slope=(wave(z+.01)-wave(z-.01))*50;
      delta.setY(i,wave(z));
      dn.setZ(i,-normal.getY(i)*slope);
    }
    (geo.morphAttributes.position??=[]).push(delta);
    (geo.morphAttributes.normal??=[]).push(dn);
  }
  geo.morphTargetsRelative=true;
  body.updateMorphTargets();
  return t=>{
    const a=t*1.31;
    body.morphTargetInfluences[0]=cos(a);
    body.morphTargetInfluences[1]=sin(a);
    for(const {fin,s} of fins)fin.rotation.z=s*(.17*cos(t*.873+s*.27)-.049);
  };
}

// Rounded paddle tail, paired flippers and a divided, bristled muzzle.
function manatee(g,k){
  const back=k===8?0x819895:0x839599,fin=0x72898e,mouth=0x536970;
  const m=new Figure(g);
  m.face(back,[[-2.1,-.035,.27,.21],[-1.68,0,.478,.41],[-1.24,.02,.636,.636],
    [-.6,.02,.781,.771],[.07,0,.807,.812],[.69,0,.776,.773],[1.08,.05,.675,.699],
    [1.43,.13,.567,.556],[1.71,.15,.532,.521],[1.98,.146,.49,.476],
    [2.23,.06,.428,.377],[2.4,-.029,.35,.25],[2.51,-.079,.226,.157]]
    .map(([z,y,w,h])=>[z,y-h,y+h,2*w]),20,
    {row:9,y:.182,h:.047,d:.048,iris:0x1d2427});
  const flippers=[];
  m.plumage(mouth,[[1.96,-.21,.34,.17],[2.31,-.325,.383,.175],
    [2.54,-.35,.301,.103],[2.625,-.32,.151,.059]]);
  for(const s of sides){
    m.plumage(0x9eaeac,[[2.06,-.126,.223,.154,s*.196],[2.26,-.084,.268,.241,s*.199],
      [2.47,-.099,.262,.219,s*.204],[2.638,-.142,.193,.154,s*.17],
      [2.698,-.173,.092,.077,s*.139]],false,14);
    m.rod(mouth,[s*.129,.067,2.475],[s*.13,.102,2.52],.046,.033,10);
    for(let j=0;j<5;j++){
      const u=.164+.044*j;
      m.rod(0xd4d9c8,[s*u,-.11-.029*(j%2),2.63-.014*j],
        [s*(u+.056),-.165-.037*(j%2),2.747-.021*j],.009,.004,4);
    }
    const finRoot=node(g,'Fore flipper',s*.596,-.132,1.181);
    const blade=new Figure(finRoot);
    blade.plumage(fin,[[-.931,-.647,.056,.093,s*.56],[-.864,-.59,.116,.214,s*.52],
      [-.665,-.447,.123,.288,.472*s],[-.341,-.21,.123,.25,.286*s],
      [-.15,-.08,.174,.201,.151*s],[.087,0,.115,.16,0]],true);
    blade.finish();flippers.push(finRoot);
  }
  m.finish(null,{weld:true});
  const tail=node(g,'Paddle',0,-.027,-1.86),paddle=new Figure(tail);
  paddle.plumage(fin,[[-1.71,-.026,.094,.025],[-1.644,-.014,.352,.043],
    [-1.47,0,.573,.089],[-1.22,0,.72,.118],[-.933,0,.733,.123],
    [-.63,0,.607,.131],[-.34,0,.377,.147],[-.14,0,.281,.195],[.07,0,.275,.154]],false,18);
  paddle.finish();
  return t=>{
    tail.rotation.x=.318*sin(2.08*t);
    flippers.forEach((f,i)=>f.rotation.x=.15+.35*sin(1.48*t+.7*i));
  };
}

function turtle(g){
  const green=0x81a85e,olive=0x617942;
  const m=new Figure(g);
  m.face(green,[[.636,-.31,.28,.702],[1.246,-.261,.247,.49],[1.524,-.187,.307,.448],
    [1.71,-.141,.46,.631],[1.932,-.097,.509,.689],[2.117,-.062,.431,.572],
    [2.238,-.012,.315,.396],[2.293,.071,.205,.279]],12,
    {row:4,y:.231,h:.072,d:.071,rim:0x91753e,pupil:.84});
  m.barrel(0xdaba73,[[1.916,-.123,.037,.463],[2.177,-.043,.091,.42],[2.286,.036,.11,.264]],8);
  // A single domed carapace with a serrated rim and alternating scutes.
  const shell=[[-.446,.326,.511],[-.379,.699,.987],[-.195,1.096,1.468],
    [-.085,1.293,1.696],[-.003,1.316,1.728],[.067,1.241,1.661],
    [.136,1.168,1.56],[.443,1.029,1.238],[.49,.943,1.185],
    [.671,.697,.802],[.692,.625,.762],[.764,.333,.469],[.781,.113,.197]];
  m.surface(([h],u,v)=>{
    if(h<-.08)return 0xeed08c;
    const j=Math.floor(16+Math.atan2(u,v)*8/PI+(h>.48?.6:0));
    if(h<.02)return j%2?0xcaa350:0xa48741;
    if(h===.067||h===.49||h===.692)return 0x77632f;
    return (j>>1)%2?0xa88642:0x8a7838;
  },24,shell,([h,w,d],u,v,i)=>[u*w*(1+.155*v),h-(h<0||h>.069||i%2?0:.032),v*d-.029]);
  const joints=[];
  for(const s of sides){
    for(const u of sides){
      const fin=node(g,'Paddle',s*.756,-.126,u*.792),f=new Figure(fin);
      const len=u>0?1.931:1.006;
      flipper(f,([x],a,b)=>b<-.45?0xb8bd67:x>len*.65?olive:green,s,
        [[0,0,.08,.113,.231],[len*.25,.011,.071,.153,.338],
         [len*.498,-.026,-.069,.119,.491],[len*.744,-.138,-.347,.085,.366],
         [len*.949,-.174,-.718,.046,.154],[len,-.167,-.872,.014,.049]]);
      f.finish();joints.push({fin,s,u});
    }
  }
  m.finish();
  return t=>{for(const {fin,s,u} of joints){
    const a=2.46*t+u*.57;
    fin.rotation.z=s*(u>0?.549:.21)*sin(a);
    fin.rotation.y=s*.272*cos(a+.44);
    fin.rotation.x=.254*cos(a-.272);
  }};
}

function grouper(g,k){
  const c=[0xe5ab34,0x8fc981,0x52b9bc][k%3],stripe=[0xa4433c,0x365e65,0x3c578e][k%3];
  const m=new Figure(g);
  bandedFish(m,c,stripe,[[-2.54,0,.302,.28],[-2.16,.035,.462,.447],[-1.704,.022,.812,.73],
    [-1.684,.022,.83,.744,1],[-1.417,.023,1.002,.89,1],[-1.38,.023,1.021,.91],
    [-.673,.011,1.247,1.132],[-.65,.011,1.249,1.137,1],[-.254,.01,1.274,1.192,1],[-.228,.01,1.274,1.195],
    [.423,.02,1.208,1.159],[.449,.02,1.2,1.149,1],[.713,.016,1.074,1.109,1],
    [.746,.015,1.059,1.101],[1.224,-.006,.884,.98],[1.59,-.018,.684,.796],
    [1.838,-.058,.46,.58],[1.975,-.086,.268,.414],[2.037,-.068,.142,.267]],14,
    {row:14,y:.192,h:.086,d:.09});
  // Both median fins grow out of the body and sweep back to soft points.
  m.upright(stripe,[[.581,-.48,.141,1.452],[1.09,-.524,.095,1.31],
    [1.303,-.497,.068,1.117],[1.477,-.632,.046,.865],
    [1.587,-.88,.021,.535],[1.607,-1.17,.01,.117]],8,[1]);
  m.upright(stripe,[[-1.374,-1.405,.019,.102],[-1.312,-1.18,.041,.432],
    [-1.12,-.96,.075,.699],[-.671,-.783,.132,1.058]],6,[0]);
  for(const s of sides){
    flipper(m,stripe,s,[[.401,-.062,.247,.106,.144],[.597,-.138,.108,.186,.248],
      [.742,-.241,-.219,.238,.342],[.827,-.316,-.505,.174,.311],
      [.865,-.365,-.759,.033,.088]]);
  }
  const tail=node(g,'Caudal fin',0,0,-2.38),f=new Figure(tail);
  f.upright(stripe,[[-.931,-.966,.017,.047],[-.856,-.884,.032,.144],
    [-.668,-.775,.05,.252],[-.423,-.572,.079,.352],[-.219,-.369,.104,.412],
    [0,-.289,.123,.42],[.224,-.354,.103,.425],[.459,-.562,.083,.374],
    [.74,-.796,.052,.252],[.906,-.907,.033,.133],[.985,-.982,.016,.052]],6);
  f.finish();m.finish();
  return t=>tail.rotation.y=.54*sin(4*t);
}
function diver(g,k){
  // Fit the gear to the same joints used by the walking cat. The open
  // goggle rims leave the eyes, nose, whiskers and ear markings visible.
  const {root,body,head,tail,legs}=kitten(g,k%coats.length);
  root.scale.setScalar(1.79);
  body.position.y=0;
  const gear=new Figure(head);
  const rim=0x15618b;
  for(const s of sides){
    const round=(i,r,z)=>[s*.101+r*cos(i*PI/6),.014+.82*r*sin(i*PI/6),z];
    for(let i=0;i<12;i++){
      cloth(gear,rim,round(i,.095,.201),round(i+1,.095,.201),round(i+1,.095,.236),round(i,.095,.236));
      cloth(gear,aqua,round(i,.095,.236),round(i+1,.095,.236),round(i+1,.073,.236),round(i,.073,.236));
      cloth(gear,rim,round(i,.073,.236),round(i+1,.073,.236),round(i+1,.073,.201),round(i,.073,.201));
    }
    gear.rod(cream,round(3,.083,.237),round(4,.083,.237),.006);
    gear.rod(rim,[s*.187,.016,.219],[s*.241,.031,.065],.018);
    gear.rod(rim,[s*.241,.031,.065],[s*.198,.045,-.16],.018);
  }
  gear.block(rim,0,.023,.215,.049,.045,.036);
  gear.rod(cream,[-.232,.026,.093],[-.289,.343,-.051],.024);
  gear.rod(0xe6394d,[-.289,.339,-.05],[-.298,.401,-.078],.026);
  gear.finish();
  for(const {hip,front} of legs){
    if(front>0)continue;
    const fin=new Figure(hip);
    fin.block(rim,0,-.58,.031,.143,.107,.18,.34);
    fin.form(gold,0,0,0,[[-.885,.213,.043,.012],[-.78,.199,.061,.017],[-.606,.113,.095,.038]],.26);
    fin.finish();
  }
  return t=>{
    tail.rotation.set(-1.17+.115*sin(3*t),0,.185*sin(2.8*t));
    head.rotation.set(.103+.042*cos(2*t),.169*sin(1.81*t),.043*sin(1.5*t));
    for(const {hip,sign,front} of legs)
      hip.rotation.x=front>0?-.57+.52*sin(4*t+sign*1.52):1.15+.29*sin(4*t+sign*1.52);
  };
}

// Leave a clear circle of sand south of the underwater rail. The four
// independent legs share the same geometry and take turns bearing weight.
export const sandWalk={x:68,z:79,r:16.5};
export function snorkeller(root){
  const {x,z,r}=sandWalk,scale=8.16;
  const animal=node(root,'Snorkelling elephant',x+r,lake.floor,z);
  animal.scale.setScalar(scale);
  groundShade(animal,0,.05,.83,1.4);
  const body=node(animal,'Walking elephant'),head=node(body,'Mask and snorkel');
  const grey=0x93a3ba,shade=0x6e819d,m=new Figure(body),legs=[];
  const boot=new Figure(animal);
  elephantLeg(boot,grey);
  const mesh=boot.finish().children.at(-1);
  elephant(m,{
    goggles:true,watch:()=>new Figure(head),
    leg(s,end){
      const h=legs.length?mesh.clone():mesh;
      if(legs.length)animal.add(h);
      legs.push({h,x:s*.364,z:end*.871,phase:(s>0?.5:0)+(end>0?.25:0)});
    }
  },grey,shade);
  m.finish();softenCoat(animal);
  const gear=new Figure(head),glass=new Figure(head);
  // Oval glass with a shallow double gasket, following the cheeks.
  for(const s of sides){
    const pt=(u,v,d)=>[s*(.286+u*.929+d*.37),1.461+v,1.517-u*.37+d*.929];
    const ring=(i,r,d)=>pt(r*cos(i*PI/8),r*.844*sin(i*PI/8),d);
    for(let i=0;i<16;i++){
      const a=ring(i,.202,.07),b=ring(i+1,.202,.07);
      cloth(gear,blue,ring(i,.244,-.101),ring(i+1,.244,-.101),ring(i+1,.25,.07),ring(i,.25,.07));
      cloth(gear,gold,ring(i,.25,.07),ring(i+1,.25,.07),b,a);
      cloth(gear,ink,a,b,ring(i+1,.202,-.073),ring(i,.202,-.073));
      glass.tri(0xffffff,a,b,pt(0,0,.07));
    }
    gear.rod(ink,pt(.006,-.009,-.108),pt(.006,-.009,-.037),.059,.061,12);
    gear.rod(cream,pt(.025,.012,-.04),pt(.025,.012,-.031),.015,.015,7);
    gear.rod(cream,ring(4,.172,.073),ring(6,.17,.073),.009);
    gear.rod(blue,pt(.211,.016,-.027),[s*.47,1.53,1.021],.048,.063);
  }
  gear.block(gold,0,1.551,1.623,.176,.063,.06);
  const tip=[.736,2.505,1.098];
  const tube=[[.115,1.13,1.42],[.403,1.09,1.476],[.557,1.18,1.46],
    [.598,1.355,1.41],[.668,1.939,1.211],[.71,2.282,1.13],tip];
  for(let i=1;i<tube.length;i++){
    const c=i===6?blue:i===5?cream:gold;
    gear.rod(c,tube[i-1],tube[i],.069,.069,10);
    if(i<4)gear.rod(c,tube[i],[tube[i][0],tube[i][1]+.035,tube[i][2]],.074,.069,10);
  }
  gear.rod(ink,tip,[.736,2.511,1.098],.049,.049,10);
  gear.finish();
  glass.finish().children.at(-1).material=new T.MeshPhongMaterial({color:0x76eaff,transparent:true,
    side:T.DoubleSide,opacity:.3,depthWrite:false,shininess:65});
  const vent=new T.Vector3(),origin=new T.Vector3();
  const fade=reefFade();
  let travel=0;
  function walk(t,dt,p){
    // Moor the courier for boarding, including approaches from the rear.
    const dx=p.x-animal.position.x,dz=p.z-animal.position.z;
    if(p.y>lake.floor+32||dx*dx+dz*dz>26*26)travel+=dt*.141;
    animal.position.set(x+r*cos(travel),lake.floor,z+r*sin(travel));
    animal.rotation.y=-travel;
    // The initial pose precedes attachment of the courier's switch and
    // scene assembly. Start fading on the first real visit.
    if(p!==animal.position)fade.update(animal,animal.position.distanceTo(p),112,dt);
    if(!animal.visible)return;
    const step=travel*17/tau;
    for(const leg of legs){
      const u=(step+leg.phase)%1,up=Math.max(0,-sin(u*tau));
      // Stand on the same spot on the sand for half a stride. Sweep
      // forward and lift the sole during the other half.
      const a=(.25-u+T.MathUtils.smoothstep(u,.5,1))*tau/17;
      const arm=r/scale+leg.x;
      leg.h.position.set(arm*cos(a)-leg.z*sin(a)-r/scale,.154*up,leg.z*cos(a)+arm*sin(a));
      leg.h.rotation.y=-a;
    }
    body.rotation.z=.019*sin(step*tau);
    body.position.y=.022*sin(step*2*tau);
    head.rotation.x=.026*sin(step*tau+.5);
    body.userData.animateTrunk(t*.74,dt,origin,0);
    head.localToWorld(vent.fromArray(tip));
  }
  walk(0,0,animal.position);
  // A few moving volumes keep the sub and chase camera out of the
  // elephant without adding animated triangles to the scenery index.
  const bounds=[[0,1.995,-.34,.329],[0,1.21,-.52,.641],[0,1.19,.244,.699],[0,1.446,1.094,.536],
    [0,.86,1.544,.249],[.628,1.86,1.248,.135]];
  function contact(x,y,z,radius,out){
    if(y>lake.floor+22||y<lake.floor+3)return false;
    const dx=x-animal.position.x,dz=z-animal.position.z;
    if(dx*dx+dz*dz>21*21)return false;
    const c=cos(travel),s=sin(travel);
    for(const [u,v,w,b] of bounds){
      const a=dx-scale*(c*u-s*w),h=y-lake.floor-v*scale,d=dz-scale*(s*u+c*w);
      if(a*a+h*h+d*d<(radius+b*scale)**2){
        if(out)out.set(a,h,d).normalize();
        return true;
      }
    }
    return false;
  }
  return {animal,body,vent,walk,contact};
}

// Streamlined swimmers with a white throat, a dark chin strap and
// swept-back feet. Flippers make a power stroke, then feather to glide.
function penguin(g){return emperor(g,true);}

// Each path has a home depth. A nearby sub or coaster pushes swimmers
// off that path. The offset decays more slowly than the escape stroke.
export const seaCast=[whale,manatee,turtle,grouper,penguin,diver];
export function oceanLife(root){
  const flows=[],whales=[];
  // A yaw-aligned wake, wide enough for the paddling fins and sweeping
  // flukes. Choose the passing side from home depth so it stays stable
  // even when a swimmer and the whale are bobbing at the same depth.
  function clearWhales(p,home,span,height){
    // Give the gallery its own swimming clearance, including when fleeing
    // the player. Swimmers dip gradually under the glass and emerge beyond.
    if(p.z<36&&p.x>-40&&p.x<174){
      const q=projectRoad(p.x,p.z,tube,span+10);
      if(q&&q.end>25){
        const underside=-4.54+q.y-1.35-height;
        const delta=p.y-underside;
        if(delta>0)p.y-=delta*(1-T.MathUtils.smoothstep(q.d,4.4+span,10+span))*
          T.MathUtils.smoothstep(q.end,25,35);
      }
    }
    for(const w of whales){
      const dx=p.x-w.position.x,dz=p.z-w.position.z,s=w.scale.x;
      if(dx*dx+dz*dz>(17*s+span+12)**2)continue;
      const x=Math.abs(dx*w.cos-dz*w.sin),z=dx*w.sin+dz*w.cos;
      const gap=Math.min(
        Math.max(x-3.28*s,z-10.18*s,-9.16*s-z),
        Math.max(x-6.71*s,z-3.76*s,-3.34*s-z),
        Math.max(x-5.83*s,z+8.16*s,-14.94*s-z)
      )-span;
      if(gap>=12)continue;
      const side=home>-22?1:-1;
      const room=(4.04+1.06*T.MathUtils.smoothstep(-z/s,6,10))*s+height+.45;
      const intrusion=room-side*(p.y-w.position.y);
      if(intrusion>0)p.y+=side*intrusion*(1-T.MathUtils.smootherstep(gap,0,12));
    }
  }
  function cruise(name,build,x,y,z,rx,rz,size,rate,k,r){
    const g=node(root,name);g.scale.setScalar(size);
    const large=build===whale;
    if(large)whales.push(g);
    const wag=build(g,k),base=new T.Vector3(),offset=new T.Vector3(),ahead=new T.Vector3();
    if(build!==diver)softenCoat(g);
    flows.push((t,dt,p)=>{
      const a=t*rate+k*2.4;
      base.set(x+rx*cos(a),y+1.24*sin(a*2.69),z+rz*sin(a));
      ahead.set(-rx*sin(a),.233*cos(a*2.69),rz*cos(a)).normalize();
      escape(base,offset,p,r,dt,k);
      g.position.copy(base).add(offset);
      g.rotation.set(-.12*cos(a*2.69),atan2(ahead.x,ahead.z),.114*sin(a),'YXZ');
      if(large){
        g.sin=sin(g.rotation.y);g.cos=cos(g.rotation.y);
        g.position.y=T.MathUtils.clamp(g.position.y,-38,-27);
      }else clearWhales(g.position,y,size*(build===grouper?3.6:build===penguin?1.4:3),size*(build===grouper?1.83:1.54));
      wag(t+k+.17*offset.length());
    });
  }
  cruise('Blue whale',whale,37,-28,81,40,14,2.79,.146,1,29);
  cruise('Manatee',manatee,106,-29,20,15,10,1.44,.144,8,8.3);
  cruise('Manatee calf',manatee,106,-30.4,20,12,7.15,.929,.144,7.88,7.8);
  cruise('Manatee',manatee,132,-24,17,8,16,1.26,.125,12,8.1);
  for(const [i,p] of [[109,-28,12],[43,-34,32],[81,-24,-22],[9,-27,38],[131,-35,39],
    [12,-34,-42],[59,-31,-62],[93,-21,27],[134,-36,-34],[22,-29,102]].entries())
    cruise('Green turtle',turtle,...p,8,7,1.45+i%3*.39,.24,i,8);
  for(const [k,p] of [[99,-41,23],[35,-23,-51],[51,-25,21],[63,-31,-21],[8,-33,58],[125,-44,-4],[54,-45,-6],[87,-27,48],[91,-37,-67],[10,-42,-33],[-25,-28,12],[156,-35,44]].entries())
    cruise('Striped grouper',grouper,...p,10,6,1.79+(k%3)*.36,.32,k,10);
  for(const [i,p] of [[75,-26,0],[76,-43,-10],[21,-44,12],[57,-29,59],
    [69,-48,-24],[89,-41,-16],[51,-33,17],[90,-23,27],[98,-28,-2],[49,-38,36],[114,-36,-69]].entries())
    cruise('Diving cat',diver,...p,5,4,1.25+.153*(i%4),.32+.041*(i%5),i,6);
  for(const [school,x,y,z] of [[0,106,-17.8,2],[1,42,-19.6,49],[2,101,-32.7,-31]]){
    for(let i=0;i<6;i++){
      const k=school*2+i*.104;
      cruise('Diving penguin',penguin,x,y-1.48*(i%3),z,14+3.24*(i%2),9+3.11*(i%2),1.07+.13*(i%3),.39,k,6.2);
    }
  }
  return {clearWhales,moveLife(t,dt,p){for(const flow of flows)flow(t,dt,p);}};
}
export function escape(base,off,p,r,dt,k){
  const dx=base.x-p.x,dy=base.y-p.y,dz=base.z-p.z;
  const d=hypot(dx,dy,dz);
  if(d>=r && off.lengthSq()<1e-6){off.set(0,0,0);return;}
  const e=Math.max(0,1-d/r);
  const speed=1-Math.exp(-dt*(e>0?7.7:1.44));
  const w=e*r*.96,dir=k*2.4;
  // Scatter in different directions, always away from the approaching body.
  const n=Math.max(.7,d);
  const scatter=dx*cos(dir)+dz*sin(dir)<0?-1:1;
  off.x+=speed*(w*(.66*dx/n+scatter*.74*cos(dir))-off.x);
  off.y+=speed*(T.MathUtils.clamp(w*(.33*dy/n+.56*sin(dir*5.41)),lake.floor+4-base.y,-14.4-base.y)-off.y);
  off.z+=speed*(w*(.66*dz/n+scatter*.74*sin(dir))-off.z);
}
