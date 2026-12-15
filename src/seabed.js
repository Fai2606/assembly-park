import {Figure} from './menagerie.js?v=43.6';
import {group,sin,cos,tau,sides} from './scenics.js?v=42.5';
import {fan} from './thalassa.js?v=42.5';

// A handful of landmarks along the dives. Coordinates here and in the
// corresponding contact volumes are relative to each local patch of sand.
const iron=0x354951,oxide=0x9f6442,oak=0x785040,teak=0xad7351,rope=0xd2a975;
const patina=0x528178,gold=0xd59953,coral=0xe96752,kelp=0x387866;
const rod=(f,c,x,z,y,h,r,t=r,n=9)=>f.rod(c,[x,y,z],[x,y+h,z],r,t,n);
const strip=(f,c,a,b,d,e)=>{f.tri(c,a,b,d);f.tri(c,a,d,e);};
function cable(f,col,r,points,n=5){
  for(let j=1;j<points.length;j++)f.rod(col,points[j-1],points[j],r,r,n);
}
function hoop(f,col,x,y,z,r,w,squash=1,turn=0){
  let last;
  for(let j=0;j<=14;j++){
    const a=tau*j/14,u=squash*r*sin(a);
    const p=[x+u*cos(turn),y+r*cos(a),z+u*sin(turn)];
    if(j)f.rod(col,last,p,w,w,5);
    last=p;
  }
}
function jar(parent,x,y,z,h,tilt,c){
  const g=group(parent,x,y,z,x*.69+z),f=new Figure(g);
  g.scale.setScalar(h);g.rotation.z=tilt;
  for(const [a,b,r,t,tint] of [[0,.12,.14,.18,c],[.12,.52,.13,.33,c],[.52,.62,.33,.334,iron],
    [.62,.74,.334,.26,c],[.74,.766,.26,.24,iron],[.766,.81,.24,.124,c],[.81,.94,.124,.11,c],
    [.94,1,.16,.17,oxide],[1,1.005,.116,.11,iron]]){
    rod(f,tint,0,0,a,b-a,r,t,10);
  }
  for(const s of sides)cable(f,c,.038,[[.11*s,.92,0],[.23*s,.93,0],[.33*s,.85,0],[.29*s,.68,0]]);
  f.finish();
}
function cargo(root){
  for(const [x,z,h,a] of [[0,0,4.3,.18],[-2,1.2,3.44,-.31],[3,.81,4.4,-1.45],[1.4,1.9,2.1,.28]])
    jar(root,x,a< -1?.59:-.29,z,h,a,x<0?0x708677:0xc07c56);
}
function mooring(f){
  // The upper shaft leans over the eye and the flukes are buried at
  // different depths. Each successive chain link turns through 90 degrees.
  f.rod(iron,[0,.4,0],[-2.11,7.54,0],.49,.31,8);
  f.rod(oxide,[-4.37,5.43,0],[.92,6.92,0],.39,.33);
  hoop(f,iron,-2.27,8.15,0,.74,.19);
  for(const s of sides){
    cable(f,iron,.35,[[0,.45,0],[s*1.98,.75+s*.48,0],[3.21*s,1.88+s*.69,0],[3.64*s,3+.86*s,0]],7);
    f.form(iron,3.43*s,2.69+s*.86,0,[[-.31,1.45,.64],[.42,1.15,.51],[1.49,.1,.09,0,s*.4]],.21);
  }
  for(let i=0;i<13;i++){
    const v=i/12;
    hoop(f,i%4?iron:oxide,-2.14+v*6.8,8.68-12.81*v+4.41*v*v,-.38-3*v,.62,.106,i%2?.74:.43,i%2?.25:1.86);
  }
}
function hull(f){
  // Unequal ribs, buckled strakes and the stump of a signal mast.
  const frame=(x,s,v)=>[x,-.67+(6.52+x*x*.019)*v,
    s*(5.36-x*x*.024)*(1-(1-v)**2)-.95*v];
  for(let i=0;i<14;i++){
    const x=-12.67+1.94*i;
    for(const s of sides){
      const stop=s>0&&i>4&&i<10?.32+.16*cos(3*i):.91+.09*sin(i*13+s);
      const p=[0,.32,.63,1].map(v=>frame(x,s,v*stop));
      cable(f,oak,.27,p,6);
      f.rod(iron,p[2],p[3],.234,.29,6);
    }
  }
  for(const s of sides)for(let j=0;j<8;j++){
    const p=(i,v)=>frame(-13.45+i*1.69,s,(j+v)/8);
    for(let i=0;i<16;i++){
      if((i>4&&i<10&&s>0&&j>1)||(j>4&&sin(i*3.9+j+s)>.62))continue;
      strip(f,j===6?patina:j%2?teak:oak,p(i,0),p(i+1,0),p(i+1,.92),p(i,.92));
    }
  }
  for(let j=0;j<11;j++){
    const x=-10+2*j;
    f.rod(oak,[x,2.86,-3.7],[x,2.86,.16+2.51*sin(j)],.21);
  }
  const stem=[-2,0,-1],top=[1,17.84,-3];
  f.rod(teak,stem,top,.61,.25,9);
  f.rod(oak,[-6.97,12.67,-2.2],[7.72,10.07,-2.45],.31,.167);
  for(const h of [.22,.25,.6,.64,.76,.94]){
    const p=t=>[-2+3*t,17.84*t,-1-2*t];
    f.rod(iron,p(h),p(h+.016),.65-.35*h,.65-.35*h,9);
  }
  cable(f,rope,.069,[[-12.23,7,-1.89],[-6,10.26,-2.11],top,[6.83,9.55,-1.77],[12,5.58,-.85]]);
  cable(f,rope,.058,[[7.72,10.07,-2.45],[5.2,6.34,.23],[5,1.67,6.43]]);
  for(let j=0;j<14;j++){
    const sail=(k,t)=>[.21+k*.496+1.16*t,11.38-k*.088-(4.6+.44*sin(k*19)-.074*k)*t,-2.35+1.46*sin(t*2.7)+.21*sin(1.35*k)];
    for(let i=0;i<4;i++){
      if((j===4||j===11)&&i>=2||j===9&&i===3)continue;
      strip(f,j%4<2?0xc0b392:0x9b5244,sail(j,i*.25),sail(j+1,i*.25),sail(j+1,i*.25+.25),sail(j,i*.25+.25));
    }
  }
  // Verdigris ship's bell under the remaining end of the yard.
  cable(f,iron,.09,[[-5.61,12.39,-2.24],[-5.61,10.87,-2.24]]);
  rod(f,patina,-5.61,-2.24,9.59,1.44,.97,.48);
  rod(f,gold,-5.61,-2.24,9.4,.22,1.11,.96);
  rod(f,iron,-5.61,-2.24,9.03,.38,.18);
  for(let j=0;j<9;j++)fan(f,-11+j*2.57,.23,3.1*cos(j*1.62),2.81+1.45*sin(j*.74),j%3?kelp:coral,j);
}
function chimneys(f){
  for(let i=0;i<11;i++){
    const x=2.31*(i%4)-3.21,z=(i/4|0)*2.08,h=6.6+4.9*sin(1.78*i);
    rod(f,0x4d6667,x,z,-.8,h,1.89,1.24,6);
    rod(f,0x68817d,x,z,h-.81,1.04,1.34,1.12,6);
    rod(f,0xb09b76,x,z,h+.17,.28,1.21,1.12,6);
    rod(f,iron,x,z,h+.435,.032,.77,.76,6);
    if(i%2===1)fan(f,x-.29,h+.37,z+.56,3.12,0xe3aa51,h);
  }
}
function reef(f,seed){
  for(let k=0;k<9;k++){
    const a=seed+k*2.42,d=k*.94,x=d*cos(a),z=.67*d*sin(a),h=(3.1+.86*cos(k*2.41+seed))*(1-.087*k);
    const c=k%2?0x5c7872:0x7b9182;
    f.form(c,x,-.43,z,[[0,6,4.6],[h*.76,4.38,4.21,.2],[h,3.92,3.13,.51,.52]],.45);
    if(k%3===0){
      for(let j=0;j<5;j++){
        const u=x+1.21*cos(2.4*j),v=z+.84*sin(2.4*j),y=h+.34+1.61*(1+.74*sin(j+seed));
        f.rod(k?0xcc7062:0x9e6a6b,[x,h-.83,z],[u,y,v],.43,.59,7);
        rod(f,0xffbd7e,u,v,y-.035,.16,.6,.54,7);rod(f,0x683e46,u,v,y+.123,.024,.389,.394,7);
      }
    }else if(k%3===1){
      for(let j=0;j<6;j++){
        const u=x+1.64*sin(2.39*j),v=z+1.73*cos(2.39*j),y=h-.48+j*.34,r=.92+.41*cos(j*5.32);
        f.rod(0xa45746,[x,h-.68,z],[u,y,v],.3,r,9);
        rod(f,seed%2?0xf29a73:0xe6a34a,u,v,y,.13,r,r*.86,9);
      }
    }else fan(f,x,h-.54,z,2.42+1.92*cos(k+seed),k%2?coral:0xe6b764,a);
  }
  for(let j=0;j<24;j++){
    const a=j*2.4,r=5.72+1.96*sin(a*7),x=r*cos(a),z=.72*r*sin(a);
    for(let i=-2;i<3;i++){
      const y=1.46+1.21*cos(j+i*2)+.7;
      const p=[x+.51*i,y*.55,z+.36*sin(i)],c=i%2?0x438662:0x79a658;
      f.tri(c,[x,0,z],[x+.41,0,z],p);
      f.tri(c,p,[x+.41,0,z],[p[0]+.15*i+.39,y,p[2]+.76]);
    }
  }
}

