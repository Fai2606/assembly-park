// Read just the static avenue triangles before scenery batching. Streets
// do not participate in bird collision, and the paint stands above the
// asphalt. Keep only position buffers and compact local triangle numbers.
export function birdPaving(avenues){
  const cells=new Map(),roads=[];
  const cell=x=>Math.floor(x/4);
  const key=(i,k)=>i*1024+k;
  for(const mesh of avenues?.children??[]){
    if(!mesh.userData.pavement)continue;
    const p=mesh.geometry.attributes.position.array,road=roads.length;
    roads.push(p);
    for(let i=0;i<p.length;i+=9){
      const x=p[i],z=p[i+2],u=p[i+3],v=p[i+5],a=p[i+6],b=p[i+8];
      const right=cell(Math.max(x,u,a)),top=cell(Math.max(z,v,b));
      for(let j=cell(Math.min(x,u,a));j<=right;j++)for(let k=cell(Math.min(z,v,b));k<=top;k++){
        const id=key(j,k);
        let slot=cells.get(id);
        if(!slot)cells.set(id,slot=[]);
        slot.push(i*256+road);
      }
    }
  }
  for(const [id,list] of cells)cells.set(id,new Uint32Array(list));
  return (x,z)=>{
    const tris=cells.get(key(cell(x),cell(z)));
    let y=-Infinity;
    if(tris)for(const id of tris){
      const p=roads[id&255],i=id>>>8,a=p[i],b=p[i+2];
      const u=p[i+3]-a,v=p[i+5]-b,s=p[i+6]-a,t=p[i+8]-b;
      const det=u*t-v*s;
      if(Math.abs(det)<1e-8)continue;
      const f=((x-a)*t-(z-b)*s)/det,g=((z-b)*u-(x-a)*v)/det;
      if(f>=0&&g>=0&&f+g<=1)y=Math.max(y,p[i+1]+f*(p[i+4]-p[i+1])+g*(p[i+7]-p[i+1]));
    }
    return y;
  };
}
