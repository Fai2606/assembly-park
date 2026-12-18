import {displayFood} from './food-attention.js';
import {cottageIndex} from './cottage-sites.js';
import {newJoinery,breakfast,astronomer} from './cottage-workshop.js';
import {plans,appointments,intersects} from './cottage-plans.js';
import {special} from './cottage-joinery.js';
import {playableCat} from './bobtail.js?v=57';
import {reflectiveGlass} from './directory.js?v=54';
import {parquet,prints} from './cottage-prints.js?v=68';
import {mobile,packSurface} from './mobile.js?v=43.6';
import * as T from '../vendor/three.module.min.js';
import {Figure,group,arch,hose,drum,oval,performer,sides,sin,cos,PI} from './scenics.js?v=54';

const milk=0xfff0cf,peach=0xe1a6ac,oak=0x946357,walnut=0x563737,navy=0x183045,teal=0x216560,
  straw=0xe9ce87,brass=0xc1a16c,red=0xaa3446,sage=0x568675,linen=0xfff9e7;
const paint=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x201518,emissiveIntensity:.53});
paint.userData.afterDark=.73;
const glow=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
// The optional last factor scales a resident, its footprint and its shadow together.
const houses=[
  ['Shell Keeper','otter',1.25,red,teal,0xf5e1ca],
  ['Clover','rabbit',1.22,sage,0xaf465b,0xffe5b4,.7],
  ['Harbour','horse',2.3*5.44/6.85,0x24678c,red,0xb6dfd2],
  ['Juggler','cat',.96,0xba3e48,0x255c79,0xe3e8d7],
  ['Lullaby','koala',1.42,0x475084,0xb97383,0xf6dcd0],
  ['Sea Biscuit','seaLion',1.03,0x21746e,0x9c3947,0xf1e3d2],
  ['Brass Band','hen',1.22,0xb33242,0x145957,0xf1dfc7],
  ['Milliner','dachshund',1.1,0x903f57,0x679684,0xf9ceb9],
  ['The Skipper','hornbill',1.33,0x31678f,0x9f454b,0xe3e6d2],
  ['Night Watch','hedgehog',1.44,0x335273,0x9583a7,0xb6cfdb,.5],
  ['Bluebird','goose',1.02,0x3d7295,0xb2424c,0xe5deb9],
  ['Marigold','bear',1.28,0x8d3548,0x286259,0xf1dccb],
  ['Stargazer','crane',1.44,0x344e83,0xb95448,0x233759],
  ['Pippin','pig',1.52,0xb52f43,0x33665c,0xffefd1],
  ['Fleece','sheep',1.63,0x327878,0xa04760,0xf5dcc9],
  ['Air Mail','doe',1.47,0x355b86,0xae4741,0xc9dfda]
];
const radius=5.44;
export const cottageGrowth=1.15;
// Move each furnished bay to the new wall. Only the joinery grows with the shell.
const furnishing=1/cottageGrowth;
export const houseColour=id=>houses[cottageIndex(id)][3];
function bake(f,material=paint){
  if(!f.xyz.length)return;
  const m=f.finish().children.at(-1);m.material=material;m.userData.airborne=true;
}
function circle(f,c,x,y,z,r,h=.033){f.rod(c,[x,y,z],[x,y,z+h],r,r,18);}
function handle(f,x,y,z){
  f.rod(brass,[x,y,z],[x,y,z+.084],.031,.049);
}
function lamp(f,l,x,y,z,c){
  drum(f,brass,x,y,z,.147,.049,.152);
  drum(f,walnut,x,y+.034,z,.038,.396,.038,8);
  drum(l,milk,x,y+.397,z,.26,.274,.143,14);
  for(const h of [.39,.63])drum(f,c,x,y+h,z,h>.5?.163:.27,.044,h>.5?.15:.253,14);
  oval(f,brass,x,y+.713,z,.054);
}
function vase(f,x,y,z,c,flowers=true){
  drum(f,c,x,y,z,.137,.29,.191,10);
  drum(f,brass,x,y+.251,z,.203,.036,.205,10);
  drum(f,walnut,x,y+.283,z,.176,.014,.176,10);
  for(let i=0;i<7;i++){
    const a=i*2.4,u=x+sin(a)*.233,v=z+cos(a)*.18,h=y+.55+.103*cos(i*3.1);
    f.rod(sage,[x,y+.268,z],[u,h,v],.07,.012,5);
    if(flowers&&i%2===0)oval(f,i%4?red:straw,u,h,v,.067,.085,.067,7,4);
  }
}
// A fitted oak panel for each bay, with continuous rails and arched coves.
// Local positive Z faces the centre of the room.
function panelling(f,l,c,b,h,i){
  const paint=i%2?b:c;
  f.box(paint,0,.69,.076,3.98,1.38,.076);
  for(let j=-2;j<=2;j++){
    const x=j*.774;
    f.box(navy,x,.721,.118,.672,.886,.034);
    f.box(paint,x,.721,.145,.61,.813,.042);
    f.box(brass,x,1.136,.169,.596,.02,.011);
  }
  for(const [y,z,tint,span] of [[.133,.162,walnut,.205],[.259,.15,brass,.047],
    [1.265,.174,oak,.114],[1.34,.172,milk,.05],[1.388,.186,walnut,.063],
    [h-.458,.137,b,.388],[h-.681,.188,brass,.06],[h-.724,.132,walnut,.048],
    [h-.269,.206,walnut,.162],[h-.156,.232,milk,.093]]){
    f.box(tint,0,y,z,3.945,span,.088);
  }
  for(let k=-5;k<=5;k++){
    const x=k*.326,y=h-.473;
    for(const s of sides)f.tri(s>0?brass:milk,[x-.089,y,.192],[x+.089,y,.192],[x,y+.13*s,.192]);
  }
  for(const s of sides){
    const x=s*1.84;
    f.box(walnut,x,h/2,.166,.167,h,.191);
    f.box(oak,x,h/2,.244,.119,h,.083);
    for(const [y,r] of [[.243,.292],[1.293,.232],[h-.803,.235],[h-.298,.277]])
      f.block(y===1.293?brass:walnut,x,y,.217,r,.13,.27,.056);
    if(i===0&&s<0||i===6&&s>0)continue;
    const y=Math.min(2.58,h-.984);
    // Small milk-glass reading lights with turned brass stems.
    circle(f,walnut,x,y,.28,.147,.05);circle(f,brass,x,y,.334,.102);
    f.rod(brass,[x,y,.346],[x,y-.082,.536],.033);
    drum(f,brass,x,y-.107,.536,.051,.203,.089,10);
    oval(l,0xffe8b5,x,y+.209,.536,.122,.163,.122,10,6);
    drum(f,brass,x,y+.34,.536,.084,.053,.032,10);
  }
}
function ceiling(f,l,b,c,h,front,id){
  const edge=(a,r,y)=>{
    const d=Math.min(r,4.8/cos(a-Math.round(a*4/PI)*PI/4));
    return [sin(a)*d,y,Math.min(front+.031,-d*cos(a))];
  };
  for(let j=0;j<32;j++){
    const a=PI*j/16,k=a+PI/16;
    f.tri([45,47,50,81].includes(id)?(j%2?navy:0x20425d):j%2?milk:0xf0d7bc,edge(a,5.34,h),edge(k,5.34,h),[0,h-.113,0]);
    if(j%4===2)f.rod(oak,edge(a,5.2,h-.127),edge(a,.51,h-.18),.079,.081,8);
  }
  drum(f,walnut,0,h-.24,0,.59,.13,.79);
  drum(f,brass,0,h-.291,0,.481,.067,.51);
  const y=id===43?h-.57:Math.min(3.62,h-.88);
  drum(f,brass,0,y,0,.049,h-y-.25,.049,10);
  if([41,43,46,49,51].includes(id)){
    // A scalloped glass bowl for the coast, a caged lantern for the ship.
    drum(f,brass,0,y-.051,0,.157,.148,.093);
    if(id===49||id===43){
      drum(l,0xffebba,0,y-.624,0,.341,.587,.36,16);
      for(let j=0;j<8;j++){
        const a=j*PI/4;
        f.rod(oak,[.354*cos(a),y-.653,.354*sin(a)],[.379*cos(a),y-.078,.379*sin(a)],.021);
      }
      drum(f,brass,0,y-.119,0,.485,.154,.147);
      drum(f,b,0,y-.708,0,.236,.097,.461);
      oval(f,brass,0,y-.754,0,.088);
    }else{
      for(let j=0;j<12;j++){
        const a=j*PI/6;
        oval(l,0xffe9bf,.367*sin(a),y-.258,.367*cos(a),.179,.277,.179,10,6);
      }
      drum(f,c,0,y-.117,0,.55,.122,.147,24);
      drum(f,brass,0,y-.466,0,.257,.058,.387,24);
      oval(l,0xffe3a5,0,y-.457,0,.246,.115,.246);
    }
    return;
  }
  if([45,47,50].includes(id)){
    drum(f,brass,0,y-.43,0,.111,.491,.052);
    oval(f,brass,0,y-.426,0,.173);
    for(let j=0;j<6;j++){
      const a=PI*j/3;
      const p=(r,d)=>[r*cos(a),y+d,r*sin(a)];
      hose(f,[brass],.031,[p(.012,-.25),p(.374,-.13),p(.736,-.425),p(.912,-.407),p(.943,-.321)],11);
      const u=.943*cos(a),v=.943*sin(a);
      drum(f,brass,u,y-.357,v,.088,.072,.133);
      oval(l,0xffefc5,u,y-.148,v,.133,.187,.133);
    }
    return;
  }
  drum(f,b,0,y-.116,0,.712,.36,.326,32);
  for(let j=0;j<32;j++){
    const a=PI*j/16,k=a+PI/16;
    const p=(a,r,v)=>[r*sin(a),y+v,r*cos(a)];
    const P=p(a,.795,-.153),Q=p(k,.795,-.153),R=p(k,.362,.269),S=p(a,.362,.269);
    f.tri(j%2?c:milk,P,Q,R);f.tri(j%2?c:milk,P,R,S);
  }
  drum(f,brass,0,y+.228,0,.386,.059,.367,32);
  drum(f,brass,0,y-.169,0,.805,.041,.794,32);
  oval(l,0xffe8b5,0,y-.176,0,.704,.182,.704,24,6);
  oval(f,brass,0,y-.373,0,.071);
}
function framedPrint(f){
  f.block(walnut,0,2.925,.161,2.136,1.701,.118,.072);
  f.box(brass,0,2.925,.221,2.059,1.604,.028);
  f.box(linen,0,2.925,.239,2.01,1.548,.023);
  for(const s of sides)f.rod(brass,[s*.603,3.712,.271],[s*.603,3.853,.511],.03);
  f.rod(brass,[-.842,3.85,.49],[.842,3.85,.49],.062);
}
function regulator(bay,f,l,c,h){
  const y=Math.min(3.14,h-1.123);
  f.block(walnut,0,y-.588,.223,.718,1.346,.274,.164);
  f.box(brass,0,y-.722,.369,.611,.979,.031);
  f.box(navy,0,y-.72,.387,.551,.933,.028);
  f.block(oak,0,y-1.238,.25,.812,.118,.381,.081);
  for(const [tone,r,z] of [[walnut,.743,.155],[brass,.711,.374],[c,.669,.417],[milk,.601,.45]])
    circle(f,tone,0,y,z,r,z===.155?.244:.042);
  for(let j=0;j<48;j++){
    const a=j*PI/24;
    f.rod(navy,[.55*sin(a),y+.55*cos(a),.498],[.48*sin(a),y+.48*cos(a),.498],j%4?.007:.017);
  }
  f.rod(navy,[0,y,.512],[-.293,y+.164,.512],.032,.019);
  f.rod(navy,[0,y,.522],[.337,y+.306,.522],.024,.014);
  circle(f,brass,0,y,.529,.053);
  const pendulum=group(bay,0,y,.428),p=new Figure(pendulum);
  p.rod(brass,[0,-.284,0],[0,-.991,0],.017);circle(p,brass,0,-.984,0,.124);bake(p);
  for(const s of sides){
    const x=s*1.103;
    f.rod(walnut,[x,y+.337,.164],[x,y-.66,.164],.024);
    circle(f,walnut,x,y-.084,.17,.339);
    circle(f,brass,x,y-.084,.206,.305);circle(f,c,x,y-.084,.249,.277);
    for(let j=0;j<8;j++)circle(f,j%2?linen:straw,x+.129*sin(j*PI/4),y-.084+.129*cos(j*PI/4),.285,.051);
    circle(f,brass,x,y-.084,.293,.067);
  }
  return t=>{pendulum.rotation.z=.187*sin(t*4);};
}
function tea(f,x,y,z,c){
  displayFood(f.parent,x,y+.17,z,.9);
  drum(f,milk,x,y,z,.157,.021,.166,14);
  drum(f,c,x,y+.021,z,.087,.142,.108,12);
  drum(f,walnut,x,y+.162,z,.094,.008,.094,12);
  f.rod(c,[x+.096,y+.14,z],[x+.178,y+.111,z],.019);
  f.rod(c,[x+.178,y+.111,z],[x+.077,y+.045,z],.019);
}
function shade(c,strength=.63){
  return new T.Color(c).multiplyScalar(strength).getHex();
}
function turned(f,x,y,z,height,r,tint=walnut){
  const rows=[[0,.64],[.09,.92],[.14,.78],[.19,.53],[.71,.67],[.81,1],[.91,.84],[1,.86]];
  f.form(tint,x,y,z,rows.map(([v,s],i)=>[v*height,r*s*2,r*s*2,0,0,i===2||i===6?brass:tint]),.554);
}
function blossoms(f,x,y,z,c){
  drum(f,c,x,y,z,.116,.132,.181,12);
  drum(f,c,x,y+.132,z,.181,.099,.096,12);
  drum(f,brass,x,y+.231,z,.102,.045,.093,10);
  for(let j=0;j<5;j++){
    const s=sin(j*2.4),a=cos(j*2.4),u=x+.224*s,v=z+.16*a,h=y+.672+.093*cos(j*3.2);
    f.rod(teal,[x,y+.255,z],[u,h,v],.012,.01,5);
    for(const d of sides)f.rod(sage,[x+s*.116,y+.386,z+a*.075],[u+d*.087,h-.066,v],.044,.005,5);
    for(let k=0;k<6;k++){
      const b=k*PI/3;
      oval(f,[peach,red,linen][j%3],u+.063*sin(b),h+.059*cos(b),v,.047,.049,.032,7,4);
    }
    oval(f,straw,u,h,v+.028,.042,.041,.031,7,4);
  }
}
function drawers(f,x,w,z,depth,h,b){
  const front=z+depth/2;
  for(const s of sides)for(const a of sides)turned(f,x+s*(w/2-.096),.01,z+a*(depth/2-.09),.174,.052);
  f.block(walnut,x,(h+.146)/2,z,w,h-.14,depth,.094);
  for(let j=0;j<2;j++){
    const span=(h-.241)*.5,y=.18+span*(j+.5);
    f.box(b,x,y,front+.026,w-.055,span-.014,.076);
    f.box(shade(b),x,y,front+.066,w-.144,span-.087,.018);
    f.box(b,x,y,front+.076,w-.18,span-.122,.018);
    handle(f,x,y,front+.081);
  }
  f.block(oak,x,h-.036,z,w+.064,.082,depth+.059,.049);
}
function bed(f,l,c,b,id){
  const seam=shade(c);
  f.block(walnut,0,.418,1.739,1.942,.233,2.91,.096);
  f.block(milk,0,.677,1.71,1.906,.322,2.86,.134);
  for(const s of sides){
    for(const z of [.39,3.116]){
      const y=z>.5?1.125:1.846;
      turned(f,s*.925,.009,z,y,.087);
      drum(f,brass,s*.925,y-.056,z,.088,.074,.089,10);
      oval(f,brass,s*.925,y+.076,z,.098,.119,.098);
    }
    f.block(oak,s*.939,.473,1.743,.062,.099,2.681);
    f.box(brass,s*.972,.483,1.743,.017,.026,2.654);
    // Overstuffed pillows lean into the curved bedhead.
    f.form(linen,s*.425,0,.805,[[.812,.611,.477],[.878,.807,.542],
      [1.016,.81,.459,-.069],[1.177,.683,.211,-.192],[1.213,.49,.092,-.217]],.24);
    f.rod(peach,[s*.096,1.03,.969],[s*.752,1.03,.969],.013);
    drawers(f,s*1.327,.573,.652,.658,.829,b);
    f.rod(oak,[s*.963,.55,.442],[s*.963,.55,3.072],.035);
  }
  f.block(seam,0,1.019,.332,1.82,.927,.193,.14);
  arch(f,[oak],0,1.17,.332,.766,.139,.169,20);
  circle(f,c,0,1.173,.288,.777,.145);
  arch(f,[brass],0,1.17,.431,.698,.029,.029,22);
  for(let j=-2;j<=2;j++)for(let i=0;i<2;i++)
    circle(f,brass,j*.247,1.34+.17*i+.066*cos(j*1.62),.436,.027,.016);
  f.block(b,0,.808,2.15,1.968,.317,1.976,.104);
  for(const s of sides){
    for(let j=0;j<6;j++){
      const z=1.448+j*.297;
      f.block(j%2?c:b,s*.963,.761,z,.078,.369,.282,.272);
      f.box(milk,s*1.006,.627,z,.016,.031,.277);
    }
    f.rod(linen,[s*.923,.979,1.32],[s*.923,.979,3.079],.019);
  }
  f.block(linen,0,.986,1.24,1.941,.147,.301,.16);
  for(const z of [1.28,1.317])f.rod(b,[-.95,1.064,z],[.95,1.064,z],.01);
  f.block(oak,0,.73,3.132,1.818,.272,.135,.059);
  f.block(seam,0,.734,3.21,1.673,.165,.044,.082);
  for(let j=-5;j<=5;j++)drum(f,brass,j*.151,.861,3.136,.016,.209,.017,7);
  f.rod(walnut,[-.945,1.08,3.136],[.945,1.08,3.136],.042);
  for(const x of [-.709,.709])circle(f,brass,x,.726,3.234,.037);
  lamp(f,l,-1.332,.837,.657,c);blossoms(f,1.332,.837,.657,b);
  // The two back stiles support the valance. Keep the headboard clear.
  for(const s of sides)drum(f,oak,s*.925,1.923,.39,.047,.931);
  for(const j of [-1,0,1]){
    const x=j*.52;
    circle(f,brass,x,2.354-.133*Math.abs(j),.264,.243,.058);
    circle(f,b,x,2.354-.133*Math.abs(j),.326,.209,.031);
    oval(l,milk,x,2.354-.133*Math.abs(j),.369,.063);
  }
}
function sofa(f,c,b){
  const seam=shade(c,.46),piping=shade(c,.71);
  for(const s of sides)for(const v of [.56,1.63])turned(f,s*1.132,0,v,.322,.101);
  f.block(walnut,0,.294,1.093,2.704,.141,1.437,.131);
  f.block(seam,0,.488,1.095,2.83,.326,1.49,.219);
  f.block(c,0,.488,1.82,2.632,.232,.112,.265);
  f.block(seam,0,1.097,.51,2.753,1.427,.499,.238);
  for(let j=-1;j<=1;j++){
    const x=j*.719;
    f.form(c,x,0,.626,[[.609,.663,.272,.084],[.8,.716,.433,.053],
      [1.544,.716,.427,-.065],[1.727,.705,.388,-.109],[1.823,.644,.271,-.122],[1.856,.552,.186,-.124]],.212);
    for(let k=-1;k<=1;k++)for(const y of [1.21,1.503]){
      const z=.875-.156*(y-.81);
      circle(f,piping,x+.217*k,y,z-.014,.052,.031);
      circle(f,seam,x+.217*k,y,z+.012,.028,.016);
    }
    for(const s of sides)f.rod(seam,[x+.348*s,.89,.852],[x+.348*s,1.714,.688],.012);
    f.block(c,x,.759,1.301,.713,.282,1.187,.368);
    f.block(piping,x,.764,1.301,.719,.028,1.197,.3);
  }
  for(const s of sides){
    f.block(c,s*1.247,.848,1.104,.342,.769,1.521,.316);
    f.rod(c,[s*1.247,1.215,.474],[s*1.247,1.215,1.848],.204,.195,18);
    circle(f,seam,s*1.247,1.215,1.842,.193,.031);
    circle(f,c,s*1.247,1.215,1.876,.157,.021);
    circle(f,brass,s*1.247,1.215,1.894,.028,.016);
    const cushion=(x,y,z)=>[s*(.811+x+.217*y),1.176+y-.217*x,1.095+z-.312*y];
    const ring=(r,z)=>[[-.6,-1],[.6,-1],[1,-.74],[1,.67],[.64,1],[-.62,1],[-1,.71],[-1,-.72]]
      .map(([x,y])=>cushion(.264*r*x,.269*r*y,z));
    const p=ring(1,.026),q=ring(.839,.144),tint=s<0?b:milk;
    f.join(tint,ring(.91,-.115),p);f.join(tint,p,q);
    for(let j=0;j<8;j++){
      f.tri(tint,q[j],q[(j+1)%8],cushion(0,0,.177));
      f.rod(s<0?milk:b,p[j],p[(j+1)%8],.012);
    }
    circle(f,s<0?milk:b,s*.811,1.176,1.267,.036,.015);
  }
  for(let j=-7;j<=7;j++)circle(f,brass,j*.164,.46,1.878,.016,.009);
}
function cupboard(f,c,b,id){
  f.block(walnut,0,1.287,.369,2.337,2.574,.154,.055);
  for(const s of sides)f.box(walnut,1.12*s,1.327,.777,.098,2.39,.801);
  f.block(walnut,0,.536,.713,2.281,1.069,.844,.059);
  for(const y of [.21,1.07,1.743,2.548])f.block(oak,0,y,.724,2.436,.127,1.01,.052);
  for(const s of sides){
    f.box(c,s*.556,.65,1.173,1.041,.695,.106);
    f.box(b,s*.556,.65,1.237,.84,.52,.034);handle(f,s*.207,.696,1.24);
  }
  for(let j=0;j<11;j++){
    const x=-.965+j*.189,h=.318+.239*Math.abs(sin(j*4.24+id));
    f.box([c,b,brass,sage,milk][(id+j)%5],x,1.139+h/2,.908,.156,h,.421);
    f.box(straw,x,1.237,1.124,.136,.026,.021);
  }
  for(let j=-2;j<=2;j++){
    const x=j*.39;
    drum(f,j%2?milk:c,x,1.81,.92,.148,.353,.168,12);
    drum(f,brass,x,2.167,.92,.172,.039,.128,12);
    f.box(j%2?b:milk,x,1.99,1.086,.169,.086,.014);
  }
  vase(f,-.77,2.62,.71,milk);
  f.block(b,.29,2.784,.72,1.088,.309,.64,.111);
  f.block(oak,.29,2.967,.72,1.126,.079,.686,.092);handle(f,.29,2.809,1.034);
}
function dining(f,c,b){
  displayFood(f.parent,0,1.13,1.896,.87);
  const z=1.603;
  turned(f,0,.041,z,.838,.157);
  for(let i=0;i<4;i++){
    const a=i*PI/2+.785;
    hose(f,[walnut],.059,[[0,.272,z],[.185*sin(a),.106,z+.185*cos(a)],
      [.402*sin(a),.085,z+.402*cos(a)],[.446*sin(a),.028,z+.446*cos(a)]],6);
  }
  drum(f,walnut,0,.807,z,.668,.095,.701);
  drum(f,brass,0,.891,z,.717,.039);
  drum(f,milk,0,.93,z,.728,.049,.722,36);
  for(let i=0;i<32;i++){
    const a=i*PI/16;
    oval(f,i%2?c:b,.696*sin(a),.956,z+.696*cos(a),.019,.019,.019,6,3);
  }
  f.box(c,0,.987,z,.363,.014,1.348);
  for(const s of sides){
    const x=.975*s,back=x+.218*s;
    for(const a of sides)for(const d of sides){
      const k=x+.159*a,q=z+.166*d;
      f.rod(walnut,[k+.039*a,.019,q+.033*d],[k,.533,q],.025,.043);
      drum(f,brass,k+.037*a,0,q+.032*d,.031,.061);
    }
    drum(f,walnut,x,.481,z,.284,.084,.315);
    drum(f,brass,x,.564,z,.308,.031);
    drum(f,b,x,.595,z,.298,.079,.281);
    // Continuous bentwood hoop and curved back splats.
    hose(f,[walnut],.04,[[back,.531,z-.196],[back+.052*s,1.13,z-.239],
      [back+.091*s,1.341,z-.194],[back+.099*s,1.414,z],[back+.091*s,1.341,z+.194],
      [back+.052*s,1.13,z+.239],[back,.531,z+.196]],16);
    hose(f,[oak],.024,[[back,.678,z-.038],[back+.044*s,.937,z-.121],
      [back+.079*s,1.187,z-.139],[back+.083*s,1.254,z],
      [back+.079*s,1.187,z+.139],[back+.044*s,.937,z+.121],[back,.678,z+.038]],12);
    f.rod(brass,[back+.047*s,1.083,z-.236],[back+.047*s,1.083,z+.236],.013);
    tea(f,.414*s,.986,z-.118*s,b);
  }
  // An enamel pot with a loop handle, curled spout and a plate of pastries.
  const v=z-.243;
  oval(f,linen,0,1.129,v,.177,.166,.177);
  drum(f,b,0,1.229,v,.151,.043,.117,14);
  oval(f,brass,0,1.307,v,.044);
  hose(f,[b],.023,[[-.118,1.224,v],[-.238,1.222,v],[-.259,1.134,v],[-.125,1.059,v]],10);
  f.rod(linen,[.099,1.122,v],[.208,1.167,v],.081,.042);
  f.rod(linen,[.207,1.163,v],[.26,1.267,v],.042,.031);
  drum(f,milk,0,1,z+.293,.217,.041,.258);
  for(let k=0;k<3;k++){
    const x=.119*cos(k*2.09),q=z+.293+.108*sin(k*2.09);
    drum(f,0xb68e5c,x,1.041,q,.086,.045,.089,10);
    drum(f,milk,x,1.089,q,.082,.017,.078,10);
    oval(f,red,x,1.122,q,.041,.032,.042,8,4);
  }
}
function kitchen(f,c,b){
  // Tiled range, bead-and-panel doors and a recessed brass oven pull.
  f.block(walnut,0,.136,.805,2.69,.223,1.02,.13);
  f.block(c,0,.655,.811,2.84,1.003,1.111,.092);
  f.block(oak,0,1.155,.844,2.936,.123,1.255,.069);
  f.block(milk,0,1.219,.844,2.957,.092,1.276,.043);
  for(let j=0;j<4;j++)for(let k=-5;k<=5;k++){
    const x=k*.256,y=1.401+j*.255;
    f.box((j+k)%2?linen:milk,x,y,.271,.249,.249,.047);
    if(j===1)for(const s of sides)
      f.tri(b,[x-.061,y,.298],[x+.061,y,.298],[x,y+.083*s,.298]);
  }
  const pull=(x,y,z)=>{
    for(const s of sides)circle(f,brass,x+s*.181,y,z,.037,.063);
    f.rod(brass,[x-.194,y,z+.074],[x+.194,y,z+.074],.026);
  };
  for(let i=-1;i<=1;i++){
    const x=.921*i;
    f.block(i?b:navy,x,.655,1.381,.874,.974,.093,.076);
    if(i){
      for(const [h,y] of [[.241,.982],[.586,.545]]){
        f.block(shade(b,.61),x,y,1.438,.771,h,.041,.061);
        f.block(b,x,y,1.463,.717,h-.054,.035,.062);
        pull(x,y+h*.16,1.491);
      }
    }else{
      f.block(slate,0,.561,1.432,.684,.493,.042,.157);
      f.block(0x152634,0,.561,1.461,.603,.418,.023,.196);
      for(const y of [.473,.671])f.box(slate,0,y,1.482,.544,.027,.015);
      pull(0,.851,1.487);
      for(let k=-1;k<=1;k++){
        circle(f,brass,k*.237,1.031,1.427,.076,.045);
        circle(f,milk,k*.237,1.031,1.471,.048,.033);
        f.box(red,k*.237,1.064,1.507,.019,.04,.01);
      }
    }
    f.block(c,x,2.782,.586,.914,1.037,.703,.088);
    f.box(milk,x,2.78,.945,.825,.954,.061);
    f.box(b,x,2.78,.988,.693,.821,.031);
    f.box(i===0?teal:linen,x,2.78,1.012,.653,.781,.024);
    if(i===0){
      for(const y of [2.441,2.824]){
        f.box(oak,x,y,1.123,.648,.046,.226);
        for(const j of sides){
          drum(f,j>0?milk:b,j*.134,y+.025,1.108,.088,.168,.106);
          circle(f,straw,j*.134,y+.109,1.2,.039,.012);
        }
      }
      continue;
    }
    handle(f,x-i*.27,2.481,1.018);
    for(const y of [2.482,3.046])drum(f,brass,x+i*.396,y,.991,.019,.111);
  }
  for(const y of [2.254,3.312])f.block(walnut,0,y,.635,2.884,.086,.81,.061);
  f.box(straw,0,3.363,.664,2.904,.028,.826);
  f.block(navy,-.891,1.269,.823,.81,.04,.674,.25);
  f.block(0x739ca5,-.891,1.281,.823,.72,.04,.561,.221);
  hose(f,[brass],.039,[[-.91,1.254,.44],[-.91,1.671,.44],[-.91,1.796,.569],[-.91,1.721,.791],[-.91,1.642,.8]],17);
  for(const s of sides)drum(f,brass,-.91+s*.178,1.259,.435,.061,.117,.045);
  drum(f,navy,0,1.265,.917,.333,.046);
  drum(f,red,0,1.312,.917,.196,.285,.266);
  drum(f,cream,0,1.597,.917,.27,.049,.228);
  oval(f,walnut,0,1.683,.917,.056);
  hose(f,[walnut],.029,[[-.209,1.526,.917],[-.228,1.879,.917],[0,1.978,.917],[.233,1.86,.917],[.213,1.526,.917]],17);
  f.rod(red,[.113,1.389,.924],[.413,1.622,.963],.09,.062,8);
  f.rod(brass,[.473,2.102,.46],[1.295,2.102,.46],.026);
  for(let i=0;i<3;i++){
    const x=.57+i*.299;
    f.rod(brass,[x,2.124,.46],[x,1.867,.47],.018);
    circle(f,i%2?brass:b,x,1.811,.465,.123,.046);
    circle(f,i%2?oak:milk,x,1.811,.516,.091,.019);
  }
  f.block(oak,1.017,1.296,.945,.61,.05,.751,.135);
  for(let j=-1;j<=1;j++)oval(f,j===1?straw:0x9b4c2f,1+j*.121,1.44,.93+.143*sin(2*j),.145,.137,.158);
}
function bath(f,c,b){
  for(const s of sides)for(const z of [.765,1.554]){
    const x=s*.81;
    oval(f,brass,x,.171,z,.123,.152,.105);
    for(let j=-1;j<=1;j++)oval(f,brass,x+j*.053,.054,z+.064,.043,.053,.073,8,5);
  }
  // Sweep the enamel over the rolled lip and down the inner wall.
  let last;
  for(const [w,d,y,tint] of [[.881,.413,.187,milk],[.976,.482,.244,brass],[1.04,.513,.338,milk],
      [1.233,.638,.846,milk],[1.25,.645,.871,c],[1.255,.648,.908,brass],[1.31,.691,.944,linen],
      [1.316,.697,.996,linen],[1.28,.677,1.043,milk],[1.18,.584,1.04,linen],[1.128,.531,.989,milk],[1.073,.487,.775,teal]]){
    const next=Array.from({length:40},(_,i)=>{
      const a=i*PI/20;
      return [w*sin(a),y+.122*sin(a)**6,1.173+d*cos(a)];
    });
    if(last)f.join(tint,last,next);last=next;
  }
  oval(f,0x8acebf,0,.962,1.173,1.122,.024,.523,32,5);
  for(let j=0;j<23;j++)oval(f,linen,.803*sin(j*4.53),.979+.047*cos(j*1.72),1.18+.277*cos(j*.7),.068+(j%3)*.046,.087,.109,10,6);
  hose(f,[brass],.045,[[-1.19,0,.398],[-1.19,2.62,.398],[-1.13,2.942,.49],[-.95,3.052,.831],[-.818,2.91,1.009]],24);
  drum(f,brass,-.818,2.742,1.009,.263,.206,.051);
  drum(f,walnut,-.818,2.724,1.009,.24,.031);
  for(let i=0;i<10;i++)drum(f,brass,-.818+.18*sin(i*PI/5),2.713,1.009+.18*cos(i*PI/5),.016,.013);
  for(const s of sides){
    circle(f,brass,-1.17+s*.16,1.22,.44,.09,.164);
    circle(f,s>0?b:c,-1.17+s*.16,1.22,.604,.062,.017);
  }
  // Narrow pleats wrap the rail. Individual rings leave air above the cloth.
  f.rod(brass,[1.256,3.207,.261],[1.256,3.207,2.216],.027);
  oval(f,brass,1.256,3.207,2.226,.061);
  for(let j=0;j<9;j++){
    const z=.54+j*.177,x=1.25+.069*cos(j*PI);
    f.rod(brass,[x,3.008,z],[1.256,3.234,z],.023);
    const section=(a,h)=>[1.257+.069*cos(a*PI),h,.54+a*.177];
    for(const [y,v,t] of [[.281,.375,b],[.375,.421,straw],[.421,.55,milk],[.55,2.886,j%2?shade(c,.68):c],[2.886,2.938,straw],[2.938,3.046,b]]){
      const a=section(j,y),q=section(j+1,y),k=section(j,v),r=section(j+1,v);
      f.tri(t,a,q,r);f.tri(t,a,r,k);
    }
  }
  circle(f,walnut,.07,2.287,.214,.719);
  circle(f,brass,.07,2.287,.249,.678);
  circle(f,0xa3cbca,.07,2.287,.289,.589);
  for(const a of [-.19,-.021]){
    f.rod(0xddebdf,[a-.22,2.156,.328],[a+.269,2.644,.328],a<-.1?.026:.012);
  }
  f.block(oak,.056,1.553,.372,1.561,.082,.469,.062);
  for(let j=0;j<3;j++){
    const x=.261+j*.187;
    drum(f,j===1?c:b,x,1.592,.424,.076,.18+j*.046);
    drum(f,brass,x,1.772+j*.046,.424,.041,.066);
  }
  for(let j=0;j<2;j++)f.block(j?milk:c,-.296,1.66+.123*j,.43,.55,.12,.326,.227);
}
const cream=milk,slate=0x376074;
// A small clockwork turntable beside the casement. The flared brass bell
// is hollow, with pressed ribs, a rolled rim and a visible record spindle.
function gramophone(g,f,c,b){
  const x=-.503,y=1.049,z=.827;
  f.block(walnut,x,y+.135,z,.927,.209,.616,.123);
  for(const k of [.051,.251])f.block(oak,x,y+k,z,1.001,.057,.668);
  for(let j=-4;j<=4;j++)f.box(brass,x+j*.052,y+.158,z+.312,.017,.112,.019);
  for(const s of sides)circle(f,brass,x+s*.356,y+.146,z+.306,.048);
  drum(f,brass,x+.04,y+.284,z,.286,.04,.291,24);
  const disc=group(g,x+.04,y+.329,z),vinyl=new Figure(disc);
  drum(vinyl,navy,0,0,0,.281,.018,.281,32);
  drum(vinyl,c,0,.02,0,.095,.013,.095,16);
  drum(vinyl,milk,0,.033,0,.016,.014);
  vinyl.tri(0x405267,[.071,.021,.068],[.026,.021,.272],[.173,.021,.217]);
  bake(vinyl);
  hose(f,[brass],.016,[[x+.317,y+.26,z-.165],[x+.317,y+.436,z-.165],[x+.233,y+.432,z-.059],[x+.206,y+.366,z+.057]],8);
  hose(f,[brass],.046,[[x-.36,y+.199,z-.205],[x-.428,y+.546,z-.225],[x-.344,y+.653,z-.21],[x-.195,y+.742,z-.14]],12);
  let prev;
  for(const [d,r] of [[0,.052],[.142,.078],[.323,.129],[.464,.217],[.516,.301],[.544,.403]]){
    const ring=Array.from({length:20},(_,j)=>{
      const a=j*PI/10,q=r*(j%2?.97:1);
      return [x-.195+.38*d+q*(.901*cos(a)-.18*sin(a)),y+.742+.413*d+.91*q*sin(a),
        z-.14+.819*d-q*(.43*cos(a)+.37*sin(a))];
    });
    if(prev)for(let j=0;j<20;j++){
      const k=(j+1)%20,t=j%2?brass:straw;
      f.tri(t,prev[j],ring[j],ring[k]);f.tri(t,prev[j],ring[k],prev[k]);
      if(d>.54)f.rod(brass,ring[j],ring[k],.018);
    }
    prev=ring;
  }
  f.rod(walnut,[x-.212,y+.736,z-.158],[x-.144,y+.808,z-.031],.046,.066);
  return t=>{disc.rotation.y=t*2.53;};
}
function radio(f,l,c,b){
  const x=-.55;
  f.block(walnut,x,1.396,.795,.893,.697,.51,.251);
  f.block(oak,x,1.396,1.037,.812,.621,.061,.094);
  f.box(brass,x,1.527,1.074,.707,.193,.034);
  l.box(0xefd5a5,x,1.528,1.096,.654,.148,.018);
  for(let i=-8;i<=8;i++)f.box(navy,x+i*.036,1.543,1.11,.009,i%4?.04:.087,.012);
  f.box(red,x-.079,1.52,1.126,.016,.142,.012);
  for(const s of sides){
    circle(f,navy,x+s*.267,1.245,1.072,.092,.058);
    circle(f,brass,x+s*.267,1.245,1.133,.051);
  }
  for(let i=-4;i<=4;i++)f.box(walnut,x+i*.036,1.249,1.083,.017,.174,.029);
  f.rod(brass,[x-.346,1.722,.708],[x-.612,2.327,.713],.015,.01,6);
}
function drapery(g,f,l,c,b,id){
  f.rod(brass,[-1.491,3.918,.57],[1.491,3.918,.57],.046);
  for(const s of sides){
    oval(f,brass,1.508*s,3.918,.57,.083);
    for(let j=0;j<6;j++){
      const x=s*(.796+j*.12),tint=j%2?shade(c,.71):c;
      f.form(tint,0,0,.634+(j%2)*.059,
        [[1.065,.157,.094,0,x],[1.369,.144,.122,.033,x+.046*s],
         [1.836,.104,.119,.043,s*(.983+j*.069)],[2.33,.155,.127,.091,s*(.893+j*.11)],
         [3.84,.18,.125,.021,s*(.622+j*.146)]],.35);
      f.rod(brass,[s*(.622+j*.146),3.786,.692],[s*(.622+j*.146),3.964,.61],.022);
    }
    f.block(straw,s*1.161,1.816,.744,.46,.116,.193,.126);
    f.rod(brass,[s*1.038,1.824,.842],[s*.979,1.625,.862],.019);
    drum(f,brass,s*.979,1.494,.862,.061,.144,.034,10);
  }
  f.block(milk,0,.963,.584,2.89,.137,.872,.094);
  f.block(walnut,0,.475,.49,2.273,.896,.657,.077);
  for(let i=-9;i<=9;i++)f.block(b,.115*i,.566,.823,.093,.576,.111,.37);
  for(const y of [.282,.845])f.rod(brass,[-1.139,y,.886],[1.139,y,.886],.019);
  blossoms(f,.838,1.043,.742,b);
  for(let j=0;j<3;j++){
    f.box([b,c,walnut][j],.35,1.091+j*.112,.84,.432,.103,.364);
    f.box(milk,.35,1.091+j*.112,1.034,.398,.057,.025);
  }
  if(id%3===2)return gramophone(g,f,c,b);
  radio(f,l,c,b);
}

