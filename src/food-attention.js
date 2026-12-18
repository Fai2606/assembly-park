import * as T from '../vendor/three.module.min.js';
import {orchard} from './bird-life.js';

// Baked props have no movable nodes of their own. Register one or two
// points on the edible surface as its owner builds the geometry.
const samples=new WeakMap();
export function displayFood(owner,x,y,z,margin=.6,moving=false){
  let group=samples.get(owner);
  if(!group)samples.set(owner,group=[]);
  group.push({local:new T.Vector3(x,y,z),margin,moving});
}
// A greenhouse bed instances the same cactus mesh several times.
export function instanceFood(source,batch,matrix){
  for(const {local} of samples.get(source)??[]){
    const p=local.clone().applyMatrix4(matrix);
    displayFood(batch,p.x,p.y,p.z,1.35);
  }
}
const {abs,atan2,hypot}=Math;
export function foodFinder(scene,terrain,dairy){
  const displays=new WeakMap(),fruit=orchard(scene);
  const tree=scene.getObjectByName('Orchard spheres'),garden=terrain.greenhouse;
  const pears=[];
  for(const g of scene.getObjectByName('Parade scenery')?.children??[]){
    for(const {local,margin} of samples.get(g)??[]){
      pears.push({food:true,g,margin,point:g.localToWorld(local.clone())});
    }
  }
  const homes=terrain.shops.filter(s=>s.tent?.home);
  const club=terrain.towers?.find(t=>t.party),cinema=terrain.towers?.find(t=>t.cinema);
  const serving={food:true,fresh:true,y:0,margin:.16},berry={food:true,g:tree,margin:.22};
  let pause=0,scan=0,restMilk=0;
  function index(root,room,shop){
    let list=displays.get(root);
    if(!list){
      list=[];
      root.traverse(g=>{
        for(const {local,margin,moving} of samples.get(g)??[]){
          list.push({food:true,g,root,room,shop:!!shop,margin,local:moving?local:null,point:g.localToWorld(local.clone())});
        }
      });
      displays.set(root,list);
    }
    return list;
  }
  function place(p,shop){
    if(shop)return shop.slot.root;
    if(garden?.inside(p)&&p.y<garden.upper-1)return garden.refreshments;
    if(club?.privateVisit&&club.inside(p))return club.refreshments;
    if(cinema&&abs(cinema.lower-p.y)<2&&cinema.floor(p.x,p.z,p.y)!=null)return cinema.refreshments;
    for(const s of homes){
      if(abs(p.y-s.y)<3&&(s.x-p.x)**2+(s.z-p.z)**2<(s.tent.radius-.18)**2)
        return s.tent.home.refreshments;
    }
  }
  function wall(item,x,y,z){
    if(item.fresh)return dairy.wall(x,z,y,true);
    if(item.root&&item.root===garden?.refreshments)return garden.wall(x,y,z);
    if(item.root&&item.root===club?.refreshments)return club.roomWall(x,y,z);
    if(item.root&&item.root===cinema?.refreshments)return cinema.foyerWall(x,y,z);
    if(item.root)return item.room?.hit(x,y,z,.058,true);
    return terrain.cameraBlocked?.(x,y,z,.078,false,true);
  }
  function pick(dt,p,shop,eye,sx,cz,current,sight){
    pause-=dt;scan-=dt;restMilk-=dt;
    // New milk may interrupt an existing fixation even between the
    // slower checks of stationary displays and the orchard grid.
    const milk=dairy?.food;
    if(!milk)restMilk=0;
    if(restMilk>0)return null;
    if(current?.fresh&&milk&&serving.g===milk&&milk.visible&&milk.parent)return current;
    if(!milk&&(pause>0||dairy?.inside))return null;
    const held=current?.food&&!current.fresh&&current.g.parent&&current.g.visible&&
      (shop?current.root===shop.slot.root:!current.shop);
    if(!milk&&scan>0)return held?current:null;
    scan=.162;
    const root=milk?null:place(p,shop);
    if(!milk&&held&&current.root===root&&(!root||root.parent))return current;
    let best,other,score=Infinity,next=Infinity;
    function consider(item,point){
      const x=point.x-eye.x,z=point.z-eye.z,d=hypot(x,z),h=point.y-eye.y;
      if(d<.35||d>(item.fresh?12:6.8)||abs(h)>5.4||h>d*1.5)return;
      const dot=(x*sx+z*cz)/d;
      if(dot<(item.fresh?-.12:.24))return;
      const s=d+2.2*(1-dot)+.18*abs(h);
      if(s<score){other=best;next=score;best=item;score=s;}
      else if(s<next){other=item;next=s;}
    }
    if(milk){
      serving.g=milk;
      consider(serving,milk.getWorldPosition(location));
    }else if(root){
      const home=homes.find(s=>s.tent.home.refreshments===root)?.tent.home;
      for(const item of index(root,home,shop)){
        if(item.local)item.g.localToWorld(item.point.copy(item.local));
        consider(item,item.point);
      }
    }else if(!shop){
      for(const item of pears)consider(item,item.point);
      const point=tree?.visible&&fruit(eye,v=>atan2((v.x-eye.x)*cz-(v.z-eye.z)*sx,(v.x-eye.x)*sx+(v.z-eye.z)*cz));
      if(point){berry.point=point;consider(berry,point);}
    }
    if(best&&sight(best,shop))return best;
    if(other&&sight(other,shop))return other;
    return null;
  }
  const location=new T.Vector3();
  return {pick,wall,reset(){pause=scan=restMilk=0;},rest(target){if(target.fresh)restMilk=1.7;else pause=2.8;}};
}

// Counter service already owns the body, paws and bite pose. Track the
// visible portion after the waiter moves it, returning control before
// the tongue and saucer solve their first point of contact.
export function mealLook(){
  const {damp,clamp,smoothstep,lerp}=T.MathUtils;
  const aim=new T.Vector3();
  let last,yaw,pitch,weight,x,y;
  return {
    reset(){last=null;weight=x=y=0;},
    follow(cat,node,top,t,time){
      const {head}=cat;
      if(!node||!node.visible){last=null;weight=0;return;}
      const dt=last==null?1/60:clamp(t-last,0,.1);
      if(last==null){yaw=head.rotation.y;pitch=head.rotation.x;x=y=0;}
      last=t;
      node.localToWorld(aim.set(0,top,0));
      head.parent.worldToLocal(aim).sub(head.position);
      const a=atan2(aim.x,aim.z),b=atan2(aim.y,hypot(aim.x,aim.z));
      x=damp(x,.19*Math.tanh(4.4*(a-yaw)+1.15*Math.sin(a)),35,dt);
      y=damp(y,.165*Math.tanh(3.15*(b+pitch)+.9*Math.sin(b)),19,dt);
      yaw=damp(yaw,clamp(a,-1.21,1.21),10,dt);
      pitch=damp(pitch,clamp(-.88*b,-.69,.34),9,dt);
      weight=damp(weight,1,16,dt);
      const eyes=weight*(1-smoothstep(t,1.36,1.61)),turn=eyes*smoothstep(weight,.4,.92)*(1-smoothstep(t,1.02,1.57));
      head.rotation.y=lerp(head.rotation.y,yaw,turn);
      head.rotation.x=lerp(head.rotation.x,pitch,turn);
      cat.blink(time,eyes,x*eyes,y*eyes);
    }
  };
}
