// node scripts/check-ramp.mjs
import assert from 'node:assert/strict';
import {dry,coil,landing,end,sample,widthAt,onRamp,rollRamp,parked,bayZ,aperture,hatch,hall} from '../src/passage.js?v=36.2';
const {abs,sin,cos,PI}=Math;
for(let s=dry;s<=end;s+=.11){
  const q=sample(s);
  for(const d of [-4,0,4]){
    const {s:t,shift}=onRamp(q.x+d*cos(q.yaw),q.z+d*sin(q.yaw),s);
    assert(abs(t-s)<1e-8&&abs(d-shift)<1e-8,'Changed decks at '+s);
  }
}
for(const direction of [-1,1]){
  const start=direction>0?dry:end;
  const r={s:start,heading:sample(start).yaw+(direction>0?0:PI),shift:0};
  for(let i=0;i<6400;i++){
    const prev=r.s;
    // A virtual driver aims at the road just ahead. No help from the road.
    const q=sample(prev+direction*3.5);
    const yaw=q.yaw+(direction>0?0:PI)-direction*r.shift*.12;
    const steer=Math.max(-1,Math.min(1,sin(yaw-r.heading)*1.65));
    rollRamp(r,1/120,steer,13);
    assert(direction*(r.s-prev)>0&&abs(r.shift)<widthAt(r.s)-1.2);
    if(r.s>end||r.s<dry)break;
  }
  assert(direction>0?r.s>end:r.s<dry);
}
const free={s:coil+40,heading:sample(coil+40).yaw,shift:0};
const yaw=free.heading;
for(let i=0;i<60;i++)rollRamp(free,1/120,0,10);
assert.equal(free.heading,yaw);
assert(free.shift<-.4,'Course was auto-corrected');
for(let i=0;i<180&&!free.recoil;i++)rollRamp(free,1/120,0,10);
assert(free.recoil&&free.heading===yaw,'Rail changed steering');
for(const dir of [0,PI])for(const speed of [10,-10]){
  const r={s:coil+40,heading:yaw+dir+1.12,shift:0};
  for(let i=0;i<300&&!r.recoil;i++)rollRamp(r,1/120,0,speed);
  assert(r.recoil&&r.heading===yaw+dir+1.12,'Steering changed on impact');
}
const turn={s:dry+8,heading:PI/2,shift:-2.2};
for(let i=0;i<156;i++)rollRamp(turn,1/120,1,5);
assert(cos(turn.heading-PI/2)<-.99&&!turn.recoil);
const prev=turn.s;
rollRamp(turn,1/60,0,5);assert(turn.s<prev);
rollRamp(turn,1/60,0,-8);assert(turn.s>prev);
assert.equal(hatch.x+sample(end).x,hall.x+30);
assert.equal(hatch.z+sample(end).z,hall.z);
assert.equal(aperture(22),0);assert.equal(aperture(-14),0);
for(let d=-6;d<=6;d+=.25)assert.equal(aperture(d),1);
{
  const x=0;
  assert(parked(x,bayZ,PI/2)&&parked(x,bayZ,-PI/2));
  assert(!parked(x+2,bayZ,PI/2)&&!parked(x,bayZ+2,PI/2)&&!parked(x,bayZ,0));
}
console.log('Ramp ascent and descent, free steering, U-turn, reverse, rail, gate and single bay passed.');
