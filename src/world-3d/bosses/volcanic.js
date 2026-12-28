// Volcanic stone has a dark crust, small bevels around each split, and
// returning light from within. The forge, furnace and carved rune guardians
// share limb proportions but have different joints, tools and materials.
import {finish,surface} from '../../preview-3d/surfaces.js';
import {sides,shade,cream,ice,gold,brass,slate,gem} from './forms.js';
import {crag} from '../creatures/masonry.js';
import {runeKnuckle} from './lapidary.js';

export function fist(m,p,s,d,chip){
  const {c,k}=p;
  const hot=s.rune?ice:s.effigy?gold:0xff5592,deep=shade(c,.59);
  crag(m,0,.002,-.029,.158,.145,.151,c,d*.316);
  m.group(0,.003,-.115,0,()=>surface(m,s.effigy?finish.metal:finish.stone,()=>{
    m.lathe([[-.062,.096,.096,deep],[-.046,.124,.124,c],[-.014,.14,.14,k],
      [0,.143,.143,hot],[.012,.14,.14,c],[.039,.13,.13,deep],[.044,.1,.1,deep]],12,true);
  }),1,1.57);
  if(chip){
    m.ellipsoid(.013*d,.013,.077,.104,.076,.054,deep,7,4);
    return;
  }
  for(let i=-1;i<=1;i++){
    const u=i*.081,y=.018-i*i*.013,z=.094-i*i*.013;
    const light=shade(c,1.08+.068*(i===0));
    m.group(u,y,z,.193*i,()=>{
      m.curve([[0,.067,-.043,.047,deep],[0,.044,.003,.061,light],[0,.011,.041,.054,c],
        [0,-.047,.037,.048,c],[0,-.072,-.021,.039,deep],[0,-.049,-.046,.019,deep]],8);
      if(!m.coarse){
        if(s.rune)runeKnuckle(m,c,k);
        else m.ellipsoid(0,.016,.086,.029,.019,.012,s.smith?shade(c,1.26):k,7,4);
        if(s.effigy)m.curve([[-.018,.046,.068,.006,brass],[0,.008,.099,.008,hot],[.006,-.024,.081,.003,hot]],5);
      }
    },1,0,d*.076);
  }
  m.curve([[-d*.065,0,0,.067,c],[-d*.123,-.017,.031,.054,c],
    [-d*.09,-.076,.084,.049,shade(c,1.172)],[-d*.036,-.073,.107,.027,c]],9);
  if(s.rune){
    for(const i of sides) m.curve([[.088*i,.116,-.024,.01,k],
      [.068*i,.114,.029,.014,ice],[0,.121,.069,.007,ice]],6);
    m.ellipsoid(0,.123,.013,.035,.017,.035,cream,8,5);
  }
}

export function sabaton(m,p,s,d,chip){
  const {c,k}=p,low=shade(c,.52),top=shade(c,1.129);
  const trim=s.effigy?gold:s.iron?slate:s.smith?k:s.rune?ice:top;
  m.lathe([[-.091,0,0,low,.046],[-.088,.116,.157,low,.049],[-.071,.138,.169,low,.053],
    [-.044,.146,.174,s.effigy?gold:top,.054],[.016,.136,.165,c,.051],[.057,.124,.14,c,.032],
    [.097,.106,.103,top,.004],[.144,.094,.086,c],[.15,0,0,c]],14,true,true);
  if(chip)return;
  for(let j=-1;j<=1;j++){
    m.group(j*.076,-.024,.169-.019*j*j,j*.179,()=>{
      m.lathe([[-.058,0,0,low],[-.051,.046,.057,low],[-.024,.055,.076,c],
        [.012,.051,.069,top,.005],[.052,.044,.05,c,-.017],[.076,0,0,c,-.034]],9,true);
    });
  }
  if(!s.molten)m.group(0,.071,.023,0,()=>surface(m,s.rune||s.smith?finish.stone:finish.metal,()=>{
    m.lathe([[-.022,.117,.132,c],[-.015,.127,.141,trim],[.009,.123,.131,trim],
      [.022,.114,.128,c],[.031,.104,.114,low]],13,true);
    if(s.iron||s.effigy)gem(m,0,.001,.134,.034,k);
  }));
  if(!m.coarse)m.curve([[.085*d,.115,.067,.01,low],[.119*d,.031,.081,.015,trim],
    [.133*d,-.014,.078,.007,trim],[.086*d,-.049,.164,.001,low]],6);
}
export function helm(m,p,s){
  const {c,k}=p,low=shade(c,.629);
  surface(m,s.iron?finish.metal:finish.stone,()=>{
    m.lathe([[-.151,0,0,low,.028],[-.144,.119,.115,low,.024],
      [-.088,.198,.154,c,.012,.019],[-.018,.227,.177,c,.005,.021],
      [.05,.229,.188,c,-.002,.012],[.099,.202,.17,shade(c,1.121),-.022],
      [.136,.154,.128,c,-.027],[.164,.081,.076,c,-.022],[.173,0,0,c]],18,true,true);
    for(const d of sides){
      m.curve([[.122*d,.094,.094,.024,c],[.187*d,.037,.089,.059,c],
        [.176*d,-.064,.112,.044,c],[.109*d,-.126,.114,.013,low]],9);
      if(!m.coarse){
        m.curve([[d*.013,.069,.158,.007,low],[d*.092,.068,.156,.011,k],
          [d*.188,.102,.064,.008,k],[d*.202,.069,-.064,.002,low]],6);
      }
    }
  });
}
