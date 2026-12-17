import {contactRing} from './treadles.js?v=54';
import {reefFade} from './reef-fade.js?v=75';
import * as T from '../vendor/three.module.min.js';
import {hatch} from './passage.js?v=45';
import {elephantBand} from './menagerie.js?v=54';
import {dressSeabed} from './seabed.js?v=54';
import {salvage} from './salvage.js?v=54';
import {visitGroup,localMaterial} from './rooms.js?v=38';
import {tidalHalls,columns,broken} from './tidal-halls.js?v=54';
import {heads,saucer,shell,tideways,bore} from './tideways.js?v=45';
import {Figure,group,finish,drum,oval,hose,cos,sin,PI,tau,sides} from './scenics.js?v=54';
import {stone,marble,shade,shadow,rose,kelp,fan,band,limestone} from './thalassa.js?v=54';

const ink=0x313943,red=0xc64034,cream=0xffe7bd,brass=0xc89455,patina=0x457871;

// One physical, recognisable object, even when its surroundings change.
// The ring of little air bubbles is local to the switch that was pressed.
function switchAt(parent,i,y,r,base){
  const mount=group(parent,0,y,0),foot=new Figure(mount);
  // A carried switch stays with its moving mount, including the hinged lid.
  mount.scale.setScalar(r);
  const low=(base-y)/r;
  drum(foot,patina,0,low,0,1.15,-.315-low,1.06,32);
  drum(foot,brass,0,-.315,0,1.069,.078,1.082,32);
  drum(foot,ink,0,-.237,0,1.08,.064,1.046,32);
  finish(foot);
  const lacquer=localMaterial(new T.MeshPhongMaterial({color:0xd6352a,
    specular:0xfff6e6,shininess:32,emissive:0x420604}));
  const cap=new T.Mesh(new T.LatheGeometry([[0,-.34],[.928,-.34],[.954,-.247],
    [.951,-.114],[.929,-.064],[.872,-.01],[.719,.044],[.481,.092],[.241,.118],[0,.127]]
    .map(([x,y])=>new T.Vector2(x,y)),36),lacquer);
  cap.name='Enamel switch '+(i+1);mount.add(cap);
  const glow=contactRing(mount,0,-.166,0,.938,.095);
  const fizz=group(mount),pearl=new Figure(fizz);
  for(let j=0;j<25;j++){
    const a=tau*j/25,d=.67+.27*sin(j*4.2);
    const b=d*sin(a),z=d*cos(a),v=sin(j*75)*.44;
    band(pearl,0xd4f7ee,b,v,z,.04+j%3*.015,.016,9,true);
  }
  finish(new Figure(fizz),pearl);
  return state=>{
    const age=state.age(i);
    const plate=state.plate(i),on=!!plate?.lit;
    if(on!==cap.userData.on){
      cap.userData.on=on;
      lacquer.color.setHex(on?0xe5a442:0xd6352a);
      lacquer.emissive.setHex(on?0xaa5e15:0x420604);
      // During a direct arrival reefFade displays a temporary clone.
      // Recolour it on contact too, without disturbing its current opacity.
      if(cap.material!==lacquer){
        cap.material.color.copy(lacquer.color);
        cap.material.emissive.copy(lacquer.emissive);
      }
    }
    cap.position.y=plate?.height??0;
    glow.press(plate);
    fizz.visible=on&&age<1.33;
    if(fizz.visible){fizz.position.y=age*2;fizz.scale.setScalar(1+age*.71);}
  };
}
const sentries=[.69,1.31,1.98,2.58,3.16,3.81,4.44,5.14,5.69].map((a,i)=>{
  const r=16+1.67*cos(i*37);
  return [r*sin(a),r*cos(a),a+PI,[.84,1.02,.58,1.19,1.5,.9,1.24,.71,.58][i]];
});
function* stoneCircle(root){
  const floor=new Figure(root);
  drum(floor,shade,0,-.16,0,7.14,1.01,6.74,16);
  drum(floor,stone,0,.85,0,5.68,1.48,5.14,14);
  for(let i=0;i<34;i++){
    const a=tau*i/34,r=10.26+.84*cos(i*37);
    drum(floor,i%2?shade:stone,r*sin(a),-.14,r*cos(a),1.06,.59+.31*cos(i),.85,7);
  }
  limestone(floor);
  for(const [x,z,a,k] of sentries){
    const g=group(root,x,0,z,a),f=new Figure(g);
    g.scale.setScalar(k);g.rotation.z=.092*sin(x);
    const c=k>1?0xb2afa4:shade;
    f.form(c,0,0,0,[[-1,6.9,5.8],[1.77,6.38,5.36],[3.47,4.76,4.11,-.28],
      [4.43,4.48,5.42,.38],[8.91,5.38,5.27,.07],[11.89,5.05,5.02,-.54],
      [12.54,4.18,4.19,-.76]],.38);
    f.form(c,0,0,3.04,[[6.59,1.53,1.28],[7.03,1.32,2.41,.12],[9.33,.54,1.59,-.41]],.21);
    for(const s of sides){
      f.rod(shadow,[s*.35,8.69,2.66],[s*1.84,8.82,2.39],.36,.17,6);
      f.rod(c,[s*.21,9,2.62],[s*2.37,9.52,1.71],.57,.45,6);
      f.block(c,s*2.52,7.23,.16,.64,4.16,1.52,.39);
      f.rod(shadow,[0,5.74,3.04],[s*1.33,5.52,2.93],.11,.046,6);
      f.rod(c,[0,5.93,3.09],[s*1.34,5.61,2.89],.19,.11,7);
    }
    if(k>.9)fan(f,1.23,.06,2.67,2.22,kelp,x);
    if(k<.8)fan(f,-1,12,-.1,1.43,rose,z);
    if(k>.68)for(let i=0;i<8;i++){
      const a=2.4*i+x,r=.09+.105*(1+cos(i*13+x)),u=.83+.24*i*cos(a),v=-.66+.18*i*sin(a);
      const top=12.58+.79*r;
      drum(f,marble,u,12.49,v,r,top-12.49,r*.73,6);
      drum(f,shadow,u,top,v,r*.43,.016,r*.39,6);
    }
    limestone(f,x);
  }
  yield;
  return switchAt(root,0,4.25,2.42,2.32);
}

