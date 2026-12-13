import * as T from '../vendor/three.module.min.js';
import {coast,margin,lawn,beachHeight,landHeight,tunnelHeight,outsideDeck,roadPoint,roadSide,da} from './land.js?v=31';
import { dragGuide } from './hints.js?v=32.9';
import { createCat } from './cat.js?v=32.9';
import { travelFraction,followLag } from './motion.js?v=32.8';
import { hatch, sample, hall, obstructs, waterline, dock, dry, coil, landing, end } from './passage.js?v=32';
import { underground, tidalShaft } from './abyss.js?v=32.9';
import { makeRover } from './traffic.js?v=32.9';
import { Figure } from './menagerie.js?v=31.4';
import { animalPerches,wingTrails } from './flight.js?v=25';
import { treeHouse } from './access.js?v=32.9';
import { jump, lake, pointAt, trackLength } from './track.js?v=13';

const {sin,cos,PI}=Math;
const {clamp,damp,lerp}=T.MathUtils;
const vector=(...p)=>new T.Vector3(...p);
const group=(parent,x=0,y=0,z=0)=>{
  const g=new T.Group();
  g.position.set(x,y,z);
  parent.add(g);
  return g;
};
const sides=[-1,1];
function treeDeck(x,z){
  const d=Math.hypot(x-treeHouse.x,z-treeHouse.z);
  if(d>treeHouse.radius-.16)return null;
  if(Math.hypot(x-treeHouse.x,z-treeHouse.z+treeHouse.landing)<1.61)return treeHouse.y+.128;
  return treeHouse.y+(d<8.8?.137:.083);
}

// Mesh bounds are used only to find candidates. A shop front, a curved
// branch and an open arch are tested against their actual triangles.
export function mapPark(park,groundAt,supports,shells=[],traffic,dynamic=new Set()) {
  const bins=new Map();
  const cell=x=>Math.floor(x/8), key=(x,z)=>x+z*128;
  const point=vector(),nearest=vector(),triangle=new T.Triangle(),normal=vector();
  let stamp=0;
  const bounds=new T.Box3();
  const buildings=new Set(['Miniature street','Shop','Sphinx','Pyramid','Assembly tower','Skyline','Lido lookout','Pavilion','Clock arcade','Pipe organ promenade','Palm house','Orchid house','High aviary','Slide Park','Big Top']);
  function insert(bounds,geometry,matrix,solid=true,roof=false,stair=false,moving=null,barrier=false) {
    const {min,max}=bounds;
    if(max.y<lake.floor)return;
    // Collision only needs these two buffers. The render meshes may be batched
    // and discarded, together with their normals, colours and texture coordinates.
    const item={box:bounds.clone(),position:geometry?.attributes.position,index:geometry?.index?.array,
      matrix,solid,roof,stair,moving,barrier,stamp:0};
    for(let i=cell(min.x);i<=cell(max.x);i++)for(let j=cell(min.z);j<=cell(max.z);j++) {
      const k=key(i,j);
      if(!bins.has(k))bins.set(k,[]);
      bins.get(k).push(item);
    }
  }
  const post=new T.CylinderGeometry(1,1,1,12);
  function proxy(x,y,z,w,h,d,geometry) {
    bounds.min.set(x-w,y-h,z-d);
    bounds.max.set(x+w,y+h,z+d);
    insert(bounds,geometry,geometry?new T.Matrix4().makeScale(w,2*h,d).setPosition(x,y,z):null);
  }
  park.updateMatrixWorld(true);
  for(const obj of park.children) {
    if(obj.name==='Garden terrace'||obj.userData.softRadius)continue;
    obj.traverse(n=>{
      if(!n.isMesh || (n.material.transparent&&!n.userData.solidGlass) || n.userData.airborne || n.userData.pavement)return;
      if(!n.geometry.boundingBox)n.geometry.computeBoundingBox();
      bounds.copy(n.geometry.boundingBox).applyMatrix4(n.matrixWorld);
      // Soft foliage brushes past the car. Posts and tree trunks stay solid.
      const moving=obj.name==='saurian'||n.userData.capstone||n.userData.strike||n.userData.mobileHead?n:null;
      // Keep the original climbing set for cats. Birds can also use the
      // level faces of stationary props, platforms and unnamed structures.
      const span=bounds.max.x-bounds.min.x>.5&&bounds.max.z-bounds.min.z>.5;
      let roof=buildings.has(obj.name)?'building':span&&bounds.max.y>lawn+.85?'perch':false;
      for(let parent=n;roof&&parent!==park;parent=parent.parent){
        if(parent.userData.animal||dynamic.has(parent)||parent.userData.movingDoor||moving)roof=false;
      }
      // Cover the entire patrol, including head turns and the tail sweep.
      if(n.userData.strike){bounds.expandByScalar(2.2);roof=false;}
      else if(n.userData.capstone)bounds.max.y+=n.userData.capstone;
      else if(n.userData.mobileHead)bounds.expandByScalar(n.userData.mobileHead);
      else if(moving)bounds.setFromCenterAndSize(obj.position,new T.Vector3(82,86,42));
      const barrier=obj.name==='Crash barriers'||roof==='building';
      insert(bounds,n.geometry,n.matrixWorld.clone(),obj.name!=='Leaf bed',roof,n.userData.stairDeck,moving,barrier);
    });
  }
  // Only the cat and its camera fit through the hollow tree.
  bounds.min.set(treeHouse.lowerX-1.66,lawn,treeHouse.lowerZ-10.15);
  bounds.max.set(treeHouse.lowerX+1.66,lawn+11.6,treeHouse.lowerZ-8.8);
  insert(bounds,null,null,true,false,true);
  for(const foot of supports)proxy(foot.x,foot.y+foot.height*.5,foot.z,.37,foot.height*.5,.37,post);
  for(const x of [-3.65,3.65])for(const z of [34,45,56])proxy(x,5, z,.65,10.13,.65,post);
  proxy(0,14.99,45,7.56,.64,18.5);
  // Leave the space under the elevated wheel open except for its real feet.
  proxy(-8,47,129,45,42,8);
  proxy(94,36.49,-40,14.16,3.74,14.16,post);
  proxy(94,41.38,-40,6.61,3.02,6.61,post);
  // Keep both tunnel mouths open. Their walls use the rendered panels.
  for(const geometry of shells){
    geometry.computeBoundingBox();
    insert(geometry.boundingBox,geometry,new T.Matrix4());
  }
  for(let i=0;i<trackLength;i+=1.7) {
    if(i>jump.start && i<jump.end)continue;
    const p=pointAt(i);
    const r=1.18;
    proxy(p.x,p.y+.19,p.z,r,r,r);
  }
  function updateVertices(b){
    if(b.moving&&!b.matrix.equals(b.moving.matrixWorld)){
      b.matrix.copy(b.moving.matrixWorld);
      if(b.vertices)b.vertices.copy(b.position).applyMatrix4(b.matrix);
    }
    b.vertices??=b.position.clone().applyMatrix4(b.matrix);
  }
  // Cache transformed positions only for meshes actually approached.
  function contact(x,y,z,r,car=false,out=null,checkTraffic=true,onFoot=false,flight=null) {
    if(terrain.pedestrian?.contact(x,y,z,r,out)||terrain.diver?.contact(x,y,z,r,out))return true;
    point.set(x,y,z);
    let best=r*r,strike=null,barrier=false;
    stamp++;
    for(let i=cell(x-r);i<=cell(x+r);i++)for(let j=cell(z-r);j<=cell(z+r);j++) {
      const list=bins.get(key(i,j));
      if(!list)continue;
      for(const b of list) {
        if(b.stamp===stamp || (car&&!b.solid) || (onFoot&&b.stair)) continue;
        b.stamp=stamp;
        if(b.box.clampPoint(point,nearest).distanceToSquared(point)>=best)continue;
        if(!b.position) {
          if(!out)return true;
          out.subVectors(point,nearest).normalize();
          strike=null;barrier=false;
          best=point.distanceToSquared(nearest);
          continue;
        }
        updateVertices(b);
        const v=b.vertices,idx=b.index;
        const count=idx?idx.length:v.count;
        for(let k=0;k<count;k+=3) {
          triangle.a.fromBufferAttribute(v,idx?idx[k]:k);
          triangle.b.fromBufferAttribute(v,idx?idx[k+1]:k+1);
          triangle.c.fromBufferAttribute(v,idx?idx[k+2]:k+2);
          if(Math.min(triangle.a.y,triangle.b.y,triangle.c.y)>y+r||
             Math.max(triangle.a.y,triangle.b.y,triangle.c.y)<y-r)continue;
          triangle.closestPointToPoint(point,nearest);
          const d2=nearest.distanceToSquared(point);
          if(d2>=best)continue;
          if(!out)return true;
          best=d2;
          strike=b.moving?.userData.strike;
          barrier=b.barrier;
          out.subVectors(point,nearest).normalize();
        }
      }
    }
    if(flight&&strike)strike(flight);
    if(checkTraffic&&traffic?.contact(x,y,z,Math.sqrt(best),out))return true;
    return car&&barrier?'barrier':best<r*r;
  }
  // Query the same world-space triangles as the collision map, before
  // the meshes are merged. Moving animals have their own landing surfaces.
  const ray=new T.Ray(vector(),new T.Vector3(0,-1,0)),hit=vector(),face=vector();
  function rooftop(x,y,z,out,feet=false,depth=8){
    let top=-Infinity;
    if(y>=treeHouse.y&&y<=treeHouse.y+8){
      top=treeDeck(x,z)??top;
      if(Number.isFinite(top)&&out)out.set(0,1,0);
    }
    ray.origin.set(x,y+.09,z);
    const list=bins.get(key(cell(x),cell(z)));
    if(!list)return Number.isFinite(top)?top:null;
    for(const b of list){
      const {min,max}=b.box;
      if(!b.roof||(feet&&b.roof!=='building')||max.y<y-depth||max.y<=top||min.y>y+.09||x<min.x||x>max.x||z<min.z||z>max.z)continue;
      updateVertices(b);
      const v=b.vertices,index=b.index;
      // Painted two-sided roofs are often wound backwards. Cache only the
      // usable triangles on first approach and orient their normals up.
      if(!b.tops){
        const tops=[];
        for(let k=0;k<(index?.length??v.count);k+=3){
          const a=index?index[k]:k,c=index?index[k+1]:k+1,d=index?index[k+2]:k+2;
          triangle.a.fromBufferAttribute(v,a);
          triangle.b.fromBufferAttribute(v,c);
          triangle.c.fromBufferAttribute(v,d);
          triangle.getNormal(face);
          if(Math.abs(face.y)>=(b.roof==='building'?.72:.96))tops.push(a,c,d);
        }
        b.tops=v.count>65535?new Uint32Array(tops):new Uint16Array(tops);
      }
      const t=b.tops;
      for(let k=0;k<t.length;k+=3){
        triangle.a.fromBufferAttribute(v,t[k]);
        triangle.b.fromBufferAttribute(v,t[k+1]);
        triangle.c.fromBufferAttribute(v,t[k+2]);
        if(!ray.intersectTriangle(triangle.a,triangle.b,triangle.c,false,hit)||hit.y<=top||hit.y<y-depth)continue;
        top=hit.y;
        if(out){
          triangle.getNormal(out);
          if(out.y<0)out.negate();
        }
      }
    }
    return top>lawn+(feet?.16:.85)?top:null;
  }
  function driveable(x,z,r=1.1) {
    if(outsideDeck(x,z,r)||margin(x,z,true)<r)return false;
    return !contact(x,landHeight(x,z)+.82,z,r,true);
  }
  // Round the bumper ends and give the bonnet a lower profile. The four
  // overlapping volumes turn with the car and fit inside its silhouette.
  const body=[[.63,.66,.724],[.18,.79,.849],[-.47,.78,.84],[-.72,.63,.668]];
  const shops=park.children.filter(g=>g.userData.shop).map(g=>({x:g.position.x,y:g.position.y,z:g.position.z,angle:g.rotation.y,name:g.userData.shop,tent:g.userData.tent,gallery:g.userData.gallery}));
  const terrain={shops,rooftop,blocked:contact,driveable,groundAt,hitsCar,addReef,overlapsAnimal,freeCar};
  terrain.lift=park.children.find(g=>g.userData.lift)?.userData.lift;
  function overlapsAnimal(x,z,a,out){
    if(!terrain.wildlife)return false;
    const dx=sin(a),dz=-cos(a);
    for(const [along,above,r] of body){
      const u=x+dx*along,v=z+dz*along;
      if(terrain.wildlife.jumpContact(u,beachHeight(u,v)+above,v,r,out))return true;
    }
    return false;
  }
  function clearShoulder(x,z,r) {
    if(outsideDeck(x,z,r)||margin(x,z,true)<r)return false;
    return !contact(x,landHeight(x,z)+1,z,r,true,null,false);
  }
  function hitsCar(x,z,a,out,ignoreAnimals=false,impactSpeed=0) {
    const dx=sin(a),dz=-cos(a);
    for(const [along,above,r] of body) {
      const u=x+dx*along,v=z+dz*along;
      if(outsideDeck(u,v,r)) {
        out.set(margin(u-.1,v,false)-margin(u+.1,v,false),0,
          margin(u,v-.1,false)-margin(u,v+.1,false)).normalize();
        return true;
      }
      const y=beachHeight(u,v)+above;
      const hit=contact(u,y,v,r,true,normal,false)||traffic?.contact(u,y,v,r,normal,impactSpeed,a,clearShoulder);
      if(hit){
        out.set(normal.x,0,normal.z).normalize();
        return hit;
      }
    }
    return !ignoreAnimals&&overlapsAnimal(x,z,a,out);
  }
  // A moving animal can land on an already parked car. Search outwards
  // from the contact normal, cutting off each ray at the first solid obstacle.
  function freeCar(p,yaw,out){
    const axis=Math.atan2(out.x,out.z);
    let blocked=0;
    for(let d=.08;d<=6&&blocked!==0xffff;d+=.2){
      for(let i=0;i<16;i++){
        if(blocked&(1<<i))continue;
        const angle=axis+PI/8*(i%2?(i+1)/2:-i/2);
        const x=p.x+d*sin(angle),z=p.z+d*cos(angle);
        if(groundAt(x,z)==null||hitsCar(x,z,yaw,out,true)){
          blocked|=1<<i;
          continue;
        }
        if(overlapsAnimal(x,z,yaw,out))continue;
        p.x=x;p.z=z;
        return true;
      }
    }
    return false;
  }
  // Place the car in a clear corridor and allow space for its chase camera.
  const choices=[[34,56,.15],[102,92,0],[110,69,.1],[30,63,0],[85,84,.8],[25,7,PI],[96,102,.2],[20,118,1.15],[47,98,.14],[124,66,PI]];
  let spawn, best=-Infinity;
  for(const [x,z,base] of choices)for(let k=-4;k<5;k++){
    const a=base+k*.31,dx=sin(a),dz=-cos(a);
    if(!driveable(x,z,1.87)||!driveable(x-dx*4,z-dz*4,1.57))continue;
    let reach=0;
    while(reach<39&&driveable(x+dx*reach,z+dz*reach,1.26))reach+=1.45;
    const score=reach-.5*Math.abs(k);
    if(score>best){spawn={x,z,a};best=score;}
  }
  if(!spawn) {
    for(let z=80;z<134&&!spawn;z+=3)for(let x=25;x<120;x+=3) {
      if(driveable(x,z,2.32)){spawn={x,z,a:0};break;}
    }
  }
  // Start in the meadow with a clear run down the sloping bank.
  for(const [x,z,a] of [[84,56,.04],[79,57,.15],[88,52,0],[83,52,0],[76,51,.24],[62,49,-.08]]){
    let clear=true;
    for(let i=-6;i<=28;i+=.5){
      if(hitsCar(x+sin(a)*i,z-cos(a)*i,a,normal)){clear=false;break;}
    }
    if(clear&&driveable(x,z,1.7)){spawn={x,z,a};break;}
  }
  function addReef(sites,moving=false) {
    sites.updateWorldMatrix(true,true);
    sites.traverse(n=>{
      if(!n.isMesh||n.userData.pavement)return;
      n.geometry.computeBoundingBox();
      bounds.copy(n.geometry.boundingBox).applyMatrix4(n.matrixWorld);
      const mobile=moving||n.userData.tide||n.userData.slideX;
      if(n.userData.slideX)bounds.max.x+=n.userData.slideX;
      else if(mobile)bounds.expandByScalar(5);
      insert(bounds,n.geometry,n.matrixWorld.clone(),true,false,false,mobile?n:null);
    });
  }
  terrain.spawn=spawn;
  return terrain;
}

