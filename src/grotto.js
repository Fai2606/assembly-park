import * as T from '../vendor/three.module.min.js';
import { Figure } from './menagerie.js?v=31.4';
import { pool } from './land.js?v=31';

const {sin,cos,PI}=Math;
const pale=0xffdf91,stone=0xcead73,lapis=0x174653,mint=0x66dcba;
const glow=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
const lit=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x31555b,emissiveIntensity:.54});
function node(parent,x=0,y=0,z=0){
  const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
}
function build(f,material=lit){
  f.finish();const mesh=f.parent.children.at(-1);
  mesh.material=material;mesh.userData.airborne=true;
}
function singer(group,k){
  const [skin,hair,gown,fin]=[
    [0xf0b084,0x803321,0x167b72,0x56e6af],
    [0xc2805a,0x272323,0xda5d3d,0xffb468],
    [0xffcc96,0xe59839,0x256093,0x73ddea]
  ][k];
  const g=node(group),f=new Figure(g);
  g.name='Lagoon singer';
  const head=node(g,0,1.12,.05),h=new Figure(head);
  h.form(skin,0,0,0,[[0,.37,.51,.067],[.24,.73,.69],[.64,.74,.66],[.8,.42,.48]],.47);
  h.form(hair,0,0,-.235,[[-.74,.83,.32,-.28],[-.41,1.01,.56,-.18],[.16,.87,.48,-.09],[.6,.9,.59],[.91,.68,.59,.16]],.47);
  h.form(hair,0,.59,0,[[0,.88,.78],[.19,.83,.74],[.36,.48,.54,-.1]],.42);
  if(k!==0)h.block(hair,0,.76,-.42,.64,.72,.59,.56);
  for(const s of [-1,1]){
    h.rod(hair,[s*.018,.75,.347],[s*.39,.49,.15],.135,.104);
    h.rod(0x2f2421,[s*.166,.377,.315],[s*.166,.377,.355],.044);
    h.rod(pale,[s*.362,.27,.15],[s*.386,.13,.18],.061,.079);
    h.rod(pale,[0,.78,.36],[s*.37,.67,.26],.048);
  }
  h.rod(gown,[0,.759,.37],[0,.759,.43],.106,.074,6);
  h.block(0x8f422d,0,.19,.367,.13,.025,.028);
  h.rod(pale,[0,.79,.342],[0,1.02,.24],.077,.017);
  build(h);
  f.rod(skin,[0,.88,0],[0,1.24,.046],.146);
  f.form(gown,0,0,0,[[-.22,.78,.69],[.26,.54,.49],[.77,.78,.64],[.92,.89,.52],[1.07,.36,.39]],.4);
  f.rod(pale,[0,.91,.025],[0,.99,.025],.345,.276,10);
  f.rod(pale,[0,.09,0],[0,.18,0],.341,.307,10);
  f.rod(fin,[0,.78,.284],[0,.78,.337],.137,.092,6);
  const arms=[];
  for(const s of [-1,1]){
    const arm=node(g,s*.37,.855,0),sleeve=new Figure(arm);
    sleeve.rod(gown,[0,0,0],[s*.32,-.49,0],.174,.106);
    sleeve.rod(skin,[s*.32,-.49,0],[s*.54,-.75,.292],.102,.057);
    sleeve.block(skin,s*.56,-.776,.322,.144,.164,.16,.38);
    build(sleeve);arms.push(arm);
  }
  f.outline(gown,[[-1.23,-.49,-.068,.45],[-.75,-.59,.098,.67],[-.16,-.57,.14,.83],[.22,-.36,.026,.56]],.44);
  build(f);
  const tail=node(g,0,-.28,-1.08),scales=new Figure(tail);
  scales.outline(gown,[[-1.14,.34,.62,.25],[-.7,.12,.45,.33,fin],[-.51,.062,.39,.338],[-.34,-.09,.323,.405,fin],[0,-.187,.24,.46]],.44);
  const flukes=node(tail,0,.48,-1.1),fan=new Figure(flukes);
  for(const s of [-1,1]){
    fan.form(fin,0,0,0,[[0,.19,.25],[.26,.56,.19,-.13,s*.24],[.54,.48,.14,-.24,s*.54],[.83,.026,.09,-.34,s*.81]],.46);
  }
  build(scales);build(fan);
  const ripple=new T.Mesh(new T.RingGeometry(.925,1,28),new T.MeshBasicMaterial({
    color:0xc4fff4,transparent:true,opacity:.73,depthWrite:false,side:T.DoubleSide
  }));
  ripple.rotation.x=-PI/2;group.add(ripple);
  return (time,visitor)=>{
    const a=k*2*PI/3+time*.206+.21;
    let x=3.12*sin(a),z=4.53*cos(a);
    const dx=visitor.x-pool.x,dz=visitor.z-pool.z;
    const away=Math.hypot(x-dx,z-dz);
    if(away<1.87){
      const angle=Math.atan2(x-dx,z-dz);
      x=dx+sin(angle)*1.87;z=dz+cos(angle)*1.87;
    }
    const t=time*2.92+k*4.13;
    g.position.set(x,.18+.091*sin(t),z);
    g.rotation.set(.096+.087*sin(t),a+1.19,.08*cos(t),'YXZ');
    const aim=Math.atan2(dx-x,dz-z)-g.rotation.y;
    head.rotation.y=.78*sin(aim);
    tail.rotation.set(.26*sin(t),.29*cos(t),.12*sin(t));
    flukes.rotation.x=.38*cos(t);
    arms[0].rotation.x=.53*cos(t);
    arms[1].rotation.x=-.5*cos(t);
    arms[1].rotation.z=.21+.34*sin(t*.63);
    ripple.position.set(x,.082,z);
    ripple.scale.set(.64+.1*sin(t),.73+.14*cos(t),1);
  };
}

