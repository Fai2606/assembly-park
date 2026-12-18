import * as T from '../vendor/three.module.min.js';
import {cue} from './disco-cue.js';

// The light is fixed in room coordinates. A broad line of rose travels
// down from the organ, catches the two stairs and dies away at the arch.
// The lower salon has its own band at the height of the table lamps.
const wash=`
  vec3 roomPos=(salonFromWorld*modelMatrix*vec4(transformed,1.)).xyz;
  float front=smoothstep(8.,11.,roomPos.z);
  float line=mix(2.3-.326*roomPos.z+.042*roomPos.x,1.98-.072*roomPos.x,front);
  sunset=vec4(roomPos.y-line,front,roomPos.xz);
`;
// The centre of each spot also casts a wider moving side-light. Mix
// opposing gels across the room so a cut to a face still reads the beat.
const spill=`
  vec2 uL=sunset.zw-irisL.xy,uR=sunset.zw-irisR.xy;
  float followL=1./(1.+.115*dot(uL,uL));
  float followR=1./(1.+.115*dot(uR,uR));
  float gel=smoothstep(-6.,6.,sunset.z+7.*(followR-followL));
  float party=showHype*(1.-sunset.y);
  vec3 spill=party*mix(gelL,gelR,gel)*(.77+.48*max(followL,followR));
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
  outgoingLight*=1.-.52*party;
  outgoingLight+=spill*(.072+1.37*silk+coat*(.55+.98*fill)+.23*key);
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
  outgoingLight*=1.-.23*party;
  outgoingLight+=spill*(.072+.29*wide+.68*min(1.,luma));
`;

// Evaluate the eight circus rays on the real stepped floor. Repeated
// double angles give cos(8a) without a polar seam or a texture. Broaden
// the dividers at a grazing angle and fade them into the bright centre.
const floorLight=`
  float circus(vec4 lamp){
    vec2 d=sunset.zw-lamp.xy;
    vec2 v=vec2(dot(d,lamp.zw),d.y*lamp.z-d.x*lamp.w);
    float r2=dot(v,v);
    float pixel=length(fwidth(v));
    if(r2>=1.)return 0.;
    float inv=inversesqrt(max(.0001,r2));
    float c=v.x*inv;
    c=2.*c*c-1.; c=2.*c*c-1.; c=2.*c*c-1.;
    float feather=clamp(5.*pixel*inv,.16,1.);
    float ray=smoothstep(-feather,feather,c);
    float detail=smoothstep(.008,.074,r2)*(1.-smoothstep(.13,.28,pixel*inv));
    return (1.-smoothstep(.68,1.,r2))*mix(.68,.18+.82*ray,detail)*(1.-.19*r2);
  }
`;
const floorNames=new Set(['Spiral grooves','Spindle and rolled edge','Glass rings','Lacquer dance apron']);

export function dressRoom(stage){
  const basis={value:new T.Matrix4()},level={value:0},stock=new Map(),borrowed=[];
  const spots=stage.userData.followSpots,hype={value:0};
  const [left,right]=spots??[0,1].map(()=>({ink:new T.Color(0),axis:new T.Vector4()}));
  let shell=false,player=false;
  function dress(mesh,restore){
    const source=mesh.material;
    if(!source||source.transparent||!source.isMeshLambertMaterial&&!source.isMeshBasicMaterial)return;
    let local=stock.get(source);
    if(!local){
      local=source.clone();
      const shade=source.isMeshLambertMaterial?velvet:enamel;
      const floor=spots&&floorNames.has(mesh.name);
      local.customProgramCacheKey=()=>(floor?'club-floor/':'club-dusk/')+source.customProgramCacheKey();
      local.onBeforeCompile=(s,renderer)=>{
        source.onBeforeCompile(s,renderer);
        s.uniforms.salonFromWorld=basis;
        s.uniforms.showLevel=level;
        s.uniforms.showHype=hype;
        s.uniforms.gelL={value:left.ink};
        s.uniforms.gelR={value:right.ink};
        s.uniforms.irisL={value:left.axis};
        s.uniforms.irisR={value:right.axis};
        const bindings='uniform mat4 salonFromWorld; varying vec4 sunset;\n';
        const print=floor?'outgoingLight+=gelL*circus(irisL)+gelR*circus(irisR);\n':'';
        s.vertexShader=bindings+s.vertexShader.replace('#include <project_vertex>',wash+'\n#include <project_vertex>');
        s.fragmentShader=bindings+'uniform float showLevel,showHype; uniform vec3 gelL,gelR; uniform vec4 irisL,irisR;\n'+(floor?floorLight:'')+
          s.fragmentShader.replace('#include <opaque_fragment>',spill+shade+print+'#include <opaque_fragment>');
      };
      stock.set(source,local);
    }
    if(restore)borrowed.push([mesh,source]);
    mesh.material=local;
  }
  stage.traverse(o=>dress(o,false));
  return {
    update(act,show){
      level.value=act;
      const release=1-T.MathUtils.smoothstep(show?.time??-1,cue.end-.22,cue.end);
      hype.value=(show?.hype??0)*(show?.reduced ? .38 : 1)*release;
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
