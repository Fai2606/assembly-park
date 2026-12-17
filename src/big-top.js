import * as T from '../vendor/three.module.min.js';
import {Coach,driver,turn,coachwork,wheelWells,clearGlass} from './garage.js?v=54';
import {performer} from './performers.js?v=54';
import {roadShadow} from './town-car.js';
import {mobile,packSurface} from './mobile.js?v=43.6';

const {PI,sin,cos}=Math,sides=[-1,1];
const navy=0x173963,blue=0x245580,ink=0x142640,red=0xd53040,berry=0x942034,
  ivory=0xffefd1,gold=0xeab14f,light=0xffdf85,tyre=0x242637,wood=0x955437;
const axle=1.60,radius=.455,sill=1.237,floor=1.012,top=2.448;
const bays=[-1.702,-.615,.315,1.245,2.175];
function quad(m,c,a,b,d,e){m.tri(c,a,b,d);m.tri(c,a,d,e);}
function stripe(m,c,a,b){
  for(let j=1;j<a.length;j++)quad(m,c,a[j-1],a[j],b[j],b[j-1]);
}
function star(m,c,x,y,z,r){
  const pt=i=>[x+sin(i*PI/5)*(i%2?r*.46:r),y+cos(i*PI/5)*(i%2?r*.46:r),z];
  for(let i=0;i<10;i++)m.tri(c,[x,y,z],pt(i),pt(i+1));
}

function chassis(m){
  const skin=wheelWells(m,[-axle,axle],1,[[1.099,.519],[1.082,.549],[.966,.57]],1.09,.497,navy,.737,radius);
  coachwork(skin,[
    [.278,1.922,4.817,-.104,.16,ink],[.38,2,5.006,-.105,.153,navy],
    [.51,2,5.085,-.106,.148,navy],[.902,2,5.085,-.106,.148,navy],
    [1.04,1.98,5.02,-.096,.146,navy],[1.086,1.957,4.933,-.07,.149,gold],
    [1.13,1.942,4.835,-.035,.15,ivory],[1.185,1.945,4.603,.063,.145,ivory],
    [sill,1.93,4.472,.125,.125,navy],[sill,1.722,4.149,.115,.121,gold],
    [floor,1.703,4.206,.114,.12,ink]]);
  m.box(wood,0,floor+.049,.115,1.634,.098,4.078);
  for(const s of sides){
    m.block(ink,s*1.017,.278,0,.263,.074,1.982,.13);
    m.box(gold,s*1.142,.279,0,.017,.04,1.953);
    m.box(gold,s*1.003,.44,0,.014,.025,2.104);
    for(const z of [-.919,.919]){
      const pt=(a,b)=>[s*1.006,.727+a,z+b];
      quad(m,gold,pt(.117,0),pt(0,.076),pt(-.117,0),pt(0,-.076));
    }
    // Bullet lamps have their own necks ahead of the rounded corners.
    m.rod(navy,[s*.692,.81,-2.488],[s*.692,.81,-2.702],.128,.135,10);
    turn(m,mobile?14:18,[[-2.58,.135,navy],[-2.664,.191,navy],[-2.726,.19,gold],
      [-2.749,.151,light],[-2.768,.13,ivory],[-2.786,.075,0xfff5c7]],
      (z,u,v)=>[s*.692+u,.81+v,z],false);
    turn(m,12,[[2.315,.106,navy],[2.451,.113,gold],[2.467,.093,berry],[2.486,.073,0xf1333c]],
      (z,u,v)=>[s*.79+u,.755+v,z],false);
    m.rod(gold,[s*.486,.449,-2.568],[s*.486,.449,-2.746],.048);
    m.rod(gold,[s*.486,.449,2.32],[s*.486,.449,2.52],.048);
  }
  for(const end of sides){
    let last;
    for(const [x,q,a] of [[-.947,.229,-1.36],[-.891,.086,-.918],[-.794,.026,-.459],[-.65,0,0],
      [.65,0,0],[.794,.026,.459],[.891,.086,.918],[.947,.229,1.36]]){
      const r=Array.from({length:8},(_,i)=>[x+.065*cos(i*PI/4)*sin(a),
        .421+.081*sin(i*PI/4),end*((end<0?2.756:2.537)-q+.065*cos(i*PI/4)*cos(a))]);
      if(last)m.join(ivory,last,r);
      if(Math.abs(x)>.94)for(let j=1;j<7;j++)m.tri(ivory,r[0],r[j],r[j+1]);
      last=r;
    }
  }
  // Tall coach radiator with a softly shouldered crown.
  const soft=t=>Math.sign(t)*Math.pow(Math.abs(t),.61);
  turn(m,24,[[-2.432,1,navy],[-2.672,1,gold],[-2.7,.925,light],[-2.698,.883,ink]],
    (z,u,v)=>[(.389+.04*v)*soft(u),.761+.286*soft(v),z],false);
  for(let j=-4;j<=4;j++)m.rod(gold,[j*.066,.544+.0032*j*j,-2.707],[j*.066,.995-.002*j*j,-2.707],.012,.012,5);
  turn(m,14,[[-2.684,.131,gold],[-2.731,.132,gold],[-2.739,.11,red]],(z,u,v)=>[u,.959+v,z],false);
  star(m,ivory,0,.959,-2.742,.091);
  // Rear spare in a zipped canvas cover, and a narrow folding ladder.
  turn(m,20,[[2.376,.34,ink],[2.495,.413,navy],[2.598,.41,navy],[2.63,.376,gold],
    [2.634,.346,red],[2.642,.289,red]],(z,u,v)=>[-.17+u,.985+v,z],false);
  star(m,ivory,-.17,.985,2.648,.214);
  for(const x of [.344,.678]){
    m.rod(light,[x,.445,2.574],[x,2.361,2.574],.027,.027,8);
    for(const y of [.566,2.309])m.rod(gold,[x,y,2.575],[x,y,2.266],.026);
  }
  for(let j=0;j<8;j++)m.rod(gold,[.344,.576+j*.243,2.574],[.678,.576+j*.243,2.574],.022,.022,6);
}

