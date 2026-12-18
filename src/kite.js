import * as T from '../vendor/three.module.min.js';
import { catLeap } from './footfalls.js?v=61';
import { Figure } from './menagerie.js?v=54';
import { garland } from './nightlights.js?v=54';
import { treeSpiral } from './track.js?v=13';
import { lawn,outsideDeck } from './land.js?v=43.6';

const {sin,cos,PI}=Math;
const {lerp,smoothstep,smootherstep}=T.MathUtils;
const red=0xd31e3b,blue=0x174077,cream=0xfff8df,gold=0xffcb47,ink=0x142440;
const {x:cx,z:cz}=treeSpiral;
const quad=(f,c,a,b,d,e)=>{f.tri(c,a,b,d);f.tri(c,a,d,e);};
function star(f,c,x,y,z,r){
  const at=i=>[x+r*sin(i*PI/4)*(i%2?.32:.82),y+r*cos(i*PI/4)*(i%2?.32:1),z];
  for(let i=0;i<8;i++)f.tri(c,[x,y,z],at(i),at(i+1));
}
const axisZ=-2.08,upperY=29.4,exitTilt=Math.atan2(22,43.5);
const trunkRadius=y=>8.2-.063*y;
function springToy(room,y,upper,dynamic){
  const tube=new T.Group();
  tube.name=upper?'Sky catcher':'Star launcher';
  room.add(tube);tube.position.set(0,y,axisZ);tube.rotation.x=upper?PI:0;
  dynamic.add(tube);
  const f=new Figure(tube);
  const ring=(c,y,h,r,u=r)=>f.rod(c,[0,y,0],[0,y+h,0],r,u,32);
  ring(blue,-.76,1.31,.63,.88);
  ring(gold,-.81,.24,.67,.74);
  const at=(i,y,r)=>[r*sin(i*PI/8),y,r*cos(i*PI/8)];
  for(let i=0;i<16;i++){
    quad(f,i%2?red:cream,at(i,.54,.88),at(i+1,.54,.88),at(i+1,2.6,1.04),at(i,2.6,1.04));
    // Hollow rolled rim so the cat can actually disappear into the prop.
    for(const [color,a,r,b,s] of [[blue,2.47,1.06,3,1.12],[gold,3,1.18,3.21,1.18],
      [gold,3.21,1.18,3.21,1.005],[ink,3.21,1.005,2.47,.87]]){
      quad(f,color,at(i,a,r),at(i+1,a,r),at(i+1,b,s),at(i,b,s));
    }
  }
  ring(gold,.46,.14,.93);ring(gold,2.36,.13,1.08);
  ring(ink,2.49,.014,.89);
  f.finish();
  if(upper)tube.children[0].userData.airborne=true;
  const stage=new Figure(room);
  if(!upper){
    stage.rod(blue,[0,0,-2],[0,.17,-2],2.39,2.32,36);
    stage.rod(gold,[0,.17,-2],[0,.23,-2],2.31,2.27,36);
    stage.rod(red,[0,.23,-2],[0,.3,-2],2.26,2.23,36);
    stage.rod(blue,[0,.85,-1.39],[0,1.39,-1.39],.61,.51,16);
    stage.rod(blue,[0,1.57,-1.11],[0,1.57,-.81],.64,.6,24);
    star(stage,gold,0,1.57,-.802,.48);
  }
  for(const side of [-1,1]){
    const axle=(u,r,h,c)=>stage.rod(c,[u*side,y,axisZ],[(u+h)*side,y,axisZ],r,r,20);
    axle(.71,.96,.44,blue);axle(.87,1,.24,gold);axle(1.15,.77,.032,red);
    for(let i=0;i<8;i++)stage.rod(cream,[1.2*side,y,axisZ],[1.2*side,y+.7*cos(i*PI/4),axisZ+.7*sin(i*PI/4)],.054);
    axle(1.18,.26,.15,gold);
    if(upper){
      for(const h of [-2.4,2.4]){
        // End both braces in the same mounting point inside the tapered trunk.
        const reach=(trunkRadius(y+h)-.31)/Math.hypot(4,5);
        const mount=[side*4*reach,y+h,-5*reach];
        stage.rod(blue,[side*1.08,y,axisZ],mount,.149,.25,12);
        // Seat the bracket flush against one of the 32 inner wall facets.
        const a=3.5*PI/16;
        const edge=(u,v)=>{
          const r=trunkRadius(y+h+v)*cos(PI/32);
          return [side*(r*sin(a)+u*cos(a)),y+h+v,-r*cos(a)+u*sin(a)];
        };
        stage.join(blue,[edge(-.32,-.32),edge(-.32,.32),edge(.32,.32),edge(.32,-.32)],
          [[-.22,-.22],[-.22,.22],[.22,.22],[.22,-.22]].map(([u,v])=>
            [mount[0]+side*u*cos(a),mount[1]+v,mount[2]+u*sin(a)]));
        stage.rod(gold,[side*1.08,y+.69*Math.sign(h),axisZ],mount,.063,.078,8);
      }
    }
  }
  stage.finish();
  return tube;
}

