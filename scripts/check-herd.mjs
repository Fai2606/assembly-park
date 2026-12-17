import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';

const paint=new Proxy(function(){return paint;},{get(_,k){return k===Symbol.toPrimitive?()=>0:paint;}});
globalThis.document={createElement:()=>({getContext:()=>paint})};
globalThis.location={search:process.argv.includes('--lite')?'?quality=lite':'?quality=full'};
globalThis.matchMedia=()=>({matches:false});
globalThis.Path2D=function(){return paint;};

const {makeCast,balancingElephant,dairyCollar}=await import('../src/menagerie.js?v=54');
const {wildlife}=await import('../src/wildlife.js?v=54');
const {mobile,packSurface}=await import('../src/mobile.js?v=43.6');

function inspect(root){
  let triangles=0,indexed=0;
  root.traverse(part=>{
    if(!part.isMesh)return;
    const g=part.geometry,n=g.attributes.position.count;
    assert.ok(n>0,root.name+' empty mesh');
    for(const attr of Object.values(g.attributes)){
      assert.equal(attr.count,n);
      assert.ok(attr.array.every(Number.isFinite),root.name+' invalid attribute');
    }
    if(g.index){
      assert.ok(g.index.array.every(i=>i<n));
      indexed++;
    }
    triangles+=(g.index?.count??n)/3;
    if(mobile)packSurface(g);
  });
  assert.ok(indexed>0,root.name+' lost smooth contours');
  return triangles;
}

const {catFeet,catStride,herdFeet,strideLength,restLeg}=await import('../src/footfalls.js?v=61');
const {catIdle}=await import('../src/cat-sit.js?v=65');
const {playableCat}=await import('../src/bobtail.js?v=57');
const {catEye,kitten,seatCats}=await import('../src/kittens.js?v=57');
assert(catEye.pupil>=.74 && catEye.pupil+catEye.inset<1,'keep a narrow, unbroken white rim');

// Sample the real triangle edges so a section also works between rings.
function section(mesh,axis,at){
  const {attributes:{position},index}=mesh.geometry;
  const bounds=new T.Box3(),a=new T.Vector3(),b=new T.Vector3();
  const vertex=(v,i)=>v.fromBufferAttribute(position,index?index.getX(i):i).applyMatrix4(mesh.matrixWorld);
  for(let i=0;i<(index?.count??position.count);i+=3)for(let j=0;j<3;j++){
    vertex(a,i+j);
    vertex(b,i+(j+1)%3);
    if(a[axis]===b[axis])continue;
    const t=(at-a[axis])/(b[axis]-a[axis]);
    if(t>=0&&t<=1)bounds.expandByPoint(a.lerp(b,t));
  }
  assert(!bounds.isEmpty(),'section should cross the mesh');
  return bounds;
}

function checkForelegs(cat){
  cat.root.updateMatrixWorld(true);
  for(const {hip,front} of cat.legs)if(front>0){
    const centres=[.23,.43,.61].map(f=>{
      const {min,max}=section(hip.children[0],'y',f*cat.height);
      return (min.z+max.z)/2;
    });
    assert(Math.max(...centres)-Math.min(...centres)<.022,cat.root.name+' bowed foreleg '+centres);
  }
}

