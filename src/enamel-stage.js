import * as T from '../vendor/three.module.min.js';
import {Figure,finish,group,drum,hose,oval,arch,rail,sign,PI,tau,sin,cos,sides} from './scenics.js?v=54';
import {mobile} from './mobile.js?v=43.6';
import {localMaterial} from './rooms.js?v=38';
import {metalHose,edge,tyre,spanner,roundel,navy,ink,ivory,magenta,slate,cyan,alloy,yellow,bulb,steel,denim,ice} from './enamel-tools.js';
import {dosingOffice,atomisers} from './enamel-line.js';
import {lift} from './enamel-show.js';

function joinery(room){
  const wall=new Figure(room),lit=new Figure(room);
  wall.box(slate,0,4.89,-7.57,23.2,5.45,.098);
  for(let i=-13;i<=13;i++){
    const x=.84*i;
    wall.box(0x758fa9,x,4.79,-7.47,.798,5.05,.072);
    wall.box(alloy,x+.37,4.79,-7.42,.032,5.013,.044);
  }
  for(const [y,h,c] of [[7.44,.42,navy],[7.18,.088,alloy],[2.33,.26,navy],[2.54,.076,alloy]])
    wall.box(c,0,y,-7.32,23.2,h,.29);
  // An alloy-and-cream safety grille around the inspection pit.
  for(let i=-8;i<=8;i++){
    const x=i*.865;
    wall.block(slate,x,1.154,-4.576,.839,1.69,.094,.063);
    wall.box(steel,x,1.16,-4.521,.705,1.5,.018);
    for(const s of sides)wall.box(alloy,x+.338*s,1.16,-4.50,.021,1.43,.021);
  }
  for(const [y,h,c] of [[2.129,.11,alloy],[1.92,.13,denim],[.134,.22,navy]])
    wall.box(c,0,y,-4.458,15.3,h,.14);
  sign(room,'Nº 30     •     AUTO   ENAMEL',0,1.157,-4.412,5.06,.686,0,'#253951','#f5f7fa');
  // The rear of the sliding entrance, seen on the last turn.
  wall.box(slate,0,6.57,6.877,23.21,1.99,.17);
  for(const y of [5.66,7.32]){
    wall.box(alloy,0,y,6.75,22.91,.071,.15);
    lit.box(bulb,0,y+.088,6.711,22.88,.042,.046);
  }
  for(const s of sides){
    wall.box(slate,9.21*s,.65,-.12,.13,.74,11.44);
    wall.box(slate,8.79*s,3.44,7.056,5.81,6.41,.17);
    for(let i=0;i<6;i++){
      const x=s*(6.18+i*.94);
      wall.box(0x607b9c,x,3.69,6.94,.883,3.66,.086);
      wall.box(alloy,x,5.3,6.86,.72,.047,.083);
    }
    wall.block(navy,5.97*s,3,7.031,.365,5.96,.24);
    wall.box(alloy,5.97*s,3,6.882,.07,5.9,.068);
  }
  sign(room,'BON   VOYAGE',0,6.161,6.748,6.45,.762,PI,'#283c57','#f6f9fc');
  // Recessed coffers, structural crown and industrial pendants.
  wall.box(0x455b78,0,7.645,0,23.1,.09,14.83);
  for(const z of [-6.71,-3.02,.14,3.37,6.49]){
    wall.box(ink,0,7.435,z,23.1,.32,.31);
    wall.box(steel,0,7.23,z,23.1,.089,.42);
    for(const s of sides){
      wall.rod(alloy,[10.8*s,5.54,z],[8.74*s,7.26,z],.088);
      const x=7.21*s;
      drum(wall,navy,x,6.51,z,.067,.78);
      drum(wall,steel,x,6.22,z,.594,.36,.21);
      drum(wall,alloy,x,6.171,z,.609,.058);
      oval(lit,bulb,x,6.153,z,.468,.177,.468,12,5);
    }
  }
  finish(wall,lit);
}
function floor(room){
  const f=new Figure(room);
  for(let j=-4;j<8;j++)for(let i=-8;i<=7;i++){
    const x=i+.5,z=j+.5;
    if(Math.hypot(x,z)<2.57||z>6.6&&Math.abs(x)>5.5)continue;
    f.box((j+i)%2?0x657d96:0x718ba5,x,.013,z,.991,.006,.991);
  }
  for(const s of sides){
    for(const [x,w,c] of [[6.82,.2,navy],[6.66,.056,ivory],[6.55,.036,yellow]])
      f.box(c,s*x,.019,1.423,w,.003,10.124);
    if(s<0)for(const [z,w,c] of [[-3.92,.11,navy],[-3.79,.044,ivory]])
      f.box(c,0,.019,z,13.88,.003,w);
    for(let j=-5;j<=5;j++){
      const z=1.13+j;
      f.box(slate,s*7.54,.8,z,.12,1.52,.957);
      f.box(steel,s*7.453,.79,z,.043,1.39,.824);
      f.box(steel,s*7.54,1.82,z,.104,.51,.86);
    }
    f.box(alloy,7.39*s,1.53,0,.096,.055,13.9);
  }
  edge(f,ivory,3.58,.047,.023);
  edge(f,[navy,ivory],3.69,.24,.023,0,0,80);
  edge(f,alloy,4.02,.034,.023);
  finish(f);
}