// The belly bands follow the same section planes as the moving elephant.
// Both edges of each band are sampled independently, around the rounded flank.
function harness(body){
  const f=new Figure(body),leather=0x7e392c;
  function strap(c,z,w,d,s,start,end){
    for(let j=start;j<end;j++){
      const a=elephantBand(z-w,d,s,j),b=elephantBand(z+w,d,s,j),p=elephantBand(z+w,d,s,j+1),q=elephantBand(z-w,d,s,j+1);
      f.tri(c,a,b,p);f.tri(c,a,p,q);
    }
  }
  for(const s of sides){
    // A piped saddle blanket over a shaped bolster.
    for(let i=0;i<16;i++){
      const z=-.695+i*.062;
      strap(i%2?0x195b60:patina,z,.031,.019,s,0,4);
      const [x,y]=elephantBand(z,.02,s,4);
      const [u,v]=elephantBand(z+.062,.02,s,4);
      const tip=[(x+u)/2,y-.121,z+.031];
      f.tri(i%2?brass:cream,[x,y,z],[u,v,z+.062],tip);
    }
    for(const z of [-.414,.092]){
      strap(leather,z,.054,.036,s,0,8);
      for(const k of sides)strap(brass,z+k*.041,.0036,.041,s,1,8);
      const x=elephantBand(z,.054,s,4)[0],h=1.248;
      for(const k of sides){
        f.box(brass,x,h+k*.079,z,.024,.018,.158);
        f.box(brass,x,h,z+k*.07,.024,.161,.018);
      }
      f.rod(brass,[x,h+.076,z],[x,h-.024,z],.009);
      for(let j=0;j<4;j++)f.rod(ink,[x-s*.023,h-.137-.07*j,z],[x-s*.007,h-.137-.07*j,z],.011);
    }
  }
  finish(f);
}

