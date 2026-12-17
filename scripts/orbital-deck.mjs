import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';

export async function check({page,run,sheet,shot,dir,lite,sweep}){
  await run(()=>{
    park.cat.visit('dairy');step(15);
    window.to=(x,z,limit=126)=>{
      const p=park.cat.position,room=scene('Orbital dairy').position;
      go(room.x+x-p.x,room.z+z-p.z,limit);
    };
  });
  const markers=async (name,group)=>{
    const {count,clay}=await page.evaluate(async group=>{
      const T=await import('/vendor/three.module.min.js'),{camera,world,renderer}=park;
      const subject=scene(group),count={positions:0,triangles:0,calls:0},room=scene('Orbital dairy');
      const mat=new T.MeshLambertMaterial({color:0xbdbdbd,side:T.DoubleSide});
      const mask=camera.layers.mask,originals=new Map();
      subject.traverse(m=>{
        if(!m.isMesh)return;
        count.calls++;
        const n=m.geometry.attributes.position.count;
        count.positions+=n;count.triangles+=(m.geometry.index?.count??n)/3;
      });
      try{
        room.traverse(m=>{if(m.isMesh&&!m.material.transparent){originals.set(m,m.material);m.material=mat;}});
        camera.layers.set(3);
        renderer.render(world.scene,camera);
        return {count,clay:renderer.domElement.toDataURL('image/jpeg',.92)};
      }finally{
        camera.layers.mask=mask;for(const [m,material] of originals)m.material=material;
        mat.dispose();
      }
    },group);
    console.log(group,count);writeFileSync(dir+'/'+name+'-clay.jpg',Buffer.from(clay.split(',')[1],'base64'));
  };
  const ride=async (dir,name,upper,full)=>{
    await run(()=>{turn(Math.PI);step(6);});
    const x=dir*(upper?8.71:10),z=upper?15.35:24.29;
    await page.evaluate(({x,z})=>{
      const p=park.cat.position,r=scene('Orbital dairy').position;
      const input={heading:Math.atan2(r.x+x-p.x,p.z-r.z-z),force:.65,touch:true,freeLook:true};
      park.cat.pad(input);
      for(let i=0;i<154;i++){
        step();
        if(Math.hypot(p.x-r.x-x,p.z-r.z-z)<.915)break;
      }
      park.cat.releasePad();
    },{x,z});
    if(full)await sheet(name+'-ride',32,3);
    else await run(()=>step(97));
    const entry=await shot(name);
    assert(Math.abs(entry.p[1]-(upper?42.13:34.56))<.05,name);
    await run(()=>step(100));
    assert(Math.abs(await run(()=>park.cat.position.y)-entry.p[1])<.02,'waiting must not trigger a return');
  };
  await shot('start');await markers('start','Orbital dairy');
  await run(()=>turn(2.11,.28));
  await shot('dock');await markers('dock','Starboard straw');
  await ride(1,'board',true,true);
  await run(()=>{to(0,26.55);turn(Math.PI);step(5);});
  await shot('flight');await markers('flight','Navigation bridge');
  if(sweep)await sheet('panorama',22,3,'rock');
  await run(()=>{to(0,28.92);turn(Math.PI);step(27);});
  await shot('helm');
  // Keep the same lens and compare the panorama itself after walking
  // across the former steering zone. Exclude pilots and moving needles.
  const skyline=()=>run(()=>{
    const {renderer,camera,world}=park,glass=scene('Observation window');
    const lens=window.parkLens??=camera.clone();
    const mask=glass.layers.mask;
    try{
      glass.layers.set(25);lens.layers.set(25);
      renderer.render(world.scene,lens);
      return renderer.domElement.toDataURL();
    }finally{glass.layers.mask=mask;}
  });
  const parked=await skyline();
  assert(parked.length>65000,'panorama loaded');
  await run(()=>{to(1.414,28.588);turn(Math.PI);step(21);});
  await shot('console');
  const after=await skyline();
  console.log('Fixed lens, same panorama',parked===after,parked.length,after.length);
  assert(parked===after,'glass must stay level');
  assert(await run(()=>!scene('Observation window').material.uniforms.course),'no simulated steering');
  if(sweep)await sheet('helm-sweep',22,3,'strafe');
  await run(()=>{to(0,28.7);turn(0);step(10);});
  await shot('overlook');await markers('overlook','Observation gallery');
  await run(()=>{to(0,26.55);turn(0,-.34);});
  await shot('stairs');
  await page.screenshot({path:dir+'/gallery-play.jpg',type:'jpeg',quality:94});
  await markers('stairs','Observation gallery');
  if(sweep)await sheet('stairs-sweep',20,2,'rock');
  const traverse=async down=>{
    const {a:samples,worst,best,at}=await page.evaluate(async down=>{
      const T=await import('/vendor/three.module.min.js'),v=new T.Vector3();
      const a=[],{cat}=park,deck=scene('Navigation bridge');
      const r=scene('Orbital dairy').position;
      let worst=0,best=0,at;
      // Measure the actual skin, not just the controller's centre point.
      const measure=()=>{
        const c=actor();c.root.updateWorldMatrix(true,true);
        let low=1;
        for(const {hip} of c.legs)hip.traverseVisible(m=>{
          if(!m.isMesh)return;
          const p=m.geometry.attributes.position;
          for(let j=0;j<p.count;j++){
            v.fromBufferAttribute(p,j).applyMatrix4(m.matrixWorld).sub(r);
            if(v.y>deck.position.y+.04)continue;
            const x=v.x,z=v.z-19.95;
            let floor=deck.position.y;
            for(let k=0;k<4;k++){
              const u=x/(5.35+.61*k),w=z/(3.94+.61*k);
              if(u*u+w*w<1)floor-=.165;
            }
            if(v.y-floor<Math.min(worst,low))at=[v.x,v.y,v.z,floor,cat.position.z-r.z,c.body.rotation.x];
            low=Math.min(low,v.y-floor);
          }
        });
        return low;
      };
      cat.pad({heading:down?0:Math.PI,force:.44,touch:true,freeLook:true});
      for(let i=0;i<70;i++){
        step();
        const {x,y,z}=cat.position;
        const gap=measure();worst=Math.min(worst,gap);best=Math.max(best,gap);
        a.push([x,y,z,park.camera.position.y,gap]);
        if(!down&&z-scene('Orbital dairy').position.z>=26.52)break;
      }
      cat.releasePad();step(5);return {a,worst,best,at};
    },down);
    console.log('Walk',JSON.stringify({steps:samples.length,worst,best,at,from:samples[0],to:samples.at(-1)}));
    assert(worst>-.014&&best<.021,'check paw against stair surface '+worst+' / '+best);
    assert(Math.abs(samples.at(-1)[1]-(down?41.47:42.13))<.03,'landing');
    for(const [i,q] of samples.entries())if(i>0){
      const dy=(q[1]-samples[i-1][1])*(down?-1:1);
      assert(dy>=-.001&&dy<.106,'continuous grade '+dy);
      assert(Math.abs(q[3]-samples[i-1][3])<.12,'step camera travel');
    }
  };
  await traverse(true);
  const edge=await shot('balcony');
  await run(()=>{turn(0,-.36);});
  await shot('below');
  await run(()=>{turn(Math.PI,.36);step(12);});
  await shot('reverse');
  assert(await run(()=>!scene('Observation gallery').children[0].userData.faded),'rail must not hide the floor');
  await run(()=>{turn(0);step(8);});
  assert(Math.abs(edge.p[2]+28.69)<.19,'rail stops player');
  if(sweep)await sheet('rail-sweep',22,3,'strafe');
  await traverse(false);
  if(sweep){
    await run(()=>{window.fadedSteps=0;const floor=scene('Observation gallery').children[0];
      floor.onBeforeRender=()=>{if(floor.userData.faded)++window.fadedSteps;};
      turn(-.42);park.cat.pad({heading:0,force:.39,touch:true,freeLook:true});});
    await sheet('descend',34,1);
    await run(()=>{turn(1.76);park.cat.pad({heading:Math.PI,force:.39,touch:true,freeLook:true});});
    await sheet('climb',34,1);
    assert.equal(await run(()=>window.fadedSteps),0,'steps stay solid underfoot');
  }
  await run(()=>{turn(-.5,.09);to(-4.25,23.38);});
  await shot('crescent');
  await run(()=>{turn(1.72);step(6);});
  await shot('side');
  await run(()=>{turn(0,.25);to(-5.65,26.32);});
  await ride(-1,'down',false,true);
  await run(()=>{to(-5.89,17.68);turn(Math.PI);});
  await shot('cow');await markers('cow','Milk conservatory');
  if(sweep)await sheet('paddock',40,5,'rock');
  await run(()=>{to(0,17.68);turn(Math.PI);});
  await shot('engine');await markers('engine','Return generator');
  if(sweep)await sheet('engine-reverse',24,3,'rock');
  // From the floor below, the lowered landing is also a lower ceiling.
  await run(()=>{to(0,22.22);turn(0,-1.39);step(12);});
  const ceiling=await shot('undercroft');
  assert(ceiling.eye[1]<41.01,'keep the lens beneath the observation landing');
  await run(()=>{turn(Math.PI,2.01);step(10);});
  await shot('arch');
  if(sweep)await sheet('arch-sweep',18,2,'rock');
  await run(()=>{turn(Math.PI,-.62);to(0,17.68);});
  await ride(-1,'port',true,false);
  await run(()=>{to(0,22.8);park.switchView('wheel');step(5);});
  assert(await run(()=>!scene('Orbital dairy')));
  await run(()=>{park.switchView('cat');step(8);});
  assert(await run(()=>Math.abs(park.cat.position.y-41.47)<.03&&!!scene('Navigation bridge')));
  await ride(1,'starboard',false,false);
  await run(()=>{park.cat.visit('base');step(8);});
  assert(await run(()=>!scene('Navigation bridge')&&!scene('Starboard straw')));
}
