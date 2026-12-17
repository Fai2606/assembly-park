import {Figure,group,finish,drum,oval,hose,arch,coin,ribbon,checks,performer,floorShade,
        sin,cos,PI,tau,sides,navy,ink,petrol,sea,foam,red,wine,salmon,cream,lemon,bronze,light} from './scenics.js?v=54';
import {register,lettering} from './shop-counter.js?v=56';
import {shell,service,tile,disk,pulse,pendant,brass} from './shop-trades.js?v=56';
import {audio} from './park-sound.js?v=48';
import {panels} from './service-walls.js?v=57';

const {abs,hypot}=Math;
const oak=0xac633e,walnut=0x61332c,plum=0x482440,copper=0xd5663b,blue=0x21567a,rose=0xd84561,pine=0x164b3d;
const vinyl=0x171529;
const dyes=[red,lemon,sea,0x77b6cc,cream,0xd97983,0x684371];

function drawers(f,x,z,y,w,d,n,c,trim){
  // The cap owns the entire top face. Ending the carcass underneath it
  // avoids overlapping faces along the two-tone cabinet top.
  const carcass=y-.126;
  f.block(c,x,carcass/2,z,w,carcass,d,.095);
  f.block(trim,x,y-.078,z,w+.14,.156,d+.122,.087);
  f.block(trim,x,.103,z,w+.061,.187,d+.04,.076);
  for(let i=0;i<n;i++){
    const u=x+(i+.5-n/2)*(w-.2)/n;
    for(const v of [.34,.684]){
      f.box(trim,u,v*y,z+d/2+.017,(w-.2)/n-.052,.309*y,.049);
      f.box(c,u,v*y,z+d/2+.047,(w-.2)/n-.129,.245*y,.021);
      f.box(brass,u,v*y+.039,z+d/2+.091,.317,.063,.104);
    }
  }
}

// Four bars of a small, original swing tune. Start voices only on the beat
// currently being shown, so leaving the shop cannot queue an entire song.
function jazz(){
  let last=-1;
  const tune=[72,76,79,81,84,79,76,74,71,74,77,79,83,79,74,71,
              69,72,76,79,81,76,72,69,67,71,74,77,76,74,72,0];
  const bass=[48,55,57,52,43,50,53,47,45,52,55,52,43,50,48,48];
  function note(midi,level,life,type){
    const osc=audio.createOscillator(),amp=audio.createGain(),start=audio.currentTime;
    osc.type=type;osc.frequency.value=440*2**((midi-69)/12);
    amp.gain.setValueAtTime(0,start);
    amp.gain.linearRampToValueAtTime(level,start+.013);
    amp.gain.exponentialRampToValueAtTime(.0001,start+life);
    osc.connect(amp).connect(audio.destination);
    osc.start(start);osc.stop(start+life);
  }
  return beat=>{
    const i=Math.floor(beat)*2+(beat%1>.62?1:0);
    if(i===last)return;
    const next=i>last&&i-last<=2;
    last=i;
    if(!next||i<0||i>=32||!tune[i]||audio?.state!=='running')return;
    note(tune[i],.037,i===30?.73:.268,'triangle');
    if(i%2===0)note(bass[i/2],.054,.372,'sine');
    else if(i%4===3)note(tune[i]+7,.014,.176,'sine');
  };
}

function recordWall(p,s){
  const g=group(p,s*8.047,0,.03,-s*PI/2),f=new Figure(g);
  // Each sleeve has a different two-colour print above the browsing bins.
  for(let i=-5;i<=5;i++){
    const u=i*1.411;
    for(let j=0;j<2;j++){
      const y=3.015+1.495*j,k=5+i+3*j,c=dyes[k%7],contrast=dyes[(k+3)%7];
      f.box(oak,u,y,.029,1.38,1.38,.1);
      f.box(c,u,y,.098,1.243,1.243,.054);
      if(k%2){
        disk(f,contrast,u,y,.139,.511,.014,16);
        disk(f,vinyl,u,y,.151,.33,.014,16);
        disk(f,cream,u,y,.167,.11,.02,10);
      }else{
        for(let a=0;a<4;a++){
          const x=u-.531+.267*a;
          f.tri(contrast,[x,y-.521,.132],[x+.26,y-.521,.132],[x+.26,y+.511,.132]);
        }
        f.box(vinyl,u,y+.37,.148,1.064,.19,.02);
        f.box(cream,u-.134,y+.37,.166,.667,.051,.021);
      }
    }
    f.box(walnut,u,.663,.683,1.41,1.29,1.318);
    for(let j=0;j<7;j++)f.box(dyes[(i+6+j)%7],u,1.351+.32-j*.054,.302+j*.133,1.19,.764,.095);
    f.box(oak,u,1.055,1.34,1.39,.682,.084);
    f.box(brass,u,1.128,1.39,.446,.147,.033);
    f.box(cream,u,1.128,1.41,.352,.096,.016);
    f.box(oak,u+.664,1.361,.774,.079,.67,1.136);
  }
  for(const y of [.124,1.414,2.298,3.774,5.254])f.box(brass,0,y,y<2?1.344:.179,15.54,.067,.098);
  finish(f);
}

