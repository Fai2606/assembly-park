import {softenCoat} from './coat.js?v=42.5';
import * as T from '../vendor/three.module.min.js';
import { Figure } from './menagerie.js?v=54';
import { joint,coats,catTail,catEye,catEar,legContour,finishBands } from './kittens.js?v=57';

const white=0xfff9ec, sable=0x81674e, brown=0x584335, dark=0x392c26;
const {PI,sin,cos}=Math;

// Draw one side of the coat. Fold the UVs at the spine and belly (or the
// nose and nape) so the markings meet exactly across the curved sections.
function coat(parent,upright,sections,paint,n){
  const canvas=document.createElement('canvas');
  const resolution=upright||paint===saddle?1:.5;
  canvas.width=(upright?256:512)*resolution;
  canvas.height=256*resolution;
  const ctx=canvas.getContext('2d');
  ctx.scale(resolution,resolution);
  const patch=(color,path)=>{
    ctx.fillStyle=color;
    ctx.fill(new Path2D(path));
  };
  paint(ctx,patch);

  const vertices=[],uv=[],faces=[];
  for(const [along,offset,width,radius,pixel,bridge=0] of sections){
    const base=vertices.length/3;
    for(let i=0;i<n;i++){
      const a=i*2*PI/n,x=width*sin(a),v=offset+radius*cos(a);
      if(upright){
        // Keep the eyelids clear of the bridge on the four longer
        // faces. The short-tail has its own original eye spacing.
        const mask=n===32?Math.max(0,(cos(a)-.93)/.07):+(i===0);
        vertices.push(x,along,v+bridge*mask);
      }
      else if(paint===saddle){
        // Tilt the last three sections up into the skull. Keep the
        // sternum fixed and bury the end fan behind the lower jaw.
        const tuck=T.MathUtils.smoothstep(pixel,466,512)*(1+cos(a))*.5;
        vertices.push(x,v+(.119-.066*cos(a))*tuck,along-.079*tuck);
      }else vertices.push(x,v,along);
      const arc=Math.min(i,n-i)*2/n;
      if(upright)uv.push(arc,1-pixel/256);
      else uv.push(pixel/512,1-arc);
      if(!base)continue;
      const p=base+i,q=base+(i+1)%n;
      if(upright)faces.push(p-n,q-n,p, p,q-n,q);
      else faces.push(p-n,p,q-n, p,q,q-n);
    }
  }
  // Close each end about its own centre. A fan from the perimeter pulls
  // the averaged normals to one side of the chin and the rump.
  for(const end of [0,1]){
    const row=end?sections.length-1:0,base=row*n,centre=vertices.length/3;
    const [along,offset,,,pixel]=sections[row];
    if(upright){vertices.push(0,along,offset);uv.push(.5,1-pixel/256);}
    else if(end&&paint===saddle){vertices.push(0,offset+.06,along-.0395);uv.push(1,.5);}
    else {vertices.push(0,offset,along);uv.push(pixel/512,.5);}
    for(let i=0;i<n;i++){
      const p=base+i,q=base+(i+1)%n;
      if(upright===!!end)faces.push(centre,p,q);
      else faces.push(centre,q,p);
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  parent.add(new T.Mesh(geometry,new T.MeshLambertMaterial({map})));
}

// Keep the dark saddle unbroken along the back. A few interlocking arcs
// and a wedge of white ahead of the thigh also read from the chase camera.
function saddle(ctx,patch){
  const base=ctx.createLinearGradient(0,0,0,195);
  base.addColorStop(0,'#40362e');
  base.addColorStop(.44,'#605044');
  base.addColorStop(1,'#856a50');
  ctx.fillStyle=base;
  ctx.fillRect(0,0,512,256);
  const ink='#3d332d',bar='#4b3d33';
  patch(ink,'M0 0 H512 V33 Q466 59 394 32 L345 46 Q274 33 222 48 Q157 61 112 37 L41 55 L0 40Z');
  // The hip stripes bend around the haunch. The ribs form a broken loop.
  patch(bar,'M0 36 Q62 36 89 90 Q57 62 0 57Z M14 85 Q78 82 126 161 Q69 117 19 116Z');
  patch(ink,'M56 16 C142 39 100 110 168 145 Q122 143 99 92 Q80 55 42 43Z');
  patch(bar,'M186 26 Q112 70 166 113 Q147 74 186 26Z');
  patch(ink,'M344 27 C329 95 279 53 231 87 Q197 112 222 167 C155 136 191 60 248 56 L295 42Z');
  patch(bar,'M290 84 Q265 103 277 136 L265 161 Q264 127 250 113 Q251 96 290 84Z');
  // Two stronger arcs at the shoulder with a fork at the withers.
  patch(ink,'M400 11 Q364 57 353 99 Q350 150 296 183 Q335 132 329 92 L352 39Z');
  patch(bar,'M434 26 Q382 53 379 95 Q375 129 352 150 Q394 134 404 80 L422 63 L399 70Z');
  // Continue the brown saddle under the back of the skull. The bib
  // stays on the throat and front of the chest on both sides.
  patch('#fff9ee','M0 210 Q75 195 113 199 C150 196 160 176 182 165 Q189 181 234 184 C288 184 315 195 348 194 C386 193 426 182 450 172 C472 163 496 156 512 150 V256 H0Z');
}

// Keep the throat under the jaw as the top of the rib cage turns.
// Heights on each mirrored section measure the upright and lowered
// borders of the white bib in the 512 x 256 coat.
function tabbyThroat(uv){
  const line=[[445,174,123],[466,166,78],[483,160,65],[501,154,45],[512,150,31]];
  const spots=[];
  for(let i=0;i<uv.count;i++){
    const edge=line.find(([u])=>u===uv.getX(i)*512);
    if(!edge)continue;
    const [,seated,lowered]=edge;
    const base=uv.getY(i),arc=(1-base)*256;
    // The closing fan peeks out for a frame at the end of a rise.
    // Keep its centre within the bib without changing either cheek.
    const fan=i===uv.count-1?14:0;
    const shift=seated-lowered+.6*(lowered-arc)+fan;
    const reach=Math.min(arc*1.65,Math.max(0,shift),.68*(256-arc));
    if(reach)spots.push({i,base,delta:reach/256});
  }
  let previous=-1,version=-1;
  function follow(angle){
    const wrap=1-T.MathUtils.smoothstep(-angle,.08,1.49);
    if(wrap===previous&&version===uv.version)return;
    for(const {i,base,delta} of spots)uv.setY(i,base-wrap*delta);
    uv.needsUpdate=true;
    previous=wrap;version=uv.version;
  }
  follow(0);
  return follow;
}

function mask(ctx,patch){
  const base=ctx.createLinearGradient(0,0,0,195);
  base.addColorStop(0,'#524335');
  base.addColorStop(.52,'#87694b');
  base.addColorStop(.84,'#9b7755');
  base.addColorStop(1,'#b89975');
  ctx.fillStyle=base;
  ctx.fillRect(0,0,256,256);
  // Broken forehead M. The upper cheek stripe stops at the outer eye.
  const ink='#3c3028';
  patch(ink,'M0 0 H8 L5 24 L7 54 L4 66 L0 57Z M5 45 L17 73 L15 89 L9 79Z M14 0 H29 L22 32 L21 52 L30 91 L19 75 L14 48 L17 19Z');
  patch('#4e3e32','M41 0 H54 L52 47 Q53 64 65 92 Q41 75 41 0 M77 0 H97 L117 74 Q88 53 77 0 M133 0 H172 Q148 28 163 97 Q131 60 133 0 M189 0 H210 L211 113 Q184 56 189 0 M234 0 H256 V150 Q230 87 234 0');
  patch(ink,'M57 121 Q81 124 110 107 L145 96 Q114 114 94 124 Q77 132 57 121Z');
  patch('#503a2a','M58 135 Q82 161 111 146 L152 126 Q122 160 91 161 Q69 155 58 135 M55 169 Q116 195 151 158 Q130 206 55 169');
  patch('#fff9ee','M0 172 L16 165 L41 184 Q72 198 96 200 Q135 199 155 186 C180 204 215 212 256 212 V256 H0Z');
}

// Shoulder height, torso length, girth, depth and head scale. The local
// hip height also drives the foot solver so low bellies don't sink paws.
const builds=[
  [.572,1.08,1.75,1.52,1.06],  // broad, short-legged ginger
  [.737,1.05,.94,.96,.97],    // tall tuxedo
  [.548,.84,.88,.87,.91],     // petite calico
  [.676,1.12,1.09,1.06,1],    // long silver tabby
  [.652,1.105,1.24,1.145,.956] // short-tailed tabby
];
function markings(index,head){
  const [,fur,mark]=coats[index];
  const color=c=>'#'+c.toString(16).padStart(6,'0');
  return (ctx,patch)=>{
    ctx.fillStyle=color(fur);ctx.fillRect(0,0,512,256);
    const spot=color(mark),milk='#fff9e9';
    if(head){
      if(index===1)patch(milk,'M0 103 Q9 172 83 216 L110 256 H0Z');
      else if(index===2){
        patch(spot,'M10 0 H234 Q219 109 107 163 Q38 180 16 126Z');
        patch('#282536','M120 0 H256 V178 Q142 127 120 0Z');
      }else{
        patch(spot,'M0 0 H9 L4 55 L13 78 L21 0 H33 L22 67 L11 93 L0 79Z M45 0 H62 L66 100 Q44 53 45 0 M103 0 H124 L115 62Z M208 0 H242 L228 111Z');
        patch(spot,'M56 124 Q96 125 151 99 Q112 134 56 135 M53 152 Q115 143 159 124 Q120 165 53 163Z');
        patch(milk,'M0 177 Q51 180 95 233 L111 256 H0Z');
      }
    }else if(index===1){
      patch(milk,'M0 234 Q252 221 341 193 Q408 179 456 55 L512 7 V256 H0Z');
    }else if(index===2){
      patch('#282536','M0 0 H137 Q185 115 98 161 Q18 160 0 98Z M287 0 H365 Q392 76 327 111 Q268 81 287 0');
      patch(spot,'M111 0 H281 Q309 127 210 154 Q161 157 143 68Z M343 119 Q385 56 437 91 Q461 151 400 171 Q356 169 343 119');
    }else{
      for(const x of [48,111,172,248,323,392,449]){
        ctx.save();ctx.translate(x,0);
        patch(spot,'M-23 0 H21 Q36 84 -17 165 Q-3 86 -23 0Z');
        ctx.restore();
      }
      patch(milk,'M0 206 Q122 228 331 183 Q425 165 468 88 L512 54 V256 H0Z');
    }
  };
}

// Lay a single round pupil over each cheek. Mirrored U coordinates let
// the bobtail look slightly towards its nose without moving the whites.
// Move the original round disk under the lids. Both eyes see the same
// direction even though their cheek texture coordinates are mirrored.
function roundEyes(eyes,profile,own){
  const radius=catEye.radius,cx=own?.088:.096,inset=own?catEye.inset:0;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=128;
  const ctx=canvas.getContext('2d'),span=.4;
  ctx.fillStyle=new T.Color(catEye.white).getStyle();
  ctx.fillRect(0,0,128,128);
  ctx.fillStyle=new T.Color(catEye.black).getStyle();
  ctx.beginPath();ctx.arc(64,64,128*span*catEye.pupil,0,2*PI);ctx.fill();

  const xyz=[],uv=[],indices=[],cols=22,rows=7;
  for(const s of [-1,1]){
    const start=xyz.length/3;
    for(let i=0;i<=cols;i++)for(let j=0;j<rows;j++){
      const u=-cos(PI*i/cols),k=start+i*rows+j;
      xyz.push(s*(cx+radius*u),0,0);
      // The first strip is a fine dark crease visible only when blinking.
      uv.push(j<2?.5:.5+span*(u+inset),.5);
      if(!i||!j||j===2)continue;
      if(s>0)indices.push(k-rows-1,k-rows,k-1, k-1,k-rows,k);
      else indices.push(k-rows-1,k-1,k-rows, k-1,k,k-rows);
    }
  }
  function opening(lift){
    const out=[];
    for(let i=0;i<=cols;i++){
      const angle=PI*i/cols,x=cx-radius*cos(angle),arc=sin(angle);
      for(let j=0;j<rows;j++){
        const v=1-Math.max(0,j-2)/2;
        const dy=lift<0?-.004*arc*arc+(j===0?.0035*arc:0):radius*arc*v*(1+.045*lift);
        const y=eyes.position.y+dy;
        const row=profile.findIndex(a=>a[0]>y),lo=profile[row-1],hi=profile[row];
        const t=(y-lo[0])/(hi[0]-lo[0]),mix=k=>T.MathUtils.lerp(lo[k],hi[k],t);
        const z=mix(1)+mix(3)*Math.sqrt(1-(x/mix(2))**2);
        out.push([dy,z+.002+.004*arc*arc*(lift<0?1:1-v*v)]);
      }
    }
    return out;
  }
  const shut=opening(-1),rest=opening(0),alert=opening(1);
  const geo=new T.BufferGeometry(),position=new T.Float32BufferAttribute(xyz,3),tex=new T.Float32BufferAttribute(uv,2);
  geo.setAttribute('position',position);geo.setAttribute('uv',tex);geo.setIndex(indices);
  position.setUsage(T.DynamicDrawUsage);tex.setUsage(T.DynamicDrawUsage);
  let last,lastX,lastY,lastFocus;
  function lids(amount,x=0,y=0,focus=0){
    if(last===amount&&lastX===x&&lastY===y&&lastFocus===focus)return;
    const reshape=last!==amount;
    last=amount;lastX=x;lastY=y;lastFocus=focus;
    // Keep an unbroken white rim, even at a diagonal. At rest the
    // short-tail still has its original slight inward glance.
    const reach=1-catEye.pupil-.042,distance=Math.hypot(x,y);
    const scale=distance>reach?reach/distance:1;
    const bias=inset*(1-.91*focus)*Math.max(0,1-distance/reach);
    const dx=span*scale*x,dy=span*scale*y;
    const target=amount<0?shut:alert,t=Math.abs(amount);
    for(let i=0;i<position.count;i++){
      if(reshape){
        const k=i%rest.length,a=rest[k],b=target[k];
        position.setY(i,T.MathUtils.lerp(a[0],b[0],t));
        position.setZ(i,T.MathUtils.lerp(a[1],b[1],t));
      }
      if(i%rows>=2)tex.setXY(i,uv[i*2]+span*(bias-inset)+(i<rest.length?dx:-dx),
        .5+span*position.getY(i)/radius-dy);
    }
    if(reshape)position.needsUpdate=true;
    tex.needsUpdate=true;
  }
  // A temporary expression must also yield to a blink already underway.
  let base,dx,dy,f;
  lids.closeBy=amount=>{
    base=last;dx=lastX;dy=lastY;f=lastFocus;
    lids(base-(1+base)*amount,dx*(1-amount),dy*(1-amount),f*(1-amount));
  };
  lids.release=()=>lids(base,dx,dy,f);
  lids(0);geo.computeVertexNormals();
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  eyes.add(new T.Mesh(geo,new T.MeshLambertMaterial({map})));
  return lids;
}
function tabbyFace(face,ears){
  for(const s of [-1,1]){
    // The rolled outer edge cups a recessed, warm grey inner ear.
    const edge=[[.068,.149,.047],[.092,.205,.022],[.148,.287,-.004],
      [.192,.337,-.028],[.21,.344,-.04],[.222,.324,-.05],[.233,.239,-.051],
      [.224,.152,-.026],[.20,.072,.012],[.141,.09,.063]];
    const loop=(scale,d)=>edge.map(([x,y,z])=>[
      s*(.164+scale*(x-.166)+.024*(y-.1)),.187+scale*(y-.188),z+d+(s<0?.01:0)
    ]);
    const rim=loop(1,0),roll=loop(.85,.009),lip=loop(.71,.002),bowl=loop(.57,-.022);
    const begin=face.xyz.length/3;
    face.join(0x44372d,rim,roll);face.join(0x9a775a,roll,lip);face.join(0xca9f8c,lip,bowl);
    for(let j=0;j<edge.length;j++){
      const k=(j+1)%edge.length;
      face.tri(j>5?0x976e61:0xbc9282,bowl[j],bowl[k],[s*.167,.156,-.062]);
      face.tri(j<5?0x44362e:0x675445,rim[k],rim[j],[s*.148,.145,-.131]);
    }
    ears.push([begin,face.xyz.length/3]);
    const pad=s<0?.005:0;
    face.plumage(white,[[.157,-.1,.061,.049,s*.045],[.205,-.098,.055,.042+pad,s*.043],
      [.232,-.098,.043,.035+pad,s*.038],[.246,-.099,.021,.022,s*.035]],false,14);
    for(let i=0;i<4;i++){
      const root=[s*(.055+.008*(i%2)),-.085-.009*i,.242-.005*(i%2)];
      const mid=[s*(.17-.013*i),-.072-.019*i,.23-.006*i];
      face.rod(0xe2d4bf,root,mid,.00155,.00118,5);
      face.rod(white,mid,[s*(.353-.028*i),-.067-.055*i,.13-.011*i],.00118,.0004,5);
    }
    face.rod(0x624537,[0,-.111,.245],[s*.022,-.12,.24],.002,.00142);
    face.rod(0x624537,[s*.022,-.12,.24],[s*.049,-.124,.224],.00142,.0008);
  }
  face.plumage(white,[[.139,-.135,.077,.043],[.198,-.136,.061,.034],[.223,-.136,.04,.024]],false,14);

  // The light notch is part of the leather on the cat's right nostril.
  const tip=[0,-.086,.252],top=[0,-.056,.256],fleck=[-.01,-.055,.255];
  face.form(0x422b23,0,0,.236,[[-.09,.006,.022,.004],[-.069,.057,.03],
    [-.057,.066,.031],[-.051,.047,.021]],.33);
  for(const s of [-1,1]){
    const corner=[s*.029,-.057,.253],wing=[s*.022,-.07,.254];
    face.tri(0xb87c68,top,s<0?fleck:corner,tip);
    face.tri(0x995e50,corner,wing,tip);
    if(s<0){
      const inner=[-.017,-.065,.2548];
      face.tri(0xb87c68,fleck,inner,tip);
      face.tri(0xefe1cd,corner,fleck,inner);
      face.tri(0xefe1cd,corner,[-.023,-.065,.254],inner);
    }
    face.rod(0x32201c,[s*.015,-.069,.255],[s*.03,-.062,.253],.0033,.0019,6);
  }
  face.rod(0x4f352d,[0,-.085,.252],[0,-.112,.245],.0026,.0022);
}

// The ear opening turns out as the upper cartilage settles to the
// sides. Use the same field on the lining, rim and back. The round
// tips stay a little higher than the leading edge. All coordinates
// are local to the head, with the two sides mirrored in X.
function bankEar(at,side,tabby){
  const h=Math.max(0,at.y-.116);
  const twist=Math.min(1,h/.125);
  const x=(side*at.x-.148)*twist,z=(at.z+.02)*twist;
  const end=at.clone();
  // The shorter six-point ear needs a shallower fold. On the tabby
  // the rear fan supports the recessed bowl as its opening narrows.
  end.x+=side*((tabby?.325:.56)*h-.18*x+.46*z);
  end.y+=h*((tabby?-.805:-.60)+(tabby?.83:.75)*h)+.115*x-.102*z;
  end.z-=.60*x+(tabby?.075:.175)*h+.18*z;
  if(tabby)end.x-=side*.014*T.MathUtils.smoothstep(h,.18,.227);
  if(tabby&&h&&at.z<-.1){
    end.x+=side*.008;end.y+=.028;end.z-=.024;
  }
  return end;
}

// Both face builders keep the ears in the face draw. Compute the
// second set of normals once on the same topology before mobile packing.
function earRig(trim,ranges,tabby){
  const geometry=trim.geometry,{position:p,normal:n}=geometry.attributes;
  const ix=geometry.index.array,target=p.clone();
  const parts=ranges.map(([start,end],k)=>{
    const side=k?1:-1,ids=[...new Set(ix.subarray(start,end))];
    return {side,points:ids.map(i=>{
      const at=new T.Vector3().fromBufferAttribute(p,i),bank=bankEar(at,side,tabby);
      target.setXYZ(i,bank.x,bank.y,bank.z);
      return {i,at,bank,curl:T.MathUtils.smoothstep(at.y,.155,.305),
        dir:new T.Vector3().fromBufferAttribute(n,i)};
    })};
  });
  const folded=new T.BufferGeometry().setIndex(geometry.index).setAttribute('position',target);
  folded.computeVertexNormals();
  for(const {points} of parts)for(const point of points)
    point.out=new T.Vector3().fromBufferAttribute(folded.attributes.normal,point.i);
  p.setUsage(T.DynamicDrawUsage);n.setUsage(T.DynamicDrawUsage);
  geometry.computeBoundingSphere();geometry.boundingSphere.radius+=.2;
  let left=0,right=0,low=0,covered=false,lastRoad=0;
  const rot=new T.Euler(),q=new T.Quaternion(),v=new T.Vector3(),pivot=new T.Vector3();
  function set(l=0,r=0,roadWeight=0,dt){
    if(covered)return;
    // The body crouch responds first. Integrate the ear response over
    // the same time step, also when the player reverses halfway across.
    // Calling set() without a time step is an immediate pose or reset.
    let crouch=roadWeight;
    if(dt!==undefined&&(low||roadWeight)){
      crouch=T.MathUtils.damp(low,(lastRoad+roadWeight)*.5,roadWeight>low?8.8:6.9,dt);
      if(crouch<.001&&!roadWeight)crouch=0;
      if(crouch>.999&&roadWeight>.999)crouch=1;
    }
    lastRoad=roadWeight;
    if(left===l&&right===r&&low===crouch)return;
    left=l;right=r;low=crouch;
    for(const {side,points} of parts){
      // Keep the single-ear listen. Ease the paired bank a little
      // earlier on one side, with both at rest outside the road gait.
      const raw=side<0?l:r,listen=raw*(.66+.34*raw*(3-2*raw))*(1-crouch);
      const road=T.MathUtils.smoothstep(crouch-(.23+side*.17)*crouch*(1-crouch),0,1);
      pivot.set(side*.159,.155,-.031);
      let turn=-1;
      for(const {i,at,dir,curl,bank,out} of points){
        const a=listen*curl;
        if(a&&a!==turn){
          turn=a;
          q.setFromEuler(rot.set(-.126*a,side*.56*a,-side*.064*a,'YXZ'));
        }
        v.copy(at);
        if(a)v.sub(pivot).applyQuaternion(q).add(pivot);
        if(road)v.lerp(bank,road);
        p.setXYZ(i,v.x,v.y,v.z);
        v.copy(dir);
        if(a)v.applyQuaternion(q);
        if(road)v.lerp(out,road).normalize();
        n.setXYZ(i,v.x,v.y,v.z);
      }
    }
    p.needsUpdate=n.needsUpdate=true;
  }
  function tuck(){
    set();covered=true;
    const face=geometry.clone(),plain=[];
    for(let i=0;i<ix.length;i++)if(!ranges.some(([a,b])=>i>=a&&i<b))plain.push(ix[i]);
    face.setIndex(plain);
    trim.geometry=face;
    return ()=>{trim.geometry=geometry;face.dispose();covered=false;};
  }
  return {set,tuck,get covered(){return covered;}};
}

function playerHead(body,index,length,depth,scale){
  const own=index===coats.length;
  const [,fur,mark]=coats[index]??['',sable,brown];
  const head=joint(body,0,.362*depth,.485*length),face=new Figure(head);
  head.scale.setScalar(scale);
  const eyes=joint(head,0,own?.015:.012),ears=[];
  if(own){
    head.position.z+=.033;
    const profile=[
      [-.183,.062,.03,.054,256],[-.174,.054,.083,.108,248],[-.146,.04,.14,.15,223],
      [-.118,.028,.177,.172,205,.009],[-.093,.016,.202,.186,189,.022],
      [-.059,.007,.222,.196,166,.033],[-.03,.002,.229,.203,147,.004],
      [.005,0,.228,.208,124],[.047,-.006,.222,.208,96],[.085,-.015,.209,.201,72],
      [.121,-.022,.187,.186,49],[.149,-.028,.156,.161,31],[.171,-.035,.112,.12,15],
      [.183,-.039,.065,.078,5],[.187,-.04,.026,.032,0]
    ];
    coat(head,true,profile,mask,32);
    const lids=roundEyes(eyes,profile,own);
    tabbyFace(face,ears);face.finish();
    return {head,eyes,lids,ears:earRig(head.children.at(-1),ears,own)};
  }
  const muzzle=white;
  // Carry the same coat, UVs and vertex normals down the bridge.
  // The two extra stations meet the small nose below the eye line.
  const profile=[
    [-.188,.061,.034,.056,256],[-.179,.053,.087,.112,246],[-.155,.034,.14,.154,226],
    [-.12,.019,.182,.18,204,.007],[-.08,.009,.211,.197,179,.028],
    [-.056,.0054,.22,.203,164,.039],[-.041,.003,.225,.207,154,.032],
    [-.018,.0015,.228,.21,139,.008],
    [.005,0,.229,.211,124],[.05,-.007,.224,.211,96],[.093,-.016,.21,.201,70],
    [.128,-.025,.189,.185,47],[.157,-.033,.157,.155,28],[.179,-.038,.105,.109,11],
    [.19,-.04,.047,.051,0]
  ];
  coat(head,true,profile,markings(index,true),28);
  const lids=roundEyes(eyes,profile,own);
  for(const s of [-1,1]){
    const earColor=index===2&&s<0?0x282536:index===1?fur:mark;
    const begin=face.xyz.length/3;
    catEar(face,s,earColor);
    ears.push([begin,face.xyz.length/3]);
    face.plumage(muzzle,[[.144,-.096,.06,.052,s*.049],[.212,-.1,.059,.046,s*.044],
      [.244,-.1,.036,.034,s*.035],[.249,-.1,.012,.017,s*.03]],false,14);
    for(let i=-1;i<=1;i++){
      face.rod(white,[s*.06,-.103+i*.012,.236],[s*(.311-.021*i*i),-.111+.058*i,.156],.0036,.0008,5);
    }
  }
  face.form(dark,0,0,.237,[[-.092,.006,.021,.005],[-.061,.067,.031],
    [-.053,.073,.031],[-.05,.059,.024]],.28);
  face.tri(0xd48d7d,[-.029,-.054,.254],[.029,-.054,.254],[0,-.081,.255]);
  face.rod(dark,[0,-.088,.253],[0,-.116,.248],.003,.002);
  face.finish();
  return {head,eyes,lids,ears:earRig(head.children.at(-1),ears,own)};
}

// All five use the same contours and joints. The one-off coat keeps the
// asymmetrical socks and short tail from the reference photographs.
export function playableCat(parent,index){
  const [height,length,girth,depth,scale]=builds[index];
  const own=index===coats.length;
  const [name,fur,mark,sock]=coats[index]??['Short-tailed tabby',sable,brown,white];
  const root=joint(parent),body=joint(root,0,height,0);
  root.name=name;
  const torsoLength=own?length*1.1:length,torsoDepth=own?depth*1.1:depth;
  // The short tail and the paws keep their joint positions. Give the
  // tabby a level back, a lower belly between the legs and a narrower bib.
  if(own){
    const outline=[
      // station, half width, back, belly, coat coordinate
      [-.56,.053,.082,-.017,0],[-.542,.12,.138,-.105,12],[-.503,.184,.188,-.18,39],
      [-.465,.21,.222,-.185,61],[-.411,.229,.246,-.211,84],[-.324,.243,.257,-.229,122],
      [-.222,.244,.255,-.264,166],[-.129,.239,.251,-.29,197],[.011,.233,.25,-.279,256],
      [.094,.226,.255,-.257,292],
      [.174,.218,.263,-.229,326],[.314,.204,.303,-.199,389],
      [.433,.175,.351,-.157,445],[.478,.152,.366,-.126,466],[.513,.129,.371,-.091,483],
      [.565,.105,.354,-.029,501],[.59,.068,.293,.06,512]
    ];
    coat(body,false,outline.map(([z,w,top,bottom,u])=>[
      z*torsoLength,(top+bottom)*torsoDepth/2,w*girth,(top-bottom)*torsoDepth/2,u
    ]),saddle,24);
  }else coat(body,false,[
    [-.559,.029,.044,.051,0],[-.542,.021,.111,.113,14],[-.503,.009,.174,.173,39],
    [-.461,.021,.198,.189,62],[-.412,.023,.216,.201,84],[-.33,.018,.225,.214,121],
    [-.235,-.003,.226,.231,159],[-.086,-.004,.215,.222,218],[.024,0,.21,.219,260],
    [.188,.022,.206,.225,330],[.323,.058,.211,.25,390],[.391,.083,.202,.26,424],
    [.431,.097,.188,.25,445],[.485,.122,.156,.224,471],[.525,.142,.118,.186,496],
    [.555,.168,.066,.121,512]
  ].map(([z,y,w,h,u])=>{
    if(index===0){
      // Keep the neck socket and paw stance. Lift the belly and spread the ribs laterally.
      const waist=1-T.MathUtils.smoothstep(Math.abs(z-.034),.04,.34);
      const neck=T.MathUtils.smoothstep(z,.18,.525);
      const rump=1-T.MathUtils.smoothstep(z,-.47,-.12);
      return [(z-.023*rump)*length,y*depth-.012*waist,
        w*girth*(1+.105*waist+.025*rump-.255*neck)*(1+.024*(1-neck)),
        h*depth*(1+.035*waist+.015*rump-.291*neck)*(1-.055*(1-neck)),u];
    }
    return [z*torsoLength,y*torsoDepth,w*girth,h*torsoDepth,u];
  }),markings(index,false),22);
  const throat=own?tabbyThroat(body.children[0].geometry.attributes.uv):null;
  const {head,eyes,lids,ears}=playerHead(body,index,torsoLength,torsoDepth,scale),legs=[];
  for(const front of [-1,1])for(const side of [-1,1]){
    const stance=index===0?(front<0?.129:.115):own&&front<0?.138:.121;
    const hip=joint(body,stance*side*girth,-.031,.333*front*torsoLength),paw=new Figure(hip);
    hip.scale.set(Math.sqrt(girth),(height-.031)/.619,length);
    let rows;
    if(own)rows=tabbyPaw(paw,front,side);
    else{
      const tint=index===2&&side===front?mark:fur;
      rows=legContour(paw,front,side,tint,index===2?white:sock,index===0||index===3?mark:tint,14,girth);
      roundToes(paw,rows);
    }
    finishBands(paw);
    legs.push({hip,sign:front*side,front,rows});
  }
  const tail=own?joint(body,0,.091,-.471):catTail(body,index);
  tail.position.z=(index===0?-.537:-.471)*torsoLength;
  if(index===0)tail.position.y=.129;
  tail.scale.setScalar(scale);
  if(own)shortTail(tail);softenCoat(root);
  function blink(time,listen=0,x=0,y=0){
    const open=T.MathUtils.smoothstep(Math.abs(time%5.39-2.38),.012,.14);
    lids((1+listen)*open-1,x,y,listen);
  }
  return {root,body,tail,head,eyes,lids,blink,ears,legs,throat,height,length:torsoLength,girth,bobtail:own,build:index};
}

// Leave the NPC contours, ankle, wrist pivots and ground plane alone.
// Roll the underside into a narrow contact patch and sweep the toe
// back into the sock. Keep the two central stations for the shoe rig.
function roundToes(paw,rows){
  const sizes=[[.035,.05],[.052,.071],[.0603,.0828],[.055,.075],[.047,.055]];
  for(const [j,[width,depth]] of sizes.entries()){
    const row=rows[j], [y,z,w,d]=row;
    for(let i=0;i<paw.xyz.length;i+=3){
      if(paw.xyz[i+1]!==y)continue;
      const v=(paw.xyz[i+2]-z)/d;
      paw.xyz[i]*=width/w;
      // Roll round the toe tip before rising into the instep. Leave
      // the middle of each section at its existing height.
      if(j===1)paw.xyz[i+1]+=.008*(v*v-.5);
      if(j===2)paw.xyz[i+1]+=.003*v;
      paw.xyz[i+2]=z+v*depth;
    }
    row[2]=width;row[3]=depth;
  }
}

// The sloping edges of the socks and bars belong to the leg mesh. Keep
// the entire foot, including its underside, in the same draw as the leg.
function tabbyPaw(paw,front,side){
  const fur=0x685444,bar=0x40332a,n=14;
  let last;
  const rows=[];
  function section(y,z,w,d,tint=white,slope=0,out=0,round=0){
    rows.push([y,z,w,d,tint,side*out,slope]);
    const ring=Array.from({length:n},(_,i)=>{
      const a=2*PI*i/n,u=cos(a),v=sin(a);
      return [w*u+side*out,y+slope*v+round*(v*v-.5),z+d*v];
    });
    if(last)paw.join(tint,last,ring);
    else{
      // Spread the underside across the rim. A fan rooted at a
      // single side left a dark, flat wedge at the outer toe.
      for(let a=0,b=n-1;a+1<b;a++,b--){
        paw.tri(white,ring[a],ring[a+1],ring[b]);
        if(a+2<b)paw.tri(white,ring[b],ring[a+1],ring[b-1]);
      }
    }
    last=ring;
  }
  section(-.615,.04,.037,.06);
  section(-.591,.04,.0549,.0846,white,0,0,.009);
  section(-.568,.033,.053,.081,white,.003);
  section(-.546,.013,.049,.059,white,.01);
  if(front<0){
    section(-.496,-.029,.042,.054);
    section(-.407,-.072,.044,.055);
    section(-.354,-.064,.05,.062,white,.025);
    section(-.318,-.043,.055,.072,fur,.017);
    section(-.273,-.001,.072,.092,bar,.01);
    section(-.217,.031,.09,.119,fur,-.005,.008);
    section(-.157,.041,.108,.147,bar,-.015,.019);
    section(-.074,.023,.124,.177,fur,0,.032);
    section(.024,-.003,.127,.176,fur,0,.028);
    section(.147,-.006,.08,.106,fur,0,-.018);
  }else{
    // The cat's left leg is striped to the wrist. Its right stocking
    // reaches a single dark elbow patch.
    const striped=side>0;
    section(-.508,.016,.046,.052,white,.012);
    section(-.414,.015,.045,.051,striped?fur:white,-.012);
    section(-.384,.014,.046,.053,striped?bar:white,-.021);
    section(-.331,.012,.05,.057,striped?fur:white,.003);
    section(-.294,.01,.053,.06,striped?bar:white,.016);
    section(-.242,.007,.058,.066,striped?fur:white,.009,.002);
    section(-.188,.006,.065,.072,bar,.023,.004);
    section(-.112,.005,.074,.086,fur,.018,.009);
    section(-.052,.004,.08,.094,fur,.006,.009);
    section(.054,.002,.074,.087,fur,0,-.014);
  }
  for(let i=1;i<n-1;i++)paw.tri(fur,last[0],last[i+1],last[i]);
  function pad(color,x,z,w,d){
    const edge=Array.from({length:8},(_,i)=>[x+w*cos(PI*i/4),-.614,z+d*sin(PI*i/4)]);
    for(let i=0;i<8;i++)paw.tri(color,[x,-.619,z],edge[i],edge[(i+1)%8]);
  }
  pad(0x3b3033,0,.024,.024,.023);
  for(const i of [-3,-1,1,3])pad(0xe39893,.0074*i,Math.abs(i)===1?.074:.059,.0068,.011);
  return rows;
}

function shortTail(tail){
  const tip=new Figure(tail);
  const n=14;
  let prev;
  for(const [y,z,r,x,tint] of [[0,0,.075,0,brown],[.061,-.051,.075,0,brown],
    [.112,-.089,.074,0,dark],[.157,-.106,.074,.008,0x5d4d41],
    [.208,-.113,.068,.013,0x302926],[.237,-.113,.054,.017,0x272222],
    [.256,-.114,.03,.02,0x272222]]){
    const ring=Array.from({length:n},(_,i)=>[x+r*cos(2*PI*i/n),y,z+r*sin(2*PI*i/n)]);
    if(prev)tip.join(tint,prev,ring);
    prev=ring;
  }
  for(let i=0;i<n;i++)tip.tri(0x272222,prev[i],[.021,.263,-.114],prev[(i+1)%n]);
  finishBands(tip);
}
