import * as T from '../vendor/three.module.min.js';
import {Figure,group,finish,drum,oval,hose,panel,sign,cos,sin,PI,sides,navy,ink,petrol,sea,foam,red,wine,cream,light} from './scenics.js?v=54';
import {clerk,part,cue} from './curiosities.js?v=57';
import {panels,roomScale as scale} from './service-walls.js?v=57';
import {footSwitch} from './treadles.js?v=54';
import {mobile} from './mobile.js?v=43.6';

import {windowShops} from './window-shops.js';
import {prime} from './courier-prime.js';

// The same bundled face is ready before either the key atlas or the moving
// sheet is rasterised. The terminal's headless geometry tests have no fonts.
if(typeof FontFace!=='undefined'&&globalThis.document?.fonts){
  const face=new FontFace('Courier Prime',prime,{weight:'700'});
  try{document.fonts.add(await face.load());}catch(error){console.warn('Typewriter face unavailable',error);}
}
const printFont=size=>'700 '+Math.round(size)+'px "Courier Prime","Courier New",monospace';
const {abs,hypot,min,max}=Math,{smootherstep:ease}=T.MathUtils;
const brass=0xdfa755,paper=0xfff3d7,plum=0x612639,walnut=0x63332e;
export const terrace={
  ...windowShops(lining),
  typewriter:{id:5,title:'Return & Co.',colour:0x12535a,trim:brass,stripe:0x24908c,build:typewriter},
  carpet:{id:12,title:'Flying Warp',colour:plum,trim:brass,stripe:0xaf3540,build:carpet}
};

// The side windows of these shallow plots are cut in street coordinates.
// Stop the lining just inside the masonry, including the two corners.
function lining(p,wall,enamel,accent,tile){
  const panes=s=>p.userData.windows?.[s]?.map(a=>({
    u:a.u/scale,w:a.w/scale,top:(a.top-.07)/scale,bottom:(a.bottom-.07)/scale
  }));
  const f=new Figure(p),l=new Figure(p);
  panels(panes(0),0,3.65,8.32,7.3,(x,y,w,h)=>f.box(wall,x,y,-3.68,w,h,.086));
  for(const s of sides){
    panels(panes(s),0,3.65,7.36,7.3,(z,y,d,h)=>f.box(wall,s*4.137,y,z,.067,h,d));
    for(const [h,b,col,t] of [[.12,.24,enamel,.14],[.78,1.07,accent,.074],[1.38,.128,enamel,.14],
         [1.48,.035,brass,.12],[5.15,.103,enamel,.11],[5.25,.064,brass,.12],[7.18,.27,enamel,.24]]){
      f.box(col,s*4.085,h,0,t,b,7.31);
      if(s>0)f.box(col,0,h,-3.62,8.04,b,t);
    }
    for(let i=-3;i<=3;i++){
      f.box(enamel,s*4.023,.78,i, .055,1.06,.081);
      f.box(brass,s*3.984,.78,i,.024,.34,.044);
    }
    for(const z of [2.19,-2.18]){
      const x=s*2.91;
      drum(f,brass,x,4.99,z,.024,2.4);
      drum(f,enamel,x,4.88,z,.117,.28,.08);
      drum(f,enamel,x,4.64,z,.426,.27,.169);
      drum(f,brass,x,4.59,z,.43,.057);
      oval(l,light,x,4.575,z,.247,.185,.247);
    }
  }
  f.box(cream,0,7.318,0,8.23,.055,7.41);
  f.box(tile,0,-.064,.09,8.35,.128,7.56);
  // Flat inlaid perimeter. A distinct raised edge keeps it clear of the floor.
  for(const s of sides){
    f.box(enamel,s*3.77,.004,0,.129,.009,7.17);
    f.box(brass,s*3.62,.005,0,.043,.012,7.17);
    f.box(enamel,0,.004,s*3.34,7.34,.01,.117);
    f.box(brass,0,.005,s*3.22,7.1,.012,.046);
  }
  finish(f,l);
}

