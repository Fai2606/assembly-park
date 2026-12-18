// No. 55. An original 19-bar miniature in D, 3/4. The same sung attacks
// drive the carved mouth, its sound waves and the shared park audio device.
import {audio} from './park-sound.js?v=48';

export const beat=.4,bar=beat*3;
const {sin,exp,pow}=Math;
const hz=midi=>440*pow(2,(midi-69)/12);
const score=[],lyrics=[];
function note(at,key,len,part,gain){
  const event={at:at*beat,key,len:len*beat,part,gain};
  score.push(event);
  if(part==='voice')lyrics.push(event);
}
const D=[38,57,62,66],G=[43,59,62,67],A=[45,55,61,64],B=[47,54,59,62],E=[40,55,59,64];
// Three soloists, two measures each. The flute answers the stone's
// question in a higher register. The final cadence lands on the open arms.
const tune=[
  [],[],
  [54,57,62],[61,59,57],
  [59,62,66],[64,62,61],
  [59,57,54],[55,59,62],
  [61,64,67],[66,64,62],
  [59,62,67],[66,62,57],
  [55,59,64],[61,62,64],[62,66,69],[67,69,73],
  [62],[],[]
];
[D,A,D,A,B,A,D,G,A,D,G,D,E,A,D,A,D,G,D].forEach(([bass,...chord],m)=>{
  const start=m*3;
  if(m===0){
    for(let i=0;i<4;i++)note(1+i*.5,[69,74,78,81][i],.65,'harp',.035);
    return;
  }
  note(start,bass,m===18?2.4:.82,'bass',.094);
  for(const k of chord){
    if(m>=16)note(start,k,2.65,'bow',.023);
    if(m<18)for(const off of [1,2])note(start+off,k,.48,'pluck',off===1?.052:.043);
  }
  if(m===18){
    for(const k of [62,69,74,78])note(start,k,1.6,'harp',.038);
    note(start+1.16,86,1.1,'bell',.039);
    return;
  }
  if(m===1||m===17){
    for(let j=0;j<6;j++)note(start+j*.5,chord[j%3]+(j>=3?24:12),.83,'harp',.033);
    return;
  }
  const line=tune[m];
  for(let j=0;j<line.length;j++){
    const t=start+j,key=line[j];
    if(m===16){
      note(t,key-12,2.72,'voice',.113);
      note(t,key+12,2.84,'bow',.043);
      for(let i=0;i<9;i++)note(t+.14*i,[74,78,81][i%3]+12*Math.floor(i/3),2.16,'bell',.027);
    }else if(m<4||m>=10){
      note(t,key-12,m===3&&j===2?.65:.94,'voice',m<4?.13:.085);
      if(m>=10)note(t,key+12,.92,'bow',.045);
    }else{
      const part=m<6?'flute':m<8?'bow':'harp';
      note(t,key+12,.85,part,.071);
      if(j===1)note(t+.55,key+(m===5||m===7?13:14),.39,part,.044);
      if(j===0)note(t,key-12,1.69,'voice',.077);
    }
  }
});
score.sort((a,b)=>a.at-b.at);
export function syllable(seconds){
  let mouth=0;
  for(const {at,len} of lyrics){
    const t=seconds-at;
    if(t<0)break;
    if(t<len)mouth=Math.min(1,t/.086,(len-t)/.126)*(.82+.18*exp(-5*t)+.044*sin(t*32));
  }
  return mouth;
}
export const calls=lyrics.map(n=>n.at);

