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

const followDuration=2;
const walkingFollow={
  settle:.2,
  remaining(time,delay){
    const t=Math.max(0,(time-delay)/(followDuration-delay));
    const tail=(1-t)**3;
    return tail*(1+3*t-4*t*t*tail);
  }
};

// Peak speed 0.3 s after the camera starts moving. A direction change
// spends 0.1 s of the same two-second budget waiting for a steady drag.
export const drivingFollow={
  settle:.1,
  remaining(time,delay){
    const rise=.3,fall=followDuration-delay-rise;
    const elapsed=Math.max(0,time-delay);
    // Integrate a cubic speed rise and a smoothstep deceleration.
    // Normalise by their combined area so every turn finishes on target.
    const area=.75*rise+.5*fall;
    if(elapsed<rise){
      const rest=1-elapsed/rise;
      return 1-(elapsed-.25*rise*(1-rest**4))/area;
    }
    return fall*ramp((followDuration-time)/fall)/area;
  }
};

// Measure changes against a fixed sample so even a slow circle keeps
// the view steady. Leave room to move straight towards the camera.
export function followDrag(pad,gap,dt,profile=walkingFollow){
  if(!pad.force||pad.freeLook){
    pad.steadyHeading=null;
    return 0;
  }
  // Catch a circle early, then tolerate small thumb movements on a hold.
  // Keep the same angular rate threshold while waiting for a turn to
  // settle, even with the shorter driving delay.
  const settling=pad.delay>0&&pad.held<=pad.delay;
  const tolerance=pad.delay===0&&pad.held<.12 ? .035 :
    settling ? .085*(pad.delay/.2) : .085;
  if(pad.steadyHeading==null||Math.abs(pad.heading-pad.steadyHeading)>tolerance){
    // Only wait for the heading to settle when steering through a turn.
    pad.delay=pad.steadyHeading==null?0:profile.settle;
    pad.steadyHeading=pad.heading;
    pad.arc=gap;
    pad.held=0;
  }
  // Sample the heading through the rear sector too, so crossing its
  // far edge during a circle doesn't trigger a fresh camera move.
  if(Math.abs(gap)>Math.PI*5/6)return 0;
  const before=pad.held;
  pad.held=Math.min(followDuration,before+dt);
  if(pad.held<=pad.delay)return 0;
  // Dampen tiny course corrections separately, even after the orbit ends.
  const correction=gap-pad.arc*profile.remaining(before,pad.delay);
  return gap-pad.arc*profile.remaining(pad.held,pad.delay)-correction*Math.exp(-2.35*dt);
}
