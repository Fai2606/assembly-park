// An opaque navy-black disk under the ivory ribbons prevents pinholes
// between wedges, even on high-density screens. Only the centre is cut out.
const tau=Math.PI*2;
const ease=t=>(t=Math.max(0,Math.min(1,t)),t*t*(3-2*t));
function spin(ctx,w,h,t){
  const r=Math.hypot(w,h)*.5+3;
  const outside=r*ease(t/.47),hole=r*ease((t-.53)/.47);
  ctx.clearRect(0,0,w,h);
  if(outside===0||hole>=r)return;
  ctx.save();
  ctx.translate(w/2,h/2);
  ctx.rotate(3.75*t);
  const black='#090a0d',white='#fffefa';
  const disk=(radius,color)=>{
    ctx.fillStyle=color;
    ctx.beginPath();ctx.arc(0,0,radius,0,tau);ctx.fill();
  };
  disk(outside,black);
  ctx.clip();
  const blade=tau/16;
  ctx.fillStyle=white;
  for(let j=0;j<16;j+=2){
    ctx.beginPath();ctx.moveTo(0,0);
    for(const edge of [0,1])for(let k=0;k<=40;k++){
      const f=edge?1-k/40:k/40,a=(j+edge)*blade-1.53*f;
      ctx.lineTo(f*outside*1.05*Math.cos(a),f*outside*1.05*Math.sin(a));
    }
    ctx.fill();
  }
  if(hole){ctx.globalCompositeOperation='destination-out';disk(hole,black);}
  ctx.restore();
}

export function curtains(root,reduce){
  const layer=document.createElement('div');
  layer.className='scene-change';layer.hidden=true;
  layer.setAttribute('aria-hidden','true');
  const canvas=document.createElement('canvas');
  layer.append(canvas);root.append(layer);
  let state=null;
  function start(film,commit,fade=false){
    if(state)return;
    const kind=reduce.matches||fade?'fade':film?'film':'iris';
    state={kind,commit,t:0,end:0};
    layer.hidden=false;layer.dataset.kind=kind;canvas.hidden=kind!=='iris';
    root.classList.add('cutting');
    if(kind==='film')commit(true);
  }
  function update(dt,arriving){
    if(!state)return;
    const {kind,commit}=state;
    state.t+=dt;
    if(kind==='film'){
      const t=state.t;
      const bar=arriving?ease(t/.32):1-ease((t-state.end)/.31);
      layer.style.setProperty('--mask',bar*10.8+'%');
      if(arriving){state.end=t;return;}
      if(bar>0)return;
    }else{
      const t=Math.min(1,kind==='fade'?state.t/.36:state.t*.7);
      // Always paint one fully covered frame before revealing a new scene.
      const turn=!state.changed&&t>=.5;
      const u=turn?.5:t;
      if(kind==='fade')layer.style.backgroundColor='rgba(0,0,0,'+ease(1-Math.abs(2*u-1))+')';
      else{
        const width=layer.clientWidth,height=layer.clientHeight;
        const scale=Math.min(1.5,1600/Math.max(width,height));
        const w=Math.ceil(width*scale),h=Math.ceil(height*scale);
        if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
        spin(canvas.getContext('2d'),w,h,u);
      }
      if(turn){state.changed=true;commit(false);return;}
      if(t<1)return;
    }
    layer.hidden=true;layer.style.removeProperty('background-color');
    if(kind==='iris')canvas.width=canvas.height=1;
    root.classList.remove('cutting');state=null;
  }
  window.addEventListener('keydown',event=>{
    if(state&&!event.ctrlKey&&!event.metaKey&&!event.altKey){
      event.preventDefault();event.stopImmediatePropagation();
    }
  },true);
  return {start,update,get busy(){return !!state;}};
}
