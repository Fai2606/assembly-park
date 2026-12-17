// Profiles, turned legs and small household objects. Each piece lives in
// its own local frame and gets baked into the same batches as its room.
import {arch,drum,hose,oval,sin,cos,PI,sides} from './scenics.js?v=54';

const milk=0xfff0cf,peach=0xe1a6ac,oak=0x946357,walnut=0x563737,navy=0x183045,teal=0x216560,
  straw=0xe9ce87,brass=0xc1a16c,red=0xaa3446,sage=0x568675,linen=0xfff9e7,ink=0x142230;
const tau=2*PI;
function fan(f,c,x,y,z,r){
  const edge=(a,s,d)=>[x+r*s*sin(a),y+r*s*cos(a),z+d*r];
  for(let i=-6;i<6;i++){
    const a=i*.191;
    const p=edge(a,.91,.06),q=edge(a+.095,1,.23),e=edge(a+.191,.91,.06);
    const base=edge(0,0,.01);
    f.tri(c,base,p,q);f.tri(c,base,q,e);
    f.tri(milk,p,q,edge(a+.095,.914,.075));
    f.tri(milk,e,edge(a+.095,.914,.075),q);
  }
  f.block(brass,x,y,z,r*.62,r*.16,r*.21,.12);
}
function sprig(f,x,y,z,r,c,kind=0){
  drum(f,c,x,y,z,r*.61,r*1.44,r,12);
  drum(f,brass,x,y+1.28*r,z,r*1.058,r*.22,r*1.04,12);
  drum(f,walnut,x,y+1.5*r,z,r*.91,r*.027);
  for(let i=0;i<9;i++){
    const a=tau*i/9,reach=r*(1.27+.43*sin(i*5)),h=r*(1.03+i%3);
    const v=(u,s,t)=>[x+reach*u*sin(a)+s*r*cos(a),y+1.49*r+h*t,z+reach*u*cos(a)-s*r*sin(a)];
    const stem=v(0,0,0),mid=v(.55,0,.78),tip=v(1,0,1);
    if(kind&&i%3===2){
      const end=v(.52,0,1);
      f.rod(sage,stem,end,.014);
      const [a,b,d]=end;
      for(let j=0;j<5;j++){
        const p=j*tau/5,k=r*.269;
        oval(f,kind===1?linen:peach,a+k*cos(p),b+k*sin(p),d,k*.76,k*.79,k*.398,6,3);
      }
      oval(f,straw,a,b,d+r*.08,r*.16,r*.16,r*.101,6,3);
      continue;
    }
    for(const s of sides){
      const rim=v(.53,s*.39,.64);
      f.tri(s<0?teal:sage,stem,mid,rim);f.tri(s<0?sage:0x88a663,mid,tip,rim);
    }
  }
}
function hats(f,x,y,z,tint,ribbon,r){
  drum(f,tint,x,y,z,r,.061,r*.995);
  drum(f,tint,x,y+.048,z,r*.64,r*.7,r*.58);
  drum(f,ribbon,x,y+.061,z,r*.655,.093,r*.646);
  oval(f,brass,x+r*.25,y+.16,z+r*.58,.057);
}
function volumes(f,x,y,z,n,c,b){
  for(let j=0;j<n;j++){
    const h=.34+.205*Math.abs(sin(j*1.66+y*12));
    const u=x+.154*j;
    f.block([c,b,oak,peach,teal,milk][j%6],u,y+h/2,z,.146,h,.339,.09);
    for(const t of [.074,h-.074])f.box(brass,u,y+t,z+.171,.126,.018,.016);
  }
}
function settee(f,c,b,high){
  for(const s of sides){
    for(const d of [.47,1.55])drum(f,walnut,1.345*s,0,d,.058,.33,.094,10);
    f.block(b,s*1.427,.715,1.005,.206,.91,1.36,.23);
    f.rod(oak,[s*1.427,1.194,.39],[s*1.427,1.194,1.62],.052);
  }
  f.block(walnut,0,.325,1.007,3.1,.24,1.352,.12);
  const h=high?1.79:1.22;
  f.block(b,0,(h+.4)/2,.472,2.896,h-.4,.236,.111);
  for(let i=-5;i<=5;i++){
    const cap=h+.044+.182*cos(i*.54);
    f.block(c,i*.247,(cap+.479)/2,.597,.241,cap-.479,.204,.3);
    if(high)f.rod(brass,[i*.247,1.24,.676],[i*.247,1.24,.723],.034);
  }
  f.block(milk,0,.604,1.054,2.716,.352,1.226,.26);
  f.block(b,.514,.749,1.069,1.412,.165,1.272,.13);
  for(let i=0;i<9;i++){
    const x=.543+.14*(i-4);
    f.block(i%2?milk:c,x,.657,1.705,.137,.38,.057,.081);
    f.box(i%2?milk:c,x,.835,1.065,.114,.015,1.195);
  }
  for(const s of sides){
    const x=s*1.023,z=.925;
    f.form(s===-1?linen:c,x,0,z,[[.776,.626,.555],[.961,.658,.573,-.028],[1.308,.55,.229,-.121],[1.327,.49,.165,-.149]],.26);
    oval(f,brass,x,1.04,1.167,.047,.047,.031);
  }
}
function awning(f,c,x,y,z,width,depth){
  for(let i=-5;i<=5;i++){
    const w=width/11,u=i*w+x,t=i%2?c:milk;
    const p=(s,k)=>[u+s*w*.5,y-.462*k*k,z+k*depth];
    for(let j=0;j<6;j++){
      const k=j/6,l=(j+1)/6;
      f.tri(t,p(-1,k),p(1,k),p(-1,l));f.tri(t,p(-1,l),p(1,k),p(1,l));
    }
    for(let j=0;j<8;j++){
      const rim=a=>[u+.5*w*cos(a),y-.464-.19*sin(a),z+depth];
      f.tri(t,[u,y-.461,z+depth],rim(j*PI/8),rim((j+1)*PI/8));
    }
  }
  f.rod(brass,[x-width*.51,y-.462,z+depth],[x+width*.51,y-.462,z+depth],.032);
}
function bank(f,c,b,shelf,kind){
  // Recesses have actual depth, down to the backs of the open shelves.
  const top=kind==='library'?3.58:2.84;
  f.block(walnut,0,.48,.76,2.918,.958,.828,.062);
  for(const s of sides){
    f.block(b,s*.718,.506,1.177,1.326,.752,.055,.069);
    f.box(c,s*.718,.511,1.214,1.228,.646,.044);
    oval(f,brass,s*.206,.658,1.272,.065,.067,.062);
    f.box(walnut,s*1.393,(top+.899)/2,.724,.136,top-.882,.789);
    f.box(brass,s*1.397,(top+.918)/2,1.133,.031,top-.92,.024);
  }
  f.box(shelf,0,(top+.938)/2,.378,2.733,top-.938,.097);
  for(const y of [.973,1.594,2.215,...(kind==='library'?[2.84]:[]),top]){
    f.block(oak,0,y,.779,3.006,.102,.958,.081);
    f.box(brass,0,y,1.26,2.93,.022,.02);
  }
  const count=kind==='library'?4:3;
  for(let row=0;row<count;row++){
    const y=1.032+row*.621;
    if(kind==='library'||kind==='scores'){
      volumes(f,-1.185,y,.897,8,c,b);volumes(f,.099,y,.746,5,b,c);
      for(let j=0;j<=3;j++)f.block(j%2?c:milk,1.037,y+.065+j*.131,.857,.476,.124,.381,.09);
    }else if(kind==='hats'){
      for(let k=-1;k<=1;k++){
        const tint=[milk,b,c][k+1];
        if((k+row)%2===0)hats(f,k*.884,y,.868,tint,red,.416);
        else{
          drum(f,tint,k*.884,y,.842,.316,.38);
          drum(f,brass,k*.884,y+.38,.842,.333,.059);
          f.rod(linen,[k*.884,y+.18,1.133],[k*.884,y+.18,1.171],.084);
        }
      }
    }else if(kind==='shells'){
      for(let k=-2;k<=2;k++){
        f.block(ink,k*.53,y+.048,.798,.449,.082,.471,.077);
        fan(f,[milk,peach,straw][(k+row+3)%3],k*.53,y+.112,.857,.204+.049*sin(2*k+row));
        f.box(brass,k*.53,y+.048,1.039,.176,.045,.016);
      }
    }else for(let k=-2;k<=2;k++){
      const x=k*.51,z=.816;
      drum(f,k%2?milk:b,x,y,z,.179,.343,.192);
      drum(f,brass,x,y+.343,z,.207,.044,.202);
      oval(f,walnut,x,y+.391,z,.039);
      f.box(k%2?c:milk,x,y+.177,z+.188,.235,.128,.022);
    }
  }
  if(kind==='shells'){
    arch(f,[b],0,top,.747,1.176,.087,.377,32);
    arch(f,[brass],0,top,.956,1.116,.052,.054,32);
    fan(f,peach,0,top+.082,.857,.91);
  }else if(kind==='library'){
    f.block(b,0,top+.117,.771,3.042,.137,.958,.071);
    f.rod(brass,[-1.4,2.593,1.288],[1.4,2.593,1.288],.039);
    for(const x of [.251,.984])f.rod(walnut,[x,0,1.68],[x,2.655,1.292],.061);
    for(let j=1;j<9;j++)f.rod(oak,[.248,.302*j,1.68-.044*j],[.987,.302*j,1.68-.044*j],.044);
  }else if(kind==='hats'){
    hats(f,0,top+.055,.796,c,brass,.622);
  }else if(kind==='pantry'){
    for(const s of sides)sprig(f,s*.867,top+.049,.772,.22,milk);
  }else{
    for(let i=-6;i<=6;i++){
      const x=.202*i;
      drum(f,brass,x,top+.041,.739,.088,.177+.687*(1-Math.abs(i)*.143));
    }
  }
}
function piano(f,c){
  // The cabinet follows the curved outline of a small grand. Lift the
  // whole lid about its long hinge, including the fine cream edge.
  const outline=[[-1.02,.65],[-1.02,-.864],[-.99,-1.124],[-.89,-1.246],[-.689,-1.353],
    [-.438,-1.383],[-.249,-1.361],[-.064,-1.307],[.049,-1.199],[.161,-.979],
    [.209,-.752],[.323,-.597],[.514,-.481],[.818,-.433],[.996,-.312],[1.036,-.148],[1.036,.65]];
  const rim=(y,a=0)=>outline.map(([x,z])=>[-1.02+(x+1.02)*cos(a),y+(x+1.02)*sin(a),z]);
  const cap=(t,edge)=>{for(let j=1;j<edge.length-1;j++)f.tri(t,edge[0],edge[j],edge[j+1]);};
  for(const [x,z] of [[-.851,.437],[.865,.437],[-.503,-1.118]]){
    drum(f,brass,x,0,z,.067,.124,.081);drum(f,ink,x,.123,z,.067,.862,.137);
  }
  f.join(ink,rim(.945),rim(1.048));cap(ink,rim(.945));
  const edge=(y)=>rim(y).map(([x,v,z])=>[x,v,Math.min(.293,z)]);
  f.join(ink,edge(1.048),edge(1.412));f.join(brass,edge(1.412),edge(1.438));cap(oak,edge(1.437));
  for(let i=-10;i<11;i++){
    const x=i*.084;
    f.rod(straw,[x,1.454,.149],[x,1.454,x<-.106?-.927:x<0?-.69:-.303],.008,.008,5);
    f.box(linen,i*.089,1.077,.465,.084,.058,.356);
    if([1,2,4,5,6].includes((i+10)%7))f.box(ink,(i-.5)*.089,1.127,.373,.043,.047,.207);
  }
  const lid=y=>rim(y,.39).map(([x,v,z])=>[x,v,Math.min(.225,z)]);
  f.join(ink,lid(1.454),lid(1.541));cap(ink,lid(1.454));cap(ink,lid(1.541));
  f.rod(brass,[.765,1.384,-.198],[.793,2.224,-.198],.026);
  f.block(walnut,0,1.611,.226,.932,.521,.059,.083);
  for(const s of sides){
    f.box(milk,.21*s,1.608,.268,.41,.464,.025);
    for(let j=-2;j<=2;j++)f.box(navy,.21*s,1.606+.063*j,.298,.33,.009,.011);
    for(let j=0;j<5;j++)f.box(navy,.21*s-.13+.066*j,1.588+.038*sin(j*2),.311,.017,.049,.014);
    for(const z of [.96,1.337])drum(f,walnut,s*.369,0,z,.029,.484,.061);
  }
  f.block(c,0,.524,1.149,.954,.166,.551,.239);
  for(let j=-2;j<=2;j++)oval(f,brass,.154*j,.611,1.152,.028,.008,.028);
  f.rod(ink,[0,.94,.221],[0,.157,.221],.063);
  for(const x of [-.106,0,.106])f.block(brass,x,.139,.316,.081,.069,.247);
}
function trunk(f,c,b){
  f.block(walnut,0,.402,0,1.527,.798,.823,.118);
  f.block(c,0,.437,0,1.54,.486,.837,.118);
  for(const s of sides){
    f.block(b,.503*s,.416,0,.116,.743,.859,.125);
    f.box(brass,s*.501,.563,.451,.166,.172,.062);
    f.rod(brass,[.231*s,.435,.416],[.231*s,.418,.527],.026);
  }
  f.rod(oak,[-.232,.418,.527],[.232,.418,.527],.039);
}
function leafTable(f,w,d,c,turned){
  for(const s of sides)for(const k of sides)turned(f,s*(w/2-.147),0,k*(d/2-.129),.942,.082);
  f.block(c,0,.812,0,w-.127,.198,d-.08,.056);
  f.block(oak,0,.959,0,w,.111,d,.073);
  f.box(brass,0,.951,d*.5,w-.18,.028,.018);
}
function dock(f,x,y,z,c){
  for(const s of sides){
    f.rod(brass,[x+s*.373,y,z],[x+s*.373,y+.575,z],.017);
    oval(f,brass,x+s*.373,y+.577,z,.041);
  }
  f.form(oak,x,y,z,[[0,.719,.227],[.121,1.058,.304],[.162,1.172,.356,0,0,milk]],.25);
  f.rod(walnut,[x,y+.119,z],[x,y+.997,z],.021);
  f.tri(c,[x-.033,y+.948,z],[x-.033,y+.241,z],[x-.361,y+.246,z]);
  f.tri(linen,[x+.035,y+.796,z],[x+.035,y+.237,z],[x+.384,y+.246,z]);
}
const sky=0x69a2ac;
export function special(type,f,l,c,b,id,kit){
  const {turned,tea,blossoms,lamp,circle}=kit;
  switch(type){
    case 'sill':
      f.block(oak,0,.585,.592,2.381,1.169,.623,.082);
      for(let k=-6;k<=6;k++)f.block(b,.174*k,.641,.915,.142,.882,.066,.13);
      f.block(milk,0,1.186,.602,2.581,.11,.803,.067);
      sprig(f,-.759,1.243,.661,.179,c);
      if(id===44||id===48)hats(f,.369,1.243,.664,c,brass,.391);
      else if(id===52||id===42||id===51)sprig(f,.471,1.243,.651,.251,peach);
      else tea(f,.624,1.244,.727,c);
      break;
    case 'peg':
      f.block(walnut,0,2.254,.238,1.948,.15,.117,.043);
      for(let i=-2;i<=2;i++){
        const x=i*.386;
        f.rod(brass,[x,2.219,.281],[x,2.296,.446],.029);
        oval(f,brass,x,2.313,.453,.048);
      }
      for(const x of [-.75,.406]){
        circle(f,x>0?straw:b,x,2.042,.29,.369,.091);
        circle(f,x>0?straw:b,x,2.042,.388,.236,.208);
      }
      break;
    case 'posters':
      for(const s of sides){
        f.block(walnut,s*.717,2.618,.217,1.359,1.897,.167,.073);
        f.box(milk,s*.717,2.618,.309,1.253,1.786,.026);
        circle(f,c,s*.717,2.668,.33,.548,.035);
        for(let i=0;i<16;i++){
          const p=a=>[s*.717+.473*sin(a),2.668+.473*cos(a),.38];
          if(i%2)f.tri(brass,[s*.717,2.668,.38],p(i*PI/8),p((i+1)*PI/8));
        }
        for(let j=0;j<3;j++)circle(f,j===0?b:milk,s*.717+.264*sin(j*tau/3),2.668+.264*cos(j*tau/3),.392,.117,.018);
        for(let j=0;j<2;j++)f.box(b,s*.717,1.898+.082*j,.356,.691+j*.211,.036,.021);
      }
      break;
    case 'daybed':case 'couch':
      settee(f,c,b,type==='couch');
      if(type==='daybed'){
        for(const s of sides)f.rod(oak,[s*1.209,1.834,.161],[s*1.209,2.215,.565],.039);
        f.block(oak,0,2.231,.43,2.84,.091,.629,.068);
        volumes(f,-1.109,2.282,.482,6,c,b);
        blossoms(f,.677,2.289,.543,c);
      }else{
        for(let i=-1;i<2;i++){
          circle(f,brass,i*.742,2.741+.236*(1-Math.abs(i)),.19,.39,.069);
          circle(f,milk,i*.742,2.741+.236*(1-Math.abs(i)),.265,.322,.039);
          fan(f,i?b:c,i*.742,2.631+.236*(1-Math.abs(i)),.316,.266);
        }
      }
      break;
    case 'berth': case 'alcove': {
      const ship=type==='berth';
      f.block(walnut,0,1.497,.346,3.22,2.893,.135,.044);
      settee(f,c,b,false);
      for(const s of sides){
        const x=s*1.557;
        f.block(b,x,1.497,1.026,.186,2.996,1.612,.122);
        f.rod(brass,[x,.252,1.842],[x,2.93,1.842],.032);
        if(!ship)for(let j=0;j<5;j++){
          const a=s*(1.363-j*.094);
          f.form(j%2?c:teal,0,0,1.831,[[.356,.151,.081,0,a],[1.741,.097,.135,0,s*(1.433-j*.064)],[2.773,.151,.102,0,s*(1.349-j*.163)]],.46);
        }
      }
      f.block(oak,0,2.854,1.031,3.346,.254,1.731,.106);
      f.block(brass,0,2.844,1.891,3.198,.038,.046);
      if(ship){
        for(const x of [-.81,0,.81]){
          circle(f,brass,x,1.956,.468,.321,.077);
          circle(f,sky,x,1.956,.547,.259,.043);
          circle(l,milk,x+.085,2.031,.591,.08,.025);
        }
        for(const x of [-1.193,.483])f.block(c,x*.71,3.204,1.001,1.087,.426,.869,.17);
        for(const x of [.701,1.309])f.rod(oak,[x,0,1.914],[x,3.268,1.818],.042);
        for(let j=1;j<8;j++)f.rod(brass,[.701,.39*j,1.923-.012*j],[1.309,.39*j,1.923-.012*j],.031);
      }else{
        for(let j=-4;j<=4;j++)oval(f,j%2?c:teal,.324*j,2.713,1.777,.178,.191,.087);
        circle(l,milk,.23,1.992,.498,.381,.02);
        circle(f,walnut,.091,2.046,.534,.336,.03);
        for(const x of [-.831,-.49,.91])oval(l,milk,x,2.161+.186*cos(12*x),.515,.041);
      }
      break;
    }
    case 'library':case 'hats':case 'pantry':case 'scores':case 'shells':
      bank(f,c,b,type==='shells'?teal:walnut,type);break;
    case 'banquette':
      awning(f,c,0,4.14,.277,3.12,1.119);
      f.block(walnut,0,.36,.869,3.019,.62,1.123,.15);
      for(let i=-6;i<=6;i++)f.block(i%2?c:sage,i*.223,.96,.529,.217,.94,.46,.261);
      for(const s of sides){
        f.block(c,s*1.252,.318,1.681,.548,.596,1.117,.19);
        f.block(peach,s*1.252,.68,1.689,.571,.192,1.153,.28);
        f.block(b,s*1.478,.939,1.605,.168,.656,1.021,.21);
      }
      f.block(peach,0,.708,.976,3.002,.167,.896,.167);
      turned(f,0,0,1.935,.955,.167);
      drum(f,brass,0,.928,1.935,.651,.087,.692);
      drum(f,milk,0,1.016,1.935,.689,.054,.673);
      tea(f,.361,1.073,2.071,c);tea(f,-.319,1.073,2.079,b);
      for(let j=0;j<3;j++)drum(f,j%2?milk:oak,0,1.071+.067*j,1.827,.259,.062,.248);
      oval(f,red,.032,1.315,1.844,.087);
      break;
    case 'garden':
      f.block(teal,0,.351,.751,2.883,.701,.738,.071);
      for(const y of [.121,.732,1.613])f.block(oak,0,y,.75,3.037,.097,.987,.082);
      for(const x of [-1.317,1.317])f.rod(brass,[x,.724,.654],[x,2.211,.654],.039);
      arch(f,[brass],0,2.211,.654,1.274,.077,.119);
      for(let i=-2;i<=2;i++)sprig(f,i*.537,.785,.763,.178,i%2?peach:milk);
      for(const i of [-1,0,1])sprig(f,i*.779,1.664,.744,.237+i*.029,i?oak:b,id===42?2:i===0?0:1);
      for(const s of sides){
        f.rod(brass,[s*.769,3.287,.636],[s*.769,2.808,.636],.018);
        oval(l,milk,s*.769,2.801,.636,.117);
      }
      break;
    case 'nav':
      f.block(walnut,0,.607,.788,2.71,1.214,.912,.081);
      f.block(oak,0,1.183,.802,2.903,.103,1.038,.081);
      for(let j=-2;j<=2;j++)for(let k=0;k<3;k++){
        f.box(b,j*.519,.324+k*.296,1.281,.497,.273,.067);
        f.box(brass,j*.519,.324+k*.296,1.333,.21,.096,.047);
      }
      dock(f,.624,1.237,.984,b);lamp(f,l,-.939,1.24,.798,c);
      for(let j=0;j<10;j++){
        const a=j*tau/10;
        f.rod(oak,[0,2.746,.483],[cos(a)*.986,2.746+sin(a)*.986,.483],.038);
        oval(f,brass,cos(a)*.967,2.746+sin(a)*.967,.483,.058);
      }
      arch(f,[oak],0,2.746,.48,.692,.106,.122);
      for(let j=0;j<24;j++){
        const p=a=>[.745*cos(a),2.746-.745*sin(a),.48];
        f.rod(oak,p(j*PI/24),p((j+1)*PI/24),.056);
      }
      circle(f,brass,0,2.746,.41,.196,.165);
      break;
    case 'piano':piano(f,c);break;
    case 'chest':trunk(f,c,b);break;
    case 'hassock':case 'ring': {
      const r=type==='ring'?.827:.429;
      drum(f,walnut,0,0,0,r*.71,.198,r*.89);
      for(let i=0;i<24;i++){
        const p=a=>[r*cos(a),.146,r*sin(a)],q=a=>[.872*r*cos(a),.552,.872*r*sin(a)];
        const a=i*tau/24,k=(i+1)*tau/24;
        f.tri(i%2?c:b,p(a),p(k),q(k));f.tri(milk,p(a),q(a),q(k));
      }
      drum(f,brass,0,.108,0,r,.061);
      oval(f,c,0,.531,0,r*.966,.15,r*.966,24,8);
      if(type==='ring'){
        drum(f,brass,0,.656,0,.124,.214,.094);
        drum(f,walnut,0,.857,0,.093,.212,.07);
        drum(f,brass,0,1.061,0,.061,1.32,.035);
        oval(f,brass,0,2.347,0,.099);
        for(let j=0;j<7;j++){
          const p=a=>[.715*cos(a),2.349+.476*sin(a),.193*sin(a)];
          f.rod(brass,[0,2.33,0],p(j*tau/7),.017);
          const [x,y,z]=p(j*tau/7);
          oval(f,[red,milk,straw,teal][j%4],x,y,z,.156);
        }
      }
      break;
    }
    case 'partition':
      for(const x of [-1.057,0,1.057])f.block(walnut,x,.786,0,.081,1.558,.597,.128);
      for(const y of [.12,.759,1.411])f.block(oak,0,y,0,2.296,.088,.641,.09);
      for(const s of sides){
        hats(f,s*.52,.184,0,b,brass,.32);
        for(let j=0;j<3;j++)f.block(j%2?milk:c,s*.526,.87+.149*j,0,.811,.146,.532,.195);
      }
      hats(f,-.568,1.457,0,c,b,.401);sprig(f,.673,1.457,0,.122,b);
      break;
    case 'screen':
      for(let i=-1;i<=1;i++){
        const x=i*.802,z=i===0?0:-.162;
        for(let j=-3;j<=3;j++){
          const h=2.084+.226*cos(j*.419);
          f.block(j%2?milk:linen,x+.108*j,h/2+.124,z+.027*j*i,.106,h-.111,.087,.08);
        }
        for(const y of [.203,1.624,1.708])f.rod(c,[x-.383,y,z-.08*i+.054],[x+.383,y,z+.08*i+.054],.039);
        for(const s of sides){
          f.rod(brass,[x+s*.382,0,z+s*.08*i],[x+s*.382,2.265,z+s*.08*i],.041);
          oval(f,brass,x+s*.382,2.272,z+s*.08*i,.056);
        }
        fan(f,c,x,.946,z+.137,.34);
      }
      break;
    case 'greenhouse':
      for(const x of [-1.16,1.16])for(const z of [-.33,.33])turned(f,x,0,z,1.611,.05);
      for(const y of [.617,1.446])f.block(b,0,y,0,2.579,.099,.931,.07);
      for(let i=-2;i<=2;i++){
        sprig(f,i*.491,.674,0,.145,i%2?teal:milk);
        if(i%2)blossoms(f,i*.511,1.503,0,milk);
        else sprig(f,i*.482,1.503,0,.254+i*.02,oak,i===0?1:2);
      }
      break;
    case 'pots':
      for(const j of [-1,0,1])sprig(f,j*.57,.012,0,.243+.069*cos(j*3),j?milk:b,j===0?2:0);
      break;
    case 'bench':
      for(const s of sides)for(const z of [-.15,.15])turned(f,.786*s,0,z,.47,.063);
      f.block(walnut,0,.465,0,1.861,.108,.486,.115);
      f.block(b,0,.567,0,1.821,.122,.492,.173);
      break;
    case 'sorting':
      leafTable(f,2.618,1.074,c,turned);
      lamp(f,l,-.974,1.018,-.112,b);
      for(let i=-1;i<=2;i++){
        const x=.14+.427*i;
        f.block(walnut,x,1.052,0,.409,.077,.735,.085);
        for(const s of sides)fan(f,s===1?peach:milk,x,1.097,.184*s,.185);
      }
      break;
    case 'sewing':
      leafTable(f,2.109,.998,c,turned);
      for(const s of sides)hats(f,s*.548,1.022,0,s===1?peach:c,b,.431);
      for(const j of [-1,0,1]){
        drum(f,brass,0,1.018,j*.242,.096,.243);
        drum(f,[b,c,milk][j+1],0,1.054,j*.242,.099,.174);
      }
      break;
    case 'writing':
      leafTable(f,2.063,1.038,c,turned);
      lamp(f,l,-.741,1.019,-.164,b);tea(f,.728,1.02,.079,b);
      for(const s of sides){
        f.block(oak,.084+.221*s,1.049,.041,.438,.071,.608,.056);
        f.box(linen,.084+.218*s,1.092,.041,.417,.029,.572);
        for(let j=-3;j<=3;j++)f.box(teal,.084+.218*s,1.117,.041+j*.061,.338,.012,.011);
      }
      turned(f,.14,0,.821,.541,.164);
      drum(f,c,.14,.527,.821,.341,.114,.356);
      break;
    case 'bread':
      leafTable(f,3.257,1.307,b,turned);
      f.block(linen,0,1.053,0,1.717,.067,1.162,.041);
      for(const s of sides)f.rod(oak,[s*.39,1.187,.276],[s*.694,1.187,.276],.047);
      for(const k of [-1,0,1]){
        const z=k*.303;
        oval(f,0xd7a35c,1.187,1.139,z,.324,.129,.137);
        for(let j=-1;j<=1;j++)oval(f,straw,1.187+.11*j,1.256-.011*Math.abs(j),z,.03,.019,.068);
      }
      f.rod(oak,[-.481,1.187,.276],[.481,1.187,.276],.102);
      drum(f,c,-1.128,1.017,-.083,.202,.34,.429);
      drum(f,milk,-1.128,1.357,-.083,.417,.014,.393);
      oval(f,milk,0,1.122,-.178,.43,.128,.19);
      break;
    default:throw new Error('Unknown furnishing '+type);
  }
}
