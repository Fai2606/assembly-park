import * as T from '../vendor/three.module.min.js';
import { buildMap, frameAt, pointAt, zoneAt } from './track.js?v=3';
import { Ride } from './ride.js?v=3';
import { buildWorld } from './world.js?v=3';
import { createLook, pitchLimit } from './look.js';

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
const { clamp, damp } = T.MathUtils;

element('reload').addEventListener('click', () => location.reload());

async function run() {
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

  const world = await buildWorld();
  const model = new Ride(reduce.matches);
  const drawMap = buildMap(element('map'));
  const camera = new T.PerspectiveCamera(66, 1, .065, 1040);
  const view = createLook(viewport, camera, reduce);
  const frame = {};
  const seatFrame = {};
  const forward = new T.Vector3();
  const right = new T.Vector3();
  const up = new T.Vector3();
  const direction = new T.Vector3();
  const sight = new T.Vector3();
  const worldUp = new T.Vector3(0, 1, 0);
  const cameraUp = new T.Vector3();
  let previousTime = performance.now();
  let elapsed = 0;
  let hudTime = 0;
  let cachedStatus = '';
  let fullscreenNoticeUntil = 0;
  let baseFov = 66;
  let introBlend = 1;
  let rendered = false;
  let renderScale = 1;
  let measuredTime = 0;
  let measuredFrames = 0;

  function resize() {
    const width = viewport.clientWidth;
    const height = viewport.clientHeight;
    camera.aspect = width / Math.max(1, height);
    baseFov = camera.aspect < .85 ? 78 : 65;
    const resolutionLimit = Math.sqrt(2450000 / Math.max(1, width * height));
    renderer.setPixelRatio(renderScale * Math.min(devicePixelRatio, camera.aspect < .85 ? 1.55 : 1.65, resolutionLimit));
    renderer.setSize(width, height, false);
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(viewport);
  resize();

  reset.addEventListener('click', view.reset);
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
      view.pan(...panKeys[event.key]);
    } else if (['+', '=', '-'].includes(event.key)) {
      event.preventDefault();
      view.setAhead(event.key === '-' ? -.18 : .18);
    } else if (event.key.toLowerCase() === 'r') {
      view.reset();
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
    element('speed').textContent = atStation ? 'At the platform' : model.paused ? 'Ride paused' : `${Math.round(model.speed * model.travelRate * 3.6)} km/h`;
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
      : model.stationMotion?.entering ? 'Braking for the station'
      : model.stopRequested ? 'Stopping on arrival at the station' : model.phase === 'dwell' ? 'Station stop · departing shortly' : '';
    if (status !== cachedStatus) {
      rideMessage.textContent = status;
      rideMessage.hidden = !status;
      cachedStatus = status;
    }
  }
  updateHud();

  function render(time) {
    const frameTime = Math.max(0, (time - previousTime) / 1000);
    const dt = Math.min(frameTime, .12);
    previousTime = time;
    if (document.hidden) return;
    if (rendered) {
      measuredTime += Math.min(frameTime, .25);
      measuredFrames++;
      if (measuredTime >= 1.35) {
        const fps = measuredFrames / measuredTime;
        const nextScale = fps < 27 ? Math.max(.65, renderScale - .15)
          : fps > 49 ? Math.min(1, renderScale + .05) : renderScale;
        if (renderScale !== nextScale) {
          renderScale = nextScale;
          resize();
        }
        measuredTime = 0;
        measuredFrames = 0;
      }
    }
    elapsed += dt;
    hudTime += dt;
    const steps = Math.max(1, Math.ceil(dt / .024));
    for (let step = 0; step < steps; step++) model.update(dt / steps);
    if (hudTime > .1) {
      updateHud();
      hudTime = 0;
    }
    view.update(dt);
    introBlend = reduce.matches ? Number(model.phase === 'ready') : damp(introBlend, Number(model.phase === 'ready'), 4.9, dt);

    frameAt(model.distance, frame);
    world.update(frame, reduce.matches ? 0 : elapsed, reduce.matches ? 0 : dt);
    const peek = view.ahead * 6.3;
    frameAt(model.distance + peek, seatFrame);
    camera.position.copy(seatFrame.point).addScaledVector(seatFrame.up, 2.14);
    pointAt(model.distance + peek + 5.7 + view.ahead * 3.6 + model.speed * .09, sight);
    forward.subVectors(sight, seatFrame.point).normalize();
    cameraUp.copy(worldUp).lerp(seatFrame.up, seatFrame.inversion).normalize();
    right.crossVectors(forward, cameraUp).normalize();
    up.crossVectors(right, forward).normalize();
    const introYaw = camera.aspect < .85 ? .35 : .09;
    const introPitch = camera.aspect < .85 ? -.045 : .051;
    const yaw = view.yaw + introYaw * introBlend;
    const pitch = clamp(view.pitch + introPitch * introBlend - .028, -pitchLimit, pitchLimit);
    direction.copy(forward).multiplyScalar(Math.cos(yaw) * Math.cos(pitch))
      .addScaledVector(right, Math.sin(yaw) * Math.cos(pitch)).addScaledVector(up, Math.sin(pitch));
    camera.up.copy(up).applyAxisAngle(forward, frame.bank * (reduce.matches ? .12 : .48));
    camera.lookAt(sight.copy(camera.position).add(direction));
    const fov = baseFov - view.ahead * 8;
    if (camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    renderer.render(world.scene, camera);
    if (!rendered) {
      rendered = true;
      start.firstElementChild.textContent = 'Ride now';
      start.disabled = false;
      reset.disabled = false;
      fullscreen.disabled = false;
      root.dataset.loaded = 'true';
    }
  }

  renderer.setAnimationLoop(render);
}

try {
  await run();
} catch (error) {
  console.error('Could not start Cloud Coaster', error);
  fallback.hidden = false;
}
