import * as T from '../vendor/three.module.min.js';

// Sun-faded enamel. Share the tramway blues and warm cream across the set.
const stripes = [
  ['#557998', '#f4e6c9', '#d67558', '#e9b563'],
  ['#ffffff', '#121419'],
  ['#458e88', '#edf0cd', '#97b262', '#5a8eab'],
  ['#d9233e', '#fffbed', '#133b72', '#ffdb57'],
];

function textureOf(canvas) {
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

// Paint the panels in longitude so the seams meet neatly at both poles.
function circusBall([red,cream,blue,gold]) {
  const canvas=document.createElement('canvas');
  const w=canvas.width=1024,h=canvas.height=512;
  const c=canvas.getContext('2d');
  c.fillStyle=cream;
  c.fillRect(0,0,w,h);
  c.fillStyle=red;
  for(let i=0;i<16;i+=2)c.fillRect(i*w/16,0,w/16,h);
  for(const y of [0,h]){
    const cap=(color,r)=>{c.fillStyle=color;c.fillRect(0,y-r,w,r*2);};
    cap(gold,38);cap(blue,33);cap(gold,17);
  }
  return textureOf(canvas);
}

function stripePaint(palette, index) {
  if(index===3)return circusBall(palette);
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const context = canvas.getContext('2d');
  const { width, height } = canvas;
  if(index===1){
    context.fillStyle=palette[0];
    context.fillRect(0,0,width,height);
    context.fillStyle=palette[1];
    // Space round spots by the actual circumference of each latitude.
    for(let j=0;j<7;j++){
      const v=(j+.5)/7,scale=Math.sin(Math.PI*v);
      const count=Math.round(14*scale);
      for(let i=-1;i<=count;i++){
        const u=(i+(j%2)*.5)/count;
        context.beginPath();
        context.ellipse(u*width,v*height,10/scale,10,0,0,Math.PI*2);
        context.fill();
      }
    }
    return textureOf(canvas);
  }
  if(index===2){
    const unit=width/16;
    for(let j=0;j<8;j++)for(let i=0;i<16;i++){
      context.fillStyle=palette[(i+j)%2];
      context.fillRect(i*unit,j*unit,unit,unit);
    }
    return textureOf(canvas);
  }
  const bands = index % 2 ? [0, .18, .29, .42, .58, .71, .82, 1]
    : [0, .13, .27, .31, .48, .52, .69, .73, .87, 1];
  for (let i = 0; i < bands.length - 1; i++) {
    const y = bands[i] * height;
    context.fillStyle = palette[i % palette.length];
    context.fillRect(0, y, width, (bands[i + 1] - bands[i]) * height + 1);
  }
  return textureOf(canvas);
}

export const paintedRamp = new T.DataTexture(new Uint8Array([112, 179, 255]), 3, 1, T.RedFormat);
paintedRamp.minFilter = T.NearestFilter;
paintedRamp.magFilter = T.NearestFilter;
paintedRamp.needsUpdate = true;

export function loadScenery() {
  const paint = stripes.map((palette, index) => new T.MeshToonMaterial({
    map: stripePaint(palette, index), gradientMap: paintedRamp,
  }));
  return { paint };
}
