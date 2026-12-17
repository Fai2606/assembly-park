import {softenCoat} from './coat.js?v=42.5';
import * as T from '../vendor/three.module.min.js';
import { Figure } from './menagerie.js?v=54';

const {lerp}=T.MathUtils;
const {sin,cos,PI}=Math;
const white=0xfff9e9, black=0x282536, pink=0xdd8577;
export const coats=[
  ['Ginger tabby',0xb59979,0x6e4b37,white],
  ['Tuxedo',black,0x403c50,white],
  ['Calico',white,0x96694c,black],
  ['Silver tabby',0x96a3af,0x4c5368,white]
];

// The model and the shop portraits share their inks. Pupil and inset
// are fractions of the white disc's radius. Only the bobtail looks inward.
export const catEye={white:0xfff5e6,black:0x12100f,radius:.039,pupil:.77,inset:.14};

export function joint(parent,x=0,y=0,z=0){
  const g=new T.Group();
  g.position.set(x,y,z);parent.add(g);return g;
}
// A stripe needs separate colour vertices, but the underlying leg or
// tail is continuous. Blend the normals of the two sides at each seam.
export function finishBands(f){
  f.smooth=true;
  f.finish();
  const {position:p,normal:n}=f.parent.children.at(-1).geometry.attributes;
  const seen=new Map(),a=new T.Vector3(),b=new T.Vector3();
  for(let i=0;i<p.count;i++){
    const key=p.getX(i)+','+p.getY(i)+','+p.getZ(i);
    const j=seen.get(key);
    if(j===undefined){seen.set(key,i);continue;}
    a.fromBufferAttribute(n,i).add(b.fromBufferAttribute(n,j)).normalize();
    n.setXYZ(i,a.x,a.y,a.z);n.setXYZ(j,a.x,a.y,a.z);
  }
}

// Join the toes, wrist / hock and shoulder / haunch in a single curved
// outline. The flat underside still sits at the walking rig's contact height.
export function legContour(paw,front,side,coat,sock,stripe,n,girth=1){
  const rear=front<0;
  // Carry the quadriceps outside the rib cage while the hock and the
  // pads remain on their old tracks. Wider cats need a little more room.
  const hip=side*(.021+.035*(girth-1));
  const rows=[
    [-.619,.048,.052,.075,sock],[-.608,.047,.063,.089,sock],
    [-.585,.045,.067,.092,sock],[-.56,.033,.061,.079,sock],
    [-.54,.014,.052,.061,sock],[-.492,rear?-.03:.017,.044,.05,sock],
    [-.411,rear?-.067:.015,rear?.043:.045,.05,coat],[-.38,rear?-.067:.014,.047,.055,coat],
    [-.326,rear?-.045:.012,.052,rear?.063:.058,stripe],[-.26,rear?.005:.008,rear?.068:.058,rear?.097:.065,coat],
    [-.185,rear?.041:.005,rear?.094:.066,rear?.133:.074,coat,rear?hip*.52:side*.006],
    [-.096,rear?.029:.002,rear?.117:.078,rear?.166:.089,coat,rear?hip:side*.01],
    [rear?.009:-.017,0,rear?.121:.076,rear?.167:.089,coat,rear?hip*.91:-side*.006],
    [rear?.126:.071,0,rear?.072:.062,rear?.106:.07,coat,-side*.033]
  ];
  let prev;
  for(const [y,z,w,d,tint,x=0] of rows){
    const ring=Array.from({length:n},(_,i)=>[x+w*cos(2*PI*i/n),y,z+d*sin(2*PI*i/n)]);
    if(prev)paw.join(tint,prev,ring);
    else for(let i=0;i<n;i++)paw.tri(sock,[x,y,z],ring[i],ring[(i+1)%n]);
    prev=ring;
  }
  for(let i=1;i<n-1;i++)paw.tri(coat,prev[0],prev[i+1],prev[i]);
  return rows;
}

export function catEar(face,s,ear){
  // Bury both ends of the root in the crown. The pink bowl and its
  // border share an edge, even from the side as the carriage banks.
  const pt=(x,y,z)=>[s*x,y,z];
  const rim=[pt(.044,.105,.081),pt(.146,.256,.009),pt(.19,.308,-.016),
    pt(.204,.291,-.021),pt(.209,.156,-.006),pt(.175,.034,.021)];
  const back=[pt(.054,.083,-.112),pt(.14,.246,-.053),pt(.185,.3,-.04),
    pt(.2,.28,-.054),pt(.199,.152,-.091),pt(.151,.033,-.098)];
  const bowl=[pt(.095,.148,.062),pt(.151,.227,.029),pt(.18,.26,.004),
    pt(.184,.248,0),pt(.18,.162,.015),pt(.163,.111,.033)];
  face.join(ear,back,rim);face.join(ear,rim,bowl);
  for(let i=0;i<rim.length;i++){
    const j=(i+1)%rim.length;
    face.tri(ear,back[i],back[j],pt(.141,.172,-.107));
    face.tri(pink,bowl[j],bowl[i],pt(.153,.181,.019));
  }
}

