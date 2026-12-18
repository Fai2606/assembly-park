// 55. The bath occupies the interior layer. Only its two-door vestibule
// shares the outside coordinates. Keep the upper court on the park layer.
import * as T from '../vendor/three.module.min.js';
import {pool as forecourt,lawn} from './land.js?v=43.6';
import {mobile} from './mobile.js?v=43.6';
import {localMaterial} from './rooms.js?v=38';

const {sin,cos,PI,abs,hypot}=Math,tau=2*PI;
export const basin={x:forecourt.x,z:forecourt.z-10,rx:12.5,rz:10,level:lawn+.055};
const columns=[];
for(const s of [-1,1]){
  for(let z=-15;z<=15;z+=6)columns.push([16*s,z]);
  for(const x of [5.6,10.8])for(const z of [-15,15])columns.push([s*x,z]);
}
// Low towel stations face the pool. Keep the long walk behind the columns
// open, and leave the three central arches as sightlines across the bath.
const lounges=[[-15.15,0,6,PI/2],[15.15,0,6,-PI/2]];
const urns=[[-8.2,0,-14,.34],[8.2,0,-14,-.4],[-16,0,-6,1.16],[16,0,-6,-1.19]];
const benchRadius=.56,benchSpan=.65;
const stands=[[-8.2,0,14.47,PI-.26],[8.2,0,14.47,PI+.26]];
const threshold=20.55;
export function bathPlan(){
  const radius=(x,z)=>hypot((x-basin.x)/basin.rx,(z-basin.z)/basin.rz);
  function blocked(x,z,r,y,camera=false){
    x-=basin.x;z-=basin.z;
    const a=abs(x);
    if(a>22.6-r||z< -17.6+r)return true;
    if(z>17.82-r&&a>1.72-r)return true;
    if(z>17.69-r&&a>2.56&&a<4.85+r)return true;
    if(z>17.27&&a<2.6+r&&(a>1.72-r||y>lawn+2.28))return true;
    if(z< -12.84+r&&a<5.21+r)return true;
    if(z< -14.54+r&&z> -15.47-r&&a<5.6+r)return true;
    if(z>14.54-r&&z<15.47+r&&a>4.67-r&&a<5.54+r)return true;
    if(hypot(x,z+12.58)<2.22+r)return true;
    if(!camera||y<lawn+1.63)for(const [cx,,cz] of lounges){
      if(hypot(x-cx,Math.max(abs(z-cz)-benchSpan,0))<benchRadius+r)return true;
    }
    if(!camera||y<lawn+4.55)for(const [cx,,cz] of urns){
      const radius=camera?T.MathUtils.lerp(.87,1.76,T.MathUtils.smoothstep(y-lawn,2.05,2.78)):.76;
      if(hypot(x-cx,z-cz)<radius+r)return true;
    }
    if(!camera||y<lawn+2.4)for(const [cx,,cz] of stands){
      if(hypot(x-cx,z-cz)<.55+r)return true;
    }
    // Preserve the recessed bays. Columns only obstruct their own footprint.
    for(const [cx,cz] of columns){
      if(abs(cx-x)<1.5&&abs(cz-z)<1.5&&hypot(cx-x,cz-z)<.82+r)return true;
    }
    return false;
  }
  return {
    pool:basin,inside:false,threshold,
    floor(x,z){
      const r=radius(x,z);
      return lawn+(r<1?-1.32+1.39*T.MathUtils.smoothstep(r,.805,1):.07);
    },
    surface(x,z){return radius(x,z)<1?basin.level:-Infinity;},
    light(p){
      if(p.y>lawn+3.4||abs(p.x-basin.x)>3.6||p.z<basin.z+18)return 0;
      return (1-T.MathUtils.smoothstep(abs(p.x-basin.x),1.56,3.6))*
        (1-T.MathUtils.smoothstep(p.z-basin.z,threshold+1.11,25.78));
    },
    cross(p,oldZ){
      if(abs(p.x-basin.x)>1.56||p.y>lawn+3.4)return;
      const at=basin.z+threshold;
      if(oldZ>=at&&p.z<at)this.inside=true;
      if(oldZ<at&&p.z>=at)this.inside=false;
    },
    clear(x,y,z){return !blocked(x,z,.49,y);},
    wall(x,y,z){return blocked(x,z,.21,y,true)||z>basin.z+22.44;},
    // Move the eye into the common corridor *before* the layer changes.
    // There is no point at which both halves of the world must render.
    boom(p,full){
      if(p.y>lawn+3.4||abs(p.x-basin.x)>2.56)return full;
      const dz=abs(p.z-basin.z-threshold);
      const ease=T.MathUtils.smoothstep(dz,.08,5.82);
      return T.MathUtils.lerp(Math.min(1.62,full),full,ease);
    },
    corridor(x,z){
      return abs(x-basin.x)<1.8&&abs(z-basin.z-threshold)<3.17;
    },
    // The exterior side is solid except in the shared entry hall.
    atWall(x,y,z){
      if(y>lawn+4.9)return false;
      const a=abs(x-basin.x),b=z-basin.z;
      return a<2.6&&b>=17.7&&b<23.74&&(a>1.23||b<18||y>lawn+2.28);
    },
    frame(p,q,pitch){
      if(!this.inside&&(abs(p.x-basin.x)>2.56||p.y>lawn+3.4||abs(p.z-basin.z-threshold)>5.82))return pitch;
      const d=hypot(p.x-q.x,p.z-q.z);
      const close=1-T.MathUtils.smoothstep(d,.7,2.58);
      const wide=this.inside?T.MathUtils.smoothstep(basin.z+18-p.z,0,3):0;
      q.y=Math.max(q.y,p.y+1.23+close*1.42);
      // As the boom retracts, ease through the shallow dip before the
      // close-up. A side orbit against a wall can still rise above the ears.
      const aisle=(1-T.MathUtils.smoothstep(abs(p.z-basin.z-threshold),1.44,4.8))*
        (1-T.MathUtils.smoothstep(abs(p.x-basin.x),1.3,2.46))*
        T.MathUtils.smoothstep(d,.82,1.58)*(1-T.MathUtils.smoothstep(q.y-p.y,2,2.46));
      q.y=T.MathUtils.lerp(q.y,p.y+1.79,aisle);
      if(q.z>basin.z+17.35&&q.z<basin.z+23.76)q.y=Math.min(q.y,lawn+3.37);
      const down=Math.atan2(p.y+.42-q.y,Math.max(.14,d+.18));
      const lift=T.MathUtils.smoothstep(p.y-basin.level,-.39,0);
      return T.MathUtils.lerp(pitch+(.115+.087*lift)*wide,down,close);
    }
  };
}

