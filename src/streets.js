import {nearCity} from './city-plan.js?v=69';
const {hypot}=Math;
// District anchors spread with the shoreline. Widths, doors and vehicles use metres.
export const district=([x,z])=>[61+(x-61)*1.1,1+(z-1)*1.1];
const loop=[[-72,-95],[-72,86],[-61,112],[-37,144],[143,144],[167,128],
  [184,108],[204,61],[205,-74],[182,-115],[145,-137],[37,-137],[5,-135],[-55,-134],[-72,-114]].map(district);
// The north/south market route now continues through to the avenue.
const market=[[47,108],[184,108]].map(district);
const north=[[86,-136.98],[86,-115],[182,-115]].map(district);
// Tie the avenues into openings in the inner crash barrier.
const gates=[[6,205,1],[109,92,144],[190,-55,120],[233,-72,40],
  [309,-72,-115],[416,144,-137],[481,205,-71]].map(([i,x,z])=>[i,...district([x,z])]);
const junctions=gates.map(([,x,z])=>[x,z]).concat([[47,144],[47,108],[184,108],[86,-137],[182,-115],[92,108],[145,108],[145,143],[144,-115]].map(district));
export function rounded(path,closed){
  const result=[],mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  for(let i=0;i<path.length;i++){
    const b=path[i],a=path.at(i-1),c=path[(i+1)%path.length];
    if(!closed&&(!i||i===path.length-1)){result.push(b);continue;}
    const edge=p=>mix(b,p,Math.min(.4,8/hypot(b[0]-p[0],b[1]-p[1])));
    const u=edge(a),v=edge(c);
    for(let j=0;j<=9;j++){
      const t=j/9;
      result.push(mix(mix(u,b,t),mix(b,v,t),t));
    }
  }
  if(closed)result.push(result[0]);
  return result;
}
// Shared by the road mesh, traffic lanes, driving surface and grass mesh.
export function makePlan(coastExit) {
  // Offset the two mouths of each approach. Ease the centreline through
  // the bend and align its ends with the normals of the receiving roads.
  function approach([i,x,z],k){
    const [u,v]=coastExit(i);
    const angle=[0,Math.PI/2,Math.atan2(3,-4),Math.PI,Math.PI,-Math.PI/2,0][k];
    const d=hypot(u-x,v-z)*.41;
    const [a,b]=coastExit(i-1),[c,h]=coastExit(i+1);
    const f=d/hypot(c-a,h-b);
    return Array.from({length:41},(_,j)=>{
      const t=j/40,s=1-t;
      const at=(p,q,m,n)=>p*s*s*s+3*t*s*s*(p+m)+3*s*t*t*(q-n)+q*t*t*t;
      return [at(x,u,d*Math.cos(angle),f*(h-b)),at(z,v,d*Math.sin(angle),f*(a-c))];
    });
  }
  const streets=[rounded(loop,true),rounded(market,false),rounded(north,false),
    ...[[[92,108],[92,144]],[[145,108],[145,143]],[[144,-115],[144,-137]]].map(path=>path.map(district)),
    ...gates.map(approach)];
  const segments=[];
  for(const road of streets)for(let j=1;j<road.length;j++){
    const [x,z]=road[j-1],u=road[j][0]-x,v=road[j][1]-z;
    if(u*u+v*v>.0001)segments.push([x,z,u,v,1/(u*u+v*v)]);
  }
  function distance(x,z,limit){
    let d2=limit*limit;
    for(let i=0;i<segments.length;i++){
      const [a,b,u,v,s]=segments[i];
      const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)*s));
      d2=Math.min(d2,(x-a-u*t)**2+(z-b-v*t)**2);
    }
    return Math.sqrt(d2);
  }
  function nearRoad(x,z,pad=0){
    const r=3.68+pad;
    return nearCity(x,z,pad)||distance(x,z,r)<r;
  }
  return {streets,nearRoad,gates,junctions,distance};
}
