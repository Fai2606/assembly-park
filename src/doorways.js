import {entrances,lobbyHeight,threshold} from './lobbies.js?v=68';
import {lawn} from './land.js?v=43.6';

// Frontages are surveyed in world metres. Keep the car's barrier separate
// from the glass animation and from the collision probes of the camera.
export function doorways(addresses){
  const halls=addresses.filter(a=>a.streetLevel).map(a=>({
    x:a.x,z:a.z,u:Math.sin(a.angle),v:Math.cos(a.angle),w:a.w/2,d:a.d/2
  }));
  const gates=entrances(addresses);
  function floor(x,z,y){
    if(y<lawn-.56||y>lawn+lobbyHeight-.5)return;
    for(const h of halls){
      const dx=x-h.x,dz=z-h.z;
      if(Math.abs(dx)>18||Math.abs(dz)>18)continue;
      if(Math.abs(dx*h.v-dz*h.u)<=h.w&&Math.abs(dx*h.u+dz*h.v)<=h.d)return lawn+threshold;
    }
  }
  const lots=addresses.filter(a=>a.open&&!a.driveIn&&(a.cottage||a.id<=52||a.id===54||a.id===55)).map(a=>({
    id:a.id,x:a.x,z:a.z,u:Math.sin(a.angle),v:Math.cos(a.angle),width:a.id===55?2.3:a.id===54?2.08:a.id>=41?Math.min(3.96,a.w*.22):a.w/2,span:a.w/2,
    back:a.d/2,front:a.front-a.centre,round:a.round
  }));
  return {
    entrances:gates,floor,
    car(x,z,r,out){
      for(const d of gates){
        const dx=x-d.x,dz=z-d.z;
        if(Math.abs(dx)>r+2.3||Math.abs(dz)>r+2.3)continue;
        const h=dx*d.u+dz*d.v;
        if(Math.abs(h)>r+.29||Math.abs(dx*d.v-dz*d.u)>r+1.72)continue;
        out.set(d.u,0,d.v);
        if(h<0)out.negate();
        return true;
      }
      for(const lot of lots){
        const dx=x-lot.x,dz=z-lot.z;
        if(Math.abs(dx)>26||Math.abs(dz)>26)continue;
        const h=dx*lot.u+dz*lot.v-(lot.id===55&&dz<0?-22.42:lot.front);
        if(Math.abs(h)>r+.19||Math.abs(dx*lot.v-dz*lot.u)>lot.width+r)continue;
        out.set(lot.u,0,lot.v);
        if(h<0)out.negate();
        return true;
      }
      return false;
    },
    inside(p){
      if(p.y<lawn-.21)return false;
      if(floor(p.x,p.z,p.y)!=null)return true;
      for(const l of lots){
        const x=p.x-l.x,z=p.z-l.z;
        if(Math.abs(x)>25||Math.abs(z)>25)continue;
        if(l.id===54&&Math.abs(x)<13.82&&z>=-13.9&&z<11.91&&p.y<lawn+11.32)return true;
        if(l.id===55&&Math.abs(x)<10.82&&z>=-10.51&&z<8.45&&p.y>lawn+8.35&&p.y<lawn+18.21)return true;
        if(l.id===55&&z< -6.6&&z>=-22.6&&Math.abs(x)<2.22&&p.y<lawn+13.4)return true;
        if(l.id===55&&Math.abs(x)<8.32&&z>=-6.6&&z<9.6&&p.y<lawn+15.2)return true;
        if(p.y>lawn+3.47)continue;
        if(l.round){
          if(x*x+z*z<l.span*l.span)return true;
          continue;
        }
        const d=x*l.u+z*l.v;
        if(d<=l.front+.27&&d> -l.back&&Math.abs(x*l.v-z*l.u)<((l.id===54||l.id===55)&&d>7.76?l.width:l.span))return true;
      }
      return false;
    }
  };
}
