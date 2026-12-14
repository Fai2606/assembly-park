// Run with node scripts/check-attractions.mjs [--lite]. Drive the real bear
// controller against the same moving props and clocks that run in the game.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {edge,storey,stops,local} from '../src/decks.js?v=38';
import {hall} from '../src/passage.js?v=36.2';
import {switches} from '../src/routes.js?v=36.2';
import {prismNet} from '../src/trails.js?v=36.2';
import {encore} from '../src/encore.js?v=36.2';
import {bed,pipeIn,period,ramZ,ramHeight,washQueue} from '../src/washline.js?v=36.2';

const paint=new Proxy(function(){return paint;},{
  get(_,key){
    if(key===Symbol.toPrimitive)return ()=>0;
    if(key==='width'||key==='height')return 512;
    return paint;
  }
});
globalThis.document={createElement:()=>({getContext:()=>paint})};
globalThis.Path2D=function(){return paint;};
globalThis.location={search:process.argv.includes('--lite')?'?quality=lite':'?quality=full'};

const {ceilingToys}=await import('../src/pendulums.js?v=38');
const {motorist}=await import('../src/motorist.js?v=38');
const {rinseWorks}=await import('../src/rinse-works.js?v=38');
const {automat,railPoint}=await import('../src/automat.js?v=38');
const {pocketPark}=await import('../src/fairground-model.js?v=38');
const pilot=new T.Group(),cam=new T.PerspectiveCamera(66,1.8,.05,300);
pilot.userData.coat=new T.Color();
const bear=motorist(new T.Group(),pilot),{position:p,userData:data}=bear.root;
const move=(n,pace=0,dt=1/60)=>{for(let i=0;i<n;i++)bear.update(dt,cam,pace,0);};
const near=(a,b,eps=.001)=>assert(Math.abs(a-b)<eps,a+' versus '+b);
const clearView=()=>assert(bear.root.visible&&cam.position.distanceTo(p)>2&&cam.quaternion.toArray().every(Number.isFinite));

// Replay the precise seam at the first sloping pipe and its reflection.
for(const side of [-1,1]){
  const x=46.352304715601825,z=side*11.631371812354946,angle=-side*.02408169787611136;
  const n=15,dt=1/120,d=7.4*dt*(n-(1-Math.exp(-15*n*dt))/Math.expm1(15*dt));
  bear.dismount(0,[edge+x-d*Math.cos(angle),z-d*Math.sin(angle),2,angle,3.16]);
  move(n,1,dt);
  near(local(p)[0],edge+x);near(local(p)[1],z);near(p.y-hall.y-2*storey,3.16);
  clearView();
  move(45,1);const far=local(p)[0];assert(far>edge+x+5);clearView();
  bear.reverseView();move(48);move(24,1);assert(local(p)[0]<far-1);clearView();
}

// The corridor pendant should yield to a passing shoulder, rebound before
// the rail and die down again. The fixed pivot must not slide with the mass.
{
  const room=new T.Group(),advance=ceilingToys(room,(m,x,y,z,r)=>m.box(0xffffff,x,y,z,r,r,r));
  const pendants=room.children.filter(o=>o.name.startsWith('Prism pendulum'));
  assert.equal(pendants.length,10);
  const bob=pendants[8],{x,y,z}=bob.position,len=bob.userData.cordLength,v=new T.Vector3();
  const swing=()=>{v.set(0,-len,0).applyQuaternion(bob.quaternion);return Math.hypot(v.x,v.z);};
  let travel=0;
  for(let i=0;i<88;i++){
    advance(1/60,.13,x-4+i*.103,z+.12,y-3.41,{y:0});
    travel=Math.max(travel,swing());near(v.length(),len);
  }
  assert(travel>.65&&travel+.74<prismNet.lines[3].w);
  for(let i=0;i<630;i++)advance(1/60,.13,0,0,0);
  assert(swing()<.01);near(bob.position.x,x);near(bob.position.z,z);
}
{
  const e=encore(),step=([x,z,h])=>e.contact(-edge-x,z,3,h);
  step(switches[0]);step(switches[0]);assert.equal(e.meter,1);
  e.contact(-edge,0,3,0);assert.equal(e.meter,null);assert.equal(e.mask,0);
  e.contact(-edge-2,0,3,0);assert.equal(e.meter,0);
  switches.forEach(step);assert.equal(e.stage,'lit');assert.equal(e.meter,15);
  e.exit();assert.equal(e.mask,15);assert.equal(e.meter,null);
}

// Use both directions of the common line. All upper mouths return to 01.
for(const name of ['post','post3','post2','post1']){
  bear.dismount(0,stops[name]);
  for(let i=0;i<60&&!bear.inPost;i++)move(1,1);
  assert(bear.inPost,name);
  for(let i=0;i<1200&&bear.inPost;i++){
    const prev=cam.position.clone();bear.jump();move(1,1);
    assert(prev.distanceTo(cam.position)<.35,'Abrupt camera cut at '+name);
  }
  assert(!bear.inTransit);near(p.y-hall.y,name==='post1'?3*storey:0);
  const at=p.clone();move(45,1);assert(p.distanceTo(at)>3&&!bear.inPost);
}

