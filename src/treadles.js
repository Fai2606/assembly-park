import {Figure,group,finish,drum,oval,ribbon,coin,light,cream,navy,bronze,red,PI,sin,cos,tau} from './scenics.js?v=42.5';

// Cast-brass foot switch with the menu item or attraction inlaid in enamel.
// The face stays legible from the opposite side of the island.
export function treadle(parent,x,z,kind,tint){
  const g=group(parent,x,0,z),f=new Figure(g),l=new Figure(g);
  g.name='Foot switch · '+kind;
  drum(f,navy,0,.023,0,1.36,.079,1.325,52);
  drum(f,bronze,0,.102,0,1.319,.038,1.266,52);
  ribbon(f,[navy],0,.143,0,1,.22);
  for(let i=0;i<22;i++)oval(l,light,1.14*cos(i*tau/22),.149,1.14*sin(i*tau/22),.039);
  finish(f,l);
  const key=group(g),face=new Figure(key);
  drum(face,tint,0,.091,0,1.032,.167,.961,48);
  ribbon(face,[cream],0,.263,0,.873,.025);
  const dot=(u,v,r,c=cream,h=.27)=>coin(face,c,u,h,v,r,24);
  const stroke=(a,b,c,d,r=.033,col=cream)=>face.rod(col,[a,.269,b],[c,.269,d],r);
  const line=(col,y,r)=>stroke(-r,y,r,y,.061,col);
  if(kind==='BURGER'){
    dot(0,-.062,.519);
    line(tint,.14,.54);line(tint,-.071,.54);
    for(const i of [-1,0,1])dot(.23*i,-.31,.039,tint,.279);
  }else if(kind==='SUNDAE'){
    for(const s of [-1,1])stroke(0,.377,.471*s,.017,.042);
    line(cream,.465,.231);line(cream,.034,.496);
    dot(0,-.16,.273);dot(.29,-.142,.163);dot(-.29,-.142,.163);
    dot(.097,-.481,.104,red);
  }else if(kind==='CITRUS'){
    dot(0,.084,.46);dot(0,.084,.386,tint,.274);
    for(let i=0;i<8;i++)stroke(0,.084,.412*cos(i*PI/4),.084+.412*sin(i*PI/4),.022);
    stroke(0,-.398,.21,-.618,.048);
  }else if(kind==='WHEEL'){
    ribbon(face,[cream],0,.271,-.043,.436,.041);
    for(let i=0;i<8;i++){
      const a=tau*i/8,x=.467*cos(a),v=.467*sin(a)-.043;
      stroke(0,-.043,x,v,.019);dot(x,v,.068);
    }
    for(const s of [-1,1])stroke(0,-.043,.33*s,.566);
  }else if(kind==='COASTER'){
    for(let i=-9;i<9;i++){
      const h=i=>-.041-.316*sin(i*.349);
      stroke(i*.074,h(i),(i+1)*.074,h(i+1));
      if(i%3===0)stroke(i*.074,h(i),i*.074,.497,.018);
    }
    for(const i of [1,3,5])dot(.074*i,-.167-.316*sin(i*.349),.076);
  }else{
    for(let j=0;j<11;j++){
      const p=j*.571,c=cos(p),s=sin(p);
      stroke(.16*c,.16*s,.46*c,.46*s,.025);
      dot(.611*c,.611*s,.055);
    }
  }
  face.finish();
  const flash=group(g),bulbs=new Figure(flash);
  ribbon(bulbs,[0xfff1b1],0,.157,0,.99,.264,64);
  finish(new Figure(flash),bulbs);flash.visible=false;
  return (value,on)=>{
    key.position.y=-.103*value;flash.visible=on;
  };
}
