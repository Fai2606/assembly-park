import {mealLook} from './food-attention.js';
import * as T from '../vendor/three.module.min.js';
import {Figure,group,finish,oval,drum,cream,navy,floorShade,PI,sides,tau} from './scenics.js?v=54';
import {penguin} from './penguin.js?v=73';

const {smootherstep:ease,clamp,lerp}=T.MathUtils;
const {sin,cos,atan2,hypot}=Math;
const brass=0xe3ac5c,ivory=0xfff9e8;
const beat=.62,first=1.93,clear=3.57,travel=5.67,faceAngle=1.13;
const grip=.236,back=.208,rim=.244;

// The waiter holds the ears of a small tray. Its china liner turns between
// bites, leaving the layers, berries and scoops at their original scale.
export function saucer(parent,name,color){
  const dish=group(parent),f=new Figure(dish);
  dish.name=name;
  drum(f,color,0,0,0,.196,.031,rim);
  drum(f,brass,0,.031,0,rim,.012,rim);
  for(const side of sides){
    f.rod(brass,[.093*side,.033,-back],[grip*side,.033,-back],.014,.018,10);
    f.rod(brass,[grip*side,.033,-back],[grip*side,.033,-.046],.018,.015,10);
    f.rod(brass,[grip*side,.033,-.046],[side*.221,.033,-.046],.015,.013,10);
  }
  finish(f);
  const china=group(dish),c=new Figure(china);
  china.name='Porcelain liner';
  drum(c,cream,0,.043,0,.218,.018,.234);
  drum(c,ivory,0,.061,0,.234,.008,.227);
  finish(c);
  return {dish,china};
}

// A hollow bell swings round a pin at the rear. A capped cylinder here
// would slice through the food every time the cover lifted.
export function cloche(parent,x,y,z,r,color,name,rise=0){
  const mount=new Figure(parent);
  for(const side of sides){
    mount.rod(brass,[x+.066*side,y+.026,z-r],[x+.112*side,y+.026,z-r],.038,.038,12);
  }
  finish(mount);
  const hinge=group(parent,x,y+.026,z-r),f=new Figure(hinge);
  hinge.name=name;
  const circle=(w,h)=>Array.from({length:28},(_,i)=>[w*sin(tau*i/28),h,r+w*cos(tau*i/28)]);
  let edge=circle(r,-.025);
  f.join(brass,circle(r-.024,-.025),edge);
  for(const [w,h,c] of [[r,.019+rise,brass],[r*.983,.038+rise,color],[r*.933,.096+rise,color],
    [r*.815,.162+rise,color],[r*.65,.218+rise,color],[r*.419,.261+rise,color],[r*.164,.287+rise,color],[.012,.289+rise,color]]){
    const next=circle(w,h);
    f.join(c,edge,next);edge=next;
  }
  drum(f,brass,0,.278+rise,r,.032,.064);
  oval(f,cream,0,.352+rise,r,.06,.047,.06);
  finish(f);
  return hinge;
}

// Three individual radial portions with closed cut faces. An exposed cut
// after a bite has the same cross section as the outside of the pastry.
export function wedge(f,color,bottom,top,r,variation=0){
  const edge=i=>{
    const a=(i/6-1)*(PI/3-.008),d=r*(1+variation*cos(a*6));
    return [sin(a)*d,cos(a)*d+.002];
  };
  const row=[[0,.002],...Array.from({length:13},(_,i)=>edge(i))];
  const lo=row.map(([x,z])=>[x,bottom,z]),hi=row.map(([x,z])=>[x,top,z]);
  for(let i=1;i<row.length-1;i++){
    f.tri(color,lo[0],lo[i+1],lo[i]);f.tri(color,hi[0],hi[i],hi[i+1]);
  }
  for(let i=0;i<row.length;i++){
    const j=(i+1)%row.length;
    f.tri(color,lo[i],hi[i],lo[j]);f.tri(color,hi[i],hi[j],lo[j]);
  }
}

