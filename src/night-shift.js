import {audio} from './park-sound.js?v=48';
import {cue} from './disco-cue.js';

// A 120 bpm, sixteen-bar house band. Short envelope notes are scheduled
// against the park's unlocked clock, including through uneven render frames.
// F#m9, B13, Emaj9, C#7. The second eight bars answer the first.
const changes=[
  [42,57,61,64,68],[47,57,63,66,68],[40,56,59,63,66],[37,56,59,62,65],
  [42,57,61,64,68],[47,57,63,66,68],[40,56,59,61,66],[44,54,59,63,66]
];
const low=[0,null,12,-2,null,0,null,7,12,null,7,null,0,null,10,12];
const hook=[null,null,73,null,76,null,null,73,null,71,null,null,69,null,null,null,
  null,null,71,null,null,68,null,66,null,null,null,64,null,null,null,null];
const hz=n=>440*2**((n-69)/12);

export function nightShift(){
  let gate,noise,origin=0,next=0,clock=0,previous=-1;
  const tone=(t,f,level,length,type='sine',end=f)=>{
    const osc=audio.createOscillator(),env=audio.createGain();
    osc.type=type;osc.frequency.setValueAtTime(f,t);
    if(end!==f)osc.frequency.exponentialRampToValueAtTime(end,t+length*.47);
    env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(level,t+.005);
    env.gain.exponentialRampToValueAtTime(.00001,t+length);
    osc.connect(env).connect(gate);osc.start(t);osc.stop(t+length+.005);
  };
  const brush=(t,level,length,rate)=>{
    const source=audio.createBufferSource(),env=audio.createGain();
    source.buffer=noise;source.playbackRate.value=rate;
    env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(level,t+.002);
    env.gain.exponentialRampToValueAtTime(.00001,t+length);
    source.connect(env).connect(gate);source.start(t);source.stop(t+length+.005);
  };
  function play(i,t,solo){
    const bar=(i>>4)%16,b=i%16,chord=changes[bar%8];
    const fill=bar%4===3,tail=fill&&b>11;
    if(b%4===0){
      tone(t,161,.172,.234,'sine',48);
      tone(t,56,.056,.219,'sine',44);
    }
    if(b%8===4||tail&&b===15){
      brush(t,.139,.164,.58);brush(t+.012,.054,.074,.86);
      tone(t,212,.068,.145,'triangle',155);
    }
    if(b%2===0||bar>=8||solo)brush(t,b%4===2?.07:.023,b%4===2?.136:.049,1.18);
    const note=low[(b+(bar%2?8:0))%16];
    if(note!=null){
      const f=hz(chord[0]+note);
      tone(t+.008,f,.129,tail?.146:.261,'triangle');
      tone(t+.004,f*2,.036,.132);
    }
    if((bar%2?[2,5,11,14]:[3,6,10,15]).includes(b)){
      for(let j=1;j<=4;j++){
        const f=hz(chord[j]);
        tone(t+j*.003,f*.994,.023,bar%3?.174:.348,'triangle',f);
      }
    }
    const lead=hook[i%32];
    if(lead&&(bar%8<4||bar>=12||solo)){
      const f=hz(lead+(solo?12:0));
      tone(t,f*.965,.044,.353,'triangle',f);
      tone(t+.106,f,.012,.243);
    }
    if(tail||solo&&b===7)tone(t,hz(chord[4]+[0,3,5,7][b%4]),.037,.14,'triangle');
  }
  const update=(seconds,z,solo,show)=>{
    if(audio?.state!=='running')return;
    const now=audio.currentTime;
    if(!gate){
      gate=audio.createGain();gate.gain.value=0;gate.connect(audio.destination);
      const n=Math.ceil(audio.sampleRate*.36);
      noise=audio.createBuffer(1,n,audio.sampleRate);
      const data=noise.getChannelData(0);
      let prev=0;
      for(let j=0;j<n;j++){
        const x=Math.random()-.5;
        data[j]=x-prev;prev=x;
      }
      clock=origin=now-seconds;next=Math.ceil(seconds*8);
    }
    // Refresh a short fade on every visit frame. A hidden tab or paused
    // map cannot leave an infinite loop or timer running in the park.
    const t=show?.time??-1;
    const breakIn=t!==-1&&t<cue.start;
    const close=t>=cue.end&&t<cue.return;
    // Hold the band back while the bear draws breath. The raised paw
    // hits once, even if a slow frame crosses the contact time.
    if(t>=cue.hit&&previous<cue.hit&&previous!==-1){
      tone(now,170,.19,.34,'sine',42);
      brush(now,.125,.221,.56);
    }
    if(show?.frozen||Math.abs(now-clock-seconds)>.5)clock=now-seconds;
    if(t>=cue.start-.15&&previous<cue.start-.15&&previous!==-1){
      next=Math.ceil(next/16)*16;
      origin=now+(cue.start-t)-next*.125;
    }
    previous=t;
    const level=breakIn?(t<cue.hit?.048:1):close?.48:1;
    const volume=(.8-.58*Math.max(0,Math.min(1,(z-8.84)/3.66)))*level;
    gate.gain.cancelScheduledValues(now);
    gate.gain.setTargetAtTime(volume,now,.042);
    gate.gain.setTargetAtTime(0,now+.218,.048);
    if(breakIn&&t<cue.start-.15)return now-clock;
    if(origin+next*.125<now-.14){
      next=Math.ceil((now-origin)*8);
    }
    while(origin+next*.125<now+.173){
      const at=origin+next*.125;
      if(at>=now-.052)play(next,Math.max(at,now),solo||breakIn);
      next++;
    }
    return now-clock;
  };
  update.stop=()=>{
    if(!gate)return;
    const now=audio.currentTime;
    gate.gain.cancelScheduledValues(now);
    gate.gain.setTargetAtTime(0,now,.009);
    gate=noise=null;previous=-1;
  };
  return update;
}
