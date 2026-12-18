import {tie} from './tail-bow.js';
import {scarfMotion} from './scarf-physics.js';
import {seatedSize,seatBow} from './cat-sit.js?v=65';
import * as T from '../vendor/three.module.min.js';
import {Figure,group,oval,drum,hose} from './scenics.js?v=54';

const {PI,cos,sin}=Math,{lerp,smoothstep}=T.MathUtils;
const bone=0xfff5e4,black=0x212939,tan=0x74443b,gold=0xfac472;
export const cuts=[['College','Marinière','Pied-de-poule','Savanna'],['Boater','Béret','Cavalier','Ballcap','Fête'],['Puddle','Alpine','Riding','Chelsea']];
export const swatches=[
  [[0xcd3043,bone],[0x2354a5,0x91ddfa],[0x168573,0xfcbd6a],[0x122e51,bone],[0xf68995,0xffebd9],[0xf5b432,0x432939],[0x6c5cb0,0xf0d6e9],[0x247fab,0xf5ce7f],[0xab2c50,0xefa390],
    [0x24559e,0xfff9e5],[0xc32e46,0xffefce],[0x117368,0xfff4d0]],
  [[0xf2c378,0x193649],[0xf4ece1,0xc12a44],[0x1f99a1,0x163e53],[0xe5443d,0x682433],[0x343f64,0xe59775],[0x9586d0,0xffded7],[0x552d3d,0xf8ba50],[0x164453,0xf98966],[0x382e37,0x54c1ae],
    [0x1a3c64,0xe45542],[0xb0203d,0x501e37],[0x15796f,0x10364b],
    [0xe22b45,bone],[0x146ca7,0xffde72],[0xf495b0,0x802451]],
  [[0xf8bb27,0xfffbda],[0xc83b39,bone],[0x188c8c,0xb7ece4],[0x2d579a,0x91c6ff],[0xd5856f,bone],[0x884731,0xffca6e],[0x393041,0xc48c61],[0x8c2b44,0xf1b777],[0xa6532c,0x422933],
    [0x972b3b,0x431e28],[0xffdcaa,0x713e28],[0x155951,0x182d32]]
];
const ring=(x,y,z,w,d,n=24)=>Array.from({length:n},(_,j)=>[x+w*cos(2*PI*j/n),y,z+d*sin(2*PI*j/n)]);
function crown(f,rows,n=24){
  let prev;
  for(const [y,r,c,z=0,d=r] of rows){
    const next=ring(0,y,z,r,d,n);
    if(prev)f.join(c,prev,next);
    prev=next;
  }
}

// Six-panel cap with a shallow, dished bill. The bill rolls down at
// both temples and its two ends meet the band at the same height.
function baseballCap(f,c,b){
  const crownRows=[[.003,.09,b],[.001,.113,b],[.012,.116,b],[.039,.117,c],
    [.068,.111,c],[.089,.096,c],[.108,.069,c],[.119,.033,c],[.121,.001,c]];
  crown(f,crownRows);
  // Stitch along the six radial seams, leaving the front free for a badge.
  for(let j=0;j<6;j++){
    const a=(j+.5)*PI/3;
    let prev;
    for(const [y,r] of crownRows.slice(2)){
      const pt=[(r+.0006)*sin(a),y,(r+.0006)*cos(a)];
      if(prev){
        const d=[.0016*cos(a),0,-.0016*sin(a)];
        const edge=(p,s)=>p.map((v,k)=>v+s*d[k]);
        f.tri(b,edge(prev,-1),edge(prev,1),edge(pt,1));
        f.tri(b,edge(pt,1),edge(pt,-1),edge(prev,-1));
      }
      prev=pt;
    }
  }
  oval(f,b,0,.123,0,.015,.007,.015,10,4);
  let prev;
  for(let j=0;j<=16;j++){
    const t=PI*(j/16-.5),s=sin(t),v=cos(t),x=.102*s,z=.107*Math.sqrt(1-.903*s*s);
    const top=.025-.02*s*s;
    const X=x+.026*s*v,Z=z+.098*v,Y=top-.008*v;
    const next=[[x,top,z],[X,Y,Z],[X,Y-.003,Z],[X,Y-.009,Z],[x,top-.009,z]];
    if(prev)for(let i=0;i<4;i++){
      const col=i===1?bone:b;
      f.tri(col,prev[i],next[i],next[i+1]);f.tri(col,prev[i],next[i+1],prev[i+1]);
    }
    prev=next;
  }
  // An ivory sports patch and a stitched club initial.
  oval(f,bone,0,.062,.11,.031,.029,.008,14,6);
  const letter=[[-.016,.049],[-.014,.075],[0,.06],[.014,.075],[.016,.049]];
  for(let i=1;i<letter.length;i++)f.rod(c,[...letter[i-1],.118],[...letter[i],.118],.0034,.0034);
}

