import {mobile} from './mobile.js?v=43.6';
import {Figure,group,finish,drum,oval,hose,ink,sides,PI,sin,cos,tau,floorShade} from './scenics.js?v=54';
import {paradeBear} from './menagerie.js?v=54';
import {blue,midnight,pine,petrol,opal,ice,silver,steel,fir,ruby,wine,coral,ivory,Lacquer,Spill,vignette} from './disco-lacquer.js';
import {level,booth,djOffset,stair,stairPoint,hall} from './ballroom-plan.js?v=76';

const {max,abs}=Math;
const mint=0x3dbeb4,shade=0x0d263d,glass=0x86e9d8;
function disc(f,c,x,y,z,r,d=.03,n=32){
  f.rod(c,[x,y,z-d],[x,y,z],r,r,n);
}
function roundTop(f,c,x,y,z,s,r,n=12){
  const pt=(side,a)=>[x+side*(s+r*cos(a)),y,z+r*sin(a)];
  for(const side of sides){
    for(let j=0;j<n;j++)f.tri(c,[x+s*side,y,z],pt(side,PI*(j/n-.5)),pt(side,PI*((j+1)/n-.5)));
  }
  const a=pt(-1,-PI/2),b=pt(1,-PI/2),d=pt(-1,PI/2),e=pt(1,PI/2);
  f.tri(c,a,b,d);f.tri(c,b,d,e);
}
function sun(stage){
  const f=new Figure(stage),field=new Lacquer(stage),wash=new Spill(stage);
  const y=6.41,z=-11.43;
  const rotary=group(stage,0,y,z),record=new Lacquer(rotary);
  rotary.name='Continuously playing record';
  // Recessed illuminated soundboard. Each scallop is a broad convex fold
  // with a silver leading edge, cut to clear the barrel of the roof.
  for(let i=-7;i<=7;i++){
    const a=i*PI/16,r=5.91+.37*cos((i%2)*PI)-.33*abs(i)/7;
    field.rows(6,t=>{
      const b=a+(t-.5)*PI/16,u=sin(b),v=cos(b),m=sin(t*PI),tip=r+.29*m;
      return [[3.38,-.51,midnight],[3.88,-.39,pine],[4.32,-.37,mint],[tip-.13,-.49,fir],
        [tip-.03,-.55,silver],[tip,-.64,pine],[tip,-1.23,shade]].map(([d,w,c])=>
          [u*d,y+v*d,z+w+m*.18,c,.54+.46*sin(PI*(.98*t+.03))]);
    });
  }
  field.rings(0,y,z,[[3.44,-.07,midnight],[3.62,-.05,steel],[3.69,.03,ice],[3.82,.04,opal],
    [3.91,0,mint],[4.15,-.32,pine],[4.18,-.56,pine]],80);
  // Tightly grouped grooves catch two long soft reflections as the LP
  // turns. The larger centre label is kept clear behind the bear.
  record.rows(mobile?64:82,t=>{
    const a=t*tau,x=cos(a),h=sin(a),l=.07+.78*max(0,cos(2*a+.3))**13+.25*max(0,cos(2*a+.88))**16;
    const row=[[1.58,.17,midnight],[1.66,.17,steel],[1.71,.17,silver],[1.75,.17,midnight]];
    for(const r of [1.87,2.11,2.58,2.78,3.12,3.34]){
      row.push([r-.03,.17,0x172749],[r,.17,0x7a9abb],[r+.027,.17,0x142440]);
    }
    row.push([3.48,.17,midnight],[3.55,.15,steel],[3.56,.02,blue]);
    return row.map(([r,d,c])=>[r*x,r*h,d,c,c===0x7a9abb?.24+.81*l:.32+.77*l]);
  });
  record.rings(0,0,0,[[.001,.18,coral],[1.5,.18,0xef3551],[1.54,.18,ivory],
    [1.56,.18,ruby],[1.63,.18,ruby],[1.69,.17,wine]],60);
  record.flush('Black lacquer and ruby label');
  disc(f,steel,0,y,z+.36,.29,.22);disc(f,ice,0,y,z+.39,.11);
  // Cantilevered tone arm with a gimballed cartridge on the groove.
  disc(f,ink,3.44,8.59,z+.32,.55,.91);
  disc(f,steel,3.44,8.59,z+.45,.42,.16);
  disc(f,silver,3.44,8.59,z+.49,.28,.16);
  disc(f,ruby,3.44,8.59,z+.56,.17,.09);
  hose(f,[ivory],.085,[[3.53,8.95,z+.41],[3.37,8.55,z+.43],[2.98,7.19,z+.43],[2.64,6.91,z+.43],[2.33,6.82,z+.43]],15);
  f.block(coral,2.27,6.77,z+.39,.43,.23,.3,.32);
  f.rod(silver,[2.12,6.68,z+.38],[2.11,6.64,z+.17],.025,.009);
  // Pleated fabric wraps behind each wing. It darkens into the flies.
  for(const side of sides){
    for(let i=0;i<16;i++){
      const x=4.28+i*.646;
      field.rows(mobile?5:7,t=>{
        const u=x+t*.646,v=(u-4.28)/10.34;
        const b=-13.34+v*v*4+.32*sin(PI*t),h=hall.spring+.475*Math.sqrt(max(0,hall.half**2-u*u));
        const lit=.18+.84*sin(PI*(t+.065))**2;
        return [[level,midnight],[level+.48,wine],[level+1.77,0xaf2241],[h-.62,0x531536],[h+.14,midnight]]
          .map(([py,c])=>[side*u,py,b,c,lit]);
      });
    }
    // Reverse flared trumpets, in descending register, like pipe organ
    // mouths rising behind the strings of the two stairs.
    for(let i=0;i<4;i++){
      const x=6.09+i*1.09,h=10.41-i*.79,z0=-11.76+.28*i;
      field.rows(12,t=>{
        const a=t*PI*1.23-.5*PI*1.23,m=cos(a);
        return [[level,.48,shade],[level+.81,.47,pine],[h-2.42,.43,0x377782],
          [h-1.31,.46,0x95ddce],[h-.63,.52,opal],[h-.56,.53,ivory],
          [h-.45,.55,petrol],[h-.28,.55,pine],[h-.22,.56,silver],[h,.52,steel],[h,.01,blue]]
          .map(([y,r,c])=>[side*(x+sin(a)*r),y,z0+m*r,c,.24+.76*m*m]);
      });
    }
    wash.pool((a,b)=>[side*(7.42+3.12*a),7.79+3.87*b,-9.84],mint,.12);
  }
  field.flush('Scalloped sounding board');
  wash.flush();finish(f);
  return p=>{rotary.rotation.z=-p*.067;};
}

