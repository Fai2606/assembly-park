import * as T from '../vendor/three.module.min.js';

const {lerp,smoothstep}=T.MathUtils;
const ease=t=>smoothstep(t,0,1);
const identity=new T.Quaternion();
const overhead=new T.Quaternion().setFromEuler(new T.Euler(-1.39,0,0,'YXZ'));

// Follow the departing view until we are clear of it. The destination
// remains live right up to touchdown, even on a banking train.
function flight({from,to,nearby,roof}){
  const lens=new T.PerspectiveCamera(),start=new T.PerspectiveCamera();
  const back=new T.Vector3(),orientation=new T.Quaternion();
  const forward=new T.Vector3(),aim=new T.Vector3(),turn=new T.Quaternion();
  const duration=nearby?1.34:2.16;
  let previousSide;
  if(roof){
    start.position.copy(roof);
    start.position.y+=18;
    start.quaternion.copy(overhead);
    start.fov=72;
  }
  function draw(renderer,world,live,t,changed){
    if(!changed&&!roof){
      start.position.copy(live.position);
      start.quaternion.copy(live.quaternion);
      start.fov=live.fov;
    }
    const edge=Math.min(t,1-t),side=t<.5?from:to;
    const pan=smoothstep(t,.24,.76),wide=smoothstep(edge,0,.35);
    const eye=t<.5?start:live;
    // Keep the moving endpoint in the same quaternion hemisphere as
    // its previous sample. Crossing 180 degrees must not flip the pan.
    const q=eye.quaternion,ref=side===previousSide?orientation:overhead;
    const sign=q.dot(ref)<0?-1:1;
    orientation.set(q.x*sign,q.y*sign,q.z*sign,q.w*sign);
    previousSide=side;
    lens.quaternion.set(
      lerp(orientation.x,overhead.x,wide),lerp(orientation.y,overhead.y,wide),
      lerp(orientation.z,overhead.z,wide),lerp(orientation.w,overhead.w,wide)
    ).normalize();

    const span=changed?start.position.distanceTo(live.position):0;
    const peak=nearby?22:88+Math.min(78,span*.29)*smoothstep(t,.24,.5);
    let rise=peak*Math.sin(Math.PI*t)**2.65;
    lens.position.lerpVectors(start.position,live.position,pan);
    if(side==='wheel'){
      // Slip out between the suspension rods before rising past the
      // canopy. Stay on the boarding side of the spokes.
      lens.position.x+=4.6*smoothstep(edge,0,.115)*(1-smoothstep(edge,.16,.31));
      lens.position.z-=5.4*smoothstep(edge,.135,.24)*(1-smoothstep(edge,.32,.5));
      rise*=smoothstep(edge,.08,.19);
    }else{
      back.set(0,0,1).applyQuaternion(lens.quaternion);
      lens.position.addScaledVector(back,Math.min(5,rise*.62)*(1-smoothstep(edge,.19,.35)));
    }
    lens.position.y+=rise;
    // Keep the gondola in frame through the descent, then level out
    // to the rider's own line of sight as we slip under the canopy.
    if(side==='wheel'&&edge>.075&&edge<.42){
      const track=smoothstep(edge,.075,.26)*(1-smoothstep(edge,.28,.42));
      aim.copy(eye.position).sub(lens.position).normalize();
      forward.set(0,0,-1).applyQuaternion(lens.quaternion);
      turn.setFromUnitVectors(forward,aim);
      // Keep a rider's upward glance rather than snapping through the
      // opposite direction when the cabin is directly behind the lens.
      forward.set(0,0,-1).applyQuaternion(eye.quaternion);
      const weight=track*smoothstep(-forward.y,-.55,.11)*(nearby?.45:1);
      turn.slerp(identity,1-weight);
      lens.quaternion.premultiply(turn);
    }
    lens.aspect=live.aspect;
    lens.fov=lerp(eye.fov,live.aspect<.82?81:64,wide);
    lens.near=live.near+.48*wide;
    lens.far=live.far;
    lens.layers.set(0);
    lens.layers.enable(rise>45?2:1);
    lens.updateProjectionMatrix();

    world.setDepth(lens.position);
    const {scene}=world,fog=scene.fog,density=fog.density;
    fog.density*=lerp(1,.32,smoothstep(rise,15,86));
    try{renderer.render(scene,lens);}finally{fog.density=density;}
  }
  return {duration,draw};
}

export function curtains(root,reduce){
  const layer=document.createElement('div');
  layer.className='scene-change';layer.hidden=true;
  layer.setAttribute('aria-hidden','true');
  root.append(layer);
  let state=null;
  function start(film,commit,options={}){
    if(state)return;
    const kind=reduce.matches||options.fade?'fade':film?'film':'flight';
    state={kind,commit,t:0,end:0};
    if(kind==='flight'){
      state.flight=flight(options);
      state.capture=!!options.roof;
    }
    layer.hidden=false;layer.dataset.kind=kind;
    root.classList.add('cutting');
    if(kind==='film')commit(true);
  }
  // Private interiors use a separate scene or camera layer. Pull the
  // last room frame away over the roof, as when returning to the map.
  function capture(canvas){
    if(!state?.capture)return;
    const still=document.createElement('canvas');
    const scale=Math.min(1,1280/Math.max(canvas.width,canvas.height));
    still.width=Math.ceil(canvas.width*scale);still.height=Math.ceil(canvas.height*scale);
    still.getContext('2d').drawImage(canvas,0,0,still.width,still.height);
    layer.append(still);
    state.still=still;
    state.capture=false;
  }
  function update(dt,arriving){
    if(!state||state.capture)return;
    const {kind,commit}=state;
    state.t+=dt;
    if(kind==='film'){
      const t=state.t;
      const bar=arriving?ease(t/.32):1-ease((t-state.end)/.31);
      layer.style.setProperty('--mask',bar*10.8+'%');
      if(arriving){state.end=t;return;}
      if(bar>0)return;
    }else if(kind==='fade'){
      const t=Math.min(1,state.t/.36);
      // Always paint one fully covered frame before revealing a new scene.
      const turn=!state.changed&&t>=.5;
      const u=turn?.5:t;
      layer.style.backgroundColor='rgba(0,0,0,'+ease(1-Math.abs(2*u-1))+')';
      if(turn){state.changed=true;commit(false);return;}
      if(t<1)return;
    }else{
      const t=state.t/state.flight.duration;
      if(!state.changed&&(state.still||t>=.24)){
        state.changed=true;
        commit(false);
      }
      if(state.still){
        const k=ease(t/.23);
        state.still.style.opacity=1-k;
        state.still.style.transform='scale('+(1-.23*k)+')';
        if(k===1){state.still.remove();state.still=null;}
      }
      if(t<1)return;
    }
    layer.hidden=true;layer.style.removeProperty('background-color');
    root.classList.remove('cutting');state=null;
  }
  function draw(renderer,world,live){
    if(!state?.flight||state.capture)return false;
    state.flight.draw(renderer,world,live,state.t/state.flight.duration,state.changed);
    return true;
  }
  window.addEventListener('keydown',event=>{
    if(state&&!event.ctrlKey&&!event.metaKey&&!event.altKey){
      event.preventDefault();event.stopImmediatePropagation();
    }
  },true);
  return {start,update,draw,capture,get busy(){return !!state;}};
}
