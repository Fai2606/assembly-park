// Gugu & Micky • three hand-drawn shots on a 960 x 540 animation stand.
// A projectionist can seek to any frame. No timers, video files or sprite sheets.
export const duration=17, fps=24;
const {sin,cos,PI,abs,max,min}=Math, tau=PI*2;
const ink='#291e31',milk='#fff1d4',gold='#ffc652',red='#d83635',sea='#138c90',fur='#946043',dark='#442c30';
const unit=t=>max(0,min(1,t)),smooth=t=>unit(t)**2*(3-2*unit(t)),hop=t=>4*unit(t)*(1-unit(t));
const shapes=new Map();
export function drawFilm(c,time,interactive=true){
  const t=min(duration,time);
  c.save();
  c.scale(c.canvas.width/960,c.canvas.height/540);
  c.lineJoin='round';c.lineCap='round';
  function paint(fill,edge,w){
    if(fill){c.fillStyle=fill;c.fill();}
    if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke();}
  }
  function oval(x,y,w,h,f,e=null,l=4,a=0){
    c.beginPath();c.ellipse(x,y,w,h,a,0,tau);paint(f,e,l);
  }
  function box(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h);}
  function line(x,y,u,v,w,f){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);paint(null,f,w);}
  function path(d,f,e=null,w=4){
    let p=shapes.get(d);if(!p){p=new Path2D(d);shapes.set(d,p);}
    if(f){c.fillStyle=f;c.fill(p);}
    if(e){c.strokeStyle=e;c.lineWidth=w;c.stroke(p);}
  }
  function at(x,y,s=1,a=0,flip=false){c.save();c.translate(x,y);c.rotate(a);c.scale(flip?-s:s,s);}
  function end(){c.restore();}
  function words(label,x,y,size,color,spacing=0){
    c.textAlign='center';c.fillStyle=color;c.font='900 '+size+'px Georgia, serif';
    if(!spacing)c.fillText(label,x,y);
    else for(let i=0;i<label.length;i++)c.fillText(label[i],x+(i-(label.length-1)/2)*spacing,y);
  }
  function glint(x,y,r,f=milk){
    at(x,y,r/16);path('M0 -22 Q2 -2 16 0 Q2 2 0 22 Q-2 2 -16 0 Q-2 -2 0 -22',f);end();
  }
  // Individually inked, bouncing baselines on a raised enamel title.
  const lettering=[
    [0,0,'M78 20 C45 -10 1 31 9 77 C14 120 81 103 77 59 L50 62'],
    [109,28,'M0 5 Q-12 76 15 65 Q36 60 38 2 L40 63'],
    [174,24,'M40 7 C-10 -10 -12 77 22 56 Q43 45 42 4 L43 71 C42 107 -3 108 1 87'],
    [245,22,'M1 5 Q-10 77 15 67 Q36 60 38 2 L40 63'],
    [323,39,'M50 26 C41 70 -7 75 1 43 C6 28 38 24 28 6 C19 -11 -5 8 13 28 L53 64'],
    [416,-6,'M-5 99 L2 6 L32 77 L60 2 L69 97'],
    [516,26,'M4 7 L3 64 M4 -20 L5 -21'],
    [554,22,'M35 12 C16 -9 -17 40 7 61 Q20 73 41 51'],
    [620,-5,'M1 2 L-2 93 M37 29 L1 62 L42 91'],
    [685,24,'M0 2 C-7 68 24 81 40 9 L39 71 Q36 111 -1 93']
  ];
  function title(y,s){
    at(480,y,s,-.055);c.transform(1,0,-.1,1,-360,-55);
    for(const [dy,w,color] of [[10,34,ink],[6,28,'#aa2928'],[0,24,ink],[0,17,gold],[-3,9,'#ffe799']]){
      for(const [x,h,d] of lettering){
        at(x,h+dy);path(d,null,color,x===323?w*.71:w);end();
      }
    }
    end();
  }
  function rings(){
    box(0,0,960,540,'#331934');
    for(let i=0;i<18;i++){
      at(480,270,1,i*tau/18);path('M0 0 L-80 -620 H75Z','#542139');end();
    }
    for(const [r,color] of [[489,'#e07b43'],[482,'#922738'],[432,'#e44a32'],[410,'#af2634'],[359,'#ffb545'],[352,'#782337'],[308,'#e94d34'],[277,ink],[270,'#19636a'],[253,'#124b5a']])
      oval(480,270,r,r,color);
    for(let i=0;i<44;i++)oval(480+331*cos(i*tau/44),270+331*sin(i*tau/44),5,5,gold);
  }
  function catHead(mood,blink=false){
    // Dark caps and marbled cheeks, olive irises and white chin of the park bobtail.
    path('M-58 -22 Q-73 -87 -60 -93 Q-52 -98 -15 -58 Q6 -63 22 -57 Q64 -100 65 -88 Q69 -60 56 -25 Q79 19 43 39 C18 63 -46 53 -60 20 Q-72 3 -58 -22Z',fur,ink,5);
    for(const side of [-1,1]){
      at(0,0,1,0,side<0);
      path('M31 -53 L57 -80 L51 -37Z','#f99377',dark,3);
      path('M5 -58 L17 -30 L26 -52 L17 -47 L15 -57 M59 -19 Q42 -11 40 -4 L62 -10 M62 2 L42 11 L61 11 M56 21 L35 20 L50 29',dark);
      oval(24,-7,19,mood==='flat'?10:24,'#f9d891',ink,3);
      if(blink)line(9,-6,38,-8,5,ink);
      else if(mood==='flat'){
        line(17,-13,30,0,4,ink);line(17,0,30,-13,4,ink);
      }else{
        oval(24,-6,16,20,'#9ebc76',ink,2);
        const eye=24+(mood==='front'?0:side*5);
        const gaze=mood==='gasp'?-12:-6;
        oval(eye,gaze,10,15,ink);oval(eye-4,gaze-8,4,5,'white');
        if(mood==='mad')line(5,-14,43,-32,7,dark);
        else line(13,-35,31,-39,4,dark);
      }
      end();
    }
    path('M-6 -58 L1 -32 L7 -59',dark);
    oval(2,34,26,17,milk);
    oval(-13,24,22,14,milk);oval(17,24,22,14,milk);
    path('M-8 14 Q3 10 13 14 L3 23Z','#bc6058',ink,3);
    path('M3 22 Q-3 34 -13 27 M3 22 Q8 33 18 27',null,ink,3);
    if(mood==='gasp')oval(3,38,8,9,ink);
    for(const s of [-1,1])for(let j=0;j<3;j++)line(28*s,20+j*5,(69+4*j)*s,13+j*12,2,milk);
  }
  function paw(x,y,r){
    at(x,y,1,r);oval(0,0,24,14,milk,ink);path('M6 12 Q4 4 9 2 M15 9 Q12 4 16 1',null,dark,2);end();
  }
  function cat(x,y,size,phase,mood='chase',leap=0,flip=false){
    const skid=mood==='gasp',flat=mood==='flat',run=!skid&&!flat&&mood!=='front';
    at(x,y,size,0,flip);
    if(flat){
      oval(0,-16,154,18,fur,ink,5);oval(-7,-9,117,8,milk);
      for(let i=0;i<5;i++)oval(-105+i*35,-25,9,5,dark);
      paw(-117,-9,0);paw(130,-9,0);
      at(60,-33,.84);c.scale(1.32,.43);catHead(mood);end();end();return;
    }
    const bounce=run?10*abs(sin(phase)):0;
    const back=-81-bounce,front=back+(skid?-12:3);
    function legs(far){
      for(const fore of [-1,1]){
        const a=phase+(far?PI:0)+(fore<0?2.43:0);
        const step=run?cos(a)*58:skid?36:0;
        const lift=run?max(0,sin(a))*46:0;
        const hip=fore*56,foot=hip+step+leap*fore*43,h=fore>0?front:back;
        const fy=-13-lift-leap*46;
        const kneeX=hip+(foot-hip)*.45-fore*(19+lift*.31),kneeY=(fy+h)*.5-7;
        for(const [w,col] of [[37,ink],[28,far?'#734435':fur]]){
          line(hip,h,kneeX,kneeY,w,col);line(kneeX,kneeY,foot,fy,w-3,col);
        }
        line(kneeX*.55+foot*.45,kneeY*.55+fy*.45,foot,fy,24,milk);
        paw(foot,fy,-.22*leap);
      }
    }
    legs(true);
    at(-75,back-11,1,.28*sin(phase));
    oval(-21,-14,34,17,dark,ink,5,.5);line(-26,-32,-39,-9,8,fur);end();
    at(0,back);
    oval(0,0,99,52,fur,ink,5);
    path('M-82 -22 Q-57 -47 -32 -44 C14 -44 17 18 -27 19 C-68 19 -55 -31 -29 -20 C-11 -9 -21 5 -33 2 Q-19 -9 -37 -12 C-51 -4 -38 13 -21 6 Q0 -16 -34 -32 Q-65 -36 -82 -22 M0 -50 Q25 -37 12 8 Q40 -32 19 -49 M32 -46 Q49 -32 36 -8 Q63 -31 47 -43',dark);
    path('M-65 24 Q-18 39 29 16 L67 -36 Q117 -2 69 34 Q8 72 -65 24',milk);end();
    legs(false);
    at(79,front-40+(run?sin(phase)*6:0),1,skid?-.22:run?.1:0);
    catHead(mood);end();end();
  }
  function mouse(x,y,s,phase,flip=false,cheese=true){
    at(x,y,s,0,flip);
    const jump=abs(sin(phase))*7;
    at(-21,-26-jump,1,.18*sin(phase));
    path('M0 0 C-48 14 -87 -47 -107 -10 S-166 12 -164 -5',null,ink,8);
    path('M0 0 C-48 14 -87 -47 -107 -10 S-166 12 -164 -5',null,'#ee9684',4);end();
    for(const d of [-1,1]){
      const fx=24*cos(phase)*d,fy=-7-max(0,d*sin(phase))*21;
      line(0,-33,fx,fy,7,ink);oval(fx+4,fy,14,6,'#ffa886',ink,3);
    }
    at(0,-jump);
    oval(0,-36,31,22,'#918698',ink,4,-.5);
    oval(9,-29,20,12,milk);
    path('M13 -49 Q-23 -44 -58 -61 L-40 -43 L-58 -40 Q-29 -28 17 -39Z',sea,ink,3);
    oval(9,-46,22,8,'#22c6b2',ink,3);
    oval(33,-89,19,21,'#938696',ink,4);
    path('M-3 -61 C-7 -102 32 -110 49 -79 L76 -65 Q43 -35 12 -52Z','#a69ba7',ink,4);
    oval(1,-90,23,24,'#a69ba7',ink,4);oval(1,-90,15,16,'#ff9482');
    oval(36,-76,10,14,milk,ink,3);oval(40,-75,5,9,ink);oval(72,-66,8,7,ink);
    path('M31 -61 Q42 -54 51 -63',null,ink,3);
    if(cheese){
      path('M26 -13 L28 -43 L81 -21 L78 -1Z',gold,ink,4);
      for(const [u,v] of [[38,-31],[58,-14],[70,-18]])oval(u,v,4,4,'#e97929');
      line(7,-34,36,-20,8,ink);oval(38,-19,9,6,'#ffa886',ink,3);
    }
    end();end();
  }
  function curtain(x,y,s,flip){
    at(x,y,s,0,flip);
    path('M-5 -8 H215 Q196 163 74 307 L123 508 L-8 526Z','#9f1938',ink,6);
    for(let i=0;i<3;i++){
      at(i*55,0);path('M0 0 H42 Q34 118 -14 213 Q17 92 0 0','#dc3740');end();
    }
    path('M206 0 Q186 179 58 290 L112 498',null,gold,7);
    line(2,284,73,307,19,gold);line(74,306,98,358,6,gold);
    path('M95 347 L125 380 L94 393Z',gold,ink,3);end();
  }
  function stage(){
    box(0,0,960,540,'#16283e');
    for(let i=0;i<14;i++){
      box(i*78,0,31,370,'#213e50');
      glint(18+i*74,100+83*sin(i*7.3),8,gold);
    }
    box(0,370,960,170,'#b85e41');
    for(let i=0;i<6;i++){
      const y=375+i*i*6;box(0,y,960,4,'#88453b');box(0,y+4,960,2,'#eb925a');
    }
    path('M380 -30 L70 433 L903 433 L595 -30Z','#ffd99e29');
    oval(490,434,416,57,'#ffd08a8a');
    curtain(0,0,1);curtain(960,0,1,true);
  }
  function drum(x,bottom,s=1,angle=0){
    at(x,bottom-119*s,s,angle);
    box(-178,-92,356,181,'#b72839');
    for(let i=-174;i<152;i+=70){
      const a=i+35;
      line(i,-68,a,90,8,gold);line(a,90,i+70,-68,8,gold);
      oval(a,12,10,16,milk,ink,3);
    }
    path('M-178 -93 V86 Q0 146 178 86 V-93',null,ink,6);
    path('M-179 65 Q0 122 179 65 V88 Q0 145 -179 88Z',sea,ink,5);
    oval(0,-88,180,36,gold,ink,6);oval(0,-91,163,26,milk,ink,4);
    for(let i=-160;i<=160;i+=40)oval(i,104-.00082*i*i,4,4,gold);
    end();
  }
  function whoosh(x,y,s){
    for(let j=0;j<4;j++)line(x-85*s,y-55+j*18,x-(140+j%3*37)*s,y-55+j*18,4,milk);
  }
  function shadows(x,y,w){
    oval(x,y+3,w,10,'#351c356b');
  }
  function bill(replay){
    rings();
    if(!replay){
      words('PALACE  PICTURES',480,76,22,milk,21);
      at(409,211,1.22,-.13);catHead('front',t>1.25&&t<1.36);end();
      mouse(589,268,1.2,sin(t*4)*.4,true,false);
      title(334,1+.06*sin(14*t)*max(0,1-t));
      words('THE  BIG  BEAT',480,465,25,milk,23);
    }else{
      title(182,.92);
      words('FIN',480,354,82,milk,82);
      words(interactive?'TAP  TO  REPLAY':'PALACE  PICTURES',480,441,21,gold,19);
    }
    for(let i=0;i<8;i++)glint(109+(i%4)*247,100+Math.floor(i/4)*318+18*sin(i*15),10+6*sin(t*7+i));
  }
  if(t<2.25)bill(false);
  else if(t<6.85){
    // I • The midnight snack. The pair vault the velvet rope and race backstage.
    const u=t-2.25,pan=610*max(0,u-.55);
    box(0,0,960,540,'#286471');
    for(let j=0;j<6;j++){
      const x=j*318-(pan*.47%318)-190;
      box(x,0,266,326,'#194254');box(x+33,0,6,320,'#31838a');
      oval(x+136,158,74,113,'#e79b58',ink);oval(x+136,158,65,104,'#ad3140');
      glint(x+136,158,45,gold);
      box(x+265,0,39,330,'#f2b675');box(x+272,0,8,330,milk);
    }
    box(0,310,960,53,ink);box(0,319,960,7,gold);
    box(0,350,960,190,'#ffe1aa');
    for(let j=0;j<4;j++)for(let i=-1;i<7;i++)
      box(i*212+(j%2)*106-pan%212,350+j*48,106,48,'#367581');
    const obstacle=1230-pan,catX=-196+462*smooth(u/1.06)+116*smooth((u-1)/2.3)+800*smooth((u-3.5)/1.25);
    const mx=464+242*smooth(u/.9)+400*smooth((u-3.45)/1.1);
    const leap=hop((u-1.63)/.81),skip=hop((u-.98)/.78);
    for(const a of [obstacle-138,obstacle+138]){
      oval(a,431,39,10,ink);line(a,425,a,273,13,gold);oval(a,268,19,19,gold,ink);
    }
    at(obstacle,288);path('M-138 0 Q0 99 138 0',null,ink,20);path('M-138 0 Q0 99 138 0',null,red,13);end();
    shadows(mx,446,64);shadows(catX,451,137);
    mouse(mx,447-181*skip,1.02,23*u,u<.35);
    const cy=450-185*leap;
    whoosh(catX-49,cy-25,1);cat(catX,cy,1.19,18*u,'chase',leap);
    if(u>3.25)curtain(960+550*(1-smooth((u-3.25)/1.35)),0,1.23,true);
  }else if(t<11.35){
    // II • A loose cord, a suspended bass drum and a very late stop.
    const u=t-6.85;
    stage();
    const cord=248+117*smooth((u-1.32)/.43)-250*smooth((u-2.37)/.82);
    line(757,-20,757,cord,7,gold);
    oval(757,cord,16,16,gold,ink);line(757,cord+17,757,cord+45,14,gold);
    const mx=115+575*smooth(u/1.36)+364*smooth((u-2.2)/1.12);
    const my=447-130*hop((u-.85)/.9)-66*hop((u-2.27)/.72);
    shadows(mx,447,64);mouse(mx,my,1.13,u*19,false,u<.8||u>2.1);
    if(u>1.21&&u<2.12){
      line(mx+9,my-42,757,cord,8,ink);oval(756,cord,11,7,'#ff9e67',ink,3);
      }
    if(u>=.8&&u<=2.1){
      const toss=unit((u-.8)/.69);
      at(505+260*toss,442-71*hop(toss),.88,-.32*sin(PI*toss));
      path('M0 0 V-42 L60 -16 V0Z',gold,ink);oval(15,-16,5,5,'#e97929');end();
    }
    const x=-179+736*smooth((u-.47)/1.92)-68*smooth((u-2.42)/.79);
    shadows(x,452,145);
    cat(x,450,1.37,19*u,u>2.1?'gasp':'mad');
    if(u>2.02&&u<2.97){
      for(let j=0;j<5;j++)oval(x-85-j*39,446-j*8,20+j*2,8+j*2,'#ffefcfb3');
    }
    if(u>2.43){
      const b=84+31*sin(6*u);
      for(const d of [-120,120])line(500+d,-110,500+d,b-157,9,gold);
      drum(500,b,1.22,.055*sin(6*u));
      for(const i of [-1,0,1])line(x+112+i*29,165,x+112+i*54,116,8,gold);
    }
  }else if(t<16.35){
    // III • Fall, recoil, accordion recovery and iris out.
    const u=t-11.35,hit=.72;
    const shock=max(0,1-abs(u-hit)*4);
    at(480,265+shock*14*sin(75*u),1.2);c.translate(-495,-286);
    stage();shadows(494,450,178);
    const flat=u>hit&&u<3.22;
    if(!flat&&u>hit){
      const spring=hop((u-3.22)/.65);
      cat(475,448-107*spring,1.32,u*21,u>4?'mad':'front');
    }else cat(475,448,1.32,0,flat?'flat':'gasp');
    if(u<2.28){
      const fall=unit(u/hit)**2;
      const b=71+376*fall-75*hop((u-hit)/.43)-599*unit((u-1.18)/1.1)**2;
      drum(495,b,1.22,.035*sin(u*11));
    }
    if(u>=hit&&u<1.74){
      const k=u-hit;c.globalAlpha=1-k;
      for(let i=0;i<20;i++){
        const a=i*tau/20,r=245+233*k+sin(i*21)*38;
        glint(484+cos(a)*r,374+sin(a)*r,14+8*sin(i),i%2?milk:gold);
      }
      c.globalAlpha=1;
      if(k<.54){
        at(505,172,1+shock*.35,-.13);
        c.font='italic 900 77px Georgia';c.textAlign='center';c.lineWidth=12;c.strokeStyle=ink;c.strokeText('BONG!',0,0);c.fillStyle=gold;c.fillText('BONG!',0,0);end();
      }
    }
    if(u>1.58){
      const mx=1050-290*smooth((u-1.58)/.87)+386*smooth((u-3.51)/.84);
      mouse(mx,444-66*hop((u-3.15)/.68),1.07,u<2.45||u>3.4?17*u:0,u<3.47);
      if(u>2.24&&u<3.22)for(let j=0;j<4;j++)
        glint(550+75*sin(u*7+j*PI/2),337+15*cos(u*7+j*PI/2),11,gold);
    }
    end();
    if(u>4.15){
      c.beginPath();c.rect(0,0,960,540);c.arc(578,298,1+730*(1-smooth((u-4.15)/.83)),0,tau,true);
      c.fillStyle=ink;c.fill('evenodd');
    }
  }else bill(true);
  c.restore();
}

