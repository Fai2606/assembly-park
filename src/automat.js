import * as T from '../vendor/three.module.min.js';
import {edge,place,storey,menu} from './decks.js?v=38';
import {treadle} from './treadles.js?v=38';
import {Figure,group,finish,drum,oval,ribbon,hose,sign,bronze,light,navy,petrol,sea,wine,red,cream,lemon,foam,ivory,nickel,PI,sin,cos,tau,sides} from './scenics.js?v=38';

const {lerp,smoothstep}=T.MathUtils;
const brass=0xc58d46,cx=19,cz=-8;
const stops=menu.map((o,i)=>({...o,c:[wine,sea,0xb46b2c][i]}));
export function orderAt(x,z){
  return stops.find(s=>Math.hypot(s.x-x,s.z-z)<1.06);
}
function dish(g,kind){
  const f=new Figure(g);
  if(kind==='BURGER'){
    for(const [y,c,r,h] of [[0,0xd98842,.361,.084],[.085,0x733623,.37,.099],[.185,red,.35,.051],[.241,0x448a49,.374,.042]])
      drum(f,c,0,y,0,r,h,r,28);
    f.box(lemon,0,.181,0,.64,.037,.637);
    oval(f,0xe7a151,0,.278,0,.381,.18,.381,24,6,0);
    for(let j=0;j<14;j++){
      const a=j*2.399,r=.317*Math.sqrt(j/14);
      oval(f,cream,r*sin(a),.28+.179*Math.sqrt(1-(r/.38)**2),r*cos(a),.021,.009,.011,7,4);
    }
  }else if(kind==='SUNDAE'){
    drum(f,petrol,0,0,0,.184,.231,.262);
    drum(f,cream,0,.184,0,.271,.029);
    for(let i=0;i<3;i++)oval(f,[cream,0xe58478,foam][i],.109*cos(tau*i/3),.265,.109*sin(tau*i/3),.18);
    oval(f,cream,0,.402,0,.14);
    oval(f,red,0,.55,0,.07);
    f.rod(bronze,[0,.546,0],[.06,.68,0],.011);
  }else{
    oval(f,0xe9892d,0,.265,0,.291,.266,.291,28);
    f.rod(0x664629,[0,.508,0],[.03,.62,0],.017);
    f.tri(0x518856,[0,.559,0],[.157,.69,.079],[.262,.627,0]);
    f.tri(0x346550,[0,.559,0],[.152,.551,-.066],[.262,.627,0]);
  }
  f.finish();
}
// The last bend is tangent to the helix at entry and to the radial
// delivery track at exit. The plate and both rails use the same curve.
const turn=.934,bend=.312,R=3.398,landing=4.41,deck=1.181;
export function railPoint(s,offset=0){
  if(s<turn){
    const a=(5*PI-bend)*s/turn-PI,r=R+offset;
    return [r*sin(a),7.91-6.61*s/turn,r*cos(a)];
  }
  const t=(s-turn)/(1-turn),v=1-t,control=R/cos(bend);
  const x=-R*sin(bend)*v*v,z=R*cos(bend)*v*v+2*control*v*t+landing*t*t;
  const dx=R*sin(bend)*v,dz=(control-R*cos(bend))*v+(landing-control)*t;
  const scale=offset/Math.hypot(dx,dz);
  // Positive offsets stay on the outer edge as the tangent straightens.
  return [x-dz*scale,deck+(1.3-deck)*v*v,z+dx*scale];
}
const serve=t=>smoothstep(t,3.88,5.12)*(1-smoothstep(t,7.4,8.12));
function display(g,f,o){
  const {caseX:x,caseZ:z,c,name}=o;
  drum(f,navy,x,.025,z,.58,.121,.612);
  drum(f,c,x,.146,z,.528,.955,.446);
  for(let i=0;i<12;i++){
    const a=i*PI/6,point=(r,y)=>[x+r*sin(a),y,z+r*cos(a)];
    f.rod(brass,point(.527,.159),point(.45,1.1),.021);
  }
  drum(f,brass,x,1.1,z,.626,.086);
  drum(f,cream,x,1.186,z,.589,.038);
  const sample=group(g,x,1.224,z);
  sample.name='Menu case '+name;
  dish(sample,name);
  const glass=new Figure(sample);
  drum(glass,cream,0,0,0,.554,.51,.554,32);
  oval(glass,cream,0,.51,0,.554,.482,.554,32,10,0);
  const dome=glass.finish().children.at(-1);
  dome.material=new T.MeshPhongMaterial({transparent:true,opacity:.14,depthWrite:false,
    color:0xb5ede2,specular:0xffecd3,shininess:72});
  drum(f,brass,x,2.199,z,.123,.055,.066);
  oval(f,lemon,x,2.294,z,.087);
  // Narrow reflected strips follow the curvature of the glass.
  for(const a of [o.angle+.878,o.angle+1.066]){
    const p=t=>[x+.558*cos(t)*sin(a),1.734+.484*sin(t),z+.558*cos(t)*cos(a)];
    f.rod(ivory,[p(0)[0],1.38,p(0)[2]],p(0),.012);
    for(let i=0;i<5;i++)f.rod(ivory,p(.166*i),p(.166*(i+1)),.012,.009);
  }
}
export function automat(parent){
  const g=group(parent,cx,0,cz),f=new Figure(g),l=new Figure(g);
  g.name='Half Moon · automatic kitchen';
  for(const [y,h,r,q,c] of [[.02,.122,4.91,5.17,navy],[.142,.166,5.18,5.26,brass],[.308,.405,5.26,5.18,petrol],[.714,.063,5.21,5.21,cream],
    [.778,.118,5.21,4.73,navy],[.884,.105,4.58,4.02,ivory]]){
    drum(f,c,0,y,0,r,h,q,64);
  }
  for(let j=0;j<72;j++){
    const p=(r,y)=>[r*sin(j*tau/72),y,r*cos(j*tau/72)];
    f.rod(bronze,p(5.223,.34),p(5.186,.661),.022);
    if(!(j%3))oval(l,light,...p(5.224,.512),.073);
  }
  drum(f,petrol,0,.98,0,1.76,6.94);
  for(let j=0;j<12;j++){
    const a=j*PI/6,p=(r,y)=>[r*sin(a),y,r*cos(a)];
    f.rod(j%2?wine:ivory,p(1.79,1.1),p(1.79,7.79),.245);
    for(const y of [1.43,3.5,5.57,7.37])f.rod(brass,p(1.79,y),p(1.79,y+.097),.283);
    for(const y of [2.32,4.56,6.58])oval(l,j%2?light:foam,...p(2.038,y),.064);
  }
  const rotor=group(g),track=new Figure(rotor);
  rotor.name='Half Moon delivery track';
  for(let i=0;i<236;i++){
    const a=i/236,b=(i+1)/236;
    const section=t=>{
      const left=railPoint(t,-.449),right=railPoint(t,.449);
      const below=([x,y,z])=>[x,y-.127,z];
      return [left,right,below(right),below(left)];
    };
    track.join(i%10<5?red:cream,section(a),section(b));
    for(const s of sides)track.rod(brass,railPoint(a,.436*s),railPoint(b,.436*s),.034);
    if(i%7===0&&b<turn){
      const [x,y,z]=railPoint(b);
      track.rod(nickel,[.476*x,y-.124,.476*z],[1.114*x,y-.124,1.114*z],.037);
    }
  }
  // Receiving socket on the same rotary bed. The extension runs under
  // the brass edge guides and carries the empty plate home after the meal.
  drum(track,navy,0,.827,landing,.574,.235);
  drum(track,brass,0,1.062,landing,.572,.079);
  for(const s of sides){
    track.rod(brass,[s*.436,deck,landing],[s*.436,deck,landing+.317],.034);
    oval(track,brass,s*.436,deck,landing+.317,.044);
  }
  track.finish();
  drum(f,brass,0,8.73,0,4.81,.21,4.82,64);
  drum(f,petrol,0,8.94,0,4.85,.253,4.85,64);
  drum(l,light,0,8.662,0,4.701,.068,4.701,64);
  oval(f,ivory,0,9.19,0,4.83,2.694,4.83,64,15,0);
  for(let i=0;i<16;i++){
    const a=tau*i/16;
    hose(f,[brass],.023,Array.from({length:16},(_,j)=>{
      const r=4.85*cos(j*PI/30);return [r*sin(a),9.19+2.71*sin(j*PI/30),r*cos(a)];
    }),24);
    oval(l,light,4.837*sin(a),9.071,4.837*cos(a),.093);
  }
  drum(f,brass,0,11.81,0,.426,1.822);
  const carrier=group(rotor),b=new Figure(carrier);
  b.block(petrol,0,.941,-.811,.817,.094,1.676,.09);
  for(const s of sides)b.rod(brass,[s*.329,1,-1.56],[s*.329,1,-.202],.035);
  drum(b,wine,0,.974,0,.416,.199,.517);
  drum(b,navy,0,1.173,0,.512,.012);
  b.finish();
  const tray=group(rotor),plate=new Figure(tray);
  drum(plate,cream,0,0,0,.38,.063,.552,36);
  ribbon(plate,[wine],0,.065,0,.463,.021);plate.finish();
  for(const s of sides){
    for(let j=0;j<3;j++){
      const x=(5.06+j*.32)*s;
      hose(f,[j%2?cream:sea,j%2?red:cream],.126,[[x,.1,-1.2],[x,7.11,-1.2],[x,9.94,-1.19],[x*.89,10.39,-1.01],[3.4*s,10.4,-1.04]],38);
    }
  }
  const controls=stops.map(o=>{
    const switchPad=treadle(parent,o.x,o.z,o.name,o.c);
    const booth=group(g,0,0,0,o.angle),frame=new Figure(booth);
    frame.block(wine,0,9.09,4.875,3.379,.81,.228,.22);
    frame.finish();
    sign(booth,o.name,0,9.09,4.998,3.2,.66,0,'#732739').scale.x=-1;
    const portion=group(tray,0,.067,0);dish(portion,o.name);
    portion.name='Order · '+o.name;
    display(g,f,o);
    return {o,portion,switchPad};
  });
  finish(f,l);
  return order=>{
    const t=order?.age??0;
    const active=!!order;
    const reach=serve(t),a=order?.choice.angle||0;
    rotor.rotation.y=a*smoothstep(t,0,1.52)*(1-smoothstep(t,7.66,8.35));
    carrier.position.z=landing+1.25*reach;
    const u=smoothstep(t,.32,3.85);
    tray.position.set(...railPoint(u));
    tray.position.z+=1.25*reach;
    tray.position.y+=.01+.87*(1-smoothstep(t,0,.38))-.41*smoothstep(t,8.11,8.35);
    tray.visible=active&&t<8.31;
    for(const {o,portion,switchPad} of controls){
      const chosen=order?.choice===o;
      switchPad(chosen?1:0,chosen);
      portion.visible=chosen&&t<7.38;
      portion.scale.setScalar(Math.max(.001,1-.32*smoothstep(t,5.94,6.11)-.34*smoothstep(t,6.47,6.64)-.34*smoothstep(t,7,7.23)));
    }
  };
}