// Cut both portals out of the same wall. Stitch the upper ring to the
// existing irregular trunk so the hollow stays open for the vertical ride.
export function hollow(tree,trunk,dynamic){
  const room=new T.Group();room.name='The shooting star';
  room.position.y=lawn-tree.position.y;tree.add(room);
  const geo=trunk.geometry,rows=12;
  geo.setIndex(Array.from(geo.index.array.slice(rows*12*6)));
  const cap=Array.from({length:12},(_,i)=>{
    const v=new T.Vector3().fromBufferAttribute(geo.attributes.position,rows*13+i);
    v.y-=room.position.y;return v.toArray();
  });
  const angle=([x,,z])=>(Math.atan2(x,z)+PI*2)% (PI*2);
  cap.sort((a,b)=>angle(a)-angle(b));
  if(angle(cap[0])>2*PI-angle(cap[11]))cap.unshift(cap.pop());
  const f=new Figure(room),bark=0x984a3a;
  const radius=trunkRadius;
  const rim=(i,y)=>[radius(y)*sin(i*PI/16),y,radius(y)*cos(i*PI/16)];
  const front=(t,y,b=0)=>[t*rim(1,y)[0],y,rim(1,y)[2]+b];
  const sill=36,lintel=46,bulbs=[];
  let j=0;
  for(let i=0;i<32;i++){
    const next=Math.round((i+1)*12/32);
    const a=rim(i,lintel),b=rim(i+1,lintel);
    const c=i%4===2?0x934334:bark;
    if(i&&i!==31)quad(f,c,rim(i,-.53),rim(i+1,-.53),rim(i+1,6.3),rim(i,6.3));
    quad(f,c,rim(i,6.3),rim(i+1,6.3),rim(i+1,sill),rim(i,sill));
    if(i>=2&&i<30)quad(f,c,rim(i,sill),rim(i+1,sill),b,a);
    f.tri(bark,a,b,cap[j%12]);
    if(next>j)f.tri(bark,b,cap[next%12],cap[j%12]);
    j=next;
  }
  for(const side of [-2,2]){
    for(let i=0;i<12;i++){
      const at=k=>rim(side,lerp(sill,lintel,k/12));
      f.rod(i%2?cream:red,at(i),at(i+1),.14,.14,10);
      if(i%2===1)bulbs.push(at(i));
    }
  }
  for(const y of [sill,lintel]){
    for(let i=-2;i<2;i++)f.rod(gold,rim(i,y),rim(i+1,y),.13);
  }
  const arch=[[-.76,-.53],...Array.from({length:21},(_,i)=>[-.76*cos(i*PI/20),1.28+1.16*sin(i*PI/20)]),[.76,-.53]];
  for(let i=0;i<arch.length-1;i++){
    const [t,y]=arch[i],[u,v]=arch[i+1];
    const a=front(t,y),b=front(u,v);
    if(t!==u)quad(f,bark,a,b,front(u,6.3),front(t,6.3));
    quad(f,0x532e32,a,b,front(u,v,-.57),front(t,y,-.57));
    f.rod(i%2?red:cream,a,b,.12,.12,8);
    if(i%2){
      f.rod(gold,front(t,y,.104),front(t,y,.155),.069,.057,9);
      bulbs.push(front(t,y,.16));
    }
  }
  for(const s of [-1,1]){
    quad(f,bark,front(s,-.53),front(.76*s,-.53),front(.76*s,6.3),front(s,6.3));
  }
  f.rod(blue,[0,3.34,7.7],[0,3.34,7.95],.73,.72,24);
  star(f,gold,0,3.34,7.96,.56);
  f.finish();
  const decor=new Figure(room);
  decor.rod(ink,[0,46.24,0],[0,46.35,0],5.35,5.35,32);
  for(const y of [9,15,21,33]){
    const hoop=i=>[(radius(y)-.33)*sin(i*PI/16),y,(radius(y)-.33)*cos(i*PI/16)];
    for(let i=0;i<32;i++){
      const a=hoop(i),b=hoop(i+1),tip=hoop(i+.5);
      tip[1]-=1.24;
      decor.rod(gold,a,b,.064);
      decor.tri(i%2?cream:red,a,b,tip);
      if(i%2===0)bulbs.push(a);
    }
  }
  decor.rod(blue,[0,-.25,0],[0,.023,0],8,8,32);
  for(let i=0;i<32;i++){
    const pt=(j,r,y)=>[r*sin(j*PI/16),y,r*cos(j*PI/16)];
    const c=i%2?red:cream;
    quad(decor,c,pt(i,4.9,.034),pt(i+1,4.9,.034),pt(i+1,6.82,.034),pt(i,6.82,.034));
    if(i<2||i>29)continue;
    const a=pt(i,7,5.29),b=pt(i+1,7,5.29);
    decor.rod(gold,a,b,.05);
    decor.tri(c,a,b,pt(i+.5,6.91,4.41));
    bulbs.push(a);
    if(i%2===0){
      const [x,y,z]=pt(i,6.86,2.31+.67*sin(i*4));
      decor.rod(gold,a,[x,y+.33,z],.023);
      star(decor,cream,x,y,z,.43);
    }
  }
  decor.rod(gold,[0,.023,2.59],[0,.048,2.59],1.45,1.41,32);
  decor.rod(red,[0,.048,2.59],[0,.066,2.59],1.29,1.29,32);
  for(let i=0;i<3;i++){
    const z=2.18+i*.49;
    for(const s of [-1,1])decor.rod(cream,[0,.091,z-.19],[s*.47,.091,z+.075],.071);
  }
  decor.finish().children.at(-1).userData.pavement=true;
  garland(room,bulbs,0xffe19b,.88);
  const lower=springToy(room,1.26,false,dynamic);
  const upper=springToy(room,upperY,true,dynamic);
  return {lower,upper};
}

