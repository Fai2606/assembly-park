import * as T from '../vendor/three.module.min.js';
import { Figure } from './menagerie.js?v=31.4';
import { treeHouse } from './access.js?v=31.4';

const {PI,cos,sin}=Math,tau=2*PI;
const brass=0xffc74a,light=0xffeb9d,deep=0x123060,enamel=0x1d8193;

// A soft additive falloff local to the brasswork, without washing out the tent.
function gleam(parent,diameter,color){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=128;
  const c=canvas.getContext('2d'),falloff=c.createRadialGradient(64,64,0,64,64,64);
  for(const [r,a] of [[0,1],[.16,.72],[.42,.29],[.71,.086],[1,0]])
    falloff.addColorStop(r,'rgba(255,255,255,'+a+')');
  c.fillStyle=falloff;c.fillRect(0,0,128,128);
  const sprite=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(canvas),
    color,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:0}));
  sprite.scale.setScalar(diameter);
  sprite.renderOrder=3;
  parent.add(sprite);
  return sprite;
}

// Turned brass foot, fixed meridian and nested, independently driven hoops.
export function armillary(parent){
  const base=new T.Group();
  base.name='Armillary sphere';
  parent.add(base);
  const stand=new Figure(base);
  const disk=(c,y,top,r,d=r)=>stand.rod(c,[0,y,0],[0,top,0],r,d,36);
  disk(deep,0,.091,.89,.84);
  disk(brass,.09,.15,.85,.84);
  disk(enamel,.15,.24,.78,.67);
  disk(light,.24,.28,.67,.64);
  disk(brass,.28,.46,.39,.172);
  const centre=new T.Group();
  centre.position.y=1.53;
  base.add(centre);
  function hoop(parent,r,tube,c){
    const ring=new T.Mesh(new T.TorusGeometry(r,tube,8,72),new T.MeshStandardMaterial({
      color:c,roughness:.34,metalness:.17,emissive:c,emissiveIntensity:.23
    }));
    parent.add(ring);
    return ring;
  }
  function globe(parent,r,c,x=0,y=0,z=0,power=.19){
    const m=new T.Mesh(new T.SphereGeometry(r,24,16),
      new T.MeshStandardMaterial({color:c,roughness:.34,emissive:c,emissiveIntensity:power}));
    parent.add(m);m.position.set(x,y,z);return m;
  }
  const meridian=hoop(centre,1.167,.048,brass);
  const ticks=new Figure(meridian);
  for(let i=0;i<72;i++){
    const at=r=>[r*sin(tau*i/72),r*cos(tau*i/72),0];
    ticks.rod(i%6?brass:light,at(1.15),at(i%6?1.09:1.026),i%6?.011:.02);
  }
  for(const s of [-1,1]){
    stand.rod(brass,[s*.58,.24,0],[s*1.166,1.53,0],.059,.036,10);
    stand.rod(light,[s*1.166,1.53,-.103],[s*1.166,1.53,.103],.096,.096,12);
    stand.rod(deep,[s*1.166,1.53,.102],[s*1.166,1.53,.131],.053,.052,12);
  }
  stand.finish();
  ticks.finish();
  const axis=hoop(centre,.974,.034,light);
  axis.rotation.z=-.41;
  const needle=new Figure(axis);
  needle.rod(brass,[0,-1.046,0],[0,1.046,0],.029);
  needle.rod(light,[0,1.014,0],[0,1.145,0],.067,.004);
  needle.finish();
  const earth=globe(axis,.494,0x125797);
  const grid=new Figure(earth);
  for(let j=0;j<12;j++){
    const line=a=>[.497*cos(a)*sin(j*PI/6),.497*sin(a),.497*cos(a)*cos(j*PI/6)];
    for(let i=-12;i<12;i++)grid.rod(0x88dace,line(i*PI/24),line((i+1)*PI/24),.005,.005,4);
  }
  for(let i=-2;i<=2;i++){
    const a=i*PI/6;
    const line=t=>[.497*cos(a)*sin(t),.497*sin(a),.497*cos(a)*cos(t)];
    for(let j=0;j<48;j++)grid.rod(i?0x88dace:brass,line(j*PI/24),line((j+1)*PI/24),.007,.007,4);
  }
  grid.finish();
  const ecliptic=hoop(centre,1.39,.024,brass);
  ecliptic.rotation.set(1.27,0,0,'YXZ');
  const sun=globe(ecliptic,.18,0xffcb37,1.39,0,0,1.16);
  const rays=new Figure(sun);
  for(let j=0;j<12;j++){
    const pt=r=>[r*sin(j*PI/6),0,r*cos(j*PI/6)];
    rays.rod(light,pt(.16),pt(j%2?.229:.29),.036,.003,5);
  }
  rays.finish();
  const lunar=hoop(centre,.758,.018,0xb1e6eb);
  globe(lunar,.093,0xfffaef,-.758,0,0,.58);
  const jewel=globe(centre,.079,0xfe536c,0,1.225,0,.53);
  const aura=gleam(centre,4.82,0xffca54),flare=gleam(sun,1.48,0xffcd50);
  const blue=gleam(earth,2.61,0x5dcfff);
  const sheen=[meridian,axis,ecliptic,lunar,earth];
  for(const item of sheen)item.material.userData.afterDark=item.material.emissiveIntensity;
  let t=0,last=0,strength=0,pace=.22;
  return now=>{
    const dt=Math.min(.12,Math.max(0,now-last));last=now;
    const {active,hover,flash=0}=base.userData;
    const target=active ? .94+.06*sin(3*now) : hover ? .42 : 0;
    strength=T.MathUtils.damp(strength,target,10,dt);
    pace=T.MathUtils.damp(pace,active?1.56:.22,4.4,dt);
    t+=dt*pace;
    const glow=Math.max(strength,target*.32)+flash*.54;
    for(const sprite of [aura,flare,blue])sprite.visible=glow>.005;
    aura.material.opacity=glow*.48;
    flare.material.opacity=glow*.98;
    blue.material.opacity=glow*.86;
    for(const item of sheen)item.material.emissiveIntensity=item===earth?.16+glow*2.15:.16+glow*1.45;
    axis.rotation.y=.45*t;
    earth.rotation.y=t*.61;
    ecliptic.rotation.y=.51*sin(.63*t);
    ecliptic.rotation.z=.83*t;
    lunar.rotation.set(.914,-.52*t,-1.24*t);
    jewel.material.emissiveIntensity=.68+.47*sin(3*t);
  };
}

