import { address } from './directory.js?v=54';
import * as T from '../vendor/three.module.min.js';
import { Figure } from './menagerie.js?v=54';
import { performer,panel } from './scenics.js?v=54';
import { garland } from './nightlights.js?v=54';
import { treeSpiral } from './track.js?v=13';
import { lawn } from './land.js?v=43.6';

const {sin,cos,PI}=Math;
const navy=0x304968, gold=0xf1b13e, cream=0xffefca, teal=0x228581, red=0xcc5143;
const sides=[-1,1];

// The stage and lift share the same coordinates with the cat controller.
export const treeHouse={
  x:treeSpiral.x+4,z:treeSpiral.z,y:114,radius:14.6,landing:12.68,
  lowerX:treeSpiral.x,lowerZ:treeSpiral.z+17
};

// The geometry and the cat's foot placement use the same tread list.
// Local -Z always points up the stairs. The last platform reaches the
// checkerboard tiles or the near edge of the lowest passing gondola.
function makeFlight(x,z,angle,height,flights,count,run,gap,top,width) {
  const steps=[],landings=[],rise=(height-lawn)/(flights*count);
  let d=0;
  for(let i=0;i<flights;i++){
    const start=d;
    for(let j=0;j<count;j++){
      const y=lawn+rise*(i*count+j+1);
      steps.push({start:d,end:d+run,y});
      d+=run;
    }
    const end=d,y=steps.at(-1).y;
    d+=i===flights-1?top:gap;
    landings.push({start,end,edge:d,y,base:y-rise*count});
    steps.push({start:end,end:d,y});
  }
  const c=cos(angle),s=sin(angle);
  return {x,z,angle,height,width,landings,steps,rise,run,
    point:(u,d)=>[x+c*u-s*d,z-s*u-c*d],
    offset:(a,b)=>c*(a-x)-s*(b-z),
    along:(a,b)=>-s*(a-x)-c*(b-z)};
}

export const stairs=makeFlight(4.65,88.92,0,15.655,3,18,.387,2.15,.69,4.14);
export const wheelGate=makeFlight(-11-21.35*sin(-.09),144.5-21.35*cos(-.09),PI-.09,.24,1,16,.49,0,5.89,5.36);

// Move the entire attraction back from the avenue and keep the deck
// aligned with the doorway. The two run-outs also end on the grass.
export const slideX=245;
// Twin escalators. d follows the original foot-to-door line. A short
// quadratic transition flattens the steps into both comb plates.
export const slideSteps={
  x:slideX-19,z:37,angle:-PI/2,height:lawn+5.2,width:5,run:.28,end:14,speed:2.36,phase:0,
  point:(u,d)=>[slideX-19+d,37+u],
  heightAt(d){
    const t=Math.max(0,Math.min(d,this.end)),k=.8,slope=(this.height-lawn)/(this.end-k);
    const h=t<k?t*t/(2*k):t>this.end-k?this.end-k-(this.end-t)**2/(2*k):t-k/2;
    return lawn+slope*h;
  },
  tread(d,sign){
    const offset=sign*this.phase;
    return this.heightAt(Math.round((d-offset)/this.run)*this.run+offset);
  },
  carry(p){
    const d=p.x-this.x,u=p.z-this.z;
    if(d<(u<0?-.82:-1.58)||d>this.end+(u<0?1.5:.82)||Math.abs(u)>2.16||Math.abs(u)<.42||
       Math.abs(p.y-this.heightAt(d))>.16)return 0;
    return u<0?this.speed:-this.speed;
  },
  permits(p,x,z){
    const d=x-this.x,u=z-this.z;
    if(d< -1.18||d>16||Math.abs(u)>3||p.y>this.height+2.7)return true;
    const gap=this.heightAt(d)-p.y;
    if(Math.abs(u)>2.87&&gap<=1.08)return d>this.end+1.18||p.y<lawn+.18;
    if(gap>1.08){
      // Allow the ground-level passage only where the head clears
      // the skirt. The column positions match the truss geometry.
      if(gap<2.16)return false;
      if(Math.abs(Math.abs(u)-2.2)<.65&&[7.7,11.38,15].some(k=>Math.abs(k-d)<.66))return false;
      return true;
    }
    if(d>this.end+1.18)return Math.abs(u)<2.03;
    if(d<-.62||d>this.end+.62)return Math.abs(u)>.45;
    return Math.abs(u)>=.53&&Math.abs(u)<=2.02;
  }
};

