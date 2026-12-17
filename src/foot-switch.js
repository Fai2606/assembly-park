// Shared by the dry treadles and the latching seabed switches. No scene or DOM required.
import {audio} from './park-sound.js?v=48';

export const contactTime=.1;
// Spend a quarter of the stop under load, then recoil and settle before release.
export function settle(left){
  if(left<=0)return 0;
  const t=Math.max(0,Math.min(1,(1-left/contactTime-.25)/.75));
  return (1-t)**2*(1-3.35*t);
}

// A felted bass stop and a short metal latch, both on the existing bus.
function click(){
  if(audio?.state!=='running')return;
  for(const [start,end,duration,gain,delay] of [[154,57,.119,.124,0],[896,482,.038,.031,.008]]){
    const osc=audio.createOscillator(),env=audio.createGain(),t=audio.currentTime+delay;
    osc.type=delay?'triangle':'sine';
    osc.frequency.setValueAtTime(start,t);
    osc.frequency.exponentialRampToValueAtTime(end,t+duration*.76);
    env.gain.setValueAtTime(0,t);
    env.gain.linearRampToValueAtTime(gain,t+.003);
    env.gain.exponentialRampToValueAtTime(.0001,t+duration);
    osc.connect(env).connect(audio.destination);
    osc.start(t);osc.stop(t+duration+.001);
  }
}

// Contact is made at the rim. Keep the switch down until the trailing
// paws clear it. Running the same quadratic backwards gives a faster
// ease-out on release, even if the visitor turns back mid-stroke.
export function footSwitch(radius,clearance,top,travel,draw){
  let phase=0,held=false,impact=0;
  const plate={
    get value(){return phase*phase;},
    get impact(){return impact;},
    get lit(){return phase===1;},
    get height(){return top-travel*plate.value;},
    support(distance,floor=0){
      // Keep the rise local to the rim. The longer release margin is
      // for trailing feet, not a ramp in front of the switch.
      const t=Math.min(1,Math.max(0,(distance-radius+.09)/.36));
      return floor+(plate.height-floor)*(1-t*t*(3-2*t));
    },
    step(dt,distance){
      held=distance<radius+(held?clearance:0);
      const before=phase;
      phase=Math.min(1,Math.max(0,phase+Math.max(0,dt)/(held?.15:-.10)));
      if(phase>1-1e-8)phase=1;
      if(phase<1e-8)phase=0;
      const hit=before<1&&plate.lit,previous=impact;
      impact=hit?contactTime:held?Math.max(0,impact-dt):0;
      if(hit)click();
      if(before!==phase||impact!==previous)draw?.(plate);
      return hit;
    }
  };
  draw?.(plate);
  return plate;
}
