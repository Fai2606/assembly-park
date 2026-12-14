import * as T from '../vendor/three.module.min.js';
import {hall} from './passage.js?v=36.2';
import {edge,storey,mailX,mailZ,outlet,place} from './decks.js?v=38';
import {Figure,group,finish,drum,oval,sign,ribbon,cream,red,wine,petrol,bronze,ink,light,foam} from './scenics.js?v=38';

const {PI,sin,cos,abs}=Math,{clamp,smoothstep}=T.MathUtils;
const hub=-11.1,half=2.31,exit=hub+half,back=mailZ-half,r=1.54,lift=1.18;
const gold=0xd4a253,coral=0xb94b41,green=0x21585a;

// One line measured in metres from the top distributor. A lower entrance
// starts at its own station on the same track. The quarter turns are
// inside the three-way housings, so no sealed tube crosses an inlet.
const runs=[],stations=[];
let length=0;
for(let level=3;level>0;level--){
  const y=level*storey+lift;
  stations[level]=length;
  const bends=level===2?
    [[-2,2.3,-14.17],[2.2,4.37,-12.28],[6.68,3.72,-9.62],[11.25,3.55,-11.62],
      [13.28,-.57,-15.33],[11.16,-4.38,-18.33],[6.47,-6.62,-19.24],[.67,-5.83,-18.76]]:
    [[-1,1.97,-11.33],[3.84,.19,-8.8],[8.42,.83,-8.06],[12.54,-1.63,-10.64],
      [12.31,-4.92,-16.01],[8.62,-7.66,-19.18],[3.7,-8.37,-19.63],[-.97,level===1?-7.78:-7.12,level===1?-19.38:-18.94]];
  const finish=level>1?
    [[-5.67,-8.96,-19.91],[-9.43,-11.38,-20.28],[hub,-13.83,-18.38],[hub,-storey,back]]:
    [[-3.46,-8.98,-19.5],[mailX,-11.85,-18.98],[mailX,-13.97,-16.6],[mailX,-storey,outlet]];
  const points=[[exit,0,mailZ],[-5.93,.09,mailZ],...bends,...finish];
  const path=new T.CatmullRomCurve3(points.map(([x,h,z])=>new T.Vector3(x,y+h,z)));
  // Flatten the end tangents at each manifold and nose of the chassis.
  const v=path.points,last=v.length-1;
  const lead=new T.CubicBezierCurve3(v[0],v[0].clone().add(new T.Vector3(1,0,0)),v[1].clone().addScaledVector(path.getTangent(1/last),-.91),v[1]);
  const tail=new T.CubicBezierCurve3(v[last-1],v[last-1].clone().addScaledVector(path.getTangent(1-1/last),.81),
    v[last].clone().add(new T.Vector3(0,0,-.82)),v[last]);
  const spline=path.getPoint.bind(path);
  path.getPoint=(t,out)=>t*last<1?lead.getPoint(t*last,out):t*last>last-1?tail.getPoint(1-last*(1-t),out):spline(t,out);
  path.arcLengthDivisions=640;
  const span=path.getLength();
  runs.push({path,level,span,start:length});
  length+=span+(level>1?half*PI/2:0);
}
export const lineLength=length;
export const inletDistance=level=>stations[level]-edge-exit;
export function linePoint(d,level,out=new T.Vector3()){
  if(d<=stations[level])return out.set(exit+d-stations[level],level*storey+lift,mailZ);
  for(const run of runs){
    if(run.level>level)continue;
    const t=d-run.start;
    if(t<0){
      const a=-t/half;
      return out.set(exit-half*sin(a),run.level*storey+lift,back+half*cos(a));
    }
    if(t<=run.span)return run.path.getPointAt(t/run.span,out);
  }
  return out.set(mailX,lift,outlet+d-length);
}

// Use the same untwisted section for the skid, glazing and rider. Even
// on the return bends the horizon never rolls with the direction change.
function section(){
  const p=new T.Vector3(),dir=p.clone(),side=p.clone(),up=p.clone(),temp=p.clone();
  function set(d,l,sign=1){
    linePoint(d,l,p);
    linePoint(d+.12,l,dir).sub(linePoint(d-.12,l,temp)).normalize().multiplyScalar(sign);
    side.set(-dir.z,0,dir.x).normalize();up.crossVectors(side,dir);
    return frame;
  }
  const at=(s,h)=>[p.x+s*side.x+h*up.x,p.y+h*up.y,p.z+s*side.z+h*up.z];
  const ring=(a,radius=r)=>at(radius*cos(a),radius*sin(a));
  const frame={p,dir,side,up,set,at,ring};
  return frame;
}

