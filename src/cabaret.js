import * as T from '../vendor/three.module.min.js';
import {Figure,group,finish,drum,oval,arch,ribbon,coin,hose,checks,performer,sign,
  ink,petrol,sea,bronze,red,wine,cream,lemon,foam,salmon,light,sides,PI,sin,cos,tau} from './scenics.js?v=38';

// The two brass stairs return across a bridge behind the orchestra.
export const danceRoom={radius:9.88,back:15.05,front:7.42,center:-7.16};
const left=6.14,right=9.07,foot=5.66,top=-2.89,level=3.14,lip=-4.61;
export function balcony(x,z,exact=false){
  const t=T.MathUtils.clamp((foot-z)/(foot-top),0,1);
  return Math.abs(x)>left||z<lip?level*(exact?Math.ceil(t*21)/21:t):0;
}
export function balustrade(x,z){
  const a=Math.abs(x);
  if(a>8.68||z< -7.11||z>10.52)return true;
  if(z<foot+.32&&z>lip-.4&&Math.abs(a-left)<.39)return true;
  if(z<lip+.37&&a<=left&&z>lip-.4)return true;
  // The drum and organ can be seen from the bridge and the stalls.
  return a<2.48&&z<-2.76&&z>lip;
}
const gilt=0xd4a56e,plum=0x56283c;
function loges(stage){
  const f=new Figure(stage),l=new Figure(stage);
  checks(f,0x2a4355,17.9,16.4,0,1.34,.002,.68);
  const banister=(a,b,n)=>{
    for(let j=0;j<=n;j++){
      const [x,y,z]=a.map((v,i)=>T.MathUtils.lerp(v,b[i],j/n));
      drum(f,bronze,x,y,z,.042,1,.042,6);
      drum(f,gilt,x,y+.28,z,.065,.16,.065,6);
      if(j%3===0)oval(l,light,x,y+1.04,z,.073,.073,.073,7,4);
    }
    for(const [h,c,r] of [[.13,wine,.089],[.42,bronze,.024],[.95,gilt,.051]])
      f.rod(c,[a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]],r);
  };
  f.box(plum,0,level-.14,-6.13,2*right,.28,3.04);
  f.box(gilt,0,level-.17,lip,18.2,.052,.08);
  banister([-left,level,lip],[left,level,lip],24);
  for(const s of sides){
    const x=s*(left+right)/2,w=right-left;
    for(let j=0;j<21;j++){
      const y=(j+1)*level/21,d=(foot-top)/21,z=foot-d*(j+.5);
      f.box(wine,x,y-.14,z,w,.28,d);
      f.box(salmon,x,y-.018,z+d/2-.048,w,.036,.096);
      for(const u of sides)f.box(gilt,x+u*1.14,y+.004,z,.036,.008,d);
    }
    f.box(plum,x,level-.14,(top+lip)/2,w,.28,top-lip);
    for(const k of [left,right]){
      const a=[s*k,.02,foot],b=[s*k,level,top];
      banister(a,b,14);banister(b,[s*k,level,k===left?lip:-7.47],k===left?3:7);
      f.rod(cream,[a[0],-.17,foot],[b[0],level-.18,top],.12);
    }
    for(const z of [-4.24,-1.19,1.86,4.91,7.96]){
      const row=group(stage,s*8.95,0,z,-s*PI/2),b=new Figure(row),bulbs=new Figure(row);
      const h=1.25+balcony(7,z);
      b.box(petrol,0,h/2,0,3,h,.12);
      arch(b,[wine,salmon],0,h,0,1.28,.16,.26,20);
      for(const k of sides)drum(b,sea,1.32*k,0,0,.101,h+.12);
      for(let j=0;j<11;j++)oval(bulbs,light,1.35*cos(PI*j/10),h+1.35*sin(PI*j/10),.148,.055,.055,.055,6,4);
      finish(b,bulbs);
    }
    // A pair of moustache-shaped acoustic pipes crossing under the fly loft.
    for(let k=0;k<3;k++){
      const d=k*.26;
      hose(f,[k===1?cream:bronze],.078,[[s*(4+d),3.19,-7.3],[s*(4+d),7-d,-6],
        [s*2,8.4-d,-3],[s*(6+d),6.4-d,1],[s*(5+d),8.1-d,6],[s*3,8.9-d,8],
        [s*(3+d),4,9.3]],52);
    }
    for(let j=0;j<10;j++){
      const x=s*(2.54+j*.327),y=5.13+1.8*Math.sin(.49*j)+j*.13;
      drum(f,j%2?petrol:wine,x,level,-7.31,.133,y-level);
      drum(f,gilt,x,y-.14,-7.31,.148,.17,.21,12);
      drum(f,ink,x,y+.031,-7.31,.17,.006,.17,12);
    }
  }
  sign(stage,'THE   VELVET   HOUR',0,6.96,-7.38,5.1,.69,0,'#632032','#fbe1a2');
  finish(f,l);
}

