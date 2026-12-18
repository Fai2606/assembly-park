import * as T from '../vendor/three.module.min.js';

const {sin,cos,PI}=Math;
const {lerp,smoothstep:ease}=T.MathUtils;
const V=()=>new T.Vector3();

// Pelvis and lower ribs only. The upper chest rotates as one piece
// from the actual seated mesh.
const profile=[
  [0,-.566,.28,.115,.11],[.04,-.545,.38,.046,.183],
  [.104,-.489,.471,.012,.235],[.17,-.408,.52,.009,.268],
  [.245,-.315,.539,.009,.274],[.33,-.197,.537,.012,.271],
  [.46,-.034,.519,.009,.256],[.6,.127,.493,.018,.238],
  [.72,.257,.482,.038,.217],[.83,.369,.495,.058,.204]
];

// Accumulate normals in float even when the live attribute is packed.
export function surface(mesh,bands=false){
  const g=mesh.geometry,{position:p,normal:n}=g.attributes;
  if(!g.boundingSphere)g.computeBoundingSphere();
  const base=p.clone(),norm=n.clone(),bound=g.boundingSphere.clone();
  const calc=new T.BufferGeometry().setIndex(g.index).setAttribute('position',p);
  // As in finishBands, a change in coat colour splits vertices, not
  // the lighting. Remap the normal indices once for each seated limb.
  const weld=bands?new Uint16Array(p.count):null;
  if(weld){
    const seen=new Map();
    for(let i=0;i<p.count;i++){
      const key=p.getX(i)+','+p.getY(i)+','+p.getZ(i);
      if(!seen.has(key))seen.set(key,i);
      weld[i]=seen.get(key);
    }
    calc.setIndex(Array.from(g.index.array,i=>weld[i]));
  }
  const v=V(),u=V();
  function finish(blend,amount){
    calc.computeVertexNormals();
    for(let i=0;i<n.count;i++){
      v.fromBufferAttribute(amount===1?norm:n,i);
      v.lerp(u.fromBufferAttribute(calc.attributes.normal,weld?weld[i]:i),blend).normalize();
      n.setXYZ(i,v.x,v.y,v.z);
    }
    p.needsUpdate=n.needsUpdate=true;
    g.computeBoundingSphere();
    g.boundingSphere.union(bound);
  }
  return {base,p,finish,restore(){
    p.array.set(base.array);n.array.set(norm.array);
    p.needsUpdate=n.needsUpdate=true;
    g.boundingSphere.copy(bound);
  }};
}

