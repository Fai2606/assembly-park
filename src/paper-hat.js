// One pattern for the airborne stock, the parcel and the fitted piece.
import {oval} from './scenics.js?v=54';
const {PI,sin,cos}=Math;
const navy=0x152d4e,cream=0xfff5d9,gold=0xffbe35;
export const colours=[0xda233f,0x174fb1,0x209953];
export const firstHat=15; // MODE 56 retains its own five cuts and fifteen slots.
export function cone(f,color,y,r,finished=false,x=0,z=0){
  const tip=[x,y+2.66*r,z-.32*r];
  const edge=(i,t)=>[x+(1-t)*r*sin(i*PI/15),y+t*2.66*r,z+(1-t)*r*cos(i*PI/15)-.32*r*t];
  for(let i=0;i<30;i++){
    f.tri(i%6<3?cream:color,edge(i,0),edge(i+1,0),tip);
    if(i%3===1){
      const a=edge(i+.5,.158);
      oval(f,gold,...a,.042*r,.042*r,.042*r,6,4);
    }
  }
  const rim=(c,a,b,w,d)=>f.rod(c,[x,y+a*r,z],[x,y+b*r,z],w*r,d*r,24);
  rim(navy,-.17,-.116,1.01,1.072);rim(color,-.116,.039,1.075,1.038);
  rim(gold,.039,.077,1.039,.98);rim(color,.077,.112,.98,.974);
  if(finished)oval(f,gold,...tip,.32*r,.32*r,.32*r,12,7);
}
