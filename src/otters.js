import * as T from '../vendor/three.module.min.js';
import { Figure } from './menagerie.js?v=54';
import { lake } from './track.js?v=13';

const {sin,cos}=Math;
const paw=0x503229,muzzle=0xefd2a0,ink=0x2c201e;
function joint(parent,x=0,y=0,z=0){
  const g=new T.Group();
  g.position.set(x,y,z);parent.add(g);return g;
}

// Two float on their backs and turn a scallop in their paws. The other
// three paddle with their chins above the water, steering with their tails.
export function otter(root,[x,z,rx,rz,speed,size,coat],i){
  const back=speed<0;
  const animal=joint(root),body=joint(animal),head=joint(body,0,.32,.87);
  animal.name=back?'Rafting otter':'Swimming otter';
  animal.scale.setScalar(size);
  const m=new Figure(body),f=new Figure(head);
  // A tapered, continuous pelt. The lighter belly follows the torso
  // all the way into the throat when an otter rolls onto its back.
  m.barrel(([z],u,v)=>back&&v<-.6&&z>-.84?0xc79e72:coat,[
    [-1.29,-.108,.162,.325],[-1.096,-.25,.27,.601],[-.831,-.342,.358,.787],
    [-.357,-.412,.404,.904],[.096,-.392,.428,.883],[.416,-.338,.463,.801],
    [.68,-.192,.509,.691],[.86,-.051,.534,.603],[1,.138,.496,.472]],14);
  f.face(([z],u,v)=>v>.53&&z>-.22?muzzle:coat,[
    [-.37,-.148,.177,.331],[-.243,-.231,.277,.557],[-.105,-.267,.32,.707],[.092,-.239,.306,.737],
    [.203,-.207,.266,.668],[.295,-.188,.221,.571],[.381,-.147,.159,.443],
    [.432,-.12,.102,.37],[.493,-.076,.066,.202]],12,
    {row:5,y:.079,h:.036,d:.031,rim:0x634434,pupil:.86});
  f.barrel(ink,[[.403,.011,.083,.153],[.481,.003,.103,.192],[.525,.026,.089,.141],[.537,.041,.067,.071]],10);
  const tail=joint(body,0,.035,-1.08),brush=new Figure(tail);
  brush.barrel(coat,[[-1.56,-.095,-.059,.041],[-1.41,-.109,-.031,.127],
    [-1.048,-.138,.011,.237],[-.722,-.162,.048,.29],[-.28,-.182,.149,.41],[.074,-.229,.204,.52]],10);
  const hands=joint(body,0,.34,.34);
  const limbs=[];
  for(const s of [-1,1]){
    f.upright(coat,[[.063,-.097,.097,.074,.274*s],[.149,-.093,.097,.07,.313*s],
      [.212,-.089,.081,.064,.332*s],[.248,-.105,.041,.032,.338*s]],9);
    f.rod(paw,[s*.339,.166,-.067],[s*.36,.174,-.031],.056,.047);
    f.barrel(muzzle,[[.26,-.17,.034,.277,s*.101],[.384,-.16,.043,.29,s*.113],
      [.466,-.128,.037,.227,s*.103],[.512,-.084,.008,.144,s*.083]],10);
    for(let j=-1;j<=1;j++)f.rod(muzzle,[s*.166,-.058+j*.023,.466],[s*.495,-.069+j*.077,.395],.007,.003,4);
    const hind=joint(body,s*.27,-.05,-.88),web=new Figure(hind);
    web.barrel(([z])=>z<-.316?paw:coat,[[-.686,-.013,.043,.11,s*.241],[-.628,-.044,.071,.248,s*.239],
      [-.49,-.059,.079,.298,s*.22],[-.336,-.072,.088,.227,s*.183],[-.265,-.103,.112,.231,s*.162],
      [-.139,-.126,.152,.304,s*.086],[.073,-.138,.148,.323,0]],10);
    const arm=back?joint(hands,s*.31,-.075,.06):joint(body,s*.31,.09,.5);
    const a=new Figure(arm);
    if(back){
      a.sweep(([[,y]])=>y>.284?paw:coat,[[0,-.036,0,.119],[s*.028,.154,-.033,.12],
        [s*.009,.269,-.088,.102],[-s*.051,.348,-.113,.093],[-s*.147,.39,-.14,.092],[-s*.205,.4,-.15,.049]],8);
    }else{
      a.sweep(([[,,z]])=>z<-.209?paw:coat,[[0,0,0,.139],[s*.127,-.158,-.105,.123],
        [s*.182,-.231,-.193,.094],[s*.197,-.28,-.273,.098],[s*.21,-.319,-.407,.092],[s*.222,-.345,-.493,.036]],8);
    }
    web.finish();a.finish();limbs.push({s,hind,arm});
  }
  if(back){
    const shell=new Figure(hands);
    for(let j=-3;j<=3;j++){
      const a=j*.306;
      shell.rod(j%2?0xe87e52:0xffbe79,[0,.18,-.12],[.279*sin(a),.237+.28*cos(a),-.14],.022,.071);
    }
    shell.finish();
  }
  m.finish();f.finish();brush.finish();
  let ox=0,oz=0;
  return (t,dt,visitor)=>{
    const a=t*speed+i*1.91,beat=t*(back?2.1:4.9)+i*2.84;
    const px=x+rx*cos(a),pz=z+rz*sin(a);
    const dx=px-visitor.x,dz=pz-visitor.z,d=Math.hypot(dx,dz,lake.level-visitor.y);
    const push=Math.max(0,4.1-d)/Math.max(.1,d),ease=1-Math.exp(-dt*(push?5:1.7));
    ox+=(push*dx-ox)*ease;oz+=(push*dz-oz)*ease;
    animal.position.set(px+ox,lake.level+.034*sin(beat)+.038*sin(a*4),pz+oz);
    animal.rotation.y=Math.atan2(-rx*sin(a),rz*cos(a));
    body.rotation.set(-.033*cos(beat),.083*sin(beat*.51),.088*sin(beat*.72));
    // While rafting, the crown rests towards the water, the chin
    // points towards the chest and the gaze follows the scallop.
    if(back)head.rotation.set(-1.94+.092*sin(beat*.76),.19*cos(beat*.43),Math.PI);
    else head.rotation.set(-.05+.105*sin(beat*.76),.36*cos(beat*.43),0);
    hands.rotation.x=.21*sin(beat);
    tail.rotation.set(.17*sin(beat+.92),.46*cos(beat-.66),0);
    for(const {s,hind,arm} of limbs){
      hind.rotation.x=(back?.64:0)+s*.43*sin(beat);
      if(!back)arm.rotation.set(s*.57*cos(beat),s*.41+.49*sin(beat),0);
    }
  };
}

export function otters(root){
  const swimmers=[
    [51,10,5.6,4.4,.45,1.21,0x855438],[56,21,3.8,2.1,-.23,1.32,0x75503a],
    [89,-4,6.2,5.2,.43,1.26,0x70402a],[89,21,3.11,2.72,-.25,1.29,0x905637],
    [93.5,9,4,3.5,.48,1.03,0x895531],
  ].map((p,i)=>otter(root,p,i));
  return (t,dt,p)=>{for(const swim of swimmers)swim(t,dt,p);};
}
