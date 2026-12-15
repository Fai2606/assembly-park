import * as T from '../vendor/three.module.min.js';
import {Figure,group,finish,drum,oval,ribbon,panel,sin,cos,PI,tau,sides,navy,ink,foam,wine,cream,lemon,bronze} from './scenics.js?v=42.5';
import {localMaterial} from './rooms.js?v=38';
import {mobile} from './mobile.js?v=43.6';
const walnut=0x623329,cocoa=0x472323,ochre=0xd89647,brass=0xe0ad64;
const smooth=T.MathUtils.smootherstep;

export function register(p,x,y,z){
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
// The shops share a spring switch. The lamps stay on for
// the service cycle, independently of whether the paw is still on it.
export function feature(p,x,z,tint,duration=tint===wine?4:15){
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
    lamps.material.color.setHex(t<duration?0x79ffcf:0xb37539);
    echo.visible=burst.visible=t>=0&&k<1;
    wave.material.opacity=1-k;echo.scale.setScalar(1.04+1.028*k);
    burst.scale.set(1+.51*k,.021+1.06*sin(PI*k),1+.51*k);
    burst.rotation.y=k*.8;
  };
}
export function lettering(p,text,sub,x,y,z,w,h,bg){
  return panel(p,x,y,z,w,h,0,(ctx,W,H)=>{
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
