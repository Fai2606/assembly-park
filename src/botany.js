import {displayFood} from './food-attention.js';
import * as T from '../vendor/three.module.min.js';
import { mobile } from './mobile.js?v=43.6';
import { mergeGeometries } from '../vendor/BufferGeometryUtils.js';
import { Figure } from './menagerie.js?v=54';
import { groundAt,margin } from './land.js?v=43.6';
import { clearanceAt } from './track.js?v=13';
import { nearRoad } from './avenues.js?v=54';

const {PI,sin,cos}=Math;
const greens=[0x1e7755,0x44a456,0x91c044,0x0d825e],blue=[0x428e81,0x67b5a1,0x276b65];
const trunk=0x8d5537;
function blade(f,root,a,reach,rise,bend,w,c,pointed=true){
  let last;
  for(let i=0;i<=7;i++){
    const t=i/7,d=reach*t;
    const x=root[0]+sin(a)*d,y=root[1]+rise*t+4*t*(1-t)*bend,z=root[2]+cos(a)*d;
    const b=w*Math.pow(Math.max(0,sin(PI*t)),pointed?.82:.39)*(.63+.62*t);
    const row=[[x-b*cos(a),y+b*.15,z+b*sin(a)],[x,y-b*.12,z],[x+b*cos(a),y+b*.15,z-b*sin(a)]];
    if(last)for(let j=0;j<2;j++){
      const shade=j===0?c:new T.Color(c).multiplyScalar(.83).getHex();
      f.tri(shade,last[j],row[j],row[j+1]);f.tri(shade,last[j],row[j+1],last[j+1]);
    }
    last=row;
  }
}
// The arched roof is tallest over the aisle. Taller fronds lean inward
// while the low foliage and flower sprays face the glass on both sides.
export function winterGarden(roof,orchids){
  const f=new Figure(roof);
  if(!orchids)f.box(0xded7bf,0,1.925,0,4.03,.042,2.21);
  for(const side of [-1,1]){
    for(let i=0;i<3;i++){
      if(orchids&&side<0&&i>0)continue; // open stairwell and landing
      const mid=(i-1)*1.23,z=side*.539;
      f.block(0x336a69,mid,2.017,z,1.146,.162,.536,.23);
      f.box(0x95bdad,mid,2.092,z,1.175,.045,.558);
      f.box(0x5d4737,mid,2.117,z,1.115,.012,.493);
      const a=i*1.72+side*.84,x=mid+.097*sin(a),height=.36+.12*cos(3*a);
      const base=[x,2.106,z],crown=[x,2.106+height,z-side*.172];
      if(!orchids||i===1){
        f.rod(trunk,base,crown,.049,.032);
        for(let k=0;k<10;k++){
          blade(f,crown,a+k*2.4,.268+.126*sin(k),-.135+.086*cos(k*4),.164,.064,greens[k%4]);
        }
      }
      for(let j=-1;j<=1;j++){
        const start=[mid+j*.332,2.11,z+side*.064];
        for(let k=0;k<8;k++){
          const h=.16+.082*cos(a+j+k*2.64);
          blade(f,start,a+j+k*2.4,.198+.091*sin(k),h,.065,.076,greens[(k+i)%4],false);
        }
        if(!orchids&&j!==side)continue;
        const stem=[start[0]+.074*sin(a+j),2.48+.053*cos(3*j+a),z+side*.082];
        f.rod(0x347748,start,stem,.014,.009,5);
        for(let k=0;k<3;k++){
          const u=stem[0]+(k-1)*.062,v=stem[1]+.054*(1-k*k),w=stem[2]+side*.036;
          const c=[0xfffbf0,0xff86ae,0xe83557,0xffda41][(i+3+j+side)%4];
          for(let n=0;n<5;n++){
            const b=n*PI*.4;
            f.rod(c,[u,v,w],[u+.051*sin(b),v+.047*cos(b),w+.016*side],.014,.027,5);
          }
          f.rod(0xffd65a,[u,v,w],[u,v,w+.033*side],.017,.012,6);
        }
      }
    }
  }
  f.finish();
  roof.children.at(-1).userData.pavement=true;
}

