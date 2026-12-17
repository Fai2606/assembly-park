import {localMaterial} from './rooms.js?v=38';
import {mobile} from './mobile.js?v=43.6';
import * as T from '../vendor/three.module.min.js';
import {Figure,oval,group,PI,cos,sin,tau,floorShade,performer} from './scenics.js?v=54';
import {Lacquer,Spill,pine,petrol,blue,steel,silver,midnight,opal,ice,coral,ivory,ruby,wine} from './disco-lacquer.js';
import {makeBird} from './aviary.js?v=54';
import {makeCast} from './menagerie.js?v=54';
import {herdFeet} from './footfalls.js?v=61';
import {webbedFeet} from './bounding.js?v=65';
import {danceRoom,platter,vinyl,dancers,tables,tableDistance,spectators,stairPoint,stair,level} from './ballroom-plan.js?v=76';
const {max,min}=Math;
// A soft ribbon aligned to the eye, widening from the actual lamp to
// its moving pool. No shadow map, postprocessing or per-actor lights.
function followSpot(stage,side){
  const origin=group(stage,side*8.94,10.93,-5.02),head=group(origin),shade=new Lacquer(head);
  const anchor=new Figure(origin);anchor.rod(steel,[0,0,0],[0,1.08,0],.074,.074,8);anchor.finish();
  const tint=side>0?0xff897a:0x83f6e7;
  shade.rings(0,0,0,[[.22,.07,pine],[.25,-.12,steel],[.449,-.43,petrol],
    [.456,-.48,silver],[.411,-.51,ice],[.361,-.51,tint],[.001,-.51,ivory]],14,false);
  shade.flush('Lantern');
  const pool=group(stage),spot=new Spill(pool),back=group(stage),wash=new Spill(back);
  spot.pool((x,z)=>[2.13*x,.099,1.66*z],tint,.71,16);
  wash.pool((x,y)=>[3.05*x,2.98*y,0],tint,.254,16);
  spot.flush();wash.flush();
  const down=new T.Vector3(0,-1,0),aim=new T.Vector3(),target=new T.Vector3(),light=new T.Color(tint);
  const mat=localMaterial(new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,forceSinglePass:true,
    uniforms:{end:{value:target},hue:{value:light},power:{value:1}},
    vertexShader:`
      uniform vec3 end;
      varying vec2 q;
      varying float depth;
      void main(){
        vec3 a=modelViewMatrix[3].xyz;
        vec3 b=(modelViewMatrix*vec4(end,1.)).xyz;
        vec3 across=cross(normalize(a),normalize(b));
        q=vec2(position.x,uv.y);
        vec3 p=mix(a,b,q.y)+across/max(.001,length(across))*mix(.39,2.16,q.y)*q.x;
        depth=-p.z; gl_Position=projectionMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      uniform vec3 hue;
      uniform float power;
      varying vec2 q;
      varying float depth;
      void main(){
        float opacity=(.264-.154*q.y)*pow(max(0.,1.-q.x*q.x),2.);
        gl_FragColor=vec4(hue,opacity*power*smoothstep(.46,2.9,depth));
      }`
  }));
  const beam=new T.Mesh(new T.PlaneGeometry(2,1),mat);
  beam.name='Follow spot';beam.frustumCulled=false;origin.add(beam);
  return (p,act)=>{
    const a=.25*p+side*.81,x=side*(2.48+3.46*cos(a)),z=.48+3.56*sin(a*.5);
    pool.position.set(x,0,z);
    back.position.set(side*(8.68+1.69*sin(a)),7.22+1.06*cos(a),-9.441);
    target.copy(pool.position).sub(origin.position);
    head.quaternion.setFromUnitVectors(down,aim.copy(target).normalize());
    mat.uniforms.power.value=.94+.45*act+.078*cos(2*p);
    pool.children[0].material.opacity=.62+.16*act+.089*cos(2*p);
  };
}