function circusKite(root){
  const sail=new T.Group();sail.name='Scalloped circus kite';root.add(sail);
  const f=new Figure(sail);
  // Curved ribs with a scalloped, gold-edged hem.
  function panel(i,t){
    const u=i/24,v=Math.abs(u),billow=sin(i*PI/6)**2;
    return [u*(.94+1.58*t),2.3+.42*(1-u*u)+.24*sin(t*PI)+.086*billow-.24*v*t,
      1.08-.72*v-1.81*t-.51*t*v];
  }
  for(let i=-24;i<24;i++){
    for(let j=0;j<6;j++){
      const a=panel(i,j/6),b=panel(i+1,j/6),c=panel(i+1,(j+1)/6),d=panel(i,(j+1)/6);
      quad(f,Math.floor(i/6)%2?red:cream,a,b,c,d);
      if(i%6===0||i===23)f.rod(gold,a,d,.014,.014,5);
    }
    const hem=j=>{const [x,y,z]=panel(j,1);return [x,y-.27-.163*sin(j*PI/6)**2,z-.04];};
    const a=panel(i,1),b=panel(i+1,1);
    quad(f,Math.floor(i/6)%2?red:cream,a,b,hem(i+1),hem(i));
    f.rod(gold,a,b,.023,.023,5);
    f.rod(gold,hem(i),hem(i+1),.022,.022,5);
  }
  const ribbons=[];
  for(const s of [-1,1]){
    for(const j of [0,1])f.rod(cream,[s*.14,.55,j?-.18:.25],panel(s*18,j),.019,.019,6);
    f.rod(gold,panel(s*24,1),panel(s*24,0),.027);
    const tail=new T.Group();sail.add(tail);tail.position.set(...panel(s*24,1));
    const band=new Figure(tail);
    for(let i=0;i<7;i++){
      const at=(j,d)=>[s*j*.036+d*.079,-.115*j,-.19*j+.028*sin(j)];
      quad(band,i===2||i===5?cream:red,at(i,-1),at(i,1),at(i+1,1),at(i+1,-1));
    }
    band.finish();ribbons.push(tail);
  }
  f.finish();sail.visible=false;
  return {sail,ribbons};
}