const navy=0x123446,ink=0x0c2b38,green=0x166665,teal=0x208983,blue=0x295471;
const gold=0xe4ac6b,honey=0xf6d69a,white=0xfff1d5,bone=0xe4d0b3,peach=0xf3ae8f,red=0xcc5852;
const jade=0x8fcbb7,mint=0xcaf3df;
const colors=new Map();
function tint(c){
  if(!colors.has(c))colors.set(c,new T.Color(c));
  return colors.get(c);
}
// Baked vertical falloff and a cool bounce from the water. Adjacent
// bands meet edge to edge. No paper-thin overlays on marble faces.
class Stone{
  p=[];rgb=[];index=[];uv=[];
  point([x,y,z],c,k=1,u=0,v=0){
    const a=tint(c);
    this.p.push(x,y,z);this.rgb.push(k*a.r,k*a.g,k*a.b);this.uv.push(u,v);
    return this.p.length/3-1;
  }
  quad(c,p,q,r,s,l=1,h=l){
    const j=this.point(p,c,l,0,0);
    this.point(q,c,l,1,0);this.point(r,c,h,1,1);this.point(s,c,h,0,1);
    this.index.push(j,j+1,j+2,j,j+2,j+3);
  }
  tri(c,a,b,d,k=1){
    this.index.push(this.point(a,c,k),this.point(b,c,k),this.point(d,c,k));
  }
  band(a,b){
    for(let j=1;j<b.length;j++)this.index.push(a[j-1],b[j-1],b[j],a[j-1],b[j],a[j]);
  }
  // Radius, height, face tint, brightness. Plates and mouldings share rims.
  lathe(x,z,rows,n=24,flute=false){
    let prev;
    for(const [r,y,c,k=1] of rows){
      const row=[];
      for(let i=0;i<n;i++){
        const a=i*tau/n,lit=.79+.16*cos(a-.76)+.05*cos(2*a);
        const f=flute&&i%2?.975:1;
        row.push(this.point([x+sin(a)*r*f,y,z+cos(a)*r*f],c,k*lit*(f<1?.72:1)));
      }
      row.push(row[0]);if(prev)this.band(prev,row);prev=row;
    }
  }
  mesh(room,name,map){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(this.p,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(this.rgb,3));
    if(map)geo.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));
    geo.setIndex(this.index);
    const mat=localMaterial(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,map:map||null}));
    const m=new T.Mesh(geo,mat);m.name=name;m.userData.airborne=true;
    if(map)m.userData.visitPanel=true;
    room.add(m);return m;
  }
}
function repeat(room,m,positions){
  const obj=new T.InstancedMesh(m.geometry,m.material,positions.length);
  const matrix=new T.Matrix4();
  positions.forEach(([x,y,z,a=0,w=1],i)=>{
    matrix.makeRotationY(a).scale(new T.Vector3(w,1,1)).setPosition(x,y,z);
    obj.setMatrixAt(i,matrix);
  });
  obj.name=m.name;obj.userData.airborne=true;room.remove(m);room.add(obj);
}
// Axial, shaded strips for the two hollow handles. The radius at the
// shoulders follows the silhouette of the urn rather than its widest point.
function palms(room){
  const f=new Stone();
  const sections=16;
  f.lathe(0,0,[[.48,.07,ink,.5],[.48,.14,navy],[.31,.23,gold],
    [.305,.29,honey],[.39,.37,green],[.58,.61,teal],[.666,.87,teal],
    [.68,1.04,honey],[.669,1.08,navy]],sections);
  // Painted lotus petals share the same surface as the ceramic.
  const p=(a,r,h)=>[r*sin(a*tau/sections),h,r*cos(a*tau/sections)];
  for(let i=0;i<sections;i+=2){
    const top=p(i+1,.598,1.308);
    for(const j of [i,i+2]){
      f.tri(j===i?bone:white,p(j,.669,1.08),p(i+1,.669,1.08),top);
      f.tri(green,p(j,.669,1.08),top,p(j,.598,1.308));
    }
  }
  f.lathe(0,0,[[.598,1.308,gold],[.579,1.343,honey],[.463,1.445,teal],
    [.30,1.58,green],[.321,1.72,teal],[.394,1.775,gold],
    [.4,1.833,honey],[.327,1.847,honey],[.265,1.664,ink]],sections);
  const soil=f.point([0,1.64,0],ink,.46),rim=soil-sections;
  for(let i=0;i<sections;i++){
    f.index.push(soil,rim+i,rim+(i+1)%sections);
  }
  const bend=[[.54,1.196],[.739,1.29],[.824,1.476],[.814,1.622],[.734,1.739],
    [.62,1.797],[.493,1.793],[.255,1.615]];
  for(const s of [-1,1]){
    let prev;
    bend.forEach(([x,y],j)=>{
      const [a,b]=bend[j-1]||bend[j],[d,e]=bend[j+1]||bend[j];
      const t=Math.atan2(e-b,d-a),row=[];
      for(let i=0;i<5;i++){
        const u=i*tau/5,r=.059*sin(u);
        row.push(f.point([s*(x-sin(t)*r),y+cos(t)*r,.061*cos(u)],gold,.94+.44*cos(t)*sin(u)));
      }
      row.push(row[0]);if(prev)f.band(prev,row);prev=row;
    });
  }
  // Leaves rise out of a narrow neck, folding along the midrib and
  // falling back outwards. Two different whorls leave gaps between tips.
  for(let j=0;j<12;j++){
    const upright=j>=7,a=upright?(j-7)*tau/5+.45:j*tau/7;
    const rise=upright?2.41+.35*cos(j*7):1.23+.22*sin(j*4);
    const reach=upright?.72+.31*sin(j*2):1.52+.17*sin(j*3.31);
    const hue=[0x328476,0x4b9c77,0x287669,0x81bb81][j%4];
    let prev;
    for(const [t,width] of [[0,.012],[.25,.39],[.48,.91],[.69,1],[.882,.644],[1,0]]){
      const r=.083+reach*t*t,y=1.625+rise*t+(upright?.23:.82)*sin(PI*t);
      if(t===1){
        const tip=f.point([sin(a)*r,y,cos(a)*r],hue,1.25);
        f.index.push(prev[0],prev[1],tip,prev[1],prev[2],tip);break;
      }
      const row=[];
      for(const k of [-1,0,1]){
        const u=k*width*(upright?.21:.254),d=r+(k===0?.063*width:0);
        const point=[sin(a)*d+cos(a)*u,y+width*(k===0?.09:.042*k),cos(a)*d-sin(a)*u];
        row.push(f.point(point,hue,(.39+t*.98)*(k===0?1.26:.83-.19*k)));
      }
      if(prev)f.band(prev,row);
      prev=row;
    }
  }
  repeat(room,f.mesh(room,'Palm amphorae'),urns);
}
function linens(room){
  const f=new Stone();
  // Racetrack seat with a recessed underside and two turned stone feet.
  let prev;
  for(const [r,y,c,k] of [[.44,.658,navy,.47],[.505,.69,green,.7],[.52,.733,gold,.97],
      [benchRadius,.815,bone,.94],[.524,.854,white,1]]){
    const row=[];
    for(const s of [-1,1])for(let j=0;j<=6;j++){
      const a=j*PI/6;
      row.push(f.point([s*(benchSpan+sin(a)*r),y,s*cos(a)*r],c,k*(.91+s*.09*cos(a))));
    }
    row.push(row[0]);
    if(prev)f.band(prev,row);
    if(!prev||r===.524){
      for(let i=1;i<row.length-2;i++)f.index.push(row[0],row[i],row[i+1]);
    }
    prev=row;
  }
  for(const s of [-1,1]){
    f.lathe(s*.68,0,[[.371,.07,navy,.64],[.371,.172,green],
      [.237,.26,bone],[.196,.34,white],[.236,.553,bone],[.34,.658,gold]],8);
  }
  // One unfolded hammam towel. Weave stripes into the bent hem instead
  // of laying coloured planes on the seat.
  const cloth=0xd36257;
  prev=null;
  for(const [z,y,c,k] of [[-.519,.552,cloth,.56],[-.576,.792,cloth,.71],[-.551,.853,cloth,.89],
      [-.47,.873,cloth,.97],[.47,.873,cloth,1],[.552,.853,cloth,.99],[.59,.786,cloth,.92],
      [.594,.534,cloth,.9],[.59,.512,white,1],[.587,.483,cloth,.95],[.58,.424,white,.96],
      [.57,.329,cloth,.85]]){
    const row=[];
    for(let i=0;i<=4;i++){
      const fall=Math.max(0,.76-y),wave=cos(i*2.27);
      row.push(f.point([-.514+(i-2)*.198,y+.05*fall*wave,z+fall*wave*.09],c,k*(1+fall*.37*wave)));
    }
    if(prev)f.band(prev,row);prev=row;
  }
  // The short axis runs towards the pool. Indent the ends, leaving a
  // darker centre and a contrasting selvedge on each roll.
  function roll(x,y,z,c,n){
    let prev;
    const at=(a,r,d)=>[x+sin(a)*r,y+cos(a)*r,z+d];
    for(const [d,r,hue,k] of [[-.374,.052,bone,.54],[-.382,.14,white,1],[-.366,.174,bone,.91],
        [.182,.176,white,1],
        [.25,.176,c,.8],[.295,.176,white,1],[.366,.174,white,1],[.382,.14,white,.92],
        [.378,.108,bone,.48],[.382,.084,white,1],[.373,.039,bone,.44]]){
      const row=[];
      for(let i=0;i<n;i++){
        const a=tau*i/n;
        row.push(f.point(at(a,r,d),hue,k*(.82+.23*cos(a+.32))));
      }
      row.push(row[0]);if(prev)f.band(prev,row);
      if(!prev||d===.373){
        const mid=f.point(at(0,0,d*.96),gold,.47);
        for(let j=1;j<=n;j++)f.index.push(row[j-1],row[j],mid);
      }
      prev=row;
    }
  }
  roll(-.699,1.049,0,teal,10);roll(-.363,1.049,0,teal,10);roll(-.531,1.342,.052,red,10);
  // A brass rosewater bowl. The floating petals meet the water at
  // their base. The inside stops at the water line.
  f.lathe(.57,0,[[.223,.854,green,.58],[.23,.905,honey],[.144,.94,gold],[.181,.985,gold,.67],
    [.305,1.031,gold],[.411,1.151,honey],[.447,1.263,honey],
    [.413,1.276,white],[.374,1.19,0xbb864d],[.341,1.19,0x46b3ad],[.045,1.19,teal]],12);
  for(let i=0;i<8;i++){
    const a=i*tau/8;
    const p=(d,w,y)=>[.57+d*sin(a)+w*cos(a),1.18+y,d*cos(a)-w*sin(a)];
    const tip=p(.22,0,i%2?.113:.18);
    for(const s of [-1,1]){
      const c=s===1?peach:0xed8d86,edge=p(.13,s*.066,.041),mid=p(.124,0,.084);
      f.tri(c,p(.024,0,0),edge,mid,.9);f.tri(c,mid,edge,tip,1.14);
    }
  }
  f.lathe(.57,0,[[.074,1.181,0xe09f4d],[.065,1.267,honey]],8);
  const bud=f.point([.57,1.301,0],gold);
  for(let i=0;i<8;i++)f.index.push(bud,bud-8+i,bud-8+(i+1)%8);
  repeat(room,f.mesh(room,'Bath linens'),lounges);
}
// Match the cat's float, hung from a brass peg rather than lying on
// the paving. Keep a separate strip for each colour so seams stay sharp.
function ringStands(room){
  const f=new Stone();
  f.lathe(0,0,[[.414,.07,ink,.48],[.414,.139,navy],[.315,.192,green],
    [.11,.347,gold],[.075,1.972,green],
    [.154,2.081,honey],[.144,2.12,navy],
    [.087,2.161,teal],[.097,2.216,white],[.065,2.288,white]],12);
  const top=f.point([0,2.31,0],white);
  for(let j=0;j<12;j++)f.index.push(top,top-12+j,top-12+(j+1)%12);
  const peg=1.733;
  let prev;
  for(const [z,r,c] of [[.03,.059,gold],[.34,.059,gold],[.365,.097,honey],[.42,.084,gold],[.441,.027,honey]]){
    const row=[];
    for(let i=0;i<8;i++)row.push(f.point([r*sin(i*PI/4),peg+r*cos(i*PI/4),z],c,1+.27*cos(i*PI/4)));
    row.push(row[0]);if(prev)f.band(prev,row);prev=row;
  }
  for(let i=1;i<=6;i++)f.index.push(prev[0],prev[i],prev[i+1]);
  for(let stripe=0;stripe<8;stripe++){
    let last;
    for(let i=0;i<=3;i++){
      const a=tau*(stripe*3+i-1.5)/24,row=[];
      for(let j=0;j<8;j++){
        const b=tau*j/8,r=.103*cos(b),x=sin(a)*(.377+r),y=cos(a)*(.566+r);
        row.push(f.point([x,peg+.059-.463*cos(PI/24)+y,.232+.103*sin(b)],stripe%2?0xe55937:white,
          .79+.31*cos(a)*cos(b)+.18*sin(b)));
      }
      row.push(row[0]);if(last)f.band(last,row);last=row;
    }
  }
  repeat(room,f.mesh(room,'Float stands'),stands);
}
function pilasters(room){
  const f=new Stone();
  f.lathe(0,0,[[.81,.061,navy,.5],[.81,.21,navy],[.78,.25,gold],[.75,.28,white],[.71,.48,bone],
    [.67,.54,white],[.598,.59,gold],[.599,.72,gold],[.55,.78,white],[.51,.783,honey]],18);
  f.lathe(0,0,[[.54,.779,bone,.7],[.534,1.34,white],[.505,3.5,white,1.11],[.445,6.35,bone,.91]],24,true);
  f.lathe(0,0,[[.418,6.307,honey],[.453,6.32,gold],[.506,6.37,honey],[.524,6.47,gold],[.472,6.51,navy],
    [.556,6.78,teal],[.756,7.032,green],[.78,7.066,gold],[.808,7.16,honey],
    [.751,7.23,bone],[.885,7.29,white],[.88,7.42,bone],[.02,7.42,bone]],18);
  for(let i=0;i<12;i++){
    const p=(a,r,y)=>[r*sin(a*tau/12),y,r*cos(a*tau/12)];
    f.tri(i%2?jade:honey,p(i-.42,.76,7.005),p(i+.42,.76,7.005),p(i,.528,6.532));
    f.tri(gold,p(i-.25,.589,6.802),p(i+.25,.589,6.802),p(i,.81,7.03));
  }
  repeat(room,f.mesh(room,'Lotus capitals'),columns.map(([x,z])=>[x,0,z]));
}
// Arcade including the soffit, two archivolts, voussoirs and the
// spandrel above each arch. Reuse one bay on both sides of the pool.
function arcade(room,width,positions){
  const f=new Stone(),r=width*.5-.45;
  for(let i=0;i<20;i++){
    const a=i*PI/20,b=(i+1)*PI/20;
    const p=(t,d,h)=>[(r+d)*cos(t),7.39+(2.88+d)*sin(t),h];
    f.quad(i%2?0xc9a37f:bone,p(a,0,-.465),p(b,0,-.465),p(b,0,.465),p(a,0,.465),.64,.88);
    for(const s of [-1,1]){
      const band=(c,d,e)=>f.quad(c,p(a,d,s*.465),p(b,d,s*.465),p(b,e,s*.465),p(a,e,s*.465));
      band(gold,0,.063);band(i%4===1?peach:white,.063,.383);band(honey,.383,.45);
      const q=t=>[width*.5*cos(t),10.96,.465*s];
      f.quad(green,p(a,.45,s*.465),p(b,.45,s*.465),q(b),q(a),1,.56);
    }
  }
  for(const s of [-1,1]){
    const j=(x,y,d)=>[width*.5*x,y,s*d];
    for(const [c,y,h,d,b] of [[gold,10.96,11.064,.465,.57],[bone,11.064,11.32,.57,.57],[white,11.32,11.46,.57,.686]])
      f.quad(c,j(-1,y,d),j(1,y,d),j(1,h,b),j(-1,h,b));
  }
  repeat(room,f.mesh(room,'Arcade'),positions);
}
function textile(w,h,paint){
  const page=document.createElement('canvas'),scale=mobile&&w>=768?2/3:1;
  page.width=Math.round(w*scale);page.height=Math.round(h*scale);
  const ctx=page.getContext('2d',{willReadFrequently:true});
  ctx.scale(page.width/w,page.height/h);paint(ctx,w,h);
  const tex=new T.CanvasTexture(page);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex;
}
function star(c,x,y,r,n=8,inside=.59){
  c.beginPath();
  for(let i=0;i<n*2;i++){
    const a=i*PI/n,d=i%2?r*inside:r;
    c.lineTo(x+sin(a)*d,y+cos(a)*d);
  }
  c.closePath();
}
function lanternWindow(c,w,h){
  const rect=(s,x,y,u,v)=>{c.fillStyle=s;c.fillRect(x,y,u,v);};
  rect('#194958',0,0,w,h);
  for(let x=0;x<=w;x+=64)for(let y=0;y<=h;y+=64){
    star(c,x,y,31,8,.705);c.strokeStyle='#437773';c.lineWidth=3;c.stroke();
    star(c,x+32,y+32,9,4,.3);c.fillStyle='#cd9868';c.fill();
  }
  for(const [d,s] of [[0,'#143948'],[7,'#d39965'],[15,'#f8ebcf'],[42,'#e7a06e'],[49,'#17495a'],[65,'#ffedbd']]){
    const l=70+d;
    c.beginPath();c.moveTo(l,h-158-d*.4);c.lineTo(l,358);
    c.bezierCurveTo(l,226,200,182+d,256,83+d);c.bezierCurveTo(312,182+d,w-l,226,w-l,358);
    c.lineTo(w-l,h-158-d*.4);c.closePath();c.fillStyle=s;c.fill();
  }
  c.save();c.clip();
  const sky=c.createLinearGradient(0,166,0,h-190);
  sky.addColorStop(0,'#7fc7c6');sky.addColorStop(.56,'#fff9d2');sky.addColorStop(1,'#f1ac89');
  rect(sky,0,0,w,h);
  for(let x=112;x<w;x+=72)for(let y=180;y<h;y+=72){
    star(c,x,y,42,8,.61);c.strokeStyle='#478681';c.lineWidth=4.5;c.stroke();
    star(c,x,y,14,4,.29);c.fillStyle='#d58c57';c.fill();
  }
  c.restore();
  for(let j=0;j<3;j++)rect('#225a5e',192+j*61,281,7,h-426);
  rect('#153b47',0,h-122,w,122);
  rect('#db9865',0,h-128,w,8);
  for(let x=0;x<w;x+=64){
    c.strokeStyle='#518884';c.lineWidth=4;c.strokeRect(x+3,h-104,58,78);
    star(c,x+32,h-65,22);c.fillStyle='#e3bf7a';c.fill();
  }
  const shade=c.createLinearGradient(0,0,0,h);
  shade.addColorStop(0,'rgba(1,23,32,.55)');shade.addColorStop(.4,'rgba(0,0,0,0)');shade.addColorStop(1,'rgba(3,30,47,.27)');
  rect(shade,0,0,w,h);
}

