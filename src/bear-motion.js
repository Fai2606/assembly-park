import {MathUtils} from '../vendor/three.module.min.js';
const {smoothstep:ease,clamp}=MathUtils;
const {sin,PI}=Math;
const bell=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));

// One set of targets for the four continuous limbs. Positive front/back
// lowers that end of the spine. The head and ears need not arrive together.
function targets(){
  return {front:0,back:0,head:0,nape:0,nose:0,turn:0,tilt:0,ears:0,splay:0,reach:0,
    fore:0,hind:0,lift:0,kick:0,curl:0,toe:0,wide:0,flare:0,hip:0,flank:0,stagger:0,heel:0,
    shift:0,split:0,unweight:0,belly:0,mix:0,offset:0,soles:null};
}
export function bearMotion(){
  const empty=targets(),a=targets(),from=targets();
  const clear=()=>Object.assign(a,empty);
  let idle=0,down=false,rising=0,duration=0;
  let distance=0,awake=0,canShake=true,shaken=false,shake=0,side=1;
  function reset(){
    idle=rising=shake=0;down=false;clear();
  }
  function arrive(){
    reset();distance=awake=0;canShake=true;shaken=false;
  }
  // Preserve the existing mean and signed difference used by the stride
  // solver. Sideways placement and travel run on the same paw lift.
  function wrists(l,r,upL,upR){
    a.fore=(.18*l+.155*r)/2;
    a.split=(.18*l-.155*r)/2;
    a.lift=(upL+upR)/2;
    a.unweight=(upL-upR)/2;
    a.wide=.016*(l+r);
    a.flare=.016*(l-r);
  }
  function heels(l,r,upL,upR){
    a.hip=.049*(l+r);
    a.flank=.049*(l-r);
    a.hind=.0575*(l+r);
    a.stagger=.0575*(l-r);
    a.kick=(upL+upR)/2;
    a.heel=(upL-upR)/2;
  }
  // Put the rump down, wait a beat with straight arms, plant the second
  // wrist as the elbows bend, then rest the muzzle between the paws.
  function settle(t){
    const sit=ease(t,.15,.68),lie=ease(t,.91,1.49),lower=ease(t,1.26,1.93);
    a.back=.301*sit+.014*lie;
    a.front=.059*bell(t,0,.21,.24,.6)+.319*lie;
    a.shift=-.072*sit+.069*lie;
    // With one forepaw braced, bring each hind paw beneath the hip.
    heels(ease(t,.535,.767),ease(t,.34,.535),
      .017*bell(t,.535,.633,.66,.767),.020*bell(t,.34,.422,.45,.535));
    wrists(ease(t,0,.34),ease(t,.78,1.24),
      .058*bell(t,0,.13,.15,.34),.048*bell(t,.78,.924,.99,1.24));
    a.belly=lie;
    // Let the shoulder take the load first. Lower the whole neck so the
    // muzzle needs only a small nod to settle between the wrists.
    a.nape=.285*lie+.715*lower;
    a.head=.19*bell(t,0,.34,.5,1.11)+.233*lower;
    a.nose=-.479*a.nape;
    a.reach=.019*a.nape;
    a.ears=-.47*lower;
  }
  // Interrupt from the pose actually on screen, including halfway down.
  // Nose first, wrists under the chest, weight forward, last the hips.
  function stand(dt,input){
    if(!down)return false;
    if(!rising){
      if(!input)return false;
      Object.assign(from,a);
      if(from.front+from.back<.007){reset();return false;}
      duration=.14+.46*clamp((from.front+from.back)/.62,0,1);
    }
    rising+=dt;
    const t=rising/duration;
    if(t>=1){reset();return true;}
    const prone=from.front/.319;
    const chest=1-ease(t,.083,.633),rump=1-ease(t,.062+.276*prone,.73+.223*prone);
    const push=bell(t,.18,.51,.58,1)*from.back;
    a.head=from.head*(1-ease(t,0,.37))-.24*push;
    a.nape=from.nape*(1-ease(t,0,.42));
    a.nose=from.nose*(1-ease(t,0,.42));
    a.reach=from.reach*(1-ease(t,.16,.69));
    a.ears=from.ears*(1-ease(t,0,.23))+push;
    const load=1-ease(t,0,.23);
    const frontL=(from.fore+from.split)/.18,frontR=(from.fore-from.split)/.155;
    const hindL=(from.hind+from.stagger)/.115,hindR=(from.hind-from.stagger)/.115;
    wrists(frontL*(1-ease(t,.184,.39)),frontR*(1-ease(t,.39,.58)),
      (from.lift+from.unweight)*load+.025*frontL*bell(t,.184,.27,.29,.39),
      (from.lift-from.unweight)*load+.029*frontR*bell(t,.39,.47,.49,.58));
    heels(hindL*(1-ease(t,.436,.664)),hindR*(1-ease(t,.664,.917)),
      (from.kick+from.heel)*load+.028*hindL*bell(t,.436,.534,.566,.664),
      (from.kick-from.heel)*load+.028*hindR*bell(t,.664,.769,.808,.917));
    a.front=from.front*chest+.073*push;
    a.shift=from.shift*chest+.309*push;
    a.belly=from.belly*chest;
    a.back=from.back*rump;
    return true;
  }
  // Shake only after a ball pit landing or a long outing, once, at the next quiet
  // pause. A shorter second stroke dies away, then the ear cups settle.
  function explore(dt,walk,still,safe,canRest){
    if(down){if(!rising){idle+=dt;settle(idle-5);}return a;}
    distance+=walk;awake+=dt;
    if(safe&&shake&&(!still||shake<0)){
      // Release the last small neck rotation without holding back a step.
      idle=0;
      const left=shake>0?.091:-shake;
      const k=Math.max(0,1-dt/left);
      a.head*=k;a.nose*=k;a.splay*=k;a.turn*=k;a.tilt*=k;a.shift*=k;
      a.mix=1;shake=-left*k;
      return k?a:null;
    }
    clear();
    if(!safe||!still){idle=shake=0;return null;}
    const previous=idle;
    idle+=dt;
    if(previous<2.78&&idle>=2.78&&(shaken||awake>=38&&distance>=26)&&canRest(true)){
      shake=idle-2.78+1e-6;canShake=false;side=-side;distance=awake=0;shaken=false;
    }else if(shake)shake+=dt;
    if(shake){
      const t=shake;
      if(t>=.83){shake=0;return null;}
      const flick=d=>side*sin(5*PI*d/.74)*bell(d,0,.137,.22,.74);
      a.turn=.318*flick(t);
      a.tilt=-.263*flick(t-.039);
      a.splay=.97*flick(t-.079);
      a.shift=.017*bell(t,0,.14,.49,.82);
      a.nose=-.045*bell(t,0,.16,.47,.81);
      a.head=.122*bell(t,0,.16,.51,.79);
      return a;
    }
    if(previous<5&&idle>=5&&canRest())down=true;
    if(!down)return null;
    settle(idle-5);
    return a;
  }
  // The hind soles stay on the floor until the rump has driven through.
  // The leading wrist meets the ground first, the hocks release last.
  function leap(t){
    clear();
    const load=bell(t,-.59,-.262,-.241,-.024);
    const drive=bell(t,-.243,.043,.062,.342);
    const push=bell(t,-.128,.046,.054,.227);
    const air=bell(t,.014,.31,.62,.998),fold=bell(t,.13,.435,.47,.78);
    const land=bell(t,.947,1.077,1.089,1.385);
    const cabin=1-ease(t,.049,.294);
    a.front=.186*load-.114*drive-.149*push+.188*land;
    a.back=.076*load+.049*drive-.11*push+.144*bell(t,.995,1.133,1.146,1.423);
    a.shift=-.013*load+.089*drive+.128*push-.256*bell(t,.869,1,1.002,1.148)+.05*land;
    a.hip=-.087*cabin;
    a.fore=-.07*cabin+.107*drive+.332*bell(t,.047,.29,.337,.58)-.048*fold+
      .255*bell(t,.52,.799,.85,1);
    a.hind=-.248*bell(t,0,.145,.305,.493)+.151*fold;
    a.lift=.158*drive+.085*push+.195*fold;
    a.kick=.112*bell(t,.036,.223,.285,.471)+.159*fold+.177*bell(t,.51,.891,.999,1.135);
    a.toe=.436*bell(t,.034,.221,.402,.736);
    a.curl=.39*fold;
    a.wide=.044*air;a.split=.07*air;
    a.head=.206*load-.098*drive+.122*fold-.238*bell(t,.596,.848,.94,1.116)+.194*land;
    a.nose=.042*drive-.056*fold-.053*land;
    a.reach=.082*air;
    a.ears=-.88*air+.46*land;
    return a;
  }
  function climb(t,soles,turn){
    clear();
    const crouch=bell(t,0,.118,.121,.28),pull=bell(t,.422,.58,.64,.924);
    const settle=bell(t,1.56,1.73,1.74,1.88);
    a.soles=soles;
    a.front=.125*crouch+.065*pull+.08*settle;
    a.back=.114*crouch+.042*pull+.039*settle;
    a.head=.134*crouch+.681*bell(t,.154,.429,.694,.981)+.204*bell(t,1.12,1.39,1.66,1.86);
    a.turn=.343*turn*bell(t,.89,1.188,1.266,1.646);
    a.shift=.018*pull;
    a.ears=-.45*pull;
    return a;
  }
  // Rear and elbows stay low, wrists ahead. Look past the slope. Brace
  // again at the bottom, then get back onto all fours before handing over.
  function slide(t,pit,slope){
    clear();
    const low=bell(t,0,pit?.187:.107,pit?.865:.906,1);
    const rush=bell(t,.113,.311,.71,.884);
    const land=bell(t,pit?.806:.876,pit?.874:.925,pit?.89:.931,1);
    a.back=.296*low;
    a.front=.205*low+.085*land;
    a.fore=.284*low;a.hind=-.12*low;a.wide=.066*low;a.hip=.062*low;
    a.shift=.034*low;
    a.head=low*clamp(.029+.55*slope,-.218,.041)+.196*land;
    a.tilt=(pit?.107*sin(2*PI*t):-.112)*rush;
    a.turn=(pit?.165*sin(2*PI*t):.145)*rush;
    a.nose=.054*rush-.074*land;
    a.ears=-.96*rush+.67*land;
    return a;
  }
  return {reset,arrive,stand,explore,leap,climb,slide,get down(){return down;},
    splash(){shaken=canShake||awake>=38;},get pose(){return a;}};
}

