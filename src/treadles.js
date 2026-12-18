import * as T from '../vendor/three.module.min.js';
import {Figure,group,finish,drum,ribbon,coin,cream,navy,bronze,red,PI,sin,cos,tau} from './scenics.js?v=54';

import {settle} from './foot-switch.js';
export {footSwitch,contactTime,settle} from './foot-switch.js';

// The halo belongs to the switch surface. Screen-facing point sprites have
// one depth per sprite and get clipped in horizontal strips at oblique views.
// Evaluate the same warm Gaussian falloff continuously in the plane instead.
const ringGlow=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
  blending:T.AdditiveBlending,
  uniforms:{height:{value:1},opacity:{value:1}},
  vertexShader:`
    attribute float radius;
    attribute float ringRadius;
    uniform float height;
    varying vec2 local;
    varying float centre;
    varying float size;
    varying float fade;
    void main(){
      centre=ringRadius;
      size=radius;
      float extent=(centre+4.2*size)/(centre*(1.+4.2*.098*2.92));
      local=position.xz*extent;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(local.x,position.y,local.y,1.);
      float px=height*projectionMatrix[1][1]*length(modelViewMatrix[0].xyz)*radius/max(.01,gl_Position.w);
      fade=smoothstep(.8,3.,px);
    }`,
  fragmentShader:`
    uniform float opacity;
    varying vec2 local;
    varying float centre;
    varying float size;
    varying float fade;
    void main(){
      float d=(length(local)-centre)/(4.2*size);
      // Match the summed brightness of the old 26 overlapping Gaussian discs
      // for a face-on ring, widening and brightening on the same impact.
      float peak=4.54*size/centre;
      // Keep the transient expansion readable on pale floor tiles too.
      peak/=1.+.27*max(0.,size/(centre*.098)-1.);
      float alpha=peak*max(0.,exp(-4.7*d*d)-.01);
      gl_FragColor=vec4(1.,.79,.41,min(1.,alpha)*fade*opacity);
    }`
});
// A continuous warm band with a soft edge. No extra bulbs on the bezel.
export function contactRing(parent,x,y,z,inner,width){
  const ring=group(parent,x,y,z),band=new Figure(ring);
  ring.name='Contact ring';
  ribbon(band,[0xffdf68],0,0,0,inner,width);
  ribbon(band,[0xfffad6],0,.003,0,inner+width*.23,width*.54);
  finish(new Figure(ring),band);
  const r=inner+width*.5;
  const extent=r*(1+4.2*.098*2.92),geometry=new T.PlaneGeometry(extent*2,extent*2);
  geometry.rotateX(-PI/2);
  const radii=new T.Float32BufferAttribute(new Float32Array(4).fill(r*.098),1);
  geometry.setAttribute('radius',radii.setUsage(T.DynamicDrawUsage));
  geometry.setAttribute('ringRadius',new T.Float32BufferAttribute(new Float32Array(4).fill(r),1));
  const glow=new T.Mesh(geometry,ringGlow);
  glow.name='Opal glow';
  // Sit above the .003 inlay but below the depressed caps where possible.
  glow.position.y=.0045;
  glow.onBeforeRender=(renderer,scene,camera,geometry,material)=>{
    material.uniforms.height.value=renderer.domElement.height;
    material.uniforms.opacity.value=material.opacity;
  };
  ring.add(glow);
  let pulse=0;
  ring.press=plate=>{
    ring.visible=!!plate?.lit;
    const flash=ring.visible?Math.max(0,settle(plate.impact)):0;
    if(flash===pulse)return;
    pulse=flash;
    radii.array.fill(r*.098*(1+1.92*flash));
    radii.needsUpdate=true;
  };
  ring.visible=false;
  return ring;
}

// Cast-brass foot switch with the menu item or attraction inlaid in enamel.
// The face stays legible from the opposite side of the island.
export function treadle(parent,x,z,kind,tint){
  const g=group(parent,x,0,z),f=new Figure(g);
  g.name='Foot switch · '+kind;
  drum(f,navy,0,.023,0,1.36,.079,1.325,52);
  drum(f,bronze,0,.102,0,1.319,.038,1.266,52);
  ribbon(f,[navy],0,.143,0,1,.22);
  f.finish();
  const key=group(g),face=new Figure(key);
  drum(face,tint,0,.091,0,1.032,.167,.961,48);
  ribbon(face,[cream],0,.263,0,.873,.025);
  const dot=(u,v,r,c=cream,h=.27)=>coin(face,c,u,h,v,r,24);
  const stroke=(a,b,c,d,r=.033,col=cream)=>face.rod(col,[a,.269,b],[c,.269,d],r);
  const line=(col,y,r)=>stroke(-r,y,r,y,.061,col);
  if(kind==='BURGER'){
    dot(0,-.062,.519);
    line(tint,.14,.54);line(tint,-.071,.54);
    for(const i of [-1,0,1])dot(.23*i,-.31,.039,tint,.279);
  }else if(kind==='SUNDAE'){
    for(const s of [-1,1])stroke(0,.377,.471*s,.017,.042);
    line(cream,.465,.231);line(cream,.034,.496);
    dot(0,-.16,.273);dot(.29,-.142,.163);dot(-.29,-.142,.163);
    dot(.097,-.481,.104,red);
  }else if(kind==='CITRUS'){
    dot(0,.084,.46);dot(0,.084,.386,tint,.274);
    for(let i=0;i<8;i++)stroke(0,.084,.412*cos(i*PI/4),.084+.412*sin(i*PI/4),.022);
    stroke(0,-.398,.21,-.618,.048);
  }else if(kind==='WHEEL'){
    ribbon(face,[cream],0,.271,-.043,.436,.041);
    for(let i=0;i<8;i++){
      const a=tau*i/8,x=.467*cos(a),v=.467*sin(a)-.043;
      stroke(0,-.043,x,v,.019);dot(x,v,.068);
    }
    for(const s of [-1,1])stroke(0,-.043,.33*s,.566);
  }else if(kind==='COASTER'){
    for(let i=-9;i<9;i++){
      const h=i=>-.041-.316*sin(i*.349);
      stroke(i*.074,h(i),(i+1)*.074,h(i+1));
      if(i%3===0)stroke(i*.074,h(i),i*.074,.497,.018);
    }
    for(const i of [1,3,5])dot(.074*i,-.167-.316*sin(i*.349),.076);
  }else{
    for(let j=0;j<11;j++){
      const p=j*.571,c=cos(p),s=sin(p);
      stroke(.16*c,.16*s,.46*c,.46*s,.025);
      dot(.611*c,.611*s,.055);
    }
  }
  face.finish();
  const flash=contactRing(g,0,.149,0,1.025,.193);
  return plate=>{
    key.position.y=(plate?.height??.258)-.258;
    flash.press(plate);
  };
}
