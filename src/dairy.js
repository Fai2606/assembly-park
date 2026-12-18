import {gravityDairy,dairyClear,dairyWall} from './gravity-dairy.js';
import {gateZ,deckHeight} from './dairy-lab.js';
import {portAt} from './dairy-transit.js';
import {hub} from './dairy-hub.js';
import {deckOffset} from './dairy-gallery.js';
import {fieldGate} from './dairy-gate.js';
import * as T from '../vendor/three.module.min.js';
import { localMaterial,visitGroup } from './rooms.js?v=38';
import { Figure } from './menagerie.js?v=54';
import { lawn } from './land.js?v=43.6';
import { travelFraction } from './motion.js?v=32.8';

const {sin,cos,abs,PI,hypot}=Math,{smoothstep,lerp}=T.MathUtils,tau=PI*2;
const blue=0x397bbd,cream=0xfff5dc,
  red=0xde4352,milk=0xfafcff,porcelain=0xeaf1f1;
const rim=.184,taste=.342,milkY=used=>lerp(.171,.126,used);
function group(parent){
  const g=new T.Group();parent.add(g);return g;
}
const basic=color=>localMaterial(new T.MeshBasicMaterial({color,side:T.DoubleSide}));
function milkBowl(room){
  const plate=group(room);
  plate.name='Tasting saucer';
  const dish=new Figure(plate);
  const sides=34;
  const ring=(r,y)=>Array.from({length:sides},(_,i)=>[r*cos(i*tau/sides),y,r*sin(i*tau/sides)]);
  const foot=ring(.304,.006);
  let prev=foot;
  for(const [r,y,c] of [[.391,.085,blue],[.416,.149,red],[.425,rim,cream],[.393,rim,cream],
    [.345,.102,porcelain],[.262,.05,0xc6d9e4]]){
    const next=ring(r,y);
    dish.join(c,prev,next);prev=next;
  }
  // Close the underside and the inside floor directly. The old solid
  // foot added a buried skirt and its top disk overlapped the liner.
  for(let i=1;i<sides-1;i++){
    dish.tri(0xb7cfdf,foot[0],foot[i],foot[i+1]);
    dish.tri(0xc6d9e4,prev[0],prev[i+1],prev[i]);
  }
  // The glaze is continuous through colour seams. Revolve the same
  // profile normals on both sides of each stripe, easing over the lip.
  dish.smooth=true;
  dish.shapeNormals=({position:p,normal:n})=>{
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i),r=hypot(x,z),y=p.getY(i);
      if(y<.007&&n.getY(i)<-.99)continue;
      const slope=r<.27?-1.73:r<.32?.84:r<.36?-2.13:
        y>.18?(r>.41?-.91:-2.2):y>.14?.24:.53;
      const a=cos(slope)/r;
      n.setXYZ(i,x*a,-sin(slope),z*a);
    }
  };
  dish.finish();
  const surface=new T.Mesh(new T.CircleGeometry(1,32),basic(milk));
  surface.name='Fresh milk';
  plate.add(surface);surface.rotation.x=-PI/2;
  return (used,empty)=>{
    surface.visible=used<1;
    surface.position.y=milkY(used);
    surface.scale.setScalar((.384-.029*used)*(1-smoothstep(used,.86,1)));
    plate.position.y=-.224*empty;
    return surface.visible?surface:null;
  };
}

// A brief tongue stroke bridges the lip and the falling milk surface.
// The cat's mouth stays clear of both the porcelain and the liquid.
function lapping(room){
  const g=group(room),f=new Figure(g);
  g.name='Milk lap';g.visible=false;
  f.rod(0xeb856e,[0,0,0],[0,-.92,-.028],.019,.021,8);
  f.rod(0xeb856e,[0,-.92,-.028],[0,-1,-.03],.021,.01,8);f.finish();
  return (a,y,phase,used,t)=>{
    g.visible=t>.85&&used<.881;
    if(!g.visible)return;
    g.position.set(taste*sin(a),y+.015,taste*cos(a));
    g.rotation.y=a;
    g.scale.y=(y+.015-milkY(used))*smoothstep(phase,.23,.93);
    if(g.scale.y<.009)g.visible=false;
  };
}
function* creamery(room,actor){
  const gateway=fieldGate(room,actor);
  const line=yield* gravityDairy(room,gateway.prepare);
  const drink=milkBowl(room);
  let milk;
  return {get food(){return milk;},pass:gateway.pass,lap:lapping(room),receive:line.receive,pipes:line.pipes,pads:line.pads,resume:line.resume,get ready(){return line.ready;},animate(time,open,sip,dt,cat){
    line.receive(time,10);
    gateway.show(time,open);
    const fill=line.run(time,dt,cat.x-room.position.x,cat.z-room.position.z,cat,sip,open);
    const pool=drink(1-fill*(1-sip),smoothstep(open,0,.38));
    milk=line.falling??pool;
  }};
}

