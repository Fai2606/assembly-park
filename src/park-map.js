import {surface,flyover,tube,circus} from './city-plan.js?v=69';
import { shorePoint,roadPoint,streetPlan,coast } from './land.js?v=43.6';
import { pointAt,trackLength,lake } from './track.js?v=13';

const {PI,sin,cos,hypot,min,max}=Math;
const clamp=(v,lo,hi)=>max(lo,min(v,hi));
const paper='#fff7df',ink='#18464e',pinInk='#000';
const circle=(c,x,y,r,color)=>{
  c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle=color;c.fill();
};

// Build this plate only when opened. Use the street and rail centre lines
// from the game instead of a second scene, camera or WebGL render target.
function chart(addresses,trees){
  function path(pts){
    const p=new Path2D();
    for(const [x,z] of pts)p.lineTo(x,z);
    return p;
  }
  const outline=at=>path(Array.from({length:257},(_,i)=>{
    const [x,,z]=at(i*PI/128);return [x,z];
  }));
  const coastLine=outline(a=>shorePoint(a,false)),water=outline(a=>shorePoint(a,true));
  const course=r=>path(r.p.map(q=>[q.x,q.z]));
  const high=course(flyover),deep=course(tube);
  const roads=streetPlan.streets.map(path).concat(surface.map(course)),rim=outline(a=>roadPoint(a));
  const rails=path(Array.from({length:860},(_,i)=>{
    const {x,z}=pointAt(i*trackLength/859);return [x,z];
  }));
  const canopy=new Path2D();
  for(const [x,z] of trees){
    canopy.moveTo(x+2.4,z);canopy.arc(x,z,2.4,0,2*PI);
  }
  return c=>{
    c.lineCap=c.lineJoin='round';
    const draw=(p,line,w)=>{c.strokeStyle=line;c.lineWidth=w;c.stroke(p);};
    const fill=(p,col)=>{c.fillStyle=col;c.fill(p);};
    draw(coastLine,'#c4dfd7',15);
    draw(coastLine,'#72afb6',8);
    fill(coastLine,'#e2e7bf');
    draw(coastLine,'#fff1ca',6);
    // The old quarter, a sandy clearing under the pyramid and the Sphinx.
    c.fillStyle='#edd4a4';
    c.beginPath();c.roundRect(-66,-136,89,68,21);c.fill();
    fill(canopy,'#97c29a');draw(canopy,'#f6efcc',.42);
    for(const road of roads)draw(road,'#c8bb96',8.6);
    for(const road of roads)draw(road,paper,7.4);
    circle(c,circus.x,circus.z,5.22,'#77ab85');
    circle(c,circus.x,circus.z,2.5,'#d9725a');
    draw(high,'#a19066',9.4);draw(high,paper,7.5);
    c.setLineDash([2,3]);draw(high,'#c9a365',.83);c.setLineDash([]);
    draw(rim,'#c8bb96',11);draw(rim,paper,9.5);
    c.setLineDash([2,2.8]);draw(rim,'#d4bf93',.8);c.setLineDash([]);
    draw(water,'#fff4ce',7);fill(water,'#80bdc5');draw(water,'#579ba9',.8);
    c.save();c.clip(water);c.strokeStyle='#bbdcda';c.lineWidth=.72;
    for(let j=-4;j<5;j++)for(let i=-4;i<5;i++){
      const x=lake.x+i*14+(j%2)*7,z=lake.z+j*8;
      c.beginPath();c.moveTo(x-2.7,z);c.quadraticCurveTo(x-1.2,z+1.35,x,z);
      c.quadraticCurveTo(x+1.3,z+1.35,x+2.7,z);c.stroke();
    }
    c.restore();
    c.save();c.setLineDash([3.5,2.8]);draw(deep,'#438092',1.8);c.restore();
    for(const q of [tube.p[0],tube.p.at(-1)]){
      circle(c,q.x,q.z,3.7,paper);circle(c,q.x,q.z,2.64,'#286a83');
    }
    for(const a of addresses){
      const {w,d,x,z,round}=a;
      c.save();c.translate(x,z);c.rotate(-a.angle);
      c.beginPath();
      if(round)c.ellipse(0,0,w/2,d/2,0,0,PI*2);
      else c.roundRect(-w/2,-d/2,w,d,.87);
      c.fillStyle=a.legacy?'#d49e92':a.open?'#9ebec9':'#c2bcae';c.fill();
      c.lineWidth=.68;c.strokeStyle=a.legacy?'#ab625b':a.open?'#5b8da4':'#979990';c.stroke();
      if(!round){
        c.lineWidth=.86;c.strokeStyle=paper;c.beginPath();
        c.moveTo(-w*.38,d*.38);c.lineTo(w*.38,d*.38);c.stroke();
      }
      c.restore();
    }
    draw(rails,'#b87a65',2.11);
    c.setLineDash([2.16,1.91]);draw(rails,paper,1.08);c.setLineDash([]);
    // Sunwheel and its footings give the south quay a recognisable profile.
    c.save();c.translate(-11,144.5);c.scale(1.1,1.1);
    circle(c,0,0,10.1,paper);circle(c,0,0,9.3,'#dd8566');
    circle(c,0,0,8.4,paper);
    for(let i=0;i<10;i++){
      const x=9*cos(i*PI/5),y=9*sin(i*PI/5);
      draw(path([[0,0],[x,y]]),'#c96b58',.61);
      circle(c,x,y,1.56,i%2?'#cd6759':'#458682');
    }
    circle(c,0,0,1.88,ink);c.restore();
  };
}

