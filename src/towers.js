import { address } from './directory.js?v=54';
import {lobbyHeight,lobbyLeaf,lobbyLintel,officeRise} from './lobbies.js?v=68';
import * as T from '../vendor/three.module.min.js';
import { Figure,makeCast } from './menagerie.js?v=54';
import { panel as plaque,lampGlow } from './scenics.js?v=54';
import { floorShade } from './midway.js?v=32.10';
import {pinballHall} from './arcade.js';
import {table,fieldFloor,fieldBlock,lensBlock} from './arcade-plan.js';
import {hall} from './ballroom-plan.js?v=76';
import { visitGroup } from './rooms.js?v=38';
import { garland } from './nightlights.js?v=54';
import { lawn } from './land.js?v=43.6';
import { balcony,balustrade,boothWall } from './cabaret.js?v=54';
import { hatShop, hatRoom, nearCarousel, danceParty, danceRoom, onDancer } from './clubhouse.js?v=54';

const {PI,sin,cos,abs}=Math, tau=2*PI;
const navy=0x193956,teal=0x21777e,blue=0x497db0,cream=0xfff3d6,red=0xd23541,
  gold=0xffc449,steel=0x608494,pale=0xd0e0e0,china=0xe5edf2,silver=0x9db5ca;
const brass=0xcb945c,bronze=0x704133;
const liveries={
  'Pinball':{trim:0x963243,panel:0x81bdb6,seat:0xca684a},
  'Sky deck':{trim:0x277578,panel:0x8cc4c1,seat:0xcc5f43},
  'Hat works':{trim:0x376455,panel:0xe8aa96,seat:0x72987c},
  'Disco':{trim:0x944c46,panel:0xe5ba77,seat:0x7dab9c}
};
const glass=new T.MeshLambertMaterial({color:0x82cff2,transparent:true,opacity:.16,
  side:T.DoubleSide,depthWrite:false});
glass.forceSinglePass=true;
const plane=new T.PlaneGeometry();
function node(parent,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
}
function pane(g,x,y,z,w,h,fixed=false){
  const sheet=new T.Mesh(plane,glass);
  sheet.position.set(x,y,z);sheet.scale.set(w,h,1);
  sheet.userData.solidGlass=fixed;sheet.userData.streetGlass=true;
  g.add(sheet);
}
function sign(parent,text,y,z,w,h){
  const canvas=document.createElement('canvas');
  canvas.width=384;canvas.height=64;
  const c=canvas.getContext('2d');
  c.fillStyle='#173452';c.fillRect(0,0,384,64);
  c.font='bold 46px sans-serif';c.textAlign='center';c.fillStyle='#fff3cc';
  c.fillText(text,192,49,318);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const label=new T.Mesh(plane,new T.MeshBasicMaterial({map}));
  label.position.set(0,y,z);label.scale.set(w,h,1);parent.add(label);
}
function round(r,y,n=32){
  return Array.from({length:n},(_,i)=>[r*sin(i*tau/n),y,r*cos(i*tau/n)]);
}
function moving(g,dynamic){
  dynamic.add(g);
  g.traverse(n=>n.userData.airborne=true);
}

// Satin steel. In door space the reflected strips of the light cove
// travel across the metal as the visitor walks past the landing.
const stainless=new T.ShaderMaterial({
  vertexShader:`
    varying vec2 st;
    varying vec3 eye;
    void main(){
      vec4 p=modelViewMatrix*vec4(position,1.);
      st=uv;
      eye=-p.xyz*mat3(normalize(modelViewMatrix[0].xyz),normalize(modelViewMatrix[1].xyz),normalize(modelViewMatrix[2].xyz));
      gl_Position=projectionMatrix*p;
    }`,
  fragmentShader:`
    varying vec2 st;
    varying vec3 eye;
    void main(){
      vec3 ray=reflect(-normalize(eye),vec3(0.,0.,1.));
      float x=ray.x+0.032*sin(6.28*st.x);
      float cove=1.-smoothstep(0.08,0.48,abs(x+.24));
      float strip=1.-smoothstep(.017,.125,abs(x-.34));
      float wall=smoothstep(-.35,.39,ray.y);
      float rail=1.-smoothstep(.005,.09,abs(ray.y+.13));
      vec3 paint=mix(vec3(.18,.25,.28),vec3(.52,.61,.62),wall);
      paint+=vec3(.32,.31,.25)*(cove*.83+strip*.71)-vec3(.09,.082,.062)*rail;
      paint+=.012*sin(st.y*820.)*(1.-smoothstep(.001,.005,fwidth(st.y)));
      float rim=min(st.x,1.-st.x);
      paint*=.61+.39*smoothstep(0.,.012,rim);
      gl_FragColor=vec4(paint,1.);
      #include <colorspace_fragment>
    }`
});
function steelPanel(parent,x,y,z,w,h){
  const panel=new T.Mesh(plane,stainless);
  panel.scale.set(w,h,1);panel.position.set(x,y,z);parent.add(panel);
}

export function slidingDoors(g,dynamic,y,z,entry=false,width=entry?1.34:1.13,height=entry?2.56:2.53){
  const leaves=[-1,1].map(s=>{
    const leaf=node(g,s*width/2,y,z),f=new Figure(leaf);
    if(entry){
      pane(leaf,0,height/2,0,width-.035,height-.04);
      f.box(gold,-s*(width/2-.19),1.19,0,.064,.86,.16);
    }else{
      f.box(steel,0,height/2,0,width,height,.076);
      steelPanel(leaf,0,height/2,.043,width-.029,height-.073);
    }
    for(const u of [-1,1])f.box(navy,u*(width-.026)/2,height/2,0,.026,height,.093);
    for(const v of [.031,height-.031])f.box(entry?steel:navy,0,v,0,width,.062,.105);
    f.finish();moving(leaf,dynamic);return leaf;
  });
  let open=0;
  return (active,dt)=>{
    if(open===Number(active))return open;
    open=dt?T.MathUtils.clamp(open+(active?3.8:-2.6)*dt,0,1):Number(active);
    const offset=width*(.5+T.MathUtils.smoothstep(open,0,1));
    leaves[0].position.x=-offset;leaves[1].position.x=offset;
    return open;
  };
}

function planter(f,x,y,z,trim){
  f.rod(navy,[x,y,z],[x,y+.12,z],.33,.35,10);
  f.rod(trim,[x,y+.11,z],[x,y+.59,z],.31,.435,10);
  f.rod(china,[x,y+.54,z],[x,y+.64,z],.456,.46,10);
  f.rod(0x644838,[x,y+.64,z],[x,y+.66,z],.398,.399,10);
  for(let i=0;i<10;i++){
    const a=2.4*i,h=.79+.28*(i%4),reach=1.13-h*.42;
    const leaf=(r,v,u=0)=>[x+r*cos(a)-u*sin(a),y+.65+v,z+r*sin(a)+u*cos(a)];
    const tip=leaf(reach,.83*h),spine=leaf(.51*reach,.76*h);
    for(const s of [-1,1]){
      const edge=leaf(.48*reach,.64*h,s*.154);
      const tint=s>0?0x55a954:0x237e61;
      f.tri(tint,leaf(.06,0),edge,spine);f.tri(tint,spine,edge,tip);
    }
  }
}