// Catch an inside-out fold even when the wrist doesn't touch the floor.
function checkNormals(foot,label){
  const {index,attributes:{position:p,normal:n}}=foot.geometry;
  const u=new T.Vector3(),v=u.clone(),w=u.clone(),shading=u.clone();
  for(let i=0;i<index.count;i+=3){
    const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2);
    shading.fromBufferAttribute(n,a).add(u.fromBufferAttribute(n,b)).add(v.fromBufferAttribute(n,c));
    u.fromBufferAttribute(p,a);
    v.fromBufferAttribute(p,b).sub(u);w.fromBufferAttribute(p,c).sub(u);
    assert(v.cross(w).dot(shading)>0,label+' folded triangle '+i/3);
  }
}
// Walk a full stride over the ground. Check the actual deformed soles in
// world space, including vertex packing, rather than sampling the gait curve.
function checkCycle(body,legs,cat){
  const name=body.name;
  assert.equal(legs.length,4,name);
  // The upper thigh must make its own silhouette beyond the rump while
  // the lower leg keeps the original stance. Measure the resting meshes.
  if(cat||['dairy','horse','zebra','doe','stag','bison','pig','boar'].includes(name)){
    body.updateMatrixWorld(true);
    const torso=(cat?.body??body).children.find(o=>o.isMesh);
    if(name==='bison')for(const leg of legs){
      // Compare the actual skin in three horizontal slices above the hoof.
      // A strong upper leg should still show below the belly on all four.
      const cross=y=>section(leg.children[0].children[0],'y',y).getSize(new T.Vector3());
      const pastern=cross(.156),shin=cross(.27),thigh=cross(.555);
      assert(pastern.x<shin.x&&pastern.z<shin.z,'flared buffalo pastern');
      assert(thigh.x>1.8*shin.x&&thigh.z>2*shin.z,'thin buffalo thigh');
    }
    const v=new T.Vector3();
    for(const leg of legs.filter(l=>l.position.z<0)){
      const height=cat?.height??leg.userData.height;
      let outer=0;
      leg.traverse(o=>{
        if(!o.isMesh)return;
        const p=o.geometry.attributes.position;
        for(let i=0;i<p.count;i++){
          v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);
          if(v.y>height*.77)outer=Math.max(outer,Math.abs(v.x));
        }
      });
      const rump=section(torso,'z',leg.position.z);
      const ratio=outer/(leg.position.x>0?rump.max.x:-rump.min.x);
      assert(ratio>1.05&&ratio<1.25,name+' thigh-to-rump ratio '+ratio);
    }
  }
  const original=new Map();
  for(const leg of legs)leg.traverse(m=>{
    if(m.isMesh)original.set(m,m.geometry.attributes.position.array.slice());
  });
  // Track the same vertex even when the toe is just about to roll.
  const samples=legs.map(leg=>{
    const foot=leg.children[0].isMesh?leg.children[0]:leg.children[0].children[0];
    const attr=foot.geometry.attributes.position;
    let k=0;
    for(let l=1;l<attr.count;l++)if(attr.getY(l)<attr.getY(k))k=l;
    const sole=[];
    for(let i=0;i<attr.count;i++)if(attr.getY(i)<attr.getY(k)+.012)sole.push(i);
    return {foot,attr,k,sole};
  });
  // Every corner of the four open cuffs must coincide with a vertex
  // and normal on the torso throughout walking and running.
  const seams=[];
  const stitched=['pig','boar','sheep','bison'].includes(name);
  if(stitched){
    const shell=body.children.find(o=>o.isMesh),torso=shell.geometry.attributes;
    if(name==='pig'||name==='bison'){
      const base=(name==='pig'?7:8)*12;
      const joint=body.getObjectByName('Head'),head=joint.children[0].children[0];
      if(name==='bison'){
        // A long level back from hip to shoulder, with the muzzle clear of the brisket.
        const back=[-.9,-.63,-.29,.07,.39,.59].map(z=>section(shell,'z',z).max.y);
        assert(Math.max(...back)-Math.min(...back)<.08,'peaked buffalo back');
        assert(section(head,'z',1.59).min.y>section(shell,'z',.59).min.y+.22,'low buffalo muzzle');
      }
      const collar=head.geometry.attributes,pose=joint.quaternion.clone();
      const a=new T.Vector3(),b=new T.Vector3();
      for(const yaw of [-.53,0,.53])for(const tilt of [-.26,0,.24]){
        joint.rotation.set(tilt,yaw,0);
        body.updateMatrixWorld(true);
        for(let k=0;k<12;k++){
          a.fromBufferAttribute(collar.position,k).applyMatrix4(head.matrixWorld);
          b.fromBufferAttribute(torso.position,base+k).applyMatrix4(shell.matrixWorld);
          assert(a.distanceTo(b)<1e-6,'neck opened when looking around');
          a.fromBufferAttribute(collar.normal,k).transformDirection(head.matrixWorld);
          b.fromBufferAttribute(torso.normal,base+k).transformDirection(shell.matrixWorld);
          assert(a.distanceTo(b)<.015,'normal discontinuity at the shoulder');
        }
      }
      joint.quaternion.copy(pose);
      body.updateMatrixWorld(true);
    }
    for(const [j,{attr,foot}] of samples.entries()){
      const first=legs[j].userData.rim;
      assert.equal(attr.count-first,8);
      for(let k=first;k<attr.count;k++){
        const v=new T.Vector3().fromBufferAttribute(attr,k),w=new T.Vector3();
        let match=-1;
        for(let t=0;t<torso.position.count;t++){
          if(v.distanceToSquared(w.fromBufferAttribute(torso.position,t))<1e-12){match=t;break;}
        }
        assert(match>=0,'unjoined '+name+' leg');
        const normal=new T.Vector3().fromBufferAttribute(torso.normal,match);
        seams.push(()=>v.equals(w.fromBufferAttribute(attr,k))&&
          normal.equals(w.fromBufferAttribute(foot.geometry.attributes.normal,k)));
      }
    }
  }
  const box=new T.Box3(),frames=144;
  for(const run of [0,1]){
    const span=cat?catStride(cat,run):strideLength(legs,run);
    const last=legs.map(()=>null),lifted=legs.map(()=>false),landings=[];
    for(let i=0;i<=frames;i++){
      const u=i/frames,phase=2*Math.PI*u,bob=(run?(cat?.022:.024):.007)*(1-Math.cos(2*phase));
      body.position.z=span*u;
      if(cat){
        cat.body.position.y=cat.height+bob;
        cat.body.rotation.z=.023*Math.sin(phase);
        catFeet(cat,phase,1,run);
      }else{
        body.position.y=bob;
        herdFeet(legs,name,phase,1,run,bob);
      }
      body.updateMatrixWorld(true);
      assert(seams.every(check=>check()),name+' seam opened at '+phase);
      if(!cat)for(const {foot} of samples)checkNormals(foot,name+' at '+i);
      let planted=0;
      for(const [j,leg] of legs.entries()){
        box.setFromObject(leg,true);
        const y=box.min.y;
        assert.ok(y>=-.0001,name+' foot below ground at '+u+' by '+y);
        if(y>.018)lifted[j]=true;
        const {foot,attr,k}=samples[j];
        const point=new T.Vector3().fromBufferAttribute(attr,k).applyMatrix4(foot.matrixWorld);
        if(Math.abs(point.y)<.00001){
          planted++;
          if(last[j]!==null)assert(Math.abs(last[j]-point.z)<.0002,name+' slips at '+u);
          else if(i)landings.push(i);
          last[j]=point.z;
        }else last[j]=null;
      }
      if(!run)assert(planted>=2,name+' lost support at '+u);
    }
    assert(lifted.every(Boolean),name+' never lifts a foot');
    if(!run)assert.equal(new Set(landings).size,4,name+' needs four distinct beats');
  }
  // Check the inner edges of the actual soles through both turn directions.
  // The body stays facing +Z so X measures clearance across the stance.
  if(cat){cat.body.position.y=cat.height;cat.body.rotation.z=0;}
  body.position.set(0,0,0);
  const pt=new T.Vector3();
  for(const sign of [-1,1])for(let i=0;i<72;i++){
    const phase=2*Math.PI*i/72;
    if(cat)catFeet(cat,phase,1,0,null,0,1.2*sign);
    else herdFeet(legs,name,phase,1,0,0,0,.94*sign);
    body.updateMatrixWorld(true);
    const gap=[0,0];
    for(const [j,leg] of legs.entries()){
      const {foot,attr,sole}=samples[j];
      if(!cat)checkNormals(foot,name+' pivot '+sign+' at '+i);
      let inner=Infinity;
      for(const k of sole){
        pt.fromBufferAttribute(attr,k).applyMatrix4(foot.matrixWorld);
        inner=Math.min(inner,pt.x*Math.sign(leg.position.x));
      }
      gap[leg.position.z>0?1:0]+=inner;
    }
    assert(Math.min(...gap)>.005,name+' overlaps its feet on a turn');
  }
  legs.forEach(restLeg);
  for(const [mesh,positions] of original){
    assert.deepEqual(mesh.geometry.attributes.position.array,positions,name+' did not return to rest');
    assert(mesh.geometry.attributes.normal.array.every(Number.isFinite));
  }
}

