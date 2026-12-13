import * as T from '../vendor/three.module.min.js';
import { Figure } from './menagerie.js?v=31.4';
import { joint,coats,catTail } from './kittens.js?v=31.4';

const white=0xfff9ec, sable=0x81674e, brown=0x584335, dark=0x392c26;
const {PI,sin,cos}=Math;

// Draw one side of the coat. Fold the UVs at the spine and belly (or the
// nose and nape) so the markings meet exactly across the curved sections.
function coat(parent,upright,sections,paint){
  const canvas=document.createElement('canvas');
  canvas.width=upright?128:256;
  canvas.height=128;
  const ctx=canvas.getContext('2d');
  ctx.scale(.5,.5);
  const patch=(color,path)=>{
    ctx.fillStyle=color;
    ctx.fill(new Path2D(path));
  };
  paint(ctx,patch);

  const vertices=[],uv=[],faces=[],n=12;
  for(const [along,offset,width,radius,pixel] of sections){
    const base=vertices.length/3;
    for(let i=0;i<n;i++){
      const a=i*2*PI/n,x=width*sin(a),v=offset+radius*cos(a);
      if(upright)vertices.push(x,along,v);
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

function saddle(ctx,patch){
  const base=ctx.createLinearGradient(0,0,0,197);
  base.addColorStop(0,'#503e33');
  base.addColorStop(.55,'#7b6753');
  base.addColorStop(1,'#a48965');
  ctx.fillStyle=base;
  ctx.fillRect(0,0,512,256);
  patch('#3c3029','M0 0 H512 V15 Q397 10 283 22 T0 14Z');
  // The bars are longer over the shoulder and break up towards the hips.
  for(const [x,w,h,bend] of [[34,18,108,10],[72,25,154,-19],[115,24,137,-24],
    [159,15,100,-16],[196,23,165,-23],[246,18,146,-9],[287,14,111,-7],
    [322,24,167,9],[369,23,177,19],[417,18,143,26],[459,18,132,20]]){
    ctx.save();
    ctx.translate(x,0);
    ctx.transform(w/20,0,bend/h,h/160,0,0);
    patch('#4c3d33','M-10 0 H12 Q20 34 8 79 Q1 108 4 160 Q-13 139 -7 77 Q0 34 -10 0Z');
    ctx.restore();
  }
  patch('#574235','M130 73 Q164 116 139 166 Q145 118 130 73 M224 91 Q249 126 221 160 Q228 119 224 91 M291 120 Q314 143 299 170Z');
  patch('#fff9ec','M0 212 Q85 183 134 196 Q208 168 310 189 Q368 192 388 156 Q433 123 447 68 L473 50 L512 51 V256 H0Z');
}

function mask(ctx,patch){
  const base=ctx.createLinearGradient(0,0,0,196);
  base.addColorStop(0,'#524032');
  base.addColorStop(.65,'#a17d56');
  base.addColorStop(1,'#b89569');
  ctx.fillStyle=base;
  ctx.fillRect(0,0,256,256);
  patch('#473326','M0 0 H7 Q3 26 8 42 L3 68 L11 83 L18 49 L20 22 L17 0 H31 L26 29 Q21 49 23 61 L30 94 L17 68 L12 93 L0 78Z');
  patch('#473326','M47 0 H58 Q53 52 70 96 Q48 82 47 0 M80 0 H99 L103 71Z');
  patch('#493629','M145 0 H168 Q148 40 167 103 Q138 77 145 0 M193 0 H215 L206 123 Q185 56 193 0 M241 0 H256 V145 Q236 76 241 0');
  patch('#402d22','M48 122 Q89 120 147 93 Q114 130 48 134 M53 150 Q114 150 161 129 Q128 161 86 161Z');
  patch('#60402a','M49 174 Q121 202 159 159 Q139 216 49 174');
  patch('#fff9ec','M0 181 L18 171 Q30 187 48 192 L89 208 Q123 212 165 189 L218 256 H0Z');
}

// Shoulder height, torso length, girth, depth and head scale. The local
// hip height also drives the foot solver so low bellies don't sink paws.
const builds=[
  [.568,1.04,1.25,1.18,1.05],  // broad, short-legged ginger
  [.737,1.05,.94,.96,.97],    // tall tuxedo
  [.548,.84,.88,.87,.91],     // petite calico
  [.676,1.12,1.09,1.06,1],    // long silver tabby
  [.704,.97,.82,.89,.92],     // fine-boned Siamese
  [.65,1,1,1,1]
];
function markings(index,head){
  if(index===5)return head?mask:saddle;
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

function playerHead(body,index,length,depth,scale){
  const own=index===5,point=index===4;
  const [,fur,mark]=coats[index]??['',sable,brown];
  const head=joint(body,0,.362*depth,.485*length),face=new Figure(head);
  head.scale.setScalar(scale);
  const muzzle=point?0x937469:white,nose=own?0x9f7753:point?mark:index===1||index===2?white:fur;
  const iris=[0xaece89,0xe6b350,0xaac880,0x9ec794,0x8accec,0xd3c574][index];
  coat(head,true,[
    [-.183,.056,.074,.103,256],[-.155,.034,.143,.154,226],
    [-.08,.009,.201,.196,179],[.005,0,.226,.21,124],
    [.093,-.016,.209,.202,70],[.157,-.033,.161,.155,28],[.183,-.039,.085,.093,0]
  ],markings(index,true));
  const eyes=joint(head,0,.009),gaze=new Figure(eyes);
  for(const s of [-1,1]){
    const tip=[s*.209,.313,-.057],ear=[
      [s*.06,.13,.054],[s*.218,.094,.009],[s*.204,.093,-.106],[s*.079,.09,-.156]
    ];
    const earColor=index===2&&s<0?0x282536:index===1?fur:mark;
    for(let j=0;j<4;j++)face.tri(own&&j===0?sable:earColor,ear[j],ear[(j+1)%4],tip);
    // Inset the pink triangle along the rake of the ear.
    const inside=(u,v)=>ear[0].map((x,i)=>x*(1-u-v)+u*ear[1][i]+v*tip[i]+(i===2?.003:0));
    face.tri(0xcb947f,inside(.1,.12),inside(.8,.1),inside(.04,.825));
    // A shallow, angled eye with a coloured rim and a single catchlight.
    const point=(x,y,d)=>[s*(.095+x+.48*d),y+.12*x,.189-.48*x+d];
    const lid=(angle,r,d)=>point(r*cos(angle),r*sin(angle)*(.87-.17*Math.abs(cos(angle))),d);
    for(let i=0;i<20;i++){
      const a=i*PI/10,b=(i+1)*PI/10;
      gaze.tri(0x34271e,point(0,0,.005),lid(a,.047,.005),lid(b,.047,.005));
      gaze.tri(iris,point(0,0,.007),lid(a,.041,.007),lid(b,.041,.007));
    }
    const pupil=own?-.006:-.004;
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
  if(own)face.rod(white,[-.014,-.06,.254],[-.014,-.06,.256],.0046,.0046,8);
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
  coat(body,false,[
    [-.548,.028,.096,.092,0],[-.503,.006,.174,.173,39],[-.412,.002,.222,.222,84],
    [-.235,-.003,.226,.231,159],[.024,0,.209,.212,260],[.188,.022,.206,.224,330],
    [.323,.058,.211,.25,390],[.431,.097,.188,.264,445],[.509,.13,.133,.216,483],
    [.548,.152,.081,.151,512]
  ].map(([z,y,w,h,u])=>{
    const haunch=own?T.MathUtils.smoothstep(-z,.025,.36):0;
    return [z*length,y*depth,w*girth*(1+.11*haunch),h*depth*(1+.06*haunch),u];
  }),markings(index,false));
  const {head,eyes}=playerHead(body,index,length,depth,scale),legs=[];
  for(const front of [-1,1])for(const side of [-1,1]){
    const hip=joint(body,.121*side*girth,-.031,.333*front*length),paw=new Figure(hip);
    hip.scale.set(Math.sqrt(girth),(height-.031)/.619,length);
    // His right foreleg is white all the way up. The left has a low sock.
    const tabby=front>0&&side>0;
    const limb=front<0||tabby?sable:white,bar=front<0||tabby?0x4a3a2c:white;
    const bend=front<0?-.066:.026;
    if(!own){
      const coat=index===2&&side===front?mark:fur;
      const foot=index===2?white:sock;
      const stripe=index===0||index===3||index===4?mark:coat;
      paw.form(foot,0,0,0,[[-.59,.105,.135,.01],[-.488,.093,.103,bend],
        [-.38,.096,.109,bend,0,index===4?mark:coat],[-.323,.105,.12,bend*.53,0,stripe],
        [-.211,.124,.144,-bend*.65,0,coat],[-.075,.153,front<0?.24:.149,0,0,coat],
        [.05,.103,.124,0,-side*.024,coat]],.4,coat);
    }else paw.form(white,0,0,0,[[-.59,.105,.135,.01],[-.5,.093,.103,bend],
      [-.39,.092,.102,bend,0,tabby?limb:white],[-.342,.098,.111,bend*.56,0,tabby?bar:white],
      [-.282,.108,.126,0,0,limb],[-.23,.121,.137,-bend*.55,0,bar],
      [-.166,.142,.165,-bend*.61,0,limb],[-.119,.149,.181,-bend*.34,0,bar],
      [-.06,.153,front<0?.242:.158,0,0,limb],[.05,.103,.124,0,-side*.024,limb]
    ],.4,limb);
    paw.form(index===4?mark:white,0,0,.049,[[-.619,.108,.154],[-.602,.13,.178],
      [-.563,.126,.168],[-.538,.087,.103,-.027]],.44);
    paw.smooth=true; paw.finish();
    legs.push({hip,sign:front*side,front});
  }
  const tail=own?joint(body,0,.091,-.471):catTail(body,index);
  tail.position.z=-.471*length;
  tail.scale.setScalar(scale);
  if(own)shortTail(tail);
  return {root,body,tail,head,eyes,legs,height,length,girth};
}

function shortTail(tail){
  const tip=new Figure(tail);
  tip.form(brown,0,0,0,[
    [0,.148,.16],[.068,.151,.156,-.072],[.123,.144,.15,-.109,0,dark],
    [.171,.139,.139,-.13,.008,sable],[.219,.13,.126,-.14,.012,0x302623],
    [.249,.087,.091,-.139,.022,0x302623],[.259,.048,.055,-.135,.025,0x302623]
  ],.48,0x302623);
  tip.smooth=true;tip.finish();
}
