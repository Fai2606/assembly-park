import assert from 'node:assert/strict';
import {HybridWheel,hubOffset} from '../src/steering.js?v=49';
import {dragGuide,hintPanel} from '../src/hints.js?v=49';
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
const panel={},hint=hintPanel(panel);
hint('drive',true);
assert.match(panel.textContent,/Pull down past centre for R/);
hint('reverse',true);
assert.match(panel.textContent,/Push up past centre for D/);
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
// Trace the two outside sweeps from the 590 px phone screenshot, relative
// to the press at twelve. Mirror across the wheel and across D/R.
const outsideTurns=[
  [[112,-88],[127,-75],[136,-29],[139,28],[133,84],[121,138],[101,174]],
  [[181,-58],[207,-8],[216,31],[214,66],[198,121],[163,157]]
];
for(const width of [320,375,390,430]){
  for(const sign of [-1,1]){
    const limit=width/3;
    const slider=new HybridWheel();
    const angle=x=>{
      slider.drag(sign*x,0,true,width);
      return sign*slider.target*270;
    };
    assert(angle(14)===0);
    assert.equal(angle(30),20);
    let prior=0;
    for(let x=15;x<limit;x++){
      const deg=angle(x);
      assert(deg>prior&&deg<270);
      prior=deg;
    }
    assert.equal(angle(limit),270);
    assert.equal(angle(limit+30),270);
    assert(angle(0)===0);
    for(const path of outsideTurns)for(const backing of [false,true])for(const samples of [1,2,8,36]){
      const wheel=new HybridWheel();
      const start=backing?70:0;
      assert.equal(wheel.drag(0,start,true,width),backing);
      let x=0,y=0;
      for(const [a,b] of path){
        for(let i=1;i<=samples;i++){
          const px=sign*(x+(a-x)*i/samples)*width/590;
          const py=start+(backing?-1:1)*(y+(b-y)*i/samples)*width/590;
          for(let repeat=0;repeat<2;repeat++){
            assert.equal(wheel.drag(px,py,true,width),backing,'Keep gear on outside sweeps');
            assert(!wheel.pulling,'The turn must not cut power');
          }
          wheel.advance(.016);
        }
        x=a;y=b;
      }
      assert.equal(wheel.target,sign);
      assert.equal(wheel.advance(1),sign);
    }
  }
}
for(const touch of [false,true]){
  const scale=touch?.7:1;
  for(const sign of [-1,1]){
    const wheel=new HybridWheel();
    const move=(x,width=850)=>wheel.drag(sign*x,0,touch,width);
    const first=touch?73:204,limit=touch?144:684;
    move(touch?14:12);assert.equal(wheel.advance(.05),0);
    move(touch?60:153);
    assert(Math.abs(wheel.target*270)<90);
    move(first);
    const expected=wheel.target*270;
    assert(Math.abs(expected-sign*120)<(touch?2:1e-6));
    const moving=wheel.advance(1/60);
    assert(moving*sign>0&&Math.abs(moving)<Math.abs(wheel.target));
    for(let i=0;i<41;i++)wheel.advance(1/60);
    assert(Math.abs(wheel.value*270-expected)<1e-6);
    let angle=Math.abs(expected),previous=120;
    for(let step=1;step<=5;step++){
      move(first+(limit-first)*step/5);
      const next=sign*wheel.target*270;
      assert(next>angle&&next-angle<previous);
      previous=next-angle;angle=next;
    }
    assert.equal(angle,270);
    move(limit*2);assert.equal(wheel.target,sign);
    wheel.advance(.8);move(-first);assert.equal(Math.sign(wheel.advance(.12)),-sign);
    move(0,360);
    assert.equal(wheel.advance(.8),0);
    move(touch?60:162,360);
    assert(Math.abs(wheel.target)<.65);
    move(touch?120:648,360);
    assert.equal(wheel.target,sign);
    wheel.center();assert.equal(wheel.advance(.1),0);
    const run=fps=>{
      wheel.center();
      for(let i=0;i<fps/10;i++){move((first+limit)/2);wheel.advance(1/fps);}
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
    assert(!drag(0,0)&&!drag(0,-100),'Push up for D without lifting');
    assert(!drag(0,0)&&!drag(0,hubOffset),'Returning to the grip and hub must keep D');
    assert(drag(0,hubOffset+8),'Pull past the hub for R without lifting');
    driver.center();
    assert(!drag(0,0)&&!driver.backing,'Each new press starts in D');
    assert(!drag(edge(20.1),threshold)&&!drag(2*edge(20.1),2*threshold),'No reverse on an outward diagonal');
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
      assert(!drag(edge(20.1),origin+threshold)&&!drag(2*edge(20.1),origin+2*threshold));
      drag(0,origin);
      assert(drag(edge(20),origin+threshold));
    }
    // Replay the two phone gestures in both directions. Check both sparse
    // pointer moves and the smaller steps received in coalesced events.
    for(const samples of [1,8,36]){
      const w=new HybridWheel(),width=touch?390:1280;
      let lastX=0,lastY=0,changes=0;
      function trace(x,y,expected){
        const before=changes;
        for(let i=1;i<=samples;i++){
          const px=sign*(lastX+(x-lastX)*i/samples),py=lastY+(y-lastY)*i/samples;
          const gear=w.backing;
          if(w.drag(px,py,touch,width)!==gear)changes++;
          w.advance(.08);
          const held=w.backing;
          assert.equal(w.drag(px,py,touch,width),held,'Repeated pointer sample');
        }
        assert.equal(w.backing,expected,`Expected ${expected?'R':'D'} at ${x},${y} with ${samples} samples`);
        assert(changes-before<=1);
        lastX=x;lastY=y;
      }
      trace(0,0,false);
      trace(112,-32,false);
      trace(112,58,false); // vertical at the side is still steering
      assert(!w.choosing);
      trace(108,68,false); // thumb drift
      w.advance(4);
      trace(88,87,true);   // short inward hook, well short of the hub
      trace(74,122,true);
      trace(74,53,true);   // same protection on the other gear
      trace(51,37,true);   // an inward hook still below the hub must keep R
      trace(0,-12,false);
      trace(0,78,true);
      trace(0,20,false);
      assert.equal(changes,4);
      trace(116,12,false);
      trace(142,94,false); // down and away
      trace(142,101,false);
      trace(142,84,false);
      trace(89,106,false);
      trace(48,125,false);
      trace(-16,182,true); // wide curve crossing the centreline
      trace(-90,203,true);
      trace(-67,175,true);
      trace(0,125,true); // enough distance but still below the hub
      trace(0,20,false);
      assert.equal(changes,6);
      w.center();
      assert(!w.drag(0,0,touch,width)&&!w.target);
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
          assert(!hybrid.pulling&&!reverse.pulling,'Following the rim should not brake');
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
// Long pulls can easily exceed the shift distance while still on the
// original side. A near-centre finger may wander while holding the wheel.
for(const touch of [false,true])for(const reverse of [false,true]){
  for(const samples of [1,3,15,50])for(const drift of [-3,0,3]){
    const w=new HybridWheel(),dir=reverse?-1:1,width=touch?390:1080;
    let y=0,index=0;
    function trace(relative,expected=reverse){
      const end=hubOffset+dir*relative;
      for(let i=1;i<=samples;i++){
        const x=drift*Math.cos(++index*.4);
        const gear=w.drag(x,y+(end-y)*i/samples,touch,width);
        w.advance(1/30);
        assert.equal(gear,i===samples?expected:reverse,'Shift only past the fixed hub and its jitter allowance');
      }
      y=end;
    }
    if(reverse){
      w.drag(0,80,touch,width);
      y=80;
    }
    trace(-210);
    assert.equal(w.easeOff,0);
    trace(-124);
    const eased=w.easeOff;
    assert(eased>0&&eased<1);
    w.advance(5);
    assert(!w.choosing,'Holding a partial return far from the wheel should keep driving');
    trace(-52);
    assert(!w.choosing&&w.easeOff>eased);
    trace(-hubOffset);
    trace(-9);
    assert(w.choosing,'A deliberate partial pull near the hub should brake');
    trace(0);
    for(const off of [2,-1,1,-2,0,2])trace(off);
    assert(w.choosing);
    trace(touch?6:3.5,!reverse);
    assert(!w.choosing&&w.easeOff===0);
    w.center();
    assert(!w.backing&&w.easeOff===0&&!w.braking);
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
assert(!reverseWheel.drag(0,8,false,850));
for(let i=0;i<60;i++)speed=dash.groundSpeed(speed,holdThrottle,1/60,reverseWheel.backing);
assert(speed>11,'Push up to drive forward in the same press');
const forward=dash.groundSpeed(0,holdThrottle,3,false);
assert(Math.abs(forward-2*dash.reverseSpeed)<.01,'Reverse is half of a regular forward hold');
for(let i=0;i<60;i++)speed=dash.groundSpeed(speed,0,1/60,false);
assert(Math.abs(speed)<.01);
console.log('Mouse and touch pass slides, curves, inward hooks, eased returns, hub jitter, D/R changes, 30/120 Hz and D reset.');