for(let i=0;i<5;i++){
  const cat=playableCat(new T.Group(),i);
  assert(inspect(cat.root)<=(i===4?5200:4400));
  checkForelegs(cat);
  checkCycle(cat.root,cat.legs.map(l=>l.hip),cat);
  const rest=new Map(),idle=catIdle(),steps=new Set();
  cat.body.traverse(m=>{
    if(m.isMesh)for(const a of Object.values(m.geometry.attributes))rest.set(a,a.array.slice());
  });
  for(let frame=1;frame<=180;frame++){
    const time=frame/30,amount=idle.update(cat,1/30,true);
    if(frame<=150)assert(amount<1e-10);
    if(frame===180)assert.equal(amount,1);
    cat.body.position.y=cat.height+.012*Math.sin(3*time);
    cat.tail.rotation.set(cat.bobtail?-.83:-.2,0,.36);
    if(amount<1)catFeet(cat,0,0);
    if(!amount)continue;
    idle.apply(amount,time);
    cat.root.updateMatrixWorld(true);
    if(frame===180)checkForelegs(cat);
    const box=new T.Box3();
    let planted=0;
    for(const {hip} of cat.legs){
      box.setFromObject(hip,true);
      assert(box.min.y>-.0001,cat.root.name+' pad below ground');
      if(box.min.y<.0001)planted++;
      if(box.min.y>.04)steps.add(hip);
      if(amount===1&&hip.position.z>0){
        const gap=hip.position.x>0?box.min.x:-box.max.x;
        assert(gap>0&&gap<.012,'front paws together without overlap');
      }
    }
    assert(planted>=(amount===1?4:2),cat.root.name+' support during a sit');
    assert(box.setFromObject(cat.body,true).min.y>-.0001,'tail and body clear the floor');
  }
  assert.equal(steps.size,4,'lift all four paws before replacing them');
  idle.reset();
  for(const [attribute,array] of rest)assert.deepEqual(attribute.array,array,'restore standing mesh');
}
const riders=new T.Group();
seatCats(riders,0,2)(.25);
assert(inspect(riders)<=2850);
assert(inspect(kitten(new T.Group(),3).root)<=2600);

