// Painted toys carried by the two coastal lanes. The traffic controller
// supplies metres travelled in local +Z, including stops and reversals.
import * as T from '../vendor/three.module.min.js';
import {Figure} from './menagerie.js?v=54';
import {coast,da} from './land.js?v=43.6';

const {sin,cos,PI}=Math,sides=[-1,1];
const ivory=0xfff4d7,brass=0xe9ad4b,ruby=0xb6223e,scarlet=0xdd3c48;
const navy=0x182c44,tyre=0x233348,jade=0x127771,lagoon=0x2c9990;

function joint(parent,name,y,z){
  const g=new T.Group();g.position.set(0,y,z);g.name=name;parent.add(g);
  return g;
}

// A pair shares one moving draw call. The two wheels are geometrically
// separate, each with a short spindle ending in its own hoof or socket.
function wheels(parent,r,z,x,stub,paint){
  const axle=joint(parent,'Wheel pair',r,z),m=new Figure(axle);
  for(const s of sides){
    const ring=(rows,n,ends)=>m.surface(([, ,tint])=>tint,n,rows,
      ([p,k],u,v)=>[s*(x+p),r*k*u,-s*r*k*v],ends);
    ring([[stub-x,.21,brass],[-.08,.21,brass]],10,[0]);
    ring([[-.112,.85,tyre],[-.089,.963,tyre],[-.056,1,tyre],
      [.059,1,tyre],[.113,.887,tyre],[.11,.866,ivory],
      [.11,.757,ivory],[.113,.726,brass],[.103,.649,paint]],20,[0]);
    // The painted sunburst is the face of the hub, with no coplanar decal.
    const at=(a,p,t)=>[s*(x+p),r*t*cos(a),-s*r*t*sin(a)];
    for(let j=0;j<20;j++){
      const a=j*PI/10,b=(j+1)*PI/10;
      const p=at(a,.103,.649),q=at(b,.103,.649);
      const u=at(a,.124,.245),v=at(b,.124,.245);
      m.tri(j%2?paint:brass,p,u,v);m.tri(paint,p,v,q);
    }
    ring([[.119,.207,brass],[.146,.26,brass],[.161,.209,brass],
      [.164,.156,navy],[.179,.11,navy]],10,[1]);
  }
  m.finish();
  return axle;
}

// The asphalt uses radial cross-sections. On a bending climb the road
// tangent is not perpendicular to those sections. Fit a plane through the
// four contacts without tilting or moving the traffic collision frame.
function runningGear(car,chassis,r,end,side,stub){
  const fore=wheels(chassis,r,end,side,stub,ruby),hind=fore.clone();
  hind.position.z=-end;chassis.add(hind);
  const {position:p}=car;
  function height(points,dir,x,z){
    const station=points.length+dir*Math.atan2(z,x)/da;
    const i=Math.floor(station);
    return T.MathUtils.lerp(points[i%points.length].y,points[(i+1)%points.length].y,station-i);
  }
  car.userData.alignWheels=(points,t)=>{
    const x=p.x-coast.x,z=p.z-coast.z,h=Math.hypot(t.x,t.z);
    const dir=Math.sign(x*t.z-z*t.x),u=end*t.x,v=end*t.z;
    const dx=side*t.z/h,dz=-side*t.x/h;
    const fl=height(points,dir,x+u-dx,z+v-dz),fr=height(points,dir,x+u+dx,z+v+dz);
    const bl=height(points,dir,x-u-dx,z-v-dz),br=height(points,dir,x-u+dx,z-v+dz);
    const pitch=Math.atan(((bl+br-fl-fr)/(4*end)+t.y)*h);
    const bank=Math.atan((fr+br-fl-bl)*h/(4*side));
    chassis.rotation.set(pitch,PI,bank,'YXZ');
    // The lane samples are .013 above the deck. Allow .002 tyre compression.
    chassis.position.y=((fl+fr+bl+br)*.25-p.y-.015)*h;
  };
  return d=>{fore.rotation.x=hind.rotation.x=d/r;};
}

