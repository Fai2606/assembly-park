import * as T from '../vendor/three.module.min.js';
import { lake } from './track.js?v=13';
import { Figure } from './menagerie.js?v=31.4';

export const liner={x:-13,z:-90};
export const nearLiner=(x,z,extra=0)=>
  Math.abs(x-liner.x)<42+extra&&Math.abs(z-liner.z)<12+extra;
const {PI,cos,sin}=Math;
const ink=0x132e44,hull=0x1d4f64,red=0xb82f3d,cream=0xf4e7c3,brass=0xd4a34b,
  rim=0xffdb80,deck=0x93634a,teal=0x359890,sides=[-1,1];
const quad=(f,c,a,b,d,e)=>{f.tri(c,a,b,d);f.tri(c,a,d,e);};

// The two halves of the stranded steamer form a vaulted swim-through.
// The tunnel lining and the outside of the hull meet at the same vertices.
export function steamer(parent){
  const wreck=new T.Group();
  wreck.name='Sunken steamer';
  wreck.position.set(liner.x,lake.floor,liner.z);
  parent.add(wreck);
  const f=new Figure(wreck),lights=new Figure(wreck);
  const circle=(x,y,z,s,r,depth,c)=>f.rod(c,[x,y,z],[x,y,z+depth*s],r,r,16);
  const port=(x,y,z,s,r)=>{
    circle(x,y,z,s,r,.155,brass);
    circle(x,y,z+.154*s,s,r*.79,.056,ink);
    if(Math.cos(x*5+y)>.03)lights.rod(0xffe89c,[x,y,z+.21*s],[x,y,z+.244*s],r*.64,r*.64,14);
  };
  // Paint waterline, rubbing strake and gunwale over a hull narrowing at the bow.
  for(const s of sides){
    const rib=(x,z)=>[[-.4,.64,red],[4.1,.87,red],[4.49,.89,brass],[7.66,1,hull],
      [15.92,1,hull],[16.19,1,rim],[17.24,1,red],[17.7,1,cream]]
      .map(([y,w,c])=>[[x+(17.7-y)*.23*(x>25?-1:x< -26?1:0),y,z*w*s],c]);
    for(const end of [[[-37,3.6],[-26,9],[-8.55,9]],[[8.55,9],[25,9],[33,5],[39,0]]]){
      let prev;
      for(const [x,z] of end){
        const row=rib(x,z);
        if(prev){
          for(let k=1;k<row.length;k++)quad(f,row[k][1],prev[k-1][0],row[k-1][0],row[k][0],prev[k][0]);
          const a=prev.at(-1)[0],b=row.at(-1)[0];
          quad(f,deck,a,b,[b[0],17.7,0],[a[0],17.7,0]);
          for(const h of [18.16,19.17])f.rod(cream,[a[0],h,a[2]],[b[0],h,b[2]],.083);
          const count=Math.ceil((b[0]-a[0])/3.4);
          for(let i=0;i<count;i++){
            const u=a[0]+(b[0]-a[0])*i/count,v=a[2]+(b[2]-a[2])*i/count;
            f.rod(brass,[u,17.68,v],[u,19.21,v],.087);
          }
        }
        prev=row;
      }
    }
    for(const x of [-24,-20,-16,-12,12,16,20,24]){
      port(x,13.39,9*s,s,1.05);
      port(x,9.56,9*s,s,.61);
    }
    // Scalloped red and ivory arch with a brass lip on both mouths.
    for(let j=0;j<20;j++){
      const p=(i,r,z)=>[r*cos(PI*i/20),6+r*sin(PI*i/20),s*z];
      quad(f,hull,p(j,8.55,9),p(j+1,8.55,9),[p(j+1,8.55,9)[0],15.92,s*9],[p(j,8.55,9)[0],15.92,s*9]);
      quad(f,ink,p(j,8.55,0),p(j+1,8.55,0),p(j+1,8.55,9),p(j,8.55,9));
      quad(f,j%2?cream:red,p(j,8.55,9.08),p(j+1,8.55,9.08),p(j+1,9.67,9.08),p(j,9.67,9.08));
      f.rod(brass,p(j,9.68,9.09),p(j+1,9.68,9.09),.126);
      for(const z of [2.5,5.8,9])f.rod(teal,p(j,8.49,z),p(j+1,8.49,z),.159);
      lights.rod(0xffefb4,p(j+.5,9.11,9.08),p(j+.5,9.11,9.26),.139,.16);
    }
    for(const k of sides){
      const x=k*8.55;
      quad(f,ink,[x,0,0],[x,6,0],[x,6,9*s],[x,0,9*s]);
      // Close the taper above the jamb without overlapping the lining.
      f.tri(hull,[x,6,9*s],[x,6,8.44*s],[x,7.66,9*s]);
      f.box(brass,k*9.12,3,s*8.04,1.10,6,2.19);
    }
    // Compass star above the arch.
    circle(0,17.85,8.935*s,s,2.14,.39,brass);
    circle(0,17.85,9.32*s,s,1.91,.1,ink);
    const point=i=>{
      const a=i*PI/8,r=i%2?.56:i%4?1.14:1.76;
      return [r*cos(a),17.85+r*sin(a),9.45*s];
    };
    for(let i=0;i<16;i++)f.tri(i%2?rim:cream,point(i),point(i+1),[0,17.85,9.86*s]);
  }
  // The transom closes against the flared stern.
  const back=y=>-37+(17.7-y)*.23;
  for(const [lo,hi,w,d,tint] of [[-.4,4.1,.64,.87,red],[4.1,4.49,.87,.89,brass],
    [4.49,7.66,.89,1,hull],[7.66,17.7,1,1,hull]]){
    const end=(y,r)=>[back(y),y,r*3.6];
    quad(f,tint,end(lo,-w),end(lo,w),end(hi,d),end(hi,-d));
  }
  for(const [y,h,c] of [[15.92,.27,rim],[16.19,1.05,red],[17.24,.46,cream]]){
    f.box(c,0,y+h/2,0,17.1,h,18);
  }

  for(const [x,y,w,d] of [[-1,17.7,48,12],[1.5,22.4,35,9],[13.2,27.1,11.6,7.6]]){
    f.box(cream,x,y+2.19,0,w,4.38,d);
    f.box(ink,x,y+4.54,0,w+1.27,.32,d+1.26);
    f.box(brass,x,y+4.715,0,w+1.34,.13,d+1.33);
    for(const s of sides){
      const n=Math.floor(w/3.22);
      for(let j=0;j<n;j++){
        const u=x+((j+.5)/n-.5)*w;
        f.box(ink,u,y+2.3,s*(d*.5+.05),2.63,2.71,.126);
        if((j+Math.floor(y))%4===1)lights.box(0xffdc96,u,y+2.3,s*(d*.5+.132),2.28,2.32,.045);
        f.box(teal,u,y+2.28,s*(d*.5+.17),.108,2.56,.062);
      }
      for(let j=-1;j<=1;j++)f.box(ink,x+s*(w/2+.04),y+2.28,j*2.19,.119,2.65,1.72);
    }
  }
  for(const [x,lean] of [[-11,-.49],[1,-.14]]){
    const pt=h=>[x+lean*h,26.6+h,0];
    for(const [y,h,c,r] of [[0,4.5,red,3.09],[4.5,1.01,cream,3.09],[5.51,1.58,red,3.09],
      [7.09,1.17,ink,3.23],[8.26,.19,brass,3.3],[8.45,.055,ink,2.96]])f.rod(c,pt(y),pt(y+h),r,r,24);
  }
  // Listing mast with a broken yard and a few surviving signal flags.
  const mast=h=>[24+h*.224,17.6+h,0];
  f.rod(deck,mast(0),mast(22),.342,.14);
  f.rod(brass,[22,33.15,0],[31.4,33.15,0],.158);
  for(const [start,end] of [[[-26,18.2,0],[-12,29.6,0]],[mast(20),[37,18,0]],[mast(21),[14,31.82,0]]]){
    const at=t=>start.map((a,i)=>a+(end[i]-a)*t-(i===1?3.55*t*(1-t):0));
    for(let i=0;i<11;i++){
      const a=at(i/11),b=at((i+1)/11);
      f.rod(ink,a,b,.052);
      if(i%4!==3)f.tri([red,cream,teal,brass][i%4],a,b,[(a[0]+b[0])/2,(a[1]+b[1])/2-1.57,.45]);
    }
  }
  f.tri(red,mast(21.96),mast(19.08),[21,38.11,1.02]);
  f.rod(brass,[-33.7,5,0],[-38,5,0],1.07,.582,12);
  for(let j=0;j<4;j++){
    const p=(r,b)=>[-37.46+b*.16,5+r*cos(j*PI/2+.31)-b*sin(j*PI/2+.31),r*sin(j*PI/2+.31)+b*cos(j*PI/2+.31)];
    quad(f,brass,p(.47,-.4),p(3.43,-.96),p(4.55,.73),p(1.46,.87));
  }
  f.finish();
  const lamps=lights.finish().children.at(-1);
  lamps.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  lamps.userData.pavement=true;
  return wreck;
}
