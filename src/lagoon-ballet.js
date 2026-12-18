// No. 55. Local XZ origin is the centre of the bath, north is the spring.
// All choreography and framing are sampled from one three-beat clock.
import * as T from '../vendor/three.module.min.js';
import {mobile} from './mobile.js?v=43.6';
import {localMaterial} from './rooms.js?v=38';
import {waltz,bar,syllable,calls} from './lagoon-waltz.js?v=54';

const {sin,cos,PI,atan2}=Math,tau=2*PI;
const {smoothstep:ease,lerp}=T.MathUtils;
const shortest=a=>atan2(sin(a),cos(a));
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const startRadius=1.92,exitRadius=3.58;
const originAngle=1.41,rate=.154;
const step=t=>t-.84*sin(t*tau)/tau;
const turnStart=13,burst=16,finish=burst+3;
const turn=b=>step(Math.min(burst-turnStart,Math.max(0,b-turnStart)));
function rotation(b){
  // At the last downbeat one dancer is upstage, two flank the cat.
  const u=Math.min(1,Math.max(0,b-12));
  return (Math.min(12,b)-5.76+u-.5*u*u+2.26*ease(b,10,13))*PI/3;
}
export function poolConcert(pool){
  let t=-1,armed=true,band,phase,first,entry,slot=0;
  const eye=new T.Vector3(),look=new T.Vector3(),q=new T.Quaternion();
  function cancel(reset=false){
    band?.dispose();band=null;t=-1;armed=reset;
  }
  const act={
    lane(k,time){return time*rate+originAngle+(k+slot)*tau/3;},
    get active(){return t>=0;},
    get seconds(){return t;},
    get stream(){
      if(t<0)return [0,1];
      const b=t/bar;
      return b<17.7?[ease(b,1.16,1.72),1]:[0,ease(b,17.7,18.26)];
    },
    get measure(){return t/bar;},
    get small(){return motion.matches;},
    get singer(){return (first+3-Math.floor((Math.min(9.999,Math.max(4,this.measure))-4)/2))%3;},
    get open(){return syllable(t);},
    cancel,
    advance(dt,p,swimming,yaw,camera,clock){
      const r=Math.hypot(p.x-pool.x,p.z-pool.z);
      if(!this.active){
        if(r>exitRadius)armed=true;
        if(!swimming||!armed||r>startRadius||!dt)return false;
        armed=false;t=0;
        entry={x:p.x,z:p.z,yaw:shortest(yaw),pos:camera.position.clone(),q:camera.quaternion.clone()};
        phase=this.lane(0,clock);
        const nearest=Math.round((phase+4*bar*rate-rotation(4))/(tau/3));
        first=((3-nearest%3)%3);
        band=waltz();
      }
      // Pool lanes are interchangeable. While the trio holds its ending
      // pose, assign the nearest three slots at the time of the handback.
      if(t<17*bar&&t+dt>=17*bar){
        const arrival=this.lane(first,clock)+(finish*bar-t)*(motion.matches?0:rate);
        slot=(slot+Math.round((rotation(13)-arrival)/(tau/3)))%3;
      }
      t+=dt;
      if(t>=finish*bar){cancel();return false;}
      band.update(t);
      const u=ease(this.measure,0,.91);
      p.x=lerp(entry.x,pool.x,u);p.z=lerp(entry.z,pool.z,u);
      return true;
    },
    get yaw(){return entry.yaw*(1-ease(this.measure,0,.93));},
    // Keep the ordinary lanes continuous at both ends. Select the nearest
    // cyclic permutation so the three never cut across one another.
    dance(k,time){
      const b=this.measure,free=this.lane(k,time);
      const mix=ease(b,1.1,3.96)*(1-ease(b,17.23,19));
      if(!mix)return null;
      const unit=(k-first)*tau/3;
      let a=rotation(b)+unit;
      if(b<4){
        const join=rotation(4)+unit;
        const target=phase+4*bar*rate+k*tau/3;
        a=lerp(free,join+tau*Math.round((target-join)/tau)+(b-4)*.46,mix);
      }else if(b>17.23){
        const target=free+(finish-b)*bar*(motion.matches?0:rate);
        a=lerp(a,free+tau*Math.round((a-target)/tau),1-mix);
      }
      const start=4+((first-k+3)%3)*2;
      const u=(b-start)/2,solo=ease(u,-.1,.14)*(1-ease(u,.84,1.06));
      const beat=b*3*tau,spin=turn(b),present=ease(b,15.72,16.06);
      const pivot=ease(b,12.05,13);
      // One rotation per measure, easing as the dancer faces the lens.
      const direction=start===6?1:-1;
      const twist=direction*tau*step(Math.min(2,Math.max(0,b-start)));
      const flank=sin(rotation(13)+unit),front=-.53*flank;
      const face=lerp(a+1.09,front+tau*Math.round((rotation(13)+unit+1.09-front)/tau),pivot);
      let heading=face+twist+tau*spin;
      if(b>17.23){
        const end=free+(finish-b)*bar*(motion.matches?0:rate);
        const final=atan2(8.89*cos(end),-6.26*sin(end))-.22;
        const now=atan2(8.89*cos(free),-6.26*sin(free))-.22;
        heading+=(1-mix)*(shortest(final-heading)+shortest(now-final));
      }
      const open=ease(b,15.69,16.12);
      const reach=lerp(.67+.39*sin(beat/3+k)+solo*(.35+.17*cos(beat/3)),.16+.25*cos(spin*tau),pivot);
      const bounce=.5+.5*cos(beat-.42);
      return {mix,angle:a,heading,open,solo,
        fan:Math.abs(flank)<.1?.93:-.8*flank,
        radius:4.83+.16*sin(beat/3+k)*(1-pivot),
        height:.24+.105*bounce+.1*solo+.23*open,
        lift:lerp(reach,1.68,open),
        sweep:(1-present)*(.35+.31*solo)*sin(beat/3+.75*k),
        phase:beat/3-4.53,slap:(1-open)*(.62+.38*solo),
        lean:(1-present)*.14*sin(beat/3+k),beat};
    },
    frame(camera,people){
      const b=this.measure,aspect=camera.aspect,reduced=motion.matches;
      const fov=camera.fov,ground=pool.level-.055;
      const shot=(x,y,z,tx,ty,tz,angle)=>{
        eye.set(x+pool.x,y+ground,z+pool.z);
        look.set(tx+pool.x,ty+ground,tz+pool.z);
        camera.fov=angle;
      };
      const frameAngle=(halfWidth,halfHeight,distance)=>
        Math.min(117,360/PI*Math.atan(Math.max(halfWidth/aspect,halfHeight)/distance));
      let weight=1,roll=0;
      if(b<4){
        const u=ease(b,.79,2.27),push=reduced?0:ease(b,2.24,4);
        const d=lerp(15.9,9.95,u)-push*.61;
        shot(0,lerp(2.32,4.41,u),-12.6+d,0,lerp(1.12,4.64,u),-12.6,
          lerp(fov,frameAngle(3.94,4.21,d),u));
        // Cut to the north-facing axis for a reverse approach. A straight
        // dolly from the opposite shore would pass through the cat.
        weight=entry.pos.z<entry.z+1?1:ease(b,0,1.04);
        eye.lerp(entry.pos,1-weight);
      }else{
        const back=ease(b,10,11.09);
        const phone=1-ease(aspect,.52,1.22);
        const wideD=12.04+phone*1.73,wideY=7.84+phone*1.45;
        const arc=reduced?0:.118*sin((b-11.1)*.68);
        const up=ease(b,14.95,16.43)*(1-ease(b,17,18.4));
        const h=1.02+up*.57;
        const wideAngle=frameAngle(9.64,6.68,Math.hypot(wideD,wideY-h));
        if(back<1){
          // The three two-bar phrases meet on a turn. Track in pool
          // coordinates so the camera never inherits the dancer's spin.
          const g=people[this.singer].position;
          const take=Math.min(2,Math.floor((b-4)/2)),t=b-4-2*take;
          const u=Math.min(1,t*.5),sway=sin(PI*u);
          let close=0,angle=0,y=1.96,side=0;
          if(!reduced){
            if(take===0){
              // Water-level portrait, then drift sideways and rise.
              close=1-ease(t,.02,.72);
              angle=1.04-1.49*u;
              y=.77+2.54*ease(t,.04,1.48)-1.47*ease(t,1.42,2.12);
              side=.16-.35*u;
              roll=-.042*sway;
            }else if(take===1){
              // Descend from the other shoulder to meet the raised hand.
              close=ease(t,.6,1.11)*(1-ease(t,1.17,1.63));
              angle=.29+1.12*sway-.79*u;
              y=4.52-3.44*ease(t,-.1,1.24)+.32*ease(t,1.62,2.02);
              side=-.23+.36*u;
              roll=.045*sway;
            }else{
              // Skim the surface and push into the last downbeat,
              // then let the pull-back reveal the cat at the centre.
              close=ease(t,1.31,1.91)*(1-ease(t,1.94,2.43));
              angle=.48-.59*sway+.6*u-.95*ease(t,1.96,2.79);
              y=1.73-1.02*sway+.27*u;
              side=.21-.39*u;
              roll=-.029*sway;
            }
          }
          // Swing out around the last swimmer, never through the pool.
          const a=lerp(atan2(g.x,g.z)+angle,arc,back),c=cos(a),s=sin(a);
          const aim=lerp(.86,1.27,close);
          const r=lerp(6.84+phone*1.24,3.53+phone*.66,close);
          const lens=frameAngle(lerp(3.96-.74*phone,1.55-.39*phone,close),lerp(2.67,1.04,close),r);
          const x=g.x*(1-back),z=g.z*(1-back),d=lerp(r,wideD,back);
          shot(x+d*s,lerp(y,wideY,back),z+d*c,
            x+side*c*(1-back),lerp(aim,h,back),z-side*s*(1-back),lerp(lens,wideAngle,back));
          roll*=1-back;
        }else{
          shot(wideD*sin(arc),wideY,wideD*cos(arc),0,h,0,wideAngle);
        }
        weight=1-ease(b,17.76,19);
        eye.lerp(camera.position,1-weight);
      }
      q.copy(b<4?entry.q:camera.quaternion);
      camera.position.copy(eye);camera.up.set(0,1,0);
      camera.lookAt(look);
      if(roll)camera.rotateZ(roll);
      camera.quaternion.slerp(q,1-weight);
      camera.fov=lerp(fov,camera.fov,weight);
      camera.updateProjectionMatrix();
    }
  };
  return act;
}