// Pneumatic filling lines, with tyre racks and service carts at ground level.
// The racks face across the bay. Mount them inside the existing service
// plinth, clear of the two sprays, doors, ladders and the vehicle path.
function racks(root,s,accent){
  const stand=group(root,s*7.408,0,0,-s*PI/2);
  const f=new Figure(stand);
  // Graded spanners, sockets and a coiled air line with a tyre inflator.
  const x=s*3.664;
  f.block(navy,x,1.446,0,3.522,1.564,.195,.085);
  f.block(slate,x,1.462,.096,3.342,1.301,.071,.103);
  for(const y of [.767,2.138])f.box(alloy,x,y,.124,3.39,.055,.084);
  for(let i=0;i<5;i++){
    const cx=x-1.328+i*.318,size=.479-i*.049;
    roundel(f,ink,cx,1.953,.128,.045,.102,8);
    spanner(f,cx,1.94-size,.213,size,0,i===0?yellow:ivory);
  }
  for(let i=0;i<6;i++){
    const cx=x+.116+i*.231;
    drum(f,alloy,cx,.897,.239,.092,.128+.022*i,.092,8);
  }
  f.box(ink,x+.713,.87,.232,1.56,.068,.271);
  roundel(f,ink,x+.833,1.619,.12,.467,.161,16);
  for(let i=0;i<3;i++)roundel(f,accent,x+.833,1.619,.257+i*.064,.398,.057,16);
  roundel(f,navy,x+.833,1.619,.44,.458,.053,16);
  roundel(f,steel,x+.833,1.619,.479,.327,.047,16);
  roundel(f,ink,x+.833,1.619,.516,.12,.061,10);
  hose(f,[accent],.036,[[x+1.171,1.645,.363],[x+1.371,1.54,.363],
    [x+1.515,.425,.331],[x+1.245,.244,.359],[x+.352,.433,.343],[x+.209,1.29,.306]],20);
  f.rod(ink,[x+.202,1.247,.318],[x+.147,1.59,.318],.078);
  f.rod(steel,[x+.186,1.60,.318],[x+.005,1.79,.318],.041);
  roundel(f,ink,x+.147,1.618,.252,.134,.13,12);
  roundel(f,ivory,x+.147,1.618,.366,.111,.025,12);
  f.rod(navy,[x+.146,1.619,.396],[x+.101,1.684,.396],.013);
  // Spare whitewalls on brackets. Offset the two front lips of each shelf.
  const stock=-s*2.888;
  f.block(navy,stock,1.14,.031,2.952,2.024,.113);
  for(const y of [.246,1.733]){
    f.block(steel,stock,y,.212,2.996,.196,.492,.078);
    f.box(yellow,stock,y,.456,2.869,.061,.048);
  }
  for(const k of sides){
    const at=stock+k*.68;
    tyre(f,at,1.002,.267,.651,ivory,20);
    f.box(steel,stock+k*1.394,.988,.237,.072,1.502,.295);
    f.box(ink,at,.394,.414,.538,.08,.157);
  }
  finish(f);
}

