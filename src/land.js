import * as T from '../vendor/three.module.min.js';
import { makePlan } from './streets.js?v=17';
import { lake } from './track.js?v=13';

const {sin,cos,PI,hypot}=Math;
const tau=2*PI;
export const lawn=-4.54;
export const pool={x:-47,z:-100.5,rx:6.72,rz:7.36,level:lawn+.055};
export function poolRadius(x,z){
  return Math.hypot((x-pool.x)/pool.rx,(z-pool.z)/pool.rz);
}
export const coast={x:61,z:1,rx:195*1.1,rz:195*1.1};

// The same closed contours define the drawing, car edge and landing surface.
// Chords are short enough to keep the shoreline accurate within a few cm.
function extent(a,inner) {
  if(inner) return 1+.073*cos(3*a-.72)+.044*sin(5*a+.44)+.027*cos(7*a+.25);
  return (Math.abs(cos(a))**2.62+Math.abs(sin(a))**2.62)**(-1/2.62)
    * (1+.036*cos(5*a-.36)+.029*sin(7*a+.4)+.021*cos(11*a+.8));
}
export function shorePoint(a,inner,pad=0,y=lawn) {
  const {x,z,rx,rz}=inner?lake:coast;
  const f=extent(a,inner);
  return [x+(rx*f+pad*(inner?rx/rz:1))*cos(a),y,z+(rz*f+pad)*sin(a)];
}
export function margin(x,z,inner) {
  const ref=inner?lake:coast;
  const u=(x-ref.x)/ref.rx,v=(z-ref.z)/ref.rz;
  return (hypot(u,v)-extent(Math.atan2(v,u),inner))*Math.min(ref.rx,ref.rz);
}
// Coastal motor road. Use arc samples for the causeway, village verge,
// tunnel and traffic alike. Positive offsets point towards the sea.
export const segments=512, da=tau/segments, roadOffset=-15;
export const tunnel=337, bridge=389;
export const streetPlan=makePlan(i=>{
  const [x,,z]=shorePoint(i*da,false,roadOffset-.8);
  return [x,z];
});
const {smoothstep}=T.MathUtils;
const station=(a,c)=>Math.atan2(sin(a-c*da),cos(a-c*da))/da;
const interval=(a,c)=>Math.abs(station(a,c));
// The deck is a straight chord. Cross-sections use its normal, so both
// lanes, arches and rails stay parallel over the entire inlet.
const span=17;
const [ax,,az]=shorePoint((bridge-span)*da,false,roadOffset);
const [bx,,bz]=shorePoint((bridge+span)*da,false,roadOffset);
const length=hypot(bx-ax,bz-az);
const nx=(bz-az)/length,nz=(ax-bx)/length;
const approach=d=>smoothstep(Math.abs(d),span,21);
export function roadSide(x,z,pad=margin(x,z,false),a){
  const side=pad-roadOffset;
  if(Math.abs(side)>10)return side;
  const angle=a??Math.atan2(z-coast.z,x-coast.x);
  return T.MathUtils.lerp((x-ax)*nx+(z-az)*nz,side,approach(interval(angle,bridge)));
}
// Clamp both sides of a hill. The signed offset on the inland side
// must fall to zero before the outer mesh meets the flat grass.
const bell=(d,w)=>Math.abs(d)<w?.5+.5*cos(PI*d/w):0;
export const inlet=a=>43*(1-smoothstep(interval(a,bridge),11,19));
export function elevation(a,pad) {
  const d=pad-roadOffset;
  const bank=1-smoothstep(Math.abs(d),5.7,20);
  const rolling=9*bell(interval(a,80),23)+14*bell(interval(a,158),24)
    +7*bell(interval(a,213),16)+11*bell(interval(a,282),16)+7*bell(interval(a,448),21);
  const mounds=bell(d+25,16)*(14*bell(interval(a,113),14)+18*bell(interval(a,248),17)
    +12*bell(interval(a,148),11)+10*bell(interval(a,45),13));
  // Cut a level corridor for the full carriageway and its shoulders.
  // Leave the coast's own banking intact, and blend into the slopes away
  // from the road. Both ground vertices and wheel contact use this cut.
  let rise=bank*rolling+mounds;
  if(rise>0 && d< -5.7){
    const [x,,z]=shorePoint(a,false,pad);
    // Keep the coastal bank below the Milliner cottage's floor.
    rise*=smoothstep(Math.hypot(x-190.8,z-94.5),10,16);
    const verge=smoothstep(streetPlan.distance(x,z,24),9,24);
    rise*=1-(1-verge)*smoothstep(-d,5.7,11);
    // Flatten the giant's walking strip while leaving the guardrail and
    // the bank below the actual carriageway at their original heights.
    rise*=1-(1-smoothstep(interval(a,97),6,13))*smoothstep(-d,5.7,8.25);
  }
  return lawn+rise*(1-smoothstep(pad,-6,0));
}
export function roadPoint(a,side=0,lift=0) {
  const pad=roadOffset+side;
  const road=shorePoint(a,false,pad,elevation(a,pad)+lift);
  const d=station(a,bridge),blend=approach(d);
  if(blend<1){
    const t=.5+.5*d/span;
    road[0]=T.MathUtils.lerp(ax+(bx-ax)*t+nx*side,road[0],blend);
    road[2]=T.MathUtils.lerp(az+(bz-az)*t+nz*side,road[2],blend);
  }
  return road;
}
export function outsideDeck(x,z,r=0) {
  const pad=margin(x,z,false);
  if(pad < -45-r)return false;
  const a=Math.atan2(z-coast.z,x-coast.x);
  return pad>-r || (pad>-inlet(a)-r && Math.abs(roadSide(x,z,pad,a))>5.1-r);
}
export function landHeight(x,z) {
  const d=margin(x,z,false);
  return d<-59 ? lawn : elevation(Math.atan2(z-coast.z,x-coast.x),d);
}
export function hillRoof(a) {
  return 11+13*bell(interval(a,tunnel),12);
}
export function tunnelHeight(x,z) {
  const a=Math.atan2(z-coast.z,x-coast.x);
  const d=margin(x,z,false)-roadOffset;
  if (interval(a,tunnel)>11 || Math.abs(d)>17)return null;
  return lawn+hillRoof(a)*(1-smoothstep(Math.abs(d),3,17));
}
// Inset is measured from the turf towards the water. Rendering and wheel
// contact both use these same section heights, including the two lips.
const beach=[[0,lawn],[1.2,-4.79],[2.7,-5.61],[7.6,-9.18],[9.6,-10.75],[9.6,-11.4]];
export function beachHeight(x,z) {
  const d=-margin(x,z,true);
  if(d<=0)return landHeight(x,z);
  for(let i=1;i<beach.length-1;i++){
    const [a,y]=beach[i-1],[b,h]=beach[i];
    if(d<=b)return y+(d-a)/(b-a)*(h-y);
  }
  return -10.75;
}
export function groundAt(x,z) {
  return !outsideDeck(x,z) && margin(x,z,true)>=0 ? landHeight(x,z) : null;
}
const steps=segments;
export function ribbon(parent,mat,first,last,coastCut=false) {
  const xyz=[],uv=[],indices=[];
  for(let i=0;i<=steps;i++) {
    const a=i*tau/steps;
    for(const [inner,pad,y] of [first,last]){
      const edge=inner||!coastCut?0:inlet(a);
      const dy=y===lawn&&!inner&&coastCut ? elevation(a,-edge)-lawn : 0;
      const p=shorePoint(a,inner,pad-edge,y+dy);
      xyz.push(...p);
      uv.push((p[0]+p[1]*.32)/154,(p[2]+p[1]*.46)/154);
    }
    const k=i*2;
    if(i<steps)indices.push(k,k+2,k+1,k+1,k+2,k+3);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh=new T.Mesh(geometry,mat);
  mesh.receiveShadow=true;
  parent.add(mesh);
  return mesh;
}

// Both exposed faces follow the same shoreline samples as the water and sand.
// Keep the profile flush. Bedding lines wander and pinch without adding ledges.
export function strata(parent,upper,top,bottom) {
  const bands=upper
    ? [[0,0x815343],[.26,0xb97f60],[.39,0xedc58c],[.48,0xa97455],
       [.54,0xd9aa79],[.74,0xe9c898],[.84,0x9b745e],[1]]
    : [[0,0xd2ae84],[.10,0x987461],[.24,0x705549],[.34,0x957060],
       [.42,0xb58a6b],[.47,0x896353],[.72,0x775345],[1]];
  const pos=[],colors=[],index=[];
  for(let i=0;i<=segments;i++){
    const a=(i%segments)*da,b=a+(upper?0:.39);
    const drift=.063*sin(9*b)+.035*cos(19*b)+.019*sin(52*b)+.009*cos(109*b);
    const section=bands.map(([v],j)=>{
      const f=v+(drift+.024*sin(14*b+1.1*j)+.014*cos(43*b-.6*j))*Math.min(1,v*7,(1-v)*6);
      const pad=upper ? .31-1.02*f-inlet(a) : -5-.9*f;
      return shorePoint(a,false,pad,top+(bottom-top)*f);
    });
    for(let j=0;j<bands.length-1;j++){
      const k=pos.length/3,n=2*(bands.length-1);
      pos.push(...section[j],...section[j+1]);
      const color=new T.Color(bands[j][1]).multiplyScalar(1+.06*cos(22*b+j)+.025*sin(91*b));
      colors.push(...color.toArray(),...color.multiplyScalar(.87).toArray());
      if(i<segments)index.push(k,k+n,k+1,k+1,k+n,k+n+1);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(index);geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  mesh.name=upper?'Coastal sandstone':'Lake foundation';
  parent.add(mesh);
}

export function makeGround(park,texture) {
  const terrain=new T.Group();
  terrain.name='Garden terrace';
  park.add(terrain);
  const paint=(color,map=null)=>new T.MeshLambertMaterial({color,map,side:T.DoubleSide});
  const grass=paint(0x66994f,texture),lighter=paint(0x82af58,texture),lip=paint(0x45834d);
  grass.userData.dunes=true;
  const bank=paint(0xda9e67),bedrock=paint(0x97644c);
  const sand=paint(0xffdc99);
  // A through-hole in a single slab. The lake has no separate bottom or tank.
  // A continuous driveable promenade, flush with the lawn. Shared seams
  // keep it stable when looking across the entire scene in Toy View.
  ribbon(terrain,lighter,[true,0,lawn],[true,6,lawn]);
  ribbon(terrain,grass,[true,6,lawn],[false,-60,lawn]);
  // Loft grass outward from the flat meadow. Recede at the inlet to expose
  // the same water volume beneath the bridge. Sample the wheel height here.
  const edge=[],faces=[],tex=[];
  const bands=48;
  for(let i=0;i<=segments;i++){
    const a=i*da;
    for(let j=0;j<=bands;j++){
      const d=-60+(60-inlet(a))*j/bands;
      const [x,y,z]=shorePoint(a,false,d,elevation(a,d));
      edge.push(x,y,z);tex.push(x/154,z/154);
      const k=i*(bands+1)+j;
      if(i<segments&&j<bands)faces.push(k,k+bands+1,k+1,k+1,k+bands+1,k+bands+2);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(edge,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
  geo.setIndex(faces);geo.computeVertexNormals();
  terrain.add(new T.Mesh(geo,grass));
  const coats=[lip,bank,sand,sand,bedrock];
  beach.slice(1).forEach(([w,y],i)=>{
    ribbon(terrain,coats[i],[true,-w,y],[true,-beach[i][0],beach[i][1]]);
  });
  ribbon(terrain,lip,[false,0,lawn],[false,.31,-6.36],true);
  strata(terrain,true,-6.36,-20.19);
  // A deep, rolled shoreline with a shallow underside in the swimmable
  // interior. Keep the sand ramp, lake level and dive clearances intact.
  const shelf=paint(0x599e9c);
  shelf.userData.tunnelSlab=true;
  ribbon(terrain,paint(0x775137),[false,-.71,-20.19],[false,-2.26,-21.43],true);
  ribbon(terrain,shelf,[false,-2.26,-21.43],[false,-5.76,-11.4],true);
  ribbon(terrain,shelf,[false,-5.76,-11.4],[true,-9.6,-11.4],true);
  return terrain;
}
