import {Figure,group,finish,drum,tau} from './scenics.js?v=54';
import {footSwitch,contactRing,contactTime} from './treadles.js?v=54';
import {danceRoom,partnerWall as onDancer,platter,vinyl,tables,dancers as positions} from './ballroom-plan.js?v=76';
import {gallery,salon,recordBooth} from './record-club.js?v=80';
import {dressRoom} from './disco-dusk.js';
import {nightShift} from './night-shift.js?v=73';
import {discoCue} from './disco-cue.js';
import {groove,partner,highTop,doubleAct,stairParty} from './disco-orchestra.js';
export {danceRoom,balcony,balustrade,boothWall} from './ballroom-plan.js?v=76';

const {scale}=danceRoom;
const wine=0xab1e38;
const {abs,hypot,min,max}=Math;
export {onDancer};

function floor(stage,show){
  // Both the translation and travel are measured in world units. Keep
  // the piston under an unscaled parent when the dance floor grows.
  const socket=group(stage,0,platter.top);
  socket.scale.y=1/scale;
  const button=group(socket),face=new Figure(button);
  button.name='Dance switch';
  drum(face,wine,0,-.122,0,.704,.122,.68,42);
  finish(face);
  const footlights=contactRing(stage,0,platter.top+.028,0,.705,.096);
  const dance=footSwitch(.69,.61,.139,.096,key=>{
    button.position.y=key.height;
    footlights.press(key);
  });
  function mix(x,z,y,dt,motion){
    const pressed=dance.step(dt,abs(y)<.32?hypot(x,z):Infinity);
    return show.advance(dt,motion,pressed?contactTime:0);
  }
  mix.impact=()=>dance.impact;
  mix.support=(x,z)=>dance.support(hypot(x,z));
  return mix;
}

export function* danceParty(room){
  const stage=group(room,0,0,danceRoom.center);
  stage.scale.setScalar(scale);
  stage.name='Record ballroom';
  const reception=salon(stage);yield;
  const horns=gallery(stage);yield;
  const dj=recordBooth(stage);yield;
  const show=discoCue(stage);
  const mix=floor(stage,show),spin=groove(stage),chorus=nightShift();yield;
  const birds=doubleAct(stage),guests=[];
  for(const [i,[x,z,kind,size]] of positions.entries()){
    guests.push(partner(stage,x,z,kind,size,i));
    if(i%2)yield;
  }
  for(const i of tables.keys()){guests.push(highTop(stage,i));yield;}
  guests.push(stairParty(stage));yield;
  const dusk=dressRoom(stage);
  let last=0,drift=0;
  function update(time,x=Infinity,z=Infinity,y=Infinity,step){
    const dt=max(0,min(time-last,.12));last=time;
    const speed=show.time===-1?1+max(-.12,min(.12,drift)):1;
    const advance=mix(x/scale,z/scale,y,step??dt,dt*speed);
    const act=show.hype;
    dusk.update(act,show);
    const heard=Number.isFinite(x)&&y>-.26?chorus(show.p/tau,z/scale,show.hype>0,show):chorus.stop();
    drift=heard==null?0:heard-show.p/tau;
    update.turn=dt?platter.rate*advance/dt:0;
    reception.keeper(show.rush,x/scale,z/scale);
    reception.bounce.tick(show.rush,show);
    dj(show.rush,show);
    horns?.(show.p,show);
    spin(show.p,act,show);
    birds(show.rush,x/scale,z/scale,show.active,show.frozen?0:step??dt,show);
    for(const dance of guests)dance(show.rush,act,show);
    return act;
  }
  update.dusk=dusk;
  update.stop=()=>{show.cancel();dusk.release();chorus.stop();};
  update.bounce=reception.bounce;
  update.support=(x,z)=>scale*reception.bounce.floor(x/scale,z/scale)+mix.support(x/scale,z/scale)+scale*vinyl(hypot(x,z)/scale);
  update.impact=mix.impact;
  update.show=show;
  return update;
}
