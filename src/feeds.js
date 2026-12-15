import * as T from '../vendor/three.module.min.js';
import { pointAt, trackLength, jump, treeSpiral } from './track.js?v=13';
import { mobile } from './mobile.js?v=43.6';

const {sin,cos,PI}=Math;
const red='#f54e50',gold='#ffd454',white='#fff2cf',aqua='#55ddd3',navy='#18344e';

// A small illustrated projection of the real track. Cache the rails and
// sleepers once, then plot the live cars over them at the CRT refresh rate.
function linework(project,start,end,spacing){
  const rails=new Path2D(),lamps=new Path2D();
  let connected=false;
  for(let d=start;d<=end;d+=spacing){
    const p=pointAt(d);
    if(p.y<0||d>jump.start&&d<jump.end){connected=false;continue;}
    const [x,y]=project(p);
    if(connected)rails.lineTo(x,y);else rails.moveTo(x,y);
    connected=true;
    lamps.rect(x-1,y-1,2,2);
  }
  return {rails,lamps,start,end,project};
}

export function displayFeed(channel,surface){
  const canvas=document.createElement('canvas');
  canvas.width=mobile?240:384;canvas.height=canvas.width*9/16;
  const c=canvas.getContext('2d',{alpha:false});
  c.scale(canvas.width/384,canvas.height/216);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=false;map.minFilter=T.LinearFilter;
  const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
  function oval(color,x,y,r,h=r){
    c.beginPath();c.ellipse(x,y,r,h,0,0,2*PI);c.fillStyle=color;c.fill();
  }
  function line(color,w,x,y,u,v){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=color;c.stroke();
  }
  function skyline(night,horizon){
    const sky=c.createLinearGradient(0,0,0,horizon);
    sky.addColorStop(0,'#589fd6');sky.addColorStop(1,'#ffebc9');
    rect(sky,0,0,384,216);
    c.globalAlpha=night;
    rect('#112241',0,0,384,216);
    for(let i=0;i<52;i++)rect(white,i*73%384,i*43%110,1.3,1.4);
    oval(white,305,36,13);oval('#112241',310,32,12);
    c.globalAlpha=1;
    for(let i=0;i<25;i++){
      const x=i*16-5,y=horizon-16-(i*31+channel*17)%47;
      rect(i%2?'#42708c':'#376080',x,y,16,horizon-y);
      rect('#224364',x+11,y,5,horizon-y);
      rect('#a4b6b8',x,y,16,2);
      for(let j=y+5;j<horizon;j+=6){
        rect(j%4&&night>.42?'#f6cb7a':'#82aabc',x+2,j,7,2.5);
      }
    }
    rect('#458c71',0,horizon,384,216-horizon);
    for(let i=0;i<25;i++)oval(i%2?'#357461':'#256258',i*16,horizon,11,4+i%7);
  }
  function canopy(x,y,k){
    line('#813931',k*22,x,y,x,y+87*k);
    for(let i=-2;i<=2;i++){
      const u=x+i*k*16,v=y+Math.abs(i)*7*k;
      line('#904035',k*8,x,y+38*k,u,v);
      oval('#225e50',u,v,k*21,k*22);
      oval(i%2?'#35926c':'#61ac66',u,v-7*k,k*21,k*17);
      for(let j=0;j<4;j++)oval(j%2?gold:red,u+k*(j*7-10),v+k*9*sin(i*3+j*2),2.3*k);
    }
  }
  function wheel(x,y,r){
    for(const s of [-1,1])line('#246382',r*.07,x,y,x+s*.44*r,y+1.2*r);
    for(const k of [1,.9,.21]){
      c.beginPath();c.arc(x,y,k*r,0,2*PI);
      c.strokeStyle=k===1?red:white;c.lineWidth=k===1?3:1.4;c.stroke();
    }
    for(let i=0;i<16;i++){
      const a=i*PI/8-surface.wheel,u=x+r*cos(a),v=y+r*sin(a);
      line(gold,1,x,y,u,v);
      const paint=[red,'#3b89df','#fb9db6',aqua][i%4];
      const w=r*.086;
      oval(paint,u,v,w,w*.69);
      rect(white,u-w,v,w*2,w*.86);
      rect(paint,u-w*.84,v+w*.66,w*1.68,w*.42);
    }
    oval(gold,x,y,r*.084);
  }
  const route=channel===0?linework(p=>[84+p.x*1.54,138+p.z*.62-p.y*.85],0,trackLength,4)
    :channel===2?linework(p=>[193+(p.x-137)*3.58,196+(p.z+12)*.56-p.y*1.53],treeSpiral.start,treeSpiral.end,1.8):null;
  function update(){
    const night=surface.lights.sky.night.value,time=surface.time;
    skyline(night,channel===0?94:182);
    if(channel===0){
      oval('#e4b27e',195,144,74,30);
      oval('#36bfce',195,144,65,25);
      for(let i=0;i<14;i++)rect('#83e0db',144+i*7,144+14*sin(time+i*13),8,1.2);
      canopy(295,68,.74);
      wheel(61,150,38);
      for(let i=0;i<3;i++){
        const x=225+i*46;
        rect(white,x,179,36,19);
        for(let j=0;j<7;j++)line(j%2?white:red,6,x+18,159,x+j*6,180);
        rect(navy,x+13,183,11,15);
      }
    }else if(channel===1){
      wheel(187,99,86);
    }else{
      canopy(193,48,1.73);
      const x=186+136*cos(.78+time*PI/90),y=39+8*sin(time*.14);
      rect(navy,x-9,y+9,19,6);
      oval(white,x,y,35,12);oval('#365f9c',x,y+5,32,6);
      rect(red,x-34,y,67,3);rect(gold,x-33,y-3,66,3);
    }
    c.globalAlpha=night*.44;
    rect('#071942',0,0,384,216);
    c.globalAlpha=1;
    if(route){
      const {rails,lamps,start,end,project}=route;
      c.lineWidth=channel===0?4:7;c.strokeStyle=navy;c.stroke(rails);
      c.lineWidth-=2;c.strokeStyle=red;c.stroke(rails);
      c.fillStyle=white;c.fill(lamps);
      for(let i=2;i>=0;i--){
        const d=surface.distance-3.67*i,p=pointAt(d);
        if(p.y<0||d<start||d>end)continue;
        const [x,y]=project(p),r=channel===0?3:6;
        oval(navy,x,y,r+1.6);oval(i?gold:aqua,x,y,r);
      }
    }
    map.needsUpdate=true;
  }
  update();
  return {map,update};
}
