import * as T from '../vendor/three.module.min.js';
import {visitGroup} from './rooms.js?v=38';
import {Figure,group,finish,panel,oval,arch,drum,PI,tau,sides,sin,cos} from './scenics.js?v=54';
import {address} from './directory.js?v=54';
import {lawn} from './land.js?v=43.6';
import {factory} from './enamel-stage.js';
import {tyre,spanner,cmy,roundel,edge,navy,ink,ivory,magenta,slate,cyan,alloy,yellow,bulb,steel} from './enamel-tools.js';
import {unlock} from './park-sound.js?v=48';
import {timing,boothShot,score,lift,pulse,silence} from './enamel-show.js';

const {smoothstep,lerp}=T.MathUtils;
const X=128.14,Z=-112.1,front=8,opening=5.7;
const grey=0x8295ac,tin=0xbacbde,porcelain=0xe3ecf6;
function decorative(f){
  const mesh=f.finish().children.at(-1);
  mesh.userData.airborne=true;
  return mesh;
}

function lettering(c,w,h){
  c.fillStyle='#243953';c.fillRect(0,0,w,h);
  c.strokeStyle='#bccfe1';c.lineWidth=h*.014;
  c.strokeRect(h*.062,h*.065,w-h*.124,h*.87);
  c.textAlign='center';c.textBaseline='middle';
  c.font='bold '+Math.floor(h*.66)+'px Georgia, serif';
  c.fillStyle='#101c2e';c.fillText('COLOUR  WORKS',w*.5,h*.559,w*.87);
  c.fillStyle='#fffdf2';c.fillText('COLOUR  WORKS',w*.5,h*.537,w*.87);
  for(const s of sides){
    const x=w*(.5+.456*s);
    c.fillStyle=s<0?'#04cce6':'#ed4689';c.beginPath();
    c.moveTo(x,h*.28);c.lineTo(x-h*.07,h*.52);c.lineTo(x,h*.76);c.lineTo(x+h*.07,h*.52);c.fill();
  }
}

