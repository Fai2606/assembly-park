import * as T from '../vendor/three.module.min.js';
import { cue } from './disco-cue.js';

const {sin,cos,PI,max}=Math;
const {smoothstep,lerp}=T.MathUtils;

// The ordinary cat camera has just been aimed, so this is an absolute
// displacement on the beat. Neither drift nor a random kick carries over.
export function roomPulse(camera,show){
  if(!show||show.reduced||show.frozen)return;
  const beat=cos(show.p*2);
  camera.rotateX(.00092*beat);
  camera.rotateZ(.00053*sin(show.p));
}

// Pick a clear three-quarter view for each dancer. These are separate
// marks, even when two guests are of the same species. The standing eye
// line (ballroom coordinates) keeps the tripod still. The midpoint of the
// actual eyes (head coordinates) supplies a small amount of pan and tilt.
// cast | standing eye   | angle, range, height | frame h,w | eyes y,z | trim
const cuts=[
  [ 0,-4.61,1.67,-1.23, 1.81,2.38, .96,  .98,1.12,    0,.145,-.046], // horse
  [ 3, 2.67,1.28,-3.00,  .35,2.12, .67, 1.22,1.21, -.03,.21,  .046], // cow
  [ 8, 3.72, .63, 5.74, 2.66,1.76, .19, 1.02,1.08,  .08,.16, -.183], // dachshund
  [ 4, 3.49,1.70,-2.81, -.16,2.37,1.08,  .81,1.18,  .02,.09, -.064], // crane
  [10,-2.79, .67, 4.91, -.074,1.82,.22, 1.15,1.12, -.01,.12, -.148], // sheep
  [ 1,-3.88,1.66,-3.11,  .03,2.17, .96,  .99,1.03,    0,.145,-.056], // zebra
  [ 5, 5.23, .63,-1.16,-2.28,1.75, .32,  .91, .95,  .04,.22, -.031], // pig
  [ 2,-1.74,1.39,-3.55, -.093,1.91,.81,  .86, .89,  .60,.08, -.071], // goose
  [ 7, 2.83,2.05, 3.95,-2.69,2.41,1.09,  .94,1.09,  .13,.14, -.073], // camel
  [15, 5.04, .51, 5.02, 3.065,1.23,.32,  .66, .71, -.01,.12, -.043], // small sheep
  [ 9, 2.22,1.07, 4.83, 2.48,1.19, .62,  .71, .77,  .60,.08, -.071], // small goose
  [ 6, 6.23,1.18, 1.85,-2.97,1.89, .68,  .68, .75,  .04,.13, -.056]  // doe
];

function reaction(cat,t){
  const {ears,head,lids}=cat;
  const hear=s=>smoothstep(s,0,.123)*(1-smoothstep(s,.2,.37));
  const a=hear(t-.65),b=hear(t-1.15);
  const reply=.71*hear(t-.69)+hear(t-1.12);
  const close=smoothstep(t,1.81,1.914)*(1-smoothstep(t,2.006,2.16));
  const relax=1-smoothstep(t,2.56,2.95);
  ears.set(.82*a+.51*b,.74*reply,.635*(a+b));
  // Hats already hide the ears. A small double take still reads through
  // the crown, without moving anything independently of its head joint.
  const hat=ears.covered?.071*(a+b):0;
  head.rotation.set(-.018*relax+hat+.021*close,0,.052*relax-.4*hat);
  lids((1+relax)*(1-close)-1,0,0,.62*relax);
}

