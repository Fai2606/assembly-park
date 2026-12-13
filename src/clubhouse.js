import * as T from '../vendor/three.module.min.js';
import { Figure } from './menagerie.js?v=31.4';
import { circusHead } from './control-room.js?v=32.9';
import { travelFraction } from './motion.js?v=32.8';

const {sin,cos,PI,abs}=Math,tau=2*PI,{lerp,smoothstep}=T.MathUtils;
const navy=0x152d4e,teal=0x168e89,blue=0x174fb1,cream=0xfff5d9,red=0xda233f,
  gold=0xffbe35,brass=0xd88727,steel=0x789ba6,ice=0x9de0df,coral=0xff7b79;
const palette=[red,blue,0x209953],crew=['Monkey','Elephant','Lion'];
const sides=[-1,1];
function node(parent,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
}
function rubber(parent,color,r,x,y,z){
  const ball=new T.Mesh(new T.SphereGeometry(r,10,7),new T.MeshLambertMaterial({color}));
  ball.position.set(x,y,z);parent.add(ball);return ball;
}
function cone(f,color,y,r,finished=false){
  const tip=[0,y+2.66*r,-.32*r];
  const point=i=>[r*sin(i*PI/5),y,r*cos(i*PI/5)];
  for(let i=0;i<10;i++)f.tri(i%2?cream:color,point(i),point(i+1),tip);
  f.rod(color,[0,y-.17*r,0],[0,y+.08*r,0],1.07*r,r,10);
  if(finished)f.block(gold,...tip,.62*r,.62*r,.62*r,.63);
}
function figure(parent,k,color,dancer=false){
  const body=node(parent),f=new Figure(body),head=node(body,0,1.49);
  const face=new Figure(head),skin=circusHead(face,crew[k],dancer,color);
  if(dancer)cone(face,color,[.36,.5,.52][k],.225,true);
  face.finish();
  if(k===1)head.scale.setScalar(.79);
  f.form(color,0,0,0,[[.27,.62,.49],[.43,.74,.58],[.95,.81,.53],[1.13,.47,.45]],.41);
  f.rod(cream,[0,1,0],[0,1.124,0],.38,.29,12);
  f.rod(navy,[0,.4,0],[0,.48,0],.38,.39,12);
  f.box(gold,0,.44,.38,.21,.13,.045);
  for(const s of sides){
    f.rod(gold,[0,1,.31],[.22*s,1,.32],.036,.093);
    if(dancer)f.rod(navy,[s*.16,.46,0],[s*.21,.095,0],.144,.106);
  }
  if(!dancer)f.rod(color,[-.32,.94,.02],[-.5,.59,.33],.142,.096);
  for(const y of [.63,.81])f.rod(gold,[0,y,.27],[0,y,.302],.045);
  f.finish();return {head,body,skin};
}

