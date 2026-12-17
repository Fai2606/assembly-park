import * as T from '../vendor/three.module.min.js';
import {audio} from './park-sound.js?v=48';
const {smoothstep:ease,lerp}=T.MathUtils;
export const timing={paint:7.89,out:10.54,end:12.84};
export const pulse=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));
export const lift=t=>.66*pulse(t,6.85,7.63,9.67,10.45);

// Room coordinates. The camera follows the paint tin and then pulls back along the
// supply line. At both ends the regular driving camera is still running and
// receives the exact same yaw, so no reset is necessary on a mode change.
const cue=[
  [1.05,  .34,3.22,6.49, 0,2.82,-2, 66],
  [1.53, .35,3.56,5.68, -.48,3.2,-3.59, 61],
  [2.26, -.39,4.65,1.9, -3.785,5.33,-5.62, 41],
  [2.94,-.53,4.55,1.47,-2.97,5.42,-5.54, 37],
  [3.58,-.87,4.68,1.62, -.02,4.97,-5.58, 35],
  [4.22,-.61,4.9,1.81, 2.05,4.24,-5.47, 39],
  [4.79,-.51,4.59,2.07, 2.86,3.84,-5.45, 42],
  [5.32,-2.52,4.14,3.29, 3.41,5.39,-3.64, 52],
  [5.69,-3.78,3.42,3.76, 1.07,5.32,-1.12, 56],
  [6.2,-3.52,2.36,4.14, .2,3.4,-.29, 57],
  [6.96,-2.97,2.11,4.1, 0,3.05,0, 51],
  [7.61,-1.94,2.66,5.76, 0,2.49,0, 57],
  [8.47, .14,3.96,6.43, 0,2.26,0, 62],
  [9.49,2.05,2.71,5.89, 0,2.06,-.31, 51],
  [10.26,2.95,2.13,4.58,-.54,1.77,0, 53],
  [10.91,4.63,2.3,2.79, -.18,1.59,0, 54],
  [11.42,5.43,2.81,.06, 0,1.39,0, 61],
  [11.97,4.14,3.17,-3.29, 0,1.45,0, 64],
  [12.61,.62,3.15,-4.16, 0,1.52,0, 69],
  [12.84,0,2.94,-4.09, 0,1.55,0, 70]
];
export function boothShot(x,y,z){
  const path=j=>new T.CatmullRomCurve3(cue.map(row=>new T.Vector3(x-row[j],y+row[j+1],z-row[j+2])));
  const track=path(1),target=path(4);
  const eye=new T.Vector3(),look=new T.Vector3(),aim=new T.Vector3();
  return (camera,t)=>{
    const blend=pulse(t,1.09,1.85,12.18,timing.end);
    if(!blend)return;
    let i=1;
    while(i<cue.length-1&&cue[i][0]<t)i++;
    const u=(t-cue[i-1][0])/(cue[i][0]-cue[i-1][0]),v=(i-1+u)/(cue.length-1);
    track.getPoint(v,eye);target.getPoint(v,look);
    camera.getWorldDirection(aim).multiplyScalar(5.4).add(camera.position);
    camera.position.lerp(eye,blend);camera.lookAt(aim.lerp(look,blend));
    const fov=lerp(cue[i-1][7],cue[i][7],ease(u,0,1));
    // Give the muzzle and the open tin hatch a shared frame on narrow phones.
    const extra=1-ease(camera.aspect,.45,1.37);
    camera.fov=lerp(camera.fov,Math.min(110,fov+extra*(25+13*pulse(t,1.82,2.52,2.86,3.64)+15*pulse(t,6.54,7.56,9.46,10.19)+11*pulse(t,9.46,10.19,11.29,11.84))),blend);
    camera.updateProjectionMatrix();
  };
}

const notes=[
  [1.21,142,53,.18,.056],[1.64,451,742,.17,.022],
  [2.35,183,102,.21,.04],[2.66,256,103,.17,.052,'sawtooth'],
  [3.06,784,771,.16,.032],[3.29,659,648,.15,.034],[3.48,523,509,.14,.041],
  [3.65,440,422,.13,.044],[3.8,392,376,.12,.047],
  [4.16,285,73,.26,.071],[4.55,173,39,.27,.058],[4.88,213,485,.83,.02],
  [5.75,932,807,.21,.031],[6.04,109,41,.29,.057],
  [6.85,708,170,.25,.027],[7.04,512,67,.23,.061],
  [7.49,142,47,.23,.051],[7.79,110,35,.56,.076],
  [9.73,185,82,.26,.052],[10.08,600,874,.17,.043],[10.26,1319,1319,.63,.038],
  [10.6,318,272,.13,.021,'sawtooth']
];
// Only this machine's voices end on a cancelled visit. The audio device
// belongs to the park, including the bells in neighbouring shops.
const voices=new Set();
function play(node,t){
  voices.add(node);
  node.onended=()=>voices.delete(node);
  node.start(t);
}
export function silence(){
  for(const source of voices)source.stop();
  voices.clear();
}
function puff(){
  const len=Math.floor(1.49*audio.sampleRate),buffer=audio.createBuffer(1,len,audio.sampleRate);
  const samples=buffer.getChannelData(0);
  for(let i=0;i<len;i++)samples[i]=Math.random()*2-1;
  const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();
  source.buffer=buffer;filter.type='bandpass';
  const t=audio.currentTime;
  filter.frequency.setValueAtTime(1170,t);filter.frequency.exponentialRampToValueAtTime(4020,t+1.29);
  gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(.128,t+.081);
  gain.gain.exponentialRampToValueAtTime(.0001,t+1.48);
  source.connect(filter).connect(gain).connect(audio.destination);play(source,t);
}
export function score(prev,now){
  if(audio?.state!=='running')return;
  if(prev<7.74&&now>=7.74)puff();
  for(const [cue,from,to,life,volume,wave='triangle'] of notes){
    if(prev>=cue||now<cue)continue;
    const t=audio.currentTime,tone=audio.createOscillator(),gain=audio.createGain();
    tone.type=wave;tone.frequency.setValueAtTime(from,t);
    tone.frequency.exponentialRampToValueAtTime(to,t+life*.68);
    gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(volume,t+.012);
    gain.gain.exponentialRampToValueAtTime(.0001,t+life);
    tone.connect(gain).connect(audio.destination);play(tone,t);tone.stop(t+life+.01);
  }
}
