import {Figure,group,hose,drum,PI,tau,sin,cos,sides,floorShade} from './scenics.js?v=54';
import {crewMember} from './crew.js?v=54';
import {flywheel,cast,sconce,ticket} from './foundry.js?v=54';
import {workshop,printPlates,pavement} from './pyramid-art.js';
import {hall,aisle} from './planet-hall.js';
import {castingLine,benches} from './planet-line.js';
const {ink,midnight,lapis,blue,gold,bronze,umber,cream,bulb,sand}=workshop;
const colors=[0x37638a,0xb58a52,0x736295,0x57899b,0xb99563,0x965f42];
const patina={ink:0x1f3149,gold:0xb1844e,bronze:0x754c34,cream:0xccaa79};
const crewScale=z=>z>0?.935:1;
export const deck=11.32,recess=3.2;
const posts=[[-7.681,2.827,.845,'Navigator'],[7.62,2.811,-.818,'Engineer'],[9.59,-4.41,-1.314,'Technician'],[-9.33,-6.71,1.34,'Scientist']];
// Collision is built with the park. The more expensive foundry machinery
// only joins the scene on the approach to the portico.
export function footprint(room){
  const f=new Figure(room);
  f.box(ink,0,deck/2,-13.88,28,deck,.24);
  for(const s of sides){
    f.box(ink,s*13.88,deck/2,-.96,.24,deck,26);
    f.box(ink,s*8,deck/2,11.89,12,deck,.22);
    f.box(ink,s*11.5,deck-.32,-.96,4.5,.22,26);
    f.box(ink,s*8.952,1.7,0,2.07,3.4,2.401);
    f.box(ink,s*12.87,.74,-.97,1.47,1.48,24.75);
    f.box(ink,s*10.55,.36,11.03,5.23,.72,1.33);
  }
  f.box(ink,0,7.71,11.89,4,7.23,.23);
  f.box(ink,0,deck-.32,-11.61-recess*.5,18.5,.22,4.72-recess);
  f.box(ink,0,deck-.32,10.56,18.5,.22,2.62);
  for(const [x,z] of benches){
    drum(f,ink,x,.068,z,1.56,1.46,1.56,24);
  }
  for(const s of sides)drum(f,ink,s*6.917,.068,s>0?-.681:.136,.796,2.1,.796,18);
  for(const s of sides)drum(f,ink,s*8.399,.08,7.424,1.79,3.95,1.79,24);
  for(const x of [-1.611,0,1.611])drum(f,ink,x,.08,-1.227,.524,2.1,.524,16);
  for(const [x,z] of posts)drum(f,ink,x,.08,z,.254*crewScale(z),.87);
  // The lift opens towards +Z. Its rear doubles as a partition.
  for(const s of sides){
    f.box(ink,s*3.215,3.31,-5.473-recess,2.355,6.62,2.35);
    f.box(ink,s*2.571,3.31,-7.847-recess,.786,6.62,3.17);
  }
  f.box(ink,0,5.49,-9.43-recess,4.45,10.98,.18);
  const collider=cast(f,false,true);
  collider.visible=false;
}
function powerColumns(root){
  for(const s of sides){
    const g=group(root,s*8.952),f=new Figure(g),l=new Figure(g);
    g.scale.set(.886,1,.886);
    const x=0,c=0x146064;
    f.form(c,x,.263,0,[[0,2.434,2.719],[.286,2.449,2.726,0,0,gold],[.383,2.357,2.634,0,0,cream],
      [2.951,2.091,2.467],[3.148,2.246,2.58,0,0,bronze],[3.332,2.219,2.593,0,0,cream]],.149);
    for(const v of sides){
      for(const j of sides)f.rod(cream,[x-v*1.092,.607,j*1.067],[x-v*.931,3.317,j*1.067],.121,.089,10);
    }
    for(const [y,r,h,u,tint] of [[.07,1.69,.263,1.56,ink],[.333,1.56,.146,1.55,gold],[3.53,1.36,.15,1.35,gold],
      [3.68,1.35,.251,1.17,cream],[3.93,1.17,.119,1.09,bronze],[4.049,1.09,.321,.85,c],
      [4.37,.85,.17,.85,gold],[4.54,.85,2.03,.85,midnight]])
      drum(f,tint,x,y,0,r,h,u);
    for(let j=0;j<8;j++){
      const a=j*PI/4;
      drum(f,0x766249,.846*sin(a),4.54,.846*cos(a),.046,2.03,.046,8);
      drum(l,j%2?bulb:0xbadcfb,.853*sin(a+.393),4.776,.853*cos(a+.393),.065,1.534,.046,8);
    }
    // A single dark recessed panel in each motor, clear of the gauges.
    for(const side of sides){
      f.block(cream,x,1.918,side*1.286,1.744,2.322,.198);
      f.block(c,x,1.918,side*1.352,1.638,2.221,.135);
      for(const v of sides)f.rod(gold,[v*.553,1.019,side*1.423],[v*.553,2.793,side*1.423],.024);
    }
    for(const v of sides)hose(f,[bronze],.119,[[x+v*1.033,3.58,.71],[x+v*1.37,4.12,.71],
      [x+v*1.37,6.36,.71],[x+v*.648,6.778,.54]],18);
    cast(f);cast(l,true);
  }
  const f=new Figure(root);
  for(const [y,r,h,u,c] of [[9.272,.439,.19,.439,bronze],[9.462,.439,.398,1.22,umber],[9.86,1.22,.168,1.35,cream],[10.03,1.35,.28,1.674,lapis]])
    drum(f,c,0,y,0,r,h,u);
  cast(f);
}
// The banks on either side have different jobs. One holds pigment under
// pressure while the other winds the ring press.
function flank(root,s,movers){
  const wall=group(root,s*12.08,0,-.83,-s*PI/2),f=new Figure(wall),l=new Figure(wall);
  f.box(lapis,0,.84,0,23.53,1.515,.43);
  for(let j=-8;j<=8;j++){
    f.block(ink,j*1.32,.83,.23,1.24,1.17,.21);
    for(let k=0;k<3;k++)f.box(0x354e69,j*1.32,.536+k*.287,.347,.891,.083,.038);
  }
  for(const y of [.273,1.563])f.box(patina.gold,0,y,.279,23.58,.068,.21);
  for(const i of [-1,0,1]){
    const x=i*7.44;
    if(s<0){
      for(let j=-1;j<=1;j++){
        const a=x+j*1.613,col=colors[(j+3+i+6)%6];
        drum(f,ink,a,1.61,0,.459,4.35);
        drum(f,col,a,1.921,0,.47,2.1+sin(i+j)*.85);
        for(const y of [1.573,1.86,5.211,5.53])drum(f,y===1.86||y===5.211?patina.gold:patina.cream,a,y,0,.533,.175);
        for(let k=0;k<10;k++)f.box(sand,a-.12,2.224+k*.278,.462,k%4?.108:.238,.026,.019);
        drum(f,bronze,a,5.96,0,.211,.773);
      }
    }else{
      for(const [u,h,r] of [[x-.683,4.149,.328],[x+2.269,3.417,.168]]){
        f.rod(ink,[u,h,-1.035],[u,h,.051],r,r,14);
        f.rod(gold,[u,h,-.976],[u,h,-.817],r*1.51,r*1.51,16);
      }
      const big=flywheel(wall,x-.683,4.149,.17,1.675,0xb65832,8,workshop);
      const small=flywheel(wall,x+2.269,3.417,.17,.803,0x76b4c8,6,workshop);
      movers.push(t=>{big.rotation.z=.289*t;small.rotation.z=-.621*t;});
    }
    for(const v of sides){
      const u=x+3.43*v;
      drum(f,bronze,u,1.55,.19,.089,5.26);
      for(const y of [1.91,5.87])drum(f,cream,u,y,.19,.162,.164);
    }
    sconce(f,l,x,5.94,1.205,.973,workshop);
    drum(f,bronze,x,6.469,1.205,.041,.919);
  }
  cast(f);cast(l,true);
}
function vault(g){
  const mural=printPlates(g);
  const f=new Figure(g),l=new Figure(g);
  for(let j=0;j<24;j++){
    const a=tau*j/24,b=tau*(j+1)/24;
    const p=(u,d)=>[(1.26+7.79*d)*sin(u),10.231+.562*d-.332*sin(PI*d),(.956+6.86*d)*cos(u)];
    for(let k=0;k<6;k++){
      const d=k/6,e=(k+1)/6,c=j%2?0xf5dba6:0x20416a;
      if(cos(a)<-.7&&e>.46)continue;
      f.tri(c,p(a,d),p(a,e),p(b,d));f.tri(c,p(a,e),p(b,e),p(b,d));
      if(j%2===0)f.rod(bronze,p(a,d),p(a,e),.045);
    }
    if(cos(a)<-.7)continue;
    f.rod(gold,p(a,1),p(b,1),.081);
    if(j%3===0&&Math.abs(cos(a))>.12){
      const [x,y,z]=p(a,.875);
      drum(f,bronze,x,y-1.103,z,.033,1.123);
      sconce(f,l,x,y-1.54,z,1.146,workshop);
    }
  }
  for(const side of sides){
    const wall=group(g,0,0,side>0?-13.35:11.49,side>0?0:PI);
    const d=new Figure(wall);
    if(side>0){
      d.box(lapis,0,5.265,0,5.059,10.522,.394);
      for(const y of [.542,1.942,6.377,10.146])d.box(gold,0,y,.335,5.108,.119,.283);
      for(let j=-3;j<=3;j++)d.box(blue,j*.644,4.116,.241,.437,3.716,.139);
    }
    ticket(wall,'PLANET   WORKS','D E P A R T M E N T   O F   S M A L L   W O R L D S',0,7.36,.568,8.17,0,workshop);
    for(const s of sides){
      const x=s*7.85;
      d.block(lapis,x,5.25,0,10.75,10.53,.39);
      for(const y of [.54,1.96,6.39,10.12])d.box(gold,x,y,.336,10.58,.114,.281);
      // A single painted register takes the place of seven dummy pistons.
      mural(side*x,4.156,(side>0?-13.35:11.49)+side*.268,10.213,3.846,side>0?0:PI);
      d.box(umber,x,6.26,.473,10.14,.296,1.267);
      d.box(cream,x,6.433,.525,10.236,.132,1.358);
      for(let j=-2;j<=2;j++){
        const u=x+j*1.941;
        d.box(ink,u,8.433,.232,1.703,3.537,.243);
        for(const v of sides)d.box(blue,u+v*.656,8.47,.388,.198,3.236,.147);
        d.box(sand,u,9.963,.491,1.86,.326,.459);
        d.box(gold,u,8.371,.406,.075,2.357,.107);
      }
    }
    cast(d);
  }
  cast(f);cast(l,true);
}
function paths(root){
  const lights=new Figure(root);
  // Inlaid wayfinding follows the two clear paths under the two rolling bridges.
  for(const s of sides){
    const x=2.733*s;
    for(let j=0;j<7;j++)for(const a of sides){
      const z=4.83-j*1.49;
      lights.rod(0x8bede3,[x+a*.148,.113,z],[x,.113,z-.143],.018);
    }
    for(let j=0;j<2;j++)for(const a of sides){
      const u=s*(2.128-.877*j),z=-5.49-.801*j;
      lights.rod(bulb,[u+s*(.052+a*.125),.113,z+.052-a*.125],[u-s*.129,.113,z-.129],.026);
    }
  }
  cast(lights,true);
}
export function* planetWorks(root,order){
  const ceiling=new Figure(root);
  for(const s of sides)ceiling.box(midnight,11.47*s,10.94,-.98,4.75,.17,26.2);
  ceiling.box(midnight,0,10.94,-11.57-recess*.5,18.5,.17,4.67-recess);
  ceiling.box(midnight,0,10.94,10.63,18.5,.17,2.78);
  ceiling.box(ink,0,8.38,11.86,4.48,8.49,.17);
  cast(ceiling);
  pavement(root);
  const movers=[];
  for(const s of sides){
    aisle(root,s);yield;
    flank(root,s,movers);yield;
  }
  movers.push(hall(root,recess));vault(root);yield;
  powerColumns(root);yield;
  const line=castingLine(root,order);yield;
  paths(root);yield;
  const shadows=benches.map(([x,z])=>[x,z,2.648,2.377,.75]);
  for(const s of sides)shadows.push([s*6.917,s>0?-.681:.136,1.39,1.28,.61],[s*8.952,0,2.29,1.974,.72],[s*12.4,0,2,18,.66]);
  for(const s of sides)shadows.push([s*3.17,-5.62-recess,2.06,2.31,.67]);
  const crew=[];
  for(const [x,z,a,role] of posts){
    const g=group(root,x,.088,z,a);
    g.scale.setScalar(crewScale(z));
    crew.push(crewMember(g,role));
    shadows.push([x,z,.895*crewScale(z),.547*crewScale(z),.682,a]);
    yield;
  }
  floorShade(root,.094,shadows);
  const run=(t,x,z,dt)=>{
    line.run(dt);
    for(const move of movers)move(t);
    for(const work of crew)work(t,x,z);
  };
  return {run,pads:line.pads};
}
