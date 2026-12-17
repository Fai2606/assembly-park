// Twin pneumatic milk straws. Each is reciprocal. The centreline carries
// the rider, glass, collars, moving pulse and entry/landing tests.
import * as T from '../vendor/three.module.min.js';
import {Figure,group,PI,tau,sin,cos,drum,ribbon,coin} from './scenics.js?v=54';
import {localMaterial} from './rooms.js?v=38';
import {mobile} from './mobile.js?v=43.6';
import {travelFraction} from './motion.js?v=32.8';
import {cast} from './foundry.js?v=54';
import {enamel} from './dairy-panels.js';
import {hub} from './dairy-hub.js';
import {deckHeight} from './dairy-lab.js';
const {ink,slate,shell,rail,steel,signal,light,jade,amber}=enamel;
const aqua=0x61fff3,brass=0xea9b49;
const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
const {smoothstep}=T.MathUtils;
export const station=[[8.71,hub+4.35],[10,hub+13.29]];
export function portAt(a,b,level,r=.89){
  const [x,z]=station[Number(level)];
  return Math.hypot(Math.abs(a)-x,b-z)<r?Math.sign(a):0;
}
function inlet(g,x,y,z){
  const mouth=group(g,x,y,z),f=new Figure(mouth),l=new Figure(mouth);
  mouth.name='Straw bell';
  // The two halves separate on a transverse ram as the cat approaches.
  // Only glass crosses the sight line while the rider is in the throat.
  const glass=new T.Mesh(new T.CylinderGeometry(1.33,1.47,.722,32,1,true),
    localMaterial(new T.MeshPhongMaterial({color:0x88eee8,opacity:.22,
      specular:0xaafaff,shininess:48,transparent:true,depthWrite:false})));
  glass.position.y=3.557;mouth.add(glass);
  const actuator=group(mouth,0,3.171,0,Math.sign(x)*(y?.14:.08));
  const mount=new Figure(actuator);
  mount.rod(rail,[-1.14,.354,1.562],[1.14,.354,1.562],.081);
  const jaws=[-1,1].map(sign=>{
    const jaw=group(actuator),hood=new Figure(jaw);
    const profile=[[0,1.566,ink],[0,1.697,rail],[0,1.786,aqua],[0,1.85,rail],
      [.132,1.922,rail],[.382,1.869,signal],[.531,1.702,shell],[.701,1.51,slate],
      [.719,1.418,rail],[.574,1.415,jade],[.086,1.53,ink]];
    for(let i=0;i<18;i++){
      const section=a=>profile.map(([h,d])=>[sign*d*sin(a),h,d*cos(a)]);
      const a=section(i*PI/18),b=section((i+1)*PI/18);
      for(let j=0;j<a.length;j++){
        const k=(j+1)%a.length,col=profile[k][2];
        hood.tri(col,a[j],a[k],b[k]);hood.tri(col,b[k],b[j],a[j]);
      }
      if(i===0||i===17){
        const edge=i===0?a:b,center=[0,.29,(i===0?1:-1)*1.62];
        edge.forEach((p,j)=>hood.tri(steel,p,edge[(j+1)%edge.length],center));
      }
    }
    hood.rod(ink,[.16*sign,.354,1.562],[.665*sign,.354,1.562],.133);
    jaw.position.x=.014*sign;
    cast(hood);return jaw;
  });
  cast(mount);
  coin(f,slate,0,.023,0,1.81,48);
  ribbon(f,[shell,signal],0,.032,0,1.504,.244,32);
  for(let j=0;j<3;j++)ribbon(l,[j===1?light:aqua],0,.039,0,.437+j*.375,.062,40);
  // Lit spiral on the receiver instead of instruction signage.
  for(let j=0;j<16;j++){
    const a=tau*j/16,point=(d,t)=>[sin(t)*d,.041,cos(t)*d];
    f.tri(rail,point(.56,a),point(1.086,a+.23),point(1.115,a+.39));
  }
  cast(f);cast(l,true);
  const wind=group(mouth),swirl=new Figure(wind);
  for(let j=0;j<3;j++)ribbon(swirl,[aqua],0,j*.26,0,.72+j*.074,.027,24);
  cast(swirl,true);
  return {clamp(d){
    const gap=.014+1.051*(smoothstep(d,.52,1.978)-smoothstep(d,4.21,6.253));
    jaws[0].position.x=-gap;jaws[1].position.x=gap;
  },pulse(time,back){
    wind.visible=!reduced?.matches;
    const t=(time*.61)%1;
    wind.position.y=.26+2.05*(back?1-t:t);wind.scale.setScalar(.42+.57*sin(PI*t));
  }};
}
export function straw(root,s){
  const g=group(root);g.name=s>0?'Starboard straw':'Port straw';
  const [[x,z],[u,v]]=station,top=deckHeight;
  const feet=inlet(g,x*s,0,z),crown=inlet(g,u*s,top,v);
  const path=new T.CurvePath();
  const point=(x,y,z)=>new T.Vector3(s*x,y,z);
  let from=point(x,3.93,z);
  const bend=(b,c,d)=>{
    path.add(new T.CubicBezierCurve3(from,point(...b),point(...c),point(...d)));
    from=point(...d);
  };
  // Plumb ends tangent to both bells. A round 90° return keeps the
  // inside edge clear instead of kinking as it approaches the top deck.
  bend([x,6.34,z],[11.12,6.33,13.47],[13.38,7.25,13.47]);
  bend([15.64,8.17,13.47],[16.66,8.25,15.03],[16.66,9.27,17.84]);
  bend([16.66,11.31,23.46],[14.79,13.04,v],[11.68,13.04,v]);
  bend([10.75,13.04,v],[u,12.29,v],[u,top+3.93,v]);
  const lead=3.93-.54,tail=3.93-.54,run=path.getLength(),span=lead+run+tail;
  const centre=(fraction,out)=>{
    const d=fraction*span;
    if(d<lead)return out.set(x*s,.54+d,z);
    if(d>lead+run)return out.set(s*station[1][0],top+.54+span-d,v);
    return path.getPointAt((d-lead)/run,out);
  };
  const count=mobile?51:72,n=mobile?14:18;
  const tube=new T.TubeGeometry(path,count,1.36,n,false);
  const glass=new T.Mesh(tube,localMaterial(new T.MeshPhongMaterial({
    color:0x91efec,specular:0xa2edf8,shininess:47,opacity:.215,transparent:true,depthWrite:false
  })));
  glass.name='Pneumatic glass';g.add(glass);
  const f=new Figure(g),l=new Figure(g);
  const section=(i,r,h)=>{
    const p=path.getPointAt(i/count).addScaledVector(tube.tangents[i],h);
    return Array.from({length:n},(_,j)=>{
      const a=tau*j/n;
      return p.clone().addScaledVector(tube.normals[i],cos(a)*r)
        .addScaledVector(tube.binormals[i],sin(a)*r).toArray();
    });
  };
  let prev;
  for(let i=0;i<=count;i++){
    const rim=section(i,1.372,0);
    if(prev)for(const j of [1,Math.floor(n/2)+1]){
      f.rod(rail,prev[j],rim[j],.046);
    }
    prev=rim;
  }
  for(let j=0;j<=9;j++){
    const i=Math.round(count*j/9);
    const a=section(i,1.347,-.108),b=section(i,1.427,-.108),c=section(i,1.427,.108),d=section(i,1.347,.108);
    f.join(rail,a,b);f.join(j%3?shell:signal,b,c);f.join(ink,c,d);f.join(slate,d,a);
    if(j>0&&j<9)l.join(j%3?aqua:amber,section(i,1.44,-.023),section(i,1.44,.023));
    if(j===2||j===4||j===6){
      const p=path.getPointAt(i/count);
      drum(f,rail,p.x,p.y+1.32,p.z,.109,14.92-p.y-1.32,.109,8);
      drum(f,brass,p.x,p.y+1.357,p.z,.176,.313,.164,8);
    }
  }
  cast(f);cast(l,true);
  const pulse=group(g),ring=new Figure(pulse);
  ribbon(ring,[aqua,light],0,0,0,1.161,.119,32);
  cast(ring,true);const up=new T.Vector3(0,1,0),at=new T.Vector3();
  pulse.name='Pneumatic pulse';
  pulse.visible=false;
  return {
    run(time,level){
      feet.pulse(time,level);crown.pulse(time,!level);
    },
    travel(t,down,pose,model,yaw,p,origin,camera,eye,aim,mark){
      const start=smoothstep(t,0,.62),arrive=smoothstep(t,3.13,4.34);
      const q=travelFraction(T.MathUtils.clamp((t-.35)/3.48,0,1),.22,.25);
      const u=down?1-q:q;
      const hang=smoothstep(q,0,.09)*(1-smoothstep(q,.91,1));
      feet.clamp(u*span);crown.clamp((1-u)*span);
      centre(u,at);
      const slip=(down?-1:1)*.041;
      const progress=((u+slip)*span-lead)/run;
      pulse.visible=progress>0&&progress<1;
      if(pulse.visible){
        path.getPointAt(progress,pulse.position);
        pulse.quaternion.setFromUnitVectors(up,path.getTangentAt(progress));
      }
      const end=down?-s*1.02:PI+s*.75;
      const face=yaw+Math.atan2(sin(end-yaw),cos(end-yaw))*smoothstep(t,.15,3.81);
      p.copy(root.position).add(at);
      p.y-=.54;
      p.lerp(origin,1-start);
      mark.visible=hang<.005;
      pose(face,hang*(-.181+.257*sin(2*PI*q)));
      model.body.rotation.z=reduced?.matches?0:s*hang*.237*sin(tau*q);
      model.tail.rotation.x=-.28+hang*.97;
      for(const {hip,front,sign} of model.legs){
        hip.rotation.x=hang*(front*.45+.141*sin(11*t+sign));
        hip.scale.y=(model.height-.031)/.619*(1-.324*hang);
      }
      // Keep the lens inside the arc, not under the mezzanine or above the hull.
      const dist=camera.aspect<.88?4.12:3.34;
      const phi=.08+1.32*smoothstep(u,.253,.56)-1.26*smoothstep(u,.56,.79);
      camera.position.set(p.x-s*dist*sin(phi),p.y+1.19,p.z-dist*cos(phi));
      camera.position.y=Math.min(camera.position.y,root.position.y+13.71);
      camera.lookAt(p.x,p.y+.63,p.z);
      camera.position.lerp(eye,1-start);camera.quaternion.slerp(aim,1-start);
      if(arrive>0){
        const save=camera.quaternion.clone();
        const target=p.clone().add(new T.Vector3(-4.2*sin(end),2.92,4.2*cos(end)));
        camera.position.lerp(target,arrive);
        camera.lookAt(target.x+sin(end)*5.78,p.y+2.82,target.z-cos(end)*5.78);
        camera.quaternion.slerp(save,1-arrive);
      }
      return t>=4.34?end:null;
    }
  };
}
