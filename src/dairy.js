import { checks,coin,hose,ribbon,floorShade } from './midway.js?v=32.10';
import { crewMember } from './crew.js?v=42.5';
import * as T from '../vendor/three.module.min.js';
import { localMaterial,visitGroup } from './rooms.js?v=38';
import { Figure,makeCast } from './menagerie.js?v=43.6';
import { lawn } from './land.js?v=43.6';
import { travelFraction } from './motion.js?v=32.8';

const {sin,cos,abs,PI,hypot}=Math,{smoothstep,lerp}=T.MathUtils,tau=PI*2;
const navy=0x203f62,blue=0x397bbd,cream=0xfff5dc,teal=0x308a85,
  red=0xde4352,lemon=0xffda56,iceBlue=0xa2d6d7,metal=0x99b6c6,milk=0xfafcff,ink=0x172337;
const porcelain=0xeaf1f1,steel=0x7798b1;
const radius=14.85,lineX=4.9,emptyX=-1.14,emptyZ=-.72;
const sides=[-1,1];
function group(parent,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
}
function portal(){
  // Both ends of the passage use the same moving annulus. Keep the centre
  // dark and the outside translucent, with no sprites or postprocessing.
  const clock={value:0};
  const material=localMaterial(new T.ShaderMaterial({
    side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,
    uniforms:{clock},
    vertexShader:`
      varying vec2 p;
      void main(){
        p=uv*2.0-1.0;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
      }
    `,
    fragmentShader:`
      varying vec2 p;
      uniform float clock;
      void main(){
        float r=length(p);
        float a=atan(p.y,p.x+.00001)+1.9*r-clock*.36;
        float flow=.021*sin(a*5.+clock*.7)+.012*cos(a*9.-clock)+.006*sin(17.*a+clock);
        float d=r+flow;
        float core=smoothstep(.21,.68,d);
        float mist=1.-smoothstep(.04,.34,abs(d-.665));
        float wake=.5+.5*cos(78.*d+clock*3.+2.6*sin(7.*a-13.*r)+1.7*sin(4.*a+clock));
        float lip=1.-smoothstep(.0,.052,abs(d-.668+.013*sin(a*12.-clock)));
        float whorl=.5+.5*sin(5.*a+17.*d+2.*sin(3.*a-clock*.72));
        vec3 shade=mix(vec3(.027,.069,.11),vec3(.035,.243,.295),core*core);
        shade+=vec3(.21,.45,.46)*mist*(.17+.55*wake*wake+.46*whorl);
        shade+=vec3(.52,.39,.31)*lip*(.36+.64*whorl);
        float alpha=1.-smoothstep(.645,.98,d+.045*wake+.032*whorl);
        gl_FragColor=vec4(shade,alpha);
      }
    `
  }));
  const g=new T.Mesh(new T.CircleGeometry(1.31,64),material);
  return {g,show(t,amount){
    g.visible=amount>.001;
    if(!g.visible)return;
    clock.value=t;g.scale.setScalar(amount*1.19);
  }};
}

const gold=0xf4bb54,slate=0x4d7091;
const basic=color=>localMaterial(new T.MeshBasicMaterial({color,side:T.DoubleSide}));
function disk(f,color,x,y,z,r,depth=.043,n=20){
  f.rod(color,[x,y,z-depth],[x,y,z],r,r,n);
}
function dial(f,x,y,z,r){
  disk(f,ink,x,y,z,r,.13);
  disk(f,gold,x,y,z+.026,r*.89);
  disk(f,porcelain,x,y,z+.045,r*.78);
  const pt=(k,d)=>[x+r*d*sin(k),y+r*d*cos(k),z+.055];
  for(let j=-4;j<=4;j++)f.rod(j>2?red:teal,pt(j*.49,.48),pt(j*.49,.7),.014,.014,4);
  f.rod(red,[x,y,z+.072],pt(.64,.59),.025,.012);
  disk(f,navy,x,y,z+.087,r*.12);
}

