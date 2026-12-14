import assert from 'node:assert/strict';
import {SteeringWheel} from '../src/steering.js?v=33.2';
import {dragGuide,hubOffset} from '../src/hints.js?v=38';

for(const dead of [4,7]){
  for(const sign of [-1,1]){
    const wheel=new SteeringWheel();
    const turn=(deg,r=70,travel=deg)=>{
      const a=sign*deg*Math.PI/180;
      const value=wheel.turn(r*Math.sin(a),-r*Math.cos(a),dead);
      const expected=sign*Math.max(-1,Math.min(1,travel/270));
      assert(Math.abs(value-expected)<1e-6,'angle '+deg+' gave '+value+' expected '+expected);
    };
    for(const a of [0,32,74,165,179,181,220,269,270,310,360,450,550])turn(a);
    turn(540,70,260);
    wheel.center();
    for(const a of [0,82,165,239,270,263,185,173,140,89,31,0,-45,-120,-195])turn(a);
    assert.equal(wheel.turn(0,0,dead),0);
    assert.equal(wheel.turn(0,41,dead),-sign*2/3);
    turn(-185);turn(-200);turn(-190);turn(-145);
    wheel.center();
    turn(90);turn(-90);  // straight across, skipping the centre sample
    turn(-180);
    wheel.center();
    turn(179);turn(184);turn(200);turn(245);turn(257);
    assert.equal(wheel.turn(1,-1,dead),0);
    turn(-42);turn(-60,26);turn(-60,81);
  }
}
const elements=new Map(),classes=new Set();
function element(){
  return {style:{},setAttribute(key,value){this[key]=value;},querySelector(key){
    if(!elements.has(key))elements.set(key,element());
    return elements.get(key);
  }};
}
const pad=element();
pad.classList={add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k)};
const guide=dragGuide(pad);
for(const sign of [-1,1]){
  guide.start({x:200,y:150});
  for(const [angle,colour] of [[90,'rgb(255,237,150)'],[180,'rgb(255,237,150)'],
    [225,'rgb(255,144,103)'],[270,'rgb(255,50,56)']]){
    guide.wheel(sign*angle/270,1,false);
    assert.equal(elements.get('.travel').stroke,colour);
    assert.equal(elements.get('.steering-wheel').style.color,colour);
  }
  guide.wheel(sign,1,false);
  assert.equal(hubOffset,33);
  assert.equal(elements.get('.travel')['stroke-dasharray'],'270 360');
  assert.equal(elements.get('.rim').transform,'rotate('+sign*270+')');
  guide.release();
  let previous=1;
  for(let i=0;i<24;i++){
    const next=sign*guide.recenter(1/60);
    assert(next>=0&&next<=previous);
    previous=next;
  }
  assert.equal(elements.get('.rim').transform,'rotate(0)');
  assert.equal(elements.get('.travel').stroke,'rgb(255,237,150)');
  assert(pad.hidden);
}
console.log('Mouse and touch steering hold both locks, unwind and recenter with the arc.');