export function tubeTrip(level,from,camera){
  const up=level===0,sign=up?-1:1,top=level||3;
  // Start exactly at the entry mat, without easing backwards when a
  // player steps over the trigger. At the other end clear the hoop.
  const a=inletDistance(top)+(up?-2.64:hall.z-from.z+edge);
  const b=length+(up?from.x-hall.x-outlet:3.95),travel=b-a;
  const duration=travel/12.8+1.65;
  const startEye=camera.position.clone(),sight=camera.getWorldDirection(new T.Vector3()).multiplyScalar(4).add(startEye);
  const eye=new T.Vector3(),target=eye.clone(),begin=from.clone(),at=section();
  let age=0;
  // Quadratic speed ramps ease away from the gate and brake before
  // releasing the bear. All intermediate floors are passed without stops.
  const ramp=t=>t*t/(2*1.65);
  return {duration,up,update(dt,p,view){
    age=Math.min(duration,age+dt);
    const left=duration-age;
    const dist=12.8*(age<1.65?ramp(age):left<1.65?duration-1.65-ramp(left):age-.825);
    const d=up?b-dist:a+dist,enter=smoothstep(age,0,.86);
    at.set(d,top,sign);
    const yaw=Math.atan2(at.dir.z,at.dir.x),pitch=Math.asin(at.dir.y);
    const offset=lift-.096*smoothstep(Math.min(age,left),0,1);
    place(p,...at.at(0,-offset));p.lerp(begin,1-enter);
    at.set(d-3.33*sign,top,sign);
    const landing=1-smoothstep(left,0,.8);
    place(eye,...at.at(0,.735+.149*landing));
    at.set(d+1.43*sign,top,sign);
    place(target,...at.at(0,.16-.41*landing));
    view.position.lerpVectors(startEye,eye,enter);
    view.up.set(0,1,0);view.lookAt(target.lerp(sight,1-enter));
    return {yaw,pitch,done:age>=duration};
  }};
}

const tau=2*PI;
function quad(f,c,a,b,d,e){f.tri(c,a,b,d);f.tri(c,b,e,d);}

// Bronze pressure bands sit outside the glass. Short enclosed sections
// pass through enamel jackets, opening onto long views across the atrium.
function spanShell(level,start,len,f,l,glass,approach=false){
  const n=Math.ceil(len/.385),count=24;
  let A=section().set(start,level),B=section();
  for(let i=0;i<n;i++){
    const t=(i+.5)/n;
    B.set(start+(i+1)*len/n,level);
    const enclosed=!approach&&(t>.415&&t<.594||t>.81&&t<.903);
    const paint=level===2?green:coral;
    for(let j=0;j<count;j++){
      const u=j*tau/count,v=(j+1)*tau/count;
      const c=enclosed?(i%12<3?cream:paint):0xb2e7e1;
      quad(enclosed?f:glass,c,A.ring(u),A.ring(v),B.ring(u),B.ring(v));
      if(i%10===0||i===n-1){
        const at=i===n-1?B:A;
        f.rod(i%30?bronze:paint,at.ring(u,r+.024),at.ring(v,r+.024),.062);
        if(j%6===3)oval(l,light,...at.ring(u,r-.068),.05);
      }
    }
    // Twin enamel stringers, a fabric runner and two opal seams.
    for(const side of [-1,1]){
      f.rod(gold,A.at(1.533*side,0),B.at(1.533*side,0),.037);
      for(const [u,v,c] of [[0,.8,petrol],[.8,.86,light],[.86,.985,i%6<3?cream:paint]]){
        const bed=frame=>[frame.at(u*side,-1.14),frame.at(v*side,-1.14)];
        quad(c===light?l:f,c,...bed(A),...bed(B));
      }
    }
    if(i%4===0)f.rod(ink,A.at(-.91,-1.184),A.at(.91,-1.184),.047);
    const tmp=A;A=B;B=tmp;
  }
}

