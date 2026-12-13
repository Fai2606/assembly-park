import * as T from '../vendor/three.module.min.js';
import { Figure } from './menagerie.js?v=31.4';
import { circusAnimal } from './control-room.js?v=31.4';
import { displayFeed } from './feeds.js?v=32.1';
import { mobile } from './mobile.js?v=31';
import { hall, stations } from './passage.js?v=32';

const {sin,cos,PI}=Math, tau=PI*2, sides=[-1,1];
const black=0x0a1930,ink=0x182e46,blue=0x345777,steel=0x7c9aa5,ivory=0xffefc5,
  teal=0x23878b,orange=0xe65b2f,ruby=0xc3312c,gold=0xffbb42,mint=0x73ffdf;
const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
function group(parent,x,y,z,turn=0){
  const g=new T.Group();g.position.set(x,y,z);g.rotation.y=turn;parent.add(g);return g;
}
function finish(body,lights){
  body.finish();lights.finish().children.at(-1).material=lit;
}
function panel(parent,x,y,z,w,h,material){
  const screen=new T.Mesh(new T.PlaneGeometry(w,h),material);
  screen.position.set(x,y,z);parent.add(screen);return screen;
}
function legend(parent,text,x,y,z,w,h){
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=64;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#0b2136';ctx.fillRect(0,0,512,64);
  ctx.fillStyle='#ffdb8b';ctx.font='bold 45px monospace';ctx.textAlign='center';
  ctx.fillText(text,256,47,475);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  panel(parent,x,y,z,w,h,new T.MeshBasicMaterial({map}));
}