function reception(f,half,y,front,{seat,trim}){
  const x=-Math.min(half-1.59,3.95),z=front-1.57,w=half>6?1.72:1.035;
  // A curved, ribbed desk with a rolled edge and a recessed toe kick.
  const ring=(r,h)=>Array.from({length:26},(_,i)=>{
    const a=(i%13)*PI/12,s=i<13?1:-1;
    return [x+s*(w-.475+r*sin(a)),y+h,z+s*r*cos(a)];
  });
  let last=ring(.386,0);
  for(const [r,h,c] of [[.386,.125,navy],[.46,.174,brass],[.46,1.026,trim],
    [.498,1.057,brass],[.513,1.106,cream],[.495,1.146,china]]){
    const next=ring(r,h);f.join(c,last,next);last=next;
  }
  for(let i=0;i<last.length;i++)f.tri(cream,[x,y+1.146,z],last[i],last[(i+1)%last.length]);
  for(const s of [-1,1])for(let j=0;j<=12;j++){
    const a=j*PI/12;
    const u=x+s*(w-.475+.46*sin(a)),v=z+.46*cos(a);
    f.rod(j%2?brass:bronze,[u,y+.19,v],[u,y+1.016,v],.019,.019,5);
  }
  const top=y+1.146;
  // Desk lamp, open ledger, pen and brass service bell.
  const lamp=x-.58*w;
  for(const [h,t,r,R,c] of [[0,.056,.178,.158,bronze],[.056,.48,.03,.024,brass],
    [.48,.51,.264,.264,cream],[.51,.598,.28,.26,seat],[.598,.687,.26,.162,seat],[.687,.728,.052,.037,brass]]){
    f.rod(c,[lamp,top+h,z],[lamp,top+t,z],r,R,12);
  }
  f.block(bronze,x,top+.018,z,.542,.039,.351);
  for(const u of [-.122,.122])f.block(china,x+u,top+.048,z,.236,.054,.322);
  f.rod(navy,[x-.173,top+.091,z+.085],[x+.1,top+.091,z-.054],.012);
  const bell=x+.636*w;
  for(const [h,t,r,R,c] of [[0,.043,.157,.15,navy],[.043,.104,.139,.119,brass],
    [.104,.144,.119,.063,brass],[.144,.183,.015,.015,bronze],[.183,.2,.043,.043,brass]]){
    f.rod(c,[bell,top+h,z],[bell,top+t,z],r,R,12);
  }
  if(half>6)planter(f,-half+1,y,front-1.13,seat);
  planter(f,x-.47,y,z-1.72,trim);
}

function lounge(f,x,y,z,c){
  for(const u of [-1,1])for(const s of [-1,1]){
    f.rod(bronze,[x+s*.349,y,z+u*.357],[x+s*.31,y+.363,z+u*.325],.043,.057,7);
  }
  f.block(bronze,x,y+.331,z,.89,.119,.876,.24);
  f.block(c,x,y+.485,z,.934,.231,.756,.39);
  f.form(c,x,y,z,[[.334,.181,.916,0,.326],[.599,.247,.972,0,.351],
    [1.082,.234,.932,0,.431],[1.166,.18,.872,0,.439]],.32);
  for(const s of [-1,1])f.block(c,x,y+.62,z+.428*s,.89,.34,.176,.42);
  for(const k of [-1,0,1])for(const j of [0,1]){
    const u=x+.277+j*.032,v=y+.706+.244*j;
    f.rod(bronze,[u,v,z+k*.244],[u-.044,v,z+k*.244],.018,.019,7);
  }
}

const pendantY=lobbyHeight-1.74;
function waitingBay(f,s,half,bottom,front,h,colors){
  const {trim,panel,seat}=colors;
  if(s<0)reception(f,half,bottom,front,colors);
  else{
    const x=Math.min(half-.986,4.94);
    lounge(f,x,bottom,front-1.63,seat);
    if(half>4.8)lounge(f,x,bottom,front-2.82,seat);
    planter(f,x-.13,bottom,front-4.13,trim);
    if(half>6)planter(f,half-.95,bottom,front-1.72,trim);
  }
  // Curved lacquer wings sweep away from the jambs into the side bays.
  const point=(i,y,r=0)=>{
    const t=i/16;
    return [s*(1.98+(half-2.21)*t),y,front-3.88-1.97*sin(t*PI/2)+r];
  };
  for(let i=0;i<16;i++){
    for(const [lo,hi,tint] of [[bottom,.28,navy],[.28,.41,china],[.41,.86,trim],
      [.86,1.02,seat],[1.02,1.094,cream],[1.094,h-.89,panel],[h-.89,h-.71,trim],
      [h-.71,h-.55,cream],[h-.55,h-.28,seat],[h-.28,h,navy]]){
      f.tri(tint,point(i,lo),point(i+1,lo),point(i,hi));
      f.tri(tint,point(i+1,lo),point(i+1,hi),point(i,hi));
    }
    if(i%4===3)f.rod(cream,point(i,1.09,.036),point(i,h-.87,.036),.027,.027,6);
  }
  // Warm opal pendants, repeated on the same axis as the ceiling coffers.
  const count=half>6?4:2;
  for(let i=0;i<count;i++){
    const x=s*(2.925+i*(half-3.555)/(count-1)),z=front-1.89,y=pendantY;
    f.rod(bronze,[x,y+.217,z],[x,h,z],.021);
    f.rod(brass,[x,y+.216,z],[x,y+.298,z],.133,.091,12);
    f.form(cream,x,y,z,[[-.24,.135,.135],[-.195,.326,.326],[-.091,.466,.466],
      [.082,.472,.472],[.188,.34,.34],[.228,.194,.194]],.586);
  }
  for(let i=0;i<5;i++){
    const x=(i+.5)*half/5;
    f.box(bronze,x*s,h-.264,front-1.94,.033,.052,3.58);
    f.box(brass,x*s,h-.268,front-1.94,.012,.058,3.58);
  }
  for(let j=0;j<4;j++)f.box(bronze,s*half/2,h-.269,front-.45-j*.928,half-.14,.064,.036);
}

