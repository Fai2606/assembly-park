import * as T from '../vendor/three.module.min.js';
import { buildMap, frameAt, pointAt, zoneAt } from './track.js';
import { Ride } from './ride.js';
import { buildWorld } from './world.js';

const element = id => document.getElementById(id);
const root = element('ride');
const viewport = element('viewport');
const start = element('start');
const reset = element('reset');
const fullscreen = element('fullscreen');
const station = element('station');
const pause = element('pause');
const welcome = element('welcome');
const rideMessage = element('ride-message');
const fallback = element('fallback');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const { clamp, damp, euclideanModulo } = T.MathUtils;
const tau = Math.PI * 2;
const pitchLimit = Math.PI / 2 - .06;

element('reload').addEventListener('click', () => location.reload());

function run() {
  const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  viewport.append(renderer.domElement);
  renderer.domElement.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    fallback.firstChild.textContent = 'The 3D connection was interrupted. ';
    fallback.hidden = false;
  });
  renderer.domElement.addEventListener('webglcontextrestored', () => { fallback.hidden = true; });

  const world = buildWorld();
  const model = new Ride(reduce.matches);
  const drawMap = buildMap(element('map'));
  const camera = new T.PerspectiveCamera(66, 1, .065, 960);
  const view = { yaw: 0, pitch: 0, yawVelocity: 0, pitchVelocity: 0, ahead: 0, targetAhead: 0 };
  const frame = {};
  const seatFrame = {};
  const forward = new T.Vector3();
  const right = new T.Vector3();
  const up = new T.Vector3();
  const direction = new T.Vector3();
  const sight = new T.Vector3();
  const worldUp = new T.Vector3(0, 1, 0);
  const pointers = new Map();
  let pinchDistance = 0;
  let lastPanTime = 0;
  let hasLooked = false;
  let previousTime = performance.now();
  let elapsed = 0;
  let hudTime = 0;
  let cachedStatus = '';
  let fullscreenNoticeUntil = 0;
  let baseFov = 66;
  let introBlend = 1;
  let rendered = false;

  function resize() {
    const width = viewport.clientWidth;
    const height = viewport.clientHeight;
    camera.aspect = width / Math.max(1, height);
    baseFov = camera.aspect < .85 ? 78 : 65;
    const resolutionLimit = Math.sqrt(2450000 / Math.max(1, width * height));
    renderer.setPixelRatio(Math.min(devicePixelRatio, camera.aspect < .85 ? 1.55 : 1.65, resolutionLimit));
    renderer.setSize(width, height, false);
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(viewport);
  resize();

  function resetView() {
    view.yaw = 0;
    view.pitch = 0;
    view.yawVelocity = 0;
    view.pitchVelocity = 0;
    view.targetAhead = 0;
    hasLooked = false;
  }

  function pan(yaw, pitch) {
    if (!hasLooked) {
      view.yaw = (camera.aspect < .85 ? .34 : .105) * introBlend;
      view.pitch = (camera.aspect < .85 ? -.1 : .044) * introBlend;
    }
    hasLooked = true;
    view.yaw = euclideanModulo(view.yaw + yaw + Math.PI, tau) - Math.PI;
    view.pitch = clamp(view.pitch + pitch, -pitchLimit, pitchLimit);
  }

  function setAhead(amount) {
    view.targetAhead = clamp(view.targetAhead + amount, 0, 1);
  }

  function getPinchDistance() {
    const [first, second] = pointers.values();
    return Math.hypot(first.x - second.x, first.y - second.y);
  }

  viewport.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    if (pointers.size >= 2) return;
    viewport.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY, t: performance.now() });
    viewport.classList.add('is-dragging');
    view.yawVelocity = 0;
    view.pitchVelocity = 0;
    if (pointers.size === 2) pinchDistance = getPinchDistance();
  });
  viewport.addEventListener('pointermove', event => {
    const point = pointers.get(event.pointerId);
    if (!point) return;
    const now = performance.now();
    const dt = clamp((now - point.t) / 1000, 1 / 150, .06);
    const dx = event.clientX - point.x;
    const dy = event.clientY - point.y;
    point.x = event.clientX;
    point.y = event.clientY;
    point.t = now;
    if (pointers.size === 2) {
      const distance = getPinchDistance();
      if (distance > 1 && pinchDistance > 1) setAhead(Math.log(distance / pinchDistance) * 1.7);
      pinchDistance = distance;
      return;
    }
    if (dx === 0 && dy === 0) return;
    const radians = T.MathUtils.degToRad(camera.fov) / Math.max(1, viewport.clientHeight);
    const yaw = -dx * radians * 1.36;
    const pitch = dy * radians * 1.18;
    pan(yaw, pitch);
    view.yawVelocity = T.MathUtils.lerp(view.yawVelocity, clamp(yaw / dt, -4.2, 4.2), .65);
    view.pitchVelocity = T.MathUtils.lerp(view.pitchVelocity, clamp(pitch / dt, -3.2, 3.2), .65);
    lastPanTime = now;
  });

  function releasePointer(event) {
    if (!pointers.delete(event.pointerId)) return;
    if (event.type !== 'pointerup' || performance.now() - lastPanTime > 90) {
      view.yawVelocity = 0;
      view.pitchVelocity = 0;
    }
    if (pointers.size === 0) viewport.classList.remove('is-dragging');
    pinchDistance = 0;
  }

  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) viewport.addEventListener(type, releasePointer);
  viewport.addEventListener('wheel', event => {
    if (event.ctrlKey || event.deltaY === 0) return;
    event.preventDefault();
    const units = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.clientHeight : 1;
    setAhead(clamp(-event.deltaY * units / 680, -.42, .42));
  }, { passive: false });

  reset.addEventListener('click', resetView);
  start.addEventListener('click', () => {
    model.depart();
    root.dataset.mode = 'ride';
    welcome.hidden = true;
    element('ride-controls').hidden = false;
    viewport.focus({ preventScroll: true });
    updateHud();
  });
  station.addEventListener('click', () => {
    model.stationAction();
    updateHud();
  });
  pause.addEventListener('click', () => {
    model.togglePause();
    updateHud();
  });
  fullscreen.hidden = !document.fullscreenEnabled;
  fullscreen.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await root.requestFullscreen();
    } catch {
      fullscreenNoticeUntil = elapsed + 2.5;
      updateHud();
    }
  });
  document.addEventListener('fullscreenchange', () => {
    const full = Boolean(document.fullscreenElement);
    fullscreen.setAttribute('aria-label', full ? 'Exit full screen' : 'Full screen');
    fullscreen.title = full ? 'Exit full screen' : 'Full screen';
  });

  const panKeys = {
    ArrowLeft: [-.14, 0], ArrowRight: [.14, 0], ArrowUp: [0, .12], ArrowDown: [0, -.12],
  };
  window.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key in panKeys) {
      event.preventDefault();
      pan(...panKeys[event.key]);
    } else if (['+', '=', '-'].includes(event.key)) {
      event.preventDefault();
      setAhead(event.key === '-' ? -.18 : .18);
    } else if (event.key.toLowerCase() === 'r') {
      resetView();
    } else if (event.code === 'Space' && !event.repeat && model.phase !== 'ready' && !event.target.closest?.('button')) {
      event.preventDefault();
      model.togglePause();
      updateHud();
    }
  });
  reduce.addEventListener('change', () => { model.reducedMotion = reduce.matches; });

  function updateHud() {
    const atStation = model.phase !== 'running';
    element('location').textContent = zoneAt(model.distance).name;
    element('speed').textContent = atStation ? 'At the platform' : model.paused ? 'Ride paused' : `${Math.round(model.speed * 3.6)} km/h`;
    drawMap(model.distance);
    const parked = model.phase === 'held';
    const label = parked ? 'Depart station' : model.stopRequested ? 'Cancel station stop' : model.phase === 'dwell' ? 'Stay at station' : 'Stop at station';
    element('station-label').textContent = label;
    station.dataset.queued = String(model.stopRequested);
    pause.setAttribute('aria-label', parked || model.paused ? 'Resume ride' : 'Pause ride');
    pause.title = parked || model.paused ? 'Resume ride (Space)' : 'Pause ride (Space)';
    pause.firstElementChild.className = parked || model.paused ? 'icon icon-play' : 'icon icon-pause';
    const status = elapsed < fullscreenNoticeUntil ? 'Full screen is unavailable in this browser.'
      : parked ? 'Stopped at Cloud Nine Station' : model.paused ? 'Ride paused'
      : model.stopRequested ? 'Stopping on arrival at the station' : model.phase === 'dwell' ? 'Station stop · departing shortly' : '';
    if (status !== cachedStatus) {
      rideMessage.textContent = status;
      rideMessage.hidden = !status;
      cachedStatus = status;
    }
  }
  updateHud();

  function render(time) {
    const dt = clamp((time - previousTime) / 1000, 0, .045);
    previousTime = time;
    if (document.hidden) return;
    elapsed += dt;
    hudTime += dt;
    model.update(dt);
    if (hudTime > .1) {
      updateHud();
      hudTime = 0;
    }
    if (!pointers.size && !reduce.matches) {
      if (Math.abs(view.yawVelocity) > .004 || Math.abs(view.pitchVelocity) > .004) {
        pan(view.yawVelocity * dt, view.pitchVelocity * dt);
        view.yawVelocity *= Math.exp(-10 * dt);
        view.pitchVelocity *= Math.exp(-12 * dt);
      }
    }
    view.ahead = reduce.matches ? view.targetAhead : damp(view.ahead, view.targetAhead, 7.4, dt);
    introBlend = reduce.matches ? Number(model.phase === 'ready') : damp(introBlend, Number(model.phase === 'ready'), 4.9, dt);

    frameAt(model.distance, frame);
    world.update(frame, reduce.matches ? 0 : elapsed);
    const peek = view.ahead * 5.1;
    frameAt(model.distance + peek, seatFrame);
    camera.position.copy(seatFrame.point).addScaledVector(seatFrame.up, 2.14);
    pointAt(model.distance + peek + 5.7 + view.ahead * 3.6, sight);
    forward.subVectors(sight, seatFrame.point).normalize();
    right.crossVectors(forward, worldUp).normalize();
    up.crossVectors(right, forward).normalize();
    const introYaw = camera.aspect < .85 ? .34 : .105;
    const introPitch = camera.aspect < .85 ? -.10 : .044;
    const yaw = view.yaw + (hasLooked ? 0 : introYaw * introBlend);
    const pitch = clamp(view.pitch + (hasLooked ? 0 : introPitch * introBlend) - .028, -pitchLimit, pitchLimit);
    direction.copy(forward).multiplyScalar(Math.cos(yaw) * Math.cos(pitch))
      .addScaledVector(right, Math.sin(yaw) * Math.cos(pitch)).addScaledVector(up, Math.sin(pitch));
    camera.up.copy(up).applyAxisAngle(forward, frame.bank * (reduce.matches ? .12 : .66));
    camera.lookAt(sight.copy(camera.position).add(direction));
    const fov = baseFov - view.ahead * 8;
    if (camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    renderer.render(world.scene, camera);
    if (!rendered) {
      rendered = true;
      start.disabled = false;
      reset.disabled = false;
      fullscreen.disabled = false;
      root.dataset.loaded = 'true';
    }
  }

  renderer.setAnimationLoop(render);
}

try {
  await Promise.all([
    document.fonts.load('900 italic 58px Barlow'),
    document.fonts.load('700 24px Outfit'),
  ]).catch(() => {});
  run();
} catch (error) {
  console.error('Could not start Cloud Coaster', error);
  fallback.hidden = false;
}
