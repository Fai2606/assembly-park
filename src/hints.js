const rides=[['drag','Look around'],['up','Zoom in'],['down','Zoom out']];
const look=['rightDrag','Look around'],dash=['up','Dash'],back=['down','Back'];
const walk=['leftDrag','Walk'],pick=['left','Walk there'];
const guides={
  cat:[walk,look,dash,back,pick,['right','Jump']],
  drive:[['leftDrag','Drive & Steer'],look,dash,back,['right','Drifting']],
  sub:[['leftDrag','Dive & Steer'],look,dash,back],
  fly:[['leftDrag','Fly'],look,['up','Rotation dash'],['down','Auto land']],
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
  svg.setAttribute('viewBox','0 0 34 24');svg.setAttribute('aria-hidden','true');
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
  }else path('M19.5 12h13m-10-3.5L19 12l3.5 3.5m7-7L33 12l-3.5 3.5');
  return svg;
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
    if(!templates.has(state))templates.set(state,guides[state].map(([input,action])=>{
      const row=document.createElement('div');row.className='hint-row';
      row.append(mouseIcon(input),labels[input]+' — '+action);
      return row;
    }));
    panel.replaceChildren(...templates.get(state));
    if(riding&&prompt){
      const exit=document.createElement('div');exit.className='hint-row';
      exit.append(mouseIcon('left'),'Left click — Get off');
      panel.append(exit);
    }
  };
}
