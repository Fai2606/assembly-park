import {prismNet,playNet} from './trails.js?v=43.6';
const {abs,sin,PI}=Math;
const unit=t=>Math.max(0,Math.min(1,t));
export const upper=9.08;
export const switches=[2,9,5,8].map(i=>{
  const {x,z,y}=prismNet.rooms[i];return [x,z,y];
});
export function prismHeight(x,z,foot=0){
  return Math.max(0,prismNet.height(x,z,foot));
}
export const prismTunnel=prismNet.tunnel;
export function prismSolid(x,z,r,eye,foot){
  if((eye||foot)<2.2&&x>=7.22-r&&z< -7.75&&Math.abs(Math.hypot(x-7.22,z+8.5)-3.88)<1.46+r)return true;
  if(eye&&prismTunnel(x,z,foot)>.96&&eye>prismNet.height(x,z,foot,true))return true;
  return prismNet.blocked(x,z,r,eye,foot);
}
export const {x:playMouth,y:playMid,z:entryZ}=playNet.rooms[1];
// Stand along the curved net, tails inside the rail and heads turned
// towards the players. The body and its footprint use the same pose.
export const spectators=[
  [4,'goose',-2.54,0,1.04,.47,.32,.55],
  [7,'pig',2.04,-2.04,.88,.47,.35,.62],
  [7,'koala',2,2,1.24,-2.36,.58,.12],
  [10,'sheep',2.89,0,1.08,-.44,.41,.69]
].map(([idx,kind,u,v,size,a,r,reach])=>{
  const {x,y,z}=playNet.rooms[idx];
  return {idx,kind,x:x+u,y,z:z+v,size,a,r,reach};
});
export const playTop=6.55,inner=7.84,outer=14.65,turn=53.35;
// Nothing runs underneath the two entrance ramps before the loft.
// Resolve their actual deck even if the previous foot height was lost.
const playSupport=(x,z,foot)=>playNet.height(x,z,x<turn?playMid:foot);
export const bridgeStart=32.12,pitFront=34.72,bridgeEnd=37.43,bridgeHalf=1.86;
export function bridgeHeight(x){
  const outside=x<pitFront;
  const t=unit(outside?(x-bridgeStart)/(pitFront-bridgeStart):(bridgeEnd-x)/(bridgeEnd-pitFront));
  const floor=outside?0:.21;
  return floor+(1.36-floor)*t*t*(3-2*t);
}
export function playHeight(x,z,foot=0){
  if(x>playMouth){
    if(x>=turn&&x<=60.86&&abs(z)<=7.84&&foot>playTop-.88)return playTop;
    return Math.max(0,playSupport(x,z,foot));
  }
  if(abs(z)<inner)return abs(z)<=bridgeHalf?bridgeHeight(x):x>pitFront?.21:0;
  return playMid*unit((x-33)/7.3);
}
export function playSolid(x,z,r,eye,foot,lens=false){
  const v=abs(z);
  if(x<bridgeStart-r-.12)return false;
  if(x>=bridgeStart-r-.1&&x<=bridgeEnd+r+.1&&abs(v-bridgeHalf)<r+.1&&eye<bridgeHeight(x)+1.23)return true;
  if(abs(x-pitFront)<r+.285&&v>bridgeHalf-r&&v<7.32+r&&eye<1.49)return true;
  if(x>pitFront-.28-r&&x<47.97+r&&abs(v-7.25)<r+.23&&eye<1.49)return true;
  if(x<32.97-r)return false;
  if(x>89-r||v>outer-r)return true;
  if(x>=playMouth-r){
    if(!lens)for(const pet of spectators){
      const dy=(eye||foot)-pet.y;
      if(dy<-.56||dy>1.9||abs(x-pet.x)>2.4||abs(z-pet.z)>2.4)continue;
      const dx=x-pet.x,dz=z-pet.z,s=sin(pet.a),c=Math.cos(pet.a);
      const d=Math.max(-pet.reach,Math.min(pet.reach,dx*s+dz*c));
      if((dx-d*s)**2+(dz-d*c)**2<(r+pet.r)**2)return true;
    }
    const loft=x>turn-1&&x<61.4&&v<8.35;
    if(loft&&(eye||foot)>playTop-1.3){
      if(eye&&eye<playTop+.17)return true;
      if(x<turn+r+.1||v>7.84-r)return true;
      if(abs(x-60.86)<r+.16&&v>1.89-r)return true;
      if(x<=60.86)return false;
    }
    if(playNet.blocked(x,z,r,eye,foot))return true;
    if(eye&&eye>playNet.height(x,z,foot,true))return true;
    if(x>playMouth&&(!eye||v>inner)&&playSupport(x,z,eye||foot)<-.1)return true;
  }
  if(x<=playMouth+r&&abs(v-inner)<r+.113&&eye<playHeight(Math.min(x,playMouth),inner)+1.22)return true;
  if(abs(x-playMouth)<r+.06&&v>inner-r&&abs(v-entryZ)>playNet.lines[0].w-r&&eye<7.56)return true;
  if(!eye&&x<playMouth){
    if(v<2.53+r&&x>46.2-r)return true;
    if(x>40.55-r&&abs(z-slide((turn-x)/12.8)[2])<1.877+r)return true;
  }
  if(eye>0&&x<turn&&x>40.32&&v<inner&&eye<playTop+1.6){
    const [,h,b]=slide((turn-x)/12.8);
    if(abs(z-b)<2.22&&eye<h+1.54)return true;
  }
  return false;
}
// Actual sliding surface and bear both follow this one cubic chute.
export function slide(t){
  t=unit(t);
  return [turn-12.8*t,playTop-(playTop-.708)*t*t*(3-2*t),2.24*sin(2*PI*t)*sin(PI*t)];
}