// Bind only the low, disconnected islands of this particular usher (ankles,
// webs and claws). The torso reaches below the top of the ankle, so a height
// cutoff alone would tear the belly. Ignore the tail behind the legs.
function rollerSkates(base,body,coat,rest,restNormals,color){
  const {position:p,normal:n}=coat.attributes,index=coat.index.array;
  const mask=new Uint8Array(p.count);
  for(let i=0;i<p.count;i++)if(p.getY(i)<.06&&p.getZ(i)>-.112)mask[i]=1;
  let changed=true;
  while(changed){
    changed=false;
    for(let j=0;j<index.length;j+=3){
      const a=index[j],b=index[j+1],c=index[j+2],sum=mask[a]+mask[b]+mask[c];
      if(sum&&sum<3){mask[a]=mask[b]=mask[c]=1;changed=true;}
    }
  }
  const shoes=new Figure(base),tyre=.036,hub=.047,deck=.118;
  const size=body.scale.x;
  const pair=sides.map(side=>{
    const x=.112*side,first=shoes.xyz.length/3,web=[];
    for(let i=0;i<p.count;i++)if(mask[i]&&side*p.getX(i)>0)
      web.push([i,1-ease(p.getY(i),.087,.141)]);
    shoes.block(color,x,.104,.099,.201,.028,.362,.28);
    shoes.block(cream,x,.087,.099,.192,.006,.336,.25);
    const centres=[-.013,.21];
    for(const z of centres){
      shoes.block(navy,x,.068,z,.067,.045,.055);
      shoes.rod(navy,[x-.068,hub,z],[x+.068,hub,z],.013,.013,8);
    }
    const end=shoes.xyz.length/3;
    const axles=centres.map(z=>{
      const start=shoes.xyz.length/3;
      for(const s of sides){
        shoes.rod(navy,[x+.052*s,hub,z],[x+.085*s,hub,z],tyre,tyre,12);
        shoes.rod(brass,[x+.085*s,hub,z],[x+.092*s,hub,z],.024,.024,10);
        shoes.rod(color,[x+.092*s,hub+.012,z],[x+.094*s,hub+.012,z],.007,.007,7);
      }
      return {start,end:shoes.xyz.length/3,z};
    });
    return {side,x,web,first,end,axles,spin:0};
  });
  finish(shoes);
  const skates=base.children.at(-1);skates.name='Roller skates';
  const geo=skates.geometry,{position:sp,normal:sn}=geo.attributes;
  const neutral=sp.clone(),flat=sn.clone();
  sp.setUsage(T.DynamicDrawUsage);sn.setUsage(T.DynamicDrawUsage);
  geo.computeBoundingSphere();geo.boundingSphere.radius+=.21;
  coat.computeBoundingSphere();coat.boundingSphere.radius+=.15;
  const move=new T.Matrix4(),shift=new T.Matrix4(),pose=new T.Matrix4(),wheel=new T.Matrix4();
  const standing=new T.Matrix4().makeScale(size,size,size).setPosition(0,deck,0);
  const inv=new T.Matrix4(),foot=new T.Matrix4(),rotation=new T.Euler(0,0,0,'YXZ');
  const pt=new T.Vector3(),unit=new T.Vector3();
  function transform(from,to,m){
    for(let i=from;i<to;i++){
      pt.fromBufferAttribute(neutral,i).applyMatrix4(m);
      unit.fromBufferAttribute(flat,i).transformDirection(m);
      sp.setXYZ(i,pt.x,pt.y,pt.z);sn.setXYZ(i,unit.x,unit.y,unit.z);
    }
  }
  let x=base.position.x,z=base.position.z,yaw=0,phase=0,rolling=false,tilt=null;
  return function glide(progress){
    const angle=base.rotation.y,dx=base.position.x-x,dz=base.position.z-z,da=angle-yaw;
    x=base.position.x;z=base.position.z;yaw=angle;
    const distance=hypot(dx,dz,.134*da);
    // Short outward stroke with a level weight-bearing skate. Lift only
    // during recovery. Ease to a parallel stop at both ends of each leg.
    const push=Math.sqrt(Math.max(0,4*progress*(1-progress)));
    if(push)phase=(phase+distance*tau/1.63)%tau;
    else phase=0;
    const redraw=rolling||push>0;
    if(!redraw&&tilt!==null&&Math.abs(tilt-body.rotation.x)<.001)return;
    tilt=body.rotation.x;
    body.updateMatrix();
    inv.copy(body.matrix).invert();
    rolling=push>0;
    for(const skate of pair){
      const {side,x:u}=skate,reach=side*sin(phase);
      const air=push*ease(side*cos(phase),.06,.975),out=push*(1-reach)*.5;
      const turn=side*(.235*out+.049*push);
      pose.makeRotationFromEuler(rotation.set(-.105*air,turn,side*.088*air,'YXZ'));
      pose.setPosition(u+side*(.102*out+.014*push),hub+.053*air,.054+.109*reach*push);
      pose.multiply(shift.makeTranslation(-u,-hub,-.054));
      // Compute the web in torso space, cancelling its forward bow. The
      // upper ankle stays in the feathers while the sole stays on its shoe.
      foot.multiplyMatrices(inv,pose).multiply(standing);
      for(const [i,weight] of skate.web){
        pt.fromBufferAttribute(rest,i).applyMatrix4(foot).lerp(unit.fromBufferAttribute(rest,i),1-weight);
        p.setXYZ(i,pt.x,pt.y,pt.z);
        pt.fromBufferAttribute(restNormals,i).transformDirection(foot).lerp(unit.fromBufferAttribute(restNormals,i),1-weight).normalize();
        n.setXYZ(i,pt.x,pt.y,pt.z);
      }
      if(!redraw)continue;
      // Project travel onto the rolling axis, including the different paths
      // of the inside and outside wheels. Reverse the hubs when backing out.
      const bearing=angle+turn-da*.5;
      skate.spin=(skate.spin+(dx*sin(bearing)+dz*cos(bearing)-da*u)/tyre)%tau;
      transform(skate.first,skate.end,pose);
      for(const a of skate.axles){
        move.makeRotationX(skate.spin).setPosition(0,hub,a.z).multiply(shift.makeTranslation(0,-hub,-a.z));
        transform(a.start,a.end,wheel.multiplyMatrices(pose,move));
      }
    }
    p.needsUpdate=n.needsUpdate=true;
    if(redraw)sp.needsUpdate=sn.needsUpdate=true;
  };
}

