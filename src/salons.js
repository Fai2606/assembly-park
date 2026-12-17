import * as T from '../vendor/three.module.min.js';
import {localMaterial} from './rooms.js?v=38';
import {Figure,group,finish,drum,oval,hose,panel,mobile,PI,sin,cos,
  pearl,alabaster,silver,gold,brass,lamp,ink,names,palettes,sides,textColor,font,
  label,rail,lampBar,mirrorX,glassZ,liftX,liftPad} from './maison.js?v=56';
import {collection} from './boutiques.js?v=56';
import {envelope,fitting,returns} from './interiors.js?v=56';

function shell(root,k,h){
  const [dark,mid,pale]=palettes[k],f=new Figure(root),l=new Figure(root);
  envelope(root,k,h);
  // Rear of the window display has its own small identity plate.
  let prev=-15.57;
  for(const [x,w] of [[-10.8,1.5],[0,2.46],...(k===2?[[10.8,1.51]]:[]),[15.57,0]]){
    const a=x-w,d=a-prev;
    f.box(pale,prev+d/2,h/2,2.617,d,h,.118);
    f.box(dark,prev+d/2,.142,2.532,d,.284,.122);
    f.box(gold,prev+d/2,.288,2.51,d,.042,.141);
    for(let n=1;n<Math.ceil(d/1.34);n++){
      const u=prev+d*n/Math.ceil(d/1.34);
      f.box(pearl,u,h/2,2.545,.046,h,.041);
      f.box(mid,u+.048,h/2,2.55,.022,h,.035);
    }
    prev=x+w;
  }
  for(const s of sides){
    f.block(dark,2.456*s,1.521,2.58,.196,3.04,.29,.04);
    f.box(gold,2.453*s,1.49,2.404,.043,2.89,.05);
    if(k&&s===1){
      f.box(pearl,0,1.35,2.447,4.83,.036,.026);
      f.box(dark,0,.294,2.47,4.95,.54,.18);
      f.box(mid,0,.59,2.499,4.93,.068,.25);
    }
  }
  f.box(dark,0,h/2+1.464,2.528,5.11,h-2.926,.282);
  label(root,k?'MODE    56':'EXIT     ↓',0,2.98,2.358,2.17,.264,PI,dark,pearl);
  for(const [x,c,title] of [[-10.8,ink,'SILVER   /   G'],...(k===2?[[10.8,0x254c91,'BLUE   /   G']]:[])]){
    for(const s of sides){
      f.block(c,x+1.435*s,1.31,2.539,.186,2.604,.4,.052);
      f.box(gold,x+1.43*s,1.333,2.308,.049,2.366,.081);
      for(let j=0;j<6;j++)oval(l,lamp,x+1.436*s,.349+j*.386,2.248,.043,.043,.039,8,4);
    }
    f.block(c,x,2.758,2.478,3.046,.454,.442,.036);
    label(root,title,x,2.74,2.231,2.439,.32,PI,c,pearl);
    f.block(c,x,.019,1.517,2.49,.014,1.948,.14);
    for(let i=0;i<2;i++)for(const s of sides)
      f.rod(pearl,[x+s*.315,.028,.954+i*.482],[x,.028,1.23+i*.482],.042);
  }
  finish(f,l);
}