// Compact faces for the divers, stage performers and coaster riders. Local +Z is forward.
export function catHead(body,index,y,z){
  const [,fur,mark]=coats[index];
  const tabby=index===0||index===3,patch=index===2;
  const head=joint(body,0,y,z),face=new Figure(head);
  const eyes=joint(head,0,.014,.195),pupils=new Figure(eyes);
  const profile=[
    [-.226,.014,.067,.073],[-.19,.013,.139,.126],[-.147,.01,.184,.15],
    [-.086,.006,.215,.173],[-.022,0,.226,.181],[.042,-.005,.221,.176],
    [.102,-.012,.201,.157],[.156,-.022,.166,.13],[.186,-.031,.119,.095],
    [.201,-.04,.055,.055]
  ];
  face.plumage(fur,profile,false,16);
  for(const s of [-1,1]){
    const ear=patch?(s<0?black:mark):tabby?mark:fur;
    catEar(face,s,ear);
    // A continuous rim and centre follow the cheek, including under goggles.
    const ring=r=>Array.from({length:16},(_,i)=>{
      const x=r*cos(i*PI/8),y=r*sin(i*PI/8);
      return [s*(.101+x),y,-.002-.48*x-.21*y-2.1*r*r];
    });
    const pupil=ring(catEye.radius*catEye.pupil);
    // Slightly shade the white ring where the compact calico has white fur.
    pupils.join(patch?0xdccfc0:catEye.white,ring(catEye.radius),pupil);
    for(let i=0;i<pupil.length;i++)
      pupils.tri(catEye.black,[s*.101,0,-.002],pupil[(i+1)%pupil.length],pupil[i]);
    face.plumage(white,[[.143,-.075,.051,.042,s*.049],
      [.206,-.079,.056,.045,s*.047],[.236,-.083,.029,.024,s*.036]],false,10);
    for(const y of [-.06,-.092])face.rod(0xf9e7cb,[s*.078,y,.221],[s*.299,y*1.63,.18],.006,.002);
  }
  face.tri(pink,[-.039,-.047,.241],[.039,-.047,.241],[0,-.082,.244]);
  if(tabby)for(const s of [-1,0,1]){
    // Trace the skull rings, with a tapered last stroke above the eyes.
    let last;
    for(let i=3;i<=7;i++){
      const [z,y,w,h]=profile[i];
      const edge=side=>{
        const x=s*.049+side*(i===7?.002:.017);
        return [x,y+h*Math.sqrt(1-(x/w)**2)+.003,z];
      };
      const row=[edge(-1),edge(1)];
      if(last){
        face.tri(mark,last[0],row[0],row[1]);
        face.tri(mark,last[0],row[1],last[1]);
      }
      last=row;
    }
  }
  face.finish();pupils.finish();
  return {head,eyes};
}

// Sweep cross sections perpendicular to the curl. A hemispherical cap
// keeps the end round even when viewed head-on from the chase camera.
export function catTail(body,index){
  const [,fur,mark]=coats[index];
  const tail=joint(body,0,.101,-.47),f=new Figure(tail);
  const path=new T.CatmullRomCurve3([[0,0,0],[0,.176,-.165],[.018,.5,-.221],
    [.063,.73,-.224],[.14,.88,-.2],[.245,.948,-.169]].map(v=>new T.Vector3(...v)));
  const frames=path.computeFrenetFrames(16,false),n=14;
  const base=index===2?black:fur,tip=white;
  const band=[base,base,base,base,mark,mark,base,base,base,mark,mark,base,base,mark,mark,tip,tip];
  let previous;
  function ring(i,r,extra,tint){
    const center=path.getPointAt(i/16).addScaledVector(frames.tangents[i],extra);
    const next=Array.from({length:n},(_,j)=>{
      const a=j*2*PI/n;
      return center.clone().addScaledVector(frames.normals[i],r*cos(a))
        .addScaledVector(frames.binormals[i],-r*sin(a)).toArray();
    });
    if(previous)f.join(tint,previous,next);
    previous=next;
  }
  for(let i=0;i<=16;i++)ring(i,.073-.019*i/16,0,band[i]);
  for(const a of [PI/6,PI/3])ring(16,.054*cos(a),.054*sin(a),tip);
  const end=path.getPointAt(1).addScaledVector(frames.tangents[16],.054).toArray();
  for(let j=0;j<n;j++)f.tri(tip,previous[j],end,previous[(j+1)%n]);
  finishBands(f);
  return tail;
}

