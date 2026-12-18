// Orbital dairy. Two suspended milking stools feed one counter-gravity
// whisk. Only the last teaspoonful is allowed through the dosing pipe.
import * as T from '../vendor/three.module.min.js';
import {Figure,group,cos,sin,PI,tau,sides,hose,oval,drum,ribbon,coin,checks,floorShade} from './scenics.js?v=54';
import {makeCast,dairyCollar} from './menagerie.js?v=54';
import {mobile} from './mobile.js?v=43.6';
import {localMaterial} from './rooms.js?v=38';
import {flightCrew} from './dairy-crew.js';
import {cast,ring,flywheel} from './foundry.js?v=54';
import {straw} from './dairy-transit.js';
import {laboratory,gateZ,deckHeight} from './dairy-lab.js';
import {lookout} from './dairy-outlook.js';
import {flightDeck,bridgeLimit} from './dairy-flight.js';
import {galleryWall,recess} from './dairy-gallery.js';
import {enamel,instrumentBay,behindDesk} from './dairy-panels.js';
import {intake,hub} from './dairy-hub.js';
import {pedal,pedals,turning} from './orbital.js';

const {lerp,smoothstep}=T.MathUtils;
const {hypot,abs}=Math;
const {ink,slate,shell,jade,rail,steel,pale,signal,oxide,amber,light,glassBlue}=enamel;
const milk=0xfaffff;
const wheelPaint={ink,gold:rail,bronze:steel,cream:shell};
const hatchBand=[slate,slate,shell,signal,signal,shell,slate,slate];
const axis=-9.54,stool=6.67,port=-7.48;
const workers=[[-3.22,-2.65,.47,'Technician'],[3.22,-2.65,-.68,'Engineer']];
const sideTanks=[[10.73,-1.15],[11.18,3.24],[10.22,7.27]];
const disk=(f,c,x,y,z,r,h=.08,n=32)=>f.rod(c,[x,y,z-h],[x,y,z],r,r,n);
function glaze(parent,geometry,opacity=.125){
  const m=localMaterial(new T.MeshPhongMaterial({color:glassBlue,transparent:true,opacity,
    depthWrite:false,side:T.FrontSide,shininess:73,specular:0x91bbc8}));
  const glass=new T.Mesh(geometry,m);
  parent.add(glass);
  return glass;
}
function dial(f,l,root,x,y,z,r){
  disk(f,ink,x,y,z,r,.42);
  disk(f,slate,x,y,z+.053,r*.93);
  disk(l,shell,x,y,z+.083,r*.83,.022);
  const p=(a,d)=>[x+r*sin(a)*d,y+r*cos(a)*d,z+.112];
  for(let i=-8;i<=8;i++)f.rod(i>4?signal:slate,p(i*.24,i%2?.615:.48),p(i*.24,.74),r*.018);
  const g=group(root,x,y,z+.15),needle=new Figure(g);
  needle.rod(signal,[0,-r*.17,0],[0,r*.69,0],r*.069,r*.014);
  disk(needle,jade,0,0,.058,r*.108,.112);
  cast(needle);
  return g;
}
// Flush inset lights and bolts. Each visible disc replaces a complete
// ellipsoid inside the porthole frame. The deck has twenty of these windows.
function stud(f,c,p,a,r,n=7){
  let u;
  for(let j=0;j<=n;j++){
    const q=j*tau/n,v=[p[0]+cos(a)*r*sin(q),p[1]+r*cos(q),p[2]-sin(a)*r*sin(q)];
    if(u)f.tri(c,p,u,v);
    u=v;
  }
}
function cabin(root,outlook){
  const hull=group(root,0,0,hub);
  hull.name='Pressure hull';
  const f=new Figure(hull),l=new Figure(hull),roof=14.94;
  ribbon(f,[0x68757c],0,-.024,0,2.6,24.4,96);
  checks(f,0x747e85,54,54,0,0,-.009,1.55,(x,z)=>hypot(x,z)<4.9||hypot(x,z)>25.4);
  for(const r of [10.52,18,22.21])ribbon(f,[steel],0,-.004,0,r,.122,96);
  // From every landing the deck reads as a bullseye centred on the beam.
  for(const [r,w,c] of [[2.84,.21,ink],[3.05,.64,slate],[3.69,.083,shell],[3.773,.19,steel],
    [7.43,.066,shell],[7.5,.22,jade],[7.72,.054,shell]])ribbon(f,[c],0,.001,0,r,w,96);
  ribbon(f,[shell,slate,slate,slate],0,.011,0,3.21,.28,96);
  drum(f,ink,0,roof,0,27,.22,27,96);
  turning(f,0,0,0,26.71,[[.97,26.45,ink],[1.14,26.4,rail],[1.31,26.31,signal],[3,26.19,slate],
    [3.2,26.09,rail],[9.9,26.09,shell],[10.3,25.94,rail],[10.64,25.83,slate],[11.73,25.64,ink],
    [12.65,25.42,slate],[13.41,25.14,steel],[14.8,24.88,ink],[14.97,24.72,ink]],96);
  const portY=4.39;
  outlook.ports(hull,portY);
  for(let i=0;i<20;i++){
    const a=(i+.5)*tau/20;
    const p=(r,y,u=a)=>[r*sin(u),y,r*cos(u)];
    f.rod(rail,p(25.93,1.23),p(25.93,10.33),.306);
    f.rod(slate,p(25.69,1.39),p(25.69,10.22),.149);
    const b=a-PI/20;
    for(const [r,c,w] of [[25.87,ink,2.31],[25.71,steel,2.21],[25.61,rail,1.99],[25.53,0x111c2b,1.87]])
      f.rod(c,p(r+.18,portY,b),p(r,portY,b),w,w,36);
    for(let j=0;j<16;j++){
      const q=j*PI/8;
      const pane=(d,x,y)=>[d*sin(b)+x*cos(b),portY+y,d*cos(b)-x*sin(b)];
      stud(f,shell,pane(25.577,2.095*cos(q),2.095*sin(q)),b,.06);
    }
    for(const d of [-.07,.07])l.rod(light,p(24.82,14.46,a+d),p(6.66,14.46,a+d),.086);
    f.rod(steel,p(24.78,14.51),p(6.54,14.51),.196);
  }
  turning(f,0,14.14,0,24.65,[[0,25.18,rail],[.795,25.02,slate],[.819,24.51,ink],[.21,24.55,steel]],96);
  cast(f);cast(l,true);
}
function lane(root){
  const f=new Figure(root);
  for(const s of sides){
    const x=s*4.46;
    for(const [w,c] of [[.56,steel],[.29,shell],[.084,jade]])f.box(c,x,.01-.016*w,.51,w,.004,9.61);
    for(let i=0;i<10;i++)coin(f,slate,x,.016,-4+i,.078);
    for(const [radius,w,c] of [[3.15,.156,shell],[3.41,.292,jade],[3.75,.08,shell]])
      ribbon(f,[c],s*stool,.01,port,radius,w,72);
  }
  for(const [z,base,band] of [[0,ink,hatchBand]]){
    coin(f,base,0,.007,z,1.99,64);
    ribbon(f,band,0,.014,z,1.739,.204,48);
    ribbon(f,[shell],0,.014,z,1.513,.055);
  }
  cast(f);
}
function pumps(root,s){
  const f=new Figure(root),l=new Figure(root);
  for(const [j,[x,z]] of sideTanks.entries()){
    const h=[7.94,6.26,5.11][j],u=x*s,paint=j===1?oxide:slate;
    turning(f,u,0,z,1.48,[[.28,1.48,ink],[.47,1.45,rail],[.77,1.38,shell],[1.67,1.32,paint],[1.75,1.32,rail],
      [h-.67,1.32,j===1?rail:shell],[h-.34,1.3,paint],[h,1.2,paint],[h+.23,.91,paint],[h+.42,.52,shell],[h+.47,.1,rail]],32);
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      const a1=u+1.32*cos(a),b1=z+1.32*sin(a);
      drum(f,slate,a1,2.04,b1,.103,h-3.24);
      drum(l,glassBlue,u+1.39*cos(a),2.23,z+1.39*sin(a),.058,(h-3.42)*(.54+.38*cos(a+j)));
    }
    hose(f,[steel],.29,[[u,h+.19,z],[u,h+1.4,z],[u+.51*s,h+1.91,z],
      [s*14,h+1.91,z],[s*14.88,h+1.17,z],[s*14.88,1.31,z],[s*15.41,.6,z],[s*16.49,.6,z],[s*16.93,.37,z],[s*16.94,-.13,z]],26);
    for(let j=0;j<3;j++)drum(f,rail,u,h+.5+j*.231,z,.329,.116);
  }
  for(let i=0;i<3;i++){
    const x=s*(9.47+i*.95);
    hose(f,[i===0?steel:i===1?shell:slate],.342,[[x,-.12,-10],[x,8.42+i*.829,-10],
      [x-.48*s,9.18+i*.829,-10],[s*6.8,9.18+i*.829,-10],[s*4,9.22+i*.829,-10.43],
      [s*2.38,10+i*.829,-10.32],[s*1.4,11.28,-9.54]],32);
  }
  cast(f);cast(l,true);
}
// A pleated circus shade on a winding spindle. Each seam shares its
// outline with the neighbouring panel. The hem is cut into the same skin.
function shade(root){
  const rotor=group(root),f=new Figure(rotor);
  rotor.name='Carousel shade';
  const rows=[[2.192,.302],[2.219,.54],[2.04,.617],[1.31,.817],[.79,1.083],[.55,1.418],[.476,1.658]];
  const segments=16;
  let last;
  for(let j=0;j<=segments*4;j++){
    const a=j*tau/(segments*4),pleat=sin(PI*(j%4)/4);
    const row=rows.map(([r,h],k)=>{
      const reach=r+pleat*.046;
      return [reach*sin(a),h-(k===0?.211*pleat:0),reach*cos(a)];
    });
    if(last)for(let k=1;k<row.length;k++){
      const c=Math.floor((j-1)/4)%2?signal:shell;
      f.tri(c,last[k-1],last[k],row[k]);f.tri(c,last[k-1],row[k],row[k-1]);
    }
    last=row;
  }
  cast(f);return rotor;
}
function stoolWorks(root,s,animals){
  const x=stool*s,f=new Figure(root),l=new Figure(root);
  turning(f,x,0,port,2.73,[[.254,2.73,ink],[.43,2.65,steel],[.49,2.48,shell],[1.96,2.41,slate],
    [2.04,2.44,rail],[2.16,2.55,signal],[2.36,2.55,shell],[2.47,2.46,shell],[2.47,0,slate]]);
  for(let i=0;i<24;i++){
    const a=i*PI/12;
    drum(f,ink,x+2.45*sin(a),.71,port+2.45*cos(a),.111,1.05);
    drum(l,i%4?light:glassBlue,x+2.532*sin(a),.787,port+2.532*cos(a),.062,.91);
  }
  const needle=dial(f,l,root,x,1.439,port+2.707,.862);
  const hover=group(root,x,2.64,port),tray=new Figure(hover),bulbs=new Figure(hover);
  hover.name='Floating stool';
  turning(tray,0,-.181,0,1.61,[[.14,2.29,slate],[.36,2.335,oxide],[.5,2.26,shell],[.5,0,jade]]);
  ribbon(bulbs,[light],0,.331,0,1.991,.103);
  for(let j=0;j<24;j++){
    const a=j*PI/12;
    oval(bulbs,light,2.327*sin(a),.065,2.327*cos(a),.051,.051,.051,7,4);
  }
  const cow=animals(hover,'dairy',[0,.32,0],1.31,-s*1.013);
  dairyCollar(cow,signal,amber);
  // Milking by reversed gravity. The stool stays level, including its passenger.
  drum(f,slate,x,2.41,port,.653,.185);
  drum(tray,steel,0,-2.24,0,.451,2.28);
  const support=group(root,x,7.34,port);
  const dome=new Figure(support),lamp=new Figure(support);
  turning(dome,0,0,0,1.78,[[0,2.067,shell],[.09,2.17,rail],[.16,2.158,jade],[.44,2.125,jade],[.45,0,ink]]);
  const tent=shade(support);
  drum(lamp,light,0,0,0,1.77,.199);
  turning(dome,0,1.603,0,.565,[[.109,.559,amber],[.175,.404,rail],[.373,.405,signal],[.469,.31,amber]]);
  drum(f,steel,x,9.27,port,.285,5.59);
  drum(f,slate,x,14.63,port,.77,.33,.91);
  for(let i=0;i<7;i++)drum(f,pale,x,9.59+i*.685,port,.321,.253);
  for(const u of sides)hose(f,[rail],.105,[[x+u*2.257,2.387,port-1.22],
    [x+u*2.618,2.86,port-1.22],[x+u*2.6,5.27,port-1.34],[x+u*2.12,6.23,port-1.34],
    [x+u*1.42,7.58,port-.9]],22);
  const pipe=[[x-s*2.11,1.39,port],[x-s*2.818,1.39,port],[s*3.21,1.73,port-.217],
    [s*2.87,2.32,axis+.555],[s*1.86,2.37,axis+.4]];
  hose(f,[signal],.356,pipe,18);
  const path=new T.CatmullRomCurve3(pipe.map(p=>new T.Vector3(...p)));
  const piston=group(root),slug=new Figure(piston);
  oval(slug,shell,0,0,0,.433,.433,.433,14,9);
  cast(slug);cast(dome);cast(lamp,true);cast(tray);cast(bulbs,true);cast(f);cast(l,true);
  return (time,q,lift)=>{
    needle.rotation.z=1.24-2.86*lift+sin(time*4)*(.12+.123*lift);
    hover.position.y=2.68+lift*1.218+.048*sin(time*2.51+s);
    hover.rotation.y=s*lift*.29;
    tent.rotation.y=s*(.23+.883*lift+q*PI/2);
    piston.visible=q>0&&q<1;
    if(piston.visible)path.getPointAt(q,piston.position);
  };
}

