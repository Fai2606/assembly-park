// Integrate a smooth speed ramp at either end of a fixed-distance move.
// The middle stays at cruise speed and the end point is independent of fps.
export function travelFraction(t,start,end){
  if(t<=0)return 0;
  if(t>=1)return 1;
  const area=1-(start+end)*.5;
  if(t<start)return start*ramp(t/start)/area;
  if(t>1-end)return 1-end*ramp((1-t)/end)/area;
  return (t-start*.5)/area;
}

function ramp(t){return t*t*t*(1-.5*t);}

// Follow only the distance actually travelled. The short delay settles
// back to zero when the player stops or runs into an obstacle.
export function followLag(lag,distance,dt){
  if(!dt)return lag;
  const decay=Math.exp(-dt*34);
  return lag*decay+distance*(1-decay)/(dt*34);
}

// Integrate a smooth acceleration once, then keep the same turn rate.
// A steady sideways push reaches 72 degrees/s in 0.7 s. Rear diagonals
// mirror the front ones, with a small straight zone at either pole.
const rise=.7;
function turnTime(t){
  if(t<=0)return 0;
  return t<rise?rise*ramp(t/rise):t-rise*.5;
}
export function followDrag(pad,dt){
  if(!pad.force||pad.freeLook||pad.direction==null){
    pad.steadyDirection=null;
    return 0;
  }
  const angle=pad.direction;
  // Wait for a changing stick to settle so drawing a circle keeps the
  // scene steady. Ignore small changes from a resting thumb.
  const tolerance=pad.held<.12?.045:.085;
  if(pad.steadyDirection==null||Math.abs(angle-pad.steadyDirection)>tolerance){
    pad.held=pad.steadyDirection==null?0:-.15;
    pad.steadyDirection=angle;
  }
  const side=Math.min(Math.abs(angle),Math.PI-Math.abs(angle));
  if(side<.085){pad.held=0;return 0;}
  const before=pad.held;
  pad.held=Math.min(rise,before+dt);
  const elapsed=before===rise?dt:turnTime(before+dt)-turnTime(before);
  return Math.sign(angle)*side*.8*elapsed;
}
