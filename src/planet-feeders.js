// Breath and colour. Each press moves the machine itself before the
// carrier takes the new workpiece across the corresponding aisle.
import {MathUtils} from '../vendor/three.module.min.js';
import {Figure,group,PI,tau,sin,cos,oval,drum,hose,sides} from './scenics.js?v=54';
import {cast,ring} from './foundry.js?v=54';
import {turning,pigments,enamel} from './orbital.js';
import {workshop} from './pyramid-art.js';
const {ink,lapis,midnight,blue,pale,gold,bronze,cream,bulb,teal,umber}=workshop;
const {smootherstep:ease,smoothstep:ramp}=MathUtils;

function pump(f,x){
  turning(f,x,.083,-1,.756,[[.167,.796,ink],[.264,.788,gold],[1.589,.63,teal],
    [1.726,.681,cream],[1.825,.653,gold],[1.935,.548,blue],[1.935,0,ink]],20);
  for(const s of sides){
    drum(f,gold,x+.488*s,1.895,-1,.057,2.281,.057,10);
    drum(f,bronze,x+.488*s,3.894,-1,.129,.29,.145,12);
  }
  ring(f,gold,x,1.221,-.411,.402,.081,.099,28);
  f.rod(cream,[x,1.221,-.401],[x,1.221,-.326],.408,.408,26);
  for(let i=-4;i<=4;i++){
    const p=d=>[x+d*sin(i*.465),1.221+d*cos(i*.465),-.311];
    f.rod(ink,p(.301),p(.379),.017);
  }
}

export function blower(host){
  const f=new Figure(host);
  pump(f,-1.582);
  const bellows=group(host,-1.582,2.003,-1),fold=new Figure(bellows);
  const folds=[];
  for(let j=0;j<10;j++)folds.push([(j+1)/10,j%2?.5:.682,j%2?0x95482e:0xcf8b43]);
  turning(fold,0,0,0,.51,folds,16);
  drum(fold,cream,0,.997,0,.684,.068,.661,18);cast(fold);
  const pointer=group(host,-1.582,1.221,-.295),needle=new Figure(pointer);
  needle.rod(umber,[0,0,0],[0,.31,0],.042,.013);
  needle.rod(ink,[0,0,0],[0,0,.056],.079,.081,12);cast(needle);
  drum(f,lapis,-1.582,2,-1,.251,2.788,.25,16);
  hose(f,[blue],.337,[[-1.582,4.108,-1],[-1.601,4.774,-1],[-1.544,5.147,-.69],[-1.381,5.221,.09]],16);
  hose(f,[bronze],.122,[[-1.582,1.137,-1.454],[-2.274,2.56,-1.4],[-2.257,4.038,-1.543],[-3.145,4.891,-.718],[-3.573,5.046,-.983]],15);
  f.rod(gold,[-3.027,4.813,-.67],[-3.177,4.91,-.762],.187,.181,12);
  turning(f,-1.582,3.977,-1,.517,[[.149,.737,bronze],[.259,.714,gold],[.345,.507,cream],[.439,.364,lapis]],18);
  cast(f);
  const joint=group(host,-1.322,5.138,.116),h=new Figure(group(joint,.848));
  joint.name='Ibis bellows';
  joint.scale.setScalar(1.66);
  // Profile of the crown, cheek and kohl stripe viewed from the aisle.
  h.form(cream,-.635,0,0,[[-.41,.58,.51],[-.236,1.07,.83],[.23,1.17,.91],[.53,.799,.672],[.615,.397,.402]],.5);
  h.form(lapis,-.88,0,0,[[-.88,.66,.746],[-.69,.72,.762],[-.16,.576,.955],[.31,.699,.947],[.61,.695,.609],[.69,.24,.49]],.4);
  for(const s of sides){
    h.rod(ink,[-.832,.112,.464*s],[-.341,.089,.46*s],.051,.163,12);
    h.rod(gold,[-.391,.109,.493*s],[-.391,.109,.643*s],.107,.121,14);
    oval(h,ink,-.379,.109,.659*s,.072,.075,.037,9,5);
    for(let i=0;i<3;i++)h.box(gold,-.931,-.656+.157*i,.407*s,.474,.057,.066);
  }
  // End the bend before the ferrule. One revolved section keeps the
  // brass from cutting through the dark band as the head tilts.
  hose(h,[gold],.168,[[-.331,.012,0],[-.06,-.167,0],[.074,-.49,0],[0,-.73,0],[0,-.835,0]],10);
  turning(h,0,-.96,0,0,[[0,.092,ink],[0,.18,gold],[.058,.18,gold],
    [.135,.184,ink],[.157,.163,gold]],12);
  cast(h);
  const winds=[];
  for(let i=0;i<3;i++){
    const air=group(host),jet=new Figure(air);
    for(let j=0;j<3;j++){
      const a=j*tau/3;
      jet.rod(j===0?0x80e6f3:bulb,[.092*sin(a),.164,.092*cos(a)],
        [.231*sin(a),-.176,.231*cos(a)],.041,.022,6);
    }
    for(const d of [-1,1]){
      const u=Array.from({length:11},(_,j)=>{
        const a=1.491+j*.529;
        return [d*(.318+.149*cos(a)),-.093+.119*sin(a),.049];
      });
      hose(jet,[0xc1f6ff],.029,u,12);
    }
    cast(jet,true);winds.push(air);
  }
  return (t,top)=>{
    const p=ramp(t,0,.524)*3,stroke=sin(PI*p)**2;
    bellows.scale.y=1.964-.758*stroke;
    pointer.rotation.z=-1.73+stroke*3.367;
    const angle=.243-.189*stroke+.035*sin(p*tau);
    // Swing the beak clear before the inflated globe takes the incline.
    const leave=ease(t,.466,.613)-ease(t,.709,.934);
    joint.rotation.y=.852*leave;
    joint.rotation.z=angle+.093*leave;
    const x=-1.322+1.66*(.848*cos(angle)+.96*sin(angle)),y=5.138+1.66*(.848*sin(angle)-.96*cos(angle));
    for(let i=0;i<3;i++){
      const a=ramp(p-i,.036,.986),g=winds[i];
      g.visible=a>0&&a<1;
      g.position.set(x*(1-a),y+(top-y)*a,.116*(1-a));
      g.scale.setScalar(Math.sqrt(sin(PI*a)));
    }
  };
}

