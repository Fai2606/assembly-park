// The two arched windows on each original shell stay fixed. Seven wall
// positions run clockwise from the porch, 3 facing the entrance. Loose
// furniture is placed separately, in room coordinates, about its own centre.
export const plans=[
  {name:'Shell gallery', windows:[0,3], host:[-1.36,.34], rug:'runner',
    walls:['sill','range','couch','drape','shells','archive','portrait'],
    loose:[['sorting',1.48,-1.24,-.26]]},
  {name:'Breakfast nook', windows:[3,5], host:[1.25,.39], rug:'petal',
    walls:['portrait','daybed','range','banquette','garden','sill','peg'],
    loose:[['hassock',-1.97,.77,.24]]},
  {name:'Boathouse', windows:[4,2], host:[.48,-1.50], rug:'compass',
    stance:{yaw:-1.38,fixed:true,contacts:[[-1.16,.16],[-.75,.34],[-.2,.38],[.32,.36],[.66,.294]]},
    walls:['peg','galley','sail','launch','sail','chart','portrait'],
    loose:[['oats',-1.623,-1.094,0]]},
  {name:'After the show', windows:[0,3], host:[-1.24,.46], rug:'ring',
    walls:['sill','range','posters','sill','canopy','couch','peg'],
    loose:[['ring',1.85,.26,.09],['chest',-2.09,-1.64,.31]]},
  {name:'Lullaby', windows:[6,1], host:[1.42,.5], rug:'oval',
    walls:['portrait','drape','garden','canopy','archive','tea','sill'],
    loose:[['hassock',-1.92,.32,-.36]]},
  {name:'Bath suite', windows:[1,4], host:[-1.44,.25], rug:'tile',
    walls:['peg','sill','archive','bath','sill','daybed','portrait'],
    loose:[['screen',1.43,-1.42,-1.04],['hassock',-2.55,-1.5,.52]]},
  {name:'Piano salon', windows:[3,1], host:[1.24,.08], rug:'octave',
    walls:['portrait','sill','scores','drape','daybed','sofa','peg'],
    loose:[['piano',-1.47,-.99,.42]]},
  {name:'Milliner loft', windows:[6,3], host:[-1.3,.34], rug:'check',
    walls:['peg','range','daybed','sill','hats','sofa','sill'],
    loose:[['partition',-1.68,-1.56,.75],['sewing',1.76,-1.02,-.43]]},
  {name:'Cabin', windows:[4,5], host:[1.38,.5], rug:'stripe',
    walls:['portrait','range','nav','berth','sill','tea','peg'],
    loose:[['chest',-1.57,-.42,1.27]]},
  {name:'Night library', windows:[0,2], host:[-1.06,.69], rug:'lane',
    walls:['sill','alcove','sill','library','library','clock','portrait'],
    loose:[['writing',1.49,-1.24,-.15],['hassock',-1.82,-1.67,.5]]},
  {name:'Winter garden', windows:[5,2], host:[-1.26,.09], rug:'leaf',
    walls:['peg','couch','sill','garden','range','sill','portrait'],
    loose:[['greenhouse',1.64,.02,-1.19],['pots',-1.81,-1.73,.37]]},
  {name:'Bread kitchen', windows:[4,3], host:[1.76,-.14], rug:'gingham',
    // Long residents use a chain of circles [forward offset, radius] in model units.
    stance:{yaw:-.54,contacts:[[-.65,.51],[-.15,.47],[.38,.45],[.74,.39],[1.13,.28]]},
    walls:['portrait','daybed','range','sill','drape','pantry','peg'],
    loose:[['bread',-.72,-1.69,.07],['bench',-1.65,-.41,.07]]},
  {name:'Starlight', windows:[0,3],host:[1.37,-.77],rug:'eclipse',
    stance:{yaw:-.85,contacts:[[-.52,.241],[0,.304],[.36,.23]]},
    walls:['sill','alcove','library','sail','orrery','tea','portrait'],
    loose:[['scope',-1.14,-2.18,-.724],['atlas',-1.97,.49,.19]]},
  {name:'Orchard room', windows:[1,4],host:[-1.575,-.55],rug:'orchard',
    stance:{yaw:.649,contacts:[[-.66,.32],[-.23,.401],[.241,.385],[.71,.28],[.95,.17]]},
    walls:['portrait','sill','pantry','apple','sill','range','peg'],
    loose:[['trolley',1.84,-.86,-.67],['bushel',2.02,.95,.24]]},
  {name:'Wool room', windows:[2,5],host:[1.61,-.23],rug:'weave',
    stance:{yaw:-.724,contacts:[[-.54,.33],[0,.41],[.496,.34],[.96,.184]]},
    walls:['peg','couch','sill','yarn','alcove','sill','portrait'],
    loose:[['wheel',-1.67,-.78,.48],['wool',-.59,-2.39,.09],['hassock',-2.12,.86,.56]]},
  {name:'Postmark', windows:[1,6],host:[-1.42,-.515],rug:'letter',
    stance:{yaw:.679,contacts:[[-.74,.201],[-.32,.304],[.18,.297],[.62,.26],[.948,.174]]},
    walls:['portrait','drape','luggage','post','library','peg','sill'],
    loose:[['bureau',1.58,-1.41,-.36],['mailbag',2.22,.48,.31],['glider',.517,-2.664,-1.14]]}
];