function loft(room,s,rollers){
  const root=group(room);
  const f=new Figure(root),l=new Figure(root),accent=s<0?magenta:cyan;
  // Main uprights tie the conveyor and the pump gantry into the same
  // raised plinth as the colour tanks. Pipes return to a common manifold.
  racks(root,s,accent);
  f.box(ink,s*9.57,1.747,0,3.808,.969,13.97);
  f.box(slate,s*9.58,2.175,0,3.8,.126,13.87);
  f.box(steel,s*7.59,2.178,0,.26,.093,14.11);
  f.rod(slate,[s*7.78,5.82,-6.94],[s*7.78,5.82,5.01],.236);
  for(let j=0;j<3;j++){
    const y=4.53+j*.82;
    drum(f,alloy,7.77*s,y-.16,-6.91,.273,.32,.273,12);
  }
  drum(f,slate,7.77*s,4.18,-6.91,.202,2.244,.202,12);
  drum(f,alloy,7.77*s,6.393,-6.91,.247,.084,.247,12);
  for(const [i,z] of [-4.93,-1.82,1.29,4.4].entries()){
    const x=s*10.39,c=[cyan,magenta,yellow,steel][s<0?i:3-i];
    const y=2.219;
    drum(f,navy,x,y,z,1.09,.3);
    drum(f,c,x,y+.27,z,.954,3.19);
    oval(f,c,x,5.54,z,.952,.68,.952,18,7,0);
    for(const h of [2.55,2.76,5.11,5.42])drum(f,h===5.11?ivory:alloy,x,h,z,.991,.075);
    drum(f,steel,x,6.13,z,.29,.35);
    f.box(navy,x-1*s,3.98,z,.18,1.69,.45);
    f.box(ice,x-1.115*s,3.98,z,.071,1.58,.27);
    for(let j=0;j<7;j++)f.box(ivory,x-1.18*s,3.43+.19*j,z,.081,.037,j%2?.097:.18);
    hose(f,[alloy],.137,[[x,6.35,z],[x,6.91,z],[9.45*s,6.91,z],[8.87*s,6.49,z],[8.87*s,4.71,z]],13);
    for(const x of [7.92,9.07]){
      f.box(navy,x*s,4.66,z,.09,4.84,.12);
      f.box(steel,x*s,2.404,z,.231,.337,.251);
    }
    f.rod(alloy,[s*7.86,2.451,z],[s*8.67,2.979,z],.055);
    for(const y of [3.09,4.44]){
      f.box(slate,s*8.52,y,z,1.78,.15,3.1);
      f.box(alloy,s*7.63,y+.015,z,.038,.064,3.09);
    }
    arch(f,[ivory],s*8.53,5.31,z,.77,.095,.136,14);
    if(i===1||i===2)continue;
    f.block(slate,8.46*s,3.87,z,1.61,1.27,1.046,.15);
    for(const k of sides){
      f.box(navy,8.46*s,3.71,z+k*.528,.929,1.05,.057);
      arch(f,[alloy],8.46*s,3.67,z+k*.577,.482,.08,.09,14);
    }
    for(const a of [-.36,0,.36])oval(l,bulb,7.634*s,4.04,z+a,.078,.078,.078,7,4);
  }
  for(const z of [-5.4,5.54]){
    f.block(navy,8.15*s,2.54,z,1.72,.84,.91,.1);
    f.block(accent,8.04*s,2.99,z,1.77,.23,.99,.14);
    for(const k of sides){
      drum(f,alloy,7.51*s,3.03,z+.404*k,.066,2.24,.066,7);
      oval(l,bulb,7.51*s,5.31,z+.404*k,.134);
    }
  }
  rail(f,s*7.39,4.52,-5.86,s*7.39,5.72,.72);
  f.box(navy,s*7.92,4.47,0,1.42,.17,12.27);
  for(let j=0;j<23;j++){
    const z=-4.7+j*.414;
    f.rod(steel,[s*7.74,3.17,z],[s*9.24,3.17,z],.083,.083,6);
  }
  const m=new Figure(new T.Group()),colors=[ivory,yellow,magenta,cyan];
  // Tins sit on the roller crowns, with a rolled rim and bail mounts.
  drum(m,0xffffff,0,-.351,0,.284,.626,.284,14);
  for(const y of [-.359,.259])drum(m,0xe2edf7,0,y,0,.299,.048,.299,14);
  drum(m,0xf5faff,0,.298,0,.239,.017,.239,14);
  const {geometry,material}=m.finish().children[0];
  const belt=new T.InstancedMesh(geometry,material,7),matrix=new T.Matrix4();
  belt.position.set(s*8.464,3.61,0);
  belt.instanceMatrix.setUsage(T.DynamicDrawUsage);
  belt.boundingSphere=new T.Sphere(new T.Vector3(),5.44);
  for(let i=0;i<belt.count;i++)belt.setColorAt(i,new T.Color(colors[(i+(s>0?2:0))%4]));
  root.add(belt);
  rollers.push(time=>{
    for(let i=0;i<belt.count;i++){
      const u=(i/belt.count+(time*.074*s%1)+1)%1;
      belt.setMatrixAt(i,matrix.makeTranslation(0,0,-4.93+u*9.33));
    }
    belt.instanceMatrix.needsUpdate=true;
  });
  for(const z of [-5.95,6.09]){
    for(const k of sides)drum(f,alloy,s*7.12,.029,z+k*.352,.045,5.551,.045,8);
    for(let j=0;j<16;j++)f.rod(steel,[s*7.12,.25+j*.338,z-.35],[s*7.12,.25+j*.338,z+.35],.045);
  }
  // Pair of high pressure lines to the two opposing spray nozzles.
  for(const k of sides){
    const z=1.1*k;
    const tank=z<0?-1.82:1.29,port=k*.607;
    // Feed from the tank shoulder, clear of its vent, the walkway and
    // the moving cans underneath. Sink the hose ends into the ferrules.
    for(const [x,y,v] of [[9.71,5.69,tank],[7.71,3.09,port]]){
      drum(f,navy,s*x,y-.14,v,.262,.318);
      drum(f,alloy,s*x,y+.158,v,.276,.07);
    }
    metalHose(f,[[s*9.71,5.807,tank],[s*9.53,6.34,tank],[s*8.86,6.56,z],[s*7.26,6.41,z],
      [s*6.42,5.84,z],[s*6.30,5.06,z],[s*6.76,4.34,z],[s*7.55,3.72,port],[s*7.71,3.22,port]],
      .181,mobile?37:47,mobile?7:9);
  }
  finish(f,l);
}

