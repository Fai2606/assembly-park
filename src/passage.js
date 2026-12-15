import {lake} from './track.js?v=13';

const {sin,cos,PI}=Math;

// All distances below the hatch are relative to the sand, facing east.
export const hatch={x:23,z:-13.5,r:4.05,y:lake.floor};
export const waterline=-17.5, deck=-53;
const bend=16, shaft=18, bottom=shaft+bend*PI/2;
export const radius=19.5,axis=75,halfRoad=6.5;
export const dock=bottom+14, dry=dock+28, coil=bottom+axis-bend;
const run=radius*3*PI;
export const landing=coil+run, end=landing+axis-34;
export const hall={x:hatch.x+4,y:hatch.y+deck,z:hatch.z+2*radius};

// Use the same station for the tyre contact, chase camera and road edges.
// Straight sections are tangent to the U-bend and to both ends of the helix.
export function sample(s){
  let x=0,y=9-s,z=0,yaw=PI/2,pitch=-PI/2;
  if(s>=landing){
    x=axis-(s-landing);y=deck;z=radius*2;yaw=PI*1.5;pitch=0;
  }else if(s>=coil){
    const t=s-coil,a=t/radius;
    x=axis+radius*sin(a);z=radius*(1-cos(a));yaw+=a;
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

// Progress identifies the current turn of the spiral. Only the road height
// comes from the centreline. The tyres, steering and heading are independent.
const clamp=(v,l,h)=>Math.min(h,Math.max(l,v));
export function widthAt(s){
  const ease=t=>t*t*(3-2*t);
  // The straight sections meet the original slipway and the 14 m gate.
  return 5+(halfRoad-5)*ease(clamp((s-dry)/(coil-dry),0,1))
    -(halfRoad-6.7)*ease(clamp((s-landing)/30,0,1));
}
export function onRamp(x,z,previous){
  const dx=x-axis;
  if(previous<coil+radius && dx<=0)return {s:coil+dx,shift:z};
  if(previous>landing-radius && dx<=0)return {s:landing-dx,shift:radius*2-z};
  const theta=Math.atan2(dx,radius-z);
  const turn=Math.round(((previous-coil)/radius-theta)/(2*PI));
  return {s:coil+radius*(theta+turn*2*PI),shift:radius-Math.hypot(dx,z-radius)};
}
// A car can face the railing and still orbit the well freely. Only the
// camera is lifted and slid along the rail, never the car or its heading.
export function clearRampLens(position,s){
  const lens=onRamp(position.x-hatch.x,position.z-hatch.z,s);
  const edge=widthAt(lens.s)-.06;
  const excess=Math.abs(lens.shift)-edge;
  if(excess<=0)return;
  const a=sample(lens.s).yaw,delta=excess*Math.sign(lens.shift);
  position.x-=cos(a)*delta;
  position.z-=sin(a)*delta;
  position.y+=Math.min(2.4,.42*excess);
}
export function rollRamp(route,dt,steer,speed){
  const q=sample(route.s),{shift}=route;
  const travel=speed*dt;
  // Tight steering still allows a complete U turn between the two rails.
  route.heading+=steer*dt*2.42*clamp(speed/5,-1,1);
  const x=q.x+shift*cos(q.yaw)+sin(route.heading)*travel;
  const z=q.z+shift*sin(q.yaw)-cos(route.heading)*travel;
  let next=onRamp(x,z,route.s);
  const p=sample(next.s);
  const angle=route.heading-p.yaw;
  const side=Math.sign(next.shift);
  const limit=widthAt(next.s)-1.24-.91*Math.abs(sin(angle));
  route.recoil=Math.max(0,(route.recoil||0)-dt);
  if(Math.abs(next.shift)>limit){
    // Constrain lateral travel only. Steering belongs to the driver even
    // when climbing or reversing into a rail. A scrape loses speed once.
    next.shift=side*limit;
    const impact=side*Math.sign(speed)*sin(angle);
    if(impact>0&&!route.recoil){
      route.recoil=.17;
      speed*=1-.62*impact*impact;
    }
  }
  route.shift=next.shift;route.s=next.s;
  return speed;
}

export const bayZ=19.8;
export function parked(u,v,heading){
  return Math.abs(v-bayZ)<1.48&&Math.abs(cos(heading))<.55&&Math.abs(u)<1.89;
}
export function aperture(distance){
  const t=distance<0?clamp((14+distance)/8,0,1):clamp((20-distance)/14,0,1);
  return t*t*(3-2*t);
}
export const stations=[
  [-10,-9.6,-.26,'crane'],[0,-9.6,0,'horse'],[10,-9.6,.26,'elephant']
];
export const wayfinding=[[14.05,16.5,-.63],[18.75,-3.18,-.33]];
export function rounded(x,z,w,d,r){
  return Math.hypot(Math.max(0,Math.abs(x)-w),Math.max(0,Math.abs(z)-d))<r;
}
export function touchesDirectory(x,z,r){
  return wayfinding.some(([u,v,a])=>{
    const dx=Math.abs(x)-u,dz=z-v;
    return rounded(dx*cos(a)-dz*sin(a),dx*sin(a)+dz*cos(a),1.74,.4,r);
  });
}
export function touchesPost(x,z,r,eye=0){
  for(const [dx,dz,angle] of stations){
    const u=(x-dx)*cos(angle)+(z-dz)*sin(angle);
    const v=(z-dz)*cos(angle)-(x-dx)*sin(angle);
    if(eye<2.73&&rounded(u,v-1.31,3.48,.77,r+.16))return true;
    if(eye<3.7&&rounded(u,v+.89,1.91,1.02,r+.22))return true;
  }
  return false;
}
export function obstructs(x,z,pad){
  const u=hall.z-z,v=x-hall.x;
  const a=Math.abs(u);
  if(v>29.5-pad)return a>6.7-pad-.22||v>46;
  if(v< -26+pad||a>27-pad||a+Math.abs(v)>43-pad*1.42)return true;
  if(Math.hypot(a-18.45,v-23.1)<4.1+pad)return true;
  if(touchesDirectory(u,v,pad)||a>17-pad||Math.hypot(a-12,v-4)<6.75+pad)return true;
  if(v< -21.72+pad||v< -18+pad&&a>11-pad&&a-v>35-pad*1.42)return true;
  if(touchesPost(u,v,pad))return true;
  return false;
}
