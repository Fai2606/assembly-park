// No. 54. The rotating atlas hangs over the centre of the hall.
import * as T from '../vendor/three.module.min.js';
import {Figure,group,PI,tau,sin,cos,oval,drum,sides} from './scenics.js?v=54';
import {localMaterial} from './rooms.js?v=38';
import {cast,ring} from './foundry.js?v=54';
import {workshop} from './pyramid-art.js';
const {gold,bronze,umber,cream,bulb,pale,teal}=workshop;
export function globe(root){
  // A printed school atlas on a turning spindle, including the two polar ice caps.
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;
  const c=canvas.getContext('2d');
  const sea=c.createLinearGradient(0,0,0,512);
  for(const [k,tint] of [[0,'#98d7ed'],[.41,'#3879b0'],[.63,'#225587'],[1,'#152848']])sea.addColorStop(k,tint);
  c.fillStyle=sea;c.fillRect(0,0,1024,512);
  for(let k=0;k<2;k++){
    const at=k?512:0;
    c.fillStyle='#e6eed9';c.beginPath();c.moveTo(0,at);
    for(let i=0;i<=128;i++)c.lineTo(i*8,at+(k?-1:1)*(32+9*sin(i*.49)+4*sin(i*1.96)));
    c.lineTo(1024,at);c.fill();
  }
  // A cut-paper coastline in degrees. Leave the Nile and the little
  // islands legible at the entrance, with blue register around the gold.
  c.lineJoin='round';
  function land(points){
    c.beginPath();
    for(let j=0;j<points.length;j+=2)c.lineTo((points[j]+180)*1024/360,(90-points[j+1])*512/180);
    c.closePath();c.fillStyle='#e3bc79';c.strokeStyle='#6bb7b5';c.lineWidth=6;c.stroke();c.fill();
    c.strokeStyle='#ffe6b4';c.lineWidth=2;c.stroke();
  }
  land([-17,15,-16,22,-5,35,10,37,12,32,20,30,24,32,33,31,36,24,41,12,51,11,49,5,
    42,-2,40,-12,35,-18,36,-24,27,-34,18,-35,13,-25,11,-16,14,-11,12,-4,8,5,-4,5,-11,7]);
  land([44,-15,50,-12,49,-20,45,-26,43,-22]);
  land([-9,36,-9,44,0,43,-5,49,9,55,17,54,24,60,24,66,17,61,12,56,5,58,7,63,18,69,31,71,
    41,67,36,64,45,67,61,68,69,72,76,67,87,74,104,77,113,73,123,74,132,71,141,72,152,70,
    161,68,173,69,179,66,175,62,165,60,157,51,155,55,158,61,140,58,139,50,132,42,129,35,
    124,40,120,37,123,31,117,23,108,21,106,16,109,11,104,9,100,15,103,2,99,6,98,16,92,22,
    88,22,85,19,80,14,78,8,75,10,71,21,64,25,57,26,49,30,55,24,59,22,57,18,46,13,43,14,
    40,21,35,28,35,35,26,36,27,41,36,41,41,43,32,46,26,42,23,36,20,40,14,45,13,43,
    17,39,14,38,9,44,3,43,0,38]);
  land([129,32,139,38,141,43,145,43,141,36,134,33]);
  land([-8,50,-4,54,-6,58,-2,58,1,53,0,51]);
  land([-11,52,-9,55,-6,54,-7,51]);
  land([112,-22,116,-19,123,-16,128,-14,132,-11,137,-12,140,-17,144,-10,146,-17,153,-25,
    151,-34,146,-39,139,-35,133,-32,125,-33,116,-35,113,-30]);
  land([94,6,101,2,106,-6,114,-8,113,-9,105,-8,98,-1]);
  land([109,1,117,7,119,2,116,-4,111,-3]);
  land([131,-1,143,-3,150,-9,143,-8,136,-4]);
  land([166,-46,174,-39,176,-35,178,-39,174,-43,169,-47]);
  land([-168,66,-159,71,-144,70,-136,67,-116,68,-100,70,-90,67,-84,63,-91,61,-95,56,
    -83,51,-77,54,-79,60,-66,58,-56,51,-63,46,-72,42,-76,35,-81,31,-81,25,-84,29,-91,30,
    -96,28,-97,21,-92,18,-87,21,-88,16,-82,11,-78,9,-81,8,-88,13,-101,17,-107,22,-114,31,
    -112,24,-119,33,-124,41,-124,49,-132,54,-140,59,-148,61,-156,57,-162,55,-158,61]);
  land([-80,9,-74,12,-62,10,-51,4,-49,0,-35,-6,-39,-15,-41,-22,-49,-25,-54,-34,-62,-40,
    -66,-48,-65,-55,-72,-53,-75,-45,-72,-33,-70,-18,-76,-13,-81,-5]);
  land([-71,78,-58,83,-23,82,-15,76,-22,70,-41,60,-49,62,-55,71]);
  land([-86,72,-78,74,-64,66,-66,62,-77,67]);
  land([-85,22,-78,22,-74,20,-80,20]);
  c.strokeStyle='#3e83a7';c.lineWidth=2.75;c.beginPath();
  for(const [x,y] of [[31,31],[30,25],[33,20],[32,16],[33,12],[31,7],[33,1]])c.lineTo((x+180)*1024/360,(90-y)*512/180);
  c.stroke();
  c.fillStyle='#ffebbf5c';
  for(let i=0;i<24;i++)c.fillRect(1024*i/24,0,1.55,512);
  for(let i=0;i<12;i++)c.fillRect(0,512*i/12,1024,i===6?3:1.55);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const atlas=group(root,0,7.153,0);atlas.rotation.z=-.31;
  const earth=new T.Mesh(new T.SphereGeometry(2.143,48,28),localMaterial(new T.MeshPhongMaterial({
    map,shininess:34,specular:0x66594c,emissive:0x0b1831})));
  earth.material.defines={KEEP_GOLD:1};earth.name='Turning atlas';earth.userData.visitPanel=true;atlas.add(earth);
  atlas.name='Atlas gantry globe';
  earth.rotation.y=-2.378;
  const bezel=group(atlas),f=new Figure(bezel);
  ring(f,gold,0,0,-.097,2.38,.18,.194,80);
  ring(f,umber,0,0,.098,2.416,.109,.014,80);
  for(let i=0;i<48;i++){
    const p=r=>[r*sin(tau*i/48),r*cos(tau*i/48),.123];
    f.rod(cream,p(2.422),p(i%3?2.471:2.526),i%3?.009:.016);
  }
  for(const s of sides){
    drum(f,bronze,0,2*s,0,.132,.57*s,.132);
    oval(f,gold,0,2.361*s,0,.231,.15,.231);
  }
  cast(f);
  const orbit=group(root,0,7.153,0);orbit.rotation.x=1.17;
  orbit.name='Dispatch';
  const rings=new Figure(orbit),l=new Figure(orbit);
  ring(rings,teal,0,0,-.057,2.776,.134,.114,80);
  ring(rings,gold,0,0,-.031,3.052,.053,.062,80);

  oval(l,bulb,2.94,0,0,.34);
  oval(rings,pale,-2.943,0,0,.204);
  cast(rings);cast(l,true);
  return t=>{earth.rotation.y=t*.184-2.378;bezel.rotation.y=.73+.38*sin(t*.28);orbit.rotation.z=-t*.478;};
}
