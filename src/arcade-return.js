import {Lacquer,pine,steel,silver} from './disco-lacquer.js';
import * as T from '../vendor/three.module.min.js';
import {Figure,group,finish,oval,arch,panel,ink,sides,sin,cos,PI,tau} from './scenics.js?v=54';
import {radius,drain} from './pinball.js?v=75';
import {floorShade} from './midway.js?v=32.10';
import {mobile} from './mobile.js?v=43.6';
import {localMaterial} from './rooms.js?v=38';
const {abs,max}=Math;
const cream=0xfff9ea,petrol=0x174e60,sea=0x317980,bronze=0x336697,light=0xf2fcff;
import {audio} from './park-sound.js?v=48';

const pink=0xc3485f,mint=0x94efdc,gold=0x8fb5bd;

function note(at,f,gain,len,type='sine',end=f){
  const o=audio.createOscillator(),v=audio.createGain();
  o.type=type;o.frequency.setValueAtTime(f,at);
  o.frequency.exponentialRampToValueAtTime(end,at+len*.67);
  v.gain.setValueAtTime(0,at);v.gain.linearRampToValueAtTime(gain,at+.008);
  v.gain.exponentialRampToValueAtTime(.0001,at+len);
  o.connect(v).connect(audio.destination);o.start(at);o.stop(at+len+.005);
}
function chimes(stats){
  let bats=0,hits=0,cat=0,last=-1;
  return ()=>{
    if(audio?.state==='running'){
      const now=audio.currentTime;
      if(now-last>.078){
        if(stats.hits!==hits){
          const f=stats.hits%2?659.25:880;
          note(now,f,.044,.28);note(now,f*2.02,.012,.13);
          last=now;
        }else if(stats.cat!==cat){
          note(now,412,.031,.105,'sine',220);
          last=now;
        }else if(stats.bats!==bats){
          note(now,173,.035,.078,'triangle',72);
          last=now;
        }
      }
    }
    bats=stats.bats;hits=stats.hits;cat=stats.cat;
  };
}

// A painted backglass and five rolling drums. All five read one small
// numeral strip. Only the UVs move as the mechanical counter advances.
function backglass(stage,game){
  const f=new Figure(stage),z=-5.827;
  // The drums sit above the launcher.
  for(const [w,h,d,c] of [[3.91,1.41,.464,0x0c1324],[3.77,1.29,.568,0x8bb3bf],[3.67,1.19,.624,ink]]){
    f.block(c,0,2.184,z+d,w,h,.137,.22);
  }
  const counter=panel(stage,0,2.184,z+.824,.73,10.93,0,(c,w,h)=>{
    c.textAlign='center';c.textBaseline='middle';
    c.font='bold '+w*1.201+'px Georgia,serif';
    for(let j=0;j<10;j++){
      const g=c.createLinearGradient(0,j*h/10,0,(j+1)*h/10);
      g.addColorStop(0,'#060d19');g.addColorStop(.38,'#244154');g.addColorStop(.64,'#1a2c3c');g.addColorStop(1,'#08101c');
      c.fillStyle=g;c.fillRect(0,j*h/10,w,h/10);
      c.fillStyle='#e5fff3';c.fillText(j,w*.5,h*(j+.508)/10,w*.94);
      c.fillStyle='#b19a7638';c.fillRect(0,h*(j+.495)/10,w,2);
    }
  },96);
  counter.name='Pinball score';counter.scale.setScalar(.856);
  counter.material.map.wrapT=T.RepeatWrapping;
  const p=[],uv=[],index=[];
  for(let i=0;i<5;i++){
    for(let j=0;j<=6;j++){
      const a=(j-3)*.234;
      for(const s of sides){
        p.push((i-2)*.763+s*.357,.617*sin(a)/sin(.702),.54*(cos(a)-1));
        uv.push(s<0?0:1,j/60);
      }
      const k=p.length/3-2;
      if(j)index.push(k-2,k-1,k,k,k-1,k+1);
    }

  }
  counter.geometry.dispose();
  const g=counter.geometry=new T.BufferGeometry();
  const tex=new T.Float32BufferAttribute(uv,2).setUsage(T.DynamicDrawUsage);
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',tex);g.setIndex(index);
  g.computeBoundingSphere();
  finish(f);
  let previous=-1;
  return ()=>{
    const value=game.stats.points%100000;
    if(previous===value)return;
    counter.userData.points=Math.floor(value);
    previous=value;
    for(let i=0;i<5;i++){
      const k=10**(4-i),n=Math.floor(value/k);
      const roll=n+max(0,value%k-(k-1));
      for(let j=0;j<14;j++)tex.setY(i*14+j,(Math.floor(j/2)/6-1-roll)*.1);
    }
    tex.needsUpdate=true;
  };
}

