import {Figure,group,finish,drum,oval,hose,sign,panel,ink,petrol,sea,foam,red,wine,
  cream,ivory,bronze,nickel,light,sides,sin,cos,PI,tau} from './works.js?v=45';

const brass=0xc69858,walnut=0x743b32,bakelite=0x352523,linen=0xe1d2af;

// Rounded lacquered worktops. Each quadrant has its own centre of curvature.
function counter(f,x,y,z,w,d,r,bands){
  function loop(h,inset){
    const pts=[];
    for(let j=0;j<4;j++){
      for(let i=0;i<8;i++){
        const a=(j+i/7)*PI/2;
        pts.push([x+(j<2?1:-1)*(w/2-r)+sin(a)*(r-inset),y+h,
          z+((j+1)%4<2?1:-1)*(d/2-r)+cos(a)*(r-inset)]);
      }
    }
    return pts;
  }
  let prev=loop(0,.052);
  for(const [c,h,g] of bands){
    const next=loop(h,g);
    f.join(c,prev,next);prev=next;
  }
  for(let i=0;i<prev.length;i++)f.tri(bands.at(-1)[0],[x,prev[0][1],z],prev[i],prev[(i+1)%prev.length]);
}

// Three sections of the recorder share one continuous phosphor chart.
// Moving a paw past an input changes that channel's gain and needle.
export function* soundDesk(parent){
  const desk=group(parent,18,0,12,PI),f=new Figure(desk),l=new Figure(desk);
  const channels=[],stations=[-6.1,0,6.1];
  // A copper waveguide links the three moving chart drums on the wall.
  const clocks=[];
  for(const [i,x] of stations.entries()){
    const y=5.214,d=-3.104;
    const casework=group(desk,x,y,d),body=new Figure(casework);
    body.rod(walnut,[0,0,-.925],[0,0,.061],.76,.76,32);
    for(const [r,z,c] of [[1.342,.141,walnut],[1.289,.201,brass],[1.238,.27,petrol],[1.151,.32,linen]]){
      body.rod(c,[0,0,z-.113],[0,0,z],r,r,56);
    }
    for(let k=0;k<60;k++){
      const a=k*tau/60,pt=r=>[r*sin(a),r*cos(a),.334];
      body.rod(ink,pt(k%5?.968:.861),pt(1.066),k%5?.011:.026);
    }
    for(const s of sides){
      body.rod(ink,[s*.62,-.521,.329],[s*.62,-.521,.398],.087);
      oval(body,i===1?sea:wine,s*.62,-.521,.403,.062);
    }
    body.rod(brass,[0,0,.323],[0,0,.511],.105);
    const pointer=group(casework,0,0,.42),needle=new Figure(pointer);
    needle.rod(wine,[0,-.208,0],[0,.957,0],.043,.012);
    needle.finish();clocks.push(pointer);body.finish();yield;
    for(const s of sides){
      const u=x+s*1.86;
      for(let k=0;k<2;k++){
        const v=u+s*k*.128;
        hose(f,[k?brass:walnut],.039,[[x+s*1.119,5.214,-2.977],[v,5.214,-2.977],
          [v+s*.314,4.942,-2.977],[v+s*.314,2.27,-2.977],[v+s*.314,1.62,-2.977],
          [v+s*.314,1.476,-3.13],[v+s*.314,1.476,-4.025]],18);
      }
      f.box(brass,u+s*.379,3.724,-2.999,.413,.109,.144);
    }
  }
  for(const x of [-8.28,-3.05,3.05,8.28]){
    const w=Math.abs(x)>6?1.72:1.36;
    f.block(ink,x,.091,0,w-.23,.18,1.74);
    f.block(walnut,x,.713,0,w,1.105,1.89);
    for(let j=0;j<3;j++){
      const y=.365+.346*j;
      f.block(wine,x,y,.961,w-.113,.319,.061);
      f.box(brass,x,y+.063,.996,.57,.103,.035);
      f.box(cream,x,y+.063,1.016,.477,.065,.01);
      for(const s of sides)f.rod(brass,[x+s*.257,y-.052,.973],[x+s*.257,y-.052,1.088],.022);
      f.rod(brass,[x-.27,y-.052,1.087],[x+.27,y-.052,1.087],.024);
    }
  }
  f.box(0x4f3025,0,.826,-.73,17.96,.829,.148);
  for(const y of [.398,.51])f.rod(brass,[-8.39,y,-.23],[8.39,y,-.23],.042);
  counter(f,0,1.235,0,19.12,2.45,.468,[[walnut,.081,0],[brass,.119,0],[ivory,.179,.015],[linen,.211,.046]]);
  for(let j=0;j<3;j++){
    const x=stations[j];
    const g=group(desk,x,1.961,-.384);g.rotation.x=-.255;
    const m=new Figure(g),lit=new Figure(g);
    m.block(petrol,0,0,0,5.82,1.103,1.053,.218);
    m.block(nickel,0,.039,.491,5.58,.975,.183,.381);
    m.block(ink,0,.043,.594,2.534,.895,.143,.298);
    const chart=panel(g,0,.043,.675,2.393,.773,0,(c,w,h)=>{
      c.fillStyle='#0c2330';c.fillRect(0,0,w,h);
      c.strokeStyle='#315a5a';c.lineWidth=1.3;
      for(let k=0;k<20;k++)c.strokeRect(k*w/20,0,w/20,h);
      for(let k=0;k<6;k++)c.strokeRect(0,k*h/6,w,h/6);
      c.fillStyle='#f5ce8e';c.font='bold 19px monospace';
      c.fillText(['01   ECHO SOUNDING','02   HYDROPHONE','03   TELEMETRY'][j],11,26);
      for(let i=0;i<2;i++){
        c.beginPath();c.strokeStyle=i?'#ffbd76':'#8af2d0';c.lineWidth=3;
        for(let k=0;k<=w;k+=2){
          const t=k/w;
          c.lineTo(k,h*(.356+.371*i+sin((5+j)*t*tau+i)*(.091+.056*cos(13*t))+.017*sin(t*231)));
        }
        c.stroke();
      }
    },512);
    const sweep=group(g,0,.043,.689),beam=new Figure(sweep);
    beam.box(0xffd493,0,0,0,.018,.741,.008);
    finish(new Figure(sweep),beam);
    const needles=[];
    for(const s of sides){
      const u=s*1.751;
      for(const [col,r,z] of [[ink,.386,.615],[brass,.354,.645],[cream,.317,.681]])
        m.rod(col,[u,.053,z-.07],[u,.053,z],r,r,28);
      for(let i=-8;i<=8;i++){
        const p=r=>[u+r*sin(i*.218),.061+r*cos(i*.218),.687];
        m.rod(i>5?red:ink,p(i%2?.224:.185),p(.272),.011);
      }
      const arm=group(g,u,.054,.698),pointer=new Figure(arm);
      pointer.rod(wine,[0,-.078,0],[0,.247,0],.024,.007);
      pointer.rod(ink,[0,0,0],[0,0,.039],.041);
      pointer.finish();needles.push(arm);
      for(let i=0;i<5;i++){
        const v=s*2.442,y=.39-i*.167;
        m.box(ink,v,y,.592,.539,.143,.041);
        for(const d of sides)lit.box([light,foam,0xdf6144][(i+j+(d>0?1:0))%3],v+d*.124,y,.62,.209,.093,.027);
      }
      f.block(0x35535a,x+s*1.977,1.468,.762,1.256,.046,.622);
      for(let i=0;i<3;i++){
        const k=x+s*(1.57+i*.411);
        drum(f,brass,k,1.49,.76,.144,.031);
        drum(f,i===1?wine:bakelite,k,1.52,.76,.115,.129,.108,16);
        f.rod(cream,[k,1.654,.76],[k+.049*s,1.654,.684],.009);
      }
    }
    for(let k=0;k<10;k++){
      const u=x+(k-4.5)*.244;
      f.box(petrol,u,1.468,.786,.225,.042,.444);
      for(let q=0;q<2;q++)f.block([ivory,sea,ivory,ivory,red][(k+q+j)%5],u,1.526,.695+q*.191,.178,.095,.156,.28);
    }
    finish(m,lit);
    channels.push({x:18-x,sweep,needles,chart});yield;
  }
  finish(f,l);
  return (t,x,z)=>channels.forEach((item,j)=>{
    const gain=Math.max(0,1-Math.hypot(x-item.x,z-10)/4);
    clocks[j].rotation.z=PI*.84*cos(.32*t+j*2)-gain*.66;
    item.sweep.position.x=2.32*((t*.32+j/3)%1-.5);
    item.needles.forEach((arm,k)=>arm.rotation.z=.28+.32*sin(t*1.35+k+j)-gain*(1.38+.198*sin(13*t)));
    item.chart.material.color.setScalar(.78+.22*gain);
  });
}

