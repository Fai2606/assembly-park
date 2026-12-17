import * as T from '../vendor/three.module.min.js';
import { mobile,packSurface } from './mobile.js?v=43.6';

// Visit builders generate their own geometry but borrow the park's animal
// materials and coat textures. Only explicitly local materials can be freed.
const owned=new WeakSet();
export function localMaterial(material){
  owned.add(material);
  return material;
}

export function visitGroup(parent,name,builder,layer=3){
  let root,build,content;
  function prepare(complete=false){
    if(content)return content;
    if(!root){
      root=new T.Group();
      root.name=name;
      build=builder(root);
    }
    // Build off-scene during the journey, one section per frame.
    let step;
    do{step=build.next();}while(complete&&!step.done);
    if(step.done){
      root.traverse(o=>{
        o.layers.set(layer);
        if(mobile&&o.geometry)packSurface(o.geometry);
      });
      parent.add(root);
      content=step.value;
      build=null;
    }
    return content;
  }
  function release(){
    if(!root)return;
    root.removeFromParent();
    const resources=new Set();
    root.traverse(o=>{
      if(o.isInstancedMesh)o.dispose();
      if(o.geometry)resources.add(o.geometry);
      if(owned.has(o.material)||o.userData.visitPanel){
        resources.add(o.material);
        if(o.userData.visitPanel)resources.add(o.material.map);
      }
    });
    for(const resource of resources)resource.dispose();
    root=build=content=null;
  }
  return {prepare,release,get current(){return content;},get root(){return content?root:null;}};
}