export function solo(show,camera){
  const {stage}=show,eye=camera.position.clone(),aim=camera.quaternion.clone();
  const point=new T.Vector3(),target=new T.Vector3(),forward=new T.Vector3();
  const bear=stage.getObjectByName('Resident DJ').getObjectByName('Balancing head');
  const marks=stage.children.filter(o=>o.name.startsWith('Dancing '));
  const heads=cuts.map(([id])=>marks[id].getObjectByName('Head'));
  let fov=camera.fov;
  function home(){
    camera.position.copy(eye);camera.quaternion.copy(aim);camera.fov=fov;
  }
  function lens(height,width,distance){
    camera.fov=360/PI*Math.atan(.5*max(height,width/camera.aspect)/distance);
  }
  function local(x,y,z,tx,ty,tz,height,width){
    stage.localToWorld(camera.position.set(x,y,z));
    stage.localToWorld(target.set(tx,ty,tz));
    camera.lookAt(target);
    lens(height,width,Math.hypot(x-tx,y-ty,z-tz));
  }
  function dj(t,steady){
    const push=steady?1:smoothstep(t,cue.freeze,.62);
    const age=t-cue.hit;
    const hit=steady?0:show.hit*(1-1.36*smoothstep(age,.042,.137));
    stage.worldToLocal(bear.getWorldPosition(point));
    const high=steady?6.59:lerp(6.59,point.y-.11,.58);
    // Offset the lens from the tonearm on the wall. The curled paw
    // finishes against the record, with both dark glasses still clear.
    const narrow=1-smoothstep(camera.aspect,.72,1.22);
    local(lerp(-.14,-.425,push),lerp(3.21,6.81,push),lerp(.84,-2.28,push),
      .037+.237*narrow,lerp(5.67,high,push)+hit*.062,-7.48,
      lerp(10,3.53,push)-hit*.167,lerp(6.23,4.29,push)-hit*.17);
    camera.rotateZ(.016*hit);
  }
  function dancer(t,steady){
    const count=(t-cue.start)/cue.cut,index=Math.floor(count);
    const [,x,y,z,a,d,h,height,width,ey,ez,trim]=cuts[index];
    const slide=steady?.68:count-index;
    const radius=d*(1+.146*(1-slide));
    const arc=steady?0:(index%2?1:-1)*.05*(slide-.5);
    if(steady)point.set(x,y,z);
    else{
      heads[index].localToWorld(point.set(0,ey,ez));
      stage.worldToLocal(point).lerp(target.set(x,y,z),.58);
    }
    const frame=1+.167*(1-slide);
    // Hold focal length through a nod so the whole room never pulses
    // in and out as a nose moves towards the lens.
    stage.localToWorld(camera.position.set(x+radius*sin(a+arc),h,z+radius*cos(a+arc)));
    point.y+=trim;
    camera.lookAt(stage.localToWorld(point));
    lens(height*frame,width*frame,Math.hypot(radius,y+trim-h));
    if(!steady){
      camera.rotateX(.0038*cos(2*show.p));
      camera.rotateZ(.0028*sin(show.p));
    }
  }
  function close(cat,t,steady,hatId){
    const covered=cat.ears.covered,party=hatId>=12,brim=hatId>=6&&hatId<9;
    const fast=steady?1:smoothstep(t,.034,.51);
    const push=steady?1:smoothstep(t,.51,2.35);
    const unit=cat.root.scale.x*cat.head.scale.x;
    cat.head.getWorldPosition(point);
    forward.set(0,0,1).applyQuaternion(cat.root.parent.quaternion);
    target.copy(point);
    const ground=cat.root.parent.position.y;
    const top=point.y+unit*(party?.669:covered?.405:.332);
    const frame=top-ground+.236;
    target.y=lerp(.5*(ground+top),point.y+unit*(party?.205:covered?.076:.042),fast);
    const dist=lerp(2.1,lerp(1.39,1.23,push),fast);
    camera.position.copy(point).addScaledVector(forward,dist);
    camera.position.y=target.y+.037;
    camera.lookAt(target);
    const height=party?1.099:covered?lerp(1.026,.91,push):lerp(.92,.752,push);
    const width=brim?.908:covered?.841:lerp(.88,.734,push);
    lens(lerp(frame,height*unit,fast),lerp(.955,width*unit,fast),dist);
  }
  return {
    play(cat,hatId){
      const {time:t,reduced:steady}=show;
      // The main loop supplies the normal focal length on every frame,
      // including an orientation change halfway through a shot.
      fov=camera.fov;
      reaction(cat,t-cue.end);
      if(t<cue.freeze)home();
      else if(t<cue.start)dj(t,steady);
      else if(t<cue.end)dancer(t,steady);
      else if(t<cue.return)close(cat,t-cue.end,steady,hatId);
      else{
        // A cut on the reverse angle avoids flying through the cat.
        home();
        if(!steady)camera.fov-=8*(1-smoothstep(t,cue.return,cue.duration));
      }
      camera.updateProjectionMatrix();
    },
    reset(){
      show.cancel();home();camera.updateProjectionMatrix();camera.updateMatrixWorld();
    }
  };
}