// Lobed blanket draped over the ribs. Trim and diamonds occupy neighbouring
// facets of the same cloth, so the coloured faces cannot shimmer.
function caparison(m,cloth,seat){
  const x0=-.25,step=.282;
  for(const s of sides){
    const at=(i,x,y)=>[x*s,y,x0+(i-2)*step];
    const trim=Array.from({length:5},(_,j)=>[
      [0,3.228],[.385,3.15],[.607,2.931],[.686,2.818],
      [.726,2.372],[.717,2.264+(j%2?.005:.079)],[.718,2.216+(j%2?.005:.079)]
    ].map(([x,y])=>at(j,x,y)));
    // Weave the original number 7 into the middle two panels. Reverse the
    // direction along the flank so the number reads correctly on both sides.
    const patch=(v,w,l,r,a,b,tint)=>{
      const uv=(u,v)=>at(2+s*(1-2*u),.686+.04*v,2.818-.446*v);
      const p=uv(l,v),q=uv(r,v),u=uv(a,w),t=uv(b,w);
      m.tri(tint,p,u,t);m.tri(tint,p,t,q);
    };
    const stripe=(v,w,l,r,a,b)=>{
      patch(v,w,0,l,0,a,cloth);patch(v,w,l,r,a,b,ivory);patch(v,w,r,1,b,1,cloth);
    };
    patch(0,.082,0,1,0,1,cloth);
    stripe(.082,.254,.226,.774,.206,.774);
    stripe(.254,.921,.594,.774,.303,.487);
    patch(.921,1,0,1,0,1,cloth);
    for(let i=0;i<4;i++){
      const end=i===0||i===3;
      const a=trim[i],b=trim[i+1];
      for(let k=0;k<a.length-1;k++){
        const tint=k===5?brass:k<2?seat:cloth;
        if(k===3){
          if(!end)continue;
          const points=[a[k],b[k],b[k+1],a[k+1]];
          const dot=(u,v)=>at(i+u,.686+.04*v,2.818-.446*v);
          const diamond=[dot(.5,.202),dot(.857,.5),dot(.5,.798),dot(.143,.5)];
          for(let j=0;j<4;j++){
            const next=(j+1)%4;
            m.tri(cloth,points[j],diamond[j],points[next]);
            m.tri(cloth,points[next],diamond[j],diamond[next]);
          }
          m.tri(brass,diamond[0],diamond[1],diamond[2]);m.tri(brass,diamond[0],diamond[2],diamond[3]);
        }else{
          m.tri(tint,a[k],a[k+1],b[k]);m.tri(tint,b[k],a[k+1],b[k+1]);
        }
      }
      if(end){
        const pts=i?b:a;
        m.sweep(brass,pts.slice(2).map(p=>[...p,.022]),6);
      }
    }
  }
  // Raised cantle and pommel of the varnished seat.
  m.barrel(seat,[[-.922,3.008,3.306,.61],[-.848,3.005,3.409,.859],[-.757,3.012,3.367,.956],
    [-.594,3.022,3.27,.925],[-.234,3.025,3.246,.858],[.091,3.039,3.281,.765],
    [.262,3.072,3.383,.696],[.372,3.126,3.343,.62]],12);
}