// These batches have no continuous animation. Build only when diving in
// the neighbourhood, and release their geometry on leaving it.
export function dressSeabed(site,boundary){
  for(const [x,z,angle,type] of [
    [102,29,-.54,'Signal mast'],[7,30,-.28,'Mooring'],[140,44,.45,'Vents'],
    [39,17,.47,'Cargo'],[-32,43,-.4,'Cargo'],[80,-11,.61,'Cargo'],[109,70,.34,'Cargo'],
    [68,79,.22],[116,55,2],[141,73,1],[82,-52,2.6],[121,-14,1.33],
    [37,34,1.5],[-33,9,-1],[-50,35,.2],[45,-44,-.41],[76,22,2.68],[159,14,2.81],
    [12,85,.6],[43,106,.92],[-48,-19,.43],[65,-73,-.83]
  ]){
    const g=site({x,z},function* (parent){
      const f=new Figure(parent);
      if(type==='Signal mast'){hull(f);yield;cargo(group(parent,6,0,5));}
      else if(type==='Mooring')mooring(f);
      else if(type==='Vents')chimneys(f);
      else if(type==='Cargo')cargo(parent);
      else reef(f,x);
      if(f.xyz.length)f.finish();
      return ()=>{};
    },type||'Coral shelf',type==='Signal mast'?121:83);
    g.rotation.y=angle;
    if(type==='Signal mast'){
      boundary(g,0,1.71,0,25.6,3.42,7.2);
      for(const s of sides)boundary(g,9.49*s,4.25,-.66,5.53,5.1,5.24);
      boundary(g,0,9.58,-2.18,1.87,16,1.39);
      boundary(g,3.63,9.23,-2.17,7.31,4.34,1);
      boundary(g,0,11.38,-2.31,14.36,.49,.52);
      boundary(g,0,4.32,-5.9,14.36,3.4,.67);
    }else if(type==='Vents'){
      for(let i=0;i<11;i++){
        const h=7+4.9*sin(1.78*i);
        boundary(g,2.31*(i%4)-3.21,h/2,(i/4|0)*2.08,2.34,h,2.26);
      }
    }else if(type==='Mooring')boundary(g,-1.05,3.91,0,2.08,8.11,.61);
    else if(!type)boundary(g,0,1.49,0,4,2.98,3.8);
  }
}