export function accessFloor(x,z,y,exact=false) {
  const d=x-slideSteps.x,u=z-slideSteps.z;
  if(d>=0&&d<=16&&Math.abs(u)<=2.52){
    const h=slideSteps.heightAt(d);
    if(h-y<=1.08)return exact?slideSteps.tread(d,u<0?1:-1):h;
  }
  for(const a of [stairs,wheelGate]){
    if(Math.abs(a.offset(x,z))>a.width*.5+.025)continue;
    const d=a.along(x,z);
    if(d<0||d>a.landings.at(-1).edge)continue;
    const t=a.steps.find(q=>q.end>=d);
    if(t.y-y>1.08)continue;
    // Smooth the centre of mass while each paw meets its actual stair.
    return exact?t.y:t.end-t.start>a.run+.01?t.y:
      t.y-a.rise*(1-(d-t.start)/a.run);
  }
  if(x>1.74&&x<7.4&&z>29&&z<63.5&&y>14.6)return stairs.height;
  return null;
}

export function boarding(x,y,z){
  if(Math.abs(y-stairs.height)<.48&&x>1.8&&x<7.44&&z>29&&z<64.2)return 'onboard';
  if(Math.abs(y-wheelGate.height)<.5&&Math.abs(wheelGate.offset(x,z))<2.76&&
      wheelGate.along(x,z)>7.67&&wheelGate.along(x,z)<13.84)return 'wheel';
  return null;
}

function marquee(parent,label,y,z,width,h,base){
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=224;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#'+base.toString(16).padStart(6,'0');
  ctx.fillRect(0,0,1024,224);
  ctx.fillStyle='#ffe296';
  ctx.fillRect(18,18,988,5);ctx.fillRect(18,201,988,5);
  ctx.font='bold 114px Helvetica, Arial, sans-serif';ctx.textBaseline='middle';ctx.textAlign='center';
  ctx.fillStyle='#fff5d7';ctx.fillText(label,512,120,901);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const mat=new T.MeshBasicMaterial({map});
  const panel=new T.Mesh(new T.PlaneGeometry(width,h),mat);
  panel.position.set(0,y,z);parent.add(panel);
}