function television(parent,channel,surface,id,x,y,z,yaw,w){
  const g=group(parent,x,y,z,yaw),f=new Figure(g),l=new Figure(g);
  const h=w*9/16;
  f.block(orange,0,0,-.55,w+2.72,h+2.67,2.85,.105);
  f.block(ivory,0,0,.61,w+1.76,h+1.65,.93,.104);
  f.block(black,0,0,1.04,w+.83,h+.8,.58,.108);
  for(let i=-5;i<=5;i++)f.box(ink,i*.38,-h/2-1,.89,.23,.25,.055);
  l.box(mint,w*.415,-h/2-1,.89,1.11,.18,.11);
  legend(g,id,-w*.255,h/2+1.04,.917,4.4,.53);
  finish(f,l);
  const {map,update}=displayFeed(channel,surface);
  const phosphor=new T.ShaderMaterial({
    uniforms:{feed:{value:map}},
    vertexShader:`varying vec2 v;
      void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;uniform sampler2D feed;
      void main(){
        vec2 p=v*2.-1.;
        float edge=length(max(abs(p)-vec2(.87,.8),0.)/vec2(.13,.2));
        if(edge>1.)discard;
        vec3 c=texture2D(feed,v+.015*p*(1.-p*p)).rgb;
        c=mix(c,dot(c,vec3(.29,.59,.12))*vec3(.38,1.,.93),.22);
        c=(.91*c+vec3(.002,.012,.022))*(1.-.18*dot(p,p));
        c*=.95+.05*cos(v.y*586.);
        if(abs(p.x)>.81&&abs(p.y)>.72&&
          ((abs(abs(p.x)-.9)<.008&&abs(p.y)<.86)||(abs(abs(p.y)-.85)<.012&&abs(p.x)<.9)))c=vec3(.8,1.,.94);
        if(length((p-vec2(-.74,.75))*vec2(1.78,1.))<.048)c=vec3(1.,.075,.028);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  });
  const screen=panel(g,0,0,1.35,w,h,phosphor);
  screen.updateWorldMatrix(true,false);
  return {screen,update};
}

function gallery(room){
  const f=new Figure(room),l=new Figure(room);
  f.box(0x2c4860,0,-.42,0,56,.84,60);
  f.box(black,0,20.45,0,56,.89,60);
  const walls=[[-5.3,30],[-13,30],[-27,16],[-27,-16],[-17,-26],[17,-26],[27,-16],[27,16],[13,30],[5.3,30]];
  for(let i=1;i<walls.length;i++){
    const [x,z]=walls[i-1],[u,v]=walls[i],w=Math.hypot(u-x,v-z);
    const p=(t,y)=>[x+(u-x)*t,y,z+(v-z)*t];
    let prev=0;
    for(const [y,c] of [[1.1,ink],[1.43,gold],[4.38,teal],[4.78,ivory],[15.4,blue],[17.3,ink],[18,orange],[20,black]]){
      f.tri(c,p(0,prev),p(1,prev),p(1,y));f.tri(c,p(0,prev),p(1,y),p(0,y));prev=y;
    }
    const n=Math.ceil(w/6);
    for(let j=0;j<n;j++){
      f.rod(steel,p(j/n,0),p(j/n,20),.49,.49,8);
      f.rod(ink,p(j/n,0),p(j/n,2),.59,.59,8);
      l.rod(mint,p(j/n,15.96),p(j/n,17),.523,.523,8);
      f.rod(orange,p(j/n,18.4),p((j+1)/n,18.4),.25);
      l.rod(ivory,p((j+.09)/n,16.48),p((j+.91)/n,16.48),.128);
    }
  }
  // The portal frames the lit ramp on the way back up.
  f.box(blue,0,16,30,10.62,8,.72);
  f.box(orange,0,12.34,29.52,11.5,1.17,.7);
  legend(room,'01 / ASCENT',0,12.36,29.12,6.6,.87);
  room.children.at(-1).rotation.y=PI;
  for(const s of sides){
    f.box(orange,5.62*s,6,29.74,.62,12,.9);
    for(let j=0;j<5;j++)l.box(gold,5.62*s,.95+2.4*j,29.25,.28,1.04,.12);
    for(let k=0;k<4;k++){
      f.rod(k%2?gold:teal,[s*(6.8+k*.66),2,29.37],[s*(6.8+k*.66),17,29.37],.21);
    }
  }
  // Inlaid safety lanes, a segmented compass rose and a stepped light well.
  const ring=(g,c,y,r,w)=>{
    const point=(i,a)=>[a*sin(tau*i/64),y,a*cos(tau*i/64)];
    for(let j=0;j<64;j++){
      g.tri(c,point(j,r),point(j+1,r),point(j,r+w));
      g.tri(c,point(j+1,r),point(j+1,r+w),point(j,r+w));
    }
  };
  for(const r of [6.4,6.66,21.77,22.1])ring(f,r>20?steel:gold,.018,r,.095);
  for(let j=0;j<32;j++){
    const a=j*tau/32;
    const p=(r,d)=>[r*sin(a+d),.025,r*cos(a+d)];
    f.tri(j%4?steel:orange,p(6.16,-.023),p(6.16,.023),p(j%4?5.66:4.67,0));
  }
  for(const s of sides){
    for(let i=0;i<8;i++)f.box(ivory,s*4.15,.016,8.33+i*2.84,.18,.021,1.52);
    for(let j=0;j<6;j++)f.box(blue,0,.009,26.2+j*.53,6.68,.015,.22);
  }
  for(const [y,r,h,c] of [[19.38,18,.61,blue],[18.92,15,.48,ink],[18.39,9,.55,teal],[17.94,5,.47,orange]]){
    f.rod(c,[0,y,0],[0,y+h,0],r,r+.33,48);
    ring(l,ivory,y-.015,r-.74,.58);
  }
  l.rod(mint,[0,17.67,0],[0,18,0],3.42,3.94,32);
  for(let i=0;i<16;i++){
    const a=i*PI/8;
    f.rod(blue,[Math.sin(a)*17,19.54,Math.cos(a)*17],[Math.sin(a)*28,19,Math.cos(a)*28],.24);
  }
  finish(f,l);
}

// The traffic lights, needles and strip charts share a small texture.
function instruments(){
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;
  const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=false;map.minFilter=T.LinearFilter;
  const material=new T.MeshBasicMaterial({map});
  let last=-1;
  return {material,update(t){
    if(t-last<.105)return;
    last=t;
    ctx.fillStyle='#062736';ctx.fillRect(0,0,512,128);
    ctx.fillStyle='#124653';
    for(let i=0;i<32;i++)ctx.fillRect(i*16,0,1,128);
    for(let i=0;i<8;i++)ctx.fillRect(0,i*16,512,1);
    for(let j=0;j<2;j++){
      ctx.strokeStyle=j?'#ffc356':'#57ffdc';ctx.lineWidth=3;ctx.beginPath();
      for(let i=0;i<236;i++){
        const a=i*.061+t*3;
        ctx.lineTo(i+7,35+59*j+18*sin(a+j*2)*sin(i*.031+j+t));
      }
      ctx.stroke();
    }
    for(let i=0;i<16;i++)for(let j=0;j<8;j++){
      ctx.fillStyle=4+3.9*cos(t*2+i*.81)>j?(j>5?'#ff7745':'#b5fadc'):'#225465';
      ctx.fillRect(257+i*16,112-j*15,12,10);
    }
    map.needsUpdate=true;
  }};
}

function consoleBank(charts){
  const desk=new T.Group(),f=new Figure(desk),l=new Figure(desk);
  const point=i=>[4.15*sin(i*tau/24),.038,2.56*cos(i*tau/24)];
  for(let i=0;i<24;i++)f.tri(0x1a334b,[0,.038,0],point(i),point(i+1));
  f.block(ink,0,.95,1.19,6.81,1.86,1.59,.21);
  f.block(orange,0,1.54,1.2,7.21,.66,1.91,.16);
  f.block(ivory,0,1.84,1.19,7.32,.15,1.94,.11);
  f.block(blue,0,1.964,1.19,7.3,.133,1.8,.1);
  f.block(ink,0,2.311,1.87,6.62,.77,.462,.19);
  for(const s of sides){
    for(let i=0;i<6;i++){
      const x=(1.62+i*.248)*s;
      for(let k=0;k<3;k++){
        f.box(black,x,2.046,.54+.35*k,.224,.084,.32);
        l.box([ivory,mint,gold,ruby][(i+k)%4],x,2.104,.54+.35*k,.164,.077,.219);
      }
    }
    for(let j=0;j<3;j++){
      const x=(1.53+j*.644)*s;
      f.rod(steel,[x,2.37,1.68],[x,2.37,1.59],.275,.27,12);
      l.rod(ivory,[x,2.37,1.59],[x,2.37,1.566],.221,.221,12);
      f.rod(black,[x,2.305,1.55],[x+.14*cos(j*2),2.486,1.55],.034,.018);
    }
    f.box(black,s*.969,2.047,.62,.41,.086,.574);
    for(let j=0;j<3;j++)l.box(j===1?gold:mint,s*(2.2+.24*j),1.55,2.172,.129,.22,.04);
    for(let j=0;j<11;j++)f.box(steel,s*(.38+.139*j),.77,1.995,.064,.62,.056);
  }
  finish(f,l);
  panel(desk,0,2.348,1.623,2.22,.561,charts).rotation.y=PI;
  return desk;
}

function tapeBank(charts){
  const rack=new T.Group();
  const f=new Figure(rack),l=new Figure(rack);
  f.block(ivory,0,6,0,5.68,11.51,1.64,.12);
  f.box(ink,0,7.66,.83,5.1,6.7,.14);
  f.box(orange,0,3.94,.84,5.28,.6,.13);
  panel(rack,0,5.57,.93,4.51,1.125,charts);
  for(const s of sides){
    for(let j=0;j<9;j++)f.box(blue,1.28*s,1.14+.247*j,.87,1.93,.132,.14);
  }
  for(let j=-4;j<=4;j++)l.box(j%2?mint:gold,.49*j,6.79,.99,.31,.22,.088);
  finish(f,l);
  return rack;
}

// Stamp the static parts at every station. Only the reel transforms
// change while the machines run, so all twenty can share one draw.
function repeat(room,model,placements){
  const matrix=new T.Matrix4();
  for(const part of model.children){
    const batch=new T.InstancedMesh(part.geometry,part.material,placements.length);
    part.updateMatrix();
    placements.forEach((pose,i)=>batch.setMatrixAt(i,matrix.multiplyMatrices(pose,part.matrix)));
    room.add(batch);
  }
}
function tapeWall(room,charts){
  const racks=[],reels=[];
  for(const s of sides)for(let j=-2;j<=2;j++){
    const pose=new T.Matrix4().makeRotationY(-s*PI/2).setPosition(s*25.62,0,j*6.08);
    racks.push(pose);
    for(const side of sides)reels.push(pose.clone().multiply(new T.Matrix4().makeTranslation(1.21*side,8.68,.965)));
  }
  repeat(room,tapeBank(charts),racks);
  const wheel=new Figure(new T.Group());
  wheel.rod(steel,[0,0,0],[0,0,.21],1.1,1.1,20);
  wheel.rod(black,[0,0,.19],[0,0,.25],.79,.79,20);
  for(let j=0;j<3;j++)wheel.rod(ivory,[0,0,.28],[.85*sin(j*tau/3),.85*cos(j*tau/3),.28],.106);
  wheel.rod(orange,[0,0,.29],[0,0,.41],.223);
  const part=wheel.finish().children[0],matrix=new T.Matrix4();
  const batch=new T.InstancedMesh(part.geometry,part.material,reels.length);
  batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
  room.add(batch);
  function rotate(t){
    reels.forEach((pose,i)=>batch.setMatrixAt(i,matrix.makeRotationZ(t*(i%2?1.05:1.63)).premultiply(pose)));
    batch.instanceMatrix.needsUpdate=true;
  }
  rotate(0);
  return rotate;
}

// Each yield gives the driver a frame between build jobs. The warm-up
// passes upload small groups of buffers while the room is out of sight.
export function* operations(scene,surface,warm){
  const room=group(scene,hall.x,hall.y,hall.z,PI/2);
  room.name='Assembly Park · sublevel operations';
  room.visible=false;
  gallery(room);
  yield;
  const feeds=[];
  const tvs=[
    ['01  MIDWAY',0,9,-23.12,0,19],
    ['02  SUNWHEEL',-17.83,9,-19.7,.67,11],
    ['03  CANOPY',17.83,9,-19.7,-.67,11]
  ];
  for(const [i,args] of tvs.entries()){
    feeds.push(television(room,i,surface,...args));
    yield;
  }
  warm(room);
  yield;
  const charts=instruments(),jobs=[tapeWall(room,charts.material)];
  charts.update(0);
  yield;
  const posts=stations.map(([x,z,angle],i)=>group(room,x,0,z,PI-angle+(i<3?PI:0)));
  for(const post of posts)post.updateMatrix();
  repeat(room,consoleBank(charts.material),posts.map(post=>post.matrix));
  yield;
  warm(room);
  yield;
  for(const [i,post] of posts.entries()){
    const kind=stations[i][3];
    const actor=group(post,0,0,-.97);actor.scale.setScalar(1.56);
    const work=circusAnimal(actor,kind,i%2);
    const handles=sides.map(s=>{
      const pivot=group(post,s*.962,2.11,.588),lever=new Figure(pivot);
      lever.rod(steel,[0,0,0],[0,.468,0],.067);
      lever.block(ruby,0,.479,0,.38,.27,.33,.51);
      lever.finish();return pivot;
    });
    jobs.push(t=>{
      const beat=t*(.71+i*.058)+i*1.76;
      work(beat);
      for(let k=0;k<2;k++)handles[k].rotation.x=-.3-.27*sin(beat*4.1+k*2.53);
    });
    yield;
  }
  warm(room);
  const frustum=new T.Frustum(),matrix=new T.Matrix4();
  let next=0,index=0;
  return {update(time,visible,view){
    room.visible=visible;
    if(!visible)return;
    for(const job of jobs)job(time);
    charts.update(time);
    // Stagger low-resolution exposures and skip displays behind the driver.
    if(time<next)return;
    view.updateMatrixWorld();
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse));
    next=time+(mobile?.074:.045);
    for(let i=0;i<feeds.length;i++){
      const feed=feeds[index++%feeds.length];
      if(!frustum.intersectsObject(feed.screen))continue;
      feed.update();
      break;
    }
  }};
}