export function groove(stage){
  const left=followSpot(stage,-1),right=followSpot(stage,1);
  const {radius,riser,rim,top,rate}=platter;
  const deck=new Lacquer(stage),turn=group(stage),track=new Lacquer(turn),lights=new Lacquer(stage);
  turn.name='Revolving record';
  // One moving, grooved platter, two stationary ranks of glass risers.
  // Only the latter extend behind the fascia of the bandstand.
  track.rows(mobile?60:80,t=>{
    const a=t*tau,x=cos(a),z=sin(a),shine=.18+.62*max(0,cos(2*a-.33))**12;
    const row=[[1.35,blue],[1.43,midnight]];
    for(const r of [1.55,1.68,1.93,2.3,2.48,2.78,3.04,3.33]){
      row.push([r-.041,0x152b49],[r,0x76aab6],[r+.041,0x11213c]);
    }
    row.push([radius-.05,pine],[radius-.007,silver]);
    return row.map(([r,c])=>[x*r,top,z*r,c,c===0x76aab6?shine:.46+shine]);
  });
  // Curved, alternating lengths like the index marks on a strobe disc.
  for(let i=0;i<16;i++){
    const c=i%4===0?coral:i%2?opal:steel;
    track.rows(5,t=>{
      const a=(i+.18+.61*t)*tau/16;
      return [0,1].map(k=>{
        const b=a-.22*k,r=3.24-k*(i%4?.24:.59)+.07*t;
        return [r*cos(b),top+.003,r*sin(b),c,.49+.41*t];
      });
    });
  }
  track.flush('Spiral grooves');
  deck.rings(0,top,0,[[.706,.003,blue],[.84,.003,silver],[.91,.003,wine],
    [1.23,.003,ruby],[1.26,.003,coral],[1.29,.003,ivory],[1.34,.003,ruby],[1.41,.003,wine]],52,false);
  for(const [a,b,h,c] of [[radius,riser,.049,top],[riser,rim,.019,.049]]){
    deck.rings(0,0,0,[[a-.034,c-.009,steel],[a,c,silver],[a,h+.007,pine],[a+.06,h,opal],[a+.13,h,blue],
      [b-.14,h,midnight],[b-.09,h,steel],[b-.044,h,silver],[b,h,pine],[b,.006,blue]],mobile?72:96,false);
  }
  deck.flush('Spindle and rolled edge');
  const windows=[];
  for(let k=0;k<3;k++)for(let j=0;j<32;j++){
    const r=[radius+.18,4.76,riser+.154][k],w=[.861,.776,.78][k];
    const start=lights.p.length/3,h=vinyl(r)+.003;
    lights.rows(2,t=>{
      const a=(j+.044+t*.912+(k%2)*.5)*tau/32;
      return [r,r+w].map(d=>[sin(a)*d,h,cos(a)*d,ice]);
    });
    windows.push({start,k,j});
  }
  const map=lights.flush('Glass rings').geometry.attributes.color;
  map.setUsage(T.DynamicDrawUsage);
  const metal=new T.Color(0x112946),lit=new T.Color(0x54d9ce),rose=new T.Color(0xf26366),mix=new T.Color();
  const spots=group(stage),pool=new Spill(spots);
  for(let i=0;i<6;i++){
    const a=i*PI/3;
    pool.pool((u,v)=>[(3.8+2.47*u)*sin(a)+v*cos(a),.092,(3.8+2.47*u)*cos(a)-v*sin(a)],i%2?opal:coral,.23,16);
  }
  pool.flush();
  let previous=-1;
  return (p,act)=>{
    turn.rotation.y=p*rate/tau;
    left(p,act);right(p,act);
    spots.rotation.y=.104*p;
    spots.children[0].material.opacity=.51+.36*act+.098*cos(2*p);
    const key=Math.floor(p*4);
    if(previous===key)return;
    previous=key;
    for(const {start,k,j} of windows){
      const a=j*PI/16;
      const trail=max(0,cos(a*3-.38*p-.75*k))**6;
      const wave=max(0,sin(p*2-k*1.69))**4;
      const sync=(j+2*k+Math.floor(p/PI))%8===0;
      const power=.066+.18*trail+(sync?.289:.026)*wave+act*(.21*trail+.14*wave);
      mix.copy(metal).lerp(((j>>2)+k)%3?lit:rose,power);
      for(let j=0;j<6;j++)map.setXYZ(start+j,mix.r,mix.g,mix.b);
    }
    map.needsUpdate=true;
  };
}