// Fade across the edges of the arc as well as down into the park. A fine
// radial gradient provides a soft halo without a full-screen blur pass.
function rainbow(mini=false){
  const pos=[],rgba=[],idx=[];
  const palette=[0xff4657,0xffe15c,0x3986ff,0xfffdf4].map(c=>new T.Color(c));
  const smooth=T.MathUtils.smoothstep;
  for(let j=0;j<=80;j++){
    const t=j/16-.5,r=1-t*.035;
    const color=palette[0].clone();
    for(let k=1;k<4;k++)color.lerp(palette[k],smooth(t,k-.24,k+.24));
    const opacity=smooth(t,-.47,.34)*(1-smooth(t,3.61,4.48));
    for(let i=0;i<=128;i++){
      const a=PI*i/128,k=pos.length/3;
      if(mini){
        // Follow the cyclorama so neither end vanishes behind its wings.
        const angle=1.001*r*cos(a);
        pos.push(5.02*sin(angle),.42+4.105*r*sin(a),2.914-5.02*cos(angle));
      }else pos.push(r*cos(a),r*sin(a),0);
      rgba.push(color.r,color.g,color.b,opacity*smooth(sin(a),0,mini?.44:.35));
      if(i&&j)idx.push(k-130,k-129,k,k-130,k,k-1);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgba,4));
  geo.setIndex(idx);
  const material=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,
    fog:false,side:T.DoubleSide});
  material.forceSinglePass=true;
  return new T.Mesh(geo,material);
}

