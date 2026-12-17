// Hand-shaped profiles for the large household and the four new neighbours.
// All distances here use the original furniture scale. Shared materials and
// room streaming still belong to cottages.js.
import {Figure,makeCast} from './menagerie.js?v=54';
import {drum,hose,oval,PI,cos,sin,sides} from './scenics.js?v=54';
const milk=0xfff0cf,peach=0xe1a6ac,oak=0x946357,walnut=0x563737,navy=0x183045,
  teal=0x216560,straw=0xe9ce87,brass=0xc1a16c,red=0xaa3446,sage=0x568675,
  linen=0xfff9e7,ink=0x142230,sky=0x80bfcc,russet=0xd6674a,tau=2*PI;

// A closed spun profile. Adjacent rings share a seam instead of placing
// several cylinders with coincident caps on top of each other.
function lathe(f,x,z,rows,n=16){
  let ring;
  for(const [y,r,tint] of rows){
    const next=Array.from({length:n},(_,i)=>[x+r*sin(i*tau/n),y,z+r*cos(i*tau/n)]);
    if(ring)f.join(tint,ring,next);
    ring=next;
  }
  const [y,,tint]=rows.at(-1);
  for(let i=0;i<n;i++)f.tri(tint,[x,y,z],ring[i],ring[(i+1)%n]);
}
function fruit(f,x,y,z,r,tone){
  oval(f,tone,x,y,z,r,.93*r,r,9,5);
  f.rod(walnut,[x,y+.73*r,z],[x+.18*r,y+1.28*r,z],.09*r,.049*r);
  f.tri(sage,[x,y+.98*r,z],[x-.53*r,y+1.44*r,z+.15*r],[x-.92*r,y+1.16*r,z]);
}
function valance(f,c,b){
  f.rod(brass,[-1.81,4.146,.408],[1.81,4.146,.408],.04);
  for(const s of sides){
    f.rod(walnut,[s*1.536,4.146,.13],[s*1.536,4.146,.431],.057);
    oval(f,brass,s*1.811,4.146,.408,.087,.087,.087,9,5);
    for(let j=0;j<5;j++){
      const x=s*(1.029+j*.156);
      f.form(j%2?milk:c,x,0,.4,[[1.674+.016*j,.139,.198],[1.71+.016*j,.156,.205],
        [2.24,.079,.133,s*.012,s*(.354-j*.075)],[3.78,.151,.19],[4.144,.15,.171]],.36);
    }
    oval(f,b,s*1.427,2.24,.416,.286,.078,.125);
    f.rod(brass,[1.29*s,2.223,.477],[1.168*s,1.98,.537],.017,.026);
    drum(f,straw,s*1.168,1.797,.537,.073,.197,.029,9);
  }
}
// The astronomer's muffler is a single sweep. Its three colours meet
// at shared cross sections, without overlapping caps at the stripes.
export function astronomer(host,size){
  const bird=makeCast([],new Set())(host,'crane',[0,0,0],size,0,'performer');
  const cloth=new Figure(bird.getObjectByName('Neck'));
  const cut=(y,u,v)=>[.107*u,y+.107*v*Math.SQRT1_2,.28-y+.107*v*Math.SQRT1_2];
  cloth.surface(0xde393d,9,[.218,.263],cut,[0]);
  cloth.surface(milk,9,[.263,.308],cut,[]);
  cloth.surface(0xde393d,9,[.308,.354],cut,[1]);
  cloth.tri(0xde393d,[-.061,.29,-.07],[.061,.29,-.07],[.119,.132,-.32]);
  cloth.finish().children.at(-1).name='Stargazer scarf';
  return bird.getObjectByName('Head');
}
export function breakfast(neck,head){
  // The head is a child of the neck. At full dip the muzzle reaches the
  // middle of the dish at y=1.85. Keep all four feet planted during the nod.
  return t=>{
    const age=t%9.6;
    const ease=v=>{const x=Math.min(1,Math.max(0,v));return x*x*(3-2*x);};
    const dip=ease((age-.9)/2.35)-ease((age-5.36)/2.22);
    const chew=(1+sin(t*8.6))*.5*dip;
    neck.rotation.x=.022+dip*.548-.032*chew;
    neck.rotation.y=(1-dip)*(.17+.064*cos(.8*t));
    head.rotation.x=.07+dip*.15-.038*chew;
    head.rotation.y=(1-dip)*(.24+.062*sin(1.29*t));
    head.rotation.z=.036*sin(t*1.9)*(1-dip);
  };
}
function launch(f,c,b,{circle}){
  // Clipped stern and bow fit the diagonals of the room, leaving a
  // continuous mattress longer than a standing horse, including its tail.
  for(const x of [-1.7,1.7])f.block(walnut,x,.135,1.49,.26,.27,1.39,.18);
  f.form(teal,0,0,1.426,[[.146,4.319,1.51],[.302,4.918,1.725],
    [.613,5.588,1.967],[.721,5.72,2.02,0,0,brass],[.812,5.77,2.05,0,0,milk]],.466);
  f.form(linen,0,0,1.43,[[.81,5.53,1.957],[.89,5.711,2.06],[1.04,5.706,2.032],
    [1.109,5.49,1.93],[1.126,5.18,1.81]],.47);
  for(let j=-2;j<=2;j++){
    const x=j*.609;
    circle(f,brass,x,.489,2.315,.115,.079);
    circle(f,navy,x,.489,2.392,.077,.024);
  }
  // Folded signal blanket, turning over the gunwale as one cloth.
  for(let i=0;i<11;i++){
    const x=.344+i*.11,d=x+.11;
    const path=[[.619,1.139],[2.301,1.139],[2.416,1.113],[2.493,1.021],[2.497,.376]];
    for(let k=1;k<path.length;k++){
      const [z,y]=path[k-1],[w,h]=path[k],tint=i===1||i===9?milk:i===3||i===7?brass:b;
      f.tri(tint,[x,y,z],[d,y,z],[d,h,w]);f.tri(tint,[x,y,z],[d,h,w],[x,h,w]);
    }
  }
  for(const s of sides){
    const x=s*1.964;
    f.form(c,x,0,1.411,[[1.079,.739,1.284],[1.24,.823,1.36],[1.522,.557,1.281,0,s*.156],[1.576,.351,1.101,0,s*.18]],.28);
    f.rod(milk,[x,1.299,1.999],[x,1.299,2.121],.128,.084,10);
    f.rod(oak,[s*1.069,1.864,.287],[-s*1.239,3.524,.313],.041);
    oval(f,oak,s*1.128,3.469,.312,.167,.206,.061);
  }
  for(const [t,r,z] of [[walnut,.931,.326],[brass,.899,.379],[navy,.798,.442],[sky,.713,.494]])circle(f,t,0,2.774,z,r,.061);
  for(let i=0;i<12;i++)circle(f,milk,.844*sin(i*PI/6),2.774+.844*cos(i*PI/6),.446,.024,.012);
  f.form(b,0,0,.62,[[2.39,.701,.12],[2.554,1.108,.239],[2.619,1.184,.242,0,0,milk]],.17);
  f.rod(walnut,[0,2.589,.628],[0,3.39,.628],.02);
  f.tri(linen,[-.042,3.321,.636],[-.485,2.677,.636],[-.042,2.677,.636]);
  f.tri(c,[.042,3.219,.636],[.389,2.677,.636],[.042,2.677,.636]);
}
function porridge(f,c,b){
  lathe(f,0,0,[[0,.48],[.077,.512,navy],[.122,.5,brass],[.171,.373,c],
    [.261,.19,c],[.383,.154,c],[1.049,.123,teal],[1.117,.199,brass],[1.233,.183,brass],
    [1.419,.34,teal],[1.492,.54,walnut],[1.583,.562,oak],[1.627,.548,brass],
    [1.629,.341,milk],[1.762,.487,milk],[1.847,.501,b],[1.902,.532,linen],
    [1.927,.512,linen],[1.916,.464,brass],[1.848,.432,milk],[1.851,.423,straw]],20);
  for(let i=0;i<16;i++){
    const a=i*2.4,r=.284+.097*cos(i*3.23);
    oval(f,i%4===2?russet:milk,r*cos(a),1.853,r*sin(a),.026,.012,.049,6,3);
  }
  fruit(f,.274,1.929,.204,.099,b);
}
function galley(f,c,b,{circle}){
  f.block(walnut,0,.832,.861,2.635,1.664,1.124,.081);
  for(const s of sides){
    f.box(teal,.648*s,.859,1.449,1.22,1.455,.105);
    f.box(c,.648*s,.859,1.498,1.028,1.244,.064);
    circle(f,brass,.219*s,.981,1.522,.067,.074);
  }
  f.block(oak,0,1.694,.917,2.806,.142,1.265,.073);
  f.block(teal,0,2.461,.348,2.589,1.39,.133,.11);
  for(const x of [-.796,0,.796]){
    const tone=x<0?b:x>0?c:teal;
    lathe(f,x,.856,[[1.768,.253],[1.846,.327,brass],[2.537,.318,milk],[2.617,.349,tone],[2.673,.235,tone],[2.687,.177,brass]],14);
    oval(f,brass,x,2.73,.856,.074,.072,.074,8,4);
    circle(f,tone,x,2.173,1.153,.193,.04);
    for(let i=-1;i<=1;i++)oval(f,straw,x+i*.063,2.184-Math.abs(i)*.03,1.201,.022,.079,.013,7,4);
  }
  f.block(oak,0,3.017,.731,2.802,.122,1.001,.1);
  for(let j=-2;j<=2;j++)fruit(f,j*.352,3.23,.813,.17,j%3?b:sage);
}
function chartDesk(f,l,c,b,{lamp,circle}){
  for(const side of sides){
    f.block(teal,side*1.066,.819,1.029,.583,1.637,1.203,.097);
    for(let j=0;j<3;j++){
      f.box(oak,side*1.066,j*.468+.414,1.659,.522,.417,.098);
      circle(f,brass,side*1.066,j*.468+.42,1.704,.057,.048);
    }
  }
  f.block(walnut,0,1.672,1.024,2.874,.145,1.384,.09);
  f.box(milk,.259,1.758,1.04,1.79,.028,1.102);
  for(let j=-2;j<=2;j++)f.box(brass,.259,1.778,1.04+j*.184,1.772,.01,.008);
  for(let j=0;j<4;j++)oval(f,sage,-.291+j*.347,1.79,1.04+.196*cos(j*2),.146,.012,.107,9,4);
  for(const s of sides)f.rod(linen,[.259+s*.862,1.829,.448],[.259+s*.862,1.829,1.611],.083);
  lamp(f,l,-1.017,1.747,.872,b);
  for(let i=0;i<3;i++){
    const x=.882*(i-1),y=2.983+.259*cos(3*i);
    f.box(oak,x,y,.288,.719,1.197,.082);f.box(milk,x,y,.341,.629,1.101,.041);
    f.box(i===1?c:teal,x,y,.371,.548,.946,.023);
    for(let j=0;j<3;j++)f.rod(straw,[x-.18,y-.228+.186*j,.391],[x+.169,y-.109+j*.19,.391],.019);
  }
}

