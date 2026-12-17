import {prop} from './prop.js';
import {survey,islands,specimen} from './survey.js?v=54';
import {pocketPark} from './fairground-model.js?v=54';
import {automat} from './automat.js?v=54';
import {orchestrion} from './orchestrion.js?v=54';
import {soundDesk,pennyRow} from './instruments.js?v=54';
import {readingRoom} from './reading.js?v=54';
import * as T from '../vendor/three.module.min.js';
import {ceiling,sofas,delegates} from './decks.js?v=45';
import {Figure,parasol,group,finish,flush,drum,oval,sign,panel,checks,ribbon,coin,floorShade,hose,performer,lamp,
  navy,ink,petrol,sea,foam,red,wine,salmon,cream,lemon,nickel,ivory,bronze,light,sides,sin,cos,PI,tau} from './works.js?v=54';

import {rinseWorks} from './rinse-works.js?v=54';

function rotors(parent,x,y,z,count,c,span){
  const g=group(parent,x,y,z),m=new Figure(g);
  m.rod(ink,[0,0,0],[0,0,.12],.28*span,.18*span,12);
  for(let i=0;i<count;i++){
    const a=tau*i/count,p=(r,v)=>[r*span*sin(a+v),r*span*cos(a+v),.06];
    m.tri(c,p(.15,0),p(.92,.27),p(.87,.68));
    m.tri(c,p(.15,0),p(.87,.68),p(.23,.61));
  }
  m.finish();return g;
}
// A return manifold runs up the far bulkhead, through the separator
// and over the ceiling. Only the dials and fan rotors move.
function* filtration(parent,fans){
  const g=group(parent,34.94,0,0,-PI/2),m=new Figure(g),on=new Figure(g);
  m.block(navy,0,3.97,.46,28.62,7.91,1.17,.13);
  for(const s of sides){
    for(let j=0;j<3;j++){
      const x=s*(11.6+j*.77);
      const c=[sea,red,ivory][j];
      hose(m,[c],.313,[[x,0,1.6],[x,6.61,1.6],[x,7.4,2.1],[x,7.4,4.9]],18);
      for(const y of [1.27,3.33,6.02])drum(m,nickel,x,y,1.6,.363,.12,.363,10);
    }
    const x=s*8.44;
    for(const [r,z,c] of [[2.69,1.22,petrol],[2.36,1.3,nickel],[2.21,1.39,ink]]){
      m.rod(c,[x,4,.78],[x,4,z],r,r,40);
    }
    yield;
    fans.push(rotors(g,x,4,1.4,8,foam,2.2));
    for(let i=-6;i<=6;i++){
      const v=i*.326,h=Math.sqrt(2.21**2-v*v);
      m.rod(nickel,[x+v,4-h,1.69],[x+v,4+h,1.69],.027,.027,5);
    }
    for(const y of [1.03,6.97])on.box(light,x,y,1.06,4.23,.093,.09);
  }
  m.block(cream,0,4,.99,10.81,5.94,1.23,.15);
  m.block(petrol,0,4.55,1.59,9.94,3.66,.26);
  const diagram=panel(g,0,4.55,1.73,9.41,3.24,0,(c,w,h)=>{
    c.fillStyle='#102838';c.fillRect(0,0,w,h);c.strokeStyle='#224052';
    for(let x=0;x<w;x+=16)c.strokeRect(x,0,16,h);
    for(let y=0;y<h;y+=16)c.strokeRect(0,y,w,16);
    c.fillStyle='#fce8c4';c.font='20px monospace';c.fillText('RECIRCULATION     /     07    —    LOW TIDE',28,36);
    for(let i=0;i<3;i++){
      const col=['#93dfcf','#f9be70','#e67561'][i];c.strokeStyle=col;c.lineWidth=4;
      c.beginPath();c.roundRect(59+14*i,64+12*i,w-118-28*i,h-93-24*i,31);c.stroke();
      for(let j=0;j<5;j++){
        const x=157+j*111,y=85+54*i;
        c.fillStyle='#1b4251';c.beginPath();c.arc(x,y,16,0,tau);c.fill();c.stroke();
        c.beginPath();c.moveTo(x-7,y);c.lineTo(x+7,y);c.stroke();
      }
    }
  });
  diagram.scale.x=-1;
  for(let i=-8;i<=8;i++){
    m.block(navy,i*.55,2.09,1.65,.43,.49,.18);
    on.box(i%3?sea:salmon,i*.55,2.16,1.75,.29,.18,.041);
    m.rod(cream,[i*.55,1.98,1.79],[i*.55,2,1.9],.066);
  }
  finish(m,on);yield;
  for(const s of sides){
    // The four gates share a glazed inspection aisle with a pipe return.
    const wall=group(parent,0,0,s*15.43,s>0?PI:0),p=new Figure(wall),glow=new Figure(wall);
    for(const y of [1.99,6.81]){
      p.box(petrol,-s*17.5,y,0,34.6,.23,.39);
      glow.box(0xffe4be,-s*17.5,y+.125,.22,34.61,.071,.091);
    }
    for(let i=0;i<5;i++){
      const x=-(3.62+i*6.89)*s;
      p.block(cream,x,4.3,0,4.96,3.83,.38,.45);
      p.block(sea,x,4.3,.12,4.49,3.39,.38,.46);
      p.block(navy,x,4.3,.27,4.17,3.03,.24,.46);
      for(let k=0;k<21;k++){
        const u=x+1.6*sin(2.39*k+i),y=4.28+.99*cos(1.71*k+i);
        glow.tri(k%2?foam:sea,[u-.11,y,.405],[u,y+.052,.405],[u+.16,y,.405]);
      }
      p.box(nickel,x,4.35,.423,.064,3.11,.069);
      p.box(nickel,x,5.01,.423,4.17,.082,.069);
    }
    finish(p,glow);
  }
}
export function* wash(parent){
  const fans=[];
  yield* filtration(parent,fans);yield;
  const animate=yield* rinseWorks(parent);
  return (t,x,z,h,data)=>{
    fans[0].rotation.z=t*1.49;fans[1].rotation.z=-t*1.49;
    animate(t,data);
  };
}