// A thin expanding lip of light, emitted only on the singer's attacks.
export function stageEffects(room){
  const rings=[],shared=new T.RingGeometry(.969,1,56);
  for(let i=0;i<4;i++){
    const material=localMaterial(new T.MeshBasicMaterial({color:i%2?0xffe2a0:0xfff9df,
      transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true}));
    const wave=new T.Mesh(shared,material);
    wave.name='Vocal pulse';wave.visible=false;wave.renderOrder=4;
    room.add(wave);rings.push(wave);
  }
  // Tiny cross-cut gold foils. Their tips turn in and out of the light,
  // then descend on different arcs. A single indexed draw, no post effect.
  const count=mobile?160:306;
  const geo=new T.BufferGeometry(),indices=[],colors=[];
  const dust=new T.Float32BufferAttribute(new Float32Array(count*9*3),3).setUsage(T.DynamicDrawUsage);
  const flecks=[];
  for(let i=0;i<count;i++){
    const a=i*2.39996,seed=sin(i*51.8+4)*.5+.5;
    const hue=[0xffca54,0xffe791,0xf6a52b,0xfff5ad][i%4];
    const color=new T.Color(hue);
    flecks.push({a,reach:1.47+6.21*seed,drift:2.82+1.41*sin(i*42),delay:.24*(.5+.5*cos(i*9)),size:.079+.076*seed});
    const j=i*9;
    colors.push(1,1,.86);
    for(let v=0;v<8;v++){
      indices.push(j,j+1+v,j+1+(v+1)%8);
      colors.push(color.r,color.g,color.b);
    }
  }
  geo.setAttribute('position',dust);geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);
  const gold=new T.Mesh(geo,localMaterial(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})));
  gold.name='Golden cadenza';gold.frustumCulled=false;gold.visible=false;room.add(gold);
  const right=new T.Vector3(),up=new T.Vector3();
  const splash=wake(room);
  return (act,camera,people)=>{
    splash(act.seconds,people);
    const t=act.seconds,b=act.measure;
    let n=0;
    if(t>=0)for(let i=calls.length-1;i>=0;i--){
      const age=t-calls[i];
      if(age<0)continue;
      if(age>=1.12)break;
      const ring=rings[i%4],u=age/1.12;
      ring.visible=true;ring.position.set(0,3.85,-11.12+3.06*u);
      ring.scale.setScalar(.28+(act.small?2.3:3.97)*u);
      ring.material.opacity=.87*(1-u)**1.24;
      n|=1<<(i%4);
    }
    for(let i=0;i<4;i++)if(!(n&(1<<i)))rings[i].visible=false;
    gold.visible=b>=burst&&b<18.36;
    if(!gold.visible)return;
    right.set(1,0,0).applyQuaternion(camera.quaternion);
    up.set(0,1,0).applyQuaternion(camera.quaternion);
    const age=(b-burst)*bar;
    for(let i=0;i<count;i++){
      const {a,reach,drift,delay,size}=flecks[i];
      const u=Math.max(0,age-delay),r=reach*(1-Math.exp(-u*(act.small?2.7:4.6)));
      const x=sin(a)*r+.2*sin(4*u+a),z=cos(a)*r+.13*sin(5*u+i);
      const y=4.27+drift*u/(1+u)-1.27*u*u;
      const k=size*(.35+.89*sin(u*(act.small?3:7)+a)**4)*ease(u,0,.069)*
        (1-ease(age,1.89,2.8))*ease(y,.09,.58);
      const j=i*9;
      dust.setXYZ(j,x,y,z);
      const phase=i%4===0?.06:u*.96+a;
      for(let m=0;m<8;m++){
        const h=phase+m*PI/4,w=k*(m%2?.219:1),dx=w*cos(h),dy=w*1.54*sin(h);
        dust.setXYZ(j+1+m,x+right.x*dx+up.x*dy,y+right.y*dx+up.y*dy,z+right.z*dx+up.z*dy);
      }
    }
    dust.needsUpdate=true;
  };
}