// The whole delivery circuit runs off one sprocket. The top and bottom
// of the wheel meet the two flat runs tangentially, a cradle per bottle.
const ax=5.98,bridge=-7,low=1.36,high=6.64,drumR=2.08,hub=(low+high)/2;
function bottleRun(room){
  const path=[ [ax,high,bridge],[3,high,bridge],[-2,high,bridge],[-ax,high,bridge] ];
  for(let i=1;i<=84;i++){
    const q=i/24,a=PI+tau*q;
    path.push([-ax+drumR*sin(a),lerp(high,low,Math.min(q/3,1)),bridge+drumR*(1+cos(a))]);
  }
  path.push([-5.1,low,-2.54],[-4.9,low,-1.2],[-4.9,low,3.5],[-4.8,low,5.7],
    [-3.53,low,7.31],[0,low,7.93],[3.53,low,7.31],[4.8,low,5.7],[4.9,low,3.5],
    [4.9,low,-.45],[4.77,low,-2.17],[3.92,low,-4.66],[4.35,low,-6.38],[ax,low,bridge]);
  const curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)));
  curve.arcLengthDivisions=1200;
  const f=new Figure(room),steps=312,points=curve.getSpacedPoints(steps);
  let last;
  for(let i=0;i<=steps;i++){
    const p=points[i],d=points[Math.min(steps,i+1)].clone().sub(points[Math.max(i-1,0)]);
    d.y=0;d.normalize();
    const at=(w,h)=>[p.x+d.z*w,p.y+h,p.z-d.x*w];
    const shape=[at(-.44,.09),at(-.44,-.16),at(.44,-.16),at(.44,.09),at(.38,.09),
      at(.38,0),at(-.38,0),at(-.38,.09)];
    if(last){
      const colors=[red,navy,red,cream,red,i%2?steel:iceBlue,red,cream];
      for(let j=0;j<8;j++){
        const k=(j+1)%8;
        f.tri(colors[j],last[j],last[k],shape[j]);
        f.tri(colors[j],last[k],shape[k],shape[j]);
      }
    }
    last=shape;
    if(i%7===0&&p.y<low+.02&&p.z>-2.87){
      f.rod(navy,at(0,-low),at(0,-.13),.144,.112,8);
      f.rod(teal,at(0,-low),at(0,-low+.17),.32,.23,10);
    }
  }
  // Bowstring bridge, with porcelain suspenders and a second lower arch.
  for(const s of sides){
    const z=bridge+s*.54;
    const arch=(i,y)=>[-ax+2*ax*i/24,high+y*(1-((i-12)/12)**2),z];
    for(let i=0;i<24;i++){
      for(const y of [2.73,-1.79])f.rod(y>0?red:teal,arch(i,y),arch(i+1,y),.123,.123,7);
      if(i%2===1)f.rod(cream,arch(i,2.73),arch(i,-1.79),.047,.047,6);
    }
  }
  f.finish();
  return curve;
}

function merryWheel(room){
  const r=(high-low)/2,wheel=group(room,ax,hub,bridge-.61);
  const f=new Figure(room),spokes=new Figure(wheel);
  for(const s of sides){
    f.rod(teal,[ax+s*1.71,.23,bridge-1],[ax,hub,bridge-1],.27,.161,10);
    f.rod(navy,[ax+s*1.71,0,bridge-1],[ax+s*1.71,.31,bridge-1],.46,.33,12);
  }
  disk(f,navy,ax,hub,bridge-.35,.59,1.01);
  disk(f,cream,ax,hub,bridge-.24,.49,.14);
  dial(f,ax,hub,bridge-.117,.45);
  const at=(i,d,z=0)=>[sin(PI*i/16)*d,cos(PI*i/16)*d,z];
  for(let i=0;i<32;i++){
    for(const [d,w,c] of [[r-.36,.334,teal],[r-.42,.065,cream],[r-.035,.126,red]]){
      spokes.tri(c,at(i,d),at(i+1,d),at(i,d+w));
      spokes.tri(c,at(i+1,d),at(i,d+w),at(i+1,d+w));
    }
    if(i%2)continue;
    const a=at(i,r);
    spokes.rod(i%4?cream:blue,at(i,.51),at(i,r-.41),.129,.072,7);
    spokes.rod(gold,at(i,r-.194),at(i,r-.194,.063),.073,.077,8);
    spokes.rod(navy,a,at(i,r,.61),.057,.057,8);
  }
  f.finish();spokes.finish();
  return wheel;
}

