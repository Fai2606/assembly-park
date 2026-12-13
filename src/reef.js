import * as T from '../vendor/three.module.min.js';
import { kitten,coats } from './kittens.js?v=31.4';
import { Figure,elephant } from './menagerie.js?v=31.4';
import { colossi } from './places.js?v=32.9';
import { lake } from './track.js?v=13';
import { hatch } from './passage.js?v=32';
const {cos,sin,PI,atan2,hypot}=Math, tau=2*PI;
const sand=0xffdb8c,cream=0xfff5cd,ink=0x24263a,gold=0xffbb28,aqua=0x20caba,blue=0x1a678f;
const sides=[-1,1];
function node(parent,name,x=0,y=0,z=0) {
  const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g;
}
function cloth(m,c,a,b,d,e) {m.tri(c,a,b,d);m.tri(c,a,d,e);}
function groundShade(parent,x,z,w,d){
  const mesh=new T.Mesh(shadeCircle,shadeInk);
  mesh.rotation.x=-PI/2;mesh.scale.set(w,d,1);mesh.position.set(x,.053,z);
  mesh.userData.pavement=true;parent.add(mesh);
}
const shadeCircle=new T.CircleGeometry(1,24);
const shadeInk=new T.MeshBasicMaterial({color:0x364c6b,transparent:true,depthWrite:false,opacity:.18});

