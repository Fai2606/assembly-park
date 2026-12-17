// Each house has its own sight line, shop fittings and merchandise heights.
import {Figure,group,finish,drum,oval,hose,panel,arch,mobile,PI,cos,sin,
  pearl,alabaster,gold,brass,lamp,ink,namesFr,names,palettes,sides,textColor,font,
  label,rail,lampBar,ellipse,border,trim,drape,stand,padAt,stockCount,specials,waymark} from './maison.js?v=56';
import {article,swatches,cuts} from './wardrobe.js?v=56';
const tau=2*PI;
// Layered enamel plates with small gold end stops. Painted lettering is
// part of the cabinet fascia. All nine samples remain independent meshes.
function crest(root,f,k,x,y,z,w,h){
  const [dark,,pale,accent]=palettes[k];
  f.block(brass,x,y,z,w+.096,h+.096,.154,.156);
  f.block(gold,x,y,z+.044,w+.067,h+.067,.099,.183);
  f.box(dark,x,y,z+.101,w+.008,h+.008,.062);
  panel(root,x,y,z+.135,w,h,0,(ctx,W,H)=>{
    ctx.fillStyle=textColor(dark);ctx.fillRect(0,0,W,H);
    ctx.strokeStyle=textColor(gold);ctx.lineWidth=1.8;
    ctx.strokeRect(5,5,W-10,H-10);
    ctx.fillStyle=textColor(pearl);font(ctx,H*.565,'Georgia','italic');
    ctx.fillText(namesFr[k],W/2,H*.402,W*.82);
    font(ctx,H*.167,'Arial','bold');
    ctx.fillText('0'+(k+1)+'    •    '+names[k].toUpperCase().split('').join(' '),W/2,H*.8,W*.622);
    for(const s of sides){
      const u=W*(.5+.425*s);
      ctx.fillStyle=textColor(gold);
      ctx.beginPath();ctx.moveTo(u,H*.356);ctx.lineTo(u+.086*H,H*.5);
      ctx.lineTo(u,H*.644);ctx.lineTo(u-.086*H,H*.5);ctx.closePath();ctx.fill();
    }
  },mobile?512:768);
}
function turned(parent,f,l,x,z,a,draw){
  // Transform only the new rows, keeping all the fixed fittings in
  // two batches, with their hard edges and turned brass normals intact.
  const u=f.xyz.length,v=l.xyz.length,b=f.balls?.length||0,e=l.balls?.length||0;
  draw();
  const c=cos(a),s=sin(a),move=(array,i)=>{
    const px=array[i],pz=array[i+2];
    array[i]=x+px*c+pz*s;array[i+2]=z-px*s+pz*c;
  };
  for(const [m,start,i] of [[f,u,b],[l,v,e]]){
    for(let j=start;j<m.xyz.length;j+=3)move(m.xyz,j);
    for(let j=i;j<(m.balls?.length||0);j++)move(m.balls[j],2);
  }
}
function plaque(root,f,text,x,y,z,w,c,a=0){
  f.box(gold,x,y,z,w+.074,.254,.037);
  label(root,text,x,y,z+.021,w,.207,a,c,pearl,'Georgia',256);
}
function silk(root,f,l){
  const [dark,mid,pale,coral]=palettes[0];
  // A deep, central textile vault with two forward swept wings. The
  // incoming jambs and returns are visible from the doorway and mirror.
  f.box(dark,0,2,-6.27,11.35,4,.411);
  for(const b of [-1,0,1]){
    const {x,z,a}=stand(0,4+3*b),centre=!b;
    const tall=b?2.461:2.664,open=b?1.552:1.68;
    turned(root,f,l,x,z,a,()=>{
      f.box(dark,0,1.851,-1.069,open*2+.106,3.687,.521);
      f.box(centre?0x6da58e:0x81b59a,0,1.608,-.787,2*open,2.622,.086);
      for(let i=-7;i<=7;i++)f.box(pale,i*.195,1.731,-.731,.018,2.305,.036);
      // Shallow drawer bank below the suspended silk. One offset pull.
      f.block(0x103a39,0,.10,0,open*2-.021,.184,1.314,.14);
      f.block(mid,0,.425,0,open*2+.044,.543,1.369,.123);
      for(let j=-1;j<=1;j++)for(let t=0;t<2;t++){
        const u=j*open*.65,y=.302+t*.237,d=b===-1&&j===1&&t===1?.102:0;
        f.box(dark,u,y,.682+d*.5,open*.624,.209,.063+d);
        f.box(gold,u,y,.719+d,.228,.067,.025);
        rail(f,gold,u,y-.012,.761+d,.193,.021);
      }
      f.block(brass,0,.69,0,open*2+.132,.071,1.43,.12);
      f.block(pearl,0,.763,.02,open*2+.18,.103,1.495,.157);
      // Shaped proscenium, scalloped fabric and a little rolled hem.
      for(const s of sides){
        const u=s*(open-.048);
        f.box(dark,u,tall/2,-.447,.17,tall,1.039);
        f.box(gold,u,tall/2,.095,.046,tall,.074);
        drape(f,coral,u,.833,.151,-s,.429,tall-.371,.463);
      }
      const ht=b?.55:.831;
      trim(f,dark,0,tall,.028,open-.137,ht,.175,.305);
      trim(f,gold,0,tall,.336,open-.106,ht+.027,.048,.027);
      // Stripes radiate along the canopy, following a concave textile cut.
      for(let j=0;j<17;j++){
        const c=j%2?0xef8b76:pearl,xx=t=>(t/17-.5)*(2*open-.25);
        const pt=(j,d)=>{
          const u=xx(j),v=u/(open-.125);
          return [u,tall+ht*Math.sqrt(Math.max(0,1-v*v))-.112-.356*d*d,.041+d*.537];
        };
        for(const d of [0,.5]){
          const a=pt(j,d),b=pt(j+1,d),p=pt(j,d+.5),q=pt(j+1,d+.5);
          f.tri(c,a,p,q);f.tri(c,a,q,b);
        }
        const a=pt(j,1),e=pt(j+1,1);
        const q=[(a[0]+e[0])/2,(a[1]+e[1])/2-.11,a[2]];
        f.tri(c,a,e,q);
      }
      lampBar(f,l,0,2.269,-.092,2.402);
      for(const s of sides) f.rod(brass,[1.046*s,2.266,-.092],[1.046*s,2.905,-.092],.019);
    });
  }
  // A raised maker's cartouche between two cloth swags.
  crest(root,f,0,0,3.06,-4.487,2.953,.762);
  for(const s of sides){
    f.rod(gold,[.93*s,3.42,-4.483],[.93*s,4.027,-4.483],.023);
    drape(f,dark,5.498*s,.085,-3.58,-s,.489,3.866);
    for(let j=0;j<4;j++){
      const u=s*(1.774+.86*j),v=3.372+.035*cos(3*j);
      const c=[coral,pearl,mid,pearl][j];
      rail(f,c,u,v,-5.916,.806,.128);
      rail(f,gold,u,v,-5.916,.176,.132);
    }
  }
  // Two horizontal, layered fabric valances droop between real finials.
  for(const s of sides)for(let r=0;r<2;r++){
    let prev;
    for(let i=0;i<=18;i++){
      const t=i/18,x=s*(1.06+t*4.247),v=sin(PI*t);
      const p=[x,3.756-v*(.446+r*.119),-4.722+t*1.445+.046*v+.053*r];
      const q=[x,p[1]-.096-.14*v,p[2]+.01];
      const c=r?0xe9927c:0xffdbc3;
      if(prev){f.tri(c,prev[0],p,q);f.tri(c,q,prev[1],prev[0]);}
      prev=[p,q];
      if(i===18)oval(f,gold,x,p[1],p[2]+.03,.118);
    }
  }
}

