import * as T from '../vendor/three.module.min.js';
import { Figure } from './menagerie.js?v=31';

// Body shells share the same axles, propellers and dive planes.
const steel=0x879aa6,bright=0xe8eeeb,tin=0xbdc8cc,ruby=0xc4553f,
  warm=0xffedc1,slate=0x354558,red=0xd04a37,white=0xfff4da;

// Glass and framing share edges at every change in slope. Rows specify
// height, width, depth and fore/aft centre along the cabin.
const glazing=new T.MeshPhongMaterial({color:0x99dcfb,transparent:true,opacity:.19,
  specular:0xd8f5ff,shininess:55,depthWrite:false});
export function cabin(frame,rows,cut,post,centre,panes=2){
  const glass=new Figure(frame.parent);
  let lower;
  for(const [y,w,d,z] of rows){
    const x=w/2,b=d/2,l=x*(1-cut),k=b*(1-cut);
    const trim=Math.min(.042,x*.069),ring=[],ink=[];
    const add=(u,v,color)=>{ring.push([u,y,z+v]);ink.push(color);};
    for(const sign of [-1,1]){
      add(sign*(l-trim),-sign*b,null);
      add(sign*l,-sign*b,post);
      add(sign*(l+trim*.67),-sign*(b-trim*b/x*.67),post);
      add(sign*x,-sign*k,null);
      for(let j=1;j<panes;j++){
        const a=k*(2*j/panes-1);
        add(sign*x,sign*(a-trim),null);
        add(sign*x,sign*(a+trim),centre);
      }
    }
    if(lower)for(let i=0;i<ring.length;i++){
      const j=(i+1)%ring.length,m=ink[j]===null?glass:frame;
      m.tri(ink[j]??0xffffff,lower[i],ring[i],ring[j]);
      m.tri(ink[j]??0xffffff,lower[i],ring[j],lower[j]);
    }
    lower=ring;
  }
  glass.finish();
  const pane=frame.parent.children.at(-1);
  pane.name='Cabin glass';pane.material=glazing;
  return pane;
}

export const bearCoats=[0xab6943,0xf2e5ce,0x58382e,0xe3a357,0x836766];

// One seated bear, facing -Z. Fur is a separate, white mesh so each copy
// can be tinted without changing the eyes, muzzle, uniform or steering wheel.
export function driver(){
  const rig=new T.Group(),head=new Figure(rig),detail=new Figure(rig);
  const fur=0xffffff,ink=0x251c23,cream=0xffd6a0;
  rig.name='Bear driver';
  head.form(fur,0,0,0,[[.216,.47,.4],[.342,.76,.576],[.61,.799,.659],
    [.795,.63,.505],[.866,.398,.319]],.52);
  detail.rod(cream,[0,.422,-.246],[0,.417,-.428],.202,.16,10);
  detail.rod(ink,[0,.492,-.421],[0,.501,-.481],.087,.061,8);
  detail.form(red,0,0,.076,[[-.276,.66,.44],[.077,.75,.486],[.285,.422,.369]],.44);
  detail.rod(white,[0,.157,.052],[0,.222,.052],.31,.29,10);
  for(const s of [-1,1]){
    head.rod(fur,[s*.316,.751,.039],[s*.335,.778,-.099],.165,.14,10);
    detail.rod(0xe0a181,[s*.335,.778,-.098],[s*.339,.782,-.115],.089,.083,8);
    detail.rod(ink,[s*.183,.579,-.291],[s*.193,.578,-.333],.051,.048,8);
    detail.rod(white,[s*.188,.59,-.333],[s*.188,.59,-.344],.016,.015,5);
    detail.rod(red,[s*.279,.02,.065],[s*.352,.065,-.519],.151,.107,8);
    head.rod(fur,[s*.352,.065,-.482],[s*.338,.116,-.67],.107,.104,8);
    detail.rod(slate,[0,.08,-.625],[s*.345,.142,-.61],.031,.033,6);
  }
  const wheel=a=>[.347*Math.cos(a),.08+.256*Math.sin(a),-.625-.173*Math.sin(a)];
  for(let i=0;i<12;i++)detail.rod(ink,wheel(i*Math.PI/6),wheel((i+1)*Math.PI/6),.042,.042,5);
  detail.rod(slate,[0,.08,-.636],[0,.01,-.91],.076,.048,8);
  head.smooth=true;head.finish();
  detail.finish();
  return rig;
}