function horn(p){
  const pivot=group(p,-.31,3.928,-4.388,.348),f=new Figure(pivot);
  pivot.rotation.x=-.145;
  // Rolled bell with ten gently scalloped gores and dark throat.
  let prev;
  for(let i=0;i<=9;i++){
    const t=i/9,r=.128+.187*t+1.148*t**3.4;
    const next=Array.from({length:60},(_,k)=>{
      const a=k*tau/60,w=r*(1+.037*cos(a*10)*t*t);
      return [w*sin(a),w*cos(a),1.774*t+.094*cos(10*a)*t**3];
    });
    if(prev)for(let k=0;k<60;k++){
      const n=(k+1)%60,c=i<4?walnut:i<7?bronze:k%6===0?0xe28a36:Math.floor(k/6)%2?0xffc461:0xf6ab3b;
      f.tri(c,prev[k],next[k],prev[n]);f.tri(c,prev[n],next[k],next[n]);
      if(i===9)f.rod(brass,next[k],next[n],.039);
      if(i>5&&k%6===0)f.rod(0xffdf80,prev[k],next[k],.025);
    }
    prev=next;
  }
  disk(f,ink,0,0,.023,.139);
  finish(f);return pivot;
}

function gramophone(p){
  const f=new Figure(p);
  f.block(plum,0,1.621,-2.809,4.24,.595,3.452,.225);
  for(const y of [1.392,1.839])f.block(brass,0,y,-2.809,4.302,.063,3.504,.215);
  f.box(ink,0,1.624,-1.066,2.16,.255,.052);
  for(let i=-9;i<=9;i++)f.box(brass,.112*i,1.653,-1.036,.019,i%3?.068:.144,.018);
  for(const s of sides){
    disk(f,brass,1.646*s,1.624,-.991,.164,.127);
    disk(f,walnut,1.646*s,1.624,-.972,.109);
  }
  hose(f,[brass],.144,[[-1.668,2.621,-4.219],[-1.668,3.189,-4.278],[-1.443,3.809,-4.493],[-.52,3.907,-4.79],[-.31,3.928,-4.375]],25);
  for(const y of [2.712,2.795,2.985])drum(f,bronze,-1.668,y,-4.24,.189,.087);
  // A tilted plinth keeps both the label and needle visible at cat height.
  const incline=.236,deck=group(p,0,2.348,-2.784),slab=new Figure(deck);
  deck.rotation.x=incline;
  const corners=[[-1.983,-1.641],[1.983,-1.641],[1.983,1.641],[-1.983,1.641]];
  f.join(walnut,corners.map(([x,z])=>[x,1.906,-2.784+z*cos(incline)]),
    corners.map(([x,z])=>[x,2.348-z*sin(incline),-2.784+z*cos(incline)]));
  slab.box(bronze,0,-.043,0,4.048,.087,3.328);
  slab.box(plum,0,-.016,0,3.978,.051,3.267);
  const bell=horn(p),disc=group(deck,0,.01,0),d=new Figure(disc);
  disc.name='Turntable';
  drum(d,brass,0,0,0,1.486,.1,1.486,48);
  drum(d,vinyl,0,.102,0,1.462,.066,1.462,56);
  for(let k=0;k<7;k++)ribbon(d,[0x443546],0,.17,0,.534+k*.13,.014,48);
  coin(d,copper,0,.173,0,.489,28);
  ribbon(d,[cream],0,.175,0,.378,.034);
  tile(d,cream,0,.235,.425,.101,.177);
  for(let k=0;k<40;k++)drum(d,cream,1.48*sin(k*PI/20),.022,1.48*cos(k*PI/20),.016,.058,.016,7);
  drum(d,brass,0,.166,0,.082,.16,.057);
  drum(slab,brass,1.638,0,-1.145,.19,.396);finish(slab);
  const arm=group(deck,1.638,.4,-1.145),a=new Figure(arm);
  a.rod(brass,[0,0,-.288],[0,0,1.415],.069);
  a.rod(brass,[0,0,1.415],[-.287,0,1.753],.073);
  a.block(rose,-.28,-.051,1.728,.312,.157,.398);
  drum(a,cream,-.28,-.221,1.759,.018,.105,.046);
  drum(a,ink,0,-.071,0,.168,.152);
  finish(d);finish(a);finish(f);
  return u=>{
    const swing=pulse(u,0,.72,7.698,8.538),drop=pulse(u,.6,.92,7.34,7.666);
    arm.rotation.x=-.146*(1-drop);arm.rotation.y=.14-swing*(.28+.281*Math.min(1,u/7.4));
    disc.rotation.y=-tau*4*Math.min(1,Math.max(0,(u-.36)/7.46));
    bell.scale.setScalar(.881+.029*drop*sin((u-.93)*5*PI));
  };
}

