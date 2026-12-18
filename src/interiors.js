// The entrance, fitting room and carriage use the same three planes
// as the exterior doors. Keep the landing and the cross aisle unobstructed.
import * as T from '../vendor/three.module.min.js';
import {Figure,group,finish,drum,oval,hose,panel,arch,mobile,PI,cos,sin,
  pearl,gold,brass,lamp,ink,namesFr,names,palettes,sides,textColor,font,mirrorX,glassZ,
  label,rail,lampBar,ellipse,border,trim,drape,stand,padAt,stockCount,specials,cabinetX} from './maison.js?v=56';
const tau=2*PI;
function inlay(root,k){
  const [dark,mid,pale,accent,base]=palettes[k];
  const map=panel(root,0,.016,-1.851,31.214,8.929,0,(c,W,H)=>{
    c.scale(W/31.214,H/8.929);c.translate(15.607,4.4645);
    c.fillStyle=textColor(base);c.fillRect(-16,-5,32,10);
    if(k<2){
      // A tiny offset diamond at the joint of every two porcelain tiles.
      c.save();c.rotate(PI/4);
      for(let u=-17;u<17;u++)for(let v=-17;v<17;v++){
        c.fillStyle=k?(u+v)%2?'#ecd4bc':'#d5b6a1':(u+v)%2?'#abc7ac':'#ecdab9';
        c.fillRect(u,v,.987,.987);
        c.fillStyle=k?'#815762':'#3f7767';c.fillRect(u-.08,v-.08,.16,.16);
      }
      c.restore();
    }else{
      c.save();c.rotate(.01);
      for(let j=-16;j<16;j++)for(let i=-10;i<10;i++){
        c.save();c.translate(j+.009,i*.596);
        c.transform(1,j%2?.344:-.344,0,1,0,j%2?0:.344);
        c.fillStyle=['#9c5039','#b57549','#995339','#ac6444','#aa6941'][Math.abs(i+j*13)%5];
        c.fillRect(0,.012,.982,.569);c.restore();
      }
      c.restore();
    }
    const rect=(x,z,w,h,r,color)=>{
      c.beginPath();c.roundRect(x-w/2,z-h/2,w,h,r);c.fillStyle=textColor(color);c.fill();
    };
    // A brass-edged carpet runs all the way to the lift.
    for(const [d,c0] of [[0,dark],[.084,gold],[.121,dark],[.24,k===1?0x697e94:k===2?0x963244:mid]])
      rect(0,1.642,29.31-2*d,2.44-2*d,1.17-d,c0);
    for(const s of sides){
      for(let i=0;i<22;i++){
        const u=s*(5.74+i*.301);
        for(const m of sides){
          c.save();c.translate(u,1.643+.798*m);c.rotate(PI/4);
          c.fillStyle=textColor(i%4===0?pearl:gold);c.fillRect(-.054,-.054,.108,.108);c.restore();
        }
      }
    }
    for(const [d,col] of [[0,dark],[.073,pearl],[.119,dark],[.23,k===1?pale:k===2?0x385856:0xe3ca9e],[.269,k===0?0xd99880:k===1?0xaf5663:0x285050]]){
      if(k===1){
        c.fillStyle=textColor(col);c.beginPath();c.ellipse(0,-.782,5.878-d,4.092-d,0,0,tau);c.fill();
      }else rect(0,-.933,11.232-2*d,7.423-2*d,k===0?1.573-d:.576-d,col);
    }
    if(k===1)for(let i=0;i<38;i++){
      c.fillStyle=i%2?'#b45c62':'#ba6b69';
      c.beginPath();c.moveTo(0,-.782);
      for(let j=0;j<=3;j++){
        const a=tau*(i+j/3)/38;c.lineTo(5.565*cos(a),-.782+3.778*sin(a));
      }
      c.fill();
    }
    if(k===2)for(const s of sides)for(let i=-14;i<=14;i++){
      c.save();c.translate(i*.34,-.932+3.296*s);c.rotate(PI/4);c.fillStyle='#c98e56';c.fillRect(-.081,-.081,.162,.162);c.restore();
    }
    // Woven centre medallion and subtle contact shadows, all on one plane.
    for(const [r,col] of [[.78,dark],[.738,gold],[.704,dark],[.595,k===1?mid:dark]]){
      c.beginPath();c.arc(0,2.047,r,0,tau);c.fillStyle=textColor(col);c.fill();
    }
    c.fillStyle=textColor(pearl);font(c,.58,'Georgia','italic');c.fillText('M',-.066,2.079);
    font(c,.188,'Georgia');c.fillText('56',.287,1.963);
    for(let i=0;i<stockCount(k);i++){
      const {x,z}=stand(k,i);
      for(const [v,r] of [[z+.61,1.091],[padAt(k,i),.553]]){
        const g=c.createRadialGradient(x,v+1.89,r*.362,x,v+1.89,r);
        g.addColorStop(0,'#260e135a');g.addColorStop(1,'#260e1300');
        c.fillStyle=g;c.fillRect(x-r,v+1.89-r,2*r,r*2);
      }
    }
    const shade=c.createLinearGradient(0,-4.46,0,4.46);
    for(const [a,col] of [[0,'#2011218a'],[.38,'#20112100'],[.812,'#faf3d009'],[1,'#1e0e193a']])shade.addColorStop(a,col);
    c.fillStyle=shade;c.fillRect(-16,-5,32,11);
  },mobile?1280:2048);
  // Use the original texture coordinates on the three floor slabs. The
  // rear opening has no inlay triangles above the travelling lift car.
  const halfW=15.607,halfH=4.4645;
  const edge=-3.43,openingLeft=6.665,openingRight=11.43;
  const split=map.position.z-edge;
  const positions=[],uvs=[],indices=[];
  for(const [left,right,bottom,top] of [
    [-halfW,halfW,-halfH,split],
    [-halfW,openingLeft,split,halfH],
    [openingRight,halfW,split,halfH]
  ]){
    const i=positions.length/3;
    for(const [x,y] of [[left,bottom],[right,bottom],[right,top],[left,top]]){
      positions.push(x,y,0);
      uvs.push((x+halfW)/(2*halfW),(y+halfH)/(2*halfH));
    }
    indices.push(i,i+1,i+2,i,i+2,i+3);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  map.geometry.dispose();
  map.geometry=geometry;
  map.rotation.x=-PI/2;
}
function pendant(f,l,k,x,y,z,r){
  const [dark,mid]=palettes[k];
  drum(f,dark,x,y-.078,z,r*.366,.077,r*.411,12);
  drum(f,brass,x,y-.364,z,.026,.304,.025,8);
  drum(f,gold,x,y-.382,z,.116,.112,.061,12);
  if(k===1){
    drum(f,dark,x,y-.555,z,r,.199,r*.439,20);
    drum(f,gold,x,y-.586,z,r,.04,r,20);
    drum(l,lamp,x,y-.648,z,r*.918,.064,r*.916,20);
    oval(l,lamp,x,y-.642,z,.114,.085,.114,10,5);
  }else if(k===0){
    oval(l,lamp,x,y-.597,z,r,r*.86,r,12,8);
    drum(f,gold,x,y-.614,z,r+.006,.039,r+.006,14);
    drum(f,brass,x,y-.636-r*.802,z,.052,.102,.074,9);
  }else{
    drum(f,0x145247,x,y-.458,z,r,.127,.117,16);
    drum(f,brass,x,y-.483,z,r+.016,.026,r,16);
    oval(l,lamp,x,y-.483,z,.144,.093,.144,12,5);
  }
}
export function envelope(root,k,h){
  const [dark,mid,pale,accent,floor]=palettes[k],f=new Figure(root),l=new Figure(root);
  f.box(floor,0,-.021,-.36,31.42,.054,6.14);
  f.box(floor,-4.52,-.021,-5.02,22.37,.054,3.18);
  f.box(floor,13.56,-.021,-5.02,4.26,.054,3.18);
  inlay(root,k);
  for(const [x,z,w,d] of [[-4.5,-6.575,22.4,.12],[13.68,-6.575,4.02,.12],[-15.58,-2,.153,9.32],[15.58,-2,.153,9.32]]){
    f.box(pale,x,h/2,z,w,h,d);
    f.box(dark,x,.342,z,w+.059,.676,d+.047);
    f.box(gold,x,.679,z,w+.077,.033,d+.06);
  }
  f.box(k===2?0x7b422b:pearl,0,h-.037,-.36,31.45,.077,6.11);
  f.box(pale,-4.55,h-.037,-5.0575,22.35,.077,3.285);
  f.box(pale,13.52,h-.037,-5.0575,4.35,.077,3.285);
  // Coffers centred on each bay. The luggage car has transverse ribs.
  for(const x of [-13.275,-8.238,-3.66,0,3.66,9.07,13.569]){
    if(k!==2){
      const w=Math.abs(x)<4?3.293:3.988;
      f.block(k===1?mid:pale,x,h-.119,-.39,w,.106,5.52,.113);
      f.block(k===1?dark:mid,x,h-.17,-.39,w-.206,.043,5.246,.124);
      f.block(k===1?0x90a6b4:0xb4d3bb,x,h-.195,-.39,w-.298,.035,5.153,.128);
      for(const s of sides)lampBar(f,l,x,h-.28,-.394+s*2.341,w-.706);
    }else{
      f.box(gold,x,h-.083,-.376,.14,.109,6.038);
      f.box(0x532d20,x,h-.119,-.376,.095,.127,6.038);
    }
    pendant(f,l,k,x,h-(k===2?.139:.207),k===2?.34:-.728,k===1?.47:.297);
  }
  for(const s of sides){
    f.box(dark,0,h-.165,-.408+s*2.942,31.114,.306,.203);
    f.box(gold,0,h-.311,-.408+s*2.942,31.114,.032,.247);
  }
  finish(f,l);
}

// Velvet surround for the live mirror. The space behind the glass is
// empty so no set wall or duplicate furniture can cut into the image.
export function fitting(root,k){
  const [dark,mid,,accent]=palettes[k],x=mirrorX,f=new Figure(root),l=new Figure(root);
  const velour=[0xb64142,0x953454,0x183f3b][k];
  for(const s of sides){
    f.box(mid,x+s*2.304,1.531,-5.296,.697,3.073,2.374);
    f.block(dark,x+s*2.319,1.522,glassZ,1.181,3.05,.562,.121);
    drape(f,velour,x+s*2.702,.128,glassZ+.333,-s,.873,2.876,.457);
    f.block(gold,x+s*1.784,1.453,glassZ,.131,2.884,.326,.064);
    f.box(brass,x+s*1.692,1.441,glassZ,.044,2.84,.227);
    for(let j=0;j<6;j++)oval(l,lamp,x+s*1.79,.296+j*.405,glassZ+.313,.07,.07,.073,10,5);
  }
  f.block(dark,x,2.788,glassZ,5.198,.448,.422,.124);
  f.block(gold,x,2.798,glassZ+.213,2.751,.368,.041,.151);
  label(root,'F I T T I N G     •     0'+(k+1),x,2.798,glassZ+.239,2.701,.308,0,dark,pearl,'Georgia');
  f.box(gold,x,2.554,glassZ,3.512,.052,.416);
  f.box(gold,x,.071,glassZ,3.582,.079,.24);
  f.box(dark,x,2.635,-5.327,4.446,.157,2.217);
  for(const [r,y,c] of [[1.628,.018,dark],[1.584,.023,gold],[1.536,.028,k===0?mid:k===1?0x768aa7:0xba6e54]])
    ellipse(f,c,x,y,-2.128,r,r+.41,.004,40);
  finish(f,l);
}

// Luggage, textiles and hat-box millinery each occupy their own depth at
// the ends of the hall. The aisle across their fronts stays open.
function bundles(f,k,x,y,z,n){
  const [dark,mid,pale,accent]=palettes[k];
  for(let j=0;j<n;j++){
    const c=[mid,pearl,accent,dark][j%4],v=y+.198*j;
    if(k===0){
      f.block(c,x+.018*sin(j*2),v+.098,z,.823,.19,.57,.31);
      f.box(0xffe4b1,x-.112,v+.101,z,.09,.203,.584);
    }else if(k===1){
      drum(f,c,x,y+.396*j,z,.356,.355,.356,14);
      drum(f,pearl,x,y+.396*j+.343,z,.372,.049,.375,14);
      f.box(gold,x,y+.396*j+.179,z+.355,.193,.081,.027);
    }else{
      f.block(c,x,v+.096,z,.856,.186,.61,.125);
      f.block(pearl,x,v+.174,z,.888,.048,.622,.153);
      f.box(gold,x,v+.082,z+.306,.232,.071,.019);
    }
  }
}
// Side showcases. Three individual velvet bays in the old parcel alcove,
// with a continuous stone sill and a shallow pelmet concealing the light.
function sideCase(root,f,l,k,bay){
  const {side,title}=bay,x=cabinetX*side,y=k?.723:.814;
  const [dark,mid,pale,accent]=palettes[k];
  f.block(dark,x,1.55,-5.486,2.757,3.084,1.14,.11);
  f.box(mid,x,1.724,-4.897,2.698,2.192,.08);
  for(let i=-1;i<=1;i++){
    const u=x+i*.798;
    const velvet=[0x218677,0xcc7e81,0xc18856][k];
    f.box(velvet,u,1.48,-4.807,.76,1.608,.066);
    for(let j=0;j<12;j++){
      const edge=t=>[u+.38*cos(t*PI/12),2.284+.249*sin(t*PI/12),-4.774];
      f.tri(velvet,[u,2.284,-4.774],edge(j),edge(j+1));
    }
    trim(f,gold,u,2.284,-4.771,.369,.236,.022,.031,12);
    for(const s of sides)f.box(gold,u+s*.38,1.554,-4.754,.022,1.46,.035);
    f.block(mid,u,.412,-3.672,.747,.434,.092,.04);
    rail(f,gold,u,.466,-3.582,.283,.029);
  }
  f.block(dark,x,y/2,-4.288,2.704,y-.16,1.186,.073);
  f.block(ink,x,.052,-4.288,2.621,.092,1.12,.064);
  f.block(gold,x,y-.113,-4.288,2.716,.069,1.242,.095);
  f.block(pearl,x,y-.043,-4.288,2.809,.086,1.335,.111);
  for(const s of sides){
    f.block(dark,x+s*1.301,1.674,-4.409,.142,2.094,1.107,.059);
    f.box(gold,x+s*1.301,1.675,-3.847,.033,2.08,.023);
  }
  // Keep the entire name below the lower crossbeam on the top floor.
  const edge=k===2?2.578:2.658,depth=k===2?.314:.409;
  const centre=edge+depth/2;
  f.block(accent,x,centre,-4.236,2.791,depth,1.389,.136);
  f.block(gold,x,edge-.014,-4.236,2.774,.043,1.334,.081);
  lampBar(f,l,x,edge-.053,-3.951,2.388);
  label(root,title.split('').join(' '),x,centre+.003,-3.531,2.484,k===2?.268:.302,0,accent,pearl,'Georgia');
}

export function returns(root,k,h){
  const [dark,mid,pale,accent]=palettes[k],f=new Figure(root),l=new Figure(root);
  for(const s of sides){
    const bay=specials[k].find(b=>b.side===s);
    if(bay)sideCase(root,f,l,k,bay);
    else{
      const x=13.355*s;
      f.box(dark,x,1.528,-5.508,3.874,3.05,1.625);
      f.box(k===2?0x774323:mid,x,1.766,-4.654,3.537,2.3,.139);
      for(let j=0;j<2;j++){
        const y=.676+j*1.028;
        f.block(pearl,x,y,-4.174,3.596,.099,.87,.091);
        f.box(gold,x,y-.036,-3.734,3.528,.042,.024);
        for(let i=-1;i<=1;i++)bundles(f,k,x+1.081*i,y+.05,-4.189,k===1?1+(i!==j):2+(i+2*j+3)%3);
        lampBar(f,l,x,y+.959,-3.816,3.398);
      }
      f.block(dark,x,.376,-4.336,3.684,.633,1.226,.107);
      for(const i of [-1,1]){
        border(f,gold,x+i*.876,.368,-3.702,1.679,.442,.025);
        rail(f,brass,x+i*.876,.418,-3.637,.392,.031);
      }
      label(root,k===0?'P A R C E L S':k===1?'H A T    B O X E S':'D E S P A T C H',x,2.876,-4.673,3.174,.251,0,dark,pearl,'Georgia',384);
    }
    // A period seat with shaped wood ends and a case left behind.
    const u=14.703*s;
    f.block(dark,u,.175,-.245,1.289,.292,4.438,.31);
    f.block(accent,u,.403,-.245,1.265,.239,4.461,.269);
    for(let i=-4;i<=4;i++){
      f.block(k===1?0xb55160:mid,u+s*.435,.796,-.245+i*.469,.356,.756,.461,.183);
      oval(f,gold,u+.243*s,.885,-.245+i*.469,.021,.036,.036,7,4);
    }
    for(const j of [-1,1])f.block(dark,u,.616,-.245+2.115*j,1.258,.521,.236,.331);
    bundles(f,k,u-.172*s,.53,-1.618,k===1?1:2);
    // The framed graphic is on the wall behind the seat, not on the route.
    const x0=15.443*s;
    f.box(dark,x0,2.058,-.268,.092,1.263,3.329);
    panel(root,x0-s*.053,2.059,-.268,3.195,1.153,-s*PI/2,(c,W,H)=>{
      c.fillStyle=textColor(pale);c.fillRect(0,0,W,H);
      c.fillStyle=textColor(dark);font(c,H*.432,'Georgia','italic');c.fillText(namesFr[k],W/2,H*.607,W*.792);
      font(c,H*.107,'Arial','bold');c.fillText('M A I S O N    •    5 6',W/2,H*.24);
      c.strokeStyle=textColor(dark);c.lineWidth=2;c.strokeRect(7,7,W-14,H-14);
    },384);
  }
  for(const s of sides){
    const x=s*5.928;
    // Near-side shop windows: a graphic in a gilt frame over an upholstered
    // window ledge. Each department has its own silk-screen print.
    f.box(dark,x,1.492,2.433,5.291,2.474,.152);
    border(f,gold,x,1.489,2.351,5.13,2.269,.045,.062);
    panel(root,x,1.487,2.314,4.978,2.149,PI,(c,W,H)=>{
      c.fillStyle=textColor(k===2?0xf8cc87:pale);c.fillRect(0,0,W,H);
      c.save();c.translate(W*.235,H*.502);c.rotate(-.298*s);
      const disk=(colour,x,y,w,h)=>{
        c.fillStyle=textColor(colour);c.beginPath();c.ellipse(x*H,y*H,w*H,h*H,0,0,tau);c.fill();
      };
      if(k===0){
        for(let i=-3;i<=3;i++){
          c.fillStyle=textColor(i%2?dark:accent);c.fillRect(i*H*.084,-H*.721,H*.083,H*1.44);
        }
        disk(pearl,0,0,.249,.249);disk(dark,0,0,.213,.213);
        c.fillStyle=textColor(pearl);font(c,H*.225,'Georgia','italic');c.fillText('M',0,0);
      }else if(k===1){
        disk(pearl,0,0,.42,.42);disk(dark,0,.065,.382,.092);
        c.fillStyle=textColor(dark);c.fillRect(-.207*H,-.167*H,.414*H,.219*H);
        disk(dark,0,-.162,.207,.056);c.fillStyle=textColor(accent);c.fillRect(-.207*H,-.031*H,.414*H,.07*H);
      }else{
        disk(pearl,0,0,.419,.419);
        c.fillStyle=textColor(dark);c.fillRect(-H*.197,-H*.228,H*.28,H*.471);
        disk(dark,.114,.169,.194,.079);c.fillStyle=textColor(mid);c.fillRect(-.229*H,-.287*H,H*.348,H*.083);
      }
      c.restore();c.fillStyle=textColor(dark);font(c,H*.232,'Georgia','italic');
      c.fillText(namesFr[k],W*.699,H*.518,W*.497);font(c,H*.069,'Arial','bold');
      c.fillText('M O D E    5 6     /     0'+(k+1),W*.698,H*.279);
      c.fillText(s<0?'←   L I F T':'S L I D E    →',W*.697,H*.751);
    },mobile?384:640);
    rail(f,brass,x,2.735,2.229,5.34,.041);
    for(const t of sides){
      drape(f,k===2?dark:mid,x+t*2.594,.104,2.223,-t,.703,2.613,.405,-1);
    }
  }
  finish(f,l);
}