// Short pizzicato cues, triggered only while a ticket-holder is in the room.
// Work from the same clock as the cels, including on a slow phone.
const cues=[];
for(const [start,beat,notes] of [
  [0,.19,[60,64,67,72,76,79,76,72,67,72]],
  [2.25,.14,[60,67,72,76,74,72,69,67,62,69,74,77,76,74,72,71,65,69,72,77,81,77,72,69,67,71,74,77,79,83,86,88]],
  [6.85,.14,[72,69,67,64,60,64,67,69,72,76,81,84,81,77,74,71,67,62,55]],
  [9.73,.28,[55,59,62,65,68,71]],
  [13.66,.19,[64,67,70,73,76,79,82,85,88]],
  [15.71,.13,[72,69,67,64,60,55,60,64,67,72]]
]){
  notes.forEach((note,i)=>cues.push([start+i*beat,440*2**((note-69)/12),beat*1.38,.041]));
}
cues.push([11.36,1100,.7,.05,92],[12.07,173,1,.18,48],[12.07,352,.69,.063,116],[14.57,124,.39,.08,921]);
export function score(ctx,from,to){
  for(const [time,hz,length,level,end] of cues){
    if(time<from||time>=to)continue;
    const now=ctx.currentTime,osc=ctx.createOscillator(),gain=ctx.createGain();
    osc.type=end?'sine':'triangle';osc.frequency.setValueAtTime(hz,now);
    if(end)osc.frequency.exponentialRampToValueAtTime(end,now+length);
    gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(level,now+.009);
    gain.gain.exponentialRampToValueAtTime(.0001,now+length);
    osc.connect(gain);gain.connect(ctx.destination);osc.start(now);osc.stop(now+length+.01);
  }
}
