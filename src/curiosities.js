import {MathUtils,Box3} from '../vendor/three.module.min.js';
import {Figure,group,finish,drum,oval,hose,arch,coin,ribbon,checks,performer,panel,floorShade,
        sin,cos,PI,tau,sides,navy,ink,petrol,sea,foam,red,wine,salmon,cream,lemon,bronze,light} from './scenics.js?v=54';
import {register,lettering} from './shop-counter.js?v=54';
import {shell,service,tile,disk,pulse,pendant,brass} from './shop-trades.js?v=54';
import {coats} from './kittens.js?v=54';
import {audio} from './park-sound.js?v=48';

const {abs,hypot}=Math,{smootherstep:ease}=MathUtils;
const blue=0x22548a,sky=0x8dccde,wood=0x773926,plum=0x432c45,rose=0xdd6881,
  coral=0xdc473c,pine=0x12433e,jade=0x3c988a,stone=0xd7dfd2,vanilla=0xffdf93;
const hex=c=>'#'+c.toString(16).padStart(6,'0');
function part(parent,name,x,y,z,draw){
  const g=group(parent,x,y,z),f=new Figure(g);
  g.name=name;draw(f);finish(f);return g;
}
function note(hz,len=.16){
  if(audio?.state!=='running')return;
  const t=audio.currentTime,n=audio.createOscillator(),a=audio.createGain();
  n.type='triangle';n.frequency.value=hz;a.gain.setValueAtTime(.044,t);
  a.gain.exponentialRampToValueAtTime(.0001,t+len);n.connect(a).connect(audio.destination);n.start();n.stop(t+len);
}
function cue(score){
  let last=Infinity;
  return u=>{
    if(last>u)last=-1;
    for(const [at,hz,length] of score)if(last<at&&u>=at&&u-at<.18)note(hz,length);
    last=u;
  };
}
// Fit the actual animal (including any cap) to a platform in shop units.
// Place the feet on the deck independently of the species' origin.
function clerk(p,kind,x,y,z,height,yaw){
  const actor=performer(p,kind,1,2),g=actor.body;
  g.rotation.y=yaw;
  const box=new Box3().setFromObject(g,true),k=height/(box.max.y-box.min.y);
  g.scale.setScalar(k);g.position.set(x,y-k*box.min.y,z);
  floorShade(p,y+.012,[[x,z,.85*k,1.04*k,.37]]);
  return (time,look,nod,tilt=0)=>{
    actor.head.rotation.set(.041*sin(time*2.2)+.19*nod,.27*look+.082*sin(time*1.31),tilt,'YXZ');
    if(actor.neck)actor.neck.rotation.set(.073*nod,.1*look,0);
  };
}
function consoleDesk(f,x,z,w,h,c,cap,n=4){
  f.block(ink,x,.127,z,w,.24,1.16);
  f.block(c,x,h*.5,z,w-.078,h-.15,1.087,.08);
  for(const y of [.21,h-.173])f.box(brass,x,y,z+.564,w-.081,.048,.03);
  f.block(cap,x,h-.072,z,w+.1,.144,1.255);
  for(let i=0;i<n;i++){
    const u=x+(i-(n-1)*.5)*(w-.19)/n;
    for(let j=0;j<2;j++){
      const y=.246+(h-.45)*(.5+j)/2;
      f.box(ink,u,y,z+.552,(w-.28)/n-.032,(h-.5)/2,.035);
      f.box(c,u,y,z+.576,(w-.28)/n-.07,(h-.5)/2-.036,.028);
      f.box(brass,u,y+.051,z+.612,.217,.082,.042);
      f.box(cream,u,y+.055,z+.636,.162,.043,.009);
      oval(f,bronze,u,y-.061,z+.623,.049,.043,.038,7,4);
    }
  }
}
function header(p,f,l,text,sub,c,y=6.29,z=-3.73){
  p.userData.counterSign=true;
  f.block(c,0,y,z,7.28,1.16,.31);
  for(const s of sides){
    drum(f,brass,s*2.86,y+.49,z,.034,7.26-y-.48);
    f.box(brass,0,y+.529*s,z+.14,7.17,.034,.088);
    for(let j=0;j<3;j++)oval(l,light,3.41*s,y+.24*(j-1),z+.197,.068,.068,.068,8,4);
  }
  lettering(p,text,sub,0,y,z+.166,6.413,.99,hex(c));
}
// A different collection on each wall. Small repeated fittings stay in
// one static batch per side and are released with the whole visit.
function cases(p,s,c,edge,tint,rows,goods){
  const g=group(p,s*8.034,0,-.12,-s*PI/2),f=new Figure(g);
  for(let j=-2;j<=2;j++){
    const x=3.05*j;
    f.box(c,x,3.11,0,3.02,5.31,.23);
    f.box(tint,x,3.43,.139,2.717,4.66,.073);
    for(const u of sides){
      f.box(edge,x+u*1.433,3.1,.438,.148,5.406,.865);
      f.box(brass,x+u*1.433,3.1,.891,.024,5.326,.036);
    }
    consoleDesk(f,x,.522,2.783,1.041,c,edge,3);
    for(let k=0;k<rows;k++){
      const h=4.557/rows,y=1.066+k*h;
      f.box(edge,x,y,.551,2.77,.081,.924);
      f.box(brass,x,y-.018,1.027,2.76,.03,.044);
      goods(f,x,y+.041,.624,j+2,k);
    }
    f.block(edge,x,5.701,.53,3.047,.17,1.12);
    for(let i=-3;i<=3;i++)disk(f,i%2?brass:cream,x+i*.39,5.702,1.11,.044,.034,6);
  }
  finish(f);
}
function seal(f,c,edge,padZ,r){
  coin(f,c,0,.014,padZ,r,56);
  for(const [a,b,m] of [[r-.067,.047,brass],[r-.31,.18,null],[r-.402,.04,edge],[1.19,.048,brass]])
    ribbon(f,m?[m]:[cream,edge],0,.018,padZ,a,b,64);
}

