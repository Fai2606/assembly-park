import {Figure,group,finish,drum,oval,hose,coin,ribbon,bronze,petrol,wine,cream,lemon,light,sides,PI,sin,cos} from './scenics.js?v=38';

// The pendulum gallery is the only real floor in the little tower.
// Above the hydraulic platform the cat enters the great movement.
export const platform=[0,.244,.62];
export function belfryMap(house){
  const {x:X,y:Y,z:Z}=house.position,s=sin(house.rotation.y),c=cos(house.rotation.y);
  const point=([x,y,z])=>[X+x*c+z*s,Y+y,Z-x*s+z*c];
  function sample(x,z,y){
    if(Math.abs(x-X)>10||Math.abs(z-Z)>10||y>Y+2.5)return;
    const a=(x-X)*c-(z-Z)*s,b=(x-X)*s+(z-Z)*c;
    if(Math.abs(a)>7.86||b>6.61||b<-5.8)return;
    if(b< -1.41||Math.abs(a)>7.1||b>5.54&&Math.abs(a)>1.83)return false;
    const r=Math.hypot(a,b-platform[2]);
    return {y:Y+(r<1.71?.244:.192),r};
  }
  return {point,sample,
    wall(x,y,z){
      const a=(x-X)*c-(z-Z)*s,b=(x-X)*s+(z-Z)*c,h=y-Y;
      return Math.abs(a)>7.48||b< -2.99||b>5.39&&(h>5||Math.abs(a)>2.13);
    },
    action(p){
      const k=sample(p.x,p.z,p.y);
      if(!k||k.r>5.31)return;
      const [x,,z]=point(platform);
      return {title:'Ride to the clockwork',path:[[x,z]]};
    }
  };
}
export function belfry(g){
  const f=new Figure(g),l=new Figure(g);
  const [x,y,z]=platform;
  drum(f,bronze,x,y-.07,z,1.81,.066,1.78,48);
  coin(f,petrol,x,y,z,1.65,48);
  for(const r of [1.02,1.45])ribbon(l,[light,bronze],x,y+.012,z,r,.067);
  for(let j=-1;j<=1;j++)for(const s of sides)
    l.rod(light,[s*.49,y+.025,z+.43*j+.16],[0,y+.025,z+.43*j-.16],.049);
  for(const s of sides){
    const a=s*2.09;
    drum(f,bronze,a,.2,z,.063,14.41);
    for(let i=0;i<6;i++)drum(f,lemon,a,.26+i*2.53,z,.115,.34);
    for(let j=0;j<3;j++){
      const u=s*(7.13+.21*j);
      hose(f,[j===1?cream:bronze],.073,[[u,.18,-3],[u,5,-3],[u,6,-4.5],[u,12,-4.5],[u,20,-4.5],[u,28,-3]],36);
    }
    for(const h of [9.4,15.7,21.5]){
      f.box(petrol,s*4.75,h,1.38,5.36,.53,1.71);
      for(let j=0;j<8;j++)drum(f,gilt,s*(2.18+j*.73),h+.26,2.19,.046,1.23);
      f.rod(cream,[s*2.05,h+1.49,2.19],[s*7.51,h+1.49,2.19],.061);
      f.rod(bronze,[s*7.4,h-3.41,1.39],[s*2.16,h,1.39],.123);
      oval(l,light,4.89*s,h-.38,1.37,.21);
    }
  }
  finish(f,l);
}
const gilt=0xd69751;
