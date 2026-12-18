import {instanceFood} from './food-attention.js';
import { address } from './directory.js?v=54';
import * as T from '../vendor/three.module.min.js';
import { Figure } from './scenics.js?v=54';
import { press } from './orchid-press.js?v=54';
import { nurseryPlants } from './botany.js?v=54';
import { slidingDoors } from './towers.js?v=57';
import { visitGroup } from './rooms.js?v=38';
import { lawn } from './land.js?v=43.6';

const {abs,sin,cos,PI}=Math;
const scale=5.72,W=2.01*scale,D=1.1*scale,H=1.946*scale;
const ivory=0xfff6dd,teal=0x207579,navy=0x214565,red=0xdd4353,
  gold=0xffcb4a,mint=0x89c6b8,steel=0x608698;
// Centre, width and depth of each raised bed, also used for walking.
const beds=[[-3.12,-3.59,7.62,3],[-9.7,0,2.15,9.48],[-5.01,2.74,4.72,2.08],[4.03,-.46,3.52,3.38]];
const plots={
  fan:[[-3.1,-3.89,.85,0],[-9.7,.25,.6,PI/2]],
  pricklyPear:[[-9.7,-3.04,.88,.6],[-9.74,3.38,.71,-.54],[4.95,.54,.47,.27]],
  cactus:[[-9.63,-2.17,.78,1.3],[4.68,-1.14,.96,-.52],[3.59,-1.39,.6,.29]],
  agave:[[-6.38,2.69,.71],[-3.64,2.78,.58],[-5.9,-3,.55],[3.21,.38,.62],[-9.74,1.97,.5]],
  poker:[[-4.92,2.69,.9],[-3.08,2.45,.42],[-.86,-3.28,1.11],[-2.77,-2.71,.61],
    [-4.31,-3.13,.77],[-9.76,4.14,.59],[4.11,.75,.48],[2.99,-.64,.67]],
  papyrus:[[-6.01,-4.12,1.16],[-1.79,-4.16,1.3],[-9.71,-.93,.67],[-5.75,3.04,.47]]
};

// Only the street shell and the rooftop flowers belong to the permanent park.
// Each species has one geometry and one draw, regardless of the number of pots.
function* nursery(root){
  const pose=new T.Object3D();
  for(const [kind,plants] of Object.entries(plots)){
    const f=new Figure(new T.Group());
    nurseryPlants[kind](f);
    const mesh=f.finish().children[0];
    const batch=new T.InstancedMesh(mesh.geometry,mesh.material,plants.length);
    plants.forEach(([x,z,size,angle=0],i)=>{
      pose.position.set(x,.72,z);
      pose.rotation.y=angle;
      pose.scale.setScalar(size);
      pose.updateMatrix();
      batch.setMatrixAt(i,pose.matrix);
      instanceFood(f.parent,batch,pose.matrix);
    });
    root.add(batch);
    yield;
  }
  return yield* press(root,H);
}

