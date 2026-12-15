import * as T from '../vendor/three.module.min.js';
import { Figure,makeCast } from './menagerie.js?v=43.6';

const {sin,cos,PI}=Math,cream=0xfff3d9,navy=0x193651,red=0xde393d;

// Indoor performers borrow the park animals' own proportions, joint pivots,
// hides and costume variants. Only the host scene advances their poses.
export function performer(parent,kind,size,variant=0){
  const build=makeCast([],new Set());
  for(let n=0;n<variant;n++)build.skip();
  const body=build(parent,kind,[0,0,0],size,0,'performer');
  const head=body.getObjectByName('Head'),neck=body.getObjectByName('Neck');
  if(neck&&(kind==='crane'||kind==='egret')){
    const scarf=new Figure(neck),colour=kind==='crane'?red:navy;
    for(let j=0;j<3;j++){
      const y=.218+j*.045;
      scarf.rod(j===1?cream:colour,[0,y,.28-y],[0,y+.046,.234-y],.107,.107,9);
    }
    scarf.tri(colour,[-.061,.29,-.07],[.061,.29,-.07],[.119,.132,-.32]);
    scarf.finish();
  }
  if(kind==='elephant'){
    body.userData.animateTrunk(0,0,new T.Vector3(),0);
    const hat=new Figure(head);
    hat.rod(navy,[0,.491,.065],[0,.55,.065],.342,.342,14);
    hat.rod(red,[0,.546,.065],[0,.802,.065],.202,.233,12);
    hat.rod(cream,[0,.557,.065],[0,.62,.065],.219,.224,12);
    hat.finish();
  }
  return {body,head,neck};
}

// Solve the two pivots of the existing long-necked birds from the actual
// tray and hat positions. The beak stays on the pom throughout the transfer.
export function milliner(station,i){
  const size=1.37,{body,neck,head}=performer(station,i===1?'egret':'crane',size);
  body.position.set(.18,.32,-.77);
  const perch=new Figure(station);
  perch.rod(navy,[.24,0,-.89],[.24,.26,-.89],.67,.53,14);
  perch.rod(cream,[.24,.26,-.89],[.24,.32,-.89],.58,.58,14);
  perch.finish();
  const upper=Math.hypot(.794,.064),bill=Math.hypot(.675,.025);
  return (x,y,z)=>{
    const dx=x-body.position.x,dz=z-body.position.z-size*neck.position.z;
    const l=Math.hypot(dx,dz)/size,h=(y+.106-body.position.y)/size-neck.position.y;
    const bend=Math.acos(T.MathUtils.clamp((l*l+h*h-upper*upper-bill*bill)/(2*upper*bill),-1,1));
    const pitch=Math.atan2(l,h)-Math.atan2(bill*sin(bend),upper+bill*cos(bend));
    neck.rotation.set(pitch-Math.atan2(.064,.794),Math.atan2(dx,dz),0,'YXZ');
    head.rotation.x=pitch+bend-Math.atan2(.675,-.025)-neck.rotation.x;
  };
}

// Set the key height from the model's actual muzzle at the bottom of the
// stroke. A shorter station uses the same arrangement in the tower.
export function switchboard(parent,kind,side=1){
  const bird=kind==='crane'||kind==='egret',elephant=kind==='elephant';
  const size=elephant?1.67:bird?1.79:1.93;
  const {body,head,neck}=performer(parent,kind,size,kind==='zebra'?2:0);
  const trunk=body.getObjectByName('Trunk');
  if(elephant){
    // Repose the existing sections in an outward arch ending tip-down.
    const [hose,end]=trunk.children,geo=hose.geometry,p=geo.attributes.position;
    const length=p.count/12-1;
    for(let j=0;j<=length;j++){
      const u=j/length,a=PI*(.24+.6*u),r=.066+.125*(1-u)**2;
      const z=1.18*u,h=.21*sin(PI*u)-.035*u;
      for(let k=0;k<12;k++){
        const w=k*PI/6;
        p.setXYZ(j*12+k,r*cos(w),h+r*sin(w)*sin(a),z-r*sin(w)*cos(a));
      }
    }
    geo.computeVertexNormals();geo.computeBoundingSphere();
    end.position.set(0,-.035,1.18);end.rotation.set(.54,0,0);
  }
  const pivot=elephant?trunk.children.at(-1):head;
  const tip=elephant?new T.Vector3(0,0,.021):bird?new T.Vector3(0,-.025,.675):new T.Vector3(0,-.331,.51);
  function pose(dip,turn){
    if(elephant){
      trunk.rotation.x=-.43+.377*dip;
      head.rotation.y=turn*.45;
    }else{
      neck.rotation.x=(bird?.49:.071)+(bird?.32:.21)*dip;
      head.rotation.set((bird?.156:.029)+(bird?.205:.359)*dip,turn,0,'YXZ');
    }
  }
  pose(1,0);
  body.rotation.y=side*1.09;
  const contact=parent.worldToLocal(pivot.localToWorld(tip));
  const x=side*1.07,z=.637,y=contact.y;
  body.position.set(x-contact.x,.045,z-contact.z);
  const stand=new Figure(parent);
  stand.rod(navy,[x,0,z],[x,y-.23,z],.293,.21,12);
  stand.rod(cream,[x,y-.24,z],[x,y-.094,z],.417,.399,16);
  stand.rod(navy,[x,y-.1,z],[x,y-.069,z],.352,.35,16);
  stand.finish();
  const button=new T.Group(),cap=new Figure(button);
  button.name='Contact switch';
  button.position.set(x,y,z);parent.add(button);
  cap.rod(red,[0,-.21,0],[0,0,0],.304,.27,14);
  cap.finish();
  return t=>{
    const dip=T.MathUtils.smootherstep(cos(t*1.93),-.39,.949);
    pose(dip,.21*sin(t)*(1-dip));
    button.position.y=y+.045+Math.min(.122,(1-dip)*(elephant?.74:bird?1.12:.58));
  };
}