export function woodenHorse(car,chassis,white){
  const m=new Figure(chassis),coat=white?0xfff9e7:0x4f637b,oak=white?0xe0cda8:0x364758;
  const mane=white?0x587082:0x1e3046,lock=white?0x758f9a:0x2c435a;
  const cloth=white?jade:0x9a213a,leather=white?0x612f34:0x452632;
  // A carved fairground horse, quite separate from the grazing horse rig.
  // The haunch and withers are higher than the dip under the seat.
  // Tip each successive section from vertical to horizontal, letting chest
  // and neck share the skin even at a grazing angle. Each row describes
  // the point on the crest, the point on the underside, then the half-width.
  const carving=[
    [-1.749,2.713,-1.749,2.306,.205],[-1.652,2.934,-1.652,2.061,.44],
    [-1.454,3.114,-1.454,1.879,.602],[-1.17,3.204,-1.17,1.823,.667],
    [-.879,3.158,-.879,1.818,.631],[-.601,3.096,-.601,1.773,.601],
    [-.147,3.069,-.147,1.718,.614],[.019,3.086,.347,1.71,.637],
    [.058,3.12,.691,1.742,.661],[.089,3.162,.983,1.792,.674],
    [.108,3.208,1.243,1.924,.658],[.129,3.265,1.42,2.121,.634],
    [.146,3.313,1.485,2.376,.601],[.17,3.378,1.504,2.629,.565],
    [.199,3.462,1.472,2.911,.519],[.242,3.565,1.409,3.223,.462],
    [.321,3.769,1.34,3.614,.399],[.449,3.978,1.381,3.978,.343],
    [.658,4.274,1.47,4.274,.317],[.905,4.469,1.553,4.469,.275],
    [1.131,4.573,1.525,4.573,.188]];
  m.surface(coat,16,carving,([back,high,front,low,r],u,v)=>
    [u*r,(high+low-(high-low)*v)/2,(front+back+(front-back)*v)/2],[0]);
  const shoulders=m.xyz.length/3,limbs=[];
  // One scalloped crest. The light line along the ridge and the notches
  // between locks belong to the same surface.
  m.barrel((row,u,v)=>v<-.7?lock:mane,[
    [-.171,3.098,3.286,.154],[-.113,3.083,3.455,.273],[-.05,3.078,3.546,.328],
    [.004,3.094,3.574,.365],[.028,3.113,3.536,.378],[.069,3.146,3.757,.408],
    [.153,3.198,3.923,.447],[.223,3.316,3.99,.466],[.249,3.362,3.956,.469],
    [.308,3.462,4.209,.483],[.414,3.649,4.374,.486],[.483,3.73,4.403,.484],
    [.512,3.792,4.353,.479],[.582,3.882,4.562,.473],[.71,4.05,4.707,.458],
    [.814,4.123,4.751,.434],[.844,4.15,4.711,.424],[.918,4.21,4.809,.411],
    [1.103,4.293,4.83,.348],[1.314,4.514,4.736,.223]],12);
  m.face(([z])=>z>2.256?oak:coat,[
    [.891,4.057,4.438,.378],[1.062,3.951,4.629,.677],[1.302,3.849,4.702,.846],
    [1.505,3.841,4.648,.788],[1.66,3.908,4.539,.643],[1.88,3.837,4.354,.542],
    [2.119,3.672,4.174,.464],[2.273,3.541,4.103,.524],[2.425,3.499,4.043,.594],
    [2.549,3.543,3.973,.511],[2.607,3.626,3.884,.314]],12,
    {row:3,y:4.323,h:.054,d:.055,iris:0x181c28});
  m.barrel(mane,[[1.176,4.557,4.751,.251],[1.358,4.563,4.79,.388],
    [1.551,4.508,4.716,.35],[1.685,4.441,4.573,.117]],9);
  // The tail flares away from the rear wheels and curls back at the tip.
  m.upright(mane,[[1.099,-1.914,.035,.041],[1.132,-2.043,.108,.157],[1.196,-2.186,.136,.177],
    [1.387,-2.256,.189,.241],[1.691,-2.302,.188,.216],[2.012,-2.243,.165,.194],
    [2.317,-2.198,.162,.191],[2.609,-2.062,.194,.243],[2.805,-1.909,.214,.275],
    [2.908,-1.713,.203,.288],[2.941,-1.51,.094,.156]],10,[0]);
  for(const s of sides){
    m.sweep(lock,[[s*.057,2.876,-1.55,.073],[s*.152,2.774,-1.878,.085],
      [s*.159,2.504,-2.108,.067],[s*.132,2.208,-2.214,.051],
      [s*.145,1.933,-2.234,.029],[s*.137,1.697,-2.297,.012]],6);
    m.upright(([y],u,v)=>y>4.763&&v>.5?oak:coat,[
      [4.501,1.256,.13,.116,s*.207],[4.711,1.224,.139,.121,s*.237],
      [4.907,1.234,.095,.082,s*.292],[5.047,1.257,.021,.029,s*.335]],8,[1]);
    m.rod(navy,[s*.254,3.869,2.467],[s*.287,3.873,2.499],.039,.031,8);
    const buckle=[s*.438,4.042,1.289];
    m.sweep(ruby,[[s*.317,4.663,1.174,.039],[s*.411,4.361,1.229,.043],[...buckle,.047],
      [s*.325,3.892,1.252,.045],[s*.176,3.81,1.277,.032]],7);
    m.sweep(ruby,[[...buckle,.035],[s*.37,4.044,1.587,.032],[s*.268,3.906,2.151,.028]],7);
    m.rod(brass,[s*.387,4.05,1.295],[s*.485,4.05,1.295],.095,.083,10);
    m.sweep(leather,[[s*.309,3.885,2.189,.022],[s*.523,3.433,1.742,.024],
      [s*.571,3.231,1.231,.024],[s*.543,3.207,.721,.025],[s*.33,3.313,.253,.027]],7);
    m.rod(brass,[s*.249,3.866,2.198],[s*.335,3.866,2.198],.062,.053,9);
    for(const dir of sides){
      const fore=dir>0,z=dir*1.171,x=s*.469;
      const leg=fore?[[.568,.063,.127,.15],[.816,-.036,.122,.127],[.91,-.024,.149,.159],
        [1.009,.007,.115,.138],[1.353,.032,.134,.153],[1.453,.011,.168,.188],
        [1.608,-.03,.159,.21],[1.87,-.094,.229,.29],[2.257,-.17,.267,.35],
        [2.518,-.236,.192,.363],[2.681,-.275,.161,.22]]:
        [[.563,.079,.124,.133],[.789,.014,.129,.162],[.896,-.027,.15,.163],
        [1.109,-.121,.127,.129],[1.348,-.199,.138,.156],[1.471,-.213,.17,.177],
        [1.599,-.135,.146,.195],[1.849,.076,.238,.304],[2.051,.119,.287,.377],
        [2.344,.085,.3,.389],[2.592,.021,.247,.292]];
      const start=m.xyz.length/3;
      m.upright(coat,leg.map(([y,d,a,b])=>[y,z+d,a,b,x*(y>2?.73:1)]),10,[]);
      limbs.push([start,m.xyz.length/3]);
      // Each fetlock carries a brass shoe and an individual axle box.
      m.upright(([y])=>y>.633&&y<.72?brass:navy,[[.308,z,.154,.164,x],
        [.379,z,.181,.226,x],[.514,z+.016,.181,.226,x],[.621,z+.041,.164,.185,x],
        [.646,z+.039,.17,.183,x],[.701,z+.034,.16,.166,x],[.72,z+.03,.152,.153,x],
        [.748,z+.022,.14,.148,x]],10);
      m.rod(brass,[x-s*.193,.41,z],[x+s*.221,.41,z],.091,.091,10);
    }
  }
  m.barrel(([z])=>z<2.156||z>2.258?brass:ruby,[
    [2.131,3.621,4.206,.516],[2.16,3.593,4.187,.532],
    [2.234,3.53,4.145,.576],[2.266,3.512,4.127,.579]],12,[]);
  caparison(m,cloth,leather);
  // The limb roots and the shoulders were carved out of one piece of wood.
  // Give them one light contour where they join, leaving the tack crisp.
  m.shapeNormals=({position,normal})=>{
    const n=new T.Vector3(),target=new T.Vector3(),ease=T.MathUtils.smoothstep;
    for(const [lo,hi] of [[0,shoulders],...limbs])for(let i=lo;i<hi;i++){
      const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
      const mix=ease(Math.abs(x),.11,.32)*ease(Math.abs(z),.29,.633)*
        ease(y,1.56,1.914)*(1-ease(y,2.329,2.756));
      if(!mix)continue;
      target.set(x,(y-2.441)*.43,(z-(z>0?.926:-1.12))*.81).normalize();
      n.fromBufferAttribute(normal,i).lerp(target,mix).normalize();
      normal.setXYZ(i,n.x,n.y,n.z);
    }
  };
  m.finish();
  car.userData.roll=runningGear(car,chassis,.41,1.171,.781,.59);
  return car;
}

