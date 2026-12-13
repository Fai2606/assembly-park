import * as T from '../vendor/three.module.min.js';
import { Figure } from './menagerie.js?v=31.4';
import { garland } from './nightlights.js?v=32.9';

const red=0xd92f40,white=0xfffdf3,gold=0xffce5b,navy=0x254775,jade=0x158882;
const {sin,cos,PI}=Math,tau=PI*2;
const polar=(r,a,y)=>[r*sin(a),y,r*cos(a)];

// A galloping wooden horse with bent knees, bridle and a diamond saddlecloth.
function pony(g,coat,trim,mane){
  const m=new Figure(g);
  m.outline(coat,[[-1.21,-.29,.27,.46],[-.94,-.4,.48,.78],[-.3,-.43,.42,.86],
    [.47,-.35,.46,.81],[.94,-.06,.58,.57]],.45);
  m.form(coat,0,0,0,[[.01,.77,.84,.54],[.49,.54,.72,.71],[1.03,.395,.51,.86],[1.23,.34,.39,.98]],.48);
  m.outline(coat,[[.77,1,1.26,.26],[.98,.83,1.37,.46],[1.19,.78,1.26,.43],[1.61,.67,.97,.35]],.42);
  m.outline(mane,[[.01,.56,.66,.18],[.48,.67,1.25,.17],[.96,1.23,1.4,.145]]);
  m.outline(mane,[[-1.99,-.57,-.51,.11],[-1.83,-.51,-.23,.19],[-1.52,-.32,.29,.32],[-1.08,.09,.34,.24]]);
  m.block(trim,0,.285,-.264,.925,.35,1.013,.39);
  m.block(0x73422d,0,.501,-.241,.721,.17,.752,.38);
  for(const s of [-1,1]){
    m.eye(s,.215,1.123,1.144,.04);
    m.rod(coat,[s*.114,1.23,.952],[s*.18,1.594,.88],.115,.014);
    m.rod(trim,[s*.16,.83,1.51],[s*.22,1.307,.974],.037);
    m.rod(gold,[s*.15,.795,1.45],[s*.281,.795,1.45],.065);
    m.rod(mane,[s*.255,.79,1.45],[s*.34,.28,.74],.018);
    m.rod(mane,[s*.34,.28,.74],[s*.27,.59,.14],.018);
    m.tri(trim,[s*.46,.26,-.755],[s*.46,.26,.23],[s*.46,-.32,-.24]);
    m.tri(gold,[s*.465,.21,-.581],[s*.465,.21,.096],[s*.465,-.188,-.24]);
    for(const h of [-1,1]){
      const knee=[s*.276,-.6+.23*h*s,h*1.01+.26*s];
      const foot=[s*.294,-1.07+.12*h*s,h*1.158+.45*s];
      m.rod(coat,[s*.209,-.068,h*.669],knee,.219,.107);
      m.rod(coat,knee,foot,.111,.087);
      m.block(mane,foot[0],foot[1],foot[2],.226,.18,.263);
    }
  }
  m.finish();
}

