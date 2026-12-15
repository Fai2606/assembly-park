import {Figure,group,finish,drum,oval,hose,sign,arch,navy,red,coin,ribbon,bronze,petrol,wine,cream,lemon,light,sides,PI,sin,cos} from './scenics.js?v=42.5';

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
  f.box(ox,0,5.021,2.56,3.85,.833,.21);
  f.box(gilt,0,5.021,2.677,3.72,.732,.055);
  sign(g,'CLOCKWORK  LIFT',0,5.021,2.721,3.61,.651,0,'#1a4042');
  f.box(ox,0,.197,4.196,3.48,.009,4.26);
  for(const s of sides){
    for(const u of [1.386,1.49])f.box(gilt,s*u,.204,4.196,.037,.004,4.261);
    for(let i=0;i<18;i++){
      const v=2.224+i*.224;
      f.rod(cream,[s*1.2,.212,v],[s*1.34,.212,v+.103],.013);
      f.rod(cream,[s*1.34,.212,v+.103],[s*1.2,.212,v+.214],.013);
    }
  }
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
