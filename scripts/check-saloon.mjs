// Test actual meshes (including the induction cap), independently of the
// cross-sections used to fit the drivers. All finishes share one shape.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
const paint=new Proxy(function(){return paint;},{get(_,k){return k===Symbol.toPrimitive?()=>0:paint;}});
globalThis.document={createElement:()=>({getContext:()=>paint})};
globalThis.Path2D=function(){return paint;};
globalThis.location={search:process.argv.includes('--lite')?'?quality=lite':'?quality=full'};
globalThis.matchMedia=()=>({matches:false});
const {driver}=await import('../src/garage.js?v=54');
const {townCar,fitDriver}=await import('../src/town-car.js');
function toTriangles(mesh){
  const {geometry:{attributes:{position},index}}=mesh;
  const point=i=>new T.Vector3().fromBufferAttribute(position,index?index.getX(i):i).applyMatrix4(mesh.matrix);
  const triangles=[];
  for(let i=0;i<(index?.count??position.count);i+=3){
    const tri=new T.Triangle(point(i),point(i+1),point(i+2));
    if(tri.getArea()<1e-10)continue;
    const bounds=new T.Box3().setFromPoints([tri.a,tri.b,tri.c]);
    triangles.push({tri,bounds});
  }return triangles;
}
const ray=new T.Ray(),v=new T.Vector3();
function edgeHit(a,b,{a:x,b:y,c:z}){
  ray.origin.copy(a);
  ray.direction.subVectors(b,a).normalize();
  return !!ray.intersectTriangle(x,y,z,false,v)&&v.distanceToSquared(a)<=a.distanceToSquared(b);
}
function touches(a,b){
  return edgeHit(a.a,a.b,b)||edgeHit(a.b,a.c,b)||edgeHit(a.c,a.a,b);
}
// Group by plane, project onto the two strongest axes and clip the
// triangles in that plane against each other. Sharing an edge is fine.
function checkOverlaps(walls){
  const groups=new Map();
  const cross=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(c.x-a.x)*(b.y-a.y);
  for(const {tri} of walls){
    const n=tri.getNormal(new T.Vector3());
    const axes=n.toArray().map(Math.abs),j=axes.indexOf(Math.max(...axes));
    if(n.getComponent(j)<0)n.negate();
    const key=[...n.toArray(),n.dot(tri.a)].map(x=>Math.round(x*1e5)).join('/');
    const row=[tri.a,tri.b,tri.c].map(p=>new T.Vector2(p.getComponent((j+1)%3),p.getComponent((j+2)%3)));
    if(cross(...row)<0)row.reverse();
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(row);
  }
  for(const list of groups.values())for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){
    let clipped=list[i];
    const b=list[j];
    for(let m=0;m<3&&clipped.length;m++){
      const poly=clipped;clipped=[];
      const f=p=>cross(b[m],b[(m+1)%3],p);
      for(let k=0;k<poly.length;k++){
        const v=poly[k],w=poly[(k+1)%poly.length],x=f(v),y=f(w);
        if(x>=0)clipped.push(v);
        if(x*y<0)clipped.push(v.clone().lerp(w,x/(x-y)));
      }
    }
    let area=0;
    for(let m=2;m<clipped.length;m++)area+=Math.abs(cross(clipped[0],clipped[m-1],clipped[m]))*.5;
    assert(area<=1e-7,'Coplanar car surfaces, projected area '+area+' near '+list[i][0].toArray());
  }
}

function checkClear(parts,others,description){
  for(const part of parts)for(const other of others){
    if(!part.bounds.intersectsBox(other.bounds))continue;
    if(touches(part.tri,other.tri)||touches(other.tri,part.tri))assert.fail(description+' at '+v.toArray());
  }
}

for(const far of [false,true]){
  const car=townCar(0,far);
  const walls=car.children.flatMap(toTriangles);
  checkOverlaps(walls);
  for(const name of ['pig','Bear','doe','sheep']){
    const pet=driver(name);
    pet.matrix.copy(fitDriver(car.userData.seat,pet.geometry));
    const skin=toTriangles(pet);
    checkClear(walls,skin,name+' crossed the car shell or window');
    const box=pet.geometry.boundingBox.clone().applyMatrix4(pet.matrix);
    const clearance=car.userData.seat.glazing.at(-1)[0]-box.max.y;
    assert(clearance>.04,name+' headroom '+clearance);
  }
  console.log(far?'Map':'Close',walls.length,'triangles, no coplanar overlap or driver/body intersections.');
}

