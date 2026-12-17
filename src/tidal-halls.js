import * as T from '../vendor/three.module.min.js';
import {Figure,drum,cos,sin,tau,sides} from './scenics.js?v=54';
import {limestone,stone,marble,shade,shadow,kelp,rose,band,fan} from './thalassa.js?v=54';
import {sanctuary} from './sea-king.js?v=54';

export const columns=sides.flatMap(s=>[...[8.3,15.6,22.9].flatMap(x=>[13,-13].map(z=>[x*s,z])),
  ...[-6.5,0,6.5].map(z=>[22.9*s,z])]);
export const broken=sides.flatMap(s=>Array.from({length:9},(_,i)=>
  [s*(i<6?34:44),-25+(i<6?i*10:(i-6)*19),[7,14,2.3,9,3.6,6.2,5,10,2.5][s===1?i:8-i]]));

function colonnade(f,x,z){
  for(const [y,r,rr,h,c] of [[4.45,2.34,2.34,.44,stone],[4.89,2.11,1.81,.42,marble],
    [5.31,1.87,1.81,.25,shade],[21.1,1.57,1.62,.32,stone],[21.42,1.81,1.81,.19,marble],
    [21.61,1.79,2.36,.61,stone],[22.22,2.36,2.37,.18,marble]])drum(f,c,x,y,z,r,h,rr,24);
  // Sixteen shallow flutes, a slight swell and narrower upper drums.
  const ring=(y,r)=>Array.from({length:32},(_,j)=>{
    const a=tau*j/32,d=r*(j%2?.945:1);
    return [x+d*sin(a),y,z+d*cos(a)];
  });
  const rows=[[5.56,1.78],[10.8,1.79],[16,1.68],[21.1,1.52]].map(([y,r])=>ring(y,r));
  for(let k=0;k<3;k++)for(let j=0;j<32;j++){
    const a=rows[k],b=rows[k+1],m=(j+1)%32,c=j%2?stone:marble;
    f.tri(c,a[j],b[j],a[m]);f.tri(c,a[m],b[m],b[j]);
  }
  f.block(stone,x,22.71,z,4.91,.69,4.91,.06);
}
function pediment(f){
  f.block(shade,0,23.5,0,50.94,1,31.45,.045);
  f.box(marble,0,24.12,0,51.27,.28,31.76);
  f.box(stone,0,25.04,0,50.8,1.58,31.24);
  f.box(marble,0,26,0,52,.44,32.32);
  f.box(shade,0,26.36,0,52.61,.32,32.57);
  f.box(marble,0,26.65,0,52.96,.3,32.84);
  for(const s of sides){
    for(let j=-8;j<=8;j++){
      for(let k=-1;k<=1;k++)f.box(shade,j*3.04+.42*k,25.04,s*15.73,.31,1.54,.23);
      f.box(marble,j*3.04,24.39,s*15.84,1.41,.16,.32);
      for(let k=-1;k<=1;k++)f.box(stone,j*3.04+.92*k,25.78,s*15.98,.6,.24,.58);
    }
    f.tri(shade,[-26,26.8,15.43*s],[26,26.8,15.43*s],[0,34.13,15.43*s]);
    f.tri(stone,[0,34.13,-16.2],[0,34.13,16.2],[s*26.42,26.72,-16.2]);
    f.tri(stone,[s*26.42,26.72,16.2],[0,34.13,16.2],[s*26.42,26.72,-16.2]);
    for(const a of sides){
      for(let j=0;j<2;j++)f.rod(j?marble:stone,[0,33.74+.49*j,16*s],[a*26.7,26.51+.49*j,16*s],j?.33:.46,j?.33:.46,8);
    }
    // Low relief of a conch between two leaping dolphins.
    for(let i=0;i<13;i++){
      const a=(i-6)*.186;
      f.rod(i%2?stone:marble,[0,27.1,s*15.64],[4.56*sin(a),27.1+4.56*cos(a),s*15.64],.12,.41,8);
    }
    for(const a of sides){
      const pt=(x,y)=>[x*a,27+y,15.65*s];
      const curve=[[5.1,1.5,.09],[6.37,1.72,.37],[7.38,2.35,.86],[9,2.38,.92],[11,1.6,.61],[12.6,.77,.32],[14,.87,.1]];
      for(let j=1;j<curve.length;j++){
        const u=curve[j-1],v=curve[j];f.rod(stone,pt(...u),pt(...v),u[2],v[2],8);
      }
      f.tri(marble,pt(8,2.61),pt(10.4,3.78),pt(10.1,2.21));
      f.tri(marble,pt(7,.32),pt(9.25,2.2),pt(8,2));
      for(const t of sides)f.tri(marble,pt(13.5,.89),pt(15.85,.98+t*.85),pt(14.35,1.04));
    }
  }
}
function stairs(f){
  // Four flights surround a real aperture. No plate beneath the statue.
  for(let i=0;i<8;i++){
    const x=30.68-i*.67,z=21.18-i*.67,y=.28+.56*i;
    for(const s of sides){
      f.box(i%3?stone:shade,0,y,s*(z+5)/2,x*2,.56,z-5);
      f.box(i%3?stone:shade,s*(x+5)/2,y,0,x-5,.56,10);
    }
  }
  const ring=(y,r,square=false)=>Array.from({length:40},(_,j)=>{
    const a=tau*j/40,d=square?r/Math.max(Math.abs(sin(a)),Math.abs(cos(a))):r;
    return [d*sin(a),y,d*cos(a)];
  });
  f.join(stone,ring(4.48,5,true),ring(4.48,4.06));
  f.join(shadow,ring(0,4.06),ring(4.48,4.06));
  band(f,marble,0,4.492,0,4.08,.34,40);
}
// A former harbour rather than a second symmetrical building. Drums
// lie on their sides, grass roots between displaced paving blocks.
function harbour(f){
  let seed=917;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(const [x,z,h] of broken){
    f.block(shade,x,.47,z,5.4,.94,5.4,.1);
    const n=Math.ceil(h/3.65);
    for(let j=0;j<n;j++){
      const r=1.86-j*.08;
      drum(f,j%2?stone:shade,x,.94+j*h/n,z,r,h/n-.04,r-.08,14);
    }
    if(h>9)f.block(stone,x,h+1.23,z,4.33,.58,4.33);
    if(h<8)f.rod(stone,[x+3.2,1.45,z-.85],[x+6,1.47,z+2.38],1.52,1.44,12);
    if(h<10)fan(f,x-.31,h+.91,z,2.5,h<4?kelp:rose,h);
  }
  for(let j=0;j<15;j++)for(let i=-10;i<=10;i++){
    const x=5.5*i,z=5*j-33;
    if((Math.abs(x)<31&&Math.abs(z)<22)||z>21&&x< -13||rnd()>.65)continue;
    f.block(rnd()<.6?stone:shade,x+.47*rnd(),-.24+.33*rnd(),z+.41*rnd(),4.99,.81,4.6,.12);
  }
  for(let j=0;j<159;j++){
    const x=rnd()*114-57,z=rnd()*76-35;
    if(Math.abs(x)<31&&Math.abs(z)<21||z>19&&x< -16)continue;
    const h=.35+1.93*rnd();
    f.form([stone,shade,shadow][j%3],x,0,z,[[-.22,h*1.9,h*1.69],[h*.74,h*1.46,h*1.49,.2],[h,h*.86,h*.77,.28,-.22]],.33);
    if(j%5===0)fan(f,x+1.47,0,z,h+1.83,j%2?rose:kelp,x);
    for(let k=0;k<5;k++){
      const X=x-1.27+rnd(),Z=z+.5*rnd();
      f.tri(k%2?kelp:0x80995e,[X,0,Z],[X+.36,0,Z],[X+.4+rnd(),.87+1.9*rnd(),Z+.36]);
    }
  }
}
export function* tidalHalls(parent){
  const f=new Figure(parent);
  stairs(f);harbour(f);limestone(f);yield;
  const roof=new Figure(parent);
  for(const [x,z] of columns){
    colonnade(roof,x,z);
  }
  pediment(roof);limestone(roof);
  yield;
  const king=sanctuary(parent);
  return state=>king(state);
}
