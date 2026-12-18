// No. 54, the lower hall. The two hollow columns conceal the motors.
// Their capitals carry the trussed spindle and both gallery returns.
import {Mesh,PlaneGeometry,ShaderMaterial,Vector3,MathUtils} from '../vendor/three.module.min.js';
import {localMaterial} from './rooms.js?v=38';
import {Figure,group,PI,tau,sin,cos,sides,sign,panel} from './scenics.js?v=54';
import {cast,ring} from './foundry.js?v=54';
import {turning} from './orbital.js';
import {colours} from './pyramid-art.js';
const {ink,midnight,lapis,blue,pale,gold,bronze,clay,umber,cream,bulb,sand}=colours;

// A straight inclined member, cut vertically at both bearings.
function girder(f,c,x,y,u,v,z,h,d){
  const a=[x,y-h/2,z-d/2],b=[x,y+h/2,z-d/2],e=[u,v+h/2,z-d/2],g=[u,v-h/2,z-d/2];
  const rear=[a,b,e,g],front=rear.map(([x,y])=>[x,y,z+d/2]);
  f.join(c,rear,front);
  f.tri(c,a,b,e);f.tri(c,e,g,a);
  f.tri(c,front[0],front[2],front[1]);f.tri(c,front[2],front[0],front[3]);
}

function capital(f,x){
  const start=f.xyz.length;
  // The profile opens into a bell, with two alternating ranks of petals.
  turning(f,x,6.57,0,.85,[[.092,.966,gold],[.212,.978,cream],[.297,.959,bronze],
    [.473,1.036,0x146064],[.78,1.366,0x146064],[.925,1.575,lapis],[1.019,1.602,gold],
    [1.078,1.552,lapis],[1.133,1.23,sand],[1.14,0,cream]],24);
  for(let j=0;j<24;j++){
    const a=tau*j/24;
    const p=(r,y,t=0)=>[x+sin(a+t)*r,6.57+y,cos(a+t)*r];
    const v=p(.978,.283),l=p(1.615,.92,-.115),r=p(1.615,.92,.115),k=p(1.295,.721);
    f.tri(j%2?sand:0x16636a,l,k,v);f.tri(j%2?cream:lapis,r,k,v);
    f.tri(j%2?gold:pale,k,l,r);
  }
  f.block(sand,x,7.816,0,2.51,.248,2.51);
  f.box(ink,x,7.971,0,2.562,.103,2.562);
  // Narrow the bell together with the shaft while retaining truss height.
  for(let j=start;j<f.xyz.length;j+=3){
    f.xyz[j]=x+(f.xyz[j]-x)*.886;f.xyz[j+2]*=.886;
  }
}
function crane(f,l,s){
  const x=s*8.952;
  capital(f,x);
  // Horizontal seats above the abacus, out to the upper service aisle.
  f.box(umber,s*9.81,8.146,0,7.591,.292,1.973);
  f.box(gold,s*9.81,8.315,0,7.625,.094,2.037);
  f.box(lapis,s*9.914,8.517,0,7.42,.35,1.966);
  for(const side of sides){
    const z=.911*side;
    // The lower chord stops outside the rotating brass orbit.
    girder(f,lapis,s*.667,9.821,x,8.156,z,.384,.32);
    girder(f,gold,s*.676,9.641,x,7.981,z,.081,.36);
    girder(f,sand,s*.762,9.999,x,9.697,z,.251,.348);
    girder(f,gold,s*.821,10.148,x,9.841,z,.067,.386);
    for(let j=0;j<=5;j++){
      const a=1.95+1.397*j,y=10.014-.047*a,h=.206+.16*(a-1.95);
      f.box(bronze,s*a,y-h*.5,z,.132,h+.171,.22);
      if(j>0){
        girder(f,gold,s*(a-1.397),y-.014,s*a,y-h,z,.114,.205);
      }
    }
    // Paired knee braces bring the thrust back into the motor columns.
    girder(f,bronze,s*5.48,8.812,s*8.32,7.8,side*.773,.229,.273);
    f.box(gold,s*5.51,8.791,side*.811,.184,.337,.424);
    girder(f,cream,s*8.143,7.96,s*10.758,7.116,side*.643,.217,.283);
    for(let j=0;j<6;j++)f.box(j%2?gold:pale,s*(7.42+j*.764),8.521,1.001*side,.477,.141,.077);
  }
  // The pierced stone strut at the far end of each truss.
  f.form(sand,x,8.63,0,[[0,.843,2.23],[.229,.732,2.089,0,0,gold],
    [.993,.573,1.996],[1.222,.876,2.361,0,0,cream],[1.333,.982,2.412,0,0,lapis]]);
  for(const side of sides){
    f.box(lapis,x,9.248,side*1.086,.413,.721,.101);
    l.box(bulb,x,9.248,side*1.148,.161,.465,.036);
  }
}