// Exercise the actual player model with its bear, crown, cables, receiver
// boxes and moving canopy. A separate test drives the roads and paint booth.
const {makeRover,liveries}=await import('../src/traffic.js');
const rover=makeRover(new T.Scene()),car=rover.car;
const hood=car.getObjectByName('Cockpit hinge').children[0];
const crown=car.getObjectByName('Induction crown');
const wheels=car.children.filter(group=>group.getObjectByName('Silver hubcap'));
assert.equal(wheels.length,4);
assert.equal(new Set(wheels.map(w=>w.getObjectByName('Silver hubcap').geometry)).size,1);
for(const wheel of wheels){
  const hub=wheel.getObjectByName('Silver hubcap').geometry;
  assert(hub.index.count/3<=750&&hub.attributes.position.count<=640,'hubcap exceeds the wheel budget');
  const face=hub.attributes.position;
  let vents=0;
  for(let i=0;i<face.count;i++)if(Math.abs(Math.abs(face.getX(i))-.1795)<1e-5)vents++;
  assert.equal(vents,12*8,'twelve open vent faces per wheel');
}
function worldTriangles(group){
  const triangles=[];
  group.traverseVisible(m=>{
    if(!m.isMesh)return;
    if(m.isInstancedMesh){
      // Include every tread pad, with the current track motion applied.
      const matrix=new T.Matrix4();
      for(let i=0;i<m.count;i++){
        m.getMatrixAt(i,matrix);
        triangles.push(...toTriangles({geometry:m.geometry,matrix:matrix.premultiply(m.matrixWorld)}));
      }
    }else triangles.push(...toTriangles({geometry:m.geometry,matrix:m.matrixWorld}));
  });
  assert(triangles.length,'Empty test geometry for '+group.name);
  return triangles;
}
for(let i=0;i<rover.carCount;i++){
  rover.choose(i);rover.canopy(0,0);rover.animate(0,0,0,0);car.updateMatrixWorld(true);
  const shell=worldTriangles(car.children[i].children[0]),name=car.userData.style;
  checkOverlaps(shell);checkOverlaps(worldTriangles(hood.children[i]));
  // Straight, full lock each way, folding, submerged, then the opening arc.
  for(const [dive,steer,open] of [[0,0,0],[0,1,0],[0,-1,0],[.25,1,0],[.5,-1,0],[.75,0,0],[1,0,0],
    [0,0,.15],[0,0,.35],[0,0,.6],[0,0,.85],[0,0,1]]){
    rover.animate(.13,dive,steer,3);rover.canopy(open,open?1:0);car.updateMatrixWorld(true);
    const cabin=worldTriangles(rover.pilot.parent),cap=worldTriangles(crown),glass=worldTriangles(hood.children[i]);
    const pose=name+' dive='+dive+' steer='+steer+' open='+open;
    checkClear(shell,cabin,pose+' body/cabin');
    checkClear(shell,cap,pose+' body/crown');
    checkClear(glass,cabin,pose+' canopy/cabin');
    checkClear(glass,cap,pose+' canopy/crown');
    if(i!==1&&!open)for(const wheel of wheels)checkClear(shell,worldTriangles(wheel),pose+' body/tyre');
  }
  console.log(name,'body, canopy, pilot and crown passed 12 poses'+(i===1?' (tracks checked in motion).':' including wheel travel.'));
}

