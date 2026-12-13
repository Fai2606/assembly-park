import * as T from '../vendor/three.module.min.js';
import { Figure } from './menagerie.js?v=31.4';
import { lawn } from './land.js?v=31';
import { travelFraction } from './motion.js?v=32.8';

const {sin,cos,abs,PI,hypot}=Math,{smoothstep,lerp}=T.MathUtils,tau=PI*2;
const navy=0x152d50,blue=0x2465b0,cream=0xfff4d7,aqua=0x45cdb7,teal=0x207c81,
  red=0xd02b48,lemon=0xffcd43,iceBlue=0x96dce2,metal=0xa0c4c7,milk=0xfffbea,ink=0x172337;
const sides=[-1,1];
function group(parent,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
}
function ring(parent,r,thickness,tint){
  const obj=new T.Mesh(new T.TorusGeometry(r,thickness,6,40),new T.MeshBasicMaterial({color:tint}));
  parent.add(obj);return obj;
}
function portal(){
  const g=new T.Group();
  const window=new T.Mesh(new T.CircleGeometry(1.19,40),new T.MeshBasicMaterial({color:0x357bb8,side:T.DoubleSide}));
  g.add(window);
  ring(g,1.22,.094,aqua);
  const ripples=Array.from({length:5},(_,i)=>ring(g,1,.058,[cream,aqua,lemon][i%3]));
  return {g,show(t,amount){
    g.visible=amount>.001;
    if(!g.visible)return;
    g.scale.setScalar(amount);g.rotation.z=t*.91;
    ripples.forEach((m,i)=>{
      const r=(t*.62+i/5)%1;
      m.scale.setScalar(.06+r*1.08);m.position.set(.14*sin(5*r),.14*cos(5*r),.018+r*.036);
    });
  }};
}

function alien(parent){
  const head=group(parent,0,1.51),f=new Figure(head);
  f.block(aqua,0,.12,0,1.32,1.01,.99,.78);
  for(const s of sides){
    f.rod(teal,[s*.29,.37,0],[s*.42,.83,-.03],.047,.033);
    f.block(lemon,s*.42,.83,-.03,.19,.19,.19,.7);
    f.block(ink,s*.241,.16,.441,.309,.403,.148,.81);
    f.block(milk,s*.241-.057,.227,.509,.087,.098,.048,.58);
    f.rod(navy,[0,-.122,.498],[s*.101,-.078,.496],.022);
  }
  f.finish();
  const suit=new Figure(parent);
  suit.form(cream,0,0,0,[[.28,.62,.51],[.68,.89,.62],[1.05,.76,.55],[1.17,.51,.48]],.38);
  suit.rod(red,[0,1.036,0],[0,1.16,0],.441,.403,12);
  suit.block(blue,0,.78,.311,.372,.22,.074);
  for(const s of sides){
    suit.block(navy,.194*s,.172,.078,.29,.35,.43,.52);
    suit.block(lemon,.081*s,.788,.354,.073,.082,.032);
  }
  suit.finish();
  const arms=sides.map(s=>{
    const arm=group(parent,.305*s,1),a=new Figure(arm);
    a.rod(metal,[0,0,0],[s*.25,-.47,.246],.122,.084);
    a.block(aqua,s*.28,-.54,.286,.237,.244,.249,.52);a.finish();return arm;
  });
  return (time,signal)=>{
    head.rotation.set(.121*cos(time*1.82),.32*sin(time*1.24),.084*cos(time));
    arms[0].rotation.z=-.43-.33*cos(time*3.4);
    arms[1].rotation.z=.44+.19*sin(time*2)+signal*(1.66+.25*cos(9*time));
  };
}

