// A recessed observation gallery overlooking the dairy. The lip bends
// around the collector. Four elliptical risers return to the level deck.
import {Figure,group,sin,cos,tau,sides,PI,drum,oval} from './scenics.js?v=54';
import {cast} from './foundry.js?v=54';
import {enamel} from './dairy-panels.js';
import {gateZ} from './dairy-lab.js';

const {shell,rail,signal,light,amber,glassBlue}=enamel;
const ink=0x102638,night=0x132c46,pad=0x1c3656,steel=0x536d82,
  tread=[0x21425d,0x2b4d67,0x355570,pad],duck=0x214e5d,bronze=0xb88050;
const front=gateZ-6.75,half=5.35,depth=3.94,run=.61,rise=.165,count=4;
const outer=count-1+.27,segments=36;
export const recess=count*rise;
const underside=-recess-.384;
export const screenZ=x=>34.93-.0204*x*x;
// The landing is the ceiling of the portal approach. Allow for the near
// plane of the lens when looking straight down from the lower room.
export function galleryWall(x,z,y){
  if(z<front-.15||y<underside-.24)return false;
  return y>-.97||Math.abs(x)<half+run*outer+.2&&z>front+bow(x)-.23;
}
function bow(x){
  return Math.abs(x)<half?.812*(1+cos(PI*x/half)):0;
}
export function atRailing(x,z,r){
  // Leave enough lateral clearance where the front rail turns.
  const slope=Math.abs(x)<half?.812*PI/half*sin(PI*x/half):0;
  return z<front+bow(x)+r*Math.sqrt(1+slope*slope);
}
export function deckOffset(x,z,exact=false,heading=0,cx=x,cz=z){
  if(Math.abs(x)>=half+count*run||z>=front+depth+count*run)return 0;
  const v=Math.max(0,z-front);
  // Match the controller's fore / aft grade samples. A pitched sole
  // touches first at its low edge, roughly .05 from its centre.
  const ax=exact?sin(heading):0,az=exact?cos(heading):0;
  const contact=exact?.05*Math.abs(deckOffset(cx+ax*.36,cz+az*.36)-
    deckOffset(cx-ax*.36,cz-az*.36))/.72:0;
  for(let i=0;i<count;i++){
    const a=half+run*i,b=depth+run*i,u=x/a,w=v/b;
    const radial=Math.sqrt(u*u+w*w),d=(radial-1)*b;
    const y=(i-count)*rise;
    // The paws feel each tread. The body follows the average grade so
    // the chase camera never jumps by a riser's height.
    if(exact){
      // Pitch rotates the paws uphill by the leg height times the
      // slope. Resolve that displacement along the ellipse normal, so
      // travelling across a tread does not lift a paw a whole step early.
      const across=radial>0?(u*b/a*ax+w*az)/radial:0;
      if(d<-(.073+.132*across*across))return y+contact;
    }else{
      if(d<-.24)return y;
      if(d<.24)return y+rise*(d+.24)/.48;
    }
  }
  return contact;
}
// The next riser casts a narrow shadow at the back of the tread.
// Bake this into the edge colours without layered shadow polygons.
function strip(f,c,a,b,shade=1){
  const tint=(start,end)=>{
    if(shade!==1)for(let j=f.rgb.length-9+start;j<f.rgb.length-9+end;j++)f.rgb[j]*=shade;
  };
  for(let i=1;i<a.length;i++){
    const l=a[i-1],r=a[i],u=b[i-1],v=b[i];
    if(l[0]!==u[0]||l[1]!==u[1]||l[2]!==u[2]){f.tri(c,l,u,r);tint(3,6);}
    if(r[0]!==v[0]||r[1]!==v[1]||r[2]!==v[2]){f.tri(c,r,u,v);tint(3,9);}
  }
}
function arc(k,y){
  return Array.from({length:segments+1},(_,i)=>{
    const a=PI*(i/segments-.5);
    return [(half+run*k)*sin(a),y,front+(i===0||i===segments?0:(depth+run*k)*cos(a))];
  });
}
const level=(a,y)=>a.map(([x,,z])=>[x,y,z]);
function rim(f,l,path){
  let a=path;
  for(const [y,c] of [[-.058,shell],[-.18,steel],[-.238,glassBlue],[-.56,ink]]){
    const b=level(path,y);
    strip(c===glassBlue?l:f,c,a,b);a=b;
  }
}

