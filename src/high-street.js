import * as T from '../vendor/three.module.min.js';
import {Figure,group,finish,drum,oval,panel,cos,sin,PI,sides,navy,petrol,sea,cream,red,wine,light} from './scenics.js?v=42.5';
import {garland} from './nightlights.js?v=43.6';
import {visitGroup} from './rooms.js?v=38';
import {shops} from './shop-rooms.js?v=42.5';
import {mobile} from './mobile.js?v=43.6';
const brass=0xd49c58, scale=.90, door=3.5, halfDepth=8.9*scale;
const {abs,hypot}=Math, {smootherstep:smooth,damp}=T.MathUtils;

function canopy(f,x,w,clr,n){
  for(let j=0;j<n;j++){
    const color=j%2?cream:clr,a=x-w/2+w*j/n,b=a+w/n;
    // Quarter-round canvas ribs, each ending in a scallop.
    const edge=(u,i)=>[u,3.64+.94*cos(i*PI/12),3.65+1.29*sin(i*PI/12)];
    for(let i=0;i<6;i++){
      f.tri(color,edge(a,i),edge(b,i),edge(a,i+1));
      f.tri(color,edge(b,i),edge(b,i+1),edge(a,i+1));
      const p=t=>[a+(b-a)*t/6,3.64-.203*sin(t*PI/6),4.94];
      f.tri(color,edge(a,6),p(i),p(i+1));
    }
  }
}

// Two double-width, one-storey premises. The masonry stays on the map
// independently of the displays, so the roofs and walls are always solid.
export function frontage(g,id){
  const bake=id==='bakery',frame=bake?wine:petrol,trim=bake?0xb75943:sea,
    body=bake?0xeabf96:0x8bc0ae,shade=bake?0x502529:navy,stripe=bake?red:petrol;
  g.userData.parlour=id;g.userData.shop=bake?'BAKERY':'TOYS';
  const f=new Figure(g),l=new Figure(g),bulbs=[];
  const z=door-halfDepth;
  f.box(body,0,3.38,z-8.27,15.66,6.76,.2);
  f.box(frame,0,6.87,z,15.91,.163,16.77);
  f.box(shade,0,7.006,z,15.65,.117,16.51);
  f.box(frame,0,5.44,3.48,15.62,2.74,.27);
  const pave=new Figure(g);
  pave.box(0xe4cead,0,.004,4.58,15.77,.069,2.25);
  for(const s of sides){
    f.box(body,s*7.73,3.38,z,.2,6.76,16.51);
    for(let i=0;i<5;i++){
      const u=s*(2.23+i*1.159);
      f.box(frame,u,.29,3.52,1.163,.58,.22);
      f.box(trim,u,.288,3.645,1.016,.38,.04);
      f.box(frame,u,.288,3.674,.952,.315,.03);
      f.box(brass,u,3.874,3.585,.038,.74,.09);
      for(const k of sides)f.rod(brass,[u,3.39,3.61],[u+.56*k,4.04,3.61],.026);
    }
    for(const u of [1.55,7.53]){
      const height=u===1.55?4.62:6.3;
      f.box(frame,s*u,height/2,3.52,.38,height,.44);
      for(const k of [-1,0,1])drum(f,k?brass:trim,s*u+.081*k,.3,3.75,.026,4.3);
      for(const h of [.21,.54,3.35,4.5,6.04])if(h<height)f.box(trim,s*u,h,3.51,.53,.129,.64);
      oval(l,light,s*u,3.1,3.96,.159,.24,.159);
      drum(f,brass,s*u,3.3,3.96,.187,.101,.081);
      f.rod(brass,[s*u,3.37,3.7],[s*u,3.37,3.96],.043);
    }
    f.box(brass,s*4.53,3.402,3.58,5.83,.052,.11);
    f.box(trim,s*4.53,.605,3.55,5.91,.099,.45);
    f.box(frame,s*4.53,2.05,3.54,.066,2.72,.11);
    canopy(f,s*4.54,5.56,stripe,13);
    // The railway's clock turrets and the bakehouse flues have different silhouettes.
    const x=s*6.83;
    if(bake){
      f.box(trim,x,7.68,1.85,.78,1.55,.86);
      for(const h of [7.52,8.23,8.42])f.box(cream,x,h,1.85,.95,.113,1.02);
      drum(f,frame,x,8.45,1.85,.32,.52,.22);
    }else{
      drum(f,frame,x,7,2.22,.77,.67);
      drum(f,brass,x,7.65,2.22,.82,.112);
      drum(f,red,x,7.75,2.22,.88,1.27,.042);
      oval(f,brass,x,9.086,2.22,.132);
    }
    for(let i=0;i<6;i++){
      const X=s*(.3+i*.595);
      pave.box(i%2?frame:cream,X,.047,4.12,.592,.017,1.039);
    }
  }
  for(const h of [4.68,6.36,6.59])f.box(h===6.36?brass:trim,0,h,3.596,15.83,.095,.345);
  for(let i=-16;i<=16;i++){
    const x=i*.466;
    oval(l,light,x,6.167,3.714,.055,.055,.055,6,4);
    if(!(i%3))bulbs.push([x,6.167,3.715]);
  }
  f.box(shade,0,3.96,3.52,2.95,.89,.27);
  f.box(brass,0,3.51,3.558,2.98,.074,.331);
  f.box(frame,0,4.19,3.973,3.35,.16,1.119);
  f.box(brass,0,4.21,4.55,3.36,.046,.058);
  for(let i=-4;i<=4;i++)oval(l,light,i*.343,4.09,4.447,.062,.067,.062,7,4);
  panel(g,0,3.829,3.676,2.45,.49,0,(c,w,h)=>{
    c.fillStyle=bake?'#4d2327':'#0e3239';c.fillRect(0,0,w,h);
    c.fillStyle='#ffd693';c.font='bold 45px Georgia';c.textAlign='center';c.fillText('O P E N',w/2,h*.71);
  },402);
  panel(g,0,5.419,3.636,14.71,1.18,0,(c,w,h)=>{
    c.fillStyle=bake?'#782834':'#10494a';c.fillRect(0,0,w,h);
    c.fillStyle='#f8e8c6';c.strokeStyle='#e4b679';c.lineWidth=2;c.strokeRect(5,4,w-10,h-8);
    c.font='bold 68px Georgia';c.textAlign='center';c.fillText(bake?'The Bakehouse':'Toy Railway',w/2,h*.72);
    for(const s of sides){
      const x=w/2+s*458;
      c.font='bold 21px Georgia';c.fillStyle='#edca93';
      c.fillText(bake?s<0?'PATISSERIE':'BOULANGERIE':s<0?'CLOCKWORK':'MINIATURES',x,h*.586);
      for(const v of sides)c.fillRect(x-103,h*.5+v*19,206,1.8);
    }
  },1280);
  finish(f,l);finish(pave);g.children.at(-1).userData.pavement=true;
  garland(g,bulbs,light,.86);
}