function treasure(parent,x,z,turn,size){
  const g=node(parent,'Doubloon chest',x,0,z);
  g.rotation.y=turn;g.scale.setScalar(size);
  const oak=0x90402d,m=new Figure(g);
  m.block(oak,0,.71,0,3.75,1.49,2.23);
  for(const h of [.17,1.38])m.box(gold,0,h,0,3.9,.23,2.38);
  m.block(gold,0,1.21,1.19,.59,.67,.135);
  m.block(ink,0,1.28,1.269,.164,.248,.08);
  const lid=node(g,'Lid',0,1.44,-1.08);lid.rotation.x=-1.39;
  const l=new Figure(lid);
  l.block(oak,0,.34,1.11,3.76,.84,2.23,.36);
  l.box(gold,0,-.019,1.11,3.84,.168,2.27);
  l.box(0x643433,0,-.134,1.11,3.49,.089,1.923);
  for(const s of sides){
    m.box(gold,s*1.31,.71,0,.247,1.59,2.34);
    l.block(gold,s*1.31,.316,1.11,.29,.99,2.33);
  }
  for(let i=0;i<36;i++){
    const a=i*2.4,r=Math.sqrt(i/36);
    const u=1.42*r*cos(a),v=.83*r*sin(a);
    const h=1.84-.39*r+.079*sin(i*2);
    m.rod(i%3?gold:0xffec65,[u,1.38,v],[u,h,v],.24,.212,8);
    if(i%5===0)m.rod(i%2?0xfb3c51:aqua,[u,h,v],[u+.08,h+.346,v],.199,.072,5);
    if(i%2===0)m.rod(gold,[2*sin(i),0,2.4+cos(2*i)],[2*sin(i),.14,2.4+cos(2*i)],.26);
  }
  m.finish();l.finish();groundShade(g,0,0,2.5,1.68);
}
function crashSite(parent){
  const site=node(parent,'UFO wreck',89,lake.floor,-31);
  groundShade(site,0,0,33,31);
  const disc=node(site,'Crystal saucer',0,10.4,0);
  disc.rotation.y=-PI/4;
  disc.scale.setScalar(1.33);
  const m=new Figure(disc);
  const steel=0x778c9c,pearl=0xc8dcd7,red=0xd83c53,slate=0x34465d,foam=0x74f5dc;
  const polar=(a,r,h)=>[sin(a)*r,h,cos(a)*r];
  // A continuous annular hull with a wide open section towards the lake.
  // The same entrance and floor triangles guide the submarine camera.
  const profile=[[12,-4.56,ink],[16,-3.23,steel],[22,-1.58,slate],
    [23.9,-.68,red],[24,.31,ink],[23.6,.64,pearl],[21,1.49,red],
    [12.5,4.56,pearl],[12,4.97,steel],[12,3.96,slate],[12,3.76,foam],
    [12,-3.49,blue],[12,-3.68,foam],[12,-4.56,slate]];
  const section=angle=>profile.map(([r,h])=>polar(angle,r,h));
  const glow=new Figure(disc);
  for(let j=0;j<48;j++){
    const a=tau*j/48,b=tau*(j+1)/48;
    m.tri(slate,[0,-4.56,0],polar(a,12,-4.56),polar(b,12,-4.56));
    m.tri(ink,[0,4.92,0],polar(b,12,4.92),polar(a,12,4.92));
    if(j<4||j>=44)continue;
    const u=section(a),v=section(b);
    for(let k=1;k<u.length;k++){
      const color=k===7&&j%4===1?0xa5bdc1:profile[k][2];
      cloth(color===foam?glow:m,color,u[k-1],u[k],v[k],v[k-1]);
    }
    if(j===4||j===43){
      const rim=j===4?u:v;
      for(let i=1;i<rim.length-1;i++)m.tri(slate,rim[0],rim[i],rim[i+1]);
      const angle=j===4?a:b;
      for(let i=0;i<4;i++){
        const r=12.1+2.64*i,y=4.24-.9*i;
        glow.rod(i%2?cream:foam,polar(angle,r,y),polar(angle,r,-y),.176,.176,8);
      }
    }
    if(j%2===0)glow.rod(j%6?foam:gold,polar(a,23.62,-.16),polar(a,24.19,-.16),.337,.282,9);
    if(j%3===0){
      m.rod(steel,polar(a,12,4.54),polar(a,21.3,1.37),.104);
      m.rod(steel,polar(a,11.84,-4.56),polar(a,11.84,4.97),.223);
    }
  }
  // A low dais leaves a full turning circle around the luminous geode.
  m.rod(ink,[0,-4.6,0],[0,-3.95,0],3.92,3.46,24);
  glow.rod(foam,[0,-3.97,0],[0,-3.8,0],3.49,3.39,24);
  m.rod(steel,[0,-3.8,0],[0,-3.62,0],3.39,3.21,24);
  // An asymmetric milky quartz. Rotate and offset the rings independently
  // so each broad face breaks the light at a different angle.
  const geode=new Figure(disc);
  const facets=[0xeafff6,0xa9d8cf,0xc9efdf,0x90cec2,0xd8eee5,0x70b9af,0xebfff9];
  function crystal(x,y,z,r,h,turn){
    const rings=[[0,.47,0,0,0],[.24,.69,.05,-.08,.24],[.46,1,0,.02,-.11],
      [.713,.72,.045,-.16,.23],[.909,.44,-.099,-.07,-.12]];
    const sections=rings.map(([t,rad,u,v,a],k)=>Array.from({length:7},(_,i)=>{
      const b=i*tau/7+turn+a;
      const reach=r*rad*(1+.121*sin(i*3.19+turn+k*4.26));
      return [x+r*u+reach*sin(b),y+h*(t+(k?.059*sin(i*4.7+k+turn):0)),z+r*v+reach*cos(b)];
    }));
    for(let i=0;i<7;i++){
      const j=(i+1)%7;
      for(let k=1;k<sections.length;k++){
        const a=sections[k-1],b=sections[k];
        geode.tri(facets[(i*3+k*2)%7],a[i],a[j],b[i]);
        geode.tri(facets[(i*2+k+2)%7],a[j],b[j],b[i]);
      }
      geode.tri(facets[i%3],sections[4][i],sections[4][j],[x+.098*r,y+h,z-.18*r]);
    }
  }
  crystal(0,-3.65,0,2.54,7.53,.14);
  for(let j=0;j<7;j++){
    const a=j*2.55;
    crystal(1.82*sin(a),-3.66,1.83*cos(a),.42+.23*sin(a),.69+.47*cos(4*a),a);
  }
  geode.finish();
  const quartz=disc.children.at(-1);
  quartz.name='Sea glass';
  quartz.material=new T.MeshPhongMaterial({vertexColors:true,flatShading:true,
    specular:0xd8ffef,shininess:23,emissive:0x84bfb2,emissiveIntensity:.46,side:T.DoubleSide});
  // A soft core of light at the waist, inside the facets.
  const xyz=quartz.geometry.attributes.position,colors=quartz.geometry.attributes.color;
  const core=new T.Color(0x58b5aa);
  for(let i=0;i<xyz.count;i++){
    const a=.57*Math.exp(-((xyz.getY(i)+.21)**2)*.41);
    const tint=new T.Color().fromBufferAttribute(colors,i).lerp(core,a);
    colors.setXYZ(i,tint.r,tint.g,tint.b);
  }
  glow.finish().children.at(-1).material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const canvas=document.createElement('canvas');canvas.width=canvas.height=96;
  const ctx=canvas.getContext('2d'),fade=ctx.createRadialGradient(48,48,0,48,48,48);
  fade.addColorStop(0,'#ffffff');fade.addColorStop(.29,'#ffffff80');fade.addColorStop(1,'#ffffff00');
  ctx.fillStyle=fade;ctx.fillRect(0,0,96,96);
  const light=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(canvas),color:0x98f5db,
    opacity:.43,depthWrite:false,transparent:true,blending:T.AdditiveBlending}));
  light.position.set(0,.13,0);light.scale.set(12,13,1);disc.add(light);
  for(const [y,y2,r,r2,c] of [[4.96,5.51,10.17,10.24,red],[5.5,6.26,9.86,9.24,slate],
    [6.25,9.42,9.08,7.68,0x247497],[9.41,11.4,7.71,5.39,0x499daf],[11.39,12.27,5.41,2.81,0x78b5ba],
    [12.26,12.59,2.87,2.3,pearl]])m.rod(c,[0,y,0],[0,y2,0],r,r2,32);
  for(let j=0;j<12;j++){
    const a=tau*j/12;
    m.rod(steel,polar(a,9.04,6.06),polar(a,7.72,9.48),.178);
    m.rod(steel,polar(a,7.72,9.48),polar(a,5.41,11.46),.178);
    m.rod(steel,polar(a,5.41,11.46),polar(a,2.76,12.31),.178);
  }
  for(const points of [[[.08,9.92,7.19],[-1.44,8.89,7.99],[-.39,8.51,8.19],[-2.14,6.18,8.92]],
    [[-.39,8.51,8.19],[1.61,7.22,8.55],[1.77,6.2,8.95]]])
    for(let i=1;i<points.length;i++)m.rod(slate,points[i-1],points[i],.103);
  m.rod(slate,[0,12.46,0],[-1.17,15.4,0],.24);
  m.rod(slate,[-1.17,15.4,0],[-4.28,16.02,.213],.24);
  m.rod(red,[-4.73,16.08,.23],[-3.98,15.996,.183],.67,.56,10);
  m.finish();
  // A sheared-off turbine and a curled section of the outer rim on the sand.
  const pod=node(site,'Detached ion drive',4,2.33,29);
  pod.rotation.set(-.18,-.63,.13);
  const f=new Figure(pod);
  for(const [z,z2,r,r2,c] of [[-5,1,2.34,3,steel],[.98,1.52,3.28,3.26,red],[1.51,2.01,2.97,3.1,pearl],
    [2,2.11,2.69,2.69,ink],[2.1,2.48,1.29,.77,aqua]])f.rod(c,[0,0,z],[0,0,z2],r,r2,16);
  for(let i=0;i<10;i++){
    const a=tau*i/10;
    f.rod(steel,[sin(a),cos(a),2.16],[2.51*sin(a+.25),2.51*cos(a+.25),2.24],.093,.32,6);
  }
  f.finish();
  const panel=node(site,'Rim fragment',-31,1,7);
  panel.rotation.set(-.35,-.61,-.23);
  const skin=new Figure(panel);
  skin.block(pearl,0,0,0,9.7,1.9,4.26,.33);
  skin.block(red,0,0,1.33,9.91,2.08,.74);
  skin.finish();
}
function guardian(site,x,z,turn){
  const g=node(site,'Stone sentinel',x,0,z);g.rotation.y=turn;
  const m=new Figure(g),dark=0x376779,c=0x73a798;
  m.block(dark,0,1.38,0,8,3,6,.28);
  m.form(c,0,0,0,[[2.5,6,5],[7,5,5],[15,6,5],[16,4,4]],.4);
  m.block(dark,0,15,0,6.8,1.6,5.81);
  m.block(gold,0,14.34,0,6.86,.25,5.86);
  m.block(dark,0,6.35,2.42,3.04,.57,.88);
  for(const s of sides){
    m.block(dark,1.39*s,10.44,2.46,1.77,1,.75);
    m.block(aqua,1.39*s,10.38,2.861,.77,.288,.096);
    m.block(c,1.39*s,11.42,2.61,2.6,.926,1.34);
    m.rod(gold,[s*2.66,9.2,.49],[s*3.3,9.21,.49],1.28,1.04,10);
  }
  m.form(c,0,0,2.72,[[7.9,1.6,2.88],[11.87,.824,1.66]],.29);
  m.finish();groundShade(g,0,0,5,4);
}
const throneTravel=9.35;
// Carved limestone, darker recesses and a weathered bronze diadem.
function seaKing(site){
  const g=node(site,'King of the tides',0,4.35,0);
  g.scale.setScalar(1.025);
  const m=new Figure(g);
  const jade=0x93b5a5,pale=0xc6cfb6,rock=0x375e64,hair=0x547b74;
  const beard=0x719087,shadow=0x304949,bronze=0xba9749,rim=0xe5c97e;
  m.block(rock,0,.41,0,9.2,.86,8.7,.24);
  m.block(pale,0,.98,0,8.86,.36,8.43,.24);
  m.block(hair,0,2.19,-.5,5.8,2.21,3.66);
  for(let j=-6;j<=6;j++){
    const a=j*.189;
    m.rod(j%2?hair:rock,[0,3,-2.2],[4.76*sin(a),5.12+4.72*cos(a),-2.2],.42,.54,8);
  }
  m.form(jade,0,0,0,[[3.25,3.98,2.57],[4.52,3.22,2.16],[5.26,3.08,2.09],
    [6.5,4.74,2.61],[7.19,4.86,2.21],[7.81,1.69,1.76],[8.58,1.28,1.29]],.4);
  m.form(rock,0,0,.55,[[1.29,3.88,1.65],[2.86,4.46,2.71],[3.74,4.45,3.45],[4.63,3.49,2.54,-.5]],.36);
  m.block(bronze,0,4.58,.14,3.41,.215,2.221);
  for(const s of sides){
    // Seated knees, sandalled feet and pleats gathering across the lap.
    m.block(jade,s*1.37,1.41,2.01,1.014,.54,1.33,.36);
    m.form(hair,1.32*s,0,1.5,[[1.57,1.27,1.19],[3.23,1.43,1.52,.471],
      [3.87,1.67,1.88,.319],[4.41,1.26,1.36,.16]],.49);
    for(let j=-1;j<=1;j++){
      const x=s*(1.29+.364*j);
      m.rod(j?rock:beard,[x,3.62,2.623-.155*Math.abs(j)],[x-.15*s,1.62,2.08],.148,.09);
      m.rod(beard,[0,3.4+.28*j,2.27],[x,3.96+.13*j,2.38],.146,.125);
    }
    m.block(jade,s*1.02,6.87,1.12,2.057,1.233,.714,.48);
    m.rod(pale,[s*.14,7.26,1.39],[s*1.7,7.37,1.02],.097,.178);
    m.rod(jade,[s*1.97,6.93,0],[s*2.81,5.11,.447],.842,.591,9);
    const y=s<0?6.21:4.85;
    m.rod(jade,[s*2.81,5.11,.447],[s*2.83,y,2.018],.632,.404,9);
    m.rod(bronze,[s*2.823,y-.18*s,1.61],[s*2.829,y-.055*s,1.89],.508,.488,10);
    m.block(jade,s*2.83,y,2.19,.821,.907,.798,.42);
    for(let j=-1;j<=1;j++)m.block(pale,s*2.824,y+.214*j,2.537,.686,.198,.247,.32);
  }
  const startHead=m.xyz.length;
  // The core stops behind the eye sockets. Each half of the face folds
  // inward below the brow and back out along the cheekbone.
  m.form(pale,0,0,.235,[[7.73,1.28,1.46],[8.38,2.13,1.73],[8.98,2.22,1.81],[9.93,2.06,1.72]],.32);
  m.form(beard,0,0,1.02,[[6.8,.52,.65,.45],[7.18,1.55,1.08,.32],
    [7.96,2.34,1.29,.11],[8.52,2.09,1.13,.02]],.46);
  for(const s of sides){
    let last;
    for(const [y,p,q,u,v,c] of [
      [8.31,1.69,1.59,1.49,1.04,pale],
      [8.78,1.78,1.49,1.54,1.06,pale],
      [8.96,1.76,1.29,1.35,1.08,beard],
      [9.12,1.69,1.25,1.29,1.09,hair],
      [9.26,1.62,1.62,1.58,1.1,beard],
      [9.76,1.51,1.52,1.44,1.03,pale]
    ]){
      const row=[[0,y,p],[s*.208,y,q],[s*.771,y+.077,u],[s*1.05,y,v]];
      if(last)for(let i=0;i<3;i++)cloth(m,i===1?c:pale,last[i],last[i+1],row[i+1],row[i]);
      last=row;
    }
    m.rod(hair,[s*.826,9.44,0],[s*1.407,7.56,-.24],.646,.59,9);
    m.rod(hair,[s*1.028,9.65,.43],[s*1.34,8.02,.22],.439,.58,10);
    m.rod(hair,[s*.09,8.36,1.75],[s*.86,8.03,1.54],.186,.107,8);
    m.rod(beard,[s*.67,7.97,1.64],[s*.29,7.07,1.8],.158,.084,6);
  }
  m.form(pale,0,0,1.61,[[8.42,.46,.44],[8.57,.52,.77],[9.36,.263,.19,-.065]],.38);
  m.rod(shadow,[-.325,8.025,1.788],[.325,8.025,1.788],.036);
  m.rod(bronze,[0,9.694,.377],[0,10.012,.377],1.465,1.507,16);
  m.rod(rim,[0,9.686,.377],[0,9.766,.377],1.489,1.49,16);
  for(let j=-5;j<=5;j++){
    const a=j*.489,r=1.43;
    const h=11.36-.938*Math.abs(sin(a))+.15*cos(a*6);
    m.rod(bronze,[r*sin(a),9.968,.377+r*cos(a)],[1.7*sin(a),h,.377+1.7*cos(a)],.297,.018,5);
  }
  m.rod(rim,[0,9.924,1.76],[0,9.924,1.978],.329,.286,6);
  m.rod(0x239e91,[0,9.924,1.974],[0,9.924,2.1],.221,.167,6);
  // Keep the base of the beard seated against the chest.
  for(let i=startHead;i<m.xyz.length;i+=3){
    m.xyz[i]*=.81;
    m.xyz[i+1]=7.37+(m.xyz[i+1]-7.37)*.84;
    m.xyz[i+2]=.51+(m.xyz[i+2]-.51)*.9;
  }
  // Allow the raised staff room below the lintel and between the columns.
  const x=-2.81,z=2.347;
  m.rod(bronze,[x,1.07,z],[x,10.76,z],.116,.11,10);
  for(const y of [1.46,5.49,6.901,8.22,8.52])m.rod(rim,[x,y,z],[x,y+.147,z],.195,.192,9);
  for(const j of [-1,0,1]){
    const u=x+j*.84,y=j?9.94:10.54;
    if(j){
      m.rod(bronze,[x,8.446,z],[u,9.203,z],.156,.133);
      m.rod(bronze,[u,9.17,z],[u,y,z],.133,.103);
    }
    m.rod(rim,[u,y-.17,z],[u,y+.193,z],.101,.281,6);
    m.rod(rim,[u,y+.19,z],[u+j*.07,y+1.111,z],.281,.012,6);
  }
  // One rigid mesh. Its collision bounds include the entire slide.
  const body=m.finish().children.at(-1);
  body.userData.slideX=throneTravel*site.scale.x;
  return g;
}
function sanctum(parent) {
  const site=node(parent,'Temple of the Sun',hatch.x,hatch.y,hatch.z);
  site.scale.setScalar(1.26);
  const stone=0xb8cca7,deep=0x64958f;
  const f=new Figure(site);
  const r=hatch.r/site.scale.x;
  // Open all six steps down the centre. Close the four corners of the
  // square well with stone voussoirs, leaving a round mouth under the plinth.
  for(let j=0;j<6;j++){
    const w=18.5-j*.85,d=11.5-j*.855,c=j%2?stone:deep,y=.38+j*.713;
    for(const s of sides){
      f.box(c,s*(w+r)/2,y,0,w-r,.77,2*d);
      f.box(c,0,y,s*(d+r)/2,2*r,.77,d-r);
    }
  }
  const throat=node(site,'Tidal shaft');
  const well=new Figure(throat),lamps=new Figure(throat);
  const at=(a,r,y)=>[r*cos(a),y,r*sin(a)],lip=4.33;
  for(let i=0;i<48;i++){
    const a=tau*i/48,b=tau*(i+1)/48;
    const corner=t=>at(t,r/Math.max(Math.abs(cos(t)),Math.abs(sin(t))),lip);
    cloth(well,stone,corner(a),corner(b),at(b,r,lip),at(a,r,lip));
    const strip=(m,c,rad,h,next,k)=>cloth(m,c,at(a,rad,h),at(b,rad,h),at(b,next,k),at(a,next,k));
    strip(well,i%4?0x20475a:0x356b71,r,lip,r,3.3);
    strip(well,i%3?deep:gold,r+.36,lip+.018,r-.03,lip+.018);
    strip(well,0x96743a,r-.03,lip+.018,r-.03,lip-.23);
    strip(lamps,i%3?0x40e0cf:0xe4ffcf,r-.04,4.01,r-.04,3.90);
  }
  well.finish();lamps.finish().children.at(-1).material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  throat.children.forEach(o=>o.userData.pavement=true);
  for(const s of sides)for(let j=-3;j<=3;j++){
    // Keep the centre span clear across the full travel of the throne.
    if(j===0||(s>0&&Math.abs(j)===1))continue;
    const x=s>0?Math.sign(j)*(Math.abs(j)===2?9.86:13.19):j*4.28,z=s*6.23;
    const h=j===-2&&s>0?8.6:16.2;
    f.block(deep,x,4.72,z,3.1,.89,3.1);
    f.rod(stone,[x,4.9,z],[x,h,z],1.18,.938,12);
    for(const y of [5,5.6,h-.34,h+.16])f.rod(y===5||y===h+.16?deep:gold,[x,y,z],[x,y+.333,z],1.235,1.235,12);
    f.box(stone,x,h+.69,z,2.9,.64,2.9);
  }
  // A single stepped cornice. The frieze, gold trim and stone lip share
  // edges so no two colours compete for the same depth on either face.
  const rim=(y,x,z)=>[[-x,y,z],[-x,y,-z],[x,y,-z],[x,y,z]];
  let edge=rim(16.97,15,7.65);
  cloth(f,deep,...edge);
  for(const [y,x,z,c] of [
    [18.35,15,7.65,deep],
    [18.35,15.5,7.78,gold],[18.81,15.5,7.78,gold],
    [18.81,16,7.93,stone],[19.27,16,7.93,stone]
  ]){
    const next=rim(y,x,z);
    f.join(c,edge,next);
    edge=next;
  }
  cloth(f,stone,...edge.reverse());
  for(const s of sides){
    f.tri(stone,[-15,19,7.45*s],[15,19,7.45*s],[0,25,7.45*s]);
    cloth(f,deep,[s*16,19,8],[s*16,19,-8],[0,25,-8],[0,25,8]);
    f.rod(stone,[s*16,19,8],[0,25,8],.41);
    for(let k=0;k<6;k++)f.box(gold,s*(2+k*2.14),17.66,7.72,.9,.79,.28);
  }
  f.rod(gold,[0,21.45,7.43],[0,21.45,7.88],2.1,2.1,16);
  f.rod(aqua,[0,21.45,7.91],[0,21.45,8.17],1.51,1.51,12);
  for(const s of sides) {
    guardian(site,19*s,13,-s*.38);
    for(let k=0;k<3;k++){
      const x=12*s,z=17+k*7;
      f.rod(stone,[x,0,z],[x,6+(k%2)*4,z],1.46,1.23,9);
      f.rod(deep,[x,5.98+(k%2)*4,z],[x,7.16+(k%2)*4,z],1.93,1.93,9);
    }
  }
  f.finish();treasure(site,-7,17,.02,1.32);
  return seaKing(site);
}

