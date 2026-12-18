import {MathUtils} from '../vendor/three.module.min.js';
import {edge,flight,flightAngle,parterres,stairStart,storey,terrace,urns,lampRows,lampColumns} from './decks.js?v=45';
import {inletDistance,linePoint} from './pneumatic.js?v=54';

const {abs,hypot,sin,cos,min,max}=Math,{smoothstep}=MathUtils;

// Each of the three pairs of escalators uses the same 64 tread poses.
// Index them by height so a lens probe only checks neighbouring steps.
const steps=Array.from({length:65},(_,i)=>{
  const [x,y,z]=flight(1,0,i/64),a=flightAngle(i/64);
  return {x,y,z,u:cos(a),v:sin(a)};
});
function escalator(x,y,z){
  if(x<4.5||x>17.32||abs(z-4)>7.35)return false;
  const i=Math.round(y*64/storey);
  for(let j=max(0,i-9);j<=min(64,i+6);j++){
    const a=steps[j],h=y-a.y;
    if(h<-.92||h>1.48)continue;
    const dx=x-a.x,dz=z-a.z;
    if(abs(dx*a.v-dz*a.u)>.56)continue;
    const w=abs(dx*a.u+dz*a.v);
    if(w<1.62&&(w>1.11||h<.31&&h>-.61))return true;
  }
  return false;
}

// The three east intakes use the same rising curve, one storey apart.
// Sample its centre line once and keep the camera outside the hoops.
const intake=[];
function tube(x,y,z){
  if(x>=edge||x< -14||z> -2.2||z< -16||y>11)return false;
  if(!intake.length){
    const start=inletDistance(1,true),end=inletDistance(1);
    for(let d=start;d<end;d+=.76){
      const p=linePoint(d,1,undefined,true);
      p.y-=storey;intake.push(p);
    }
  }
  for(const p of intake)if(abs(x-p.x)<1.82&&(x-p.x)**2+(y-p.y)**2+(z-p.z)**2<3.3)return true;
  return false;
}

// Shapes above the walking footprints. Keep these checks local to the
// free lens so controls, picking, carried rides and the R88 shot agree.
export function overhang(u,v,h,level){
  if(level&&tube(u,h,v))return true;
  if(level<3&&escalator(abs(u),h,v)||level>0&&h<1.48&&escalator(abs(u),h+storey,v))return true;
  if(!level&&u>edge&&h>1&&h<4.5&&hypot(abs(u-edge-19)-12,v+12)<2.18)return true;
  if(level===1&&u>edge){
    // Pocket park coordinates. The wheel hub, model village and railway
    // vault all stand proud of the low table used by the paw collision.
    const x=u-edge-17.5,z=v+2.174;
    if(abs(z+2.91)<.78&&hypot(x+5.68,h-4.998)<3.44)return true;
    if(abs(x)<9.78&&abs(z)<5.77&&h<3.26)return true;
    if(abs(x+4.91)<2.76&&abs(z-4.48)<1.7&&h<4.44)return true;
    // The striped canvas above the penny machines.
    if(abs(x+.5)<4.68&&v< -13.48&&h>3.39&&h<5.79)return true;
  }
  if(level===2&&u< -edge){
    if(h>4.47){
      for(const [a,y] of lampRows){
        const r=(abs(v)-a)**2+(y-h)**2;
        if(r<1)for(const x of lampColumns)if(r+(u+edge+x)**2<1.08)return true;
      }
    }
    for(const [x,z] of urns){
      const r=(-u-edge-x)**2+(v-z)**2;
      if(r>2.22)continue;
      const y=h-(x<stairStart?0:terrace);
      if(r+(y-2.21)**2<1.15||r+(y-3.63)**2<2.22)return true;
    }
  }
  return false;
}

// Flowers bend out of the way next to the player. Farther along the
// boom, aim just above the open corollas, feathering the edges of a bed.
// The estimates include the petal cup and the taller interior planting.
const blooms=[2.02,1.72,1.97,2.56,2.43,2.04];
export function gardenEye(x,z,h,u,v){
  const d=hypot(u,v);
  if(d<.2)return 0;
  let slope=0;
  for(const bed of parterres){
    const inside=min(bed.w*.5-abs(x-bed.x),bed.d*.5-abs(z-bed.z));
    slope=max(slope,.83*smoothstep(inside,-.72,.66));
  }
  for(let t=1.53;t<d;t+=.73){
    const a=x+u*t/d,b=z+v*t/d;
    for(const bed of parterres){
      const margin=min(bed.w*.5-abs(a-bed.x),bed.d*.5-abs(b-bed.z));
      if(margin<-.39)continue;
      const top=(bed.x<stairStart?0:terrace)+blooms[bed.species];
      slope=max(slope,smoothstep(margin,-.39,.61)*(top+.51-h)/max(1.88,t));
    }
  }
  return min(.83,slope)*d;
}
