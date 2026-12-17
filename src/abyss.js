import {exchange} from './exchange.js?v=54';
import * as T from '../vendor/three.module.min.js';
import { Figure } from './works.js?v=54';
import { mobile, packSurface } from './mobile.js?v=43.6';
import { hatch, hall, sample, dock, dry, landing, waterline } from './passage.js?v=45';
import {storey,levels} from './decks.js?v=45';
import { operations } from './operations.js?v=57';

const {PI,sin,cos}=Math, tau=PI*2;
const shell=0x365c60,ink=0x13293b,steel=0x83a69f,brass=0xce9051,
  mint=0xb4e1c4,cream=0xfff0d2,red=0xb32f31,teal=0x26756c,amber=0xffbc6a;
const sides=[-1,1];
const glow=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
function quad(f,c,a,b,d,e){f.tri(c,a,b,d);f.tri(c,a,d,e);}
function finish(f,l){
  f.finish();
  l.finish().children.at(-1).material=glow;
}

function ring(s,r){
  const {x,y,pitch}=sample(s);
  return Array.from({length:20},(_,i)=>{
    const a=tau*i/20;
    return [x-r*cos(a)*sin(pitch),y+r*cos(a)*cos(pitch),r*sin(a)];
  });
}

// Both scenes see the same open tube, including the bend. Swap scenes
// only when the camera cannot see either end of it.
export function tidalShaft(park){
  const tube=new T.Group();
  tube.position.set(hatch.x,hatch.y,hatch.z);
  const f=new Figure(tube);
  let last=ring(4.6,hatch.r+.06);
  for(let j=1;j<=32;j++){
    const s=j===1?4.85:j===32?dock:18+(j-2)*Math.PI*8/29;
    const next=ring(s,hatch.r);
    for(let i=0;i<20;i++){
      const k=(i+1)%20;
      quad(f,i%5===2?ink:i%5===0?0x295069:0x173550,last[i],last[k],next[k],next[i]);
    }
    last=next;
  }
  for(let s=7;s<dock;s+=5.7){
    f.join(steel,ring(s-.22,4.08),ring(s,3.83));
    f.join(teal,ring(s,3.83),ring(s+.25,3.83));
    f.join(ink,ring(s+.25,3.83),ring(s+.53,4.08));
    f.join(s>dock-10?amber:mint,ring(s+.02,3.81),ring(s+.146,3.81));
  }
  f.finish().children[0].material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  park.add(tube);
  return tube;
}