// The belt and pick-and-place cycle use the same phase. A pom is held by
// exactly one hand or one cone at a time, even across the wrap of the belt.
export function* hatShop(room){
  const f=new Figure(room);
  const beltZ=-2.86,top=1.005,r=.388,stations=[2.45,4.47,6.51],pitch=1.6;
  const at=q=>(q-4.5)*pitch;
  f.box(steel,0,.777,beltZ,14.96,.12,1.66);
  f.box(navy,0,.882,beltZ,14.9,.165,1.29);
  for(const s of sides){
    f.box(gold,0,.946,beltZ+s*.748,14.95,.095,.066);
    f.box(red,0,.395,s>0?-1.785:-8.12,14.9,.62,.11);
    for(let j=-6;j<=6;j++)f.box(cream,j*1.08,.398,-1.716,.99,.42,.035);
    f.box(gold,0,.71,-1.717,15.1,.066,.031);
    f.block(s>0?red:blue,6.96*s,1.63,beltZ,1.49,2.38,2.02,.205);
    f.block(navy,6.18*s,1.53,beltZ,.16,1.44,1.31);
    f.box(cream,6.96*s,1.59,beltZ+1.015,1.14,1.87,.04);
    for(let i=0;i<4;i++)f.box(steel,6.96*s,1.19+i*.158,beltZ+1.054,.87,.071,.059);
    f.rod(gold,[6.96*s,2.78,beltZ],[6.96*s,3.05,beltZ],.16,.13,12);
    for(let i=0;i<3;i++){
      const x=(5.93+i*.72)*s;
      f.rod(i===1?gold:ice,[x,.8,-6.89],[x,5.67,-6.89],.23,.23,10);
      for(const y of [1.4,3.1,4.8])f.rod(steel,[x,y,-6.89],[x,y+.18,-6.89],.286,.286,10);
    }
    for(let i=0;i<4;i++){
      const x=s*(1.16+i*1.91);
      f.box(0xb1d7d2,x,.014,3.34,.03,.014,10.15);
    }
  }
  for(const z of [-1.32,7.73])f.box(brass,0,.009,z,16.94,.019,.08);
  for(let i=-13;i<=13;i++){
    const a=[i*.638,5.44,-7.01],b=[(i+.5)*.638,4.98,-7.01],c=[(i+1)*.638,5.44,-7.01];
    f.tri([cream,red,gold,blue][(i+13)%4],a,b,c);
  }
  for(const y of [1.05,4.21,5.49])f.box(gold,0,y,-8.31,17.02,.081,.1);
  f.finish();
  yield;
  const slats=node(room),belt=new Figure(slats);
  for(let i=-22;i<=22;i++)belt.box(steel,i*.32,.978,beltZ,.294,.052,1.25);
  belt.finish();
  const pom=rubber(room,gold,.129,0,0,0);
  const hats=[];
  for(let k=0;k<3;k++){
    const cap=node(room),form=new Figure(cap);
    cone(form,palette[k],0,r);form.finish();
    for(let i=k;i<9;i+=3){
      const hat=i===k?cap:cap.clone(),ball=pom.clone();room.add(hat,ball);
      hats.push({hat,ball,k,i});
    }
    yield;
  }
  const workers=[];
  const up=new T.Vector3(0,1,0),delta=new T.Vector3();
  for(const [k,q] of stations.entries()){
    const x=at(q),color=palette[k],station=node(room,x,0,-4.17);
    const {head,skin}=figure(node(station,0,.74),k,color);
    const tools=new Figure(station);
    tools.block(color,0,2.33,-3.91,2.91,3.57,.59,.14);
    tools.rod(cream,[0,3.15,-3.64],[0,3.15,-3.54],.68,.68,24);
    tools.rod(gold,[0,3.15,-3.54],[0,3.15,-3.48],.56,.56,24);
    for(let i=0;i<=k;i++)tools.rod(navy,[(i-k/2)*.27,3.15,-3.47],[(i-k/2)*.27,3.15,-3.42],.093);
    for(const s of sides)tools.box(cream,s*.86,1.64,-3.58,.04,1.32,.09);
    tools.rod(navy,[0,5.12,0],[0,5.8,0],.045);
    tools.rod(color,[0,4.74,0],[0,5.16,0],.78,.17,16);
    tools.rod(cream,[0,4.68,0],[0,4.74,0],.66,.69,16);
    tools.rod(steel,[.98,.74,.22],[.98,1.55,.22],.24,.18);
    tools.rod(color,[.98,1.5,.22],[.98,1.83,.22],.21,.43,12);
    for(let j=0;j<6;j++){
      const b=pom.clone();b.position.set(.98+.255*sin(j*PI/3),1.83,.22+.255*cos(j*PI/3));
      station.add(b);
    }
    tools.finish();
    const arm=node(station,.326,1.657,.16),sleeve=new Figure(arm);
    sleeve.rod(color,[0,0,0],[0,.83,0],.135,.087);
    sleeve.rod(cream,[0,.78,0],[0,.89,0],.097,.096);sleeve.finish();
    const hand=rubber(station,skin,.13,0,0,0),ball=pom.clone();
    station.add(ball);
    workers.push(time=>{
      const t=(time+k-q+12)%3-3;
      const reach=smoothstep(t,-1.01,0);
      const take=smoothstep(t,-3,-2.16);
      const x=lerp(lerp(0,.98,take),0,reach);
      const y=lerp(lerp(top+2.66*r+.072,1.89,take),top+2.66*r+.072,reach)+.59*sin(PI*(take+reach))* (reach>0?-1:1);
      const z=lerp(lerp(1.31-.32*r,.22,take),1.31-.32*r,reach);
      hand.position.set(x+.132,y+.075,z-.076);
      delta.subVectors(hand.position,arm.position);
      arm.scale.y=delta.length();arm.quaternion.setFromUnitVectors(up,delta.normalize());
      ball.visible=t>=-2.16;ball.position.set(x,y,z);
      head.rotation.set(.16+.12*sin(t*tau/3),.33*x,.048*sin(2*t));
    });
    yield;
  }
  room.remove(pom);
  return time=>{
    const phase=time*.686;
    slats.position.x=pitch*(phase%.2);
    for(const {hat,ball,k,i} of hats){
      const q=(phase+i)%9;
      hat.position.set(at(q),top+.072,beltZ);
      ball.visible=q>=stations[k];
      ball.position.set(at(q),top+.072+2.66*r,beltZ-.32*r);
    }
    workers.forEach(move=>move(phase));
  };
}

