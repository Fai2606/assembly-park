import * as T from '../vendor/three.module.min.js';
import {mobile} from './mobile.js?v=43.6';

const {sin,cos,PI}=Math;
const paper='#ffefd5',ink='#172f3c',pine='#215753',rose='#9e3043',honey='#d2b37c';
const css=c=>'#'+c.toString(16).padStart(6,'0');
function canvas(size){
  const el=document.createElement('canvas');el.width=el.height=size;
  const ctx=el.getContext('2d');ctx.scale(size/1024,size/1024);
  return ctx;
}
function brush(ctx){
  function ellipse(c,x,y,r,h=r,a=0,stroke=0){
    ctx.beginPath();ctx.ellipse(x,y,r,h,a,0,PI*2);
    if(stroke){ctx.strokeStyle=c;ctx.lineWidth=stroke;ctx.stroke();}
    else{ctx.fillStyle=c;ctx.fill();}
  }
  const rect=(c,...args)=>{ctx.fillStyle=c;ctx.fillRect(...args);};
  const path=(c,p)=>{ctx.fillStyle=c;ctx.fill(new Path2D(p));};
  function bloom(color,x,y,r,n=8){
    for(let i=0;i<n;i++){
      const a=i*PI*2/n;
      ellipse(color,x+cos(a)*r*.57,y+sin(a)*r*.57,r*.48,r*.188,a);
    }
    ellipse(honey,x,y,r*.25);
  }
  return {ellipse,rect,path,bloom};
}
function apply(root,ctx,vertices,uv,indices,name){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);
  geo.computeVertexNormals();
  const map=new T.CanvasTexture(ctx.canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;
  const mat=new T.MeshLambertMaterial({map,side:T.DoubleSide,emissiveMap:map,emissive:0x786865,emissiveIntensity:.48});
  const panel=new T.Mesh(geo,mat);panel.name=name;
  panel.userData.privatePrint=true;root.add(panel);
}

// The entire pile and parquet are painted into one surface. No stacked
// disks, overlapping triangles or nearly coplanar outlines at grazing angles.
export function parquet(root,plan,id,front){
  const ctx=canvas(mobile?768:1024);
  const {ellipse,rect,path,bloom}=brush(ctx),c=css(plan[3]),b=css(plan[4]);
  rect('#4a302e',0,0,1024,1024);
  ctx.save();ctx.translate(512,512);ctx.rotate(PI/4);
  const woods=['#9a7062','#ac7967','#9e7161','#b08370','#af7c68','#a67865','#b28271'];
  for(let y=-16;y<=16;y++)for(let j=-3;j<=3;j++){
    const x=256*j+((y+17)%3)*82;
    rect(woods[(y*3+j+55)%7],x,y*48,255,47);
    for(let k=0;k<6;k++){
      const u=x+15+9*sin(3*y+k),v=y*48+6+6*k;
      ellipse(k%2?'#44261d15':'#ffe4c718',u+88,v,62+24*sin(2*j+k),.68);
    }
  }
  ctx.restore();
  const shade=(x,y,w,h)=>{
    ctx.save();ctx.translate(x,y);ctx.scale(w,h);
    const g=ctx.createRadialGradient(0,0,.3,0,0,1);
    g.addColorStop(0,'#21111b90');g.addColorStop(1,'#24141900');rect(g,-1,-1,2,2);ctx.restore();
  };
  for(let i=0;i<7;i++){
    ctx.save();ctx.translate(512,512);ctx.rotate((i-3)*PI/4);
    const d={S:133,B:230,C:113,T:114,W:82,K:102,U:132,D:120}[plan[6][i]];
    shade(0,plan[6][i]==='D'?-277:-438+d*.49,177,d);
    ctx.restore();
  }
  ctx.save();ctx.translate(512,553);
  ctx.scale(1,id%3===0?.83:.93);
  ellipse('#2615277a',0,4,225);ellipse(ink,0,0,224);
  for(const [radius,tint] of [[221,b],[213,honey],[209,paper],[205,c],[174,paper],[171,ink],[168,honey],[165,b],[159,paper],[156,b]])ellipse(tint,0,0,radius);
  for(let j=0;j<48;j++){
    ctx.save();ctx.rotate(j*PI/24);
    if(j%2)path(honey,'M0 -203 L9 -190 L0 -177 L-9 -190Z');
    else bloom(paper,0,-190,12,6);
    ellipse(ink,0,-190,3);
    for(let k=0;k<3;k++)ellipse(paper,4*k-4,-217,1.4);
    if(j%3===0){
      path('#ffffff28','M0 -144 Q32 -131 12 -91 L0 -75 L-12 -91 Q-32 -131 0 -144');
      ellipse(honey,0,-119,3,14);
      for(const s of [-1,1])ellipse('#fbe3bc98',s*9,-104,3,9,-s*.7);
    }
    ctx.restore();
  }
  ellipse(honey,0,0,62,62,0,2);
  ellipse(c,0,0,56);bloom(paper,0,0,50,id%3===0?8:12);
  ellipse(b,0,0,16);ellipse(honey,0,0,6);
  ctx.restore();
  shade(512+(id%2?-99:99),486,78,43);
  const vertices=[0,.012,0],uv=[.5,.5],indices=[];
  for(let i=0;i<=64;i++){
    const a=i*PI/32,r=Math.min(5.15,4.81/cos(a-Math.round(a*4/PI)*PI/4));
    const x=r*sin(a),z=Math.min(front,r*cos(a));
    vertices.push(x,.012,z);uv.push(.5+x/10.3,.5-z/10.3);
    if(i)indices.push(0,i,i+1);
  }
  apply(root,ctx,vertices,uv,indices,'Parquet and woven carpet');
}