// Resolve crowded rows in screen space. Recompute on zoom, never on drag.
// Keep the true position and draw a leader when a marker has shifted.
export function layout(list,k,r,place){
  const markers=list.map(a=>({a,x:k*a.x,y:k*a.z,dx:0,dy:0}));
  const pins=place?[{x:place.x*k,y:place.z*k}]:[];
  const gap=2*r+1.35;
  // Spread each little terrace along its own street before resolving
  // collisions with other blocks. Keep the numbers in street order.
  for(const p of markers){
    const {a}=p;
    if(a.row===undefined)continue;
    const step=Math.max(0,gap-8.04*k)*a.row;
    p.dx=step*Math.abs(cos(a.angle));p.dy=step*Math.abs(sin(a.angle));
  }
  for(let pass=0;pass<58;pass++){
    let overlap=0;
    for(let i=0;i<markers.length;i++){
      const p=markers[i];
      for(let j=0;j<i;j++){
        const q=markers[j],x=p.x+p.dx-q.x-q.dx,y=p.y+p.dy-q.y-q.dy;
        if(x*x+y*y>=gap*gap)continue;
        const d=hypot(x,y),s=(gap-d)*.51/(d||1);
        overlap=max(overlap,gap-d);
        p.dx+=x*s;p.dy+=y*s;q.dx-=x*s;q.dy-=y*s;
      }
    }
    for(const pin of pins)for(const p of markers){
      const x=p.x+p.dx-pin.x,y=p.y+p.dy-pin.y;
      const d=hypot(x,y),push=r+12-d;
      if(push<=0)continue;
      overlap=max(overlap,push);
      p.dx+=d?x*push/d:0;p.dy+=d?y*push/d:-push;
    }
    if(overlap<.06)break;
  }
  return markers;
}

