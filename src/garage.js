import * as T from '../vendor/three.module.min.js';
import { circusHead } from './control-room.js?v=32.9';
import { Figure } from './menagerie.js?v=31.4';

// Body shells share the same axles, propellers and dive planes.
const steel=0x879aa6,bright=0xe8eeeb,tin=0xbdc8cc,ruby=0xc4553f,
  warm=0xffedc1,slate=0x354558,red=0xd04a37,white=0xfff4da;

// Glass and framing share edges at every change in slope. Rows specify
// height, width, depth and fore/aft centre along the cabin.
const glazing=new T.MeshPhongMaterial({color:0x59b6ef,transparent:true,opacity:.255,
  specular:0xd8f5ff,shininess:55,depthWrite:false});
export function cabin(frame,rows,cut,post,centre,panes=2){
  const glass=new Figure(frame.parent);
  let lower;
  for(const [y,w,d,z] of rows){
    const x=w/2,b=d/2,l=x*(1-cut),k=b*(1-cut);
    const trim=Math.min(.042,x*.069),ring=[],ink=[];
    const add=(u,v,color)=>{ring.push([u,y,z+v]);ink.push(color);};
    for(const sign of [-1,1]){
      // Both ends of each side need their own bevel. Omitting the far
      // corner would stretch one pane diagonally across the windscreen.
      const bevel=Math.min(trim*.78,(x-l)*.4),rise=bevel*b/x;
      add(sign*(l-trim),-sign*b,null);
      add(sign*l,-sign*b,post);
      add(sign*(l+bevel),-sign*(b-rise),post);
      add(sign*x,-sign*k,null);
      for(let j=1;j<panes;j++){
        const a=k*(2*j/panes-1);
        add(sign*x,sign*(a-trim),null);
        add(sign*x,sign*(a+trim),centre);
      }
      add(sign*x,sign*k,null);
      add(sign*(l+bevel),sign*(b-rise),null);
      add(sign*l,sign*b,post);
      add(sign*(l-trim),sign*b,post);
    }
    if(lower)for(let i=0;i<ring.length;i++){
      const j=(i+1)%ring.length,m=ink[j]===null?glass:frame;
      m.tri(ink[j]??0xffffff,lower[i],ring[i],ring[j]);
      m.tri(ink[j]??0xffffff,lower[i],ring[j],lower[j]);
    }
    lower=ring;
  }
  // A dark sill inside the glass separates the upholstery from the bonnet.
  const [floor,w,d,z]=rows[0];
  const x=w/2-.012,b=d/2-.012,l=x*(1-cut),k=b*(1-cut);
  const sill=[[-l,b],[-x,k],[-x,-k],[-l,-b],[l,-b],[x,-k],[x,k],[l,b]]
    .map(([u,v])=>[u,floor+.009,z+v]);
  for(let i=1;i<7;i++)frame.tri(0x30445a,sill[0],sill[i+1],sill[i]);
  glass.finish();
  const pane=frame.parent.children.at(-1);
  pane.name='Cabin glass';pane.material=glazing;
  return pane;
}

export const bearCoats=[0xab6943,0xf2e5ce,0x58382e,0xe3a357,0x836766];

// Fixed upholstery, built into the body so it never turns with the pilot.
export function seat(f,y,z,w,h){
  // Open undersides are hidden by the sill. Build the contrast stitching
  // into the backrest instead of layering extra boxes onto each seat.
  const layer=(a,b,c,t)=>[[-a,b],[a,b],[a,c],[-a,c]].map(([x,d])=>[x*w,y+t*h,z+d*w]);
  const cap=(c,p)=>{f.tri(c,p[0],p[1],p[2]);f.tri(c,p[0],p[2],p[3]);};
  const cushion=layer(.5,-.37,.33,.17);
  f.join(0x41647a,layer(.5,-.37,.33,0),cushion);
  cap(0x6196a2,cushion);
  const back=layer(.48,.32,.47,.81),rim=layer(.415,.34,.48,.94);
  f.join(0x213956,layer(.5,.26,.44,0),back);
  f.join(0x72b5bc,back,rim);
  cap(warm,rim);
}

function bearFace(head,detail,fur){
  // A long, tapered muzzle, low ears and a heavy nape like the park bear.
  // The chin clears the wheel even in the shallowest coupe.
  const ink=0x251c23;
  head.outline(fur,[[-.464,.391,.594,.294],[-.287,.305,.745,.484],
    [-.091,.219,.822,.603],[.156,.128,.762,.565],[.279,.106,.543,.426]],.4);
  detail.outline(0xc29160,[[-.609,.425,.56,.202],[-.489,.367,.584,.312],[-.277,.335,.634,.397]],.36);
  detail.outline(ink,[[-.644,.483,.556,.151],[-.596,.443,.579,.208],[-.549,.456,.562,.203]],.43);
  for(const s of [-1,1]){
    head.rod(fur,[s*.187,.723,.022],[s*.235,.815,-.009],.091,.083,8);
    detail.rod(ink,[s*.182,.597,-.317],[s*.207,.593,-.366],.03,.027,8);
  }
}