// The roller skates and colour trim belong to this visit only. The same
// emperor, flipper pivots, eyes, cap and bow tie are used elsewhere in Park.
function attendant(room,color,[x,z]){
  const base=group(room,x,0,z);
  base.name='Penguin waiter';
  const size=.927,sole=.103,body=group(base,0,sole,0);
  body.scale.setScalar(size);
  penguin(body);
  const coat=body.children.find(o=>o.isMesh).geometry;
  const plumage=coat.attributes.color;
  const tint=new T.Color(color);
  for(let i=0;i<plumage.count;i++){
    if(plumage.getX(i)>.28&&plumage.getY(i)<.036&&plumage.getZ(i)<.09)
      plumage.setXYZ(i,tint.r,tint.g,tint.b);
  }
  // A local pose key lets the usher follow the plate with its eyes. The
  // hat and bill turn with the skull, fading the bend out at the bib.
  const {position:p,normal:n}=coat.attributes;
  const resting=p.clone(),normals=n.clone();
  p.setUsage(T.DynamicDrawUsage);n.setUsage(T.DynamicDrawUsage);
  const crown=[];
  for(let i=0;i<p.count;i++)if(p.getY(i)>1.16)crown.push(i);
  let lastAngle=0;
  function nod(angle){
    if(Math.abs(lastAngle-angle)<.0004)return;
    for(const i of crown){
      const y=resting.getY(i)-1.16,z=resting.getZ(i)-.039;
      const a=angle*ease(y,.01,.22),s=sin(a),c=cos(a);
      p.setY(i,1.16+y*c-z*s);p.setZ(i,.039+z*c+y*s);
      n.setY(i,normals.getY(i)*c-normals.getZ(i)*s);
      n.setZ(i,normals.getY(i)*s+normals.getZ(i)*c);
    }
    lastAngle=angle;
    p.needsUpdate=n.needsUpdate=true;
  }
  const glide=rollerSkates(base,body,coat,resting,normals,color);
  floorShade(base,.025,[[0,.046,.404,.493,.35]]);
  const wings=body.children.filter(o=>o.name==='Flipper');
  // Pivot each paddle from the shoulder. Solve the horizontal reach
  // from the tray height, keeping both tips on the handles through the bow.
  const length=size*hypot(.768,.239),curve=atan2(.239,.768);
  const dx=grip-.197*size;
  const undoTilt=new T.Quaternion(),axis=new T.Vector3(1,0,0);
  function position(h,tilt,hold){
    body.rotation.x=tilt;
    const shoulderY=sole+size*(.988*cos(tilt)-.016*sin(tilt));
    const shoulderZ=size*(.988*sin(tilt)+.016*cos(tilt));
    const dy=h+.033-shoulderY;
    const dz=Math.sqrt(Math.max(0,length*length-dy*dy-dx*dx));
    const pitch=curve+atan2(hypot(dx,dz),-dy);
    undoTilt.setFromAxisAngle(axis,-tilt);
    for(const wing of wings){
      const side=Math.sign(wing.position.x);
      wing.rotation.set(lerp(.13,-pitch,hold),
        side*atan2(dx,dz)*hold,side*(.276*(1-hold)+.284*sin(PI*hold)),'YXZ');
      wing.quaternion.premultiply(undoTilt);
    }
    return shoulderZ+dz+back;
  }
  return {base,position,nod,glide,x,z};
}

