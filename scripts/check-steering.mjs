import assert from 'node:assert/strict';
import {HybridWheel,hubOffset} from '../src/steering.js?v=44';
import {dragGuide} from '../src/hints.js?v=44';
import {DriveDash,holdThrottle} from '../src/dash.js?v=44';

const elements=new Map(),classes=new Set();
function element(){
  return {style:{},setAttribute(key,value){this[key]=value;},querySelector(key){
    if(!elements.has(key))elements.set(key,element());
    return elements.get(key);
  }};
}
const pad=element();
pad.classList={add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k)};
const lateral=dragGuide(pad);
const side=elements.get('.side-travel'),gear=elements.get('.reverse-gear');
for(const sign of [-1,1]){
  lateral.start({x:200,y:150});
  lateral.wheel(0,0,false);
  assert.equal(side.style.visibility,'hidden');
  assert.equal(gear.visibility,'hidden');
  for(const deg of [60,120,210,270]){
    lateral.wheel(sign*deg/270,1,false);
    assert.equal(side.transform,'scale('+sign+' 1)');
    assert.equal(side['stroke-dasharray'],deg+' 360');
    assert.equal(elements.get('.rim').transform,'rotate('+sign*deg+')');
  }
  lateral.wheel(0,.6,true,true);
  assert.equal(gear.visibility,'visible');
  assert.equal(elements.get('.side-guide').transform,'scale(1 -1)');
  lateral.wheel(sign,1,true);
  assert.equal(gear.visibility,'hidden');
  assert.equal(elements.get('.side-guide').transform,'scale(1 1)');
  lateral.release();
  lateral.recenter(.12);
  assert(parseFloat(side['stroke-dasharray'])<270);
  lateral.recenter(.4);
  assert.equal(side.style.visibility,'hidden');
  assert(pad.hidden);
}
for(const touch of [false,true]){
  const scale=touch?.7:1,dead=touch?5:3,span=touch?34:48;
  for(const sign of [-1,1]){
    const wheel=new HybridWheel();
    const move=(x,width=850)=>wheel.drag(scale*x,0,touch,width);
    const grip=t=>move(sign*4*(dead+t*span));
    grip(0);assert.equal(wheel.advance(.05),0);
    move(sign*(touch?117:153));
    assert(Math.abs(wheel.target*270)<90);
    move(sign*(touch?156:204));
    assert(Math.abs(wheel.target*270-sign*120)<1e-6);
    grip(1);assert(Math.abs(wheel.target*270-sign*120)<1e-6);
    const moving=wheel.advance(1/60);
    assert(moving*sign>0&&Math.abs(moving)<Math.abs(wheel.target));
    for(let i=0;i<41;i++)wheel.advance(1/60);
    assert(Math.abs(wheel.value*270-sign*120)<1e-6);
    let angle=120,previous=120;
    for(const step of [1.5,2,2.5,3,3.5]){
      grip(step);
      const next=sign*wheel.target*270;
      assert(next>angle&&next-angle<previous);
      previous=next-angle;angle=next;
    }
    assert.equal(angle,270);
    grip(8);assert.equal(wheel.target,sign);
    wheel.advance(.8);grip(-1);assert.equal(Math.sign(wheel.advance(.12)),-sign);
    move(0,360);
    assert.equal(wheel.advance(.8),0);
    move(sign*162,360);
    assert(Math.abs(wheel.target)<.65);
    move(sign*648,360);
    assert.equal(wheel.target,sign);
    wheel.center();assert.equal(wheel.advance(.1),0);
    const run=fps=>{
      wheel.center();
      for(let i=0;i<fps/10;i++){grip(2);wheel.advance(1/fps);}
      return wheel.value;
    };
    assert(Math.abs(run(30)-run(120))<1e-6);
    const driver=new HybridWheel();
    const drag=(x,y)=>driver.drag(sign*x,y,touch,850);
    const threshold=touch?56:48,slack=touch?12:7;
    const edge=angle=>threshold*Math.tan(angle*Math.PI/180);
    assert(!drag(0,0)&&driver.choosing);
    driver.advance(.16);
    assert(!driver.choosing,'A plain hold should drive forward');
    for(let i=0;i<50;i++){
      driver.advance(.25);
      assert(!drag(i%2?slack:0,i%2?0:-slack));
      assert(!driver.choosing,'Small movements must not interrupt forward motion');
    }
    assert(!drag(0,threshold-1)&&driver.choosing);
    driver.advance(8);
    assert(drag(0,threshold)&&!driver.choosing,'A long hold or slow pull can still reverse');
    assert(drag(0,0)&&drag(0,-100),'Stay in R until release');
    driver.center();
    assert(!drag(0,0)&&!driver.backing,'Each new press starts in D');
    assert(!drag(edge(20.1),threshold)&&!drag(0,120),'No reverse on a diagonal');
    assert(!drag(0,0)&&drag(edge(20),threshold),'Rearm at the grip with a 20 degree tolerance');

    for(const origin of [0,hubOffset]){
      driver.center();
      drag(0,-90);drag(90,-70);drag(120,20);drag(70,83);
      assert(!drag(0,110),'Completing a turn below the hub must not reverse');
      drag(slack/2,origin);
      assert.equal(driver.target,0,'The wheel straightens at the centre');
      driver.advance(.016,80);
      assert(!drag(0,origin+threshold-1));
      assert(drag(0,origin+threshold),'Can shift after accelerating and steering without lifting');
      driver.center();
      drag(-120,0);drag(0,origin);
      assert(!drag(edge(20.1),origin+threshold)&&!drag(0,origin+100));
      drag(0,origin);
      assert(drag(edge(20),origin+threshold));
    }
    // A straight slide and two bends with the same total travel should
    // reach the same angle, including the part that curls under the hub.
    for(const distance of [156,204,280,390]){
      const width=touch?375:1280,straight=new HybridWheel(),length=distance*scale;
      straight.drag(sign*length,0,touch,width);
      for(const radians of [0,Math.PI/2,Math.PI,Math.PI*1.25]){
        const hybrid=new HybridWheel(),reverse=new HybridWheel(),path=[];
        // Select R on a slight diagonal and continue pulling past the
        // threshold, as with a real drag split across several frames.
        const start=touch?56:48;
        for(let y=start;y<=start+40;y+=4){
          assert(reverse.drag(sign*y/4,y,touch,width));
          assert.equal(reverse.target,0);
        }
        const up=(x,y)=>reverse.drag(sign*(start+40)/4+x,start+40-y,touch,width);
        const checkMirror=()=>assert(Math.abs(hybrid.target-reverse.target)<1e-8,
          'Mirrored D and R paths should steer equally');
        let last=0;
        for(let i=0;i<=40;i++){
          const t=i/40,angle=radians*t;
          const x=sign*length*(radians?Math.sin(angle)/radians:t);
          const y=radians?length*(1-Math.cos(angle))/radians:0;
          path.push([x,y]);
          assert(!hybrid.drag(x,y,touch,width));
          assert(up(x,y));checkMirror();
          assert(sign*hybrid.target>=last-.0001);
          last=sign*hybrid.target;
        }
        assert(Math.abs(hybrid.target-straight.target)*270<4);
        const held=hybrid.target;
        for(let i=0;i<80;i++){
          hybrid.drag(...path.at(-1),touch,width);
          assert(up(...path.at(-1)),'Duplicate samples must keep R engaged');
          checkMirror();
        }
        assert.equal(hybrid.target,held);
        for(const [x,y] of path.reverse()){
          assert(!hybrid.drag(x,y,touch,width));
          assert(up(x,y));checkMirror();
          assert(sign*hybrid.target<=last+.0001);
          last=sign*hybrid.target;
        }
        assert.equal(hybrid.target,0);
        assert.equal(reverse.target,0);
        reverse.center();
        assert(!reverse.drag(0,0,touch,width));
        assert.equal(reverse.target,0);
      }
    }
  }
}
const dash=new DriveDash(),reverseWheel=new HybridWheel();
let speed=20;
dash.start(speed,false);
for(let i=0;i<120;i++){
  const backing=reverseWheel.drag(0,80,false,850);
  speed=dash.groundSpeed(speed,dash.advance(1/60,backing?-1:holdThrottle),1/60,backing);
  if(i>12)assert(speed<0);
}
assert(!dash.left&&Math.abs(speed+6)<.01);
const forward=dash.groundSpeed(0,holdThrottle,3,false);
assert(Math.abs(forward+2*speed)<.01,'Reverse is half of a regular forward hold');
for(let i=0;i<60;i++)speed=dash.groundSpeed(speed,0,1/60,false);
assert(Math.abs(speed)<.01);
console.log('Mouse and touch pass slide, curve, return to centre, delayed reverse, 30/120 Hz and D reset.');