// Square bays round the central space, with a deeper iwan on the water axis.
function gallery(room,f){
  const panels=new Stone(),bays=[];
  const bay=(x,z,a,w)=>{
    bays.push([x,0,z,a,w]);
    const p=(l,y,d)=>[x+l*cos(a)+d*sin(a),y,z-l*sin(a)+d*cos(a)];
    const ledge=(c,y,h,d,b,shade=1)=>f.quad(c,p(-w/2,y,d),p(w/2,y,d),p(w/2,h,b),p(-w/2,h,b),shade,shade*.84);
    panels.quad(0xffffff,p(-w/2,0,0),p(w/2,0,0),p(w/2,10.38,0),p(-w/2,10.38,0));
    for(const sign of [-1,1]){
      const x=w/2*sign;
      f.quad(0x234857,p(x,.07,.03),p(x-sign*.23,.07,.03),p(x-sign*.23,10.38,.03),p(x,10.38,.03));
      f.quad(gold,p(x-sign*.18,.07,.044),p(x-sign*.15,.07,.044),p(x-sign*.15,10.38,.044),p(x-sign*.18,10.38,.044));
    }
    ledge(navy,0,.29,.21,.21);ledge(gold,.29,.36,.21,.015);
    ledge(bone,1.34,1.55,.08,.24);ledge(honey,1.55,1.64,.24,.02);
    ledge(bone,10.38,10.62,0,.3);ledge(navy,10.62,11.48,.3,.3);
  };
  for(const s of [-1,1]){
    for(let i=-3;i<=3;i++)bay(s*23,36*i/7,-s*PI/2,36/7);
    for(const z of [-18,18])for(const x of [7.4,12.7,19.2]){
      const width=x===7.4?5.2:x===12.7?5.4:7.6;
      bay(x*s,z,z<0?0:PI,width);
    }
    for(const z of [-18,18]){
      f.quad(ink,[s*16,11.46,z],[s*23,11.46,z],[s*23,11.46,0],[s*16,11.46,0]);
      f.quad(ink,[0,11.46,z],[s*16,11.46,z],[s*16,11.46,z*15/18],[0,11.46,z*15/18]);
    }
  }
  panels.mesh(room,'Pierced windows',textile(512,1024,lanternWindow));
  // The same cubic as the pierced tile, with a recessed inner return.
  // Scale the same reveal to all window bays, even at the end walls.
  const reveal=new Stone();
  for(const s of [1,-1]){
    const pt=(j,d,h)=>{
      const t=Math.max(0,j/6),u=1-t;
      const x=(70+d)*u*u*(1+2*t)+600*u*t*t+256*t*t*t;
      const y=j<0?883:358*u*u*u+678*u*u*t+3*(182+d)*u*t*t+(83+d)*t*t*t;
      return [s*(.5-x/512),10.38*(1-y/1024),h];
    };
    for(let j=-1;j<6;j++){
      for(const [c,d,h,e,b] of [[green,7,.004,15,.127],[bone,15,.127,23,.19],
          [white,23,.19,39,.19],[gold,39,.19,46,.144],[navy,46,.144,53,.006]]){
        reveal.quad(c,pt(j,d,h),pt(j+1,d,h),pt(j+1,e,b),pt(j,e,b),.81,.97);
      }
    }
  }
  repeat(room,reveal.mesh(room,'Window reveals'),bays);
  pilasters(room);
  const side=[],ends=[];
  for(const s of [-1,1]){
    for(const z of [-12,-6,0,6,12])side.push([16*s,0,z,PI/2]);
    for(const x of [8.2,13.4])for(const z of [-15,15])ends.push([s*x,0,z,0]);
  }
  arcade(room,6,side);arcade(room,5.2,ends);

  // Two larger end arches. The rear one frames the face and its spring.
  for(const s of [-1,1]){
    const p=(x,y,d)=>[x,y,s*(15-d)];
    const q=(x,y,d)=>[x,y,s*(18-d)];
    const arch=(a,r,d)=>p(cos(a)*r,6.46+sin(a)*r*.807,d);
    for(let i=0;i<40;i++){
      const a=i*PI/40,b=(i+1)*PI/40;
      for(const [c,r,t,d,e] of [[navy,4.67,4.67,-.47,.45],[gold,4.67,4.76,.45,.52],
          [i%2?peach:white,4.76,5.21,.52,.52],[gold,5.21,5.33,.52,.45],
          [teal,5.33,5.44,.45,.42],[honey,5.44,5.52,.42,.42]])
        f.quad(c,arch(a,r,d),arch(b,r,d),arch(b,t,e),arch(a,t,e));
      f.quad(green,arch(a,5.52,.42),arch(b,5.52,.42),p(5.52*cos(b),10.96,.465),p(5.52*cos(a),10.96,.465),1,.65);
      f.quad(navy,arch(a,4.67,-.47),arch(b,4.67,-.47),p(5.6*cos(b),11.46,-.47),p(5.6*cos(a),11.46,-.47));
    }
    for(const j of [-1,1]){
      f.quad(green,p(5.52*j,6.46,.42),p(5.6*j,6.46,.465),p(5.6*j,10.96,.465),p(5.52*j,10.96,.465),1,.65);
      for(const [c,r,t,d] of [[green,4.67,4.82,.44],[honey,4.82,4.91,.442],[navy,4.91,5.6,.44]])
        f.quad(c,p(r*j,.07,d),p(t*j,.07,d),p(t*j,6.49,d),p(r*j,6.49,d));
      f.quad(navy,p(4.67*j,.07,-.47),p(5.6*j,.07,-.47),p(5.6*j,6.46,-.47),p(4.67*j,6.46,-.47));
      f.quad(green,p(5.6*j,.07,-.47),p(5.6*j,.07,.44),p(5.6*j,7.42,.44),p(5.6*j,7.42,-.47));
      for(const d of [.48,-.49]){
        for(const [c,y,h,w] of [[gold,.08,.19,.72],[white,.19,.4,.67],[green,.4,.49,.61],[honey,.49,.58,.63],[gold,6.31,6.46,.74]]){
          f.quad(c,p(4.649*j,y,d),p((4.649+w)*j,y,d),p((4.649+w)*j,h,d),p(4.649*j,h,d));
        }
      }
      f.quad(teal,p(4.67*j,.07,.44),p(4.67*j,.07,-.47),p(4.67*j,6.46,-.47),p(4.67*j,6.46,.44),.52,.96);
      for(const sign of [-1,1]){
        const edge=sign*.341;
        f.quad(gold,p(4.658*j,.18,edge),p(4.658*j,.18,edge+.044),p(4.658*j,6.31,edge+.044),p(4.658*j,6.31,edge));
      }
      // The door retracts into the piers. Both jambs are deep enough to
      // fully cover the brass strips on the moving panels.
      const pocket=s>0?.26:0,jamb=s>0?2.07:1.82;
      f.quad(navy,q(jamb*j,0,pocket),q(4.8*j,0,pocket),q(4.8*j,5.1,pocket),q(jamb*j,5.1,pocket));
      if(s>0){
        f.quad(ink,q(4.8*j,0,.26),q(4.8*j,0,0),q(4.8*j,5.1,0),q(4.8*j,5.1,.26));
        f.quad(gold,q(jamb*j,5.1,.26),q(4.8*j,5.1,.26),q(4.8*j,5.23,0),q(jamb*j,5.23,0));
        for(let i=0;i<3;i++){
          const x=3.1+.43*i,h=i*.43;
          f.quad(teal,q(x*j,.77+h,.27),q((x+.121)*j,.77+h,.27),q((x+.121)*j,4.51-h,.27),q(x*j,4.51-h,.27));
        }
      }
    }
    for(const [c,y,h,d,b] of [[gold,10.96,11.064,.465,.57],[bone,11.064,11.32,.57,.57],[white,11.32,11.46,.57,.686]])
      f.quad(c,p(-5.6,y,d),p(5.6,y,d),p(5.6,h,b),p(-5.6,h,b));
    f.quad(ink,q(-4.8,5.1,0),q(4.8,5.1,0),q(4.8,11.5,0),q(-4.8,11.5,0));
    if(s<0)f.quad(ink,q(-1.82,0,0),q(1.82,0,0),q(1.82,5.1,0),q(-1.82,5.1,0));
    // Pleated shell in the tympanum. All ribs converge at one pearl.
    const scale=s<0?1:.92;
    const fan=(a,d,h)=>[d*sin(a)*scale,(s<0?4.94:5.47)+d*cos(a)*scale,s*((s<0?13.1:16.06)-h)];
    const o=fan(0,0,0);
    for(let j=-10;j<=10;j++){
      const a=j*.141,r=4.79-.32*abs(sin(a));
      const centre=fan(a,r,.26);
      f.tri(red,o,fan(a-.0705,r-.28,.02),centre,.92);
      f.tri(peach,o,fan(a+.0705,r-.28,.02),centre);
      f.tri(honey,o,fan(a-.006,r,.27),fan(a+.006,r,.27));
    }
  }
  // Cast-bronze steps below the sculpture. A shallow waterfall drops
  // directly into the bath and clears the front edge of the pedestal.
  f.lathe(0,-12.58,[[2.19,.06,navy],[2.19,.2,green],[2.18,.23,honey],[1.78,.24,bone],
    [1.74,.39,bone],[1.72,.43,gold],[1.46,.435,navy],[1.38,.52,teal],[.15,.52,teal]],36);
  // Give the sunburst its own curved niche. The cornice follows the rays
  // and returns into the masonry rather than ending at a square panel.
  const arc=(a,r,d)=>[r*cos(a),4.94+r*sin(a),-13.57+d];
  const rim=[[teal,4.84,0,4.84,.49],[honey,4.84,.49,4.93,.58],
    [bone,4.93,.58,5.08,.58],[gold,5.08,.58,5.16,.45],[green,5.16,.45,5.16,-1.62]];
  for(let i=0;i<32;i++){
    const a=PI*i/32,b=PI*(i+1)/32;
    f.tri(ink,[0,4.94,-13.57],arc(a,4.84,0),arc(b,4.84,0));
    for(const [c,r,d,t,e] of rim)
      f.quad(c,arc(a,r,d),arc(b,r,d),arc(b,t,e),arc(a,t,e),.88,1);
  }
  f.quad(ink,[-4.84,0,-13.57],[4.84,0,-13.57],[4.84,4.94,-13.57],[-4.84,4.94,-13.57]);
  for(const s of [-1,1]){
    for(const [c,r,d,t,e] of rim){
      const p=(r,d,h)=>[r*s,h,-13.57+d];
      f.quad(c,p(r,d,0),p(t,e,0),p(t,e,4.94),p(r,d,4.94),.59,.99);
    }
    for(let i=0;i<5;i++){
      const x=(2.46+i*.478)*s,h=1.8+i*.64;
      f.lathe(x,-13.21,[[.19,.06,navy],[.189,h,teal],[.185,h+.09,gold],[.18,h+.14,honey],[.01,h+.15,white]],10);
    }
  }
}
function canopy(room,f){
  // Pendentives lead into a scalloped drum, a ribbed dome and an oculus.
  const pt=(a,r,y)=>[16*sin(a)*r,y,15*cos(a)*r];
  const cove=(a,h)=>pt(a,1/Math.max(abs(sin(a)),abs(cos(a))),h);
  for(let i=0;i<80;i++){
    const a=tau*i/80,b=tau*(i+1)/80,mid=(a+b)/2;
    f.quad(blue,cove(a,11.43),cove(b,11.43),pt(b,.99,12.79),pt(a,.99,12.79),.72,1);
    f.quad(honey,cove(a,11.43),cove(b,11.43),cove(b,11.6),cove(a,11.6));
    f.tri(gold,pt(mid,.985,12.33),pt(a,.99,12.77),pt(b,.99,12.77));
    for(const [c,r,y,t,h] of [[gold,.99,12.79,.962,13.12],[white,.962,13.12,.958,13.29],
        [i%2?0xffedc9:green,.958,13.29,.958,14.99],[gold,.958,14.99,.94,15.16]]){
      f.quad(c,pt(a,r,y),pt(b,r,y),pt(b,t,h),pt(a,t,h));
    }
    for(let j=0;j<7;j++){
      const v=(t,k)=>pt(t,.94*cos(k*.188),15.16+6.62*sin(k*.188));
      f.quad(i%2?0x227775:0x399689,v(a,j),v(b,j),v(b,j+1),v(a,j+1),.72+.066*j,.78+.066*j);
      if(i%2===0){
        const edge=(t,k)=>pt(t,.94*cos(k*.188)-.0015,15.16+6.62*sin(k*.188)-.036);
        f.quad(honey,edge(a-.004,j),edge(a+.004,j),edge(a+.004,j+1),edge(a-.004,j+1));
      }
    }
    f.tri(0xfffdee,pt(a,.253,21.56),pt(b,.253,21.56),[0,21.56,0]);
  }
  f.lathe(0,0,[[3.39,21.45,gold],[3.92,21.4,honey],[4,21.59,gold]],48);
  // Open central lantern, seen in silhouette against the oculus.
  f.lathe(0,0,[[4.05,9.24,navy],[4.19,9.12,gold],[4.36,9.12,honey],[4.44,9.22,red],
    [4.45,9.46,red],[4.46,9.51,honey],[4.07,9.51,gold],[4.05,9.24,navy]],56);
  const bulb=new Stone(),pendants=[];
  bulb.lathe(0,0,[[.018,0,gold],[.063,.1,gold],[.181,.26,white,1.42],[.209,.48,white,1.62],[.16,.58,white,1.34],
    [.164,.63,honey],[.08,.74,gold],[.021,.82,navy],[.021,1.15,navy]],8);
  for(let i=0;i<24;i++){
    const a=tau*i/24;
    pendants.push([4.27*sin(a),8.036,4.27*cos(a)]);
    if(i%4===0){
      const end=(d,r,y)=>[sin(a+d)*r,y,cos(a+d)*r];
      f.quad(gold,end(-.009,4.26,9.5),end(.009,4.26,9.5),end(.012,3.76,21.45),end(-.012,3.76,21.45));
    }
  }
  for(const s of [-1,1])for(const z of [-12,-6,0,6,12]){
    const x=16*s;
    pendants.push([x,5.56,z]);f.lathe(x,z,[[.031,6.68,gold],[.031,10.31,gold]],6);
  }
  repeat(room,bulb.mesh(room,'Opal pendants'),pendants);
}

