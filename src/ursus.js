import {softenCoat} from './coat.js?v=42.5';
import * as T from '../vendor/three.module.min.js';
import {Figure} from './menagerie.js?v=43.6';

const dark=0x241c1b,red=0xb82f30;
// Both the driver and the walker have the same skull and long muzzle.
export function bearHead(f,d,fur,z=0,y=0,scale=1){
  const k=Math.abs(scale),p=(x,h,v)=>[x*k,y+h*k,z+v*scale];
  const shape=(g,c,sections)=>g.plumage(c,sections.map(([v,h,a,b,x=0])=>
    [z+scale*v,y+k*h,k*a,k*b,k*x]));
  shape(f,fur,[[-.27,-.018,.14,.145],[-.12,.018,.234,.204],[.024,.028,.225,.2],
    [.15,.009,.192,.171],[.219,-.029,.145,.125],[.29,-.063,.12,.102]]);
  shape(d,0xb08258,[[.15,-.046,.127,.106],[.236,-.05,.143,.111],[.386,-.086,.11,.087],[.445,-.081,.088,.07]]);
  shape(d,dark,[[.378,-.061,.093,.047],[.439,-.053,.096,.055],[.468,-.052,.061,.038]]);
  d.rod(dark,p(-.08,-.127,.414),p(.08,-.127,.414),.008*k,.008*k);
  for(const s of [-1,1]){
    shape(f,fur,[[-.125,.166,.049,.05,.15*s],[-.083,.191,.066,.076,.162*s],[-.034,.187,.055,.06,.161*s]]);
    d.rod(0x503329,p(.163*s,.199,-.046),p(.168*s,.196,-.026),.044*k,.036*k,9);
    d.rod(dark,p(.13*s,.044,.154),p(.155*s,.039,.187),.021*k,.018*k,9);
    d.rod(dark,p(.091*s,-.104,.408),p(.063*s,-.131,.426),.008*k);
  }
}

function bearBack(hide){
  const f=new Figure(hide);
  // Heavy forequarters, a sloping back and low-set head.
  f.plumage(0xffffff,[[-.976,.722,.113,.163],[-.878,.731,.271,.324],[-.577,.764,.345,.377],
    [-.24,.748,.371,.402],[.12,.765,.397,.424],[.394,.853,.389,.453],
    [.561,.873,.35,.404],[.726,.92,.288,.302],[.851,.962,.218,.21]]);
  f.rod(0xe5d4b9,[0,.814,-.853],[0,.756,-1.007],.091,.054,8);
  return f.finish().children.at(-1);
}

function scarf(hide){
  const cloth=new Figure(hide);
  for(let j=0;j<3;j++)cloth.rod(j===1?0xffe4bb:red,[0,.906+j*.014,.642+j*.04],[0,.92+j*.014,.684+j*.04],.342-j*.014,.335-j*.016,16);
  cloth.form(red,-.196,.827,.795,[[-.25,.046,.045,.058],[-.036,.182,.096],[.047,.126,.113]],.44);
  // A folded kerchief is visible between the ears and the shoulders.
  const drape=(t,s)=>{
    const a=1.45*s*(1-t),z=.61-.71*t;
    // Follow the raised shoulders around either flank.
    const q=Math.min(1,t*1.9),ridge=Math.max(0,t-.31);
    return [(.37+.042*q)*Math.sin(a),.9-.195*ridge+(.397+.06*q-.071*ridge)*Math.cos(a),z];
  };
  for(let j=0;j<6;j++)for(let k=-5;k<5;k++){
    const a=j/6,b=a+1/6,c=j===4?0xf9ebbf:red;
    const v=k/5,w=(k+1)/5;
    cloth.tri(c,drape(a,v),drape(b,v),drape(a,w));
    cloth.tri(c,drape(b,v),drape(b,w),drape(a,w));
  }
  cloth.finish();
}

const size=1.21,bone=.334,hipY=.692,pawY=.099;
function pawShape(f,d,x,y,z){
  f.plumage(0xbfb1a5,[[y-.098,z+.062,.098,.155,x],[y-.063,z+.076,.116,.168,x],
    [y+.005,z+.042,.105,.144,x],[y+.075,z,.087,.091,x]],true,10);
  for(let k=-1;k<2;k++)d.rod(dark,[x+k*.048,y-.051,z+.207],[x+k*.048,y-.091,z+.27-.013*Math.abs(k)],.016,.004,5);
}
function walkingLeg(parent,s,fore,parts){
  const hip=new T.Group(),knee=new T.Group(),paw=new T.Group();
  parent.add(hip);hip.add(knee);knee.add(paw);
  hip.position.set(s*.207,hipY,fore?.471:-.543);
  knee.position.y=paw.position.y=-bone;
  const thigh=new Figure(hip),calf=new Figure(knee),foot=new Figure(paw),claws=new Figure(paw);
  thigh.plumage(0xffffff,[[-.431,0,.089,.09],[-.33,0,.112,.127],[-.178,0,.146,.18],
    [.005,0,.152,.185],[.117,0,.117,.146],[.183,0,.064,.094]],true,10);
  calf.plumage(0xffffff,[[-.375,0,.071,.078],[-.312,0,.09,.106],[-.209,fore?.017:-.03,.093,.116],
    [-.095,0,.109,.122],[.005,0,.115,.131],[.079,0,.072,.09]],true,10);
  pawShape(foot,claws,0,0,0);
  for(const f of [thigh,calf,foot])parts.push(f.finish().children.at(-1));
  claws.finish();
  return {hip,knee,paw,fore,phase:(s>0?0:Math.PI)+(fore?2.4:0)};
}