// These two runs share a square landing. The top run comes through a real
// slot in the roof so the aisle and the landing remain on the same map.
const low=.08,mid=4.72,left=-1.64,right=7.5,back=-5.6,turn=-2.36,start=3.88;
const lowerSteps=21,upperSteps=29;
const cx=(right+10.74)/2,cz=(back+turn)/2;
const slot=(a,d)=>a>=left&&a<=right&&d<turn&&d>back;
function stairHeight(a,d,exact=false){
  const climb=(t,n)=>exact?Math.ceil(t*n)/n:t;
  if(slot(a,d))return mid+(H-mid)*climb((right-a)/(right-left),upperSteps);
  if(a>=right&&d<start)return low+(mid-low)*climb(Math.min(1,(start-d)/(start-turn)),lowerSteps);
}
function staircase(root){
  const treads=new T.Group();
  root.add(treads);
  const f=new Figure(treads);
  function rail(g,a,b,n){
    const at=(p,h)=>[p[0],p[1]+h,p[2]];
    g.rod(gold,at(a,1.04),at(b,1.04),.061);
    g.rod(teal,at(a,.12),at(b,.12),.083);
    for(let i=0;i<=n;i++){
      const p=a.map((v,k)=>T.MathUtils.lerp(v,b[k],i/n));
      g.rod(steel,p,at(p,1.04),.038,.038,5);
    }
  }
  for(const first of [true,false]){
    const n=first?lowerSteps:upperSteps,base=first?low:mid,rise=((first?mid:H)-base)/n;
    const run=(first?start-turn:right-left)/n;
    const at=(i,s=0)=>first?[cx+s,base+i*rise,start-i*run]:[right-i*run,base+i*rise,cz+s];
    for(let i=0;i<n;i++){
      const [x,y,z]=at(i+.5);
      f.box(teal,x,y-.047,z,first?3.24:run,rise+.09,first?run:3.24);
      f.box(ivory,x,y+rise*.5-.036,z,first?3.25:run+.018,.072,first?run+.018:3.25);
    }
    for(const s of [-1.58,1.58]){
      const side=new T.Group();
      root.add(side);
      const guard=new Figure(side);
      rail(guard,at(0,s),at(n,s),first?7:10);
      guard.rod(navy,at(0,s),at(n,s),.118,.118,5);
      guard.finish().children.at(-1).userData.stairDeck=true;
    }
  }
  f.box(teal,cx,mid-.18,cz,3.24,.36,3.24);
  f.box(ivory,cx,mid-.036,cz,3.25,.074,3.25);
  const mesh=f.finish().children.at(-1);
  mesh.userData.stairDeck=true;
  const guard=(label,spans)=>{
    const unit=new T.Group();
    root.add(unit);
    const builder=new Figure(unit);
    for(const [a,b,n] of spans)rail(builder,a,b,n);
    builder.finish().children.at(-1).userData.stairDeck=true;
  };
  guard('Orchid house stair landing rail',[
    [[10.7,mid,turn],[10.7,mid,back+.04],3],
    [[right,mid,back+.04],[10.7,mid,back+.04],3]
  ]);
  guard('Orchid house roof opening rail',[
    ...[turn+.06,back-.06].map(z=>[[left,H,z],[right,H,z],9]),
    [[right+.06,H,turn],[right+.06,H,back],3]
  ]);
  for(const s of [-1,1])guard('Orchid house roof edge rail',[[[s*(W-.2),H,-5.56],[s*(W-.2),H,5.56],10]]);
}