// Make a rim with a clear hole down the axis. z faces the visitor.
function hoop(f,t,x,y,z,r,width,depth,n=28){
  const loop=(size,h)=>Array.from({length:n},(_,i)=>[x+size*cos(i*tau/n),y+size*sin(i*tau/n),z+h]);
  const a=loop(r,-depth),b=loop(r,depth),d=loop(r-width,depth),e=loop(r-width,-depth);
  f.join(t,a,b);f.join(t,b,d);f.join(t,d,e);f.join(t,e,a);
}
function scope(f,c,b){
  lathe(f,0,0,[[.002,.92],[.153,.959,teal],[.186,.955,brass],[.223,.906,oak],[.24,.842,walnut]],28);
  for(let j=0;j<3;j++){
    const a=j*tau/3+.5,at=(u,h)=>[u*sin(a),h,u*cos(a)];
    f.rod(brass,at(.78,.24),at(.721,.441),.088,.062);
    f.rod(oak,at(.732,.401),at(.118,1.841),.077,.109);
    f.rod(brass,at(.504,.923),at(.07,.792),.023);
    f.rod(navy,at(.364,1.213),at(.324,1.301),.112,.111);
  }
  lathe(f,0,0,[[1.688,.223],[1.79,.336,brass],[1.914,.315,navy],[1.982,.179,brass],[2.19,.123,brass]]);
  const p=(q,x=0,offset=0)=>[x,2.25+.354*q+offset,-q*.935];
  for(const s of sides){
    f.rod(c,[0,1.852,0],[s*.353,2.244,0],.117,.099);
    f.rod(brass,p(0,s*.159),p(0,s*.443),.116,.152,12);
    f.rod(walnut,p(0,s*.428),p(0,s*.517),.091,.091,8);
  }
  for(const [u,v,r,t,end=r] of [
    [-1.29,-1.2,.121,ink],[-1.2,-.867,.083,brass],[-.881,-.76,.141,b],[-.771,-.48,.161,navy],
    [-.491,-.36,.217,brass],[-.376,.61,.233,c,.274],[.602,.721,.296,brass],
    [.716,1.15,.29,c,.348],[1.14,1.306,.375,brass,.391],[1.297,1.354,.327,ink],[1.349,1.363,.287,sky]
  ])f.rod(t,p(u),p(v),r,end,14);
  for(const u of [-.36,.15])f.rod(brass,p(u,0,.2),p(u,0,.426),.038);
  f.rod(brass,p(-.609,0,.427),p(.369,0,.427),.062,.084,10);
  f.rod(b,p(-.612,0,.427),p(-.576,0,.427),.089);
}
function atlas(f,c,b,{turned}){
  for(const x of [-.49,.49])for(const z of [-.319,.319])turned(f,x,0,z,.593,.064);
  f.block(walnut,0,.601,0,1.332,.151,.943,.068);
  f.box(b,0,.733,0,1.109,.111,.774);
  for(const s of sides){
    f.block(milk,s*.271,.838,0,.53,.112,.712,.086);
    f.box(c,s*.271,.9,0,.434,.016,.613);
    for(let j=0;j<9;j++)oval(f,j%3?linen:straw,s*.27+.166*sin(j*1.414),.912,.234*cos(j*1.9+s),.021,.009,.024,6,3);
  }
  f.box(b,0,.901,.278,.063,.017,.451);
}
function orrery(f,l,c,b,{circle},moving){
  // Brass, counterweighted planetarium built into a round clock case.
  circle(f,walnut,0,2.588,.258,1.59,.144);
  circle(f,c,0,2.588,.393,1.521,.084);
  circle(f,navy,0,2.588,.47,1.338,.049);
  for(const r of [1.536,1.351,.973,.548])hoop(f,brass,0,2.588,.519,r,r>1.3?.037:.012,.015,40);
  // Marks on the enamel dial need only one face each, clear of the rim.
  for(let j=0;j<36;j++){
    const a=j*PI/18,q=j%3===0?1.369:1.427,d=j%3?.012:.021,col=j%3?milk:brass;
    const pt=(r,w)=>[r*sin(a)+w*cos(a),2.588+r*cos(a)-w*sin(a),.497];
    f.tri(col,pt(q,d),pt(q,-d),pt(1.482,-d));
    f.tri(col,pt(1.482,-d),pt(1.482,d),pt(q,d));
  }
  oval(l,0xffdb8e,0,2.588,.671,.296,.296,.214,16,9);
  const {axle,detail:m,finish}=moving();axle.position.set(0,2.588,.66);
  for(const [a,d,r,t] of [[.38,.546,.113,sky],[2.29,.974,.219,b],[4.12,1.243,.154,teal],[5.29,.966,.087,linen]]){
    const x=sin(a)*d,y=cos(a)*d;
    m.rod(brass,[0,0,-.056],[x,y,-.056],.023);
    oval(m,t,x,y,0,r,r,r,12,7);
    if(t===b)oval(m,straw,x,y,0,.329,.041,.281,12,4);
  }
  finish();
  return t=>{axle.rotation.z=t*.169;};
}