// Drive the ankles along the floor and solve back to fixed hips. A high
// swing folds the knee without hoisting the thigh through the back.
function stride(leg,phase,weight,jump,float,t){
  const a=phase+leg.phase,step=(a/(2*Math.PI))%1,lift=Math.max(0,-Math.sin(a));
  const reach=.28*weight*(step<.5?1-4*step:-Math.cos(2*Math.PI*(step-.5)))+
    (leg.fore?.055:-.055)-.17*float*Math.sin(1.6*t+leg.phase);
  const drop=hipY-pawY-.116*weight*lift*lift-.087*jump;
  const bend=(leg.fore?1:-1)*Math.acos(Math.min(1,Math.hypot(reach,drop)/(2*bone)));
  const aim=-Math.atan2(reach,drop);
  leg.hip.rotation.x=aim+bend;
  leg.knee.rotation.x=-2*bend;
  leg.paw.rotation.x=-aim+bend+.31*lift*weight*Math.cos(a)+.18*jump;
}

export function pedestrianBear(){
  const root=new T.Group(),hide=new T.Group(),chin=new T.Group();
  root.name='The motorist';root.visible=false;root.scale.setScalar(size);
  root.add(hide);hide.add(chin);chin.position.set(0,1.078,.788);
  const parts=[bearBack(hide)],face=new Figure(chin),detail=new Figure(chin);
  bearHead(face,detail,0xffffff);
  parts.push(face.finish().children.at(-1));detail.finish();
  scarf(hide);
  const feet=[];
  for(const s of [-1,1])for(const fore of [false,true])feet.push(walkingLeg(root,s,fore,parts));
  softenCoat(root);
  const fur=parts[0].material.clone();
  for(const mesh of parts)mesh.material=fur;
  const shadow=new T.Mesh(new T.CircleGeometry(1,28),new T.MeshBasicMaterial({color:0x142439,depthWrite:false,transparent:true}));
  shadow.rotation.x=-Math.PI/2;root.add(shadow);
  let phase=0;
  return {root,fur,pose(t,walk,weight,jump,float,eat=0,nod=0){
    phase=(phase+walk*4.02)%(Math.PI*2);
    const high=Math.min(1,jump*1.6);
    for(const leg of feet)stride(leg,phase,weight,high,float,t);
    hide.position.y=.012*Math.sin(2.3*t)+.026*weight*Math.sin(phase*2);
    hide.rotation.z=.039*weight*Math.sin(phase)+float*.11*Math.cos(t*1.2);
    hide.rotation.x=float*.14*Math.sin(t*.92)-.045*eat+.041*nod;
    chin.position.y=1.078+.047*eat-.019*nod;
    chin.rotation.set(.058*Math.sin(phase*2)*weight+.034*Math.cos(1.7*t)-.09*high+.021*eat+.247*nod,
      .12*Math.sin(t*.94)*(1-weight)*(1-eat),-.025*Math.sin(phase));
    shadow.position.y=(.043-jump)/size;shadow.scale.set(.55,.97,1);shadow.material.opacity=.29/(1+jump);
  }};
}

