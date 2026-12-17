// node scripts/check-orbital.mjs --gate [--lite] [--day] [--pace|--pixels]
// Move through the real game and compare both sides in a common coordinate
// frame. Check nested renders instead of relying on the last renderer.info.
import assert from 'node:assert/strict';

export async function check({page,run,shot,sheet,dir,lite}){
  await page.waitForFunction(()=>scene('Cabin portholes')?.material.uniforms.ready.value>0||
    !!scene('Cabin portholes')?.material.uniforms.moonlight.value,null,{timeout:20000,polling:100});
  await page.evaluate(pixels=>{
    const {renderer,world}=park;
    window.checks={draws:0,sizes:[],disposed:0,releases:[],frames:[],windows:[]};
    const face=scene('Field aperture'),glass=scene('Cabin portholes');
    if(!face||face.visible)throw Error('Exit should initially be sealed');
    if(!glass)throw Error('No park view');
    for(const m of [glass.material.uniforms.daylight,glass.material.uniforms.moonlight]){
      checks.windows.push(m.value.image.width);
      m.value.addEventListener('dispose',()=>checks.disposed++);
    }
    face.material.addEventListener('dispose',()=>checks.disposed++);
    const draw=renderer.render;
    let comparePark;
    if(pixels)setupComparison();
    function setupComparison(){
      // Compare the actual offscreen RGBA surface, not the number of objects
      // registered. Both draws use the same camera and game time.
      const original=new Map();
      world.scene.traverse(m=>{if(m.isMesh)original.set(m,m.geometry);});
      const seen=new Set();
      checks.compared={samples:0,changed:0,bytes:0,widths:[]};
      comparePark=(scene,camera,target)=>{
        const width=target.width,stats=checks.compared;
        if(seen.has(width)&&checks.draws%7!==1)return draw.call(renderer,scene,camera);
        const pairs=[];
        // The exit shares its source position buffers with the uncut terrain.
        for(const [m,g] of original)if(m.geometry!==g&&m.geometry.attributes.position===g.attributes.position)
          pairs.push([m,m.geometry,g]);
        if(!pairs.length)return draw.call(renderer,scene,camera);
        const before=new Uint8Array(width*width*4),after=new Uint8Array(before.length);
        try{
          for(const [m,,g] of pairs)m.geometry=g;
          draw.call(renderer,scene,camera);
          renderer.readRenderTargetPixels(target,0,0,width,width,before);
        }finally{for(const [m,g] of pairs)m.geometry=g;}
        const result=draw.call(renderer,scene,camera);
        renderer.readRenderTargetPixels(target,0,0,width,width,after);
        for(let i=0;i<before.length;i++)if(before[i]!==after[i])stats.changed++;
        seen.add(width);stats.widths=[...seen];stats.samples++;stats.bytes+=before.length;
        return result;
      };
    }
    renderer.render=function(scene,camera){
      const target=this.getRenderTarget();
      const isGate=scene===world.scene&&target&&target.texture===face.material.uniforms.field.value;
      if(isGate){
        if(!checks.draws)target.addEventListener('dispose',()=>checks.releases.push(checks.draws));
        checks.draws++;checks.sizes.push(target.width);
        if(comparePark)return comparePark(scene,camera,target);
      }
      return draw.apply(this,arguments);
    };
    window.frame=()=>{
      const info=renderer.info,auto=info.autoReset;
      info.autoReset=false;
      try{
        info.reset();
        const n=checks.draws;
        park.tick();
        checks.frames.push([info.render.calls,info.render.triangles,checks.draws-n]);
      }finally{info.autoReset=auto;}
    };
  },process.argv.includes('--pixels'));
  await shot('entry');
  await run(()=>{go(0,-5.54);step(201);go(0,-4.55);step(25);frame();});
  await shot('sip');
  assert.equal(await run(()=>checks.draws),0);
  await run(()=>{step(49);frame();});
  await sheet('open',15,2);
  await shot('open-door');
  assert(await run(()=>checks.draws>0&&scene('Field aperture').visible));
  await run(()=>step(58));
  if(process.argv.includes('--pace')){
    const measurements=await page.evaluate(async lite=>{
      const {renderer,cat,tick}=park,stats=renderer.info;
      const raf=()=>new Promise(resolve=>requestAnimationFrame(resolve));
      function pct(a,p){return +a.slice().sort((x,y)=>x-y)[Math.floor((a.length-1)*p)].toFixed(2);}
      async function sample(action='hold'){
        const ms=[],cpu=[],tris=[],gaps=[],draws=checks.draws;
        const count=lite?30:60;
        let prev=await raf(),last=-1;
        for(let i=0;i<count;i++){
          if(action==='pan')cat.pan(.011*Math.cos((i+.5)*Math.PI*2/count),0);
          if(action==='slide')cat.pad({heading:i<count/2?Math.PI/2:-Math.PI/2,force:.27,touch:true,freeLook:true});
          const start=performance.now(),n=checks.draws;
          stats.reset();tick(1000/count);
          cpu.push(performance.now()-start);tris.push(stats.render.triangles);
          if(n!==checks.draws){gaps.push(i-last);last=i;}
          const now=await raf();ms.push(now-prev);prev=now;
        }
        cat.releasePad();
        return {count,updates:checks.draws-draws,largestGap:Math.max(...gaps,count-1-last),ms50:pct(ms,.5),ms95:pct(ms,.95),cpu50:pct(cpu,.5),triangles:pct(tris,.5)};
      }
      const auto=stats.autoReset;
      try{
        stats.autoReset=false;
        const far=await sample(),pan=await sample('pan');
        go(0,17.1,160);step(14);
        const near=await sample(),slide=await sample('slide');
        go(0,5.76,80);step(12);
        const close=await sample();
        return {far,pan,near,slide,close};
      }finally{stats.autoReset=auto;cat.releasePad();}
    },lite);
    console.log('Portal motion',JSON.stringify(measurements));
    for(const [action,sample] of Object.entries(measurements)){
      assert.equal(sample.updates,sample.count,action+' should redraw once per visible frame');
      assert.equal(sample.largestGap,1,action+' skipped a park frame');
    }
    await shot('pace');
    await run(()=>park.cat.visit('base'));
    return;
  }
  await run(()=>{go(0,17.1,160);step(12);frame();});
  await shot('laboratory');
  await sheet('parallax',20,2,'strafe');
  const hidden=await run(()=>{
    turn(0);step(21);
    const n=checks.draws;
    park.tick();
    turn(Math.PI);step(21);
    return checks.draws===n;
  });
  assert(hidden,'Gate rendered behind the viewer');
  await run(()=>{
    const a=park.cat.position.x-94;
    if(Math.abs(a)>.14)go(-a,0);
    go(0,5.95,80);step(8);frame();
  });
  const edge=await shot('threshold');
  assert(edge.inside);
  // At this distance turning around puts the camera inside the default
  // culling sphere. Facing the cabin must not draw a full-size exit.
  const back=await run(()=>{
    turn(0);step(25);
    const n=checks.draws,face=scene('Field aperture');
    const eye=park.camera.position,centre=face.getWorldPosition(eye.clone());
    for(let i=0;i<5;i++)park.tick();
    const result={draws:checks.draws-n,offset:centre.z-eye.z,insideSphere:eye.distanceTo(centre)<face.geometry.parameters.radius};
    turn(Math.PI);step(24);
    park.tick();
    return {...result,resumed:checks.draws>n+result.draws};
  });
  console.log('Threshold looking into cabin',JSON.stringify(back));
  assert(back.insideSphere&&back.offset>.04,'Expected camera just in front of aperture');
  assert.equal(back.draws,0,'Behind-camera aperture rendered at maximum size');
  assert(back.resumed,'Gate did not resume when the player turned back');
  if(process.argv.includes('--pixels')){
    // Read the undecorated landscape while the cat is still. Counting draws
    // alone would miss a frozen simulation behind an animated rim.
    const changes=await page.evaluate(lite=>{
      const {renderer,tick}=park,draw=renderer.render;
      const field=scene('Field aperture').material.uniforms.field;
      let last;
      const differences=[];
      renderer.render=function(){
        const result=draw.apply(this,arguments),t=this.getRenderTarget();
        if(t?.texture===field.value){
          const side=Math.floor(t.width*.62),inset=Math.floor((t.width-side)*.5);
          const rgba=new Uint8Array(side*side*4);
          this.readRenderTargetPixels(t,inset,inset,side,side,rgba);
          if(last){
            let diff=0;
            for(let i=0;i<rgba.length;i++)if(last[i]!==rgba[i])diff++;
            differences.push(diff);
          }
          last=rgba;
        }
        return result;
      };
      try{for(let i=0;i<25;i++)tick(1000/(lite?30:60));}
      finally{renderer.render=draw;}
      return differences;
    },lite);
    console.log('Still-camera landscape changes',JSON.stringify(changes));
    assert.equal(changes.length,24);
    assert(changes.some(n=>n>0),'No movement in the outdoor scene');
  }
  const report=await page.evaluate(async lite=>{
    const {camera,cat,renderer}=park,src=renderer.domElement;
    const board=document.createElement('canvas'),w=lite?124:243,h=Math.round(w*src.height/src.width);
    const cols=lite?8:5,ctx=board.getContext('2d');
    board.width=w*cols;board.height=h*Math.ceil(30/cols);
    const path=[],images={},dims=cat.root.scale.clone();
    const f=v=>+v.toFixed(4);
    cat.pad({heading:Math.PI,force:.68,touch:true,freeLook:true});
    try{
      for(let i=0;i<60;i++){
        frame();
        const inside=!!cat.indoors;
        const p=cat.position.clone();
        if(!inside){
          p.x-=82;p.z+=50;p.y+=39.1;
          p.applyAxisAngle({x:0,y:1,z:0},-Math.PI-.22);p.x+=94;p.z-=24.44;
        }
        const forward=cat.position.clone().set(0,0,1).applyQuaternion(cat.root.quaternion);
        if(!inside)forward.applyAxisAngle({x:0,y:1,z:0},-Math.PI-.22);
        path.push({facing:f(forward.z),p:p.toArray().map(f),scale:f(dims.distanceTo(cat.root.scale)),fov:f(camera.fov),inside});
        if(i%2===0){
          const j=i/2;
          ctx.drawImage(src,j%cols*w,Math.floor(j/cols)*h,w,h);
        }
        if([12,18,26,33,36,57].includes(i))images['walk-'+i]=src.toDataURL('image/jpeg',.94);
      }
    }finally{cat.releasePad();}
    images['through']=board.toDataURL('image/jpeg',.92);
    return {images,path,...checks};
  },lite);
  const {writeFileSync}=await import('node:fs');
  for(const [name,data] of Object.entries(report.images))
    writeFileSync(dir+'/'+name+'.jpg',Buffer.from(data.split(',')[1],'base64'));
  const {draws,sizes,path,frames,disposed,releases,windows}=report;
  if(report.compared){
    console.log('Portal pixels',JSON.stringify(report.compared));
    assert.equal(report.compared.changed,0);
    assert(report.compared.samples>=6&&report.compared.widths.length>=3);
  }
  const largest=fn=>Math.max(...path.slice(1).map((a,i)=>fn(a,path[i])));
  const jump=largest((a,b)=>Math.hypot(...a.p.map((v,i)=>v-b.p[i])));
  const zoom=largest((a,b)=>Math.abs(a.fov-b.fov));
  const scale=Math.max(...path.map(a=>a.scale));
  const crossings=path.filter((a,i)=>i&&a.inside!==path[i-1].inside).length;
  console.log({draws,resolutions:[...new Set(sizes)],disposed,releases,windows,jump,zoom,scale,crossings,
    sip:frames[0],opening:frames[1],edge:frames[3],through:frames[23],outside:frames.at(-1)});
  assert.deepEqual(windows,[lite?1536:4096,lite?1536:4096]);
  assert.equal(disposed,3);
  // WebGLRenderTarget also disposes its storage before each resize.
  assert.equal(releases.at(-1),draws);
  assert.equal(releases.length,1+sizes.filter((n,i)=>i&&n!==sizes[i-1]).length);
  assert(path.slice(14).every(f=>f.facing>.96),'Cat turned back after passing the plane');
  assert.equal(scale,0);
  assert.equal(crossings,1);
  assert(jump<.48&&zoom<2);
  assert(draws>15&&frames.every(f=>f[2]<=1));
  assert(path.some(a=>a.inside&&a.p[2]>-23)&&!path.at(-1).inside);
  const field=await shot('field');
  assert(Math.hypot(field.p[0]-80.83,field.p[1]+4.54,field.p[2]+55.21)<.32);
  assert(await run(()=>!scene('Orbital dairy')));
  await run(()=>{go(-.3,-2.6);step(10);});
  assert((await shot('walk-away')).p[2]<field.p[2]-1.85);
  await run(()=>{park.cat.visit('dairy');step(14);});
  assert(await run(()=>!scene('Field aperture').visible&&park.cat.indoors));
  await run(()=>park.cat.visit('base'));
}
