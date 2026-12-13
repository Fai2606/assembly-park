const rides=[['drag','Look around'],['up','Zoom in'],['down','Zoom out']];
const look=['rightDrag','Look around'],dash=['up','Dash'],back=['down','Back'];
const walk=['leftDrag','Walk'],pick=['left','Walk there'];
const guides={
  cat:[walk,look,dash,back,pick,['right','Jump']],
  drive:[['leftDrag','Drive & Steer'],look,dash,back,['right','Drifting']],
  sub:[['leftDrag','Dive & Steer'],look,dash,back],
  fly:[['leftDrag','Fly'],look,['up','Rotation dash'],['down','Auto land'],['left','Flap']],
  landed:[walk,look,back,pick,['right','Fly']],
  glide:[['leftDrag','Steer'],look],
  wheel:rides,onboard:rides,
  toy:[['leftDrag','Orbit & tilt'],['rightDrag','Pan'],['scroll','Zoom']]
};
const touchGuides={
  cat:'Drag up — Walk\nDrag sideways — Turn\nTap — Walk there',
  drive:'Drag — Drive & Steer\nPull down — Back',
  sub:'Drag — Dive & Steer\nUp / down — Rise / dive',
  fly:'Drag — Fly',landed:'Drag — Walk\nTap — Walk there',
  glide:'Drag sideways — Steer\nDrag the eye — Look around',
  wheel:'Drag — Look around\nPinch — Zoom',onboard:'Drag — Look around\nPinch — Zoom',
  toy:'Drag — Orbit & tilt\nPinch — Zoom'
};
const labels={leftDrag:'Left button drag',rightDrag:'Right button drag',up:'Scroll up',down:'Scroll down',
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
  }else path('M19 12h14M26 5v14M21.5 9.5 19 12l2.5 2.5m9-5L33 12l-2.5 2.5M23.5 7.5 26 5l2.5 2.5m-5 9L26 19l2.5-2.5');
  return svg;
}

// Stretch the initial circle towards the pointer. Keep its origin fixed
// and cap its visual length so long drags don't obscure the scene.
export function dragGuide(pad){
  const pull=pad.querySelector('.pull'),tip=pad.querySelector('.tip');
  let elapsed=0,x=0,z=0;
  function stretch(dx,dy){
    if(pad.hidden)return;
    const d=Math.min(78,Math.hypot(dx,dy));
    const r=23-10*Math.min(1,d/42);
    pad.style.transform='rotate('+Math.atan2(dy,dx)+'rad)';
    pull.setAttribute('d',`M0 -23 C${d*.45} -23 ${d*.7} -${r} ${d} -${r}
      a${r} ${r} 0 0 1 0 ${2*r} C${d*.7} ${r} ${d*.45} 23 0 23 A23 23 0 0 1 0 -23Z`);
    tip.setAttribute('transform','translate('+(d+3)+' 0)');
    tip.style.opacity=Math.min(1,Math.max(0,(d-8)/10));
  }
  return {
    start(g,p){
      elapsed=0;x=p.x;z=p.z;
      pad.style.left=g.x+'px';pad.style.top=g.y+'px';
      pad.style.opacity=1;pad.hidden=false;
      stretch(0,0);
    },
    stretch,
    advance(dt,p){
      if(pad.hidden)return;
      // Only travel counts towards the first two seconds. Turning in
      // place or pushing into a wall shouldn't dismiss the guide.
      if(elapsed>=2||Math.hypot(p.x-x,p.z-z)>.04*dt)elapsed+=dt;
      x=p.x;z=p.z;
      if(elapsed>=5)pad.hidden=true;
      else if(elapsed>2)pad.style.opacity=(5-elapsed)/3;
    },
    end(){pad.hidden=true;}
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
