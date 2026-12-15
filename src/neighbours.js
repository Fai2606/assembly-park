// Small animals share the park's gaze joints, soft normals and walking rig.
// The long axis is +Z. All measurements are in local body space.
const dark=0x261d1b,biscuit=0xe2a262,cream=0xffebc5,red=0xb72d32;
const sides=[-1,1];
const {sin,cos,PI}=Math;
function oval(m,c,x,y,z,w,h,d,n=10){
  m.plumage(c,[-1,-.81,-.41,0,.41,.81,1].map(u=>{
    const k=Math.sqrt(1-u*u);
    return [z+d*u,y,k*w,k*h,x];
  }),false,n);
}
function dachshund(m,move){
  const c=move.dressed?0x71503c:0xb3845e,ear=move.dressed?0x543b2e:0x876044;
  const tan=move.dressed?0xb28a61:0xcfa57c;
  // Deep brisket and tucked waist. The haunches sit well back from the neck.
  m.plumage(c,[[-.696,.39,.01,.01],[-.64,.405,.114,.136],[-.54,.394,.17,.181],
    [-.3,.433,.15,.131],[.14,.37,.157,.201],[.333,.366,.186,.221],[.449,.368,.149,.166],[.521,.392,.103,.113]]);
  m.rod(c,[0,.352,.336],[0,.631,.499],.181,.13,11);
  m.rod(move.dressed?red:0x196262,[0,.501,.445],[0,.553,.473],.16,.156,12);
  m.rod(0xffc453,[0,.432,.593],[0,.432,.611],.045,.045,10);
  for(const s of sides)for(const fore of [false,true]){
    const x=s*(fore?.103:.114),z=fore?.32:-.506;
    const leg=move(x,.387,z,null);
    const hip=leg.parent;
    Object.assign(hip.userData,{step:s*(fore?1:-1),height:.387,sole:.024,toe:.073});
    const knee=fore?-.027:.045;
    leg.rod(c,[0,.039,0],[0,-.158,knee],fore?.072:.087,fore?.055:.081,9);
    leg.rod(c,[0,-.14,knee],[0,-.255,-.038],.062,.041);
    leg.rod(tan,[0,-.245,-.038],[0,-.343,0],.042,.046);
    oval(leg,tan,0,-.343,.037,.059,.044,.087,8);
    for(let i=-1;i<=1;i++)leg.rod(ear,[.025*i,-.36,.097],[.025*i,-.365,.117],.008,.005);
    leg.finish();
  }
  const tail=move(0,.485,-.594,t=>[-.12+.068*sin(4*t),.4*sin(6*t),0]);
  tail.rod(c,[0,0,0],[0,.05,-.234],.039,.03);
  tail.rod(c,[0,.05,-.234],[0,.185,-.39],.03,.017);
  tail.rod(ear,[0,.185,-.39],[0,.327,-.47],.017,.004);tail.finish();
  const h=move.watch([0,.643,.522],1,null,true);
  h.plumage(c,[[-.154,.046,.029,.053],[-.09,.067,.143,.132],[.041,.072,.163,.166],[.157,.046,.128,.122],[.23,.021,.099,.081],[.388,.011,.057,.047]]);
  h.plumage(tan,[[.135,-.025,.112,.074],[.226,-.027,.099,.064],[.367,-.014,.066,.052]]);
  oval(h,dark,0,.02,.386,.067,.046,.043);
  for(const s of sides){
    oval(h,dark,.109*s,.086,.174,.023,.024,.022);
    oval(h,tan,.113*s,.137,.131,.028,.014,.026,7);
    h.plumage(ear,[[-.184,-.023,.019,.038,s*.196],[-.138,-.011,.053,.103,s*.206],
      [-.026,-.021,.048,.136,s*.19],[.121,-.031,.054,.108,s*.156],[.171,-.013,.035,.077,s*.124]],true,9);
  }
  h.finish();
}

