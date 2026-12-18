import {walkingElephant} from './elephant-stride.js';

const {PI,sin,cos,abs,hypot,max,min}=Math;
const angle=a=>Math.atan2(sin(a),cos(a));
const clamp=(x,a,b)=>min(b,max(a,x));

// The short stretch of grass between the lake and the orchid house and
// the longer one between the orchard, the dairy beam and the colonnade.
// The last radius is the space available on either side to yield.
export const walks=[
  {a:[79.8,43.15],b:[84.9,41.62],radius:1,aside:.24,pace:1.31,size:1.45,
    start:.556,phase:.44,coat:0x878da0,shade:0x757683},
  {a:[89.94,-66.31],b:[81.64,-52.88],radius:2.14,aside:.97,pace:1.57,size:1.88,
    start:.06,phase:.12,coat:0x9fa7ad,shade:0x888994}
];

// Integrate a half-turn with zero curvature at both ends. The table is
// shared. Sample by distance, so the centre always walks a forward arc.
const count=80,bend=[[0,0]];
const heading=t=>PI*t-.5*sin(2*PI*t);
for(let i=0;i<count;i++){
  const a=heading((i+.5)/count);
  bend.push([bend[i][0]+cos(a),bend[i][1]+sin(a)]);
}
const unit=2/bend[count][1];
function circuit({a,b,radius}){
  const x=b[0]-a[0],z=b[1]-a[1],straight=hypot(x,z);
  const s=x/straight,c=z/straight,yaw=Math.atan2(s,c);
  const half=straight+radius*unit*count;
  function sample(p,side,out){
    p%=2*half;
    const back=p>=half,t=back?p-half:p;
    let d=min(straight,t),u=-radius,turn=0;
    if(t>straight){
      const f=(t-straight)/(half-straight),k=min(count-1,Math.floor(f*count));
      const from=bend[k],to=bend[k+1],r=f*count-k;
      d+=radius*unit*(from[0]+r*(to[0]-from[0]));
      u+=radius*unit*(from[1]+r*(to[1]-from[1]));
      turn=heading(f);
    }
    if(back){d=straight-d;u=-u;turn+=PI;}
    out.yaw=yaw+turn;
    out.x=a[0]+s*d+c*u+side*cos(out.yaw);
    out.z=a[1]+c*d-s*u-side*sin(out.yaw);
    return out;
  }
  return {sample,length:2*half};
}

// A swept body and a narrower extension for the curled trunk. Use the
// same contour for a bumper, a visitor and a step towards either of them.
function gap(at,size,x,z,out){
  const s=sin(at.yaw),c=cos(at.yaw);
  const u=(x-at.x)*c-(z-at.z)*s,v=(x-at.x)*s+(z-at.z)*c;
  const flank=v-clamp(v,-.88*size,1.12*size);
  const nose=v-clamp(v,1.12*size,1.77*size);
  const d=hypot(u,flank)-1.055*size,n=hypot(u,nose)-.846*size;
  if(out){
    const f=d<n?flank:nose;
    out.set(u*c+f*s,0,f*c-u*s);
    if(out.lengthSq()<1e-8)out.set(c,0,-s);
    out.normalize();
  }
  return min(d,n);
}

export function meadowElephants(park,dynamic,shadow,ground,plants,footprints){
  const herd=walks.map(spec=>{
    const {size,pace,aside}=spec;
    const {g,pose}=walkingElephant(park,spec,ground,true);
    const {sample,length}=circuit(spec);
    const reach=g.userData.clearance;
    dynamic.add(g);
    shadow(g,0,.05,2.36,3.78);
    footprints.push({g,reach});
    // Mark the route after buildings, the ordinary herd and trees have
    // been placed. New grazing walks and seed heads leave this strip open.
    const marks=Math.ceil(length/2.8);
    for(let k=0;k<marks;k++){
      const {x,z}=sample(length*k/marks,0,{});
      plants.push({x,z,size:size*1.23+aside});
    }
    let travel=length*spec.start,side=0,speed=0;
    const now=sample(travel,side,{}),next={},ahead={};
    pose(spec.phase,0,now,0);
    function contact(x,y,z,r,out,ignored){
      // A look at this elephant can pass through its own cheek. The
      // other walker, all walls, and ordinary boom checks remain solid.
      if(g===ignored)return false;
      const p=g.position;
      if(abs(p.x-x)>r+reach||abs(p.z-z)>r+reach||y+r<p.y||y-r>p.y+2.055*size)return false;
      if(gap(now,size,x,z)>=r)return false;
      if(out)gap(now,size,x,z,out);
      return true;
    }
    function update(time,dt,car,cat,bird,lane){
      if(dt<=0)return;
      let request=0,weight=0,paceFactor=1;
      const near=p=>p&&p.y>g.position.y-2&&p.y<g.position.y+2.1*size+.46&&
        abs(p.x-now.x)<reach+7&&abs(p.z-now.z)<reach+7;
      const rider=near(car),walker=near(cat),wing=near(bird);
      function yieldTo(p,r){
        const x=p.x-now.x,z=p.z-now.z,s=sin(now.yaw),c=cos(now.yaw);
        const across=x*c-z*s,d=gap(now,size,p.x,p.z)-r;
        if(x*s+z*c<-.15*size||d>=4)return;
        const strength=clamp(1-d/4,0,1);
        if(strength>weight){
          weight=strength;
          const away=abs(across+side)<.08?(side>0?1:-1):(across+side>=0?-1:1);
          request=away*aside*strength;
        }
        // Ease to a halt before the final guard. A visitor beside the
        // flank can continue walking alongside without stopping the herd.
        if(abs(across)<size*1.055+r+.08)paceFactor=min(paceFactor,d<=.045?0:clamp(d/1.1,.11,1));
      }
      if(walker)yieldTo(cat,.86);
      if(wing)yieldTo(bird,1.22);
      if(rider)yieldTo(car,2.22);
      sample(travel+.53*size,side,ahead);
      const turn=angle(ahead.yaw-now.yaw);
      const target=pace*(.956+.044*cos(travel*.82))*(1-min(.32,abs(turn)*.43))*paceFactor;
      speed+=(target-speed)*(1-Math.exp(-dt*(target>speed?3.2:7.1)));
      if(!target&&speed<.012)speed=0;
      const stride=speed*dt,shift=dt*.28*size;
      let offset=abs(request-side)<.0003?side:side+clamp((request-side)*dt*2.5,-shift,shift);
      let distance=travel+stride;
      sample(distance,offset,next);
      function approaching(p,r){
        const d=gap(next,size,p.x,p.z);
        return d<r&&d<gap(now,size,p.x,p.z)-1e-7;
      }
      const unsafe=()=>walker&&approaching(cat,.86)||wing&&approaching(bird,1.22)||
        rider&&approaching(car,2.22)||lane?.near(next.x,next.z,reach+.11);
      if(unsafe()){
        speed=0;distance=travel;
        // While blocked, finish a step away but never sidle back into the player.
        sample(distance,offset,next);
        if(unsafe()){offset=side;sample(distance,offset,next);}
      }
      side=offset;travel=distance%length;
      now.x=next.x;now.z=next.z;now.yaw=next.yaw;
      pose(time+spec.phase*8,dt,now,turn*min(1,speed/pace*1.7),walker?cat:wing?bird:rider?car:null);
    }
    return {update,contact};
  });
  return {
    update(t,dt,car,cat,bird,lane){for(const a of herd)a.update(t,dt,car,cat,bird,lane);},
    contact(x,y,z,r,out,ignored=null){for(const a of herd)if(a.contact(x,y,z,r,out,ignored))return true;return false;}
  };
}
