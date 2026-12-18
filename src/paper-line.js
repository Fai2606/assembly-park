// No. 38. Face the pom-pom line from the lift. The paper goes down the
// left wall, across the sorting bridge and back up the right wall.
import * as T from '../vendor/three.module.min.js';
import {Figure,group,oval,hose,sign,drum,arch} from './scenics.js?v=54';
import {floorShade} from './midway.js?v=32.10';
import {localMaterial} from './rooms.js?v=38';
import {colours} from './paper-hat.js';

const {PI,cos,sin}=Math,{lerp,smoothstep:ease}=T.MathUtils;
const ink=0x152d4e,teal=0x168e89,cream=0xfff5d9,steel=0x42648f,pale=0xbcd2e7,gold=0xffbe35;
const [red,blue,green]=colours,white=new T.Color(cream),dyes=colours.map(c=>new T.Color(c));
const sheet=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
const axle=11.9,centre=-1.57,pitch=1.8,deck=1.079,summit=5.966,end=3*pitch;
const up=new T.Vector3(0,1,0),dir=new T.Vector3(),sides=[-1,1],tau=PI*2;
const H=1.04;
const levels=[0,.32,.69,1];
function paper(parent,printing=false){
  // Separate only the printed boundaries. The centre and all fold lines
  // remain on the same surface throughout stretching and printing.
  const g=new T.BufferGeometry(),idx=[],verts=[],rows=printing?5:1;
  for(let j=0;j<10;j++){
    const first=verts.length;
    for(let a=0;a<=rows;a++)for(let i=0;i<=3;i++){
      const k=first+a*4+i,t=(3*j+i)*PI/15;
      verts.push({x:sin(t),z:cos(t),r:1-a/rows,ink:j%2});
      if(a<rows&&i<3){idx.push(k,k+1,k+4);if(a<rows-1)idx.push(k+1,k+5,k+4);}
    }
  }
  const attr=name=>{
    const buf=new T.BufferAttribute(new Float32Array(verts.length*3),3).setUsage(T.DynamicDrawUsage);
    g.setAttribute(name,buf);return buf;
  };
  g.setIndex(idx);
  const pos=attr('position'),rgb=attr('color'),normal=attr('normal');
  g.boundingSphere=new T.Sphere(new T.Vector3(0,.493,0),.94);
  const cap=new T.Mesh(g,sheet);cap.name='Stretch blank';parent.add(cap);
  let last;
  function shape(u,v,k){
    if(last&&last.u===u&&last.v===v&&last.k===k)return;
    last={u,v,k};
    const r=lerp(.706,.393,u),dy=u*H,c=dyes[k],len=Math.hypot(r,dy);

    for(let i=0;i<verts.length;i++){
      const a=verts[i],t=a.ink*ease(v-a.r,-.105,.105);
      pos.setXYZ(i,r*a.r*a.x,dy*(1-a.r),r*a.r*a.z);
      normal.setXYZ(i,dy*a.x/len,r/len,dy*a.z/len);
      rgb.setXYZ(i,lerp(white.r,c.r,t),lerp(white.g,c.g,t),lerp(white.b,c.b,t));
    }
    pos.needsUpdate=normal.needsUpdate=rgb.needsUpdate=true;
  }
  return {cap,shape};
}