// Glazed inspection trench and a continuous pneumatic return. Fit the
// sleeves to distances along the same centre line that carries each ball.
function returnWorks(stage,path){
  const f=new Figure(stage),l=new Figure(stage),length=path.getLength();
  const {left:a,right:b,near:c,far:d}=drain;
  f.box(ink,(a+b)/2,-1.51,(c+d)/2,b-a,.09,d-c);
  for(const x of [a,b])f.box(sea,x,-.74,(c+d)*.5,.082,1.49,d-c);
  for(const z of [c,d]){
    f.box(petrol,(a+b)*.5,-.74,z,b-a,1.49,.075);
    const start=z===c?1.15:a;
    f.rod(steel,[start,.004,z],[b,.004,z],.026);
    f.rod(steel,[a,-.33,z],[b,-.33,z],.031);
    f.box(pine,(start+b)/2,.012,z+(z===c?.113:-.113),b-start,.019,.198);
  }
  for(let j=0;j<8;j++){
    const x=1.45+j*.79;
    for(const s of sides)l.rod(j%2?pink:light,[x,-1.42,5.92+s*.472],[x+.31,-1.42,5.92],.058);
  }
  // Glazing is flush with the walking lane. Leave an open funnel behind
  // the bats and a cutout for the rising pipe on the starboard side.
  const glaze=localMaterial(new T.MeshPhongMaterial({color:0x95edff,transparent:true,opacity:.145,
    depthWrite:false,side:T.DoubleSide,forceSinglePass:true,specular:0x95d8ff,shininess:32}));
  const cover=new T.Mesh(new T.PlaneGeometry(5.94,1.96),glaze);
  cover.position.set(4.12,.009,5.917);cover.rotation.x=-PI/2;stage.add(cover);
  // A sliding glass gate retracts into the floor as the ball drops.
  // Its travel is driven by distance along the pipe, even with two balls queued.
  const gate=group(stage,-.04,-.009,c);
  gate.name='Return slot shutter';
  const bridge=new T.Mesh(new T.PlaneGeometry(2.38,d-c),glaze);
  bridge.position.z=(d-c)*.5;bridge.rotation.x=-PI/2;gate.add(bridge);
  const edge=new Figure(gate);
  edge.box(bronze,0,.01,.045,2.18,.019,.09);
  edge.box(cream,0,.021,.047,1.92,.009,.042);
  finish(edge);
  for(const side of sides){
    const x=side*1.08;
    f.rod(steel,[x,.014,c],[x,.014,d],.028);
    f.box(bronze,x,.022,(c+d)/2,.124,.051,d-c);
    f.rod(silver,[x*.872,.014,c],[x*.872,.014,d],.02);
  }
  f.box(cream,0,.005,d-.26,2.04,.018,.027);
  for(const s of sides)oval(l,mint,s*.794,.02,d-.26,.05,.019,.05);
  for(const x of [1.15,2.63,4.12,5.6,7.09]){
    f.rod(steel,[x,-.031,c],[x,-.031,d],.032);

  }
  // Parallel transport along the entire ball path. The upper contour
  // is the proscenium, with both its rails and the real rolling carrier.
  const n=mobile?144:184;
  const segments=[],lightStrips=new Lacquer(stage);
  const rails=[[],[],[],[]];
  const start=1.96,end=length-.69;
  let prev;
  const tube=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:n+1},(_,i)=>
    path.getPointAt((start+(end-start)*i/n)/length))),n,.512,mobile?10:14,false),glaze);
  tube.name='Pinball return glass';stage.add(tube);
  for(let i=0;i<=n;i++){
    const s=start+(end-start)*i/n;
    const p=path.getPointAt(s/length),t=path.getTangentAt(s/length);
    if(!prev)prev=new T.Vector3(0,1,0);
    prev.addScaledVector(t,-prev.dot(t)).normalize();
    const side=prev.clone().cross(t);
    const at=(a,r)=>p.clone().addScaledVector(prev,r*cos(a)).addScaledVector(side,r*sin(a)).toArray();
    for(let k=0;k<4;k++)rails[k].push([...at(PI/4+k*PI*.5,.506),k===1?.059:.034]);
    if(i%7&&i!==n)continue;
    const first=lightStrips.p.length/3;
    lightStrips.rows(16,w=>[[-.079,.51],[-.061,.557],[.043,.557],[.067,.51]].map(([a,r])=>{
      const v=new T.Vector3(...at(tau*w,r)).addScaledVector(t,a);
      return [v.x,v.y,v.z,gold];
    }));
    segments.push([s,first,lightStrips.p.length/3]);
  }
  for(const [i,r] of rails.entries())(i===3?l:f).sweep(i===3?mint:i===1?petrol:gold,r,6);
  for(const s of sides)f.box(petrol,s*.764,.25,-4.28,.284,.49,.461);
  arch(f,[petrol],0,.469,-4.28,.623,.261,.465,24);
  arch(l,[mint],0,.469,-4.03,.629,.043,.042,28);
  finish(f,l);
  const color=lightStrips.flush('Pneumatic couplings').geometry.attributes.color;
  color.setUsage(T.DynamicDrawUsage);
  const metal=new T.Color(0x56798e),flash=new T.Color(0xc1fff0),mix=new T.Color();
  gate.trace=balls=>{
    for(const [s,a,b] of segments){
      let glow=0;
      for(const ball of balls){
        if(ball.rail<0)continue;
        const d=s-ball.rail;
        glow=max(glow,1-T.MathUtils.smoothstep(abs(d),.13,d>0?.59:1.44));
      }
      mix.copy(metal).lerp(flash,glow);
      for(let j=a;j<b;j++)color.setXYZ(j,mix.r,mix.g,mix.b);
    }
    color.needsUpdate=true;
  };
  return gate;
}