function distributor(room,level){
  const g=group(room,hub,level*storey+lift,mailZ),f=new Figure(g),l=new Figure(g);
  for(const [x,z,opening] of [[1,0,true],[-1,0,true],[0,-1,level<3],[0,1,false]]){
    const point=(a,d,u=0)=>[x*(half+u)+z*d*cos(a),d*sin(a),z*(half+u)-x*d*cos(a)];
    for(let i=0;i<32;i++){
      const a=i*PI/16,b=(i+1)*PI/16;
      const border=a=>point(a,half/Math.max(abs(cos(a)),abs(sin(a))));
      const radius=opening?r:.98;
      quad(f,petrol,border(a),border(b),point(a,radius),point(b,radius));
      f.rod(bronze,point(a,radius),point(b,radius),.082);
      if(i%4===0)oval(l,light,...point(a,radius+.23,.026),.068);
      if(!opening)f.tri(i%4<2?wine:coral,point(a,radius),point(b,radius),point(0,0));
    }
  }
  f.box(ink,0,half+.04,0,2*half,.08,2*half);
  f.box(ink,0,-half-.04,0,2*half,.08,2*half);
  f.box(green,0,-1.204,0,2*half,.124,2*half);
  for(const s of [-1,1])for(const v of [-1,1])drum(f,bronze,half*s,-half,half*v,.088,half*2);
  for(const [i,y] of [half-.07,-half+.08].entries())
    f.box(i?wine:coral,0,y,0,2*half+.16,.19,2*half+.16);
  ribbon(f,[cream,red],0,-1.135,0,1.03,.16,36);
  finish(f,l);
  sign(g,'0'+level,0,0,half+.05,1.23,.68,0,'#712935');
}

function mouth(room,level){
  const g=level?group(room,-edge,level*storey,mailZ,-PI/2):group(room,mailX,0,outlet);
  g.name='Pneumatic post 0'+(level+1);
  const f=new Figure(g),l=new Figure(g);
  for(const side of [-1,1]){
    drum(f,green,side*1.755,0,0,.153,3.52);
    for(const h of [.08,.26,2.65,3.08,3.45])drum(f,bronze,side*1.755,h,0,.17,.08);
    oval(l,light,side*1.755,3.66,0,.114);
  }
  for(let i=0;i<48;i++){
    const p=(j,d,h)=>[d*cos(j*PI/24),lift+d*sin(j*PI/24),h];
    for(const [radius,h,size,c] of [[1.65,-.14,.155,green],[1.631,.09,.12,i%6<3?coral:cream],[1.484,.18,.035,light]]){
      (c===light?l:f).rod(c,p(i,radius,h),p(i+1,radius,h),size);
    }
    if(!(i%3))oval(f,gold,...p(i,1.746,.177),.056);
  }
  f.block(wine,0,3.473,.01,3.55,.727,.31,.13);
  sign(g,level?'POST   ↓   01   LOBBY':'POST   ↑   04   PRISM',0,3.483,.176,3.32,.568,0,'#7f3031');
  f.box(petrol,0,.026,1.126,2.22,.033,2.29);
  for(const s of [-1,1]){
    f.box(gold,s*1.106,.046,1.13,.027,.018,2.27);
    for(let j=0;j<3;j++){
      const a=.332+j*.63,at=(x,z)=>[x*s,.05,z+a];
      quad(l,j===2?cream:foam,at(0,0),at(.77,.294),at(0,.13),at(.77,.424));
    }
  }
  finish(f,l);
}

export function pneumaticPost(room){
  const shell=group(room),f=new Figure(shell),l=new Figure(shell),glass=new Figure(shell);
  shell.name='Pneumatic line · 04 to 01';
  for(const run of runs){
    const {level,start,span}=run;
    distributor(shell,level);mouth(shell,level);
    spanShell(level,inletDistance(level),edge+hub-half,f,l,glass,true);
    spanShell(level,start,span,f,l,glass);
  }
  mouth(shell,0);finish(f,l);
  const pane=glass.finish().children.at(-1);
  pane.material=new T.MeshPhongMaterial({color:0xa4e6e3,transparent:true,opacity:.113,shininess:75,
    specular:0xe4e7da,side:T.DoubleSide,depthWrite:false});
}
