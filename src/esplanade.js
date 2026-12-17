import { address } from './directory.js?v=54';
import { gates,nearRoad } from './avenues.js?v=54';
import { garland } from './nightlights.js?v=54';
import * as T from '../vendor/three.module.min.js';
import { Figure } from './menagerie.js?v=54';
import { controlRoom } from './control-room.js?v=54';
import { da,segments,roadPoint,hillRoof,bridge,tunnel,lawn,groundAt } from './land.js?v=43.6';

const {sin,cos,PI}=Math;
const white=0xfffbed,sea=0x197c88,steel=0x395577,brass=0xffb840,red=0xf26041;
const at=(i,d,y)=>roadPoint(i*da,d,y);
const group=(parent,name,x=0,y=0,z=0)=>{
  const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g;
};
function quad(f,c,a,b,d,e) {f.tri(c,a,b,d);f.tri(c,a,d,e);}
function panel(f,c,i,j,d,h,u,y) {
  quad(f,c,at(i,d,h),at(j,d,h),at(j,u,y),at(i,u,y));
}
// Subdivide at the same stations as the terrain, including both traffic
// lanes. Keep the running surface separate from the solid barriers.
export function causeway(park) {
  const beacons=[];
  for(let k=0;k<segments;k+=8){
    const surface=new Figure(group(park,'Asphalt'));
    const rim=new Figure(group(park,'Crash barriers'));
    for(let i=k;i<k+8;i++) {
      const span=Math.abs(i+.5-bridge)<=17, bore=Math.abs(i+.5-tunnel)<11;
      panel(surface,bore?0x45495b:0x666c77,i,i+1,-5.2,.076,5.2,.076);
      if(i%3===0)panel(surface,white,i,i+1,-.102,.099,.102,.099);
      for(const s of [-1,1]) {
        const exit=s<0 && gates.some(([k])=>Math.min(Math.abs(i+.5-k),segments-Math.abs(i+.5-k))<5.5);
        if(!exit)panel(surface,white,i,i+1,s*4.45,.096,s*4.59,.096);
        if(span){
          panel(rim,steel,i,i+1,s*5.17,.073,s*5.17,-1.06);
          panel(rim,white,i,i+1,s*5.22,-.13,s*5.22,-.48);
        }
        // Open the inside rail at intervals to let cars enter from the park.
        if(exit&&!span&&!bore)continue;
        const u=5*s;
        rim.rod(steel,at(i,u,-.06),at(i,u,1.08),.108,.096,5);
        for(const h of [.52,.94])rim.rod(span?white:0xdbe4dc,at(i,u,h),at(i+1,u,h),.13,.13,5);
        if(i%3===0){
          rim.rod(brass,at(i,u,1),at(i,u,1.24),.12);
          if(s>0||bore||span)beacons.push(at(i,u,1.265));
        }
      }
      if(span)panel(rim,steel,i,i+1,-5.18,-1,5.18,-1);
      if(Math.abs(i-bridge)===16){
        // Both shoes sit over the same crossbeam, clear of the carriageway.
        for(const s of [-1,1]){
          rim.rod(steel,at(i,s*4.57,-1.15),at(i,s*4.57,-7.7),.76,1.05,10);
          rim.rod(steel,at(i,s*5.56,-1.38),at(i,s*5.56,.13),.61,.54,10);
        }
        rim.rod(steel,at(i,5.64,-1.28),at(i,-5.64,-1.28),.52);
      }
    }
    surface.finish().children[0].userData.pavement=true;
    rim.finish();
  }
  // Bowstring arch bridge, with a deep blue fascia and paired hangers.
  for(const s of [-1,1]){
    const f=new Figure(group(park,'Coral Sound Bridge'));
    const arch=i=>at(i,s*5.52,.19+17.31*(1-((i-bridge)/16)**2));
    for(let i=bridge-16;i<bridge+16;i++){
      f.rod(red,arch(i),arch(i+1),.49,.49,9);
      f.rod(red,at(i,5.46*s,.2),at(i+1,5.46*s,.2),.42);
      if(i%2===0)f.rod(brass,at(i,5.52*s,.25),arch(i),.118);
      if(i%6===0 && Math.abs(i-bridge)<11 && s>0)
        f.rod(red,arch(i),at(i,-5.52,arch(i)[1]-at(i,0,0)[1]),.24);
    }
    f.finish();
  }
  garland(park,beacons,0xffbf67,2.89);
  mountainTunnel(park);
}