function furled(f,x,y,z,c){
  drum(f,brass,x,y,z,.023,1.934,.023,7);
  drum(f,c,x,y+.174,z,.064,1.454,.217,9);
  for(let i=0;i<6;i++){
    const a=tau*i/6;
    f.rod(i%2?c:cream,[x,y+.233,z],[x+.197*sin(a),y+1.64,z+.197*cos(a)],.022,.043,5);
  }
  drum(f,navy,x,y+1.211,z,.192,.103,.203,10);
  hose(f,[wood],.037,[[x,y+1.924,z],[x,y+2.11,z],[x+.14,y+2.19,z],[x+.24,y+2.102,z],[x+.23,y+2.03,z]],9);
}
function canopy(f){
  const at=(j,r)=>[2.143*r*sin(j*tau/48),-.851*r*r-.148*r**4*sin((j%4)*PI/4),2.143*r*cos(j*tau/48)];
  for(let j=0;j<48;j++){
    const c=[lemon,cream,red,cream][Math.floor(j/4)%4];
    for(let k=0;k<5;k++){
      const a=at(j,k/5),b=at(j+1,k/5),u=at(j,(k+1)/5),v=at(j+1,(k+1)/5);
      if(k)f.tri(c,a,u,b);f.tri(c,b,u,v);
      if(j%4===0)f.rod(blue,a,u,.023,.023,6);
    }
    f.rod(brass,at(j,1),at(j+1,1),.02);
    if(j%4===0){
      f.rod(navy,[0,-.89,0],at(j,.65),.024);
      oval(f,blue,...at(j,1),.056);
    }
  }
  oval(f,red,0,.039,0,.102);
}
export function* rain(p){
  shell(p,8.3,sky,blue,navy,0xd7ece5,0x5189af);yield;
  const dyes=[lemon,coral,sky,cream,blue,sea];
  for(const s of sides){
    cases(p,s,blue,navy,0x689fb7,2,(f,x,y,z,i,k)=>{
      for(let n=-2;n<=2;n++)furled(f,x+.49*n-.092,y,z,dyes[(n+2+i+3*k)%6]);
    });yield;
  }
  const f=new Figure(p),l=new Figure(p),padZ=1.33;
  checks(f,0x91c6cb,16.4,17.6,0,0,.006,.74);seal(f,sea,blue,padZ,2.667);
  for(const s of sides){
    for(const z of [5.68,1.45,-3.41])pendant(f,l,4.633*s,z,5.28,lemon,.51);
    for(let i=0;i<4;i++){
      const x=s*(3.82+i*.83),h=3.73+i*.586;
      hose(f,[i%2?blue:sea],.153,[[x,.1,-6.88],[x,h-.67,-6.88],[x-s*.38,h,-6.56],[s*2.65,h,-5.98]],18);
      for(let j=0;j<4;j++)drum(f,brass,x,.45+j*.782,-6.88,.187,.087,.187,10);
    }
    consoleDesk(f,4.872*s,-3.811,4.128,1.139,blue,lemon);
    for(let j=0;j<3;j++)furled(f,s*(5.328+.486*j),1.139,-4.056,dyes[j]);
  }
  f.box(blue,0,3.64,-8.45,6.73,6.22,.54);
  for(let i=-7;i<=7;i++)f.box(i%2?sea:sky,i*.41,3.384,-8.14,.066,5.33,.068);
  arch(f,[cream,lemon],0,2.55,-7.87,2.97,.32,.28,32);
  const z=-4.263;
  for(const [r,y,h,c] of [[2.772,.001,.332,navy],[2.798,.333,.136,brass],[2.75,.469,.172,blue],
    [2.758,.646,.086,cream],[2.548,.733,.017,sea],[1.109,.754,.122,lemon]])drum(f,c,0,y,z,r,h,r,48);
  for(let i=0;i<48;i++){
    const a=tau*i/48;
    oval(f,i%2?foam:blue,2.617*sin(a),.741,z+2.617*cos(a),.091,.049,.091,7,4);
  }
  for(let i=-4;i<=4;i++){
    const h=5.17+.087*cos(i*1.6),r=.664+.204*cos(i*2.13);
    oval(f,i%2?0xe3f1f8:0xf8fcff,i*.65,h,z,r,.47+.12*sin(i),.816,14,7);
    if(i%3===0)drum(f,navy,i*.65,h,z,.021,7-h);
  }
  header(p,f,l,'Rain Check','I N D O O R    W E A T H E R    •    1 7',navy,6.215,-2.93);
  finish(f,l);yield;
  const nod=clerk(p,'goose',0,.882,z+.535,1.762,-.57),till=register(p,-3.89,1.15,-3.84);
  const brolly=part(p,'Rain canopy',0,4.135,z,canopy);
  const stem=new Figure(p);
  drum(stem,brass,0,4.154,z,.028,1.091);
  oval(stem,lemon,0,4.666,z,.108,.143,.108);
  hose(stem,[blue],.053,[[0,.758,z-1.49],[0,3.041,z-1.49],[0,3.28,z-1.277],[0,3.49,z-.15],[0,4.099,z]],19);finish(stem);
  const shower=[];
  for(let i=0;i<6;i++)shower.push(part(p,'Shower',0,0,z,m=>{
    for(let j=0;j<16;j++){
      const a=(j+.17*i)*PI/8,r=.75+1.21*(.5+.5*sin(8*j+i));
      m.rod(0x76cdfd,[r*sin(a),0,r*cos(a)*.32],[r*sin(a),.198,r*cos(a)*.32],.029,.009,6);
    }
  }));
  const runoff=part(p,'Runoff',0,.753,z,m=>{
    for(let j=0;j<12;j++){
      const a=j*PI/6;
      for(let i=0;i<6;i++)oval(m,i%2?foam:sky,(2.14+.29*i/6)*sin(a),2.501-.412*i,(2.14+.29*i/6)*cos(a),.041,.119,.041,6,4);
      oval(m,cream,2.44*sin(a),.05,2.44*cos(a),.17,.054,.17,8,4);
    }
  });
  const sound=cue([[.7,521],[1.25,772],[5.6,305]]);
  return service(p,{padZ,label:'Test the umbrella',duration:7.1,tint:petrol,
    aisle:(x,v,r)=>abs(x)<6.67-r&&v> -3.09+r&&hypot(x,v-z)>2.84+r,
    play(t,u,look){
      const spread=pulse(u,.45,1.46,5.87,6.81),wet=pulse(u,1.69,2.25,5.11,5.61);
      const radius=.083+.917*spread;
      brolly.scale.set(radius,1.26-.26*spread,radius);brolly.rotation.y=.2*sin(u*4)*spread;
      runoff.visible=wet>.01;runoff.scale.set(1,Math.max(.01,wet),1);runoff.rotation.y=brolly.rotation.y;
      shower.forEach((g,i)=>{g.visible=wet>.01;g.position.y=4.938-((u*2.41+i/6)%1)*.956;g.scale.y=.13+wet;});
      till(pulse(u,.11,.31,.82,1.16));nod(t,look,-.76*spread,.123*wet*sin(3*t));sound(u);
    }});
}

