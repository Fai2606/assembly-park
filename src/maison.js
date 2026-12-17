// Shared joinery, fabrics, typographic plates and plan of the three salons.
import {Figure,group,finish,drum,oval,hose,panel,arch} from './scenics.js?v=54';
import {mobile} from './mobile.js?v=43.6';
export {Figure,group,finish,drum,oval,hose,panel,arch,mobile};
export const {PI,cos,sin}=Math;
export const names=['Scarves','Hats','Boots'],mirrorX=-8.22,glassZ=-4.23,liftX=9.07;
export const liftPad=i=>liftX+1.17*(i-1);
export const pearl=0xffefda,alabaster=0xf4e5ca,silver=0xc9c8c2,gold=0xdba05a,
  lamp=0xffefc1,ink=0x172337,brass=0x935732;
export const palettes=[
  [0x105451,0x529784,0xb1d5bd,0xd95748,0xeed7b6],
  [0x283755,0x728999,0xf2c0af,0xa93047,0xf4d4b6],
  [0x631f31,0x9b492f,0xdfaa71,0x14635e,0xab6c45]
];
export const namesFr=['Soie & Laine','Chapellerie','Le Bottier'];
export const sides=[-1,1],textColor=c=>'#'+c.toString(16).padStart(6,'0');
export function font(ctx,size,face='Georgia',weight='normal'){
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font=weight+' '+size+'px '+face;
}
export function label(parent,text,x,y,z,w,h,angle,bg,fg,face='Arial',res=384){
  return panel(parent,x,y,z,w,h,angle,(ctx,W,H)=>{
    ctx.fillStyle=textColor(bg);ctx.fillRect(0,0,W,H);
    ctx.fillStyle=textColor(fg);font(ctx,H*.63,face,'bold');ctx.fillText(text,W/2,H*.535,W*.91);
  },res);
}
export function rail(f,c,x,y,z,len,r=.03){
  f.rod(c,[x-len/2,y,z],[x+len/2,y,z],r,r,9);
}
export function lampBar(f,l,x,y,z,w){
  rail(f,gold,x,y,z,w+.122,.056);rail(l,lamp,x,y-.043,z,w,.048);
}

// Stock, floor button, route, collision and pointer ray all refer to
// these same positions.  The silk wings come forward at their ends,
// hats surround a central island and the trunks form three shallow arcs.
const layouts=palettes.map((_,k)=>Array.from({length:9},(_,i)=>{
  const b=Math.floor(i/3)-1,j=i%3-1;
  if(k===0)return {x:b*3.671+j*(b?1.026:1.113),z:b?-4.214+.354*b*j:-5.248,y:1.789+(j?0:.103),a:-.332*b};
  if(k===1)return {x:b*3.86+j*(b?1.023:1.11),z:b?-4.603-.148*j*j:-3.389-.409*j*j,
    y:(b?1.421:1.526)+(j?0:.326),a:-.183*b+.16*j};
  return {x:b*3.936+j*(b?.985:1.14),z:b?-3.696+.602*b*j:-5.235+.053*j*j,y:(b?.931:.982)+(j?0:.065),a:-.548*b-.094*j};
}));
// Matching end cabinets reuse the two parcel bays. Keep their stock
// indices stable so a visit to another floor never changes the selection.
export const specials=[
  [{side:-1,first:9,title:'CHECKS'}],
  [{side:-1,first:9,title:'CAPS'},{side:1,first:12,title:'PARTY HATS'}],
  [{side:-1,first:9,title:'CHELSEA'}]
];
export const cabinetX=12.867;
export function waymark(k,bay){
  if(k===2)return {x:-3.936,y:2.516,z:-3.696,w:1.506,a:.548};
  if(k)return {x:bay.side*3.86,y:2.984,z:-3.515,w:bay.side>0?1.849:1.445,a:0};
  const {x,z,a}=layouts[k][1];
  return {x:x+.624*sin(a),y:2.482,z:z+.624*cos(a),w:1.414,a};
}
for(const [k,bays] of specials.entries())for(const {side} of bays){
  for(let j=-1;j<=1;j++)layouts[k].push({x:side*cabinetX+j*.798,z:-4.154-.091*j*j,
    y:[1.789,1.421,1.297][k]+(j?0:.164),a:k===2?-.074*j:-.19*j});
}
export const stockCount=k=>layouts[k].length;
export const atCabinet=(u,k)=>Math.abs(u)>11.43&&specials[k].some(({side})=>side*u>0);
export const rackX=(i,k)=>layouts[k][i].x;
export const stand=(k,i)=>layouts[k][i];
export const rack=(x,k)=>{
  const row=layouts[k];
  let nearest=0;
  for(let i=1;i<row.length;i++)if(Math.abs(x-row[i].x)<Math.abs(x-row[nearest].x))nearest=i;
  return nearest;
};
export const padAt=(k,i)=>layouts[k][i].z+(k===1&&i>=3&&i<=5?1.526:1.666);
export function counterFront(u,k){
  // Protect both corners at a step in depth, keeping the whole approach
  // clear for the deeper neighbour's button.
  let z=-4.25;
  for(const item of layouts[k]){
    const d=Math.abs(item.x-u);
    if(d<1.04)z=Math.max(z,item.z+(d>.724?.718:1.014));
  }
  return z;
}