// Each arch, lining and hillside shares one cross-section. A single face
// spans each pair of samples so there are no open joints between blocks.
function mountainTunnel(park){
  const cuts=48,foot=1.5,r=6.04,rise=4.84;
  const arc=Array.from({length:cuts+1},(_,j)=>[r*cos(PI*j/cuts),foot+rise*sin(PI*j/cuts)]);
  const outline=[[r,-.06],...arc,[-r,-.06]];
  const sides=Array.from({length:11},(_,j)=>r+(17-r)*(j+1)/11);
  const ridge=[...sides.slice().reverse(),...arc.map(p=>p[0]),...sides.map(d=>-d)];
  const roof=(i,d)=>at(i,d,hillRoof(i*da)*(1-T.MathUtils.smoothstep(Math.abs(d),3,17))-.075);
  for(let i=tunnel-11;i<tunnel+11;i++){
    const f=new Figure(group(park,'Summit tunnel'));
    for(let j=0;j<ridge.length-1;j++){
      const a=ridge[j],b=ridge[j+1];
      quad(f,Math.abs(a)>12?0x80be50:0x9ad153,roof(i,a),roof(i+1,a),roof(i+1,b),roof(i,b));
    }
    for(let j=0;j<outline.length-1;j++){
      const a=outline[j],b=outline[j+1];
      const light=j===9||j===40;
      quad(f,light?0xffe2a4:i%4===0?0x417381:0x345476,
        at(i,...a),at(i,...b),at(i+1,...b),at(i+1,...a));
    }
    if(i%4===0&&i>tunnel-10){
      for(let j=0;j<cuts;j++){
        const line=(k,n)=>at(k,arc[n][0]*.994,foot+(arc[n][1]-foot)*.994);
        quad(f,white,line(i,j),line(i,j+1),line(i+.11,j+1),line(i+.11,j));
      }
    }
    f.finish();
  }
  for(const s of [-1,1]){
    const i=tunnel+s*11,a=i*da;
    const f=new Figure(group(park,'Tunnel portal'));
    for(let j=0;j<ridge.length-1;j++){
      const base=k=>{
        const d=ridge[k];
        return at(i,d,Math.abs(d)<=r?arc[k-sides.length][1]:-.075);
      };
      const x=ridge[j],y=ridge[j+1];
      // The two end strips close against the vertical jambs.
      const outer=Math.max(Math.abs(x),Math.abs(y))>r;
      quad(f,sea,outer?at(i,x,-.075):base(j),outer?at(i,y,-.075):base(j+1),roof(i,y),roof(i,x));
    }
    const profile=(j,w,push)=>{
      const [x,y]=outline[j],ground=j===0||j===outline.length-1;
      const p=at(i,x*(1+w/r),ground?y:foot+(y-foot)*(1+w/rise));
      p[0]-=s*sin(a)*push;p[2]+=s*cos(a)*push;
      return p;
    };
    const bevel=[[0,0],[0,.27],[.11,.37],[.86,.37],[.98,.25],[.98,-.03]];
    for(let j=0;j<outline.length-1;j++){
      const stone=(j>0&&j<=cuts&&Math.floor((j-1)/3)%2===0)?brass:white;
      for(let k=1;k<bevel.length;k++){
        const p=bevel[k-1],q=bevel[k];
        quad(f,k===1?0x377482:stone,profile(j,...p),profile(j+1,...p),profile(j+1,...q),profile(j,...q));
      }
    }
    f.finish();
  }
}

