// node scripts/slidepark-test.mjs --ride --game --audit --review --gallery --cuts --orbit-fit --stock --bays --mirror --style --fit --boots [--lite] [--wide] [--night]
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {writeFileSync,mkdirSync} from 'node:fs';
const require=createRequire(import.meta.url);
let chromium;
try{({chromium}=require('playwright'));}catch{
  ({chromium}=require(join(process.execPath,'../../node_modules/playwright')));
}
const lite=process.argv.includes('--lite'),night=process.argv.includes('--night');
mkdirSync('preview',{recursive:true});
const prefix='preview/'+(process.env.TAG||'Mode')+(lite?'-lite':'')+(night?'-night':'')+'-';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-webgl','--enable-unsafe-swiftshader']});
try{
  const errors=[];
  const page=await browser.newPage({viewport:lite?{width:390,height:844}:process.argv.includes('--wide')?{width:1480,height:620}:{width:1100,height:720},isMobile:lite,hasTouch:lite});
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack?.slice(0,600));});
  page.on('console',m=>{if(m.type()==='error'||m.text().startsWith('56 '))console.log(m.text().slice(0,400))});
  async function hook(file,edits){
    await page.route('**/src/'+file+'.js?*',async route=>{
      const response=await route.fetch();let body=await response.text();
      for(const [a,b] of edits){
        if(!body.includes(a))throw Error(file+' '+a);
        body=body.replace(a,b);
      }
      await route.fulfill({response,body});
    });
  }
  await hook('salons',[['renderer.render(stage,eye);','renderer.render(stage,eye);window.inGlass56=window.visibleCat56?.(eye);if(window.inGlass56)window.glassX56=-actor.getWorldPosition(new T.Vector3()).project(eye).x;window.probe56?.(stage,eye,rt,actor);']]);
  await hook('main',[
    ['if (rendered && !mobile)', 'if (!window.manual && rendered && !mobile)'],
    ['renderer.setAnimationLoop(render);','window.park={T,world,camera,renderer,tick:()=>render(previousTime+50)};renderer.setAnimationLoop(render);']
  ]);
  await hook('cat',[
    ['const stop={motorcade:', 'const stop={rear56:[258,37,-PI/2],left56:[247,15,PI],right56:[247,59,0],front56:[219,37,PI/2],motorcade:'],
    ['const inClub=', 'window.shop56={clothes,store,get cat(){return cat;},place(x,y,z){p.set(x,y,z);safe.copy(p);eyeY=y;}};window.debug56=()=>({p,yaw,air,sliding:!!sliding,route:route.active,speed,busy:store.busy,worn:clothes.slots.map(a=>a?.id??null)});const inClub=']]);
  await page.goto((process.env.PARK_URL||'http://127.0.0.1:8451/')+'?rehearse=1&hour='+(night?21:12)+'&quality='+(lite?'lite':'full')+'&coat=calico&view=cat&stop='+(process.env.STOP||'slides'));
  await page.waitForFunction(()=>window.park&&!document.getElementById('opening'));
  await page.evaluate(()=>{
    window.manual=true;
    const {renderer,world,camera,tick}=park;
    renderer.setAnimationLoop(null);
    window.cat=world.explore.cat;
    window.walk=(a,n)=>{cat.pad({heading:a,force:1,touch:true,freeLook:true});const state=step56(n);cat.releasePad();return state};
    window.step56=(n=1)=>{for(let i=0;i<n;i++){window.inGlass56=false;tick()}return debug56()};
    window.sheet=()=>{
      const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
      const w=innerWidth>innerHeight?232:132,h=Math.round(w*innerHeight/innerWidth);
      canvas.width=w*5;canvas.height=h*4;
      let i=0;
      return {
        take:()=>{ctx.drawImage(renderer.domElement,(i%5)*w,Math.floor(i/5)*h,w,h);i++},
        save:()=>canvas.toDataURL('image/jpeg',.93)
      };
    };
    window.snap56=(pos,at)=>{
      if(pos){
        camera.position.set(...pos);camera.lookAt(...at);
        renderer.render(world.scene,camera);
      }else tick();
      return renderer.domElement.toDataURL('image/jpeg',.95);
    };
  });
  const snap=async(name,pos,at)=>writeFileSync(prefix+name+'.jpg',Buffer.from((await page.evaluate(([p,a])=>snap56(p,a),[pos,at])).split(',')[1],'base64'));
  const run=f=>page.evaluate(f);
  const audit=process.argv.includes('--audit');
  async function sheet(name,fn,params){
    const image=await page.evaluate(fn,params);
    writeFileSync(prefix+name+'.jpg',Buffer.from(image.split(',')[1],'base64'));
  }
  await run(()=>{cat.visit('slides');step56(6)});
  await snap('approach');
  await snap('back',[284,14,36],[245,5,37]);
  await snap('side',[265,16,76],[240,5,37]);
  await snap('front',[193,18,47],[239,5,37]);
  await snap('other-side',[249,11,-7],[240,4,37]);
  if(audit){
    for(const [name,eye,aim,side] of [
      ['rear',[265,4,37],[252,4,37],2],
      ['front-wall',[213,12,37],[240,10,37],2],
      ['left',[248,4,8],[247,3,21],0],
      ['right',[248,4,64],[247,3,53],0],
      ['marquee',[221,19,39],[242,16,37],2],
      ['threshold',[236,11,37],[242,10,37],2]
    ])await sheet('scan-'+name,([eye,aim,side])=>{
      const {camera,renderer,world}=park,seq=sheet();
      for(let i=0;i<40;i++){
        const f=Math.sin(i*Math.PI/20),v=eye.slice();
        v[side]+=f*3.7;
        camera.position.set(...v);camera.lookAt(...aim);
        renderer.render(world.scene,camera);
        if(!(i%2))seq.take();
      }
      return seq.save();
    },[eye,aim,side]);
  }
  // Supplement fixed viewpoints with the actual cat chase camera. Approach
  // each elevation, look left and right, back away along the same line.
  if(process.argv.includes('--review')){
    for(const face of ['rear56','left56','right56','front56']){
      await sheet('walk-'+face,face=>{
        cat.visit(face);
        const seq=sheet(),a=debug56().yaw;
        step56(5);
        for(let i=0;i<80;i++){
          cat.pan((i<20||i>=60?.023:-.023),i<20?-.012:i>=60?.012:0);
          if(i===0||i===44)cat.pad({heading:i?a+Math.PI:a,force:.56,touch:true,freeLook:true});
          if(i===16||i===60)cat.releasePad();
          step56();if(i%4===0)seq.take();
        }
        return seq.save();
      },face);
    }
    await run(()=>{cat.visit('slides');step56(6)});
  }
  if(process.argv.includes('--ride')){
    await run(()=>walk(Math.PI/2,5));
    for(const down of [false,true]){
      if(down)await run(()=>{walk(Math.PI,8);walk(-Math.PI/2,5)});
      const name=down?'descending':'ascending';
      const state=await page.evaluate(({down,audit})=>{
        const start=debug56().p.x,seq=sheet();
        const fading=new Set(),trace=[];
        let air=0,maxJump=0,drift=0,x=start,y=debug56().p.y,rest;
        for(let i=0;i<140;i++){
          if(audit&&i>12&&i<110)cat.pan(.018*Math.cos((i-13)*Math.PI/48),0);
          const s=step56();
          if(i===62)rest=park.renderer.domElement.toDataURL('image/jpeg',.95);
          if(i%7===0)seq.take();
          for(const u of window.fades??[])fading.add(u.split(':')[0]);
          if(window.fades?.length)trace.push([i,...window.fades]);
          air+=s.air;
          maxJump=Math.max(maxJump,Math.abs(y-s.p.y));
          drift=Math.max(drift,(x-s.p.x)*(down?-1:1));
          x=s.p.x;y=s.p.y;
        }
        return {air,maxJump,drift,x,y,fadeRange:[trace[0],trace.at(-1)],fading:[...fading],seq:seq.save(),rest};
      },{down,audit});
      const {seq,rest,...values}=state;
      console.log(name,values);
      for(const [key,data] of [[name,rest],[name+'-motion',seq]])
        writeFileSync(prefix+key+'.jpg',Buffer.from(data.split(',')[1],'base64'));
      if(!down)assert.ok(!state.fading.includes('Slide Park'),'Facade faded from the approach');
      assert.ok(!state.air&&state.maxJump<.14&&state.drift<.001);
      assert.ok(down?state.x<224.49:state.x>241.48);
      await snap(down?'off':'landing');
    }
    const entered=await run(()=>{cat.visit('slides');cat.cross();return step56(120)});
    assert.ok(entered.p.x>245.8&&entered.p.y>.64&&!entered.route);
    const reversed=await run(()=>{
      cat.visit('slides');walk(Math.PI/2,5);step56(31);
      walk(-Math.PI/2,29);return step56(8);
    });
    console.log('Reverse',reversed.p);
    assert.ok(reversed.p.x<225.05);
    const returned=await run(()=>{
      cat.visit('slides');walk(Math.PI/2,5);step56(135);
      walk(Math.PI,8);walk(-Math.PI/2,5);step56(43);
      walk(Math.PI/2,42);return step56(7);
    });
    console.log('Turn back',returned.p);
    assert.ok(returned.p.x>241.3&&returned.p.y>.64);
    const under=await run(()=>{
      cat.visit('slides');
      debug56().p.set(235.46,-4.54,33.1);step56(3);
      const out=walk(Math.PI,26).p.clone(),back=walk(0,26).p.clone();
      return {out,back};
    });
    console.log('Underpass',under);
    assert.ok(under.out.z>40&&under.back.z<34&&under.out.y< -4&&under.back.y< -4);
    const crossed=await run(()=>{
      cat.visit('slides');walk(Math.PI/2,5);step56(138);
      return walk(Math.PI/2,14);
    });
    console.log('Walk inside',crossed.p);
    assert.ok(crossed.p.x>244&&crossed.p.y>.64);
  }
  console.log(await run(()=>{cat.visit('pool');return step56(9)}));
  await snap('floor');
  await snap('inside',[243.84,2.13,24.7],[248.1,1.86,40]);
  if(audit){
    await sheet('pan-room',()=>{
      const seq=sheet();
      for(let i=0;i<152;i++){
        cat.pan((i<38||i>=114?1:-1)*.062,0);
        step56();if(i%8===0||i===151)seq.take();
      }
      return seq.save();
    });
    const streaming=await run(()=>{
      const scene=park.world.scene;
      cat.visit('lake');step56(6);
      if(scene.getObjectByName('Mode 56 / Scarves'))throw Error('room retained');
      cat.visit('pool');step56(12);
      const room=scene.getObjectByName('Mode 56 / Scarves');
      let draws=0,triangles=0;
      room.traverseVisible(n=>{if(n.isMesh){draws++;triangles+=(n.geometry.index?.count??n.geometry.attributes.position.count)/3}});
      return {draws,triangles,outfit:debug56().worn};
    });
    console.log('Release and reload',streaming);
  }
  await run(async()=>{
    window.plan=await import('/src/maison.js?v=56');
    window.until=(f,n)=>{
      for(let i=0;i<n;i++){if(f())return i;step56();}
      throw Error(JSON.stringify([debug56(),window.fades,cat.door]));
    };
    window.visibleCat56=(camera=park.camera)=>{
      const {T}=park,pt=new T.Vector3();
      const fr=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
      let inside=false;
      shop56.cat.root.traverseVisible(m=>{
        if(!m.isMesh||inside)return;
        const a=m.geometry.attributes.position;
        for(let j=0;j<a.count;j++)if(fr.containsPoint(pt.fromBufferAttribute(a,j).applyMatrix4(m.matrixWorld))){inside=true;break;}
      });
      return inside;
    };
    // Sample the actual rendered controls, cat vertices and reflection.
    // The player is supposed to remain in shot as the camera starts moving.
    window.track56=()=>{
      const {camera}=park,a=camera.position.clone(),b=camera.quaternion.clone();
      let fov=camera.fov;
      return ()=>{
        const d=a.distanceTo(camera.position),angle=b.angleTo(camera.quaternion),df=Math.abs(fov-camera.fov);
        a.copy(camera.position);b.copy(camera.quaternion);fov=camera.fov;
        if(!Number.isFinite(d+angle+df)||d>2.25||angle>.49||df>10)
          throw Error('Camera discontinuity '+JSON.stringify({d,angle,df,p:debug56().p}));
        return {d,df,angle};
      };
    };
    // Check the first visible pose in the main camera and the live mirror.
    // The mirrored render target has a reversed U axis.
    window.walkIn56=(k,i)=>{
      const side=plan.rackX(i,k)<plan.mirrorX?-1:1;
      let direct=false,reflection=false;
      return ()=>{
        if(!reflection&&window.inGlass56){
          if(window.glassX56*side<=0)throw Error('Wrong reflection edge '+k+' '+i);
          reflection=true;
        }
        if(!direct&&visibleCat56()){
          const {p,yaw}=debug56(),x=p.clone().project(park.camera).x;
          if(x*side<=0||Math.cos(yaw)*side<=0)
            throw Error('Wrong entrance '+JSON.stringify({k,i,x,side,yaw}));
          direct=true;
        }
        return direct&&reflection;
      };
    };
    window.choose=(kind,i)=>{
      const {camera,T}=park;
      const k=Math.round((debug56().p.y-.66)/4.4);
      const u=kind==='lift'?9.07+(i-1)*1.17:plan.rackX(i,k);
      const y=.66+4.4*Math.round((debug56().p.y-.66)/4.4);
      const v=new T.Vector3(kind==='lift'?247.414:245-plan.stand(k,i).z,y+(kind==='lift'?.152:1.38),37+u);
      const aim=v.clone().project(camera);
      if(Math.abs(aim.x)>.97||Math.abs(aim.y)>.97||aim.z>1){
        camera.position.set(243.9,y+1.63,37+u);camera.lookAt(v);
        camera.updateMatrixWorld();aim.copy(v).project(camera);
      }
      cat.pick(camera,aim.x,aim.y);
      return until(()=>debug56().busy,150);
    };
    window.shopVisit=(k,u=0,z=-.61)=>{
      cat.visit('pool');shop56.place(245-z,.66+k*4.4,37+u);step56(9);
    };
  });
  if(process.argv.includes('--mirror')){
    for(const k of [2,0,1]){
      const {pics,min,max,views,calls,tri}=await page.evaluate(k=>{
        const {renderer,world,camera,T}=park;
        const {mirrorX}=plan,y=.66+4.4*k;
        if(cat.name!=='Short-tailed tabby')cat.change('bobtail');
        shopVisit(k,mirrorX,-2.3);
        const {cat:model,clothes}=shop56;
        clothes.wear(model,0,9);
        clothes.wear(model,1,k===1?12:k===0?7:9);
        clothes.wear(model,2,k===2?9:0);
        step56(4);
        const pics={},seq=sheet();
        let min=Infinity,max=0,views=0,calls=0,tri=0,before,after;
        // Read actual reflected pixels twice with the same eye and lights,
        // isolating only the live cat. Also check both head and feet survive
        // the depth test, not just the existence of the reflection pass.
        const probe=(stage,eye,rt,actor)=>{
          const {width:w,height:h}=rt;
          calls=Math.max(calls,renderer.info.render.calls);
          tri=Math.max(tri,renderer.info.render.triangles);
          before??=new Uint8Array(w*h*4);after??=new Uint8Array(w*h*4);
          renderer.readRenderTargetPixels(rt,0,0,w,h,before);
          const saved=actor.visible;
          actor.visible=false;
          try{
            renderer.render(stage,eye);
            renderer.readRenderTargetPixels(rt,0,0,w,h,after);
          }finally{actor.visible=saved;renderer.render(stage,eye)}
          const p=debug56().p.clone();p.y+=.37;
          const divide=(1+p.project(eye).y)*.5*h;
          let high=0,low=0;
          for(let i=0;i<before.length;i+=4){
            if(Math.abs(before[i]-after[i])+Math.abs(before[i+1]-after[i+1])+Math.abs(before[i+2]-after[i+2])<23)continue;
            if(i/4/w>divide)high++;else low++;
          }
          if(high<18||low<12)throw Error('Lost reflection '+JSON.stringify({k,views,high,low}));
          views++;min=Math.min(min,low+high);max=Math.max(max,low+high);
        };
        for(let i=0;i<20;i++){
          const z=i<8?-3.39+i*.591:-1.994;
          const s=i<8?1.42:(i<14?i-8:19-i)*.78-1.68;
          shop56.place(245-z,y+.012,37+mirrorX);step56();
          const portrait=camera.aspect<1;
          camera.fov=portrait?75:36;camera.updateProjectionMatrix();
          camera.position.set(245-(i<8?Math.min(2.028,z+3.181):.81),y+1.23,37+mirrorX+s);
          camera.lookAt(249.23,y+1.06,37+mirrorX);
          window.probe56=probe;
          try{renderer.render(world.scene,camera)}finally{window.probe56=null}
          if(!window.inGlass56||views!==i+1)throw Error('Missed pass '+k+' '+i);
          seq.take();
          if(i===2||i===5||i===13)pics[i]=renderer.domElement.toDataURL('image/jpeg',.961);
        }
        pics.orbit=seq.save();
        // See the cat far off the centreline through the opposite side,
        // across both former cutoffs. The last two close views are seated.
        for(const dir of [-1,1]){
          for(const a of [2.38,2.54,3.06,0]){
            shop56.place(a?244.72:247.06,y+.02,37+mirrorX+a*dir);
            step56(a?2:133);
            camera.position.set(243.16,y+1.24,37+mirrorX-dir*(a?2.83:1.57));
            camera.lookAt(249.23,y+1.16,37+mirrorX);
            window.probe56=probe;
            try{renderer.render(world.scene,camera)}finally{window.probe56=null}
            if(dir===1&&(a===3.06||a===0))pics[a?'side':'sit']=renderer.domElement.toDataURL('image/jpeg',.95);
          }
        }
        if(views!==28)throw Error('Missing side or seat view');
        clothes.clear();
        return {pics,min,max,views,calls,tri};
      },k);
      console.log('Mirror pixels',k+1,{min,max,views,calls,tri});
      for(const [name,s] of Object.entries(pics))writeFileSync(prefix+'mirror-'+k+'-'+name+'.jpg',Buffer.from(s.split(',')[1],'base64'));
    }
  }
  if(process.argv.includes('--bays')){
    for(const k of [0,1,2]){
      const bays=await run(async()=>plan.specials);
      for(const b of bays[k]){
        const u=b.side*12.867,y=.66+k*4.4;
        const {frames,route,id}=await page.evaluate(({k,b,u})=>{
          const {renderer,camera,world,T}=park;
          const y=.66+k*4.4,mark=plan.waymark(k,b);
          shopVisit(k,mark.x,.12);
          const target=new T.Vector3(245-mark.z,y+mark.y,37+mark.x);
          const aim=target.project(camera);
          if(Math.abs(aim.x)>1||Math.abs(aim.y)>1)throw Error('Missing sign '+JSON.stringify(aim));
          cat.pick(camera,aim.x,aim.y);step56();
          const route=until(()=>!debug56().route,181);
          if(Math.abs(debug56().p.z-37-u)>.225||debug56().busy)throw Error('Wayfinding '+b.title+' '+JSON.stringify(debug56()));
          const frames={},seq=sheet();
          for(let i=0;i<40;i++){
            const a=(i<=20?i:40-i)*.103-1;
            camera.position.set(245-1.01+.957*Math.sin(a*3),y+1.46,37+u+1.799*a);
            camera.lookAt(249.16,y+(k===2?1.504:1.408),37+u);
            camera.fov=camera.aspect<1?76:k===2?41:38;camera.updateProjectionMatrix();
            renderer.render(world.scene,camera);
            if(i%2===1)seq.take();
            if(i===10)frames.front=renderer.domElement.toDataURL('image/jpeg',.952);
          }
          frames.orbit=seq.save();
          const index=b.first+1;
          const v=plan.stand(k,index);
          const pick=new T.Vector3(245-v.z,y+v.y+.081,37+v.x).project(camera);
          cat.pick(camera,pick.x,pick.y);
          until(()=>debug56().busy,83);
          const seq2=sheet();let changed=0;
          const watch=track56(),walkIn=walkIn56(k,index);let empty=0,entered=false;
          for(let i=0;debug56().busy&&i<190;i++){
            step56();
            const {d,angle}=watch();
            if(i%7===2)seq2.take();
            const shown=visibleCat56()||window.inGlass56;
            if(debug56().worn[k]===index&&!changed){
              if(empty<2||shown||d>.001||angle>.001)throw Error('Transition '+JSON.stringify({k,empty,shown,d}));
              changed=i;
            }
            if(!changed)empty=shown?0:empty+1;
            if(changed&&!entered)entered=walkIn();
            if(changed&&i===changed+20)frames.enter=renderer.domElement.toDataURL('image/jpeg',.954);
            if(changed&&i===changed+42)frames.pose=renderer.domElement.toDataURL('image/jpeg',.954);
          }
          frames.motion=seq2.save();
          if(!entered||debug56().busy)throw Error('Cabinet '+b.title);
          return {frames,route,id:debug56().worn[k]};
        },{k,b,u});
        console.log('Sign and product',b.title,{route,id});
        for(const [name,s] of Object.entries(frames))writeFileSync(prefix+'bay-'+k+'-'+b.first+'-'+name+'.jpg',Buffer.from(s.split(',')[1],'base64'));
      }
    }
  }
  if(process.argv.includes('--gallery')){
    await run(()=>shop56.clothes.clear());
    const {rackX,padAt}=await run(async()=>{
      const m=plan;
      return {rackX:Array.from({length:3},(_,k)=>Array.from({length:9},(_,i)=>m.rackX(i,k))),padAt:Array.from({length:3},(_,k)=>Array.from({length:9},(_,i)=>m.padAt?.(k,i)??m.padZ))};
    });
    for(const k of process.env.LEVEL?[Number(process.env.LEVEL)-1]:[0,1,2]){
      await page.evaluate(k=>shopVisit(k),k);const y=.66+4.4*k;
      await snap('level'+k);
      for(const [name,eye,at] of [
        ['enter',[243.223,y+1.503,37],[249.71,y+1.488,37]],
        ['oblique',[243.46,y+1.57,32.032],[249.493,y+1.39,37.431]],
        ['reverse',[248.37,y+1.537,38.213],[243.163,y+1.291,32.229]],
        ['lobby',[244.212,y+1.247,46.07],[248.878,y+1.414,46.07]],
        ['shopfront',[246.243,y+1.53,37.06],[250.04,y+1.48,37.07]]
      ])await snap(name+k,eye,at);
      const model=await page.evaluate(k=>{
        const {T,camera,world,renderer}=park,root=world.scene.getObjectsByProperty('name','Fitting reflection').find(a=>a.parent.visible).parent;
        let draws=0,vertices=0,tri=0;
        root.traverseVisible(a=>{if(a.isMesh){draws++;vertices+=a.geometry.attributes.position.count;tri+=(a.geometry.index?.count??a.geometry.attributes.position.count)/3;}});
        const clay=world.scene.overrideMaterial=new T.MeshPhongMaterial({color:0xb6b0a5,specular:0x191919,side:T.DoubleSide});
        const y=.66+4.4*k,data=snap56([243.223,y+1.503,37],[249.71,y+1.488,37]);
        world.scene.overrideMaterial=null;clay.dispose();
        return {draws,vertices,tri,data};
      },k);
      const {data,...stats}=model;console.log('Level '+(k+1),stats);
      writeFileSync(prefix+'clay'+k+'.jpg',Buffer.from(data.split(',')[1],'base64'));
      if(process.argv.includes('--cuts')){
        const res=await page.evaluate(({k,x,z})=>{
          shopVisit(k,x,z+.61);
          const track=track56(),seq=sheet(),pics={};
          shop56.place(245-z-.157,.66+4.4*k,37+x);
          const {T,renderer,camera,world}=park;
          let first=0,last=0,swap=-1,empty=0,peak=0,settle=0,back=0;
          let hidden=0,prevD=0;
          for(let i=0;i<150;i++){
            step56();
            const {d,df,angle}=track();
            const inside=visibleCat56();
            if(swap<0&&debug56().worn[k]!=null){
              if(hidden<2||inside||window.inGlass56||d>.0001||df>.0001||angle>.0001)
                throw Error('Swap in view '+JSON.stringify({hidden,inside,reflected:window.inGlass56,d,df,angle}));
              swap=i;empty=hidden;settle=prevD;
            }
            if(swap<0)peak=Math.max(peak,d);
            else if(inside&&!first)first=i;
            if(shop56.store.handingBack)back=Math.max(back,d);
            hidden=inside||window.inGlass56?0:hidden+1;prevD=d;
            if(i%6===0)seq.take();
            const label=i===swap?'empty':i===first+3&&first?'enter':i===swap+56?'pose':i===swap+84?'exit':'';
            if(label)pics[label]=renderer.domElement.toDataURL('image/jpeg',.94);
            if(!debug56().busy){last=i;break;}
          }
          step56();const edge=track();
          if(edge.d>.08||edge.df>.2||edge.angle>.04)throw Error('Chase handoff '+JSON.stringify(edge));
          return {empty,peak,back,settle,first,last,swap,pics,seq:seq.save()};
        },{k,x:rackX[k][0],z:padAt[k][0]});
        const {pics,seq,...state}=res;console.log('Cut',state);
        for(const [label,s] of Object.entries({...pics,motion:seq}))writeFileSync(prefix+'cut'+k+'-'+label+'.jpg',Buffer.from(s.split(',')[1],'base64'));
        assert.ok(res.empty>=2&&res.swap>10&&res.first>res.swap+5&&res.last>90&&res.peak>.1&&res.back>.08&&res.settle<.01);
      }
    }
  }
  if(process.argv.includes('--orbit-fit')){
    for(const [k,id,pan,dy] of [[0,0,-1.49,.04],[1,0,Math.PI,-.17],[2,8,1.27,-.24],[2,4,2.93,-1.12]]){
      const frames=await page.evaluate(({k,id,pan,dy})=>{
        const x=plan.rackX(id,k),z=plan.padAt(k,id);
        shopVisit(k,x,z+.418);cat.pan(pan,dy);step56(12);
        const track=track56(),seq=sheet(),previous=debug56().worn.join();
        const start=park.camera.position.toArray();seq.take();
        shop56.place(245-z-.156,.66+4.4*k,37+x);
        let clear=0,swap=0,fast=0;
        for(let i=0;i<38;i++){
          step56();const {angle,df,d}=track();
          fast=Math.max(fast,angle);
          if(i%2===0)seq.take();
          const visible=visibleCat56()||window.inGlass56;
          if(!swap&&debug56().worn.join()!==previous){
            swap=i;
            if(visible||clear<2||angle>.001||df>.001||d>.001)throw Error('Camera still moving '+JSON.stringify({id,k,i,clear}));
          }
          clear=visible?0:clear+1;
        }
        if(!swap)throw Error('No fitting');
        cat.visit('lake');step56(3);
        if(debug56().busy)throw Error('Interrupted fitting');
        return {start,swap,fast,sequence:seq.save()};
      },{k,id,pan,dy});
      const {sequence,...stats}=frames;console.log('Orbit',k,id,stats);
      writeFileSync(prefix+'orbit-'+k+'-'+id+'.jpg',Buffer.from(sequence.split(',')[1],'base64'));
    }
  }
  if(process.argv.includes('--game')){
    await run(()=>{shop56.clothes.clear();cat.visit('pool');step56(8);});
    for(const [kind,i,name] of [
      ['item',0,'scarf'],['lift',1,'up'],['item',4,'hat'],['item',7,'swap'],['lift',2,'up2'],['item',8,'boots'],
      ['lift',0,'down'],['item',0,'return'],['item',5,'new']
    ]){
      const state=await page.evaluate(([kind,i])=>{
        const before=debug56().worn.join(),start=choose(kind,i),seq=sheet();
        const track=track56();
        let n=0,detail,change,reflection=0,hidden=0;
        while(debug56().busy&&n<220){
          step56();
          if(kind==='item'){
            const {d,angle,df}=track();
            if(!change){
              const inView=visibleCat56()||window.inGlass56;
              if(debug56().worn.join()!==before){
                if(hidden<2||inView||d>.0001||angle>.0001||df>.0001)
                  throw Error('Visible exchange '+JSON.stringify({n,i,hidden,inView,d,angle,df}));
                change=park.renderer.domElement.toDataURL('image/jpeg',.95);
              }
              hidden=inView?0:hidden+1;
            }
          }
          if(n%((kind==='lift')?4:6)===0)seq.take();
          if(kind==='lift'&&n===9)change=park.renderer.domElement.toDataURL('image/jpeg',.95);
          if(!debug56().busy)break;
          if(n%4===0&&!shop56.store.handingBack)detail=park.renderer.domElement.toDataURL('image/jpeg',.95);
          if(window.inGlass56)reflection++;
          n++;
        }
        step56(6);
        return {start,n,...debug56(),reflection,seq:seq.save(),detail,change};
      },[kind,i]);
      const {seq,detail,change,...result}=state;
      console.log(name,result);
      for(const [file,data] of [['motion',seq],['pose',detail],['fit',change]])
        writeFileSync(prefix+name+'-'+file+'.jpg',Buffer.from(data.split(',')[1],'base64'));
      assert.ok(!result.busy&&result.n<220);
      if(kind==='lift'){
        assert.ok(Math.abs(result.p.y-(.66+4.4*i))<.07);
        await snap(name+'-floor');
      }else{
        assert.ok(result.reflection>=30);
        assert.equal(result.worn[Math.round((result.p.y-.66)/4.4)],name==='return'?null:i);
      }
      if(name==='boots'){
        await run(()=>{window.aim56=(stage)=>{
          const {camera,renderer,world}=park,p=debug56().p;
          camera.fov=35;camera.updateProjectionMatrix();
          camera.position.set(p.x-.92,p.y+.726,p.z+(stage?-2.1:2.11));camera.lookAt(p.x,p.y+.534,p.z);
          renderer.render(world.scene,camera);
          return renderer.domElement.toDataURL('image/jpeg',.955);
        }});
        for(const stance of ['stand','sit']){
          if(stance==='sit')await run(()=>step56(194));
          const data=await run(()=>aim56(false));
          writeFileSync(prefix+stance+'.jpg',Buffer.from(data.split(',')[1],'base64'));
        }
      }
    }
    const retained=await run(()=>{cat.visit('lake');step56(8);cat.visit('pool');return step56(8).worn});
    assert.deepEqual(retained,[5,7,8]);
    assert.deepEqual(await run(()=>{cat.change('bobtail');return step56(6).worn}),[null,null,null]);
  }
  if(process.argv.includes('--chutes')){
    for(const [k,u] of [[0,-10.8],[1,-10.8],[2,-10.8],[2,10.8]]){
      const label=(u<0?'silver':'blue')+(k+1);
      await page.evaluate(([k,u])=>{
        shopVisit(k,u,.48);
        cat.cross();until(()=>debug56().sliding,65);
      },[k,u]);
      const ride=await run(()=>{
        const seq=sheet();let n=0,delta=0,entry,view,prior=debug56().p.clone();
        while(debug56().sliding&&n<238){
          step56();
          delta=Math.max(delta,debug56().p.distanceTo(prior));
          prior.copy(debug56().p);
          if(n===7)entry=park.renderer.domElement.toDataURL('image/jpeg',.95);
          if(n===37)view=park.renderer.domElement.toDataURL('image/jpeg',.95);
          if(n%6===0)seq.take();
          n++;
        }
        return {n,delta,entry,view,seq:seq.save(),p:step56(9).p};
      });
      const {entry,view,seq,...result}=ride;
      for(const [file,data] of [['entry',entry],['ride',view],['motion',seq]])
        writeFileSync(prefix+label+'-'+file+'.jpg',Buffer.from(data.split(',')[1],'base64'));
      console.log(label,result);
      assert.ok(result.n<230&&result.p.x<226.2&&Math.abs(result.p.y+4.54)<.03);
    }
  }
  if(process.argv.includes('--boots')){
    const gait=await run(async()=>{
      const {catFeet,restCat}=await import('/src/footfalls.js?v=61');
      const {T}=park,stats={};
      const names={calico:'Calico',bobtail:'Short-tailed tabby',tuxedo:'Tuxedo',ginger:'Ginger tabby',silver:'Silver tabby'};
      for(const [coat,name] of Object.entries(names)){
        for(let i=0;i<7&&cat.name!==name;i++)cat.change(coat);
        if(cat.name!==name)throw Error(coat);
        shopVisit(2,-1,.21);
        const {clothes,cat:model}=shop56;
        clothes.clear();
        const saved=model.legs.map(({hip})=>({...hip.children[0].geometry.drawRange}));
        let samples=0,maxDrift=0;
        const a=new T.Vector3(),b=new T.Vector3();
        // Compare opposing points on the outsole through every phase.
        const length=p=>a.fromBufferAttribute(p,4).distanceTo(b.fromBufferAttribute(p,12));
        for(let id=0;id<plan.stockCount(2);id+=3){
          clothes.wear(model,2,id);
          const shoes=clothes.slots[2].root.children.map(g=>g.children[0].geometry);
          if(shoes.length!==4||shoes.some(g=>!g.index))throw Error('Missing boot or unshared normals');
          const base=shoes.map(g=>length(g.attributes.position));
          for(const run of [0,1])for(let i=0;i<32;i++){
            catFeet(model,i*Math.PI/16,1,run);
            clothes.follow(.05,1,0,0);
            shoes.forEach(({attributes:{position,normal}},j)=>{
              if(!position.array.every(Number.isFinite)||!normal.array.every(Number.isFinite))
                throw Error('Nonfinite boot '+coat+' '+id);
              maxDrift=Math.max(maxDrift,Math.abs(length(position)-base[j]));
            });
            samples++;
          }
          restCat(model);clothes.wear(model,2,null);
          model.legs.forEach(({hip},i)=>{
            const {start,count}=hip.children[0].geometry.drawRange;
            if(saved[i].start!==start||saved[i].count!==count)throw Error('Sock range '+coat+' '+id);
          });
        }
        if(maxDrift>.0001)throw Error('Flexing outsole '+coat+' '+maxDrift);
        stats[coat]={samples,maxDrift};
      }
      return stats;
    });
    console.log('Boot gait',gait);
  }
  if(process.argv.includes('--fit')){
    for(const coat of ['calico','bobtail','tuxedo','silver','ginger']){
      const film=await page.evaluate(coat=>{
        const names={calico:'Calico',bobtail:'Short-tailed tabby',tuxedo:'Tuxedo',ginger:'Ginger tabby',silver:'Silver tabby'};
        for(let i=0;i<7&&cat.name!==names[coat];i++)cat.change(coat);
        if(cat.name!==names[coat])throw Error(coat);
        shopVisit(0);console.log('56 '+coat+' '+cat.name);
        const {cat:model,clothes}=shop56,{renderer,world,camera}=park;
        const seq=sheet(),result={};
        clothes.clear();
        const legRanges=model.legs.map(({hip})=>({...hip.children[0].geometry.drawRange}));
        const trim=model.head.children.find(o=>o.isMesh&&o.geometry.attributes.color&&!o.geometry.attributes.uv);
        const face=trim.geometry;
        function ears(g){
          return g.index.array.some(i=>g.attributes.position.getY(i)>.26);
        }
        if(!ears(face))throw Error('Missing bare ears '+coat);
        function checkClasp(){
          const wrap=clothes.slots[0].root.children[0];
          const torso=model.body.children.find(o=>o.isMesh);
          model.root.updateWorldMatrix(true,true);
          const local=wrap.matrixWorld.clone().invert().multiply(torso.matrixWorld);
          const {index,attributes:{position:p}}=torso.geometry;
          const points=Array.from({length:p.count},(_,i)=>new park.T.Vector3().fromBufferAttribute(p,i).applyMatrix4(local));
          // Slice the actual animated bib at the centre of the fastener.
          for(let i=0;i<index.count;i++){
            const a=points[index.getX(i)],b=points[index.getX(i%3===2?i-2:i+1)];
            if(a.y<=-.009&&b.y>-.009&&a.z+(b.z-a.z)*(-.009-a.y)/(b.y-a.y)>.22)
              throw Error('Bib through the scarf '+coat);
          }
        }
        window.look=(angle,stand='')=>{
          const p=debug56().p;
          camera.fov=35;camera.updateProjectionMatrix();
          camera.position.set(p.x+Math.cos(angle)*2.65,p.y+.848,p.z+Math.sin(angle)*2.65);camera.lookAt(p.x,p.y+.555,p.z);
          renderer.render(world.scene,camera);
          if(stand)result[stand]=renderer.domElement.toDataURL('image/jpeg',.962);
          seq.take();
        };
        for(let j=0;j<5;j++){
          clothes.wear(model,0,3*Math.min(j,3));clothes.wear(model,1,3*j);clothes.wear(model,2,3*Math.min(j,3));
          step56(4);checkClasp();
          if(ears(trim.geometry))throw Error('Ears through hat '+coat);
          for(let i=0;i<2;i++)look((i+1)*.91,j===3&&i===1?'standing':'');
        }
        step56(74);
        for(let i=0;i<36;i++){step56();checkClasp();if(i%7===6)look(1.75);}
        for(let i=0;i<5;i++)look(i*.76,i===2?'seated':'');
        result.motion=seq.save();
        clothes.wear(model,1,null);
        if(trim.geometry!==face||!ears(face))throw Error('Ears not restored '+coat);
        clothes.wear(model,1,3);cat.change();
        for(const [i,{hip}] of model.legs.entries()){
          const range=hip.children[0].geometry.drawRange;
          if(range.start!==legRanges[i].start||range.count!==legRanges[i].count)throw Error('Unrestored sock '+coat);
        }
        if(trim.geometry!==face||debug56().worn.some(x=>x!=null))throw Error('Coat reset '+coat);
        return result;
      },coat);
      for(const [file,data] of Object.entries(film))
        writeFileSync(prefix+coat+'-'+file+'.jpg',Buffer.from(data.split(',')[1],'base64'));
    }
  }
  if(process.argv.includes('--style')){
    await run(()=>{shop56.clothes.clear();});
    for(let k=0;k<3;k++){
      await page.evaluate(k=>shopVisit(k),k);
      await snap('department'+(k+1));
      const h=.66+4.4*k;
      await snap('display'+(k+1),[246.31,h+1.479,37.22],[250,h+1.369,37.1]);
      await snap('shop'+(k+1),[243.246,h+1.59,32.56],[249.86,h+1.288,37.62]);
      await snap('lift'+(k+1),[243.374,h+1.367,43],[248.9,h+1.237,46.27]);
      await sheet('circle'+k,k=>{
        const seq=sheet();let i=0;
        for(const u of [-10.8,-8.22,0,9.07,10.8]){
          shopVisit(k,u,-1.038);
          for(let j=0;j<36;j++){
            cat.pan((j<9||j>=27?.151:-.151),Math.cos(j*Math.PI/18)*.026);step56();
            if(j%9===5)seq.take();
          }
          i++;
        }
        return seq.save();
      },k);
      const test=await page.evaluate(k=>{
        shopVisit(k);cat.jump();let peak=-10;
        for(let j=0;j<35;j++)peak=Math.max(peak,step56().p.y);
        const view=park.world.scene.getObjectsByProperty('name','Fitting reflection').find(a=>a.parent.visible);
        let draws=0,triangles=0;
        view.parent.traverseVisible(a=>{if(a.isMesh){draws++;triangles+=(a.geometry.index?.count??a.geometry.attributes.position.count)/3}});
        return {peak,draws,triangles,y:debug56().p.y};
      },k);
      console.log('shop',k+1,test);
      assert.ok(test.peak>h+1&&test.peak<h+2.9&&Math.abs(test.y-h)<.07);
    }
    const samples=await run(()=>{
      shopVisit(0,0,-.085);
      const {clothes,cat:model}=shop56;
      const {renderer,camera,world}=park;
      clothes.clear();
      const counts=model.legs.map(a=>a.hip.children[0].geometry.drawRange.start);
      const result={};
      function photo(name,angle=1.36){
        const p=debug56().p;
        camera.fov=34;camera.updateProjectionMatrix();
        camera.position.set(p.x+Math.cos(angle)*2.7,p.y+.77,p.z+Math.sin(angle)*2.7);camera.lookAt(p.x,p.y+.478,p.z);
        renderer.render(world.scene,camera);
        result[name]=renderer.domElement.toDataURL('image/jpeg',.952);
      }
      for(let i=0;i<9;i++){
        for(let k=0;k<3;k++)clothes.wear(model,k,i);
        step56(3);photo('look'+i,.887);
      }
      const seq=sheet();
      for(let j=0;j<20;j++){
        cat.pad({heading:Math.PI,force:.83,freeLook:true,touch:true});step56();
        photo('run'+j,2.14);seq.take();
      }
      result.run=seq.save();
      cat.releasePad();
      clothes.clear();
      if(model.legs.some((leg,i)=>leg.hip.children[0].geometry.drawRange.start!==counts[i]))
        throw Error('Sock not restored');
      return result;
    });
    for(const [key,data] of Object.entries(samples))
      writeFileSync(prefix+key+'.jpg',Buffer.from(data.split(',')[1],'base64'));
  }
  if(process.argv.includes('--stock')){
    await run(()=>{shop56.clothes.clear();cat.visit('optics');step56(6);walk(debug56().yaw,11);step56(3);});
    console.log('Optics',await run(()=>!!shop56.cat.specs?.visible));
    for(let k=0;k<3;k++){
      const choices=await page.evaluate(k=>{
        const results=[];
        for(const i of [...Array.from({length:plan.stockCount(k)-9},(_,j)=>plan.stockCount(k)-1-j),4,0,8,1,3,5,7,2,6]){
          const u=plan.rackX(i,k);
          shopVisit(k,u,-.62);
          const aim=new park.T.Vector3(245-plan.padAt(k,i),.864+4.4*k,37+u).project(park.camera);
          if(Math.abs(aim.x)>1||Math.abs(aim.y)>1)throw Error('Pad out of shot '+JSON.stringify(aim));
          if(i===4)cat.cross();
          else if(i===0)walk(Math.PI/2,9);
          else cat.pick(park.camera,aim.x,aim.y);
          until(()=>debug56().busy,67);
          let hidden=0,changed=false,entered=false;
          const track=track56(),walkIn=walkIn56(k,i);
          for(let j=0;j<196&&debug56().busy;j++){
            step56();
            const move=track();
            if(!changed){
              const shown=visibleCat56()||window.inGlass56;
              if(debug56().worn[k]===i){
                changed=true;
                if(hidden<2||shown||move.d>.0001)throw Error('Visible swap '+JSON.stringify({k,i,hidden,shown,move}));
              }
              hidden=shown?0:hidden+1;
            }
            if(changed&&!entered)entered=walkIn();
          }
          if(!entered||debug56().busy)throw Error('Stalled selection '+k+' '+i);
          const state=step56(4);
          const aliases=park.world.scene.getObjectsByProperty('name','Fitting reflection');
          const image=aliases.find(a=>a.visible&&a.parent.visible);
          const stocks=image.parent.children.filter(a=>/ (1|2|3)$/.test(a.name));
          if(stocks.length!==plan.stockCount(k)||stocks.some((a,n)=>a.visible===(i===n)))throw Error('Stock '+i);
          if(state.worn[k]!==i||cat.door!=='Browse')throw Error('Purchase '+JSON.stringify(state));
          results.push(state.worn[k]);
        }
        cat.cross();until(()=>!debug56().route,120);
        if(Math.abs(debug56().p.z-37)>.31)throw Error('Browse '+JSON.stringify(debug56()));
        return results;
      },k);
      console.log('Selections',k+1,choices);
      await snap('collection'+k);
    }
    const signed=await run(()=>{
      const p=new park.T.Vector3(247.576,12.092,42.933).project(park.camera);
      cat.pick(park.camera,p.x,p.y);until(()=>!debug56().route,90);step56(6);
      if(Math.abs(debug56().p.z-46.07)>.27)throw Error('Lift sign');
      choose('lift',0);step56(43);cat.visit('pool');step56(9);
      const q=new park.T.Vector3(247.576,3.292,31.067).project(park.camera);
      cat.pick(park.camera,q.x,q.y);until(()=>debug56().sliding,150);
      until(()=>!debug56().sliding,155);
      return step56(9);
    });
    console.log('Signs, interrupted lift and dressed slide',signed);
    assert.deepEqual(signed.worn,[6,6,6]);
    await snap('dressed-exit');
    assert.ok(signed.p.x<226.2&&signed.p.y< -4.5);
  }
  // TESTS
  assert.equal(await run(()=>park.renderer.getContext().getError()),0);
  assert.deepEqual(errors,[]);console.log('PASS',prefix);
}finally{await browser.close();}
