import {softenCoat} from './coat.js?v=42.5';
import * as T from '../vendor/three.module.min.js';
import { Figure } from './menagerie.js?v=43.6';

const {lerp}=T.MathUtils;
const {sin,cos,PI}=Math;
const white=0xfff9e9, black=0x282536, pink=0xdd8577;
export const coats=[
  ['Ginger tabby',0xb59979,0x6e4b37,white],
  ['Tuxedo',black,0x403c50,white],
  ['Calico',white,0x96694c,black],
  ['Silver tabby',0x96a3af,0x4c5368,white],
  ['Siamese',0xefd4ac,0x46303a,0x46303a]
];

export function joint(parent,x=0,y=0,z=0){
  const g=new T.Group();
  g.position.set(x,y,z);parent.add(g);return g;
}
// Compact faces for the divers, stage performers and coaster riders. Local +Z is forward.
export function catHead(body,index,y,z){
  const [,fur,mark]=coats[index];
  const tabby=index===0||index===3,point=index===4,patch=index===2;
  const head=joint(body,0,y,z),face=new Figure(head);
  const eyes=joint(head,0,.014,.195),pupils=new Figure(eyes);
  face.plumage(point?mark:fur,[
    [-.226,.014,.086,.084],[-.147,.01,.184,.15],[-.022,0,.226,.181],
    [.102,-.012,.201,.157],[.17,-.025,.149,.119],[.198,-.04,.085,.081]
  ],false,10);
  for(const s of [-1,1]){
    const ear=point?mark:patch?(s<0?black:mark):tabby?mark:fur;
    face.form(ear,s*.147,.088,-.049,[[0,.178,.192],[.095,.153,.099,.018],[.25,.02,.025,.015,s*.057]],.1);
    face.tri(pink,[s*.1,.155,.034],[s*.2,.153,.034],[s*.199,.3,-.008]);
    pupils.rod(0x181620,[s*.101,0,-.021],[s*.101,0,.013],.028,.028,10);
    pupils.rod(white,[s*.101-.008,.009,.012],[s*.101-.008,.009,.016],.008,.008,7);
    face.plumage(point?0x715450:white,[[.143,-.075,.051,.042,s*.049],
      [.206,-.079,.056,.045,s*.047],[.236,-.083,.029,.024,s*.036]],false,8);
    for(const y of [-.06,-.092])face.rod(0xf9e7cb,[s*.078,y,.221],[s*.299,y*1.63,.18],.006,.002);
  }
  face.tri(pink,[-.039,-.047,.241],[.039,-.047,.241],[0,-.082,.244]);
  if(tabby)for(const s of [-1,0,1]){
    const x=s*.05;
    // Follow the rounded forehead from crown to brow.
    const tip=[x,s?.079:.054,s?.159:.182];
    const left=[x-.014,.141,.102],right=[x+.014,.141,.102];
    face.tri(mark,[x-.019,.174,-.022],[x+.019,.174,-.022],right);
    face.tri(mark,[x-.019,.174,-.022],right,left);
    face.tri(mark,left,right,tip);
  }
  face.finish();pupils.finish();
  return {head,eyes};
}

// Sweep cross sections perpendicular to the curl. A hemispherical cap
// keeps the end round even when viewed head-on from the chase camera.
export function catTail(body,index){
  const [,fur,mark]=coats[index],point=index===4;
  const tail=joint(body,0,.101,-.47),f=new Figure(tail);
  const path=new T.CatmullRomCurve3([[0,0,0],[0,.176,-.165],[.018,.5,-.221],
    [.063,.73,-.224],[.14,.88,-.2],[.245,.948,-.169]].map(v=>new T.Vector3(...v)));
  const frames=path.computeFrenetFrames(16,false);
  const base=point?mark:index===2?black:fur,tip=point?mark:white;
  const band=[base,base,base,base,mark,mark,base,base,base,mark,mark,base,base,mark,mark,tip,tip];
  let previous;
  function ring(i,r,extra,tint){
    const center=path.getPointAt(i/16).addScaledVector(frames.tangents[i],extra);
    const next=Array.from({length:10},(_,j)=>{
      const a=j*PI/5;
      return center.clone().addScaledVector(frames.normals[i],r*cos(a))
        .addScaledVector(frames.binormals[i],-r*sin(a)).toArray();
    });
    if(previous)f.join(tint,previous,next);
    previous=next;
  }
  for(let i=0;i<=16;i++)ring(i,.073-.019*i/16,0,band[i]);
  for(const a of [PI/6,PI/3])ring(16,.054*cos(a),.054*sin(a),tip);
  const end=path.getPointAt(1).addScaledVector(frames.tangents[16],.054).toArray();
  for(let j=0;j<10;j++)f.tri(tip,previous[j],end,previous[(j+1)%10]);
  f.smooth=true;f.finish();
  return tail;
}