function appleBed(f,c,b){
  // The dip for the stalk, rolled shoulders and two lobes at the foot are
  // one upholstered outline, reused for the piping and inset velvet panel.
  const edge=[[0,1.224],[.29,1.343],[.642,1.401],[.962,1.367],[1.231,1.253],[1.449,1.035],
    [1.586,.74],[1.635,.373],[1.602,-.017],[1.462,-.505],[1.258,-.918],
    [.966,-1.224],[.613,-1.352],[.266,-1.325],[0,-1.208]];
  const outline=edge.concat(edge.slice(1,-1).reverse().map(([x,y])=>[-x,y]));
  const ring=(k,z)=>outline.map(([x,y])=>[x*k,y*k+2.078,z]);
  let prior=ring(1,.32);
  for(const [s,z,col] of [[1,.596,c],[.983,.665,c],[.923,.746,russet],[.898,.755,straw],[.866,.772,milk],[.821,.806,linen]]){
    const next=ring(s,z);f.join(col,prior,next);prior=next;
  }
  for(let j=0;j<prior.length;j++)f.tri(milk,[0,2.078,.833],prior[j],prior[(j+1)%prior.length]);
  f.rod(walnut,[0,3.27,.56],[.203,3.961,.541],.074,.052);
  const mid=[-.427,3.872,.664];
  const leaf=[[.087,3.622,.584],[-.33,3.595,.548],[-.68,3.683,.591],[-.966,3.972,.623],[-.572,4.052,.64],[-.216,3.966,.616]];
  for(let i=0;i<leaf.length;i++)f.tri(i<3?teal:sage,leaf[i],leaf[(i+1)%leaf.length],mid);
  for(const s of sides){
    f.form(walnut,s*.321,0,.86,[[1.961,.079,.044],[2.061,.178,.101],[2.176,.143,.078,0,-.041*s],[2.359,.016,.017,0,-.104*s]],.57);
    for(const d of [.872,2.42])drum(f,walnut,s*1.235,0,d,.08,.364,.134,10);
  }
  f.form(c,0,0,1.637,[[.223,2.86,2.137],[.436,3.467,2.456],[.596,3.545,2.499],
    [.659,3.557,2.515,0,0,brass]],.346);
  f.form(linen,0,0,1.684,[[.652,3.317,2.283],[.754,3.489,2.381],[.933,3.489,2.381],
    [1.021,3.327,2.315],[1.064,2.99,2.179]],.33);
  for(const s of sides)f.form(b,s*.736,0,1.134,[[1.051,1.147,.801],[1.189,1.367,.823],[1.402,1.164,.713,-.051],[1.434,.966,.595,-.07]],.3);
  f.block(c,0,1.053,2.262,3.076,.211,1.147,.277);
  f.block(peach,0,1.152,1.823,2.931,.121,.357,.138);
  for(let i=-4;i<=4;i++){
    const x=i*.312;
    for(const z of [2.188,2.507])oval(f,(i%2===0)===(z<2.3)?milk:russet,x,1.16,z,.096,.009,.098,8,3);
  }
}
function pieCart(f,c,b,{circle}){
  // Axle, castors and a waist-high pastry trolley.
  for(const x of [-.762,.762])for(const s of sides){
    const z=.439*s;
    f.rod(walnut,[x,.214,z],[x,1.057,z],.049);
    hoop(f,b,x,.236,z,.233,.053,.034,16);
    for(let j=0;j<3;j++){
      const a=j*PI/3,p=u=>[x+.184*u*sin(a),.236+.184*u*cos(a),z];
      f.rod(brass,p(-1),p(1),.014);
    }
    circle(f,brass,x,.236,z-.061,.056,.122);
  }
  for(const y of [.508,1.092]){
    f.block(oak,0,y,0,2.112,.098,1.104,.112);
    for(const s of sides)f.box(b,0,y+.061,.513*s,1.887,.106,.053);
  }
  hose(f,[brass],.032,[[.782,1.118,-.43],[1.068,1.43,-.405],[1.097,1.437,0],[1.068,1.43,.405],[.782,1.118,.43]],12);
  for(const x of [-.662,-.22,.222,.661]){
    lathe(f,x,0,[[.556,.121],[.61,.178,red],[.851,.177,c],[.934,.122,c],[.956,.139,brass],[.985,.139,milk]],10);
    circle(f,linen,x,.743,.151,.102,.033);
    for(const s of sides)oval(f,c,x+s*.017,.741,.188,.037,.048,.009,7,4);
    f.tri(sage,[x,.774,.193],[x+.018,.819,.193],[x+.058,.826,.193]);
  }
  lathe(f,-.294,0,[[1.143,.266],[1.216,.418,linen],[1.323,.458,b],[1.354,.44,straw],
    [1.378,.401,0xc77a41],[1.389,.359,russet]],18);
  for(let j=-2;j<=2;j++){
    const d=.126*j,w=Math.sqrt(.151-d*d);
    f.box(0xf5be70,-.294,1.397,d,2*w,.025,.051);
    f.box(straw,-.294+d,1.417,0,.051,.02,2*w);
  }
  fruit(f,.419,1.332,.192,.201,c);
  fruit(f,.627,1.302,-.163,.172,sage);
}
function basket(f,c,b,wool){
  const colors=wool?[c,milk,b,peach,sky]:[c,russet,c,sage,red];
  lathe(f,0,0,[[.001,.376],[.092,.417,walnut],[.149,.439,straw],[.362,.478,oak],
    [.414,.491,brass],[.664,.526,oak],[.731,.553,straw],[.752,.493,walnut]],18);
  for(let i=0;i<14;i++){
    const u=sin(i*PI/7),v=cos(i*PI/7);
    f.rod(brass,[.427*u,.118,.427*v],[.518*u,.683,.518*v],.018,.027);
  }
  if(wool)for(const s of sides){
    f.rod(brass,[0,.758,-.205],[s*.439,1.687,-.308],.015,.029);
    oval(f,s>0?red:teal,s*.439,1.687,-.308,.064,.064,.064,8,4);
  }
  for(let i=0;i<6;i++){
    const x=i===5?0:.313*cos(i*tau/5),z=i===5?0:.313*sin(i*tau/5),y=i===5?1.062:.824;
    const color=colors[i%5];
    if(!wool)fruit(f,x,y,z,.177,color);
    else ballOfWool(f,x,y,z,color,.196);
  }
}