function partyHat(f,c,b){
  // Each dot sits within a single cone facet. Its plane follows the
  // slant of the paper, so the lower dots stay round in profile.
  const n=16,base=.122,top=.009,low=.026,high=.25,slope=(base-top)*cos(PI/n)/(high-low);
  crown(f,[[0,.054,c],[0,.119,b],[.006,.128,b],[.013,.13,c],[.019,.128,c],
    [low,base,b],[high,top,c],[high,.001,c]],n);
  for(let row=0;row<4;row++){
    const y=.057+row*.05,r=(base-(y-low)*(base-top)/(high-low))*cos(PI/n);
    for(let j=row%2;j<n;j+=row<3?2:4){
      const a=2*PI*(j+.5)/n,q=Math.min(.0155,r*.168);
      const disk=t=>{
        const v=q*sin(t)/Math.hypot(1,slope),u=q*cos(t),d=r+.0012-v*slope;
        return [d*cos(a)-u*sin(a),y+v,d*sin(a)+u*cos(a)];
      };
      const origin=disk(0);
      for(let i=1;i<9;i++)f.tri(b,origin,disk(i*PI/5),disk((i+1)*PI/5));
    }
  }
  drum(f,gold,0,.237,0,.017,.019,.017,12);
  oval(f,b,0,.266,0,.031,.032,.031,12,7);
}