// Use the park's leg sockets so a hoof can lift while its neighbours
// remain planted. The lead pair mark time, the birds answer in canon.
export function partner(stage,x,z,kind,size,index){
  const yaw=dancers[index][4],height=vinyl(Math.hypot(x,z)),s=size/danceRoom.scale;
  const marks=group(stage,x,height,z,yaw);
  marks.name='Dancing '+kind;
  const cast=makeCast([],new Set());
  if(index%3)cast.skip();
  if(index===16)cast.skip();
  const body=cast(marks,kind,[0,0,0],s,0,'walker');
  const head=body.getObjectByName('Head'),neck=body.getObjectByName('Neck');
  // Sample each hoof once. A horse can stand astride the two risers.
  const legs=body.children.filter(o=>o.userData.step).map(o=>{
    const u=o.position.x,v=o.position.z+o.userData.sole;
    const gx=x+s*(cos(yaw)*u+sin(yaw)*v),gz=z+s*(-sin(yaw)*u+cos(yaw)*v);
    return {leg:[o],offset:(vinyl(Math.hypot(gx,gz)-s*o.userData.toe)-height)/s};
  });
  const feet=body.userData.webbedFeet;
  const toes=feet?body.children.find(o=>o.isMesh).geometry.attributes.position.array:null;
  const ear=kind==='rabbit'?head.children.filter(o=>o.isGroup):[];
  const tail=['horse','zebra','dachshund','dairy'].includes(kind)?body.children.find(o=>o.isGroup&&o!==head&&o!==neck&&!o.userData.step):null;
  const shadow=group(marks,0,.009,0);
  floorShade(shadow,0,[[0,0,s*.52,s*(kind==='rabbit'?.68:1.02),.84]]);
  const long=['horse','dairy','zebra','camel'].includes(kind);
  const tempo=kind==='dachshund'?(index===16?.75:1.5):kind==='camel'?.5:index%5===0?.75:1;
  const dance=(p,act)=>{
    const rhythm=p*tempo+index*2.37+.19*sin(p/4+index),slow=cos(.5*rhythm);
    const accent=max(0,sin(.25*p+index))**4;
    const energy=.71+.18*act+.25*accent;
    let bend=0,look=.29*sin(rhythm),roll=.13*slow;
    if(legs.length){
      const dip=long?.093:kind==='dachshund'?.026:.046;
      const bob=-dip*energy*(.5+.5*cos(2*rhythm));
      body.position.y=s*bob;
      for(const {leg,offset} of legs){
        // A high front-wrist figure answered by the opposite hind foot.
        // Keep the planted hoof in place, even on the change of level.
        const flourish=long&&leg[0].position.z>0?.239+.199*accent:0;
        herdFeet(leg,kind,rhythm,.84+.112*energy+flourish,long?.31:.12,bob-offset,0);
      }
      bend=(kind==='sheep'?.35:.234)*energy*sin(rhythm*2+.47);
      if(neck)neck.rotation.set(.59*bend,.55*look,roll*.44,'YXZ');
      if(kind==='camel'){
        bend=.42*sin(2*rhythm-.82);look=.49*slow;roll=.17*cos(2*rhythm);
      }
      if(tail)tail.rotation.y=.52*sin(rhythm*2);
    }else if(kind==='crane'){
      neck.rotation.set(.12+.32*sin(rhythm),.24*slow,.36*cos(rhythm),'YXZ');
      bend=-neck.rotation.x+.18*sin(2*rhythm);
      look=.39*slow;
    }else{
      const stamp=min(1,max(0,((rhythm/tau)%1-.16)/.57));
      const jump=(kind==='goose'?.26:.362)*energy;
      body.position.y=s*4*jump*stamp*(1-stamp);
      if(feet){
        webbedFeet(body,stamp,.95);
        if(stamp>0&&stamp<1)for(const {ankle,end} of feet)
          for(let i=ankle+1;i<end;i+=3)body.position.y=max(body.position.y,-s*toes[i]);
      }
      for(const o of ear){
        const sign=Math.sign(o.position.x);
        o.rotation.set(-.07+.32*cos(2*rhythm+.22*sign),0,-sign*(.21+.16*slow));
      }
      bend=.27*cos(2*rhythm);
      shadow.scale.setScalar(1-.72*body.position.y);
    }
    head.rotation.set(bend,look,roll,'YXZ');
  };
  if(feet)webbedFeet(body,.41);
  dance(.23,0);
  return dance;
}

