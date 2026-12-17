import * as T from '../vendor/three.module.min.js';
import {Figure,group,finish,oval,drum,panel,sides,cream,navy,nickel,PI,sin,cos} from './works.js?v=54';
import {silver} from './silver.js?v=45';
import {aperture} from './passage.js?v=45';

const jade=0x126466,night=0x0c353c,port=0x661932,ruby=0xba3041,
  gold=0xe6ab54,bronze=0x985333,honey=0xffda88,milk=0xffecc7;
const quad=(m,c,a,b,d,e)=>{m.tri(c,a,b,d);m.tri(c,a,d,e);};

// The silver is still a single shared reflection. The scalloped window
// and its liner are built into the sliding panel, on both faces.
function door(m,l,side,dir){
  const p=(x,y,z)=>[x*side,y,z*dir];
  for(const x of [0,7.08])quad(m,night,p(x,.01,.18),p(x,10.68,.18),p(x,10.68,.245),p(x,.01,.245));
  const border=(x,y,z,w,h,d,c)=>m.box(c,...p(x,y,z),w,h,d);
  const stud=(x,y,z,d,r,c)=>m.rod(c,p(x,y,z),p(x,y,d),r,r,r>.25?10:8);
  const edge=[
    [1.36,.73],[1.24,1.16],[.98,1.52],[.98,5.44],
    [1.03,5.93],[1.18,6.36],[1.44,6.72],[1.8,6.99],[2.27,7.16],
    [2.88,7.25],[3.37,7.34],[3.62,7.48]
  ];
  const shape=edge.concat(edge.slice(0,-1).reverse().map(([x,y])=>[7.24-x,y]));
  // Project to the stile, lintel and kickboard. Adjacent bands share
  // edges exactly, including the bevel leading down to the glass.
  const section=(z,k)=>shape.map(([x,y])=>p(3.62+(x-3.62)*k,4+(y-4)*k,z));
  const frame=shape.map(([x,y],j)=>{
    const end=Math.min(j,shape.length-1-j);
    const outer=end>5?x:j<=5?0:7.08;
    return p(outer,end===0?.01:end<5?y:10.68,.245);
  });
  const band=(c,a,b)=>{for(let j=1;j<a.length;j++)quad(m,c,a[j-1],a[j],b[j],b[j-1]);};
  let a=frame;
  for(const [k,z,c] of [[1.069,.245,night],[1.059,.266,gold],[1.019,.266,bronze],
    [1,.31,honey],[.957,.31,gold],[.94,.281,bronze],[.94,.211,night]]){
    const b=section(z,k);band(c,a,b);
    quad(m,c,a.at(-1),a[0],b[0],b.at(-1));
    a=b;
  }
  border(3.54,.188,.262,6.97,.082,.042,gold);
  for(const x of [.112,6.72])border(x,4.41,.265,.083,8.25,.046,gold);
  // A pair of rising, tapering ribbons within each mirrored light.
  // Sweep a V-section along each scroll instead of stacking flat decals.
  for(const flip of sides){
    let last;
    const points=[[.14,.96,.01],[.21,1.34,.071],[.51,2.03,.103],[1.47,3.7,.105],
      [1.675,4.098,.1],[1.79,4.44,.094],[1.85,4.88,.091],[1.79,5.21,.082],[1.65,5.49,.079],
      [1.42,5.7,.066],[1.15,5.8,.058],[.9,5.79,.051],[.68,5.68,.044],
      [.55,5.51,.041],[.52,5.29,.04],[.58,5.14,.035],[.72,5.06,.034],[.86,5.07,.031]];
    for(let i=0;i<points.length;i++){
      const [x,y,r]=points[i],b=points[Math.max(i-1,0)],a=points[Math.min(i+1,points.length-1)];
      const angle=Math.atan2(a[1]-b[1],a[0]-b[0]);
      const q=(u,z)=>p(3.62+flip*(x-u*sin(angle)),y+u*cos(angle),z);
      const now=[q(-r,.214),q(0,.297),q(r,.214)];
      if(last)for(let j=0;j<2;j++)quad(m,j?bronze:gold,last[j],last[j+1],now[j+1],now[j]);
      last=now;
    }
    stud(3.62+flip*.86,5.07,.209,.291,.117,gold);
  }
  const diamond=(y,r,h,z,c)=>{
    const a=p(3.62-r,y,z),b=p(3.62,y+h,z),d=p(3.62+r,y,z),e=p(3.62,y-h,z);
    quad(m,c,a,b,d,e);
  };
  border(3.62,4.03,.24,.093,6.66,.072,bronze);
  diamond(4.36,.67,1.49,.28,gold);
  diamond(4.36,.538,1.214,.292,ruby);
  diamond(4.36,.363,.81,.303,port);
  quad(l,milk,p(3.48,4.36,.314),p(3.62,4.79,.314),p(3.76,4.36,.314),p(3.62,3.93,.314));
  // Escutcheons stay inside the pocket behind each pier (z < .46).
  for(const y of [2.56,5.48]){
    stud(.497,y,.236,.3,.278,gold);stud(.497,y,.3,.329,.205,ruby);
    stud(.497,y,.329,.397,.117,bronze);
  }
  m.rod(gold,p(.497,2.48,.39),p(.497,5.56,.39),.058);
}

