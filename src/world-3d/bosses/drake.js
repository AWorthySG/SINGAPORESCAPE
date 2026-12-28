import {joint,bead,gem,badge,shade,flame,sides,brass,gleam,gold,cream,red,pink,ice} from './forms.js';
import {pad,ink,tuft,snow,sculpture} from './finish.js';
import {fin} from './fins.js';
import {dragonKind,dragonHead} from './whiskers.js';
import {coils} from './coils.js';
import {kiln} from './kiln.js';
import {scales} from '../creatures/hide.js';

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
  const r=s.glass?.244:s.round?.332:.294;
  m.ellipsoid(0,0,-.062,r,s.glass?.182:s.round?.294:.246,.421,c,15,9);
  m.ellipsoid(0,-.049,.051,r*.869,s.glass?.158:.213,.344,s.pale,13,8);
  if(chip)return;
  if(!m.coarse)m.group(0,0,-.062,0,()=>scales(m,r,s.glass?.182:s.round?.294:.246,.421,c,9));
  for(let i=-2;i<=2;i++){
    const z=i*.144-.088,h=(s.glass?.158:s.round?.262:.214)-.023*i*i;
    const hue=s.glass?0xe45387:s.round?0x983499:s.jade?0x128464:k;
    const light=s.glass?pink:s.round?pink:s.jade?0xadf5a5:s.fire?0xffd643:cream;
    m.curve([[0,h-.029,z,.084,hue],[0,h+.041,z-.047,.075,hue],
      [0,h+.092,z-.121,.041,light],[0,h+.117,z-.2,.001,light]],9);
    for(const d of sides){
      const paint=s.glass?p.k:s.stone?0xc39953:shade(c,1.239);
      m.group(d*(r*.714-.016*i*i),h*.681,z,0,()=>{
        if(s.round){
          m.sweep([[.05*d,.081,-.066,.012,ice],[.081*d,.021,0,.017,ice],
            [.093*d,.017,.032,.012,ice],[.098*d,-.059,.093,.006,ice]],6);
        }else{
          m.ellipsoid(0,0,0,.104,.084,.112,paint,10,6);
          if(s.stone||s.jade)m.sweep([[d*.034,0,0,.062,c],[d*.091,.064,-.033,.052,paint],
            [d*.126,.136,-.11,.007,cream]],7);
          if(s.glass){
            m.group(d*.084,0,0,d*1.449,()=>gem(m,0,0,0,.059,ice));
          }
        }
      });
    }
  }
}
function forepaw(m,p,s,d,b,y){
  const leader=b>0&&d<0,reach=leader?p.drive:0;
  const {c,step,prep}=p;
  const x=d*(s.glass?.216:s.round?.242:.273),h=.079+.087*Math.max(0,d*step*b)+.114*reach+(leader?.064*prep:0);
  const z=b*.234+d*b*step*.069+reach*.264-.046;
  const limb=chip=>{
    m.curve([[.191*d,y+.047,b*.152-.056,.103,c],[d*.254,y-.049+.073*reach,b*.119-.064,.106,c],
      [x,h+.063,z-.053,.089,c],[x,h,z,.067,c]],10);
    pad(m,x,h,z,s.glass?.071:s.round?.122:.105,c,s.glass?0xfff4be:s.stone?0x624438:cream,chip);
    if((s.fire||s.stone)&&!chip){
      m.ellipsoid(x,h+.096,z-.052,.104,.039,.088,s.stone?0x947557:brass,8,5);
      gem(m,x,h+.093,z+.035,.036,gold);
    }
    if(s.round) {
      m.curve([[x+.072*d,y,.069*b,.009,0xb530a4],[x+.099*d,y-.028,.133*b,.016,ice],
        [x+.097*d,h+.073,z-.019,.008,pink]],5);
    }
  };
  if(leader&&!s.glass)joint(m,p,1,x,h,z+.095,.121,limb);
  else limb(false);
}