// The original marble bust still crowns both sides of the entrance.
function portrait(room,y=0,z=-8.27,scale=1,reverse=false){
  const g=node(room,0,y,z);
  g.scale.setScalar(scale);
  if(reverse)g.rotation.y=PI;
  g.name='Laureate in marble';
  const f=new Figure(g);
  const chalk=0xefe9d7,stone=0xddd6c6,shade=0xb8b2a9,recess=0x787773;
  const sphere=new T.SphereGeometry(1,9,6);
  const relief=(c,x,y,z,w,h,d,roll=0)=>{
    const v=new T.Vector3();
    const at=i=>{
      v.fromBufferAttribute(sphere.attributes.position,sphere.index.getX(i));
      const a=v.x*w,b=v.y*h;
      return [x+a*cos(roll)-b*sin(roll),y+a*sin(roll)+b*cos(roll),z+v.z*d];
    };
    for(let i=0;i<sphere.index.count;i+=3)f.tri(c,at(i),at(i+1),at(i+2));
  };
  // Splayed plinth, toga, neck and jaw.
  f.block(shade,0,.48,.21,3.66,.81,.77,.11);
  f.block(stone,0,.92,.23,3.97,.17,.85,.19);
  f.form(stone,0,0,.09,[[.95,2.46,.96],[1.48,4.16,1.24],[1.8,3.78,1.27],[2.22,1.68,1.2]],.38);
  f.form(chalk,0,0,.33,[[1.62,1.62,1.12],[2.19,1.11,.96],[2.96,1.22,1.14]],.35);
  for(let i=0;i<3;i++){
    const line=[[-1.76,1.62-i*.091,.44],[-.63,1.38-i*.12,.76],[.22,1.61-i*.15,.81],[1.16,2.12-i*.12,.62]];
    for(let j=1;j<line.length;j++)f.rod(i===1?shade:chalk,line[j-1],line[j],.119,.11);
  }
  f.rod(shade,[1.15,1.82,.59],[1.15,1.82,.85],.27,.26,10);
  f.rod(chalk,[1.15,1.82,.84],[1.15,1.82,.947],.21,.15,10);
  f.form(stone,0,0,.29,[[2.32,.59,.6,.49],[2.49,1.16,.94,.34],
    [2.93,1.71,1.29,.16],[3.52,1.99,1.48,.12],[4.31,2.04,1.65,.053],
    [4.69,1.91,1.46],[5.04,1.28,1.08],[5.2,.52,.59]],.48);
  f.form(chalk,0,0,1.19,[[3.02,.13,.19],[3.12,.44,.57,.023],
    [3.27,.27,.59,.076],[3.88,.22,.21],[4,.44,.13,-.044]],.3);
  f.block(recess,0,2.837,1.126,.58,.03,.079);
  for(const s of [-1,1]){
    relief(stone,s*1.01,3.37,.284,.19,.39,.21,-.16*s);
    relief(shade,s*1.055,3.37,.421,.085,.22,.07);
    relief(chalk,s*.554,3.36,.946,.352,.269,.182,.241*s);
    relief(shade,s*.432,3.662,1.139,.312,.15,.074,.08*s);
    relief(chalk,s*.426,3.641,1.181,.236,.074,.059,.078*s);
    relief(shade,s*.422,3.65,1.236,.051,.048,.011);
    relief(chalk,s*.479,3.879,1.13,.456,.122,.159,-.071*s);
    relief(stone,s*.215,3.143,1.277,.118,.086,.107);
    relief(chalk,s*.137,2.898,1.134,.171,.054,.067,-.173*s);
    for(let j=0;j<6;j++){
      const a=.17+j*.263;
      const x=1.019*sin(a),y=4.15+.934*cos(a);
      relief(j%2?stone:shade,x*s,y,.69,.273,.274,.372,s*a);
      relief(chalk,s*x,y-.143,.944-.34*x*x,.177,.281,.208,s*(a-.77));
      const b=.7+.23*j;
      relief(chalk,1.23*s*sin(b),4.18+1.11*cos(b),.42,.119,.303,.144,s*(.34-b*.27));
      relief(stone,1.19*s*sin(b),4.18+1.06*cos(b),.6,.098,.26,.119,s*(1.14-b*.16));
    }
  }
  relief(chalk,0,2.763,1.132,.238,.058,.077);
  relief(stone,0,2.514,1.061,.394,.161,.114);
  build(f);
  sphere.dispose();
}

