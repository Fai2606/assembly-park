import * as T from '../vendor/three.module.min.js';
import { Figure } from './menagerie.js?v=43.6';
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
  m.outline(coat,[[-1.26,-.14,.21,.4],[-.94,-.38,.37,.83],[-.37,-.46,.43,1],
    [.2,-.43,.44,.97],[.74,-.26,.55,.76],[1,.11,.57,.56]],.52);
  if(back)m.outline(0xc79e72,[[-.63,.31,.43,.25],[.12,.35,.47,.64],[.67,.33,.568,.55],[.92,.27,.52,.29]],.46);
  f.outline(coat,[[-.4,-.21,.24,.54],[-.19,-.31,.4,.83],[.16,-.29,.36,.86],
    [.38,-.21,.21,.71],[.5,-.17,.07,.53]],.56);
  f.outline(muzzle,[[-.08,-.335,-.2,.45],[.27,-.318,-.08,.71],[.46,-.23,.063,.63],[.565,-.14,.06,.4]],.51);
  f.block(ink,0,.057,.547,.205,.118,.107,.61);
  const tail=joint(body,0,.035,-1.08),brush=new Figure(tail);
  brush.outline(coat,[[-1.55,-.11,-.08,.04],[-1.23,-.13,-.016,.19],[-.55,-.18,.06,.36],[0,-.24,.2,.57]],.51);
  const hands=joint(body,0,.34,.34);
  const limbs=[];
  for(const s of [-1,1]){
    f.rod(coat,[s*.33,.19,-.14],[s*.465,.218,-.14],.117,.085,9);
    f.rod(paw,[s*.41,.205,-.087],[s*.466,.21,-.085],.065,.057);
    f.rod(ink,[s*.244,.127,.34],[s*.255,.138,.397],.048,.049,8);
    for(let j=-1;j<2;j++)f.rod(muzzle,[s*.2,-.073+j*.042,.523],[s*.561,-.09+j*.099,.435],.01,.004,4);
    const hind=joint(body,s*.27,-.05,-.88),web=new Figure(hind);
    web.rod(coat,[0,0,0],[s*.18,0,-.29],.155,.114);
    web.block(paw,s*.21,.01,-.434,.26,.116,.43,.63);
    const arm=back?joint(hands,s*.31,-.075,.06):joint(body,s*.31,.09,.5);
    const a=new Figure(arm);
    if(back){
      a.rod(coat,[0,0,0],[s*.007,.3,-.11],.13,.114);
      a.rod(paw,[s*.007,.3,-.11],[-s*.19,.397,-.158],.113,.09);
    }else{
      a.rod(coat,[0,0,0],[s*.2,-.24,-.21],.126,.103);
      a.rod(paw,[s*.2,-.24,-.21],[s*.22,-.33,-.474],.11,.077);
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