function ballOfWool(f,x,y,z,tint,r){
  oval(f,tint,x,y,z,r,r,r,10,6);
  // A few wrapped strands across the dome give each skein a direction.
  for(let j=-1;j<=1;j++){
    const mid=j*.27,span=Math.sqrt(1-mid*mid);
    const at=(a,d)=>[x+r*(mid*.879+span*.476*sin(a)+d*.879),
      y+r*(span*.879*sin(a)-mid*.476-d*.476),z+r*span*cos(a)*1.032];
    for(let k=-3;k<3;k++){
      const a=k*.4,b=a+.4,t=j?brass:milk;
      f.tri(t,at(a,.032),at(a,-.032),at(b,.032));f.tri(t,at(a,-.032),at(b,.032),at(b,-.032));
    }
  }
}
function skeins(f,c,b,{circle}){
  // Oak apothecary cabinet with a shaped crown and a yarn rainbow.
  f.block(walnut,0,1.561,.43,2.998,3.027,.306,.06);
  for(let j=-1;j<=1;j++){
    f.block(c,.977*j,.473,.861,.938,.772,.754,.055);
    f.box(oak,.977*j,.498,1.241,.754,.565,.039);
    circle(f,brass,.977*j,.531,1.248,.084,.09);
  }
  for(const s of sides)f.box(teal,1.439*s,1.96,.789,.112,2.193,.87);
  for(const y of [.121,.897,1.617,2.347,3.064])f.block(oak,0,y,.824,3.104,.111,.936,.086);
  const dyes=[0x753c51,b,russet,peach,milk,straw,brass,sage,teal,sky,c,navy];
  for(let k=0;k<3;k++){
    for(let j=-1;j<=1;j++)f.box(walnut,j*.687,1.264+k*.732,.85,.057,.621,.721);
    for(let j=0;j<4;j++){
      const x=.686*(j-1.5),y=1.247+k*.722,t=dyes[4*k+j];
      if(k===2&&j===3){
        for(const dx of [-.119,.119])lathe(f,x+dx,.896,[[y-.277,.116],[y-.214,.114,brass],
          [y-.204,.092,t],[y+.18,.092,t],[y+.2,.122,oak],[y+.239,.122,brass]],9);
      }else ballOfWool(f,x,y,.94,t,.294);
    }
  }
  for(const s of sides)f.rod(oak,[1.423*s,3.11,.86],[0,3.646,.86],.064);
  f.tri(c,[-1.42,3.09,.862],[1.42,3.09,.862],[0,3.633,.862]);
  circle(f,brass,0,3.329,.919,.173,.056);
  for(let j=0;j<6;j++)circle(f,linen,.082*cos(j*PI/3),3.329+.082*sin(j*PI/3),.979,.038,.011);
}
function spinner(f,c,b,{circle},moving){
  // Only the flywheel group turns. The real spindle remains anchored in
  // the two stationary supports, clear of both the frame and the floor.
  for(const x of [-.911,.895])for(const z of [-.314,.314])
    f.rod(walnut,[x,0,z],[x*.907,.637,z*.57],.071,.054);
  f.block(oak,0,.596,0,2.25,.191,.602,.101);
  f.block(walnut,.132,.176,.224,.432,.104,.361,.13);
  const x=-.307,y=1.389;
  for(const s of sides){
    f.rod(oak,[x+.519*s,.606,-.206],[x,y,-.206],.088,.061);
    if(s>0)f.rod(brass,[x,y,-.263],[x,y,.242],.073);
    f.rod(teal,[.789,.622,s*.257],[.789,1.966,s*.257],.099,.071);
    oval(f,brass,.789,1.977,s*.257,.088,.078,.088,9,4);
    f.rod(brass,[x+s*.221,y-s*.766,-.119],[.803+s*.024,1.681-s*.144,-.119],.017);
  }
  for(const [z,d,r,t] of [[-.25,.25,.052,walnut],[-.201,-.14,.213,brass],[-.15,.149,.169,milk],[.149,.201,.213,brass]])
    f.rod(t,[.789,1.681,z],[.789,1.681,d],r,r,12);
  f.rod(walnut,[1.029,.624,0],[1.129,2.348,0],.047,.025);
  f.form(linen,1.114,0,0,[[1.804,.089,.103],[2.037,.258,.302],[2.238,.206,.214],[2.422,.046,.055]],.59);
  const {axle,detail:m,finish}=moving();axle.position.set(x,y,.102);
  hoop(m,walnut,0,0,0,.814,.129,.078,36);
  hoop(m,brass,0,0,.086,.767,.031,.011,36);
  circle(m,b,0,0,-.113,.163,.247);
  for(let j=0;j<12;j++){
    const a=tau*j/12,pt=d=>[d*cos(a),d*sin(a),0];
    m.rod(oak,pt(.116),pt(.39),.046,.025);
    m.rod(oak,pt(.39),pt(.728),.025,.051);
    const [u,v]=pt(.386);
    oval(m,j%3===0?b:brass,u,v,0,.053,.053,.062,7,4);
  }
  circle(m,brass,0,0,.131,.091,.076);
  finish();return t=>{axle.rotation.z=1.61*t+.107*sin(t*2.5);};
}