// Street traffic uses a single mesh per species. Only the player's bear
// keeps its coat separate, so it can be recoloured when changing cars.
export function driver(kind='Bear',player=false){
  const rig=new T.Group(),detail=new Figure(rig),head=player?new Figure(rig):detail;
  rig.name=kind+' driver';
  let fur=player?0xffffff:bearCoats[1];
  if(kind==='Bear')bearFace(head,detail,fur);
  else{
    // Turn the existing passenger head from +Z to -Z, scaled under the roof.
    fur=circusHead(head,kind);
    const [size,y,z]=kind==='Monkey'?[.69,.55,-.024]:kind==='Elephant'?[.49,.574,.024]:[.431,.506,-.068];
    for(let i=0;i<head.xyz.length;i+=3){
      head.xyz[i]*=-size;
      head.xyz[i+1]=y+size*head.xyz[i+1];
      head.xyz[i+2]=z-size*head.xyz[i+2];
    }
  }
  const shirt=kind==='Lion'?0x1866a7:kind==='Monkey'?0x108986:red;
  detail.form(shirt,0,0,.076,[[-.18,.66,.44],[.077,.75,.486],[.285,.422,.369]],.44);
  if(kind==='Bear')head.form(fur,0,0,.084,[[.14,.47,.332],[.36,.605,.438],[.58,.49,.368]],.45);
  else detail.rod(white,[0,.157,.052],[0,.222,.052],.31,.29,9);
  for(const s of [-1,1]){
    detail.rod(shirt,[s*.279,.02,.065],[s*.352,.065,-.519],.151,.107,7);
    head.rod(fur,[s*.352,.065,-.482],[s*.338,.116,-.67],.107,.104,7);
    detail.rod(slate,[0,.08,-.625],[s*.345,.142,-.61],.031,.033,5);
  }
  // One continuous four-sided rim replaces twelve capped cylinders.
  const rim=(x,y,z)=>Array.from({length:12},(_,i)=>{
    const a=i*Math.PI/6;
    return [x*Math.cos(a),.08+y*Math.sin(a),-.625-.173*Math.sin(a)+z];
  });
  const rings=[rim(.385,.294,0),rim(.347,.256,.041),rim(.309,.218,0),rim(.347,.256,-.041)];
  rings.forEach((r,i)=>detail.join(0x251c23,r,rings[(i+1)%4]));
  detail.rod(slate,[0,.08,-.636],[0,-.16,-.91],.076,.048,6);
  if(player){head.smooth=true;head.finish();}
  detail.smooth=!player;
  detail.finish();
  return rig;
}

// Both belts share a single instanced strip of moving pads. Distance is
// measured along two straights and two semicircles, including in reverse.
export function caterpillars(parent){
  const frame=new T.Group();parent.add(frame);frame.name='Comet tracks';
  const m=new Figure(frame),tyre=0x17273b;
  const r=.35,axle=.827,span=2*axle,arc=Math.PI*r,lap=2*(span+arc),count=32;
  const pos=new T.Object3D(),phase=[0,0];
  const pads=new T.InstancedMesh(new T.BoxGeometry(.354,.052,.108),
    new T.MeshLambertMaterial({color:0x405168}),count*2);
  pads.instanceMatrix.setUsage(T.DynamicDrawUsage);
  pads.frustumCulled=false;frame.add(pads);
  for(const s of [-1,1]){
    const section=(x,radius)=>{
      const points=[];
      for(const end of [-1,1])for(let i=0;i<=12;i++){
        const a=i*Math.PI/12;
        points.push([x*s,end*radius*Math.cos(a),end*(axle+radius*Math.sin(a))]);
      }
      return points;
    };
    const rim=section(.989,r);
    m.join(tyre,section(.675,r),rim);
    m.join(tyre,rim,section(.989,r-.073));
    m.join(slate,section(.989,r-.073),section(.943,r-.073));
    m.block(tyre,s*.806,0,0,.262,.539,1.715,.24);
    for(const z of [-axle,-axle/3,axle/3,axle]){
      for(const [x,u,c] of [[.948,.275,tyre],[.969,.215,white],[.98,.159,red],[.996,.068,steel]])
        m.rod(c,[s*(x-(c===tyre?.28:.024)),0,z],[s*x,0,z],u,u,12);
    }
  }
  m.finish();
  return (dt,amount,speed,steer)=>{
    frame.position.y=.376+.165*amount;
    frame.scale.set(1-.16*amount,1-.32*amount,1-.13*amount);
    for(let i=0;i<2;i++){
      const s=i?1:-1;
      phase[i]=(phase[i]+dt*speed*(1-steer*s*.19)*(1-amount)+lap)%lap;
      for(let j=0;j<count;j++){
        const d=(phase[i]+j*lap/count)%lap,side=d<span+arc?1:-1;
        const t=d%(span+arc),a=Math.max(0,t-span)/r;
        const z=t<span?t-axle:axle+r*Math.sin(a);
        pos.position.set(s*.832,-side*r*Math.cos(a),side*z);
        pos.rotation.x=-a;
        pos.updateMatrix();pads.setMatrixAt(i*count+j,pos.matrix);
      }
    }
    pads.instanceMatrix.needsUpdate=true;
  };
}

