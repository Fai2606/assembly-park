import {lockDegrees,steeringMethod,driftEnabled} from './steering.js?v=43.6';
const steerHint=steeringMethod==='C'?'Slide or turn the wheel':'Drag left or right';
const reverseSteer=steeringMethod==='C'?'Slide sideways or curve up':'Drag left or right';
const reverseHint=steeringMethod==='C'?'Pull down within 1s for R':'Press and pull down for R';
const driveHint=steeringMethod==='C'?'Release to return to D':'Press again and pull up for D';
const rides=[['drag','Look around'],['up','Zoom in'],['down','Zoom out']];
const look=['rightDrag','Look around'],dash=['up','Dash'],back=['down','Back'];
const walk=['leftDrag','Walk'],pick=['left','Walk there'];
const driftHints=driftEnabled?[['right','Drift']]:[];
const guides={
  cat:[walk,look,dash,back,pick,['right','Jump']],
  drive:steeringMethod!=='A'
    ?[['left','Hold to drive'],['leftSlide',steerHint],['leftPull',reverseHint],look,['up','Speed up'],...driftHints]
    :[['left','Hold to drive'],['leftDrag','Turn the wheel'],look,['up','Speed up'],['down','Reverse briefly'],...driftHints],
  reverse:steeringMethod==='C'
    ?[['left','Hold for R · Release for D'],['leftSlide',reverseSteer],look]
    :[['left','Hold to reverse'],['leftSlide','Drag left or right'],['leftPush',driveHint],look],
  sub:[['leftDrag','Dive & Steer'],look,dash,back],
  fly:[['leftDrag','Fly & Steer'],look,['up','Rotation dash'],['down','Auto land'],['left','Flap']],
  indoors:[walk,look,back,pick],
  landed:[walk,look,back,pick,['right','Fly']],
  glide:[['leftDrag','Steer'],look],
  wheel:rides,onboard:rides,
  toy:[['leftDrag','Orbit & tilt'],['rightDrag','Pan'],['scroll','Zoom']]
};
const touchGuides={
  cat:'Drag in any direction — Walk\nTap — Walk there',
  drive:steeringMethod!=='A'?'Hold to drive · '+steerHint+'\n'+reverseHint:'Hold to drive · Drag to steer\nTap ↓ to reverse briefly',
  reverse:'Hold to reverse · '+reverseSteer+'\n'+driveHint,
  sub:'Drag — Dive & Steer\nUp / down — Rise / dive',
  fly:'Drag — Fly & Steer\nUp / down — Climb / dive',indoors:'Drag — Walk\nTap — Walk there',landed:'Drag — Walk\nTap — Walk there',
  glide:'Drag sideways — Steer\nDrag the eye — Look around',
  wheel:'Drag — Look around\nPinch — Zoom',onboard:'Drag — Look around\nPinch — Zoom',
  toy:'Drag — Orbit & tilt\nPinch — Zoom'
};
const labels={leftDrag:'Left button drag',leftSlide:'Left button horizontal drag',leftPull:'Left button downward drag',leftPush:'Left button upward drag',rightDrag:'Right button drag',up:'Scroll up',down:'Scroll down',
  drag:'Drag',left:'Left click',right:'Right click',scroll:'Scroll'};

function mouseIcon(key){
  const wheel=key==='up'||key==='down'||key==='scroll',click=key==='left'||key==='right';
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 34 24');
  svg.setAttribute('role','img');
  svg.setAttribute('aria-label',labels[key]);
  const path=(d,paint=false)=>{
    const p=document.createElementNS(svg.namespaceURI,'path');
    p.setAttribute('d',d);
    if(paint){p.setAttribute('fill','#ffe474');p.setAttribute('stroke','#102947');p.setAttribute('stroke-width',.82);}
    svg.append(p);
  };
  path('M9 1.8c4.4 0 7 3.2 7 7V15a7 7 0 0 1-14 0V8.8c0-3.8 2.6-7 7-7Z');
  svg.lastChild.setAttribute('fill','#102947');
  path('M2 11.6h14M9 2v9.6');
  if(!wheel){
    if(key.startsWith('left')||key==='drag')path('M3 10V8.7C3 5.6 5 3.3 8.2 3v7Z',true);
    if(key.startsWith('right')||key==='drag')path('M15 10V8.7C15 5.6 13 3.3 9.8 3v7Z',true);
  }else path('M6.8 5.7a2.2 2.2 0 0 1 4.4 0v5a2.2 2.2 0 0 1-4.4 0Z',true);
  if(click)path('M20 8.6 23 5M21.5 12h5M18.6 5V1.8');
  else if(wheel){
    path('M25 5v14');
    if(key!=='down')path('M21 9l4-4 4 4');
    if(key!=='up')path('M21 15l4 4 4-4');
  }else if(key==='leftSlide')path('M19 12h14M22 9l-3 3 3 3M30 9l3 3-3 3');
  else if(key==='leftPull')path('M26 5v14M21 14l5 5 5-5');
  else if(key==='leftPush')path('M26 19V5M21 10l5-5 5 5');
  else path('M19 12h14M26 5v14M21.5 9.5 19 12l2.5 2.5m9-5L33 12l-2.5 2.5M23.5 7.5 26 5l2.5 2.5m-5 9L26 19l2.5-2.5');
  return svg;
}

