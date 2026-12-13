import * as T from '../vendor/three.module.min.js';
import { toCreasedNormals } from '../vendor/BufferGeometryUtils.js';
import { Figure, bearRig } from './menagerie.js?v=31.4';
import { garland } from './nightlights.js?v=32.9';

const {PI,sin,cos}=Math;
const red=0xd9223e,gold=0xffd045,navy=0x142e53,blue=0x1265ae,ivory=0xfff8e8,
  ink=0x171c27,sea=0x159a99,sides=[-1,1];
function node(parent,x=0,y=0,z=0){
  const g=new T.Group();
  g.position.set(x,y,z);parent.add(g);
  return g;
}
function band(f,tone,y,r,h,end=r,n=32){
  f.rod(tone,[0,y,0],[0,y+h,0],r,end,n);
}
function arc(f,tone,points,width,end=width){
  for(let k=1;k<points.length;k++){
    const w=i=>width+(end-width)*i/(points.length-1);
    f.rod(tone,points[k-1],points[k],w(k-1),w(k),8);
  }
}
// A continuous taper keeps the elephant's trunk from breaking into cylinders.
function trunk(f,skin,points){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  const steps=14,frames=curve.computeFrenetFrames(steps,false);
  let prev;
  for(let i=0;i<=steps;i++){
    const u=i/steps,c=curve.getPointAt(u),radius=.198-.109*u;
    const ring=Array.from({length:10},(_,j)=>{
      const a=j*PI/5;
      return c.clone().addScaledVector(frames.normals[i],radius*cos(a))
        .addScaledVector(frames.binormals[i],-radius*sin(a)).toArray();
    });
    if(prev)f.join(skin,prev,ring);
    prev=ring;
  }
  for(let j=1;j<prev.length-1;j++)f.tri(skin,prev[0],prev[j+1],prev[j]);
}
const coats={Elephant:0x939fac,Lion:0xe1a341,Monkey:0x704934};
export function circusAnimal(station,kind,second,passenger=false){
  const rig=node(station);
  rig.name=kind+(passenger?' passenger':' operator');
  if(kind==='Bear'){
    const {neck,arms,legs}=bearRig(rig,0,second?0x513329:0xf2eadc,second?0xd59766:0xc7b7a2,red);
    if(passenger)for(const {hip} of legs){
      hip.rotation.x=-1.08;
      hip.position.setY(.45).setZ(.79);
    }
    return t=>{
      neck.rotation.set(.19+.12*sin(t*1.8),.34*sin(t*.93),0);
      for(const {shoulder,s} of arms)shoulder.rotation.x=-.46-.16*sin(t*3.8+s);
    };
  }
  const elephant=kind==='Elephant',lion=kind==='Lion';
  const skin=coats[kind];
  const cloth=passenger?skin:elephant?red:lion?blue:sea;
  const body=new Figure(rig),arms=[];
  body.form(cloth,0,0,0,[[.29,.83,.76],[.66,1,.94],[1.37,1.13,.96],
    [1.93,1.28,.89],[2.13,.81,.64]],.45);
  if(!passenger)for(let i=0;i<3;i++)body.rod(gold,[0,1.38+.23*i,.444],[0,1.38+.23*i,.501],.055);
  for(const s of sides){
    if(passenger){
      body.rod(skin,[.25*s,.56,0],[.29*s,.49,.655],.235,.19,10);
      body.rod(skin,[.29*s,.49,.655],[.29*s,.11,.705],.19,.146,10);
      body.block(skin,s*.29,.11,.817,.37,.217,.421,.56);
    }else{
      body.rod(navy,[.287*s,.07,0],[.25*s,.71,0],.181,.233);
      body.block(ink,s*.29,.11,.08,.43,.22,.57,.56);
      body.rod(gold,[s*.381,1.99,0],[s*.729,1.99,0],.167,.176);
    }
    const arm=node(rig,.56*s,1.88,0),sleeve=new Figure(arm);
    sleeve.rod(cloth,[0,0,0],[.17*s,-.49,.22],.205,.15,10);
    sleeve.rod(cloth,[.17*s,-.46,.195],[.07*s,-.62,.75],.16,.117,10);
    sleeve.rod(gold,[s*.08,-.59,.68],[s*.064,-.62,.78],.149,.144,10);
    sleeve.block(skin,.055*s,-.64,.878,.29,.207,.382,.62);
    sleeve.finish();arms.push(arm);
  }
  if(!lion&&!elephant)arc(body,skin,[[0,.48,-.36],[-.24,.53,-.83],[-.77,1,-1.06],
    [-1.22,1.65,-.86],[-1.36,2.2,-.56],[-1.14,2.5,-.36],[-.94,2.44,-.28]],.089,.053);
  band(body,passenger?red:ivory,2.056,.49,.107,.52,16);
  body.finish();
  const neck=node(rig,0,2.43,.123),h=new Figure(neck);
  circusHead(h,kind,passenger,cloth);
  h.finish();
  return t=>{
    neck.rotation.set((elephant?.014:.119)+.097*sin(t*1.54),.32*cos(.98*t),.039*sin(t*2));
    arms.forEach((arm,i)=>arm.rotation.x=-.203+.139*sin(4.1*t+i*2.53));
  };
}