function hat(f,index){
  const cut=Math.floor(index/3),[c,b]=swatches[1][index];
  if(cut===3)return baseballCap(f,c,b);
  if(cut===4)return partyHat(f,c,b);
  if(!cut){
    crown(f,[[0,.01,c],[.005,.146,c],[.018,.15,c],[.023,.143,bone],[.024,.094,c],
      [.033,.094,c],[.034,.096,b],[.064,.094,b],[.066,.091,c],[.112,.092,c],[.119,.085,c],[.12,.001,c]]);
    for(const s of [-1,1])f.rod(b,[s*.032,.056,.093],[0,.049,.1],.017,.009);
    oval(f,gold,0,.05,.103,.009);
  }else if(cut===1){
    crown(f,[[0,.035,c],[.006,.095,b],[.023,.098,b],[.037,.129,c],[.063,.144,c],
      [.084,.126,c],[.108,.078,c],[.113,.001,c]]);
    drum(f,b,0,.109,0,.011,.023,.008,10);
    oval(f,c,0,.135,0,.016,.012,.016);
    oval(f,gold,.072,.042,.109,.015,.015,.006);
  }else{
    crown(f,[[.008,.001,c],[.006,.133,c],[.023,.169,c],[.038,.181,b],[.047,.173,c],[.023,.133,c],
      [.023,.104,c],[.06,.103,b],[.092,.094,c],[.14,.078,c],[.149,.06,c],[.143,.001,c]]);
    let prev;
    for(let j=0;j<=12;j++){
      const t=j/12,q=.035*Math.pow(sin(PI*t),.74);
      const next=ring(.083+.111*t,.054+.234*t-.091*t*t,-.024-.116*t,q,.46*q,10);
      if(prev)f.join(j===6?gold:b,prev,next);prev=next;
    }
    f.rod(gold,[.077,.044,-.016],[.167,.18,-.11],.006,.003);
    oval(f,gold,.1,.056,.024,.021);
  }
}
// Shared rings keep smooth normals after the leg solver flexes each shoe.
// Split the leather, welt and outsole at their actual material boundaries.
function boot(f,index){
  const cut=Math.floor(index/3),[c,b]=swatches[2][index];
  const rain=cut===0,alpine=cut===1,riding=cut===2,chelsea=cut===3;
  const h=[.233,.178,.269,.195][cut],n=16;
  const tread=alpine?bone:riding?tan:black;
  const toe=chelsea?.01:rain?.006:0;
  const section=([y,w,z,d],u,v)=>[w*u*(1+.084*v),y,z+d*v];
  const sweep=(col,rows,ends=[])=>f.surface(col,n,rows,section,ends);
  const lip=[.018,.079,.048,.111+toe];
  const welt=[.028,.074,.048,.107+toe];
  // On the Chelsea cut the sole lifts under the arch, leaving a distinct heel.
  f.surface(tread,n,[[0,.071,.048,.101+toe],[.004,.078,.048,.109+toe],lip],
    (row,u,v,i)=>{
      const p=section(row,u,v);
      if(chelsea&&row!==lip){
        if(i!=null)p[1]+=.011*Math.max(0,1-Math.abs(v+.383)*2.57);
      }
      return p;
    },[0]);
  sweep(chelsea?0xb77449:b,[lip,[.024,.079,.048,.111+toe],welt]);
  const vamp=[welt,[.048,.076,.049,.109+toe],[.062,.075,.048,.106+toe],
    [.073,.072,.044,.099+toe],[.082,.069,.034,.091+toe*.5],[.093,.066,.021,.08],[.108,.064,.009,.074]];
  if(chelsea){
    // A U-shaped elastic insert replaces two sectors on each side.
    // Duplicate only the stitched edge, never lay a decal on the leather.
    const top=[.115,.063,.005,.072];
    const rows=[top,[.144,.061,0,.068],[h-.005,.065,0,.073]];
    const panel=([y,w,z,d],u,v)=>{
      const p=section([y,w,z,d],u,v);
      if(y===top[0])p[1]+=.011*Math.min(1,Math.abs(v)/sin(PI/8));
      if(y>=top[0]&&Math.abs(v)>.35&&Math.abs(v)<.4){
        p[0]*=.943;p[2]+=.009*Math.sign(v);
      }
      return p;
    };
    f.surface(c,n,[...vamp,...rows],panel,[],(j,i)=>j>vamp.length&&(i%8===0||i%8===7));
    for(const s of [-1,1]){
      f.surface(b,3,rows,(row,u,v,i)=>{
        const t=(i-1)*2*PI/n;
        return panel(row,s*cos(t),s*sin(t));
      },[],(j,i)=>i===2);
    }
    f.surface(0xb77449,n,[rows.at(-1),[h,.062,0,.069],[h-.004,.047,0,.051]],panel,[]);
    // Doubled leather heel pull, just clear of the leg.
    f.surface(0xb77449,6,[[.16,-.065,0],[.208,-.084,.1],[.222,-.081,1],[.225,-.072,1.69],[.218,-.064,2.69],[.187,-.063,PI]],
      ([y,z,a],u,v)=>[.016*u,y-.005*v*sin(a),z+.005*v*cos(a)],[]);
    return;
  }
  const ankle=[h-.051,riding?.069:.068,0,.073];
  if(riding){
    // Sew the keeper into the shaft so it can't float off the bent ankle.
    const belt=[vamp.at(-1),[.114,.066,.006,.075],[.13,.065,.002,.072],[.134,.062,0,.068]];
    sweep(c,vamp);sweep(b,belt);sweep(c,[belt.at(-1),ankle]);
  }else{
    if(rain)vamp.push([.136,.062,0,.068]);
    sweep(c,[...vamp,ankle]);
  }
  const bead=[h-.012,.081,0,.089],rim=[h-.007,.08,0,.087];
  const cuff=[ankle,[h-.043,.079,0,.087],[h-.034,.082,0,.09],bead];
  const roll=[rim,[h,.072,0,.079],[h-.001,.054,0,.061],[h-.011,.047,0,.052]];
  if(rain){
    sweep(b,[...cuff,...roll.slice(1)]);
    for(const s of [-1,1]){
      f.surface(c,6,[[-.031,.079,0],[.003,.084,.3],[.012,.075,1.55],[.01,.063,2.29],[-.004,.062,PI]],
        ([y,x,a],u,v)=>[s*(x+.005*u*cos(a)),h+y+.005*u*sin(a),s*.016*v],[]);
    }
  }else{
    sweep(b,cuff);sweep(gold,[bead,rim]);sweep(b,roll);
    if(alpine){
      // Two crossed laces wrap over the instep instead of disappearing inside it.
      for(const s of [-1,1]){
        f.surface(gold,6,[-1,-.5,0,.5,1],(t,u,v)=>{
          const y=.108+s*.018*t;
          return [.042*t,y-.005*u,.087-.013*t*t-.02*s*t+.005*v+(s<0?.007*(1-t*t):0)];
        },[]);
      }
    }else{
      for(const s of [-1,1]){
        f.surface(gold,8,[-1,-.58,.58,1],(t,u,v)=>{
          const r=.015*Math.sqrt(1-.991*t*t);
          return [s*.06+r*u,.121+.014*t,.039+r*v];
        },[]);
      }
    }
  }
}
function collar(f,index,stock){
  const [c,b]=swatches[0][index];
  const folds=[[-.062,.148,c,0,.158],[-.06,.19,c,0,.209],[-.046,.206,c,0,.226],
    [-.022,.213,index<3?c:b,0,.228],[.003,.203,c,0,.219],[.022,.208,c,0,.217],
    [.041,.201,index>=3&&index<6?b:c,0,.211],[.052,.176,c,0,.192],[.048,.137,c,0,.156]];
  // Taper the worn folds up from the shoulder. Preserve the round knot
  // and clasp, and let unworn scarves hang loose on the display.
  if(!stock)for(const row of folds)row[1]*=lerp(1.065,.938,smoothstep(row[0],-.059,.045));
  if(index<9)crown(f,folds);
  else{
    // Match the giraffe's alternating ecru squares on the existing folds.
    // Colour each pair of triangles together instead of overlaying a print.
    const light=new T.Color(b);
    let prev;
    for(const [row,[y,w,,z,d]] of folds.entries()){
      const next=ring(0,y,z,w,d);
      if(prev){
        const start=f.rgb.length;
        f.join(c,prev,next);
        for(let i=row<5?0:1;i<24;i+=2)
          for(let v=0;v<6;v++)light.toArray(f.rgb,start+18*i+3*v);
      }
      prev=next;
    }
  }
  oval(f,c,0,.004,-.204,.092,.067,.056);
  oval(f,b,0,-.009,.222,.037,.036,.014,14);
  oval(f,gold,0,-.008,.234,.018,.018,.007);
}
// Show the same sweatbands, toe caps and scarf fasteners on the sales floor.
export function article(parent,k,index,stock=false){
  const root=group(parent),f=new Figure(root);
  if(k===0)collar(f,index,stock);
  if(k===1)hat(f,index);
  if(k===2)boot(f,index);
  if(stock&&k===0){
    const [c,b]=swatches[0][index];
    for(const s of [-1,1]){
      const n=index<3?(s<0?13:16):index<6?(s<0?17:12):14;
      for(let j=0;j<n;j++){
        const path=t=>{
          const u=t/n,x=s*(.063+.043*sin(u*PI));
          const z=.222+.044*sin(PI*u)+.026*(1-cos(PI*u));
          const y=-.024-t*.037;
          return [[x-.059,y,z-.023],[x-.059,y,z+.021],[x+.059,y,z+.021],[x+.059,y,z-.023]];
        };
        const color=(index<3?j===n-2||j===n-4:index<6?j%4===1:j%3===0)?b:c;
        if(index<9)f.join(color,path(j),path(j+1));
        else{
          const a=path(j),d=path(j+1);
          for(const side of [0,2]){
            const tint=(j+1)%2?c:b;
            f.tri(tint,a[side],d[side],d[side+1]);f.tri(tint,a[side],d[side+1],a[side+1]);
            const along=(p,i)=>[lerp(p[side+1][0],p[(side+2)%4][0],i/3),p[side+1][1],p[side+1][2]];
            for(let i=0;i<3;i++){
              const tint=(i+j)%2?b:c;
              f.tri(tint,along(a,i),along(d,i),along(d,i+1));
              f.tri(tint,along(a,i),along(d,i+1),along(a,i+1));
            }
          }
        }
      }
      for(let i=0;i<5;i++)f.rod(b,[s*.063+(i-2)*.024,-.024-n*.037,.274],
        [s*.063+(i-2)*.027,-.081-n*.037,.28],.008);
    }
  }
  f.finish();return root;
}