function lowDrake(m,p,s,head){
  const {key,c,k,drive,prep,beat,step}=p;
  const [x,h,z]=head;
  const y=(s.glass?.237:s.round?.293:.316)+.057*Math.abs(step)+.016*beat;
  const tail=[.472+.073*Math.sin(p.t*4.292),.521+.108*beat+.127*prep,-.327-.176*drive];
  m.curve([[0,y,-.244,.154,c],[.051,.189,-.433,.155,c],[.302,.177,-.538,.127,c],
    [.485,.299,-.443,.104,c],[...tail,.056,c],[tail[0]-.123,tail[1]+.073,tail[2]+.03,.008,k]],11);
  for(let i=0;i<4;i++) {
    const u=i/3, x=.376+u*.117, h=.211+.161*u, a=-.484+.096*u;
    const hue=s.glass?0xec5699:s.round?0xa038a7:s.jade?0x198248:s.fire?0xf77a1c:0xc39545;
    m.curve([[x,h,a,.062,hue],[x+.061,h+.044,a-.023,.041,hue],[x+.114,h+.074,a-.073,.004,shade(hue,1.436)]],8);
    if(!m.coarse)m.ellipsoid(x+.034,h-.03,a+.111,.048,.043,.027,shade(c,1.144),9,6);
  }
  if(s.glass){
    m.curve([[...tail,.059,c],[tail[0]-.068,tail[1]+.146,tail[2],.061,0x2aaca9],
      [tail[0]-.227,tail[1]+.113,tail[2]+.021,.049,0x117e7a],
      [tail[0]-.217,tail[1]-.002,tail[2]+.039,.039,0x61dcc2],[tail[0]-.139,tail[1]+.022,tail[2]+.046,.003,cream]],9);
  }
  if(s.fire)flame(m,...tail,.173,gold,p.t);
  else if(s.stone||s.jade)for(let i=-1;i<=1;i++)tuft(m,...tail,.64,i,k,s.jade?0x9fed6e:gold,i*.778);
  if(s.fire)for(const d of sides) {
    membrane(m,p,d);
    if(!p.arm)for(let j=0;j<3;j++)flame(m,d*(.211+.046*j),.449-.011*j,-.128*j,.281+.054*j,0xf47312,p.t+j);
  }
  joint(m,p,0,.133,y+.182,-.132,.169,chip=>{
    m.group(0,y,0,0,()=>sculpture(m,key+'/flank/'+c+'/'+chip,q=>plates(q,p,s,chip)));
    m.curve([[0,y,.093,.201,c],[.027,y+.069,.169,.194,c],
      [x,h-.072,z-.029,.15,c],[x,h,z,.142,c]],10);
    if(!s.round&&!s.glass)m.curve([[0,y-.023,.243,.131,s.pale],[0,y+.068,.277,.126,s.pale],
      [x,h-.119,z+.063,.099,s.pale],[x,h,z+.023,.081,s.pale]],9);
  });
  for(const d of sides)for(const b of sides)forepaw(m,p,s,d,b,y);
  if(s.glass)return;
  const throat=[0,y+.025,.388+.109*drive];
  joint(m,p,2,...throat,.114,chip=>{
    if(chip)return;
    if(s.jade){
      m.ellipsoid(...throat,.084,.084,.084,cream,12,8);
      bead(m,-.014,y+.052,throat[2]+.077,.018,snow);
    }else if(s.stone){
      m.ellipsoid(...throat,.098,.103,.064,0xb4ad63,10,6);
      for(let i=-1;i<=1;i++)bead(m,i*.031,y+.068-i*i*.034,throat[2]+.049,.021,cream);
    }else if(s.round){
      badge(m,0,y-.023,.401,.087,ice,5);
      gem(m,0,y-.023,.413,.043,0xdf5ebd);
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
  m.group(x,y,z,yaw,()=>dragonHead(m,p,s),scale,.331*p.drive-.16*p.prep);
}