// Circular stone relief across the water. Coordinates are in disc radii,
// with the rim centred on the origin and the entrance along +Z.
function mouthOfTruth(room){
  const g=node(room,0,3.18,-8.25);
  g.name='Mouth of Truth';
  g.scale.setScalar(2.14);
  const f=new Figure(g);
  const marble=0xd1c9b8,light=0xe0d9c9,shade=0xaca392,deep=0x81796e,cavity=0x090a0e;
  // Turned stone support, kept on the narrow ledge behind the pool.
  for(const [lo,hi,a,b,c] of [
    [-1.46,-1.425,.282,.299,shade],[-1.425,-1.38,.299,.235,marble],
    [-1.38,-1.207,.22,.212,shade],[-1.207,-1.174,.238,.258,marble],
    [-1.174,-1.036,.258,.358,marble],[-1.036,-.999,.356,.381,shade],
    [-.999,-.949,.392,.367,light]
  ])f.rod(c,[0,lo,.104],[0,hi,.104],a,b,24);
  for(let j=-3;j<=3;j++){
    const a=j*.427;
    f.rod(light,[.242*sin(a),-1.18,.104+.242*cos(a)],[.32*sin(a),-1.058,.104+.32*cos(a)],.04,.056,7);
  }
  // Each section runs from the outer edge into the next, leaving the
  // eyes, nostrils and open mouth recessed behind their bevels.
  function relief(x,y,rings,n=16,squareness=1){
    const ease=a=>Math.sign(a)*Math.pow(Math.abs(a),squareness);
    let last;
    for(const [width,height,z,c,dy=0] of rings){
      const edge=Array.from({length:n},(_,j)=>{
        const a=j*2*PI/n;
        return [x+width*ease(sin(a)),y+height*ease(cos(a))+dy,z];
      });
      if(last)f.join(c,last,edge);
      last=edge;
    }
    for(let i=1;i<n-1;i++)f.tri(rings.at(-1)[3],last[0],last[i],last[i+1]);
  }
  relief(0,0,[[.964,.964,-.034],[1,1,.047,shade],[.998,.998,.132,marble],
    [.977,.977,.168,light],[.942,.942,.168,marble],[.913,.913,.119,shade],
    [.811,.811,.143,marble],[.659,.659,.164,marble],[.45,.45,.219,shade]],56);
  // Swept locks taper to a point and have a shallow groove at either edge.
  function lock(points,width,depth,tint=marble){
    const line=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    let prev;
    const steps=(points.length-1)*3;
    for(let i=0;i<=steps;i++){
      const t=i/steps,p=line.getPoint(t),v=line.getTangent(t);
      const k=(.09+.98*Math.pow(sin(PI*t),.56))*(1.05-.21*t);
      const strip=[-1,-.72,-.28,.29,.72,1].map(a=>[
        p.x-a*width*k*v.y,p.y+a*width*k*v.x,p.z+depth*k*(.92-1.22*a*a)]);
      if(prev)for(let j=1;j<strip.length;j++){
        const c=j===1||j===5?shade:tint;
        f.tri(c,prev[j-1],prev[j],strip[j]);f.tri(c,prev[j-1],strip[j],strip[j-1]);
      }
      prev=strip;
    }
  }
  // Broad cheeks, forehead, curled hair at the temples and forked beard.
  relief(0,.024,[[.56,.578,.163],[.476,.571,.25,shade],[.405,.517,.285,marble],
    [.267,.423,.306,marble],[.128,.314,.309,marble]],24);
  for(const s of [-1,1]){
    const curl=(points,w,h,c)=>lock(points.map(([x,y,z])=>[s*x,y,z]),w,h,c);
    for(let j=0;j<7;j++){
      const a=.026+j*.302;
      const arc=(t,r,z)=>[r*sin(a+t),r*cos(a+t),z];
      curl([arc(.02,.39,.19),arc(.18,.588,.23),arc(.055,.738,.193),arc(.197,.817,.151)],.126,.093,j%2?marble:light);
      curl([arc(.19,.422,.2),arc(.325,.563,.239),arc(.256,.704,.177)],.071,.087);
    }
    for(let j=0;j<4;j++){
      const x=.064+j*.117,y=-.84+.091*j;
      const top=j<2?[[x,-.353,.278],[x+.017,-.454,.285]]:[[x*.81,-.144,.28],[x+.017,-.32,.301]];
      curl([...top,[x+.076,-.519,.264],[x+.024,y+.137,.214],[x+.075,y,.147]],.098,.113,j%2?light:marble);
    }
    relief(s*.295,-.02,[[.19,.215,.246],[.149,.178,.304,marble],[.097,.095,.345,marble,.033]]);
    relief(s*.174,.172,[[.177,.128,.307],[.138,.108,.348,shade],[.087,.078,.376,deep],
      [.061,.07,.371,deep],[.049,.057,.333,cavity]],14);
    curl([[.012,.184,.344],[.114,.289,.37],[.296,.309,.33],[.46,.226,.245]],.065,.072,light);
    curl([[.071,.135,.335],[.16,.082,.342],[.327,.14,.309]],.027,.033);
    curl([[.034,-.143,.357],[.132,-.17,.38],[.257,-.273,.377],[.303,-.471,.261]],.085,.097,light);
  }
  // Nose, hollow nostrils, open slot and lower lip.
  f.form(light,0,0,.381,[[-.136,.187,.112],[-.108,.216,.222,.014],[-.052,.144,.234,.023],
    [.177,.091,.145,-.012],[.255,.12,.128,-.052]],.32);
  for(const s of [-1,1]){
    relief(s*.091,-.093,[[.061,.067,.351],[.055,.046,.436,marble],[.027,.018,.45,deep,-.014],
      [.021,.014,.445,cavity,-.016]],10);
  }
  relief(0,-.285,[[.24,.144,.308],[.197,.099,.411,marble],[.16,.067,.429,shade],
    [.151,.06,.419,deep],[.145,.056,.365,cavity]],20,.53);
  lock([[-.151,-.362,.388],[0,-.381,.41],[.151,-.362,.388]],.034,.029,light);
  build(f);
}

