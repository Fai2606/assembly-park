import {softenCoat} from './coat.js?v=42.5';
import * as T from '../vendor/three.module.min.js';
import { kitten,coats } from './kittens.js?v=42.5';
import { Figure,elephant } from './menagerie.js?v=43.6';
export {buildReef} from './sunken.js?v=43.6';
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

// Flukes and paired fins pivot independently of a swimmer's world heading.
function whale(g) {
  const m=new Figure(g),coat=0x315b86,belly=0xd2ece4;
  // One hull, including the lip and the two end caps. Separate closed
  // jaw and body meshes used to put two faces on the same nose plane.
  // Each station gives z, half-width, keel, lip height and crown.
  const sections=[
    [-8,.74,-.75,-.62,.64],[-5,1.58,-1.68,-1.33,1.85],
    [-1,2.645,-2.53,-1.68,2.67],[3,2.72,-2.84,-1.42,2.72],
    [5.4,2.69,-2.65,-1.26,2.51],[6.65,2.57,-2.33,-.97,2.1],
    [8,2.206,-1.66,-.5,1.37],[8.86,1.38,-1.09,-.218,.83],
    [9.16,.81,-.84,-.165,.574]
  ];
  const jawline=0x1e405f;
  const rings=sections.map(([z,w,lo,lip,hi],i)=>{
    const chin=lip-lo,gap=i<4?.018:.063;
    return sides.map(s=>[
      [s*w*.44,lo,z],[s*w*.81,lo+.32*chin,z],
      [s*w*.956,lo+.65*chin,z],[s*w*.984,lip,z],
      [s*w*.985,lip+gap,z],[s*w,lip+.31*(hi-lip),z],
      [s*w,hi-.345*(hi-lip),z],[s*w*.44,hi,z]
    ]);
  });
  for(let i=0;i<rings.length;i++){
    const [left,right]=rings[i];
    const last=i===rings.length-1;
    for(let j=0;j<left.length-1;j++){
      const c=j<3?belly:j===3&&i>=5?jawline:coat;
      if(!i){
        cloth(m,coat,left[j],left[j+1],right[j+1],right[j]);
        continue;
      }
      if(last)cloth(m,c,left[j],right[j],right[j+1],left[j+1]);
      const [a,b]=rings[i-1],tone=i===1?coat:c;
      cloth(m,tone,a[j],left[j],left[j+1],a[j+1]);
      cloth(m,tone,b[j],b[j+1],right[j+1],right[j]);
    }
    if(!i)continue;
    const [prevL,prevR]=rings[i-1];
    cloth(m,i===1?coat:belly,prevL[0],prevR[0],right[0],left[0]);
    cloth(m,coat,prevL[7],left[7],right[7],prevR[7]);
  }
  m.tri(coat,[0,1.65,-5.36],[0,3.44,-5.69],[0,2.19,-2.35]);
  const tail=node(g,'Flukes',0,0,-7.3),l=new Figure(tail);
  l.outline(coat,[[-5,.05,.52,.88],[-2,-.47,.58,1.3],[.61,-.864,.921,1.92]],.43);
  const fins=[];
  for(const s of sides){
    m.eye(s,2.65,-.111,5.53,.159);
    cloth(l,coat,[0,.66,-3],[4.86*s,.433,-6.68],[s*.88,.36,-5.9],[0,.227,-5.35]);
    l.tri(coat,[0,.66,-3],[s*3.16,.67,-4.55],[s*4.86,.433,-6.68]);
    const fin=node(g,'Flipper',s*2,-.56,2);fins.push({fin,s});
    const f=new Figure(fin);
    f.rod(coat,[0,0,0],[s*2,-.51,-1.26],.76,.78);
    f.rod(coat,[s*2,-.51,-1.26],[s*4,-.97,-4.59],.78,.118);
    f.finish();
  }
  l.finish();m.finish();
  return t=>{tail.rotation.x=.39*sin(t*1.8);for(const {fin,s} of fins)fin.rotation.z=s*.233*cos(t*1.4);};
}