function aerator(root){
  const z=axis,f=new Figure(root),l=new Figure(root);
  // Open-sided pressure chamber with a dial suspended behind the glass.
  const face=group(root,0,5.72,z-3),clock=new Figure(face),faceLights=new Figure(face);
  disk(clock,0x202732,0,0,0,5.48,.79,72);
  for(const [r,w,c] of [[5.367,.296,signal],[5.148,.219,shell],[4.63,.51,steel],[4.55,.08,rail]])
    ring(clock,c,0,0,-.36,r,w,.62,88);
  for(let j=0;j<56;j++){
    const a=tau*j/56;
    oval(faceLights,j%4?light:glassBlue,4.891*sin(a),4.891*cos(a),.28,.073,.073,.073,6,4);
    const p=d=>[d*sin(a),d*cos(a),.044];
    clock.rod(j%4?steel:shell,p(j%4?4.15:3.85),p(4.43),j%4?.033:.059);
  }
  // Two counter-rotating pointers show the pressure climbing on either side
  // of the whisk. The needle centres are behind the milk, inside the gauge.
  const gauges=sides.map(side=>{
    const pivot=group(face,0,0,.139),hand=new Figure(pivot);
    hand.rod(amber,[0,2.13,0],[0,3.74,0],.042,.062);
    hand.tri(signal,[-.204,3.59,.072],[.204,3.59,.072],[0,4.062,.072]);
    cast(hand,true);return pivot;
  });
  cast(clock);cast(faceLights,true);
  turning(f,0,0,z,3.4,[[.4,3.37,ink],[.62,3.21,shell],[1.96,2.84,shell],[2.168,2.85,rail],
    [2.74,2.59,signal],[2.956,2.55,shell],[3.2,2.71,signal],[3.35,2.61,rail],[3.35,2.34,shell],[2.58,1.95,slate],[2.58,0,ink]],52);
  const milkTank=group(root,0,2.7,z),pool=new Figure(milkTank);
  oval(pool,milk,0,0,0,2.28,.33,2.28,40,10);
  cast(pool,true);
  const vessel=glaze(root,new T.CylinderGeometry(2.46,2.46,5.67,64,1,true),.11);
  vessel.position.set(0,6.13,z);
  for(const s of sides){
    for(let j=0;j<23;j++){
      const q=s*(.71+.04*sin(j/8));
      const pt=a=>[sin(a)*2.485,3.63+j*.215,z+cos(a)*2.485];
      f.rod(j%5?shell:signal,pt(q),pt(q+s*(j%5?.043:.122)),.027);
    }
    for(let i=0;i<2;i++){
      const x=s*(2.51+.26*i);
      drum(f,i?rail:jade,x,2.4,z-.43,.126,7.01);
      for(const y of [3.31,8.79])drum(f,shell,x,y,z-.43,.184,.297);
    }
  }
  turning(f,0,8.92,z,0,[[0,2.63,jade],[.21,2.67,shell],[.39,2.74,rail],[1.07,2.67,signal],
    [1.51,2.49,signal],[1.87,2.16,signal],[2.06,1.69,signal],[2.19,1,shell],[2.23,.29,jade]]);
  drum(f,ink,0,11.03,z,.621,3.89);
  turning(f,0,13.33,z,.69,[[.12,.75,rail],[.42,.99,jade],[.65,1.38,signal],[1.57,1.41,jade]]);
  for(let i=0;i<28;i++){
    const a=tau*i/28;
    oval(l,light,2.686*sin(a),9.64,z+2.686*cos(a),.098,.096,.098,7,4);
  }
  const whisk=group(root,0,8.95,z),wire=new Figure(whisk);
  whisk.name='Counter-gravity whisk';
  for(let j=0;j<4;j++){
    const a=j*PI/4;
    const curve=[[0,0],[.57,-.75],[1.31,-1.85],[1.48,-2.71],[.978,-3.61],[0,-3.972],
      [-.978,-3.61],[-1.48,-2.71],[-1.31,-1.85],[-.57,-.75],[0,0]];
    hose(wire,[j%2?pale:shell],.069,curve.map(([r,y])=>[sin(a)*r,y,cos(a)*r]),40);
  }
  drum(wire,amber,0,-.37,0,.452,1.825);
  for(let i=0;i<4;i++)drum(wire,jade,0,-.39+i*.17,0,.514,.079);
  cast(wire);
  const pressure=dial(f,l,root,0,1.39,z+3.32,1.079);
  // Put both wheel carriers on the tangent of the tapered kettle. Their
  // shafts bridge the air gap, even where the rim passes the widest skirt.
  const wheels=sides.map(s=>{
    const a=s*.616,mount=group(root,3.43*sin(a),1.32,z+3.43*cos(a),a);
    const boss=new Figure(mount);
    disk(boss,slate,0,0,-.211,.293,.53);disk(boss,rail,0,0,-.133,.239,.118);
    disk(boss,ink,0,0,0,.116,.184);cast(boss);
    return flywheel(mount,0,0,0,.629,signal,8,wheelPaint);
  });
  // The fountain rises as a twisting, tapered helix. Its head actually
  // reaches the whisk before the foam can be drawn off.
  const stream=group(root,0,3,z),swirl=new Figure(stream);
  const bubbles=[];
  for(let i=0;i<(mobile?9:16);i++){
    const a=i*2.4,r=1.3+.39*sin(a*7),size=.13+.128*(1+sin(i*5));
    const b=group(root,0,0,z),bead=new Figure(b);
    oval(bead,milk,0,0,0,size,size*1.21,size,10,7);
    cast(bead,true);
    bubbles.push({b,r,a});
  }
  let prev;
  for(let j=0;j<=34;j++){
    const t=j/34,a=t*10,r=.49+1.34*(1-t)**5+.58*t**4;
    const loop=Array.from({length:24},(_,i)=>{
      const q=i*PI/12,d=r*(1+.16*sin(q*3+a));
      return [.42*sin(a)*sin(PI*t)+d*sin(q),t*4.85,.42*cos(a)*sin(PI*t)+d*cos(q)];
    });
    if(prev)swirl.join(j%7===4?0xd4effb:milk,prev,loop);
    prev=loop;
  }
  oval(swirl,milk,0,4.8,0,1.07,.64,1.07);
  cast(swirl);
  const froth=group(root,0,7.74,z),foam=new Figure(froth);
  for(let i=0;i<21;i++){
    const a=i*2.4,r=i*.071,d=.55+.28*cos(i*6);
    oval(foam,i%3?milk:0xd5edff,sin(a)*r,.357*sin(4*a),cos(a)*r,d,d,d,12,8);
  }
  cast(foam);
  cast(f);cast(l,true);
  return (time,t,rev)=>{
    const draw=smoothstep(t,1.68,3.42)-smoothstep(t,4.59,5.38);
    const head=smoothstep(t,2.74,4.72)-smoothstep(t,5.11,6.16);
    gauges.forEach((g,i)=>g.rotation.z=(i?1:-1)*(2.153-1.268*draw+.029*sin(time*4)));
    whisk.rotation.y=time*.88+rev*8.95;
    whisk.position.y=8.95-.93*draw;
    pressure.rotation.z=1.31-2.91*draw+.188*sin(t*22)*draw;
    for(const [i,wheel] of wheels.entries())wheel.rotation.z=(i?1:-1)*(time*.45+rev*2.4);
    milkTank.position.y=3.134+.045*sin(time*2.66)-.383*draw;
    stream.visible=draw>.002;
    stream.scale.y=Math.max(.002,draw);
    stream.rotation.y=-time*2.4;
    froth.visible=head>.001;
    froth.scale.setScalar(Math.max(.001,head));
    froth.rotation.y=rev*1.89;
    for(const {b,r,a} of bubbles){
      const u=(t*.785+a)%1;
      const scale=draw*sin(u*PI);
      b.visible=scale>.01;
      if(!b.visible)continue;
      b.scale.setScalar(scale);
      b.position.set(r*sin(a+time),3.1+5.21*u*draw,z+r*cos(a+time));
    }
  };
}
function dispenser(root){
  const f=new Figure(root);
  // A visible pool of foam traverses the glass crook above the bowl.
  const via=[[-.98,10.05,axis+2.17],[-2.54,9.83,-5.34],[-3.21,8.78,-4.49],
    [-3.22,7.09,-3.36],[-3.22,6.42,-2.53],[-3.22,6.42,0]];
  const path=new T.CatmullRomCurve3(via.map(p=>new T.Vector3(...p)));
  glaze(root,new T.TubeGeometry(path,44,.437,18),.39);
  const up=new T.Vector3(0,0,1);
  for(let i=0;i<=8;i++){
    const u=i/8,v=path.getPointAt(u),d=path.getTangentAt(u);
    const q=new T.Quaternion().setFromUnitVectors(up,d);
    const at=(a,r,h)=>new T.Vector3(r*sin(a),r*cos(a),h).applyQuaternion(q).add(v).toArray();
    let last;
    for(let j=0;j<=20;j++){
      const a=tau*j/20,points=[at(a,.42,-.084),at(a,.51,-.084),at(a,.51,.084),at(a,.42,.084)];
      if(last)f.join(i%2?rail:oxide,last,points);last=points;
    }
  }
  // A folding confectioner's arm parks next to the technician instead
  // of hanging in front of the glass beater. The hose enters its swivel.
  const arm=group(root,-3.22,0,0),pivot=new Figure(root),boom=new Figure(arm);
  drum(pivot,pale,-3.22,6.04,0,.549,.77);
  drum(pivot,slate,-3.22,6.8,0,.37,7.87);
  for(let j=0;j<7;j++)drum(pivot,shell,-3.22,7.13+j*.951,0,.387,.286);
  drum(pivot,signal,-3.22,13.87,0,.649,1.12,.796);
  drum(boom,signal,0,5.4,0,.493,.66);
  for(const s of sides)boom.rod(shell,[0,5.68,s*.17],[3.22,5.68,s*.17],.127);
  boom.rod(ink,[0,5.925,0],[3.22,5.925,0],.128);
  for(let j=0;j<4;j++)boom.block(jade,.634+.525*j,5.754,0,.11,.458,.62);
  drum(boom,amber,3.22,5.69,0,.43,.399);
  cast(f);cast(pivot);cast(boom);
  const head=group(arm,3.22),jacket=new Figure(head),dots=new Figure(head);
  turning(jacket,0,4.91,0,.38,[[.196,.824,jade],[.356,.893,shell],[.619,.891,signal],[.847,.663,signal],[.928,.46,rail]]);
  for(let i=0;i<12;i++){
    const a=i*tau/12;
    oval(dots,light,.886*sin(a),5.412,.886*cos(a),.063);
  }
  const nozzle=group(head),tip=new Figure(nozzle);
  nozzle.name='Teaspoon valve';
  turning(tip,0,0,0,.079,[[.11,.126,rail],[.235,.14,shell],[.517,.345,signal],[.71,.37,shell],[.825,.261,jade]]);
  const piston=group(head),shaft=new Figure(piston);
  drum(shaft,steel,0,0,0,.144,1);
  for(let i=0;i<6;i++)drum(shaft,signal,0,.043+i*.157,0,.159,.072);
  cast(tip);cast(shaft);cast(jacket);cast(dots,true);
  const bead=group(root),load=new Figure(bead),drop=group(root),dot=new Figure(drop);
  oval(load,milk,0,0,0,.397,.397,.397,16,11);
  oval(dot,milk,0,0,0,.155,.205,.155);
  cast(load,true);cast(dot,true);
  drop.name='Milk drop';
  return t=>{
    arm.rotation.y=1.43*(1-smoothstep(t,5.24,6.93)+smoothstep(t,9.04,10.31));
    bead.visible=t>5.18&&t<7.37;
    if(bead.visible)path.getPointAt(smoothstep(t,5.18,7.37),bead.position);
    nozzle.position.y=4.19-1.56*(smoothstep(t,6.98,7.71)-smoothstep(t,8.51,9.01));
    piston.position.y=nozzle.position.y+.75;
    piston.scale.y=5.28-piston.position.y;
    drop.visible=t>7.65&&t<8.64;
    drop.position.y=2.63-.117*smoothstep(t,7.65,8.02)-2.449*smoothstep(t,8.02,8.64)**2;
    drop.scale.setScalar(smoothstep(t,7.65,8.09));
    return drop.visible?drop:null;
  };
}

