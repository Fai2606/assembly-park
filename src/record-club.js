import {mobile} from './mobile.js?v=43.6';
import {Figure,group,finish,drum,oval,panel,performer,floorShade,ink,sides,PI,sin,cos,tau} from './scenics.js?v=54';
import {springSeats} from './disco-bellows.js';
import {seat,hall,interval,lounge,danceRoom} from './ballroom-plan.js?v=76';
import {blue,midnight,pine,petrol,opal,ice,silver,steel,fir,ruby,wine,coral,ivory,Lacquer,Spill,vignette} from './disco-lacquer.js';
import {canopy} from './disco-bandstand.js';
export {gallery,recordBooth} from './disco-bandstand.js';

const {max}=Math;
const poppy=0xb83b51,claret=0x84223e,peach=0xf0b69d,bottle=0x1d7370;
function set(p,name,...at){const g=group(p,...at);g.name=name;return g;}

// A brushed silk relief: each lamp fans into three overlapping scallops.
// Built into the wall surface with a pool of light above the shade.
function sconce(skin,light,x,y,z,s=1){
  for(let i=0;i<3;i++){
    const h=1.04-.26*i,r=.82-.187*i;
    skin.rows(mobile?8:12,t=>{
      const a=t*1.31-.655,u=sin(a),v=cos(a);
      const b=.41+.59*cos(PI*(t-.5));
      return [[.019,blue],[.18,pine],[.57,petrol],[.938,0x89d7cd],[.988,opal],[1,ivory]]
        .map(([k,c])=>[x+u*r*1.39*k,y+h*v*k+.44-.043*i,z+s*(.051+.081*i+.11*v*k),c,b]);
    });
  }
  skin.rows(mobile?10:14,t=>{
    const a=PI*t;
    return [[-.77,.065,pine],[-.67,.08,silver],[-.63,.081,blue],[-.32,.098,pine],
      [.1,.128,steel],[.27,.214,silver],[.315,.217,ivory],[.396,.241,pine],[.46,.269,ivory]]
      .map(([h,r,c])=>[x+r*cos(a),y+h,z+s*(.106+r*sin(a)),c,.34+.59*sin(a)]);
  });
  light.pool((a,b)=>[x+1.51*a,y+1.12+b*1.92,z+s*.035],0xa1f7eb,.23,16);
}

function archway(stage){
  const g=set(stage,'Club entrance',0,0,interval.wall),skin=new Lacquer(g),glow=new Spill(g);
  const {gap:r}=interval,h=3.06;
  // A single profile runs around both jambs and the full head of the
  // arch. The depth of each step is the same on the way out.
  const relief=[[0,.54,blue],[.03,.56,steel],[.075,.57,ivory],[.118,.555,opal],[.14,.48,pine],
    [.177,.44,claret],[.256,.421,poppy],[.37,.417,wine],[.441,.396,midnight],
    [.493,.354,silver],[.55,.327,steel],[.614,.294,blue],[.684,.286,pine]];
  for(const face of sides){
    skin.rows(46,(t,j)=>{
      const a=PI*(max(0,Math.min(j-1,44))/44);
      const u=cos(a),v=sin(a);
      const strip=(j===0||j===46)?0:h;
      return [[0,0,pine],...relief].map(([w,d,c])=>[(r+w)*u,strip+(r+w)*v,face*d,c,.7+.3*v]);
    });
    // The upper spandrels follow the arch, without intruding into it.
    skin.rows(44,t=>{
      const a=t*PI;
      return [[h+(r+.23)*sin(a),pine],[7.62,blue]]
        .map(([y,c])=>[(r+.23)*cos(a),y,face*.232,c]);
    });
    for(const side of sides){
      const section=[[.004,.233,midnight],[.19,.264,pine],[.219,.268,silver],[.27,.264,steel],
        [.39,.244,blue],[1.07,.244,pine],[1.12,.258,steel],[1.172,.259,opal],[1.18,.244,pine],
        [2.63,.244,0x1a555f],[4.83,.244,pine],[5.81,.244,shade],[6.33,.264,steel],[6.39,.244,blue],[7.46,.241,midnight]];
      skin.rows(1,t=>section.map(([y,d,c])=>[side*(r+.229+t*(15.24-r-.229)),y,face*d,c]));
      // From inside the hall the light pairs frame the way back.
      for(const u of face<0?[5.6,11.17]:[4.76,12.87])sconce(skin,glow,u*side,2.75,.29*face,face);
    }
  }
  for(const s of sides){
    skin.rings(s*(r+.318),0,0,[[.527,0,midnight],[.54,.15,steel],[.55,.224,ivory],
      [.51,.28,silver],[.45,.357,pine],[.38,.448,pine]],22,false);
  }
  skin.flush('Fluted proscenium');glow.flush();
}
const shade=0x102840;

