import { courses, facing, mix, windowLight } from '../../preview-3d/carpentry.js';
import { pitched } from '../../preview-3d/roofing.js';
import { base, lantern, panes, pillar, stairs, sides, cream, white, brass, gold, ink, slate,
  wood, teak, steel, sea, red, glass, stone, navy, brick, clay } from '../ports/masonry.js';
import { rail, basket } from '../ports/trade.js';
import { letters } from './letters.js';

const teal=0x1f7b78, pine=0xa46136;

// Wind and gravity give the laundry an actual side profile. Both faces
// follow the pole all the way back to its socket in the window.
function laundry(m,x,y,c) {
  m.rod(x,y,.892,x+.042,y,1.356,.014,steel,5);
  for(let i=0;i<4;i++){
    const z=1.009+i*.079,v=Math.cos(i*1.43)*.018;
    m.quad([x+.027,y+.012,z],[x+.03,y+.009,z+.081],
      [x+.103-v,y-.254,z+.097],[x+.079+v,y-.261,z],i%2?c:mix(c,cream,.12));
  }
  for(const z of [1.059,1.284])m.box(x+.026,y+.012,z,.033,.056,.021,0xffcd51);
}
function compressor(m,x,y){
  m.box(x,y,.975,.268,.157,.141,0xe9ded1);
  m.group(x-.034,y,1.052,0,()=>m.frustum(0,0,0,.061,.059,.012,0x53616b,10),1,1.571);
  for(let i=-2;i<=2;i++)facing(m,x-.034,y+i*.02,1.062,.096,.008,0xc3cbc3);
  m.box(x+.079,y,1.054,.024,.102,.016,0xc19260);
}

export function flats(m) {
  const lod=m.coarse===2;
  base(m,3.957,2.022,stone);
  // An open void deck below the first occupied floor.
  m.box(0,.418,-.19,2.962,.501,.654,teal);
  for(const s of sides){
    m.group(0,0,0,s===1?0:Math.PI,()=>{
      for(let j=-2;j<=2;j++)pillar(m,.835*j,.699,.161,.556,.073,cream,teal,false);
      m.box(0,.438,.394,.716,.533,.524,0x317980);
      windowLight(m,0,.417,.667,.541,.438,0x4c9798);
      courses(m,0,.718,[[.582,1.208,.798,.147,teal],[.63,1.284,.839,.162,white],
        [.681,1.189,.796,.142,teal]],2);
    });
  }
  for(let i=0;i<5;i++){
    const y=.708+i*.68,c=i%2?0xffe3b2:cream;
    m.box(0,y+.337,0,3.625,.68,1.641,c);
    m.box(0,y,0,3.784,.063,1.785,i<2?teal:0xd97952);
    for(const d of sides){
      m.group(0,y,0,d<0?Math.PI:0,()=>{
        for(let k=0;k<7;k++){
          if(k===3)continue;
          const x=(k-3)*.497;
          const tint=(k+i)%5===1?0xf1ae56:(k+i)%3?glass:0x427699;
          facing(m,x,.339,.828,.446,.457,0x435670);
          windowLight(m,x,.347,.839,.389,.372,tint,!lod&&!!(k%2));
          if(lod)continue;
          m.box(x,.335,.852,.024,.399,.021,white);
          facing(m,x,.427,.862,.406,.021,cream);
          m.box(x,.107,.866,.451,.048,.134,white);
          if((i*3+k)%8===1)laundry(m,x,.196,[clay,0x437bab,0xffc544,0x72b385][i%4]);
          else if((i+k)%4===0)compressor(m,x,.079);
        }
        m.box(0,.378,.842,.521,.471,.194,teal);
        windowLight(m,0,.41,.946,.419,.272,0x39718d);
        if(!lod) {
          m.box(0,.248,.956,.478,.067,.141,white);
          for(let j=-2;j<=2;j++)m.box(j*.087,.375,.978,.018,.17,.026,cream);
          m.box(0,.478,.973,.461,.029,.053,cream);
        }
      });
      m.group(d*1.811,y,0,d*1.571,()=>{
        windowLight(m,.151,.361,.011,.746,.372,0x6388a5,false);
        if(!lod){
          for(let j=-1;j<=1;j++)m.box(.151+j*.212,.356,.031,.019,.376,.033,white);
          m.box(.151,.158,.061,.798,.046,.15,teal);
        }
      });
    }
  }
  for(const s of sides){
    m.box(s*1.83,2.389,-.563,.177,3.463,.329,0xe08657);
    m.box(s*.289,2.414,.884,.074,3.446,.148,cream);
    if(!lod){
      m.rod(s*1.795,.222,.833,s*1.795,4.141,.833,.036,steel,6);
      m.rod(s*1.795,.222,-.846,s*1.795,4.141,-.846,.036,steel,6);
    }
    m.group(1.923*s,0,-.559,Math.PI*.5*s,()=>{
      facing(m,0,3.412,.009,.299,.237,teal);
      letters(m,0,3.41,.014,.274,.178,'85',white);
    });
  }
  courses(m,0,0,[[4.08,3.806,1.844,.087,slate],[4.141,3.926,1.984,.097,white],
    [4.23,3.879,1.932,.09,0xc6bcbb]],2);
  m.box(0,4.361,0,.854,.279,.751,teal);
  m.box(0,4.507,0,.946,.065,.792,white);
  if(!lod)for(let i=-2;i<=2;i++)facing(m,i*.121,4.351,.382,.085,.129,navy);
  for(const s of sides){
    m.box(0,4.249,s*.87,3.723,.092,.069,cream);
    m.box(s*1.838,4.246,0,.066,.087,1.76,cream);
    m.group(s*1.226,4.23,0,0,()=>{
      m.lathe([[0,.288,.302,steel],[.057,.287,.305,cream],[.087,.256,.274,white],
        [.35,.256,.274,teal],[.373,.292,.307,teal],[.424,.274,.283,steel],[.457,0,0]],12,true);
      if(!lod)m.curve([[-s*.477,0,0,.034,steel],[-s*.443,.271,0,.032],[-s*.248,.293,0,.031]],5);
    });
  }
}

