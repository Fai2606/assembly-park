import * as T from '../vendor/three.module.min.js';

// Uneven banks with a windward shoulder, a high crest and smaller tufts in
// front and behind. X, height, depth, radius in local cloud coordinates.
const banks=[
  [[-1.18,.06,0,.36],[-.73,.16,.04,.48],[-.14,.43,-.13,.69],[.55,.25,.04,.54],[1.12,.04,-.05,.38],[-.49,.03,.44,.39],[.23,.06,.42,.44],[.48,.02,-.51,.37]],
  [[-1.28,.01,0,.29],[-.84,.13,.06,.45],[-.35,.19,-.13,.5],[.33,.37,.05,.66],[.89,.15,-.15,.47],[1.28,.01,.03,.28],[-.16,.02,.44,.41],[.25,.05,-.47,.44]],
  [[-1.05,.04,-.07,.44],[-.5,.47,.04,.63],[.15,.18,-.2,.57],[.67,.09,.07,.49],[1.28,.01,.02,.31],[-.82,.01,.38,.33],[.02,.02,.45,.46]],
  [[-1.25,.03,0,.31],[-.7,.12,-.13,.5],[-.24,.14,.29,.51],[.18,.52,0,.69],[.95,.16,-.08,.47],[1.34,.02,.04,.26],[.62,.04,.44,.41],[-.23,.1,-.43,.43]],
  [[-1.04,.1,.02,.41],[-.36,.28,-.1,.6],[.5,.17,.04,.57],[1.16,.02,-.09,.34],[-.58,.01,.39,.37],[.03,.01,.46,.34],[.34,.02,-.46,.33]],
  [[-1.18,.03,.08,.34],[-.69,.29,-.09,.56],[.01,.26,.13,.55],[.55,.35,-.09,.57],[1.11,.06,.08,.4],[-.54,.02,.44,.37],[.44,.03,.41,.41],[-.07,.02,-.44,.4]]
];

function field(puffs,x,y,z){
  let d=10;
  for(let i=0;i<puffs.length;i++){
    const p=puffs[i],dx=x-p[0],dy=y-p[1],dz=z-p[2];
    const v=Math.sqrt(dx*dx+dy*dy+dz*dz)-p[3];
    const overlap=Math.max(0,.19-Math.abs(d-v));
    d=Math.min(d,v)-overlap*overlap/.76;
  }
  return d;
}

// Surface nets. A mixed cell contributes one vertex at the mean of its
// edge crossings. The four cells surrounding each crossing form a quad.
// Keep one skin on the underside too, including when viewed from the rides.
function contour(puffs,step){
  const nx=Math.ceil(3.9/step)+1,ny=Math.ceil(2.38/step)+1,nz=Math.ceil(2.5/step)+1;
  const values=new Float32Array(nx*ny*nz),cells=new Uint16Array(values.length);
  const stride=[1,nx,nx*ny],xyz=[],faces=[],colors=[];
  for(let z=0,i=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)
    values[i++]=field(puffs,x*step-1.95,y*step-.89,z*step-1.25);
  const corners=[0,1,nx,nx+1,nx*ny,nx*ny+1,nx*ny+nx,nx*ny+nx+1];
  const shade=new T.Color(0xdce8f7),white=new T.Color(0xfffefe),tone=new T.Color();
  for(let z=0;z<nz-1;z++)for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++){
    const i=x+nx*(y+ny*z);
    let mask=0;
    for(let k=0;k<8;k++)if(values[i+corners[k]]<0)mask|=1<<k;
    if(!mask||mask===255)continue;
    const id=cells[i]=xyz.length/3;
    let sx=0,sy=0,sz=0,count=0;
    for(let axis=0;axis<3;axis++){
      const bit=1<<axis;
      for(let k=0;k<8;k++){
        if(k&bit)continue;
        const j=i+corners[k],a=values[j],b=values[j+stride[axis]];
        if((a<0)===(b<0))continue;
        const t=a/(a-b);
        sx+=axis===0?t:k&1;
        sy+=axis===1?t:(k>>1)&1;
        sz+=axis===2?t:(k>>2)&1;
        count++;
        if(k)continue;
        const u=stride[(axis+1)%3],v=stride[(axis+2)%3];
        const p=cells[i-u],q=cells[i-u-v],r=cells[i-v];
        if(a<0)faces.push(id,p,q,id,q,r);
        else faces.push(id,r,q,id,q,p);
      }
    }
    const h=(y+sy/count)*step-.89;
    // Compress the lower half gradually so there is no cut plane, hanging
    // middle lobe or independent blue disk at sunset.
    const crest=h<-.14?0:h>.14?h:(h+.14)**2/.56;
    const height=.34*h+.66*crest;
    xyz.push((x+sx/count)*step-1.95,height,(z+sz/count)*step-1.25);
    tone.copy(shade).lerp(white,T.MathUtils.smoothstep(height,-.19,.27)).toArray(colors,id*3);
  }
  const mesh=new T.BufferGeometry();
  mesh.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  mesh.setIndex(faces);
  mesh.computeVertexNormals();
  return mesh;
}

export function cloudShapes(lite){
  return banks.map(puffs=>contour(puffs,lite?.228:.152));
}
