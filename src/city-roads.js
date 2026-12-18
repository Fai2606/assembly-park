import * as T from '../vendor/three.module.min.js';
import {Figure} from './menagerie.js?v=54';
import {garland} from './nightlights.js?v=54';
import {lawn} from './land.js?v=43.6';
import {inner,roundabout,surface,circus,crossings,roadPaint,tube,casing,flyover,piers,nearCity} from './city-plan.js?v=69';

const {sin,cos,PI,hypot}=Math;
const {asphalt:road,white:edge}=roadPaint;
const ink=0x18384e,steel=0x8599a4,ivory=0xeae7ce,
  red=0xbc3241,brass=0xeab353,teal=0x176967,blue=0x357aa1,ice=0xaffafa;
const pavement=lawn+.086,sides=[-1,1];
const point=(q,w=0,h=0,t=0)=>[q.x+w*q.dz+t*q.dx,pavement+q.y+h,q.z-w*q.dx+t*q.dz];
function quad(f,c,a,b,d,e){
  f.tri(c,a,b,d);f.tri(c,b,e,d);
}
function strip(f,c,a,b,x,y,u,v){
  quad(f,c,point(a,x,y),point(a,u,v),point(b,x,y),point(b,u,v));
}
function finish(f,options){
  if(!f.xyz.length)return;
  const mesh=f.finish().children.at(-1);
  if(options)mesh.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,...options});
  return mesh;
}
const close=(places,q,w)=>places.some(([x,z])=>hypot(q.x-x,q.z-z)<w);
function paintBore(f,a,b){
  const w=tube.width;
  strip(f,road,a,b,-w,.01,w,.01);
  if(Math.floor(b.s/2.6)%2===0)strip(f,edge,a,b,-.088,.045,.088,.045);
  for(const s of sides)strip(f,edge,a,b,s*(w-.48),.045,s*(w-.36),.045);
}
// Drape the arrow over every cross-section it spans. A tangent-plane
// decal loses its shaft as soon as the pitch changes under the marking.
function arrow(f,path,index,w,h,reverse=1){
  const mid=path[index].s;
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i];
    if(b.s<mid-1||a.s>mid+1)continue;
    const u=(a.s-mid)*reverse,v=(b.s-mid)*reverse;
    function sample(t,x){
      const t0=(t-u)/(v-u),p=point(a,w+x,h),q=point(b,w+x,h);
      return p.map((c,j)=>c+(q[j]-c)*t0);
    }
    for(const [from,to,width] of [[-1,-.28,()=>.15],[-.28,.89,t=>.58*(.89-t)/1.17]]){
      const lo=Math.max(from,Math.min(u,v)),hi=Math.min(to,Math.max(u,v));
      if(hi<=lo+1e-6)continue;
      const l=width(lo),r=width(hi);
      const left=sample(lo,-l),right=sample(lo,l),tip=sample(hi,-r);
      f.tri(edge,left,right,tip);
      if(r>0)f.tri(edge,right,sample(hi,r),tip);
    }
  }
}
function island(f,l,bulbs){
  const {x,z,deck,raise}=circus,y=pavement;
  const at=(j,r,h)=>[x+sin(j*PI/12)*r,y+h,z+cos(j*PI/12)*r];
  // A flared column supports the balcony. Share each edge once, including
  // the two exposed undersides, instead of stacking capped cylinders.
  const base=[
    [5.24,-.1],[5.24,.23,ink],[5.16,.23,ink],[5.16,.37,ivory],[4.94,.37,ivory],
    [4.58,.56,0x548345],[2.35,.56,0x548345],[2.18,.99,teal],[1.91,1.18,teal],
    [1.72,1.3,brass],[1.57,2.29,teal],[1.75,2.48,teal],[2.88,2.8,teal],
    [3.04,2.92,brass],[3.04,deck,brass],
  ];
  for(let i=0;i<24;i++){
    for(let k=1;k<base.length;k++){
      const [r,h]=base[k-1],[u,v,color]=base[k];
      quad(f,color,at(i,r,h),at(i+1,r,h),at(i,u,v),at(i+1,u,v));
    }
    f.tri(brass,at(i,3.04,deck),at(i+1,3.04,deck),[x,y+deck,z]);
  }
  // Retain the striped canvas, scallops, pennant and lights at their new
  // elevation. Four posts between approaches leave the centre free to turn.
  const canopy=(j,r,h)=>at(j,r,h+raise);
  const profile=[[3.23,4.42],[3.26,4.65],[1.48,5.47],[.29,6.69]];
  for(const i of [4,10,15,21]){
    // Cope the top of each post to the two sloping panels meeting here.
    // A level cap either floats below the canvas or pokes through it.
    const [r,h]=profile[1],[u,v]=profile[2],slope=(v-h)/(r-u);
    const foot=[],top=[];
    for(let j=0;j<8;j++){
      const a=2.85+.06*cos(j*PI/4),b=.06*sin(j*PI/4);
      const p=at(i,a,deck);
      p[0]+=b*cos(i*PI/12);p[2]-=b*sin(i*PI/12);
      foot.push(p);
      const surface=h+slope*(r-a-Math.abs(b)*Math.tan(PI/24));
      top.push([p[0],y+raise+surface,p[2]]);
    }
    f.join(brass,foot,top);
  }
  f.rod(brass,canopy(0,0,6.58),canopy(0,0,7.4),.126,.126,12);
  for(let i=0;i<24;i++){
    const c=i%2?ivory:red;
    for(let k=1;k<profile.length;k++){
      const p=profile[k-1],q=profile[k];
      quad(f,c,canopy(i,...p),canopy(i+1,...p),canopy(i,...q),canopy(i+1,...q));
    }
    f.tri(c,canopy(i,3.23,4.42),canopy(i+1,3.23,4.42),canopy(i+.5,3.23,4.12));
    f.tri(c,canopy(i,.29,6.69),canopy(i+1,.29,6.69),canopy(0,0,6.69));
    if(i%3===0){
      f.rod(ink,at(i,3.94,.46),at(i,3.94,1.27),.08);
      l.rod(0xfff0b4,at(i,3.94,1.27),at(i,3.94,1.65),.188);
      bulbs.push(at(i,3.94,1.52));
    }
    bulbs.push(canopy(i,3.24,4.44));
    f.rod(c,at(i,5.17,.26),at(i+1,5.17,.26),.11,.11,5);
  }
  f.tri(red,canopy(0,0,7.38),canopy(0,0,6.81),canopy(6,1.42,7.22));
  for(let i=3;i<80;i+=10)arrow(f,roundabout.p,i,0,.066);
}
function flyway(f,l,bulbs){
  const {p,width:w}=flyover;
  for(let i=1;i<p.length;i++){
    const a=p[i-1],b=p[i];
    strip(f,ink,a,b,-w,-.63,w,-.63);
    for(const sign of sides){
      const x=sign*w;
      // The steel and dark lower band meet on one edge instead of overlapping.
      strip(f,steel,a,b,x,0,x,-.42);
      strip(f,ink,a,b,x,-.42,x,-.65);
      if(b.end<6.8)continue;
      strip(f,ivory,a,b,x,.3,x,0);
      strip(f,teal,a,b,x,.78,x,.52);
      strip(f,brass,a,b,x,.89,x,.78);
      if(i%3===0){
        f.rod(ink,point(b,x,-.1),point(b,x,.94),.091);
        l.rod(edge,point(b,x,.94),point(b,x,1.03),.098);
        if(i%6===0)bulbs.push(point(b,x,1.03));
      }
    }
    if(piers.includes(b)){
      const p=point(b,0,-.63);
      f.rod(steel,[p[0],lawn-.16,p[2]],p,.62,.55,10);
      for(const s of sides)f.rod(steel,point(b,0,-2.42),point(b,s*2.62,-.56),.48,.38,6);
      f.rod(ink,point(b,-3.36,-.76),point(b,3.36,-.76),.23);
    }
  }
  for(const s of sides)arrow(f,p,s>0?10:p.length-11,1.76*s,.065,s);
}
function nameplate(parent,q,text,side,height){
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=96;
  const c=canvas.getContext('2d');
  c.fillStyle='#103f4e';c.fillRect(0,0,512,96);
  c.strokeStyle='#ebbc64';c.lineWidth=3;c.strokeRect(6,6,500,84);
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff3cf';
  c.font='bold 47px Georgia,serif';c.fillText(text,256,50,463);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const panel=new T.Mesh(new T.PlaneGeometry(6.2,1.16),new T.MeshBasicMaterial({map}));
  panel.rotation.y=Math.atan2(-q.dx*side,-q.dz*side);
  panel.position.set(...point(q,0,height,-side*.25));parent.add(panel);
}

