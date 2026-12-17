import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';

const paint=new Proxy(function(){return paint;},{get(_,k){return k===Symbol.toPrimitive?()=>0:paint;}});
globalThis.document={createElement:()=>({getContext:()=>paint})};
globalThis.location={search:process.argv.includes('--lite')?'?quality=lite':'?quality=full'};
globalThis.matchMedia=()=>({matches:false});
globalThis.Path2D=function(){return paint;};

const {town}=await import('../src/village.js?v=57');
const {streetShops}=await import('../src/high-street.js?v=57');
const park=new T.Group();
town(park);
park.updateMatrixWorld(true);
let count=0,shops=0;
for(const g of park.children){
  const {glazing,parlour,address}=g.userData;
  if(!glazing)continue;
  const {panes}=glazing;
  const name=address.name;
  assert(panes.length>=1,name+' missing rear glazing');
  const scene=new T.Group();
  const entry={...g.position,angle:g.rotation.y,parlour,width:address.w,glazing};
  const street=parlour&&streetShops(scene,[entry]);
  scene.updateMatrixWorld(true);
  // Trace just the wall thickness. Shelves, curtains and stock are free
  // to block the view beyond it.
  for(const corners of panes){
    const [a,b,c]=corners.map(v=>new T.Vector3().fromArray(v));
    const p=a.clone().lerp(c,.285).addScaledVector(b.clone().sub(a),.43);
    const out=a.x===c.x?new T.Vector3(Math.sign(a.x),0,0):new T.Vector3(0,0,-1);
    const eye=g.localToWorld(p.clone().addScaledVector(out,1));
    const dir=out.transformDirection(g.matrixWorld).negate();
    const ray=new T.Raycaster(eye,dir,0,1.13);
    assert(!ray.intersectObject(g,true).length,name+' blocked masonry at '+p.toArray());
    if(street){
      const hits=ray.intersectObject(scene,true);
      const glass=hits.find(h=>Math.abs(h.distance-1)<.001)?.object.material;
      assert(glass?.transparent,name+' missing glass');
      // Approach each elevation without ever entering via the main doors.
      const visitor=eye.clone().addScaledVector(dir,-2);
      visitor.y=g.position.y;
      for(let i=0;i<32;i++)street.update(.05,eye,visitor,0);
      assert(scene.getObjectByName(parlour)&&glass.opacity<.1,name+' failed to clear from outside');
      if(parlour==='flowers'){
        // Include the florist's second layer of panelling, stopping before the plants.
        scene.updateMatrixWorld(true);
        for(const u of [.27,.73]){
          const sample=a.clone().lerp(c,u).addScaledVector(b.clone().sub(a),.44);
          const origin=g.localToWorld(sample);
          const lining=new T.Raycaster(origin,dir,.12,.68);
          assert(!lining.intersectObject(scene,true).length,name+' blocked lining at '+sample.toArray());
        }
      }
    }
    count++;
  }
  if(street){
    const cat=new T.Vector3();
    street.visit(cat,parlour);
    const site=street.active(cat),room=site.slot.current;
    if(glazing.compact){
      const inside=site.slot.current;
      assert(inside&&inside.clear(0,2.58),name+' walkable entrance');
      street.update(1/30,cat,cat,0,false,false);
      assert(!inside.plate.lit,name+' bird cannot engage room interaction');
      const away=new T.Vector3(400,4,400);
      street.update(.1,away,away,0);
      assert(!scene.getObjectByName(parlour),name+' compact interior not released');
      shops++;continue;
    }
    const ring=site.room.getObjectByName('Contact ring');
    const icon=site.room.getObjectByName(parlour+' emblem');
    const start=icon.position.y;
    let hits=0;
    const action=room.action;
    room.action=p=>{hits++;return action(p);};
    function step(x,dt,weight=true){
      const [u,v]=site.point(x,room.padZ);
      cat.set(u,site.room.position.y,v);
      const before=hits;
      const pressed=street.update(dt,cat,cat,0,false,weight);
      assert.equal(pressed,hits>before,name+' reports only the instant of contact');
      const feet=(street.floor(u,v,cat.y)-cat.y)/site.room.scale.y;
      if(x===0){
        // Compare to the actual button, including its parent ramp or raised base.
        const face=site.room.worldToLocal(icon.getWorldPosition(new T.Vector3())).y;
        assert(Math.abs(feet-face+.005)<1e-6,name+' feet follow the face');
      }
      return start-icon.position.y;
    }
    assert.equal(step(0,.25,false),0,name+' bird must leave the button up');
    assert.equal(hits,0);
    assert(Math.abs(step(0,.075)-.142*.25)<1e-6);
    assert(!ring.visible);
    assert(Math.abs(step(0,.075)-.142)<1e-6);
    assert(ring.visible);
    step(1.22,.16);step(0,.2);
    assert(ring.visible&&hits===1,'Do not retrigger while the trailing paws are still on the plate');
    assert(Math.abs(step(1.65,.05)-.142*.25)<1e-6);
    assert(!ring.visible);
    assert.equal(step(1.65,.05),0);
    for(let i=0;i<9;i++)step(0,1/60);
    assert.equal(hits,2);
    for(let i=0;i<6;i++)step(0,1/60,false);
    assert.equal(icon.position.y,start);
    assert(!ring.visible);
    const away=new T.Vector3(400,4,400);
    street.update(.1,away,away,0);
    assert(!scene.getObjectByName(parlour),name+' interior not released');
  }
  shops++;
}
assert.equal(shops,28);
console.log(shops+' shops, '+count+' glazed openings, rear and side streaming passed.');