function shopWindow(park,entry){
  const {x,y,z,parlour:id}=entry;
  const frame=group(park,x,y,z+door),room=group(park,x,y+.07,z+door-halfDepth);
  room.scale.setScalar(scale);
  const slot=visitGroup(room,id,shops[id],0);
  const glass=new T.MeshBasicMaterial({color:0x9cc9d8,transparent:true,side:T.DoubleSide,depthWrite:false});
  glass.forceSinglePass=true;
  // Soft oblique highlights make even fully clear shop glass legible.
  const glints=new Figure(frame);
  for(const s of sides)for(const u of [2.07,2.47,5.17]){
    const x=s<0?-u-1.02:u,w=u===2.47?.056:.192;
    const a=[x,.672,.026],b=[x+w,.672,.026],c=[x+1.016,3.359,.026],d=[x+1.016+w,3.359,.026];
    glints.tri(cream,a,b,c);glints.tri(cream,b,c,d);
  }
  glints.finish().children.at(-1).material=new T.MeshBasicMaterial({color:0xe7f6fb,transparent:true,opacity:.12,depthWrite:false,side:T.DoubleSide});
  function pane(g,x,y,w,h,z){
    const n=new T.Mesh(new T.PlaneGeometry(w,h),glass);n.position.set(x,y,z);g.add(n);
  }
  const doors=sides.map(s=>{
    pane(frame,s*4.54,2.37,5.76,3.49,.018);
    const g=group(frame,s*.701,0,.071),f=new Figure(g),c=id==='bakery'?wine:petrol;
    pane(g,0,1.79,1.393,3.436,0);
    for(const k of sides)f.box(c,.673*k,1.77,0,.066,3.41,.078);
    for(const h of [.147,1.073,3.377])f.box(c,0,h,0,1.35,.121,.091);
    for(const k of sides)drum(f,brass,-s*.457,1.01,.085*k,.035,.549);
    f.finish();return g;
  });
  return {entry,room,slot,doors,glass,open:0,opacity:1,distance:Infinity};
}