function cooker(m,x,y,z,r){
  m.group(x,y,z,0,()=>{
    m.lathe([[0,.74,.74,ink],[.13,.93,.93,steel],[.843,.97,.97,0xcbd8d7],[.967,1,1,slate],
      [1.06,.958,.958,0xe3e6d8],[1.326,.397,.397,steel],[1.362,0,0]],9,true);
    m.frustum(0,1.438,0,.143,.206,.181,ink,7);
    for(const s of sides)m.box(s*1.047,.802,0,.356,.104,.371,ink);
  },r);
}

export function hall(m,market) {
  const lod=m.coarse===2,accent=market?teal:brick;
  base(m,4,2.984,stone);
  for(const side of sides)m.group(0,0,0,side===1?0:Math.PI,()=>{
    for(let i=-1;i<=1;i++){
      const x=1.107*i,tone=[teal,0xc67538,brick][i+1];
      const hue=market?[0x729a32,0xe05427,0xffbd39][i+1]:tone;
      pillar(m,1.737,.981*i,.154,1.544,.071,white,accent);
      courses(m,x,.794,[[.151,.978,.729,.039,teak],[.264,1.047,.773,.063,tone],
        [.772,1.069,.79,.074,steel],[.817,1.096,.844,.079,cream],[.869,1.077,.836,.072,cream]],1);
      if(!lod)for(let j=-2;j<=2;j++)facing(m,x+.174*j,.495,1.195,.146,.367,mix(tone,teak,.16));
      if(market){
        for(const j of [-1,1])basket(m,x+j*.246,.874,.836,.204,j<0?hue:i?0xeb773d:0x80ae3c,lod);
      } else {
        cooker(m,x-.217,.874,.794,.192);
        for(let j=0;j<3;j++)m.frustum(x+.228,.936+j*.037,.824,.077,.15,.131,white,9);
      }
      if(!lod){
        m.box(x,1.356,.401,.902,.116,.104,tone);
        for(let j=-1;j<=1;j++)facing(m,x+j*.241,1.356,.459,.163,.05,j===0?gold:cream);
        m.rod(x-.426,.791,.382,x-.426,1.628,.382,.019,steel,5);
        m.rod(x+.426,.791,.382,x+.426,1.628,.382,.019,steel,5);
      }
    }
    m.box(0,1.64,1.247,3.984,.128,.195,accent);
    m.block(0,1.482,1.377,2.08,.341,.13,teak,.042);
    facing(m,0,1.483,1.448,1.978,.272,teal);
    if(!lod){
      letters(m,0,1.483,1.459,1.817,.196,market?'WET MARKET':'HAWKER CENTRE',cream);
      for(const d of sides){
        lantern(m,d*1.329,1.394,1.264,.107,market?gold:red);
        m.rod(1.688*d,1.038,1.017,1.278*d,1.637,1.184,.044,accent,6);
      }
    }
  });
  // Open louvres above the cooking line, with a separate rain hood.
  pitched(m,1.728,4.126,3.099,.493,market?0x398978:0xd75a36,market?0x1c5057:brick,.279,lod);
  courses(m,0,0,[[2.106,2.394,.496,.057,navy],[2.37,2.413,.49,.054,steel]],1);
  for(const d of sides)for(let i=0;i<3;i++)m.box(0,2.22+i*.06,d*.251,2.331,.022,.047,cream);
  pitched(m,2.396,2.694,.647,.123,market?sea:clay,accent,.119,lod);
}

