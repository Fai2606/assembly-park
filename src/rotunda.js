import * as T from '../vendor/three.module.min.js';
import {makeBird} from './aviary.js?v=54';
import {circusPlayer} from './fairground.js?v=57';
import {makeCast} from './menagerie.js?v=54';
import {seaCast} from './reef.js?v=57';
import {lagoonCast} from './lagoon.js?v=57';
import {fritillary} from './arboretum.js?v=54';
import {otter} from './otters.js?v=54';
import {kitten,coats} from './kittens.js?v=57';
import {lake} from './track.js?v=13';
import {stageFloor} from './encore.js?v=45';
import {roof} from './decks.js?v=45';
import {Figure,group,finish,drum,oval,coin,ribbon,panel,floorShade,
  sin,cos,PI,tau,navy,ink,petrol,sea,foam,red,wine,cream,lemon,bronze,light} from './works.js?v=54';

const point=(a,r,y)=>[r*sin(a),y,r*cos(a)];
function strip(f,c,a,b,d,e){
  f.tri(c,a,b,d);f.tri(c,a,d,e);
}
function iris(parent){
  const halves=[];
  for(const side of [-1,1]){
    const half=group(parent,0,roof+.08,0,side<0?PI:0);
    const f=new Figure(half),l=new Figure(half);
    for(let j=0;j<40;j++){
      const a=PI*j/40,b=PI*(j+1)/40;
      for(const [r,w,c] of [[.002,1.42,petrol],[1.42,1.56,bronze],[1.56,4.24,j%2?0x2b6066:0x275657],[4.24,4.36,light],[4.36,4.91,wine]]){
        strip(c===light?l:f,c,point(a,r,0),point(a,w,0),point(b,w,0),point(b,r,0));
      }
    }
    f.box(bronze,.048,.04,0,.094,.104,9.63);
    finish(f,l);halves.push(half);
  }
  return k=>{halves[0].position.x=-5.02*k;halves[1].position.x=5.02*k;};
}
function carriage(parent){
  const g=group(parent),f=new Figure(g),l=new Figure(g);
  drum(f,petrol,0,-.61,0,3.64,.39,4.43,72);
  drum(f,wine,0,-.22,0,4.43,.201,4.47,72);
  drum(f,bronze,0,-.076,0,4.47,.076,4.39,72);
  coin(f,0xa53736,0,.003,0,4.3,96);
  for(const [radius,w,c] of [[1.88,.03,bronze],[2.04,.041,cream],[3.24,.11,cream],[3.92,.067,bronze],[4.19,.046,light]]){
    ribbon(c===light?l:f,[c],0,.011,0,radius,w,96);
  }
  ribbon(f,[cream,petrol],0,.01,0,3.35,.57,64);
  for(let i=0;i<48;i++){
    const a=tau*i/48;
    oval(l,light,...point(a,4.46,-.153),.063,.063,.063,7,4);
    if(i%2===0)coin(l,light,2.94*sin(a),.012,2.94*cos(a),.063);
    if(i%4===0)f.tri(cream,point(a-.041,2.67,.012),point(a+.041,2.67,.012),point(a,2.31,.012));
  }
  finish(f,l);
  return g;
}