// The red cap sinks into a striped drum. Everything stays below the
// submarine's minimum keel height, even before the switch is pressed.
function circusButton(court){
  const drum=new Figure(court),cap=new Figure(court);
  const red=0xeb2439,navy=0x143475;
  const at=(a,r,y)=>[sin(a)*r,y,-cos(a)*r];
  const n=48;
  for(let i=0;i<n;i++){
    const a=i*tau/n,b=(i+1)*tau/n;
    const band=(m,c,r,y,R,h)=>cloth(m,c,at(a,r,y),at(b,r,y),at(b,R,h),at(a,R,h));
    band(drum,navy,7.18,0,7.18,.56);
    band(drum,gold,7.18,.56,6.89,.88);
    band(drum,i%4<2?red:cream,6.89,.88,6.42,2.83);
    band(drum,navy,6.42,2.83,6.56,3.47);
    band(drum,gold,6.56,3.47,6.36,3.78);
    band(drum,navy,6.36,3.78,5.07,3.94);
    band(drum,gold,5.07,3.94,4.84,3.94);
    band(drum,ink,4.84,3.94,4.69,3.54);
    if(i%2===0)drum.rod(cream,at(a,5.72,3.85),at(a,5.72,4.09),.22,.154,8);
    band(cap,0xb61932,4.71,3.49,4.71,5.25);
    band(cap,red,4.71,5.25,4.48,5.66);
    band(cap,0xff5451,4.48,5.66,4.13,5.88);
    cap.tri(red,at(a,4.13,5.88),at(b,4.13,5.88),[0,5.88,0]);
  }
  // Gilt star with a folded centre, readable from either approach.
  const tip=i=>at(i*tau/10,i%2?1.45:3.42,5.905);
  for(let i=0;i<10;i++)cap.tri(i%2?gold:0xffec93,tip(i),tip(i+1),[0,6.04,0]);
  drum.finish().children.at(-1).userData.pavement=true;
  const button=cap.finish().children.at(-1);
  button.name='Star switch';
  button.userData.pavement=true;
  return button;
}
function wakeWatchers(sites){
  const court=colossi(sites),sentinels=court.children.slice();
  const marks=new Figure(court),eyes=[];
  const stone=0x277580,light=0xffe29c;
  for(const [i,guardian] of sentinels.entries()){
    const a=(i+.5)*tau/sentinels.length;
    const point=(r,v)=>[r*sin(a+v),.114,r*cos(a+v)];
    marks.tri(stone,point(7,0),point(8,-.175),point(8,.175));
    marks.tri(gold,point(11,0),point(8,-.175),point(8,.175));
    const mask=new Figure(guardian);
    for(const s of sides)mask.block(light,s*1.24,13.83,2.603,1.19,.182,.041);
    const lamp=mask.finish().children.at(-1);
    lamp.material=new T.MeshBasicMaterial({color:light,transparent:true,depthWrite:false});
    lamp.visible=false;lamp.userData.pavement=true;eyes.push(lamp);
  }
  marks.finish().children.at(-1).userData.pavement=true;
  const button=circusButton(court);
  const bubbles=new T.InstancedMesh(new T.SphereGeometry(1,12,8),
    new T.MeshPhongMaterial({color:0xa0f4ff,specular:0xffffff,shininess:28,
      transparent:true,opacity:.53,depthWrite:false}),108);
  bubbles.name='Watchers bubble curtain';bubbles.visible=false;
  bubbles.frustumCulled=false;bubbles.userData.pavement=true;court.add(bubbles);
  const pose=new T.Object3D();
  function wake(u){
    const fade=1-T.MathUtils.smoothstep(u,7,9);
    eyes.forEach((lamp,j)=>{
      const intensity=T.MathUtils.smoothstep(u,.202*j,.202*j+.38)*fade;
      lamp.visible=intensity>0;lamp.material.opacity=intensity;
    });
    bubbles.visible=u>.35&&u<9;
    if(!bubbles.visible)return;
    let count=0;
    for(let j=0;j<108;j++){
      const t=u-.35-(j%9)*.202-Math.floor(j/9)*.226;
      if(t<0)continue;
      const a=(j+.5)*tau/9+.32*sin(j*17)+.19*t;
      const r=12.35-.72*t+1.23*cos(j*4+t);
      pose.position.set(r*sin(a),t*(4.53+sin(j*8)),r*cos(a));
      pose.scale.setScalar((.35+.217*cos(j*4.1))*T.MathUtils.smoothstep(t,0,.27)*fade);
      pose.updateMatrix();bubbles.setMatrixAt(count++,pose.matrix);
    }
    bubbles.count=count;bubbles.instanceMatrix.needsUpdate=true;
  }
  return {button,wake};
}