// The ticket island faces the lift, away from the centreline. An otter
// on duty presses a shell against its chest and nods at each new guest.
function lodge(stage){
  const x=hall.liftX,z=interval.wall,g=set(stage,'The record keeper',x,0,z);
  const skin=new Lacquer(g),f=new Figure(g),glow=new Spill(g);
  // A low chrome counter and a wall of 45 sleeves in a curved niche.
  skin.rows(22,t=>{
    const a=PI*t,u=cos(a),d=.19*sin(a);
    return [[.013,3.35,blue],[.31,3.31,steel],[1.96,3.24,shade],[3.21,3.21,fir],
      [4.52+1.49*sin(a),3.21,pine],[4.66+1.49*sin(a),3.21,silver],[4.72+1.49*sin(a),3.16,ice],
      [4.81+1.49*sin(a),3.08,pine]].map(([y,w,c])=>[u*w,y,.27+d,c]);
  });
  const span=1.69,r=.853,b=1.19;
  vignette(skin,0,b,span,12,[[.009,.769,midnight],[.083,.783,steel],[.148,.779,silver],
    [.21,.747,wine],[.44,.786,claret],[.676,.796,ruby],[.737,.804,coral],
    [.771,.841,steel],[.8,.854,ivory],[.87,r,silver],[.91,.794,pine],[.919,.001,shade]]);
  for(const side of sides){
    for(let j=0;j<2;j++){
      const x=side*(2.21+.249*j);
      skin.rows(8,t=>{
        const a=t*PI;
        return [[.56,.102,midnight],[2.74,.102,petrol],[4.34-j*.31,.105,silver],
          [4.4-j*.31,.096,ivory],[4.61-j*.31,.092,pine]]
          .map(([y,r,c])=>[x+r*cos(a),y,.503+r*sin(a),c,.41+.56*sin(a)]);
      });
    }
  }
  // Slim record sleeves. Expose the faded paper edges around
  // one missing copy and fit a few discs on the open side of the rack.
  const shelf=group(g,1.52,.924,1.176,-.31);
  const records=new Figure(shelf);
  records.block(blue,0,.119,0,1.146,.218,.834,.16);
  for(const s of sides)records.box(steel,s*.535,.236,0,.052,.443,.808);
  for(let i=0;i<17;i++){
    if(i===6||i===7)continue;
    const c=[wine,coral,petrol,ivory,steel][i%5];
    const h=.57+.034*sin(i*4)+(i===8?.094:0);
    records.box(c,(i-8)*.057,.21+h*.5,0,.055,h,.648);
    records.box(ice,(i-8)*.057,.604,.327,.034,.123,.009);
  }
  records.finish();
  // At cat height, the white lettering and the right pointing cue
  // sit just above the operator, visible before the arch comes into view.
  f.block(midnight,1.009,2.344,.627,2.068,.693,.155,.24);
  panel(g,1.009,2.344,.719,2.027,.633,0,(ctx,w,h)=>{
    ctx.fillStyle='#091a31';ctx.fillRect(0,0,w,h);
    ctx.textBaseline='middle';ctx.textAlign='center';
    ctx.fillStyle='#f6ece0';ctx.font='italic bold '+h*.62+'px Georgia,serif';
    ctx.fillText('Club 39',w*.424,h*.54,w*.692);
    ctx.strokeStyle='#a2eeda';ctx.lineWidth=.038*h;
    for(const k of [.82,.889]){
      ctx.beginPath();ctx.moveTo(w*k,h*.323);ctx.lineTo(w*k+.152*h,h*.5);ctx.lineTo(w*k,h*.677);ctx.stroke();
    }
  },512);
  // A record is turning in the display overhead.
  const wheel=group(g,-.671,3.897,.68),lp=new Lacquer(wheel);
  lp.rings(0,0,0,[[.002,.02,ivory],[.056,.02,ivory],[.068,.02,ruby],[.274,.02,ruby],
    [.29,.02,coral],[.305,.02,midnight],[.61,.02,fir],[.637,.02,ink],[.802,.02,midnight],
    [.821,.014,steel],[.839,.015,opal],[.868,.011,petrol],[.892,-.21,pine]],42);
  for(const s of sides){
    const a=s*PI/2;
    lp.rings(0,0,0,[[.32,.027,midnight],[.78,.027,steel]],7,true,a,.41);
  }
  lp.flush('House single');
  const host=group(g,-.67,.921,1.57,.106);
  const {head}=performer(host,'otter',1.21);
  const pillbox=new Figure(head);
  for(const [y,r,h,c] of [[.174,.137,.022,blue],[.192,.109,.111,ruby],[.2,.115,.026,peach]]){
    drum(pillbox,c,0,y,.015,r,h,r,14);
  }
  pillbox.finish();
  floorShade(host,.002,[[0,-.131,.49,.45,.74]]);
  // Small desk bell and two admission cards, tucked next to the keeper.
  drum(f,blue,.33,.92,1.58,.214,.068,.211,18);
  oval(f,silver,.33,.99,1.58,.169,.164,.169,14,5,0,PI/2);
  drum(f,steel,.33,1.142,1.58,.039,.068,.046,9);
  for(let i=0;i<2;i++){
    f.box(i?coral:ivory,.724+.058*i,.928+.012*i,1.277+.067*i,.249,.01,.412);
    f.box(ruby,.724+.058*i,.934+.012*i,1.174+.067*i,.179,.004,.048);
  }
  for(const s of sides)for(let i=0;i<2;i++)f.rod(silver,[s*.2,.44+i*.073,1.999],[s*1.581,.44+i*.073,1.999],.017);
  glow.pool((a,b)=>[-.671+1.84*a,3.897+1.651*b,.494],mint,.21);
  skin.flush('Desk and sleeves');glow.flush();finish(f);
  floorShade(g,.017,[[0,1.22,3.337,1.502,.67]]);
  return (p,px,pz)=>{
    const r=Math.hypot(px-x,pz-z-1.53);
    wheel.rotation.z=-p*.319;
    const attention=1-Math.min(1,max(0,(r-3)/4));
    head.rotation.set(.163+.054*sin(2*p),.084*sin(.48*p)+attention*Math.atan2(px-x+.67,max(.44,pz-z-1.57))*.59,.047*cos(p),'YXZ');
  };
}
const mint=0x68d9ca;