function churn(room){
  const f=new Figure(room),x=-ax,z=bridge+drumR;
  for(const [a,b,r,u,c] of [[0,.39,1.92,1.71,navy],[.39,.62,1.71,1.51,cream],[.62,6.88,1.49,1.49,teal],
    [6.88,7.02,1.56,1.56,cream],[7.02,7.4,1.57,1.26,red],[7.4,7.61,1.26,.75,red],
    [7.61,7.87,.75,.33,red],[7.87,8.15,.33,.33,steel]]){
    f.rod(c,[x,a,z],[x,b,z],r,u,28);
  }
  for(let i=0;i<16;i++){
    const a=i*PI/8;
    for(let j=0;j<6;j++){
      const p=r=>[x+r*sin(a),1.12+.95*j+.4*(i%2),z+r*cos(a)];
      f.rod(cream,p(1.46),p(1.504),.144,.144,9);
    }
  }
  for(let j=0;j<12;j++){
    const a=j*PI/2,y=high-.16-j*(high-low)/12;
    const p=r=>[x-r*sin(a),y,z-r*cos(a)];
    f.rod(navy,p(1.46),p(drumR),.074);
  }
  dial(f,x,7.43,z+1.256,.5);
  f.finish();
}

function* midway(room){
  const path=bottleRun(room);
  yield;
  churn(room);
  const wheel=merryWheel(room);
  yield;
  const carrier=new Figure(new T.Group());
  carrier.plumage(milk,profile.map(([r,h])=>[h,0,r,r]),true,12);
  carrier.rod(red,[0,.65,0],[0,.714,0],.083,.083,10);
  label(carrier);
  carrier.rod(teal,[0,-.061,0],[0,.001,0],.284,.278,12);
  carrier.rod(cream,[0,-.023,0],[0,-.005,0],.285,.285,12);
  const base=carrier.finish().children[0];
  const steps=8,n=Math.round(path.getLength()*steps/(PI*(high-low)*.5)),count=n+steps;
  const jars=new T.InstancedMesh(base.geometry,base.material,count),matrix=new T.Matrix4(),p=new T.Vector3();
  jars.instanceMatrix.setUsage(T.DynamicDrawUsage);jars.frustumCulled=false;room.add(jars);
  return time=>{
    const phase=time*1.44;
    wheel.rotation.z=phase*PI/steps;
    for(let i=0;i<count;i++){
      const d=(i+phase)%count;
      if(d<n)path.getPointAt(d/n,p);
      else{
        const a=PI*(d-n)/steps,r=(high-low)/2;
        p.set(ax+r*sin(a),hub-r*cos(a),bridge);
      }
      jars.setMatrixAt(i,matrix.makeTranslation(p.x,p.y+.062,p.z));
    }
    jars.instanceMatrix.needsUpdate=true;
  };
}

// One silhouette for the filled bottles and the opened glass by the bowl.
const profile=[[.095,0],[.129,.032],[.129,.375],[.124,.428],[.082,.504],[.064,.548],[.064,.66]];
function label(f){
  f.rod(blue,[0,.136,0],[0,.31,0],.134,.134,16);
  f.rod(lemon,[0,.31,0],[0,.324,0],.134,.134,16);
  for(const s of sides)disk(f,cream,0,.223,s*.14,.048,.014,10);
}