// Test the walking rig too. The pilot swaps out before he crosses the rim.
// Partition the fixed car triangles once per pose of the turntable.
const {motorist}=await import('../src/motorist.js');
const {reboarding}=await import('../src/motor-pool.js?v=45');
const {hall,bayZ}=await import('../src/passage.js?v=45');
const actor=motorist(car,rover.pilot),camera=new T.PerspectiveCamera(75,1.6,.1,100);
function partition(parts){
  const bounds=new T.Box3();
  for(const p of parts)bounds.union(p.bounds);
  if(parts.length<=12)return {bounds,parts};
  const size=bounds.getSize(new T.Vector3());
  const axis=size.x>=Math.max(size.y,size.z)?'x':size.y>=size.z?'y':'z';
  parts.sort((a,b)=>a.bounds.min[axis]-b.bounds.min[axis]);
  const split=parts.length>>1;
  return {bounds,left:partition(parts.slice(0,split)),right:partition(parts.slice(split))};
}
function inspect(node,part,label){
  if(!node.bounds.intersectsBox(part.bounds))return;
  if(node.parts)checkClear([part],node.parts,label);
  else {inspect(node.left,part,label);inspect(node.right,part,label);}
}
// Follow the real deployment, including both directions of travel.
// Test the active chassis only. The inactive models share this origin.
const {mobile,packSurface}=await import('../src/mobile.js?v=43.6');
const planes=['Diver floats','Comet swept wings','Isetta fans'].map(name=>car.getObjectByName(name));
const motors=car.children.filter(o=>o.name==='Dive propeller');
const tracks=car.getObjectByName('Comet tracks');
assert.equal(motors.length,2);
if(mobile)car.traverse(m=>{if(m.isMesh)packSurface(m.geometry);});
for(let i=0;i<rover.carCount;i++){
  const pair=planes[i],name=pair.name;
  rover.canopy(0,0);
  const paint=()=>pair.children[0].children.flatMap(m=>Array.from(m.geometry.attributes.color.array));
  const factory=paint();
  rover.choose(i);
  rover.animate(0,1,0,0);
  assert.equal(liveries[i].length,5);
  for(const finish of [1,2,3,4,0]){
    rover.respray();
    assert.equal(rover.finish,finish);
    assert.equal(planes.filter(p=>p.visible).length,1);
    assert(pair.visible);
    if(!finish)assert.deepEqual(paint(),factory,name+' restore finish');
    else assert.notDeepEqual(paint(),factory,name+' respray');
  }
  car.updateMatrixWorld(true);
  checkOverlaps([...worldTriangles(car.children[i].children[0]),...worldTriangles(pair)]);
  const width=new T.Box3().setFromObject(pair,true);
  assert(width.max.x>1.5&&width.max.x<1.754&&Math.abs(width.min.x+width.max.x)<1e-5,name+' span');
  const shell=i===2?partition(worldTriangles(car.children[i].children[0])):null;
  const steps=32;
  const travel=Array.from({length:steps+1},(_,n)=>n/steps);
  for(const dive of [...travel,...travel.slice(0,-1).reverse()]){
    const steer=Math.cos(2*Math.PI*dive);
    rover.animate(1/30,dive,steer,5);car.updateMatrixWorld(true);
    assert.equal(pair.visible,dive!==0);
    if(!dive)continue;
    const active=i===1?[tracks]:wheels;
    const moving=[...active,...motors.filter(m=>m.visible)];
    const clear=partition(moving.flatMap(m=>worldTriangles(m)));
    const parts=worldTriangles(pair),pose=name+' travel='+dive;
    for(const part of parts)inspect(clear,part,pose+' running gear or propeller');
    if(i===2){
      for(const side of pair.children){
        const leaves=side.getObjectByName('Fan leaves'),matrix=new T.Matrix4();
        assert.equal(leaves.count,4);
        // The shared hinge frame gives a stable separation test even
        // when the leaves are tilted and lying on top of one another.
        if(!leaves.geometry.boundingBox)leaves.geometry.computeBoundingBox();
        let bottom=.054-.01,previous=-side.getObjectByName('Ray panel').rotation.y;
        for(let j=0;j<leaves.count;j++){
          leaves.getMatrixAt(j,matrix);
          const bounds=leaves.geometry.boundingBox.clone().applyMatrix4(matrix);
          assert(bounds.max.y<bottom,pose+' overlap between leaves');
          bottom=bounds.min.y;
          const angle=Math.atan2(matrix.elements[2],matrix.elements[0]);
          assert(angle>=previous-1e-6,pose+' reversed leaf');
          if(dive<=.17)assert(Math.abs(angle-previous)<1e-6,pose+' folded');
          if(dive>=.95)assert(angle-previous>.26,pose+' open');
          previous=angle;
        }
        if(dive===1){
          // The last (green) panel follows the narrowing flank. Probe
          // the actual inner edge from mid-chord out to its bevel.
          const {position}=leaves.geometry.attributes;
          let inner=new T.Vector3();
          for(let j=0;j<position.count;j++){
            if(position.getZ(j)>inner.z)inner.fromBufferAttribute(position,j);
          }
          const hull=worldTriangles(car.children[i].children[0]);
          matrix.premultiply(leaves.matrixWorld);
          for(const t of [.46,.73,.98]){
            const edge=new T.Vector3(inner.x*t,0,inner.z*t).applyMatrix4(matrix);
            ray.set(edge,new T.Vector3(-Math.sign(edge.x),0,0));
            let gap=Infinity;
            for(const {tri:{a,b,c}} of hull){
              if(ray.intersectTriangle(a,b,c,false,v))gap=Math.min(gap,edge.distanceTo(v));
            }
            assert(gap>.001&&gap<.024,pose+' trailing panel clearance '+gap);
          }
        }
        for(const part of worldTriangles(leaves))inspect(shell,part,pose+' leaf through body');
      }
      for(const motor of motors)if(motor.visible){
        const rotor=motor.getObjectByName('Open blades');
        assert(rotor.parent.visible&&!motor.children[0].visible,pose+' propeller shroud');
        for(const part of worldTriangles(rotor))inspect(shell,part,pose+' blades through body');
      }
    }
    if(dive===.5||dive===1){
      checkClear(parts,worldTriangles(rover.pilot.parent),pose+' pilot');
      checkClear(parts,worldTriangles(hood),pose+' canopy');
    }
  }
  rover.animate(1/30,.000001,0,0);
  assert(!planes.some(p=>p.visible),name+' stowed after damping');
  rover.animate(1/30,1,0,0);
  rover.choose((i+1)%planes.length);
  assert(!pair.visible&&planes[(i+1)%planes.length].visible,name+' underwater switch');
  rover.animate(0,0,0,0);
  console.log(name,'65 poses clear, span',Number((width.max.x-width.min.x).toFixed(3)),'and 5 finishes.');
}

