import * as T from '../vendor/three.module.min.js';

// Pin the feet to a point on the actual mesh. A head can turn independently
// of the body and a balancing animal can move with the traffic underneath it.
export function animalPerches(scene){
  const hosts=[],centre=new T.Vector3(),foot=new T.Vector3(),up=new T.Vector3();
  const ray=new T.Raycaster(),hits=[],normalMatrix=new T.Matrix3(),inverse=new T.Matrix4();
  const localUp=new T.Vector3();
  ray.ray.direction.set(0,-1,0);
  let anchor=null;
  scene.traverse(host=>{
    const radius=host.userData.perch || (host.name==='Nessie'?16:
      host.name==='Polar bear in a swim ring'||host.userData.paradeOrder!=null?4:0);
    if(radius)hosts.push({host,radius});
  });
  function below(x,y,z,range=2,only=null){
    hits.length=0;
    ray.ray.origin.set(x,y+.12,z);
    ray.far=range+.12;
    for(const {host,radius} of hosts){
      if(only&&host!==only)continue;
      host.getWorldPosition(centre);
      if(Math.abs(centre.x-x)>radius||Math.abs(centre.z-z)>radius)continue;
      host.updateWorldMatrix(false,true);
      ray.intersectObject(host,true,hits);
    }
    const hit=hits.find(h=>h.face&&!h.object.material.transparent);
    if(!hit)return null;
    up.copy(hit.face.normal).applyNormalMatrix(normalMatrix.getNormalMatrix(hit.object.matrixWorld));
    if(up.y<0)up.negate();
    if(up.y<.66)return null;
    return hit;
  }
  function attach(hit,normal){
    anchor=hit.object;
    foot.copy(hit.point).applyMatrix4(inverse.copy(anchor.matrixWorld).invert());
    normal.copy(up);
    localUp.copy(up).applyMatrix3(normalMatrix.setFromMatrix4(anchor.matrixWorld).transpose()).normalize();
  }
  function follow(point,normal){
    if(!anchor)return false;
    anchor.localToWorld(point.copy(foot));
    normal.copy(localUp).applyNormalMatrix(normalMatrix.getNormalMatrix(anchor.matrixWorld));
    return true;
  }
  // A rounded back can straddle two different facets. Probe only the
  // attached mesh, leaving the flight controller's anchor untouched.
  function toePlane(dx,dz,normal){
    const p=ray.ray.origin.copy(foot).applyMatrix4(anchor.matrixWorld);
    p.x+=dx;p.z+=dz;p.y+=.13;
    hits.length=0;ray.far=.26;
    ray.intersectObject(anchor,false,hits);
    const hit=hits[0];
    if(!hit?.face)return null;
    normal.copy(hit.face.normal).applyNormalMatrix(normalMatrix.getNormalMatrix(anchor.matrixWorld));
    return Math.abs(normal.y)>.8?hit.point.y-p.y+.13:null;
  }
  return {below,attach,follow,toePlane,release(){anchor=null;},get resting(){return !!anchor;},
    find(name){return hosts.find(o=>o.host.name===name)?.host;}};
}

// Two short ribbons in world space. Feed the actual feather tips into one
// dynamic mesh so the trails follow the roll without banking the camera.
export function wingTrails(scene){
  const count=32,geometry=new T.BufferGeometry(),indices=[];
  const xyz=new T.BufferAttribute(new Float32Array(12*count),3);
  const color=new T.BufferAttribute(new Float32Array(16*count),4);
  for(let i=0;i<4*count;i++){
    color.setXYZW(i,.72,.95,1,0);
    if(!(i%2)&&i>=4)indices.push(i-4,i,i+1,i-4,i+1,i-3);
  }
  geometry.setIndex(indices);
  geometry.setAttribute('position',xyz);
  geometry.setAttribute('color',color);
  const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({
    vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide
  }));
  mesh.name='Wingtip trails';
  mesh.visible=mesh.frustumCulled=false;
  scene.add(mesh);
  const tip=new T.Vector3(),edge=new T.Vector3(),ages=new Float32Array(count);
  function clear(){mesh.visible=false;ages.fill(0);}
  function update(joints,strength,dt){
    if(!dt||!strength&&!mesh.visible)return;
    xyz.array.copyWithin(12,0,-12);
    ages.copyWithin(1,0,-1);
    ages[0]=strength;
    for(const [i,{wrist,s}] of joints.entries()){
      wrist.localToWorld(tip.set(s*.623,0,-.065));
      edge.set(s,0,0).transformDirection(wrist.matrixWorld).multiplyScalar(.027);
      xyz.setXYZ(2*i,tip.x-edge.x,tip.y-edge.y,tip.z-edge.z);
      xyz.setXYZ(2*i+1,tip.x+edge.x,tip.y+edge.y,tip.z+edge.z);
    }
    if(!mesh.visible)for(let i=1;i<count;i++)xyz.array.copyWithin(i*12,0,12);
    mesh.visible=false;
    for(let i=0;i<count;i++){
      if(i)ages[i]=Math.max(0,ages[i]-dt*4.7);
      const opacity=ages[i]*.72;
      if(opacity)mesh.visible=true;
      for(let j=0;j<4;j++)color.setW(i*4+j,opacity);
    }
    xyz.needsUpdate=color.needsUpdate=true;
  }
  return {update,clear};
}
