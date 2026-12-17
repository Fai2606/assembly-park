import * as T from '../vendor/three.module.min.js';

const {sin,cos,hypot,abs,min,max,PI}=Math;
const {clamp}=T.MathUtils;
export const radius=.426;
export const batLength=2.06,batBase=.442,batTip=.212,batX=3.96,batZ=4.1;
const taper=(batBase-batTip)/batLength;
// The painted rubber is the convex hull of two unequal discs. Find the
// closest disc on that taper, using the same axis for paws and pinballs.
function alongBat(u,v,a){
  const c=cos(a),s=sin(a);
  return clamp(u*c+v*s-abs(v*c-u*s)*taper/Math.sqrt(1-taper*taper),0,batLength);
}
export function batGap(x,z,side,a){
  const u=batX-side*x,v=z-batZ,t=alongBat(u,v,a);
  return hypot(u-t*cos(a),v-t*sin(a))-batBase+taper*t;
}
export const pawClearance=.345;
export const drain={left:-1.23,right:8.6,near:4.91,far:6.92};
export const bumpers=[[-2.265,-4.08,'goose'],[2.46,-4.28,'egret'],[5.98,3.4,'pig']];
export const cushions=[
  [-3.37,-5.28,-.97,-5.28],[-.97,-5.28,-.97,-4.17],
  [-.97,-4.17,.97,-4.17],[.97,-4.17,.97,-5.28],[.97,-5.28,3.97,-5.28],[3.97,-5.28,4.55,-4.83],
  [-3.37,-5.28,-3.37,-2.91],[-3.37,-2.91,-4.83,-2.14],
  [-4.83,-2.14,-4.83,3.87],[4.55,-4.83,4.55,3.87],
  [-4.83,3.87,-.78,5.21],[4.55,3.87,.78,5.21]
];

// Centre of the ball, from the open throat through the glazed trench,
// motor lift and gravity runs, all the way to the launch apron.
export function makeRun(){
  const points=[[0,.448,4.81],[0,.32,5.28],[.13,-.23,5.64],[.56,-.762,5.86],
    [1.31,-.82,5.94],[4.15,-.82,5.94],[6.53,-.82,5.94],[7.51,-.47,5.7],
    [7.86,.58,5.07],[7.87,1.24,3.64],[7.38,1.61,1.74],[6.43,1.84,-.69],
    [5.72,2.11,-2.95],[5.47,2.87,-4.17],[5.44,3.41,-4.69]];
  // The arch joins the belt lift and the gravity return.
  for(let i=0;i<=24;i++){
    const a=PI*i/24;
    points.push([5.43*cos(a),4.12+5.49*sin(a),-5.04-.66*sin(a)]);
  }
  points.push([-5.39,3.01,-4.99],[-5.06,1.91,-5],[-4.32,1.1,-5.74],
    [-3.19,.86,-5.98],[-1.47,.722,-5.97],[-.51,.613,-5.57],[0,.506,-4.43],[0,radius+.033,-3.55]);
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  path.arcLengthDivisions=900;
  return path;
}