function rostrum(stage){
  const f=new Figure(stage),e=new Lacquer(stage),pool=new Spill(stage);
  const horns=[];
  const z=stair.top;
  // A broad fluted sound box carries the booth. The upper ledge
  // projects only far enough to catch the light from the monitors.
  f.box(blue,0,level-.095,(z+hall.rear)/2,30.56,.19,z-hall.rear);
  f.box(shade,0,(level-.18)/2,(z+hall.rear)/2,30.56,level-.18,z-hall.rear);
  // Keep the decorative steel lip above the solid platform top.
  e.rows(58,t=>{
    const x=15.24*(2*t-1);
    const q=max(0,1-(x/6.45)**2),u=.48*q*q;
    return [[0,0,midnight],[.17,.09,blue],[.23,.15,silver],[.29,.15,steel],
      [.36,.04,blue],[.74,.055,pine],[1.7,.055,petrol],[2.21,.055,pine],[2.32,.09,blue],
      [2.42,.13,steel],[2.46,.153,silver],[2.49,.14,pine],[2.68,.117,midnight],[2.72,.13,mint],
      [2.764,.14,ice],[2.84,.13,opal],[2.9,.081,pine],[level+.012,.074,steel],[level+.012,-.09,blue]]
      .map(([y,w,c])=>[x,y,z+w+u-(abs(x)>6.96&&y===level+.012?.079:0),c,.57+.43*q]);
  });
  for(let i=-24;i<=24;i++){
    const u=i/24,x=u*3.42,b=z+.51-.44*u*u;
    const top=1.64+.304*cos(PI*u),bottom=.948-.224*cos(PI*u);
    e.rows(mobile?3:5,t=>{
      const a=t*PI;
      return [[bottom-.06,steel],[bottom,silver],[1.31,pine],[top,steel],[top+.059,silver]]
        .map(([y,c])=>[x+.052*cos(a),y,b+.116+.057*sin(a),c,.23+.75*sin(a)]);
    });
  }
  // A half turn behind the DJ joins the two upper landings.
  for(const [r,w,c] of [[2.81,.056,pine],[2.99,.026,silver],[3.12,.096,petrol],[3.31,.024,steel]]){
    e.rings(0,level+.006,-6.46,[[r,0,c,.45],[r+w,0,c,.55]],40,false,PI,PI);
    for(const s of sides)e.rows(1,t=>[r,r+w].map(d=>[s*(3.61+t*9.37),level+.006,-6.46-d,c,.35]));
  }
  for(const [h,w,c] of [[.06,4.02,midnight],[.11,3.68,steel],[.148,3.43,petrol],[.173,3.34,silver]]){
    f.box(c,0,level+h,-11.508,w*2,.046,1.26);
  }
  pool.pool((a,b)=>[3.97*a,level+.013,-9.91+1.34*b],ruby,.256,26);
  for(const side of sides){
    // The balustrade returns to the monitor on each side of the landing.
    for(const [u,v] of [[4.34,7.09],[11.31,15.06]]){
      for(const [h,r,c] of [[.196,.041,petrol],[.54,.025,steel],[.91,.069,silver],[.978,.037,ivory]]){
        f.rod(c,[side*u,level+h,z],[side*v,level+h,z],r);
      }
      for(let j=0;j<=4;j++)drum(f,steel,side*(u+(v-u)*j/4),level,z,.034,.91);
    }
    pool.pool((a,b)=>[side*(10.811+3.19*a),level+.014,-8.86+b*2.24],side<0?coral:opal,.137,18);
    pool.pool((a,b)=>[side*(6.73+2.98*a),level+.014,-7.09+b*2.28],mint,.2);
    // Each curved neck rises from a bell socket in the lower case,
    // turning its gramophone flare towards the dancing circle.
    const x=side*6.04;
    const base=group(stage,x,0,-4.31,-side*1.098);
    // Sink the moving pipe into the fixed collar, with the pivot inside
    // the socket. The bell and both lengths of tubing rock as one piece.
    const socket=group(base,0,.544),pipe=group(socket,0,-.544);
    socket.name='Gramophone swivel';
    const stem=new Figure(pipe);
    drum(f,blue,x,0,-4.31,.691,.114,.664,22);
    drum(f,silver,x,.114,-4.31,.655,.095,.587,22);
    drum(f,pine,x,.209,-4.31,.584,.312,.414,22);
    drum(f,silver,x,.521,-4.31,.374,.054,.362,22);
    hose(stem,[steel],.27,[[0,.413,0],[0,.79,-.05],[0,1.21,-.23],[0,1.74,-.417],[0,2.11,-.49],[0,2.503,-.453],[0,2.651,-.191]],20);
    hose(stem,[silver],.04,[[0,.421,.269],[0,.966,.161],[0,1.41,-.016],[0,1.91,-.184],[0,2.17,-.212],[0,2.44,-.136]],17);
    finish(stem);
    const flare=group(pipe,0,2.59,-.33);
    flare.rotation.x=-.413;
    const bell=new Lacquer(flare);
    for(let j=0;j<11;j++){
      bell.rows(mobile?4:6,t=>{
        const a=(j+t)*tau/11,b=sin(t*PI),u=cos(a),v=sin(a);
        // The short dark bore flares to eleven folded, rolled petals.
        return [[.238,-.061,steel],[.298,.181,pine],[.41,.44,fir],[.68,.71,petrol],[1.02,.872,steel],
          [1.29,.934,pine],[1.35,.983,opal],[1.357,1.046,ivory],[1.319,1.093,ice],
          [1.22,1.088,opal],[1.143,1.039,mint],[.916,.978,petrol],[.717,.872,pine],
          [.524,.722,0x25475c],[.365,.532,blue],[.223,.32,midnight],[0,.16,midnight]]
          .map(([r,w,c])=>{
            // Leave the round throat intact. The rolled lip folds in a
            // little so the full sweep fits the camera's existing guard.
            const d=r*(1+.057*b*r),fold=Math.min(1,Math.max(0,r-.36));
            return [u*d*(1-.15*fold),v*d*(1-.09*fold),w+.094*b*r,c,(.65+.35*b)*(.73-.25*v)];
          });
      });
    }
    bell.flush('Fluted gramophone');
    horns.push({socket,side});
    floorShade(base,.013,[[0,0,1.36,1.14,.81]]);
  }
  e.flush('Gallery reveal');pool.flush();finish(f);
  return (p,show)=>{
    const energy=show?.reduced ? .38 : 1+.38*(show?.hype??0);
    for(const {socket,side} of horns){
      const beat=2*p-.51*side,turn=sin(p+.44*side);
      const nod=.71*cos(beat)+.29*cos(2*beat-.37);
      socket.rotation.set(-.149+.084*energy*nod,side*.084*energy*turn,
        -side*(.061+.02*energy*sin(beat-.22)), 'YXZ');
    }
  };
}
function steps(stage){
  const g=group(stage),stairs=new Lacquer(g),f=new Figure(g),l=new Figure(g);
  g.name='Twin staircase';
  const {inner,outer,count}=stair;
  for(const s of sides){
    const at=(j,r,h)=>{const [x,y,z]=stairPoint(j,r,s);return [x,h??y,z];};
    // Splayed sill closes the gap between the outside string and the wall.
    stairs.rows(count,(_,j)=>{
      const [x,y,z]=stairPoint(j,outer,s);
      return [[x,y+.16,z,pine],[x+s*.148,y+.135,z,steel],[s*15.23,y+.135,z,blue]];
    });
    const [edge,,toe]=stairPoint(0,outer,s);
    stairs.rows(1,t=>[[edge+s*.148,.135*t,toe,steel,.26],[s*15.23,.135*t,toe,blue,.7]]);
    for(let j=0;j<count;j++){
      const h=level*(j+1)/count,b=level*j/count;
      const carpet=[[inner,steel],[inner+.39,silver],[inner+.43,ruby],[inner+.54,coral],
        [inner+.57,wine],[-.76,ruby],[.76,ruby],[outer-.57,wine],[outer-.54,coral],
        [outer-.43,ruby],[outer-.39,silver],[outer,steel]];
      stairs.rows(1,t=>carpet.map(([r,c])=>[...at(j+t,r,h),c,.76+.35*t]));
      stairs.rows(1,t=>carpet.map(([r,c])=>[...at(j,r,b+(h-b)*t),c,.24+.31*t]));
    }
    for(const r of [inner,outer]){
      const a=r===inner?-1:1;
      stairs.rows(count,(_,j)=>{
        const y=level*j/count;
        return [[.01,.0,midnight],[y+.02,.0,pine],[y+.105,.029,petrol],[y+.14,.055,opal],
          [y+.19,.055,ice],[y+.218,.027,steel],[y+.24,.0,pine],[y+.24,-.152,blue]]
          .map(([h,w,c])=>[...at(j,r+a*w,h),c]);
      });
      // Continuous curved handrail in three sweeps. Leave the balusters
      // open to the stage as far down as a seated cat's eye.
      for(const [h,d,c] of [[.54,.025,steel],[.91,.069,silver],[.978,.037,ivory]]){
        const rail=[];
        for(let j=0;j<=count;j+=2)rail.push([...at(j,r,level*j/count+h),d]);
        f.sweep(c,rail,8);
      }
      for(let j=0;j<=count;j+=2){
        const [x,y,z]=at(j,r);
        drum(f,steel,x,y+.15,z,.034,.78,.029,8);
        if(!j||j===count){
          drum(f,pine,x,y,z,.186,.98,.126,16);
          drum(f,silver,x,y+.98,z,.169,.072,.14,14);
          oval(l,ivory,x,y+1.25,z,.2,.232,.2);
        }
      }
    }
  }
  stairs.flush('Claret stairs and illuminated stringers');finish(f,l);
}
// The booth attendant downstairs has left three sides queued for the
// second set. The case is recessed beyond the rear edge of the path.
function recordLibrary(stage){
  const g=group(stage,11.20,level,-10.413,-.073),f=new Figure(g),e=new Lacquer(g);
  g.name='Three requests';
  vignette(e,0,0,1.17,8,[[0,.331,blue],[.082,.345,silver],[.13,.338,steel],
    [.21,.281,wine],[.797,.309,ruby],[.836,.33,steel],[.876,.349,ivory],
    [.912,.304,pine],[.918,.001,midnight]]);
  for(const s of sides)drum(f,steel,s*1.281,.872,0,.072,1.531,.042,9);
  for(const [k,c] of [[-1,coral],[0,petrol],[1,ivory]]){
    const x=k*.857,y=1.33,h=k===0?.584:.31;
    f.box(c,x,y,-.121,.792,.788,.036);
    e.rings(x,y+h,-.068,[[.001,0,ice],[.024,0,silver],[.092,0,k===0?ruby:fir],[.109,.001,wine],
      [.136,.001,midnight],[.31,.001,blue],[.332,.001,pine],[.351,.001,blue],[.376,0,midnight]],24);
    f.box(c,x,y-.035,0,.796,.722,.038);
    const d=k===0?ivory:blue;
    for(let j=0;j<4;j++){
      const r=.132+j*.042;
      e.rings(x,y,.023,[[r,0,d],[r+.012,0,d]],16,true,.97*k,1.45*PI);
    }
    f.box(d,x,y-.348,.019,.312,.019,.013);
  }
  f.rod(silver,[-1.28,1.034,.134],[1.28,1.034,.134],.031);
  e.flush('Sleeves');finish(f);
}
export function gallery(stage){
  const horns=rostrum(stage);
  recordLibrary(stage);
  steps(stage);
  return horns;
}


