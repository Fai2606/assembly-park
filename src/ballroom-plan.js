// Local room dimensions are independent of the street-level lift.
const scale=1.44,shaft=1.41;
export const hall={half:15.4,rear:-13.89,front:21.25,liftX:-7.45,liftZ:18.1,spring:5.65,
  balconyView:{x:-6.64,z:-7.72,yaw:1.69}};
const center=shaft-hall.liftZ*scale;
export const danceRoom={scale,center,offset:-hall.liftX*scale,radius:hall.half*scale,
  front:center+hall.front*scale,back:-center-hall.rear*scale};
// The inner platter rides on a low two-step apron. Keep the central
// lane, the crossing at z=2.34, the two aisles and the solo orbit clear.
export const platter={radius:3.46,riser:5.71,rim:6.82,top:.083,rate:-.126};
export function vinyl(r){
  return r<platter.radius?platter.top:r<platter.riser?.049:r<platter.rim?.019:0;
}
// x, z, species, size, yaw, half width, reach, height, cue.
// Keep cue numbers stable for timing and coat choice when the cast changes.
// The long axis of a pair is the conversation line, not a spoke of the record.
export const dancers=[
  [-5.43,-1.58,'horse',1.26,1.18,.41,1.31,2.04,0],
  [-3.12,-3.56,'zebra',1.25,-1.03,.416,1.3,2.06,1],
  [-1.36,-3.89,'goose',1.53,-.84,.365,.83,1.77,2],
  [1.94,-3.86,'dairy',1.39,.71,.47,1.39,1.76,3],
  [3.87,-2.74,'crane',1.31,-1.78,.36,.87,2.05,4],
  [5.86,-.92,'pig',1.28,-1.93,.43,.83,1.04,5],
  [6.64,2.28,'doe',.99,-2.38,.32,.77,1.32,7],
  [4.02,3.84,'camel',1.22,-1.48,.43,1.55,2.41,8],
  [3.16,5.91,'dachshund',1.24,1.87,.27,.77,1.13,9],
  [1.86,4.68,'goose',1.16,1.17,.29,.71,1.46,10],
  [-3.53,4.52,'sheep',1.33,1.09,.43,.81,1.19,12],
  [-4.72,3.99,'pig',1.02,-.8,.37,.67,.96,13],
  [-5.65,.83,'doe',1.12,2.91,.33,.89,1.47,14],
  [-6.91,1.19,'goose',1.24,1.44,.31,.73,1.55,15],
  [-4.28,5.69,'dachshund',1.34,-1.97,.31,.93,1.01,16],
  [5.51,5.49,'sheep',1.05,-2.36,.36,.67,1.07,17],
];
// Table centre, then patrons' bearings and their drink orders.
export const tables=[
  [-7.93,4.29,[.68,'egret'],[2.68,'goose']],
  [7.83,4.56,[-.74,'goose'],[1.12,'dachshund'],[3.18,'crane']],
  [-8.1,-1.59,[-.25,'crane'],[2.96,'hen']],
  [7.63,-1.49,[2.93,'egret']]
];
// Two sweeping strings. Radius is the lateral offset from the centre
// of a tread, measured towards the outside of the room on each side.
export const stair={x:-11.63,z:5.92,inner:-2.11,outer:2.11,count:26,top:-5.58};
export const level=3.04,booth=[0,-6.91],djOffset=-1.235;
// The optional left-hand guest supplies species, depth, yaw, scale and beat.
export const lounge=[
  [10.96,15.7,-Math.PI/2,['hen',.296,.99,.91,.076]],
  [4.42,18.36,Math.PI],
  [-12.67,15.34,Math.PI/2,['goose',.32,.72,.72,.008]]
];
export const seat={left:-.708,right:.603,height:.65,min:.178,max:1.097,edge:.61,open:1.36,table:-1.32};
export function cushion(x,z){
  if(z<12)return null;
  for(let i=0;i<lounge.length;i++){
    const [a,b,angle]=lounge[i];
    const u=(x-a)*cos(angle)-(z-b)*sin(angle),v=(z-b)*cos(angle)+(x-a)*sin(angle);
    if(u>seat.min&&u<seat.max&&v>=.154&&v<seat.open)return {i,u,v};
  }
  return null;
}
export const interval={wall:10.21,gap:3.49};
const {abs,hypot,PI,sin,cos,max,min}=Math;
const theta=z=>max(0,min(1,(stair.z-z)/(stair.z-stair.top)));
const centre=t=>-stair.x-2.43*t*t+.81*sin(PI*t);
export function stairPoint(step,r=0,side=-1){
  const t=step/stair.count;
  return [side*(centre(t)+r),level*t,stair.z+(stair.top-stair.z)*t];
}
// Step number, side, offset towards the wall, species, scale, heading and cue.
export const spectators=[
  [5,-1,1.25,'goose',.78,1.59,0],[12,-1,-1.28,'hen',1.032,1.605,1],
  [8,1,-1.24,'crane',.84,-1.76,3],[16,1,1.168,'hen',1.01,-1.545,4]
];
const company=spectators.map(([j,s,r,kind])=>{
  const [x,,z]=stairPoint(j-.5,r,s);
  return {x,z,y:level*j/stair.count,wing:kind==='hen'?(r<0?3.18:2.25):kind==='goose'?2.12:0,top:({goose:1.03,hen:1.28,crane:2.42})[kind]};
});
export function balcony(x,z,exact=false){
  if(z<=stair.top)return level;
  const t=theta(z);
  if(abs(abs(x)-centre(t))>stair.outer)return 0;
  return level*(exact?Math.ceil(t*stair.count-1e-7)/stair.count:t);
}
export function galleryFloor(x,z){
  const t=theta(z),rise=level*t;
  const spill=max(0,abs(abs(x)-centre(t))-stair.outer);
  return max(0,level-1.25*max(0,z-stair.top),rise-1.25*spill);
}
// A stair guest only occupies the lower part of the view. Carry the
// lens above it, with a soft shoulder, instead of blocking the boom
// at the first low sample between the visitor and the trailing eye.
export function stairEye(x,z,catX,catZ){
  if(abs(catX)<7||catZ>stair.z+2.4||catZ<stair.top-2.4)return -Infinity;
  const outside=abs(abs(catX)-centre(theta(catZ)))-stair.outer;
  if(outside>.44)return -Infinity;
  const u=x-catX,v=z-catZ,arm=max(.001,hypot(u,v));
  let y=-Infinity;
  for(const a of company){
    if(x*a.x<0)continue;
    const dx=max(0,abs(x-a.x)-.58),dz=z-a.z;
    const shoulder=a.top>2?.95:.41;
    y=max(y,a.y+a.top+.35-.844*max(0,hypot(dx,dz)-shoulder));
    // A low bird can sit between the two endpoints even when the eye
    // clears it. Rise before its head reaches the cat's silhouette.
    if(a.wing){
      const rx=a.x-catX,rz=a.z-catZ;
      const across=abs(rx*v-rz*u)/arm,along=(rx*u+rz*v)/arm;
      const miss=hypot(across,along-1.23);
      y=max(y,a.y+a.top+a.wing-1.106*miss);
    }
  }
  return y-4.6*max(0,outside+.44);
}
const lamps=[0,stair.count].flatMap(j=>[stair.inner,stair.outer].map(r=>{
  const [x,y,z]=stairPoint(j,r,1);
  return [x,y+1.25,z];
}));
function guard(x,z,h=0,lens=false){
  const t=theta(z),r=abs(abs(x)-centre(t));
  const pad=lens?.205:.44;
  if(!lens&&abs(x)>7&&z<stair.z&&z>stair.top){
    for(const a of company){
      const v=max(0,abs(x-a.x)-.32);
      if(v*v+(z-a.z)**2<.664**2)return true;
    }
  }
  // The porcelain globes extend above the rail at both landings.
  if(lens&&abs(r-stair.outer)<.64){
    for(const [u,y,v] of lamps)
      if((abs(x)-u)**2+(h-y)**2+(z-v)**2<.415**2)return true;
  }
  if(z<stair.top+pad&&abs(z-stair.top)<pad+.03&&r>stair.outer-pad-.02&&h<level+1.13)return true;
  if(z>=stair.top&&z<=stair.z+pad&&abs(x)>centre(t)+stair.outer-pad&&h<level*t+1.17)return true;
  return z>=stair.top-pad&&z<=stair.z+pad&&abs(r-stair.outer)<pad&&h<level*t+1.17;
}
// The trailing eye sees the physical outline, without the walking
// clearance used by the cat. Keep the solid props opaque on both sides.
export const tableDistance=kind=>({goose:1.29,hen:1.11,dachshund:1.33})[kind]??1.48;
const stand=dancers.map(([x,z,,,yaw,w,long,high])=>({x,z,w,long,high,u:sin(yaw),v:cos(yaw)}));
for(const [x,z,...patrons] of tables){
  stand.push({x,z,w:.735,long:.735,high:1.78,u:0,v:1});
  for(const [angle,kind] of patrons){
    const u=sin(angle),v=cos(angle),d=tableDistance(kind);
    stand.push({x:x+d*u,z:z+d*v,w:kind==='dachshund'?.51:kind==='hen'?.432:.295,long:.736,high:kind==='goose'?1.59:1.95,u,v});
  }
}
export function partnerWall(x,z,h=0,lens=false){
  if(h>2.59||abs(x)>10.34||z< -4.97||z>7.18)return false;
  for(const a of stand){
    const u=x-a.x,v=z-a.z;
    if(h>a.high+.12||abs(u)>2.06||abs(v)>2.06)continue;
    const side=v*a.u-u*a.v,fore=max(0,abs(u*a.u+v*a.v)-a.long+a.w);
    if(side*side+fore*fore<(a.w+(lens?.156:.424))**2)return true;
  }
  return false;
}
function furnishings(x,z,h=0,lens=false){
  const pad=lens?.175:.45;
  if(abs(z-interval.wall)<.51+pad&&abs(x)>interval.gap-pad)return true;
  const front=z-interval.wall,span=x-hall.liftX;
  if(lens){
    if(h<1.21&&hypot(max(0,abs(span)-1.69),front-1.19)<1.004)return true;
    if(h<2.4&&hypot(span+.67,front-1.61)<.59)return true;
    if(h<2&&hypot(span-1.48,front-1.16)<.85)return true;
  }else if(hypot(max(0,abs(span)-1.69),front-1.19)<1.291)return true;
  if(abs(x)<3.48&&z< -4.88&&z> -7.17&&h<level+2.22)return true;
  if(hypot(x-booth[0],z-booth[1]-djOffset)<1.47&&h<level+5.08)return true;
  if(h<level&&z< -4.55&&abs(x)<6.87)return true;
  if(h<1.37&&hypot(abs(x)-6.04,z+4.31)<1.09)return true;
  if(h>1.1&&h<4.34&&hypot(abs(x)-5.66,z+4.18)<1.67)return true;
  if(hypot(abs(x)-4.085,z+6.137)<1.369&&h<level+3.13)return true;
  // The organ rank, the record mechanism and the curving curtain.
  if(z< -10.72+.32*max(0,min(2.77,abs(x)-6.24)))return true;
  if(abs(x)>(lens?14.28:13.91)&&z<8.99)return true;
  if(abs(x)>10&&z< -12.57+4*((abs(x)-4.28)/10.34)**2)return true;
  for(const [a,b,angle,guest] of lounge){
    const u=(x-a)*cos(angle)-(z-b)*sin(angle),v=(z-b)*cos(angle)+(x-a)*sin(angle);
    if(hypot(u-seat.table,v-1.62)<.69+pad&&(!lens||h<1.54))return true;
    if(lens){
      if(abs(u)<2.21&&v> -1.1&&v<.86&&(h<.86||v<-.18&&h<2||abs(u)>1.38&&h<1.54))return true;
      if(guest&&hypot(u-seat.left,v-.278)<.708&&h<3.26)return true;
    }else if(abs(u)<2.39&&v> -1.29&&v<1.08&&(u<=seat.min||u>=seat.max||v<.154))return true;
  }
  return false;
}
export function balustrade(x,z){
  if(abs(x)>hall.half-.88||z<hall.rear+.94||z>hall.front-.81)return true;
  if(abs(x-hall.liftX)<2.184&&z>hall.liftZ-1.87&&
    (abs(x-hall.liftX)>.5||z>hall.liftZ-.62))return true;
  return guard(x,z)||furnishings(x,z,balcony(x,z)+.02);
}
export function boothWall(x,h,z){
  return z>interval.wall-.18&&h>6.71||z<hall.rear+.45||z>hall.front-.42||abs(x)>hall.half-.49||
    h>hall.spring+.49*Math.sqrt(max(0,(hall.half-.54)**2-x*x))||
    abs(x-hall.liftX)<2.1&&z>hall.liftZ-1.51||
    h<balcony(x,z)+.15||guard(x,z,h,true)||furnishings(x,z,h,true)||partnerWall(x,z,h,true);
}
