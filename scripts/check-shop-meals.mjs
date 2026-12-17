import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
const paint=new Proxy(function(){return paint;},{get(_,k){return k===Symbol.toPrimitive?()=>0:paint;}});
globalThis.document={createElement:()=>({getContext:()=>paint})};
globalThis.location={search:process.argv.includes('--lite')?'?quality=lite':'?quality=full'};
globalThis.Path2D=function(){return paint;};
globalThis.matchMedia=()=>({matches:false});

const {buildParade}=await import('../src/parade.js?v=57');
const scene=new T.Scene();
const {terrain}=buildParade(scene,[],[],{value:0});
const {createCat}=await import('../src/cat.js?v=57');
const player=createCat(scene,terrain,new T.Group()),eye=new T.PerspectiveCamera(75,1.6,.06,800);
player.change('calico');player.active(true);
const shops={bakery:'Cake saucer',gelato:'Ice cream saucer',tea:'Tea trolley',eggs:'Sunrise saucer'};
const step=(dt,go=0)=>{eye.fov=75;player.update(dt,eye,go,0,0);player.updateShops(dt,eye,true);};
const point=new T.Vector3(),mat=new T.Matrix4(),inv=new T.Matrix4();
// A positive gap on any one separating plane rules out intersection
// for all triangles on the two sides, including the sides of the saucer.
const axes=Array.from({length:16},(_,i)=>[Math.sin(i*Math.PI/30),Math.cos(i*Math.PI/30),0]);
for(let j=0;j<12;j++)axes.push([0,Math.cos(j*Math.PI/6),Math.sin(j*Math.PI/6)]);
axes.push([-1,0,0]);
function shadow(group,sign){
  const support=axes.map(()=>-Infinity);
  group.updateWorldMatrix(true,true);
  group.traverseVisible(mesh=>{
    const pos=mesh.geometry?.attributes.position;if(!pos)return;
    mat.multiplyMatrices(inv,mesh.matrixWorld);
    for(let i=0;i<pos.count;i++){
      point.fromBufferAttribute(pos,i).applyMatrix4(mat);
      const z=point.z*sign,y=-point.y*sign,x=point.x*sign;
      for(let j=0;j<axes.length;j++){
        const dot=axes[j][0]*y+axes[j][1]*z+axes[j][2]*x;
        if(dot>support[j])support[j]=dot;
      }
    }
  });
  return support;
}
function clearance(geometry,dish){
  const a=shadow(geometry,1),b=shadow(dish,-1);
  return Math.max(...a.map((v,i)=>-v-b[i]));
}
// Compare the tongue tip with triangles on the food itself, not a target
// marker. Test in world coordinates so room and cat scales both apply.
const tri=new T.Triangle(),tip=new T.Vector3();
function contact(tongue,food){
  tongue.updateWorldMatrix(true,false);
  tip.set(0,0,1).applyMatrix4(tongue.matrixWorld);
  let best=Infinity;
  for(const part of food)part.traverseVisible(mesh=>{
    if(!mesh.geometry)return;
    const {index,attributes:{position}}=mesh.geometry;
    function vertex(v,i){return v.fromBufferAttribute(position,index?index.getX(i):i);}
    point.copy(tip);mesh.worldToLocal(point);
    const k=delta.setFromMatrixColumn(mesh.matrixWorld,0).length();
    for(let i=0;i<(index?.count??position.count);i+=3){
      vertex(tri.a,i);vertex(tri.b,i+1);vertex(tri.c,i+2);
      best=Math.min(best,tri.closestPointToPoint(point,delta).distanceTo(point)*k);
    }
  });
  return best;
}
const delta=new T.Vector3();
function serving(id,dish){
  return [dish.getObjectByName({tea:'Tea level',eggs:'Breakfast portions',bakery:'Layer cake',gelato:'Three scoops'}[id])];
}
// Follow the same sole vertex and platform corner through both strides.
function skateCheck(waiter){
  const torso=waiter.children[0],feet=waiter.getObjectByName('Roller skates');
  const p=torso.children.find(o=>o.isMesh).geometry.attributes.position;
  const shoe=feet.geometry.attributes.position,half=shoe.count/2;
  const left=new T.Vector3(),right=new T.Vector3(),toe=new T.Vector3();
  const sides=[0,1].map(k=>{
    let sole=-1,corner=-1;
    const side=k?1:-1;
    for(let i=0;i<p.count;i++)if(side*p.getX(i)>0&&p.getY(i)<.021&&p.getZ(i)>.079&&p.getZ(i)<.104){sole=i;break;}
    for(let i=k*half;i<(k+1)*half;i++)if(shoe.getY(i)>.1179){corner=i;break;}
    assert(sole>=0&&corner>=0,'shoe attachment markers');
    return {k,sole,corner,gap:null,high:0};
  });
  let wide=0,low=0,high=0,glides=0;
  return function sample(lick,finish=false){
    if(finish){
      assert(sides.every(s=>s.high>.028)&&wide>.055&&low<-.066&&high>.066,'two distinct alternating skating strides');
      assert(glides>1);
      return;
    }
    torso.updateMatrix();
    let contact=false;
    for(const s of sides){
      const corner=(s.k?right:left).fromBufferAttribute(shoe,s.corner);
      toe.fromBufferAttribute(p,s.sole).applyMatrix4(torso.matrix);
      const dist=toe.distanceTo(corner);
      s.gap??=dist;
      assert(Math.abs(dist-s.gap)<.00035,'web follows its deck');
      let bottom=Infinity;
      for(let i=s.k*half;i<(s.k+1)*half;i++)bottom=Math.min(bottom,shoe.getY(i));
      assert(bottom>=.0098,'no wheel below floor');
      s.high=Math.max(s.high,bottom);
      if(bottom<.013)contact=true;
    }
    assert(contact,'always a supporting skate');
    const spread=right.x-left.x-.224,split=left.z-right.z;
    if(lick)assert(Math.abs(spread)+Math.abs(split)<.0001,'feet parked during meal');
    if(Math.abs(split)>.06)glides++;
    wide=Math.max(wide,spread);low=Math.min(low,split);high=Math.max(high,split);
  };
}
const hz=process.argv.includes('--lite')?30:60;
for(const coat of ['calico','ginger','tuxedo','silver','bobtail']){
  if(coat!=='calico')player.change(coat);
  for(const [id,name] of Object.entries(shops)){
    player.visit(id);step(.016);player.walkToButton();
    const dish=scene.getObjectByName(name),room=dish.parent;
    const tongue=room.getObjectByName('Lapping'),waiter=room.getObjectByName('Penguin waiter');
    assert(!room.getObjectByName('Serving piston')&&!room.getObjectByName('Dish swivel'));
    const body=player.root.children.find(o=>o.visible&&o.name===player.name).children[0];
    const head=body.children.find(o=>o.isGroup&&o.position.y>.2&&o.position.z>.3);
    const food=serving(id,dish),contacts=[],skating=skateCheck(waiter);
    let seen=0,prior=false,gap=10,near=10,done=false,birdGap=10,skateGap=10,tipGap=0;
    for(let i=0;i<hz*15;i++){
      step(1/hz);
      if(tongue.visible&&!prior){seen++;contacts.push(Infinity);}
      prior=tongue.visible;
      skating(tongue.visible);
      if(waiter.userData.holding){
        player.root.updateWorldMatrix(true,false);
        inv.copy(player.root.matrixWorld).invert();
        gap=Math.min(gap,clearance(head,dish));
        near=Math.min(near,clearance(body.children.find(o=>o.isMesh),dish));
        waiter.updateWorldMatrix(true,true);
        const bird=waiter.children[0],feet=waiter.children[1];
        inv.copy(waiter.matrixWorld).invert();
        birdGap=Math.min(birdGap,clearance(bird.children.find(o=>o.isMesh),dish));
        const button=room.getObjectByName('Service plate');
        const vs=feet.geometry.attributes.position;
        for(let j=0;j<vs.count;j++){
          point.fromBufferAttribute(vs,j);
          if(point.y>.069)continue;
          point.applyMatrix4(feet.matrixWorld);button.worldToLocal(point);
          skateGap=Math.min(skateGap,Math.hypot(point.x,point.z)-.907);
        }
        for(const wing of bird.children.filter(o=>o.name==='Flipper')){
          tip.set(0,-.768,-.239).applyMatrix4(wing.matrixWorld);dish.worldToLocal(tip);
          tipGap=Math.max(tipGap,tip.distanceTo(point.set(Math.sign(wing.position.x)*.236,.033,-.208)));
        }
        assert.deepEqual(dish.scale.toArray(),[1,1,1]);
        if(id!=='tea')food[0].traverse(o=>assert.deepEqual(o.scale.toArray(),[1,1,1]));
        assert(head.position.z<.305,'seated at the handoff');
        if(prior)contacts[seen-1]=Math.min(contacts[seen-1],contact(tongue,food));
        done=true;
      }else if(done)break;
    }
    console.log(player.name,id,seen,'licks, projected head/body gaps',gap.toFixed(4),near.toFixed(4));
    console.log('  waiter clearance',birdGap.toFixed(4),'skates to button',skateGap.toFixed(4),'grip error',tipGap.toFixed(4));
    assert.equal(seen,3);
    skating(false,true);
    assert(birdGap>0&&skateGap>0&&tipGap<.001,'Waiter, skates, tray and grips');
    assert(gap>.004&&near>.004,'Keep the whole tray clear of the muzzle and chest');
    console.log('  nearest contact on food',contacts.map(v=>v.toFixed(4)).join(', '));
    assert(contacts.every(v=>v<.003),'Each lick must meet the actual food');
    assert(food.every(o=>!o.visible),id+' is finished');
    assert(!waiter.userData.holding&&!tongue.visible);
  }
}

