const {atan2, sin, cos, hypot, exp, min, max}=Math;
const blend=(dt,rate)=>1-exp(-rate*dt);
const limit=(n,minValue,maxValue)=>max(minValue,min(maxValue,n));

// The walking camera lags the rendered shot. Input, movement and collision
// continue to use the player's live heading and position.
export function walkingCamera(maxLag){
  const enabled=new URLSearchParams(globalThis.location?.search).get('follow')!=='classic';
  let x,z,viewYaw,viewTilt,viewPitch;
  const view={
    enabled,
    yaw:0,tilt:0,x:0,z:0,
    reset(){viewYaw=viewPitch=undefined;},
    update(p,yaw,tilt,dt){
      if(viewYaw===undefined||!dt){
        x=p.x;
        z=p.z;
        viewYaw=yaw;
        viewTilt=tilt;
      }else{
        const turn=atan2(sin(yaw-viewYaw),cos(yaw-viewYaw));
        viewYaw+=limit(turn*blend(dt,6.2),-3.05*dt,3.05*dt);
        viewTilt+=(tilt-viewTilt)*blend(dt,7);
        const remaining=exp(-8.5*dt);
        const dx=(x-p.x)*remaining,dz=(z-p.z)*remaining;
        const scale=min(1,maxLag/(hypot(dx,dz)||1));
        x=p.x+dx*scale;
        z=p.z+dz*scale;
      }
      view.yaw=viewYaw;
      view.tilt=viewTilt;
      view.x=x-p.x;
      view.z=z-p.z;
    },
    pan(yaw,tilt){
      if(viewYaw===undefined)return;
      viewYaw+=yaw;
      viewTilt+=tilt;
      if(viewPitch!==undefined)viewPitch=limit(viewPitch-tilt,-1.51,1.51);
    },
    pitch(wanted,dt){
      if(viewPitch===undefined||!dt)viewPitch=wanted;
      else viewPitch+=limit((wanted-viewPitch)*blend(dt,4.8),-.58*dt,.51*dt);
      return viewPitch;
    }
  };
  return view;
}