export function carousel(parent,x,y,z,scale,dynamic,animations){
  const g=new T.Group();
  g.name='Pavilion';g.position.set(x,y,z);g.scale.setScalar(scale);parent.add(g);
  const m=new Figure(g);
  const trim=(r,h0,h1,col)=>m.rod(col,[0,h0,0],[0,h1,0],r,r,60);
  function stripe(profile,n,colors) {
    for(let i=0;i<n*3;i++){
      const a=i*tau/(3*n),b=(i+1)*tau/(3*n),c=colors[Math.floor(i/3)%colors.length];
      for(let j=1;j<profile.length;j++){
        const [r,h]=profile[j-1],[u,k]=profile[j];
        m.tri(c,polar(r,a,h),polar(r,b,h),polar(u,a,k));
        m.tri(c,polar(r,b,h),polar(u,b,k),polar(u,a,k));
      }
    }
  }
  // Round stepped apron, carved centre drum and mirrored panels.
  trim(7.18,0,.23,navy);trim(7,.23,.34,gold);
  trim(6.81,.34,1.18,red);trim(6.91,1.18,1.31,gold);trim(6.79,1.31,1.47,white);
  trim(2.44,1.47,1.88,navy);trim(2.27,1.88,2.06,gold);
  stripe([[2.13,2.06],[2.13,7.86]],24,[jade,0x75bdbe]);
  trim(2.39,7.86,8.12,gold);trim(2.69,8.12,8.55,red);
  for(let i=0;i<12;i++){
    const a=tau*i/12;
    m.rod(gold,polar(2.16,a,2.06),polar(2.16,a,7.86),.066);
    m.rod(white,polar(2.17,a,4.94),polar(2.17,a,5.83),.33,.016,6);
    m.rod(white,polar(2.17,a,4.94),polar(2.17,a,4.05),.33,.016,6);
  }
  // Swollen eaves taper to a tall, solid scarlet cap and a forked pennant.
  trim(6.96,8.55,8.72,navy);trim(7.18,8.72,8.96,gold);
  stripe([[7.12,8.96],[7.04,9.6],[6.76,10.18],[6.17,10.77],[5.14,11.46],
    [3.72,12.43],[2.39,13.78],[1.53,15.05],[1.16,15.89]],20,[red,white]);
  trim(1.33,15.89,16.12,gold);
  stripe([[1.36,16.12],[.81,17.24],[.4,18.49],[.136,19.72]],20,[red]);
  m.rod(gold,[0,19.68,0],[0,22.26,0],.062);
  m.rod(gold,[0,22.14,0],[0,22.39,0],.14);
  const fly=[[0,22.05,0],[1.39,22,.39],[3.73,22.28,.2],[2.73,21.5,.29],
    [3.26,21.22,.14],[1.39,20.73,.39],[0,20.65,0]];
  for(const [a,b,c] of [[0,1,5],[0,5,6],[1,2,3],[1,3,5],[3,4,5]])m.tri(navy,fly[a],fly[b],fly[c]);
  const bulbs=[];
  for(let j=0;j<40;j++){
    const a=tau*j/40,b=a+tau/40,k=(a+b)/2;
    m.tri(white,polar(6.84,a,1.17),polar(6.84,b,1.17),polar(6.86,k,.355));
    m.tri(j%2?red:navy,polar(7.09,a,8.73),polar(7.09,b,8.73),polar(7.09,k,8.03));
    m.rod(gold,polar(7.09,k,8.04),polar(7.09,k,7.87),.095,.076);
    m.rod(white,polar(7.1,a,8.84),polar(7.29,a,8.84),.098,.095);
    bulbs.push(polar(7.32,a,8.84));
  }
  garland(g,bulbs,0xffdf91,.59,2.8);
  garland(g,Array.from({length:20},(_,i)=>polar(1.37,i*tau/20,16)),0xffde8a,.44);
  m.finish();
  const ride=new T.Group(),seats=[],poles=new Figure(ride);
  ride.name='Carousel';g.add(ride);dynamic.add(ride);
  const colors=[[white,red,0xc67532],[0x814127,jade,0x462d27],[0x263e55,red,0xffd96b],[0xe99857,navy,0x7c3c25]];
  for(let i=0;i<8;i++){
    const a=tau*i/8;
    const seat=new T.Group();
    seat.position.set(...polar(4.94,a,4));seat.rotation.y=a-PI/2;ride.add(seat);
    pony(seat,...colors[i%4]);seats.push(seat);
    poles.rod(gold,polar(4.94,a,1.46),polar(4.94,a,8.6),.078);
    for(const h of [1.7,8.31])poles.rod(0xb46a30,polar(4.94,a,h-.25),polar(4.94,a,h+.25),.165,.126);
  }
  poles.finish();
  // The circular platform is the obstacle. Moving horses never leave it.
  ride.traverse(o=>o.userData.airborne=true);
  animations.push(t=>{
    ride.rotation.y=-.37*t;
    seats.forEach((seat,i)=>{
      seat.position.y=4.27+.82*sin(2.4*t+3*i);
      seat.rotation.x=.087*cos(2.4*t+3*i);
    });
  });
}
