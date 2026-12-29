import {flourish,muzzleTrim} from '../forms/quarters.js';
import {winterCoat,guardHair} from '../forms/coat.js';
import {ruff} from './detail.js';
import {pinna} from '../../preview-3d/models/pelage.js';
import {gather,tailCurl,mane} from './rummage.js';
import {otters} from './riverbank.js';
import {eye,iris,shade,cheek,lock,smile,pearl,dark,rose,sides} from './shapes.js';
import {contour,rosette} from './contour.js';
import {predatorFace} from './masks.js';
import {paddedFoot} from './prowlers.js';
import {haunch} from './detail.js';
import { leaf as frond } from '../field/details.js';
import { bead } from '../../preview-3d/models/figure.js';
export { bat } from './flight.js';
export {bird} from '../forms/fishers.js';

function ears(m,x,y,z,r,c,inside) {
  for (const d of sides) {
    m.group(d*x,y,z,d*.247,()=>{
      if(!m.coarse)return pinna(m,d,r,r*.983,c,inside);
      m.ellipsoid(0,0,0,r,r*.979,r*.49,c,11,6);
      m.ellipsoid(0,-r*.024,r*.222,r*.74,r*.759,r*.39,inside,9,5);
    });
  }
}
export {monkey} from './primates.js';

function tail(m,p,c,cream){
  const {t,key}=p,sway=.102*Math.sin(t*4.7);
  if(key==='rat'||key==='dock_rat'||key==='field_rat'||key==='wild_dog'||key==='stray_dog')return tailCurl(m,p,c,cream);
  if(key.endsWith('rat')){
    const candy=key==='biscuit_rat';
    m.curve([[0,.271,-.393,.034,candy?pearl:0xf59886],[.045,.089,-.681,.029,candy?0xcc2445:undefined],
      [.336,.05,-.757,.026,candy?pearl:undefined],[.535,.049,-.615,.022,candy?0xcc2445:undefined],
      [.567+.42*sway,.104,-.45,.019,candy?pearl:undefined],[.509+sway,.141,-.402,.007]],7);
  }else if(key.endsWith('civet')){
    const brown=shade(c,.596);
    const dusk=p.form?.stock==='dusktail_civet';
    if(dusk){
      const path=[[0,.29,-.374,.087,brown],[.116,.323,-.558,.112,c],[.231,.437,-.613,.156,brown],
        [.296,.579,-.576,.147,cream],[.274+sway,.695,-.481,.121,c],
        [.191+sway,.716,-.373,.073,cream],[.096+sway,.712,-.352,.011,brown]];
      m.curve(path,12);
      for(let i=1;i<5;i++){
        const [x,y,z,r,col]=path[i];
        ruff(m,x+r*.79,y,z,1.426,.139,.094,.134,col,cream,4);
      }
      return;
    }
    if(key==='banded_palm_civet'){
      const tall=.032*Math.sin(3.74*p.t);
      m.curve([[0,.317,-.351,.083,brown],[.07,.307,-.527,.102,c],[.112,.395,-.65,.092,cream],
        [.146,.527,-.697,.091,brown],[.186,.642,-.641,.087,cream],[.224+sway*.31,.721,-.537,.075,brown],
        [.262+sway*.67,.772+tall,-.437,.059,cream],[.281+sway,.84+tall,-.379,.022,brown],
        [.289+sway,.865+tall,-.363,.001,brown]],10);
      return;
    }
    if(key==='orchard_civet'){
      m.curve([[0,.295,-.376,.088,brown],[.121,.249,-.536,.106,cream],[.231,.198,-.627,.094,brown],
        [.363,.264,-.628,.093,cream],[.431,.39,-.618,.082,brown],[.463+sway,.497,-.589,.074,cream],
        [.521+sway,.558,-.521,.064,brown],[.575+sway,.593,-.46,.026,cream],[.614+sway,.605,-.417,.005,cream]],10);
      return;
    }
    m.curve([[0,.29,-.374,.128,brown],[.132,.306,-.544,.118,cream],[.248,.333,-.613,.115,brown],
      [.358,.386,-.601,.106,cream],[.429,.48,-.562,.101,brown],[.46,.588,-.498,.098,cream],
      [.443+sway*.5,.694,-.439,.09,brown],[.377+sway*.75,.776,-.407,.073,cream],[.302+sway,.805,-.402,.045],
      [.266+sway,.796,-.4,.008]],10);
  }else{
    m.curve([[0,.354,-.371,.089,c],[.132+sway,.428,-.539,.11],[.266+sway,.552,-.579,.123,cream],
      [.275+1.18*sway,.699,-.544,.09],[.199+sway,.769,-.468,.021]],10);
  }
}