function pavement(c,w,h){
  c.translate(w/2,h/2);c.scale(w/46,h/36);
  c.fillStyle='#e1ceb0';c.fillRect(-23,-18,46,36);
  for(let i=-15;i<=15;i++)for(let j=-12;j<=12;j++){
    c.fillStyle=(i+j)%2?'#f2e6cb':'#e8dac0';c.fillRect(i*1.5+.009,j*1.5+.009,1.482,1.482);
    c.fillStyle='#7cab9e';star(c,i*1.5,j*1.5,.16,4,.69);c.fill();
  }
  function strip(y){
    for(const [d,b,s] of [[-.36,.72,'#233f4c'],[-.284,.568,'#bc8b57'],[-.246,.492,'#20645d']]){
      c.fillStyle=s;c.fillRect(-15.21,y+d,30.42,b);
    }
    for(let i=-15;i<=15;i++){
      star(c,i,y,.2,8,.63);c.fillStyle='#fbd9ae';c.fill();
      star(c,i+.5,y,.156,4,.52);c.fillStyle='#57a199';c.fill();
    }
  }
  strip(15);strip(-15);c.save();c.rotate(PI/2);strip(16);strip(-16);c.restore();
  for(let i=-1;i<=1;i+=2)for(const k of [-1,1]){
    c.save();c.translate(i*12,k*11.7);c.fillStyle='#b38753';star(c,0,0,1.78);c.fill();
    c.fillStyle='#20505a';star(c,0,0,1.64);c.fill();
    for(let j=0;j<8;j++){
      c.rotate(PI/4);c.fillStyle=j%2?'#e49377':'#f7daa4';
      c.beginPath();c.ellipse(0,.81,.186,.55,0,0,tau);c.fill();
    }
    c.restore();
  }
  const shade=c.createRadialGradient(0,0,10,0,0,24);
  shade.addColorStop(0,'rgba(41,79,90,0)');shade.addColorStop(1,'rgba(18,49,62,.59)');
  c.fillStyle=shade;c.fillRect(-23,-18,46,36);
  // Soft patches of patterned light along the side aisles, uninterrupted
  // quiet stone between bays and a contact shadow under the spring.
  for(const sign of [-1,1])for(let i=-3;i<=3;i++){
    c.save();c.translate(sign*22.35,36*i/7);c.scale(-sign,1);c.transform(1,.26,0,1,0,0);
    const light=c.createLinearGradient(0,0,9,0);
    light.addColorStop(0,'rgba(255,228,169,0)');light.addColorStop(.24,'rgba(255,235,171,.36)');
    light.addColorStop(1,'rgba(255,245,205,0)');
    c.fillStyle=light;
    for(let j=-2;j<=2;j++)c.fillRect(0,j*.46-.19,8.96,.38);
    c.restore();
  }
  const plinth=c.createRadialGradient(0,-12.58,1.98,0,-12.58,3.2);
  plinth.addColorStop(0,'rgba(2,31,42,.54)');plinth.addColorStop(1,'rgba(2,31,42,0)');
  c.fillStyle=plinth;c.fillRect(-3.3,-16,6.6,6.7);
  for(const list of [lounges,urns,stands])for(const [x,,z] of list){
    const seat=list===lounges;
    c.save();c.translate(x,z);c.scale(1,seat?1.68:1);
    const cast=c.createRadialGradient(0,0,.37,0,0,1.19);
    cast.addColorStop(0,'rgba(5,32,44,.55)');cast.addColorStop(1,'rgba(5,32,44,0)');
    c.fillStyle=cast;c.fillRect(-1.2,-1.2,2.4,2.4);c.restore();
  }
  for(const [x,z] of columns){
    const cast=c.createRadialGradient(x,z,.41,x,z,1.82);
    cast.addColorStop(0,'rgba(11,32,52,.65)');cast.addColorStop(1,'rgba(0,22,52,0)');
    c.fillStyle=cast;c.fillRect(x-2,z-2,4,4);
  }
}
function plunge(room,f){
  const floor=new Stone();
  const v=(a,y,r)=>[basin.rx*sin(a)*r,y,basin.rz*cos(a)*r];
  const corners=Math.atan2(23/basin.rx,18/basin.rz);
  const angles=Array.from({length:96},(_,i)=>i*tau/96);
  angles.push(corners,PI-corners,PI+corners,tau-corners);angles.sort((a,b)=>a-b);
  const edge=r=>angles.map(a=>{
    const [x,y,z]=v(a,.07,r??1/Math.max(abs(basin.rx*sin(a)/23),abs(basin.rz*cos(a)/18)));
    return floor.point([x,y,z],0xffffff,1,.5+x/46,.5-z/36);
  });
  const rim=edge(1.16),outside=edge();floor.band([...rim,rim[0]],[...outside,outside[0]]);
  floor.mesh(room,'Inlaid pavement',textile(1536,1280,pavement));
  // Tile along the circumference so the inlay stays sharp from paw height.
  // It occupies a hole in the pavement, on the exact same shared boundary.
  const fillet=new Stone();
  const tesserae=textile(256,160,(c,w,h)=>{
    for(const [y,l,s] of [[0,h,'#103d47'],[12,5,'#ddad71'],[23,6,'#e19373'],
        [37,86,'#286861'],[37,3,'#f0cf91'],[120,3,'#f0cf91'],[131,6,'#e19373'],[143,5,'#ddad71']]){
      c.fillStyle=s;c.fillRect(0,y,w,l);
    }
    for(const x of [0,128,256]){
      star(c,x,80,12,4,.61);c.fillStyle='#e6c07d';c.fill();
      if(x===256)continue;
      star(c,x+64,80,37,4,.56);c.fillStyle=x?'#ffe8ba':'#ef9786';c.fill();
      star(c,x+64,80,16,4,.5);c.fillStyle='#103d47';c.fill();
    }
  });
  tesserae.wrapS=T.RepeatWrapping;
  const pair=(a,r,t)=>fillet.point(v(a,.07,r),0xffffff,1,a*48/tau,t);
  const rows=[...angles,tau];
  fillet.band(rows.map(a=>pair(a,1.038,0)),rows.map(a=>pair(a,1.16,1)));
  fillet.mesh(room,'Mosaic border',tesserae);
  for(let j=0;j<angles.length;j++){
    const a=angles[j],b=angles[(j+1)%angles.length];
    for(const [u,y,r,h,c,k,l] of [[.774,-1.32,1,.068,0x18918e,.81,1.57],
      [1,.068,1.008,.091,gold,1,1],[1.008,.091,1.038,.07,white,1,1]]){
      f.quad(c,v(a,y,u),v(b,y,u),v(b,h,r),v(a,h,r),k,l);
    }
    f.tri(0x157d87,[0,-1.32,0],v(a,-1.32,.774),v(b,-1.32,.774));
  }
  // All the tall reflected shapes use a single surface and a tiny wave
  // offset. No extra camera or second draw of the architecture.
  const map=textile(768,768,(c,w,h)=>{
    c.translate(w/2,h/2);
    const sky=c.createRadialGradient(0,0,36,0,0,384);
    sky.addColorStop(0,'#80f7ea');sky.addColorStop(.58,'#42ded4');sky.addColorStop(1,'#138b99');
    c.fillStyle=sky;c.fillRect(-401,-401,802,802);
    for(let j=0;j<20;j++){
      c.rotate(PI/10);c.fillStyle='rgba(16,74,92,.35)';
      c.beginPath();c.moveTo(-15,390);c.lineTo(-3,206);c.lineTo(9,205);c.lineTo(12,390);c.fill();
      c.fillStyle='rgba(255,245,213,.27)';c.fillRect(-7,257,5,138);
      c.fillStyle='rgba(255,255,223,.32)';c.beginPath();c.ellipse(52,283,11,48,-.16,0,tau);c.fill();
    }
    for(let i=1;i<900;i++){
      const x=367*sin(3.93*i),z=376*cos(1.789*i);
      c.fillStyle='rgba(208,255,242,.22)';c.fillRect(x,z,5+8*sin(i*6),1.7);
    }
  });
  const material=localMaterial(new T.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:.57,map,side:T.DoubleSide}));
  const clock={value:0};
  material.onBeforeCompile=shader=>{
    shader.uniforms.tide=clock;
    shader.fragmentShader='uniform float tide;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 uvLake=vMapUv;
      float wake=sin(uvLake.y*129.+tide)*.0045+sin(uvLake.x*68.+uvLake.y*334.-tide*1.43)*.003;
      uvLake+=vec2(wake, sin(uvLake.y*237.-tide*1.29)*.004);
      diffuseColor*=texture2D(map,uvLake);`);
  };
  const water=new T.Mesh(new T.CircleGeometry(1,96),material);
  water.name='Thermal pool';water.userData.visitPanel=true;water.userData.airborne=true;
  water.scale.set(basin.rx,basin.rz,1);water.rotation.x=-PI/2;
  water.position.y=.055;room.add(water);
  return t=>clock.value=t*1.87;
}
export function* thermae(room){
  const f=new Stone();
  const glint=plunge(room,f);
  yield;
  gallery(room,f);
  palms(room);linens(room);ringStands(room);
  yield;
  canopy(room,f);
  f.mesh(room,'Vault and spring');
  return glint;
}