function templeGate(king,{button,wake}){
  const centre=button.getWorldPosition(new T.Vector3());
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const slideStart=.92,slideEnd=3.28;
  let age=null;
  function place(t){
    button.position.y=-1.73*T.MathUtils.smootherstep(t,0,.36);
    king.position.x=throneTravel*T.MathUtils.smootherstep(t,slideStart,slideEnd);
    king.updateWorldMatrix(true,true);
  }
  return {
    get open(){return age!==null&&age>=slideEnd;},
    get pressing(){return age!==null&&age<4.05;},
    // The direct hall preview starts on the far side of the lock.
    previewHall(){age=9;place(age);wake(age);},
    tap(camera,x,y,sub){
      if(age!==null||centre.distanceToSquared(sub)>24*24)return false;
      const ray=new T.Raycaster();
      ray.setFromCamera({x,y},camera);
      if(!ray.intersectObject(button,false).length)return false;
      age=0;
      return true;
    },
    update(dt,sub){
      if(age===null){
        if(!sub||sub.y>centre.y+7.65||Math.hypot(sub.x-centre.x,sub.z-centre.z)>4.36)return;
        age=0;
      }
      if(age>=9)return;
      if(age<slideEnd)place(age+dt);
      age=Math.min(9,age+dt);
      wake(age);
    },
    // The court is far from the temple. Show the seal opening, then
    // return control at the exact spot where the driver pressed the cap.
    reveal(camera){
      if(age<.51)return;
      const progress=T.MathUtils.clamp((age-slideStart)/(slideEnd-slideStart),0,1);
      const shake=reduced.matches?0:sin(PI*progress);
      const portrait=camera.aspect<.9;
      const pan=T.MathUtils.smoothstep(progress,0,1);
      const distance=portrait?Math.max(22,10.8/camera.aspect):17.75;
      camera.position.set(hatch.x+4.6,hatch.y+19.55,hatch.z+distance);
      camera.lookAt(hatch.x+3.45+pan*1.95,hatch.y+12.6-pan*2.18,hatch.z);
      // Apply the rumble after aiming so the centre of the shot moves too.
      camera.translateX(shake*.127*sin(74*age));
      camera.translateY(shake*.096*sin(49*age));
      camera.rotateZ(shake*.007*sin(61*age));
    }
  };
}
export function buildReef(root){
  const sites=node(root,'Expedition sites');
  crashSite(sites);
  return {sites,gate:templeGate(sanctum(sites),wakeWatchers(sites))};
}