export function* records(parent){
  shell(parent,8.3,plum,vinyl,oak,0x774433,0x30182e);yield;
  for(const s of sides){recordWall(parent,s);yield;}
  const f=new Figure(parent),l=new Figure(parent),woofers=[];
  for(let j=-8;j<=8;j++)tile(f,j%2?0x8f5137:0x9d5937,0,j,16.5,.973);
  coin(f,vinyl,0,.012,2.1,4.98,64);
  for(let i=0;i<12;i++)ribbon(f,[i===11?brass:0x49324a],0,.016,2.1,2.285+.231*i,i===11?.121:.034,64);
  coin(f,copper,0,.018,2.1,2.195,48);
  ribbon(f,[cream,plum],0,.021,2.1,1.814,.16,40);
  for(let i=-20;i<=20;i++){
    const x=i*.385;
    f.box(i%2?0x832d40:0x982e3e,x,3.322,-8.499,.386,6.582,.351);
    drum(f,0x702235,x,.21,-8.28,.126,6.021,.111,8);
  }
  for(let j=0;j<3;j++)arch(f,[j===1?copper:brass],0,1.456,-7.88,4.851+j*.21,.096,.16,44);
  for(const s of sides){
    const x=5.941*s;
    f.block(walnut,x,2.626,-6.361,2.498,5.24,2.339);
    f.box(vinyl,x,2.676,-5.17,2.18,4.968,.066);
    for(const [y,r] of [[1.32,.947],[3.352,.799],[4.682,.339]]){
      disk(f,brass,x,y,-5.071,r,.13);
      disk(f,ink,x,y,-5.01,r*.933,.11);
      disk(f,0x70546b,x,y,-4.954,r*.754,.066);
      const g=group(parent,x,y,-4.939),m=new Figure(g);
      m.rod(vinyl,[0,0,0],[0,0,.095],r*.721,r*.366,24);
      disk(m,copper,0,0,.106,r*.31);
      disk(m,brass,0,0,.126,r*.214);
      finish(m);woofers.push(g);
    }
    for(const z of [-4.397,.33,5.464])pendant(f,l,4.834*s,z,5.36,copper,.609);
    for(let i=0;i<9;i++){
      const u=s*(.415+.433*i),h=5.241-.34*(i%4);
      drum(f,i%2?bronze:brass,u,.43,-7.84,.148,h);
      drum(f,cream,u,h+.417,-7.84,.177,.086);
      disk(f,ink,u,h+.129,-7.681,.071,.023);
    }
    drawers(f,s*4.597,-3.024,1.355,4.836,1.347,4,plum,oak);
    for(let i=0;i<9;i++)oval(l,light,s*(3.573+i*.393),6.362,-2.436,.097,.097,.097,8,4);
  }
  drawers(f,0,-2.835,1.365,4.23,3.437,3,walnut,copper);
  for(const s of sides)drum(f,brass,s*2.83,6.875,-2.436,.043,.279);
  lettering(parent,'Side B','33   /   45   /   78      •      LISTENING  ROOM',0,6.363,-2.412,6.429,1.11,'#46233b');
  finish(f,l);yield;
  const till=register(parent,5.341,1.355,-3.06);
  const zebra=performer(parent,'zebra',1.863,2);
  zebra.body.position.set(-3.96,.017,-5.842);zebra.body.rotation.y=.413;
  // The headband follows the skull rather than the stationary cabinet.
  const cans=new Figure(zebra.head);
  hose(cans,[vinyl],.026,[[-.202,.02,-.027],[-.166,.143,-.027],[0,.189,-.027],[.166,.143,-.027],[.202,.02,-.027]],16);
  for(const s of sides){
    const at=d=>[d*s,.024,-.029];
    cans.rod(vinyl,at(.119),at(.218),.127,.136,14);
    cans.rod(copper,at(.214),at(.257),.138,.119,14);
    cans.rod(brass,at(.254),at(.267),.076,.076,12);
    cans.rod(plum,at(.265),at(.277),.052,.052,12);
  }
  finish(cans);
  floorShade(parent,.027,[[0,-2.05,3.15,2.15],...sides.map(s=>[s*4.72,-2.559,3.466,1.065])]);
  const spin=gramophone(parent),phrase=jazz();
  return service(parent,{padZ:2.1,label:'Spin the record',duration:8.6,tint:plum,
    aisle:(x,z,r)=>abs(x)<6.61-r&&z> -2.269+r&&(abs(x)>2.231+r||z> -.94+r),
    play(t,u,look){
      const beat=(u-.93)/.4,k=pulse(u,.63,.93,7.25,7.74),bounce=.5+.5*cos(tau*beat);
      spin(u);phrase(beat);till(pulse(u,.12,.37,.691,1.139));
      woofers.forEach((g,i)=>g.scale.z=1+1.46*k*(i%3===1?1-bounce:bounce));
      zebra.neck.rotation.x=.047+.035*sin(t*2.127)+.144*k*bounce;
      zebra.head.rotation.set(.058+.036*sin(t)+.102*k*bounce,look*.226+.111+.263*k,.081*k*sin(PI*beat));
    }
  });
}

// Draper's shop. Build a reel with one turned core and two wooden ends.
function bobbin(f,x,y,z,r,h,c){
  // Turn the silhouette once, with no internal caps between bands.
  const n=10,ring=(at,w)=>Array.from({length:n},(_,i)=>[x+r*w*sin(i*tau/n),y+at,z+r*w*cos(i*tau/n)]);
  let prev=ring(0,1.16);
  for(const [at,w,tint] of [[.081,1.16,oak],[.083,1,oak],[h*.368,1,c],[h*.42,1,cream],[h*.46,1,brass],
    [h-.082,1,c],[h-.08,1.16,oak],[h,1.16,oak],[h,.35,oak],[h+.041,.35,cream]]){
    const next=ring(at,w);f.join(tint,prev,next);prev=next;
  }
  coin(f,cream,x,y+h+.041,z,r*.35,n);
}

