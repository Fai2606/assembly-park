// Integrate the short arc between pointer samples. At six o'clock the
// absolute angle changes sign, but the displacement stays continuous.
export const lockDegrees=270;
const lock=lockDegrees*Math.PI/180;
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
