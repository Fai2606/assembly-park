import {flush,Figure,group,finish,drum,oval,hose,
  navy,ink,petrol,sea,foam,red,wine,salmon,cream,lemon,nickel,ivory,bronze,light,sides,sin,cos,PI,tau} from './works.js?v=54';
import {sample,dry,coil,axis,radius,landing,end,deck,widthAt} from './passage.js?v=45';
import {dispatch} from './pageant.js?v=54';

const enamel=0x306664,asphalt=0x485761,celadon=0x82b8ae;
function face(f,c,a,b,d,e){f.tri(c,a,b,d);f.tri(c,a,d,e);}
function section(s){
  const {x,y,z,yaw}=sample(s);
  return (u,h=0)=>[x+u*cos(yaw),y+h,z+u*sin(yaw)];
}

// Longitudinal joints meet at the same frame as the physics surface.
// Narrow inlays replace the asphalt, so the road never shows through them.
function* roadway(root,approach){
  const pieces=[[dry,coil,12],[coil,landing,144],[landing,end,32]];
  for(const [from,to,n] of pieces){
    const parent=from===landing?approach:root;
    let f=new Figure(parent),l=new Figure(parent);
    const lock=landing+axis-4-36;
    const station=i=>{
      const s=from+(to-from)*i/n;
      return from===landing&&s<lock&&s>lock-.78?lock-.78:s;
    };
    for(let i=0;i<n;i++){
      const s=station(i),t=station(i+1);
      const a=section(s),b=section(t),w=widthAt(s),v=widthAt(t);
      const strip=(mat,c,u,k,h=0,d=0)=>face(mat,c,a(u,h),a(k,h),b(k+d,h),b(u+d,h));
      strip(f,i%8<3?cream:asphalt,-.062,.062);
      for(const side of sides){
        const x=w*side,z=v*side,d=z-x;
        const at=(u,h=0)=>a(x-side*u,h),next=(u,h=0)=>b(z-side*u,h);
        face(f,asphalt,a(.062*side),at(1.17),next(1.17),b(.062*side));
        for(const [lo,hi,c] of [[0,.49,i%6<3?red:cream],[.49,1.02,navy],[1.02,1.17,lemon]])
          strip(f,c,x-side*lo,x-side*hi,0,d);
        const beam=(u,h,k,j,c,mat=f)=>face(mat,c,at(u,h),at(k,j),next(k,j),next(u,h));
        beam(0,0,0,-.24,wine);beam(0,-.24,.35,-.89,petrol);beam(.35,-.89,.35,-1.05,ivory);
        // End both rails at the brass posts flanking the sliding leaves.
        // The running surface and the edge stripes continue underneath.
        if(from!==landing||t<=lock||s>=lock){
          beam(.18,.23,.18,.51,enamel);beam(.18,.51,.18,.568,light,l);
          for(const [h,r,c] of [[.72,.031,bronze],[1.09,.065,cream]]){
            const ring=point=>Array.from({length:6},(_,k)=>point(.18+side*r*cos(k*PI/3),h+r*sin(k*PI/3)));
            f.join(c,ring(at),ring(next));
          }
        }
        if(from===landing&&Math.abs(s-lock)<1){
          f.rod(navy,at(.18,-.03),at(.18,1.18),.151);
          f.rod(bronze,at(.18,1.11),at(.18,1.24),.166,.127);
        }else if(i%2===0){
          f.rod(navy,at(.18,-.04),at(.18,1.1),.076);
          f.rod(nickel,at(.18,.93),at(.18,1.06),.084);
        }
        if(i%8===4)oval(l,light,...at(.18,1.18),.093);
      }
      face(f,navy,a(-w+.35,-1.05),a(w-.35,-1.05),b(v-.35,-1.05),b(-v+.35,-1.05));
      if(i%16===5){
        const p=(o,h)=>section(s+o)(h,.034);
        for(const dir of sides)for(const side of sides){
          const u=dir*w*.475;
          face(f,ivory,p(-.76*dir,u+side*.91),p(-.33*dir,u+side*.91),p(.51*dir,u),p(.08*dir,u));
        }
      }
      if(i%12===6&&from===coil){
        // Set the support columns outside the roadway. Nothing cuts
        // across the lifts or the two straight, tangential approaches.
        const outside=-w-2.66,[x,,z]=a(outside);
        // Return the foot of the last west support around the pipe loft,
        // above the sight line but below the original cross-bracing.
        if(i===66){
          drum(f,petrol,x,-58.44,z-3.12,.44,15.36);
          hose(f,[petrol],.44,[[x,-43.08,z-3.12],[x,-42,z-2.914],
            [x,-39,z-.22],[x,-37.88,z]],10);
          drum(f,petrol,x,-37.88,z,.44,35.8);
          for(const [y,u] of [[-43.2,z-3.12],[-37.94,z]])drum(f,bronze,x,y,u,.497,.226);
        }else if(i<2*n/3)drum(f,petrol,x,-58.44,z,.44,56.36);
        f.rod(navy,a(outside,-1.24),a(w-.6,-1.24),.26,.24,8);
        f.rod(cream,a(outside,-4.89),a(w-.8,-1.34),.25,.16);
        f.rod(bronze,a(-5.21,-3.88),a(-5.21,-1.22),.112);
        f.rod(red,a(-6.24,-1.42),a(5.32,-1.42),.105);
      }
      if((i+1)%24===0||i+1===n){
        finish(f,l);yield;
        f=new Figure(parent);l=new Figure(parent);
      }
    }
  }
}