function chest(cat,torso,H,W,L){
  const {base,p,finish}=surface(torso),target=p.clone();
  const uv=torso.geometry.attributes.uv,ring=cat.bobtail?24:22;
  const blend=new Float32Array(p.count);
  let pivot=0;
  while(uv.getX(pivot)<.755)pivot+=ring;
  const py=(base.getY(pivot)+base.getY(pivot+ring/2))*.5,pz=base.getZ(pivot);
  const throat=new Float32Array(p.count);
  for(let i=0;i<p.count;i++){
    const station=uv.getX(i);
    let j=1;
    while(j<profile.length-1&&station>profile[j][0])j++;
    const a=profile[j-1],b=profile[j],f=(station-a[0])/(b[0]-a[0]);
    const at=k=>lerp(a[k],b[k],f);
    const cap=i>=p.count-2,theta=2*PI*(i%ring)/ring;
    const u=cap?0:sin(theta),v=cap?0:cos(theta);
    const belly=ease(-v,.18,.9);
    const y=lerp(at(3),at(2),.5+.5*v)
      -.046*belly*(1+v)*(1-ease(station,.42,.8));
    blend[i]=ease(station,.54,.824);
    throat[i]=ease(station,.825,1);
    // Flatten only the ginger's back above the contact surface. Keep the wrist and neck anchors.
    const rib=cat.build===0?1-ease(station,.48,.75):0;
    target.setXYZ(i,u*at(4)*W*(1+.024*rib),(y-.27-.046*rib*ease(y,.065,.54))*H,at(1)*L);
  }
  let clearance=0;
  return function lower(down,amount,shift,hug,breath,changed){
    torso.rotation.x*=1-down;
    const angle=torso.rotation.x;
    if(changed){
      const source=amount===1?base.array:p.array;
      let low=Infinity;
      const c=cos(angle),s=sin(angle);
      const turn=.29*down,co=cos(turn),sn=sin(turn);
      const hingeY=lerp(py,-.012*H,down),hingeZ=lerp(pz,.31*L,down);
      // Counter-rotate the collar with the skull. The closing fan at
      // the neck belongs inside the head throughout the bend.
      const tilt=(cat.bobtail?.76:.65)*down,ct=cos(tilt),st=sin(tilt);
      for(let i=0;i<p.array.length;i+=3){
        const q=blend[i/3],y=source[i+1]-py,z=source[i+2]-pz;
        p.array[i]=lerp(source[i],target.array[i],down*(1-q));
        p.array[i+1]=lerp(lerp(source[i+1],target.array[i+1],down),hingeY+co*y+sn*z,q);
        p.array[i+2]=lerp(lerp(source[i+2],target.array[i+2],down),hingeZ-sn*y+co*z,q);
        if(throat[i/3]){
          const dy=p.array[i+1]-hingeY,dz=p.array[i+2]-hingeZ-.062*L;
          p.array[i+1]+=throat[i/3]*((ct-1)*dy+st*dz);
          p.array[i+2]+=throat[i/3]*((ct-1)*dz-st*dy);
        }
        low=Math.min(low,c*p.array[i+1]-s*p.array[i+2]);
      }
      // The pelvis rolls over the folded hocks. Press the lower flank
      // against their contact patch while the shoulder sinks ahead of it.
      const load=sin(PI*down);
      // The rear arc rotates about the sacrum. Keep the coat covering
      // the base of the tail while the front half pivots down.
      const roll=(cat.build===0?.094:cat.bobtail?.045:cat.build===3?.015:0)*L*load*ease(down,.12,.5);
      for(let i=0;i<p.array.length;i+=3){
        const y=p.array[i+1],z=p.array[i+2];
        const dy=c*y-s*z-low,at=(s*y+c*z)/L;
        const settle=load*(1.71-.71*load)*(1-ease(at,-.107,.194))*(1-ease(dy,.03,.239*H))*dy;
        const back=roll*(1-ease(dy,.17*H,.49*H))*(1-ease(at,-.43,-.16));
        p.array[i+1]-=c*settle+s*back;
        p.array[i+2]+=s*settle-c*back;
        p.array[i]*=1-.086*load*(1-ease(at,-.16,.32))*(1-blend[i/3]);
      }
      clearance=.006*H-low;
      finish(ease(down,0,.22),amount);
    }
    const arc=sin(PI*down);
    torso.position.x+=shift;
    torso.position.z+=.003*L*arc;
    // Once the elbows open let the rib cage rise with the pelvis.
    // A partial lie-down can be interrupted with its chest still high.
    const load=lerp(amount*amount,1,down);
    torso.position.y=lerp(torso.position.y,clearance-cat.height+breath+.004*(1-hug)*down,load);
  };
}

// The pad turns in behind the wrist. Positions and angles control
// the curl. The last station is the original shoulder attachment.
const tucked=[
  [.072,.119,.3,-3.858],
  [.084,.111,.328,-3.34],
  [.098,.099,.352,-2.879],
  [.112,.08,.361,-2.51],
  [.131,.064,.35,-1.94],
  [.144,.063,.299,-1.53],
  [.155,.098,.22,-.96],
  [.156,.163,.205,-.26],
  [.151,.227,.214,.21],
  [.133,.299,.239,.4],
  [.069,.382,.256,.45]
];
// Small local spread of the coat where the folded wrist carries weight.
// Relative to each animal's seated section, taper to zero on both sides.
const softness=[.012,.035,.026,.008];