// Sky Deck reception doubles as a tiny observatory. Build its brasswork
// only on approach, leaving the silhouette of the tower unchanged on the map.
function* skyReception(root,y,front){
  const f=new Figure(root),z=front-3.21;
  const disc=(c,x,h,d,r)=>f.rod(c,[x,h,d],[x,h,d+.024],r,r,18);
  for(const s of [-1,1]){
    for(const x of [1.226,1.708]){
      f.box(brass,x*s,y+1.343,z-.115,.026,2.561,.047);
      for(let i=0;i<9;i++)disc(cream,x*s,y+.194+.275*i,z-.081,.015);
    }
    for(const h of [.11,.184,.691,.744,1.596,2.61]){
      f.box(h===.691?navy:brass,1.464*s,y+h,z-.132,.412,.024,.064);
    }
    for(const k of [-1,1]){
      const x=s*1.472+k*.104;
      f.rod(brass,[x,y+1.911,z-.133],[x,y+2.445,z-.133],.012);
    }
    for(let j=0;j<4;j++)f.box(j%2?brass:navy,s*(1.016+.019*j),y+2.733+j*.073,z-.02,.54-.042*j,.023,.04);
    for(const x of [2.925,4.52]){
      const h=pendantY,v=front-1.89;
      for(const t of [-1,1])f.rod(brass,[s*x,h+t*.088,v],[s*x,h+t*.088+.021,v],.24,.24,16);
      f.rod(bronze,[s*x,h-.293,v],[s*x,h-.216,v],.042,.105,10);
    }
  }
  // A real pointer follows the car instead of another static arrow.
  f.block(navy,0,y+2.848,z-.046,1.492,.439,.157,.142);
  f.box(brass,0,y+2.639,z+.043,1.46,.025,.045);
  plaque(root,0,y+2.847,z+.041,1.43,.382,0,(c,w,h)=>{
    c.fillStyle='#112c3d';c.fillRect(0,0,w,h);
    c.strokeStyle='#eabb72';c.lineWidth=3;c.strokeRect(4,4,w-8,h-8);
    c.textAlign='center';c.fillStyle='#fff1c8';c.font='bold 31px Georgia';
    c.fillText('G',61,h*.64);c.fillText('SKY',w-65,h*.64);
    for(let i=-10;i<=10;i++){
      const a=i*.104,r=i%5?111:97;
      c.beginPath();c.moveTo(w/2+r*sin(a),h-11-r*.84*cos(a));
      c.lineTo(w/2+139*sin(a),h-11-117*cos(a));c.stroke();
    }
  },560);
  const needle=node(root,0,y+2.699,z+.056),n=new Figure(needle);
  n.rod(red,[0,0,0],[0,.243,0],.018,.007);
  n.rod(gold,[0,0,0],[0,0,.032],.03,.03,12);n.finish();
  for(const i of [-1,0,1])f.box(i===0?navy:brass,0,y+.015,z+.038+i*.067,2.24,.019,.039);
  lampGlow(root,[-1,1].flatMap(s=>[[1.472*s,y+2.17,z-.081,.186],
    [2.925*s,pendantY,front-1.89,.269],[4.52*s,pendantY,front-1.89,.269]]));
  f.finish();
  yield;
  // Miniature brass refractor on the reception counter. Its finder and
  // three splayed feet sit behind the guest book and service bell.
  const m=new Figure(root),x=-3.498,v=front-1.74,t=y+1.146;
  for(let i=0;i<3;i++){
    const a=i*tau/3;
    m.rod(bronze,[x+.194*sin(a),t,v+.184*cos(a)],[x,t+.358,v],.019,.026,7);
  }
  const along=(u,h=0)=>[x+.845*u,t+.431+.417*u+h,v+.34*u];
  m.rod(brass,[x,t+.289,v],along(0),.068,.041);
  for(const [a,b,r,c] of [[-.399,-.23,.032,navy],[-.23,.217,.065,brass],[.217,.33,.086,teal],[.33,.366,.091,brass],[.366,.373,.071,navy]])
    m.rod(c,along(a),along(b),r,r,12);
  m.rod(bronze,along(-.103),along(-.103,.109),.014);
  m.rod(teal,along(-.188,.108),along(.025,.108),.019);
  const ax=3.036,az=front-2.13;
  m.rod(navy,[ax,y,az],[ax,y+.071,az],.277,.246,16);
  m.rod(brass,[ax,y+.062,az],[ax,y+.548,az],.073,.04,10);
  m.rod(bronze,[ax,y+.518,az],[ax,y+.579,az],.409,.418,20);
  m.rod(cream,[ax,y+.58,az],[ax,y+.612,az],.413,.39,20);
  for(let i=0;i<3;i++){
    const h=y+.629+i*.037,u=ax-.084+i*.048;
    m.box([red,teal,navy][i],u,h,az,.296,.033,.349);
    m.box(cream,u,h,az+.176,.265,.016,.004);
    if(i===2)m.box(gold,u,h+.018,az-.056,.192,.004,.058);
  }
  // Framed night-sky charts on the curved side walls.
  for(const s of [-1,1]){
    const p=node(root,s*3.682,1.993,.037);p.rotation.y=s*.596;
    const frame=new Figure(p);
    frame.block(brass,0,0,0,1.072,1.45,.126,.081);frame.finish();
    plaque(p,0,0,.069,.997,1.363,0,(c,w,h)=>{
      c.fillStyle='#153849';c.fillRect(0,0,w,h);c.fillStyle='#ffe4a9';
      c.textAlign='center';c.font='bold 24px Georgia';
      c.fillText(s>0?'THE MOON':'POLARIS',w*.5,h*.84);
      c.translate(w*.5,h*.423);c.strokeStyle='#bc975f';
      for(const r of [64,82,107,114]){c.beginPath();c.arc(0,0,r,0,tau);c.stroke();}
      for(let i=0;i<70;i++){
        const a=2.4*i,r=13+93*i/70;
        c.fillRect(r*sin(a),r*cos(a),i%5?2:4,i%5?2:4);
      }
      if(s>0){
        c.beginPath();c.arc(0,0,49,0,tau);c.fill();c.fillStyle='#153849';
        c.beginPath();c.arc(20,-12,45,0,tau);c.fill();
      }else for(let i=0;i<8;i++){
        c.rotate(PI/4);c.beginPath();c.moveTo(-7,0);c.lineTo(0,i%2?39:68);c.lineTo(7,0);c.fill();
      }
    },288);
  }
  m.finish();
  return fraction=>{needle.rotation.z=1.02-2.04*fraction;};
}

