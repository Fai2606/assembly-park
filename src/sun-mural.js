import * as T from '../vendor/three.module.min.js';

// A two-tone engraved sun for the back wall of the Sphinx's play court.
// Paint at mural resolution once so all the linework costs one draw call.
export function sunMural(){
  const sheet=document.createElement('canvas');
  sheet.width=1536;sheet.height=864;
  const ctx=sheet.getContext('2d');
  ctx.translate(768,432);
  ctx.scale(2,2);
  ctx.lineCap=ctx.lineJoin='round';
  const ink='#51302b',bronze='#995124',ochre='#ce782c',amber='#f3ac34',gold='#ffd664',ivory='#ffefae';
  function path(data,fill,stroke,width=1){
    const p=new Path2D(data);
    if(fill){ctx.fillStyle=fill;ctx.fill(p);}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke(p);}
  }
  function disc(x,y,r,fill){
    ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fillStyle=fill;ctx.fill();
  }
  function mirrored(draw){
    for(const s of [-1,1]){
      ctx.save();ctx.scale(s,1);draw();ctx.restore();
    }
  }

  // An arc of little stars on either side of the gold leaf flames.
  mirrored(()=>{
    path('M202 0 Q268 -5 344 0 Q268 5 202 0',amber);
    for(const [x,y,r] of [[273,0,19],[223,-71,9],[225,68,6],[320,-98,5],[330,94,8]]){
      ctx.save();ctx.translate(x,y);ctx.scale(r,r);
      path('M0 -1.5 Q.12 -.14 1 0 Q.12 .14 0 1.5 Q-.12 .14 -1 0 Q-.12 -.14 0 -1.5',ivory);
      ctx.restore();
    }
    for(const [x,y] of [[354,0],[253,91],[276,-112],[313,-62],[313,59]])disc(x,y,2.5,gold);
  });
  for(let i=0;i<18;i++){
    ctx.save();ctx.rotate(i*Math.PI/9);
    ctx.scale(i%2?-1:1,i%2?.92:1);
    path('M-17 -101 C-30 -145 11 -144 -3 -178 Q-10 -195 -3 -209 C-3 -188 36 -175 20 -141 Q12 -124 18 -98 Z',amber,bronze,2);
    path('M-16 -104 C-30 -144 12 -149 -3 -178 Q-8 -195 -3 -206 C-11 -180 19 -180 1 -146 Q-12 -125 -2 -99 Z',ivory);
    path('M2 -96 Q-5 -117 8 -140 Q22 -166 3 -188 Q29 -166 18 -142 Q10 -126 17 -99 Z',ochre);
    path('M-11 -107 C-22 -146 20 -147 1 -182 M6 -108 Q2 -119 13 -141',null,bronze,1.4);
    ctx.restore();
  }
  disc(0,0,113,bronze);disc(0,0,110,ivory);disc(0,0,106,ochre);
  const face=ctx.createRadialGradient(-21,-31,18,0,0,104);
  face.addColorStop(0,ivory);face.addColorStop(.76,gold);face.addColorStop(1,amber);
  disc(0,0,103,face);
  for(let i=0;i<88;i++){
    ctx.save();ctx.rotate(i*Math.PI/44);
    const end=-(i%3===0?88:94);
    path('M0 -102 Q2 -97 6 '+end,null,ochre,1.1);
    ctx.restore();
  }

  // Sculpt the sockets, half-lowered lids and highlights in pairs.
  mirrored(()=>{
    path('M6 -25 Q29 -55 72 -28 Q55 -33 56 -13 Q36 7 14 -8 L10 13 Q0 23 6 -25Z',amber);
    path('M5 -26 Q31 -56 70 -28 Q38 -43 12 -21 L6 3Z',ochre);
    path('M4 -28 Q35 -61 73 -28 Q37 -46 10 -23Z',ink);
    path('M12 -13 Q36 -35 60 -12 Q40 4 12 -13Z',ivory,bronze,1.8);
    disc(35,-14.5,9.5,bronze);disc(35,-14,6.7,ink);disc(32,-16.5,2.3,ivory);
    path('M10 -10 Q32 -37 64 -14 L56 -11 Q35 -27 10 -10Z',ink);
    path('M16 -20 Q36 -38 58 -20 M17 -6 Q35 7 56 -5',null,bronze,1.65);
    path('M23 1 Q49 12 66 -4 Q60 18 40 19Z',ivory);
    path('M7 -23 Q5 -4 11 10 C26 15 14 28 5 21 Q0 27 -2 24 L0 16Z',amber);
    path('M6 -19 Q5 -2 10 9 M13 11 Q23 18 12 21 M2 22 Q6 15 13 19',null,ink,2);
    path('M7 25 Q4 32 11 36 M20 22 Q28 28 29 34',null,ochre,1.6);
    for(let i=0;i<8;i++){
      ctx.save();ctx.translate(i*3.8,-i*2.5);
      path('M46 48 q9 -9 10 -19',null,ochre,1.25);
      ctx.restore();
    }
    path('M5 67 Q36 65 44 44 Q28 77 4 75Z',amber);
  });
  path('M-2 -14 Q-2 3 -8 12 Q-3 19 5 13Z',ivory);
  path('M-27 40 Q-17 40 -7 35 L0 37 L7 35 Q18 40 27 40 Q0 64 -27 40Z',ochre);
  path('M-26 40 Q-9 42 0 41 Q9 42 26 40 M-25 39 l-2 4 M25 39 l2 4',null,ink,2.7);
  path('M-14 45 Q0 47 14 45 Q0 55 -14 45Z',ivory);
  path('M-12 55 Q0 58 12 55',null,bronze,1.7);
  path('M-17 70 Q0 51 17 70 Q0 76 -17 70Z',ivory);
  const map=new T.CanvasTexture(sheet);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const sun=new T.Mesh(new T.PlaneGeometry(8,4.5),new T.MeshBasicMaterial({map,alphaTest:.35}));
  sun.name='Sun of the play court';
  sun.rotation.y=Math.PI;
  return sun;
}
