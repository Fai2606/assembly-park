import {Figure,group,drum,oval,hose,cos,sin,tau,sides} from './scenics.js?v=42.5';
import {stone,marble,shade,limestone} from './thalassa.js?v=42.5';

// Sweep a tapering, keeled section along the carver's strokes. The edges
// close to a point, even when a curl turns back on itself.
function relief(f,c,path){
  let prev;
  for(let i=0;i<path.length;i++){
    const [x,y,z,r]=path[i],a=path[Math.max(0,i-1)],b=path[Math.min(i+1,path.length-1)];
    const t=Math.atan2(b[1]-a[1],b[0]-a[0]);
    const ring=Array.from({length:8},(_,j)=>{
      const u=r*cos(tau*j/8);
      return [x-u*sin(t),y+u*cos(t),z+r*.86*sin(tau*j/8)];
    });
    if(prev)f.join(c,prev,ring);
    prev=ring;
  }
}
function drapery(f,cols,rows,point){
  for(let j=0;j<cols;j++)for(let i=0;i<rows;i++){
    const u=j/cols,v=i/rows,p=point(u,v),q=point(u+1/cols,v+1/rows);
    f.tri(stone,p,point(u+1/cols,v),q);
    f.tri(stone,p,q,point(u,v+1/rows));
  }
}