export function paintPress(host){
  const rack=group(host),f=new Figure(rack),jars=[],drops=[];
  rack.scale.y=.776;
  const slide=group(rack,0,0,-1.574),feed=new Figure(group(slide,0,0,1.574));
  slide.name='Retracting glaze manifold';
  for(const [i,x] of [-1.611,0,1.611].entries()){
    const side=Math.sign(x),c=pigments[i],z=-1.574;
    turning(f,x,.076,z,.497,[[.192,.562,ink],[.287,.521,gold],[1.893,.341,teal],
      [2.059,.497,cream],[2.188,.442,gold]],18);
    const jar=group(rack,x,2.247,z),paint=new Figure(jar);
    turning(paint,0,0,0,.414,[[.092,.465,c],[.831,.465,c],[.914,.353,c],[1,.215,c]],18);
    for(let j=0;j<4;j++)paint.box(cream,.147,.226+j*.134,.444,j%2?.116:.202,.024,.02);
    paint.box(cream,-.19,.439,.427,.049,.423,.033);
    const bottle=cast(paint);
    if(i===2)enamel(bottle);
    const piston=group(rack,x,4.192,z),head=new Figure(piston);
    turning(head,0,-.178,0,.392,[[.084,.487,gold],[.196,.497,lapis],[.253,.434,cream],
      [.329,.252,bronze],[.43,.155,gold],[.431,0,gold]],16);cast(head);
    const stem=group(rack,x,4.969,z),slideRod=new Figure(stem);
    drum(slideRod,gold,0,-1,0,.129,1,.129,12);cast(slideRod);
    drum(f,teal,x,4.83,z,.267,.662,.273,16);
    drum(f,gold,x,4.859,z,.32,.116,.313,16);
    hose(feed,[bronze],.111,[[x,5.461,z],[x,5.753,z-.021],[side*.667,5.477,-1.71],[0,5.268,-.316]],13);
    hose(feed,[gold],.075,[[x,2.179,z],[x*1.224,2.467,z+.35],[x*1.226,4.258,z+.34],[0,5.37,0]],15);
    const flash=group(rack,x,2.203,z),beam=new Figure(flash);
    drum(beam,bulb,0,0,0,.491,.176,.486,18);cast(beam,true);
    jars.push({jar,piston,stem,flash});
    const drop=group(host),q=new Figure(drop);
    turning(q,0,-.228,0,.009,[[.084,.213,c],[.253,.246,c],[.361,.183,c],[.638,0,c]],16);
    oval(q,cream,-.084,.047,.23,.033,.054,.023,8,5);
    const blob=cast(q,true);
    if(i===2)enamel(blob);
    drops.push(drop);
  }
  cast(f);cast(feed);
  const nozzle=group(host,0,4.274,0),n=new Figure(nozzle);
  turning(n,0,-.444,0,.301,[[.073,.421,gold],[.162,.406,lapis],[.29,.327,teal],
    [.383,.377,cream],[.461,.371,gold],[.555,.186,bronze],[.596,0,gold]],20);cast(n);
  const mist=group(host),fizz=new Figure(mist);
  for(let i=0;i<14;i++){
    const a=tau*i/14;oval(fizz,i%2?bulb:pale,.869*sin(a),.084*sin(3*a),.869*cos(a),.048,.071,.048,7,4);
  }
  cast(fizz,true);
  return (t,index,top,passing)=>{
    // Telescope the horizontal feed back towards its three fixed jars.
    slide.scale.z=1-.628*passing;
    nozzle.position.z=-1.574*.628*passing;
    const press=ease(t,0,.133)-ease(t,.326,.548);
    nozzle.position.y=4.231+.059*press;
    for(const [i,b] of jars.entries()){
      const k=i===index?press:0;
      b.jar.scale.y=1.962-.922*k;
      b.piston.position.y=4.192-.922*k;
      b.stem.scale.y=4.969-b.piston.position.y-.212;
      b.flash.visible=i===index&&t<.54;
      const d=drops[i],v=ramp(t,.124,.295);
      d.visible=i===index&&t>.054&&t<.329;
      d.scale.setScalar(1.374*ramp(t,.054,.172)*(1-ramp(t,.264,.329)));
      d.position.y=nozzle.position.y-.477+(top-nozzle.position.y+.417)*v*v;
    }
    const v=ramp(t,.238,.481);
    mist.visible=v>0&&v<1;
    mist.position.y=top+.348*sin(PI*v)-v*.416;
    mist.scale.setScalar(.172+v*1.237);
  };
}