// Cut the original sole, sock and pads at the wrist. Close the cut at
// a small crown, then move this mesh as one rigid part in body units.
// The opposite end of the joint belongs to the arm, with no shared skin.
function pawJoint(mesh,base,sole,first,range){
  const g=mesh.geometry,{index,attributes:{color}}=g;
  const hip=mesh.parent,vertices=[],colours=[],faces=[],map=new Map();
  const v=V(),c=V(),hub=V();
  const emit=(p,k)=>{
    vertices.push(p.x,p.y,p.z);
    c.fromBufferAttribute(color,k);colours.push(c.x,c.y,c.z);
    return vertices.length/3-1;
  };
  const original=k=>{
    if(!map.has(k)){
      v.fromBufferAttribute(base,k).sub(sole).multiply(hip.scale);
      map.set(k,emit(v,k));
    }
    return map.get(k);
  };
  const end=first+13*84+36;
  for(let i=0;i<first+3*84;i++)faces.push(original(index.getX(i)));
  for(let i=end;i<index.count;i++)faces.push(original(index.getX(i)));
  const top=Array.from({length:14},(_,i)=>original(index.getX(first+2*84+1+6*i)));
  for(const id of top)hub.add(v.fromArray(vertices,id*3));
  hub.multiplyScalar(1/14);hub.y+=.014*hip.scale.y;
  const crown=emit(hub,index.getX(first));
  for(let i=0;i<14;i++)faces.push(crown,top[(i+1)%14],top[i]);
  const geo=new T.BufferGeometry().setIndex(faces)
    .setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    .setAttribute('color',new T.Float32BufferAttribute(colours,3));
  geo.computeVertexNormals();geo.computeBoundingSphere();
  const palm=new T.Mesh(geo,mesh.material),unit=new T.Group();
  unit.scale.setScalar(1).divide(hip.scale);
  palm.name='Front paw';
  palm.renderOrder=mesh.renderOrder;
  palm.layers.mask=mesh.layers.mask;
  palm.castShadow=mesh.castShadow;palm.receiveShadow=mesh.receiveShadow;
  unit.add(palm);
  return {palm,show(){
    if(unit.parent)return;
    hip.add(unit);
    // The separate palm carries Gugu's pads. The original three rows
    // now close the forearm into a round cap under the paw fur.
    g.setDrawRange(0,end);
  },hide(){
    if(!unit.parent)return;
    unit.removeFromParent();
    g.setDrawRange(range.start,range.count);
  }};
}