// Cut side profiles, recessed glass, dome buttons and separate stick shafts.
// Each of the five machines has a different track and a moving race marker.
export function pennyRow(parent){
  const row=group(parent,17,0,-14.3);
  // The old canopy occupied the sightline over the model's treadles.
  const canopy=group(row);
  canopy.scale.z=.56;
  let f=new Figure(canopy),l=new Figure(canopy);
  const colours=[wine,petrol,0xb16b41,0x42667a,0x932f36],markers=[];
  // The canvas has a quarter-elliptical section, individual scallops
  // over the machines and a brass lip lit from underneath.
  for(let j=0;j<15;j++){
    const a=(j-7.5)*.594,b=a+.594,col=j%2?cream:0xa8363e;
    const arch=(x,k)=>[x,4.032+1.538*cos(PI*k/24),-2.59+3.66*sin(PI*k/24)];
    for(let k=0;k<12;k++){
      f.tri(col,arch(a,k),arch(b,k),arch(a,k+1));
      f.tri(col,arch(b,k),arch(a,k+1),arch(b,k+1));
    }
    const hem=i=>[a+i*.0594,3.861-.216*sin(i*PI/10),1.07];
    const seam=i=>[a+i*.0594,4.034,1.07];
    for(let k=0;k<10;k++){
      f.tri(col,hem(k),hem(k+1),seam(k));
      f.tri(col,hem(k+1),seam(k),seam(k+1));
      f.rod(brass,hem(k),hem(k+1),.016);
    }
    f.rod(brass,[a+.297,3.669,.94],[a+.297,4.019,.94],.019);
    oval(l,0xffe8b5,a+.297,3.642,.94,.069);
  }
  f.rod(brass,[-4.475,4.015,1.067],[4.475,4.015,1.067],.035);
  for(const s of sides){
    const u=s*4.446;
    f.rod(walnut,[u,4.014,1.061],[u,4.014,-3.02],.066);
    f.rod(brass,[u,3.988,.601],[u,2.943,-3.02],.038);
    for(const d of [-2.89,.599])oval(f,brass,u,4.014,d,.097);
    for(const x of [5.09,5.25,5.46]){
      const h=6.391-4.45*(x-5.09);
      f.rod(brass,[s*x,1.578,-2.784],[s*x,h,-2.784],.048);
      f.rod(brass,[s*x,h,-2.784],[s*4.12,h,-2.784],.048);
      f.rod(brass,[s*x,1.578,-2.784],[s*x,1.578,-3.02],.048);
      f.rod(brass,[s*4.12,h,-2.784],[s*4.12,h,-3.02],.048);
      if(x===5.09)f.rod(brass,[s*4.12,h,-2.784],[0,h,-2.784],.048);
    }
    f.rod(walnut,[s*5.997,3.29,-3.02],[s*5.997,3.29,-2.134],.139,.094);
    drum(f,brass,s*5.997,3.317,-2.134,.183,.302);
    oval(l,0xffedcc,s*5.997,3.844,-2.134,.367,.384,.367,22,11);
  }
  finish(f,l);
  f=new Figure(row);l=new Figure(row);
  for(let j=0;j<5;j++){
    const x=(j-2)*1.547,c=colours[j];
    const path=[[-.68,.146],[.566,.146],[.566,1.179],[.871,1.344],[.871,1.486],[.417,1.571],
      [.183,2.595],[.414,2.708],[.414,3.072],[-.68,3.072]];
    f.block(ink,x,.084,-.052,1.403,.159,1.167);
    const a=path.map(([z,y])=>[x-.705,y,z]),b=path.map(([z,y])=>[x+.705,y,z]);
    f.join(c,a,b);
    for(const [i,pts] of [a,b].entries()){
      const p=[x+(i?.705:-.705),1.48,-.29];
      for(let k=0;k<pts.length;k++){
        const q=pts[(k+1)%pts.length];
        f.tri(walnut,p,pts[k],q);
        f.rod(brass,q,pts[k],.022);
      }
    }
    f.box(ink,x,.764,.578,.691,.761,.054);
    for(const s of sides){
      const u=x+s*.151;
      f.box(nickel,u,.955,.617,.22,.199,.044);
      f.box(bakelite,u,.955,.649,.035,.124,.023);
      f.box(red,u,.682,.625,.157,.114,.053);
    }
    f.box(cream,x,2.884,.426,1.349,.318,.04);
    sign(row,['TIDAL   RUN','LIDO','ORBIT   3','DERBY','FINALE'][j],x,2.892,.451,1.261,.254,0,'#183e46','#ffeabc');
    const hood=group(row,x,2.075,.33);hood.rotation.x=-.223;
    const monitor=new Figure(hood);
    monitor.block(ink,0,0,0,1.309,.997,.142,.477);
    monitor.block(brass,0,0,.073,1.178,.832,.074,.298);
    const route=t=>[.407*cos(t*tau),.238*sin(t*tau+j*.31)+.048*sin((2+j)*t*tau)];
    panel(hood,0,0,.117,1.117,.784,0,(ctx,w,h)=>{
      ctx.fillStyle='#0e2131';ctx.fillRect(0,0,w,h);
      ctx.strokeStyle='#214042';
      for(let i=0;i<14;i++)ctx.strokeRect(i*20,0,20,h);
      for(const [col,line] of [['#ffc086',14],['#234952',10]]){
        ctx.beginPath();
        for(let i=0;i<=90;i++){
          const [u,v]=route(i/90);ctx.lineTo(w*(.5+u/1.117),h*(.5-v/.784));
        }
        ctx.strokeStyle=col;ctx.lineWidth=line;ctx.stroke();
      }
      ctx.font='bold 15px monospace';ctx.fillStyle='#a7ded4';ctx.fillText('0'+(j+1),7,19);
    },256);
    monitor.finish();
    const marker=group(hood),car=new Figure(marker);
    oval(car,0xff8f70,0,0,.128,.04,.04,.023);finish(new Figure(marker),car);
    markers.push({x:17+x,marker,route,phase:j*.156});
    drum(f,ink,x-.362,1.549,.661,.111,.038);
    drum(f,nickel,x-.362,1.583,.661,.024,.173);
    oval(f,red,x-.362,1.756,.661,.082);
    for(let i=0;i<3;i++){
      const u=x+.108+i*.189;
      drum(f,ink,u,1.533,.675,.087,.055);
      drum(l,i?cream:light,u,1.589,.675,.062,.036,.059);
    }
  }
  finish(f,l);
  return (dt,x,z)=>markers.forEach(m=>{
    const near=Math.hypot(x-m.x,z+13.06)<1.73;
    m.phase=(m.phase+dt*(near?.96:.172))%1;
    const [u,v]=m.route(m.phase);
    m.marker.position.set(u,v,0);
  });
}
