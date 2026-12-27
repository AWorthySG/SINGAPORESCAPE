import { courses, facing } from '../../preview-3d/carpentry.js';
import { surface, finish as F } from '../../preview-3d/surfaces.js';
import { sides, cream, gold, brass, teak, wood, white, navy, slate, steel, ink,
  pillar, archWindow, lantern, rosette, blossom } from '../ports/masonry.js';
import { letters } from './letters.js';

export function vault(m) {
  const lod=m.coarse===2;
  courses(m,0,0,[[.011,1.013,.667,.161,teak],[.083,1.098,.762,.131,brass],
    [.152,1.043,.702,.125,0x176358],[.714,1.068,.749,.122,teak],[.793,1.126,.815,.143,gold],
    [.834,1.181,.862,.159,cream],[.895,1.141,.84,.169,cream]]);
  for(const d of sides){
    pillar(m,d*.394,-.201,.895,.381,.039,wood,brass);
    pillar(m,d*.389,.385,.141,.649,.034,brass,gold);
    m.group(0,.446,0,d>0?0:Math.PI,()=>{
      m.block(0,0,.379,.647,.391,.056,0x104c46,.019);
      for(let i=-1;i<=1;i++)facing(m,i*.197,0,.412,.174,.336,0x267664);
      m.group(0,0,.421,0,()=>{
        m.frustum(0,0,0,.133,.131,.073,brass,14);
        m.frustum(0,.039,0,.105,.103,.021,gold,14);
      },1,Math.PI/2);
      m.box(0,-.018,.474,.019,.078,.018,ink);
      m.ellipsoid(0,.006,.476,.031,.033,.011,ink,7,4);
    });
  }
  courses(m,0,-.205,[[1.171,1.086,.214,.063,brass],[1.211,1.168,.231,.068,gold],
    [1.257,1.103,.193,.041,navy],[1.456,1.086,.188,.047,brass],[1.513,1.156,.218,.06,gold]],2);
  letters(m,0,1.354,-.095,.708,.145,'BANK',cream);
  if(lod)return;
  for(const d of sides){
    m.rod(.399*d,1.26,-.091,.399*d,1.446,-.091,.014,gold,6);
    m.rod(.512*d,.839,.334,.516*d,.839,-.349,.011,brass,5);
  }
  for(let j=0;j<3;j++)for(let i=0;i<j+2;i++){
    m.frustum(.334-j*.119,.911+i*.039,.193+.055*(j%2),.067,.064,.037,gold,11);
  }
  m.group(-.248,.916,.109,-.173,()=>{
    m.block(0,0,0,.354,.051,.271,teak,.019);
    m.box(0,.036,0,.319,.039,.244,cream);
    m.box(0,.059,0,.017,.009,.249,brass);
    for(let j=-2;j<=2;j++)m.box(-.073,.058,.041*j,.084,.011,.009,steel);
  });
}

// Kopi in a green-rimmed cup, with saucer, spoon and a kaya toast sandwich.
export function table(m) {
  m.lathe([[0,0,0,slate],[0,.274,.274,slate],[.048,.282,.282,teak],[.099,.166,.166,0x416270],
    [.486,.101,.101,steel],[.529,.236,.236,teak],[.561,.496,.496,0x237969],
    [.621,.496,.496,white],[.646,.473,.473,cream],[.646,0,0]],16,true);
  m.group(-.176,.649,.027,.269,()=>{
    surface(m,F.glaze,()=>{
      m.lathe([[0,.074,.074,0x297065],[.022,.179,.179,white],[.041,.172,.172,cream],[.028,0,0]],14,true);
      m.lathe([[.029,.068,.068,cream],[.049,.088,.088,white],[.183,.106,.106,0x307e67],
        [.198,.108,.108,white],[.21,.107,.107,cream],[.21,.093,.093,cream],[.183,.093,.093,0x43211a],[.183,0,0]],16,true);
    });
    m.curve([[-.088,.167,0,.017,white],[-.145,.159,0,.019],[-.158,.111,0,.016],
      [-.133,.072,0,.016],[-.078,.079,0,.017]],6);
    m.rod(.056,.172,.014,.148,.251,.026,.009,steel,6);
  });
  m.group(.192,.65,-.033,-.416,()=>{
    m.frustum(0,.018,0,.159,.184,.031,white,16);
    for(let i=0;i<2;i++)m.group(0,.037+i*.074,0,.188*i,()=>{
      m.block(0,.026,0,.239,.051,.169,0xb66328,.015);
      m.box(0,.054,0,.225,.013,.158,i?0xffcd72:0x929838);
    });
  });
}

export function shrine(m) {
  m.lathe([[0,.616,.616,slate],[.079,.632,.632,cream],[.142,.577,.577,brass],
    [.182,.544,.544,white],[.228,.484,.484,slate],[.32,.443,.443,cream],[.334,0,0]],12);
  courses(m,0,-.066,[[.284,.859,.464,.131,slate],[1.237,.846,.374,.115,0x1e6f74],
    [1.454,.669,.334,.152,navy],[1.657,.387,.278,.129,brass],[1.728,.11,.105,.046,gold]],3);
  for(const d of sides){
    m.group(0,0,-.065,d<0?Math.PI:0,()=>{
      archWindow(m,0,.39,.206,.773,1.255,0x206769,cream,true,m.coarse===2);
      m.block(0,1.026,.313,.116,.832,.073,gold,.029);
      m.block(0,1.182,.316,.526,.116,.071,gold,.029);
      m.ellipsoid(0,1.181,.362,.047,.047,.018,cream,7,5);
    });
    pillar(m,.437*d,.106,.272,.986,.057,cream,brass);
    if(m.coarse===2)continue;
    m.curve([[d*.43,1.211,.226,.026,gold],[d*.39,1.424,.216,.027],
      [d*.218,1.598,.201,.029],[0,1.728,.144,.021]]);
    rosette(m,.338*d,.222,.341,.151,0x408447,6,.725);
    blossom(m,.338*d,.341,.397,.058,d>0?0xff9964:cream);
    lantern(m,.458*d,.862,.194,.068,0xffbb52);
  }
}
