// Streamline street front. Keep the base of the theatre out of the narrow
// service lane. The sun room, projecting crown and marquees step forward
// above the heads of visitors, while the two wings turn back at the corners.
import * as T from '../vendor/three.module.min.js';
import { Figure,drum,oval,finish,lampGlow,floorShade } from './scenics.js?v=54';
import { Joinery,print,gradient,type,rounded,sconce } from './palace-mouldings.js';
const {sin,cos,PI,abs}=Math,tau=2*PI,sides=[-1,1];
const dark=0x172939,teal=0x23545b,green=0x87b5a7,putty=0xf3d2af,cream=0xffeed7,
  bronze=0x995333,brass=0xdf9e62,honey=0xffd893,red=0xac2940,berry=0x7f233a,wine=0x411a2d;
export const boxOffice={x:2.77,z:6.46,r:.766};
const front=5.21,back=-9.71,mid=-2.25,shaftZ=-6.83;
const pane=new T.MeshLambertMaterial({color:0x9ed6de,transparent:true,opacity:.19,side:T.DoubleSide,depthWrite:false});
pane.forceSinglePass=true;
function structure(g){
  const shell=new Figure(g),floor=new Figure(g);
  const rear=back+.25;
  shell.box(putty,0,3.465,back+.125,31.6,6.93,.25);
  for(const s of sides){
    // Protect both right-angle returns from doubled faces. The outer corners
    // are continuous. Inside faces finish just short of the door tracks.
    shell.box(putty,15.685*s,3.465,(front+rear)/2,.23,6.93,front-rear);
    for(const [x,w] of [[4.16,5.64],[15.234,.882]])shell.box(cream,x*s,3.41,5.08,w,6.82,.238);
    for(const [h,y] of [[.775,.3875],[1.971,5.8375]])shell.box(putty,10.886*s,y,5.078,7.835,h,.231);
    const glass=new T.Mesh(new T.PlaneGeometry(7.84,4.17),pane);
    glass.position.set(10.88*s,2.812,5.041);glass.userData.solidGlass=true;glass.userData.streetGlass=true;
    g.add(glass);
    shell.box(0x846048,8.665*s,6.94,mid,14.24,.25,14.88);
    shell.box(0x37414a,7.9575*s,7.52,mid,12.825,.982,12.36);
    shell.box(0x693f39,7.8625*s,9.91,mid,12.635,.192,12.5);
    const edge=shaftZ+s*1.545,end=s>0?front:back;
    shell.box(0x846048,0,6.94,(end+edge)/2,3.098,.25,abs(edge-end));
    // Permanent plinth and roof carry the folding booking windows.
    drum(shell,teal,s*boxOffice.x,.086,boxOffice.z,.766,.485,.766,20);
    drum(shell,teal,s*boxOffice.x,2.512,boxOffice.z,.794,.126,.794,20);
  }
  shell.box(cream,0,4.729,5.078,2.68,4.168,.225);
  shell.box(0x37414a,0,7.52,-.678,3.09,.982,9.209);
  shell.box(0x693f39,0,9.91,-.643,3.09,.192,9.279);
  shell.box(berry,0,4.111,6.052,10.47,1.35,1.77);
  shell.finish();
  floor.box(teal,0,.043,mid,31.59,.086,14.91);
  floor.box(0xc5a681,0,.036,6.389,12.17,.097,2.417);
  floor.finish().children.at(-1).userData.pavement=true;
}
function wings(m){
  const upper=rounded(0,mid,30.9,14.27,2.53,9);
  upper(m,[[.021,6.905,0x884634],[.122,7.07,0x823b32],[.404,7.147,cream],[.43,7.236,brass],[.12,7.329,0x613630],
    [.01,7.39,0x183341],[.01,8.57,0x426777],[.03,8.89,0x729396],[.05,9.18,0x183746],
    [.25,9.22,0x885136],[.38,9.3,cream],[.39,9.65,putty],[.24,9.73,0xb67753],
    [.2,9.84,0x224c57],[.22,9.99,0x477480],[.165,10.03,0x325d65]]);
  rounded(0,mid,27.84,12.22,3.49,9)(m,[[0,10.01,teal],[0,10.33,green],[.12,10.49,cream],[0,10.54,0x315868]]);
  for(const s of sides){
    // Integral stepped parapets. The panes stop before the rounded corners.
    for(const y of [.12,.71,5.05,6.45]){
      const c=y>1?putty:teal;
      m.sweep(1,[[0,y-.09,c],[.047,y-.024,y>1?bronze:dark],[.089,y,brass],[.048,y+.074,cream]],
        (u,d,h)=>[s*(15.8+d),h,back+u*14.92]);
    }
    if(s===1)for(const a of [-1,1])for(let j=0;j<13;j++){
      const x=(j-6)*2.08;
      if(a>0&&abs(x)<5.9)continue;
      m.sweep(1,[[-.115,0,0x714934],[-.061,.124,putty],[.065,.124,cream],[.114,0,0x804834]],(u,b,d)=>[x+b,7.31+1.91*u,mid+a*(7.135+d)]);
    }
    for(const j of [-2,-1,0,1,2]){
      m.sweep(1,[[-.113,0,0x734433],[-.061,.123,putty],[.06,.123,cream],[.114,0,0x824639]],
        (u,b,d)=>[s*(15.45+d),7.316+1.916*u,mid+1.99*j+b]);
    }
    // Tall sunroom glazing and its rolled sill. A band of opaque copper
    // below the transom masks the thickness of the ceiling.
    for(const x of [6.93,8.91,10.89,12.87,14.85]){
      m.sweep(1,[[-.096,0,0x563b35],[-.073,.222,teal],[-.038,.26,brass],[.039,.26,honey],[.074,.223,teal],[.096,0,0x57372b]],
        (u,b,d)=>[s*x+b,.53+4.58*u,5.02+d]);
    }
    for(const [base,hue] of [[.62,teal],[4.89,bronze],[6.51,teal]]){
      m.sweep(1,[[0,-.23,hue],[.12,-.161,hue],[.28,-.086,0xd19557],[.31,0,cream],[.3,.132,putty],[0,.18,hue]],
        (u,r,y)=>[s*(6.5+9.26*u),base+y,5.18+r]);
    }
    m.sweep(1,[[0,0,dark],[.029,.23,teal],[.034,.57,0x356973],[.076,.75,teal],[.04,1.24,dark]],(u,d,y)=>[s*(6.5+9.28*u),5.126+y,5.213+d]);
    for(let i=0;i<4;i++){
      const x=7.92+i*1.98;
      m.sweep(10,[[.126,0,0x583e37],[.128,.035,brass],[.158,.058,cream],[.16,.02,0x80452d]],(u,r,d)=>[s*x+(.851+r)*cos(PI*u),3.983+(.521+r)*sin(PI*u),5.098+d]);
    }
    // Curved flanking pylons give the entrance a proper depth.
    for(const [x,r] of [[6.294,.537],[15.284,.423]]){
      m.sweep(16,[[.17,0,0x213742],[.21,.51,teal],[.21,.73,honey],[.052,.81,0x743f31],[.02,1.04,0xa46553],
        [.02,3.85,0xf7dabe],[.064,4.615,0xe4ad89],[.16,4.72,honey],[.1,5.89,0xd4987a],[.08,7.11,putty],[0,7.361,0x804326]],
        (u,d,y)=>[s*x+(r+d)*cos(u*PI),y,5.199+(r+d)*sin(u*PI),.63+.45*sin(PI*u)]);
    }
  }
  // Wrap the service sides with less elaborate recessed bays.
  for(const s of [-1,0,1])for(let i=0,n=s?4:8;i<n;i++){
    const mid=(i+.5-n/2)*(s?3.57:3.88);
    const pt=(x,y,d)=>s?[s*(15.804+d),y,-2.26+mid+x]:[mid+x,y,back-.004-d];
    m.sweep(1,[[-1.47,0,0x955747],[-1.39,.022,cream],[-1.27,.043,0x895141],[-1.195,.02,0x163545],[0,.039,0x41717c],
      [1.195,.02,0x163545],[1.27,.043,0x91594a],[1.39,.022,cream],[1.47,0,0x9e5a46]],(u,w,d)=>pt(w,.944+3.86*u,d));
    for(let j=-1;j<=1;j++)m.grid(1,1,(u,v)=>[...pt(.601*j+.033*u,1.17+.52*abs(j)+(3.36-abs(j))*v,.086),v?cream:brass]);
  }
}
// Five ivory fins roll into a folded crown. At street level their silhouette
// carries on in the shell behind the raised letters of the cinema.
function crown(m){
  rounded(0,2.04,12.21,7.96,2.36,7)(m,[[0,5.785,dark],[0,7.32,0x703142],[0,10.95,0xc26562],[.09,11.26,0xad5d52],[.01,11.44,0x743640]]);
  for(let j=-3;j<=3;j++){
    const a=abs(j),x=1.481*j,h=15.42-.322*a*a;
    rounded(x,2.35,1.478,7.86-.264*a,.639,5)(m,[[0,7.42,0x713443],[.15,h-2.52,0xcf746a],[.116,h-.42,0xe69575],[.026,h-.09,honey],[-.085,h,0xb76150]]);
  }
  for(const s of sides)for(let j=0;j<3;j++){
    const r=.254,z=6.006-.203*j,y=13.341-j*.916;
    m.sweep(10,[[.19,5.7,0x73333b],[.18,6.82,brass],[.19,7.53,cream],[.18,y-.59,0xffe5b3],[.096,y-.05,honey],[0,y,brass]],
      (u,w,h)=>[s*(3.61+j*.89)+(r+w)*cos(PI*u),h,z+(r+w)*sin(PI*u),.61+.52*sin(PI*u)]);
  }
  m.grid(36,5,(u,v,i,j)=>{
    const a=(u-.5)*2.54,r=1.1+v*(2.78+1.045*cos(a));
    return [r*sin(a),8.51+r*cos(a),6.52+.24*(i%2)+.43*(1-v),
      [0x733443,0xc9795d,0xd19773,0xe9b589,0xce8e71,0x874342][j],i%2?.58:.97];
  });
  for(let j=0;j<6;j++){
    const a=j*PI/3;
    m.sweep(14,[[.002,7.248,cream],[.167,7.253,cream],[.198,7.262,brass],[.219,7.245,bronze]],(u,r,z)=>[.497*sin(a)+r*sin(tau*u),8.49+.497*cos(a)+r*cos(tau*u),z]);
  }
  m.sweep(16,[[.003,7.241,brass],[.104,7.234,honey],[.117,7.211,brass]],(u,r,z)=>[r*sin(u*tau),8.49+r*cos(u*tau),z]);
  m.sweep(36,[[.001,7.156,dark],[.781,7.185,teal],[.841,7.203,honey],[.904,7.212,0xb05f44],[.943,7.263,0x542734],[1.014,7.204,honey],[1.089,7.152,0x784336],[1.18,6.96,0x6c3036]],
    (u,r,z)=>[sin(tau*u)*r,8.49+cos(tau*u)*r,z]);
}
// Back-lit, bevelled channel letters on the curved red canopy.
const marqueeZ=x=>7.938-.019*x*x;
function lettering(m){
  const glyphs=[
    [[[-.4,0],[-.4,.98],...Array.from({length:11},(_,i)=>[.065+.302*sin(i*PI/10),.711+.269*cos(i*PI/10)]),[-.334,.442]]],
    [[[-.443,0],[0,.99],[.443,0]],[[-.293,.347],[.284,.347]]],
    [[[-.331,1],[-.331,.037],[.352,.037]]],
    [[[-.439,0],[0,.992],[.439,0]],[[-.282,.347],[.286,.347]]],
    [Array.from({length:15},(_,i)=>{const t=.681+(tau-1.362)*i/14;return [.474*cos(t),.5+.493*sin(t)]})],
    [[[.37,.969],[-.356,.969],[-.356,.042],[.374,.042]],[[-.34,.51],[.214,.51]]]];
  for(let j=0;j<6;j++){
    const letter=glyphs[j],x0=[-2.814,-1.745,-.662,.362,1.552,2.691][j];
    for(const line of letter){
      const normal=i=>{
        i=Math.max(0,Math.min(i,line.length-2));
        const [x,y]=line[i],[a,b]=line[i+1],d=Math.hypot(a-x,b-y);
        return [(y-b)/d,(a-x)/d];
      };
      const point=(u,w,d,i)=>{
          const [x,y]=line[i],a=normal(i-1),b=normal(i),k=w/(1+a[0]*b[0]+a[1]*b[1]);
          const px=x0+x+(a[0]+b[0])*k;
          return [px,5.39+y*1.035-.028*px*px+(a[1]+b[1])*k,marqueeZ(px)+d+.092];
      };
      m.sweep(line.length-1,[[-.093,.018,0x40152a],[-.085,.17,0x9b4a36],[-.066,.208,honey],[-.052,.219,0xffffe3],[.052,.219,0xffffe3],[.068,.208,honey],[.087,.176,0xaf5f4b],[.092,.018,0x361421]],point);
      for(const i of [0,line.length-1]){
        m.grid(1,1,(u,v)=>[...point(0,(u-.5)*(v?.157:.184),v?.209:.018,i),v?honey:bronze]);
      }
    }
  }
}
function canopy(m){
  const section=[[-2.736,3.291,0x23333c],[-2.1,3.209,0x672133],[-1.629,3.259,0xffdf99],[-1.46,3.22,0xfff8d2],
    [-1.258,3.251,0x995037],[-.47,3.205,0x75223c],[-.215,3.244,0xffedb2],[.074,3.279,0x682232],[.165,3.374,brass],
    [.226,3.523,0xffdeb0],[.204,3.588,0xad4c38],[.118,3.629,0x803546],[.1,3.706,0x471929],[.01,3.753,0xe9b370],
    [.01,4.816,0xeeae6d],[.105,4.909,0x612032],[.152,4.979,0xffcd7d],[.151,5.044,0x7d3134],
    [.069,5.083,0x5d182e],[.068,5.659,0x9e2b43],[.068,6.443,0xb32b43],[.073,6.669,0x681f38],
    [.149,6.746,brass],[.139,6.809,0xffddab],[.058,6.932,0xac573d],[-.485,7.027,berry],[-2.774,7.087,0x753343]];
  // Rounded return onto the door wall. The rising crest is cut to the
  // same curve as the baseline of the letters.
  const profile=(x,d,h)=>[x,h-Math.min(.968,.028*x*x)*T.MathUtils.smoothstep(h,4.85,6.94),marqueeZ(x)+d,1-.01*x*x];
  m.sweep(36,section,(u,d,h)=>profile(11.04*(u-.5),d,h));
  for(const s of sides){
    m.sweep(9,section,(u,d,h)=>{
      const a=PI*.5*u,r=1+Math.max(-1,d);
      const [,y,z]=profile(5.52,0,h);
      return [s*(5.52+r*sin(a)),y,z-1+r*cos(a)+Math.min(d+1,0),.72-.26*u];
    });
    m.sweep(1,section,(u,d,h)=>{
      const [,y,z]=profile(5.52,0,h),r=1+Math.max(-1,d);
      return [s*(5.52+r),y,5.127+u*(z-1+Math.min(d+1,0)-5.127),.39+.07*u];
    });
  }
  lettering(m);
}
export function facade(g){
  structure(g);
  const m=new Joinery();
  wings(m);crown(m);canopy(m);
  const mesh=m.finish(g,'Streamline crown');mesh.userData.airborne=true;
  print(g,1312,132,c=>{
    gradient(c,132,['#d98954','#fff2c8','#fff7d7','#ffeec5','#d58c59']);c.fillRect(0,0,1312,132);
    for(const y of [12,47,120]){c.fillStyle='#c98252';c.fillRect(0,y,1312,1.5);}
    c.letterSpacing='4px';
    type(c,'NOW  PLAYING',656,31,26,331,'#882440','Arial');
    type(c,'GUGU  &  MICKY',656,88,76,786,'#422231');
    for(const s of sides){
      c.save();c.translate(656,66);c.scale(s,1);
      c.fillStyle='#ac5439';
      for(let j=-1;j<=1;j++)c.fillRect(466+28*abs(j),16*j-1,148-29*abs(j),3);
      c.beginPath();c.moveTo(405,0);c.lineTo(429,-18);c.lineTo(454,0);c.lineTo(429,18);c.closePath();c.fill();
      c.restore();
    }
  },[(u,v)=>{const x=(u-.5)*10.83;return [x,3.776+1.029*v,marqueeZ(x)+.031]}],36);
}