// Follow the lift frame itself. The inaccessible rear wall and trim
// are outside the shaft clearances, including the moving doors.
function landing(stage){
  const group=set(stage,'Lift surround and lanterns',hall.liftX,0,hall.liftZ-1.143,PI);
  const f=new Figure(group),e=new Lacquer(group),glow=new Spill(group);
  f.box(blue,0,4.84,-1.65,3.71,4.42,3.37);
  f.box(blue,0,1.32,-2.762,3.64,2.65,.874);
  for(const side of sides){
    f.box(pine,side*1.644,1.36,-1.574,.498,2.727,3.093);
    e.rows(1,t=>{
      const x=side*(1.43+.527*t);
      return [[0,pine],[.11,steel],[.15,silver],[.19,pine],[2.76,petrol],[4.66,pine],[6.98,blue]]
        .map(([y,c])=>[x,y,.093,c]);
    });
    for(let i=0;i<3;i++){
      const x=side*(1.494+.189*i);
      e.rows(6,t=>{
        const a=t*PI;
        return [[0,midnight],[.106,steel],[.19,ice],[.24,blue],[3.26,silver],
          [4.37-i*.26,peach],[4.39-i*.26,silver],[4.61-i*.26,pine],[4.94-i*.26,blue]]
          .map(([y,c])=>[x+.073*cos(a),y,.102+.086*sin(a),c,.23+.74*sin(a)]);
      });
    }
  }
  for(const [y,h] of [[2.756,.186],[4.831,.124],[6.823,.204]]){
    f.box(fir,0,y,-1.553,3.874,h,3.572);
    f.box(silver,0,y+.501*h,.236,3.849,.032,.028);
  }
  // Station clock, with two hands on independent shafts.
  e.rings(0,3.758,.154,[[0,.024,shade],[.62,.024,blue],[.649,.042,steel],[.666,.066,ivory],
    [.708,.056,opal],[.783,.031,steel],[.878,-.196,blue]],42);
  for(let i=0;i<12;i++){
    const a=tau*i/12;
    f.rod(ice,[.496*sin(a),3.758+.496*cos(a),.199],[.595*sin(a),3.758+.595*cos(a),.199],.017);
  }
  for(const [a,r,c] of [[.96,.411,ivory],[-1.16,.478,coral]]){
    f.rod(c,[0,3.758,.23],[r*sin(a),3.758+r*cos(a),.23],.027);
  }
  glow.pool((a,b)=>[a*1.779,3.753+b*1.172,.053],mint,.32,19);
  e.flush('Nickel door frame');glow.flush();finish(f);
}
function vestibule(stage){
  const g=set(stage,'Listening lobby');
  const room=new Lacquer(g),glow=new Spill(g);
  const h=6.93,back=hall.front-.268,front=interval.wall,z=14.18;
  for(const s of sides){
    room.rows(1,t=>{
      const x=15.08*s;
      return [[0,midnight],[.06,steel],[.176,blue],[1.21,pine],[1.269,silver],[1.299,peach],
        [1.322,pine],[2.74,bottle],[4.87,pine],[5.8,shade],[h,blue]]
        .map(([y,c])=>[x,y,front+t*(back-front),c]);
    });
  }
  room.rows(35,t=>{
    const x=(2*t-1)*15.08,u=1-.14*cos(PI*12*t);
    return [[0,shade],[.164,shade],[.235,steel],[.254,silver],[.289,shade],[1.12,pine],
      [1.14,steel],[1.176,peach],[1.199,pine],[3.47,petrol],[5.87,pine],[6.38,steel],[6.46,blue],[h,midnight]]
      .map(([y,c])=>[x,y,back,c,u]);
  });
  for(const x of [-11.76,-2.84,2.89,8.25,13.42])sconce(room,glow,x,2.39,back-.016,-1);
  // Broad, quiet checkerboard in the ante-room. A black, pearl and
  // red runner turns through ninety degrees, leading back to the car.
  const half=15.08,d=back-front;
  // Cut the same 3 m opening as the structural floor. Preserve the grid
  // and colour of every partial tile along the lift threshold.
  const margin=1.5/danceRoom.scale;
  const left=hall.liftX-margin,right=hall.liftX+margin;
  const near=hall.liftZ-margin,far=hall.liftZ+margin;
  function tile(x0,x1,z0,z1,c){
    if(x1<=x0||z1<=z0)return;
    room.rows(1,t=>[z0,z1].map(z=>[t?x1:x0,.004,z,c]));
  }
  for(let j=0;j<8;j++)for(let k=-11;k<11;k++){
    const x=k*half/11,u=(k+1)*half/11,a=front+j*d/8,b=front+(j+1)*d/8;
    const c=(k+j)%2?0x204458:0x16324b;
    if(u<=left||x>=right||b<=near||a>=far){tile(x,u,a,b,c);continue;}
    tile(x,u,a,near,c);
    tile(x,u,far,b,c);
    tile(x,left,max(a,near),Math.min(b,far),c);
    tile(right,u,max(a,near),Math.min(b,far),c);
  }
  // Ceiling and flush domes are grouped into the same pair of batches
  // as the wall. Keep the turn between the three shades free of glare.
  room.rows(1,t=>[[half,h,front+d*t,shade],[-half,h,front+d*t,shade]]);
  for(const x of [-7.45,0,8.65]){
    room.rings(x,0,z,[[.001,5.413,steel],[.175,5.438,silver],[.461,5.487,ivory],[.862,5.61,peach],
      [.918,5.731,steel],[.974,5.744,pine],[1.213,5.819,opal],[1.283,5.982,silver],
      [1.464,6.105,ice],[1.53,6.144,pine],[1.388,6.24,petrol],[.105,6.29,steel],[.069,h-.157,pine],
      [.67,h-.143,petrol],[1.27,h-.112,pine],[2.21,h-.09,steel],[2.26,h-.062,opal],[2.298,h-.008,blue]],mobile?24:34,false);
    glow.pool((a,b)=>[x+a*4.19,.01,z+b*Math.min(3.02,near-z-.03)],0x87c3bf,.187,20);
    glow.pool((a,b)=>[x+a*4.68,h-.02,z+b*4.31],opal,.094,19);
  }
  room.flush('Silk walls and pendant lamps');glow.flush();
}

