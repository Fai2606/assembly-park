import * as T from '../vendor/three.module.min.js';

const sweep={value:0};
const additive={transparent:true,blending:T.AdditiveBlending,depthWrite:false};

// One draw per string. Glowing centres and halos are sized in world units,
// with limits for the driver's close pass and a far-away miniature view.
export function garland(parent,points,color,size,rate=0,nightOnly=true){
  const geometry=new T.BufferGeometry().setFromPoints(points.map(([x,y,z])=>new T.Vector3(x,y,z)));
  const palette=Array.isArray(color)?color:[color];
  const colors=[],phases=[];
  points.forEach((p,i)=>{
    const c=new T.Color(p[4]??palette[Math.floor(i/9)%palette.length]);
    colors.push(c.r,c.g,c.b);
    phases.push(p[3]??i*.24);
  });
  geometry.setAttribute('tint',new T.Float32BufferAttribute(colors,3));
  geometry.setAttribute('phase',new T.Float32BufferAttribute(phases,1));
  const uniforms={sweep,height:{value:1},power:{value:nightOnly?0:1},size:{value:size},rate:{value:rate}};
  const material=new T.ShaderMaterial({...additive,uniforms,
    vertexShader:`
      attribute vec3 tint;
      attribute float phase;
      uniform float height,power,size,sweep,rate;
      varying vec3 hue;
      varying float brightness;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);
        float scale=length(modelViewMatrix[0].xyz);
        gl_Position=projectionMatrix*mv;
        // Clip W includes the changing perspective divide during the toy zoom.
        float pixels=size*scale*.5*height*projectionMatrix[1][1]/max(.01,gl_Position.w);
        float peak=rate==0.?0.:pow(.5+.5*cos(phase-sweep*rate),6.);
        gl_PointSize=clamp(pixels*(1.+.35*peak),3.4,69.);
        hue=sqrt(tint);
        brightness=power*${!nightOnly&&rate!==0?'(.17+peak*1.86)':'(.79+peak*.86)'}*smoothstep(.45,2.8,pixels);
      }`,
    fragmentShader:`
      varying vec3 hue;
      varying float brightness;
      void main(){
        float d=2.*length(gl_PointCoord-.5);
        float core=1.-smoothstep(.10,.24,d);
        float glow=exp(-4.6*d)*(1.-smoothstep(.68,1.,d));
        gl_FragColor=vec4(hue*(core*.88+glow)+vec3(.51*core),brightness);
      }`
  });
  const lights=new T.Points(geometry,material);
  lights.name='Evening lamps';
  if(nightOnly)lights.userData.garland=size;
  lights.onBeforeRender=renderer=>{uniforms.height.value=renderer.domElement.height;};
  parent.add(lights);
  return lights;
}

// A tapered luminous volume. Fade out its silhouette, its far end and the
// face closest to the camera. No full-frame bloom or extra shadow passes.
function shaft(parent,tint,length,foot,tip){
  const shape=new T.CylinderGeometry(tip,foot,length,36,1,true).translate(0,length/2,0);
  const uniforms={tint:{value:new T.Color(tint)},strength:{value:0}};
  const cone=new T.Mesh(shape,new T.ShaderMaterial({...additive,uniforms,
    vertexShader:`
      varying float distanceAlong;
      varying float edge;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);
        distanceAlong=uv.y;
        vec3 eye=isOrthographic?vec3(0,0,1):normalize(-mv.xyz);
        edge=abs(dot(normalize(normalMatrix*normal),eye));
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`
      varying float distanceAlong;
      varying float edge;
      uniform vec3 tint;
      uniform float strength;
      void main(){
        float fade=pow(1.-distanceAlong,1.36);
        gl_FragColor=vec4(sqrt(tint),strength*fade*smoothstep(0.,1.,edge));
      }`
  }));
  parent.add(cone);
  return cone;
}

export function lightShow(scene,night){
  const banks=new T.Group();
  banks.name='Sky lights';
  scene.add(banks);
  const beams=[];
  // Lido, wheel and station, then the stepped and bell towers.
  const sites=[
    [183,45,-4.7,6,0],[-8,-3,137,17,1.1],[0,24.15,57,6.35,2.7],
    [99,30.38,-126,1.33,3.4,true],[114,56.11,-126,4.16,4.7,true]
  ];
  for(const [x,y,z,gap,base,city] of sites){
    for(const s of [-1,1]){
      const lamp=new T.Group();
      banks.add(lamp);lamp.position.set(x+gap*s,y,z);
      const hue=city?(s<0?0xd9ecff:0xffefcd):s<0?0x33daff:base===0?0xffb161:0xb28dff;
      const cone=city?shaft(lamp,hue,126,.46,8.9):shaft(lamp,hue,176,1,16.4);
      garland(lamp,[[0,city?.22:1,0]],hue,city?6.8:13);
      beams.push({cone,s,base,city});
    }
  }
  return time=>{
    sweep.value=time;
    banks.visible=night.value>.005;
    if(banks.visible)for(const {cone,s,base,city} of beams){
      if(city){
        cone.rotation.z=s*(.19+.4*Math.sin(time*.37+base))+.105*Math.cos(time*.22+base);
        cone.rotation.x=.18*Math.cos(time*.31+base+s*.68);
        cone.material.uniforms.strength.value=.44*night.value;
        continue;
      }
      cone.rotation.z=s*(.22+.45*Math.sin(time*.63+base)+.13*Math.sin(time*.95+s));
      cone.rotation.x=.27*Math.cos(time*.41+s*1.2+base)+(base===1.1?.33:-.13);
      cone.material.uniforms.strength.value= .58*night.value;
    }
  };
}