export function comet(parent) {
  const m=new Figure(parent);
  m.outline(white,[[-1.617,.625,.797,.202],[-1.212,.397,1.071,1.021,red],
    [-.724,.296,1.143,1.534],[.526,.27,1.226,1.626],[.791,.28,1.178,1.556,red],
    [1.187,.309,1.087,1.344],[1.347,.379,1.003,1.174,red]],.49);
  cabin(m,[[1.06,1.296,1.771,.006],[1.371,1.162,1.402,.006],[1.588,.856,1.072,.006],
    [1.721,.448,.695,.006]],.46,white,white);
  seat(m,1.193,-.086,.565,.326);
  m.form(white,0,1.721,.006,[[0,.448,.695],[.028,.362,.587]],.46);
  for(const s of [-1,1]){
    const x=.726*s;
    m.rod(white,[x,.703,-1.121],[x,.703,1.047],.174,.239,12);
    m.rod(red,[x,.703,-1.344],[x,.703,-1.106],.023,.181,12);
    m.form(red,x,.571,.857,[[0,.27,1.48],[.41,.21,1.134,.088],[.958,.156,.478,.352],[1.139,.116,.281,.433,0,white]]);
    m.rod(red,[x,.698,.957],[x,.698,1.284],.243,.186,14);
    m.rod(slate,[x,.698,1.28],[x,.698,1.333],.169,.176,14);
    m.rod(warm,[x,.698,1.331],[x,.698,1.36],.115,.108,14);
    m.rod(red,[.854*s,.796,-.632],[.899*s,.737,.586],.051);
  }
  for(const [r,z,c] of [[.45,1.36,slate],[.383,1.389,tin],[.313,1.424,red],[.266,1.44,slate],[.176,1.448,0xf49338],[.11,1.465,warm]])
    m.rod(c,[0,.697,z-.15],[0,.697,z],r,r,18);
  m.finish();
}

