// All plans use the view at the end of the drive. X points to starboard,
// Z back to the road. The same spiral is sampled for steps and passengers.
import {prismHeight,prismSolid,playHeight,playSolid,upper} from './routes.js?v=45';
import {hall,rounded,touchesPost,touchesDirectory} from './passage.js?v=45';
const {sin,cos,PI,abs,hypot}=Math;
export const storey=14.4, edge=17, length=35, width=16, bridges=[0,14,-5.7,13],levels=bridges.length;
export const ceiling=storey-.602, roof=storey*levels-.5;
// Paired balcony intakes and the single lobby outlet, in hall coordinates.
export const mailZ=-13.68,mailX=-5.13,outlet=-14.35;
export function atTube(x,z,l){
  return l>0&&abs(z-mailZ)<1.14&&abs(x)<=edge+3.1&&abs(x)>=edge-.1;
}
export const span=(level,side)=>level===2&&side>0?90:level===3?(side>0?56:58):length;
// Ease the helix into a straight, level comb plate. Offset the balustrades
// along the actual path normal, so both rails end at the balcony edge.
export const ports=[.48,7.52], join=.155;
const arc=2*PI-.96, entry=.48+arc*join;
function sweep(t){
  const k=Math.min(t,1-t),s=t<.5?1:-1;
  if(k>=join)return .48+t*arc;
  if(k<=0)return Math.PI/2*s;
  const u=k/join,v=1-u;
  const cx=12+5.5*cos(entry),cz=5.5*sin(entry),reach=5.5*arc*join/3;
  const dx=-1.4*v*v+2*v*u*(cx+reach*sin(entry)-15.49)-u*u*reach*sin(entry);
  const dz=2*v*u*(cz-reach*cos(entry)-3.52)+u*u*reach*cos(entry);
  return s*Math.atan2(-dx,dz);
}
export function flightAngle(t){return sweep(t);}
export function flight(side,level,t,r=5.5){
  const k=Math.min(t,1-t),s=t<.5?1:-1,a=sweep(t);
  let x=12+r*cos(a),z=r*sin(a);
  if(k<=0){x=16.89-5.5*arc*k;z=(3.52+r-5.5)*s;}
  else if(k<join){
    const u=k/join,v=1-u,reach=5.5*arc*join/3;
    const cx=12+5.5*cos(entry),cz=5.5*sin(entry);
    x=16.89*v**3+3*15.49*u*v*v+3*(cx+reach*sin(entry))*v*u*u+cx*u**3+(r-5.5)*cos(a);
    z=s*(3.52*(v+3*u)*v*v+3*(cz-reach*cos(entry))*v*u*u+cz*u**3)+(r-5.5)*sin(a);
  }
  const lead=.052,progress=(k<lead?Math.max(0,k)**2/(2*lead):k-lead/2)/(1-lead);
  return [side*x,storey*(level+(t<.5?progress:1-progress)),4+z];
}
export function local(p){return [hall.z-p.z,p.x-hall.x];}
export function place(p,x,y,z){return p.set(hall.x+z,hall.y+y,hall.z-x);}
export function landingAt(x,z,level){
  if(abs(abs(x)-18.1)>2.25)return 0;
  if(abs(z-ports[1])<1.38&&level<levels-1)return 1;
  if(abs(z-ports[0])<1.38&&level>0)return -1;
  return 0;
}
export function inSpace(u,v,l){return l===3&&u>edge+5;}
// Centres, radii, rise and bounce impulse. The same rounded profiles drive
// both the rings of the inflatable and the height under the paws.
export const sofas=[
  {x:13,z:9,w:7.5,face:1,count:4},
  {x:29,z:6,w:3.71,face:-1,count:2},
  {x:29,z:11,w:3.71,face:-1,count:2}
];
// Each glass menu case sits just off its delivery axis. Keep these
// solids separate from the central drum, leaving the gaps walkable.
export const menu=['BURGER','SUNDAE','CITRUS'].map((name,i)=>{
  const angle=(i-1)*.968,side=angle+(i===0?-.344:.344);
  return {name,angle,x:19+9.12*sin(angle),z:-8+9.12*cos(angle),
    caseX:5.78*sin(side),caseZ:5.78*cos(side)};
});
export const midwayKeys=[10.32,17.5,24.68],midwayZ=7.531;
export function midwayKey(x,z,h){
  if(h>=.373||Math.abs(z-midwayZ)>=1.156)return -1;
  return midwayKeys.findIndex(k=>hypot(x-k,z-midwayZ)<1.156);
}
export const pads=[
  [11,7.7,4.33,.63,10.2],[20,6.6,4.51,1.08,12.2],[28,9,3.33,1.42,13.3],
  [11,-6.8,4.68,1.02,11.5],[21,-6,5.06,1.37,13.1],[29.6,-9.2,3.64,.65,10.5],
  [28.2,-.64,3.62,.8,11.8]
];
export function swell(t){return t<.72?1:.5+.5*cos(PI*Math.min(1,(t-.72)/.28));}
export function cushion(u,v,l){
  if(l!==2||u<edge)return 0;
  for(const [x,z,r,,kick] of pads)if(hypot(u-edge-x,v-z)<r*.71)return kick;
  return 0;
}
// The beds are ankle-deep. Only solid furniture and the animals block travel.
export const stairStart=10, tread=.58, riser=.2, terrace=4*riser;
export const lampRows=[[4.61,5.44],[11.7,7.12]],lampColumns=Array.from({length:5},(_,j)=>7.44+j*5.75);
export const parterres=[], urns=[];
for(const s of [-1,1]){
  parterres.push({x:7.19,z:7.09*s,w:5.28,d:9.43,species:s<0?0:1});
  for(const [i,x] of [16.45,26.12].entries()){
    parterres.push({x,z:4.04*s,w:7.93,d:5.22,species:(s<0?2:4)+i});
    parterres.push({x,z:10.92*s,w:7.93,d:6.53,species:(s<0?4:2)+i});
  }
  for(const [x,z] of [[6.97,12.68],[31.88,4.62],[31.88,12.68]])urns.push([x,z*s]);
}
export const gardeners=[
  ['crane',9.24,-1.91,1.34,-.65,.41],['doe',21.29,3.65,1.35,-2.81,.65],
  ['goose',14.16,-7.16,1.01,1.88,.44],['egret',27.31,7.18,1.18,-1.81,.38],
  ['stag',31.17,-2.67,1.23,-.65,.68],['hornbill',32.57,8.19,1.52,-1.82,0]
];
export function bedHeight(x,z){
  for(const q of parterres){
    const inset=Math.min(q.w/2-abs(x-q.x),q.d/2-abs(z-q.z));
    if(inset>-.28)return Math.min(.154,(inset+.28)*.41);
  }
  return 0;
}
const gardenBounds=[
  ...gardeners.filter(g=>g[5]).map(([,x,z,,,r])=>[x,z,-r,0,2.64]),
  ...urns.map(([x,z])=>[x,z,-.8,0,5.1]),
  [34.28,0,.72,15.6,6.83,true],
  ...[-1,1].flatMap(s=>[[19.5,15.44*s,15.5,.56,5.1,true],[32.59,8.59*s,.68,2.03,2.26,true]])
];
const tau=PI*2;
export function crown(x){return 3.56*cos(Math.min(abs(x),edge)*PI/(2*edge))**2;}
export function surface(u,v,l,foot=0){
  if(l===1&&abs(v-bridges[1])<=2)return crown(u);
  const x=abs(u)-edge;
  if(l===1&&u<0&&x>8.5&&x<31.5&&abs(v-8.4)<6.5)return .086;
  if(l===3&&u<0)return prismHeight(x,v,foot);
  if(l===2&&u>0&&x>=32)return playHeight(x,v,foot);
  if(l===2&&u>0)for(const [cx,cz,r,h] of pads){
    const t=hypot(x-cx,v-cz)/r;if(t<1)return .05+h*swell(t);
  }
  if(l===2&&u<0)return bedHeight(x,v)+Math.min(terrace,Math.max(0,(x-stairStart+tread/2)*riser/tread));
  return 0;
}
// Bounds in the local coordinates of each wing, with the origin at the
// balcony rail. Negative radii denote round obstacles. The fifth value is height.
// Aisles at seats 0, 6 and 14 let the visitor reach the chart table.
// Radius, half-length and breadth also describe the delegates' footprints.
export const delegates=[
  [1,'crane',1.75,7.73,1.09,.39],[2,'doe',1.59,8,1.28,.47],
  [3,'zebra',1.43,8.14,1.69,.48],[4,'dairy',1.38,8.33,1.82,.61],
  [5,'goose',1.87,7.85,1.16,.51],[7,'camel',1.36,8.48,1.87,.55],
  [8,'sheep',1.77,8.12,1.51,.67],[9,'giraffe',1.23,8.58,1.89,.56],
  [10,'bison',1.28,8.36,1.79,.67],[11,'hornbill',1.79,7.56,1.11,.48],
  [12,'horse',1.47,8.38,1.76,.51],[13,'egret',1.76,7.71,1.23,.43],
  [15,'stag',1.41,8.18,1.38,.49],[16,'pig',1.63,8.06,1.45,.57],
  [17,'bear',1.39,8.21,1.44,.59]
].map(([i,kind,size,r,d,w])=>{
  const a=i*PI/9;
  return {kind,size,a,r,d,w,x:19+r*sin(a),z:-2+r*cos(a)};
});
export const furniture=[
  [
    [
      [6.46,8.82,.08,1.1,1.87],[8.4,-4.86,1.72,8.89,2.46],[10.39,6.35,1.12,2.18,5.86],
      [21,6.35,9.67,2.19,4.65],[29,3.35,-2.04,0,9.8],
      [18.5,-10.4,6.93,1.87,4.38],[23.89,-8.38,-2.31,0,4.46],
      [27,-1,-1.14,0,4.81],[13.3,-1.6,-1.32,0,4.52],
      [33.88,0,1.04,14.3,7.93],[32.45,13.45,.2,1,7.2],[32.45,-13.45,.2,1,7.2]],
    [[34.52,-2,.566,12.49,8.32],[19,-15.56,9.46,.74,8.32],[19,-2,-6,0,2.07],...delegates.flatMap(({x,z,w,d,a})=>[-1,0,1].map(s=>[x+s*(d-w)*sin(a),z+s*(d-w)*cos(a),-w,0,3.35])),[31,-12,-1.063,0,4.67],[7,-12,-1.009,0,4.36],[18,12,10,1.45,2.6]]
  ],[
    [[19,-8,-5.31,0,9.24],...menu.map(o=>[19+o.caseX,-8+o.caseZ,-.647,0,2.48]),...[1,-1].map(s=>[19+5.38*s,-9.2,.42,.156,10]),[30,-9,1.66,3.13,3.94],...sofas.map(({x,z,w})=>[x,z,1.095,w/2,2.02]),[22,7,-1.73,0,.923],[21,15.1,9.79,.551,6.5],[15.4,12.37,-.46,0,3.33],[26.59,4.23,-.46,0,3.33],[11,13,-1.3,0,4],[31,13,-1.3,0,4]],
    [[34.31,0,.55,10.66,7.64],[17.5,-2.174,10.881,7.302,1.528],[30.47,8.056,-2.874,0,3.48],[8,10,-1.5,0,2],[17,-14.21,3.84,.827,3.1]]
  ],[
    gardenBounds,
    [
      [6.4,0,-.71,0,4.98],[16.08,0,-.71,0,5.14],[24.13,0,-.71,0,4.98],
      [20,14.31,13.83,.93,3.22],[20,-14.46,13.83,.84,3.26],
      ...[-1,1].flatMap(s=>[
        [47.83,4.95*s,.29,2.11,1.2],[47.96,5.14*s,-1.37,0,9.53],
        [43.34,14.35*s,3,.53,7],
        ...[40.74,45.92].flatMap(x=>[8.63,13.86].map(z=>[x,z*s,-.148,0,11]))
      ])]
  ],[
    [...[ [16,0],[17,-10.1],[39,2],[26,10] ].map(([x,z])=>[x,z,-1.1,0,2.48]),[57.57,0,.42,15,14],[7.22,-8.5,-1.94,0,6.4],[43,10,-2,0,5],[26,-5.32,-1.93,0,10],[36,10.87,-1.93,0,10],
      [51,9.22,-1.55,0,8],[10,10.39,-1.55,0,6.5],[34,-9.9,-1.55,0,7]],
    [[30,0,-6.3,0,14]]
  ]
];
export function solid(x,z,l,r=.55,eye=0,foot=0,spring=null,lens=false){
  const a=abs(x),u=a-edge;
  if(a>edge+span(l,x)-r||eye>storey-.56&&u>-.2)return true;
  if(l){
    // The guardrail sits inboard of the deck. Allow room for the rounded
    // top bar and the small side-to-side movement of the bear as it walks.
    const bridge=abs(z-bridges[l])<(lens?2:1.94-.071-.03)-r;
    if(abs(u)<r+.24&&abs(abs(z-mailZ)-1.748)<r+.12&&eye<3.92)return true;
    if(abs(z)>width-r&&(u>-.2||eye<1.18))return true;
    if(u<r&&!bridge&&!(u>-.65&&landingAt(x,z,l)))return !lens&&(!eye||eye<1.18);
    if(eye>7.22&&eye<9.54&&abs(u)<.52&&abs(z)<6.8)return true;
    if(bridge&&u<0)return false;
  }else{
    if(eye<6.68&&rounded(x-mailX,z-outlet+1.62,1.78,1.62,r))return true;
    if(eye<4&&touchesDirectory(x,z,r))return true;
    if(z>17&&rounded((a-18.45-z+23.1)*.7071,(a-18.45+z-23.1)*.7071,2.88,1.24,r))return true;
    if(z>29.67-r||z< -21.52+r||abs(z)>width-r&&a>26.5-r||
        abs(z)>width-r&&a+abs(z)>42-r*1.42)return true;
    if(z< -17.6+r&&a>10.6-r&&a-z>34-r*1.42)return true;
    if(hypot(a-7.48,z-28.2)<.75+r)return true;
    const radial=hypot(a-12,z-4);
    if(radial<3.32+r)return true;
    if(!lens&&radial<6.97+r&&!landingAt(x,z,l)){
      const angle=(Math.atan2(z-4,a-12)+tau)%tau;
      const underside=storey*((angle-.48)/(tau-.96)-.026)/.948-.72;
      if(angle>.34&&underside<(eye||1.94))return true;
    }
    if(touchesPost(x,z,r,eye))return true;
    // The octagonal aprons continue past the sides of the wing entrances.
    if(abs(z)>width-r){
      if(a>edge-r&&abs(z)<width+.5+r)return true;
      return false;
    }
  }
  if(u<0)return false;
  if(abs(z)>width-r)return true;
  // The glazed inspection wall projects a metre into the wash aisle.
  if(!l&&x<0&&eye&&abs(z)>14.81-r)return true;
  if(l===3&&x<0&&u>4.5&&(abs(z)>14.69-r||prismSolid(u,z,r,eye,foot)))return true;
  if(l===2&&x>0&&playSolid(u,z,r,eye,foot,lens))return true;
  // Reuse the solid footprints for the chase arm. The existing height test
  // lets the lens clear low furniture while keeping it out of machinery.
  for(const [cx,cz,w,d,h] of furniture[l][Number(x>0)]){
    if((eye||foot)>h||spring&&cx===spring.x&&cz===spring.z)continue;
    if(w<0?hypot(u-cx,z-cz)<r-w:rounded(u-cx,z-cz,w,d,r))return true;
  }
  return false;
}
// Quick inspection views, reached through the same on-foot controller.
export const stops={
  // Optional final bearing for a side view. The brush is right behind the bear.
  brush:[-32.24,2.3,0,-PI/2,0,0,undefined,-.14],washback:[-32.24,11.32,0,PI/2],dryer:[-29.23,-13.1,0,0,0,.275],
  tanks:[-29.2,.5,0,0],desk:[0,-4.9,0,PI/2],guidepost:[14.05,12.9,0,-PI/2],
  plant:[-48.88,.5,2,-PI/2],pot:[-23.97,8.08,2,-PI/2],modelrim:[28.82,-11.2,1,-PI/2,0,.34],
  burger:[-25.82,-1.01,1,-PI/2-.968],sundae:[-36,3.97,1,-PI/2],citrus:[-46.18,-1.01,1,-PI/2+.968],
  sofa:[-35.1,8.69,1,0],loveseat:[-41.4,11,1,PI],
  mobile:[-56.6,-9.78,3,PI+.24,8.08],
  post:[-22.55,mailZ,3,0],post3:[-22.55,mailZ,2,0],post2:[-22.55,mailZ,1,0],
  eastpost:[22.55,mailZ,3,PI],eastpost3:[21.38,mailZ,2,PI],eastpost2:[22.55,mailZ,1,PI],
  post1:[mailX,outlet+3.6,0,-PI/2],
  encore:[0,8.89,0,-PI/2,0,0,'encore'],lastkey:[-43,10,3,PI,3.64,0,'last'],
  atrium:[0,12.23,0,-PI/2],wash:[-20.74,6.35,0,PI],recorder:[9.42,10.84,0,.748,0,-.466],airmail:[-39.75,11.15,0,-2.47,0,-.49],tank:[-38,12.47,0,-PI/2],queue:[-20.68,-9.64,0,2.49],briefing:[22.43,3.418,0,-.291],council:[27.64,-.415,0,-.173],
  charts:[26,-6.2,0,-1.12,0,-.251],sonar:[29.7,8.2,0,1.054,0,-.135],penny:[34,-11.49,1,-PI/2,0,-.07],
  gramophone:[-43.46,-4.82,1,PI+.85,0,-.145],mess:[-22,-4,1,-PI+.28],lounge:[-37,2.8,1,1.73],midway:[24.05,7.49,1,0,0,-.09],arcade:[34.5,10.62,1,-PI/2,0,-.154],wheelkey:[27.32,9.99,1,-PI/2,0,-.17],fireworks:[41.68,10.62,1,-PI/2,0,-.17],
  garden:[-22.68,0,2,PI],bloom:[-32,0,2,PI+.21],falls:[-32,0,2,PI+.21],
  orbit:[23,0,3,0],prism:[-21,0,3,PI],spiral:[-27,.68,3,-PI/2,8.01],prismtunnel:[-34,-10.1,3,PI,3.64],vortex:[-14,13,3,0],bounce:[22,3,2,.03],
  summit:[-42,.5,3,PI,upper],playcentre:[75,-1.34,2,PI/2,.076],maze:[59.88,-11.245,2,0,3.16],loft:[101,0,2,PI,8.22],playhouse:[49.8,2.77,2,-.098,0,-.126],
  slide:[73.61,0,2,PI,6.55],pool:[55.66,0,2,PI,0,-.044],arrival:[10.15,18.6,0,.968,0,-.383],
  stairs:[-19,ports[1],0,0],bridge:[0,14,1,Math.PI],
  gardenbridge:[-18.6,bridges[2],2,0],springbridge:[11.3,bridges[2],2,0]
};