const samples=54;
for(let i=0;i<rover.carCount;i++){
  rover.choose(i);rover.animate(0,0,0,0);rover.canopy(1,1);
  car.position.set(hall.x+bayZ,hall.y+.064,hall.z);
  for(const turn of [1,-1]){
    car.rotation.y=turn*Math.PI/2;car.updateMatrixWorld(true);
    const fixed=[car.children[i].children[0],hood.children[i],crown,...car.children.filter(m=>m.name==='Hood hydraulic ram')];
    const tree=partition(fixed.flatMap(g=>worldTriangles(g)));
    const check=label=>{
      actor.root.updateMatrixWorld(true);
      for(const part of worldTriangles(actor.root))inspect(tree,part,label);
    };
    if(turn===1){
      assert(actor.dismount(-Math.PI/2));
      for(let j=0;j<=samples;j++){
        const k=j/samples;
        actor.emerge(1.4+.92*k,k,camera);
        check(car.userData.style+' exit '+j);
      }
    }
    for(const side of [-1,1]){
      actor.root.position.set(car.position.x-.22,hall.y,hall.z+side*3.06);
      actor.root.scale.setScalar(1.21);
      const board=reboarding(car,actor.root,rover.pilot.parent,camera),dt=.89/samples;
      let done=false;
      for(let j=0;j<samples*4&&!done;j++){
        const frame=board(dt,camera);
        actor.climbIn(dt,frame);
        if(frame.arc||frame.done)check(car.userData.style+' entry '+[turn,side,j]);
        done=frame.done;
      }
      assert(done,'Boarding did not finish');
    }
  }
  actor.leave();
  console.log(car.userData.style,'exit and four boarding paths clear.');
}