// Both belts share a single instanced strip of moving pads. Distance is
// measured along two straights and two semicircles, including in reverse.
export function caterpillars(parent){
  const frame=new T.Group();parent.add(frame);frame.name='Comet tracks';
  const m=new Figure(frame),tyre=0x17273b;
  const r=.35,axle=.827,span=2*axle,arc=Math.PI*r,lap=2*(span+arc),count=32;
  const pos=new T.Object3D(),phase=[0,0];
  const pads=new T.InstancedMesh(new T.BoxGeometry(.354,.052,.108),
    new T.MeshLambertMaterial({color:0x405168}),count*2);
  pads.instanceMatrix.setUsage(T.DynamicDrawUsage);
  pads.frustumCulled=false;frame.add(pads);
  for(const s of [-1,1]){
    const section=(x,radius)=>{
      const points=[];
      for(const end of [-1,1])for(let i=0;i<=12;i++){
        const a=i*Math.PI/12;
        points.push([x*s,end*radius*Math.cos(a),end*(axle+radius*Math.sin(a))]);
      }
      return points;
    };
    const rim=section(.989,r);
    m.join(tyre,section(.675,r),rim);
    m.join(tyre,rim,section(.989,r-.073));
    m.join(slate,section(.989,r-.073),section(.943,r-.073));
    m.block(tyre,s*.806,0,0,.262,.539,1.715,.24);
    for(const z of [-axle,-axle/3,axle/3,axle]){
      for(const [x,u,c] of [[.948,.275,tyre],[.969,.215,white],[.98,.159,red],[.996,.068,steel]])
        m.rod(c,[s*(x-(c===tyre?.28:.024)),0,z],[s*x,0,z],u,u,12);
    }
  }
  m.finish();
  return (dt,amount,speed,steer)=>{
    frame.position.y=.376+.165*amount;
    frame.scale.set(1-.16*amount,1-.32*amount,1-.13*amount);
    for(let i=0;i<2;i++){
      const s=i?1:-1;
      phase[i]=(phase[i]+dt*speed*(1-steer*s*.19)*(1-amount)+lap)%lap;
      for(let j=0;j<count;j++){
        const d=(phase[i]+j*lap/count)%lap,side=d<span+arc?1:-1;
        const t=d%(span+arc),a=Math.max(0,t-span)/r;
        const z=t<span?t-axle:axle+r*Math.sin(a);
        pos.position.set(s*.832,-side*r*Math.cos(a),side*z);
        pos.rotation.x=-a;
        pos.updateMatrix();pads.setMatrixAt(i*count+j,pos.matrix);
      }
    }
    pads.instanceMatrix.needsUpdate=true;
  };
}

export function comet(parent) {
  const m=new Figure(parent);
  m.outline(white,[[-1.617,.625,.797,.202],[-1.212,.397,1.071,1.021,red],
    [-.724,.296,1.143,1.534],[.526,.27,1.226,1.626],[.791,.28,1.178,1.556,red],
    [1.187,.309,1.087,1.344],[1.347,.379,1.003,1.174,red]],.49);
  cabin(m,[[1.06,1.296,1.771,.006],[1.371,1.162,1.402,.006],[1.588,.856,1.072,.006],
    [1.721,.448,.695,.006]],.46,white,white);
  m.form(white,0,1.721,.006,[[0,.448,.695],[.028,.362,.587]],.46);
  for(const s of [-1,1]){
    const x=.726*s;
    m.rod(white,[x,.703,-1.121],[x,.703,1.047],.174,.239,12);
    m.rod(red,[x,.703,-1.344],[x,.703,-1.106],.023,.181,12);
    m.form(red,x,.571,.857,[[0,.27,1.48],[.41,.21,1.134,.088],[.958,.156,.478,.352],[1.139,.116,.281,.433,0,white]]);
    m.rod(red,[x,.698,.957],[x,.698,1.284],.243,.186,14);
    m.rod(slate,[x,.698,1.28],[x,.698,1.333],.169,.176,14);
    m.rod(warm,[x,.698,1.331],[x,.698,1.36],.115,.108,14);
    m.rod(red,[.854*s,.796,-.632],[.899*s,.737,.586],.051);
  }
  for(const [r,z,c] of [[.45,1.36,slate],[.383,1.389,tin],[.313,1.424,red],[.266,1.44,slate],[.176,1.448,0xf49338],[.11,1.465,warm]])
    m.rod(c,[0,.697,z-.15],[0,.697,z],r,r,18);
  m.finish();
}