function haberdashery(parent,s){
  const wall=group(parent,8.072*s,0,0,-s*PI/2),f=new Figure(wall);
  for(let i=-3;i<=3;i++){
    const x=i*2.209;
    f.box(blue,x,2.452,.076,2.224,4.88,.267);
    for(let j=0;j<4;j++){
      const y=.233+j*1.121;
      f.box(cream,x,y,.667,2.16,.095,1.123);
      if(j===2){
        for(let k=0;k<3;k++)bobbin(f,x+.611*(k-1),y+.059,.719,.241,.817,dyes[(i+4+k)%7]);
      }else if((i+j)%2){
        for(let k=0;k<5;k++){
          const u=x+.382*(k-2);
          f.block(dyes[(i+j+k+7)%7],u,y+.536,.695,.348,.959-.073*cos(i*k),.82,.043);
          f.box(cream,u,y+.28,1.107,.35,.189,.023);
          f.box(navy,u,y+.28,1.128,.19,.04,.021);
        }
      }else{
        for(let k=0;k<4;k++){
          const u=x+.03*cos(i+j+k),h=y+.179+k*.234;
          f.block(dyes[(i+7+j*2+k)%7],u,h,.727,1.744,.207,.872,.057);
          f.box(cream,u+.506,h,1.172,.148,.193,.014);
        }
      }
    }
    f.box(0x71abc3,x+1.088,2.566,.653,.104,4.882,1.237);
    f.box(cream,x,4.819,.673,2.209,.19,1.238);
    disk(f,dyes[(i+4)%7],x,5.371,.192,.332,.1,18);
    for(const k of sides)for(const h of sides)disk(f,navy,x+k*.086,5.371+h*.086,.211,.036,.024,7);
  }
  finish(f);
}

function workshop(parent){
  const p=group(parent,0,0,-3.62),f=new Figure(p),reels=[];
  f.block(blue,0,.34,0,4.732,.678,2.04);
  f.block(brass,0,.657,0,4.81,.086,2.111);
  for(const s of sides){
    f.block(oak,s*2.136,2.703,.115,.379,4.537,.673);
    f.box(brass,s*2.135,2.722,.461,.061,4.251,.032);
    for(const y of [.718,1.68,3.19,4.668]){
      f.block(blue,s*2.136,y,.15,.556,.295,.808,.06);
      disk(f,brass,s*2.136,y,.612,.094,.132);
    }
    oval(f,brass,s*2.135,5.031,.13,.202);
    // Hand wheel and eccentric on the ends of the breast beam.
    const hub=group(p,2.559*s,2.721,.111,PI/2*s),m=new Figure(hub);
    disk(m,red,0,0,0,.641,.142);
    disk(m,cream,0,0,.022,.536);
    for(let i=0;i<6;i++){
      const a=i*PI/3;
      m.rod(red,[0,0,.049],[.533*sin(a),.533*cos(a),.049],.061);
    }
    disk(m,navy,0,0,.136,.183,.147);
    disk(m,brass,0,.442,.177,.078,.177);
    finish(m);reels.push(hub);
  }
  f.block(blue,0,4.644,0,4.446,.332,.711);
  f.box(brass,0,4.643,.391,4.149,.059,.07);
  for(let i=-4;i<=4;i++){
    const x=.416*i,c=dyes[(i+7)%7];
    bobbin(f,x,4.834,0,.164,.632,c);
    f.rod(c,[x,4.972,.142],[x*.753,3.723,.329],.026);
  }
  for(let i=-15;i<=15;i++){
    const x=.087*i;
    f.rod(i%4===0?lemon:cream,[x,4.439,.114],[x,3.422,.374],.017);
    f.rod(cream,[x,3.351,.234],[x,1.071,-.296],.012);
  }
  for(const y of [3.411,1.135])f.rod(oak,[-2.076,y,.196],[2.076,y,.196],.191,.191,22);
  f.rod(brass,[-2.073,3.701,.199],[2.073,3.701,.199],.069);
  f.box(navy,0,3.113,.332,3.81,.068,.128);
  finish(f);

  const shuttle=group(p,0,3.229,.675),m=new Figure(shuttle);
  m.rod(0xc2452a,[-.493,0,0],[.493,0,0],.126);
  for(const s of sides)m.rod(brass,[.473*s,0,0],[.744*s,0,0],.134,.019);
  m.rod(cream,[-.274,0,0],[.274,0,0],.144);
  finish(m);
  // Full-size, fixed-pitch patterns feed down through the beam slot.
  // Reveal only completed rows. This keeps the weave from stretching.
  const band=group(p,0,3.072,.526),fabric=new Figure(band),step=.087;
  band.name='Woven scarf';
  const rows=27,ends=[];
  for(let k=0;k<rows;k++){
    const y=k*step,fill=k<3||k%9===0?navy:k%9<3?salmon:red;
    fabric.box(fill,0,y+step/2,0,2.288,step+.001,.047);
    for(const s of sides)fabric.box(lemon,s*1.036,y+step/2,.026,.053,step+.001,.008);
    for(let j=-2;j<=2;j++){
      const h=Math.abs(k%9-5);
      if(h>2||k<3)continue;
      fabric.box(cream,j*.372,y+step/2,.028,.086+(2-h)*.136,step+.001,.013);
    }
    ends.push(fabric.xyz.length/3);
  }
  finish(fabric);
  const cloth=band.children[0].geometry;
  const fringe=new Figure(band);
  for(let j=-13;j<=13;j++)fringe.rod(j%2?cream:lemon,[.082*j,.011,0],[.082*j,-.162+.024*cos(j),.029],.027,.039);
  finish(fringe);
  const teeth=group(p,0,3.098,.816),comb=new Figure(teeth);
  comb.box(blue,0,0,0,3.861,.137,.157);
  for(let j=-16;j<=16;j++)comb.box(brass,j*.084,-.102,0,.037,.119,.058);
  finish(comb);
  return u=>{
    const drive=pulse(u,0,.418,6.646,7.2),travel=Math.max(0,Math.min(12,(u-.418)*1.92));
    const feed=travel/12*pulse(u,.024,.373,7.033,8.993);
    const advance=4+Math.round(23*feed);
    // The patterned rows have different vertex counts.
    cloth.setDrawRange(0,ends[advance-1]);
    band.position.y=3.122-advance*step;
    shuttle.position.x=-1.186*cos(PI*travel);
    teeth.position.y=3.061-.105*drive*cos(tau*travel);
    for(const g of reels)g.rotation.z=-feed*tau*3;
  };
}

