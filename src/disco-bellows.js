import * as T from '../vendor/three.module.min.js';
import {group,performer,floorShade,PI,sin,cos} from './scenics.js?v=54';
import {seat,cushion} from './ballroom-plan.js?v=76';
const {min,max}=Math;

function bench({g,cloth,lo,hi},i){
  const z=[.296,.18,.32][i];
  const visitor=group(g,seat.left,0,z,[.99,-1.18,.72][i]);
  const {head,body}=performer(visitor,['hen','rabbit','goose'][i],[.91,1.03,.72][i]);
  const shade=group(g,seat.left,0,z);
  floorShade(shade,0,[[0,0,.38,.267,.76]]);

  // The back, roll and seat are a single mesh. Only the silk between
  // the stationary ends moves. Never push the outline through the trim.
  cloth.setUsage(T.DynamicDrawUsage);
  const points=[];
  for(let j=lo;j<hi;j++){
    const y=cloth.getY(j),x=cloth.getX(j);
    if(y<.33||Math.abs(x)>1.2)continue;
    const k=T.MathUtils.smoothstep(y,.33,.647);
    points.push([j,y,k*(1-T.MathUtils.smoothstep(x,-.31,.038)),k*T.MathUtils.smoothstep(x,-.09,.157)]);
  }
  let contact=0,pressed=false,drop=0,prev=0,prevDrop=0;
  function depress(left){
    if(left===prev&&drop===prevDrop)return;
    for(const [j,y,a,b] of points)cloth.setY(j,y-a*left-b*drop);
    cloth.clearUpdateRanges();
    cloth.addUpdateRange(lo*3,(hi-lo)*3);
    cloth.needsUpdate=true;
    prev=left;prevDrop=drop;
  }
  return {
    get top(){return seat.height-drop;},
    press(dt){
      pressed=true;contact+=dt;
      if(contact<.106){
        drop=.058*sin(contact*PI/.106)**2;
        depress(prev);return 0;
      }
      contact=drop=0;depress(prev);
      return 9.44;
    },
    tick(p){
      const t=(p/PI+[.076,1.018,.008][i])%2;
      const u=min(1,t/1.61),jump=4*u*(1-u);
      const left=t>1.61?.052*sin((t-1.61)*PI/.39)**2:0;
      const top=seat.height-left;
      visitor.position.y=top+jump*(1.05+.31*max(0,sin(.125*p+i)));
      shade.position.y=top+.008;
      shade.scale.setScalar(1-.62*jump);
      body.rotation.y=.21*jump*sin(.5*p);
      head.rotation.set(.31*sin(t*PI),.36*cos(.5*p),.095*sin(p));
      if(!pressed)contact=drop=0;
      pressed=false;depress(left);
    }
  };
}

export function springSeats(groups){
  const seats=groups.map(bench);
  return {
    tick(p){for(const s of seats)s.tick(p);},
    floor(x,z){
      const hit=cushion(x,z);
      return hit&&hit.v<=seat.edge?seats[hit.i].top:0;
    },
    press(i,dt){return seats[i].press(dt);}
  };
}