function pannier(body,scale){
  harness(body);
  const box=group(body,0,1.953,-.27),f=new Figure(box);
  box.name='The bathyscaphe courier';box.scale.setScalar(1/scale);
  const wine=0x832d2b,wood=0x8b4530;
  f.block(wine,0,-.33,0,7.31,.89,6.26,.27);
  f.block(patina,0,.01,0,8.01,.37,6.86,.16);
  f.block(brass,0,.23,0,7.89,.134,6.77,.13);
  f.block(wine,0,1.17,0,7.49,1.88,6.35,.12);
  f.block(ink,0,2.14,0,7.67,.16,6.48,.1);
  for(const s of sides){
    for(const [y,r,c] of [[.44,.084,brass],[1.97,.113,brass],[2.19,.084,cream]]){
      f.rod(c,[-3.71,y,s*3.181],[3.71,y,s*3.181],r);
      f.rod(c,[s*3.75,y,-3.18],[s*3.75,y,3.18],r);
    }
    for(const k of sides){
      drum(f,brass,s*3.66,.27,k*3.09,.183,1.87,.182,10);
      for(const y of [.54,1.85])oval(f,cream,s*3.67,y,k*3.11,.202);
    }
    for(let i=-3;i<=3;i++){
      const diamond=(p,c)=>{
        f.tri(c,p(0,.686),p(-.408,0),p(0,-.686));
        f.tri(c,p(0,.686),p(0,-.686),p(.408,0));
      };
      diamond((a,b)=>[i*.94+a,1.19+b,s*3.193],i%2?cream:red);
      diamond((a,b)=>[s*3.768,1.19+b,i*.82+.87*a],i%2?red:cream);
    }
    for(const x of [-2.59,2.59]){
      f.box(wood,x,1.15,s*3.236,.31,1.84,.098);
      for(const h of [.61,.92,1.67])oval(f,brass,x,h,s*3.3,.065);
    }
    f.block(brass,0,1.28,s*3.285,.97,.965,.178,.27);
    f.rod(ink,[0,1.42,s*3.34],[0,1.42,s*3.412],.132);
    f.box(ink,0,1.23,s*3.397,.134,.287,.044);
  }
  finish(f);
  // Two quarter-barrel leaves. Their inner surfaces and brass hinge pins
  // remain visible once the red and cream panels have swung clear.
  const flaps=sides.map(s=>{
    const g=group(box,s*3.76,2.235,0),m=new Figure(g);
    const rim=(i,z,d=0)=>[s*((3.76+d)*cos(i*PI/24)-3.76),(2.52+d)*sin(i*PI/24),z];
    for(let i=0;i<12;i++){
      for(let j=-4;j<=4;j++){
        const c=j%2?red:cream,a=j*.732-.366,b=a+.732;
        m.tri(c,rim(i,a),rim(i,b),rim(i+1,b));m.tri(c,rim(i,a),rim(i+1,b),rim(i+1,a));
      }
      for(const k of sides){
        m.tri(i%4<2?red:cream,[-s*3.76,0,k*3.289],rim(i,k*3.289),rim(i+1,k*3.289));
        for(const [z,c,r] of [[3.302,brass,.078],[2.58,wood,.134]]){
          m.rod(c,rim(i,k*z),rim(i+1,k*z),r);
        }
        if(i%2===1)oval(m,brass,...rim(i,2.581*k,.107),.065);
      }
    }
    m.rod(brass,[0,0,-3.36],[0,0,3.36],.116);
    m.rod(brass,rim(12,-3.31),rim(12,3.31),.068);
    finish(m);return g;
  });
  const press=switchAt(box,1,3.59,1.76,2.21),target=group(box,0,3.59,0);
  return {target,update(state){
    press(state);flaps.forEach((g,j)=>g.rotation.z=-sides[j]*state.lid(1)*2.36);
  }};
}

function* wreck(root){
  const iris=yield* salvage(root);
  const press=switchAt(root,2,4.58,1.92,2.97);
  return state=>{iris(state.lid(2));press(state);};
}