function* furnish(root,plan,id,height,front){
  const [name,kind,baseSize,c,b,,residentScale=1]=plan;
  const room=plans[cottageIndex(id)],pieces=appointments(room,furnishing);
  const size=baseSize*residentScale*furnishing;
  const f=new Figure(root),l=new Figure(root),actions=[],solids=pieces.flatMap(item=>item.boxes);
  root.name=room.name;
  height=Math.min(5.34,height);
  parquet(root,plan,id,front,residentScale,furnishing,room,solids,size);
  yield;
  prints(root,plan,id,height,room,pieces);
  ceiling(f,l,b,c,height,front,id);
  for(const s of sides){
    // The outside corner of the casing otherwise crosses the angled
    // canvas by 0.0013 room units. Leave the eleven approved houses intact.
    const x=2.017*s,back=front-(id===43||id>=81?.038:0);
    f.box(b,x,1.1,back-.199,.259,2.2,.229);
    f.box(walnut,x,height/2,back-.11,.147,height,.128);
  }
  bake(f);bake(l,glow);yield;
  const kit={turned,tea,blossoms,lamp,circle};
  for(const {type,bay:i,x,z,yaw,scale} of pieces){
    if(i>=0){
      const a=(i-3)*PI/4;
      const surround=group(root,4.83*sin(a),0,-4.83*cos(a),-a);
      const trim=new Figure(surround),bulbs=new Figure(surround);
      panelling(trim,bulbs,c,b,height,i);bake(trim);bake(bulbs,glow);
    }
    const bay=group(root,x,.011,z,yaw);
    bay.scale.setScalar(scale);bay.name=type;
    const m=new Figure(bay),lights=new Figure(bay);
    switch(type){
      case 'bread':displayFood(bay,1.187,1.23,0,1);break;
      case 'oats':displayFood(bay,0,1.88,0,1);break;
      case 'galley':displayFood(bay,0,3.23,.813,1);break;
      case 'trolley':
        displayFood(bay,-.294,1.4,0,1);
        displayFood(bay,.419,1.33,.192,1);
        break;
      case 'bushel':displayFood(bay,0,1.06,0,1);break;
    }
    switch(type){
      case 'canopy':
        bed(m,lights,c,b,id);
        for(const s of sides){
          drum(m,oak,s*.925,1.146,3.116,.043,1.747);
          oval(m,brass,s*.925,2.929,3.116,.084);
          m.rod(oak,[s*.925,2.831,.364],[s*.925,2.831,3.116],.051);
        }
        for(let j=-5;j<=5;j++){
          const tint=j%2?milk:c;
          m.box(tint,j*.187,2.817,1.751,.186,.059,2.79);
          oval(m,tint,j*.187,2.772,3.153,.095,.154,.051,8,5);
        }
        break;
      case 'sofa':sofa(m,c,b);break;
      case 'portrait':framedPrint(m);break;
      case 'clock':actions.push(regulator(bay,m,lights,b,height));break;
      case 'tea':dining(m,c,b);break;
      case 'archive':cupboard(m,c,b,id);break;
      case 'range':kitchen(m,c,b);break;
      case 'bath':bath(m,c,b);break;
      case 'drape':{
        const turn=drapery(bay,m,lights,c,b,id);if(turn)actions.push(turn);break;
      }
      default:{
        // Only articulated parts need a child mesh.
        const turn=newJoinery(type,m,lights,c,b,kit,()=>{
          const axle=group(bay),detail=new Figure(axle);
          return {axle,detail,finish:()=>bake(detail)};
        });
        if(turn===false)special(type,m,lights,c,b,id,kit);
        else if(turn)actions.push(turn);
      }
    }
    bake(m);bake(lights,glow);
    yield;
  }
  const [cx,cz]=room.host||[0,0];
  const host=kind?group(root,cx,.013,cz):null;
  const hostRadius=.527*residentScale*furnishing;
  const facing=room.stance?.yaw??-Math.sign(cx)*(kind==='seaLion'||kind==='rabbit'?.808:.4);
  const contacts=room.stance?.contacts.map(([z,r])=>[z*size,r*size]);
  if(host)host.name=name;
  // Home poses use walking or resting bodies. The routines on the stage
  // have separate rigs with hats, juggling paws or a permanently raised chin.
  let pivot;
  if(kind==='cat'){
    const pet=playableCat(host,2);
    pet.root.scale.setScalar(size);pivot=pet.head;
    pet.tail.rotation.z=.6;
    actions.push(t=>{pet.tail.rotation.z=.61+.28*sin(2.47*t);});
  }else if(kind==='crane'){
    pivot=astronomer(host,size);
  }else if(host){
    const {head,neck}=performer(host,kind,size,id%3);
    if(kind==='horse')actions.push(breakfast(neck,head));
    else pivot=head||neck;
  }
  if(pivot){
    const rest=pivot.rotation.clone();
    actions.push(t=>{
      pivot.rotation.x=rest.x+.065*sin(t*1.94)+.033*cos(t*3.14);
      pivot.rotation.y=rest.y+.199*sin(t*.84+id);
    });
  }
  // Use the same indexed surfaces and smooth normals as the open park.
  // Only the host's own prints need separate disposal on departure.
  host?.traverse(o=>{
    if(o.isMesh&&o.material.map)o.userData.privatePrint=true;
  });
  if(mobile)root.traverse(n=>{if(n.isMesh)packSurface(n.geometry);});
  return {
    update(t,x,z){
      if(host)host.rotation.y=room.stance?.fixed?facing:facing+.025*sin(t*.87);
      if(pivot)pivot.rotation.z=.028*sin(t*1.48);
      for(const move of actions)move(t);
    },
    hit(x,z,y,r,person){
      if(person&&host){
        if(contacts){
          const s=sin(host.rotation.y),c=cos(host.rotation.y);
          for(const [offset,radius] of contacts){
            if((x-cx-offset*s)**2+(z-cz-offset*c)**2<(r+radius)**2)return true;
          }
        }else if((x-cx)**2+(z-cz)**2<(r+hostRadius)**2)return true;
      }
      return intersects(solids,x,z,y,r);
    }
  };
}

