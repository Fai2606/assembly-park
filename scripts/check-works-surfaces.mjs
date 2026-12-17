// Detect actual differently coloured, coplanar triangles. Shared edges have
// zero area. Work in the lab's local frame so the same test covers both wings.
import * as T from '../vendor/three.module.min.js';
import assert from 'node:assert/strict';
const paint=new Proxy(function(){return paint;},{get(_,k){return k===Symbol.toPrimitive?()=>0:paint;}});
globalThis.document={createElement:()=>({getContext:()=>paint})};
globalThis.location={search:process.argv.includes('--lite')?'?quality=lite':'?quality=full'};
globalThis.Path2D=function(){return paint;};
globalThis.matchMedia=()=>({matches:false});
const {colourWorks}=await import('../src/paintworks.js');
const park=new T.Group(),works=colourWorks(park,new Set()),root=park.getObjectByName('Colour Works');
const visitor=root.position.clone(),planes=new Map(),hits=new Map();
works.update(0,1/30,visitor,visitor,'cat');
park.updateMatrixWorld(true);
assert(root.getObjectByName('Colour laboratory'));
const inverse=root.matrixWorld.clone().invert();
const round=x=>Math.round(x*1e5)/1e5;
function overlap(a,b){
  let p=a;
  for(let i=0;i<3;i++){
    const [x,y]=b[i],[u,v]=b[(i+1)%3];
    const distance=([s,t])=>(u-x)*(t-y)-(v-y)*(s-x);
    const sign=Math.sign(distance(b[(i+2)%3]));
    const q=[];
    for(let k=0;k<p.length;k++){
      const r=p[k],s=p[(k+1)%p.length],d=sign*distance(r),e=sign*distance(s);
      if(d>=0)q.push(r);
      if(d*e<0)q.push(r.map((x,j)=>x+(s[j]-x)*d/(d-e)));
    }
    if(q.length<3)return 0;
    p=q;
  }
  return Math.abs(p.reduce((sum,[x,y],i)=>sum+x*p[(i+1)%p.length][1]-y*p[(i+1)%p.length][0],0))/2;
}
// Sample the actual CMY facets at rest, separately for each outlet.
const {cmy}=await import('../src/enamel-tools.js');
const tips=Array.from({length:3},()=>[0,0,0]);
root.traverseVisible(mesh=>{
  if(!mesh.isMesh||mesh.isInstancedMesh||mesh.material.transparent)return;
  const {index,attributes:{position,color}}=mesh.geometry;
  if(!color)return;
  const channels=cmy.map(code=>{
    const target=new T.Color(code);
    if(color.normalized)target.fromArray(target.toArray().map(x=>Math.round(x*255)/255));
    return target.getHexString();
  });
  const m=inverse.clone().multiply(mesh.matrixWorld);
  for(let i=0;i<(index?.count??position.count);i+=3){
    const ids=[i,i+1,i+2].map(n=>index?index.getX(n):n);
    const c=new T.Color().fromBufferAttribute(color,ids[0]).getHexString();
    const pts=ids.map(n=>new T.Vector3().fromBufferAttribute(position,n).applyMatrix4(m).toArray().map(round));
    const channel=channels.indexOf(c);
    if(channel!==-1){
      if(pts.every(([x,y,z])=>y>5.76&&y<6&&Math.hypot(x,z)<1.02))tips[0][channel]++;
      if(pts.every(([x,y,z])=>Math.abs(x)>6.41&&Math.abs(x)<6.46&&Math.hypot(y-2.15,z)<.78))
        tips[pts[0][0]<0?1:2][channel]++;
    }
    for(let axis=0;axis<3;axis++){
      if(!pts.every(p=>p[axis]===pts[0][axis]))continue;
      const key='xyz'[axis]+'='+pts[0][axis];
      const a=pts.map(p=>p.filter((_,j)=>j!==axis));
      const xs=a.map(p=>p[0]),ys=a.map(p=>p[1]);
      const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys);
      if(r-l<.00001||b-t<.00001||!overlap(a,a))continue;
      const list=planes.get(key)??[];
      for(const other of list){
        if(other.c===c||l>=other.r||r<=other.l||t>=other.b||b<=other.t)continue;
        const area=overlap(a,other.a);
        if(area<.000001)continue;
        const label=key+' '+[c,other.c].sort().join(' / ');
        const issue=hits.get(label)??{area:0,at:[Math.max(l,other.l),Math.max(t,other.t)]};
        issue.area+=area;hits.set(label,issue);
      }
      list.push({a,c,l,r,t,b});planes.set(key,list);
    }
  }
});
const issues=[...hits].sort((a,b)=>b[1].area-a[1].area).filter(([,v])=>v.area>.00001);
for(const [name,v] of issues.slice(0,50))console.log(name,round(v.area),v.at.join(','));
console.log(planes.size,'planes. Overlaps:',issues.length);
assert.equal(issues.length,0);
for(const counts of tips)assert(counts[0]>0&&counts.every(n=>n===counts[0]),'Missing CMY panels '+counts);
console.log('CMY triangles per outlet (overhead, left, right)',tips);

// Inspect real animated vertices in the room frame, independently of the
// plunger's own local pose. Include both release and rebound at 60 Hz.
const button=root.getObjectByName('Paint release'),rest=button.position.y;
const boss=root.getObjectByName('zebra'),head=boss.getObjectByName('Head');
const rover={nextColour:new T.Color(0x239164),skin:0,respray(){}};
visitor.z-=6.26;
works.enter(visitor,visitor.z-.5,Math.PI,rover);
assert(works.active);
let low=rest,high=0,contact=0,nearest=Infinity;
const point=new T.Vector3(),matrix=new T.Matrix4(),bounds=new T.Box3();
for(let i=1;i<=350;i++){
  works.update(i/60,1/60,visitor,visitor,'drive');
  works.advance(1/60,visitor,rover);
  park.updateMatrixWorld(true);
  bounds.setFromObject(boss,true).applyMatrix4(inverse);
  assert(bounds.min.y>=3.775,'Hooves in tool chest');
  assert(bounds.min.z>-6.87,'Tail through backboard');
  high=Math.max(high,bounds.max.y);
  low=Math.min(low,button.position.y);
  head.traverse(mesh=>{
    if(!mesh.isMesh)return;
    matrix.multiplyMatrices(inverse,mesh.matrixWorld);
    const attr=mesh.geometry.attributes.position;
    for(let j=0;j<attr.count;j++){
      point.fromBufferAttribute(attr,j).applyMatrix4(matrix);
      const d=Math.hypot(point.x-button.position.x,point.z-button.position.z);
      if(d>.243)continue;
      const gap=point.y-button.position.y;
      assert(gap>=-.003,'Nose clips button');
      if(Math.abs(gap)<.003&&button.position.y<rest-.16){
        contact++;
        nearest=Math.min(nearest,d);
      }
    }
  });
}
assert(high<7.185,'Head through overhead beam');
assert(contact&&nearest<.04&&rest-low>.2&&low>5.463,'Button stroke or contact failed');
assert.equal(button.position.y,rest);
console.log('Nose presses and releases. Stroke',round(rest-low),'closest to centre',round(nearest),
  'headroom to beam height',round(7.185-high));