for(const seat of [stops.sofa,stops.loveseat,[-42.1,6,1,Math.PI]]){
  bear.dismount(0,seat);
  let hits=0,old=0;
  for(let i=0;i<198;i++){
    move(1,i<24?1:0);
    if(i>48){clearView();assert(cam.position.distanceTo(p)>8,'Sofa camera jam');}
    if(data.compression>old)hits++;
    old=data.compression;
  }
  assert(hits>=3);
  bear.pad({force:1,heading:seat[3]+Math.PI,freeLook:true});
  move(65);near(p.y-hall.y-storey,.086);
}
{
  for(const side of [-.436,.436]){
    let prev=new T.Vector3(...railPoint(0,side));
    for(let i=1;i<=236;i++){
      const next=new T.Vector3(...railPoint(i/236,side));
      assert(prev.distanceTo(next)<.28,'Crossed rails at the serving hatch');
      prev=next;
    }
  }
  const room=new T.Group(),serve=automat(room);
  const cases=room.getObjectsByProperty('type','Group').filter(o=>o.name.startsWith('Menu case '));
  assert.equal(cases.length,3);
  for(const name of ['burger','sundae','citrus']){
    bear.dismount(0,stops[name]);move(30,1);
    assert.equal(data.order.choice.name,name.toUpperCase());
    const start=p.clone(),plate=room.getObjectByName('Order · '+name.toUpperCase());
    for(let i=0;i<520;i++){
      move(1);serve(data.order);
      assert(cases.every(o=>o.visible&&o.scale.x===1));
      if(i===340)assert(plate.visible&&p.distanceTo(start)>1.9);
    }
    assert(!bear.inTransit&&!plate.visible);near(p.y-hall.y,storey);
  }
}
{
  const room=new T.Group(),run=pocketPark(room);
  const wheel=room.getObjectByName('Midway · wheel'),burst=room.getObjectByName('Midway · fireworks');
  let state;
  for(const [i,name] of ['wheelkey','arcade','fireworks'].entries()){
    bear.dismount(0,stops[name]);
    for(let j=0;j<60;j++){
      move(1,j<25?1:0);const [x,z]=local(p);
      state=run(1/60,j/60+i,x-edge,z,p.y-hall.y-storey);
    }
    assert.equal(state.contacts,i+1);assert(wheel.rotation.z>0);
    assert.equal(burst.visible,i===2);
  }
  assert(state.laps>0);
  for(let i=0;i<260;i++)state=run(.1,3+i*.1,0,0,0);
  assert(!burst.visible&&state.laps>2);
  const still=wheel.rotation.z;
  assert.equal(run(.1,29,10.32,7.531,0).contacts,4);
  assert(wheel.rotation.z>still);
}

// Reserve at every tenth of a second within a full dispatch cycle, with a
// mixture of frame intervals. The whole slot must stay free for the bear.
for(let i=0;i<36;i++){
  const line=washQueue(),dt=[1/120,1/30,.049][i%3];
  line.advance(i/10);const age=line.insert();
  let elapsed=0;
  while(age()<0&&elapsed<period+.1){line.advance(dt);elapsed+=dt;}
  assert(age()>=0&&elapsed<period+dt+.001);
  const previous=Math.min(...line.entries.filter(o=>o.age>=0).map(o=>o.age));
  near(previous-age(),period);
  line.advance(8.13);
  for(const e of line.entries)if(e.age>=0)assert(Math.abs(e.age-age())>=period-1e-6);
}
// A delayed animal still in the throat must hold the gate, even on a beat.
{
  const line=washQueue(),next=line.insert();
  line.entries[0].age=.03;line.advance(1.5);
  assert(next()<0);line.advance(period);assert(next()>=0);
}
{
  const room=new T.Group(),run=rinseWorks(room),lift=room.getObjectByName('Rinse pressure lift');
  const lamps=room.getObjectByName('Rinse dispatch lamps');
  for(const [i,dt] of [1/60,1/30,.047].entries()){
    data.line.advance(i*.77);bear.dismount(0,stops.wash);
    let wait,wet=false,raised=false,down=false,exit=false;
    for(let j=0;j<30/dt;j++){
      move(1,wait?0:1,dt);run(j*dt,data);
      const b=data.bathing;
      if(!b){if(wait){exit=true;break;}continue;}
      wait??=p.clone();
      if(b.waiting){near(p.distanceTo(wait),0);assert.equal(lamps.material.color.getHex(),0xff522e);}
      else if(b.t<2.5)assert.equal(lamps.material.color.getHex(),0x72ffd3);
      if(b.swim>.9)wet=true;
      const d=Math.hypot(b.x-29,b.z-ramZ);
      if(b.t>=7.56&&b.t<pipeIn&&d<3.24){
        near(lift.position.y,b.y);near(p.y-hall.y,b.y);
        if(d>.01)near(lift.position.y,bed);
      }
      if(b.t>10&&b.t<pipeIn){near(lift.position.y,bed+5.14);raised=true;}
      if(b.t>pipeIn&&b.t<12.8){
        near(lift.position.y,ramHeight(b.t));
        if(b.t>11.64){near(lift.position.y,bed);down=true;}
      }
    }
    assert(exit&&wet&&raised&&down&&!bear.inTransit);near(p.y,hall.y);
    const at=p.clone();move(26,1);assert(p.distanceTo(at)>1);
  }
}
console.log('Attractions OK: tube seams, pendulums, Prism reset, post, sofas, menu, miniature park and wash dispatch.');
