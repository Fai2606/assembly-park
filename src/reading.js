import {prop} from './prop.js';
import * as T from '../vendor/three.module.min.js';
import {Figure,finish,group,drum,oval,hose,sides,navy,bronze,cream,ivory,petrol,sea,wine,PI,tau,sin,cos} from './works.js?v=54';

// Shared bookbinder's die. The spine is a separate curved strip. Paper,
// boards, cloth, slipcases and the actual cabinet have different depths.
function bindings(parent){
  const cv=document.createElement('canvas');cv.width=1024;cv.height=512;
  const c=cv.getContext('2d');
  const titles=['Orchids','THE SOUND','MARINE LIFE','MAMMALIA','Tides','THE ATLAS','FORMS','The Moon',
    'WILD SEEDS','TRAJECTORIES','DIATOMS','OCEANIA','The Pavilion','NIGHT WATCH','FOLIO','PELAGIC'];
  titles.forEach((t,i)=>{
    c.save();c.translate(i*64,0);
    const c1=c.createLinearGradient(0,0,64,0);
    for(const [u,k] of [[0,103],[.12,203],[.36,255],[.77,231],[1,132]])c1.addColorStop(u,'rgb('+[k,k,k]+')');
    c.fillStyle=c1;c.fillRect(0,0,64,512);
    c.fillStyle='#231607';
    for(const y of [21,26,423,478])c.fillRect(5,y,54,3);
    c.font='bold 24px Georgia';c.textAlign='center';
    c.fillText(['I','II','IV','V'][i%4],32,462);
    c.translate(32,225);c.rotate(PI/2);c.font=(i%4?'bold ':'italic ')+'30px Georgia';
    c.fillText(t,0,10,338);c.restore();
  });
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const xyz=[],uv=[],rgb=[],indices=[];
  return {
    add(x,y,z,w,h,tint,i,lean){
      const start=xyz.length/3,col=new T.Color(tint);
      for(let a=0;a<=2;a++){
        for(let j=0;j<2;j++){
          xyz.push(x+(a-1)*w/2+j*lean,y+h*j,z-(a===1?.012:0));
          rgb.push(col.r,col.g,col.b);
          uv.push((i*64+3+29*a)/1024,.008+j*.984);
        }
        if(a===2)break;
        const p=start+a*2;
        indices.push(p,p+1,p+2,p+2,p+1,p+3);
      }
    },
    finish(){
      const geo=new T.BufferGeometry();
      for(const [k,v,n] of [['position',xyz,3],['uv',uv,2],['color',rgb,3]])geo.setAttribute(k,new T.Float32BufferAttribute(v,n));
      geo.setIndex(indices);geo.computeVertexNormals();
      const cloth=new T.Mesh(geo,new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide}));
      cloth.name='Gilt library spines';parent.add(cloth);
    }
  };
}
const walnut=0x764834,edge=0xad7052,shadow=0x3e251f,linen=0xdacbab,gilt=0xd7a568;
const covers=[0x36716e,0x833f37,0xaf594a,0x395468,0x91a391,0xe2d3af,0xca9e54,0x935161,0x497671];
function stacks(parent,f,l){
  let seed=593;const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const cloth=bindings(parent),z=15.03;
  f.box(shadow,21,3.14,15.423,19.18,6.12,.124);
  for(const [y,w,h,d,c] of [[.16,19.24,.28,.81,shadow],[.33,19.38,.07,.95,edge],
    [.82,19.12,.96,.78,walnut],[1.31,19.39,.092,.97,edge],[6.17,19.29,.13,.95,walnut],
    [6.28,19.46,.081,1,edge],[6.34,19.53,.044,1.1,gilt]]){
    f.box(c,21,y,z,w,h,d);
  }
  for(let i=0;i<=6;i++){
    const x=11.49+i*3.17;
    f.box(walnut,x,3.68,z,.114,4.83,.81);
    f.box(edge,x,3.72,z-.408,.069,4.75,.022);
    if(i===6)break;
    const mid=x+1.585;
    for(const s of sides){
      f.box(shadow,mid+s*.77,.819,14.629,1.51,.79,.06);
      f.box(0x894e38,mid+s*.77,.819,14.592,1.405,.68,.042);
      f.box(edge,mid+s*.77,.819,14.567,1.315,.58,.021);
      oval(f,gilt,mid+s*.191,.91,14.489,.047,.047,.085);
    }
    for(let j=0;j<6;j++){
      const y=1.39+.786*j;
      f.box(walnut,mid,y-.031,z,3.06,.062,.759);
      f.box(gilt,mid,y-.021,z-.381,3.01,.012,.007);
      let left=x+.089;const end=x+3.081,flat=(i+j*2)%4===1;
      if(flat){
        for(let k=0;k<5;k++){
          const xc=left+.389+.019*sin(i+k),yc=y+.05+k*.095;
          f.box(covers[(i+j+k)%9],xc,yc,15.066,.66,.094,.47);
          f.box(linen,xc,yc,14.827,.609,.066,.013);
        }
        left+=.869;
      }
      while(left<end-.126){
        const tone=covers[Math.floor(random()*9)];
        const set=random()<.32?4:1,edition=Math.floor(random()*16);
        const h=.439+random()*.253,w=.046+.066*random(),d=h*.655,front=14.783+random()*.112;
        for(let k=0;k<set&&left+w<end;k++){
          const xc=left+w/2,tilt=left+.43>end&&random()<.23?Math.min(.145,end-left-w):0;
          const rim=(dy,r)=>[[xc-r+dy*tilt,y+h*dy,front],[xc-r+dy*tilt,y+h*dy,front+d],[xc+r+dy*tilt,y+h*dy,front+d],[xc+r+dy*tilt,y+h*dy,front]];
          const a=rim(0,w*.499),b=rim(1,w*.499);
          // Leave the front face for the curved, printed cloth.
          for(let n=0;n<3;n++){
            f.tri(tone,a[n],b[n],b[n+1]);f.tri(tone,a[n],b[n+1],a[n+1]);
          }
          f.tri(linen,b[0],b[1],b[2]);f.tri(linen,b[0],b[2],b[3]);
          cloth.add(xc,y,front,w,h,tone,edition,tilt);
          left+=w+.004+tilt;
        }
        if(random()<.05)left+=.086;
      }
    }
    f.rod(bronze,[mid,6.19,14.68],[mid,6.45,14.12],.028);
    f.rod(gilt,[mid-.61,6.43,14.106],[mid+.61,6.43,14.106],.093);
    l.box(0xffe3b2,mid,6.355,14.131,1.143,.04,.071);
  }
  cloth.finish();
}
function standard(f,l,x,z){
  drum(f,navy,x,.114,z,.461,.05,.459);
  drum(f,bronze,x,.164,z,.46,.115,.164);
  drum(f,gilt,x,.279,z,.04,2.74);
  drum(f,bronze,x,2.424,z,.074,.22,.047);
  for(let i=0;i<48;i++){
    const edge=(j,r,y)=>[x+sin(j*PI/24)*(r+(j%2)*.026),y,z+cos(j*PI/24)*(r+(j%2)*.026)];
    const a=edge(i,.602,2.585),b=edge(i+1,.602,2.585),c=edge(i,.36,3.26),d=edge(i+1,.36,3.26);
    const k=i%2?0xffe4b0:0xe6b685;
    l.tri(k,a,b,c);l.tri(k,b,c,d);
    if(i%12===0)f.rod(bronze,[x,3.192,z],c,.009);
  }
  drum(f,bronze,x,3.252,z,.389,.021,.387,48);
  drum(f,bronze,x,2.573,z,.633,.021,.631,48);
  oval(f,gilt,x,3.334,z,.047,.09,.047);
  oval(l,0xffedc9,x,2.714,z,.153,.207,.153);
  drum(f,bronze,x+.178,2.3,z,.007,.31);oval(f,gilt,x+.178,2.294,z,.024);
}
export function readingRoom(parent,f,l){
  const bookcase=prop(parent,'Bookcase'),shelves=new Figure(bookcase),lights=new Figure(bookcase);
  stacks(bookcase,shelves,lights);finish(shelves,lights);
  for(const [u,v] of [[15.4,12.37],[26.59,4.23]]){
    const lamp=prop(parent,'Reading lamp'),stand=new Figure(lamp),lit=new Figure(lamp);
    standard(stand,lit,u,v);finish(stand,lit);
  }
  coffeeTable(new Figure(prop(parent,'Tea table')));
}
function coffeeTable(f){
  for(const [y,h,r,a,c] of [[.102,.094,.91,.748,walnut],[.196,.493,.42,.276,bronze],
    [.689,.109,.276,1.72,walnut],[.798,.036,1.723,1.723,gilt],[.834,.063,1.732,1.73,ivory]]){
    drum(f,c,22,y,7,r,h,a,48);
  }
  for(const [u,v,s] of [[21.23,6.61,-1],[22.86,6.5,1],[21.016,7.73,-1]]){
    drum(f,cream,u,.897,v,.206,.024,.255);
    drum(f,gilt,u,.92,v,.254,.009);
    drum(f,cream,u,.927,v,.247,.006);
    drum(f,petrol,u,.934,v,.081,.037,.113);
    drum(f,sea,u,.97,v,.113,.158,.137);
    drum(f,cream,u,1.128,v,.138,.012);
    drum(f,walnut,u,1.14,v,.122,.003);
    hose(f,[sea],.014,[[u+s*.122,1.096,v],[u+s*.209,1.107,v],[u+s*.197,1.028,v],[u+s*.103,.984,v]],12);
    f.rod(navy,[u-.118,.949,v+.12],[u+.214,.95,v+.151],.009);oval(f,bronze,u+.203,.95,v+.151,.047,.008,.028);
  }
  for(let i=0;i<3;i++){
    const x=22.27+i*.065,z=7.54-i*.061;
    f.box(wine,x,.93+i*.067,z,.814,.064,.574);
    f.box(linen,x,.93+i*.067,z-.008,.796,.046,.582);
  }
  f.box(0x305152,22.4,1.1,7.42,.673,.012,.429);
  for(const s of sides)f.box(gilt,22.4,1.109,7.42+s*.155,.42,.006,.022);
  f.finish();
}
