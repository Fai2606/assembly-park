import { MathUtils, Vector2 } from '../vendor/three.module.min.js';
import { overviewScale } from './diorama.js?v=43.6';

const { clamp, damp, degToRad, lerp } = MathUtils;
export const pitchLimit = Math.PI / 2 - .06;

// The eye's hit area stays fixed while the knob shrinks and moves.
export function createLookStick(button,pan) {
  const knob=button.querySelector('.look-knob');
  const radius=28,dead=4;
  let pointer=null,x,y,yaw=0,pitch=0;
  function stop(){
    if(pointer===null)return;
    pointer=null;
    yaw=pitch=0;
    knob.style.translate='';
    button.classList.remove('looking');
  }
  button.addEventListener('pointerdown',event=>{
    if(pointer!==null||event.button!==0)return;
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    pointer=event.pointerId;
    x=event.clientX;y=event.clientY;
    button.classList.add('looking');
  });
  button.addEventListener('pointermove',event=>{
    if(pointer!==event.pointerId)return;
    const dx=event.clientX-x,dy=event.clientY-y;
    const distance=Math.hypot(dx,dy),limit=radius/Math.max(radius,distance);
    knob.style.translate=dx*limit+'px '+dy*limit+'px';
    // Fine adjustments near the centre, continuous orbit at the rim.
    const force=clamp((distance-dead)/(radius-dead),0,1);
    const gain=force*(.38+.62*force)/Math.max(1,distance);
    yaw=dx*gain*2.15;
    pitch=-dy*gain*1.42;
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture']){
    button.addEventListener(type,event=>{if(pointer===event.pointerId)stop();});
  }
  window.addEventListener('blur',stop);
  document.addEventListener('visibilitychange',stop);
  return {stop,update(dt){
    if(yaw||pitch)pan(yaw*dt,pitch*dt);
  }};
}

export function createLook(viewport, camera, reduced, toy=false, onTap=null) {
  const pointers = new Map();
  const center = new Vector2();
  const cursor = new Vector2();
  const glance = new Vector2();
  const glanceTarget = new Vector2();
  const angle = new Vector2();
  const aim = new Vector2();
  const offset = new Vector2();
  const focus = new Vector2();
  const pitchBounds = () => toy ?
    (viewport.clientWidth < viewport.clientHeight*.82 ? [-1.42,.45] : [-.94,.82]) :
    [-pitchLimit,pitchLimit];
  const limitPitch = y => clamp(y,...pitchBounds());
  let drag;
  let flick;
  let pinch;
  let recenter = false;
  let targetAhead = 0;
  let ahead = 0;
  let pauseOrbit=0;

  function readCursor(event) {
    const rect = viewport.getBoundingClientRect();
    cursor.set(clamp((event.clientX - rect.left) / rect.width * 2 - 1, -1, 1),
      clamp(1 - (event.clientY - rect.top) / rect.height * 2, -1, 1));
  }

  const angular = (x, y, gesture) => new Vector2(
    -Math.atan2(x - gesture.x, gesture.focal),
    (toy?1:-1)*Math.atan2(y - gesture.y, gesture.focal),
  );

  function beginDrag(point) {
    const rect = viewport.getBoundingClientRect();
    drag = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
      focal: rect.height / (2 * Math.tan(degToRad(camera.fov) / 2)),
      startX: point.x, startY: point.y, time: point.time,
      velocity: new Vector2(),
    };
    drag.start = angular(point.x, point.y, drag);
    drag.last = drag.start;
  }

  function setAhead(amount,x,y) {
    if(toy)pauseOrbit=1.75;
    if(toy && amount<0 && targetAhead>ahead)targetAhead=ahead;
    targetAhead = clamp(targetAhead + amount, -1, toy?2:1);
    if(!toy)return;
    recenter=amount<0;
    if(recenter || x===undefined){focus.set(0,0);return;}
    const rect=viewport.getBoundingClientRect();
    focus.set((x-rect.left)/rect.width-.5,(y-rect.top)/rect.height-.5);
  }

  function constrainPan(){
    const portrait=viewport.clientWidth<viewport.clientHeight*.82;
    const extent=overviewScale(0,portrait)/overviewScale(Math.max(0,ahead),portrait);
    offset.x=clamp(offset.x,-.52*extent,.52*extent);
    offset.y=clamp(offset.y,-.53*extent,.53*extent);
  }

  function applyZoom(next,dt){
    if(!toy){ahead=next;return;}
    if(recenter){
      // Return to the island's centre even at the zoom limit. Limit the
      // initial speed on a long pan across the island at maximum zoom.
      const distance=offset.length();
      const step=Math.min(1.8*dt,distance*(1-Math.exp(-7.4*dt)));
      if(reduced.matches || distance<.00001){
        offset.set(0,0);
        recenter=false;
      }else offset.multiplyScalar(1-step/distance);
    }else{
      if(next===ahead)return;
      // Focus on the pointer or pinch midpoint only on the way in.
      const portrait=viewport.clientWidth<viewport.clientHeight*.82;
      const ratio=overviewScale(ahead,portrait)/overviewScale(next,portrait);
      offset.sub(focus).multiplyScalar(ratio).add(focus);
    }
    ahead=next;
    constrainPan();
  }

  function fingerPair(){
    const [a,b]=pointers.values();
    return {gap:Math.hypot(a.x-b.x,a.y-b.y),x:(a.x+b.x)/2,y:(a.y+b.y)/2};
  }
  // Both fingers send independent moves. Sample them together so alternating
  // events don't turn a pinch into a sideways pan.
  function applyPinch(){
    if(!pinch?.moved)return;
    const prev=pinch;
    pinch=fingerPair();
    if(prev.gap<=1 || pinch.gap<=1)return;
    const zoom=Math.log(pinch.gap/prev.gap);
    if(toy && Math.abs(pinch.gap-prev.gap)<.5){
      if(recenter && Math.hypot(pinch.x-prev.x,pinch.y-prev.y)<1)return;
      recenter=false;
      offset.x+=(pinch.x-prev.x)/viewport.clientWidth;
      offset.y+=(pinch.y-prev.y)/viewport.clientHeight;
      constrainPan();
      return;
    }
    setAhead(zoom*(toy?1.2:1.7),pinch.x,pinch.y);
  }

  viewport.addEventListener('pointerdown', event => {
    const translate = toy && event.button === 2;
    if ((event.button !== 0 && event.button !== 2) || pointers.size > 1) return;
    viewport.setPointerCapture(event.pointerId);
    const point = { x: event.clientX, y: event.clientY, time: event.timeStamp };
    pointers.set(event.pointerId, point);
    if (pointers.size === 1) {
      beginDrag(point);
      drag.tap=event.isPrimary&&event.button===0;
      if (translate) {
        flick=undefined;
        aim.copy(angle);
        drag.translate=true;
        viewport.classList.add('is-dragging');
      }
    }
    else {
      drag = undefined;
      flick = undefined;
      pinch=fingerPair();
    }
  });

  viewport.addEventListener('pointermove', event => {
    const point = pointers.get(event.pointerId);
    if (!point) {
      if (toy || event.pointerType !== 'mouse' || pointers.size || reduced.matches || flick) return;
      readCursor(event);
      glanceTarget.set(clamp(cursor.x - center.x, -1, 1) * .106,
        clamp(cursor.y - center.y, -1, 1) * .074);
      return;
    }
    const dx=event.clientX-point.x,dy=event.clientY-point.y;
    point.x = event.clientX;
    point.y = event.clientY;
    point.time = event.timeStamp;
    if (pointers.size === 2) {
      pinch.moved=true;
      return;
    }
    if(drag.translate){
      recenter=false;
      offset.x+=dx/viewport.clientWidth;
      offset.y+=dy/viewport.clientHeight;
      constrainPan();
      return;
    }
    const sample = angular(point.x, point.y, drag);
    if (!drag.anchor) {
      if (Math.hypot(point.x - drag.startX, point.y - drag.startY) < 5) return;
      const pose = angle.clone().add(glance);
      angle.copy(pose);
      aim.copy(pose);
      drag.anchor = pose;
      flick = undefined;
      glance.set(0, 0);
      glanceTarget.set(0, 0);
      viewport.classList.add('is-dragging');
    }
    const interval = Math.max(12, point.time - drag.time);
    const weight = 1 - Math.exp(-interval / 38);
    drag.velocity.x = lerp(drag.velocity.x, (sample.x - drag.last.x) / interval, weight);
    drag.velocity.y = lerp(drag.velocity.y, (sample.y - drag.last.y) / interval, weight);
    drag.last = sample;
    drag.time = point.time;
    aim.x = drag.anchor.x + 1.08 * (sample.x - drag.start.x);
    aim.y = limitPitch(drag.anchor.y + (toy?1.34:1.08) * (sample.y - drag.start.y));
  });

  function release(event) {
    if (!pointers.has(event.pointerId)) return;
    applyPinch();
    pointers.delete(event.pointerId);
    const tap=drag?.tap&&!drag.anchor&&event.type==='pointerup'&&
      Math.hypot(event.clientX-drag.startX,event.clientY-drag.startY)<5;
    if (drag?.anchor && event.type === 'pointerup' && !reduced.matches) {
      const age = event.timeStamp - drag.time;
      const coast = 108 * (1 - clamp((age - 16) / 92, 0, 1));
      const limitX = Math.min(.102, .30 * Math.abs(aim.x - drag.anchor.x));
      const limitY = Math.min(.076, .30 * Math.abs(aim.y - drag.anchor.y));
      const yaw = clamp(drag.velocity.x * coast, -limitX, limitX);
      const pitch = clamp(drag.velocity.y * coast, -limitY, limitY);
      if (Math.hypot(yaw, pitch) > .004) {
        flick = { from: aim.clone(), to: new Vector2(aim.x + yaw, limitPitch(aim.y + pitch)), time: 0 };
      }
    }
    if (event.pointerType === 'mouse') {
      readCursor(event);
      center.copy(cursor);
      glanceTarget.set(0, 0);
    }
    pinch=undefined;
    drag = undefined;
    viewport.classList.remove('is-dragging');
    if (pointers.size === 1) beginDrag(pointers.values().next().value);
    if(tap)onTap?.();
  }

  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) viewport.addEventListener(event, release);
  viewport.addEventListener('pointerleave', () => {
    glanceTarget.set(0, 0);
    if (!pointers.size) center.set(0, 0);
  });
  viewport.addEventListener('wheel', event => {
    if (event.ctrlKey || event.deltaY === 0) return;
    event.preventDefault();
    const units = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.clientHeight : 1;
    setAhead(clamp(-event.deltaY * units / 680, -.42, .42),event.clientX,event.clientY);
  }, { passive: false });

  return {
    offset,
    get yaw() { return angle.x + glance.x; },
    get pitch() { return angle.y + glance.y; },
    get ahead() { return ahead; },
    get targetAhead() { return targetAhead; },
    setAhead,
    get holding(){return !!(pointers.size||flick||pauseOrbit>0);},
    pan(x, y) {
      pauseOrbit=1.75;
      flick = undefined;
      aim.x += x;
      aim.y = limitPitch(aim.y + y);
    },
    reset() {
      offset.set(0, 0);
      focus.set(0, 0);
      aim.set(0, 0);
      angle.set(0, 0);
      glance.set(0, 0);
      glanceTarget.set(0, 0);
      center.set(0, 0);
      recenter=false;
      targetAhead = ahead = 0;
      pointers.clear();
      drag = pinch = undefined;
      flick = undefined;
    },
    update(dt) {
      pauseOrbit=pointers.size?1.75:Math.max(0,pauseOrbit-dt);
      applyPinch();
      if (flick) {
        flick.time += dt;
        const progress = clamp(flick.time / .3, 0, 1);
        aim.copy(flick.from).lerp(flick.to, 1 - (1 - progress) ** 3);
        if (progress === 1) flick = undefined;
      }
      if (reduced.matches) {
        angle.copy(aim);
        glance.set(0, 0);
        applyZoom(targetAhead,dt);
        return;
      }
      const response = drag?.anchor || flick ? 20.4 : 12;
      angle.set(damp(angle.x, aim.x, response, dt), damp(angle.y, aim.y, response, dt));
      glance.set(damp(glance.x, glanceTarget.x, 2.4, dt), damp(glance.y, glanceTarget.y, 2.4, dt));
      const next=damp(ahead, targetAhead, 7.4, dt);
      applyZoom(Math.abs(next-targetAhead)<.00001?targetAhead:next,dt);
    },
  };
}