// The park combines scenery into spatial batches outside the building
// hierarchy. Keep the neighbouring blocks that can appear in a doorway.
// Test them against the openings at the far wall, not the entire camera.
function shopWindows(k,w,h,cy,reach){
  const openings=[[-10.8,1.44,2.81],[0,2.42,3.06]];
  if(k===2)openings.push([10.8,1.44,2.81]);
  const project=new T.Matrix4(),portal=new T.Frustum(),center=new T.Vector3();
  const wall=2.58-glassZ;
  // A street camera can see the pane only through an opening in the facade.
  // Check the whole projected rectangle, never the position of the cat.
  function visible({x,y,z}){
    if(z<=wall)return true;
    const t=wall/z,u=mirrorX+x*t,v=cy+y*t;
    return v+(1-t)*h/2>=0&&openings.some(([a,r,rise])=>
      Math.abs(a-u)<=r+(1-t)*w/2&&v-(1-t)*h/2<=rise);
  }
  let blocks;
  function include(stage,eye,building,x,y,d){
    const depth=d+wall,view=depth/d;
    if(!blocks){
      blocks=[];
      center.setFromMatrixPosition(building.matrixWorld);
      for(const block of building.parent.children){
        if(!block.isMesh||block.isInstancedMesh)continue;
        const g=block.geometry;
        if(!g.boundingSphere)g.computeBoundingSphere();
        const sphere=g.boundingSphere.clone().applyMatrix4(block.matrixWorld);
        if(sphere.radius>53||sphere.center.distanceTo(center)>reach+10)continue;
        if(!g.boundingBox)g.computeBoundingBox();
        blocks.push({block,bounds:g.boundingBox.clone().applyMatrix4(block.matrixWorld)});
      }
    }
    eye.updateMatrixWorld();
    for(const [u,r,rise] of openings){
      const left=Math.max((x-w/2)*view,x+mirrorX-u-r),right=Math.min((x+w/2)*view,x+mirrorX-u+r);
      const top=Math.min((h/2-y)*view,rise-cy-y),bottom=Math.max((-h/2-y)*view,-cy-y);
      if(left>=right||bottom>=top)continue;
      project.makePerspective(left,right,top,bottom,depth,d+reach);
      portal.setFromProjectionMatrix(project.multiply(eye.matrixWorldInverse));
      for(const {block,bounds} of blocks){
        if(block.visible&&portal.intersectsBox(bounds)&&!stage.children.includes(block))
          stage.children.push(block);
      }
    }
  }
  return {visible,include};
}

function lookingGlass(root,k){
  const x=mirrorX;
  fitting(root,k);
  const w=3.38,h=2.47,cy=1.322,reach=mobile?78:126,street=shopWindows(k,w,h,cy,reach);
  const glass=panel(root,x,cy,glassZ+.004,w,h,0,(ctx,W,H)=>{
    const gradient=ctx.createLinearGradient(0,0,W,H*.68);
    gradient.addColorStop(0,'#aad5ea36');gradient.addColorStop(.47,'#cff5ff0b');
    gradient.addColorStop(1,'#669fb946');
    ctx.fillStyle=gradient;ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#ffffff26';
    for(const [a,w] of [[.288,.056],[.387,.016],[1.091,.184],[1.294,.028]]){
      ctx.beginPath();ctx.moveTo(a*W,0);ctx.lineTo((a+w)*W,0);
      ctx.lineTo((a+w-.479)*W,H);ctx.lineTo((a-.479)*W,H);ctx.fill();
    }
    ctx.strokeStyle='#ffffffba';ctx.lineWidth=3;ctx.strokeRect(10,10,W-20,H-20);
    font(ctx,H*.067,'Georgia','italic');ctx.fillStyle='#ffffffed';ctx.fillText('M⁵⁶',W*(mobile?.231:.123),H*.106);
  },mobile?384:640);
  glass.material.transparent=true;glass.material.depthWrite=false;
  // Reflect the eye across the real pane. The asymmetric near plane is
  // the frame itself, so a moving cat can only leave via a real edge.
  const stage=new T.Scene(),eye=new T.PerspectiveCamera(),size=mobile?384:768;
  const rt=new T.WebGLRenderTarget(size,size*.75,{colorSpace:T.SRGBColorSpace});
  const silvering=localMaterial(new T.MeshBasicMaterial({map:rt.texture,fog:false}));
  silvering.addEventListener('dispose',()=>rt.dispose());
  const pane=new T.Mesh(new T.PlaneGeometry(w,h),silvering);
  pane.position.set(x,cy,glassZ);pane.name='Fitting reflection';root.add(pane);
  // From behind the mirror, local +X points to camera left.
  const uv=pane.geometry.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i));
  const turn=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),PI);
  const local=new T.Vector3(),inverse=new T.Matrix4();
  stage.matrixWorldAutoUpdate=false;
  eye.name='Fitting mirror eye';
  let actor=null;
  pane.onBeforeRender=(renderer,scene,camera)=>{
    if(scene===stage||scene.overrideMaterial)return;
    inverse.copy(pane.matrixWorld).invert();
    local.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(inverse);
    const {x,y,z:d}=local;
    if(d<.014||!street.visible(local))return;
    eye.position.set(x,y,-d).applyMatrix4(pane.matrixWorld);
    eye.quaternion.setFromRotationMatrix(pane.matrixWorld).multiply(turn);
    eye.near=d;eye.far=d+reach;
    eye.projectionMatrix.makePerspective(x-w/2,x+w/2,h/2-y,-h/2-y,d,eye.far);
    eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
    eye.layers.mask=camera.layers.mask;
    // Borrow this floor, the live player and the current lighting. No
    // duplicated clothes, second park render or distance gate on the cat.
    stage.fog=scene.fog;stage.background=scene.background??scene.fog?.color??null;
    for(const light of scene.children)if(light.isLight)stage.children.push(light);
    // Include the actual window displays, moving entry doors and slides.
    const building=root.parent.parent;
    stage.children.push(building);
    if(actor)stage.children.push(actor);
    street.include(stage,eye,building,x,y,d);
    const output=renderer.getRenderTarget(),auto=renderer.autoClear;
    const shadow=renderer.shadowMap.autoUpdate;
    pane.visible=glass.visible=false;
    try{
      renderer.shadowMap.autoUpdate=false;renderer.autoClear=true;
      renderer.setRenderTarget(rt);
      renderer.render(stage,eye);
    }finally{
      renderer.setRenderTarget(output);renderer.autoClear=auto;renderer.shadowMap.autoUpdate=shadow;
      stage.children.length=0;pane.visible=glass.visible=true;
    }
  };
  return player=>{actor=player;};
}

