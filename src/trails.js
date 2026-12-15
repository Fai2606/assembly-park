// Horizontal station plans, shared by the collision mesh and the scenery.
// A room ends at a chord at every doorway. Its other sides stay closed.
// [x,z,height,radius]. Radius zero means an open threshold.
const {PI,cos,sin,sqrt,hypot,abs}=Math,tau=2*PI;
const unit=x=>Math.max(0,Math.min(1,x));
function plan(nodes,links,railHeight=3.84){
  const rooms=nodes.map(([x,z,y,r])=>({x,z,y,r,gaps:[],walls:[]}));
  const fences=[],tiles=[],covered=[];
  function wall(a,b,room){
    if(room)room.walls.push([a,b]);
    fences.push([a,b]);
  }
  const lines=links.map(([a,b,bend=0,type=0,w=1.89],i)=>{
    const A=rooms[a],B=rooms[b],d=hypot(B.x-A.x,B.z-A.z),nx=(B.x-A.x)/d,nz=(B.z-A.z)/d;
    const ends=[A,B].map(({r,gaps},j)=>{
      if(!r)return 0;
      const t=Math.atan2(nz,nx)+j*PI,v=Math.asin(w/r);
      gaps.push([(t-v+tau)%tau,2*v]);return sqrt(r*r-w*w);
    });
    const length=d-ends[0]-ends[1],count=Math.ceil(length/.42);
    const frames=[];
    for(let k=0;k<=count;k++){
      const t=k/count,h=ends[0]+length*t,m=bend*sin(PI*t)**2;
      // Open starts meet a landing on a constant-X plane. Square the first
      // section to it, even if the chamber ahead is a little off-axis.
      // Both the rendered strip and the walkable triangles use this frame.
      const angle=k===0&&!A.r?0:Math.atan2(nz,nx)+Math.atan(bend*PI*sin(t*tau)/length);
      const x=A.x+nx*h-nz*m,z=A.z+nz*h+nx*m;
      const y=A.y+(B.y-A.y)*(t-.059*sin(t*tau)),dx=-sin(angle),dz=cos(angle);
      const p=(s,u=0)=>[x+s*dx,y+u,z+s*dz];
      frames.push({p,x,y,z,angle});
      if(type)covered.push({x,y,z,w});
      if(k){
        const prev=frames[k-1];
        for(const s of [-w,w])wall(prev.p(s),p(s));
        tiles.push([prev.p(-w),prev.p(w),p(w),p(-w),i]);
      }
    }
    return {a,b,w,type,frames,length};
  });
  for(const node of rooms){
    const {gaps,r,x,y,z}=node;
    if(!r)continue;
    gaps.sort((a,b)=>a[0]-b[0]);
    for(let i=0;i<gaps.length;i++){
      const start=gaps[i][0]+gaps[i][1],end=i+1===gaps.length?gaps[0][0]+tau:gaps[i+1][0];
      if(start>end)throw Error('Crossed doors at '+[x,z]);
      const n=Math.ceil((end-start)*r/.38);
      const at=k=>[x+r*cos(start+(end-start)*k/n),y,z+r*sin(start+(end-start)*k/n)];
      for(let k=0;k<n;k++)wall(at(k),at(k+1),node);
    }
  }
  // Index the swept strips once, so crossing a bridge never teleports a
  // pedestrian on the floor below to the highest matching surface.
  const buckets=new Map(),key=(x,z)=>Math.floor(x/4)*100+Math.floor(z/4);
  function add(points,field,object){
    const xs=points.map(p=>p[0]),zs=points.map(p=>p[2]);
    for(let i=Math.floor((Math.min(...xs)-1)/4);i<=Math.floor((Math.max(...xs)+1)/4);i++)
      for(let j=Math.floor((Math.min(...zs)-1)/4);j<=Math.floor((Math.max(...zs)+1)/4);j++){
        const id=i*100+j;
        if(!buckets.has(id))buckets.set(id,{walls:[],faces:[]});
        buckets.get(id)[field].push(object);
      }
  }
  for(const [a,b] of fences)add([a,b],'walls',[a,b]);
  for(const {x,y,z,r,walls} of rooms){
    if(r)for(const [a,b] of walls)add([[x,y,z],a,b],'faces',[[x,y,z],a,b]);
  }
  for(const {a,b,w,frames} of lines){
    for(const [i,k] of [[a,0],[b,frames.length-1]]){
      const {x,y,z,r}=rooms[i],frame=frames[k];
      if(r)add([[x,y,z],frame.p(w),frame.p(-w)],'faces',[[x,y,z],frame.p(w),frame.p(-w)]);
    }
  }
  for(const [a,b,c,d,i] of tiles){
    // The last two fields reconstruct the lateral position across a curved
    // span. A tube's ceiling drops towards the side walls.
    const w=lines[i].w;
    add([a,b,c],'faces',[a,b,c,w,1]);
    add([a,c,d],'faces',[a,c,d,w,0]);
  }
  const none=[];
  function height(x,z,foot,overhead=false){
    let best=-Infinity,limit=Infinity;
    for(const [a,b,c,w,k] of buckets.get(key(x,z))?.faces||none){
      const dx=x-a[0],dz=z-a[2],u=b[0]-a[0],v=b[2]-a[2],s=c[0]-a[0],t=c[2]-a[2];
      const det=u*t-v*s,m=(dx*t-dz*s)/det,n=(dz*u-dx*v)/det;
      if(m<-.0001||n<-.0001||m+n>1.0001)continue;
      const h=a[1]+m*(b[1]-a[1])+n*(c[1]-a[1]);
      if(h>foot+.93||h<=best)continue;
      best=h;
      if(overhead){
        const offset=w?(2*(m+k*n)-1)*w:0;
        limit=h+(w?1.44+sqrt(Math.max(0,w*w-offset*offset)):3.28);
      }
    }
    return overhead?limit:best;
  }
  function blocked(x,z,r,eye,foot){
    const data=buckets.get(key(x,z));
    if(!data)return false;
    if(eye){
      const h=height(x,z,eye+.02);
      if(h>eye-.12&&h<eye+.61)return true;
    }
    for(const [a,b] of data.walls){
      const dx=b[0]-a[0],dz=b[2]-a[2];
      const k=unit(((x-a[0])*dx+(z-a[2])*dz)/(dx*dx+dz*dz));
      const dy=(eye||foot)-a[1]-k*(b[1]-a[1]);
      if(dy< -2.19||dy>(eye?railHeight:.98))continue;
      if((x-a[0]-dx*k)**2+(z-a[2]-dz*k)**2<(r+.092)**2)return true;
    }
    return false;
  }
  // Blend into the low chase view on the approaches as well as inside.
  function tunnel(x,z,y){
    let weight=0;
    for(const f of covered){
      if(Math.abs(y-f.y)>1.6)continue;
      const d=(x-f.x)**2+(z-f.z)**2;
      if(d<=(f.w+.35)**2)return 1;
      weight=Math.max(weight,unit((28-d)/23));
    }
    return weight;
  }
  return {rooms,lines,height,blocked,tunnel};
}

