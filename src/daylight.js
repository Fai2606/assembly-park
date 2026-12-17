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
  let idleTimer,press,handled=false;
  function hour(){
    if(press?.dragging)return offset;
    return (offset+24*((performance.now()-start)%cycleMs)/cycleMs)%24;
  }
  function resume(value){
    offset=(value+24)%24;
    start=performance.now();
    group.style.setProperty('--phase',Math.abs(offset-12)/12);
  }
  function expand(open){
    clearTimeout(idleTimer);
    group.classList.toggle('adjusting',open);
    day.setAttribute('aria-expanded',String(open));
    moon.setAttribute('aria-expanded',String(open));
    if(open)idleTimer=setTimeout(()=>expand(false),5000);
  }
  expand(false);
  function select(event,dragging){
    const box=group.getBoundingClientRect(),vertical=box.height>box.width;
    const pos=vertical?event.clientY-box.top:event.clientX-box.left;
    const length=vertical?box.height:box.width;
    const size=vertical?box.width:box.height;
    // Snap taps on either icon. A drag can reach every minute in between.
    let phase=T.MathUtils.clamp((pos-size/2)/(length-size),0,1);
    if(!dragging){
      if(pos<=size)phase=0;
      else if(pos>=length-size)phase=1;
    }
    resume(12+press.direction*12*phase);
  }
  group.addEventListener('pointerdown',event=>{
    if(press||!event.isPrimary||event.button!==0)return;
    handled=false;
    const open=group.classList.contains('adjusting');
    press={id:event.pointerId,x:event.clientX,y:event.clientY,open,direction:hour()<12?-1:1};
    clearTimeout(idleTimer);
    group.setPointerCapture(event.pointerId);
  });
  group.addEventListener('pointermove',event=>{
    if(press?.id!==event.pointerId)return;
    if(Math.hypot(event.clientX-press.x,event.clientY-press.y)>5)press.moved=true;
    if(press.open&&press.moved){
      press.dragging=true;
      select(event,true);
    }
  });
  function end(event){
    if(!press||(event.pointerId!=null&&press.id!==event.pointerId))return;
    const commit=event.type==='pointerup';
    if(commit&&press.open)select(event,press.dragging);
    else if(press.dragging)resume(offset);
    expand(press.open||(commit&&!press.moved));
    press=null;
    handled=true;
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])group.addEventListener(type,end);
  window.addEventListener('blur',end);
  group.addEventListener('click',event=>{
    // The pointer already committed on release. Keep keyboard and AT clicks.
    if(event.detail&&handled)return;
    const open=group.classList.contains('adjusting');
    expand(true);
    if(open)resume(event.target.closest('button')===day?12:0);
  });
  group.addEventListener('keydown',event=>{
    if(event.key==='Escape'){expand(false);return;}
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;
    event.preventDefault();event.stopPropagation();
    expand(true);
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
  const panes=new Map(),reflection=new T.Color();
  const arcade=scene.getObjectByName('Clock arcade'),updateRooster=arcade.userData.updateRooster;
  scene.traverse(n=>{
    if(periods[n.name])hands.push(n);
    if(n.userData.garland)strings.push(n);
    const mat=n.material;
    if(mat?.userData?.reflectsSky&&!panes.has(mat))panes.set(mat,mat.color.clone());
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
    [reflection,0xffffff,0xf2eaea,0x88a8c3,0x526781],
  ].map(([out,...shades])=>{
    const stops=shades.map(c=>new T.Color(c).convertLinearToSRGB());
    // Keep the sunset sky. Limit the rose wash on surfaces to 80%.
    if(out===key.color||out===rim.color||out===fill.color||out===fill.groundColor)
      stops[1].lerp(stops[0],.2);
    return [out,...stops];
  });
  // Follow the selected time immediately on the dial. Ease the lighting
  // channels separately, including lamps and water, even on a second tap.
  let lastTick,rose,blue,dark,nightfall,light;
  const shade=new T.Vector3();
  return ()=>{
    const hr=clock();

    for(const hand of hands){
      // At 180x speed a second hand would spin three times per second.
      if(hand.name==='Second hand')hand.visible=false;
      hand.rotation.z=-tau*(hr%periods[hand.name])/periods[hand.name];
    }
    const now=performance.now();
    const mix=lastTick==null?1:1-Math.exp(-Math.min(60,now-lastTick)*.008);
    lastTick=now;
    const blend=(old,value)=>old==null?value:lerp(old,value,mix);
    const distance=Math.abs(hr-12);
    rose=blend(rose,smoothstep(distance,4.31,5.76));
    blue=blend(blue,smoothstep(distance,5.83,7.32));
    const warmth=.6*rose;
    sky.twilight.value=warmth*(1-blue);
    nightfall=blend(nightfall,smoothstep(distance,6.47,8.15));
    dark=blend(dark,smoothstep(distance,5.61,7.89));
    sky.night.value=night.value=dark;
    const a=(hr-6)*PI/12;
    shade.set(-cos(a),Math.max(.036,Math.abs(sin(a))*.84),-.66).normalize();
    sky.lightDir.value.lerp(shade,mix).normalize();
    for(const [out,day,warm,cool,moon] of palette)
      out.copy(day).lerp(warm,warmth).lerp(cool,blue).lerp(moon,nightfall).convertSRGBToLinear();
    // Tint the opaque sky reflections with the same dusk and dawn as the
    // park. Leave the clear panes in front of close-up displays neutral.
    for(const [mat,day] of panes){
      mat.color.copy(day).multiply(reflection).lerp(day,1-smoothstep(mat.opacity,.1,.96));
    }
    updateRooster((hr%1)*cycleMs/24000,hr,sky.horizon.value);
    fill.intensity=lerp(2.31,1.65,dark);
    key.intensity=lerp(1.82-.33*sky.twilight.value,1.08,dark);
    rim.intensity=lerp(.42,.57,dark);
    // Park lights follow opening hours, independently of the twilight palette.
    light=blend(light,hr>=12?smoothstep(hr,19,19.2):1-smoothstep(hr,6,6.5));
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