// Flukes and paired fins pivot independently of a swimmer's world heading.
function whale(g) {
  const m=new Figure(g),coat=0x315b86,belly=0xd2ece4;
  // One hull, including the lip and the two end caps. Separate closed
  // jaw and body meshes used to put two faces on the same nose plane.
  // Each station gives z, half-width, keel, lip height and crown.
  const sections=[
    [-8,.74,-.75,-.62,.64],[-5,1.58,-1.68,-1.33,1.85],
    [-1,2.645,-2.53,-1.68,2.67],[3,2.72,-2.84,-1.42,2.72],
    [5.4,2.69,-2.65,-1.26,2.51],[6.65,2.57,-2.33,-.97,2.1],
    [8,2.206,-1.66,-.5,1.37],[8.86,1.38,-1.09,-.218,.83],
    [9.16,.81,-.84,-.165,.574]
  ];
  const jawline=0x1e405f;
  const rings=sections.map(([z,w,lo,lip,hi],i)=>{
    const chin=lip-lo,gap=i<4?.018:.063;
    return sides.map(s=>[
      [s*w*.44,lo,z],[s*w*.81,lo+.32*chin,z],
      [s*w*.956,lo+.65*chin,z],[s*w*.984,lip,z],
      [s*w*.985,lip+gap,z],[s*w,lip+.31*(hi-lip),z],
      [s*w,hi-.345*(hi-lip),z],[s*w*.44,hi,z]
    ]);
  });
  for(let i=0;i<rings.length;i++){
    const [left,right]=rings[i];
    const last=i===rings.length-1;
    for(let j=0;j<left.length-1;j++){
      const c=j<3?belly:j===3&&i>=5?jawline:coat;
      if(!i){
        cloth(m,coat,left[j],left[j+1],right[j+1],right[j]);
        continue;
      }
      if(last)cloth(m,c,left[j],right[j],right[j+1],left[j+1]);
      const [a,b]=rings[i-1],tone=i===1?coat:c;
      cloth(m,tone,a[j],left[j],left[j+1],a[j+1]);
      cloth(m,tone,b[j],b[j+1],right[j+1],right[j]);
    }
    if(!i)continue;
    const [prevL,prevR]=rings[i-1];
    cloth(m,i===1?coat:belly,prevL[0],prevR[0],right[0],left[0]);
    cloth(m,coat,prevL[7],left[7],right[7],prevR[7]);
  }
  m.tri(coat,[0,1.65,-5.36],[0,3.44,-5.69],[0,2.19,-2.35]);
  const tail=node(g,'Flukes',0,0,-7.3),l=new Figure(tail);
  l.outline(coat,[[-5,.05,.52,.88],[-2,-.47,.58,1.3],[.61,-.864,.921,1.92]],.43);
  const fins=[];
  for(const s of sides){
    m.eye(s,2.65,-.111,5.53,.159);
    cloth(l,coat,[0,.66,-3],[4.86*s,.433,-6.68],[s*.88,.36,-5.9],[0,.227,-5.35]);
    l.tri(coat,[0,.66,-3],[s*3.16,.67,-4.55],[s*4.86,.433,-6.68]);
    const fin=node(g,'Flipper',s*2,-.56,2);fins.push({fin,s});
    const f=new Figure(fin);
    f.rod(coat,[0,0,0],[s*2,-.51,-1.26],.76,.78);
    f.rod(coat,[s*2,-.51,-1.26],[s*4,-.97,-4.59],.78,.118);
    f.finish();
  }
  l.finish();m.finish();
  return t=>{tail.rotation.x=.39*sin(t*1.8);for(const {fin,s} of fins)fin.rotation.z=s*.233*cos(t*1.4);};
}

