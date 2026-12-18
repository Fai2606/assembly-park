import * as T from '../vendor/three.module.min.js';
import {walkingElephant} from './elephant-stride.js';
import {circus,entries} from './city-plan.js?v=69';
import {lawn} from './land.js?v=43.6';

const {PI,sin,cos,atan2}=Math;
const {smoothstep:ease}=T.MathUtils;

// Reuse the Park trunk's own rings and nostrils. Integrate tangent angles
// along the length so the bend can travel without pulling the tip away.
function signalTrunk(trunk){
  const [nose,tip]=trunk.children,geo=nose.geometry;
  const p=geo.attributes.position,cols=12,rows=p.count/cols-1;
  p.setUsage(T.DynamicDrawUsage);
  geo.attributes.normal.setUsage(T.DynamicDrawUsage);
  geo.boundingSphere=new T.Sphere(new T.Vector3(),1.49);
  const center=new T.Vector3(),t=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3();
  const forward=new T.Vector3(0,0,1);
  // The root ends inside the forehead. Narrow it between the tusks,
  // then keep the original nostril diameter and ring count.
  const rings=Array.from({length:rows+1},(_,i)=>{
    const w=i/rows,r=.066+.074*(1-w)**1.27+.002*cos(i*PI);
    return {w,rest:-1.25+.14*w+2.09*ease(w,.63,1),
      halt:-.21+1.98*ease(w,0,.8),wave:-.43+.64*w+.23*ease(w,.68,1),
      circle:Array.from({length:cols},(_,j)=>[r*cos(2*PI*j/cols),r*sin(2*PI*j/cols)])};
  });
  return (s,time)=>{
    center.set(0,.073,.008);u.set(1,0,0);
    let k=0;
    for(const {w,rest,halt,wave,circle} of rings){
      // A high held stop, a dipping sweep towards the circulating lane,
      // then a loose upturned tip while the elephant takes its next steps.
      const phase=s-.22*w;
      const high=ease(phase,.1,.85)*(1-ease(phase,1.33,1.92));
      const free=ease(phase,1.33,1.92)*(1-ease(phase,2.22,2.93));
      const flick=.29*ease(w,.4,1)*sin((phase-2.11)*7.3)*free;
      const pitch=rest+(halt-rest)*high+(wave-rest)*free+flick+.05*w*sin(time*2.4);
      const yaw=ease(w,.11,.73)*(.1*sin(1.8*time)+.22*high+free*(.72-1.94*ease(phase,1.64,2.37)));
      t.set(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch));
      u.addScaledVector(t,-u.dot(t)).normalize();v.crossVectors(t,u);
      if(k)center.addScaledVector(t,1.34/rows);
      for(const [a,b] of circle){
        p.setXYZ(k++,center.x+a*u.x+b*v.x,center.y+a*u.y+b*v.y,center.z+a*u.z+b*v.z);
      }
    }
    p.needsUpdate=true;geo.computeVertexNormals();
    tip.position.copy(center);tip.quaternion.setFromUnitVectors(forward,t);
  };
}

export function trafficMarshal(park,dynamic,shadow){
  const {x,z,deck}=circus,height=lawn+.086+deck;
  const {g,pose}=walkingElephant(park,{size:1.23,coat:0x878da0,shade:0x757683,phase:.3},()=>height);
  g.name='Traffic marshal';g.userData.animal='marshal';
  dynamic.add(g);shadow(g,0,.05,2.36,3.78);
  const head=g.getObjectByName('Head'),ears=g.getObjectByName('Ears');
  const trunk=g.getObjectByName('Trunk'),signal=signalTrunk(trunk);

  // North, Aqua Express, south, west. Traverse in the direction of the road
  // arrows. The longer turn out of the tunnel gets more steps than the first.
  const bearings=entries.map(([u,v])=>atan2(u-x,v-z)).sort((a,b)=>b-a);
  bearings.push(bearings[0]-2*PI);
  const at={x,z,yaw:bearings[0]};
  const route=entries.map((_,i)=>{
    const start=bearings[i],turn=bearings[i+1]-start;
    return {start,turn,end:3.96-1.15*turn};
  });
  let leg=0,s=.28;
  function perform(time,dt){
    s+=dt;
    if(s>=route[leg].end){
      s-=route[leg].end;leg=(leg+1)%route.length;
    }
    const {start,turn,end}=route[leg];
    at.yaw=start+turn*ease(s,3,end);
    at.x=x-.32*sin(at.yaw);at.z=z-.32*cos(at.yaw);
    const lead=turn*(ease(s,2.69,end-.31)-ease(s,3,end));
    pose(time,dt,at,lead);
    const raise=ease(s,0,.64)*(1-ease(s,1.28,1.97));
    const sweep=ease(s,1.14,1.72)*(1-ease(s,2.15,2.88));
    head.rotation.x+=-.19*raise+.07*sweep;
    head.rotation.y+=sweep*(.13-.36*ease(s,1.61,2.29));
    ears.rotation.x+=.13*raise-.09*sweep;
    ears.rotation.y+=.07*sweep;
    trunk.rotation.set(0,0,0);
    signal(s,time);
  }
  perform(0,0);
  return (time,dt,visitor)=>{
    if(dt<=0||visitor&&(Math.abs(visitor.x-x)>105||Math.abs(visitor.z-z)>105))return;
    perform(time,dt);
  };
}
