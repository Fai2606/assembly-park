// node scripts/audit-visibility.mjs [cat|drive|fly|base|room] [--lite] [--walk|--orbit|--neighbours]
// Run against the local preview. Instrument only this isolated browser page.
import {checkNeighbours} from './disco-neighbours.mjs';
import {orbitBallroom} from './disco-camera.mjs';
import {exerciseBallroom} from './disco-walk.mjs';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {mkdirSync,writeFileSync} from 'node:fs';
const require=createRequire(import.meta.url);
let chromium;
try{({chromium}=require('playwright'));}catch{
  ({chromium}=require(join(process.execPath,'../../node_modules/playwright')));
}
const args=process.argv.slice(2),lite=args.includes('--lite');
const walk=args.includes('--walk'),orbit=args.includes('--orbit'),neighbours=args.includes('--neighbours');
const filter=walk||orbit||neighbours?'cat':args.find(a=>!a.startsWith('-'));
const dir='preview/solid'+(lite?'-lite':'');
mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',args:['--enable-webgl','--enable-unsafe-swiftshader']});
const errors=[];
async function run(mode,entry){
  const page=await browser.newPage({viewport:lite?{width:360,height:740}:{width:720,height:480},isMobile:lite,hasTouch:lite});
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack?.slice(0,600));});
  page.on('console',e=>{if(e.type()==='error'&&!e.text().includes('404'))console.error(e.text().slice(0,200));});
  function hook(file,edits){
    return page.route('**/src/'+file+'.js?*',async route=>{
      const response=await route.fetch();let body=await response.text();
      for(const [a,b] of edits){
        if(!body.includes(a))throw new Error('Out of date hook '+file+' '+a);
        body=body.replace(a,b);
      }
      await route.fulfill({response,body});
    });
  }
  await hook('main',[
    ['if (rendered && !mobile)', 'if (!window.manual && rendered && !mobile)'],
    ['renderer.setAnimationLoop(render);','const submit=renderer.render.bind(renderer);renderer.render=(scene,eye)=>{if(eye===camera){window.shot={actor:world.explore.activeActor,scene,eye:eye.clone()};window.beforeDraw?.(scene,eye)}return submit(scene,eye)};window.park={T,world,camera,renderer,tick:()=>render(previousTime+50)};renderer.setAnimationLoop(render);']
  ]);
  if(neighbours){
    await hook('cat',[
      ['const inClub=',`window.placeCat=(x,z,a,b,t=0)=>{
        const [u,v]=club.point(club.dance+z*club.danceScale,club.danceSide+x*club.danceScale);
        p.set(u,club.floor(u,v,club.upper),v);safe.copy(p);
        yaw=a-club.angle;bearing=b-club.angle;tilt=t;arm=4.2;
        lean=lag=speed=0;looking=true;eyeY=p.y;chase.reset()
      };const inClub=`]
    ]);
  }
  if(walk)await hook('cat',[
    ['const inClub=','window.inSolo=()=>!!riding?.dance;const inClub=']
  ]);
  const start=process.env.PARK_URL||'http://127.0.0.1:8483/';
  await page.goto(start+'?rehearse=1&hour=21&quality='+(lite?'lite':'full')+'&coat=calico&view='+(mode==='base'?'drive':mode==='room'?'cat':mode)+'&stop='+entry+'&sight='+(lite?'c2':'compare'));
  await page.waitForFunction(()=>window.shot?.actor&&!document.getElementById('opening'));
  if(neighbours){
    const {images,...result}=await page.evaluate(checkNeighbours,lite);
    console.log(JSON.stringify(result));
    for(const [id,data] of Object.entries(images))writeFileSync(dir+'/'+id+'.jpg',Buffer.from(data.split(',')[1],'base64'));
    if(result.gl||result.failures.length)process.exitCode=1;
    await page.close();return;
  }
  if(orbit){
    const result=await page.evaluate(orbitBallroom);
    console.log(JSON.stringify(result));
    if(result.failures.length||result.gl)process.exitCode=1;
    await page.close();return;
  }
  if(walk){
    console.log('Ballroom walk and stacked opacity',await page.evaluate(exerciseBallroom));
    await page.close();return;
  }
  const result=await page.evaluate(()=>{
    const {renderer,T,tick}=park;
    renderer.setAnimationLoop(null);window.manual=true;
    renderer.setPixelRatio(1);renderer.setSize(160,160,false);
    for(let i=0;i<12;i++)tick();
    // A solid test panel just beyond the near plane, in the active scene.
    // Read the output of the normal game tick, including any extra passes.
    const gl=renderer.getContext(),sample=new Uint8Array(4);
    const material=new T.MeshBasicMaterial({color:0xffffff,fog:false,toneMapped:false});
    const panel=new T.Mesh(new T.PlaneGeometry(1,1),material);
    panel.layers.enableAll();panel.frustumCulled=false;
    let calls=0;
    window.beforeDraw=(scene,eye)=>{
      calls++;
      if(panel.parent!==scene)scene.add(panel);
      panel.position.set(0,0,-eye.near*1.2).applyQuaternion(eye.quaternion).add(eye.position);
      panel.quaternion.copy(eye.quaternion);panel.scale.setScalar(eye.near*3);
      panel.updateMatrixWorld();
    };
    try{
      for(let i=0;i<15;i++)tick();
      function samplePanel(color){
        calls=0;material.color.setHex(color);tick();
        if(calls!==1)throw Error('Expected one camera pass, got '+calls);
        gl.readPixels(80,80,1,1,gl.RGBA,gl.UNSIGNED_BYTE,sample);
        return sample[1];
      }
      const bright=samplePanel(0xffffff),dark=samplePanel(0);
      return {bright,dark,calls,gl:gl.getError()};
    }finally{
      delete window.beforeDraw;
      panel.removeFromParent();panel.geometry.dispose();material.dispose();
    }
  });
  console.log(mode,entry,result);
  if(result.gl||result.bright-result.dark<250)process.exitCode=1;
  await page.close();
}
try{
  for(const [mode,entry] of Object.entries({cat:'ballroom',base:'brush',drive:'market',fly:'orchard',room:'41'}))
    if(!filter||mode===filter)await run(mode,entry);
  if(errors.length)throw new Error(errors.join('\n'));
}finally{await browser.close();}