function lap(room){
  const tongue=group(room),lick=new Figure(tongue);
  tongue.name='Lapping';
  let prev;
  for(const [u,width,bend] of [[0,.015,0],[.26,.021,.009],[.51,.022,.012],[.68,.02,.011],
      [.79,.018,.008],[.89,.016,.005],[.96,.011,.001],[1,0,0]]){
    const ring=Array.from({length:10},(_,i)=>[width*cos(i*PI/5),bend+width*.34*sin(i*PI/5),u]);
    if(prev)lick.join(0xe68a89,prev,ring);
    prev=ring;
  }
  finish(lick);
  tongue.visible=false;
  // The tip curls down inside a cup. Use the same arc on the way out
  // so it crosses above the rim even while only partially extended.
  const pos=tongue.children[0].geometry.attributes.position,original=pos.clone();
  const across=new T.Vector3(),up=new T.Vector3();
  pos.setUsage(T.DynamicDrawUsage);
  tongue.matrixAutoUpdate=false;
  function reach(lip,delta,lateral,unit,fraction,cup){
    delta.x*=fraction;delta.z*=fraction;
    delta.y*=cup?fraction**6:fraction;
    if(cup){
      for(let i=0;i<pos.count;i++){
        const u=pos.getZ(i);
        pos.setY(i,original.getY(i)+delta.y*(u**6-u)/unit);
      }
      pos.needsUpdate=true;
    }
    tongue.matrix.makeBasis(across.copy(lateral).multiplyScalar(unit),up.set(0,unit,0),delta).setPosition(lip);
    tongue.matrixWorldNeedsUpdate=true;
    tongue.visible=true;
  }
  return {tongue,reach};
}

