// A planar aperture with the near plane at the exit. Only the park side
// of the door can enter the texture, including the part of the cat outside.
import * as T from '../vendor/three.module.min.js';
import {mobile} from './mobile.js?v=43.6';
import {lawn} from './land.js?v=43.6';
import {localMaterial} from './rooms.js?v=38';
import {gateZ,gateHeight} from './dairy-lab.js';
import {catFeet,catStride} from './footfalls.js?v=61';

const {PI,tan,hypot}=Math,{lerp,smoothstep}=T.MathUtils;
const plane=gateZ-.14,radius=2.047;
// The clear strip between the saucer meadow and the tree by the cattle.
const landing=new T.Vector3(82,lawn,-50),turn=PI+.22;
const rotation=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),turn);

// The doorway is a fixed near plane in park coordinates. A number of park
// batches (e.g. the rails) span the entire island. Build a smaller index
// once per visit, keeping every triangle that touches the exit half-space.
// The park owns the vertices. Nothing changes for the outdoor camera.
const exitPlane=new T.Plane().setFromNormalAndCoplanarPoint(
  new T.Vector3(0,0,1).applyQuaternion(rotation),landing);
function exitSlice(mesh){
  const source=mesh.geometry,position=source.attributes.position;
  const plane=exitPlane.clone().applyMatrix4(mesh.matrixWorld.clone().invert());
  const keep=new Uint8Array(position.count),v=new T.Vector3();
  for(let i=0;i<keep.length;i++)
    keep[i]=plane.distanceToPoint(v.fromBufferAttribute(position,i))>=-.01;
  const index=source.index?.array,n=index?.length??keep.length;
  const Index=keep.length>65534?Uint32Array:Uint16Array;
  const ids=new Index(n);
  let size=0;
  for(let i=0;i<n;i+=3){
    const a=index?index[i]:i,b=index?index[i+1]:i+1,c=index?index[i+2]:i+2;
    if(!keep[a]&&!keep[b]&&!keep[c])continue;
    ids[size++]=a;ids[size++]=b;ids[size++]=c;
  }
  if(size>.8*n)return;
  const cut=new T.BufferGeometry();
  cut.attributes={...source.attributes};
  cut.boundingSphere=source.boundingSphere;
  cut.setIndex(new T.BufferAttribute(ids.slice(0,size),1));
  return {mesh,source,cut,matrix:mesh.matrixWorld.clone()};
}

function prepareSlices(scene,slices,live){
  const queue=[];
  // Only large, static park and track meshes. Never clip an animated batch,
  // a visitor or a shader-deformed surface based on its resting pose.
  scene.traverseVisible(m=>{
    if(!m.isMesh||m.isInstancedMesh||m.isSkinnedMesh||!m.layers.isEnabled(0))return;
    const g=m.geometry,p=g.attributes.position;
    if(!p||(g.index??p).count<30000||p.usage!==T.StaticDrawUsage||
       g.drawRange.count!==Infinity||Array.isArray(m.material)||m.morphTargetInfluences)return;
    if(m.parent===scene&&m.material.isMeshToonMaterial||
       ['Parade scenery','Garden terrace','Aqua Express','Enamel house numbers','Dandelion meadow'].includes(m.parent.name)){
      if(!g.boundingSphere)g.computeBoundingSphere();
      if(g.boundingSphere.radius>70)queue.push(m);
    }
  });
  // Spread preparation across the milk cycle, not the door-opening shot.
  function next(){
    if(!live()||!queue.length)return;
    const part=exitSlice(queue.pop());
    if(part)slices.push(part);
    if(queue.length)requestAnimationFrame(next);
  }
  requestAnimationFrame(next);
}

const primed=new WeakSet();
// The first view across the threshold uses two shader variants (the
// offscreen target and the display). Build just the exit frustum's programs
// over several frames on a normal visit. A direct cold start hasn't seen
// the park yet, so fill one small render target behind the loading curtain.
function prime(renderer,scene,target,face,live){
  if(primed.has(renderer))return;
  const survey=new T.PerspectiveCamera(104,1.82,.1,1100);
  survey.layers.enable(1);survey.rotation.y=turn+PI;
  // Include the distant, first look from the bowl as well as the view on
  // the threshold. Large ground batches are submitted from the former
  // even when a survey at the exit itself would have culled them.
  survey.position.copy(landing).addScaledVector(exitPlane.normal,-30);
  survey.position.y+=2.92;
  const cabin=new T.PerspectiveCamera();
  cabin.layers.set(3); // The aperture program uses the interior light set.
  survey.updateMatrixWorld(true);
  const region=new T.Frustum().setFromProjectionMatrix(
    new T.Matrix4().multiplyMatrices(survey.projectionMatrix,survey.matrixWorldInverse));
  const visible=[];
  scene.traverseVisible(m=>{
    if(!(m.isMesh||m.isLine||m.isPoints||m.isSprite)||!survey.layers.test(m.layers))return;
    if(!m.frustumCulled||(m.isSprite?region.intersectsSprite(m):region.intersectsObject(m)))visible.push(m);
  });
  const batch=new T.Group();
  function enqueue(){
    if(!live()||renderer.getContext().isContextLost()||primed.has(renderer))return;
    const before=renderer.getRenderTarget();
    const cold=!!document.getElementById('opening');
    batch.children=cold?visible:visible.splice(0,48);
    try{
      renderer.setRenderTarget(null);
      if(!visible.length||cold)renderer.compile(face,cabin,scene);
      renderer.compile(batch,survey,scene);
      renderer.setRenderTarget(target);
      if(cold)renderer.render(scene,survey);
      else renderer.compile(batch,survey,scene);
    }finally{
      renderer.setRenderTarget(before);
      batch.children.length=0;
    }
    if(visible.length)requestAnimationFrame(enqueue);
    else primed.add(renderer);
  }
  requestAnimationFrame(enqueue);
}