// The grip starts at twelve. The rim opens below it, then grows about its hub.
export const hubOffset=33;
export function dragGuide(pad,method=steeringMethod){
  const lateral=method!=='A';
  if(lateral)pad.classList.add('lateral');
  const dial=pad.querySelector('.steering-wheel'),pull=pad.querySelector('.pull'),tip=pad.querySelector('.tip');
  const rim=dial.querySelector('.rim'),arc=dial.querySelector(lateral?'.side-travel':'.travel');
  const gear=dial.querySelector('.reverse-gear'),arch=dial.querySelector('.side-guide');
  if(method==='C'){
    rim.querySelector('.rim-back').setAttribute('stroke','none');
    gear.querySelector('circle').setAttribute('stroke','none');
    gear.setAttribute('transform','scale(.75)');
    arch.setAttribute('stroke-width','8');
  }
  let returning=null, value=0;
  function indicate(turn){
    value=turn;
    const angle=turn*lockDegrees;
    const heat=Math.max(0,(Math.abs(angle)-180)/(lockDegrees-180));
    const paint='rgb(255,'+Math.round(237-187*heat)+','+Math.round(150-94*heat)+')';
    rim.setAttribute('transform','rotate('+angle+')');
    // B and C use one half of the arch per direction. Only the rim rotates.
    const sign=turn<0?-1:1;
    arc.setAttribute('transform',lateral?'scale('+sign+' 1)':'rotate(-90) scale(1 '+sign+')');
    arc.setAttribute('stroke-dasharray',Math.abs(angle)+' 360');
    if(!lateral)arc.setAttribute('stroke',paint);
    dial.style.color=paint;
    arc.style.visibility=angle?'visible':'hidden';
  }
  function end(){
    returning=null;pad.hidden=true;pad.style.opacity='';
  }
  function stretch(dx,dy,rangeX,rangeY){
    if(pad.hidden)return;
    pad.classList.remove('steering');
    const d=rangeY===undefined?Math.min(rangeX,Math.hypot(dx,dy)):
      Math.hypot(dx,dy)/Math.max(1,Math.abs(dx)/rangeX,Math.abs(dy)/rangeY);
    const r=23-10*Math.min(1,d/42);
    pad.style.transform='rotate('+Math.atan2(dy,dx)+'rad)';
    pull.setAttribute('d',`M0 -23 C${d*.45} -23 ${d*.7} -${r} ${d} -${r}
      a${r} ${r} 0 0 1 0 ${2*r} C${d*.7} ${r} ${d*.45} 23 0 23 A23 23 0 0 1 0 -23Z`);
    tip.setAttribute('transform','translate('+(d+3)+' 0)');
    tip.style.opacity=Math.min(1,Math.max(0,(d-8)/10));
  }
  return {
    start(g){
      returning=null;pad.style.opacity='';
      pad.style.left=g.x+'px';pad.style.top=g.y+'px';
      pad.hidden=false;
      stretch(0,0,1,1);
    },
    stretch,indicate,
    wheel(turn,reach,touch,backing=false){
      pad.classList.add('steering');
      gear.setAttribute('visibility',backing?'visible':'hidden');
      if(lateral)arch.setAttribute('transform',backing?'scale(1 -1)':'scale(1 1)');
      const size=.3+reach*(touch?.38:.62);
      pad.style.transform='translateY(110px) scale('+(hubOffset/110)+')';
      dial.style.transform='scale('+(size*110/hubOffset)+')';
      indicate(turn);
    },
    release(){
      if(!pad.classList.contains('steering')||pad.hidden){end();return;}
      returning={from:value,age:0,duration:.16+.21*Math.abs(value)};
    },
    recenter(dt){
      if(!returning)return 0;
      returning.age+=dt;
      const t=Math.min(1,returning.age/returning.duration);
      indicate(returning.from*(1-t)**2);
      pad.style.opacity=String((lateral?1:.36)*Math.min(1,(1-t)*2.5));
      if(t===1)end();
      return value;
    },
    end
  };
}

function hintRow([input,action]){
  const row=document.createElement('div');
  row.className='hint-row';
  row.append(mouseIcon(input),action);
  return row;
}

// Reuse the rows while the scene animates. Contextual prompts, such as
// boarding and the observatory countdown, can temporarily replace them.
export function hintPanel(panel){
  const templates=new Map();
  let previous;
  return (state,touch,prompt)=>{
    const key=(touch?'touch:':'mouse:')+state+'|'+(prompt??'-');
    if(key===previous)return;
    previous=key;
    const riding=guides[state]===rides;
    if((prompt!=null&&!riding)||touch){
      panel.textContent=riding&&prompt?touchGuides[state]+'\n'+prompt:prompt??touchGuides[state];
      return;
    }
    if(!templates.has(state))templates.set(state,guides[state].map(hintRow));
    panel.replaceChildren(...templates.get(state));
    if(riding&&prompt)panel.append(hintRow(['left','Get off']));
  };
}
