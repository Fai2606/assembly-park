import * as T from '../vendor/three.module.min.js';
import {Figure,group,finish,drum,oval,hose,arch,coin,ribbon,checks,parasol,performer,panel,sign,
        cos,sin,PI,tau,sides,navy,ink,petrol,sea,foam,red,wine,salmon,cream,lemon,bronze,light} from './scenics.js?v=42.5';
import {localMaterial} from './rooms.js?v=38';
import {mobile} from './mobile.js?v=43.6';
const walnut=0x623329,cherry=0x954b37,cocoa=0x472323,ochre=0xd89647,brass=0xe0ad64,rose=0xd18077;
const {abs,hypot,max,min}=Math;
const smooth=T.MathUtils.smootherstep;
const palette=[red,sea,ochre,rose,navy,foam];
const space=(x,z)=>abs(x)<7.31&&z<7.36&&z> -7.52;
const box=(x,z,u,v,w,d)=>abs(x-u)<w*.5+.41&&abs(z-v)<d*.5+.41;

// The two rooms only share the joinery around the exit and the brass tills.
function envelope(parent,bake){
  const f=new Figure(parent),l=new Figure(parent),c=bake?walnut:petrol,
    trim=bake?cherry:sea,wall=bake?0xf3d0af:0x85b7ab;
  f.box(bake?0xe4cba9:0xc99567,0,-.061,0,17,.12,18);
  if(bake){
    checks(f,0x926f5f,16.6,17.8,0,0,.002,.77);
    for(let j=-10;j<=10;j++)for(let i=-11;i<=11;i++){
      const x=j*16.6/22,z=i*17.8/24;
      coin(f,walnut,x,.006,z,.104,4);
      coin(f,cream,x,.008,z,.061,4);
    }
  }else{
    for(let i=-18;i<=18;i++){
      const x=i*.454;
      f.box([0x856955,0x957b5c,0xa18870,0x85664e,0x92765c][(i+18)%5],x,.002,0,.445,.004,17.8);
    }
    for(const s of sides){
      f.box(navy,s*6.47,.006,0,.19,.006,17.8);
      f.box(cream,s*6.31,.006,0,.07,.006,17.8);
    }
  }
  for(let j=0;j<4;j++){
    if(j===2)continue; // the real street facade closes the room
    const w=j%2?17.8:16.6;
    const p=group(parent,[-0,-8.3,0,8.3][j],0,[-8.9,0,8.9,0][j],j*PI/2);
    const a=new Figure(p),b=new Figure(p);
    a.box(wall,0,3.62,-.106,w,7.24,.212);
    for(let i=-18;i<=18;i++){
      const x=w*i/37;
      a.box(bake?0xe3b08e:0x6da196,x,3.56,.011,.082,4.2,.017);
    }
    a.box(c,0,.9,.054,w,1.8,.1);
    for(const y of [.13,1.68,5.68,6.78,7.1])a.box(trim,0,y,.11,w,.18,.18);
    for(const y of [.24,1.55,1.81,5.81,6.65,6.91])a.box(brass,0,y,.148,w,.045,.144);
    for(let i=-4;i<=4;i++){
      const x=i*w/9;
      a.box(trim,x,.91,.12,w/9-.23,1.14,.079);
      a.box(c,x,.91,.17,w/9-.36,1.01,.03);
      a.box(c,x,6.25,.084,w/9-.081,.75,.122);
      for(let k=-1;k<=1;k++){
        const u=x+.43*k,y=6.25;
        for(const s of sides)a.tri(k?brass:cream,[u-.19,y,.152],[u+.19,y,.152],[u,y+.29*s,.152]);
      }
    }
    for(const x of [-.475,-.244,.244,.475]){
      const u=x*w;
      a.box(c,u,3.38,.24,.292,6.72,.27);
      for(const s of [-1,0,1])drum(a,brass,u+s*.079,.14,.388,.018,5.26,.018,6);
      for(const h of [.32,1.71,5.4,5.57,6.71])a.box(trim,u,h,.26,.43,.126,.36);
    }
    finish(a,b);
  }
  f.box(bake?cream:navy,0,7.35,0,16.62,.22,17.82);
  for(let i=-3;i<=3;i++){
    f.box(c,0,7.09,i*2.34,16.64,.26,.19);
    f.box(brass,0,6.949,i*2.34,16.56,.035,.056);
  }
  for(const s of sides){
    f.box(trim,s*4,6.92,0,.24,.24,17.8);
    for(const z of [-5.7,-1.74,2.61,6.45]){
      const x=s*(bake?4:6.76),y=bake?3.96:4.39;
      drum(f,bronze,x,y+.29,z,.023,6.89-y);
      drum(f,brass,x,y+.24,z,.24,.094,.11);
      oval(l,0xffecc1,x,y,z,.301,.326,.301);
      drum(f,c,x,y+.15,z,.411,.089,.24);
    }
  }
  finish(f,l);
}
function register(p,x,y,z){
  const f=new Figure(p);
  f.block(cocoa,x,y+.085,z,.96,.17,.721,.105);
  f.form(bronze,x,y,z,[[.155,.85,.635],[.326,.841,.59],[.44,.718,.394,-.078],[.72,.712,.321,-.115],[.78,.552,.286,-.115]]);
  f.box(navy,x,y+.592,z+.054,.65,.225,.038);
  for(let i=-2;i<=2;i++){
    f.box(cream,x+.117*i,y+.59,z+.081,.093,.159,.024);
    for(const j of [-1,1])f.box(walnut,x+.117*i+.024*j,y+.59,z+.096,.011,.082,.012);
  }
  for(let k=0;k<3;k++)for(let j=-3;j<=3;j++){
    const u=x+j*.098,v=z+.119+.077*k;
    drum(f,ink,u,y+.263,v,.022,.21-k*.036);
    drum(f,k===2?cream:brass,u,y+.462-k*.036,v,.039,.022);
  }
  f.rod(brass,[x+.38,y+.5,z],[x+.55,y+.5,z],.042);
  f.rod(ochre,[x+.55,y+.5,z],[x+.55,y+.713,z],.035);
  oval(f,ink,x+.55,y+.743,z,.059);
  finish(f);
  const drawer=group(p,x,y+.079,z),d=new Figure(drawer);
  d.box(walnut,0,0,.12,.794,.1,.511);d.box(brass,0,0,.385,.82,.114,.038);
  oval(d,ink,0,0,.425,.044);
  for(let j=-2;j<=2;j++)drum(d,j%2?brass:cream,j*.143,.05,.27,.061,.032,.061,10);
  finish(d);
  return u=>drawer.position.z=z+.423*u;
}
// The bell and the railway share a spring switch. The lamps stay on for
// the service cycle, independently of whether the paw is still on it.
function feature(p,x,z,tint){
  const base=group(p,x,.022,z),f=new Figure(base),plunger=group(base),m=new Figure(plunger);
  plunger.name='Service plunger';
  drum(f,navy,0,-.014,0,.907,.042,.865,48);
  ribbon(f,[brass,cream],0,.03,0,.721,.141,36);
  drum(m,tint,0,-.053,0,.709,.164,.659,36);
  ribbon(m,[brass],0,.114,0,.588,.041,36);
  for(const s of sides)for(let j=0;j<2;j++)m.rod(cream,[s*.32,.122,.28-.29*j],[0,.122,.032-.29*j],.032);
  finish(f);finish(m);
  const crown=group(base),bulbs=new Figure(crown),echo=group(base),arc=new Figure(echo);
  for(let i=0;i<24;i++)oval(bulbs,cream,.796*sin(i*PI/12),.071,.796*cos(i*PI/12),.055,.04,.055,7,4);
  ribbon(arc,[cream,lemon],0,.062,0,.824,.103,48);
  const lamps=bulbs.finish().children.at(-1),wave=arc.finish().children.at(-1);
  lamps.material=localMaterial(new T.MeshBasicMaterial());
  wave.material=localMaterial(new T.MeshBasicMaterial({color:0xffdf8c,side:T.DoubleSide,transparent:true,depthWrite:false}));
  const burst=group(base),confetti=new Figure(burst);
  for(let j=0;j<21;j++){
    const a=j*2.4,r=.62+.08*(j%4);
    confetti.rod([cream,lemon,foam][j%3],[r*sin(a),.41+.19*(j%5),r*cos(a)],
      [(r+.145)*sin(a),.53+.19*(j%5),(r+.145)*cos(a)],.057,.009,5);
  }
  finish(new Figure(burst),confetti);
  return t=>{
    const press=smooth(t,0,.123)*(1-smooth(t,.92,1.21)),k=smooth(t,.02,.96);
    plunger.position.y=.038-.104*press;
    lamps.material.color.setHex(t<(tint===wine?4:15)?0x79ffcf:0xb37539);
    echo.visible=burst.visible=t>=0&&k<1;
    wave.material.opacity=1-k;echo.scale.setScalar(1.04+1.028*k);
    burst.scale.set(1+.51*k,.021+1.06*sin(PI*k),1+.51*k);
    burst.rotation.y=k*.8;
  };
}
function confection(f,x,y,z,type,scale=1){
  const h=scale;
  drum(f,cream,x,y,z,.256*h,.028*h,.273*h,14);
  if(type===0){
    oval(f,0xca762e,x,y+.134*h,z,.231*h,.133*h,.196*h,10,5);
    for(let i=-1;i<=1;i++)f.rod(0xf6c779,[x+(.081*i-.023)*h,y+.236*h,z-.08*h],[x+(.081*i+.027)*h,y+.248*h,z+.067*h],.014*h);
  }else if(type===1){
    for(const [j,c] of [walnut,salmon,cocoa,cream].entries())drum(f,c,x,y+(.033+j*.063)*h,z,.204*h,.066*h,.203*h,14);
    for(let i=0;i<4;i++)oval(f,red,x+.116*h*cos(PI*i/2),y+.304*h,z+.116*h*sin(PI*i/2),.052*h,.063*h,.05*h,7,4);
  }else{
    for(let k=0;k<3;k++){
      const c=[rose,0x82aa76,lemon][k],u=x+h*(k-1)*.148;
      for(const [j,m] of [c,cream,c].entries())drum(f,m,u,y+h*(.036+j*.04),z+.07*cos(k*PI),.083*h,.041*h,.082*h,10);
    }
  }
}
function pastryCase(parent,x,z,a){
  const p=group(parent,x,0,z,a),f=new Figure(p),l=new Figure(p);
  f.block(walnut,0,.37,0,4.91,.74,1.41,.064);
  for(let i=-2;i<=2;i++){
    f.box(cherry,i*.935,.4,.709,.857,.49,.045);
    f.box(walnut,i*.935,.4,.737,.784,.421,.022);
    oval(f,brass,i*.935,.4,.756,.044);
  }
  for(const y of [.111,.71,.793,1.29,1.83])f.box(y>.74?brass:bronze,0,y,.02,4.946,.059,1.52);
  for(const y of [.846,1.34]){
    f.box(cream,0,y,0,4.84,.04,1.38);
    l.box(light,0,y+.412,-.56,4.81,.044,.077);
    for(let j=-3;j<=3;j++)confection(f,j*.654,y+.021,.17,(j+4+Math.round(y*2))%3);
  }
  for(let j=-1;j<=1;j++)for(const s of sides)drum(f,bronze,j*2.39,.72,s*.69,.036,1.09);
  f.box(cream,0,1.91,0,5,.11,1.49);
  const pane=new T.Mesh(new T.BoxGeometry(4.835,1.01,1.374),
    localMaterial(new T.MeshPhongMaterial({color:0x99e8e0,opacity:.114,depthWrite:false,transparent:true})));
  pane.position.y=1.326;p.add(pane);
  finish(f,l);
}
function oven(p,x,z){
  const f=new Figure(p),l=new Figure(p);
  f.block(cherry,x,1.86,z,4.98,3.72,1.69,.076);
  for(let j=0;j<10;j++)for(let i=-4;i<=4;i++){
    const u=x+i*.527+(j%2?.112:0);
    f.box(j%2?0xb25e45:0xc97152,u,.29+j*.332,z+.853,.512,.318,.032);
  }
  arch(f,[walnut,brass],x,1.21,z+.96,1.65,.25,.19,28);
  for(const s of sides)f.box(walnut,x+s*1.775,.813,z+.96,.253,.794,.18);
  f.box(ink,x,.951,z+1,3.31,1.08,.093);
  f.rod(ink,[x,1.23,z+.9],[x,1.23,z+.951],1.64,1.64,42);
  for(let j=-5;j<=5;j++){
    const u=x+j*.255;
    oval(l,j%3?0xf58243:0xffc265,u,1.19,z+1.06,.173,.697+.27*cos(j*4.39),.037,8,6);
    oval(l,light,u,1.04,z+1.095,.109,.41+.17*cos(j*4.39),.031,7,4);
  }
  for(let i=-1;i<=1;i++){
    f.box(walnut,x,1.02+i*.219,z+1.235,3.36,.055,.057);
    f.box(brass,x+.929*i,1.031,z+1.246,.048,.583,.092);
  }
  f.box(walnut,x,.571,z+1.05,4.26,.211,.72);
  for(let j=0;j<3;j++)drum(f,j===1?brass:bronze,x,3.68+j*1.15,z,.71,1.161,.65);
  finish(f,l);
}
function breadRack(parent,x,z,yaw){
  const p=group(parent,x,0,z,yaw),f=new Figure(p);
  f.box(cocoa,0,2.18,0,4.64,4.36,.2);
  for(const s of sides)f.box(cherry,s*2.21,2.11,.44,.159,4.22,.82);
  for(let j=0;j<3;j++){
    const y=.37+j*1.24;
    f.box(walnut,0,y,.46,4.37,.121,.86);f.box(brass,0,y,.909,4.35,.044,.04);
    for(let k=-2;k<=2;k++){
      const x=k*.795;
      f.form(0xbf7741,x,y+.061,.57,[[0,.634,.45],[.34,.768,.619],[.389,.776,.591]],.29);
      for(let q=0;q<4;q++)f.box(ochre,x,y+.114+q*.091,.819+q*.022,.515,.041,.052);
      if(j===2||k===1){
        for(let b=-1;b<=1;b++){
          const u=x+b*.184,h=y+1+.084*cos(k*81+b*5),d=u+b*.118;
          f.rod(0xe7a555,[u,y+.39,.57],[d,h,.321],.087,.099,9);
          oval(f,0xdb8940,d,h,.321,.099,.117,.099,7,4);
          for(let a=0;a<3;a++){
            const v=u+b*.118*(.27+a*.223);
            f.rod(cream,[v-.052,y+.512+a*.131,.61-a*.05],[v+.053,y+.581+a*.131,.59-a*.05],.013);
          }
        }
      }else for(let b=0;b<2;b++){
        const v=y+.494+b*.235;
        oval(f,b?0xf1b157:0xcf813a,x,v,.565,.339,.139,.25,9,5);
        for(let a=-1;a<=1;a++)f.rod(cream,[x+a*.115-.03,v+.051,.774],[x+a*.115+.039,v+.121,.62],.017);
      }
    }
    f.rod(brass,[-2.14,y+.25,.99],[2.14,y+.25,.99],.031);
  }
  f.box(walnut,0,4.32,.48,4.71,.2,1.03);f.box(brass,0,4.41,.46,4.72,.063,1.05);finish(f);
}
function lettering(p,text,sub,x,y,z,w,h,bg){
  panel(p,x,y,z,w,h,0,(ctx,W,H)=>{
    ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
    ctx.strokeStyle='#ffcf88';ctx.lineWidth=2;
    for(const d of [6,11])ctx.strokeRect(d,d,W-2*d,H-2*d);
    ctx.fillStyle='#ffd38b';ctx.font='bold '+Math.round(H*.17)+'px Georgia';ctx.textAlign='center';
    ctx.fillText(sub,W/2,H*.79,W*.81);
    ctx.fillStyle='#fff2ce';ctx.font=Math.round(H*.428)+'px Georgia';ctx.fillText(text,W/2,H*.545,W*.84);
    for(const s of sides)for(let k=0;k<3;k++){
      ctx.beginPath();ctx.ellipse(W*(.5+s*.453),H*(.44-.09*k),H*.027,H*.061,.74*s,0,tau);ctx.fill();
    }
  },mobile?768:1280);
}
function cafe(f,x,z){
  drum(f,walnut,x,0,z,.42,.092,.36);
  drum(f,bronze,x,.09,z,.104,.841,.063);drum(f,brass,x,.91,z,.321,.08,.501);
  drum(f,walnut,x,.972,z,.91,.058);drum(f,cream,x,1.03,z,.912,.079);
  confection(f,x-.33,1.113,z+.09,1);
  for(const s of sides){
    const v=z+s*1.2;
    drum(f,walnut,x,.414,v,.432,.094);
    drum(f,wine,x,.504,v,.429,.128,.4);
    for(const k of sides)for(const t of sides)f.rod(cherry,[x+k*.31,.01,v+t*.308],[x+k*.264,.442,v+t*.248],.037,.046);
    hose(f,[walnut],.046,[[x-.32,.49,v+s*.26],[x-.326,1.06,v+s*.352],[x,1.287,v+s*.366],[x+.326,1.06,v+s*.352],[x+.32,.49,v+s*.26]],19);
    hose(f,[bronze],.026,[[x-.18,.57,v+s*.31],[x,1.06,v+s*.38],[x+.18,.57,v+s*.31]],12);
    drum(f,cream,x+.286,1.11,z+.297*s,.192,.023);
    drum(f,salmon,x+.286,1.139,z+.297*s,.094,.156,.127);
    drum(f,cocoa,x+.286,1.296,z+.297*s,.111,.003);
  }
}
function* bakery(parent){
  envelope(parent,true);
  const f=new Figure(parent),l=new Figure(parent);
  oven(parent,-5.31,-7.91);
  for(const x of [0,5.27])breadRack(parent,x,-8.33,0);
  breadRack(parent,-7.73,1.73,PI/2);
  lettering(parent,'The Bakehouse','BREAD   /   BUTTER   /   BRIOCHE',-.14,4.816,-6.73,6.57,1.47,'#61332a');
  yield;
  pastryCase(parent,-4.11,-3.3,0);pastryCase(parent,-5.67,.028,PI/2);
  // Service bridge. A filled plate is a moving prop, independent of the samples.
  f.block(walnut,.73,.544,-3.31,4.617,1.086,1.31,.092);
  for(let i=-10;i<=10;i++)drum(f,cherry,.73+i*.211,.11,-2.655,.063,.894,.063,9);
  f.box(brass,.73,.178,-2.58,4.44,.078,.054);
  f.block(cream,.73,1.129,-3.31,4.69,.124,1.47,.05);
  // A return counter separates the bakery from the aisle to the bread.
  f.block(walnut,3.08,1.03,-5.49,.76,.13,3.18,.033);
  for(const s of sides){
    f.box(cherry,3.08,.481,-5.49+1.46*s,.68,.962,.094);
    f.box(brass,3.08+.379*s,1.038,-5.49,.019,.046,3.11);
  }
  f.box(cherry,3.08,.27,-5.49,.61,.069,2.885);
  for(let j=-2;j<=2;j++){
    const z=-5.49+j*.555;
    confection(f,3.08,1.1,z,j%2===0?0:2,.91);
    for(let i=0;i<=3-j%2;i++)drum(f,cream,3.08,.31+i*.041,z,.204,.034,.219,14);
  }
  const till=register(parent,1.64,1.195,-3.29);
  const {body,head,neck}=performer(parent,'crane',1.67);
  body.position.set(.63,.014,-5.268);body.rotation.y=-.37;
  drum(f,petrol,0,1.191,-2.855,.176,.061,.158);
  oval(f,brass,0,1.251,-2.855,.159,.144,.159,14,6,0);
  drum(f,cocoa,0,1.377,-2.855,.027,.049);oval(f,brass,0,1.432,-2.855,.044);
  const shelf=group(parent,-.621,1.201,-3.62),b=new Figure(shelf);
  b.block(cherry,0,.026,0,.836,.067,.724,.11);
  confection(b,0,.064,0,1,1.22);finish(b);
  const dome=group(parent,-.621,1.26,-3.62),cap=new Figure(dome);
  drum(cap,brass,0,0,0,.374,.064);
  oval(cap,petrol,0,.057,0,.356,.412,.356,18,7,0);
  drum(cap,brass,0,.43,0,.049,.134,.061);oval(cap,brass,0,.554,0,.077);finish(cap);
  for(const z of [-.27,4.43])cafe(f,5.37,z);
  // Arched tea room mirrors and a velvet banquette.
  for(let j=-1;j<=1;j++){
    const p=group(parent,7.88,0,j*4.36,-PI/2),a=new Figure(p),b=new Figure(p);
    a.box(0x8baba1,0,2.66,.07,3.64,3.097,.142);
    a.rod(0x8baba1,[0,4.08,.025],[0,4.08,.129],1.82,1.82,36);
    arch(a,[walnut],0,4.08,.18,1.81,.184,.18);
    arch(b,[light],0,4.08,.28,1.797,.034,.041);
    for(let k=-3;k<=3;k++){
      const h=4.08+Math.sqrt(1.81**2-(k*.52)**2);
      a.box(bronze,k*.52,(h+1.12)/2,.18,.043,h-1.12,.04);
    }
    for(const s of sides)a.box(walnut,s*1.901,2.6,.184,.191,3.02,.18);
    a.box(brass,0,4.089,.21,3.625,.054,.038);
    a.block(wine,0,1.21,.25,4.238,1.27,.419);
    a.block(rose,0,.391,.622,4.264,.514,1.11);
    for(let k=-5;k<=5;k++)oval(a,brass,k*.353,1.29,.478,.027);
    finish(a,b);
  }
  for(const s of sides){
    const u=-5.88+s*1.02;
    drum(f,cherry,u,0,5.65,.461,.87,.592,16);
    for(let j=0;j<6;j++)drum(f,brass,u,.066+j*.148,5.65,.509+j*.023,.037);
    for(let j=-2;j<=2;j++){
      const x=u+j*.181,y=1.89+.249*sin(j*5);
      f.rod(ochre,[x,.813,5.67],[x+.129*j,y,5.53],.11,.113,10);
      oval(f,ochre,x+.129*j,y,5.53,.112,.133,.111,9,5);
    }
  }
  for(let j=-1;j<=1;j++){
    const x=j*3.114;
    drum(f,bronze,x,4.763,.52,.028,2.399);
    for(let i=0;i<8;i++){
      const a=tau*i/8,c=x+.838*cos(a),z=.52+.838*sin(a);
      hose(f,[brass],.042,[[x,4.416,.52],[x+.477*cos(a),4.101,.52+.477*sin(a)],[c,4.172,z],[c,4.464,z]],10);
      oval(l,0xffe2ac,c,4.556,z,.117,.238,.117,9,5);
    }
    oval(f,bronze,x,4.41,.52,.186,.49,.186);oval(l,light,x,3.96,.52,.094);
  }
  finish(f,l);const bell=feature(parent,0,-1.111,wine);yield;
  let clock=0,last=-20,armed=true;
  const ring=()=>{if(clock-last>4.7)last=clock;return true;};
  const near=p=>hypot(p.x,p.z+1.11)<2.55;
  return {
    padZ:-1.111,
    sight:(x,z)=>x> -6.35&&x<6.75&&z> -6.9&&
      (z> -2.52||x>3.46)&&!box(x,z,-5.67,0,.92,4.45),
    clear:(x,z)=>space(x,z)&&(z> -2.12||x>3.884&&z> -6.72)&&x<6.07&&x> -6.21&&!box(x,z,-5.67,0,1.56,4.96)&&
      !box(x,z,-5.88,5.65,3.29,1.23)&&![-.27,4.43].some(v=>box(x,z,5.37,v,1.87,3.25)),
    title:p=>near(p)?'Ring for cake':'Exit',action:p=>near(p)&&ring(),
    animate(t,p){
      clock=t;
      const d=hypot(p.x,p.z+1.11);
      if(armed&&d<.836){ring();armed=false;}else if(d>1.51)armed=true;
      const u=t-last,call=smooth(u,0,.44)*(1-smooth(u,.45,1.33));
      bell(u);
      neck.rotation.x=.29+.52*call+.04*sin(t*2);head.rotation.x=.1+.265*call;
      head.rotation.y=.07+.39*Math.tanh(p.x*.42);
      till(smooth(u,.18,.58)*(1-smooth(u,1.11,1.31)));
      shelf.position.z=-3.62+1.434*smooth(u,.46,1.38)*(1-smooth(u,3.22,4.02));
      dome.position.z=shelf.position.z;
      dome.position.y=1.26+.87*smooth(u,1.03,1.62)*(1-smooth(u,2.75,3.28));
    }
  };
}
function shelves(parent,x,z,yaw,n){
  const p=group(parent,x,0,z,yaw),f=new Figure(p);
  f.box(ink,0,2.56,-.07,n*1.6,5.12,.13);
  for(let j=0;j<=n;j++){
    const u=(j-n/2)*1.6;
    f.box(petrol,u,2.56,.376,.11,5.12,.82);
    f.box(brass,u,2.56,.801,.033,5.12,.022);
  }
  for(let j=0;j<5;j++){
    const y=.22+j*1.16;
    f.box(sea,0,y,.39,n*1.6,.122,.803);f.box(cream,0,y,.809,n*1.6,.047,.034);
    if(j===4)continue;
    for(let k=0;k<n;k++){
      const i=k+5*j,x=(k+.5-n/2)*1.6,h=y+.069;
      const tint=palette[(i+1)%6],other=palette[(i+2)%6];
      if(i%4===0){
        for(const s of sides){
          const u=x+.334*s;
          drum(f,tint,u,h+.181,.42,.173,.492);
          drum(f,cream,u,h+.466,.42,.182,.063);
          drum(f,red,u,h+.67,.42,.191,.267,.011);
          for(const v of sides)f.tri(brass,[u,h+.45,.47],[u+v*.266,h+.021,.47],[u,h+.099,.47]);
          f.rod(navy,[u,h+.55,.54],[u,h+.55,.616],.082,.082,11);
        }
      }else if(i%4===1){
        for(let a=0;a<3;a++){
          const u=x+(a-1)*.411,v=h+.42+.08*cos(a*4);
          drum(f,other,u,h,.448,.116,.125,.145);
          for(const s of sides)f.rod(cream,[u+s*.083,h+.075,.448],[u+s*.135,v,.448],.014);
          oval(f,palette[(a+i)%6],u,v+.231,.448,.201,.252,.211,9,6);
          drum(f,brass,u,v+.172,.448,.207,.055);
        }
      }else if(i%4===2){
        f.block(tint,x,h+.282,.441,1.29,.51,.541);
        f.box(cream,x-.21,h+.642,.44,.643,.32,.49);
        f.box(other,x-.21,h+.836,.44,.755,.11,.56);
        f.box(navy,x-.21,h+.65,.695,.443,.19,.02);
        for(const s of sides){
          const u=x+s*.417;
          f.rod(ink,[u,h+.152,.62],[u,h+.152,.787],.162,.162,12);
          f.rod(brass,[u,h+.152,.792],[u,h+.152,.811],.071,.071,10);
        }
      }else{
        for(const s of sides){
          const u=x+.361*s;
          drum(f,s>0?tint:other,u,h,.4,.316,.562,.316,14);
          for(const q of [0,.56])drum(f,brass,u,h+q,.4,.332,.052,.332,14);
          for(let k=0;k<6;k++){
            const a=k*PI/6-PI/2;
            f.rod(cream,[u+.321*sin(a),h+(k%2?.034:.56),.4+.321*cos(a)],
              [u+.321*sin(a+PI/6),h+(k%2?.56:.034),.4+.321*cos(a+PI/6)],.017);
          }
        }
      }
    }
  }
  finish(f);
}
// Tinplate rails are swept from the same line as the wheels. Each wagon
// follows its own tangent rather than rotating as one long vehicle.
function railway(parent){
  const f=new Figure(parent),l=new Figure(parent);
  const track=new T.CatmullRomCurve3([[-5.76,4.23,-2.96],[-4.62,3.65,-4.63],[-2.33,2.95,-5.17],
    [0,2.87,-5.26],[2.3,3.47,-5.06],[4.91,4.67,-4.39],[5.91,4.81,-2.14],[5.72,4.37,1.58],
    [4.18,3.56,3.64],[.18,3.48,4.36],[-3.67,4.19,3.81],[-5.73,4.61,1.26]].map(a=>new T.Vector3(...a)),true);
  const at=u=>track.getPointAt((u+1)%1),n=132;
  let prev;
  for(let j=0;j<=n;j++){
    const u=j/n,p=at(u),v=track.getTangentAt(u);
    const e=(w,h)=>[p.x+w*v.z,p.y+h,p.z-w*v.x];
    if(j>0){
      f.rod(walnut,e(-.44,-.092),e(.44,-.092),.059,.059,6);
      for(const s of sides){
        f.rod(brass,prev(.247*s,0),e(.247*s,0),.039);
        f.rod(petrol,prev(.377*s,-.171),e(.377*s,-.171),.083);
        if(j%11===3){
          f.rod(bronze,e(.622*s,-.14),e(.622*s,7.24-p.y),.024);
          f.rod(petrol,e(.622*s,-.14),e(0,-.14),.081);
          oval(l,light,...e(.622*s,-.196),.073);
        }
      }
    }
    prev=e;
  }
  finish(f,l);
  const train=Array.from({length:5},(_,i)=>{
    const p=group(parent),f=new Figure(p),l=new Figure(p),c=[red,sea,ochre,wine,foam][i];
    f.block(navy,0,.237,0,.743,.145,1.322);
    for(const s of sides)for(const d of sides){
      f.rod(wine,[s*.153,.173,d*.442],[s*.344,.173,d*.442],.142,.142,16);
      f.rod(cream,[s*.347,.173,d*.442],[s*.364,.173,d*.442],.074,.074,10);
    }
    if(i===0){
      f.rod(red,[0,.543,-.256],[0,.543,.537],.268,.268,16);
      for(let k=0;k<4;k++)f.rod(brass,[0,.543,k*.187-.031],[0,.543,k*.187],.287,.287,16);
      drum(f,navy,0,.771,.352,.075,.322,.14);drum(f,brass,0,1.09,.352,.168,.061);
      l.rod(light,[0,.55,.544],[0,.55,.613],.129,.114,16);
    }
    const z=i?0:-.421,d=i?1.223:.481;
    f.block(c,0,.551,z,.703,.469,d);
    l.box(0xffdd8d,0,.861,z,.667,.348,d-.034);
    for(const s of sides)for(let k=0;k<=(i?3:1);k++)f.box(c,s*.321,.872,z+(k/(i?3:1)-.5)*(d-.071),.062,.431,.065);
    f.block(i%2?cream:petrol,0,1.104,z,.776,.134,d+.113);
    finish(f,l);return p;
  });
  const length=track.getLength();
  return dist=>train.forEach((p,j)=>{
    const u=(dist-j*1.432)/length;
    p.position.copy(at(u));p.lookAt(at(u+.001));
  });
}
function carousel(p){
  const rack=group(p,-3.14,0,-.21),f=new Figure(rack),l=new Figure(rack);
  drum(f,navy,0,0,0,1.997,.236);drum(f,red,0,.236,0,1.93,.167);
  drum(f,cream,0,.403,0,1.798,.073);drum(f,petrol,0,.476,0,.481,1.68,.426);
  ribbon(f,[wine,brass],0,.481,0,1.487,.31,40);
  parasol(f,0,2.36,0,2.059,.781,red);
  const rides=[];
  for(let j=0;j<6;j++){
    const a=tau*j/6,x=1.281*sin(a),z=1.281*cos(a);
    drum(f,brass,x,.41,z,.034,1.99);
    const m=group(rack,x,.586,z,a+PI/2);
    // Small, painted wooden horses hang from polished brass poles.
    const h=new Figure(m),c=j%2?foam:cream;
    oval(h,c,0,.328,0,.169,.172,.411,10,5);
    h.rod(c,[0,.324,.242],[0,.658,.401],.146,.091);
    oval(h,c,0,.665,.491,.11,.116,.184,9,5);
    h.block(j%2?red:sea,0,.484,0,.328,.118,.282);
    for(const s of sides){
      for(const d of sides)h.rod(c,[s*.086,.291,d*.266],[s*.101,.061,d*.401],.061,.032);
      oval(h,ink,s*.097,.696,.481,.021);
      h.rod(c,[s*.064,.755,.44],[s*.102,.841,.394],.038,.012);
    }
    h.rod(walnut,[0,.364,-.348],[0,.199,-.563],.044,.071);
    finish(h);rides.push(m);
  }
  for(let j=0;j<32;j++)oval(l,light,1.955*cos(tau*j/32),2.219,1.955*sin(tau*j/32),.05,.063,.05,7,4);
  finish(f,l);
  return t=>{rack.rotation.y=t;rides.forEach((q,i)=>q.position.y=.79+.156*sin(5*t+i*2.94));};
}
function* toys(parent){
  envelope(parent,false);
  const f=new Figure(parent),l=new Figure(parent);
  for(const s of sides){
    shelves(parent,s*7.81,.11,-s*PI/2,9);
    shelves(parent,s*5.57,-8.46,0,3);
  }
  // A station facade with lit radial glazing and a departures board.
  f.box(navy,0,2.907,-8.227,6.218,5.814,.446);
  arch(f,[red,wine],0,2.691,-7.882,2.73,.289,.341,24);
  for(let j=-6;j<=6;j++){
    const x=j*.403,h=2.712+Math.sqrt(2.721**2-x*x);
    f.box(sea,x,h*.493,-7.954,.321,h*.986,.061);
    f.box(brass,x,h*.493,-7.91,.034,h*.986,.042);
  }
  for(const s of sides){
    f.box(red,s*2.879,1.34,-7.88,.293,2.68,.314);
    f.box(brass,s*2.879,1.95,-7.68,.363,.126,.192);
  }
  for(const [z,r,c] of [[-7.66,.808,brass],[-7.55,.702,cream]])f.rod(c,[0,4.268,z-.11],[0,4.268,z],r,r,40);
  for(let j=0;j<12;j++){
    const a=tau*j/12;
    f.rod(navy,[.552*sin(a),4.268+.552*cos(a),-7.525],[.667*sin(a),4.268+.667*cos(a),-7.525],.026);
  }
  f.rod(navy,[0,4.268,-7.499],[-.331,4.51,-7.499],.037);
  f.rod(wine,[0,4.268,-7.482],[.451,4.58,-7.482],.029);
  lettering(parent,'Toy Railway','ASSEMBLY  PARK    /    PLATFORM  1',0,6.17,-7.674,6.39,1.41,'#122c39');
  sign(parent,'ALL   ABOARD',0,1.947,-7.682,4.447,.697,0,'#832635');
  yield;
  const train=railway(parent),round=carousel(parent);
  f.block(wine,4.258,.536,-2.56,4.423,1.065,1.341,.08);
  f.block(cream,4.258,1.081,-2.56,4.522,.143,1.373,.093);
  for(let i=-2;i<=2;i++){
    const x=4.258+i*.815;
    f.box(red,x,.534,-1.887,.758,.761,.071);
    for(const s of sides)f.tri(brass,[x,.855,-1.841],[x+s*.301,.536,-1.841],[x,.214,-1.841]);
  }
  const till=register(parent,2.827,1.16,-2.44);
  const {body,head}=performer(parent,'elephant',1.39);
  body.position.set(4.936,.01,-5.33);body.rotation.y=-.48;
  const trunk=body.getObjectByName('Trunk');
  // A row of ribboned parcels beside the till.
  for(let j=0;j<3;j++){
    const x=4.786+j*.572;
    f.block(palette[j+1],x,1.426,-2.45,.501,.533,.539,.076);
    f.box(cream,x,1.43,-2.45,.062,.548,.55);
    for(const s of sides)f.rod(cream,[x,1.719,-2.45],[x+.12*s,1.778,-2.45],.025,.07);
  }
  for(const s of sides){
    const x=s*1.334;
    drum(f,petrol,x,0,2.251,.241,.199,.136);
    drum(f,brass,x,.191,2.251,.059,1.389);
    f.block(navy,x,1.58,2.251,.474,.847,.294,.41);
    for(const h of [1.41,1.763])f.rod(bronze,[x,h,2.373],[x,h,2.462],.161,.166,16);
  }
  finish(f,l);yield;
  const dots=[0,1].map(i=>{
    const p=group(parent),f=new Figure(p);
    for(const s of sides)f.rod(i?0xa1ffd5:0xff6d57,[s*1.334,1.763-.353*i,2.46],[s*1.334,1.763-.353*i,2.49],.139,.139,18);
    finish(new Figure(p),f);return p;
  });
  const bell=feature(parent,0,2.24,sea);
  sign(parent,'DISPATCH',0,.023,3.48,1.911,.426,0,'#102e39').rotation.x=-PI/2;
  let clock=0,last=-40,distance=5.7,armed=true;
  const dispatch=()=>{if(clock-last>2.1)last=clock;return true;};
  const near=p=>hypot(p.x,p.z-2.24)<2.53||hypot(p.x-3.286,p.z+1.05)<2.42;
  return {
    padZ:2.24,
    sight:(x,z)=>abs(x)<6.66&&z> -7.23&&!(x>1.83&&z< -1.85)&&hypot(x+3.14,z+.21)>2.09,
    clear:(x,z)=>space(x,z)&&abs(x)<6.4&&z> -6.94&&!(z< -1.41&&x>1.61)&&hypot(x+3.14,z+.21)>2.348&&
      !sides.some(s=>hypot(x-1.334*s,z-2.25)<.529),
    title:p=>near(p)?'Dispatch train':'Exit',action:p=>near(p)&&dispatch(),
    animate(t,p){
      const dt=min(.06,t-clock);clock=t;
      const d=hypot(p.x,p.z-2.24);
      if(armed&&d<.875){dispatch();armed=false;}else if(d>1.42)armed=true;
      const u=t-last,start=smooth(u,0,1.207),run=start*(1-smooth(u,14,16.4));
      bell(u);
      dots[0].visible=run<=.1;dots[1].visible=!dots[0].visible;
      distance+=dt*run*4.91;
      train(distance);round(t*.174+distance*.098);
      head.rotation.set(.041*sin(t*2)+.07*run,-.11+.184*sin(t*1.731),.044*sin(t*.893));
      trunk.rotation.x=-.31+.069*sin(t*1.811)-.242*sin(min(u*2.21,PI));
      till(smooth(u,.1,.53)*(1-smooth(u,1.32,1.72)));
    }
  };
}
export const shops={bakery,toys};