// The shell and the joinery use the same pair of original openings.
export function windowBays(id){return plans[cottageIndex(id)].windows;}
function casements(scene,id,n,h,scale){
  const root=group(scene);root.scale.setScalar(scale);
  const glass=reflectiveGlass(0x93bed2,true);
  const wall=4.83-radius*.97*cos(2*PI/n),half=radius*.97*sin(2*PI/n);
  const r=1.011,base=1.423,spring=2.46,top=(h-.137)/scale;
  const arc=i=>[r*cos(i*PI/24),spring+r*sin(i*PI/24)];
  const contour=[[-r,base],[r,base],...Array.from({length:25},(_,i)=>arc(i))];
  const pane=new T.ShapeGeometry(new T.Shape(contour.map(([x,y])=>new T.Vector2(x,y))));
  const sill=(.49-.137)/scale;
  for(const i of windowBays(id)){
    const a=(i-3)*PI/4,g=group(root,4.83*sin(a),0,-4.83*cos(a),-a);
    const f=new Figure(g),color=houseColour(id);
    function quad(c,p,q,u,v){f.tri(c,p,q,u);f.tri(c,p,u,v);}
    const span=(c,x,w,y,H)=>quad(c,[x,y,wall],[w,y,wall],[w,H,wall],[x,H,wall]);
    span(navy,-half,half,-.137/scale,sill);
    span(color,-half,half,sill,base);
    for(const s of sides){
      span(color,s*r,s*half,base,top);
      f.box(navy,s*(r+.079),(base+spring)/2,wall-.05,.164,spring-base,.108);
      f.box(milk,s*(r+.015),(base+spring)/2,wall-.113,.06,spring-base,.054);
      f.box(oak,s*(r+.057),(base+spring)/2,.126,.128,spring-base,.164);
    }
    for(let j=0;j<24;j++){
      const [x,y]=arc(j),[u,v]=arc(j+1);
      quad(color,[x,y,wall],[u,v,wall],[u,top,wall],[x,top,wall]);

    }
    for(let j=0;j<contour.length;j++){
      const p=contour[j],q=contour[(j+1)%contour.length];
      quad(milk,[...p,wall],[...q,wall],[...q,.128],[...p,.128]);
    }
    // Keep each rounded moulding clear of the reveal. Matching the exact
    // reveal radius draws two different colours on the same inner arch.
    arch(f,[navy],0,spring,wall-.05,r-.009,.167,.107,24);
    arch(f,[milk],0,spring,wall-.113,r-.024,.07,.054,24);
    arch(f,[oak],0,spring,.126,r-.017,.14,.164,24);
    f.block(navy,0,base-.056,wall-.052,2.422,.147,.358,.074);
    f.block(milk,0,base-.012,.139,2.277,.082,.353,.087);
    const plane=(wall+.128)*.5;
    f.box(milk,0,(base+spring+r)/2,plane,.059,spring+r-base,.082);
    f.box(milk,0,spring,plane,r*2,.063,.091);
    f.finish();
    const light=new T.Mesh(pane,glass);light.name='Cottage glass';
    light.userData.solidGlass=true;light.position.z=plane;g.add(light);
  }
  return glass;
}