function carousel(room){
  const table=group(room),f=new Figure(table);
  table.name='Enamel turntable';
  drum(f,ink,0,-.74,0,3.23,.77,3.23,64);
  for(let i=0;i<40;i++){
    const a=i*tau/40,x=3.23*cos(a),z=3.23*sin(a);
    drum(f,alloy,x,-.65,z,.043,.55,.043,6);
  }
  for(const [y,c,w] of [[-.036,alloy,.061],[-.22,yellow,.083],[-.62,alloy,.043]])drum(f,c,0,y,0,3.28,w,3.28,64);
  edge(f,slate,.01,2.445,.034,0,0,48);
  // Two rubber wheel tracks with contrasting end stops on the lift.
  for(const s of sides){
    const x=.984*s;
    f.box(navy,x,.035,0,.646,.007,3.856);
    for(const k of sides)f.box(alloy,x+.298*k,.039,0,.028,.005,3.787);
    for(let i=-5;i<=5;i++){
      f.box(steel,x,.04,i*.298,.498,.006,.069);
    }
    for(const k of sides)f.box(yellow,x,.041,1.834*k,.591,.008,.092);
  }
  edge(f,[navy,steel],2.455,.651,.034,0,0,48);
  for(const [r,w,c] of [[2.44,.033,alloy],[2.35,.023,ivory],[3.1,.077,alloy],[3.18,.04,ivory]])
    edge(f,c,r,w,.037);
  finish(f);
  return table;
}
export function* factory(room){
  room.userData.warmLamps=true;
  const rollers=[];
  joinery(room);yield;
  floor(room);yield;
  for(const s of sides){loft(room,s,rollers);yield;}
  const table=carousel(room);
  const tint=localMaterial(new T.MeshLambertMaterial({color:magenta,side:T.DoubleSide}));
  // A little fill on the sample keeps it legible under the dark hatch.
  tint.emissive=tint.color;
  tint.emissiveIntensity=.12;
  const supply=dosingOffice(room,tint);yield;
  const sprays=atomisers(room,tint);
  supply.pose(0);sprays.pose(0);yield;
  return {
    select(colour,skin){
      tint.color.copy(colour);
      sprays.load(skin);
    },
    pose(t,angle){
      table.position.y=lift(t);table.rotation.y=angle;
      supply.pose(t);sprays.pose(t);
    },
    idle(time,dt,visitor){
      for(const roll of rollers)roll(time);
      supply.idle(time,dt,visitor);
    }
  };
}