export function recordBooth(stage){
  const spin=sun(stage);
  const [x,z]=booth,desk=group(stage,x,level,z);
  desk.name='Record booth';
  const f=new Figure(desk),l=new Figure(desk),e=new Lacquer(desk),turns=[],pumps=[];
  // Raised nickel-edged booth. A waist at the base hides a second
  // turntable bearing. The two decks sit in a single swept shell.
  const width=2.12;
  vignette(e,0,1.08,width,16,[
    [-.17,.88,midnight],[-.05,.96,steel],[.08,1.01,opal],[.126,1.012,ice],[.16,.91,blue],
    [.32,.79,wine],[.51,.86,0x9f1438],[1.07,.932,ruby],[1.33,.966,0xeb3249],
    [1.48,.976,0xf95259],[1.54,.97,coral],[1.57,.96,wine],[1.61,1.006,steel],
    [1.67,1.035,silver],[1.705,1.026,ivory],[1.785,.974,steel],[1.803,.889,midnight]
  ]);
  roundTop(f,blue,0,1.803,1.08,width,.89,16);
  for(const y of [.53,.67,.81]){
    for(const s of sides){
      const u=1.35+(y-.4);
      f.rod(wine,[s*.76,y,1.966],[s*u,y,1.966],.045);
      f.rod(silver,[s*.76,y+.022,1.978],[s*u,y+.022,1.978],.021);
    }
  }
  // Sunken level meter, with an actual pivoting needle.
  const meter=group(desk,0,.84,2.078),needle=new Figure(meter);
  disc(f,pine,0,.84,2.041,.6,.12);disc(f,silver,0,.84,2.057,.546,.024);
  disc(l,ivory,0,.84,2.069,.465,.016);
  for(let j=-7;j<=7;j++){
    const point=r=>[sin(j*.174)*r,.84+cos(j*.174)*r,2.078];
    f.rod(j>4?ruby:blue,point(j%3?.343:.319),point(.422),.013);
  }
  needle.rod(ruby,[0,0,.014],[0,.337,.014],.029,.008);
  disc(needle,blue,0,0,.046,.068,.057,14);
  needle.finish();
  for(const s of sides){
    const u=s*1.28,v=1.089;
    const g=group(desk,u,1.804,v),plate=new Lacquer(g),fader=new Figure(g);
    plate.rings(0,0,0,[[.002,.12,ink],[.044,.12,silver],[.054,.12,ruby],[.234,.12,coral],
      [.244,.12,midnight],[.37,.12,blue],[.39,.12,midnight],[.592,.12,steel],[.596,.12,blue],[.71,.12,midnight],
      [.734,.108,ice],[.743,.057,steel],[.745,.02,blue],[.736,0,midnight]],mobile?30:40,false);
    plate.flush('Turntable platter');
    fader.box(ivory,0,.123,.132,.148,.005,.048);
    drum(fader,silver,0,.12,0,.021,.056);
    fader.finish();
    turns.push(g);
    drum(f,steel,s*2.22,1.803,1.466,.118,.157);
    f.rod(silver,[s*2.22,1.949,1.466],[s*1.82,1.949,.859],.024);
    f.block(coral,s*1.82,1.95,.859,.134,.082,.095);
    for(let j=0;j<3;j++){
      const x=s*(.078+j*.137);
      f.box(pine,x,1.81,1.132,.036,.02,.42);
      f.block(silver,x,1.856,1.113+.124*sin(j*8+s),.118,.083,.086);
      drum(f,j===1?ruby:ivory,x,1.803,1.59,.048,.08,.049,10);
    }
    // Folded flares and deep grilles, canted towards the dance floor.
    const speaker=group(desk,s*4.085,0,.773,-s*.29),cab=new Lacquer(speaker);
    speaker.name='Bass engine';speaker.scale.setScalar(1.16);
    const outer=.715;
    vignette(cab,0,.06,.26,12,[[0,.51,midnight],[.095,.58,steel],[.14,.59,silver],
      [.22,.58,blue],[2.39,.58,steel],[2.47,.565,silver],[2.5,.48,blue],[2.52,.001,midnight]]);
    const cone=group(speaker,0,.978,outer),driver=new Lacquer(cone);
    const n=mobile?22:28;
    cab.rings(0,1.948,outer,[[.001,.041,opal],[.107,.028,pine],[.203,.084,midnight],
      [.261,.098,silver],[.291,.062,pine],[.341,.079,steel],[.341,-.24,midnight]],18);
    cab.rings(0,.978,outer,[[.55,-.083,blue],[.57,.081,pine],[.622,.142,ice],[.678,.123,opal],
      [.702,.07,steel],[.721,.062,pine],[.725,-.33,midnight]],n);
    // A rolled surround compresses behind the rim. The cone and dust
    // cap travel out of the case together on each bass drum stroke.
    driver.rings(0,0,0,[[.001,.156,coral],[.112,.124,ruby],[.163,.064,wine],[.23,.022,midnight],
      [.409,.105,pine],[.478,.142,steel],[.53,.168,silver],[.566,.147,blue],[.58,-.31,midnight]],n);
    driver.flush('Woofer');
    const waves=[];
    for(let k=0;k<2;k++){
      const ring=new Lacquer(speaker);
      ring.rings(0,0,0,[[.908,0,k?coral:opal],[1,0,k?ivory:ice]],n);
      const wave=ring.flush('Sound wave');
      Object.assign(wave.material,{transparent:true,depthWrite:false,forceSinglePass:true});
      waves.push(wave);
    }
    pumps.push(p=>{
      const t=p/PI,beat=t%1,power=(1-beat)**4;
      cone.position.z=outer-.106+.239*power+.039*sin(4*p);
      for(let k=0;k<2;k++){
        const wave=waves[k],u=(t+2-k*.208)%2;
        wave.visible=u<1.21;
        if(!wave.visible)continue;
        wave.position.set(0,.978+.23*u,outer+.325+1.69*u);
        wave.scale.setScalar(.5+.872*u);
        wave.material.opacity=.94*(1-u/1.21)**.78;
      }
    });
    cab.rings(0,.928,-.522,[[.082,-.027,pine],[.094,-.031,steel],[.376,-.031,midnight],[.403,-.025,steel],
      [.414,.163,blue]],22,true);
    cab.flush('Monitor');
  }
  e.flush('Red enamel console');
  finish(f,l);
  const pivot=group(desk,0,0,djOffset);
  pivot.name='Resident DJ';pivot.scale.setScalar(1.59);
  const {neck,arms}=paradeBear(pivot,0,0xf9efdc,0xd7ad80,null);
  const chest=neck.parent.children.find(o=>o.isMesh);
  const phones=new Figure(neck);
  // Dark lenses follow the splayed bridge of the snout. The headband
  // passes behind the crown, keeping both ears visible.
  hose(phones,[ink],.031,[[-.336,.076,-.027],[-.332,.275,-.142],[0,.344,-.24],[.332,.275,-.142],[.336,.076,-.027]],12);
  for(const s of sides){
    for(const [a,b,r,c] of [[.255,.355,.157,ink],[.355,.406,.143,ruby],[.406,.431,.114,ivory],[.431,.45,.073,pine]]){
      phones.rod(c,[s*a,.067,.018],[s*b,.067,.018],r,r,14);
    }
      phones.rod(ink,[s*.326,.144,.082],[s*.338,.162,.416],.018);
      phones.rod(ink,[s*.23,.168,.464],[s*.25,.18,.493],.127,.127,14);
      phones.rod(0x142137,[s*.25,.18,.493],[s*.258,.1848,.5046],.113,.112,14);
      phones.rod(0xafdae2,[s*.258-.052,.209,.498+s*.036],[s*.258-.013,.253,.479+s*.009],.009);
  }
    phones.rod(ink,[-.149,.181,.538],[.149,.181,.538],.016);
  phones.finish();
  // Both hind paws stay planted. Hinge the upper body about the pelvis.
  const socket=neck.position.clone(),pelvis=socket.clone().set(0,.79,0);
  const ease=(a,b,t)=>{
    const u=Math.min(1,max(0,(t-a)/(b-a)));
    return u*u*(3-2*u);
  };
  // A small elbow hinge just for the call. Bend from the resting rings,
  // carrying the claws and their normals with the forearm as a unit.
  const {position:skin,normal:norm}=arms[1].shoulder.children[0].geometry.attributes;
  const forearm=[];
  for(let i=0;i<skin.count;i++){
    const y=skin.getY(i),w=ease(.32,.59,-y);
    if(w)forearm.push({i,w,y:y+.432,z:skin.getZ(i)-.205,ny:norm.getY(i),nz:norm.getZ(i)});
  }
  let bend=0;
  function elbow(angle){
    if(angle===bend)return;
    bend=angle;
    const c=cos(angle),s=sin(angle);
    for(const {i,w,y,z,ny,nz} of forearm){
      const a=1+w*(c-1),b=w*s;
      skin.setY(i,-.432+a*y-b*z);skin.setZ(i,.205+b*y+a*z);
      norm.setY(i,a*ny-b*nz);norm.setZ(i,b*ny+a*nz);
    }
    skin.needsUpdate=norm.needsUpdate=true;
  }
  const claws=arms.map(({shoulder})=>{
    const coords=shoulder.children[0].geometry.attributes.position,pts=[];
    for(let i=0;i<coords.count;i++)if(coords.getY(i)<-.854)pts.push([coords.getX(i),coords.getY(i),coords.getZ(i)]);
    return pts;
  });
  floorShade(desk,.012,[[0,1,4.4,1.45,.71],[0,-1.19,1.27,.79,.52],
    [-.426,-1.13,.38,.52,.81],[.426,-1.13,.38,.52,.81]]);
  return (p,show)=>{
    spin(p);
    for(const pump of pumps)pump(p);
    const bar=(p/PI+1.6)%16;
    // Three emphatic calls on the fourth bar. The other hand still
    // cues the record. Ease the shoulder back to its contact solution.
    const up=Math.min(1,max(0,(bar-11.16)*1.74),max(0,(15.43-bar)*1.75));
    const time=show?.time??-1,quiet=show?.reduced,drive=quiet?.58:1;
    const hype=(show?.hype??0)*drive;
    // Set down a hand already in the air before the wind-up. The shoulder
    // drives first, the paw opens last. Keep the shape through the cut.
    const solo=ease(.25,.63,time)*(1-ease(1.76,2.18,time));
    const load=ease(.25,.69,time)*(1-ease(.69,.95,time));
    const chestUp=ease(.68,.98,time)*(1-ease(1.5,1.88,time));
    const salute=ease(.741,1.08,time)*(1-ease(1.5,1.91,time));
    const tuck=ease(.72,.91,time)*(1-ease(.91,1.065,time));
    const cheer=up*up*(3-2*up)*(1-solo),call=cos(bar*tau);
    const beat=sin(2*p-.34),groove=(1-solo)*drive;
    const lean=.133+(.036+.019*hype)*beat*groove+drive*(.13*load-.109*chestUp);
    const sway=.032*sin(p)*groove+drive*(.096*chestUp-.042*load);
    chest.rotation.set(lean,0,sway);
    chest.position.copy(pelvis).applyQuaternion(chest.quaternion).negate().add(pelvis);
    neck.position.copy(socket).applyQuaternion(chest.quaternion).add(chest.position);
    // The crowd is below the booth. Keep the shades aimed at the floor,
    // including while the shoulder is going up past the ear.
    neck.rotation.set(.154+(.187+.035*hype)*groove*sin(2*p-.83)-cheer*(.113+.07*call)
      +.15*solo+drive*(.368*load-.056*tuck),.32*groove*sin(.247*p)+.23*cheer-.208*salute,
      .095*groove*sin(p)+.113*cheer+.124*salute-.096*load);
    elbow((.18*salute-.46*tuck)*drive);
    meter.rotation.z=.27+.29*cos(4*p)+.32*sin(p);
    for(const [j,t] of turns.entries()){
      t.rotation.y=-p*5/9+.188*cos(p*2+j);
      const {shoulder,s}=arms[j],raise=j?cheer+salute:0;
      const pitch=-.323-.082*load+.029*sin(2*p+s)*(1-solo),roll=.084+.096*cos(p+s)*(1-solo);
      let low=0;
      const cr=cos(roll),sr=s*sin(roll),cp=cos(pitch),sp=sin(pitch);
      for(const [x,y,z] of claws[j])low=Math.min(low,(y*cr+x*sr)*cp-z*sp);
      const y=(1.929-pivot.position.y)/pivot.scale.y-low;
      shoulder.position.set(s*.455,1.984,0).applyQuaternion(chest.quaternion).add(chest.position);
      shoulder.position.y=y+(shoulder.position.y-y+.046*salute)*raise;
      // Aim the middle claw at the near groove. Reaching the centre pin
      // would pull the upper arms out of their sockets in a standing pose.
      const contactZ=(.674+.025*sin(p+s)*(1-solo)-pivot.position.z)/pivot.scale.z
        -(.573*cp+(-.931*cr+.248*sin(roll))*sp);
      shoulder.position.z=contactZ+(shoulder.position.z-contactZ)*raise;
      shoulder.rotation.x=pitch-raise*.335+(j?.36*salute-.29*tuck:0);
      shoulder.rotation.z=s*(roll+(2.175+.222*call-roll)*(j?cheer:0)+(j?(2.46-roll)*salute:0));
    }
  };
}