function structure(g,facade){
  const f=new Figure(g),glass=new Figure(g);
  function pane(x,z,x1,z1,y=0){
    const a=[x,y,z],b=[x1,y,z1],c=[x1,4,z1],d=[x,4,z];
    glass.tri(0xffffff,a,b,c);glass.tri(0xffffff,a,c,d);
  }
  function upper(x,z,width,angle){
    const panel=new T.Mesh(new T.PlaneGeometry(width,H-4),facade);
    panel.rotation.y=angle;panel.position.set(x,(4+H)/2,z);g.add(panel);
  }
  f.box(0xe5dfba,0,-.05,0,2*W,.26,2*D);
  f.box(ivory,0,.012,D+.58,3.91,.09,1.24);
  for(const s of [-1,1]){
    upper(0,s*D,W*2,s>0?0:PI);
    upper(s*W,0,D*2,s*PI/2);
    pane(s*W,-D,s*W,D);
    pane(1.36*s,D,s*W,D);
    for(let i=-5;i<=5;i++){
      const sill=i===0&&s>0?2.79:0;
      f.box(ivory,i*W/5,(H+sill)/2,s*D,.114,H-sill,.13);
    }
    for(let i=-2;i<=2;i++)f.box(ivory,s*W,H/2,i*D/3,.14,H,.13);
    for(const y of [.2,3.93,7.37,H-.18]){
      f.box(ivory,0,y,s*D,W*2+.29,.16,.24);
      f.box(ivory,s*W,y,0,.24,.16,D*2);
    }
    f.box(teal,s*1.41,1.46,D,.13,2.92,.19);
    f.box(mint,s*1.72,.087,1.04,.07,.009,10.32);
  }
  pane(-W,-D,W,-D);pane(-1.36,D,1.36,D,2.69);
  f.box(navy,0,2.72,D,2.9,.17,.26);
  f.box(red,0,2.92,D+.46,4.13,.18,1.24);
  f.box(ivory,0,2.8,D+.46,4.14,.074,1.25);
  // Keep the central walk brightly framed even from the far end of the room.
  for(const [x,z,w,d] of beds){
    f.block(teal,x,.37,z,w,.61,d,.13);
    f.box(mint,x,.643,z,w+.09,.156,d+.09);
    f.box(0x60483e,x,.717,z,w-.19,.039,d-.19);
    f.box(ivory,x,.22,z,w+.014,.056,d+.014);
  }
  for(const x of [-8.97,-3.51,1.76,5.81,10.5]){
    f.box(steel,x,H-.41,1.96,.16,.27,8.46);
    for(const z of [-1.56,4.4]){
      f.rod(steel,[x,H-.52,z],[x,7.48,z],.035);
      f.rod(teal,[x,7.33,z],[x,7.65,z],.48,.086,10);
      f.rod(ivory,[x,7.26,z],[x,7.33,z],.41,.41,10);
    }
  }
  const platform=new T.Group();
  g.add(platform);
  const deck=new Figure(platform);
  const slab=(a,b,c,d)=>deck.box(0xdce4da,(a+b)/2,H-.135,(c+d)/2,b-a,.27,d-c);
  slab(-W,W,turn,D);slab(-W,W,-D,back);
  slab(-W,left,back,turn);slab(right,W,back,turn);
  deck.finish().children.at(-1).userData.stairDeck=true;
  staircase(g);
  f.finish().children.at(-1).userData.stairDeck=true;
  const sheet=glass.finish().children.at(-1);
  sheet.material=new T.MeshLambertMaterial({color:0x76bbdc,transparent:true,
    opacity:.25,depthWrite:false,side:T.DoubleSide});
  sheet.material.forceSinglePass=true;
  sheet.userData.solidGlass=sheet.userData.streetGlass=true;
}