// The inside is built a section at a time during the ride. All the bottles
// share one instanced draw and the factory is invisible from the park.
function* creamery(scene,x,h,z){
  const room=group(scene,x,h,z);
  room.visible=false;room.name='Orbital dairy';
  const f=new Figure(room);
  const band=(c,y,r,depth)=>f.rod(c,[0,y,0],[0,y+depth,0],r,r,40);
  band(navy,-.37,7.82,.35);band(metal,-.08,6.89,.068);
  band(cream,-.035,5.87,.033);
  band(teal,5.48,7.86,.17);band(cream,5.405,4.62,.078);
  band(lemon,5.25,2.74,.17);band(blue,5.08,2.54,.17);
  for(let i=0;i<28;i++){
    const a=i*tau/28;
    const p=(angle,r,y)=>[r*sin(angle),y,r*cos(angle)];
    const b=(i+1)*tau/28;
    for(const [lo,hi,tint] of [[0,.67,red],[.67,.82,lemon],[.82,4.77,blue],[4.77,5.5,navy]]){
      const l=p(a,7.63,lo),r=p(b,7.63,lo),u=p(a,7.63,hi),v=p(b,7.63,hi);
      f.tri(tint,l,r,u);f.tri(tint,u,v,r);
    }
    f.rod(i%2?iceBlue:metal,p(a,7.49,0),p(a,7.49,5.49),.12);
    f.rod(cream,p(a,7.41,4.41),p(a,7.41,4.96),.15);
    f.tri(i%2?teal:aqua,p(a,4.91,.003),p(b,4.91,.003),p((a+b)/2,5.51,.003));
  }
  f.finish();
  yield;
  const dish=new Figure(room);
  bandDish(blue,0,.11,.43,.556);bandDish(red,.11,.19,.556,.59);
  bandDish(cream,.19,.227,.59,.6);
  function bandDish(c,y,end,r,r2){dish.rod(c,[0,y,0],[0,end,0],r,r2,32);}
  dish.rod(teal,[0,.225,0],[0,.235,0],.524,.524,32);
  dish.finish();
  const surface=new T.Mesh(new T.CircleGeometry(.50,32),new T.MeshBasicMaterial({color:milk}));
  room.add(surface);surface.rotation.x=-PI/2;surface.position.y=.239;
  const ripple=ring(room,1,.039,aqua);ripple.rotation.x=-PI/2;ripple.position.y=.245;
  const gateway=portal();room.add(gateway.g);gateway.g.position.set(0,1.34,-4.48);
  const pad=new Figure(room);
  pad.rod(navy,[0,.002,-4.48],[0,.078,-4.48],1.55,1.48,24);
  pad.rod(lemon,[0,.078,-4.48],[0,.123,-4.48],1.4,1.36,24);
  // A dairy badge behind the gate, a drop in a porcelain medallion.
  for(const [d,r,c] of [[-6.91,1.69,navy],[-6.83,1.57,lemon],[-6.75,1.46,teal]]){
    pad.rod(c,[0,2.7,d-.12],[0,2.7,d],r,r,32);
  }
  pad.plumage(milk,[[1.75,-6.67,.05,.03],[1.95,-6.67,.47,.08],[2.31,-6.67,.657,.09],
    [2.68,-6.67,.59,.09],[3.69,-6.67,.016,.017]],true,18);
  pad.finish();
  yield;
  const aliens=[];
  for(const s of sides){
    const line=group(room,s*4.23,0,-.23),machine=new Figure(line);
    machine.block(navy,0,.46,0,1.36,.92,9.34);
    machine.box(lemon,0,.926,0,1.46,.085,9.43);
    machine.box(teal,0,1.007,0,1.33,.077,9.43);
    for(const end of sides){
      machine.block(red,0,1.32,end*4.27,1.73,2.72,1.26);
      machine.box(navy,0,1.551,end*3.63,1.116,1.13,.056);
      machine.rod(metal,[0,2.67,end*4.27],[0,5.49,end*4.27],.39,.39,12);
      for(let j=0;j<4;j++)machine.box(cream,-s*.871,.86+j*.21,end*4.27,.05,.097,.75);
    }
    for(const u of [-1,0,1]){
      const d=u*2.47;
      machine.rod(iceBlue,[s*1.47,.12,d],[s*1.47,4.48,d],.79,.79,18);
      for(const y of [.25,3.14,4.28])machine.rod(teal,[s*1.47,y,d],[s*1.47,y+.18,d],.835,.835,18);
      machine.rod(lemon,[s*1.47,4.48,d],[s*1.47,4.87,d],.81,.22,16);
      machine.rod(cream,[s*1.47,4.82,d],[s*1.47,5.53,d],.195);
      machine.rod(metal,[s*1.47,3.21,d],[0,3.21,d],.14);
      machine.rod(blue,[0,3.22,d],[0,2.49,d],.25,.17,12);
      machine.rod(cream,[0,2.49,d],[0,2.1,d],.077);
    }
    for(let j=0;j<12;j++)machine.box(j%2?red:cream,-s*.69,.53,j*.71-3.89,.041,.28,.47);
    machine.finish();
    yield;
    const worker=group(room,s*2.39,0,-3.21);
    worker.rotation.y=-s*.48;
    aliens.push(alien(worker));
    yield;
  }
  const bottle=new Figure(new T.Group());
  bottle.plumage(milk,[[0,0,.174,.174],[.055,0,.228,.228],[.488,0,.228,.228],
    [.636,0,.12,.12],[.785,0,.117,.117]],true,12);
  bottle.rod(red,[0,.774,0],[0,.855,0],.15,.15,12);
  bottle.rod(blue,[0,.163,0],[0,.383,0],.237,.237,12);
  bottle.rod(lemon,[0,.379,0],[0,.401,0],.238,.238,12);
  const base=bottle.finish().children[0];
  const jars=new T.InstancedMesh(base.geometry,base.material,20),matrix=new T.Matrix4();
  jars.instanceMatrix.setUsage(T.DynamicDrawUsage);jars.frustumCulled=false;room.add(jars);
  room.traverse(o=>o.layers.set(3));
  return {room,animate(time,open,sip){
    gateway.show(time,open);
    ripple.visible=sip>0&&sip<1;
    ripple.scale.setScalar(.06+.381*(time*2.7%1));
    surface.scale.setScalar(1-sip*.53);
    aliens.forEach((act,i)=>act(time+i,open));
    for(let i=0;i<20;i++){
      const s=i<10?-1:1,d=(i%10+time*1.14)%10;
      jars.setMatrixAt(i,matrix.makeTranslation(s*4.23,1.051,s*(d-5)*.806-.23));
    }
    jars.instanceMatrix.needsUpdate=true;
  }};
}

