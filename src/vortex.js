import {Figure,group,finish,flush,oval,bronze,wine,cream,foam,light,petrol,sin,cos,PI,tau} from './works.js?v=45';

// A fixed bridge through two nested optical drums. The striped, pearled
// liner rolls around the walker while the deck and both handrails stay put.
export function* vortex(room,y,z){
  const surround=group(room,0,y+2.04,z);
  const liner=group(surround),dials=group(surround);
  const f=new Figure(liner),l=new Figure(liner),shell=new Figure(surround),fixed=new Figure(surround);
  const at=(x,a,r)=>[x,r*sin(a),r*cos(a)];
  const n=48,steps=60;
  function rim(m,x,r,w,c){
    for(let k=0;k<n;k++)m.rod(c,at(x,k*tau/n,r),at(x,(k+1)*tau/n,r),w);
  }
  for(const s of [-1,1]){
    for(const [x,r,c,w] of [[14.61,2.98,wine,.214],[14.83,2.94,bronze,.076],[14.96,2.92,petrol,.103],[15.04,2.891,light,.024]]){
      rim(c===light?fixed:shell,s*x,r,w,c);
    }
    yield;
    for(let i=0;i<32;i++)oval(fixed,light,...at(14.77*s,i*tau/32,3.09),.059);
  }
  finish(shell,fixed);yield;
  const palette=[0x21454b,0x163540,0x132538,0x0c1427,0x101c30,0x172739,0x452334,0x64303c];
  for(let i=0;i<steps;i++){
    if(i&&i%20===0){flush(f,l);yield;}
    const p=(k,j,r=2.858)=>at((k/steps-.5)*29.1,j*tau/n+tau*k/steps*.74,r);
    for(let j=0;j<n;j++){
      const c=palette[j%8];
      f.tri(c,p(i,j),p(i,j+1),p(i+1,j));
      f.tri(c,p(i+1,j),p(i+1,j+1),p(i,j+1));
      if(j%8===0){
        f.rod(bronze,p(i,j,2.83),p(i+1,j,2.83),.032);
        if(i%3===0)oval(l,j%16===0?cream:foam,...p(i,j,2.792),.052,.052,.052,6,4);
      }else if((j*13+7*i)%19===0)oval(l,0x7aaba6,...p(i,j,2.813),.027,.027,.027,5,3);
    }
  }
  yield;
  finish(f,l);yield;
  const m=new Figure(dials),glow=new Figure(dials);
  for(let i=-4;i<=4;i++){
    if(i===-1||i===2){flush(m,glow);yield;}
    const x=i*3.19;
    rim(m,x,2.788,.043,0x0b1221);
    for(let j=0;j<n;j++){
      if(j%8>4)continue;
      const a=(j+3*i)*tau/n;
      glow.rod(i%2?0xe6a478:0x7dd7ce,at(x,a,2.735),at(x,a+tau/n,2.735),.025);
    }
  }
  finish(m,glow);
  return t=>{liner.rotation.x=.48*t;dials.rotation.x=-.26*t;};
}