function disc(f,c,x,y,z,r,d,n=20){
  f.rod(c,[x,y,z],[x,y,z+d],r,r,n);
}
function bulbs(f,x,y,z,width,count){
  for(let i=0;i<count;i++)oval(f,cream,x+width*(i/(count-1)-.5),y,z,.052,.052,.044,7,4);
}
function gauge(root,f,x,y,z,r){
  disc(f,ink,x,y,z,r,.156,32);
  disc(f,gold,x,y,z+.15,r*.92,.04,32);
  disc(f,cream,x,y,z+.18,r*.87,.022,32);
  for(let i=-6;i<=6;i++){
    const p=w=>[x+w*r*sin(.336*i),y+w*r*cos(.336*i),z+.211];
    f.rod(i>3?red:ink,p(i%2?.686:.57),p(.785),i%2?.013:.021);
  }
  const n=group(root,x,y,z+.23),a=new Figure(n);
  a.rod(red,[0,-r*.22,0],[0,r*.736,0],r*.097,.011);
  disc(a,ink,0,0,.007,.083,.04,12);a.finish();
  return n;
}
// An enamel base made up of service doors, with a single drive shaft.
function conveyor(root,f,left){
  f.block(ink,0,.464,0,12.88,.9,1.94,.18);
  f.block(left?teal:blue,0,.837,0,12.91,.204,1.967,.09);
  f.box(ink,0,.932,0,12.745,.046,1.74);
  for(let i=-3;i<=3;i++){
    const x=i*pitch;
    f.block(i%2?teal:blue,x,.437,.978,1.69,.613,.102,.18);
    f.block(ink,x,.448,1.032,1.39,.438,.056,.14);
    for(let j=-1;j<=1;j++)f.box(pale,x,.45+j*.111,1.066,.96,.049,.027);
    for(const s of sides)disc(f,gold,x+s*.598,.446,1.058,.054,.029,8);
  }
  f.rod(gold,[-6.31,.813,1.014],[6.31,.813,1.014],.039);
  for(let i=-20;i<=20;i++){
    const x=i*.308;
    if(Math.abs(x+(left?end:-end))<.907)continue; // gap for the fork
    // Only the upper half of a roller is exposed above the cabinet.
    for(let j=0;j<6;j++){
      const p=(k,z)=>[x+.129*cos(k*PI/6),.946+.129*sin(k*PI/6),z];
      f.tri(steel,p(j,-.855),p(j,.878),p(j+1,-.855));
      f.tri(steel,p(j+1,-.855),p(j,.878),p(j+1,.878));
      f.tri(ink,[x,.946,.878],p(j,.878),p(j+1,.878));
    }
  }
  for(const d of sides){
    f.rod(ink,[-6.38,1.013,d*.89],[6.38,1.013,d*.89],.043);
    f.rod(gold,[-6.38,.978,d*.958],[6.38,.978,d*.958],.031);
  }
  floorShade(root,.027,[[0,0,7.64,1.694,.55]]);
}
function title(root,f,label,y,w,c){
  f.block(ink,0,y,-.79,w+.42,1.126,.7,.23);
  f.block(c,0,y,-.41,w+.257,1.02,.155,.26);
  sign(root,label,0,y,-.316,w,.837,0,'#164568','#fff5d9');
  bulbs(f,0,y-.531,-.385,w,17);
  // A little cable of pennants hung under the factory crest.
  for(const s of sides){
    const e=i=>[s*(w*.467+.164*i),y-.572-.22*sin(i*PI/6),-.485];
    for(let i=0;i<6;i++){
      f.rod(gold,e(i),e(i+1),.022);
      const m=e(i+.5);m[1]-=.267;
      f.tri([cream,red,blue][i%3],e(i),e(i+1),m);
    }
  }
}
// A train of three eccentric wheels. Each brass crank ends at a moving
// wrist on the vertical guide, directly above its own suction cup.
function flywheel(root,f,x,y,r,c){
  disc(f,ink,x,y,-1.294,r+.117,.234);
  disc(f,cream,x,y,-1.065,r+.041,.063,32);
  const wheel=group(root,x,y,-.963),a=new Figure(wheel);
  for(let i=0;i<24;i++){
    const p=(j,w,h=0)=>[r*w*sin(PI*j/12),r*w*cos(PI*j/12),h];
    for(const [lo,hi,tint] of [[0,.82,i%2?c:cream],[.82,.947,ink],[.947,1,gold]]){
      a.tri(tint,p(i,lo),p(i,hi),p(i+1,hi));
      if(lo)a.tri(tint,p(i,lo),p(i+1,hi),p(i+1,lo));
    }
    if(i%3===0)disc(a,cream,...p(i,.889),.025,.022,6);
  }
  disc(a,gold,0,0,0,r*.28,.087);disc(a,ink,0,0,.088,r*.147,.038);a.finish();
  return wheel;
}
function press(root,f){
  const pistons=[],gauges=[];
  // A tall central engine, stepped side engines and one steam chest.
  title(root,f,'T H E   P A P E R   P R E S S',7.21,6.29,blue);
  for(const s of sides){
    const x=3.62*s;
    f.block(ink,x,2.81,-1.314,1.53,4.57,.471,.32);
    f.block(blue,x,2.733,-1.05,1.36,4.151,.268,.35);
    gauges.push(gauge(root,f,x,3.827,-.909,.604));
    for(let j=0;j<5;j++)f.box(ink,x,2.42+j*.176,-.893,.934,.076,.078);
    drum(f,teal,x,4.74,-1.296,.638,.49,.53);
    drum(f,gold,x,5.19,-1.296,.571,.114);
    hose(f,[blue,blue,blue,cream],.217,[[x,5.272,-1.296],[x,6.51,-1.296],
      [x,7.824,-1.269],[s*3.058,8.454,-1.269],[s*1.512,8.44,-1.269],[s*.361,7.619,-1.269]],30);
    hose(f,[teal],.168,[[s*3.26,5.078,-1.329],[s*2.847,5.078,-1.329],
      [s*2.618,5.831,-1.329],[s*2.158,6.007,-1.329],[s*1.8,5.089,-1.329]],16);
  }
  for(let i=0;i<3;i++){
    const x=pitch*(1-i),cy=i===1?5.528:4.87,r=i===1?.901:.708;
    f.block(teal,x,2.86,-1.536,1.664,4.706,.471,.19);
    f.block(ink,x,2.524,-1.271,1.43,3.493,.181,.261);
    for(const s of sides){
      const col=x+s*.721;
      f.rod(pale,[col,.972,-.896],[col,cy-.586,-.896],.066);
      for(const y of [1.119,3.288,cy-.774])drum(f,gold,col,y,-.896,.117,.122);
    }
    const wheel=flywheel(root,f,x,cy,r,[blue,red,blue][i]);
    const crown=group(root,x,0,0),a=new Figure(crown);
    drum(a,red,0,.061,0,.261,.216,.113,16);
    drum(a,gold,0,0,0,.18,.073,.257,16);
    drum(a,steel,0,.245,0,.101,.797,.101,12);
    a.block(cream,0,1.05,.201,.734,.198,.56,.22);
    disc(a,ink,0,1.049,.481,.115,.216,12);
    a.finish();
    const bell=group(root,x,0,0),b=new Figure(bell);
    b.upright(([y])=>Math.round(12*y)%2?ink:pale,Array.from({length:13},(_,j)=>{
      const w=j%2?.31:.241;return [j/12,0,w,w];
    }),14,[]);
    b.finish();
    f.block(blue,x,3.878,-.345,1.46,.327,1.401,.172);
    f.block(cream,x,3.723,-.338,1.362,.107,1.27,.137);
    drum(f,gold,x,3.541,0,.347,.166,.438);
    const link=group(root,x,0,.591),l=new Figure(link);
    drum(l,steel,0,0,0,.067,1,.067,8);l.finish();
    const crank=group(root),pin=new Figure(crank);
    disc(pin,ink,0,0,-.953,.097,1.579,10);
    disc(pin,gold,0,0,.626,.112,.072,10);pin.finish();
    pistons.push({x,wheel,link,crank,crown,bell,r,cy});
  }
  return (beat,u)=>{
    for(const [i,p] of pistons.entries()){
      const phase=u-.037*i;
      const pull=ease(phase,.112,.441),free=1-ease(phase,0,.108)+ease(phase,.448,.54);
      const h=lerp(H*lerp(levels[i],levels[i+1],pull),1.153,free)+deck;
      p.crown.position.y=h;
      p.bell.position.y=h+1.147;p.bell.scale.y=3.562-h-1.147;
      const a=(beat+phase)*tau+.52;
      p.wheel.rotation.z=a;
      const dx=-sin(a)*p.r*.516,b=p.cy+cos(a)*p.r*.516;
      p.crank.position.set(p.x+dx,b,0);
      const wrist=h+1.05;
      p.link.position.y=wrist;p.link.scale.y=Math.hypot(dx,b-wrist);
      p.link.rotation.z=-Math.atan2(dx,b-wrist);
    }
    for(let i=0;i<2;i++)gauges[i].rotation.z=1.271-2.54*(ease(u,.02+.071*i,.37)-ease(u,.41,.93));
  };
}
// One colour per vat. Each hat passes all three cabinets, but only
// the five jets fed by its selected colour lower around the crown.
function paint(root,f){
  const booths=[],fans=[],gauges=[];
  title(root,f,'T H E   S T R I P E   W O R K S',7.29,6.72,red);
  const mist=localMaterial(new T.MeshBasicMaterial({transparent:true,opacity:.68,depthWrite:false,side:T.DoubleSide}));
  const spray=group(root),cones=[];
  const jet=new T.ConeGeometry(1,1,7,1,true);
  for(let i=0;i<5;i++){
    const a=(i*4+3)*PI/10;
    const plume=new T.Mesh(jet,mist);spray.add(plume);
    cones.push({a,plume});
  }
  for(const s of sides){
    const x=s*3.604;
    f.block(ink,x,2.763,-1.39,1.667,4.541,.448,.21);
    f.block(teal,x,2.54,-1.11,1.553,4.147,.226,.24);
    gauges.push(gauge(root,f,x,3.819,-.995,.542));
    const fan=group(root,x,2.044,-.793),v=new Figure(fan);
    for(const [r,c,d] of [[.745,steel,.137],[.688,cream,.16],[.599,ink,.19]])disc(f,c,x,2.044,-.997,r,d);
    for(let j=0;j<6;j++){
      const blade=(r,t)=>[r*sin(t+j*PI/3),r*cos(t+j*PI/3),.017];
      v.tri(pale,blade(.066,0),blade(.469,.22),blade(.554,.796));
      v.tri(pale,blade(.066,0),blade(.554,.796),blade(.176,.644));
    }
    disc(v,gold,0,0,.032,.146,.113,10);v.finish();fans.push(fan);
  }
  const pane=localMaterial(new T.MeshLambertMaterial({transparent:true,opacity:.205,depthWrite:false,color:0x9be6f8}));
  for(let k=0;k<3;k++){
    const c=colours[k],x=pitch*(1-k);
    f.block(ink,x,2.471,-1.396,1.749,3.07,.318,.2);
    f.block(c,x,2.31,-1.202,1.522,2.64,.149,.176);
    f.block(ink,x,2.335,-1.094,1.339,2.537,.126,.31);
    for(const s of sides){
      drum(f,pale,x+s*.798,.96,-.349,.063,2.519,.063,10);
      drum(f,gold,x+s*.798,3.145,-.349,.103,.242,.119,10);
    }
    // Glass pear, an enamel funnel and a pulsating column of dye.
    const shape=[[4.01,.21],[4.29,.382],[4.72,.654],[5.095,.739],[5.422,.696],
      [5.743,.569],[6.041,.311],[6.154,.264]];
    const glass=new T.Mesh(new T.LatheGeometry(shape.map(([y,r])=>new T.Vector2(r,y)),20),pane);
    glass.position.set(x,0,-.269);root.add(glass);
    const level=group(root,x,4.178,-.269),dye=new Figure(level);
    dye.upright(c,[[0,0,.22,.22],[.5,0,.57,.57],[.92,0,.674,.674],[1.147,0,.655,.655],[1.191,0,.566,.566]],20);
    dye.finish();
    for(const [y,r,t,cc,rt] of [[3.31,.809,.23,c,.804],[3.539,.807,.074,gold,.807],
      [3.611,.78,.41,c,.299],[3.981,.326,.144,ink,.316],[4.121,.327,.064,gold,.326],
      [6.053,.325,.195,c,.312],[6.24,.33,.074,cream,.33],[6.31,.193,.609,ink,.193]])
      drum(f,cc,x,y,-.269,r,t,rt);
    for(const y of [4.62,5.629]){
      const r=y<5?.624:.672;
      const p=j=>[x+r*cos(j*PI/10),y,-.269+r*sin(j*PI/10)];
      for(let j=0;j<20;j++)f.rod(cream,p(j),p(j+1),.032);
    }
    const port=x===0?-3.998:Math.sign(x)*3.459;
    const high=k===1?8.591:8.067;
    hose(f,[c,c,c,cream],.164,[[x,6.286,-.27],[x,6.57,-1.18],[x,high-.37,-1.396],
      [(x+port)/2,high,-1.396],[port,high-.454,-1.396],
      [port,5.481,-1.123],[port,4.85,-1.256]],32);
    const arm=group(root,x,0,0),a=new Figure(arm);
    const guides=group(root,x,0,0),pins=new Figure(guides);
    for(const s of sides)drum(pins,steel,.625*s,0,0,.044,1,.044,9);
    pins.finish();
    for(let i=0;i<20;i++){
      const p=(j,r,h)=>[r*sin(j*PI/10),h,r*cos(j*PI/10)];
      a.rod(c,p(i,.625,.089),p(i+1,.625,.089),.059);
      if(i%4===3)a.rod(gold,p(i,.636,.092),p(i,.523,0),.083,.037);
    }
    a.finish();booths.push({x,level,arm,guides});
  }
  return (beat,u)=>{
    const active=(1+2*beat)%3;
    const sweep=ease(u,.069,.488);
    const travel=1-ease(u,.001,.078)+ease(u,.502,.615);
    for(const [i,b] of booths.entries()){
      b.arm.position.y=i===active?lerp(deck+H*(1-sweep)+.037,2.784,travel):2.784;
      b.guides.position.y=b.arm.position.y+.11;
      b.guides.scale.y=3.348-b.guides.position.y;
      b.level.scale.y=1+.063*sin((beat+u+i)*tau/3);
    }
    for(const [i,f] of fans.entries()){
      f.rotation.z=(i?1:-1)*(beat+u)*PI;
      gauges[i].rotation.z=1.18-2.2*(ease(u,0,.18)-ease(u,.36,.72))*(.9+.1*cos((beat+u)*tau/3+i));
    }
    const b=booths[active];
    spray.visible=u>.08&&u<.495;mist.color.copy(dyes[active]);
    spray.position.set(b.x,b.arm.position.y,0);
    if(spray.visible)for(const {a,plume} of cones){
      const w=.535-.398*sweep,r=.527-w/2;
      plume.position.set(sin(a)*r,-.021,cos(a)*r);
      plume.quaternion.setFromUnitVectors(up,dir.set(sin(a),.042/w,cos(a)).normalize());
      plume.scale.set(.039+.121*sweep,w,.039+.121*sweep);
    }
  };
}

