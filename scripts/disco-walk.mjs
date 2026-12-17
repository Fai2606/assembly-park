// Optional real input and pixel checks for the Disco. All additions
// live in the isolated browser page and use ordinary scene.add().
export async function exerciseBallroom(){
  const {stairPoint,stair,level,lightSwitch}=await import('/src/ballroom-plan.js?v=76');
  const {T,world,renderer,tick}=window.park;
  const cat=world.explore.cat;
  renderer.setAnimationLoop(null);window.manual=true;
  renderer.setPixelRatio(1);renderer.setSize(256,160,false);
  cat.visit('ballroom');tick();
  const stage=world.scene.getObjectByName('Record ballroom');
  const at=(x,y,z)=>stage.localToWorld(new T.Vector3(x,y,z));
  const local=()=>stage.worldToLocal(cat.position.clone());
  const {eye,scene}=window.shot;
  eye.position.copy(at(0,1.12,11.16));eye.lookAt(at(0,.34,8.68));
  eye.aspect=1.6;eye.fov=47;eye.updateProjectionMatrix();
  // Add two aligned blockers, one behind the cat and one off to the
  // side, all with a shared material and no visibility hints.
  const g=new T.Group(),paint=new T.MeshBasicMaterial({color:0xffffff,fog:false,toneMapped:false});
  const geometry=new T.BoxGeometry(1.59,1.68,.14);
  const panel=(x,z)=>{
    const m=new T.Mesh(geometry,paint);
    m.position.copy(at(x,.66,z));m.quaternion.copy(stage.getWorldQuaternion(new T.Quaternion()));
    m.layers.set(3);g.add(m);return m;
  };
  scene.add(g);
  panel(0,10.07);panel(0,9.61);
  panel(0,7.43);panel(1.6,10.07);
  const gl=renderer.getContext();
  function read(color){
    paint.color.setHex(color);renderer.render(scene,eye);
    const data=new Uint8Array(4);
    gl.readPixels(128,80,1,1,gl.RGBA,gl.UNSIGNED_BYTE,data);
    return data[1];
  }
  const opacity=(read(0xffffff)-read(0))/255;
  scene.remove(g);geometry.dispose();paint.dispose();
  if(opacity<.98)throw Error('Unexpected transparency '+opacity);
  let frames=0;
  const frame=()=>{tick();frames++;};
  function walk(x,z,limit=45){
    const dest=at(x,0,z);
    for(let i=0;i<limit;i++){
      const d=dest.clone().sub(cat.position),range=Math.hypot(d.x,d.z);
      if(range<.2){cat.releasePad();return;}
      cat.pad({heading:Math.atan2(d.x,-d.z),force:Math.min(1,range*1.7),touch:true,freeLook:true});
      frame();
    }
    throw new Error('Walk failed heading to '+[x,z]+' from '+local().toArray());
  }
  // Re-enter from the foyer without resetting the room. Exercise the
  // switch again at different beats, including after a complete routine.
  const beats=[7,43,103,170];
  for(const delay of beats){
    cat.walkToButton();
    for(let i=0;i<120&&!window.inSolo();i++)frame();
    if(!window.inSolo())throw new Error('Solo never started at '+local().toArray());
    for(let i=0;i<delay;i++)frame();
    walk(0,2.34,19);walk(-3.12,2.34);walk(-3.12,1.35);walk(-3.12,2.34);
    walk(-5.28,2.34);walk(0,2.34);walk(0,8);walk(0,12);
    if(window.inSolo()||gl.getError())throw new Error('Failed to exit the dance floor');
  }
  const foyer=local().toArray();
  // Use the pad to climb one flight, operate the lights and descend
  // on the opposite side. A closed landing or lip must fail this route.
  const step=(i,side)=>{
    const [x,y,z]=stairPoint(i,0,side);
    walk(x,z);
    if(Math.abs(local().y-y)>.22)throw Error('Missed step '+i+' at '+local().toArray());
  };
  walk(0,7.31);walk(stair.x,7.31,70);
  for(let i=0;i<=stair.count;i+=2)step(i,-1);
  walk(-9.2,-6.59);walk(...lightSwitch);
  for(let i=0;i<14;i++)frame();
  const control=local().toArray();
  if(Math.abs(control[1]-level)>.21)throw Error('House lights unreachable');
  walk(-8.76,-9.42);walk(0,-9.42,60);walk(8.76,-9.42,60);
  walk(9.2,-6.59);
  for(let i=stair.count;i>=0;i-=2)step(i,1);
  walk(-stair.x,7.31);walk(0,7.31,70);walk(0,14.63);walk(-7.45,14.63,60);
  const lobby=local().toArray();
  if(gl.getError()||Math.abs(lobby[1])>.1)throw Error('Failed to return to the lift');
  return {opacity,visits:beats.length,foyer,frames,control,lobby};
}
