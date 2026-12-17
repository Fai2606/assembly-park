import * as T from '../vendor/three.module.min.js';
import {Figure,group,finish,drum,oval,petrol,cream,bronze,light,wine,sides,sin,cos,PI,ribbon} from './scenics.js?v=54';
import {travelFraction} from './motion.js?v=32.8';
import {platform} from './belfry.js?v=54';
import {scale} from './meridian.js?v=57';
const {smootherstep:smooth,lerp}=T.MathUtils;
// Cabin motion has its own clock. The doors are fully shut for the whole journey.
export const departure=2.42,arrival=departure+2.6,transfer=(departure+arrival)/2;
export const disembark=arrival+.68,travelTime=disembark+2.12,landingZ=18*scale+6.05;

// An actual circular cabin. Both doors retract round the outside of the
// hull. The camera orbits inside its back wall, never behind a screen mask.
function capsule(parent){
  const g=group(parent),shell=new Figure(g),lit=new Figure(g);
  const steel=0x89a7a8,gold=0xb48c6a,ink=0x142e36;
  g.name='Meridian express';
  const arc=(f,c,r,y,h,start,end,top=r,n=44)=>{
    const row=(v,w)=>Array.from({length:n+1},(_,i)=>{
      const a=lerp(start,end,i/n);return [v*sin(a),w,v*cos(a)];
    });
    const a=row(r,y),b=row(top,y+h);
    for(let i=1;i<=n;i++){
      f.tri(c,a[i-1],a[i],b[i]);f.tri(c,a[i-1],b[i],b[i-1]);
    }
  };
  const gap=.804,ring=(f,c,r,h,d)=>arc(f,c,r,h,d,gap,2*PI-gap);
  // Carry the sill past both sliding leaves, with a recessed skirt so
  // the underside stays sealed when the cabin leaves the landing.
  drum(shell,ink,0,-.319,0,1.887,.31,2.023,64);
  drum(shell,bronze,0,-.054,0,2.025,.05,2.025,64);
  drum(shell,petrol,0,-.029,0,1.819,.03,1.827,56);
  for(const r of [1.37,1.56])ribbon(shell,[gold],0,.008,0,r,.063,64);
  for(const [r,c] of [[1.866,steel],[1.76,petrol]])ring(shell,c,r,0,3.39);
  for(const [h,d,c] of [[.01,.176,ink],[.19,.061,bronze],[.302,.044,gold],[1.08,.056,bronze],[2.74,.087,gold],[3.03,.28,wine]]){
    ring(shell,c,1.892,h,d);ring(shell,c,1.733,h,d);
  }
  for(let j=0;j<=20;j++){
    const a=lerp(gap,2*PI-gap,j/20);
    for(const r of [1.875,1.738])drum(shell,j%5?bronze:gold,r*sin(a),.02,r*cos(a),j%5?.018:.055,3.32);
    if(j%2)for(const h of [.513,2.566])oval(lit,light,1.704*sin(a),h,1.704*cos(a),.035);
  }
  for(const s of sides){
    drum(shell,gold,1.316*s,0,1.26,.079,3.39);
    drum(lit,light,1.321*s,.61,1.348,.034,2.09);
    drum(shell,bronze,1.165*s,.028,1.11,.029,1.14);
    oval(shell,cream,1.165*s,1.166,1.11,.076);
  }
  for(const [y,r,h,q,c] of [[3.3,1.881,.18,1.88,ink],[3.48,1.889,.071,1.87,gold],[3.55,1.857,.357,1.813,steel],
    [3.907,1.813,.484,1.652,steel],[4.391,1.65,.335,1.487,steel],[4.726,1.493,.078,1.428,wine],
    [4.804,1.43,.413,1.068,steel],[5.217,1.068,.309,.641,steel],[5.526,.641,.16,.237,bronze]]){
    drum(shell,c,0,y,0,r,h,q,52);
  }
  oval(lit,light,0,5.716,0,.158,.228,.158);
  drum(lit,light,0,3.27,0,1.119,.053,1.118,42);
  const needles=[];
  const leaves=sides.map(s=>{
    const leaf=group(g),m=new Figure(leaf),l=new Figure(leaf);
    const strip=(f,c,r,y,h,x0=0,x1=gap+.017)=>arc(f,c,r,y,h,x0*s,x1*s,r,18);
    strip(m,steel,1.982,-.046,3.398);strip(m,petrol,1.958,-.046,3.398);
    for(let j=0;j<9;j++){
      const a=.05+j*.084;
      strip(m,j%2?ink:0x1d484c,1.945,.235,2.828,a,a+.071);
      strip(m,bronze,1.991,.033,3.253,a,a+.009);
    }
    for(const y of [.097,.211,1.12,2.816,3.074]){
      strip(m,gold,1.942,y,.034);strip(m,wine,1.995,y,.086);
    }
    for(const r of [1.934,2.004]){
      strip(m,bronze,r,0,3.34,0,.036);
      for(let i=0;i<11;i++)oval(l,light,.035*s,.25+i*.281,r,.021,.021,.021,7,4);
    }
    // Seat the dial in the leaf's pocket so the hands clear the curved
    // inner wall when the leaf retracts around it.
    const dial=group(leaf,s*.808,1.958,1.907,s*.4),v=new Figure(dial);
    for(const [r,c,z] of [[.513,gold,0],[.461,ink,.03],[.409,0x3a5b65,.046],[.363,0x73a297,.062]]){
      v.rod(c,[0,0,-.075-z],[0,0,.09+z],r,r,32);
    }
    for(let i=0;i<12;i++)for(const k of sides)oval(v,cream,.486*sin(i*PI/6),.486*cos(i*PI/6),k*.093,.024);
    const hand=group(dial,0,0,-.164),needle=new Figure(hand);
    needle.rod(wine,[0,-.084,0],[0,.328,0],.041,.012,9);oval(needle,cream,0,0,0,.069);
    finish(needle);needles.push(hand);
    finish(v);finish(m,l);return leaf;
  });
  finish(shell,lit);
  const metal=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,specular:0x483e31,shininess:21});
  g.traverse(m=>{if(m.material&&!m.material.isMeshBasicMaterial)m.material=metal;});
  const set=(gap,rise=0)=>leaves.forEach((l,i)=>{
    l.rotation.y=sides[i]*gap*.929;needles[i].rotation.z=(rise-.5)*PI*1.42;
  });
  set(1);return {g,set};
}

