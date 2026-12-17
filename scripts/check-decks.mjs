// Run with node scripts/check-decks.mjs. Check floor connectivity,
// including both ways across each bridge and the exit from each moving stair.
import {playNet,prismNet} from '../src/trails.js?v=43.6';
import assert from 'node:assert/strict';
import {levels,bridges,local,ports,edge,surface,inSpace,flight,landingAt,solid,stops,storey} from '../src/decks.js?v=45';

const cell=(x,z)=>Math.round(x*2)*256+Math.round(z*2);
function explore(level){
  const queue=level ? [[-19,1.5]] : [[2.5,20]];
  const parked=(u,v)=>!level&&Math.abs(u)<1.79&&Math.abs(v-19.8)<2.5;
  assert(!parked(...queue[0])&&!solid(...queue[0],level,.53),'Blocked starting position');
  const visited=new Set([cell(...queue[0])]);
  for(const [x,z] of queue){
    for(const [u,v] of [[x+.5,z],[x-.5,z],[x,z+.5],[x,z-.5]]){
      if(visited.has(cell(u,v))||solid(u,v,level,.53))continue;
      if(parked(u,v))continue;
      visited.add(cell(u,v));
      queue.push([u,v]);
    }
  }
  for(const [name,[x,z,l,,h=0]] of Object.entries(stops)){
    if(l!==level)continue;
    // Raised stops have a second surface at the same x,z. Walk their
    // actual paths below instead of flattening them into the flood fill.
    assert(!solid(x,z,l,.53,0,h)&&(h>0||visited.has(cell(x,z))),name+' is inaccessible');
  }
  for(const side of [-1,1])for(const dir of [-1,1]){
    const z=dir===1?ports[1]:ports[0];
    const dest=level+dir;
    if(dest<0||dest>=levels){
      assert.equal(landingAt(side*19,z,level),0);
      continue;
    }
    const [x,y,v]=flight(side,Math.min(level,dest),dir===1?0:1);
    const exit=x+side*2.6;
    assert.equal(y,storey*level);
    assert.equal(landingAt(x,v,level),dir);
    assert(!solid(exit,v,level,.53)&&visited.has(cell(exit,v)),
      'No way to stair on deck '+(level+1)+' at '+exit+','+v);
  }
}
for(let l=0;l<levels;l++)explore(l);
console.log('All '+Object.keys(stops).length+' stops and both staircases are connected.');

