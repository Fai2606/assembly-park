// Coaxial ship intake. The lift, instrument deck and rotor share this axis.
import * as T from '../vendor/three.module.min.js';
import {Figure,group,cos,sin,tau,drum,ribbon,coin} from './scenics.js?v=54';
import {cast} from './foundry.js?v=54';
import {turning} from './orbital.js';
import {enamel} from './dairy-panels.js';

export const hub=11;
const {ink,slate,shell,rail,steel,signal,light,glassBlue}=enamel;
const beam=0x76f6ff;
const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');

// Ten leaves shaped like the exterior shutter. Every moving edge is shared
// with the next leaf, so the closed landing surface has no overlapping faces.
function iris(parent){
  const skin=new Figure(parent);
  ribbon(skin,Array.from({length:20},(_,i)=>i%2?(i%4===1?steel:rail):ink),0,0,0,1,1.6,20);
  const blades=cast(skin),verts=blades.geometry.attributes.position;
  blades.name='Receiving iris';
  verts.setUsage(T.DynamicDrawUsage);
  let last=-1;
  const set=open=>{
    if(open===last)return;
    last=open;
    let k=0;
    function vertex(i,inner){
      const a=tau*i/10+(inner?.43*(1-open):0),r=inner?2.77*open:2.77;
      verts.setXYZ(k++,sin(a)*r,-.017,cos(a)*r);
    }
    for(let i=0;i<10;i++){
      for(const [a,b] of [[i,i+.036],[i+.036,i+1]]){
        vertex(a,true);vertex(b,false);vertex(a,false);
        vertex(a,true);vertex(b,true);vertex(b,false);
      }
    }
    verts.needsUpdate=true;
  };
  set(0);
  return set;
}

export function intake(root){
  const g=group(root,0,0,hub),f=new Figure(g),l=new Figure(g);
  g.name='Beam collector';
  const shutter=iris(g);
  turning(f,0,-4.1,0,2.37,[[3.83,2.37,slate],[4.08,2.423,ink],[4.12,2.58,rail],
    [4.12,2.81,ink],[4.089,3.02,steel]],64);
  for(const y of [-.41,-1.26,-2.27,-3.38])ribbon(l,[beam],0,y,0,2.18,.22,48);
  coin(l,beam,0,-4.09,0,2.38,48);
  ribbon(l,[glassBlue],0,.028,0,2.47,.062,64);
  ribbon(f,[signal,shell,shell,shell],0,.029,0,2.619,.108,40);
  // Pressure jacket, projection lens and radial heat sinks. Keep the
  // underside open so the vanes are visible from the arrival point.
  turning(f,0,8.43,0,2.59,[[.026,3.54,ink],[.141,3.87,rail],[.481,3.91,signal],
    [.62,3.82,signal],[.74,3.66,shell],[.82,3.27,steel],[1.31,3.65,ink],
    [1.85,4.19,steel],[2.08,4.23,shell],[2.28,4.09,rail],[3.73,4.48,slate],
    [4.04,5.37,ink],[4.24,5.63,rail],[4.6,5.61,shell],[4.76,5.46,ink],
    [5.37,6.52,slate],[5.91,6.76,rail],[6.59,6.76,ink]],48);
  turning(f,0,8.43,0,2.59,[[.15,2.46,steel],[.78,2.15,ink],[1.32,2.12,slate],[1.49,0,ink]],40);
  for(const [r,y,w] of [[6.08,13.402,.097],[5.01,12.24,.085],[3.538,9.618,.23],
    [3.13,8.416,.225],[2.72,8.42,.078],[2.284,8.681,.097]])
    ribbon(l,[r<4?beam:light],0,y,0,r,w,48);
  for(let i=0;i<24;i++){
    const a=i*tau/24,at=(r,y,j=0)=>[r*sin(a+j),y,r*cos(a+j)];
    f.rod(i%3?rail:signal,at(4.03,10.6),at(4.68,12.48),.118,.12);
    f.rod(ink,at(3.61,8.444),at(3.61,8.41),.079,.072);
    if(i%3===0){
      f.rod(steel,at(3.56,9.03),at(4.26,10.33),.163,.254);
      f.rod(signal,at(5.5,12.61),at(6.88,14.16),.13,.147);
    }
  }
  const rotor=group(g,0,9.29,0),vanes=new Figure(rotor);
  rotor.name='Intake rotor';
  for(let i=0;i<12;i++){
    const a=tau*i/12,p=(r,b,h)=>[r*sin(a+b),h,r*cos(a+b)];
    const u=p(.57,0,0),v=p(.57,.4,.119),w=p(2.09,.16,-.051),x=p(2.09,.54,.164);
    vanes.tri(rail,u,v,w);vanes.tri(steel,v,x,w);
  }
  drum(vanes,ink,0,-.18,0,.646,.55,.722,24);
  drum(l,beam,0,9.079,0,.47,.071);
  cast(f);cast(l,true);cast(vanes);
  const pulse=group(g),glow=new Figure(pulse);
  pulse.name='Tractor pulse';
  for(let i=0;i<3;i++)ribbon(glow,[beam],0,i*.78,0,1.63+i*.079,.048,48);
  cast(glow,true);
  pulse.visible=false;
  return (time,t)=>{
    const q=T.MathUtils.smoothstep(t,7.97,8.42);
    shutter(1-q);
    rotor.rotation.y=reduced?.matches?0:time*.58+Math.min(t,8.61)*3.85;
    pulse.visible=t<8.64&&!reduced?.matches;
    if(pulse.visible)pulse.position.y=.18+T.MathUtils.smoothstep(t,7.44,8.65)*8.42;
  };
}