function hatbox(f,x,y,z,r,h,c,band){
  drum(f,c,x,y,z,r,h,r,16);
  drum(f,band,x,y+h-.114,z,r+.018,.047,r+.017,16);
  drum(f,c,x,y+h-.071,z,r+.037,.091,r+.033,16);
  f.box(0x966136,x,y+h*.433,z+r,.57*r,.124,.023);
  f.box(pearl,x,y+h*.433,z+r+.014,.508*r,.091,.012);
  f.box(band,x,y+h*.433,z+r+.023,.248*r,.016,.01);
}
function millinery(root,f,l){
  const [dark,mid,pale,ruby]=palettes[1];
  const pink=0xe9999b;
  f.box(dark,0,2,-6.351,11.4,4,.218);
  // The rays of a dressing-room fan converge on the centre hat.
  for(let j=0;j<24;j++){
    const a=j*tau/24,b=(j+1)*tau/24;
    const pt=v=>[2.374*cos(v),2.028+1.963*sin(v),-6.194];
    f.tri(j%2?0xe49992:0xf3b59a,[0,2.028,-6.194],pt(a),pt(b));
  }
  for(const s of sides){
    for(let i=0;i<3;i++){
      const r=2.611-i*.102;
      trim(f,i===1?pink:gold,0,1.596,-6.142+i*.111,r,2.32-i*.087,.069,.118,26);
      f.box(i===1?pink:gold,s*(r+.034),.798,-6.08+i*.111,.069,1.596,.118);
    }
    const x=3.861*s;
    // A pair of fluted recessed rotundas on the wings.
    for(let i=0;i<13;i++){
      const t=PI*i/12;
      drum(f,i%2?0x869fad:mid,x+1.533*cos(t),.136,-4.506-1.121*sin(t),.213,2.718,.217,10);
    }
    const z=-4.666;
    for(const [y,r,h,c] of [[.008,1.543,.137,brass],[.139,1.59,.459,ruby],[.593,1.617,.054,gold],[.641,1.62,.081,pale]]){
      ellipse(f,c,x,y,z,r,y<.08?.813:y<.4?.909:.979,h);
    }
    for(const [y,r,h,c] of [[2.711,1.632,.09,gold],[2.796,1.653,.392,0xac465c],[3.183,1.689,.061,pale],[3.24,1.689,.077,brass]]){
      ellipse(f,c,x,y,z,r,1.107,h);
    }
    ellipse(l,lamp,x,2.685,z,1.391,.842,.029);
    for(const j of [-1,0,1]){
      const r=j===0?.424:.345;
      hatbox(f,x+.849*j,3.319,z,r,.43+.161*(j===s),j===0?pink:mid,pearl);
    }
    drape(f,0xb94a62,5.52*s,.128,-4.288,-s,.506,3.816);
  }
  const rose=0xce6072;
  // An oval hat box, almost a whole counter in diameter. The lid hangs
  // independently from the ceiling, directly above the smaller hat boxes.
  for(const [y,r,d,h,c] of [[.006,1.786,1.193,.156,ink],[.156,1.843,1.23,.065,gold],
    [.219,1.859,1.234,.438,rose],[.654,1.88,1.257,.052,dark],[.704,1.936,1.293,.084,gold],[.786,1.916,1.282,.102,pearl]]){
    ellipse(f,c,0,y,-4.205,r,d,h,32);
  }
  for(let i=0;i<23;i++){
    const a=(i+.5)*PI/23;
    drum(f,pale,1.868*cos(a),.25,-4.205+1.234*sin(a),.021,.369,.02,7);
  }
  for(const s of sides){
    drum(f,gold,s*1.631,.875,-4.522,.042,3.178,.042,8);
    drum(f,dark,s*1.631,.866,-4.522,.081,.218,.067,9);
  }
  for(const [y,r,h,c] of [[2.952,1.923,.064,gold],[3.01,1.936,.313,dark],[3.316,1.945,.086,gold],
    [3.397,1.96,.091,mid],[3.48,1.708,.076,pink]]){
    ellipse(f,c,0,y,-4.205,r,1.251,h,32);
  }
  ellipse(l,lamp,0,2.936,-4.205,1.649,1.09,.029,24);
  crest(root,f,1,0,3.213,-2.967,2.691,.644);
  // A single line of pearl piping picks out the edge of the sunburst.
  rail(f,gold,0,.382,-5.83,4.74,.037);
}