function auditorium(g){
  const f=new Figure(g),l=new Figure(g);
  // Inlaid floor with a clear aperture for the car and the camera.
  for(const [r,w,c] of [[4.51,.12,bronze],[4.63,1.83,petrol],[6.46,.092,cream],[6.552,7.62,0x802130]]){
    ribbon(f,[c],0,-.03,0,r,w,120);
  }
  ribbon(f,[cream,wine],0,-.021,0,5.97,.398,96);
  const n=36;
  for(let j=0;j<n;j++){
    const a=tau*j/n,b=tau*(j+1)/n;
    const at=(r,y)=>point(a,r,y),to=(r,y)=>point(b,r,y);
    // Warm velvet folds, a scalloped festoon and the striped circus ceiling.
    for(let k=0;k<6;k++){
      const p=(i,y)=>point(a+(b-a)*i/6,13.42+.14*cos(i*PI),y);
      strip(f,k%2?0xaf3b3d:0x942a34,p(k,-.05),p(k+1,-.05),p(k+1,9.05),p(k,9.05));
      const h=i=>8.35-.52*sin(i*PI/6),q=i=>point(a+(b-a)*i/6,12.92,h(i));
      strip(f,wine,q(k),q(k+1),point(a+(b-a)*(k+1)/6,12.92,9),point(a+(b-a)*k/6,12.92,9));
      f.rod(bronze,q(k),q(k+1),.041);
    }
    strip(f,j%2?cream:red,at(13.5,8.91),to(13.5,8.91),to(.78,12.8),at(.78,12.8));
    for(const [h,r,c] of [[.3,13.09,bronze],[5.9,13.15,bronze],[6.04,13.14,cream],[8.84,12.87,bronze]]){
      f.rod(c,at(r,h),to(r,h),.071);
    }
    f.rod(bronze,at(13.1,0),at(13.1,8.91),.041);
    oval(l,light,...at(12.82,8.23),.15);
    if(j%3===0){
      f.rod(bronze,at(7.59,10.71),at(7.59,8.48),.032);
      drum(f,petrol,...at(7.59,8.38),.31,.23,.156);
      oval(l,0xffefbc,...at(7.59,8.19),.314,.41,.314);
    }
  }
  drum(f,petrol,0,11.95,0,2.44,.48,1.24);
  drum(l,light,0,11.91,0,2.1,.054);
  const z=-10.91;
  f.block(petrol,0,4.76,z,13.31,2.66,.28,.16);
  for(const x of [-5.92,5.92])f.rod(bronze,[x,6,z],[x,9.61,z],.035);
  for(const y of [3.51,6.01])for(let i=-15;i<=15;i++)oval(l,light,i*.42,y,z+.156,.059);
  panel(g,0,4.76,z+.15,12.87,2.21,0,(c,w,h)=>{
    c.fillStyle='#103d40';c.fillRect(0,0,w,h);c.strokeStyle='#deb273';c.lineWidth=3;
    c.strokeRect(4,4,w-8,h-8);c.fillStyle='#ffeac2';c.textAlign='center';c.textBaseline='middle';
    c.font='italic '+Math.round(h*.61)+'px Georgia';c.fillText('Thank you for exploring.',w/2,h*.51,w*.936);
  },1536);
  finish(f,l);
}
function castCircle(g){
  const moves=[],visitor=new T.Vector3(),cast=makeCast(moves,new Set()),shade=[];
  const animals=[
    ['camel',1.18],['egret',1.72],['zebra',1.31],['pig',1.52],['giraffe',1.06],
    ['crane',1.4],['bison',1.07],['leopard',1.58],['elephant',1.12],['koala',1.78],
    ['horse',1.32],['sheep',1.42],['bear',1.56],['goose',1.38],['stag',1.44],
    ['komodo',1.37],['saurian',.91],['doe',1.26],['kangaroo',1.55],
    ['hornbill',1.71],['dairy',1.46],['crocodile',1.29]
  ];
  for(const [i,[name,size]] of animals.entries()){
    const a=i*tau/animals.length,r=['elephant','giraffe','saurian','crocodile','komodo'].includes(name)?9.86:8.33+.43*cos(i*2);
    const pos=point(a,r,0);
    const scale=cast(g,name,pos,size,PI+a,'watch').scale.x;
    shade.push([pos[0],pos[2],.82*scale,1.16*scale,.58,a]);
  }
  const acts=[1.38,2.68,5.14,.19];
  const cats=coats.map((_,i)=>{
    // Place each cat between two acts, keeping their silhouettes clear.
    const prev=acts.at(i-1),next=acts[i];
    const a=(prev+next+(next<prev?tau:0))*.5,pos=point(a,5.68,0);
    const cat=kitten(g,i);cat.root.position.set(...pos);cat.root.rotation.y=PI+a;cat.root.scale.setScalar(.76);
    shade.push([pos[0],pos[2],.51,.91,.44,a]);return cat;
  });
  // Leave the centre of the stage open. Four of the tent acts occupy
  // the gaps between the cats, with the aviary on elevated perches.
  for(const [i,a] of acts.entries()){
    const stage=group(g,...point(a,6.37,0),a+PI);
    stage.scale.setScalar([.76,.84,.58,.73][i]);
    moves.push(circusPlayer(stage,i));
    shade.push([stage.position.x,stage.position.z,.87,.63,.51,a]);
  }
  const brass=new Figure(g);
  for(let i=0;i<4;i++){
    const a=[.81,2.186,4.097,-.88][i],h=3.94+i%2*.34;
    const stand=group(g,...point(a,11.3,h),PI+a);
    const {bird,swivel,joints}=makeBird(stand,i),size=i===1?1.51:1.21;
    bird.visible=true;bird.scale.setScalar(size);bird.position.y=.327*size;
    for(const {shoulder,s,wrist} of joints){
      shoulder.rotation.set(0,s*1.26,-s*.23,'YXZ');
      wrist.rotation.set(0,s*.54,s*(i===0||i===3?.12:-.23),'YXZ');
    }
    const [x,,z]=stand.position.toArray();
    brass.rod(bronze,[x,0,z],[x,h,z],.049);
    drum(brass,petrol,x,h-.412,z,.11,.324,.657);
    drum(brass,lemon,x,h-.088,z,.667,.088);
    moves.push(t=>swivel.rotation.y=.43*sin(i+t*2.1));
  }
  brass.finish();
  const angle=.715,box=group(g,...point(angle,10.84,0),PI+angle);
  box.scale.setScalar(.139);
  moves.push(lagoonCast.nessie(box,null,[0,6.7,0,0]));
  shade.push([box.position.x,box.position.z,1.45,2.23,.58,angle]);
  for(const a of [1.83,3.72,5.57])
    lagoonCast.starfish(g,5.32*sin(a),5.32*cos(a),a,.27,0xde7f47,.018);
  for(const a of [.38,2.05,4.68])moves.push(fritillary(g,...point(a,6.05,2.8),.38,a));
  floorShade(g,.009,shade);
  const ocean=group(g,0,0,0);
  const swim=seaCast.map((build,i)=>{
    const a=tau*(i+.19)/seaCast.length;
    const body=group(ocean,...point(a,9.65,6.83),a+PI/2);
    body.scale.setScalar([.4,.65,.92,1.02,.98,.89][i]);
    const wag=build(body,i);return t=>{wag(t);body.position.y=6.94+.23*sin(t+a);};
  });
  const polar=group(ocean,...point(1.78,9.48,7.15),1.78+PI/2);
  swim.push(lagoonCast.swimmer(polar,.83));
  const shoal=group(ocean,...point(3.91,8.94,7.1),3.91+PI/2);
  for(const [i,tint] of [0xffb64f,0xf68969,0xe1b46f].entries()){
    const fish=lagoonCast.reefFish(shoal,tint);
    fish.scale.setScalar(.49);
    swim.push(t=>{
      fish.position.set(.29*sin(t+i),.34*sin(t*2+i)+.42*i-.46,i-1);
      fish.rotation.y=.17*sin(t*3+i);
    });
  }
  const canopy=group(ocean,0,8.62,0);
  canopy.scale.setScalar(.56);
  swim.push(lagoonCast.manta(canopy,0,0,0,1.03,0),lagoonCast.jelly(ocean,0,9.71,0,.41,0));
  const paddle=otter(group(ocean,0,8.87-lake.level,0),[0,0,6.78,6.78,.088,1.18,0x855438],5);
  return (time,dt)=>{
    g.localToWorld(visitor.set(0,1.3,0));
    for(const run of moves)run(time,dt,visitor,0,visitor);
    cats.forEach(({head},i)=>head.rotation.y=.22*sin(time*1.5+i));
    ocean.rotation.y=time*.125;
    for(const run of swim)run(time);
    paddle(time,dt,visitor);
  };
}
function confetti(parent){
  const paper=new T.InstancedMesh(new T.PlaneGeometry(.109,.196),new T.MeshBasicMaterial({side:T.DoubleSide}),690);
  const card=new T.Object3D(),lens=new T.Vector3(),colours=[cream,lemon,red,foam,sea,0xff8671];
  const bits=Array.from({length:paper.count},(_,i)=>{
    paper.setColorAt(i,new T.Color(colours[i%colours.length]));
    return {r:10.7*Math.sqrt(Math.random()),a:i*2.39,y:12*Math.random(),speed:1.67+Math.random()*1.85};
  });
  paper.frustumCulled=false;parent.add(paper);
  return (t,camera)=>{
    parent.worldToLocal(lens.copy(camera));
    for(const [i,{r,a,y,speed}] of bits.entries()){
      card.position.set(r*sin(a)+.61*cos(a+t*1.63),11.91-(y+t*speed)%12,r*cos(a)+.71*sin(a+t));
      card.rotation.set(a+t*speed,t*3.4+a,a+t*.79);
      // Cap the projected size of the foreground flakes as the lens passes through.
      card.scale.setScalar(Math.min(1,.26*card.position.distanceTo(lens)));
      card.updateMatrix();paper.setMatrixAt(i,card.matrix);
    }
    paper.instanceMatrix.needsUpdate=true;
  };
}
export function rotunda(room){
  const shutter=iris(room),car=carriage(room),g=group(room,0,stageFloor,0);
  car.visible=g.visible=false;
  let visitors,shower,last=0,s;
  return (t,prize,camera)=>{
    // Keep the unlocked platform in the lobby even while the driver is in the car.
    if(prize)s=prize;
    car.visible=!!s&&s.stage!=='idle';
    car.position.y=s?.y??0;shutter(s?.open||0);
    // Keep this extra cast out of the initial load and the everyday walk.
    if(car.visible&&!visitors){
      auditorium(g);visitors=castCircle(g);shower=confetti(g);
    }
    g.visible=car.visible&&s.open>0;
    if(!g.visible)return;
    visitors(t,Math.min(.05,t-last));last=t;shower(t,camera);
  };
}
