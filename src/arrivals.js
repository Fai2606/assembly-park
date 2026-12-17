import {Figure,group,finish,drum,oval,sign,panel,ribbon,
  navy,ink,foam,petrol,red,cream,lemon,nickel,ivory,light,sides,sin,cos,PI} from './works.js?v=54';
import {roof} from './decks.js?v=45';
import {bayZ} from './passage.js?v=45';
import {bulkhead,vestibule} from './assembly-gate.js';

const ecru=0xe7d5bc,bottle=0x1e4a49,brass=0xc69554;
export function* receiving(room){
  const f=new Figure(room),l=new Figure(room),gate=bulkhead(room);
  yield {reflection:gate.target};
  for(const s of sides){vestibule(room,s);yield;}
  for(const s of sides){
    f.box(petrol,s*10.94,5.53,35.37,7.8,11.06,.32);
    f.box(bottle,s*7.11,5.2,32.72,.32,10.4,5.56);
    for(let j=0;j<3;j++)f.box(j===1?brass:ecru,s*6.914,1+j*.23,32.72,.112,.11,5.56);
    for(let j=0;j<4;j++){
      const z=30.72+j*1.37;
      f.box(nickel,s*6.86,5.03,z,.16,9.89,.23);
      l.box(0xffebc4,s*6.76,5.74,z,.063,4.23,.084);
      if(s===1)l.box(cream,0,10.46,z,10,.12,.52);
    }
  }
  f.box(bottle,0,(roof+9)/2,30,13.82,roof-9,.67);
  f.box(navy,0,10.71,32.68,14.24,.43,5.64);
  f.box(navy,0,10.89,36,14.16,.35,1.09);
  // A sunken, enamelled turntable. The outer toothed race stays fixed.
  const road=group(room,0,0,bayZ),table=group(road),m=new Figure(table);
  table.name='Motor pool turntable';
  drum(f,ink,0,.006,bayZ,4.36,.021,4.36,96);
  ribbon(f,[brass],0,.031,bayZ,4.21,.116,96);
  ribbon(f,[navy,nickel,navy],0,.035,bayZ,3.94,.235,144);
  drum(m,bottle,0,.028,0,3.87,.032,3.87,96);
  ribbon(m,[red,cream],0,.063,0,3.34,.49,48);
  ribbon(m,[brass],0,.063,0,3.19,.066,96);
  ribbon(m,[ivory],0,.063,0,3.06,.026,96);
  for(let i=0;i<32;i++){
    const a=PI*i/16;
    oval(l,i%4?light:foam,4.047*sin(a),.073,bayZ+4.047*cos(a),.055,.042,.055,8,4);
  }
  for(const s of sides){
    m.box(cream,1.27*s,.067,0,.075,.012,4.18);
    m.box(navy,1.08*s,.067,0,.112,.011,3.92);
    for(const d of sides)m.box(cream,1.12*s,.067,d*2.13,.38,.012,.08);
    m.rod(lemon,[s*.65,.073,-2.34],[0,.073,-2.83],.056);
  }
  m.finish();
  const face=panel(table,0,.079,0,1.49,1.49,0,(c,w,h)=>{
    c.fillStyle='#fff0c7';c.textAlign='center';c.font='bold 285px Arial';c.fillText('P',w/2,296);
    c.fillRect(87,338,w-174,8);c.font='bold 86px monospace';c.fillText('01',w/2,441);
  },512);
  face.material.alphaTest=.45;face.rotation.x=-PI/2;
  for(let j=0;j<3;j++)for(const s of sides){
    const z=25.38+1.31*j;
    f.rod(cream,[s*.99,.033,z+.56],[0,.033,z],.077);
  }
  // A suspended enamel sign above the central stopping line.
  const marker=group(room,0,5.5,15.54),trim=new Figure(marker);
  trim.block(bottle,0,0,0,9.56,1.66,.244,.21);
  for(const s of sides){
    trim.rod(brass,[s*3.81,.76,0],[s*3.81,8.94,0],.033);
    trim.rod(bottle,[s*3.81,8.94,0],[s*3.81,8.94,13.98],.117);
    trim.rod(brass,[s*3.81,8.94,8],[s*3.81,12.67,13.94],.063);
    for(const d of sides)oval(trim,brass,s*4.34,0,d*.146,.117);
    sign(marker,s>0?'P    /    MOTOR   POOL':'EXIT    /    ASCENT',0,0,s*.13,7.81,1.39,s>0?0:PI,'#164749');
  }
  trim.finish();
  finish(f,l);
  return (angle,...args)=>{table.rotation.y=-angle;gate.move(...args);};
}