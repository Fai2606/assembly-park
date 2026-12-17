import {prop} from './prop.js';
import * as T from '../vendor/three.module.min.js';
import {Figure,group,drum,oval,finish,panel,hose,floorShade,
  navy,ink,petrol,foam,red,wine,cream,lemon,bronze,light,sides,sin,cos,PI,tau} from './works.js?v=54';

const brass=0xce9d63,wood=0x784136,lacquer=0x193e42,putty=0xdec799;
const paper='#ffe8b7',blue='#16373e',gold='#e9af68',coral='#e98169';
const layers=['#61bbad','#f4ba69','#ed725f'];
export const islands=[[0,0,1.88,.456],[-1.68,.68,.91,.326],[1.58,1.19,1.18,.314],[-1.85,-1.69,.77,.569],[2.346,-1.541,.562,.326]];

// The chart, moving carriages and dial needles read one tide table.
// Plot the long paper roll once. Only the crosshead and nibs move.
const wave=(u,k)=>.53*sin(4*PI*u+.61*k)+.19*cos(11*PI*u-1.33*k)+.135*sin(20*PI*u+k)+.048*cos(54*PI*u+3*k);
const ordinate=(u,k)=>.259+.231*k+.134*wave(u,k);
function mark(c,x,y,s,n,color=paper,align='center',face='monospace'){
  c.fillStyle=color;c.font='bold '+n+'px '+face;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y);
}
function line(c,color,w,points){
  c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
  c.strokeStyle=color;c.lineWidth=w;c.stroke();
}
function circle(c,x,y,r,color,w=0){
  c.beginPath();c.arc(x,y,r,0,tau);
  if(w){c.lineWidth=w;c.strokeStyle=color;c.stroke();}
  else{c.fillStyle=color;c.fill();}
}
function trace(c,w,h){
  c.fillStyle='#103a40';c.fillRect(0,0,w,h);
  for(let i=0;i<=96;i++){
    const x=w*(.05+.9*i/96);
    line(c,i%8?'#1c4c4e':'#568177',i%8?1:2,[[x,.109*h],[x,h*.889]]);
    if(i%8===0)mark(c,x,h*.949,String(i/4).padStart(2,'0'),19);
  }
  for(let i=0;i<=24;i++){
    const y=h*(.11+.78*i/24);
    line(c,i%4?'#215253':'#568177',1,[[.05*w,y],[.95*w,y]]);
    if(i%4===0)mark(c,.026*w,y,String(12-i/2),16,'#9cc0aa');
  }
  c.fillStyle='#11212e';c.fillRect(0,0,w,h*.106);
  mark(c,.025*w,.059*h,'NORTH BASIN   /   24 HR',21,paper,'left');
  for(let k=0;k<3;k++){
    mark(c,(.48+k*.206)*w,h*.057,['A   TIDE','B   SURGE','C   DEPTH'][k],20,layers[k],'left');
    const points=[];
    for(let j=0;j<=600;j++)points.push([w*(.05+.9*j/600),h*ordinate(j/600,k)]);
    line(c,'#102a34',8,points);line(c,layers[k],3.7,points);
    for(let j=0;j<=12;j++){
      const [x,y]=points[j*50];
      circle(c,x,y,5.6,layers[k]);circle(c,x,y,2.8,blue);
    }
  }
}
function gauge(wall,f,l,x,k){
  const y=4.54;
  function disc(c,z,r,b,h){f.rod(c,[x,y,z],[x,y,z+h],r,b,68);}
  disc(wood,.32,2.73,2.68,.24);disc(brass,.557,2.66,2.594,.149);
  disc(navy,.706,2.518,2.488,.092);
  const dial=panel(wall,x,y,.804,4.8,4.8,0,(c,w)=>{
    c.translate(w/2,w/2);
    circle(c,0,0,320,'#f3dbaa');
    for(const r of [308,250,158])circle(c,0,0,r,'#875934',2);
    for(let i=-50;i<=50;i++){
      const a=i*.0472,p=r=>[r*sin(a),-r*cos(a)],tone=i>31?'#b82d32':blue;
      line(c,tone,i%5?2:5,[p(292),p(i%10===0?253:i%5?277:266)]);
      if(!(i%10))mark(c,...p(211),String((i+50)/(k?2:10)),34,tone);
    }
    mark(c,0,-96,k?'SOUNDING':'TIDE',30,blue);
    mark(c,0,-59,k?'FATHOMS':'METRES',17,'#97513d');
    mark(c,0,111,k?'NO. 31':'NO. 08',21,blue);
    mark(c,0,222,'A  /  P',24,'#945137','center','Georgia');
    for(let i=0;i<7;i++)line(c,'#96382d',4,[[161+6*i,154-8*i],[184+6*i,162-8*i]]);
  },640);
  dial.geometry.dispose();dial.geometry=new T.CircleGeometry(2.4,72);
  for(let j=0;j<12;j++){
    const a=j*PI/6;oval(f,bronze,x+2.562*sin(a),y+2.562*cos(a),.709,.06,.06,.028,8,4);
  }
  const pointer=group(wall,x,y,.837),n=new Figure(pointer);
  n.rod(wine,[0,-.58,0],[0,2.18,0],.077,.017);
  n.rod(navy,[0,0,0],[0,0,.082],.209,.165,24);
  oval(n,brass,0,0,.094,.108,.108,.052);
  n.finish();
  for(const s of sides)oval(l,s>0?foam:light,x+.264*s,y-1.272,.834,.073);
  return pointer;
}
function recorder(parent){
  const g=group(parent,34.93,0,-2,-PI/2),f=new Figure(g),l=new Figure(g);
  f.block(wood,0,4.42,0,24.83,6.83,.442);
  f.block(brass,0,4.42,.218,24.54,6.57,.192);
  f.block(lacquer,0,4.42,.323,24.36,6.411,.18);
  for(const s of sides){
    const x=8.956*s;
    for(let i=0;i<4;i++)for(const side of sides)f.box(brass,x+s*(2.694-i*.28),4.47+side*2.543,.432,.045,.636,.054);
    for(const d of sides)for(const y of [1.51,7.36])oval(f,brass,x+d*2.816,y,.453,.083);
  }
  const pointers=sides.map((s,i)=>gauge(g,f,l,s*8.956,i));
  f.block(bronze,0,4.55,.444,11.97,5.432,.18);
  f.block(ink,0,4.55,.554,11.72,5.213,.18);
  const w=10.42,h=4.248,y=4.55;
  panel(g,0,y,.662,w,h,0,trace,1152);
  for(const s of sides){
    const x=5.345*s;
    drum(f,putty,x,2.31,.714,.179,4.48);
    for(const i of [0,1,2,3,4,5,6])drum(f,i%3?cream:bronze,x,2.43+i*.675,.714,.183,.048);
    for(const z of [2.16,6.935]){
      f.rod(brass,[-5.65,z,.894],[5.65,z,.894],.053);
      drum(f,bronze,x,z-.131,.727,.22,.26);
    }
    for(let i=0;i<15;i++)l.box(i%5?foam:light,5.677*s,2.479+i*.293,.684,.07,.12,.04);
  }
  const carriage=group(g,0,0,.931),head=new Figure(carriage);
  for(const s of sides)drum(head,brass,s*.085,2.17,0,.019,4.774);
  for(const y of [2.16,6.935]){
    head.block(wine,0,y,0,.46,.254,.258);
    oval(head,cream,0,y,.15,.066);
  }
  head.finish();
  const pens=layers.map((colour,k)=>{
    const pen=group(carriage),m=new Figure(pen);
    m.block(cream,0,0,.037,.26,.14,.143);
    m.rod(navy,[0,0,.116],[0,0,.157],.143);
    oval(m,new T.Color(colour).getHex(),0,0,.175,.096,.096,.041);
    m.rod(brass,[0,0,.063],[.213,0,-.232],.038,.008);
    m.finish();return pen;
  });
  for(let i=-12;i<=12;i++){
    const x=i*.925;
    f.block(navy,x,1.525,.45,.788,.338,.129);
    for(let j=-1;j<=1;j++)l.box((i+j)%4?light:foam,x+j*.204,1.535,.529,.148,.076,.026);
  }
  cornice(f,l,0,7.91,24.8);
  finish(f,l);
  return t=>{
    const u=.5-.497*cos(t*.267);
    carriage.position.x=(u-.5)*w*.9-.213;
    pens.forEach((p,i)=>p.position.y=y+h*(.5-ordinate(u,i)));
    pointers.forEach((p,i)=>p.rotation.z=1.86*wave(u,2*i));
  };
}
function cornice(f,l,x,y,w){
  f.block(wood,x,y,0,w,.27,1.044);
  f.box(brass,x,y+.087,.541,w+.032,.061,.064);
  for(let i=-2;i<=2;i++){
    const u=x+w*i*.191;
    hose(f,[bronze],.043,[[u,y,.43],[u,y+.38,.572],[u,y+.36,1.01],[u,y+.127,1.14]],12);
    f.rod(petrol,[u-.713,y+.056,1.16],[u+.713,y+.056,1.16],.169);
    l.box(0xffdfaa,u,y-.078,1.203,1.294,.085,.158);
  }
}


