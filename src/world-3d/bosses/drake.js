import {riftMantle} from './rift.js';
import {joint,bead,gem,badge,shade,flame,sides,brass,gold,cream,pink,ice} from './forms.js';
import {tuft,snow,sculpture} from './finish.js';
import {fin} from './fins.js';
import {dragonKind,dragonHead} from './whiskers.js';
import {coils} from './coils.js';
import {kiln} from './kiln.js';
import {trunk,talonLeg} from '../creatures/hide.js';
import {mantleScales} from '../creatures/dragons.js';
import {vaneTip} from '../creatures/vanes.js';
import {plate} from '../creatures/contour.js';

function membrane(m,p,d){
  const lift=.183+.173*Math.sin(p.t*5.92)+.306*p.prep-.501*p.drive;
  m.group(.184*d,.497,-.09,-d*.113,()=>{
    const knuckle=[d*.245,.238,-.091];
    const rows=[];
    for(let i=0;i<=12;i++){
      const u=i/12,a=u*1.676;
      const len=i%3===0?.41:i%3===1?.325:.314;
      const end=[d*(.224+len*Math.cos(a)), .252-.273*u+len*.19,-.092-.921*len*Math.sin(a)];
      rows.push([knuckle,end]);
    }
    fin(m,rows,0xb32924,gold,.016,0xf86f16);
    m.tri([0,0,0],knuckle,rows.at(-1)[1],0xd94120);
    m.curve([[0,0,0,.058,p.c],[d*.135,.152,-.026,.043,p.c],[...knuckle,.042,gold],
      [.389*d,.333,-.069,.034,p.c],[.592*d,.336,-.077,.019,p.c],[.643*d,.291,-.097,.002,cream]],8);
    m.curve([[...knuckle,.033,brass],[.28*d,.349,-.119,.023,gold],[.359*d,.382,-.132,.001,cream]],7);
  },1,-.722,d*lift);
}

function plates(m,p,s,chip){
  const {c,k}=p;
  const r=s.glass?.212:s.round?.246:.222;
  const h=s.glass?.152:s.round?.211:.202;
  const flank=trunk(m,c,s.pale,r,h,chip);
  if(chip)return;
  if(s.stone||s.jade||s.round||s.fire)mantleScales(m,{key:p.key},flank,c,k);
  for(let i=-2;i<=2;i++){
    const z=i*.137-.103;
    const hue=s.glass?0xe45387:s.round?0x983499:s.jade?0x128464:k;
    const light=s.glass?pink:s.round?pink:s.jade?0xadf5a5:s.fire?0xffd643:cream;
    const [,v]=flank(z,0);
    m.curve([[0,v-.037,z,.051,hue],[0,v+.028,z-.026,.049,hue],
      [0,v+.092,z-.086,.023,light],[0,v+.126,z-.149,.001,light]],8);
    for(const d of sides){
      const paint=s.glass?p.k:s.stone?0xc39953:shade(c,1.283);
      const [x,y]=flank(z,d*.957,.012);
      plate(m,flank,z,d*.957,.082,.371,paint,.034);
      if(s.round){
        const line=[.417,.758,1.142,1.479,1.872].map((a,j)=>{
          const [u,v,w]=flank(z-.04+j*.019,d*a,.025);
          return [u,v,w,[.002,.008,.01,.008,.001][j],j===2?ice:0x879aff];
        });
        m.sweep(line,6,true);
      }
      if(s.stone||s.jade)m.sweep([[x,y-.014,z,.039,c],[x+.059*d,y+.035,z-.033,.036,paint],
        [x+.097*d,y+.094,z-.109,.001,cream]],8);
      if(s.glass)m.group(x,y,z,d*1.449,()=>gem(m,0,0,0,.044,ice));
    }
  }
}
function forepaw(m,p,s,d,b,y){
  const leader=b>0&&d<0,reach=leader?p.drive:0;
  const {c,step,prep}=p;
  const x=d*(s.glass?.231:s.round?.246:.224),h=.054+.087*Math.max(0,d*step*b)+.114*reach+(leader?.064*prep:0);
  const z=b*.234+d*b*step*.069+reach*.264-.046;
  const limb=chip=>{
    talonLeg(m,d,b>0,x,h,z,y,c,s.glass?0xfff4be:s.stone?0x624438:cream,chip);
    if((s.fire||s.stone)&&!chip){
      m.ellipsoid(x,h+.079,z-.038,.066,.022,.067,s.stone?0x947557:brass,8,5);
      gem(m,x,h+.093,z+.035,.036,gold);
    }
    if(s.round&&!chip)m.sweep([[x,h+.039,z+.018,.018,0x672698],
      [x+.046*d,h+.036,z-.004,.016,ice],[x+.083*d,h+.067,z-.051,.001,pink]],6,true);
  };
  if(leader&&!s.glass)joint(m,p,1,x,h,z+.095,.121,limb);
  else limb(false);
}