export function* wool(parent){
  shell(parent,8.3,0x86b6c0,blue,0x37627c,0xe5cc98,cream);yield;
  for(const s of sides){haberdashery(parent,s);yield;}
  const f=new Figure(parent),l=new Figure(parent);
  checks(f,0xf4e4bb,16.5,17.67,0,0,.009,.92);
  tile(f,blue,0,3.39,5.46,10.971,.012);
  for(const s of sides){
    tile(f,lemon,s*2.264,3.39,.496,10.957,.016);
    for(let i=0;i<61;i++){
      const w=i%5?.147:.346;
      tile(f,navy,s*(2.49-w*.5),8.792-.178*i,w,.034,.02);
    }
    for(let i=0;i<18;i++)tile(f,cream,s*1.743,8.606-.592*i,.048,.291,.02);
    for(const z of [-4.78,1.11,5.816])pendant(f,l,s*4.355,z,5.597,red,.571);
    drawers(f,s*4.778,-3.448,1.166,4.52,1.404,5,blue,0x588ca5);
    drawers(f,s*4.98,6.166,1.138,3.147,1.787,3,blue,0x588ca5);
    for(let i=0;i<4;i++){
      const x=s*(3.913+.712*i);
      bobbin(f,x,1.139,6.167,.278,1.301-.47*sin(i+1),dyes[i+1]);
    }
    for(let i=0;i<4;i++){
      const x=s*(3.471+i*1.174);
      drum(f,brass,x,.17,-7.879,.091,5.624);
      for(let j=0;j<4;j++){
        const y=.331+j*1.241;
        bobbin(f,x,y,-7.879,.438,1.119,dyes[(i*2+j)%7]);
      }
      oval(f,brass,x,5.851,-7.879,.131);
    }
    for(const h of [5.166,6.646])f.box(blue,s*5.806,h,-7.168,4.746,.201,.191);
    // Enormous suit buttons sewn to a ticking stripe.
    for(let i=0;i<4;i++){
      const x=s*(3.934+1.152*i);
      disk(f,dyes[i],x,5.901,-7.063,.473,.18);
      disk(f,cream,x,5.901,-7.036,.369);
      disk(f,dyes[i],x,5.901,-7.009,.313);
      for(const k of sides)f.rod(navy,[x+.124*k,6.026,-6.979],[x-.124*k,5.776,-6.979],.026);
    }
  }
  for(let i=-10;i<=10;i++)f.box(i%2?0x376682:0x42718b,.371*i,3.608,-8.716,.373,6.746,.053);
  for(const z of [-.424,4.748]){
    const cord=x=>[x,6.369+.407*(1-cos(x*.847)),z];
    for(let i=-7;i<8;i++){
      const x=i*1.024;
      f.tri(dyes[(i+7)%7],cord(x-.495),cord(x+.495),[x,cord(x)[1]-.696,z+.053]);
    }
    hose(f,[bronze],.037,Array.from({length:17},(_,i)=>cord(i-8)),32);
  }
  lettering(parent,'Wool & Weft','THREADS    /    RIBBONS    /    CLOTH',0,6.292,-3.54,6.312,1.094,'#214b6b');
  for(const s of sides)drum(f,brass,s*2.727,6.794,-3.551,.039,.291);
  finish(f,l);yield;
  const host=performer(parent,'sheep',2.776,1);
  host.body.position.set(4.927,.618,-5.983);host.body.rotation.y=-.636;
  // Wire spectacles sit just outside the eyes on either side of the muzzle.
  const specs=new Figure(host.head);
  for(const s of sides){
    const ring=i=>[s*(.174-.022*cos(i*PI/8)),.014+.077*sin(i*PI/8),.149+.078*cos(i*PI/8)];
    for(let i=0;i<16;i++)specs.rod(brass,ring(i),ring(i+1),.009);
    specs.rod(brass,ring(8),[s*.171,.049,-.047],.011);
    specs.rod(brass,ring(0),[0,.038,.295],.011);
  }
  finish(specs);
  const till=register(parent,-3.45,1.166,-3.436),weave=workshop(parent),tools=new Figure(parent);
  tools.block(blue,4.927,.296,-5.956,4.122,.592,3.684);
  tools.block(oak,4.927,.583,-5.956,4.143,.061,3.721);
  for(let i=0;i<3;i++)bobbin(tools,-4.78-i*.726,1.166,-3.476,.291,1+i*.302,dyes[i]);
  oval(tools,red,5.657,1.424,-3.19,.667,.416,.507);
  for(let i=-2;i<=2;i++){
    const x=5.657+.254*i,y=2.371-.079*i*i;
    tools.rod(navy,[5.657,1.433,-3.19],[x,y,-3.18],.015);
    oval(tools,dyes[i+3],x,y,-3.18,.094);
  }
  finish(tools);
  floorShade(parent,.026,[[0,-2.669,3.117,1.544],...sides.flatMap(s=>[[s*4.777,-2.98,3.132,1.109],[s*4.987,6.166,2.268,1.499]])]);
  return service(parent,{padZ:1.209,label:'Weave a scarf',duration:9.1,tint:red,
    aisle:(x,z,r)=>abs(x)<6.644-r&&z> -2.407+r&&!(abs(x)>3.279-r&&abs(z-6.166)<.994+r),
    play(t,u,look){
      weave(u);till(pulse(u,6.43,6.943,7.36,7.853));
      const k=pulse(u,.183,.621,6.469,7.163);
      host.head.rotation.set(.077+.058*sin(t*1.611)+k*.17,.224*look-.217*k-.149*k*cos(PI*(u-.418)*1.92),.092*sin(t*1.72));
    }
  });
}