// One continuous coordinate system. Only the fittings behind the windows
// stream. Even at the loading boundary the cat and the lens stay on the street.
export function streetShops(park,entries){
  const sites=entries.filter(e=>e.parlour).map(e=>shopWindow(park,e));
  const local=new T.Vector3(),empty=new T.Vector3(80,0,80);
  let clock=0,nearest;
  function locate(x,y,z){
    return sites.find(({room:{position:q}})=>abs(x-q.x)<7.99&&abs(z-q.z)<halfDepth+.76&&abs(y-q.y)<5.92);
  }
  function coords(s,p){return local.copy(p).sub(s.room.position).divideScalar(scale);}
  function update(dt,eye,cat){
    clock+=dt;
    const viewer=cat||eye;
    for(const s of sites){
      const {x,y,z}=s.entry;
      s.distance=hypot(viewer.x-x,viewer.z-(z+door),viewer.y-y);
      if(!nearest||s.distance<nearest.distance-1.74)nearest=s;
    }
    for(const s of sites){
      const {entry:e,slot,glass,doors,distance:d}=s;
      const inside=cat&&locate(cat.x,cat.y,cat.z)===s;
      const near=inside||d<(mobile?21:30)&&(!mobile||nearest===s);
      if(near){
        // On compact devices, hand over after the other window has misted.
        const ready=inside||d<8||!mobile||!sites.some(s0=>s0!==s&&s0.slot.current&&s0.opacity<.972);
        if(ready)slot.prepare(inside);
      }
      const tint=near&&slot.current?(inside?.067:.077+.923*smooth(d,9,mobile?19:26)):1;
      s.opacity=damp(s.opacity,tint,9.2,dt);glass.opacity=s.opacity>.996?1:s.opacity;
      if(!near&&(glass.opacity===1||d>36||mobile&&glass.opacity>=.972))slot.release();
      if(slot.current)slot.current.animate(clock,cat?coords(s,cat):empty);
      const arriving=cat&&abs(cat.y-e.y)<2.55&&abs(cat.x-e.x)<2.49&&abs(cat.z-e.z-door)<(cat.z<e.z+door?4.52:3.76);
      s.open=damp(s.open,arriving&&slot.current?1:0,12.6,dt);
      doors.forEach((g,i)=>g.position.x=sides[i]*(.701+1.403*s.open));
    }
  }
  function clear(x,z,y){
    const s=locate(x,y,z);if(!s)return;
    const q=s.room.position,u=(x-q.x)/scale,v=(z-q.z)/scale;
    if(v>9.55)return;
    if(v>7.28){
      if(abs(u)>1.149)return v>8.28?false:s.slot.current?.clear(u,Math.min(v,7.28))??false;
      return s.open>.63||v<8.41||v>9.42;
    }
    return s.slot.current?.clear(u,v)??false;
  }
  function floor(x,z,y){
    const s=locate(x,y,z);if(!s)return;
    const q=s.room.position,v=(z-q.z)/scale,u=(x-q.x)/scale;
    const pad=s.slot.current?.padZ;
    return q.y+(pad==null?0:.116*scale*(1-smooth(hypot(u,v-pad),.53,.93)));
  }
  function wall(x,y,z){
    const s=locate(x,y,z);if(!s)return;
    const q=s.room.position,u=(x-q.x)/scale,v=(z-q.z)/scale;
    return v>8.17?abs(u)>7.91||y>q.y+3.3:!s.slot.current?.sight(u,v);
  }
  function visit(p,id){
    const s=sites.find(s=>s.entry.parlour===id);if(!s)return;
    s.slot.prepare(true);s.opacity=s.glass.opacity=.07;s.open=1;
    p.copy(s.room.position);p.z+=6.12*scale;nearest=s;
  }
  function active(p){
    const s=locate(p.x,p.y,p.z);
    return s&&p.z<s.entry.z+door?s:null;
  }
  return {update,clear,floor,wall,visit,active,
    release(){
      for(const s of sites){
        s.slot.release();
        s.opacity=s.glass.opacity=1;s.open=0;
        s.doors.forEach((g,i)=>g.position.x=sides[i]*.701);
      }
      nearest=null;
    },
    // Tip the sightline up a little from the street, clear of the wordmark.
    fascia(p,bearing){
      if(!nearest)return 0;
      const {x,y,z}=nearest.entry,d=p.z-z-door;
      if(d<=0||d>13||abs(p.y-y)>1.7)return 0;
      return smooth(d,1,3.6)*(1-smooth(d,7,13))*(1-smooth(abs(p.x-x),5,10))*smooth(cos(bearing),.48,1);
    },
    title(p){const s=active(p);return s?.slot.current?.title(coords(s,p));},
    action(p,route){
      const s=active(p);if(!s?.slot.current)return false;
      if(!s.slot.current.action(coords(s,p)))route.follow(exitPath(s,coords(s,p)));
      return true;
    }
  };
}

// Follow walkable aisles back to the street, including the far side of the
// roundabout. Simplify the shortest grid path into straight visible legs.
function exitPath(s,p){
  const test=s.slot.current.clear,q=s.room.position;
  const start=[p.x,Math.min(7.27,p.z)],end=[0,6.26],queue=[start],back=new Map([[start,null]]),seen=new Set();
  function clear(a,b){
    const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.12);
    for(let i=1;i<=n;i++)if(!test(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;
    return true;
  }
  let points=[end];
  for(let i=0;i<queue.length&&i<1400;i++){
    const a=queue[i];
    if(clear(a,end)){
      const path=[];
      for(let u=a;u;u=back.get(u))path.unshift(u);
      path.push(end);points=[];
      for(let k=0;k<path.length-1;){
        let j=path.length-1;while(j>k+1&&!clear(path[k],path[j]))j--;
        points.push(path[j]);k=j;
      }
      break;
    }
    for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const b=[a[0]+dx*.45,a[1]+dz*.45],key=Math.round(b[0]*10)*1000+Math.round(b[1]*10);
      if(seen.has(key)||!test(...b))continue;
      seen.add(key);back.set(b,a);queue.push(b);
    }
  }
  return [...points,[0,11.8]].map(([x,z])=>[q.x+x*scale,q.z+z*scale]);
}