// A continuous shaded balcony with deep returns, a clerestory set back
// behind a second row of piers and open bays below for the two machines.
function aisle(root,s){
  const wall=group(root,13.684*s,0,-.83,-s*PI/2);
  wall.name='Lotus gallery';
  const f=new Figure(wall),l=new Figure(wall);
  f.box(midnight,0,5.417,0,25.61,10.834,.124);
  for(const [h,d,c,y] of [[.269,3.187,0x146064,6.585],[.153,3.468,gold,6.784],
      [.376,3.663,0x146064,7.043],[.112,3.726,cream,7.276],[.082,3.79,gold,7.367]]){
    f.box(c,0,y,d*.5,25.25,h,d);
  }
  // Shallow coffers interrupt the long fascia.
  for(let j=-8;j<=8;j++){
    f.box(blue,j*1.455,7.042,3.688,1.29,.237,.075);
    f.box(ink,j*1.455,7.963,3.531,.143,1.126,.24);
    f.box(gold,j*1.455,8.389,3.531,.229,.137,.287);
  }
  f.box(bronze,0,8.553,3.533,25.16,.13,.22);
  for(const y of [7.673,8.255])f.box(gold,0,y,3.533,25.022,.054,.09);
  for(let j=-1;j<=1;j++){
    const x=7.44*j;
    f.box(ink,x,3.441,.333,7.069,5.983,.431);
    f.box(0x375c8d,x,3.698,.571,6.624,5.396,.105);
    for(let b=-1;b<=1;b++){
      const u=x+2.36*b;
      f.box(blue,u,9.032,.237,2.226,2.838,.189);
      l.box(0x88b0ce,u,9.616,.344,1.886,1.349,.056);
      l.box(0xffe4aa,u,8.756,.344,1.886,.224,.057);
      for(const v of sides)f.box(lapis,u+v*.404,9.48,.405,.089,1.94,.166);
      f.box(lapis,u,9.663,.436,2,.076,.127);
    }
  }
  for(const j of [-1.5,-.5,.5,1.5]){
    const x=j*7.44;
    // Cantilever brackets between machine bays. Each bracket is rooted
    // in the wall, staying above the marked cat passage.
    f.form(sand,x,1.44,1.582,[[0,.841,1.367],[.37,.752,1.176,0,0,gold],
      [3.165,.523,.866],[4.438,.593,1.108,.124,0,cream],[5.056,.806,2.456,.728,0,gold]]);
    f.box(bronze,x,5.28,2.16,.341,.181,.722);
    f.form(blue,x,4.695,1.922,[[0,.378,.24],[1.602,.483,1.929,.85],[1.861,.63,2.194,.89,0,cream]]);
    f.form(sand,x,7.393,2.516,[[0,1.21,1.365],[.185,1.228,1.382,0,0,gold],[.376,.894,1.036,0,0,cream],
      [2.384,.681,.812],[2.689,1.125,1.172,0,0,blue],[2.874,1.424,1.49,0,0,gold],[3.421,1.342,1.41]]);
    f.box(lapis,x,8.829,3.042,.312,1.916,.176);
    l.box(bulb,x,8.844,3.147,.102,1.573,.066);
  }
  f.box(blue,0,10.594,1.694,25.28,.456,3.541);
  f.box(gold,0,10.374,1.796,25.28,.096,3.588);
  cast(f);cast(l,true);
}

// Three neon tubes on the lower rear wall. Draw the rounded glass and
// local spill on a single quad. No scene lights or per-frame texture uploads.
function upSign(entrance){
  const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  const power=new Vector3(1,1,1);
  const glass=localMaterial(new ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{power:{value:power}},
    vertexShader:`
      varying vec2 xy;
      void main(){
        xy=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform vec3 power;
      varying vec2 xy;
      vec4 tube(float y,vec3 color,float on){
        vec2 a=vec2(abs(xy.x),xy.y-y);
        vec2 arm=vec2(.665,-.379);
        float d=length(a-arm*clamp(dot(a,arm)/dot(arm,arm),0.,1.));
        float aa=max(.002,fwidth(d)*.56);
        float glass=1.-smoothstep(.079-aa,.079+aa,d);
        float hot=1.-smoothstep(.016-aa,.046+aa,d);
        float halo=.42*exp(-10.*d)*on*(1.-smoothstep(.28,.39,d));
        vec3 ink=mix(color*.083,color,on)+vec3(.36)*hot*on;
        return vec4(ink*glass+color*halo,glass+halo*(1.-glass));
      }
      void main(){
        vec4 c=tube(-.41,vec3(.045,.96,.79),power.x)
              +tube(.19,vec3(1.,.69,.045),power.y)
              +tube(.79,vec3(.305,.05,1.),power.z);
        gl_FragColor=vec4(c.rgb/max(.001,c.a),min(1.,c.a));
        #include <colorspace_fragment>
      }`
  }));
  const sign=new Mesh(new PlaneGeometry(2.15,2.38),glass);
  sign.name='2/F neon';
  sign.position.set(0,3.098,-9.151);
  sign.userData.airborne=true;
  entrance.add(sign);
  return t=>{
    if(reduced?.matches){power.set(1,1,1);return;}
    const phase=t%1.64;
    const lit=1-MathUtils.smoothstep(phase,1.34,1.46);
    power.set(lit*MathUtils.smoothstep(phase,0,.065),
      lit*MathUtils.smoothstep(phase,.384,.449),
      lit*MathUtils.smoothstep(phase,.768,.833));
  };
}