export const callZ=-2.414;
function liftLobby(root,k,h){
  const [dark,mid,pale]=palettes[k],f=new Figure(root),l=new Figure(root);
  const x=liftX;
  for(const s of sides){
    f.box(dark,x+s*2.26,h/2,-4.946,.125,h,3.141);
    for(let j=0;j<9;j++)f.box(mid,x+s*2.337,h/2,-3.62-j*.296,.043,h-.202,.067);
    f.box(gold,x+s*2.344,.231,-4.946,.069,.06,2.97);
    f.block(dark,x+s*1.88,h/2,-3.455,1.232,h,.37,.095);
    for(let i=-3;i<=3;i++)drum(f,mid,x+s*1.9+.145*i,.15,-3.239,.053,h-.31,.052,10);
    f.box(gold,x+1.26*s,1.291,-3.33,.079,2.582,.105);
  }
  f.box(dark,x,(h+2.53)/2,-3.435,2.659,h-2.53,.345);
  lampBar(f,l,x,2.535,-3.434,2.32);
  label(root,'L I F T      /     0'+(k+1),x,2.796,-3.254,2.4,.393,0,dark,pearl);
  for(let j=0;j<3;j++){
    const u=liftPad(j),c=palettes[j][0];
    drum(f,gold,u,.009,callZ,.487,.071,.456);
    drum(f,j===k?silver:c,u,.078,callZ,.445,.073,.412);
    const tile=label(root,''+(j+1),u,.154,callZ,.537,.518,0,j===k?silver:c,pearl,'Arial',128);
    tile.rotation.x=-PI/2;
  }
  const buttons=[];
  for(let i=0;i<3;i++){
    const y=1.748-.444*i;
    f.block(gold,x+1.822,y,-3.158,1.034,.415,.114,.1);
    label(root,(i+1)+'   '+names[i],x+1.822,y,-3.091,.992,.371,0,i===k?pearl:palettes[i][0],i===k?ink:pearl,'Arial',192);
    buttons.push(y);
  }
  finish(f,l);
  const leaves=sides.map(s=>{
    const leaf=group(root,x+.632*s,0,-3.728),a=new Figure(leaf);
    a.box(silver,0,1.271,0,1.264,2.54,.089);
    a.block(mid,.014*s,1.267,.053,1.153,2.389,.04,.144);
    for(let i=-2;i<=2;i++)a.box(pale,i*.189,1.255,.076,.021,2.006-.081*i*i,.012);
    a.box(ink,-s*.608,1.263,.041,.041,2.512,.047);
    a.finish();return leaf;
  });
  return {buttons,open(r){leaves.forEach((g,i)=>g.position.x=x+sides[i]*(.632+1.244*r));}};
}
export function* cabin(root){
  root.position.x=liftX;
  const f=new Figure(root),l=new Figure(root);
  f.block(ink,0,-.153,-5.083,4.326,.326,3.422,.031);
  f.block(alabaster,0,.015,-5.132,3.878,.016,3.196,.249);
  f.box(ink,0,1.354,-6.542,4.309,2.712,.2);
  f.box(ink,0,2.711,-5.22,4.318,.185,2.96);
  for(let j=-3;j<=3;j++)f.block(0x32877e,j*.476,1.299,-6.395,.455,2.419,.117,.099);
  for(const s of sides){
    f.box(0x175667,s*1.84,1.291,-5.197,.312,2.59,2.657);
    f.rod(gold,[s*1.56,.81,-6.25],[s*1.56,.81,-4.052],.049);
    lampBar(f,l,s*.742,2.561,-5.102,1.29);
    for(let j=0;j<4;j++)oval(l,lamp,1.484*s,.44+.525*j,-6.278,.078);
  }
  rail(f,gold,0,.818,-6.189,3.17,.051);
  finish(f,l);
  const dial=group(root,0,1.603,-6.292);
  const digits=names.map((n,i)=>label(dial,'0'+(i+1)+'    /    '+n,0,0,0,2.36,.548,0,ink,pearl,'Georgia'));
  return {show:k=>digits.forEach((a,i)=>a.visible=i===k)};
}
export function* salon(root,k){
  const h=k===2?3.24:4.12;
  shell(root,k,h);yield;
  returns(root,k,h);directory(root,k);yield;
  const goods=collection(root,k,h);yield;
  const mirror=lookingGlass(root,k);

  return {...goods,mirror,...liftLobby(root,k,h)};
}

