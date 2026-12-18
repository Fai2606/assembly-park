// No. 54. Painted registers, printed on plaster, with a cooler second
// printing for the night theatre. All plates belong to the visiting room.
import {panel,PI,tau,sin,cos,sides} from './scenics.js?v=54';
export const colours={
  ink:0x102636,midnight:0x121c32,lapis:0x172e52,blue:0x234a78,
  pale:0x81bbae,gold:0xe1ab5a,bronze:0x946143,clay:0xb73539,umber:0x752336,
  cream:0xffebc7,bulb:0xffedbc,sand:0xe0b878,window:0x354769,glass:0x97bad0,shade:0x617fa4,
  sign:'#21385b',border:'#eeb25b',type:'#fbe9bf'
};
const {ink,lapis,blue,pale,clay,umber,cream,gold}=colours;
export const workshop={...colours,teal:0x146064,green:0x267c78,foam:pale,wine:umber,red:clay};

// Cream enamel Saturn on the single starter. Leave a strip of violet
// between the globe and its ring so it also reads at a low angle.
export function saturn(f){
  const point=(x,z)=>[x*cos(.393)+z*sin(.393),.151,z*cos(.393)-x*sin(.393)];
  const band=(a,w,h)=>point(w*cos(a),h*sin(a));
  for(let j=0;j<40;j++){
    const a=tau*j/40,b=tau*(j+1)/40;
    const p=band(a,.666,.189),q=band(b,.666,.189),u=band(a,.511,.099),v=band(b,.511,.099);
    f.tri(cream,p,q,u);f.tri(cream,q,u,v);
    for(const s of sides){
      const edge=t=>point(.329*cos(t),s*(.044+.276*sin(t)));
      if(j<20)f.tri(cream,point(0,s*.044),edge(a),edge(b));
    }
  }
}

const night='#17273f',lapisInk='#244775',azure='#478bab',bone='#fff0ca',amber='#e3a337',oxide='#b64f27';
function vocabulary(p){
  const rect=(c,...box)=>{p.fillStyle=c;p.fillRect(...box);};
  const draw=(c,d,w=2,b=night)=>{
    const path=new Path2D(d);
    if(c){p.fillStyle=c;p.fill(path);}
    if(w){p.strokeStyle=b;p.lineWidth=w;p.stroke(path);}
  };
  const disc=(c,x,y,r,b=night,w=2)=>{
    p.beginPath();p.arc(x,y,r,0,tau);p.fillStyle=c;p.fill();
    if(w){p.strokeStyle=b;p.lineWidth=w;p.stroke();}
  };
  function lotus(x,y,s){
    p.save();p.translate(x,y);p.scale(s,s);
    for(const j of [-2,2,-1,1,0]){
      p.save();p.rotate(j*.47);
      draw(j%2?bone:azure,'M0 0 Q-19 -20 0 -55 Q19 -20 0 0Z');
      p.restore();
    }
    draw(amber,'M-24 -10 Q0 -1 24 -10 L9 6 H-9Z');p.restore();
  }
  function frieze(y,h){
    rect(night,0,y,960,h);rect(amber,0,y+2,960,h-4);
    for(let i=0;i<40;i++){
      rect(night,i*24,y+4,22,h-8);rect([bone,lapisInk,bone,oxide,azure][i%5],i*24+2,y+5,18,h-10);
    }
  }
  return {rect,draw,disc,lotus,frieze};
}