// Enamel induction cap. The high front rim clears the eyes and the low
// back edge seats the two pickup coils behind the jaw.
function headset(chin){
  const h=new Figure(chin),ivory=0xfff3d6,navy=0x182d46,tin=0xc7d6d4,teal=0x197574;
  let lower;
  for(const [height,r,c] of [[-.016,.986,navy],[.012,1,navy],[.038,1.01,tin],
    [.065,1,red],[.155,.945,ivory],[.227,.791,ivory],[.29,.51,ivory],[.315,.22,ivory]]){
    const rim=Array.from({length:20},(_,i)=>{
      const a=(i+.5)*Math.PI/10;
      return [.292*r*Math.cos(a),height+.111*r*Math.sin(a)*(1-height/.32),.305*r*Math.sin(a)-.039];
    });
    if(lower)for(let j=0;j<20;j++){
      const k=(j+1)%20,paint=height>.065&&j%10===4?red:c;
      h.tri(paint,lower[j],rim[j],rim[k]);h.tri(paint,lower[j],rim[k],lower[k]);
    }
    lower=rim;
  }
  h.rod(navy,[0,.304,-.039],[0,.329,-.039],.077,.069,14);
  h.rod(tin,[0,.329,-.039],[0,.352,-.039],.056,.041,12);
  for(const s of [-1,1]){
    const p=x=>[x*s,.018,-.067];
    for(const [x,u,r,c] of [[.19,.28,.132,navy],[.28,.31,.126,tin],[.31,.329,.109,teal],
      [.329,.342,.081,ivory],[.342,.354,.057,red],[.354,.361,.024,ivory]])h.rod(c,p(x),p(u),r,r,16);
    for(let j=-1;j<=1;j++){
      const z=-.08+.055*j;
      h.rod(navy,[s*.244,.178,z],[s*.268,.116,z],.011,.011,6);
    }
  }
  h.finish();
}

// The driver's shoulders sit low between the windows. All four paws
// carry weight on the deck, with space for the bent wrists and hocks.
export function cabinBear(){
  const bay=new T.Group(),pilot=new T.Group(),trunk=new T.Group(),chin=new T.Group();
  bay.name='Induction cabin';bay.rotation.y=Math.PI;bay.add(pilot);
  pilot.name='Induction pilot';
  pilot.add(trunk,chin);

  const hide=bearBack(trunk),legs=new Figure(pilot),trim=new Figure(pilot);
  scarf(trunk);
  chin.position.set(0,1.078,.788);
  const head=new Figure(chin),face=new Figure(chin);
  bearHead(head,face,0xffffff);
  const skull=head.finish().children.at(-1);
  face.finish();
  const helmet=new T.Group(),loom=new T.Group();
  helmet.name='Induction crown';helmet.position.copy(chin.position);
  bay.add(helmet,loom);headset(helmet);
  const leads=new Figure(loom);
  const receivers=new Figure(bay),signals=new Figure(pilot);
  for(const s of [-1,1]){
    for(const fore of [true,false]){
      const x=s*.22,z=fore?.456:-.589;
      const knee=z+(fore?-.146:.169);
      legs.plumage(0xffffff,[[.123,z,.092,.094,x],[.206,z-(fore?-.015:.051),.108,.119,x],
        [.33,knee,.135,.148,x],[.518,z,.158,.206,x],[.67,z,.15,.181,x],[.82,z,.091,.109,x]],true,10);
      pawShape(legs,trim,x,.102,z);
    }
    // Screened leads run from each earpiece along the flank to the floor.
    const cable=new T.CatmullRomCurve3([[.314,1.092,.678],[.433,1.07,.539],[.485,.794,.429],
      [.512,.443,.15],[.52,.481,-.133],[.509,.51,-.39],[.494,.336,-.615]]
      .map(([x,y,z])=>new T.Vector3(x*s,y,z))).getPoints(22);
    for(let j=0;j<cable.length-1;j++){
      leads.rod(j===2||j===19?0xe9c57a:0x192d43,cable[j].toArray(),cable[j+1].toArray(),.026,.026);
    }
    // Two little oscilloscopes stay bolted to the car when the bear leaves.
    const x=.494*s;
    receivers.block(0x20455c,x,.148,-.615,.252,.292,.222,.29);
    receivers.block(0xe5cf9e,x,.157,-.718,.219,.202,.032,.29);
    receivers.block(0x0b2532,x,.157,-.735,.201,.18,.029,.33);
    receivers.rod(0xcac5a1,[x,.293,-.615],[x,.347,-.615],.069,.054,10);
    for(let i=0;i<4;i++)receivers.box(0x142939,x+.122*s,.104+.032*i,-.615,.013,.014,.11);
    const trace=s>0?[0,0,2,-3,5,-1,0,0,1,0]:[0,1,0,-1,3,-4,1,0,0,0];
    const point=i=>[x+.018*(i-4.5),.151+trace[i]*.015,-.752];
    for(let i=1;i<trace.length;i++)signals.rod(0x80fce2,point(i-1),point(i),.009,.009,5);
  }
  receivers.finish();leads.finish();
  const trace=signals.finish().children.at(-1);
  trace.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const limbs=legs.finish().children.at(-1);
  trim.finish();
  const coat=hide.material.clone();
  hide.material=limbs.material=skull.material=coat;
  softenCoat(pilot);
  pilot.userData.coat=coat.color;
  return {bay,pilot,helmet,loom,nod(steer,time){
    const gain=.75+.24*Math.abs(steer)+.11*Math.sin(9*time);
    trace.scale.y=gain;trace.position.y=.151*(1-gain);
    chin.rotation.set(.021*Math.sin(time*1.96),-.094*steer,-.033*steer);
  }};
}