// Two cloth strips in shoulder space. Sample the actual back profile as
// the cat folds, so the hem sweeps over the shoulder instead of the chest.
function hems(parent,index){
  // Checks share positions but split colours at the edge of each woven square.
  const checked=index>=9,width=checked?6:5,n=checked?12:19;
  const vertices=[],tints=[],ix=[],palette=swatches[0][index].map(c=>new T.Color(c));
  for(let s=0;s<2;s++)for(let i=0;i<n;i++){
    const c=(index<3?i===14||i===17:index<6?i%4===2:i%3===1)?1:0;
    const base=vertices.length/3;
    for(let j=0;j<2*width;j++){
      const tint=palette[checked?(i+Math.floor(j%width/2))%2:index>=6&&j%5<2?1-c:c];vertices.push(0,0,0);tints.push(tint.r,tint.g,tint.b);
    }
    for(let j=0;j<width-1;j+=checked?2:1){
      const a=base+j;ix.push(a,a+width,a+1,a+1,a+width,a+width+1);
    }
  }
  const geo=new T.BufferGeometry(),p=new T.Float32BufferAttribute(vertices,3).setUsage(T.DynamicDrawUsage);
  geo.setIndex(ix);geo.setAttribute('position',p);geo.setAttribute('color',new T.Float32BufferAttribute(tints,3));
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const mesh=new T.Mesh(geo,material);mesh.frustumCulled=false;parent.add(mesh);
  return scarfMotion(index,n,width,geo);
}

