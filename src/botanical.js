import {prop} from './prop.js';
import * as T from '../vendor/three.module.min.js';
import {Figure,group,drum,oval,floorShade,arch,finish,flush,panel,rail,PI,tau,sin,cos,sides} from './works.js?v=54';
import {parterres,stairStart,tread,riser,terrace,urns,ceiling} from './decks.js?v=45';
import {plantBeds,species} from './flora.js?v=45';
import {arboretum} from './arboretum.js?v=54';
import {mobile} from './mobile.js?v=43.6';

const pine=0x224842,green=0x52806a,sage=0x9eb79a,brass=0xca9550,ochre=0xf6ca73,
  chalk=0xffecd3,plaster=0xffc5ab,rose=0xe79883,ruby=0xbb3831,dark=0x743238,opal=0xfff3d3;

// The inlaid floor has its own contact shadows, so a high bank of
// foliage does not cost a shadow-map pass.
function paving(parent,f,start,end,y){
  const w=end-start;
  const floor=panel(parent,(start+end)/2,y+.009,0,w,32,0,(c,W,H)=>{
    c.scale(W/w,H/32);c.translate(-start,16);
    const pitch=y?1.012:1.22;
    for(let i=0;i<w/pitch;i++)for(let j=-16;j<16;j++){
      c.fillStyle=(i+j)%2?'#2b3e3b':'#fff2d6';
      c.fillRect(start+i*pitch,j*pitch,pitch+.02,pitch+.02);
    }
    const shade=c.createLinearGradient(0,-16,0,16);
    for(const [u,col] of [[0,'#171813ac'],[.21,'#83524222'],[.46,'#ffe48616'],[.8,'#77463519'],[1,'#141c18b0']])
      shade.addColorStop(u,col);
    c.fillStyle=shade;c.fillRect(start,-16,w,32);
    for(const s of sides)for(const z of [14.74,y?1.81:3.38]){
      c.fillStyle='#873c2c';c.fillRect(start,s*z-.076,w,.152);
      c.fillStyle='#ecb868';c.fillRect(start,s*z-.02,w,.04);
    }
    c.fillStyle='#17211a';
    c.shadowColor='#120e08ae';c.shadowOffsetY=H*.008;c.shadowOffsetX=-H*.008;c.shadowBlur=H*.014;
    for(const q of parterres)if(q.x>start&&q.x<end)
      c.fillRect(q.x-q.w/2+.08,q.z-q.d/2+.08,q.w-.16,q.d-.16);
    if(!y)c.fillRect(end,-16,1,32);
  },Math.round((mobile?768:1280)*w/32));
  floor.rotation.x=-PI/2;floor.material.map.anisotropy=4;
  if(y)f.box(pine,start+w/2,y/2,0,w,y,32);
}

// Etched specimens on the recessed cabinet doors, drawn once for each pair.
function study(parent,i){
  const p=panel(parent,0,0,0,3.23,5.13,0,(c,w,h)=>{
    c.scale(w/360,h/570);
    c.fillStyle='#fff1ce';c.fillRect(0,0,360,570);
    c.strokeStyle='#997852';c.lineWidth=1.4;c.strokeRect(8,8,344,554);
    c.fillStyle='#404e39';c.textAlign='center';c.font='15px Georgia';
    c.fillText('PL.    0'+(i+1),180,42);
    c.font='italic 29px Georgia';c.fillText(species[i],180,525);
    const line=(x,y,u,v,a,b,t=1)=>{
      c.beginPath();c.lineWidth=t;c.moveTo(x,y);c.quadraticCurveTo(u,v,a,b);c.stroke();
    };
    c.strokeStyle='#435437';
    line(175,473,136+i*6,319,185,134,4);
    for(let j=0;j<12;j++){
      c.save();
      const d=j%2?1:-1;
      c.translate(162+17*cos(j*.54),448-j*19);c.scale(d,1);c.rotate(-.33-.086*j);
      const l=104+25*sin(i+j),a=14+10*cos(i*3+j*2);
      c.fillStyle=['#6d894a','#49705b','#a1a752'][(j+i)%3];
      c.beginPath();c.moveTo(0,0);c.bezierCurveTo(23,a,l*.68,a,l,0);c.bezierCurveTo(l*.7,-a*2,24,-a*1.5,0,0);
      c.closePath();c.fill();c.lineWidth=1.3;c.stroke();
      c.strokeStyle='#ede2a5';line(0,0,l*.62,-a*.5,l,0,1.2);
      for(let k=0;k<8;k++){
        const u=.12+.09*k,v=a*sin(u*PI);
        for(const s of sides)line(u*l,-v*.25,u*l+10,s*v*.24,(u+.125)*l,s*v*.63-.29*v,.52);
      }
      c.restore();
    }
    for(let j=0;j<3;j++){
      const x=[185,81,278][j],y=[125,223,176][j],r=j?36:63,n=[7,15,12,6,5,8][i];
      line(165,310,x,287,x,y,2.5);
      c.fillStyle=['#dc5743','#fffdf3','#d17878','#ac839d','#e49f42','#b54452'][i];
      for(let k=0;k<n;k++){
        c.save();c.translate(x,y);c.rotate(tau*k/n);
        c.beginPath();c.ellipse(r*.54,0,r*.54,r*2.27/n,0,0,tau);c.lineWidth=.9;c.fill();c.stroke();
        for(let u=-1;u<=1;u++)line(0,0,.42*r,.12*u*r,r*.91,u*r/n,.54);
        c.restore();
      }
      c.save();c.fillStyle=i?'#d79f47':'#432e30';c.beginPath();c.arc(x,y,r*.26,0,tau);c.fill();c.restore();
    }
  },384);
  p.scale.x=-1;
  return p;
}