export function stilt(m) {
  const lod=m.coarse===2;
  // Weathered piles bear the veranda. Keep the stair landing open to players.
  for(const s of sides){
    for(const k of sides){
      m.frustum(s*1.019,.437,k*.912,.114,.092,.891,teak,8);
      m.frustum(s*1.019,.124,k*.912,.143,.126,.239,stone,8);
      m.rod(s*1.018,.298,k*.908,s*.559,.819,k*.908,.049,pine,6);
      m.rod(s*1.018,.271,k*.908,s*1.018,.804,k*.257,.042,pine,6);
    }
    m.box(s*.981,.795,0,.112,.146,2.631,teak);
    m.box(0,.807,s*.98,2.66,.121,.093,teak);
  }
  m.box(0,.907,0,2.701,.112,2.617,wood);
  if(!lod)for(let i=0;i<5;i++)m.box(0,.964,.671+i*.138,2.638,.013,.118,i%2?pine:0xb77441);
  m.box(0,1.599,-.281,2.393,1.351,1.87,0xba733d);
  for(const s of sides){
    m.group(0,0,0,s===1?0:Math.PI,()=>{
      const z=s===1?.667:1.227;
      for(let j=-3;j<=3;j++)m.box(0,1.586+.163*j,z,2.389,.148,.038,j%2?pine:0xb26937);
      for(const k of sides) {
        panes(m,k*.752,1.659,z+.037,.463,.559,teal,cream,lod);
        if(!lod)for(const a of sides){
          m.group(k*.753+a*.259,1.659,z+.042,a*.376,()=>{
            m.box(a*.086,0,0,.191,.594,.029,teal);
            for(let j=-2;j<=2;j++)facing(m,a*.086,j*.096,.019,.142,.046,0x328c7c);
          });
        }
      }
    });
    m.group(s*1.196,0,-.286,s*1.571,()=>{
      if(!lod)for(let j=-4;j<=4;j++)m.box(0,1.597+j*.141,.008,1.854,.126,.036,j%2?pine:0xb26937);
      for(const a of sides)panes(m,a*.397,1.653,.044,.473,.526,teal,cream,lod);
    });
    pillar(m,s*1.164,1.159,.953,1.227,.058,teak,pine);
    m.curve([[s*1.165,1.636,1.166,.04,teak],[s*1.117,1.859,1.166,.045],
      [s*.954,2.013,1.166,.039],[s*.653,2.077,1.166,.036]],6);
    m.rod(s*.476,.922,1.141,s*.481,.22,1.904,.041,teak,6);
    m.rod(s*.476,1.312,1.141,s*.481,.51,1.945,.033,teal,6);
    m.rod(s*.48,.013,1.911,s*.48,.541,1.911,.029,teak,6);
  }
  rail(m,0,.947,1.197,2.437,cream,teal,true,lod);
  m.box(0,1.497,.698,.622,1.103,.101,teak);
  windowLight(m,0,1.748,.762,.496,.363,glass);
  m.frustum(.192,1.447,.786,.028,.026,.098,gold,7);
  m.box(0,.046,1.922,.951,.093,.193,teak);
  for(let i=0;i<5;i++)m.box(0,.875-i*.19,1.317+i*.149,.961,.079,.218,pine);
  pitched(m,2.204,2.845,2.771,.591,0xb85432,teak,.281,lod,.033);
}

