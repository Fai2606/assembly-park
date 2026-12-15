import {Figure,panel,floorShade,group,finish,drum,oval,hose,sign,arch,navy,red,coin,ribbon,bronze,petrol,wine,cream,lemon,light,sides,PI,sin,cos} from './scenics.js?v=54';

// The pendulum gallery is the only real floor in the little tower.
// Above the hydraulic platform the cat enters the great movement.
export const platform=[0,.244,.62];
export function belfryMap(house){
  const {x:X,y:Y,z:Z}=house.position,s=sin(house.rotation.y),c=cos(house.rotation.y);
  const sx=house.scale.x,sz=house.scale.z;
  const point=([x,y,z])=>[X+x*c*sx+z*s*sz,Y+y,Z-x*s*sx+z*c*sz];
  function sample(x,z,y){
    if(Math.abs(x-X)>13||Math.abs(z-Z)>13||y>Y+2.5)return;
    const a=((x-X)*c-(z-Z)*s)/sx,b=((x-X)*s+(z-Z)*c)/sz;
    if(Math.abs(a)>7.86||b>6.61||b<-5.8)return;
    if(b< -1.41||Math.abs(a)>7.1||b>5.54&&Math.abs(a)>1.83)return false;
    const r=Math.hypot(a*sx,(b-platform[2])*sz);
    if(r<2.19&&(Math.abs(a*sx)>1.07||b<platform[2]-.08))return false;
    if(Math.hypot(Math.abs(a)-2.56,b-2.42)<.54||Math.hypot(Math.abs(a)-3.95,b+.47)<1.26)return false;
    return {y:Y+(r<1.94?.244:.192),r};
  }
  return {point,sample,clock:house.userData.time,
    wall(x,y,z){
      const a=((x-X)*c-(z-Z)*s)/sx,b=((x-X)*s+(z-Z)*c)/sz,h=y-Y;
      return Math.abs(a)>7.35||b< -1.86||b>5.39&&(h>5||Math.abs(a)>2.13)||
        Math.hypot(Math.abs(a)-2.56,b-2.42)<.417||Math.hypot(a*sx,(b-platform[2])*sz)<2.14;
    },
    action(p){
      const k=sample(p.x,p.z,p.y);
      if(!k||k.r>7.49)return;
      const [x,,z]=point(platform),[u,,v]=point([0,.192,3.36]);
      const d=(p.x-X)*s+(p.z-Z)*c;
      if(d<0||d<3*sz&&Math.abs((p.x-X)*c-(p.z-Z)*s)>1.12)return;
      return {title:'Ride to the clockwork',path:d>3*sz?[[u,v],[x,z]]:[[x,z]]};
    }
  };
}
export function belfry(g){
  const f=new Figure(g),l=new Figure(g);
  const [x,y,z]=platform;
  // A recessed lift entrance frames the moving pendulum with a clear light well.
  const ox=0x8e413a;
  for(const s of sides){
    const a=2.56*s;
    for(const u of [a,s*6.99]){
      const z=u===a?2.42:.87;
      drum(f,petrol,u,.19,z,.229,6.58);
      for(const h of [.24,.52,1.02,4,4.31,6.53]){
        drum(f,bronze,u,h,z,.331,.128,.29);
        drum(f,cream,u,h+.108,z,.272,.037);
      }
      for(let k=-3;k<=3;k++)drum(f,gilt,u+.238*sin(k*.46),1.12,z+.238*cos(k*.46),.018,2.88);
      drum(f,ox,u,1.61,z+.257,.115,1.38);
      oval(l,light,u,3.06,z+.3,.186,.271,.186);
    }
    // Lacquered service panels continue round the two sides of the lobby.
    f.box(petrol,s*7.59,2.73,2, .16,5.25,7.7);
    for(let j=0;j<3;j++){
      const z0=-.41+2.22*j;
      for(const [k,c] of [gilt,ox,navy].entries())f.box(c,s*(7.5-.032*k),2.5,z0,.046,4.21-k*.19,2.04-k*.18);
      for(let k=0;k<7;k++)f.box(k%2?bronze:cream,7.39*s,1.24+k*.155,z0,.04,.049,1.01);
      f.rod(gilt,[7.4*s,3.57,z0],[7.29*s,3.57,z0],.588,.588,24);
      f.rod(cream,[7.28*s,3.57,z0],[7.21*s,3.57,z0],.507,.507,24);
      f.rod(ox,[7.18*s,3.57,z0],[7.18*s,3.81,z0+.29*s],.054,.014);
    }
    for(let j=0;j<6;j++)for(let k=0;k<7;k++){
      const x0=(j+.5)*.79+2.415,z0=-1.09+k*.99;
      f.box((j+k)%2?petrol:0xa2b9a8,x0*s,.202,z0,.787,.018,.988);
    }
    hose(f,[cream,ox],.147,[[s*5.69,.3,-1.51],[s*5.69,5,-1.51],[s*4.43,5.64,-1.51],[s*3.17,6.28,-1.51],[s*3.17,9,-1.51]],20);
    for(let j=0;j<3;j++){
      const u=s*(3.24+j*1.22);
      f.rod(bronze,[u,6.6,3.99],[u,4.88-j*.44,3.99],.025);
      drum(f,ox,u,4.66-j*.44,3.99,.36,.26,.11);
      oval(l,light,u,4.58-j*.44,3.99,.218);
    }
  }
  // Proscenium in front of the capsule, clear of its entire swept volume.
  const ink=0x132d39;
  arch(f,[petrol],0,4.05,2.42,2.56,.31,.41,38);
  arch(l,[light],0,4.05,2.644,2.46,.041,.04,38);
  for(let j=-8;j<=8;j++)oval(l,light,2.59*sin(j*PI/16),4.05+2.59*cos(j*PI/16),2.683,.056,.056,.056,7,4);
  // The detailed dial, carpet and brass gallery stream in with the visit.
  f.box(ox,0,.197,4.196,3.48,.009,4.26);
  drum(f,bronze,x,y-.07,z,1.746,.056,1.74,48);
  ribbon(f,[gilt,navy],x,y-.011,z,1.58,.158,60);
  const circle=(i,r,h)=>[r*sin(i*PI/32),h,z+r*cos(i*PI/32)];
  // Solid coffer with a real opening. The four rotating crowns and the
  // guide rails are visible to a visitor on the carpet below.
  for(let i=0;i<64;i++){
    const a=n=>circle(n,2.24,11.32);
    const b=n=>{const [x,,v]=circle(n,1,0),t=Math.min(7.78/Math.abs(x),((v>z?5.14:6.31)/Math.abs(v-z)));
      return [x*t,11.32,z+(v-z)*t];};
    f.tri(ink,a(i),a(i+1),b(i));f.tri(ink,a(i+1),b(i),b(i+1));
    for(const r of [2.28,2.56,4.36])f.rod(bronze,circle(i,r,11.22),circle(i+1,r,11.22),.081);
    if(i%2===0)oval(l,light,...circle(i,2.47,11.18),.069);
    const wall=(j,h)=>circle(j,2.22,h);
    f.tri(i%4?ink:bronze,wall(i,11.32),wall(i+1,11.32),wall(i,23));
    f.tri(i%4?ink:bronze,wall(i,23),wall(i+1,11.32),wall(i+1,23));
  }
  for(const s of sides){
    f.box(ink,0,9.063,5.693*s,15.62,4.62,.081);
    f.box(petrol,s*7.666,8.27,0,.23,6.14,11.49);
    drum(f,bronze,s*1.92,.223,z,.074,17.6);
    for(let j=0;j<7;j++)drum(f,gilt,s*1.92,.265+j*1.83,z,.123,.189);
    for(let j=0;j<3;j++){
      const u=s*(6.57+.277*j);
      hose(f,[j===1?gilt:bronze],.091,[[u,.18,-2.91],[u,4,-2.91],[u,6,-1.9],[u,6,3.95],[u,10.9,4.34]],28);
    }
    const u=s*3.95;
    for(const k of sides)drum(f,bronze,u+.38*k,.199,-1.175,.058,5.56);
    for(const [h,r,q,c] of [[.211,.927,.18,ink],[.392,.846,1.727,petrol],[2.121,.851,.118,gilt],[2.244,.838,.442,ox]])
      drum(f,c,u,h,-.47,r,q);
    oval(f,bronze,u,2.68,-.47,.835,.536,.835,24,8,0);
    for(let i=0;i<12;i++){
      const a=i*PI/6;
      drum(f,gilt,u+.841*sin(a),.451,-.47+.841*cos(a),.026,1.626);
    }
    for(let i=0;i<2;i++){
      const x=u+s*(i-.5)*.4;
      hose(f,[i?bronze:ox,i?gilt:cream],.112,[[x,3,-.462],[x,4.96,-.46],[x+s*.7,5.51,-.46],[s*(6.42+.27*i),5.54,-.46],[s*(6.71+.28*i),4.28,-.46]],29);
    }
    f.rod(gilt,[u,1.5,.347],[u,1.5,.484],.481,.462,28);
    f.rod(cream,[u,1.5,.486],[u,1.5,.51],.405,.41,28);
    for(let i=-10;i<=10;i++){
      const at=r=>[u+r*sin(i*.231),1.5+r*cos(i*.231),.538];
      f.rod(ink,at(.32),at(.38),.013);
    }
    f.rod(wine,[u,1.5,.56],[u+.211*s,1.78,.56],.035,.009);
    for(let j=0;j<2;j++)f.rod(cream,[s*7.51,5.98+j*.337,-1.81],[s*7.51,5.98+j*.337,5.42],.036);
  }
  finish(f,l);
}
const gilt=0xd69751;
const enamel=0x164145,coal=0x102635,edge=0xe2bc77,ivory=0xf0e4c6,oxblood=0x88332c;
function chronometer(ctx,W,H){
  ctx.translate(W/2,H/2);ctx.scale(W/512,H/512);ctx.textAlign='center';ctx.textBaseline='middle';
  const disc=(r,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.arc(0,0,r,0,2*PI);ctx.fill();};
  for(const [r,c] of [[256,'#8d623e'],[245,'#fad493'],[240,'#1c3c40'],[222,'#fbecd0'],[210,'#9b6945'],
    [208,'#f5e1b9'],[150,'#86522b'],[148,'#fdf2dc'],[104,'#926341'],[100,'#fef0cf']])disc(r,c);
  for(let j=0;j<60;j++){
    const a=PI*j/30;
    ctx.save();ctx.rotate(a);ctx.fillStyle='#412b25';ctx.fillRect(-1.8,-205,3.6,j%5?9:17);ctx.restore();
    if(!(j%5)){
      ctx.fillStyle='#263539';ctx.font='bold 31px Georgia';ctx.fillText(String(j/5||12),171*sin(a),-171*cos(a));
    }
  }
  ctx.fillStyle='#693d33';ctx.font='bold 16px Georgia';ctx.fillText('MERIDIAN',0,-44);
  ctx.font='13px Georgia';ctx.fillText('ASSEMBLY',0,46);
  disc(24,'#243d43');disc(14,'#deac63');
}
function runner(ctx,w,h){
  const navy='#223740',gold='#f7c98a';
  ctx.fillStyle='#942c32';ctx.fillRect(0,0,w,h);
  ctx.translate(w/2,0);
  for(const s of sides){
    for(const [u,b,c] of [[.493,.009,gold],[.463,.043,navy],[.428,.004,gold],[.347,.008,gold],[.335,.004,gold]]){
      ctx.fillStyle=c;ctx.fillRect((s*u-b/2)*w,0,b*w,h);
    }
    for(let i=0;i<25;i++){
      ctx.save();ctx.translate(w*s*.387,h*(i+.5)/25);ctx.rotate(PI/4);
      ctx.fillStyle=i%2?gold:navy;ctx.fillRect(-9,-9,18,18);
      ctx.fillStyle='#a55139';ctx.fillRect(-5,-5,10,10);ctx.restore();
    }
    for(let j=0;j<8;j++){
      ctx.save();ctx.translate(s*.22*w,(j+.5)*h/8);ctx.rotate(PI/4);
      ctx.strokeStyle='#b74942';ctx.lineWidth=2;ctx.strokeRect(-28,-28,56,56);ctx.restore();
    }
  }
  ctx.translate(0,h*.57);
  for(let i=0;i<36;i++){
    ctx.rotate(PI/18);ctx.fillStyle=i%3?'#dc9670':gold;ctx.fillRect(-1.8,-w*.164,3.6,i%3?8:21);
  }
  ctx.strokeStyle=gold;ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,w*.177,0,2*PI);ctx.stroke();
  ctx.beginPath();ctx.moveTo(-31,-53);ctx.lineTo(0,0);ctx.lineTo(54,-25);ctx.stroke();
}
export function* galleryFinish(room){
  const m=new Figure(room),lit=new Figure(room),hands=[];
  const rug=panel(room,0,.217,4.196,3.49,4.25,0,runner,768);
  rug.rotation.x=-PI/2;
  floorShade(room,.222,sides.flatMap(s=>[[s*2.56,2.42,.91,.83,.48],[s*3.95,-.47,1.52,1.28,.55]]));
  // The arch is also the lift's chapter ring. Enamel voussoirs, index
  // marks, and rosettes make the local scale clear from the entrance.
  for(const [r,d,c] of [[2.307,.056,gilt],[2.384,.043,ivory],[2.56,.036,edge],[2.816,.067,gilt],[2.915,.054,edge]]){
    arch(m,[c],0,4.05,2.68,r,d,.073,52);
  }
  for(let j=-30;j<=30;j++){
    const a=j*PI/60;
    const point=r=>[r*sin(a),4.05+r*cos(a),2.733];
    m.rod(j%5?edge:ivory,point(j%5?2.709:2.659),point(2.79),j%5?.009:.019,.011,5);
  }
  for(let j=0;j<3;j++)m.block([gilt,coal,edge][j],0,4.816,2.6+j*.074,4.05-.174*j,.56+.125*j,.103,.048);
  panel(room,0,4.82,2.828,3.58,.668,0,(c,w,h)=>{
    c.fillStyle='#13373a';c.fillRect(0,0,w,h);
    c.textAlign='center';c.textBaseline='middle';c.font='bold 71px Georgia';c.fillStyle='#ffedbc';
    c.fillText('CLOCKWORK  LIFT',w/2,h*.43,w*.85);
    c.font='bold 21px Georgia';c.fillStyle='#e0b078';c.fillText('M E R I D I A N     •     Nº  3 6',w/2,h*.77);
    c.strokeStyle='#d9a565';c.lineWidth=3;c.strokeRect(9,8,w-18,h-16);
    for(const s of sides)for(let j=0;j<3;j++)c.fillRect(w/2+s*213,h*.77+9*(j-1),s*(j===1?160:115),3);
  },1024);
  for(const s of sides){
    for(let j=0;j<7;j++)m.rod(edge,[s*(.23+.77*j/7),5.12,2.5],[s*(.3+j*.208),6.28-.082*j,2.5],.012,.036,6);
    for(const u of [1.78,1.99])m.rod(bronze,[s*u,5.08,2.66],[s*u,5.86-(u-1.78)*1.52,2.66],.026);
    const a=s*2.56;
    for(const y of [.38,.724,1.138,3.69,3.83,4.018,4.67]){
      drum(m,coal,a,y,2.42,.31,.056,.299);
      drum(m,edge,a,y+.049,2.42,.305,.026);
    }
    drum(m,bronze,a,1.91,2.703,.156,.841);
    drum(lit,light,a,1.96,2.751,.144,.769);
    for(let j=-3;j<=3;j++)drum(m,gilt,a+.157*sin(j*.48),1.91,2.751+.157*cos(j*.48),.009,.844,.009,5);
    for(const y of [1.869,2.764])drum(m,edge,a,y,2.751,.187,.047);
    for(let j=0;j<6;j++){
      const v=.36+j*.58;
      m.box(oxblood,s*2.064,.214,2.51+v,.371,.01,.56);
      m.box(ivory,s*2.064,.221,2.51+v,.213,.008,.327);
    }
  }
  finish(m,lit);yield;
  const dial=panel(room,0,5.82,2.805,.944,.944,0,chronometer,384);
  dial.material.transparent=true;dial.material.alphaTest=.5;
  function clock(x,y,z,r,yaw=0){
    const plate=dial.clone();room.add(plate);plate.position.set(x,y,z);
    if(x===0)plate.visible=false;
    plate.rotation.y=yaw;plate.scale.setScalar(r/.472);
    const pivot=group(room,x+.027*sin(yaw),y,z+.027*cos(yaw),yaw);
    for(let j=0;j<2;j++){
      const h=group(pivot,0,0,.009+j*.014),b=new Figure(h);
      b.rod(j?oxblood:coal,[0,-.138*r,0],[0,(j?.76:.57)*r,0],.037*r,.016*r,7);
      if(j)oval(b,gilt,0,0,.018,.064*r,.064*r,.041,8,4);
      finish(b);hands.push({h,j,start:x+y+j*1.9});
    }
  }
  clock(0,5.82,2.805,.472);
  for(const s of sides){
    const f=new Figure(room),l=new Figure(room),x=3.95*s;
    clock(x,1.5,.568,.413);
    for(let j=0;j<3;j++)clock(7.168*s,3.57,j*2.22-.41,.522,-s*PI/2);
    for(const u of [-.58,.58]){
      const v=x+u;
      drum(f,edge,v,.613,.195,.055,1.44);
      for(let j=0;j<9;j++)drum(f,j%3?cream:coal,v,.703+j*.151,.195,.065,.031,.065,8);
    }
    for(const y of [.55,.618,2.07,2.51,2.608])drum(f,edge,x,y,-.47,.866,.031,.866,32);
    // Two brass regulator cabinets on the old open side walls.
    const a=5.77*s,z=-.71;
    f.block(coal,a,2.44,z,1.87,4.43,.92,.119);
    for(const y of [.26,.41,3.08,4.51,4.67])f.block(y===3.08?bronze:gilt,a,y,z,2.032,.084,1.115,.053);
    for(const k of sides){
      drum(f,edge,a+.854*k,.46,z+.47,.042,4.03,.042,8);
      drum(l,light,a+.761*k,.61,z+.48,.019,3.82,.019,6);
    }
    clock(a,3.819,z+.515,.61);
    for(let j=-2;j<=2;j++){
      const u=a+.237*j;
      drum(f,edge,u,.77+.148*Math.abs(j),z+.489,.046,2.21-.148*Math.abs(j),.046,9);
      for(const y of [1.29,1.54,2.44])drum(f,bronze,u,y,z+.489,.076,.098,.076,10);
      oval(f,gilt,u,.79+.148*Math.abs(j),z+.489,.096,.157,.086,9,5);
    }
    for(let j=0;j<6;j++){
      const v=x+s*(j-2.5)*.163;
      drum(f,bronze,v,3.41,-.82,.057,1.13+.14*j,.057,8);
      drum(f,edge,v,4.48+.14*j,-.82,.089,.11,.089,9);
    }
    finish(f,l);yield;
  }
  return t=>{for(const {h,j,start} of hands)h.rotation.z=start-t*(j?.64:.053);};
}