// Hitboxes in each piece's local axes [width,depth,height,centreX,centreZ].
// Small boxes around returns leave usable floor beside a bench or stool.
const footprints={
  portrait:[],peg:[],posters:[],clock:[],
  sill:[[2.58,.68,1.27,0,.65]],drape:[[2.82,.86,1.92,0,.68]],
  range:[[2.95,1.38,1.55,0,.865]],bath:[[2.64,1.79,1.08,0,1.135],[.186,1.98,3.14,1.196,1.18]],
  sofa:[[2.88,1.65,1.82,0,1.1]],tea:[[2.63,1.53,1.38,0,1.6]],
  archive:[[2.43,1.16,2.94,0,.84]],
  daybed:[[3.12,1.42,1.44,0,1.015]],couch:[[3.12,1.42,1.44,0,1.015]],
  canopy:[[2.04,3.03,1.26,0,1.75],[3.25,.79,1.33,0,.66]],
  alcove:[[3.28,1.63,3.33,0,1.09]],berth:[[3.28,1.63,3.33,0,1.09]],
  shells:[[3.07,.98,3.09,0,.81]],scores:[[2.86,.86,2.64,0,.76]],
  hats:[[2.86,.89,2.84,0,.77]],library:[[3.05,1.03,3.63,0,.84],[.86,.44,2.64,.62,1.5]],
  nav:[[2.91,.99,1.21,0,.82]],pantry:[[3.07,1.06,3.16,0,.86]],
  garden:[[3.08,.97,1.95,0,.79]],sail:[],orrery:[],post:[],glider:[],
  launch:[[4.3,.78,1.24,0,.764],[5.71,1.25,1.21,0,1.782]],
  galley:[[2.81,1.22,3.11,0,.94]],chart:[[2.87,1.38,1.92,0,1.026]],oats:[[1.117,1.117,1.89]],
  scope:[[1.955,1.89,2.98]],atlas:[[1.33,.939,.9]],
  apple:[[3.55,2.56,1.12,0,1.604],[3.42,.62,3.65,0,.67]],trolley:[[2.24,1.17,1.53]],bushel:[[1.046,1.046,1.05]],
  yarn:[[3.114,.94,3.21,0,.82]],wheel:[[2.46,.89,2.316]],wool:[[1.17,1.15,1.6]],
  luggage:[[3.52,1.89,1.68,0,1.317]],bureau:[[2.37,1.26,1.82],[1.15,.5,.61,-.18,.976]],
  mailbag:[[1.061,.723,1.199]],
  banquette:[[3.17,1.12,1.44,0,.89],[1.36,1.25,1.19,0,1.925],
    [.57,.8,1.14,-1.24,1.76],[.57,.8,1.14,1.24,1.76]],
  sorting:[[2.62,1.1,1.34]],
  hassock:[[.87,.87,.63]],chest:[[1.54,.87,.85]],ring:[[1.72,1.72,.66]],
  screen:[[2.44,.52,2.38]],piano:[[2.12,1.22,1.83,0,.09],[1.4,.9,2.2,-.28,-.89],[.97,.55,.63,0,1.13]],
  partition:[[2.28,.68,1.88]],sewing:[[2.12,.99,1.36]],
  writing:[[2.08,1.05,1.44],[.77,.68,.7,.14,.82]],
  greenhouse:[[2.59,1.08,2.26]],pots:[[1.57,.82,1.48]],
  bread:[[3.28,1.31,1.38]],bench:[[1.88,.49,.62]]
};
export function appointments(plan,fit){
  const place=(type,x,z,yaw,bay=-1,scale=fit)=>{
    const s=Math.sin(yaw),c=Math.cos(yaw);
    const boxes=footprints[type].map(([w,d,h,u=0,v=0])=>({
      x:x+(c*u+s*v)*scale,z:z+(-s*u+c*v)*scale,c,s,w:w*.5*scale,d:d*.5*scale,h:h*scale
    }));
    return {type,x,z,yaw,scale,bay,boxes};
  };
  const set=plan.walls.map((type,i)=>{
    const a=(i-3)*Math.PI/4,offset=i===0?.23:i===6?-.23:0;
    const shift=plan.windows.includes(i)?0:offset;
    return place(type,4.83*Math.sin(a)+shift*Math.cos(a),-4.83*Math.cos(a)+shift*Math.sin(a),-a,i,type==='drape'?1:fit);
  });
  for(const item of plan.loose)set.push(place(...item));
  return set;
}
export function intersects(boxes,x,z,y,r){
  for(const b of boxes){
    if(y>b.h)continue;
    const dx=x-b.x,dz=z-b.z;
    const u=Math.max(0,Math.abs(dx*b.c-dz*b.s)-b.w),v=Math.max(0,Math.abs(dx*b.s+dz*b.c)-b.d);
    if(u*u+v*v<=r*r)return true;
  }
  return false;
}