export const danceCenter=-2.68;
const disco=[0xf95354,0x46d7c0,0xffc53b,0x478ae3,0xff94ac,0xffefc3];
export function* danceParty(room){
  const stage=node(room,0,0,danceCenter),f=new Figure(stage);
  const radial=(a,r,y)=>[sin(a)*r,y,cos(a)*r];
  // Inlaid dance floor with a brass star at the solo mark.
  for(const [radius,y,tint] of [[3.44,.006,teal],[3.21,.011,gold],[3.13,.016,navy],[.84,.023,red],[.76,.026,cream]]){
    f.rod(tint,[0,-.04,0],[0,y,0],radius,radius,48);
  }
  for(let i=0;i<10;i++)f.tri(gold,[0,.032,0],radial(i*PI/5,i%2?.28:.69,.032),radial((i+1)*PI/5,i%2?.69:.28,.032));
  for(const s of sides){
    for(let j=0;j<3;j++){
      const y=.63+j*.185,c=[red,cream,gold][j];
      f.box(c,0,y,-3.57,8.4,.074,.064);
      f.box(c,s*4.16,y,2.68,.074,.074,12.56);
    }
    for(const z of [-2.74,3.54]){
      const x=s*3.28;
      f.block(blue,x,1.26,z,1.21,2.56,1.05);
      f.box(navy,x,1.25,z+.52,1.04,2.31,.064);
      for(const y of [.71,1.84]){
        for(const [dz,r,c] of [[.55,.47,gold],[.59,.4,teal],[.64,.31,navy],[.7,.16,cream]]){
          f.rod(c,[x,y,z+dz],[x,y,z+dz+.062],r,r*.94,16);
        }
      }
    }
  }
  // Suspend the mirror ball over the far edge so it is visible from the lift.
  const lampY=3.08,lampZ=-2.33;
  f.rod(gold,[0,lampY+.53,lampZ],[0,5.7,lampZ],.06);
  f.finish();
  yield;
  // Inexpensive moving light pools and matching shafts share one spinning rig.
  const skew=node(stage),rays=new Figure(skew),spots=new Figure(skew);
  skew.matrixAutoUpdate=false;
  skew.matrix.elements[6]=lampZ/lampY;
  const rig=node(skew);
  for(let i=0;i<6;i++){
    const a=i*PI/3,at=radial(a,2.17,.045),c=disco[i];
    for(let j=0;j<14;j++){
      const edge=k=>[at[0]+.55*cos(k*PI/7),.045,at[2]+.55*sin(k*PI/7)];
      rays.tri(c,[0,lampY,0],edge(j),edge(j+1));
      spots.tri(c,at,edge(j),edge(j+1));
    }
  }
  for(const [fig,opacity] of [[rays,.085],[spots,.34]]){
    const m=fig.finish().children.at(-1);
    rig.add(m);
    m.material=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity,
      blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
    m.material.forceSinglePass=true;
  }
  const globe=node(stage,0,lampY,lampZ),mirrors=new Figure(globe);
  const mirror=(i,j)=>{
    const lat=(j/10-.5)*PI;
    return radial(i*PI/8,.625*cos(lat),.625*sin(lat));
  };
  for(let i=0;i<16;i++)for(let j=0;j<10;j++){
    const c=(i+j)%4===0?cream:disco[(j*7+5*i)%6];
    const a=mirror(i,j),b=mirror(i+.97,j),d=mirror(i,j+.96),e=mirror(i+.97,j+.96);
    mirrors.tri(c,a,b,e);mirrors.tri(c,a,d,e);
  }
  const emit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  mirrors.finish().children.at(-1).material=emit;
  for(const z of [-3.45,-.85,1.75,4.35,6.95,8.75]){
    const arch=new Figure(stage);
    for(let j=0;j<22;j++){
      const p=i=>[4.12*cos(i*PI/22),1.51+4.12*sin(i*PI/22),z];
      arch.rod(j%2?gold:cream,p(j),p(j+1),.039,.039,5);
    }
    arch.finish().children.at(-1).material=emit;
  }
  yield;
  const tiles=new T.InstancedMesh(new T.BoxGeometry(.467,.012,.467),new T.MeshBasicMaterial(),121);
  tiles.instanceMatrix.setUsage(T.StaticDrawUsage);
  const m=new T.Matrix4(),patterns=[],tint=new T.Color();
  for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
    const r=Math.hypot(i,j);
    if(r<2.3||r>5.68)continue;
    tiles.setMatrixAt(patterns.length,m.makeTranslation(.5*i,.026,.5*j));
    patterns.push(Math.floor(r*1.6+2*Math.atan2(i,j)+8));
  }
  tiles.count=patterns.length;stage.add(tiles);
  let last=-1;
  const dancers=[];
  // Keep a full orbit clear around the cat. Each couple has its own steps.
  for(const [i,[x,z,k]] of [[-2.98,-1.12,0],[-1.72,-2.76,2],[0,-2.96,1],[1.76,-2.76,0],
    [3.04,-1.07,2],[3.02,.99,1],[-3.12,1.03,2],[-2.17,2.46,1],[2.19,2.57,0]].entries()){
    const pair=node(stage,x,0,z),color=[red,teal,blue,gold,coral][i%5];
    pair.rotation.y=Math.atan2(-x,-z);pair.scale.setScalar(.73+.052*(i%3));
    const {body,head,skin}=figure(pair,k,color,true);
    const limbs=sides.map(s=>{
      const arm=node(body,.31*s,.939),a=new Figure(arm);
      a.rod(color,[0,0,0],[s*.32,-.36,.14],.143,.094);
      a.block(skin,s*.36,-.401,.16,.234,.22,.22,.66);a.finish();
      const shoe=node(pair,s*.21,.093),b=new Figure(shoe);
      b.block(cream,0,0,.058,.291,.21,.449,.39);b.finish();
      return {s,arm,shoe};
    });
    dancers.push(t=>{
      const b=t*PI*2+i*.47,hop=(i%3===0?.217:.133)*Math.max(0,sin(2*b));
      body.position.set(.092*cos(b),hop,0);
      body.rotation.set(.076*cos(2*b),.24*sin(b),-.107*cos(b));
      head.rotation.set(.128*sin(2*b),.205*cos(b),.067*sin(b));
      for(const {s,arm,shoe} of limbs){
        arm.rotation.z=s*(1.01+.895*sin(b*s+i));
        arm.rotation.x=-.39+.28*cos(b);
        shoe.position.y=.093+hop+.115*Math.max(0,s*sin(b));
        shoe.position.z=.14*s*cos(b);
      }
    });
    yield;
  }
  return t=>{
    const beat=Math.floor(t*4);
    if(beat!==last){
      last=beat;
      patterns.forEach((key,i)=>tiles.setColorAt(i,tint.setHex(disco[(key+Math.floor(beat/2))%6])
        .multiplyScalar((beat+key)%4===0?.86:.31)));
      tiles.instanceColor.needsUpdate=true;
    }
    rig.rotation.y=t*.74;globe.rotation.y=t*1.31;
    dancers.forEach(dance=>dance(t));
  };
}