function milkBowl(room){
  const dish=new Figure(room);
  const ring=(r,y)=>Array.from({length:32},(_,i)=>[r*sin(i*tau/32),y,r*cos(i*tau/32)]);
  let prev=ring(.411,.006);
  for(const [r,y,c] of [[.55,.105,blue],[.588,.183,red],[.6,.227,cream],[.528,.227,cream],
    [.46,.127,porcelain],[.35,.062,0xc6d9e4]]){
    const next=ring(r,y);
    dish.join(c,prev,next);prev=next;
  }
  dish.rod(0xb7cfdf,[0,.006,0],[0,.062,0],.41,.353,32);
  dish.finish();
  const surface=new T.Mesh(new T.CircleGeometry(1,32),basic(milk));
  room.add(surface);surface.rotation.x=-PI/2;
  const glass=group(room,emptyX,.011,emptyZ);
  const path=[[0,.002],...profile,[.064,.679],[.053,.679],[.053,.556]]
    .map(([r,h])=>new T.Vector2(r,h));
  const material=localMaterial(new T.MeshLambertMaterial({color:0x8cd4f1,opacity:.4,
    transparent:true,depthWrite:false,side:T.DoubleSide}));
  glass.add(new T.Mesh(new T.LatheGeometry(path,16),material));
  const bottle=new Figure(glass);
  label(bottle);
  for(const [r,y] of [[.123,.035],[.069,.651],[.071,.678]])
    bottle.join(iceBlue,ring(r,y-.012),ring(r,y+.005));
  bottle.rod(red,[-.235,.002,.116],[-.235,.048,.116],.083,.083,12);
  bottle.rod(cream,[-.235,.048,.116],[-.235,.051,.116],.064,.064,12);
  bottle.finish();
  return sip=>{
    surface.visible=sip<1;
    surface.position.y=lerp(.212,.063,sip);
    const r=sip<.56?lerp(.519,.46,sip/.56):lerp(.46,.35,(sip-.56)/.44);
    surface.scale.setScalar(r*(1-smoothstep(sip,.92,1)));
  };
}

