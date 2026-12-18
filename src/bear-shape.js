// One section through each change of shape, from the nape to the upper lip.
// The head points along +Z. At the eyes the cheek is centred on the socket,
// so its two triangles cannot fold across the pupil on the larger bears.
export function bearFace(skin,detail,fur,kind,{y=0,z=0,scale=1,ears}={}){
  const polar=kind==='polar',giant=kind==='giant',pilot=kind==='pilot';
  const driver=pilot||kind==='driver',n=giant?14:driver||polar?12:10;
  const width=polar?1.04:driver?1.044:1;
  const tan=polar?0xe7d0b5:driver?0xb88861:0xad7851;
  const bridge=polar?0xf8eddc:0x83583c;
  const rows=[
    [-.232,-.169,.139,.375],[-.109,-.251,.238,.544],
    [.034,-.281,.269,.598],[.161,-.272,.252,.58],
    [.246,-.258,.216,.525],[.309,-.244,.183,.472],
    [.382,-.235,.116,.403],[.446,-.238,.047,.363],
    [.537,-.238,.002,.331],[.604,-.219,-.013,.302],
    [.649,-.195,-.035,.242],[.672,-.154,-.069,.161]
  ];
  // The separately tinted motorist's coat and muzzle meet on the same
  // unbroken loop. No cheek overlays or rods sticking out of the face.
  const start=skin.xyz.length;
  const noseStart=driver?7:rows.length;
  skin.face(([a],u,v)=>driver?fur:a>.438?tan:a>.36||a>.3&&v>.64?bridge:fur,
    rows.slice(0,noseStart),n,{row:5,y:-.003,h:.024,d:.027,iris:0x1d1715,ends:driver?[0]:[0,1]});
  const first=detail.xyz.length;
  if(driver)detail.barrel(tan,rows.slice(noseStart-1),n,[1]);
  // Tuck the nose leather into the bridge with a broad upper rim.
  detail.barrel(0x211c1c,[[.567,-.109,.012,.139],[.625,-.127,.037,.207],
    [.668,-.119,.029,.206],[.695,-.085,.009,.139]],giant||polar?10:8,[1]);
  if(!pilot)for(const s of [-1,1]){
    // A shallow concha recessed into the ear instead of a second disc.
    const first=skin.xyz.length/3;
    const x=s*(polar?.237:.205),h=polar?.242:.237,b=polar?.068:.086;
    skin.surface(([a])=>a<4?fur:polar?0xbba18f:driver?0x977a66:0x402a23,giant||driver||polar?10:7,
      [[0,.062,-.062],[1,1,-.037],[2,1.03,.007],[3,.747,.035],[4,.577,.019]],
      ([a,r,d],u,v)=>[x+b*r*u+s*(.023-.021*v*r),h-.094*r*v,b+d+s*u*r*.014],[0,1]);
    ears?.push({first,end:skin.xyz.length/3,s});
  }
  // The swimmer carries the muzzle more level. The cap on the road
  // driver sits over the ear roots and never has fur breaking the shell.
  const c=polar?Math.cos(.273):1,t=polar?Math.sin(.273):0;
  function place(points,from){
    const k=Math.abs(scale);
    for(let j=from;j<points.length;j+=3){
      const h=points[j+1],d=points[j+2];
      points[j]*=k*width;
      points[j+1]=y+k*(h*c+d*t);
      points[j+2]=z+scale*(d*c-h*t);
    }
  }
  place(skin.xyz,start);
  if(skin!==detail)place(detail.xyz,first);
}
