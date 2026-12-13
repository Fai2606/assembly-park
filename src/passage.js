import {lake} from './track.js?v=13';

const {sin,cos,PI}=Math;

// All distances below the hatch are relative to the sand, facing east.
export const hatch={x:23,z:-13.5,r:4.05,y:lake.floor};
export const waterline=-17.5, deck=-53;
const bend=16, shaft=18, bottom=shaft+bend*PI/2;
export const dock=bottom+14, dry=dock+28, coil=dry+6;
const run=15*5*PI;
export const landing=coil+run, end=landing+32;
export const hall={x:hatch.x+4,y:hatch.y+deck,z:hatch.z+30};

// Use the same station for the tyre contact, chase camera and road edges.
// Straight sections are tangent to the U-bend and to both ends of the helix.
export function sample(s){
  let x=0,y=9-s,z=0,yaw=PI/2,pitch=-PI/2;
  if(s>=landing){
    x=64-(s-landing);y=deck;z=30;yaw=PI*1.5;pitch=0;
  }else if(s>=coil){
    const t=s-coil,a=t/15;
    x=64+15*sin(a);z=15-15*cos(a);yaw+=a;
    const grade=40/(run-8),k=Math.min(t,run-t);
    const drop=(k<8?k*k/16:k-4)*grade;
    y=t<run/2?-13-drop:deck+drop;
    pitch=-Math.atan(grade*Math.min(1,k/8));
  }else if(s>=bottom){
    x=bend+s-bottom;
    const u=Math.max(0,Math.min(1,(s-dock)/28));
    y=-25+12*u*u*(3-2*u);pitch=Math.atan(72*u*(1-u)/28);
  }else if(s>=shaft){
    const a=(s-shaft)/bend;
    x=bend*(1-cos(a));y=-9-bend*sin(a);pitch+=a;
  }
  return {x,y,z,yaw,pitch};
}

// Project the octagonal control hall and its short entry throat into plan.
// Desks share these coordinates with the wall and camera collision tests.
export const stations=[
  [-10,-8,-.26,'Lion'],[0,-8,0,'Elephant'],[10,-8,.26,'Monkey'],
  [-15,4,-1.06,'Monkey'],[15,4,1.06,'Lion'],[-11,15,-.5,'Elephant'],[11,15,.5,'Bear']
];
export function obstructs(x,z,pad){
  const u=hall.z-z,v=x-hall.x;
  const a=Math.abs(u);
  if(v>30-pad&&a>5.3-pad)return true;
  if(v>39||v< -26+pad||a>27-pad||a+Math.abs(v)>43-pad*1.42)return true;
  if(a>24.25-pad&&Math.abs(v)<15.5+pad)return true;
  if(v< -21.72+pad||v< -18+pad&&a>11-pad&&a-v>35-pad*1.42)return true;
  for(const [dx,dz,angle] of stations){
    const across=(u-dx)*cos(angle)+(v-dz)*sin(angle);
    const along=(v-dz)*cos(angle)-(u-dx)*sin(angle);
    if(Math.abs(across)<3.76+pad&&Math.abs(along)<2.33+pad)return true;
  }
  return false;
}
