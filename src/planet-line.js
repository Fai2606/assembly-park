// No. 54. A single detent runs the entire line. The route to the theatre
// stays open, and leaving the shot never stops a job already in progress.
import {MathUtils,CylinderGeometry} from '../vendor/three.module.min.js';
import {Figure,group,PI,tau,sin,cos,sides,panel,drum,ribbon} from './scenics.js?v=54';
import {cast} from './foundry.js?v=54';
import {pedal,pedals,planet,pigments,enamel,turning} from './orbital.js';
import {workshop,saturn} from './pyramid-art.js';
import {blower,paintPress} from './planet-feeders.js';
import {rimHeight,roll,bridge,ringMill,cabinets,dispatch,swirls,pickup} from './planet-launch.js';
import {globe} from './planet-atlas.js';
import {followLine} from './planet-shot.js';
const {ink,lapis,teal,gold,bronze,cream,bulb}=workshop;
const {smoothstep:ramp,smootherstep:ease}=MathUtils;
const names=['BLOW','PAINT','RING'];
export const benches=[[-5.335,1.136],[0,.347],[5.335,1.136]];
const padZ=4.014;
const quiet=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
const lead=.622,duration=[3.152,2.949,6.176];
const start=[lead,lead+duration[0],lead+duration[0]+duration[1]];
const total=start[2]+duration[2];

function pedestal(host,i){
  const c=pigments[[0,2,1][i]];
  const frame=new Figure(host),wire=new Figure(host),lamp=new Figure(host);
  turning(frame,0,.074,0,1.512,[[.123,1.559,ink],[.184,1.556,gold],[.284,1.466,bronze],
    [.392,1.422,cream],[.951,1.422,teal],[1.034,1.479,gold],[1.164,1.478,lapis],
    [1.263,1.566,bronze],[1.357,1.572,gold],[1.395,1.516,cream],[1.395,0,ink]],32);
  for(let j=4;j<21;j++){
    const a=tau*j/24;
    drum(frame,bronze,1.419*sin(a),.469,1.419*cos(a),.047,.568,.047,7);
  }
  // Fired directly on the curved iron apron, with brass divider and
  // countersunk studs. The letters read around the drum from either aisle.
  const label=panel(host,0,.748,0,2.68,.572,0,(p,w,h)=>{
    p.fillStyle='#102e42';p.fillRect(0,0,w,h);
    p.fillStyle='#e5b35a';p.textAlign='center';p.textBaseline='middle';
    p.font='bold '+Math.floor(.487*h)+'px Georgia';
    p.fillText('0'+(i+1),w*.208,h*.51);
    p.fillRect(w*.323,h*.177,w*.009,h*.646);
    p.fillStyle='#fff0ce';p.font='bold '+Math.floor(.601*h)+'px Arial';
    p.fillText(names[i],w*.597,h*.529,w*.471);
    for(const u of [.061,.939]){
      p.beginPath();p.arc(u*w,h/2,.054*h,0,tau);p.fill();
    }
  },512);
  label.geometry.dispose();
  label.geometry=new CylinderGeometry(1.434,1.434,.572,16,1,true,-.937,1.874);
  label.material.map.anisotropy=4;
  for(const s of sides){
    if(i===1){
      const x=s*.128,end=padZ-benches[1][1]-1.239;
      wire.rod(c,[x,.119,1.512],[x,.119,end],.031);
      lamp.rod(bulb,[x,.134,1.512],[x,.134,end],.049);
    }
    wire.rod(c,[1.259*s,.496,.872],[1.259*s,1.131,.872],.085);
    lamp.rod(bulb,[1.259*s,.496,.872],[1.259*s,1.131,.872],.092);
    for(const y of [.418,1.128])drum(frame,gold,1.259*s,y,.872,.116,.094,.122,10);
  }
  ribbon(lamp,[bulb],0,1.484,0,1.266,.193,48);
  turning(lamp,0,1.105,0,1.488,[[.144,1.489,bulb]],32);
  const lights=cast(lamp,true),stripe=cast(wire);
  lights.name=names[i]+' circuit';
  if(i===1)enamel(stripe);
  cast(frame);
  return lights;
}

