// The three thresholds are tangencies of a single open spiral. A rider
// enters at the matching arc distance and always follows the same trough.
import * as T from '../vendor/three.module.min.js';
import {Figure,drum} from './scenics.js?v=54';
import {lawn} from './land.js?v=43.6';

export const levels=[5.2,9.6,14].map(y=>y+lawn);
export const levelAt=y=>Math.min(2,Math.max(0,Math.floor((y-levels[0]+.46)/4.4)));
const {sin,cos,PI}=Math,turn=2*PI,x=-10.8,z=8.04,r=4.02,R=1.01;
const per=64,loops=3.25,lead=5;
export function expressSlide(){
  const points=[];
  for(let i=-lead;i<=loops*per;i++){
    const t=i/per,a=t*turn;
    const rise=t<2?14-4.4*(t-.68*sin(a)/turn):5.2-3.24*(t-2-.68*sin(a)/turn);
    points.push(new T.Vector3(x+r*sin(a),rise+R,z-r*cos(a)));
  }
  for(const [v,h] of [[9.28,.95],[11.41,.42],[13.75,.163],[15.35,.086],[16.61,.08]])
    points.push(new T.Vector3(x+r,h+R,v));
  const curve=new T.CatmullRomCurve3(points);
  curve.arcLengthDivisions=(points.length-1)*6;
  const arc=curve.getLengths();
  return {curve,length:curve.getLength(),lane:37+x,out:37+x+r,radius:R,closed:false,
    starts:[2,1,0].map(k=>arc[(lead+k*per)*6])};
}

export function silverFlume(g,s){
  const f=new Figure(g);
  const ivory=0xfff4e5,navy=0x193c61,brass=0xedbe74;
  drum(f,navy,x,0,z,.62,.4);
  drum(f,ivory,x,.38,z,.365,13.93,.307);
  drum(f,navy,x,14.31,z,.44,.13);
  drum(f,brass,x,14.44,z,.22,.36,.05);
  for(let k=0;k<3;k++)for(let j=0;j<4;j++){
    const a=turn*(k+j/4),d=s.curve.points[lead+k*per+j*per/4].y-R;
    const edge=[x+sin(a)*r,d-.095,z-cos(a)*r];
    f.rod(0xf0ae78,[x,d-.96,z],edge,.122,.09,9);
    drum(f,brass,x,d-1.11,z,.39,.23);
    drum(f,ivory,edge[0],d-.22,edge[2],.275,.191);
  }
  const xyz=[],ids=[],n=22,last=(s.curve.points.length-1)*2;
  let lips,threshold;
  for(let i=0;i<=last;i++){
    const u=i/last,p=s.curve.getPoint(u),v=s.curve.getTangent(u);
    const normal=new T.Vector3(v.z,0,-v.x).normalize();
    const q=i-lead*2,d=Math.min(Math.abs(q),Math.abs(q-2*per),Math.abs(q-4*per));
    const open=1-T.MathUtils.smoothstep(d,5,9);
    const point=(a,rad=R)=>[p.x+normal.x*rad*sin(a),p.y-rad*cos(a),p.z+normal.z*rad*sin(a)];
    const edge=PI/2*(1-open);
    for(let j=0;j<=n;j++){
      const k=xyz.length/3;
      xyz.push(...point(-PI/2+(PI/2+edge)*j/n));
      if(i&&j)ids.push(k-n-2,k-1,k,k-n-2,k,k-n-1);
    }
    const rims=[-PI/2,edge].map(a=>[point(a-.074),point(a,R+.078),point(a+.074)]);
    if(lips)for(let j=0;j<2;j++)if(!j||d>4)f.join(ivory,lips[j],rims[j]);
    lips=rims;
    if(open===1){
      // Fan the mouth out to the full doorway. A rectangular landing
      // leaves a triangular hole at each jamb on a curved trough.
      const lap=Math.round(q/(2*per)),k=Math.max(0,2-lap);
      const at=point(edge),side=(q-lap*2*per)/5;
      const wall=[x+1.42*side,levels[k]-lawn+.029,2.58];
      if(threshold){
        const [a,b]=threshold;
        f.tri(0xb5c5d5,a,b,at);f.tri(0xb5c5d5,b,wall,at);
      }
      threshold=[at,wall];
      if(d===5){
        const foot=[wall[0],wall[1]+.039,wall[2]];
        f.rod(ivory,at,foot,.073,.084,10);
        const rail=[foot[0],foot[1]+.544,foot[2]+.136];
        const end=[at[0],at[1]+.158,at[2]-.058];
        f.rod(brass,foot,rail,.042);
        f.rod(brass,at,end,.035);
        f.rod(navy,rail,end,.063,.044,10);
        const base=a=>[a[0],a[1]-.211,a[2]];
        f.tri(0x7693af,at,base(at),wall);f.tri(0x7693af,base(at),base(wall),wall);
      }
    }else threshold=null;
  }
  const p=s.curve.points[0],a=-turn*lead/per;
  for(let j=0;j<18;j++){
    const q=t=>[p.x+R*sin(t)*sin(a),p.y-R*cos(t),p.z-R*sin(t)*cos(a)];
    f.tri(navy,p.toArray(),q((j-9)*PI/18),q((j-8)*PI/18));
  }
  const body=new T.BufferGeometry();
  body.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  body.setIndex(ids);body.computeVertexNormals();
  g.add(new T.Mesh(body,new T.MeshPhongMaterial({color:0xc5d6e5,side:T.DoubleSide,shininess:32})));
  f.finish();
}