export function pavilion(m) {
  const lod=m.coarse===2;
  base(m,2.828,2.672,stone);
  courses(m,0,0,[[.148,2.539,2.451,.244,teak],[.251,2.511,2.434,.239,0xb07743]],2);
  for(let i=0;i<2;i++){
    const y=.219+i*1.167,r=1.03-i*.361,w=2*r+.805;
    for(const a of sides)for(const b of sides){
      pillar(m,a*r,b*r,y,1.094,i?.076:.09,brick,gold);
      if(!lod)m.curve([[a*r,y+.629,b*r,.036,teal],[a*r,y+.816,b*(r-.052),.051],
        [a*r,y+.924,b*(r-.234),.042],[a*r,y+.969,b*(r-.476),.038]],6);
    }
    for(let j=0;j<4;j++)m.group(0,y,0,j*Math.PI*.5,()=>{
      m.box(0,.987,r,2*r+.358,.156,.117,teal);
      m.box(0,.93,r+.067,2*r+.285,.021,.025,gold);
      rail(m,0,i?.261:.038,r,2*r,brick,teal,!i&&!j,lod);
      if(!lod)lantern(m,r,.879,r+.033,.091,red);
      m.curve([[r,1.126,r,.049,gold],[r+.237,1.151,r+.237,.047],
        [r+.404,1.267,r+.404,.042],[r+.489,1.392,r+.477,.015]],6);
    });
    pitched(m,y+1.096,w,w,i?.563:.427,0x288d89,0x194e61,.874,lod,.193);
  }
  m.group(0,3.016,0,0,()=>m.lathe([[0,.182,.182,teal],[.06,.157,.157,brass],
    [.123,.101,.101,gold],[.203,.082,.082,gold],[.292,.045,.045,brass],[.394,0,0]],10,true));
}

export function lighthouse(m) {
  const lod=m.coarse===2;
  m.lathe([[0,.647,.647,stone],[.129,.682,.682,stone],[.211,.612,.612,white],
    [.318,.573,.573,cream],[1.107,.494,.494,0xd5372e],[1.704,.429,.429,cream],
    [2.346,.349,.349,ink],[2.421,.476,.476,steel],[2.516,.569,.569,ink],
    [2.571,.558,.558,gold],[2.594,.341,.341,gold],[3.098,.34,.34,ink],
    [3.157,.494,.494,brick],[3.213,.479,.479,clay],[3.381,.361,.361,clay],
    [3.498,.164,.164,brass],[3.563,.068,.068,gold],[3.696,0,0]],18,true);
  for(let i=0;i<12;i++)m.group(0,0,0,.523599*i,()=>{
    m.rod(0,2.573,.344,0,3.126,.344,.023,ink,5);
    m.rod(0,2.564,.524,0,2.78,.524,.012,ink,5);
    m.rod(0,2.78,.524,.262,2.78,.454,.014,slate,6);
    if(i%3===0) {
      m.box(0,1.978,.401,.153,.297,.053,navy);
      windowLight(m,0,1.986,.432,.105,.218,glass,!lod);
      m.box(0,1.817,.414,.198,.043,.098,stone);
    }
  });
  if(!lod)m.group(0,0,0,0,()=>{
    for(let i=0;i<4;i++)m.frustum(0,2.673+i*.114,0,.351,.345,.056,0xffed9e,16);
  });
  m.box(0,.563,.548,.371,.718,.103,teak);
  windowLight(m,0,.762,.603,.283,.173,glass);
  stairs(m,0,.579,.401,.207,stone,2,.081);
}
