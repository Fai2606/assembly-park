// node scripts/check-elephant-paths.mjs [--lite]   (Node 24)
// Build the real supports, tunnel proxies, trees, street traffic and herd.
import {registerHooks} from 'node:module';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
const paint=new Proxy(function(){return paint;},{get(_,k){return k===Symbol.toPrimitive?()=>0:paint;}});
globalThis.document={createElement:()=>({getContext:()=>paint})};
globalThis.location={search:process.argv.includes('--lite')?'?quality=lite':'?quality=full'};
globalThis.Path2D=function(){return paint;};
globalThis.matchMedia=()=>({matches:false});
const probes={};
globalThis.measureField=(plants,herd)=>{
  probes.plants=plants.slice();probes.herd=herd;
};
registerHooks({load(url,ctx,next){
 const r=next(url,ctx);
 if(url.includes('/src/world.js'))r.source=String(r.source)+'\nexport {makeTrack,makeBatch,createTunnel}';
 if(url.includes('/src/parade.js'))r.source=String(r.source).replace('const fauna=wildlife','globalThis.measureField(planted,park.children.slice());const fauna=wildlife');
 return r;
}});
const {makeTrack,makeBatch,createTunnel}=await import('../src/world.js');
const {buildParade}=await import('../src/parade.js?v=57');
const {tunnels,clearanceAt}=await import('../src/track.js?v=13');
const {streetPlan,lawn,groundAt,margin}=await import('../src/land.js?v=43.6');
const {walks}=await import('../src/meadow-elephants.js');
const scene=new T.Scene(),batch=makeBatch(scene),supports=makeTrack(scene,batch),shells=tunnels.map((t,i)=>createTunnel(scene,batch,t,i===1));
const {terrain,animateParade,traffic}=buildParade(scene,supports,shells,{value:0});
const park=scene.getObjectByName('Parade scenery');
const actors=park.children.filter(g=>g.userData.striding&&g.name==='elephant');
assert.equal(actors.length,2);
assert.equal(terrain.spawn.x,79);assert.equal(terrain.spawn.z,57);
for(const id of [37,74,77])assert(terrain.addresses.some(a=>a.id===id),'missing local entrance');
const {min,max,hypot,sin,cos,abs}=Math;
const away=new T.Vector3(600,60,650),q=new T.Vector3(),normal=new T.Vector3();
const others=probes.herd.filter(g=>g.userData.animal&&g.position.y<lawn+5);
const front=terrain.addresses.map(a=>[a.id,a.x+sin(a.angle)*(a.front-a.centre),a.z+cos(a.angle)*(a.front-a.centre)]);
const fields=actors.map(()=>({travel:0,bank:100,plants:100,door:100,animal:100,ringmaster:100,track:100,
  maxAlong:-100,minAlong:100,maxSide:0,overhang:-100,heel:100,trunk:100,roadConflicts:0,collision:0,traffic:0}));
const fps=15;
for(let i=0;i<52*fps;i++){
  const dt=1/fps,t=dt*i;
  traffic.update(dt,away,null,null);
  animateParade(t,dt,away,0,away,dt,away,null,'toy');
  for(const [k,g] of actors.entries()){
    g.updateMatrixWorld(true);
    const a=fields[k],s=sin(g.rotation.y),c=cos(g.rotation.y),p=g.position,size=g.scale.x;
    if(a.p)a.travel+=p.distanceTo(a.p);
    (a.p??=new T.Vector3()).copy(p);
    assert.equal(p.y,lawn);
    assert(g.getObjectByName('Head')&&g.userData.walking);
    assert(terrain.wildlife.catContact(p.x,lawn+.4,p.z,.48,normal));
    assert(terrain.wildlife.jumpContact(p.x,lawn+.8,p.z,.79,normal));
    assert(terrain.cameraBlocked(p.x,lawn+1.2,p.z,.16,true,true));
    assert(!terrain.cameraBlocked(p.x,lawn+1.2,p.z,.16,true,true,g),'look at subject blocked itself');
    assert(terrain.cameraBlocked(p.x,lawn+1.2,p.z,.16,true,true,actors[1-k]),'other animal lost solidity');
    assert(!terrain.cameraBlocked(p.x,lawn+2.1*size+.5,p.z,.16,true,true));
    assert(terrain.wildlife.blocksArrival({near:(x,z,r)=>hypot(x-p.x,z-p.z)<r}));
    for(const b of others)a.animal=min(a.animal,p.distanceTo(b.position)-g.userData.clearance-(b.userData.clearance??3));
    a.ringmaster=min(a.ringmaster,p.distanceTo(terrain.pedestrian.g.position)-g.userData.clearance-3.31);
    for(const [id,x,z] of front)a.door=min(a.door,hypot(x-p.x,z-p.z)-g.userData.clearance);
    for(const [along,width] of [[-.67,.78],[0,.86],[.76,1.05],[1.36,.71],[1.95,.53]]){
      const x=p.x+along*s*size,z=p.z+along*c*size,r=size*width+walks[k].aside;
      a.bank=min(a.bank,margin(x,z,true)-r);
      for(const b of probes.plants){const d=hypot(b.x-x,b.z-z)-b.size-r;if(d<a.plants){a.plants=d;a.site=[b,x,z,along];}}
      a.track=min(a.track,clearanceAt(x,lawn+1.4*size,z)-r);
      if(streetPlan.nearRoad(x,z,r))a.roadConflicts++;
      if(traffic.contact(x,lawn+.84,z,r))a.traffic++;
      for(const h of [.5,1.1,1.71]){
        if(terrain.blocked(x,lawn+h*size,z,r,true,null,false))a.collision++;
      }
    }
    g.traverse(n=>{
      if(!n.isMesh||n.material.transparent)return;
      const pos=n.geometry.attributes.position;
      for(let j=0;j<pos.count;j++){
        q.fromBufferAttribute(pos,j).applyMatrix4(n.matrixWorld);
        const x=q.x-p.x,z=q.z-p.z,u=(x*c-z*s)/size,v=(x*s+z*c)/size;
        a.maxAlong=max(a.maxAlong,v);a.minAlong=min(a.minAlong,v);a.maxSide=max(a.maxSide,abs(u));
        const gap=min(hypot(u,v-Math.max(-.88,min(1.12,v)))-1.055,hypot(u,v-max(1.12,min(1.77,v)))-.846);
        if(gap>a.overhang){a.overhang=gap;a.part=[n.name,n.parent.name,u,v];}
        if(n.name==='Feet')a.heel=min(a.heel,q.y-lawn);
        if(n.parent.name==='Trunk')a.trunk=min(a.trunk,q.y-lawn);
      }
    });
  }
}
for(const a of fields)console.log(JSON.stringify(a));
for(const a of fields){
  assert(a.travel>43&&a.bank>.1&&a.plants>0&&a.door>0&&a.animal>0&&a.ringmaster>0&&a.track>2.3,'field clearance');
  assert(a.heel>-.000001&&a.trunk>.07&&a.overhang<.001,'coat inside guard');
  assert.equal(a.roadConflicts+a.collision+a.traffic,0);
}