// Coachworks badge and two slow wheel ventilators flank the sliding bay.
function shell(root){
  const f=new Figure(root),l=new Figure(root);
  f.box(grey,0,3.98,-7.82,23.94,8.014,.36);
  f.box(navy,0,7.92,0,24.032,.42,16.066);
  f.box(tin,0,8.17,0,24.14,.18,16.24);
  f.box(porcelain,0,8.3,0,24.28,.12,16.33);
  f.box(navy,0,6.72,7.84,14.48,2.22,1.43);
  f.block(alloy,0,6.80,8.51,14.12,1.89,.42,.15);
  panel(root,0,6.80,8.729,13.89,1.72,0,lettering,1280);
  for(const y of [5.77,7.87])f.block(navy,0,y,8.54,14.55,.18,.59);
  for(let i=-16;i<=16;i++)oval(l,bulb,.425*i,5.739,8.836,.069,.069,.056,7,4);
  for(const s of sides){
    f.box(grey,11.76*s,3.88,-.165,.4,7.82,15.57);
    // Rebate the wall behind the pilaster. Both used to terminate at
    // exactly x=±5.7, fighting over the visible return beside number 30.
    f.box(tin,8.976*s,3.91,7.66,6.024,7.855,.68);
    f.box(navy,9.016*s,.374,7.92,6.04,.78,.32);
    f.box(slate,5.97*s,2.887,7.815,.54,5.805,.93);
    for(let i=0;i<3;i++)f.box(cmy[i],5.681*s,4.98-.171*i,7.82,.048,.125,.85);
    f.box(alloy,5.89*s,2.83,8.31,.061,5.65,.061);
    f.box(ivory,6.08*s,2.83,8.32,.11,5.65,.061);
    for(const y of [.26,5.42])f.block(navy,s*5.99,y,7.91,.92,.45,.96);
    const x=9.15*s;
    for(const [r,w,c] of [[2.14,.21,porcelain],[2.36,.08,slate]]){
      arch(f,[c],x,4.37,8.074,r,w,.19,26);
      for(const k of sides)f.box(c,x+(r+w/2)*k,2.64,8.074,w,3.46,.19);
    }
    for(let j=-6;j<=6;j++){
      const h=3.25+Math.sqrt(4.31-j*j*.106);
      f.box(steel,x+j*.327,1.03+h/2,8.03,.17,h,.092);
    }
    roundel(f,navy,x,4.15,8.114,1.91,.092);
    for(let i=0;i<3;i++)f.box(cmy[i],9.04*s,7.05-.158*i,8.21,4.96-i*.21,.106,.099);
    for(const y of [.94,1.12,1.39,7.22,7.43])f.box(porcelain,9.03*s,y,8.08,5.69,.079,.14);
    for(let j=0;j<3;j++){
      const w=4.91-j*.95;
      f.block(navy,s*(1.05+w/2),8.99-j*.28,7.24,w,.24,.38);
      f.block(cmy[j],s*(1.05+w/2),8.99-j*.28,7.44,w,.086,.072);
    }
    for(let i=0;i<5;i++)f.box(tin,11.94*s,3.86,i*3-6,.16,7.71,.23);
    for(const y of [.384,7.47])f.box(navy,s*11.998,y,0,.132,y<1?.768:.291,15.98);
    for(let i=0;i<3;i++)f.box(cmy[i],12.073*s,4.36-.442*i,0,.087,.27,15.89);
    for(const z of [-5.74,0,5.74])f.box(ink,12.139*s,3.92,z,.104,1.649,.206);
    // Structural plinths are present even before the machinery streams in.
    f.box(navy,9.65*s,.58,0,4.07,1.16,14.12);
    f.box(slate,9.65*s,1.19,0,4.16,.16,14.058);
    f.box(navy,7.69*s,1.65,0,.19,.92,13.991);
    f.box(alloy,7.68*s,2.12,0,.24,.06,14.164);
  }
  f.box(navy,0,.375,-8.047,23.92,.743,.138);
  f.box(tin,0,7.472,-8.024,23.92,.28,.147);
  for(const [i,c] of cmy.entries()){
    const x=6.56*(i-1),fill=[2.66,1.54,3.79][i];
    f.box(navy,x,3.96,-8.026,4.78,5.45,.122);
    f.box(tin,x,3.96,-8.112,4.46,5.16,.073);
    f.box(ink,x,3.96,-8.173,2.29,4.63,.09);
    f.box(c,x,1.763+fill/2,-8.219,2.03,fill,.063);
    for(let j=-4;j<=4;j++)f.box(ivory,x+.92,3.96+j*.476,-8.273,j%2?.242:.442,.054,.052);
    for(const s of sides)for(let j=-3;j<=3;j++)f.box(steel,x+1.698*s,3.96+j*.534,-8.176,.68,.218,.066);
  }
  f.box(navy,0,1.04,-6.14,15.9,2.08,3.08);
  f.box(slate,0,2.115,-6.14,16.02,.12,3.18);
  for(const [z,r,c] of [[7.13,1.68,navy],[7.39,1.58,alloy],[7.47,1.48,ivory],[7.53,1.4,navy]])
    roundel(f,c,0,8.88,z,r,.23);
  for(const s of sides)spanner(f,0,8.97,7.95+s*.141,1.203,.81*s,s>0?yellow:ivory);
  for(let j=0;j<24;j++){
    const a=tau*j/24;
    oval(l,bulb,1.51*sin(a),8.88+1.51*cos(a),7.734,.053,.053,.052,6,4);
  }
  finish(f,l);
}
function forecourt(root){
  const f=new Figure(root);
  f.box(0x375561,0,-.029,.03,23.44,.08,15.82);
  f.box(navy,0,-.021,9.55,11.55,.08,3.14);
  for(const s of sides){
    f.box(ivory,4.15*s,.023,6.79,.1,.012,6.6);
    f.box(alloy,4.4*s,.024,6.79,.066,.012,6.6);
    for(let i=0;i<9;i++)f.box(i%2?navy:yellow,5.22*s,.026,4.3+.66*i,.74,.011,.653);
    for(let i=0;i<3;i++){
      const z=6.48+i*1.38;
      f.tri(ivory,[0,.029,z],[.59*s,.029,z+.32],[.59*s,.029,z+.43]);
      f.tri(ivory,[0,.029,z],[0,.029,z+.11],[.59*s,.029,z+.43]);
    }
  }
  drum(f,ink,0,.012,0,3.46,.006,3.46,64);
  edge(f,alloy,3.37,.047,.023);
  decorative(f);
}
// Two full-width leaves run behind the end pylons. Their glazing uses the
// same distance fade as the shops. Only the shell is present on the map.
function entrance(root,dynamic){
  const glass=new T.MeshBasicMaterial({transparent:true,depthWrite:false});
  const leaves=[],vents=[];
  for(const s of sides){
    const vent=group(root,s*9.15,4.15,8.55),v=new Figure(vent);
    vents.push(vent);dynamic.add(vent);
    tyre(v,0,0,0,1.809,ivory,32);
    decorative(v);
    const leaf=group(root,0,0,7.228),f=new Figure(leaf);
    leaf.name=s<0?'Bay door left':'Bay door right';
    dynamic.add(leaf);leaves.push(leaf);
    const pane=new T.Mesh(new T.PlaneGeometry(5.69,5.57),glass);
    pane.position.set(2.85*s,2.8,0);
    pane.userData.airborne=pane.userData.streetGlass=true;leaf.add(pane);
    for(const u of [.051,1.42,2.85,4.28,5.66]){
      f.box(slate,u*s,2.811,0,u<.1?.102:.054,5.576,.11);
      f.box(tin,u*s,2.8,.06,.023,5.53,.023);
    }
    for(const [y,h,c] of [[.23,.46,navy],[.53,.051,porcelain],[1.71,.29,navy],[1.49,.044,alloy],[1.95,.044,alloy],[4.67,.08,slate],[5.48,.24,slate]]){
      f.box(c,s*2.85,y,0,5.69,h,.123);
    }
    for(let j=0;j<16;j++){
      const x=(.184+.355*j)*s,d=.105;
      const point=(a,b)=>[x+a,1.71+b,.068];
      const c=j%4===0?alloy:porcelain;
      f.tri(c,point(-d,0),point(0,d),point(d,0));
      f.tri(c,point(-d,0),point(0,-d),point(d,0));
    }
    for(let j=0;j<3;j++)f.box(cmy[j],s*(1+j*1.85),.29,.069,1.63,.059,.036);
    decorative(f);
  }
  let gap=0;
  return (time,dt,guest,ready,processing)=>{
    const d=guest?Z-guest.z-front:Infinity;
    const aligned=ready&&guest&&Math.abs(guest.x-X)<opening+.84&&Math.abs(guest.y-lawn)<3.4;
    const open=processing||aligned&&Math.abs(d)<(gap>.2?6.32:5.48);
    // The geometric minimum also handles a fast entry, a dropped frame,
    // reversing, or reappearing directly on the sill.
    gap=T.MathUtils.clamp(gap+(open?1:-1)*(dt>0?dt*(open?2.36:1.72):1),0,1);
    if(aligned)gap=Math.max(gap,1-smoothstep(Math.abs(d),2.68,5.43));
    for(const [i,s] of sides.entries()){
      leaves[i].position.x=s*5.8*smoothstep(gap,0,1);
      vents[i].rotation.z=s*time*.57;
    }
  };
}


