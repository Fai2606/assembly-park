import {flush,drum,oval,ribbon,coin,parasol,
  navy,petrol,wine,cream,ivory,bronze,light,sides,sin,cos,PI,tau} from './works.js?v=54';
const gold=0xd3a364,turquoise=0x4f958a,rust=0xb34439,coral=0xd17c6c;
const colours=[rust,petrol,wine,0x386478,turquoise];
function quad(m,c,a,b,d,e){
  m.tri(c,a,b,d);m.tri(c,d,b,e);
}
function rail(f,l,a,b,c,post,play,curve=false){
  const at=(p,h)=>[p[0],p[1]+h,p[2]];
  if(!curve)for(const [h,d,tint] of [[-.174,.159,c],[.124,.082,c],[.537,.031,bronze],[1.12,.068,gold]])
    f.rod(tint,at(a,h),at(b,h),d);
  if(post){
    f.rod(c,at(a,.032),at(a,1.133),.054);
    oval(l,light,...at(a,1.133),.078,.078,.078,7,4);
  }
  if(play){
    // A woven diamond net lets the interior of one chamber be seen
    // through the next, in contrast with the opaque acoustic tubes.
    // Two crossed strips keep a round thread's silhouette from inside
    // and outside the chamber. Knot ends are buried in the next strand.
    const dx=b[0]-a[0],dz=b[2]-a[2],r=.014/Math.max(.001,Math.hypot(dx,dz));
    const strand=(u,v,h)=>{
      for(const [x,y,z] of [[0,.016,0],[dz*r,0,-dx*r]]){
        const p=(o,k,t)=>[o[0]+t*x,o[1]+k+t*y,o[2]+t*z];
        quad(f,0xeabf8f,p(u,h,-1),p(u,h,1),p(v,h+.87,-1),p(v,h+.87,1));
      }
    };
    for(let j=0;j<4;j++){
      const h=.19+j*.879;
      strand(a,b,h);strand(b,a,h);
    }
    f.rod(c,at(a,3.72),at(b,3.72),.091);
    if(post)f.rod(c,at(a,1.16),at(a,3.72),.061);
  }
}
function tube(f,l,A,B,w,i,n,c,type){
  const at=(frame,k,d=0)=>{
    const a=k*PI/16;
    return frame.p((w+d)*cos(a),1.74+(w+d)*sin(a));
  };
  const rib=i===0||i%5===0||i===n-1;
  const b=i===n-1?B:A;
  for(const s of sides){
    if(type!==2)quad(f,i%5===0?navy:c,A.p(s*w,0),B.p(s*w,0),A.p(s*w,1.74),B.p(s*w,1.74));
    if(rib&&type!==2)f.rod(cream,b.p(s*w),b.p(s*w,1.74),.077);
    if(type!==2)l.rod(0xffdeb3,A.p(s*(w-.016),.53),B.p(s*(w-.016),.53),.029);
  }
  for(let j=0;j<16;j++){
    const opaque=type===1||type===3&&i%9<6;
    const tint=j===7||j===8?0xd4ae74:j%3===1?0x425e62:c;
    if(opaque)quad(f,tint,at(A,j),at(B,j),at(A,j+1),at(B,j+1));
    if(rib)f.rod(j%4?ivory:gold,at(b,j),at(b,j+1),.081);
    if((!opaque||type===2)&&j%3===0)
      f.rod(c,at(A,j),at(B,j),.043);
    if(j===7&&i%5!==0)l.rod(0xffefd7,at(A,8,-.12),at(B,8,-.12),.063);
  }
}