const radii=[0,.798,.921,1.031];
const batches=[[2,2],[3,1],[1,0]];
export function castingLine(root,order){
  const stations=benches.map(([x,z],i)=>{
    const g=group(root,x,0,z);g.name=names[i]+' station';return g;
  });
  const atlas=globe(root),racks=cabinets(root),rail=dispatch(root,benches[2]);
  const blow=blower(stations[0]),paint=paintPress(stations[1]),ring=ringMill(stations[2]);
  const arches=[0,1].map(i=>bridge(root,benches[i],benches[i+1]));
  const lights=stations.map(pedestal);
  // A single workpiece follows the whole line. The ring hangs in its
  // own tongs even when the cradle below it is empty.
  const piece=swirls(planet(stations[0],1.05,3)),disc=piece.disc;
  piece.g.name='Workshop planet';
  piece.g.rotation.order='ZYX';
  stations[2].add(disc);
  const show={index:-1,time:0,age:0,size:0,choice:0,radius:0,delivered:false};
  const shot=followLine(root,show,padZ);
  let clock=0;
  // The cycle ends after dispatch and camera return, not at pickup.
  const ready=()=>show.index<0;
  function strike(){
    const [size,choice]=batches[order.next];
    Object.assign(show,{index:0,time:0,age:0,size,choice,radius:radii[size],delivered:false});
    pose(0);
    if(!quiet?.matches)shot.join();
  }
  const key=pedal(root,0,.096,padZ,1.218,pigments[2],'Orbit',strike,ready,saturn);
  const plate=pedals(key);
  const pads={...plate,frame:shot.frame,reset(){
    if(ready())plate.reset();
    shot.stop();
  }};

  function pose(dt){
    const {index:i,time:t,radius,choice}=show;
    const running=i>=0,fit=i===2&&t<pickup.transfer;
    const idle=quiet?.matches?0:dt;
    clock+=idle;atlas(clock);racks(clock);
    key.signal(running?1:.54+.21*sin(clock*2.647));
    for(let j=0;j<3;j++)lights[j].visible=i===j;
    const pulse=i===0?ramp(t,0,.524)*3:0;
    let fill=0;
    for(let n=0;n<3;n++)fill+=ease(pulse-n,.187,.932)/3;
    const jump=sin(PI*pulse)**2;
    const painting=i===1?ramp(t,.244,.499):i===2?1:0;
    const travel=i===0||i===1,arrival=travel?ease(t,.531,.91):0;
    const home=running?i:0,g=piece.g;
    if(g.parent!==stations[home])stations[home].add(g);
    // The first puff forms the blank, with no feedstock waiting on a bed.
    const size=!running?0:i===0?radius*fill:radius;
    const breath=i===0?.077*jump:0;
    g.visible=size>.001&&(i!==2||fit);
    g.scale.set(size*(1-breath),size*(1+breath),size*(1-breath));
    g.position.set(0,rimHeight+g.scale.y,0);
    if(travel&&arrival>0){
      const a=benches[i],[x,y,z]=roll(a,benches[i+1],arrival,size);
      g.position.set(x-a[0],y,z-a[1]);
    }
    // Keep both accumulated turns during each change of local frame.
    // The drive coasts to rest before the rubber lip seals.
    const spin=i===2?1-ramp(t,.269,pickup.contact):1;
    piece.body.rotation.y+=(idle*.364+(running?dt*3.17:0))*spin;
    g.rotation.z=-tau*(home+arrival)-.321*painting;
    piece.paint(choice,3,painting);
    for(let j=0;j<2;j++)arches[j](i===j?arrival:0);
    blow(i===0?t:1,rimHeight+g.scale.y*2);
    const passing=i===0?ease(t,.589,.728)-ease(t,.852,1):
      i===1?ease(t,.436,.601)-ease(t,.741,.94):0;
    paint(i===1?t:1,choice,rimHeight+g.scale.y*2,passing);
    rail(idle,i===2,t,piece,show);
    const raise=i===1?ease(t,.54,.688)-ease(t,.827,1):0;
    ring(i===2?t:0,disc,g,i===2,raise);
    if(i===2&&t>=pickup.loaded&&!show.delivered){
      show.delivered=true;
      order.choice=choice;
      order.count=show.size;
      order.next=(order.next+1)%batches.length;
    }
  }
  function run(dt){
    if(show.index>=0){
      show.age+=dt;
      const i=show.index=show.age<start[1]?0:show.age<start[2]?1:2;
      show.time=show.age>=total?1:Math.max(0,(show.age-start[i])/duration[i]);
    }
    pose(dt);
    if(show.index===2&&show.age>=total){
      show.index=-1;show.time=0;
      shot.stop();pose(0);
    }
  }
  pose(0);
  return {run,pads};
}
