import * as T from '../vendor/three.module.min.js';
import { performer } from './performers.js?v=54';
import { Figure } from './menagerie.js?v=54';
import { garland } from './nightlights.js?v=54';

const {PI,cos,sin}=Math;
const navy=0x254657,green=0x275c9b,red=0xe94457,cream=0xfff7e1,gold=0xffdb35;

// The envelope is lofted fore and aft. Paint the longitudinal gores
// directly on the hull, including the two narrow bands at the stern.
export function airship(parent){
  const ship=new T.Group();ship.name='Park airship';parent.add(ship);
  ship.scale.setScalar(1.32*1.1);
  const f=new Figure(ship);
  const rings=[[-24,.65],[-22,2.74],[-19,4.34],[-16,5.72],[-15.4,5.93],
    [-14.1,6.36],[-13.6,6.51],[-9,7.58],[-3,8.16],[5,8.3],[11,7.97],
    [15,7.26],[18.7,5.82],[21.3,3.55],[22.5,1.64],[22.8,.03]];
  // Like the tree trunk, share the normal around and along the loft.
  // Keep paint boundaries sharp without splitting the lighting at a stripe.
  const normals=rings.map(([z,r],j)=>{
    const [a,u]=rings[Math.max(0,j-1)],[b,v]=rings[Math.min(rings.length-1,j+1)];
    const slope=j===0?(v-r)/(b-z):j===rings.length-1?(r-u)/(z-a):
      ((v-r)/(b-z)+(r-u)/(z-a))*.5;
    return Array.from({length:20},(_,i)=>
      new T.Vector3(sin(i*PI/10),cos(i*PI/10),-slope).normalize());
  });
  const hull=[];
  const at=([z,r],i)=>[sin(i*PI/10)*r,cos(i*PI/10)*r,z];
  for(let j=1;j<rings.length;j++)for(let i=0;i<20;i++){
    const p=at(rings[j-1],i),q=at(rings[j-1],i+1),r=at(rings[j],i+1),s=at(rings[j],i);
    const k=Math.min(i,19-i);
    const c=j===4||j===6?gold:j===5||j<=2?red:j>=14?green:
      k===4?0xffde52:k===5?red:k>5?green:k===0?0xffe1a1:cream;
    f.tri(c,p,r,q);f.tri(c,p,s,r);
    const lo=normals[j-1],hi=normals[j],n=(i+1)%20;
    hull.push(lo[i],hi[n],lo[n],lo[i],hi[i],hi[n]);
  }
  f.rod(gold,[0,0,22.21],[0,0,23.53],1.8,.44,14);
  // Tailplanes with swept edges, painted tips and a small rudder.
  for(let k=0;k<4;k++){
    const a=k*PI/2;
    const end=(x,y,z)=>[x*cos(a)+y*sin(a),y*cos(a)-x*sin(a),z];
    for(const s of [-1,1]){
      const p=end(s*.27,1,-23),q=end(s*.27,1,-12);
      const r=end(s*.21,8.6,-19.7),u=end(s*.21,8.6,-24.6);
      const t=end(s*.17,10.8,-22.4),v=end(s*.17,10.8,-25);
      f.tri(green,p,q,r);f.tri(green,p,r,u);
      f.tri(red,u,r,t);f.tri(red,u,t,v);
    }
    for(const [[y,z],[b,c]] of [[[1,-12],[8.6,-19.7]],[[8.6,-19.7],[10.8,-22.4]],
      [[10.8,-22.4],[10.8,-25]],[[10.8,-25],[8.6,-24.6]],[[8.6,-24.6],[1,-23]]]){
      const w=t=>t>10?.17:t>8?.21:.27;
      const p=end(-w(y),y,z),q=end(w(y),y,z),r=end(w(b),b,c),s=end(-w(b),b,c);
      f.tri(cream,p,q,r);f.tri(cream,p,r,s);
    }
  }
  // Suspended passenger cabin with a wraparound windscreen.
  f.form(navy,0,0,2,[[-12.6,2.57,8.21],[-11.69,4.23,11.48],[-11.26,4.27,11.68]],.19);
  const glass=new Figure(ship),passengers=[];
  const frame=[[2.12,-2.73],[2.12,6.73],[1.61,7.79],[-1.61,7.79],
    [-2.12,6.73],[-2.12,-2.73],[-1.61,-3.79],[1.61,-3.79]];
  const panel=y=>frame.map(([x,z])=>[x,y,z]);
  glass.join(0xc6f9ff,panel(-11.26),panel(-9.36));
  const windows=glass.finish().children.at(-1);
  windows.name='Gondola glass';
  windows.material=new T.MeshBasicMaterial({color:0xaeecff,transparent:true,opacity:.122,
    depthWrite:false,side:T.DoubleSide});
  windows.material.forceSinglePass=true;
  for(const [x,z] of frame)f.rod(navy,[x,-11.32,z],[x,-9.28,z],.095,.095,8);
  f.block(cream,0,-11.245,2,4.26,.092,11.62,.18);
  f.block(navy,0,-9.393,2,4.385,.131,11.65,.18);
  const cast=[['goose',1.04],['pig',.91],['koala',1.1],['sheep',.88],['doe',.814]];
  f.block(cream,0,-9.15,2,4.74,.46,12,.23);
  f.block(gold,0,-11.73,2,4.27,.53,10.42,.24);
  const rotors=[];
  for(const s of [-1,1]){
    for(const z of [-2,6])f.rod(navy,[s*1.5,-9.13,z],[s*3,-6.55,z],.17);
    for(let i=0;i<cast.length;i++){
      const z=2+(i-2)*1.892;
      if(i)f.box(navy,s*2.12,-10.34,z-.946,.151,1.92,.118);
      const seat=new T.Group();ship.add(seat);
      seat.position.set(s*1.135,-11.195,z);seat.rotation.y=s*PI/2;
      const [kind,size]=cast[s<0?i:cast.length-1-i];
      const {body,head}=performer(seat,kind,size,i%3);
      // Only the koala sits. Hooves stand on the deck and geese perch.
      const ledge=kind==='koala'?.165:kind==='goose'?.123:0;
      if(ledge)f.block(red,s*1.06,-11.195+ledge/2,z,1.41,ledge,1.09);
      body.position.set(0,ledge,kind==='koala'?0:-.132);
      passengers.push(t=>head.rotation.set(.11+.094*cos(t),.36*sin(.67*t),.032*cos(t)));
    }
    f.rod(navy,[s*1.88,-11.65,-1.77],[s*5.18,-9.74,-1.67],.212);
    f.rod(red,[s*5.23,-9.74,-3.26],[s*5.23,-9.74,-.22],.78,1.06,10);
    f.rod(cream,[s*5.23,-9.74,-.25],[s*5.23,-9.74,.76],1.06,.37,10);
    const rotor=new T.Group();ship.add(rotor);rotors.push(rotor);
    rotor.position.set(5.23*s,-9.74,-3.49);
    const blade=new Figure(rotor);
    blade.block(navy,0,0,0,.49,5.42,.29,.37);
    for(const tip of [-1,1])blade.block(gold,0,tip*2.59,0,.49,.44,.32);
    blade.rod(gold,[0,0,-.57],[0,0,.35],.37,.47);blade.finish();
  }
  const skin=f.finish().children.at(-1).geometry.attributes.normal;
  hull.forEach((n,i)=>skin.setXYZ(i,n.x,n.y,n.z));
  garland(ship,[[0,0,23.52],[0,10.8,-23.4],[-10.8,0,-23.4],[10.8,0,-23.4]],
    [0xffd780,0xff6245,0x56ffd2,0xff6245],4.1);
  // In ship space, a section through the envelope is a piecewise linear
  // profile. Use its slope for glancing impacts around the nose and stern.
  const local=new T.Vector3(),inverse=new T.Matrix4(),near=new T.Vector3();
  const cabin=new T.Box3(new T.Vector3(-2.37,-12.6,-4),new T.Vector3(2.37,-8.92,8));
  const fins=[];
  for(let i=0;i<4;i++){
    const point=(y,z)=>new T.Vector3(y*sin(i*PI/2),y*cos(i*PI/2),z);
    const edge=[point(1,-23),point(1,-12),point(8.6,-19.7),point(10.8,-22.4),point(10.8,-25)];
    for(let j=2;j<edge.length;j++)fins.push(new T.Triangle(edge[0],edge[j-1],edge[j]));
  }
  function contact(point,radius,normal){
    if(point.distanceToSquared(ship.position)>(32*ship.scale.x)**2)return 0;
    local.copy(point).applyMatrix4(inverse);
    const {x,y,z}=local,r=radius/ship.scale.x;
    if(Math.abs(x)>11+r||y>11+r||y< -13-r||z>23.6+r||z< -25-r)return 0;
    let depth=0;
    const d=Math.hypot(x,y);
    for(let i=1;i<rings.length;i++){
      const [a,u]=rings[i-1],[b,v]=rings[i];
      if(z<a||z>b)continue;
      const slope=(v-u)/(b-a);
      depth=r+(u+slope*(z-a)-d)/Math.hypot(1,slope);
      if(depth>0)normal.set(d?x/d:0,d?y/d:1,-slope);
      break;
    }
    function round(pad){
      const gap=local.distanceTo(near);
      if(gap>0&&pad+r-gap>depth){
        normal.subVectors(local,near);depth=pad+r-gap;
      }
    }
    if(z>20){near.set(0,0,T.MathUtils.clamp(z,22,23.15));round(1.81-.99*(near.z-22));}
    if(z< -23.5){near.set(0,0,-24);round(.65);}
    if(z< -11)for(const fin of fins){
      fin.closestPointToPoint(local,near);round(.27);
    }
    if(y< -7){
      cabin.clampPoint(local,near);
      if(local.equals(near)){
        // The gondola can sweep over a stationary bird during a view change.
        let gap=Infinity;
        for(const axis of ['x','y','z'])for(const sign of [-1,1]){
          const d=sign*((sign<0?cabin.min:cabin.max)[axis]-local[axis]);
          if(d<gap){gap=d;normal.set(0,0,0)[axis]=sign;}
        }
        depth=r+gap;
      }else round(0);
      for(const side of [-1,1]){
        near.set(side*5.23,-9.74,T.MathUtils.clamp(z,-3.4,.1));round(1.05);
        const reach=Math.max(1,Math.hypot(x-side*5.23,y+9.74)/2.72);
        near.set(side*5.23+(x-side*5.23)/reach,-9.74+(y+9.74)/reach,-3.49);round(.23);
      }
    }
    if(depth<=0)return 0;
    normal.transformDirection(ship.matrixWorld);
    return depth*ship.scale.x;
  }
  function update(time){
    const a=.78+time*PI/90;
    ship.position.set(61+147.4*cos(a),115+4*sin(a*3),1+119.9*sin(a));
    ship.rotation.set(-.023*cos(a*3),Math.atan2(-134*sin(a),109*cos(a)),.045*sin(a*2),'YXZ');
    rotors.forEach((r,i)=>r.rotation.z=(i?1:-1)*time*9.1);
    passengers.forEach((pose,i)=>pose(time+2.1*i));
    ship.updateWorldMatrix(true,false);
    inverse.copy(ship.matrixWorld).invert();
  }
  update(0);
  return {update,contact};
}