function* salon(parent,f,l){
  const plates=species.map((_,i)=>study(parent,i));
  for(const s of sides){
    const wall=group(parent,17.5,0,s*15.92,s<0?0:PI),m=new Figure(wall),lit=new Figure(wall);
    m.box(rose,0,6.86,0,35,13.72,.12);
    for(const [y,h,d,c] of [[1.4,2.8,.38,green],[.26,.52,.5,pine],[2.77,.13,.55,brass],
      [2.9,.16,.62,chalk],[10.78,.47,.5,plaster],[11.14,.13,.59,chalk],[12.47,2.4,.38,sage],[13.55,.28,.83,chalk]])
      m.box(c,0,y,d/2,35,h,d);
    for(let j=0;j<6;j++){
      const x=(j-2.5)*5.7;
      m.box(plaster,x,5.91,.12,4.65,5.81,.13);
      for(const [r,c,d] of [[2.26,chalk,.32],[2.09,green,.4],[1.95,brass,.45]]){
        arch(m,[c],x,8.02,d,r,.16,.18);
        for(const k of sides)m.box(c,x+k*(r+.08),5.56,d,.16,4.94,.18);
      }
      const pic=s<0?plates[j]:plates[j].clone();
      wall.add(pic);pic.position.set(x,5.79,.237);
      for(const a of [-1,-.5,0,.5,1])m.rod(chalk,[x,8.34,.35],[x+1.87*sin(a),8.16+1.86*cos(a),.35],.042);
      m.box(pine,x,8.37,.33,3.84,.105,.13);
      for(let k=-3;k<=3;k++)m.box(k%2?chalk:pine,x+k*.68,12.37,.44,.53,1.85,.13);
    }
    for(let j=-3;j<=3;j++){
      const x=j*5.7;
      m.box(plaster,x,5.63,.34,.52,10.19,.56);
      for(let k=-1;k<=1;k++)m.box(chalk,x+.128*k,6,.65,.052,8.64,.057);
      m.box(chalk,x,10.44,.37,.77,.28,.76);
    }
    finish(m,lit);yield;
    for(const [a,y] of [[4.61,5.44],[11.7,7.12]]){
      for(let j=0;j<5;j++){
        const x=7.44+j*5.75,z=a*s;
        drum(f,brass,x,y+.5,z,.037,ceiling-y-.48,.037,8);
        drum(f,pine,x,y+.46,z,.411,.21,.213);
        drum(f,ochre,x,y+.425,z,.44,.064);
        oval(l,opal,x,y,z,.574,.6,.574);
        for(let i=0;i<10;i++){
          const t=tau*i/10;
          const q=b=>[x+.579*cos(t)*cos(b),y+.605*sin(b),z+.579*sin(t)*cos(b)];
          for(let k=-3;k<3;k++)f.rod(brass,q(k*.37),q((k+1)*.37),.011,.011,4);
        }
        oval(f,brass,x,y-.59,z,.091);
      }
    }
    yield;flush(f,l);yield;
  }
  f.box(0xf3bc98,17.5,ceiling-.048,0,35,.071,32);
  for(let j=0;j<6;j++)for(let k=-2;k<=2;k++){
    const x=3.18+j*5.75,z=k*6.16;
    f.box(chalk,x,ceiling-.13,z,5.47,.082,5.86);
    f.box(sage,x,ceiling-.24,z,4.9,.18,5.32);
    l.box(0xffeac9,x,ceiling-.36,z,4.64,.093,5.06);
  }
}

