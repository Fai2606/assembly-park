import {Figure,group,finish,drum,oval,sign,panel,arch,checks,rail,ribbon,
  navy,ink,petrol,sea,foam,red,wine,salmon,cream,lemon,nickel,ivory,bronze,light,sides,sin,cos,PI} from './works.js?v=54';
import {silver} from './silver.js?v=45';
import {roof} from './decks.js?v=45';
import {bayZ,aperture} from './passage.js?v=45';

const ecru=0xe7d5bc,rose=0xbb766c,bottle=0x1e4a49,brass=0xc69554,mahogany=0x743433;
function bulkhead(room){
  const g=group(room,0,0,36),leaves=[],metal=silver(g);
  g.name='Receiving lock';
  for(const side of sides){
    const leaf=group(g),m=new Figure(leaf),l=new Figure(leaf);
    m.box(nickel,3.54*side,5.34,0,7.08,10.68,.36);
    for(const dir of sides){
      metal.skin(leaf,side,dir);
      const p=(x,y,z=.231)=>[side*x,y,z*dir];
      for(const x of [.1,.18,1.22,1.3,5.64,5.71,6.62,6.81])
        m.box(x===.1?bottle:brass,...p(x,5.25),x===.1?.12:.032,10.5,.03);
      for(const y of [.27,.36,8.02,8.11])m.box(brass,...p(3.47,y),6.53,.036,.031);
      // Flush marquetry on brushed steel, mirrored at the centre seam.
      for(let j=0;j<4;j++){
        const x=1.52+j*.97,y=7.88-j*.81;
        const a=p(.41+j*.222,.64),b=p(x,y),d=p(x+.84,y-.696);
        m.tri(j%2?0xc19b7a:0x718383,a,b,d);
        m.rod(brass,b,a,.029);
        m.rod(cream,d,a,.012);
      }
      m.box(ink,...p(.422,4.5,.254),.117,4.6,.04);
      for(const h of [2.31,6.68])m.rod(brass,p(.422,h,.266),p(.422,h,.388),.069);
      m.rod(brass,p(.422,2.28,.388),p(.422,6.72,.388),.054);
      l.box(0xffedc2,...p(.417,4.5,.442),.028,4.36,.009);
    }
    finish(m,l);leaves.push({side,leaf});
  }
  function move(distance,renderer,camera,frustum,time,interior){
    const gap=aperture(distance);
    for(const {leaf,side} of leaves)leaf.position.x=side*7.22*gap;
    metal.reflect(renderer,camera,frustum,gap,time,interior);
    return gap;
  }
  return {move,target:metal.target};
}
function vestibule(room,dir){
  const face=group(room,0,0,dir>0?36.55:29.2,dir>0?0:PI),m=new Figure(face),lit=new Figure(face);
  // Layered proscenium with a real aperture dial rather than a painted arch.
  for(const s of sides){
    for(let j=0;j<4;j++){
      const x=s*(7.14+j*.557),h=12.61-j*.56,z=.21-j*.122;
      m.block(j===0?bottle:j===3?mahogany:rose,x,h*.5,z,.568,h,.766,.097);
      m.box(brass,x-.189*s,h*.5,z+.392,.042,h-.58,.044);
      m.box(brass,x+.189*s,h*.5,z+.392,.042,h-.58,.044);
      m.box(ecru,x,h-.157,z+.389,.55,.266,.12);
      m.box(bottle,x,.86,z+.39,.56,1.72,.112);
      m.box(brass,x,1.73,z+.423,.55,.066,.111);
    }
    const x=s*7.982;
    for(const k of [-1,0,1]){
      const a=x+s*.18*k,h=k?4.36:5.37;
      m.box(mahogany,a,5.61,.476,.167,h+.38,.18);
      lit.rod(0xffecd3,[a,5.61-h/2,.61],[a,5.61+h/2,.61],.07);
      for(const d of sides)drum(m,brass,a,5.61+d*h/2-.059,.61,.091,.125);
    }
    for(let i=0;i<3;i++){
      const y=8.45+i*.44;drum(m,ecru,x,y,.56,.14+i*.172,.424,.31+i*.174);
      drum(m,brass,x,y+.412,.56,.316+i*.174,.028);
    }
    for(const y of [9.45,9.66,9.86,10.06])m.box(brass,s*4.34,y,.752,4.54,.042,.075);
    drum(m,bottle,s*7.48,0,1,.38,1.8,.311);
    for(const y of [.15,1.63])drum(m,brass,s*7.48,y,1,.391,.081);
    oval(m,brass,s*7.48,1.8,1,.312,.18,.312);
  }
  m.box(bottle,0,10.34,.14,13.8,4.48,.99);
  for(const [r,c,z,w] of [[3.31,mahogany,.38,.41],[3.21,ecru,.52,.14],[3.12,brass,.62,.11]]){
    arch(m,[c],0,10.05,z,r,w,.47,56);
  }
  // Only the sector above the lintel is solid. The shutter opens clear
  // to the full lintel height, even in the middle of the doorway.
  for(let j=0;j<56;j++){
    const at=i=>[3.14*cos(i*PI/56),10.05+3.14*sin(i*PI/56),.74];
    m.tri(bottle,[0,10.05,.74],at(j),at(j+1));
  }
  for(const s of sides){
    // A pair of stepped fins carry the fanlights into the wall.
    for(let j=0;j<5;j++){
      const x=s*(9.51+j*.678),h=10.97-j*.692;
      m.block(j%2?0x235854:mahogany,x,h/2,-.051,.674,h,.273,.15);
      m.box(brass,x,h/2,.115,.46,h-.46,.092);
      m.box(bottle,x,h/2,.17,.383,h-.561,.03);
      m.box(rose,x,1.242,.147,.683,2.46,.142);
      for(const k of [2.55,h-.67])m.box(brass,x,k,.189,.693,.091,.143);
      lit.box(0xffdfab,x,h*.57,.186,.044,h*.42,.018);
    }
    for(let i=0;i<3;i++){
      const z=.026+i*.083,h=12.81+i*.419;
      m.rod(i===1?cream:brass,[s*3.47,h,z],[s*(7.38-i*.41),h,z],i===1?.106:.051);
      m.rod(i===1?cream:brass,[s*(7.38-i*.41),h,z],[s*(8.7-i*.32),h-1.32,z],i===1?.106:.051);
    }
  }
  for(let i=-15;i<=15;i++){
    const a=i*PI/33,p=r=>[r*sin(a),10.05+r*cos(a),.781];
    m.rod(i%5?brass:cream,p(i%5?2.85:2.6),p(3.027),i%5?.017:.052);
  }
  const pointer=group(face,0,10.05,.84),needle=new Figure(pointer);
  needle.rod(red,[0,0,0],[0,2.69,0],.126,.021);needle.finish();
  m.block(brass,0,8.97,1.02,13.71,1.88,.28,.16);
  m.block(wine,0,8.97,1.16,13.61,1.757,.18,.19);
  sign(face,dir>0?'M O T O R    P O O L':'A S C E N T',0,8.97,1.261,11.88,1.523,0,'#702735','#ffedc9');
  for(const s of sides)for(let k=-1;k<=1;k++)oval(lit,light,6.33*s,8.97+.327*k,1.256,.073);
  finish(m,lit);
  return gap=>pointer.rotation.z=1.26-2.52*gap;
}
export function* receiving(room){
  const f=new Figure(room),l=new Figure(room),gate=bulkhead(room),meters=[];
  yield {reflection:gate.target};
  for(const s of sides){meters.push(vestibule(room,s));yield;}
  for(const s of sides){
    for(const d of sides){
      f.box(bottle,s*10.94,5.53,36+d*.63,7.8,11.06,.32);
      for(let j=0;j<6;j++)f.box(j%2?brass:rose,(9.51+j*.74)*s,5.5,36+d*.83,.122,10.34,.143);
    }
    f.box(bottle,s*7.11,5.2,32.84,.32,10.4,5.77);
    for(let j=0;j<3;j++)f.box(j===1?brass:ecru,s*6.914,1+j*.23,32.83,.112,.11,5.81);
    for(let j=0;j<4;j++){
      const z=30.72+j*1.37;
      f.box(nickel,s*6.86,5.03,z,.16,9.89,.23);
      l.box(0xffebc4,s*6.76,5.74,z,.063,4.23,.084);
      if(s===1)l.box(cream,0,10.46,z,10,.12,.52);
    }
  }
  f.box(bottle,0,(roof+9)/2,30,13.82,roof-9,.67);
  f.box(navy,0,10.71,33,14.24,.43,6.12);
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
  return (angle,...args)=>{table.rotation.y=-angle;const gap=gate.move(...args);for(const meter of meters)meter(gap);};
}