// Draw the outline only where it changes the silhouette. Fluted brass,
// lacquer lips and ovals share a single batch with the casework.
export function ellipse(f,c,x,y,z,w,d,h,n=24){
  const rim=t=>Array.from({length:n},(_,j)=>[x+w*cos(j*2*PI/n),t,z+d*sin(j*2*PI/n)]);
  const a=rim(y),b=rim(y+h);f.join(c,a,b);
  for(let j=1;j<n-1;j++){
    f.tri(c,b[0],b[j+1],b[j]);f.tri(c,a[0],a[j],a[j+1]);
  }
}
export function border(f,c,x,y,z,w,h,t=.031,d=.04){
  for(const s of sides){
    f.box(c,x+s*(w-t)/2,y,z,t,h,d);
    f.box(c,x,y+s*(h-t)/2,z,w-t*2,t,d);
  }
}
export function trim(f,c,x,y,z,r,rise,t=.058,depth=.086,n=22){
  let prev;
  for(let j=0;j<=n;j++){
    const a=PI*j/n,pt=(w,d)=>[x+cos(a)*(r+w),y+sin(a)*(rise+w),z+d];
    const p=[pt(0,0),pt(0,depth),pt(t,depth),pt(t,0)];
    if(prev)f.join(c,prev,p);prev=p;
  }
}
// A folded, gathered drape. Columns of a single cloth surface fan out
// above and below the tie. Its forward edge rolls into the side wall.
export function drape(f,c,x,y,z,side,w,h,tie=.405,face=1){
  const n=16;
  let prev;
  for(const [v,r,d] of [[0,.741,0],[.128,.707,.059],[tie-.047,.344,.084],[tie,.316,.086],[tie+.066,.476,.1],[.694,.812,.117],[.846,.964,.093],[1,1,0]]){
    const a=Array.from({length:n+1},(_,i)=>{
      const p=i/n,q=cos(p*8*PI),edge=side*(r*w*p+.038*sin(PI*v));
      return [x+edge,y+v*h+(v===0?.035*q:0),z+face*(d+q*.078*r+.065*(1-p))];
    });
    if(prev)for(let i=0;i<n;i++){
      f.tri(c,prev[i],a[i],a[i+1]);f.tri(c,a[i+1],prev[i+1],prev[i]);
    }
    prev=a;
  }
  const u=x+side*w*.169;
  f.block(gold,u,y+h*tie,z+face*.185,w*.37+.038,.093,.13,.28);
  f.rod(gold,[u,y+h*tie,z+face*.19],[u+side*.075,y+h*tie-.269,z+face*.216],.017);
  drum(f,gold,u+side*.075,y+h*tie-.388,z+face*.216,.058,.128,.024,8);
}
