import * as T from '../vendor/three.module.min.js';

const {smoothstep,lerp,clamp}=T.MathUtils;
const duration=1.78, wetDuration=1.2, windup=.12, cruise=20;
export const holdThrottle=.6;

// One scroll gesture loads the suspension once. Further wheel ticks can
// extend the run, without putting the car back into reverse mid-sprint.
export class DriveDash {
  constructor(method){
    // C measures reverse against a stationary press at normal driving speed.
    this.reverseSpeed=cruise*.5*(method==='C'?holdThrottle:1);
    this.cancel();
  }
  cancel(){
    this.left=0;
    this.load=0;
    this.thrust=0;
    this.pulling=false;
  }
  start(speed,submerged){
    if(this.left>0){
      if(this.left<.76)this.left=this.wet?.96:1.2;
      return;
    }
    this.wet=submerged;
    this.left=submerged?wetDuration:duration;
    // At rest, roll back a fraction of a wheel. At cruising speed just
    // check the forward motion, preserving control through a bend.
    this.preload=lerp(-.24,.74,clamp(speed/cruise,0,1));
  }
  advance(dt,pedal){
    if(!this.left){this.thrust=0;return pedal;}
    if(pedal<0){this.cancel();return pedal;}
    const age=(this.wet?wetDuration:duration)-this.left;
    this.left=Math.max(0,this.left-dt);
    if(this.wet){
      const mix=smoothstep(age,0,.1)*smoothstep(this.left,0,.14);
      return lerp(pedal,1.84,mix);
    }
    this.pulling=age<windup;
    this.load=smoothstep(age,0,.096)*(1-smoothstep(age,windup,.21));
    const launch=smoothstep(age,windup,.21);
    this.thrust=launch*smoothstep(this.left,0,.18);
    return lerp(lerp(this.preload,pedal,launch),2.03,this.thrust);
  }
  groundSpeed(speed,pedal,dt,reversing){
    const response=reversing||this.pulling?20:this.thrust>0?7.8:pedal?5.2:7.5;
    // A dash has its own short backward windup, independent of R.
    const limit=pedal>0?cruise:this.pulling?cruise*.5:this.reverseSpeed;
    return T.MathUtils.damp(speed,pedal*limit,response,dt);
  }
}

// Thin tapered quads confined to the edge of the lens. One draw while
// accelerating, with no full-screen texture or second view of the park.
export function speedLines(car){
  const positions=[],uv=[],indices=[];
  for(let i=0;i<64;i++){
    const u=((i%16+.15+.7*((i*.618)%1))/8)-1;
    const x=i<32?u:i<48?1:-1,y=i<32?(i<16?1:-1):u;
    const phase=(i*.381966+.17)%1;
    for(let j=0;j<4;j++)positions.push(x,y,phase);
    uv.push(0,0,.76,-1,1,0,.76,1);
    const k=i*4;
    indices.push(k,k+1,k+2,k,k+2,k+3);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geometry.setIndex(indices);
  const uniforms={time:{value:0},strength:{value:0},bend:{value:0}};
  const material=new T.ShaderMaterial({
    uniforms,transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide,
    vertexShader:`
      uniform float time, strength, bend;
      varying float alpha;
      varying vec2 streak;
      void main(){
        float phase=position.z;
        float seed=fract(phase*37.2);
        float t=fract(phase+time*(2.3+seed*1.55));
        vec2 centre=vec2(bend,.09);
        vec2 ray=position.xy-centre;
        vec2 across=normalize(vec2(-ray.y,ray.x));
        float reach=.52+.56*t+uv.x*(.14+.25*seed)*strength;
        vec2 p=centre+ray*reach+across*uv.y*(.0024+.0036*seed);
        streak=uv;
        alpha=strength*(.4+.42*seed)*smoothstep(.0,.24,t);
        gl_Position=vec4(p,0.,1.);
      }`,
    fragmentShader:`
      varying float alpha;
      varying vec2 streak;
      void main(){
        float taper=smoothstep(0.,.65,streak.x)*(1.-smoothstep(.76,1.,streak.x));
        float core=1.-smoothstep(.22,1.,abs(streak.y));
        gl_FragColor=vec4(1.,.99,.90,alpha*taper*core);
      }
    `
  });
  material.forceSinglePass=true;
  const lines=new T.Mesh(geometry,material);
  lines.name='Dash streaks';
  lines.frustumCulled=lines.visible=false;
  lines.renderOrder=1000;
  car.add(lines);
  return (dt,strength,turn)=>{
    lines.visible=strength>.01;
    if(!lines.visible)return;
    uniforms.time.value+=dt;
    uniforms.strength.value=strength;
    uniforms.bend.value=turn*.12;
  };
}
