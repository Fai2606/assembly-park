import { MathUtils,Vector3 } from '../vendor/three.module.min.js';
import { Figure } from './menagerie.js?v=54';

const {smoothstep:ramp,clamp}=MathUtils;
const {min,max,sqrt,sin,cos,atan2,hypot}=Math;
const profiles=[
  // Press, mid-air fold, toe curl, forward catch and recovery (seconds).
  [.048,.052,.78,.094,.116], // pigeon
  [.039,.032,.45,.102,.168], // pelican
  [.049,.055,.83,.086,.128], // toucan
  [.046,.039,.55,.105,.145]  // mallard
];

// Replace the player's one 24-triangle rod with two rigid 12-triangle
// pieces. Keep the existing toes and web together around the toe hinge.
export function splitLeg(hip,colour){
  hip.children[0].geometry.translate(0,.161,.035);
  for(let i=0;i<2;i++){
    const bone=new Figure(hip);
    bone.rod(colour,[0,.008,0],[0,-.121,0],i?.023:.026,i?.019:.023,4);
    bone.finish();
  }
  articulate(hip,0,0,0);
}

function segment(bone,y,z,dy,dz){
  bone.position.set(0,y,z);
  bone.rotation.x=atan2(-dz,-dy);
  bone.scale.y=hypot(dy,dz)/.113;
}

// Solve in the bird's sagittal plane. +Z is forward. The knee stays
// inside the plumage and the exposed intertarsal joint folds backwards.
function articulate(hip,lift,sweep,curl){
  const [toes,upper,lower]=hip.children;
  // The bevel on the old toes projected .00273 below the support.
  const y=-.15827+lift,z=-.035+sweep,dy=y+.003,dz=z+.015;
  const back=sqrt(max(0,.113**2/(dy*dy+dz*dz)-.25));
  const h=dy*.5-dz*back,k=dz*.5+dy*back;
  segment(upper,-.003,-.015,h,k);
  segment(lower,h-.003,k-.015,dy-h,dz-k);
  toes.position.set(0,y,z);
  toes.rotation.x=curl;
}

