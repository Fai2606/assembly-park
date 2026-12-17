// node scripts/check-assembly-gate.mjs [--before|--lite] [--night] [--quick] [--angles] [--sweep] [--cold]
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url);
let chromium;
try{({chromium}=require('playwright'));}catch{
  ({chromium}=require(join(process.execPath,'../../node_modules/playwright')));
}
const flag=k=>process.argv.includes('--'+k), lite=flag('lite'), night=flag('night'), before=flag('before');
const dir='preview/'+(before?'before':flag('quick')?'study':'gate')+(lite?'-lite':'-full')+(night?'-night':'-day');
const url=(process.env.PARK_URL||'http://127.0.0.1:'+(before?8490:8483)+'/')+
  '?view=drive&rehearse=1&stop=gate&car=diver&quality='+(lite?'lite':'full')+'&hour='+(night?'21':'14');
mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({channel:'chrome',args:['--enable-webgl','--enable-unsafe-swiftshader']});
try {
  const page=await browser.newPage({isMobile:lite,hasTouch:lite,deviceScaleFactor:lite?2:1,
    viewport:lite?{width:390,height:780}:{width:1380,height:920}});
  const errors=[],http=[],samples=[];
  page.on('pageerror',e=>{console.error(e);errors.push(e.message);});
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url());if(/eyescream|arrivals|assembly-gate|exchange/.test(r.url()))http.push([r.url(),r.status()]);});
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  // Stall the actual WOFF2 until after the door has been constructed.
  let unblock;
  if(flag('cold')){
    const held=new Promise(done=>{unblock=done;});
    await page.route('**/eyescream-display-upright.woff2',async route=>{await held;await route.continue();});
  }
  await page.addInitScript(()=>{
    const orig=CanvasRenderingContext2D.prototype.fillText;
    const fallback=document.createElement('canvas').getContext('2d');
    fallback.font='540 200px serif';
    window.lettering=[];
    CanvasRenderingContext2D.prototype.fillText=function(text,...args){
      if(text==='Assembly Base'||text==='Ascent'){
        const w=this.measureText(text).width,font=this.font;
        const serif=fallback.measureText(text).width;
        window.lettering.push({text,font,w,serif,spacing:this.wordSpacing,kerning:this.fontKerning,
          ready:document.fonts.check(font,text),loaded:[...document.fonts].some(f=>f.family.includes('Eyescream')&&f.status==='loaded')});
      }
      return orig.call(this,text,...args);
    };
  });
  await page.route('**/src/main.js*',async route=>{
    const response=await route.fetch();
    const body=(await response.text()).replace('renderer.setAnimationLoop(render);',
      'window.park={world,camera,renderer,T,mobile,tick:ms=>render(previousTime+ms)}; renderer.setAnimationLoop(render);');
    await route.fulfill({response,body});
  });
  await page.goto(url,{timeout:90000,waitUntil:'domcontentloaded'});
  if(flag('cold')){
    try{
      await page.waitForFunction(()=>window.park?.world.explore.activeActor?.parent?.getObjectByName('Assembly Base')!==undefined,null,{timeout:45000});
      const early=await page.evaluate(()=>({paint:window.lettering,screen:!!document.getElementById('preloader')}));
      assert.deepEqual(early,{paint:[],screen:true});
    }finally{unblock();}
  }
  await page.waitForFunction(()=>window.park&&!document.getElementById('opening'),null,{timeout:90000});
  const boot=await page.evaluate(async()=>{
    const {world,camera,renderer,T,mobile}=park;
    renderer.setAnimationLoop(null);
    const explore=world.explore, scene=explore.activeActor.parent, pool=scene.getObjectByName('Motor pool');
    const {hall,aperture}=await import('/src/passage.js?v=45');
    window.testView=(x,y,d,focus,aimY=5,aimD=0,mode='real')=>{
      const {camera,renderer}=park,vec=(a,b,c)=>new T.Vector3(hall.x+36+c,hall.y+b,hall.z-a);
      camera.position.copy(vec(x,y,d));camera.up.set(0,1,0);camera.lookAt(vec(focus,aimY,aimD));
      scene.overrideMaterial=mode==='clay'?new T.MeshLambertMaterial({color:0xeee8d9,side:T.DoubleSide}):null;
      explore.renderBelow(renderer,camera,performance.now()/1000,.04);
      scene.overrideMaterial?.dispose();scene.overrideMaterial=null;
    };
    window.measure=()=>{
      const p=explore.carPosition,d=p.x-hall.x-36,x=pool.getObjectByName('Receiving lock').children[1].position.x;
      if(Math.abs(x-7.22*aperture(d))>.00001||x!==-pool.getObjectByName('Receiving lock').children[0].position.x)throw Error('gap drift '+[d,x]);
      return {d,opening:x/7.22,walking:explore.walking,parking:explore.parking,prompt:explore.prompt,eye:camera.position.toArray(),yaw:camera.quaternion.toArray(),
        render:[renderer.info.render.calls,renderer.info.render.triangles,renderer.domElement.width,renderer.domElement.height]};
    };
    window.clay=enable=>{
      scene.overrideMaterial?.dispose();scene.overrideMaterial=enable?new T.MeshLambertMaterial({color:0xeee8d9,side:T.DoubleSide}):null;
    };
    const counts=g=>{
      let meshes=0,vertices=0,faces=0;
      g.traverse(o=>{if(o.isMesh){const n=o.geometry.attributes.position.count;meshes++;vertices+=n;faces+=(o.geometry.index?.count??n)/3;}});
      return {name:g.name,meshes,vertices,faces};
    };
    return {start:measure(),mobile,lettering:window.lettering,font:[...document.fonts].map(f=>[f.family,f.status,f.weight]),
      counts:pool.children.map(counts)};
  });
  console.log(dir,boot.start,boot.counts.slice(0,3),http);
  if(!before)for(const text of ['Assembly Base','Ascent']){
    const draws=boot.lettering.filter(item=>item.text===text);
    assert.equal(draws.length,3);
    assert(draws.every(({loaded,font,ready,w,serif,kerning})=>loaded&&ready&&font.includes('Eyescream Display')&&Math.abs(w-serif)>10&&kerning==='normal'));
  }
  const shot=async name=>{
    const info=await page.evaluate(()=>measure());
    samples.push({name,...info});
    await page.screenshot({path:dir+'/'+name+'.png',scale:'css',timeout:45000});
  };
  await page.evaluate(()=>{park.tick(34);park.tick(34);});
  await page.waitForTimeout(400);
  await shot('arrival');
  await page.evaluate(()=>{clay(true);park.tick(34);});
  await shot('clay');
  await page.evaluate(()=>{clay(false);park.tick(34);});
  if(flag('angles')){
    for(const [name,...args] of [
      ['pipes',2,19,16,-9,18,2],['elevated',2,19,19,0,5,3],['side',6.2,4,8,2,5.2,0],['near',-4,3.2,18,-1.4,6.3,0],
      ['sidetower',3,6,8,8,5,2],['west',-3,6,8,-8,5,2],['model',0,6,17,0,6.63,0],
      ['form',0,6,17,0,6.63,0,'clay']]){
      await page.evaluate(a=>testView(...a),args);
      await shot(name);
    }
    await page.evaluate(()=>park.tick(34));
  }
  if(flag('sweep')){
    // Revisit each exact camera position. The lit lettering should have the
    // same visible pixel count and checksum after a slow reverse sweep.
    const stat=await page.evaluate(()=>{
      const {renderer}=park,gl=renderer.getContext();
      const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
      const dx=Math.floor(w*.32),dy=Math.floor(h*.05);
      const data=new Uint8Array(dx*dy*16);
      const frame=i=>{
        testView(i*.053,8.968,17,0,8.968,0);
        gl.readPixels(Math.floor(w*.5)-dx,Math.floor(h*.5)-dy,2*dx,2*dy,gl.RGBA,gl.UNSIGNED_BYTE,data);
        let hash=17,lit=0;
        for(let k=0;k<data.length;k+=4){
          const b=data[k]>185&&data[k+1]>162&&data[k+2]>123;
          if(b)lit++;
          hash=(Math.imul(hash,31)+Number(b))>>>0;
        }
        return {i,hash,lit};
      };
      const offsets=Array.from({length:21},(_,i)=>i-10);
      return {w,h,forward:offsets.map(frame),reverse:offsets.reverse().map(frame).reverse(),lost:gl.isContextLost()};
    });
    writeFileSync(dir+'/sweep.json',JSON.stringify(stat,null,2));
    const ink=stat.forward.map(x=>x.lit);
    console.log('Sweep',Math.min(...ink),Math.max(...ink),stat.lost);
    assert(!stat.lost);
    assert(Math.min(...ink)>100);
    assert.deepEqual(stat.forward,stat.reverse);
    await page.evaluate(()=>park.tick(34));
  }
  await page.keyboard.down('ArrowUp');
  const advance=async (target,n=90,ms=35)=>page.evaluate(({target,n,ms})=>{
    const route=[];
    for(let i=0;i<n;i++){
      park.tick(ms);const info=measure();route.push(info);
      if(target==='walking'?info.walking&&!info.parking:target==='out'?info.d>7:target==='back'?info.d>-10:target==='driving'?!info.parking:target==='free'?info.d>20.5:info.d<=target)break;
    }
    return route;
  },{target,n,ms});
  const run=[];
  run.push(...await advance(18.5));
  await shot('approach');
  run.push(...await advance(13.2));
  console.log('Half',run.at(-1),run.length);
  await shot('opening');
  if(!flag('quick')&&!before){
    run.push(...await advance(6));
    await shot('open');
    run.push(...await advance(0));
    await shot('cross');
    run.push(...await advance(-8,30,65));
    await page.keyboard.up('ArrowUp');
    await shot('entry');
    run.push(...await advance('walking',110,95));
    await shot('parked');
    console.log('Park',run.at(-1),run.length);
    assert(run.at(-1).walking);
    await page.keyboard.press('e');
    run.push(...await advance('back',105,95));
    await shot('return');
    console.log('Return',run.at(-1),run.length);
    run.push(...await advance('out',36,60));
    await shot('exit');
    console.log('Out',run.at(-1),run.length);
    run.push(...await advance('driving',8,55));
    await page.keyboard.down('ArrowUp');
    run.push(...await advance('free',60,55));
    await page.keyboard.up('ArrowUp');
    await shot('free');
    writeFileSync(dir+'/drive.json',JSON.stringify(run));
    assert(run.at(-1).d>20&&!run.at(-1).parking);
    assert(!run.at(-1).walking);
  }
  writeFileSync(dir+'/report.json',JSON.stringify({url,boot,http,errors,samples},null,2));
  assert.equal(boot.mobile,lite);
  assert.deepEqual(errors,[]);
}finally{await browser.close();}