// A stack of paper cut-outs above the input, with a spring-loaded shoe.
function feed(root,f){
  const x=end;
  f.block(ink,x,2.699,-1.16,1.54,3.977,.522,.25);
  for(const d of sides){
    const x0=x+d*.614;
    f.rod(gold,[x0,1.492,-1.048],[x0,1.492,-.361],.086);
  }
  drum(f,teal,x,1.42,0,.819,.264,.808);
  drum(f,gold,x,1.676,0,.829,.057);
  for(let i=0;i<13;i++)drum(f,cream,x,1.743+.095*i,0,.688,.089,.703);
  drum(f,steel,x,1.386,0,.723,.038,.702);
  for(const d of sides)f.rod(steel,[x+.662*d,3.633,-.253],[x+.662*d,3.633,-1.08],.066);
  for(const s of sides){
    drum(f,steel,x+.756*s,1.717,0,.058,2.061,.058,10);
    drum(f,gold,x+.756*s,3.31,0,.111,.16,.088,10);
  }
  drum(f,blue,x,3.542,0,.852,.254,.822);
  drum(f,cream,x,3.782,0,.82,.084,.804);
  drum(f,blue,x,3.866,0,.806,.626,.176);
  oval(f,gold,x,4.608,0,.16);
  const shoe=group(root,x,0,0),a=new Figure(shoe);
  drum(a,red,0,0,0,.736,.152,.666);
  drum(a,pale,0,.129,0,.202,.518,.205);a.finish();
  return u=>{shoe.position.y=3.178-.204*(ease(u,0,.125)-ease(u,.146,.56));};
}

