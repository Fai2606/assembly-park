export const lockDegrees=270;
export const hubOffset=33;
const shiftEdge=Math.tan(20*Math.PI/180);
const knee=120,tail=2*(lockDegrees-knee)/knee,travelScale=4;

function touchLock(width){
  return Math.min(144,Math.max(96,width/3));
}

// Keep the first 30 CSS px for small corrections. A Hermite segment
// picks up at the same slope and eases to zero slope at full lock.
function touchAngle(distance,width){
  const dead=14,fine=30,gain=1.25;
  if(distance<=fine)return Math.max(0,distance-dead)*gain;
  const span=touchLock(width)-fine,t=Math.min(1,(distance-fine)/span);
  const start=(fine-dead)*gain;
  return start+(lockDegrees-start)*t*t*(3-2*t)+gain*span*t*(1-t)**2;
}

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
    this.hookFloor=0;
    this.cut=this.pulling=this.braking=false;
    this.easeOff=0;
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
  gear(x,y,touch,width){
    // Keep the screen's horizontal centre fixed. Mirror vertical travel in R.
    const dir=this.backing?-1:1,slack=touch?12:7,threshold=touch?56:48;
    const down=(y-this.fromY)*dir,offset=Math.abs(this.fromX);
    const margin=Math.max(slack,Math.min(threshold,down)*shiftEdge);
    // Allow a little outward drift as soon as a vertical stroke begins.
    // A single noisy sample must not restart the vertical distance.
    const padding=down>0&&offset>slack?slack:0;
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
      // A long turn down the outside naturally curls in a little. Discount
      // that drift. Measuring from the lowest score still recognises a
      // sharp inward hook after a long straight pull, even across a pause.
      const inward=(this.fromX-x)*Math.sign(this.fromX);
      const score=inward-down*.5;
      this.hookFloor=Math.min(this.hookFloor,score);
      // Far from the centre a short hook alone can still be the end of
      // a wide turn. A sustained diagonal cut works throughout.
      const hook=Math.abs(x)<=Math.min(96,width/4)&&score-this.hookFloor>=threshold*.16;
      const t=Math.min(1,Math.max(0,(offset-slack)/(threshold-slack)));
      const side=t*t*(3-2*t);
      // Use the whole sweep for its angle, so a late outward sample
      // doesn't make a gradual turn look like a fresh diagonal.
      const diagonal=inward>=(y-this.apex)*dir*shiftEdge;
      const aimingIn=side<.5||diagonal||inward>=offset*.45||hook;
      const aligned=offset<=slack?Math.abs(x)<=margin:
        aimingIn&&inward>=side*threshold*.27-(1-side)*margin;
      if(!this.cut&&down>0){
        // A centred stroke has no side of the rim to follow. Tiny offsets
        // at its apex must not turn a vertical pull into a tangent.
        this.cut=offset<=slack||cutsRim(this.fromX-this.originX,this.fromY-this.apex,
          x-this.originX,y-this.apex,threshold);
      }
      const deliberate=aligned&&(this.cut||this.slid);
      // The steering grip can move after a shift, but the visible hub stays
      // at the same screen Y. Mirror the return stroke about that fixed line.
      const across=(y-hubOffset)*dir,brake=touch?16:12;
      this.pulling=deliberate&&down>=brake;
      // Ease back to a normal hold at the rim. Keep the original short
      // braking stroke inside the wheel, without stopping far above/below it.
      const toRim=(hubOffset-this.fromY)*dir-hubOffset;
      this.easeOff=this.pulling?Math.min(1,(down-brake)/Math.max(1,toRim-brake)):0;
      this.braking=this.pulling&&across>=brake-hubOffset;
      if(deliberate&&down>=threshold&&across>=slack*.5){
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
    return this.braking||(this.starting&&this.age<.15);
  }
  aim(dx,touch,width){
    if(touch){
      const angle=touchAngle(Math.abs(dx),width);
      this.target=angle?Math.sign(dx)*angle/lockDegrees:0;
      return;
    }
    const dead=3;
    const span=Math.min(48,Math.max(20,(width*.45-dead)/(1+tail)));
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
    const reverse=this.gear(x,y,touch,width);
    // Finish a long diagonal shift before taking a fresh steering grip.
    // Never feed the shift itself into the steering integrator.
    if(this.following){
      const dx=x-this.originX,along=(y-this.originY)*(reverse?1:-1);
      // A sideways lead starts a new turn even if it also carries on
      // slightly in the direction of the shift.
      if(along>0&&Math.abs(dx)<=along)this.gripAt(x,y,true);
      else if(Math.hypot(dx,along)>(touch?9:6))this.following=false;
    }
    x-=this.originX;
    y=(y-this.originY)*(reverse?-1:1);
    // Accumulate both slides and arcs in CSS pixels in either gear.
    const grip=touch?6.3:6;
    const radius=Math.hypot(x,y);
    if(radius<=grip||y<=0)this.turning=false;
    const vx=x-this.x,vy=y-this.y,step=Math.hypot(vx,vy);
    if(!this.turning||y<=grip){
      this.turning=Math.abs(x)>grip&&Math.abs(x)>=y*.65;
      this.travel=x;
    }else if(step>=(touch?2.1:1.5)){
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
