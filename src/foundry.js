// Enamel castings, clockwork and printed tile for the two desert workshops.
import * as T from '../vendor/three.module.min.js';
import {Figure,group,PI,tau,sin,cos,sides,oval,drum,arch,panel} from './scenics.js?v=54';
export const ink=0x102636,midnight=0x0d1b2b,teal=0x146064,green=0x267c78,foam=0x81bbae,
  gold=0xd5a15d,bronze=0x946143,red=0xb73539,wine=0x752336,cream=0xffebc7,bulb=0xffedbc;
const paint=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,shininess:29,specular:0x382e26,emissive:0x15111b});
paint.userData.afterDark=.83;
const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
paint.defines=lit.defines={KEEP_GOLD:1};
export function cast(f,light=false,solid=false){
  const mesh=f.finish().children.at(-1);
  mesh.material=light?lit:paint;
  mesh.userData.airborne=!solid;
  return mesh;
}
export function ring(f,tint,x,y,z,r,w,d,n=48){
  const at=(i,r,h)=>[x+r*sin(i*tau/n),y+r*cos(i*tau/n),z+h];
  let last;
  for(let i=0;i<=n;i++){
    const next=[at(i,r,0),at(i,r+w,0),at(i,r+w,d),at(i,r,d)];
    if(i)f.join(Array.isArray(tint)?tint[(i-1)%tint.length]:tint,last,next);
    last=next;
  }
}
// Cast flywheels with open webs, separate tyres and inset bosses.
const workshop={ink,midnight,teal,green,foam,gold,bronze,red,wine,cream,bulb,
  window:0x386068,glass:0x7eaaa3,shade:0x578480};