export function* portico(root,playbill,usher){
  const rim=new Joinery(),f=new Figure(root),l=new Figure(root),glow=[];
  const staff=[],spans=[];
  // Polished door cheeks and transom. The moving glass slides behind.
  const flute=[[.005,.042,0x653137],[.016,.144,bronze],[.072,.187,honey],[.107,.154,0x573030],
    [.13,.201,teal],[.365,.225,teal],[.421,.231,cream],[.492,.138,brass],[.555,.045,0x9c5d46]];
  rim.sweep(1,flute,(u,b,d)=>[3.718*(u-.5),2.636+b,5.184+d]);
  print(root,512,72,c=>{
    gradient(c,72,['#1a3946','#23575e','#163041']);c.fillRect(0,0,512,72);
    type(c,'C I N E M A',256,39,58,376,'#ffe7b2','Arial');
  },[(u,v)=>[2.861*(u-.5),2.757+.257*v,5.431]]);
  for(const s of sides){
    rim.sweep(1,flute,(u,b,d)=>[s*(1.338+b),.086+2.55*u,5.184+d,.56+.43*u]);
    for(const [y,h,c] of [[.197,.224,dark],[.347,.076,brass],[2.597,.102,bronze]]){
      f.block(c,s*1.622,y,5.276,.569,h,.338,.081);
    }
    rim.sweep(1,[[0,.086,0x774536],[.066,.089,brass],[.147,.09,cream],[.189,.09,bronze],[.217,.09,teal],[1.014,.091,dark],[1.24,.09,teal],[1.344,.09,honey],[1.414,.089,bronze]],
      (u,d,y)=>[s*(1.245+d),y,5.157+u*2.44,.48+.49*u]);
  }
  for(const s of sides){
    // Booking windows are small, working service hatches. The ledge is
    // high enough for a stack of tickets below the cashier's line of sight.
    const x=s*boxOffice.x,z=boxOffice.z;
    const edge=(u,r,h)=>[x+r*sin(u*tau),h,z+r*cos(u*tau),.76+.23*cos(u*tau)];
    rim.sweep(24,[[.792,.092,0x181a28],[.856,.13,0x452936],[.839,.229,brass],[.79,.264,honey],
      [.789,.33,0x143848],[.783,.756,0x2b7679],[.791,.893,0x153749],[.818,.92,honey],[.854,.984,0x7c4429],
      [.897,1.017,brass],[.875,1.067,cream],[.763,1.081,cream],[.537,1.084,0x976053],[.486,.991,wine],[.529,.571,teal]],edge);
    rim.sweep(24,[[.023,2.343,0xffffcf],[.72,2.343,0xffdda3],[.82,2.395,bronze],[.858,2.46,honey],[.842,2.486,0x8a5342],
      [.823,2.56,teal],[.823,2.871,teal],[.887,2.914,brass],[.857,2.97,cream],[.777,3.052,0xa25741],[.453,3.115,0x5b2833],[.361,3.367,bronze]],edge);
    rim.grid(12,2,(u,v)=>[x+.711*sin(PI*(u-.5)),.946+v*1.426,z-.675*cos(PI*(u-.5)),v>.6?teal:dark]);
    for(const a of [-.19,.19]){
      const [p,,q]=edge(a,.745,0);
      drum(f,bronze,p,1.069,q,.069,1.36,.069,9);
      drum(l,0xffdea2,p,1.247,q+.026,.056,.998,.056,8);
      for(const y of [1.184,2.236])drum(f,brass,p,y,q,.098,.062,.107,10);
    }
    spans.push((u,v)=>edge((u-.5)*.367,.837,2.51+v*.371).slice(0,3));
    // Radial grooves are cut into the enamel skirt below the marble ledge.
    for(let j=-4;j<=4;j++){
      rim.grid(1,1,(u,v)=>[...edge(.05*j+u*.004,.797,.37+v*.451).slice(0,3),v?brass:bronze]);
    }
    const g=usher(root,x,.571,z-.03,-s*1.024,false);
    g.scale.setScalar(1.044);staff.push(g);
    // The plinth is solid in the permanent model. The staff stand inside
    // the open service well below the counter.
    for(let k=0;k<3;k++){
      const b=x+s*.164;
      f.box(k%2?red:cream,b,1.092+.029*k,z+.637,.298,.026,.211);
      f.box(brass,b+.088,1.098+.029*k,z+.641,.029,.029,.211);
    }
    oval(f,honey,x-s*.347,1.102,z+.628,.117,.085,.117,10,5);
    drum(f,bronze,x-s*.347,1.165,z+.628,.032,.074,.043,8);
    // Recessed dual bill frames borrow the original artwork of the film.
    const p=s*4.758;
    f.block(0x153445,p,1.732,5.304,2.088,3.083,.203,.11);
    for(const r of [.976,1.016])for(const k of sides){
      f.box(r>1?bronze:honey,p+k*r,1.753,5.427,.045,2.935,.093);
      f.box(r>1?bronze:honey,p,1.757+k*r*1.42,5.431,2*r,.053,.104);
    }
    const poster=print(root,372,529,c=>{
      gradient(c,529,['#512238','#892c42','#421929']);c.fillRect(0,0,372,529);
      c.strokeStyle='#f2b680';c.lineWidth=2;c.strokeRect(13,12,346,502);
      type(c,'S T A R R I N G',186,51,29,266,'#ffdd9b','Arial');
      type(c,s>0?'GUGU':'MICKY',186,458,69,285,'#ffeba9');
    },[(u,v)=>[p+1.878*(u-.5),.399+2.702*v,5.429]]);
    playbill(poster,(c,img)=>{
      c.beginPath();c.ellipse(186,241,157,166,0,0,tau);c.clip();
      if(s>0)c.drawImage(img,606,1,244,229,28,75,318,334);
      else c.drawImage(img,37,324,225,207,28,75,318,334);
    });
    for(const a of [1.597]){
      sconce(rim,s*a,1.422,5.419,.445);
      glow.push([s*a,1.856,5.663,.237]);
    }
    // Glazed sidelights at the shopfront have a soft central scallop.
    for(const k of [0,1,2,3]){
      const xx=s*(7.92+1.98*k);
      rim.grid(12,2,(u,v)=>[xx+1.001*(2*u-1),4.718+.39*v-.316*sin(PI*u),5.288, v?0x922646:honey]);
    }
    // A brass wing reaches out from each letter. Follow the curve.
    for(let j=-1;j<=1;j++){
      rim.sweep(8,[[.101,0,0x6f3440],[.162,.017,brass],[.191,.055,cream],[.141,.08,brass],[.084,.093,0x65283e]],
        (u,d,h)=>{
          const a=s*(3.602+(.95-.158*abs(j))*u);
          return [a,5.92-.028*a*a+.235*j+h,marqueeZ(a)+d];
        });
    }
    for(let k=0;k<3;k++){
      const xx=s*(4.919+.154*k);
      rim.sweep(5,[[.03,0,brass],[.052,.073,honey],[.034,.096,0x8c5039]],(u,w,d)=>[xx+w,5.36+u*(1.044-.16*k),marqueeZ(xx)+.092+d]);
    }
  }
  print(root,464,96,c=>{
    gradient(c,96,['#152f3f','#24545c','#17273a']);c.fillRect(0,0,464,96);
    type(c,'T I C K E T S',232,54,56,391,'#fff1c2');
  },spans,16);
  floorShade(root,.102,sides.map(s=>[s*2.77,6.485,1.061,1.055,.61]));
  floorShade(root,.105,[[0,5.472,4.05,.541,.35]]);
  rim.finish(root,'Booking drums');finish(f,l);lampGlow(root,glow);
  yield;
  return time=>{
    for(let j=0;j<2;j++)staff[j].rotation.y=-sides[j]*(1.024+.14*sin(time*1.32+2.2*j));
  };
}
