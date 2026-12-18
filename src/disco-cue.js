// One beat every half second. The switch owns the short contact stop
// before time zero. The cut to the cat lands twelve beats after the drop.
export const cue=Object.freeze({
  freeze:.25,hit:1.08,start:1.5,end:7.5,return:10,duration:10.5,cut:.5
});
const tau=2*Math.PI;
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
function smooth(x){
  x=clamp(x,0,1);
  return x*x*(3-2*x);
}

export function discoCue(stage){
  const media=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  const show={
    stage,time:-1,p:0,rush:0,active:false,frozen:false,reduced:false,hit:0,hype:0,
    cancel(){
      show.active=show.frozen=false;
      show.time=-1;show.hit=show.hype=0;
    },
    // Keep phase continuous across a cut, a cancellation and the return.
    // Integrate only the portions of this frame in the freeze and the rush.
    advance(dt,motion,contact=0){
      show.reduced=!!media?.matches;
      if(contact>0&&show.time===-1){
        show.time=-contact;
        show.frozen=true;
        return 0;
      }
      let delta=motion,extra=0;
      if(show.time!==-1){
        const before=show.time;
        let t=before+dt;
        if(Math.abs(t)<1e-8)t=0;
        const fraction=dt>0?motion/dt:0;
        delta=fraction*(Math.max(cue.freeze,t)-Math.max(cue.freeze,before));
        extra=fraction*(clamp(t,cue.start,cue.end)-clamp(before,cue.start,cue.end));
        show.time=t;
        show.active=t>=0;
        show.frozen=t<cue.freeze;
        const age=t-cue.hit;
        show.hit=age<0?0:1-smooth(age/.26);
        show.hype=smooth((t-cue.start)/.12)*(1-smooth((t-cue.end)/.28));
        if(t>=cue.duration-1e-8)show.cancel();
      }
      show.p+=delta*tau;
      show.rush+=(delta+extra)*tau;
      return delta;
    }
  };
  return show;
}
