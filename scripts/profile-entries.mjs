import * as T from '../vendor/three.module.min.js';
const paint=new Proxy(function(){return paint;},{get(_,k){return k===Symbol.toPrimitive?()=>0:paint;}});
globalThis.document={createElement:()=>({getContext:()=>paint})};
globalThis.location={search:process.argv.includes('--lite')?'?quality=lite':'?quality=full'};
globalThis.Path2D=function(){return paint;};
globalThis.matchMedia=()=>({matches:false});
// JS construction only, no GPU, canvas raster or compositing. Reproduce a continuous drive.
const {underground}=await import('../src/abyss.js?v=45');
const {dry,landing,coil,end}=await import('../src/passage.js?v=45');
const {makeCast}=await import('../src/menagerie.js?v=43.6');
function coats(amount){
  const build=makeCast([],new Set(),amount),names=['pig','dairy','horse','zebra','elephant'];
  build.skip();
  const start=performance.now();
  for(let i=0;i<120;i++)build(new T.Group(),names[i%5],[0,0,0],1,0);
  return ((performance.now()-start)/120).toFixed(2);
}
coats(0);coats(.65);
for(let i=0;i<3;i++)console.log('per animal (ms), flat / 65%',coats(0),coats(.65));
const renderer={getScissor(){},getScissorTest(){},setScissor(){},setScissorTest(){},getRenderTarget(){},setRenderTarget(){},render(){}};
const area=underground(new T.Group(),{lights:{rim:new T.DirectionalLight(),sky:{night:{value:0}}},time:0,wheel:0,distance:0});
const fps=Number(process.argv.find(arg=>arg.startsWith('--fps='))?.slice(6)??60);
if(!Number.isFinite(fps)||fps<1||fps>360)throw Error('Expected --fps=1..360');
console.log('Drive simulation at',fps,'fps',location.search);
const report=[];
for(let t=0,s=0;s<end;t+=1/fps,s+=(s<dry?12.4:35)/fps){
  const from=performance.now();
  area.prepare(renderer,t,s);
  const dt=performance.now()-from;
  report.push({s,dt});
}
for(const [name,a,b] of [['dive',0,dry],['surfacing',dry-13,dry+8],['transition',dry,coil+55],['spiral',coil+55,landing],['gate',landing,end]]){
  const list=report.filter(x=>x.s>=a&&x.s<b);
  console.log(name,list.length,'frames, peak ms',Math.max(0,...list.map(x=>x.dt)).toFixed(2),'over frame budget',list.filter(x=>x.dt>1000/fps).length,'total ms',Math.round(list.reduce((s,x)=>s+x.dt,0)));
}
console.log('heaviest frames',report.sort((a,b)=>b.dt-a.dt).slice(0,8).map(({s,dt})=>({s:Math.round(s),dt:Math.round(dt*10)/10})));