export function kitten(parent,index){
  const [name,fur,mark,sock]=coats[index];
  const tabby=index===0||index===3,patch=index===2;
  const root=joint(parent),body=joint(root,0,.65,0);
  root.name=name;
  const rump=patch?black:fur;
  const ribs=new Figure(body);
  const profile=[[-.54,-.09,.14,.3],[-.42,-.21,.218,.445],[-.23,-.235,.23,.43],
    [.12,-.195,.205,.38],[.334,-.193,.264,.408],[.494,-.085,.322,.33]];
  const colors=tabby?[fur,fur,mark,fur,mark,fur]:patch?[white,black,white,mark,white,white]:[];
  const back=profile.map(([z,lo,hi,w],i)=>[z,lo,hi,w,colors[i]??fur]);
  // Insert narrow bands around the flanks, following the same cross sections.
  if(tabby)for(const i of [4,2]){
    const a=profile[i-1],b=profile[i];
    back.splice(i,0,[...a.map((v,k)=>lerp(v,b[k],.68)),fur]);
  }
  let prev;
  for(const [z,lo,hi,w,tint] of back){
    const row=Array.from({length:12},(_,i)=>[w*.5*cos(i*PI/6),(lo+hi-(hi-lo)*sin(i*PI/6))*.5,z]);
    if(prev)ribs.join(tint,prev,row);
    else for(let i=1;i<11;i++)ribs.tri(rump,row[0],row[i],row[i+1]);
    prev=row;
  }
  for(let i=1;i<11;i++)ribs.tri(fur,prev[0],prev[i+1],prev[i]);
  ribs.plumage(fur,[[.029,.36,.18,.155],[.27,.431,.155,.15],[.38,.478,.135,.13]],true);
  finishBands(ribs);
  const {head,eyes}=catHead(body,index,.362,.485);
  const legs=[];
  for(const front of [-1,1])for(const side of [-1,1]){
    const hip=joint(body,.121*side,-.031,.333*front);
    const paw=new Figure(hip),coat=patch&&side===front?mark:fur;
    legContour(paw,front,side,coat,sock,coat,9);
    finishBands(paw);legs.push({hip,sign:front*side,front});
  }
  const tail=catTail(body,index);
  softenCoat(root);
  return {root,body,tail,head,eyes,legs};
}

// The cars face -Z. Keep hips and paws fixed to the seat and safety bar
// while the passengers look around independently on bends and drops.
export function seatCats(cart,left,right){
  const riders=[left,right].map((index,i)=>{
    const [name,fur,mark,sock]=coats[index];
    const side=i?1:-1;
    const seat=joint(cart,side*.384);
    seat.name=name+' passenger';
    seat.rotation.y=PI;
    const cat=new Figure(seat);
    cat.plumage(fur,[[1.16,-.112,.23,.225],[1.31,-.122,.27,.262],
      [1.46,-.104,.25,.254],[1.61,-.06,.223,.232],[1.76,.012,.235,.221],
      [1.86,.034,.22,.198],[2.009,.046,.175,.17]],true,14);
    if(index===2)cat.plumage(mark,[[1.39,-.143,.25,.241],[1.52,-.118,.246,.237],
      [1.61,-.078,.204,.206]],true,12);
    for(const s of [-1,1]){
      const x=.197*s;
      cat.plumage(index===2?black:fur,[[1.217,-.05,.078,.159,x],
        [1.31,-.04,.112,.207,x],[1.421,-.04,.119,.219,x],[1.527,-.063,.087,.177,x],
        [1.57,-.08,.042,.102,x]],true,10);
      cat.rod(index===2&&s>0?mark:fur,[s*.15,1.743,.071],[s*.159,1.702,.418],.11,.086,10);
      cat.plumage(sock,[[.334,1.702,.069,.073,s*.159],[.421,1.684,.095,.088,s*.159],
        [.486,1.67,.093,.078,s*.159],[.548,1.671,.068,.058,s*.159],
        [.565,1.67,.038,.034,s*.159]],false,10);
    }
    if(index===1)cat.plumage(white,[[1.62,.24,.045,.047],[1.82,.2,.109,.064],[1.98,.178,.069,.054]],true);
    cat.finish();
    const {head,eyes}=catHead(seat,index,2.117,.122);
    head.scale.setScalar(1.08);softenCoat(seat);
    const phase=1.74*index+.52*side;
    return t=>{
      head.position.y=2.117+.015*sin(4.7*t+phase);
      head.rotation.set(-.086+.049*sin(2.8*t+phase),.145*sin(1.31*t+phase)+side*.049,.069*cos(2*t+phase));
      const blink=(t+phase+5)%(3.5+index*.37);
      eyes.scale.y=T.MathUtils.smoothstep(Math.abs(blink-.085),0,.078)*.94+.06;
    };
  });
  return t=>{for(const look of riders)look(t);};
}
