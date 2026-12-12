import { MathUtils, Vector2 } from '../vendor/three.module.min.js';

const { clamp, damp, degToRad, lerp } = MathUtils;
export const pitchLimit = Math.PI / 2 - .06;

export function createLook(viewport, camera, reduced) {
  const pointers = new Map();
  const center = new Vector2();
  const cursor = new Vector2();
  const glance = new Vector2();
  const glanceTarget = new Vector2();
  const angle = new Vector2();
  const aim = new Vector2();
  let drag;
  let flick;
  let gap = 0;
  let targetAhead = 0;
  let ahead = 0;

  function readCursor(event) {
    const rect = viewport.getBoundingClientRect();
    cursor.set(clamp((event.clientX - rect.left) / rect.width * 2 - 1, -1, 1),
      clamp(1 - (event.clientY - rect.top) / rect.height * 2, -1, 1));
  }

  const angular = (x, y, gesture) => new Vector2(
    -Math.atan2(x - gesture.x, gesture.focal),
    Math.atan2(y - gesture.y, gesture.focal),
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

  function setAhead(amount) {
    targetAhead = clamp(targetAhead + amount, 0, 1);
  }

  function separation() {
    const [a, b] = pointers.values();
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  viewport.addEventListener('pointerdown', event => {
    if (event.button !== 0 || pointers.size > 1) return;
    viewport.setPointerCapture(event.pointerId);
    const point = { x: event.clientX, y: event.clientY, time: event.timeStamp };
    pointers.set(event.pointerId, point);
    if (pointers.size === 1) beginDrag(point);
    else {
      drag = undefined;
      flick = undefined;
      gap = separation();
    }
  });

  viewport.addEventListener('pointermove', event => {
    const point = pointers.get(event.pointerId);
    if (!point) {
      if (event.pointerType !== 'mouse' || pointers.size || reduced.matches || flick) return;
      readCursor(event);
      glanceTarget.set(clamp(cursor.x - center.x, -1, 1) * .106,
        clamp(cursor.y - center.y, -1, 1) * .074);
      return;
    }
    point.x = event.clientX;
    point.y = event.clientY;
    point.time = event.timeStamp;
    if (pointers.size === 2) {
      const distance = separation();
      if (gap > 1 && distance > 1) setAhead(Math.log(distance / gap) * 1.7);
      gap = distance;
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
    aim.y = clamp(drag.anchor.y + 1.08 * (sample.y - drag.start.y), -pitchLimit, pitchLimit);
  });

  function release(event) {
    if (!pointers.delete(event.pointerId)) return;
    if (drag?.anchor && event.type === 'pointerup' && !reduced.matches) {
      const age = event.timeStamp - drag.time;
      const coast = 108 * (1 - clamp((age - 16) / 92, 0, 1));
      const limitX = Math.min(.102, .30 * Math.abs(aim.x - drag.anchor.x));
      const limitY = Math.min(.076, .30 * Math.abs(aim.y - drag.anchor.y));
      const yaw = clamp(drag.velocity.x * coast, -limitX, limitX);
      const pitch = clamp(drag.velocity.y * coast, -limitY, limitY);
      if (Math.hypot(yaw, pitch) > .004) {
        flick = { from: aim.clone(), to: new Vector2(aim.x + yaw, clamp(aim.y + pitch, -pitchLimit, pitchLimit)), time: 0 };
      }
    }
    if (event.pointerType === 'mouse') {
      readCursor(event);
      center.copy(cursor);
      glanceTarget.set(0, 0);
    }
    gap = 0;
    drag = undefined;
    viewport.classList.remove('is-dragging');
    if (pointers.size === 1) beginDrag(pointers.values().next().value);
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
    setAhead(clamp(-event.deltaY * units / 680, -.42, .42));
  }, { passive: false });

  return {
    get yaw() { return angle.x + glance.x; },
    get pitch() { return angle.y + glance.y; },
    get ahead() { return ahead; },
    get targetAhead() { return targetAhead; },
    setAhead,
    pan(x, y) {
      flick = undefined;
      aim.x += x;
      aim.y = clamp(aim.y + y, -pitchLimit, pitchLimit);
    },
    reset() {
      aim.set(0, 0);
      angle.set(0, 0);
      glance.set(0, 0);
      glanceTarget.set(0, 0);
      center.set(0, 0);
      targetAhead = 0;
      flick = undefined;
    },
    update(dt) {
      if (flick) {
        flick.time += dt;
        const progress = clamp(flick.time / .3, 0, 1);
        aim.copy(flick.from).lerp(flick.to, 1 - (1 - progress) ** 3);
        if (progress === 1) flick = undefined;
      }
      if (reduced.matches) {
        angle.copy(aim);
        glance.set(0, 0);
        ahead = targetAhead;
        return;
      }
      const response = drag?.anchor || flick ? 20.4 : 12;
      angle.set(damp(angle.x, aim.x, response, dt), damp(angle.y, aim.y, response, dt));
      glance.set(damp(glance.x, glanceTarget.x, 2.4, dt), damp(glance.y, glanceTarget.y, 2.4, dt));
      ahead = damp(ahead, targetAhead, 7.4, dt);
    },
  };
}
