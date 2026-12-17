// The upper salon. Distances are in metres from the lift, looking down -Z.
// The upholstered stalls, balcony and plaster ribs use the same sections
// for their sill, the cove underneath it and the illuminated rolled edge.
import * as T from '../vendor/three.module.min.js';
import {Figure,oval,group,finish,drum,hose,lampGlow,floorShade} from './scenics.js?v=54';
import {localMaterial} from './rooms.js?v=38';
import {mobile} from './mobile.js?v=43.6';

const {PI,sin,cos,pow,abs,sqrt}=Math, tau=PI*2,sides=[-1,1];
import {Joinery,fabric} from './palace-mouldings.js';
const cream=0xffebca,amber=0xd69457,honey=0xffce90,silk=0xc32c4d;
export const ceiling=13.8,screen=-21.5,frontRow=-12.51;
const rise=.235,lip=1.61,pitch=2.77;
const camber=x=>.020*(x*x-lip*lip);
// The camera boom must stop in front of the upholstered arm, the back
// or a spectator. The car and the centre of the aisle remain fully open.
export function stallWall(x,y,z){
  if(x>1.42&&Math.hypot(x-1.93,z+14.706)<.63&&y<1.52)return true;
  x=abs(x);
  if(x<lip-.17)return false;
  const d=z+camber(x)-frontRow;
  for(let j=0;j<4;j++){
    const v=d-pitch*j;
    if(abs(v)>1.52)continue;
    const h=y-.06-rise*j;
    if(h<.99)return true;
    if(x>1.69&&v>.45&&h<1.44+.096*j)return true;
    if(x>1.93&&h<2.31+.31*j)return true;
  }
  return false;
}
export function stallFloor(x,z){
  if(x<lip-.12)return 0;
  const i=Math.floor((z+camber(x)-frontRow+pitch/2+.11)/pitch);
  return i>=0&&i<4?.06+i*rise:0;
}
function weave(root){
  const c=document.createElement('canvas');
  c.width=mobile?256:512;c.height=c.width*4;
  const ctx=c.getContext('2d');ctx.scale(c.width/512,c.width/512);
  const g=ctx.createLinearGradient(0,0,512,0);
  for(const [x,v] of [[0,'#311c2d'],[.12,'#672439'],[.19,'#83223a'],[.5,'#a73550'],[.81,'#83223a'],[.88,'#672439'],[1,'#311c2d']])g.addColorStop(x,v);
  ctx.fillStyle=g;ctx.fillRect(0,0,512,2048);
  for(let i=0;i<=8;i++){
    const l=ctx.createRadialGradient(256,i*256,0,256,i*256,163);
    l.addColorStop(0,'rgba(255,178,108,.13)');l.addColorStop(1,'rgba(255,138,90,0)');
    ctx.fillStyle=l;ctx.fillRect(0,i*256-165,512,330);
  }
  for(let s of sides){
    ctx.save();ctx.translate(256,0);ctx.scale(s,1);
    for(const [x,w,v] of [[156,58,'#5c2235'],[162,3,'#d9a87b'],[168,1,'#d9a87b'],[202,2,'#d9a87b'],[209,4,'#d9a87b']]){
      ctx.fillStyle=v;ctx.fillRect(x,0,w,2048);
    }
    for(let j=0;j<=64;j++)for(let i=0;i<3;i++){
      ctx.strokeStyle=i===2?'#d29565':'#9f5651';ctx.lineWidth=1.8;
      ctx.beginPath();ctx.arc(185,j*32+11-i*5,13,PI,2*PI);ctx.stroke();
    }
    ctx.restore();
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  const rug=new T.Mesh(new T.PlaneGeometry(3.21,12.89),new T.MeshBasicMaterial({map}));
  rug.rotation.x=-PI/2;rug.position.set(0,.009,-1.54-12.89/2);rug.userData.visitPanel=true;root.add(rug);
}
function shells(root){
  const room=new Figure(root);
  room.box(0x321728,0,-.15,-12.27,24,.3,21.46);
  room.box(0x162239,0,ceiling+.12,-12.27,24,.24,21.46);
  room.box(0x2a1727,0,ceiling/2,-23,24,ceiling,.18);
  room.box(0x202438,0,(ceiling+3.37)/2,-1.54,3.18,ceiling-3.37,.18);
  for(const s of sides){
    room.box(0x102034,s*11.94,ceiling/2,-12,.22,ceiling,22.7);
    room.box(0x193544,s*6.85,ceiling/2,-1.54,10.55,ceiling,.18);
  }
  drum(room,0x703334,0,.011,frontRow,.81,.009,.81,32);
  drum(room,honey,0,.02,frontRow,.77,.011,.77,32);
  drum(room,0x193946,0,.031,frontRow,.742,.008,.742,32);
  oval(room,cream,0,.045,frontRow+.115,.292,.009,.206);
  for(const i of [-1.5,-.5,.5,1.5])oval(room,cream,i*.218,.045,frontRow-.229+.06*i*i,.083,.009,.117);
  room.finish();
  weave(root);
}
// A radiating plaster shell cast in three steps. The arch expands in plan
// and section, carrying the balcony coves all the way round the picture.
function stage(root){
  const arch=new Joinery(),f=new Figure(root),lamps=new Figure(root);
  f.box(0x1d101d,0,3.93,screen-.14,12.52,7.2,.23);
  f.box(0x3c0f23,0,9.1,screen-.47,17.8,4.43,.26);
  for(const s of sides){
    f.box(amber,s*5.46,3.93,screen-.01,.033,6.18,.059);
    f.box(amber,0,3.93+s*3.102,screen-.01,10.948,.032,.059);
  }
  const crown=(a,w,d)=>{
    const x=(7.12+w)*sin(a),h=(3.38+1.28*w)*cos(a);
    return [x,5.46+h,screen+d,.84+.16*cos(a)];
  };
  cartouche(root,crown);
  // A rounded velvet cyclorama continues behind the jambs and returns
  // towards the side boxes. Only the crests catch the light from the shell.
  arch.grid(100,5,(u,v,i,j)=>{
    const a=PI*(u-.5),crease=cos(tau*i/4);
    return [11.76*sin(a),.01+13.79*v,-18.89-3.62*cos(a)+.21*crease,
      [0x1a1727,0x773044,0x8c3c51,0x733041,0x51223e,0x182537][j],
      (.25+.59*pow(.5+.5*crease,1.4))*(1-.33*cos(a))];
  });
  for(const s of sides)arch.grid(10,5,(u,v,i,j)=>{
    const a=cos(PI*i*.5);
    return [s*(5.41+u*1.95),.59+7.2*v,screen+.1+.069*a,
      [0x461229,0x761b33,0x991f3c,0x931e3b,0x70132c,0x3b0f23][j],.63+.35*a];
  });
  const profile=[
    [-.22,.1,0x381729],[-.22,1.32,0x531d2e],[-.19,1.39,amber],[-.11,1.41,honey],[-.06,1.35,0x80412b],
    [0,1.49,0xfffaf0],[.06,1.57,cream],[.25,1.7,0xe4ac82],[.36,1.73,0x8d4c40],
    [.39,1.76,0x702b30],[.43,1.80,0xffd090],[.49,1.82,0x955242],
    [.53,2.02,0xffedd0],[.72,2.18,0xf4c8a0],[.86,2.2,0xa76655],[.9,2.17,0x582637],
    [1.0,2.28,0xe7aa73],[1.07,2.36,cream],[1.18,2.36,0xb2654f],[1.22,2.25,0x502737]];
  const contour=(u,w,d)=>crown(PI*(u-.5),w,d);
  arch.sweep(44,profile,contour);
  // Fluted skylight over the proscenium, different depths along each rib.
  arch.grid(80,3,(u,v,i,j)=>{
    const a=PI*(u-.5),end=1.13+.44*pow(Math.max(0,cos(a)),.64);
    return [...crown(a,1.12+end*v,2.17-v*.98+(i%2)*.29).slice(0,3),
      [0xe1a067,0xf7c48a,0xc18360,0x674046][j],i%2?.99:.44];
  });
  for(const s of sides){
    arch.sweep(3,profile,(v,w,d)=>[s*(7.12+w),.5+4.96*v,screen+d,.39+.45*v]);
    // Pleats are gathered into narrow cuffs, then spread out along the stage.
    const fold=(u,v)=>{
      const pinch=v<.33?pow(1-v/.33,1.64):pow((v-.33)/.67,1.7);
      const angle=u*5*tau+.46*sin(v*PI),roll=cos(angle);
      const x=6.21-.78*pinch+(.98+1.49*pinch)*u;
      return [x*s,.53+v*8.27,screen+.6+(.08+.116*pinch)*roll+.28*sin(PI*u)+.17*sin(v*PI),
        silk,(.15+.92*pow(.5+.5*roll,1.43))*(.49+.71*sin(v*PI))];
    };
    arch.grid(30,12,fold);

    const tie=[0,.28,.5,.72,1].map(t=>[s*(6.19+1.09*t),3.34-.138*sin(PI*t),screen+1.01+.32*sin(PI*t)]);
    hose(f,[amber],.083,tie,10);
    for(let j=0;j<2;j++){
      const x=(6.37-.21*j)*s,y=2.19+.35*j;
      f.rod(honey,[x,y,screen+1.21],[s*6.51,3.27,screen+1.13],.024);
      drum(f,amber,x,y-.32,screen+1.21,.137,.37,.061,9);
      oval(f,honey,x,y+.056,screen+1.21,.097,.12,.097,8,5);
    }
    // Three rising opal flutes recessed into the side jambs.
    for(let j=0;j<3;j++){
      const x=s*(7.51+.216*j),y=2.04-.19*j,h=2.49+.42*j;
      drum(f,0x82482f,x,.53,screen+2.33,.115,y-.47,.089,9);
      drum(lamps,0xffdfa6,x,y,screen+2.33,.067,h,.067,8);
      drum(f,amber,x,y+h,screen+2.33,.094,.22,.041,9);
    }
  }
  // Layered scallops, darker between each horizontal fold and under the lip.
  for(const [x,w,y,a] of [[-4.61,5.3,7.78,-.7],[4.61,5.3,7.78,.7],[0,6.51,8.07,0]]){
    const valance=(u,v)=>{
      const t=sin(PI*u),roll=cos(tau*3.75*v);
      return [x+w*(u-.5),y+a*(.5-u)+1.18*v-(.45+.43*(1-v))*t,
        screen+.92+.19*t+.101*roll*t+.21*(x===0),silk,(.45+.38*roll)*(.26+.94*t)];
    };
    arch.grid(14,18,valance);
    arch.grid(14,2,(u,v)=>{const [x,y,z]=valance(u,0);return [x,y-.087*v,z+.012,honey,.49+.44*v]});
  }
  // Broad elliptical forestage with a shadow gap below the toe light.
  arch.sweep(32,[[0,.01,0x231723],[0,.2,0x612339],[.1,.27,0x9a5a40],[.14,.3,honey],
    [.14,.34,0x241c28],[.02,.42,0x48232c],[.14,.47,0xffce84],[.2,.53,cream],[.2,.62,0x9a674c],[.13,.66,0x633136],[-3,.66,0x492134]],
    (u,a,y)=>[10.14*sin((u-.5)*PI),y,screen+a+2.97*cos((u-.5)*PI)]);
  // The carpet meets a bowed apron at the feet of the usher. A quiet
  // pool of reflected footlight falls across the parquet, brightest on axis.
  arch.sweep(36,[[-.13,.014,0x48222e],[-.105,.014,0x8a5342],[-.069,.014,0xd59762],
    [-.02,.014,0x673749],[.05,.014,0x412334],[.3,.014,0x653043],
    [1.5,.014,0x773649],[2.78,.014,0x4a2433],[2.87,.014,0xb8774c],[2.91,.014,0x683440],
    [3.43,.014,0x9e4f50],[4.3,.014,0xae614e]],
    (u,d,h)=>{
      const x=(u-.5)*18,bend=cos((u-.5)*PI);
      return [x,h,-16.495+2.13*bend-d,.31+.65*bend];
    });
  arch.finish(root,'Plaster shell and silk swags');finish(f,lamps);
}


// Double horseshoe swept from the stage to the projection booth. The
// underside rises towards the front to expose the ceiling cove at cat level.
function balcony(root,usher){
  const shell=new Joinery(),glass=new Joinery(),glow=[];
  for(const s of sides){
    for(const h of [5.2,9.12]){
      const upper=h>7;
      const lip=(u,r,y)=>{
        const a=u*PI*.5, curve=sin(PI*u);
        return [s*((9.58+r)*cos(a)-.81*pow(sin(PI*u*2),2)*pow(1-u,2)),
          h+y+.68*curve*curve-.43*cos(PI*u),-20.56+(16.62+r)*sin(a),.75+.23*curve];
      };
      const style=[
        [4,-1.37,0x151c2c],[1.38,-1.17,0x30384a],[.84,-1.01,0x784240],[.46,-.8,0xdf9c6f],
        [.38,-.71,0xffdd9f],[.31,-.58,0xfff3d0],[.22,-.52,0x855043],[0,-.46,0x422435],
        [-.16,-.37,0xe4a062],[-.21,-.32,0xffdd94],[-.21,-.27,0xad6542],[-.15,-.23,0x692839],
        [-.12,-.18,0x5f1931],[-.09,.15,0xac3550],[-.1,.47,0xae4559],[-.11,.53,0x5d2030],
        [-.16,.56,0xfac687],[-.16,.619,0xf1b475],[-.06,.65,0x541d2c],[.17,.76,0xcd4a51],[.31,.66,0x551620],
        [.31,.03,0x3a1624],[4,.03,0x2d1829]];
      shell.sweep(28,style,lip);
      for(let j=0;j<6;j++){
        const u=(j+.5)/6;
        const shape=(a,t,d)=>{
          const [x,y,z]=lip(u+a*.033*t,-.19-d,.35*t-.07);
          return [x,y,z,amber];
        };
        shell.grid(10,1,(k,t,i,j)=>{
          const a=2*k-1,[x,y,z]=shape(a,t,.062*(i%2));
          return [x,y+.21*t*(1-a*a),z,i%2?honey:amber,j===0?.46:.84];
        });
        if(upper||j!==0)continue;
        const [px,py,pz]=lip(u+.048,1.05,.03);
        usher(root,px,py,pz,-s*1.76,false);
      }
    }
    // Intaglio light wells with a silvered scalloped back and a milky lens.
    for(let j=0;j<4;j++){
      const z=-18.18+4.74*j;
      for(let row=0;row<3;row++){
        const y=[.28,5.71,9.72][row]+.13*j;
        const top=row?3.83:4.87;
        shell.grid(9,5,(u,v,i,k)=>{
          const x=(u-.5)*4.68;
          return [(11.79-.31*cos(PI*(u-.5)))*s,y+top*v,z+x,
            [0x162033,0x254356,0x4a7279,0x4d7577,0x1c3345,0x0d2032][k],
            .31+.69*sin(PI*u)];
        });
        for(let i=0;i<3;i++){
          glass.grid(10,3,(u,v,k,n)=>{
            const a=(u-.5)*1.96,r=(.39+.82*v)*(1+.29*i);
            return [(11.14-.079*sin(PI*u)-.07*(k%2)-.09*i)*s,y+1.04+.39*i+.93*r*cos(a),
              z+r*sin(a),[0xffb462,0xfff5c9,0xffdf9c,0xffb578][n],k%2?1:.68];
          });
        }
        shell.sweep(10,[[-.142,0,0x693844],[-.11,.057,honey],[.14,.21,amber],[.25,.3,honey],[.33,.3,0x563037]],
          (u,h,r)=>[(11.09-(.25+r)*sin(PI*u))*s,y+1.12+h,z+(.19+r)*cos(PI*u)]);
        glow.push([s*10.59,y+1.78,z,.56]);
      }
    }
  }
  // The innermost elliptical recess carries a broad opaline pendant.
  const ell=(u,r,y)=>[r*sin(tau*u),y,-11.08+r*.919*cos(tau*u),.82+.17*cos(2*tau*u)];
  shell.sweep(48,[[11.37,11.87,0x0c1728],[9.32,11.44,0x3f3446],[8.83,11.38,amber],[8.54,11.46,cream],[8.53,11.59,0x83463a],
    [8.38,11.78,0x152639],[7.97,12.01,0x203f4d],[6.02,12.36,0x2e5662],[5.89,12.37,amber],[5.79,12.37,0x172d41],[2.32,12.84,0x173043],[.32,12.97,0x0b1224]],ell);
  glass.sweep(40,[[.01,12.91,0x312137],[.18,12.86,amber],[.23,11.86,honey],[1.77,11.53,0x794950],
    [2.27,11.45,honey],[2.49,11.33,0xfff6d6],[2.45,11.11,0xffdb9b],[2.36,11,0x75433c],
    [2.14,10.94,honey],[2,10.73,cream],[1.78,10.61,0xffc077],[1.52,10.55,0x67393e],[1.48,10.45,honey],
    [1.39,10.31,0xfff7d4],[1.19,10.21,0xffcd7f],[1.07,10.176,0x925248],[.37,10.084,0x753040],[.241,9.957,amber],[.003,9.904,0x752a38]],ell);
  shell.finish(root,'Horseshoe balconies');glass.finish(root,'Fanned opaline shades');lampGlow(root,glow);
}

// Each row sweeps towards the screen. One continuous low tub seat cradles
// four animals with individual pads, end scrolls and a recessed brass plate.
export function stall(j,i){
  const s=i<4?-1:1,x=3.04+2.25*(i%4);
  return {x:s*x,z:frontRow+j*pitch-camber(x)-.075,y:.39+rise*j};
}
function stalls(root){
  const tier=new Joinery(),light=new Joinery(),rims=[],labels=[];
  for(const s of sides)for(let j=0;j<4;j++){
    const z=frontRow+j*pitch,y=.06+rise*j;
    const local=(x,h,v)=>[s*x,y+h,z+v-camber(x)];
    tier.sweep(10,[[-1.385,-y,0x221429],[-1.385,0,0x371e31],[-1.12,0,0x583140],[.63,0,0x542235],
      [1.05,0,0x2c1522],[1.385,0,0x191527],[1.385,-y,0x211729]],(u,v,h)=>local(lip+9.87*u,h,v));
    tier.grid(1,1,(u,v)=>[...local(lip,-y*v,2.77*(u-.5)),v?0x1b1524:0x583041]);
    const curve=(u,r,h)=>{
      const a=PI*(1.5-u),x=1.907+r*cos(a);
      return [...local(x,h,1.105*sin(a)),.64+.31*sin(PI*u)];
    };
    const side=[
      [.27,-y+.001,0x24152a],[.29,-y*.82,0x402332],[.29,-y*.77,0x472638],
      [.29,.014,0x511c32],[.29,.406,0x843445],[.32,.55,0x8b4251],[.36,.575,0x542237],[.37,.604,honey],[.37,.633,0x9c603e],
      [.35,.663,0x482333],[.35,.718,0xae3f51],[.30,.766,0xe46565],[.22,.795,0xc9565c],[.035,.792,0xae344a],[0,.69,0x4c1e33],[0,.32,0x431828]];
    // The flat jamb at each end meets the back cushion or the floor.
    tier.sweep(18,side,curve);
    for(const e of sides)tier.grid(1,2,(u,v)=>[...local(1.907+.115*u,-y+.77*v+y*v,1.104*e),v?0x78253b:0x301830]);
    for(let k=0;k<4;k++){
      const x=3.04+2.25*k;
      const seat=(u,d,h)=>{
        const a=u*tau,r=1+d;
        const ease=t=>Math.sign(t)*pow(abs(t),.5);
        return [...local(x+1.118*r*ease(sin(a)),h,1.18*r*ease(cos(a))-.061),.76+.22*sin(a)];
      };
      tier.sweep(12,[[-.23,.002,0x191122],[-.18,.088,0x5f263b],[-.06,.094,0x381625],[.003,.163,0x9e334b],
        [0,.262,0xa24053],[-.036,.303,0xcb5362],[-.094,.33,0x972941],[-.999,.33,0x5d1e2f]],seat);
      // Lean the back away from the ears. Low projecting outer shoulders
      // become visible from the aisle, with a seam around each headrest.
      const back=(u,v,d)=>{
        const t=u*2-1;
        const h=.21+(.976+.096*j-.196*pow(abs(t),3))*v;
        return [...local(x+t*1.115,h,1.018+.10*v-.17*t*t+d),.66+.26*cos(t*1.8)];
      };
      tier.sweep(8,[[.02,-.076,0x411731],[.42,-.058,0x8e213e],[.85,-.013,0xb8314e],
        [.96,.015,0xd65564],[1,.082,0xe5796e],[.991,.157,0xbf4955],[.94,.206,0x95374b],[.91,.213,0xf3ae76],
        [.89,.214,0x743142],[.45,.204,0x823044],[.12,.19,0x42182b],[-.14,.149,0x2e1729]],back);
      for(const u of [0,1])tier.grid(1,2,(t,v)=>[...back(u,v,t*.25-.053).slice(0,3),v?0x9a2c45:0x30162d]);
    }
    // An inset letter and a hooded reading light mark each row.
    light.sweep(24,[[.001,1.606,0x361827],[.149,1.606,0x4b2031],[.158,1.606,honey],[.173,1.612,0xc88352],[.185,1.632,0x55232f],[.185,1.714,0x421725]],
      (u,r,x)=>local(x,.326+r*sin(tau*u),.46+r*cos(tau*u)));
    labels.push({j,s,z,y});
    light.sweep(10,[[.10,.006,0x5a3341],[.087,.06,0xe8a158],[.05,.074,honey],[.017,.075,cream],[-.03,.05,0xffdfa8],[-.047,.02,0x371829]],
      (u,h,r)=>local(1.663-(.045+r)*sin(PI*u),.492+h,-.44+(.129+r)*cos(PI*u)));
    rims.push([1.523*s,y+.479,z-.44,.117]);
  }
  tier.finish(root,'Velvet baignoires');light.finish(root,'Aisle lights');lampGlow(root,rims);
  const c=document.createElement('canvas');c.width=512;c.height=128;
  const ctx=c.getContext('2d');ctx.fillStyle='#4b2031';ctx.fillRect(0,0,512,128);
  ctx.font='bold 110px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#ffd497';
  const p=[],uv=[],ix=[];
  for(const {j,s,z,y} of labels){
    if(s<0)ctx.fillText('ABCD'[j],j*128+64,68);
    const k=p.length/3;
    for(const v of [0,1])for(const u of [0,1]){
      p.push(s*1.599,y+.326+(v-.5)*.205,z+.46+s*(u-.5)*.205);
      uv.push((j+u)/4,v);
    }
    ix.push(k,k+1,k+2,k+2,k+1,k+3);
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  const plates=new T.Mesh(g,new T.MeshBasicMaterial({map}));plates.userData.visitPanel=true;root.add(plates);
  for(let j=0;j<4;j++)floorShade(root,.401+rise*j,Array.from({length:8},(_,i)=>{
    const {x,z}=stall(j,i);return [x,z,.77,.84,.56];
  }));
}
export function* salon(root,usher){
  shells(root);yield;
  stage(root);yield;
  balcony(root,usher);yield;
  stalls(root);
  const cue=showToSeat(root,usher);
  const silk=localMaterial(fabric.clone());
  for(const m of root.children)if(m.material===fabric)m.material=silk;
  let last=0,gain=1;
  return (t,active)=>{
    cue(t,active);
    gain=T.MathUtils.damp(gain,active?.42:1,4,t-last);last=t;
    silk.color.setScalar(gain);
  };
}


// Hand-set Deco capitals for the curved porcelain frieze. Draw at source
// resolution, then distribute equal strips of the enamel over the arch.
function cartouche(root,crown){
  const c=document.createElement('canvas');c.width=1024;c.height=128;
  const ctx=c.getContext('2d'),ramp=ctx.createLinearGradient(0,0,0,128);
  for(const [y,c] of [[0,'#112638'],[.23,'#224956'],[.65,'#173642'],[1,'#0a202e']])ramp.addColorStop(y,c);
  ctx.fillStyle=ramp;ctx.fillRect(0,0,1024,128);
  ctx.fillStyle='#fcd08e';for(const y of [3,122])ctx.fillRect(0,y,1024,3);
  const paths=[
    'M6 91V5H31a27 27 0 0 1 0 54H6',
    'M2 91L35 6L68 91M16 62H54',
    'M5 3V89H57',
    'M2 91L35 6L68 91M16 62H54',
    'M68 18C46 -11 3 5 3 47C3 89 45 106 68 77',
    'M56 5H5V89H56M5 47H44'
  ];
  ctx.lineWidth=8;ctx.strokeStyle='#fff1c6';ctx.lineJoin='round';
  paths.forEach((p,i)=>{
    ctx.save();ctx.translate([225,312,423,514,626,744][i],17);ctx.stroke(new Path2D(p));ctx.restore();
  });
  for(const s of sides){
    ctx.save();ctx.translate(s<0?0:1024,64);ctx.scale(-s,1);
    ctx.fillStyle='#dfae79';
    for(const j of [-1,0,1])ctx.fillRect(14,15*j-2,145-36*abs(j),4);
    ctx.beginPath();ctx.moveTo(146,0);ctx.lineTo(169,-14);ctx.lineTo(195,0);ctx.lineTo(169,14);ctx.closePath();ctx.fill();
    ctx.restore();
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const p=[],uv=[],ix=[];
  for(let i=0;i<=22;i++){
    const u=i/22,k=i*2;
    for(const v of [0,1]){p.push(...crown((u-.5)*1.14,.448+.822*v,2.496).slice(0,3));uv.push(u,v)}
    if(i)ix.push(k-2,k,k-1,k-1,k,k+1);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  const name=new T.Mesh(g,new T.MeshBasicMaterial({map}));name.userData.visitPanel=true;root.add(name);
}

// The usher raises a small torch to light the last open place. Cone and
// handle are one optical system, the cue on the rug disappears at showtime.
function showToSeat(root,usher){
  const guide=usher(root,1.93,0,-14.706,-.17);
  guide.name='Front row usher';guide.scale.setScalar(.78);
  const wing=guide.children.find(o=>o.name==='Flipper');
  const light=group(wing,0,-.663,-.058),f=new Figure(light),l=new Figure(light);
  for(const [d,r,r2,h,c] of [[-.156,.065,.065,.21,0x233343],[-.123,.067,.067,.031,amber],[.054,.066,.122,.13,amber],[.183,.124,.124,.045,0x37232a]]){
    f.rod(c,[0,0,d],[0,0,d+h],r,r2,10);
  }
  l.rod(0xffe9b2,[0,0,.228],[0,0,.25],.099,.099,10);
  finish(f,l);lampGlow(light,[[0,0,.257,.127]]);
  floorShade(root,.025,[[1.93,-14.7,.54,.39,.7]]);
  const point=new T.Vector3(),aim=new T.Vector3(),q=new T.Quaternion();
  const beam=new T.CylinderGeometry(.344,.09,1,16,1,true);beam.rotateX(PI/2);beam.translate(0,0,.5);
  const material=localMaterial(new T.MeshBasicMaterial({color:0xffd882,transparent:true,opacity:.12,blending:T.AdditiveBlending,depthWrite:false}));
  const pool=new T.Mesh(new T.CircleGeometry(1,24),material);
  pool.rotation.x=-PI/2;pool.scale.set(.34,.56,1);pool.position.set(0,.062,frontRow);root.add(pool);
  const ray=new T.Mesh(beam,material);
  ray.visible=pool.visible=false;light.add(ray);
  let last=0,fade=1;
  return (t,active)=>{
    fade=T.MathUtils.damp(fade,active?0:1,4,t-last);last=t;
    wing.rotation.z=-.39-fade*(1.31+.053*sin(2.07*t));
    light.getWorldPosition(point);
    pool.position.set(.17*sin(1.97*t),.062,frontRow+.09*cos(1.4*t));
    root.localToWorld(aim.copy(pool.position));
    const dist=aim.distanceTo(point);
    wing.getWorldQuaternion(q).invert();
    light.quaternion.setFromUnitVectors(forward,aim.sub(point).normalize().applyQuaternion(q));
    ray.position.z=.248;ray.scale.z=dist/guide.scale.x-.25;
    material.opacity=.114*fade;
    ray.visible=pool.visible=fade>.01;
  };
}
const forward=new T.Vector3(0,0,1);