function label(f,c,x,y,z,w){
  f.box(milk,x,y,z,w,w*.631,.019);
  for(const s of sides)f.tri(c,[x+s*.461*w,y+.27*w,z+.012],[x,y-.037*w,z+.012],[x+s*.181*w,y-.043*w,z+.012]);
  f.box(red,x+w*.31,y+.126*w,z+.024,w*.176,w*.218,.008);
}
function luggage(f,c,b,{circle}){
  // A steamer trunk opened out into a wide divan.
  f.block(walnut,0,.411,1.357,3.396,.778,1.771,.117);
  f.block(c,0,.417,1.357,3.438,.58,1.797,.08);
  f.form(b,0,0,.564,[[.507,3.336,.326],[1.696,3.337,.333,-.052],[1.889,3.133,.288,-.054]],.13);
  for(const s of sides){
    const x=s*1.146;
    f.box(oak,x,.401,2.259,.217,.694,.064);
    f.box(brass,x,.473,2.304,.236,.18,.041);
    f.box(walnut,x,.478,2.331,.133,.097,.016);
    f.rod(milk,[s*1.521,.576,.737],[s*1.521,1.733,.698],.032);
    for(let j=0;j<3;j++)circle(f,straw,s*1.461,.263+j*.149,2.251,.023,.028);
    f.rod(brass,[.287*s,.398,2.253],[.287*s,.398,2.392],.041);
  }
  f.rod(walnut,[-.319,.398,2.392],[.319,.398,2.392],.057);
  label(f,c,-.697,.409,2.263,.472);
  f.form(milk,0,0,1.456,[[.799,3.133,1.321],[.881,3.42,1.596],
    [1.115,3.369,1.558],[1.189,3.057,1.331]],.236);
  for(const x of [-1.109,-.532,0,.532,1.109])circle(f,brass,x,1.536,.661,.066,.082);
  for(const s of sides){
    f.form(s<0?teal:sky,1.134*s,0,1.279,[[1.126,.623,1.001],[1.32,.812,1.128],[1.588,.649,.936,-.102,.108*s],
      [1.623,.499,.711,-.128,.136*s]],.231);
  }
}
function letters(f,c,b){
  // A map pinned to cork, with brass tacks and red cotton joining stops.
  f.block(walnut,0,2.691,.284,3.327,2.153,.203,.097);
  f.box(oak,0,2.691,.393,3.178,2.012,.043);
  f.box(milk,-.17,2.705,.423,2.434,1.801,.024);
  f.box(sky,-.17,2.705,.441,2.336,1.699,.019);
  const pts=[[-1.035,2.446],[-.671,3.046],[-.121,2.53],[.142,2.231],[.612,2.881]];
  for(const [x,y] of pts){
    f.rod(brass,[x,y,.44],[x,y,.521],.017);
    oval(f,red,x,y,.518,.052,.052,.048,8,4);
  }
  for(let i=1;i<pts.length;i++)f.rod(red,[...pts[i-1],.513],[...pts[i],.513],.012);
  for(let j=0;j<3;j++){
    const x=1.167+.056*sin(j*3.8),y=2.133+j*.531;
    label(f,c,x,y,.478,.481);
    oval(f,straw,x,y+.126,.52,.032,.032,.028,7,3);
  }
  for(const s of sides)for(let j=-3;j<=3;j++)f.box(j%2?b:c,j*.386-.149,2.707+s*.869,.451,.219,.031,.019);
}
function bureau(f,l,c,b,{lamp,turned}){
  for(const x of [-1.026,1.026])for(const z of [-.488,.488])turned(f,x,0,z,1.093,.074);
  f.block(walnut,0,1.074,0,2.367,.176,1.242,.073);
  f.box(teal,0,1.173,.141,1.978,.023,.831);
  f.box(c,0,1.532,-.513,2.228,.756,.137);
  for(const j of [-1,0,1]){
    const x=.429*j+.264;
    f.box(oak,x-.215,1.52,-.343,.042,.69,.33);
    for(let k=0;k<=1;k++)label(f,b,x,1.313+k*.344,-.262,.331);
  }
  for(const y of [1.514,1.911])f.block(oak,.279,y,-.398,1.497,.071,.439,.08);
  lamp(f,l,-.808,1.177,-.21,b);
  f.box(linen,-.182,1.194,.162,.718,.018,.653);
  for(let j=0;j<5;j++)f.box(navy,-.191,1.211,-.041+j*.068,.521+.082*cos(j),.008,.018);
  f.box(linen,.577,1.204,.341,.493,.021,.289);
  f.box(b,.712,1.221,.269,.089,.016,.097);
  lathe(f,.847,.065,[[1.176,.137],[1.337,.133,navy],[1.375,.069,navy],[1.402,.078,brass]],10);
  f.rod(walnut,[.847,1.376,.065],[1.054,1.98,.092],.014,.044);
  for(const s of sides)for(const k of sides)f.rod(oak,[s*.437-.18,0,.976+k*.159],[s*.384-.18,.479,.976+k*.139],.053);
  f.block(b,-.18,.534,.976,1.14,.182,.502,.23);
}
function satchel(f,c,b){
  f.form(oak,0,0,0,[[.002,.867,.519],[.132,1.063,.649],[.913,1.028,.633],[1.019,.908,.487]],.192);
  f.form(c,0,0,.282,[[.631,.732,.124],[.674,.93,.164],[.774,1.016,.179],
    [.961,1.003,.183,-.023],[1.019,.929,.246,-.092],[1.052,.851,.336,-.179]],.186);
  for(const s of sides){
    f.block(walnut,.314*s,.729,.357,.117,.446,.069,.197);
    f.box(brass,.314*s,.692,.393,.149,.139,.038);
    f.box(walnut,.314*s,.692,.416,.087,.067,.015);
    f.rod(brass,[.314*s,.846,.387],[.314*s,.846,.414],.029);
    f.rod(walnut,[.527*s,.132,0],[.51*s,.883,0],.039);
  }
  f.block(walnut,0,.073,0,1.047,.138,.653,.167);
  label(f,c,-.063,.412,.329,.537);
  hose(f,[walnut],.039,[[-.288,.993,0],[-.257,1.19,0],[.241,1.191,0],[.306,.995,0]],10);
}
function aeroplane(f,c,b,moving){
  // One lightweight biplane suspended beside the lamp, with a free propeller.
  for(const x of [-.778,.778])f.rod(brass,[x,4.402,.132],[x,6.095,.132],.011);
  for(const y of [3.91,4.403]){
    f.block(milk,0,y,.103,2.812,.083,.568,.284);
    for(const s of sides){
      f.block(b,s*1.293,y,.103,.294,.091,.566,.231);
      if(y<4)for(const z of [-.046,.248])f.rod(oak,[.841*s,3.929,z],[.92*s,4.384,z],.022);
    }
  }
  f.rod(c,[0,4.098,-1.088],[0,4.098,.442],.071,.224,12);
  f.rod(milk,[0,4.098,.434],[0,4.098,.556],.226,.224);
  f.rod(b,[0,4.098,.55],[0,4.098,.753],.226,.115);
  f.block(b,0,4.114,-.872,1.036,.056,.337,.32);
  f.form(c,0,4.127,-.872,[[0,.079,.391],[.298,.062,.234,-.062],[.352,.051,.116,-.093]],.19);
  const {axle,detail,finish}=moving();axle.position.set(0,4.098,.826);
  for(const s of sides)oval(detail,oak,0,.223*s,0,.064,.254,.023,8,5);
  detail.rod(brass,[0,0,-.092],[0,0,.102],.079,.048);
  finish();return t=>{axle.rotation.z=-t*3.72;};
}
export function newJoinery(type,f,l,c,b,kit,moving){
  switch(type){
    case 'sail':return valance(f,c,b);
    case 'launch':return launch(f,c,b,kit);
    case 'oats':return porridge(f,c,b);
    case 'galley':return galley(f,c,b,kit);
    case 'chart':return chartDesk(f,l,c,b,kit);
    case 'scope':return scope(f,c,b);
    case 'atlas':return atlas(f,c,b,kit);
    case 'orrery':return orrery(f,l,c,b,kit,moving);
    case 'apple':return appleBed(f,c,b);
    case 'trolley':return pieCart(f,c,b,kit);
    case 'bushel':case 'wool':return basket(f,c,b,type==='wool');
    case 'yarn':return skeins(f,c,b,kit);
    case 'wheel':return spinner(f,c,b,kit,moving);
    case 'luggage':return luggage(f,c,b,kit);
    case 'post':return letters(f,c,b);
    case 'bureau':return bureau(f,l,c,b,kit);
    case 'mailbag':return satchel(f,c,b);
    case 'glider':return aeroplane(f,c,b,moving);
    default:return false;
  }
}
