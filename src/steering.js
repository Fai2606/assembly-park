export const lockDegrees=270;
export const hubOffset=33;
const shiftEdge=Math.tan(20*Math.PI/180);
const knee=120,tail=2*(lockDegrees-knee)/knee,travelScale=4;
const touchTravel=.7;

// In wheel coordinates a circle starting at twelve has x = r sin(t),
// y = r (1 - cos(t)). The bearings of two points add up to the bearing
// of the chord. Measure how far the drag cuts across that expected arc.
function cutsRim(ax,ay,bx,by,threshold){
  const dx=bx-ax,dy=by-ay;
  const cross=(ax*bx-ay*by)*dy-(ax*by+ay*bx)*dx;
  const scale=Math.hypot(ax,ay)*Math.hypot(bx,by);
  return !scale||Math.abs(cross)>scale*Math.max(threshold*.15,Math.hypot(dx,dy)*.36);
}

export class HybridWheel {
  constructor(){this.center();}
  center(){
    this.value=this.target=this.age=0;
    this.x=this.y=this.travel=0;
    this.backing=this.turning=this.pulling=false;
    this.starting=true;
    this.gripAt(0,0,false);
  }
  gripAt(x,y,following){
    this.following=following;
    this.originX=this.approachX=x;
    this.originY=this.approachY=this.apex=y;
    this.slid=this.turning=false;
    this.beginStroke(x,y);
  }
  beginStroke(x,y){
    this.fromX=x;
    this.fromY=this.furthest=y;
    this.cut=this.pulling=false;
  }
  moveStart(x,y,threshold){
    // The same diagonal can be tangent to a hypothetical circle even
    // after a straight slide. Check how the finger arrived at the side.
    if(Math.hypot(x-this.approachX,y-this.approachY)>threshold*.56){
      this.slid=Math.hypot(this.approachX-this.originX,this.approachY-this.apex)>threshold*.4&&
        cutsRim(this.approachX-this.originX,this.approachY-this.apex,
          x-this.originX,y-this.apex,threshold);
      this.approachX=x;
      this.approachY=y;
    }
    this.beginStroke(x,y);
  }
  gear(x,y,touch){
    // Keep the screen's horizontal centre fixed. Mirror vertical travel in R.
    const dir=this.backing?-1:1,slack=touch?12:7,threshold=touch?56:48;
    const down=(y-this.fromY)*dir,offset=Math.abs(this.fromX);
    const margin=Math.max(slack,Math.min(threshold,down)*shiftEdge);
    const padding=down>slack&&offset>slack?slack:0;
    const outward=Math.abs(x)>Math.max(offset+padding,margin)&&x*this.fromX>=0;
    const sideways=Math.abs(x-this.fromX)>Math.max(slack,down*2.5);
    if(Math.abs(x)>margin||y < -slack)this.starting=false;
    // A sideways slide, a new high point or a retraced stroke starts a
    // fresh pull. Resting a finger never expires or accumulates distance.
    if(down<0||outward||sideways||(this.furthest-y)*dir>slack){
      if((y-this.apex)*dir<0)this.apex=y;
      this.moveStart(x,y,threshold);
    }else{
      if((y-this.furthest)*dir>0)this.furthest=y;
      // Fade from the centre's 20 degree cone to a small inward component
      // at the sides. A straight drop can still turn into an inward hook.
      const t=Math.min(1,Math.max(0,(offset-slack)/(threshold-slack)));
      const side=t*t*(3-2*t);
      const inward=(this.fromX-x)*Math.sign(this.fromX);
      const aligned=offset<=slack?Math.abs(x)<=margin:
        inward>=side*threshold*.27-(1-side)*margin;
      if(!this.cut&&down>0){
        this.cut=cutsRim(this.fromX-this.originX,this.fromY-this.apex,
          x-this.originX,y-this.apex,threshold);
      }
      const deliberate=aligned&&(this.cut||this.slid);
      this.pulling=deliberate&&down>=(touch?16:12);
      if(deliberate&&down>=threshold){
        this.backing=!this.backing;
        this.starting=false;
        this.gripAt(x,y,true);
        this.value=this.target=this.travel=this.x=this.y=0;
        return this.backing;
      }
      if(!aligned&&x*this.fromX<0)this.moveStart(x,y,threshold);
    }
    if(!this.pulling&&!this.originX&&!this.originY){
      const hub=y>hubOffset*.5?hubOffset:0;
      if(Math.hypot(x,y-hub)<=slack){
        this.beginStroke(0,hub);
        this.turning=false;
        this.approachX=0;
        this.approachY=this.apex=hub;
        this.slid=false;
      }
    }
    return this.backing;
  }
  get choosing(){
    // The short start delay applies only to power. A deliberate partial
    // pull brakes the car until the driver completes or cancels the stroke.
    return this.pulling||(this.starting&&this.age<.15);
  }
  aim(dx,touch,width){
    const dead=touch?5:3;
    const span=Math.min(touch?34:48,Math.max(20,(width*.45-dead)/(1+tail)));
    const t=Math.max(0,Math.abs(dx)/travelScale-dead)/span;
    const u=Math.min(1,(t-1)/tail);
    const angle=t<=1?t*knee:knee+(lockDegrees-knee)*u*(2-u);
    this.target=angle?Math.sign(dx)*angle/lockDegrees:0;
  }
  advance(dt,elapsed=this.age+dt){
    this.age=elapsed;
    // The wheel and the front tyres use the same filtered value. Run once
    // per frame so holding a still pointer lets the rim catch up.
    const amount=Math.abs(this.target);
    const beyond=Math.max(0,(amount*lockDegrees-knee)/(lockDegrees-knee));
    const rate=amount<Math.abs(this.value)||this.value*this.target<0?23:18-5*beyond;
    this.value+=(this.target-this.value)*-Math.expm1(-rate*dt);
    if(Math.abs(this.target-this.value)<.0002)this.value=this.target;
    return this.value;
  }
  drag(x,y,touch,width){
    const grip=touch?9:6;
    const reverse=this.gear(x,y,touch);
    // Finish a long diagonal shift before taking a fresh steering grip.
    // Never feed the shift itself into the steering integrator.
    if(this.following){
      const dx=x-this.originX,along=(y-this.originY)*(reverse?1:-1);
      if(along>0&&Math.abs(dx)<=along*2+1)this.gripAt(x,y,true);
      else if(Math.hypot(dx,along)>grip)this.following=false;
    }
    x-=this.originX;
    y=(y-this.originY)*(reverse?-1:1);
    // Scale both axes of the steering stroke, including curves and reverse.
    // Gear selection above stays in screen pixels.
    if(touch){x/=touchTravel;y/=touchTravel;}
    const radius=Math.hypot(x,y);
    if(radius<=grip||y<=0)this.turning=false;
    const vx=x-this.x,vy=y-this.y,step=Math.hypot(vx,vy);
    if(!this.turning||y<=grip){
      this.turning=Math.abs(x)>grip&&Math.abs(x)>=y*.65;
      this.travel=x;
    }else if(step>=(touch?3:1.5)){
      const previous=Math.hypot(this.x,this.y);
      if(radius-previous<-.94*step&&Math.abs(this.travel)>previous*1.04){
        // Cutting straight back across the wheel should also unwind it.
        this.travel*=radius/previous;
      }else{
        // For a circle starting horizontally at the press, its tangent
        // turns by twice the bearing of the chord. Evaluate at the sample
        // midpoint. The sign distinguishes winding from tracing back.
        const a=this.x+x,b=this.y+y;
        const along=((a*a-b*b)*vx+2*a*b*vy)/(a*a+b*b||1);
        this.travel+=Math.max(-step,Math.min(step,along*2));
      }
    }else return reverse;
    this.x=x;this.y=Math.max(y,0);
    this.aim(this.travel,touch,width);
    return reverse;
  }
}
