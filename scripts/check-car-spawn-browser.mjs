// Local-only rehearsal. Drive the real menu, keeping the simulation clock
// deterministic. No instrumentation is installed in the shipped application.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {roadSide} from '../src/land.js?v=43.6';

const require=createRequire(import.meta.url);
let chromium;
try{({chromium}=require('playwright'));}catch{
  ({chromium}=require(join(process.execPath,'../../node_modules/playwright')));
}
const base=process.argv.includes('--before'),lite=process.argv.includes('--lite');
const label=base?'before':lite?'lite':'full';
const url=(process.env.PARK_URL||'http://127.0.0.1:8482/')+'?rev=82&rehearse=1&view=drive&stop=road&car=diver'+
  (lite?'&hour=21&quality=lite':'&hour=14&quality=full');
mkdirSync('preview',{recursive:true});
const browser=await chromium.launch({channel:'chrome',args:['--enable-webgl','--enable-unsafe-swiftshader']});
try{
  const page=await browser.newPage({isMobile:lite,hasTouch:lite,deviceScaleFactor:lite?2:1,
    viewport:lite?{width:390,height:760}:{width:1120,height:780}});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
  await page.route('**/src/main.js*',async route=>{
    const response=await route.fetch();
    const body=(await response.text())
      .replace('if(relocate&&!route)return;', 'window.lastArrival=route; if(relocate&&!route)return;')
      .replace('renderer.setAnimationLoop(render);',
        'window.park={world,camera,renderer,transition,T,mobile,get mode(){return mode},tick:ms=>render(previousTime+ms)}; renderer.setAnimationLoop(render);');
    await route.fulfill({response,body});
  });
  await page.route('**/src/explore.js*',async route=>{
    const response=await route.fetch();
    const body=(await response.text()).replace('for(let i=313;i>=300;i--){','for(let i=96;i>=96;i--){')
      .replace('roadPoint(a,2.13);','roadPoint(a,2.18);').replace('roadPoint(a+.002,2.13);','roadPoint(a+.002,2.18);');
    await route.fulfill({response,body});
  });
  await page.route('**/src/handoff.js*',async route=>{
    const original=base?readFileSync('preview/handoff-original.js','utf8'):await (await route.fetch()).text();
    // Draw Diver -> Comet -> Isetta for reproducible A/B views.
    const body=original.replace('const j=Math.floor(Math.random()*(i+1));',
      'const j=count===3?(i===2?1:0):Math.floor(Math.random()*(i+1));');
    await route.fulfill({contentType:'application/javascript',body});
  });
  await page.goto(url,{timeout:90000});
  await page.waitForFunction(()=>window.park&&!document.getElementById('opening'),null,{timeout:90000});
  const boot=await page.evaluate(async()=>{
    const {world,camera,renderer,T,mobile}=park;
    renderer.setAnimationLoop(null);
    const explore=world.explore;
    const {da,roadPoint}=await import('/src/land.js?v=43.6');
    window.carState=()=>({mode:park.mode,skin:explore.activeActor?.children.find(b=>b.visible&&
        ['Diver','Comet','Isetta'].includes(b.name))?.name,
      pos:explore.carPosition.toArray(),angle:-explore.activeActor?.rotation.y});
    // Case on the approach by the giant with the free camera facing inland.
    const p=roadPoint(96*da,2.18,.079),bearing=-.00800094906931803;
    explore.carPosition.fromArray(p);
    camera.position.copy(explore.carPosition).add(new T.Vector3(-5.4*Math.sin(bearing),2.7,5.4*Math.cos(bearing)));
    camera.lookAt(explore.carPosition.clone().add(new T.Vector3(0,1.15,0)));
    window.change=(view)=>{
      const random=Math.random;
      try{
        Math.random=()=>.1;
        window.lastArrival=null;
        document.getElementById('views').click();
        document.querySelector('[data-camera="'+view+'"]').click();
      }finally{Math.random=random;}
    };
    return {mobile,...carState()};
  });
  console.log('start',label,boot);
  assert.equal(boot.mobile,lite);
  assert.equal(boot.skin,'Diver');
  const report=[];
  async function swap(view,id,film,shots=false){
    const result=await page.evaluate(({view,shots})=>{
      const {renderer,transition,tick,world}=park;
      const screen=renderer.domElement;
      const frames=[];
      const strip=document.createElement('canvas'),g=strip.getContext('2d');
      const w=park.mobile?220:340,h=Math.round(w*screen.height/screen.width);
      strip.width=w*4;strip.height=h*2;
      change(view);
      const kind=document.querySelector('.scene-change').dataset.kind;
      let n=0,pictures=0;
      do{
        tick(65);
        if(shots&&[1,6,12,19,26,33,40,47].includes(n)){
          g.drawImage(screen,w*(pictures%4),h*Math.floor(pictures/4),w,h);pictures++;
        }
        frames.push(carState());
        n++;
      }while((transition.busy||world.explore.arriving||shots&&n<49)&&n<135);
      for(let j=0;j<5;j++)tick(50);
      const still=shots&&screen.toDataURL('image/jpeg',.94);
      const last=carState(),p=world.explore.carPosition.clone();
      if(view==='drive'){
        window.dispatchEvent(new KeyboardEvent('keydown',{code:'ArrowUp',key:'ArrowUp'}));
        for(let i=0;i<10;i++)tick(50);
        window.dispatchEvent(new KeyboardEvent('keyup',{code:'ArrowUp',key:'ArrowUp'}));
      }
      const moved=world.explore.carPosition.distanceTo(p);
      return {kind,n,frames,last,still,moved,strip:shots&&strip.toDataURL('image/jpeg',.93),
        busy:transition.busy,route:window.lastArrival&&[lastArrival.start.toArray(),lastArrival.end.toArray()]};
    },{view,shots});
    const {still,strip,frames,...info}=result;
    if(still)for(const [tag,img] of [['stop',still],['film',strip]]){
      writeFileSync('preview/'+label+'-'+id+'-'+tag+'.jpg',Buffer.from(img.split(',')[1],'base64'));
    }
    const side=([x,,z])=>roadSide(x,z);
    info.offset=side(info.last.pos);
    console.log(id,JSON.stringify(info));
    report.push(info);
    assert.equal(info.busy,false);
    assert.equal(info.last.mode,view);
    if(film)assert.equal(info.kind,film);
    if(view==='drive'){
      if(base)assert(info.offset>5,'baseline must show a landing beyond the guard rail');
      else{
        if(id===8)assert(info.offset<5,'map -> car');
        else assert(info.route&&info.route.every(p=>side(p)<5),'unsafe selected path');
        assert(frames.every(f=>f.mode!=='drive'||side(f.pos)<5),'unsafe animation');
        assert(info.moved>.35,'unable to drive away');
      }
    }
    return info.last.skin;
  }
  const first=await swap('drive','comet','film',true);
  assert.equal(first,'Comet');
  if(!base){
    assert.equal(await swap('drive','isetta','film',true),'Isetta');
    await page.emulateMedia({reducedMotion:'reduce'});
    for(const [i,mode] of ['drive','drive','drive','cat','drive','fly','drive','toy','drive'].entries()){
      await swap(mode,i,i>=7?null:'fade');
    }
    assert.equal(new Set(report.slice(2,5).map(v=>v.last.skin)).size,3);
    const retained=await page.evaluate(()=>{
      const {world,tick}=park,explore=world.explore,prior=carState(),plan=explore.planArrival;
      try{
        explore.planArrival=()=>null;
        change('drive');
        for(let i=0;i<10;i++)tick(50);
        return [prior.skin,carState().skin,explore.activeActor.visible,!park.transition.busy];
      }finally{explore.planArrival=plan;}
    });
    assert.deepEqual(retained,[retained[0],retained[0],true,true]);
  }
  writeFileSync('preview/'+label+'-menu.json',JSON.stringify({boot,report,errors},null,2));
  assert.deepEqual(errors,[]);
}finally{await browser.close();}