// Silver bubble car. The whole nose is one door with a sloping windscreen.
// +Z is aft. Both bumpers wrap back to meet the curved body.
export function isetta(parent){
  const f=new Figure(parent),silver=0xb9c3cb,sky=0xd4dce2,pearl=0xeaf1f1,trim=0x3c5b70;
  f.form(silver,0,0,0,[
    [.288,1.06,2.16,-.046],[.421,1.349,2.608,-.021],[.75,1.546,2.676,-.024],
    [.974,1.629,2.55,-.031],[1.146,1.549,2.343,-.028],[1.2,1.48,2.263,-.038]
  ],.398);
  f.form(pearl,0,1.159,0,[[0,1.58,2.347,-.04],[.06,1.557,2.34,-.04]],.392);
  cabin(f,[[1.219,1.556,2.325,-.039],[1.593,1.459,1.877,-.018],[1.731,1.285,1.6,-.043]],
    .396,pearl,pearl);
  f.form(sky,0,1.731,-.044,[[0,1.385,1.742],[.082,1.29,1.578],[.139,.988,1.242]],.446);
  f.block(trim,0,1.871,-.03,.953,.039,.976,.27);
  f.form(sky,0,0,0,[[.474,1.113,.206,-1.307],[.763,1.238,.277,-1.26],
    [1.025,1.138,.241,-1.206],[1.211,1.011,.191,-1.129]],.37);
  f.box(slate,0,.666,-1.416,.573,.164,.029);
  f.box(bright,0,.671,-1.435,.397,.071,.019);
  f.rod(bright,[-.145,1.048,-1.326],[.145,1.048,-1.326],.019);
  for(const s of [-1,1]){
    // A rolled front wing follows the tyre, leaving the wheel face exposed.
    f.form(silver,s*.726,0,-.768,[[.749,.479,.835],[.818,.473,.749],[.925,.334,.543],[.969,.18,.276]],.49);
    for(let i=0;i<10;i++){
      const arch=a=>[s*.918,.379+.433*Math.sin(a),-.751+.452*Math.cos(a)];
      const a=i*Math.PI/10,b=(i+1)*Math.PI/10;
      f.rod(silver,arch(a),arch(b),.061,.061,8);
      const u=arch(a),v=arch(b),inside=p=>[s*.625,p[1],p[2]];
      f.tri(silver,u,v,inside(v));f.tri(silver,u,inside(v),inside(u));
    }
    f.rod(steel,[s*.714,1.059,-.646],[s*.909,1.068,-.946],.097,.153,12);
    f.rod(bright,[s*.911,1.068,-.928],[s*.911,1.068,-.997],.164,.147,14);
    f.rod(warm,[s*.911,1.068,-.999],[s*.911,1.068,-1.045],.127,.089,14);
    f.rod(steel,[s*.746,1.207,-.595],[s*.913,1.422,-.659],.02);
    f.rod(pearl,[s*.913,1.422,-.662],[s*.913,1.422,-.603],.074,.066,10);
    for(const k of [-1,1]){
      f.rod(bright,[0,.428,k*1.397-.048],[s*.645,.428,k*1.397-.048],.051);
      f.rod(bright,[s*.645,.428,k*1.397-.048],[s*.815,.43,k*1.141-.044],.051);
      f.rod(steel,[s*.404,.424,k*1.383-.048],[s*.404,.424,k*1.16-.048],.04);
    }
    f.rod(bright,[s*.489,1.18,-1.234],[s*.604,.751,-1.342],.018);
    f.rod(bright,[s*.604,.751,-1.342],[s*.549,.449,-1.373],.018);
    f.block(pearl,s*.625,.736,1.187,.196,.251,.163,.45);
    f.block(ruby,s*.625,.747,1.262,.134,.168,.068,.38);
    f.rod(bright,[s*.481,1.232,-1.226],[s*.012,1.268,-1.198],.016);
    f.rod(slate,[s*.028,1.229,-1.229],[s*.297,1.29,-1.19],.012);
    for(let j=0;j<3;j++)f.box(trim,.226*s,.904+.058*j,1.261-j*.022,.31,.023,.033);
  }
  f.block(slate,0,.62,1.321,.515,.196,.023);
  f.box(white,0,.624,1.34,.32,.062,.024);
  f.finish();
  parent.children.at(-1).material=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,
    specular:0x56616a,shininess:32});
}