function stoneGate(room){
  const portal=node(room,0,0,7.47);
  const frame=new Figure(portal),beads=new Figure(portal);
  const leaves=[];
  for(const s of [-1,1]){
    frame.block(stone,2.07*s,2.66,0,.49,5.34,.94);
    for(const y of [.32,3.38,3.69])frame.block(0xfde7ac,2.067*s,y,0,.705,.246,1.21);
    for(const t of [-1,1])beads.box(mint,2.07*s,1.92,t*.483,.09,2.52,.029);
    const panel=node(portal);
    const leaf=new Figure(panel);
    leaf.block(0x316361,s*.946,1.84,0,1.9,3.68,.196,.07);
    for(const t of [-1,1]){
      leaf.box(stone,s*.09,1.84,t*.1,.122,3.64,.062);
      for(let j=0;j<3;j++){
        const x=(.49+j*.41)*s;
        leaf.block(stone,x,1.85,t*.115,.12,2.82-j*.56,.066);
      }
    }
    build(leaf);leaves.push({panel,s});
  }
  frame.block(lapis,0,4.52,0,4.75,1.72,1.16,.126);
  for(const h of [3.65,5.32])frame.block(stone,0,h,0,4.97,.16,1.29);
  for(const t of [-1,1]){
    portrait(portal,2.81,.55*t,.48,t<0);
    for(const s of [-1,1])for(let j=0;j<3;j++)beads.box(j===1?pale:mint,s*(1.23+.303*j),4.46,.604*t,.105,1.01-j*.21,.042);
  }
  build(frame);build(beads,glow);
  // Separate the leaves on both approaches, with enough clearance for a
  // jump. Hold them open for the following camera until it clears the jamb.
  let open=0;
  return (dt,x,z)=>{
    const gap=Math.abs(z-portal.position.z);
    const goal=Math.abs(x)<6&&gap<9;
    open=T.MathUtils.damp(open,goal?1:0,goal?9:3.6,dt);
    if(gap<3)open=1;
    for(const {panel,s} of leaves)panel.position.x=1.99*s*open;
  };
}