function* creamery(room){
  const f=new Figure(room),roof=10.83;
  const band=(c,y,r,depth)=>f.rod(c,[0,y,0],[0,y+depth,0],r,r,48);
  band(navy,-.37,radius+.2,.35);band(porcelain,-.08,radius+.12,.078);
  checks(f,0x87bcb9,2*radius,2*radius,0,0,0,1.08);
  band(navy,roof,radius+.2,.17);band(steel,roof-.08,8.58,.11);
  band(teal,roof-.21,4.92,.16);band(cream,roof-.29,4.12,.12);
  for(let i=0;i<36;i++){
    const a=i*tau/36,b=(i+1)*tau/36;
    const p=(angle,r,y)=>[r*sin(angle),y,r*cos(angle)];
    for(const [lo,hi,tint] of [[0,1.33,navy],[1.33,1.48,iceBlue],[1.48,7.19,i%2?slate:0x547b93],
      [7.19,7.33,teal],[7.33,9.87,0x264760],[9.87,roof,teal]]){
      const l=p(a,radius,lo),r=p(b,radius,lo),u=p(a,radius,hi),v=p(b,radius,hi);
      f.tri(tint,l,r,u);f.tri(tint,u,v,r);
    }
    if(i%3===0){
      f.rod(teal,p(a,radius-.21,0),p(a,radius-.21,roof),.212);
      f.rod(porcelain,p(a,radius-.36,4.9),p(a,radius-.36,7.66),.227);
      f.rod(iceBlue,p(a,4.5,roof-.17),p(a,radius-.22,roof-.17),.082);
    }
    const l=p(a,6.56,roof-.21);
    f.rod(cream,l,[l[0],roof-.09,l[2]],.426,.426,12);
    f.rod(i%2?iceBlue:cream,p(a+.087,radius-.12,8.59),p(a+.087,radius-.19,8.59),.41,.41,16);
  }
  // An offset enamel inlay traces the path from the airlock to the dish.
  for(const [r,c] of [[1.77,teal],[1.71,porcelain],[1.39,navy],[1.31,iceBlue]]){
    coin(f,c,0,.003+.016*(1.78-r),0,r,40);
  }
  ribbon(f,[red,cream],0,.014,0,1.445,.205,36);
  for(const s of sides){
    for(const [x,w,c] of [[3.54,.28,teal],[3.81,.115,navy],[4.02,.074,red]]){
      f.box(c,x*s,.003,1.12,w,.006,9.11);
    }
    for(let j=0;j<14;j++)coin(f,cream,3.54*s,.01,j*.643-3.08,.075);
    ribbon(f,[navy],s*5.98,.006,-4.96,2.46,.128);
    ribbon(f,[teal,cream],s*5.98,.006,-4.96,2.66,.27);
  }
  for(const [r,y,c] of [[1.29,.013,steel],[1.22,.017,porcelain],[1.15,.021,teal],[1.02,.025,slate]]){
    coin(f,c,0,y,2.74,r,32);
  }
  for(let i=0;i<10;i++){
    const a=i*tau/10;
    f.rod(navy,[0,.027,2.74],[sin(a),.027,2.74+cos(a)],.012,.019,4);
  }
  f.finish();
  yield;
  const machines=new Figure(room);
  for(const s of sides){
    // The crimpers straddle the moving cups, leaving an open tunnel.
    const x=s*lineX;
    for(const y of [.18,1.14,2.66]){
      machines.block(y<2?teal:red,x,y,3.19,1.78,.364,1.63,.33);
    }
    for(const u of sides){
      machines.block(red,x+u*.718,1.352,3.19,.317,2.56,1.36);
      for(let k=0;k<4;k++)disk(machines,cream,x+u*.718,.61+k*.46,3.887,.069,.048,10);
    }
    for(const y of [.51,.66,.81,.96])machines.box(cream,x,y,3.19,1.45,.064,1.38);
    machines.rod(navy,[x,2.48,3.19],[x,3.34,3.19],.42,.32,14);
    dial(machines,x,3.24,3.52,.44);
    // A fan of return pipes and suspended tanks fills the rear of the set.
    for(let i=0;i<3;i++){
      const x=s*(9.29+i*.69),z=3.56-i*3.26,h=5.7+i*.94;
      for(const [a,b,r,R,c] of [[0,.41,1.52,1.3,navy],[.41,h,1.23,1.23,i%2?teal:iceBlue],
        [h,h+.42,1.31,.64,cream],[h+.42,h+.68,.64,.26,cream]]){
        machines.rod(c,[x,a,z],[x,b,z],r,R,16);
      }
      for(const y of [1.08,1.36,h-.58])machines.rod(red,[x,y,z],[x,y+.141,z],1.262,1.262,16);
      hose(machines,[i%2?red:teal,i%2?red:teal,cream],.19,[[x,h+.61,z],[x,9.26,z],
        [x-.64*s,9.96,z],[s*6,9.96,z],[s*3,10.15,z*.72],[s*2,roof,z*.52]]);
    }
    for(let k=0;k<2;k++){
      const x=s*(2.34+1.12*k),z=-11.42;
      hose(machines,[k?teal:iceBlue],.36,[[x,0,z],[x,4.86+1.1*k,z],
        [x+s,6.21+1.1*k,z],[s*6,6.26+1.1*k,z],[s*7,6.26+1.1*k,-10],[s*7,6.26+1.1*k,-8]]);
    }
    hose(machines,[teal,teal,cream],.22,[[x,3.32,3.19],[x,4.65,3.19],[s*5.85,5.51,3.19],
      [s*7.67,5.51,4.49],[s*8.66,5.17,4.42],[s*9,4.26,3.62]],18);
  }
  hose(machines,[red,red,cream],.305,[[-ax,8.07,-4.92],[-ax,9.31,-4.92],[-5.21,9.96,-4.92],
    [-1.46,9.96,-4.92],[.34,10,-3.91],[.34,10.77,-2.41]],21);
  machines.finish();
  yield;
  const drink=milkBowl(room);
  const gateway=portal();room.add(gateway.g);gateway.g.position.set(0,1.34,-4.48);
  yield;
  const convey=yield* midway(room);
  const worker=group(room,-2.78,0,-3.11);
  worker.rotation.y=.51;
  const signal=crewMember(worker,'Technician');
  const shadows=[[-2.78,-3.11,.72,.47,.42,.51],[2.92,-3.65,.91,1.64,.39,-.58],
    [emptyX,emptyZ,.214,.183,.39],[0,0,.76,.72,.32],[-ax,bridge+drumR,2.68,2.7,.45],
    [ax,bridge,.87,1.05,.32]];
  for(const s of sides){
    shadows.push([lineX*s,3.19,1.51,1.59,.4],[ax+s*1.71,bridge-1,.81,.75,.4],
      [s*4.85,.71,1.15,5.42,.17],[s*2.34,-11.42,.74,.75],[s*3.46,-11.42,.74,.75]);
    for(let j=0;j<3;j++)shadows.push([s*(9.29+j*.69),3.56-j*3.26,2.08,2.14,.44]);
  }
  floorShade(room,.019,shadows);
  yield;
  const motion=[],cast=makeCast(motion,new Set());
  cast.skip();
  const cow=cast(room,'dairy',[2.92,.017,-3.65],1.19,-.58);
  const collar=new Figure(cow);
  collar.rod(red,[0,1,.859],[0,1,.955],.277,.27,12);
  collar.rod(gold,[0,.76,.929],[0,.529,.967],.075,.139,10);
  collar.finish();
  const target=new T.Vector3();
  yield;
  return {room,animate(time,open,sip,dt,cat){
    gateway.show(time,open);
    drink(sip);
    signal(time,cat.x-room.position.x,cat.z-room.position.z,open);
    target.copy(cat).y+=.84;
    for(const move of motion)move(time,dt,target);
    convey(time);
  }};
}

