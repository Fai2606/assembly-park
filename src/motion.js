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

// The 2.5 seconds include the initial pause. The remaining arc starts
// at rest and reaches zero with both zero velocity and zero acceleration.
const followDelay=.28,followDuration=2.5;
function remainingArc(time){
  const t=Math.max(0,(time-followDelay)/(followDuration-followDelay));
  return (1-t)**3*(1+3*t+2*t*t);
}

// Measure changes against a fixed sample so even a slow circle keeps
// the view steady. Leave room to move straight towards the camera.
export function followDrag(pad,gap,dt){
  if(!pad.force||pad.freeLook||Math.abs(gap)>Math.PI*5/6){
    pad.steadyHeading=null;
    return 0;
  }
  if(pad.steadyHeading==null||Math.abs(pad.heading-pad.steadyHeading)>.085){
    pad.steadyHeading=pad.heading;
    pad.arc=gap;
    pad.held=0;
  }
  const before=pad.held;
  pad.held=Math.min(followDuration,before+dt);
  if(pad.held<=followDelay)return 0;
  // Dampen tiny course corrections separately, even after the orbit ends.
  const correction=gap-pad.arc*remainingArc(before);
  return gap-pad.arc*remainingArc(pad.held)-correction*Math.exp(-2.35*dt);
}