function topiary(f,x,z){
  const y=x<stairStart?0:terrace;
  for(const [a,r,h,q,c] of [[0,.719,.12,.74,pine],[.12,.538,.36,.361,green],[.48,.42,.155,.67,brass],
    [.635,.67,.62,.9,ruby],[1.255,.94,.09,.94,plaster],[1.345,.82,.052,.82,dark],[1.397,.102,2.84,.067,0x6f4531]])
    drum(f,c,x,y+a,z,r,h,q);
  for(const [h,r] of [[2.21,.81],[3.63,1.16]]){
    oval(f,0x346049,x,y+h,z,r*.95,r*.94,r*.95);
    for(let i=0;i<93;i++){
      const a=i*2.39996,s=i/46-1,b=Math.sqrt(1-s*s);
      const u=x+r*b*cos(a),w=z+r*b*sin(a),v=y+h+s*r;
      const c=[0x315f47,0x407453,0x638842,0x8c9d50][Math.floor(1.5+.95*s+.72*sin(7*i)+.43)];
      for(let j=0;j<3;j++){
        const t=a+j*2.09;
        f.tri(c,[u-.1*cos(t),v-.08,w-.1*sin(t)],[u+.17*sin(t),v+.15,w-.17*cos(t)],[u+.064*cos(t),v+.069,w+.085*sin(t)]);
      }
    }
  }
}

function herbarium(parent){
  const wall=group(parent,34.76,0,0,-PI/2),f=new Figure(wall),l=new Figure(wall);
  f.box(green,0,6.9,0,32,13.8,.23);
  for(const s of sides){
    for(let j=0;j<2;j++){
      const x=s*(7.6+j*5);
      f.box(pine,x,5.78,.17,4.41,9.52,.22);
      for(let k=-5;k<=5;k++){
        const u=x+k*.35;
        f.box(sage,u,5.74,.33,.28,8.63,.17);
        f.box(0x769370,u,5.74,.42,.16,8.35,.03);
      }
      for(const h of [1.04,1.48,5.67,10.16,10.54])f.box(chalk,x,h,.41,4.58,.21,.19);
    }
    for(let j=0;j<3;j++){
      const x=(5.11+5*j)*s;
      drum(f,chalk,x,.85,.34,.23,10.86,.194);
      for(const h of [1.1,2.2,10.26,10.86,11.5])drum(f,brass,x,h,.34,.31,.133);
    }
    // A lacquered reading bench faces the flower beds.
    for(let k=0;k<5;k++)f.block(ruby,s*8.61,1.49,1.58+.295*k,4,.145,.281);
    for(let k=0;k<3;k++)f.block(ruby,s*8.61,1.86+.26*k,1.53,4,.225,.14);
    for(const q of sides){
      const x=s*8.61+q*1.67;
      f.rod(pine,[x,.81,2.69],[x,1.5,2.46],.081);drum(f,pine,x,.8,1.66,.084,1.66);
      f.rod(brass,[x,1.92,1.66],[x,1.92,2.7],.067);
      drum(f,brass,x,1.53,2.65,.066,.4);
    }
  }
  for(let i=0;i<27;i++)f.box(i%2?rose:plaster,(i-13)*.34,5.74,.19,.34,9.68,.12);
  for(const [r,c,v] of [[4.59,pine,.42],[4.34,brass,.55],[4.13,chalk,.66]]){
    arch(f,[c],0,7.43,v,r,.25,.18,52);
    for(const s of sides)f.box(c,(r+.125)*s,4.1,v,.25,6.66,.18);
  }
  for(const [h,d,c] of [[11.48,.25,chalk],[11.75,.11,brass],[12.99,.54,plaster],[13.38,.24,chalk]])
    f.box(c,0,h,.22,31.4,d,.56);
  // Brass petals on the station clock indicate how much of the collection
  // is open. Linked to the field, independent of camera and time of day.
  const dial=group(wall,0,7.39,.82);
  for(const [r,z,c] of [[3.38,0,pine],[3.29,.053,ochre],[3.16,.106,ruby],[3.11,.155,chalk]])
    f.rod(c,[0,7.39,.66],[0,7.39,.82+z],r,r,64);
  for(let j=0;j<60;j++){
    const a=j*PI/30,q=r=>[sin(a)*r,7.39+cos(a)*r,1];
    f.rod(j%5?green:dark,q(j%5?2.78:2.58),q(2.98),j%5?.023:.055);
    if(j%5)continue;
    const p=q(1.51);
    oval(f,j%10?rose:ruby,...p,.67,.67,.06);
  }
  const pointer=group(dial,0,0,.28),m=new Figure(pointer);
  m.rod(pine,[0,-.62,0],[0,2.78,0],.12,.042);oval(m,brass,0,0,.11,.24);m.finish();
  f.block(pine,0,2.81,.61,9.01,1.78,.47);
  panel(wall,0,2.81,.85,8.91,1.67,0,(c,w,h)=>{
    c.fillStyle='#24463f';c.fillRect(0,0,w,h);c.strokeStyle='#f3bd73';c.lineWidth=2;c.strokeRect(8,8,w-16,h-16);
    c.textAlign='center';c.fillStyle='#fff2ce';c.font='italic 78px Georgia';c.fillText('Botanical Garden',w/2,h*.72);
  }).scale.x=-1;
  finish(f,l);
  return amount=>pointer.rotation.z=2.17-amount*5.12;
}

