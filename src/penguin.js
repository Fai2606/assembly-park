import * as T from '../vendor/three.module.min.js';
import {Figure} from './menagerie.js?v=54';

const back=0x1b283b,breast=0xfff9e7,apricot=0xffbd50,foot=0x35333a,ink=0x101926;
const sides=[-1,1];

// Sections run from the tail to the crown. At sea the neck stretches
// forward in line with the spine, on land it rises behind the breast.
const standing=[
  [.08,-.023,.213,.206],[.126,-.109,.259,.375],[.235,-.188,.316,.502],
  [.394,-.238,.343,.609],[.631,-.259,.326,.628],[.82,-.239,.298,.577],
  [1.025,-.196,.263,.467],[1.167,-.172,.198,.349],[1.259,-.163,.157,.291],
  [1.347,-.21,.115,.304],[1.417,-.236,.089,.308],[1.493,-.215,.063,.265],
  [1.542,-.158,.018,.178],[1.562,-.103,-.037,.067]
];
const diving=[
  [-1.076,.043,.099,.055],[-.861,-.068,.138,.201],[-.674,-.194,.201,.371],
  [-.414,-.275,.272,.518],[-.126,-.319,.306,.607],[.111,-.294,.303,.588],
  [.333,-.221,.265,.48],[.476,-.145,.219,.346],[.589,-.078,.22,.299],
  [.701,-.064,.266,.342],[.785,-.043,.278,.331],[.872,-.009,.243,.277],
  [.941,.051,.195,.169],[.98,.105,.155,.078]
];

export function penguin(parent,swim=false,point=false){
  const m=new Figure(parent),rows=swim?diving:standing;
  const feather=(row,u,v)=>{
    const i=rows.indexOf(row);
    if(i>6&&i<10&&Math.abs(u)>.84&&v>-.34)return i===9?0xf4ad3b:apricot;
    if(i>0&&i<9&&v>(i<3?.25:i<7?.03:.32))return i===8?0xffdc84:breast;
    return back;
  };
  // The dot is a circular inlay in the actual head, with no floating eye
  // or white eyeball. Both poses use the same bill, curved at the end.
  m.face(feather,rows,14,{row:10,y:swim?.099:-.101,h:.025,d:.025,rim:0xc09356,iris:0x060b13,pupil:.85});
  if(!swim)for(let i=0;i<m.xyz.length;i+=3){
    const v=m.xyz[i+1];m.xyz[i+1]=m.xyz[i+2];m.xyz[i+2]=-v;
  }
  const y=swim?.113:1.39,z=swim?.891:.175;
  m.barrel((row,u,v)=>v>.28&&row[0]<z+.27?0xe98937:ink,
    [[z,y-.063,y+.05,.146],[z+.107,y-.057,y+.026,.112],
      [z+.222,y-.057,y+.004,.067],[z+.294,y-.064,y-.034,.019]],10);
  const wings=[];
  if(!swim)m.barrel(back,[[-.401,.002,.021,.023],[-.285,.041,.132,.114],[-.082,.16,.443,.249]],8);
  for(const s of sides){
    const x=.112*s;
    if(swim){
      m.barrel(foot,[[-1.113,-.079,-.05,.084,x],[-1.062,-.097,-.041,.175,x],
        [-.868,-.081,-.019,.098,x],[-.736,-.051,.041,.123,x]],8);
    }else{
      m.upright(back,[[.049,.018,.063,.061,x],[.114,-.015,.074,.068,x],[.187,-.034,.069,.071,x]],8,[0]);
      m.barrel(foot,[[-.05,.008,.064,.097,x],[.093,0,.087,.163,x],[.201,0,.049,.211,x+.019*s],
        [.26,.009,.026,.137,x+.024*s]],8);
      for(const j of [-1,0,1])m.rod(ink,[x+j*.061,.019,.214],[x+.036*s+j*.079,.012,.296-Math.abs(j)*.019],.022,.006,5);
    }
    const wing=new T.Group();wing.name='Flipper';parent.add(wing);
    wing.position.set(s*(swim?.204:.197),swim?.024:.988,swim?.294:.016);
    const paddle=new Figure(wing);
    paddle.upright(back,[[-.768,-.239,.012,.023],[-.701,-.179,.024,.066],
      [-.491,-.071,.032,.116],[-.286,-.016,.04,.133],[-.119,.008,.054,.124],
      [.018,0,.071,.106],[.069,-.013,.036,.054]],8);
    paddle.finish();wings.push({wing,s});
    if(!swim)wing.rotation.set(.13,0,s*(point&&s<0?1.93:.276),'ZXY');
  }
  if(!swim){
    // Usher's pillbox perched on the crown and a narrow silk bow tie.
    m.upright(([h])=>h>1.543&&h<1.585?0xf6c34a:0xbf263e,
      [[1.511,.071,.124,.127],[1.541,.071,.13,.133],[1.548,.071,.133,.136],
        [1.572,.071,.137,.14],[1.587,.071,.14,.143],[1.643,.071,.148,.151],
        [1.654,.071,.139,.142]],14);
    for(const s of sides)m.rod(0xc92d41,[0,1.146,.21],[s*.105,1.15,.191],.027,.061,6);
    m.rod(0x97243e,[0,1.146,.188],[0,1.146,.246],.037,.031,8);
  }
  m.finish();
  if(swim)return t=>{
    const p=t*6.24,envelope=.16+.84*(.5+.5*Math.sin(t*1.98));
    for(const {wing,s} of wings){
      wing.rotation.set(.14+.239*envelope*Math.cos(p),s*(.21+.12*Math.cos(p-.4)),
        s*(1.48+.824*envelope*Math.sin(p)),'ZXY');
    }
  };
}
