import {Figure,cream,sides,cos,sin} from './scenics.js?v=54';

// Positions follow the architecture alone. Shelves and moving displays
// keep their original positions, even in front of a window.
const pair=u=>[-u,u],three=u=>[-u,0,u];
export const roomScale=.9;
const sill=1.98,head=4.62;

// Both the permanent masonry and the streamed wall lining use this cut list.
// Nothing is drawn across a pane, even before the interior is ready.
export function panels(windows,u,y,w,h,draw){
  const a=u-w/2,b=u+w/2,low=y-h/2,high=y+h/2;
  if(!windows?.length)return draw(u,y,w,h);
  const bottom=Math.max(low,windows[0].bottom),top=Math.min(high,windows[0].top);
  if(top<=bottom)return draw(u,y,w,h);
  const span=(x,z,m,n)=>{if(z-x>.001&&n-m>.001)draw((x+z)/2,(m+n)/2,z-x,n-m);};
  let start=a;
  for(const pane of windows){
    const left=pane.u-pane.w/2,right=pane.u+pane.w/2;
    if(right<=a||left>=b)continue;
    span(start,left,low,high);
    span(Math.max(left,a),Math.min(right,b),low,bottom);
    span(Math.max(left,a),Math.min(right,b),top,high);
    start=right;
  }
  span(start,b,low,high);
}
export function byWindow(parent,side,u,r=0){
  return parent.userData.windows?.[side]?.some(p=>Math.abs(p.u-u)<p.w/2+r);
}

// Wall, jamb and glass share the same origin. Keep the glazing in the
// existing shop batches so the toy map never needs a second set of interiors.
export function serviceWalls(plots,colours){
  for(const g of plots){
    const {address}=g.userData,{w,centre}=address,short=address.legacy||address.compact;
    const f=new Figure(g),inks=colours(g),a=g.rotation.y;
    const glazing=g.userData.glazing={panes:[],windows:{},compact:!!address.compact};
    for(const side of [0,...sides]){
      const adjacent=side&&plots.find(b=>{
        if(b===g||a!==b.rotation.y)return false;
        const x=b.position.x-g.position.x,z=b.position.z-g.position.z;
        return Math.abs(x*sin(a)+z*cos(a))<.05&&
          Math.abs(side*(x*cos(a)-z*sin(a))-(w+b.userData.address.w)/2)<.6;
      });
      const partial=adjacent&&!short&&(adjacent.userData.address.legacy||adjacent.userData.address.compact);
      const width=short?(side?6.97:7.98):side?16.51:w>10?15.66:7.66;
      const outer=short?(side?4:3.58):side?(w>10?7.83:3.83):8.37;
      const point=(u,y,d)=>side?[side*(outer+d),y,centre+u]:[u,y,centre-outer-d];
      const depth=short?(side?.24:.22):.2,h=6.79;
      const block=(c,u,y,b,t,d,z)=>{
        f.box(c,...point(u,y,z),side?d:b,t,side?b:d);
      };
      if(adjacent&&!partial){
        block(inks[2],0,h/2,width,h,depth,-depth/2);
        continue;
      }
      const slots=short?pair(side?2.174:2.58):side?three(4.86)
        :w<10?[0]:address.id%2?three(4.84):pair(4.06);
      const windows=glazing.windows[side]=slots.filter(u=>!partial||u< -1).map(u=>({
        u,w:short?1.34:1.76,
        bottom:short?1.72:sill,top:short?4.16:head
      }));
      const holes=short?windows:windows.map(p=>({
        u:p.u*roomScale,w:p.w*roomScale,bottom:.07+p.bottom*roomScale,top:.07+p.top*roomScale
      }));
      panels(holes,0,h/2,width,h,(u,y,b,t)=>block(inks[2],u,y,b,t,depth,-depth/2));
      const span=partial?8.81:width-.14,mid=partial?-3.77:0;
      const [frame,trim,,ink]=inks;
      block(ink,mid,.185,span,.37,.076,.025);
      block(frame,mid,.429,span,.125,.111,.043);
      block(frame,mid,h-.16,span,.237,.127,.05);
      block(cream,mid,h-.327,span,.063,.118,.046);
      for(const s of sides)block(frame,mid+(span/2-.12)*s,h/2,.188,h-.32,.068,.023);
      const inner=short?depth:outer-roomScale*(side?(w>10?8.3:4.02):8.9);
      // Both sides of the glass see the same fine painted bars.
      function bar(u,y,w,h,d){
        const a=point(u-w/2,y-h/2,d),b=point(u+w/2,y-h/2,d);
        const c=point(u+w/2,y+h/2,d),e=point(u-w/2,y+h/2,d);
        f.tri(cream,a,b,c);f.tri(cream,a,c,e);
      }
      for(const {u,w:wide,bottom,top} of holes){
        const y=(top+bottom)/2,t=top-bottom;
        // Inset sash, slim glazing bars, painted reveal and a stone drip sill.
        for(const s of sides){
          block(frame,u+s*(wide/2+.046),y,.151,t+.18,inner+.111,.022-inner/2);
          block(frame,u,y+s*(t/2+.045),wide,.16,inner+.111,.022-inner/2);
          bar(u+s*(wide/2-.046),y,.071,t,-.016);
          bar(u,y+s*(t/2-.052),wide-.06,.068,-.027);
        }
        bar(u,y,.054,t-.15,-.016);
        bar(u,top-t*.316,wide-.15,.058,-.027);
        block(cream,u,bottom-.126,wide+.452,.133,.306,.098);
        block(frame,u,bottom-.221,wide+.276,.067,.195,.069);
        block(cream,u,top+.17,wide+.405,.119,.184,.069);
        block(trim,u,top+.253,wide+.492,.059,.235,.096);
        // A single planted sill on the longer elevations. Keep foliage
        // below the sightline, including when the cat stands at the wall.
        if(holes.length===3&&Math.abs(u)<.35){
          block(frame,u,bottom-.23,wide+.138,.282,.31,.321);
          block(cream,u,bottom-.109,wide+.208,.061,.379,.338);
          for(let j=-3;j<=3;j++){
            const x=u+wide*j/7.7,y=bottom+.044+.067*cos(j*2.44);
            for(const s of sides){
              const a=point(x,bottom-.104,.347),b=point(x+.237*s,y+.024,.23);
              const tip=point(x+.174*s,y+.047,.62),leaf=point(x+.078*s,y+.112,.41);
              f.tri(j%2?0x367951:0x296548,a,tip,leaf);
              f.tri(s<0?0x61a355:0x488c49,a,leaf,b);
            }
            const c=j%3?0xd73539:0xffb095;
            const petals=Array.from({length:6},(_,i)=>point(x+.113*cos(i*1.047),y+.127+.107*sin(i*1.047),.49));
            for(let i=0;i<6;i++)f.tri(c,petals[i],petals[(i+1)%6],point(x,y+.127,.561));
          }
        }
        const pane=[];
        for(const dx of sides)for(const dy of sides)pane.push(point(u+dx*wide/2,y+dy*t/2,-.061));
        glazing.panes.push(pane);
      }
    }
    f.finish();
  }
}
