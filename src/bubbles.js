import * as T from '../vendor/three.module.min.js';

// All bubbles share one transparent film. The colours come from the angle of
// reflection and the slight change of film thickness from top to bottom.
function soapFilm(){
  return new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{time:{value:0}},
    vertexShader:`
      varying vec3 normalEye,eye;
      varying float height;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        normalEye=normalMatrix*normal;
        eye=isOrthographic?vec3(0.,0.,1.): -p.xyz;
        height=normal.y;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec3 normalEye,eye;
      varying float height;
      uniform float time;
      void main(){
        vec3 n=normalize(normalEye),v=normalize(eye);
        float facing=clamp(dot(n,v),0.,1.);
        float rim=1.-facing;
        float phase=height*2.9+.52*sin(4.6*height+time*1.2+n.x*3.);
        vec3 film=.72+.28*cos(phase+rim*8.2+vec3(0.,2.094,4.189));
        vec3 tint=mix(vec3(.87,.97,1.),film,.44+.55*rim);
        float edge=smoothstep(.52,.90,rim);
        float sheen=.065+.42*rim+.34*edge;
        // Curved reflections of the sky, with two little catches of light.
        vec3 r=reflect(-v,n);
        float arc=smoothstep(.84,.995,r.y)*smoothstep(-.06,.34,-r.x+.22);
        float glint=smoothstep(.978,.998,dot(r,normalize(vec3(-.78,.58,.25))));
        float glimmer=smoothstep(.95,.998,dot(r,normalize(vec3(.58,-.81,-.07))));
        float white=max(.89*arc,max(glint,.75*glimmer));
        gl_FragColor=vec4(mix(tint,vec3(1.),white),min(.98,sheen+white));
      }`
  });
}

// Short puffs, then a larger last bubble. Distances are in park units so
// released bubbles can drift freely as the head turns and the feet move.
export function bubbleBlower(park,head,hinge,mouth){
  const cloud=new T.Group();
  cloud.name='Soap bubbles';
  park.add(cloud);
  const globe=new T.SphereGeometry(1,32,22),film=soapFilm();
  const flecks=new T.BufferGeometry().setFromPoints(Array.from({length:9},(_,i)=>{
    const a=i*2.4;
    return new T.Vector3(Math.cos(a),Math.sin(a),Math.sin(i*1.9)*.62);
  }));
  const puffs=[
    [0,3.8],[.27,1.55],[.46,2.25],[.72,1.35],[.95,3.22],
    [1.41,4.1],[1.68,1.7],[1.9,2.63],[2.17,1.28],[2.39,3.7],
    [2.82,1.79],[3.04,2.83],[3.29,1.52],[3.74,4.78]
  ].map(([start,radius],i)=>{
    const bubble=new T.Mesh(globe,film);
    const pop=new T.Points(flecks,new T.PointsMaterial({
      color:0xe3ffff,transparent:true,depthWrite:false,sizeAttenuation:true
    }));
    cloud.add(bubble,pop);
    return {start,radius,bubble,pop,life:4.6+.95*Math.sin(i*2.7)+radius*.29,
      origin:new T.Vector3(),axis:new T.Vector3(),released:false};
  });
  const {sin,cos,exp}=Math,{smoothstep,lerp}=T.MathUtils;
  return time=>{
    const t=time%24-4.75;
    const lift=smoothstep(t,-1.7,-.08)*(1-smoothstep(t,4.18,5.85));
    const blow=smoothstep(t,-.85,.03)*(1-smoothstep(t,3.96,4.87));
    hinge.rotation.x=blow*(.46+.047*sin(t*6.1));
    head.rotation.x=lerp(head.rotation.x,-.50-.085*cos(t*3.2),lift);
    head.rotation.y=lerp(head.rotation.y,-.17+.23*sin(t*1.55),lift);
    head.rotation.z*=1-lift;
    cloud.visible=t>=0&&t<11.2;
    if(!cloud.visible)return;
    film.uniforms.time.value=time;
    for(const [i,p] of puffs.entries()){
      const {bubble,pop,radius,origin,axis,life}=p;
      const age=t-p.start;
      bubble.visible=age>=0&&age<life;
      pop.visible=age>=life&&age<life+.24;
      if(!bubble.visible&&!pop.visible){p.released=false;continue;}
      if(!p.released){
        park.worldToLocal(mouth.getWorldPosition(origin));
        axis.set(.31*sin(i*4.2),.19*cos(i*2.3),1);
        park.worldToLocal(mouth.localToWorld(axis)).sub(origin).normalize();
        p.released=true;
      }
      const a=Math.min(age,life);
      const launch=(34+5*sin(1.97*i))*(1-exp(-.79*a));
      const drift=sin(1.35*a+i)-sin(i);
      const center=bubble.position.copy(origin).addScaledVector(axis,launch);
      center.y+=a*(4.5+.46*radius)+1.16*drift;
      center.z+=a*(1.45+1.73*cos(i*2.4))+1.83*drift;
      center.x+=1.3*(cos(a+i)-cos(i));
      const size=radius*(.08+.92*smoothstep(a,0,.37))*(1+.10*smoothstep(a,life-.09,life));
      const wobble=.055*sin(a*8+i)*exp(-a*1.46);
      bubble.scale.set(size*(1-wobble),size*(1+wobble),size);
      if(pop.visible){
        const progress=(age-life)/.24;
        pop.position.copy(center);
        pop.scale.setScalar(radius*(1+progress*.72));
        pop.material.size=radius*.16;
        pop.material.opacity=1-progress;
      }
    }
  };
}