// A single draw for the shower. Depth-test the sky streaks behind the park,
// and use the same moving points on a miniature plane behind the instrument.
function shower(mini){
  const geo=new T.PlaneGeometry(1,1);
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{age:{value:0},power:{value:0},ratio:{value:1}},
    vertexShader:`
      uniform float age,ratio;
      varying vec2 st;
      varying float pulse;
      float hash(float v){return fract(sin(v*43.17+4.84)*7163.4);}
      void main(){
        float id=float(gl_InstanceID)+2.;
        float stamp=age*(.32+.28*hash(id))+hash(id+8.2);
        float key=id*18.3+floor(stamp);
        float u=fract(stamp)*2.36;
        float pace=.32+.62*hash(key+1.8);
        vec2 dir=normalize(vec2(.74+.43*hash(key+4.8),-.63-.53*hash(key+2.)));
        vec2 start=vec2((hash(key)-.62)*2.35,.32+.81*hash(key+4.));
        vec2 head=start+dir*pace*u/vec2(ratio,1.);
        float length=.24+.36*hash(key+2.9);
        st=vec2((uv.x-.94)*length,position.y*.066);
        vec2 p=head+(dir*st.x+vec2(-dir.y,dir.x)*st.y)/vec2(ratio,1.);
        pulse=smoothstep(0.,.18,u)*(1.-smoothstep(.62,1.,u));
        ${mini?`pulse*=1.-smoothstep(.89,1.,max(abs(p.x),abs(p.y)));
          vec3 wall=vec3(5.*sin(p.x*1.27),2.49+2.54*p.y,2.914-5.*cos(p.x*1.27));
          gl_Position=projectionMatrix*modelViewMatrix*vec4(wall,1.);`:
          'gl_Position=vec4(p,.9998,1.);'}
      }`,
    fragmentShader:`
      uniform float power;
      varying float pulse;
      varying vec2 st;
      void main(){
        float d=length(st);
        float tail=step(st.x,0.)*exp(st.x*7.);
        float a=tail*(1.-smoothstep(.0008,.004,abs(st.y)))+.4*tail*exp(-122.*abs(st.y));
        a+=1.-smoothstep(.002,.008,d)+.62*exp(-93.*d);
        gl_FragColor=vec4(mix(vec3(.58,.85,1.),vec3(1.,.99,.84),smoothstep(-.17,0.,st.x)),power*pulse*a);
      }`
  });
  const field=new T.InstancedMesh(geo,mat,mini?29:26);
  field.frustumCulled=false;
  if(!mini)field.onBeforeRender=(_,__,cam)=>{
    mat.uniforms.ratio.value=cam.isOrthographicCamera?(cam.right-cam.left)/(cam.top-cam.bottom):cam.aspect;
  };
  return field;
}

export function observatory(scene){
  const instrument=scene.getObjectByName('Armillary sphere');
  const arch=rainbow(),echo=rainbow(true),sky=shower(false),stars=shower(true);
  arch.name='Island rainbow';sky.name='Meteor shower';
  arch.position.set(61,-4.54,5);arch.rotation.y=-.33;arch.scale.set(189,166,1);
  stars.material.uniforms.ratio.value=2.5;
  instrument.parent.add(echo,stars);
  scene.add(arch,sky);
  const ray=new T.Raycaster(),orb=new T.Sphere(new T.Vector3(),2.27);
  instrument.localToWorld(orb.center.set(0,1.49,0));
  let day=true,kind=null,started=0;
  Object.assign(instrument.userData,{active:false,hover:false,flash:0});
  function activate(){
    kind=day?'rainbow':'shower';
    started=performance.now();
  }
  function update(hour){
    day=hour>=6&&hour<18;
    const age=(performance.now()-started)*.001;
    if(age>=60)kind=null;
    instrument.userData.active=Boolean(kind);
    instrument.userData.flash=kind?1-T.MathUtils.smoothstep(age,0,.66):0;
    arch.visible=echo.visible=kind==='rainbow';
    sky.visible=stars.visible=kind==='shower';
    if(!kind)return;
    const power=T.MathUtils.smoothstep(age,0,.83)*(1-T.MathUtils.smoothstep(age,58,60));
    arch.material.opacity=.51*power;
    echo.material.opacity=.87*power;
    for(const effect of [sky,stars]){
      effect.material.uniforms.age.value=age;
      effect.material.uniforms.power.value=power;
    }
  }
  return {activate,update,
    inside(p){return p.y>treeHouse.y-1&&p.y<treeHouse.y+5&&Math.hypot(p.x-treeHouse.x,p.z-treeHouse.z)<8.35;},
    hover(on){instrument.userData.hover=on;},
    hit(camera,x,y){
      ray.setFromCamera({x,y},camera);
      return ray.ray.intersectsSphere(orb);
    },
    get prompt(){return day?'Summon rainbow':'Summon meteor shower';},
    get remaining(){return Math.max(0,Math.ceil(60-(performance.now()-started)/1000));},
    get active(){return kind;}
  };
}