// Keep the booth's footprint and projecting counter. The front of the
// shell returns at both jambs, leaving the window open all the way through.
function ticketOffice(kiosk,animations,dynamic){
  const booth=new Figure(kiosk);
  const shell=[[-1.22,1.15],[-1.31,1.15],[-1.525,.95],[-1.525,-.97],
    [-1.345,-1.15],[1.345,-1.15],[1.525,-.97],[1.525,.95],[1.31,1.15],
    [1.22,1.15],[1.22,1.01],[1.396,.86],[1.396,-.89],[1.28,-1.02],
    [-1.28,-1.02],[-1.396,-.89],[-1.396,.86],[-1.22,1.01]];
  const ring=y=>shell.map(([x,z])=>[x,y,z]);
  const lo=ring(.02),hi=ring(3.015);
  for(let i=0;i<lo.length;i++){
    const j=(i+1)%lo.length,c=i>=10&&i<17?0x83aeb8:cream;
    booth.tri(c,lo[i],hi[i],hi[j]);booth.tri(c,lo[i],hi[j],lo[j]);
  }
  booth.box(navy,0,-.015,0,2.86,.07,2.11);
  booth.box(cream,0,.58,1.088,2.476,1.12,.14);
  // Wrap the plinth round the stable, leaving the floor clear.
  const base=(w,d,y)=>[[-w+.26,y,d],[-w,y,d-.2],[-w,y,.2-d],[-w+.26,y,-d],
    [w-.26,y,-d],[w,y,.2-d],[w,y,d-.2],[w-.26,y,d]];
  const edge=base(1.575,1.2,1.023);
  booth.join(teal,base(1.575,1.2,-.012),edge);
  booth.join(teal,edge,base(1.484,1.125,1.055));
  booth.box(gold,0,1.177,1.33,2.91,.16,.67);
  booth.box(navy,0,2.742,1.165,2.55,.546,.32);
  booth.box(red,0,3.12,0,3.54,.21,2.79);
  for(let i=-4;i<=4;i++){
    const x=i*.39,c=i%2?cream:red;
    booth.box(c,x,3.21,1.24,.389,.19,1.24);
    booth.rod(c,[x,3.12,1.7],[x,3.12,1.9],.191,.191,10);
  }
  marquee(kiosk,'TICKETS',2.74,1.337,2.51,.512,navy);

  // A small enamel tariff board on the counter, to the left of the clerk.
  const x=-.431,y=1.563,z=1.47;
  booth.box(navy,x,1.281,z,.94,.048,.23);
  for(const d of [-.345,.345])booth.box(gold,x+d,1.326,z,.044,.074,.044);
  booth.box(navy,x,y,z,1.302,.424,.082);
  booth.finish();
  panel(kiosk,x,y,z+.049,1.266,.388,0,(ctx,w,h)=>{
    ctx.fillStyle='#ffedbf';ctx.fillRect(0,0,w,h);
    ctx.strokeStyle=ctx.fillStyle='#b62c28';ctx.lineWidth=4;
    ctx.strokeRect(10,10,w-20,h-20);
    ctx.font='bold 96px Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText('FREE TODAY',w/2,h*.54,w-61);
  },512);

  // The bay stands diagonally to leave room for the tail. Only the neck
  // and poll turn towards the queue, with all four hooves on the floor.
  const {body,neck,head}=performer(kiosk,'horse',1.07);
  body.position.set(-.179,.02,.178);body.rotation.y=.74;
  dynamic.add(neck);
  const cap=new Figure(head);
  cap.rod(navy,[0,.082,.221],[0,.112,.221],.149,.149,10);
  cap.rod(red,[0,.111,.201],[0,.215,.201],.121,.142,10);
  cap.rod(gold,[0,.129,.201],[0,.146,.201],.129,.132,10);
  cap.finish();
  const p=new T.Vector3();
  let gaze=0,dip=0;
  animations.push((time,dt,visitor)=>{
    kiosk.worldToLocal(p.copy(visitor));
    const near=(1-T.MathUtils.smoothstep(p.lengthSq(),16,81))*T.MathUtils.smoothstep(p.z,1,2.1);
    const aim=T.MathUtils.clamp(Math.atan2(p.x-.455,Math.max(1,p.z-1)),-.52,.62);
    gaze=dt?T.MathUtils.damp(gaze,near*aim,4.1,dt):0;
    dip=dt?T.MathUtils.damp(dip,near*T.MathUtils.clamp(2.03-p.y,0,1.26),3.6,dt):0;
    const turn=-.29+.61*gaze+.061*sin(time*1.12);
    neck.rotation.set(.027+.046*dip,.55*turn,0,'YXZ');
    head.rotation.set(.012+.086*dip+.027*sin(time*1.58),.45*turn,0,'YXZ');
  });
}