function portrait(c,w,h,k){
  const [,fur,mark]=coats[k]??['',0x81674e,0x473127];
  const draw=(x,y,a,b,color,rot=0)=>{
    c.fillStyle=hex(color);c.beginPath();c.ellipse(x,y,a,b,rot,0,tau);c.fill();
  };
  const shape=(color,...points)=>{
    c.fillStyle=hex(color);c.beginPath();c.moveTo(...points[0]);
    for(const pt of points.slice(1))c.lineTo(...pt);
    c.closePath();c.fill();
  };
  c.save();c.scale(w/400,h/454);
  c.fillStyle='#fff8de';c.fillRect(0,0,400,454);
  c.save();c.beginPath();c.rect(16,16,368,368);c.clip();
  c.fillStyle=k%2?'#bd473e':'#155763';c.fillRect(0,0,400,400);
  for(let i=0;i<28;i++){
    const a=i*tau/28,b=a+.088;
    shape(k%2?salmon:sea,[200,213],[200+400*sin(a),213+400*cos(a)],[200+400*sin(b),213+400*cos(b)]);
  }
  draw(200,212,157,157,vanilla);draw(200,212,152,152,lemon);
  draw(200,398,124,108,fur);draw(200,392,77,117,cream);
  for(const s of sides){
    shape(k===2&&s<0?ink:fur,[200+111*s,191],[200+120*s,66],[200+26*s,142]);
    shape(salmon,[200+99*s,161],[200+110*s,91],[200+51*s,139]);
  }
  draw(200,227,134,119,fur);
  if(k===2){
    draw(130,195,53,71,ink,.461);draw(262,178,44,61,mark,-.361);
  }else if(k===1)shape(cream,[142,302],[200,200],[258,302]);
  else{
    for(let i=-2;i<=2;i++){
      const x=200+i*26,y=108+3*i*i;
      shape(mark,[x-10,y],[x+9,y],[x-i*7,y+41-abs(i)*6]);
    }
    for(const s of sides)for(let i=0;i<3;i++){
      const y=227+i*22,x=200+s*(133-i*i*2);
      shape(mark,[x,y-11],[x,y+3],[x-s*41,y+12]);
    }
  }
  for(const s of sides){
    draw(200+56*s,216,31,32,ink);draw(200+56*s,216,27,28,0x91ac58);
    draw(200+56*s,216,20,25,ink);draw(193+56*s,203,6,7,cream);
    draw(200+27*s,273,37,31,cream);
    for(let i=-1;i<=1;i++)shape(cream,[200+s*42,274+i*6],[200+s*147,274+i*25],[200+s*42,277+i*6]);
  }
  shape(ink,[182,252],[218,252],[200,272]);shape(salmon,[186,254],[214,254],[200,267]);
  c.restore();c.textAlign='center';c.fillStyle='#582235';c.font='italic bold 27px Georgia';c.fillText('Still Life     •     Nº 20',200,430);c.restore();
}
function cameraBody(f,x,y,z,c,r){
  f.block(c,x,y+.295*r,z,1.032*r,.59*r,.491*r);
  f.box(brass,x,y+.494*r,z,1.06*r,.069*r,.508*r);
  f.block(c,x,y+.622*r,z,.4*r,.148*r,.391*r);
  for(const [k,col] of [brass,ink,sea,navy].entries())
    disk(f,col,x,y+.285*r,z+(.3+k*.04)*r,(.219-.038*k)*r,.055*r,12);
  f.box(cream,x-.372*r,y+.403*r,z+.253*r,.111*r,.076*r,.022*r);
  drum(f,red,x+.341*r,y+.58*r,z,.061*r,.063*r,.061*r,8);
}
export function* photo(p){
  const padZ=1.698;
  shell(p,8.3,0xb96553,plum,wood,0x6c392b,0x312138);yield;
  const f=new Figure(p),l=new Figure(p);
  for(let i=-10;i<=10;i++)tile(f,i%2?0x9d5841:0x8f4935,0,i*.837,16.52,.809);
  tile(f,wine,0,3.39,6.14,10.87,.012);
  for(const s of sides){
    for(const a of [2.78,2.98])tile(f,brass,s*a,3.39,.038,10.86,.016);
    for(let j=-3;j<=3;j++){
      const z=2.312*j;
      const g=group(p,s*7.92,0,z,-s*PI/2),w=new Figure(g);
      w.box(plum,0,3.482,0,2.279,4.56,.391);
      w.box(brass,0,4.12,.216,2.09,2.6,.061);
      w.box(ink,0,4.12,.257,1.944,2.474,.035);
      panel(g,0,4.12,.284,1.774,2.014,0,(c,x,y)=>portrait(c,x,y,(j+3+(s>0?1:0))%5),256);
      consoleDesk(w,0,.456,2.287,1.22,plum,wood,2);
      cameraBody(w,0,1.237,.58,j%2?navy:wine,1.7);
      for(const k of sides)drum(w,brass,k*1.126,.68,.284,.038,5.153,.038,8);
      finish(w);
    }
    for(const z of [5.87,.49,-4.33])pendant(f,l,5.71*s,z,5.445,plum,.538);
    for(let j=0;j<15;j++){
      const x=s*(2.31+.381*j);
      drum(f,j%2?0x9c2436:0x7b142f,x,.064,-8.186,.244,6.83,.244,9);
    }
    // Grounded studio lamps on brass tripods with umbrella reflectors.
    const x=s*5.271,z=-2.74;
    for(let j=0;j<3;j++)f.rod(wood,[x+.61*sin(tau*j/3),0,z+.61*cos(tau*j/3)],[x,1.279,z],.064,.04);
    drum(f,brass,x,.72,z,.044,2.812);
    const shade=group(p,x,3.64,z,-.37*s),a=new Figure(shade),b=new Figure(shade);
    a.rod(plum,[0,0,-.62],[0,0,.066],.181,.919,12);
    disk(a,brass,0,0,.089,.937,.067,12);disk(a,cream,0,0,.109,.881,.019,12);
    for(let k=0;k<12;k++)a.rod(wood,[0,0,.127],[.85*sin(k*PI/6),.85*cos(k*PI/6),.127],.011);
    oval(b,light,0,0,.152,.235);finish(a,b);
  }
  f.box(plum,0,3.589,-8.224,4.747,6.854,.361);
  for(let i=-6;i<=6;i++)f.box(bronze,i*.329,3.361,-7.99,.111,6.634,.061);
  header(p,f,l,'Still Life','P O R T R A I T S    •    I N    O N E    T A K E',plum);
  consoleDesk(f,0,-3.092,6.896,1.27,plum,wood,7);
  f.block(wood,0,3.044,-5.416,4.105,3.514,.836);
  f.block(brass,0,3.043,-4.954,3.636,3.071,.211);
  f.block(plum,0,3.045,-4.824,3.465,2.872,.122);
  for(const s of sides){
    drum(f,brass,s*1.596,1.277,-4.636,.044,2.583);
    for(const y of [1.61,4.48])disk(f,cream,s*1.593,y,-4.717,.064);
  }
  f.block(wood,0,5.012,-5.562,1.622,.562,.936);
  f.box(brass,0,4.993,-5.077,1.367,.36,.044);
  f.box(ink,0,4.993,-5.04,1.197,.283,.041);
  drum(f,bronze,-1.377,4.739,-5.451,.32,.152);
  drum(f,red,-1.377,4.89,-5.451,.255,.194);
  f.box(ink,0,1.296,-2.987,2.875,.038,.193);
  for(const s of sides)f.rod(brass,[s*1.408,1.314,-2.98],[s*1.408,1.548,-2.98],.04);
  finish(f,l);yield;
  const lens=part(p,'Bellows',0,3.144,-4.72,a=>{
    for(let i=0;i<11;i++){
      const r=2.42-i*.065;
      a.box(i%2?0x523133:ink,0,0,i*.116,r+(i%2?.196:0),r+(i%2?.196:0),.118);
    }
    for(const [i,c] of [wood,brass,ink,brass,plum,sea,ink].entries())
      disk(a,c,0,0,1.397+i*.089,1.179-.116*i,.19,32);
    disk(a,cream,-.151,.133,1.948,.104);
  });
  const iris=part(p,'Iris',0,3.144,-2.59,a=>{
    for(let j=0;j<9;j++){
      const v=u=>[.612*sin(u*tau/9),.612*cos(u*tau/9),0];
      a.tri(j%2?navy:ink,[0,0,0],v(j),v(j+1));
    }
  });
  const print=part(p,'Portrait print',0,1.314,-2.93,a=>a.box(cream,0,1.529,0,2.709,3.058,.033));
  const card=panel(print,0,1.529,.024,2.687,3.047,0,(c,w,h)=>portrait(c,w,h,4),512);
  const lookAt=clerk(p,'bear',-3.167,.026,-5.438,2.932,.42),till=register(p,2.589,1.278,-3.12);
  floorShade(p,.023,[[0,-3.047,4.62,1.219],...sides.map(s=>[s*5.271,-2.74,.941,.77])]);
  const sound=cue([[1.02,260],[1.51,388],[2.108,1042,.08],[2.17,161,.09],[3.37,740]]);
  let previous=100;
  return service(p,{padZ,label:'Take a portrait',duration:8.15,tint:petrol,
    aisle:(x,z,r)=>abs(x)<6.69-r&&z> -2.211+r&&(abs(x)<4.49-r||z> -1.996+r),
    play(t,u,look,k=4){
      const bellows=pulse(u,.42,1.357,2.23,2.744),expose=pulse(u,1.989,2.098,2.19,2.283);
      lens.scale.z=.464+.566*bellows+.052*sin(u*12)*bellows;
      iris.position.z=lens.position.z+1.986*lens.scale.z;
      iris.rotation.z=3*expose;iris.scale.setScalar(.001+.89*expose);iris.visible=expose>.001;
      if(previous<2.11&&u>=2.11){
        const map=card.material.map,cv=map.image;
        portrait(cv.getContext('2d'),cv.width,cv.height,k);
        map.needsUpdate=true;print.userData.coat=k;
      }
      previous=u;
      const show=pulse(u,2.728,3.791,7.154,8.079);
      print.visible=show>.001;print.scale.y=Math.max(.001,show);print.rotation.x=-.079*show;
      card.material.map.repeat.y=show;card.material.map.offset.y=1-show;
      lookAt(t,look,bellows,-.211*show);till(pulse(u,.04,.31,.68,.988));sound(u);
    }});
}

