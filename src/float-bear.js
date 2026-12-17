// The ring, the coat and the limbs stay separate so the swimmer can
// turn, paddle and drift without changing the seated DJ or the road act.
import {Figure} from './menagerie.js?v=54';
import {bearFace} from './bear-shape.js';
import {Group} from '../vendor/three.module.min.js';

const sides=[-1,1],navy=0x20364c,gold=0xe6a84b;
const waist=1.205;
function part(parent,x,y,z){
  const g=new Group();
  g.position.set(x,y,z);parent.add(g);return g;
}

// Share normals across the red and ivory panels. Double the seam vertices
// only at paint boundaries, preserving the crisp edge between the bands.
function lifeRing(body){
  const n=40,m=10,tau=2*Math.PI;
  const ends=[];
  for(let i=0;i<8;i++){
    const offset=body.xyz.length/3;
    body.surface(i%2?0xe8364e:0xfff7e7,m,[0,1,2,3,4,5],(j,u,v)=>{
      const a=(5*i+j-2.5)*tau/n,r=.947+.332*u;
      return [r*Math.sin(a),waist+.332*v,r*Math.cos(a)];
    },[]);
    ends.push(offset);
  }
  body.shapeNormals=({normal})=>{
    for(let i=0;i<8;i++)for(let k=0;k<m;k++){
      const a=ends[i]+k,b=ends[(i+7)%8]+5*m+k;
      const x=normal.getX(a)+normal.getX(b),y=normal.getY(a)+normal.getY(b),z=normal.getZ(a)+normal.getZ(b);
      const r=1/Math.hypot(x,y,z);
      normal.setXYZ(a,x*r,y*r,z*r);normal.setXYZ(b,x*r,y*r,z*r);
    }
  };
}

function hindPaw(bear,s,fur){
  const hip=part(bear,s*.268,0,0),leg=new Figure(hip);
  hip.name='Paddling leg';
  leg.upright(([y])=>y<.046?0xd4c5b5:fur,[
    [0,.094,.119,.196],[.046,.109,.158,.252],
    [.124,.082,.169,.243],[.195,.011,.157,.198],
    [.254,-.049,.138,.155],[.375,-.06,.158,.199],
    [.528,-.032,.197,.251],[.7,.002,.254,.306],
    [.877,-.009,.267,.337,-s*.025],[1.048,-.048,.231,.279,-s*.058],
    [1.165,-.052,.158,.212,-s*.082]
  ],10,[0]);
  for(let j=-1;j<=1;j++){
    const z=.329-.031*j*j;
    leg.barrel(0x50433a,[[z-.029,.037,.112,.043,.078*j],
      [z+.029,.025,.072,.032,.084*j],[z+.047,.018,.034,.01,.084*j]],5,[1]);
  }
  leg.finish();
  return {s,hip};
}

function forePaw(bear,s,fur){
  const shoulder=part(bear,s*.455,1.984,0),arm=new Figure(shoulder);
  shoulder.name='Resting paw';
  // Roll the underside of the elbow into the wrist. Cross sections start
  // almost horizontal and turn to face forwards at the pads.
  const rows=[
    [.369,.938,-.043,.085,.125,.04],[.47,.89,-.062,.182,.2,.12],
    [.549,.801,-.06,.204,.242,.23],[.642,.675,-.036,.205,.231,.39],
    [.715,.579,.039,.194,.206,.68],[.755,.517,.153,.175,.186,1.035],
    [.788,.484,.294,.148,.153,1.35],[.815,.466,.451,.133,.139,1.46],
    [.821,.45,.552,.137,.135,1.49],[.807,.426,.638,.152,.119,1.36],
    [.79,.391,.714,.143,.101,1.18],[.778,.349,.781,.113,.075,1.06],
    [.771,.318,.816,.066,.039,.912]
  ];
  arm.surface(([x,y])=>y<.371?0xf4ecdf:fur,10,rows,([x,h,z,w,r,a],u,v)=>{
    const px=x+s*w*u,pz=z-r*v*Math.cos(a);
    const d=Math.hypot(px,pz)-.947;
    const top=Math.sqrt(Math.max(0,.332**2-d*d));
    const py=Math.max(top+.009+.018*Math.abs(z-.526)+.035*Math.max(0,z-.6),h-r*v*Math.sin(a));
    return [s*(px-.455),py+waist-1.984,pz];
  });
  for(let j=-1;j<=1;j++){
    const x=.319*s+j*.069,lift=.026-.021*j*s;
    arm.barrel(0x514b47,[[.753,-.464+lift,-.412+lift,.046,x],
      [.828-.016*j*j,-.487+lift,-.439+lift,.039,x],
      [.859-.02*j*j,-.508+lift,-.493+lift,.012,x]],5,[1]);
  }
  arm.finish();
  return {s,shoulder};
}