// Rounded paddle tail, paired flippers and a divided, bristled muzzle.
function manatee(g,k){
  const back=k===8?0x819895:0x839599,fin=0x72898e,mouth=0x536970;
  const m=new Figure(g);
  m.plumage(back,[[-2.1,-.035,.27,.21],[-1.68,0,.478,.41],[-1.24,.02,.636,.636],
    [-.6,.02,.781,.771],[.07,0,.807,.812],[.69,0,.776,.773],[1.08,.05,.675,.699],
    [1.43,.13,.567,.556],[1.71,.15,.532,.521],[1.98,.146,.49,.476],
    [2.23,.06,.428,.377],[2.4,-.029,.35,.25],[2.51,-.079,.226,.157]],false,20);
  const flippers=[];
  m.plumage(mouth,[[1.96,-.21,.34,.17],[2.31,-.325,.383,.175],
    [2.54,-.35,.301,.103],[2.625,-.32,.151,.059]]);
  for(const s of sides){
    m.plumage(0x9eaeac,[[2.06,-.126,.223,.154,s*.196],[2.26,-.084,.268,.241,s*.199],
      [2.47,-.099,.262,.219,s*.204],[2.638,-.142,.193,.154,s*.17],
      [2.698,-.173,.092,.077,s*.139]],false,14);
    m.rod(0x24383c,[.471*s,.182,1.979],[s*.507,.182,1.998],.049,.044,10);
    m.rod(mouth,[s*.129,.105,2.487],[s*.13,.154,2.52],.052,.039,10);
    for(let j=0;j<5;j++){
      const u=.164+.044*j;
      m.rod(0xd4d9c8,[s*u,-.11-.029*(j%2),2.63-.014*j],
        [s*(u+.056),-.165-.037*(j%2),2.747-.021*j],.009,.004,4);
    }
    const finRoot=node(g,'Fore flipper',s*.596,-.132,1.181);
    const blade=new Figure(finRoot);
    blade.plumage(fin,[[-.931,-.647,.056,.093,s*.56],[-.864,-.59,.116,.214,s*.52],
      [-.665,-.447,.123,.288,.472*s],[-.341,-.21,.123,.25,.286*s],
      [-.15,-.08,.174,.201,.151*s],[.087,0,.115,.16,0]],true);
    blade.finish();flippers.push(finRoot);
  }
  m.finish();
  const tail=node(g,'Paddle',0,-.027,-1.86),paddle=new Figure(tail);
  paddle.plumage(fin,[[-1.71,-.026,.094,.025],[-1.644,-.014,.352,.043],
    [-1.47,0,.573,.089],[-1.22,0,.72,.118],[-.933,0,.733,.123],
    [-.63,0,.607,.131],[-.34,0,.377,.147],[-.14,0,.281,.195],[.07,0,.275,.154]],false,18);
  paddle.finish();
  return t=>{
    tail.rotation.x=.318*sin(2.08*t);
    flippers.forEach((f,i)=>f.rotation.x=.15+.35*sin(1.48*t+.7*i));
  };
}

function turtle(g){
  const shell=0x77612c,green=0x81b153;
  const m=new Figure(g);
  m.outline(green,[[.64,-.31,.28,.72],[1.53,-.21,.34,.52],[1.85,-.12,.58,.741],[2.23,-.044,.48,.526]],.42);
  m.form(sand,0,0,0,[[-.469,1.295,2.1],[-.108,2.533,3.238],[.032,2.46,3.216]],.54);
  m.form(shell,0,0,0,[[-.018,2.44,3.211],[.399,2.24,2.964],[.78,1.144,1.746]],.6);
  for(let j=-1;j<=1;j++)m.rod(j===0?0xbe8a37:0x95a145,[0,.719,j*.619],[0,.829,j*.619],.327,.327,6);
  const joints=[];
  for(const s of sides){
    m.eye(s,.357,.32,1.971,.061);
    for(const u of sides){
      const fin=node(g,'Paddle',s*.887,-.118,u*.912);
      const f=new Figure(fin),len=u===1?1.73:.78;
      f.rod(green,[0,0,0],[s*len*.51,.011,-.22],.274,.241);
      f.rod(green,[s*len*.51,.011,-.22],[s*len,-.176,-.836],.241,.061);
      f.finish();joints.push({fin,s,u});
    }
    for(let j=-1;j<=1;j++){
      const x=s*(j?.795:1);
      m.rod(0xbd8d44,[x*.86,.29,j*.831],[x,.57,j*.756],.32,.292,6);
    }
  }
  m.finish();
  return t=>{for(const {fin,s,u} of joints){fin.rotation.z=s*.56*sin(2.46*t+u*.57);fin.rotation.y=s*.422*cos(2.46*t+u);}};
}

function grouper(g,k){
  const c=[0xe5ab34,0x8fc981,0x52b9bc][k%3],stripe=[0xa4433c,0x365e65,0x3c578e][k%3];
  const m=new Figure(g);
  m.outline(c,[[-2.6,-.31,.32,.32],[-2,-.67,.71,.567],[-1.71,-.989,.982,.76,stripe],
    [-1.14,-1.22,1.17,1.01],[-.75,-1.337,1.271,1.19,stripe],[0,-1.25,1.293,1.23],
    [.39,-1.19,1.23,1.21,stripe],[1,-.91,1.05,1.014],[1.26,-.78,.85,.934,stripe],[1.968,-.31,.27,.49]],.58);
  m.tri(stripe,[0,1.016,-1.616],[0,1.68,-1.655],[0,1.13,.86]);
  for(const s of sides){
    m.rod(cream,[s*.4,.244,1.21],[s*.49,.244,1.21],.199);
    m.eye(s,.508,.242,1.24,.118);
    m.tri(stripe,[s*.51,-.031,.26],[s*1.03,-.33,-.82],[s*.41,-.57,.063]);
  }
  const tail=node(g,'Caudal fin',0,0,-2.38);
  const f=new Figure(tail);
  cloth(f,stripe,[0,.172,0],[0,1.077,-1.11],[0,.016,-.81],[0,-.962,-1.09]);
  f.tri(c,[0,-.26,0],[0,.247,0],[0,-.951,-1.08]);
  f.finish();m.finish();
  return t=>tail.rotation.y=.66*sin(4*t);
}
function diver(g,k){
  // Fit the gear to the same joints used by the walking cat. The open
  // goggle rims leave the eyes, nose, whiskers and ear markings visible.
  const {root,body,head,tail,legs}=kitten(g,k%coats.length);
  root.scale.setScalar(1.79);
  body.position.y=0;
  const gear=new Figure(head);
  const rim=0x15618b;
  for(const s of sides){
    const round=(i,r,z)=>[s*.101+r*cos(i*PI/6),.014+.82*r*sin(i*PI/6),z];
    for(let i=0;i<12;i++){
      cloth(gear,rim,round(i,.095,.201),round(i+1,.095,.201),round(i+1,.095,.236),round(i,.095,.236));
      cloth(gear,aqua,round(i,.095,.236),round(i+1,.095,.236),round(i+1,.073,.236),round(i,.073,.236));
      cloth(gear,rim,round(i,.073,.236),round(i+1,.073,.236),round(i+1,.073,.201),round(i,.073,.201));
    }
    gear.rod(cream,round(3,.083,.237),round(4,.083,.237),.006);
    gear.rod(rim,[s*.187,.016,.219],[s*.241,.031,.065],.018);
    gear.rod(rim,[s*.241,.031,.065],[s*.198,.045,-.16],.018);
  }
  gear.block(rim,0,.023,.215,.049,.045,.036);
  gear.rod(cream,[-.232,.026,.093],[-.289,.343,-.051],.024);
  gear.rod(0xe6394d,[-.289,.339,-.05],[-.298,.401,-.078],.026);
  gear.finish();
  for(const {hip,front} of legs){
    if(front>0)continue;
    const fin=new Figure(hip);
    fin.block(rim,0,-.58,.031,.143,.107,.18,.34);
    fin.form(gold,0,0,0,[[-.885,.213,.043,.012],[-.78,.199,.061,.017],[-.606,.113,.095,.038]],.26);
    fin.finish();
  }
  return t=>{
    tail.rotation.set(-1.17+.115*sin(3*t),0,.185*sin(2.8*t));
    head.rotation.set(.103+.042*cos(2*t),.169*sin(1.81*t),.043*sin(1.5*t));
    for(const {hip,sign,front} of legs)
      hip.rotation.x=front>0?-.57+.52*sin(4*t+sign*1.52):1.15+.29*sin(4*t+sign*1.52);
  };
}

