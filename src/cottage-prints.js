import {cottageIndex} from './cottage-sites.js';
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
export function parquet(root,plan,id,front,shadowScale,fit,room,solids,hostSize){
  const ctx=canvas(mobile?768:1024);
  const {ellipse,rect,path,bloom}=brush(ctx),c=css(plan[3]),b=css(plan[4]);
  rect('#4a302e',0,0,1024,1024);
  ctx.save();ctx.translate(512,512);ctx.rotate([41,46,49,50].includes(id)?0:PI/4);
  const woods=[45,47,50,81].includes(id)?['#60473b','#573e3e','#614540','#553b35','#624432','#673f39','#61473e']:id===46?['#e2c9aa','#e1c6a5','#e9cdaa','#ccc0a6','#e8c99f','#dfccaa','#d6c09e']:['#9a7062','#ac7967','#9e7161','#b08370','#af7c68','#a67865','#b28271'];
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
  // Print the carpet, contact shadows and boards on one sheet. These use
  // the same coordinates as the furniture, including pieces clear of walls.
  const units=1024/10.3;
  ctx.save();ctx.translate(512,512);
  const rugs={
    runner:[-1.06,.02,1.22,3.23,.18],petal:[-.14,.26,1.88,1.88,0],
    compass:[.31,.14,2.37,2.37,0],ring:[0,0,2.81,2.81,0],
    oval:[0,1.05,2.06,1.22,0],tile:[-.74,.31,1.48,2.06,.16],
    octave:[-1.33,-1.37,1.77,1.43,-.42],check:[1.56,-1,1.29,1.6,.43],
    stripe:[.26,-.19,2.6,1.02,0],lane:[0,-.36,1.03,3.27,0],
    leaf:[-.59,.29,1.81,2.15,.39],gingham:[-.49,-1.27,2.09,1.49,-.07],
    eclipse:[-.24,-.83,2.6,2.59,0],orchard:[.07,-.54,2.43,1.99,-.1],
    weave:[-.93,-.58,1.47,2.44,-.48],letter:[1.06,-.43,1.77,1.95,.36]
  };
  const [rx,rz,rw,rh,rot]=rugs[room.rug];
  ctx.translate(rx*units,rz*units);ctx.rotate(rot);ctx.scale(rw*units/200,rh*units/200);
  if(room.rug==='eclipse'){
    for(const [r,t] of [[200,ink],[196,honey],[190,paper],[184,c],[179,ink],[139,honey],[137,ink],[99,c],[97,ink]])ellipse(t,0,0,r);
    for(let k=0;k<12;k++){
      ctx.save();ctx.rotate(k*PI/6);ellipse(honey,0,-159,13.6);
      if(k>0)ellipse(ink,sin(k*PI/6)*10,-159,12.1);
      path(paper,'M37 -157L40 -163L42 -157L48 -154L42 -152L40 -146L37 -152L32 -154Z');
      ctx.restore();
    }
    for(let i=0;i<48;i++){
      const a=i*2.4,r=67+(i*23)%64;
      ellipse(i%6?paper:honey,r*sin(a),r*cos(a),1.3+i%3*.59);
    }
    for(let k=0;k<16;k++){ctx.rotate(PI/8);path(honey,'M-8 -38 L0 -73 L8 -38 Z');}
    ellipse(b,0,0,42);ellipse(honey,0,0,38);ellipse(paper,-9,-8,24);
  }else if(room.rug==='orchard'){
    for(const [r,t] of [[200,ink],[196,honey],[192,c],[179,paper],[171,b],[146,honey],[143,b]])ellipse(t,0,0,r);
    for(let k=0;k<26;k++){
      ctx.save();ctx.rotate(k*PI/13);ellipse(paper,-8,-158,11,4,-.34);ellipse('#b4cf92',7,-158,11,4,.37);
      ctx.restore();
    }
    for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++){
      const x=46*j,y=46*k;
      if(Math.hypot(x,y)>117)continue;
      if((j+k)%2===0)bloom('#fff4dcce',x,y,17);
      else{
        ellipse('#d56555',x-4,y,8,10,-.31);ellipse('#d56555',x+4,y,8,10,.31);
        ellipse('#afcc89',x+6,y-12,6,2.8,-.6);
      }
    }
  }else if(['petal','compass','ring','oval','leaf','eclipse','orchard'].includes(room.rug)){
    for(const [radius,tint] of [[200,ink],[197,honey],[194,b],[185,paper],[179,c],[159,b],[156,honey],[153,b]])ellipse(tint,0,0,radius);
    for(let j=0;j<36;j++){
      ctx.save();ctx.rotate(j*PI/18);
      if(room.rug==='compass'||room.rug==='ring')path(paper,'M0 -178 L10 -161 L-10 -161Z');
      else bloom(paper,0,-169,8,5);
      if(j%3===0){
        if(room.rug==='compass'){
          path(honey,'M0 -142 L19 -33 L0 -21Z');path(paper,'M0 -142 L-19 -33 L0 -21Z');
        }else if(room.rug==='leaf')ellipse('#fff4bf75',0,-87,11,49,.5);
        else path('#ffffff22','M0 -144 Q32 -131 12 -91 L0 -75 L-12 -91 Q-32 -131 0 -144');
      }
      ctx.restore();
    }
    ellipse(honey,0,0,49,49,0,3);
    ellipse(c,0,0,45);bloom(paper,0,0,37,room.rug==='petal'?5:8);
    ellipse(b,0,0,12);ellipse(honey,0,0,4);
  }else{
    for(let j=-18;j<=18;j++)for(const sign of [-1,1])rect(paper,10.7*j-2,sign*197-10,4,20);
    for(const [r,t] of [[200,ink],[197,paper],[192,c],[183,honey],[179,b],[168,paper],[163,c]])
      rect(t,-r,-r,2*r,2*r);
    if(room.rug==='weave'){
      for(let j=-4;j<=4;j++){
        ctx.save();ctx.translate(0,j*35);
        for(const k of [-1,0,1]){
          ctx.translate(0,k*8);
          for(let i=-4;i<=4;i++){
            const x=i*36;
            ctx.fillStyle=k===0?paper:j%2?b:honey;
            ctx.beginPath();ctx.moveTo(x-18,0);ctx.lineTo(x,9);ctx.lineTo(x+18,0);
            ctx.lineTo(x+18,-6);ctx.lineTo(x,3);ctx.lineTo(x-18,-6);ctx.fill();
          }
          ctx.translate(0,-k*8);
        }
        ctx.restore();
      }
    }else if(room.rug==='letter'){
      rect(paper,-181,-181,362,362);
      for(let j=0;j<4;j++){
        ctx.rotate(PI/2);
        for(let i=-4;i<=4;i++){
          ctx.save();ctx.translate(38*i,-174);
          path(i%2?b:c,'M-15 6L-4 -6L15 -6L4 6Z');ctx.restore();
        }
      }
      rect(c,-161,-161,322,322);rect(ink,-155,-155,310,310);
      for(let i=0;i<4;i++){
        ctx.rotate(PI/2);path(c,'M-141 -150L141 -150L0 -12Z');
        path(honey,'M-138 -145L0 -14L138 -145L0 -7Z');
      }
      ellipse(b,0,0,45);ellipse(honey,0,0,39,39,0,2);
      path(paper,'M-28 -16 L32 0 L-28 16 L-8 0Z');
    }else if(['gingham','check','tile'].includes(room.rug)){
      for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
        const x=i*36,y=j*36;
        rect((i+j)%2?paper:room.rug==='tile'?b:'#fff4cd72',x-18,y-18,36,36);
        if(room.rug==='tile')bloom(honey,x,y,12,6);
      }
    }else if(room.rug==='octave'){
      for(let i=-7;i<=7;i++){
        rect('#ffc47383',i*21-9,-149,18,298);
        rect(ink,i*21+6,-149,7,102);
      }
    }else{
      for(let j=-6;j<=6;j++){
        rect(j%2?b:honey,-157,24*j-6,314,12);
        for(let k=-3;k<=3;k++)ellipse(paper,k*46,24*j,5);
      }
    }
  }
  ctx.restore();
  for(const p of solids){
    ctx.save();ctx.translate(512+p.x*units,512+p.z*units);ctx.rotate(-Math.atan2(p.s,p.c));
    shade(0,0,(p.w+.34)*units,(p.d+.36)*units);
    if(p.w>.75&&p.d>.275&&p.d<.645&&p.h<1.4){
      for(const a of [-1,1])for(const d of [-1,1])
        shade(a*(p.w-.129)*units,d*(p.d-.11)*units,17,13);
    }
    ctx.restore();
  }
  if(room.host){
    ctx.save();ctx.translate(512+room.host[0]*units,512+room.host[1]*units);
    if(room.stance){
      ctx.rotate(-room.stance.yaw);
      const {contacts}=room.stance,d=hostSize*units;
      const rear=contacts[0][0]-contacts[0][1],fore=contacts.at(-1)[0]+contacts.at(-1)[1];
      const halfWidth=Math.max(...contacts.map(p=>p[1]));
      shade(0,(rear+fore)*.5*d,halfWidth*1.28*d,(fore-rear)*.55*d);
    }else shade(0,0,78*shadowScale*fit,43*shadowScale*fit);
    ctx.restore();
  }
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
export function prints(root,plan,id,height,room,pieces){
  const [name,,,c0,b0,wall]=plan,c=css(c0),b=css(b0);
  const ctx=canvas(mobile?768:1024),{ellipse,rect,path,bloom}=brush(ctx);
  // Hand-printed wall fabrics. Pick the pattern as well as the palette
  // from the household; never stack a decal just above the wall.
  const ground=['#448985','#e8dfb7','#aeced0','#f5dbc2','#335072','#9cd5cd',
    '#887353','#e5b6ae','#ab7154','#233a51','#b4cabc','#f2d8b1',
    '#152541','#eecb9e','#f4dec8','#94bebb'][cottageIndex(id)];
  const lines=ctx.createLinearGradient(0,0,0,632);
  lines.addColorStop(0,'#59443b');lines.addColorStop(.2,ground);
  lines.addColorStop(.63,[41,45,47,49,50].includes(id)?ground:css(wall));
  lines.addColorStop(1,ground);
  rect(lines,0,0,512,640);
  if(id===81){
    for(let i=0;i<65;i++){
      const x=24+(117*i)%464,y=10+(167*i)%629;
      if(i%5!==0)ellipse('#fff3cfa8',x,y,1.9);
      else{
        ctx.save();ctx.translate(x,y);ctx.scale(.86+i%3*.1,1);
        path('#f7d994ce','M0 -16L3 -3L12 0L3 3L0 16L-3 3L-12 0L-3 -3Z');ctx.restore();
      }
    }
  }else if(id===82){
    for(let j=0;j<8;j++)for(let i=-1;i<6;i++){
      const x=94*i+48*(j%2),y=80*j+32;
      for(const s of [-1,1])ellipse('#5579597d',x+s*9,y-8,5,13,s*.75);
      if((i+j)%3===0)bloom('#fff6db',x,y+8,11);
      else ellipse('#aa4c404e',x,y+7,7,8);
    }
  }else if(id===83){
    for(let j=-1;j<9;j++)for(let i=-1;i<7;i++){
      ctx.save();ctx.translate(i*92+(j%2)*46,j*86);
      path('#a1495b1b','M0 -42L38 0L0 42L-38 0Z');path('#fff7dc9f','M0 -36L34 0L0 36L-34 0Z');
      for(const s of [-1,1])for(let k=-1;k<=1;k++)ellipse('#38716e87',s*5,k*9,2.9,6,-s*.46);
      ctx.restore();
    }
  }else if(id===84){
    for(let i=0;i<7;i++){
      rect('#41698a29',80*i,0,4,640);rect('#fff5dd8c',80*i+5,0,3,640);
      for(let j=0;j<6;j++){
        ctx.save();ctx.translate(i*80+44,j*102+40+i%2*52);
        path('#fff6dd78','M-26 -12L27 0L-14 12L-11 2Z');path('#38658c44','M-11 2L27 0L-14 12Z');
        ctx.restore();
      }
    }
  }else if(id===41){
    for(let j=1;j<12;j++)for(let i=0;i<8;i++){
      const x=72*i+36*(j%2),y=j*55;
      for(const r of [28,34])ellipse('#f4d59967',x,y,r,r,0,2.3);
      ellipse(ground,x,y,25);ellipse('#efd595b1',x,y-17,4);
    }
  }else if(id===50){
    for(let j=0;j<12;j++){
      rect('#769a8a7a',j*43,0,1.5,640);
      for(let k=0;k<9;k++){
        const x=21+j*43,y=80*k+((j%2)*40);
        ellipse('#dfb57b94',x,y,1.9,7.4);ellipse('#dfb57b94',x,y,6.6,1.7);
      }
    }
  }else if(id===45){
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      const x=i*66+21+13*cos(j*13+i),y=80*j+47+15*sin(j*31+i*7);
      const r=5+3*sin(i*j*19+12);
      ellipse(honey,x,y,1.6,r);ellipse(honey,x,y,r,1.6);
      if((i+j)%4===2){
        ellipse('#f5da95',x+17,y+19,10);ellipse(ground,x+13,y+15,10);
      }
    }
  }else if(id===46||id===52){
    const grout=id===46?'#fffcda9e':'#d6a26e6c';
    for(let i=0;i<9;i++)for(let j=0;j<10;j++){
      const x=i*63.6,y=j*71;
      rect(grout,x,y,64,3);rect(grout,x,y,3,72);
      if(id===46){
        rect('#4e9f974d',x+5,y+7,56,3);
        if((i+j)%2===1)for(let k=0;k<4;k++)ellipse('#21857a69',x+32+10*cos(k*PI/2),y+36+10*sin(k*PI/2),3.6,8,k%2?0:PI/2);
      }else if((i+j)%2===0)bloom('#ab435142',x+33,y+38,14,8);
    }
  }else if(id===44||id===48){
    const w=id===44?85:64;
    for(let i=0;i<9;i++)for(let j=-1;j<9;j++){
      const x=i*w+j%2*w*.5,y=j*81;
      ctx.save();ctx.translate(x,y);
      if(id===44){
        path('#a33d4944','M0 -39L39 0L0 39L-39 0Z');
        ellipse('#f4bd88',0,0,5);
      }else{
        rect('#fff4da80',-6,-41,12,82);
        bloom('#fff4da',0,0,14,6);
      }
      ctx.restore();
    }
  }else if(id===49){
    for(let j=0;j<16;j++){
      rect('#63403755',0,j*40,512,2);
      rect('#ffdba45e',0,j*40+3,512,2);
      for(let k=0;k<5;k++)ellipse('#55231c1b',k*113+22,j*40+20+7*cos(j+k),53+28*sin(j*9+k),1.25);
    }
  }else{
    for(let i=0;i<10;i++){
      const stripe=id===47?'#35122b52':b+'23';
      rect(stripe,i*52+6,0,id===43?21:id===47?33:2,640);
      rect(id===47?'#ffdc8c99':b+'23',i*52+10,0,2,640);
      for(let j=0;j<8;j++){
        const x=i*52+34,y=j*80+17+(i%2)*39;
        if(y>619)continue;
        if(id===51){
          for(const s of [-1,1])ellipse('#42695787',x+s*6,y,6,16,s*.57);
          ellipse('#e27654',x,y-12,4,8);
        }else if(id===42)bloom('#9e425867',x,y,10,5);
        else if(id===47)ellipse('#ffdc8c99',x-14,y,3.3,5);
      }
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
  // This house has no printed quilt. Use that part of its sheet for the
  // collector's folded travel map. Only the pins and thread are geometry.
  if(id===84){
    ctx.save();ctx.translate(0,640);
    rect('#a5d3d1',0,0,512,384);
    for(let k=0;k<14;k++){
      rect('#46727b38',k*40,0,1,384);rect('#46727b38',0,k*40,512,1);
    }
    for(let i=0;i<92;i++){
      const x=(i*83)%508,y=16+(i*47)%360;
      ellipse('#f8eacb82',x,y,8,1.7);
    }
    const land='M52 226Q29 201 51 166Q52 89 127 62L214 42Q241 76 281 48Q343 29 405 82Q449 106 443 151Q478 189 442 260Q421 306 364 302Q316 350 234 331L158 318Q98 288 52 281Z';
    ctx.strokeStyle=paper;ctx.lineWidth=13;ctx.stroke(new Path2D(land));path('#8db289',land);
    ctx.strokeStyle='#f8da83';ctx.lineWidth=5;
    ctx.stroke(new Path2D('M72 257Q54 118 129 87Q268 54 390 101Q439 144 413 239Q363 338 236 300Q105 264 72 257Z'));
    path('#7daeb7','M176 181Q133 132 231 129Q328 138 307 179Q317 248 213 238Q158 233 176 181Z');
    for(const [x,y] of [[88,136],[192,107],[373,146],[356,201],[191,274],[289,282],[136,242],[298,95]]){
      rect(paper,x-11,y,22,17);ctx.fillStyle=rose;
      ctx.beginPath();ctx.moveTo(x-16,y+2);ctx.lineTo(x,y-14);ctx.lineTo(x+16,y+2);ctx.fill();
    }
    for(let k=0;k<4;k++){ctx.save();ctx.translate(455,52);ctx.rotate(k*PI/2);path(ink,'M0 -35 L7 0 L-7 0Z');ctx.restore();}
    ellipse(honey,455,52,7);ctx.restore();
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
    const {type,scale:fit}=pieces[i];
    if(room.windows.includes(i)){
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
      if(type==='portrait')panel(i,i===0?.23:i===6?-.23:0,.011+2.925*fit,.26*fit,1.793*fit,1.346*fit,517,5,502,372);
    }
    if(type==='post')panel(i,-.17*fit,.011+2.705*fit,.465*fit,2.316*fit,1.672*fit,4,645,504,373);
    if(type==='canopy')panel(i,0,.011+.983*fit,2.211*fit,1.857*fit,1.705*fit,3,646,505,373,true);
  }
  apply(root,ctx,vertices,uv,indices,'Woven paper, picture and quilt');
}
