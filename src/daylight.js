import * as T from '../vendor/three.module.min.js';

const {sin,cos,PI}=Math;
const {smoothstep,lerp}=T.MathUtils;
const tau=2*PI;
const periods={'Hour hand':12,'Minute hand':1,'Second hand':1/60};

const cycleMs=8*60*1000;
// A shared preview can start at a particular hour. Normal visits start at noon.
const previewHour=Number(new URLSearchParams(location.search).get('hour')??12);
const openingHour=previewHour>=0&&previewHour<24?previewHour:12;

// The disc travels from noon to midnight and back. Keep the full hour
// separately so dawn and dusk can share a position without losing time.
function parkClock(){
  const day=document.getElementById('sun'),moon=document.getElementById('moon');
  const group=day.parentElement;
  let offset=openingHour,start=performance.now(),lastMinute=-1,activeDay;
  let press,holdTimer,ignoreClick=false;
  function hour(){
    if(press)return press.hour;
    return (offset+24*((performance.now()-start)%cycleMs)/cycleMs)%24;
  }
  function resume(value){
    offset=(value+24)%24;
    start=performance.now();
  }
  function expand(){
    group.classList.add('adjusting');
    press.expanded=true;
  }
  group.addEventListener('pointerdown',event=>{
    if(press||!event.isPrimary||event.button!==0)return;
    const button=event.target.closest('button');
    if(!button)return;
    const now=hour();
    const style=getComputedStyle(group),vertical=style.flexDirection==='column';
    const box=group.getBoundingClientRect(),start=vertical?event.clientY:event.clientX;
    // Measure the fully open track once. Its animated size must never feed
    // back into the time, even on a quick swipe or a change of direction.
    const inset=(vertical?box.width:box.height)/2;
    const from=(vertical?box.top:box.left)+inset;
    const to=from+parseFloat(vertical?style.maxHeight:style.maxWidth)-2*inset;
    const phase=Math.abs(now-12)/12;
    const thumb=from+phase*((vertical?box.height:box.width)-2*inset);
    const grabbed=Math.abs(start-thumb)<inset;
    press={id:event.pointerId,vertical,start,from,to,phase,grabbed,hour:now,initial:now,
      direction:now<12?-1:1,dragged:false,expanded:false};
    ignoreClick=false;
    button.setPointerCapture(event.pointerId);
    holdTimer=setTimeout(expand,155);
  });
  function scrub(position){
    const {start,from,to,phase:initial}=press;
    if(!press.dragged&&Math.abs(position-start)<5)return;
    press.dragged=true;
    clearTimeout(holdTimer);
    if(!press.expanded)expand();
    // Anchor an existing grab to the current time. After reaching either
    // end, the pointer can sweep the full track back in the other direction.
    let phase=(position-from)/(to-from);
    if(press.grabbed){
      const left=position<start;
      const span=Math.max(1,left?start-from:to-start);
      phase=initial+(position-start)/span*(left?initial:1-initial);
      if(position<=from||position>=to){
        press.grabbed=false;
        phase=position<=from?0:1;
      }
    }
    press.hour=(12+press.direction*12*T.MathUtils.clamp(phase,0,1))%24;
  }
  function move(event){
    if(event.pointerId===press?.id)scrub(press.vertical?event.clientY:event.clientX);
  }
  function release(event){
    if(!press||(event.pointerId!=null&&event.pointerId!==press.id))return;
    clearTimeout(holdTimer);
    const commit=event.type==='pointerup';
    if(commit&&press.dragged)move(event);
    ignoreClick=!commit||press.dragged||press.expanded;
    resume(commit?press.hour:press.initial);
    press=null;
    group.classList.remove('adjusting');
  }
  group.addEventListener('pointermove',move);
  for(const type of ['pointerup','pointercancel','lostpointercapture'])group.addEventListener(type,release);
  window.addEventListener('blur',release);
  group.addEventListener('contextmenu',event=>event.preventDefault());
  group.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(!button||press||(ignoreClick&&event.detail!==0))return;
    resume(button===day?12:0);
  });
  group.addEventListener('keydown',event=>{
    if(press||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;
    event.preventDefault();event.stopPropagation();
    resume(Math.round(hour()*4)/4+(event.key==='ArrowLeft'||event.key==='ArrowUp'?-.25:.25));
  });

  return ()=>{
    const hr=hour(),minute=Math.floor(hr*60);
    group.style.setProperty('--phase',(Math.abs(hr-12)/12).toFixed(5));
    if(minute!==lastMinute){
      lastMinute=minute;
      const pad=n=>String(n).padStart(2,'0');
      const time=pad(Math.floor(minute/60))+':'+pad(minute%60);
      group.setAttribute('aria-label','Park time '+time);
    }
    const isDay=hr>=6&&hr<18;
    if(isDay!==activeDay){
      activeDay=isDay;
      day.setAttribute('aria-pressed',String(isDay));
      moon.setAttribute('aria-pressed',String(!isDay));
    }
    return hr;
  };
}