// Painted openings are holes through the coach, with a real return
// between the outer moulding and the darker inner wall.
function gallery(m){
  for(const s of sides){
    for(let j=1;j<bays.length;j++){
      const a=bays[j-1],b=bays[j],z=(a+b)/2,w=(b-a)/2;
      const arch=(x,t,h)=>{
        const row=[[x*s,sill,a+t]];
        for(let k=0;k<=10;k++)row.push([x*s,1.945+h*sin(k*PI/10),z-(w-t)*cos(k*PI/10)]);
        return [...row,[x*s,sill,b-t]];
      };
      const inside=arch(.866,.072,.358),lip=arch(.951,.072,.358);
      const line=arch(.951,.048,.382),edge=line.map(([x,y,d],i)=>[x,i<2||i>10?y:top,i<2?a:i>10?b:d]);
      edge[1][1]=edge[11][1]=top;
      stripe(m,blue,inside,lip);stripe(m,light,lip,line);stripe(m,navy,line,edge);
      stripe(m,navy,edge.map(([,y,d])=>[s*.866,y,d]),inside);
    }
    for(const z of bays.slice(1,-1)){
      m.rod(gold,[s*.97,1.246,z],[s*.97,1.904,z],.022,.022,6);
      m.rod(gold,[s*.967,1.209,z],[s*.967,1.326,z],.051,.035,8);
      m.rod(gold,[s*.967,1.875,z],[s*.967,1.951,z],.035,.056,8);
    }
  }
}

