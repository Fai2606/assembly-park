import {footprint,planetWorks,deck,recess} from './planet-works.js?v=54';
import {visitGroup} from './rooms.js?v=38';
import {eclipseHall} from './eclipse.js';
import * as T from '../vendor/three.module.min.js';
import { Figure } from './scenics.js?v=54';

const {PI,sin,cos}=Math;
const deep=0x14293d,slate=0x244657,teal=0x30706e,frost=0xd8e8db,pearl=0xfff4d4,
  honey=0xffbb49,aqua=0x61efdc;
const soft=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x0b1b21,emissiveIntensity:.45});
soft.defines={KEEP_GOLD:1};soft.userData.afterDark=.66;
const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
function part(parent,x=0,y=0,z=0){
  const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
}
function bake(f,material=soft,solid=false){
  const m=f.finish().children.at(-1);
  m.material=material;m.userData.airborne=!solid;
}
function hoop(f,c,r,y,d=.03){
  const pt=i=>[r*sin(i*PI/24),y,r*cos(i*PI/24)];
  for(let i=0;i<48;i++)f.rod(c,pt(i),pt(i+1),d,d,5);
}
const poppy=0xc33635,ruby=0x79283c,brass=0xca8651,cream=0xffefcf,ink=0x112639;
function airlock(parent){
  const portal=part(parent),f=new Figure(portal),l=new Figure(portal),leaves=[];
  portal.name='Planet Works • airlock';
  portal.userData.movingDoor=true;
  for(const s of [-1,1]){
    const leaf=part(portal),m=new Figure(leaf);
    leaf.position.z=20.97;leaves.push({leaf,s});
    m.box(deep,s*1.043,2.17,0,2.096,4.36,.195);
    for(const side of [-1,1]){
      m.block(teal,s*1.035,2.18,side*.099,1.91,4.15,.098,.07);
      for(let j=0;j<6;j++)m.box(0x25585b,s*(.27+j*.302),2.18,side*.156,.11,3.84,.023);
      m.box(brass,s*.049,2.18,side*.144,.089,4.28,.072);
      for(const y of [.25,4.07])m.box(brass,s*1.03,y,side*.158,1.92,.088,.08);
      // The sun disc is split at its meridian, so nothing protrudes through a moving leaf.
      const at=(a,r,h)=>[s*r*cos(a),2.21+r*sin(a),side*h];
      for(let i=0;i<24;i++){
        const a=(i-12)*PI/24,b=a+PI/24;
        m.tri(poppy,[0,2.21,side*.208],at(a,.68,.21),at(b,.68,.21));
        m.rod(cream,at(a,.729,.218),at(b,.729,.218),.04);
        if(i%2)m.rod(brass,at(a,.86,.21),at(a,1.65,.21),.061,.12,6);
      }
      m.rod(brass,[s*.214,2.21,.219*side],[s*.214,2.21,.302*side],.141,.12,12);
    }
    bake(m);
    f.box(teal,s*2.029,2.14,16.19,.072,4.29,9.21);
    f.box(ruby,s*1.98,.54,16.19,.139,1.04,9.21);
    for(const y of [.19,1.06,3.41])f.box(brass,s*1.93,y,16.19,.157,.088,9.21);
    for(let i=0;i<5;i++){
      const z=11.79+i*2.18;
      f.box(cream,s*1.912,1.41,z,.212,2.78,.174);
      f.rod(cream,[s*1.91,2.78,z],[s*1.09,4.08,z],.136);
      f.box(cream,s*.55,4.08,z,1.12,.19,.161);
      l.box(0xffdb98,s*1.787,1.91,z,.075,.923,.115);
      if(i===4)continue;
      for(let j=0;j<3;j++){
        const x=s*(1.41+j*.173),y=4.14-j*.26;
        f.rod(j===0?poppy:brass,[x,y,z],[x,y,z+2.18],.076);
        f.rod(deep,[x,y,z-.06],[x,y,z+.06],.099);
        if(i===3)f.rod(deep,[x,y,z+2.12],[x,y,z+2.24],.099);
      }
    }
  }
  f.box(ink,0,4.269,16.19,4.04,.11,9.21);
  f.box(0x305557,0,.056,16.19,4.12,.038,9.48);
  for(let i=0;i<11;i++){
    const z=12.2+i*.81;
    for(let j=-2;j<=2;j++)f.box((i+j)%2?cream:deep,j*.737,.091,z,.731,.028,.797);
    l.box(i%2?0xffbd74:pearl,0,4.179,z,1.06,.072,.186);
  }
  bake(f);bake(l,lit);
  let aperture=0;
  parent.userData.lift.gate={blocks(x,z,r){
    const d=Math.abs(x-parent.position.x);
    return d<2.23&&Math.abs(z-parent.position.z-20.97)<r+.29&&d+r>aperture*2.15;
  }};
  return (guest,dt)=>{
    const open=guest&&guest.y<parent.position.y+4.39&&Math.abs(guest.x-parent.position.x)<3.43&&Math.abs(guest.z-parent.position.z-20.97)<5.32;
    aperture=dt?T.MathUtils.clamp(aperture+dt*(open?2.95:-1.72),0,1):Number(!!open);
    for(const {leaf,s} of leaves)leaf.position.x=2.15*s*aperture;
  };
}

