import * as T from '../vendor/three.module.min.js';
import {seatedSize} from './cat-sit.js?v=65';

const {sin,cos,PI}=Math;
const {smoothstep:step,clamp,lerp}=T.MathUtils;
const windowed=(t,a,b,c,d)=>step(t,a,b)*(1-step(t,c,d));
const V=()=>new T.Vector3();
// Section tilts from the hock, across the knee, into the seated hip.
// A fixed bend plane across the fold keeps the thigh stable when its
// centres draw level, including on reversal in the middle of a scratch.
const bend=[-.51,-1.43,-2.12,-2.06,-1.39,-.91,-.69,-.59];
const sweep=[0,0,.09,.21,.38,.64,.89,1.1];
// Match the tongue tip to the live coat and paw on each build.
const shoulderReach=[.428,.257,.233,.296,.377];
const chinInset=[.038,.01,.003,.016,.048];
const wristHeight=[.064,.045,.057,.048,.042];

// The same fourteen sections carry the fur, stockings and Gugu's little
// pads. Bend their centres through the hock and elbow, then transport the
// cross sections around each bend. A direct crossfade would collapse the
// ankle halfway through a 150 degree turn.
function limb(cat,leg){
  const {hip,rows,front}=leg,mesh=hip.children[0],g=mesh.geometry;
  const {position:p,normal:n}=g.attributes;
  const before=p.clone(),saved=n.array.slice();
  const scratch=front<0,first=cat.bobtail?36:42,index=g.index.array;
  const sections=rows.map(()=>({base:V(),at:V(),dir:V(),q:new T.Quaternion()}));
  const band=new Uint8Array(p.count),order=new Uint8Array(p.count),seams=[];
  const seen=new Map();
  for(let j=0;j<13;j++){
    for(let i=0;i<14;i++){
      const at=first+84*j+i*6;
      for(let k=0;k<6;k++){
        const next=k===1||k===2||k===4;
        const a=index[at+k],row=next?j+1:j;
        band[a]=row;
        const key=row*14+(i+(k===2||k>=4?1:0))%14;
        order[a]=key%14;
        if(seen.has(key)&&seen.get(key)!==a){
          if(!seams.some(pair=>pair[1]===a))seams.push([seen.get(key),a]);
        }else seen.set(key,a);
      }
    }
  }
  // Pad centres and fans don't have a band index. Use the actual local
  // offsets in section zero to retain the relief on the underside.
  const calc=new T.BufferGeometry().setIndex(g.index).setAttribute('position',p);
  const a=V(),b=V(),v=V(),up=new T.Vector3(0,1,0);
  const orient=new T.Euler(),turn=new T.Quaternion(),inv=new T.Matrix4();
  const origin=V(),toe=V(),heel=V();
  let lift=0;
  const rig={before,get lift(){return lift;},shoe,pose,restore};
  const bound=new T.Sphere();
  function restore(){
    if(!lift)return;
    p.array.set(before.array);n.array.set(saved);p.needsUpdate=n.needsUpdate=true;
    g.boundingSphere.copy(bound);
    leg.groom=null;lift=0;
  }
  function shoe(attr,i,x,h,z){
    // Blend in the unfolded boot in paw space, then rotate. Keep the
    // tread rigid. Taper the leather back into the shin above the heel.
    a.fromBufferAttribute(attr,i).applyMatrix4(hip.matrix).sub(origin);
    b.set(x*hip.scale.x,h*(scratch?1:hip.scale.y), (z-.047)*hip.scale.z);
    a.lerp(b,step(lift,0,.56)).applyQuaternion(turn).add(toe);
    const fit=step(h,.097,.21)*step(lift,.04,.46);
    if(fit){
      b.set(x*hip.scale.x,0,z*hip.scale.z).applyQuaternion(sections[5].q);
      b.add(heel).addScaledVector(sections[5].dir,h-(scratch?.193:.164));
      a.lerp(b,fit);
    }
    a.applyMatrix4(inv);
    attr.setXYZ(i,a.x,a.y,a.z);
  }
  function pose(amount,goal,roll,pitch){
    if(amount<=0)return;
    lift=amount;
    leg.groom=rig;
    hip.updateMatrix();inv.copy(hip.matrix).invert();
    before.array.set(p.array);saved.set(n.array);
    if(!g.boundingSphere)g.computeBoundingSphere();
    bound.copy(g.boundingSphere);
    for(let j=0;j<14;j++){
      const c=sections[j].base.setScalar(0);
      const at=first+84*Math.max(0,j-1)+(j?1:0);
      for(let i=0;i<14;i++)c.add(v.fromBufferAttribute(p,index[at+6*i]));
      c.multiplyScalar(1/14).applyMatrix4(hip.matrix);
    }
    origin.copy(sections[0].base);
    toe.lerpVectors(origin,goal,lift);
    const arc=sin(PI*lift);
    toe.x+=(scratch?.151:.068)*arc;
    toe.y+=(scratch?.095:.087)*arc;
    toe.z+=(scratch?.207:.116)*arc;
    const open=step(lift,0,.56);
    turn.setFromEuler(orient.set(pitch*lift-(scratch?1.19:0)*arc,0,roll*(scratch?step(lift,0,.84):lift),'ZXY'));
    const h=cat.height;
    const [rise,depth,width]=seatedSize(cat);
    const set=(j,x,y,z)=>{
      const s=sections[j];
      s.at.copy(s.base).lerp(v.set(x,y,z),lift);
      s.at.x+=(scratch?.151:.056)*arc*(1-step(j,5,12));
      s.at.y+=.07*arc*(1-step(j,5,10));
      s.at.z+=(scratch?.069:.094)*arc*(1-step(j,5,10));
    };
    // Seat the shaft under the paw. Let the knee take only a fraction
    // of each stroke. The root of the thigh stays buried in the haunch.
    const shaft=scratch?.193:.164*hip.scale.y;
    heel.set(0,shaft,-.047*hip.scale.z).applyQuaternion(turn).add(goal);
    const cuff=sections[5];
    cuff.at.subVectors(cuff.base,origin).lerp(v.set(0,shaft,-.047*hip.scale.z),open).applyQuaternion(turn).add(toe);
    cuff.q.copy(turn);cuff.dir.copy(up).applyQuaternion(turn);
    if(scratch){
      const outside=.196+.61*width;
      const knee=.495*rise-h+.19*(goal.y+h-.677*rise);
      const ankle=goal.y-.309;
      set(6,heel.x+.029,ankle,heel.z-.018);
      set(7,heel.x+.029,ankle-.035,heel.z-.075);
      set(8,outside,lerp(ankle,knee,.36),heel.z-.146);
      set(9,outside-.012,knee,heel.z-.209);
      set(10,outside-.032,knee+.012,heel.z-.296);
      set(11,outside-.087,knee-.072,-.106*depth);
      set(12,width*.69,.317*rise-h,-.164*depth);
      set(13,width*.34,.235*rise-h,-.21*depth);
      // Guide the hock behind the boot while the stifle swings out.
      // The cuff must never point out of the leg on a partial lift.
      const guide=windowed(lift,.045,.29,.63,.988);
      const hock=sections[6].at;
      hock.lerp(v.copy(cuff.at).addScaledVector(cuff.dir,.078),guide);
      sections[7].at.lerp(v.copy(hock).addScaledVector(cuff.dir,.033).add(a.set(-.012,.018,-.052)),guide);
      sections[8].at.lerp(v.copy(sections[7].at).add(a.set(-.026,.033,-.055)),guide);
      const kneeTurn=sections[8].at;
      sections[9].at.lerp(v.copy(kneeTurn).add(a.set(-.047,.018,-.056)),guide);
      sections[10].at.lerp(v.copy(kneeTurn).add(a.set(-.103,.006,-.092)),guide);
      sections[11].at.lerp(v.copy(kneeTurn).add(a.set(-.181,-.025,-.106)),guide);
      sections[12].at.lerp(v.copy(kneeTurn).add(a.set(-.261,-.054,-.128)),guide);
    }else{
      const root=hip.position,elbowZ=root.z-.004;
      const elbowY=-h*.345;
      for(let j=6;j<=10;j++){
        const t=(j-5)/5;
        set(j,lerp(heel.x,root.x+.029,t),lerp(heel.y,elbowY,t)-.023*sin(t*PI),
          lerp(heel.z,elbowZ,t));
      }
      set(11,root.x+.01,elbowY*.72,elbowZ-.018);
      set(12,root.x-.021,elbowY*.32,root.z-.037);
      set(13,root.x-.068,.067,root.z+.006);
    }
    heel.copy(sections[5].at);
    for(let j=0;j<5;j++){
      const [y,z]=rows[j],s=sections[j];
      s.at.subVectors(s.base,origin).lerp(v.set(0,(y-rows[0][0])*(scratch?1:hip.scale.y),
        (z-rows[0][1])*hip.scale.z),open).applyQuaternion(turn).add(toe);
      s.q.copy(turn);s.dir.copy(up).applyQuaternion(turn);
    }
    for(let j=6;j<14;j++){
      const s=sections[j],last=sections[j-1];
      if(scratch){
        const extend=step(lift,.56,1);
        const angle=lerp(-1.19-.38*step(j,6,9),bend[j-6],extend)*step(lift,0,.385);
        const yaw=lerp(1.31*step(j,6,11),sweep[j-6],extend)*step(lift,0,.33);
        s.q.setFromEuler(orient.set(angle,yaw,-2.94*step(lift,0,.945),'YZX'));
        continue;
      }
      s.dir.subVectors(sections[Math.min(13,j+1)].at,last.at).normalize();
      s.dir.lerp(up,1-step(lift,0,.32)).normalize();
      s.q.setFromUnitVectors(last.dir,s.dir).multiply(last.q);
    }
    for(let i=0;i<p.count;i++){
      const j=band[i],s=sections[j];
      v.fromBufferAttribute(before,i).applyMatrix4(hip.matrix).sub(s.base);
      // The seated haunch is broad. Recover the much slimmer shin once
      // the hock swings clear of the flank.
      if(scratch&&j){
        const theta=2*PI*order[i]/14;
        const [,,w,d]=rows[j];
        v.lerp(a.set(cos(theta)*w*hip.scale.x,0,sin(theta)*Math.min(d,.118)*hip.scale.z),open);
      }
      v.applyQuaternion(s.q).add(s.at).applyMatrix4(inv);
      p.setXYZ(i,v.x,v.y,v.z);
    }
    // Lite normals can be signed bytes. Accumulate in float, merge the
    // duplicated edges at colour changes and quantise only at the end.
    calc.computeVertexNormals();
    const normals=calc.attributes.normal;
    for(const [i,j] of seams){
      v.fromBufferAttribute(normals,i).add(a.fromBufferAttribute(normals,j)).normalize();
      normals.setXYZ(i,v.x,v.y,v.z);normals.setXYZ(j,v.x,v.y,v.z);
    }
    for(let i=0;i<n.count;i++){
      v.fromBufferAttribute(n,i).lerp(a.fromBufferAttribute(normals,i),step(lift,0,.24)).normalize();
      n.setXYZ(i,v.x,v.y,v.z);
    }
    p.needsUpdate=n.needsUpdate=true;
    g.computeBoundingSphere();
  }
  return rig;
}