export function orchidHouse(g,dynamic,facade){
  g.name=g.userData.shop='Orchid house';
  g.userData.gallery={front:D,rail:1.9,aisle:2.25,width:1.47};
  structure(g,facade);
  const doors=slidingDoors(g,dynamic,low,D+.18,true);
  // The moving leaves are excluded from the static map. Cars still meet
  // the threshold while the walking cat uses the unobstructed aperture.
  const threshold=new T.Mesh(new T.PlaneGeometry(2.75,2.78),facade);
  threshold.position.set(0,1.39,D);threshold.visible=false;
  threshold.userData.stairDeck=true;dynamic.add(threshold);g.add(threshold);
  const roof=new T.Group();roof.scale.setScalar(scale);g.add(roof);
  const plants=visitGroup(g,'Orchid nursery',nursery,0);
  address(g,37,'Orchid House',true,2*W,2*D,{side:-1.36});
  g.userData.windowReady=()=>!!plants.current;
  const {x:X,z:Z}=g.position,angle=g.rotation.y,u=sin(angle),v=cos(angle);
  const side=(x,z)=>(x-X)*v-(z-Z)*u,depth=(x,z)=>(x-X)*u+(z-Z)*v;
  const point=(a,d)=>[X+a*v+d*u,Z-a*u+d*v];
  const near=(x,z)=>abs(x-X)<15&&abs(z-Z)<15;
  const inside=p=>near(p.x,p.z)&&abs(side(p.x,p.z))<W&&abs(depth(p.x,p.z))<D;
  const [x,z]=point(0,D+2.62);
  const stairs=[point(0,4.89),point(cx,4.89),point(cx,cz),point(-2.71,cz),point(-2.71,0)];
  // The body and follow camera use a continuous incline. Only the paws
  // follow individual treads, so the camera never bumps up each step.
  function height(a,d,y,exact=false){
    if(y>=H-.15&&!slot(a,d))return H;
    return stairHeight(a,d,exact)??plants.current?.support(a,d,low)??low;
  }
  return {roof,point,side,depth,angle,inside,get refreshments(){return plants.root;},get impact(){return plants.current?.impact??0;},upper:lawn+H,approach:{x,z,size:3.06},
    floor(x,z,y,exact){
      if(!near(x,z))return;
      const a=side(x,z),d=depth(x,z);
      if(abs(a)<=W&&abs(d)<=D)return lawn+height(a,d,y-lawn,exact);
    },
    ceiling(p,step){
      if(!inside(p))return false;
      const a=side(p.x,p.z),d=depth(p.x,p.z),h=p.y-lawn;
      if(h<H-.3&&!slot(a,d))return h+step+1.59>H;
      return h+step+1.35>H-.26+Math.sqrt(Math.max(0,D*D-d*d));
    },
    wall(x,y,z){
      const a=side(x,z),d=depth(x,z),h=y-lawn;
      if(d>D-.18&&abs(a)<1.2&&h<2.62)return false;
      if(abs(a)>W-.17||abs(d)>D-.18)return true;
      if(slot(a,d))return false;
      if(h>H-.48&&h<H+.15)return true;
      if(h>H)return abs(d)>1.4&&(d>0||a< -3.55);
      return beds.some(([x,z,w,b])=>abs(a-x)<w/2&&abs(d-z)<b/2);
    },
    clear(x,z,y){
      if(!near(x,z))return;
      const a=side(x,z),d=depth(x,z),h=y-lawn;
      if(abs(a)>W+.45||abs(d)>D+.45)return;
      if(abs(a)>W-.49||abs(d)>D-.49)return d>D-.5&&abs(a)<.91&&h<1.6;
      const level=height(a,d,h);
      if(level>h+.48)return false;
      if(a>left-.39&&a<right+.39&&d<turn+.39&&d>back-.39){
        if(abs(d-turn)<.39||abs(d-back)<.39)return false;
        if(h>=H-.15&&abs(a-right)<.4)return false;
      }
      if(slot(a,d))return true;
      if(h>=H-.15){
        if(d>1.1||a< -3.29&&d< -1.08)return false;
        return true;
      }
      if(d<turn&&a>left-.39&&a<left&&h<mid)return false;
      if(a>right-.39&&d<start+.22&&d>=turn&&abs(a-right)<.39)return false;
      if(a>=right&&d<start&&(a>10.35||d<back+.4))return false;
      return !beds.some(([x,z,w,b])=>abs(a-x)<w/2+.43&&abs(d-z)<b/2+.43);
    },
    action(p){
      if(!inside(p))return;
      const a=side(p.x,p.z),d=depth(p.x,p.z),h=p.y-lawn;
      if(h<.2&&d>2.11&&d<5.85&&a> -1.94&&(a>1.98||d<4.32))
        return {title:'Rooftop',path:d<2.9?[point(a,3.3),...stairs.slice(1)]:stairs.slice(1)};
      if(h>=H-.15&&((abs(d)<1.1&&a<2.1)||(a> -3.3&&a<left&&d<0)))
        return {title:'Downstairs',path:[point(-2.71,Math.min(0,d)),...stairs.slice(0,4).reverse()]};
    },
    update(visitor,cat,mode,dt,step=dt){
      // Let the trailing camera clear the threshold before closing.
      const gap=cat?depth(cat.x,cat.z)-D:Infinity;
      const open=gap> -5.15&&gap<4.95&&abs(cat.y-lawn)<2.63&&abs(side(cat.x,cat.z))<2.44;
      const dist=visitor.distanceToSquared(g.position);
      if(mode==='toy'||dist>51**2)plants.release();
      else if(dist<42**2){
        const show=plants.prepare(dist<14**2);
        show?.update(dt,cat?side(cat.x,cat.z):Infinity,cat?depth(cat.x,cat.z):Infinity,
          cat?cat.y-lawn:Infinity,mode==='cat',step);
      }
      doors(open&&!!plants.current,dt);
    }
  };
}