// All three lifts open towards +Z on the street and -Z upstairs.
function lobby(g,dynamic,label,front,w,h){
  const f=new Figure(g),bays=new Figure(g),colors=liveries[label],{trim,panel}=colors;
  const bottom=lawn-g.position.y+.085;
  const paving=new Figure(g);
  paving.box(0x396c5c,0,bottom-.06,0,w-.4,.12,front*2-.2);
  // Alternating circular arcs form the green cusps between rose tiles.
  const cols=2*Math.ceil(w/2.96),rows=Math.ceil(front*2/1.48);
  const at=(i,j)=>[(i/cols-.5)*(w-.4),bottom+.007,(2*j/rows-1)*(front-.1)];
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const tint=(i+j)%2?0xe9ae91:0xe6bc9b;
    for(let k=0;k<10;k++){
      const edge=n=>{
        const angle=PI*n/20,u=sin(angle),v=cos(angle);
        return at(i+(i%2?1-u:u),j+(j%2?1-v:v));
      };
      paving.tri(tint,at(i+i%2,j+j%2),edge(k),edge(k+1));
    }
  }
  for(const s of [-1,1])for(const [offset,width,c] of [[1.21,.087,brass],[1.34,.042,cream]]){
    paving.box(c,s*offset,bottom+.016,front-1.78,width,.012,3.51);
  }
  paving.finish().children.at(-1).userData.pavement=true;
  const half=w/2,desk=-Math.min(half-1.59,3.95),seat=Math.min(half-.986,4.94);
  const shadows=[[desk,front-1.57,half>6?2.39:1.56,.79,.44],
    [desk-.47,front-3.29,.694,.651],[seat,front-1.63,.83,.79],
    [seat-.13,front-4.13,.65,.64],[2.425,front-2.55,.68,.72]];
  if(half>4.8)shadows.push([seat,front-2.82,.83,.79]);
  if(half>6)shadows.push([1-half,front-1.13,.646,.624],[half-.95,front-1.72,.65,.62]);
  floorShade(g,bottom+.025,shadows);
  // Retain the lift car and furniture at visitor scale under the taller hall.
  const sill=.625,head=h-.47,rail=bottom+lobbyLintel,jamb=lobbyLeaf+.06;
  f.box(steel,0,(head+rail)/2,front-.081,2*jamb+.035,head-rail+.038,.35);
  // Stepped metalwork above the lift, on the lobby side of the shaft.
  const sillY=bottom+3.26,span=h-sillY,back=front-3.54;
  f.box(trim,0,sillY+span/2,back,3.95,span,.195);
  for(let j=-5;j<=5;j++){
    const length=span-.34-.28*abs(j);
    bays.box(j%2?brass:pale,j*.303,sillY+length/2,back+.118,.114,length,.069);
  }
  // The side skins run uninterrupted, with rear wall and plinth inset.
  // Their end caps used to occupy the exact same planes at the corners.
  f.box(steel,0,h/2,-front,w-.4,h,.2);
  for(const s of [-1,1]){
    f.box(panel,s*(w/2-.1),h/2,.01,.2,h,front*2+.22);
    // Continuous corner mouldings join the front and rear frames.
    f.box(pale,s*(half+.015),h/2,-front,.172,h,.276);
    f.box(steel,s*(half+.011),.122,0,.042,.244,2*front-.21);
    waitingBay(bays,s,w/2,bottom,front,h,colors);
    const bay=half-jamb-.2;
    f.box(steel,s*(jamb+bay/2),.32,front,bay,.64,.24);
    f.box(cream,s*(jamb+bay/2),.62,front,bay,.1,.32);
    pane(g,s*(jamb+bay/2),(head+sill)/2,front,bay,head-sill,true);
    f.box(pale,s*(half-.086),h/2,front+.03,.34,h,.256);
    const n=w>12?4:2;
    for(let j=0;j<=n;j++)f.box(pale,s*(jamb+bay*j/n),head/2,front,.13,head,.25);
    f.box(gold,s*(jamb+.005),rail/2,front+.145,.05,rail,.058);
    f.box(steel,s*(jamb+bay/2),rail,front+.048,bay,.14,.216);
    f.box(cream,s*(jamb+bay/2),rail+.103,front+.064,bay,.052,.211);
    // Fluted bronze jambs with three tiers of folded opal glass.
    const x=s*2.416,bayZ=front-3.48;
    f.block(0xede3c8,x,h*.5,bayZ-.2,.852,h,.46,.144);
    for(let i=0;i<4;i++){
      const xx=s*(1.788+.087*i),top=h-.18-i*.09;
      bays.box(i%2?bronze:brass,xx,top/2,bayZ+.072, .084,top,.24-i*.029);
    }
    bays.block(bronze,x,.39,bayZ,.851,.78,.191);
    for(let i=0;i<3;i++){
      const span=.133-.029*i,top=1.14+i*.281;
      bays.box(brass,x,top/2,bayZ+.103,span*2+.012,top,.07);
      bays.box(cream,x,top/2+.038,bayZ+.145,span*2,top-.076,.062);
    }
    for(let j=0;j<3;j++){
      const rise=.36+.056*j,y=1.79+j*.385,reach=.202+j*.068;
      const pt=(k,t)=>[x+(k/3-1)*(.041+reach*t),y+t*rise,bayZ+.11+t*(k%2?.227:.158)];
      for(let k=0;k<6;k++){
        const c=k%2?0xfff7de:0xefdcbc;
        bays.tri(c,pt(k,0),pt(k+1,0),pt(k,1));
        bays.tri(c,pt(k+1,0),pt(k,1),pt(k+1,1));
      }
    }
    bays.rod(bronze,[x,1.67,bayZ+.134],[x,1.86,bayZ+.134],.044,.156,10);
    if(s>0)planter(bays,2.425,bottom,front-2.55,trim);
  }
  f.box(steel,0,h-.25,front,w-.4,.5,.32);
  const signY=rail+.643;
  f.box(pale,0,rail+.086,front+.36,4.91,.172,1.12);
  f.block(trim,0,signY,front+.19,4.76,.85,.65,.19);
  f.box(china,0,signY-.366,front+.506,4.42,.073,.065);
  sign(g,label.toUpperCase(),signY+.02,front+.52,3.74,.545);
  garland(g,[-2.06,2.06].map(x=>[x,signY,front+.534]),0xffe9b5,.92);
  bays.finish().children.at(-1).userData.interior=true;
  f.finish();
  return slidingDoors(g,dynamic,bottom,front-.19,true,lobbyLeaf,lobbyLintel);
}