// The carpus turns inward around the edge of the opposite planted paw.
// Offsets keep the sock rings on the inside of the elbow-to-wrist arc.
const wristArc=[
  [-.052,.008,-.062],[-.032,.007,-.051],[-.002,.017,.009],
  [.015,.008,.03],[.008,0,.01]
];
function foreleg(cat,leg,H,W,L){
  const {hip,rows}=leg,mesh=hip.children[0],g=mesh.geometry;
  const {base,p,finish}=surface(mesh,true);
  const side=Math.sign(hip.position.x),first=cat.bobtail?36:42;
  const sx=hip.scale.x,sy=hip.scale.y,sz=hip.scale.z,origin=hip.position;
  const section=new Uint8Array(p.count);
  const rings=rows.map(()=>({rest:V(),at:V(),q:new T.Quaternion()}));
  const v=V(),u=V(),toe=V(),euler=new T.Euler(),pitchAxis=V().set(1,0,0);
  const idx=g.index.array;
  for(let j=0;j<14;j++){
    const at=first+84*Math.max(j-1,0)+(j?1:0);
    for(let k=0;k<14;k++){
      const vertex=idx[at+k*6];
      rings[j].rest.add(v.fromBufferAttribute(base,vertex));
      if(j<13)for(let m=0;m<6;m++)section[idx[first+84*j+k*6+m]]=j+(m===1||m===2||m===4?1:0);
    }
    rings[j].rest.multiplyScalar(1/14);
  }
  // The end fan can have its own split vertices. Keep the pads on ring 0.
  for(let i=first+13*84;i<first+13*84+36;i++)section[idx[i]]=13;
  const range=leg.booted?{start:0,count:Infinity}:{...g.drawRange};
  const paw=pawJoint(mesh,base,rings[0].rest,first,range);
  const rig={before:p.clone(),shoe,weight:0,angle:0,palm:paw.palm,range};
  // A booted cat rests on open paws. Keep the sole and toe rigid and
  // ease the leather above the ankle back towards the low forearm.
  function shoe(attr,i,x,h,z){
    const angle=rig.angle*ease(h,.064,.17);
    const y=(h-.06)*sy,a=cos(angle),b=sin(angle);
    v.set(x*sx,.06*sy+y*a+z*sz*b,(z*a-.047)*sz-y*b).add(toe);
    v.y=Math.max(0,v.y-(cat.bobtail?.004*sy:0));
    v.sub(origin);v.y-=cat.body.position.y;v.divide(hip.scale);
    v.lerp(u.fromBufferAttribute(attr,i),1-rig.weight);
    attr.setXYZ(i,v.x,v.y,v.z);
  }
  // Derive each wrist-to-elbow span from the seated cat in ground
  // coordinates. All five builds retain their own proportions.
  const start=rings.map(r=>{
    const center=r.rest.clone().multiply(hip.scale).add(origin);
    center.y+=cat.height;
    return center;
  });
  const wrist=3,elbow=9,shoulder=13;
  const radius=start[wrist].distanceTo(start[elbow]);
  const native=Math.hypot((rows[9][0]-rows[3][0])*sy,(rows[9][1]-rows[3][1])*sz,
    ((rows[9][5]||0)-(rows[3][5]||0))*sx);
  const upper=start[elbow].distanceTo(start[shoulder]);
  const angle=(a,b)=>Math.atan2(start[b].z-start[a].z,start[b].y-start[a].y);
  const foreAngle=angle(wrist,elbow),upperAngle=angle(elbow,shoulder);
  const joint=V(),end=V(),root=V();
  const placeT=rings.map((_,j)=>j<=wrist?0:j<=elbow?
    (start[j].y-start[wrist].y)/(start[elbow].y-start[wrist].y):
    (start[j].y-start[elbow].y)/(start[shoulder].y-start[elbow].y));
  const variation=start.map((center,j)=>{
    const lo=j<=elbow?wrist:elbow,hi=j<=elbow?elbow:shoulder;
    return center.clone().sub(V().lerpVectors(start[lo],start[hi],placeT[j]));
  });
  function place(down,reach,curl,lift,amount,brace){
    leg.loaf=rig;
    const gate=amount===1?1:ease(amount,.46,.99);
    rig.weight=ease(reach+down,0,.33)*gate;
    rig.before.array.set(amount===1?base.array:p.array);
    const turn=leg.booted?0:ease(curl,.02,.98);
    const split=!leg.booted&&gate>0;
    if(split)paw.show();else paw.hide();
    // Evaluate the existing shoulder track first. Shortening the reach
    // of the feet must not move the shoulder or change its timing.
    const tip=cat.bobtail?.54:.563,openToe=tip*L;
    const fold=.57*down+.43*reach;
    const load=sin(PI*down);
    const liftY=.048*lift;
    // Bring the wrist along with the paw and hinge it just above the
    // pads. The paw stays level while it carries the chest.
    toe.copy(start[0]);
    toe.x=lerp(toe.x,side*.125*W,reach)+side*.018*lift;
    toe.y+=liftY;
    toe.z=lerp(toe.z,openToe,reach);
    joint.copy(start[wrist]).sub(start[0]);
    joint.z=lerp(joint.z,-.063*sz,fold);
    joint.y=lerp(joint.y,(leg.booted?.102:.072)*sz,fold);
    joint.add(toe);
    // Drive elbow flexion by the lowering chest and that paw's own
    // reach. Neither endpoint travels independently of the other.
    const support=(leg.booted?.115:.087)*Math.max(.91,sz);
    end.x=lerp(start[elbow].x,side*(leg.booted?.118:.168)*W,down);
    const d=end.x-joint.x,span=Math.sqrt(Math.max(.001,radius*radius-d*d));
    const drive=lerp(foreAngle,-Math.acos(T.MathUtils.clamp((support-joint.y+liftY)/span,-.12,.23)),fold);
    end.y=joint.y+span*cos(drive);
    end.z=joint.z+span*sin(drive);
    // The upper arm folds back towards the shoulder under the coat.
    const track=lerp(upperAngle,.37,down)+.22*load;
    root.x=lerp(start[shoulder].x,side*.063*W,down);
    const length=lerp(upper,Math.min(upper,.346*H),down);
    root.y=end.y+length*cos(track);
    root.z=end.z+length*sin(track);
    // The seated skin is stretched vertically to support the upright
    // chest. Return to the standing radius as the elbow bends. Keep
    // the wrist and heel of the independent paw in contact.
    const back=(tip-(leg.booted?.506:cat.bobtail?.441:.46))*L*reach;
    toe.z-=back;toe.y-=.011*lift;
    joint.z-=back;joint.y-=.011*lift;
    if(!leg.booted){
      joint.z+=.016*sz*fold;
      joint.y-=(cat.bobtail?.017:.009)*sz*fold;
    }
    const bone=lerp(radius,native,ease(fold,0,.8));
    // The elbows roll out alongside the rib cage as weight comes off
    // the upright forelegs. Preserve length in all three dimensions.
    const roll=ease(down,.015,.315)*(1-ease(down,.32,1));
    end.x+=side*.046*W*roll;
    const extent=Math.sqrt(Math.max(.001,bone*bone-(end.x-joint.x)**2));
    const pitch=drive+(leg.booted?.08:.162)*down;
    end.y=joint.y+extent*cos(pitch);
    end.z=joint.z+extent*sin(pitch);
    const incline=Math.atan2(root.z-end.z,root.y-end.y);
    rig.angle=-.68*drive;
    // Roll the pad behind the carpus. The palm goes round the
    // underside, with its own pivot and firm silhouette throughout.
    const arc=sin(PI*turn);
    // The four long socks meet a lower instep than the tabby's.
    // Roll their wrist cap flush with the rigid palm while it rests
    // flat. Release the taper before the paw folds underneath.
    const instep=split&&!cat.bobtail?gate*ease(fold,0,.96)*(1-ease(turn,0,.43)):0;
    if(split){
      const palm=paw.palm;
      // Ease the heel forward into the lower edge of the bib as the
      // toes roll back. The rounded pad still overlaps the carpus.
      const show=ease(turn,.52,1);
      palm.quaternion.setFromEuler(euler.set(2.84*turn-(cat.bobtail?.33:.28)*show,
        -side*(.35*turn+.54*arc+.05*show),-side*.26*arc,'YZX'));
      palm.position.set(lerp(toe.x,side*.063*W,turn)-side*.043*arc,
        toe.y+.128*turn+.03*arc,lerp(toe.z,.251*L,ease(curl,.03,.776)));
      // Roll the wrist under the bib, leaving a short arc of the heel
      // exposed. Only the palm turns out. Its size stays constant.
      palm.position.x+=side*show*(cat.build===0?.021:.044)*W;
      palm.position.z+=show*(cat.bobtail?.103:.083)*L;
      palm.position.y-=show*(cat.bobtail?.022:cat.build===0?.025:.03);
      if(turn){
        const pad=palm.geometry.attributes.position;
        let floor=Infinity;
        for(let i=0;i<pad.count;i++)floor=Math.min(floor,v.fromBufferAttribute(pad,i).applyQuaternion(palm.quaternion).y);
        palm.position.y=Math.max(palm.position.y,.003-floor);
      }
      palm.position.sub(origin);palm.position.y-=cat.body.position.y;
      if(gate<1){
        u.set(0,0,0);
        for(let i=0;i<14;i++)u.add(v.fromBufferAttribute(p,idx[first+6*i]));
        palm.position.lerp(u.multiply(hip.scale).multiplyScalar(1/14),1-gate);
        palm.position.y=Math.max(palm.position.y,start[0].y-origin.y-cat.body.position.y);
      }
    }
    const fy=Math.max(.89,Math.min(1.13,H)),scale=Math.min(1.29,W);
    for(let j=0;j<14;j++){
      const r=rings[j],f=placeT[j];
      if(j<wrist){
        r.at.copy(start[j]).sub(start[0]).add(toe);
        continue;
      }
      let a=0;
      if(j<=elbow){
        r.at.lerpVectors(joint,end,f);
        a=(pitch-foreAngle)*(j===3?.48-.3*instep:j===4?.81:1);
        if(j===elbow){
          // Round the turn across the elbow so the two inner surfaces meet.
          a=.5*(pitch-foreAngle+incline-upperAngle);
        }else if(j===8){
          a=lerp(a,incline-upperAngle,.113*down);
        }
      }else{
        r.at.lerpVectors(end,root,f);
        const flex=4*f*(1-f)*ease(down,0,.48);
        r.at.x+=side*.045*W*flex;
        r.at.z+=.051*L*flex*f;
        a=j===shoulder?track-upperAngle:lerp(incline-upperAngle,pitch-foreAngle,j===10?.14*down:0);
      }
      r.at.addScaledVector(variation[j],1-ease(fold,0,.67));
      if(leg.booted&&j>=4&&j<=6){
        const bent=rig.angle;
        const h=(leg.cuff-.06)*sy*(j===4?.46:j===5?.73:1.06);
        r.at.lerp(u.set(toe.x,toe.y+.06*sy+h*cos(bent),toe.z-.047*sz-h*sin(bent)),rig.weight);
        a=lerp(a,-bent,rig.weight);
      }
      if(leg.booted&&(j===7||j===8)){
        const cuff=rings[6].at;
        r.at.lerp(u.lerpVectors(cuff,end,j===7?.345:.653),rig.weight);
        a=lerp(a,Math.atan2(end.z-cuff.z,end.y-cuff.y),rig.weight);
      }
      const [x,y,z,bend]=tucked[j-3];
      const level=j===8?rows[j][3]*sz+.004:j===7?rows[j][3]*sz+.006:y*fy;
      r.at.lerp(u.set(side*x*scale,level,z*L),turn);
      if(j<=7){
        const [dx,dy,dz]=wristArc[j-3];
        r.at.x+=side*dx*arc;
        r.at.y+=dy*arc;
        r.at.z+=dz*arc;
      }
      const pitchAt=lerp(a,bend,turn);
      if(turn&&j<=6){
        // The carpus turns sideways before the paw disappears. Keep its
        // section normal pointing along the fold, not out through the sock.
        const inward=(arc+.42*turn)*(1-ease(j,4,7));
        r.q.setFromEuler(euler.set(pitchAt,0,-side*.85*inward,'XYZ'));
      }else r.q.setFromAxisAngle(pitchAxis,pitchAt);
    }
    if(turn){
      // Let the elbow slide back beside the ribs while the wrist
      // curls. Correct the arc length through the last part of the
      // forearm, without moving the paw, shoulder or planted wrist.
      let path=0;
      for(let j=wrist;j<elbow;j++)path+=rings[j].at.distanceTo(rings[j+1].at);
      const slide=path-bone;
      rings[8].at.z+=.38*slide;
      rings[9].at.z+=slide;
      rings[10].at.z+=.76*slide;
      rings[11].at.z+=.42*slide;
      rings[12].at.z+=.16*slide;
    }
    const src=amount===1?base:p;
    for(let i=0;i<p.count;i++){
      const j=section[i],r=rings[j];
      v.fromBufferAttribute(base,i).sub(r.rest).multiply(hip.scale);
      if(j<3&&split){
        // A rounded wrist pivots inside the thick heel of the paw.
        // The cap remains on the forearm when the toes turn in.
        const tip=rings[wrist],k=j===2?.921:j===1?.62:.255;
        v.x*=rows[wrist][2]/rows[j][2]*k;
        v.z*=rows[wrist][3]/rows[j][3]*k*(1-.19*instep);
        v.y=-(j===2?.018:j===1?.037:.048)*sy;
        v.applyQuaternion(tip.q).add(tip.at).sub(origin);
        v.y-=cat.body.position.y;v.divide(hip.scale);
        if(gate<1)v.lerp(u.fromBufferAttribute(src,i),1-gate);
        p.setXYZ(i,v.x,v.y,v.z);
        continue;
      }
      if(j>=3){
        if(j===wrist)v.z*=1-.19*instep;
        if(leg.booted&&j<=5)v.multiplyScalar(1-(j===5?.22:.46)*rig.weight);
        v.y*=1-fold;
        v.x*=1-.2*ease(j,10,13)*down;
        if(turn&&j>=5&&j<=8){
          const spread=softness[j-5]*ease(turn,.25,.95);
          v.x*=1+spread;
          v.z*=1+spread;
        }
        // Keep the end fan under the coat when the shoulder is high.
        // Only its perimeter changes, never the attachment point.
        if(j===shoulder)v.multiplyScalar(1-.72*ease(Math.max(down,reach),.035,.315));
      }
      v.applyQuaternion(r.q).add(r.at).sub(origin);
      v.y-=cat.body.position.y;v.divide(hip.scale);
      if(amount!==1)v.lerp(u.fromBufferAttribute(src,i),1-gate);
      // During the handoff to standing, let the elbow clear the chest
      // until the trunk is above it. The wrist, boot and shoulder stay put.
      if(brace&&j>6&&j<shoulder){
        v.x+=side*.052*W/sx*brace*ease(j,6,9)*(1-ease(j,10,13));
      }
      p.setXYZ(i,v.x,v.y,v.z);
    }
    finish(ease(down+reach,0,.26),amount);
  }
  return {place,clear(){paw.hide();leg.loaf=null;}};
}