export function bulkhead(room){
  const g=group(room,0,0,36),leaves=[],metal=silver(g);
  g.name='Receiving lock';
  for(const side of sides){
    const leaf=group(g),m=new Figure(leaf),l=new Figure(leaf);
    m.box(nickel,3.54*side,5.34,0,7.08,10.68,.36);
    for(const dir of sides){
      metal.skin(leaf,side,dir);
      door(m,l,side,dir);
    }
    finish(m,l);leaves.push({side,leaf});
  }
  function move(distance,renderer,camera,frustum,time,interior){
    const gap=aperture(distance);
    for(const {leaf,side} of leaves)leaf.position.x=side*7.22*gap;
    metal.reflect(renderer,camera,frustum,gap,time,interior);
  }
  return {move,target:metal.target};
}

// The embossed enamel is a single opaque canvas fitted to the rolled
// edge of the proscenium. Keep the type on one line with native kerning.
function enamel(face,text,rim){
  const front=text==='Assembly Base';
  const holder=panel(face,0,0,0,14.6,3.6,0,(c,w,h)=>{
    c.fillStyle='#71223a';c.fillRect(0,0,w,h);
  },front?1280:768);
  holder.name=text;
  const map=holder.material.map,cv=map.image,c=cv.getContext('2d');
  // Adapt the UVs to the real curved outline, without a second panel or
  // an alpha-tested edge that could break up the serifs on a phone.
  const pos=[],uv=[],idx=[];
  for(const [lo,hi] of rim){
    const i=pos.length/3;
    if(i)idx.push(i-2,i,i+1,i-2,i+1,i-1);
    for(const a of [lo,hi]){
      pos.push(...a);uv.push(.5+a[0]/14.6,(a[1]-7.05)/3.6);
    }
  }
  const g=holder.geometry;
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.deleteAttribute('normal');g.computeVertexNormals();
  const font='540 200px "Eyescream Display"';
  function draw(){
    const w=cv.width,h=cv.height;
    c.font=font;c.fontKerning='normal';c.textAlign='left';c.textBaseline='alphabetic';
    c.letterSpacing='-4px';c.wordSpacing='14px';
    const box=c.measureText(text);
    const width=box.actualBoundingBoxLeft+box.actualBoundingBoxRight;
    const height=box.actualBoundingBoxAscent+box.actualBoundingBoxDescent;
    const scale=(front?11.48:6.6)*w/(14.6*width);
    c.save();
    c.translate(.5*w,h*(10.65-8.968)/3.6);
    c.scale(scale,Math.min(scale,h*2.12/(3.6*height)));
    const x=box.actualBoundingBoxLeft-width*.5,y=box.actualBoundingBoxAscent-height*.5;
    c.fillStyle='#42162b';c.fillText(text,x+2,y+7);
    c.fillStyle='#ffdc99';c.fillText(text,x,y+2);
    c.fillStyle='#fff1ce';c.fillText(text,x,y);
    c.restore();map.needsUpdate=true;
  }
  // Direct rehearsal links can build this room before the preload finishes.
  // Never bake a temporary system face into the sign.
  if(document.fonts){
    if(document.fonts.check(font,text))draw();
    else document.fonts.load(font,text).then(faces=>{if(faces.length)draw();}).catch(()=>{});
  }
}