// A through-car with telescoping leaves, so nothing sweeps past the edges
// of the shaft. Both entrances share their geometry, as do all three cars.
let carModel;
function liftCar(){
  if(carModel)return carModel.clone();
  const car=new T.Group(),f=new Figure(car);
  f.box(navy,0,-.114,0,2.83,.22,2.79);
  f.box(teal,0,-.011,0,2.54,.043,2.55);
  f.join(china,round(.839,.022,32),round(.89,.022,32));
  f.join(cream,round(.946,.022,32),round(.969,.022,32));
  f.box(navy,0,2.51,0,2.8,.07,2.65);
  for(const [r,y,c] of [[1.05,2.449,teal],[.94,2.424,cream],[.845,2.414,china],[.37,2.401,silver]]){
    f.rod(c,[0,y,0],[0,2.475,0],r,r,32);
  }
  for(const s of [-1,1]){
    const x=s*1.324;
    f.box(teal,x,1.23,0,.083,2.5,2.69);
    f.box(0xc8dbd3,s*1.27,1.55,0,.053,1.38,2.396);
    for(let i=-9;i<=9;i++)f.box(0x26505a,s*1.266,.45,i*.121,.045,.64,.064);
    for(const y of [.11,.767,.86,2.23,2.37])f.box(y===2.37?cream:silver,1.223*s,y,0,.116,.057,2.39);
    // Rolled corner posts and a continuous return on both grab rails.
    for(const u of [-1,1]){
      f.rod(navy,[1.241*s,0,u*1.112],[1.241*s,2.48,u*1.112],.128,.128,12);
      f.rod(cream,[1.198*s,1.08,u*.835],[1.198*s,2.113,u*.835],.042,.042,10);
      for(const y of [1.034,2.075])f.rod(steel,[1.198*s,y,u*.835],[1.198*s,y+.076,u*.835],.061,.061,10);
      f.rod(navy,[1.275*s,.895,u*.93],[1.091*s,.895,u*.93],.059);
    }
    f.rod(silver,[s*1.092,.895,-.978],[s*1.092,.895,.978],.034,.034,12);
    f.rod(china,[s*1.076,.918,-.978],[s*1.076,.918,.978],.01);
  }
  f.finish();
  const end=node(car),panel=new Figure(end);
  // Enclose the full depth of both telescoping tracks. A shallow jamb
  // leaves a line of sight from inside at an oblique angle.
  panel.box(navy,0,2.251,-1.271,2.78,.476,.272);
  for(const s of [-1,1]){
    panel.box(teal,s*1.188,1.02,-1.248,.432,2.05,.318);
    panel.box(silver,s*1.013,1.018,-1.098,.055,2.04,.077);
    const x=1.095*s;
    panel.block(silver,x,1.27,-1.092,.148,.411,.063,.29);
    panel.box(navy,x,1.27,-1.055,.127,.378,.018);
    for(const j of [-1,1]){
      const y=1.27+j*.076;
      panel.rod(china,[x,y,-1.053],[x,y,-1.033],.043,.042,14);
      panel.rod(j>0?red:teal,[x,y,-1.035],[x,y,-1.011],.033,.029,14);
    }
    for(const y of [1.124,1.416])panel.box(cream,x,y,-1.042,.055,.009,.009);
    for(let k=0;k<3;k++){
      const a=.415-.048*k,b=.976-.143*k;
      panel.box(k===1?cream:silver,s*(a+b)/2,2.155+.058*k,-1.121,b-a,.024,.036);
    }
  }
  // Enamel progress dial above the opening. The needle uses actual height.
  const polar=(a,r,z)=>[r*sin(a),2.06+r*cos(a),z];
  for(let i=0;i<24;i++){
    const a=(i-12)*PI/24,b=a+PI/24;
    for(const [r,z,c] of [[.427,-1.126,silver],[.394,-1.118,teal],[.362,-1.11,cream]]){
      panel.tri(c,polar(0,0,z),polar(a,r,z),polar(b,r,z));
    }
    const len=i%4?.027:.073;
    panel.rod(navy,polar(a,.333-len,-1.097),polar(a,.333,-1.097),.006,i%4?.006:.012,4);
  }
  panel.box(china,0,2.043,-1.118,1.95,.048,.055);
  panel.finish();
  const needle=node(end,0,2.079,-1.078),hand=new Figure(needle);
  hand.tri(red,[-.026,0,0],[.026,0,0],[0,.301,0]);
  hand.rod(navy,[0,0,0],[0,0,.021],.05,.05,16);
  hand.rod(silver,[0,0,.021],[0,0,.027],.029,.029,12);hand.finish();
  for(const s of [-1,1])for(let part=0;part<2;part++){
    const leaf=node(end),door=new Figure(leaf),z=-1.278-.058*part,x=s*(.25+.5*part);
    door.box(steel,x,1.009,z,.5,2.006,.046);
    door.box(navy,x-s*.246,1.009,z+.024,.008,2.006,.006);
    door.finish();
    steelPanel(leaf,x,1.009,z+.026,.488,1.999);
  }
  const reverse=end.clone();reverse.rotation.y=PI;car.add(reverse);
  carModel=car;
  return car;
}

export function shaft(g,dynamic,z,lo,hi,height,colors){
  const casing=node(g,0,0,z),walls=new Figure(casing),lining=new Figure(casing);
  // A close lens can touch the upper lift doors from inside the ballroom.
  // Fade just the shaft there. From the street it still follows the building.
  dynamic.add(casing);
  const length=hi-lo,top=hi+height;
  walls.box(teal,0,top-.061,0,3.04,.12,3.04);
  for(const s of [-1,1]){
    walls.box(colors.trim,s*1.51,(top+lo)/2,0,.16,top-lo,3.08);
    // The far wall on one floor becomes the opening on the other.
    const start=s>0?lo+2.58:lo,end=s>0?top:hi;
    walls.box(navy,0,(start+end)/2,s*1.47,3.02,end-start,.125);
    for(const x of [-1.07,1.07])lining.box(steel,x,(start+end)/2,s*1.39,.082,end-start,.08);
    for(let i=4;i<length-.75;i+=2.63){
      lining.box(i%5<2?cream:teal,0,lo+i,s*1.385,2.8,.087,.05);
    }
  }
  const landings=[lo,hi].map((y,i)=>{
    const dir=i?-1:1,gate=node(casing,0,y,0);gate.rotation.y=i?PI:0;
    const f=new Figure(gate),h=i?height:3.3;
    for(const s of [-1,1]){
      f.box(bronze,s*1.57,h/2,1.66,.89,h,.18);
      f.box(china,s*1.17,1.31,1.764,.081,2.62,.06);
      f.box(brass,s*1.87,h/2,1.78,.21,h,.19);
      f.box(steel,s*1.76,h/2,1.5,.87,h,.05);
      // Bakelite call plate and a wall lantern set into each jamb.
      f.block(navy,1.472*s,1.21,1.782,.192,.362,.066);
      f.rod(china,[1.472*s,1.21,1.81],[1.472*s,1.21,1.827],.07,.063,16);
      f.rod(red,[1.472*s,1.21,1.826],[1.472*s,1.21,1.85],.05,.044,16);
      for(const y of [1.086,1.334])f.box(silver,1.472*s,y,1.815,.084,.012,.009);
      f.rod(cream,[s*1.472,1.92,1.823],[s*1.472,2.44,1.823],.091,.091,10);
      for(const y of [1.91,2.45])f.box(silver,s*1.472,y,1.803,.236,.088,.25);
      for(const j of [0,1]){
        const v=2.756+j*.144;
        f.rod(cream,[s*.23,v-.062*dir,1.79],[0,v+.062*dir,1.79],.033);
      }
    }
    f.box(bronze,0,(h+2.54)/2,1.66,2.41,h-2.54,.17);
    for(const [t,d,c] of [[3.074,.13,brass],[3.149,.19,bronze],[3.224,.115,brass]]){
      f.block(c,0,t,1.75,4.03-(t-3)*2,.078,d+.191,.166);
    }
    f.box(brass,0,2.58,1.765,2.4,.081,.06);
    for(const s of [-1,1])for(let j=0;j<3;j++){
      const x=s*(.668+.041*j);
      f.box(j===1?colors.seat:silver,x,2.768+j*.068,1.763,.45+.07*j,.029,.04);
    }
    f.finish();
    return slidingDoors(gate,dynamic,0,1.565);
  });
  walls.finish();
  lining.finish().children.at(-1).userData.airborne=true;
  const platform=liftCar();
  platform.name='Lift car';
  platform.position.set(0,lo,z);platform.visible=false;
  // The car is independent of the shaft's architectural fade.
  g.add(platform);moving(platform,dynamic);
  casing.traverse(n=>n.layers.enable(3));
  platform.traverse(n=>n.layers.enable(3));
  const ends=platform.children.slice(1).reverse().map(end=>{
    const [,pointer,...leaves]=end.children;
    return {pointer,leaves};
  });
  const move=(y,ride,ground,above,dt)=>{
    const below=landings[0](ground,dt),upstairs=landings[1](above,dt);
    platform.visible=!!ride||below>0||upstairs>0;
    if(!platform.visible)return;
    platform.position.y=y;
    for(const [i,{pointer,leaves}] of ends.entries()){
      pointer.rotation.z=1.22-2.44*(y-lo)/length;
      const travel=T.MathUtils.smoothstep(i?upstairs:below,0,1);
      for(let j=0;j<4;j++)leaves[j].position.x=(j<2?-1:1)*travel*(j%2 ? .5 : 1);
    }
  };
  move.setCarHeight=y=>{platform.position.y=y;};
  return move;
}