// The lift replaces the aft console. Its well is open all the way through
// the ceiling, with the same sill at both landings.
function liftTheatre(room,parent,order,factory){
  const front=-4.56,z=-6.65;
  // Recess the complete lift. Both landings, the camera stops and the
  // upper stage use the same origin, leaving the workshop centred.
  const shaft=part(room,0,0,-recess),sillZ=parent.position.z-recess;
  const walls=new Figure(shaft),trim=new Figure(shaft);
  // One continuous lining keeps the marker stripes in the same positions
  // and colours as the theatre replaces the workshop around the car.
  const well=part(shaft),lining=new Figure(well);
  well.name='Observatory shaft';
  for(const s of [-1,1]){
    walls.box(deep,s*5.65,deck-.22,-6.905,7.20,.44,4.69);
    lining.box(0x223e50,s*2.1,(deck+6.44)/2,-6.95,.2,deck+6.44,4.78);
    for(const v of [-8.91,-4.66]){
      lining.box(frost,s*1.91,(deck+6.44)/2,v,.15,deck+6.44,.19);
      lining.box(aqua,s*1.91,(deck+6.44)/2,v+.106,.076,deck+6.44,.036);
    }
    for(let i=0;i<20;i++)lining.box(i%5?aqua:honey,s*1.985,.4+i*.87,-6.61,.05,.069,2.92);
  }
  bake(lining,lit,true);well.traverse(o=>o.layers.enable(3));
  walls.box(deep,0,deck-.22,2.345+recess*.5,18.5,.44,13.81+recess);
  walls.box(deep,0,(deck+6.46)/2,-9.27,4.358,deck+6.46,.17);
  // The animated upward sign belongs to the lower hall. Retain the
  // upper landing's return arrows and the two floor guides on each level.
  for(const s of [-1,1])for(let i=0;i<2;i++){
    const h=deck+2.68+.54*i;
    trim.rod(i?honey:aqua,[s*.62,h,-9.154],[0,h-.35,-9.154],.074);
    for(const y of [.09,deck])
      trim.rod(aqua,[s*.52,y+.023,front+.91+i*.43],[0,y+.023,front+.59+i*.43],.04);
  }
  const platform=part(shaft,0,.09,z);
  platform.name='Observatory lift';
  const plate=new Figure(platform),inlay=new Figure(platform);
  plate.box(teal,0,-.14,0,3.96,.28,4.14);
  plate.rod(slate,[0,0,0],[0,.012,0],1.738,1.738,32);
  hoop(inlay,aqua,1.665,.012,.036);hoop(inlay,honey,1.47,.012,.019);
  for(let i=0;i<12;i++){
    const a=i*PI/6;
    inlay.rod(pearl,[1.16*sin(a),.016,1.16*cos(a)],[1.31*sin(a),.016,1.31*cos(a)],.033);
  }
  bake(plate,lit);bake(inlay,lit);
  // Closed between floors. Both render layers share the same car and shutter,
  // but the theatre has its own floor, walls and walking space.
  platform.traverse(o=>o.layers.enable(3));
  // Run the shutter on the car side of the lintel. On both floors its
  // striped face must be the nearest surface during the layer change.
  const closed=4.963;
  const shutter=part(shaft,0,closed,front-.36);
  shutter.name='Observatory shutter';
  const shutterFace=new Figure(shutter);
  shutterFace.box(0x193640,0,5.85,0,4,11.7,.097);
  for(const s of [-1,1]){
    for(let j=0;j<4;j++)shutterFace.box(j===0?0xd7953e:0x225456,s*(.09+j*.27),5.85,-.057,.075,11.69,.02);
  }
  bake(shutterFace,lit);shutter.traverse(o=>o.layers.enable(3));
  bake(walls,soft,true);bake(trim,lit);
  const hall=visitGroup(shaft,'Solar theatre',g=>eclipseHall(g,deck,order));
  const lift=parent.userData.lift={
    x:parent.position.x,z:sillZ+z,centerZ:parent.position.z,
    get floorZ(){return this.inHall?sillZ:this.centerZ;},
    lower:parent.position.y+.09,upper:parent.position.y+deck,
    inHall:false,
    get crewDeck(){return (this.inHall?hall:factory).root;},
    get pads(){return (this.inHall?hall:factory).current?.pads;},
    support(x,z,exact){
      const low=this.inHall?this.upper:this.lower;
      const local=this.inHall?0:.09;
      return low+(this.pads?.support(x-this.x,z-this.floorZ,local,exact)??local)-local;
    },
    weigh(dt,p,grounded){
      const h=this.inHall?this.upper:this.lower;
      return this.pads?.step(dt,p.x-this.x,p.z-this.floorZ,grounded&&Math.abs(p.y-h)<.4);
    },
    setHeight(y){
      const h=platform.position.y=y-parent.position.y;
      const reveal=T.MathUtils.smoothstep(h,deck-1.24,deck-.03);
      // Keep the moving hem at the sill until the door rolls up.
      shutter.position.y=T.MathUtils.lerp(Math.max(closed,h-.004),16.22,reveal);
      this.inHall=h>6.29;
      if(h>1.25)hall.prepare(this.inHall);
      else hall.release();
    },
    lowerWall(px,pz,y){
      // At cat height, a lens may otherwise sit inside a rotating carrier
      // or behind the instrument banks. Keep the rear of the lift sealed.
      const x=Math.abs(px-this.x),z=pz-this.centerZ,w=pz-sillZ,h=y-this.lower;
      if(h<0||h>deck+.8||x>14.4||z>12||z< -14)return false;
      if(w< -4.39&&x<2.53&&(x>1.67||w< -8.87))return true;
      if(x>1.71&&w< -4.072&&w> -9.67&&x<(w> -6.85?4.54:3.22))return true;
      if(h>5.04)return false;
      if(x>11.15||(x>1.67&&z< -11.82)||z>10.24&&x>1.68)return true;
      if(Math.abs(x-8.952)<1.418&&Math.abs(z)<1.621)return true;
      if(Math.hypot(x-8.399,z-7.424)<2.08)return true;
      if(Math.hypot(x<.8?x:x-1.611,z+1.227)<.716)return true;
      if(Math.hypot(x-6.917,z-(px>this.x?-.681:.136))<1.037)return true;
      const dx=x>2.73?x-5.335:x,dz=z-(x>2.73?1.136:.347);
      return Math.hypot(dx,dz)<1.872;
    },
    // A mode change releases the layer. Movement can resume before the next world tick.
    upperClear(x,z){return hall.prepare(true).clear(x-this.x,z-sillZ);},
    upperWall(x,y,z){return hall.prepare(true).wall(x-this.x,y-this.upper,z-sillZ);},
    contains(x,z){return Math.abs(x-parent.position.x)<2&&z>sillZ-9.19&&z<sillZ+front;}
  };
  return (t,dt,cat)=>{
    if(!lift.inHall)return false;
    if(!cat){hall.release();return false;}
    hall.prepare(true).animate(t,dt,cat.x-lift.x,cat.z-sillZ);
    return true;
  };
}

export function flightDeck(parent,dynamic,animations){
  const room=part(parent);room.name='Planet Works';dynamic.add(room);
  footprint(room);
  const order={choice:1,next:0};
  const factory=visitGroup(room,'Planet assembly floor',root=>planetWorks(root,order),0);
  const show=liftTheatre(room,parent,order,factory),gate=airlock(parent);
  animations.push((t,dt,visitor,distance,passenger,cat,guest=cat,mode,step=dt)=>{
    const x=visitor.x-parent.position.x,z=visitor.z-parent.position.z,y=visitor.y-parent.position.y;
    gate(guest,dt);
    if(show(t,step,cat)){
      room.visible=true;
      if(y<deck-.25)factory.prepare();
      else factory.release();
      return;
    }
    room.visible=Math.abs(x)<22&&Math.abs(z)<36&&y<deck+8;
    if(!room.visible){factory.release();return;}
    if(y>deck+1||Math.abs(x)>17||Math.abs(z)>30)return;
    factory.prepare(Math.abs(z)<17)?.run(t,x,z,step);
  });
}