function entrance(park,a,isWheel,animations,dynamic){
  const g=new T.Group();
  g.name=isWheel?'Sunwheel entrance':'Station staircase';
  g.position.set(a.x,0,a.z);g.rotation.y=a.angle;park.add(g);
  const frame=new Figure(g),trim=new Figure(g),deck=new Figure(g);
  const half=a.width*.5,paint=isWheel?red:teal,lamps=[];
  // Cast concrete treads, warm nosing, painted risers and twin stringers.
  for(const [i,t] of a.steps.entries()){
    const depth=t.end-t.start,d=(t.start+t.end)/2;
    const h=depth>a.run+.01?.42:a.rise+.075;
    // End the riser under the slab. Overlapping tops fight for depth from the air.
    const slab=.058;
    deck.box(paint,0,t.y-(h+slab)/2,-d,a.width,h-slab,depth);
    deck.box(cream,0,t.y-slab/2,-d,a.width+.04,slab,depth);
    if(depth<a.run+.01)deck.box(i%3?gold:navy,0,t.y-slab-.043,-t.start+.0225,a.width,.086,.045);
  }
  deck.finish();
  g.children.at(-1).userData.stairDeck=true;
  for(const [i,l] of a.landings.entries()){
    for(const s of sides){
      const x=s*(half-.05),y=l.y,d=l.end+.24;
      const bar=(c,r,start,h,end,k)=>frame.rod(c,[x,h,-start],[x,k,-end],r,r,8);
      bar(navy,.135,l.start,l.base-.365,l.end,y-.365);
      bar(navy,.135,l.end,y-.365,l.edge,y-.365);
      for(const h of [.64,1.31]){
        bar(h>1?gold:paint,.075,l.start,l.base+h,l.end,y+h);
        bar(h>1?gold:paint,.075,l.end,y+h,l.edge,y+h);
      }
      const post=(u,v)=>{
        frame.rod(paint,[x,v-.19,-u],[x,v+1.31,-u],.077);
        frame.rod(cream,[x,v+1.28,-u],[x,v+1.46,-u],.114);
        lamps.push([x,v+1.5,-u,u*.61]);
      };
      for(let j=0;j<=6;j++)post(T.MathUtils.lerp(l.start,l.end,j/6),T.MathUtils.lerp(l.base,y,j/6));
      if(isWheel)post(l.edge,y);
      // Set the station's last pair of piers one bay back from the inner road.
      const inset=!isWheel&&i===a.landings.length-1?1.48:0;
      for(const dist of isWheel?[d,l.edge-.27]:[d-inset]){
        const u=s*(half-.426),cap=y-Math.max(0,inset-.24)*a.rise/a.run;
        frame.rod(navy,[u,lawn,-dist],[u,cap-.48,-dist],.227,.189);
        frame.rod(gold,[u,lawn-.025,-dist],[u,lawn+.45,-dist],.377);
        frame.rod(paint,[u,cap-2,-dist],[u,cap-1.72,-dist+1.18],.115);
        frame.rod(paint,[u,cap-1.83,-dist],[0,cap-.48,-dist],.124);
        if(inset)frame.rod(navy,[u,cap-1.48,-dist],[u,y-.42,-d],.147);
      }
    }
  }
  // The wheel landing ends outside the swept volume of the cabins.
  if(isWheel){
    // End rail keeps a waiting cat on the landing when a cabin passes by.
    frame.rod(gold,[-half,a.height+.79,-13.73],[half,a.height+.79,-13.73],.081);
    for(const s of sides){
      const x=half*s;
      frame.rod(teal,[x,a.height,-8],[x,a.height+1.32,-8],.079);
      frame.rod(gold,[x,a.height+1.29,-7.84],[x,a.height+1.29,-13.73],.078);
      for(let j=1;j<5;j++)frame.rod(teal,[x,a.height,-8-j*1.11],[x,a.height+1.28,-8-j*1.11],.065);
    }
  }
  // Pair of enamel pylons and a bulb-edged sign at the foot of each flight.
  const span=half+.34,h=lawn+4.58;
  // Number the ground boarding gates, not the elevated ride platforms.
  address(g,isWheel?80:79,isWheel?'Sunwheel':'Cloud Nine Station',true,
    2*span,3,{side:-span,front:.55,high:lawn+2.68});
  for(const s of sides){
    const x=s*span;
    frame.rod(paint,[x,lawn,.36],[x,h+.56,.36],.222,.213,12);
    for(const y of [lawn,lawn+.65,h-.81,h+.49])
      frame.rod(gold,[x,y,.36],[x,y+.174,.36],.28,.28,12);
    trim.rod(cream,[x,h+.61,.36],[x,h+.92,.36],.216,.146);
    lamps.push([x,h+.92,.36]);
  }
  const width=span*2+.99;
  frame.block(paint,0,h,.36,width,1.43,.58,.15);
  frame.block(gold,0,h+.74,.36,width+.2,.12,.69);
  marquee(g,isWheel?'SUNWHEEL':'CLOUD NINE',h,.663,width-.246,1.127,paint);
  for(let i=-7;i<=7;i++)lamps.push([i*(width-.49)/14,h+.755,.715,i*.6]);
  // Small ticket counter and scalloped, striped awning facing the queue.
  if(isWheel){
    const kiosk=new T.Group();kiosk.position.set(-5.05,lawn,-.8);g.add(kiosk);
    address(kiosk,76,'Ticket office',false,3.05,2.3,{side:-1.36,reach:1.7,high:2.22});
    ticketOffice(kiosk,animations,dynamic);
    // Keep birds and the chase camera outside the serving window. mapPark
    // reads glazing in the entrance's coordinates before scenery is merged.
    const pane=[];
    for(const s of sides)for(const y of [1.257,2.469])
      pane.push([kiosk.position.x+s*1.22,lawn+y,kiosk.position.z+1.6]);
    g.userData.glazing={panes:[pane]};
    for(let i=-2;i<=2;i++)lamps.push([-5.05+i*.69,lawn+3.23,1.132]);
  }
  frame.finish();trim.finish();
  garland(g,lamps,0xffbd4d,2.14,1.62);
  return g;
}

export function buildEntrances(park,animations=[],dynamic=new Set()){
  entrance(park,stairs,false);
  entrance(park,wheelGate,true,animations,dynamic);
}
