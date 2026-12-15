import * as T from '../vendor/three.module.min.js';
import {hall} from './passage.js?v=45';
import {mobile} from './mobile.js?v=43.6';

// Both moving leaves share one fixed reflecting plane. Frame just the
// opening, with the near clip set at the steel, on either approach.
export function silver(gate){
  const mirror=new T.PerspectiveCamera(),size=mobile?128:256;
  const target=new T.WebGLRenderTarget(size,size*.75,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
  const centre=new T.Vector3(hall.x+36,hall.y,hall.z),bounds=new T.Box3(
    centre.clone().add(new T.Vector3(-.25,0,-7.2)),centre.clone().add(new T.Vector3(.25,10.6,7.2)));
  const uniforms={sceneMap:{value:target.texture},centre:{value:centre},face:{value:1},strength:{value:0}};
  const steel=new T.ShaderMaterial({
    uniforms,vertexShader:`
    varying vec3 world;
    void main(){
      vec4 p=modelMatrix*vec4(position,1.);
      world=p.xyz;
      gl_Position=projectionMatrix*viewMatrix*p;
    }`,
    fragmentShader:`
    varying vec3 world;
    uniform sampler2D sceneMap;
    uniform vec3 centre;
    uniform float face, strength;
    void main(){
      vec3 offset=world-centre, v=normalize(cameraPosition-world);
      vec2 st=vec2(.5+face*offset.z/14.4,offset.y/10.6);
      float line=offset.y*270.;
      float grain=fract(sin(floor(line))*4325.97)-.5;
      float gleam=pow(.5+.5*cos(v.z*18.+v.y*3.),6.);
      float a=.345+.134*sin(10.*v.z-3.*v.y)+.33*gleam+.041*grain;
      vec3 c=mix(vec3(.67,.81,.89),vec3(1.,.92,.75),.5-.5*v.y)*a;
      vec3 wall=texture2D(sceneMap,st+vec2(.002*grain,0.),1.74).rgb;
      c+=strength*(wall-.085)*.49;
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`
  });
  const pane=new T.PlaneGeometry(7.04,10.58);
  let next=-1;
  return {
    target,
    skin(leaf,side,dir){
      const mesh=new T.Mesh(pane,steel);
      mesh.position.set(3.533*side,5.293,.21*dir);mesh.rotation.y=dir>0?0:Math.PI;
      leaf.add(mesh);
    },
    reflect(renderer,camera,frustum,open,time,interior){
      uniforms.strength.value=0;
      if(!renderer||open>.992||!frustum.intersectsBox(bounds))return;
      const {x,y,z}=camera.position,dir=x>centre.x?1:-1,plane=centre.x+.21*dir,d=(x-plane)*dir;
      if(d<.5||d>42||Math.abs(z-centre.z)>19||y-centre.y>16)return;
      if(time<next&&uniforms.face.value===dir){uniforms.strength.value=1;return;}
      next=time+1/(mobile?15:24);
      const a=(hall.z-z)*dir,b=hall.y-y;
      mirror.position.set(2*plane-x,y,z);mirror.lookAt(2*plane-x+dir,y,z);
      mirror.projectionMatrix.makePerspective(a-7.2,a+7.2,b+10.6,b,d,d+54);
      mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert();
      const last=renderer.getRenderTarget(),visible=interior.visible;
      // On approach the mirror can see the road and car only.
      if(dir>0)interior.visible=false;
      gate.visible=false;
      try{
        renderer.setRenderTarget(target);renderer.render(gate.parent.parent,mirror);
        uniforms.face.value=dir;uniforms.strength.value=1;
      }finally{renderer.setRenderTarget(last);gate.visible=true;interior.visible=visible;}
    }
  };
}