// The two hoists have an open back so the hats can exit onto the bridge.
function hoist(root,f,s){
  const x=s*end,c=s<0?red:green;
  for(const d of sides){
    for(const z of [-.65,.65]){
      const q=x+.69*d;
      drum(f,steel,q,.94,z,.064,6.34,.064,10);
      for(const y of [1,5.76,6.97])drum(f,gold,q,y,z,.093,.156,.092,10);
    }

  }
  f.block(ink,x,7.283,0,1.859,.301,1.641,.24);
  f.block(cream,x,7.452,0,1.765,.139,1.59,.244);
  arch(f,[cream,c,c],x,7.511,0,.641,.192,1.348,27);
  disc(f,teal,x,7.54,-.639,.642,1.299,28);
  const wheel=group(root,x,7.621,.683),w=new Figure(wheel);
  for(let j=0;j<8;j++)w.rod(gold,[0,0,0],[.472*sin(j*PI/4),.472*cos(j*PI/4),0],.043);
  disc(w,ink,0,0,.01,.198,.092);disc(w,gold,0,0,.09,.103,.058);
  w.finish();
  // Two fork halves slide away from the cone before the empty return.
  // A fixed disk returning on the same axis would cut through the next hat.
  const plate=group(root,x,0,0),a=new Figure(plate);
  const forks=[];
  for(const d of sides){
    a.block(c,0,-.058,.658*d,1.501,.109,.155,.15);
    const fork=group(plate,0,0,.61*d),t=new Figure(fork);fork.name='Fork';
    t.block(ink,0,-.061,-.285*d,1.031,.088,.58,.16);
    for(const edge of sides)t.block(gold,.274*edge,-.019,-.285*d,.116,.038,.578,.12);
    t.finish();forks.push(fork);
  }
  a.finish();
  const lines=group(root,x,0,0),b=new Figure(lines);
  for(const d of sides)drum(b,ink,d*.572,0,.621,.022,1,.022,6);
  b.finish();
  return (u,lift)=>{
    const y=lerp(deck,summit,s<0?lift:1-lift);
    plate.position.y=lines.position.y=y;
    lines.scale.y=7.174-y;
    const open=ease(u,.61,.731)-ease(u,.907,1);
    for(const fork of forks)fork.scale.z=1-.921*open;
    wheel.rotation.z=-s*y*1.64;
  };
}
function track(f,points,n,upper){
  const path=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)));
  const p=new T.Vector3(),v=new T.Vector3();
  let prev;
  for(let i=0;i<=n;i++){
    const u=i/n;
    path.getPointAt(u,p);path.getTangentAt(u,v);
    const offset=(d,y)=>[p.x+d*v.z,p.y+y,p.z-d*v.x];
    // Sweep each continuous rail once, with no discs at internal seams.
    const rings=[-.276,.276,0].map((d,j)=>{
      const r=j===2?.089:.051,y=j===2?-.211:-.052;
      return Array.from({length:8},(_,k)=>offset(d+r*cos(k*PI/4),y+r*sin(k*PI/4)));
    });
    if(prev)for(let j=0;j<3;j++)f.join(j===2?(i%4===1?cream:red):steel,rings[j],prev[j]);
    if(i%2===1)f.rod(gold,offset(-.421,-.141),offset(.421,-.141),.05);
    if(upper&&i%8===4){
      for(const d of sides){
        f.rod(ink,offset(d*.474,-.16),offset(d*.474,1.35),.037);
        f.rod(gold,offset(0,-.189),offset(d*.474,-.16),.053);
      }
      f.rod(teal,offset(-.529,1.32),offset(.529,1.32),.084);
      f.rod(steel,offset(0,1.351),offset(0,10.57-p.y),.033);
    }
    if(!upper&&i%5===1){
      drum(f,teal,p.x,.038,p.z,.101,p.y-.224,.103,12);
      drum(f,ink,p.x,.011,p.z,.291,.118,.231,16);
    }
    prev=rings;
  }
  return path;
}