function lowDrake(m,p,s,head){
  const {key,c,k,drive,prep,beat,step}=p;
  const [x,h,z]=head;
  const y=(s.glass?.249:s.round?.322:.371)+.057*Math.abs(step)+.016*beat;
  const wag=.081*Math.sin(p.t*3.387),swipe=.13*drive;
  const tail=[.538+wag,.426+.106*beat+.086*prep,-.512-swipe];
  const path=[[0,y-.059,-.285,.109,c],[.047,.211,-.474,.119,c],[.183,.147,-.628,.096,c],
    [.349+.24*wag,.127,-.724,.077,c],[.527+.59*wag,.206,-.701-.61*swipe,.058,c],
    [.586+.891*wag,.309+.046*beat,-.612-.806*swipe,.046,c],[...tail,.031,c],
    [tail[0]-.041,tail[1]+.071,tail[2]+.037,.003,k]];
  m.curve(path,11);
  for(let i=2;i<6;i++){
    const [x,h,a,r]=path[i];
    const hue=s.glass?0xec5699:s.round?0xa038a7:s.jade?0x198248:s.fire?0xf77a1c:0xc39545;
    m.sweep([[x,h+r*.432,a,r*.537,hue],[x+.057,h+r*.912,a-.026,r*.433,hue],
      [x+.109,h+.107,a-.044,.001,shade(hue,1.326)]],8,true);
  }
  if(s.glass){
    m.curve([[...tail,.059,c],[tail[0]-.068,tail[1]+.146,tail[2],.061,0x2aaca9],
      [tail[0]-.227,tail[1]+.113,tail[2]+.021,.049,0x117e7a],
      [tail[0]-.217,tail[1]-.002,tail[2]+.039,.039,0x61dcc2],[tail[0]-.139,tail[1]+.022,tail[2]+.046,.003,cream]],9);
  }
  if(s.stone||s.jade||s.round)for(let j=-2;j<=2;j++){
    const [a,b,z]=tail;
    const tip=s.round?0x9853eb:s.stone?0x6b9b31:0x18a969;
    vaneTip(m,[a,b-.059,z-.018],[a+.045*j,b+.073,z+.019],
      [a+.103*j,b+.211-.022*j*j,z+(s.stone?.147:.058)],[.054,-.011*j,.014],tip,s.round?ice:k);
  }
  if(s.stone||s.round)for(let j=1;j<6;j++) {
    const [u,h,z,r]=path[j];
    const ridge=s.stone?0xbaa753:0x9b399f;
    for(const d of sides)vaneTip(m,[u,h,z],[u+.038*d,h+r,z-.033],
      [u+.116*d,h+r+.128-j*.011,z-.13],[.047,.016,.017],ridge,s.stone?0xf4cf77:pink);
  }
  if(s.fire)flame(m,...tail,.173,gold,p.t);
  else if(s.stone||s.jade)for(let i=-1;i<=1;i++)tuft(m,...tail,.64,i,k,s.jade?0x9fed6e:gold,i*.778);
  if(s.fire)for(const d of sides) {
    membrane(m,p,d);
    if(!p.arm)for(let j=0;j<3;j++)flame(m,d*(.211+.046*j),.449-.011*j,-.128*j,.281+.054*j,0xf47312,p.t+j);
  }
  joint(m,p,0,.133,y+.182,-.132,.169,chip=>{
    m.group(0,y,0,0,()=>sculpture(m,key+'/flank/'+c+'/'+chip,q=>plates(q,p,s,chip)));
    m.curve([[0,y,.093,.156,c],[.027,y+.066,.169,.149,c],
      [x,h-.072,z-.046,.119,c],[x,h,z,.098,c]],10);
    if((s.stone||s.jade)&&!chip)for(let i=0;i<6;i++){
      const u=i/6,back=.103*(1-u)+z*u-.101;
      const level=y+(h-y)*u;
      for(const d of sides)vaneTip(m,[0,level,back],[.096*d,level+.031,back-.076],
        [d*(.149-.007*i),level+.058,back-.196],[.017,.044,-.021],
        s.jade?0x139066:0x6f9626,i%2?k:cream,[d*.816,.311,.079]);
    }
    if(!s.round&&!s.glass)m.curve([[0,y-.031,.236,.111,s.pale],[0,y+.058,.272,.088,s.pale],
      [x,h-.119,z+.054,.083,s.pale],[x,h,z+.023,.081,s.pale]],9);
  });
  for(const d of sides)for(const b of sides)forepaw(m,p,s,d,b,y);
  if(s.glass)return;
  const throat=[0,y-.014,.383+.118*drive];
  joint(m,p,2,...throat,.114,chip=>{
    if(chip)return;
    if(s.jade){
      m.group(...throat,0,()=>{
        m.ellipsoid(0,0,-.038,.094,.097,.059,brass,13,7);
        m.ellipsoid(0,0,.002,.078,.078,.078,cream,13,8);
        bead(m,-.021,.026,.069,.016,snow);
      });
    }else if(s.stone){
      m.ellipsoid(...throat,.098,.103,.064,0xb4ad63,10,6);
      for(let i=-1;i<=1;i++)bead(m,i*.031,y+.068-i*i*.034,throat[2]+.049,.021,cream);
    }else if(s.round){
      badge(m,0,y-.023,.353,.087,ice,5);
      gem(m,0,y-.023,.365,.043,0xdf5ebd);
    }else{
      gem(m,...throat,.101,gold);
      flame(m,0,y+.062,throat[2]+.087,.126+.106*prep,p.light,p.t);
    }
  });
}

export function dragon(m,p) {
  const s=dragonKind(p.key);
  const x=(s.mist||s.night||s.dawn||s.eternal?-.174:0)+.041*p.beat;
  const height=s.long?.893:s.brick?.753:s.glass?.369:s.round?.519:s.fire?.713:s.jade?.65:s.stone?.721:.629;
  const y=height+.027*p.beat+.083*p.prep-(s.glass?.069:.158)*p.drive;
  const z=(s.long?.149:s.brick?.111:s.glass?.339:.264)-.087*p.prep+.316*p.drive;
  const head=[x,y,z];
  if(s.long)coils(m,p,s,head);
  else if(s.brick)kiln(m,p,s,head);
  else lowDrake(m,p,s,head);
  const yaw=.119*p.beat+.212*p.drive+(s.brick?.213:s.jade?-.164:0);
  const scale=s.night?.872:s.jade?.883:s.stone?.858:s.glass?1.101:s.round?1.071:1;
  m.group(x,y,z,yaw,()=>{dragonHead(m,p,s);riftMantle(m,p,s);},scale,.331*p.drive-.16*p.prep);
}