// Revolve the kettle body. The ivory belt and red diamonds share its
// vertices, rather than lying on top of the enamel as a second shell.
function china(m){
  const n=32,z=-.083;
  const rows=[
    [.532,.606,navy],[.568,.817,navy],[.608,.853,brass],[.666,.861,brass],
    [.688,.867,jade],[.786,.988,jade],[.962,1.113,jade],[1.103,1.182,jade],
    [1.174,1.204,brass],[1.207,1.214,brass],[1.237,1.222,ivory],
    [1.667,1.227,ivory],[1.688,1.219,brass],[1.724,1.207,brass],
    [1.753,1.193,lagoon],[1.893,1.123,lagoon],[2.056,.954,jade],
    [2.165,.77,jade],[2.235,.737,jade],[2.254,.782,brass],
    [2.298,.789,brass],[2.326,.745,navy],[2.346,.718,navy]];
  m.surface(([, ,c])=>c,n,rows,([y,r],u,v)=>[r*u,y,z+r*1.083*v],undefined,j=>j===11);
  const point=(j,y,r)=>[r*cos(j*PI/16),y,z+1.083*r*sin(j*PI/16)];
  const start=m.xyz.length/3;
  for(let j=0;j<n;j++){
    // The four triangles fit each half of a diamond exactly into the belt.
    const a=point(j,1.237,1.222),b=point(j,1.667,1.227);
    const c=point(j+1,1.237,1.222),d=point(j+1,1.667,1.227);
    const span=j=>j%2?.025:.159;
    const lo=point(j,1.452-span(j),1.24),hi=point(j,1.452+span(j),1.24);
    const next=point(j+1,1.452-span(j+1),1.24),top=point(j+1,1.452+span(j+1),1.24);
    m.tri(ivory,a,lo,next);m.tri(ivory,a,next,c);
    m.tri(ivory,b,d,top);m.tri(ivory,b,top,hi);
    const tint=Math.floor((j+1)/2)%2?ruby:jade;
    m.tri(tint,lo,hi,top);m.tri(tint,lo,top,next);
  }
  const end=m.xyz.length/3;
  m.shapeNormals=({position,normal})=>{
    for(let i=start;i<end;i++){
      const dx=position.getX(i),dz=(position.getZ(i)-z)/1.173;
      const dy=(position.getY(i)-1.47)*.74;
      const r=Math.hypot(dx,dy,dz);
      normal.setXYZ(i,dx/r,dy/r,dz/r);
    }
  };
  // Rolled flange, lacquered domed lid, turned finial.
  m.upright(([y])=>y<2.375?brass:y>2.586?ruby:scarlet,[
    [2.303,z,.726,.78],[2.328,z,.829,.897],[2.37,z,.832,.901],
    [2.383,z,.817,.888],[2.402,z,.728,.789],[2.49,z,.653,.701],
    [2.59,z,.459,.501],[2.635,z,.204,.213]],24);
  m.upright(([y])=>y<2.746?brass:y<2.89?navy:brass,[
    [2.599,z,.239,.244],[2.66,z,.202,.21],[2.706,z,.104,.104],[2.751,z,.119,.119],
    [2.792,z,.185,.185],[2.865,z,.191,.191],[2.92,z,.152,.152],
    [2.978,z,.094,.094],[2.989,z,.04,.04]],16,[1]);
}
function swanNeck(m){
  // Sweep the profile through the bend, then fold the rim back into the
  // spout so the opening remains hollow when looking down from above.
  const path=[[.822,1.28,.351,jade],[1.091,1.224,.401,jade],[1.334,1.28,.366,jade],
    [1.569,1.435,.314,jade],[1.728,1.634,.257,lagoon],[1.835,1.911,.209,lagoon],
    [1.913,2.164,.174,lagoon],[2.025,2.399,.171,lagoon],[2.171,2.565,.201,lagoon],
    [2.295,2.653,.244,ivory],[2.356,2.689,.274,ivory],[2.387,2.706,.287,brass],
    [2.424,2.727,.277,brass],[2.427,2.729,.212,brass],
    [2.399,2.714,.195,navy],[2.329,2.674,.166,navy],[2.212,2.593,.119,navy],
    [2.087,2.445,.103,navy]];
  const rows=path.map(([z,y,r,tint],j)=>{
    const i=j<10?j:10,a=path[Math.max(0,i-1)],b=path[i+1];
    return [z,y,r,tint,Math.atan2(b[1]-a[1],b[0]-a[0])];
  });
  m.surface(([, , ,t])=>t,16,rows,([z,y,r,,a],u,v)=>[u*r,y-v*r*cos(a),z+v*r*sin(a)],[1]);
  // Tubular handle with an open centre, a cherry grip and two brass sockets.
  const handle=[[-.765,2.072,.176],[-1.062,2.204,.161],[-1.359,2.332,.144],
    [-1.711,2.397,.133],[-2.026,2.342,.127],[-2.256,2.19,.129],
    [-2.369,1.953,.137],[-2.382,1.689,.149],[-2.27,1.395,.152],
    [-2.083,1.169,.14],[-1.813,.987,.129],[-1.527,.907,.134],
    [-1.244,.905,.149],[-.971,.978,.176]];
  m.sweep(([[,y,z]])=>z< -2.15?ruby:brass,handle.map(([z,y,r])=>[0,y,z,r]),12);
  for(const [y,z,tilt] of [[2.158,-.989,.372],[.937,-1.165,-.305]]){
    m.rod(brass,[0,y-tilt*.137,z+.137],[0,y+tilt*.098,z-.098],.24,.192,14);
  }
}

