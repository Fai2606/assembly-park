import * as T from '../vendor/three.module.min.js';

// Keep the load/unload margins independent of the visible edge. A late
// generator, a teleport or a reversal must also pass through this ramp.
export function reefFade(){
  let amount=0,group;
  const copies=new Map(),originals=new Map();
  function restore(){
    for(const [node,material] of originals)node.material=material;
    for(const mat of copies.values())mat.dispose();
    copies.clear();originals.clear();
  }
  function clone(source){
    if(copies.has(source))return copies.get(source);
    const mat=source.clone();
    mat.transparent=true;
    mat.forceSinglePass=true;
    mat.onBeforeCompile=source.onBeforeCompile;
    mat.customProgramCacheKey=source.customProgramCacheKey;
    copies.set(source,mat);
    return mat;
  }
  function clear(){
    restore();group=null;amount=0;
  }
  function update(root,distance,range,dt){
    const goal=T.MathUtils.clamp((range-distance)/20,0,1);
    amount+=T.MathUtils.clamp(goal-amount,-dt/.38,dt/.55);
    root.visible=amount>0;
    if(amount<=0||amount>=1){
      if(group){restore();group=null;}
    }else{
      if(!group){
        group=root;
        root.traverse(node=>{
          if(!node.material)return;
          const m=node.material;
          originals.set(node,m);
          node.material=Array.isArray(m)?m.map(clone):clone(m);
        });
      }
      const alpha=T.MathUtils.smoothstep(amount,0,1);
      for(const [src,mat] of copies)mat.opacity=src.opacity*alpha;
    }
    return amount;
  }
  return {update,clear};
}

// Compact mobile schools in place. Opacity follows the fish occupying
// a slot in this frame, even if its neighbour was culled in the last.
export function schoolFade(batch){
  const alpha=new T.InstancedBufferAttribute(new Float32Array(batch.instanceMatrix.count),1);
  batch.geometry.setAttribute('seaAlpha',alpha.setUsage(T.DynamicDrawUsage));
  const mat=batch.material=batch.material.clone();
  mat.transparent=true;mat.forceSinglePass=true;
  mat.userData.school=true;
  mat.customProgramCacheKey=()=>'reef-school';
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float seaAlpha; varying float fogAlpha;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nfogAlpha=seaAlpha;');
    shader.fragmentShader='varying float fogAlpha;\n'+shader.fragmentShader
      .replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.a*=fogAlpha;');
  };
}
