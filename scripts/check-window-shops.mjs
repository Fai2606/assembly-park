import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
const lite=process.argv.includes('--lite');
const paint=new Proxy(function(){return paint;},{get(_,k){return k===Symbol.toPrimitive?()=>0:paint;}});
globalThis.document={createElement:()=>({getContext:()=>paint})};
globalThis.location={search:'?quality='+(lite?'lite':'full')};
globalThis.Path2D=function(){return paint;};globalThis.matchMedia=()=>({matches:lite});
const {buildParade}=await import('../src/parade.js?v=57');
const {createCat}=await import('../src/cat.js?v=57');
const scene=new T.Scene(),{terrain}=buildParade(scene,[],[],{value:0});
const player=createCat(scene,terrain,new T.Group()),eye=new T.PerspectiveCamera(75,lite?.54:1.6,.06,800);
player.change('calico');player.active(true);
const hz=lite?30:60;
function run(n=1,go=0){
  for(let i=0;i<n;i++){
    eye.fov=75;player.update(1/hz,eye,go,0,0);player.updateShops(1/hz,eye,true);eye.updateMatrixWorld();
    assert.ok(player.position.toArray().every(Number.isFinite));
  }
}
const shops=terrain.shops.filter(g=>g.glazing?.compact);

// In-room visits use the actual streamed builders, cat steering, switch
// dynamics, joint poses and contacts. Rendered clears are checked separately.
assert.deepEqual(shops.map(s=>s.parlour).sort(),
  ['carpet','cheese','china','fans','fruit','lamps','lost','planets','salon','typewriter']);
