// Check the actual animal surfaces against the furniture throughout the
// idle animation. Furniture is in room coordinates, so turned pieces and the
// horse's articulated head are compared without approximating a whole room
// by one bounding box. This is a build-time check, never run in the game.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';

function triangles(node,inverse){
  const result=[],matrix=new T.Matrix4();
  node.traverseVisible(o=>{
    if(!o.isMesh)return;
    matrix.multiplyMatrices(inverse,o.matrixWorld);
    const {index,attributes:{position:p}}=o.geometry;
    const read=k=>new T.Vector3().fromBufferAttribute(p,index?index.getX(k):k).applyMatrix4(matrix);
    for(let i=0;i<(index?.count??p.count);i+=3){
      const tri=new T.Triangle(read(i),read(i+1),read(i+2));
      if(tri.getArea()<1e-10)continue;
      tri.bounds=new T.Box3().setFromPoints([tri.a,tri.b,tri.c]);result.push(tri);
    }
  });
  return result;
}
const ray=new T.Ray(),v=new T.Vector3();
function pierces(p,q,t){
  ray.origin.copy(p);ray.direction.subVectors(q,p);
  if(!ray.intersectTriangle(t.a,t.b,t.c,false,v))return false;
  return v.distanceToSquared(p)<ray.direction.lengthSq()*.999999;
}
const cuts=(a,b)=>pierces(a.a,a.b,b)||pierces(a.b,a.c,b)||pierces(a.c,a.a,b);
function checkPairs(aa,bb,tag){
  const bounds=new T.Box3();
  for(const b of bb)bounds.union(b.bounds);
  for(const a of aa){
    if(!bounds.intersectsBox(a.bounds))continue;
    for(const b of bb){
      if(a.bounds.intersectsBox(b.bounds)&&(cuts(a,b)||cuts(b,a)))
        assert.fail(tag+' at '+a.a.toArray().map(n=>n.toFixed(3)));
    }
  }
}

export function checkClearance(id,layout,room,step,hit){
  const resident=room.children.find(o=>o.userData.animal||o.children.some(q=>q.userData.animal));
  assert(resident,'missing host '+id);
  room.updateWorldMatrix(true,true);
  const inverse=room.matrixWorld.clone().invert();
  const furniture=[],moving=[],nearby=new T.Box3();
  for(const piece of room.children){
    if(piece===resident||!piece.name||!piece.isGroup)continue;
    const box=new T.Box3();
    const surfaces=triangles(piece,inverse);
    for(const tri of surfaces)box.union(tri.bounds);
    furniture.push({name:piece.name,box,surfaces});
    if(['wheel','orrery','glider'].includes(piece.name))moving.push(piece);
  }
  // A circular test misses the flat faces on a 16-sided tent. The
  // two panels either side of +Z are the open porch itself.
  const normal=new T.Vector3(),matrix=new T.Matrix4(),point=new T.Vector3();
  const wallLimit=5.44*.97*Math.cos(Math.PI/16)-.015;
  const sides=Array.from({length:14},(_,i)=>(i+1.5)*Math.PI/8);
  room.traverseVisible(node=>{
    if(!node.isMesh)return;
    const p=node.geometry.attributes.position;
    matrix.multiplyMatrices(inverse,node.matrixWorld);
    for(const angle of sides){
      normal.set(Math.sin(angle),0,Math.cos(angle));
      for(let i=0;i<p.count;i++){
        point.fromBufferAttribute(p,i).applyMatrix4(matrix);
        if(point.dot(normal)>wallLimit)assert.fail(id+' casing crosses tent at '+point.toArray());
      }
    }
  });
  const [x,z]=layout.host;
  const head=resident.getObjectByName('Head');
  const feet=[];
  let dip=Infinity,rise=-Infinity;
  for(let j=0;j<=96;j++){
    step(j*.1);room.updateWorldMatrix(true,true);
    const body=triangles(resident,inverse);
    nearby.makeEmpty();
    for(const tri of body)nearby.union(tri.bounds);
    assert(Math.abs(nearby.min.y)<.028,id+' feet off floor');
    assert(nearby.max.y<4.3,id+' host too tall');
    const pose=resident.rotation.y,size=resident.children[0].scale.x;
    for(const [offset] of layout.stance.contacts){
      const u=x+Math.sin(pose)*offset*size,w=z+Math.cos(pose)*offset*size;
      assert(hit(u,w,.02),id+' missing host contact');
    }
    for(const {name,box,surfaces} of furniture){
      if(!box.intersectsBox(nearby))continue;
      checkPairs(body,surfaces.filter(t=>t.bounds.intersectsBox(nearby)),id+' resident / '+name);
    }
    if(id===43){
      const bottom=new T.Box3().setFromObject(head,true);
      dip=Math.min(dip,bottom.min.y);rise=Math.max(rise,bottom.min.y);
      const hoof=new T.Box3();
      for(const tri of body)if(tri.bounds.max.y<.108)hoof.union(tri.bounds);
      if(!j)feet.push(hoof.clone());
      assert(!hoof.isEmpty()&&hoof.equals(feet[0]),'horse feet slid');
      if(j===40)assert(!hit(-.697,-.186,.31),'old terrapin contact');
    }
    for(const piece of moving)if(j%6===0){
      const axle=piece.children.find(c=>c.isGroup);
      assert(axle&&Number.isFinite(axle.rotation.z));
      const panels=triangles(axle,inverse);
      for(const {name,box,surfaces} of furniture){
        if(name===piece.name)continue;
        checkPairs(panels.filter(t=>t.bounds.intersectsBox(box)),surfaces,id+' '+piece.name+' / '+name);
      }
    }
  }
  if(id===43){
    const dish=room.getObjectByName('oats');
    const food=dish.localToWorld(new T.Vector3(0,1.851,0)).y;
    assert(dip>=food-.001&&dip<food+.026&&rise-dip>1,'muzzle vs bowl '+(dip-food));
  }
}