function runner(stage){
  const rug=new Lacquer(stage);
  const edges=[-1.42,-1.286,-1.241,-1.174,-1.149,1.149,1.174,1.241,1.286,1.42];
  const colors=[claret,peach,claret,coral,0x9e213e,coral,claret,peach,claret];
  const stations=[[-9.11,14.19,0]];
  for(let i=0;i<=18;i++){
    const t=i*PI/36;
    stations.push([-2.58+2.58*sin(t),11.61+2.58*cos(t),t]);
  }
  stations.push([0,8.609,PI/2]);
  for(let j=0;j<colors.length;j++){
    rug.rows(stations.length-1,(_,i)=>{
      const [x,z,t]=stations[i];
      return [edges[j],edges[j+1]].map(r=>[x+r*sin(t),.014,z+r*cos(t),colors[j]]);
    });
  }
  for(let j=4;j<colors.length;j++){
    rug.rows(30,t=>[max(0,edges[j]),edges[j+1]].map(r=>[r*cos(t*PI),.014,8.609-r*sin(t*PI),colors[j]]));
    rug.rows(20,t=>[max(0,edges[j]),edges[j+1]].map(r=>[-9.11-r*sin(t*PI),.014,14.19+r*cos(t*PI),colors[j]]));
  }
  rug.flush('Velvet runner');
}