// The asphalt is a chord inside the submerged tube. Two indexed skins
// share their edge exactly. A curved keel closes the lower circular arc.
function wetBore(parent,f,l,bulbs){
  const {center:h,radius:r,lip}=casing;
  const sweep=Math.acos((lip-h)/r),sill=r*sin(sweep);
  const rows=tube.p.filter((q,i,p)=>q.end>=55||[p[i-1],p[i+1]].some(v=>v&&(q.end+v.end)*.5>55));
  const at=(q,a,radius=r)=>point(q,radius*sin(a),h+radius*cos(a));
  function skin(name,lo,hi,n,mat){
    const pos=[],normal=[],ix=[];
    for(const [i,q] of rows.entries()){
      const a=rows[i-1]??q,b=rows[i+1]??q,grade=(b.y-a.y)/(b.s-a.s);
      for(let j=0;j<=n;j++){
        const t=lo+(hi-lo)*j/n,u=sin(t),v=cos(t);
        pos.push(...at(q,t));
        const k=1/hypot(1,grade*v);
        normal.push(k*(u*q.dz-v*grade*q.dx),k*v,k*(-u*q.dx-v*grade*q.dz));
        const end=i*(n+1)+j,prev=end-n-1;
        if(i&&j)ix.push(prev-1,end-1,prev,prev,end-1,end);
      }
    }
    const g=new T.BufferGeometry();
    g.setIndex(ix);
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(normal,3));
    const mesh=new T.Mesh(g,mat);mesh.name=name;parent.add(mesh);
  }
  skin('Aqua Express glass',-sweep,sweep,32,new T.MeshPhongMaterial({
    color:0x82d9ef,emissive:0x174654,shininess:34,specular:0x8cb7cb,
    transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide,forceSinglePass:true
  }));
  skin('Aqua Express keel',sweep,2*PI-sweep,24,new T.MeshLambertMaterial({color:0x345976,side:T.DoubleSide}));
  for(const [i,q] of rows.entries()){
    if(i){
      const p=rows[i-1];
      for(const s of sides){
        strip(f,ink,p,q,s*tube.width,lip,s*sill,lip);
        for(const [angle,w,c] of [[sweep+.042,.061,teal],[sweep+.117,.015,ice],[PI-.13,.043,steel]]){
          const a=s*angle,b=s*(angle+w);
          quad(c===ice?l:f,c,at(p,a,r+.018),at(p,b,r+.018),at(q,a,r+.018),at(q,b,r+.018));
        }
      }
    }
    const end=i===0||i===rows.length-1;
    if(!end&&i%7)continue;
    // Continuous rounded collars, with recessed lights along the inner arc.
    const ring=[];
    for(let j=0;j<=44;j++){
      const t=2*PI*j/44;
      ring.push([...at(q,t),end?.185:.111]);
      if(end){
        const a=t,b=t+2*PI/44;
        if(j===44)break;
        const joint=t=>{
          const x=r*sin(t),y=h+r*cos(t);
          if(y<lip)return point(q,Math.max(-tube.width,Math.min(tube.width,x)),-.54);
          const u=Math.max(-1,Math.min(1,x/tube.width));
          return point(q,tube.width*u,y<2.55?y:2.55+4.13*Math.sqrt(1-u*u));
        };
        quad(f,ink,at(q,a),at(q,b),joint(a),joint(b));
      }
    }
    f.sweep(ink,ring,7);
    for(const a of [-1.21,0,1.21]){
      const lit=[];
      for(let k=-3;k<=3;k++)lit.push([...at(q,a+k*.048,r-.121),.052]);
      l.sweep(ice,lit,6);
      bulbs.push(at(q,a,r-.19));
    }
  }
}

