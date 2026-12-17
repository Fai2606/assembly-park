import {prop} from './prop.js';
import {pneumaticPost} from './pneumatic.js?v=54';
import {dispatch} from './pageant.js?v=54';
import * as T from '../vendor/three.module.min.js';
import {hall,wayfinding} from './passage.js?v=45';
import {levels,storey,flight,flightAngle,ports,bridges,edge,width,span,roof,ceiling,crown,mailZ} from './decks.js?v=45';
import {Figure,parasol,group,finish,flush,hose,drum,oval,sign,panel,rail,checks,floorShade,
  navy,ink,petrol,sea,foam,red,wine,cream,lemon,nickel,ivory,bronze,light,sides,sin,cos,PI,tau} from './works.js?v=54';
import {wash,briefing,canteen,arcade} from './quarters.js?v=54';
import {springPark,prism} from './dreams.js?v=54';
import {vortex} from './vortex.js?v=54';
import {nightOrbit} from './biosphere.js?v=54';
import {botanicalGarden} from './botanical.js?v=54';

const directory=[
  ['01   /   RINSE PARADE','01   /   BRIEFING'],
  ['02   /   DINER    &    LOUNGE','02   /   PENNY ARCADE'],
  ['03   /   BOTANICAL GARDEN','03   /   SPRING PAVILION'],
  ['04   /   PRISM','04   /   NIGHT ORBIT']
];
const palette=[
  [[0x85aeab,0x346a6e,0xebcec0],[0x967770,0x323e50,0xe4d0a0]],
  [[0xc7bda4,0x286a60,0xe3a88b],[0x76475b,0x812637,0x345776]],
  [[0x263e37,0x567567,0xefa698],[0x436779,0x762b3e,0xecb89e]],
  [[0xc99589,0x295052,0xcb9388],[0x050913,0x0a1220,0x060c18]]
];
function architecture(parent,level,side){
  const deck=group(parent,side*edge,level*storey,0);
  deck.scale.x=side;deck.name=directory[level][Number(side>0)];
  const f=new Figure(deck),l=new Figure(deck);
  const [tile,skirt,wall]=palette[level][Number(side>0)],h=ceiling+.08;
  const length=span(level,side),garden=level===2&&side<0,night=level===3&&side>0;
  f.box(tile,length/2,-.26,0,length,.52,width*2);
  f.box(night?0x030611:level>=2?ink:skirt,length/2,h-.045,0,length,.08,width*2);
  for(const [y,t,c] of [[.67,1.34,skirt],[1.39,.1,lemon],[(h-1.52)/2,h-4.4,wall],[h-2.84,.32,cream],[h-1.34,2.68,skirt]]){
    f.box(night?0x030511:c,length+.21,y,0,.42,t,32.4);
    for(const s of sides)f.box(night?0x040714:c,length/2,y,s*16.17,length,t,.34);
  }
  // The botanical hall has its own architraves and bookmatched recesses.
  const bays=Math.round(length/7),pitch=(length-.55)/bays;
  if(!garden&&!night)for(const s of sides){
    for(let j=0;j<=bays;j++){
      const x=.23+pitch*j;
      f.box(skirt,x,h/2,s*15.78,.42,h,.53);
      for(let k=-1;k<=1;k++)f.box(k?ivory:bronze,x+.126*k,h/2,s*15.503,.062,h-1.74,.052);
      f.block(cream,x,h-1.49,s*15.61,.85,.43,.88);
      if(j===bays)continue;
      const mid=x+pitch/2;
      f.box(skirt,mid,h-.51,s*14.5,pitch,.8,3);
      l.box(light,mid,h-.94,s*13.71,pitch-.33,.04,.39);
      if(level<3){
        f.block(skirt,mid,h-3.78,s*15.83,pitch-.65,1.71,.21);
        for(let k=-4;k<=4;k++)l.box(k%3?0xe6b98e:light,mid+k*pitch*.094,h-3.78,s*15.71,pitch*.082,1.39,.07);
      }
    }
  }
  if(level<2){
    for(let i=1;i<8;i++){
      f.box(skirt,i*4.2,h-.15,0,.24,.27,26);
      l.box(0xffebcb,i*4.2,h-.32,0,.09,.053,24);
    }
  }
  if(!garden){
    checks(f,ivory,2.4,32,2.5,0,.025,.8);
    for(const x of [.85,4.16])f.box(lemon,x,.022,0,.083,.03,31.91);
  }
  if(level){
    // Allow a continuous path between lift ends, balcony and crossing.
    const holes=[[ports[0]-1.5,ports[0]+1.5],[bridges[level]-2,bridges[level]+2]];
    holes.push([mailZ-1.74,mailZ+1.74]);
    if(level<levels-1)holes.push([ports[1]-1.5,ports[1]+1.5]);
    holes.sort((a,b)=>a[0]-b[0]);
    let prev=-16;
    for(const [a,b] of [...holes,[16,16]]){
      while(a>prev+.001){
        const end=prev+(a-prev)/Math.ceil((a-prev)/4.52);
        const panel=new Figure(prop(deck,'Balcony rail'));
        rail(panel,.05,0,prev,.05,end);panel.finish();
        prev=end;
      }
      prev=b;
    }
  }
  for(const z of ports){
    const up=z>4;
    if(up?level===levels-1:level===0)continue;
    f.box(ink,1.25,.031,z,2.49,.017,2.54);
    for(const s of sides)f.box(bronze,1.25,.042,z+s*1.22,2.46,.009,.045);
    for(let i=-8;i<=8;i++)f.box(nickel,.249,.043,z+i*.135,.461,.011,.081);
    f.box(lemon,.542,.045,z,.086,.009,2.43);
    for(let i=0;i<3;i++)for(const s of sides){
      const x=.712+i*.514,p=(u,v)=>[x+u,.048,z+s*v];
      const c=up?lemon:foam;
      l.tri(c,p(0,0),p(.28,.69),p(.44,.69));
      l.tri(c,p(0,0),p(.44,.69),p(.16,0));
    }
    for(const s of sides){
      const v=z+s*1.38;
      f.box(petrol,.44,.19,v,.88,.38,.22);
      hose(f,[cream],.094,[[-.11,1.25,v],[.326,1.25,v],[.526,1.237,v],[.78,1.12,v],
        [.89,.87,v],[.82,.589,v],[.586,.414,v],[.407,.298,v]],24);
      f.rod(bronze,[.28,.25,v],[.28,1.22,v],.047);
    }
  }
  finish(f,l);
  const display=group(parent,side*17,level*storey+8.37,0,-side*PI/2),trim=new Figure(display);
  trim.block(level===1?wine:petrol,0,0,0,13.4,2.04,.43,.41);
  for(const s of sides)oval(trim,lemon,s*6.11,0,.26,.18);
  trim.finish();
  const plaque=sign(display,deck.name,0,0,.23,11.15,1.58,0,level===1?'#80283a':'#11494b');
  if(level!==3||side>0){
    const reverse=plaque.clone();reverse.rotation.y=PI;
    reverse.position.z=-.23;display.add(reverse);
  }
  return deck;
}
function* escalator(room,side){
  const hub=prop(room,'Escalator hub');
  const f=new Figure(hub),l=new Figure(hub);
  const x=12*side,accent=side>0?sea:red;
  // Stacked flights wrap a continuous counterweight shaft.
  drum(f,navy,x,0,4,3.28,1.09,3.06,32);
  drum(f,accent,x,1,4,3.05,.5,2.84,32);
  drum(f,ink,x,1.5,4,1.25,roof-1.5,1.25,24);
  for(let i=0;i<8;i++){
    const a=i*PI/4;
    drum(f,i%2?nickel:bronze,x+2.57*sin(a),1.36,4+2.57*cos(a),.09,roof-1.36,.09,8);
  }
  const cage=group(hub,x,0,4),works=new Figure(cage),lit=new Figure(cage);
  for(let j=0;j<8;j++){
    const y=1.68+j*6.4;
    drum(works,cream,0,y,0,2.41,.43,2.19);
    drum(lit,light,0,y+.43,0,2.16,.16);
    for(let i=0;i<12;i++){
      const a=i*tau/12+j*.46;
      const p=(k,r)=>[r*sin(a+k*.087),y+.545+k*.62,r*cos(a+k*.087)];
      for(let k=0;k<8;k+=2)works.rod(i%2?accent:cream,p(k,1.91),p(k+2,1.91),.151);
      for(const t of [0,8])works.rod(bronze,p(t,1.91),p(t+(t?-.19:.19),1.91),.179);
    }
    drum(works,accent,0,y+5.46,0,2.1,.65,2.48);
    drum(works,bronze,0,y+6.13,0,2.49,.28);
    if(j%2){flush(works,lit);yield;}
  }
  drum(works,bronze,0,52.72,0,.32,.624);
  parasol(f,x,53.8,4,3.64,2.52);
  finish(works,lit);yield;
  floorShade(hub,.033,[[x,4,6.5,6.5,.42]]);finish(f,l);
  const count=64,matrix=new T.Matrix4(),model=new T.Group(),step=new Figure(model);
  step.box(0x223742,0,-.17,0,2.54,.33,.82);
  // Flush tread inserts. The 384 steps only need the visible top of
  // each narrow groove, not a separate closed box for every strip.
  for(let i=-6;i<=6;i++){
    const x=i*.183,p=(s,t)=>[x+s*.04,.011,t*.38];
    step.tri(0x546675,p(-1,-1),p(-1,1),p(1,1));
    step.tri(0x546675,p(1,1),p(1,-1),p(-1,-1));
  }
  step.box(lemon,0,.02,.32,2.48,.038,.072);
  step.finish();
  const mesh=model.children[0],batch=new T.InstancedMesh(mesh.geometry,mesh.material,count*(levels-1));
  batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
  batch.frustumCulled=false;room.add(batch);
  for(let j=0;j<levels-1;j++){
    const f=new Figure(room);
    const point=(t,r,h)=>{const q=flight(side,j,t,r);q[1]+=h;return q;};
    for(const r of [4.12,6.88]){
      const shape=t=>[point(t,r-.115,-.69),point(t,r+.115,-.69),point(t,r+.115,.37),point(t,r-.115,.37)];
      let prev=shape(0);
      for(let k=0;k<count;k+=16){
        const segment=prop(room,'Escalator rail'),frame=new Figure(segment),lamps=new Figure(segment);
        for(const [mat,color,h,thickness] of [[frame,cream,1.25,.094],[lamps,0xffda85,.31,.036]]){
          hose(mat,[color],thickness,Array.from({length:17},(_,i)=>point((k+i)/count,r,h)),16);
        }
        for(let i=k+1;i<=k+16;i++){
          const v=i/count,next=shape(v);
          frame.join(accent,prev,next);prev=next;
          if(i%2===0)frame.rod(bronze,point(v,r,.22),point(v,r,1.25),.057);
        }
        if(!k||k+16===count){
          const t=k?1:0;
          frame.rod(cream,point(t,r,.03),point(t,r,1.25),.108);
          oval(frame,cream,...point(t,r,1.25),.11);
        }
        finish(frame,lamps);
      }
    }
    for(const t of [0,1]){
      const [u,y,v]=point(t,5.5,0);
      f.box(navy,u+.03*side,y-.18,v,.35,.33,2.54);
    }
    f.finish();
    yield;
  }
  // The stairs share the rider's clock. An unoccupied tread stays parked
  // at the comb plate, including the unoccupied flights on the same shaft.
  const phase=Array(levels-1).fill(-1);
  const progress=Array(levels-1).fill(0);
  batch.name='Escalator '+side;
  return (time,ride)=>{
    let changed=false;
    for(let j=0;j<levels-1;j++){
      const active=ride&&ride.side===side&&ride.level===j;
      const rideTime=active?Math.min(1,Math.max(0,(ride.age-.5)/4.5)):0;
      const t0=active?rideTime*ride.direction:0;
      if(active)cage.rotation.y+=(t0-progress[j])*side*.956;
      progress[j]=t0;
      const offset=(count+t0*count)%1;
      if(phase[j]===offset)continue;
      phase[j]=offset;changed=true;
      for(let i=0;i<count;i++){
        const t=(i+phase[j])/count,[px,y,pz]=flight(side,j,t);
        matrix.makeRotationY(-side*flightAngle(t));
        batch.setMatrixAt(i+count*j,matrix.setPosition(px,y,pz));
      }
    }
    if(changed)batch.instanceMatrix.needsUpdate=true;
  };
}

