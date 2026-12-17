import * as T from '../vendor/three.module.min.js';
import {footSwitch,contactRing} from './treadles.js?v=54';
import {foliage,fritillary} from './arboretum.js?v=54';
import {Figure,group,finish,drum,oval,arch,hose,ribbon,checks,coin,sign,performer,
  bronze,ink,petrol,sea,wine,red,cream,light,lemon,salmon,foam,sides,PI,sin,cos,tau} from './scenics.js?v=54';

const shades=[0xb94549,0xe29474,0xffefd2,0xdbac52,0x993d51];
const leaves=[0x356752,0x75a46c,0x264e47,0x588246,0x477660];
// Ribbed petals fold back from a narrow bud. Scaled clusters share a stem.
function bloom(g,x,y,z,size,j){
  const head=group(g,x,y,z,j*.713),f=new Figure(head);
  head.rotation.x=.4+.36*cos(j);
  for(let i=0;i<8;i++){
    const a=i*2.4,r=i>4?.62:1;
    const tip=(t,u)=>[(r*t*cos(a)-u*sin(a))*.99,.39*t*t+.34*(1-r)*t-.26*u*u,r*t*sin(a)+u*cos(a)];
    for(let k=0;k<6;k++)for(const s of sides){
      const p=t=>tip(t,r*.39*s*sin(t*PI)**.6);
      const a=k/6,b=(k+1)/6;
      f.tri(shades[(j+(i>4?1:0))%5],tip(a,0),p(a),p(b));
      f.tri(shades[(j+(i>4?1:0))%5],tip(a,0),p(b),tip(b,0));
      if(s===1&&k<5)f.tri(0xf6c179,tip(a,0),tip(b,0),tip(b,.024));
    }
  }
  for(let k=0;k<7;k++){
    const u=.146*cos(2.4*k),v=.146*sin(2.4*k),h=.29+.13*cos(k);
    f.rod(cream,[0,0,0],[u,h,v],.018,.012,5);
    oval(f,lemon,u,h,v,.055,.081,.055,6,4);
  }
  f.finish();head.scale.setScalar(size);
  return b=>head.scale.set(size*(.076+.924*b),size*(.33+.67*b),size*(.076+.924*b));
}
const plots=[[-4.8,2.8,-4.65,1.05],[-.6,-3.26,-.54,-.88],[4,-.43,3.99,2.42]];
export function* press(root,h){
  const f=new Figure(root),l=new Figure(root),sections=[],butterflies=[];
  checks(f,0x90afa3,22.83,12.39,0,0,.084,.72);
  for(const z of [-5.83,5.87])for(let k=0;k<5;k++){
    const x=4.48*(k-2);
    arch(f,[petrol],x,4.34,z,2.07,.146,.23,30);
    arch(f,[bronze],x,4.34,z,1.924,.044,.23,26);
    for(const s of sides)drum(f,petrol,x+2.12*s,.08,z,.104,4.32);
    for(let i=0;i<7;i++){
      const a=PI*(i+1)/8;
      f.rod(0xcc9651,[x,4.27,z],[x+cos(a)*1.96,4.34+sin(a)*1.96,z],.024);
    }
    f.rod(cream,[x,4.31,z-.14],[x,4.31,z+.14],.34);
  }
  sign(root,'P O L L I N A T I O N    /    03',0,4.026,-5.67,7.18,.68,0,'#16433e','#ffedbe');
  // A suspended rack loops between the three collector bells.
  const line=[];
  for(let i=0;i<=44;i++){
    const a=tau*i/44;
    line.push([6.42*cos(a)-1.23,7.04+.59*sin(a*3),3.87*sin(a)]);
  }
  const belt=new T.CatmullRomCurve3(line.slice(0,-1).map(p=>new T.Vector3(...p)),true);
  for(const s of sides)hose(f,[bronze],.053,line.map(([x,y,z])=>[x,y+.29*s,z]),96);
  for(const [x,y,z] of line.slice(0,-1).filter((_,i)=>i%4===0))if(z> -2||x< -1.9){
    drum(f,bronze,x,y-.3,z,.028,h-y-.01);
    drum(f,lemon,x,y-.32,z,.105,.16);
  }
  const carriers=[];
  for(let k=0;k<7;k++){
    const carrier=group(root),b=new Figure(carrier);
    for(const s of sides){
      b.rod(bronze,[s*.32,0,0],[s*.32,-1.32,0],.026);
      b.rod(ink,[s*.32,.14,-.124],[s*.32,.14,.124],.174);
    }
    drum(b,k%2?red:petrol,0,-1.67,0,.31,.44,.51);
    drum(b,cream,0,-1.3,0,.51,.093,.533);
    for(let i=0;i<13;i++){
      const a=i*2.4,r=.41+.23*sin(i*1.7);
      for(const s of sides)b.tri(leaves[i%5],[0,-1.22,0],
        [r*cos(a),-.97+.32*cos(i),r*sin(a)],[.29*cos(a+s*.45),-.93,.29*sin(a+s*.45)]);
    }
    b.finish();carriers.push(carrier);
  }
  finish(f,l);yield;
  // Vines pinned to wires above the street windows, not across the stair slot.
  const vines=new Figure(root);
  for(let n=0;n<14;n++){
    const x=-10.55+n*1.26,z=n%2?-5.37:5.48;
    if(Math.abs(x)<1.75||z<0&&x>-2.18)continue;
    const at=i=>[x+.09*cos(i),10.76-i*.26,z+.15*sin(i)];
    for(let i=0;i<14+n%9;i++){
      const [u,y,v]=at(i),s=i%2?1:-1,r=.15+.21*sin(i+n)**2;
      vines.rod(0x486749,at(i),at(i+1),.018,.022,5);
      for(const k of sides)vines.tri(leaves[(n+i+(k+1)/2)%5],at(i),[u+s*r,y-.27,v+.16],[u+s*.18,y-.067,v+.14*k]);
      if(i%5===0)oval(vines,shades[(n+i)%5],u,y-.051,v,.079,.153,.09,7,4);
    }
  }
  vines.finish();
  for(const [x,z,k,size] of [[-9.8,3,0,2.2],[-9.7,-1,2,2.9],[-9.76,-3.5,1,2.7],[-6.34,-4,0,2.45],[-4.47,-4.3,1,1.98],
    [-2.41,-4.06,2,1.6],[-6.63,3.03,3,1.52],[5.17,-1.36,0,1.99],[2.76,-1.42,1,1.42]]){
    foliage(root,x,z,size,k,.735);
    if(k%2===0)yield;
  }
  for(const [i,[x,z,a,d]] of plots.entries()){
    const g=group(root,x,0,z),b=new Figure(g),bulbs=new Figure(g);
    for(const [c,r,y] of [[petrol,.82,.739],[bronze,.74,.884],[wine,.654,1.035],[cream,.69,1.154]])
      drum(b,c,0,y,0,r,.153,r+.018);
    const heads=[];
    for(let k=0;k<7;k++){
      const u=k?.74*cos(k*2.4):0,v=k?.69*sin(k*2.4):0,y=k?1.64+.61*sin(k*2)**2:2.76;
      b.rod(leaves[2],[0,1.22,0],[u,y,v],.043,.026);
      heads.push(bloom(g,u,y,v,k?.37:1.01,k+i));
    }
    const ring=group(g,0,4.9),p=new Figure(ring);
    drum(b,bronze,0,5.36,0,.07,i===1?4.62:5.63);
    for(let j=0;j<16;j++){
      const u=.964*cos(j*PI/8),v=.964*sin(j*PI/8);
      p.rod(j%2?sea:bronze,[0,.55,0],[u,0,v],.044);
      p.rod(cream,[u,.01,v],[u,-.15,v],.102,.058);
    }
    ribbon(p,[wine,cream],0,.013,0,.83,.24,32);p.finish();
    hose(b,[petrol,cream],.087,[[0,5.33,0],[0,5.94,0],[1.03,6.26,-.48],[1.25,5.27,-.61],[1.35,1.05,-.53]],24);
    const cap=group(root,a,.125,d),pad=new Figure(cap);
    ribbon(bulbs,[light,bronze],a-x,.107,d-z,.679,.111,32);
    drum(pad,petrol,0,-.15,0,.678,.19,.65);
    for(let n=0;n<6;n++)coin(pad,cream,.28*cos(n*PI/3),.044,.28*sin(n*PI/3),.125);
    coin(pad,lemon,0,.046,0,.112);
    pad.finish();finish(b,bulbs);
    const spray=group(g),r=new Figure(spray);
    for(let j=0;j<47;j++)oval(r,0x92e3df,.82*cos(j*2.4),-3*j/47,.82*sin(j*2.4),.023,.114,.023,5,3);
    r.finish();
    const glow=contactRing(root,a,.113,d,.68,.112);
    const plate=footSwitch(.8,.57,.225,.1,key=>{
      cap.position.y=key.height-.04;
      glow.press(key);
    });
    sections.push({a,d,ring,heads,plate,spray,wet:0,open:0});
    butterflies.push(fritillary(root,x,3.66,z,.44,i*2.41));
    yield;
  }
  const topBeds=[];
  for(const s of sides){
    for(const x of s>0?[-7,0,7]:[-7]){
      for(let j=0;j<6;j++){
        const u=x+j*.93-2.36;
        topBeds.push({x:u,z:s*2.26,flower:bloom(root,u,h+1.27,s*2.26,.52,j+(s+1))});
      }
    }
    yield;
  }
  const keeper=group(root,-8.86,h,0,PI/2),{head}=performer(keeper,'goose',1.18,1);
  let t=0;
  function update(dt,x,z,y,canPress,step=dt){
    t+=dt;
    head.rotation.x=.15+.22*sin(2*t);
    butterflies.forEach(beat=>beat(t));
    carriers.forEach((car,k)=>car.position.copy(belt.getPointAt((k/7+t*.031)%1)));
    for(const {x:a,z:d,flower} of topBeds)flower(.42+.58*(1-T.MathUtils.smoothstep(Math.hypot(x-a,z-d),2.17,4)));
    for(const s of sections){
      s.plate.step(step,canPress&&Math.abs(y)<.26?Math.hypot(x-s.a,z-s.d):Infinity);
      s.wet=s.plate.lit?11:Math.max(0,s.wet-dt);
      s.spray.visible=s.wet>8.3;
      s.spray.position.y=4.88-(t*2.81)%.47;
      s.open=T.MathUtils.damp(s.open,s.wet?1:0,s.wet?2.84:.84,dt);
      s.ring.rotation.y=t*.5+s.open*3.7;
      s.heads.forEach((flower,i)=>flower(.084+.916*T.MathUtils.smoothstep(s.open,0,.56+i*.068)));
    }
  }
  function support(x,z,low){
    for(const {a,d,plate} of sections){
      const dist=Math.hypot(x-a,z-d);
      if(dist<1.08)return plate.support(dist,low);
    }
    return low;
  }
  return {update,support,get impact(){return Math.max(0,...sections.map(s=>s.plate.impact));}};
}
