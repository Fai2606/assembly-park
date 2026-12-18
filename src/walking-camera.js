const {atan2, sin, cos, hypot, exp, min, max}=Math;
const blend=(dt,rate)=>1-exp(-rate*dt);
const limit=(n,minValue,maxValue)=>max(minValue,min(maxValue,n));

// The walking camera lags the rendered shot. Input, movement and collision
// continue to use the player's live heading and position.
export function walkingCamera(maxLag,near,home,far){
  const enabled=new URLSearchParams(globalThis.location?.search).get('follow')!=='classic';
  let x,z,viewYaw,viewTilt,viewPitch;
  // The selected distance belongs to this walker. A wall, a cut to a
  // ride or a change of coat must never become the new preference.
  let requested=home,distance=home,speed=0,widen=0;
  const view={
    enabled,
    yaw:0,tilt:0,x:0,z:0,
    reset(){viewYaw=viewPitch=undefined;},
    zoom(delta){
      requested=limit(requested+delta*(far-near)/850,near,far);
    },
    distance(dt){
      // Preserve velocity when reversing a wheel gesture mid-zoom.
      const x=distance-requested,b=speed+12*x,k=exp(-12*dt);
      distance+=limit((x+b*dt)*k-x,-6*dt,6*dt);
      speed=limit((speed-12*b*dt)*k,-6,6);
      return distance;
    },
    compensate(camera,dt,space){
      // A narrow aisle can leave no room to retreat. Open the lens a
      // little there, after collision checks, without steering the orbit.
      const lost=limit((1-space)/.54,0,1);
      const amount=10*(distance-near)/(far-near)*lost;
      widen+=(amount-widen)*blend(dt,amount>widen?6:4);
      if(widen<.01||camera.fov>=98)return;
      camera.fov=min(98,camera.fov+widen);
      camera.updateProjectionMatrix();
    },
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