export function birdJump(paving,lawn,perches){
  let travel=0,impact=Infinity,kick=Infinity,startX=0,startY=0,startZ=0;
  let hopping=false,flying=false,fromFlight=false;
  let road=0,startRoad=0,lastX=NaN,lastZ=NaN,lastYaw=0,lastLift=0;
  let kerb=0,startKerb=0,lastKerb=0;
  const plane=new Vector3(),previous=new Vector3();
  let probed=false,facing=0;
  function pavement(x,z,y,yaw){
    if(!paving||Math.abs(y-lawn)>.15){lastKerb=0;lastX=NaN;return 0;}
    if(Math.abs(x-lastX)+Math.abs(z-lastZ)<.001&&Math.abs(yaw-lastYaw)<.02)return lastLift;
    lastX=x;lastZ=z;lastYaw=yaw;
    const s=sin(yaw),c=cos(yaw);
    const a=x+.053*s,b=z+.053*c;
    // Centre and the contact patch at the front of each foot, in world units.
    const surface=max(paving(x,z),paving(a-.05*c,b+.05*s),paving(a+.05*c,b-.05*s));
    lastLift=surface>y&&surface-y<.16?surface-y:0;
    // The long primaries can still be over the raised edge or its paint
    // when both feet have landed on grass. Fold them a little higher.
    const tail=max(paving(x-.29*s,z-.29*c),paving(x-.43*s,z-.43*c),paving(x-.58*s,z-.58*c),
      paving(x+.21*s,z+.21*c));
    lastKerb=tail-y<.16?clamp((tail-y-lastLift)*2.1,0,.23):0;
    return lastLift;
  }
  function reset(){
    impact=kick=Infinity;
    probed=false;
    travel=road=startRoad=kerb=startKerb=0;hopping=flying=fromFlight=false;
  }
  function push(p,inHop){
    startX=p.x;startY=p.y;startZ=p.z;
    startRoad=road;
    kick=inHop?Infinity:0;
  }
  // Accumulate only steps the terrain accepted. A hop in place at a
  // blocked edge mustn't draw the feet backwards. Exclude host motion.
  function step(first,distance){
    if(first){startRoad=road;startKerb=kerb;}
    travel=(first?0:travel)+distance;
  }

  function pose(dt,rig,kind,ground,u,height,stride,swing,flare,normal,track,remaining,heading){
    const {bird,joints,swivel,breast,throat,depth}=rig;
    const [press,fold,curl,catchZ,settle]=profiles[kind];
    const scale=bird.scale.y,arc=height/scale;
    let y=0,z=0,bend=0,footY=0,footZ=0,toe=0,free=0;
    if(ground){
      kick=Infinity;
      if(flying||hopping&&!u){
        fromFlight=flying;
        impact=0;
      }
      impact+=dt;
      if(u){
        // Keep the support fixed as the collision centre starts its arc.
        // A second hop uses the previous compression as its preparation.
        const release=ramp(u,.132,.371),load=ramp(u,0,.077)*(1-ramp(u,.077,.174));
        const depart=ramp(u,.086,.177)*(1-release);
        const catchUp=ramp(u,.76,.97);
        const lag=MathUtils.clamp(-travel/scale,-.2,.2)*(1-release);
        bend=load;
        y=-arc*(1-release)-press*load+.024*depart+.024*catchUp;
        z=lag*.82;
        free=ramp(u,.17,.47)*(1-ramp(u,.52,.81));
        const reach=ramp(u,.54,.8)*(1-ramp(u,.84,1));
        const trail=ramp(u,.132,.32)*(1-ramp(u,.34,.6));
        const direction=stride<0?-.66:1;
        footZ=lag-z+direction*(catchZ*reach-.078*trail);
        toe=curl*(.85*trail-.085*free)-.12*reach;
        // Peel off the tips last, then point the whole foot for contact.
        footY=fold*free-.024*(depart+catchUp)-.017*reach;
        footY=max(footY,.134*max(0,sin(toe))+.002*ramp(u,.132,.17)-arc-y);
        bird.rotation.x*=release*(1-catchUp);
      }else if(impact<settle){
        // Touch before taking weight. The shoulder, breast and head
        // descend together while the same sole vertices remain planted.
        const t=impact/settle;
        bend=ramp(t,0,.31)*(1-ramp(t,.31,1));
        y=.024*(1-ramp(t,0,.31))-press*bend*(fromFlight?1.09:1);
        footY=-y;
      }
    }else{
      kick+=dt;
      if(kick<.126){
        // The flight vector and camera already move on the first tick.
        // Limit visual lag to the initial push, even on fast roof launches.
        const release=ramp(kick,.019,.091);
        const lift=min(.55,(bird.position.y-startY)/scale);
        const forward=(bird.position.x-startX)*sin(bird.rotation.y)+(bird.position.z-startZ)*cos(bird.rotation.y);
        const lag=-MathUtils.clamp(forward/scale,-.116,.116)*(1-release);
        const stretch=ramp(kick,.015,.045)*(1-ramp(kick,.045,.115));
        bend=ramp(kick,0,.015)*(1-ramp(kick,.015,.036));
        y=-lift*(1-release)-press*bend+.029*stretch;
        z=.78*lag;
        footY=press*bend-.029*stretch;
        footZ=lag-z-.038*stretch*release;
        toe=curl*.58*ramp(kick,.026,.053)*(1-ramp(kick,.053,.126));
        swing*=release;
        bird.rotation.x*=release;
      }
      // Carry the feet out first, then open the toe pads into the flare.
      toe-=.15*flare;
      footZ+=.022*flare;
      footY-=.007*flare;
    }
    hopping=!!u;flying=!ground;
    // Blend the two levels in the free part of the hop. The shadow and
    // visual rig share this offset. Pilot, collision and chase use p unchanged.
    const p=bird.position;
    if(ground){
      const floor=normal||track?0:pavement(p.x+remaining*sin(heading),p.z-remaining*cos(heading),
        p.y-height-.315*scale,bird.rotation.y);
      road=u?startRoad+(floor-startRoad)*(floor<startRoad?ramp(u,.89,1):ramp(u,.14,.81)):floor;
      const clear=normal||track?0:lastKerb;
      kerb=u?startKerb+(clear-startKerb)*ramp(u,.19,.75):clear;
    }else{
      kerb=0;
      road=kick<.126?startRoad*(1-ramp(kick,.019,.126)):
        flare&&!normal&&!track?pavement(p.x,p.z,lawn,bird.rotation.y)*flare:0;
    }
    const brace=kerb*(.155+.16*bend);
    y+=road/scale+brace;
    footY-=brace;
    // The host supplies its current tangent, even when it moves. On the
    // graded tunnel road use the same two endpoints as projectRoad.
    let along=0,across=0;
    const contact=ground?1-ramp(u,.13,.34)+ramp(u,.74,.97):0;
    if(contact&&(normal?.y>0||track)){
      let x,z;
      if(track){
        const path=track.road.p;
        let lo=0,hi=path.length-1;
        while(hi-lo>1){
          const m=(lo+hi)>>1;
          if(path[m].s<track.s)lo=m;else hi=m;
        }
        const a=path[lo],b=path[hi],slope=(b.y-a.y)/(b.s-a.s)**2;
        x=slope*(b.x-a.x);z=slope*(b.z-a.z);
      }else{
        x=-normal.x/normal.y;z=-normal.z/normal.y;
      }
      const c=cos(bird.rotation.y),s=sin(bird.rotation.y);
      along=clamp(x*s+z*c,-.52,.52)*contact;
      across=clamp(x*c-z*s,-.42,.42)*contact;
    }
    if(!ground||u>.15||!perches.resting)probed=false;
    const probe=ground&&!u&&perches.resting&&normal&&(!probed||previous.distanceToSquared(normal)>.006||
      Math.abs(bird.rotation.y-facing)>.1);
    if(probe){probed=true;previous.copy(normal);facing=bird.rotation.y;}
    breast.position.set(0,y,z);
    swivel.position.set(0,throat+y,depth+z);
    for(const joint of joints){
      const {s,hip,shoulder}=joint;
      shoulder.position.set(s*.169,.083+y,.113+z);
      shoulder.rotation.z+=s*(.067*bend+kerb);
      hip.position.set(s*.087,-.13+y,z);
      hip.rotation.x=ground?0:swing;
      if(probe){
        const c=cos(facing),f=sin(facing);
        const h=perches.toePlane(scale*(s*.087*c+.07*f),scale*(-s*.087*f+.07*c),plane);
        joint.support=h===null?null:h/scale;
        if(h!==null){
          joint.along=clamp(-(plane.x*f+plane.z*c)/plane.y,-.52,.52);
          joint.across=clamp(-(plane.x*c-plane.z*f)/plane.y,-.49,.49);
        }
      }
      const local=probed&&joint.support!=null;
      const fore=local?joint.along:along,side=local?joint.across:across;
      const floor=(local?joint.support-.07*fore:side*s*.087)+fore*(footZ+z-.035)+.02673*(hypot(1,fore,side)-1);
      articulate(hip,footY+s*.005*free+floor,footZ+s*.009*free,toe+s*.042*free-atan2(fore,1));
      hip.children[0].rotation.z=atan2(side,hypot(1,fore));
    }
    return road;
  }
  return {reset,push,step,pose};
}
