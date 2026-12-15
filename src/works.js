// Geometry budgets for the underground works only. Small fittings share
// the same smooth side normals as the large drums. Keep the end caps flat.
import {Figure as Facets} from './menagerie.js?v=43.6';
import {Figure as Scenic,PI,tau,sin,cos} from './scenics.js?v=42.5';
export * from './scenics.js?v=42.5';

export class Figure extends Scenic {
  rod(c,p,q,r,end=r,n=0){
    const d=Math.max(r,end);
    const sides=d<.025?4:d<.096?6:d<.21?8:d<.45?10:d<1.1?14:d<2.6?20:28;
    // Preserve explicit profiles on bezels, seats and large cylinders.
    Facets.prototype.rod.call(this,c,p,q,r,end,Math.max(sides,d<.21?Math.min(n,8):n));
  }
}
export function drum(f,c,x,y,z,r,h,top=r,n=0){
  f.rod(c,[x,y,z],[x,y+h,z],r,top,n);
}

export function oval(f,c,x,y,z,w,h=w,d=w,n=0,m=0,start=-PI/2,stop=PI/2){
  const base=f.xyz.length,size=Math.max(w,h,d);
  const segments=size<.10?7:size<.19?8:size<.4?10:size<.85?14:size<1.6?18:26;
  n=Math.max(segments,size<.19?0:n);
  m=Math.max(3,Math.ceil((stop-start)*segments/tau),size<.19?0:m);
  let prev;
  for(let j=0;j<=m;j++){
    const a=start+j*(stop-start)/m,b=cos(a),ring=[];
    for(let i=0;i<n;i++)ring.push([x+w*b*sin(i*tau/n),y+h*sin(a),z+d*b*cos(i*tau/n)]);
    // Ellipsoids get analytical normals in Scenic.finish, so omit the
    // extra seam-smoothing pass for these latitude bands.
    if(prev)Facets.prototype.join.call(f,c,prev,ring);
    prev=ring;
  }
  (f.balls??=[]).push([base,f.xyz.length,x,y,z,w,h,d]);
}
