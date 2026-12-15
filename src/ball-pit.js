import {bridgeEnd,bridgeHalf,pitFront,slide,turn} from './routes.js?v=43.6';

const {abs,min,max,cos,sin,sqrt}=Math;
const lo=pitFront+.28,hi=47.51,side=6.97;
const clamp=(v,a,b)=>max(a,min(b,v));
// The trough only reaches into the balls on the last part of its descent.
const throat=Array.from({length:81},(_,i)=>slide((turn-40.41-i*.1)/12.8)[2]);
function bounds(b){
  const r=b.r;
  b.x=clamp(b.x,lo+r,hi-r);b.z=clamp(b.z,-side+r,side-r);
  b.y=max(.21+r,b.y);
  if(b.x<bridgeEnd+r&&abs(b.z)<bridgeHalf+r){
    if(bridgeEnd-b.x<bridgeHalf-abs(b.z))b.x=bridgeEnd+r;
    else b.z=Math.sign(b.z)*(bridgeHalf+r);
  }
  if(b.x>40.41-r){
    const center=throat[max(0,Math.round((b.x-40.41)*10))];
    const dz=b.z-center;
    if(abs(dz)<1.87+r){
      if(b.x-40.41<1.87-abs(dz))b.x=40.41-r;
      else b.z=center+Math.sign(dz||1)*(1.87+r);
    }
    if(b.x>45.87-r&&abs(b.z)<2.56+r)b.z=Math.sign(b.z||1)*(2.56+r);
  }
}

export function ballPit(lite=false){
  const rad=lite?.29:.237,balls=[];
  let seed=272;
  const rng=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let k=0;k<2;k++)for(let j=0; ;j++){
    const x=lo+rad*(1.09+1.9*j+.63*k);
    if(x>hi-rad)break;
    for(let z=-side+rad*(1.1+(j+k)%2);z<side-rad;z+=rad*2.12){
      const b={x:x+rad*(rng()-.5)*.14,y:.21+rad*(1+1.79*k),z:z+rad*(rng()-.5)*.14,
        r:rad*(.947+.082*rng()),tint:Math.floor(8*rng()),vx:0,vy:0,vz:0,ox:0,oy:0,oz:0};
      bounds(b);
      if(abs(b.x-x)+abs(b.z-z)<.16)balls.push(b);
    }
  }
  // Local position-based contacts. The grid is rebuilt in place and the
  // whole pit sleeps between visits. A ball has no assigned resting place.
  const pitch=rad*2.25,stride=40,first=new Int16Array(stride*stride),next=new Int16Array(balls.length);
  function touch(b,x,y,z,r){
    const a=b.x-x,c=b.z-z,d=b.y-y,s=r+b.r,q=a*a+c*c+d*d;
    if(q>=s*s)return;
    const k=s/sqrt(max(.00001,q))-1;
    b.x+=a*k;b.y+=d*k;b.z+=c*k;
  }
  function step(dt,x,z,y,angle){
    const u=-cos(angle),v=sin(angle);
    first.fill(-1);
    for(let i=0;i<balls.length;i++){
      const b=balls[i];
      b.ox=b.x;b.oy=b.y;b.oz=b.z;
      b.x+=b.vx*dt;b.y+=(b.vy-10*dt)*dt;b.z+=b.vz*dt;
      if(abs(b.x-x)<1.92&&abs(b.z-z)<1.92&&y<1.6){
        // Resolve the belly as a capsule and each pair of paws separately.
        const along=clamp((b.x-x)*u+(b.z-z)*v,-.53,.63);
        touch(b,x+u*along,y+.93,z+v*along,.492);
        for(let j=-1;j<=1;j+=2){
          const a=x+j*.53*u,c=z+j*.53*v;
          touch(b,a+.29*v,y+.26,c-.29*u,.153);
          touch(b,a-.29*v,y+.26,c+.29*u,.153);
        }
      }
      const cell=2+Math.floor((b.x-lo)/pitch)+stride*(2+Math.floor((b.z+side)/pitch));
      for(let iz=cell-stride;iz<=cell+stride;iz+=stride){
        for(let k=iz-1;k<=iz+1;k++)for(let j=first[k];j>=0;j=next[j]){
          const a=balls[j],dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;
          const d=dx*dx+dy*dy+dz*dz,r=a.r+b.r;
          if(d>=r*r)continue;
          const q=.492*(r/sqrt(max(.00001,d))-1);
          b.x+=dx*q;b.y+=dy*q;b.z+=dz*q;
          a.x-=dx*q;a.y-=dy*q;a.z-=dz*q;
        }
      }
      next[i]=first[cell];first[cell]=i;
    }
    const friction=Math.exp(-4.8*dt);
    for(const b of balls){
      bounds(b);
      const f=b.y<.225+b.r?.79:friction;
      b.vx=clamp((b.x-b.ox)*f/dt,-4,4);
      b.vz=clamp((b.z-b.oz)*f/dt,-4,4);
      b.vy=clamp((b.y-b.oy)*friction/dt,-5,2.18);
    }
  }
  let lastX=-100,lastZ=0,lastY=0,lastAngle=0,idle=0;
  function update(dt,x,z,y,angle){
    const here=x>33&&x<49&&abs(z)<8&&y<2.1;
    const moved=abs(x-lastX)+abs(z-lastZ)+abs(y-lastY)+abs(angle-lastAngle);
    if(here&&moved>.001)idle=0;
    if(idle>1.23||dt<=0)return false;
    idle+=dt;
    // Sample the moving body on its way down the chute, including slow frames.
    const n=dt>1/35?3:dt>1/54?2:1;
    const span=min(.06,dt);
    for(let i=1;i<=n;i++){
      const k=moved>3?1:i/n;
      step(span/n,lastX+(x-lastX)*k,lastZ+(z-lastZ)*k,lastY+(y-lastY)*k,angle);
    }
    lastX=x;lastZ=z;lastY=y;lastAngle=angle;
    return true;
  }
  return {balls,update};
}