function agave(f){
  for(let i=0;i<17;i++){
    const t=i/17;
    blade(f,[0,.05,0],i*2.4,1.64-1.3*t,.52+t*1.41,-.15,.28,blue[i%3]);
  }
}
function poker(f){
  for(let i=0;i<15;i++)blade(f,[0,0,0],i*2.4,.68+.58*cos(i*2),.26+.23*(i%5),.48,.08,greens[i%4]);
  for(let i=0;i<4;i++){
    const a=i*2.4,x=sin(a)*.43,z=cos(a)*.43,h=1.2+i*.29;
    f.rod(0x62992d,[x*.23,0,z*.23],[x,h,z],.045,.032,5);
    for(let j=0;j<7;j++){
      const y=h+.112*j;
      f.rod([0xffec75,0xffd530,0xffc12c,0xff9022,0xf76726,0xe74628,0xd83220][j],
        [x,y,z],[x,y+.115,z],.146-j*j*.0018,.129-j*j*.0027,9);
    }
  }
}
function fan(f){
  f.rod(trunk,[0,0,0],[0,3.13,0],.37,.24,9);
  for(let i=0;i<8;i++)f.rod(0xad7740,[0,i*.36,0],[0,i*.36+.12,0],.36,.39,9);
  for(let i=-6;i<=6;i++){
    const a=i*.226,r=2.83,x=r*sin(a),y=2.85+r*cos(a);
    f.rod(greens[(i+7)%4],[0,2.67,0],[x,y,0],.168,.083,6);
    const len=3.08+cos(i)*.35,c=greens[(i+6)%4];
    const p=(t,u)=>[x+len*sin(a)*t+.092*u,y+len*cos(a)*t-.81*t*t,u];
    let last=p(0,0);
    for(let j=1;j<=7;j++){
      const t=j/7,w=.64*Math.sin(PI*t)**.45;
      for(const s of [-1,1]){
        const v=p(t,s*w),b=p((j-1)/7,s*.64*Math.sin(PI*(j-1)/7)**.45);
        f.tri(c,last,b,v);f.tri(c,last,v,p(t,0));
      }
      f.rod(0xa2c541,last,p(t,0),.028,.022,4);last=p(t,0);
    }
  }
}
function cactus(f){
  function spire(x,y,h,r){
    f.rod(0x36795d,[x,y,0],[x,h,0],r,r,10);
    f.rod(0x398858,[x,h,0],[x,h+r*.78,0],r,r*.52,10);
    for(let i=0;i<9;i++){
      const a=i*2*PI/9;
      f.rod(0x73a949,[x+r*.97*sin(a),y,r*.97*cos(a)],[x+r*.97*sin(a),h,r*.97*cos(a)],r*.068,r*.068,4);
    }
  }
  spire(0,0,5.4,.51);
  for(const s of [-1,1]){
    const h=s===1?1.82:2.53;
    f.rod(0x387a54,[0,h,0],[s*.93,h,0],.38,.38,8);
    f.rod(0x387a54,[s*.81,h-.018,0],[s*1.26,h+.59,0],.41,.36,8);
    spire(s*1.26,h+.42,h+1.91,.36);
    f.rod(0xf66c4e,[s*1.26,h+2.1,0],[s*1.26,h+2.41,0],.119,.237,7);
  }
}
function pricklyPear(f){
  // Flattened, branching pads with small red fruit.
  for(const [x,y,z,r,s] of [[0,0,0,.72,0],[-.21,.82,0,.64,-1],[.27,.73,.03,.77,1],
    [.5,1.65,.07,.53,-1],[-.47,1.57,.01,.47,-1],[.79,1.34,.05,.6,1]]){
    const side=r*s;
    f.form(s<0?0x448558:0x358066,x,y,z,[[0,r*.46,.21],[r*.45,r,.33,0,side*.18],
      [r*1.14,r*.91,.27,0,side*.35],[r*1.42,r*.46,.18,0,side*.387]],.42);
    for(const sign of [-1,1])for(const h of [.41,.81,1.15]){
      const a=x+h*side*.31;
      f.rod(0xffef9e,[a,y+h*r,z+sign*.121],[a,y+h*r,z+sign*.18],.034,.014,5);
    }
    if(y>1.2)displayFood(f.parent,x+side*.41,y+r*1.42+.14,z,.28);
    if(y>1.2)f.rod(0xe23a54,[x+side*.387,y+r*1.42,z],[x+side*.43,y+r*1.42+.22,z],.077,.122,8);
  }
}
function papyrus(f){
  // A sedge has three-sided stems. Keep the stems bare below the umbels.
  // All rays share a double-sided material with the stems, in one draw.
  const seed=f.parent.rotation.y;
  const greens=[0x355d43,0x428044,0x749b36,0x8fb740,0xb3d34f,0xc8df66,0x8a5a32].map(c=>new T.Color(c));
  const point=(x,y,z,tone)=>{
    greens[tone].toArray(f.rgb,f.rgb.length);
    return f.xyz.push(x,y,z)/3-1;
  };
  const ix=f.indices=[];
  for(let i=0;i<8;i++){
    const a=2.4*i,x=sin(a),z=cos(a),phase=seed+3.7*i;
    const h=1.415+.543*(i%4)+.196*sin(phase),reach=.81+.16*cos(2*a+seed);
    const X=x*reach,Z=z*reach;
    let prev;
    // Root the outside stalks below the soil even at full contact sway.
    for(const [y,r,d,tone] of [[-.19,.066,.35,6],[.09*h,.057,.422,0],[.35*h,.046,.574,1],[h,.026,1,2]]){
      const start=f.xyz.length/3;
      for(let j=0;j<3;j++){
        const b=a+j*2*PI/3;
        point(X*d+r*sin(b),y,Z*d+r*cos(b),tone);
      }
      if(prev!==undefined)for(let j=0;j<3;j++){
        const k=(j+1)%3;
        ix.push(prev+j,prev+k,start+k,prev+j,start+k,start+j);
      }
      prev=start;
    }
    ix.push(prev,prev+1,prev+2);
    // Older umbels spread into airy fans. The central rays stand more upright.
    const fan=.86+.143*sin(phase+1);
    const ray=(j,count,outer)=>{
      const b=phase+2*PI*j/count+.1*sin(j*2.7)+(outer?0:.21),u=sin(b),v=cos(b);
      const flick=sin(phase+j*3.6),wave=cos(2.8*j+phase);
      const r=(outer ? .665 : .334)*fan*(1+.165*flick);
      const lift=(outer ? .281 : .575)+.106*wave+.164*(1-fan);
      const arch=.162+.038*flick,width=outer ? .022 : .017;
      const strip=(t,w,tone)=>{
        const y=t*lift+4*t*(1-t)*(outer?arch:.052);
        const d=r*t,twist=.78*flick*t,side=cos(twist)*w;
        const k=point(X+u*d-side*v,h+y+sin(twist)*w,Z+v*d+side*u,tone);
        point(X+u*d+side*v,h+y-sin(twist)*w,Z+v*d-side*u,tone);
        if(t>0)ix.push(k-2,k,k-1,k-1,k,k+1);
      };
      strip(0,.009,1);
      if(outer){
        strip(.307,width,3);
        strip(.575,width*.93,3);
        strip(.783,width*.57,j%3?4:3);
      }else strip(.515,width,3);
      const end=point(X+u*r,h+lift,Z+v*r,j%3?4:5);
      ix.push(end-2,end,end-1);
    };
    const rays=mobile?11:15,heart=mobile?7:10;
    for(let j=0;j<rays;j++)ray(j,rays,true);
    for(let j=0;j<heart;j++)ray(j,heart,false);
    // Three low, folded bracts cup the base of each head.
    for(let j=0;j<3;j++){
      const b=phase+j*2*PI/3,u=sin(b),v=cos(b),r=.232+.068*cos(j+phase);
      const k=point(X,h-.038,Z,1);
      point(X+.113*u+.031*v,h+.038,Z+.113*v-.031*u,2);
      point(X+.113*u-.031*v,h+.038,Z+.113*v+.031*u,2);
      point(X+r*u,h-.005,Z+r*v,3);
      ix.push(k,k+1,k+2,k+2,k+1,k+3);
    }
  }
}
const species=[['Blue agave',agave,1.7,2],['Torch lily',poker,1.31,3],['Travellers palm',fan,6.5,9],
  ['Saguaro',cactus,1.76,6],['Papyrus',papyrus,1.9,4],['Prickly pear',pricklyPear,1.49,2.87]];