// Mid-century lookout, streamlined terminal and stepped deco skyscrapers.
export function skyline(park,x,z,kind,size,angle=0){
  const building=group(park,'Skyline',x,lawn+.18,z);
  building.rotation.y=angle;building.scale.setScalar(size);
  const f=new Figure(building),glass=0x275376,mint=0x66cabb;
  if(kind===1)f.block(sea,0,-.41,0,16.55,1.1,16.55,.089);
  if(kind===2)f.block(sea,0,-.41,0,19.5,1.04,9.48,.28);
  if(kind===0) {
    const disk=(y,r,h,c,t=r)=>f.rod(c,[0,y,0],[0,y+h,0],r,t,24);
    const crown=4,crownDepth=.6;
    disk(0,6,1,sea);disk(1,5,crown-1,glass);disk(crown,6,crownDepth,white);
    const footY=crown+crownDepth*.5,waistY=18;
    // Seat each strut inside the crown. Keep the original slope and
    // taper above it, where the supports are visible.
    const cut=(footY-.2)/(waistY-.2);
    const footOffset=T.MathUtils.lerp(4.6,1.54,cut),footRadius=T.MathUtils.lerp(1,.68,cut);
    for(let i=0;i<3;i++){
      const a=i*2*PI/3;
      // The two slopes meet on a single horizontal octagon. Separate
      // capped rods left a sawtooth seam where the colours changed.
      const ring=(d,y,r)=>Array.from({length:8},(_,j)=>
        [d*sin(a)+r*cos(j*PI/4),y,d*cos(a)+r*sin(j*PI/4)]);
      const waist=ring(1.54,waistY,.68);
      f.join(white,ring(footOffset,footY,footRadius),waist);
      f.join(red,waist,ring(4,30,1));
    }
    disk(0,1.4,31,sea);disk(25,2.5,.66,brass);
    disk(28,3,3,white,11);disk(31,11,.68,red);
    const y=37.59;
    disk(y,11.7,.46,white);disk(y+.46,10,2.2,0xe62d42,3.5);
    disk(y+2.66,3.5,1,white,1);disk(y+3.66,.33,10,red,.085);
    disk(y+9.66,1.12,.9,white);disk(y+13.66,.56,.83,brass,.15);
  } else if(kind===1){
    // Setbacks, fluted ribs, lantern and spire.
    for(const [level,w,h] of [[0,16,14],[14,12.6,13],[27,9.4,12],[39,6.1,6],[45,3,4]]){
      f.block(glass,0,level+h*.5,0,w,h,w,.09);
      for(let j=2;j<h;j+=2)f.block(sea,0,level+j,0,w+.24,.39,w+.24,.11);
      for(let k=-2;k<=2;k++)for(const s of [-1,1]){
        const a=k*w*.21,b=s*w*.501,c=k===0?brass:white;
        f.box(c,a,level+h*.5,b,.49,h+.34,.58);
        f.box(c,b,level+h*.5,a,.58,h+.34,.49);
      }
      f.block(brass,0,level+h-.3,0,w+.76,.69,w+.76,.1);
    }
    f.rod(white,[0,49,0],[0,57,0],.99,.12);
    f.rod(red,[0,57,0],[0,58,0],.39);
  }else{
    f.block(red,0,6,0,19,12,9,.3);
    for(let j=0;j<3;j++){
      const y=4*j;
      f.block(glass,0,y+2,0,19.48,2.5,9.5,.32);
      f.block(white,0,y+3.6,0,21,.72,11,.32);
      for(const s of [-1,1])for(let i=-3;i<=3;i++) f.box(mint,i*1.9,y+2,s*4.8,.17,2.63,.19);
    }
    f.block(sea,-4,13,0,9,2,6,.22);
    for(const s of [-1,1])f.rod(white,[s*6,12,0],[s*6,14,0],.28);
    f.rod(brass,[6,13,0],[6,24,0],.28);
    const centre=[6,20,0];
    for(let k=0;k<12;k++){
      const a=k*PI/6;
      f.rod(k%2?brass:red,centre,[6+sin(a)*(k%2?2.42:3.6),20+cos(a)*(k%2?2.42:3.6),0],.39,.05);
    }
    f.rod(white,[6,20,-.6],[6,20,.6],1.25,1.25,12);
  }
  f.finish();
  return building;
}
export function waterfront(park,exhibitBounds) {
  causeway(park);
  // The lookout at the bridge is a landmark for approaching drivers.
  const [x,,z]=at(411,-23,0);
  const tower=skyline(park,x,z,0,1.16);
  address(tower,57,'Control tower',false,11.6,11.6,{side:0,round:true,reach:1.47});
  // Clusters of cypress and umbrella pines trace the changing elevation.
  for(const [j,side] of [[46,-25],[108,-21],[121,-26],[157,-11],[210,-11],[254,-24],[278,-10],[340,7.5],[373,-8],[461,-9],[146,-21]]){
    for(let n=0;n<7;n++){
      const k=j+2.15*(n-3),d=side+sin(n*4.1)*3.3;
      const [x,y,z]=at(k,d,0);
      // Leave the strip between the two roads clear for the giant's stride.
      if(j===108&&x>101)continue;
      if(nearRoad(x,z,2)||groundAt(x,z)===null||Math.abs(d)<7||Math.abs(k-bridge)<20)continue;
      const layers=n%2?5:6,w=n%2?2.32:1.68;
      const root=new T.Vector3(x,y,z);
      if(exhibitBounds.some(box=>box.distanceToPoint(root)<w*1.1))continue;
      const g=group(park,'Coast pine',x,y,z);
      const f=new Figure(g);
      const h=4.8+cos(n*3.7+j)*1.6;
      f.rod(0x795343,[0,-.67,0],[0,h*1.36,0],.36,.086);
      if(j===340)g.position.y=lawn+hillRoof(k*da)*(1-T.MathUtils.smoothstep(Math.abs(d),3,17))-.52;
      const shades=n%3?[0x175846,0x247659,0x329267,0x68aa56]:[0x184c4c,0x216961,0x358878,0x6aae7a];
      for(let b=0;b<layers;b++){
        const r=w*(1-.66*b/layers),y=h*.48+b*(h*.26+.17);
        const edge=(i,s,t)=>{
          const a=PI*i/9+b*2.38+j;
          const d=s*r*(1+.086*cos(7*a+n));
          return [d*sin(a),y+t+(i%2?.14:-.11)*s*r,d*cos(a)];
        };
        for(let i=0;i<18;i++){
          const a=edge(i,1,0),u=edge(i+1,1,0),c=edge(i+1,.56,r*.72),d=edge(i,.56,r*.72);
          const tip=[0,y+Math.max(r*1.53,2.18),0];
          f.tri(shades[0],[0,y+.08,0],a,u);
          f.tri(shades[1+i%2],a,u,c);f.tri(shades[1+i%2],a,c,d);
          f.tri(shades[b===layers-1?3:2],d,c,tip);
        }
      }
      f.finish();
    }
  }
  return controlRoom(tower);
}