export function* botanicalGarden(parent){
  const f=new Figure(parent),l=new Figure(parent);
  paving(parent,f,0,stairStart,0);
  paving(parent,f,stairStart+4*tread,35,terrace);
  for(let j=0;j<4;j++){
    const x=stairStart+j*tread,y=(j+1)*riser;
    f.box(ruby,x+tread/2,y/2,0,tread,y,32);
    f.box(dark,x-.008,y-.131,0,.027,.065,32);
    f.box(0xf17452,x,y-.024,0,.061,.059,32);
    f.rod(brass,[x-.06,y-riser+.034,-15.73],[x-.06,y-riser+.034,15.73],.031);
  }
  for(const [x,z] of urns){
    const unit=prop(parent,'Topiary'),pot=new Figure(unit);
    topiary(pot,x,z);pot.finish();
    floorShade(unit,(x<stairStart?0:terrace)+.024,[[x,z,1.03,.97,.5]]);
  }
  yield;
  yield* salon(parent,f,l);yield;
  const dial=herbarium(parent);yield;
  for(const {x,z,w,d,species:k} of parterres){
    const y=x<stairStart?0:terrace;
    for(const [c,a,h,b] of [[pine,.052,.104,.045],[brass,.109,.019,0],
      [chalk,.137,.037,.035],[0x393523,.146,.027,.259]]){
      f.box(c,x,y+a,z,w-b,h,d-b);
    }
    const u=x-w/2+.21,v=z-Math.sign(z)*(d/2-.47);
    drum(f,brass,u,y+.115,v,.025,.38);
    const plate=group(parent,u-.05,y+.48,v,-PI/2);
    plate.rotation.order='YXZ';plate.rotation.x=-.26;
    const m=new Figure(plate);m.box(brass,0,0,0,1.32,.464,.076);m.finish();
    panel(plate,0,0,.04,1.27,.421,0,(c,W,H)=>{
      c.fillStyle='#1b453a';c.fillRect(0,0,W,H);
      c.fillStyle='#ffe6b9';c.textAlign='center';c.font='italic 36px Georgia';
      c.fillText(species[k],W*.5,H*.65,W*.92);
    },256).scale.x=-1;
  }
  finish(f,l);
  yield;
  const bloom=yield* plantBeds(parent);
  yield;
  const visit=yield* arboretum(parent);
  return (t,x,z)=>{visit(t,x,z);dial(bloom(t,x,z));};
}
