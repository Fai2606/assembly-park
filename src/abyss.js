import * as T from '../vendor/three.module.min.js';
import { Figure } from './menagerie.js?v=31.4';
import { mobile, packSurface } from './mobile.js?v=31';
import { hatch, hall, sample, dock, dry, coil, landing, deck, waterline } from './passage.js?v=32';
import { operations } from './operations.js?v=32.9';

const {PI,sin,cos}=Math, tau=PI*2;
const shell=0x264361,ink=0x10233e,night=0x091934,steel=0x60849e,brass=0xffb542,
  mint=0x65ffec,cream=0xfff3cf,red=0xe35034,teal=0x147f91,amber=0xffb340;
const sides=[-1,1];
const glow=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
function quad(f,c,a,b,d,e){f.tri(c,a,b,d);f.tri(c,a,d,e);}
function finish(f,l){
  f.finish();
  l.finish().children.at(-1).material=glow;
}

function ring(s,r){
  const {x,y,pitch}=sample(s);
  return Array.from({length:20},(_,i)=>{
    const a=tau*i/20;
    return [x-r*cos(a)*sin(pitch),y+r*cos(a)*cos(pitch),r*sin(a)];
  });
}

// Both scenes see the same open tube, including the bend. Swap scenes
// only when the camera cannot see either end of it.
export function tidalShaft(park){
  const tube=new T.Group();
  tube.position.set(hatch.x,hatch.y,hatch.z);
  const f=new Figure(tube);
  let last=ring(4.6,hatch.r+.06);
  for(let j=1;j<=32;j++){
    const s=j===1?4.85:j===32?dock:18+(j-2)*Math.PI*8/29;
    const next=ring(s,hatch.r);
    for(let i=0;i<20;i++){
      const k=(i+1)%20;
      quad(f,i%5===2?ink:i%5===0?0x295069:0x173550,last[i],last[k],next[k],next[i]);
    }
    last=next;
  }
  for(let s=7;s<dock;s+=5.7){
    f.join(steel,ring(s-.22,4.08),ring(s,3.83));
    f.join(teal,ring(s,3.83),ring(s+.25,3.83));
    f.join(ink,ring(s+.25,3.83),ring(s+.53,4.08));
    f.join(s>dock-10?amber:mint,ring(s+.02,3.81),ring(s+.146,3.81));
  }
  f.finish().children[0].material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  park.add(tube);
  return tube;
}