// Sample the lower tip of the posed fin, then leave the splash in the
// water as the dancer moves on. One draw for the whole trio.
function wake(room){
  const events=Array.from({length:3},()=>({at:-10,wet:false,x:0,z:0}));
  const geo=new T.BufferGeometry(),idx=[],count=16,drops=11;
  const pos=new T.Float32BufferAttribute(new Float32Array(3*(count*2+drops*4)*3),3).setUsage(T.DynamicDrawUsage);
  for(let i=0;i<count;i++){
    const p=i*2,q=(p+2)%(count*2);
    idx.push(p,p+1,q,q,q+1,p+1);
  }
  for(let i=0;i<drops;i++){
    const p=count*2+i*4;
    idx.push(p,p+1,p+2,p,p+2,p+3,p,p+3,p+1,p+1,p+2,p+3);
  }
  const stride=count*2+drops*4;
  geo.setAttribute('position',pos);
  geo.setIndex([0,1,2].flatMap(n=>idx.map(p=>p+n*stride)));
  const foam=new T.Mesh(geo,localMaterial(new T.MeshBasicMaterial({color:0xc7fff5,side:T.DoubleSide})));
  foam.frustumCulled=false;foam.visible=false;foam.name='Tail spray';room.add(foam);
  return (t,people)=>{
    let n=0;
    for(const [i,e] of events.entries()){
      const tip=people[i].userData.contact;
      if(t<0||!tip){e.at=-10;e.wet=false;continue;}
      if(!e.wet&&tip.y<.055){
        e.at=t;e.x=tip.x;e.z=tip.z;e.wet=true;
      }
      if(tip.y>.16)e.wet=false;
      const u=(t-e.at)/.49;
      if(u<0||u>=1)continue;
      let k=n++*stride;
      for(let j=0;j<count;j++){
        const a=j*tau/count,r=.14+.84*u,w=.059*(1-u);
        for(const d of [r,r+w])pos.setXYZ(k++,e.x+d*sin(a),.088,e.z+d*cos(a));
      }
      for(let j=0;j<drops;j++){
        const a=j*2.4,d=.11+u*(.64+.36*sin(j*7.1));
        const x=e.x+d*sin(a),y=.055+u*(1-u)*(1.71+.84*cos(a*3)),z=e.z+d*cos(a);
        const w=(1-u)*.057;
        pos.setXYZ(k++,x,y+2*w,z);pos.setXYZ(k++,x-w,y-w,z+w);
        pos.setXYZ(k++,x+w,y-w,z+w);pos.setXYZ(k++,x,y-w,z-w);
      }
    }
    foam.visible=n>0;
    if(n){geo.setDrawRange(0,n*idx.length);pos.needsUpdate=true;}
  };
}