// Both halves grow from one hinge. Ridged outside, pale porcelain inside.
// The fan is narrower at the hinge and each rib has its own scalloped lip.
function* scallop(root){
  const hinge=group(root,0,4.87,-8.4),lid=group(hinge);
  for(const s of sides){
    const f=new Figure(s>0?lid:hinge);
    const point=(i,v,outer)=>{
      const a=(i/60-.5)*2.41,t=i*PI/2,ripple=.5-.5*cos(t);
      const r=(16.1-2.02*a*a+.72*ripple)*v;
      const depth=(3.76+.84*ripple)*sin(PI*v)*cos(a*1.28);
      return [r*sin(a),s*(depth+(outer?.15+.33*ripple*v:.03)),r*cos(a)];
    };
    for(let i=0;i<60;i++){
      const strip=(c,a,b,d,e)=>{f.tri(c,a,b,d);f.tri(c,b,d,e);};
      for(let j=0;j<12;j++)for(const out of [true,false]){
        const k=j/12,m=(j+1)/12;
        const c=out?[0xa84a49,0xd8705d,0xe09a79,0xbd5b54][i%4]:
          j===11?0xf7b6a1:j<2?0xe5a39a:i%4===0?0xffd8be:0xffe7cd;
        strip(c,point(i,k,out),point(i+1,k,out),point(i,m,out),point(i+1,m,out));
      }
      strip(cream,point(i,1,true),point(i+1,1,true),point(i,1,false),point(i+1,1,false));
    }
    for(const edge of [0,60])for(let j=0;j<12;j++){
      const a=point(edge,j/12,true),b=point(edge,j/12,false);
      const c=point(edge,(j+1)/12,true),d=point(edge,(j+1)/12,false);
      f.tri(cream,a,b,c);f.tri(cream,b,c,d);
    }
    finish(f);yield;
  }
  const nest=new Figure(hinge);
  for(let i=0;i<18;i++){
    const a=tau*i/18;
    oval(nest,i%2?cream:marble,5.46*sin(a),-1.98+.43*sin(a*3),8.4+4.6*cos(a),.44+.24*cos(i*26));
  }
  for(const s of sides){
    fan(nest,s*9,-4.88,-1,5.75,rose,s);fan(nest,s*11,-4.88,2,7.12,kelp,s);
  }
  finish(nest);
  const press=switchAt(root,3,4.26,2.13,2.12);
  return state=>{lid.rotation.x=-1.37*state.lid(3);press(state);};
}

