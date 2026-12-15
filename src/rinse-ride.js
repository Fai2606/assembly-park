import * as T from '../vendor/three.module.min.js';
import {edge,place} from './decks.js?v=43.6';
import {cycle,sampleWash,pipeIn,pipeOut} from './washline.js?v=36.2';

const {smoothstep}=T.MathUtils;
const west=(v,x,y,z)=>place(v,-edge-x,y,z);
const {PI}=Math;

// Dolly along the visitor aisle, crane up past the pressure cylinder,
// then watch the return from the other side of the works. Keep the
// camera outside the glass so the waterline crosses the bear on screen.
const shots=[
  [0,-.52,3.18,7.96],[1.38,5,3.22,10.46],[3.1,12.5,3.01,12.83],
  [4.4,17.3,2.68,12.46],[6.5,22.91,1.95,12.34],[8.3,26.46,3.41,12.88],
  [9.38,29.42,5.28,11.98],[10.54,31.33,9.36,9.22],
  [11.98,31.2,10.38,1.18],[12.94,29.59,11.63,-7.01],
  [14.28,20.35,11.95,-10.32],[15.24,14.48,9.66,-11.92],
  [16.5,19.62,5.06,-14.18],[17.59,22.08,2.85,-14.37],
  [19.3,16.38,2.33,-14.28],[20.56,10.14,3.13,-14.34],
  [21.61,5.8,2.91,-14.43],[22.76,5.06,2.59,-14.06]
];
const spline=new T.CatmullRomCurve3(shots.map(([,x,y,z])=>west(new T.Vector3(),x,y,z)));
export function rinseRide(line,from,camera){
  const rideTime=line.insert(),start=from.clone(),first=camera.position.clone();
  const sight=camera.getWorldDirection(new T.Vector3()).multiplyScalar(5).add(first);
  const lens=new T.Vector3(),look=lens.clone(),actor={};
  let elapsed=0;
  return {actor,update(dt,p,view){
    elapsed+=dt;
    const age=rideTime(),t=Math.max(0,age),u=smoothstep(elapsed,0,.73);
    sampleWash(t,actor,true);
    actor.waiting=age<0;
    const {x,y,z,a,pitch,roll,stride,jump,swim}=actor;
    west(p,x,y,z).lerp(start,1-smoothstep(t,0,1.26));
    let i=1;
    while(i<shots.length-1&&shots[i][0]<t)i++;
    const part=T.MathUtils.clamp((t-shots[i-1][0])/(shots[i][0]-shots[i-1][0]),0,1);
    spline.getPoint((i-1+part)/(shots.length-1),lens);
    const rise=smoothstep(t,9.2,9.9)*(1-smoothstep(t,10,11));
    const exit=smoothstep(t,cycle-.04,22.76);
    look.copy(p);look.y+=1.03+.6*rise;
    view.up.set(0,1,0);view.position.lerpVectors(first,lens,u);
    view.lookAt(look.lerp(sight,1-u));
    const walk=stride*smoothstep(t,0,.33);
    return {yaw:a+PI/2,pitch:-pitch,roll,walk,jump,swim,
      travel:t>=pipeIn&&t<=pipeOut,exit,done:exit===1};
  }};
}
