// The downstairs salon, lift landings and ticket offices. Keep the floor
// open between the two curved service islands. Side rooms share one glazed
// frontage with the street and become visible before crossing the threshold.
import {displayFood} from './food-attention.js';
import * as T from '../vendor/three.module.min.js';
import {Figure,group,finish,drum,oval,floorShade,lampGlow} from './scenics.js?v=54';
import {Joinery,rounded,print,gradient,type,sconce} from './palace-mouldings.js';
const {PI,sin,cos,abs,hypot}=Math,tau=2*PI,sides=[-1,1];
const gold=0xf4bb76,bronze=0x985736,brass=0xc98953,cream=0xffedce,rose=0xed967b,blue=0x25626a,navy=0x183545,
  walnut=0x59303b,plum=0x321d32,berry=0x832540,red=0xbc3249,opal=0xffedb5;
const shaftZ=-6.83,xOffice=5.29,zOffice=-2.37;

// Doors stay on the shared telescoping rig. The bronze and enamel marquetry
// travels with the individual sheets, just in front of the steel finish.
export function enamel(core){
  const shaft=core.children.find(n=>n.isGroup&&n.name!=='Lift car');
  if(!shaft)return;
  for(const gate of shaft.children.filter(n=>n.isGroup)){
    for(const leaf of gate.children.filter(n=>n.isGroup)){
      const s=Math.sign(leaf.position.x);
      const at=(x,h,d)=>[(x-.565)*s,h,d];
      const m=new Joinery();
      m.sweep(1,[[.021,.053,0x76513f],[.061,.053,0xffdda5],[.073,.054,0xab6349],[.101,.054,0x417575],
        [.616,.054,0x628e84],[1.028,.054,0x365d62],[1.042,.054,0xffda8d],[1.105,.054,0x704036]],
        (v,u,d)=>[...at(u,.037+2.446*v,d),.83+.16*v]);
      for(const flip of sides)for(let j=0;j<3;j++){
        m.grid(1,2,(u,v,i,k)=>{
          const p=.105+j*.295+u*.226*(v===1?.08:1);
          return [...at(p,1.255+flip*(.064+.15*j+(1.097-.165*j)*v),.061+.004*u),[0x925340,gold,0xe6b98c][k],u?.9:1];
        });
      }
      const panel=m.finish(leaf,'Concertina inlay');panel.userData.airborne=true;panel.layers.enable(3);
    }
  }
}
function plaque(root,text,w,y,z,x=0){
  const h=text.length>7?.49:.454;
  print(root,660,98,c=>{
    gradient(c,98,['#16242e','#28505a','#19313c']);c.fillRect(0,0,660,98);
    for(const j of [3,94]){c.fillStyle='#ebb96c';c.fillRect(0,j,660,2);}
    type(c,text.split('').join(' '),330,53,text.length>7?59:67,text.length>7?595:477,'#ffeaba','Arial');
  },[(u,v)=>[x+(u-.5)*w,y+(v-.5)*h,z]]);
}
// Both ends of the car have an uninterrupted 2.26 m clear opening.
// All the extra mouldings and the dial are on the landing side of the jamb.
export function landing(root,upper=false){
  const entrance=group(root,0,upper?0:.085,upper?0:shaftZ,upper?PI:0);
  const m=new Joinery(),f=new Figure(entrance);
  const contour=[
    [-.197,.16,0x432638],[-.083,.257,0x61313a],[-.036,.335,0xcb935a],[.014,.35,0xffdaa4],
    [.08,.382,0xa26143],[.13,.352,0x4c2232],[.168,.386,0x472339],[.225,.436,0x9c3953],
    [.265,.426,0xd76163],[.291,.438,0x542735],[.33,.485,honey],[.387,.493,0xb36d4b],
    [.476,.52,cream],[.62,.495,0xd19668],[.692,.42,0x9b513c],[.716,.054,0x432231]];
  const h=upper?2.874:3.22,z=1.775;
  for(const s of sides){
    m.sweep(3,contour,(u,b,d)=>[s*(2.015+b),.061+u*(h-.061),z+d,.62+.37*u]);
    for(const [y,w,t,c] of [[.18,.775,.317,navy],[.399,.728,.109,gold],[2.938,.622,.134,brass]]){
      f.block(c,s*2.349,y,2.092,w,t,.416,.068);
    }
    sconce(m,s*2.03,2.294,2.31,.698);
  }
  m.sweep(32,contour,(u,b,d)=>[(2.015+b)*cos(PI*u),h+(upper?.867+.646*b:1.63+.91*b)*sin(PI*u),z+d]);
  if(!upper){
    // Wrap the visible shaft up to the cornice in stepped pilasters.
    m.sweep(18,[[.32,3.531,0x643141],[.29,4.398,0x914556],[.156,5.8,0x894049],
      [.145,6.145,0xb7665a],[.256,6.26,gold],[.326,6.385,cream],[.523,6.75,0x984849]],
      (u,r,y)=>[2.645*cos(PI*u),y,1.541+r*sin(PI*u),.66+.16*sin(PI*u)]);
    for(const s of sides)for(let i=0;i<4;i++){
      const x=s*(1.227+i*.341);
      m.sweep(8,[[.125,3.543,berry],[.139,5.703+i*.087,0xcf7d5f],[.14,5.756+i*.087,gold],[.078,6.234,brass]],
        (u,r,y)=>[x+r*cos(u*PI),y,1.769+r*sin(u*PI)]);
    }
  }
  if(!upper)m.grid(24,4,(u,v,i,j)=>{
    const a=u*PI;
    return [1.924*v*cos(a),3.377+1.55*v*sin(a),1.954+.064*(i%2),[0x48253b,0x98353d,rose,brass,0x824638][j],i%2?.73:1];
  });
  f.box(berry,0,upper?3.447:3.702,1.886,3.967,upper?.644:.868,.317);
  f.block(brass,0,upper?3.492:3.553,2.129,3.824,.601,.21,.11);
  plaque(entrance,upper?'FOYER':'AUDITORIUM',3.733,upper?3.498:3.563,2.248);
  if(upper)for(const x of [-1.531,1.531])for(const s of sides){
    f.rod(honey,[x,3.428,2.264],[x+.116*s,3.549,2.264],.016,.016,6);
  }
  if(!upper){
  f.rod(0x79452e,[0,4.38,1.859],[0,4.38,2.111],.364,.38,22);
  f.rod(cream,[0,4.38,2.111],[0,4.38,2.147],.324,.324,22);
  for(const s of sides)for(const dy of [-.058,.069]){
    f.rod(red,[0,4.449+dy,2.182],[s*.17,4.328+dy,2.182],.022,.022,6);
  }
  }
  f.finish();m.finish(entrance,'Scalloped landing');
  lampGlow(entrance,sides.map(s=>[2.03*s,2.798,2.59,.275]));
}
const honey=0xffd191;
export function reverse(root){
  const rear=group(root,0,0,-1.657,PI),m=new Joinery();
  m.grid(32,2,(u,v,i,j)=>[4.974*(u-.5),3.444+v*1.179,.139+.069*(i%2),[plum,berry,plum][j],i%2?.55:.88]);
  for(const s of sides){
    m.sweep(1,[[0,.003,plum],[.18,.049,walnut],[.3,.087,brass],[.376,.072,navy],[1.18,.059,blue],
      [1.319,.094,gold],[1.416,.072,plum],[3.82,.074,berry],[5.5,.073,plum],[8.8,.055,navy]],
      (u,y,d)=>[s*(1.791+u*10.061),y,d]);
    for(let j=0;j<3;j++){
      const x=s*(3.938+3.12*j);
      m.grid(18,4,(u,v,i,j)=>[x+3.119*(u-.5),1.438+4.436*v,.15+.051*(i%2),[plum,berry,red,berry,plum][j],.45+.43*sin(PI*u)+.095*(i%2)]);
      sconce(m,x,2.401,.247,.907);
    }
  }
  m.finish(rear,'Silk return wall');landing(root,true);
}
function paving(root){
  const m=new Joinery();
  print(root,512,512,c=>{
    c.fillStyle='#eed9b8';c.fillRect(0,0,512,512);
    // A pair of cream terrazzo circles meet each green marble square.
    for(let j=-1;j<=2;j++)for(let k=-1;k<=2;k++){
      const x=j*256,y=k*256;
      c.fillStyle=(k+j)%2?'#86a59a':'#98b4a6';
      c.beginPath();c.moveTo(x-128,y);c.quadraticCurveTo(x,y-36,x,y-128);
      c.quadraticCurveTo(x+21,y-12,x+128,y);c.quadraticCurveTo(x,y+24,x,y+128);c.quadraticCurveTo(x-12,y+24,x-128,y);c.fill();
      c.strokeStyle='#b9916d';c.lineWidth=3;c.stroke();
    }
  },[(u,v)=>[(u-.5)*31.142,.096,4.867-14.259*v]]).material.map.repeat.set(12,5.5);
  const floor=root.children.at(-1).material.map;
  floor.wrapS=floor.wrapT=T.RepeatWrapping;
  floor.anisotropy=4;
  // Chrome and the aluminium trim have reflected shadows at the skirting.
  for(const s of sides)m.sweep(1,[[0,.118,navy],[.27,.144,0x202735],[.339,.132,gold],[.426,.108,brass],[.49,.089,navy],[1.21,.081,teal],
    [1.273,.108,gold],[1.322,.109,0x663434],[1.487,.09,0xca875e],[3.889,.047,0xde997b],[5.595,.062,0xb5695f],[5.771,.101,walnut],
    [5.863,.148,gold],[5.914,.17,cream],[6.197,.285,0xf2b782],[6.811,.942,0x603e40]],
    (u,y,d)=>[s*(15.552-d),y,4.896-14.368*u]);
  const tealWell=[[.088,0,plum],[.225,.141,navy],[.278,.126,gold],[.318,.073,brass],[.358,.066,navy],[1.126,.092,blue],[1.214,.162,honey],[1.271,.053,walnut],
    [1.375,.067,0x477b77],[4.692,.093,0x4d7b75],[5.55,.072,0x225257],[5.877,.142,0x8c5e44],[6.435,.755,cream],[6.827,1.325,0x924e46]];
  m.sweep(1,tealWell,(u,y,d)=>[31.135*(u-.5),y,-9.391+d]);
  for(const s of sides){
    for(let i=0;i<5;i++){
      const z=3.374-i*2.715;
      m.grid(14,4,(u,v,j,k)=>[s*(15.411-.162*sin(PI*u)),1.489+4.044*v,z+(u-.5)*2.632,
        [0x864342,0xb46859,0xd5856a,0xb6685b,0x7d3e3c][k],.53+.47*sin(PI*u)]);
      sconce(m,s*15.188,2.489,z,.786,-s*PI/2);
      for(const a of sides)m.sweep(5,[[.089,1.331,0xc67860],[.085,5.34,0xe6b18d],[.153,5.678,brass]],
        (u,r,y)=>[s*(15.364-r*sin(u*PI)),y,z+a*1.251+r*cos(PI*u)]);
    }
    for(const x of [3.683,7.636])sconce(m,s*x,2.39,-9.157,.92);
  }
  m.finish(root,'Pearwood and marble panelling');
}
const teal=0x296468;
// The brushed stair rail on the mat is shared visually with the upper salon.
export function mat(root){
  const path=print(root,320,1536,c=>{
    const g=c.createLinearGradient(0,0,320,0);
    for(const [v,k] of [[0,'#40202b'],[.1,'#612337'],[.22,'#86223c'],[.5,'#b34451'],[.78,'#86223c'],[.9,'#612337'],[1,'#40202b']])g.addColorStop(v,k);
    c.fillStyle=g;c.fillRect(0,0,320,1536);
    for(const s of sides){
      c.save();c.translate(160,0);c.scale(s,1);
      for(const [x,w,col] of [[108,37,'#642535'],[110,3,'#e3ac74'],[115,1,'#d19a63'],[139,3,'#f4b780']]){
        c.fillStyle=col;c.fillRect(x,0,w,1536);
      }
      for(let i=0;i<64;i++)for(const k of [-1,0,1]){
        c.strokeStyle=k?'#ad7059':'#d6986b';c.lineWidth=1.2;c.beginPath();c.arc(125,24*i+4*k,10,PI,2*PI);c.stroke();
      }
      c.restore();
    }
  },[(u,v)=>[(u-.5)*2.5,.109,7.602-12.729*v]]);
  path.material.map.anisotropy=4;
}