// Exercise the outside edge, a second order, free look, glasses and exits.
function frames(n,go=0){for(let i=0;i<n;i++)step(1/hz,go);}
function start(id,x,z){
  player.active(false);player.active(true);player.visit(id);frames(2);
  const dish=scene.getObjectByName(shops[id]),room=dish.parent;
  const plunger=room.getObjectByName('Service plate');
  const position=plunger.localToWorld(new T.Vector3(x,0,z));
  player.position.x=position.x;player.position.z=position.z;
  frames(3);
  return [dish,room.getObjectByName('Lapping'),room.getObjectByName('Penguin waiter')];
}
function until(check,seconds){
  for(let i=0;i<hz*seconds;i++){
    if(check())return;
    step(1/hz);
  }
  assert(check(),'Timed out '+check);
}
player.visit('optics');frames(hz);
assert(player.root.getObjectByName('Double Take spectacles'));
for(const id of Object.keys(shops)){
  for(const [x,z] of [[-.69,0],[.69,0],[0,-.69],[0,.69],[0,1.59]]){
    const [dish,tongue,waiter]=start(id,x,z);
    if(z>1)player.cross();
    until(()=>waiter.userData.holding,9);
    const body=player.root.children.find(o=>o.visible&&o.name===player.name).children[0];
    const head=body.children.find(o=>o.isGroup&&o.position.y>.2&&o.position.z>.12);
    let s=0,last=false;
    for(let i=0;i<hz*6&&waiter.userData.holding;i++){
      player.pan(i<hz*1.6?.012:-.012,0);
      step(1/hz);
      if(!last&&tongue.visible)s++;
      last=tongue.visible;
      player.root.updateWorldMatrix(true,false);
      inv.copy(player.root.matrixWorld).invert();
      const gap=Math.min(clearance(head,dish),clearance(body.children.find(o=>o.isMesh),dish));
      assert(gap>.002,[id,x,z,i,'clearance',gap].join(' '));
    }
    assert.equal(s,3,id+' edge and orbit '+x+','+z);
    if(z>1){
      frames(4*hz);player.cross();until(()=>tongue.visible,9);
    }
  }
  {
    const [dish,tongue,waiter]=start(id,0,0);
    until(()=>player.door===null,2);
    const fixed=player.position.clone();
    for(const action of ['jump','dash','aim','forward','pad','pick','order','look']){
      if(action==='jump')player.jump();
      if(action==='dash')player.scroll(-100);
      if(action==='aim')player.reverseView();
      if(action==='pad')player.pad({force:1,heading:1});
      if(action==='pick')player.pick(eye,.05,.04);
      if(action==='order')player.cross();
      if(action==='look')player.pan(.3,-.1);
      frames(3,1);
      assert(player.grounded&&player.position.distanceTo(fixed)<.002,id+' wait through '+action);
    }
    until(()=>tongue.visible,10);
    player.jump();player.scroll(100);
    frames(hz,1);
    assert(player.grounded&&player.position.distanceTo(fixed)<.002);
    until(()=>player.door!==null,6);
    assert(serving(id,dish).every(o=>!o.visible));
    frames(hz/4,1);
    assert(player.position.distanceTo(fixed)>.15,'release control after eating');
  }
  {
    const [dish,tongue,waiter]=start(id,0,0);
    until(()=>tongue.visible,10);
    player.change();
    frames(hz*2);
    assert(!tongue.visible&&!waiter.userData.holding&&player.door!==null,'changing coats cancels the meal');
    assert(serving(id,dish).some(o=>o.visible),id+' no invisible eating after change');
  }
  {
    const [,tongue]=start(id,0,0);
    until(()=>tongue.visible,10);
    player.visit('optics');
    const before=player.position.clone();
    frames(4);
    assert(!tongue.visible&&Math.hypot(player.position.x-before.x,player.position.z-before.z)<.01,'No pull back to the meal after travel');
  }
  console.log(id,'edges, second order, free orbit and cancellation passed');
}