export function meal(choice,p,view){
  const from=p.clone(),start=view.position.clone(),sight=view.getWorldDirection(new T.Vector3()).multiplyScalar(6).add(start);
  const {angle:a}=choice;
  const lens=new T.Vector3(),target=new T.Vector3(),floor=storey;
  const point=(v,r,y,side=0)=>place(v,-edge-cx-r*sin(a)-side*cos(a),floor+y,cz+r*cos(a)-side*sin(a));
  const order={choice,age:0};
  return {order,update(dt,p,camera){
    const t=order.age=Math.min(8.35,order.age+dt),approach=smoothstep(t,4.14,5.51);
    const normal=smoothstep(t,0,.81),eat=smoothstep(t,5.51,5.96)*(1-smoothstep(t,7.22,7.68));
    point(p,9.12-2.039*approach,.164*(1-approach)).lerp(from,1-normal);
    const upper=1-smoothstep(t,.6,3.67),close=smoothstep(t,3.76,5.51)*(1-smoothstep(t,7.46,8.35));
    const side=a>0?-1:1;
    point(lens,lerp(12,8.4,close),3.37+2.64*upper-close*1.173,side*(1.9+close*3.678)*(1-smoothstep(t,7.69,8.35)));
    point(target,2.89+3.449*close+2.28*smoothstep(t,7.57,8.35),2.2+3.81*upper-1.026*close);
    camera.position.lerpVectors(start,lens,normal);camera.up.set(0,1,0);camera.lookAt(target.lerp(sight,1-normal));
    return {yaw:a-PI/2,pitch:0,walk:sin(PI*approach),eat,done:t===8.35};
  }};
}
