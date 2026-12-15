import * as T from '../vendor/three.module.min.js';
import {prismNet,playNet} from './trails.js?v=43.6';
import {Figure,group,drum,oval,bronze,cream,ink,petrol} from './scenics.js?v=42.5';
import {ceiling} from './decks.js?v=43.6';

const {PI,sin,cos,sqrt,hypot,min,max}=Math,down=new T.Vector3(0,-1,0);
const gold=0xdab477,clay=0xb84f4b;

// The rotating arms hang over the circular landings. A single central
// swivel fits on each narrow span. Keep even the tilted skirt of a cone
// inside the inscribed circle between the two handrails.
export function ceilingToys(parent,chessBall,play=false){
  const rigs=[];
  function suspend({x,y,z},width,direction,cone=false){
    const reach=direction?width*.5:0,height=y+3.41;
    const hub=group(parent,x,height,z),beam=new Figure(hub);
    hub.name=play?'Playhouse swivel':'Prism mobile';
    if(play){
      // Hang from the net, never from the deck above an overpass.
      const span=width-.1;
      beam.rod(petrol,[-span,.27,0],[span,.27,0],.071);
      drum(beam,bronze,0,0,0,.053,.31);
    }else{
      drum(beam,bronze,0,0,0,.053,ceiling-height-.12);
      drum(beam,petrol,0,ceiling-height-.23,0,.26,.09,.32);
    }
    drum(beam,ink,0,-.08,0,.2,.18);
    drum(beam,gold,0,-.032,0,.213,.062);
    const bobs=[];
    for(let j=0;j<(direction?4:1);j++){
      const angle=j*PI/2,a=reach*sin(angle),b=reach*cos(angle);
      const length=direction?[2.18,1.94,2.27,2.31][j]:2.24;
      const bell=direction?!(j%2):cone;
      if(reach)beam.rod(bronze,[0,0,0],[a,0,b],.037);
      oval(beam,gold,a,-.016,b,.091);
      const pivot=group(parent,x+a,height,z+b),model=new Figure(pivot);
      pivot.userData.cordLength=length;
      pivot.name=(play?'Playhouse':'Prism')+' pendulum · '+(bell?'cone':'check');
      model.rod(0x885636,[0,0,0],[0,-length+.46,0],.016);
      if(bell){
        drum(model,j?gold:clay,0,-length-.21,0,.51,1.01,.046);
        drum(model,bronze,0,-length-.23,0,.515,.048,.504);
        drum(model,cream,0,-length+.03,0,.405,.06,.378);
        oval(model,gold,0,-length-.25,0,.102);
      }else chessBall(model,0,-length,0,.505);
      drum(model,gold,0,-length+(bell?.77:.488),0,.084,.07,.052);
      model.finish();
      bobs.push({pivot,angle,length,x:a,z:b,vx:0,vz:0});
    }
    beam.finish();
    rigs.push({x,y:height,z,hub,reach,direction,bobs,limit:width-.765});
  }
  if(play){
    for(const index of [4,7]){
      const room=playNet.rooms[index];
      suspend(room,room.r,0,index===7);
    }
    for(const i of [7,8]){
      const {frames,w}=playNet.lines[i],centre=frames[frames.length>>1];
      suspend(centre,w,0,i===7);
    }
  }else{
    for(const [index,dir] of [[4,-1],[6,1]]){
      const room=prismNet.rooms[index];suspend(room,room.r,dir);
    }
    for(const i of [3,6]){
      const {frames,w}=prismNet.lines[i];
      suspend(frames[Math.floor(frames.length/2)],w,0,i===6);
    }
  }
  const rope=new T.Vector3();
  let previousX=-100,previousZ=0,previousY=0;
  function advance(rig,dt,drive,x,y,z,dx,dz,vx,vz){
    const {hub,bobs,reach,limit,direction}=rig;
    const omega=direction*drive;
    hub.rotation.y+=dt*omega;
    for(const bob of bobs){
      const {length,pivot}=bob,a=hub.rotation.y+bob.angle;
      const ax=reach*sin(a),az=reach*cos(a);
      pivot.position.set(rig.x+ax,rig.y,rig.z+az);
      // Integrate in the room frame, so the mass trails its moving pivot.
      const damping=Math.exp(-1.19*dt);
      bob.vx=(bob.vx+(ax-bob.x)*19*dt/length)*damping;
      bob.vz=(bob.vz+(az-bob.z)*19*dt/length)*damping;
      bob.x+=bob.vx*dt;bob.z+=bob.vz*dt;
      const height=rig.y-sqrt(max(0,length**2-(bob.x-ax)**2-(bob.z-az)**2));
      if(Math.abs(height-y-1.09)<1.19){
        // Two horizontal capsules follow the shoulders and the long nose.
        for(const [start,end,r,h] of body){
          const u=bob.x-x,w=bob.z-z,k=min(end,max(start,u*dx+w*dz));
          let nx=u-k*dx,nz=w-k*dz;
          const d=hypot(nx,nz),rr=r*r-(height-y-h)**2;
          if(d*d>=rr)continue;
          if(d<1e-6){nx=dz;nz=-dx;}else{nx/=d;nz/=d;}
          const push=sqrt(rr)-d;
          bob.x+=nx*push;bob.z+=nz*push;
          const impact=max(0,(vx-bob.vx)*nx+(vz-bob.vz)*nz);
          const impulse=min(10,impact*1.32+push*8);
          bob.vx+=nx*impulse;bob.vz+=nz*impulse;
        }
      }
    }
    for(let j=0;j<bobs.length;j++){
      const bob=bobs[j],{pivot,length}=bob;
      const ax=pivot.position.x-rig.x,az=pivot.position.z-rig.z;
      for(let k=j+1;k<bobs.length;k++){
        const other=bobs[k],u=bob.x-other.x,v=bob.z-other.z,d=hypot(u,v);
        if(d>1.1||d<1e-6)continue;
        const m=(1.1-d)*.5/d;
        bob.x+=m*u;bob.z+=m*v;other.x-=m*u;other.z-=m*v;
        const jolt=max(0,((other.vx-bob.vx)*u+(other.vz-bob.vz)*v)*.72/(d*d));
        bob.vx+=jolt*u;bob.vz+=jolt*v;other.vx-=jolt*u;other.vz-=jolt*v;
      }
      // A padded rail rebounds the mass. The second constraint keeps
      // the suspension taut, with a fixed-length string at every angle.
      bound(bob,0,0,limit,0,0);
      bound(bob,ax,az,length*.87,az*omega,-ax*omega);
      const u=bob.x-ax,v=bob.z-az;
      rope.set(u,-sqrt(max(0,length*length-u*u-v*v)),v).divideScalar(length);
      pivot.quaternion.setFromUnitVectors(down,rope);
    }
  }
  return (dt,drive,x,z,y,rotation)=>{
    const n=max(1,Math.ceil(dt*100)),h=dt/n;
    if(!dt||hypot(x-previousX,z-previousZ,y-previousY)>3){
      previousX=x;previousY=y;previousZ=z;
    }
    const vx=(x-previousX)/(dt||1),vz=(z-previousZ)/(dt||1);
    const dx=(play?-1:1)*cos(rotation?.y||0),dz=sin(rotation?.y||0);
    for(let i=1;i<=n;i++)for(const rig of rigs){
      advance(rig,h,drive,previousX+vx*i*h-rig.x,previousY+(y-previousY)*i/n,
        previousZ+vz*i*h-rig.z,dx,dz,vx,vz);
    }
    previousX=x;previousZ=z;previousY=y;
  };
}
const body=[[-.73,.6,1.06,1.02],[.6,1.27,.837,1.25]];
function bound(b,x,z,limit,vx,vz){
  const u=b.x-x,v=b.z-z,d=hypot(u,v);
  if(d<=limit)return;
  const bounce=max(0,((b.vx-vx)*u+(b.vz-vz)*v)*1.46/(d*d));
  b.x=x+limit*u/d;b.z=z+limit*v/d;
  b.vx-=u*bounce;b.vz-=v*bounce;
}