export function kitten(parent,index){
  const [name,fur,mark,sock]=coats[index];
  const tabby=index===0||index===3,patch=index===2;
  const root=joint(parent),body=joint(root,0,.65,0);
  root.name=name;
  const rump=patch?black:fur;
  const ribs=new Figure(body);
  const profile=[[-.54,-.09,.14,.3],[-.42,-.21,.218,.445],[-.23,-.235,.23,.43],
    [.12,-.195,.205,.38],[.334,-.193,.264,.408],[.494,-.085,.322,.33]];
  const colors=tabby?[fur,fur,mark,fur,mark,fur]:patch?[white,black,white,mark,white,white]:[];
  const back=profile.map(([z,lo,hi,w],i)=>[z,lo,hi,w,colors[i]??fur]);
  // Insert narrow bands around the flanks, following the same cross sections.
  if(tabby)for(const i of [4,2]){
    const a=profile[i-1],b=profile[i];
    back.splice(i,0,[...a.map((v,k)=>lerp(v,b[k],.68)),fur]);
  }
  ribs.outline(rump,back,.43);
  ribs.form(fur,0,0,.36,[[.029,.36,.31],[.27,.31,.3,.071],[.38,.27,.26,.118]],.44);
  ribs.finish();
  const {head,eyes}=catHead(body,index,.362,.485);
  const legs=[];
  for(const front of [-1,1])for(const side of [-1,1]){
    const hip=joint(body,.121*side,-.031,.333*front);
    const paw=new Figure(hip),coat=patch&&side===front?mark:fur;
    const bend=front<0?-.066:.026;
    paw.form(coat,0,0,0,[[-.605,.102,.128,.01],[-.48,.088,.091,bend,0,sock],
      [-.36,.089,.098,bend],[-.21,.124,.144,-bend*.65],[-.075,.146,front<0?.24:.139],[.049,.103,.125,0,-side*.023]],.38);
    paw.block(sock,0,-.574,.049,.121,.091,.172,.37);
    paw.finish();legs.push({hip,sign:front*side,front});
  }
  const tail=catTail(body,index);
  softenCoat(root);
  return {root,body,tail,head,eyes,legs};
}

// The cars face -Z. Keep hips and paws fixed to the seat and safety bar
// while the passengers look around independently on bends and drops.
export function seatCats(cart,left,right){
  const riders=[left,right].map((index,i)=>{
    const [name,fur,mark,sock]=coats[index];
    const side=i?1:-1;
    const seat=joint(cart,side*.384);
    seat.name=name+' passenger';
    seat.rotation.y=PI;
    const cat=new Figure(seat);
    cat.form(fur,0,0,0,[[1.16,.46,.45,-.112],[1.36,.535,.52,-.118],
      [1.61,.435,.463,-.06,0,index===2?mark:fur],[1.83,.464,.41,.028],
      [2.009,.35,.34,.046]],.45);
    for(const s of [-1,1]){
      cat.block(index===2?black:fur,.197*s,1.394,-.04,.233,.354,.44,.45);
      cat.rod(index===2&&s>0?mark:fur,[s*.15,1.743,.071],[s*.159,1.702,.418],.11,.086,9);
      cat.block(sock,s*.159,1.679,.449,.191,.174,.241,.43);
    }
    if(index===1)cat.form(white,0,0,.24,[[1.62,.091,.095],[1.82,.218,.129,-.04],[1.98,.139,.108,-.062]],.39);
    cat.smooth=true;cat.finish();
    const {head,eyes}=catHead(seat,index,2.117,.122);
    head.scale.setScalar(1.08);softenCoat(seat);
    const phase=1.74*index+.52*side;
    return t=>{
      head.position.y=2.117+.015*sin(4.7*t+phase);
      head.rotation.set(-.086+.049*sin(2.8*t+phase),.145*sin(1.31*t+phase)+side*.049,.069*cos(2*t+phase));
      const blink=(t+phase+5)%(3.5+index*.37);
      eyes.scale.y=T.MathUtils.smoothstep(Math.abs(blink-.085),0,.078)*.94+.06;
    };
  });
  return t=>{for(const look of riders)look(t);};
}