export function kiteRide(root,terrain){
  const {sail,ribbons}=circusKite(root),p=root.position;
  const {lower,upper}=terrain.launchers;
  const from=new T.Vector3(),eye=from.clone(),focus=from.clone(),behind=from.clone();
  const ray=new T.Raycaster(),toy=new T.Sphere(new T.Vector3(cx,lawn+2.37,cz-1.18),2.17);
  const fire=1.02,caught=1.99,shoot=3.24,duration=12,settle=shoot+duration;
  let elapsed=-1,heading=0,steering=0,orbit=0,tilt=0,course=0;
  const {clamp,damp}=T.MathUtils;
  function reset(){
    elapsed=-1;sail.visible=false;
    lower.scale.y=upper.scale.y=1;
    upper.rotation.x=PI;
  }
  // Clear the launch window first. The sail then banks into a new course
  // and holds that heading when released. The camera has its own orbit.
  const contact=new T.Vector3();
  function airborne(t,dt,turn){
    const free=smoothstep(t,1.22,1.75),u=clamp((t-2)/(duration-2),0,1);
    const flare=smoothstep(u,.89,1);
    const h=t<=2?upperY+43.5*t-5.55*t*t:
      (1-u)**2*(94.2*(1+2*u)+21.3*(duration-2)*u*Math.exp(-7*u));
    const start=Math.max(0,t-dt);
    if(t<=1.22)p.set(cx,lawn+h,cz+axisZ+22*t);
    else{
      const span=t-Math.max(1.22,start);
      if(start<1.22)p.set(cx,lawn+h,cz+axisZ+22*1.22);
      steering=damp(steering,turn*free*(1-flare),12,span);
      course+=steering*1.68*span;
      const speed=6.1+15.9*Math.exp(-Math.max(0,t-2)*1.25);
      const distance=speed*(1-flare)*span;
      // A branch can interrupt the descent. Bound the catch-up speed
      // and collision work even if we spend several frames above it.
      const deltaY=Math.max(-18*span,lawn+h-p.y);
      // Sweep in short steps so a low frame rate can't skip a thin roof.
      const count=Math.max(1,Math.ceil(Math.hypot(distance,deltaY)/.32));
      for(let i=0;i<count;i++){
        let dx=-sin(course)*distance/count,dz=cos(course)*distance/count;
        const y=p.y+deltaY/count;
        if(terrain.blocked(p.x+dx,p.y+.64,p.z+dz,.61,true,contact,false,true)){
          const into=Math.min(0,dx*contact.x+dz*contact.z);
          dx-=contact.x*into;dz-=contact.z*into;
        }
        if(!outsideDeck(p.x+dx,p.z+dz,.6)&&
          !terrain.blocked(p.x+dx,p.y+.64,p.z+dz,.6,true,null,false,true)){
          p.x+=dx;p.z+=dz;
        }
        if(y<p.y){
          const roof=terrain.rooftop(p.x,p.y,p.z,null,true);
          const ground=Math.max(roof??-Infinity,terrain.groundAt(p.x,p.z)??-Infinity);
          if(y<=ground){p.y=ground;return {free,flare:1,landed:true};}
          if(terrain.blocked(p.x,y+.52,p.z,.49,true,contact,false,true)){
            // Skim off inclined roofs or the spiral rail. Use the clearer
            // side when we meet a horizontal beam directly from above.
            const step=8*span/count;
            const away=Math.hypot(contact.x,contact.z)>.12?Math.atan2(contact.x,contact.z):-course;
            for(let j=0;j<8;j++){
              const a=away+Math.PI/4*(j%2?-(j+1)/2:j/2);
              const u=p.x+step*sin(a),v=p.z+step*cos(a);
              if(outsideDeck(u,v,.6)||terrain.blocked(u,p.y+.52,v,.49,true,null,false,true))continue;
              p.x=u;p.z=v;break;
            }
            continue;
          }
        }
        p.y=y;
      }
    }
    return {flare,free,landed:false};
  }
  return {
    reset,
    get active(){return elapsed>=0;},
    get flying(){return elapsed>shoot+1.22;},
    get yaw(){return PI+course;},
    get orbit(){return orbit;},
    pan(dx,dy){
      if(elapsed<shoot+.68)return;
      orbit+=dx;
      tilt=clamp(tilt-dy,-1.99,1.3);
    },
    get ready(){return elapsed<0&&Math.abs(p.y-lawn)<.4&&Math.hypot(p.x-cx,p.z-cz)<6.56;},
    picked(camera,x,y){
      ray.setFromCamera({x,y},camera);return ray.ray.intersectsSphere(toy);
    },
    begin(){
      elapsed=steering=orbit=tilt=course=0;
      from.copy(p);heading=Math.atan2(sin(root.rotation.y),cos(root.rotation.y));
    },
    update(dt,camera,cat,turn){
      if(!elapsed)eye.copy(camera.position);
      elapsed=Math.min(settle,elapsed+dt);
      const load=smootherstep(elapsed,0,.83),t=Math.max(0,elapsed-shoot);
      const rise=clamp((elapsed-fire)/(caught-fire),0,1);
      const pivot=smootherstep(elapsed,caught+.12,shoot-.16);
      upper.rotation.x=lerp(PI,exitTilt,pivot);
      const pop=start=>1-.16*sin(PI*clamp((elapsed-start)/.24,0,1));
      lower.scale.y=pop(fire-.12);
      upper.scale.y=pop(caught-.06)*pop(shoot-.08);
      let free=0,flare=0,landed=false;
      if(elapsed<fire){
        p.set(cx,lawn+2.64,cz+axisZ).lerp(from,1-smootherstep(elapsed,0,.695));
        p.y+=3.78*sin(load*PI);
      }else if(elapsed<caught){
        const h=lerp(2.64,upperY-1.86,rise)+2.56*rise*(1-rise);
        p.set(cx,lawn+h,cz+axisZ);
      }else if(elapsed<shoot){
        const a=upper.rotation.x;
        p.set(cx,lawn+upperY+1.37*cos(a)-.49,cz+axisZ+1.37*sin(a));
      }else{
        ({free,flare,landed}=airborne(t,dt,turn));
      }
      const stretch=1-.92*smoothstep(elapsed,.615,.792)+.92*smoothstep(elapsed,fire+.022,fire+.07)
        -.92*smoothstep(elapsed,caught-.12,caught-.037)+.92*smoothstep(t,.046,.087);
      cat.root.scale.setScalar(.76*stretch);
      const wind=smoothstep(t,1.51,2.36)*(1-smoothstep(t,duration-.61,duration-.01));
      const bank=.38*steering+.052*sin(2.8*t)*wind;
      root.rotation.y=heading*(1-load)-course;
      cat.body.position.y=cat.height;
      cat.body.rotation.set(-1.12*load*(1-wind)*(1-flare)+.12*wind,0,-bank);
      cat.head.rotation.set(-.135*wind,.17*sin(3*t),0);
      cat.tail.rotation.set(-.97+.17*cos(t*5),0,.27*sin(5*t));
      // Fold through the two launches, then open the wrists ahead of
      // the hocks as the sail gives the weight back to the landing pad.
      const phase=elapsed<fire?.56*load:elapsed<caught?.13+.55*rise:
        elapsed<shoot?.68-.5*pivot:lerp(.18+.38*smoothstep(t,0,1.75)+.052*wind*sin(2.8*t),1,flare);
      catLeap(cat,phase,elapsed<fire?smoothstep(load,0,.18):1);
      sail.visible=wind>.001;
      sail.scale.setScalar(.5*wind);sail.position.y=cat.height*.76-.275*wind;
      sail.rotation.set(.21+.045*cos(4*t),0,-bank);
      ribbons.forEach((r,i)=>r.rotation.x=.46*sin(9*t+i*2));

      // Side view through the catch and turn, then follow the same line as
      // the cat through the high window before letting the camera orbit.
      const follow=smootherstep(t,.48,1.4),side=smootherstep(elapsed,0,.95);
      const shaft=lerp(4.54,4.8,rise),rotate=smootherstep(elapsed,shoot-.11,shoot+.35);
      const tracking=smoothstep(rise,.68,1);
      const y=lerp(p.y+2.32,lawn+upperY-.81,tracking);
      camera.position.set(cx+shaft*(1-.81*rotate)*(1-follow),lerp(y,p.y-2.47,rotate),cz+axisZ+lerp(2.3,p.z-cz-axisZ-2.29,rotate));
      const entryY=camera.position.y;
      camera.position.lerp(eye,1-side);
      if(elapsed<.68){
        // A launch from the doorway starts with the lens just outside the
        // arch. Pass through its centre before swinging round to the side.
        const inside=smootherstep(elapsed,.345,.68);
        const doorway=smoothstep(eye.z-cz,6.7,7.9)*(1-inside);
        camera.position.y=lerp(eye.y,entryY,inside);
        camera.position.y=lerp(camera.position.y,lawn+1.39,doorway*smoothstep(elapsed,0,.146));
        camera.position.x=lerp(camera.position.x,cx,doorway*smoothstep(elapsed,0,.175));
      }
      focus.set(p.x,lerp(p.y+.72,lawn+upperY+.17,tracking),p.z);
      focus.y=lerp(focus.y,p.y+1.22,rotate);
      focus.z+=rotate*.46;
      if(follow>0){
        const view=course+orbit,reach=lerp(5.77,4.2,flare),pitch=clamp(lerp(.49,.215,flare)+tilt,-1.5,1.5);
        behind.set(sin(view)*cos(pitch),sin(pitch),-cos(view)*cos(pitch));
        const anchor=p.y+1.17;
        let arm=reach;
        if(free>0){
          for(let d=.72;d<reach+.22;d+=.29){
            const x=p.x+behind.x*d,z=p.z+behind.z*d,y=anchor+behind.y*d;
            if(y<lawn+.49||terrain.blocked(x,y,z,.22,false,null,false,true)){
              arm=Math.max(.5,d-.31);break;
            }
          }
        }
        behind.multiplyScalar(arm);behind.add(p);behind.y+=1.17;
        camera.position.lerp(behind,follow);
        focus.lerp(eye.set(p.x,anchor,p.z),follow);
      }
      camera.up.set(0,1,0);camera.lookAt(focus);
      if(!landed&&elapsed<settle)return false;
      reset();return true;
    }
  };
}