// Sixteen beats at 120 bpm. Footwork, a paw wave, a low spin and a
// freeze use the playable cat's own joints, including its coat and tail.
export function solo(t,root,yaw,bearing){
  const [x,z]=t.point(t.dance),from=root.position.clone();
  const startEye=new T.Vector3(),startAim=new T.Quaternion();
  let started=false,model;
  return {
    play(seconds,cat,camera,mark){
      if(!started){
        started=true;startEye.copy(camera.position);startAim.copy(camera.quaternion);
      }
      model=cat;
      const beat=Math.min(16,seconds*2),b=beat*PI;
      const mix=smoothstep(beat,0,1.35)*(1-smoothstep(beat,14.65,16));
      const step=smoothstep(beat,0,1.32);
      const wave=smoothstep(beat,3.5,4.4)*(1-smoothstep(beat,7.4,8.3));
      const spin=smoothstep(beat,8,11.8);
      const low=sin(spin*PI),freeze=smoothstep(beat,12,13.1)*(1-smoothstep(beat,14.65,16));
      const sway=mix*(.178*sin(b)*(1-low)+.17*freeze);
      const hop=(1-low)*mix*(.112*Math.max(0,sin(2*b))+.22*Math.max(0,1-abs(beat-11.92)*2));
      root.position.set(lerp(from.x,x,step)+cos(t.angle)*sway,t.upper,lerp(from.z,z,step)-sin(t.angle)*sway);
      root.rotation.y=PI-yaw+tau*spin+mix*(.35*cos(b)+.52*freeze);
      const {head,body,tail,legs}=cat;
      body.position.y=cat.height+hop-.21*low+.126*wave+.106*freeze-.054*mix*cos(2*b);
      body.rotation.set(-.58*wave-.29*freeze+.094*mix*sin(2*b),.17*mix*cos(b),-.16*mix*sin(b)-.22*freeze);
      head.rotation.set(.36*wave+.18*mix*cos(2*b),-.36*mix*sin(b),.24*freeze);
      tail.rotation.set(-.19-.78*low,.19*sin(b),.36+.43*mix*sin(b+.6));
      for(const {hip,front,sign} of legs){
        const s=front*sign,raise=front>0?wave*(.77+.23*s*sin(b))+freeze*(s>0?1:0):0;
        hip.rotation.set(-.97*raise+.34*mix*sign*sin(b)+.8*s*low,0,s*(.56*raise+.26*low));
        const anchor=body.position.y-.031+hip.position.x*body.rotation.z-hip.position.z*body.rotation.x;
        const length=T.MathUtils.clamp((anchor-hop-.14*mix*Math.max(0,sign*sin(b)))/.619,.38,1.22);
        hip.scale.y=lerp(length,.87,raise);
      }
      mark.position.y=.052;mark.visible=true;
      const a=bearing+tau*travelFraction(beat/16,.14,.16);
      const radius=(camera.aspect<.79?2.18:1.99)+.10*cos(b*.5);
      camera.position.set(x-sin(a)*radius,t.upper+1.22+.37*cos(b*.25),z+cos(a)*radius);
      camera.lookAt(x,t.upper+.61,z);
      camera.position.lerp(startEye,1-mix);camera.quaternion.slerp(startAim,1-mix);
      return beat===16;
    },
    reset(){
      if(model)for(const {hip} of model.legs)hip.rotation.set(0,0,0);
    }
  };
}