function seating(stage,x,z,yaw){
  const g=set(stage,'Listening booth',x,0,z,yaw);
  const e=new Lacquer(g),f=new Figure(g),wash=new Spill(g);
  // A single padded back curls through the two arms of the booth.
  const span=1.21,r=.694;
  // One rolled seat, including the middle sections that yield underfoot.
  const profile=[[.015,.63,midnight],[.19,.664,petrol],[.219,.68,steel],[.267,.687,silver],
    [.281,.671,wine],[.408,.701,claret],[.579,.703,ruby],[.626,.656,poppy],[seat.height,.598,poppy]];
  for(const side of sides){
    e.rows(11,t=>{
      const a=PI*(t-.5);
      return [...profile,[seat.height,0,claret]].map(([y,d,c])=>[side*(span+d*cos(a)),y,d*sin(a),c]);
    });
  }
  const lo=e.p.length/3;
  const sections=[-span,-1.11,-.86,-.53,-.31,-.09,.04,.157,.48,.84,1.12,span];
  e.rows(sections.length-1,(_,i)=>{
    const x=sections[i];
    const side=s=>profile.map(([y,d,c])=>[x,y,d*s,c]);
    return [...side(-1),[x,seat.height,0,claret],...side(1).reverse()];
  });
  const hi=e.p.length/3;
  const path=(t,k)=>{
    const a=t*PI;
    return [(span+r*k)*cos(a),-r*k*sin(a)];
  };
  for(let i=0;i<14;i++){
    e.rows(mobile?3:4,t=>{
      const b=(i+t)/14;
      const scale=.61+.39*sin(PI*b),f=.059*sin(PI*t);
      return [[.54,1.18,wine],[.63,1.18,claret],[.65+scale,1.09,ruby],[.74+scale,.96,coral],
        [.78+scale,.82,poppy],[.75+scale,.68,ruby],[.62+scale,.551-f,ruby],[.61,.54-f,claret]]
        .map(([y,r,c])=>{const [x,z]=path(b,r);return [x,y,z,c,.58+.37*sin(PI*t)];});
    });
  }
  for(const s of sides){
    const u=1.803*s;
    f.block(claret,u,.821,.081,.424,.752,.718,.54);
    oval(f,ruby,u,1.17,.092,.226,.157,.377,14,5);
  }
  const t=1.62;
  const tray=group(g,seat.table,0,0),table=new Lacquer(tray),lamp=new Figure(tray),light=new Spill(tray);
  table.rings(0,0,t,[[.426,0,blue],[.418,.064,steel],[.11,.097,pine],[.064,.724,silver],
    [.606,.729,steel],[.684,.76,pine],[.685,.817,ivory],[.648,.849,peach],[.001,.849,ivory]],24,false);
  drum(lamp,steel,0,.849,t,.121,.273,.033,12);
  oval(lamp,opal,0,1.223,t,.112,.153,.112,10,7);
  for(const s of sides){
    const u=s*.337;
    drum(lamp,s<0?petrol:ruby,u,.855,t+.123,.066,.219,.087,10);
    drum(lamp,ice,u,1.074,t+.123,.088,.017,.085,10);
    lamp.rod(coral,[u,1.083,t+.123],[u+s*.061,1.225,t+.123],.009);
  }
  light.pool((x,z)=>[.73*x,.854,t+.61*z],peach,.19,14);
  wash.pool((x,z)=>[2.81*x,.015,.58+2.27*z],mint,.12);
  table.flush('Side table');finish(lamp);light.flush();
  const cloth=e.flush('Velvet banquette').geometry.attributes.position;wash.flush();finish(f);
  floorShade(g,.019,[[0,0,2.56,1.32,.77],[seat.table,t,.872,.86,.64]]);
  return {g,cloth,lo,hi};
}

export function salon(stage){
  archway(stage);runner(stage);
  landing(stage);vestibule(stage);
  const bounce=springSeats(lounge.map(loc=>seating(stage,...loc)));
  canopy(stage);
  const keeper=lodge(stage);
  return {keeper,bounce};
}