// A copperplate harbour plan. The island centres and the ferry's route
// match the relief on the council table, in its starting orientation.
const course=a=>[737+433*sin(a),272+177*cos(a)];
function harbour(c,w,h){
  c.scale(w/1536,h/520);
  c.fillStyle='#133840';c.fillRect(0,0,1536,520);
  const pin=(x,y,r,colour)=>circle(c,x,y,r,colour);
  for(let i=0;i<=32;i++){
    const x=32+46*i;
    line(c,i%4?'#24494d':'#36575c',1,[[x,18],[x,503]]);
    if(!(i%4))mark(c,x,500,(i+112)+' E',11,'#97b8a1');
  }
  for(let i=0;i<11;i++)line(c,'#34555a',1,[[20,31+46*i],[1516,31+46*i]]);
  for(let j=0;j<174;j++){
    const x=61+(j*113)%1412,y=72+(j*173)%386;
    mark(c,x,y,String(4+(j*7)%57),11,'#63938a');
  }
  const origin=[737,272];
  for(let i=0;i<24;i++){
    const a=i*PI/12;
    line(c,'#416760',1,[origin,[737+821*sin(a),272+605*cos(a)]]);
  }
  for(let i=15;i>=-3;i--){
    for(const [j,[x,z,r]] of islands.entries()){
      const colour=i>0?(i%4?'#3b7773':'#72a38b'):['#e5bd83','#a2a578','#748e65','#486c58'][-i];
      c.beginPath();
      for(let k=0;k<=140;k++){
        const a=k*tau/140,b=r*(.92+.119*sin(3*a+j)+.088*cos(5*a+j)+.042*sin(12*a+j))+.131*i;
        c.lineTo(737+115*(x+b*sin(a)),272+49*(z+b*cos(a)));
      }
      if(i>0){
        c.lineWidth=i%4?1.2:1.8;c.strokeStyle=colour;c.stroke();
      }else{c.fillStyle=colour;c.fill();}
    }
  }
  const path=Array.from({length:181},(_,j)=>course(j*tau/180));
  c.setLineDash([8,6]);line(c,gold,3,path);c.setLineDash([]);
  for(let j=0;j<12;j++){
    const [x,y]=course(j*PI/6);
    pin(x,y,6,blue);circle(c,x,y,6,paper,2);pin(x,y,2,coral);
  }
  for(const [j,[u,v]] of islands.entries()){
    const x=737+115*u,y=272+49*v;
    const text=['BIG TOP','PIER 02','SOUTH QUAY','LANTERN','EAST KEY'][j];
    c.fillStyle='#183940';c.fillRect(x-53,y-11,106,22);
    mark(c,x,y+1,text,15,paper);
  }
  // The warning sector and short white flashes point back to the beacon.
  const bx=737-1.85*115,by=272-1.69*49-23;
  pin(bx,by,7,coral);
  for(let i=1;i<=3;i++)circle(c,bx,by,i*8,paper,1);
  line(c,coral,2,[[bx,by],[360,94],[260,94]]);
  mark(c,255,94,'Fl. 3s',18,coral,'right');
  c.fillStyle=blue;c.fillRect(26,20,659,42);
  mark(c,39,43,'ASSEMBLY SOUND',30,paper,'left','Georgia');
  mark(c,354,43,'HYDROGRAPHIC SURVEY     08',17,gold,'left');
  for(let k=0;k<8;k++){
    c.fillStyle=k%2?blue:paper;c.fillRect(68+k*24,437,24,8);
  }
  line(c,paper,2,[[68,446],[260,446]]);
  mark(c,69,466,'0         500        1000 m',12,paper,'left');
  c.translate(1341,236);
  for(const r of [146,134,97,42])circle(c,0,0,r,gold,1.6);
  for(let k=0;k<120;k++){
    const p=r=>[r*sin(k*tau/120),-r*cos(k*tau/120)];
    line(c,k%5?gold:paper,k%5?1:2,[p(135),p(k%5?142:146)]);
  }
  for(let j=0;j<16;j++){
    c.rotate(PI/8);
    for(const s of sides){
      c.beginPath();c.moveTo(0,0);c.lineTo(s*11,-24);c.lineTo(0,j%4===3?-96:j%2?-72:-48);
      c.fillStyle=s===1?paper:j%4===3?coral:'#468981';c.fill();
    }
  }
  pin(0,0,12,blue);pin(0,0,6,gold);
  ['N','E','S','W'].forEach((s,j)=>mark(c,115*sin(j*PI/2),-115*cos(j*PI/2),s,22,paper));
  mark(c,0,195,'VAR.  03  W',17,gold);
}
function chart(parent){
  const g=group(parent,19,0,-15.556),f=new Figure(g),l=new Figure(g);
  for(const [w,h,z,c] of [[18.72,6.559,0,wood],[18.51,6.3,.123,brass],[18.39,6.189,.201,lacquer],[18.04,6.014,.29,putty]]){
    f.block(c,0,4.46,z,w,h,.192);
  }
  const W=17.64,H=5.96;
  panel(g,0,4.46,.403,W,H,0,harbour,1536);
  cornice(f,l,0,7.913,19.04);
  // Roller blinds, reeded drawer fronts, turning brass tiller wheels.
  for(const s of sides){
    const x=9.114*s;
    drum(f,bronze,x,1.45,.48,.086,5.98);
    for(let j=0;j<9;j++)drum(f,brass,x,1.49+j*.728,.48,.129,.095);
  }
  for(let j=0;j<12;j++){
    const x=(j-5.5)*1.539;
    f.block(wood,x,.717,.16,1.535,1.37,.747);
    for(let k=0;k<2;k++){
      const y=.451+k*.576;
      f.block(k%2?0x99543c:0x894330,x,y,.567,1.45,.499,.139);
      f.box(brass,x,y,.651,.571,.213,.034);
      f.box(putty,x,y,.676,.452,.138,.022);
      f.rod(wood,[x-.133,y-.09,.736],[x+.133,y-.09,.736],.039);
    }
  }
  const boat=group(g),model=new Figure(boat);
  model.form(wine,0,0,0,[[0,.454,.091],[.108,.688,.186]],.39);
  model.box(cream,0,.147,0,.383,.096,.153);
  drum(model,red,-.084,.19,0,.047,.147);
  drum(model,brass,.097,.17,0,.012,.248);
  model.tri(cream,[.11,.292,0],[.11,.406,0],[.271,.314,0]);
  model.finish();finish(f,l);
  return t=>{
    const a=t*.27,[x,y]=course(a);
    boat.position.set((x/1536-.5)*W,4.46+H*(.5-y/520),.556);
    boat.rotation.z=Math.atan2(177*sin(a),433*cos(a));
  };
}