export function dairyVisit(scene,beam,root,mark){
  const {x,z}=beam,h=lawn+39.1,p=root.position,lineZ=z-hub;
  const factory=visitGroup(scene,'Orbital dairy',function*(room){
    room.position.set(x,h,lineZ);
    return yield* creamery(room,root);
  });
  let ready=false,inRoom=false,sip=0,open=0,age=0,ascent=null,veil;
  let upper=false,arrived=false;
  const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');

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
    upper=arrived=false;
    sip=open=0;ready=false;inRoom=true;
    beam.outsideView=true;
    p.set(x,h,z);
    factory.prepare(true).animate(age,open,sip,0,p);
  }
  function suspend(){
    beam.ascent=null;beam.shutter(0);irisFade(0);
    beam.outsideView=false;factory.release();
  }
  function reset(){
    suspend();ascent=null;inRoom=false;root.scale.setScalar(1);
  }
  function start(camera,yaw){
    const a=p.x-x,b=p.z-(inRoom?lineZ:z);
    let type;
    const pipeSide=portAt(a,b,upper);
    if(arrived&&!portAt(a,b,upper,1.51))arrived=false;
    if(!inRoom){
      if(!beam.lit||abs(p.y-lawn)>.27||a*a+b*b>7.07**2)return;
      type='lift';
      ascent=beam.ascent={angle:Math.atan2(a,b),altitude:0};
    }else if(pipeSide&&!arrived)type='pipe';
    else if(upper)return;
    else if(!sip&&factory.current.ready&&hypot(a,b)<1.2)type='drink';
    else if(open>=.98&&abs(a)<1.05&&b>gateZ-1.78)type='return';
    else return;
    const angle=Math.atan2(a,b),r=hypot(a,b),eye=camera.position.clone(),aim=camera.quaternion.clone();
    const origin=p.clone(),initialFov=lerp(camera.fov,103,1-smoothstep(camera.aspect,.5,.88));
    // The main loop resets FOV before asking the room to start a ride.
    if(type==='return'){camera.fov=initialFov;camera.updateProjectionMatrix();}
    let pass=factory.current?.pass,entry;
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
      if(type==='pipe'){
        const heading=factory.current.pipes.get(pipeSide).travel(t,upper,pose,model,yaw,p,origin,camera,eye,aim,mark);
        if(heading!=null){upper=!upper;arrived=true;}
        return heading;
      }
      if(type==='lift'){
        factory.prepare();
        irisFade(smoothstep(t,6.87,7.36)*(1-smoothstep(t,7.49,7.84)));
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
          factory.current.receive(age,t);
          // Rise through the real aperture. Leave time for the leaves to
          // close under the paws before settling into the normal follow shot.
          const rise=smoothstep(t,7.46,8.22),fall=smoothstep(t,8.31,9.25);
          const settle=smoothstep(t,8.25,10.09),side=1-settle;
          p.y=h-1.31+3.18*rise-1.87*fall+.074*sin(PI*smoothstep(t,9.25,9.61));
          pose(0,-.16*(1-fall));
          camera.position.set(x,h+2.92+.094*side,z+4.2+side*3.53);
          camera.lookAt(x,h+2.34+side*(.93+rise*.36),z-1.58*settle);
          if(t>=10.09)return 0;
        }
        const hang=blend*(1-smoothstep(t,7.97,8.46));
        for(const {hip,sign,front} of legs){
          hip.rotation.x=hang*(.27*sign*sin(t*5)-.23*front);hip.scale.y=1-.11*hang;
        }
      }else if(type==='drink'){
        const lean=smoothstep(t,.19,.86)*(1-smoothstep(t,2.57,3.22));
        const up=smoothstep(t,2.72,4.33),sipBeat=.5+.5*cos(18*t);
        sip=smoothstep(t,.76,2.56);
        // Place the lower lip over the milk. Solve hip height and stance
        // from this cat's real neck length, head scale and shoulder height.
        const w=model.root.scale.x,scale=head.scale.x;
        const tilt=.414+.72*(head.position.y-.307)+.38*(model.height-.55);
        const chin=.713+.088*sipBeat;
        const dy=head.position.y*cos(tilt)-head.position.z*sin(tilt);
        const dz=head.position.z*cos(tilt)+head.position.y*sin(tilt);
        const lipY=dy-scale*(.114*cos(chin)+.249*sin(chin));
        const lipZ=dz+scale*(.249*cos(chin)-.114*sin(chin));
        const height=(rim+.034+.024*(1-sipBeat))/w-lipY;
        const reach=lerp(r,taste+w*lipZ,lean);
        factory.current.lap(angle,(height+lipY)*w,sipBeat,sip,t);
        const align=yaw+face(-angle)*blend;
        const heading=align+Math.atan2(sin(PI-align),cos(PI-align))*smoothstep(t,3.23,4.13);
        p.set(x+sin(angle)*reach,h,lineZ+cos(angle)*reach);
        // Keep the last look at the milk until the first bow takes over.
        entry??=head.rotation.clone();
        pose(heading,tilt*lean);
        const slope=body.rotation.x;
        body.position.y=lerp(model.height,height,lean);
        head.rotation.set(lean*chin-slope+entry.x*(1-blend),entry.y*(1-blend),entry.z*(1-blend));
        tail.rotation.x-=slope*.53;
        for(const {hip} of legs){
          hip.rotation.x=-slope;
          hip.scale.y=(body.position.y+hip.position.y*cos(slope)-hip.position.z*sin(slope))/.619;
        }
        open=smoothstep(t,4.01,5.48);
        const close=blend*(1-up);
        const portrait=camera.aspect<.88;
        camera.fov=75;
        if(portrait){
          camera.fov=lerp(86,103,(1-close)*(1-smoothstep(camera.aspect,.5,.88)));
          camera.updateProjectionMatrix();
        }
        const u=angle+(sin(angle+.96)>.1?1.626:-1.626),offset=portrait?.54:.42;
        const radius=portrait?2.58:1.92;
        camera.position.set(x+sin(u)*radius,h+.88,lineZ+cos(u)*radius);
        camera.lookAt(x+offset*sin(angle),h+.39,lineZ+offset*cos(angle));
        if(up===0){
          camera.position.lerp(eye,1-blend);camera.quaternion.slerp(aim,1-blend);
        }else{
          // Pull out of the close-up on a continuous arc. The old counter
          // stays behind the camera and the cat turns with the opening.
          const a=u+Math.atan2(sin(PI-u),cos(PI-u))*up;
          const dist=lerp(radius,4.2,up*up);
          const show=reduced?.matches?0:smoothstep(t,4.36,5.39)*(1-smoothstep(t,5.88,6.89));
          camera.position.set(lerp(x,p.x,up)+sin(a)*dist,h+lerp(.88,2.92,up),lerp(lineZ,p.z,up)+cos(a)*dist);
          camera.lookAt(lerp(x+offset*sin(angle),p.x,up),h+lerp(.39,2.821,up)+.292*show,
            lerp(lineZ+offset*cos(angle),p.z+1.58,up));
          camera.fov-=show*(portrait?20:32);
          camera.updateProjectionMatrix();
        }
        if(t>=6.96)return PI;
      }else{
        if(inRoom)pass=factory.current.pass;
        camera.fov=lerp(initialFov,camera.aspect<.85?86:75,smoothstep(t,.02,1.1));
        camera.updateProjectionMatrix();
        const heading=pass(t,model,camera,origin,yaw,eye,aim,()=>{
          if(inRoom)reset();
        });
        if(heading!==null)return heading;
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
        if(inRoom){
          beam.outsideView=true;
          const shop=factory.prepare(true);
          if(ready||sip||open)shop.resume();
          shop.animate(age,open,sip,0,p);
        }
      }
    },
    update(dt){
      age+=dt;
      if(inRoom){
        factory.current.animate(age,open,sip,dt,p);
        ready=factory.current.ready;
      }
    },
    get food(){return inRoom&&!upper&&!sip?factory.current?.food:null;},
    get crewDeck(){return inRoom?factory.root:null;},
    get inside(){return inRoom;},
    weigh(dt,grounded){
      return !upper&&factory.current?.pads.step(dt,p.x-x,p.z-lineZ,grounded&&Math.abs(p.y-h)<.4);
    },
    floor(px,pz,exact){
      if(upper)return h+deckHeight+deckOffset(px-x,pz-lineZ,exact,root.rotation.y,p.x-x,p.z-lineZ);
      return h+(factory.current?.pads.support(px-x,pz-lineZ,0,exact)??0);
    },
    clear(px,pz){return (sip>0||hypot(px-x,pz-lineZ)>1.105)&&dairyClear(px-x,pz-lineZ,upper);},
    wall(px,pz,py,sight=false){
      return dairyWall(px-x,pz-lineZ,py-h,upper,sight);
    }
  };
}
