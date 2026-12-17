import assert from 'node:assert/strict';
import {fieldBlock} from '../src/arcade-plan.js';
import {machine,makeRun,radius,batGap,pawClearance} from '../src/pinball.js?v=75';
const balustrade=(x,z,bats)=>fieldBlock(x,z,0,bats);

const path=makeRun(),length=path.getLength();
assert(path.getPointAt(0).z>4.7&&path.getPointAt(1).z< -2.6);
const heights=path.getSpacedPoints(300).map(p=>p.y);
assert(Math.min(...heights)<-.7&&Math.max(...heights)>6);
function run(rate,multiplier=1){
  const game=machine(path,[]);
  game.stats.multiplier=multiplier;
  const previous=game.balls.map(b=>b.rail);
  const trips=previous.map(()=>0);
  for(let frame=0;frame<180*rate;frame++){
    game.advance(1/rate,Infinity,Infinity,0);
    const queue=[];
    for(const [i,b] of game.balls.entries()){
      assert(Number.isFinite(b.x+b.z+b.rail+b.vx+b.vz));
      if(b.rail>=0){
        assert(b.rail>=previous[i]&&b.rail<=length);
        for(const s of queue)assert(Math.abs(s-b.rail)>2*radius);
        queue.push(b.rail);
      }else{
        assert(Math.abs(b.x)<4.84&&b.z<4.85&&b.z> -5.28);
        if(previous[i]>=0){
          assert(length-previous[i]<.4,'skipped the return');
          trips[i]++;
        }
      }
      previous[i]=b.rail;
    }
  }
  assert(trips.every(n=>n>0),'each ball must complete the run');
  const {rails,fires,hits,bats,pairs}=game.stats;
  assert(rails>5&&fires>5&&hits>0&&bats>0&&pairs>0);
  return game.stats;
}
const stats=run(60);
assert.deepEqual(run(30),stats);
assert.deepEqual(run(60,2),{...stats,points:stats.points*2,multiplier:2},'bonus affects points only');
for(const h of [0,2.46]){
  const m=machine(path,[]),b=m.balls[0];
  Object.assign(b,{x:0,z:0,vx:0,vz:0});
  for(let i=0;i<6;i++)m.advance(1/60,-1+i*.08,0,h);
  assert.equal(m.stats.cat>0,h===0);
  assert.equal(b.vx>2,h===0,'a moving cat transfers momentum only at floor level');
}
// Repeat with an articulated cat instead of the single test sphere.
// A still player must not launch a grazing or slow-moving ball.
const rig=[
  {x:0,z:0,y:.29,r:.111},{x:0,z:-.15,y:.29,r:.115},
  {x:0,z:.15,y:.33,r:.11},{x:0,z:.232,y:.45,r:.106}
];
function contact(x,z,vz,h=0){
  const m=machine(path,[]),b=m.balls[0];
  Object.assign(b,{x,z,vx:0,vz});
  m.advance(1/120,0,0,h,rig.map(p=>({...p,y:p.y+h})));
  return {hits:m.stats.cat,b};
}
assert.equal(contact(.65,0,-1).hits,0,'clear beside the belly');
assert.equal(contact(0,.77,-2).hits,1,'nose at the same distance');
assert.equal(contact(0,.77,-2,1.6).hits,0,'jump over a rolling ball');
assert(Math.abs(contact(0,.764,-.18).b.vz)<.2,'no boost from a still cat');
{
  const m=machine(path,[]),b=m.balls[0],outlet=path.getPointAt(1);
  b.rail=length-1.1;
  for(let i=0;i<20;i++)m.advance(1/60,0,outlet.z+.26,0);
  assert(b.rail<=length-.85&&b.rail>0,'hold behind outlet');
  for(let i=0;i<30;i++)m.advance(1/60,0,0,0);
  assert(b.rail<0,'restart after player moves');
}
// Trigger a full stroke while the avatar stands in its path. Both sides
// must make space without locking out the next stroke.
for(const s of [-1,1]){
  const m=machine(path,[]),bat=m.bats.find(b=>b.side===s);
  const x=s*2.26,z=3.48;
  assert(!balustrade(x,z,m.bats));
  bat.age=0;
  for(let i=0;i<22;i++){
    m.advance(1/120,x,z,0);
    assert(!balustrade(x,z,m.bats));
  }
  assert(bat.angle>-.2);
  bat.age=0;
  for(let i=0;i<17;i++)m.advance(1/120,0,0,0);
  assert(bat.angle<-.39,'release after a blocked stroke');
}
function crowd(rate){
  const m=machine(path,[]),pose=rig.map(p=>({...p}));
  let x=0,z=0,overlap=0,gap=Infinity;
  for(let i=0;i<rate*120;i++){
    const t=i/rate,u=3.99*Math.sin(t*1.08),v=1.9+2.35*Math.sin(t*1.725);
    if(!balustrade(u,v,m.bats)){
      x=u;z=v;
    }
    for(const [j,p] of pose.entries()){p.x=x;p.z=z+rig[j].z;}
    m.advance(1/rate,x,z,0,pose);
    for(const bat of m.bats)gap=Math.min(gap,batGap(x,z,bat.side,bat.angle));
    for(const b of m.balls){
      if(b.rail>=0)continue;
      for(const p of pose)overlap=Math.max(overlap,radius+p.r-Math.hypot(b.x-p.x,b.z-p.z,radius+.033-p.y));
      for(const a of m.balls)if(a!==b&&a.rail<0)overlap=Math.max(overlap,2*radius-Math.hypot(b.x-a.x,b.z-a.z));
      for(const bat of m.bats)overlap=Math.max(overlap,radius-batGap(b.x,b.z,bat.side,bat.angle));
    }
  }
  assert(gap>=pawClearance,'bat entered the player clearance');
  assert(overlap<.005,'unresolved contact '+overlap);
  assert(m.stats.cat>10&&m.stats.rails>5&&m.stats.bats>5);
  return {rate,contacts:m.stats.cat,gap,overlap};
}
console.log('Pinball, 180 seconds autonomous and 120 seconds per visitor rate',stats,
  [15,20,24,30,40,50,60,75,90,120].map(crowd));