// Seated figure carved in the round. Separate knees, sandals, curled
// locks and a cut-away elbow preserve the silhouette from below the steps.
export function sanctuary(parent){
  const g=group(parent),f=new Figure(g);
  g.name='Poseidon on the sliding keystone';
  drum(f,shade,0,4.48,0,6.72,.46,6.53,40);
  drum(f,stone,0,4.94,0,6.33,.5,6.38,40);
  f.form(shade,0,0,-2.75,[[5.4,10,2.3],[17,9.42,1.3],[17.7,8.91,1.2],[18.56,3.4,1.23]],.15);
  f.block(stone,0,7.02,-.74,9.47,3.24,6.55,.12);
  f.block(marble,0,8.71,-.64,9.8,.48,6.62);
  f.form(stone,0,0,0,[[8.88,6,4],[10.7,5.73,3.94],[12,5.27,3.45,-.11],
    [14.69,7.36,4.24,0],[15.57,7.17,3.79,-.19],[16.09,4.67,3.19],[16.69,2.27,2.14],[17.87,2.37,2.31]],.44);
  for(const s of sides){
    const k=s*2.25,n=s*4.29;
    f.block(shade,n,9.83,-.32,1.15,2.62,6.63);
    f.block(marble,n,11.24,-.18,1.35,.35,6.84);
    f.rod(stone,[s*1.54,10.12,-.6],[k,10.09,3.39],1.6,1.23,10);
    f.form(stone,k,0,3.52,[[5.51,1.75,2.32,.47],[6.28,1.22,1.51,.08],[8.21,1.89,2.18,-.11],
      [9.25,1.77,1.95],[10.49,2.24,2.41],[11.18,1.47,1.66,-.27]],.43);
    f.block(marble,k,5.83,4.22,1.91,.81,2.41,.4);
    for(let j=0;j<5;j++)f.block(stone,k+s*(j*.33-.65),5.72,5.48-j*.07,.33,.44,.81,.43);
    for(let j=0;j<3;j++)f.rod(shade,[k-.61,7.46+j*.4,4.25],[k+.61,7.61+j*.4,4.25],.125);
    // An asymmetric pose, resting on the shell and bracing the staff.
    const elbow=[n,12.22,.76],hand=s>0?[5.82,13.55,3.42]:[-4.52,11.97,3.31];
    f.rod(stone,[s*3.01,14.93,0],elbow,1.33,.91,12);
    f.rod(stone,elbow,hand,.91,.63,11);
    f.rod(marble,[s*2.66,15.1,-.27],[s*3.87,14.31,.09],1.12,1.16,13);
    if(s>0){
      // Wrist behind the shaft. Index finger at the top, little finger
      // below, with the thumb crossing the index on the inner side.
      oval(f,stone,...hand,.62,.65,.52);
      oval(f,stone,6.26,13.54,3.65,.39,.62,.47);
      for(let j=0;j<4;j++){
        const y=14.02-.314*j,r=.184-.009*j;
        const knuckle=[6.42-.022*j,y,3.95],bend=[6.14,y-.055,4.27];
        const tip=[5.76+.038*j,y-.07,4.24];
        f.rod(marble,[6.29,y,3.58],knuckle,r*1.17,r,9);
        oval(f,marble,...knuckle,r,r,r);
        f.rod(marble,knuckle,bend,r,r,9);
        oval(f,marble,...bend,r,r,r);
        f.rod(marble,bend,tip,r,r*.9,9);
        oval(f,marble,...tip,r*.9,r*.9,r*.9);
        f.rod(marble,tip,[5.58,y-.034,3.96],r*.93,r*.62,9);
      }
      oval(f,stone,5.53,13.78,3.68,.31,.42,.44);
      f.rod(stone,[5.49,13.84,3.76],[5.5,14.07,4.12],.256,.196,10);
      oval(f,stone,5.5,14.07,4.12,.20,.20,.20);
      f.rod(stone,[5.5,14.07,4.12],[5.92,13.82,4.43],.195,.149,10);
      oval(f,stone,5.92,13.82,4.43,.156,.154,.152);
    }else{
      oval(f,stone,...hand,.84,.71,.81);
      for(let j=0;j<4;j++){
        const x=hand[0]+s*(j*.335-.52),y=hand[1]+.11-.044*j,z=hand[2]+.51;
        relief(f,marble,[[x,y+.38,z-.45,.15],[x,y+.13,z+.12,.203],
          [x,y-.22,z+.28,.192],[x-.036*s,y-.54,z+.21,.17],[x-.08*s,y-.72,z-.11,.059]]);
      }
      f.rod(stone,[hand[0]-.6*s,hand[1],hand[2]],[hand[0]-.27*s,hand[1]+.53,hand[2]+.44],.34,.19);
    }
    // Rolled, scroll-ended arm rests and a stepped plinth.
    f.rod(shade,[n,10.24,3.08],[n,10.24,3.31],.73,.69,12);
    const spiral=[];
    for(let i=0;i<=16;i++){
      const a=8.8*i/16,r=.64-.55*i/16;
      spiral.push([n+s*r*cos(a),10.24+r*sin(a),3.32,.134-i*.004]);
    }
    relief(f,marble,spiral);
    for(let i=0;i<4;i++)f.box(stone,n+s*(i-1.5)*.25,8.08,3.02,.14,2.8,.26);
  }
  // One fan of folds from hip to knees, with a weighted, scalloped hem.
  drapery(f,56,17,(u,v)=>{
    const k=u*2-1,t=1-v,wave=sin(u*tau*7+.79*sin(t*4+u*6));
    const x=k*(2.87-.28*v+sin(5*v)*.48)+t*.21;
    const knee=k*k*2.66;
    const z=1.34+2.83*(1-t**5)+wave*.17+.41*sin(v*4)+.32*k*k;
    return [x,11.65-4.95*(v**2.16)+v*knee-.18*k+.17*wave*t,z];
  });
  drapery(f,26,22,(u,v)=>{
    const r=.18*cos(u*tau*4+v),w=u-.5;
    return [-3.51+5.91*v+.9*w,15.62-4.12*v-1.37*w+.65*sin(3.7*v)+r,
      .35+2.06*sin(2.66*v)+r-.22*w];
  });
  f.rod(shade,[-2.96,15.42,1.41],[-2.96,15.42,1.93],.52,.54);
  for(let i=-4;i<=4;i++){
    const a=i*.28;
    f.rod(marble,[-2.96,15.12,1.98],[-2.96+.51*sin(a),15.35+.44*cos(a),1.98],.037,.082);
  }

  // Blank planes of the face. The brow, temples and cheeks are carved in
  // the same stone, without dark sockets, eyeballs or painted features.
  f.form(marble,0,0,.39,[[16.45,2.43,2.41,.57],[17.73,3.42,3.52,.52],
    [18.31,3.54,3.55,.45],[18.72,3.52,3.33,.35],[18.98,3.64,3.58,.49],
    [19.87,3.81,3.38,.34],[20.54,2.79,2.66]],.48);
  f.form(marble,0,0,2.71,[[17.82,.64,.6],[18.04,.89,1.18],[18.97,.43,.68,-.37]],.37);
  for(const s of sides){
    for(let i=0;i<5;i++){
      const z=1.96-i*.75,k=.21*sin(i*2.1);
      relief(f,i%2?stone:shade,[[.12*s,20.07,z,.36],[s*.83,20.21+k,z+.22,.5],
        [1.65*s,19.83,z+.09,.55],[s*(2.04+k),18.91,z-.21,.46],[s*(1.95+k),18.13,z-.39,.41],
        [s*2.21,17.51+k,z-.19,.49],[s*(2.59+k),16.74,z+.11,.47],[s*2.33,16.37+k,z+.28,.32],
        [s*2.02,16.54+k,z+.41,.19],[s*2.15,16.78+k,z+.54,.012]]);
    }
  }
  f.form(stone,0,0,2.27,[[14.61,1.52,1.16],[15.49,2.85,1.91],[16.92,3.48,2.23],[17.84,2.47,1.36]],.42);
  for(let j=-4;j<=4;j++){
    const a=Math.abs(j),x=j*.387,h=14.11+a*.41+.21*sin(4*j),z=3.51-.046*j*j,k=j<0?-1:1;
    relief(f,j%2?stone:marble,[[x,17.82,2.34,.19],[x+.06,17.34,z-.48,.33],
      [x-.13,16.8,z,.35],[x*.93+.17,16.58-(4-a)*.27,z+.13,.29],
      [x*.77+.16*k,h+.38,z+.09,.33],[x*.73,h,z+.34,.27],
      [x*.74-.27*k,h+.12,z+.51,.17],[x*.73-.18*k,h+.36,z+.54,.022]]);
  }
  for(const s of sides)relief(f,marble,[[0,17.75,2.57,.12],[s*.44,17.82,3.14,.32],
    [s*.87,17.71,3.25,.3],[1.38*s,17.32,3.04,.27],[1.74*s,17.41,2.71,.16],[1.77*s,17.8,2.6,.012]]);
  // A scalloped diadem with an inner wall, rolled lip and fluted front.
  const p=(a,y,r)=>[r*sin(a),y,.55+r*cos(a)];
  drum(f,shade,0,19.87,.55,2.36,.41,2.42,32);
  drum(f,marble,0,20,.55,2.46,.12,2.46,32);
  let prev;
  for(let i=0;i<=88;i++){
    const a=tau*i/88,h=20.95+.37*cos(a*11)+.52*cos(a),r=2.54+.14*cos(a*11);
    const edge=[p(a,20.23,2.38),p(a,h-.11,r),p(a,h,r-.035),p(a,h,r-.3),p(a,20.23,2.11)];
    if(prev)f.join(stone,prev,edge);
    prev=edge;
    if(i<88&&i%8===0)f.rod(marble,p(a,20.24,2.44),p(a,h-.095,r),.091,.063);
  }
  for(let i=-5;i<=5;i++){
    const a=i*.24;
    f.rod(marble,[0,19.82,3.03],[.92*sin(a),20.15+1.26*cos(a),3.18],.047,.128);
  }
  const verdigris=0x798b80;
  drum(f,verdigris,5.95,5.4,3.89,.2,15.16,.2,10);
  for(const s of sides)hose(f,[verdigris],.19,[[5.95,17.63,3.89],[5.95+s*1.42,18.31,3.89],[5.95+s*1.45,19.97,3.89]],8);
  for(const i of [-1,0,1])drum(f,verdigris,5.95+i*1.45,i?19.88:20.43,3.89,.47,1.57,.03,7);
  limestone(f,3);
  return state=>{g.position.x=state.slide;};
}