export function clockLift(park,site,tower){
  const origin=new T.Vector3(...tower.gallery.point(platform)),{g,set}=capsule(park);
  // A sealed cabin has no sightline to the world. Keep its passengers
  // and fixed house lights in a private scene until a landing is reached.
  const cabin=new T.Scene();
  cabin.background=new T.Color(0x142e36);
  const sky=new T.HemisphereLight(0xfff9ee,0xc4cdda,2.06);
  const key=new T.DirectionalLight(0xfff1d6,1.82),rim=new T.DirectionalLight(0xffebc6,.79);
  cabin.add(sky,key,rim);
  const vertical=new T.Vector3(0,1,0);
  const p0=new T.Vector3(),eye=new T.Vector3(),rot=new T.Quaternion(),look=new T.Vector3();
  const exit=new T.Vector3(...tower.gallery.point([0,.192,4.56]));
  function hide(){
    if(g.parent!==park)park.add(g);
    g.position.copy(origin);g.rotation.y=tower.angle;set(1);
  }
  function dock(){
    site.add(g);g.position.set(0,0,landingZ);g.rotation.y=PI;set(1,1);
  }
  hide();
  return {hide,dock,cabin,
    start(p,camera){hide();p0.copy(p);eye.copy(camera.position);rot.copy(camera.quaternion);},
    render(t,p,camera,returning){
      const above=t>=transfer,room=t>=departure&&t<=arrival?cabin:above?site:park;
      if(g.parent!==room)room.add(g);
      const a=g.rotation.y=above?PI:tower.angle;
      if(room===cabin){
        key.position.set(113,197,-64).applyAxisAngle(vertical,a-PI);
        rim.position.set(-138,90,8).applyAxisAngle(vertical,a-PI);
      }
      const slide=returning?travelFraction(t/1.77,.26,.28):smooth(t,0,.59),spin=smooth(t,.59,1.81),walk=smooth(t,disembark,travelTime);
      const rise=smooth(t,departure,arrival);
      set(1-smooth(t,1.724,departure)+smooth(t,arrival,disembark),rise);
      if(above)g.position.set(0,-12.76*(1-rise),landingZ);
      else{g.position.copy(origin);g.position.y+=12.76*rise;}
      p.copy(g.position);
      if(above)p.z-=6.05*walk;
      else p.lerp(returning?exit:p0,1-slide);
      const r=1.34,theta=a+PI*spin;
      // A small onset and braking sway is felt even from inside a closed cabin.
      const sway=.046*sin(2*PI*rise);
      camera.position.set(g.position.x+r*sin(theta),g.position.y+1.357+sway,g.position.z+r*cos(theta));
      look.set(g.position.x-.87*sin(theta),g.position.y+1.08,g.position.z-.87*cos(theta));
      if(above){
        camera.position.z-=walk*(6.05-3.47+r);
        camera.position.y=lerp(1.357,1.43,walk)+g.position.y+sway;
        look.set(0,g.position.y+lerp(1.08,1.11,walk),p.z-lerp(.87,3.7,walk));
      }else if(returning&&t<1.81){
        // Hold the view facing the street while the cat walks off the car.
        const u=1-slide;
        camera.position.set(p.x-(1.34+u*1.47)*sin(a),p.y+1.357+u*.78,p.z-(1.34+u*1.47)*cos(a));
        look.set(p.x+sin(a),p.y+1.08+.53*u,p.z+cos(a));
      }
      camera.lookAt(look);
      if(!above&&!returning){
        camera.position.lerp(eye,1-slide);camera.quaternion.slerp(rot,1-slide);
      }
      return above?0:g.position.y-origin.y;
    }
  };
}