// Check the end points of the resting hoof at both extremes of tilt.
function checkFeet(body){
  const legs=body.children.filter(o=>o.userData.step);
  assert.equal(legs.length,4,body.name);
  for(const leg of legs){
    const {height,sole,toe}=leg.userData;
    for(const a of [-.54,0,.54]){
      const tilt=Math.sin(a);
      leg.rotation.x=a;
      leg.scale.y=(height-sole*tilt-toe*Math.abs(tilt))/(height*Math.cos(a));
      const floor=new T.Box3().setFromObject(leg,true).min.y;
      assert.ok(Math.abs(floor)<.0001,body.name+' hoof at '+floor);
    }
    leg.rotation.x=0;leg.scale.y=1;
  }
}

// These hosts also appear at the enlarged scale of the street displays.
const hosts={koala:2450,egret:1700,crane:1600,rabbit:2600,otter:3900,
  hen:2750,hedgehog:4200,seaLion:3500};
// On these animals the eyes are coloured into the face. Follow the
// connected cheek surface to exclude separate beads, noses and whiskers.
function checkEyes(root){
  const joint=root.getObjectByName('Head');
  // The tongue may be inserted before the face mesh inside the pivot.
  const head=joint.children.find(o=>o.isMesh)??joint.children[0].children.find(o=>o.isMesh)
    ??joint.getObjectByProperty('isMesh',true);
  const {index,attributes:{position:p,color:c}}=head.geometry;
  const links=Array.from({length:p.count},()=>[]);
  for(let i=0;i<index.count;i+=3){
    const a=index.getX(i),b=index.getX(i+1),d=index.getX(i+2);
    links[a].push(b);links[b].push(d);links[d].push(a);
  }
  const face=new Set([0]),eyes=new Set();
  let width=0;
  for(const i of face){
    for(const j of links[i])face.add(j);
    width=Math.max(width,Math.abs(p.getX(i))*2);
    if(Math.max(c.getX(i),c.getY(i),c.getZ(i))<.025)eyes.add(Math.sign(p.getX(i)));
  }
  assert(eyes.has(1)&&eyes.has(-1),root.name+' eyes must belong to the head surface');
  if(root.name==='egret')assert(width<.18,'slender egret skull');
  if(root.name==='otter')assert(width<.37,'otter skull narrower than shoulders');
}

