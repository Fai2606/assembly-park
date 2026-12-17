import * as T from '../vendor/three.module.min.js';
import { roof } from './decks.js?v=45';
import { concourse } from './concourse.js?v=54';
import { Figure,flush,oval,hose,drum,arch,sign,floorShade } from './works.js?v=54';
import {rotunda} from './rotunda.js?v=57';
import {receiving} from './arrivals.js?v=54';
import { switchboard } from './performers.js?v=54';
import { displayFeed } from './feeds.js?v=32.1';
import { mobile } from './mobile.js?v=43.6';
import { aperture,hall,stations } from './passage.js?v=45';

const {sin,cos,PI}=Math, tau=PI*2, sides=[-1,1];
const black=0x0a1930,ink=0x182e46,blue=0x3e6176,steel=0x7c9aa5,ivory=0xf6edd8,
  teal=0x23878b,orange=0xc53733,ruby=0xa82435,gold=0xe1a23e,mint=0x73ffdf;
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
  g.name='Monitor '+id;
  const h=w*9/16;
  const rim=0x9b3a3b,brass=0xc89b61;
  const base=y-h/2-1.335;
  const cabinet=w<10?2.07:2.85;
  f.block(rim,0,0,.875-cabinet/2,w+2.72,h+2.67,cabinet,.142);
  f.block(brass,0,0,.761,w+2.33,h+2.18,.293,.096);
  f.block(ivory,0,0,.856,w+2.18,h+2,.211,.133);
  f.block(steel,0,0,.926,w+1.16,h+1.09,.314,.09);
  f.block(black,0,0,1.04,w+.83,h+.8,.58,.122);
  for(const s of sides){
    const a=s*(w/2+.819);
    for(let j=0;j<15;j++)f.box(blue,a,(j-7)*.221,.988,.317,.072,.064);
    for(const k of sides){
      const p=k*(h/2+.68);
      f.rod(brass,[a,p,.929],[a,p,1.006],.074);
      f.rod(black,[a-.04,p,1.011],[a+.04,p,1.011],.012);
    }
    // Both small displays stand on paired, ventilated pedestals.
    const dx=w*.363*s;
    f.block(ink,dx,-y+base/2,-.347,w*.218,base,1.91,.082);
    f.block(steel,dx,-y+.118,-.351,w*.26,.225,2.31);
    for(let j=0;j<7&&j*.283<base-.567;j++)f.box(steel,dx,-y+.424+j*.283,.624,w*.172,.066,.044);
    for(let j=0;j<3;j++){
      const u=dx+j*.27*s,v=-h/2-.673;
      f.rod(ink,[u,v,.964],[u,v,1.059],.098);
      l.rod([mint,gold,ivory][j],[u,v,1.063],[u,v,1.08],.059);
    }
  }
  for(let i=-7;i<=7;i++)f.box(ink,i*.245,-h/2-.663,.982,.126,.174,.041);
  legend(g,id,-w*.223,h/2+.678,.973,3.769,.461);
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