export function dairyVisit(scene,beam,root,mark){
  const {x,z}=beam,h=lawn+39.1,p=root.position,landing=2.74;
  const factory=visitGroup(scene,'Orbital dairy',function*(room){
    room.position.set(x,h,z);
    return yield* creamery(room);
  });
  const exit=visitGroup(scene,'Return portal',function*(room){
    const gate=portal();room.add(gate.g);gate.g.position.set(x,lawn+1.32,z+8.47);
    return gate;
  },0);
  let inRoom=false,sip=0,open=0,age=0,ascent=null,veil;
  const v=new T.Vector3();

  // Close from the edges towards the hub, and reveal the matching landing
  // plate from above. The layer swap falls inside the fully covered interval.
  function irisFade(amount){
    if(amount<=0){
      if(veil){
        veil.removeFromParent();veil.geometry.dispose();veil.material.dispose();veil=null;
      }
      return;
    }
    if(!veil){
      veil=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
        transparent:true,depthTest:false,depthWrite:false,
        uniforms:{amount:{value:0}},
        vertexShader:'varying vec2 xy;void main(){xy=position.xy;gl_Position=vec4(xy,0.,1.);}',
        fragmentShader:`varying vec2 xy;
          uniform float amount;
          void main(){
            float a=smoothstep(0.,1.,amount*2.44+length(xy)-1.43);
            gl_FragColor=vec4(.063,.144,.218,a);
          }`
      }));
      veil.renderOrder=999;veil.frustumCulled=false;veil.layers.enable(3);scene.add(veil);
    }
    veil.material.uniforms.amount.value=amount;
  }
  function enter(){
    ascent=beam.ascent=null;beam.shutter(0);
    sip=open=0;inRoom=true;
    p.set(x,h,z+landing);
    factory.prepare(true).animate(age,open,sip,0,p);
  }
  function suspend(){
    beam.ascent=null;beam.shutter(0);irisFade(0);
    factory.release();exit.release();
  }
  function reset(){
    suspend();ascent=null;inRoom=false;root.scale.setScalar(1);
  }
  function start(camera,yaw){
    const a=p.x-x,b=p.z-z;
    let type;
    if(!inRoom){
      if(!beam.lit||abs(p.y-lawn)>.27||a*a+b*b>7.07**2)return;
      type='lift';
      ascent=beam.ascent={angle:Math.atan2(a,b),altitude:0};
    }else if(!sip&&hypot(a,b)<1.04)type='drink';
    else if(open>=.98&&abs(a)<1.04&&abs(b+4.48)<.32)type='return';
    else return;
    const angle=Math.atan2(a,b),r=hypot(a,b),eye=camera.position.clone(),aim=camera.quaternion.clone();
    const origin=p.clone();
    const face=next=>Math.atan2(sin(next-yaw),cos(next-yaw));
    return (time,model)=>{
      const {body,head,legs,tail}=model;
      const t=time,blend=smoothstep(t,0,.69);
      const pose=(heading,tilt)=>{
        root.rotation.y=PI-heading;
        body.position.y=model.height;
        body.rotation.set(tilt,0,0);
        head.rotation.set(-.62*tilt,0,0);
        tail.rotation.set(-.29,0,.35*sin(t*4.1));
      };
      if(type==='lift'){
        factory.prepare();
        irisFade(smoothstep(t,6.87,7.36)*(1-smoothstep(t,7.53,8.13)));
        mark.visible=false;
        if(t<7.45){
          const q=travelFraction(t/6.66,.16,.15),turn=angle+q*tau*1.59;
          const centre=smoothstep(q,.758,.967);
          const reach=lerp(r,6.36,blend)*(1-.42*q)*(1-centre);
          const y=q*(beam.height+2.47);
          ascent.angle=turn;ascent.altitude=y;
          beam.shutter(smoothstep(t,4.38,5.53)*(1-smoothstep(t,6.18,6.96)));
          p.set(x+reach*sin(turn),lawn+y,z+reach*cos(turn));
          pose(yaw+blend*face(-angle+PI/2)-q*tau*1.59,-.19*blend);
          body.rotation.z=.126*sin(4*t);
          // Ease the eye below the entrance and hold there until it shuts.
          const watch=smoothstep(q,.748,.974),offset=reach+lerp(4.44,.025,watch);
          const standOff=camera.aspect<.79?6.53:5.05;
          const yEye=lerp(y+1.06-2.63*blend,beam.height-standOff,watch);
          camera.position.set(x+sin(turn)*offset,lawn+yEye,z+cos(turn)*offset);
          camera.lookAt(p.x,lawn+lerp(y+1.13,beam.height,watch),p.z);
          camera.position.lerp(eye,1-blend);camera.quaternion.slerp(aim,1-blend);
        }else{
          if(!inRoom)enter();
          const fall=smoothstep(t,7.44,8.43),settle=smoothstep(t,7.54,9.04);
          p.y=h+1.28*(1-fall)+.074*sin(PI*smoothstep(t,8.43,8.78));
          pose(0,-.13*(1-fall));
          const dist=lerp(.34,4.2,settle);
          camera.position.set(x,h+lerp(4.84,2.92,settle),p.z+dist);
          camera.lookAt(x,h+lerp(1.42,2.34,settle),p.z-1.58*settle);
          if(t>=9.04)return 0;
        }
        const hang=blend*(1-smoothstep(t,7.97,8.46));
        for(const {hip,sign,front} of legs){
          hip.rotation.x=hang*(.27*sign*sin(t*5)-.23*front);hip.scale.y=1-.11*hang;
        }
      }else if(type==='drink'){
        const lean=blend*(1-smoothstep(t,2.42,3.23));
        const down=lean*(.692+.042*sin(t*18));
        const heading=yaw+face(-angle)*blend;
        const reach=lerp(r,1.04-.217*lean,blend);
        p.set(x+sin(angle)*reach,h,z+cos(angle)*reach);
        pose(heading,down);
        body.position.y-=lean*.149;head.rotation.x=lean*.29;
        for(const {hip} of legs){
          hip.rotation.x=-down*.92;
          hip.scale.y=Math.max(.32,(body.position.y-.031-hip.position.z*sin(down))/.619);
        }
        sip=smoothstep(t,.73,2.42);open=smoothstep(t,2.42,3.52);
        const u=angle+1.28,offset=camera.aspect<.79 ? .535 : .27;
        const radius=camera.aspect<.79?3.02:2.59;
        camera.position.set(x+sin(u)*radius,h+1.06,z+cos(u)*radius);
        camera.lookAt(x+offset*sin(angle),h+.42,z+offset*cos(angle));
        const cut=blend*(1-smoothstep(t,2.39,3.73));
        camera.position.lerp(eye,1-cut);camera.quaternion.slerp(aim,1-cut);
        if(t>=3.77)return heading;
      }else{
        const q=smoothstep(t,0,.49);
        pose(yaw+face(0)*q,0);
        for(const {hip,sign} of legs)hip.rotation.x=sign*.44*sin(t*17);
        if(t<.49){
          p.copy(origin).lerp(v.set(x,h,z-4.5),q);
          root.scale.setScalar(1-q);
        }else{
          if(inRoom){factory.release();inRoom=false;}
          const walk=smoothstep(t,.49,1.53);
          exit.prepare(true).show(age,1-smoothstep(t,1.29,1.99));
          root.scale.setScalar(smoothstep(t,.49,.79));
          p.set(x,lawn,z+8.47+2.8*walk);
          root.rotation.y=0;
          const turn=smoothstep(t,1.36,2.46);
          const a=1.23+turn*(PI-1.23);
          camera.position.set(x+4.2*sin(a),lawn+2.09,p.z+4.2*cos(a));
          camera.lookAt(x,lawn+1.21,p.z-1.58*cos(a));
          if(t>=2.46){reset();return PI;}
        }
      }
      return null;
    };
  }
  return {start,enter,reset,h,
    visit(stop){
      if(stop==='dairy')enter();
      else p.set(x,lawn,z+11.2);
    },
    active(on){
      if(!on)suspend();
      else{
        beam.ascent=ascent;
        if(inRoom)factory.prepare(true).animate(age,open,sip,0,p);
      }
    },
    update(dt){
      age+=dt;
      if(inRoom)factory.current.animate(age,open,sip,dt,p);
    },
    get inside(){return inRoom;},
    clear(px,pz){
      const a=px-x,b=pz-z;
      return abs(a)<lineX-1.35&&b<6.61&&b> -6.52&&!(a>2.78&&b< -3.09)&&
        (a+2.78)**2+(b+3.11)**2>.995&&(a-2.92)**2+(b+3.65)**2>1.28**2&&
        (a-2.18)**2+(b+2.48)**2>.84**2&&(a-emptyX)**2+(b-emptyZ)**2>.49**2;
    },
    wall(px,pz,py){
      const a=px-x,b=pz-z;
      return abs(a)>lineX-1.01||b< -8.63||b>6.98&&py<h+2.37||py>h+9.4||
        a>2.95&&b< -3.22&&py<h+2.34||open>.2&&abs(px-x)<1.39&&abs(pz-z+4.48)<.27;
    }
  };
}