function turbine(parent,x,y,z,yaw,r,tint){
  const g=group(parent,x,y,z,yaw),f=new Figure(g),l=new Figure(g);
  const cap=(c,k,d,h)=>f.rod(c,[0,0,d],[0,0,d+h],r*k,r*k,48);
  cap(navy,1.13,0,.85);cap(tint,1.09,.83,.36);cap(cream,1.01,1.17,.11);cap(ink,.967,1.27,.07);
  for(let i=0;i<36;i++){
    const a=i*PI/18;
    oval(i%3?f:l,i%3?bronze:light,r*1.049*sin(a),r*1.049*cos(a),1.19,.085);
  }
  const wheel=group(g,0,0,1.43),m=new Figure(wheel);
  for(let i=0;i<9;i++){
    const p=(u,a,d)=>[r*u*sin(tau*i/9+a),r*u*cos(tau*i/9+a),d];
    for(let j=0;j<5;j++){
      const u=.17+j*.15,v=u+.15;
      face(m,i%3?celadon:ivory,p(u,.48*u,0),p(v,.48*v,0),p(v,.48*v+.38,.21),p(u,.48*u+.38,.21));
    }
  }
  m.rod(tint,[0,0,0],[0,0,.42],.26*r,.217*r,28);
  oval(m,lemon,0,0,.46,.14*r,.14*r,.081*r);
  for(let i=-7;i<=7;i++){
    const u=i*r*.124,v=Math.sqrt(r*r*.92-u*u);
    f.rod(nickel,[u,-v,1.92],[u,v,1.92],.036);
  }
  finish(f,l);m.finish();return wheel;
}