export function colourWorks(park,dynamic){
  const root=group(park,X,lawn,Z,PI);
  root.name='Colour Works';
  address(root,30,root.name,true,23.94,16,{side:-6.34,high:2.76,reach:1.03});
  root.userData.address.driveIn=true;
  shell(root);forecourt(root);
  const doors=entrance(root,dynamic),rack=group(root);
  dynamic.add(rack);
  const bay=visitGroup(rack,'Colour laboratory',factory,0);
  root.userData.windowReady=()=>!!bay.current;
  const start=new T.Vector3(),shot=boothShot(X,lawn,Z);
  let elapsed=0,active=false,armed=true,angle=0,align=0,exit=0,viewYaw=0;
  // The back and both side walls fully enclose the view in these shots.
  // Cull the park beyond them and restore the lens before facing the street.
  let lens,far;
  function restore(){
    if(!lens)return;
    lens.far=far;lens.updateProjectionMatrix();lens=null;
  }
  function stop(){
    restore();
    if(active&&elapsed<timing.end)silence();
    active=false;elapsed=0;
    bay.current?.pose(0,0);
  }
  return {
    approach:{x:X,z:Z,size:15},
    unlock,
    indoorLight(p){
      if(Math.abs(p.x-X)>11.8||Math.abs(p.y-lawn)>5.4||p.z>Z+7.7)return 0;
      return smoothstep(p.z-Z,-8.6,-5.18);
    },
    update(time,dt,visitor,guest,mode){
      const d=Math.hypot(Math.max(0,Math.abs(visitor.x-X)-11.9),Math.max(0,Math.abs(visitor.z-Z)-front),visitor.y-lawn-1);
      if(active||mode!=='toy'&&d<26)bay.prepare(active||d<9);
      else if(mode==='toy'||d>32)bay.release();
      doors(time,dt,guest,!!bay.current,active);
      rack.visible=!!bay.current&&d<27;
      if(rack.visible)bay.current.idle(time,dt,visitor);
    },
    get active(){return active;},
    get framing(){return active?pulse(elapsed,.13,.84,1.91,2.23):0;},
    get rise(){return active?lift(elapsed):0;},
    // Stow on arrival, then reopen as the turntable lowers after the mist clears.
    get roofStow(){return active?pulse(elapsed,1.09,1.63,9.57,10.24):0;},
    get viewYaw(){return viewYaw;},
    direct(camera){
      if(!active)return;
      if(lens&&lens!==camera)restore();
      if(elapsed>1.52&&elapsed<10.49){
        if(!lens){lens=camera;far=camera.far;}
        camera.far=Math.min(far,27);
      }else restore();
      shot(camera,elapsed);
    },
    cameraReach(p,az){
      if(Math.abs(p.x-X)>opening||Math.abs(p.y-lawn)>3.4)return Infinity;
      const z=p.z-Z;
      if(z< -front||z>front)return Infinity;
      if(az>0&&z> -1.9)return lerp(8.7,6.49,smoothstep(z,-1.9,-.13))/az;
      if(az<0&&z<4.25)return (4.42-z)/-az;
      return Infinity;
    },
    reset(){stop();armed=true;},
    // A vehicle or mode change can interrupt the lift in mid-spin.
    // Return the physical car and shadow to the apron before handing off.
    unload(car,shadow,yaw){
      if(active){
        yaw=exit;
        car.position.set(X,lawn,Z);
        car.rotation.set(0,-yaw,0,'YXZ');
        shadow.position.copy(car.position).y+=.044;
        shadow.rotation.set(-PI/2,-yaw,0,'YXZ');
      }
      stop();armed=true;
      return yaw;
    },
    enter(p,previousZ,yaw,rover){
      if(p.z<Z-front-1.7)armed=true;
      const trigger=Z-front+1.56;
      if(!armed||active||previousZ>=trigger||p.z<trigger||Math.abs(p.x-X)>opening)return;
      armed=false;active=true;elapsed=0;start.copy(p);angle=viewYaw=yaw;
      align=Math.round(yaw/PI)*PI;
      exit=cos(align)<0?align+PI:align;
      bay.prepare(true).select(rover.nextColour,rover.skin);
    },
    advance(dt,p,rover){
      const prev=elapsed;
      elapsed+=dt;
      const t=elapsed;
      const k=(smoothstep(t,-.24,1.22)-smoothstep(0,-.24,1.22))/(1-smoothstep(0,-.24,1.22));
      p.x=lerp(start.x,X,k);p.z=lerp(start.z,Z,k);
      const axis=lerp(angle,align,smoothstep(t,0,.98));
      const inspection=cos(align)<0?align:align-PI;
      viewYaw=lerp(lerp(angle,inspection,smoothstep(t,0,1.22)),exit,smoothstep(t,timing.out,timing.end-.47));
      const spin=(tau+exit-align)*smoothstep(t,6.93,9.84);
      bay.current.pose(t,-spin);
      score(prev,t);
      if(prev<timing.paint&&t>=timing.paint)rover.respray();
      if(t>=timing.end)stop();
      return axis+spin;
    }
  };
}