function makeKeys(p,keys){
  const f=new Figure(p),xyz=[],uv=[];
  const add=(name,x,z,w=.59)=>{
    const i=keys.length,h=.204,j=f.xyz.length/3,ordinary=name.length===1;
    if(ordinary){
      drum(f,navy,x,.059,z,.302,.08,.312,16);
      drum(f,brass,x,.139,z,.312,.059,.303,16);
      drum(f,paper,x,.198,z,.275,.006,.262,16);
    }else{
      f.block(brass,x,.129,z,w,.14,.56,.22);
      f.block(name==='SPACE'?sea:red,x,.188,z,w-.055,.032,.496,.21);
    }
    keys.push({name,x,z,w,start:j,end:f.xyz.length/3,lift:0,age:1});
    const dim=ordinary?.218:.193,b=ordinary?dim:min(w*.404,.626);
    for(const [u,v] of [[-1,-1],[-1,1],[1,-1],[1,-1],[-1,1],[1,1]]){
      xyz.push(x+u*b,h+.005,z+v*dim);
      uv.push((i%8+.5+u*.483)/8,1-(Math.floor(i/8)+.5+v*.481)/4);
    }
  };
  for(const [r,row] of ['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'].entries())
    for(let i=0;i<row.length;i++)add(row[i],(i-(row.length-1)*.5)*.708,r*.729-.77);
  add('SPACE',0,1.424,3.26);add('ERASE',-2.48,1.424,1.433);add('RETURN',2.48,1.424,1.433);
  finish(f);
  const caps=p.children.at(-1);caps.name='Ivory keys';
  const letters=panel(p,0,0,0,2,1,0,(c,w)=>{
    const cell=w/8;
    c.textAlign='center';c.textBaseline='middle';
    for(const [i,key] of keys.entries()){
      const small=key.name.length>1;
      c.font=printFont(cell*(small?.648:.948));
      c.fillStyle=small?'#fff3d7':'#10263b';
      c.fillText(key.name,(i%8+.5)*cell,(Math.floor(i/8)+.591)*cell,cell*.877);
    }
  },mobile?768:1024);
  letters.name='QWERTY';letters.material.alphaTest=.29;
  letters.geometry.dispose();
  const geo=letters.geometry=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const a=caps.geometry.attributes.position,b=geo.attributes.position,rest=a.clone();
  // Tint just the chosen cap in the existing batch. The rim stays visible
  // beside a paw, and the letter is echoed on the page above the cat.
  const colour=caps.geometry.attributes.color,original=colour.clone(),sun=new T.Color(0xffc12a),rim=new T.Color(0xff6541);
  colour.setUsage(T.DynamicDrawUsage);
  let lit;
  keys.show=k=>{
    if(k===lit)return;
    if(lit)for(let i=lit.start;i<lit.end;i++)colour.copyAt(i,original,i);
    if(k)for(let i=k.start;i<k.end;i++){
      const t=rest.getY(i)>.18?(k.name.length===1?sun:rim):rim;
      colour.setXYZ(i,t.r,t.g,t.b);
    }
    lit=k;colour.needsUpdate=true;
    caps.userData.selected=k?.name??'';
  };
  a.setUsage(T.DynamicDrawUsage);b.setUsage(T.DynamicDrawUsage);
  return dt=>{
    for(let i=0;i<keys.length;i++){
      const k=keys[i];if(k.age>=.28&&!k.lift)continue;
      k.age+=dt;
      const depth=k.lift=.081*ease(k.age,0,.059)*(1-ease(k.age,.107,.277));
      for(let j=k.start;j<k.end;j++)a.setY(j,rest.getY(j)-depth);
      for(let j=i*6;j<i*6+6;j++)b.setY(j,.209-depth);
      a.needsUpdate=b.needsUpdate=true;
    }
  };
}