export function canopy(stage){
  const skin=new Lacquer(stage),haze=new Spill(stage);
  danceApron(stage);
  const {half:r,spring:h}=hall;
  // The side walls roll over into the roof in one sweep. It is darkest
  // in the spandrels, away from the organ and the lit walkways.
  for(const s of sides){
    skin.rows(28,t=>{
      const a=t*PI*.5,u=s*(r-.193)*cos(a),v=h+(r-.193)*.49*sin(a);
      return [[-13.61,blue],[-10,0x172449],[-4.73,0x0a1530],[.8,0x122848],[3.64,0x0a172d],[8.68,shade],[10.42,blue]]
        .map(([z,c])=>[u,v,z,c,.48+.36*cos(PI*t)]);
    });
    skin.rows(3,(_,j)=>{
      const x=s*(r-.193),z=[-13.64,3.64,8.68,10.42][j];
      return [[0,midnight],[.63,shade],[.77,pine],[1.23,blue],[4.4,0x0e203b],[h,blue]].map(([y,c])=>[x,y,z,c]);
    });
  }
  for(const [z,d] of [[-9.88,.61],[-5.17,.44],[-.81,.34],[3.24,.33],[7.36,.33],[10.21,.42]]){
    skin.rows(mobile?34:48,t=>[
      [-.082,.34,blue],[-.08,.19,steel],[.102,.17,petrol],[.17,.08,0x183852],
      [.202,.054,silver],[.269,.043,pine],[.31,.28,blue]
    ].map(([w,y,c])=>{
      const a=t*PI,r0=r-d+y-.26;
      return [r0*cos(a),h+.49*r0*sin(a),z+w,c,.42+.33*sin(PI*t)];
    }));
  }
  // Large, quiet, backlit corner coves.
  for(const s of sides){
    for(const k of [0,1,2]){
      const z=7.76-k*5.06;
      skin.rows(mobile?11:16,t=>{
        const a=PI*t,u=.85*cos(a),v=.68*sin(a);
        return [[0,blue],[.18,steel],[.34,shade],[2.1,pine],[3.83,petrol],[4,ice],[4.37,opal],[4.46,steel],
          [4.51,blue],[6.12,pine],[6.46,blue]].map(([y,c])=>[s*(r-.24-v),y,z+u,c,.34+.63*sin(a)]);
      });
      haze.pool((x,y)=>[s*(r-.97),4.39+y*2.98,z+x*2.47],mint,.23);
    }
  }
  skin.flush('Quiet barrel vault');haze.flush();
}