export function flywheel(root,x,y,z,r,c,spokes=8,finish=workshop){
  const {ink,gold,bronze,cream}=finish;
  const g=group(root,x,y,z),f=new Figure(g);
  g.name='Flywheel';g.scale.setScalar(r);
  ring(f,c,0,0,-.09,.83,.17,.18);
  ring(f,gold,0,0,.09,.867,.032,.019);
  ring(f,ink,0,0,-.052,.99,.059,.104);
  for(let i=0;i<spokes;i++){
    const a=i*tau/spokes,p=(d,h,b=a)=>[d*sin(b),d*cos(b),h];
    f.rod(c,p(.14,0),p(.868,0),.086,.046,8);
    f.rod(gold,p(.214,.062),p(.79,.043),.018);
    f.rod(cream,p(.944,.08),p(.944,.124),.026,.024,6);
    for(let j=0;j<3;j++){
      const b=a+j*tau/(3*spokes);
      f.rod(bronze,p(1.016,0,b),p(1.093,0,b),.048,.041,5);
    }
  }
  for(const [a,b,w,tint] of [[-.19,.11,.232,c],[.11,.145,.193,gold],[.145,.199,.135,ink],[.199,.225,.069,cream]])
    f.rod(tint,[0,0,a],[0,0,b],w,w,24);
  cast(f);
  return g;
}
export function rails(f,left,right,h,z,finish=workshop){
  const {green,gold,foam,teal}=finish;
  const count=Math.ceil((right-left)/1.2);
  for(let i=0;i<=count;i++){
    const x=left+i*(right-left)/count;
    drum(f,green,x,h,z,.046,.94);
    drum(f,gold,x,h,z,.082,.14);
    oval(f,gold,x,h+.944,z,.067,.067,.067,8,4);
    if(i===count)break;
    const u=x+(right-left)/count;
    for(const s of sides){
      const p=[(x+u)/2,h+.49+s*.316,z];
      for(const v of [x,u])f.rod(foam,[v,h+.49,z],p,.023);
    }
  }
  for(const y of [.16,.935])f.rod(y<.2?teal:gold,[left,h+y,z],[right,h+y,z],.046);
}
export function sconce(f,l,x,y,z,r=1,finish=workshop){
  const {bronze,green,gold,bulb}=finish;
  const stem=(h,a,b,d,c)=>drum(f,c,x,y+h*r,z,a*r,b*r,d*r);
  stem(.142,.289,.064,.289,bronze);
  stem(.206,.281,.106,.136,green);
  stem(.312,.119,.1,.09,gold);
  oval(l,bulb,x,y,z,.247*r,.23*r,.247*r);
  stem(-.247,.069,.051,.091,gold);
}
// Wide cornices, a glazed transom over a recessed bay and an inspection gallery.
export function gallery(root,x,z,angle,width,ceiling,count,body,finish=workshop){
  const {ink,midnight,cream,bronze,gold,bulb,wine}=finish;
  const g=group(root,x,0,z,angle),f=new Figure(g),l=new Figure(g);
  const h=ceiling-4.17,span=width/count;
  f.box(ink,0,ceiling/2,-.151,width,ceiling,.28);
  for(let i=0;i<count;i++){
    const a=(i+.5)*span-width/2,w=span*.44;
    f.block(body,a,h*.48,.02,span-.16,h*.95,.27);
    f.block(midnight,a,h*.496,.162,span-.49,h*.87,.147);
    for(let j=0;j<11;j++)f.box(ink,a+(j-5)*(span-.84)/11,h*.49,.244,.075,h*.807,.023);
    f.box(finish.window,a,h+1.97,.027,span-.31,3.64,.106);
    for(const j of [-2,-1,0,1,2]){
      const u=a+j*w*.334;
      f.box(finish.glass,u,h+1.71,.096,w*.301,2.67,.045);
      f.box(finish.shade,u,h+1.33,.127,w*.302,1.88,.03);
      f.box(cream,u,h+2.42,.136,w*.303,.053,.046);
    }
    arch(f,[body],a,h+2.02,.229,w,.178,.378);
    arch(f,[gold],a,h+2.02,.424,w+.082,.045,.039);
    for(const s of sides){
      f.box(body,a+s*(w+.089),h+.988,.223,.184,2.05,.38);
      f.box(gold,a+s*(w+.101),h+.988,.424,.034,1.96,.03);
    }
    for(let j=0;j<=10;j++){
      const angle=j*PI/10;
      oval(l,bulb,a+w*.94*cos(angle),h+2.02+w*.94*sin(angle),.453,.051,.051,.051,8,4);
    }
    if(i){
      const u=a-span*.5;
      f.form(cream,u,0,.43,[[0,.51,.74],[.31,.56,.79,0,0,bronze],[.52,.406,.54],[h-.89,.36,.45],[h,.51,1.31,.28]],.23);
      f.box(gold,u,h/2,.708,.081,h-.83,.032);
      sconce(f,l,u,h-.95,1.01,.85,finish);
    }
  }
  for(const [y,c,d,b] of [[.18,bronze,.64,.32],[.38,gold,.65,.059],[h-.29,wine,1.44,.508],[h-.09,gold,1.49,.092],
    [h-.446,gold,1.47,.048],[ceiling-.176,body,.94,.352],[ceiling-.382,gold,.98,.066]])
    f.box(c,0,y,d/2,width,b,d);
  rails(f,-width/2+.23,width/2-.23,h-.04,1.29,finish);
  l.box(bulb,0,h-.556,.933,width-.65,.056,.084);
  cast(f);cast(l,true);
}
// Single unbroken terrazzo with gilt seams, route markings and a soft edge shadow.
export function tile(root,width,depth,y,z,court=false){
  const mesh=panel(root,0,y,z,width,depth,0,(p,w,h)=>{
    const sx=w/width,sy=h/depth;
    p.scale(sx,sy);p.translate(width/2,depth/2);
    const N=Math.ceil(width/.93),M=Math.ceil(depth/.93),u=width/N,v=depth/M;
    p.fillStyle=court?'#87adc4':'#223b40';p.fillRect(-width/2,-depth/2,width,depth);
    for(let j=0;j<M;j++)for(let i=0;i<N;i++){
      const x=i*u-width/2,b=j*v-depth/2;
      p.fillStyle=court?((i+j)%2?'#f4fbfc':'#e0f4ff'):((i+j)%2?'#286064':'#336c6e');
      p.fillRect(x+.009,b+.009,u-.018,v-.018);
      p.fillStyle=court?'#158cbe':'#af9466';
      p.beginPath();p.moveTo(x-.091,b);p.lineTo(x,b-.091);p.lineTo(x+.091,b);p.lineTo(x,b+.091);p.fill();
    }
    for(const s of sides)for(const t of [0,.16,.245]){
      p.fillStyle=court?(t===0?'#1e75b9':'#18bdbb'):(t===0?'#ae814b':'#f1d395');
      p.fillRect(s*(width/2-2.23-t),-depth/2,t?.042:.105,depth);
      p.fillRect(-width/2,s*(depth/2-1.36-t),width,t?.042:.105);
    }
    for(const r of [5.16,5.29,5.51,5.65]){
      p.strokeStyle=court?(r===5.51?'#15bbbd':'#ffffff'):(r===5.51?'#b08356':'#ffe6ae');p.lineWidth=r===5.51?.12:.039;
      p.beginPath();p.arc(0,-z,r,0,tau);p.stroke();
    }
    const shade=p.createRadialGradient(0,0,width*.23,0,0,width*.61);
    shade.addColorStop(0,'rgba(5,14,24,0)');shade.addColorStop(1,court?'rgba(6,57,107,.24)':'rgba(5,14,24,.56)');
    p.fillStyle=shade;p.fillRect(-width/2,-depth/2,width,depth);
  },1024);
  mesh.rotation.x=-PI/2;mesh.userData.airborne=true;mesh.material.map.anisotropy=4;
}
export function ticket(root,title,legend,x,y,z,width,angle=0,finish=workshop){
  const mesh=panel(root,x,y,z,width,width*.224,angle,(p,w,h)=>{
    p.fillStyle=finish.sign||'#682535';p.fillRect(0,0,w,h);
    p.lineWidth=3;p.strokeStyle=finish.border||'#e6bf83';p.strokeRect(5,5,w-10,h-10);p.lineWidth=1;p.strokeRect(11,11,w-22,h-22);
    p.fillStyle=finish.type||'#ffebc6';p.textAlign='center';
    p.font=finish.titleFont||'bold 72px Georgia';p.fillText(title,w/2,h*.57,w*.83);
    p.font='bold 24px Arial';p.fillText(legend,w/2,h*.814,w*.82);
    for(const x of [32,w-32]){p.beginPath();p.arc(x,h/2,6,0,tau);p.fill();}
  });
  mesh.material.defines={KEEP_GOLD:1};
}