const coat={
  stray_dog: [0xcb7d42,0xffdaa3],wild_dog:[0xe18c39,0xffebcb],
  rat:[0xc07345,0xffd99b],field_rat:[0x956044,0xf5c798],dock_rat:[0x76605c,0xefd9c2],
  civet:[0xb2876c,0xffe5ba],banded_palm_civet:[0xb05b35,0xffbe6f],orchard_civet:[0x966d50,0xfacf8a],
};
export function mammal(m,p) {
  const {t,step,hit,key}=p;
  if(key==='river_otter'||key==='smooth_otter')return otters(m,p);
  const rat=key.endsWith('rat'),civet=key.endsWith('civet');
  const wild=key==='wild_dog',hound=key==='stray_dog'||wild,candy=key==='biscuit_rat';
  const [base,k]=p.art==='dusktail_civet'?[0x983875,0xffb84f]:coat[key]||[p.c,p.k];
  const c=p.hurt>.4?shade(base,1.35):base;
  const warm=shade(c,.74),sock=wild?dark:civet?warm:rat?rose:k;
  const sitting=key==='field_rat'||key==='dock_rat';
  const idle=(1-(p.walk||0))*(1-hit);
  const banded=key==='banded_palm_civet',fruit=key==='orchard_civet',dock=key==='dock_rat';
  const {stage,habitat}=p.form||{};
  const change=stage==='feral'?-.062:stage==='young'?-.024:stage==='dire'?.082:stage==='elder'?.038:habitat?.029:0;
  const watch=(wild?.09:banded?.046:key==='rat'?-.044:0)*idle;
  const h=(hound?.413:civet?.327:.273)+Math.abs(step)*.038+watch+(sitting?0:idle*change*.57);
  const head=h+(hound?.234:sitting?.262:.128)-hit*.113+change*idle+
    (wild?.049:dock?.037:key==='rat'?.052:banded?.081:fruit?-.034:0)*idle;
  const reach=(sitting?.174:.356)+.13*hit+.014*Math.sin(3*t)+
    (wild?-.029:dock?.071:key==='rat'?.059:banded?.044:fruit?.074:0)*idle;
  if(!flourish(m,p,c,k))tail(m,p,c,k);
  if(sitting)gather(m,p,c,k,h);
  else{
    if(key==='orchard_civet')m.group(0,h-.11,.419,0,()=>{
      bead(m,0,0,0,.143,0xffa222);
      frond(m,-.016,.096,.019,-1.53,.175,0x66a628,.726);
    },1,.065,-.276);
    const b=wild?.794:hound?.963:banded?.84:fruit?.964:civet?.88:1,depth=hound?.157:civet?.146:.194;
    const skin=contour(m,[[-.548,0,h,h],[-.488,.128*b,h-.079,h+.119],
      [-.379,.196*b,h-.135,h+.176],[-.259,.205*b,h-.123,h+.173],
      [-.097,.192*b,h-depth*.769,h+.153],[.027,.198*b,h-depth,h+.168],
      [.186,.205*b,h-depth*1.084,h+.172],[.274,.164*b,h-depth*.833,h+.164],
      [.329,.116*b,h-.046,h+.133],[.387,0,h+.062,h+.062]],
      c,{n:16,belly:k,bib:-.47,back:civet?warm:shade(c,1.07)});
    guardHair(m,p,skin,c,k,{width:rat?.633:hound?1:.823,bristle:wild});
    m.curve([[0,h+.009,.165,.112,c],[0,h+.081,.217,.154,c],
      [0,head-.052,reach-.107,hound?.143:.133,c],[0,head,reach,.077,c]],12);
    for(const d of sides){
      if(hound)mane(m,d,c,k,h);
      for(const a of sides){
        const front=a>0,r=hound?.068:civet?.059:.05;
        const x=d*(rat?.146:.131),z=front?.189:-.332,s=a*d*step;
        const stride=front&&d===(habitat?-1:1)?stage==='wild'?.124:hound&&!wild?.136:stage==='dire'?.088:0:0;
        const foot=z+s*.122+(front?.109*hit:-.045*hit)+
          (stride*1.107+.037*a*d+(banded?.067:fruit?.042:wild?.028:0)*a)*idle;
        const y=r*.741+.113*Math.max(0,s)+idle*stride;
        if(hound&&front&&!wild)ruff(m,x,h-.066,z+.052,d*.48,.18,.071,.074,c,k,4);
        haunch(m,x,h,z,x,y,foot,r,c,front,d,rat);
        paddedFoot(m,x,y,foot,r*1.13,sock,civet?.117:0);
      }
      if(civet)for(let j=0;j<6;j++){
        const z=-.411+j*.117;
        rosette(m,skin,z,d*(.708+.142*(j%2)),.036,.251,warm);
        if(j<5)rosette(m,skin,z+.042,d*(1.327-.067*(j%2)),.031,.211,shade(c,.491));
      }
    }
  }
  if(candy)for(let i=-1;i<=1;i++)bead(m,.054*i,h+.172,.002,.025,pearl);
  const browse=(dock?.32:banded?.243:hound?.142:key==='rat'?.114:0)*idle;
  const turn=stage==='young'?.237:stage==='elder'?-.261:habitat?-.176:0;
  m.group(0,head,reach,browse+idle*turn+.056*Math.sin(t*3.3),()=>{
    muzzleTrim(m,p,c,k,rat,civet,hound);
    if(hound)return predatorFace(m,p,c,k,warm,{fox:true});
    if(sitting)winterCoat(m,p,c,k);
    const snout=rat?dock?.346:candy?.277:.297:banded?.321:fruit?.246:.271;
    const brow=contour(m,[[-.231,0,0,0],[-.161,.153,-.091,.129],[-.084,.201,-.126,.178],
      [.009,.212,-.151,.163,-.111],[.088,.184,-.141,.134,-.092],
      [.165,.114,-.128,.078],[.203,.08,-.116,.005],[snout-.029,.048,-.106,-.021],
      [snout,0,-.059,-.059]],c,{belly:k,n:20,bib:-.217,back:shade(c,1.115)});
    ears(m,rat?.168:.154,rat?.16:.124,-.067,(rat?stage==='young'?.147:stage==='elder'?.087:.114:stage==='dire'?.113:.072)*(.671+.329*(p.form?.fan??1)),civet?warm:c,rose);
    for(const d of sides){
      if(civet)rosette(m,brow,.134,d*1.17,.089,.53,shade(warm,.612));
      const [x,y,z]=brow(.143,1.14*d,-.004);
      m.group(x,y,z,.771*d,()=>{
        if(civet){
          m.ellipsoid(-.003*d,-.001,-.019,.091,.078,.033,shade(warm,.57),11,6);
          m.curve([[.074*d,-.03,-.012,.001,k],[.08*d,.014,-.017,.011,k],
            [.041*d,.067,.009,.013,k],[.001,.078,-.007,.003,k]],6);
        }else m.ellipsoid(0,0,-.008,.047,.047,.017,shade(warm,.59),10,6);
        iris(m,0,.003,.009,rat?.039:.037,rat?0x764427:0xa77538,0xfffeef,.913);
        if(key==='rat'||key==='banded_palm_civet')m.curve([[-.054*d,.014,-.002,.002,dark],
          [-.014*d,.039,.008,.009,dark],[.035*d,.067,-.008,.001,dark]],6);
      });
      if(!m.coarse)for(let j=0;j<2;j++){
        lock(m,.146*d,-.028-j*.044,.081,.082*d,-.052-.026*j,-.083,.025,c,shade(c,1.166));
      }
      for(let j=-1;j<=1;j++)m.curve([[d*.043,-.071,snout-.034,.003,dark],
        [d*.136,-.038+.026*j,snout+.004,.002,rat?pearl:dark],
        [d*.236,-.079+.047*j,snout-.027,.0004,rat?pearl:dark]],5);
      m.curve([[0,-.079,snout-.001,.004,dark],[d*.028,-.09,snout-.022,.006,dark],
        [d*.054,-.084,snout-.046,.003,dark],[d*.071,-.069,snout-.069,.001,dark]],5);
    }
    m.ellipsoid(0,-.046,snout-.003,.04,.025,.026,candy?0xd5273b:rat?0xe98682:dark,11,6);
    if(!m.coarse)bead(m,-.012,-.037,snout+.017,.006,pearl);
    if(rat)for(const d of sides)m.ellipsoid(.013*d,-.104,snout-.017,.012,.023,.011,pearl,7,5);
  },wild?1.074:hound?1.115:dock?.923:rat?1.041:banded?.977:1,
    .054+.128*hit+(dock?-.174:fruit?.213:wild?-.135:0)*idle,.046*step+(hound&&!wild?.112:dock?-.08:0)*idle);
}