function* atrium(room){
  const f=new Figure(room),l=new Figure(room);
  for(let j=1;j<levels;j++){
    const y=j*storey,z=bridges[j];
    // A rising promenade leaves the clock and the vaulted room visible
    // as the car comes in. The walker samples the same crown on deck 02.
    const h=x=>y+(j===1?crown(x):0);
    for(const side of sides){
      const zRail=z+side*1.94;
      for(const [mat,c,dy,r] of [[f,red,-.21,.176],[l,light,-.41,.061]]){
        const line=Array.from({length:35},(_,i)=>[i-17,h(i-17)+dy,zRail]);
        if(j===1)hose(mat,[c],r,line,48);
        else mat.rod(c,line[0],line.at(-1),r);
      }
      for(let x=-17;x<17;x+=5){
        const length=Math.min(5,17-x),piece=new Figure(prop(room,'Bridge rail'));
        for(const [c,dy,r] of [[nickel,.21,.039],[nickel,.52,.039],[lemon,1.14,.071]]){
          const path=Array.from({length:length+1},(_,i)=>[x+i,h(x+i)+dy,zRail]);
          if(j===1)hose(piece,[c],r,path,2*length);
          else piece.rod(c,path[0],path.at(-1),r);
        }
        for(let i=x;i<x+length;i++)piece.rod(bronze,[i,h(i),zRail],[i,h(i)+1.14,zRail],.045);
        piece.finish();
      }
    }
    for(let i=-17;i<17;i++){
      const p=(u,v,d)=>[u,h(u)+d,z+v];
      const band=(a,b,c)=>f.join(c,[p(i,a,0),p(i,b,0),p(i,b,-.39),p(i,a,-.39)],
        [p(i+1,a,0),p(i+1,b,0),p(i+1,b,-.39),p(i+1,a,-.39)]);
      for(let k=-2;k<2;k++)band(k,k+1,j===3?((k+i)%2?0x142333:0x264344):(k+i)%2?0x92adab:ivory);
      if(i%2===0)f.rod(navy,p(i,-2,-.4),p(i,2,-.4),.067);
    }
    for(const s of sides)for(const v of sides){
      for(let k=0;k<3;k++){
        const x=s*(13.8+k*1.22);
        f.rod(petrol,[x,h(x)-.32,z+v*1.6],[s*17,y-2.48,z+v*1.6],.18);
      }
    }
    flush(f,l);yield;
  }
  const clock=group(room,0,23.16,-24.8);
  clock.scale.setScalar(.82);
  const dial=new Figure(clock);
  for(const [r,z,c] of [[4.73,0,wine],[4.33,.49,lemon],[4.18,.65,navy],[3.96,.77,cream]])
    dial.rod(c,[0,0,z-.31],[0,0,z],r,r,52);
  for(let j=0;j<60;j++){
    const a=j*PI/30,at=r=>[sin(a)*r,cos(a)*r,.8];
    dial.rod(j%5?nickel:navy,at(j%5?3.54:3.15),at(3.81),j%5?.041:.112,.07,6);
  }
  const hands=[3.3,2.44,3.74].map((r,i)=>{
    const hand=group(clock,0,0,.91+i*.1),m=new Figure(hand);
    m.rod(i===2?red:ink,[0,-.55,0],[0,r,0],i===2?.057:.16,.045,6);m.finish();
    return hand;
  });
  dial.rod(red,[0,0,.91],[0,0,1.26],.25,.25,12);dial.finish();yield;
  for(const s of sides){
    for(const [j,c] of [wine,cream,sea,lemon].entries()){
      const y=21.93+j*.69;
      f.box(c,9.78*s,y,-25.65,12.54,.48,.34);
      f.rod(c,[s*15.99,y,-25.65],[s*21.6,y,-20.05],.24);
    }
    sign(room,s<0?'WEST   /   WATER':'EAST   /   AIR',s*10.36,25.8,-25.45,9.3,1.35);
  }
  // Little runway signs are readable at bear height.
  for(const s of sides)for(let i=0;i<2;i++){
    const [u,z,a]=wayfinding[i],x=s*u,yaw=s*a;
    const post=group(room,x,0,z,yaw),m=new Figure(post);
    // Double-sided, suspended enamel directory in a tubular brass stand.
    const brass=0xb98b54;
    m.block(ink,0,2.159,0,3.084,3.407,.143,.061);
    for(const side of sides){
      const x=side*1.598;
      m.block(ink,x,.064,0,.278,.125,.782,.082);
      m.block(brass,x,.127,0,.251,.055,.618,.081);
      drum(m,brass,x,.156,0,.057,3.846);
      for(const y of [.185,.614,3.726,3.893]){
        drum(m,petrol,x,y,0,.087,.088);
        drum(m,brass,x,y+.09,0,.091,.031);
      }
      oval(m,brass,x,4.013,0,.085);
      for(const dir of sides)m.box(brass,side*1.49,2.159,.087*dir,.069,3.347,.036);
    }
    for(const y of [.502,3.813]){
      m.rod(brass,[-1.614,y,0],[1.614,y,0],.109);
      m.rod(petrol,[-1.316,y,0],[1.316,y,0],.114);
    }
    m.finish();
    const board=panel(post,0,2.159,.079,2.916,3.2,0,(ctx,w,h)=>{
      ctx.fillStyle='#173d42';ctx.fillRect(0,0,w,h);
      ctx.fillStyle='#f3c58e';ctx.font='bold 82px Georgia';ctx.fillText(s<0?'West Wing':'East Wing',48,108);
      ctx.fillStyle='#fbedd0';ctx.font='44px Georgia';ctx.fillText('A P',620,92);
      for(let n=0;n<levels;n++){
        const y=160+n*161;
        ctx.fillStyle=['#e9bc9f','#9ec9b8','#f29e91','#e5be68'][n];
        ctx.fillRect(49,y-14,w-98,3);
        ctx.font='bold 36px monospace';ctx.fillText('FLOOR  0'+(levels-n),50,y+35);
        ctx.fillStyle='#fff5de';ctx.font='bold 59px Arial';
        ctx.fillText(directory[levels-1-n][Number(s>0)].split('/')[1].trim(),50,y+105,w-100);
      }
    });
    const reverse=board.clone();reverse.rotation.y=PI;reverse.position.z=-.079;post.add(reverse);yield;
  }
  finish(f,l);
  return t=>{hands[0].rotation.z=-1.14-t*.003;hands[1].rotation.z=.72-t*.00025;hands[2].rotation.z=-Math.floor(t)*PI/30;};
}