export function dairyVisit(scene,beam,root,mark){
  const {x,z}=beam,h=lawn+39.1,p=root.position;
  let build,factory,gate,inRoom=false,sip=0,open=0,age=0;
  const v=new T.Vector3();
  function prepare(all=false){
    if(factory)return;
    build??=creamery(scene,x,h,z);
    let job;
    do{job=build.next();}while(all&&!job.done);
    if(job.done)factory=job.value;
  }
  function enter(){
    beam.ascent=null;
    prepare(true);
    sip=open=0;inRoom=factory.room.visible=true;
    factory.animate(age,open,sip);
    p.set(x,h,z+3.74);
  }
  function reset(){
    beam.ascent=null;inRoom=false;
    if(factory)factory.room.visible=false;
    if(gate)gate.g.visible=false;
    root.scale.setScalar(1);
  }
  // Lock the camera only for the pickup, sip and return. Normal walking,
  // looking, dashing and tap-to-walk still work between these moments.
  function start(camera,yaw){
    const a=p.x-x,b=p.z-z;
    let type;
    if(!inRoom){
      if(!beam.lit||abs(p.y-lawn)>.27||a*a+b*b>7.07**2)return;
      type='lift';
      beam.ascent={angle:Math.atan2(a,b),altitude:0};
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
        prepare();
        const q=travelFraction(t/6.5,.19,.2),turn=angle+q*tau*1.59;
        const reach=lerp(r,6.36,blend)*(1-.48*q)*(1-smoothstep(q,.878,1));
        const y=q*beam.height;
        beam.ascent.angle=turn;beam.ascent.altitude=y;
        p.set(x+reach*sin(turn),lawn+y,z+reach*cos(turn));
        mark.visible=false;
        pose(yaw+blend*face(-angle+PI/2)-q*tau*1.59,-.19*blend);
        body.rotation.z=.126*sin(4*t);
        for(const {hip,sign,front} of legs){
          hip.rotation.x=blend*(.27*sign*sin(t*5)-.23*front);hip.scale.y=.89;
        }
        root.scale.setScalar(1-smoothstep(q,.94,1));
        camera.position.set(p.x+sin(turn)*4.44,p.y+1.06-2.63*blend,p.z+cos(turn)*4.44);
        camera.lookAt(p.x,p.y+1.13,p.z);
        camera.position.lerp(eye,1-blend);camera.quaternion.slerp(aim,1-blend);
        if(q>=1){enter();root.scale.setScalar(1);return 0;}
      }else if(type==='drink'){
        const lean=blend*(1-smoothstep(t,2.42,3.23));
        const down=lean*(.692+.042*sin(t*18));
        const heading=yaw+face(-angle)*blend;
        p.set(x+sin(angle)*lerp(r,.739,blend),h,z+cos(angle)*lerp(r,.739,blend));
        pose(heading,down);
        body.position.y-=lean*.149;head.rotation.x=lean*.29;
        for(const {hip} of legs){
          hip.rotation.x=-down*.92;
          hip.scale.y=Math.max(.32,(body.position.y-.031-hip.position.z*sin(down))/.619);
        }
        sip=smoothstep(t,.73,2.42);open=smoothstep(t,2.55,3.65);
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
          if(!gate){
            gate=portal();scene.add(gate.g);gate.g.position.set(x,lawn+1.32,z+8.47);
          }
          const walk=smoothstep(t,.49,1.53);
          inRoom=factory.room.visible=false;
          gate.show(age,1-smoothstep(t,1.29,1.99));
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
    update(dt){
      age+=dt;
      if(inRoom)factory.animate(age,open,sip);
    },
    get inside(){return inRoom;},
    clear(px,pz){
      const a=px-x,b=pz-z;
      return abs(a)<3.02&&b<5.84&&b> -5.72&&
        (abs(b+3.21)>.89||abs(a)<1.53)&&
        (open>=.98||b> -3.47||abs(a)>1.77);
    },
    wall(px,pz){
      return abs(px-x)>3.38||hypot(px-x,pz-z)>7.1||open>.2&&abs(px-x)<1.39&&abs(pz-z+4.48)<.27;
    }
  };
}