export const nurseryPlants={agave,poker,fan,cactus,papyrus,pricklyPear};
// Shared ring vertices give each lobe a continuous normal and a soft
// colour ramp from the shaded underside to the sunlit crown. Each
// fork starts on the trunk rather than at the bottom of the canopy.
export function orchard(tree,r,seed,berries){
  const f=new Figure(tree);
  const kind=Math.abs(Math.floor(seed))%4;
  const palette=[
    [0x135346,0x20774a,0x439446,0x7fb74d],
    [0x235c42,0x3d873d,0x74aa48,0x9dc853],
    [0x216750,0x358363,0x67a65b,0x8cba55],
    [0x184e42,0x196858,0x2c8d66,0x68ae65]
  ][kind];
  const bark=kind===2?0x795245:0x724434;
  const h=3.06+.51*r;
  const polar=(a,d,y)=>[d*sin(a),y,d*cos(a)];
  tree.rotation.y=seed;
  // Continuous tapered trunk, flared roots and a soft bend at each fork.
  let base;
  for(const [x,y,z,radius] of [[0,0,0,.4],[.026,.23,-.018,.313],[.09,.74,-.07,.247],
    [.107,1.11,-.08,.227],[-.043,1.75,-.036,.196],[-.119,2.29,0,.165],[.17,h,.06,.098]]){
    const ring=Array.from({length:12},(_,i)=>[x+radius*sin(i*PI/6),y,z+radius*cos(i*PI/6)]);
    if(base)f.join(bark,ring,base);
    base=ring;
  }
  for(let j=0;j<6;j++)f.rod(bark,[.05,.49,-.03],polar(j*2.4,.56+.13*sin(j),.018),.171,.059,8);
  const crowns=[],spots=[],xyz=[],rgb=[],indices=[],steps=mobile?12:16;
  const tint=palette.map(c=>new T.Color(c)),shade=new T.Color();
  for(let i=0;i<9;i++){
    const a=i*2.4,d=i===8?.05:r*(i<5?.76:.43),s=r*(i<5?.65:.71);
    const [x,y,z]=polar(a,d,h+(i<5?-.41:i===8?1:.34)*r+.19*cos(i*2.7+seed));
    crowns.push({x,y,z,s});
    const elbow=polar(a-.32,d*.7,y-.77*r);
    const fork=[-.06,1.47+.12*i,0],tip=[x,y,z];
    const bend=(point,t)=>point.map((v,j)=>elbow[j]+t*(v-elbow[j]));
    const mid=bend(fork,.18),end=bend(tip,.21);
    f.rod(bark,fork,mid,.121,.094,8);
    f.rod(bark,mid,end,.099,.089,8);
    f.rod(trunk,end,tip,.091,.044,8);
    const bottom=xyz.length/3;
    xyz.push(x,y-.788*s,z);rgb.push(...tint[0].toArray());
    let prev;
    const levels=[[-.669,.484],[-.42,.824],[-.132,.979],[.155,1],[.461,.86],[.7,.587],[.818,.31]];
    for(const [k,[low,size]] of levels.entries()){
      const ring=[];
      for(let j=0;j<steps;j++){
        const u=a+j*PI*2/steps+.043*k;
        const w=size*s*(1+.057*sin(3*u+seed)+.029*cos(5*u+i));
        const pt=[x+w*sin(u),y+s*(low+.064*size*sin(3*u+i)),z+w*cos(u)];
        ring.push(pt);xyz.push(...pt);
        const tone=T.MathUtils.clamp((low+.7)*1.86+.13*sin(u*2+i),0,2.99);
        const n=Math.floor(tone);
        shade.copy(tint[n]).lerp(tint[n+1],tone-n).toArray(rgb,rgb.length);
        const p=bottom+1+k*steps+j,q=bottom+1+k*steps+(j+1)%steps;
        if(k===0)indices.push(bottom,q,p);
        else indices.push(p-steps,q-steps,p,q-steps,q,p);
        if(k===levels.length-1)indices.push(p,q,bottom+1+steps*levels.length);
      }
      if(k===3||k===4)for(const j of (k===3?[0,steps-3]:[steps-2])){
        const p=new T.Vector3(...ring[j]).lerp(new T.Vector3(...prev[(j+1)%steps]),.48);
        const radius=.152+.022*cos(seed+i*3+j);
        p.addScaledVector(p.clone().sub(new T.Vector3(x,y,z)).normalize(),radius*.53);
        spots.push({p,radius,i});
      }
      prev=ring;
    }
    xyz.push(x,y+.871*s,z);rgb.push(...tint[3].toArray());
  }
  tree.updateMatrix();
  for(const {p,radius,i} of spots){
    if(crowns.some(({x,y,z,s},k)=>i!==k&&Math.hypot(p.x-x,(p.y-y)*1.2,p.z-z)<s*1.07+radius))continue;
    berries.push({p:p.applyMatrix4(tree.matrix),radius,color:[0xe64044,0xffa5ba,0xfff6de,0xffd641][kind]});
  }
  f.smooth=true;
  const wood=f.finish().children.at(-1);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  const crown=new T.Mesh(geometry,wood.material);
  crown.userData.airborne=true;tree.add(crown);
}