// Water leaves the lip horizontally and accelerates into the lagoon.
// Use one mesh for the stream, streaks, spray and expanding ripples.
function fountain(room){
  const f=new Figure(room),foam=0xdbfff2;
  const water=[0x99f1eb,0x6cddd9,0x48c4cf,0x32b2c3,0x48c4cf,0x84e3de];
  const fall=(t,a,r=1)=>{
    const slope=.12+4.8*t,depth=(.065+.065*t)*sin(a)*r/Math.hypot(1.96,slope);
    return [(.226-.114*t)*cos(a)*r,2.57-.12*t-2.4*t*t+depth*1.96,-7.46+1.96*t+depth*slope];
  };
  for(let i=0;i<12;i++)for(let j=0;j<6;j++){
    const a=j*PI/3,b=a+PI/3;
    const p=fall(i/12,a),q=fall(i/12,b),r=fall((i+1)/12,b),s=fall((i+1)/12,a);
    f.tri(water[j],p,q,r);f.tri(water[j],p,r,s);
  }
  const first=f.xyz.length/3;
  const dummy=[0,0,0];
  for(let i=0;i<8*2+2*16*2+8*4;i++)f.tri(i<16?0xbcfff6:foam,dummy,dummy,dummy);
  build(f,glow);
  const stream=room.children.at(-1);
  stream.name='Fountain';
  const geo=stream.geometry,pos=geo.attributes.position;
  geo.boundingSphere=new T.Sphere(new T.Vector3(0,1.4,-6.3),2.26);
  pos.setUsage(T.DynamicDrawUsage);
  return time=>{
    let cursor=first;
    const tri=(a,b,c)=>{
      pos.setXYZ(cursor++,...a);pos.setXYZ(cursor++,...b);pos.setXYZ(cursor++,...c);
    };
    for(let i=0;i<8;i++){
      const a=(i%4+.5)*PI/3,t=(time*1.27+i*.38197)%1;
      const p=fall(t,a-.095,1.03),q=fall(t,a+.095,1.03);
      tri(p,q,fall(Math.min(1,t+.062),a,1.04));
      tri(q,p,fall(Math.max(0,t-.07),a,1.04));
    }
    for(let i=0;i<2;i++){
      const t=(time*1.16+i*.5)%1,r=.15+.69*t,w=.047*(1-t);
      const edge=(a,d)=>[d*cos(a),.079,-5.505+d*sin(a)];
      for(let j=0;j<16;j++){
        const a=j*PI/8,b=a+PI/8;
        const p=edge(a,r),q=edge(a,r+w),u=edge(b,r+w),v=edge(b,r);
        tri(p,q,u);tri(p,u,v);
      }
    }
    for(let i=0;i<8;i++){
      const t=(time*2.45+i*.382)%1,a=i*PI/4,r=.033+.039*(1-t);
      const x=(.123+.275*t)*sin(a),z=-5.5+(.123+.275*t)*cos(a),y=.052+(.81+.32*sin(i*4))*t*(1-t);
      const top=[x,y+r*1.6,z],p=[x-r,y-r,z-r],q=[x+r,y-r,z-r],v=[x,y-r,z+r];
      tri(top,p,q);tri(top,q,v);tri(top,v,p);tri(p,q,v);
    }
    pos.needsUpdate=true;
  };
}