// Presentation only. Called on the same small time steps as the motorist.
// The motorist owns the trajectory, input and collision results throughout.
export function bearBound(){
  const a=targets(),empty=targets();
  let kind='',clock=0,impact=-1,span=0,gap=0,drop=0,strength=0;
  function reset(){kind='';impact=-1;clock=drop=gap=0;}
  function launch(type,speed){
    reset();kind=type;
    span=type==='vault'?.58:speed/11;
    strength=type==='hop'?.78:1;
  }
  function advance(dt,height,vy,delta,seat,orbit){
    if(orbit){reset();return;}
    if(!kind){
      if(height>0&&vy<0){
        // Leaving low gravity: already falling, no second takeoff.
        kind='fall';clock=.4;span=.8;strength=1;
      }else if(!height&&delta>.14){
        // A step off a ledge changes the support height immediately.
        // Let the body catch up under gravity. Never add a launch impulse.
        kind='edge';drop=Math.min(delta,1.25);
        span=Math.sqrt(drop/11);strength=clamp(drop/.7,.35,1);
      }else return;
    }
    clock+=dt;
    if(impact>=0){
      impact+=dt;
      if(impact>=.194)reset();
      return;
    }
    const cushion=(kind==='seat'&&seat)||(kind==='vault'&&clock>span/2);
    gap=kind==='edge'?Math.max(0,drop-11*clock*clock):Math.max(0,height-(cushion?.758:0));
    if(!gap&&vy<=0)impact=0;
  }
  function pose(){
    if(!kind)return null;
    Object.assign(a,empty);
    const edge=kind==='edge',fall=edge||kind==='fall';
    // Extend for the actual deck rather than an assumed flight duration.
    const t=impact>=0?1:edge?.5+.5*clock/span:
      Math.min(.76,clock/span)+.24*ease(clock/span,.72,.99)*(1-ease(gap,0,.58));
    const k=strength,landing=impact>=0;
    const load=fall?0:bell(clock,0,.031,.045,.108);
    const push=fall?0:bell(clock,.03,.099,.105,.193);
    const air=landing?0:bell(t,fall?.31:.145,.44,.648,1);
    const reach=landing?0:bell(t,.55,.842,.923,1);
    const front=landing?bell(impact,-.063,.044,.06,.173):0;
    const hips=landing?bell(impact,.008,.083,.093,.194):0;
    // Hold the pads at first contact while the root already accelerates.
    // Absorb the first few centimetres with elbows and hips independently.
    a.offset=edge?gap:-Math.min(gap,.46)*(1-ease(clock,.033,.112));
    a.back=k*(.134*load+.053*push+.119*hips);
    a.front=k*(.155*load-.071*push+.167*front);
    a.shift=k*(-.044*load+.04*push+.037*front);
    a.fore=k*(.122*push-.191*air+.248*reach);
    a.hind=k*(-.182*push+.204*air-.048*reach);
    a.wide=.04*air;
    a.split=.034*air;
    a.lift=k*(.094*push+.188*air);
    a.kick=k*(.191*air+.094*(landing?1-ease(impact,0,.076):ease(t,.68,.94)));
    a.curl=.536*air;
    a.toe=.49*air;
    a.head=k*(.177*load-.186*push+.094*air-.188*reach+.175*front);
    a.nose=k*(.04*push-.042*air-.048*front);
    a.ears=-.86*air+.29*hips;
    a.mix=landing?ease(impact,.033,.192):0;
    return a;
  }
  return {reset,launch,advance,pose};
}