// A single continuous terrazzo pour with fine expansion joints and brass
// bands. Small chips are painted into the mip chain instead of loose meshes.
function terrazzo(room){
  const canvas=document.createElement('canvas'),scale=mobile?18:32;
  canvas.width=54*scale;canvas.height=56*scale;
  const ctx=canvas.getContext('2d');ctx.scale(scale,scale);ctx.translate(27,26);
  ctx.beginPath();ctx.moveTo(-13,30);
  for(const [x,z] of [[-27,16],[-17,16],[-17,-16],[-27,-16],[-17,-26],[17,-26],[27,-16],
    [17,-16],[17,16],[27,16],[13,30]])ctx.lineTo(x,z);
  ctx.closePath();ctx.clip();
  ctx.fillStyle='#48716c';ctx.fillRect(-27,-26,54,56);
  const stroke=(c,width)=>{ctx.strokeStyle=c;ctx.lineWidth=width;ctx.stroke();};
  for(let i=-7;i<=7;i++){
    ctx.beginPath();ctx.moveTo(-27,4*i);ctx.lineTo(27,4*i);
    ctx.moveTo(4*i,-26);ctx.lineTo(4*i,30);stroke('#385b58',.036);
  }
  ctx.beginPath();ctx.arc(0,0,8.17,0,tau);ctx.fillStyle='#365f61';ctx.fill();
  stroke('#275357',.56);stroke('#d5b783',.064);
  for(const s of sides){
    ctx.beginPath();ctx.moveTo(s*16,-14.3);ctx.lineTo(s*21,-16.7);
    ctx.lineTo(s*14.25,-23.45);ctx.lineTo(s*-14.25,-23.45);stroke('#2c514f',.83);stroke('#b88065',.504);
    ctx.beginPath();ctx.moveTo(s*16.81,14.74);ctx.lineTo(s*14.66,14.74);
    ctx.bezierCurveTo(s*10.24,14.74,s*9.73,11.34,s*9.73,8.31);
    ctx.lineTo(s*9.73,7.66);stroke('#2a504c',.692);stroke('#cbaf78',.102);
    ctx.beginPath();ctx.moveTo(s*12.56,29.76);ctx.lineTo(s*24.7,17.69);
    stroke('#2b504f',2.53);stroke('#b77362',1.98);stroke('#e6c89e',.07);
    for(let i=0;i<11;i++){
      ctx.save();ctx.translate(s*(12.91+i*1.114),29.34-i*1.106);ctx.rotate(PI/4);
      ctx.fillStyle='#eacda4';ctx.fillRect(-.261,-.261,.522,.522);ctx.restore();
    }
  }
  for(const z of [14.77,24.86]){
    ctx.beginPath();ctx.moveTo(-10.01,z);ctx.lineTo(10.01,z);stroke('#244c4c',.449);stroke('#d9bc83',.046);
  }
  let seed=137;const rand=()=>((seed=seed*48271%2147483647)/2147483647);
  const tile=document.createElement('canvas');
  tile.width=tile.height=10*scale;
  const chips=tile.getContext('2d');
  for(const c of ['#173b3d40','#2b414338','#c4cac62e','#fff5d52a']){
    chips.fillStyle=c;
    for(let i=0;i<414;i++){
      const d=(.021+.059*rand())*scale;
      chips.fillRect(tile.width*rand(),tile.height*rand(),d,d*.72);
    }
  }
  ctx.resetTransform();ctx.fillStyle=ctx.createPattern(tile,'repeat');
  ctx.fillRect(0,0,canvas.width,canvas.height);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const floor=panel(room,0,.004,2,54,56,new T.MeshLambertMaterial({map,alphaTest:.6}));
  floor.rotation.x=-PI/2;
}
function* gallery(room){
  terrazzo(room);yield;
  const f=new Figure(room),l=new Figure(room);
  f.box(0x476969,0,-.42,0,34,.84,32);
  for(const s of sides)f.box(0x476969,0,-.42,s*23,56,.84,14);
  const lift=roof-37.9;
  // Solid ceiling around the two retracting shutter leaves.
  for(const s of sides){
    f.box(black,s*16.25,roof+.45,0,22.5,.89,60);
    f.box(black,0,roof+.45,s*17.5,10,.89,25);
  }
  const rim=(i,inside)=>{
    const x=sin(tau*i/64),z=cos(tau*i/64);
    const r=inside?4.69:5/Math.max(Math.abs(x),Math.abs(z));
    return [x*r,roof,z*r];
  };
  for(let i=0;i<64;i++){
    f.tri(black,rim(i,1),rim(i+1,1),rim(i));
    f.tri(black,rim(i+1,1),rim(i+1),rim(i));
  }
  const walls=[[-6.9,30],[-13,30],[-27,16],[-27,-16],[-17,-26],[17,-26],[27,-16],[27,16],[13,30],[6.9,30]];
  for(let i=1;i<walls.length;i++){
    const [x,z]=walls[i-1],[u,v]=walls[i],w=Math.hypot(u-x,v-z);
    if(x===u&&Math.abs(x)===27)continue;
    const p=(t,y)=>[x+(u-x)*t,y,z+(v-z)*t];
    let prev=0;
    for(const [y,c] of [[.6,ink],[.68,gold],[3.73,0x285956],[3.9,ivory],[14.18,0xd2998b],[14.48,0x69343a],[15.6,0x245451],[23,0xbc897c],[26,0x285956],[32,ink],[32.22,gold],[39.4,0x487575],[42.6,0x285956],[42.88,ivory],[roof-1.2,0x3c6563],[roof+.1,ink]]){
      f.tri(c,p(0,prev),p(1,prev),p(1,y));f.tri(c,p(0,prev),p(1,y),p(0,y));prev=y;
    }
    // Ivory vaults fold down into the wall between the banks of equipment.
    const n=Math.ceil(w/6);
    for(let j=0;j<n;j++){
      const rib=(height,depth,span)=>{
        const x=p(j/n,height);
        const length=Math.hypot(x[0],x[2]);
        const at=(a,b)=>{
          const u=x[0]*(1-a/length)-b*x[2]/length,v=x[2]*(1-a/length)+b*x[0]/length;
          return [u,height,Math.abs(u)<16.92?v:Math.sign(x[2])*Math.max(16.39,Math.abs(v))];
        };
        return [at(depth,-span),at(depth,span),at(.02,span),at(.02,-span)];
      };
      // Wainscot, mouldings, fluted pilasters and backlit fan panels.
      const inward=[(z-v)/w,0,(u-x)/w];
      const at=(a,y,d)=>{const q=p((j+a)/n,y);return [q[0]+d*inward[0],y,q[2]+d*inward[2]];};
      for(const [y,h] of [[.95,3.36],[4.48,13.52],[16.26,22.53]]){
        for(let k=0;k<2;k++){
          const a=.119+k*.026,b=1-a,dy=k*.132,c=k?0xf1c8a3:0x915b4c;
          for(const t of [a,b])f.rod(c,at(t,y+dy,.042),at(t,h-dy,.042),.032);
          for(const t of [y+dy,h-dy])f.rod(c,at(a,t,.042),at(b,t,.042),.032);
        }
      }
      for(let k=0;k<4;k++)f.rod(0x995548,at(.22+.19*k,.66,.031),at(.22+.19*k,3.6,.031),.021);
      // The end of the brass moulding must stop shy of the adjoining wing.
      const start=Math.abs(z)===16?.059:0,end=Math.abs(v)===16?.941:1;
      for(const y of [3.91,13.99,14.16,15.34])f.rod(0xba9253,at(start,y,.12),at(end,y,.12),.062);
      for(const a of [.46,.5,.54]){
        const h=a===.5?1.87:1.31;
        l.rod(0xffe8c3,at(a,8.9-h,.222),at(a,8.9+h,.222),.065);
        f.rod(0xb98756,at(a,8.9-h-.32,.11),at(a,8.9+h+.32,.11),.084);
      }
      // The two centre bays form one clear opening for the atrium dial.
      if(z===-26&&v===z&&2*j===n)continue;
      let prev=rib(0,.38,.29);
      for(const [h,d,s] of [[12,.38,.29],[14,.76,.32],[16,1.67,.4],[18,1.79,.46],[24,2.86,.6],[roof-6,3.9,.69],[roof,5.3,.89]]){
        const next=rib(h,d,s);
        f.join(ivory,prev,next);prev=next;
      }
      l.rod(ivory,p((j+.1)/n,14.55),p((j+.9)/n,14.55),.106,.106,6);
    }
    if(f.xyz.length>30000)flush(f,l);
    yield;
  }
  floorShade(room,.042,[[-18.45,23.1,4.75,2.13,.5,.785],[18.45,23.1,4.75,2.13,.5,-.785],
    [-10,-9.6,4.2,2.86],[0,-9.6,4.2,2.86],[10,-9.6,4.2,2.86]]);
  // Two chequered lanes under the oval of the overhead light well.
  const ring=(g,c,y,r,w)=>{
    const point=(i,a)=>[a*sin(tau*i/64),y,a*cos(tau*i/64)];
    for(let j=0;j<64;j++){
      g.tri(c,point(j,r),point(j+1,r),point(j,r+w));
      g.tri(c,point(j+1,r),point(j+1,r+w),point(j,r+w));
    }
  };
  for(const r of [6.4,7.59])ring(f,ivory,.018,r,.086);
  for(let j=0;j<48;j++){
    const p=(k,r)=>[r*sin(k*tau/48),.019,r*cos(k*tau/48)];
    for(let u=0;u<2;u++){
      const a=6.5+u*.54,b=a+.54,c=(j+u)%2?teal:ivory;
      f.tri(c,p(j,a),p(j+1,a),p(j,b));f.tri(c,p(j,b),p(j+1,b),p(j+1,a));
    }
  }
  for(const [y,r,h,c] of [[28.17,17,.63,blue],[27.69,15,.48,ink],[27.14,9,.55,teal],[26.67,5,.47,orange]]){
    const y0=y+9.12+lift;
    ring(f,c,y0,4.68,r-4.68);
    ring(l,ivory,y0-.015,r-.269,.152);
    for(const radius of [4.68,r]){
      const circle=h=>Array.from({length:64},(_,i)=>[radius*sin(tau*i/64),h,radius*cos(tau*i/64)]);
      f.join(c,circle(y0),circle(y0+h));
    }
  }
  ring(l,mint,35.76+lift,4.71,.107);
  // Separate cables cross in projection at different heights.
  for(const s of sides){
    const path=new T.CatmullRomCurve3([[-17,27+s*.5,-9*s],[-14,26.38+s*.5,5*s],
      [-9,25.67+s*1.1,12*s],[0,24.65+s,8*s],[8,25.67+s*1.1,8*s],[10,26+s*.5,-9*s],[14,26.38+s*.5,-5*s],[17,27+s*.5,9*s]].map(([x,y,z])=>new T.Vector3(x,y+9.12+lift,z)));
    const steps=48,frame=path.computeFrenetFrames(steps,false);
    let prev;
    for(let k=0;k<=steps;k++){
      const centre=path.getPointAt(k/steps),points=Array.from({length:8},(_,j)=>
        centre.clone().addScaledVector(frame.normals[k],.39*cos(j*PI/4)).addScaledVector(frame.binormals[k],.39*sin(j*PI/4)).toArray());
      if(prev)f.join(k%2?ivory:s>0?orange:teal,prev,points);
      prev=points;
    }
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
  // Scooped waist, lacquer fascia, rolled edge. Keep the middle clear for
  // the muzzle and keep all the taller gauges out at the two wings.
  const ring=(w,d,y)=>Array.from({length:28},(_,j)=>{
    const a=j*tau/28,e=q=>Math.sign(q)*Math.sqrt(Math.abs(q));
    const x=e(sin(a));
    return [x*w,y,1.43+d*e(cos(a))-.37*x*x];
  });
  let prev=ring(3.06,.62,0);
  for(const [w,d,y,c] of [[3.1,.61,.16,black],[3.32,.71,.23,steel],[3.47,.75,1.38,orange],
    [3.59,.8,1.47,ruby],[3.65,.84,1.55,ivory],[3.65,.84,1.656,ivory],[3.56,.8,1.702,ink]]){
    const next=ring(w,d,y);
    f.join(c,prev,next);prev=next;
  }
  for(let k=0;k<28;k++)f.tri(ink,[0,1.702,1.41],prev[k],prev[(k+1)%28]);
  for(const s of sides){
    for(let i=0;i<6;i++){
      const x=(1.62+i*.248)*s;
      for(let k=0;k<3;k++)l.box([ivory,mint,gold,ruby][(i+k)%4],x,1.744,.76+.224*k,.176,.082,.146);
    }
    const x=s*2.26;
    // Two sloping instruments sit outboard of the animal's switch.
    // Both faces use the same phosphor sheet as the bank of tape recorders.
    const shell=(width,h,z,dy)=>[x+width,1.715+h,z+dy*h];
    const face=(width,y,z)=>shell(width,y,z,-.28);
    const rim=(w,lo,hi,z)=>[face(-w,lo,z),face(w,lo,z),face(w,hi,z),face(-w,hi,z)];
    const lip=rim(.846,0,.922,1.939),back=rim(.808,.03,.894,1.455);
    f.join(steel,back,lip);
    for(const [plate,c] of [[lip,ivory],[back,teal]]){
      f.tri(c,plate[0],plate[1],plate[2]);f.tri(c,plate[2],plate[3],plate[0]);
    }
    const sx=x-.253*s;
    f.block(ink,sx,2.197,1.825,1.048,.756,.291,.32);
    const screen=panel(desk,sx,2.186,1.979,.887,.591,charts);
    const uv=screen.geometry.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setX(i,.484*uv.getX(i)+(s>0?.505:.006));
    for(const u of [-.489,.489])f.box(steel,sx+u,2.203,1.956,.044,.619,.053);
    for(let k=0;k<3;k++){
      const v=.221+k*.244,point=z=>face(s*.524,v,z);
      f.rod(steel,point(1.926),point(1.979),.112,.113,10);
      f.rod(k===2?orange:ink,point(1.976),point(2.044),.088,.079,10);
      l.rod(k===1?mint:gold,face(s*.717,v,1.927),face(s*.717,v,1.991),.031,.031,7);
      const g=s*(1.743+.456*k);
      f.rod(ink,[g,2.287,1.487],[g,2.287,1.216],.188,.189,14);
      l.rod(ivory,[g,2.287,1.214],[g,2.287,1.197],.154,.154,14);
      f.rod(black,[g,2.201,1.182],[g+.082*cos(k*2),2.365,1.182],.017,.009,4);
    }
    // Steel handles and drawer reveals face the aisle.
    for(let k=0;k<3;k++){
      const y=.456+k*.311;
      f.box(ruby,s*.811,y,2.079,1.478,.035,.128);
      f.rod(ivory,[s*.41,y+.09,2.115],[s*1.21,y+.09,2.115],.034,.034,6);
    }
    const lever=s*3.18;
    f.rod(steel,[lever,1.71,1.13],[lever,2.11,1.01],.036,.036,6);
    f.rod(orange,[lever,2.023,1.038],[lever,2.204,.989],.092,.092,8);
  }
  f.block(black,0,1.837,1.72,2.472,.404,.354);
  finish(f,l);
  panel(desk,0,1.838,1.535,2.242,.329,charts).rotation.y=PI;
  return desk;
}

// Fit the awning in rack coordinates. Its back is flat, clear of the
// chamfered wall. All curved ribs terminate on the front half of the hoop.
function recorderAwning(f,l){
  const y=12.39,z=.13,r=3.28,height=2.29,brass=0xb87a48;
  const panels=11,steps=6,n=panels*steps;
  const p=(i,j,dy=0,dr=0)=>{
    const a=PI*(i/n-.5),b=j*PI/16,rho=(r+dr)*sin(b);
    return [rho*sin(a),y+height*cos(b)+dy,z+rho*cos(a)];
  };
  // Fabric gores over curved brass stays, with a rolled scalloped valance.
  for(let i=0;i<n;i++){
    const c=Math.floor(i/steps)%2?ivory:ruby;
    for(let j=0;j<8;j++){
      const a=p(i,j),b=p(i+1,j),d=p(i,j+1),e=p(i+1,j+1);
      f.tri(c,a,d,e);if(j)f.tri(c,a,e,b);
      if(i%steps===0)f.rod(brass,p(i,j,-.043,-.033),p(i,j+1,-.043,-.033),.031,.031,6);
    }
    const hem=k=>p(k,8,-.12-.246*sin(PI*(k%steps)/steps));
    f.tri(c,p(i,8),p(i+1,8),hem(i));f.tri(c,hem(i),hem(i+1),p(i+1,8));
    f.rod(brass,hem(i),hem(i+1),.032,.032,6);
    f.rod(brass,p(i,8,0,-.043),p(i+1,8,0,-.043),.062,.062,6);
    if(i%steps===3)oval(l,0xffda96,...p(i,8,-.096,-.112),.067);
  }
  for(const s of sides){
    const k=s<0?0:n;
    for(let j=0;j<8;j++){
      f.tri(0x793036,[0,y,z],p(k,j),p(k,j+1));
      f.rod(brass,p(k,j),p(k,j+1),.053);
    }
    f.rod(brass,[0,y,z],p(k,8),.086);
    f.rod(brass,[s*2.25,11.43,.52],p(s<0?12:n-12,8,-.018,-.064),.062);
    drum(f,teal,s*2.25,11.44,z,.121,.96);
  }
  oval(f,brass,0,y+height,z,.135);
}

// The brass feed head, idlers and two VU meters sit on a slanted console
// below the twin spools. A narrow raised paper tape threads all five rollers.
function tapeBank(charts){
  const rack=new T.Group(),f=new Figure(rack),l=new Figure(rack);
  recorderAwning(f,l);
  const shell=0xc7c2a8,brass=0xc89655,oxblood=0x752e32,glass=0x204244;
  f.block(glass,0,.215,0,5.46,.42,1.62,.19);
  f.block(oxblood,0,5.93,0,5.58,11.07,1.51,.112);
  f.block(shell,0,5.95,.654,5.26,10.72,.53,.12);
  f.block(glass,0,7.83,.9,4.92,6.44,.183,.073);
  for(const s of sides){
    f.box(brass,2.708*s,5.847,.751,.044,10.41,.054);
    for(const y of [.78,2.64,4.36,7.32,10.93])oval(f,steel,2.524*s,y,.928,.041);
    for(const k of [-1,1]){
      const x=s*1.188+k*.558;
      f.block(black,x,1.804,.939,.999,2.24,.106);
      for(let i=0;i<19;i++)f.box(steel,x,.89+i*.102,1.014,.913,.043,.083);
    }
    f.block(oxblood,s*1.176,3.737,.97,2.232,1.107,.175);
    for(let j=0;j<6;j++){
      const x=s*(.319+j*.34);
      f.rod(black,[x,3.538,1.05],[x,3.538,1.141],.121);
      f.rod(j===0?orange:steel,[x,3.538,1.14],[x,3.538,1.246],.091);
      l.box([0xffaf64,ivory,mint][j%3],x,3.975,1.077,.243,.112,.047);
    }
    for(const [x,y,r] of [[2.002,7.06,.207],[1.156,6.738,.166],[.601,6.91,.127]]){
      f.rod(brass,[x*s,y,.96],[x*s,y,1.194],r,r,16);
      f.rod(steel,[x*s,y,1.194],[x*s,y,1.23],r*.66);
      f.rod(black,[x*s,y,1.23],[x*s,y,1.263],r*.31);
    }
    for(const [x,y,u,v] of [[2.06,8.5,2.206,7.024],[2.206,7.024,1.17,6.565],[1.17,6.565,.617,7.046],[.617,7.046,.01,7.046]])
      f.rod(0xde8644,[s*x,y,1.081],[s*u,v,1.081],.039);
    f.box(brass,s*2.242,5.319,1.057,.036,1.115,.143);
    for(let i=0;i<9;i++)f.box(shell,s*2.321,4.861+i*.115,1.041,.131,.021,.06);
  }
  f.block(black,0,5.35,1.012,4.325,1.309,.116);
  panel(rack,0,5.35,1.079,4.107,1.047,charts);
  f.block(shell,0,6.788,1.075,.736,.441,.256);
  f.box(black,0,6.786,1.217,.59,.206,.05);
  for(let i=-2;i<=2;i++)l.box(ivory,i*.112,6.786,1.251,.034,.119,.021);
  sign(rack,'M A G N E T I C     /     R E C O R D E R',0,10.411,1.021,4.279,.677,0,'#204244','#f8dfb8');
  for(const s of sides){
    hose(f,[steel],.052,[[s*2.561,.85,1],[s*2.561,.98,1.241],[s*2.561,2.751,1.241],[s*2.561,2.88,1]],12);
    for(let i=0;i<3;i++)drum(f,i===1?steel:brass,s*(1.76+i*.217),11.422,0,.066,.726);
  }
  finish(f,l);return rack;
}

// Stamp the static parts at every station. Only the reel transforms
// change while the machines run, so the four wheels share one draw.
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
  for(const s of sides){
    const pose=new T.Matrix4().makeRotationY(-s*PI*.75).setPosition(s*18.45,0,23.1);
    racks.push(pose);
    for(const side of sides)reels.push(pose.clone().multiply(new T.Matrix4().makeTranslation(1.17*side,8.59,1.013)));
  }
  repeat(room,tapeBank(charts),racks);
  const wheel=new Figure(new T.Group());
  const rotor=(c,r,a,b)=>wheel.rod(c,[0,0,a],[0,0,b],r,r,48);
  rotor(steel,1.096,0,.09);rotor(black,1.037,.09,.127);
  rotor(0x603635,.938,.127,.196);rotor(0x362021,.766,.196,.218);
  rotor(steel,.418,.217,.271);rotor(black,.279,.271,.312);rotor(0xb89256,.177,.312,.346);
  for(let j=0;j<6;j++){
    const u=j*PI/3,pt=(a,r,h)=>[r*sin(u+a),r*cos(u+a),h];
    for(let k=0;k<12;k++){
      const p=i=>[pt(i*PI/36,.982,.224),pt(i*PI/36,1.108,.224),pt(i*PI/36,1.108,.278),pt(i*PI/36,.982,.278)];
      wheel.join(ivory,p(k),p(k+1));
    }
    const arm=(r,w)=>[pt(-w,r,.224),pt(w,r,.224),pt(w,r,.269),pt(-w,r,.269)];
    wheel.join(ivory,arm(.36,.325),arm(1.039,.098));
    wheel.rod(black,pt(0,.321,.272),pt(0,.321,.294),.038);
    wheel.rod(orange,pt(0,.781,.271),pt(0,.781,.283),.046);
  }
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
  const lock=group(scene,hall.x,hall.y,hall.z,PI/2);
  lock.name='Motor pool';lock.visible=false;
  const gate=yield* receiving(lock);
  const frustum=new T.Frustum(),matrix=new T.Matrix4();
  const portal=new T.Frustum(),eye=new T.Matrix4(),hidden=[];
  // On approach the moving opening is much smaller than the screen.
  // Cull only meshes entirely outside the view through both jambs.
  function throughDoor(view,distance){
    const {x,y,z}=view.position,d=x-hall.x-36;
    if(d<=.3)return;
    const w=7.22*aperture(distance)+.24,u=hall.z-z,v=y-hall.y;
    matrix.makePerspective(-w-u,w-u,10.86-v,-v-.15,d,d+140);
    eye.makeRotationY(PI/2).setPosition(view.position).invert();
    portal.setFromProjectionMatrix(matrix.multiply(eye));
    room.updateMatrixWorld();
    room.traverseVisible(o=>{
      if(o.isMesh&&o.frustumCulled&&!portal.intersectsObject(o)){
        hidden.push(o);o.visible=false;
      }
    });
  }
  // The shutter and the parking bay have their own timeline. A very slow
  // device can show the approach even while balcony work is in progress.
  const control={lock,update(time,visible,view,bear,car,renderer){
    lock.visible=visible;
    const distance=car.position.x-hall.x-36;
    room.visible=visible&&distance<20;
    if(!visible)return;
    view.updateMatrixWorld();
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse));
    if(room.visible)control.animate?.(time,view,bear);
    gate(car.userData.tableAngle||0,distance,renderer,view,frustum,time,room);
    if(room.visible)throughDoor(view,distance);
  },restore(){
    for(const o of hidden)o.visible=true;
    hidden.length=0;
  }};
  yield {control};
  warm(lock);yield;
  yield* gallery(room);warm(room);yield;
  const finale=rotunda(room);
  yield;
  const feeds=[];
  // Entire cabinet, including the bezel and the live picture, stays in
  // the chamfer behind the south wall of each wing (z < -16.34).
  const tvs=[
    ['01  MIDWAY',0,7.04,-23.12,0,18.5],
    ['02  SUNWHEEL',-16.53,7.04,-21.225,.656,8.42],
    ['03  CANOPY',16.53,7.04,-21.225,-.656,8.42]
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
    const work=switchboard(post,kind,i%2?-1:1);
    jobs.push(t=>work(t*(.79+i*.05)+i*1.76));
    yield;
  }
  warm(room);
  const {runDecks,interiors}=yield* concourse(room,warm);
  let next=0,index=0;
  control.animate=(time,view,bear)=>{
    finale(time,bear?.userData.prize,view.position);
    runDecks(time,view,bear,frustum);
    for(const job of jobs)job(time);
    charts.update(time);
    // Stagger low-resolution exposures and skip displays behind the driver.
    if(time<next)return;
    next=time+(mobile?.074:.045);
    for(let i=0;i<feeds.length;i++){
      const feed=feeds[index++%feeds.length];
      if(!frustum.intersectsObject(feed.screen))continue;
      feed.update();
      break;
    }
  };
  yield {lobby:true,room};
  yield* interiors();
  return control;
}
