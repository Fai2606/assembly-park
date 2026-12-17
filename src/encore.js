import { MathUtils } from '../vendor/three.module.min.js';
import { switches } from './routes.js?v=45';
import { edge,roof,place } from './decks.js?v=45';

const {smoothstep,smootherstep,lerp}=MathUtils;
export const stageFloor=roof+2.14, seat=.112, visit=8;
const raised=roof-7.74;
export function collect(mask,x,z,h){
  for(const [i,[a,b,y]] of switches.entries()){
    if(Math.abs(h-y)<.38&&Math.hypot(x-a,z-b)<1.4)mask|=1<<i;
  }
  return mask;
}
function sweep(t){
  // Ease for the first and last part only. Keep an even speed around
  // the far side, so that the animals behind the bear get time on screen.
  const start=1.12,span=visit-start-.69,ramp=.83;
  const u=MathUtils.clamp(t-start,0,span);
  const d=u<ramp?u*u/(2*ramp):u>span-ramp?span-ramp-(span-u)**2/(2*ramp):u-ramp/2;
  return d/(span-ramp);
}
// Progress belongs to one visit to Prism. A completed set unlocks the
// lift for the trip back to the lobby, even after returning to the car.
export function encore(){
  const s={mask:0,inside:false,stage:'idle',y:raised,age:0,open:0,
    get busy(){return ['lit','reveal','up','show','down'].includes(s.stage);},
    get meter(){return s.inside&&(!s.busy||s.stage==='lit')?s.mask:null;}};
  let startX=0,startZ=0;
  const cue=name=>{s.stage=name;s.age=0;};
  s.exit=()=>{
    s.inside=false;
    if(s.mask!==15)s.mask=0;
  };
  s.interrupt=()=>{
    s.exit();
    // Switching views or resetting mid-ride must not leave a half-open
    // shutter, nor resume the old camera shot on the next dismount.
    if(s.busy){s.y=seat;s.open=0;cue('ready');}
  };
  s.preview=mode=>{
    if(mode==='last')s.mask=7;
    if(mode==='encore'){s.mask=15;cue('reveal');}
  };
  s.contact=(x,z,level,h,keys)=>{
    if(level===3&&x< -edge){
      s.inside=true;
      if(s.stage==='idle'){
        if(keys){
          for(const [i,key] of keys.entries())if(key.plate.lit)s.mask|=1<<i;
        }else s.mask=collect(s.mask,-x-edge,z,h);
        if(s.mask===15)cue('lit');
      }
    }else if(s.inside)s.exit();
    if(level===0&&s.stage==='ready'&&h<.26&&Math.hypot(x,z)<2.88){
      startX=x;startZ=z;cue('up');
    }
  };
  s.frame=(dt,camera,p,target)=>{
    s.age+=dt;
    const t=s.age;
    camera.up.set(0,1,0);
    if(s.stage==='lit'){
      // Let the last dial seat and its wave travel across the floor
      // before cutting to the descending platform.
      if(t>=1.12)cue('reveal');
    }else if(s.stage==='reveal'){
      s.y=lerp(raised,seat,smootherstep(t,0,3.56));
      // Stay inside the clear radius of the crossing bridges, below the
      // cornice and the machinery on the underside of the ceiling.
      const dolly=smoothstep(t,0,4);
      place(camera.position,1.2*(1-dolly),s.y+1.07+3.34*dolly,8.15+1.37*dolly);
      place(target,0,s.y+.2,0);
      if(t>=4.36)cue('ready');
    }else{
      const back=s.stage==='down',show=s.stage==='show';
      const progress=show?1:back?1-smootherstep(t,0,5.35):smootherstep(t,.68,6.03);
      s.y=lerp(seat,stageFloor,progress);
      s.open=smootherstep(s.y,roof-21,roof-5.21);
      const lead=show||back?0:1-smoothstep(t,0,.68);
      place(p,lead*startX,s.y,lead*startZ);
      // The camera also fits through the shutter. Swing past the rings of
      // animals, settling on the dedication again at the end of the visit.
      const a=show?Math.PI*2*sweep(t):0;
      const panorama=show?Math.sin(Math.PI*Math.min(1,t/visit))**2:0;
      const lookUp=back?0:smootherstep(progress,.23,.54)*(1-smootherstep(progress,.84,.983));
      const r=4.02+.28*smoothstep(progress,.992,1)+panorama*1.28-.66*lookUp;
      place(camera.position,r*Math.sin(a),s.y+2.46+panorama*1.4,r*Math.cos(a));
      place(target,0,s.y+1.28+.96*smoothstep(progress,.76,1)+panorama*.58+5.48*lookUp,0);
      if(show&&t>=visit-1e-9)cue('down');
      else if(back&&t>=5.35)cue('done');
      else if(!back&&!show&&t>=6.03)cue('show');
    }
    camera.lookAt(target);
  };
  return s;
}
