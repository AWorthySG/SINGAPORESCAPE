import {joint,sides,dark,cream,gold,wood} from './forms.js';
import {blush,sculpture} from './finish.js';

import {contour} from '../creatures/contour.js';
import {vaneTip} from '../creatures/vanes.js';

const lime=0xbada39,amber=0xf85b19,pale=0xffebac;
function blossoms(m,chip,centre) {
  for(let j=-4;j<=4;j++){
    const a=j*.459;
    const h=chip?.129:.273+(j%2?.034:0);
    m.group(0,-.022,-.066,0,()=>{
      m.curve([[0,-.081,0,.029,0x9d2311],[0,-.142,.011,.06,0xdd3212],
        [0,-.192,.031,.045,amber],[0,-h-.019,.075,.002,0xff951d]],8);
      if(!m.coarse&&!chip)m.curve([[0,-.14,.069,.002,amber],[0,-.185,.077,.01,0xff9716],
        [0,-h,.087,.003,gold]],5);
    },chip?.679:1,0,a);
  }
  if(!chip)for(const d of sides){
    // Petiole and a folding sepal, with long stamens on the middle head.
    for(let i=0;i<(centre?4:2);i++){
      const w=.289-i*.044;
      vaneTip(m,[.047*d,.078,-.081],[d*w*.815,.099+.029*i,-.124],
        [d*w,.067+i*.081,-.218],[.041,.056,.026],i%2?0x498b27:0x6eb72a,0xdced5a);
    }
    if(centre)for(let i=0;i<2;i++){
      const x=d*(.128+.129*i),y=.362-.081*i;
      m.curve([[.039*d,.061,-.072,.023,0x9b450e],[.151*d,.204,-.182,.015,amber],
        [x,y,-.226,.007,gold]],6);
      m.ellipsoid(x,y,-.226,.031,.049,.023,gold,8,5);
    }
  }
  if(!chip)for(let j=-1;j<=1;j++)m.group(j*.066,.132,-.05,0,()=>{
    m.ellipsoid(0,.024,0,.048,.041,.092,j?0x649923:0x92c824,9,6);
  },1,-.286,.163*j);
}
function cheeks(m) {
  contour(m,[[-.182,0,.014,.014],[-.151,.134,-.074,.129],
    [-.067,.193,-.119,.17],[.037,.221,-.142,.165],[.132,.199,-.132,.14],
    [.194,.178,-.093,.108],[.232,.148,-.064,.08],[.286,.133,-.044,.084],
    [.31,.091,-.034,.053],[.32,0,.009,.009]],lime,{belly:pale,side:0xaecd27,n:20});
  for(let j=-1;j<=1;j++){
    vaneTip(m,[.047*j,.127,.111],[.062*j,.191,-.04],[.084*j,.169,-.18],
      [.032,.009,.022],0x86ae1a,lime);
  }
  for(const d of sides){
    m.ellipsoid(.069*d,.031,.253,.066,.053,.069,lime,12,8);
    m.ellipsoid(.071*d,.052,.314,.012,.018,.009,dark,8,5);
    m.group(.141*d,.076,.188,d*.644,()=>{
      m.curve([[-.044,-.014,0,.005,dark],[-.021,.012,0,.01,dark],
        [0,.019,0,.009,dark],[.021,.012,0,.01,dark],[.044,-.014,0,.005,dark]],7);
    });
    blush(m,.177*d,-.016,.169,.046,.733,0xff7e7d);
  }
}
function smile(m,p,open,chip) {
  const dip=-.048-.056*open;
  m.ellipsoid(0,dip,.179,.151,.064,.122,pale,14,7);
  m.ellipsoid(0,dip+.026,.223,.122,.019+.047*open,.101,0x481c29,14,7);
  if(open>.159)m.ellipsoid(0,dip+.006,.283,.074,.022,.05,0xe1585d,9,6);
  for(const d of sides){
    m.curve([[.052*d,-.029,.318,.01,dark],[.11*d,-.028,.276,.011,dark],
      [.131*d,-.019,.238,.009,dark],[.152*d,-.013,.206,.003,dark]],6);
    if(!chip)m.ellipsoid(d*.059,-.044,.316,.023,.032,.014,cream,10,6);
  }
}
export function bloomHead(m,p,bite,centre) {
  const face=chip=>sculpture(m,'hydra/bloom/flowers/'+centre+'/'+chip,q=>blossoms(q,chip,centre));
  sculpture(m,'hydra/bloom/smile',cheeks);
  if(centre){
    // Targets stay attached to the petals and jaws through the lunge.
    joint(m,p,1,0,-.036,.283,.105,chip=>smile(m,p,bite,chip));
    joint(m,p,2,.182,-.091,-.02,.087,face);
  }else{
    smile(m,p,bite,p.maim);
    face(p.spent);
  }
}
function plant(m,chip){
  m.ellipsoid(0,.157,0,.453,.186,.384,0x689126,15,8);
  for(let j=0;j<10;j++){
    const a=j*.6283+.016;
    m.group(0,0,0,a,()=>{
      const height=.31+.048*Math.sin(j*2.082);
      const c=j%2===0?wood:0xb26230;
      const stub=chip&&!(j%3);
      m.curve([[-.059,.195,.019,.092,c],[-.01,height,.193,.075,c],
        [.038,height-.046,.346,.062,0xd7823a],[.092,.142,.431,.061,c],[.113,.019,.529,.073,c]],9);
      m.ellipsoid(.113,.029,.529,.075,.03,.072,c,8,4);
      if(stub)return;
      m.curve([[.044,height-.073,.333,.054,wood],[-.071,.192,.424,.052,0xd78a49],
        [-.108,.073,.456,.047,c],[-.102,.018,.489,.061,wood]],8);
      for(let i=0;i<3;i++){
        const bend=(i-1)*.87;
        m.group(.02,height,.342,0,()=>{
          m.curve([[0,0,0,.019,0x397027],[0,.009,.067,.056,0x95bb1d],[0,-.051,.123,.002,lime]],8);
        },1,.28,bend);
      }
    });
  }
}
export function mangroveRoots(m,chip) {
  sculpture(m,'hydra/bloom/roots/'+chip,q=>plant(q,chip));
}