export function* briefing(parent){
  const f=new Figure(parent),l=new Figure(parent),x=19,z=-2;
  const table=prop(parent,'Chart table'),board=group(table,x,0,z),m=new Figure(board),sound=yield* survey(parent,f,l);yield;
  checks(f,0x805e5a,29,29,19.5,0,.017,1.65);
  ribbon(f,[bronze],x,.033,z,9.3,.14,68);
  coin(f,0x1f5656,x,.025,z,8.93,68);
  for(const r of [7.95,8.57])ribbon(f,[cream],x,.045,z,r,.04,68);
  // A relief map of the entire park turns slowly under the brass pointer.
  const foundation=new Figure(table);
  for(const [y,r,h,c] of [[.05,3.3,.26,bronze],[.3,2.86,.88,navy],[1.18,5.98,.23,bronze],[1.41,5.91,.14,cream],[1.55,4.57,.08,petrol]]){
    drum(foundation,c,x,y,z,r,h,r,56);
  }
  foundation.finish();
  // Nautical chart rose, rotating islands and a working coastal beacon.
  drum(m,0x34667a,0,1.635,0,4.47,.084,4.47,80);
  for(const r of [2.04,3.316,4.258])ribbon(m,[foam],0,1.724,0,r,.019,96);
  for(let i=0;i<120;i++){
    const a=tau*i/120,p=r=>[sin(a)*r,1.735,cos(a)*r];
    m.rod(i%5?cream:lemon,p(i%5?4.248:4.09),p(4.416),i%5?.008:.013);
  }
  for(const [u,v,r,h] of islands){
    for(let j=0;j<3;j++)drum(m,[0xdbb17b,0x8a9d65,0x537a5c][j],u,1.716+h*j/3,v,r*(1-.136*j),h/3,r*(.944-.136*j),18);
  }
  drum(m,cream,0,2.17,0,.57,.56);
  parasol(m,0,2.74,0,.863,.683,red,12);
  for(let i=0;i<13;i++){
    const a=i*.472,r=1.19+.166*sin(i);
    const u=r*sin(a),v=r*cos(a),height=.184+.244*(i%5)/4;
    m.box(i%3?cream:salmon,u,2.166+height/2,v,.186,height,.214);
    m.box(petrol,u,2.177+height,v,.214,.024,.24);
    for(const s of sides)m.box(navy,u+.039*s,2.104+height,v+.11,.043,.061,.014);
  }
  const tower=group(board,-1.848,2.28,-1.691),beacon=group(tower,0,1.102,0);
  const lens=new Figure(beacon);
  for(let j=0;j<5;j++)drum(m,j%2?cream:red,-1.848,2.278+j*.187,-1.691,.243-j*.019,.187,.223-j*.019);
  drum(m,bronze,-1.848,3.203,-1.691,.286,.052);
  drum(m,red,-1.848,3.493,-1.691,.238,.148,.018);
  oval(lens,light,0,0,0,.14);lens.rod(cream,[0,0,0],[.35,0,0],.056,.093);lens.finish();
  const flotilla=[];
  for(let i=0;i<3;i++){
    const ship=group(board),b=new Figure(ship);
    b.form(wine,0,0,0,[[0,.138,.426],[.072,.172,.554]],.391);
    b.box(cream,0,.099,0,.123,.091,.217);drum(b,navy,0,.138,-.062,.026,.093);
    b.finish();flotilla.push(ship);
  }
  for(let j=0;j<82;j++){
    const point=i=>[2.894*sin(i*tau/82),2.12+.263*cos(i*3*tau/82),2.894*cos(i*tau/82)];
    const p=point(j);
    m.rod(red,p,point(j+1),.035);
    if(j%3===0)m.rod(cream,p,[p[0],1.735,p[2]],.022);
  }
  m.finish();yield;
  const speakers=[],speakersFrame=new Figure(table);
  for(const [i,{kind,size,x:u,z:v,a}] of delegates.entries()){
    const at=(r,y)=>[x+r*sin(a),y,z+r*cos(a)];
    const {body,head}=performer(parent,kind,size,i%6);
    body.position.set(u,.067,v);body.rotation.y=PI+a;
    floorShade(body,-.002/size,[[0,0,.86/size,.771/size,.436,-body.rotation.y]]);
    const desk=group(table,x,0,z,a),pad=new Figure(desk);
    pad.block(0x783e31,0,1.576,5.31,1.42,.042,.781,.095);
    for(let j=0;j<3;j++)pad.box(j?ivory:foam,.148+.028*j,1.603+j*.009,5.34,.47,.009,.586);
    for(let j=0;j<5;j++)pad.box(nickel,.205,1.633,5.507-.062*j,.294,.005,.012);
    pad.rod(red,[.55,1.629,5.067],[.506,1.629,5.557],.014);
    drum(pad,navy,-.451,1.598,5.125,.121,.046);
    pad.finish();
    const f=speakersFrame;
    f.rod(bronze,at(4.719,1.565),at(4.719,1.677),.14);
    hose(f,[navy],.027,[at(4.719,1.664),at(4.789,1.966),at(5.08,2.077)],9);
    f.rod(ink,at(5,2.032),at(5.211,2.113),.069,.097);
    for(let k=0;k<4;k++)f.rod(nickel,at(5.098+k*.03,2.072+k*.011),at(5.111+k*.03,2.077+k*.011),.097);
    const live=group(table,...at(5.22,2.124)),on=new Figure(live);
    oval(on,light,0,0,0,.068);finish(new Figure(live),on);
    speakers.push({head,live});
    if(i%2===1)yield;
  }
  speakersFrame.finish();
  flush(f,l);yield;
  for(let i=0;i<3;i++){
    const r=3.6+i*1.66,y=6.6+i*.61;
    for(let j=0;j<42;j++){
      const point=k=>[x+r*sin(k*tau/42),y,z+r*cos(k*tau/42)];
      l.rod(i===1?foam:light,point(j),point(j+1),.097);
      if(j%7===0)f.rod(nickel,point(j),[point(j)[0],ceiling,point(j)[2]],.035);
    }
  }
  flush(f,l);yield;
  const desk=yield* soundDesk(parent);yield;
  floorShade(table,.056,[[x,z,8.2,8.2]]);
  floorShade(parent,.056,[[18,12,12.7,2.1]]);
  return (t,x,z)=>{
    sound(t);desk(t,x,z);board.rotation.y=t*.089;beacon.rotation.y=t*3.6;
    for(const [i,ship] of flotilla.entries()){
      const a=i*tau/3+t*.27;
      ship.position.set(3.761*sin(a),1.754+.016*sin(2*t+i),3.761*cos(a));ship.rotation.y=a+PI/2;
    }
    speakers.forEach(({head,live},i)=>{
      live.visible=Math.floor(t/2.48)%speakers.length===i;
      if(head)head.rotation.set(.079+(live.visible?.21*cos(7.3*t):.068*cos(1.7*t+i)),.267*sin(t+i*3),0);
    });
  };
}