function panorama(g,dynamic,y,height,r){
  const f=new Figure(g);
  // The open trunk flares into the floor. None of its rings cap the lift.
  const base=lobbyHeight+officeRise;
  const profile=[[base,3.7,pale],[base+1.95,2.38,0x94b6d8],[29,2.31,0x94b6d8],
    [31.2,5.87,steel],[y-.4,7.46,cream],[y,7.46,red]];
  for(let i=1;i<profile.length;i++){
    const [a,b]=profile[i-1],[c,d,tint]=profile[i];
    f.join(tint,round(b,a),round(d,c));
  }
  for(let j=0;j<6;j++){
    const a=j*PI/3;
    f.rod(steel,[2.38*sin(a),base+1.95,2.38*cos(a)],[2.31*sin(a),29,2.31*cos(a)],.093);
  }
  const roof=y+height;
  f.rod(cream,[0,roof,0],[0,roof+.7,0],7.49,7.22,40);
  f.rod(blue,[0,roof+.7,0],[0,roof+2.08,0],7.22,3.74,40);
  f.rod(steel,[0,roof+2.08,0],[0,roof+2.8,0],3.75,1.83,32);
  f.rod(cream,[0,roof+2.8,0],[0,roof+3.94,0],1.84,.74,24);
  f.rod(steel,[0,roof+3.94,0],[0,roof+8.68,0],.28,.124,12);
  f.rod(red,[0,roof+8.68,0],[0,roof+9.11,0],.24,.24,12);
  f.finish();
  garland(g,[[0,roof+9,0]],0xff744f,1.99);
  const drum=node(g,0,y),trim=new Figure(drum);
  drum.rotation.y=PI/20;
  drum.name='Revolving sky deck';
  const n=20;
  const at=(i,r,h)=>[sin(i*tau/n)*r,h,cos(i*tau/n)*r];
  for(let i=0;i<n;i++){
    const a=at(i,1.64,0),b=at(i+1,1.64,0),c=at(i,r,0),d=at(i+1,r,0);
    const tint=i%2?0xbbdbd5:0xa9ced0;
    trim.tri(tint,a,b,d);trim.tri(tint,a,d,c);
    trim.rod(steel,at(i,r,0),at(i,r,height),.061,.061,6);
    trim.rod(cream,at(i,r-.07,.52),at(i+1,r-.07,.52),.044);
    trim.rod(gold,at(i,r-.1,height-.27),at(i+1,r-.1,height-.27),.046);
    trim.tri(cream,at(i-.12,5.95,.014),at(i+.12,5.95,.014),at(i,6.39,.014));
    trim.box(i%2?cream:gold,...at(i,7.43,-.18),.17,.26,.17);
  }
  for(const [h,r1,r2,tint] of [[0,r,7.46,cream],[.01,2.32,2.46,navy],[.01,5.7,5.79,gold],
    [.01,6.57,r,steel],[height-.015,r-.64,r,navy]]){
    trim.join(tint,round(r1,h,n),round(r2,h,n));
  }
  trim.finish();moving(drum,dynamic);
  garland(drum,round(7.51,-.16,40),0xffd68c,1.5);
  const windows=new T.Mesh(new T.CylinderGeometry(r,r,height,n,1,true),glass);
  windows.position.y=y+height/2;
  windows.userData.solidGlass=true;g.add(windows);
  return drum;
}

function* sightseers(group){
  // Keep the guests' joints out of the permanent parade animation list.
  const motions=[],animal=makeCast(motions,new Set()),guests=[];
  const gaze=new T.Vector3();
  for(const [kind,a,r,scale] of [
    ['goose',-.79,5.72,1.23],['koala',-1.18,5.99,1.04],
    ['pig',1.05,5.77,1.12],['sheep',2.71,5.62,1.18],['goose',-2.71,5.78,.97]
  ]){
    const start=motions.length;
    const guest=animal(group,kind,[sin(a)*r,.022,cos(a)*r],scale,a);
    guests.push({guest,a,actions:motions.slice(start)});
    yield;
  }
  floorShade(group,.021,guests.map(({guest,a})=>[guest.position.x,guest.position.z,.59,.748,.42,a]));
  return {
    update(time,dt){
      for(const {guest,a,actions} of guests){
        const t=time*.67+a*4;
        gaze.set(4.4*sin(t),.76+1.33*cos(t*.63),9);
        guest.localToWorld(gaze);
        for(const pose of actions)pose(time,dt,gaze);
      }
    },
    blocked(x,z){
      const a=group.parent.rotation.y+group.rotation.y,u=sin(a),v=cos(a);
      const px=x*v-z*u,pz=x*u+z*v;
      return guests.some(({guest})=>(guest.position.x-px)**2+(guest.position.z-pz)**2<1.12**2);
    }
  };
}

