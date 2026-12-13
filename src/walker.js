import * as T from '../vendor/three.module.min.js';
import {Figure} from './menagerie.js?v=27';
import {lawn} from './land.js?v=25';

const {PI,sin,cos,abs}=Math;
const lagoon=0x359fa8,navy=0x153968,red=0xd9344a,cream=0xfff7df,gold=0xffd657;

function partyHat(trunk){
  const hat=child(trunk,-.12,7.43,.13),f=new Figure(hat);
  hat.rotation.z=.13;
  f.rod(navy,[0,0,0],[0,.136,0],1.116,1.102,48);
  f.rod(gold,[0,.136,0],[0,.203,0],1.107,1.082,48);
  f.rod(red,[0,.203,0],[0,2.43,0],1.05,.025,48);
  // Drape each spot over the cone so it stays round seen in profile.
  for(const [row,count] of [12,9,6,4].entries()){
    const h=.46+row*.472,r=1.05-(h-.203)*1.025/2.227;
    for(let i=0;i<count;i++){
      const at=(u,v)=>{
        const a=(i+.5*row)*2*PI/count+u/r,d=r+.009-v*1.025/2.227;
        return [d*sin(a),h+v,d*cos(a)];
      };
      const dot=k=>at(.123*cos(k*PI/8),.112*sin(k*PI/8));
      for(let k=0;k<16;k++)f.tri(cream,at(0,0),dot(k),dot(k+1));
    }
  }
  f.plumage(gold,[[2.235,0,.087,.087],[2.31,0,.196,.196],[2.452,0,.236,.236],
    [2.599,0,.185,.185],[2.681,0,.048,.048]],true,14);
  f.finish();
}
function child(g,x,y,z){
  const p=new T.Group();p.position.set(x,y,z);g.add(p);return p;
}
export function streetWalker(park,shadow){
  const path=child(park,22.5,lawn,137.58),stone=new Figure(path);
  path.name='Sunwheel promenade';
  stone.box(0xeee0be,0,.026,0,31,.067,5.52);
  for(let i=-15;i<=15;i++){
    stone.box(i%2?0xc35958:0xfff1ce,i,.042,2.593,.999,.078,.328);
    if(i%2)stone.box(0xd3c4ab,i,.059,-.17,.049,.016,5.18);
  }
  stone.finish().children[0].userData.pavement=true;
  const g=child(park,33,lawn+.077,136.7),trunk=child(g,0,0,0);
  g.name='Promenade ringmaster';g.userData.perch=5;
  const body=new Figure(trunk),limbs=[];
  body.plumage(lagoon,[[2.53,0,1.05,.7,0],[3.12,0,1.48,1.04,0],[4.16,0,1.29,.91,0],
    [5.26,.09,1.55,1.12,0],[6.09,.13,1.74,1.21,0],[6.88,.15,1.57,1.09,0],
    [7.41,.18,1.05,.81,0],[7.79,.13,.44,.36,0],[7.87,.1,.04,.05,0]],true,24);
  body.finish();
  partyHat(trunk);
  const face=child(trunk,0,6.56,1.317),eye=new Figure(face);
  face.rotation.x=-.126;
  for(let i=0;i<22;i++){
    const p=(j,s)=>{
      const u=j/11-1;
      return [.693*u,s*.301*(1-u*u),-.102*u*u];
    };
    eye.tri(cream,p(i,1),p(i,-1),p(i+1,-1));
    eye.tri(cream,p(i,1),p(i+1,-1),p(i+1,1));
    for(const s of [-1,1])eye.rod(navy,p(i,s),p(i+1,s),.033,.033,6);
  }
  eye.rod(gold,[0,0,-.019],[0,0,.014],.274,.264,24);
  eye.rod(navy,[0,0,.014],[0,0,.026],.134,.129,16);
  eye.finish();
  for(const s of [-1,1]){
    const arm=child(trunk,1.43*s,6.29,0),a=new Figure(arm);
    a.plumage(lagoon,[[-4.21,.11,.413,.34,1.89*s],[-3.51,.02,.56,.46,1.94*s],
      [-2.54,0,.58,.52,1.81*s],[-1.37,0,.66,.59,1.36*s],[-.36,0,.77,.65,.71*s],
      [.32,0,.69,.62,.21*s],[.55,0,.17,.23,0]],true,18);
    for(let j=-1;j<=1;j++)a.rod(lagoon,[1.9*s,-3.87,j*.225],
      [1.61*s,-4.68+.19*j*j,j*.221],.206,.066,8);
    a.rod(lagoon,[1.56*s,-3.57,.2],[1.06*s,-4.094,.39],.245,.081,9);
    a.finish();
    const hip=child(g,.946*s,3.14,0),leg=new Figure(hip);
    leg.plumage(lagoon,[[-3.14,.173,.75,1.05,.48*s],[-2.74,.129,.806,1.067,.47*s],
      [-2.22,0,.608,.689,.43*s],[-1.22,0,.732,.766,.327*s],
      [-.38,0,.847,.858,.041*s],[.527,0,.45,.463,-.32*s]],true,18);
    leg.finish();limbs.push({arm,hip,s});
  }
  shadow(g,0,0,6.53,4.78);
  g.traverse(m=>m.userData.airborne=true);
  let distance=0;
  const lane=21,turn=3.85,segment=lane+turn;
  function pose(u){
    const side=u<segment?-1:1,t=u%segment;
    const x=(side<0?33:12)+side*Math.min(t,lane);
    const a=-side*PI*(T.MathUtils.smoothstep(t,lane,segment)-.5);
    return {x,a,step:Math.min(t,lane)*12/lane};
  }
  const near=(p,x)=>p&&p.y<lawn+8&&p.y>lawn-1&&Math.hypot(p.x-x,p.z-g.position.z)<5.45;
  function walk(time,dt,car,cat,bird){
    const next=(distance+dt*1.77)%(2*segment);
    const goal=pose(next);
    if(![car,cat,bird].some(p=>near(p,goal.x)&&abs(p.x-goal.x)<=abs(p.x-g.position.x)))distance=next;
    const {x,a,step}=pose(distance);
    g.position.x=x;g.rotation.y=a;
    // Plant the supporting foot in world space while the other swings past.
    const support=Math.floor(step)%2?1:-1,progress=step%1;
    const pace=sin(PI*step);
    trunk.position.y=.092*abs(pace)+.042*sin(time*1.86);
    trunk.rotation.y=.136*pace+.154*sin(.94*time);
    const blink=time%5.31;
    face.scale.y=1-.957*T.MathUtils.smoothstep(blink,4.93,5.08)*(1-T.MathUtils.smoothstep(blink,5.08,5.27));
    for(const {arm,hip,s} of limbs){
      const planted=s===support;
      arm.rotation.x=.246*(planted?1:-1)*cos(PI*progress);
      hip.position.z=(planted?1:-1)*lane/24*(1-2*progress);
      hip.position.y=3.14+(planted?0:.36*sin(PI*progress));
    }
  }
  walk(0,0);
  return {g,walk,contact(x,y,z,r,out){
    const p=g.position;
    if(abs(x-p.x)>5+r||abs(z-p.z)>5+r||y+r<p.y||y-r>p.y+10.22)return false;
    const dx=cos(g.rotation.y),dz=-sin(g.rotation.y);
    const u=T.MathUtils.clamp((x-p.x)*dx+(z-p.z)*dz,-1,1);
    for(const offset of y+r<1.45+p.y?[u]:[u,-3.18,3.18]){
      const a=x-p.x-offset*dx,b=z-p.z-offset*dz;
      if(a*a+b*b<(r+(abs(offset)>2?1.02:1.47))**2){
        if(out)out.set(a,0,b).normalize();
        return true;
      }
    }
    return false;
  }};
}