const tulips=[0xf29a87,0xec5461,0xffcb58,cream,0xe67a41,0xb290c9];
const greens=[0x458054,0x82a254,0x2a6547];

// A folded leaf or flower blade, drawn as a pair of tapered halves.
function blade(f,c,a,b,w){
  const [x,y,z]=a,[u,v,d]=b;
  const h=hypot(v-y,u-x)||1;
  const mid=[x*.487+u*.513,y*.487+v*.513,(z+d)/2+.057];
  for(const s of sides){
    const edge=[mid[0]+w*s*(v-y)/h,mid[1]-w*s*(u-x)/h,mid[2]-.091];
    f.tri(c,a,edge,mid);f.tri(c,b,mid,edge);
  }
}
function bucket(f,x,y,z,c,r,seed){
  drum(f,c,x,y,z,r*.691,r*1.626,r,14);
  for(const t of [.13,1.461])drum(f,brass,x,y+r*t,z,r*(.756+.186*t),.048,r*(.756+.186*t),14);
  drum(f,pine,x,y+r*1.615,z,r*.972,.017,r*.972,12);
  for(let i=0;i<7;i++){
    const a=i*2.396+seed,u=x+r*1.072*sin(a),v=z+r*1.05*cos(a);
    const h=y+r*(3.112+.39*sin(i*1.71+seed)+.698*(i===0));
    const foot=[x+.38*(u-x),y+1.51*r,z+.38*(v-z)];
    f.rod(pine,foot,[u,h,v],r*.037);
    blade(f,greens[i%3],foot,[x+1.327*(u-x),h-r*.245,z+1.21*(v-z)],r*.28);
    const color=tulips[(seed+(i===3?2:0))%6];
    if(seed%2===0){
      // Fluted tulip cups.
      drum(f,color,u,h-.219*r,v,r*.121,.471*r,r*.332,7);
      for(let j=0;j<3;j++){
        const b=j*tau/3;
        f.tri(color,[u+r*.328*sin(b),h+.25*r,v+r*.328*cos(b)],
          [u+r*.328*sin(b+2.095),h+.25*r,v+r*.328*cos(b+2.095)],
          [u+r*.336*sin(b+1.047),h+.493*r,v+r*.336*cos(b+1.047)]);
      }
    }else{
      for(let j=0;j<8;j++){
        const a=j*PI/4;
        const petal=(d,t)=>[u+r*d*cos(t),h+r*d*sin(t),v+r*d*.243];
        f.tri(color,[u,h,v],petal(.527,a),petal(.326,a+.3927));
        f.tri(color,[u,h,v],petal(.527,a),petal(.326,a-.3927));
      }
      disk(f,lemon,u,h,v+.076,r*.161,.064,7);
    }
  }
}

// The florist's fitted panelling sits inside the masonry. Cut it to the
// same openings, reversing local X on the left-hand display.
function floristLining(parent,f,side){
  const dir=side||1,outer=side?-.28:-8.87,inner=side?.135:-8.452;
  // Splay the recess towards the room so the thick display doesn't mask
  // the view when walking past the corner. The exterior sash stays put.
  const windows=(parent.userData.windows?.[side]??[]).map(p=>{
    const x=p.u*dir,w=p.w+.72,{bottom,top}=p;
    const rim=(r,z)=>[[x-r,bottom,z],[x+r,bottom,z],[x+r,top,z],[x-r,top,z]];
    f.join(pine,rim(p.w/2,outer),rim(w/2,inner));
    for(const k of sides){
      f.box(pine,x+k*(w/2+.04),(bottom+top)/2,inner,.09,top-bottom,.089);
      f.box(pine,x,k>0?top+.05:bottom-.05,inner,w+.17,.11,.089);
    }
    return {...p,w};
  });
  const lining=(color,x,y,z,w,h,d)=>panels(windows,x*dir,y,w,h,
    (u,v,b,t)=>f.box(color,u*dir,v,z,b,t,d));
  return {lining,head:windows[0]?.top};
}