// Older bookmarks still lead to the shared doors.
export function findAddress(list,number){
  const id=Number(number);
  if(!Number.isInteger(id))return;
  const current=id>=9&&id<=11?8:id===31||id===32?30:id;
  return list.find(a=>a.id===current);
}
// Opt-in comparison with No. 73. Keep every footprint and the original
// address records intact, including the normal park map and street signs.
export function buildingReview(list){
  const reference=findAddress(list,73);
  return list.filter(a=>a.streetLevel).map(a=>{
    const same=a.name===reference?.name;
    return {...a,sign:same?'#bf343c':'#1259b2',review:same?'Same model':'Same entrance'};
  }).sort((a,b)=>Number(b.name===reference?.name)-Number(a.name===reference?.name)||a.id-b.id);
}
export function parkMap(list,trees,locate,resume,visit){
  const el=id=>document.getElementById(id);
  const dialog=el('park-map'),canvas=el('plan'),key=el('map-open'),caption=el('map-caption');
  const toggle=el('map-legend'),directory=el('map-list');
  const review=new URLSearchParams(location.search).get('review')==='73';
  const destinations=review?buildingReview(list):list;
  if(review){
    dialog.querySelector('.map-heading').textContent='Building review';
    const [blue,red,closed]=dialog.querySelectorAll('.map-key span');
    blue.textContent='Same entrance';red.textContent='Same model';closed.hidden=true;
  }
  const touches=new Map();
  let w,h,pixel,k,fit,x,y,anchorX,anchorY,r,sites,draw,place,selected,queued,press;
  function paint(){
    queued=0;if(!dialog.open)return;
    const c=canvas.getContext('2d');
    c.setTransform(pixel,0,0,pixel,0,0);
    c.fillStyle='#abd2d1';c.fillRect(0,0,w,h);
    c.fillStyle='#e4f3dc96';
    for(let j=0;j<h+24;j+=24)for(let i=0;i<w;i+=32)c.fillRect(i+(j%48?16:0),j,1.6,1.6);
    c.save();c.translate(x,y);c.scale(k,k);draw(c);c.restore();
    c.save();c.translate(x,y);
    c.strokeStyle='#38555e';c.lineWidth=1;
    for(const {x,y,dx,dy} of sites)if(hypot(dx,dy)>r){
      c.beginPath();c.moveTo(x,y);c.lineTo(x+dx,y+dy);c.stroke();circle(c,x,y,1.8,ink);
    }
    c.textAlign='center';c.textBaseline='middle';
    c.font='bold '+(r*.99)+'px Helvetica,Arial,sans-serif';
    for(const p of sites){
      const {a}=p,u=p.x+p.dx,v=p.y+p.dy;
      if(a===selected)circle(c,u,v,r+4,ink);
      circle(c,u,v,r,paper);
      circle(c,u,v,r-max(1,r*.096),a.sign);
      c.fillStyle=review||a.open?'#fff':'#39444c';
      c.fillText(a.number,u,v+r*.074);
    }
    if(place){
      const u=place.x*k,v=place.z*k;
      c.save();c.translate(u,v);c.rotate(place.dx==null?-PI/2:Math.atan2(place.dz,place.dx));
      if(place.dx!=null){
        const fan=c.createRadialGradient(0,0,5,0,0,41);
        fan.addColorStop(0,'#007b63c9');fan.addColorStop(1,'#007b6300');
        c.beginPath();c.moveTo(0,0);c.arc(0,0,41,-.57,.57);c.fillStyle=fan;c.fill();
      }
      c.beginPath();c.moveTo(11,0);c.lineTo(-7,-8);c.lineTo(-7,8);c.closePath();
      c.lineJoin='round';c.strokeStyle=paper;c.lineWidth=3;c.stroke();c.fillStyle=pinInk;c.fill();c.restore();
    }
    c.restore();
  }
  function redraw(){
    if(!queued)queued=requestAnimationFrame(paint);
  }
  function scale(next,px=anchorX,py=anchorY){
    const f=clamp(next,fit,fit*8);
    x=px+(x-px)*f/k;y=py+(y-py)*f/k;k=f;
    r=review?clamp(10+k*3.5,11.5,18):clamp(7.25+k*2.73,8.4,16.5);
    sites=layout(destinations,k,r,place);
    dialog.classList.toggle('zoomed',k>fit*1.05);
    pan(0,0);
  }
  function pan(dx,dy){
    highlight(null);
    const a=anchorX-coast.x*k,b=anchorY-coast.z*k;
    const limit=(k-fit)*237.6;
    x=clamp(x+dx,a-limit,a+limit);y=clamp(y+dy,b-limit,b+limit);redraw();
  }
  function identify(node,a){
    const badge=document.createElement('span');
    badge.className=review||a.open?'map-number':'map-number closed';
    badge.style.backgroundColor=a.sign;
    badge.textContent=a.number;
    node.replaceChildren(badge,' '+a.name);
  }
  function highlight(a,onMap=false){
    if(a===selected&&caption.hidden===!(a&&onMap))return;
    selected=a;
    caption.hidden=!(a&&onMap);
    if(!caption.hidden)identify(caption,a);
    if(dialog.open)redraw();
  }
  function buildList(){
    const rows=document.createDocumentFragment();
    for(const a of destinations){
      const row=document.createElement('li'),button=document.createElement('button');
      button.type='button';
      identify(button,a);
      const status=a.review??(!a.open?'Closed':a.legacy?'Old shop':'Enter');
      button.setAttribute('aria-label',a.number+' '+a.name+', '+status);
      button.onclick=()=>travel(a);
      button.onfocus=()=>highlight(a);
      button.onpointerenter=e=>{if(e.pointerType==='mouse')highlight(a);};
      button.onblur=button.onpointerleave=()=>{if(selected===a)highlight(null);};
      row.append(button);rows.append(row);
    }
    directory.append(rows);
  }
  function reset(){
    scale(fit);
  }
  function size(){
    if(!dialog.open)return;
    w=canvas.clientWidth;h=canvas.clientHeight;
    if(!w||!h)return;
    pixel=min(devicePixelRatio||1,2,Math.sqrt(2450000/(w*h)));
    const width=Math.round(w*pixel),height=Math.round(h*pixel);
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
    // Keep the whole island accessible next to the list, or below it on a phone.
    const prev=fit?k/fit:1;
    const narrow=w/h<1.2,space=narrow?min(h*.28,186):10;
    fit=min((w-12)/487.3,(h-space)/485.1);
    anchorX=w*.5;anchorY=h*.5+(narrow?min(19,h*.03):0);
    if(!directory.hidden){
      const box=directory.getBoundingClientRect(),map=canvas.getBoundingClientRect();
      if(box.width>w*.75){
        const top=box.bottom-map.top+6,available=max(80,h-top-48);
        fit=min(fit,available/485.1);
        anchorY=max(anchorY,top+fit*242.55);
      }else{
        const left=box.right-map.left+6;
        fit=min(fit,max(80,w-left-6)/487.3);
        anchorX=max(anchorX,left+fit*243.65);
      }
    }
    k=prev*fit;
    x=anchorX-k*coast.x;y=anchorY-k*coast.z;
    scale(k);
  }
  function legend(open){
    if(open&&!directory.childElementCount)buildList();
    toggle.setAttribute('aria-expanded',String(open));
    directory.hidden=!open;
    if(dialog.open)size();
  }
  const observer=new ResizeObserver(size);
  function show(){
    if(key.hidden||key.disabled||dialog.open||getComputedStyle(key).visibility==='hidden')return;
    place=locate();el('map-you').hidden=!place;
    draw??=chart(list,trees);
    fit=0;
    dialog.showModal();
    if(review&&canvas.clientWidth>880)legend(true);
    else size();
    observer.observe(canvas);
  }
  dialog.addEventListener('close',()=>{
    observer.disconnect();touches.clear();press=null;canvas.width=canvas.height=1;
    highlight(null);legend(false);resume();
  });
  function travel(a){
    if(!a||!dialog.open)return;
    touches.clear();press=null;
    dialog.close();
    visit(a);
  }
  key.onclick=show;el('map-close').onclick=()=>dialog.close();
  toggle.onclick=()=>legend(directory.hidden);
  dialog.addEventListener('cancel',e=>{
    if(!directory.hidden){e.preventDefault();legend(false);toggle.focus();}
  });
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();scale(k*Math.exp(clamp(-e.deltaY*.002,-.36,.36)),e.offsetX,e.offsetY);
  },{passive:false});
  const point=e=>({x:e.offsetX,y:e.offsetY});
  function centre(){
    const [a,b]=touches.values();
    if(!b)return {...a,d:0};
    return {x:(a.x+b.x)*.5,y:(a.y+b.y)*.5,d:hypot(a.x-b.x,a.y-b.y)};
  }
  function hit(at){
    let nearest,best=max(14,r+2);
    for(const b of sites){
      const d=hypot(at.x-x-b.x-b.dx,at.y-y-b.y-b.dy);
      if(d<best){best=d;nearest=b.a;}
    }
    return nearest;
  }
  canvas.onpointerdown=e=>{
    if(e.button!==0)return;
    highlight(null);
    canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,point(e));
    press=touches.size===1?point(e):null;
  };
  canvas.onpointermove=e=>{
    if(!touches.has(e.pointerId)){
      if(e.pointerType==='touch'||touches.size)return;
      const a=hit(point(e));
      canvas.style.cursor=a?'pointer':'grab';highlight(a,true);return;
    }
    const p=centre();touches.set(e.pointerId,point(e));const q=centre();
    if(press&&hypot(q.x-press.x,q.y-press.y)>5)press=null;
    if(p.d&&q.d)scale(k*q.d/p.d,p.x,p.y);
    if(!press)pan(q.x-p.x,q.y-p.y);
  };
  canvas.onpointerup=e=>{
    if(!touches.delete(e.pointerId)||!press)return;
    const nearest=hit(press);
    press=null;
    if(nearest&&hit(point(e))===nearest)travel(nearest);
    else if(!nearest&&!directory.hidden)legend(false);
  };
  canvas.onpointerleave=()=>highlight(null);
  canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(touches.delete(e.pointerId))press=null;};
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.code==='KeyM'&&!key.disabled){
      e.preventDefault();e.stopImmediatePropagation();
      if(!e.repeat)dialog.open?dialog.close():show();
    }else if(dialog.open){
      e.stopImmediatePropagation();
      if(directory.contains(e.target)&&['ArrowUp','ArrowDown','Home','End'].includes(e.code)){
        const row=e.target.closest('li');
        const target=e.code==='Home'?directory.firstElementChild:e.code==='End'?directory.lastElementChild:
          e.code==='ArrowDown'?row?.nextElementSibling:row?.previousElementSibling;
        target?.firstElementChild.focus();e.preventDefault();return;
      }
      const jog={ArrowLeft:[48,0],ArrowUp:[0,48],ArrowRight:[-48,0],ArrowDown:[0,-48]};
      if(jog[e.code])pan(...jog[e.code]);
      else if(e.key==='+'||e.key==='=')scale(k*1.35);
      else if(e.key==='-')scale(k/1.35);
      else if(e.key==='0')reset();
      else return;
      e.preventDefault();
    }
  },true);
  return {get open(){return dialog.open;},enable(open){key.disabled=false;if(open)show();}};
}