// A shallow scoop, rolled at the end. Only visible between the lips
// and the fur, with the root kept inside the muzzle throughout.
function tongueFor(head){
  const xyz=[],tri=[];
  const path=[[0,.019,.008,0],[.024,.032,.012,.025],[.059,.033,.012,.045],
    [.09,.029,.011,.047],[.11,.018,.008,.041],[.116,.004,.003,.036]];
  for(const [j,[down,w,d,z]] of path.entries()){
    for(let i=0;i<8;i++){
      const u=i*PI/4,m=j*8+i,k=j*8+(i+1)%8;
      xyz.push(w*cos(u),-down,z+d*sin(u));
      if(j)tri.push(m-8,k-8,m,m,k-8,k);
    }
  }
  const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(xyz,3)).setIndex(tri);
  g.computeVertexNormals();
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial({color:0xe47982,side:T.DoubleSide}));
  mesh.name='Grooming tongue';mesh.layers.mask=head.layers.mask;
  mesh.position.set(0,-.111,.224);mesh.visible=false;
  head.add(mesh);return mesh;
}

function groomPose(cat){
  const {head,body,legs,lids}=cat,torso=body.children.find(o=>o.isMesh);
  const rear=legs.find(l=>l.front<0&&l.hip.position.x>0);
  const fore=legs.find(l=>l.front>0&&l.hip.position.x>0);
  const scratchLeg=limb(cat,rear),pawLeg=limb(cat,fore);
  const neck=V(),back=V(),size=V(),look=new T.Euler(),spine=new T.Euler();
  const fold={press:0,tuck:0,pitch:0,roll:0,offset:V()};
  const target=V(),angle=new T.Euler(),q=new T.Quaternion();
  let tongue,closed=false;
  const g=torso.geometry,{position:p,normal:n}=g.attributes;
  const xyz=p.array.slice(),normals=n.array.slice(),bound=new T.Sphere();
  const temp=new T.BufferGeometry().setIndex(g.index).setAttribute('position',p);
  let curved=false;
  function bendNeck(amount){
    if(!amount)return;
    xyz.set(p.array);normals.set(n.array);curved=true;
    if(!g.boundingSphere)g.computeBoundingSphere();
    bound.copy(g.boundingSphere);
    // The shoulders stay over the feet. Move the upper rings of the
    // existing bib out under the skull rather than rotating the rump.
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const k=step(z/cat.length,.245,.534)*step(y,-.08,.24)*amount;
      p.setXYZ(i,x+k*(shoulderReach[cat.build]*.715),y+k*.041,z-k*(.049+x*.27));
    }
    temp.computeVertexNormals();
    for(let i=0;i<n.count;i++){
      target.fromBufferAttribute(n,i).lerp(qv.fromBufferAttribute(temp.attributes.normal,i),step(amount,0,.21)).normalize();
      n.setXYZ(i,target.x,target.y,target.z);
    }
    p.needsUpdate=n.needsUpdate=true;g.computeBoundingSphere();
  }
  const qv=V();

  function restore(){
    head.position.copy(neck);head.rotation.copy(look);
    torso.position.copy(back);torso.rotation.copy(spine);torso.scale.copy(size);
    if(closed){lids.release();closed=false;}
    if(tongue)tongue.visible=false;
    if(curved){
      p.array.set(xyz);n.array.set(normals);g.boundingSphere.copy(bound);
      p.needsUpdate=n.needsUpdate=true;curved=false;
    }
    scratchLeg.restore();pawLeg.restore();cat.groomFold=null;
  }
  function glance(amount,pitch,yaw,roll){
    q.setFromEuler(angle.set(pitch,yaw,roll,'YXZ'));
    head.quaternion.slerp(q,amount);
  }
  function lap(out,lick,w){
    // Withdraw the tongue first when the player interrupts the lick.
    const length=out*step(w,.76,1);
    if(length<=.002)return;
    tongue??=tongueFor(head);
    tongue.visible=true;
    tongue.scale.set(.86,1.14*length,length);
    tongue.rotation.x=.36-lick*.74;
  }
  function apply(kind,t,w){
    neck.copy(head.position);look.copy(head.rotation);
    back.copy(torso.position);size.copy(torso.scale);spine.copy(torso.rotation);
    cat.groomFold=fold;
    const s=head.scale.x;
    if(kind==='scratch'){
      // Lean on the far haunch before opening the knee. The pressure is
      // strongest under the ear, falls away on the return, then pauses
      // for one reluctant last stroke.
      const brace=w*windowed(t,0,.195,.802,1);
      const lean=w*windowed(t,.035,.235,.764,.974);
      // The planted pad now starts under the folded hock. Allow it
      // to clear the haunch before the first beat and settle after it.
      const lift=w*windowed(t,.069,.274,.746,.947);
      const blink=w*windowed(t,.124,.226,.765,.86);
      const beat=4*stepLinear(t,.26,.586)+stepLinear(t,.631,.746);
      const strike=.5-.5*cos(beat*2*PI);
      const flick=sin(beat*2*PI);
      const [rise]=seatedSize(cat);
      const drop=rise*.109*brace;
      torso.scale.z-=drop/rise;
      torso.position.y+=.014*brace-drop*.48;
      torso.position.x-=.067*brace;
      torso.rotateY((cat.build===0?.011:.059)*brace);
      const space=cat.build===0?.076:cat.bobtail?.033:.015;
      head.position.x+=(.078+space)*lean;
      head.position.y-=drop+.01*strike*lean;
      head.position.z+=.024*lean;
      glance(lean,-.325-.054*strike,-.274+.034*flick,-.59-.07*strike);
      fold.press=(.36+.06*strike)*lean;fold.tuck=(.007+.015*strike)*lean;fold.roll=-.23*lean;fold.pitch=.104*lean;
      fold.offset.set(-((cat.build===0?.119:.111)+space)*lean,.005*lean,-.021*lean);
      const reach=rear.booted?.015:0;
      target.set(.146*s+reach+.056*(1-strike)+.009*flick,-.142*s-.081*(1-strike)-reach*.46,.004+.026*flick);
      target.add(head.position);
      scratchLeg.pose(lift,target,-2.555+.143*flick,.196-.14*strike);
      if(blink){lids.closeBy(blink);closed=true;}
    }else if(kind==='flank'){
      // Turn above the near shoulder with all four paws still planted.
      // Pass through neutral even when attention was on the far side.
      const brace=w*windowed(t,0,.238,.799,1);
      const lean=w*windowed(t,.023,.296,.729,.979);
      const blink=w*windowed(t,.215,.33,.715,.85);
      const lick=(2*stepLinear(t,.294,.731))%1;
      const out=windowed(lick,.034,.33,.57,.84);
      const nod=.5-.5*cos(2*PI*lick);
      torso.rotation.y+=.044*brace;
      torso.position.x+=.009*brace;
      const curl=step(lean,.54,1);
      const reach=shoulderReach[cat.build]*lean;
      head.position.x+=reach-chinInset[cat.build]*curl;
      head.position.y+=(.012-.043*nod)*lean;
      head.position.z+=(-.084-.106*curl+.131*sin(PI*lean))*lean;
      bendNeck(lean);
      q.identity();
      head.quaternion.slerp(q,step(lean,0,.59));
      glance(lean,.31+.216*nod,2.5+.186*nod,.3+.14*nod);
      fold.press=.16*lean;fold.tuck=-.022*lean;fold.roll=-.213*lean;fold.pitch=.039*lean;
      // The wrap bears on the bib, not the jaw. Keep its front seam
      // outside the white chest as the muzzle reaches behind it.
      fold.offset.set(reach*((cat.build===0||cat.bobtail)?.605:.468)-head.position.x,
        .035*lean,(.059+.106*curl-.104*sin(PI*lean))*lean);
      if(blink){lids.closeBy(blink);closed=true;}
      lap(out,lick,w);
    }else{
      const brace=w*windowed(t,0,.181,.818,1);
      const lean=w*windowed(t,.049,.266,.739,.956);
      const lift=w*windowed(t,.089,.275,.775,.924);
      const blink=w*windowed(t,.17,.302,.719,.834);
      const beat=2*stepLinear(t,.267,.746);
      const lick=beat%1;
      const out=windowed(lick,.026,.36,.58,.858);
      const nod=.5-.5*cos(2*PI*lick);
      // Shift left over the planted wrist. The other elbow stays back
      // as the wrist comes forward and under the nose.
      torso.rotation.y-=.084*brace;
      torso.position.x-=.026*brace;
      head.position.x+=.047*lean;
      head.position.z+=.141*lean;
      head.position.y-=((cat.build===0?.189:.115)+.049*nod)*lean;
      glance(lean,.506+.184*nod,.37,.146+.084*nod);
      fold.press=.24*lean;fold.tuck=-.046*lean;fold.roll=-.044*lean;fold.pitch=.175*lean;
      fold.offset.set(-.092*lean,.097*lean,-.149*lean);
      target.set(.119*s,neck.y-(cat.build===0?.189:.115)-.526*s+.005*nod+wristHeight[cat.build],neck.z+.222);
      if(fore.booted)target.y-=.034;
      pawLeg.pose(lift,target,-.295,-1.41+.048*nod);
      if(blink){lids.closeBy(blink);closed=true;}
      lap(out,lick,w);
    }
  }
  return {restore,apply};
}
function stepLinear(t,a,b){return clamp((t-a)/(b-a),0,1);}

export function catGroom(){
  const poses=new WeakMap();
  let current=null;
  function restore(){
    current?.restore();
    current=null;
  }
  function apply(cat,kind,t,weight=1){
    restore();
    if(!(t>0&&t<1&&weight>0))return;
    if(kind!=='scratch'&&kind!=='paw'&&kind!=='flank')return;
    if(!poses.has(cat))poses.set(cat,groomPose(cat));
    current=poses.get(cat);
    current.apply(kind,t,Math.min(weight,1));
  }
  return {restore,apply,reset:restore};
}
