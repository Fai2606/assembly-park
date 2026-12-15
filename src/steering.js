export const lockDegrees=270;
export const hubOffset=33;
const reverseEdge=Math.tan(20*Math.PI/180);
const knee=120,tail=2*(lockDegrees-knee)/knee,travelScale=4;
const touchTravel=.7;

// The first grip is at twelve. After steering or accelerating, the driver
// can start another downward stroke from there or from the visible hub.
export class HybridWheel {
  constructor(){this.center();}
  center(){
    this.value=this.target=this.age=0;
    this.x=this.y=this.travel=0;
    this.backing=this.turning=this.pulling=false;
    this.shiftFrom=0;
    this.reverseGrip=null;
  }
  gear(x,y,touch){
    if(this.backing)return true;
    const slack=touch?12:7;
    if(Math.hypot(x,y)<=slack){
      this.shiftFrom=0;
      this.turning=false;
    }else if(this.shiftFrom===null&&Math.hypot(x,y-hubOffset)<=slack){
      this.shiftFrom=hubOffset;
      this.turning=false;
    }
    if(this.shiftFrom===null)return false;

    // Ignore small thumb movements, then check the whole stroke against the
    // vertical. Resting or retracing a few pixels never adds to the pull.
    const down=y-this.shiftFrom;
    this.pulling=false;
    if(down < -slack||Math.abs(x)>Math.max(slack,down*reverseEdge)){
      this.shiftFrom=null;
    }else if(down>=(touch?56:48)){
      this.backing=true;
    }else this.pulling=down>=(touch?16:12);
    return this.backing;
  }
  get choosing(){
    // The short start delay applies only to power. A deliberate partial
    // pull brakes the car until the driver completes or cancels the stroke.
    return !this.backing&&this.shiftFrom!==null&&(this.age<.15||this.pulling);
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
    if(reverse){
      // Start at the bottom of the shift stroke. A longer pull can finish
      // past the R threshold before the first sideways or upward movement.
      if(!this.reverseGrip){
        this.reverseGrip={x,y,tracking:true};
        this.value=0;
      }
      const origin=this.reverseGrip;
      if(origin.tracking){
        const dx=x-origin.x,dy=y-origin.y;
        if(dy>0&&Math.abs(dx)<=dy*reverseEdge+1){
          origin.x=x;origin.y=y;
        }else if(Math.hypot(dx,dy)>grip)origin.tracking=false;
      }
      // Mirror only the vertical axis. The same curve and unwind rules
      // now work from below the hub, including when the path crosses it.
      x-=origin.x;
      y=origin.y-y;
    }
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
