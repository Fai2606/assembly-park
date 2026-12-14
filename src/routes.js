import {prismNet,playNet} from './trails.js?v=36.2';
const {abs,sin,PI}=Math;
const unit=t=>Math.max(0,Math.min(1,t));
export const upper=9.08;
export const switches=[1,3,5,6].map(i=>{
  const {x,z,y}=prismNet.rooms[i];return [x,z,y];
});
export function prismHeight(x,z,foot=0){
  return Math.max(0,prismNet.height(x,z,foot));
}
export function prismSolid(x,z,r,eye,foot){
  return prismNet.blocked(x,z,r,eye,foot);
}
export const {x:playMouth,y:playMid,z:entryZ}=playNet.rooms[1];
export const playTop=6.55,inner=7.84,outer=14.65,turn=53.35;
// Nothing runs underneath the two entrance ramps before the loft.
// Resolve their actual deck even if the previous foot height was lost.
const playSupport=(x,z,foot)=>playNet.height(x,z,x<turn?playMid:foot);
export function playHeight(x,z,foot=0){
  if(x>playMouth){
    if(x>=turn&&x<=60.86&&abs(z)<=7.84&&foot>playTop-.88)return playTop;
    return Math.max(0,playSupport(x,z,foot));
  }
  if(abs(z)<inner)return .21*unit((x-35.45)/.66);
  return playMid*unit((x-33)/7.3);
}
export function playSolid(x,z,r,eye,foot){
  const v=abs(z);
  if(x<32.97-r)return false;
  if(x>89-r||v>outer-r)return true;
  if(x>=playMouth-r){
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
  if(eye>0&&x<turn&&x>42&&v<inner&&eye<playTop+1&&eye<slide((turn-x)/12.8)[1]+.35&&v<4.33)return true;
  return false;
}
// Actual sliding surface and bear both follow this one cubic chute.
export function slide(t){
  t=unit(t);
  return [turn-12.8*t,playTop-(playTop-.708)*t*t*(3-2*t),2.24*sin(2*PI*t)*sin(PI*t)];
}