// Sample an internal point in the upper rib cage from the same two
// coat sections throughout. It rotates from behind the sternum to
// above it as the cat settles. Capture the limit in the original sit.
function neckSocket(cat,torso){
  const {uv,position:p}=torso.geometry.attributes;
  const n=cat.bobtail?24:22;
  let i=0;
  while(uv.getX(i+n)<.815)i+=n;
  const s=(.815-uv.getX(i))/(uv.getX(i+n)-uv.getX(i));
  const a=V(),b=V(),u=V();
  function point(v,k){
    return v.fromBufferAttribute(p,k+n/2).lerp(u.fromBufferAttribute(p,k),.62);
  }
  function pivot(){
    return point(a,i).lerp(point(b,i+n),s).applyQuaternion(torso.quaternion).add(torso.position);
  }
  // The sitting head is a little higher. Keep the original prone
  // radius and turn the head with the chest from the first nod.
  const socket=pivot(),limit=cat.head.position.distanceTo(socket);
  const prone=limit*(1-(cat.bobtail?.326:cat.build===0?.207:.182));
  const upright=u.copy(cat.head.position);upright.y+=cat.seatLift||0;
  const seated=upright.distanceTo(socket);
  return function follow(head,down,amount){
    const root=pivot();
    // Keep the head on a short arc around the shoulders, including
    // the instant the forearms fold back and the chest comes down.
    const reach=lerp(seated,prone,down);
    u.subVectors(head.position,root).setLength(reach);
    head.position.lerp(u.add(root),amount);
  };
}

