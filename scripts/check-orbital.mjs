// node scripts/check-orbital.mjs [--lite] [--day] [--sweep] [--buttons] [--reduced] [--pyramid|--dairy|--deck|--fit|--gate]
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url);
let chromium;
try{({chromium}=require('playwright'));}catch{({chromium}=require(join(process.execPath,'../../node_modules/playwright')));}
const gate=process.argv.includes('--gate');
const fitting=process.argv.includes('--fit');
const deck=process.argv.includes('--deck'),buttons=process.argv.includes('--buttons'),reduce=process.argv.includes('--reduced');
const suite=buttons?await import('./orbital-buttons.mjs'):null;
const lite=process.argv.includes('--lite'),dir='preview/orbital'+(gate?'-gate':'')+(fitting?'-fit':'')+(deck?'-deck':'')+(buttons?'-buttons':'')+(reduce?'-reduced':'')+(lite?'-lite':'')+(process.argv.includes('--day')?'-day':'');
mkdirSync(dir,{recursive:true});
const daytime=process.argv.includes('--day'),sweep=process.argv.includes('--sweep');
const errors=[],browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-webgl','--enable-unsafe-swiftshader']});
try{
const page=await browser.newPage({viewport:lite?{width:390,height:800}:{width:1080,height:742},isMobile:lite,hasTouch:lite});
if(reduce)await page.emulateMedia({reducedMotion:'reduce'});
if(buttons)await suite.probe(page);
if(fitting||deck)await (await import('./orbital-fit.mjs')).probe(page);
page.on('pageerror',e=>{errors.push(e.message);if(errors.length<4)console.error(e.stack);});
page.on('console',e=>{if(e.type()==='error'&&!e.text().includes('404'))console.error(e.text().slice(0,350));});
await page.route('**/src/main.js?*',async route=>{
  const response=await route.fetch();
  let body=await response.text();
  body=body.replace('renderer.setAnimationLoop(render);','window.park={switchView,cat,camera,world,renderer,tick:(ms=50)=>render(previousTime+ms)};renderer.setAnimationLoop(render);')
    .replace(/if \(rendered && !mobile(?: && !compare)?\)/, 'if (!window.manual && rendered && !mobile)')
    .replace('const layers=camera.layers.mask;', 'if(window.skipDraw)return;const layers=camera.layers.mask;');
  await route.fulfill({response,body});
});
await page.goto((process.env.PARK_URL||'http://127.0.0.1:8451/')+'?rehearse=1&hour='+(daytime?13:22)+'&quality='+(lite?'lite':'full')+'&coat=calico&view=cat&stop='+(gate?'dairy':'base'));
await page.waitForFunction(()=>window.park&&!document.getElementById('opening'),null,{timeout:60000});
await page.evaluate(()=>{
  const {renderer,cat,world,camera,tick}=park;
  renderer.setAnimationLoop(null);window.manual=true;
  window.step=(n=1)=>{
    window.skipDraw=true;
    for(let i=0;i<n;i++)tick();
    window.skipDraw=false;
  };
  window.go=(dx,dz,frames=90)=>{
    const {x,z}=cat.position,dist=Math.hypot(dx,dz);
    cat.pad({heading:Math.atan2(dx,-dz),force:.69,touch:true,freeLook:true});
    for(let i=0;i<frames;i++){
      step();
      const left=dist-Math.hypot(cat.position.x-x,cat.position.z-z);
      if(left<.14)break;
    }
    cat.releasePad();
  };
  window.scene=name=>world.scene.getObjectByName(name);
  window.turn=(a,t=0)=>{cat.pan(a-cat.bearing,t);step(12);};
  step(18);
});
const run=fn=>page.evaluate(fn);
const shot=async name=>{
  const {pic,...s}=await run(()=>{
    const {renderer,camera,cat,tick}=park;
    tick();
    const fmt=v=>v.toArray().map(a=>+a.toFixed(2));
    return {pic:renderer.domElement.toDataURL('image/jpeg',.92),p:fmt(cat.position),fov:camera.fov,eye:fmt(camera.position),inside:cat.indoors,
      calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,heap:renderer.info.memory.geometries};
  });
  console.log(name,JSON.stringify(s));
  writeFileSync(dir+'/'+name+'.jpg',Buffer.from(pic.split(',')[1],'base64'));
  if(['whisk','press','night','drink','day','milk','collector','desk','staff'].includes(name))
    await page.screenshot({path:dir+'/'+name+'-play.jpg',type:'jpeg',quality:93});
  return s;
};

// Stop RAF but run the regular game, including camera, animation and physics.
// Each sheet is a sequence of consecutive rendered samples. Between samples
// the same fixed-step update runs without paying for a screenshot.
const sheet=async(name,n,stride,action='none')=>{
  const {jpg,pos}=await page.evaluate(({n,stride,action})=>{
    const {cat,renderer,tick}=park,src=renderer.domElement;
    const dst=document.createElement('canvas'),ctx=dst.getContext('2d');
    const aspect=src.width/src.height,cols=aspect<1?8:5,w=aspect<1?147:282,h=Math.round(w/aspect);
    dst.width=w*cols;dst.height=h*Math.ceil(n/cols);
    const pos=[];
    for(let i=0;i<n;i++){
      const a=(i+.5)/n;
      if(action==='orbit')cat.pan(.138*Math.cos(a*Math.PI*2),.038*Math.sin(a*Math.PI*2));
      if(action==='rock')cat.pan(.043*Math.cos(a*Math.PI*2),-.008*Math.sin(a*Math.PI*2));
      if(action==='tilt')cat.pan(.016*Math.cos(a*Math.PI*2),.113*Math.cos(a*Math.PI*2));
      if(action==='walk'){
        if(i===0||i===n/2)cat.pad({heading:i?Math.PI:0,force:.54,touch:true,freeLook:true});
      }
      if(action==='strafe')cat.pad({heading:i<n/2?Math.PI/2:-Math.PI/2,force:.26,touch:true,freeLook:true});
      if(action==='lift'&&i<9)cat.pad({heading:0,force:.75,touch:true,freeLook:true});
      if(action==='lift'&&i===9)cat.releasePad();
      step(stride-1);tick();
      ctx.drawImage(src,i%cols*w,Math.floor(i/cols)*h,w,h);
      const p=cat.position;
      if(!Number.isFinite(p.x+p.z+p.y))throw Error('Non-finite player position');
      pos.push([+p.x.toFixed(2),+p.y.toFixed(2),+p.z.toFixed(2)]);
    }
    cat.releasePad();
    return {jpg:dst.toDataURL('image/jpeg',.92),pos};
  },{n,stride,action});
  console.log(name,n,pos[0],pos.at(-1));
  writeFileSync(dir+'/'+name+'.jpg',Buffer.from(jpg.split(',')[1],'base64'));
};
const assertNear=(got,expected)=>assert(Math.abs(got-expected)<.39,'Expected '+expected+', got '+got);
if(gate)await (await import('./orbital-gate.mjs')).check({page,run,shot,sheet,dir,lite});
else if(fitting)await (await import('./orbital-fit.mjs')).check({page,run,shot,sheet});
else if(deck)await (await import('./orbital-deck.mjs')).check({page,run,sheet,shot,dir,lite,sweep});
else if(buttons)await suite.exercise(page,dir,lite,reduce);
else if(!process.argv.includes('--dairy')){
  await run(()=>{park.cat.visit('pyramid');step(17);});
  await shot('pyramid');
  if(sweep)await sheet('entry-sweep',16,2,'rock');
  await run(()=>{go(0,-21.9,110);step(16);});
  assertNear((await shot('press')).p[2],-97.9);
  if(sweep)await sheet('press-sweep',20,4,'rock');
  await run(()=>{go(-2.45,-2.6);step(41);});
  await shot('select');
  await run(()=>{go(0,2.2);go(12.3,0);go(0,-9.02);turn(-Math.PI/2);});
  await shot('aisle');
  await run(()=>{go(-9.85,0);turn(0);});
  await shot('approach');
  await run(()=>{go(0,-2,10);step(38);});
  await shot('ascent');
  await run(()=>step(51));
  const landing=await shot('landing');
  assert(landing.inside);assertNear(landing.p[1],6.78);
  await run(()=>{go(0,10.85);step(4);});
  assertNear((await shot('day')).p[2],-99.8);
  await run(()=>step(111));
  await shot('night');
  assert(await run(()=>scene('Midnight milk run')?.visible));
  assert(Math.abs(await run(()=>scene('Eclipse carriage').position.x))<.01);
  await run(()=>turn(Math.PI*.65));
  await shot('side');
  await run(()=>{turn(0);step(184);});
  await shot('exit');
  if(sweep){
    const result=await run(()=>{
      const dialog=document.getElementById('park-map');
      const start=park.cat.position.clone();
      document.getElementById('map-open').click();
      const opened=dialog.open;
      step(3);
      document.getElementById('map-close').click();
      step(3);
      const resumed=!dialog.open&&park.cat.position.distanceTo(start)<.04;
      park.switchView('wheel');step(5);
      const released=!scene('Solar theatre');
      park.switchView('cat');step(8);
      return {opened,resumed,released,restored:!!scene('Solar theatre')&&park.cat.indoors};
    });
    console.log('map and mode return',result);
    assert(result.opened&&result.resumed&&result.released&&result.restored);
    assertNear((await shot('resume')).p[1],6.78);
  }
  await run(()=>{go(0,-9.75);step(105);});
  assertNear((await shot('down')).p[1],-4.45);
  assert(await run(()=>!scene('Solar theatre')));
  if(sweep){
    await run(()=>{park.cat.visit('lift');step(16);});
    await sheet('ride-up',25,4,'lift');
    await run(()=>{go(0,10.86);});
    await sheet('eclipse-cycle',40,8,'rock');
    await sheet('ceiling',20,2,'tilt');
    await run(()=>{go(0,4.92);turn(1.76);});
    await sheet('gallery-sweep',20,3,'orbit');
    await run(()=>{go(0,-4.92);turn(0);go(0,-9.43);});
    await sheet('ride-down',25,4);
    assertNear(await run(()=>park.cat.position.y),-4.45);
    await run(()=>{go(0,3.25);go(9.76,0);turn(0);go(0,7.65);});
    await sheet('works-return',20,3,'walk');
  }
}
if(!gate&&!buttons&&!deck&&!fitting&&!process.argv.includes('--pyramid')){
  await run(()=>{park.cat.visit('ufo');step(23);});
  await shot('ufo');
  if(sweep)await sheet('hull-sweep',20,2,'tilt');
  if(!daytime){
    await run(()=>{go(0,-4.62,19);step(84);});
    await shot('beam');
    await run(()=>step(68));
    const hatchRadius=()=>run(()=>{
      const iris=scene('Receiving iris'),a=iris.geometry.attributes.position;
      return Math.hypot(a.getX(0),a.getZ(0));
    });
    if(sweep){
      await shot('receive');
      assert(await hatchRadius()>2.14);
      await run(()=>step(8));
      await shot('hovering');
      assert(await hatchRadius()<1.88);
      await run(()=>step(56));
      assert(await hatchRadius()===0);
    }else await run(()=>step(66));
  }else await run(()=>{park.cat.visit('dairy');step(22);});
  assertNear((await shot('milk')).p[1],34.56);
  assert(await run(()=>!!scene('Orbital dairy')));
  assertNear(await run(()=>park.cat.position.z),-40);
  await run(()=>{go(0,-5.54);step(19);});
  await shot('hover');
  await run(()=>step(54));
  await shot('whisk');
  assert(await run(()=>scene('Floating stool').position.y>3.5));
  await run(()=>step(62));
  await shot('dose');
  await run(()=>step(35));
  await shot('filled');
  await run(()=>{go(0,-4.55);step(22);});
  const drink=await shot('drink');
  assertNear(drink.p[2],-50.18);
  if(sweep)await sheet("laps-and-reveal",40,2);
  await page.evaluate(n=>step(n),sweep?5:85);
  assert((await shot('portal')).inside);
  await run(()=>{step(46);go(0,17.1,160);step(12);});
  await shot('lab');
  await run(()=>{go(0,8.7,120);step(71);});
  assertNear((await shot('outside')).p[1],-4.54);
  assert(await run(()=>!scene('Orbital dairy')));
  if(sweep){
    if(!daytime){
      await run(()=>{park.cat.visit('ufo');step(10);go(0,-4.56,20);});
      await sheet('beam-entry',25,8);
    }else await run(()=>{park.cat.visit('dairy');step(10);});
    await run(()=>go(0,-5.31));
    await sheet('whisk-cycle',40,6,'rock');
    await run(()=>{go(5.04,-4.38);turn(.31);});
    await sheet('cow-sweep',20,3,'orbit');
    await run(()=>turn(-.63));
    await sheet('glass-sweep',20,3,'tilt');
    await run(()=>{turn(Math.PI);go(0,7.3);});
    await sheet('tank-sweep',20,3,'strafe');
    await run(()=>{turn(0);go(0,-6.33);go(-4.88,0);go(0,-1.47);step(150);go(0,24.71,196);});
    await sheet('beam-return',20,4);
    assertNear(await run(()=>park.cat.position.y),-4.54);
    // Verify common bulkhead, aperture and arrival centre in world space.
    await run(()=>{park.cat.visit('dairy');step(15);});
    const align=await run(()=>{
      const p=park.cat.position;
      return ['Pressure hull','Receiving iris','Beam collector','Intake rotor'].map(name=>{
        const q=scene(name).getWorldPosition(p.clone());
        return Math.hypot(q.x-p.x,q.z-p.z);
      });
    });
    assert(align.every(d=>d<1e-5));
    console.log('axis offsets',align);
    const clay=async (name,subject)=>{
      const data=await page.evaluate(async subject=>{
        const T=await import('/vendor/three.module.min.js');
        const {camera,world,renderer}=park,room=scene('Orbital dairy');
        const mat=new T.MeshLambertMaterial({color:0xc1c1c1,side:T.DoubleSide});
        const layers=camera.layers.mask,stored=new Map();
        const count={positions:0,triangles:0};
        scene(subject).traverse(n=>{
          if(!n.isMesh)return;
          const size=n.geometry.attributes.position.count;
          count.positions+=size;count.triangles+=(n.geometry.index?.count??size)/3;
        });
        try{
          room.traverse(n=>{if(n.isMesh&&!n.material.transparent){stored.set(n,n.material);n.material=mat;}});
          camera.layers.set(3);renderer.render(world.scene,camera);
          return {count,jpg:renderer.domElement.toDataURL('image/jpeg',.93)};
        }finally{
          for(const [n,p] of stored)n.material=p;
          camera.layers.mask=layers;mat.dispose();
        }
      },subject);
      console.log(subject,data.count);
      writeFileSync(dir+'/'+name+'-clay.jpg',Buffer.from(data.jpg.split(',')[1],'base64'));
    };
    await run(()=>turn(0,1.04));
    await shot('collector');await clay('collector','Beam collector');
    await sheet('intake-sweep',22,3,'rock');
    await run(()=>{turn(Math.PI,-1.04);go(0,5.3);turn(Math.PI);});
    await shot('staff');await clay('staff','Sample gallery');
    await sheet('runner-cycle',40,6,'rock');
    await run(()=>{go(0,-10.95);turn(0);step(12);});
    const gauge=()=>run(()=>['Lift instruments','Dosing instruments'].flatMap(k=>{
      const positions=[];
      scene(k).traverse(n=>{if(n.name==='Gauge needle')positions.push(n.rotation.z);});
      return positions;
    }));
    const pressure=await gauge();
    await run(()=>{go(4.68,-1.07);turn(1.13,-.21);step(22);});
    const froth=await gauge();
    await shot('desk');await clay('desk','Dosing instruments');
    await sheet('desk-sweep',20,2,'rock');
    await run(()=>step(22));
    const dose=await gauge();
    console.log('pressures',pressure,froth,dose);
    assert(pressure.length===4&&pressure[0]<0&&froth[2]<0&&dose[3]<0);
    await run(()=>{go(0,-2.6);turn(1.93,.06);});
    await shot('station');
    await run(()=>{go(-9.2,.12);turn(-1.77,.12);});
    await sheet('left-sweep',20,3,'orbit');
    await run(()=>{go(2.58,1.58);turn(-1.33,-.19);});
    await shot('desk-left');
    await run(()=>{park.cat.visit('base');step(5);});
    assert(await run(()=>!scene('Orbital dairy')&&!scene('Solar theatre')));
  }
}
assert.deepEqual(errors,[]);
console.log('PASS',dir);
}finally{await browser.close();}