function cab(m,glass){
  for(const s of sides){
    // Upright corner posts, swept windshield, and rounded observation tail.
    const post=(y,k)=>{
      const z=-2.078+.193*k;
      return [[.951*s,y,bays[0]],[.931*s,y,-1.799],[.877*s,y,z*.53-.863],[.772*s,y,z+.028],[.677*s,y,z]];
    };
    const low=post(sill,0),high=post(top,1);
    stripe(m,navy,low,high);
    const back=y=>[[.951*s,y,2.175],[.936*s,y,2.248],[.898*s,y,2.301],[.835*s,y,2.339],[.77*s,y,2.35]];
    stripe(m,navy,back(sill),back(top));
    const screen=(k,w)=>[s*w,sill+(top-sill)*k,-2.078+.193*k];
    const cut=(a,b,u,v,mat,c)=>quad(mat,c,screen(a,u),screen(b,u),screen(b,v),screen(a,v));
    cut(0,.058,0,.677,m,navy);cut(.058,.08,0,.677,m,gold);
    cut(.08,.89,0,.677,glass,ivory);
    cut(.89,1,0,.677,m,navy);
    m.rod(gold,[s*.864,1.63,-1.812],[s*1.09,1.76,-1.89],.022);
    turn(m,12,[[-1.935,.07,navy],[-1.89,.095,gold],[-1.874,.081,ivory]],
      (d,x,y)=>[s*1.095+x,1.78+1.26*y,d]);
  }
  for(const [y,h,c] of [[sill,1.45,navy],[1.45,1.49,gold],[1.49,2.144,null],[2.144,2.187,gold],[2.187,top,navy]])
    quad(c?m:glass,c||ivory,[-.77,y,2.35],[.77,y,2.35],[.77,h,2.35],[-.77,h,2.35]);
}

// Continuous canvas over curved ribs. The scallop follows the same pitch
// as the stripes. The narrow gold piping is a separate strip, not a decal.
function awning(m){
  const start=-2.023,end=2.459,count=9,pitch=(end-start)/count;
  const profile=z=>Array.from({length:17},(_,i)=>{
    const a=PI*i/16;
    return [-1.078*cos(a),top+.384*sin(a),z];
  });
  for(let i=0;i<count;i++){
    const a=start+i*pitch,b=a+pitch,c=i%2?ivory:red;
    stripe(m,c,profile(a),profile(b));
    for(const s of sides){
      const edge=Array.from({length:7},(_,j)=>[s*1.078,top-.053-.119*sin(PI*j/6),a+pitch*j/6]);
      stripe(m,c,edge,edge.map(([x,,z])=>[x,top,z]));
      stripe(m,gold,edge,edge.map(([x,y,z])=>[x,y-.021,z]));
    }
  }
  for(const z of [start,end]){
    const hoop=profile(z),inner=hoop.map(([x,y,d])=>[x*.963,top+(y-top)*.898,d]);
    stripe(m,gold,hoop,inner);
    for(let i=1;i<inner.length-1;i++)m.tri(navy,inner[0],inner[i],inner[i+1]);
    const d=z<0?-1:1;
    m.block(navy,0,top-.053,z-d*.076,2.113,.11,.158,.08);
    star(m,gold,0,top+.149,z+d*.005,.123);
    for(const s of sides)for(let j=0;j<2;j++)
      star(m,ivory,s*(.34+j*.28),top+.134-j*.028,z+d*.006,.063-j*.016);
  }
  for(const s of sides)m.box(navy,s*.944,top-.045,.207,.103,.098,4.341);
}

// The pennants stream aft. Rows share a pole seam; the last two are
// shorter at the centre to form a swallow tail.
function flags(car,m){
  const cloth=new Coach(car);
  for(const s of sides){
    const x=.754*s,z=-1.52;
    m.rod(gold,[x,2.669,z],[x,3.434,z],.019,.019,7);
    m.rod(light,[x,3.407,z],[x,3.479,z],.047,.017,8);
    const row=i=>[0,.1,.5,.9,1].map(t=>[x,3.396-t*.363,z+i*(.778-.18*(1-Math.abs(2*t-1)))/7]);
    for(let j=0;j<7;j++){
      const a=row(j),b=row(j+1);
      for(let k=0;k<4;k++)quad(cloth,k===0||k===3?gold:k===1?red:ivory,a[k],b[k],b[k+1],a[k+1]);
    }
  }
  const mesh=cloth.finish().children.at(-1),g=mesh.geometry,p=g.attributes.position,base=p.array.slice();
  mesh.name='Swallowtails';
  p.setUsage(T.DynamicDrawUsage);
  return d=>{
    for(let i=0;i<p.count;i++){
      const x=base[3*i],z=base[3*i+2]+1.52,a=9*z-d*1.68+x;
      p.setX(i,x+.138*z*sin(a));p.setY(i,base[3*i+1]-.081*z+.041*z*sin(a+.9));
    }
    p.needsUpdate=true;
  };
}

