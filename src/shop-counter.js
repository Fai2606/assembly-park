import {Figure,group,finish,drum,oval,ribbon,panel,tau,sides,navy,ink,cream,bronze} from './scenics.js?v=54';
import {footSwitch,contactRing} from './treadles.js?v=54';
import {mobile} from './mobile.js?v=43.6';
const walnut=0x623329,cocoa=0x472323,ochre=0xd89647,brass=0xe0ad64;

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
// Each visit group is named for its trade. A single inlaid pictogram
// identifies the service even before the cat is close enough for the hint.
function emblem(c,id){
  c.translate(128,128);
  const ivory='#fff3d6',gold='#ffcf43',ink='#13434a';
  c.strokeStyle=ivory;c.lineJoin='round';c.lineCap='round';c.lineWidth=12;
  const dot=(x,y,r,t=ivory)=>{c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=t;c.fill();};
  function line(...points){
    c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);c.stroke();
  }
  switch(id){
    case 'optics':
      for(const x of [-45,45]){
        c.beginPath();c.arc(x,12,36,0,tau);c.stroke();
        line([x*1.8,10],[x*1.42,-58],[x*1.1,-58]);
      }
      c.strokeStyle=gold;line([-9,7],[0,3],[9,7]);line([37,1],[46,-6]);break;
    case 'keys':
      c.rotate(.72);
      c.beginPath();c.arc(0,-45,37,0,tau);c.stroke();
      line([0,-8],[0,85]);c.strokeStyle=gold;
      line([0,46],[21,46]);line([0,76],[32,76]);break;
    case 'eggs':
      c.beginPath();c.moveTo(-24,-76);
      c.bezierCurveTo(35,-94,99,-50,82,1);c.bezierCurveTo(68,28,42,94,-19,78);
      c.bezierCurveTo(-103,69,-98,-50,-24,-76);c.stroke();
      dot(-7,-5,39,gold);line([-25,-14],[-17,-22]);break;
    case 'music':
      line([21,-36],[0,-73],[-80,66],[82,66],[39,-8]);
      c.strokeStyle=gold;line([87,-57],[2,27]);dot(2,27,12,gold);break;
    case 'pillows':
      c.beginPath();c.arc(3,1,77,-1.68,0.075,true);
      c.bezierCurveTo(17,32,-26,-19,-6,-76);c.stroke();
      c.strokeStyle=gold;line([25,-56],[69,-56],[25,-15],[69,-15]);break;
    case 'rain':
      line([0,-92],[0,-74]);c.beginPath();c.arc(0,12,85,Math.PI,tau);c.stroke();
      line([-85,12],[-42,-1],[0,12],[42,-1],[85,12]);c.strokeStyle=gold;
      line([0,13],[0,67]);c.beginPath();c.arc(-21,67,21,0,Math.PI);c.stroke();break;
    case 'photo':
      line([-85,61],[85,61],[85,-46],[39,-46],[23,-69],[-26,-69],[-39,-46],[-85,-46],[-85,61]);
      dot(0,8,40);dot(0,8,28,ink);dot(9,-2,11,gold);dot(59,-23,8,gold);break;
    case 'socks':
      line([-29,-76],[43,-76],[43,52],[23,78],[-48,78],[-71,63],[-71,32],[-29,5],[-29,-76]);
      c.strokeStyle=gold;line([-27,-47],[41,-47]);line([5,72],[11,50],[39,39]);break;
    case 'tea':
      line([-66,3],[47,3],[47,37],[28,63],[-44,63],[-66,37],[-66,3]);line([-73,80],[62,80]);
      c.beginPath();c.arc(52,25,23,-1.7,1.6);c.stroke();c.strokeStyle=gold;
      for(const a of [-38,-7,24])line([a,-23],[a-8,-49],[a+3,-76]);break;
    case 'balloons':
      c.beginPath();c.ellipse(0,-25,54,65,0,0,tau);c.stroke();
      line([0,42],[-9,55],[9,55],[0,42]);c.strokeStyle=gold;
      line([-28,-44],[-18,-59]);line([0,60],[8,72],[-6,87]);break;
    case 'flowers':
      for(let i=0;i<6;i++){dot(0,-68,30);c.rotate(tau/6);}
      dot(0,0,29,gold);break;
    case 'post':
      line([-88,-58],[88,-58],[88,58],[-88,58],[-88,-58],[0,9],[88,-58]);
      dot(0,8,17,gold);break;
    case 'gelato':
      line([-48,4],[0,93],[48,4],[-48,4]);dot(0,-31,53);
      dot(29,-78,17,gold);break;
    case 'books':
      for(const s of sides)line([0,64],[s*40,46],[s*87,46],[s*87,-65],[s*40,-65],[0,-48],[0,64]);
      c.fillStyle=gold;c.fillRect(37,-67,23,53);break;
    case 'records':
      dot(0,0,91);dot(0,0,76,ink);dot(0,0,37,gold);dot(0,0,12,ink);
      c.beginPath();c.arc(0,0,57,3.4,4.47);c.stroke();break;
    case 'wool':
      c.beginPath();c.arc(0,10,71,0,tau);c.stroke();
      for(const d of [-29,0,29])line([-52+d*.42,-28-d*.6],[30+d*.53,63-d*.61]);
      c.strokeStyle=gold;line([17,-43],[69,-83]);dot(70,-84,13,gold);
      line([45,-25],[87,-51]);dot(87,-51,13,gold);break;
    case 'toys':
      line([-86,30],[75,30],[75,-64],[5,-64],[5,-7],[-67,-7],[-67,30]);
      line([-50,-8],[-50,-49],[-32,-49],[-32,-8]);line([-4,-65],[85,-65]);
      for(const x of [-49,-2,49])dot(x,62,18,gold);break;
    case 'bakery':
      line([-89,66],[89,66]);line([-69,65],[-69,-23],[69,-23],[69,65]);
      line([-69,6],[-34,25],[0,6],[34,25],[69,6]);line([0,-24],[0,-55]);dot(0,-81,15,gold);break;
  }
}
export function feature(p,x,z,tint){
  const base=group(p,x,.022,z),f=new Figure(base);
  base.name='Service plate';
  drum(f,navy,0,-.021,0,.909,.037,.906,48);
  ribbon(f,[0xbe3038,0xffdc78],0,.018,0,.738,.17,36);
  finish(f);
  const key=group(base,0,.016,0),face=new Figure(key);
  key.name='Service button';
  drum(face,tint,0,0,0,.763,.164,.744,48);
  finish(face);
  const glow=contactRing(base,0,.024,0,.763,.139);
  const icon=panel(base,0,.185,0,1.26,1.26,0,c=>emblem(c,p.name),256);
  icon.rotation.x=-Math.PI/2;icon.material.alphaTest=.42;
  icon.name=p.name+' emblem';
  return footSwitch(.855,.64,.202,.142,plate=>{
    const top=plate.height-base.position.y;
    key.scale.y=(top-key.position.y)/.164;
    icon.position.y=top+.005;
    glow.press(plate);
  });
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