function privateFloor(g,y,center,party){
  const shell=node(g,party?danceRoom.offset:0,y);
  const floorUnit=node(shell),f=new Figure(floorUnit);
  const {radius:w,front,back}=party?danceRoom:hatRoom;
  const mid=(front-back)/2,h=party?hall.spring*danceRoom.scale:hatRoom.height;
  const wall=party?0x183756:0x7295b8,floor=party?0x203853:0xc6d9eb;
  for(const s of [-1,1]){
    const far=s>0?front:-back;
    const side=new Figure(node(shell));
    side.box(wall,(w-.09)*s,h/2,mid,.18,h,front+back);
    side.finish();
    const endWall=new Figure(node(shell));
    endWall.box(wall,0,h/2,far-s*.09,2*w-.36,h,.18);
    endWall.finish();
    // A continuous ballroom floor, with a single opening for the lift.
    const tile=(x1,x2,z1,z2)=>f.box(floor,(x1+x2)/2,-.092,(z1+z2)/2,x2-x1,.18,z2-z1);
    if(party){
      const liftX=-danceRoom.offset;
      tile(s<0?-w:liftX+1.5,s<0?liftX-1.5:w,center-1.5,front);
      if(s<0){
        tile(-w,w,-back,center-1.5);
        tile(liftX-1.5,liftX+1.5,center+1.5,front);
      }
    }else{
      tile(s<0?-w:1.5,s<0?-1.5:w,-back,front);
      const end=center+s*1.5;
      tile(-1.5,1.5,Math.min(far,end),Math.max(far,end));
    }
  }
  if(party){
    // A dark curved lining follows the actual striped roof, including its ends.
    const liner=new T.Mesh(new T.CylinderGeometry(w-.1,w-.1,front+back-.24,56,1,false,-PI/2,PI),
      new T.MeshBasicMaterial({color:0x102441,side:T.BackSide}));
    liner.scale.z=.49;liner.rotation.x=-PI/2;liner.position.set(0,h,mid);
    shell.add(liner);
  }else{
    const ceiling=new Figure(node(shell));
    ceiling.box(0xd2e5f3,0,h-.08,mid,2*w,.16,front+back);
    ceiling.finish();
    const shaftTop=new Figure(node(shell));
    shaftTop.box(navy,0,(h+5.91)/2,center,3.16,h-5.91,3.16);
    shaftTop.finish();
    const plinth=new Figure(node(shell));
    plinth.box(navy,0,.37,hatRoom.line-4.96,15.12,.74,6.3);
    plinth.finish();
  }
  f.finish();
  // The bird can't perch on the hidden upper floor from the street.
  shell.traverse(n=>n.userData.airborne=true);
  return shell;
}

// The tiled walk keeps the lobby's centreline and meets the angled kerb.
// Fan out the last few courses so the final row has no clipped corners.
function discoWalk(g,front){
  const path=new Figure(g),a=g.rotation.y,edge=118.7-3.66,h=.054;
  const at=(x,i)=>{
    const kerb=(edge-g.position.z+x*sin(a))/cos(a);
    return [x,h,front+.6*i+Math.max(0,(i-19)/6)*(kerb-front-15)];
  };
  const tile=(c,x,u,i,j)=>{
    path.tri(c,at(x,i),at(x,j),at(u,i));path.tri(c,at(u,i),at(x,j),at(u,j));
  };
  for(let j=0;j<25;j++)for(let k=-2;k<2;k++){
    tile((j+k)%2?0x97bfb3:0xffedcc,k*.58,(k+1)*.58,j,j+1);
  }
  for(const s of [-1,1]){
    tile(0xc4424c,1.16*s,1.26*s,0,25);
    tile(0x214d51,1.26*s,1.34*s,0,25);
  }
  path.finish().children.at(-1).userData.pavement=true;
  return (x,z,pz)=>abs(x)<1.34&&z>=front&&pz<=edge?lawn+h:null;
}

