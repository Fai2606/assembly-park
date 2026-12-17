import * as T from '../vendor/three.module.min.js';

import { Figure } from './menagerie.js?v=54';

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
        // A bloom point has no solid silhouette of its own. Attenuate
        // near-lens glare before its additive core blanks out a follower.
        brightness*=1.-.94*smoothstep(.14,.54,pixels/height);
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

// The beam, lens and rim use the same local axis. The yoke stays bolted
// to the plinth during the sweep and is still visible in daylight.
function projector(scene,lamp,scale){
  const stand=new T.Group(),pivot=new T.Group();
  stand.name='Searchlight';stand.position.copy(lamp.position);stand.scale.setScalar(scale);
  pivot.position.y=.795;stand.add(pivot);scene.add(stand);
  const base=new Figure(stand),head=new Figure(pivot);
  const ink=0x152f43,brass=0xe09a45,enamel=0x216165;
  base.rod(ink,[0,-.025,0],[0,.119,0],.566,.53,14);
  base.rod(brass,[0,.12,0],[0,.172,0],.463,.442,14);
  for(const s of [-1,1]){
    base.rod(enamel,[s*.331,.132,0],[s*.521,.809,0],.093,.084,8);
    base.rod(brass,[s*.421,.795,0],[s*.612,.795,0],.119,.119,10);
  }
  base.finish();
  for(const [y,h,r,k,c] of [[-.455,-.312,.262,.393,ink],[-.312,.214,.394,.439,enamel],
    [-.189,-.126,.409,.416,brass],[.214,.31,.466,.481,ink],[.31,.389,.483,.487,brass],
    [.389,.412,.444,.443,ink],[.413,.436,.386,.376,0xfff5cf]])
    head.rod(c,[0,y,0],[0,h,0],r,k,16);
  head.finish();
  return cone=>{
    pivot.rotation.copy(cone.rotation);
    cone.position.set(0,.437*scale,0).applyQuaternion(pivot.quaternion);
    cone.position.y+=pivot.position.y*scale;
  };
}

export function lightShow(scene,night){
  const banks=new T.Group();
  banks.name='Sky lights';
  scene.add(banks);
  const beams=[];
  // Lido, wheel and station, then the stepped and bell towers.
  const sites=[
    [195.2,41.55,-5.27,6,0],[-11,-3.025,144.5,17,1.1],[0,23.875,57,6.35,2.7],
    [102.8,36.52,-138.7,1.33,3.4,true],[119.3,69.005,-138.7,4.16,4.7,true]
  ];
  for(const [x,y,z,gap,base,city] of sites){
    for(const s of [-1,1]){
      const lamp=new T.Group();
      banks.add(lamp);lamp.position.set(x+gap*s,y,z);
      if(base===1.1){
        const a=-.09,u=s*(gap+.61),v=7.064;
        lamp.position.set(x+u*Math.cos(a)+v*Math.sin(a),y,z-u*Math.sin(a)+v*Math.cos(a));
      }
      const hue=city?(s<0?0xd9ecff:0xffefcd):s<0?0x33daff:base===0?0xffb161:0xb28dff;
      const scale=city?.85:base===1.1?.88:1.34;
      const point=projector(scene,lamp,scale);
      const cone=shaft(lamp,hue,city?126:176,.374*scale,city?8.9:16.4);
      garland(cone,[[0,.016,0]],hue,city?5.8:7.9);
      point(cone);
      beams.push({cone,s,base,city,point});
    }
  }
  return time=>{
    sweep.value=time;
    banks.visible=night.value>.005;
    if(banks.visible)for(const {cone,s,base,city,point} of beams){
      if(city){
        cone.rotation.z=s*(.19+.4*Math.sin(time*.37+base))+.105*Math.cos(time*.22+base);
        cone.rotation.x=.18*Math.cos(time*.31+base+s*.68);
        cone.material.uniforms.strength.value=.44*night.value;
        point(cone);continue;
      }
      cone.rotation.z=s*(.22+.45*Math.sin(time*.63+base)+.13*Math.sin(time*.95+s));
      cone.rotation.x=.27*Math.cos(time*.41+s*1.2+base)+(base===1.1?.33:-.13);
      cone.material.uniforms.strength.value=.58*night.value;
      point(cone);
    }
  };
}
