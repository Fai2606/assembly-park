import * as T from '../vendor/three.module.min.js';
import {switchboard} from './performers.js?v=42.5';
import {garland} from './nightlights.js?v=43.6';
import {visitGroup} from './rooms.js?v=38';
import {Figure,group,finish,drum,oval,rail,ribbon,sign,arch,hose,floorShade,checks,PI,sin,cos,tau,
  ink,navy,petrol,sea,wine,cream,red,foam,bronze,light,salmon,lemon,sides} from './scenics.js?v=42.5';

const position=(a,r,y)=>[r*sin(a),y,r*cos(a)];
const stations=['horse','crane','elephant','zebra','egret','horse'];
const sectors=['WIND','SKY','TIDES','RAIL','LIGHT','TIME'];
const H=5.91;
function* controlCrew(root){
  const acts=[],traces=[];
  const fabric=new Figure(root),filament=new Figure(root);
  checks(fabric,0x2e6869,17,17,0,0,.004,.52,(x,z)=>Math.hypot(x,z)>8.19);
  ribbon(fabric,[cream,red],0,.012,0,8.19,.26,96);
  const scanner=group(root),scope=new Figure(scanner);
  for(let j=0;j<6;j++){
    const a=j*PI/3;
    hose(fabric,[j%2?red:sea,cream],.086,[position(a,1,1.71),position(a,1.91,4.6),
      position(a,3.16,5.15),position(a+.43,5.67,4.88),position(a,7.47,5.31),position(a,7.47,H-.34)],26);
    drum(fabric,bronze,...position(a,7.47,5.33),.23,.17,.24);
    scope.rod(foam,[0,3.08,0],position(a,1.64,3.08),.047);
    oval(scope,lemon,...position(a,1.64,3.08),.14);
  }
  finish(fabric,filament);finish(scope);
  yield;
  for(const [i,kind] of stations.entries()){
    const a=i*PI/3;
    const bay=group(root,...position(a,6.37,0),a),f=new Figure(bay),l=new Figure(bay);
    const tint=i%2?sea:red;
    // Horses, birds and the elephant use the same contact solve as the base.
    const operator=group(bay,0,.02,-.34);
    acts.push(switchboard(operator,kind,i%2?1:-1));
    f.block(wine,0,.21,1.68,4.96,.38,1.08,.15);
    f.block(tint,0,.714,1.71,5.17,1.052,1.15,.16);
    f.block(cream,0,1.241,1.7,5.29,.124,1.27,.18);
    f.box(ink,0,1.339,1.61,4.94,.1,1.03);
    for(let k=-9;k<=9;k++){
      const x=k*.244;
      for(let j=0;j<2;j++)drum(f,[cream,salmon,sea,red,lemon][(k+10+j+i)%5],x,1.389,1.38+j*.21,.071,.056,.058,8);
      f.box(ink,x,1.012,2.303,.146,.23,.069);
      l.box((k+i)%3?0xf8bb74:0x9dddc1,x,1.041,2.345,.104,.089,.031);
    }
    for(const s of sides){
      // Curved side cabinets leave the operator's neck and trunk clear.
      const x=s*2.43;
      f.block(petrol,x,1.05,.99,.74,2.07,1.83,.23);
      f.block(cream,x,1.86,1.88,.768,1.27,.51,.22);
      f.rod(ink,[x,2,2.131],[x,2,2.176],.302);
      l.rod(0xa3dcca,[x,2,2.177],[x,2,2.184],.26);
      const hand=group(bay,x,2,2.207),needle=new Figure(hand);
      needle.rod(wine,[0,-.041,0],[0,.203,0],.027,.012);needle.finish();
      traces.push(hand);
      for(let k=0;k<6;k++)f.box(wine,x,1.36+.047*k,2.139,.49,.019,.022);
      f.rod(bronze,[x,2.53,1.89],[x,2.89,1.89],.033);
      oval(l,light,x,2.91,1.89,.096);
    }
    sign(bay,'0'+(i+1)+'   /   '+sectors[i],0,.563,2.3,1.96,.378);
    floorShade(bay,.025,[[0,0,1.93,1.4,.6]]);
    finish(f,l);
    yield;
  }
  return t=>{
    scanner.rotation.y=1.37*t;
    acts.forEach((a,i)=>a(t+i*2.95));
    traces.forEach((hand,i)=>hand.rotation.z=.91*sin(t*2+i)+.062*cos(19*t));
  };
}
export function controlRoom(tower){
  const rotor=group(tower,0,31.68);rotor.name='Circus control room';
  const deck=rotor.getWorldPosition(new T.Vector3());
  const glass=new T.Mesh(new T.CylinderGeometry(10.72,9.16,H,64,1,true),
    new T.MeshBasicMaterial({color:0x91d8d6,transparent:true,opacity:.083,depthWrite:false}));
  glass.position.y=H/2;glass.userData.solidGlass=true;rotor.add(glass);
  const f=new Figure(rotor),l=new Figure(rotor),lamps=[];
  drum(f,petrol,0,.002,0,9.19,.084,9.19,64);
  drum(f,bronze,0,.086,0,9.2,.076,9.23,64);
  drum(f,navy,0,.162,0,9.16,.028,9.16,64);
  for(const [c,r,y,h] of [[petrol,1.27,.19,H-.24],[wine,1.61,.22,.5],[bronze,1.5,1.33,.1],[red,1.41,2.42,.42],[cream,1.43,4.12,.37],[sea,10.69,H-.35,.32]])
    drum(f,c,0,y,0,r,h,r,48);
  for(let i=0;i<24;i++){
    const a=(i+.5)*PI/12,b=a+PI/12;
    f.tri(i%2?red:cream,[0,H-.384,0],position(a,10.72,H-.384),position(b,10.72,H-.384));
    const p=position(a,9.18,.128),q=position(a,10.73,H-.05);
    f.rod(i%4?bronze:cream,p,q,i%4?.043:.096);
    f.rod(i%2?cream:wine,position(a,1.31,.22),position(a,1.31,H-.39),.053);
    lamps.push(position(a,10.68,H-.36));
    l.rod(light,position(a,10.65,H-.401),position(b,10.65,H-.401),.052);
  }
  finish(f,l);
  garland(rotor,lamps,0xffe9a3,1.04,.68);
  rotor.traverse(o=>{if(o!==glass)o.userData.airborne=true;});
  // From the far shore only the striped drum, window ribs and silhouettes remain.
  const far=group(rotor,0,.19),c=new Figure(far);
  for(let i=0;i<6;i++){
    const [x,,z]=position(i*PI/3,7.18,0);
    drum(c,i%2?red:sea,x,.01,z,1.4,1.34,1.48,10);
    drum(c,cream,x,1.35,z,1.48,.12,1.46,10);
    oval(c,0x273b46,x*.81,1.92,z*.81,.6,.92,.65,9,5);
  }
  c.finish().children.at(-1).userData.airborne=true;
  const full=visitGroup(group(rotor,0,.19),'Signal operators',controlCrew,0);
  return {rotor,deck,run(t,dt,visitor){
    rotor.rotation.y=t*.068;
    const dist=deck.distanceToSquared(visitor);
    if(dist>75*75)full.release();
    const work=dist<61*61?full.prepare(dist<26*26):full.current;
    far.visible=!work;
    work?.(t);
  }};
}