function checkHost(root){
  const label=root.name;
  assert(root.getObjectByName('Head'),label+' should still turn to the guest');
  if(['egret','otter','rabbit','seaLion','hedgehog'].includes(label))checkEyes(root);
  const box=new T.Box3().setFromObject(root,true);
  assert(Math.abs(box.min.y)<.0001,label+' stance should touch the floor');
  const a=new T.Vector3(),b=a.clone(),c=a.clone();
  let parts=0;
  root.traverse(o=>{
    if(!o.isMesh)return;
    parts++;
    const {index,attributes:{position:p,normal:n}}=o.geometry;
    assert(index,label+' should preserve indexed normals');
    for(let i=0;i<n.count;i++){
      assert(Math.abs(a.fromBufferAttribute(n,i).length()-1)<.01,label+' invalid normal');
    }
    for(let i=0;i<index.count;i+=3){
      a.fromBufferAttribute(p,index.getX(i));
      b.fromBufferAttribute(p,index.getX(i+1));
      c.fromBufferAttribute(p,index.getX(i+2));
      assert(b.sub(a).cross(c.sub(a)).lengthSq()>1e-20,label+' collapsed face');
    }
  });
  assert.equal(parts,label==='rabbit'?4:['egret','crane'].includes(label)?3:2,label+' draw budget');
}

// Exercise the real beak geometry at both ends of the hat station's reach.
const {milliner}=await import('../src/performers.js');
for(const i of [0,1]){
  const station=new T.Group(),reach=milliner(station,i);
  const head=station.getObjectByName('Head'),tip=new T.Vector3(0,-.025,.675);
  const v=new T.Vector3();
  for(const [x,y,z] of [[-.44,2.24,.83],[.61,1.84,.46]]){
    reach(x,y,z);
    station.updateMatrixWorld(true);
    const goal=new T.Vector3(x,y+.106,z);
    assert(head.localToWorld(tip.clone()).distanceTo(goal)<.00001);
    let distance=Infinity;
    head.traverse(part=>{
      if(!part.isMesh)return;
      const p=part.geometry.attributes.position;
      for(let j=0;j<p.count;j++){
        v.fromBufferAttribute(p,j).applyMatrix4(part.matrixWorld);
        distance=Math.min(distance,v.distanceTo(goal));
      }
    });
    assert(distance<.00001,'bill must touch the pom');
  }
}

const limits={...hosts,elephant:3000,horse:2100,zebra:2100,doe:1450,stag:1700,dairy:1750,bison:1750,
  giraffe:2300,bear:1300,pig:1450,sheep:1300,kangaroo:1400,camel:1800,dachshund:2200,crocodile:2000,
  boar:1900,leopard:3200,komodo:2550,saurian:4000,hornbill:800,goose:670};