export function orchardSpheres(park,berries){
  const shape=new T.SphereGeometry(1,mobile?10:14,mobile?7:10);
  const fruit=new T.InstancedMesh(shape,new T.MeshLambertMaterial(),berries.length);
  fruit.name='Orchard spheres';fruit.userData.airborne=true;
  const matrix=new T.Matrix4(),tint=new T.Color();
  berries.forEach(({p,radius,color},i)=>{
    fruit.setMatrixAt(i,matrix.makeScale(radius,radius,radius).setPosition(p));
    fruit.setColorAt(i,tint.setHex(color));
  });
  park.add(fruit);
}

export function plantGarden(park,reserved,planted,supports){
  const p=new T.Vector3();
  function grow(i,x,z,size,yaw,manual=false){
    const [name,build,w,h]=species[i],r=size*w,y=groundAt(x,z);
    if(x< -73&&z< -55&&z> -112||y==null||margin(x,z,true)<r||nearRoad(x,z,r+.54))return;
    p.set(x,y+r*.5,z);
    if(!manual&&(reserved.some(b=>b.distanceToPoint(p)<r+.41)||
      planted.some(b=>Math.hypot(b.x-x,b.z-z)<r+b.size)||
      supports.some(b=>Math.hypot(b.x-x,b.z-z)<r+.76)||
      clearanceAt(x,y+size*h*.5,z)<size*h*.62+5))return;
    const g=new T.Group();g.name=name;g.position.set(x,y-.028,z);
    g.scale.setScalar(size);g.rotation.y=yaw;park.add(g);
    const f=new Figure(g);build(f);f.finish();
    if(i===0||i===1||i===4||size*h<3.9)g.userData.softRadius=r;
    planted.push({x,z,size:r});
  }
  for(const [x,z,k,s] of [[-63,-72,0,1.4],[-29,-69,0,1.15],[11,-76,0,1.72],
    [-92,-71,3,1.37],[-86,-61,0,1.38],[-62,-123,0,1.1],[-18,-149,3,.87]]){
    grow(k,x,z,s,.35,true);
  }
  for(const [x,z,i,s] of [[-63.9,-105.8,3,1.08],[-63.5,-101,5,1.03],[-31,-75,5,1.1],
    [-31.2,-123.8,3,.88],[-27,-72,5,.84],[12,-83,3,1.07],[14,-81,5,.96],
    [-15,-63,3,.92],[-18,-64,5,1.08],[-44,-128,5,.85]]){
    grow(i,x,z,s,x*.24,true);
  }
  for(let j=0;j<182;j++){
    const a=2.39996*j,r=Math.sqrt(j/182),x=64+134*r*cos(a),z=128*r*sin(a);
    const wet=margin(x,z,true)<14;
    const i=wet?4:j%8===0?2:j%3?1:0;
    grow(i,x,z,.69+.45*(1+cos(j*3.1)),a);
  }
  for(let j=0;j<24;j++)grow(4,72+47*sin(j*1.6),6+43*cos(j*1.6),.65+.22*(j%4),j);
  for(const [x,z] of [[-49,40],[130,76],[59,89],[22,102],[163,-26],[162,81],[111,14],[-41,-32],[69,-60],[2,19]])
    grow(2,x,z,1.13,x*.21);
}