// Two mature specimen plants, underplanted with trailing silver vines.
// Each frond has a curved central rib, alternating folds and split tips.
export function specimen(f,x,z,r,seed,base=0){
  for(const [y,h,w,q,c] of [[.026,.123,.826,.859,bronze],[.15,.139,.749,.598,lacquer],[.29,.757,.592,.902,wine],
    [1.045,.134,.947,.953,putty],[1.179,.079,.954,.92,brass],[1.258,.027,.865,.865,0x402f29]])
    drum(f,c,x,base+y*r,z,w*r,h*r,q*r,32);
  const at=(a,d,y,w=0)=>[x+r*(sin(a)*d+cos(a)*w),base+r*y,z+r*(cos(a)*d-sin(a)*w)];
  for(let i=0;i<24;i++)f.rod(bronze,at(i*tau/24,.605,.33),at(i*tau/24,.89,1.02),.022);
  const greens=[0x266156,0x396d51,0x63894f,0x2c7259,0x436e41,0x608657];
  for(let j=0;j<29;j++){
    const a=2.4*j+seed,tree=j<9,fern=j>=19;
    const h=tree?2.18+.62*sin(j*4.1)+seed*.237:fern?.22:.8+.41*sin(j*3.97);
    const d=(tree?.53:fern?.72:.89)+.17*cos(j*5);
    const spread=tree?1.37:fern?1.46:1.02;
    const w=tree?.344:fern?.38:.323;
    const blade=(t,k=0)=>{
      const width=w*Math.pow(Math.max(0,sin(t*PI)),.68);
      const droop=(fern?1.08:tree?1.57:1.25)*t*t;
      return at(a,d+t*spread,1.299+h+t*(tree?1.84:1.048)-droop
        -.3*width*Math.abs(k)+k*width*.43*sin(a+3*t),width*k);
    };
    f.rod(0x517345,at(a,.231,1.237),blade(0),.044*r,.026*r);
    for(let i=0;i<12;i++){
      const t=i/12,v=(i+1)/12;
      const p=blade(t),q=blade(v);
      if(fern){
        for(const s of sides){
          const tip=blade(v,s*1.15),heel=blade(t+.016,s*.735);
          f.tri(greens[j%6],p,heel,tip);f.tri(greens[(j+3)%6],p,tip,q);
        }
      }else{
        for(const s of sides){
          const split=tree&&i>1&&i%3===0;
          const outside=blade(t,s*(split?.52:.97)),end=blade(v,s);
          f.tri(greens[(j+(s>0?1:0))%6],p,outside,end);
          f.tri(greens[(j+(s>0?1:0))%6],p,end,q);
          if(i%3===1)f.tri(0x91a558,p,blade(t+.027),end);
        }
      }
      const vein=blade(t,.038);
      vein[1]+=.009;
      f.tri(fern?0x739759:0xadb267,p,vein,q);
    }
  }
  for(let j=0;j<7;j++){
    const a=j*2.4+seed,y=1.733+.34*(j%4);
    f.rod(0x436d41,at(a,.36,1.261),at(a,1.142,y+.179),.023);
    for(const s of sides){
      const back=at(a,1.147,y+.183),edge=at(a,1.388,y+.434,.194*s),tip=at(a,1.646,y+.653);
      f.tri(s<0?red:0xf07d56,back,edge,tip);
      f.tri(wine,back,edge,at(a,1.637,y+.222));
    }
    f.rod(lemon,at(a,1.226,y+.247),at(a,1.206,y+.642),.044,.024);
  }
  for(let i=0;i<5;i++){
    const a=tau*i/5+seed;
    for(let j=0;j<10;j++){
      const p=k=>at(a,.849+.259*sin(Math.min(1,k/4)*1.761),1.312-.102*k,.089*sin(.741*k));
      const tip=p(j);
      f.rod(0x749658,tip,p(j+1),.012);
      oval(f,j%2?0x79935a:0x527e51,tip[0]+(j%2?.073:-.073),tip[1],tip[2],.093,.112,.074,7,4);
    }
  }
}
export function* survey(parent,f,l){
  const reading=recorder(parent);yield;
  const map=chart(parent);yield;
  for(const s of sides){
    const x=19+12*s;
    // Recessed fanlight flanked by slim copper supply and return lines.
    const w=group(parent,x,0,-15.313),b=new Figure(w),bulbs=new Figure(w);
    b.box(lacquer,0,4.748,0,4.93,8.327,.073);
    for(const y of [.261,1.326,7.876,8.971])b.box(wood,0,y,.13,5.066,.161,.201);
    for(const d of sides){
      b.box(putty,2.242*d,4.584,.081,.074,8.38,.074);
      drum(b,bronze,2.036*d,.03,.216,.055,8.864);
      for(let j=0;j<6;j++)drum(b,brass,2.036*d,.074+j*1.724,.216,.092,.156);
    }
    // Porthole over each plant, with a fan of brass tracery.
    const cy=6.27;
    for(const [depth,c,r] of [[.114,brass,1.48],[.175,wine,1.362],[.221,navy,1.246]]){
      b.rod(c,[0,cy,.04],[0,cy,depth],r,r,46);
    }
    for(let i=0;i<16;i++){
      const edge=a=>[1.202*sin(a),cy+1.202*cos(a),.235];
      bulbs.tri(i%2?foam:putty,[0,cy,.235],edge(i*PI/8+.008),edge((i+1)*PI/8-.008));
      oval(b,bronze,1.407*sin(i*PI/8),cy+1.407*cos(i*PI/8),.138,.053);
    }
    b.rod(brass,[0,cy,.246],[0,cy,.297],.287);
    oval(bulbs,light,0,cy,.334,.179);
    finish(b,bulbs);
    const pot=prop(parent,'Potted palm'),leaves=new Figure(pot);
    specimen(leaves,x,-12,s>0?1.072:.965,s>0?1.47:.342);leaves.finish();
    floorShade(pot,.042,[[x,-12,2.43,2.212,.571]]);yield;
  }
  // Inlaid dado panels carry through behind the bank of wireless desks.
  for(let j=0;j<5;j++){
    const x=3.675+6.89*j;
    f.box(wood,x,4.942,15.789,6.351,7.032,.136);
    f.box(putty,x,4.942,15.691,6.148,6.853,.086);
    f.box(0x587771,x,4.942,15.612,6.034,6.704,.086);
    for(let k=-6;k<=6;k++)f.box(0x688376,x+.433*k,4.962,15.548,.029,6.63,.038);
    drum(f,brass,x,4.55,15.142,.05,2.607);
    for(const y of [4.544,7.046])f.rod(bronze,[x,y,15.094],[x,y,15.562],.113);
    oval(l,light,x,5.887,15.11,.287,.731,.282);
  }
  return t=>{reading(t);map(t);};
}
