import {bumpers,batGap,pawClearance} from './pinball.js?v=75';

// Dimensions are in machine space. The cat can pass through the very
// same XZ on the return gallery or on the lower service passage.
export const table={width:13,back:-12.6,front:16.4,lift:14,scale:1.36};
export const ramp={inside:9.86,top:-7.32,foot:8.42,rise:3.56};
const {inside,top,foot,rise}=ramp;
const {abs,hypot,max,min}=Math;
export function track(z){
  const t=min(1,max(0,(foot-z)/(foot-top)));
  return rise*t*t*(3-2*t);
}
export function fieldFloor(x,z,level){
  if(abs(x)>inside)return track(z);
  return z<=top&&level>=rise-.53?rise:0;
}
function fixed(x,y,z,r){
  // The launcher, bell housings and low sections of the outboard tube.
  if(y<1.62&&bumpers.some(([u,v])=>hypot(x-u,z-v)<.9+r))return true;
  if(y<3.34&&abs(x)<2.12+r&&z< -4.12+r&&z>top-.07-r)return true;
  if(y<1.7&&x<-.4&&x> -5.86-r&&z< -4.73+r&&z> -6.53-r)return true;
  if(y<1.15&&abs(x)<1.04+r&&z< -3.83+r&&z> -4.38)return true;
  if(y<2.1&&x>7.28-r&&x<8.48+r&&z>1.32-r&&z<6.74+r)return true;
  if(y<3.2&&z> -5.15-r&&z<1.94+r&&abs(x-(5.54+max(0,z+3.96)*.33))<.62+r)return true;
  if(y<rise-.11){
    // The back of a ramp is a wall at tunnel height and open on the bridge.
    if(z<=top&&abs(x)>inside-r)return true;
    if(abs(x)<4.76+r&&z<top+.02+r&&z>top-(abs(x)<1.52?1.36:1.21)-r)return true;
    if(z<top+.42+r&&z>top-.31-r){
      const u=abs(abs(x)-7.04);
      if(u<2.37+r&&hypot(u,max(0,y-1.26))>1.92-r)return true;
    }
    if(z<table.back+.71+r&&abs(x)<9.26+r)return true;
  }
  return false;
}
export function fieldBlock(x,z,y,bats){
  const a=abs(x);
  if(a>table.width-.78||z<table.back+.7||z>table.front-.7)return true;
  const d=table.lift-z;
  if(d<1.84&&(a>.5||d<.56))return true;
  if(z<foot+.38&&z>top-.48&&abs(a-inside)<.43)return true;
  if(y>rise-.53&&a<inside+.32&&abs(z-top)<.46)return true;
  // Test the surface we can land on. Jumping over the lip of a housing
  // must not leave the paws inside it when they come back down.
  if(fixed(x,fieldFloor(x,z,y),z,.43))return true;
  if(z<2.34||z>5.6||!bats)return false;
  const b=bats[x<0?0:1];
  return batGap(x,z,b.side,b.angle)<pawClearance;
}
export function lensBlock(x,h,z){
  const a=abs(x);
  if(a>table.width-.52||z<table.back+.48||z>table.front-.47||h>10.68)return true;
  if(a>inside-.19&&z<foot&&z>top-.16&&h<track(z)+(abs(a-inside)<.25?1.36:.08))return true;
  if(z>table.lift-1.59&&a<1.71)return true;
  if(z<top+.17&&h>rise-.63&&h<rise+(abs(z-top)<.24&&a<inside+.21?1.4:.08))return true;
  if(h<1.2&&a>1.38&&a<4.58&&z>3.31&&z<4.69)return true;
  return fixed(x,h,z,.19);
}
