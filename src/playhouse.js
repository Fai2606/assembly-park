import {prop} from './prop.js';
import {playNet} from './trails.js?v=43.6';
import {galleries as maze} from './galleries.js?v=54';
import * as T from '../vendor/three.module.min.js';
import {flush,Figure,group,finish,drum,oval,sign,panel,arch,checks,ribbon,coin,floorShade,hose,parasol,
  navy,ink,petrol,sea,foam,red,wine,salmon,cream,lemon,nickel,ivory,bronze,light,sides,sin,cos,PI,tau} from './works.js?v=54';
import {ballPit} from './ball-pit.js?v=45';
import {bridgeStart,bridgeEnd,bridgeHeight,bridgeHalf,pitFront,inner,outer,turn,playTop,playMid,playMouth,entryZ,playHeight,slide} from './routes.js?v=45';
import {ceiling} from './decks.js?v=45';
import {mobile} from './mobile.js?v=43.6';

const butter=0xe7bb74,claret=0x922e3b,coral=0xcc5a46,peacock=0x2d6969,duck=0x89b8ae;
const poolColours=[0xe0a092,0xffdfb7,0xd6ae66,0x559d99,0x9ac2b3,0x993648,0xe15940,0x427180];

// Two stair halls with intermediate loggias. Frames enclose the sides but
// the connecting bridge stays open to the full width of the bear's turn.
function galleries(parent,f,l,s){
  const z=entryZ*s,tint=s<0?claret:peacock;
  for(const [a,b,n] of [[33,40.3,16],[40.3,playMouth,1]]){
    for(let i=0;i<n;i++){
      const w=(b-a)/n,x=a+i*w,h=playHeight(x+w,inner);
      f.box(n===1?tint:i%2?0x963a3c:0xa4433d,x+w/2,h*.5,z,w,h,outer-inner);
      if(n>1){
        f.box(butter,x+.014,h+.009,z,.037,.02,outer-inner-.18);
        for(const d of sides)f.box(ivory,x+w/2,h+.006,z+d*2.39,w,.014,.144);
      }else checks(f,duck,b-a,6.53,x+w/2,z,h+.027,.73);
    }
    for(const d of [inner,outer]){
      const at=(u,y)=>[a+u*(b-a),playHeight(a+u*(b-a),inner)+y,d*s];
      f.rod(tint,at(0,.11),at(1,.11),.158);
      f.rod(cream,at(0,1.16),at(1,1.16),.092);
      f.rod(bronze,at(0,.413),at(1,.413),.033);
      for(let i=0;i<16;i++)f.rod(i%4?bronze:tint,at(i/16,0),at(i/16,1.16),i%4?.031:.072);
    }
  }
  // Porthole panels in the spandrels beneath the corridor.
  for(let j=0;j<4;j++){
    const x=37.02+j*2.912,h=playHeight(x-1.43,inner);
    if(h<1)continue;
    f.box(j%2?duck:tint,x,h/2,(inner-.018)*s,2.851,h-.14,.067);
    for(const [r,d,c] of [[.81,.1,bronze],[.726,.15,ivory],[.617,.19,navy]]){
      f.rod(c,[x,h/2,(inner-.051)*s],[x,h/2,(inner-d)*s],r,r,32);
    }
    if(j>0)for(let i=0;i<10;i++)oval(l,light,x+.685*sin(i*PI/5),h/2+.685*cos(i*PI/5),(inner-.162)*s,.034);
  }
  for(const [x,h,r,t,number] of [[43.33,playMid,3.87,4.83,'01']]){
    const y=h+t;
    parasol(f,x,y,z,r,h===playMid?2.92:2.25,s<0?red:peacock);
    for(let i=0;i<32;i++){
      const p=(k,q,d)=>[x+sin(k*PI/16)*q,y+d,z+cos(k*PI/16)*q];
      f.rod(tint,p(i,r,-.023),p(i+1,r,-.023),.094);
      if(i%2===0)oval(l,0xffeac1,...p(i,r-.15,-.31),.066);
    }
    for(const a of sides)for(const b of sides){
      const u=x+a*2.59,v=z+b*2.62;
      drum(f,tint,u,h,v,.124,t,.101);
      for(const k of [.1,.31,t-.43,t-.27])drum(f,brass,u,h+k,v,.153,.067);
    }
    const g=group(parent,x-2.64,h,z,-PI/2),m=new Figure(g);
    arch(m,[tint],0,1.52,0,2.46,.26,.197,42);
    arch(m,[butter],0,1.52,.081,2.36,.098,.106,42);
    for(const d of sides)m.box(tint,d*2.59,.76,0,.26,1.52,.19);
    m.rod(tint,[0,4.06,.13],[0,4.06,.21],.574);
    m.rod(brass,[0,4.06,.21],[0,4.06,.236],.469);
    m.finish();
    sign(g,number,0,4.07,.25,.702,.501,0,'#78353c','#fff1cd');
  }
  const h=playMid;
  // Cut a narrow portal through the back wall of the pump rooms.
  for(const d of sides){
    const u=z+d*2.645;
    f.block(tint,46.335,h+1.779,u,.14,3.554,1.521);
    drum(f,brass,46.286,h,u-d*.721,.072,3.6);
  }
}
const brass=0xb78450;
function loft(parent,f,l){
  const w=60.86-turn;
  f.box(peacock,turn+w/2,playTop-.225,0,w,.45,2*inner);
  checks(f,0x5f9391,w,2*inner,turn+w/2,0,playTop+.018,.806);
  for(const s of sides){
    f.box(claret,turn-.024,6.4,s*5.013,.25,.423,5.67);
    for(const y of [7.64,6.91]){
      f.rod(butter,[turn,y,s*2.15],[turn,y,s*7.84],.056);
      f.rod(cream,[turn,y,s*inner],[60.86,y,s*inner],.061);
    }
    for(let j=0;j<=12;j++){
      const z=s*(2.21+j*.462);
      f.rod(cream,[turn,6.51,z],[turn,7.64,z],.046);
      drum(f,bronze,turn+j*w/12,6.51,s*inner,.05,1.14);
    }
    f.block(s<0?peacock:claret,60.94,8.56,s*4.86,.197,4.03,5.899);
    f.rod(butter,[60.826,7.04,s*2],[60.826,7.04,s*7.59],.036);
  }
  // The gantry is a separate belvedere above the mouth of the chute.
  const g=group(parent,turn,playTop,0,-PI/2),m=new Figure(g);
  arch(m,[claret,claret,cream,cream],0,1.56,0,2.03,.39,.386,40);
  arch(m,[brass],0,1.56,.211,2.37,.049,.042,46);
  for(const s of sides)drum(m,claret,2.235*s,0,0,.178,1.575);
  m.finish();
  for(let i=0;i<3;i++)for(const d of sides){
    const u=turn+.94+i*.762;
    const p=(a,b)=>[u+a,playTop+.066,d*b];
    l.tri(0xffe3a9,p(0,0),p(.44,.947),p(.704,.947));
    l.tri(0xffe3a9,p(0,0),p(.704,.947),p(.264,0));
  }
  sign(parent,'T H E    S O F T    L A N D I N G',60.811,11.128,0,14.2,1.14,-PI/2,'#762f3a','#ffedc6');
  for(const s of sides){
    for(const v of [3.38,6.88]){
      const z=v*s;
      drum(f,brass,57.5,11.34,z,.031,ceiling-11.34);
      oval(l,0xffebc8,57.5,11.17,z,.298);
    }
  }
  parasol(f,55.18,11.44,0,3.84,1.72,claret);
}
function flume(f,l){
  const at=(t,w,y)=>{
    const [x,h,z]=slide(t),[a,,b]=slide(t-.001),[c,,d]=slide(t+.001),u=b-d,v=c-a;
    const n=w/Math.hypot(u,v);
    return [x+u*n,h+y,z+v*n];
  };
  const rail=(t,s)=>at(t,s*1.786,1.194);
  // A parabolic lip with a wide flat centre so all four paws meet it.
  const profile=[[-1.786,1.196],[-1.753,.797],[-1.603,.397],[-1.376,.127],[-1.071,.02],
    [0,0],[1.071,.02],[1.376,.127],[1.603,.397],[1.753,.797],[1.786,1.196]];
  const steps=80;
  for(let i=0;i<steps;i++){
    const t=i/steps,k=(i+1)/steps;
    for(let j=0;j<profile.length-1;j++){
      const p=at(t,...profile[j]),q=at(t,...profile[j+1]),u=at(k,...profile[j]),v=at(k,...profile[j+1]);
      const c=j===0||j===9?claret:j===1||j===8?0xb63735:j===2||j===7?coral:j===3||j===6?butter:ivory;
      f.tri(c,p,u,q);f.tri(c,q,u,v);
    }
  }
  for(const d of sides){
    hose(f,[claret,claret,claret,cream,cream],.144,Array.from({length:41},(_,i)=>rail(i/40,d)),70);
    for(const t of [0,1])oval(f,claret,...rail(t,d),.146);
  }
  for(const t of [.19,.42,.625,.823]){
    const [x,h,z]=slide(t);
    // The collar follows the slope of the trough. Horizontal caps used to
    // break through on the downhill side, especially at the second pier.
    const [a,b,c]=slide(t-.005),[u,v,w]=slide(t+.005);
    const slope=(v-b)/Math.hypot(u-a,w-c);
    const collar=(width,dy)=>Array.from({length:20},(_,j)=>{
      const dx=width*cos(j*PI/10),dz=width*sin(j*PI/10);
      return [x+dx,h+dy+slope*(dx*(u-a)+dz*(w-c))/Math.hypot(u-a,w-c),z+dz];
    });
    const foot=collar(.382,-.234).map(([a,,b])=>[a,0,b]);
    f.join(petrol,foot,collar(.382,-.31));
    f.join(brass,collar(.382,-.31),collar(.635,-.16));
    f.join(0x6a4432,collar(.635,-.16),collar(.646,-.128));
  }
  for(const s of sides){
    // A padded plinth closes off the space under the high end of the slide.
    const v=2.36*s;
    f.block(claret,49.8,.615,v,7.194,1.23,.359);
    f.rod(cream,[46.3,1.23,v],[53.26,1.23,v],.132);
  }
  f.block(claret,46.27,.63,0,.283,1.26,4.66);
}
function bridge(f,l){
  // The same arch supports paws, planks, nosings and both continuous rails.
  const p=(i,w,h=0)=>{
    const x=bridgeStart+(bridgeEnd-bridgeStart)*i/32;
    return [x,bridgeHeight(x)+h,w];
  };
  const section=(i,z,w,h,d)=>[p(i,z,h),p(i,w,h),p(i,w,d),p(i,z,d)];
  for(let i=0;i<32;i++){
    const strip=(c,z,w,h,d)=>f.join(c,section(i,z,w,h,d),section(i+1,z,w,h,d));
    strip(i%2?0x397c78:0x367673,-bridgeHalf,bridgeHalf,.008,-.205);
    for(const s of sides){
      strip(cream,1.21*s,1.27*s,.023,.006);
      strip(i%4<2?cream:claret,1.38*s,1.65*s,.023,.006);
      strip(peacock,s*1.71,s*1.95,.156,-.22);
      const w=s*bridgeHalf;
      for(const h of [.52,.84,1.21])f.rod(h===1.21?butter:claret,p(i,w,h),p(i+1,w,h),h===1.21?.091:.044);
      if(i%4===0)for(const j of i===28?[28,32]:[i]){
        f.rod(peacock,p(j,w,.05),p(j,w,1.24),.076);
        oval(f,bronze,...p(j,w,1.2),.11);
        if(j%8===0)oval(l,light,...p(j,w,1.32),.105);
      }
    }
  }
}
function pool(parent,f,l){
  bridge(f,l);
  const back=47.83,mid=(pitFront+back)/2,length=back-pitFront;
  f.block(0x285258,mid,.101,0,length,.216,14.54);
  for(const s of sides){
    f.block(peacock,mid,.63,s*7.25,length,1.25,.47,.092);
    f.rod(peacock,[pitFront,1.22,s*7.25],[back,1.22,s*7.25],.243);
    for(const x of [pitFront,back]){
      const gap=x===pitFront?bridgeHalf:2.4;
      const n=10,step=(7.25-gap)/n;
      for(let i=0;i<n;i++){
        const a=gap+i*step;
        f.rod(i%2?cream:coral,[x,1.22,s*a],[x,1.22,s*(a+step)],.262);
      }
      f.block(claret,x,.604,s*(7.25+gap)/2,.514,1.202,7.25-gap,.085);
      for(const a of [gap,7.25])oval(f,cream,x,1.22,s*a,.266);
      for(const h of [.32,.84])f.rod(coral,[x-.26,h,s*gap],[x-.26,h,s*7.25],.037);
    }
  }
  const {balls,update}=ballPit(mobile),matrix=new T.Matrix4();
  const batch=new T.InstancedMesh(new T.SphereGeometry(1,mobile?9:12,mobile?6:8),
    new T.MeshPhongMaterial({shininess:22,specular:0x484039}),balls.length);
  batch.instanceMatrix.setUsage(T.DynamicDrawUsage);batch.frustumCulled=false;parent.add(batch);
  balls.forEach((b,i)=>batch.setColorAt(i,new T.Color(poolColours[b.tint])));
  let last=null;
  return (t,x,z,y,rotation)=>{
    const dt=last===null?1/60:Math.max(0,t-last);last=t;
    if(!update(dt,x,z,y,rotation?.y??0))return;
    for(let i=0;i<balls.length;i++){
      const b=balls[i];
      batch.setMatrixAt(i,matrix.makeScale(b.r,b.r,b.r).setPosition(b.x,b.y,b.z));
    }
    batch.instanceMatrix.needsUpdate=true;
  };
}
// Each loggia has its own working instrument. Crossing its threshold
// raises the pressure on the corresponding ball return.
function pumpRoom(parent,s){
  const redSide=s<0,c=redSide?claret:peacock;
  const g=group(parent,43.34,playMid,14.53*s,redSide?0:PI);
  const m=new Figure(g),lit=new Figure(g);
  m.block(c,0,1.863,0,6.01,3.73,.281,.134);
  m.block(brass,0,2.34,.142,5.72,2.43,.09,.187);
  m.block(0x183d43,0,2.34,.19,5.603,2.31,.082,.214);
  const vanes=[];
  for(let j=-4;j<=4;j++){
    const x=j*.591;
    m.box(cream,x,.691,.165,.501,.069,.062);
    if(redSide){
      const h=.68+1.193*(1-Math.abs(j)/5);
      drum(m,brass,x,1.311,.431,.191,h,.198,18);
      drum(m,cream,x,1.18+h,.431,.211,.09,.21);
      m.box(ink,x,1.26+h,.624,.177,.048,.041);
      const bar=group(g,x,1.41,.647),glow=new Figure(bar);
      drum(glow,j%2?0xffb388:light,0,0,0,.069,h-.28);
      finish(new Figure(bar),glow);vanes.push(bar);
    }else if(j%3===0){
      const spindle=group(g,x,2.34,.291),fin=new Figure(spindle);
      m.rod(cream,[x,2.34,.22],[x,2.34,.289],.841);
      for(let i=0;i<12;i++){
        const p=k=>[.781*cos(k*PI/6),.781*sin(k*PI/6),.077];
        fin.tri(i%2?0xa0453d:0xe1c197,[0,0,.011],p(i),p(i+1));
      }
      fin.rod(brass,[0,0,0],[0,0,.123],.131);
      fin.finish();vanes.push(spindle);
    }
  }
  const frame=new Figure(parent);
  const x0=60.816,v=s*4.975;
  for(const [r,d,col] of [[1.467,0,brass],[1.372,.049,cream],[1.257,.099,navy]])
    frame.rod(col,[x0,8.907,v],[x0-d-.05,8.907,v],r);
  for(let j=0;j<20;j++){
    const a=j*PI/10;
    oval(frame,ivory,x0-.16,8.907+1.101*sin(a),v+1.101*cos(a),.051);
  }
  frame.rod(cream,[x0-.19,8.907,v],[x0-.19,9.547,v+s*.41],.062,.019);
  oval(frame,coral,x0-.21,8.907,v,.108);frame.finish();
  finish(m,lit);
  // The intake, spiral and outlet all share the same centreline. The
  // short descending leg disappears into the balls at the near edge.
  const conduit=prop(parent,'Ball lift'),f=new Figure(conduit);
  const x=47.96,z=s*5.14;
  drum(f,peacock,x,0,z,1.19,.91,1.09);
  drum(f,brass,x,.91,z,1.12,.114);
  drum(f,c,x,1,z,.55,6.47,.51);
  drum(f,bronze,x,7.32,z,.52,.44,1.12);
  for(let i=0;i<4;i++)drum(f,i%2?ivory:c,x,7.76+i*.237,z,1.12,.234);
  oval(f,c,x,8.715,z,1.117,.819,1.118,22,10,0);
  drum(f,brass,x,9.512,z,.052,ceiling-9.512);
  const path=[];
  for(let k=0;k<=54;k++){
    const a=k*PI/9;path.push(new T.Vector3(x-.978*cos(a),.69+k*.12,z+.978*s*sin(a)));
  }
  path.push(new T.Vector3(46.1,8.27,z),new T.Vector3(44.06,8.36,z),new T.Vector3(42.18,7.74,z),
    new T.Vector3(41.16,6.02,z),new T.Vector3(41.16,4.88,z));
  const arc=new T.CatmullRomCurve3(path);arc.arcLengthDivisions=420;
  const count=126,frames=arc.computeFrenetFrames(count,false);
  const point=(i,a)=>arc.getPointAt(i/count).addScaledVector(frames.normals[i],.338*sin(a))
    .addScaledVector(frames.binormals[i],.338*cos(a)).toArray();
  for(let i=0;i<3;i++)hose(f,[i?butter:cream],.039,Array.from({length:count+1},(_,j)=>point(j,i*tau/3)),count);
  for(let j=0;j<=count;j+=7)for(let k=0;k<10;k++)f.rod(bronze,point(j,k*PI/5),point(j,(k+1)*PI/5),.041);
  drum(f,c,41.16,4.63,z,.837,.554,.403);
  drum(f,brass,41.16,4.61,z,.849,.073);
  drum(f,navy,41.16,4.59,z,.727,.026);
  const feed=new T.InstancedMesh(new T.SphereGeometry(.279,14,10),new T.MeshPhongMaterial({shininess:26}),22);
  feed.frustumCulled=false;feed.instanceMatrix.setUsage(T.DynamicDrawUsage);
  f.finish();
  conduit.add(feed);const matrix=new T.Matrix4(),p=new T.Vector3();
  for(let j=0;j<feed.count;j++)feed.setColorAt(j,new T.Color(poolColours[(j+3)%8]));
  let phase=0,last=0;
  return (t,u,v)=>{
    const near=Math.max(0,1-Math.hypot(u-43.3,v-11*s)*.155);
    phase+=Math.min(.08,Math.max(0,t-last))*(.058+.151*near);last=t;
    for(let i=0;i<feed.count;i++){
      const k=(phase+i/feed.count)%1;
      if(k<.921)arc.getPointAt(k/.921,p);
      else p.set(41.16,4.88-4.66*((k-.921)/.079)**2,z);
      feed.setMatrixAt(i,matrix.makeTranslation(p.x,p.y,p.z));
    }
    feed.instanceMatrix.needsUpdate=true;
    vanes.forEach((m,i)=>{
      if(redSide)m.scale.y=.3+(.46+.238*near)*(.5+.5*cos(phase*62.83+i));
      else m.rotation.z=phase*27*(i%2?1:-1);
    });
  };
}
export function* playhouse(parent,f,l){
  checks(f,0x507886,56,31,61,0,.017,1.28);
  yield* maze(playNet,parent,f,l,true);
  for(const s of sides){galleries(parent,f,l,s);yield;}
  loft(parent,f,l);yield;flume(f,l);yield;
  flush(f,l);yield;
  floorShade(parent,.038,[[40.44,0,7.81,8.47,.46],[40.8,-10,10,4.81,.43],[40.8,10,10,4.81,.43]]);
  const pumps=[];
  for(const s of sides){pumps.push(pumpRoom(parent,s));yield;}
  const splash=pool(parent,f,l);yield;
  return (t,x,z,y,rotation)=>{
    for(const pump of pumps)pump(t,x,z);
    splash(t,x,z,y,rotation);
  };
}