function floristWall(parent,s){
  const g=group(parent,s*8.023,0,0,-s*PI/2),f=new Figure(g);
  const {lining,head}=floristLining(parent,f,s);
  const spring=head?head+.056:3.919,base=1.464;
  for(let j=-2;j<=2;j++){
    const x=j*3.096;
    lining(pine,x,2.69,.04,2.948,4.681,.155);
    arch(f,[brass],x,spring,.208,1.334,.063,.072,22);
    for(const k of sides){
      lining(brass,x+k*1.366,(spring+base)/2,.215,.063,spring-base,.054);
      lining(0x568062,x+1.498*k,3.267,.163,.109,5.416,.258);
    }
    for(let i=0;i<10;i++){
      const u=x+1.166*cos(i*.731),y=5.274-i*.22;
      blade(f,greens[i%3],[u,y,.37],[u+.431*cos(i),y-.474,.641],.184);
    }
    f.block(0x35685a,x,.67,.638,3.053,1.34,1.228,.062);
    f.box(cream,x,1.33,.668,3.046,.104,1.294);
    f.box(brass,x,.898,1.26,2.813,.099,.073);
    for(const k of sides)bucket(f,x+k*.644,1.392,.783,k>0?0xe19169:foam,.401,j+5+k+s);
    drum(f,brass,x,4.452,.439,.023,1.782,.023,7);
    drum(f,0xcf6946,x,4.057,.439,.256,.398,.418,10);
    for(let i=-3;i<=3;i++)blade(f,greens[(i+3)%3],[x,4.428,.442],[x+.291*i,4.03+.346*cos(i),.722],.201);
  }
  finish(f);
}

// Local Y runs from the brass hinge to the lip of a petal. Roll the
// hinges around the corolla, then pitch each petal towards the pollen.
function blossom(parent){
  const tilt=group(parent,0,3.456,-3.587),crown=group(tilt),f=new Figure(crown);
  tilt.name='Bloom';
  const rings=[];
  for(let j=0;j<3;j++){
    const n=[12,10,8][j],len=[1.901,1.512,1.045][j],width=[.533,.494,.457][j],layer=[];
    const petal=group(crown),m=new Figure(petal);
    const tone=[[0xc62d55,0xfb5870,0xff9a93],[0xec4856,0xff8172,0xffbea2],[0xff825c,0xffc682,0xffe1a0]][j];
    const surface=(i,k)=>{
      const t=i/9,v=k/3,r=width*(.119+.932*sin(PI*t**1.42)**.626);
      return [v*r,len*t,.312*sin(t*PI)-.101*t+.148*v*v*sin(t*PI)];
    };
    for(let i=0;i<9;i++)for(let k=-3;k<3;k++){
      const a=surface(i,k),b=surface(i+1,k),v=surface(i,k+1),d=surface(i+1,k+1),c=tone[i===8?2:i>3?1:0];
      m.tri(c,a,b,v);m.tri(c,b,d,v);
      if(k===0&&i<7)m.rod(tone[2],a,b,.018,.013);
    }
    finish(m);
    for(let i=0;i<n;i++){
      const pivot=group(crown);pivot.rotation.z=tau*(i+j*.412)/n;
      const child=i?petal.clone():petal;
      pivot.add(child);child.position.set(0,.422-.096*j,j*.153);
      layer.push(child);
    }
    rings.push(layer);
  }
  for(const [r,z,c] of [[.69,-.325,pine],[.592,-.116,brass],[.482,.29,bronze],[.383,.433,lemon]])disk(f,c,0,0,z,r,.246);
  for(let j=0;j<28;j++){
    const a=j*2.4,r=.417*Math.sqrt(j/28);
    oval(f,j%3?lemon:cream,r*cos(a),r*sin(a),.612-.401*r,.082,.082,.112,7,4);
  }
  finish(f);
  const bees=[];
  for(const s of sides){
    const bee=group(parent),b=new Figure(bee);
    oval(b,lemon,0,0,0,.236,.152,.148,10,5);
    for(const k of sides){
      b.rod(ink,[k*.061,0,0],[k*.138,0,0],.156,.129,10);
      oval(b,cream,0,.137,.119*k,.098,.162,.077,8,4);
    }
    oval(b,ink,.219,0,0,.104,.114,.11,8,5);
    finish(b);bees.push(bee);
  }
  return (t,u,look)=>{
    const show=pulse(u,.084,1.58,7.047,8.68);
    tilt.rotation.set(-1.028+show*.998+.041*sin(1.5*t),look*.43,.068*sin(t));
    crown.rotation.z=.31*show+.068*sin(t*.765);
    for(let j=0;j<rings.length;j++){
      const k=pulse(u,.528+j*.45,2.454+j*.522,6.624-j*.35,8.542-j*.382);
      rings[j].forEach((petal,i)=>petal.rotation.x=1.169+j*.085-k*(1.246-.152*j+.051*sin(t*2.071+i)));
    }
    bees.forEach((bee,i)=>{
      const a=t*1.766+i*PI;
      bee.position.set((2.778+show*.176)*sin(a),4.046+sin(a*2+.4*i)*.64+.224*cos(t*5),-3.243+1.467*cos(a));
      bee.rotation.set(0,a,.284*cos(t*4.762+i),'YXZ');
    });
  };
}