// Glazed, fluted panels with inlaid citrus slices along the counter wall.
function orangery(f,l){
  const brass=0xc89957;
  for(let j=0;j<5;j++){
    const x=3.675+j*6.89;
    f.box(0x854838,x,4.993,-15.947,5.856,6.466,.16);
    f.box(0xf0cea9,x,4.993,-15.851,5.706,6.316,.064);
    f.box(j%2?0x49796e:0x41605e,x,4.993,-15.79,5.553,6.164,.088);
    for(let i=-6;i<=6;i++){
      const u=x+.393*i;
      f.rod(0x76a094,[u,2.217,-15.738],[u,7.774,-15.738],.022);
    }
    for(const s of sides){
      const h=4.993+2.734*s;
      f.rod(brass,[x-2.477,h,-15.694],[x+2.477,h,-15.694],.031);
    }
    if(j%2===0){
      const y=4.584,r=1.768,c=[salmon,light,0xdf8343][j/2];
      for(const [tint,rad,d] of [[brass,r+.153,.1],[cream,r,.146],[c,r-.083,.175],[ivory,r-.199,.205]])
        f.rod(tint,[x,y,-15.739],[x,y,-15.739+d],rad,rad,48);
      for(let i=0;i<10;i++){
        const at=(a,b)=>[x+b*cos(a),y+b*sin(a),-15.522];
        const p=a=>at(i*tau/10+a,1.478);
        for(let k=0;k<7;k++){
          const centre=at(i*tau/10+.314,.218);
          f.tri(c,centre,p(.027+k*.082),p(.109+k*.082));
        }
      }
      for(const s of sides){
        const p=[x,6.418,-15.56],q=[x+s*1.43,7.361,-15.56];
        f.tri(0x84b085,p,q,[x+s*.416,7.214,-15.55]);
        f.tri(0x649974,p,q,[x+s*1.038,6.598,-15.56]);
      }
    }else{
      f.rod(brass,[x,3.424,-15.736],[x,3.424,-15.229],.118,.076);
      drum(f,brass,x,3.412,-15.229,.068,.675);
      for(const s of sides)drum(f,brass,x,s*.96+5.04,-15.229,.223,.104);
      drum(l,0xffe9bf,x,4.169,-15.229,.178,1.85);
      for(const s of sides)oval(l,0xffedce,x,5.09+s*.853,-15.229,.188,.238,.188);
    }
  }
}

