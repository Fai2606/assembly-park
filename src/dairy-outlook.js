// One cylindrical survey of Assembly Park shared by the 20 ports and bridge.
// No copies of the park, or simultaneous passes for each window.
import * as T from '../vendor/three.module.min.js';
import {mobile} from './mobile.js?v=43.6';
import {localMaterial} from './rooms.js?v=38';

async function landscape(uri) {
  const picture=new Image();
  picture.src=uri;
  await picture.decode();
  if(!mobile)return picture;
  const small=document.createElement('canvas');
  small.width=1536;small.height=384;
  const ctx=small.getContext('2d',{alpha:false});
  ctx.imageSmoothingQuality='high';
  ctx.drawImage(picture,0,0,1536,384);
  return small;
}

export function lookout(prepareExit){
  const night={value:0},daylight={value:null},moonlight={value:null};
  const glass=localMaterial(new T.ShaderMaterial({
    side:T.DoubleSide,
    uniforms:{daylight,moonlight,night,ready:{value:0}},
    vertexShader:`
      varying vec3 viewRay;
      varying float bridge;
      void main(){
        vec4 q=modelMatrix*vec4(position,1.);
        viewRay=q.xyz-cameraPosition;
        bridge=step(0.5,uv.x);
        gl_Position=projectionMatrix*viewMatrix*q;
      }`,
    fragmentShader:`
      uniform sampler2D daylight,moonlight;
      uniform float night;
      uniform float ready;
      varying vec3 viewRay;
      varying float bridge;
      void main(){
        if(ready<=0.){gl_FragColor=vec4(.04,.09,.15,1.);return;}
        vec3 ray=normalize(viewRay);
        // The elevated portholes look down, like angled observation prisms.
        float heading=atan(ray.x,ray.z);
        float slope=ray.y/max(.001,length(ray.xz));
        float vertical=slope-.256-.073*bridge;
        vec2 uv=vec2(.5+heading*.15915494,.6875+.63662*vertical);
        uv.y=clamp(uv.y,.005,.995);
        // The atlas wraps on its back seam. Use the angular derivatives
        // of the unit ray there so that mip selection stays continuous.
        vec2 dx=dFdx(uv),dy=dFdy(uv);
        dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
        vec3 c=textureGrad(daylight,uv,dx,dy).rgb;
        c=mix(c,textureGrad(moonlight,uv,dx,dy).rgb,night);
        c*=vec3(1.,.979,.977)+vec3(0.,.022,.044)*night;
        gl_FragColor=vec4(mix(vec3(.04,.09,.15),c,ready),1.);
      }`
  }));
  let live=true,sky,loaded;
  glass.addEventListener('dispose',()=>{
    live=false;
    for(const target of [daylight,moonlight])target.value?.dispose();
  });
  import('./dairy-skyline.js').then(async atlas=>{
    for(const [target,key] of [[daylight,'day'],[moonlight,'night']]){
      if(!live)return;
      const picture=await landscape(atlas[key]);
      if(!live)return;
      const map=new T.Texture(picture);
      map.wrapS=T.RepeatWrapping;map.needsUpdate=true;
      target.value=map;
    }
    loaded=performance.now();
  }).catch(e=>console.warn('Dairy outlook unavailable',e));

  function pane(parent,geo,name,bridge=false){
    const uv=geo.attributes.uv;
    if(uv)for(let i=0;i<uv.count;i++)uv.setX(i,bridge?1:0);
    const p=new T.Mesh(geo,glass);
    p.name=name;
    p.onBeforeRender=(renderer,scene)=>{
      // The first visible window supplies the active renderer once, without
      // tying the room to a global canvas or the boot sequence.
      if(prepareExit&&scene.isScene){prepareExit(renderer,scene);prepareExit=null;}
      sky??=scene.children.find(o=>o.material?.uniforms?.zenith)?.material.uniforms;
      if(sky)night.value=sky.night.value;
      if(loaded!=null&&glass.uniforms.ready.value<1)
        glass.uniforms.ready.value=T.MathUtils.smoothstep(performance.now()-loaded,0,240);
    };
    parent.add(p);
  }
  function ports(hull,y){
    const positions=[],indices=[],n=36;
    for(let i=0;i<20;i++){
      const angle=i*Math.PI/10,c=Math.cos(angle),s=Math.sin(angle);
      const base=positions.length/3;
      positions.push(25.518*s,y,25.518*c);
      for(let j=0;j<n;j++){
        const a=j*2*Math.PI/n,u=1.872*Math.sin(a);
        positions.push(25.518*s+u*c,y+1.872*Math.cos(a),25.518*c-u*s);
        indices.push(base,base+1+j,base+1+(j+1)%n);
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(positions.length/3*2),2));
    geo.setIndex(indices);pane(hull,geo,'Cabin portholes');
  }
  return {pane,ports};
}