function bore(parent){
  const f=new Figure(parent),l=new Figure(parent),deck=new Figure(parent);
  const {p,width:w}=tube,bulbs=[];
  const profile=[[-w,.76],[-w,2.55]];
  for(let i=1;i<=12;i++)profile.push([-w*cos(i*PI/12),2.55+4.13*sin(i*PI/12)]);
  profile.push([w,.76]);
  for(let i=1;i<p.length;i++){
    const a=p[i-1],b=p[i],d=(a.end+b.end)/2;
    const open=d<26,wet=d>55;
    paintBore(deck,a,b);
    if(!wet)strip(f,ink,a,b,-w,-.54,w,-.54);
    for(const s of sides){
      const x=w*s;
      strip(f,ink,a,b,x,wet?0:-.55,x,.78);
      strip(f,steel,a,b,x*.993,.2,x*.993,.55);
      strip(l,ice,a,b,x*.991,.59,x*.991,.68);
      // Retaining walls go all the way up to street level.
      if(open){
        const top=(q,w)=>point(q,w,.76-q.y);
        quad(f,steel,point(a,x,.75),top(a,x),point(b,x,.75),top(b,x));
        quad(f,ivory,top(a,x),top(a,x*1.08),top(b,x),top(b,x*1.08));
        quad(f,teal,top(a,x*1.08),point(a,x*1.08,-.22-a.y),top(b,x*1.08),point(b,x*1.08,-.22-b.y));
        if(i%3===0){
          f.rod(ink,top(a,x*1.04),point(a,x*1.04,1.21-a.y),.086);
          l.rod(edge,point(a,x*1.04,1.17-a.y),point(a,x*1.04,1.35-a.y),.11);
        }
        f.rod(red,point(a,x*1.04,1.11-a.y),point(b,x*1.04,1.11-b.y),.061,.061,5);
      }
    }
    // Close the entire retaining cut over the arch, including the two
    // spandrels. Align the return on the last open section in either direction.
    if((a.end<26)!==(b.end<26)){
      const portal=open?(a.end>b.end?a:b):(a.end<b.end?a:b);
      const cap=u=>point(portal,u,.76-portal.y);
      for(let j=2;j<profile.length-1;j++){
        const [x,y]=profile[j-1],[u,v]=profile[j];
        const m=point(portal,x,y),n=point(portal,u,v);
        quad(f,teal,m,n,cap(x),cap(u));
        f.rod(brass,m,n,.149,.149,6);
        l.rod(ice,point(portal,x*.955,y*.961),point(portal,u*.955,v*.961),.054,.054,5);
      }
      f.rod(ink,cap(-w),cap(w),.18,.18,6);
    }
    if(open||wet)continue;
    for(let k=1;k<profile.length;k++){
      const [x,y]=profile[k-1],[u,v]=profile[k];
      const wall=k===1||k===profile.length-1;
      strip(f,wall?teal:k%2?0x99acb2:0xb5c6c7,a,b,x,y,u,v);
      if(i%7===0||Math.abs(d-26)<.8||Math.abs(d-55)<.8){
        const m=point(b,x,y),n=point(b,u,v);
        f.rod(ink,m,n,.125,.125,6);
        if(k===3||k===12||k===7||k===8){
          l.rod(0xffeab9,point(b,x*.961,y*.969),point(b,u*.961,v*.969),.055,.055,5);
          if(k!==8)bulbs.push(point(b,(x+u)*.48,(y+v)*.47));
        }
      }
    }
    for(const s of sides){
      strip(f,blue,a,b,s*w*.993,1.6,s*w*.993,1.92);
      strip(l,edge,a,b,s*w*.987,1.69,s*w*.987,1.76);
    }
  }
  for(const s of sides){
    const q=s===1?p[1]:p.at(-2);
    for(const u of sides){
      const post=(h,r)=>point(q,u*(w+.19),h,r);
      f.rod(ink,post(0),post(5.9),.27);
      for(let i=0;i<7;i++)f.rod(i%2?red:ivory,post(i*.51+1.2),post(i*.51+1.71),.28);
      f.rod(brass,post(4.78),post(4.97),.34);
      l.rod(ice,post(6.02),post(6.45),.23);
      bulbs.push(post(6.28));
      f.rod(teal,post(4.05),point(q,u*2.89,5.56),.17);
      arrow(deck,p,s===1?8:p.length-9,1.87*u,.06,u);
    }
    f.rod(ink,point(q,-4.55,5.58),point(q,4.55,5.58),.23);
    nameplate(parent,q,'AQUA  EXPRESS',s,5.59);
    nameplate(parent,q,s>0?'CIRCUS  SQUARE':'EAST  GATE',-s,5.59);
    for(const u of sides)for(let j=0;j<3;j++){
      const lamp=point(q,u*(3.42+.27*j),5.59,-s*.24);
      l.rod(ice,lamp,point(q,u*(3.42+.27*j),5.59,-s*.34),.073);
    }
  }
  wetBore(parent,f,l,bulbs);
  const roadway=finish(deck);
  roadway.name='Aqua Express roadway';
  roadway.userData.stairDeck=true;
  roadway.userData.rampDeck=true;
  finish(f);finish(l,{});
  garland(parent,bulbs,0x90eaff,2.18,0,false);
}