// The existing leg solver and seated shape keys deform the *vertices* of
// every paw. Read the ring endpoints after both passes, not the hip pivot.
function sole(leg,model,bobtail,short){
  const {hip,front}=leg,geo=hip.children[0].geometry,p=geo.attributes.position,idx=geo.index;
  const shape=model.children[0].geometry,positions=shape.attributes.position;
  model.children[0].frustumCulled=false;
  positions.setUsage(T.DynamicDrawUsage);shape.attributes.normal.setUsage(T.DynamicDrawUsage);
  const rings=Array.from({length:9},()=>new T.Vector3());
  // Only the short-tailed cat has pads below the first ring. The
  // other four rigs already place that ring directly on the ground.
  const first=bobtail?36:42,padDepth=bobtail?.004:0;
  const v=new T.Vector3(),axis=new T.Vector3();
  function sample(i,j){
    const q=first+84*Math.max(0,i-1)+6*j+(i?1:0);
    // Read the ordinary gait first. During grooming the boot makes the
    // same large turn as the paw instead of folding the leather twice.
    return v.fromBufferAttribute(leg.groom?.before??leg.loaf?.before??p,idx?idx.getX(q):q);
  }
  const heights=bobtail?[0,.024,.051,.069,.11,.204,.26,.299,.341]:
    [0,.011,.034,.059,.079,.127,.208,.239,.293];
  // Precompute each cut's standing and folded sections once. Between the
  // heel and cuff a straight shaft spans the ankle instead of tracing the
  // paw's knuckles, which can fold back beyond 90 degrees in a running gait.
  const reach=heights[bobtail?5:6];
  const tags=Array.from({length:positions.count},(_,i)=>{
    const h=positions.getY(i),z=positions.getZ(i);
    let a=0;while(a<7&&h>heights[a+1])a++;
    const k=(h-heights[a])/(heights[a+1]-heights[a]);
    const t=smoothstep(h,.034,.157);
    const span=Math.max(0,(h-.043)/(reach-.043));
    // The seated hock bends at the ankle. The sole itself keeps its
    // height and length even where the flank covers the top of the boot.
    const bend=.87*smoothstep(h,.066,.172);
    const c=cos(bend),s=sin(bend);
    const tuck=.084*Math.sign(hip.position.x)*smoothstep(h,.077,.194);
    return {a,k,h,x:positions.getX(i),z,t,span,tuck,
      top:.059+(h-.059)*c+z*s,
      length:z*c-.061-(h-.059)*s};
  });
  // The cap and first sock rings are inside the leather. Keep their
  // vertices for animation but don't render the hidden skin through it.
  // Each playable leg has its own live geometry. Restore its exact draw
  // range when the boot leaves, including during a mid-change reset.
  const {start,count}=leg.loaf?.range??geo.drawRange;
  function pose(sit,fitted){
    const under=leg.groom?.lift>.115?4:front<0&&sit>.829?(short?9:10):(bobtail?4:5)+(short||sit>.18?0:1);
    // The tabby's little toe pads come after the hip fan.
    if(fitted)geo.setDrawRange(first+84*under,(13-under)*84+36);
    else geo.setDrawRange(start,count);
    model.position.copy(hip.position);model.rotation.copy(hip.rotation);model.scale.copy(hip.scale);
    for(let i=0;i<9;i++){
      const at=rings[i].set(0,0,0);
      for(let j=0;j<14;j++)at.add(sample(i,j));
      at.multiplyScalar(1/14);
    }
    // Toe and ankle swivel in opposite directions mid-stride. Anchor the
    // heel to the pad, then ease into the plane of the lower shin. Applying
    // toe rotation all the way up would turn the shaft inside out.
    const toe=rings[0],shin=rings[bobtail?5:6];
    axis.copy(sample(0,3)).sub(sample(0,10));
    const pitch=Math.atan2(axis.y,axis.z)*(front<0?.36:.68);
    const shaft=Math.atan2(toe.z-.047-shin.z,shin.y-toe.y-.04);
    const upper=T.MathUtils.clamp(shaft*.68,-.49,.61);
    const loY=sin(pitch),loZ=cos(pitch),hiY=sin(upper),hiZ=cos(upper);
    const w=1.04-(front>0?.152:.018)*sit;
    const folded=front<0?sit:0;
    const heelY=toe.y+.043*loZ-.047*loY,heelZ=toe.z-.043*loY-.047*loZ;
    for(let i=0;i<tags.length;i++){
      const {a,k,h,x,z,t,span,tuck,top,length}=tags[i];
      v.lerpVectors(rings[a],rings[a+1],k);
      const y0=toe.y+h*loZ+(z-.047)*loY,z0=toe.z-h*loY+(z-.047)*loZ;
      const mid=front<0&&span<1?.8:0;
      const y1=lerp(v.y,lerp(heelY,shin.y,span),mid)+z*hiY;
      const z1=lerp(v.z,lerp(heelZ,shin.z,span),mid)+z*hiZ;
      positions.setXYZ(i,lerp(v.x,toe.x-tuck,folded)+x*w,
        lerp(lerp(y0,y1,t),toe.y+top,folded)-padDepth,
        lerp(lerp(z0,z1,t),toe.z+length,folded));
      if(leg.groom)leg.groom.shoe(positions,i,x,h,z);
      else if(leg.loaf)leg.loaf.shoe(positions,i,x,h,z);
    }
    positions.needsUpdate=true;
    shape.computeVertexNormals();
  }
  leg.booted=true;
  shape.computeBoundingBox();
  leg.cuff=shape.boundingBox.max.y;
  pose.free=()=>{leg.booted=false;leg.cuff=0;geo.setDrawRange(start,count);};
  return pose;
}

