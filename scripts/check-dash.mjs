import assert from 'node:assert/strict';
import {DriveDash} from '../src/dash.js?v=43.6';

// Use the same substeps as the game on an unobstructed straight.
for(const method of ['A','B','C']){
  const car=new DriveDash(method);
  const reverse=car.groundSpeed(0,-1,2,true);
  assert(Math.abs(reverse+(method==='C'?6:10))<.001);
  assert(Math.abs(car.groundSpeed(0,1,3,false)-20)<.001);
}
for(const fps of [30,60,120]){
  const steps=fps*Math.ceil(1/fps/.012),dt=1/steps;
  for(const method of ['B','C'])for(const start of [0,20]){
    const dash=new DriveDash(method);
    dash.start(start,false);
    assert.equal(dash.left,1.78);
    let speed=start,distance=0,furthestBack=0,peak=0;
    for(let i=0;i<steps*3;i++){
      speed=dash.groundSpeed(speed,dash.advance(dt,start?1:0),dt,false);
      distance+=speed*dt;
      furthestBack=Math.min(furthestBack,distance);
      peak=Math.max(peak,speed);
      if(start)assert(speed>0,'The running car must never reverse during windup');
    }
    if(!start)assert(furthestBack<-.18&&furthestBack>-.34);
    assert(peak>40&&peak<41);
    assert(Math.abs(distance-(start?90.73:61.02))<.5);
    assert.equal(dash.left,0);
    assert.equal(dash.thrust,0);
  }
}

const dash=new DriveDash();
dash.start(0,false);
for(let i=0;i<113;i++)dash.advance(.01,0);
const remaining=dash.left;
dash.start(30,false);
assert(dash.left>remaining);
assert(dash.advance(.01,0)>1,'Additional scroll ticks must not restart windup');
assert.equal(dash.advance(.01,-1),-1);
assert.equal(dash.left,0);
assert.equal(dash.thrust,0);
dash.start(0,true);
assert.equal(dash.left,1.2);
for(let i=0;i<120;i++){
  assert(dash.advance(.01,0)>=0);
  assert.equal(dash.load,0);
  assert.equal(dash.thrust,0);
}
assert.equal(dash.left,0);
console.log('Dash distance, windup, extensions, reverse and underwater controls passed.');