// Rounded paddle tail, paired flippers and a divided, bristled muzzle.
function manatee(g,k){
  const back=k===8?0x819895:0x839599,fin=0x72898e,mouth=0x536970;
  const m=new Figure(g);
  m.plumage(back,[[-2.1,-.035,.27,.21],[-1.68,0,.478,.41],[-1.24,.02,.636,.636],
    [-.6,.02,.781,.771],[.07,0,.807,.812],[.69,0,.776,.773],[1.08,.05,.675,.699],
    [1.43,.13,.567,.556],[1.71,.15,.532,.521],[1.98,.146,.49,.476],
    [2.23,.06,.428,.377],[2.4,-.029,.35,.25],[2.51,-.079,.226,.157]],false,20);
  const flippers=[];
  m.plumage(mouth,[[1.96,-.21,.34,.17],[2.31,-.325,.383,.175],
    [2.54,-.35,.301,.103],[2.625,-.32,.151,.059]]);
  for(const s of sides){
    m.plumage(0x9eaeac,[[2.06,-.126,.223,.154,s*.196],[2.26,-.084,.268,.241,s*.199],
      [2.47,-.099,.262,.219,s*.204],[2.638,-.142,.193,.154,s*.17],
      [2.698,-.173,.092,.077,s*.139]],false,14);
    m.rod(0x24383c,[.471*s,.182,1.979],[s*.507,.182,1.998],.049,.044,10);
    m.rod(mouth,[s*.129,.105,2.487],[s*.13,.154,2.52],.052,.039,10);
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
  m.finish();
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
  const shell=0x77612c,green=0x81b153;
  const m=new Figure(g);
  m.outline(green,[[.64,-.31,.28,.72],[1.53,-.21,.34,.52],[1.85,-.12,.58,.741],[2.23,-.044,.48,.526]],.42);
  m.form(sand,0,0,0,[[-.469,1.295,2.1],[-.108,2.533,3.238],[.032,2.46,3.216]],.54);
  m.form(shell,0,0,0,[[-.018,2.44,3.211],[.399,2.24,2.964],[.78,1.144,1.746]],.6);
  for(let j=-1;j<=1;j++)m.rod(j===0?0xbe8a37:0x95a145,[0,.719,j*.619],[0,.829,j*.619],.327,.327,6);
  const joints=[];
  for(const s of sides){
    m.eye(s,.357,.32,1.971,.061);
    for(const u of sides){
      const fin=node(g,'Paddle',s*.887,-.118,u*.912);
      const f=new Figure(fin),len=u===1?1.73:.78;
      f.rod(green,[0,0,0],[s*len*.51,.011,-.22],.274,.241);
      f.rod(green,[s*len*.51,.011,-.22],[s*len,-.176,-.836],.241,.061);
      f.finish();joints.push({fin,s,u});
    }
    for(let j=-1;j<=1;j++){
      const x=s*(j?.795:1);
      m.rod(0xbd8d44,[x*.86,.29,j*.831],[x,.57,j*.756],.32,.292,6);
    }
  }
  m.finish();
  return t=>{for(const {fin,s,u} of joints){fin.rotation.z=s*.56*sin(2.46*t+u*.57);fin.rotation.y=s*.422*cos(2.46*t+u);}};
}

function grouper(g,k){
  const c=[0xe5ab34,0x8fc981,0x52b9bc][k%3],stripe=[0xa4433c,0x365e65,0x3c578e][k%3];
  const m=new Figure(g);
  m.outline(c,[[-2.6,-.31,.32,.32],[-2,-.67,.71,.567],[-1.71,-.989,.982,.76,stripe],
    [-1.14,-1.22,1.17,1.01],[-.75,-1.337,1.271,1.19,stripe],[0,-1.25,1.293,1.23],
    [.39,-1.19,1.23,1.21,stripe],[1,-.91,1.05,1.014],[1.26,-.78,.85,.934,stripe],[1.968,-.31,.27,.49]],.58);
  m.tri(stripe,[0,1.016,-1.616],[0,1.68,-1.655],[0,1.13,.86]);
  for(const s of sides){
    m.rod(cream,[s*.4,.244,1.21],[s*.49,.244,1.21],.199);
    m.eye(s,.508,.242,1.24,.118);
    m.tri(stripe,[s*.51,-.031,.26],[s*1.03,-.33,-.82],[s*.41,-.57,.063]);
  }
  const tail=node(g,'Caudal fin',0,0,-2.38);
  const f=new Figure(tail);
  cloth(f,stripe,[0,.172,0],[0,1.077,-1.11],[0,.016,-.81],[0,-.962,-1.09]);
  f.tri(c,[0,-.26,0],[0,.247,0],[0,-.951,-1.08]);
  f.finish();m.finish();
  return t=>tail.rotation.y=.66*sin(4*t);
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
  boot.form(grey,0,0,0,[[0,.343,.36],[.105,.379,.42],[.436,.305,.327],[.81,.392,.446],[1.067,.44,.474]],.42);
  for(const i of [-1,0,1])boot.block(0xd5d7cf,.095*i,.052,.196-.024*Math.abs(i),.071,.081,.04,.32);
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
  let travel=0;
  function walk(t,dt,p){
    // Moor the courier for boarding, including approaches from the rear.
    const dx=p.x-animal.position.x,dz=p.z-animal.position.z;
    if(p.y>lake.floor+32||dx*dx+dz*dz>26*26)travel+=dt*.141;
    animal.position.set(x+r*cos(travel),lake.floor,z+r*sin(travel));
    animal.rotation.y=-travel;
    animal.visible=animal.position.distanceToSquared(p)<112*112;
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
function penguin(g){
  const coat=0x202b40,bib=0xfaf5e8,beak=0xf5a938;
  const bird=new Figure(g);
  // Share the belly seam with the back so the white bib stays readable
  // from the side without a second shell showing through the shoulders.
  const torso=[[-1.143,.006,.073,.085,.012],[-.865,-.131,.134,.293,-.061],
    [-.46,-.296,.286,.593,-.011],[.073,-.35,.319,.682,.006],
    [.349,-.302,.268,.525,.04],[.532,-.128,.232,.37,-.033],
    [.685,-.101,.409,.477,-.036],[.846,-.06,.407,.436,-.031],[.984,.084,.25,.215,.115]];
  let previous;
  for(const [z,lo,hi,w,line] of torso){
    const r=w*.5;
    const ring=[[-r*.46,lo],[-r*.88,(lo+line)/2],[-r,line],[-r*.88,(hi+line)/2],
      [-r*.46,hi],[r*.46,hi],[r*.88,(hi+line)/2],[r,line],[r*.88,(lo+line)/2],[r*.46,lo]]
      .map(([x,y])=>[x,y,z]);
    if(previous){
      for(let j=0;j<10;j++){
        const k=(j+1)%10;
        const belly=(j<2||j>6)&&z<.61&&z>-.86;
        cloth(bird,belly?bib:coat,previous[j],ring[j],ring[k],previous[k]);
      }
    }else for(let j=1;j<9;j++)bird.tri(coat,ring[0],ring[j],ring[j+1]);
    previous=ring;
  }
  for(let j=1;j<9;j++)bird.tri(coat,previous[0],previous[j+1],previous[j]);
  bird.outline(beak,[[.906,.079,.219,.178],[1.005,.082,.205,.173],[1.301,.042,.096,.03]]);
  const wings=[];
  for(const s of sides){
    bird.rod(beak,[.105*s,.064,.53],[.219*s,.064,.619],.1,.094,8);
    bird.rod(bib,[.167*s,.181,.748],[.219*s,.181,.748],.077,.058,9);
    bird.eye(s,.226,.188,.772,.029);
    bird.rod(beak,[.127*s,-.098,-.706],[.164*s,-.131,-1.083],.05,.08,5);
    const wing=node(g,'Flipper',s*.26,.003,.211);
    const paddle=new Figure(wing);
    paddle.form(coat,0,0,0,[[-.73,.048,.063,-.444],[-.415,.064,.245,-.178],
      [-.142,.083,.254,-.056],[.055,.105,.205]],.28);
    paddle.finish();wings.push({wing,s});
  }
  bird.finish();
  return t=>{
    const stroke=sin(6.3*t)*(.54+.46*sin(t*2.04));
    for(const {wing,s} of wings)wing.rotation.set(.19-.23*stroke,0,s*(1.48+.91*stroke),'ZXY');
  };
}

// Each path has a home depth. A nearby sub or coaster pushes swimmers
// off that path. The offset decays more slowly than the escape stroke.
export const seaCast=[whale,manatee,turtle,grouper,penguin,diver];
export function oceanLife(root){
  const flows=[],whales=[];
  // A yaw-aligned wake, wide enough for the paddling fins and sweeping
  // flukes. Choose the passing side from home depth so it stays stable
  // even when a swimmer and the whale are bobbing at the same depth.
  function clearWhales(p,home,span,height){
    for(const w of whales){
      const dx=p.x-w.position.x,dz=p.z-w.position.z,s=w.scale.x;
      if(dx*dx+dz*dz>(17*s+span+12)**2)continue;
      const x=Math.abs(dx*w.cos-dz*w.sin),z=dx*w.sin+dz*w.cos;
      const gap=Math.min(
        Math.max(x-3.26*s,z-9.58*s,-8.9*s-z),
        Math.max(x-6.48*s,z-3.35*s,-3.64*s-z),
        Math.max(x-5.24*s,z+7.8*s,-14.54*s-z)
      )-span;
      if(gap>=12)continue;
      const side=home>-22?1:-1;
      const room=(4.36+.89*T.MathUtils.smoothstep(-z/s,6,9))*s+height+.45;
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
  cruise('Blue whale',whale,37,-28,81,40,14,2.38,.146,1,25);
  cruise('Fin whale',whale,112,-29,-70,53,12,2.76,.103,2,27);
  cruise('Blue whale',whale,-51,-32,-7,13,51,2.24,.135,5,24);
  cruise('Manatee',manatee,106,-29,20,15,10,1.44,.144,8,8.3);
  cruise('Manatee calf',manatee,106,-30.4,20,12,7.15,.929,.144,7.88,7.8);
  cruise('Manatee',manatee,132,-24,17,8,16,1.26,.125,12,8.1);
  for(const [i,p] of [[109,-28,12],[43,-34,32],[81,-24,-22],[9,-27,38],[131,-35,39],
    [15,-34,-27],[59,-31,-45],[93,-21,27],[134,-36,-34],[22,-29,102]].entries())
    cruise('Green turtle',turtle,...p,8,7,1.45+i%3*.39,.24,i,8);
  for(const [k,p] of [[99,-41,23],[38,-28,-23],[51,-25,21],[61,-30,-38],[8,-33,58],[125,-44,-4],[54,-45,-6],[87,-27,48],[91,-37,-54],[10,-42,-33],[-25,-28,12],[156,-35,44]].entries())
    cruise('Striped grouper',grouper,...p,10,6,1.79+(k%3)*.36,.32,k,10);
  for(const [i,p] of [[75,-26,0],[76,-43,-10],[21,-44,12],[57,-29,59],
    [69,-48,-24],[89,-41,-16],[51,-33,17],[90,-23,27],[98,-28,-2],[49,-38,36],[108,-37,-59]].entries())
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
