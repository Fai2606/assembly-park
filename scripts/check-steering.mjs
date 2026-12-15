import assert from 'node:assert/strict';
import {HorizontalWheel,HybridWheel,SteeringWheel,steeringMethod} from '../src/steering.js?v=43.6';
import {dragGuide,hubOffset} from '../src/hints.js?v=43.6';
import {DriveDash,holdThrottle} from '../src/dash.js?v=43.6';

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
const guide=dragGuide(pad,'A');
assert(!classes.has('lateral'));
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

assert.equal(steeringMethod,'B');
const lateral=dragGuide(pad);
assert(classes.has('lateral'));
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
const hybridGuide=dragGuide(pad,'C');
hybridGuide.start({x:200,y:150});
hybridGuide.wheel(0,1,false,true);
assert.equal(elements.get('.rim-back').stroke,'none');
assert.equal(gear.transform,'scale(.75)');
assert.equal(gear.querySelector('circle').stroke,'none');
assert.equal(elements.get('.side-guide')['stroke-width'],'8');
assert.equal(elements.get('.side-guide').transform,'scale(1 -1)');
hybridGuide.end();
for(const touch of [false,true]){
  const dead=touch?5:3,span=touch?34:48;
  for(const sign of [-1,1]){
    const wheel=new HorizontalWheel();
    const grip=t=>wheel.aim(sign*4*(dead+t*span),touch,850);
    grip(0);assert.equal(wheel.advance(.05),0);
    wheel.aim(sign*(touch?117:153),touch,850);
    assert(Math.abs(wheel.target*270)<90);
    wheel.aim(sign*(touch?156:204),touch,850);
    assert.equal(wheel.target,sign*120/270);
    grip(1);assert.equal(wheel.target,sign*120/270);
    const moving=wheel.advance(1/60);
    assert(moving*sign>0&&Math.abs(moving)<Math.abs(wheel.target));
    for(let i=0;i<41;i++)wheel.advance(1/60);
    assert.equal(wheel.value,sign*120/270);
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
    wheel.aim(0,touch,360);
    assert.equal(wheel.advance(.8),0);
    wheel.aim(sign*162,touch,360);
    assert(Math.abs(wheel.target)<.65);
    wheel.aim(sign*648,touch,360);
    assert.equal(wheel.target,sign);
    wheel.center();assert.equal(wheel.advance(.1),0);
    const run=fps=>{
      wheel.center();
      for(let i=0;i<fps/10;i++){grip(2);wheel.advance(1/fps);}
      return wheel.value;
    };
    assert(Math.abs(run(30)-run(120))<1e-6);
    const edge=degrees=>100*Math.tan(degrees*Math.PI/180);
    {
      const driver=new HorizontalWheel();
      const drag=(x,y)=>driver.drag(sign*x,y,touch,850);
      assert(!drag(0,0)&&!driver.locked);
      driver.advance(.16);
      assert(driver.locked&&!drag(0,100),'B commits to drive on a stationary hold');
      driver.center(true);
      assert(!drag(0,10)&&!driver.locked);
      assert(!drag(9,13)&&!drag(0,120),'Moving outside the cone prevents a shift');
      assert(!drag(0,0)&&!drag(0,80),'Returning through the start must not rearm');
      driver.center(true);
      assert(!drag(edge(20.1),100)&&!drag(0,110));
      driver.center(true);
      drag(0,10);driver.advance(.2);
      assert(drag(edge(20),100)&&driver.locked);
      assert(drag(204,60)&&sign*driver.target>0,'Reverse can steer outside the cone');
      assert(drag(0,0)&&drag(0,-130),'Pulling up without release stays in reverse');
      driver.center(true);
      assert(drag(0,0)&&!driver.locked);
      assert(drag(9,-13)&&drag(0,-90),'A crooked pull must stay in reverse');
      driver.center(true);
      driver.advance(.18);
      assert(drag(0,-110),'B retains reverse after release');
      driver.center(true);
      assert(!drag(edge(20),-100)&&driver.locked);
      assert(!drag(0,0)&&!drag(0,100),'Drive must stay engaged until release');
      driver.center(true);
      assert(drag(0,touch?22:18),'B still uses the original pull distance');
      driver.center();
      assert(!driver.backing&&!driver.locked);
    }
    {
      const driver=new HybridWheel();
      const drag=(x,y,ms)=>driver.drag(sign*x,y,touch,850,ms===undefined?undefined:ms*.001);
      const threshold=touch?56:48;
      assert(!drag(0,0)&&driver.choosing);
      driver.advance(.16);
      assert(!driver.choosing&&!driver.backing,'A plain hold applies forward power before the reverse window closes');
      driver.advance(.65);
      assert(!driver.choosing&&drag(0,threshold,999),'A pull after a stationary hold still counts at 999 ms');
      driver.center();
      assert(!driver.backing&&!drag(0,0),'The next press always starts in D');
      for(let i=0;i<30;i++)assert(!drag(1,i%2?9:0,i*5),'Jitter cannot build up a reverse stroke');
      driver.advance(.16);
      assert(!driver.choosing&&!driver.backing);
      assert(!drag(0,threshold-1,980),'The old shorter stroke must not reverse');
      assert(!drag(0,threshold,1001)&&driver.locked,'The threshold must be crossed in time');
      driver.center();
      assert(!drag(0,threshold-1,240));
      driver.advance(.88);
      assert(driver.choosing,'An early downward pull has time to finish without a forward lurch');
      assert(drag(0,threshold,1000)&&driver.locked&&!driver.choosing);
      assert(drag(204,60,1120)&&sign*driver.target>0,'Reverse can steer outside the cone');
      assert(drag(0,0,1200)&&drag(0,-130,1400),'Pulling up without release stays in reverse');
      driver.center();
      assert(!driver.backing&&!driver.locked);
      driver.advance(1.01);
      assert(!driver.choosing&&!drag(0,100),'Holding still past the window prevents reverse');
      driver.center();
      driver.advance(.012,1.15);
      assert(!drag(0,120,1150),'Slow rendering does not lengthen the window');
      driver.center();
      assert(!drag(0,10)&&!driver.locked);
      assert(!drag(9,13)&&!drag(0,120),'Moving outside the cone prevents a shift');
      assert(!drag(0,0)&&!drag(0,80),'Returning through the start must not rearm');
      driver.center();
      assert(!drag(edge(20.1),100)&&!drag(0,110));
      driver.center();
      assert(!drag(0,-20)&&!drag(0,100),'A forward stroke commits to D until release');
      driver.center();
      drag(0,10);driver.advance(.2);
      assert(drag(edge(20),100)&&driver.locked,'The cone includes 20 degrees on either side');
      driver.center();
      assert(!drag(0,0)&&drag(0,90),'Reverse requires another downward pull after release');
    }
    // A straight slide and two bends with the same total travel should
    // reach the same angle, including the part that curls under the hub.
    for(const length of [156,204,280,390]){
      const width=touch?375:1280,straight=new HorizontalWheel();
      straight.aim(sign*length,touch,width);
      for(const radians of [0,Math.PI/2,Math.PI,Math.PI*1.25]){
        const hybrid=new HybridWheel(),reverse=new HybridWheel(),path=[];
        // Select R on a slight diagonal and continue pulling past the
        // threshold, as with a real drag split across several frames.
        const start=touch?56:48;
        for(let y=start;y<=start+40;y+=4){
          assert(reverse.drag(sign*y/4,y,touch,width,.6));
          assert.equal(reverse.target,0);
        }
        const up=(x,y)=>reverse.drag(sign*(start+40)/4+x,start+40-y,touch,width,1.2);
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
const dash=new DriveDash('C'),reverseWheel=new HybridWheel();
let speed=20;
dash.start(speed,false);
for(let i=0;i<120;i++){
  const backing=reverseWheel.drag(0,80,false,850);
  speed=dash.groundSpeed(speed,dash.advance(1/60,backing?-1:holdThrottle),1/60,backing);
  if(i>12)assert(speed<0);
}
assert(!dash.left&&Math.abs(speed+6)<.01);
const forward=dash.groundSpeed(0,holdThrottle,3,false);
assert(Math.abs(forward+2*speed)<.01,'C reverse is half of a regular forward hold');
for(let i=0;i<60;i++)speed=dash.groundSpeed(speed,0,1/60,false);
assert(Math.abs(speed)<.01);
console.log('Mouse and touch pass 4x travel, 30/120 Hz tracking, equal-length curves, unwind and mirrored guides. B retains gears. C checks the one-second window and resets to D.');