export function* canteen(parent){
  const f=new Figure(parent),l=new Figure(parent);
  checks(f,0x629183,30,16,20,-8,.015,1.38);
  orangery(f,l);flush(f,l);yield;
  const serve=yield* automat(parent);yield;
  // Padded reading nook and a wall of slightly mismatched clothbound books.
  f.block(wine,20,.051,8.4,23,.065,13,.2);
  for(const s of sides)for(let j=0;j<3;j++)f.box(j%2?cream:salmon,20,.1,8.4+s*(5.24+j*.21),20,.02,.083);
  const cushions=[];
  for(const [i,{x,z,w,face,count:n}] of sofas.entries()){
    const chair=group(parent,x,0,z,face*PI/2);
    const b=new Figure(chair),c=i?0x649a91:0xe0a14b;
    const seam=i?0x386c65:0xa86338,wide=(w-.675)/n;
    for(const s of sides)for(const d of sides)drum(b,0x643930,(w/2-.32)*s,.085,.72*d,.073,.245,.096);
    b.block(seam,0,.399,0,w-.11,.223,1.95);
    b.block(seam,0,1.164,-.875,w,1.624,.437,.41);
    for(let j=0;j<n;j++){
      const u=(j+.5)*wide-(w-.675)/2;
      const pad=group(chair,u,.502,.163),cloth=new Figure(pad);
      pad.name='Spring cushion';
      cloth.block(c,0,.171,0,wide-.024,.342,1.627,.17);
      cloth.block(seam,0,.155,0,wide-.008,.024,1.64,.17);
      cloth.finish();
      cushions.push({pad,x:x+.16*face,z:z-u*face,wide});
      b.block(c,u,1.411,-.643,wide-.015,1.207,.403,.58);
      for(let k=-1;k<=1;k++)for(const y of [1.284,1.648]){
        oval(b,seam,u+.32*k,y,-.438,.036,.035,.016);
      }
    }
    for(const s of sides){
      const a=(w/2-.167)*s;
      b.block(c,a,.909,.02,.334,1.015,1.906,.54);
      b.rod(c,[a,1.354,-.827],[a,1.354,.889],.185);
      b.rod(seam,[a,1.354,.891],[a,1.354,.905],.157);
    }
    b.finish();
  }
  readingRoom(parent,f,l);flush(f,l);yield;
  for(const u of [11,31]){
    const leaves=new Figure(prop(parent,'Potted palm'));
    specimen(leaves,u,13,.774,u*.034,.078);leaves.finish();
  }
  for(let k=0;k<3;k++){
    const v=3.12+k*4.54;
    f.box(petrol,34.91,4.48,v,.23,5.69,4.2);
    f.box(cream,34.76,4.48,v,.14,5.46,3.88);
    f.box(0x6b928b,34.65,4.48,v,.13,5.26,3.67);
    for(const s of sides)f.box(foam,34.54,4.48,v+1.58*s,.14,4.96,.08);
    f.rod(bronze,[34.46,3.2,v],[34.11,4.1,v],.052);
    oval(l,0xffe5b9,34.11,4.35,v,.51,.63,.51,14,8);
  }
  for(const u of [11,17,23,29]){
    drum(f,ink,u,5.85,6,.03,ceiling-5.85);
    lamp(f,l,u,5.85,6,1.73);
  }
  const play=orchestrion(parent);yield;
  floorShade(parent,.112,[[19,-8,8,7.4],[13,9,2.44,5],[22,7,2.56,2.6],[29,8,2.4,5.2]]);
  finish(f,l);
  return (t,x,z,y,data)=>{
    play(t,x,z);serve(data?.order,data?.floorKeys?.menu);
    for(const c of cushions){
      const weight=Math.max(0,1-Math.abs(x-c.x)*.75)*Math.max(0,1-Math.abs(z-c.z)/c.wide);
      c.pad.scale.y=1-weight*(data?.compression||0)*.47;
    }
  };
}

