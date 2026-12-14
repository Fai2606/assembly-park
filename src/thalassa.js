// Carved limestone, oxidised copper, glass and gold leaf.
import * as T from '../vendor/three.module.min.js';
import {Figure,group,finish,drum,oval,hose,arch,cos,sin,PI,tau,sides} from './scenics.js?v=38';
import {localMaterial} from './rooms.js?v=38';
export const stone=0x83aba0,marble=0xcde0bf,jade=0x338885,slate=0x34616a,ink=0x132f43,
  gilt=0xe4ad57,patina=0x23636b,brass=0xad7242,mint=0x68ffdf,gold=0xffdb81,pink=0xff8779,
  ice=0xb6e6ff,blue=0x5cbcff,rose=0xc86050;
export function band(f,c,x,y,z,r,w,n=48,vertical=false,phase=0,end=tau){
  let prev;
  for(let i=0;i<=n;i++){
    const a=i*end/n+phase;
    const p=d=>vertical?[x+d*sin(a),y+d*cos(a),z]:[x+d*sin(a),y,z+d*cos(a)];
    const edge=[p(r),p(r+w)];
    if(i){
      const col=Array.isArray(c)?c[(i-1)%c.length]:c;
      f.tri(col,prev[0],edge[0],edge[1]);f.tri(col,edge[1],prev[1],prev[0]);
    }
    prev=edge;
  }
}
// Faceted, uneven cut with a crown, lower pavilion and a luminous vein.
export function crystal(f,c,x,y,z,r,h){
  const pt=(i,s,v,t=0)=>[x+r*s*sin(i*PI/3+t),y+h*v,z+r*s*cos(i*PI/3+t)];
  for(let i=0;i<6;i++){
    const u=pt(i,1,.2),v=pt(i+1,1,.2),a=pt(i,.77,.73,.28),b=pt(i+1,.77,.73,.28);
    f.tri(c[i%3],u,v,[x,y,z]);
    f.tri(c[(i+1)%3],u,v,a);f.tri(c[i%3],a,v,b);f.tri(c[(i+2)%3],a,b,[x,y+h,z]);
  }
}
export function column(f,l,x,z,h,r=1,lit=mint){
  for(const [y,rad,height,top,c] of [[0,1.62,.64,1.62,slate],[.64,1.44,.48,1.24,stone],
    [1.12,1.21,.18,1.21,gilt],[1.3,1,h-3.48,.8,stone],[h-2.18,1,.26,1,brass],
    [h-1.92,1.06,1.2,1.56,slate],[h-.72,1.6,.22,1.6,gilt],[h-.5,1.7,.5,1.7,marble]]){
    drum(f,c,x,y,z,rad*r,height,r*top,14);
  }
  for(let j=0;j<12;j++){
    const a=j*tau/12,pt=(d,y)=>[x+r*d*sin(a),y,z+r*d*cos(a)];
    const c=j%3===0?brass:marble;
    f.rod(c,pt(.97,1.36),pt(.78,h-2.23),.094*r,.069*r,5);
    f.tri(gilt,pt(1.12,h-2.04),[x+1.43*r*sin(a-.19),h-.81,z+1.43*r*cos(a-.19)],
      [x+1.43*r*sin(a+.19),h-.81,z+1.43*r*cos(a+.19)]);
  }
  for(const y of [1.49,h-2.45])drum(l,lit,x,y,z,(y<2?1.1:.94)*r,.095,undefined,16);
}
export function portal(parent,x,z,angle=0,c=mint,grand=false){
  const p=group(parent,x,0,z,angle),f=new Figure(p),l=new Figure(p);
  arch(f,[slate,jade,stone,jade],0,9,0,6.92,1.09,1.3,36);
  arch(f,[brass],0,9,0,8.01,.25,1.46,44);
  arch(l,[c],0,9,0,6.87,.13,1.49,48);
  arch(f,[marble],0,9,0,7.15,.12,1.39,44);
  for(const s of sides){
    f.box(slate,s*7.58,4.5,0,1.18,9,1.3);
    f.box(gilt,s*7.22,4.5,0,.17,9,1.45);
    l.box(c,s*6.94,4.5,0,.13,9,1.46);
    f.box(stone,s*7.65,8.96,0,1.78,.35,1.72);
    for(let i=0;i<6;i++)f.box(jade,s*7.69,.72+1.45*i,.71,.42,1.29,.16);
    if(grand)column(f,l,s*9.9,1,18.5,.96,c);
  }
  for(let j=0;j<=18;j++){
    const a=(j+.5)*PI/19;
    oval(l,j%2?gold:c,7.62*cos(a),9+7.62*sin(a),.7,.11,.12,.1,6,4);
  }
  crystal(l,[c,ice,gold],0,15,.87,.47,1.94);
  finish(f,l);return p;
}
// Inlaid compass medallion, drawn as single-sided strips just above stone.
export function compass(f,l,x,y,z,r,c=mint,n=16){
  band(f,gilt,x,y,z,r*.94,r*.035);band(f,[jade,slate],x,y,z,r*.79,r*.148,n*2);
  band(l,c,x,y,z,r*.744,.064);band(f,gilt,x,y,z,r*.26,.085);
  const p=(a,s)=>[x+r*s*sin(a),y,z+r*s*cos(a)];
  for(let i=0;i<n;i++){
    const a=i*tau/n,v=p(a,i%2?.48:.715);
    for(const s of sides)f.tri(s>0?stone:brass,p(a,.28),p(a+s*.156,.36),v);
  }
}
// A fan coral is built from branching ribbons, so the silhouette stays
// delicate even in the shallowest layer of the fog.
export function fan(f,x,y,z,r,col=rose,seed=0){
  function branch(a,b,angle,length,i){
    const next=[a[0]+length*sin(angle),a[1]+length*cos(angle),a[2]+.1*length*sin(3*angle+seed)];
    const tip=[next[0]+.12*length,next[1],next[2]+.028*r];
    f.tri(col,a,b,next);f.tri(col,b,tip,next);
    if(i)for(const s of sides)branch(next,tip,angle*.8+s*(.29+.22*sin(seed+i)),length*(s===1?.79:.73),i-1);
  }
  for(let i=-1;i<=1;i++)branch([x,y,z],[x+.12*r,y,z+.06*r],i*.7,.32*r,4);
}
// Pale diagonal ribbons fade continuously from skylight to silt.
export function shafts(parent,anchors){
  const pos=[],cols=[];
  for(const [x,y,z,w,d] of anchors){
    for(const v of [-1,0,1]){
      const a=[x+v*w,y,z+.71*v*w],b=[a[0]+.36*w,y,a[2]-.23*w];
      const u=[a[0]-d,1,a[2]+2],q=[u[0]+w*1.15,1,u[2]-.6*w];
      pos.push(...a,...u,...q,...q,...b,...a);
      for(const k of [1,0,0,0,.94,1])cols.push(.27*k,.85*k,.79*k);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));
  const mat=localMaterial(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,depthWrite:false,
    transparent:true,opacity:.19,blending:T.AdditiveBlending,fog:false}));
  parent.add(new T.Mesh(geo,mat));
}
