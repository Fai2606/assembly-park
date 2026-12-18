import {softenCoat} from './coat.js?v=42.5';
import * as T from '../vendor/three.module.min.js';
import { Figure } from './menagerie.js?v=54';
import { splitLeg } from './bird-jump.js';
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
function featheredWing(wing,feathers,s,kind){
  const duck=kind===3,toucan=kind===2,pelican=kind===1;
  const coverts=toucan?0x283142:duck?0x9d9685:0xfffdf5;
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
    const tint=toucan?(i>6?0xebe6cc:0x242f41):pelican?(i===0?coverts:i>5?0x232c3a:0x444c59):duck?(i<4?0x474f56:i===4||i===8?0xfffbed:0x2753a0)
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
// Model the eyes inside the skin using the same socket as the land cast.
// For upright birds the section axis runs from the throat to the crown.
function crown(head,colour,rows,row,z,r){
  const start=head.xyz.length;
  head.face(colour,rows.map(([y,centre,w,d])=>[y,-centre-d,-centre+d,2*w]),14,
    {row,y:-z,h:r,d:r,iris:0x171918});
  for(let i=start;i<head.xyz.length;i+=3){
    const depth=-head.xyz[i+1];
    head.xyz[i+1]=head.xyz[i+2];head.xyz[i+2]=depth;
  }
}
function mallard(body,head){
  const green=0x11674d,cream=0xfff8de,bill=0xffce39;
  body.plumage(0xbab8ac,[[-.81,.075,.051,.027],[-.63,.042,.174,.112],[-.389,.032,.231,.18],
    [-.071,.015,.27,.224],[.14,.024,.255,.217],[.319,.046,.184,.157]],false,16);
  body.plumage(0x813e2b,[[-.018,.048,.242,.194],[.167,.043,.263,.225],[.291,.073,.23,.208],
    [.394,.108,.169,.16],[.446,.128,.077,.076]],false,16);
  head.upright(([y])=>y>.251?cream:0x813e2b,
    [[.039,.276,.17,.15],[.173,.291,.184,.152],[.25,.328,.15,.131],
      [.255,.329,.15,.131],[.298,.345,.133,.121]],14,[]);
  crown(head,green,[[.287,.344,.134,.122],[.352,.39,.137,.15],[.392,.427,.169,.187],
    [.46,.452,.177,.189],[.534,.453,.147,.155],[.585,.452,.084,.101],[.601,.45,.026,.028]],3,.504,.021);
  head.plumage(bill,[[.535,.426,.109,.054],[.641,.401,.101,.042],[.775,.384,.121,.031],
    [.839,.384,.09,.023],[.855,.385,.041,.013]],false,14);
  head.plumage(0x393737,[[.834,.391,.04,.009],[.859,.386,.036,.009]],false,8);
  for(const s of sides){
    head.rod(0x6b502c,[s*.047,.429,.669],[s*.047,.438,.666],.009);
    body.plumage(0x26333e,[[-.788,.127,.034,.024,s*.026],[-.673,.112,.122,.08,s*.051],
      [-.472,.121,.149,.068,s*.043]],false,10);
    body.rod(0x182c33,[s*.029,.14,-.697],[s*.038,.23,-.75],.032,.022);
    body.rod(0x182c33,[s*.038,.23,-.75],[s*.039,.245,-.703],.022,.008);
  }
}
export function makeBird(scene,kind,player=false){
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
  }else if(!duck)body.barrel(([z],u,v)=>toucan&&z<-.39&&v>.32?0xce503d:white,[
    [-.75,.021,.099,.107],[-.614,-.074,.154,.291],[-.394,-.148,.211,.436],
    [-.119,-.19,.229,.53],[.101,-.213,.248,.547],[.267,-.163,.251,.462],
    [.39,-.065,.214,.279],[.428,.02,.171,.154]],14);
  // The player banks the head independently. Hinge inside the breast
  // so that the neck stays seated. Keep the stage birds' original pivot.
  const throat=player?[.112,.13,.136,.151][kind]:0;
  const depth=player?[.27,.231,.229,.299][kind]:.285;
  const swivel=group(bird,0,throat,depth);
  const head=new Figure(group(swivel,0,-throat,-depth));
  if(duck)mallard(body,head);
  else if(pelican){
    head.upright(white,[[-.07,.165,.109,.105],[.068,.213,.163,.21],[.127,.244,.181,.191],[.224,.27,.166,.162],
      [.365,.268,.132,.142],[.537,.282,.114,.139],[.68,.344,.123,.148],[.765,.419,.121,.128]],12);
    head.face(white,[[.178,.683,.778,.113],[.249,.619,.842,.224],[.388,.604,.897,.32],
      [.483,.624,.89,.317],[.566,.653,.849,.253],[.624,.672,.766,.18]],12,
      {row:3,y:.779,h:.025,d:.023,rim:0xe89949,pupil:.79});
    head.barrel(0xe99443,[[.464,.557,.727,.194],[.599,.41,.724,.268],[.768,.34,.714,.281],
      [.942,.379,.701,.232],[1.116,.506,.694,.181],[1.317,.625,.689,.092]],12);
    head.barrel(0xffc862,[[.504,.695,.772,.241],[.65,.694,.769,.278],[1.129,.667,.731,.169],
      [1.317,.661,.706,.116],[1.368,.628,.688,.074],[1.371,.603,.635,.04]],10);
  }else if(toucan){
    head.upright(([y],u,v)=>v>.35&&y<.49?0xffe8b8:white,[
      [-.039,.148,.118,.148],[.083,.207,.177,.207],[.148,.218,.193,.232],[.284,.255,.208,.219],[.434,.287,.179,.173]],14);
    head.face(([z],u,v)=>v>.2&&z>.198?0xffe8b8:white,[[.102,.397,.534,.192],[.179,.274,.601,.327],
      [.289,.251,.662,.399],[.388,.297,.65,.385],[.463,.337,.594,.335],[.53,.358,.561,.231]],14,
      {row:3,y:.486,h:.042,d:.041,rim:0x50c8b1,pupil:.66});
    head.barrel(([z],u,v)=>z>1.102?0x302b36:v>.62?0xe05732:z<.572?0x8ec08c:0xffaf31,
      [[.45,.348,.569,.247],[.532,.331,.625,.307],[.589,.326,.647,.318],
        [.82,.31,.667,.301],[1.003,.316,.602,.252],[1.1,.319,.534,.209],
        [1.148,.321,.483,.18],[1.21,.29,.394,.111],[1.235,.247,.307,.053]],12);
  }else{
    crown(head,white,[[-.037,.241,.154,.147],[.079,.25,.199,.189],[.17,.277,.181,.169],
      [.258,.306,.146,.145],[.327,.335,.138,.143],[.408,.355,.149,.152],[.454,.361,.139,.14],
      [.508,.355,.102,.112],[.541,.354,.051,.057],[.548,.352,.014,.015]],5,.396,.02);
    head.rod(0xd99880,[0,.367,.475],[0,.331,.645],.052,.008,10);
    head.rod(0xffeee0,[0,.387,.491],[0,.374,.557],.039,.029,10);
  }
  head.finish(null,{weld:duck||kind===0});
  if(kind===0||duck){
    for(let i=-3;i<=3;i++){
      const tip=-.985+.012*i*i;
      body.plumage(duck&&Math.abs(i)<2?0x34383c:Math.abs(i)===3?cool:white,[[tip,.093,.018,.007,i*.057],
        [tip+.041,.089,.049,.017,i*.056],[-.683,.067,.059,.029,i*.04],[-.423,.052,.053,.037,i*.024]],false,8);
    }
  }else for(const s of sides){
    for(let i=0;i<3;i++){
      const tip=(toucan?-1.314:-1.016)+i*.048,x=s*(i+.42)*.073;
      body.barrel(i===2?cool:white,[[tip,.074,.09,.045,x],[tip+.051,.062,.11,.131,x],
        [-.75,.024,.102,.15,x*.87],[-.459,.01,.088,.129,.083*s]],8);
    }
  }
  body.finish();
  const breast=bird.children[bird.children.length-1];
  const joints=[];
  for(const s of sides) {
    const hip=group(bird,s*.087,-.13,0);
    const leg=new Figure(hip);
    if(!player)leg.rod(feet,[0,0,0],[0,-.17,-.03],.021);
    for(const i of [-1,0,1])leg.rod(feet,[0,-.161,-.035],[i*.04,-.18,.097],.015,.008);
    if(duck||pelican)leg.tri(feet,[0,-.161,-.035],[-.046,-.18,.092],[.046,-.18,.092]);
    leg.finish();
    if(player)splitLeg(hip,feet);
    const shoulder=group(bird,s*.169,.083,.113);
    shoulder.scale.x=pelican?1.238:toucan?.89:1;
    const wing=new Figure(shoulder);
    const wrist=group(shoulder,s*.483,.012,.062);
    const feathers=new Figure(wrist);
    featheredWing(wing,feathers,s,kind);
    wing.finish();
    feathers.finish();
    joints.push({s,shoulder,wrist,hip});
  }
  bird.rotation.order='YXZ';
  softenCoat(bird);
  return {bird,joints,swivel,breast,throat,depth};
}
