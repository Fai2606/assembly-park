import {Figure,group,finish,drum,oval,hose,panel,floorShade,
  navy,ink,petrol,sea,foam,red,wine,cream,ivory,bronze,light,sides,sin,cos,PI,tau} from './scenics.js?v=42.5';

// Lacquered gramophone, backlit station scale and a folded acoustic manifold.
export function orchestrion(parent){
  const g=group(parent,30,0,-9,-PI/2),f=new Figure(g),l=new Figure(g);
  const brass=0xcd9851,walnut=0x67362d,rust=0xa64c39,copper=0xaa6337;
  floorShade(g,.038,[[0,0,4.13,2.16,.56]]);
  for(const s of sides)for(const d of sides){
    const x=s*2.34,z=d*.928;
    f.rod(walnut,[x,.44,z],[x*1.09,.03,z*1.14],.141,.071);
    drum(f,brass,x*1.084,.025,z*1.12,.092,.124);
  }
  for(const [c,y,w,d,h] of [[walnut,.488,5.83,2.56,.218],[brass,.62,5.999,2.61,.087],
    [petrol,1.54,6.06,2.53,1.81],[walnut,2.41,6.08,2.61,.133],[brass,2.503,6.056,2.59,.056],
    [walnut,2.642,6.21,2.768,.239],[petrol,2.774,5.945,2.517,.054]])f.block(c,0,y,0,w,h,d,.124);
  for(const s of sides){
    const x=1.926*s;
    for(const [r,c,z] of [[.801,walnut,1.307],[.744,brass,1.352],[.701,cream,1.382],[.658,navy,1.393]])
      f.rod(c,[x,1.542,z-.062],[x,1.542,z],r,r,48);
    for(let k=-8;k<=8;k++){
      const a=.074*k,b=Math.sqrt(.641**2-a*a);
      f.rod(0x865948,[x+a,1.542-b,1.403],[x+a,1.542+b,1.403],.014);
      if(!(k%2))f.rod(0xdfb879,[x-b,1.542+a,1.422],[x+b,1.542+a,1.422],.012);
    }
    for(let i=0;i<3;i++)f.box(brass,s*(2.746+.069*i),1.538,1.275,.028,1.713,.047);
    f.rod(brass,[x,1.542,1.417],[x,1.542,1.46],.156);
    f.rod(wine,[x,1.542,1.459],[x,1.542,1.491],.104);
    for(const z of [-.291,.01,.311])f.rod(brass,[s*3.032,.75,z],[s*3.032,2.347,z],.027);
    const u=s*.801;
    for(const [c,r,v] of [[brass,.175,1.332],[ink,.139,1.481],[copper,.092,1.5]])
      f.rod(c,[u,1.107,1.267],[u,1.107,v],r,r,24);
    l.box(cream,u,1.178,1.505,.018,.072,.018);
  }
  f.block(brass,0,1.89,1.281,2.094,.724,.119);
  const scale=panel(g,0,1.89,1.347,2,.629,0,(c,w,h)=>{
    c.fillStyle='#ffe2a6';c.fillRect(0,0,w,h);c.fillStyle='#413223';c.textAlign='center';
    c.font='bold 33px Georgia';c.fillText('P A R K    /    F M',w/2,49);
    for(let j=0;j<=60;j++){
      c.fillRect(41+11.4*j,69,2,j%6?22:42);
      if(j%6===0){c.font='23px monospace';c.fillText(''+(88+j/3),41+11.4*j,147);}
    }
    c.fillRect(32,169,704,3);
    for(let j=0;j<40;j++)c.fillRect(40+17*j,182,3,j%4?14:31);
  },768);scale.scale.x=-1;
  const needle=group(g,0,1.826,1.352),n=new Figure(needle);n.box(wine,0,0,0,.018,.476,.019);n.finish();
  for(let i=-3;i<=3;i++)f.block(i===0?red:ivory,i*.144,1.078,1.352,.128,.216,.166);
  const platter=group(g,-1.203,2.812,.232),v=new Figure(platter);
  drum(f,brass,-1.203,2.773,.232,.956,.081);
  drum(v,ink,0,.041,0,.91,.037,.905,56);
  drum(v,red,0,.083,0,.31,.01);oval(v,cream,.158,.095,0,.046,.011,.046);
  drum(v,bronze,0,.087,0,.039,.077);v.finish();
  hose(f,[brass],.041,[[.029,2.803,-.28],[.029,3.094,-.28],[-.261,3.07,.02],[-.691,2.973,.394]],16);
  f.block(cream,-.696,2.949,.415,.21,.099,.134);
  const comb=[];
  for(let i=0;i<13;i++){
    const x=.55+i*.151;
    f.box(ink,x,2.837,.361,.104,.082,1.11);
    const key=group(g,x,2.873,-.168),b=new Figure(key);
    b.block(i%3===0?wine:cream,0,0,.53,.123,.078,1.049);b.finish();comb.push(key);
  }
  // Revolved bells with a deep throat, rolled lip and a scalloped edge.
  for(let i=0;i<5;i++){
    const x=(i-2)*1.143,h=4.07+1.11*cos((i-2)*.68),k=1.13-Math.abs(i-2)*.138;
    drum(f,brass,x,2.791,-.85,.173,.22);
    hose(f,[copper],.094,[[x,2.91,-.85],[x,h-.49,-.85],[x,h-.12,-.71],[x,h,-.413]],20);
    for(let j=0;j<3;j++)drum(f,brass,x,3.15+.087*j,-.85,.123,.043);
    const bell=group(g,x,h,-.411),b=new Figure(bell);bell.rotation.y=(i-2)*.128;
    const rim=(j,r,d)=>[r*k*cos(tau*j/48),r*k*sin(tau*j/48),d*k+.043*r*sin(tau*j/6)];
    let prev;
    for(const [r,d,c] of [[.096,-.07,copper],[.109,.46,copper],[.166,.728,brass],[.291,.941,brass],
      [.523,1.091,copper],[.544,1.124,brass],[.52,1.156,cream],[.32,1.052,brass],[.167,.872,bronze],[.081,.589,walnut],[.01,.401,ink]]){
      const ring=Array.from({length:48},(_,j)=>rim(j,r,d));if(prev)b.join(c,prev,ring);prev=ring;
    }
    for(let j=0;j<48;j+=6)b.rod(0xffce79,rim(j,.319,1.056),rim(j,.517,1.16),.009);
    b.finish();
  }
  for(const y of [3.305,3.582])f.rod(brass,[-2.3,y,-.868],[2.3,y,-.868],.044);
  finish(f,l);
  let last=0,beat=0;
  return (t,x,z)=>{
    const near=Math.max(0,1-Math.hypot(x-28,z+9)/6);
    beat+=Math.min(.088,t-last)*(.38+1.4*near);last=t;
    platter.rotation.y=-beat*4;
    needle.position.x=.786*sin(beat*.88);
    comb.forEach((key,i)=>key.rotation.x=-.18*Math.max(0,sin(beat*6+i*2.41))**6);
  };
}
