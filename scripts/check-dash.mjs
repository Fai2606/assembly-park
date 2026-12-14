import assert from 'node:assert/strict';
import {DriveDash} from '../src/dash.js?v=33.3';

// Use the same substeps as the game on an unobstructed straight.
for(const fps of [30,60,120]){
  const steps=fps*Math.ceil(1/fps/.012),dt=1/steps;
  for(const start of [0,16]){
    const dash=new DriveDash();
    dash.start(start,false);
    let speed=start,distance=0,furthestBack=0,peak=0;
    for(let i=0;i<steps*2;i++){
      speed=dash.groundSpeed(speed,dash.advance(dt,start?1:0),dt,false);
      distance+=speed*dt;
      furthestBack=Math.min(furthestBack,distance);
      peak=Math.max(peak,speed);
      if(start)assert(speed>0,'The running car must never reverse during windup');
    }
    if(!start)assert(furthestBack<-.18&&furthestBack>-.34);
    assert(peak>31&&peak<33);
    assert(Math.abs(distance-(start?42:20))<.5);
    assert.equal(dash.left,0);
    assert.equal(dash.thrust,0);
  }
}

const dash=new DriveDash();
dash.start(0,false);
for(let i=0;i<55;i++)dash.advance(.01,0);
const remaining=dash.left;
dash.start(30,false);
assert(dash.left>remaining);
assert(dash.advance(.01,0)>1,'Additional scroll ticks must not restart windup');
assert.equal(dash.advance(.01,-1),-1);
assert.equal(dash.left,0);
assert.equal(dash.thrust,0);
dash.start(0,true);
for(let i=0;i<60;i++){
  assert(dash.advance(.01,0)>=0);
  assert.equal(dash.load,0);
  assert.equal(dash.thrust,0);
}
assert.equal(dash.left,0);
console.log('Dash distance, windup, extensions, reverse and underwater controls passed.');