// The lower face has a radiused return, giving the factory a continuous
// coaming instead of a flat slab through the step well.
function landing(f,l){
  const inner=arc(0,-recess),lip=inner.map(([x,y])=>[x,y,front+bow(x)]);
  let a=lip;
  for(const [pct,c] of [[.074,shell],[.092,bronze],[.125,ink],[1,duck]]){
    const b=lip.map(([x,y,z],i)=>[x,y,z+(inner[i][2]-z)*pct]);
    strip(f,c,a,b,pct===1?.58:1);a=b;
  }
  a=lip;
  for(const [y,c] of [[-.07,shell],[-.13,steel],[-.19,light],[-.315,ink],[underside+recess,steel]]){
    const b=level(lip,y-recess);
    strip(c===light?l:f,c,a,b);a=b;
  }
  strip(f,night,a,level(inner,underside));
  strip(f,ink,level(inner,underside),arc(outer,-.56));
  for(let i=0;i<count;i++){
    const y=rise*(i-count),top=y+rise;
    let edge=arc(i,y);
    for(const [k,h,c] of [[0,top-.052,night],[0,top-.018,bronze],
      [.031,top,shell],[.142,top,shell],[.193,top,ink],[i===count-1?.27:1,top,tread[i]]]){
      const next=arc(i+k,h);
      strip(f,c,edge,next,k===1?.46:1);edge=next;
    }
  }
  // End cheeks close the stepped section at both sides of the gallery.
  for(const s of sides){
    const side=(k,y)=>[s*(half+k*run),y,front];
    const undersideAt=k=>side(k,underside+(-.56-underside)*k/outer);
    for(let i=0;i<count;i++){
      const j=i===count-1?outer:i+1,y=rise*(i-count+1);
      const a=[side(i,y),side(j,y)],b=[side(i,y-.09),side(j,y-.09)];
      strip(f,shell,a,b);strip(f,steel,b,[undersideAt(i),undersideAt(j)]);
    }
  }
}

function railings(f,l){
  const margin=half+run*3;
  const elevation=x=>-recess+recess*Math.min(1,Math.max(0,(Math.abs(x)-half+.18)/(margin-half+.36)));
  // Sweep the section along the whole arc, with no capped cylinder seams.
  const xs=[-13.65,-margin-.18,-half+.18];
  for(let j=-11;j<=11;j++)xs.push(half*j/12);
  xs.push(half-.18,margin+.18,13.65);
  for(const [h,r,c,n] of [[.964,.077,signal,10],[.461,.028,rail,6]]){
    let last;
    for(const x of xs){
      const a=Math.abs(x)<half?Math.atan(-.812*PI/half*sin(PI*x/half)):0;
      const ring=Array.from({length:n},(_,j)=>{
        const q=tau*j/n,shift=r*cos(q);
        return [x-shift*sin(a),elevation(x)+h+r*sin(q),front+bow(x)+.072+shift*cos(a)];
      });
      if(last)f.join(c,last,ring);
      last=ring;
    }
  }
  for(const s of sides)for(const u of [1.3,3.35,5.12,7.48,9.51,11.58,13.64]){
    const x=u*s,z=front+bow(x)+.072,y=elevation(x),beacon=u===5.12||u===7.48;
    const r=beacon?.096:.043;
    drum(f,rail,x,y,z,r,.975,r,8);
    drum(f,steel,x,y,z,1.64*r,.166,1.35*r,8);
    if(!beacon)continue;
    drum(f,ink,x,y+.806,z,.123,.278,.123,12);
    drum(f,amber,x,y+1.07,z,.136,.051,.136,12);
    oval(l,light,x,y+1.178,z,.113,.121,.113,10,5);
  }
}

export function gallery(deck){
  const g=group(deck),f=new Figure(g),l=new Figure(g);
  g.name='Observation gallery';
  const cut=arc(outer,0);
  const start=[[-14.75,0,front+.99],[-13.76,0,front],cut[0]];
  const end=[cut.at(-1),[13.76,0,front],[14.75,0,front+.99]];
  for(const edge of [start,end])rim(f,l,edge);
  const nose=[...start.slice(0,-1),...cut,...end.slice(1)];
  const aft=nose.map(([x],i)=>{
    // Distribute vertices across the much wider window frame.
    const u=14.75*(2*i/(nose.length-1)-1);
    return [u,0,screenZ(u)+.29];
  });
  // Connect the front to the stern with a single skin. There is no solid
  // deck below the lowered floor, or hidden solid over the camera.
  strip(f,pad,nose,aft);
  strip(f,night,level(nose,-.56),level(aft,-.56));
  rim(f,l,[nose[0],...aft,nose.at(-1)]);
  landing(f,l);
  // Looking in from beyond the lip can put the guard in front of the
  // player. Keep the deck skin independent of this vertical obstruction.
  const guard=new Figure(g);
  railings(guard,l);
  cast(f).userData.stairDeck=true;
  cast(l,true);cast(guard);
}