function landscape(root,x,w){
  // Painted mountain views are confined to the carriage windows.
  panel(root,x,1.918,-6.111,w,2.008,0,(c,W,H)=>{
    c.fillStyle='#83b4c1';c.fillRect(0,0,W,H);
    if(x>0&&x<3){c.fillStyle='#ffe6ae';c.beginPath();c.arc(W*.672,H*.26,H*.143,0,tau);c.fill();}
    for(let i=0;i<8;i++){
      const a=(i*.156-.032)*W,u=(.28+.291*(1+sin(i*4+x))/2)*H,r=.205*W;
      c.fillStyle=i%2?'#668999':'#527687';c.beginPath();c.moveTo(a-r,H);c.lineTo(a,u);c.lineTo(a+r,H);c.fill();
      c.fillStyle='#fff3da';c.beginPath();c.moveTo(a-r*.28,u+(H-u)*.28);c.lineTo(a,u);
      c.lineTo(a+r*.28,u+(H-u)*.28);c.lineTo(a+.018*W,u+.098*H);c.lineTo(a-.016*W,u+.143*H);c.fill();
    }
    c.fillStyle='#457467';c.fillRect(0,.719*H,W,H*.281);
    c.fillStyle='#1b4a47';
    for(let i=0;i<41;i++){
      const a=i*W/40;
      c.beginPath();c.moveTo(a-W*.037,H);c.lineTo(a,H*(.541+.2*sin(i*3.4+x)));c.lineTo(a+W*.04,H);c.fill();
    }
  },384);
}
function luggage(root,f,l){
  const [wine,leather,honey,teal]=palettes[2];
  const walnut=0x4b2824,russet=0x9e4b31;
  f.box(walnut,0,1.608,-6.331,11.278,3.206,.197);
  for(const j of [-2,-1,1,2]){
    const x=2.211*j;
    landscape(root,x,1.968);
    border(f,honey,x,1.916,-6.089,2.094,2.105,.073,.089);
    border(f,brass,x,1.916,-6.026,2.007,2.046,.025,.044);
    rail(f,gold,x,2.485,-5.987,1.953,.026);
    for(const s of sides)drape(f,wine,x+.963*s,.893,-5.844,-s,.352,2.038);
  }
  // Oak luggage shelves, brass stays and a station clock.
  for(const s of sides){
    f.box(leather,s*3.51,.715,-5.988,4.578,.876,.477);
    f.box(walnut,s*3.49,2.975,-5.741,4.526,.124,.841);
    rail(f,gold,3.47*s,2.935,-5.277,4.51,.042);
    for(const j of [-1,0,1])f.rod(brass,[s*3.46+1.51*j,2.632,-6.05],[s*3.46+1.51*j,2.953,-5.304],.036);
  }
  f.box(teal,0,1.597,-5.997,2.37,3.123,.491);
  border(f,gold,0,1.551,-5.728,2.207,2.983,.027);
  f.rod(brass,[0,2.569,-5.721],[0,2.569,-5.488],.514,.506,28);
  f.rod(gold,[0,2.569,-5.479],[0,2.569,-5.437],.484,.459,28);
  f.rod(pearl,[0,2.569,-5.438],[0,2.569,-5.405],.437,.437,28);
  for(let j=0;j<12;j++){
    const p=r=>[r*sin(j*PI/6),2.569+r*cos(j*PI/6),-5.397];
    f.rod(ink,p(.378),p(j%3?.341:.305),.014);
  }
  for(const [x,y] of [[.226,.21],[-.173,.093]])f.rod(ink,[0,2.569,-5.373],[x,2.569+y,-5.373],.022);
  // The centre trunk carries the maker's plate below the shoes, so the
  // clock can be read from the doorway and from the edge of the counter.
  crest(root,f,2,0,.509,-4.526,1.991,.491);
  for(const b of [-1,0,1]){
    const {x,z}=stand(2,4+3*b),c=b<0?0x116055:b>0?wine:russet;
    const h=b?.889:.923;
    turned(root,f,l,x,z,-.548*b,()=>{
      if(b){
        // Two brass porters' trolleys, turned in towards the shopper.
        f.block(walnut,0,.286,0,3.544,.112,1.392,.139);
        f.block(gold,0,.315,0,3.558,.033,1.412,.122);
        for(const s of sides){
          for(const t of sides){
            const p=(v)=>[1.25*s,.146,.485*t+v*t];
            f.rod(ink,p(-.073),p(.073),.135,.135,14);
            f.rod(brass,p(.074),p(.104),.083,.083,12);
          }
          f.rod(brass,[s*1.738,.306,-.535],[s*1.738,2.035,-.535],.039);
          oval(f,gold,s*1.738,2.038,-.535,.063);
        }
        rail(f,gold,0,2.035,-.535,3.464,.044);
      }else f.block(walnut,0,.168,0,3.438,.257,1.237,.106);
      f.block(c,0,b?.554:.56,0,3.47,b?.446:.557,1.278,.099);
      f.block(gold,0,h-.12,0,3.534,.073,1.301,.067);
      f.block(0xf5d4ac,0,h-.04,0,3.53,.092,1.303,.117);
      for(const s of sides){
        f.box(0x492b23,s*1.189,(h+.284)*.5,.641,.189,h-.379,.04);
        border(f,gold,s*1.189,.474,.685,.226,.191,.026,.039);
        for(const v of [-1,1])f.block(brass,s*1.614,(h+.17)/2+v*.196,.639,.249,.14,.12,.224);
      }
      if(b)for(const q of [-1,1])f.rod(gold,[q*.369,.466,.647],[q*.34,.452,.762],.032);
      if(b)rail(f,walnut,0,.453,.765,.716,.051);
      // Raised lids on real hinges, reversible satin lining and stay straps.
      f.block(c,0,h+.686,-.639,3.436,1.389,.229,.117);
      f.box(walnut,0,h+.677,-.515,3.182,1.162,.038);
      f.box(b===0?0xbc6947:0xbd8c52,0,h+.683,-.48,3.05,1.067,.037);
      for(let j=-6;j<=6;j++){
        const a=j*.254;f.rod(honey,[a,h+.202,-.452],[a,h+1.139,-.452],.013);
      }
      for(const s of sides){
        f.rod(brass,[s*1.601,h+.004,.228],[s*1.601,h+.846,-.531],.034);
        rail(f,gold,s*.918,h+.013,-.478,.484,.048);
      }
    });
    const mark=group(root,x,h+(b?1.148:1.008),z,-.548*b);
    const metal=new Figure(mark);
    plaque(mark,metal,cuts[2][b+1],0,0,-.369,1.342,c);metal.finish();
  }
}