export function* paperLine(hall){
  const line=group(hall);line.name='Form and stripe';
  const lifts=[];
  let stamp,stretch,stripe;
  for(const s of sides){
    const wall=group(line,s*axle,0,centre,-s*PI/2),f=new Figure(wall);
    conveyor(wall,f,s<0);
    lifts.push(hoist(wall,f,s));
    if(s<0){stamp=feed(wall,f);stretch=press(wall,f);}
    else stripe=paint(wall,f);
    f.finish();
    yield;
  }
  const rail=new Figure(line),start=centre+end,bend=centre-end;
  const bridge=track(rail,[
    [-axle,summit,start+.792],[-11.682,summit,5.561],[-10.441,summit,6.543],
    [-6.37,summit+.248,6.667],[0,summit+.579,6.667],[6.37,summit+.248,6.667],
    [10.441,summit,6.543],[11.682,summit,5.561],[axle,summit,start+.792]
  ],56,true);
  const elbow=track(rail,[
    [axle,deck,bend-.31],[11.71,deck,-8.08],[10.426,deck,-8.78],[8.9,deck,-8.78],[7.2,deck,-8.78]
  ],20,false);
  rail.finish();
  const across=new T.CatmullRomCurve3([new T.Vector3(-axle,summit,start),...bridge.points,new T.Vector3(axle,summit,start)]);
  const corner=new T.CatmullRomCurve3([new T.Vector3(axle,deck,bend),...elbow.points]);
  yield;
  // The 15 fully drawn, unprinted cones share a single instance batch.
  const sample=paper(line);sample.shape(1,-.11,0);
  line.remove(sample.cap);
  const whites=new T.InstancedMesh(sample.cap.geometry,sheet,15);
  whites.name='Paper viaduct';whites.instanceMatrix.setUsage(T.DynamicDrawUsage);
  whites.boundingSphere=new T.Sphere(new T.Vector3(0,4,4),14);
  line.add(whites);
  const p=new T.Vector3(),m=new T.Matrix4();
  const pieces=Array.from({length:28},(_,j)=>j>=5&&j<=19?null:paper(line,j>=20&&j<=22));
  // One index per clock pulse. Assign the ink by the future arrival beat
  // at the pom-pom case. No recolouring at a transfer between mechanisms.
  return time=>{
    const clock=time*.686,beat=Math.floor(clock),u=clock-beat;
    const shift=ease(u,.62,1),rise=ease(u,.02,.563);
    const stroke=rise-ease(u,.731,.906);
    stamp(u);stretch(beat,u);stripe(beat,u);
    for(const lift of lifts)lift(u,stroke);
    for(let j=0;j<28;j++){
      const k=(beat+28-j)%3;
      let height=1,paint=-.11;
      if(j<=5){
        p.set(-axle,deck,centre+pitch*(j-3+shift));
        if(j<2){
          height=0;
          if(!j)p.y=lerp(1.381,deck,ease(u,0,.159));
        }
        else if(j<5){
          const i=j-2;
          height=lerp(levels[i],levels[i+1],ease(u-i*.037,.112,.441));
        }
      }else if(j<18){
        across.getPointAt((j-6+shift)/12,p);
        if(j===6)p.y-=(summit-deck)*(1-rise);
      }else if(j<24){
        p.set(axle,j===18?lerp(summit,deck,rise):deck,start-pitch*(j-18+shift));
        if(j>=20+k)paint=j===20+k?lerp(-.11,1.11,ease(u,.069,.488)):1.11;
      }else{
        corner.getPointAt((j-24+shift)/4,p);
        paint=1.11;
      }
      if(!pieces[j])whites.setMatrixAt(j-5,m.makeTranslation(p.x,p.y,p.z));
      else{
        pieces[j].cap.position.copy(p);
        pieces[j].shape(height,paint,paint<0?0:k);
      }
    }
    whites.instanceMatrix.needsUpdate=true;
  };
}