export function* concourse(room,warm){
  const jobs=[yield* atrium(room)],wings=[];warm(room);yield;
  jobs.push(yield* vortex(room,3*storey,bridges[3]));warm(room);yield;
  const shutter=yield* pneumaticPost(room);warm(room);yield;
  // Move the parcel circuit to the parking side, clear of the passenger line.
  jobs.push(yield* dispatch(room,[
    [-13,17,-14],[-14,23,-13],[-12,28,-15],[-6,28,-18],
    [0,27,-19],[6,28,-18],[12,28,-15],[14,22,-13],[13,17,-14],
    [7,15,-16],[0,16,-16],[-7,15,-16]].map(([x,y,z])=>[x,y*storey/9.6,4-z]),176,12,28));
  yield;
  for(const side of sides){jobs.push(yield* escalator(room,side));warm(room);yield;}
  const plans=[[wash,briefing],[canteen,arcade],[botanicalGarden,springPark],[prism,nightOrbit]];
  for(let l=0;l<levels;l++){
    for(const side of sides){
      const deck=architecture(room,l,side);
      yield;
      // Fixed limits include the balcony lip and the full range of moving props.
      const length=span(l,side),mid=hall.z-side*(edge+length/2);
      const bounds=new T.Box3(
        new T.Vector3(hall.x-width-1,hall.y+l*storey-1,mid-length/2-1),
        new T.Vector3(hall.x+width+1,hall.y+(l+1)*storey+1,mid+length/2+1));
      const doorway=bounds.clone();
      doorway.min.z=hall.z-side*edge-.45;doorway.max.z=hall.z-side*edge+.45;
      wings.push({deck,side,l,bounds,doorway});yield;
    }
    warm(room);yield;
  }
  // The fronts, balconies and signs are visible across the atrium from
  // the start. Attach the contents only once a complete wing is ready.
  function* interiors(){
    for(const wing of wings){
      const {l,side,deck}=wing,content=new T.Group();
      const build=plans[l][Number(side>0)];
      content.name=deck.name+' interior';
      const sequence=build(content);
      let step;
      do{
        step=sequence.next();
        warm(content);
        yield;
      }while(!step.done);
      const run=step.value;
      deck.add(content);wing.run=run;wing.content=content;
      yield {wing:content};
      if(side>0)yield {floor:l};
    }
  }
  function runDecks(time,view,bear,frustum){
    const x=hall.z-view.position.z,y=view.position.y-hall.y;
    shutter(bear?.userData.outletOpen||0);
    for(const job of jobs)job(time,bear?.userData.ride);
    for(const {deck,side,l,run,bounds,doorway,content} of wings){
      // Only a solid slab between the lens and its own wing can hide a
      // level. The opposite balconies remain visible through the atrium.
      deck.visible=(x*side<edge+.1||y>l*storey-.66&&y<(l+1)*storey+.1)
        &&frustum.intersectsBox(bounds)
        &&(x*side>=edge-.5||frustum.intersectsBox(doorway));
      if(deck.visible&&content){
        content.visible=y>=(l-1)*storey-1&&y<(l+2)*storey+1;
        if(!content.visible)continue;
        const p=bear?.position;
        const present=p&&p.y>=hall.y+l*storey-.1&&p.y<hall.y+(l+1)*storey;
        run(time,present?side*(hall.z-p.z)-edge:-100,present?p.x-hall.x:0,present?p.y-hall.y-l*storey:0,present?bear.userData:null,present?bear.rotation:null);
      }
    }
  }
  return {runDecks,interiors};
}