// The playfield uses local X/Z coordinates. Play in fixed substeps so a
// fast bat or a moving cat cannot tunnel through a ball on a slow frame.
export function machine(path,obstacles){
  const span=path.getLength(),exit=path.getPointAt(1);
  // The motor lifts balls at a fixed speed. From the crest onwards
  // mgh becomes translational + rotational energy (solid rolling ball).
  // Bake the speed limit by arc length once, outside the fixed-step loop.
  const liftSpeed=4.56,levels=path.getSpacedPoints(240);
  const crest=span*levels.reduce((best,p,i)=>p.y>levels[best].y?i:best,0)/(levels.length-1);
  const top=path.getPointAt(crest/span).y;
  const pace=levels.map(p=>Math.sqrt(liftSpeed**2+10/7*9.81*max(0,top-p.y)));
  const balls=Array.from({length:5},(_,i)=>({
    x:i?1.26:-.68,z:i?-.89:.41,vx:i?-2.1:3.1,vz:i?3.3:-2.87,
    rail:i<2?-1:span*(i-1)*.239,pace:5.1,quiet:0
  }));
  const bats=[-1,1].map(side=>({side,angle:.27,age:1,omega:0}));
  const impacts=bumpers.map(()=>0);
  const stats={rails:0,fires:0,hits:0,bats:0,cat:0,pairs:0,points:0,multiplier:1};
  let carry=0,px=Infinity,pz=Infinity;
  const skin=[];
  let impact=0;
  function rebound(b,x,z,r,bounce,vx=0,vz=0,kick=0){
    let u=b.x-x,v=b.z-z;
    const range=r+radius,d2=u*u+v*v;
    if(d2>=range*range)return false;
    const d=Math.sqrt(d2);
    if(d<1e-7){u=1;v=0;}else{u/=d;v/=d;}
    b.x+=u*(range-d+.0001);b.z+=v*(range-d+.0001);
    const normal=(b.vx-vx)*u+(b.vz-vz)*v;
    if(normal>=0)return false;
    const impulse=max(-(1+bounce)*normal,kick-normal);
    b.vx+=impulse*u;b.vz+=impulse*v;
    return normal<-.32;
  }
  function rail(b,x,z,u,v,r){
    const dx=u-x,dz=v-z;
    const t=clamp(((b.x-x)*dx+(b.z-z)*dz)/(dx*dx+dz*dz),0,1);
    rebound(b,x+t*dx,z+t*dz,r,.83);
  }
  function animateBat(bat,h,x,z,endX,endZ){
    const s=bat.side;
    bat.age+=h;
    if(bat.age>.56&&balls.some(b=>b.rail<0&&b.z>2.87&&b.z<4.8&&b.vz>-.2&&b.x*s>1.34&&b.x*s<4.24)){
      bat.age=0;
    }
    // Same excursion for the rubber capsule and the painted model.
    const target=.258-.69*(T.MathUtils.smoothstep(bat.age,0,.112)-T.MathUtils.smoothstep(bat.age,.168,.384));
    let angle=bat.angle+clamp(target-bat.angle,-9.3*h,9.3*h);
    // A slipping clutch lets a visitor stand beside the bat. It cannot
    // pin the cat against a neighbour or jump ahead once they walk away.
    if(z>2.3&&z<5.72&&s*x>1&&s*x<5){
      const gap=batGap(x,z,s,angle);
      if(gap<pawClearance+.002&&gap<batGap(x,z,s,bat.angle)||
        batGap(endX,endZ,s,angle)<pawClearance)angle=bat.angle;
    }
    bat.omega=(angle-bat.angle)/h;bat.angle=angle;
  }
  function flip(b,bat){
    const {angle,side:s,omega}=bat;
    const x=s*batX,z=batZ,tx=-s*cos(angle),tz=sin(angle);
    const t=alongBat(batX-b.x*s,b.z-z,angle);
    if(rebound(b,x+t*tx,z+t*tz,batBase-taper*t,.77,s*t*sin(angle)*omega,t*cos(angle)*omega)){
      stats.bats++;stats.points+=25*stats.multiplier;
    }
  }
  function feed(b,h){
    // Single-file conveyor. Keep the throat clear until the last ball moves on.
    // Hold the queue inside the outlet if a player or another ball is
    // standing at the end. The exposed run belongs to the playfield.
    const occupied=skin.some(p=>p.reach>0&&hypot(p.x-exit.x,p.z-exit.z)<p.reach+.28)||
      balls.some(a=>a.rail<0&&hypot(a.x-exit.x,a.z-exit.z)<1.02);
    let stop=occupied?span-.86:span;
    for(const a of balls)if(a!==b&&a.rail>b.rail)stop=min(stop,a.rail-2*radius-.11);
    const previous=b.rail;
    const slot=(pace.length-1)*b.rail/span,j=Math.floor(slot);
    const speed=b.rail<11?6:b.rail<crest?liftSpeed:
      T.MathUtils.lerp(pace[j],pace[j+1]??pace[j],slot-j);
    b.pace=Math.min(speed,b.pace+6*h);
    b.rail=max(b.rail,min(stop,b.rail+b.pace*h));
    // The outboard performer rides the transfer switch as a ball passes.
    if(previous<10.68&&b.rail>=10.68)impacts[2]=1;
    if(b.rail<span)return;
    stats.fires++;
    b.rail=-1;b.x=exit.x;b.z=exit.z;b.vx=3.72*sin(stats.fires*2.39);
    b.vz=Math.sqrt(max(0,(.77*b.pace)**2-b.vx**2));
    b.quiet=0;
  }
  // The ball rolls in XZ. Intersect its plane with the expanded spheres
  // of the actual cat rig. A grazing contact transfers only normal speed.
  function slide(b,tangent,normal,speed){
    let lo=b[tangent],hi=lo;
    for(let i=0;i<skin.length;i++){
      let changed=false;
      for(const p of skin){
        const reach=p.reach**2-(p[normal]-b[normal])**2;
        if(reach<=0)continue;
        const extent=Math.sqrt(reach)+.0001;
        const start=p[tangent]-extent,end=p[tangent]+extent;
        if(start>=hi||end<=lo)continue;
        if(start<lo){lo=start;changed=true;}
        if(end>hi){hi=end;changed=true;}
      }
      if(!changed)break;
    }
    const sign=hi-b[tangent]<b[tangent]-lo?1:-1;
    b[tangent]=sign>0?hi:lo;
    b[speed]=sign*max(0,sign*b[speed]);
  }
  function visitor(b,collide,wallX=false,wallZ=false){
    if(!skin.length||abs(b.x-skin[0].x)>1.75||abs(b.z-skin[0].z)>1.75)return;
    let depth=0,hit;
    for(const p of skin){
      if(p.reach<=0)continue;
      const overlap=p.reach-hypot(b.x-p.x,b.z-p.z);
      if(overlap>depth){depth=overlap;hit=p;}
    }
    if(!hit)return;
    const dx=b.x-hit.x,dz=b.z-hit.z,d=hypot(dx,dz);
    const nx=d>1e-6?dx/d:1,nz=d>1e-6?dz/d:0;
    if(wallX&&!wallZ){
      // The normal is pinned. Slide to the intersection with the wall
      // instead of bouncing between two contradictory corrections.
      slide(b,'z','x','vz');
    }else if(wallZ&&!wallX){
      slide(b,'x','z','vx');
    }else{
      b.x+=nx*(depth+.0001);b.z+=nz*(depth+.0001);
    }
    const closing=(hit.vx-b.vx)*nx+(hit.vz-b.vz)*nz;
    if(!collide||closing<=0)return true;
    const impulse=closing*(closing<.5?1:1.58);
    b.vx+=nx*impulse;b.vz+=nz*impulse;
    if(closing>.5&&b.cool<=0){
      stats.cat++;b.cool=.09;impact=max(impact,min(1,closing/7));
    }
    return true;
  }
  function tick(h,x,z,endX,endZ){
    for(const bat of bats)animateBat(bat,h,x,z,endX,endZ);
    for(let j=0;j<impacts.length;j++)impacts[j]=max(0,impacts[j]-h*4.6);
    for(const b of balls){
      if(b.rail>=0){feed(b,h);continue;}
      // A shallow slope rolls a loose ball towards the two flippers.
      b.vx*=1-.24*h;b.vz+=(3.88-.24*b.vz)*h;
      b.x+=h*b.vx;b.z+=h*b.vz;
      if(b.z>4.72&&abs(b.x)<.86&&!skin.some(p=>hypot(b.x-p.x,b.z-p.z)<p.reach+.02)){
        b.x*=1-14*h;b.vz=max(2,b.vz);
        if(b.z>=4.84){
          if(balls.some(a=>a.rail>=0&&a.rail<2*radius+.11)){
            b.z=4.83;b.vz=-abs(b.vz)*.57;
          }else{
            b.entry=b.x;b.rail=0;b.pace=max(3,hypot(b.vx,b.vz));stats.rails++;continue;
          }
        }
      }
      for(const [u,v,w,q] of cushions)rail(b,u,v,w,q,.086);
      for(const [u,v,r] of obstacles)rebound(b,u,v,r,.79);
      for(let i=0;i<bumpers.length;i++){
        const [u,v]=bumpers[i];
        const ready=impacts[i]<=0;
        if(rebound(b,u,v,.852,.94,0,0,ready?9.45:0)&&ready){
          stats.hits++;stats.points+=250*stats.multiplier;impacts[i]=1;
        }
      }
      for(const bat of bats)flip(b,bat);
      b.cool=max(0,(b.cool||0)-h);
      const touching=visitor(b,true);
      const speed=hypot(b.vx,b.vz);
      if(speed>12){b.vx*=12/speed;b.vz*=12/speed;}
      b.quiet=!touching&&speed<.86?b.quiet+h:0;
      // A spring under the deck shakes a resting ball free.
      if(b.quiet>.68){b.vx=-Math.sign(b.x||1)*3.23;b.vz=-5.82;b.quiet=0;}
    }
    for(let i=0;i<balls.length;i++)for(let j=0;j<i;j++){
      const a=balls[i],b=balls[j];
      if(a.rail>=0||b.rail>=0)continue;
      const dx=a.x-b.x,dz=a.z-b.z,d=hypot(dx,dz);
      if(d>=2*radius)continue;
      const u=d?dx/d:1,v=d?dz/d:0,k=radius-d*.5+.0001;
      a.x+=k*u;a.z+=k*v;b.x-=k*u;b.z-=k*v;
      const impulse=.965*((b.vx-a.vx)*u+(b.vz-a.vz)*v);
      if(impulse>0){
        a.vx+=u*impulse;a.vz+=v*impulse;b.vx-=u*impulse;b.vz-=v*impulse;stats.pairs++;
      }
    }
    // Impulses above are applied only once. Resolve simultaneous contacts
    // jointly: pushing a ball off a paw can press it into another ball,
    // a musician or the cushion. Stop as soon as the positions settle.
    settle();
  }
  function settle(){
    for(let pass=0;pass<24;pass++){
      let changed=false;
      for(let i=0;i<balls.length;i++){
        const b=balls[i];
        if(b.rail>=0)continue;
        for(let j=0;j<i;j++){
          const a=balls[j];
          if(a.rail>=0)continue;
          const dx=b.x-a.x,dz=b.z-a.z,d2=dx*dx+dz*dz;
          if(d2>=4*radius*radius)continue;
          const d=Math.sqrt(d2),k=radius+.0001-d*.5;
          const u=d?k*dx/d:k,v=d?k*dz/d:0;
          a.x-=u;a.z-=v;b.x+=u;b.z+=v;changed=true;
        }
        for(const [x,z,r] of obstacles)changed=separate(b,x,z,r)||changed;
        for(const [x,z] of bumpers)changed=separate(b,x,z,.852)||changed;
        if(b.z>1.95)for(const bat of bats){
          const s=bat.side,a=bat.angle,t=alongBat(batX-b.x*s,b.z-batZ,a);
          changed=separate(b,s*(batX-t*cos(a)),batZ+t*sin(a),batBase-t*taper)||changed;
        }
        const x=b.x,z=b.z;
        confine(b);
        changed||=x!==b.x||z!==b.z;
      }
      if(!changed)return;
    }
    // At the tip a third normal (the sloping drain) can close the gap
    // between the bat and a paw. Resolve along the contact arc rather
    // than projecting back into the opposite constraint indefinitely.
    for(const b of balls)if(b.rail<0&&b.z>1.95){
      const bat=bats[b.x<0?0:1];
      if(batGap(b.x,b.z,bat.side,bat.angle)<radius-.0005)slideOffBat(b,bat);
    }
  }
  function slideOffBat(b,bat){
    const clear=(x,z)=>{
      if(x< -4.318||x>4.038||z>4.685-max(0,abs(x)-.78)*1.34/(x<0?4.05:3.77))return false;
      if(batGap(x,z,bat.side,bat.angle)<radius)return false;
      for(const p of skin)if((x-p.x)**2+(z-p.z)**2<p.reach**2)return false;
      for(const a of balls)if(a!==b&&a.rail<0&&(x-a.x)**2+(z-a.z)**2<4*radius*radius)return false;
      return true;
    };
    let best=Infinity,u,v;
    // Sweep along the actual silhouettes of the contacting bones only.
    // Refine the first legal angle on each side to sub-millimetre precision.
    for(const p of skin){
      const r=p.reach+.0003;
      if(!p.reach||hypot(b.x-p.x,b.z-p.z)>r+.19)continue;
      const start=Math.atan2(b.z-p.z,b.x-p.x);
      for(const sign of [-1,1]){
        let a=start;
        for(let k=0;k<=24;k++){
          let t=start+sign*k*PI/24;
          if(!clear(p.x+r*cos(t),p.z+r*sin(t))){a=t;continue;}
          for(let j=0;j<9;j++){
            const mid=.5*(a+t);
            if(clear(p.x+r*cos(mid),p.z+r*sin(mid)))t=mid;
            else a=mid;
          }
          const x=p.x+r*cos(t),z=p.z+r*sin(t),d=(b.x-x)**2+(b.z-z)**2;
          if(d<best){best=d;u=x;v=z;}
          break;
        }
      }
    }
    if(Number.isFinite(best)){b.x=u;b.z=v;}
  }
  function separate(b,x,z,r){
    const dx=b.x-x,dz=b.z-z,d2=dx*dx+dz*dz;
    if(d2>=(r+radius)**2)return false;
    const d=Math.sqrt(d2),R=r+radius+.0001;
    let u=x+(d?R*dx/d:R),v=z+(d?R*dz/d:0);
    // When a moving visitor closes the gap against a fixed round object,
    // the nearest free position is on the intersection of the two arcs.
    // Projecting along opposing normals alone can oscillate indefinitely.
    if(skin.some(p=>(p.x-u)**2+(p.z-v)**2<p.reach**2)){
      let best=Infinity;
      for(const p of skin){
        const a=p.x-x,c=p.z-z,n=hypot(a,c);
        if(!n||n>R+p.reach||n<abs(R-p.reach))continue;
        const m=(R*R+n*n-p.reach*p.reach)/(2*n);
        const offset=Math.sqrt(max(0,R*R-m*m));
        for(const side of [-1,1]){
          const tx=x+(m*a-side*offset*c)/n,tz=z+(m*c+side*offset*a)/n;
          const dist=(tx-b.x)**2+(tz-b.z)**2;
          if(dist>=best||tx< -4.318||tx>4.038||skin.some(q=>(q.x-tx)**2+(q.z-tz)**2<q.reach**2-1e-8))continue;
          u=tx;v=tz;best=dist;
        }
      }
    }
    b.x=u;b.z=v;
    return true;
  }
  function confine(b){
    let wallX=false,wallZ=false;
    for(let pass=0;pass<4;pass++){
      visitor(b,false,wallX,wallZ);
      const x=b.x,z=b.z;
      const inset=radius+.086;
      const left=b.z< -2.91?-3.37:b.z< -2.14?-3.37-1.46*(b.z+2.91)/.77:-4.83;
      const right=b.z< -4.83?4.55+.58*(b.z+4.83)/1.81:4.55;
      if(b.x<left+inset){b.x=left+inset;b.vx=abs(b.vx)*.82;}
      if(b.x>right-inset){b.x=right-inset;b.vx=-abs(b.vx)*.82;}
      const back=abs(b.x)<1.01?-4.17:-5.28;
      if(b.z<back+inset){b.z=back+inset;b.vz=abs(b.vz)*.82;}
      if(abs(b.x)>.44||b.z>4.84&&skin.some(p=>hypot(b.x-p.x,b.z-p.z)<p.reach+.02)){
        const limit=4.685-max(0,abs(b.x)-.78)*1.34/(b.x<0?4.05:3.77);
        if(b.z>limit){
          b.z=limit;b.vz=-abs(b.vz)*.74;
          b.vx-=Math.sign(b.x)*.26;
        }
      }
      wallX=b.x!==x;wallZ=b.z!==z;
      if(!wallX&&!wallZ)break;
    }
  }
  function advance(dt,x,z,height,parts){
    const h=1/120;
    impact=0;
    if(height<-.36||abs(x)>6.5||abs(z)>6.3)x=z=Infinity;
    if(!Number.isFinite(x+z))skin.length=0;
    else{
      const count=parts?.length??1;
      for(let i=0;i<count;i++){
        const q=parts?.[i]??{x,z,y:height+.38,r:.19};
        const p=skin[i]??={};
        const k=dt>0&&hypot(q.x-p.tx,q.z-p.tz)<1.2?1/dt:0;
        p.vx=k?clamp((q.x-p.tx)*k,-12,12):0;
        p.vz=k?clamp((q.z-p.tz)*k,-12,12):0;
        p.vy=k?clamp((q.y-p.ty)*k,-12,12):0;
        p.tx=q.x;p.tz=q.z;p.ty=q.y;p.r=q.r;
      }
      skin.length=count;
    }
    const sweep=dt>0&&hypot(x-px,z-pz)<1.2;
    const vx=sweep?(x-px)/dt:0,vz=sweep?(z-pz)/dt:0;
    const elapsed=min(.12,max(0,dt));
    carry+=elapsed;
    const steps=Math.floor(carry/h+1e-9);
    carry=max(0,carry-steps*h);
    // Keep a fixed physics clock, but finish every sweep at this frame's
    // visible paw positions, including non-divisors of 120 Hz.
    for(let i=max(steps,1)-1;i>=0;i--){
      const lag=steps?i*elapsed/steps:0;
      for(const p of skin){
        p.x=p.tx-p.vx*lag;p.z=p.tz-p.vz*lag;
        const dy=p.ty-p.vy*lag-radius-.033;
        p.reach=Math.sqrt(max(0,(radius+p.r)**2-dy*dy));
      }
      if(steps)tick(h,x-vx*lag,z-vz*lag,x,z);
      else if(skin.length)settle();
    }
    px=x;pz=z;
    return impact;
  }
  return {balls,bats,impacts,stats,advance};
}
