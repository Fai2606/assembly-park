import {softenCoat} from './coat.js?v=42.5';
import * as T from '../vendor/three.module.min.js';
import { Figure } from './menagerie.js?v=43.6';
import { joint,coats,catTail } from './kittens.js?v=42.5';

const white=0xfff9ec, sable=0x81674e, brown=0x584335, dark=0x392c26;
const {PI,sin,cos}=Math;

// Draw one side of the coat. Fold the UVs at the spine and belly (or the
// nose and nape) so the markings meet exactly across the curved sections.
function coat(parent,upright,sections,paint,n=12){
  const canvas=document.createElement('canvas');
  const resolution=paint===mask||paint===saddle?1:.5;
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
      if(upright)vertices.push(x,along,v+(i===0?bridge:0));
      else vertices.push(x,v,along);
      const arc=Math.min(i,n-i)*2/n;
      if(upright)uv.push(arc,1-pixel/256);
      else uv.push(pixel/512,1-arc);
      if(!base)continue;
      const p=base+i,q=base+(i+1)%n;
      if(upright)faces.push(p-n,q-n,p, p,q-n,q);
      else faces.push(p-n,p,q-n, p,q,q-n);
    }
  }
  const last=vertices.length/3-n;
  for(let i=1;i<n-1;i++){
    if(upright)faces.push(0,i+1,i,last,last+i,last+i+1);
    else faces.push(0,i,i+1,last,last+i+1,last+i);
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
  patch('#fff9ee','M0 210 Q75 195 113 199 C153 196 151 141 182 125 L179 153 Q185 178 234 181 Q284 182 323 185 Q361 187 398 172 L416 137 Q438 119 453 75 Q477 74 512 31 V256 H0Z');
}

function mask(ctx,patch){
  const base=ctx.createLinearGradient(0,0,0,195);
  base.addColorStop(0,'#524335');
  base.addColorStop(.52,'#87694b');
  base.addColorStop(.84,'#9b7755');
  base.addColorStop(1,'#b89975');
  ctx.fillStyle=base;
  ctx.fillRect(0,0,256,256);
  // Broken forehead M. The upper cheek stripe continues the outer eyelid.
  const ink='#3c3028';
  patch(ink,'M0 0 H8 L5 24 L7 54 L4 66 L0 57Z M5 45 L17 73 L15 89 L9 79Z M14 0 H29 L22 32 L21 52 L30 91 L19 75 L14 48 L17 19Z');
  patch('#4e3e32','M41 0 H54 L52 47 Q53 64 65 92 Q41 75 41 0 M77 0 H97 L117 74 Q88 53 77 0 M133 0 H172 Q148 28 163 97 Q131 60 133 0 M189 0 H210 L211 113 Q184 56 189 0 M234 0 H256 V150 Q230 87 234 0');
  patch(ink,'M46 115 Q68 116 94 98 L142 87 Q92 106 80 114 L68 119 L72 126 Q57 120 46 121Z');
  patch('#503a2a','M58 135 Q82 161 111 146 L152 126 Q122 160 91 161 Q69 155 58 135 M55 169 Q116 195 151 158 Q130 206 55 169');
  patch('#fff9ee','M0 172 L16 165 L41 184 Q72 198 96 200 L155 186 L200 256 H0Z');
}