export function wardrobe(){
  const slots=[null,null,null];
  // Only explicit fittings create a tie. Ordinary outfits keep their three slots.
  const bows=new WeakMap();
  let activeBow=null;
  function setTailBow(cat,enabled){
    if(activeBow)activeBow.group.visible=false;
    activeBow=null;
    if(!enabled||!(cat?.bobtail||cat?.build===2))return;
    if(!bows.has(cat))bows.set(cat,tie(cat));
    activeBow=bows.get(cat);
    activeBow.group.visible=true;
  }
  function remove(k){
    const old=slots[k];
    if(!old)return;
    old.free?.();
    old.root.removeFromParent();
    old.root.traverse(o=>{o.geometry?.dispose();if(o.name==='Cloth')o.material.dispose();});
    slots[k]=null;
  }
  function wear(cat,k,id){
    remove(k);
    if(id==null)return;
    const root=group(k===1?cat.head:cat.body);
    root.name=cuts[k][Math.floor(id/3)];
    const model=article(root,k,id);
    let update,free;
    if(k===0){
      const moveScarf=hems(root,id);root.children.at(-1).name='Cloth';
      const [,depth,width]=seatedSize(cat);
      const standing=Math.min(1.363,.8*cat.girth+.2);
      const seated=Math.max(.919,1.035*width/.349);
      update=(dt,motion,sit,yaw)=>{
        const h=cat.head.position,roll=4*sit*(1-sit);
        const dip=seatBow(sit);
        // The bib comes forward as the neck narrows. Lift the knot over
        // the shoulder blades halfway through both sitting and rising.
        model.position.set(h.x,h.y-lerp(.169,.196,sit)*cat.head.scale.x+.037*roll+.038*dip,
          h.z-lerp(.075*cat.length,.106*depth,sit)-.031*roll+.011*dip);
        model.rotation.x=lerp(.64,.143,sit)+.175*dip+.079*roll;
        model.scale.set(lerp(standing,seated,sit)+.041*roll,1,lerp(Math.min(1.32,cat.girth+.056),Math.max(.986,1.32*depth),sit)+.154*roll);
        if(cat.prone){
            // As the ribs rotate down, carry the knot over the shoulder
            // crest. Narrow chests put the ears and shoulders closer.
            const shoulder=sin(PI*cat.prone);
            const lift=[.104,.166,.141,.157,.069][cat.build];
            const slim=cat.build>=1&&cat.build<=3;
            model.position.y+=lift*shoulder+(slim?.038:cat.bobtail?.09:.057)*cat.prone;
            model.position.z+=[.031,.015,-.002,.034,.024][cat.build]*cat.prone+(slim?.041:cat.bobtail?.035:.056)*shoulder;
            model.rotation.x+=.457*cat.prone+(slim?.514:.35)*shoulder;
            model.scale.x*=1+.092*cat.prone;
            model.scale.z*=1-.061*cat.prone+(slim?.286:.103)*shoulder;
            const close=smoothstep(cat.prone,.55,1);
            model.position.y+=.019*close;
            model.position.z+=(cat.bobtail?.044:.01)*close;
            model.rotation.x+=.06*close;
            if(cat.build===0){
              const nape=smoothstep(cat.prone,.72,1);
              model.position.y+=.022*nape;
              model.rotation.x+=.08*nape;
            }
            if(slim){
              const nape=smoothstep(cat.prone,.74,1);
              model.position.y+=.021*nape;
              model.rotation.x+=.111*nape;
              model.scale.z*=1+.112*nape;
            }
        }
          if(cat.build===1)model.position.z+=.032*roll;
        // Let the folds give under the cheek. Both loose ends still
        // take their anchors from the same dressed wrap.
        const fold=cat.groomFold;
        if(fold){
          model.position.add(fold.offset);
          model.scale.y*=1-fold.press;
          model.scale.x*=1-fold.tuck;
          model.rotation.z=fold.roll;
          model.rotation.x+=fold.pitch;
        }else model.rotation.z=0;
        moveScarf(cat,dt,model);
      };
    }else if(k===1){
      free=cat.ears.tuck();
      // Fit to the full crown of the head, with the same tilt in the mirror.
      const [x,y,z,rise,tilt]=[
        [2.04,1.6,2.06,.103,.053],
        [2.064,1.64,2.056,.104,-.139],
        [1.854,1.664,1.913,.099,.064],
        [1.96,1.84,1.896,.091,.024],
        [1.88,1.76,1.875,.112,-.087]
      ][Math.floor(id/3)];
      model.scale.set(x,y,z);
      model.position.set(0,rise,-.024);
      model.rotation.set(-.038,0,tilt);
    }else{
      const soles=cat.legs.map((leg,i)=>sole(leg,i?article(root,2,id):model,cat.bobtail,(id>=3&&id<6)||id>=9));
      update=(dt,m,sit)=>soles.forEach(move=>move(sit,root.scale.x>.97));
      free=()=>soles.forEach(move=>move.free());
    }
    root.traverse(o=>o.layers.mask=cat.head.layers.mask);
    slots[k]={root,id,update,free};
    update?.(0,0,0,0);
  }
  function follow(dt,motion,sit,yaw){
    for(const piece of slots)piece?.update?.(dt,motion,sit,yaw);
    activeBow?.step(dt,0,motion,sit,0);
  }
  return {slots,wear,follow,setTailBow,clear(){setTailBow(null,false);for(let i=0;i<3;i++)remove(i);}};
}
