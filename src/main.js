import * as T from '../vendor/three.module.min.js';
import { frameAt, jump, pointAt, trackLength } from './track.js?v=13';
import { Ride } from './ride.js?v=24';
import { buildWorld } from './world.js?v=25';
import { createLook, pitchLimit } from './look.js?v=23';
import { createDiorama } from './diorama.js?v=23';

const element = id => document.getElementById(id);
const root = element('ride');
const viewport = element('viewport');
const toyViewport = element('toy-viewport');
const modes = [...document.querySelectorAll('[data-camera]')];
const roam = element('roam');
const touch = matchMedia('(pointer: coarse)');
const station = element('station');
const pause = element('pause');
const fallback = element('fallback');
const preloader = element('preloader');
const opening = element('opening');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const { clamp } = T.MathUtils;

element('reload').addEventListener('click', () => location.reload());

async function run() {
  const params = new URLSearchParams(location.search);
  const entry = params.get('view');
  const section = entry === 'toy' && params.get('stop') === 'water';
  const bubbles = entry === 'toy' && params.get('stop') === 'bubbles';
  const pyramid = entry === 'toy' && params.get('stop') === 'pyramid';
  const leopard = entry === 'toy' && params.get('stop') === 'leopard';
  const rear = entry === 'onboard' && params.get('stop') === 'rear';
  let fontReady=false;
  document.fonts.load('400 80px "Eyescream Display"').catch(()=>{})
    .then(()=>{fontReady=true;});
  // Give the loader a paint before building the scene on the main thread.
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = T.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  viewport.append(renderer.domElement);
  renderer.domElement.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    fallback.firstChild.textContent = 'The 3D connection was interrupted. ';
    cut();
    fallback.hidden = false;
  });
  renderer.domElement.addEventListener('webglcontextrestored', () => { fallback.hidden = true; });

  const world = await buildWorld(boardRide);
  const model = new Ride(reduce.matches);
  const camera = new T.PerspectiveCamera(66, 1, .065, 1040);
  camera.layers.enable(1);
  const view = createLook(viewport, camera, reduce, false, leaveRide);
  const toyLook = createLook(toyViewport, { fov: 75 }, reduce, true);
  const toyBounds = world.overviewBounds ?? getOverviewBounds();
  let toyView;
  let mode = 'toy';
  let lookingAtToy = true;
  const exploring = () => mode==='drive'||mode==='fly'||mode==='cat';
  const focusView = () => (exploring() ? roam : lookingAtToy ? toyViewport : viewport).focus({preventScroll:true});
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
  let elapsed = pyramid ? 10 : 0;
  let hudTime = 0;
  let baseFov = 66;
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

  const views=element('views'),options=element('view-list');
  function menu(open){
    options.inert=!open;
    options.setAttribute('aria-hidden', String(!open));
    views.setAttribute('aria-expanded',String(open));
  }
  views.addEventListener('click',()=>menu(options.inert));
  window.addEventListener('pointerdown',e=>{
    if(!options.inert&&!e.target.closest('.view-controls'))menu(false);
  });
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!options.inert){menu(false);views.focus();}
  });
  function switchView(next) {
    if (mode!==next) view.reset();
    mode=next;
    lookingAtToy=mode==='toy';
    root.dataset.view=mode;
    viewport.inert=lookingAtToy || exploring();
    toyViewport.hidden=!lookingAtToy;
    roam.hidden=!exploring();
    world.explore.setMode(mode);
    for (const button of modes) button.setAttribute('aria-pressed',String(button.dataset.camera===mode));
    menu(false);
    if(mode==='onboard'&&model.phase==='ready'){
      model.depart();
      root.dataset.mode='ride';
    }
    updateHud();
    if(rendered)focusView();
  }

  function resetCamera(){
    if(exploring())world.explore.reset();
    else (lookingAtToy?toyLook:view).reset();
  }

  for(const button of modes)button.addEventListener('click',()=>{
    const next=button.dataset.camera;
    world.explore.cycle(next);
    switchView(next);
  });
  station.addEventListener('click', () => {
    model.stationAction();
    updateHud();
  });
  pause.addEventListener('click', () => {
    model.togglePause();
    updateHud();
  });
  const panKeys = {
    ArrowLeft: [-.14, 0], ArrowRight: [.14, 0], ArrowUp: [0, .12], ArrowDown: [0, -.12],
  };
  window.addEventListener('keydown', event => {
    if (opening.isConnected || event.ctrlKey || event.metaKey || event.altKey) return;
    if(exploring() && world.explore.key(event)){ event.preventDefault();return; }
    const look = lookingAtToy ? toyLook : view;
    if (event.key in panKeys) {
      event.preventDefault();
      look.pan(...panKeys[event.key]);
    } else if ((event.key === '[' || event.key === ']') && model.phase !== 'ready') {
      event.preventDefault();
      model.adjustSpeed(event.key === '[' ? -1 : 1);
    } else if (['+', '=', '-'].includes(event.key)) {
      event.preventDefault();
      look.setAhead(event.key === '-' ? -.18 : .18);
    } else if (event.key.toLowerCase() === 'r') {
      resetCamera();
    } else if (event.key.toLowerCase() === 'v' && !event.repeat && rendered) {
      switchView(lookingAtToy?'onboard':'toy');
    } else if (event.code === 'Space' && !event.repeat && model.phase !== 'ready' && !event.target.closest?.('button')) {
      event.preventDefault();
      model.togglePause();
      updateHud();
    }
  });
  reduce.addEventListener('change', () => { model.reducedMotion = reduce.matches; });

  const door=element('door'),surface=element('surface');
  const cat=world.explore.cat;
  const actions=element('touch-actions'),around=element('around');
  const touchModes={glide:['around'],drive:['around'],sub:['around'],cat:['around','turn-back','leap'],landed:['around','lift-off'],fly:['around','barrel-roll','flap']};
  function touchControls(state){
    const shown=touch.matches&&touchModes[state];
    actions.hidden=!shown;
    if(shown)for(const button of actions.children){
      if(button.id==='summon'){
        button.hidden=!world.explore.skyPrompt;
        if(!button.hidden)label(button,world.explore.skyPrompt);
      }else button.hidden=!shown.includes(button.id);
    }
  }
  actions.addEventListener('click',event=>{
    const id=event.target.id;
    if(id==='summon')world.explore.summon();
    if(id==='leap')cat.jump();
    if(id==='turn-back')cat.reverseView();
    if(id==='barrel-roll')world.explore.roll();
    if(id==='flap'||id==='lift-off')world.explore.flap();
    updateHud();
  });
  let eyeX,eyeY;
  around.addEventListener('pointerdown',event=>{
    around.setPointerCapture(event.pointerId);
    eyeX=event.clientX;eyeY=event.clientY;
  });
  around.addEventListener('pointermove',event=>{
    if(!around.hasPointerCapture(event.pointerId))return;
    world.explore.lookAround((event.clientX-eyeX)*.016,(event.clientY-eyeY)*.006);
    eyeX=event.clientX;eyeY=event.clientY;
  });
  const platform=()=>mode==='cat'&&cat.grounded?cat.ride:null;
  const wheelWait=()=>world.wheelSeat.userData.boardingIn;
  const ready=ride=>ride==='wheel'?wheelWait()===0:ride==='onboard'&&model.atStation;
  let leavingPlatform=false;

  // Recheck the stop on release, even if the button was shown a frame ago.
  // The menu remains a free choice of camera away from the platforms.
  function boardRide(x,y){
    const ride=platform();
    if(!ready(ride))return false;
    if(x!==undefined&&!world.pickRide(ride,camera,x,y))return false;
    if(ride==='onboard'&&model.phase==='held')model.depart();
    leavingPlatform=true;
    switchView(ride);
    return true;
  }
  door.addEventListener('click',()=>{
    if(canLeave()){leaveRide();return;}
    if(mode!=='cat')return;
    if(platform()){
      if(!boardRide()&&platform()==='onboard'&&model.paused)model.togglePause();
    }else cat.cross();
    focusView();
  });
  function canLeave(){
    return ready(mode)&&!leavingPlatform;
  }
  function leaveRide(){
    if(!canLeave())return;
    cat.visit(mode);
    switchView('cat');
  }
  surface.addEventListener('click',()=>{world.explore.visit('surface');focusView();});
  const hints={
    toy:['Drag — Orbit & tilt\nRight drag — Pan\nScroll — Zoom','Drag — Orbit & tilt\nPinch — Zoom'],
    cat:['Drag up - Walk\nRight button drag - Look around\nScroll up - Jump','Drag up - Walk\nDrag sideways - Turn\nTap - Walk there'],
    drive:['Hold left - Drive & steer\nRight button drag - Look around\nScroll down - Reverse','Drag — Drive\nPull down — Reverse'],
    sub:['Hold left - Swim & steer\nRight button drag - Look around\nScroll down - Reverse\nW / S - Rise / dive','Drag — Swim\nUp / down — Rise / dive'],
    fly:['Move - Steer\nRight drag - Look around\nClick - Flap\nRight click - Roll\nFly down - Land','Drag - Steer\nFly down - Land'],
    landed:['Drag up - Hop\nRight button drag - Look around\nRight click - Take off','Drag up - Hop\nDrag sideways - Turn'],
    wheel:['Drag — Look around\nScroll — Zoom','Drag — Look around\nPinch — Zoom'],
    onboard:['Drag — Look around\nScroll — Zoom\nSpace — Pause / resume','Drag — Look around\nPinch — Zoom']
  };
  function label(button,text){
    if(button.title===text)return;
    button.title=text;
    button.setAttribute('aria-label',text);
  }
  function updateHud(){
    const diving=mode==='drive'&&world.explore.diving;
    const state=diving?'sub':mode==='fly'&&world.explore.landed?'landed':mode;
    touchControls(mode==='cat'&&cat.gliding?'glide':state);
    const ride=platform();
    const tap=touch.matches?'Tap':'Click';
    let hint=hints[state][Number(touch.matches)];
    root.classList.toggle('in-observatory',!!world.explore.skyPrompt);
    if(world.explore.skyPrompt){
      const effect=world.explore.skyEvent;
      hint=effect?(effect==='rainbow'?'Rainbow over the park':'Meteor shower')+' · '+world.explore.skyTime+'s':
        (touch.matches?'Tap ☆':'Click the sphere')+' - '+world.explore.skyPrompt;
    }
    let action=mode==='cat'&&cat.door;
    if(mode==='cat'&&cat.gliding)hint=cat.kiteSteering?
      (touch.matches?'Drag sideways - Steer\nDrag the eye - Look around':'Drag sideways - Steer\nRight button drag - Look around'):'';
    if(action==='Launch')hint=tap+' the cannon - Fly';
    if(ready(ride)){
      const target=ride==='wheel'?'empty cabin':'train';
      hint=tap+' the '+target+' to board';
      action=ride==='wheel'?'Board Ferris wheel':'Board coaster';
    }else if(ride==='wheel')hint='Empty cabin in '+Math.ceil(wheelWait())+'s';
    else if(ride==='onboard'){
      hint=model.paused?'Coaster paused':'Waiting for the train';
      if(model.paused)action='Resume coaster';
    }else if(canLeave()){
      hint+='\n'+tap+' — Get off';
      if(touch.matches)action='Get off';
    }
    if(element('hints').textContent!==hint)element('hints').textContent=hint;
    door.hidden=!action;
    if(action&&door.title!==action){
      label(door,action);
      door.querySelector('path').setAttribute('d',
        action==='Launch'?'M12 2l8 6-8 11L4 8ZM4 8h16M12 2v17q1 3 5 3':
        action==='Treetop circus'||action==='Ride up'?'M4 12l8-7 8 7M4 20l8-7 8 7':
        action==='Ride down'?'M4 4l8 7 8-7M4 12l8 7 8-7':
        action==='Resume coaster'?'M7 4v16l12-8Z':action==='Slide'?
        'M3 6h4c5 0 4 12 12 12h2M4 10v10m0-5h5M12 4a2 2 0 1 0 4 0 2 2 0 1 0-4 0m2 4 3 5h4':
        'M10 4h9v16h-9M2 12h12M9 7l5 5-5 5');
    }
    surface.hidden=!diving;
    if(diving)surface.firstElementChild.style.transform='rotate('+world.explore.lakeBearing+'rad)';
    pause.hidden=station.hidden=mode!=='onboard';
    if(mode!=='onboard')return;
    const parked=model.phase==='held';
    label(station,parked?'Depart station':model.stopRequested?'Cancel stop':model.phase==='dwell'?'Stay at station':'Stop at station');
    station.setAttribute('aria-pressed',String(model.stopRequested||parked));
    label(pause,parked||model.paused?'Resume ride':'Pause ride');
    pause.querySelector('path').setAttribute('d',parked||model.paused?'M7 4v16l12-8Z':'M9 5v14m6-14v14');
  }
  const destination=params.get('stop');
  if(entry==='drive'||entry==='fly')world.explore.cycle(entry);
  switchView(rear?'onboard':['cat','drive','fly'].includes(entry)?entry:'toy');
  if(rear){
    view.pan(Math.PI,-.075);
    view.update(2);
  }else if(pyramid||leopard){
    const portrait=innerWidth<innerHeight*.82;
    toyLook.pan((leopard?-1.94:-.5)-(portrait?1.93:3.45),(.26-(portrait?.84:.55))/.51);
    toyLook.setAhead(2);
    toyLook.update(2);
    toyView=createDiorama(renderer,toyBounds);
    toyView.centerOn(toyLook,leopard?new T.Vector3(21,37,8):new T.Vector3(-9,20,-104));
  }else if(bubbles){
    // Frame the southern lawn with room above the mouth for the rising bubbles.
    const aspect=innerWidth/innerHeight,portrait=aspect<.82;
    toyLook.pan(.67-(portrait?1.93:3.45),portrait?-1.42:-.93);
    toyLook.setAhead(1);
    toyLook.update(2);
    toyLook.offset.set(Math.min(.51,.83/aspect),portrait?.01:.11*Math.min(1,aspect/1.68));
  }else if(section){
    const portrait=innerWidth<innerHeight*.82;
    toyLook.pan(portrait?1.75:0,-1.45);
    toyLook.offset.set(portrait?0:-.112,portrait?-.067:-.219);
    toyLook.update(1);
  }

  const duration = 4.2, fadeDuration = .95;
  let introTime = 0;
  function finishOpening() {
    opening.remove();
    preloader.remove();
    for (const button of [views,...modes]) button.disabled = false;
  }
  function present() {
    // Present a full WebGL frame behind the curtain first. A slow shader
    // compile or webfont download must never consume the opening shot.
    if (!rendered) {
      rendered = true;
      return;
    }
    if (root.dataset.loaded || !fontReady) return;
    root.dataset.loaded = 'true';
    opening.hidden = false;
  }
  function openingShot(dt) {
    if (!opening.isConnected) return 0;
    if (!opening.hidden) {
      introTime += dt;
      if (introTime >= duration) {
        finishOpening();
        return 0;
      }
      // The title and vignette dissolve. The two solid bars slide off the frame.
      if (introTime > duration - fadeDuration) {
        opening.firstElementChild.style.opacity = 1 - T.MathUtils.smoothstep(introTime,duration-fadeDuration,duration);
        if(!reduce.matches){
          const travel=T.MathUtils.smoothstep(introTime,duration-.78,duration);
          opening.style.setProperty('--travel',100*travel+'%');
        }
      }
      if (preloader.isConnected) {
        if (reduce.matches || introTime >= 1.1) preloader.remove();
        else {
          preloader.firstElementChild.style.opacity = 1 - T.MathUtils.smoothstep(introTime,0,.19);
          preloader.style.opacity = 1 - T.MathUtils.smoothstep(introTime,.17,1.1);
        }
      }
    }
    return reduce.matches ? 0 : 1 - T.MathUtils.smoothstep(introTime,0,duration);
  }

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
    const intro = openingShot(dt);
    if (!opening.isConnected) (lookingAtToy ? toyLook : view).update(dt);

    frameAt(model.distance, frame);
    world.update(frame, reduce.matches ? 0 : elapsed, reduce.matches ? 0 : dt, model.distance, mode,dt);
    // Ignore the departure stop. Once the ride moves off, the next stop
    // permits a tap to leave. A reduced-motion wheel stays at the landing.
    if(leavingPlatform&&(!ready(mode)||(mode==='wheel'&&reduce.matches)))leavingPlatform=false;
    if (hudTime > .1) {
      updateHud();
      hudTime = 0;
    }
    if(!rendered&&destination){
      if(mode==='drive'&&['giant','parade','manatees','penguins','divers','stone','shops','ruins','king','kelp','whales','wreck'].includes(destination))world.explore.visit(destination);
      if(mode==='fly')world.explore.visit(destination);
      if(mode==='cat'&&['steps','gate','bear','tree','hollow','treetop','slides','pool','shops','sphinx','court','lagoon','pyramid','base','lift','lobby','circus','rabbit','seal','fish','juggler','moon'].includes(destination))cat.visit(destination);
      updateHud();
    }
    if (lookingAtToy) {
      world.setDepth(null);
      toyView ??= createDiorama(renderer, toyBounds);
      toyView.render(world.scene, toyLook, intro);
      present();
      return;
    }
    if (mode==='wheel'||exploring()) {
      world.setDepth(null);
      camera.fov=clamp((camera.aspect<.85?86:mode==='cat'?75:70)-(mode==='wheel'?view.ahead*17:0),48,105);
      camera.updateProjectionMatrix();
      if(mode==='wheel') {
        world.wheelSeat.getWorldPosition(camera.position);
        const bearing=.26+view.yaw;
        const angle=clamp(view.pitch-.12-.00397*camera.position.y,-pitchLimit,pitchLimit);
        direction.set(Math.sin(bearing)*Math.cos(angle),Math.sin(angle),-Math.cos(bearing)*Math.cos(angle));
        camera.up.copy(worldUp);
        camera.lookAt(sight.copy(camera.position).add(direction));
      }else {
        // Hold a deep-linked bird at its starting perch until controls open.
        world.explore.update(opening.isConnected ? 0 : dt,camera);
        world.setDepth(camera.position);
      }
      renderer.render(world.scene,camera);
      present();
      return;
    }
    const lookAhead = Math.max(0, view.ahead);
    const peek = lookAhead * 6.3;
    frameAt(model.distance + peek, seatFrame);
    camera.position.copy(seatFrame.point).addScaledVector(seatFrame.up, 2.14);
    pointAt(model.distance + peek + 5.7 + lookAhead * 3.6 + model.speed * .09, sight);
    forward.subVectors(sight, seatFrame.point).normalize();
    cameraUp.copy(worldUp).lerp(seatFrame.up, seatFrame.inversion).normalize();
    right.crossVectors(forward, cameraUp).normalize();
    up.crossVectors(right, forward).normalize();
    // The track supplies the seat frame. Only the rider controls the view
    // within that frame, including on the spiral and past the animals.
    const rollOut = model.distance - jump.end;
    if (!reduce.matches && rollOut>0 && rollOut<16) {
      camera.position.y -= .2*Math.sin(rollOut*.86)*Math.exp(-rollOut*.26);
    }
    world.setDepth(camera.position);
    const yaw = view.yaw;
    const pitch = clamp(view.pitch - .028, -pitchLimit, pitchLimit);
    direction.copy(forward).multiplyScalar(Math.cos(yaw) * Math.cos(pitch))
      .addScaledVector(right, Math.sin(yaw) * Math.cos(pitch)).addScaledVector(up, Math.sin(pitch));
    camera.up.copy(up).applyAxisAngle(forward, frame.bank * (reduce.matches ? .12 : .48));
    camera.lookAt(sight.copy(camera.position).add(direction));
    const zoom = view.ahead * (view.ahead < 0 ? 17 : 8);
    const fov = baseFov - zoom;
    if (camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    renderer.render(world.scene, camera);
    present();
  }

  renderer.setAnimationLoop(render);
}

function getOverviewBounds() {
  const bounds = new T.Box3();
  const point = new T.Vector3();
  for (let sample = 0; sample < 192; sample++) {
    bounds.expandByPoint(pointAt(trackLength * sample / 192, point));
  }
  bounds.min.sub(new T.Vector3(37, 18, 28));
  bounds.max.add(new T.Vector3(36, 23, 23));
  return bounds;
}

try {
  await run();
} catch (error) {
  console.error('Could not start Assembly Park', error);
  preloader.remove();
  opening.remove();
  fallback.hidden = false;
}
