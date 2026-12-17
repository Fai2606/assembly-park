import * as T from '../vendor/three.module.min.js';

// The light is fixed in room coordinates. A broad line of rose travels
// down from the organ, catches the two stairs and dies away at the arch.
// The lower salon has its own band at the height of the table lamps.
const wash=`
  vec3 roomPos=(salonFromWorld*modelMatrix*vec4(transformed,1.)).xyz;
  float front=smoothstep(8.,11.,roomPos.z);
  float line=mix(2.3-.326*roomPos.z+.042*roomPos.x,1.98-.072*roomPos.x,front);
  sunset=vec3(roomPos.y-line,front,roomPos.x);
`;
// Existing coat maps, procedural stripes and spots run first. Light the
// posed normals in the same space as the wall wash. The narrow, low
// sidelight picks out the fur on the far side of the stage and foyer.
const velvet=`
  vec3 N=normalize(mat3(salonFromWorld)*inverseTransformDirection(normal,viewMatrix));
  float key=max(0.,dot(N,mix(vec3(-.88,.415,-.23),vec3(-.17,.46,-.87),sunset.y)));
  float fill=max(0.,dot(N,vec3(.66,.58,.475)));
  float rim=1.-abs(dot(normal,normalize(vViewPosition)));
  float grey=dot(diffuseColor.rgb,vec3(.25,.63,.12));
  vec3 coat=mix(vec3(grey),diffuseColor.rgb,.61);
  vec3 light=vec3(.125,.089,.173)+vec3(.135,.154,.185)*fill
    +vec3(.62,.237,.147)*key
    +vec3(.084,.029,.043)*(1.-smoothstep(0.,2.5,abs(sunset.x)));
  light+=showLevel*(vec3(.064,.142,.22)*max(-N.y,0.)-vec3(.047,.024,.013));
  float side=smoothstep(.64,.97,key);
  float silk=(.11+.64*key+.21*fill)*rim*rim+.15*side;
  outgoingLight=coat*light+vec3(.006,.002,.012)+vec3(.62,.213,.146)*silk;
`;
// Pass the signed distance to the fragment stage. Even a long straight
// wall with just two ends receives the same gradient as the curved trim.
const enamel=`
  float luma=dot(outgoingLight,vec3(.25,.63,.12));
  float lamp=smoothstep(.49,.93,luma);
  float wide=1.-smoothstep(.12,3.44,abs(sunset.x));
  float band=1.-smoothstep(.04,1.51,abs(sunset.x));
  float wall=smoothstep(8.,15.,abs(sunset.z));
  vec3 paint=mix(vec3(luma),outgoingLight,.87);
  vec3 night=vec3(.38,.34,.51)+vec3(.21,.052,.038)*wide;
  vec3 gleam=vec3(.024,.003,.012)*wide+vec3(.062,.013,.012)*band;
  outgoingLight=paint*night+gleam*(.18+.73*wall+.56*min(luma*4.,1.))
     +lamp*vec3(.226,.111,.045)+vec3(.002,.001,.005);
  outgoingLight*=1.-showLevel*vec3(.22,.19,.081)*(1.-sunset.y);
`;

export function dressRoom(stage){
  const basis={value:new T.Matrix4()},level={value:0},stock=new Map(),borrowed=[];
  let shell=false,player=false;
  function dress(mesh,restore){
    const source=mesh.material;
    if(!source||source.transparent||!source.isMeshLambertMaterial&&!source.isMeshBasicMaterial)return;
    let local=stock.get(source);
    if(!local){
      local=source.clone();
      const shade=source.isMeshLambertMaterial?velvet:enamel;
      local.customProgramCacheKey=()=>'club-dusk/'+source.customProgramCacheKey();
      local.onBeforeCompile=(s,renderer)=>{
        source.onBeforeCompile(s,renderer);
        s.uniforms.salonFromWorld=basis;
        s.uniforms.showLevel=level;
        const bindings='uniform mat4 salonFromWorld; varying vec3 sunset;\n';
        s.vertexShader=bindings+s.vertexShader.replace('#include <project_vertex>',wash+'\n#include <project_vertex>');
        s.fragmentShader=bindings+'uniform float showLevel;\n'+s.fragmentShader.replace('#include <opaque_fragment>',shade+'\n#include <opaque_fragment>');
      };
      stock.set(source,local);
    }
    if(restore)borrowed.push([mesh,source]);
    mesh.material=local;
  }
  stage.traverse(o=>dress(o,false));
  return {
    update(act){
      level.value=act;
      if(shell||!stage.parent.parent)return;
      shell=true;
      stage.updateWorldMatrix(true,false);
      basis.value.copy(stage.matrixWorld).invert();
      for(const child of stage.parent.parent.children){
        if(child!==stage.parent)child.traverse(o=>dress(o,true));
      }
    },
    cat(root){
      if(player)return;
      player=true;
      root.traverse(o=>dress(o,true));
    },
    release(){
      for(const [mesh,original] of borrowed)if(mesh.material===stock.get(original))mesh.material=original;
      borrowed.length=0;
      for(const m of stock.values())m.dispose();
      stock.clear();
    }
  };
}