function valances(root){
  const wood=new Joinery(),f=new Figure(root);
  const exit=group(root,0,0,4.88,PI);
  for(const s of sides){
    const x=4.181*s;
    f.box(0x558078,x,3.422,4.802,5.632,6.74,.063);
    // Side recesses remain open to the two real panes of glass.
    wood.sweep(1,[[.089,.095,navy],[.183,.124,plum],[.269,.218,gold],[.315,.187,blue],[1.124,.167,teal],[1.255,.201,brass],
      [1.358,.117,0x763f42],[1.399,.086,0xc98567],[3.416,.135,0xe49d7d],[5.871,.128,0xb36653],[6.16,.331,cream],[6.81,.895,0x6b343f]],
      (u,y,d)=>[s*(1.35+5.641*u),y,4.827-d]);
    // Continue the cornice across the glass. No hanging cut edge is exposed
    // when the camera tracks along the back of either service counter.
    wood.sweep(1,[[4.784,.085,0x651f36],[4.958,.145,0x80303c],[5.126,.107,0xe59e7b],[5.871,.128,0xb36653],
      [6.16,.331,cream],[6.81,.895,0x6b343f]],(u,y,d)=>[s*(6.991+8.579*u),y,4.827-d]);
    for(const a of [1.753,6.743])sconce(wood,s*a,2.149,4.455,.744,PI);
    for(let j=0;j<4;j++){
      const xx=s*(7.92+1.98*j);
      wood.grid(16,4,(u,v,i,k)=>[xx+1.003*(2*u-1),4.871+.331*v-.541*sin(u*PI),4.683-.051*(i%2),[honey,berry,red,berry,plum][k],i%2?.67:.95]);
    }
    for(const a of [6.914,14.854]){
      wood.grid(20,8,(u,v,i)=>{
        const r=.208+.799*(1-Math.sin(v*PI));
        return [s*(a+(a<7?1:-1)*u*r),.722+4.28*v,4.596-.074*cos(i*1.56),red,.49+.37*cos(i*1.56)];
      });
      f.rod(brass,[s*(a-.175),2.67,4.467],[s*(a+.181),2.711,4.467],.05,.05,8);
    }
    // Framed programme in a field of dark lacquer.
    const sign=print(exit,512,448,c=>{
      gradient(c,448,['#244d55','#163146','#285559']);c.fillRect(0,0,512,448);
      c.strokeStyle='#deaa6d';c.lineWidth=3;for(const p of [8,17])c.strokeRect(p,p,512-2*p,448-2*p);
      type(c,'P A L A C E',256,78,51,355,'#fed7a0','Arial');
      type(c,'Gugu',256,179,107,351,'#ffead3');
      type(c,'& Micky',256,272,94,418,'#ffce8a');
      type(c,'A D M I T    O N E',256,376,31,375,'#f4c574','Arial');
    },[(u,v)=>[x+3.235*(u-.5),1.862+v*2.94,.333]]);
    sign.name='Programme';
  }
  f.box(blue,0,4.723,4.811,2.704,4.125,.066);
  wood.grid(24,3,(u,v,i,j)=>[2.715*(u-.5),3.167+3.61*v,4.569-.028*(i%2),[plum,blue,teal,navy][j],i%2?.63:.86]);
  wood.sweep(16,[[.941,0,bronze],[.983,.015,gold],[1.057,.035,red],[1.139,.021,walnut],[1.174,.017,gold]],(u,r,d)=>[r*cos(PI*u),3.295+r*sin(PI*u),4.505-d]);
  for(const s of sides){
    wood.sweep(1,[[-.114,.016,bronze],[-.077,.038,gold],[.041,.055,teal],[.097,.045,brass],[.173,0,walnut]],
      (u,b,d)=>[s*(1.448+b),.1+3.181*u,4.509-d]);
    for(const dy of [0,.169,.338])f.rod(honey,[0,3.494+dy,4.456],[s*.167,3.63+dy,4.456],.029);
  }
  for(const s of sides){
    // Brass return on the inner sill. The bowed ends tuck behind the curtain.
    wood.sweep(1,[[0,.08,navy],[.152,.092,teal],[.21,.118,brass],[.617,.146,blue],[.684,.168,gold],[.734,.202,cream],[.772,.01,bronze]],
      (u,y,d)=>[s*(6.897+8.751*u),y,4.884-d]);
  }
  f.box(brass,0,3.11,4.528,2.952,.586,.125);
  plaque(exit,'EXIT',2.817,3.106,.428);
  f.finish();wood.finish(root,'Exit and sunroom curtains');
}
function ceiling(root){
  const m=new Joinery(),lights=[];
  // Painted fillet between the three wells, continuous down to both pilasters.
  for(const s of sides){
    m.sweep(1,[[-9.167,6.778,walnut],[-5.467,6.769,0x49313f],[-2.21,6.763,0x24505a],[2.874,6.764,0x31636b],[4.511,6.763,walnut]],
      (u,z,y)=>[s*(1.527+u*13.91),y,z]);
    m.sweep(1,[[-5.268,6.768,walnut],[-2.112,6.766,0x24505a],[2.878,6.766,0x31636b],[4.514,6.767,walnut]],
      (u,z,y)=>[s*1.527*u,y,z]);
  }
  // One recessed oval ceiling per bay. Concentric troughs turn into the
  // returned cornice of each service counter.
  for(const s of [-1,0,1]){
    const x=10.746*s,z=s?-.65:1.038;
    const lens=(u,r,y)=>[x+r*sin(u*tau),y,z+r*cos(u*tau)*(s?1.08:.75),.9+.09*cos(u*tau)];
    m.sweep(30,[[4.609,6.749,0x472835],[4.245,6.434,0xad6e51],[4.17,6.393,cream],[4.024,6.437,gold],
      [3.836,6.652,0x356065],[1.396,6.743,0x86b7a9],[1.286,6.566,cream],[1.206,6.598,brass],[.045,6.635,blue]],lens);
    if(!s)continue;
    m.sweep(18,[[.037,6.737,blue],[.056,5.751,gold],[.417,5.713,brass],[.548,5.649,walnut],[.707,5.481,cream],
      [.755,5.28,opal],[.696,5.103,0xffc470],[.574,5.067,brass],[.437,5.03,0xffeba1],[.245,4.967,cream],[.002,4.933,0x944c39]],lens);
    lights.push([x,5.037,z,.59]);
  }
  m.finish(root,'Luminous ceiling wells');lampGlow(root,lights);
}
function lounge(root,s,playbill){
  const x=s*11.381,z=-7.421,m=new Joinery(),f=new Figure(root),l=new Figure(root);
  const table=x-s*2.714,y=.099;
  const rug=(u,r,h)=>[x+r*3.539*sin(tau*u),h,z+.319+r*1.657*cos(tau*u)];
  m.sweep(28,[[.001,.1,0x442737],[.699,.1,0x773043],[.842,.1,0x9e4247],[.864,.1,honey],[.899,.1,0x611c31],[.957,.1,red],[.975,.1,brass],[1,.1,walnut]],rug);
  // A deep serpentine bench, one continuous channelled back and two arms.
  rounded(x,z,4.42,1.668,.521)(m,[[0,y,navy],[-.059,.32,walnut],[.024,.35,gold],[.048,.441,berry],[.098,.617,red],[.078,.744,0xe37068],[-.116,.821,0xd9575c]]);
  const seat=(u,d,h)=>{
    const a=(u-.5)*2.381;
    return [x+(2.41+d)*sin(a),h,z+.293-(1.13+d)*cos(a),.76+.22*cos(a)];
  };
  m.sweep(32,[[.02,.321,walnut],[.179,.493,berry],[.14,1.457,red],[.094,1.629,0xed7867],
    [-.006,1.706,rose],[-.127,1.678,red],[-.219,1.542,berry],[-.228,.831,0x93273f]],seat);
  for(let j=0;j<11;j++){
    const [a,b,v]=seat((j+.5)/11,-.264,1.214);
    oval(f,gold,a,b,v,.042,.039,.039,7,4);
  }
  for(const s of sides)oval(f,berry,x+2.061*s,.868,z+.29,.244,.253,.579,10,6);
  // An abandoned programme and a lemonade at reading height.
  displayFood(root,table+.231,1.22,z,1.08);
  drum(f,navy,table,y,z,.399,.151,.141,14);drum(f,brass,table,.237,z,.064,.583,.063,10);
  drum(f,walnut,table,.788,z,.623,.106,.628,20);
  drum(f,cream,table,.889,z,.63,.048,.63,20);
  f.box(rose,table-.131,.949,z,.477,.024,.337);
  f.box(gold,table-.131,.971,z,.459,.022,.319);
  drum(f,opal,table+.231,.939,z,.082,.293,.106,10);
  f.rod(red,[table+.231,1.223,z],[table+.279,1.439,z],.011);
  const lamp=x+2.731*s;
  drum(f,navy,lamp,y,z,.33,.175,.19,12);drum(f,brass,lamp,.272,z,.061,2.41,.045,9);
  drum(f,bronze,lamp,2.61,z,.151,.19,.278,14);
  oval(l,0xffefbd,lamp,3.124,z,.405,.407,.405,12,7);
  // Both ends share the original title artwork.
  f.block(navy,x,3.471,-9.112,5.156,3.021,.208,.066);
  f.box(brass,x,3.471,-8.99,4.948,2.824,.063);
  const art=print(root,576,324,c=>{c.fillStyle='#652030';c.fillRect(0,0,576,324);},[(u,v)=>[x+4.769*(u-.5),2.138+2.682*v,-8.938]]);
  playbill(art);
  finish(f,l);m.finish(root,'Lounge');floorShade(root,.107,[[table,z,.681,.711,.65],[x,z,2.85,1.262,.68],[lamp,z,.459,.596,.7]]);
}
function machine(booth,s){
  const f=new Figure(booth),m=new Joinery(),x=1.377*s,y=1.214,z=.149;
  if(s<0){
    // One web of paper passes over the reel, through the roller nip and
    // curls over the brass lip. It advances when the register opens.
    const reel=group(booth,x,y+.687,z),r=new Figure(reel);
    f.block(blue,x,y+.097,z,.969,.194,.653,.18);
    f.box(brass,x,y+.391,z-.214,.169,.601,.12);
    f.rod(blue,[x,y+.687,z-.314],[x,y+.687,z+.261],.076);
    for(const [d,w,b,c] of [[-.209,.45,.036,navy],[-.168,.399,.304,0xffcf86],[.142,.458,.037,brass],[.183,.425,.046,red],[.221,.172,.037,gold]]){
      r.rod(c,[0,0,d],[0,0,d+b],w,w,22);
    }
    for(let i=0;i<6;i++){
      const u=.303*cos(PI*i/3),h=.303*sin(PI*i/3);
      r.rod(cream,[u,h,.231],[u,h,.237],.058,.058,8);
    }
    r.finish();
    const lip=(u,v)=>[x+(u-.5)*.352,.918+.524*v,.901-.064*v];
    const strip=print(booth,96,320,c=>{
      c.fillStyle='#ffdf94';c.fillRect(0,0,96,320);c.fillStyle='#a63535';
      for(let j=0;j<4;j++){
        c.strokeStyle='#b75734';c.strokeRect(6,80*j+4,84,71);
        type(c,'08',48,j*80+28,35,56,'#a33a2b');type(c,'ADMIT ONE',48,j*80+57,13,71,'#5f3529','Arial');
      }
    },[lip]);
    const map=strip.material.map;map.wrapT=T.RepeatWrapping;
    f.box(blue,x,1.293,.542,.641,.151,.545);
    f.box(cream,x,1.447,.789,.361,.031,.126);
    f.rod(bronze,[x-.31,1.424,.758],[x+.31,1.424,.758],.073);
    f.rod(gold,[x-.269,1.446,.725],[x+.269,1.446,.725],.042);
    f.finish();
    return (_,p)=>{reel.rotation.z=-2.13*p;map.offset.y=p*.5;};
  }
  // The brass kettle sends a single puff of corn into the striped carton.
  const bowl=x+.218;
  m.sweep(18,[[.029,1.302,brass],[.172,1.33,walnut],[.312,1.456,berry],[.425,1.754,red],[.463,1.86,honey],
    [.431,1.935,brass],[.357,1.943,gold],[.26,1.869,0xffcc75],[.004,1.813,walnut]],(u,r,h)=>[bowl+r*sin(u*tau),h,z-.063+r*cos(u*tau)]);
  drum(f,navy,bowl,y,z-.063,.372,.121,.321,14);
  for(const dx of sides){
    const b=bowl+dx*.418;
    f.rod(brass,[b,1.61,z-.066],[b+.102*dx,1.61,z-.066],.067);
  }
  const cup=x-.493;
  displayFood(booth,cup,1.71,z+.1,1.25);
  for(let i=0;i<16;i++){
    m.grid(1,1,(u,v)=>{
      const a=PI*(i+u)/8,r=.201+.052*v;
      return [cup+r*sin(a),y+v*.46,z+.1+r*cos(a),i%2?cream:red,.79+.185*cos(a)];
    });
  }
  for(let i=0;i<12;i++){
    const u=cup+.176*cos(2.4*i),v=z+.107+.151*sin(2.4*i);
    oval(f,i%2?opal:cream,u,1.665+.015*(i%4),v,.076,.092,.078,7,4);
  }
  const puff=group(booth),p=new Figure(puff);
  for(const [b,h,r] of [[0,0,.093],[-.055,.052,.073],[.065,.019,.073]])oval(p,cream,b,h,0,r,r,r,7,4);
  p.finish();f.finish();m.finish(booth,'Corn popper');
  return time=>{
    const t=Math.min(1,(time*.83)%1*1.478);
    puff.position.set(bowl+(cup-bowl)*t,1.825-.156*t+2.793*t*(1-t),z-.063+.165*t);
    puff.rotation.z=t*4.639;puff.visible=t<1;
  };
}