function sock(f,x,y,z,c,r,side=1){
  // A ribbed cuff, heel and contrast toe, hanging by the cuff.
  f.box(c,x,y-.431*r,z,.413*r,.831*r,.134*r);
  for(const [k,col] of [cream,c,cream].entries())f.box(col,x,y-(.051+.085*k)*r,z,.449*r,.087*r,.152*r);
  f.block(c,x+.159*r*side,y-.837*r,z,.738*r,.349*r,.142*r,.255);
  oval(f,cream,x+.506*r*side,y-.839*r,z,.168*r,.169*r,.082*r,9,5);
  oval(f,lemon,x-.084*r*side,y-.901*r,z,.132*r,.115*r,.084*r,9,5);
  for(let j=-1;j<=1;j++)disk(f,cream,x+.108*r*j,y-(.44+.103*(j%2===0))*r,z+.075*r,.034*r,.018,7);
}
function washer(f,x,y,z,r,c){
  f.block(c,x,y,z,2.199*r,2.468*r,1.498*r,.136);
  f.block(cream,x,y+.882*r,z+.754*r,2.016*r,.459*r,.098*r,.082);
  for(let j=0;j<4;j++)disk(f,[red,lemon,navy,sea][j],x+r*(-.82+.221*j),y+.871*r,z+.838*r,.068*r,.062*r,10);
  for(let j=0;j<2;j++)disk(f,j?navy:brass,x+.706*r,y+.871*r,z+(.858+.041*j)*r,r*(.188-j*.051),.066*r,16);
  for(const [k,col] of [ink,brass,cream,navy,0x355b70].entries())
    disk(f,col,x,y-.195*r,z+(.809+k*.04)*r,(.914-k*.061)*r,.08*r,26);
  for(const a of sides)f.box(navy,x+.796*r*a,y-1.246*r,z,.284*r,.149*r,.844*r);
}
export function* socks(p){
  const padZ=1.681;
  shell(p,8.3,foam,navy,sea,cream,0xf0c997);yield;
  const f=new Figure(p),l=new Figure(p);
  checks(f,0x5caca9,16.38,17.71,0,0,.005,.777);
  for(const s of sides){
    for(const v of [1.84,2.093])tile(f,v<2?red:navy,v*s,3.2,.091,11.182,.011);
    const g=group(p,7.159*s,0,.014,-s*PI/2),m=new Figure(g);
    for(let i=-3;i<=3;i++){
      const x=i*2.267;
      washer(m,x,1.274,0,.967,i%2?sea:red);
      for(let j=0;j<4;j++){
        const c=[cream,sky,salmon,lemon][(i+4+j)%4];
        m.block(c,x+.043*sin(j),2.55+.243*j,0,1.772,.244,.913,.266);
        for(const a of sides)m.box(navy,x+.654*a,2.55+.243*j,.46,.061,.183,.019);
      }
      const y=5.442+.215*cos(i);
      for(let j=-1;j<=1;j++){
        const u=x+.637*j;
        sock(m,u,y,.352,[red,sea,wine,blue][(i+j+4)%4],.762,i%2?1:-1);
        m.box(wood,u,y+.061,.371,.072,.243,.184);
      }
      m.rod(navy,[x-1.134,y+.086,.344],[x+1.134,y+.086,.344],.029);
    }
    finish(m);yield;
    for(const z of [-4.21,.39,5.17])pendant(f,l,4.679*s,z,5.151,coral,.52);
    consoleDesk(f,4.13*s,-3.168,3.948,1.151,sea,wood);
    for(let i=0;i<7;i++){
      const x=s*(2.545+i*.769),h=4.063+.439*cos(i);
      hose(f,[i%2?red:cream],.137,[[x,.2,-7.633],[x,h-.629,-7.633],[x,h,-7.43],[x-s*.777,h,-7.066],[x-s*.995,h+1.66,-7.066]],18);
      for(let j=0;j<4;j++)drum(f,brass,x,.618+j*.713,-7.633,.182,.08,.182,9);
    }
  }
  for(let i=0;i<5;i++){
    f.block(i%2?lemon:cream,4.572,1.278+i*.213,-3.19,1.662,.221,.919);
    f.box(red,4.572,1.276+i*.213,-2.716,.168,.201,.043);
  }
  const y=2.552,z=-5.479;
  washer(f,0,y,z,1.902,red);
  f.box(navy,0,4.99,-2.831,12.8,.18,.244);
  for(const s of sides){
    drum(f,brass,6.16*s,.06,-2.831,.067,5.174);
    disk(f,navy,6.16*s,4.99,-2.466,.341,.237);
    disk(f,brass,6.16*s,4.99,-2.44,.242,.042);
  }
  // A short clerk stands on the stack of clean towels behind the till.
  for(let i=0;i<4;i++){
    f.block(i%2?cream:sky,-3.779,.126+i*.25,-5.024,2.17,.254,2.05,.15);
    f.box(red,-4.43,.125+i*.25,-3.994,.133,.22,.018);
  }
  header(p,f,l,'Odd Socks','W A S H   I N   P A I R S    •    R E T U R N   S I N G L Y',wine,6.209,-2.931);
  finish(f,l);yield;
  const drumFace=part(p,'Sock carousel',0,y-.371,z+1.866,m=>{
    for(let i=0;i<32;i++){
      const a=i*PI/16;
      disk(m,i%2?sky:foam,1.169*cos(a),1.169*sin(a),.027,.041,.019,7);
    }
    for(const [i,c] of [red,sky,lemon,rose,sea,cream].entries()){
      const a=i*tau/6;
      const v=group(m.parent,.669*sin(a),.669*cos(a),.091);
      v.rotation.z=-a+.51;
      const w=new Figure(v);sock(w,0,.312,0,c,.699);finish(w);
    }
    for(let i=0;i<11;i++){
      const a=i*2.4,r=.971*Math.sqrt(i/11);
      oval(m,i%3?foam:cream,r*sin(a),r*cos(a),.251,.08+.025*(i%4),.117,.072,8,4);
    }
  });
  const trolley=part(p,'Lost property',-5.529,4.97,-2.546,m=>{
    for(const s of sides){
      disk(m,brass,s*.201,0,.011,.139,.246);
      disk(m,ink,s*.201,0,.031,.056);
    }
    m.block(navy,0,-.185,.01,.806,.231,.366);
    m.box(lemon,0,-.195,.205,.702,.039,.044);
  });
  const prize=part(trolley,'One left sock',0,-.32,0,m=>{
    m.box(wood,0,-.291,.024,.19,.611,.142);
    sock(m,0,-.421,.033,rose,1.843,-1);
    for(let i=0;i<2;i++)m.box(cream,.045,-1.067-.152*i,.17,.746,.066,.038);
  });
  const till=register(p,-5.224,1.16,-3.211),nod=clerk(p,'rabbit',-3.779,1.005,-5.024,2.35,.33);
  const sound=cue([[.166,328],[.522,493],[3.283,739],[4.178,659],[4.418,494]]);
  return service(p,{padZ,label:'Spin the wash',duration:8.892,tint:petrol,
    aisle:(x,z,r)=>abs(x)<5.842-r&&z> -2.495+r,
    play(t,u,look){
      const wash=ease(u,.354,3.912),ride=pulse(u,3.062,4.829,6.793,8.551);
      drumFace.rotation.z=-tau*4*wash+.054*sin(u*33)*sin(wash*PI);
      trolley.position.x=-5.529+5.529*ride;
      prize.rotation.z=sin(u*6.42)*.416*sin(PI*ride)+.089*sin(t*2.3);
      nod(t,look,.46*sin(u*10)*sin(PI*wash),.279*ride);till(pulse(u,.043,.419,.86,1.12));sound(u);
    }});
}

