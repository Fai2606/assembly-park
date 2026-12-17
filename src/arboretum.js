import {prop} from './prop.js';
import * as T from '../vendor/three.module.min.js';
import {makeCast} from './menagerie.js?v=54';
import {Figure,group,hose,drum,floorShade,sides,sin,cos,PI} from './scenics.js?v=54';
import {gardeners,bedHeight,terrace,stairStart} from './decks.js?v=45';

const colours=[0x29604c,0x548057,0x7a994f,0x335a43,0x406c54,0x69945e];
export function foliage(parent,x,z,size,kind,y=(x>stairStart?terrace:0)+bedHeight(x,z)){
  const g=group(parent,x,y,z,x*1.71),f=new Figure(g);
  g.scale.setScalar(size);
  // Palm trunks have compressed old leaf scars at the crown.
  const palm=kind===0,trunk=palm?2.17:0;
  if(palm)for(let i=0;i<19;i++)drum(f,i%2?0x867052:0x695137,0,trunk*i/19,0,.124-i*.002,trunk/19,.109-i*.002);
  for(let j=0;j<(palm?13:10);j++){
    const a=j*2.39996,dx=cos(a),dz=sin(a),t=j/12;
    const w=kind===1?.293:kind===2?.227:.182;
    const r=(1.122+.11*cos(j*4))*(1-.633*t);
    const rise=palm?.11+t:.24+1.44*t;
    const c=colours[(j+kind*2)%6],fold=colours[(j+kind*2+1)%6];
    const pt=(u,s=0,h=0)=>[dx*u*r-dz*s,trunk+rise*u+(.28+.26*(palm?1:.38))*sin(PI*u)+h,dz*u*r+dx*s];
    hose(f,[0x779555],palm?.019:.012,[pt(0),pt(.28),pt(.54),pt(.79),pt(.991)],8);
    if(palm||kind===3){
      for(let k=1;k<14;k++)for(const sign of sides){
        const u=k/15,w=sign*(palm?.26:.18)*sin(PI*u)**.57;
        const b=pt(u+.102,w,-.107),m=pt(u+.072,w*.68,-.031);
        f.tri(c,pt(u),m,b);f.tri(fold,pt(u),pt(u+.067),m);
        f.tri(fold,pt(u+.067),m,b);
      }
    }else{
      // Split banana blades and rippled, solid elephant ears.
      const blade=(k,s)=>{
        const t=k/12,u=.27+.73*t;
        const edge=w*sin(PI*t)**(kind===1?.53:.79)*(kind===1?1.29-.58*t:1);
        return pt(u-.09*t*t*Math.abs(s),s*edge,-Math.abs(s)*edge*(.39+.24*cos(17*t)));
      };
      for(let k=0;k<12;k++)for(const s of sides){
        const inside=blade(k,0),next=blade(k+1,0),v=blade(k,s);
        const u=blade(k+1-(kind===2&&k%3===1?.38:0),s);
        f.tri(s===1?c:fold,inside,v,next);f.tri(c,v,u,next);
        if(k%2)f.tri(0x99ac65,inside,blade(k+.117,0),blade(k+.74,s*.89));
      }
    }
  }
  if(kind===2){
    // Curved spikes of alternating coral and apricot bracts.
    for(let j=0;j<3;j++){
      const h=1.39+.44*sin(j*4),p=[.324*cos(2*j),h,.274*sin(2*j)];
      f.rod(0x466849,[0,0,0],p,.018);
      for(let i=0;i<7;i++){
        const [x,y,z]=p,u=(i%2?1:-1)*(.19-.013*i);
        f.rod(i%2?0xb7362b:0xf08145,[x,y+.049*i,z],[x+u,y+.123+.049*i,z+.04],.059,.005);
      }
    }
  }
  f.finish();
  return {g,x,z,tilt:0};
}
// A raised paper-thin vein keeps the folds legible when seen edge-on.
export function fritillary(parent,x,y,z,scale,seed){
  const insect=group(parent,x,y,z),body=new Figure(insect),wings=[];
  insect.scale.setScalar(scale);
  const black=0x392933,spot=0xffedc7;
  body.rod(black,[0,0,-.3],[0,0,.28],.024,.046);
  for(const s of sides){
    body.rod(black,[0,0,.24],[s*.13,.072,.43],.009);
    const pivot=group(insect),f=new Figure(pivot);
    const p=(u,v,h=0)=>[s*u,h,v];
    const root=p(.02,0,.035);
    const tip=[[.05,.14],[.48,.48],[.74,.51],[.7,.23],[.61,.03],[.43,-.032],[.52,-.17],[.45,-.41],[.23,-.39],[.028,-.18]];
    for(let j=1;j<tip.length;j++){
      const edge=(i,r)=>p(tip[i][0]*r,tip[i][1]*r,.035*(1-r));
      const a=edge(j-1,.82),b=edge(j,.82),c=edge(j-1,1),d=edge(j,1);
      f.tri(j%3?0xdd6429:0xffbb4c,root,a,b);
      f.tri(black,c,d,a);f.tri(black,a,b,d);
      f.rod(black,root,a,.009);
      if(j!==5)f.rod(spot,edge(j,.91),edge(j,.916),.026);
    }
    f.finish();wings.push({s,pivot});
  }
  body.finish();
  return t=>{
    const a=seed+t*1.27;
    insect.position.set(x+.82*sin(a),y+.21*sin(3.5*a)+.24*cos(a),z+.53*sin(a*2));
    insect.rotation.set(-.16+.12*sin(a),Math.atan2(.82*cos(a),1.06*cos(a*2)),.23*sin(a),'YXZ');
    for(const {s,pivot} of wings)pivot.rotation.z=s*(.33+.81*sin(t*19+seed));
  };
}
export function* arboretum(parent){
  const plants=[];
  for(const s of sides){
    for(const [x,z,k,h] of [[6.15,10.51,0,2.35],[8.27,9.35,1,1.21],[7.62,4.54,2,1.02],[5.06,7.2,3,1.27],
      [13.86,13.2,3,1.58],[15.61,10.24,1,2.03],[18.4,12.91,2,1.46],[18.8,5.79,3,1.16],
      [23.36,12.8,0,2.74],[25,10.93,2,1.53],[28.58,12.41,1,1.75],[26.11,4.98,1,1.23],[29.44,5.42,2,.89]]){
      plants.push(foliage(prop(parent,'Foliage'),x,s*z,h,k));
      if(plants.length%4===0)yield;
    }
  }
  const moves=[],visitor=new T.Vector3(),cast=makeCast(moves,new Set());
  for(const [name,x,z,scale,yaw] of gardeners){
    const y=x<stairStart?0:terrace;
    const h=y+(name==='hornbill'?.78:bedHeight(x,z));
    const animal=group(parent);
    cast(animal,name,[x,h,z],scale,yaw,name==='doe'?'grazing':'watch');
    floorShade(animal,h+.025,[[x,z,.67*scale,1.09*scale,.46,yaw]]);
  }
  for(const [i,[x,y,z]] of [[6.1,1.75,-3.5],[15.4,2.23,3.21],[26.3,2.15,-2.64],[23.9,2.61,9.62]].entries())
    moves.push(fritillary(parent,x,y,z,.27+i*.025,i*2.41));
  let last=0;
  return (t,x,z)=>{
    const dt=Math.min(.08,Math.max(0,t-last));last=t;
    parent.localToWorld(visitor.set(x,1.51,z));
    for(const run of moves)run(t,dt,visitor);
    for(const p of plants){
      const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
      p.tilt=T.MathUtils.damp(p.tilt,Math.max(0,1-d/2.35),8,dt);
      const k=(.31+.113*sin(10*t))*p.tilt/Math.max(.39,d);
      p.g.rotation.set(.018*sin(t+p.x)-k*dz,p.x*1.71,.014*cos(t+p.z)+k*dx,'ZXY');
    }
  };
}