// Keep the camera distance independent of wingspan. The folded feet,
// contact shadow and approach clearance all follow the model scale.
const birdScale=.57,footHeight=.315*birdScale,birdClearance=.64*birdScale;
// A slight camber continues from the shoulder through the overlapping primaries.
function featheredWing(wing,feathers,s,duck){
  const coverts=duck?0x9d9685:0xfffdf5;
  wing.smooth=feathers.smooth=true;
  let previous;
  for(const [x,y,z,depth,thickness] of [[-.096,0,-.104,.21,.092],[.058,.021,-.118,.291,.11],
    [.241,.017,-.127,.31,.087],[.412,.012,-.099,.278,.058],[.54,.007,-.113,.228,.025]]){
    const ring=Array.from({length:10},(_,i)=>{
      const a=i*PI/5;
      return [s*x,y+thickness*cos(a),z+depth*sin(a)];
    });
    if(previous)wing.join(coverts,previous,ring);
    else for(let i=1;i<9;i++)wing.tri(coverts,ring[0],ring[i],ring[i+1]);
    previous=ring;
  }
  for(let i=1;i<9;i++)wing.tri(coverts,previous[0],previous[i+1],previous[i]);
  for(let i=0;i<9;i++){
    const span=.659-i*.013-i*i*.0049,root=.053-i*.047;
    const tint=duck?(i<4?0x474f56:i===4||i===8?0xfffbed:0x2753a0)
      :i<2?0xfffef6:i<6?0xf2f3f2:0xd8e1e4;
    let last;
    for(const [t,r] of [[0,.061],[.39,.086],[.84,.063],[.955,.043],[1,.007]]){
      const x=s*t*span,y=.013-.021*i/8+.027*sin(t*PI)-.022*t*t;
      const z=root-t*(.061+i*.025)-t*t*.057;
      const ring=[[x,y,z+r],[x,y+r*.29,z],[x,y,z-r],[x,y-r*.15,z]];
      if(last)feathers.join(tint,last,ring);
      last=ring;
    }
    feathers.tri(tint,last[0],last[1],last[2]);feathers.tri(tint,last[0],last[2],last[3]);
  }
}
function mallard(body,head){
  const green=0x11674d,cream=0xfff8de,bill=0xffce39;
  body.plumage(0xbab8ac,[[-.81,.075,.051,.027],[-.63,.042,.174,.112],[-.389,.032,.231,.18],
    [-.071,.015,.27,.224],[.14,.024,.255,.217],[.319,.046,.184,.157]],false,16);
  body.plumage(0x813e2b,[[-.018,.048,.242,.194],[.167,.043,.263,.225],[.291,.073,.23,.208],
    [.394,.108,.169,.16],[.446,.128,.077,.076]],false,16);
  head.plumage(0x813e2b,[[.039,.276,.17,.15],[.173,.291,.184,.152],[.282,.34,.129,.113]],true,16);
  head.plumage(cream,[[.253,.329,.15,.131],[.29,.344,.136,.125]],true,16);
  head.plumage(green,[[.287,.344,.134,.122],[.352,.39,.137,.15],[.392,.427,.169,.187],
    [.46,.452,.177,.189],[.534,.453,.147,.155],[.585,.452,.084,.101],[.601,.45,.026,.028]],true,16);
  head.plumage(bill,[[.535,.426,.109,.054],[.641,.401,.101,.042],[.775,.384,.121,.031],
    [.839,.384,.09,.023],[.855,.385,.041,.013]],false,14);
  head.plumage(0x393737,[[.834,.391,.04,.009],[.859,.386,.036,.009]],false,8);
  for(const s of sides){
    head.eye(s,.163,.467,.511,.024);
    head.rod(0x6b502c,[s*.047,.429,.669],[s*.047,.438,.666],.009);
    body.plumage(0x26333e,[[-.788,.127,.034,.024,s*.026],[-.673,.112,.122,.08,s*.051],
      [-.472,.121,.149,.068,s*.043]],false,10);
    body.rod(0x182c33,[s*.029,.14,-.697],[s*.038,.23,-.75],.032,.022);
    body.rod(0x182c33,[s*.038,.23,-.75],[s*.039,.245,-.703],.022,.008);
  }
}
function makeBird(scene,kind){
  const bird=group(scene);
  bird.scale.setScalar(birdScale);
  const pelican=kind===1,toucan=kind===2,duck=kind===3;
  bird.name=['White pigeon','Pelican','Toucan','Mallard'][kind];
  bird.visible=false;
  const white=toucan?0x283142:0xfffdf2, cool=toucan?0x283646:pelican?0x444c59:0xd6dcdf,
    gray=toucan||pelican?0x242f41:0x939ca6, beak=0xf0a750, feet=0xde6641;
  const body=new Figure(bird);
  if(kind===0){
    body.plumage(white,[[-.689,.051,.055,.039],[-.53,.038,.149,.096],[-.335,.026,.203,.178],
      [-.109,.012,.251,.218],[.12,.02,.245,.238],[.278,.048,.208,.214],[.386,.079,.139,.151],[.431,.092,.049,.068]]);
  }else if(!duck)body.outline(white,[[-.72,-.01,.131,.23],[-.41,-.157,.205,.426],[.08,-.209,.248,.532],[.376,-.104,.226,.36]],.47);
  const swivel=group(bird,0,0,.285);
  const head=new Figure(group(swivel,0,0,-.285));
  if(duck)mallard(body,head);
  else if(pelican){
    head.form(white,0,0,.281,[[-.072,.364,.322],[.29,.295,.26,.066],[.59,.263,.264,.076],[.764,.351,.371,.177],[.884,.235,.273,.155]],.434);
    head.outline(0xea9c48,[[.492,.54,.736,.259],[.773,.269,.719,.297],[1.046,.353,.721,.234],[1.373,.631,.699,.089]],.41);
    head.rod(0xffc75b,[0,.729,.509],[0,.693,1.386],.091,.058,8);
    head.rod(0xbf6844,[0,.709,1.381],[0,.61,1.395],.058,.028);
    for(const s of sides)head.eye(s,.181,.774,.507,.027);
  }else if(toucan){
    head.form(white,0,0,.245,[[-.068,.396,.361],[.257,.426,.439,.012],[.526,.459,.482,.074],[.647,.287,.351,.065]],.43);
    head.block(0xffe8b8,0,.324,.452,.368,.526,.277,.37);
    head.outline(0xe6923e,[[.472,.341,.61,.287],[.664,.322,.682,.333,0x79b58c],
      [.917,.32,.652,.302,0xffc543],[1.154,.297,.559,.238],[1.279,.218,.344,.126,0x32283a]],.47);
    head.rod(0xe87d40,[0,.371,.567],[0,.303,1.19],.039,.029);
    body.block(0xce503d,0,.031,-.54,.331,.254,.23);
    for(const s of sides){
      head.rod(0x50c8b1,[.188*s,.491,.382],[.231*s,.491,.382],.079,.062,9);
      head.eye(s,.245,.492,.4,.031);
    }
  }else{
    head.plumage(white,[[-.037,.241,.154,.147],[.079,.25,.199,.189],[.17,.277,.181,.169],
      [.258,.306,.146,.145],[.327,.335,.138,.143],[.393,.355,.149,.152],[.454,.361,.139,.14],
      [.508,.355,.102,.112],[.541,.354,.051,.057],[.548,.352,.014,.015]],true,16);
    head.rod(0xd99880,[0,.367,.475],[0,.331,.645],.052,.008,10);
    head.rod(0xffeee0,[0,.387,.491],[0,.374,.557],.039,.029,10);
    for(const s of sides)head.eye(s,.144,.413,.396,.022);
  }
  head.finish();
  if(kind===0||duck){
    for(let i=-3;i<=3;i++){
      const tip=-.985+.012*i*i;
      body.plumage(duck&&Math.abs(i)<2?0x34383c:Math.abs(i)===3?cool:white,[[tip,.093,.018,.007,i*.057],
        [tip+.041,.089,.049,.017,i*.056],[-.683,.067,.059,.029,i*.04],[-.423,.052,.053,.037,i*.024]],false,8);
    }
  }else for(const s of sides){
    for(let i=0;i<3;i++){
      body.rod(i===2?cool:white,[.083*s,.035,-.459],[s*(i+.42)*.091,.085,(toucan?-1.314:-1.016)+i*.048],.088,.064);
    }
  }
  body.finish();
  const joints=[];
  for(const s of sides) {
    const hip=group(bird,s*.087,-.13,0);
    const leg=new Figure(hip);
    leg.rod(feet,[0,0,0],[0,-.17,-.03],.021);
    for(const i of [-1,0,1])leg.rod(feet,[0,-.161,-.035],[i*.04,-.18,.097],.015,.008);
    if(duck)leg.tri(feet,[0,-.161,-.035],[-.046,-.18,.092],[.046,-.18,.092]);
    leg.finish();
    const shoulder=group(bird,s*.169,.083,.113);
    shoulder.scale.x=pelican?1.238:toucan?.89:1;
    const wing=new Figure(shoulder);
    const wrist=group(shoulder,s*.483,.012,.062);
    const feathers=new Figure(wrist);
    if(kind===0||duck)featheredWing(wing,feathers,s,duck);
    else wing.form(white,s*.204,0,-.136,[[-.058,.586,.531],[0,.694,.642],[.053,.538,.45]],.32);
    wing.finish();
    if(kind!==0&&!duck)for(let i=0;i<7;i++){
      const length=.667-.047*i;
      const z=-.062*i;
      const end=z-.081-i*.043;
      const tint=toucan&&i>4?0xebe6cc:i===0?white:i<5?cool:gray;
      const a=[0,0,z+.124],b=[s*length,.015,end+.073],c=[s*(length-.035),.007,end-.07],d=[0,0,z-.094];
      feathers.tri(tint,a,b,c);feathers.tri(tint,c,d,a);
    }
    feathers.finish();
    joints.push({s,shoulder,wrist,hip});
  }
  bird.rotation.order='YXZ';
  return {bird,joints,swivel};
}