function* shell(parent,jobs){
  const f=new Figure(parent),l=new Figure(parent);
  // The two ports are in the west wall. No supports cross the slipway.
  f.box(ink,0,-59,0,77,1,78);f.box(navy,0,-1.72,0,77,.56,78);
  f.box(petrol,38.42,-30,0,.84,57,77);
  for(const s of sides)f.box(enamel,0,-30,38.38*s,76,57,.76);
  const wall=(y,Y,z,Z)=>f.box(petrol,-38.25,(y+Y)*.5,(z+Z)*.5,.5,Y-y,Z-z);
  const k=parent.scale.z,a=(-radius-6)/k,b=(-radius+6)/k,c=(radius-7)/k,d=(radius+7)/k;
  wall(-59,-2,-38,a);
  // The leaves retract into pockets on both sides of the road. The inner
  // lining stays with the lock. Keep the outer lining in the shaft so
  // only the original 14 m opening is visible on the earlier turns.
  const left=(radius-14.5)/k,right=(radius+14.5)/k;
  wall(-59,-2,b,left);wall(-59,-2,right,38);
  for(const [z,Z] of [[left,c],[d,right]]){
    wall(-59,deck,z,Z);wall(deck+11,-2,z,Z);
    f.box(petrol,-38+.63/k,deck+5.5,(z+Z)/2,.32/k,11,Z-z);
  }
  wall(-59,-30.8,a,b);wall(-5,-2,a,b);
  wall(-59,deck,c,d);wall(deck+11,-2,c,d);
  for(let i=0;i<4;i++){
    const b=i*PI/2,pt=(x,y,z)=>[x*cos(b)-z*sin(b),y,x*sin(b)+z*cos(b)];
    for(let j=-4;j<=4;j++){
      const x=j*8.1;
      if(i===3&&Math.abs(j)>=2&&Math.abs(j)<=3)continue;
      // The two wall ribs behind the organs neck down past the pockets.
      const flank=i===3&&(j===-4||j===-1);
      const foot=flank?deck+15.4:-58;
      if(flank){
        f.rod(navy,pt(x,-58.56,-36.84),pt(x,foot-.61,-36.84),.384);
        f.rod(navy,pt(x,foot-.72,-36.84),pt(x,foot+.07,-37),.386,.955);
        f.rod(bronze,pt(x,foot-.1,-37),pt(x,foot+.36,-37),.966,1.084);
      }
      f.rod(navy,pt(x,foot,-37),pt(x,-2,-37),.93);
      f.rod(cream,pt(x,foot,-36.58),pt(x,-2,-36.58),.6);
      for(let k=0;k<5;k++){
        const y=-56+10.8*k;
        if(y<foot)continue;
        f.rod(bronze,pt(x,y,-37),pt(x,y+.31,-37),1.04);
        if(i!==3)l.rod(0xf8d6a5,pt(x,y+1,-35.94),pt(x,y+8.75,-35.94),.081);
      }
    }
    if(i!==3)for(const y of [-49,-32,-15]){
      hose(f,[wine,cream],.69,[pt(-37,y,-35.7),pt(0,y,-35.7),pt(37,y,-35.7)],30);
      f.rod(lemon,pt(-37,y+.97,-35.7),pt(37,y+.97,-35.7),.095);
      for(let j=-2;j<=2;j++)f.rod(bronze,pt(12.33*j,y,-35.7),pt(12.33*j+.17,y,-35.7),.736);
    }
    yield;
    const elbow=(x,y,z)=>pt(x,y,z);
    for(let k=0;k<3;k++){
      const u=29.8+2.17*k;
      // Against the west wall, rack the three risers side by side
      // along the return, clear of the organ loft at the end of the road.
      const v=33.85+.08*k,foot=k===2?u-.28:u;
      const pipe=i===2
        ?[elbow(foot,-58.57,-v),elbow(foot,-18,-v),elbow(u,-13,-v),elbow(u-1,-7.8+.85*k,-v+2)]
        :[elbow(u,-58,-u),elbow(u,-13,-u),elbow(u-1,-7,-u+2)];
      pipe.push(elbow(u-8,-6.6+k*1.8,-u+8),elbow(4,-6.6+k*1.8,-4));
      hose(f,[[red,cream],[foam,ivory],[bronze]][k],.84-k*.13,pipe,42);
    }
    flush(f,l);
    yield;
  }
  // Suspended maintenance walks beneath the blowers. In plan these are
  // crescent balconies, leaving the outside lane clear all the way down.
  for(const [x,y,z,a] of [[0,-30.18,-35.41,0],[35.4,-47.1,0,-PI/2],[-11,-30.9,35.41,PI],[11,-46.67,35.41,PI]]){
    const walk=group(parent,x,y,z,a),m=new Figure(walk);
    const p=(j,h,scale=1)=>[9.4*scale*cos(j*PI/32),h,3.54*scale*sin(j*PI/32)-.75];
    for(let i=0;i<32;i++){
      face(m,petrol,p(i,0),p(i+1,0),p(i+1,0,.44),p(i,0,.44));
      face(m,wine,p(i,0),p(i+1,0),p(i+1,-.46),p(i,-.46));
      face(m,i%4?cream:lemon,p(i,-.46),p(i+1,-.46),p(i+1,-.61),p(i,-.61));
      if(i%2===0)m.rod(nickel,p(i,0),p(i,1.28),.05);
      if(i%4===2)m.rod(petrol,p(i,-.46),p(i,-3.55,.14),.11);
    }
    for(const h of [.46,1.28])hose(m,[lemon],.063,Array.from({length:33},(_,i)=>p(i,h)),36);
    m.finish();yield;
  }
  finish(f,l);yield;
  const fans=[];
  for(const [x,y,z,a,r,c] of [[0,-23,-35.4,0,6.2,red],[35.4,-40,0,-PI/2,5.9,sea],
    [-11,-23,35.4,PI,6.72,red],[11,-40,35.4,PI,5.41,wine],[-35.4,-31,1,PI/2,7.16,red]]){
    fans.push(turbine(parent,x,y,z,a,r,c));
    yield;
  }
  jobs.push(t=>fans.forEach((w,i)=>w.rotation.z=(i%2?-1:1)*t*(.34+.12*i)));
  yield;
}