function otter(m,move){
  const fur=0x704634,sand=0xe1bd87;
  m.plumage(fur,[[.014,-.151,.194,.246],[.194,-.081,.293,.297],[.433,0,.258,.224],[.705,.041,.218,.18],[.871,.081,.179,.156]],true);
  oval(m,sand,0,.532,.183,.154,.345,.072);
  m.rod(fur,[0,.169,-.221],[.174,.113,-.629],.143,.081);
  m.rod(fur,[.174,.113,-.629],[.55,.055,-.904],.082,.022);
  const h=move.watch([0,.861,.066],1,null,true);
  oval(h,fur,0,.105,.045,.226,.196,.231);
  oval(h,sand,0,.027,.117,.193,.126,.192);
  for(const s of sides){
    oval(m,fur,s*.203,.068,.128,.114,.062,.214);
    oval(h,fur,s*.213,.159,-.012,.042,.041,.033);
    oval(h,dark,s*.118,.127,.237,.021,.021,.023);
    oval(h,cream,s*.063,.042,.289,.077,.06,.059);
    for(let j=-1;j<2;j++)h.rod(sand,[s*.11,.04+j*.025,.331],[s*.327,.038+j*.059,.314],.006,.002,4);
    m.rod(fur,[s*.199,.692,.079],[s*.154,.491,.275],.076,.066);
    m.rod(fur,[s*.154,.491,.275],[s*.089,.623,.319],.066,.051);
    oval(m,dark,s*.083,.639,.327,.062,.054,.071);
  }
  oval(h,dark,0,.096,.34,.063,.036,.036);
  // A little ridged shell tucked between both forepaws.
  for(let j=-4;j<=4;j++)m.rod(j%2?0xd37259:0xffbe9b,[0,.577,.349],[.163*sin(j*.286),.594+.159*cos(j*.286),.377],.012,.029,7);
  h.finish();
}
function terrapin(m,move){
  const green=0x69894e,scute=0x846337;
  for(const s of sides)for(const f of sides){
    m.rod(green,[s*.239,.227,f*.28],[s*.348,.063,f*.381],.091,.078);
    oval(m,green,.348*s,.067,.383*f,.091,.064,.121,7);
    for(let j=-1;j<=1;j++)m.rod(biscuit,[s*.348+j*.046,.056,f*.38+.05],[s*.348+j*.05,.029,f*.38+.142],.018,.003);
  }
  oval(m,0xe1ae61,0,.221,-.041,.422,.132,.559);
  oval(m,scute,0,.263,-.046,.426,.326,.564,16);
  for(let i=0;i<12;i++){
    const point=(a,t)=>[.442*sin(a)*cos(t),.264+.338*sin(t),.576*cos(a)*cos(t)-.046];
    const a=i*PI/6;
    for(let j=0;j<3;j++){
      const b=j*.517;
      const tone=[0xb98742,0x9d6b34,0xd09653][(i+j)%3];
      const u=point(a,b+.024),v=point(a+.494,b+.024),w=point(a+.494,b+.493),r=point(a,b+.493);
      m.tri(tone,u,v,w);m.tri(tone,u,w,r);
    }
  }
  m.rod(green,[0,.254,.34],[0,.432,.613],.114,.094);
  const h=move.watch([0,.427,.587],1,null,true);
  oval(h,green,0,.064,.082,.139,.134,.183);
  oval(h,0xbac975,0,.006,.126,.115,.066,.142);
  for(const s of sides){
    oval(h,dark,s*.114,.092,.168,.026,.029,.024);
    oval(h,0xc55837,s*.133,.065,.067,.009,.021,.051);
  }
  h.finish();
}
function hen(m,move){
  const russet=0x983e25,gold=0xe6a447;
  oval(m,russet,0,.523,-.065,.298,.309,.46,12);
  m.plumage(gold,[[.457,.12,.221,.222],[.568,.189,.227,.206],[.737,.253,.16,.145],[.946,.27,.12,.123]],true);
  for(const s of sides){
    m.rod(gold,[s*.113,.41,0],[s*.116,.043,.012],.047,.026);
    for(let j=-1;j<=1;j++)m.rod(gold,[s*.116,.042,.013],[s*.116+j*.078,.017,.176-.021*j*j],.021,.01);
    oval(m,0xc36137,s*.231,.527,-.106,.095,.211,.324);
    for(let i=0;i<3;i++){
      m.rod([0x164851,0x283045,0x386354][i],[s*.064,.563,-.332],[s*(.166-.05*i),.737+.108*i,-.696+.056*i],.1,.035);
    }
  }
  const h=move.watch([0,.892,.263],1,null,true);
  oval(h,gold,0,.073,.027,.128,.164,.152);
  for(let j=0;j<3;j++)oval(h,red,0,.239-.035*Math.abs(j-1),.093-.083*j,.031,.078,.066);
  for(const s of sides){
    oval(h,dark,s*.109,.109,.093,.017,.022,.021);
    oval(h,red,s*.026,-.036,.157,.032,.072,.036);
  }
  h.rod(0xf6bc50,[0,.076,.127],[0,.046,.266],.065,.007,6);h.finish();
}
function hedgehog(m,move){
  const fur=0xd8b37f;
  for(const s of sides)for(const j of sides)oval(m,0x67382b,s*.172,.085,j*.221,.083,.081,.116);
  oval(m,fur,0,.268,.029,.296,.207,.443);
  oval(m,0x673929,0,.31,-.078,.364,.301,.466);
  for(let i=0;i<88;i++){
    const angle=i*2.4,t=i/87,k=Math.sqrt(1-t*t);
    const x=.343*sin(angle)*k,z=.441*cos(angle)*k;
    m.rod([0x835137,0x603425,0xc38c5c][i%3],[x,.31+t*.287,z-.078],[x*1.21,.35+t*.356,z*1.14-.161],.049,.003,5);
  }
  const h=move.watch([0,.27,.281],1,null,true);
  h.plumage(fur,[[-.084,.024,.14,.136],[.01,.034,.208,.171],[.139,.02,.183,.147],[.296,-.018,.063,.056],[.333,-.024,.016,.01]]);
  for(const s of sides){
    oval(h,0x89523d,s*.17,.143,.042,.046,.063,.041);
    oval(h,dark,s*.118,.057,.201,.022,.024,.019);
  }
  oval(h,dark,0,-.013,.316,.044,.036,.032);
  h.finish();
}
// A juvenile sea lion resting on long, weight-bearing foreflippers.
// The pelvis and paired hind flippers trail on the floor behind the chest.
function seaLion(m,move){
  const fur=0x806e5c,flipper=0x5c5048,throat=0xb39e84,muzzle=0xd1bfa6;
  const chest=m.xyz.length;
  m.plumage(fur,[[-.938,.079,.066,.054],[-.782,.123,.168,.109],[-.52,.222,.239,.203],
    [-.274,.297,.274,.281],[-.098,.322,.289,.301],[.078,.362,.279,.309],
    [.237,.388,.228,.269],[.324,.422,.146,.18],[.357,.452,.067,.094]],false,16);
  m.plumage(fur,[[.276,.069,.252,.24],[.468,.088,.259,.264],[.604,.102,.212,.222],
    [.722,.134,.167,.174],[.839,.185,.146,.153],[.969,.253,.124,.106]],true,16);
  // The lighter bib follows the chest itself, including the bend below the neck.
  for(let j=chest;j<m.xyz.length;j+=3){
    const [x,y,z]=[m.xyz[j],m.xyz[j+1],m.xyz[j+2]];
    const blend=Math.min(1,Math.max(0,(z-.217)*9),Math.max(0,(y-.218)*9),Math.max(0,(.178-Math.abs(x))*9));
    for(let i=0;i<3;i++)m.rgb[j+i]*=1+blend*(1.08+i*.183);
  }
  for(const s of sides){
    m.plumage(flipper,[[.015,.253,.037,.07,s*.488],[.024,.212,.073,.209,s*.457],
      [.057,.206,.075,.177,s*.431],[.121,.181,.057,.124,s*.377],
      [.257,.111,.052,.116,s*.304],[.36,.046,.07,.118,s*.246],[.418,.042,.054,.081,s*.197]],true,10);
    m.plumage(flipper,[[-1.219,.033,.019,.012,.243*s],[-1.176,.042,.082,.024,.212*s],
      [-1.05,.046,.104,.031,.171*s],[-.912,.064,.064,.047,.094*s],[-.761,.1,.069,.073,.062*s]],false,10);
    for(let j=0;j<3;j++)m.rod(0x493e36,[s*(.379+.03*j),.068,.205],
      [s*(.44+.029*j),.036,.417-.023*j],.006,.002,5);
  }
  const h=move.watch([0,.9,.237],1,null,true);
  h.plumage(fur,[[-.164,.043,.044,.053],[-.097,.067,.121,.116],[.02,.076,.168,.162],
    [.11,.056,.156,.137],[.176,.021,.119,.1],[.255,.019,.077,.061],[.282,.019,.043,.044]],false,16);
  h.plumage(throat,[[.081,-.031,.098,.064],[.191,-.038,.093,.043],[.279,-.032,.063,.027]]);
  for(const s of sides){
    h.rod(flipper,[s*.142,.077,-.007],[s*.169,.123,-.056],.021,.013,9);
    oval(h,0x473b30,s*.115,.083,.157,.039,.035,.028);
    oval(h,0x1c1c1b,s*.119,.088,.169,.03,.028,.023);
    oval(h,cream,s*.124,.1,.188,.006,.006,.004,7);
    oval(h,muzzle,s*.048,.014,.246,.061,.052,.071);
    for(let j=-2;j<=2;j++){
      const root=[s*.075,.013+j*.011,.303],mid=[s*(.189-.006*j*j),.012+j*.022,.32];
      h.rod(0xe1d5bd,root,mid,.0029,.0017,4);
      h.rod(0xe1d5bd,mid,[s*(.267-.006*j*j),-.018+j*.032,.288],.0017,.0006,4);
    }
    h.rod(dark,[0,-.029,.302],[s*.074,-.029,.276],.003,.0016);
  }
  h.form(0x302b29,0,.021,.293,[[0,.032,.043],[.018,.087,.058],[.043,.099,.048],[.052,.061,.036]],.44);
  for(const s of sides)h.rod(0x141617,[.008*s,.041,.322],[.028*s,.057,.314],.005,.006);
  h.finish();
}