export function grotto(g,dynamic,animations){
  const room=node(g);room.name='Hidden lagoon';
  dynamic.add(room);
  const f=new Figure(room),inlay=new Figure(room);
  const point=(t,r,y)=>[sin(t)*r*pool.rx,y,cos(t)*r*pool.rz];
  const path=(a,y0,b,y1,c,m=f)=>{
    for(let j=0;j<64;j++){
      const t=j*PI/32,u=(j+1)*PI/32;
      const p=point(t,a,y0),q=point(u,a,y0),r=point(u,b,y1),s=point(t,b,y1);
      m.tri(c,p,q,r);m.tri(c,p,r,s);
    }
  };
  path(0,-1.46,.74,-1.28,0x167484);
  path(.74,-1.28,1,.057,0x1caba8);
  path(1,.057,1.057,.082,pale);
  path(1.057,.082,1.085,.077,lapis);
  path(1.085,.077,1.16,.075,stone);
  for(let j=0;j<64;j++){
    const t=j*PI/32;
    const rect=a=>point(a,1/Math.max(Math.abs(cos(a))*.82,Math.abs(sin(a))*.81),.043);
    const p=point(t,1.16,.075),q=point(t+PI/32,1.16,.075);
    f.tri(stone,p,q,rect(t));f.tri(stone,q,rect(t+PI/32),rect(t));
  }
  // Blue faience, lotus capitals and the carved stone mask.
  f.box(lapis,0,3,-8.47,11.4,6,.37);
  mouthOfTruth(room);
  const gate=stoneGate(room),flow=fountain(room);
  for(const s of [-1,1]){
    f.box(lapis,5.69*s,3,0,.51,6,16.74);
    for(const z of [-7.4,-3.63,0,3.63,7.4]){
      f.rod(0x3a8183,[s*5.25,0,z],[s*5.25,5.26,z],.379,.273,10);
      for(const y of [.46,4.87,5.38])f.rod(stone,[s*5.25,y,z],[s*5.25,y+.28,z],.55,.52);
      f.rod(0x56aa94,[s*5.25,5.18,z],[s*5.25,5.95,z],.24,.84,10);
      inlay.rod(mint,[s*5.25,2.87,z],[s*5.25,3.44,z],.408,.413);
    }
    for(let k=0;k<4;k++){
      const z=k*3.62-5.39;
      for(let j=-2;j<=2;j++)inlay.rod(j%2?mint:pale,[s*5.36,.96,z],[s*5.36,2.37+.37*cos(j),z+.57*j],.037,.11);
    }
  }
  for(let j=0;j<84;j++){
    const x=5.17*sin(j*7.45),z=7.61*sin(j*1.21);
    inlay.rod(j%4?0xffe9b8:mint,[x,5.8,z],[x,5.99,z],.067,.047,6);
  }
  build(f);build(inlay,glow);
  const water=new T.Mesh(new T.CircleGeometry(1,64),new T.MeshBasicMaterial({
    color:0x0dc3c4,transparent:true,opacity:.41,depthWrite:false,side:T.DoubleSide
  }));
  water.scale.set(pool.rx,pool.rz,1);water.rotation.x=-PI/2;
  water.position.y=.055;room.add(water);
  const dancers=[0,1,2].map(k=>singer(room,k));
  animations.push((time,dt,visitor)=>{
    room.visible=Math.abs(visitor.x-pool.x)<25&&Math.abs(visitor.z-pool.z)<40;
    if(!room.visible)return;
    flow(time);
    gate(dt,visitor.x-pool.x,visitor.z-pool.z);
    for(const swim of dancers)swim(time,visitor);
  });
}
