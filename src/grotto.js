import * as T from '../vendor/three.module.min.js';
import { Figure } from './scenics.js?v=54';
import { basin as pool,bathPlan,thermae } from './thermae.js?v=54';
import {visitGroup,localMaterial} from './rooms.js?v=38';

import {poolConcert,stageEffects} from './lagoon-ballet.js?v=54';

const {sin,cos,PI,abs}=Math;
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
function jewel(m,c,x,y,z,r,b=r,d=r,n=7){
  // Single fans on small stones. Share the two poles instead of
  // pinching a whole ring of vertices down to either end.
  const small=r<.021;
  if(small)n=Math.min(n,6);
  m.upright(c,(small?[0]:[-.62,0,.62]).map(t=>{
    const a=Math.sqrt(1-t*t);
    return [y+b*t,z,r*a,d*a,x];
  }),n);
  const tip=small?b:b*.38;
  m.xyz[m.xyz.length-5]-=tip;
  m.xyz[m.xyz.length-2]+=tip;
}
// The original trio can still be compared with ?faces=human. Only one
// set of heads is ever built, sharing the same rig and lagoon material.
const animalFaces=new URLSearchParams(location.search).get('faces')!=='human';
const pelts=[0xe9c69d,0x7c5039,0xa9bac7];
function animalHead(h,k,gown,fin){
  const fur=pelts[k],dark=0x292021,cream=0xffedd0;
  const cat=k===0,otter=k===1;
  const tip=cat?.306:otter?.356:.337;
  const y=cat?.184:otter?.226:.198;
  // Each section runs from the nape towards the nose. Inlay the eyes
  // into the cheek itself, so a far pupil disappears around the brow.
  if(cat){
    const point=0x513837;
    h.face(([z],u,v)=>z>.125&&v>-.68?point:z>.05&&v>-.52?0x90644e:v>.64?cream:fur,[
      [-.226,.196,.313,.109],[-.182,.105,.391,.319],[-.097,.056,.438,.449],
      [-.006,.038,.458,.492],[.073,.039,.448,.465],[.125,.055,.412,.392],
      [.177,.073,.353,.281],[.221,.094,.269,.178],[.264,.139,.213,.109]
    ],16,{row:6,y:.246,h:.031,d:.021,brow:.30,rim:0xa4d4dc,pupil:.75,iris:0x1c181d});
  }else if(otter){
    h.face(([z],u,v)=>v>.23&&z>.075?0xf2d5ab:v>.38?0xc69a6f:z>.165?0x996243:fur,[
      [-.245,.18,.287,.129],[-.196,.091,.373,.362],[-.125,.041,.41,.478],
      [-.043,.023,.428,.512],[.066,.026,.423,.502],[.146,.045,.395,.445],
      [.209,.065,.34,.335],[.278,.101,.274,.234],[.326,.16,.219,.149]
    ],16,{row:6,y:.229,h:.028,d:.023,iris:dark,brow:.288,rim:0x654230,pupil:.91});
  }else{
    h.face(([z],u,v)=>v>.33?0xe5eff0:v<-.42?0x899eb1:fur,[
      [-.239,.118,.318,.179],[-.186,.062,.411,.367],[-.118,.031,.462,.439],
      [-.019,.025,.476,.477],[.079,.044,.451,.462],[.131,.059,.4,.391],
      [.182,.077,.329,.307],[.244,.086,.28,.237],[.309,.126,.218,.159]
    ],16,{row:6,y:.226,h:.032,d:.024,iris:0x16212c,brow:.283,rim:0x566578,pupil:.935});
  }
  // Measure the throat on the skull before adding whiskers or earrings.
  let throat=Infinity;
  for(let i=1;i<h.xyz.length;i+=3)throat=Math.min(throat,h.xyz[i]);
  for(const s of [-1,1]){
    if(cat){
      // Tilt the two sides of the pinna apart and fold its lip forwards.
      const ear=(x,y,z)=>[x*s,y,z];
      const base=[ear(.074,.398,.045),ear(.118,.523,.024),ear(.198,.648,-.019),
        ear(.218,.66,-.039),ear(.239,.585,-.043),ear(.258,.426,-.016),ear(.212,.296,.049)];
      const centre=ear(.185,.435,.052),back=ear(.194,.423,-.14);
      const inner=base.map(p=>p.map((v,i)=>.73*v+.27*centre[i]+(i===2?.012:0)));
      for(let j=0;j<base.length;j++){
        const n=(j+1)%base.length;
        h.tri(0x503638,base[j],base[n],inner[j]);h.tri(0x503638,inner[j],base[n],inner[n]);
        h.tri(0xc18277,inner[j],inner[n],centre);
        h.tri(0x654439,base[n],base[j],back);
      }
    }else if(otter){
      jewel(h,0x674130,s*.236,.303,-.073,.066,.072,.048,10);
      jewel(h,0x493138,s*.257,.305,-.042,.034,.043,.019);
    }
    const centre=cat?.049:.065,pad=cat?0xb1836f:otter?0xffdfb0:0xf2f4e9;
    h.barrel(pad,[
      [tip-.135,y-.089,y+.037,centre*2.8,s*centre],
      [tip-.068,y-.105,y+.013,centre*2.99,s*centre],
      [tip-.024,y-.084,y+.006,centre*2.53,s*centre],
      [tip-.006,y-.062,y-.013,centre*1.6,s*centre*.81]
    ],10,[1]);
    for(let j=-1;j<=1;j++){
      const b=y-.047+j*.015,reach=cat?.336:otter?.32:.282;
      h.sweep(cat?cream:0xfaf2da,[
        [s*centre*1.26,b,tip-.022,.0035],
        [s*reach*.673,b+.029*j-(cat?.009:otter?.021:.026),tip-.009,.0032],
        [s*reach,b+.047*j-(cat?.026:otter?.054:.056),tip-.047,.0016]
      ],4);
    }
    if(!cat&&!otter){
      // Two slanted nostrils meet on a seal's single pale bridge.
      h.upright(0x24323e,[[y-.016,tip-.002,.006,.01,s*.008],
        [y+.003,tip-.007,.009,.012,s*.019],[y+.025,tip-.022,.005,.009,s*.032]],7);
    }
  }
  if(cat||otter){
    const w=cat?.031:.053;
    h.upright(cat?0x382126:0x281d1e,[[y-.037,tip-.004,.009,.014],
      [y-.009,tip-.011,w,.029],[y+.017,tip-.028,w*.92,.035],[y+.028,tip-.037,w*.53,.025]],9);
  }else h.barrel(0xd4dedf,[[.241,.156,.26,.129],[.307,.164,.241,.107],[.339,.16,.205,.067]],10,[1]);
  // A fan comb and pendant drops repeat the shell niches of the bath.
  const top=cat?.431:otter?.392:.439;
  for(const s of [-1,1]){
    const band=[[0,top,.103,.019],[s*.124,top-.028,.072,.016],
      [s*.202,top-.085,.024,.012],[s*(otter?.259:.234),.269,-.041,.012]];
    h.sweep(pale,band,6);
    const x=s*(otter?.269:.247);
    jewel(h,pale,x,.247,-.046,.025);
    h.rod(pale,[x,.247,-.046],[x*1.06,.151,-.032],.009,.006,5);
    jewel(h,fin,x*1.06,.125,-.032,.029,.052,.029);
  }
  for(let i=-2;i<=2;i++){
    const a=i*(cat?.222:.359),b=top+.023,r=(i===0?.181:Math.abs(i)===1?.152:.115);
    const at=(u,l)=>[l*sin(u),b+l*cos(u),.11-.25*l];
    const end=at(a,r);
    h.tri(i%2?fin:pale,at(a-.151,.062),at(a+.151,.062),end);
    h.rod(pale,at(a,.021),end,.009,.005,5);
    jewel(h,cream,...end,.013);
  }
  jewel(h,pale,0,top+.009,.127,.059,.064,.024,10);
  jewel(h,gown,0,top+.01,.149,.036,.042,.016,8);
  return throat;
}
function humanHead(h,k,skin,hair,gown,fin){
  const ink=0x322429,shadow=0x854435;
  h.surface(skin,16,[
    [-.009,.102,.047,.056],[.021,.074,.113,.114],[.087,.026,.187,.182],
    [.159,.014,.226,.211],[.234,.006,.247,.224],[.308,0,.253,.219],
    [.406,-.008,.245,.214],[.481,-.016,.213,.189],[.536,-.021,.13,.137],
    [.565,-.024,.049,.053]
  ],([y,z,w,d],a,b)=>[w*a,y,z+d*(b>0?b*(1.19-.19*b*b):b)]);
  h.upright(skin,[[.136,.223,.009,.008],[.15,.223,.026,.021],[.169,.224,.023,.024],[.218,.207,.011,.015]],8);
  h.sweep(shadow,[[-.048,.112,.214,.005],[0,.104,.221,.009],[.047,.114,.212,.005]],6);
  // A swept cap, an asymmetric parting and three different gathered backs.
  h.upright(hair,[[.19,-.139,.198,.124],[.331,-.111,.27,.172],
    [.43,-.056,.285,.23],[.493,-.045,.269,.257],[.554,-.051,.223,.219],
    [.607,-.067,.133,.164],[.621,-.072,.051,.062]],14,[]);
  const turns=[-.079,.054,-.039],part=turns[k];
  if(k===1)h.upright(hair,[[.383,-.19,.133,.122],[.467,-.214,.211,.189],[.584,-.221,.218,.2],[.68,-.219,.19,.174],[.749,-.212,.117,.119],[.769,-.21,.049,.041]],12,[]);
  else if(k===2)jewel(h,hair,.124,.476,-.218,.216,.184,.224,12);
  h.upright(hair,[[-.482+.12*k,-.383,.096,.073,.033],[-.351+.119*k,-.349,.205,.096,-.022],
    [-.184+.08*k,-.275,.241,.113,-.043],[.023,-.207,.256,.126,.006],
    [.212,-.166,.25,.139],[.383,-.142,.239,.151]],12);
  for(const s of [-1,1]){
    h.sweep(hair,[[part,.481,.166,.046],[part+.069*s,.484,.153,.063],
      [.158*s,.45,.122,.081],[.224*s,.379,.069,.065],[.24*s,.289,.024,.039],
      [.252*s,.241,.052,.012]],8);
    if(k!==1)h.sweep(hair,[[s*.137,.291,-.258,.095],[s*.186,.102,-.259,.084],
      [s*.133,-.108,-.321,.084],[s*.16,-.218,-.392,.066],[s*.068,-.385+.07*k,-.399,.024]],8);
    h.sweep(hair,[[.181*s,.339,-.113,.102],[.223*s,.204,-.129,.082],
      [.247*s,.09,-.155,.065],[.252*s,.014,-.217,.058],[.19*s,-.067,-.263,.027]],8);
    jewel(h,skin,s*.239,.208,.002,.041,.064,.039);
    jewel(h,ink,s*.112,.237,.213,.022,.024,.014,9);
    h.sweep(hair,[[s*.067,.302,.219,.004],[s*.115,.318,.203,.009],[s*.157,.306,.18,.004]],5);
    jewel(h,pale,s*.263,.169,.037,.025);
    h.rod(pale,[s*.263,.169,.037],[s*.275,.077,.049],.009,.007,5);
    jewel(h,fin,s*.275,.068,.049,.029,.051,.03);
    for(let j=0;j<3;j++){
      const a=.32+j*.419;
      const pos=t=>[.27*s*sin(t),.47+.042*cos(t),.242*cos(t)-.028];
      h.rod(pale,pos(a-.334),pos(a+.092),.009,.008,5);
      jewel(h,0xfff3cd,...pos(a),.019,.019,.019,6);
    }
    // Radiating fan comb. The negative space separates the prongs.
    const comb=(u,r)=>[r*sin(u)*s,.473+r*cos(u),.203-.32*r];
    for(let i=0;i<2;i++){
      const a=.375+i*.429,r=(i===k?.216:.148);
      const top=comb(a,r);
      h.tri(i===0?pale:fin,comb(a-.259,.052),comb(a+.25,.067),top);
      h.rod(pale,comb(a,.028),top,.011,.006,5);
      jewel(h,pale,...top,.014,.014,.014,6);
    }
  }
  jewel(h,pale,0,.501,.213,.068,.084,.027,9);
  jewel(h,gown,0,.5,.237,.04,.055,.019,8);
}
// One surface from the belt to the fork. Each cross section follows the
// tangent of the same arc. The two fins share its last ring at the notch.
function dolphinTail(g,gown,fin){
  const n=16,steps=9;
  const hip=[
    [.059,0,-PI/2,.34,.26],[-.041,-.014,-1.22,.372,.277],
    [-.139,-.053,-.94,.39,.288],[-.22,-.121,-.67,.401,.299],
    [-.275,-.212,-.4,.402,.307],[-.304,-.312,-.18,.395,.309],
    [-.314,-.426,0,.378,.304]
  ];
  // Arc station, inner/outer widths and depth. Tips sweep away from
  // the notch. The fine rays are inlaid colours on this skin.
  const leaves=[[.07,.006,.297,.085],[.145,.025,.466,.083],[.224,.077,.62,.077],
    [.337,.19,.759,.064],[.47,.347,.852,.05],[.59,.537,.911,.036],
    [.68,.709,.944,.024],[.755,.891,.966,.011]];
  const pos=[],rgb=[],index=[],dark=new T.Color(gown),light=new T.Color(fin);
  const vertex=(x,y,z,color)=>{
    const i=pos.length/3;pos.push(x,y,z);rgb.push(color.r,color.g,color.b);return i;
  };
  const stitch=(a,b,c,d)=>index.push(a,b,c,a,c,d);
  const ring=[];
  for(let j=0;j<n;j++)ring.push([cos(2*PI*j/n),sin(2*PI*j/n)]);
  const stations=[];
  for(let i=0;i<hip.length+steps;i++){
    const u=Math.max(0,(i-hip.length+1)/steps);
    const [y,z,a,w,d]=hip[i]??[0,0,0,.105+.273*(1-u)**1.42+.07*u**14,.092+.212*(1-u)**1.3];
    const tint=dark.clone().lerp(light,T.MathUtils.smoothstep(u,.21,.97));
    stations.push([w,d]);
    for(let j=0;j<n;j++){
      const [l,v]=ring[j],id=vertex(l*w,y+v*d*cos(a),z+v*d*sin(a),tint);
      const next=id+(j+1)%n-j;
      if(i)stitch(id-n,id,next,next-n);
    }
  }
  const fork=pos.length/3-n,blades=[];
  for(const s of [-1,1]){
    const points=[];
    let edge=Array.from({length:n/2+1},(_,j)=>fork+(n+n/4-s*j)%n);
    const face=(a,b,c)=>s===1?index.push(a,c,b):index.push(a,b,c);
    for(const [u,lo,hi,d] of leaves){
      const row=[];
      for(let j=0;j<=n/2;j++){
        const a=PI*j/(n/2),v=sin(a),w=.12+.88*v;
        const tint=light.clone().lerp(dark,.72*(1-v)**2);
        if(j===2||j===6)tint.lerp(new T.Color(0xffedb5),.38);
        row.push(vertex(0,0,0,tint));points.push([s*(lo+(hi-lo)*w),d*cos(a)]);
      }
      row.push(vertex(0,0,0,dark));points.push([s*lo,0]);
      for(let j=0;j<row.length;j++){
        const b=(j+1)%row.length;
        if(j<edge.length)face(edge[j],row[j],row[b]);
        if(j<edge.length)face(edge[j],row[b],edge[(j+1)%edge.length]);
        else face(edge[0],row[j],row[b]);
      }
      edge=row;
    }
    const tip=vertex(0,0,0,light);points.push([s*.975,0]);
    for(let j=0;j<edge.length;j++)face(edge[j],tip,edge[(j+1)%edge.length]);
    blades.push(points);
  }
  const geo=new T.BufferGeometry();
  const attr=new T.Float32BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position',attr);geo.setIndex(index);
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.boundingSphere=new T.Sphere(new T.Vector3(0,.25,-1.49),2.42);
  const mesh=new T.Mesh(geo,lit);mesh.name='Lagoon tail';mesh.userData.airborne=true;
  g.add(mesh);
  const bend=(t,dodge,outside,end,dance)=>{
    let x=0,y=-.314,z=-.426,ux=0,uy=0,uz=-1;
    let turn=.4*cos(t-.28)*(1-.7*outside)-.47*dodge*(1-outside)+.164*outside;
    if(dance)turn=T.MathUtils.lerp(turn,.42*cos(dance.phase+1.64)*(1-dance.open)+dance.fan*dance.open,dance.mix);
    let cursor=hip.length*n;
    let l,h,c,s;
    const emit=(w,d)=>attr.setXYZ(cursor++,x+h*w+l*s*d,y+c*d,z-l*w+h*s*d);
    const sweep=(pitch,yaw,length)=>{
      c=cos(pitch);s=sin(pitch);l=sin(yaw);h=cos(yaw);
      const vx=-l*c,vy=s,vz=-h*c;
      x+=length*.5*(ux+vx);y+=length*.5*(uy+vy);z+=length*.5*(uz+vz);
      ux=vx;uy=vy;uz=vz;
    };
    let angle=.83+.32*sin(t-.49)-.425*dodge;
    if(dance){
      const {mix,slap,phase,open}=dance;
      angle=T.MathUtils.lerp(angle,.95+.12*sin(phase*2)-slap*(.5+.5*cos(phase))**4+.15*open,mix);
    }
    for(let i=1;i<=steps;i++){
      const u=i/steps,[w,d]=stations[hip.length+i-1];
      sweep(angle*u+.047*u*(1-u)*cos(t),turn*u,1.96/steps);
      for(const [l,v] of ring)emit(w*l,d*v);
    }
    const baseX=x,baseY=y,baseZ=z;
    const curl=.48+.285*sin(t-1.5);
    const flick=dance?T.MathUtils.lerp(curl,.52+.3*sin(dance.phase-.7),dance.mix):curl;
    for(const points of blades){
      x=baseX;y=baseY;z=baseZ;
      ux=-sin(turn)*cos(angle);uy=sin(angle);uz=-cos(turn)*cos(angle);
      let last=0,start=0;
      for(let j=0;j<=leaves.length;j++){
        const u=j===leaves.length?.802:leaves[j][0];
        sweep(angle+flick*u,turn,u-last);
        last=u;
        const stop=j===leaves.length?points.length:start+n/2+2;
        for(;start<stop;start++)emit(points[start][0],points[start][1]);
        if(j===4)end.set(x,y,z);
      }
    }
    if(dance)for(let i=0;i<2;i++)dance.tips[i].fromBufferAttribute(attr,attr.count-1-i*blades[0].length);
    attr.needsUpdate=true;geo.computeVertexNormals();
  };
  bend(0,0,0,new T.Vector3());
  geo.attributes.normal.setUsage(T.DynamicDrawUsage);
  return bend;
}
function singer(group,k,people){
  const [complexion,hair,gown,fin]=[
    [0xf0b084,0x803321,0x167b72,0x56e6af],
    [0xc2805a,0x272323,0xda5d3d,0xffb468],
    [0xffcc96,0xe59839,0x256093,0x73ddea]
  ][k];
  const g=node(group),f=new Figure(g);
  g.name='Lagoon singer';people?.push(g);
  const skin=animalFaces?pelts[k]:complexion;
  // Shorten the bodice between belt and ribs. Shoulder sockets and
  // jewellery move with the collar, leaving the swimming pivot in place.
  const drop=animalFaces?.22:0,neck=animalFaces?.30:1;
  const collar=1.038-drop,rest=1.142-drop;
  const head=node(g,0,rest,.051),h=new Figure(head);
  if(animalFaces){
    const throat=animalHead(h,k,gown,fin),previous=1.10;
    head.scale.setScalar(previous*1.15);
    // Anchor the exposed neck at the collar. Account for each jaw's
    // offset so enlarging the face doesn't lengthen the neck again.
    head.position.y=collar+neck*(rest+previous*throat-collar)-head.scale.y*throat;
  }else humanHead(h,k,skin,hair,gown,fin);
  build(h);
  const hem=[.153,0,.302,.232],shoulder=[.928-drop,0,.369,.207],rim=[collar,.012,.11,.098];
  // Shared edge positions, separate colours. Keep the waist curved
  // through the small of the back and the sleeves round at the socket.
  f.upright(pale,[[.059,0,.34,.26],[.106,0,.323,.247],hem],16,[]);
  f.upright(gown,[hem,[.243-drop*.21,.003,.281,.218],[.326-drop*.34,.007,.266,.211],
    [.413-drop*.5,.012,.262,.212],[.509-drop*.69,.018,.277,.224],
    [.667-drop,.024,.32,.247],[.768-drop,.022,.359,.258],
    [.849-drop,.01,.389,.242],[.895-drop,.004,.386,.224],shoulder],16,[]);
  f.upright(pale,[shoulder,[.963-drop,0,.322,.201],[1.007-drop,.009,.217,.157],rim],16,[]);
  f.upright(skin,[rim,[collar+.026,.019,.094,.083],[collar+(animalFaces?.105:.217),.03,.097,.091]],16,[]);
  for(let i=-4;i<=4;i++){
    const a=i*.286;
    f.rod(i%2?fin:pale,[.31*sin(a),.948-drop,.211*cos(a)],[.351*sin(a),.911-drop-.096*cos(a),.25*cos(a)+.036],.015,.007,5);
  }
  jewel(f,pale,0,.786-drop,.287,.076,.103,.037,10);
  jewel(f,fin,0,.788-drop,.314,.058,.081,.026,8);
  const arms=[];
  for(const s of [-1,1]){
    const arm=node(g,s*.331,.848-drop,0),m=new Figure(arm);
    if(animalFaces)arm.scale.setScalar(.86);
    m.sweep(gown,[[-s*.081,0,0,.084],[-s*.03,.001,.003,.11],[s*.024,-.012,.004,.126],
      [s*.076,-.055,.003,.136],[s*.134,-.137,.003,.132],[s*.194,-.26,.006,.11],
      [s*.25,-.366,.017,.091]],12);
    m.sweep(skin,[[.243*s,-.354,.018,.077],[.285*s,-.433,.038,.081],
      [.31*s,-.474,.061,.083],[.34*s,-.507,.094,.08],[.395*s,-.561,.177,.066],
      [.443*s,-.618,.264,.047],[.462*s,-.668,.329,.042]],10);
    m.sweep(pale,[[.236*s,-.34,.012,.106],[.258*s,-.383,.021,.102]],12);
    m.sweep(pale,[[.43*s,-.609,.246,.063],[.448*s,-.629,.282,.054]],10);
    m.upright(skin,[[-.742,.396,.047,.036,s*.496],[-.704,.364,.066,.051,s*.484],
      [-.661,.321,.054,.049,s*.465],[-.63,.301,.042,.036,s*.456]],8);
    m.sweep(skin,[[.443*s,-.688,.361,.026],[.409*s,-.729,.406,.018]],6);
    for(let i=0;i<3;i++){
      const x=(.46+i*.034)*s;
      m.sweep(skin,[[x,-.721,.383,.022],[x+.013*s,-.763,.424,.019],[x+.023*s,-.766,.46-.009*i,.012]],5);
    }
    build(m);arms.push(arm);
  }
  build(f);
  const bend=dolphinTail(g,gown,fin);
  const ripple=new T.Mesh(new T.RingGeometry(.925,1,28),new T.MeshBasicMaterial({
    color:0xc4fff4,transparent:true,opacity:.73,depthWrite:false,side:T.DoubleSide
  }));
  ripple.material=localMaterial(ripple.material);
  ripple.rotation.x=-PI/2;group.add(ripple);
  const end=new T.Vector3(),tips=[new T.Vector3(),new T.Vector3()];
  let lane=0,shiftX=0,shiftZ=0,driftX=0,driftZ=0;
  return (time,visitor,eye,dt,act)=>{
    const dance=act?.active?act.dance(k,time):null;
    const a=act?act.lane(k,time):k*2*PI/3+time*.154+1.41;
    let x=8.89*sin(a),z=6.26*cos(a);
    const dx=visitor.x-pool.x,dz=visitor.z-pool.z;
    const heading=Math.atan2(8.89*cos(a),-6.26*sin(a))-.22;
    const tx=sin(heading),tz=cos(heading);
    // Begin the bend before the hands reach the float. Choose one side
    // for the whole pass, including both flukes. A closest-point push
    // alone would reverse direction when the two centres coincide.
    const r=Math.max(.001,Math.hypot(dx/8.89,dz/6.26));
    const ahead=(dx*sin(a)/8.89+dz*cos(a)/6.26)/r;
    const passing=T.MathUtils.smoothstep(ahead,-.06,.716)*T.MathUtils.smoothstep(r,.31,.68);
    if(passing>.01&&!lane)lane=r>.85?1:-1;
    if(passing<=.01)lane=0;
    // Shift the path normal to the ellipse at the visitor. The normal
    // at the moving waist sweeps right across the tail on the tight bends.
    const sx=dx/(8.89**2),sz=dz/(6.26**2);
    const scale=Math.max(.001,Math.hypot(sx,sz));
    const space=(r-1)*r/scale;
    const target=lane*passing*T.MathUtils.clamp(1.847-lane*space,0,2.72);
    // Rate limit the offset in world space. The normal turns through
    // half a circle as a cat swims through the centre of the pool.
    const ex=sx/scale*target-shiftX,ez=sz/scale*target-shiftZ;
    const blend=Math.min(1-Math.exp(-16*dt),2.6*dt/Math.max(.001,Math.hypot(ex,ez)));
    shiftX+=ex*blend;shiftZ+=ez*blend;
    const slide=Math.hypot(shiftX,shiftZ)*(shiftX*sin(a)+shiftZ*cos(a)<0?-1:1);
    const dodge=T.MathUtils.smoothstep(Math.abs(slide),0,1.5);
    x-=shiftX;z-=shiftZ;
    if(eye&&eye.y<pool.level+3.45){
      const reach=Math.hypot(x-eye.x+pool.x,z-eye.z+pool.z);
      const nudge=.83*(1-dodge)*(1-T.MathUtils.smoothstep(reach,.42,2.26));
      x+=tz*nudge;z-=tx*nudge;
    }
    const margin=Math.max(1,Math.hypot(x/10.45,z/7.95));x/=margin;z/=margin;
    const t=time*2.92+k*4.13;
    g.position.set(x,.18+.091*sin(t),z);
    g.rotation.set(.086+.06*sin(t),heading,.08*cos(t),'YXZ');
    const aim=Math.atan2(dx-x,dz-z)-g.rotation.y;
    head.rotation.set(.043*sin(t+.4),.676*sin(aim),-.048*cos(t*.76));
    const outside=T.MathUtils.smoothstep(-slide,.3,1.41);
    if(dance)dance.tips=tips;
    bend(t,dodge,outside,end,dance);
    arms[0].rotation.x=.53*cos(t);
    arms[1].rotation.x=-.5*cos(t);
    arms[1].rotation.z=.21+.34*sin(t*.63);
    // A sudden turn by the cat can still close the lane. Project the
    // swimmer's centreline clear of the float, including the swinging fin.
    // Keep the sideways drift between frames, then ease back to the orbit.
    end.applyQuaternion(g.quaternion);
    const originX=x,originZ=z,restore=Math.exp(-3.4*dt);
    x+=driftX*restore;z+=driftZ*restore;
    const length2=end.x*end.x+end.z*end.z;
    for(let pass=0;pass<16;pass++){
      const u=T.MathUtils.clamp(((dx-x)*end.x+(dz-z)*end.z)/length2,0,1);
      const px=x+end.x*u-dx,pz=z+end.z*u-dz;
      const gap=Math.hypot(px,pz),limit=1.84+.136*u;
      let move=0;
      if(gap<limit){
        move=limit-gap;
        const push=move/Math.max(.0001,gap);
        x+=px*push;z+=pz*push;
        // With the swimmer trapped between float and coping, a radial
        // push would immediately be undone by the rim. Slide along it.
        if(pass>0&&move>.001){
          const rx=x+u*end.x,rz=z+u*end.z,d=Math.hypot(rx,rz);
          if(px*rx+pz*rz>gap*d*.15){
            const glide=(px*rz-pz*rx>=0?1:-1)*move/d;
            x+=rz*glide;z-=rx*glide;
          }
        }
      }
      // Leave enough water beyond the tail for both spread fins.
      const rim=Math.hypot((x+end.x)/11.33,(z+end.z)/8.91);
      if(rim>1){
        x-=(x+end.x)*(1-1/rim);z-=(z+end.z)*(1-1/rim);
      }
      const bound=Math.max(1,Math.hypot(x/10.63,z/8.19));x/=bound;z/=bound;
      if(move<.002&&rim<=1&&bound<=1)break;
    }
    driftX=x-originX;driftZ=z-originZ;
    g.position.x=x;g.position.z=z;
    ripple.position.set(x,.082,z);
    ripple.scale.set(.64+.1*sin(t),.73+.14*cos(t),1);
    if(dance){
      // Moving joints keep their pivots and lengths. The two fins still
      // share the tail's last ring, including on the slap and recovery.
      const {mix,angle,radius,height,lift,sweep,slap,solo,open,lean,heading:turn,beat}=dance;
      const blend=(v,w)=>T.MathUtils.lerp(v,w,mix);
      const headingDelta=turn-heading;
      const spin=act.measure<4?heading+mix*Math.atan2(sin(headingDelta),cos(headingDelta)):turn;
      g.rotation.set(blend(g.rotation.x,.06+.093*sin(beat/3)),
        spin,blend(g.rotation.z,lean),'YXZ');
      // Interpolate the two radii, not a chord through the float.
      g.position.set(blend(8.89,radius)*sin(angle)+(1-mix)*(x-8.89*sin(a)),
        blend(g.position.y,height),blend(6.26,radius)*cos(angle)+(1-mix)*(z-6.26*cos(a)));
      head.rotation.set(blend(head.rotation.x,-.018+.024*sin(beat/3)-.19*open),blend(head.rotation.y,(-.22+.29*cos(beat/3))*(1-open)),
        blend(head.rotation.z,.044*sin(beat/3+.4)));
      for(let i=0;i<2;i++){
        const sign=i?1:-1,arm=arms[i];
        arm.rotation.set(blend(arm.rotation.x,(1-open)*(.46*cos(beat/3+sign*.62)+solo*.19)),
          0,blend(arm.rotation.z,sign*(lift+sign*sweep)),'ZXY');
      }
      for(const pt of tips)pt.applyQuaternion(g.quaternion).add(g.position);
      ripple.position.set(g.position.x,.082,g.position.z);
      g.userData.contact=tips[0].y<tips[1].y?tips[0]:tips[1];
      ripple.scale.multiplyScalar(1+mix*slap*.42*(.5+.5*cos(beat)));
    }else g.userData.contact=null;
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
export function mouthOfTruth(room,perform=false){
  const g=node(room,0,3.18,-8.25);
  g.name='Mouth of Truth';
  g.scale.setScalar(2.14);
  let f=new Figure(g);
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
  // Only the indoor relief breathes. Do not scale the stand under it
  // or add moving parts to the static version on the roof.
  let face,jaw;
  if(perform){
    build(f);face=node(g);face.name='Marble mask';f=new Figure(face);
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
  if(perform){
    build(f);jaw=node(face);jaw.name='Singing mouth';f=new Figure(jaw);
  }
  relief(0,-.285,[[.24,.144,.308],[.197,.099,.411,marble],[.16,.067,.429,shade],
    [.151,.06,.419,deep],[.145,.056,.365,cavity]],20,.53);
  lock([[-.151,-.362,.388],[0,-.381,.41],[.151,-.362,.388]],.034,.029,light);
  build(f);
  if(perform)return act=>{
    const t=act.seconds,b=act.measure;
    const hold=T.MathUtils.smoothstep(b,1.82,2)*(1-T.MathUtils.smoothstep(b,16.88,17.51));
    const song=act.open,breath=hold*(.026*sin(t*5.236-.4)+.026*song)*(act.small?.4:1);
    face.scale.set(1+breath*.61,1+breath,1+breath);
    face.position.y=.966*breath;
    const k=1-hold*.32+song*1.41;
    jaw.scale.set(1+.06*hold-.21*song,k,1+.08*song);
    jaw.position.set(0,.18*(k-1),.016*song);
  };
}

function stoneGate(room,z0,threshold){
  const portal=node(room,0,0,z0);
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
  // Use the current pose, even on reduced motion or when reversing.
  // Both leaves meet at the layer change. Keep the trailing gate open
  // until the eye as well as the cat has passed through its jamb.
  const side=z0>threshold?1:-1;
  return (x,z,eye,active)=>{
    const gap=(z-z0)*side,head=(eye-z0)*side;
    const progress=(z-threshold)*side;
    const span=T.MathUtils.lerp(1.35,.43,T.MathUtils.smoothstep(head-gap,0,1.48));
    const band=T.MathUtils.smoothstep(progress,0,span);
    const open=active?(1-T.MathUtils.smoothstep(abs(x),2.2,4.8))*
      (1-T.MathUtils.smoothstep(gap,1.42,5.1))*band:0;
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
  const spray=localMaterial(glow.clone());
  spray.transparent=true;spray.depthWrite=false;spray.forceSinglePass=true;
  build(f,spray);
  const stream=room.children.at(-1);
  stream.name='Fountain';
  const geo=stream.geometry,pos=geo.attributes.position;
  geo.boundingSphere=new T.Sphere(new T.Vector3(0,1.4,-6.3),2.26);
  pos.setUsage(T.DynamicDrawUsage);
  stream.renderOrder=2;
  let lastStart=0,lastEnd=1;
  return (time,p,eye,act)=>{
    // Cut the supply at the spout first. Let the last water reach the pool.
    const [start,end]=act.stream;
    stream.visible=start<end;
    if(!stream.visible)return;
    if(start!==lastStart||end!==lastEnd){
      let cursor=0;
      const put=v=>pos.setXYZ(cursor++,...v);
      for(let i=0;i<12;i++)for(let j=0;j<6;j++){
        const a=j*PI/3,b=a+PI/3;
        const t=start+(end-start)*i/12,u=start+(end-start)*(i+1)/12;
        const p=fall(t,a),q=fall(t,b),r=fall(u,b),s=fall(u,a);
        put(p);put(q);put(r);put(p);put(r);put(s);
      }
      geo.setDrawRange(0,start===0&&end===1?Infinity:first);
      pos.needsUpdate=true;lastStart=start;lastEnd=end;
    }
    // Test the twelve segments of falling water against the sight line.
    // Keep the cat legible when the camera is under the waterfall.
    let gap=1;
    if(eye&&p.z-pool.z< -3.4&&abs(p.x-pool.x)<6){
      const x=p.x-pool.x,y=p.y-pool.level+.62,z=p.z-pool.z;
      const dx=eye.x-p.x,dy=eye.y-pool.level-y,dz=eye.z-p.z;
      const d2=Math.max(.001,dx*dx+dy*dy+dz*dz);
      for(let j=0;j<=12;j++){
        const t=j/12,a=-x,b=1.5*(2.57-.12*t-2.4*t*t)-y,c=1.5*(-7.46+1.96*t)-.23-z;
        const u=T.MathUtils.clamp((a*dx+b*dy+c*dz)/d2,0,1);
        gap=Math.min(gap,Math.hypot(a-u*dx,b-u*dy,c-u*dz));
      }
    }
    spray.opacity=.088+.912*T.MathUtils.smoothstep(gap,.34,.92);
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

// Spend a little of each approach frame on the next door's view. Use
// references only. No reparenting, scene clone or extra render target.
function drawSample(renderer,scene,lens){
  const was=renderer.getScissorTest(),clip=renderer.getScissor(new T.Vector4());
  try{
    renderer.setScissorTest(true);renderer.setScissor(0,0,1,1);
    renderer.render(scene,lens);
  }finally{
    renderer.setScissor(clip);
    renderer.setScissorTest(was);
  }
}
function doorLens(viewer,inside){
  const lens=new T.PerspectiveCamera(inside?99:viewer.fov+6,
    inside?Math.max(1,viewer.aspect):viewer.aspect*1.04,.065,viewer.far);
  if(inside)lens.layers.set(3);
  else {lens.layers.enable(1);lens.rotation.set(-.26,PI,0,'YXZ');}
  // Stand back far enough to include the approaching cat and its outfit.
  lens.position.set(pool.x,pool.level+1.9,pool.z+(inside?43:16.8));
  lens.updateMatrixWorld();
  return lens;
}
function warmSide(scene,viewer,inside){
  const lens=doorLens(viewer,inside);
  const cone=new T.Frustum().setFromProjectionMatrix(
    new T.Matrix4().multiplyMatrices(lens.projectionMatrix,lens.matrixWorldInverse));
  const batch=new T.Group(),scratch=new T.Scene();
  scratch.fog=scene.fog;scratch.matrixWorldAutoUpdate=false;
  const objects=[],textures=new Set();
  scene.traverseVisible(o=>{
    if(!lens.layers.test(o.layers))return;
    if(o.isLight){scratch.children.push(o);return;}
    if(!(o.isMesh||o.isSprite||o.isPoints||o.isLine))return;
    if(o.frustumCulled&&!(o.isSprite?cone.intersectsSprite(o):cone.intersectsObject(o)))return;
    if(!o.children.length)objects.push(o);
    for(const m of Array.isArray(o.material)?o.material:[o.material])
      if(m.map?.image&&!m.map.isRenderTargetTexture)textures.add(m.map);
  });
  // Linking is deferred by WebGL. Queue shader work first, then warm
  // the vertex buffers in tiny batches, well ahead of the visible draw.
  objects.sort((a,b)=>Number(!!a.material.map)-Number(!!b.material.map));
  const maps=[...textures],n=scratch.children.length;
  const count=inside?7:64;
  let queued=0,drawn=0,age=0;
  return renderer=>{
    if(queued<objects.length){
      batch.children=objects.slice(queued,queued+count*3);
      renderer.compile(batch,lens,scratch);
      queued+=batch.children.length;
      batch.children.length=0;
    }
    for(let i=0;i<(inside?1:3)&&maps.length;i++)renderer.initTexture(maps.pop());
    if(++age<=(inside?6:12)||renderer.shadowMap.needsUpdate)return false;
    const stop=Math.min(drawn+count,objects.length);
    for(;drawn<stop;drawn++)scratch.children.push(objects[drawn]);
    try{drawSample(renderer,scratch,lens);}
    finally{scratch.children.length=n;}
    return drawn===objects.length;
  };
}

export function grotto(g,dynamic,animations){
  const bath=g.userData.bath=bathPlan();
  const act=bath.concert=poolConcert(pool);
  const entry=node(g,0,0,-10);
  entry.name='Bath vestibule';dynamic.add(entry);
  const f=new Figure(entry);
  const inner=stoneGate(entry,18,bath.threshold),outer=stoneGate(entry,23.02,bath.threshold);
  for(const side of [-1,1]){
    f.box(lapis,2.08*side,2.73,20.5,.18,5.46,4.96);
    for(let i=0;i<5;i++){
      const z=18.64+i*.926;
      f.block(0x216765,1.923*side,1.83,z,.17,3.38,.81);
      f.box(stone,1.851*side,1.84,z,.05,3.11,.05);
    }
    f.box(stone,1.897*side,.27,20.48,.19,.36,4.65);
    f.box(stone,1.897*side,3.51,20.48,.21,.16,4.65);
  }
  f.box(lapis,0,3.84,20.52,6.26,.249,4.93);
  f.box(0xdeba85,0,-.021,20.76,4.07,.18,5.52);
  build(f);
  entry.traverse(o=>o.layers.enable(3));
  const venue=visitGroup(entry,'Hidden lagoon',function* (room){
    const gleam=yield* thermae(room);
    const source=node(room,0,0,-.23);
    source.scale.setScalar(1.5);
    const sing=mouthOfTruth(source,true);
    const flow=fountain(source);
    yield;
    const people=[],effects=stageEffects(room);
    const dancers=[0,1,2].map(k=>singer(room,k,people));
    return (time,p,dt,camera)=>{
      gleam(time);flow(time,p,bath.eye,act);sing(act);
      for(const swim of dancers)swim(time,p,bath.eye,dt,act);
      if(act.active)act.frame(camera,people);
      effects(act,camera,people);
    };
  });
  let clock=0;
  let prepareIn,prepareOut,readyIn=false,readyOut=false;
  bath.prepareView=(renderer,scene,viewer,p,opening)=>{
    const x=p.x-pool.x,at=p.z-pool.z,eye=viewer.position.z-pool.z;
    inner(x,at,eye,bath.inside);
    outer(x,at,eye,!bath.inside&&p.y<pool.level+5);
    const room=venue.root;
    if(!room||renderer.getRenderTarget())return;
    // A direct launch inside has never baked the park's static shadows.
    // Do that once behind the opening screen, with the complete scene.
    if(opening&&bath.inside&&renderer.shadowMap.needsUpdate){
      drawSample(renderer,scene,doorLens(viewer,false));
      readyOut=true;
    }
    if(bath.inside){readyIn=true;prepareIn=null;}
    if(!readyIn){
      if(!prepareIn){
        room.updateWorldMatrix(true,true);
        room.visible=true;
        try{prepareIn=warmSide(scene,viewer,true);}
        finally{room.visible=false;}
      }
      if(prepareIn(renderer)){readyIn=true;prepareIn=null;}
    }else if(bath.inside&&!readyOut&&eye<bath.threshold-.17){
      prepareOut??=warmSide(scene,viewer,false);
      if(prepareOut(renderer)){readyOut=true;prepareOut=null;}
    }
  };
  bath.afterMove=(p,dt,camera)=>{
    if(bath.inside){
      const render=venue.prepare(true);
      venue.root.visible=true;render(clock,p,dt,camera);
    }
  };
  animations.push((time,dt,visitor,distance,passenger,cat)=>{
    bath.clock=clock=time;
    const x=visitor.x-pool.x,z=visitor.z-pool.z;
    const near=abs(x)<10&&z>13&&z<35&&visitor.y<pool.level+5;
    const active=!!cat&&bath.inside;
    if(!active&&!near){venue.release();prepareIn=prepareOut=null;readyIn=false;}
    if(!active&&cat&&near)venue.prepare(false);
    if(venue.root)venue.root.visible=active;
    if(!cat){inner(x,z,0,false);outer(x,z,0,false);}
  });
}
