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

// Steer in screen space. Give each side push one camera arc, measured
// from the stick alone. Chasing the moving world heading would spin the
// camera indefinitely, even with a perfectly stationary thumb.
export function followDrag(pad,dt,profile=walkingFollow){
  const angle=pad.direction;
  if(!pad.force||pad.freeLook||angle==null){
    pad.steadyDirection=null;
    pad.swept=0;
    return 0;
  }
  // Catch a circle early, then tolerate small thumb movements on a hold.
  // Keep the same angular rate threshold while waiting for a turn to
  // settle, even with the shorter driving delay.
  const settling=pad.delay>0&&pad.held<=pad.delay;
  const tolerance=pad.delay===0&&pad.held<.12 ? .035 :
    settling ? .085*(pad.delay/.2) : .085;
  // Keep a small straight-ahead zone for resetting a turn without
  // lifting. Still sample through the rear sector during a circle.
  const sample=Math.abs(angle)<.085?0:angle;
  if(pad.steadyDirection==null||Math.abs(sample-pad.steadyDirection)>tolerance){
    pad.delay=pad.steadyDirection==null?0:profile.settle;
    pad.steadyDirection=sample;
    if(!pad.swept||sample*pad.swept<=0)pad.swept=0;
    pad.arc=Math.sign(sample)*Math.max(0,Math.abs(sample)-Math.abs(pad.swept));
    pad.held=0;
  }
  if(!sample||Math.abs(angle)>Math.PI*5/6||!pad.arc||pad.held>=followDuration)return 0;
  const before=pad.held;
  pad.held=Math.min(followDuration,before+dt);
  if(pad.held<=pad.delay)return 0;
  const pan=pad.arc*(profile.remaining(before,pad.delay)-profile.remaining(pad.held,pad.delay));
  pad.swept+=pan;
  return pan;
}