function marquee(face,m,l,front){
  // Section from the back of the lintel up over the rolled brass lip.
  // The shallow waist at the centre leaves the HUD title in negative space.
  const profile=[[0,7.43,10.52],[1.2,7.48,10.48],[2.5,7.58,10.36],[3.7,7.65,10.25],
    [4.8,7.66,10.24],[5.6,7.61,10.3],[6.11,7.52,10.41],[6.52,7.4,10.53],
    [6.81,7.21,10.59],[7.04,6.93,10.61],[7.48,6.47,10.6]];
  const rim=[],paint=[night,bronze,honey,gold,port,honey,port,bronze,gold,honey,bronze,jade,night,port,ruby,gold];
  let last;
  for(const [x,low,high] of profile.slice(1).reverse().map(([x,y,h])=>[-x,y,h]).concat(profile)){
    const q=(y,z)=>[x,y,z];
    const end=Math.pow(Math.abs(x/7.48),4);
    const bottom=low-.38*end;
    const sect=[q(bottom-.21,.007),q(bottom-.21,.53),q(low-.111,.632),q(low-.055,.643),
      q(low+.035,.552),q(low+.105,.47),q(low+.163,.5),
      q(high-.15,.5),q(high-.1,.5),q(high-.05,.56),q(high+.07,.58),q(high+.142,.475),
      q(high+.146,.309),q(high+.342,.272),q(high+.685,.242),q(high+.806,.194),q(high+.806,.007)];
    rim.push([sect[6],sect[7]]);
    if(last){
      for(let j=0;j<paint.length;j++)if(j!==6)quad(m,paint[j],last[j],sect[j],sect[j+1],last[j+1]);
      quad(m,night,last.at(-1),sect.at(-1),sect[0],last[0]);
    }
    last=sect;
  }
  enamel(face,front?'Assembly Base':'Ascent',rim);
  for(const s of sides){
    // A tipped cut glass lozenge, at the point where the fascia meets each tower.
    const at=(x,y,z)=>[s*x,y,z];
    quad(m,gold,at(6.04,8.77,.525),at(6.47,9.66,.525),at(6.9,8.77,.525),at(6.47,7.88,.525));
    quad(l,milk,at(6.26,8.77,.539),at(6.47,9.34,.539),at(6.68,8.77,.539),at(6.47,8.2,.539));
  }
}

// Turn a profile around a vertical axis. The red and ivory gores follow the
// concavity of the spire all the way to the finial.
function turned(f,x,z,rows,n=14){
  let prev;
  for(const [y,r,c] of rows){
    const ring=Array.from({length:n},(_,i)=>[x+r*sin(i*PI*2/n),y,z+r*cos(i*PI*2/n)]);
    if(prev){
      if(Array.isArray(c)){
        for(let j=0;j<n;j++)quad(f,c[j%c.length],prev[j],ring[j],ring[(j+1)%n],prev[(j+1)%n]);
      }else f.join(c,prev,ring);
    }
    prev=ring;
  }
}

function lantern(m,l,x){
  const z=2.069;
  const ribs=[[2.39,.234],[2.99,.247],[6.98,.247],[7.61,.328],[7.91,.373]];
  turned(l,x,z,ribs.map(([y,r])=>[y,r,milk]),10);
  turned(m,x,z,[[2.012,.17],[2.2,.195,bronze],[2.31,.322,gold],[2.43,.316,honey],[2.477,.234,bronze]],10);
  for(const y of [2.9,6.95]){
    drum(m,gold,x,y,z,.295,.117);
    m.rod(bronze,[x,y+.06,.9],[x,y+.06,z],.131);
  }
  turned(m,x,z,[[7.884,.371],[7.884,.483,bronze],[7.99,.516,bronze],[8.08,.518,honey],[8.22,.403,gold],
    [8.34,.302,ruby],[8.52,.113,port],[8.82,.054,gold]],10);

}
function tower(m,l,s,front){
  const x=8.1*s,z=1.042,gores=[cream,ruby];
  // The flared base, enamel shaft and crown form one continuous section.
  const towerBase=front?[[1.82,1.08]]:[[.01,1.227],[.19,1.227,night],[.28,1.14,gold],[1.39,1.097,jade],
    [1.5,1.155,gold],[1.68,1.152,bronze],[1.82,1.08,honey]];
  turned(m,x,z,[...towerBase,[1.96,.935,gold],[2.23,.867,port],
    [8.38,.845,ruby],[8.77,.926,port],[8.99,1.12,gold],[9.13,1.142,honey],[9.22,1.034,bronze],
    [10.54,1.014,jade],[10.71,1.22,gold],[10.88,1.21,honey],[11.08,1.349,bronze],
    [11.18,1.355,gold],[11.39,1.243,gores],[11.77,.969,gores],
    [12.16,.657,gores],[12.57,.41,gores],[12.96,.253,gores],
    [13.52,.117,gores],[13.69,.143,gold],[13.78,.112,honey]],16);
  oval(m,gold,x,13.886,z,.224,.241,.224);
  for(const d of sides){
    const a=x+.64*d;
    m.rod(gold,[a,1.92,z+.64],[a,8.92,z+.64],.096);
    drum(m,honey,a,2.01,z+.64,.136,.248,.117);
    drum(m,honey,a,8.52,z+.64,.117,.248,.136);
  }
  lantern(m,l,x);
  for(let j=-1;j<=1;j++){
    const u=x+.548*j,d=z+Math.sqrt(1.033-.548*.548*j*j);
    const at=(du,y)=>[u+du,y,d+.024-du*j*.61];
    quad(m,gold,at(-.186,9.881),at(0,10.365),at(.186,9.881),at(0,9.357));
  }
  if(front)organ(m,l,s);
}