export const prismNet=plan([
  [4.87,0,.052,0],[16,0,3.64,3.25],[17,-10.1,3.64,3.47],[34,-9.9,7.9,3.76],
  [51,-8.22,8.85,3.32],[51,9.22,8.85,3.88],[25,.5,9.08,3.91],[10,10.39,7.4,3.82],
  [26,10,3.64,3.54],[39,2,3.64,3.51],[51,-8.22,.052,0],[10,0,8.01,3.23],[16,11.22,.052,0],
  [24.4,0,3.64,3.24],[10,-3.73,8.01,0]
],[
  [0,1,.23],[1,2,0],[2,3,-1.19,1],[3,4,-1.62],[4,5,-1.89,3],[5,6,2.33,1],[6,11,1.43],[11,7,0],
  [7,8,1.54],[1,12,-.36,0,1.77],[8,9,1.17,2],[9,3,-.4],[9,10,1.29],
  [1,13,.23],[13,8,-.31,0,1.73],[11,14,0,0,1.47]
],1.26);
export const playNet=plan([
  [46.35,-11.245,3.16,0],[46.35,11.245,3.16,0],
  [58,-11,.076,3.32],[58,11,.076,3.32],[58,0,.076,3.28],
  [71,-10.95,3.36,3.41],[71,10.95,3.36,3.41],[71,0,2.14,3.64],
  [85,-10.81,6.55,3.67],[85,10.81,6.55,3.67],[85,0,8.22,3.77],
  [60.86,0,6.55,0]
],[
  [0,2,.57,1],[1,3,-.57,1],[2,4,.36,2],[4,3,-.35,2],
  [2,5,-.46,2],[3,6,.42,1],[4,7,.69,1],
  [5,7,-.19,2],[6,7,.19,2],[5,8,.78,1],[6,9,-.78,2],
  [8,10,-.24,2],[9,10,.24,1],[10,11,1.22,3]
]);