export function buildCityRoads(park,scene){
  const group=new T.Group();group.name='Inner circuit';park.add(group);
  const f=new Figure(group),l=new Figure(group),bulbs=[];
  for(const r of surface){
    for(let i=1;i<r.p.length;i++){
      const a=r.p[i-1],b=r.p[i];
      if(r===inner&&i%18===0&&!close(crossings,b,12)&&Math.abs(b.x+48)+Math.abs(b.z+45)>14){
        const w=(i%36?1:-1)*4.06;
        const [x,,z]=point(b,w);
        if(b.end<6||nearCity(x,z,-.7)||z>55&&z<68&&x<30&&x>0)continue;
        f.rod(ink,point(b,w,-.14),point(b,w,2.86),.109,.073);
        f.rod(brass,point(b,w,2.62),point(b,w,2.88),.16);
        l.rod(0xfff1bf,point(b,w,2.88),point(b,w,3.28),.183,.218,8);
        f.rod(teal,point(b,w,3.28),point(b,w,3.5),.275,.042);
        bulbs.push(point(b,w,3.12));
      }
    }
  }
  island(f,l,bulbs);flyway(f,l,bulbs);
  finish(f);finish(l,{});
  garland(group,bulbs,0xffdd91,3.22);
  // The sea remains visible when the upper park is culled at diving depth.
  const passage=new T.Group();passage.name='Aqua Express';scene.add(passage);
  bore(passage);
}