export function teaExpress(car,chassis){
  const m=new Figure(chassis);
  china(m);swanNeck(m);
  for(const side of sides){
    const z=side*.672;
    m.rod(navy,[-1.02,.374,z],[1.02,.374,z],.098,.098,10);
    for(const s of sides){
      m.rod(brass,[s*.587,.674,z],[s*.795,.374,z],.091,.129,9);
      m.rod(brass,[s*.706,.374,z],[s*.964,.374,z],.146,.146,10);
    }
  }
  m.finish();
  const roll=runningGear(car,chassis,.374,.672,1.031,.879);
  const vapor=new T.IcosahedronGeometry(.208,1);
  const porcelain=new T.MeshLambertMaterial({color:ivory});
  const steam=Array.from({length:3},()=>{
    const puff=new T.Mesh(vapor,porcelain);puff.name='Steam';chassis.add(puff);return puff;
  });
  car.userData.roll=d=>{
    roll(d);
    for(let i=0;i<steam.length;i++){
      const p=steam[i],u=T.MathUtils.euclideanModulo(.22*d+i/3,1);
      p.position.set(.132*sin(6*u),2.74+u*1.64,2.439+.363*sin(PI*u)-u*u*1.53);
      p.scale.setScalar(.001+1.24*Math.pow(sin(PI*u),.86));
    }
  };
  return car;
}