function enter(id){
  player.visit(id);run(hz);
  const room=scene.getObjectByName(id);
  assert.ok(room,id);
  room.updateWorldMatrix(true,true);
  return room;
}
const local=(room,p=player.position)=>room.worldToLocal(p.clone());
function tap(room,x,z,y=.231){
  const uv=room.localToWorld(new T.Vector3(x,y,z)).project(eye);
  player.pick(eye,uv.x,uv.y);
}
function simulate(seconds,inspect){
  for(let j=0;j<Math.round(hz*seconds);j++){
    run(1);inspect(j/hz);
  }
}
function finite(room){
  room.updateWorldMatrix(true,true);
  room.traverse(node=>{
    assert(node.matrixWorld.elements.every(Number.isFinite),node.name);
    if(!node.geometry)return;
    const v=node.geometry.attributes.position;
    assert.ok(v.array.every(Number.isFinite),node.name);
  });
}
function measure(room){
  let tris=0,verts=0,meshes=0;
  room.traverse(node=>{
    if(!node.isMesh)return;
    const g=node.geometry;
    meshes++;verts+=g.attributes.position.count;
    tris+=(g.index?.count??g.attributes.position.count)/3;
  });
  console.log(room.name,verts,'vertices',tris,'triangles',meshes,'meshes');
}
for(const s of shops){
  const room=enter(s.parlour);measure(room);
  const feature={
    lost:'Loose teeth',typewriter:'Ivory keys',planets:'Park in glass',carpet:'Flying kilim',lamps:'Master pull',
    salon:'Hydraulic salon chair',cheese:'Cheesemonger',china:'Trunk',fruit:'Pear wrapper',fans:'Rotor'
  }[s.parlour];
  measure(room.getObjectByName(feature));
}
{
  const room=enter('lost'),state=room.userData.shop;
  for(const [i,name] of ['Loose teeth','Rotary phone'].entries()){
    tap(room,(i-.5)*1.78,1.41);
    let out=-Infinity,exposed=0,moving=0;
    const door=room.getObjectByName(i?'Drawer 04':'Drawer 03');
    const motion=room.getObjectByName(i?'Finger wheel':'Upper teeth');
    simulate(8.5,()=>{
      const result=room.getObjectByName(name);
      const z=result.parent.position.z;
      if(result.visible)out=Math.max(out,z);
      if(door.position.y<.343){
        assert(z+door.position.z-.0525>-.13,'drop clear of counter');
        if(door.position.y<-.35)exposed++;
      }
      if(Math.abs(i?motion.rotation.z:motion.rotation.x)>.21)moving++;
    });
    assert.equal(state.selected,i);
    assert.equal(state.count,i+1);
    assert.ok(out>-.42&&moving>0&&exposed>0,name);
    assert.equal(door.position.y,.344);
    if(!i)assert(room.getObjectByName(name).scale.x<.75);
    assert.ok(room.getObjectByName(name).parent.position.z< -3.12);
  }
  finite(room);
  console.log('04 Two claims delivered and returned once each');
}
{
  const room=enter('planets'),state=room.userData.shop;
  let open=0,up=0,down=0,prev=0;
  player.cross();simulate(10,t=>{
    if(Math.abs(t-4)<.01||Math.abs(t-7.5)<.01)player.cross();
    const d=state.park-prev;assert(Math.abs(d)<.06);if(d>0)up++;if(d<0)down++;
    prev=state.park;open=Math.max(open,state.park);
  });
  assert(up>hz&&down>hz&&state.count===1);assert.equal(state.selected,0);
  assert.equal(open,1);assert.equal(state.park,0);
  assert.ok(room.getObjectByName('Hinged lid').rotation.x===0);
  finite(room);
  console.log('06 Model raised, displayed and closed');
}
{
  const room=enter('lamps'),state=room.userData.shop;
  player.cross();const seen=new Set();
  let spotlight=0;simulate(7,()=>{seen.add(state.lit);if(state.spot>.96&&state.lit===0)spotlight++;});assert(spotlight>=hz&&!room.getObjectByName('Giraffe spotlight').visible);assert.equal(seen.size,10);
  assert.equal(state.lit,0);assert.equal(state.count,1);
  finite(room);
  console.log('13 Nine lamps sequenced, pull cleared');
}
{
  const room=enter('salon');
  for(let i=0;i<3;i++){
    player.cross();run(hz*2);
    assert.equal(player.door,null);
    assert.ok(local(room).y>.72);
    player.jump();run(hz);
    assert.equal(room.userData.style,i);
    assert.ok(room.getObjectByName('Cut '+i).visible);
    run(2*hz);
    assert.equal(player.door,'Style');
    assert.ok(local(room).y<.25);
  }
  finite(room);
  player.visit('lamps');run(2);
  for(let i=0;i<3;i++)assert.ok(!room.getObjectByName('Cut '+i).visible);
  console.log('14 Lift, dryer, styles, release and travel reset');
}
{
  const room=enter('cheese'),state=room.userData.shop;
  for(const [i,hole] of [0,3,1,4,2].entries()){
    player.cross();run(2*hz);assert.equal(state.hole,hole);
    assert.equal(state.count,i+1);
  }
  assert.ok(state.manager);finite(room);
  console.log('22 Five holes and the manager reveal');
}
{
  const room=enter('china'),state=room.userData.shop;
  const trunks=[];room.traverse(n=>{if(n.name==='Trunk')trunks.push(n);});
  assert.equal(trunks.length,3);
  for(const [i,r] of [.164,.211,.127].entries()){
    // Touch the cup itself in projection, not the floor switch.
    tap(room,(i-1)*1.923,-.873,1.204+r*.81);
    let count=0,low=2;
    const cup=room.getObjectByName('Cup '+(i+1));
    simulate(4,()=>{
      if(!state.caught||state.selected!==i)return;
      low=Math.min(low,cup.position.y);
      const nose=local(room,trunks[i].children[1].getWorldPosition(new T.Vector3()));
      assert.ok(cup.position.distanceTo(nose)<.025,JSON.stringify({i,nose,cup:cup.position}));
      count++;
    });
    assert.equal(state.selected,i);assert.ok(count>=hz/2);assert.ok(low<.68);
    assert.ok(Math.abs(cup.position.y-1.204)<.001);
  }
  finite(room);
  console.log('23 Each cup and trunk meet and return');
}
for(const coat of ['calico','ginger','tuxedo','silver','bobtail']){
  player.change(coat);const room=enter('fruit');
  player.cross();
  let wrap=false,label=false,pop=false,peak=0,peep=false;
  simulate(8.5,()=>{
    wrap ||= room.getObjectByName('Pear wrapper').visible;
    label ||= room.getObjectByName('Fruit hamper').scale.y>.999&&room.getObjectByName('Box lid').rotation.z===0;
    const y=local(room).y;
    if(!player.door&&y>.50)peep=true;
    if(room.userData.unboxed){peak=Math.max(peak,y);pop=true;}
  });
  assert.ok(wrap&&label&&peep&&pop&&peak>1.45,JSON.stringify({coat,wrap,label,peep,pop,peak}));
  assert.ok(!room.getObjectByName('Pear wrapper').visible);
  assert.equal(player.door,'Weigh');
  assert.ok(local(room).z>2.2&&local(room).y<.026);
  finite(room);
  console.log('34',coat,'wrapped, closed, lifted and out');
}
{
  const room=enter('fans'),state=room.userData.shop;
  const jump=()=>{
    let frames=0;player.jump();
    simulate(2,()=>{if(local(room).y>1.5)frames++;});
    return frames;
  };
  tap(room,-1.78,.69);run(hz*2);assert.ok(state.wind>.31&&state.wind<.36);
  const calm=jump();
  tap(room,1.78,.69);run(hz*3);
  assert.ok(state.wind>.96,JSON.stringify({state,pos:local(room)}));
  assert.ok(room.getObjectByName('First flight').position.y>1.5);
  const gust=jump();assert(gust>calm,JSON.stringify({calm,gust}));
  // Landing on the switch can legitimately restart the timer.
  run(13*hz);assert.ok(state.wind<.08);finite(room);
  console.log('35 Time above 1.5 during low and high settings',calm,gust,'frames at',hz,'Hz');
}
console.log('Window shops passed',lite?'Lite':'Full');