function danceApron(stage){
  const floor=new Lacquer(stage),haze=new Spill(stage);
  // Opal, red and petrol light stretches along the polished floor, with
  // the closest downlight centred two steps in front of the entrance.
  // The apron spans the whole floor, up to the foyer carpet.
  const strip=(x1,x2,z1,z2)=>{
    const n=Math.ceil((x2-x1)/(mobile?.935:.696));
    floor.rows(Math.ceil((z2-z1)/(mobile?1.01:.742)),t=>{
      const z=z1+(z2-z1)*t;
      return Array.from({length:n+1},(_,i)=>{
        const x=x1+(x2-x1)*i/n;
        const dist=Math.hypot(x,z-.3);
        const a=Math.exp(-((dist-5)**2)/11),d=Math.exp(-(x*x+(z-8)**2)/8);
        return [x,.002,z,0x244c66,.11+.46*a+.32*d];
      });
    });
  };
  strip(-15.22,15.22,-5.56,10.38);
  // Polished crescents follow the outside of the record.
  for(const s of sides){
    for(const [r,w,colour] of [[6.92,.041,steel],[7.03,.097,0x286177],[7.21,.025,silver],[7.75,.046,petrol],[7.86,.011,steel]]){
      const lo=-.66,hi=r<7?PI/2:1.12;
      floor.rows(28,t=>{
        const a=lo+(hi-lo)*t;
        return [r,r+w].map(u=>[s*u*cos(a),.007,u*sin(a),colour,.53+.39*cos(4*a)]);
      });
    }
    haze.pool((x,y)=>[s*(3.14+x*2.39),.009,7.77+y*.84],ruby,.23);
    haze.pool((x,y)=>[s*(6.19+x*1.19),.009,7.61+y*.68],mint,.19);
    for(const [x,v,w,r] of [[2.61,.12,1.24,coral],[3.54,.07,.33,ivory],[4.06,.08,.59,glass],
        [4.56,.16,.21,ice],[4.82,.05,.06,ice],[5.59,.087,.61,glass],[6.6,.14,.64,opal]]){
      haze.pool((u,v0)=>[s*(x+u*w),.011,8.79+1.85*v0],r,v);
    }
    haze.pool((u,v)=>[s*(6.7+2.4*u),.011,1.83+2.75*v],opal,.14);
    haze.pool((u,v)=>[s*(9.12+1.78*u),.011,3.26+2.23*v],petrol,.16);
    haze.pool((u,v)=>[s*(9.43+1.09*u),.012,7.14+1.69*v],ivory,.18);
    // Thin spanning arch in the entrance floor; guide to each stair.
    for(const [u,c] of [[0,steel],[.096,petrol],[.192,mint]]){
      floor.rows(26,t=>{
        const a=.5*PI*t;
        return [u,u+.034].map(d=>[s*(9.46-(7.98-d)*cos(a)),.008,9.87-(1.97-d)*sin(a),c,.61]);
      });
    }
  }
  floor.flush('Lacquer dance apron');
  haze.flush();
  floorShade(stage,.021,[[0,8.56,1.39,.84,.11],[0,-4.68,5.41,1.69,.6],
    [-6.3,-3.23,2.41,4.01,.64],[6.3,-3.23,2.41,4.01,.64],
    [-9.36,2.6,1.66,5.31,.65],[9.36,2.6,1.66,5.31,.65]]);
}
