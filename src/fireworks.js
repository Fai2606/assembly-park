import * as T from '../vendor/three.module.min.js';

// All of the lake display shares one static buffer. Each strand samples
// the same flight curve at successively earlier times to form a taper.
export function lakeFireworks(parent,lake,random){
  const position=[],reach=[],timing=[],tint=[];
  function strand(center,vector,start,life,color,count){
    const seed=random();
    for(let i=0;i<count;i++){
      position.push(...center);
      reach.push(...vector);
      timing.push(start,i/(count-1),life,seed);
      tint.push(...color);
    }
  }
  const gold=[1,.84,.21],pearl=[1,.91,.67],red=[1,.14,.13],
    blue=[.21,.59,1],aqua=[.09,1,.83],rose=[1,.23,.48];
  function bloom(start,x,y,z,size,outer,inner,ring=false){
    const center=[x,y,z];
    strand(center,[0,0,0],start,-1,pearl,40);
    const count=ring?46:72;
    for(let i=0;i<count;i++){
      const angle=ring?i*2*Math.PI/count:i*2.39996;
      const h=ring?0:1-2*(i+.5)/count;
      const r=Math.sqrt(1-h*h),a=r*Math.cos(angle),b=r*Math.sin(angle);
      const d=size*(ring?1:.79+.25*random());
      const ray=ring?[a*d,b*d*.75,b*d*.66]:[a*d,h*d,b*d];
      strand(center,ray,start,1.52+.83*random(),i%8===0?pearl:outer,18);
      if(i%3===0){
        const v=[b*d*.49,(ring?a:h)*d*.49,(ring?0:a)*d*.49];
        strand(center,v,start+.085,1.05+.39*random(),inner,12);
      }
    }
  }
  bloom(0,0,110,1,29,gold,rose);
  bloom(2.2,-22,87,6,21,aqua,pearl,true);
  bloom(2.85,17,113,-5,26,red,gold);
  bloom(5.35,-5,130,4,34,blue,pearl);
  bloom(7.76,20,84,5,22,rose,gold);
  bloom(8.23,-17,95,-7,23,gold,aqua);
  bloom(9.09,2,128,0,30,aqua,rose,true);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(position,3));
  geometry.setAttribute('reach',new T.Float32BufferAttribute(reach,3));
  geometry.setAttribute('timing',new T.Float32BufferAttribute(timing,4));
  geometry.setAttribute('tint',new T.Float32BufferAttribute(tint,3));
  const uniforms={clock:{value:0},height:{value:1},power:{value:0}};
  const material=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      uniform float clock,height,power;
      attribute vec3 reach,tint;
      attribute vec4 timing;
      varying vec3 glow;
      varying float intensity;
      void main(){
        float age=mod(clock-timing.x,12.6);
        float tail=timing.y,life=timing.z,seed=timing.w;
        bool rising=life<0.;
        float t=age-(rising?0.:1.17)-tail*(rising?.42:.36);
        float span=rising?1.17:life;
        if(clock<timing.x || t<0. || t>span){
          gl_Position=vec4(2.,2.,2.,1.);
          gl_PointSize=1.;
          return;
        }
        vec3 p=position;
        float head=1.-smoothstep(0.,.12,tail);
        float strength=1.-tail;
        if(rising){
          float u=t/span;
          p.xz*=.63+.37*u;
          p.y*=u*(1.52-.52*u);
          strength*=smoothstep(.0,.14,u);
        }else{
          p+=reach*(1.-exp(-2.48*t));
          p.y-=4.8*t*t;
          float sparkle=.69+.31*sin(seed*179.+t*19.);
          strength*=mix(1.,sparkle,smoothstep(.38,1.3,t))*(1.-smoothstep(.51,1.,t/span));
        }
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        // Clip W includes the changing perspective divide during the toy zoom.
        float px=.5*height*projectionMatrix[1][1]/max(.1,gl_Position.w);
        gl_PointSize=clamp((1.65+2.05*head+.53*strength)*(rising?1.63:1.)*px,2.5,52.);
        glow=tint;
        intensity=power*strength*(.42+.83*head);
      }`,
    fragmentShader:`
      varying vec3 glow;
      varying float intensity;
      void main(){
        vec2 uv=2.*gl_PointCoord-1.;
        float r2=dot(uv,uv);
        float core=1.-smoothstep(.0,.115,r2);
        float halo=exp(-5.8*r2);
        gl_FragColor=vec4(glow*(.64*halo+.79*core)+vec3(.25*core),intensity);
      }`
  });
  const display=new T.Points(geometry,material);
  display.name='Lake fireworks';
  display.position.set(lake.x,lake.level+.25,lake.z);
  display.frustumCulled=false;
  display.renderOrder=32;
  display.onBeforeRender=renderer=>{uniforms.height.value=renderer.domElement.height};
  display.visible=false;
  parent.add(display);
  return (age,night)=>{
    display.visible=age>=0;
    uniforms.clock.value=age;
    uniforms.power.value=T.MathUtils.smoothstep(night,.68,.87);
  };
}