for(const [name,limit] of Object.entries(limits)){
  for(const size of [1,10]){
    const park=new T.Group();
    park.name='Parade scenery';
    const build=makeCast([],new Set());
    build.skip();
    build.skip();
    const g=build(park,name,[0,0,0],size,0,name==='camel'?'meadow':'grazing');
    g.userData.animateTrunk?.(.4,.016,new T.Vector3(),0);
    const count=inspect(g);
    assert.ok(count<=limit+(size>1?800:0),name+' triangle budget exceeded at '+count);
    if(Object.hasOwn(hosts,name))checkHost(g);
    if(size===1&&['pig','boar','bear','bison','doe','stag','camel','dachshund','kangaroo',
      'komodo','sheep','hornbill','goose','horse','zebra'].includes(name))checkEyes(g);
    if(name==='crocodile')assert.equal(g.scale.x,size*.85);
    if(name==='leopard'){
      let panels=0;
      g.traverse(m=>{
        if(!m.material?.defines?.SNOW_ROSETTES)return;
        assert(!m.material.map);
        assert.deepEqual(m.geometry.attributes.hidePosition.array,m.geometry.attributes.position.array);
        panels++;
      });
      assert.equal(panels,2,'rosettes follow both the body and the moving head');
    }
    if(g.userData.striding&&size===1)checkFeet(g);
    if(size===1&&g.userData.striding){
      checkCycle(g,g.children.filter(o=>o.userData.step));
      if(name==='dairy'){
        let panels=0;
        g.traverse(m=>{
          if(m.material?.defines?.HOLSTEIN_SPOTS){
            assert(!m.material.map);
            assert.deepEqual(m.geometry.attributes.hidePosition.array,m.geometry.attributes.position.array);
            panels++;
          }
        });
        assert.equal(panels,7,'cow markings span the torso, head, neck and four moving legs');
        const chest=g.children.find(n=>n.material?.defines?.HOLSTEIN_SPOTS);
        const {position:p}=chest.geometry.attributes;
        let brisket=Infinity;
        for(let j=0;j<p.count;j++)if(p.getZ(j)>.58)brisket=Math.min(brisket,p.getY(j));
        assert(brisket<.6,'the brisket should project below the chest in front of the elbow');
        const neck=g.getObjectByName('Neck');
        assert(neck.getObjectByName('Head'),'head must follow the neck');
        dairyCollar(g,0xff4422,0xffcc99);
        assert(neck.children.at(-1).isMesh,'the collar should follow the neck');
      }
    }
  }
}

// The mouth must emit the same bubbles as before the new head and jaw.
{
  const park=new T.Group(),motions=[];
  const giant=makeCast(motions,new Set())(park,'saurian',[122,-4.54,161.8],10.9,-1.34);
  const cloud=park.getObjectByName('Soap bubbles');
  for(const t of [1,5,6,19]){
    giant.userData.pace(.016);
    for(const animate of motions)animate(t,.016,new T.Vector3());
    assert.equal(cloud.visible,t===5||t===6);
    if(cloud.visible)assert(cloud.children.some(p=>p.isMesh&&p.visible&&p.position.length()>120));
  }
}

// Grass flock. Exercise a full stride through the actual wildlife update,
// including packed mobile normals and the pause between hops.
{
  const park=new T.Group(),live=new Set();park.name='Parade scenery';
  const bird=makeCast([],live)(park,'goose',[4,0,0],1,0,'walker');
  bird.userData.circuit={x:0,z:0,r:4,a:0,phase:0};
  inspect(bird);
  const herd=wildlife(park,live,()=>{});
  herd.bind({groundAt:()=>0,blocked:()=>false});
  const mesh=bird.children.filter(o=>o.isMesh);
  assert.equal(mesh.length,1);
  const {position,normal}=mesh[0].geometry.attributes;
  const rest=position.array.slice(),normals=normal.array.slice();
  const feet=bird.userData.webbedFeet;
  for(let i=0;i<=100;i++){
    const dt=i?1/169:0;
    herd.update(i/169,dt,dt);
    bird.updateMatrixWorld(true);
    for(const {ankle,end} of feet){
      for(let j=ankle;j<end;j+=3){
        const p=new T.Vector3().fromArray(position.array,j).applyMatrix4(bird.matrixWorld);
        assert(p.y>=-1e-5,'web below lawn');
      }
      if(i===40)assert(position.array[ankle+2]<rest[ankle+2]-.05,'trail the ankle');
      if(i===79)assert(position.array[ankle+2]>rest[ankle+2]+.015,'reach before landing');
    }
  }
  assert.deepEqual(position.array,rest);
  assert.deepEqual(normal.array,normals);
}