export function createExplorers(scene,terrain,canvas,boardRide,zeppelin,surface) {
  const {car,animate,choose,carCount}=makeRover(scene);
  const tube=tidalShaft(scene),gate=surface.gate;
  const cat=createCat(scene,terrain,car);
  const aviary=[0,1,2,3].map(i=>makeBird(scene,i));
  const perches=animalPerches(scene),trails=wingTrails(scene);
  let {bird,joints,swivel}=aviary[0];
  let lastCar=-1,lastBird=-1;
  function cycle(view){
    if(view==='cat')cat.change();
    else if(view==='drive'){
      choose(lastCar=(lastCar+1)%carCount);
      animate(0,sub,steer,speed);
    }else if(view==='fly'){
      const old=bird;
      ({bird,joints,swivel}=aviary[lastBird=(lastBird+1)%aviary.length]);
      bird.position.copy(old.position);
      bird.quaternion.copy(old.quaternion);
      old.visible=false;
      bird.visible=true;
    }
  }
  const {blocked,groundAt,driveable,spawn,observatory}=terrain;
  const whale=scene.getObjectByName('Blue whale');
  const floats=scene.getObjectByName('Street traffic').children
    .filter(car=>car.userData.paradeOrder!=null)
    .sort((a,b)=>a.userData.paradeOrder-b.userData.paradeOrder);
  for(const name of ['Wooden horse','Bluefin tuna','Tea express'])floats.push(scene.getObjectByName(name));
  let paradeIndex=0;
  const penguins=scene.getObjectByName('Polar Lagoon').children.filter(g=>g.name==='Diving penguin');
  const carShadow=shadow(1.67),birdShadow=shadow(.654*birdScale);
  function shadow(r){
    const m=new T.Mesh(new T.CircleGeometry(r,24),new T.MeshBasicMaterial({
      color:0x3b4158,transparent:true,opacity:.22,depthWrite:false
    }));
    m.rotation.x=-PI/2;
    scene.add(m);
    return m;
  }
  const keys=new Set();
  let carOrbit=0,carTilt=0,backTime=0,birdTurn=0,lastWheelSide=1;
  let rebound=null;
  const driftDuration=.46,dashDuration=.6,reverseDuration=.6;
  let driftWeight=0,lag=0,hopIn=0,hopOut=0;
  let dashTime=0,driftTime=0,driftSign=1;
  let autoLand=false,avoidTime=0,avoidTurn=0,hopBack=0,hopGoal=null;
  let crestReady=false,airTime=0,airSpeed=0,clearance=0;
  let mode='',pointer=0,horizontal=0,vertical=0,throttle=0;
  let turnSpeed=0,followYaw=0,followPitch=0,cameraHeight=0,arm=0,lift=0,cooldown=0;
  let diving=false,launchDive=false,sub=0,heave=0,slope=0;
  let yaw=0,speed=0,kick=0,steer=0,heading=0,pitch=0,bank=0,boost=0,flap=0;
  let reverse=0,perched=false,launch=0,wingFold=0,pathTime=0;
  const roofNormal=vector(),skyUp=new T.Vector3(0,1,0),shadowAxis=new T.Vector3(0,0,1);
  let perchY=null;
  let rollAge=1,rollSign=1,rush=0,bounce=0;
  let flightLooking=false,orbit=0,tilt=0,hopPhase=0,hopHeight=0,stride=0;
  let climbRelease=null;
  function levelOff(){
    climbRelease=null;
    rollAge=1;rush=bounce=0;
    trails.clear();
  }
  const look=vector(),cam=vector(),goal=vector();
  let passage=null,atBase=false,releaseHatch=false,below=null;
  function reset(which) {
    if(which==='cat')cat.visit('lake');
    if(which==='drive') {
      passage=null;atBase=releaseHatch=false;
      carShadow.material.opacity=.22;
      if(car.parent!==scene)scene.add(car,carShadow);
      diving=launchDive=false;sub=heave=slope=0;
      animate(0,0,0,0);carShadow.visible=true;
      carOrbit=carTilt=backTime=0;lastWheelSide=1;
      crestReady=false;airTime=airSpeed=clearance=0;
      cooldown=0;rebound=null;yaw=spawn.a;
      speed=kick=steer=0;
      car.position.set(spawn.x,groundAt(spawn.x,spawn.z),spawn.z);
      car.rotation.set(0,-yaw,0);
      carShadow.position.copy(car.position).y+=.04;
    }
    if(which==='fly') {
      levelOff();perches.release();birdTurn=0;flightLooking=false;
      orbit=tilt=hopPhase=hopHeight=stride=0;
      turnSpeed=0;
      heading=-.36; pitch=bank=boost=reverse=launch=flap=wingFold=0;
      perched=false;perchY=null;
      bird.position.set(98,59,106);
    }
  }
  reset('drive');reset('fly');
  bird.visible=birdShadow.visible=false;
  const guide=dragGuide(document.getElementById('thumbpad'));
  let gesture=null,viewCamera;
  let mouse=null,overOrb=false,nudgeX=0,nudgeY=0,pitchTrim=0;
  function hoverSphere(on){
    if(overOrb===on)return;
    overOrb=on;
    observatory.hover(on);
    canvas.classList.toggle('over-sphere',on);
  }
  function refreshHover(){
    if(!mouse||gesture||!atSphere()||!viewCamera)return hoverSphere(false);
    hoverSphere(observatory.hit(viewCamera,mouse.x,mouse.y));
  }
  function clearHover(){
    mouse=null;
    nudgeX=nudgeY=pitchTrim=0;
    hoverSphere(false);
  }
  function letGo(){
    if(gesture?.glide&&gesture.moved&&vertical>0&&pitch>0&&!perched&&!autoLand&&!bounce){
      climbRelease={from:pitch,time:0};
    }
    if(gesture?.touch&&mode==='drive'&&!kick){speed*=.18;heave*=.21;steer=0;}
    if(mode==='drive'&&gesture&&!gesture.pan&&!diving)steer=0;
    horizontal=vertical=0;
    gesture=null;pointer=throttle=0;guide.end();
    canvas.classList.remove('panning');
    cat.releasePad();
  }
  function release(){
    clearHover();
    letGo();cat.halt();backTime=dashTime=driftTime=hopBack=0;
    driftWeight=lag=0;
    autoLand=false;hopGoal=null;
    horizontal=vertical=0;
    keys.clear();
  }

  function beat(){
    autoLand=false;hopGoal=null;hopBack=0;
    if(perched){
      faceFlightView();
      perches.release();
      followYaw=heading+Math.atan2(sin(followYaw-heading),cos(followYaw-heading));
      orbit=tilt=hopPhase=hopHeight=stride=0;
      horizontal=vertical=0;
      perched=false;launch=.98;pitch=.72;
      if(perchY!==null)launch=1.13;
    }
    boost=1;flap=0;
  }
  function roll(){
    if(perched||rollAge<1||bounce)return;
    rollAge=0;rollSign=horizontal<0?-1:1;
  }
  // Use the shortest signed arc, including when crossing the bottom of
  // the pad. Subtract body rotation from the orbit to hold the view still.
  const wrapAngle=a=>Math.atan2(sin(a),cos(a));
  function pointBird(target){
    const delta=wrapAngle(target-heading);
    heading+=delta;orbit-=delta;
    birdTurn=wrapAngle(birdTurn+delta);
    return delta;
  }
  function faceFlightView(){
    flightLooking=false;
    if(orbit){
      pointBird(heading+orbit);
      orbit=turnSpeed=reverse=0;
    }
  }
  function lookAround(dx,dy){
    // A second thumb can orbit without redirecting an ongoing drag.
    // The next movement gesture takes over the new view as usual.
    if(gesture&&!gesture.pan&&!gesture.freeLook){
      if(mode==='cat')gesture.base=cat.bearing;
      gesture.freeLook=true;
    }
    if(mode==='cat')cat.pan(dx,dy);
    else if(mode==='drive'){
      carOrbit+=dx;
      if(Math.abs(carOrbit)>PI){
        const wrap=Math.sign(carOrbit)*2*PI;
        carOrbit-=wrap;followYaw-=wrap;
      }
      carTilt=clamp(carTilt+dy,-1.68,2.42);
    }
    else if(mode==='fly'){
      flightLooking=true;
      orbit+=dx*(perched?.61:1);
      if(Math.abs(orbit)>PI){
        const wrap=Math.sign(orbit)*2*PI;
        orbit-=wrap;followYaw-=wrap;
      }
      tilt=clamp(tilt+dy,-1.95,2.32);
    }
  }
  function atSphere(){
    return mode==='fly'?perched&&observatory.inside(bird.position):
      mode==='cat'&&observatory.inside(cat.position);
  }
  function drift(){
    if(mode!=='drive'||diving||driftTime||kick||airTime||backTime||speed<4||Math.abs(steer)<.07)return;
    driftSign=Math.sign(steer);
    driftTime=driftDuration;
  }
  function scroll(delta){
    if(mode==='cat')cat.scroll(delta);
    else if(mode==='drive'){
      if(delta<0){
        backTime=0;
        // Wheel inertia extends the cruise without restarting the ramp.
        if(dashTime<.38)dashTime=dashTime>0?.48:dashDuration;
      }
      else {
        dashTime=driftTime=0;
        backTime=diving?Math.min(.63,backTime+.0036*delta+.025):reverseDuration;
      }
    }else if(mode==='fly'){
      if(perched){
        if(delta>0){hopGoal=null;hopBack=Math.min(.59,hopBack+.0022*delta);}
      }else if(delta<0){
        autoLand=false;if(!gesture?.glide&&flightLooking)faceFlightView();roll();
      }else if(!autoLand){
        autoLand=true;levelOff();boost=launch=avoidTime=0;
      }
    }
  }
  // One downward trackpad gesture gives one reverse pulse or landing.
  // Ignore its inertia even if the car has stopped or the bird has landed.
  let scrollCommand='',lastScroll=-Infinity;
  canvas.addEventListener('wheel',event=>{
    if(!['cat','drive','fly'].includes(mode)||event.ctrlKey||!event.deltaY)return;
    event.preventDefault();
    const delta=event.deltaY*(event.deltaMode===1?32:event.deltaMode===2?100:1);
    if(delta<0||event.timeStamp-lastScroll>155||scrollCommand!==mode)scrollCommand='';
    lastScroll=event.timeStamp;
    if(delta>0){
      if(scrollCommand)return;
      if((mode==='fly'&&!perched)||(mode==='drive'&&!diving))scrollCommand=mode;
    }
    scroll(delta);
  },{passive:false});
  const catDragSpeed=1.1;
  // Ground movement follows the current screen axes, even on one long
  // drag. A deliberate second-thumb look keeps its own reference frame.
  function dragPad(g,dx,dy){
    const distance=Math.hypot(dx,dy),dead=g.touch?7:4;
    const radius=g.touch?(mode==='cat'?32:44):clamp(canvas.clientHeight*.115,76,104);
    guide.stretch(dx,dy,radius);
    g.force=clamp((distance-dead)/(radius-dead),0,1);
    if(g.force){
      g.direction=Math.atan2(dx,-dy);
      if(!g.freeLook&&mode!=='fly')g.base=mode==='cat'?cat.bearing:followYaw;
      g.heading=g.base+g.direction;
    }else{
      g.heading=g.direction=g.steadyDirection=null;
      g.base=mode==='cat'?cat.bearing:followYaw;
    }
    horizontal=vertical=0;
    if(mode==='cat'){
      g.force*=catDragSpeed*(g.touch?1:.55+.45*g.force);
      cat.pad(g);
    }
  }
  function drivePad(g){
    const dx=g.lastX-g.x,dy=g.lastY-g.y;
    const span=g.touch?44:diving?clamp(canvas.clientHeight*.2,96,170):clamp(canvas.clientHeight*.115,76,104);
    const distance=Math.hypot(dx,dy);
    if(diving){
      guide.stretch(dx,dy,span,span);
      horizontal=clamp(dx/span,-1,1);
      vertical=clamp(-dy/span,-1,1);
      throttle=g.touch?clamp((distance-7)/(span-7),0,1):1;
      return;
    }
    // Twelve o'clock is straight. Each semicircle ends at full lock at
    // six. Keep the chosen side through small wobbles across that seam.
    const dead=g.touch?7:4;
    if(distance<=dead||(!dx&&dy<0))g.wheelSide=0;
    else if(!g.wheelSide||Math.abs(dx)>dy*.12){
      g.wheelSide=Math.sign(dx)||lastWheelSide;
      if(dy>0||Math.abs(dx)>dead)lastWheelSide=g.wheelSide;
    }
    const side=g.wheelSide;
    const angle=side*Math.atan2(Math.max(0,side*dx),-dy);
    horizontal=angle/PI*T.MathUtils.smoothstep(distance,dead,16);
    guide.wheel(horizontal,Math.min(1,distance/span),g.touch);
    vertical=0;
    throttle=lerp(.6,1,Math.max(0,-dy/Math.max(span,distance)));
  }
  function refreshDrivePad(){
    if(gesture&&!gesture.pan)drivePad(gesture);
  }
  function panMouse(dx,dy){
    const angle=dx*Math.PI*2/Math.max(540,canvas.clientWidth);
    lookAround(angle,-dy*3.45/Math.max(370,canvas.clientHeight));
    return angle;
  }
  canvas.addEventListener('pointerdown',event=>{
    if(mode==='fly')terrain.bell.unlock();
    if(gesture||![0,2].includes(event.button))return;
    event.preventDefault();
    canvas.focus({preventScroll:true});
    canvas.setPointerCapture(event.pointerId);
    pointer=event.pointerId;
    const x=event.clientX,y=event.clientY;
    const ground=mode==='fly'&&perched;
    const touch=event.pointerType==='touch';
    const pan=event.pointerType!=='touch'&&event.button===2;
    const glide=mode==='fly'&&!ground&&!pan;
    if(ground&&!pan){hopGoal=null;hopBack=0;}
    gesture={x,y,lastX:x,lastY:y,pan,touch,ground,glide,moved:false,at:performance.now(),
      base:mode==='cat'?cat.bearing:followYaw,force:0,sample:event.timeStamp,velocity:0};
    if(mode==='cat')cat.halt();
    if(mode==='drive'&&diving&&!pan)backTime=0;
    if(!pan)guide.start(gesture);
    if(pan){horizontal=vertical=0;canvas.classList.add('panning');return;}
    horizontal=vertical=0;
    if(mode==='drive')drivePad(gesture);
  });
  canvas.addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse'){
      const b=canvas.getBoundingClientRect();
      const x=2*(e.clientX-b.left)/b.width-1,y=1-2*(e.clientY-b.top)/b.height;
      // Gentle course corrections follow mouse travel, not cursor position.
      // A stationary pointer must never keep the bird turning.
      if(mouse&&mode==='fly'&&!perched&&!gesture&&!e.buttons&&!autoLand&&!keys.size){
        nudgeX=clamp(nudgeX+.88*(x-mouse.x),-.22,.22);
        nudgeY=clamp(nudgeY+.68*(y-mouse.y),-.18,.18);
      }
      mouse={x,y};
    }
    if(!gesture){
      if(e.pointerType==='mouse')refreshHover();
      return;
    }
    if(e.pointerId!==pointer||!gesture)return;
    const g=gesture,dx=e.clientX-g.x,dy=e.clientY-g.y;
    if(Math.hypot(dx,dy)>(g.touch?7:4))g.moved=true;
    // With left held, the secondary button changes arrive as pointermove.
    // A quick right click can still jump or drift during a continuous drag.
    if(mode==='drive'&&!g.touch&&!g.pan&&g.chord&&!(e.buttons&1)){
      // Releasing the accelerator before the look button is a pointermove.
      throttle=horizontal=vertical=0;
      guide.end();
      g.pan=g.moved=true;g.chord=null;
      g.lastX=e.clientX;g.lastY=e.clientY;
      return;
    }
    if(!g.pan&&e.button===2&&(e.buttons&1)){
      if(e.buttons&2)g.chord={x:e.clientX,y:e.clientY};
      else if(g.chord){
        if(mode==='cat')cat.jump();
        if(mode==='drive'){
          if(g.chord.looking)g.freeLook=false;
          else drift();
        }
        if(mode==='fly'&&perched)beat();
        g.chord=null;
      }
      return;
    }
    if(mode==='drive'&&g.chord&&(e.buttons&2)){
      // Move the pad origin along with the mouse while looking so the
      // same throttle and steering resume on right-button release.
      const c=g.chord,x=e.clientX-c.x,y=e.clientY-c.y;
      if(c.looking||Math.hypot(x,y)>4){
        c.looking=true;c.x=e.clientX;c.y=e.clientY;
        panMouse(x,y);
        g.x+=x;g.y+=y;g.lastX+=x;g.lastY+=y;
        guide.start(g);drivePad(g);
      }
      return;
    }
    if(g.chord&&Math.hypot(e.clientX-g.chord.x,e.clientY-g.chord.y)>4)g.chord=null;
    if(g.pan){
      if(g.moved){
        const angle=panMouse(e.clientX-g.lastX,e.clientY-g.lastY);
        const dt=Math.max(1,e.timeStamp-g.sample)*.001;
        g.velocity=damp(g.velocity,angle/dt,21,dt);
        g.sample=e.timeStamp;
        g.lastX=e.clientX;g.lastY=e.clientY;
      }
      return;
    }
    if(!g.moved)return;
    if(mode==='cat'&&cat.gliding){
      const span=g.touch?32:clamp(canvas.clientWidth*.09,62,96);
      guide.stretch(dx,dy,span,span);
      horizontal=clamp(dx/span,-1,1);
    }else if(mode==='drive'){
      g.lastX=e.clientX;g.lastY=e.clientY;
      drivePad(g);
    }else if(g.glide){
      const span=g.touch?44:clamp(canvas.clientHeight*.2,96,170);
      guide.stretch(dx,dy,span,span);
      horizontal=clamp(dx/span,-1,1);
      vertical=clamp(-dy/span,-1,1);
      autoLand=false;
    }else dragPad(g,dx,dy);
  });
  canvas.addEventListener('pointerup',e=>{
    if(pointer!==e.pointerId||!gesture)return;
    const g=gesture;
    if(Math.hypot(e.clientX-g.x,e.clientY-g.y)>(g.touch?7:4))g.moved=true;
    letGo();
    if(!g.pan&&!g.moved&&viewCamera){
      const b=canvas.getBoundingClientRect();
      const x=2*(e.clientX-b.left)/b.width-1,y=1-2*(e.clientY-b.top)/b.height;
      if(mode==='drive'&&diving&&!passage&&gate.tap(viewCamera,x,y,car.position))return;
      if(atSphere()&&observatory.hit(viewCamera,x,y)){
        observatory.activate();
        return;
      }
    }
    if(g.glide&&!g.moved&&!perched&&mode==='fly'&&e.pointerType!=='touch')beat();
    if(g.pan&&!g.moved&&mode==='drive')drift();
    if(g.ground){
      horizontal=vertical=0;
      if(perched&&g.pan&&!g.moved)beat();
      else if(perched&&!g.moved&&viewCamera)walkTo(e);
      return;
    }
    if(mode!=='cat')return;
    if(g.pan){
      if(!g.moved)cat.jump();
      else if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
        const age=e.timeStamp-g.sample;
        cat.flick(g.velocity*(1-T.MathUtils.smoothstep(age,18,100)));
      }
      return;
    }
    if(g.moved)return;
    if(performance.now()-g.at>(g.touch?370:205))return;
    const b=canvas.getBoundingClientRect();
    const x=2*(e.clientX-b.left)/b.width-1,y=1-2*(e.clientY-b.top)/b.height;
    if(!boardRide(x,y))cat.pick(viewCamera,x,y);
  });
  canvas.addEventListener('pointercancel',e=>{if(e.pointerId===pointer)release();});
  canvas.addEventListener('lostpointercapture',e=>{if(e.pointerId===pointer)letGo();});
  canvas.addEventListener('pointerleave',e=>{clearHover();if(!gesture && e.pointerType==='mouse')horizontal=vertical=0;});
  window.addEventListener('blur',release);
  document.addEventListener('visibilitychange',release);
  window.addEventListener('keyup',e=>keys.delete(e.code));
  const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b));
  const deadzone=n=>Math.sign(n)*Math.max(0,(Math.abs(n)-.045)/.955);
  function mouseSteer(x){
    const a=clamp((Math.abs(x)-.055)/.91,0,1);
    return Math.sign(x)*a*(.27+.73*a);
  }
  // In the air and underwater, side travel sets a continuous turn rate.
  const turnRateLimit=1.65;
  function steerAxis(current,target,dt,land=false){
    const release=target*current<0||Math.abs(target)<Math.abs(current);
    return damp(current,target,land?(release?28:10):(release?24:10.5),dt);
  }
  const normal=vector(),slide=vector(),stepVector=vector();
  function carContact(x,z,angle,out,escaping,impact){
    if(!atBase)return terrain.hitsCar(x,z,angle,out,escaping,impact);
    if(!obstructs(x,z,1.94))return false;
    // Keep sliding along console edges when the front corner brushes one.
    const test=(x,z)=>Number(obstructs(x,z,1.94));
    out.set(test(x-.17,z)-test(x+.17,z),0,test(x,z-.17)-test(x,z+.17)).normalize();
    return true;
  }
  const kickDuration=.145;
  function hitBarrier(){
    const sign=Math.sign(speed),v=Math.abs(speed);
    if(cooldown||!sign||normal.lengthSq()<.5)return false;
    const nx=normal.x,nz=normal.z;
    const approach=clamp(sign*(nz*cos(yaw)-nx*sin(yaw)),0,1);
    const away=sign*(nx*cos(yaw)+nz*sin(yaw));
    // Give rails and walls the same short push. Keep the turning time
    // independent of the distance so the tail can still swing clear.
    const distance=.5*(.34+Math.min(.65,v*(.022+.035*approach)));
    const turn=(Math.sign(away)||sign*Math.sign(steer)||1)*(Math.asin(approach)+.13)/3;
    const duration=kickDuration+Math.max(0,Math.abs(turn)-.4)*.27;
    rebound={nx,nz,distance,turn,duration,age:0,sign};
    speed*=.76*(1-approach*approach);
    kick=kickDuration;cooldown=duration+.38;driftTime=dashTime=0;
    return true;
  }
  function driveLand(dt,pedal,escaping) {
    const p=car.position;
    cooldown=Math.max(0,cooldown-dt);
    if(rebound){
      // Integrate the outward impulse in collision-checked substeps.
      if(kick>0){
        const push=rebound.distance*(kick**2-Math.max(0,kick-dt)**2)/kickDuration**2;
        const x=p.x+rebound.nx*push,z=p.z+rebound.nz*push;
        if(!carContact(x,z,yaw,normal,escaping)){p.x=x;p.z=z;}
      }
      // A steep impact takes longer to straighten than to bounce.
      // Let the driver back out immediately after the initial impulse.
      const remaining=1-rebound.age/rebound.duration;
      rebound.age+=dt;
      const a=yaw+rebound.turn*(remaining**2-Math.max(0,1-rebound.age/rebound.duration)**2);
      if(!carContact(p.x,p.z,a,normal,escaping))yaw=a;
      if(rebound.age>=rebound.duration||(kick<=dt&&pedal*rebound.sign<=0))rebound=null;
    }
    kick=Math.max(0,kick-dt);
    // Brake promptly even from a dash, then follow the fading reverse input.
    if(!kick)speed=damp(speed,pedal*(pedal>0?16:10),backTime>0?20:pedal?5.2:7.5,dt);
    // Steering eases off at speed. Reverse follows the actual wheel travel
    // even while coasting. A parked car can't pivot under a hovering mouse.
    const turnRate=2.93-.94*T.MathUtils.smoothstep(Math.abs(speed),5,16);
    // The nose rotates first. Momentum carries the car sideways until
    // the tyres regain grip, with the same collision checks as driving.
    if(kick||airTime||speed<3.5||pedal<0||steer*driftSign<.04)driftTime=0;
    driftWeight=T.MathUtils.smoothstep(driftDuration-driftTime,0,.055)*
      T.MathUtils.smoothstep(driftTime,0,.14);
    const slip=steer*.3*driftWeight;
    const step=steer*turnRate*(1+driftWeight)*dt*clamp(speed/4.35,-1,1)*(kick?.22:1);
    if(step){
      const hit=carContact(p.x,p.z,yaw+step,normal,escaping);
      if(!hit)yaw+=step;
      else if(hit==='barrier')hitBarrier();
    }
    if(!atBase&&!kick)terrain.wildlife.startle(p,yaw,speed,dt);
    let vx=sin(yaw-slip)*speed*dt,vz=-cos(yaw-slip)*speed*dt;
    if(rebound){
      const inward=Math.min(0,vx*rebound.nx+vz*rebound.nz);
      vx-=inward*rebound.nx;vz-=inward*rebound.nz;
    }
    const hit=carContact(p.x+vx,p.z+vz,yaw,normal,escaping,kick?0:speed);
    if(!hit) {
      p.x+=vx;p.z+=vz;
    }else if(hit!=='barrier'||!hitBarrier()){
      const into=Math.min(0,vx*normal.x+vz*normal.z);
      // Leave a little clearance at seams between wall and rail panels.
      const barrier=hit==='barrier';
      const headOn=-into>Math.abs(speed)*dt*(barrier?.94:.76);
      const correction=into-(barrier?.003:0);
      const sx=vx-normal.x*correction,sz=vz-normal.z*correction;
      if(!headOn && !carContact(p.x+sx,p.z+sz,yaw,normal,escaping)){
        p.x+=sx;p.z+=sz;
        // Sliding on the same wall is one impact. If wedged in a corner,
        // let the timer expire so the car can bounce clear again.
        if(barrier)cooldown=Math.max(cooldown,.18);
      }else if(!cooldown && Math.abs(speed)>1.75) {
        speed=-Math.sign(speed)*clamp(Math.abs(speed)*.32,2.7,5.4);
        kick=kickDuration;cooldown=.56;driftTime=dashTime=0;
      }else speed=0;
    }
  }
  const buoyancy=vector();
  function swim(dt,turn,rise,pedal) {
    const p=car.position;
    const input=axis('KeyW','KeyS')||((pedal||gesture)&&Math.abs(rise)>.13?rise:0);
    const thrust=pedal<0?9.5:15;
    speed=damp(speed,pedal*thrust*(1-.3*Math.abs(input)),4.1,dt);
    yaw+=steer*dt*(pedal<0?-1:1)*turnRateLimit;
    // The first few metres carry the cabin clear of the beach. Neutral
    // thereafter holds depth. The bow follows the dive, not the camera.
    if(input || p.y<=lake.level-5.12)launchDive=false;
    const sink=launchDive?clamp((p.y-lake.level+5.25)*1.7,0,5.4):0;
    heave=damp(heave,input ? 13.8*input : -sink,5.2,dt);
    stepVector.set(sin(yaw)*speed,heave,-cos(yaw)*speed).multiplyScalar(dt);
    // The hall below the lawn is open from coast to coast. Dive under the
    // shelf or return to the sand near the surface.
    buoyancy.copy(p).add(stepVector);
    const gap=-margin(buoyancy.x,buoyancy.z,true);
    if(gap<10.88 && p.y>=lake.level-5.99 && input>=-.18) {
      diving=false;heave=0;refreshDrivePad();
      p.x=buoyancy.x;p.z=buoyancy.z;
      return;
    }
    if(margin(buoyancy.x,buoyancy.z,false)>-8) {
      const inward=normal.set(coast.x-p.x,0,coast.z-p.z).normalize();
      stepVector.addScaledVector(inward,-Math.min(0,stepVector.dot(inward))*1.32);
      speed*=.95;
    }
    const cap=gap<10.6?-15.8:lake.level-1.92;
    const bed=lake.floor+6.1;
    if(p.y>cap+.15&&gap<10.6){
      stepVector.x=stepVector.z=0;
    }
    stepVector.y=clamp(p.y+stepVector.y,bed,Math.max(cap,p.y))-p.y;
    if(stepVector.y===0)heave*=.79;
    // Follow solid underwater rails on contact instead of crossing them.
    const obstructed=step=>blocked(p.x+step.x,p.y+.91+step.y,p.z+step.z,1.38,true,normal);
    if(obstructed(stepVector)) {
      stepVector.addScaledVector(normal,-Math.min(0,stepVector.dot(normal))*1.1);
      if(obstructed(stepVector)) {
        // At a rail, yardarm or ledge keep independent depth control.
        const {x,z}=stepVector;
        stepVector.set(0,clamp(heave*dt,bed-p.y,Math.max(cap-p.y,0)),0);
        if(!stepVector.y || obstructed(stepVector)){
          stepVector.set(x,0,z);
          if(obstructed(stepVector))stepVector.set(0,0,0);
        }
      }
    }
    p.add(stepVector);
    slope=damp(slope,clamp(heave*.055,-.69,.63),5.9,dt);
  }

  // A current pulls the car through the flooded U. On the dry track the
  // driver controls speed and lateral travel while the rails guide the turn.
  function embark(inbound){
    const direction=inbound?1:-1;
    passage={direction,s:inbound?Math.max(0,hatch.y+9-car.position.y):end,shift:0,age:0,from:car.position.clone(),
      yaw,pitch:slope,eye:viewCamera.position.clone(),aim:viewCamera.quaternion.clone()};
    atBase=false;rebound=null;
    carOrbit=carTilt=heave=kick=driftWeight=driftTime=steer=0;
    if(gesture)gesture.freeLook=false;
    refreshDrivePad();
  }
  function runPassage(dt,turn,pedal){
    const route=passage,sign=route.direction,p=car.position;
    route.age+=dt;
    const wet=route.s<dry+(sign>0?0:-1);
    const aligned=T.MathUtils.smootherstep(route.age,0,sign>0?1.06:.48);
    steer=steerAxis(steer,wet?0:turn,dt,true);
    const crossing=T.MathUtils.smoothstep(route.s,dock-2,dock+11)*(1-T.MathUtils.smoothstep(route.s,dry-6,dry));
    const current=(sign>0?12.4:lerp(3.2,12.4,T.MathUtils.smoothstep(route.s,5,15)))-2.6*crossing;
    speed=damp(speed,wet?current:pedal*16,wet?4:6,dt);
    route.s=clamp(route.s+sign*speed*dt*(sign>0?aligned:1),0,end);
    const s=route.s;
    const q=sample(s);
    const lane=T.MathUtils.smoothstep(s,dry-1,coil)*(1-T.MathUtils.smoothstep(s,landing+10,end));
    route.shift=damp(route.shift,2*steer*sign*lane,5,dt);
    yaw=route.yaw+wrapAngle(q.yaw+(sign<0?PI:0)-route.yaw)*aligned;
    slope=lerp(route.pitch,q.pitch*sign,aligned);
    p.set(hatch.x+q.x+cos(q.yaw)*route.shift,hatch.y+q.y,hatch.z+q.z+sin(q.yaw)*route.shift);
    p.lerp(route.from,1-aligned);
    // Level out above the lip and glide away from Poseidon on the return.
    if(sign<0&&s<17){
      yaw+=PI/2*(1-T.MathUtils.smootherstep(s,6,17));
      slope*=T.MathUtils.smoothstep(s,0,3.9);
      p.z-=5*Math.max(0,1-s/4.1)**1.45;
    }
    // Only the slipway crosses the pool. The lower levels are dry.
    sub=s<dock?1:s>=dry?0:1-T.MathUtils.smootherstep(q.y,waterline-3.8,waterline+2.2);
    const underwater=sub>.42;
    if(diving!==underwater){diving=underwater;refreshDrivePad();}
    // The chassis follows the tangent. Turn the front wheels and load
    // the outside suspension gradually at both ends of the helix.
    route.turn=sign*T.MathUtils.smoothstep(s,coil-3,coil+5)*(1-T.MathUtils.smoothstep(s,landing-5,landing+3));
    const roll=route.turn*T.MathUtils.smoothstep(Math.abs(speed),0,16);
    car.rotation.set(slope,-yaw,.045*roll-steer*.038,'YXZ');
    carShadow.material.opacity=.22*(1-T.MathUtils.smoothstep(sub,0,.35));
    carShadow.visible=carShadow.material.opacity>0;
    carShadow.position.copy(p).y+=.055;
    carShadow.rotation.set(slope-PI/2,-yaw,0,'YXZ');
    animate(dt,sub,clamp(steer+.27*route.turn,-1,1),speed);
    if(!gesture?.pan&&!gesture?.freeLook&&pedal){
      carTilt=damp(carTilt,0,4,dt);carOrbit=damp(carOrbit,0,4,dt);
    }
    if((sign<0&&s<=0)||(s>=end&&sign*speed>0)){
      atBase=s>=end;passage=null;
      if(!atBase){
        releaseHatch=true;yaw=0;slope=0;speed=3;steer=heave=0;
        car.rotation.set(0,0,0);scene.add(car,carShadow);
      }
      if(sign<0&&atBase)speed=-Math.abs(speed);
      if(!atBase)carOrbit=carTilt=0;
      pathTime=lift=lag=0;
      horizontal=vertical=0;
      refreshDrivePad();
    }
  }
  function drive(dt,turn,rise,escaping) {
    const p=car.position;
    const boost=T.MathUtils.smoothstep(dashDuration-dashTime,0,.1)*T.MathUtils.smoothstep(dashTime,0,.14);
    const reversePedal=diving?-1:-T.MathUtils.smoothstep(backTime,0,.42);
    const pedal=axis('ArrowUp','ArrowDown')||(backTime>0?reversePedal:lerp(throttle,1.84,boost));
    dashTime=Math.max(0,dashTime-dt);
    driftTime=Math.max(0,driftTime-dt);
    if(backTime>0){rise=0;backTime=Math.max(0,backTime-dt);}
    if(passage){runPassage(dt,turn,pedal);return;}
    // Looking around never changes the wheel heading. Bring the camera
    // back behind the car under power, also when reversing.
    if(pedal&&!gesture?.pan&&!gesture?.freeLook){
      carOrbit=damp(carOrbit,0,4.5,dt);
      carTilt=damp(carTilt,0,5.5,dt);
    }
    // Ground steering follows the input immediately in both gears.
    steer=diving?steerAxis(steer,turn,dt):turn*.9;
    if(diving){
      swim(dt,turn,rise,pedal);
      const distance=Math.hypot(p.x-hatch.x,p.z-hatch.z);
      if(distance>5)releaseHatch=false;
      if(gate.open&&!releaseHatch&&distance<2.92&&p.y<hatch.y+11.8&&heave<3.5){
        embark(true);return;
      }
    }
    else driveLand(dt,pedal,escaping);
    const gap=-margin(p.x,p.z,true);
    const bump=sin(kick*PI/kickDuration);
    if(atBase){
      p.y=hall.y;slope=0;
      if(p.x>hall.x+28.5&&Math.abs(p.z-hall.z)<3.45){embark(false);return;}
    }else if(!diving) {
      const ax=sin(yaw)*.84,az=-cos(yaw)*.84;
      const front=beachHeight(p.x+ax,p.z+az),back=beachHeight(p.x-ax,p.z-az);
      const roadDist=Math.abs(roadSide(p.x,p.z));
      const bed=(front+back)*.5+.079*(1-T.MathUtils.smoothstep(roadDist,4.9,5.65));
      // Unload the suspension at a crest. Require a real climb first, so
      // bridge joints, reversing, steering in place and sand never trigger it.
      const grade=(front-back)/1.68;
      if(speed<9.8||gap>0||kick)crestReady=false;
      else if(grade>.14&&bed>lawn+.48&&!airTime)crestReady=true;
      if(crestReady&&grade<.064){
        crestReady=false;
        if(grade>-.18&&bed>lawn+.58){
          airTime=.001;airSpeed=2.12+.19*(speed-9.8);
        }
      }
      if(airTime){
        airTime+=dt;
        airSpeed-=17.6*dt;
        clearance=clamp(clearance+airSpeed*dt,0,.34);
        if(!clearance||gap>0||kick)airTime=airSpeed=clearance=0;
      }
      const y=bed+.023*bump+clearance;
      p.y=p.y<y-.48?damp(p.y,y,15,dt):y;
      slope=damp(slope,Math.atan2(front-back,1.68),17,dt);
      if(gap<0&&!airTime)terrain.wildlife.hit(p,yaw,speed);
      if(gap>10.98){diving=launchDive=true;kick=driftTime=0;rebound=null;heave=-3.8;refreshDrivePad();}
    }
    sub=damp(sub,atBase?0:diving?1:T.MathUtils.smoothstep(gap,4,10),7.3,dt);
    car.rotation.set(slope-.043*bump+.012*airSpeed,-yaw,-steer*speed*(.003+.008*sub),'YXZ');
    carShadow.visible=atBase||!diving && gap<.17 && p.y>lake.level;
    carShadow.position.set(p.x,p.y+.044-clearance,p.z);
    carShadow.rotation.set(-PI*.5+slope,-yaw,0,'YXZ');
    if(diving||airTime||kick||speed<3.5||gap>0)driftTime=driftWeight=0;
    animate(dt,sub,steer,speed,driftWeight);
  }

  function syncPerch(){
    const p=bird.position;
    if(!perched||!perches.follow(p,roofNormal))return;
    perchY=p.y;
    birdShadow.position.copy(p).y+=.037;
    birdShadow.quaternion.setFromUnitVectors(shadowAxis,roofNormal);
    p.y+=footHeight+hopHeight;
  }
  function settle(x,y,z,animal){
    autoLand=false;
    if(animal)perches.attach(animal,roofNormal);
    perchY=y;
    bird.position.set(x,y+footHeight,z);
    perched=true;pitchTrim=pitch=bank=reverse=turnSpeed=boost=0;
    levelOff();
  }
  function walkTo(event){
    const box=canvas.getBoundingClientRect();
    const ray=new T.Raycaster();
    viewCamera.updateMatrixWorld();
    ray.setFromCamera({x:2*(event.clientX-box.left)/box.width-1,
      y:1-2*(event.clientY-box.top)/box.height},viewCamera);
    const base=bird.position.y-footHeight-hopHeight;
    const point=vector();
    // Pick the current perch plane or follow the slope of the lawn.
    // Each hop checks the actual support, including the edge of a roof.
    for(let t=.1;t<=46;t+=.08){
      ray.ray.at(t,point);
      const y=perchY!==null||base>lawn+6.42?base:groundAt(point.x,point.z);
      if(y!=null&&point.y<=y+.03){
        hopGoal={x:point.x,z:point.z,first:true};
        faceFlightView();
        turnSpeed=0;
        return;
      }
    }
  }
  function hop(dt){
    const p=bird.position;
    const drag=gesture?.ground&&!gesture.pan&&gesture.moved;
    let pace=axis('ArrowUp','ArrowDown')||(hopBack>0?-1:drag?gesture.force:0);
    const turn=axis('ArrowRight','ArrowLeft');
    hopBack=Math.max(0,hopBack-dt);
    if(turn||pace)hopGoal=null;
    if(drag&&gesture.force){
      pointBird(gesture.heading);
      turnSpeed=0;flightLooking=!!gesture.freeLook;
    }else if((turn||pace)&&!gesture?.freeLook)faceFlightView();
    if(hopGoal){
      const dx=hopGoal.x-p.x,dz=hopGoal.z-p.z;
      const dist=Math.hypot(dx,dz);
      const angle=Math.atan2(dx,-dz)-heading;
      const diff=Math.atan2(sin(angle),cos(angle));
      if(dist<.095)hopGoal=null;
      else{
        heading+=clamp(damp(0,diff,15,dt),-4.6*dt,4.6*dt);
        if(Math.abs(diff)<.12)pace=dist<.9?dist/.817:1;
      }
    }
    turnSpeed=damp(turnSpeed,turn*(1.71+.52*Math.abs(turn)),turn?10:19,dt);
    heading+=turnSpeed*dt;
    if(!flightLooking)tilt=damp(tilt,0,4.5,dt);
    if(!hopPhase&&!pace)return;
    if(!hopPhase){
      stride=pace;
      hopIn=hopGoal?.first ? .38 : 0;
      hopOut=hopGoal&&Math.hypot(hopGoal.x-p.x,hopGoal.z-p.z)<.9 ? .42 : 0;
      if(hopGoal)hopGoal.first=false;
    }
    const prior=hopPhase;
    hopPhase=Math.min(1,hopPhase+dt*(3.89+1.18*Math.abs(stride)));
    const distance=(travelFraction(hopPhase,hopIn,hopOut)-travelFraction(prior,hopIn,hopOut))*stride*.817;
    const x=p.x+sin(heading)*distance,z=p.z-cos(heading)*distance;
    const base=p.y-hopHeight-footHeight;
    hopHeight=4*hopPhase*(1-hopPhase)*(.079+.085*Math.abs(stride));
    // Only advance onto a nearby supporting surface. A short hop at the
    // edge of a roof or an animal's back can't drop the bird through it.
    const animal=perches.resting?perches.below(x,base+.12,z,.44):null;
    let y=animal?.point.y;
    if(!perches.resting){
      if(perchY!==null)y=terrain.rooftop(x,base+.12,z,roofNormal);
      else {
        const tunnel=tunnelHeight(x,z);
        y=tunnel!==null&&base>lawn+6.42?tunnel:groundAt(x,z);
      }
    }
    if(y!=null&&Math.abs(y-base)<.22&&(animal||!blocked(x,y+.27,z,.2))){
      if(animal)perches.attach(animal,roofNormal);
      if(perchY!==null)perchY=y;
      p.set(x,y+footHeight+hopHeight,z);
    }else {hopGoal=null;p.y=base+footHeight+hopHeight;}
    if(hopPhase===1)hopPhase=stride=0;
  }
  // Steering is relative to the horizon. The bird's bank is visual only.
  // Inside the soft boundary the pilot always owns the heading.
  function fly(dt,turn,rise) {
    const p=bird.position;
    if(perched)hop(dt);
    else {
      if(keys.size)autoLand=false;
      if(gesture||keys.size||autoLand||bounce||launch||rollAge<1)nudgeX=nudgeY=0;
      else{
        nudgeX=damp(nudgeX,0,3.6,dt);
        nudgeY=damp(nudgeY,0,3.6,dt);
        turn+=nudgeX;
      }
      const steering=gesture?.glide&&gesture.moved&&!keys.size&&!autoLand;
      if(keys.size||(steering&&!gesture.freeLook))faceFlightView();
      if(autoLand){
        avoidTime=Math.max(0,avoidTime-dt);
        rise=avoidTime>0?(p.y<lawn+8?.31:.105):-1;
        turn=avoidTime>.21?avoidTurn:0;
      }
      if(!flightLooking)tilt=damp(tilt,0,5,dt);
      rollAge=Math.min(1,rollAge+dt);
      rush=T.MathUtils.smoothstep(rollAge,0,.17)*(1-T.MathUtils.smootherstep(rollAge,.36,1));
      bounce=Math.max(0,bounce-dt);
      const edge=margin(p.x,p.z,false);
      const inward=Math.atan2(coast.x-p.x,p.z-coast.z);
      const error=Math.atan2(sin(inward-heading),cos(inward-heading));
      // During automatic descent start the bank before the coastline so
      // there is still solid ground beneath the turn.
      if(!reverse && edge>(autoLand?-8:9) && Math.abs(error)>PI/2)reverse=Math.sign(error);
      if(reverse && Math.abs(error)<.12)reverse=0;
      if(!reverse&&!bounce&&(steering||!turn)){
        turnSpeed=steerAxis(turnSpeed,turn*turnRateLimit,dt);
        if(steering&&Math.abs(rise)<=.13)rise=0;
      }else{
        const aim=reverse?reverse*2.09:turn*(1.38+.95*Math.abs(turn));
        turnSpeed=damp(turnSpeed,bounce?0:aim,reverse?6:9.4,dt);
      }
      heading+=turnSpeed*dt;
      bank=damp(bank,clamp(turnSpeed*.39,-.71,.71),6,dt);
      const dx=sin(heading),dz=-cos(heading);
      const descend=rise<-.24&&!launch&&!bounce&&rollAge===1;
      const animal=descend?perches.below(p.x,p.y,p.z,6):null;
      const surface=animal?.point.y??(descend?terrain.rooftop(p.x,p.y,p.z,null,false,autoLand?34:8):null);
      const low=clamp((p.y-(surface??lawn))/6,0,1);
      const water=autoLand&&surface===null&&groundAt(p.x,p.z)===null;
      const cruise=water?12:descend?lerp(3.8,12,low):12;
      const distance=(cruise+Math.max(boost*9.4,rush*14.5))*dt;
      const desired=launch>0?.71:autoLand&&descend?(water?-.42:-1.18):rise*(.78+.28*Math.abs(rise));
      pitchTrim=damp(pitchTrim,nudgeY,8,dt);
      if(launch||autoLand||bounce||rise||steering||pitch<=0)climbRelease=null;
      if(climbRelease){
        // Carry the climb into a five-second glide with zero slope at level.
        climbRelease.time=Math.min(5,climbRelease.time+dt);
        pitch=climbRelease.from*(1-climbRelease.time/5)**2;
      }else if(!bounce)pitch=damp(pitch,desired,7.5,dt);
      // Brake over a roof before coming down so a narrow flat top doesn't
      // slip behind the bird while it pitches into its landing approach.
      const flyingPitch=pitch+pitchTrim;
      const advance=launch>.66 ? .14 : autoLand&&surface!==null ? (animal?.095:.01) : cos(flyingPitch);
      stepVector.set(dx*advance,sin(flyingPitch),dz*advance).multiplyScalar(distance);
      // Glide along surfaces instead of forcing a U-turn at each tree or rail.
      const nx=p.x+stepVector.x,ny=p.y+stepVector.y,nz=p.z+stepVector.z;
      const host=descend?perches.below(nx,p.y,nz,1):null;
      const deck=host?.point.y??(descend?terrain.rooftop(nx,p.y,nz,roofNormal):null);
      const pad=host?ny<=deck+.52&&p.y>=deck-.08:
        deck!==null&&ny<=deck+(birdClearance+.025)/roofNormal.y&&p.y>=deck+.18*birdScale&&
        !blocked(nx,deck+.85*birdScale,nz,.48*birdScale,false,null,false);
      const impact=zeppelin.contact(slide.set(nx,ny,nz),.58,normal);
      if(impact){
        p.copy(slide).addScaledVector(normal,impact+.08);
        const out=stepVector.normalize();
        out.addScaledVector(normal,Math.max(.82-out.dot(normal),-2*out.dot(normal))).normalize();
        const target=Math.atan2(out.x,-out.z);
        heading+=Math.atan2(sin(target-heading),cos(target-heading));
        pitch=Math.asin(clamp(out.y,-.98,.98));
        levelOff();bounce=.43;boost=.86;turnSpeed=reverse=launch=0;
      }else if(pad){
        settle(nx,deck,nz,host);
      }else if(launch>.65&&perchY!==null&&p.y<perchY+1.22){
        p.y+=distance*.85;
      }else if(blocked(nx,ny,nz,birdClearance,false,normal,!animal,false,stepVector)) {
        // Slide off the edge of rooftop equipment instead of leaving the
        // roof. A wall or a blocked approach still uses the wide turn below.
        if(autoLand&&surface!==null&&!animal&&ny-surface<3&&Math.abs(normal.y)<.94){
          const x=p.x+normal.x*distance,z=p.z+normal.z*distance;
          if(!blocked(x,p.y,z,birdClearance)&&terrain.rooftop(x,p.y,z)!==null){
            p.set(x,p.y,z);
            return;
          }
        }
        // If an obstacle interrupts the approach, swing clear and try
        // again instead of repeatedly descending into the same ledge.
        if(autoLand&&!avoidTime){
          // A low approach needs a wider turn to clear fences. Higher up
          // a shallow sidestep keeps the bird moving past towers and rails.
          const lowApproach=p.y<lawn+8;
          avoidTime=lowApproach?.95:.68;
          const side=normal.x*cos(heading)+normal.z*sin(heading)<0?-1:1;
          avoidTurn=side*(lowApproach?1:.64);
        }
        const dot=stepVector.dot(normal);
        slide.copy(stepVector).addScaledVector(normal,-Math.min(0,dot)*1.06);
        if(slide.lengthSq()<distance*distance*.26){
          slide.y+=(descend && Math.abs(normal.y)<.3?-.63:.76)*distance;
        }
        if(!blocked(p.x+slide.x,p.y+slide.y,p.z+slide.z,birdClearance))p.add(slide);
        else if(!blocked(p.x,p.y+distance,p.z,birdClearance))p.y+=distance;
      }else p.add(stepVector);
      if(perchY!==null&&!perched&&(!launch||p.y>perchY+1.22))perchY=null;
      const roof=tunnelHeight(p.x,p.z);
      const landing=p.y>=treeHouse.y?treeDeck(p.x,p.z):null;
      const turf=landing??(roof!==null && p.y>lawn+6.42 ? roof:groundAt(p.x,p.z));
      const lakeSide=margin(p.x,p.z,true);
      // A low pass over water curves upward gently before the far bank.
      const waterLimit=lake.level+1.72;
      const bankHeight=1-T.MathUtils.smoothstep(-lakeSide,0,10);
      const floor=pad?deck+footHeight:turf!==null?turf+footHeight:
        animal?lake.level+.24:lerp(waterLimit,lawn+1.06,bankHeight);
      if(!pad&&landing===null&&p.y<=floor&&turf!==null&&descend){
        if(driveable(p.x,p.z,.63*birdScale)){
          autoLand=false;perchY=null;
          perched=true;pitchTrim=pitch=bank=reverse=turnSpeed=boost=0;
        }else if(autoLand){
          avoidTime=.74;avoidTurn=.72;
        }
      }
      p.y=clamp(p.y,floor+.6*rush,131);
      if((p.y===floor&&pitch<0)||(p.y>=131&&pitch>0))pitch=0;
      launch=Math.max(0,launch-dt);
      boost=Math.max(0,boost-dt*1.12);
      flap+=dt*(7.85+boost*14);
    }
    if(perched)flap+=dt*5;
    wingFold=damp(wingFold,perched?1:0,11,dt);
    const spin=rollAge<1?rollSign*2*PI*travelFraction(rollAge,.29,.65):0;
    birdTurn=damp(birdTurn,0,21,dt);
    bird.rotation.set(-pitch-pitchTrim+hopHeight*.38,PI-heading+birdTurn,bank+spin,'YXZ');
    // A glance into the turn shows the profile of the bill without moving the camera.
    const glance=perched?.71*sin(flap*.191):.39*sin(flap*.118)-.31*turnSpeed;
    swivel.rotation.y=damp(swivel.rotation.y,clamp(glance,-.92,.92),5,dt);
    for(const {s,shoulder,wrist,hip} of joints) {
      const beat=sin(flap)*(.32+boost*.62)*(1-.79*rush);
      shoulder.rotation.set(0,s*1.26*wingFold,s*lerp(beat,-.23,wingFold),'YXZ');
      const feathered=bird===aviary[0].bird||bird===aviary[3].bird;
      wrist.rotation.set(feathered?.107*sin(flap-.82)*(1-wingFold):0,
        s*(.54*wingFold+(feathered?.105*(1-wingFold)*(1-cos(flap)):0)),
        s*lerp(.38*sin(flap-.9),feathered?.12:-.23,wingFold),'YXZ');
      hip.rotation.x=1.15*(1-wingFold);
    }
    trails.update(joints,rush,dt);
    const roof=perchY??terrain.rooftop(p.x,p.y,p.z,roofNormal);
    const surface=roof??landHeight(p.x,p.z);
    const altitude=p.y-surface;
    birdShadow.visible=(roof!==null||groundAt(p.x,p.z)!==null)&&altitude<8;
    birdShadow.material.opacity=.24*clamp((8-altitude)/8,0,1);
    birdShadow.position.set(p.x,surface+.037,p.z);
    birdShadow.quaternion.setFromUnitVectors(shadowAxis,roof!==null?roofNormal:skyUp);
  }

  // Spring arm with separate, frame-rate independent yaw, pitch and length.
  // Probe toward the desired eye, retract immediately and ease back out.
  const ray=vector();
  function probeArm(angle,ax,az,length) {
    ray.set(-ax*cos(angle),-sin(angle),-az*cos(angle));
    for(let r=.46;r<length+.26;r+=.32) {
      cam.copy(goal).addScaledVector(ray,r);
      if(atBase&&mode==='drive'){
        if(cam.y<hall.y+.22||cam.y>hall.y+18||obstructs(cam.x,cam.z,.24))return Math.max(.36,r-.34);
        continue;
      }
      if(cam.y<landHeight(cam.x,cam.z)+.62) {
        const gap=-margin(cam.x,cam.z,true);
        const behindWall=gap<9.65 && cam.y> -11.74 && cam.y<beachHeight(cam.x,cam.z)+.29;
        if(behindWall || cam.y<lake.floor+.5 || (margin(cam.x,cam.z,false)>-2 && cam.y<lawn))
          return Math.max(.36,r-.34);
      }
      if((mode==='fly'&&zeppelin.contact(cam,.15,normal))||
          blocked(cam.x,cam.y,cam.z,.24,mode==='drive',null,false))return Math.max(.36,r-.34);
    }
    return length;
  }
  function chase(camera,dt,driving) {
    const p=driving?car.position:bird.position;
    const targetYaw=driving?yaw+carOrbit:heading+orbit;
    const beach=driving && diving && p.y>-15 && -margin(p.x,p.z,true)<18;
    const deck=terrain.controlDeck;
    const atWindow=!driving&&perched&&Math.abs(p.y-deck.y)<1.2&&Math.hypot(p.x-deck.x,p.z-deck.z)<13;
    const power=terrain.generatorDeck;
    const atGenerator=!driving&&perched&&Math.abs(p.y-power.y)<1.2&&Math.hypot(p.x-power.x,p.z-power.z)<8;
    const inTent=atWindow||atGenerator||(!driving&&perched&&observatory.inside(p));
    const offset=driving?.115+.08*sub:inTent?.26:perched?.044:.135;
    const basePitch=driving?(atBase?-.245:beach?-.85:slope*.79*cos(carOrbit)-.39+.17*sub):
      (perched?(inTent?-.13:-.28):pitch*.73*cos(orbit)-.39);
    const targetPitch=clamp(basePitch+(driving?carTilt:tilt),-1.51-offset,1.51-offset);
    const narrow=camera.aspect<.9;
    const targetLength=driving?(narrow?7.65:6.68)+sub*.98:perched?4.24:(narrow?6.66:5.4)+boost*.38+rush*.48;
    const anchor=driving?1.1:inTent?.97:birdScale*(perched?.39:.19);
    if(!pathTime) {
      followYaw=targetYaw;followPitch=targetPitch;
      arm=targetLength;cameraHeight=anchor;lift=0;
    }
    const tracking=driving||(!perched&&gesture?.glide&&gesture.moved&&!flightLooking);
    followYaw+=damp(0,wrapAngle(targetYaw-followYaw),tracking?13:perched?6.3:7.6,dt);
    followPitch=damp(followPitch,targetPitch,6.1,dt);
    cameraHeight=damp(cameraHeight,anchor,8,dt);
    goal.copy(p);goal.y+=cameraHeight;
    // Keep the bird below centre without tying the camera to either wing.
    const ax=sin(followYaw),az=-cos(followYaw);
    // Gain elevation when the eye backs into scenery. Hysteresis keeps the
    // camera steady while clearing a row of pillars, then eases it down.
    // The arm stops at the lawn. The gaze can continue upward without
    // an automatic camera lift reversing the user's vertical drag.
    const grounded=driving?!diving:perched;
    const boomPitch=clamp(followPitch,-1.5,grounded?-.038:1.5);
    const baseLimit=probeArm(boomPitch,ax,az,targetLength+lag);
    let targetLift=0;
    if(baseLimit<3.8+lift&&!(driving?carTilt:flightLooking)) {
      let best=baseLimit;
      for(let i=1;i<=4;i++) {
        const delta=Math.min(boomPitch+1.5,i*.31);
        const reach=probeArm(boomPitch-delta,ax,az,targetLength+lag);
        if(reach>best+.53){targetLift=delta;best=reach;}
        if(best>=targetLength||delta<i*.31)break;
      }
    }
    lift=damp(lift,targetLift,targetLift>lift?9:3.6,dt);
    if(lift<.002)lift=0;
    let angle=Math.max(-1.5,boomPitch-lift);
    let limit=lift?probeArm(angle,ax,az,targetLength+lag):baseLimit;
    // A wall may close in faster than the spring can retract. Move up
    // immediately on that frame, before the camera reaches the vehicle.
    if(driving&&limit<3.18&&targetLift>lift){
      lift=targetLift;angle=boomPitch-lift;
      limit=probeArm(angle,ax,az,targetLength);
    }
    if(driving&&!diving&&limit<2.7&&!carTilt){
      const overhead=probeArm(-1.5,ax,az,targetLength);
      if(overhead>limit){angle=-1.5;limit=overhead;}
    }
    ray.set(-ax*cos(angle),-sin(angle),-az*cos(angle));
    arm=Math.min(limit,damp(arm,targetLength,4.7,dt));
    camera.position.copy(goal).addScaledVector(ray,Math.min(limit,arm+lag));
    if(!atBase&&!diving&&driving&&margin(camera.position.x,camera.position.z,true)>0){
      camera.position.y=Math.max(camera.position.y,landHeight(camera.position.x,camera.position.z)+.64);
    }
    const elevation=clamp(angle+followPitch-boomPitch+offset,-1.51,1.51);
    look.set(ax*cos(elevation),sin(elevation),az*cos(elevation)).add(camera.position);
    camera.up.set(0,1,0);
    camera.lookAt(look);
    pathTime+=dt;
  }

  function passageCamera(camera){
    const {s,direction,age,eye,aim}=passage;
    const f=T.MathUtils.smoothstep(s,dock-3,dry);
    // Pull in before the camera swings over the stone rim on ascent.
    const lip=direction<0?1-T.MathUtils.smoothstep(s,2.2,4.4):0;
    const boom=lerp(5.55,6.52,f)-lip*1.07;
    // Trail the turn by about ten degrees. A short stretch of track
    // behind the axle also softens the pitch change at the waterline.
    const angle=yaw+carOrbit*f-.18*(passage.turn||0),tilt=clamp(carTilt,-.91,.28)*f;
    const incline=direction*sample(s-direction*3.6).pitch;
    const elev=slope+tilt+.48*(incline-slope)*T.MathUtils.smoothstep(s,10,17);
    const up=vector(-sin(angle)*sin(elev),cos(elev),cos(angle)*sin(elev));
    ray.set(sin(angle)*cos(elev),sin(elev),-cos(angle)*cos(elev));
    goal.copy(car.position).addScaledVector(up,1.08);
    camera.position.copy(goal).addScaledVector(ray,-boom).addScaledVector(up,lerp(.92,2.07,f));
    // A side glance should stop inside the two narrow doorways.
    if(s>dock-3&&s<dry){
      const z=camera.position.z-hatch.z;
      camera.position.z=hatch.z+lerp(clamp(z,-4.75,4.75),z,T.MathUtils.smoothstep(s,dry-7,dry));
    }else if(s>landing){
      const z=camera.position.z-hall.z;
      camera.position.z=hall.z+lerp(z,clamp(z,-4.75,4.75),T.MathUtils.smoothstep(s,landing,landing+12));
    }
    camera.up.copy(up);
    camera.lookAt(goal.addScaledVector(ray,1.55).addScaledVector(up,.36));
    if(s>landing+10){
      // Meet the free-driving spring with identical framing, also on portrait phones.
      const k=T.MathUtils.smootherstep(s,landing+10,end);
      const a=clamp(-.245+carTilt,-1.625,1.395),pitch=clamp(a,-1.5,-.038);
      const length=camera.aspect<.9?7.65:6.68;
      cam.set(-sin(angle)*cos(pitch)*length,1.1-sin(pitch)*length,cos(angle)*cos(pitch)*length).add(car.position);
      camera.position.lerp(cam,k);
      exitView.setFromEuler(exitAngles.set(a+.115,-angle,0,'YXZ'));
      camera.quaternion.slerp(exitView,k);
    }
    if(direction<0&&s<1.75){
      const exit=1-T.MathUtils.smoothstep(s,0,1.75);
      const distance=camera.aspect<.9?8.63:7.66;
      cam.copy(car.position);cam.y+=1.1+distance*sin(.22);cam.z+=distance*cos(.22);
      camera.position.lerp(cam,exit);
      camera.quaternion.slerp(exitAim,exit);
    }
    const t=T.MathUtils.smootherstep(age,0,direction>0?1.07:.53);
    camera.position.lerp(eye,1-t);
    camera.quaternion.slerp(aim,1-t);
    followYaw=yaw;
  }

  const exitAim=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-.025);
  const exitView=new T.Quaternion(),exitAngles=new T.Euler();
  // Explicit travel shortcuts never steer the free camera or hold a heading.
  function visit(place) {
    if(mode==='fly'&&(place==='treetop'||place==='observatory')){
      release();reset('fly');pathTime=0;heading=PI;
      const x=treeHouse.x,z=treeHouse.z-(place==='treetop'?treeHouse.landing:2.4);
      roofNormal.copy(skyUp);
      settle(x,treeDeck(x,z),z);
      wingFold=1;
      return;
    }
    if(mode==='fly'&&place==='mice'){
      const {x,y,z}=terrain.generatorDeck;
      release();reset('fly');pathTime=heading=0;
      roofNormal.copy(skyUp);
      settle(x,y,z+6.8);
      wingFold=1;return;
    }
    if(mode==='fly'&&place==='control'){
      const {x,y,z}=terrain.controlDeck;
      release();reset('fly');pathTime=heading=0;
      roofNormal.copy(skyUp);
      settle(x,y,z+11.5);
      wingFold=1;
      return;
    }
    if(mode==='fly'&&['saurian','nessie','giraffe','bear'].includes(place)){
      const host=perches.find(place==='nessie'?'Nessie':place);
      if(!host)return;
      const spot=host.localToWorld(vector(0,0,place==='nessie'?8:place==='saurian'?.91:0));
      const hit=perches.below(spot.x,spot.y+75,spot.z,75,host);
      if(!hit)return;
      release();reset('fly');pathTime=0;
      heading=PI-host.rotation.y-host.parent.rotation.y;
      settle(spot.x,hit.point.y,spot.z,hit);
      wingFold=1;
      return;
    }
    if(mode==='fly'&&place==='bell'){
      release();reset('fly');pathTime=heading=0;
      terrain.bell.pivot.getWorldPosition(bird.position);
      bird.position.z+=36;
      bird.position.y-=3.46;
      return;
    }
    if(mode!=='drive')return;
    release();reset('drive');pathTime=0;
    const p=car.position;
    if(place==='base'){
      gate.previewHall();
      atBase=true;p.set(hall.x+23,hall.y,hall.z);yaw=-PI/2;
    }else if(place==='giant'){
      p.set(13,beachHeight(13,144)+.085,144);
      yaw=1.11;carTilt=.49;
    }else if(place==='parade'){
      const float=floats[paradeIndex++%floats.length].position;
      const a=Math.atan2(float.z-coast.z,float.x-coast.x);
      const s=Math.sign(roadSide(float.x,float.z));
      // Face the oncoming float from our own lane, leaving both lanes clear.
      for(const distance of [.117,.093,.148,.179,.216,.246,.279]){
        const angle=a+s*distance;
        const [x,y,z]=roadPoint(angle,-s*2.18);
        const q=roadPoint(angle-s*.008,-s*2.18);
        yaw=Math.atan2(q[0]-x,z-q[2]);
        p.set(x,y+.085,z);
        if([-6,-3,0,3,6].every(d=>!blocked(x+d*sin(yaw),y+.87,z-d*cos(yaw),1.24,true)))break;
      }
    }else if(place==='elephant'){
      diving=true;sub=1;
      const a=terrain.diver.animal;
      const angle=a.rotation.y+.54;
      p.copy(a.position).add(vector(23*sin(angle),8,23*cos(angle)));
      yaw=-angle-.23;carTilt=.147;
    }else if(place==='divers'){
      diving=true;sub=1;
      const diver=scene.getObjectByName('Diving cat');
      const a=diver.rotation.y+.48;
      yaw=-a;
      p.copy(diver.position).add(vector(7*sin(a),-2.36,7*cos(a)));
    }else if(place==='manatees'){
      diving=true;sub=1;
      const adult=scene.getObjectByName('Manatee');
      const a=adult.rotation.y+1.16;
      yaw=-a;
      p.copy(adult.position).add(vector(9.9*sin(a),-2.83,9.9*cos(a)));
    }else if(place==='penguins'){
      diving=true;sub=1;
      // Set the initial position once. The flock never rotates the camera.
      const pod=penguins.slice(6,12);
      const centre=pod.reduce((q,n)=>q.add(n.position),vector()).multiplyScalar(1/pod.length);
      const facing=pod[2].rotation.y;
      for(const offset of [1.31,-1.31,1.96,-1.96,0]){
        const a=facing+offset;
        yaw=-a;
        p.set(centre.x+sin(a)*11,centre.y-2.55,centre.z+cos(a)*11);
        if(!blocked(p.x,p.y+1,p.z,2,true))break;
      }
    }else if(place==='stone'||place==='passage'){
      diving=true;sub=1;
      p.set(127,lake.floor+6.3,83);yaw=0;carTilt=-.28;
    }else if(place==='shops'){
      p.set(66,beachHeight(66,108),108);yaw=PI/2;
    }else if(place==='road'){
      // Pick an empty stretch, including room behind the car for the view.
      for(let i=313;i>=300;i--){
        const a=i*da;
        const [x,y,z]=roadPoint(a,2.13);
        const q=roadPoint(a+.002,2.13);
        yaw=Math.atan2(q[0]-x,z-q[2]);
        p.set(x,y+.082,z);
        if([-5,-2.5,0,2.5,5].every(d=>!blocked(x+d*sin(yaw),y+.87,z-d*cos(yaw),1.29,true)))break;
      }
    }else if(place==='kelp'){
      diving=true;sub=1;
      p.set(70,lake.floor+10,54);yaw=0;
    }else if(place==='whales'){
      // Start beside the pod once. The visitor owns the camera from here.
      diving=true;sub=1;
      p.copy(whale.position);
      p.z+=29;
      p.y-=5.5;
      yaw=0;
    }else if(place==='wreck'||place==='ruins'||place==='king'){
      diving=true;sub=1;
      if(place==='wreck'){p.set(62,lake.floor+9.5,-4);yaw=PI/4;}
      else if(place==='king'){p.set(hatch.x,hatch.y+10,hatch.z+20);yaw=0;carTilt=.095;}
      else {p.set(33,lake.floor+14,35);yaw=-.194;}
    }
    carShadow.visible=!diving;
    carShadow.position.copy(p).y+=.044;
    carShadow.rotation.set(-PI/2,-yaw,0,'YXZ');
    car.rotation.set(0,-yaw,0);
    animate(0,sub,0,0);
  }
  return {
    visit,
    cat,
    cycle,
    syncPerch,lookAround,
    get skyPrompt(){return atSphere()?observatory.prompt:null;},
    get skyEvent(){return observatory.active;},
    get skyTime(){return observatory.remaining;},
    summon(){if(atSphere())observatory.activate();},
    flap(){if(mode==='fly'){terrain.bell.unlock();beat();}},
    scroll,
    get birdName(){return bird.name;},
    setMode(next) {
      if(next===mode)return;
      if(mode==='drive')animate(0,sub,0,0);
      if(mode==='fly')levelOff();
      release();mode=next;cat.active(next==='cat');
      if(mode==='fly')terrain.bell.unlock();
      bird.visible=mode==='fly'||perched;
      birdShadow.visible=perched;
      pathTime=0;
    },
    reset(){release();reset(mode);pathTime=0;},
    key(event) {
      if(mode==='fly'&&!event.repeat)terrain.bell.unlock();
      if(mode==='cat'){
        if(event.code==='KeyS'||event.code==='ArrowDown'){if(!event.repeat)cat.reverseView();return true;}
        if(event.code==='Space'){if(!event.repeat)cat.jump();return true;}
        if(['KeyW','KeyA','KeyS','KeyD'].includes(event.code)){keys.add(event.code);return true;}
      }
      if(event.code.startsWith('Arrow') || (mode==='drive' && ['KeyW','KeyS'].includes(event.code))){keys.add(event.code);return true;}
      if(event.code==='Space'&&mode==='fly') {if(!event.repeat)beat();return true;}
      return false;
    },
    get inPassage(){return !!passage;},
    get belowGround(){return atBase||!!passage&&passage.s>(passage.direction>0?17:33);},
    renderBelow(renderer,camera,time){
      if(atBase||passage){
        below??=underground(tube,surface);
        below.prepare(renderer,time,atBase?end:passage.s);
      }
      if(!this.belowGround){
        if(car.parent!==scene)scene.add(car,carShadow);
        return false;
      }
      below.render(renderer,camera,time,car,carShadow,atBase?end:passage.s);
      return true;
    },
    get diving(){return diving;},
    get underLawn(){return diving && margin(car.position.x,car.position.z,true)>-12;},
    get lakeDistance(){return Math.ceil(Math.hypot(lake.x-car.position.x, lake.z-car.position.z));},
    get depth(){return Math.max(0,Math.round(lake.level-car.position.y-1));},
    get driving(){return mode==='drive';},
    get carPosition(){return car.position;},
    get birdPosition(){return bird.position;},
    get landed(){return perched;},
    get blocksTraffic(){return !perches.resting&&(mode==='fly'||perched);},
    get velocity(){return mode==='drive'?speed:perched?0:12+Math.max(boost*9.4,rush*14.5);},
    update(dt,camera) {
      viewCamera=camera;
      refreshHover();
      const driving=mode==='drive';
      if(driving&&diving&&gate.pressing){
        speed=heave=steer=0;
        if(gesture||dashTime||backTime)release();
        chase(camera,dt,true);
        gate.reveal(camera);
        return;
      }
      const lateral=axis('ArrowRight','ArrowLeft');
      if(mode==='cat'){
        const kite=cat.gliding&&gesture?.moved&&!gesture.pan;
        const pace=keys.has('ArrowUp')||keys.has('KeyW')?1:0;
        const turn=lateral||axis('KeyD','KeyA')||(kite?deadzone(horizontal):0);
        cat.update(dt,camera,pace,turn,Boolean(turn));
        return;
      }
      // Soften small corrections in either gear without losing full lock.
      const input=driving&&!diving?horizontal:gesture?.touch?deadzone(horizontal):mouseSteer(horizontal);
      const turn=lateral||(driving&&!diving&&!passage?input*(.6+.4*Math.abs(input)):input);
      const rise=axis('ArrowUp','ArrowDown')||deadzone(vertical);
      const n=Math.max(1,Math.ceil(dt/.012));
      let escaping=false;
      if(driving&&!passage&&!atBase&&!diving&&terrain.overlapsAnimal(car.position.x,car.position.z,yaw,normal)){
        if(terrain.freeCar(car.position,yaw,normal)){
          speed=kick=0;
          cooldown=.15;
        }else{
          // In a tight corner allow the driver to back out of the animal.
          // Walls, traffic and the edge of the island still block movement.
          escaping=true;
        }
      }
      const pos=driving?car.position:bird.position;
      for(let i=0;i<n;i++){
        const x=pos.x,z=pos.z;
        const easing=driving?dashTime>0:perched&&hopGoal;
        if(driving)drive(dt/n,turn,rise,escaping);else fly(dt/n,turn,rise);
        const distance=easing?Math.hypot(pos.x-x,pos.z-z):0;
        lag=followLag(lag,distance*(driving?.4:1),dt/n);
      }
      if(driving&&passage)passageCamera(camera);
      else chase(camera,dt,driving);
    }
  };
}