// Only the small contact hulls are permanent. The four sets of carved
// and moving parts below can be built and retired independently.
function boundary(parent,x,y,z,w,h,d,a=0){
  const n=new T.Mesh(new T.BoxGeometry(w,h,d));
  n.position.set(x,y,z);n.rotation.y=a;n.visible=false;parent.add(n);return n;
}
export function buildReef(root,diver){
  const sites=group(root);
  const casework=pannier(diver.body,diver.animal.scale.x);
  const state=tideways(casework.target);
  const spots=[];
  function site(where,build,name,r){
    const g=group(sites,where.x,hatch.y,where.z);
    spots.push({g,fade:reefFade(),detail:visitGroup(g,name,build,0),r});
    return g;
  }
  const front=site(hatch,tidalHalls,'The drowned harbour',155);
  const plaza=site(heads,stoneCircle,'The nine listeners',114);
  const ufo=site(saucer,wreck,'The grounded saucer',112);
  ufo.rotation.z=bore.roll;
  const valve=site(shell,scallop,'The giant scallop',107);
  const exhibits=spots.length;
  dressSeabed(site,boundary);
  for(const [x,z,h] of broken)boundary(front,x,(1+h)/2,z,3.63,1+h,3.63);
  for(const [x,z] of columns)boundary(front,x,13.62,z,3.44,18.66,3.44);
  boundary(front,0,24.84,0,51.2,3.7,31.7);
  for(let j=-4;j<=4;j++){
    const h=7.25-Math.abs(j)*1.6;
    boundary(front,j*5.65,26.69+h/2,0,5.7,h,32);
  }
  const throne=boundary(front,0,13.19,.53,10.77,17.46,9.84);
  throne.userData.slideX=14;
  for(const [x,z,a,k] of sentries)boundary(plaza,x,6.3*k,z,5.23*k,12.6*k,5.19*k,a);
  for(let j=3;j<=21;j++){
    const a=j*tau/24;
    boundary(ufo,11.8*sin(a),8.02,11.8*cos(a),3.35,10.21,4.9,a);
  }
  boundary(ufo,0,14.35,0,19.95,2.31,19.76);
  boundary(ufo,0,17.55,0,13.4,5.06,13.4);
  // Keep the lens and the stern clear of the recessed gauges and loom.
  // These stay in the rolled hull's frame even when its detail is unloaded.
  boundary(ufo,0,8.48,-6.23,10.76,10.74,2.44);
  for(const s of sides){
    boundary(ufo,s*5.53,4.37,-3.44,3.55,3.01,4.98);
    boundary(ufo,s*5.23,5.76,-2.58,1.55,1.52,1.72);
  }
  for(let i=0;i<28;i++){
    const a=.78+(i+.5)*(tau-1.56)/28;
    boundary(ufo,9.22*sin(a),8.4,9.22*cos(a),1.69,10.96,1.86,a);
  }
  boundary(ufo,0,2.86,0,17.1,.48,17.1);
  // A rectangular arch lets the camera clip the top corners on entry.
  // Probe the rolled, elliptical inner lining with the same arm as the car.
  const depth=bore.front-bore.back;
  const lining=new T.Mesh(new T.CylinderGeometry(bore.r,bore.r,depth,32,1,true));
  lining.rotation.x=PI/2;lining.scale.z=bore.aspect;
  lining.position.set(0,bore.y,bore.back+depth*.5);lining.visible=false;
  ufo.add(lining);
  for(const s of sides)boundary(ufo,s*6.64,8.5,11,1.64,10.74,6.71);
  boundary(ufo,0,14.17,12.14,12,.86,4.26);
  // The lid opens towards the hinge, away from the approach.
  const upper=boundary(valve,0,4.87,0,15.2,1.4,15.8);
  upper.userData.tide=true;
  const eye=new T.Vector3(),look=new T.Vector3(),pose=new T.PerspectiveCamera();
  let time=0;
  const gate={
    leave:state.leave,previewHall:state.previewHall,act:state.act,tap:state.tap,
    get impact(){return state.impact;},get stop(){return state.stop;},
    get shoulder(){return state.shoulder;},
    get framing(){return state.framing;},
    get mask(){return state.mask;},get lane(){return state.lane;},get action(){return state.action;},
    get open(){return state.open;},get pressing(){return state.pressing;},
    update(dt,sub,visitor,overview=false){
      time+=dt;state.update(dt,sub);casework.update(state);
      const observer=sub||(visitor?.y < -4?visitor:null);
      let sceneryBudget=2;
      for(let i=0;i<spots.length;i++){
        const {g,detail,r,fade}=spots[i];
        const pinned=overview||g===front&&state.pressing;
        const d=pinned?0:observer?Math.hypot(observer.x-g.position.x,observer.z-g.position.z):Infinity;
        // Prepare behind the haze, before the first visible metre.
        if(!detail.current&&d<r+9){
          if(!overview&&i<exhibits)detail.prepare(d<r*.71||state.pressing);
          else if(sceneryBudget>0){
            detail.prepare();
            sceneryBudget=overview?0:sceneryBudget-1;
          }
        }
        if(detail.current&&i<exhibits)detail.current(state,time);
        const amount=detail.root&&fade.update(detail.root,d,r,dt);
        if(!pinned&&(!observer||d>r+14&&!amount)){
          fade.clear();detail.release();
        }
      }
      throne.position.x=state.slide;throne.updateWorldMatrix(true,false);
      const tilt=1.37*state.lid(3);
      upper.rotation.x=-tilt;
      upper.position.set(0,4.87+8.4*sin(tilt),8.4*(cos(tilt)-1));upper.updateWorldMatrix(true,false);
    },
    reveal(camera){
      const a=state.reveal;
      const w=T.MathUtils.smootherstep(a,0,.71)*(1-T.MathUtils.smootherstep(a,3.74,4.5));
      eye.set(hatch.x-1.5+a*.65,hatch.y+10.1+a*2.55,hatch.z+32.5-a*2.2);
      look.set(hatch.x+state.slide*.24,hatch.y+13.7-state.slide*.59,hatch.z);
      pose.position.copy(eye);pose.lookAt(look);
      camera.position.lerp(eye,w);camera.quaternion.slerp(pose.quaternion,w);
    }
  };
  return {sites,gate};
}