export function cottage(g,id,r,h,front,w,animations,n){
  const plan=houses[cottageIndex(id)],scale=r/radius,scene=group(g,0,.137,0);
  scene.name=plan[0]+' cottage';scene.userData.movingDoor=true;
  const glass=casements(scene,id,n,h,scale);
  // Fixed jambs and full-thickness leaves pivot around their outer stiles.
  const frame=new Figure(scene),archY=3.05-.137,leaves=[];
  const hinge=w*.862,plane=front-.131,door=plan[4],edge=.078;
  arch(frame,[navy],0,archY,front+.019,hinge-.047,w-hinge+.164,.198,32);
  arch(frame,[linen],0,archY,front+.115,hinge+.04,.081,.061,32);
  for(const s of sides){
    const leaf=group(scene,s*hinge,0,plane),f=new Figure(leaf);
    leaf.name='Inward door';
    const section=i=>{
      const a=i*PI/36,x=(hinge-.006)*sin(a),h=archY+(hinge-.006)*cos(a);
      return [[s*(x-hinge),0,-edge],[s*(x-hinge),h,-edge],[s*(x-hinge),h,edge],[s*(x-hinge),0,edge]];
    };
    let prev=section(0);
    f.tri(door,prev[0],prev[1],prev[2]);f.tri(door,prev[2],prev[3],prev[0]);
    for(let i=1;i<=18;i++){
      const next=section(i);f.join(door,prev,next);prev=next;
    }
    f.tri(door,prev[0],prev[1],prev[2]);f.tri(door,prev[2],prev[3],prev[0]);
    f.box(navy,s*(.011-hinge),(archY+hinge)/2,0,.013,archY+hinge-.01,.159);
    for(const t of sides){
      const a=s*(.224-hinge),post=(c,r,p,q)=>f.rod(c,[a,1.27,t*p],[a,1.27,t*q],r,r,14);
      post(brass,.111,.074,.106);post(walnut,.05,.105,.186);
      oval(f,brass,a,1.27,t*.21,.087);
    }
    bake(f);leaves.push({leaf,s});
    frame.box(navy,s*(hinge+w+.07)/2,archY/2,front+.019,w-hinge+.164,archY,.198);
    frame.box(linen,s*(hinge+.081),archY/2,front+.115,.081,archY,.061);
    for(const y of [.45,2.52])drum(frame,brass,s*hinge,y,plane,.087,.278,.087,12);
  }
  bake(frame);
  const u=sin(g.rotation.y),v=cos(g.rotation.y);
  let space,room,build,open=0,age=0,swing=0;
  const home=g.userData.tent.home={
    name:plan[0]+' Cottage',
    get refreshments(){return room?space:null;},
    get ready(){return !!room;},
    get opening(){return open;},
    hit(px,y,pz,tolerance,camera=false){
      const dx=px-g.position.x,dz=pz-g.position.z;
      if(Math.abs(dx)>r+1||Math.abs(dz)>r+1)return false;
      const x=dx*v-dz*u,z=dx*u+dz*v;
      const a=hinge-Math.abs(x),d=plane-z;
      if(Math.abs(d)<.23+tolerance&&a<tolerance&&a>hinge-w-.28-tolerance)return true;
      const along=T.MathUtils.clamp(a*cos(swing)+d*sin(swing),0,hinge);
      if((a-along*cos(swing))**2+(d-along*sin(swing))**2<(edge+tolerance)**2)return true;
      return !!room&&room.hit(x/scale,z/scale,(y-g.position.y-.137)/scale,tolerance/scale,!camera);
    }
  };
  animations.push((time,dt,visitor,distance,passenger,cat,guest=cat)=>{
    const point=guest??visitor,dx=point.x-g.position.x,dz=point.z-g.position.z,x=dx*v-dz*u,z=dx*u+dz*v;
    const dist=dx*dx+dz*dz,near=Math.abs(point.y-g.position.y)<5.61&&dist<(r+17)**2;
    if(near&&!space){
      space=group(scene);space.scale.setScalar(scale);
      space.visible=false;
      build=furnish(space,plan,id,(h-.172)/scale,front/scale);
    }
    // Allow time for an inward swing on exit. Do not shut on a guest standing
    // beside a door, including the free end where the arc is widest.
    const depth=plane-z;
    const atDoor=!!guest&&near&&Math.abs(x)<hinge+.79&&depth>-(open?3.26:2.82)&&depth<hinge+1.67;
    if(build&&near){
      // Warm one bay per tick on approach. A visit directly inside the
      // threshold also needs all solids before the first player step.
      do{
        const step=build.next();
        if(step.done){room=step.value;build=null;break;}
      }while((atDoor&&depth>-.99)||dist<r*r);
    }
    const approaching=!!room&&atDoor;
    if(near)age=0;else age+=dt;
    open=dt?T.MathUtils.clamp(open+dt*(approaching?1.59:-1.15),0,1):Number(approaching);
    swing=1.217*T.MathUtils.smoothstep(open,0,1);
    for(const {leaf,s} of leaves)leaf.rotation.y=-s*swing;
    if(!space)return;
    const opacity=room&&near?.055+.945*T.MathUtils.smoothstep(Math.sqrt(dist)-r,3.5,12):1;
    glass.opacity=dt?T.MathUtils.damp(glass.opacity,opacity,10,dt):opacity;
    if(glass.opacity>.999)glass.opacity=1;
    glass.depthWrite=glass.opacity===1;
    space.visible=!!room&&(glass.opacity<1||open>0||dist<r*r);
    if(space.visible)room.update(time,x/scale,z/scale);
    if(age>5&&dist>(r+26)**2){
      space.traverse(n=>{
        if(n.isMesh)n.geometry.dispose();
        if(n.userData.privatePrint){n.material.map.dispose();n.material.dispose();}
      });
      scene.remove(space);build=room=space=null;
    }
  });
  return home;
}