// Sample both extremes of the park's jump circuits. The shadow must
// stay on the lawn, the feet move as a pair and the lookout must
// restore the original pose exactly, even with packed normals.
const {kangarooRun}=await import('../src/bounding.js?v=65');
for(const [size,radius] of [[1.91,5.9],[1.37,8.28]]){
  const animations=[],shadow=new T.Group();
  const roo=makeCast(animations,new Set())(new T.Group(),'kangaroo',[0,0,0],size,0,'bounding');
  const {tail,pouch,joey,wrists}=roo.userData.hopRanges;
  if(size>1.5)assert(tail<pouch&&pouch<joey&&joey<wrists,'pouch and joey share the bounding rig');
  else assert.equal(joey,undefined);
  inspect(roo);
  const {position,normal}=roo.children.find(m=>m.isMesh).geometry.attributes;
  const rest=position.array.slice(),normals=normal.array.slice(),head=roo.getObjectByName('Head');
  const stance=head.position.clone(),visitor=new T.Vector3(4,1.7,4);
  const ground=(x,z)=>.3+.02*x-.01*z,run=kangarooRun(roo,shadow,ground,0,radius,0);
  let airborne=false,hops=0,tipMin=Infinity,tipMax=-Infinity;
  for(let i=0;i<=420;i++){
    const t=i/(60*1.64);
    for(const animate of animations)animate(t,1/(60*1.64),visitor);
    const gaze=head.rotation.y;
    run(t);
    const {x,y,z}=roo.position,clearance=y-ground(x,z);
    assert.equal(shadow.position.y,ground(x,z));
    assert.equal(roo.scale.y,size,'do not stretch the kangaroo');
    const soles=[Infinity,Infinity];
    for(let j=0;j<rest.length;j+=3){
      const height=position.array[j+1];
      assert(height>=-.0001,'body or tail below the feet');
      if(j<roo.userData.hopRanges.shins)continue;
      const side=rest[j]>0?1:0;
      soles[side]=Math.min(soles[side],height);
      if(rest[j+2]>.23){
        tipMin=Math.min(tipMin,position.array[j+2]);
        tipMax=Math.max(tipMax,position.array[j+2]);
      }
    }
    assert(soles.every(y=>Math.abs(y)<.0001),'both feet should leave and land together');
    if(!airborne&&clearance>.0001)hops++;
    airborne=clearance>.0001;
    if(i===330){
      assert.equal(clearance,0);
      assert.deepEqual(position.array,rest);
      assert.deepEqual(normal.array,normals);
      assert.deepEqual(head.position,stance);
      assert.equal(head.rotation.y,gaze);
    }
  }
  assert.equal(hops,4);
  assert(tipMax-tipMin>.75,'sweep the toes back, then forwards');
  assert(tipMin>(size>1.5?-.28:-.7),'keep the kick proportional to the hop');
}

// Exercise real outbound and return turns, with the same angles on a
// desktop and a lower frame rate. Include the transition over +/- pi.
for(const fps of [24,60]){
  const park=new T.Group();park.name='Parade scenery';
  const live=new Set(),build=makeCast([],live);
  const cow=build(park,'dairy',[118,0,62],2.4,0,'meadow');
  const herd=wildlife(park,live,()=>{});
  herd.bind({groundAt:()=>0,blocked:()=>false});
  const turns=[];
  let segment=[];
  for(let i=0;i<16*fps;i++){
    const prev=cow.rotation.y;
    herd.update(i/fps,1/fps,1/fps);
    const delta=cow.rotation.y-prev;
    const speed=Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta)))*fps;
    if(speed>.0001)segment.push(speed);
    else if(segment.length){turns.push(segment);segment=[];}
  }
  assert(turns.length>=2,'missing return turn');
  assert(Math.abs(turns[1].reduce((s,v)=>s+v,0)/fps-Math.PI)<.005,'incomplete about-turn');
  for(const rates of turns.slice(0,2)){
    const peak=Math.max(...rates);
    assert(peak>.4&&peak<.7,'cow turn speed');
    assert(rates[0]<peak*.1&&rates.at(-1)<peak*.1,'turn should ease at both ends');
  }
}

const {driver}=await import('../src/garage.js?v=54');
for(const kind of ['pig','doe','sheep']){
  const g=driver(kind);
  assert.ok(inspect(g)>300,kind+' driver lost its head');
}

const pivot=new T.Group(),balance=balancingElephant(pivot,2);
for(const t of [0,.7,1.3,2.1]){
  balance(t);
  pivot.updateMatrixWorld();
  pivot.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)));
}
inspect(pivot);
console.log('Animal contours, hoof contact, pivot clearance, eased turns and accessories passed.');