// The Isetta's wide single front door, wraparound glass and tapering tail
// follow one continuous set of sections. +Z is aft.
export function isetta(parent){
  const f=new Figure(parent),glass=new Figure(parent),silver=0xbac6ce,pearl=0xeaf1f1,trim=0x344652;
  f.smooth=glass.smooth=true;
  // Insert narrow strips at each pillar, sharing both edges with the panes.
  const half=[0,1,2,3,3.75,4.12,5,6,7,8,8.18,9,10,11,11.91,12.53,13,14,15,16];
  const angles=half.concat(half.slice(1,-1).reverse().map(i=>32-i));
  const curve=v=>Math.sign(v)*Math.abs(v)**.75;
  const ring=([y,w,front,back])=>angles.map(i=>{
    const a=i*Math.PI/16,t=-curve(Math.cos(a));
    return [w*curve(Math.sin(a))*(1-.17*Math.max(0,t)**2),y,(back-front+(back+front)*t)/2];
  });
  const cap=(row,c,top=true)=>{
    for(let i=0;i<row.length;i++){
      const a=row[i],b=row[(i+1)%row.length];
      f.tri(c,[0,a[1],0],top?b:a,top?a:b);
    }
  };
  const hull=[[.31,.555,1.196,1.027],[.406,.676,1.328,1.178],
    [.627,.782,1.398,1.285],[.853,.813,1.381,1.292],[1.036,.798,1.314,1.24],
    [1.138,.779,1.259,1.186],[1.168,.78,1.243,1.168]].map(ring);
  cap(hull[0],trim,false);
  for(let i=1;i<hull.length;i++)f.join(i===6?pearl:silver,hull[i-1],hull[i]);
  let last=hull.at(-1);
  cap(last,slate);
  for(const profile of [[1.34,.765,1.148,1.061],[1.534,.725,1.004,.907],
    [1.683,.671,.864,.751],[1.743,.636,.793,.672]]){
    const row=ring(profile);
    for(let i=0;i<row.length;i++){
      const j=(i+1)%row.length;
      const mid=(angles[i]+(angles[j]||32))/2,side=Math.min(mid,32-mid);
      const post=(side>3.75&&side<4.12)||(side>8&&side<8.18)||(side>11.91&&side<12.53);
      const mesh=post?f:glass,c=post?pearl:0xffffff;
      mesh.tri(c,last[i],row[i],row[j]);
      mesh.tri(c,last[i],row[j],last[j]);
    }
    last=row;
  }
  for(const profile of [[1.782,.652,.815,.693],[1.848,.593,.734,.622],
    [1.885,.493,.575,.474],[1.904,.478,.555,.45]]){
    const row=ring(profile);
    f.join(profile[0]>1.89?trim:silver,last,row);last=row;
  }
  cap(last,trim);
  glass.finish();
  const pane=parent.children.at(-1);
  pane.name='Cabin glass';pane.material=glazing;
  seat(f,1.171,-.146,.684,.374);

  // Rolled mudguards wrap the front tyres. The narrow rear axle tucks
  // under the body, leaving a distinctive pear-shaped plan view.
  for(const s of [-1,1]){
    const arch=(x,r)=>Array.from({length:15},(_,i)=>{
      const a=i*Math.PI/14;
      return [x*s,.376+r*Math.sin(a),-.751+s*r*Math.cos(a)];
    });
    let prev=arch(.993,.399);
    for(const [width,radius] of [[1,.44],[.951,.485],[.85,.527],[.53,.531]]){
      const band=arch(width,radius);
      for(let j=0;j<14;j++){
        f.tri(silver,prev[j],band[j],band[j+1]);
        f.tri(silver,prev[j],band[j+1],prev[j+1]);
      }
      prev=band;
    }
    const lamp=(z,u,r,d,c)=>f.rod(c,[.825*s,1.055,z],[.825*s,1.055,u],r,d,14);
    f.rod(silver,[s*.658,1.028,-.68],[s*.82,1.055,-.746],.109,.12,10);
    lamp(-.636,-.811,.042,.159,silver);lamp(-.811,-.951,.159,.17,silver);
    lamp(-.951,-1.009,.18,.162,bright);lamp(-1.009,-1.044,.139,.091,warm);
    // Trace the shut line from the base of the windscreen to the bumper.
    const seam=hull.map(row=>row[s>0?4:row.length-4]);
    for(let i=2;i<seam.length;i++)f.rod(steel,seam[i-1],seam[i],.012,.012,5);
    for(const k of [-1,1]){
      const edge=hull[1],at=j=>{
        const [x,,z]=edge[(j+edge.length)%edge.length];
        return [x*1.09,.435,z*1.078];
      };
      for(let i=0;i<5;i++){
        const j=(k>0?19:0)+s*i;
        f.rod(bright,at(j),at(j+s),.04,.04,7);
      }
      f.rod(steel,[s*.4,.434,k*1.092],[s*.4,.434,k*(k>0?1.211:1.361)],.037);
    }
    f.rod(bright,[s*.526,.716,1.029],[s*.556,.716,1.115],.112,.107,12);
    f.rod(ruby,[s*.556,.716,1.115],[s*.56,.716,1.155],.086,.063,12);
    for(let j=0;j<4;j++)f.rod(trim,[s*.072,.833+.057*j,1.296-j*.012],
      [s*.351,.833+.057*j,1.251-j*.012],.016,.016,6);
  }
  f.rod(bright,[-.425,1.036,-1.251],[-.213,1.036,-1.317],.027);
  f.rod(steel,[.445,1.174,-1.147],[-.174,1.247,-1.228],.015);
  f.rod(trim,[-.315,1.225,-1.211],[.116,1.278,-1.211],.014);
  f.rod(bright,[0,.967,-1.337],[0,.967,-1.369],.068,.068,14);
  f.rod(0x276298,[0,.967,-1.369],[0,.967,-1.374],.048,.048,12);
  for(const [k,z] of [[-1,-1.393],[1,1.284]]){
    f.block(slate,0,.637,z,.47,.166,.039,.17);
    f.box(white,0,.637,z+.024*k,.311,.061,.018);
  }
  f.finish();
  parent.children.at(-1).material=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,
    specular:0x56616a,shininess:32});
}
