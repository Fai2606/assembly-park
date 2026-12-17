// Run via node scripts/check-orbital.mjs --buttons [--day] [--lite] [--reduced].
// Observe the actual cat rig and shared Web Audio latch. No test hooks ship in the game.
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';

export async function probe(page){
  await page.route('**/src/cat.js?*',async route=>{
    const response=await route.fetch();
    const body=(await response.text()).replace('  function pose(dt,camera,moved,',
      '  window.readCat=()=>({shopPause,cat,clock,floor,phase,effort});\n  function pose(dt,camera,moved,');
    await route.fulfill({response,body});
  });
  await page.route('**/src/orbital.js*',async route=>{
    const response=await route.fetch();
    const body=(await response.text()).replace('  return {\n    signal(value)', `  frame.userData.trace=[];
  const stepPlate=plate.step;
  plate.step=(dt,d)=>{
    const before=plate.value,hit=stepPlate(dt,d);
    if(plate.value!==before)frame.userData.trace.push({before,after:plate.value,dt});
    return hit;
  };
  return {
    signal(value)`).replace('      fire();','      fire();window.hits.push({kind,x,level:plate.value});');
    await route.fulfill({response,body});
  });
  await page.addInitScript(()=>{
    window.hits=[];
    window.starts=0;
    const start=OscillatorNode.prototype.start;
    OscillatorNode.prototype.start=function(...args){window.starts++;return start.apply(this,args);};
  });
}
export async function exercise(page,dir,lite,reduced){
  await page.evaluate(async quiet=>{
    const bus=await import('/src/park-sound.js?v=48');
    bus.unlock();
    if(bus.audio?.state!=='running')await bus.audio?.resume();
    if(quiet)await bus.audio.suspend();
    window.bus=bus;
  },reduced);
  for (const name of ['Gravity','Orbit0','Orbit1','Orbit2','Totality']){
    const result=await page.evaluate(({name,lite})=>{
      const {cat,tick,renderer}=park;
      const orbit=name.startsWith('Orbit'),kind=orbit?'Orbit':name;
      const sun=kind==='Totality',up=sun?1:-1,which=orbit?Number(name.at(-1)):0;
      const frames={},ms=1000/(lite?30:60);
      const frame=draw=>{window.skipDraw=!draw;tick(ms);window.skipDraw=false;};
      const move=(a,f=.54)=>cat.pad({heading:a,force:f,touch:true,freeLook:true});
      const point=cat.position,from=()=>{cat.visit(sun?'lift':orbit?'base':'dairy');step(14);if(sun){go(0,-2,10);step(86);}};
      from();
      const host=scene(sun?'Solar theatre':orbit?'Planet assembly floor':'Orbital dairy');
      const controls=[];
      host.traverse(n=>{if(n.name===kind+' pedal')controls.push(n);});
      const key=controls[which],cap=key.getObjectByName(kind+' cap'),light=key.getObjectByName('Contact ring');
      const at=key.getWorldPosition(point.clone()),radius=.79*key.scale.x;
      const d=()=>Math.hypot(point.x-at.x,point.z-at.z);
      const heading=()=>Math.atan2(at.x-point.x,point.z-at.z);
      const seek=(dx,dz,force=.48)=>{
        const x=at.x+dx,z=at.z+dz;
        const dx0=x-point.x,dz0=z-point.z;
        move(Math.atan2(dx0,-dz0),force);
        for(let i=0;i<4e3/ms;i++){
          if(Math.hypot(x-point.x,z-point.z)<.065||dx0*(x-point.x)+dz0*(z-point.z)<=0)break;
          frame(false);
        }
        cat.releasePad();
        return Math.hypot(x-point.x,z-point.z);
      };
      const atEdge=()=>seek(0,-up*(radius+.13));
      const sound=window.starts,base=hits.length;
      if(atEdge()>.1)throw Error('approach '+name+' '+point.toArray());
      step(6);
      // Brush the rim, turn, retreat in mid-stroke, then leap over the middle.
      move(heading(),.42);
      for(let i=0;i<24&&d()>radius-.038;i++)frame(false);
      cat.releasePad();
      const partial=cap.position.y;
      seek(0,-up*(radius+.44),1);
      step(6);
      const failedPartial=hits.length-base;
      cat.jump();
      move(heading(),.53);
      for(let i=0;i<1.11e3/ms;i++)frame(false);
      cat.releasePad();step(4);
      const failedJump=hits.length-base;
      const across=(point.z-at.z)*up;
      // Walk towards the same face from the other direction.
      const away=across>0?up:-up;
      seek(0,away*(radius+.22));
      step(6);turn(orbit?1.19:sun?2.42:.88,-.42);
      const before=cap.position.y,trace=key.userData.trace;
      trace.length=0;
      const motion=()=>orbit?host.getObjectByName('Dispatch').rotation.y:sun?host.getObjectByName('Eclipse carriage').position.x:host.getObjectByName('Counter-gravity whisk').rotation.y;
      const initial=light.children.at(-1).geometry.attributes.radius.array[0];
      const snap=id=>{frames[id]=renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1];};
      const samples=[];
      const sample=()=>{
        const {cat:rig,shopPause,clock,floor,phase,effort}=readCat();
        const top=at.y+cap.position.y+.14;
        const weight=rig.height-rig.body.position.y;
        const info={motion:motion(),at:clock,depth:before-cap.position.y,held:shopPause,glow:light.visible,
          halo:light.children.at(-1).geometry.attributes.radius.array[0]/initial,
          y:point.y,dist:d(),top,weight,angle:cat.bearing,p:point.toArray(),phase,effort};
        if(shopPause>0){
          rig.root.updateWorldMatrix(true,true);
          info.soles=[];
          for(const leg of rig.legs){
            let min=Infinity;
            const q=point.clone(),low=point.clone();
            leg.hip.traverse(n=>{
              if(!n.isMesh)return;
              const a=n.geometry.attributes.position;
              for(let i=0;i<a.count;i++){
                q.fromBufferAttribute(a,i).applyMatrix4(n.matrixWorld);
                if(q.y<min){min=q.y;low.copy(q);}
              }
            });
            info.soles.push({diff:min-floor(low.x,low.z,true),d:Math.hypot(low.x-at.x,low.z-at.z)});
          }
        }
        return info;
      };
      move(heading(),.43);
      let hit=-1,free=-1,contact=-1;
      for(let i=0;i<1.1e3/ms;i++){
        if(hit>=0&&free<0)cat.pan(.031,0);
        frame(true);
        const current=sample();samples.push(current);
        if(i===1)snap('approach');
        if(contact<0&&current.depth>.000001)contact=i;
        if(contact>=0&&current.depth>.022&&hit<0&&!frames.stroke)snap('stroke');
        if(hits.length>base&&hit<0){hit=i;snap('hit');}
        if(hit>=0&&current.held<=1e-7){free=i;snap('free');break;}
      }
      if(hit<0||free<0)throw Error('no release '+name+' '+JSON.stringify({d:d(),at:point.toArray(),failedJump,hits,last:samples.at(-1)}));
      const hitFrame=samples[hit],stop=samples.slice(hit,free);
      seek(0,0,.41);step(4);
      const middle=point.y-(at.y+cap.position.y+.14);
      cat.reverseView();step(28);
      const first=hits.slice(base),tones=window.starts-sound;
      const stroke=samples.slice(contact,hit+1).map(v=>+v.depth.toFixed(5));
      const release=[];
      move(away===1?Math.PI:0,.48);
      let returning=false;
      for(let i=0;i<1.12e3/ms;i++){
        frame(false);
        if(cap.position.y>hitFrame.top-at.y-.14+.000001)returning=true;
        if(returning)release.push([d(),cap.position.y]);
        if(returning&&cap.position.y>=before-1e-7)break;
      }
      cat.releasePad();
      const elapsed=(down)=>trace.filter(s=>(s.before<s.after)===down).reduce((sum,s)=>sum+s.dt*1000,0);
      const duration=elapsed(true),liftTime=elapsed(false);
      step(orbit?6:sun?310:222);
      seek(0,0);step(8);
      const both=hits.slice(base),totalTones=window.starts-sound;
      const shift=Math.max(...stop.map(s=>Math.hypot(...s.p.map((v,i)=>v-hitFrame.p[i]))));
      const values=stop.flatMap(s=>s.soles.filter(leg=>leg.d<radius-.052).map(leg=>leg.diff));
      const outcome={name,partial:before-partial,failedPartial,failedJump,across,first,both,tones,totalTones,
        audio:bus.audio?.state,stroke,duration,paused:(free-hit)*ms,
        flash:hitFrame.halo,ring:hitFrame.glow,compressed:hitFrame.weight,rebound:Math.min(...stop.map(s=>s.weight)),
        shift,pan:Math.abs(hitFrame.angle-stop.at(-1).angle),middle,soleError:Math.max(...values.map(Math.abs)),paws:values.length,
        release:liftTime,clearance:release[0]?.[0]-radius,stop};
      cat.visit('lake');step(12);
      const stale=!!scene('Solar theatre')||!!scene('Orbital dairy')||!!scene('Planet assembly floor');
      from();step(8);
      return {frames,outcome:{...outcome,stale,reentry:hits.length-base-both.length}};
    },{name,lite});
    const {frames,outcome}=result;
    for(const [key,bytes] of Object.entries(frames))writeFileSync(dir+'/'+name+'-'+key+'.jpg',Buffer.from(bytes,'base64'));
    writeFileSync(dir+'/'+name+'.json',JSON.stringify(outcome,null,2));
    const {stop,...measurements}=outcome;
    console.log(JSON.stringify(measurements));
    const a=outcome;
    assert(a.partial>0&&a.partial<.103&&!a.failedPartial,name+' retreat');
    assert(!a.failedJump&&a.across>1.6,name+' leap');
    assert.equal(a.first.length,1,name+' stay and turn');
    assert.equal(a.both.length,2,name+' step off and re-press');
    assert(a.both.every(e=>e.level===1&&e.kind===a.first[0].kind&&e.x===a.first[0].x),name+' detent');
    // A single mechanical click uses two scheduled oscillators on the park bus.
    assert.equal(a.audio,reduced?'suspended':'running');
    assert.equal(a.tones,reduced?0:2,name+' click');
    assert.equal(a.totalTones,reduced?0:4,name+' repeated click');
    assert(Math.abs(a.duration-150)<.01&&Math.abs(a.paused-100)<.01&&Math.abs(a.release-100)<.01,name+' timing');
    assert(a.stroke.at(-1)===.103&&a.stroke.every((d,i,s)=>i===0||d>s[i-1]),name+' travel');
    assert(a.ring&&(reduced?a.flash===1:a.flash>2.5),name+' contact ring');
    assert(a.compressed>.04&&a.rebound<.03&&a.shift<.001,name+' load');
    assert(a.pan>.03&&(reduced||stop.at(-1).motion!==stop[0].motion),name+' free look and machinery');
    assert(a.paws>=4&&a.soleError<.015&&Math.abs(a.middle)<.005,name+' footing');
    assert(a.clearance>=.549,name+' trailing paws');
    assert(!a.stale&&a.reentry===0,name+' exit and re-entry');
  }
}
