import {curtains} from './curtain.js?v=53';
import {traveller,attraction,passageRules} from './handoff.js?v=53';
import { parkMap,findAddress } from './park-map.js?v=54';
import * as T from '../vendor/three.module.min.js';
import { mobile } from './mobile.js?v=43.6';
import { wordmarkContrast } from './wordmark.js?v=27';
import {lawn} from './land.js?v=43.6';
import {hatch} from './passage.js?v=45';
import { frameAt,lake, jump, pointAt, trackLength, tunnels } from './track.js?v=13';
import { Ride } from './ride.js?v=31';
import { stops as deckStops } from './decks.js?v=45';
import { unlock } from './park-sound.js?v=48';
import { buildWorld } from './world.js?v=57';
import { createLook, createLookStick, pitchLimit } from './look.js?v=43.6';
import { createDiorama } from './diorama.js?v=43.6';
import { hintPanel } from './hints.js?v=49';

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

const failure = element('failure');

async function run() {
  const params = new URLSearchParams(location.search);
  const entry = params.get('view');
  const section = entry === 'toy' && params.get('stop') === 'water';
  const bubbles = entry === 'toy' && params.get('stop') === 'bubbles';
  const toyStop = entry === 'toy' && params.get('stop');
  // Azimuth, elevation, zoom and a point on the actual island.
  const framing = new Map([
    ['pyramid',[-.5,.26,2,-9,20,-104]],
    ['clock',[2.68,.35,1.32,38,36,-117,true]],
    ['sphinx',[-.37,.38,2,-47,12,-91,true]],
    ['lantern',[-1.25,.34,1.53,32,36,67,true]],
    ['lottery',[-.82,.34,1.49,130,36,148,true]],
    ['saucer',[-.55,.34,1.84,94,40,-40,true]],
    ['district',[Math.PI/2,.85,innerWidth<innerHeight?-.1:-.24,64,-10,0,true]],
    ['skyline',[2.82,.225,innerWidth<innerHeight?1.15:.56,130,62,-84,true]],
    ['leopard',[-1.94,.26,2,21,37,8]],
    ['hornbill',[1.72,.416,2,141.22,45.12,-24.2,true]],
    ['giant',[.11,.135,innerWidth<innerHeight?1.92:1.405,114,21.8,162,true]],
    ['elephant',[-.043,.50,2,-18.6,24,-34.7,true]],
    ['roofs',[-Math.PI/2,.447,innerWidth<innerHeight?1.72:1.88,-57,12.55,20.5,true]],
    ['giraffe',[1.25,.324,innerWidth<innerHeight?1.93:1.25,176,30,-32,true]],
    ['bear',[-.25,.34,2,124,22,41,true]]
  ]).get(toyStop);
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
    failure.textContent = 'The 3D connection was interrupted.';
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
  let toyView,returnToToy=false;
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
  let elapsed = toyStop==='pyramid' ? 10 : 0;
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

  const transition=curtains(root,reduce),pass=passageRules();
  let lastVisitor=null;
  const inVault=()=>mode==='drive'&&(world.explore.inPassage||world.explore.belowGround);
  function travelMenu(){
    const wet=world.explore.diving;
    if(!wet)pass.surface();
    const hide=pass.locked(wet);
    views.hidden=inVault();
    element('map-open').hidden=views.hidden;
    if(views.hidden&&!options.inert)menu(false);
    for(const button of modes){
      const next=button.dataset.camera;
      button.hidden=hide&&(next==='cat'||next==='fly');
    }
  }
  const views=element('views'),options=element('view-list');
  function menu(open){
    if(open){
      travelMenu();
      lookStick.stop();
      // Keep the outgoing bar's length fixed until the next opening.
      pause.hidden=station.hidden=mode!=='onboard';
    }
    options.inert=!open;
    options.setAttribute('aria-hidden', String(!open));
    views.setAttribute('aria-expanded',String(open));
  }
  function privateAddress(){
    if(mode!=='cat')return;
    const id=world.explore.cat.inBath?55:world.explore.cat.screening?8:world.explore.cat.chamber?36:null;
    if(id)return world.addresses.find(a=>a.id===id);
  }
  function departureRoof(){
    if(mode==='onboard'){
      // The roof of a tunnel and the lawn above the submerged track
      // are solid. Start the exterior move above their footprint.
      if(tunnels.some(bore=>model.distance>=bore.start-4&&model.distance<=bore.end+4)||
          camera.position.y<lake.level){
        const roof=camera.position.clone();
        roof.y=Math.max(2,roof.y+7);
        return roof;
      }
      return;
    }
    if(mode!=='cat')return;
    const {visitor,addresses}=world;
    const room=privateAddress()??addresses.find(a=>{
      const x=visitor.x-a.x,z=visitor.z-a.z,c=Math.cos(a.angle),s=Math.sin(a.angle);
      return Math.abs(x*c-z*s)<a.w/2&&Math.abs(x*s+z*c)<a.d/2;
    });
    if(room||cat.indoors||cat.chamber)
      return new T.Vector3(room?.x??visitor.x,Math.max(8,cat.chamber?35:visitor.y+6),room?.z??visitor.z);
  }
  const guide=parkMap(world.addresses,world.mapTrees,()=>{
    menu(false);
    lookStick.stop();
    if(exploring())world.explore.release();
    if(lookingAtToy||inVault())return null;
    // An interior set can extend outside its public footprint.
    const at=privateAddress()??world.visitor;
    const facing=camera.getWorldDirection(new T.Vector3());
    const n=Math.hypot(facing.x,facing.z);
    return n>.0001?{x:at.x,z:at.z,dx:facing.x/n,dz:facing.z/n}:at;
  },focusView,address=>{
    if(inVault()||transition.busy||returnToToy)return;
    leavingPlatform=false;
    if(address.driveIn&&mode==='drive'){
      world.explore.visit('paintworks');
    }else{
      if(pass.enter('cat',world.explore.diving))world.explore.recallCar();
      switchView('cat');
      cat.visit(address);
    }
    updateHud();
  });
  views.addEventListener('click',()=>menu(options.inert));
  window.addEventListener('pointerdown',e=>{
    if(!options.inert&&!e.target.closest('.view-controls'))menu(false);
  });
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!options.inert){menu(false);views.focus();}
  });
  function switchView(next) {
    lookStick.stop();
    if(mode==='carousel'&&next!==mode){
      cat.visit('carouselExit');
      cat.root.visible=false;
    }
    if (mode!==next||next==='onboard') view.reset();
    mode=next;
    lookingAtToy=mode==='toy';
    if(!lookingAtToy)toyView?.cancel();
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

  function chooseView(next,platformTrip=false){
    if(transition.busy||returnToToy||inVault()||toyView?.approaching)return;
    const old=mode,explore=world.explore;
    if(old==='toy'&&next!=='toy'){
      if(!explore.fromToy(next))return;
      if(pass.enter(next,explore.diving))explore.recallCar();
      if(next==='onboard')model.depart();
      switchView(next);
      if(toyView&&!reduce.matches){
        toyView.approach();
        root.classList.add('cutting');
      }
      updateHud();
      return;
    }
    if(traveller(old))lastVisitor=old;
    const source=lastVisitor;
    if(next==='toy'&&old!=='toy'&&!reduce.matches){
      menu(false);
      lookStick.stop();
      if(traveller(old))explore.release();
      returnToToy=true;
      return;
    }
    const wet=explore.diving;
    const random=pass.enter(next,wet);
    const repeat=traveller(old)&&old===next;
    const newActor=traveller(next)&&source&&(source!==next||repeat);
    const samePlace=traveller(old)&&newActor&&!random&&!explore.belowGround&&!explore.inPassage&&!explore.inRoadTunnel&&
      !(old==='cat'&&(cat.chamber||cat.indoors));
    const rideChange=attraction(next)&&(traveller(old)||attraction(old))||
      attraction(old)&&traveller(next);
    menu(false);
    function cut(film){
      const relocate=!platformTrip&&(newActor||random);
      const route=relocate&&explore.planArrival(source,next,camera,random||explore.belowGround||explore.inPassage||explore.inRoadTunnel);
      if(relocate&&!route)return;
      if(next==='onboard')model.depart();
      if(film&&repeat&&route)explore.leaveCopy(route,camera);
      if(!platformTrip)explore.cycle(next);
      switchView(next);
      if(platformTrip&&attraction(next))leavingPlatform=true;
      if(platformTrip&&next==='cat'){
        if(random)explore.recallCar();
        cat.visit(old);
      }else if(relocate){
        explore.arrive(source,camera,film,route,random);
      }
      updateHud();
    }
    if(repeat||old!==next&&(rideChange||traveller(old)&&traveller(next))) {
      lookStick.stop();
      if(traveller(old))explore.release();
      transition.start(samePlace,cut,{from:old,to:next,nearby:platformTrip,roof:!samePlace&&departureRoof()});
    }else cut(false);
  }
  for(const button of modes)button.addEventListener('click',()=>chooseView(button.dataset.camera));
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
    if(mode==='carousel'&&event.code==='KeyE'){event.preventDefault();leaveRide();return;}
    if(toyView?.approaching)return;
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
      chooseView(lookingAtToy?'onboard':'toy');
    } else if (event.code === 'Space' && !event.repeat && model.phase !== 'ready' && !event.target.closest?.('button')) {
      event.preventDefault();
      model.togglePause();
      updateHud();
    }
  });
  reduce.addEventListener('change', () => { model.reducedMotion = reduce.matches; });

  const door=element('door'),clockExit=element('clock-exit');
  clockExit.addEventListener('click',()=>{
    if(mode!=='cat'||cat.door!=='Ride again')return;
    unlock();cat.reverseView();focusView();updateHud();
  });
  const cat=world.explore.cat,notice=element('cat-notice');
  if(entry==='cat')cat.change(params.get('coat'));
  const actions=element('touch-actions');
  const touchModes={
    indoors:['around','back'],glide:['around'],drive:['around','dash','back'],sub:['around','dash','back'],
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
    chooseView(ride,true);
    return true;
  }
  door.addEventListener('click',()=>{
    if(canLeave()){leaveRide();return;}
    if(mode==='drive'){world.explore.driverAction();focusView();updateHud();return;}
    if(mode!=='cat')return;
    if(platform()){
      if(!boardRide()&&platform()==='onboard'&&model.paused)model.togglePause();
    }else {unlock();cat.cross();}
    focusView();
  });
  function canLeave(){
    return mode==='carousel'||ready(mode)&&!leavingPlatform;
  }
  function leaveRide(){
    if(!canLeave())return;
    if(mode==='carousel'){
      transition.start(false,()=>switchView('cat'),{fade:true});
    }else chooseView('cat',true);
  }
  const hintBox=element('hints'),showHints=hintPanel(hintBox);
  const meter=element('prism-meter'),dials=meter.querySelectorAll('svg');
  const prismIcons=Array.from(dials,d=>d.innerHTML);
  const seaIcons=[
    'M-6 10V4L-8 1V-8L-5-10H6V-5L5-3L9 2H5V7H2V10ZM-6-4H5M-1 4H4',
    'M-10 4V-3Q-10-8-4-7L2-6Q9-7 9-2V6Q9 10 5 8L4 5M-8 4V9M0 4V9M5-5Q-1-5 1 0Q3 4 5 1',
    'M-6-2Q-4-11 4-7L7-2M-10 0Q0-6 10 0Q0 8-10 0ZM-6 5L-8 8M0 5V9M6 5L8 8',
    'M-3 8L-10-1Q-11-6-7-6Q-6-10-3-8Q0-12 3-8Q6-10 7-6Q11-6 10-1L3 8ZM-6-5L-2 7M6-5L2 7M0-7V7'
  ].map(path=>'<path d="'+path+'"/>');
  let lastMask=null,ocean=false;
  function showSwitches(mask,sea=false){
    if(mask===lastMask&&(mask===null||sea===ocean))return;
    if(mask!==null&&sea!==ocean){
      ocean=sea;lastMask=null;
      dials.forEach((dial,i)=>{dial.innerHTML=(ocean?seaIcons:prismIcons)[i];});
      meter.classList.toggle('sea',ocean);
      meter.querySelector('.visually-hidden').textContent=ocean?'Underwater switches ':'Prism switches ';
    }
    meter.setAttribute('aria-hidden',String(mask===null));
    // Keep the last readout intact while the panel fades away.
    if(mask!==null){
      let count=0;
      dials.forEach((dial,i)=>{
        const on=!!(mask&(1<<i));
        if(on)count++;
        dial.classList.toggle('on',on);
        dial.classList.toggle('strike',on&&(lastMask!==null||ocean)&&!(lastMask&(1<<i)));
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
    travelMenu();
    const diving=mode==='drive'&&world.explore.diving;
    const state=world.explore.walking?'cat':diving?'sub':mode==='fly'&&world.explore.landed?(world.explore.birdIndoors?'indoors':'landed'):mode;
    const screening=mode==='cat'&&cat.screening;
    touchControls(screening?'indoors':mode==='cat'&&cat.gliding?'glide':state);
    const ride=platform();
    const tap=touch.matches?'Tap':'Click';
    let hint;
    root.classList.toggle('at-base-gate',mode==='drive'&&world.explore.atBaseGate);
    root.classList.toggle('in-finale',(mode==='drive'&&world.explore.inFinale)||(mode==='cat'&&cat.inConcert));
    root.classList.toggle('in-disco-show',mode==='cat'&&!!cat.ballroom?.performing);
    root.classList.toggle('in-transit',mode==='drive'&&world.explore.inTransit);
    showSwitches(diving?world.explore.tideProgress:mode==='drive'?world.explore.prismMeter:null,diving);
    root.classList.toggle('in-observatory',!!world.explore.skyPrompt);
    if(mode==='drive'&&world.explore.inPassage){
      hint=world.explore.diving?'Tidal current':'Hold to drive · Steer along the curve';
    }else if(mode==='drive'&&world.explore.parking){
      hint='';
    }else if(mode==='drive'&&world.explore.baseHint){
      hint=world.explore.baseHint;
    }else if(world.explore.skyPrompt){
      const effect=world.explore.skyEvent;
      hint=effect?(effect==='rainbow'?'Rainbow over the park':'Meteor shower')+' · '+world.explore.skyTime+'s':
        (touch.matches?'Tap the sphere':'Click the sphere')+' - '+world.explore.skyPrompt;
    }
    let action=mode==='drive'?world.explore.prompt:mode==='cat'&&cat.door;
    root.classList.toggle('has-room-action',mode==='cat'&&(cat.chamber||action==='Front row'||action==='Auditorium'||action==='Ride to the clockwork'));
    if(screening||mode==='cat'&&cat.gliding&&!cat.kiteSteering)hint='';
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
      if(touch.matches||mode==='carousel')action='Get off';
    }
    const controls=mode==='cat'&&cat.gliding?'glide':state==='drive'&&world.explore.reversing?'reverse':state;
    showHints(mode==='carousel'?'wheel':controls,touch.matches,hint);
    clockExit.hidden=action!=='Ride again';
    door.hidden=!action;
    if(action&&door.title!==action){
      label(door,action);
      door.querySelector('path').setAttribute('d',
        action==='Ride again'?'M4 11a8 8 0 1 0 2.4-4.9L4 8.5M4 3v5.5h5.5':
        action==='Dive to the ruins'?'M2 7q2-2 5 0t5 0t5 0t5 0M4 19h16M6 16v-5m6 5v-5m6 5v-5':
        action==='Press button'?'M2 17h20M5 17v-4h14v4M7 13V9h10v4':
        action==='Stop here'?'M7 5h3v14H7z M14 5h3v14h-3z':
        action.startsWith('Up to')?'M4 15l8-8 8 8':action.startsWith('Down to')?'M4 9l8 8 8-8':
        action==='Get out'?'M11 4H4v16h7m-2-8h12m-5-5 5 5-5 5':
        action==='Launch'?'M12 2l8 6-8 11L4 8ZM4 8h16M12 2v17q1 3 5 3':
        ['Treetop circus','Sky deck','Hat works','Disco','Pinball','Auditorium','Rooftop'].includes(action)?'M4 12l8-7 8 7M4 20l8-7 8 7':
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
  switchView(['onboard','wheel','cat','drive','fly'].includes(entry)?entry:'toy');
  if(rear){
    view.pan(Math.PI,-.075);
    view.update(2);
  }else if(framing){
    const portrait=innerWidth<innerHeight*.82;
    const [yaw,elevation,zoom,x,y,z]=framing;
    toyLook.pan(yaw-(portrait?1.93:3.45),(elevation-(portrait?.84:.55))/.51);
    toyLook.setAhead(zoom);
    toyLook.update(2);
    toyView=createDiorama(renderer,toyBounds);
    toyView.centerOn(toyLook,new T.Vector3(x,y,z));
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
    const scale=Math.max(250.8,185*aspect)/Math.max(249.7,145.695*aspect);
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
  if(rehearsal&&entry==='onboard'&&destination==='lantern'){
    model.depart();
    model.stationMotion=null;
    model.distance=tunnels[1].start-19;
    model.speed=14;
  }
  const duration = rehearsal ? 0 : 4.2, fadeDuration = .95;
  let introTime = 0;
  function finishOpening() {
    opening.remove();
    preloader.remove();
    for (const button of [views,...modes]) button.disabled = false;
    guide.enable(params.get('map')==='1');
  }
  // The mobile logo follows the day/night palette without GPU readback.
  const logo=document.querySelector('.park-logo');
  const updateLogo=mobile ? null : wordmarkContrast(renderer,logo);
  function drawVisitor(){
    if(transition.draw(renderer,world,camera))return;
    if(toyView?.approaching){
      const target=mode==='fly'?world.explore.birdPosition:
        mode==='cat'?cat.position:mode==='drive'?world.explore.carPosition:null;
      if(toyView.pushIn(world.scene,camera,target,frameStep,world.setDepth))return;
      root.classList.remove('cutting');
    }
    renderer.render(world.scene,camera);
  }
  let frameStep=0;
  function present(darkRoom=false) {
    transition.capture(renderer.domElement);
    const following=mode==='cat'&&!opening.isConnected&&!transition.busy&&!returnToToy&&!toyView?.approaching;
    cat.notice(notice,following?camera:null,reduce.matches);
    if(mobile&&darkRoom&&!logo.dataset.ink)logo.dataset.ink='white';
    if(mobile&&!darkRoom&&logo.dataset.ink)delete logo.dataset.ink;
    if(!opening.isConnected)updateLogo?.(elapsed);
    if(returnToToy){
      returnToToy=false;
      const {explore,visitor}=world;
      const underground=mode==='drive'&&(explore.belowGround||explore.inPassage);
      const inTunnel=explore.inRoadTunnel;
      const submerged=mode==='drive'&&explore.diving;
      const room=departureRoof();
      const anchor=room??visitor.clone();
      if(underground)anchor.set(hatch.x,lake.level,hatch.z);
      else if(inTunnel)anchor.y=lawn;
      else if(submerged)anchor.y=lake.level;
      toyView??=createDiorama(renderer,toyBounds);
      toyView.depart(toyLook,camera,anchor,!!room||submerged||underground||inTunnel);
      switchView('toy');
    }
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
    if(guide.open){if(mode==='cat')world.explore.cat.pauseScreening();previousTime=time;return;}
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
    frameStep=dt;
    elapsed += dt;
    hudTime += dt;
    const steps = Math.max(1, Math.ceil(dt / .024));
    for (let step = 0; step < steps; step++) model.update(dt / steps);
    const intro = openingShot(dt);
    transition.update(dt,world.explore.arriving);
    if (!opening.isConnected) (lookingAtToy ? toyLook : view).update(dt);

    frameAt(model.distance, frame);
    world.update(frame, reduce.matches ? 0 : elapsed, reduce.matches ? 0 : dt, model.distance, mode,dt);
    // Ignore the departure stop. Once the ride moves off, the next stop
    // permits a tap to leave. A reduced-motion wheel stays at the landing.
    if(leavingPlatform&&(!ready(mode)||(mode==='wheel'&&reduce.matches)))leavingPlatform=false;
    // Match the underwater tally to the frame the switch actually bottoms out.
    if (hudTime > .1 || (mode==='drive'&&world.explore.diving&&world.explore.tideProgress!==lastMask)) {
      updateHud();
      hudTime = 0;
    }
    if(!rendered&&destination){
      if(mode==='cat'&&/^\d{1,2}$/.test(destination)){
        const house=findAddress(world.addresses,destination);
        if(rehearsal&&params.get('inside')==='1'&&house?.id>=41&&house.id<=52){
          // Local animal previews start on the open floor, facing the host.
          const {x,z,angle,py,high}=house;
          const start=new T.Vector3(x+.37*Math.sin(angle),py-high+.137,z+.37*Math.cos(angle));
          cat.visit(house,{start,angle:-angle});
        }else if(house)cat.visit(house);
      }
      if(mode==='drive'&&(Object.hasOwn(deckStops,destination)||
        ['orchard','market','socks','glassway','roundabout','inner','flyover','tunnel','aquarium','returntube','road','pilot','paintworks','giant','parade','manatees','penguins','divers','elephant','stone','shops','temple','maze','leftwing','rightwing','ruins','moai','scallop','king','kelp','whales','ship','wreck','passage','base','descent','coil','gate'].includes(destination))){
        world.explore.visit(destination,reduce.matches?0:duration);
      }
      if(mode==='fly'){
        if(rehearsal&&destination==='orchard'&&params.get('study')==='toucan'){
          world.explore.cycle('fly');world.explore.cycle('fly');
          world.explore.visit('lifefruit');
        }else world.explore.visit(destination);
      }
      if(mode==='cat'&&['motorcade','jugglerpass','coach','tunnel','returntube','aquarium','orchard','carousel','horses','zebras','deer','cows','buffalo','pigs','boars','geese','komodo','passage','sheep','roos','camels','dog','crocodile','toycorner','toyglass','flowerside','workshops','shoplane','shopfronts','discoexit','steps','gate','bear','tree','hollow','treetop','slides','pool','shops','toyfront','bakery','toys','post','gelato','books','records','wool','flowers','tea','rain','socks','photo','balloons','optics','keys','eggs','music','pillows','clock','clockstairs','chimes','gearwalk','rooster','sphinx','court','ballworks','lagoon','pyramid','base','lift','lobby','circus','rabbit','seal','fish','juggler','moon','brass','hat','shoal','stars','blue','gold','skydeck','panorama','hatworks','hatshop','hatdisplay','cinema','foyer','screening','pinball','arcade','disco','party','ballroom','balcony','ufo','dairy','orchid','orchidroof'].includes(destination))cat.visit(destination);
      if(mode==='cat'){
        // Local rehearsal stops use ordinary terrain and movement after arrival.
        if(rehearsal){
          if(params.get('study')==='scarf')cat.studyFit();
          const viewpoint={
            papyrus:[64.30,-4.54,-38.76,1.94],
            meadowdeer:[-19.46,-4.54,-48.1,1.66],
            meadowwalk:[82.1,-4.54,46.23,0],
            nose:[78.8,-4.54,42.3,1.74],
            bigzebra:[45,-4.54,-50,.18],
            mushroom:[54,-4.54,-34,-.23],
            lifecliff:[284.074025,-4.54,34.089906,1.71806],
            lifetall:[164,-4.54,-13,0],
            liferoof:[101,7.786,-70,0,7.786],
            liferoad:[81,-4.54,-74.3,0]
          }[destination];
          if(Array.isArray(viewpoint)){
            const [x,y,z,angle,ledge]=viewpoint;
            cat.visit('arrival',{start:new T.Vector3(x,y,z),angle,ledge});
          }
        }
        cat.portrait(params.get('portrait'));
        if(rehearsal&&params.get('step')==='1')cat.walkToButton();
      }
      updateHud();
    }
    if (lookingAtToy) {
      world.setDepth(null);
      toyView ??= createDiorama(renderer, toyBounds);
      toyView.render(world.scene,toyLook,intro,dt,!framing?.[6]&&!reduce.matches&&!opening.isConnected);
      present();
      return;
    }
    if (mode==='wheel'||mode==='carousel'||exploring()) {
      world.setDepth(null);
      camera.fov=clamp((camera.aspect<.85?86:mode==='cat'?75:70)-(mode==='wheel'||mode==='carousel'?view.ahead*17:0),48,105);
      camera.updateProjectionMatrix();
      if(mode==='carousel'){
        world.carousel.ride(dt,cat,camera,view);
      }else if(mode==='wheel') {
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
        if(toyView?.approaching&&mode==='fly')world.explore.followOrbit(camera,dt);
        else world.explore.update(opening.isConnected ? 0 : movie ? frameTime : dt,camera);
        if(mode==='cat'&&!opening.isConnected&&!transition.busy&&cat.grounded&&world.carousel.ready(cat.position)){
          lastVisitor='cat';
          switchView('carousel');
          world.carousel.board(cat,camera,reduce.matches);
        }
        if(mode==='cat'&&cat.chamber){
          cat.renderChamber(renderer,camera,frameStep);present(true);return;
        }
        if(mode==='drive'&&world.explore.renderBelow(renderer,camera,elapsed,frameTime)){
          present(true);
          return;
        }
        world.setDepth(camera.position);
      }
      cat.updateShops(dt,camera,mode==='cat',
        mode==='fly'&&world.explore.landed?world.explore.birdPosition:null);
      if(mode==='cat')world.bath?.prepareView(renderer,world.scene,camera,cat.position,!rendered);
      const layers=camera.layers.mask;
      const suite=mode==='cat'&&cat.indoors;
      if(suite)camera.layers.set(3);
      drawVisitor();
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
    drawVisitor();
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
  failure.textContent = /^Error creating WebGL context/.test(error.message)
    ? 'The browser couldn’t start WebGL 2.'
    : 'Assembly Park couldn’t start.';
  fallback.hidden = false;
}