function wheels(car){
  const pair=new T.Group(),m=new Coach(pair);
  for(const s of sides){
    turn(m,mobile?16:20,[[.758,.371,tyre],[.794,.438,tyre],[.841,radius,tyre],[.999,radius,tyre],
      [1.046,.42,tyre],[1.055,.341,tyre],[1.057,.278,ivory],[1.066,.257,gold],
      [1.062,.182,red],[1.096,.131,red],[1.116,.093,gold]],(x,y,z)=>[s*x,y,s*z]);
    for(let i=0;i<6;i++){
      const a=i*PI/3;
      m.rod(light,[s*1.058,.216*sin(a),.216*cos(a)],[s*1.075,.216*sin(a),.216*cos(a)],.019,.019,5);
    }
  }
  m.finish([red]);
  const rear=pair.clone();
  pair.name='Front wheels';rear.name='Rear wheels';
  pair.position.set(0,radius,-axle);rear.position.set(0,radius,axle);
  car.add(pair,rear);
  return distance=>{pair.rotation.x=rear.rotation.x=-distance/radius;};
}

// Lettered coachboards on the flat panels, clear of the wheel openings.
function lettering(car){
  const c=document.createElement('canvas');c.width=768;c.height=192;
  const g=c.getContext('2d');g.translate(384,96);
  g.fillStyle='#fff2c9';g.textAlign='center';g.textBaseline='middle';
  for(let i=0;i<6;i++){
    const a=(i-2.5)/2.5;g.save();g.translate((i-2.5)*102,1+16*a*a);g.rotate(.116*a);
    g.font='bold 134px Georgia,serif';g.fillText('CIRCUS'[i],0,0,101);g.restore();
  }
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  const plate=new T.PlaneGeometry(1.83,.458),mat=new T.MeshLambertMaterial({map:tex,alphaTest:.35});
  for(const s of sides){
    const obj=new T.Mesh(plate,mat);obj.position.set(1.008*s,.754,0);obj.rotation.y=s*PI/2;car.add(obj);
  }
}

// One static cast batch. Use the real Park meshes and their own normals.
// No steering wheel, the driver wears the usual induction cap.
function riders(car){
  const pieces=[],p=new T.Vector3(),n=new T.Vector3(),rgb=[],pos=[],nor=[],indices=[];
  const crew=[
    ['Bear',.61,.233,floor+.098,-1.078,0],
    ['goose',.812,.239,floor+.098,-.129,1.77],
    ['pig',.755,-.205,floor+.098,.782,-1.646],
    ['doe',.549,.294,floor+.098,1.715,1.66]
  ];
  for(const [kind,scale,x,y,z,yaw] of crew){
    const obj=kind==='Bear'?driver(kind):performer(new T.Group(),kind,1.2,0).body;
    obj.scale.setScalar(scale);obj.position.set(x,y,z);obj.rotation.y=yaw;
    obj.updateMatrixWorld(true);
    const start=pos.length/3;
    obj.traverseVisible(o=>{
      if(!o.isMesh)return;
      const {index,attributes:a}=o.geometry,offset=pos.length/3;
      for(let i=0;i<a.position.count;i++){
        p.fromBufferAttribute(a.position,i).applyMatrix4(o.matrixWorld).toArray(pos,pos.length);
        n.fromBufferAttribute(a.normal,i).transformDirection(o.matrixWorld).toArray(nor,nor.length);
        p.fromBufferAttribute(a.color,i).toArray(rgb,rgb.length);
      }
      for(let i=0;i<(index?.count??a.position.count);i++)indices.push(offset+(index?index.getX(i):i));
    });
    pieces.push({kind,start,end:pos.length/3});
  }
  const g=new T.BufferGeometry();
  for(const [key,arr] of [['position',pos],['normal',nor],['color',rgb]])g.setAttribute(key,new T.Float32BufferAttribute(arr,3));
  g.setIndex(indices);
  const cast=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  cast.name='Travelling company';cast.userData.pieces=pieces;car.add(cast);
  return cast;
}