// Shoulder height, torso length, girth, depth and head scale. The local
// hip height also drives the foot solver so low bellies don't sink paws.
const builds=[
  [.572,1.08,1.75,1.52,1.06],  // broad, short-legged ginger
  [.737,1.05,.94,.96,.97],    // tall tuxedo
  [.548,.84,.88,.87,.91],     // petite calico
  [.676,1.12,1.09,1.06,1],    // long silver tabby
  [.704,.97,.82,.89,.92],     // fine-boned Siamese
  [.652,1.105,1.24,1.145,.956] // short-tailed tabby
];
function markings(index,head){
  const [,fur,mark]=coats[index];
  const color=c=>'#'+c.toString(16).padStart(6,'0');
  return (ctx,patch)=>{
    ctx.fillStyle=color(fur);ctx.fillRect(0,0,512,256);
    const spot=color(mark),milk='#fff9e9';
    if(head){
      if(index===4)patch(spot,'M0 0 Q99 4 128 122 Q111 213 55 256 H0Z');
      else if(index===1)patch(milk,'M0 103 Q9 172 83 216 L110 256 H0Z');
      else if(index===2){
        patch(spot,'M10 0 H234 Q219 109 107 163 Q38 180 16 126Z');
        patch('#282536','M120 0 H256 V178 Q142 127 120 0Z');
      }else{
        patch(spot,'M0 0 H9 L4 55 L13 78 L21 0 H33 L22 67 L11 93 L0 79Z M45 0 H62 L66 100 Q44 53 45 0 M103 0 H124 L115 62Z M208 0 H242 L228 111Z');
        patch(spot,'M49 120 Q98 115 151 86 Q118 126 48 133 M53 152 Q115 143 159 124 Q120 165 53 163Z');
        patch(milk,'M0 177 Q51 180 95 233 L111 256 H0Z');
      }
    }else if(index===4){
      patch(spot,'M0 0 H12 Q53 51 0 109Z');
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

// Slide the lids over the iris. Keeping the texture tied to face coordinates
// lets the eyes open and blink without stretching the pupils or catchlights.
function tabbyEyes(eyes,profile){
  const canvas=document.createElement('canvas');
  canvas.width=384;canvas.height=160;
  const ctx=canvas.getContext('2d'),xyz=[],uv=[],indices=[];
  const cols=18,rows=9;
  const across=i=>(1-cos(i*PI/cols))/2;
  ctx.fillStyle='#2e2520';ctx.fillRect(0,0,384,160);
  const iris=ctx.createLinearGradient(0,22,0,143);
  iris.addColorStop(0,'#626442');
  iris.addColorStop(.55,'#a9b575');
  iris.addColorStop(1,'#d6d49b');
  for(const s of [-1,1]){
    const offset=s===1?192:0;
    const oval=(color,x,y,w,h)=>{
      ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(offset+x,y,w,h,0,0,2*PI);ctx.fill();
    };
    oval('#534f35',96,78,84,76);
    oval(iris,96,77,79,72);
    oval('#1d1b18',93,79,44,54);
    oval('#302e28',93,60,40,28);
    oval('#fff9e9',91-s*18,55,7.5,7.7);
    const start=xyz.length/3;
    for(let i=0;i<=cols;i++)for(let j=0;j<rows;j++){
      const u=across(i),k=start+i*rows+j;
      xyz.push(s*(.041+.092*u),0,0);
      // The outer two strips sample a solid sliver of dark brown.
      uv.push((offset+(j<2||j>6?2:10+172*u))/384,.5);
      if(!i||!j||j===2||j===7)continue;
      if(s>0)indices.push(k-rows-1,k-rows,k-1, k-1,k-rows,k);
      else indices.push(k-rows-1,k-1,k-rows, k-1,k,k-rows);
    }
  }
  function opening(lift){
    const out=[];
    for(let i=0;i<=cols;i++){
      // Rounded at rest, with just a little more clearance when looking up.
      const u=across(i),arch=4*u*(1-u),corner=.004+.016*u;
      const upper=corner+(.039+.004*lift)*arch**.54*(.94+.12*u);
      const lower=corner-.035*arch**.5*(.95+.1*u);
      const blink=corner-.006*arch,edge=.0012+.0032*arch;
      for(let j=0;j<rows;j++){
        const v=T.MathUtils.clamp((j-2)/4,0,1);
        const y=(lift<0?blink:T.MathUtils.lerp(upper,lower,v))+(j===0?edge:j===8?-.62*edge:0);
        const row=profile.findIndex(a=>a[0]>y),lo=profile[row-1],hi=profile[row];
        const t=(y-lo[0])/(hi[0]-lo[0]),mix=k=>T.MathUtils.lerp(lo[k],hi[k],t);
        const x=.041+.092*u,z=mix(1)+mix(3)*Math.sqrt(1-(x/mix(2))**2);
        out.push([y-.009,z+.0015+.005*arch*(1-(v*2-1)**2)]);
      }
    }
    return out;
  }
  const shut=opening(-1),rest=opening(0),alert=opening(1);
  const geo=new T.BufferGeometry(),position=new T.Float32BufferAttribute(xyz,3),tex=new T.Float32BufferAttribute(uv,2);
  geo.setAttribute('position',position);geo.setAttribute('uv',tex);geo.setIndex(indices);
  let last;
  function lids(amount){
    if(last===amount)return;
    last=amount;
    const target=amount<0?shut:alert,t=Math.abs(amount);
    for(let i=0;i<position.count;i++){
      const k=i%rest.length,a=rest[k],b=target[k],y=T.MathUtils.lerp(a[0],b[0],t);
      position.setY(i,y);position.setZ(i,T.MathUtils.lerp(a[1],b[1],t));
      tex.setY(i,.5+(y-.006)*10.5);
    }
    position.needsUpdate=tex.needsUpdate=true;
  }
  lids(0);geo.computeVertexNormals();
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  eyes.add(new T.Mesh(geo,new T.MeshLambertMaterial({map})));
  return lids;
}
function tabbyFace(face){
  for(const s of [-1,1]){
    // The rolled outer edge cups a recessed, warm grey inner ear.
    const edge=[[.068,.149,.047],[.092,.205,.022],[.148,.287,-.004],
      [.192,.337,-.028],[.21,.344,-.04],[.222,.324,-.05],[.233,.239,-.051],
      [.224,.152,-.026],[.20,.072,.012],[.141,.09,.063]];
    const loop=(scale,d)=>edge.map(([x,y,z])=>[
      s*(.164+scale*(x-.166)+.024*(y-.1)),.187+scale*(y-.188),z+d+(s<0?.01:0)
    ]);
    const rim=loop(1,0),roll=loop(.85,.009),lip=loop(.71,.002),bowl=loop(.57,-.022);
    face.join(0x44372d,rim,roll);face.join(0x9a775a,roll,lip);face.join(0xca9f8c,lip,bowl);
    for(let j=0;j<edge.length;j++){
      const k=(j+1)%edge.length;
      face.tri(j>5?0x976e61:0xbc9282,bowl[j],bowl[k],[s*.167,.156,-.062]);
      face.tri(j<5?0x44362e:0x675445,rim[k],rim[j],[s*.148,.145,-.131]);
    }
    const pad=s<0?.005:0;
    face.plumage(white,[[.157,-.1,.061,.049,s*.045],[.205,-.098,.055,.042+pad,s*.043],
      [.232,-.098,.043,.035+pad,s*.038],[.246,-.099,.021,.022,s*.035]],false,10);
    for(let i=0;i<4;i++){
      const root=[s*(.055+.008*(i%2)),-.085-.009*i,.242-.005*(i%2)];
      const mid=[s*(.17-.013*i),-.072-.019*i,.23-.006*i];
      face.rod(0xe2d4bf,root,mid,.00155,.00118,5);
      face.rod(white,mid,[s*(.353-.028*i),-.067-.055*i,.13-.011*i],.00118,.0004,5);
    }
    face.rod(0x624537,[0,-.111,.245],[s*.022,-.12,.24],.002,.00142);
    face.rod(0x624537,[s*.022,-.12,.24],[s*.049,-.124,.224],.00142,.0008);
  }
  face.plumage(white,[[.139,-.135,.077,.043],[.198,-.136,.061,.034],[.223,-.136,.04,.024]],false,10);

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

function playerHead(body,index,length,depth,scale){
  const own=index===5,point=index===4;
  const [,fur,mark]=coats[index]??['',sable,brown];
  const head=joint(body,0,.362*depth,.485*length),face=new Figure(head);
  head.scale.setScalar(scale);
  const eyes=joint(head,0,.009);
  if(own){
    head.position.z+=.033;
    const profile=[[-.178,.055,.072,.099,256],[-.145,.04,.137,.147,223],
      [-.093,.016,.198,.186,189,.022],[-.053,.006,.222,.196,162,.035],
      [-.027,.002,.229,.202,145],[.012,0,.224,.208,119],
      [.085,-.015,.206,.201,72],[.149,-.028,.156,.161,31],[.179,-.039,.078,.098,0]];
    coat(head,true,profile,mask,24);
    const lids=tabbyEyes(eyes,profile);
    tabbyFace(face);face.finish();
    return {head,eyes,lids};
  }
  const muzzle=point?0x937469:white,nose=point?mark:index===1||index===2?white:fur;
  const iris=[0xaece89,0xe6b350,0xaac880,0x9ec794,0x8accec][index];
  coat(head,true,[
    [-.183,.056,.074,.103,256],[-.155,.034,.143,.154,226],
    [-.08,.009,.201,.196,179],[.005,0,.226,.21,124],
    [.093,-.016,.209,.202,70],[.157,-.033,.161,.155,28],[.183,-.039,.085,.093,0]
  ],markings(index,true));
  const gaze=new Figure(eyes);
  for(const s of [-1,1]){
    const tip=[s*.209,.313,-.057],ear=[
      [s*.06,.13,.054],[s*.218,.094,.009],[s*.204,.093,-.106],[s*.079,.09,-.156]
    ];
    const earColor=index===2&&s<0?0x282536:index===1?fur:mark;
    for(let j=0;j<4;j++)face.tri(earColor,ear[j],ear[(j+1)%4],tip);
    // Inset the pink triangle along the rake of the ear.
    const inside=(u,v)=>ear[0].map((x,i)=>x*(1-u-v)+u*ear[1][i]+v*tip[i]+(i===2?.003:0));
    face.tri(0xcb947f,inside(.1,.12),inside(.8,.1),inside(.04,.825));
    // A shallow, angled eye with a coloured rim and a single catchlight.
    const point=(x,y,d)=>[s*(.095+x+.48*d),y+.12*x,.189-.48*x+d];
    const lid=(angle,r,d)=>
      point(r*cos(angle),r*sin(angle)*(.87-.17*Math.abs(cos(angle))),d);
    for(let i=0;i<20;i++){
      const a=i*PI/10,b=(i+1)*PI/10;
      gaze.tri(0x34271e,point(0,0,.005),lid(a,.047,.005),lid(b,.047,.005));
      gaze.tri(iris,point(0,0,.007),lid(a,.041,.007),lid(b,.041,.007));
    }
    const pupil=-.004;
    gaze.rod(0x211e1a,point(pupil,.004,.007),point(pupil,.004,.01),.03,.03,16);
    gaze.rod(white,point(pupil-s*.01,.018,.01),point(pupil-s*.01,.018,.011),.006,.006);
    face.plumage(muzzle,[[.144,-.096,.06,.052,s*.049],[.212,-.1,.059,.046,s*.044],
      [.244,-.1,.036,.034,s*.035],[.249,-.1,.012,.017,s*.03]],false,10);
    face.tri(nose,[s*.039,-.051,.251],[s*.051,-.01,.187],[0,-.051,.251]);
    face.tri(nose,[s*.039,-.051,.251],[s*.051,-.01,.187],[s*.034,-.068,.201]);
    for(let i=-1;i<=1;i++){
      face.rod(white,[s*.06,-.103+i*.012,.236],[s*(.311-.021*i*i),-.111+.058*i,.156],.0036,.0008,5);
    }
  }
  face.tri(nose,[-.051,-.01,.187],[.051,-.01,.187],[0,-.051,.251]);
  face.tri(dark,[-.039,-.051,.251],[.039,-.051,.251],[0,-.093,.253]);
  face.tri(0xd48d7d,[-.029,-.054,.254],[.029,-.054,.254],[0,-.081,.255]);
  face.rod(dark,[0,-.088,.253],[0,-.116,.248],.003,.002);
  face.finish();gaze.finish();
  return {head,eyes};
}

// All six use the same contours and joints. The one-off coat keeps the
// asymmetrical socks and short tail from the reference photographs.
export function playableCat(parent,index){
  const [height,length,girth,depth,scale]=builds[index];
  const own=index===5;
  const [name,fur,mark,sock]=coats[index]??['Short-tailed tabby',sable,brown,white];
  const root=joint(parent),body=joint(root,0,height,0);
  root.name=name;
  const torsoLength=own?length*1.1:length,torsoDepth=own?depth*1.1:depth;
  // The short tail and the paws keep their joint positions. Give the
  // tabby a level back, a lower belly between the legs and a narrower bib.
  if(own){
    const outline=[
      // station, half width, back, belly, coat coordinate
      [-.548,.096,.115,-.065,0],[-.503,.187,.186,-.177,39],
      [-.411,.238,.246,-.254,84],[-.274,.248,.257,-.268,144],
      [-.129,.239,.251,-.294,197],[.011,.233,.246,-.28,256],
      [.174,.218,.263,-.229,326],[.314,.204,.303,-.199,389],
      [.433,.175,.357,-.157,445],[.513,.129,.371,-.091,483],
      [.565,.105,.354,-.029,501],[.59,.068,.293,.06,512]
    ];
    coat(body,false,outline.map(([z,w,top,bottom,u])=>[
      z*torsoLength,(top+bottom)*torsoDepth/2,w*girth,(top-bottom)*torsoDepth/2,u
    ]),saddle,16);
  }else coat(body,false,[
    [-.548,.028,.096,.092,0],[-.503,.006,.174,.173,39],[-.412,.002,.222,.222,84],
    [-.235,-.003,.226,.231,159],[.024,0,.209,.212,260],[.188,.022,.206,.224,330],
    [.323,.058,.211,.25,390],[.431,.097,.188,.264,445],[.509,.13,.133,.216,483],
    [.548,.152,.081,.151,512]
  ].map(([z,y,w,h,u])=>{
    if(index===0){
      // Carry the weight through the belly and ribs. Taper at the
      // shoulders and bring the hind contour in over the paws.
      const waist=1-T.MathUtils.smoothstep(Math.abs(z-.034),.04,.34);
      const neck=T.MathUtils.smoothstep(z,.18,.525);
      const rump=1-T.MathUtils.smoothstep(z,-.47,-.12);
      return [(z-.023*rump)*length,y*depth-.044*waist,
        w*girth*(1+.105*waist+.025*rump-.255*neck),
        h*depth*(1+.114*waist+.035*rump-.291*neck),u];
    }
    return [z*torsoLength,y*torsoDepth,w*girth,h*torsoDepth,u];
  }),markings(index,false));
  const {head,eyes,lids}=playerHead(body,index,torsoLength,torsoDepth,scale),legs=[];
  for(const front of [-1,1])for(const side of [-1,1]){
    const stance=index===0?(front<0?.129:.115):own&&front<0?.138:.121;
    const hip=joint(body,stance*side*girth,-.031,.333*front*torsoLength),paw=new Figure(hip);
    hip.scale.set(Math.sqrt(girth),(height-.031)/.619,length);
    if(own)tabbyPaw(paw,front,side);
    else{
      const bend=front<0?-.066:.026;
      const coat=index===2&&side===front?mark:fur;
      const foot=index===2?white:sock;
      const stripe=index===0||index===3||index===4?mark:coat;
      paw.form(foot,0,0,0,[[-.59,.105,.135,.01],[-.488,.093,.103,bend],
        [-.38,.096,.109,bend,0,index===4?mark:coat],[-.323,.105,.12,bend*.53,0,stripe],
        [-.211,.124,.144,-bend*.65,0,coat],[-.075,.153,front<0?.24:.149,0,0,coat],
        [.05,.103,.124,0,-side*.024,coat]],.4,coat);
      paw.form(index===4?mark:white,0,0,.049,[[-.619,.108,.154],[-.602,.13,.178],
        [-.563,.126,.168],[-.538,.087,.103,-.027]],.44);
    }
    paw.smooth=true; paw.finish();
    legs.push({hip,sign:front*side,front});
  }
  const tail=own?joint(body,0,.091,-.471):catTail(body,index);
  tail.position.z=(index===0?-.537:-.471)*torsoLength;
  if(index===0)tail.position.y=.129;
  tail.scale.setScalar(scale);
  if(own)shortTail(tail);softenCoat(root);
  return {root,body,tail,head,eyes,lids,legs,height,length:torsoLength,girth};
}

// The sloping edges of the socks and bars belong to the leg mesh. Keep
// the entire foot, including its underside, in the same draw as the leg.
function tabbyPaw(paw,front,side){
  const fur=0x685444,bar=0x40332a;
  let last;
  function section(y,z,w,d,tint=white,slope=0){
    const ring=Array.from({length:10},(_,i)=>{
      const a=2*PI*i/10,u=cos(a),v=sin(a);
      return [w*u,y+slope*v,z+d*v];
    });
    if(last)paw.join(tint,last,ring);
    else for(let i=1;i<9;i++)paw.tri(white,ring[0],ring[i],ring[i+1]);
    last=ring;
  }
  section(-.615,.04,.053,.083);
  section(-.591,.04,.061,.094);
  section(-.564,.033,.059,.085);
  section(-.546,.013,.052,.065,white,.01);
  if(front<0){
    section(-.496,-.029,.042,.054);
    section(-.407,-.072,.044,.055);
    section(-.354,-.064,.05,.062,white,.025);
    section(-.318,-.043,.055,.072,fur,.017);
    section(-.273,-.004,.068,.089,bar,.01);
    section(-.217,.023,.077,.11,fur,-.005);
    section(-.157,.023,.083,.128,bar,-.015);
    section(-.087,.008,.085,.141,fur);
    section(.048,0,.078,.107,fur);
  }else{
    // The cat's left leg is striped to the wrist. Its right stocking
    // reaches a single dark elbow patch.
    const striped=side>0;
    section(-.508,.016,.046,.052,white,.012);
    section(-.414,.024,.043,.05,striped?fur:white,-.012);
    section(-.384,.022,.046,.053,striped?bar:white,-.021);
    section(-.331,.014,.05,.06,striped?fur:white,.003);
    section(-.294,.002,.052,.065,striped?bar:white,.016);
    section(-.242,-.014,.059,.074,striped?fur:white,.009);
    section(-.188,-.023,.068,.084,bar,.023);
    section(-.112,-.017,.072,.082,fur,.018);
    section(-.068,-.012,.072,.077,bar,-.003);
    section(.05,.003,.062,.068,fur);
  }
  for(let i=1;i<9;i++)paw.tri(fur,last[0],last[i+1],last[i]);
  function pad(color,x,z,w,d){
    const edge=Array.from({length:8},(_,i)=>[x+w*cos(PI*i/4),-.616,z+d*sin(PI*i/4)]);
    for(let i=0;i<8;i++)paw.tri(color,[x,-.619,z],edge[i],edge[(i+1)%8]);
  }
  pad(0x3b3033,0,.022,.03,.033);
  for(const i of [-3,-1,1,3])pad(0xe39893,.011*i,Math.abs(i)===1?.096:.078,.009,.014);
}

function shortTail(tail){
  const tip=new Figure(tail);
  tip.form(brown,0,0,0,[
    [0,.15,.166],[.061,.15,.164,-.051],[.112,.149,.153,-.089,0,dark],
    [.157,.148,.144,-.106,.008,0x5d4d41],[.208,.137,.135,-.113,.013,0x302926],
    [.245,.094,.096,-.113,.018,0x272222],[.261,.04,.041,-.114,.021,0x272222]
  ],.44,0x272222);
  tip.smooth=true;tip.finish();
}