export function towerLift(g,dynamic,animations,stop){
  const workshop=stop==='hatworks',party=stop==='disco',pinball=stop==='pinball';
  const extended=party||pinball,enclosed=workshop||extended;
  const label=workshop?'Hat works':party?'Disco':pinball?'Pinball':'Sky deck';
  const front=workshop?8.78:party?6.62:pinball?4.95:5.21,w=workshop?17.58:party?9.17:pinball?11.48:10.3;
  const y=workshop?44.44:party?15.32:pinball?22.65:29+2.7*1.4,height=workshop?50.35-y:extended?8.7:2.47*1.4;
  const center=front-5.21,lo=lawn+.085-g.position.y,r=6.96;
  address(g,workshop?38:party?39:pinball?61:40,label,true,w,2*front,{side:-1.84,high:2.64,reach:1.55});
  const walk=party?discoWalk(g,front):null;
  const entrance=lobby(g,dynamic,label,front,w,lobbyHeight);
  const cap=new Figure(g);
  // Ceiling strips around the open shaft and upper ledge.
  for(const top of enclosed?[lobbyHeight]:[lobbyHeight,lobbyHeight+officeRise])for(const s of [-1,1]){
    cap.box(pale,s*(w/4+.87),top-.11,0,w/2-1.3,.24,front*2+.54);
    const far=s*(front+.27),end=center+s*1.52;
    cap.box(pale,0,top-.11,(far+end)/2,3.04,.24,abs(far-end));
  }
  cap.finish();
  const receptionDetail=enclosed?null:visitGroup(g,'Sky Deck reception',root=>skyReception(root,lo,front),0);
  const moveCar=shaft(g,dynamic,center,lo,y,extended?3.82:height,liveries[label]);
  const drum=enclosed?null:panorama(g,dynamic,y,height,r);
  const shop=pinball?node(g,0,y,center):enclosed?privateFloor(g,y,center,party):null;
  if(shop){dynamic.add(shop);shop.visible=false;shop.traverse(n=>n.layers.set(3));}
  const contents=shop?visitGroup(shop,label,pinball?pinballHall:party?danceParty:hatShop):
    visitGroup(drum,'Sky deck guests',function*(group){
      // Start with a clear view at the landing, then travel with the floor.
      const travel=lift.ride?.up?Math.max(0,6.26-lift.ride.t):0;
      group.rotation.y=-drum.rotation.y-tau*travel/60;
      return yield* sightseers(group);
    },0);
  const angle=g.rotation.y,u=sin(angle),v=cos(angle);
  const room=party?danceRoom:hatRoom;
  const x=g.position.x+center*u,z=g.position.z+center*v;
  const lift={x,z,angle,workshop,party,pinball,label,stop,lower:lawn+.085,upper:g.position.y+y,spin:0,ride:null,
    room:workshop?'hatshop':party?'party':pinball?'arcade':'panorama',landing:workshop?-3.76:extended?-4.72:-5.56,
    danceSide:party?room.offset:0,privateVisit:false,
    setCarHeight(py){moveCar.setCarHeight(py-g.position.y);},
    dance:party?danceRoom.center-center:null,danceScale:party?danceRoom.scale:1,revolving:!!drum,
    approach:{x:x+8.23*u,z:z+8.23*v,size:3.44},
    side:p=>(p.x-x)*v-(p.z-z)*u,depth:p=>(p.x-x)*u+(p.z-z)*v,
    point:(d,side=0)=>[x+d*u+side*v,z+d*v-side*u],
    overlook(p){
      const x=abs(this.side(p)/table.scale),v=this.depth(p)/table.scale+table.lift;
      return T.MathUtils.smoothstep(p.y-this.upper,3.6,4.76)*
        (1-T.MathUtils.smoothstep(x,7.72,10.6))*(1-T.MathUtils.smoothstep(v,-8.25,-7.1));
    },
    tableView(p){
      const x=abs(this.side(p)/table.scale),v=this.depth(p)/table.scale+table.lift;
      return (1-T.MathUtils.smoothstep(x,4.2,7.3))*(1-T.MathUtils.smoothstep(abs(v),4.43,7.19));
    },
    occupied(a,d,py=this.upper){
      if(pinball)return fieldBlock(a/table.scale,d/table.scale+table.lift,(py-this.upper)/table.scale,contents.current?.bats);
      if(workshop&&d> -2.24&&abs(a)<2.58&&(abs(a)>.72||d>-.9))return true;
      if(party){
        const x=(a-room.offset)/room.scale,z=(d-this.dance)/room.scale;
        return balustrade(x,z)||onDancer(x,z);
      }
      if(workshop)return this.milliner?.blocked(a,d+center)||d+center<hatRoom.line-1.21||d+center>room.front-.77||abs(a)>12.71||
        nearCarousel(a,d+center,.71);
      return contents.current?.blocked(a,d);
    },
    inside(p){
      return enclosed&&p.y>=this.upper-.18&&p.y<this.upper+(extended?8.7:3.66)&&this.floor(p.x,p.z,p.y)!=null;
    },
    roomWall(px,py,pz){
      if(pinball)return lensBlock(((px-x)*v-(pz-z)*u)/table.scale,(py-this.upper)/table.scale,
        ((px-x)*u+(pz-z)*v)/table.scale+table.lift);
      const side=abs((px-x)*v-(pz-z)*u),z0=(px-x)*u+(pz-z)*v+center;
      if(party){
        const a=((px-x)*v-(pz-z)*u-room.offset)/room.scale;
        return z0>room.front-.42||boothWall(a,(py-this.upper)/room.scale,(z0-room.center)/room.scale);
      }
      if(workshop&&this.milliner?.wall((px-x)*v-(pz-z)*u,py-this.upper,z0))return true;
      return side>room.radius-.39||z0<.42-room.back||z0>room.front-.42||
        py>this.upper+hatRoom.height-.38||
        (workshop&&(z0<hatRoom.line-1.72||py<this.upper+4.98&&nearCarousel((px-x)*v-(pz-z)*u,z0,.25)));
    },
    get milliner(){return contents.current?.service;},
    get impact(){return extended?contents.current?.impact()??0:0;},
    get dusk(){return contents.current?.dusk;},
    get cushions(){return contents.current?.bounce;},
    get recordSpeed(){return contents.current?.turn??0;},
    get refreshments(){return party?contents.root:null;},
    get discoShow(){return party?contents.current?.show:null;},
    get performing(){return !!this.discoShow?.active;},
    playfield(cat,dt){return contents.current?.playfield?.(cat,dt)??0;},
    release(){this.privateVisit=false;if(shop)shop.visible=false;if(party)contents.current?.stop();contents.release();},
    floor(px,pz,py,exact=false){
      const a=(px-x)*v-(pz-z)*u,b=(px-x)*u+(pz-z)*v;
      if(py>this.upper-.25&&py<this.upper+height){
        if(pinball){
          const u=a/table.scale,v=b/table.scale+table.lift;
          return abs(u)<table.width&&v>table.back&&v<table.front?
            this.upper+table.scale*fieldFloor(u,v,(py-this.upper)/table.scale)+
              (py<this.upper+1?contents.current?.support(u,v)??0:0):null;
        }
        if(workshop&&this.milliner&&abs(a)<room.radius&&b+center>-room.back&&b+center<room.front)
          return this.upper+this.milliner.support(a,b+center,exact);
        if(enclosed?abs(a-this.danceSide)<room.radius&&b+center>-room.back&&b+center<room.front:a*a+b*b<r*r)
          return this.upper+(party?room.scale*balcony((a-room.offset)/room.scale,(b-this.dance)/room.scale,exact)+
            (contents.current?.support(a-room.offset,b-this.dance)??0):0);
      }
      if(py<g.position.y+lobbyHeight&&abs(a)<w/2&&abs(b+center)<front+.12)return this.lower;
      if(walk&&py<this.lower+3.84)return walk(a,b+center,pz);
      return null;
    },
    prepare(complete=false){
      const work=contents.prepare(complete);
      if(shop&&complete){this.privateVisit=extended;shop.visible=true;work(0);}
    }
  };
  animations.push((time,dt,visitor,distance,passenger,cat,guest=cat,mode,step=dt)=>{
    lift.spin=drum?tau*dt/60:0;
    if(drum)drum.rotation.y+=lift.spin;
    if(extended&&lift.ride)lift.privateVisit=lift.ride.up;
    const reach=pinball&&lift.privateVisit?48:party&&lift.privateVisit?room.radius*2+room.front:18;
    const near=cat&&abs(cat.x-x)<reach&&abs(cat.z-z)<reach;
    const d=near?lift.depth(cat):Infinity,side=near?abs(lift.side(cat)):Infinity;
    const above=near&&cat.y>lift.upper-.42&&cat.y<lift.upper+height,ground=near&&cat.y<lift.lower+3.4;
    const ride=near&&lift.ride;
    if(receptionDetail){
      if(near||guest&&Math.hypot(guest.x-x,guest.z-z)<24){
        const fraction=ride?(cat.y-lift.lower)/(lift.upper-lift.lower):above?1:0;
        receptionDetail.prepare(!!ground)?.(fraction);
      }else receptionDetail.release();
    }
    // A walking bird can visit reception. Only the cat calls the lift.
    entrance(guest&&abs(guest.y-lift.lower)<3.4&&abs(lift.depth(guest)-5.21)<4.97&&abs(lift.side(guest))<2.88,dt);
    const ready=side<1.96&&(!ride||ride.t<.47||ride.leaving);
    moveCar(ride?cat.y-g.position.y:above?y:lo,ride,
      ready&&ground&&d>-.25&&d<4.44,ready&&above&&d<.25&&d>-4.44,dt);
    lift.blackout=0;
    if(!ride&&(!above||extended&&!lift.privateVisit)){
      if(shop)shop.visible=false;
      if(party)contents.current?.stop();
      contents.release();
      return;
    }
    const work=contents.prepare(above);
    if(drum)work?.update(time,dt);
    else{
      shop.visible=!!work&&cat.y>lift.upper-5;
      if(shop.visible)lift.blackout=work(time,lift.side(cat)-lift.danceSide,d-(lift.dance??0),cat.y-lift.upper,step)||0;
    }
  });
  return lift;
}
