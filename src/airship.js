import * as T from '../vendor/three.module.min.js';
import { Figure } from './menagerie.js?v=17';
import { garland } from './nightlights.js?v=13';

const {PI,cos,sin}=Math;
const navy=0x254657,green=0x275c9b,red=0xe94457,cream=0xfff7e1,gold=0xffdb35;

// The envelope is lofted fore and aft. Paint the longitudinal gores
// directly on the hull, including the two narrow bands at the stern.
export function airship(parent){
  const ship=new T.Group();ship.name='Park airship';parent.add(ship);
  ship.scale.setScalar(1.1);
  const f=new Figure(ship);
  const rings=[[-24,.65],[-22,2.74],[-19,4.34],[-16,5.72],[-15.4,5.93],
    [-14.1,6.36],[-13.6,6.51],[-9,7.58],[-3,8.16],[5,8.3],[11,7.97],
    [15,7.26],[18.7,5.82],[21.3,3.55],[22.5,1.64],[22.8,.03]];
  const at=([z,r],i)=>[sin(i*PI/10)*r,cos(i*PI/10)*r,z];
  for(let j=1;j<rings.length;j++)for(let i=0;i<20;i++){
    const p=at(rings[j-1],i),q=at(rings[j-1],i+1),r=at(rings[j],i+1),s=at(rings[j],i);
    const k=Math.min(i,19-i);
    const c=j===4||j===6?gold:j===5||j<=2?red:j>=14?green:
      k===4?0xffde52:k===5?red:k>5?green:k===0?0xffe1a1:cream;
    f.tri(c,p,q,r);f.tri(c,p,r,s);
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
  f.form(navy,0,0,2,[[-12.6,2.57,8.21],[-11.69,4.23,11],[-9.47,4.27,11.74],[-9.14,4.74,12]],.33);
  f.block(cream,0,-9.15,2,4.74,.46,12,.23);
  f.block(gold,0,-11.73,2,4.27,.53,10.42,.24);
  const rotors=[];
  for(const s of [-1,1]){
    for(const z of [-2,6])f.rod(navy,[s*1.5,-9.13,z],[s*3,-6.55,z],.17);
    for(let i=0;i<6;i++)f.box(0x9dd4ce,s*2.14,-10.48,-1.04+i*1.24,.11,1.27,.97);
    f.rod(navy,[s*1.88,-10.75,0],[s*5.18,-9.74,-1.67],.24);
    f.rod(red,[s*5.23,-9.74,-3.26],[s*5.23,-9.74,-.22],.78,1.06,10);
    f.rod(cream,[s*5.23,-9.74,-.25],[s*5.23,-9.74,.76],1.06,.37,10);
    const rotor=new T.Group();ship.add(rotor);rotors.push(rotor);
    rotor.position.set(5.23*s,-9.74,-3.49);
    const blade=new Figure(rotor);
    blade.block(navy,0,0,0,.49,5.42,.29,.37);
    for(const tip of [-1,1])blade.block(gold,0,tip*2.59,0,.49,.44,.32);
    blade.rod(gold,[0,0,-.57],[0,0,.35],.37,.47);blade.finish();
  }
  f.finish();
  garland(ship,[[0,0,23.52],[0,10.8,-23.4],[-10.8,0,-23.4],[10.8,0,-23.4]],
    [0xffd780,0xff6245,0x56ffd2,0xff6245],4.1);
  return time=>{
    const a=.78+time*PI/90;
    ship.position.set(61+134*cos(a),107+4*sin(a*3),109*sin(a));
    ship.rotation.set(-.023*cos(a*3),Math.atan2(-134*sin(a),109*cos(a)),.045*sin(a*2),'YXZ');
    rotors.forEach((r,i)=>r.rotation.z=(i?1:-1)*time*9.1);
  };
}