// At island-map scale the lettering is only a couple of pixels high.
// Keep the roof pitch, open bays and coloured silhouettes in one draw.
function mapCoach(car){
  const m=new Coach(car);
  m.block(navy,0,.756,-.095,1.964,.852,4.978,.185);
  m.box(ivory,0,1.153,-.116,1.977,.145,4.853);
  m.box(wood,0,1.234,.102,1.72,.022,4.085);
  for(const s of sides){
    for(const z of bays)m.box(navy,s*.896,1.82,z,.1,1.2,.123);
    for(const z of [-axle,axle])
      turn(m,10,[[.78,radius,tyre],[1.072,radius,tyre],[1.083,.297,ivory],[1.09,.254,red]],
        (x,y,w)=>[s*x,radius+y,z+w],false);
    m.box(gold,s*.754,3.036,-1.52,.057,.755,.053);
    for(const j of [0,1])m.box(j?ivory:red,s*.754,3.293-j*.178,-1.15,.036,.178,.747);
    m.box(navy,s*.831,1.82,-1.83,.201,1.227,.316);
    turn(m,8,[[-2.53,.188,gold],[-2.76,.175,ivory]],(z,x,y)=>[.692*s+x,.81+y,z],false);
  }
  m.box(navy,0,1.78,2.257,1.838,1.15,.175);
  m.box(ink,0,.788,-2.617,.74,.53,.123);
  turn(m,10,[[2.36,.401,navy],[2.628,.401,navy],[2.643,.356,red]],(z,x,y)=>[x-.17,.979+y,z],false);
  for(const [x,y,z,r,c] of [[.23,1.56,-1.28,.35,0x794436],[.36,1.54,-.13,.264,ivory],
    [-.31,1.55,.78,.316,0xe9898a],[.32,1.62,1.71,.312,0xad6941]]){
    turn(m,6,[[y-r,.6*r,c],[y,r,c],[y+r,.6*r,c]],(h,u,v)=>[x+1.37*u,h,z+v]);
  }
  const row=z=>Array.from({length:9},(_,i)=>[-1.078*cos(PI*i/8),top+.384*sin(PI*i/8),z]);
  for(let i=0;i<9;i++){
    const a=-2.023+4.482*i/9,b=a+4.482/9,c=i%2?ivory:red;
    stripe(m,c,row(a),row(b));
    for(const s of sides)quad(m,c,[s*1.078,top,a],[s*1.078,top,b],[s*1.078,2.302,b],[s*1.078,2.302,a]);
  }
  for(const z of [-2.023,2.459]){
    const hoop=row(z);
    for(let i=1;i<8;i++)m.tri(navy,hoop[0],hoop[i],hoop[i+1]);
  }
  m.box(navy,0,2.392,.218,1.947,.112,4.456);
  const mesh=m.finish().children.at(-1);mesh.name='Map coach';mesh.visible=false;
  return mesh;
}

export function bigTop(withMap=false){
  const car=new T.Group(),m=new Coach(car),glass=new Coach(car);
  car.name='The Big Top';
  chassis(m);gallery(m);cab(m,glass);awning(m);
  const wave=flags(car,m),roll=wheels(car);
  const shell=m.finish([navy,red]).children.at(-1);shell.name='Coachwork';
  const pane=glass.finish().children.at(-1);pane.name='Screens';pane.material=clearGlass;
  lettering(car);riders(car);
  const contact=roadShadow();contact.scale.set(1.31,1,1.65);car.add(contact);
  const close=car.children.slice(),map=withMap?mapCoach(car):null;
  Object.assign(car.userData,{length:2.82,width:1.19,height:3.48,
    roll(d){if(!map?.visible){wave(d);roll(d);}},
    detail(px){
      if(!map)return;
      const far=px<(map.visible?10:7.5);
      if(map.visible===far)return;
      map.visible=far;
      for(const node of close)node.visible=!far;
    }
  });
  car.userData.roll(0);
  if(mobile)car.traverse(o=>{if(o.isMesh)packSurface(o.geometry);});
  return car;
}