export function floatBear(parent,fur,blue){
  const bear=part(parent,0,-waist,0),torso=new Figure(bear);
  torso.upright(fur,[
    [.521,-.104,.213,.228],[.581,-.103,.394,.402],[.752,-.052,.509,.509],
    [.963,-.026,.565,.555],[1.169,.005,.588,.596],[1.346,.009,.581,.594],
    [1.558,.013,.555,.565],[1.776,.002,.541,.531],[1.945,-.012,.52,.489],
    [2.063,-.006,.485,.445],[2.171,.049,.419,.398],
    [2.267,.114,.34,.342],[2.374,.185,.276,.27],[2.44,.204,.18,.201]
  ],16);
  torso.upright(fur,[[.69,-.504,.049,.069],[.755,-.555,.105,.118],
    [.834,-.558,.109,.118],[.923,-.518,.047,.057]],8);
  // The collar follows the sloped nape. Only the last courses turn gold.
  torso.upright(([y])=>y<2.137?gold:blue,[
    [2.075,.002,.476,.436],[2.09,.002,.495,.458],[2.121,.018,.481,.454],
    [2.14,.024,.472,.449],[2.152,.029,.466,.443],
    [2.216,.074,.425,.407],[2.231,.082,.402,.392],[2.236,.086,.353,.347]
  ],18,[]);
  torso.barrel(gold,[[.426,2.01,2.19,.151],[.469,2.004,2.197,.194],
    [.496,2.022,2.179,.158]],10,[1]);
  lifeRing(torso);torso.finish();
  const neck=part(bear,0,2.334,.246),head=new Figure(neck);
  neck.name='Floating head';
  bearFace(head,head,fur,'polar',{y:.053,z:.018,scale:1.073});
  // Keep the original little hat. Revolve the crown, binding and brim
  // together so neither a disc nor a ribbon cuts into a moving ear.
  head.upright(([y])=>y>.389&&y<.463?blue:navy,[
    [.311,.005,.142,.128],[.324,.005,.196,.174],
    [.35,.005,.197,.178],[.365,.005,.141,.131],
    [.392,.005,.144,.132],[.449,.005,.152,.14],
    [.468,.005,.15,.136],[.581,.005,.17,.157],
    [.615,.005,.149,.137]
  ],16,[1]);
  head.finish();
  const arms=sides.map(s=>forePaw(bear,s,fur)),legs=sides.map(s=>hindPaw(bear,s,fur));
  return t=>{
    neck.rotation.set(.107+.055*Math.cos(2.6*t),.32*Math.cos(1.3*t),.063*Math.sin(1.6*t));
    for(const {s,shoulder} of arms){
      // Counter the forearm swing at the point where it rests on the tube.
      const swing=.064*s*Math.sin(2*t);
      shoulder.rotation.x=swing;
      shoulder.position.y=1.984+.542*Math.sin(swing);
      shoulder.position.z=.46*Math.sin(swing);
    }
    for(const {s,hip} of legs){
      const angle=-.29+s*.36*Math.sin(3.41*t);
      hip.rotation.x=angle;
      hip.position.set(.268*s,.81*(1-Math.cos(angle)),-.81*Math.sin(angle));
    }
  };
}