export function fieldGate(room,actor){
  const target=new T.WebGLRenderTarget(192,192,{colorSpace:T.SRGBColorSpace});
  const light={value:0},time={value:0},crop={value:new T.Vector4()};
  const membrane=localMaterial(new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{field:{value:target.texture},light,time,crop},
    vertexShader:`
      varying vec2 p;
      void main(){
        p=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 p;
      uniform sampler2D field;
      uniform float light,time;
      uniform vec4 crop;
      void main(){
        vec2 d=p*2.-1.;
        float r=length(d);
        float border=smoothstep(.83,1.,r);
        float crackle=.72+.27*cos(118.*r+time*3.+6.*sin(atan(d.y,d.x+.0001)*6.+time*2.3));
        vec3 view=texture2D(field,(vec2(1.-p.x,p.y)-crop.xy)/crop.zw).rgb;
        view+=vec3(.074,.92,1.)*border*crackle*light;
        gl_FragColor=vec4(view,1.);
        #include <colorspace_fragment>
      }`
  }));
  const lens=new T.PerspectiveCamera(75,1,.05,1040);
  lens.rotation.y=turn+PI;lens.layers.enable(1);
  const face=new T.Mesh(new T.CircleGeometry(radius,64),membrane);
  face.position.set(0,gateHeight,plane);face.name='Field aperture';
  room.add(face);
  const start=room.position.clone();start.z+=plane;
  const eye=new T.Vector3(),saved=new T.Vector3(),angles=new T.Euler();
  const outside=v=>v.sub(start).applyQuaternion(rotation).add(landing);
  let at=-100,crossing=false,reef,live=true;
  const ray=new T.Vector3(),hidden=[];
  // At the threshold the camera can sit inside the disc's bounding sphere
  // while looking entirely back into the cabin. For this fixed XY doorway
  // at positive Z, at least one corner ray must point towards the plane.
  function facesExit(viewer){
    for(let i=0;i<4;i++){
      ray.set(i&1?1:-1,i&2?1:-1,.5).unproject(viewer);
      if(ray.z>viewer.position.z)return true;
    }
    return false;
  }
  // Keep the texture's pixels on the visible part of the aperture at
  // point-blank range. Project the four screen corners onto the door.
  function projection(viewer,d){
    let l=-radius,r=radius,b=-radius,t=radius;
    if(crossing&&d<2.4){
      let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
      for(let j=0;j<4;j++){
        ray.set(j&1?1:-1,j&2?1:-1,.5).unproject(viewer).sub(viewer.position);
        if(ray.z<=0){x0=-Infinity;x1=Infinity;y0=-Infinity;y1=Infinity;break;}
        const x=-eye.x-d*ray.x/ray.z,y=eye.y-gateHeight+d*ray.y/ray.z;
        x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
      }
      if(x0<r&&x1>l&&y0<t&&y1>b){
        l=Math.max(l,x0-.014);r=Math.min(r,x1+.014);
        b=Math.max(b,y0-.014);t=Math.min(t,y1+.014);
      }
    }
    crop.value.set(l+radius,b+radius,r-l,t-b).divideScalar(2*radius);
    lens.near=d;
    lens.projectionMatrix.makePerspective(eye.x+l,eye.x+r,
      gateHeight-eye.y+t,gateHeight-eye.y+b,d,lens.far);
    lens.projectionMatrixInverse.copy(lens.projectionMatrix).invert();
  }
  const pose=new T.Vector3(),aim=new T.Vector3();
  const slices=[];
  membrane.addEventListener('dispose',()=>{
    live=false;target.dispose();
    for(const {cut} of slices){
      cut.attributes={}; // The shared attributes belong to the original geometry.
      cut.dispose();
    }
    slices.length=0;
  });
  face.onBeforeRender=(renderer,scene,viewer)=>{
    // Room-only surface. Do not start another pass from the outdoor lens.
    if(!viewer.layers.isEnabled(3)||viewer===lens||!scene.isScene)return;
    eye.copy(viewer.position).sub(start);
    const d=-eye.z;
    if(d<=.04||eye.y>7.8)return;
    // The park moves even when the observer stands still. Draw once per
    // visible game frame. Save work with distance, not by skipping frames.
    if(time.value===at||!facesExit(viewer))return;
    at=time.value;
    const mid=mobile?448:768,close=mobile?704:1152;
    // Different thresholds on approach and retreat avoid reallocating the
    // same target repeatedly when the camera settles near a boundary.
    const size=d>(target.width>192?13:12)?192:
      d>(target.width>384?5.5:5)?384:d>(target.width>mid?2.7:2.4)?mid:close;
    if(target.width!==size)target.setSize(size,size);
    lens.position.copy(viewer.position);outside(lens.position);
    projection(viewer,d);

    const output=renderer.getRenderTarget(),auto=renderer.autoClear;
    const shadows=renderer.shadowMap,update=shadows.autoUpdate;
    const visible=actor.visible,autoWorld=scene.matrixWorldAutoUpdate;
    if(crossing){saved.copy(actor.position);angles.copy(actor.rotation);}
    try{
      // The outer pass already updated the scene. The only moved object
      // here is the crossing actor, updated explicitly in both directions.
      scene.matrixWorldAutoUpdate=false;
      renderer.autoClear=true;shadows.autoUpdate=false;
      // Fish batches explicitly disable frustum culling. They are entirely
      // under the lake, below the solid meadow seen through this exit.
      reef??=scene.getObjectByName('Polar Lagoon')?.children.filter(n=>n.userData.fishIds)??[];
      for(const fish of reef)if(fish.visible){hidden.push(fish);fish.visible=false;}
      if(crossing){
        outside(actor.position);actor.quaternion.premultiply(rotation);
        actor.updateMatrixWorld(true);
      }else actor.visible=false;
      for(const {mesh,source,cut,matrix} of slices){
        if(mesh.geometry===source&&mesh.matrixWorld.equals(matrix))mesh.geometry=cut;
      }
      renderer.setRenderTarget(target);
      renderer.render(scene,lens);
    }finally{
      for(const {mesh,source,cut} of slices)if(mesh.geometry===cut)mesh.geometry=source;
      for(const fish of hidden)fish.visible=true;
      hidden.length=0;
      scene.matrixWorldAutoUpdate=autoWorld;
      actor.visible=visible;
      if(crossing){
        actor.position.copy(saved);actor.rotation.copy(angles);
        actor.updateMatrixWorld(true);
      }
      renderer.setRenderTarget(output);renderer.autoClear=auto;shadows.autoUpdate=update;
    }
  };
  return {
    prepare(renderer,scene){
      prepareSlices(scene,slices,()=>live);
      prime(renderer,scene,target,face,()=>live&&at<0);
    },
    show(t,open){
      time.value=t;
      face.visible=open>.012;
      light.value=smoothstep(open,.08,.88);
    },
    pass(t,cat,camera,origin,yaw,initialEye,initialAim,leave){
      crossing=true;
      const align=smoothstep(t,0,.48),straight=smoothstep(t,.06,.67);
      const reach=start.z-origin.z+5.34;
      const distance=reach*(t<.18?t*t/.36:t-.09)/(2.26-.09);
      const progress=Math.min(distance,reach);
      const p=actor.position;
      p.set(lerp(origin.x,start.x,straight),start.y,origin.z+progress);
      // Reset all Euler axes here. A quaternion past 90° can decompose
      // into equivalent half turns on X and Z, inverting the next yaw.
      actor.rotation.set(0,Math.atan2(Math.sin(PI-yaw),Math.cos(PI-yaw))*(1-align),0);
      catFeet(cat,progress*PI*2/(cat.root.scale.x*catStride(cat,.83)),1-smoothstep(t,2.1,2.26),.83);
      // The optical centre crosses only after all four corners of the
      // viewport fit inside the opening. The actor never changes scale.
      const tail=smoothstep(t,1.65,2.26);
      pose.set(p.x,p.y+lerp(1.61,2.09,tail),p.z-lerp(3.95,4.2,tail));
      aim.set(p.x,p.y+lerp(1.016,1.21,tail),p.z+1.58);
      camera.position.copy(pose);camera.lookAt(aim);
      camera.position.lerp(initialEye,1-align);camera.quaternion.slerp(initialAim,1-align);
      const margin=1.1/(tan(camera.fov*PI/360)*hypot(1,camera.aspect));
      if(t>.8&&camera.position.z>start.z-Math.min(.83,margin)){
        outside(p);actor.rotation.set(0,turn,0);
        outside(camera.position);camera.quaternion.premultiply(rotation);
        leave();
      }
      return t>=2.26?PI-turn:null;
    }
  };
}