// Use the real walking controller. Only texture painting needs a canvas.
const paint=new Proxy({},{get:()=>()=>{}});
globalThis.location={search:process.argv.includes('--lite')?'?quality=lite':'?quality=full'};
globalThis.document={createElement:()=>({getContext:()=>paint})};
const T=await import('../vendor/three.module.min.js');
const {motorist}=await import('../src/motorist.js?v=45');
const {hall,bayZ}=await import('../src/passage.js?v=45');
const car=new T.Group(),pilot=new T.Group(),cam=new T.PerspectiveCamera();
car.position.set(hall.x+bayZ,hall.y,hall.z);
car.rotation.y=Math.PI/2;pilot.userData.coat=new T.Color();
const bear=motorist(car,pilot),p=bear.root.position;
function move(n,pace=1){
  for(let i=0;i<n;i++)bear.update(1/60,cam,pace,0);
  return local(p);
}
for(const side of [-1,1]){
  for(const z of [-5.6,-1.25]){
    bear.dismount(0,[side*5,z,0,side>0?0:Math.PI]);
    assert(side*move(168)[0]>20,'Blocked at the directory');
  }
  for(let l=0;l<levels;l++){
    const a=side>0?Math.PI:0;
    if(l){
      bear.dismount(0,[side*19,bridges[l],l,a]);
      assert(side*move(318)[0]<-19,'Bridge '+l);
    }
    for(const d of [-1,1]){
      if(l+d<0||l+d>=levels)continue;
      bear.dismount(0,[side*19,d>0?ports[1]:ports[0],l,a]);
      move(24);assert(bear.root.userData.ride);
      move(354,0);
      assert(!bear.root.userData.ride&&Math.abs(p.y-hall.y-storey*(l+d))<1e-5,'Landing '+l);
    }
  }
}
// Try to put the lens through the rotating liner from both directions,
// then tilt to look up through every section of the playhouse.
for(const pan of [0,Math.PI/2,-Math.PI/2]){
  bear.dismount(0,[0,bridges[3],3,0]);
  bear.pan(pan,pan?0:-1);
  move(12,0);
  assert(Math.hypot(cam.position.x-hall.x-bridges[3],cam.position.y-hall.y-3*storey-2.04)<2.61,
    'Camera escaped the revolving drum');
}
for(const {frames} of playNet.lines){
  const {x,y,z,angle}=frames[Math.floor(frames.length/2)];
  bear.dismount(0,[edge+x,z,2,angle,y]);
  bear.pan(0,-1);
  move(12,0);
  const [u,v]=local(cam.position);
  assert(cam.position.y-hall.y-2*storey<playNet.height(u-edge,v,y,true)+.06,'Camera above tube '+[x,y,z,u-edge,v,cam.position.y-hall.y-2*storey,playNet.height(u-edge,v,y,true)]);
}
bear.dismount(0,stops.garden);
assert(move(202)[0]<-46,'Garden axial route blocked');
assert(!inSpace(-27,0,3));
function walkTo(x,z,comment,side=1){
  for(let i=0;i<260;i++){
    const [u,v]=local(p),r=Math.hypot(side*(edge+x)-u,z-v);
    if(bear.root.userData.prize.busy)return;
    if(r<.13){bear.halt();return;}
    bear.pad({force:1,freeLook:true,heading:Math.atan2(z-v,side*(edge+x)-u)});move(1,0);
  }
  assert.fail(comment+' blocked heading to '+[x,z]+' at '+[side*local(p)[0]-edge,local(p)[1],p.y-hall.y]);
}
function follow(net,steps,side=1){
  for(const index of steps){
    const line=net.lines[Math.abs(index)],points=[net.rooms[line.a],...line.frames,net.rooms[line.b]];
    if(index<0)points.reverse();
    for(const [k,{x,z}] of points.entries()){
      if(k%4===0||k===points.length-1)walkTo(x,z,'Link '+index,side);
    }
  }
}
bear.dismount(0,stops.bloom);
walkTo(15.97,4,'Walk into flower bed',-1);
assert(Math.abs(p.y-hall.y-2*storey-.954)<.02);
walkTo(15.97,-4,'Cross both beds',-1);
assert(Math.abs(p.y-hall.y-2*storey-.954)<.02);
for(const side of [-1,1]){
  const z=11.245*side;
  bear.dismount(0,[edge+30,z,2,0]);
  walkTo(43,z,'Playhouse');
  follow(playNet,side<0?[0,4,9,11,13]:[1,5,10,12,13]);
  walkTo(57,0,'Loft');
  assert(Math.abs(p.y-hall.y-2*storey-6.55)<.01);
  bear.pad({force:1,freeLook:true,heading:Math.PI});move(22,0);
  assert(bear.root.userData.sliding,'Did not board slide');
  for(let i=0;i<181;i++){
    const previous=p.y;
    move(1,0);
    const floor=hall.y+2*storey;
    assert(p.y>=floor+.2&&p.y<floor+6.56&&Math.abs(previous-p.y)<.2,'Slide height '+(p.y-floor));
    assert(cam.position.y>floor&&cam.position.y<floor+storey,'Camera outside playhouse');
    if(i===146)assert(bear.root.userData.splash>.4);
  }
  assert(!bear.root.userData.sliding);
  assert(Math.abs(local(p)[0]-edge-38.08)<.08,'Missed pool');
  walkTo(33.1,0,'Exit from pool');
}
bear.dismount(0,stops.maze);
follow(playNet,[0,2,6,-8,-5,-3,6,-7,9,11,13]);
bear.dismount(0,stops.prism);
follow(prismNet,[0,1,2,-11,12],-1);
walkTo(53,-10,'Prism ramp exit',-1);
walkTo(53,-6,'Prism underpass',-1);
assert(Math.abs(p.y-hall.y-3*storey)<.01);
bear.root.userData.prize.exit();
bear.dismount(0,stops.prism);
follow(prismNet,[0,1,2,3,4,5],-1);
const prize=bear.root.userData.prize;
assert.notEqual(prize.mask,15,'one side alone should not complete Prism');
follow(prismNet,[6,7,8,10],-1);
assert.equal(prize.mask,15);
assert.equal(prize.stage,'lit');assert.equal(prize.meter,15);
move(70,0);assert.equal(prize.stage,'reveal');
move(270,0);
assert.equal(prize.stage,'ready');
follow(prismNet,[11,-2,-1,13,14,-14,-13,9],-1);
walkTo(16,12.48,'End of ramp',-1);
assert(Math.abs(p.y-hall.y-3*storey)<.01);
bear.dismount(0,stops.spiral);
for(let i=0;i<55&&!bear.inTransit;i++)move(1,1);
assert(bear.inTransit&&!bear.inPost,'enter the corkscrew');
move(330,0);assert(!bear.inTransit);
assert(Math.abs(p.y-hall.y-3*storey)<.1&&Math.abs(local(p)[1]+13.68)<.1);
move(48,1);assert(bear.inPost,'walk straight into the return line');
bear.dismount(0,stops.atrium);
move(90);assert.equal(prize.stage,'up');move(380,0);assert.equal(prize.stage,'show');
move(446,0);assert.equal(prize.stage,'show');move(38,0);assert.equal(prize.stage,'down');
move(330,0);assert.equal(prize.stage,'done');
assert(Math.hypot(...local(p))<.2&&p.y-hall.y<.13);
console.log('Playhouse branches, crossover, slide, splash, pool exit, elevated Prism circuits and lobby lift passed.');
for(const name of ['orbit']){
  bear.dismount(0,stops[name]);move(100);
  assert(p.y>hall.y+3*storey+1,'No zero gravity in '+name);
}
bear.dismount(0,[28,-6.8,2,0]);move(28,0);
assert(p.y>hall.y+2*storey+3,'Pad did not launch the bear');
{
  const x=0;
  car.position.z=hall.z-x;
  assert(bear.dismount(-Math.PI/2)&&bear.action==='Get in');
}
console.log('Walked past both directory edges, crossed all bridges, rode 12 flights, crossed the garden and checked floating, bouncing and dismounting.');
