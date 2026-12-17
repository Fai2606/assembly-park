// Test the animated player geometry in the rendered room, on the same controller path.
import assert from 'node:assert/strict';
export async function probe(page){
  await page.route('**/src/cat.js?*',async route=>{
    const response=await route.fetch();
    const body=(await response.text()).replace('  function pose(dt,camera,moved,',
      '  window.actor=()=>cat;\n  function pose(dt,camera,moved,');
    await route.fulfill({response,body});
  });
}
export async function check({page,run,shot,sheet}){
  const results=[];
  for(const [coat,side] of [['ginger',0],['calico',0],['tuxedo',.52],['silver',-.59],['bobtail',.23]]){
    await page.evaluate(([coat,side])=>{
      park.cat.visit('dairy');
      const wanted=coat==='bobtail'?'short-tailed':coat;
      for(let i=0;!actor().root.name.toLowerCase().startsWith(wanted);i++){
        if(i>6)throw new Error('Missing '+wanted);
        park.cat.change(coat);
      }
      step(13);go(0,-5.54);step(201);
      go(side*2.17,-3.21);
      const r=scene('Orbital dairy').position,p=park.cat.position;
      go((r.x-p.x)*.58,(r.z-p.z)*.58,10);
    },[coat,side]);
    const measure=n=>page.evaluate(async n=>{
      const T=await import('/vendor/three.module.min.js'),v=new T.Vector3();
      const saucer=scene('Tasting saucer').children[0].geometry;
      if(!saucer.boundingBox)saucer.computeBoundingBox();
      const {x:radius,y:rim}=saucer.boundingBox.max;
      if(radius>.43||radius<.41||rim>.19||rim<.18)throw Error('Unexpected saucer profile');
      const tags={};let clearance=1.3,chin=1.3,start=0,max=0,contact=0;
      for(let i=0;i<n;i++){
        step();
        const cat=actor(),r=scene('Orbital dairy'),tongue=scene('Milk lap');
        cat.root.updateWorldMatrix(true,true);
        if(tongue.visible){
          start++;max=Math.max(max,tongue.scale.y);
          const level=scene('Tasting saucer').children[1].position.y;
          if(Math.abs(tongue.position.y-tongue.scale.y-level)<.006){
            const edge=scene('Tasting saucer').children[1].scale.x;
            if(Math.hypot(tongue.position.x,tongue.position.z)-.03>edge)throw Error('Missing the milk');
            contact++;
          }
        }
        cat.root.traverseVisible(m=>{
          if(!m.isMesh)return;
          const a=m.geometry.attributes.position;
          for(let j=0;j<a.count;j++){
            v.fromBufferAttribute(a,j).applyMatrix4(m.matrixWorld).sub(r.position);
            const d=Math.hypot(v.x,v.z);
            if(v.y<=rim&&d<=radius+.002){
              const tag=m.parent===cat.body?'body':m.parent===cat.head?'head':m.parent.name||('other'+a.count);
              tags[tag]=Math.min(d,tags[tag]??1);
            }
            if(v.y<=rim)clearance=Math.min(clearance,d-radius);
            if(d<=radius)chin=Math.min(chin,v.y-rim);
          }
        });
      }
      return {tags,clearance,chin,start,max,contact};
    },n);
    const a=await measure(18);
    await shot(coat+'-down');
    const b=await measure(10);
    await shot(coat+'-lap');
    const c=await measure(40);
    const all=[a,b,c],row={coat,side,sideGap:Math.min(...all.map(r=>r.clearance)),
      verticalGap:Math.min(...all.map(r=>r.chin)),strokes:all.reduce((n,r)=>n+r.contact,0)};
    console.log(row,...all.map(t=>t.tags));results.push(row);
  }
  await run(()=>park.cat.visit('base'));
  for(const r of results){
    assert(r.strokes>0,r.coat+' milk reach');
    assert(r.sideGap>0&&r.verticalGap>0,r.coat+' collision');
  }
}