function siphon(root){
  const f=new Figure(root),l=new Figure(root);
  const rim=ring(dock,hatch.r);
  for(let i=0;i<20;i++){
    const edge=k=>{
      const p=rim[k],scale=5.9/Math.max(Math.abs(p[1]+25),Math.abs(p[2]));
      return [30,-25+(p[1]+25)*scale,p[2]*scale];
    };
    const j=(i+1)%20;
    quad(f,steel,rim[i],rim[j],edge(j),edge(i));
  }
  f.box(shell,29.9,-12.05,0,.2,14.1,11.8);
  f.box(shell,35,-5,0,10,.3,11.8);
  f.box(ink,35,-30.9,0,10,.2,11.8);
  for(const s of sides){
    f.box(shell,35,-18,s*6,10,26,.22);
    for(let i=0;i<5;i++)l.box(cream,31.4+1.89*i,-14.6,s*5.86,.92,.27,.12);
    f.rod(brass,[31,-16,s*5.5],[40,-16,s*5.5],.25);
  }
  // Close the pool at the actual shoreline. A full-height box here
  // would cut across the outer lane one turn below the slipway.
  const sill=sample(dock+10).y-.38;
  f.box(ink,39.9,(sill-30.8)/2,0,.2,30.8+sill,11.8);
  for(const s of sides)f.box(ink,39.9,(sill+waterline)/2,5.46*s,.2,waterline-sill,.94);
  let shore;
  for(let j=3;j<28;j++){
    const a=sample(dock+j),b=sample(dock+j+1);
    if(a.y<=waterline&&b.y>waterline)shore=a.x+(waterline-a.y)/(b.y-a.y);
    const p=(q,z,h=0)=>[q.x,q.y+h,z];
    quad(f,shell,p(a,-5),p(b,-5),p(b,5),p(a,5));
    quad(f,ink,p(a,-5,-.71),p(b,-5,-.71),p(b,5,-.71),p(a,5,-.71));
    for(const s of sides){
      quad(f,steel,p(a,5*s),p(b,5*s),p(b,5*s,-.71),p(a,5*s,-.71));
      if(a.x>=40&&a.y<waterline){
        const z=s*5;
        const end=b.y>waterline?[shore,waterline,z]:p(b,z);
        quad(f,ink,p(a,z),end,[end[0],waterline,z],[a.x,waterline,z]);
      }
      quad(l,j%4===0?mint:cream,p(a,4.4*s,.035),p(b,4.4*s,.035),p(b,4.7*s,.035),p(a,4.7*s,.035));
      if(j%3===0)f.rod(red,p(a,s*4.86),p(a,s*4.86,1),.1);
    }
  }
  finish(f,l);
  const water=new T.Mesh(new T.PlaneGeometry(shore-30,11.8),new T.ShaderMaterial({
    uniforms:{time:{value:0}},side:T.DoubleSide,transparent:true,depthWrite:false,
    vertexShader:`varying vec2 p;varying float depth;
      void main(){
        p=position.xy-vec2(${(shore-30)/2},0.);
        vec4 eye=modelViewMatrix*vec4(position,1.);
        depth=-eye.z;
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`varying vec2 p;varying float depth;uniform float time;
      void main(){
        if(p.x>${40-shore} && abs(p.y)>5.)discard;
        float w=sin(p.x*5.+time*2.+sin(p.y*3.))+sin(p.y*7.-time*3.+cos(p.x*2.));
        float foam=min(1.,smoothstep(1.4,2.,w)+.9*smoothstep(-.64,-.24,p.x+.17*w));
        float lens=smoothstep(0.,1.65,abs(cameraPosition.y-(${hatch.y+waterline})));
        float alpha=(.39+.28*foam)*smoothstep(.45,5.4,depth)*mix(.18,1.,lens);
        gl_FragColor=vec4(mix(vec3(.01,.43,.58),vec3(.56,1.,.94),foam),alpha);
        #include <colorspace_fragment>
      }`
  }));
  water.rotation.x=-PI/2;water.position.set((30+shore)/2,waterline,0);root.add(water);
  return t=>water.material.uniforms.time.value=t;
}

function* spiral(root){
  let f=new Figure(root),l=new Figure(root);
  // A ribbon with shared cross-sections. The same curve sets the grade
  // for the wheels, including the level joints on both landings.
  function section(s){
    const {x,y,z,yaw}=sample(s);
    return (w,h=0)=>[x+w*cos(yaw),y+h,z+w*sin(yaw)];
  }
  function span(s,t,i){
    const a=section(s),b=section(t);
    const stripe=(g,c,u,v,h)=>quad(g,c,a(u,h),b(u,h),b(v,h),a(v,h));
    stripe(f,0x304963,-5,5,0);
    stripe(f,ink,-5,5,-.71);
    if(i%3===0)stripe(l,cream,-.087,.087,.028);
    for(const side of sides){
      const w=side*5;
      quad(f,red,a(w),b(w),b(w,-.71),a(w,-.71));
      stripe(f,i%4<2?cream:red,w*.91,w,.025);
      stripe(l,amber,w*.85,w*.875,.027);
      const h=side*4.92;
      if(i%2===0)f.rod(steel,a(h),a(h,1.28),.086,.086,5);
      quad(f,ink,a(h,.21),a(h,.49),b(h,.49),b(h,.21));
      quad(l,mint,a(h,.49),a(h,.58),b(h,.58),b(h,.49));
      quad(f,ink,a(h,.58),a(h,.62),b(h,.62),b(h,.58));
      f.rod(brass,a(h,1.23),b(h,1.23),.084,.084,5);
    }
  }
  for(let i=0;i<3;i++)span(dry+i*2,dry+(i+1)*2,i);
  for(let i=0;i<120;i++){
    if(i%30===0&&i){
      finish(f,l);yield;
      f=new Figure(root);l=new Figure(root);
    }
    const step=(landing-coil)/120;
    span(coil+i*step,coil+(i+1)*step,i);
    if(i%8===0){
      const a=section(coil+i*step);
      f.rod(steel,a(9.4,-4),a(-2,-.57),.31,.27);
      f.rod(ink,a(9.4,-.67),a(-4.8,-.67),.31);
    }
  }
  for(let i=0;i<15;i++)span(landing+i*2,landing+(i+1)*2,i);
  finish(f,l);yield;
  f=new Figure(root);l=new Figure(root);
  // The shaft is sealed except for the two offset portals.
  f.box(ink,64,-30,39.5,49,55,1);f.box(ink,64,-30,-9.5,49,55,1);
  f.box(ink,88.5,-30,15,1,55,48);
  f.box(night,64,-2.5,15,49,1,49);f.box(night,64,-57,15,49,1,49);
  const west=(y1,y2,z1,z2)=>f.box(ink,39.8,(y1+y2)/2,(z1+z2)/2,.4,y2-y1,z2-z1);
  west(-57,-3,-9,-5.9);west(-57,-3,5.9,24.7);west(-57,-3,35.3,39);
  west(-5,-3,-5.9,5.9);west(-57,-30.8,-5.9,5.9);
  west(-41,-3,24.7,35.3);west(-57,deck,24.7,35.3);
  for(let i=0;i<4;i++)for(let j=-3;j<=3;j++){
    const a=i*PI/2,x=64+23.36*cos(a)+6.9*j*sin(a),z=15+23.36*sin(a)-6.9*j*cos(a);
    if(i===2&&Math.abs(j)===2)continue;
    f.rod(shell,[x,-56,z],[x,-3,z],.79,.79,8);
    for(let k=0;k<5;k++){
      const y=-54+10.6*k;
      l.rod(k===0?amber:mint,[x,y,z],[x,y+6.8,z],.835,.835,8);
    }
  }
  const drum=(g,c,y,h,r,u=r)=>g.rod(c,[64,y,15],[64,y+h,15],r,u,32);
  drum(f,teal,-56,53,5.15);
  for(let j=0;j<6;j++){
    const y=-56+9*j;
    drum(f,shell,y,1.42,7,6.6);drum(f,brass,y+1.44,.38,6.58);
    drum(l,mint,y+1.89,.28,6.3);drum(f,ink,y+2.17,1.29,6.31,5.2);
    drum(l,0x39d4dc,y+3.62,4.78,5.3);
    for(let i=0;i<16;i++){
      const a=tau*i/16,x=64+5.52*cos(a),z=15+5.52*sin(a);
      f.rod(teal,[x,y+2.44,z],[x,y+9,z],.285,.285,6);
    }
  }
  // Flood doors and the short throat to the switchboard gallery.
  f.box(shell,37,-41,30,6.3,.44,11.1);
  for(const s of sides)f.box(shell,37,-47,s*5.46+30,6.3,12,.35);
  for(const x of [34.5,37,39.5]){
    for(const s of sides)l.box(amber,x,-47,30+s*5.12,.27,11.7,.15);
    l.box(cream,x,-41.33,30,.27,.17,10.3);
  }
  finish(f,l);
}

// Draw to a tiny scissor on the real framebuffer before the normal scene
// clear. This warms the same colour-space programs and uploads textures
// without allocating another framebuffer or reading pixels back to JS.
function prime(renderer,scene,camera){
  const box=renderer.getScissor(new T.Vector4()),test=renderer.getScissorTest();
  try{
    renderer.setScissor(0,0,4,4);renderer.setScissorTest(true);
    renderer.render(scene,camera);
  }finally{
    renderer.setScissor(box);renderer.setScissorTest(test);
  }
}

export function underground(tube,surface){
  const scene=new T.Scene(),root=new T.Group(),factory=new T.Group();
  scene.add(root,tube.clone());root.position.copy(tube.position);root.add(factory);
  const {lights}=surface;
  const key=new T.DirectionalLight(),fill=new T.HemisphereLight(),rim=new T.DirectionalLight();
  const position=new T.Vector3(5,10,4).normalize();
  const ivory=new T.Color(0xffedd9),sky=new T.Color(0xc3edff),bounce=new T.Color(0xfbb6a0);
  rim.position.copy(lights.rim.position);
  scene.add(key,fill,rim);
  const fog=scene.fog=new T.FogExp2(0x0a243f,.014);
  scene.background=fog.color;
  const wet=new T.Color(0x08778e),air=new T.Color(0x121b39),sea=new T.Color(0x2587ac);
  const flow=siphon(root);
  const preview=new T.PerspectiveCamera(95,2.6,.1,125);
  function pack(group){
    if(mobile)group.traverse(o=>{if(o.isMesh)packSurface(o.geometry);});
  }
  pack(root);
  const build=spiral(factory);
  let ready=false,room,assemble,started=false,last=-1,urgent=false;
  function prepare(renderer,t,s){
    if(!started){
      started=true;
      preview.position.copy(root.position).add(new T.Vector3(22,-25,0));
      preview.lookAt(hatch.x+38,hatch.y-22,hatch.z);
      if(s<17){prime(renderer,scene,preview);return;}
    }
    if(!ready){
      if(s<17)return;
      do{ready=build.next().done;}while(!ready&&s>36);
      if(!ready)return;
      pack(factory);
      if(s<36){
        preview.position.set(hatch.x+44,hatch.y-21,hatch.z);
        preview.lookAt(hatch.x+64,hatch.y-26,hatch.z+15);
        factory.visible=true;
        prime(renderer,scene,preview);
      }
    }
    if(room||s<dry)return;
    urgent=s>landing-54;
    if(!urgent&&t-last<.21)return;
    last=t;
    if(!assemble){
      preview.position.set(hall.x+29,hall.y+6,hall.z);
      preview.lookAt(hall.x,hall.y+6,hall.z);
      assemble=operations(scene,surface,group=>{
        pack(group);
        if(urgent)return;
        group.visible=true;
        try{prime(renderer,scene,preview);}finally{group.visible=false;}
      });
    }
    do{
      const step=assemble.next();
      if(step.done)room=step.value;
    }while(!room&&urgent);
  }
  return {prepare,render(renderer,camera,t,car,shadow,s){
    if(car.parent!==scene)scene.add(car,shadow);
    // Follow the lens, not the car. They can cross the pool several
    // metres apart, in the opposite order on the return journey.
    const depth=camera.position.y-hatch.y-waterline;
    const water=s<dock-9?1:s>dry+3?0:1-T.MathUtils.smootherstep(depth,-3.7,3.7);
    const inside=T.MathUtils.smootherstep(s,33,54);
    key.position.subVectors(lights.key.position,lights.key.target.position).normalize().lerp(position,inside);
    key.color.copy(lights.key.color).lerp(ivory,inside);
    key.intensity=T.MathUtils.lerp(lights.key.intensity,1.85,inside);
    fill.color.copy(lights.fill.color).lerp(sky,inside);
    fill.groundColor.copy(lights.fill.groundColor).lerp(bounce,inside);
    fill.intensity=T.MathUtils.lerp(lights.fill.intensity,1.87,inside);
    rim.color.copy(lights.rim.color);rim.intensity=lights.rim.intensity*(1-inside);
    fog.color.copy(air).lerp(wet,water).lerp(sea,1-inside);
    fog.density=T.MathUtils.lerp(.0108,.008+water*.037,inside);
    flow(t);factory.visible=ready&&s>36;
    room?.update(t,s>landing-45,camera);
    renderer.render(scene,camera);
  }};
}
