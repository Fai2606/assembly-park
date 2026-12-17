import {Figure,group,finish,drum,panel,oval,sides,sin,cos,tau} from './scenics.js?v=54';
import {contactRing,footSwitch} from './treadles.js?v=54';
import {table,ramp} from './arcade-plan.js';

// The back of the counter is accessible below the bridge. The relay
// latches for this visit. Passing directly above it cannot close it.
export function bonus(stage,stats){
  const z=-10,base=group(stage,0,0,z),piston=group(base);
  base.scale.y=1/table.scale;
  piston.name='Double score relay';
  const f=new Figure(piston),l=new Figure(piston);
  drum(f,0x163950,0,-.17,0,.811,.125,.811,36);
  drum(f,0xdc3b46,0,-.045,0,.811,.044,.764,36);
  drum(f,0xa62432,0,-.001,0,.723,.012,.72,36);
  for(let i=0;i<4;i++){
    const a=(i-1.5)*.77;
    oval(l,0xffefd2,.327*sin(a),.014,-.356*cos(a),.076,.016,.107,10,4);
  }
  oval(l,0xffefd2,0,.014,.137,.219,.018,.169);
  finish(f,l);
  const halo=contactRing(base,0,.049,0,.819,.088);
  const plate=footSwitch(.79,.48,.182,.107,key=>{
    piston.position.y=key.height;
    halo.press(key);
  });
  const shells=new Figure(stage),axles=[],signal=group(stage,0,1.651,ramp.top-1.117,Math.PI);
  signal.name='Multiplier';
  for(const s of sides){
    const x=s*2.87;
    const wheel=group(stage,x,1.61,ramp.top-1.012);
    const m=new Figure(wheel);
    m.rod(0x245563,[0,0,-.033],[0,0,.121],1.067,1.067,32);
    m.rod(0xcb8652,[0,0,-.08],[0,0,-.027],.944,.963,32);
    m.rod(0x17364b,[0,0,-.085],[0,0,-.08],.818,.818,32);
    for(let j=0;j<8;j++){
      const a=j*tau/8;
      m.rod(0xc78154,[0,0,-.102],[.839*sin(a),.839*cos(a),-.102],.088,.042,8);
      oval(m,0xf4c08a,.873*sin(a),.873*cos(a),-.095,.037,.037,.019,6,3);
    }
    m.rod(0x8c4435,[0,0,-.169],[0,0,.097],.29,.38,18);
    m.rod(0xffebbb,[0,0,-.192],[0,0,-.161],.158,.187,16);
    finish(m);
    axles.push(wheel);
    for(const y of [1.31,1.86]){
      shells.rod(0xb57346,[x*.696,y,ramp.top-.926],[0,y,ramp.top-.926],.071,.071,10);
    }
  }
  finish(shells);
  const housing=new Figure(signal);
  housing.block(0x9c3442,0,0,0,2.86,1.83,.302,.21);
  housing.block(0xffcb96,0,0,.159,2.69,1.64,.083,.19);
  finish(housing);
  const faces=[];
  // A second indicator faces the playfield, just over the score.
  for(const [inside,w,h] of [[true,2.47,1.43],[false,1.22,.494]]){
    const node=inside?signal:group(stage,0,3.554,-5.108);
    if(!inside){
      const frame=new Figure(node);
      frame.block(0x1b484e,0,0,-.101,1.364,.638,.18,.151);finish(frame);
    }
    for(const on of [false,true]){
      const sign=panel(node,0,0,inside?.215:.002,w,h,0,(c,W,H)=>{
        c.fillStyle=on?'#f9c684':'#102c43';c.fillRect(0,0,W,H);
        c.fillStyle=on?'#9d1e3b':'#f5f0cc';
        c.textAlign='center';c.textBaseline='middle';c.font='italic bold '+H*.749+'px Georgia,serif';
        c.fillText(inside||on?'×2':'×1',W*.5,H*.54);
      },256);
      sign.visible=!on;faces.push(sign);
    }
  }
  const distance=(x,v)=>Math.hypot(x,v-z);
  return {
    get impact(){return plate.impact;},
    support:(x,v)=>plate.support(distance(x,v)),
    step(dt,x,v,y){
      if(plate.step(dt,Math.abs(y)<.31?distance(x,v):Infinity)){
        stats.multiplier=2;
        faces.forEach((face,i)=>face.visible=i%2===1);
      }
      // The two spindles index with the actual drums of the live score.
      const step=stats.points*.00082;
      for(let i=0;i<2;i++){
        const wheel=axles[i];
        const error=step*(2*i-1)-wheel.rotation.z;
        wheel.rotation.z+=error*(1-Math.exp(-dt*5.2));
      }
    }
  };
}
