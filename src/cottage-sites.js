// The original twelve sit on the pre-expansion survey. New sites use
// final world coordinates. Address numbers 53–80 already belong to venues.
const yaw=.66*Math.PI;
const original=[
  [41,-94,75,yaw,8.22,6.8,0,0,'circus',.79],
  [42,236,-4,-1.65,6.49,6.51,3,1,'rabbit',1.02],
  [43,100,-151,-.26,6.85,7.45,5,2,'fish',.86],
  [44,43,-152,.31,6.14,6.3,4,3,'juggler',.75],
  [45,223,65,-1.83,5.67,6.2,1,4,'moon',.94],
  [46,-70,119,1.81,6.58,6.9,2,0,'seal',.91],
  [47,-85,-37,1.32,6.13,6.6,5,3,'brass',.65],
  [48,179,86,-1.76,5.46,6,4,1,'hat',.87],
  [49,52,168,-2.92,5.56,6.3,3,2,'shoal',.79],
  [50,146,86,-.56,5.48,5.74,2,4,'stars',1.03]
];
for(const s of [-1,1]){
  const x=s<0?-14.11:14.29,z=s<0?6.15:5.88;
  original.push([s<0?51:52,-91+x*Math.cos(yaw)+z*Math.sin(yaw)+3*s,76+z*Math.cos(yaw)-x*Math.sin(yaw)-(s<0?6:3)*s,yaw+s*.89,
    s<0?5.49:5.48,s<0?7.68:6.31,s<0?1:2,s<0?1:4,s<0?'blue':'gold',s<0?.81:.74]);
}
const sites=[
  ...original.map(([id,x,z,...details])=>[id,61+(x-61)*1.1,1+(z-1)*1.1,...details]),
  [81,-89,-145,-.37,5.79,6.72,5,2,'stargazer',.94],
  [82,-106,-107,1.29,6.04,6.41,2,1,'apple',.96],
  // Allow for the full 4.35 m map arrival and the cat's radius
  // between the doorway and the crossing on the market road.
  [83,233.85,-48,-1.74,5.63,6.37,4,4,'fleece',.79],
  [84,242,-27,-.34,5.85,6.68,1,3,'airmail',.87]
];
export const cottageSites=sites.map(([id,x,z,angle,radius,height,kind,act,stop,lift])=>
  ({id,x,z,angle,radius,height,kind,act,stop,lift}));
export const cottageIndex=id=>cottageSites.findIndex(site=>site.id===id);