// One clock covers the handoff and the diner's pose. The shop's own
// preparation animation waits at the pickup point until the tray is back.
export function tableService(room,{dish,china,ready,home,color,portion,focus,topY=0,rotate=true}){
  const watch=mealLook();
  const waiter=attendant(room,color,home),bird=waiter.base,{tongue,reach}=lap(room);
  const target=new T.Vector3(),forward=new T.Vector3(-sin(faceAngle),0,-cos(faceAngle));
  const delta=new T.Vector3(),headFrame=new T.Matrix4();
  const lateral=new T.Vector3(forward.z,0,-forward.x);
  const bite={edge:0,depth:0};
  let age=Infinity,guest=null,stopped=false,nibbles=0,turn=0;
  let pickup=0,withdraw=0;
  function serve(t,time){
    const take=ease(t,-.86,-.02)*(1-ease(t,5.04,travel));
    const hold=ease(t,-.52,0)*(1-ease(t,5.02,5.45));
    const go=ease(t,.11,1.68)*(1-ease(t,clear,4.95));
    const lift=ease(t,0,.285)*(1-ease(t,4.79,5.02));
    const lower=ease(go,.216,.988);
    const arc=sin(PI*go);
    const bow=.087*lower+.027*arc+(1-take)*(.012+.017*sin(time*2.14));
    waiter.nod(.322*lower+.126*arc+.069*sin(time*1.79)*(1-take)+.091*ease(t,3.29,3.62)*(1-ease(t,3.62,4.12)));
    const yaw=lerp(2.517,faceAngle,ease(go,.01,.9))-.245*arc;
    const height=lerp(dish.position.y+.063*lift,target.y,lower);
    const reach=waiter.position(height,bow,hold);
    if(go||lift){
      dish.position.y=height;
      dish.position.x=lerp(dish.position.x,target.x,go)-.371*arc;
      dish.position.z=lerp(dish.position.z,target.z,go)+.115*arc;
    }
    // No transforms on the dish while it belongs to the shop's counter.
    // All four counters present their handles in the same direction.
    dish.rotation.y=yaw;
    bird.rotation.y=lerp(.83+.046*sin(time*1.39),yaw,take);
    // Raise the flippers in open space before rolling the last few
    // centimetres up to the platter. Retrace this after setting it down.
    const roomForWings=sin(PI*hold**2);
    bird.position.x=lerp(waiter.x,dish.position.x-reach*sin(yaw),take)-.234*roomForWings;
    bird.position.z=lerp(waiter.z,dish.position.z-reach*cos(yaw),take)+.363*roomForWings;
    waiter.glide(take<1?take:go);
    bird.userData.holding=hold===1;
  }
  function cancel(){
    if(stopped||age>=travel)return;
    tongue.visible=false;
    stopped=true;withdraw=age;pickup=clamp(age,-.86,1.68);
  }
  return {
    cancel,extra:travel,
    get busy(){return !stopped&&age<4.56;},
    get sitting(){return age+ready>.365;},
    blocks(x,z){return hypot(x-bird.position.x,z-bird.position.z)<.611;},
    start(){
      age=-ready;guest=null;stopped=false;nibbles=turn=0;
      pickup=withdraw=0;watch.reset();
    },
    clock(elapsed){
      if(!Number.isFinite(age))return elapsed;
      age=elapsed-ready;
      return elapsed-clamp(age,0,travel);
    },
    present(cat,p,padZ,angle,time){
      const t=age;
      tongue.visible=false;
      if(t>=travel){guest=null;stopped=false;}
      if(!guest&&!stopped&&t<travel){
        if(cat&&hypot(p.x,p.z-padZ)<1.51)guest=cat;
        else stopped=true;
      }
      // A scene or coat change aborts service. Never apply a pose to a
      // different visitor, even if the next cat is still at this counter.
      if(guest&&(!cat||cat!==guest||hypot(p.x,p.z-padZ)>1.56))cancel();
      let dip=0;
      const eating=guest&&!stopped&&t<4.56;
      if(eating){
        const face=ease(t+ready,.07,.67)*(1-ease(t,4.02,4.54));
        const root=cat.root.parent;
        const yaw=PI+angle+lerp(.279,faceAngle,ease(t,-.26,1.33))-root.rotation.y;
        root.rotation.y+=atan2(sin(yaw),cos(yaw))*face;
        let turns=0;
        for(let i=0;i<3;i++){
          const u=t-first-i*beat;
          dip+=ease(u,-.205,-.01)*(1-ease(u,.104,.312));
          if(u>=.099)nibbles=i+ease(u,.099,.223);
          if(i<2)turns+=ease(u,.192,.427);
        }
        turn=turns;
        const pose=ease(t,.78,1.61)*(1-ease(t,3.44,3.92));
        const {head}=cat;
        head.rotation.x=lerp(head.rotation.x,-.112+.038*sin(time*2.2),face);
        head.rotation.x=lerp(head.rotation.x,.136+.247*dip,pose);
        head.rotation.y*=1-face;
        head.rotation.z*=1-face;
        if(dip>.001)cat.lids(-.96*dip);
        room.updateWorldMatrix(true,false);head.updateWorldMatrix(true,false);
        headFrame.copy(room.matrixWorld).invert().multiply(head.matrixWorld);
      }
      china.rotation.y=rotate?-tau/3*turn:0;
      const top=portion(nibbles,bite);
      if(eating&&t>-.99){
        const unit=delta.setFromMatrixColumn(headFrame,2).length();
        target.setFromMatrixPosition(headFrame).addScaledVector(forward,.17*unit+rim);
        target.y-=.223*unit+top;
        if(dip>.53){
          tongue.position.set(0,-.118,.244).applyMatrix4(headFrame);
          delta.copy(target).addScaledVector(forward,-bite.edge);
          delta.y+=top-bite.depth;
          delta.sub(tongue.position);
          reach(tongue.position,delta,lateral,unit,ease(dip,.53,.978),bite.depth>0);
        }
      }
      // If the tray is already on its way back, let it finish its return.
      serve(stopped&&withdraw<clear?(guest?pickup-(t-withdraw)*1.64:Infinity):t,time);
      if(eating&&t<1.61)watch.follow(cat,focus?.(),topY,t,time);
    }
  };
}