// Two craftsmen face one small world. A falcon in a striped lappet
// works the furnace, the ibis measures the finished sphere with a plumb.
function workshopPrint(p,w,h){
  p.scale(w/960,h/350);p.lineJoin='round';p.lineCap='round';
  const {draw,disc,rect,lotus,frieze}=vocabulary(p);
  rect('#e5c08b',0,0,960,350);
  frieze(0,24);frieze(326,24);
  rect(night,0,303,960,5);rect(oxide,0,310,960,7);
  for(const side of sides){
    p.save();p.translate(side<0?960:0,0);p.scale(side,1);
    // Riverbank and long reed standards.
    for(let j=0;j<3;j++){
      const x=39+j*42,y=129+j*40;
      draw(null,'M'+x+' 301 v-'+(301-y),5,lapisInk);
      lotus(x,y,.83-j*.12);
    }
    draw(lapisInk,'M45 300 Q51 238 31 206 Q70 248 59 300Z M69 300 Q80 239 123 228 Q92 259 82 300Z');
    // Inverted spindles and short vertical inscriptions above the work.
    for(const x of [142,365,403]){
      rect(night,x,47,2,76);
      disc(x===365?oxide:amber,x+17,60,10);
      draw(null,'M'+(x+6)+' 81 h22 l-11 9 Z m0 16 h22 m-22 8 h22',3);
    }
    draw(amber,'M159 235 H228 V246 H213 V300 H196 V246 H159Z');
    draw(oxide,'M192 218 L289 216 Q314 217 311 240 L314 289 L341 296 Q349 302 337 302 L295 302 L285 250 L212 252Z');
    draw(oxide,'M206 220 Q256 204 278 225 L278 288 L307 298 L306 302 L261 302 L254 244 L200 246Z');
    draw(oxide,'M203 120 L248 119 L275 147 L247 205 L188 214 L197 175 Q171 134 203 120Z');
    draw(bone,'M188 199 L249 190 L294 216 L260 259 L169 243 Q151 233 188 199Z');
    for(let j=0;j<6;j++)draw(null,'M'+(190+j*9)+' 207 l'+(-14+j*6)+' 33',1.6,oxide);
    draw(amber,'M183 200 L249 187 L257 195 L177 209Z');
    draw(oxide,'M237 140 L291 175 L354 159 L386 146 L395 155 L359 172 L284 196 L218 161Z');
    draw(bone,'M184 127 Q212 202 261 138 L244 115Z');
    draw(azure,'M188 120 Q221 187 259 129 L248 118Z');
    draw(amber,'M196 114 Q220 163 252 126 L241 113Z');
    draw(lapisInk,'M175 161 L183 81 Q211 30 257 65 L245 112 L223 119 L216 181Z');
    for(let j=0;j<5;j++)draw(null,'M'+(181+8*j)+' '+(152+j*4)+' l5 -56',3,amber);
    if(side<0){
      draw(bone,'M196 82 Q223 41 259 72 L277 85 Q269 84 257 99 L251 118 L212 103Z');
      draw(amber,'M255 88 Q282 76 283 105 L273 97 L252 103Z');
      draw(night,'M207 87 L242 78 L253 85 L242 104 L239 94Z');
    }else{
      draw(night,'M193 90 Q219 43 258 76 Q303 91 319 143 Q278 91 253 97 Q237 130 193 90Z');
    }
    disc(amber,241,84,8);disc(night,243,84,4);
    draw(oxide,'M196 143 Q204 131 215 142 L268 186 L348 188 L372 177 H394 L373 200 L262 208Z');
    draw(amber,'M327 186 H341 V201 H327Z');
    draw(amber,'M346 170 H427 L411 181 H362Z');
    lotus(386,164,.62);
    p.restore();
  }
  draw(lapisInk,'M392 302 Q456 266 436 239 L410 215 H550 L524 239 Q504 266 568 302Z');
  draw(amber,'M419 227 H541 L531 245 H429Z M404 295 H556 V302 H404Z');
  disc(oxide,480,135,67);disc(amber,480,135,59);
  draw(lapisInk,'M424 153 Q475 184 543 118 Q522 177 432 178Z');
  draw(null,'M419 135 C273 228 673 118 543 121',5,night);
  draw(null,'M409 141 C323 209 626 133 557 122',3,bone);
  for(let j=0;j<9;j++)draw(null,'M'+(449+j*8)+' 211 v-11',3,oxide);
}