function teacup(f,x,y,z,r,c){
  drum(f,c,x,y,z,.696*r,.092*r,.817*r,16);
  drum(f,cream,x,y+.088*r,z,.316*r,.128*r,.352*r,14);
  drum(f,c,x,y+.21*r,z,.341*r,.58*r,.569*r,16);
  for(const h of [.255,.681,.788])drum(f,h===.681?cream:brass,x,y+h*r,z,(.292+.369*h)*r,.041*r,(.301+.369*h)*r,16);
  drum(f,wood,x,y+.83*r,z,.512*r,.013*r,.512*r,14);
  for(let i=0;i<8;i++){
    const p=k=>[x+r*(.468+.296*sin(k*PI/8)),y+r*(.55+.183*cos(k*PI/8)),z];
    f.rod(c,p(i),p(i+1),.043*r,.043*r,6);
  }
}
function teapot(m){
  const ivory=0xfff6d9;
  oval(m,ivory,0,0,0,1.381,1.042,1.03,28,14);
  for(const [y,r,col] of [[-.96,.673,brass],[-.879,.801,pine],[.872,.803,pine],[.944,.754,brass]])
    drum(m,col,0,y,0,r,.089);
  oval(m,jade,0,.977,0,.756,.268,.763,20,8,0);
  drum(m,brass,0,1.229,0,.08,.149);
  oval(m,red,0,1.414,0,.153);
  hose(m,[pine],.117,[[-1,.598,0],[-1.678,.87,0],[-1.949,.421,0],[-1.672,-.194,0],[-1.072,-.479,0]],24);
  hose(m,[jade,jade,jade,brass],.174,[[1.074,-.325,0],[1.586,-.163,0],[1.839,.42,0],[2.02,.57,0],[2.12,.57,0]],21);
  m.rod(pine,[2.021,.57,0],[2.121,.57,0],.208,.222,12);
  disk(m,pine,0,0,1.041,.57,.116,32);disk(m,brass,0,0,1.068,.508,.033,32);
  disk(m,jade,0,0,1.092,.466,.039,32);
  for(let i=0;i<8;i++){
    const a=i*PI/4;
    m.rod(cream,[.096*sin(a),.096*cos(a),1.106],[.34*sin(a),.34*cos(a),1.106],.023,.078,7);
  }
  oval(m,lemon,0,0,1.145,.108);
  for(const s of sides)for(let i=0;i<3;i++){
    const u=s*(.691+.198*i);
    for(const y of [-.23,0,.23])oval(m,wine,u,y,1.043*Math.sqrt(1-(u/1.38)**2-y*y),.054,.051,.049,7,4);
  }
}
export function* tea(p){
  shell(p,8.3,0xf5b697,pine,jade,0xefcea3,0x86bcb2);yield;
  const colors=[jade,coral,vanilla,blue,cream],padZ=1.47;
  for(const s of sides){
    cases(p,s,pine,jade,0x437a6d,4,(m,x,y,z,j,k)=>{
      if(k%2===1){
        for(let i=-1;i<=1;i++){
          const u=x+i*.848,c=colors[(i+2+j+k)%5];
          drum(m,c,u,y,z,.317,.814,.317,12);
          for(const h of [.049,.723,.811])drum(m,brass,u,y+h,z,.324,.048,.331,12);
          disk(m,cream,u,y+.408,z+.323,.188,.04,10);
          disk(m,wine,u,y+.408,z+.34,.111,.035,8);
        }
      }else for(const i of sides)teacup(m,x+.657*i,y,z,.764,colors[(i+2+j+k)%5]);
    });yield;
  }
  const f=new Figure(p),l=new Figure(p);
  checks(f,0xffeccc,16.28,17.62,0,0,.006,.84);
  tile(f,pine,0,1.618,9.85,6.513,.009);
  for(const s of sides){
    tile(f,brass,4.673*s,1.62,.076,6.336,.012);
    tile(f,brass,0,1.62+3.036*s,9.283,.072,.012);
    for(const z of [-4.752,.37,5.433])pendant(f,l,4.98*s,z,5.671,wine,.642);
    for(let j=0;j<3;j++){
      const x=s*(1.371+j*2.671);
      f.box(pine,x,3.123,-8.663,2.633,5.595,.236);
      f.box(jade,x,2.773,-8.534,2.401,4.746,.07);
      arch(f,[cream],x,4.482,-8.291,1.151,.126,.284);
      for(const k of sides)drum(f,cream,x+1.191*k,.273,-8.304,.077,4.225,.074,8);
      for(let i=0;i<8;i++){
        const a=i*PI/4;
        f.rod(i%2?salmon:vanilla,[x,3.172,-8.33],[x+.897*sin(a),3.172+1.335*cos(a),-8.33],.034,.165,7);
      }
      disk(f,wine,x,3.172,-8.131,.348,.196,20);disk(f,lemon,x,3.172,-8.09,.211,.056);
    }
    consoleDesk(f,s*4.409,-2.863,5.131,1.186,pine,wood,5);
  }
  consoleDesk(f,0,-2.547,3.602,1.189,wine,wood,4);
  for(let j=0;j<5;j++){
    const h=1.37+.346*j;
    drum(f,brass,-5.891,h,-2.847,.51-.048*j,.041);
    for(let i=0;i<6;i++)oval(f,i%2?salmon:vanilla,-5.891+(.383-j*.048)*sin(i*PI/3),h+.094,-2.84+(.383-j*.048)*cos(i*PI/3),.103,.082,.107,8,4);
  }
  drum(f,brass,-5.891,1.191,-2.847,.039,1.94);oval(f,lemon,-5.891,3.169,-2.847,.079);
  // Cantilever the pivot from behind the pot so the hoist clears the sign.
  drum(f,pine,-2.12,3.51,-4.559,.091,3.74,.093,12);
  for(const h of [3.86,4.02,7.11])drum(f,brass,-2.12,h,-4.559,.133,.073);
  disk(f,pine,-2.12,3.51,-4.351,.29,.459);
  disk(f,brass,-2.12,3.51,-3.941,.144,.43);
  drum(f,pine,1.76,1.191,-3.102,.088,1.079);
  for(const h of [1.221,1.969,2.243])drum(f,brass,1.76,h,-3.102,.143,.069);
  oval(f,red,1.76,2.339,-3.102,.112);
  header(p,f,l,'One Lump','F I N E   T E A    •    B Y   T H E   D R O P',pine,6.167,-1.962);
  finish(f,l);yield;
  const z=-3.102;
  const kettle=part(p,'Tilt kettle',-2.12,3.51,z,teapot);
  const tray=part(p,'Tea trolley',0,1.21,z,m=>{
    drum(m,brass,0,0,0,.576,.088);drum(m,pine,0,.091,0,.507,.069);teacup(m,0,.161,0,.438,cream);
  });
  const stream=part(p,'Tea stream',0,2.927,z,m=>drum(m,0xb6671e,0,-1,0,.041,1,.063,10));
  const steam=[];
  for(let j=0;j<3;j++)steam.push(part(p,'Fragrant steam',0,0,0,m=>
    hose(m,[cream],.018,[[0,0,0],[.049,.093,0],[-.033,.224,0],[.048,.379,0]],10)));
  const sugar=part(p,'One lump',0,0,z,m=>m.block(cream,0,0,0,.191,.192,.19,.237));
  const spoon=part(p,'Sugar spoon',1.76,2.27,z,m=>{
    m.rod(brass,[0,0,0],[-1.597,0,0],.042);oval(m,brass,-1.76,0,0,.276,.04,.173);
  });
  const nod=clerk(p,'elephant',3.751,.016,-5.651,3.612,-.52);
  const till=register(p,5.678,1.193,-2.84);
  const sound=cue([[.22,587],[2.142,439],[4.371,880,.33],[5.11,988,.35]]);
  return service(p,{padZ,label:'Pour the tea',duration:8.01,tint:petrol,
    aisle:(x,z,r)=>abs(x)<6.665-r&&z> -2.04+r,
    play(t,u,look){
      const pour=pulse(u,.61,1.816,3.193,4.171),flow=pulse(u,1.821,2.103,2.948,3.182);
      kettle.rotation.z=-.526*pour;stream.visible=flow>.002;stream.scale.y=1.205*flow;
      const sweet=pulse(u,3.324,4.207,4.579,5.362),fall=ease(u,4.237,4.451);
      spoon.rotation.y=-PI*.5*(1-sweet);spoon.rotation.x=1.34*pulse(u,4.167,4.329,4.481,4.731);
      sugar.visible=u<4.452||u>7.864;
      sugar.position.set(1.76*(1-cos(spoon.rotation.y)),2.41-.708*fall,z+1.76*sin(spoon.rotation.y));
      if(u>7.864)sugar.position.y=2.41;
      sugar.rotation.z=fall*2.71;
      tray.position.z=z+1.047*pulse(u,4.86,5.87,6.913,7.707);
      steam.forEach((g,i)=>{
        const v=(t*1.18+i*.331)%1;
        g.position.set(.12*(i-1)+.05*sin(t*3+v),1.724+v*.58,tray.position.z);
        g.scale.setScalar(.01+sin(v*PI)*pulse(u,2.33,3.09,6.876,7.63));
      });
      nod(t,look,pour,.132*sin(u*4)*sweet);till(pulse(u,.09,.31,.87,1.15));sound(u);
    }});
}

