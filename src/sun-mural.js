import * as T from '../vendor/three.module.min.js';
import { Figure } from './menagerie.js?v=31.4';

const gold=0xffd340,honey=0xe8a643,light=0xffebae,lapis=0x183958,teal=0x19767a;
const {cos,sin,PI}=Math;

// Gilded relief facing into the play court. All details, including the
// small stars on the wall, share one set of coloured facets.
export function sunMural(){
  const g=new T.Group(),f=new Figure(g);
  const polar=(angle,r,z)=>[cos(angle)*r,sin(angle)*r,z];
  const disk=(c,r,front,back=.02,n=24)=>f.rod(c,[0,0,back],[0,0,front],r,r,n);
  // Fold each ray along its ridge and sweep the tips clockwise.
  for(let i=0;i<20;i++){
    const a=i*PI/10,long=i%2===0;
    const foot=polar(a,.99,.15),tip=polar(a-.095,long?2.18:1.76,.064);
    const ridge=polar(a+.028,long?1.54:1.37,.27);
    for(const s of [-1,1]){
      const root=polar(a+s*.139,1.02,.034);
      const edge=polar(a+.027+s*.091,long?1.54:1.37,.072);
      const c=long?(s===1?gold:honey):(s===1?light:gold);
      f.tri(c,foot,root,ridge);f.tri(c,ridge,root,edge);f.tri(c,ridge,edge,tip);
      const back=polar(a,.99,0);
      f.tri(honey,back,root,edge);f.tri(honey,back,edge,tip);
    }
  }
  disk(honey,1.175,.178);
  disk(teal,1.136,.209,.176);
  disk(light,1.052,.234,.21);
  // A broad central face with a bevelled cheek and a turned outer lip.
  let ring;
  for(const [r,z,c] of [[1.02,.23,honey],[.992,.32,honey],[.84,.475,gold],[.57,.546,0xffda56]]){
    const row=Array.from({length:24},(_,i)=>polar(i*PI/12,r,z));
    if(ring)f.join(c,ring,row);
    ring=row;
  }
  for(let i=0;i<24;i++)f.tri(0xffda56,ring[i],ring[(i+1)%24],[0,0,.572]);
  // The almond eyes and brows follow the curvature of the mask.
  const relief=(c,points,centre)=>{
    points.forEach((p,i)=>f.tri(c,centre,p,points[(i+1)%points.length]));
  };
  for(const s of [-1,1]){
    const panel=(c,points,centre)=>relief(c,points.map(([x,y,z])=>[s*x,y,z]),[s*centre[0],centre[1],centre[2]]);
    panel(lapis,[[.13,.115,.563],[.265,.208,.574],[.458,.214,.557],[.675,.137,.52],
      [.48,.02,.569],[.295,.016,.577]],[.38,.106,.614]);
    panel(light,[[.168,.103,.589],[.299,.167,.612],[.451,.165,.606],[.609,.116,.565],
      [.454,.045,.596],[.304,.039,.601]],[.387,.103,.628]);
    f.rod(teal,[s*.383,.108,.595],[s*.383,.108,.638],.088,.08,10);
    f.rod(lapis,[s*.383,.108,.635],[s*.383,.108,.65],.056,.056,10);
    f.rod(light,[s*.365,.135,.647],[s*.365,.135,.656],.021,.021,6);
    panel(lapis,[[.075,.287,.569],[.253,.416,.544],[.459,.433,.542],[.725,.29,.473],
      [.453,.349,.549],[.278,.334,.561],[.11,.224,.57]],[.344,.387,.617]);
    panel(honey,[[.091,-.124,.56],[.116,-.206,.558],[0,-.25,.573],[0,-.146,.765]],[.082,-.184,.694]);
    panel(0xf5b449,[[.414,-.147,.562],[.71,-.08,.512],[.648,-.227,.514],[.53,-.277,.547]],[.572,-.173,.572]);
  }
  f.form(0xffdf78,0,0,.548,[[-.207,.19,.126,.03],[-.15,.18,.261,.094],[.285,.089,.081]],.34);
  relief(0xbb6237,[[-.328,-.389,.553],[-.106,-.437,.569],[.106,-.437,.569],[.328,-.389,.553],
    [.142,-.508,.557],[0,-.53,.558],[-.142,-.508,.557]],[0,-.465,.619]);
  function star(x,y,r){
    const points=Array.from({length:8},(_,i)=>{
      const [u,v]=polar(i*PI/4,i%2?r*.32:r,.008);
      return [x+.76*u,y+v,.005];
    });
    relief(r>.2?light:gold,points,[x,y,r*.56]);
  }
  for(const s of [-1,1]){
    star(s*2.91,.04,.393);star(s*2.54,.72,.122);star(s*3.54,.38,.142);
    star(s*3.23,-.73,.144);star(s*2.35,-.56,.074);
  }
  const sun=f.finish().children[0];
  sun.name='Sun of the play court';
  sun.material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x62360e,emissiveIntensity:.07});
  sun.material.userData.afterDark=.43;
  sun.userData.airborne=true;
  sun.rotation.y=PI;
  return sun;
}