export function parkTime(scene,lights,fog,night,illumination){
  const clock=parkClock();
  const {sky,fill,key,rim}=lights;
  const hands=[],lamps=[],strings=[],seen=new Set();
  const updateRooster=scene.getObjectByName('Clock arcade').userData.updateRooster;
  scene.traverse(n=>{
    if(periods[n.name])hands.push(n);
    if(n.userData.garland)strings.push(n);
    const mat=n.material;
    if(mat?.emissive?.getHex()&&!seen.has(mat)){
      seen.add(mat);
      const tint=mat.emissive.getHex(),cloud=tint===0x929fba||tint===0x95afc6;
      lamps.push([mat,mat.emissiveIntensity,cloud?.102:tint===0xffe4a2?1.22:mat.userData.afterDark??(mat.map?.218:1.43)]);
    }
  });
  // Blend the rose light on the landscape, sky and fog together. Interpolate
  // the stops in sRGB to keep the last part of blue hour gradual.
  const palette=[
    [sky.zenith.value,0x669cde,0x4578a3,0x284c7b,0x010204],
    [sky.horizon.value,0xd0e2f6,0xffb6c4,0x7a9cba,0x060b11],
    [sky.nadir.value,0x80addc,0x7391b3,0x375479,0x050a10],
    [sky.halo.value,0xfffbeb,0xffef9a,0xffefcd,0xeffdff],
    [fill.color,0xf8fcff,0xffdeea,0xd8e9ff,0xc6dbff],
    [fill.groundColor,0xeeeff0,0xf3c1c4,0xabbfd1,0x819a9d],
    [key.color,0xfffbf3,0xffd4bc,0xfff4df,0xffedd9],
    [rim.color,0xf6eee0,0xfba6bb,0xa9d6ff,0x70b8d4],
    [fog,0xdceafd,0xffcbd2,0x91b2cf,0x142934],
  ].map(([out,...shades])=>[out,...shades.map(c=>new T.Color(c).convertLinearToSRGB())]);
  let last=-1;
  return ()=>{
    const hr=clock();
    updateRooster(hr);
    for(const hand of hands){
      // At 180x speed a second hand would spin three times per second.
      if(hand.name==='Second hand')hand.visible=false;
      hand.rotation.z=-tau*(hr%periods[hand.name])/periods[hand.name];
    }
    if(Math.abs(hr-last)<1/3600)return hr;
    last=hr;
    const distance=Math.abs(hr-12);
    const rose=smoothstep(distance,4.31,5.76);
    const blue=smoothstep(distance,5.83,7.32);
    sky.twilight.value=rose*(1-blue);
    const nightfall=smoothstep(distance,6.47,8.15);
    const dark=smoothstep(distance,5.61,7.89);
    sky.night.value=night.value=dark;
    const a=(hr-6)*PI/12;
    sky.lightDir.value.set(-cos(a),Math.max(.036,Math.abs(sin(a))*.84),-.66).normalize();
    for(const [out,day,warm,cool,moon] of palette)
      out.copy(day).lerp(warm,rose).lerp(cool,blue).lerp(moon,nightfall).convertSRGBToLinear();
    fill.intensity=lerp(2.31,1.65,dark);
    key.intensity=lerp(1.82-.33*sky.twilight.value,1.08,dark);
    rim.intensity=lerp(.42,.57,dark);
    // Park lights follow opening hours, independently of the twilight palette.
    const light=hr>=12?smoothstep(hr,19,19.2):1-smoothstep(hr,6,6.5);
    illumination.value=light;
    for(const bulbs of strings){
      bulbs.visible=light>.02;
      bulbs.material.uniforms.power.value=light;
    }
    for(const [mat,min,max] of lamps)mat.emissiveIntensity=lerp(min,max,light);
    return hr;
  };
}

// The canvas alpha channel marks occupied offices, independently of tint.
export function windowLight(shader,night){
  shader.uniforms.night=night;
  shader.fragmentShader='uniform float night;\n'+shader.fragmentShader.replace(
    '#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    // Binary occupancy even where the window mask is mip-filtered.
    float pane=1.-step(.66,diffuseColor.a);
    totalEmissiveRadiance+=night*(vec3(1.39,1.09,.51)*pane
      +diffuseColor.rgb*vec3(.18,.132,.091));
  `);
}