function balloon(f,x,y,z,r,c){
  oval(f,c,x,y,z,.838*r,r,.838*r,10,7);
  f.rod(c,[x,y-.94*r,z],[x,y-1.14*r,z],.026,.148*r);
  oval(f,cream,x-.31*r,y+.461*r,z+.642*r,.087*r,.171*r,.051*r,7,4);
}
function blimp(m){
  oval(m,coral,0,0,0,1.459,.887,.941,24,13);
  // Two silver bands follow the balloon, including the hidden underside.
  for(const x of [-.557,.444]){
    const at=(u,a)=>[u,.899*Math.sqrt(1-(u/1.459)**2)*sin(a),.954*Math.sqrt(1-(u/1.459)**2)*cos(a)];
    for(let j=0;j<28;j++){
      const a=j*tau/28,b=(j+1)*tau/28;
      m.tri(cream,at(x,a),at(x,b),at(x+.148,b));
      m.tri(cream,at(x,a),at(x+.148,b),at(x+.148,a));
    }
  }
  for(const s of sides){
    oval(m,cream,-.982,.167,s*.641,.143,.154,.086);
    oval(m,navy,-1.018,.18,s*.711,.083,.087,.055);
    oval(m,lemon,.042,-.224,s*.889,.381,.161,.122);
  }
  oval(m,lemon,-1.442,-.122,0,.103,.08,.18);
  oval(m,lemon,.051,.831,0,.588,.242,.136);
  drum(m,red,0,-1.014,0,.134,.16,.054);
}
export function* balloons(p){
  const padZ=1.712,z=-3.56;
  shell(p,8.3,0x5497a9,blue,navy,0xcee0cf,0x234569);yield;
  const f=new Figure(p),l=new Figure(p);
  const colors=[red,lemon,foam,rose,blue,cream];
  checks(f,0xa1cdc3,16.451,17.629,0,0,.005,1.082);seal(f,blue,coral,padZ,3.29);
  for(const s of sides){
    const g=group(p,s*7.672,0,0,-s*PI/2),m=new Figure(g);
    for(let j=-2;j<=2;j++){
      const x=j*3.026;
      m.block(navy,x,1.069,.13,2.793,2.11,.844,.13);
      for(let i=-1;i<=1;i++){
        const X=x+i*.811;
        drum(m,colors[(j+i+5)%6],X,.156,.493,.326,1.809,.326,12);
        for(const y of [.314,1.634,1.921])drum(m,brass,X,y,.493,.342,.091,.342,12);
        drum(m,cream,X,1.987,.493,.328,.328,.143,12);
        drum(m,bronze,X,2.313,.493,.082,.274,.082,8);
      }
      for(let i=0;i<7;i++){
        const u=x+.726*sin(i*2.41),y=3.12+i*.379,v=.429+.479*cos(i*2.41);
        m.rod(cream,[x,2.16,.489],[u,y-.405,v],.012,.012,4);
        balloon(m,u,y,v,.504,colors[(j+2+i)%6]);
      }
      m.box(brass,x,5.948,.041,3.02,.082,1.278);
      for(const u of sides)m.box(cream,x+1.449*u,3.142,.036,.061,5.57,1.21);
    }
    finish(m);yield;
    for(const v of [5.971,.664,-4.767])pendant(f,l,5.607*s,v,5.793,coral,.52);
    consoleDesk(f,4.67*s,z,4.049,1.129,blue,coral);
    for(let i=0;i<4;i++){
      const x=s*(1.99+i*1.17),h=3.401+.641*i,c=colors[i];
      drum(f,navy,x,.054,-7.69,.592,.301);
      drum(f,c,x,.356,-7.69,.511,h);
      for(const y of [.561,1.819,h+.305])drum(f,brass,x,y,-7.69,.537,.097,.537,16);
      hose(f,[c],.112,[[x,h+.368,-7.69],[x,h+.791,-7.688],[x-.32*s,h+.969,-7.58],[s*.991,h+.963,-7.494],[s*.62,h+.629,-7.111],[s*.62,.904,-6.22],[s*.24,.626,z]],22);
    }
  }
  arch(f,[cream,red],0,1.431,-6.514,4.735,.301,.411,30);
  for(let i=0;i<=30;i++)oval(l,light,4.875*cos(i*PI/30),1.431+4.875*sin(i*PI/30),-6.267,.064,.064,.064,7,4);
  header(p,f,l,'Light Air','L I F T   T E S T S     •     B A L L O O N S',navy,6.233,-1.981);
  for(const [y,r,h,c] of [[0,1.922,.218,navy],[.218,1.864,.069,brass],[.289,1.599,.273,blue],[.562,1.622,.156,red]])
    drum(f,c,0,y,z,r,h,r,36);
  for(const s of sides){
    const x=1.36*s;
    drum(f,ink,x,.719,z,.16,1.283);
    drum(f,brass,x,1.811,z,.218,.227);
    for(let i=0;i<3;i++)disk(f,[navy,cream,red][i],x,1.917,z+.24+.045*i,[.437,.349,.062][i],.218-i*.089);
    for(let j=-4;j<=4;j++)disk(f,blue,x+.263*sin(j*.576),1.917+.263*cos(j*.576),z+.296,.022,.018,7);
  }
  finish(f,l);
  const gauges=sides.map(s=>part(p,'Pressure',1.36*s,1.917,z+.345,m=>m.rod(red,[0,0,0],[0,.317,0],.031,.011)));
  const pump=part(p,'Foot pump',0,.718,z,m=>{
    for(let j=0;j<9;j++)drum(m,j%2?wine:red,0,j*.114,0,j%2?.621:.713,.115,j%2?.711:.621,20);
    drum(m,brass,0,1.021,0,.731,.116);
    drum(m,navy,0,1.137,0,.269,.149,.108);
  });
  const fish=part(p,'Flying fish',0,0,z,blimp);
  const tail=part(fish,'Tail fin',1.324,0,0,m=>{
    for(const s of sides){
      m.rod(lemon,[0,0,0],[.57,s*.486,0],.152,.23,10);
      oval(m,lemon,.58,s*.488,0,.231,.237,.23);
    }
  });
  const till=register(p,5.568,1.134,z),nod=clerk(p,'giraffe',-4.943,.011,-5.49,4.626,.643);
  const sounds=cue([[.62,258],[1.226,318],[1.815,421],[2.415,526],[3.048,637],[3.632,820],[4.44,981,.33]]);
  return service(p,{padZ,label:'Inflate a fish',duration:9.01,tint:petrol,
    aisle:(x,v,r)=>abs(x)<6.537-r&&v>z+.752+r&&hypot(x,v-z)>2.017+r,
    play(t,u,look){
      const working=pulse(u,.172,.462,3.72,4.118),stroke=(.5+.5*sin((u-.456)*tau/.6))*working;
      const inflated=pulse(u,.349,3.841,7.333,8.755),air=pulse(u,3.821,4.942,6.983,7.814);
      const r=.184+.816*inflated-.052*stroke;
      pump.scale.y=.924-.595*stroke;
      gauges.forEach((g,i)=>g.rotation.z=1.867-3.334*inflated+stroke*(i?.372:.467));
      fish.scale.set(r,r+.049*stroke,r);
      fish.position.set(.73*air*sin(t*2.6),.718+1.283*pump.scale.y+1.006*fish.scale.y+air*(1.46+.17*sin(t*4)),z+.623*air);
      fish.rotation.y=air*(.61+.477*sin(t*3.75));fish.rotation.z=.1*sin(t*4.2)*air;
      tail.rotation.y=.58*sin(t*9.06)*inflated;nod(t,look,-air,.087*stroke);
      till(pulse(u,.14,.59,.86,1.15));sounds(u);
    }});
}