export function* arcade(parent){
  const f=new Figure(parent),l=new Figure(parent);
  checks(f,navy,30,30,19.8,0,.015,1.41);
  const park=yield* pocketPark(parent);yield;
  let last=0;
  // Across the bend, two mechanical counters advance with the race.
  const scoreboard=group(parent,34.66,0,-.2,-PI/2),casework=new Figure(scoreboard);
  casework.block(wine,0,4.85,0,21.14,5.46,.57,.35);
  casework.block(cream,0,4.85,.28,20.66,5,.25,.31);
  casework.block(0x12213b,0,4.85,.42,20.28,4.64,.2,.29);
  const digits=[];
  for(const s of sides){
    sign(scoreboard,s<0?'CIRCUITS':'CONTACTS',s*4.8,6.34,.56,7.84,.94,0,'#162337');
    for(let j=0;j<4;j++){
      const dial=group(scoreboard,s*4.8+1.98*(j-1.5),4.32,.67);
      const id=panel(dial,0,0,0,1.52,23.7,0,(c,w,h)=>{
        c.fillStyle='#132335';c.fillRect(0,0,w,h);
        c.fillStyle=s<0?'#ffcf6a':'#85e4cc';c.textAlign='center';c.textBaseline='middle';
        c.font='bold '+Math.floor(h*.079)+'px monospace';
        for(let i=0;i<10;i++)c.fillText(String(i),w/2,h*(i+.52)/10);
      },96);
      id.scale.y=.1;id.material.map.repeat.y=.1;
      digits.push(id.material.map);
      casework.box(nickel,s*4.8+1.98*(j-1.5),4.32,.71,1.6,.025,.031);
    }
  }
  casework.finish();yield;
  // Wind-up roulette orbit with a rotating pointer and a seated bird.
  const stand=group(parent,30.47,0,8.056);
  stand.scale.setScalar(.727);
  const disc=new Figure(stand);
  drum(disc,wine,0,.07,0,3.88,1.21,3.72,42);
  drum(disc,bronze,0,1.27,0,3.87,.18,3.89,42);
  disc.finish();
  const dial=group(stand,0,1.49,0),m=new Figure(dial);
  ribbon(m,[cream,navy,red,navy],0,0,0,1.44,2.42,40);
  drum(m,petrol,0,0,0,1.49,.42,1.17);
  for(let j=0;j<10;j++)oval(m,lemon,2.75*cos(j*PI/5),.034,2.75*sin(j*PI/5),.177);
  m.finish();
  performer(dial,'goose',1.54,2).body.position.y=.42;
  const striker=performer(parent,'kangaroo',1.35,1);
  striker.body.position.set(8,.036,10);striker.body.rotation.y=2.36;
  const machines=pennyRow(parent);
  floorShade(stand,.042/.727,[[0,0,3.46/.727,3.5/.727]]);
  floorShade(striker.body,.006/1.35,[[0,0,1.6/1.35,1.64/1.35]]);
  floorShade(parent,.042,[[17.5,-2.17,14.5,9.37],[17,-14.3,5.41,1.54]]);
  finish(f,l);
  return (t,x,z,h,data)=>{
    dial.rotation.y=t*.83;
    const dt=Math.min(.15,t-last);last=t;
    machines(dt,x,z);
    const {laps,contacts}=park(dt,t,data?.floorKeys?.midway);
    digits.forEach((map,i)=>{
      const n=i<4?laps:contacts;
      map.offset.y=(9-Math.floor(n/10**(3-i%4))%10)/10;
    });
  };
}