// Each tuft has its own release time and flight path. The stem and rosette
// stay rooted while the seeds float away, even if the visitor changes view.
export function dandelions(park,spawn,reserved,planted,supports,night){
  const garden=new T.Group();
  garden.name='Dandelion meadow';
  park.add(garden);
  const plants=new Figure(garden),beds=[],up=new T.Vector3(0,1,0);
  const seeds=[],point=new T.Vector3();
  function plant(x,z){
    const y=groundAt(x,z);
    if(y==null||margin(x,z,true)<1.6||nearRoad(x,z,1.65)||
       Math.hypot((x+32)/78,(z+105)/65)<1)return;
    point.set(x,y+.64,z);
    if(reserved.some(box=>box.distanceToPoint(point)<1.28)||
       planted.some(p=>Math.hypot(p.x-x,p.z-z)<p.size+1.34)||
       supports.some(p=>Math.hypot(p.x-x,p.z-z)<2)||
       beds.some(p=>Math.hypot(p.x-x,p.z-z)<8))return;
    const bed={x,y,z,first:seeds.length,inside:false,released:null};
    const angle=x*1.7+z;
    for(let j=0;j<3;j++){
      const a=angle+j*2.4,bx=x+.54*sin(a),bz=z+.54*cos(a);
      const by=groundAt(bx,bz),size=1+.19*sin(a*1.73);
      if(by==null)continue;
      const root=[bx,by-.02,bz];
      for(let k=0;k<6;k++)
        blade(plants,root,a+k*1.047,.62*size,.14+.09*sin(a+k),.09,.105,greens[k%3]);
      const elbow=[bx+.09*sin(a),by+.64*size,bz+.09*cos(a)];
      const tip=[bx+.28*sin(a),by+1.24*size,bz+.28*cos(a)];
      plants.rod(0x619843,root,elbow,.037,.029,6);
      plants.rod(0x8abb49,elbow,tip,.029,.023,6);
      plants.rod(0xd1c449,tip,[tip[0],tip[1]+.066,tip[2]],.055,.077,7);
      const count=mobile?14:22;
      for(let k=0;k<count;k++){
        const t=k*2.39996+a,h=1-2*(k+.5)/count,r=Math.sqrt(1-h*h);
        const dir=new T.Vector3(r*cos(t),h,r*sin(t));
        seeds.push({
          origin:new T.Vector3(...tip).addScaledVector(dir,.218*size),
          tilt:new T.Quaternion().setFromUnitVectors(up,dir),
          size:.098*size,angle:t,delay:j*.13+.19*(1-h),
          drift:.72+.41*cos(5*t),life:4.9+1.16*sin(3*t)
        });
      }
    }
    bed.end=seeds.length;
    beds.push(bed);
    planted.push({x,z,size:1.36});
  }
  // A clump beside the first lake path, then loose groups across open turf.
  const {x,z,a}=spawn;
  for(const side of [-1,1])
    plant(x+sin(a)*10.8+side*cos(a)*1.17,z-cos(a)*10.8+side*sin(a)*1.17);
  for(let i=0;i<640&&beds.length<48;i++){
    const r=165*Math.sqrt((i*.618034)%1),u=i*1.937;
    plant(61+r*cos(u),1+r*sin(u));
  }
  plants.finish();
  const tuft=mergeGeometries([mobile?new T.OctahedronGeometry(1):new T.IcosahedronGeometry(1),
    new T.CylinderGeometry(.079,.036,2.22,3,1,true).translate(0,-1.11,0).toNonIndexed()]);
  const fluff=new T.MeshLambertMaterial({color:0xfffbed,emissive:0xffefad,emissiveIntensity:0});
  const puffs=new T.InstancedMesh(tuft,fluff,seeds.length);
  fluff.userData.afterDark=.48;
  puffs.userData.airborne=true;
  puffs.instanceMatrix.setUsage(T.DynamicDrawUsage);
  // Share the moving seed transforms with a soft, camera-facing night halo.
  const halos=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{night},
    vertexShader:`
      varying vec2 offset;
      void main(){
        vec4 centre=modelViewMatrix*instanceMatrix[3];
        offset=position.xy*2.;
        centre.xy+=offset*length(instanceMatrix[0].xyz)*3.5;
        gl_Position=projectionMatrix*centre;
      }`,
    fragmentShader:`
      varying vec2 offset;
      uniform float night;
      void main(){
        float glow=pow(max(0.,1.-dot(offset,offset)),3.);
        gl_FragColor=vec4(1.,.88,.48,.09*night*glow);
      }`
  }),seeds.length);
  halos.instanceMatrix=puffs.instanceMatrix;
  halos.frustumCulled=puffs.frustumCulled=false;
  garden.add(puffs,halos);
  const pose=new T.Object3D(),upright=new T.Quaternion();
  const {smoothstep}=T.MathUtils;
  function place(bed,age,motion){
    for(let i=bed.first;i<bed.end;i++){
      const seed=seeds[i],{angle,life,origin,delay}=seed;
      pose.position.copy(origin);
      pose.quaternion.copy(seed.tilt);
      let scale=seed.size;
      if(age!=null&&age<20){
        const t=Math.max(0,age-delay),s=1-Math.exp(-1.6*t);
        scale*=1-smoothstep(t,life-1.27,life);
        if(motion){
          pose.position.x+=s*seed.drift*cos(angle)+.36*t+.24*(sin(angle+t*2)-sin(angle));
          pose.position.z+=s*seed.drift*sin(angle)+.29*(cos(angle+t*1.65)-cos(angle));
          pose.position.y+=s*(.38+.22*sin(angle))+t*(.94+.3*sin(angle*7));
          pose.quaternion.slerp(upright,s);
        }
      }else if(age!=null)scale*=smoothstep(age-delay,20,20.95);
      pose.scale.setScalar(scale);
      pose.updateMatrix();
      puffs.setMatrixAt(i,pose.matrix);
    }
    puffs.instanceMatrix.needsUpdate=true;
  }
  for(const bed of beds)place(bed,null,false);
  return (walker,driving,motion,now=performance.now()*.001)=>{
    halos.visible=night.value>.001;
    for(const bed of beds){
      const close=walker&&Math.abs(walker.y-bed.y)<2.8&&
        (walker.x-bed.x)**2+(walker.z-bed.z)**2<(driving?3.15:2.27)**2;
      if(close&&!bed.inside&&bed.released==null)bed.released=now;
      bed.inside=close;
      if(bed.released==null)continue;
      const age=now-bed.released;
      if(age>=21.6)bed.released=null;
      const bare=age>=7&&age<20;
      if(!bare||!bed.bare)place(bed,bed.released==null?null:age,motion);
      bed.bare=bare;
    }
  };
}