// One print sheet for the whole cottage, including the bay wall fabrics,
// the coverlet and the framed print.
export function prints(root,plan,id,height,windows){
  const [name,,,c0,b0,wall]=plan,c=css(c0),b=css(b0);
  const ctx=canvas(mobile?768:1024),{ellipse,rect,path,bloom}=brush(ctx);
  const lines=ctx.createLinearGradient(0,0,0,632);
  lines.addColorStop(0,'#ad897b');lines.addColorStop(.18,css(wall));lines.addColorStop(.61,paper);lines.addColorStop(1,css(wall));
  rect(lines,0,0,512,640);
  for(let i=0;i<10;i++){
    rect(b+'28',i*52+6,0,2,640);
    rect(b+'18',i*52+10,0,3,640);
    for(let j=0;j<8;j++){
      const x=i*52+34,y=j*80+17+(i%2)*39;
      if(y>619)continue;
      ellipse(c+'66',x,y,3,7);ellipse(b+'66',x-5,y+8,2.6,6,-.83);ellipse(b+'66',x+5,y+8,2.6,6,.83);
    }
  }
  function landscape(x,y,w,h,night){
    ctx.save();ctx.translate(x,y);ctx.scale(w/512,h/384);
    ctx.beginPath();ctx.rect(0,0,512,384);ctx.clip();
    const sky=ctx.createLinearGradient(0,0,0,300);
    sky.addColorStop(0,night?'#172d51':'#6bb5be');sky.addColorStop(1,night?'#b78599':'#fff1ca');
    rect(sky,0,0,512,384);
    ellipse(paper,night?114:373,116,61,61);
    for(const [x,y] of [[55,83],[471,118],[219,56]])for(let j=-1;j<=1;j++)ellipse('#fff7daab',x+j*34,y-7*(1-j*j),38,9);
    path('#648992','M0 155L56 126L123 177L225 114L311 206L385 167L512 201V290H0Z');
    path('#396867','M0 221Q100 146 244 236Q414 154 512 206V282H0Z');
    rect('#5b9297',0,243,512,150);
    for(let j=1;j<22;j++)rect('#fff1c999',298+sin(j*52)*136,249+j*6,21+19*cos(j),2);
    for(let k=0;k<3;k++){
      const u=211+65*k,v=270+14*k;
      ctx.save();ctx.translate(u,v);ctx.scale(.68+.21*k,.68+.21*k);
      path(paper,'M0 0 L0 -74 L-31 -2Z');path(k===1?c:rose,'M4 0 L4 -67 L22 -1Z');
      path(ink,'M-32 4H29L18 11H-17Z');ctx.restore();
    }
    path(pine,'M0 207Q102 296 175 302L35 331Q190 377 512 333V384H0Z');
    for(let k=0;k<7;k++){
      const x=12+18*k,y=271+4*k,h=63+74*(1+sin(k*30+id))*.5;
      ctx.fillStyle=ink;ctx.beginPath();ctx.moveTo(x-20,y);ctx.lineTo(x,y-h);ctx.lineTo(x+20,y);ctx.fill();
    }
    ctx.restore();
  }
  landscape(512,0,512,384,id%2===1);
  rect(ink,512,300,512,84);
  ctx.font='bold 41px Georgia';ctx.textAlign='center';ctx.fillStyle=paper;
  ctx.fillText(name,768,352,432);
  rect(paper,0,640,512,384);
  for(let i=0;i<6;i++)for(let j=0;j<5;j++){
    const x=i*85+43,y=640+j*76+39;
    rect((i+j)%2?c:b,x-41,y-37,83,75);
    if((i+j)%2)bloom(paper,x,y,28,8);
    else for(const s of [-1,1])for(const a of [-1,1])ellipse('#ebd699',x+s*14,y+a*13,8,16,-s*a*.79);
  }
  const vertices=[],uv=[],indices=[];
  function panel(i,x,y,z,w,h,left,top,l,t,flat=false){
    const a=(i-3)*PI/4,u=sin(a),v=cos(a),k=vertices.length/3;
    for(const [p,q] of [[0,0],[0,1],[1,1],[1,0]]){
      const X=x+w*(p-.5),Y=flat?y:y+h*(.5-q),Z=z-4.83+(flat?h*(q-.5):0);
      vertices.push(X*v-Z*u,Y,X*u+Z*v);
      uv.push((left+p*l)/1024,1-(top+q*t)/1024);
    }
    indices.push(k,k+1,k+2,k,k+2,k+3);
  }
  for(let i=0;i<7;i++){
    const paper=(x,u,y,v)=>panel(i,(x+u)/2,(y+v)/2,.064,u-x,v-y,
      5+502*(x+1.983)/3.966,6+628*(height-v)/(height-1.21),502*(u-x)/3.966,628*(v-y)/(height-1.21));
    if(windows.includes(i)){
      paper(-1.983,-1.011,1.21,height);paper(1.011,1.983,1.21,height);
      // Continue the print right up to the curved trim, without a rectangular patch.
      const a=(i-3)*PI/4;
      for(let j=0;j<=24;j++){
        const x=1.011*cos(j*PI/24),y=2.46+1.011*sin(j*PI/24),k=vertices.length/3;
        for(const h of [y,height]){
          vertices.push(x*cos(a)+4.766*sin(a),h,x*sin(a)-4.766*cos(a));
          uv.push((5+502*(x+1.983)/3.966)/1024,1-(6+628*(height-h)/(height-1.21))/1024);
        }
        if(j)indices.push(k-2,k-1,k,k-1,k+1,k);
      }
    }else{
      paper(-1.983,1.983,1.21,height);
      if(plan[6][i]==='S')panel(i,i===0?.251:i===6?-.251:0,2.925,.26,1.793,1.346,517,5,502,372);
    }
    if(plan[6][i]==='B')panel(i,0,.983,2.211,1.857,1.705,3,646,505,373,true);
  }
  apply(root,ctx,vertices,uv,indices,'Woven paper, picture and quilt');
}
