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

// A steady pull invites the camera behind the player. Measure changes
// against a fixed sample so even a slow circle keeps the view steady.
export function followDrag(pad,gap,dt){
  if(!pad.force||pad.freeLook)return 0;
  if(pad.steadyHeading==null||Math.abs(pad.heading-pad.steadyHeading)>.085){
    pad.steadyHeading=pad.heading;
    pad.held=0;
  }
  pad.held+=dt;
  // Leave room to walk or drive straight towards the camera.
  if(pad.held<=.28||Math.abs(gap)>Math.PI*5/6)return 0;
  const t=Math.min(1,(pad.held-.28)/.36);
  const elapsed=dt*t*t*(3-2*t);
  const step=Math.min(1.72*elapsed,Math.abs(gap)*(1-Math.exp(-2.35*elapsed)));
  return Math.sign(gap)*step;
}
