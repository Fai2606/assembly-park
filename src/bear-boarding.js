import {MathUtils} from '../vendor/three.module.min.js';
const {sin,cos,PI}=Math,{lerp,smoothstep:ease}=MathUtils;
const pulse=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));

// Measured in the car's frame. F is the bonnet, D the open side of the
// car. Keep the route just forward of the Comet fins and inside the arch.
export const approach=2.64,duration=1.88;
export const door=car=>car.userData.style==='Comet'?.417:.139;
export function climbRoute(car,bay,side){
  const style=car.userData.style,entry=door(car);
  const rim=style==='Isetta'?.736:style==='Comet'?.646:.701;
  const top=(style==='Isetta'?1.168:style==='Comet'?1.06:1.048)+.064+.009;
  const floor=.064+bay.position.y,size=bay.scale.x,seat=-bay.position.z;
  const soles=Array.from({length:4},()=>({}));
  // Each pair has its own contact interval. Solve the resulting foot
  // displacement in the moving bear's coordinates, including body pitch.
  return (root,t,forward)=>{
    const sign=-side*forward;
    const turn=ease(t,1.15,1.725)*PI/2;
    const pitch=-.87*ease(t,.113,.426)+.87*ease(t,.586,.971)
      -.207*pulse(t,1.206,1.429,1.461,1.674);
    const scale=lerp(1.21,size,ease(t,.61,1.472));
    const f=entry+(seat-entry)*ease(t,1.159,1.705);
    const d=approach-.024*ease(t,.035,.128)-(approach-.024-1.214)*ease(t,.119,.489)
      -.6*ease(t,.585,.897)-.614*ease(t,.887,1.148)
      -.173*pulse(t,1.149,1.401,1.508,1.68);
    const h=.551*top*ease(t,.108,.396)+.449*top*ease(t,.547,.892)
      -(top-floor)*(.38*ease(t,1.302,1.546)+.62*ease(t,1.525,1.733));
    const c=cos(turn),s=sin(turn),cp=cos(pitch),sp=sin(pitch);
    for(let i=0;i<4;i++){
      const fore=!!(i&1),leg=i<2?-1:1,b=leg*sign;
      const z=fore?.585:-.539,x=leg*(fore?.213:.218);
      const seatF=seat+(fore?z-.07:z)*size,seatD=b*(fore?.213:.131)*size;
      const off=b===1?0:.078;
      let F=entry+b*(fore?.213:.218)*1.21,D=approach-z*1.21,Y=0;
      const step=(start,end,toF,toD,toY,up,begin=start,finish=end)=>{
        const u=ease(t,start,end),v=ease(t,begin,finish);
        F=lerp(F,toF,u);D=lerp(D,toD,u);Y=lerp(Y,toY,v)+up*4*u*(1-u);
      };
      if(fore){
        // Lift and hook the lip first, then pull against it. Change
        // sides one paw at a time while the rear pair come up.
        step(.133+off*.65,.447+off*.65,entry+b*.215,rim,top,.064,.145+off*.5,.38+off*.5);
        step(.698+off*2.44,.887+off*2.45,entry+b*.21,-rim,top,.079);
        step(1.166+(b<0?.364:0),1.464+(b<0?.247:0),seatF,seatD,floor,b<0?.049:.099,
          1.425+(b<0?.145:0),1.662+(b<0?.076:0));
      }else{
        if(b>0){
          step(.096,.267,entry+b*.231,2.153,0,.09);
          step(.414,.559,entry+b*.231,1.765,0,.049);
        }else step(.267,.414,entry+b*.231,1.811,0,.045);
        step(.697+off*.57,1.013+off*.68,entry+b*.203,rim,top,.077,.603+off*.51,.941+off*.55);
        const delay=b===1?.069:0;
        step(1.11+delay,1.46+delay,seatF+.19,seatD,floor,.043,1.28+delay,1.527+delay);
        step(b===1?1.717:1.599,b===1?1.85:1.712,seatF,seatD,floor,.047);
      }
      const across=(F-f)*c+(D-d)*s,along=(F-f)*s-(D-d)*c;
      const foot=soles[i];
      foot.x=across*sign/scale-x;
      foot.y=((Y-h)*cp+along*sp)/scale;
      foot.z=(along*cp-(Y-h)*sp)/scale-z;
      foot.pitch=-pitch;
    }
    root.rotation.set(pitch,(side<0?0:PI)+sign*turn,0,'YXZ');
    root.scale.setScalar(scale);
    root.position.set(car.position.x+forward*f,car.position.y-.064+h,car.position.z+side*d);
    return soles;
  };
}