// Harmonic sources for the chamber ensemble.
function spectrum(part,key){
  const amps=new Float32Array(41),f=hz(key);
  for(let n=1;n<amps.length&&n*f<9500;n++){
    const peak=(v,w)=>exp(-(((n*f-v)/w)**2));
    amps[n]=part==='voice'?1/pow(n,1.08):
      part==='bow'?(.75+.42*peak(1650,800)+.15*sin(n*4))/pow(n,1.24):
      part==='flute'?(n===1?1:n===2?.19:n===3?.079:0):
      part==='bell'?(n===1?1:n===3?.22:n===5?.14:0):
      part==='bass'?1/pow(n,1.75):(1+.6*sin(n*1.8))/pow(n,1.61);
  }
  return amps;
}
export function ensemble(ctx){
  const master=ctx.createGain(),echo=ctx.createDelay(),wet=ctx.createGain();
  master.gain.value=1.31;echo.delayTime.value=.156;wet.gain.value=.134;
  master.connect(ctx.destination);master.connect(echo).connect(wet).connect(ctx.destination);
  // One throat and one small stone chamber for the whole phrase.
  // Let the vowel open out from the rounded attack towards 'ah'.
  const throat=ctx.createGain(),voice=ctx.createGain();
  // Trim the soloist and its room reflections together, leaving the
  // waltz accompaniment and the final chimes at their original levels.
  voice.gain.value=.39;
  const filters=[[735,6.2,2.75],[1060,7,1.84],[2540,9,1.46],[3280,10,.61]].map(([f,q,g])=>{
    const band=ctx.createBiquadFilter(),level=ctx.createGain();
    band.type='bandpass';band.frequency.value=f;band.Q.value=q;level.gain.value=g;
    throat.connect(band).connect(level).connect(voice);
    return [band.frequency,f];
  });
  const dry=ctx.createGain();dry.gain.value=.42;throat.connect(dry).connect(voice);
  voice.connect(master);
  for(const [s,g] of [[.047,.21],[.083,.183],[.125,.16],[.191,.124],[.253,.09],[.334,.082],[.461,.063]]){
    const delay=ctx.createDelay(),tap=ctx.createGain();
    delay.delayTime.value=s;tap.gain.value=g;
    voice.connect(delay).connect(tap).connect(master);
  }
  const waves=new Map();
  let next=0;
  function play({key,len,part,gain},when){
    const id=part+key;
    if(!waves.has(id)){
      const a=spectrum(part,key);
      waves.set(id,ctx.createPeriodicWave(new Float32Array(a.length),a));
    }
    const osc=ctx.createOscillator(),level=ctx.createGain(),env=level.gain;
    osc.setPeriodicWave(waves.get(id));osc.frequency.value=hz(key);
    const sung=part==='voice',legato=sung||part==='flute'||part==='bow';
    if(sung)for(const [freq,f] of filters){
      freq.setValueAtTime(f*.61,when);
      freq.exponentialRampToValueAtTime(f,when+.119);
      freq.exponentialRampToValueAtTime(f*.72,when+len);
    }
    const attack=sung?.081:legato?.042:.009,end=when+len+(sung?.119:legato?.052:.14);
    env.setValueAtTime(0,when);env.linearRampToValueAtTime(gain,when+attack);
    if(legato){
      osc.detune.setValueAtTime(sung?-98:-9,when);
      for(let j=1;j*.045<len;j++)osc.detune.linearRampToValueAtTime((sung?17:8)*sin(1.57*j),when+j*.045);
      env.linearRampToValueAtTime(.83*gain,when+len*.72);
      env.linearRampToValueAtTime(0,end);
    }else env.exponentialRampToValueAtTime(.0001,end);
    osc.connect(level).connect(sung?throat:master);osc.start(when);osc.stop(end+.01);
    if(sung){
      const double=ctx.createOscillator(),mix=ctx.createGain();
      double.setPeriodicWave(waves.get(id));double.frequency.value=hz(key)*.996;
      double.detune.setValueAtTime(-49,when);
      double.detune.linearRampToValueAtTime(-6,when+.105);
      mix.gain.value=.34;double.connect(mix).connect(level);
      double.start(when+.027);double.stop(end+.01);
    }
  }
  return {
    queue(t,horizon=.24){
      while(next<score.length&&score[next].at<t+horizon){
        const n=score[next++];
        if(n.at>=t-.095)play(n,ctx.currentTime+Math.max(.002,n.at-t));
      }
    },
    close(){
      master.disconnect();wet.disconnect();waves.clear();
    }
  };
}
export function waltz(){
  let band,origin;
  function stop(){band?.close();band=null;}
  document.addEventListener('visibilitychange',stop);
  return {
    update(t){
      if(!audio||audio.state!=='running'||document.hidden){stop();return;}
      // Re-synchronise after tab suspension or a long blocked frame.
      if(!band||Math.abs(audio.currentTime-origin-t)>.17){
        stop();band=ensemble(audio);origin=audio.currentTime-t;
      }
      band.queue(audio.currentTime-origin);
    },
    dispose(){stop();document.removeEventListener('visibilitychange',stop);}
  };
}