export function* gravityDairy(root,prepareExit){
  const outlook=lookout(prepareExit);
  cabin(root,outlook);lane(root);yield;
  const receive=intake(root);yield;
  const sleeves=[],crewMember=flightCrew(sleeves);
  const pipes=new Map();
  for(const s of sides){pipes.set(s,straw(root,s));yield;}
  const flight=yield* flightDeck(root,crewMember,outlook);
  const desks=[];
  const motion=[],staff=[],stools=[],animals=makeCast(motion,new Set());
  animals.skip();
  const shadows=[[0,axis,4.56,3.88,.6],[0,0,.537,.502,.51]];
  for(const s of sides){
    pumps(root,s);yield;
    desks.push(instrumentBay(root,s,crewMember));yield;
    stools.push(stoolWorks(root,s,animals));
    shadows.push([stool*s,port,3.37,3.02,.51]);
    for(const [x,z] of sideTanks)shadows.push([x*s,z,2.17,2.13,.57]);
    yield;
  }
  // Keep the original pair on the milking stools. The herds in the
  // conservatories have different pauses, neck angles and working scales.
  animals.skip();animals.skip();animals.skip();animals.skip();
  const lab=yield* laboratory(root,animals,crewMember);
  const beat=aerator(root);yield;
  const dispense=dispenser(root);
  let t=-1,served=false,falling;
  const control=pedal(root,0,.028,5.41,.924,signal,'Gravity',
    ()=>{t=0;},()=>!served&&(t<0||t>10.5));
  for(const [x,z,a,role] of workers){
    staff.push(crewMember(group(root,x,0,z,a),role));
    shadows.push([x,z,.88,.64,.54,a]);
  }
  floorShade(root,.021,shadows);yield;
  const target=new T.Vector3();
  const tuft=group(root,0,.147,0),cap=new Figure(tuft);
  for(let i=0;i<8;i++){
    const r=.21-i*.023,a=i*2.4;
    oval(cap,milk,sin(a)*r,i*.029,cos(a)*r,r*.74+.053,r*.57+.048,r*.7+.056);
  }
  cast(cap,true);
  return {
    receive,pipes,pads:pedals(control),
    get falling(){return falling;},
    get ready(){return t>=8.62;},
    resume(){t=11;},
    run(time,dt,x,z,cat,sip,open){
      served=sip>0;
      if(t>=0)t=Math.min(11,t+dt);
      const lift=smoothstep(t,0,.968)-smoothstep(t,4.62,5.63);
      const rev=smoothstep(t,1.71,5.71)*4;
      const filling=smoothstep(t,8.44,8.64);
      control.signal(t<0?.57+.42*sin(time*3):t<8.61?1:.15);
      for(const rise of stools)rise(time,smoothstep(t,.92,1.89),lift);
      beat(time,t,rev);
      falling=dispense(t);
      const above=cat.y>root.position.y+deckHeight-recess-.61;
      for(const pipe of pipes.values())pipe.run(time,above);
      flight(time);
      for(const desk of desks)desk(lift,smoothstep(t,.92,1.89)-smoothstep(t,2.35,3.47),
        smoothstep(t,1.68,3.42)-smoothstep(t,4.59,5.38),
        smoothstep(t,5.18,7.37)-smoothstep(t,8.02,8.64),time);
      tuft.visible=filling>0&&sip<.3;
      tuft.scale.setScalar(.717*filling*(1-smoothstep(sip,0,.3))*(1+.17*sin((t-8.64)*14)*(1-smoothstep(t,8.78,9.64))));
      target.copy(cat).y+=.84;
      for(const move of motion)move(time,dt,target);
      for(const work of staff)work(time,x,z,Math.max(lift,open));
      lab(time,open);
      for(const fit of sleeves)fit();
      return filling;
    }
  };
}
// Main deck centred on the beam rather than a corridor terminating at it.
// At the rear, keep a clear throat between the two sample galleries.
function inLab(a,b,r){
  return Math.abs(a)>3.56-r&&b>gateZ-6.64-r||
    b>gateZ-1.04-r&&Math.abs(a)>1.68-r;
}
export function dairyClear(a,b,upper){
  if(upper)return !bridgeLimit(a,b,.73);
  return hypot(a,b-hub)<16.92&&b<gateZ-.37&&!inLab(a,b,.68)
    &&!(b<hub+1.17&&abs(a)>7.98)&&!behindDesk(a,b,.65)&&b> -5.64&&
    hypot(a,b-axis)>4.38&&hypot(abs(a)-stool,b-port)>3.19&&
    workers.every(([x,z])=>hypot(a-x,b-z)>1.16);
}
export function dairyWall(a,b,h,upper,sight=false){
  // The lens keeps clear of whole workstations. A cat can see faces
  // above the low desks and chair backs, but not through the consoles.
  if(upper)return h>14.13||Math.abs(a)>13.53||b>34.41-.0204*a*a||
    h<deckHeight+(sight&&abs(a)>=7.69?1.6:2.65)&&bridgeLimit(a,b,.22)&&b>26;
  return hypot(a,b-hub)>24.5||h>13.72||b>gateZ+.05||
    galleryWall(a,b,h-deckHeight)||hypot(abs(a)-8.89,b-gateZ-.62)<4.56||
    b< -6.07||h<(sight?1.74:3.46)&&behindDesk(a,b,.24)||
    sideTanks.some(([x,z],i)=>h<[8.62,7,5.69][i]&&hypot(abs(a)-x,b-z)<1.61)||
    hypot(a,b-axis)<3.78||hypot(abs(a)-stool,b-port)<2.94||
    workers.some(([x,z])=>hypot(a-x,b-z)<.91&&h<3.59);
}