function* typewriter(p){
  lining(p,0xd9dbba,petrol,0x599b86,0xd8bc8e);yield;
  const f=new Figure(p);
  f.block(navy,0,.038,.34,7.54,.109,3.48,.079);
  f.block(petrol,0,.064,.34,7.43,.087,3.39,.073);
  f.block(ink,0,.087,.333,7.11,.056,3.102,.084);
  f.form(petrol,0,0,-2.24,[[0,7.54,1.87],[.42,7.38,1.79],[.69,6.46,1.55],
    [1.18,5.37,1.27,-.2],[1.29,5.16,1.25,-.2]],.16);
  f.block(brass,0,.416,-1.347,6.67,.037,.049,.5);
  f.block(navy,0,.318,-1.277,2.47,.29,.058);
  sign(p,'R E T U R N   &   C O.',0,.317,-1.236,2.27,.224,0,'#11283d','#ffe4b0');
  for(const s of sides){
    // The letterpress cases are shallow enough to leave both ends of
    // the keyboard clear. Do not cover a window if the plot changes.
    if(!p.userData.windows?.[s]?.length){
      const z=.299;
      f.block(walnut,s*4.006,2.938,z,.193,2.269,4.57,.071);
      f.box(brass,s*3.902,2.94,z,.033,2.148,4.465);
      for(let i=-3;i<=3;i++)for(let j=-1;j<=1;j++){
        const u=z+i*.622,v=2.94+j*.681;
        f.box((i+j)%2?petrol:0x1d6265,s*3.863,v,u,.076,.646,.598);
        f.box(navy,s*3.819,v+.048,u,.019,.212,.352);
        f.box(cream,s*3.804,v+.048,u,.017,.157,.307);
        f.box(brass,s*3.774,v-.143,u,.078,.057,.258);
      }
      f.block(walnut,s*3.958,1.771,z,.362,.104,4.71);
      f.block(petrol,s*3.984,4.097,z,.31,.126,4.692);
    }
    // Spools, fluted platen knobs and a stack of envelopes.
    const x=s*2.063;
    drum(f,brass,x,1.112,-1.87,.469,.182,.496);
    drum(f,ink,x,1.294,-1.87,.453,.164);
    drum(f,navy,x,1.458,-1.87,.498,.039);
    drum(f,brass,x,1.497,-1.87,.143,.063,.124);
    for(let i=0;i<6;i++)drum(f,petrol,x+.319*cos(i*PI/3),1.496,-1.87+.319*sin(i*PI/3),.081,.009,.072,8);
    f.rod(brass,[s*2.29,1.71,-2.54],[s*2.724,1.71,-2.54],.068,.068);
    f.rod(navy,[s*2.645,1.71,-2.54],[s*2.978,1.71,-2.54],.233,.233,18);
    f.rod(brass,[s*2.971,1.71,-2.54],[s*3.01,1.71,-2.54],.19,.159);
    f.block(walnut,s*3.41,.52,-2.78,1.11,1.036,1.361);
    f.block(brass,s*3.41,1.032,-2.78,1.189,.119,1.408);
    for(let j=0;j<3;j++){
      f.block(petrol,s*3.41,.205+.28*j,-2.07,.919,.247,.078);
      f.box(brass,s*3.41,.205+.28*j,-2.012,.288,.087,.046);
    }
  }
  for(let i=0;i<6;i++)f.block([cream,red,foam][i%3],-3.39,1.151+i*.125,-2.788,.835,.116,.823,.055);
  f.rod(ink,[-2.58,1.71,-2.54],[2.58,1.71,-2.54],.339,.339,30);
  f.box(ink,0,1.411,-1.76,4.119,.096,.028);
  f.box(red,0,1.342,-1.76,4.09,.044,.028);
  f.block(brass,0,1.728,-2.166,4.3,.051,.043);
  // The type basket fans out behind the ribbon.
  for(let j=-9;j<=9;j++){
    const a=j*.132;
    f.rod(j%3?navy:brass,[.298*sin(a),.665,-1.47],[1.55*sin(a),1.39-.54*cos(a),-1.685],.022,.032,6);
  }
  hose(f,[brass],.048,[[-2.46,1.76,-2.55],[-2.503,2.31,-2.47],[-2.69,2.47,-2.24],[-3.365,2.49,-2.147]],13);
  f.rod(red,[-3.455,2.49,-2.147],[-2.995,2.49,-2.147],.124,.106);
  finish(f);yield;
  const nod=clerk(p,'goose',3.449,1.093,-2.845,1.93,-.55);
  const keyList=[],bounce=makeKeys(p,keyList);
  const arm=part(p,'Typebar',0,.71,-1.51,b=>{
    b.box(brass,0,.604,0,.052,1.207,.072);
    b.block(ink,0,1.246,0,.212,.173,.115);
  });
  yield;
  const tape=panel(p,0,2.807,-2.334,4.13,2.046,0,()=>{},mobile?640:1024);
  tape.name='Typed page';
  const map=tape.material.map,cv=map.image,c=cv.getContext('2d'),W=cv.width,H=cv.height;
  const clack=cue([[0,307,.068],[.051,804,.044]]),bell=cue([[0,1174,.4],[.059,1567,.285]]);
  const lines=[''];let held=false,engaged=false,locked=null,rest=0,hit=1,candidate,px,pz,active=false,chosen,pending;
  function paint(){
    c.fillStyle='#fff4da';c.fillRect(0,0,W,H);
    c.fillStyle='#c0523e';c.fillRect(0,H*.05,W,H*.012);
    c.textAlign='center';
    c.fillStyle=chosen?'#ae3228':'#215d63';
    c.font=printFont(W*(chosen?.066:.044));
    c.fillText(chosen?'[ '+chosen.name+' ]':'RETURN & CO.  /  05',W*.5,H*(chosen?.219:.195));
    for(const x of [.083,.917]){
      c.fillStyle='#b74e40';
      for(const [u,v,r] of [[0,0,1],[-1.13,-.78,.42],[-.46,-1.39,.43],[.46,-1.39,.43],[1.13,-.78,.42]]){
        c.beginPath();c.ellipse(W*(x+u*.013),H*(.174+v*.029),r*W*.012,r*H*.021,0,0,2*PI);c.fill();
      }
    }
    c.font=printFont(W*.085);
    const last=lines.slice(-3);
    for(const [i,s] of last.entries()){
      c.fillStyle=i===last.length-1?'#152d40':'#46686b';
      c.fillText(s,W*.5,H*(.808-(last.length-i-1)*.21),.934*W);
    }
    c.fillStyle='#bb423e';
    const width=c.measureText(lines.at(-1)).width;
    c.fillRect(.5*W+.5*width+W*.008,H*.818,W*.036,H*.019);
    map.needsUpdate=true;
    tape.userData.text=lines.join('\n');
  }
  paint();
  const nextLine=()=>{if(lines.length===12)lines.shift();lines.push('');bell(1);bell(0);};
  function select(k){chosen=k;keyList.show(k);}
  function strike(k){
    select(k);k.age=hit=0;const name=k.name;
    if(name==='RETURN')nextLine();
    else if(name==='ERASE'){
      if(!lines.at(-1)&&lines.length>1)lines.pop();
      else lines[lines.length-1]=lines.at(-1).slice(0,-1);
    }else{
      if(lines.at(-1).length===17)nextLine();
      lines[lines.length-1]+=name==='SPACE'?' ':name;
    }
    clack(1);clack(0);paint();
  }
  const closest=(x,z,margin=0)=>keyList.find(k=>abs(k.z-z)<.317+margin&&
    (k.name.length===1?hypot(k.x-x,k.z-z)<.307+margin:abs(k.x-x)<k.w*.5+margin));
  const eye=new T.Vector3(),aim=new T.Vector3();
  const focus=v=>{
    if(engaged===v)return;
    held=false;engaged=v;pending=null;select(null);paint();
  };
  const clear=(x,z)=>abs(x)<3.558&&z>-.853&&z<3.44;
  return {padZ:1.424,plate:{height:.204,step:()=>false},clear,sight:(x,z)=>abs(x)<4.05&&z> -3.585&&z<3.85,
    get typing(){return engaged;},
    blur(){focus(false);},
    frame(camera){
      if(!engaged)return false;
      // Film angle in machine space. Fit the paper's top edge and the
      // widest bottom corners of the deck independently on resize.
      camera.position.copy(p.localToWorld(eye.set(0,4.721,3.632)));
      camera.lookAt(p.localToWorld(aim.set(0,1.24,-.511)));
      camera.fov=360/PI*Math.atan(max(.684,.951/camera.aspect));
      camera.updateProjectionMatrix();camera.updateMatrixWorld();return true;
    },
    title:q=>engaged?'Finish':q.z>2.86?'Exit':'Type',
    action(q){if(!engaged&&q.z>2.86)return false;focus(!engaged);return true;},
    key(e){
      if(!active)return false;
      if(e.code==='Enter'&&!engaged){if(!e.repeat)focus(true);return true;}
      if(!engaged)return false;
      if(e.key==='Escape'){focus(false);return true;}
      const name=({Backspace:'ERASE',Enter:'RETURN',Space:'SPACE'})[e.code]??e.key.toUpperCase();
      const k=keyList.find(k=>k.name===name);
      if(!k)return false;
      if(!e.repeat)strike(k);
      return true;
    },
    preview(stage,valid){
      held=stage==='down'||stage==='move';
      if(stage==='cancel'||(!valid&&!held)){
        pending=null;locked=candidate;
      }
    },
    pick(x,z){
      const k=closest(x,z,.045);
      if(k){if(k===locked)locked=null;pending=k;}
      return k;
    },
    support(x,z){
      if(abs(x)>3.785||z>2.091)return 0;
      const k=closest(x,z,.036);
      return k ? .204-k.lift : .115;
    },
    contact(dt,q,on,cat,angle,steering){
      hit+=dt;bounce(dt);
      const swing=ease(hit,0,.067)*(1-ease(hit,.068,.253));
      arm.rotation.x=.051-.613*swing;
      arm.rotation.z=.98*(1-swing);
      if(hit<.2)clack(hit);
      active=on;
      if(!on){focus(false);locked=candidate=pending=null;rest=0;return;}
      // Do not type every key the cat crosses. Its centre must settle inside
      // the ivory rim first. A fresh tap on the same cap can repeat a letter.
      const k=closest(q.x,q.z,.018);
      if(locked&&k!==locked&&hypot(q.x-locked.x,q.z-locked.z)>.39)locked=null;
      if(candidate!==k||hypot(q.x-px,q.z-pz)>dt*.46)rest=0;
      else rest+=dt;
      px=q.x;pz=q.z;candidate=k;
      // Follow the paws, not the last destination. Keep a physical
      // keyboard strike visible for its downstroke too.
      if(k!==chosen&&(held||pending||hit>.28)){select(k);paint();}
      if(held)return;
      if(k&&k===pending&&hypot(q.x-k.x,q.z-k.z)<.065){
        pending=null;strike(k);locked=k;
      }else if(!engaged&&!pending&&!steering&&k&&locked!==k&&rest>=.089){
        strike(k);locked=k;
      }
    },
    animate(t,q){nod(t,-.57,1-ease(hit,.06,.32),-.069);}
  };
}