// Watch from the edges of the treads. Heads turn to the DJ and then
// down to the record; the birds lean through their own neck sockets.
export function stairParty(stage){
  const stars=group(stage);
  stars.name='On the stairs';
  const people=spectators.map(([j,side,r,kind,size,a],i)=>{
    const [x,,z]=stairPoint(j-.5,r,side);
    const h=j*level/stair.count;
    const g=group(stars,x,h,z,a);
    const {head,neck}=performer(g,kind,size,i+1);
    floorShade(g,.005,[[0,0,.164,.342,.84]]);
    return p=>{
      const slow=sin(p*.25+i),beat=p*(i%2?.75:1)+j;
      if(neck)neck.rotation.x=.13+.16*sin(beat-.45);
      head.rotation.set(.13+.214*cos(beat)+.11*slow,.39*slow,.11*sin(beat*.5),'YXZ');
    };
  });
  return p=>{for(const step of people)step(p);};
}

// The straws are cut to the bill at the end of a real, two-joint bow.
// Keep the drink on the table while the guests take turns to sip.
export function highTop(stage,index){
  const [x,z,...patrons]=tables[index],g=group(stage,x,0,z),f=new Figure(g),skin=new Lacquer(g),glow=new Spill(g);
  g.name='Soda table';
  skin.rings(0,0,0,[[.51,.003,midnight],[.55,.038,steel],[.49,.088,silver],[.26,.113,pine],
    [.126,.19,steel],[.076,.64,silver],[.18,.79,pine],[.62,.84,wine],[.74,.91,ruby],
    [.745,.96,silver],[.716,.984,ivory],[.66,.985,0xefab7b],[.001,.985,ivory]],20,false);
  skin.rings(0,.985,0,[[.149,0,pine],[.155,.042,silver],[.044,.078,steel],[.035,.442,pine],
    [.142,.453,wine],[.19,.471,coral],[.194,.493,ivory],[.098,.684,0xffad83],[.001,.696,ruby]],10,false);
  glow.pool((u,v)=>[.89*u,.995,.85*v],0xffa27a,.26,12);
  glow.pool((u,v)=>[2.52*u,.014,2.36*v],index%2?opal:coral,.155,14);
  const guests=[],shadows=[[0,0,1.12,1.16,.81]];
  for(const [j,[a,kind]] of patrons.entries()){
    const goose=kind==='goose',d=tableDistance(kind),u=sin(a),v=cos(a);
    const stool=({rabbit:.82,hen:.482,dachshund:.725})[kind];
    const s=stool?(kind==='rabbit'?1.08:.876):goose?1.18:.92;
    const mark=group(g,d*u,0,d*v,a+PI),body=makeCast([],new Set())(mark,kind,[0,0,0],s,0,'performer');
    const head=body.getObjectByName('Head'),neck=body.getObjectByName('Neck');
    shadows.push([u*d,v*d,.56,.58,.72]);
    if(stool){
      const r=kind==='dachshund'?.523:.41;
      skin.rings(d*u,0,d*v,[[.331,.012,pine],[.311,.077,steel],[.081,.124,pine],[.071,stool-.176,silver],
        [r,stool-.152,petrol],[r+.012,stool-.108,steel],[r+.016,stool-.044,wine],[r-.011,stool,ruby],[.001,stool,coral]],14,false);
      body.position.y=stool;
    }
    const pitch=stool?.088:goose?.24:.652;
    head.rotation.x=pitch;
    if(neck)neck.rotation.x=.065;
    const bill=({rabbit:[-.028,.299],hen:[.037,.266],dachshund:[.026,.376],goose:[.513,.416]})[kind]??[-.025,.675];
    const tip=new T.Vector3(0,...bill);
    g.worldToLocal(head.localToWorld(tip));
    const cup=stool?.561:goose?.489:.382,c=(j+index)%2?0xef4759:0x218684;
    skin.rings(cup*u,.985,cup*v,[[.073,.002,steel],[.093,.036,c],[.115,.193,c],
      [.115,.217,ice],[.087,.217,ivory],[.001,.217,c]],10,false);
    f.rod(coral,[cup*u,1.188,cup*v],tip.toArray(),.013,.013,6);
    oval(f,0xffbd62,(cup+.089)*u,1.218,(cup+.089)*v,.046,.049,.046,7,4);
    const phase=(index*2.355+j*2.04);
    guests.push(p=>{
      const t=p*.125+phase,sip=T.MathUtils.smoothstep(cos(t),.23,.82),chat=1-sip;
      if(neck)neck.rotation.x=.065*sip-.078*chat*cos(t*4);
      head.rotation.set(pitch*sip+chat*(.08*cos(t*6)-(stool?.19:0)),chat*.51*sin(t*2),chat*.089*sin(t*5),'YXZ');
    });
  }
  floorShade(g,.019,shadows);
  skin.flush('Highball and tulip lamp');glow.flush();f.finish();
  return p=>{for(const talk of guests)talk(p);};
}

