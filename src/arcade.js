import {Lacquer,pine,ice,silver,midnight,ruby,coral} from './disco-lacquer.js';
import {bumpers,cushions,machine,makeRun,batLength,batX,batZ,batBase,batTip} from './pinball.js?v=75';
import {returnLine} from './arcade-return.js';
import * as T from '../vendor/three.module.min.js';
import {Figure,group,finish,drum,oval,performer,floorShade,
  ink,sides,PI,sin,cos,tau} from './scenics.js?v=54';
import {band} from './thalassa.js?v=54';
import {table} from './arcade-plan.js';
import {bonus} from './arcade-bonus.js';
import {cabinet} from './arcade-cabinet.js';
const {scale}=table;
const steel=0x698398,gilt=0xb9def1,plum=0x162e5c,velvet=0xcd2447,rose=0xcd3658,mint=0x7bd9c8;
const petrol=0x12575f,bronze=0x315568,red=0xbb2345,wine=0x224679,cream=0xfffaf0,light=0xf1ffff;
const {hypot,min,max}=Math;
// Low red flippers and sprung, illuminated mushroom bumpers. The musicians
// ride the caps, so every bounce moves the performer and its feet together.
function playfield(stage,game){
  const f=new Figure(stage),move=[];
  // Flush inlay under the low, walkable ball guides. No raised rail
  // running through the bridge or across the sweep of the moving bats.
  for(const [x,z,u,v] of cushions){
    if(z>3&&v>3)continue;
    const high=min(v,3.43);
    const len=hypot(u-x,high-z);
    const at=(a,b,r)=>[a+r*(high-z)/len,.021,b-r*(u-x)/len];
    const p=at(x,z,-.052),q=at(x,z,.052),r=at(u,high,-.052),t=at(u,high,.052);
    f.tri(steel,p,q,r);f.tri(steel,r,q,t);
  }
  for(const s of sides){
    const x=s*batX,z=batZ;
    // Countersunk spindle with an enamel dial indicating the bat travel.
    drum(f,ink,x,.021,z,.742,.036,.717,48);
    drum(f,bronze,x,.057,z,.697,.036,.662,48);
    drum(f,plum,x,.093,z,.646,.022,.628,48);
    band(f,gilt,x,.116,z,.58,.011,48);
    for(let i=0;i<16;i++){
      const a=i*tau/16;
      drum(f,i%4?steel:cream,x+.531*cos(a),.116,z+.531*sin(a),i%4?.016:.029,.009,.015,8);
    }
    drum(f,steel,x,.112,z,.45,.051,.41,36);
    drum(f,ink,x,.163,z,.36,.062,.36,32);
    drum(f,gilt,x,.225,z,.338,.043,.292,32);
    for(const [r,w,c] of [[1.58,.018,steel],[1.739,.04,gilt],[1.793,.014,steel]]){
      band(f,c,x,.024,z,r,w,28,false,-s*PI/2-.51,.95);
    }
    for(let i=0;i<=12;i++){
      band(f,i%3?steel:cream,x,.025,z,1.61,i%3?.048:.106,1,false,-s*PI/2-.498+i*.076,.009);
    }
    const bat=group(stage,x,.285,z);
    const stick=new Figure(bat),lit=new Figure(bat);
    // Sweep continuous profiles around the rubber. The nose, side and
    // chamfer share a boundary, including the two tangent transitions.
    const tangent=Math.acos((batTip-batBase)/batLength);
    function loop(h,r){
      const pts=[];
      for(const k of [0,1])for(let j=0;j<=18;j++){
        const a=k?tangent+2*(PI-tangent)*j/18:tangent*(j/9-1);
        const t=(k?batTip:batBase)+r;
        pts.push([s*(t*cos(a)-batLength*k),h,t*sin(a)]);
      }
      return pts;
    }
    let last=loop(-.12,-.04);
    for(const [y,r,c] of [[-.065,0,velvet],[.024,0,red],[.044,.02,rose],[.142,.02,rose],
      [.162,0,red],[.241,0,velvet],[.269,-.012,gilt],[.295,-.028,gilt],[.33,-.064,cream]]){
      const p=loop(y,r);
      stick.join(c,last,p);last=p;
    }
    for(let j=1;j<last.length-1;j++)stick.tri(cream,last[0],last[j],last[j+1]);
    // A sprung chrome collar and a domed lens sit above a ribbed rubber belt.
    for(const [y,r,h,top,c] of [[.33,.297,.021,.288,bronze],[.351,.264,.02,.248,gilt],
        [.371,.231,.021,.212,ink],[.392,.173,.012,.157,bronze]])drum(stick,c,0,y,0,r,h,top,32);
    oval(lit,light,0,.404,0,.149,.045,.149,24,5,0,PI/2);
    for(const h of [.061,.089,.117]){
      stick.join(0xa51839,loop(h,.022),loop(h+.011,.022));
    }
    for(const j of sides){
      for(const [k,r,h] of [[.35,.038,.238],[1.99,.025,.084]]){
        drum(stick,steel,-s*k,.33,j*h,r,.008,r*.87,10);
        stick.box(ink,-s*k,.339,j*h,r*1.25,.002,.007);
      }
      stick.rod(steel,[s*-.414,.332,j*.216],[s*-1.893,.332,j*.094],.01,.008);
      for(let i=0;i<3;i++){
        const u=.458+i*.244;
        stick.rod(i===0?wine:red,[-s*u,.332,j*(.133-.016*i)],[-s*(u+.157),.332,0],.024,.031,8);
      }
    }
    stick.rod(red,[-s*1.25,.332,0],[-s*1.93,.332,0],.044,.012);
    floorShade(bat,-.252,[[-s*.91,0,1.66,.568,.56]]);
    finish(stick,lit);
    const paddle=game.bats[s===-1?0:1];
    move.push(()=>{bat.rotation.y=s*paddle.angle;});
  }
  for(const [i,[x,z,kind]] of bumpers.entries()){
    const cap=group(stage,x,.61,z),foot=new Lacquer(stage),top=new Lacquer(cap);
    // Spring-mounted plunger. Contact is on the rubber edge.
    foot.rings(x,0,z,[[.87,0,midnight],[.917,.049,pine],[.921,.109,steel],[.874,.16,silver],
      [.772,.186,midnight],[.643,.21,pine],[.569,.39,steel],[.55,.52,gilt],[.55,.74,midnight]],32,false);
    foot.flush('Bumper spring');
    top.rings(0,0,0,[[.548,-.144,ink],[.779,-.139,pine],[.837,-.093,gilt],[.856,-.052,i%2?petrol:ruby],
      [.857,.076,i%2?mint:coral],[.872,.091,ice],[.874,.136,ice],[.852,.167,silver],[.761,.21,steel],
      [.741,.215,midnight],[.485,.215,pine],[.452,.215,midnight],[.305,.215,midnight],[.302,.215,coral],
      [.001,.215,ruby]],36,false);
    top.flush('Plunger');
    const guest=group(cap,0,.215,0,-x*.28);
    const {head,neck}=performer(guest,kind,kind==='pig'?.65:.8,1);
    floorShade(cap,.221,[[0,0,.57,.42,.82]]);
    move.push(p=>{
      const t=p*2+i*tau/3,bounce=max(0,sin(t));
      cap.position.y=.63-.084*bounce**3-.102*game.impacts[i];
      guest.rotation.y=-.174*x+.29*sin(t/4);
      head.rotation.x=.22*cos(t);
      if(neck)neck.rotation.x=.16+.21*sin(t);
    });
  }
  finish(f);
  floorShade(stage,.025,bumpers.map(([x,z])=>[x,z,1.78,1.69,.594]));
  return p=>{for(const run of move)run(p);};
}


