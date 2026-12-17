// Run from the park folder with node scripts/check-cat-gaze.mjs [--lite].
// Static input tests use the actual texture UVs, lids, ear shells and hats.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
const paint=new Proxy(function(){return paint;},{get:(_,k)=>k===Symbol.toPrimitive?()=>0:paint});
globalThis.document={createElement:()=>({getContext:()=>paint})};
globalThis.location={search:process.argv.includes('--lite')?'?quality=lite':'?quality=full'};
globalThis.Path2D=function(){return paint};
globalThis.matchMedia=()=>({matches:false});
const {playableCat}=await import('../src/bobtail.js');
const {catAttention}=await import('../src/cat-attention.js');
const {catEye}=await import('../src/kittens.js?v=57');
const {wardrobe}=await import('../src/wardrobe.js?v=56');
const {mobile,packSurface}=await import('../src/mobile.js?v=43.6');
const {abs,hypot,sin,cos}=Math;

// Read the centre of each round pupil by reversing its real material UV.
// Aperture coordinates are local to each cheek, with mirrored horizontal U.
function pupils(cat){
  const {position:p,uv}=cat.eyes.children[0].geometry.attributes;
  const half=p.count/2;
  return [-1,1].map((s,i)=>{
    const k=i*half+Math.round(half/2);
    return [s*(.5-uv.getX(k))/.4,p.getY(k)/catEye.radius+(.5-uv.getY(k))/.4];
  });
}
function run(build,hz){
  const scene=new T.Scene(),park=new T.Group(),root=new T.Group();
  park.name='Parade scenery';scene.add(park,root);
  const cat=playableCat(root,build);
  if(mobile)cat.root.traverse(o=>{if(o.geometry)packSurface(o.geometry);});
  const other=new T.Group(),bird=new T.Group();
  other.userData.animal=bird.userData.animal=true;
  other.position.set(-1.2,.42,2.4);other.visible=false;park.add(other,bird);
  let wall=false;
  const scan=catAttention(scene,{shops:[],cameraBlocked:()=>wall});
  const dt=1/hz,origin=cat.head.getWorldPosition(new T.Vector3());
  const eye=cat.eyes.children[0].geometry;
  const home=eye.attributes.uv.array.slice();
  const skin=cat.head.children.at(-1),bare=skin.geometry;
  const tip=bare.attributes.position;
  const high=[-1,1].map(side=>{
    let best=0;
    for(let i=0;i<tip.count;i++)if(side*tip.getX(i)>0&&tip.getY(i)>tip.getY(best))best=i;
    return best;
  });
  const rest=high.map(i=>new T.Vector3().fromBufferAttribute(tip,i));
  let t=0,firstEye=0,firstTurn=0,lock=0,error=0,furthest=0,peak=0;
  const ear=[{motion:0,peak:0},{motion:0,peak:0}];
  function tick(on=true,road=0){
    t+=dt;
    const q=scan.update(cat,dt,t>4?1:0,t<2?.6:0,road,null,on);
    cat.blink(t,q.focus,q.eyeX,q.eyeY);
    return q;
  }
  for(let j=0;j<hz*16;j++){
    const a=1.118+.045*sin(t*1.6);
    bird.position.set(5*sin(a),origin.y-.64+.4*sin(t*.6),origin.z+5*cos(a));
    if(j===2*hz)other.visible=true;
    const g=tick(),points=pupils(cat);
    const centre=(points[0][0]+points[1][0])/2;
    if(!firstEye&&centre>.11)firstEye=t;
    if(!firstTurn&&g.yaw>.025)firstTurn=t;
    if(t>1.5){
      assert(g.focus>.999&&g.yaw>1&&centre>.09,'lost the original moving animal');
      lock+=dt;error=Math.max(error,abs(g.yaw-a));
    }
    for(const pair of points)furthest=Math.max(furthest,hypot(...pair));
    peak=Math.max(peak,g.yaw);
    high.forEach((idx,i)=>{
      const delta=new T.Vector3().fromBufferAttribute(tip,idx).distanceTo(rest[i]);
      ear[i].peak=Math.max(ear[i].peak,delta);
      if(delta>.004)ear[i].motion+=dt;
    });
  }
  assert(firstEye&&firstEye<firstTurn&&error<.035&&peak>Math.PI/3);
  assert(furthest+catEye.pupil<.96);
  assert(ear.every(o=>o.motion>1.75&&o.peak>.03),JSON.stringify(ear));
  wall=true;
  for(let j=0;j<hz*2;j++)tick();
  assert(tick().focus===0,'tracking through wall');
  other.visible=wall=false;
  for(let j=0;j<hz*2;j++)tick();
  assert(tick().focus>.9);
  for(let j=0;j<hz*2;j++)tick(true,1);
  assert(tick(true,1).focus===0,'crossing while watching wildlife');
  bird.position.z=-6;
  for(let j=0;j<hz*2;j++)tick();
  assert.equal(tick().focus,0);
  assert.equal(tick(false).yaw,0);
  cat.lids(0);assert.deepEqual(eye.attributes.uv.array,home);
  for(const hat of [0,4,7]){
    const clothes=wardrobe();clothes.wear(cat,1,hat);
    assert(cat.ears.covered&&skin.geometry.index.count<bare.index.count);
    const covered=skin.geometry.attributes.position.array.slice();
    for(let j=0;j<4*hz;j++)tick();
    assert.deepEqual(skin.geometry.attributes.position.array,covered);
    clothes.clear();
    assert(!cat.ears.covered&&skin.geometry===bare);
  }
  return {cat:cat.root.name,hz,firstEye,firstTurn,lock,error,peak,furthest,ear};
}
const rows=[];
for(let i=0;i<5;i++)for(const hz of [15,30,60])rows.push(run(i,hz));
console.log(JSON.stringify({mobile,rows},null,1));