// Wayfinding at phone eye level. These enamel signs are visible on the
// approach without turning towards the mirrors or the lift first.
function directory(root,k){
  const [dark,mid,pale,accent]=palettes[k],f=new Figure(root);
  const x=5.916;
  f.block(dark,x,1.495,-3.741,1.177,2.986,1.126,.079);
  f.block(gold,x,1.347,-3.131,.968,2.014,.11,.133);
  panel(root,x,1.347,-3.067,.924,1.983,0,(ctx,W,H)=>{
    ctx.fillStyle=textColor(pearl);ctx.fillRect(0,0,W,H);
    ctx.fillStyle=textColor(ink);font(ctx,H*.069,'Arial','bold');
    ctx.fillText('LIFT   →',W*.5,H*.096);
    for(let j=0;j<3;j++){
      const y=(.163+.218*j)*H;
      ctx.fillStyle=textColor(palettes[2-j][0]);
      ctx.fillRect(.042*W,y,.916*W,H*.205);
      ctx.fillStyle=textColor(pearl);
      font(ctx,H*.081,'Georgia');ctx.fillText('0'+(3-j),W*.5,y+H*.061);
      font(ctx,H*.06,'Georgia','italic');ctx.fillText(names[2-j],W*.5,y+H*.145,W*.92);
    }
    ctx.fillStyle=textColor(dark);font(ctx,H*.061,'Arial','bold');
    ctx.fillText('← SLIDE',W*.5,H*.914);
  },192);
  for(const s of sides){
    const u=5.933*s;
    for(const t of sides)f.rod(brass,[u+t*.404,2.765,-2.647],[u+t*.404,k===2?3.182:4.077,-2.647],.018);
    f.block(gold,u,2.632,-2.626,1.353,.318,.084,.192);
    label(root,s>0?'LIFT    →':'←    SLIDE',u,2.632,-2.576,1.29,.254,0,dark,pearl,'Georgia',256);
  }
  f.finish();
}