// Leave a clear circle of sand south of the underwater rail. The four
// independent legs share the same geometry and take turns bearing weight.
export const sandWalk={x:68,z:79,r:16.5};
export function snorkeller(root){
  const {x,z,r}=sandWalk,scale=8.16;
  const animal=node(root,'Snorkelling elephant',x+r,lake.floor,z);
  animal.scale.setScalar(scale);
  groundShade(animal,0,.05,.83,1.4);
  const body=node(animal,'Walking elephant'),head=node(body,'Mask and snorkel');
  const grey=0x93a3ba,shade=0x6e819d,m=new Figure(body),legs=[];
  const boot=new Figure(animal);
  boot.form(grey,0,0,0,[[0,.343,.36],[.105,.379,.42],[.436,.305,.327],[.81,.392,.446],[1.067,.44,.474]],.42);
  for(const i of [-1,0,1])boot.block(0xd5d7cf,.095*i,.052,.196-.024*Math.abs(i),.071,.081,.04,.32);
  const mesh=boot.finish().children.at(-1);
  elephant(m,{
    goggles:true,watch:()=>new Figure(head),
    leg(s,end){
      const h=legs.length?mesh.clone():mesh;
      if(legs.length)animal.add(h);
      legs.push({h,x:s*.364,z:end*.871,phase:(s>0?.5:0)+(end>0?.25:0)});
    }
  },grey,shade);
  m.finish();
  const gear=new Figure(head),glass=new Figure(head);
  // Oval glass with a shallow double gasket, following the cheeks.
  for(const s of sides){
    const pt=(u,v,d)=>[s*(.286+u*.929+d*.37),1.461+v,1.517-u*.37+d*.929];
    const ring=(i,r,d)=>pt(r*cos(i*PI/8),r*.844*sin(i*PI/8),d);
    for(let i=0;i<16;i++){
      const a=ring(i,.202,.07),b=ring(i+1,.202,.07);
      cloth(gear,blue,ring(i,.244,-.101),ring(i+1,.244,-.101),ring(i+1,.25,.07),ring(i,.25,.07));
      cloth(gear,gold,ring(i,.25,.07),ring(i+1,.25,.07),b,a);
      cloth(gear,ink,a,b,ring(i+1,.202,-.073),ring(i,.202,-.073));
      glass.tri(0xffffff,a,b,pt(0,0,.07));
    }
    gear.rod(ink,pt(.006,-.009,-.108),pt(.006,-.009,-.037),.059,.061,12);
    gear.rod(cream,pt(.025,.012,-.04),pt(.025,.012,-.031),.015,.015,7);
    gear.rod(cream,ring(4,.172,.073),ring(6,.17,.073),.009);
    gear.rod(blue,pt(.211,.016,-.027),[s*.47,1.53,1.021],.048,.063);
  }
  gear.block(gold,0,1.551,1.623,.176,.063,.06);
  const tip=[.736,2.505,1.098];
  const tube=[[.115,1.13,1.42],[.403,1.09,1.476],[.557,1.18,1.46],
    [.598,1.355,1.41],[.668,1.939,1.211],[.71,2.282,1.13],tip];
  for(let i=1;i<tube.length;i++){
    const c=i===6?blue:i===5?cream:gold;
    gear.rod(c,tube[i-1],tube[i],.069,.069,10);
    if(i<4)gear.rod(c,tube[i],[tube[i][0],tube[i][1]+.035,tube[i][2]],.074,.069,10);
  }
  gear.rod(ink,tip,[.736,2.511,1.098],.049,.049,10);
  gear.finish();
  glass.finish().children.at(-1).material=new T.MeshPhongMaterial({color:0x76eaff,transparent:true,
    side:T.DoubleSide,opacity:.3,depthWrite:false,shininess:65});
  const vent=new T.Vector3(),origin=new T.Vector3();
  let travel=0;
  function walk(t,dt,p){
    // Pause if a submarine parks just ahead of the trunk.
    const dx=p.x-animal.position.x,dz=p.z-animal.position.z;
    const along=dz*cos(travel)-dx*sin(travel),across=dx*cos(travel)+dz*sin(travel);
    if(p.y>lake.floor+17||along<0||along>18||Math.abs(across)>7)travel+=dt*.141;
    animal.position.set(x+r*cos(travel),lake.floor,z+r*sin(travel));
    animal.rotation.y=-travel;
    animal.visible=animal.position.distanceToSquared(p)<112*112;
    if(!animal.visible)return;
    const step=travel*17/tau;
    for(const leg of legs){
      const u=(step+leg.phase)%1,up=Math.max(0,-sin(u*tau));
      // Stand on the same spot on the sand for half a stride. Sweep
      // forward and lift the sole during the other half.
      const a=(.25-u+T.MathUtils.smoothstep(u,.5,1))*tau/17;
      const arm=r/scale+leg.x;
      leg.h.position.set(arm*cos(a)-leg.z*sin(a)-r/scale,.154*up,leg.z*cos(a)+arm*sin(a));
      leg.h.rotation.y=-a;
    }
    body.rotation.z=.019*sin(step*tau);
    body.position.y=.022*sin(step*2*tau);
    head.rotation.x=.026*sin(step*tau+.5);
    body.userData.animateTrunk(t*.74,dt,origin,0);
    head.localToWorld(vent.fromArray(tip));
  }
  walk(0,0,animal.position);
  // A few moving volumes keep the sub and chase camera out of the
  // elephant without adding animated triangles to the scenery index.
  const bounds=[[0,1.21,-.52,.641],[0,1.19,.244,.699],[0,1.446,1.094,.536],
    [0,.86,1.544,.249],[.628,1.86,1.248,.135]];
  function contact(x,y,z,radius,out){
    if(y>lake.floor+22||y<lake.floor+3)return false;
    const dx=x-animal.position.x,dz=z-animal.position.z;
    if(dx*dx+dz*dz>21*21)return false;
    const c=cos(travel),s=sin(travel);
    for(const [u,v,w,b] of bounds){
      const a=dx-scale*(c*u-s*w),h=y-lake.floor-v*scale,d=dz-scale*(s*u+c*w);
      if(a*a+h*h+d*d<(radius+b*scale)**2){
        if(out)out.set(a,h,d).normalize();
        return true;
      }
    }
    return false;
  }
  return {animal,vent,walk,contact};
}