// Countertop cash register, built as one chased brass case and a wood tray.
// The small key discs are inlaid on the enamel rake.
function cashbox(booth,x){
  const y=1.214,z=.112,m=new Joinery();
  rounded(x,z,.987,.774,.107,3)(m,[[0,y,plum],[0,y+.114,walnut],[-.033,y+.169,brass],[-.068,y+.204,gold]]);
  const front=[[-.32,.16,walnut],[-.28,.618,bronze],[-.257,.736,brass],[-.179,.776,gold],
    [-.018,.776,brass],[.036,.706,walnut],[.039,.482,plum],[.089,.464,bronze],[.304,.28,red],[.313,.158,plum]];
  m.sweep(1,front,(u,d,h)=>[x+.778*(u-.5),y+h,z+d]);
  for(const s of sides){
    m.grid(1,front.length-1,(u,v,i,j)=>{
      const [d,h]=front[j];
      return [x+s*.389,y+(u?h:.255),z+(u?d:-.149),j<7?bronze:walnut,u?1:.73];
    });
  }
  for(const i of [-2,-1,0,1,2]){
    const p=x+i*.134;
    m.grid(1,1,(u,v)=>[p+.106*(u-.5),y+.501+v*.179,z+.047,v?gold:cream]);
    for(const s of sides)m.grid(1,1,(u,v)=>[p+s*(.021+.013*u),y+.547+.085*v,z+.053,walnut]);
  }
  for(let j=-3;j<=3;j++)for(let k=0;k<3;k++){
    const d=.119+.073*k;
    m.sweep(8,[[.041,-.015,plum],[.041,.013,navy],[.037,.022,k===2?cream:gold],[.001,.026,k===2?cream:gold]],
      (u,r,h)=>[x+.096*j+r*sin(u*tau),y+.446-.061*k+h-.58*r*cos(u*tau),z+d+.746*r*cos(u*tau)]);
  }
  m.finish(booth,'Register case');
  const f=new Figure(booth);
  f.rod(gold,[x+.372,y+.486,z],[x+.535,y+.486,z],.029);
  f.rod(brass,[x+.535,y+.486,z],[x+.536,y+.714,z],.027);
  oval(f,navy,x+.536,y+.726,z,.064,.064,.064,8,4);
  f.finish();
  const bin=group(booth,x,y+.065,z),tray=new Figure(bin);
  tray.box(plum,0,0,.161,.784,.074,.488);
  tray.box(brass,0,.021,.403,.847,.126,.041);
  oval(tray,navy,0,.021,.425,.052,.036,.036,8,4);
  for(let j=-2;j<=2;j++)drum(tray,j%2?gold:cream,j*.144,.037,.254,.066,.034,.066,8);
  tray.finish();
  return t=>bin.position.z=z+.366*t;
}
function kiosk(root,s,usher){
  const x=s*xOffice,z=zOffice,booth=group(root,x,0,z);
  const m=new Joinery(),f=new Figure(booth),g=new Figure(booth),color=s>0?berry:blue;
  const bar=rounded(0,0,5.214,1.226,.58,7);
  bar(m,[[-.167,.094,0x351c2c],[-.147,.17,walnut],[-.084,.229,brass],[-.043,.291,cream],[0,.362,color],
    [0,.766,s>0?red:0x438886],[0,.945,color],[-.008,1.012,navy],[.048,1.04,gold],[.124,1.096,0xa17053],[.129,1.168,cream],[.068,1.214,0xffe9cb]]);
  for(let j=-15;j<=15;j++){
    const a=j*.126;
    m.grid(1,2,(u,v)=>[a+.016*u,.352+.597*v,.622,u?gold:brass,.44+.24*v]);
  }
  // The upper drum is supported by two opal pylons on the return.
  for(const a of sides){
    drum(f,brass,2.32*a,1.214,0,.143,.228,.108,10);
    drum(g,opal,2.32*a,1.423,0,.071,1.379,.071,9);
    drum(f,brass,2.32*a,2.801,0,.109,.272,.162,10);
  }
  rounded(0,-.224,5.406,1.91,.917,8)(m,[[-.813,2.963,0xfff8d7],[-.082,2.963,cream],[.031,3.001,brass],[.071,3.043,gold],
    [.017,3.109,walnut],[0,3.172,color],[0,3.689,color],[.071,3.76,brass],[.083,3.807,honey],[-.05,3.905,cream],[-.181,4.04,color],[-.422,4.084,blue]]);
  g.box(0xffedaf,0,2.953,-.224,3.83,.037,.341);
  print(booth,680,120,c=>{
    gradient(c,120,s<0?['#163b42','#275761','#143243']:['#702438','#96253d','#72162b']);c.fillRect(0,0,680,120);
    for(const y of [9,109]){c.fillStyle='#ffbb7b';c.fillRect(0,y,680,2);}
    type(c,s<0?'T I C K E T S':'P O P C O R N',340,63,75,588,'#ffedc8','Arial');
  },[(u,v)=>[3.515*(u-.5),3.119+v*.621,.742]]);
  const drawer=cashbox(booth,-s*1.264);
  // Cashiers stand on the staff side of the desk on a step, clear of the
  // returning drawer. Their heads track the VIP carriage crossing the hall.
  drum(f,navy,.147*s,.096,-1.083,.489,.791,.446,14);
  drum(f,brass,.147*s,.874,-1.083,.463,.077,.463,14);
  const clerk=usher(booth,.147*s,.951,-1.083,-s*.53,false);
  clerk.scale.setScalar(1.138);
  finish(f,g);m.finish(booth,s<0?'Ticket office':'Concession stand');
  floorShade(root,.104,[[x,z,3.47,1.079,.68],[x,z-1.069,.654,.639,.53]]);
  return {clerk,drawer,run:machine(booth,s)};
}
export function* foyer(root,playbill,usher,royalBox){
  root.userData.warmLamps=true;
  paving(root);valances(root);yield;
  landing(root);ceiling(root);yield;
  const offices=[];
  for(const s of sides){
    lounge(root,s,playbill);yield;
    offices.push(kiosk(root,s,usher));yield;
  }
  const dispatch=[0,0];
  const express=yield* royalBox(root,offices.map(o=>o.clerk),offices.map(({drawer},i)=>v=>{dispatch[i]=v;drawer(v);}));
  const guide=usher(root,1.738,.106,-3.257,-.62);
  floorShade(root,.118,[[1.738,-3.257,.488,.409,.65]]);
  return time=>{
    guide.rotation.y=-.631+.127*sin(1.73*time);
    express(time);
    for(let j=0;j<2;j++)offices[j].run(time,dispatch[j]);
  };
}
// The floor plan is also used by the camera. Account for the depth of
// the cashier's station and the back rests when the camera looks sideways.
export function foyerSight(a,y,v){
  if(y>6.92||y<0||v< -9.57||v>8.31)return false;
  const u=abs(a);
  if(u>15.89)return false;
  if(v>=4.27&&v<5.418&&u>1.124)return true;
  if(v>=4.74){
    return (y>3.083&&u<6.652&&v<8.178-.017*a*a)||
      (y<3.239&&hypot(u-2.77,v-6.46)<(y<.965?1.348:.931))||(y<3.271&&u>1.285&&v<5.566);
  }
  if(u>14.947||v< -8.859)return true;
  if(v< -4.393&&u<2.803&&u>.932)return true;
  if(hypot(Math.max(0,abs(u-xOffice)-1.749),v-zOffice)<(y>2.74?1.254:1.002)&&y<4.257)return true;
  if(y<2.923&&(hypot(u-xOffice,v-zOffice+1.083)<.862||hypot(a-1.738,v+3.257)<.531))return true;
  if(y<1.918&&u>7.81&&v< -6.223)return true;
  if(y<3.756&&hypot(u-14.112,v+7.421)<.656)return true;
  return false;
}
export function obstructed(a,v){
  const u=abs(a);
  if(v>=5.21&&v<7.614)return hypot(u-2.77,v-6.46)<1.34||
    (u>5.65&&u<6.991&&v<5.98)||(u>14.638&&u<15.998&&v<5.88);
  if(u>15.821||v>5.21||v< -9.71)return false;
  return hypot(Math.max(0,abs(u-xOffice)-1.948),v-zOffice)<1.199||
    hypot(u-xOffice,v-zOffice+1.083)<1.063||
    u<2.981&&v< -4.493&&u>.841||v< -8.438||
    u>8.031&&u<14.934&&v< -5.91||
    hypot(a-1.738,v+3.257)<.804;
}