function kilim(c,w,h){
  const gold='#f4b85f',jade='#1d7974',navy='#152f49',linen='#ffdeb1',berry='#ac333d';
  c.scale(w/512,h/1024);
  const box=(color,x,y,a,b)=>{c.fillStyle=color;c.fillRect(x,y,a,b);};
  const motif=(x,y,r,color)=>{
    c.fillStyle=color;c.beginPath();
    for(let i=0;i<16;i++){
      const a=i*PI/8,d=(i%2?.51:i%4?.85:1)*r;c.lineTo(x+d*cos(a),y+d*sin(a));
    }
    c.closePath();c.fill();
  };
  box(berry,0,0,512,1024);
  for(const s of sides){
    c.save();c.translate(256,0);c.scale(s,1);
    for(const [x,a,col] of [[189,5,linen],[200,48,navy],[202,3,gold],[242,4,gold],[249,7,jade]])box(col,x,0,a,1024);
    for(let i=0;i<16;i++){
      motif(223,i*64+32,17,i%2?linen:gold);
      motif(154,i*64+32,12,jade);
    }
    c.restore();
  }
  for(let i=0;i<4;i++){
    const y=128+i*256;
    for(const [k,col] of [[116,linen],[105,navy],[81,jade],[59,gold],[45,berry],[21,linen]])motif(256,y,k,col);
    for(const s of sides){motif(256+s*112,y-72,26,gold);motif(256+s*112,y+72,26,linen);}
  }
}
function* carpet(p){
  lining(p,0xe6b184,plum,0x963c47,0xc08660);yield;
  const f=new Figure(p),l=new Figure(p);
  const colours=[0x1c746e,plum,0xe49643,0xb13d41,0x18446b];
  // Upright bolts with hollow paper cores, woven bands and binding straps.
  for(const s of sides){
    for(let i=0;i<5;i++){
      const x=3.59*s,z=-1.07+.787*i,h=1.57+.89*cos(i*2.19+s);
      drum(f,colours[(s+i+5)%5],x,.032,z,.347,h,.335,16);
      for(const t of [.23,.79]){
        drum(f,brass,x,h*t,z,.355,.07,.355,16);
        drum(f,cream,x,h*t+.083,z,.352,.032,.352,16);
      }
      drum(f,paper,x,h+.031,z,.307,.02,.3,18);
      drum(f,walnut,x,h+.05,z,.139,.026,.127,14);
      drum(f,ink,x,h+.075,z,.091,.001,.091,14);
    }
    // Linen chests and two long silk tassels either side of the loom.
    f.block(walnut,s*2.754,.369,-2.639,2.18,.736,1.53,.069);
    f.block(plum,s*2.754,.763,-2.639,2.26,.123,1.58,.107);
    for(const d of sides){
      f.box(brass,s*2.754+d*.748,.393,-1.868,.068,.689,.044);
      f.box(brass,s*2.754+d*.748,.369,-1.835,.114,.145,.024);
    }
    if(s<0)for(let j=0;j<5;j++){
      const x=-2.746+.07*sin(j);
      f.block(colours[j],x,.925+.19*j,-2.625,1.88,.198,1.37,.23);
      for(const d of sides)f.box(cream,x+d*.474,.925+.19*j,-1.928,.099,.138,.043);
    }
    const x=s*1.249;
    drum(f,brass,x,2.86,-3.309,.029,1.52);
    oval(f,petrol,x,2.851,-3.309,.121,.148,.121);
    drum(f,plum,x,2.407,-3.309,.169,.349,.066);
    drum(f,brass,x,2.678,-3.309,.104,.041);
    f.rod(brass,[s*1.48,4.424,-3.59],[s*1.48,4.424,-3.195],.066);
    oval(f,brass,s*1.68,4.424,-3.263,.148);
    // A small row of pinned swatches on the shop's solid party walls.
    if(!p.userData.windows?.[s]?.length){
      for(let j=0;j<3;j++){
        const z=1.801*(j-1);
        f.box(walnut,s*4.047,3.138,z,.093,2.256,1.518);
        f.box(cream,s*3.989,3.138,z,.034,2.146,1.416);
        f.box(colours[j+(s>0?2:0)],s*3.96,3.138,z,.042,1.875,1.187);
        for(let k=-2;k<=2;k++){
          f.box(k%2?brass:cream,s*3.928,3.138+.269*k,z,.03,.083,.949-abs(k)*.182);
        }
      }
    }
  }
  f.rod(brass,[-1.702,4.424,-3.263],[1.702,4.424,-3.263],.069);
  panel(p,0,2.529,-3.249,2.073,3.739,0,kilim,384);
  for(let i=-13;i<=13;i++)f.box(cream,i*.076,.593,-3.25,.037,.154,.032);
  finish(f,l);yield;
  const nod=clerk(p,'sheep',2.729,.829,-2.65,1.111,-.63);
  const padZ=1.16,ride=group(p,0,0,padZ);ride.name='Flying kilim';
  const cloth=panel(ride,0,0,0,1.83,2.26,0,kilim,384);
  cloth.material.side=T.DoubleSide;cloth.geometry.dispose();
  cloth.geometry=new T.PlaneGeometry(1.83,2.26,10,22).rotateX(-PI/2);
  const a=cloth.geometry.attributes.position;a.setUsage(T.DynamicDrawUsage);
  const fringes=sides.map(s=>part(ride,'Knotted fringe',0,0,s*1.124,m=>{
    for(let j=-11;j<=11;j++){
      const x=j*.078;
      m.rod(j%3?cream:brass,[x,0,0],[x*1.025,-.052,s*(.12+.028*cos(j*1.33))],.014,.027,6);
    }
    for(const u of sides){
      oval(m,brass,.872*u,-.021,s*.055,.051,.057,.051);
      drum(m,plum,.872*u,-.164,s*.057,.063,.124,.026,9);
    }
  }));
  const emblem=part(ride,'Woven treadle',0,0,0,b=>{
    drum(b,brass,0,-.071,0,.414,.064,.388,32);
    drum(b,petrol,0,-.007,0,.363,.007,.361,32);
    oval(b,cream,0,.002,.067,.142,.009,.094);
    for(const i of [-1.5,-.5,.5,1.5])oval(b,cream,i*.101,.003,-.106+.034*abs(i),.04,.009,.057,9,4);
  });
  const button=footSwitch(.37,.19,.236,.067,pad=>emblem.position.y=pad.height-.134);
  const tune=cue([[0,370],[.25,466],[.52,555],[.81,740],[1.16,932]]);
  const land=cue([[0,740],[.19,555],[.38,466],[.52,370]]);
  const whistle=cue([[0,392],[.073,555],[.142,740],[.22,1109],[.29,1480]]);
  let phase='ready',elapsed=0,boost=0,boostTime=0,depart,flightTime=0,homeX=0;
  const set=state=>{phase=ride.userData.phase=state;elapsed=0;};
  // A low, centred pass through the shopfront, then a free flight lane
  // between the awnings and the far row of lamps. Units are local metres.
  const target=new T.Vector2(),homeZ=16.52,spots=[-3.65,-1.2,.55,-5.12];
  function returnPath(){
    depart=ride.position.clone();homeX=spots[0];target.set(depart.x,depart.z);
    set('home');land(0);
  }
  const flight={
    get piloting(){return phase==='flying'||phase==='street';},
    get outside(){return phase==='out'||phase==='street'||phase==='home'||phase==='retry';},
    get active(){return this.outside||phase==='lift'||phase==='flying'||phase==='land';},
    get docked(){return phase==='ready';},
    get lock(){return this.active&&!this.piloting;},
    get x(){return this.outside?target.x:phase==='lift'?0:ride.position.x;},
    get z(){return this.outside?target.y:ride.position.z;},
    lift(){if(this.piloting)boostTime=1.38;},
    cancel(){
      set('ready');ride.position.set(0,.134,padZ);boost=boostTime=0;flightTime=0;
      ride.rotation.set(0,0,0);ride.visible=true;flutter(0);
    },
    takeoff(){if(phase==='ready'){set('lift');tune(0);}},
    leave(){
      if(phase==='street'){returnPath();return;}
      if(phase!=='flying')return;
      depart=ride.position.clone();set('land');land(0);
    }
  };
  flight.cancel();
  function flutter(t){
    const k=min(1,ride.position.y*.73),rise=s=>.038+k*(.141+.083*sin(t*4.52-s*1.94));
    // Only the two loose ends flutter. The centre is a stable seat.
    const h=[rise(-1),rise(1)];
    for(let i=0;i<a.count;i++){
      const z=a.getZ(i),q=ease(abs(z),.48,1.14);
      a.setY(i,q*h[+(z>0)]+(1-q)*.04*k*ease(abs(a.getX(i)),.44,.91));
    }
    a.needsUpdate=true;
    for(const [i,g] of fringes.entries()){g.position.y=h[i];g.rotation.x=.21*k*sin(t*5+i*3);}
  }
  const clear=(x,z)=>phase==='out'?abs(x)<.448&&z>1.97&&z<11.12:
    flight.outside?abs(x)<11.72&&z>9.23&&z<(phase==='street'?15.56:16.79):
    flight.active?abs(x)<2.07&&z>-.515&&z<2.38&&(z<2.14||abs(x)<.422):
    abs(x)<2.711&&z> -2.49&&z<3.45&&(z> -1.38||abs(x)<1.18);
  return {padZ,flight,clear,sight:(x,z)=>abs(x)<4&&z> -3.54&&z<3.86,
    plate:{get height(){return button.height;},get lit(){return button.lit;},
      step(dt,d){return button.step(dt,flight.active?0:phase==='ready'?d:Infinity);}},
    support(x,z){
      if(flight.active)return ride.position.y+.035;
      if(phase!=='ready')return 0;
      const edge=(1-ease(abs(x),.81,1.05))*(1-ease(abs(z-padZ),1.06,1.32));
      return .134*edge+(button.height-.134)*(1-ease(hypot(x,z-padZ),.32,.68));
    },
    contactHeight:.45,
    title:q=>flight.piloting?'Land':q.z>2.86||phase!=='ready'?'Exit':'Ride',
    action(q,pressed){
      if(flight.piloting){flight.leave();return true;}
      if(!pressed||!button.lit||hypot(q.x,q.z-padZ)>.65)return false;
      flight.takeoff();return true;
    },
    contact(dt,q,playing,cat,angle,steering,safe=()=>true){
      if(!playing&&flight.active){flight.cancel();return;}
      if(phase==='ready')return;
      elapsed+=dt;flightTime+=dt;
      const v=ride.position;
      if(phase==='lift'){
        const k=ease(elapsed,.45,1.62);
        v.set(0,.134+k*1.658,padZ-.55*k);tune(elapsed);
        if(elapsed>1.62)set('flying');
      }else if(phase==='flying'){
        boostTime=max(0,boostTime-dt);
        boost=T.MathUtils.damp(boost,boostTime>0?1:0,4,dt);
        const entry=ease(q.z,.43,1.97);
        const h=1.81+.221*sin(2.7*flightTime)+.33*cos(q.z*1.83)+1.01*boost;
        v.set(q.x,T.MathUtils.damp(v.y,h*(1-entry)+.817*entry,8,dt),q.z);
        if(q.z>=2.16&&abs(q.x)<.426){
          depart=v.clone();target.set(q.x,q.z);set('out');boost=boostTime=0;
        }
      }else if(phase==='out'){
        // Settle below the transom before passing under it. Don't
        // climb until the *trailing* tassels have cleared the canopy.
        target.set(depart.x*(1-ease(elapsed,0,.32)),depart.z+(10.6-depart.z)*ease(elapsed,.338,3.112));
        v.set(q.x,depart.y+(.81-depart.y)*ease(elapsed,0,.29)+3.123*ease(q.z,7.295,10.57),q.z);
        if(elapsed>=3.14&&q.z>=10.42)set('street');
      }else if(phase==='street'){
        boostTime=max(0,boostTime-dt);
        boost=T.MathUtils.damp(boost,boostTime>0?1:0,4,dt);
        const h=3.971+.319*sin(2.36*flightTime)+.235*cos(q.x*.793)+1.344*boost;
        v.set(q.x,T.MathUtils.damp(v.y,h,4,dt),q.z);
        if(elapsed>=9.41)returnPath();
      }else if(phase==='home'){
        // Avoid dropping onto an occupied patch of pavement. Recheck the
        // landing site before releasing the cat to the normal jump solver.
        if(!safe(homeX,homeZ)){
          const next=spots.find(x=>x!==homeX&&safe(x,homeZ));
          if(next==null){
            // Give the controls back over the road instead of holding
            // the player still if every patch of grass becomes occupied.
            depart=v.clone();set('retry');return;
          }
          if(elapsed>.12){depart=v.clone();elapsed=0;}
          homeX=next;
        }
        const k=ease(elapsed,0,3.335);
        target.set(depart.x+(homeX-depart.x)*k,depart.z+(homeZ-depart.z)*k);
        const d=hypot(q.x-homeX,q.z-homeZ);
        v.set(q.x,depart.y+(2.25-depart.y)*ease(elapsed,1.923,3.32),q.z);
        land(elapsed);
        if(elapsed>=3.39&&d<.055&&safe(homeX,homeZ)){
          depart=v.clone();set('away');return 'shed';
        }
      }else if(phase==='retry'){
        const k=ease(elapsed,.36,2.53);
        target.set(depart.x,depart.z+(10.6-depart.z)*k);
        v.set(q.x,depart.y+(4.07-depart.y)*ease(elapsed,0,1.24),q.z);
        if(elapsed>2.56&&q.z<10.82)set('street');
      }else if(phase==='away'){
        // Skim out from under the launched paws before curving skyward.
        v.set(depart.x-4.582*(1-(1-min(elapsed/.74,1))**2),
          depart.y+32*max(0,elapsed-.281)**2,depart.z);
        ride.rotation.z=-1.412*ease(elapsed,.21,.77);
        whistle(elapsed);
        if(elapsed>1.694)flight.cancel();
      }else if(phase==='land'){
        const k=ease(elapsed,0,1.44);
        v.set(depart.x*(1-k),.401+(depart.y-.401)*(1-ease(elapsed,.19,1.44)),depart.z+(2.29-depart.z)*k);
        land(elapsed);
        if(elapsed>=1.47){set('return');return 'hop';}
      }else if(phase==='return'){
        const k=ease(elapsed,.3,1.43);
        v.set(0,.134+.267*(1-k)+.259*sin(k*PI),2.29+(padZ-2.29)*k);
        if(elapsed>=1.46)flight.cancel();
      }
      flutter(flightTime);
    },
    animate(t,q){nod(t,.43*(q.x-2.1),flight.active?.63:0);}
  };
}