export function* cabaret(stage){
  loges(stage);yield;
  const f=new Figure(stage),l=new Figure(stage),keys=[],drummers=[];
  // A theatre organ with marching bass drums and brass trumpets.
  for(const s of sides){
    const x=1.03*s,z=-3.85;
    drum(f,bronze,x,0,z,.74,.21,.86);
    const drumHead=group(stage,x,1.28,z),b=new Figure(drumHead);
    b.rod(wine,[0,0,-.43],[0,0,.43],1,1,36);
    for(const k of sides)b.rod(gilt,[0,0,k*.42],[0,0,k*.5],1.03,1.01);
    b.rod(cream,[0,0,.502],[0,0,.522],.923);
    for(let j=0;j<24;j++){
      const a=j*PI/12,end=k=>[.89*cos(k),.89*sin(k),.528];
      if(j%2)b.tri(petrol,[0,0,.53],end(a),end(a+PI/12));
      const p=[1.01*cos(a),1.01*sin(a),.445];
      b.rod(bronze,p,[p[0],p[1],-.445],.021);
    }
    b.rod(wine,[0,0,.53],[0,0,.6],.33,.28);
    b.finish();drummers.push(drumHead);
    for(let j=0;j<3;j++){
      const u=(1.01+j*.827)*s,y=5.18+.48*j;
      hose(f,[gilt],.098,[[s*.3,4.59,-7.1],[u,4.15,-7.02],[u,y,-6.86],[u,y,-6.51]],16);
      f.rod(bronze,[u,y,-6.6],[u,y,-6.29],.11,.277);
      f.rod(gilt,[u,y,-6.29],[u,y,-6.11],.277,.426);
      f.rod(ink,[u,y,-6.11],[u,y,-6.106],.369);
    }
    const pad=group(stage,s*4.44,.04,5.82),key=new Figure(pad);
    coin(f,plum,s*4.44,.016,5.82,1.03,40);
    ribbon(l,[cream,gilt],s*4.44,.024,5.82,.874,.092,36);
    drum(key,s<0?red:sea,0,-.17,0,.83,.24,.78);
    for(let j=-2;j<=2;j++)key.block(cream,j*.194,.079,0,.108,.012,.31+.57*(.5+.5*cos(2*j+s)));
    key.finish();keys.push({pad,s});
  }
  finish(f,l);yield;
  const singers=[];
  for(const s of sides){
    const g=group(stage,s*4.24,4.34,-3.9,-s*.46),p=new Figure(g);
    drum(p,wine,0,-.34,0,.68,.24,.84);drum(p,cream,0,-.1,0,.82,.1);
    const {head}=performer(g,s<0?'egret':'goose',1.1,1);
    for(const k of sides)drum(p,bronze,k*.68,-.18,0,.025,4.28,.025,6);
    p.finish();singers.push({g,head});
    yield;
  }
  let last=0,held=0,act=0;
  return (t,x,z)=>{
    const dt=Math.max(0,Math.min(.12,t-last));last=t;
    let hit=0;
    for(const {pad,s} of keys){
      const on=Math.hypot(x-s*4.44,z-5.82)<.9;
      if(on)hit=s;
      pad.position.y=T.MathUtils.damp(pad.position.y,on?-.047:.061,16,dt);
    }
    if(hit&&hit!==held)act=act===hit?0:hit;
    held=hit;
    for(let i=0;i<2;i++){
      const phase=t*PI*2+i*PI;
      const k=act===i*2-1?1:.16;
      const {g,head}=singers[i];
      g.position.y=4.71+k*.92*(1+sin(phase*.25));
      head.rotation.x=.26*k*sin(phase*2);
      drummers[i].scale.z=1+k*.43*Math.max(0,sin(phase))**5;
      drummers[i].rotation.z=act?act*t*.57:.08*sin(phase);
    }
    return act;
  };
}
