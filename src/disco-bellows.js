import {stageJump} from './stage-jump.js';
import * as T from '../vendor/three.module.min.js';
import {group,performer,floorShade,PI,sin,cos} from './scenics.js?v=54';
import {seat,cushion,lounge} from './ballroom-plan.js?v=76';
const {min,max}=Math;

function seatGuest(g,i){
  const guest=lounge[i][3];
  if(!guest)return null;
  const [kind,z,yaw,scale,phase]=guest;
  const visitor=group(g,seat.left,0,z,yaw);
  const {head,body}=performer(visitor,kind,scale);
  const pose=stageJump(body);
  const shade=group(g,seat.left,0,z);
  floorShade(shade,0,[[0,0,.38,.267,.76]]);
  return (p,show)=>{
    const t=(p/PI+phase)%2;
    const u=min(1,t/1.61),jump=4*u*(1-u);
    const left=t>1.61?.052*sin((t-1.61)*PI/.39)**2:0;
    const top=seat.height-left;
    const time=(t>1.805?t-2:t)/1.61;
    visitor.position.y=top+body.scale.y*pose(time)+jump*(1.05+.31*max(0,sin(.125*p+i)));
    shade.position.y=top+.008;
    shade.scale.setScalar(1-.62*jump);
    const energy=show?.reduced?.65:1+.17*(show?.hype??0);
    // Let the breast turn in the air, returning to square before contact.
    body.rotation.y=.226*jump*sin(.5*p)*energy;
    head.rotation.set((.33*sin(t*PI-.44)+.075*sin(2*p))*energy,
      (.31*cos(.5*p)+.122*sin(p))*energy,.149*energy*sin(p-.35));
    return left;
  };
}

function bench({g,cloth,lo,hi},i){
  const bounce=seatGuest(g,i);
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
    tick(p,show){
      const left=bounce?bounce(p,show):0;
      if(!pressed)contact=drop=0;
      pressed=false;depress(left);
    }
  };
}

export function springSeats(groups){
  const seats=groups.map(bench);
  return {
    tick(p,show){for(const s of seats)s.tick(p,show);},
    floor(x,z){
      const hit=cushion(x,z);
      return hit&&hit.v<=seat.edge?seats[hit.i].top:0;
    },
    press(i,dt){return seats[i].press(dt);}
  };
}