// Continuous coloured fascias wrap both the ramps and the round junctions.
export function* galleries(net,parent,f,l,play){
  for(const [idx,line] of net.lines.entries()){
    const {frames,w,type}=line,tint=colours[(idx+1)%5];
    const n=frames.length-1;
    // Shared cross sections leave no polygon caps sticking out of bends.
    for(const s of sides){
      for(const [h,d,c] of [[-.174,.159,tint],[.124,.082,tint],[.537,.031,bronze],[1.12,.068,gold]]){
        let previous;
        for(const {p} of frames){
          const count=d>.1?8:6;
          const section=Array.from({length:count},(_,i)=>p(s*w+d*cos(i*tau/count),h+d*sin(i*tau/count)));
          if(previous)f.join(c,previous,section);
          previous=section;
        }
      }
    }
    for(let i=0;i<n;i++){
      const A=frames[i],B=frames[i+1];
      // One continuous deck, with the edging cut into the surface.
      // Stacked planes would shimmer where the ribbon turns uphill.
      const section=(a,b,c)=>quad(f,c,A.p(a),A.p(b),B.p(a),B.p(b));
      quad(f,navy,A.p(-w,-.39),A.p(w,-.39),B.p(-w,-.39),B.p(w,-.39));
      const deck=play?(idx%2?0x8a3944:0x367575):idx%2?0xc88673:0xddbc94;
      const marker=play?i%6<3:!(i%3);
      const mid=play?.092:.33;
      section(-mid,mid,marker?(play?cream:tint):deck);
      for(const s of sides){
        quad(f,tint,A.p(s*w),B.p(s*w),A.p(s*w,-.39),B.p(s*w,-.39));
        section(s*mid,s*(w-.42),deck);
        section(s*(w-.42),s*(w-.386),gold);
        section(s*(w-.386),s*(w-.32),tint);
        section(s*(w-.32),s*(w-.11),(i>>1)%2?cream:tint);
        section(s*(w-.11),s*w,tint);
        rail(f,l,A.p(s*w),B.p(s*w),tint,!(i%3),type===2,true);
        if(i%3!==0)l.rod(light,A.p(s*(w-.162),-.393),B.p(s*(w-.162),-.393),.035);
      }
      if(play||type)tube(f,l,A,B,w,i,n,tint,type);
    }
    if(f.xyz.length>135000)flush(f,l);
    yield;
  }
  for(const [idx,{x,z,y,r,walls}] of net.rooms.entries()){
    if(!r)continue;
    const c=colours[idx%5];
    const centre=[x,y,z],base=[x,y-.392,z];
    const fan=(a,b)=>{
      const u=[a[0],base[1],a[2]],v=[b[0],base[1],b[2]];
      f.tri(play?0x4b7473:0xc7966c,centre,a,b);
      f.tri(navy,base,v,u);
      quad(f,c,a,b,u,v);
    };
    for(const {a,b,frames,w} of net.lines){
      if(a!==idx&&b!==idx)continue;
      const frame=frames[a===idx?0:frames.length-1];
      fan(frame.p(-w),frame.p(w));
    }
    for(const [i,[a,b]] of walls.entries()){
      fan(a,b);
      rail(f,l,a,b,c,!(i%3),play);
      if(play&&idx!==7)f.tri(i%4<2?c:0xd6b483,[x,y+3.99,z],[a[0],y+3.72,a[2]],[b[0],y+3.72,b[2]]);
    }
    // Inlaid discs fit inside the shortest door chord.
    coin(f,play?0x235557:0x493748,x,y+.01,z,r-.78,52);
    ribbon(f,[cream,c],x,y+.018,z,r-1.064,.201,48);
    ribbon(f,[gold],x,y+.02,z,r-1.23,.041,56);
    if(play){
      coin(f,c,x,y+.019,z,1.14,32);
      for(const h of [3.61,3.72])ribbon(h===3.61?l:f,[h===3.61?light:bronze],x,y+h,z,1.43,.106);
      if(idx>4&&idx!==7)parasol(f,x,y+4.06,z,r,idx===10?.8:1.15,idx%2?rust:petrol,12);
      for(let j=0;j<8;j++){
        const a=j*PI/4;
        oval(l,0xffecbf,x+1.518*cos(a),y+3.564,z+1.518*sin(a),.11);
      }
    }
    // Suspend the top spans over the lower ones on paired cable stays.
    // Closed high decks need no legs crossing a route underneath.
    if(!play&&y<5){
      for(const [h,R,col] of [[.02,1.75,navy],[.27,1.4,c],[.44,1.22,bronze]])
        drum(f,col,x,h,z,R,.234);
      for(let i=0;i<10;i++)drum(f,i%2?c:cream,x,.671+i*(y-.98)/10,z,.94,(y-.98)/10);
      drum(f,bronze,x,y-.82,z,1.01,.433,2.41);
    }
    if(f.xyz.length>135000)flush(f,l);
    yield;
  }
}