// A single pneumatic sorting engine spans the whole drop. Its distributors
// turn independently, and the return track visibly runs back up the shaft.
function* engine(parent,jobs){
  const f=new Figure(parent),l=new Figure(parent),rings=[];
  drum(f,petrol,0,-58.5,0,5.94,55.6,5.94,56);
  for(let j=0;j<12;j++){
    const a=j*tau/12,x=6.15*sin(a),z=6.15*cos(a);
    drum(f,j%2?red:cream,x,-57,z,.54,52);
    for(let i=0;i<5;i++)drum(f,bronze,x,-53+i*10,z,.611,.23);
  }
  for(const [y,c] of [[-56,red],[-37,sea],[-19,wine]]){
    drum(f,navy,0,y,0,9.56,1.31,10.44,64);
    drum(f,lemon,0,y+1.31,0,10.47,.15,10.47,64);
    drum(l,light,0,y+1.46,0,9.98,.28,9.98,64);
    const g=group(parent,0,y+1.92),m=new Figure(g);
    drum(m,c,0,0,0,10.53,2.04,10.53,64);
    for(let i=0;i<48;i++){
      const a=i*PI/24,p=(u,d,h)=>[sin(a+u)*d,h,cos(a+u)*d];
      face(m,i%2?ivory:navy,p(0,10.6,.25),p(.13,10.6,.25),p(.195,10.6,1.76),p(.065,10.6,1.76));
    }
    m.finish();rings.push(g);
    drum(f,ivory,0,y+4.04,0,10.56,.56,10.47,64);
    drum(f,c,0,y+4.6,0,10.47,1.45,7.59,64);
    drum(f,nickel,0,y+6.05,0,7.59,.28,7.59,64);
  }
  finish(f,l);
  jobs.push(t=>rings.forEach((r,i)=>r.rotation.y=(i===1?-.23:.17)*t));
  yield;
  const lifts=[];
  for(let i=0;i<4;i++){
    const a=i*PI/2+.76,g=group(parent,8.18*sin(a),0,8.18*cos(a),a);
    const r=new Figure(g),lift=group(g),m=new Figure(lift),glow=new Figure(lift);
    for(const s of sides){
      drum(r,nickel,s*1.88,-31,0,.116,12);
      drum(r,bronze,s*1.53,-31,-.26,.066,12);
      drum(m,bronze,s*1.88,-1.68,0,.204,3.36);
    }
    for(const y of [-1.4,1.37]){
      drum(m,navy,0,y,0,1.59,.24);drum(glow,light,0,y+.24,0,1.58,.096);
    }
    oval(m,i%2?salmon:foam,0,.08,0,1.31,1.35,1.31);
    drum(m,red,0,-.18,0,1.35,.51);drum(m,ivory,0,-.08,0,1.36,.073);
    r.finish();finish(m,glow);lifts.push(lift);yield;
  }
  jobs.push(t=>lifts.forEach((g,i)=>g.position.y=-24.57+3.31*sin(t*1.21+i*1.57)));
  // Pipe and parcel tracks occupy separate annuli inside the road.
  const pipes=new Figure(parent),route=[];
  for(const side of sides){
    const pts=[];
    for(let i=0;i<=96;i++){
      const a=i*PI/16+side*PI/2;
      pts.push([12.53*sin(a),-8.4-i*.447,12.53*cos(a)]);
    }
    hose(pipes,side>0?[red,ivory]:[sea,ivory],.63,pts,156);yield;
  }
  pipes.finish();yield;
  for(let i=0;i<=64;i++){
    const a=i*PI/8;
    route.push([13.96*sin(a),-6-i*.746,-13.96*cos(a)]);
  }
  route.push([3,-55,-13.56],[4.6,-56.2,-12.23],[4,-56.3,-11],[1,-55.6,-11.4],[0,-52,-11.15],[0,-8,-11.15],[-.34,-5.6,-11.61],[-2,-4.6,-12.37],[-2.64,-5.13,-13.71]);
  jobs.push(yield* dispatch(parent,route,220,32,39));
  yield;
}

export function* exchange(root,jobs,approach=root){
  const shaft=group(root,axis,0,radius);
  shaft.name='Pneumatic exchange';
  yield* roadway(root,approach);
  // Keep the west wall at the end of the siphon (x=40).
  const casing=group(shaft),scale=(axis-40)/38;
  casing.scale.set(scale,1,scale);
  yield* shell(casing,jobs);
  const machine=group(shaft);
  machine.scale.set(.74,1,.74);
  yield* engine(machine,jobs);
}