// Streamlined swimmers with a white throat, a dark chin strap and
// swept-back feet. Flippers make a power stroke, then feather to glide.
function penguin(g){
  const coat=0x202b40,bib=0xfaf5e8,beak=0xf5a938;
  const bird=new Figure(g);
  // Share the belly seam with the back so the white bib stays readable
  // from the side without a second shell showing through the shoulders.
  const torso=[[-1.143,.006,.073,.085,.012],[-.865,-.131,.134,.293,-.061],
    [-.46,-.296,.286,.593,-.011],[.073,-.35,.319,.682,.006],
    [.349,-.302,.268,.525,.04],[.532,-.128,.232,.37,-.033],
    [.685,-.101,.409,.477,-.036],[.846,-.06,.407,.436,-.031],[.984,.084,.25,.215,.115]];
  let previous;
  for(const [z,lo,hi,w,line] of torso){
    const r=w*.5;
    const ring=[[-r*.46,lo],[-r*.88,(lo+line)/2],[-r,line],[-r*.88,(hi+line)/2],
      [-r*.46,hi],[r*.46,hi],[r*.88,(hi+line)/2],[r,line],[r*.88,(lo+line)/2],[r*.46,lo]]
      .map(([x,y])=>[x,y,z]);
    if(previous){
      for(let j=0;j<10;j++){
        const k=(j+1)%10;
        const belly=(j<2||j>6)&&z<.61&&z>-.86;
        cloth(bird,belly?bib:coat,previous[j],ring[j],ring[k],previous[k]);
      }
    }else for(let j=1;j<9;j++)bird.tri(coat,ring[0],ring[j],ring[j+1]);
    previous=ring;
  }
  for(let j=1;j<9;j++)bird.tri(coat,previous[0],previous[j+1],previous[j]);
  bird.outline(beak,[[.906,.079,.219,.178],[1.005,.082,.205,.173],[1.301,.042,.096,.03]]);
  const wings=[];
  for(const s of sides){
    bird.rod(beak,[.105*s,.064,.53],[.219*s,.064,.619],.1,.094,8);
    bird.rod(bib,[.167*s,.181,.748],[.219*s,.181,.748],.077,.058,9);
    bird.eye(s,.226,.188,.772,.029);
    bird.rod(beak,[.127*s,-.098,-.706],[.164*s,-.131,-1.083],.05,.08,5);
    const wing=node(g,'Flipper',s*.26,.003,.211);
    const paddle=new Figure(wing);
    paddle.form(coat,0,0,0,[[-.73,.048,.063,-.444],[-.415,.064,.245,-.178],
      [-.142,.083,.254,-.056],[.055,.105,.205]],.28);
    paddle.finish();wings.push({wing,s});
  }
  bird.finish();
  return t=>{
    const stroke=sin(6.3*t)*(.54+.46*sin(t*2.04));
    for(const {wing,s} of wings)wing.rotation.set(.19-.23*stroke,0,s*(1.48+.91*stroke),'ZXY');
  };
}

// Each path has a home depth. A nearby sub or coaster pushes swimmers
// off that path. The offset decays more slowly than the escape stroke.
export function oceanLife(root){
  const flows=[],whales=[];
  // A yaw-aligned wake, wide enough for the paddling fins and sweeping
  // flukes. Choose the passing side from home depth so it stays stable
  // even when a swimmer and the whale are bobbing at the same depth.
  function clearWhales(p,home,span,height){
    for(const w of whales){
      const dx=p.x-w.position.x,dz=p.z-w.position.z,s=w.scale.x;
      if(dx*dx+dz*dz>(17*s+span+12)**2)continue;
      const x=Math.abs(dx*w.cos-dz*w.sin),z=dx*w.sin+dz*w.cos;
      const gap=Math.min(
        Math.max(x-3.26*s,z-9.58*s,-8.9*s-z),
        Math.max(x-6.48*s,z-3.35*s,-3.64*s-z),
        Math.max(x-5.24*s,z+7.8*s,-14.54*s-z)
      )-span;
      if(gap>=12)continue;
      const side=home>-22?1:-1;
      const room=(4.36+.89*T.MathUtils.smoothstep(-z/s,6,9))*s+height+.45;
      const intrusion=room-side*(p.y-w.position.y);
      if(intrusion>0)p.y+=side*intrusion*(1-T.MathUtils.smootherstep(gap,0,12));
    }
  }
  function cruise(name,build,x,y,z,rx,rz,size,rate,k,r){
    const g=node(root,name);g.scale.setScalar(size);
    const large=build===whale;
    if(large)whales.push(g);
    const wag=build(g,k),base=new T.Vector3(),offset=new T.Vector3(),ahead=new T.Vector3();
    flows.push((t,dt,p)=>{
      const a=t*rate+k*2.4;
      base.set(x+rx*cos(a),y+1.24*sin(a*2.69),z+rz*sin(a));
      ahead.set(-rx*sin(a),.233*cos(a*2.69),rz*cos(a)).normalize();
      escape(base,offset,p,r,dt,k);
      g.position.copy(base).add(offset);
      g.rotation.set(-.12*cos(a*2.69),atan2(ahead.x,ahead.z),.114*sin(a),'YXZ');
      if(large){
        g.sin=sin(g.rotation.y);g.cos=cos(g.rotation.y);
        g.position.y=T.MathUtils.clamp(g.position.y,-38,-27);
      }else clearWhales(g.position,y,size*(build===grouper?3.6:build===penguin?1.4:3),size*(build===grouper?1.83:1.54));
      wag(t+k+.17*offset.length());
    });
  }
  cruise('Blue whale',whale,37,-28,81,40,14,2.38,.146,1,25);
  cruise('Fin whale',whale,112,-29,-70,53,12,2.76,.103,2,27);
  cruise('Blue whale',whale,-51,-32,-7,13,51,2.24,.135,5,24);
  cruise('Manatee',manatee,106,-29,20,15,10,1.44,.144,8,8.3);
  cruise('Manatee calf',manatee,106,-30.4,20,12,7.15,.929,.144,7.88,7.8);
  cruise('Manatee',manatee,132,-24,17,8,16,1.26,.125,12,8.1);
  for(const [i,p] of [[109,-28,12],[43,-34,32],[81,-24,-22],[9,-27,38],[131,-35,39],
    [15,-34,-27],[59,-31,-45],[93,-21,27],[134,-36,-34],[22,-29,102]].entries())
    cruise('Green turtle',turtle,...p,8,7,1.45+i%3*.39,.24,i,8);
  for(const [k,p] of [[99,-41,23],[38,-28,-23],[51,-25,21],[61,-30,-38],[8,-33,58],[125,-44,-4],[54,-45,-6],[87,-27,48],[91,-37,-54],[10,-42,-33],[-25,-28,12],[156,-35,44]].entries())
    cruise('Striped grouper',grouper,...p,10,6,1.79+(k%3)*.36,.32,k,10);
  for(const [i,p] of [[75,-26,0],[76,-43,-10],[21,-44,12],[57,-29,59],
    [69,-48,-24],[89,-41,-16],[51,-33,17],[90,-23,27],[98,-28,-2],[49,-38,36],[108,-37,-59]].entries())
    cruise('Diving cat',diver,...p,5,4,1.25+.153*(i%4),.32+.041*(i%5),i,6);
  for(const [school,x,y,z] of [[0,106,-17.8,2],[1,42,-19.6,49],[2,101,-32.7,-31]]){
    for(let i=0;i<6;i++){
      const k=school*2+i*.104;
      cruise('Diving penguin',penguin,x,y-1.48*(i%3),z,14+3.24*(i%2),9+3.11*(i%2),1.07+.13*(i%3),.39,k,6.2);
    }
  }
  return {clearWhales,moveLife(t,dt,p){for(const flow of flows)flow(t,dt,p);}};
}
export function escape(base,off,p,r,dt,k){
  const dx=base.x-p.x,dy=base.y-p.y,dz=base.z-p.z;
  const d=hypot(dx,dy,dz);
  if(d>=r && off.lengthSq()<1e-6){off.set(0,0,0);return;}
  const e=Math.max(0,1-d/r);
  const speed=1-Math.exp(-dt*(e>0?7.7:1.44));
  const w=e*r*.96,dir=k*2.4;
  // Scatter in different directions, always away from the approaching body.
  const n=Math.max(.7,d);
  const scatter=dx*cos(dir)+dz*sin(dir)<0?-1:1;
  off.x+=speed*(w*(.66*dx/n+scatter*.74*cos(dir))-off.x);
  off.y+=speed*(T.MathUtils.clamp(w*(.33*dy/n+.56*sin(dir*5.41)),lake.floor+4-base.y,-14.4-base.y)-off.y);
  off.z+=speed*(w*(.66*dz/n+scatter*.74*sin(dir))-off.z);
}