// The station crew, airship passengers and traffic share the same faces.
export function circusHead(h,kind,passenger=true,cloth){
  const elephant=kind==='Elephant',lion=kind==='Lion',skin=coats[kind];
  const face=elephant?.59:lion?.48:.421;
  h.block(skin,0,0,0,face*2,face*1.85,face*1.7,.78);
  if(lion){
    for(let j=0;j<13;j++){
      const a=j*2*PI/13;
      const at=r=>[r*sin(a),r*cos(a)-.04,-.14];
      h.rod(j%2?0x84522d:0x995530,at(.26),at(.79+.06*cos(5*a)),.326,.117,8);
    }
    for(const s of sides)h.block(0xffe3ae,s*.13,-.13,.467,.339,.25,.31,.71);
    h.rod(ink,[0,-.016,.525],[0,-.043,.638],.127,.089,6);
  }else if(elephant){
    for(const s of sides){
      h.form(skin,.64*s,0,-.06,[[-.56,.27,.13],[-.15,.83,.37],[.331,.89,.4],[.532,.41,.23]],.6);
      arc(h,ivory,[[s*.251,-.221,.38],[s*.29,-.484,.76],[s*.33,-.44,1.01]],.089,.012);
    }
    const points=[[0,.066,.39],[0,-.21,.633],[0,-.63,.71],[0,-.78,.92],
      [.18,-.73,1.142],[.31,-.52,1.25]];
    if(passenger)arc(h,skin,points,.198,.089);
    else trunk(h,skin,points);
  }else{
    for(const s of sides){
      h.rod(skin,[s*.47,.02,-.13],[s*.47,.02,.09],.205,.192,12);
      h.rod(0xf2be87,[s*.47,.02,.09],[s*.47,.02,.12],.123,.112,12);
      h.block(0xeebf85,s*.139,.041,.318,.335,.375,.144,.83);
    }
    h.block(0xe2ac7d,0,-.157,.38,.604,.311,.29,.78);
    for(const s of sides)h.rod(ink,[s*.056,-.085,.511],[s*.056,-.085,.531],.021);
  }
  for(const s of sides){
    const z=elephant?.49:lion?.391:.382;
    h.rod(ink,[s*face*.42,.062,z-.041],[s*face*.42,.057,z+.034],.05,.046,9);
  }
  // A peaked uniform cap sits between the ears.
  if(!passenger){
    const brim=elephant?.524:lion?.49:.36;
    h.rod(navy,[0,brim,.113],[0,brim+.053,.113],.36,.36,16);
    band(h,cloth,brim+.052,.261,.176,.312,16);
    band(h,gold,brim+.073,.275,.042,.289,16);
  }
  return skin;
}