function race(stage,path,game){
  const span=path.getLength(),gate=returnWorks(stage,path),carriers=[];
  const marble=group(stage);marble.name='Silver pinball';
  // A polished chrome pinball with reflections in view space.
  // The ceiling and rail highlights need no additional render pass.
  const r=radius;
  const facets=new T.SphereGeometry(r,mobile?16:20,mobile?12:16);
  const polish=localMaterial(new T.ShaderMaterial({
    vertexShader:`
      varying vec3 n;
      void main(){
        n=normalMatrix*normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 n;
      void main(){
        vec3 normal=normalize(n);
        vec3 q=reflect(vec3(0.,0.,-1.),normal);
        float m=abs(q.x);
        float k=smoothstep(-.22,.67,q.y);
        vec3 c=mix(vec3(.018,.049,.095),vec3(.62,.86,.86),k);
        c+=vec3(.21,.66,.64)*(1.-smoothstep(.0,.28,abs(q.y+.49)));
        c+=vec3(.57,.064,.079)*(1.-smoothstep(.0,.21,abs(q.y+.13)))*step(.6,m);
        c+=vec3(.53,.6,.65)*smoothstep(.86,.94,m);
        c+=vec3(1.)*smoothstep(.48,.54,q.y)*step(.76,q.y+.15*q.x);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  }));
  marble.add(new T.Mesh(facets,polish));
  for(let i=0;i<game.balls.length;i++){
    const carrier=group(stage),ball=i?marble.clone():marble;
    carrier.add(ball);
    const shade=group(stage);
    floorShade(shade,.061,[[0,0,.54,.51,.47]]);
    carriers.push({ball,carrier,shade});
  }
  const forward=new T.Vector3(),axis=new T.Vector3();
  return ()=>{
    let open=0;
    for(const [i,{ball,carrier,shade}] of carriers.entries()){
      const b=game.balls[i];
      if(b.rail>=0){
        if(b.rail<2.37)open=max(open,T.MathUtils.smoothstep(b.rail,0,.29)*(1-T.MathUtils.smoothstep(b.rail,1.48,2.37)));
        path.getPointAt(b.rail/span,carrier.position);
        if(b.rail<.94)carrier.position.x+=(b.entry||0)*(1-T.MathUtils.smoothstep(b.rail,0,.94));
        path.getTangentAt(b.rail/span,forward);
      }else{
        carrier.position.set(b.x,r+.033,b.z);
        forward.set(b.vx,0,b.vz).normalize();
      }
      // Preserve the rotation through the transfer between track and floor.
      if(carrier.userData.last){
        const delta=carrier.position.distanceTo(carrier.userData.last);
        axis.set(forward.z,0,-forward.x).normalize();
        if(axis.lengthSq()>.5)ball.rotateOnWorldAxis(axis,delta/r);
      }else carrier.userData.last=new T.Vector3();
      carrier.userData.last.copy(carrier.position);
      shade.visible=b.rail<0;shade.position.set(b.x,0,b.z);
    }
    gate.position.z=drain.near+1.37*open;
    gate.trace(game.balls);
  };
}

export function returnLine(stage,path,game){
  const count=backglass(stage,game),roll=race(stage,path,game),sound=chimes(game.stats);
  return ()=>{count();roll();sound();};
}
