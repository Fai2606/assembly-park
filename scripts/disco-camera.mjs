// Follow the actual pitch and turn lag through the room and stairway.
export async function orbitBallroom(){
  const {hall,stairPoint,stair,level}=await import('/src/ballroom-plan.js?v=76');
  const {T,renderer,world,tick}=window.park,cat=world.explore.cat;
  renderer.setAnimationLoop(null);window.manual=true;
  renderer.setPixelRatio(1);
  const {hypot,PI}=Math;
  cat.visit('ballroom');tick();
  const stage=world.scene.getObjectByName('Record ballroom');
  const local=(x,y,z)=>stage.localToWorld(new T.Vector3(x,y,z));
  const turn=cat.bearing;
  const {eye,actor}=window.shot;
  renderer.setSize(eye.aspect<1?120:192,eye.aspect<1?240:132,false);
  let frames=0,clipped=0,short=0,worst=0,step=0,minRange=10;
  let prior,previousFov,zoomStep=0;
  const failures=[],v=new T.Vector3(),vp=new T.Matrix4();
  function check(place,open){
    const cam=window.shot.eye;
    if(prior)zoomStep=Math.max(zoomStep,Math.abs(cam.fov-previousFov));
    previousFov=cam.fov;
    cam.updateMatrixWorld();
    vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
    let crop=0;
    actor.traverseVisible(n=>{
      if(!n.isMesh||n.material.transparent||!n.layers.test(cam.layers))return;
      const a=n.geometry.attributes.position;
      for(let i=0;i<a.count;i++){
        v.fromBufferAttribute(a,i).applyMatrix4(n.matrixWorld).applyMatrix4(vp);
        crop=Math.max(crop,Math.abs(v.x),Math.abs(v.y));
      }
    });
    const range=hypot(cam.position.x-cat.position.x,cam.position.z-cat.position.z);
    const jump=prior?Math.abs(cam.position.y-prior.y):0;
    prior=cam.position.clone();
    if(crop>1)clipped++;
    if(open&&range<3.65)short++;
    if(open)minRange=Math.min(minRange,range);
    worst=Math.max(worst,crop);step=Math.max(step,jump);
    if((crop>1||open&&range<3.65||jump>.5)&&failures.length<32)
      failures.push([place,+crop.toFixed(3),+range.toFixed(3),+jump.toFixed(3)]);
    frames++;
  }
  function orbit(label,x,y,z,open=false){
    cat.position.copy(local(x,y,z));cat.pan(turn-cat.bearing,0);
    for(let i=0;i<20;i++)tick();
    prior=null;
    for(let i=0;i<96;i++){
      cat.pan(PI/48,0);tick();
      check(label+'/'+i,open);
    }
  }
  orbit('dance floor',0,0,1.9);
  orbit('sheep',-3.12,0,1.41);
  orbit('exit',0,0,8.68,true);
  for(const k of [5,13,21])orbit('step'+k,...stairPoint(k));
  for(const k of [8,16,21])orbit('right'+k,...stairPoint(k,0,1));
  orbit('upper',hall.balconyView.x,level,hall.balconyView.z);
  orbit('corner',-13.52,0,8.23);
  // Walk the full turn, keeping the camera moving. Step through the
  // landing and then back down without resetting the rig.
  cat.position.copy(local(stair.x,0,6.98));cat.pan(turn-cat.bearing,0);
  for(let i=0;i<20;i++)tick();
  prior=null;
  const walk=(x,z,label)=>{
    const dest=local(x,0,z);
    for(let n=0;n<55;n++){
      const d=dest.clone().sub(cat.position),r=hypot(d.x,d.z);
      if(r<.18)return;
      cat.pad({heading:Math.atan2(d.x,-d.z),force:Math.min(.78,r*2),touch:true,freeLook:true});
      cat.pan(.04,0);tick();
      check(label+'/'+n,false);
    }
    throw new Error('Stuck at '+label+' '+stage.worldToLocal(cat.position.clone()).toArray());
  };
  const stairs=i=>{const [x,,z]=stairPoint(i);walk(x,z,'walk'+i);};
  for(let i=0;i<=stair.count;i+=2)stairs(i);
  walk(-9.2,-6.61,'landing');
  for(let i=stair.count;i>=0;i-=2)stairs(i);
  walk(stair.x,6.98,'bottom');cat.releasePad();
  // Approach the same corner from the runner. A sideways cat takes up
  // more horizontal space in portrait than one facing the stage.
  cat.position.copy(local(0,0,8.68));prior=null;
  for(let j=0;j<20;j++)tick();
  walk(0,8.23,'start');walk(-4.4,8.23,'aisle-a');walk(-9,8.23,'aisle-b');
  walk(-13.6,8.23,'corner');cat.releasePad();
  const spin=label=>{
    for(let j=0;j<24;j++)tick();
    prior=null;
    for(let j=0;j<96;j++){cat.pan(PI/48,0);tick();check(label+'/'+j,false);}
  };
  spin('entry');
  walk(-13.856,8.23,'wall');walk(-13.39,8.23,'back');cat.releasePad();
  spin('back');
  const gl=renderer.getContext().getError();
  return {frames,clipped,short,worst,step,zoomStep,minRange,gl,failures};
}