// Two small guests get the best ride. They dance on the actual rotating
// disc and take to the air before a collision or a solo camera move.
export function doubleAct(stage){
  const turn=stage.getObjectByName('Revolving record');
  const pair=[2,0].map((kind,i)=>{
    const a=i?-.36:1.57,d=i?2.24:2.46;
    const marks=group(turn,d*sin(a),platter.top+.006,d*cos(a),a+PI+(i?.42:-.6));
    const {bird,joints,swivel}=makeBird(marks,kind);
    const size=i?.68:.617;
    bird.scale.setScalar(size);bird.visible=true;
    const shade=group(marks);
    floorShade(shade,0,[[0,0,.394,.591,.76]]);
    let height=0;
    return (p,x,z,solo,dt)=>{
      const b=turn.rotation.y+a,range=Math.hypot(d*sin(b)-x,d*cos(b)-z);
      const away=solo||range<2.51;
      height=T.MathUtils.damp(height,away?1:0,away?10:4.5,dt);
      const t=p*(i?1.5:1)+i*.83;
      const u=min(1,(t/tau%1)*1.7),hop=4*u*(1-u);
      const takeoff=max(height,hop*.61),flap=p*3.76+i;
      bird.position.y=.317*size+.318*hop+height*(4.27+.11*sin(flap));
      shade.scale.setScalar(max(.001,1-.38*hop-height));
      swivel.rotation.set(.238*sin(2*t),.41*sin(t),.1*cos(t));
      for(const {s,shoulder,wrist,hip} of joints){
        shoulder.rotation.set(0,s*1.26*(1-takeoff),s*(.66*takeoff*sin(flap)-.18*(1-takeoff)),'YXZ');
        wrist.rotation.set(0,s*.54*(1-takeoff),s*.293*sin(flap-.91)*takeoff,'YXZ');
        hip.rotation.x=.98*takeoff;
      }
    };
  });
  return (...args)=>{for(const move of pair)move(...args);};
}