export function loafPose(cat,torso,width){
  const H=[1.391,.923,.812,1.012,1.206][cat.build],W=width/.306*[1.052,.98,.99,.976,1.022][cat.build],L=cat.length;
  const lower=chest(cat,torso,H,W,L);
  const follow=neckSocket(cat,torso);
  const restHeight=[.435,.493,.497,.468,.444][cat.build];
  const arms=cat.legs.filter(l=>l.front>0).map(l=>foreleg(cat,l,H,W,L));
  let active=false,previous=-1,lastCuff=0;
  return {get active(){return active;},
    clear(){
      active=false;previous=-1;
      cat.restPitch=cat.prone=0;
      for(const arm of arms)arm.clear();
    },
    apply(t,wake,time,amount,open=0){
      active=true;
      const cuff=cat.legs[2].cuff||0;
      const refresh=previous!==t||wake>0||open>0||cuff!==lastCuff;
      const lowered=ease(t,.09,1.46);
      const support=lowered*(1-ease(wake,.07,.555));
      // The chest follows the last supporting elbow down. Keep
      // both shoulder tracks while sharing the load on the way up.
      const slim=cat.build>0&&cat.build<4;
      const pause=(slim?.18:.044)*ease(t,.35,1.07)*(1-ease(t,1.15,1.46));
      // With both paws out, let each elbow take part of the load.
      // Starting the main lift on the second elbow keeps the ribs in
      // contact with its upper arm. A half-sit can still rise directly.
      const push=.45*ease(wake,.048,.35)+.55*ease(wake,.185,.35);
      const down=(lowered-pause)*(1-lerp(ease(wake,0,slim?.315:.365),push,ease(t,.93,1.46)));
      const hug=ease(t,2.27,4.4)*(1-ease(open,0,1));
      const breath=.005*sin(time*3);
      const brace=ease(t,.4,1.46)*ease(amount,.24,.6)*(1-ease(amount,.6,.92));
      let shift=0;
      for(let j=0;j<2;j++){
        const first=j?ease(t,.422,.723):ease(t,.113,.406);
        const second=j?ease(t,1.039,1.383):ease(t,.725,1.035);
        const portion=j?.452:.36;
        const out=first*portion+second*(1-portion);
        const tuck=ease(t,1.89+j*1.12,2.98+j*1.12);
        const retract=ease(wake,j?.188:.039,j?.352:.218);
        const reach=out*(1-retract);
        // The last paw tucked turns out first. If only one paw was
        // folded, it can already use the whole opening interval.
        // The wrist and pad already ease their own arcs. Feed them
        // an even clock so the pad does not flick out in two frames.
        const start=j?0:.39*Math.sqrt(ease(t,3.01,4.1));
        const curl=tuck*(1-T.MathUtils.clamp((open-start)/((j?.61:1)-start),0,1));
        const step=sin(PI*first)**2+.68*sin(PI*second)**2;
        const lift=step*(1-retract)+sin(PI*retract)**2+sin(PI*curl)**2*.55;
        shift+=(j?-1:1)*.027*lift;
        if(refresh)arms[j].place(support,reach,curl,lift,amount,brace);
      }
      lower(down,amount,shift,hug,breath,refresh);
      previous=t;lastCuff=cuff;
      const {head,height}=cat,arc=sin(PI*down);
      const nod=ease(t,.02,.7)*(1-ease(t,.72,1.54))*(1-ease(wake,0,.18));
      head.position.x+=shift*1.22;
      head.position.y=lerp(head.position.y,(restHeight+.013*(1-hug))*H-height+breath,down)-.032*nod+.01*arc;
      head.position.z=lerp(head.position.z,(cat.bobtail?.419:.445)*L,down)+.035*L*arc+.006*nod;
      follow(head,down,ease(amount,.72,.99));
      cat.restPitch=.135*nod+.034*down+.051*hug-.123*ease(wake,0,.13)*(1-ease(wake,.16,.48));
      cat.prone=down;
    }};
}
