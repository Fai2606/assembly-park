export const lockDegrees=270;
const lock=lockDegrees*Math.PI/180;
// Method A. Integrate the short arc between pointer samples. At six
// o'clock the angle changes sign, but the displacement stays continuous.
export class SteeringWheel {
  constructor(){
    this.side=1;
    this.center();
  }
  center(){
    this.x=this.y=this.angle=0;
  }
  turn(x,y,dead){
    const radius=Math.hypot(x,y);
    if(radius<=dead){this.center();return 0;}
    const dot=this.x*x+this.y*y,cross=this.x*y-this.y*x;
    // A straight drag across the hub may skip the whole dead zone between
    // events. Start a fresh grip there, just as if we sampled the centre.
    const throughHub=dot<0&&Math.abs(cross)<dead*Math.hypot(x-this.x,y-this.y);
    if((!this.x&&!this.y)||throughHub){
      this.angle=!x&&y>0?this.side*Math.PI:Math.atan2(x,-y);
    }else{
      this.angle+=Math.atan2(cross,dot);
    }
    this.x=x;this.y=y;
    if(Math.abs(this.angle)>.05)this.side=Math.sign(this.angle);
    // A physical stop absorbs overrun. The first reverse motion unwinds it.
    this.angle=Math.max(-lock,Math.min(lock,this.angle));
    const t=Math.min(1,(radius-dead)/(16-dead));
    return (this.angle/lock)*t*t*(3-2*t);
  }
}

const requested=new URLSearchParams(globalThis.location?.search).get('steering')?.toUpperCase();
export const steeringMethod=requested==='A'||requested==='C'?requested:'B';

export const driftEnabled=steeringMethod!=='C';

const reverseEdge=Math.tan(20*Math.PI/180);
// Method B. Four times the original horizontal travel per degree.
// The quadratic tail starts at the same slope and ends at rest at full lock.
// Vertical travel still controls the accelerator, independently of this grip.
const knee=120,tail=2*(lockDegrees-knee)/knee,travelScale=4;
export class HorizontalWheel {
  constructor(){this.center();}
  center(keepGear=false){
    this.value=this.target=0;
    if(!keepGear)this.backing=false;
    this.locked=this.pulling=false;
    this.age=0;
  }
  // B retains the last gear until a fresh pull in the opposite cone.
  gear(x,y,touch){
    if(this.locked||Math.hypot(x,y)<=(touch?7:4))return this.backing;
    const pull=this.backing?-y:y;
    if(Math.abs(x)>pull*reverseEdge)this.locked=true;
    else if(pull>=(touch?22:18)){
      this.backing=!this.backing;
      this.locked=true;
    }else this.pulling=true;
    return this.backing;
  }
  get choosing(){return !this.locked;}
  drag(dx,dy,touch,width){
    this.aim(dx,touch,width);
    return this.gear(dx,dy,touch);
  }
  aim(dx,touch,width){
    const dead=touch?5:3;
    const span=Math.min(touch?34:48,Math.max(20,(width*.45-dead)/(1+tail)));
    const t=Math.max(0,Math.abs(dx)/travelScale-dead)/span;
    const u=Math.min(1,(t-1)/tail);
    const angle=t<=1?t*knee:knee+(lockDegrees-knee)*u*(2-u);
    this.target=angle?Math.sign(dx)*angle/lockDegrees:0;
  }
  advance(dt){
    if(!this.locked){
      this.age+=dt;
      if(this.age>=(this.pulling?.4:.15))this.locked=true;
    }
    return this.smooth(dt);
  }
  smooth(dt){
    // The wheel and the front tyres use the same filtered value. Run once
    // per frame so holding a still pointer lets the rim catch up.
    const amount=Math.abs(this.target);
    const beyond=Math.max(0,(amount*lockDegrees-knee)/(lockDegrees-knee));
    const rate=amount<Math.abs(this.value)||this.value*this.target<0?23:18-5*beyond;
    this.value+=(this.target-this.value)*-Math.expm1(-rate*dt);
    if(Math.abs(this.target-this.value)<.0002)this.value=this.target;
    return this.value;
  }
}

// Method C. Use B's response in pixels, counting travel around a bend too.
// Keep a single previous sample so long drives need no gesture history.
const reverseWindow=1;
export class HybridWheel extends HorizontalWheel {
  center(){
    super.center();
    this.x=this.y=this.travel=0;
    this.turning=false;
    this.reverseGrip=null;
  }
  // Each press starts in D. Judge the path from the press, including
  // samples batched between frames. Small repeated motions cannot add up.
  gear(x,y,touch,elapsed=this.age){
    if(elapsed>reverseWindow)this.locked=true;
    if(this.locked)return this.backing;
    if(Math.hypot(x,y)<=(touch?7:4)){this.pulling=false;return false;}
    if(Math.abs(x)>y*reverseEdge)this.locked=true;
    else if(y>=(touch?56:48))this.backing=this.locked=true;
    else this.pulling=y>=(touch?16:12);
    return this.backing;
  }
  get choosing(){
    // Preserve the short start delay for an ordinary hold. Give a
    // deliberate downward stroke time to finish before applying power.
    return !this.locked&&this.age<(this.pulling?reverseWindow:.15);
  }
  advance(dt,elapsed=this.age+dt){
    this.age=elapsed;
    return this.smooth(dt);
  }
  drag(x,y,touch,width,elapsed){
    const grip=touch?9:6;
    const reverse=this.gear(x,y,touch,elapsed);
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
