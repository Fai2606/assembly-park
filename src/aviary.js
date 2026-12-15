import {softenCoat} from './coat.js?v=42.5';
import * as T from '../vendor/three.module.min.js';
import { Figure } from './menagerie.js?v=43.6';
const {sin,cos,PI}=Math;
export const birdScale=.57;
const group=(parent,x=0,y=0,z=0)=>{
  const g=new T.Group();
  g.position.set(x,y,z);
  parent.add(g);
  return g;
};
const sides=[-1,1];
// A slight camber continues from the shoulder through the overlapping primaries.
function featheredWing(wing,feathers,s,duck){
  const coverts=duck?0x9d9685:0xfffdf5;
  wing.smooth=feathers.smooth=true;
  let previous;
  for(const [x,y,z,depth,thickness] of [[-.096,0,-.104,.21,.092],[.058,.021,-.118,.291,.11],
    [.241,.017,-.127,.31,.087],[.412,.012,-.099,.278,.058],[.54,.007,-.113,.228,.025]]){
    const ring=Array.from({length:10},(_,i)=>{
      const a=i*PI/5;
      return [s*x,y+thickness*cos(a),z+depth*sin(a)];
    });
    if(previous)wing.join(coverts,previous,ring);
    else for(let i=1;i<9;i++)wing.tri(coverts,ring[0],ring[i],ring[i+1]);
    previous=ring;
  }
  for(let i=1;i<9;i++)wing.tri(coverts,previous[0],previous[i+1],previous[i]);
  for(let i=0;i<9;i++){
    const span=.659-i*.013-i*i*.0049,root=.053-i*.047;
    const tint=duck?(i<4?0x474f56:i===4||i===8?0xfffbed:0x2753a0)
      :i<2?0xfffef6:i<6?0xf2f3f2:0xd8e1e4;
    let last;
    for(const [t,r] of [[0,.061],[.39,.086],[.84,.063],[.955,.043],[1,.007]]){
      const x=s*t*span,y=.013-.021*i/8+.027*sin(t*PI)-.022*t*t;
      const z=root-t*(.061+i*.025)-t*t*.057;
      const ring=[[x,y,z+r],[x,y+r*.29,z],[x,y,z-r],[x,y-r*.15,z]];
      if(last)feathers.join(tint,last,ring);
      last=ring;
    }
    feathers.tri(tint,last[0],last[1],last[2]);feathers.tri(tint,last[0],last[2],last[3]);
  }
}
function mallard(body,head){
  const green=0x11674d,cream=0xfff8de,bill=0xffce39;
  body.plumage(0xbab8ac,[[-.81,.075,.051,.027],[-.63,.042,.174,.112],[-.389,.032,.231,.18],
    [-.071,.015,.27,.224],[.14,.024,.255,.217],[.319,.046,.184,.157]],false,16);
  body.plumage(0x813e2b,[[-.018,.048,.242,.194],[.167,.043,.263,.225],[.291,.073,.23,.208],
    [.394,.108,.169,.16],[.446,.128,.077,.076]],false,16);
  head.plumage(0x813e2b,[[.039,.276,.17,.15],[.173,.291,.184,.152],[.282,.34,.129,.113]],true,16);
  head.plumage(cream,[[.253,.329,.15,.131],[.29,.344,.136,.125]],true,16);
  head.plumage(green,[[.287,.344,.134,.122],[.352,.39,.137,.15],[.392,.427,.169,.187],
    [.46,.452,.177,.189],[.534,.453,.147,.155],[.585,.452,.084,.101],[.601,.45,.026,.028]],true,16);
  head.plumage(bill,[[.535,.426,.109,.054],[.641,.401,.101,.042],[.775,.384,.121,.031],
    [.839,.384,.09,.023],[.855,.385,.041,.013]],false,14);
  head.plumage(0x393737,[[.834,.391,.04,.009],[.859,.386,.036,.009]],false,8);
  for(const s of sides){
    head.eye(s,.163,.467,.511,.024);
    head.rod(0x6b502c,[s*.047,.429,.669],[s*.047,.438,.666],.009);
    body.plumage(0x26333e,[[-.788,.127,.034,.024,s*.026],[-.673,.112,.122,.08,s*.051],
      [-.472,.121,.149,.068,s*.043]],false,10);
    body.rod(0x182c33,[s*.029,.14,-.697],[s*.038,.23,-.75],.032,.022);
    body.rod(0x182c33,[s*.038,.23,-.75],[s*.039,.245,-.703],.022,.008);
  }
}
export function makeBird(scene,kind){
  const bird=group(scene);
  bird.scale.setScalar(birdScale);
  const pelican=kind===1,toucan=kind===2,duck=kind===3;
  bird.name=['White pigeon','Pelican','Toucan','Mallard'][kind];
  bird.visible=false;
  const white=toucan?0x283142:0xfffdf2, cool=toucan?0x283646:pelican?0x444c59:0xd6dcdf,
    gray=toucan||pelican?0x242f41:0x939ca6, beak=0xf0a750, feet=0xde6641;
  const body=new Figure(bird);
  if(kind===0){
    body.plumage(white,[[-.689,.051,.055,.039],[-.53,.038,.149,.096],[-.335,.026,.203,.178],
      [-.109,.012,.251,.218],[.12,.02,.245,.238],[.278,.048,.208,.214],[.386,.079,.139,.151],[.431,.092,.049,.068]]);
  }else if(!duck)body.outline(white,[[-.72,-.01,.131,.23],[-.41,-.157,.205,.426],[.08,-.209,.248,.532],[.376,-.104,.226,.36]],.47);
  const swivel=group(bird,0,0,.285);
  const head=new Figure(group(swivel,0,0,-.285));
  if(duck)mallard(body,head);
  else if(pelican){
    head.form(white,0,0,.281,[[-.072,.364,.322],[.29,.295,.26,.066],[.59,.263,.264,.076],[.764,.351,.371,.177],[.884,.235,.273,.155]],.434);
    head.outline(0xea9c48,[[.492,.54,.736,.259],[.773,.269,.719,.297],[1.046,.353,.721,.234],[1.373,.631,.699,.089]],.41);
    head.rod(0xffc75b,[0,.729,.509],[0,.693,1.386],.091,.058,8);
    head.rod(0xbf6844,[0,.709,1.381],[0,.61,1.395],.058,.028);
    for(const s of sides)head.eye(s,.181,.774,.507,.027);
  }else if(toucan){
    head.form(white,0,0,.245,[[-.068,.396,.361],[.257,.426,.439,.012],[.526,.459,.482,.074],[.647,.287,.351,.065]],.43);
    head.block(0xffe8b8,0,.324,.452,.368,.526,.277,.37);
    head.outline(0xe6923e,[[.472,.341,.61,.287],[.664,.322,.682,.333,0x79b58c],
      [.917,.32,.652,.302,0xffc543],[1.154,.297,.559,.238],[1.279,.218,.344,.126,0x32283a]],.47);
    head.rod(0xe87d40,[0,.371,.567],[0,.303,1.19],.039,.029);
    body.block(0xce503d,0,.031,-.54,.331,.254,.23);
    for(const s of sides){
      head.rod(0x50c8b1,[.188*s,.491,.382],[.231*s,.491,.382],.079,.062,9);
      head.eye(s,.245,.492,.4,.031);
    }
  }else{
    head.plumage(white,[[-.037,.241,.154,.147],[.079,.25,.199,.189],[.17,.277,.181,.169],
      [.258,.306,.146,.145],[.327,.335,.138,.143],[.393,.355,.149,.152],[.454,.361,.139,.14],
      [.508,.355,.102,.112],[.541,.354,.051,.057],[.548,.352,.014,.015]],true,16);
    head.rod(0xd99880,[0,.367,.475],[0,.331,.645],.052,.008,10);
    head.rod(0xffeee0,[0,.387,.491],[0,.374,.557],.039,.029,10);
    for(const s of sides)head.eye(s,.144,.413,.396,.022);
  }
  head.finish();
  if(kind===0||duck){
    for(let i=-3;i<=3;i++){
      const tip=-.985+.012*i*i;
      body.plumage(duck&&Math.abs(i)<2?0x34383c:Math.abs(i)===3?cool:white,[[tip,.093,.018,.007,i*.057],
        [tip+.041,.089,.049,.017,i*.056],[-.683,.067,.059,.029,i*.04],[-.423,.052,.053,.037,i*.024]],false,8);
    }
  }else for(const s of sides){
    for(let i=0;i<3;i++){
      body.rod(i===2?cool:white,[.083*s,.035,-.459],[s*(i+.42)*.091,.085,(toucan?-1.314:-1.016)+i*.048],.088,.064);
    }
  }
  body.finish();
  const joints=[];
  for(const s of sides) {
    const hip=group(bird,s*.087,-.13,0);
    const leg=new Figure(hip);
    leg.rod(feet,[0,0,0],[0,-.17,-.03],.021);
    for(const i of [-1,0,1])leg.rod(feet,[0,-.161,-.035],[i*.04,-.18,.097],.015,.008);
    if(duck)leg.tri(feet,[0,-.161,-.035],[-.046,-.18,.092],[.046,-.18,.092]);
    leg.finish();
    const shoulder=group(bird,s*.169,.083,.113);
    shoulder.scale.x=pelican?1.238:toucan?.89:1;
    const wing=new Figure(shoulder);
    const wrist=group(shoulder,s*.483,.012,.062);
    const feathers=new Figure(wrist);
    if(kind===0||duck)featheredWing(wing,feathers,s,duck);
    else wing.form(white,s*.204,0,-.136,[[-.058,.586,.531],[0,.694,.642],[.053,.538,.45]],.32);
    wing.finish();
    if(kind!==0&&!duck)for(let i=0;i<7;i++){
      const length=.667-.047*i;
      const z=-.062*i;
      const end=z-.081-i*.043;
      const tint=toucan&&i>4?0xebe6cc:i===0?white:i<5?cool:gray;
      const a=[0,0,z+.124],b=[s*length,.015,end+.073],c=[s*(length-.035),.007,end-.07],d=[0,0,z-.094];
      feathers.tri(tint,a,b,c);feathers.tri(tint,c,d,a);
    }
    feathers.finish();
    joints.push({s,shoulder,wrist,hip});
  }
  bird.rotation.order='YXZ';
  softenCoat(bird);
  return {bird,joints,swivel};
}