// Paired tapering pinions protect the shaft. Rosettes from the canopy
// are repeated here as the axle of the winged sun.
function wings(p,w,h){
  p.scale(w/960,h/210);p.lineJoin='round';
  const {rect,draw,disc,frieze}=vocabulary(p);
  rect(night,0,0,960,210);frieze(0,18);frieze(192,18);
  for(const s of sides){
    p.save();p.translate(480,99);p.scale(s,1);
    for(let i=16;i>=0;i--){
      const x=54+i*20,y=48-i*4;
      draw([azure,bone,amber,oxide][i%4],'M'+x+' '+(y-40)+' l75 -21 l-58 92 l-41 5Z',4);
    }
    draw(amber,'M39 -26 Q94 -73 223 -45 T453 -66 Q416 -2 236 -14 Q107 -23 65 31Z',5);
    draw(lapisInk,'M57 -17 Q119 -57 228 -34 T407 -36 Q372 -12 222 -25 Q146 -34 57 6Z');
    p.restore();
  }
  disc(amber,480,103,79);disc(oxide,480,103,67);
  for(let j=0;j<12;j++){
    p.save();p.translate(480,103);p.rotate(j*PI/6);
    draw(bone,'M0 -23 Q-20 -31 0 -59 Q20 -31 0 -23Z');p.restore();
  }
  disc(amber,480,103,23);
}

export function printPlates(root,solar=false){
  let model;
  return (x,y,z,w,h,yaw=0)=>{
    const plate=model?model.clone():panel(root,x,y,z,w,h,yaw,solar?wings:workshopPrint,1024);
    if(!model){
      model=plate;
      model.material.map.anisotropy=3;
      if(!solar)model.material.color.setHex(0xcdb998);
      model.name=solar?'Winged rosette':'The making of the sun';
      model.userData.airborne=true;model.material.defines={KEEP_GOLD:1};
    }
    if(plate!==model){
      root.add(plate);
      plate.position.set(x,y,z);plate.rotation.set(0,yaw,0);
      plate.scale.set(w/model.geometry.parameters.width,h/model.geometry.parameters.height,1);
    }
    return plate;
  };
}

export function pavement(root){
  const tile=panel(root,0,.085,-.988,27.64,25.74,0,(p,w,h)=>{
    p.scale(w/27.64,h/25.74);p.translate(13.82,13.858);
    p.fillStyle='#493629';p.fillRect(-14,-14,28,27);
    for(let j=-10;j<10;j++)for(let i=-12;i<12;i++){
      const x=i*1.25,y=j*1.25;
      p.fillStyle=(i+j)%2?'#2a405d':'#2e4663';
      if(Math.abs(x+.625)<7.5&&Math.abs(y+.625)<6.25)p.fillStyle=(i+j)%2?'#233858':'#273f61';
      p.fillRect(x+.01,y+.01,1.23,1.23);
      if(Math.abs(x)<5&&Math.abs(y)<5)continue;
      p.fillStyle='#c09862';p.beginPath();p.moveTo(x-.076,y);p.lineTo(x,y-.076);p.lineTo(x+.076,y);p.lineTo(x,y+.076);p.fill();
    }
    for(const s of sides)for(const d of [0,.13,.2]){
      p.fillStyle=d?'#f6ce84':night;
      p.fillRect(s*(11.25+d),-14,d?.05:.126,28);
      p.fillRect(-14,s*(8.75+d),28,d?.05:.126);
    }
    // Two uninterrupted brass aisles go directly under the arches.
    for(const s of sides)for(const x of [2.15,2.214,3.253,3.317]){
      const offset=x-2.733;
      p.strokeStyle='#dcaf68';p.lineWidth=.033;
      p.beginPath();p.moveTo(s*x,10.18);p.lineTo(s*x,-4.885-.395*offset);
      p.lineTo(s*(.734+offset),-6.736-.395*offset);p.lineTo(s*(.734+offset),-7.78);p.stroke();
    }
    for(const r of [1.617,1.711]){
      p.strokeStyle='#d19f58';p.lineWidth=r<1.7?.052:.021;
      p.beginPath();p.arc(0,4.014,r,0,tau);p.stroke();
    }
    p.font='bold .51px Arial';p.textAlign='center';p.fillStyle='#ffdd96';
    for(const s of sides)p.fillText('2/F',s*2.733,4.067);
    const shade=p.createRadialGradient(0,0,5,0,0,16);
    shade.addColorStop(0,'rgba(20,16,32,0)');shade.addColorStop(1,'rgba(24,17,27,.58)');
    p.fillStyle=shade;p.fillRect(-14,-14,28,27);
  },1024);
  tile.rotation.x=-PI/2;tile.userData.airborne=true;tile.material.map.anisotropy=4;
}
