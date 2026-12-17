// A matched pair of pasteurised meadows power the return aperture.
import * as T from '../vendor/three.module.min.js';
import {Figure,group,PI,tau,sin,cos,sides,drum,ribbon,coin,hose,floorShade} from './scenics.js?v=54';
import {localMaterial} from './rooms.js?v=38';
import {mobile} from './mobile.js?v=43.6';
import {cast,ring} from './foundry.js?v=54';
import {turning} from './orbital.js';
import {enamel} from './dairy-panels.js';
import {hub} from './dairy-hub.js';

const {ink,slate,shell,jade,rail,steel,signal,oxide,amber,light,glassBlue}=enamel;
const {smoothstep}=T.MathUtils;
export const gateZ=hub+15.7,gateHeight=1.73,deckHeight=7.57;
const grass=0x7eac55,leaf=0xa5c755,moss=0x44744e;
const mint=0x5ffbe5,deep=0x112536,vanilla=0xffe29b;
const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');

function greenhouse(room,s,animals){
  const bay=group(room,8.89*s,0,gateZ+.62),f=new Figure(bay),l=new Figure(bay);
  bay.name='Milk conservatory';
  turning(f,0,0,0,4.47,[[.21,4.47,ink],[.34,4.33,steel],[.48,4.32,slate],[.61,4.39,shell],
    [1.18,4.37,shell],[1.34,4.24,oxide],[1.418,4.21,rail],[1.418,3.99,ink],[1.32,3.92,jade],[1.32,0,grass]],48);
  turning(f,0,5.82,0,0,[[0,3.71,jade],[0,4.26,shell],[.18,4.35,rail],[.5,4.38,signal],
    [.6,4.34,shell],[.76,4.22,slate],[.86,3.68,ink],[1.37,2.11,steel],[1.48,2.11,ink]],48);
  drum(l,light,0,5.79,0,3.58,.022,3.58,40);
  const bell=new T.Mesh(new T.CylinderGeometry(4.06,4.06,4.47,48,1,true),
    localMaterial(new T.MeshPhongMaterial({color:glassBlue,transparent:true,opacity:.168,
      specular:0xbbdcee,shininess:71,depthWrite:false})));
  // Grazing light on the cylindrical edges and two long softbox
  // reflections carry the curve even against the cream wall.
  bell.material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      float rim=1.-abs(dot(normalize(vViewPosition),normal));
      float shine=1.-smoothstep(.015,.146,abs(abs(normal.x)-.735));
      diffuseColor.a+=.33*rim*rim+.13*shine;
      outgoingLight+=vec3(.32,.55,.56)*shine;
      #include <opaque_fragment>
    `);
  };
  bay.add(bell);bell.position.y=3.59;
  for(let i=0;i<8;i++){
    const a=tau*(i+.5)/8,x=4.08*sin(a),z=4.08*cos(a);
    drum(f,rail,x,1.36,z,.076,4.53,.076,8);
    for(const y of [1.38,5.53])drum(f,slate,x,y,z,.166,.321,.154,10);
    const at=(d,h,off)=>[sin(a+off)*d,h,cos(a+off)*d];
    for(let j=0;j<9;j++){
      const top=2+j*.368,b=top-.035,w=j%4?.027:.049,col=j%4?rail:oxide;
      const u=at(4.107,b,.014),v=at(4.107,top,.014),p=at(4.107,b,w),q=at(4.107,top,w);
      f.tri(col,u,v,p);f.tri(col,p,q,v);
    }
  }
  for(let i=0;i<16;i++){
    const a=i*PI/8;
    const pos=(r,y)=>[r*sin(a),y,r*cos(a)];
    f.rod(slate,pos(4.32,.9),pos(4.409,.9),.185,.185,10);
    l.rod(i%3?mint:vanilla,pos(4.41,.9),pos(4.431,.9),.116,.116,10);
    l.rod(light,pos(4.343,6.14),pos(4.396,6.14),.073,.073,8);
  }
  // Raised grass at the feeding end, short turf around the hooves.
  const paddock=group(bay,s*.51,1.325,.19,PI+s*.99);
  const herb=new Figure(paddock),scale=1.84;
  const cow=animals(paddock,'dairy',[0,0,0],scale,0,'grazing');
  const neck=cow.getObjectByName('Neck'),head=cow.getObjectByName('Head');
  floorShade(paddock,.006,[[0,0,1.02,2.12,.64],[0,2.13,1.24,.864,.47]]);
  herb.form(moss,0,0,2.06,[[0,2.26,1.25],[.43,2.02,1.04],[.572,1.67,.782,0,0,grass]],.53);
  const sprig=(x,y,z,i,h)=>{
    for(let j=0;j<3;j++){
      const a=2.4*(i+j),p=(t,r,w)=>[x+r*cos(a)+w*sin(a),y+t*h,z+r*sin(a)-w*cos(a)];
      const c=[grass,leaf,moss,0xc6d573][(i+j)%4];
      const u=p(.55,.08,.049),v=p(.55,.08,-.049);
      herb.tri(c,p(0,0,-.03),u,v);herb.tri(c,u,v,p(1,.19,0));
    }
  };
  for(let i=0;i<(mobile?62:103);i++){
    const a=i*2.4,d=2.79+sin(i*13)*.33;
    sprig(d*sin(a),0,d*cos(a),i,.23+.16*sin(i*7));
  }
  for(let i=0;i<43;i++)sprig(.72*sin(i*2.4),.55,2.06+.27*cos(i*3.33),i,.266+.074*cos(i));
  cast(herb);cast(f);cast(l,true);
  return time=>{
    const t=time*.98+s*1.72;
    const eat=smoothstep(sin(t),-.42,.48);
    neck.rotation.x=neck.rotation.x*(1-eat)+(.725+.015*sin(8*t))*eat;
    head.rotation.x=head.rotation.x*(1-eat)+(.475+.042*sin(8*t))*eat;
    neck.rotation.y*=1-eat;head.rotation.y*=1-eat;
  };
}

// Twin induction windings, counter-rotating verniers and a retracting
// diaphragm. The membrane sits inside the throat, never on the shop floor.
function generator(room){
  const g=group(room,0,gateHeight,gateZ,PI),f=new Figure(g),l=new Figure(g);
  g.name='Return generator';
  const disc=(fig,c,x,y,z,r,d,n=40)=>fig.rod(c,[x,y,z-d],[x,y,z],r,r,n);
  // Withdraw the back seal too. A hidden solid here would still trigger
  // the camera occlusion pass behind the cat during the crossing.
  const cover=new Figure(g);
  disc(cover,deep,0,0,-.87,3.232,1.37,60);
  const back=cast(cover);
  ring(f,slate,0,0,-1.48,2.15,1.18,1.15,56);
  ring(f,rail,0,0,-.46,2.34,.96,.25,56);
  ring(f,ink,0,0,-.52,2.046,.39,.87,56);
  ring(f,shell,0,0,.33,2.051,.146,.095,56);
  ring(l,glassBlue,0,0,.33,2.24,.06,.065,56);
  ring(f,signal,0,0,-.21,3.07,.293,.34,56);
  for(const s of sides){
    const x=s*3.42;
    f.form(slate,x,-gateHeight,-.49,[[0,1.68,3.69],[.27,1.655,3.61],[.44,1.43,3.19,0,0,rail],
      [1.59,1.17,2.32,0,0,shell],[1.87,.95,1.48,0,0,oxide]],.32);
    drum(f,ink,x,-.09,-.52,.462,5.37);
    for(let j=0;j<11;j++){
      const y=.021+j*.294;
      drum(f,j%2?oxide:signal,x,y,-.52,.636,.172,.64,20);
      drum(l,mint,x,y+.178,-.52,.484,.112,.484,16);
    }
    turning(f,x,3.12,-.52,.65,[[.11,.73,shell],[.43,.59,shell],[.66,.36,steel],[2.25,.32,slate]]);
    hose(f,[rail],.19,[[x,3.41,-.52],[s*2.56,3.41,-.52],[s*1.89,3.88,-.52],[s*1,3.81,-.52],[s*.52,2.97,-.52]],15);
    // The power cable runs to the cap of the neighbouring greenhouse.
    hose(f,[oxide],.214,[[x,3.26,-.52],[s*4.147,3.71,-.52],[s*4.885,4.02,-.52],[s*4.98,4.81,-.52],[s*5.42,5.11,-.52]],14);
  }
  const rotors=[0,1].map(j=>{
    const rotor=group(g,0,0,j?.24:.045),a=new Figure(rotor),b=new Figure(rotor);
    rotor.name='Aperture vernier';
    const d=j?2.465:2.846;
    ring(a,j?jade:ink,0,0,-.166,d-.106,.31,.21,56);
    for(let i=0;i<32;i++){
      const u=tau*i/32,pt=(r,z)=>[r*sin(u),r*cos(u),z];
      if(i%4===0)disc(a,signal,d*sin(u),d*cos(u),.109,.159,.132,10);
      disc(b,i%4?glassBlue:light,d*sin(u),d*cos(u),.132,i%4?.05:.092,.093,8);
    }
    cast(a);cast(b,true);return rotor;
  });
  const iris=group(g,0,0,.182),blades=new Figure(iris);
  const pt=(i,r,z)=>[r*sin(i*tau/16),r*cos(i*tau/16),z];
  // The mechanical iris actually opens ahead of the returning field.
  // One pair of triangles per blade, outer edge inside the fixed ring.
  for(let i=0;i<16;i++){
    const a=pt(i,2.23,0),b=pt(i+1,2.23,0),c=i%2?slate:steel;
    blades.tri(c,a,b,pt(i,.35,.102));
    blades.tri(c,pt(i,.35,.102),b,pt(i+1,.35,.102));
  }
  const skin=cast(blades),pos=skin.geometry.attributes.position;
  skin.name='Return iris';
  pos.setUsage(T.DynamicDrawUsage);
  const latch=group(g),knob=new Figure(latch);
  for(const [r,c] of [[.64,ink],[.465,rail],[.38,oxide],[.285,amber]])disc(knob,c,0,0,-.145-.26*r,r,.11,24);
  cast(knob);
  let last=-1;
  const charge=new Figure(g);
  ring(charge,0xb1ffff,0,0,.424,2.026,.058,.031,56);
  const glow=cast(charge,true);cast(f);cast(l,true);
  return (time,open)=>{
    const turn=reduced?.matches?0:.14*time+open*2.32;
    iris.rotation.z=turn;
    if(open!==last){
      last=open;
      back.visible=open<=.012;
      const u=smoothstep(open,.014,.96),r=.35+1.864*u;
      latch.position.z=.71-.804*smoothstep(open,.026,.358);
      latch.visible=open<.356;
      iris.visible=u<.992;
      for(let i=0;i<16;i++){
        const edge=j=>pt(i+j+.315*sin(PI*u),r,.102*(1-u));
        const a=edge(0),b=edge(1);
        pos.setXYZ(6*i+2,...a);pos.setXYZ(6*i+3,...a);pos.setXYZ(6*i+5,...b);
      }
      pos.needsUpdate=true;
    }
    rotors[0].rotation.z=turn;rotors[1].rotation.z=-turn*1.29;
    glow.visible=open>.017;
  };
}

export function* laboratory(root,animals,crewMember){
  const run=generator(root),cows=[],workers=[];
  yield;
  for(const s of sides){
    cows.push(greenhouse(root,s,animals));
    yield;
    const floor=group(root,s*8.9,0,gateZ-5.42),f=new Figure(floor),l=new Figure(floor);
    floor.name='Sample gallery';
    f.form(slate,0,0,0,[[0,10.61,2.44],[.37,10.57,2.34],[.44,10.41,2.28,0,0,rail]],.29);
    f.rod(oxide,[-4.94,1.18,-1.049],[4.94,1.18,-1.049],.084,.084,10);
    for(let j=-3;j<=3;j++)drum(f,steel,j*1.59,.431,-1.049,.049,.76,.049,8);
    const rig={legs:[]},runner=group(floor,0,.44,0);
    const step=crewMember(runner,s<0?'Technician':'Scientist',rig);
    runner.name='Sample runner';
    floorShade(runner,.012,[[0,0,.72,.521,.54]]);
    // Illuminated sample analyser and carousel at the end of each run.
    for(const side of sides){
      const x=side*4.325;
      drum(f,ink,x,.44,0,.635,1.16,.523);
      drum(f,shell,x,1.52,0,.656,.11);
      for(let j=0;j<6;j++){
        const a=j*PI/3;
        drum(l,j%2?amber:mint,x+.356*sin(a),1.636,.356*cos(a),.091,.29,.091,8);
      }
    }
    cast(f);cast(l,true);
    workers.push(time=>{
      const t=(time+s*1.73+10)%10,dir=t<5?1:-1,q=t%5;
      const ext=T.MathUtils.clamp((q-.12)/.37,0,1),stop=T.MathUtils.clamp((q-3.21)/.37,0,1);
      const stride=ext-stop,turn=smoothstep(q,4.17,4.95);
      const travel=(.185*ext*ext+T.MathUtils.clamp(q-.49,0,2.72)+.37*stop*(1-.5*stop))/3.09;
      runner.position.x=dir*(travel-.5)*6.12;
      runner.rotation.y=dir*PI*.5+PI*turn;
      step(time,100,100);
      for(const [i,leg] of rig.legs.entries()){
        const phase=travel*8*PI+i*PI;
        leg.rotation.x=.314*sin(phase)*stride;
        leg.scale.y=(1-Math.max(0,leg.rotation.x*(i?.34:.15))/1.31-.067*Math.max(0,-cos(phase))*stride)/cos(leg.rotation.x);
      }
      rig.head.rotation.y=.67*sin(PI*turn);
      rig.right.rotation.x=-.24+.24*stride*sin(travel*8*PI)-1.18*sin(PI*turn);
      rig.left.rotation.x=-1.56-.052*stride*cos(16*PI*travel);
    });
  }
  const floor=new Figure(root);
  for(const s of sides){
    for(const [w,c] of [[.43,jade],[.11,shell]])floor.box(c,s*2.845,.013-w*.014,hub+10.221,w,.005,10.33);
    for(let j=0;j<12;j++)coin(floor,j%3?slate:amber,s*2.844,.023,hub+5.61+j*.856,.071);
  }
  cast(floor);
  return (time,open)=>{run(time,open);for(const fn of cows)fn(time);for(const fn of workers)fn(time);};
}
