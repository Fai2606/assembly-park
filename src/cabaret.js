import * as T from '../vendor/three.module.min.js';
import {Figure,group,finish,drum,oval,ribbon,panel,ink,PI,sin,cos,tau} from './scenics.js?v=54';
import {footSwitch,contactRing,contactTime} from './treadles.js?v=54';
import {danceRoom,lightSwitch,level,partnerWall as onDancer,platter,vinyl,tables,dancers as positions} from './ballroom-plan.js?v=76';
import {gallery,salon,recordBooth} from './record-club.js?v=80';
import {dressRoom} from './disco-dusk.js';
import {nightShift} from './night-shift.js?v=73';
import {groove,partner,highTop,doubleAct,stairParty} from './disco-orchestra.js';
export {danceRoom,lightSwitch,balcony,balustrade,boothWall} from './ballroom-plan.js?v=76';

const {scale}=danceRoom;
const gilt=0xb9def1,red=0xbc2343,wine=0xab1e38,cream=0xfffaf0,light=0xf1ffff;
const {abs,hypot,min,max}=Math;
export {onDancer};

function floor(stage){
  // Both the translation and travel are measured in world units. Keep
  // the piston under an unscaled parent when the dance floor grows.
  const socket=group(stage,0,platter.top);
  socket.scale.y=1/scale;
  const paw=group(socket),face=new Figure(paw),print=new Figure(paw);
  paw.name='Dance switch';
  drum(face,wine,0,-.122,0,.704,.122,.68,42);
  for(let k=0;k<4;k++)oval(print,cream,.315*sin((k-1.5)*.844),.006,-.315*cos((k-1.5)*.844),.068,.016,.094,9,4);
  oval(print,cream,0,.006,.144,.207,.015,.145);
  finish(face,print);
  const footlights=contactRing(stage,0,platter.top+.028,0,.705,.096);
  const dance=footSwitch(.69,.61,.139,.096,key=>{
    paw.position.y=key.height;
    footlights.press(key);
  });
  const [x0,z0]=lightSwitch,base=group(stage,x0,level+.027/scale,z0);
  base.scale.y=1/scale;
  const bezel=new Figure(base),sw=group(base),knob=new Figure(sw),stars=new Figure(sw);
  sw.name='House lights';
  drum(bezel,ink,0,0,0,.845,.061,.81,40);
  ribbon(bezel,[gilt,cream],0,.065,0,.714,.087,40);
  drum(knob,red,0,-.01,0,.703,.134,.629,40);
  ribbon(stars,[light],0,.13,0,.516,.032,40);
  for(let i=0;i<26;i++){
    const pt=j=>[.27*sin(.62+j*.194),.136,.27*cos(.62+j*.194)];
    stars.rod(cream,pt(i),pt(i+1),.038);
  }
  stars.rod(cream,[0,.136,.409],[0,.136,.063],.042);
  finish(bezel);finish(knob,stars);
  const sign=group(stage,x0,level+.018,z0-1.13);
  panel(sign,0,0,0,2.07,.487,0,(c,w,h)=>{
    c.fillStyle='#143b76';c.fillRect(0,0,w,h);c.fillStyle='#f6ffff';c.textAlign='center';c.font='bold 39px Georgia';c.fillText('HOUSE LIGHTS',w/2,h*.66);
  },416).rotation.x=-PI/2;
  const glow=contactRing(base,0,.072,0,.706,.102);
  const plate=footSwitch(.845,.58,.203,.095,key=>{
    sw.position.y=key.height-.027-.124;
    glow.press(key);
  });
  let dark=false,act=0,show=-1;
  function mix(time,x,z,y,dt){
    // Leave the impact beat to the latch. Cue the response and the
    // 16-step routine together as the paws come out of compression.
    if(dance.step(dt,abs(y)<.32?hypot(x,z):Infinity))show=-contactTime;
    else if(show!==-1){
      show+=dt;
      if(Math.abs(show)<1e-8)show=0;
      if(show>=8)show=-1;
    }
    if(plate.step(dt,abs(y-scale*level)<.26?hypot(x-x0,z-z0):Infinity))dark=!dark;
    act=T.MathUtils.damp(act,show>=0||dark?1:0,show>=0?13:6,dt);
    return act;
  }
  mix.solo=()=>show;
  mix.impact=()=>max(plate.impact,dance.impact);
  mix.support=(x,z)=>dance.support(hypot(x,z))+plate.support(hypot(x-x0,z-z0));
  return mix;
}

export function* danceParty(room){
  const stage=group(room,0,0,danceRoom.center);
  stage.scale.setScalar(scale);
  stage.name='Record ballroom';
  const reception=salon(stage);yield;
  gallery(stage);yield;
  const dj=recordBooth(stage);yield;
  const mix=floor(stage),spin=groove(stage),chorus=nightShift();yield;
  const birds=doubleAct(stage),guests=[];
  for(const [i,[x,z,kind,size]] of positions.entries()){
    guests.push(partner(stage,x,z,kind,size,i));
    if(i%2)yield;
  }
  for(const i of tables.keys()){guests.push(highTop(stage,i));yield;}
  guests.push(stairParty(stage));yield;
  const dusk=dressRoom(stage);
  let last=0,phase=0;
  function update(time,x=Infinity,z=Infinity,y=Infinity,step){
    const dt=max(0,min(time-last,.12));last=time;
    const act=mix(time,x/scale,z/scale,y,step??dt);
    dusk.update(act);
    const show=mix.solo();
    const heard=Number.isFinite(x)&&y>-.26?chorus(phase/tau,z/scale,show>=0):chorus.stop();
    // Stay on the shared audio downbeat as long as the display is live.
    // Do not move the support or the cat on the frame that audio unlocks.
    const drift=heard==null?0:heard-phase/tau;
    const correction=dt*max(-.12,min(.12,drift-dt));
    const advance=dt+(heard==null?0:correction);
    phase+=advance*tau;
    update.turn=dt?platter.rate*advance/dt:0;
    reception.keeper(phase,x/scale,z/scale);
    reception.bounce.tick(phase);
    dj(phase);
    spin(phase,act);
    birds(phase,x/scale,z/scale,show>=0,step??dt);
    for(const dance of guests)dance(phase,act);
    return act;
  }
  update.dusk=dusk;
  update.stop=()=>{dusk.release();chorus.stop();};
  update.bounce=reception.bounce;
  update.support=(x,z)=>scale*reception.bounce.floor(x/scale,z/scale)+mix.support(x/scale,z/scale)+scale*vinyl(hypot(x,z)/scale);
  update.impact=mix.impact;
  update.solo=mix.solo;
  return update;
}