export function* pinballHall(room){
  const stage=group(room,0,0,-table.lift*scale);
  stage.scale.setScalar(scale);stage.name='Silver Arcade';
  const run=makeRun(),game=machine(run,[]);
  const glow=yield* cabinet(stage);
  const bats=playfield(stage,game);yield;
  const sync=returnLine(stage,run,game);yield;
  const secret=bonus(stage,game.stats);
  let phase=0;
  function update(time,x,d,y,step=0){
    phase=time*2.35;
    secret.step(step,x/scale,d/scale+table.lift,y);
    glow(time,game.stats);
  }
  update.impact=()=>secret.impact;
  update.support=secret.support;
  // Finish physics after the player has moved. The props are built in
  // scaled stage space, while the cat and all its bones are in world space.
  const pivot=new T.Vector3(),inverse=new T.Matrix4(),parts=Array.from({length:8},()=>new T.Vector3());
  const point=(i,bone,x,y,z,r)=>{
    const p=parts[i];
    p.set(x,y,z).applyMatrix4(bone.matrixWorld).applyMatrix4(inverse);
    p.r=r;
  };
  update.bats=game.bats;
  update.playfield=(cat,dt)=>{
    const {body,head,girth,length,legs}=cat;
    stage.updateWorldMatrix(true,false);
    inverse.copy(stage.matrixWorld).invert();
    cat.root.updateWorldMatrix(true,true);
    const size=cat.root.scale.x/scale;
    point(0,body,0,0,0,size*.225*girth);
    point(1,body,0,0,-.322*length,size*.23*girth);
    point(2,body,0,.07,.296*length,size*.207*girth);
    point(3,head,0,.02,.034,size*.196);
    for(let i=0;i<legs.length;i++)point(4+i,legs[i].hip,0,-.54,.04,size*.086);
    pivot.setFromMatrixPosition(cat.root.matrixWorld).applyMatrix4(inverse);
    const impact=game.advance(dt,pivot.x,pivot.z,pivot.y,parts);
    sync();
    bats(phase);
    return impact;
  };
  return update;
}
