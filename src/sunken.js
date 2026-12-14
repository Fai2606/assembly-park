import * as T from '../vendor/three.module.min.js';
import {Figure,group,finish,drum,oval,hose,arch,cos,sin,PI,tau,sides} from './scenics.js?v=38';
import {stone,marble,jade,slate,ink,gilt,patina,brass,mint,gold,pink,ice,blue,rose,band,crystal,column,fan,portal,compass} from './thalassa.js?v=38';
import {tideways,pillars,locks,trackX,trackZ} from './tideways.js?v=38';
import {tidalHalls,arcade} from './tidal-halls.js?v=38';
import {hatch} from './passage.js?v=36.2';
import {visitGroup} from './rooms.js?v=38';
function* wreck(parent){
  // The pressure hull has lost an entire wedge. You can steer in between
  // the broken ribs and look out through the missing observation dome.
  const g=group(parent,89,hatch.y,-31,-PI/4),p=group(g,0,7.14,0);p.rotation.z=-.114;
  const f=new Figure(p),l=new Figure(p);
  for(let j=0;j<48;j++){
    const a=j*tau/48,b=(j+1)*tau/48;
    const pt=(r,y,t)=>[r*sin(t),y,r*cos(t)];
    const plate=(m,c,r,y,rr,h)=>{
      m.tri(c,pt(r,y,a),pt(rr,h,a),pt(r,y,b));m.tri(c,pt(r,y,b),pt(rr,h,b),pt(rr,h,a));
    };
    plate(f,slate,0,-4.73,7,-4.73);plate(f,j%2?stone:patina,7,-4.73,14,-2.25);
    plate(f,brass,14,-2.25,16,-1.64);
    if(j<5||j>=43||j===13||j===30)continue;
    plate(f,j%2?stone:marble,16,-1.64,16,.2);plate(l,j%2?ice:mint,16,.2,16,.4);
    plate(f,j%5?patina:slate,16,.4,11,2.47);
    plate(f,j%2?stone:slate,11,2.47,8.1,2.68);
    plate(f,marble,8.1,2.68,6.87,4.42);
    const c=(a+b)*.5;
    f.rod(ink,pt(15.93,-.62,c),pt(16.18,-.62,c),.48,.46,14);
    f.rod(brass,pt(16.05,-.62,c),pt(16.17,-.62,c),.56,.55,14);
    l.rod(j%3?ice:pink,pt(16.19,-.62,c),pt(16.24,-.62,c),.34,.34,14);
    if(j%3===0){
      f.rod(gilt,pt(15.97,.48,a),pt(8.11,2.76,a),.086);
      hose(f,[marble],.23,[pt(7,-4.73,a),pt(12,-2.74,a),pt(12,1.83,a),pt(6.77,4.37,a),pt(4.81,6.72+j%4,a)],12);
    }
  }
  for(const s of sides)for(let j=0;j<4;j++)hose(f,[j%2?rose:gilt],.13,
    [[s*(6.32+j),2.8,8.53],[s*8,2,11],[s*(7+j*.58),4,13.78],[s*7.66,j-1.96,15.5]],14);
  drum(f,patina,0,-4.72,-3,4.19,1.52,2.79);
  drum(l,mint,0,-3.19,-3,2.47,.23);
  finish(f,l);yield;
  const core=group(p,0,1.4,-3.12),gems=new Figure(core);
  crystal(gems,[mint,ice,blue],0,-3.2,0,1.36,6.4);finish(new Figure(core),gems);
  const spins=[0,1,2].map(i=>{
    const b=group(core),m=new Figure(b),n=new Figure(b);
    band(m,gilt,0,0,0,3.61+i*.64,.28,56,true);
    band(n,i%2?pink:mint,0,0,.022,3.67+i*.64,.07,56,true);
    for(let j=0;j<10;j++)oval(n,ice,(3.6+i*.64)*sin(j*PI/5),(3.6+i*.64)*cos(j*PI/5),0,.146);
    finish(m,n);return b;
  });
  return t=>spins.forEach((q,i)=>q.rotation.set(.49*sin(t+i),t*(i+1)*.27,i*1.16));
}
function* steles(parent){
  const p=group(parent,127,hatch.y,72),eyes=[];
  for(let i=-1;i<=1;i++){
    const g=group(p,i*10.6,0,i?0:-6.2,-.22-i*.55);
    const f=new Figure(g),l=new Figure(g);
    const k=i?.81:1.13;g.scale.setScalar(k);
    drum(f,slate,0,0,0,5.04,.68,4.8);
    drum(f,stone,0,.68,0,4.64,1.79,4);drum(f,gilt,0,2.47,0,4.21,.2);
    compass(f,l,0,2.69,0,4.06);
    const track=[[0,5,1.53],[0,4.5,2.44],[0,3.41,2.31],[0,2.99,1.13],[0,4,-1.31],[0,7,-2.32],
      [0,9.1,-.56],[0,11.3,.71],[0,14,-1.69],[0,16.7,-1.3],[0,18,1.29]];
    const path=new T.CatmullRomCurve3(track.map(q=>new T.Vector3(...q)));
    let prev;
    for(let j=0;j<=68;j++){
      const u=j/68,at=path.getPoint(u),d=path.getTangent(u);
      const r=.18+u*.93+1.12*Math.exp(-(((u-.661)*8.35)**2))+.112*cos(j*PI);
      const row=Array.from({length:16},(_,v)=>{
        const a=v*tau/16;return [r*sin(a)*.77,at.y+d.z*r*cos(a),at.z-d.y*r*cos(a)];
      });
      if(prev)f.join(j%6===0?brass:j%2?stone:jade,prev,row);prev=row;
      if(j>26&&j<65&&j%3===0){
        const a=[0,at.y-.5,at.z-r*.65],b=[0,at.y+.61,at.z-r*.65],c=[0,at.y+1.33,at.z-r-2.2];
        f.tri(i?rose:gilt,a,b,c);f.rod(brass,a,c,.093,.04);
      }
    }
    oval(f,stone,0,17.7,.99,1.41,2.01,2.32);
    f.rod(marble,[0,17.16,2.41],[0,15.69,5.83],1.07,.63,18);
    f.rod(gilt,[0,15.81,5.54],[0,15.59,6],.84,.88,18);
    for(const s of sides){
      oval(f,ink,s*1.14,18.02,1.87,.47,.67,.75);
      oval(l,mint,s*1.47,18.03,2.08,.27,.34,.34);
      oval(f,ink,s*1.61,18.04,2.23,.14,.22,.14);
      for(let j=0;j<6;j++)f.rod(j%2?gilt:jade,[0,10.48,-.93],[s*(2.28+j*.31),10+j*.94,-2.74],.37,.086);
      fan(f,3.28*s,.7,2.11,4.95,rose,i+s);
    }
    for(let j=-2;j<=2;j++)crystal(f,[brass,gilt,marble],j*.48,18.88,.64,.48,3.51-.66*Math.abs(j));
    finish(f,l);
    const cue=group(g,0,12,0),pearls=new Figure(cue);
    for(let j=0;j<9;j++)oval(pearls,j%3?mint:gold,5.25*sin(j*tau/9),1.86*cos(j*tau/9),5.25*cos(j*tau/9),.1+.085*(j%3));
    finish(new Figure(cue),pearls);eyes.push(cue);yield;
  }
  return t=>eyes.forEach((q,i)=>{q.rotation.y=t*.45+2.1*i;q.position.y=11.74+2*sin(t+i);});
}
// Compact contact hulls remain available during streaming. No invisible
// box crosses the nave, the saucer opening or the gaps between the steles.
function boundary(parent,x,y,z,w,h,d,a=0){
  const n=new T.Mesh(new T.BoxGeometry(w,h,d));
  n.position.set(x,y,z);n.rotation.y=a;n.visible=false;parent.add(n);
}
export function buildReef(root){
  const sites=group(root),front=group(sites,hatch.x,hatch.y,hatch.z);
  arcade(front);
  const f=new Figure(sites),l=new Figure(sites);
  for(let i=-1;i<=1;i++)drum(f,slate,127+i*10.6,hatch.y,72-(i?0:6.2),i?4:5.6,.46);
  for(let j=0;j<14;j++){
    const x=90+14*cos(j*tau/14),z=-31+14*sin(j*tau/14);
    oval(l,ice,x,hatch.y+.18,z,.16,.14,.16);
  }
  for(let j=0;j<14;j++){
    const x=hatch.x+6+j*3.4,z=hatch.z+39+4*sin(j*.42);
    crystal(l,[blue,mint,ice],x,hatch.y+.2,z,.22,.95+.46*sin(j*.7));
    drum(f,patina,x,hatch.y,z,.66,.31,.46);
  }
  finish(f,l);
  sites.traverse(m=>{if(m.isMesh)m.userData.pavement=true;});
  for(const s of sides){
    boundary(front,s*34.68,20.53,5,18.72,3.08,41.26);
    boundary(front,s*43.08,9.51,5,1.54,19,41);
    boundary(front,s*34.5,9.68,-15,18.53,19.34,1.4);
    boundary(front,s*18.32,12.62,-16.73,16.22,25.11,3.3);
    for(const z of [-9.43,1,11.43,24.12])boundary(front,s*35,17,z,14,2,1.22);
    for(const x of [25.1,44.9])boundary(front,s*x,9,25,1.96,18,1.96);
  }
  // Four strips around the eye of the nave. Keep the circular skylight
  // open to the sea with a tight series of stepped, overlapping spans.
  for(let j=0;j<28;j++){
    const x=(j-13.5)*1.86;
    const half=Math.sqrt(Math.max(0,10.42**2-x*x));
    for(const s of sides)boundary(front,x,32.52,5+s*(half+16.46)/2,1.87,1.87,16.46-half);
  }
  boundary(front,0,15.7,-18.28,21.37,31.4,1.08);
  for(const [x,z] of pillars)boundary(front,x,16,z,2.27,32,2.27);
  for(const [x,z] of locks)boundary(front,x,5,z,2.24,10,2.24);
  const seal=new T.Mesh(new T.CylinderGeometry(5.53,5.59,24,20));
  seal.visible=false;seal.userData.slideX=15*trackX;seal.userData.slideZ=15*trackZ;seal.position.y=16;front.add(seal);
  const caisson=group(sites,89,hatch.y,-31,-PI/4);
  for(let j=3;j<=21;j++){
    const a=j*tau/24;
    boundary(caisson,14.55*sin(a),7.2,14.55*cos(a),4.25,4.29,2.1,a);
  }
  for(let i=-1;i<=1;i++){
    const a=group(sites,127+i*10.6,hatch.y,72-(i?0:6.2),-.22-i*.55),k=i?.81:1.13;
    boundary(a,0,9*k,-.82,2.86,13*k,4.42);
    boundary(a,0,17.32*k,1.91,2.75,5.6*k,5.49);
  }
  const spots=[[89,-31,wreck,'The split observatory'],[127,72,steles,'Hippocampus court']]
    .map(([x,z,build,name])=>({x,z,detail:visitGroup(sites,name,build,0)}));
  const state=tideways(),halls=visitGroup(front,'Hall of the two tides',tidalHalls,0);
  const eye=new T.Vector3(),look=new T.Vector3(),pose=new T.PerspectiveCamera();
  let time=0;
  const gate={
    leave:state.leave,previewHall:state.previewHall,act:state.act,tap:state.tap,
    get mask(){return state.mask;},get lane(){return state.lane;},get hint(){return state.hint;},get action(){return state.action;},get open(){return state.open;},get pressing(){return state.pressing;},
    update(dt,sub,visitor){
      time+=dt;state.update(dt,sub);
      const eye=sub||(visitor?.y < -4?visitor:null);
      for(const {x,z,detail} of spots){
        const d=eye?Math.hypot(eye.x-x,eye.z-z):Infinity;
        if(d<104)detail.prepare(d<59)?.(time);
        else if(d>121)detail.release();
      }
      seal.position.set(state.slide*trackX,16,state.slide*trackZ);seal.updateWorldMatrix(true,false);
      const near=eye?Math.hypot(eye.x-hatch.x,eye.z-hatch.z):Infinity;
      if(near<151)halls.prepare(near<88)?.(state,time);
      else if(near>168)halls.release();
    },
    reveal(camera){
      const a=state.reveal;
      const w=T.MathUtils.smootherstep(a,0,.73)*(1-T.MathUtils.smootherstep(a,3.7,4.5));
      eye.set(hatch.x-6+a,hatch.y+11.2+a*2.27,hatch.z+30.6);
      look.set(hatch.x+state.slide*.25,hatch.y+14.8-state.slide*.56,hatch.z);
      pose.position.copy(eye);pose.lookAt(look);
      camera.position.lerp(eye,w);camera.quaternion.slerp(pose.quaternion,w);
    }
  };
  return {sites,gate};
}
