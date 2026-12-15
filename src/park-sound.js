// The bell, prize switches and record shop share a single audio device.
export let audio;
export function unlock(){
  if(!globalThis.AudioContext||!navigator.userActivation?.isActive)return;
  audio??=new AudioContext();
  if(audio.state==='suspended')audio.resume().catch(()=>{});
}