function siphon(root){
  const f=new Figure(root),l=new Figure(root);
  const rim=ring(dock,hatch.r);
  for(let i=0;i<20;i++){
    const edge=k=>{
      const p=rim[k],scale=5.9/Math.max(Math.abs(p[1]+25),Math.abs(p[2]));
      return [30,-25+(p[1]+25)*scale,p[2]*scale];
    };
    const j=(i+1)%20;
    quad(f,steel,rim[i],rim[j],edge(j),edge(i));
  }
  f.box(shell,29.9,-12.05,0,.2,14.1,11.8);
  f.box(shell,35,-5,0,10,.3,11.8);
  f.box(ink,35,-30.9,0,10,.2,11.8);
  for(const s of sides){
    f.box(shell,35,-18,s*6,10,26,.22);
    for(let i=0;i<5;i++)l.box(cream,31.4+1.89*i,-14.6,s*5.86,.92,.27,.12);
    f.rod(brass,[31,-16,s*5.5],[40,-16,s*5.5],.25);
  }
  // Close the pool at the actual shoreline. A full-height box here
  // would cut across the outer lane one turn below the slipway.
  const sill=sample(dock+10).y-.38;
  f.box(ink,39.9,(sill-30.8)/2,0,.2,30.8+sill,11.8);
  for(const s of sides)f.box(ink,39.9,(sill+waterline)/2,5.46*s,.2,waterline-sill,.94);
  let shore;
  for(let j=3;j<28;j++){
    const a=sample(dock+j),b=sample(dock+j+1);
    if(a.y<=waterline&&b.y>waterline)shore=a.x+(waterline-a.y)/(b.y-a.y);
    const p=(q,z,h=0)=>[q.x,q.y+h,z];
    quad(f,shell,p(a,-5),p(b,-5),p(b,5),p(a,5));
    quad(f,ink,p(a,-5,-.71),p(b,-5,-.71),p(b,5,-.71),p(a,5,-.71));
    for(const s of sides){
      quad(f,steel,p(a,5*s),p(b,5*s),p(b,5*s,-.71),p(a,5*s,-.71));
      if(a.x>=40&&a.y<waterline){
        const z=s*5;
        const end=b.y>waterline?[shore,waterline,z]:p(b,z);
        quad(f,ink,p(a,z),end,[end[0],waterline,z],[a.x,waterline,z]);
      }
      quad(l,j%4===0?mint:cream,p(a,4.4*s,.035),p(b,4.4*s,.035),p(b,4.7*s,.035),p(a,4.7*s,.035));
      if(j%3===0)f.rod(red,p(a,s*4.86),p(a,s*4.86,1.096),.088);
      for(const h of [.45,1.09])f.rod(h>1?cream:brass,p(a,s*4.86,h),p(b,s*4.86,h),h>1?.064:.035);
    }
  }
  finish(f,l);
  const water=new T.Mesh(new T.PlaneGeometry(shore-30,11.8),new T.ShaderMaterial({
    uniforms:{time:{value:0}},side:T.DoubleSide,transparent:true,depthWrite:false,
    vertexShader:`varying vec2 p;varying float depth;
      void main(){
        p=position.xy-vec2(${(shore-30)/2},0.);
        vec4 eye=modelViewMatrix*vec4(position,1.);
        depth=-eye.z;
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`varying vec2 p;varying float depth;uniform float time;
      void main(){
        if(p.x>${40-shore} && abs(p.y)>5.)discard;
        float w=sin(p.x*5.+time*2.+sin(p.y*3.))+sin(p.y*7.-time*3.+cos(p.x*2.));
        float foam=min(1.,smoothstep(1.4,2.,w)+.9*smoothstep(-.64,-.24,p.x+.17*w));
        float lens=smoothstep(0.,1.65,abs(cameraPosition.y-(${hatch.y+waterline})));
        float alpha=(.39+.28*foam)*smoothstep(.45,5.4,depth)*mix(.18,1.,lens);
        gl_FragColor=vec4(mix(vec3(.01,.43,.58),vec3(.56,1.,.94),foam),alpha);
        #include <colorspace_fragment>
      }`
  }));
  water.rotation.x=-PI/2;water.position.set((30+shore)/2,waterline,0);root.add(water);
  return t=>water.material.uniforms.time.value=t;
}

// Draw to a tiny scissor on the real framebuffer before the normal scene
// clear. This warms the same colour-space programs and uploads textures
// without allocating another framebuffer or reading pixels back to JS.
function prime(renderer,scene,camera){
  const box=renderer.getScissor(new T.Vector4()),test=renderer.getScissorTest();
  try{
    renderer.setScissor(0,0,4,4);renderer.setScissorTest(true);
    renderer.render(scene,camera);
  }finally{
    renderer.setScissor(box);renderer.setScissorTest(test);
  }
}

export function underground(tube,surface){
  const scene=new T.Scene(),root=new T.Group(),factory=new T.Group();
  const throat=tube.clone(),pool=new T.Group(),approach=new T.Group();
  scene.add(root,throat);root.position.copy(tube.position);root.add(factory,pool,approach);
  const {lights}=surface;
  const key=new T.DirectionalLight(),fill=new T.HemisphereLight(),rim=new T.DirectionalLight();
  const position=new T.Vector3(5,10,4).normalize();
  const ivory=new T.Color(0xffedd9),sky=new T.Color(0xc3edff),bounce=new T.Color(0xfbb6a0);
  rim.position.copy(lights.rim.position);
  scene.add(key,fill,rim);
  const fog=scene.fog=new T.FogExp2(0x0a243f,.014);
  scene.background=fog.color;
  const wet=new T.Color(0x08778e),air=new T.Color(0x121b39),sea=new T.Color(0x2587ac);
  const flow=siphon(pool);
  const preview=new T.PerspectiveCamera(95,2.6,.1,125);
  preview.position.copy(root.position).add(new T.Vector3(22,-25,0));
  preview.lookAt(hatch.x+38,hatch.y-22,hatch.z);
  // Keep the same lights, fog and framebuffer but submit only new buffers.
  // The temporary list borrows leaf meshes without moving or reparenting them.
  const stage=new T.Scene(),pending=[],seen=new WeakSet();
  stage.fog=fog;stage.add(key.clone(),fill.clone(),rim.clone());
  stage.updateMatrixWorld();stage.matrixWorldAutoUpdate=false;
  const fixed=stage.children.length;
  // The steel leaves use a linear render target. Prime its two road
  // materials separately, before the first visible reflection.
  function prepareMirror(renderer,target){
    const last=renderer.getRenderTarget();
    try{
      renderer.setRenderTarget(target);
      for(const o of factory.children){
        if(!o.isMesh)continue;
        const sample=new T.Mesh(o.geometry,o.material);
        sample.frustumCulled=false;stage.add(sample);
        if(stage.children.length===fixed+2)break;
      }
      prime(renderer,stage,preview);
    }finally{stage.children.length=fixed;renderer.setRenderTarget(last);}
  }
  function warm(group){
    group.traverse(o=>{
      if(!o.isMesh||seen.has(o))return;
      seen.add(o);pending.push(o);
    });
  }
  function upload(renderer){
    if(!pending.length)return;
    let vertices=0,maps=0;
    const flags=[];
    try{
      while(pending.length&&flags.length<16){
        const o=pending[0],g=o.geometry,n=g.attributes.position.count;
        const texture=o.material.map||o.material.uniforms?.feed;
        if(flags.length&&(vertices+n>42000||texture&&maps>=2))break;
        pending.shift();vertices+=n;if(texture)maps++;
        if(mobile)packSurface(g);
        if(!g.boundingSphere)g.computeBoundingSphere();
        flags.push([o,o.frustumCulled,o.visible]);
        o.frustumCulled=false;o.visible=true;
        stage.children.push(o);
      }
      prime(renderer,stage,preview);
    }finally{
      for(const [o,cull,visible] of flags){o.frustumCulled=cull;o.visible=visible;}
      stage.children.length=fixed;
    }
  }
  warm(pool);warm(throat);
  const performances=[],build=exchange(factory,performances,approach);
  const assemble=operations(scene,surface,warm);
  let ready=false,room,lobby=false,started=false,floor=-1;
  function prepare(renderer,t,s,bear){
    if(s<0){if(!started)upload(renderer);return;}
    const first=!started;started=true;
    // Only a rehearsal link can start on the far side of the shutter.
    // During a drive never drain the remaining floors at a distance cutoff.
    const direct=first&&s>=landing-45;
    const height=bear?Math.max(0,bear.position.y-hall.y):0;
    const current=Math.min(levels-1,Math.floor((height+.25)/storey));
    const wanted=direct?current:bear?Math.min(levels-1,1+Math.ceil(Math.max(0,height-2)/storey)):0;
    const deadline=performance.now()+(mobile?3.6:2.45);
    if(!direct)upload(renderer);
    if(first&&s<17)return;
    if(!ready){
      do{
        ready=build.next().done;
        warm(factory);warm(approach);
      }while(!ready&&(first&&s>=36||performance.now()<deadline));
      if(!ready||s<36)return;
    }
    if(s<19||floor>=wanted)return;
    // Preserve the last bend, opening and automatic parking for driving.
    // Exhibit work resumes once the driver actually gets out.
    if(!direct&&lobby&&!bear&&s>landing-32)return;
    if(!direct&&lobby&&(s<50||s>=dry-13&&s<dry+8))return;
    do{
      const step=assemble.next();
      if(step.value?.reflection&&!direct)prepareMirror(renderer,step.value.reflection);
      if(step.value?.control)room=step.value.control;
      if(step.value?.lobby)lobby=true;
      if(step.value?.floor!=null)floor=step.value.floor;
      if(step.done){floor=levels-1;break;}
    }while(floor<wanted&&(direct||performance.now()<deadline));
    if(direct){
      // A direct view will upload its own visible buffers on the first draw.
      if(mobile)for(const o of pending)packSurface(o.geometry);
      pending.length=0;
    }
  }
  return {prepare,render(renderer,camera,t,car,shadow,s,bear){
    if(bear&&bear.parent!==scene)scene.add(bear);
    if(car.parent!==scene)scene.add(car,shadow);
    // Follow the lens, not the car. They can cross the pool several
    // metres apart, in the opposite order on the return journey.
    const depth=camera.position.y-hatch.y-waterline;
    const water=s<dock-9?1:s>dry+3?0:1-T.MathUtils.smootherstep(depth,-3.7,3.7);
    const inside=T.MathUtils.smootherstep(s,33,54);
    key.position.subVectors(lights.key.position,lights.key.target.position).normalize().lerp(position,inside);
    key.color.copy(lights.key.color).lerp(ivory,inside);
    key.intensity=T.MathUtils.lerp(lights.key.intensity,1.85,inside);
    fill.color.copy(lights.fill.color).lerp(sky,inside);
    fill.groundColor.copy(lights.fill.groundColor).lerp(bounce,inside);
    fill.intensity=T.MathUtils.lerp(lights.fill.intensity,1.87,inside);
    rim.color.copy(lights.rim.color);rim.intensity=lights.rim.intensity*(1-inside);
    fog.color.copy(air).lerp(wet,water).lerp(sea,1-inside);
    fog.density=T.MathUtils.lerp(.0108,.008+water*.037,inside);
    // The submerged U-bend shares space with the upper galleries. The
    // enclosed spiral separates the two views on the way in and out.
    const atHall=s>landing-45;
    throat.visible=pool.visible=!atHall;
    if(pool.visible)flow(t);
    // A short run of road is visible on the parking side of the shutter.
    // Keep it when the gate closes and the shaft is out of sight.
    approach.visible=ready&&s>36;
    factory.visible=approach.visible&&(!atHall||car.position.x>=hall.x+21||camera.position.x>hall.x+34);
    if(factory.visible)for(const run of performances)run(t);
    room?.update(t,atHall,camera,bear,car,renderer);
    // The underground set fits in 180 units. Preserve fine inlays at distance.
    const {near,far}=camera;
    camera.near=.16;camera.far=180;camera.updateProjectionMatrix();
    try{
      renderer.render(scene,camera);
    }finally{
      room?.restore();
      camera.near=near;camera.far=far;camera.updateProjectionMatrix();
    }
  }};
}