export function* flowers(parent){
  shell(parent,8.3,0xb5c29a,pine,0x437359,0xf6dcad,0xb9d3bb);yield;
  for(const s of sides){floristWall(parent,s);yield;}
  const f=new Figure(parent),l=new Figure(parent);
  checks(f,0xe3af88,16.6,17.764,0,0,.006,1.12);
  coin(f,pine,0,.015,1.627,3.447,56);
  for(let i=0;i<26;i++){
    const a=i*tau/26;
    const leaf=(r,b)=>[r*sin(b),.018,1.627+r*cos(b)];
    for(const s of sides)f.tri(i%2?salmon:cream,leaf(1.013,a),leaf(2.936,a),leaf(2.168,a+s*.106));
  }
  for(const r of [1.051,3.026,3.299])ribbon(f,[brass],0,.023,1.627,r,.063,52);
  const {lining,head}=floristLining(parent,f,0);
  for(let i=-8;i<=8;i++){
    const x=.921*i;
    lining(i%2?0x275a45:0x316652,x,3.527,-8.614,.927,6.766,.125);
    lining(0x77a178,x,3.524,-8.528,.043,6.717,.075);
  }
  for(const s of sides){
    const x=4.844*s,fan=head?head+.06:3.214,radius=head?2.04:2.36;
    arch(f,[cream],x,fan,-8.38,radius-.044,.112,.161,28);
    for(const r of [.493,.893])arch(f,[brass],x,fan,-8.292,r*radius,.045,.089,24);
    for(let i=0;i<=10;i++){
      const a=i*PI/10;
      f.rod(brass,[x,fan,-8.275],[x+radius*cos(a),fan+radius*sin(a),-8.275],.028);
    }
    drawers(f,x,-3.941,1.215,4.29,1.351,3,0x4c8264,pine);
    drawers(f,4.982*s,5.816,.913,3.058,1.721,3,0x4c8264,pine);
    for(let j=0;j<3;j++)bucket(f,s*(3.993+j*.97),.914,5.84,j%2?rose:cream,.362,j+4+s);
    for(const z of [-5.672,-.298,5.631])pendant(f,l,s*4.436,z,5.662,pine,.48);
    for(let i=0;i<10;i++){
      const z=-7.847+i*1.764;
      f.rod(pine,[s*8.142,5.837,z],[s*5.349,7.258,z],.086);
    }
  }
  finish(f,l);yield;
  const bed=new Figure(parent);
  for(let i=0;i<3;i++)bucket(bed,3.47+i*1.143,1.217,-3.863,[cream,foam,salmon][i],.429,2+i);
  bucket(bed,-6.191,1.217,-3.939,cream,.414,1);
  drum(bed,pine,0,.024,-3.676,1.542,.213,1.541);
  drum(bed,0xc05347,0,.226,-3.676,1.056,1.101,1.399);
  drum(bed,brass,0,1.319,-3.676,1.486,.151);
  drum(bed,pine,0,1.464,-3.676,1.384,.079);
  for(let j=0;j<18;j++){
    const a=j*PI/9;
    bed.rod(salmon,[1.073*sin(a),.291,-3.676+1.073*cos(a)],[1.406*sin(a),1.308,-3.676+1.406*cos(a)],.058,.102);
    const edge=(r,y,b)=>[r*sin(b),y,-3.676+r*cos(b)];
    for(const s of sides)bed.tri(greens[j%3],edge(.289,1.526,a),edge(1.843,1.785+.398*sin(j*1.487),a),edge(1.17,1.813,a+s*.234));
  }
  drum(bed,pine,0,1.504,-3.752,.201,1.842,.152);
  for(const y of [1.765,2.604,2.781,3.059])drum(bed,brass,0,y,-3.75,.238,.094);
  for(const s of sides)drum(bed,brass,s*2.929,6.874,-3.738,.037,.372);
  // Leave the suspended sign below the park wordmark while the cat settles.
  parent.userData.counterSign=true;
  lettering(parent,'Bloom & Co.','FRESH  CUTS   /   DAILY   /   ARRANGEMENTS',0,6.378,-3.74,6.781,1.048,'#235239');
  finish(bed);yield;
  const till=register(parent,-3.949,1.217,-3.832),stag=performer(parent,'stag',1.974,1);
  stag.body.position.set(-4.469,.019,-6.18);stag.body.rotation.y=.621;
  const collar=new Figure(stag.body);
  collar.rod(rose,[0,1.39,.532],[0,1.504,.599],.232,.222,16);
  for(let i=0;i<10;i++){
    const a=i*PI/5;
    oval(collar,i%2?cream:lemon,.226*sin(a),1.458-.064*cos(a),.565+.196*cos(a),.046,.052,.046,7,4);
  }
  finish(collar);
  floorShade(parent,.029,[[0,-3.676,2.231,2.114],...sides.flatMap(s=>[[s*4.844,-3.561,2.881,1.216],[s*4.982,5.816,2.03,1.415]])]);
  const flower=blossom(parent);
  return service(parent,{padZ:1.627,label:'Open the flower',duration:8.9,tint:rose,
    aisle:(x,z,r)=>abs(x)<6.542-r&&z> -3.139+r&&hypot(x,z+3.676)>1.844+r&&
      !(abs(x)>3.331-r&&abs(z-5.816)<.964+r),
    play(t,u,look){
      flower(t,u,look);till(pulse(u,.124,.611,1.051,1.471));
      const k=pulse(u,.329,1.72,6.717,8.319);
      stag.head.rotation.set(.052+.083*sin(t*1.482)-k*.142,-.248+.296*look+.554*k,.085*k*sin(t*1.248));
    }
  });
}