// Twin enamel lift indicators sit at the cat's eye level in the two
// sightlines under the roller bridges, below the higher theatre fascia.
function indicator(root,x,y,z){
  const plate=panel(root,x,y,z,1.094,1.619,0,(c,w,h)=>{
    c.fillStyle='#122e49';c.fillRect(0,0,w,h);
    c.strokeStyle='#f7cb80';c.lineWidth=w*.028;c.strokeRect(w*.025,w*.025,w*.95,h-w*.05);
    c.fillStyle='#ffedc7';c.textAlign='center';c.textBaseline='middle';
    c.font='bold '+Math.floor(.49*w)+'px Arial';c.fillText('2/F',w*.5,h*.703);
    c.strokeStyle='#8df1df';c.lineWidth=w*.076;
    for(const v of [.205,.343]){
      c.beginPath();c.moveTo(.245*w,h*(v+.119));c.lineTo(.5*w,h*v);c.lineTo(.755*w,h*(v+.119));c.stroke();
    }
  },320);
  plate.rotation.x=-.098;
  plate.name='2/F indicator';
}

function gate(root,f,l){
  const z=-5.473;
  for(const s of sides){
    const x=s*3.215;
    f.form(sand,x,0,z,[[.039,2.345,2.328],[.38,2.373,2.359,0,0,umber],
      [.514,2.279,2.273,0,0,gold],[.724,2.276,2.27,0,0,blue],[.856,2.236,2.26,0,0,gold],
      [6.694,1.47,1.574,-.23,-s*.296],[6.832,1.578,1.631,-.23,-s*.296,bronze],
      // Flare the capitals outward, keeping the inner edges clear of
      // the car's side walls and their moving bands of light.
      [6.877,1.679,1.71,-.23,-s*.296,gold],[7.273,1.928,2.076,-.23,-s*.201,lapis],
      [7.392,2.002,2.187,-.23,-s*.151,gold],[7.508,1.995,2.182,-.23,-s*.151,cream]],.104);
    // A recessed standard follows the battered face rather than standing
    // free of it. Each metal ferrule binds a different length of stone.
    const pt=(t,u=0,b=0)=>[x+s*(u-.296*t),.856+5.838*t,-4.325-.573*t+b];
    for(const [u,c,r] of [[-.565,bronze,.052],[.565,bronze,.052]]){
      f.rod(c,pt(.006,u),pt(.989,u),r);
    }
    const plaque=(a,b,w,c,d)=>{
      const p=pt(a,-w,d),q=pt(a,w,d),u=pt(b,w,d),v=pt(b,-w,d);
      f.tri(c,p,q,u);f.tri(c,u,v,p);
    };
    plaque(.047,.967,.379,0x55627a,.016);
    plaque(.067,.945,.297,0x253e60,.027);
    for(let k=0;k<4;k++){
      const t=.11+k*.161;
      f.rod(sand,pt(t,0,.047),pt(t+.084,0,.047),.059);
      for(const a of sides){
        const tip=pt(t+.079,a*.195,.06);
        f.tri(k%2?pale:sand,pt(t+.011,0,.059),pt(t+.069,0,.059),tip);
      }
    }
    indicator(root,...pt(.324,0,.119));
    f.rod(gold,pt(.827,0),pt(.827,0,.113),.256,.256,16);
    l.rod(bulb,pt(.827,0,.107),pt(.827,0,.128),.168,.168,14);
    // A second return carries the balcony over the archive aisle.
    f.box(lapis,s*2.535,3.573,-7.791,.718,6.995,2.959);
    f.box(blue,s*2.906,3.637,-7.929,.087,5.73,2.351);
    for(const y of [.633,6.492])f.box(gold,s*2.58,y,-7.79,.803,.153,2.974);
    // A winged disk in a deep reveal on the return of the lift well.
    const cheek=group(root,s*2.97,3.578,-7.953,s*PI/2);
    const relief=new Figure(cheek);
    relief.box(ink,0,0,.021,2.019,5.089,.089);
    relief.box(lapis,0,0,.078,1.862,4.891,.051);
    for(const v of sides){
      relief.box(gold,v*.923,0,.113,.044,4.905,.049);
      for(let j=0;j<4;j++){
        const r=.856-j*.127;
        girder(relief,j%2?blue:pale,.068*v,.839-.178*j,v*r,1.437-j*.341,.134,.161,.049);
      }
      girder(relief,gold,.083*v,-.95,.678*v,-.39,.147,.191,.112);
      girder(relief,cream,.083*v,-1.402,.678*v,-.842,.147,.191,.112);
      for(const y of [-2.281,2.281])relief.box(sand,.431*v,y,.118,.832,.066,.059);
    }
    relief.rod(clay,[0,.723,.129],[0,.723,.215],.392,.392,22);
    ring(relief,gold,0,.723,.189,.387,.081,.066,22);
    relief.box(gold,0,-.703,.154,.091,2.102,.104);
    relief.box(cream,0,-1.799,.152,.985,.087,.079);
    cast(relief);
    // Two recessed reeds follow the slope of the tapering stone cheek.
    for(const v of sides){
      const joint=t=>[s*(4.239-.684*t),.866+t*5.786,z+v*(.662-.191*t)-.229*t];
      f.rod(bronze,joint(0),joint(.991),.061);
      f.rod(gold,joint(.059),joint(.094),.094);
      f.rod(lapis,joint(.632),joint(.686),.104);
    }
    f.box(umber,s*6.766,6.672,-6.179,7.426,.35,2.251);
    f.box(sand,s*6.787,6.946,-6.179,7.512,.248,2.316);
    f.box(lapis,s*6.779,7.192,-6.179,7.47,.282,2.457);
    for(const y of [7.357,8.193])f.box(gold,s*6.813,y,-5.137,7.423,.089,.147);
    for(let j=0;j<7;j++){
      const u=s*(3.918+j*1.011);
      f.box(bronze,u,7.77,-5.135,.081,.829,.13);
      f.box(pale,u,7.938,-5.135,.148,.23,.187);
    }
    girder(f,bronze,s*3.418,5.266,s*5.22,6.55,-5.704,.302,.42);
    girder(f,bronze,s*8.322,6.57,s*11.779,5.573,-4.566,.253,.343);
    f.box(gold,s*8.54,6.518,-5.041,.244,.295,1.276);
  }
  f.box(ink,0,8.025,-4.619,4.204,5.719,.229);
  // Set the rear wall of the upper landing back from the balustrade.
  // Two banks of clerestory slits let the warm workshop light through.
  for(const s of sides){
    f.box(ink,s*5.745,9.115,-7.314,7.055,3.616,.204);
    for(let j=0;j<4;j++){
      const x=s*(3.158+1.746*j);
      f.box(blue,x,9.157,-7.146,1.414,3.213,.194);
      l.box(0xffd793,x,9.312,-7.029,.881,2.21,.065);
      f.box(lapis,x,9.305,-6.928,.113,2.329,.197);
      for(const y of [8.607,10.038])f.box(lapis,x,y,-6.952,1.079,.082,.169);
      f.box(gold,x,10.539,-6.937,1.509,.141,.358);
    }
  }
  f.box(blue,0,5.492,-4.404,4.661,.959,.601);
  f.box(gold,0,5.011,-4.413,4.681,.105,.638);
  f.form(lapis,0,5.914,-4.361,[[0,4.74,.677],[.136,4.81,.691,0,0,gold],[.451,5.064,.829],
    [.537,5.167,.91,0,0,cream]]);
  sign(root,'SOLAR    THEATRE',0,5.464,-4.086,4.164,.714,0,'#172e52');
  for(let j=-4;j<=4;j++)f.box(blue,j*.412,8.693,-4.462,.327,4.32,.132);
  for(const s of sides){
    for(let j=0;j<7;j++){
      const a=.396+j*.232;
      girder(f,j%2?blue:gold,s*a,6.901,s*(a+.205),6.922,-3.899,.498-j*.053,.173);
    }
  }
  f.rod(umber,[0,6.931,-4.345],[0,6.931,-4.018],.437,.417,24);
  ring(f,gold,0,6.931,-4.015,.348,.084,.065,24);
  l.rod(bulb,[0,6.931,-4.026],[0,6.931,-3.993],.296,.29,22);
}

export function hall(root,recess){
  const tree=group(root),f=new Figure(tree),l=new Figure(tree);
  tree.name='Atlas gantry';
  for(const s of sides)crane(f,l,s);
  cast(f);cast(l,true);
  const entrance=group(tree,0,0,-recess),p=new Figure(entrance),lamps=new Figure(entrance);
  gate(entrance,p,lamps);
  cast(p);cast(lamps,true);
  return upSign(entrance);
}
export {aisle};
