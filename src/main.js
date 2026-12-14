import * as T from '../vendor/three.module.min.js';
import { mobile } from './mobile.js?v=31';
import { wordmarkContrast } from './wordmark.js?v=27';
import { frameAt, jump, pointAt, trackLength } from './track.js?v=13';
import { Ride } from './ride.js?v=31';
import { stops as deckStops } from './decks.js?v=38';
import { buildWorld } from './world.js?v=38';
import { createLook, createLookStick, pitchLimit } from './look.js?v=31.9';
import { createDiorama } from './diorama.js?v=31.9';
import { hintPanel } from './hints.js?v=38';

document.addEventListener('contextmenu',event=>event.preventDefault());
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
  const rooster = entry === 'toy' && params.get('stop') === 'clock';
  const rear = entry === 'onboard' && params.get('stop') === 'rear';
  let fontReady=false;
  document.fonts.load('400 80px "Eyescream Display"').catch(()=>{})
    .then(()=>{fontReady=true;});
  // Give the loader a paint before building the scene on the main thread.
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const renderer = new T.WebGLRenderer({ antialias: !mobile, powerPreference: mobile ? 'default' : 'high-performance' });
  renderer.toneMapping = T.NoToneMapping;
  renderer.shadowMap.enabled = !mobile;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = !mobile;
  let lost = false;
  viewport.append(renderer.domElement);
  renderer.domElement.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    fallback.firstChild.textContent = 'The 3D connection was interrupted. ';
    lost = true;
    fallback.hidden = false;
  });
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    lost = false;
    renderer.shadowMap.needsUpdate = !mobile;
    fallback.hidden = true;
  });

  const world = await buildWorld(boardRide);
  const lookStick=createLookStick(element('around'),world.explore.lookAround);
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
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden)previousTime=performance.now();
  });
  let elapsed = pyramid ? 10 : 0;
  let hudTime = 0;
  let baseFov = 66;
  let rendered = false;
  let renderScale = 1;
  let measuredTime = 0;
  let measuredFrames = 0;

  let bufferWidth, bufferHeight, pixelRatio;
  function resize() {
    const width = viewport.clientWidth;
    const height = viewport.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    baseFov = camera.aspect < .85 ? 78 : 65;
    const limit = Math.sqrt((mobile ? 500000 : 2450000) / (width * height));
    const ratio = renderScale * Math.min(devicePixelRatio, mobile ? 1.15 : camera.aspect < .85 ? 1.55 : 1.65, limit);
    if (width === bufferWidth && height === bufferHeight && ratio === pixelRatio) return;
    bufferWidth = width;
    bufferHeight = height;
    pixelRatio = ratio;
    // Resize the back buffer once, even when the browser chrome changes height.
    renderer.setDrawingBufferSize(width, height, ratio);
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(viewport);
  resize();

  const views=element('views'),options=element('view-list');
  function menu(open){
    if(open){
      lookStick.stop();
      // Keep the outgoing bar's length fixed until the next opening.
      pause.hidden=station.hidden=mode!=='onboard';
    }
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
    lookStick.stop();
    if (mode!==next||next==='onboard') view.reset();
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
    if(next==='onboard')model.depart();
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

  const door=element('door');
  const cat=world.explore.cat;
  if(entry==='cat')cat.change(params.get('coat'));
  const actions=element('touch-actions');
  const touchModes={
    glide:['around'],drive:['around','dash','back'],sub:['around','dash','back'],
    cat:['around','dash','back','leap'],landed:['around','back','lift-off'],fly:['around','flap','barrel-roll','auto-land']
  };
  function touchControls(state){
    const shown=touch.matches&&touchModes[state];
    actions.hidden=!shown;
    if(!shown)lookStick.stop();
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
    if(id==='leap')world.explore.leap();
    if(id==='dash'||id==='barrel-roll')world.explore.scroll(-100);
    if(id==='back'||id==='auto-land')world.explore.scroll(100);
    if(id==='lift-off'||id==='flap')world.explore.flap();
    updateHud();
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
    if(mode==='drive'){world.explore.driverAction();focusView();updateHud();return;}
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
  const hintBox=element('hints'),showHints=hintPanel(hintBox);
  const meter=element('prism-meter'),dials=meter.querySelectorAll('svg');
  let lastMask=null;
  function showSwitches(mask){
    if(mask===lastMask)return;
    meter.setAttribute('aria-hidden',String(mask===null));
    // Keep the last readout intact while the panel fades away.
    if(mask!==null){
      let count=0;
      dials.forEach((dial,i)=>{
        const on=!!(mask&(1<<i));
        if(on)count++;
        dial.classList.toggle('on',on);
        dial.classList.toggle('strike',on&&lastMask!==null&&!(lastMask&(1<<i)));
      });
      meter.querySelector('.count').textContent=count+' / 4';
    }
    lastMask=mask;
  }
  function label(button,text){
    if(button.title===text)return;
    button.title=text;
    button.setAttribute('aria-label',text);
  }
  function updateHud(){
    const diving=mode==='drive'&&world.explore.diving;
    const state=world.explore.walking?'cat':diving?'sub':mode==='fly'&&world.explore.landed?'landed':mode;
    touchControls(mode==='cat'&&cat.gliding?'glide':state);
    const ride=platform();
    const tap=touch.matches?'Tap':'Click';
    let hint;
    root.classList.toggle('in-finale',mode==='drive'&&world.explore.inFinale);
    root.classList.toggle('in-transit',mode==='drive'&&world.explore.inTransit);
    showSwitches(mode==='drive'?world.explore.prismMeter:null);
    root.classList.toggle('in-observatory',!!world.explore.skyPrompt);
    if(mode==='drive'&&world.explore.inPassage){
      hint=world.explore.diving?'Tidal current':'Hold to drive · Steer along the curve';
    }else if(mode==='drive'&&world.explore.parking){
      hint='Park on the P to step out';
    }else if(mode==='drive'&&world.explore.baseHint){
      hint=world.explore.baseHint;
    }else if(world.explore.skyPrompt){
      const effect=world.explore.skyEvent;
      hint=effect?(effect==='rainbow'?'Rainbow over the park':'Meteor shower')+' · '+world.explore.skyTime+'s':
        (touch.matches?'Tap ☆':'Click the sphere')+' - '+world.explore.skyPrompt;
    }
    let action=mode==='drive'?world.explore.prompt:mode==='cat'&&cat.door;
    root.classList.toggle('has-room-action',mode==='cat'&&(cat.chamber||action==='Ride to the clockwork'));
    if(mode==='cat'&&cat.gliding&&!cat.kiteSteering)hint='';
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
      hint=tap+' — Get off';
      if(touch.matches)action='Get off';
    }
    showHints(mode==='cat'&&cat.gliding?'glide':state,touch.matches,hint);
    const tide=diving?world.explore.tideProgress:null;
    if(tide!=null){
      if(hintBox.dataset.tide!==String(tide))hintBox.dataset.tide=String(tide);
    }else if(hintBox.hasAttribute('data-tide'))hintBox.removeAttribute('data-tide');
    door.hidden=!action;
    if(action&&door.title!==action){
      label(door,action);
      door.querySelector('path').setAttribute('d',
        action==='Dive to the temple'?'M2 7q2-2 5 0t5 0t5 0t5 0M12 11v10m-5-5 5 5 5-5':
        action==='Follow green lights'?'M12 12a2 2 0 0 1-2-2 4 4 0 0 1 8 0 6 6 0 0 1-12 0 8 8 0 0 1 16 0 10 10 0 0 1-20 0':
        action==='Follow gold lights'?'M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5':
        action==='Press button'?'M2 17h20M5 17v-4h14v4M12 2v8m-4-4 4 4 4-4':
        action==='Stop here'?'M7 5h3v14H7z M14 5h3v14h-3z':
        action.startsWith('Up to')?'M4 15l8-8 8 8':action.startsWith('Down to')?'M4 9l8 8 8-8':
        action==='Get out'?'M11 4H4v16h7m-2-8h12m-5-5 5 5-5 5':
        action==='Launch'?'M12 2l8 6-8 11L4 8ZM4 8h16M12 2v17q1 3 5 3':
        ['Treetop circus','Sky deck','Hat works','Disco','Rooftop'].includes(action)?'M4 12l8-7 8 7M4 20l8-7 8 7':
        ['Ride down','Downstairs'].includes(action)?'M4 4l8 7 8-7M4 12l8 7 8-7':
        action==='Resume coaster'?'M7 4v16l12-8Z':action==='Slide'?
        'M3 6h4c5 0 4 12 12 12h2M4 10v10m0-5h5M12 4a2 2 0 1 0 4 0 2 2 0 1 0-4 0m2 4 3 5h4':
        'M10 4h9v16h-9M2 12h12M9 7l5 5-5 5');
    }
    if(mode!=='onboard')return;
    const parked=model.phase==='held';
    label(station,parked?'Depart station':model.stopRequested?'Cancel stop':model.phase==='dwell'?'Stay at station':'Stop at station');
    station.setAttribute('aria-pressed',String(model.stopRequested||parked));
    label(pause,parked||model.paused?'Resume ride':'Pause ride');
    pause.querySelector('path').setAttribute('d',parked||model.paused?'M7 4v16l12-8Z':'M9 5v14m6-14v14');
  }
  const destination=params.get('stop');
  if(entry==='drive'||entry==='fly')world.explore.cycle(entry,params.get('car'));
  switchView(['onboard','cat','drive','fly'].includes(entry)?entry:'toy');
  if(rear){
    view.pan(Math.PI,-.075);
    view.update(2);
  }else if(pyramid||leopard||rooster){
    const portrait=innerWidth<innerHeight*.82;
    const yaw=rooster?.52:leopard?-1.94:-.5;
    toyLook.pan(yaw-(portrait?1.93:3.45),((rooster?.22:.26)-(portrait?.84:.55))/.51);
    toyLook.setAhead(2);
    toyLook.update(2);
    toyView=createDiorama(renderer,toyBounds);
    toyView.centerOn(toyLook,rooster?new T.Vector3(40,39,-103):leopard?new T.Vector3(21,37,8):new T.Vector3(-9,20,-104));
  }else if(bubbles){
    // Frame the southern lawn with room above the mouth for the rising bubbles.
    const aspect=innerWidth/innerHeight,portrait=aspect<.82;
    toyLook.pan(.67-(portrait?1.93:3.45),portrait?-1.42:-.93);
    toyLook.setAhead(1);
    toyLook.update(2);
    toyLook.offset.set(Math.min(.51,.83/aspect),portrait?.01:.11*Math.min(1,aspect/1.68));
  }else if(section){
    // Fit the base of the bedrock as well as the waterfront in the side view.
    const aspect=innerWidth/innerHeight,portrait=aspect<.82;
    toyLook.pan(portrait?1.75:0,-1.45);
    const scale=Math.max(228,185*aspect)/Math.max(227,132.45*aspect);
    toyLook.setAhead(portrait?-.46:(.82-scale)/.58);
    toyLook.update(2);
    toyView=createDiorama(renderer,toyBounds);
    toyView.centerOn(toyLook,new T.Vector3(61,-29,1));
  }else if(lookingAtToy){
    // Settle directly into the interactive view without changing the zoom limits.
    const portrait=innerWidth<innerHeight*.82;
    toyLook.setAhead(portrait ? .14 : .08);
    toyLook.update(2);
    if(!portrait)toyLook.offset.y=.022; // Leave sky above the passing airship.
  }

  // Exercise the normal startup and first render even in local play tests.
  const rehearsal = ['localhost','127.0.0.1','[::1]'].includes(location.hostname)
    && params.get('rehearse') === '1';
  const duration = rehearsal ? 0 : 4.2, fadeDuration = .95;
  let introTime = 0;
  function finishOpening() {
    opening.remove();
    preloader.remove();
    for (const button of [views,...modes]) button.disabled = false;
  }
  // The mobile logo follows the day/night palette without GPU readback.
  const logo=document.querySelector('.park-logo');
  const updateLogo=mobile ? null : wordmarkContrast(renderer,logo);
  function present(darkRoom=false) {
    if(mobile&&darkRoom&&!logo.dataset.ink)logo.dataset.ink='white';
    if(mobile&&!darkRoom&&logo.dataset.ink)delete logo.dataset.ink;
    if(!opening.isConnected)updateLogo?.(elapsed);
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
    if (lost || document.hidden || (mobile && frameTime < .031)) return;
    const dt = Math.min(frameTime, .12);
    previousTime = time;
    if (rendered && !mobile) {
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
      if(mode==='drive'&&(Object.hasOwn(deckStops,destination)||
        ['road','pilot','giant','parade','manatees','penguins','divers','elephant','stone','shops','temple','maze','leftwing','rightwing','ruins','king','kelp','whales','wreck','passage','base','descent','coil','gate'].includes(destination))){
        world.explore.visit(destination);
      }
      if(mode==='fly')world.explore.visit(destination);
      if(mode==='cat'&&['steps','gate','bear','tree','hollow','treetop','slides','pool','shops','bakery','toys','clock','clockstairs','chimes','gearwalk','sphinx','court','lagoon','pyramid','base','lift','lobby','circus','rabbit','seal','fish','juggler','moon','skydeck','panorama','hatworks','hatshop','disco','party','ufo','dairy','orchid','orchidroof'].includes(destination))cat.visit(destination);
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
        lookStick.update(dt);
        // The unmanned camera and the eight-second curtain call run on
        // elapsed time. Keep the smaller physics step for all player input.
        const movie = rendered && mode==='drive' && world.explore.inFinale;
        world.explore.update(opening.isConnected ? 0 : movie ? frameTime : dt,camera);
        if(mode==='cat'&&cat.chamber){
          cat.renderChamber(renderer,camera);present(true);return;
        }
        if(mode==='drive'&&world.explore.renderBelow(renderer,camera,elapsed)){
          present(true);
          return;
        }
        world.setDepth(camera.position);
      }
      const layers=camera.layers.mask;
      const suite=mode==='cat'&&cat.indoors;
      if(suite)camera.layers.set(3);
      renderer.render(world.scene,camera);
      camera.layers.mask=layers;
      present(suite);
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