// Individual mounts. Keep a consistent brass pedal and podium colour
// so the visitor can read the floor even with one sample missing.
export function collection(root,k){
  const [dark,mid,pale,accent]=palettes[k],stock=[],pads=[];
  const f=new Figure(root),l=new Figure(root);
  [silk,millinery,luggage][k](root,f,l);
  for(const bay of specials[k]){
    const {side,title}=bay,{x,y,z,w,a}=waymark(k,bay);
    const text=side<0?'←  '+title:title+'  →';
    turned(root,f,l,x,z,a,()=>{
      f.box(gold,0,y,0,w+.074,.248,.04);
      if(!k)for(const side of sides)
        f.rod(brass,[side*.518,y+.121,0],[side*.518,y+.376,-.114],.019);
      else if(k===2)for(const side of sides)
        f.rod(brass,[side*.514,y-.118,0],[side*.514,2.239,-.62],.023);
      else f.box(gold,0,y,-.047,.536,.147,.067);
    });
    label(root,text,x+.024*sin(a),y,z+.024*cos(a),w,.207,a,dark,pearl,'Georgia',256);
  }
  for(let i=0;i<stockCount(k);i++){
    const {x,z,y,a}=stand(k,i),c=swatches[k][i][0],b=Math.floor(i/3)-1;
    if(k===0){
      drum(f,brass,x,.814,z,.299,.032,.298,16);
      drum(f,gold,x,.845,z,.253,.035,.118,14);
      drum(f,brass,x,.879,z,.034,.454);
      drum(f,0x163c3c,x,1.099,z,.282,y-1.043,.167,18);
      drum(f,pearl,x,y+.044,z,.172,.029,.139,16);
      drum(f,gold,x,y+.071,z,.039,.089,.034,10);
      oval(f,gold,x,y+.162,z,.051,.067,.051,9,4);
    }else if(k===1){
      const h=b?.723:.889;
      drum(f,brass,x,h,z,.263,.051,.218,16);
      drum(f,gold,x,h+.049,z,.039,y-h-.205,.039,10);
      // Turned velvet hat blocks, with a brass throat instead of a face.
      drum(f,brass,x,y-.321,z,.062,.093,.132,12);
      drum(f,dark,x,y-.232,z,.149,.151,.201,16);
      drum(f,dark,x,y-.085,z,.201,.096,.171,16);
      drum(f,gold,x,y-.111,z,.205,.031,.211,16);
    }else{
      const base=i>=9?.723:b?.897:.929;
      if(i>=9){
        // Small shoeboxes in the narrow end cabinet, with the insteps facing out.
        const h=y-base-.063;
        f.block(dark,x,base+h/2,z,.719,h,.752,.058);
        f.block(gold,x,y-.071,z,.728,.025,.761,.056);
        f.block(pearl,x,y-.031,z,.748,.062,.779,.058);
        f.box(brass,x,base+h/2,z+.38,.291,.121,.015);
        f.box(pale,x,base+h/2,z+.39,.261,.093,.009);
        rail(f,dark,x,base+h/2,z+.402,.121,.013);
      }else{
        ellipse(f,0x472c25,x,base,z,.504,.41,y-base-.023,16);
        ellipse(f,pearl,x,y-.023,z,.499,.401,.023,16);
      }
    }
    const g=group(root,x,y,z,a);
    if(k===2){
      for(const s of sides){
        const shoe=article(g,k,i);
        if(i>=9){
          shoe.position.set(.024+s*.094,0,-.043+s*.05);shoe.rotation.y=-.736;
        }else{
          shoe.position.set(s*.091,0,s*.026);shoe.rotation.y=-.348;
        }
      }
    }else article(g,k,i,true);
    const scale=[1.266,2.232,i>=9?1.78:2.392][k];
    g.scale.setScalar(scale);g.name=cuts[k][b+1]+' '+(i%3+1);
    stock.push({g});
    const d=padAt(k,i);
    drum(f,dark,x,.021,d,.375,.049,.362,20);
    drum(f,gold,x,.069,d,.352,.043,.332,20);
    const pad=group(root,x,.107,d),p=new Figure(pad);
    drum(p,c,0,0,0,.307,.059,.304,20);
    drum(p,c,0,.059,0,.304,.031,.279,20);
    const print=i===1&&k!==0?ink:pearl;
    ellipse(p,print,0,.092,.044,.102,.072,.004,12);
    for(const j of [-1.5,-.5,.5,1.5])ellipse(p,print,j*.068,.092,-.062+.02*j*j,.027,.039,.004,8);
    p.finish();pads.push(pad);
  }
  finish(f,l);
  // Only the blocks on the centre carousel turn. Selected hats are
  // detached from this animation and remain locked to the cat's head.
  const move=k===1?t=>{
    for(let i=3;i<6;i++)stock[i].g.rotation.y=stand(k,i).a+.55*sin(t*.84+i*.53);
  }:null;
  return {stock,pads,move};
}