function rabbit(m,move){
  const fur=0xb6a389,stone=0x8b7865,milk=0xfff0d9;
  m.plumage(fur,[[-.529,.24,.043,.087],[-.455,.256,.196,.21],[-.281,.275,.255,.26],
    [-.076,.253,.21,.228],[.119,.287,.164,.205],[.252,.353,.129,.129],[.302,.373,.08,.067]]);
  oval(m,milk,0,.234,-.528,.095,.11,.085);
  oval(m,milk,0,.316,.218,.132,.168,.097);
  const h=move.watch([0,.459,.194],1,null,true);
  h.plumage(fur,[[-.135,.058,.051,.077],[-.064,.064,.164,.161],[.066,.048,.181,.186],
    [.162,.021,.149,.142],[.258,-.023,.096,.076],[.294,-.028,.04,.039]]);
  for(const s of sides){
    oval(m,fur,s*.164,.195,-.209,.117,.193,.202);
    oval(m,stone,s*.176,.047,-.033,.081,.044,.203);
    m.rod(fur,[s*.1,.327,.106],[s*.094,.067,.225],.067,.046);
    oval(m,milk,s*.097,.039,.283,.052,.036,.107);
    const ear=move(s*.077,.154,-.041,t=>[-.09-.093*sin(1.93*t+s),0,-s*(.149+.102*sin(t*.84))],h.parent);
    let past;
    for(const [y,w,z] of [[0,.026,0],[.099,.054,-.032],[.238,.076,-.066],[.335,.051,-.09],[.394,.007,-.117]]){
      const row=[[-1,0],[-.71,.31],[0,.12],[.71,.31],[1,0],[0,-.43]].map(([u,v])=>[w*u,y,z+w*v]);
      if(past)for(let j=0;j<6;j++){
        const k=(j+1)%6,tint=j===1||j===2?0xc98f87:stone;
        ear.tri(tint,past[j],row[j],row[k]);ear.tri(tint,past[j],row[k],past[k]);
      }
      past=row;
    }
    ear.finish();
    oval(h,stone,.143*s,.072,.154,.036,.042,.036);
    oval(h,dark,.155*s,.074,.162,.028,.032,.029);
    oval(h,milk,.166*s,.084,.186,.006,.006,.006,6);
    oval(h,milk,.045*s,-.059,.253,.058,.049,.053);
    for(let j=-1;j<=1;j++)h.rod(cream,[s*.073,-.046+j*.011,.294],[s*.233,-.061+j*.041,.275],.002,.0005,4);
  }
  oval(h,0x9b6864,0,-.025,.298,.032,.02,.015);
  h.rod(stone,[0,-.038,.303],[0,-.071,.299],.003);h.finish();
}

export const neighbours={seaLion,rabbit,dachshund,otter,terrapin,hen,hedgehog};