export function controlRoom(tower){
  const rotor=node(tower,0,31.68);
  rotor.name='Circus control room';
  const deck=rotor.getWorldPosition(new T.Vector3());
  // A circular, fixed collision surface stays aligned as the frames turn.
  const glass=new T.Mesh(new T.CylinderGeometry(10,8,4.26,64,1,true),
    new T.MeshBasicMaterial({color:0x87dcea,transparent:true,opacity:.104,depthWrite:false}));
  glass.position.y=2.13;glass.userData.solidGlass=true;
  rotor.add(glass);
  const f=new Figure(rotor),lamps=[];
  const position=(a,r,y)=>[r*sin(a),y,r*cos(a)];
  band(f,navy,.012,8,.095);
  band(f,gold,.108,8.06,.065);
  band(f,navy,.176,7.947,.014);
  band(f,navy,4.026,9.98,.213,10.21);
  band(f,gold,3.97,9.991,.055);
  for(let i=0;i<24;i++){
    const a=(i+.5)*PI/12;
    f.tri(i%2?red:ivory,[0,3.932,0],position(a,9.84,3.932),position(a+PI/12,9.84,3.932));
    f.rod(0x48a39e,position(a,8,.064),position(a,10,4.17),.081,.091);
    lamps.push(position(a,9.94,3.962));
    for(let j=0;j<2;j++){
      const b=a+j*PI/24;
      f.tri((i+j)%2?red:ivory,position(b,9.84,3.95),
        position(b+PI/24,9.84,3.95),position(b+PI/48,9.73,3.65));
    }
  }
  band(f,blue,.12,1.97,3.92);
  for(let i=0;i<24;i++){
    const a=i*PI/12,p=(angle,y)=>position(angle,2.04,y);
    const c=i%2?ivory:red;
    f.tri(c,p(a,.151),p(a,3.89),p(a+PI/12,3.89));
    f.tri(c,p(a,.151),p(a+PI/12,3.89),p(a+PI/12,.151));
  }
  band(f,navy,2.27,2.126,.66);
  for(const y of [2.23,2.92,3.72])band(f,gold,y,2.165,.065);
  f.finish();
  garland(rotor,lamps,0xffe9a3,1.32,.68);
  const crew=node(rotor,0,.19),workers=[];
  const display=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const panels=new Figure(crew);
  for(let i=0;i<8;i++){
    const a=i*PI/4;
    const station=node(crew,...position(a,5.79,0));
    station.rotation.y=a;
    const desk=new Figure(station);
    desk.block(blue,0,.59,1.26,3.45,1.17,.82,.19);
    desk.block(gold,0,1.081,1.26,3.64,.061,.97,.36);
    desk.block(navy,0,1.174,1.26,3.65,.135,1.001,.36);
    for(let k=0;k<9;k++){
      desk.rod([red,ivory,sea,gold][(k+i)%4],[(k-4)*.253,1.233,1.106],[(k-4)*.253,1.277,1.106],.081);
    }
    for(const s of sides){
      desk.block(ink,1.385*s,1.501,1.423,.67,.65,.213,.39);
      desk.rod(0x86ecdc,[1.385*s,1.52,1.53],[1.385*s,1.52,1.548],.232,.232,16);
      desk.rod(navy,[1.385*s,1.52,1.55],[1.385*s+.12*s,1.64,1.554],.031,.016);
      desk.rod(0x899eac,[1.385*s,1.223,.889],[1.385*s,1.62,.712],.04);
      desk.block(red,s*1.385,1.66,.708,.178,.178,.168,.72);
    }
    for(let j=-2;j<=2;j++){
      const at=(d,y)=>position(a+(j*.41+d)/7.47,7.513,y);
      panels.tri(j%2?ivory:gold,at(-.145,1.016),at(.145,1.016),at(0,.737));
      panels.rod(j%2?0x8dffec:0xffeb73,at(0,.516),at(0,.621),.066,.066,9);
    }
    desk.finish();
    const operator=node(station);
    workers.push(circusAnimal(operator,['Bear','Lion','Monkey','Elephant'][i%4],i>=4));
    // Smooth the crew only, keeping crisp seams on the caps and consoles.
    operator.traverse(o=>{
      if(o.isMesh)o.geometry=toCreasedNormals(o.geometry,PI/3);
    });
  }
  panels.finish();crew.children.at(-1).material=display;
  // Only the glazing participates in collisions. All moving props are inside it.
  rotor.traverse(o=>{if(o!==glass)o.userData.airborne=true;});
  return {rotor,deck,run(t,dt,visitor){
    rotor.rotation.y=t*.082;
    const near=deck.distanceToSquared(visitor)<110*110;
    if(near)workers.forEach((work,i)=>work(t+3.39*i));
  }};
}