// Wrap the side galleries round the tower feet. The organ loft projects
// from the wall far enough for the last flute to clear the wall rib.
function organ(m,l,s){
  const pipes=[[9.657,1.17,10.438,.453],[10.33,1.759,9.848,.432],[11.18,1.969,9.139,.389],
    [11.979,1.905,8.16,.352],[12.68,1.73,7.1,.309]];
  const foot=[[6.89,.047],[6.91,1.29],[7.094,1.739],[7.438,2.034],[7.88,2.237],[8.43,2.269],[9.32,2.22],[10.58,2.54],[11.53,2.62],[12.59,2.392],[13.037,2.11],[13.35,1.736],[13.48,1.153],[13.48,.16]];
  const base=[[.11,-2.18],[.47,-1.43,navy],
    [.74,-1.04,jade],[.904,-.65,jade],[.923,-.42,port],[1,-.28,gold],[1,.01,bronze],
    [.955,.091,honey],[.95,1.69,night],[1,1.79,bronze],[1,1.91,gold],[.93,2.04,honey]];
  let last;
  for(const [x,z] of foot){
    const next=base.map(([k,y])=>[s*(9.33+(x-9.33)*(.73+.27*k)),y,z*k]);
    if(last){
      for(let j=1;j<base.length;j++)quad(m,base[j][2],last[j-1],last[j],next[j],next[j-1]);
      quad(m,jade,last.at(-1),next.at(-1),[next.at(-1)[0],2.04,.045],[last.at(-1)[0],2.04,.045]);
    }
    last=next;
  }
  for(const [u,z,h,r] of pipes){
    const x=u*s;
    // Flared brass bell, dark hollow and the bevelled mouth of the pipe.
    turned(m,x,z,[[1.99,r],[2.31,r,ruby],[2.39,r*.79,honey],[2.59,r*.736,bronze],
      [h-1.721,r*.736,gold],[h-1.66,r*.821,honey],[h-1.34,r*.821,bronze],
      [h-1.28,r*.79,honey],[h-.82,r*.74,gold],[h-.49,r*.76,gold],
      [h-.235,r*.857,gold],[h-.115,r,bronze],[h,r,honey],
      [h+.03,r*.866,gold],[h-.49,r*.61,night]],10);
    const q=(a,y)=>[x+a*r,y,z+r*.792];
    quad(m,night,q(-.375,h-1.092),q(.375,h-1.092),q(.375,h-.626),q(-.375,h-.626));
    quad(m,honey,q(-.375,h-.626),q(.375,h-.626),q(.375,h-.536),q(-.375,h-.536));
    const p=(a,y)=>[x+a*r,y,z+r*.757];
    quad(l,milk,p(-.107,2.892),p(.107,2.892),p(.107,h-2.099),p(-.107,h-2.099));
  }
}

export function vestibule(room,dir){
  const front=dir>0,face=group(room,0,0,front?36.55:29.2,front?0:PI);
  face.name=front?'Assembly Base · entrance':'Assembly Base · ascent';
  const m=new Figure(face),l=new Figure(face);
  marquee(face,m,l,front);
  for(const s of sides){
    // Set aside at least .46 m inside the reveal for the door pulls.
    m.box(night,s*7.393,5.46,.155,1.117,10.92,.28);
    m.box(bronze,s*6.917,3.26,.32,.148,6.52,.066);
    if(!front){
      // Return the reveal over the end rib of the gallery. Stay just
      // outside the 6.48 m driving boundary and short of the road rail.
      m.box(night,s*6.761,4.19,-.316,.541,8.38,.937);
      m.box(gold,s*6.644,3.28,.176,.077,6.56,.055);
    }
    tower(m,l,s,front);
  }
  finish(m,l);
}
