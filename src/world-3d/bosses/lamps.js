import {scroll} from './brush.js';
import {joint,bead,loop,gem,rosette,spike,shade,sides,slate,red,gold,brass,pearl,cream,wood,ice,gleam,pink} from './forms.js';
import {gaze,blush,coronet,frown,ink,sculpture,tau,tuft} from './finish.js';
import {billow} from './gales.js';
import {grin} from './phantoms.js';

const fire=0xff9126,oil=0x191b30;
export function lantern(m,lit=true){
  m.lathe([[-.102,.072,.072,brass],[-.087,.09,.088,red],[-.068,.084,.082,lit?fire:wood],[-.014,.094,.094,lit?gold:slate],
    [.05,.089,.089,lit?0xffb841:wood],[.078,.086,.086,red],[.091,.099,.096,gold],[.131,.037,.036,brass],[.144,0,0]],12,true);
  loop(m,0,.147,0,.039,.039,.008,brass,11);
  for(let i=0;i<6;i++)m.group(0,0,0,tau*i/6,()=>{
    m.curve([[0,-.089,.076,.008,brass],[0,0,.096,.008,brass],[0,.084,.081,.008,brass]],5);
  });
  if(lit)m.ellipsoid(0,0,.079,.023,.054,.017,cream,10,6);
  m.frustum(0,-.139,0,.022,.012,.083,red,7);
  bead(m,0,-.114,0,.019,gold);
}
function headdress(m,p,chip){
  const {c,k}=p;
  m.ellipsoid(0,.127,-.039,.298,.244,.204,0x261944,14,9);
  if(chip)return;
  m.group(0,.186,0,0,()=>{
    m.lathe([[0,.306,.209,brass],[.023,.341,.224,gold],[.046,.328,.219,red],[.136,.299,.207,red],
      [.22,.239,.157,0xdc351c],[.251,.177,.126,gold],[.276,0,0]],17,true);
    for(let j=-2;j<=2;j++)m.group(0,0,0,j*.511,()=>{
      gem(m,0,.123,.207,.047,gold);
      bead(m,0,.199,.168,.017,cream);
    });
    m.ellipsoid(0,.259,0,.079,.057,.076,red,10,7);
    bead(m,0,.313,0,.038,gold);
    for(const d of sides){
      for(let j=0;j<4;j++)bead(m,(.286+.013*Math.sin(j))*d,-.054*j,.084,.023,gold);
      m.frustum(.286*d,-.212,.084,.037,.019,.142,red,8);
    }
  },1,.101,.194);
}
function lampSpirit(m,p){
  const {c,k,drive,beat,step,prep}=p;
  for(let j=-2;j<=2;j++){
    const h=.41+.038*beat+.047*j*j;
    billow(m,j*.157,h,-.019,.142,j%2?k:0x44b7ec,j*.414+beat*.141);
    if(j%2===0)billow(m,j*.131,h-.091,.126,.119,k,-j*.573);
  }
  for(const d of sides)for(let i=0;i<3;i++){
    scroll(m,d*(.059+.098*i),.339+.039*beat-.015*i,.209-.051*i,d,.827,0x1f66a1,ice,d*(.067+.172*i));
  }
  m.group(0,.61+.031*beat,.097*drive,.176*step,()=>{
    joint(m,p,0,-.149,.27,.048,.154,chip=>sculpture(m,p.key+'/veil/'+c+'/'+chip,q=>headdress(q,p,chip)));
    m.ellipsoid(0,.064,.073,.206,.162,.16,c,14,8);
    for(const d of sides){
      gaze(m,.073*d,.068,.226,.034,1.37,ink,.359);
      blush(m,.118*d,.02,.191,.031);
      const x=d*(.368-.136*drive),y=.076+.041*d*beat+.091*prep,z=.126+.297*drive;
      m.curve([[d*.128,.111,.041,.03,brass],[d*.256,.124,.082,.024,red],[x,y,z,.017,gold]],7);
      m.group(x,y,z,-d*.141,()=>{
        joint(m,p,d<0?1:2,0,-.179,0,.119,chip=>{
          m.group(0,-.173,0,0,()=>lantern(m,!chip));
          if(!chip)for(let i=0;i<3;i++)bead(m,0,-.314-i*.041,0,.02,gold);
        });
      },1,-.684*drive,.187*d*beat);
    }
    frown(m,0,.017,.221,.039);
  },1,.211*drive);
}
function lamp(m,chip) {
  m.frustum(0,.021,0,.126,.046,.041,brass,11);
  m.ellipsoid(0,.097,0,.156,.061,.079,gold,14,8);
  m.frustum(0,.134,0,.106,.099,.031,brass,13);
  m.ellipsoid(0,.158,0,.098,.033,.065,gold,12,7);
  bead(m,0,.194,0,.026,brass);
  loop(m,.149,.111,0,.067,.056,.018,gold,12);
  if(!chip)m.curve([[-.089,.074,0,.059,brass],[-.187,.111,0,.04,gold],[-.224,.164,0,.025,gold],[-.27,.169,0,.023,gold]],8);
}
function trail(m,p,s,chip){
  const {c,k,drive,beat}=p;
  if(!s.oil){
    m.group(.009,.013,.146,0,()=>lamp(m,chip));
    if(chip)return;
    m.curve([[-.25,.176,.14,.018,pink],[-.243+.067*beat,.253,.113,.061,k],[-.029,.291,.1,.121,c],
      [.087,.373,.052,.109,k],[0,.493,.072,.183,c]],11);
    for(let i=0;i<3;i++)billow(m,.119*i-.153,.294+.067*i,.098,.082,c,beat+i);
  }else{
    for(const d of sides){
      const z=.127*d*p.step;
      m.curve([[.079*d,.44,0,.101,oil],[d*.134,.263,z,.074,c],[.176*d,.063,z,.045,oil]],9);
      m.ellipsoid(d*.167,.052,z+.067,.077,.052,.137,c,10,7);
    }
    if(!chip)for(let i=0;i<4;i++) {
      const y=.283+.086*i,x=-.119*i;
      m.curve([[0,y,0,.076,oil],[x-.156,y-.076,-.13,.053,c],[x-.171,y-.108,-.311,.04,oil],
        [x-.249+.069*beat,y+.016,-.413,.014,c]],8);
      bead(m,x-.249+.069*beat,y+.016,-.413,.034,c);
    }
  }
}
function throne(m,chip){
  const bone=0xeac898;
  m.ellipsoid(0,.096,-.077,.327,.393,.113,ink,13,8);
  m.block(0,-.219,-.057,.547,.179,.334,0x66183e,.049);
  for(const d of sides){
    m.curve([[.28*d,-.377,.177,.031,bone],[.312*d,-.13,.113,.04,pearl],[.34*d,.116,-.107,.037,bone],
      [.183*d,.437,-.157,.029,cream],[.026*d,.481,-.118,.016,bone]],8);
    for(let j=0;j<4;j++) {
      const y=-.147+.144*j;
      if(chip&&d<0)continue;
      const x=.334-.016*j;
      bead(m,d*x,y,j===0?.167:-.12,.041,bone);
      m.rod(d*x,y,-.115,d*(x+.086),y+.068,-.149,.019,pearl,6);
      bead(m,d*(x+.086),y+.068,-.149,.032,bone);
    }
    m.rod(d*.332,-.148,.151,d*.292,-.137,-.091,.042,bone,7);
  }
}
function costume(m,p,s,chip){
  const {c,k}=p;
  if(s.bone) {
    throne(m,chip);
    for(const d of sides)for(let i=0;i<4;i++){
      const x=(.127+.028*i)*d;
      m.curve([[.101*d,.339,.129,.069,oil],[x,.173,.172-.047*i,.071,0x441e33],
        [x+.089*d,.058,.205-.033*i,.057,0x31142e],[x,-.077,.214-.051*i,.031,0x622247],
        [x+.087*d,-.251,.28-.058*i,.006,0x941f32]],7);
    }
    m.lathe([[-.369,.286,.14,0x711241,.212],[-.337,.263,.147,gold,.211],[-.309,.243,.136,0x911848,.206],
      [-.172,.224,.159,0x781346,.173],[-.111,.131,.107,0x9c1a43,.117],[.043,.149,.106,0x932357,.081]],13,true);
    for(const d of sides){
      if(!chip)m.sweep([[0,-.03,.204,.014,gold],[.101*d,-.144,.301,.013,brass],[.117*d,-.322,.357,.011,gold]],6);
    }
    return;
  }
  m.ellipsoid(0,-.023,0,.171,.197,.119,c,13,7);
  for(const d of sides){
    m.ellipsoid(.126*d,.039,.029,.105,.093,.116,c,11,8);
    m.ellipsoid(.171*d,.116,-.014,.114,.099,.101,c,11,7);
  }
  m.frustum(0,-.103,0,.159,.157,.053,s.oil?oil:red,11);
  if(chip)return;
  if(s.oil)for(let j=-3;j<=3;j++)m.group(0,0,0,j*.481,()=>{
    m.ellipsoid(0,.141,.151,.084,.058,.074,cream,10,6);
    tuft(m,0,.146,.183,.693,1,pearl,cream,-.475);
  },1,.121);
  for(const d of sides){
    m.curve([[0,.039,.162,.021,gold],[.093*d,.056,.167,.023,gold],[.199*d,.119,.031,.024,brass]],7);
    gem(m,.166*d,.096,.124,.046,s.oil?0x57d592:red);
  }
  gem(m,0,.035,.164,.066,s.oil?0x41da93:red);
}
function visage(m,p,s){
  const {c,k}=p;
  const skin=s.bone?0xbd7459:c;
  m.ellipsoid(0,0,0,.197,.149,.169,skin,14,9);
  if(s.bone){
    m.ellipsoid(0,.055,-.046,.236,.171,.179,ink,14,8);
    for(const d of sides){
      for(let i=0;i<4;i++){
        const x=.176+.023*i;
        m.curve([[.044*d,.163,0,.048,ink],[x*d,.083,.116-.051*i,.057,k],
          [(.031+x)*d,-.048,.089-.066*i,.041,ink],[x*d,-.297+.016*i,.033-.037*i,.038,k],
          [d*(x+.084),-.426+i*.029,.107-.031*i,.007,ink]],8);
      }
      for(let i=0;i<2;i++)m.curve([[.059*d+i*.078*d,.157,.069,.031,brass],
        [.033*d+.102*i*d,.247,.06,.021,cream],[.086*d+.119*i*d,.366-.049*i,.026,.002,gold]],7);
    }
    gem(m,0,.184,.14,.047,red);
  }else if(!s.oil){
    m.curve([[0,.087,-.061,.04,k],[0,.232,-.126,.089,k],[-.16,.277,-.141,.098,k],
      [-.292,.219,-.127,.072,k],[-.437,.231,-.096,.001,c]],9);
    m.frustum(0,.132,-.029,.102,.091,.059,gold,12);
    for(const d of sides){
      m.sweep([[.128*d,.044,.02,.061,c],[.21*d,.029,.018,.067,c],[.283*d,.142,.006,.001,c]],8);
      loop(m,.212*d,-.044,.052,.047,.048,.012,gold,11);
      m.curve([[0,-.049,.161,.021,k],[.056*d,-.046,.173,.027,k],[.117*d,-.093,.151,.019,k],
        [.159*d,-.072,.136,.004,k]],7);
    }
    m.sweep([[0,-.067,.112,.069,k],[0,-.139,.119,.045,k],[.049,-.201,.071,.003,k]],7);
  }else{
    for(let j=0;j<4;j++){
      m.curve([[0,.086,0,.064,oil],[-.103,.134-.031*j,-.077,.057,oil],
        [-.204,.117-.061*j,-.094,.036,c],[-.311,.213-j*.068,-.063,.006,oil]],7);
      bead(m,-.311,.213-j*.068,-.063,.028,c);
    }
    m.group(0,.127,.011,0,()=>coronet(m,.132,0x1bc580));
    m.curve([[-.057,-.057,.162,.004,pearl],[.057,-.074,.157,.009,cream],[.136,-.029,.129,.003,cream]],6);
  }
  for(const d of sides)gaze(m,.074*d,.019,.153,.038,1.32,s.bone?red:s.oil?gold:ink,.347);
}
export function spirit(m,p){
  const {key,c,k,beat,step,prep,drive}=p;
  if(key==='punggol_lantern_spirit')return lampSpirit(m,p);
  const s={oil:key==='orang_minyak',bone:key==='jenglot_sovereign'};
  const y=(s.bone?.414:s.oil?.512:.629)+.037*beat-.064*prep;
  if(!s.bone)joint(m,p,2,s.oil?-.104:-.217,s.oil?.301:.173,s.oil?-.214:.137,.128,chip=>trail(m,p,s,chip));
  m.group(0,y,s.bone?.049*drive:.119*drive,.182*step,()=>{
    joint(m,p,0,-.196,.029,.052,.149,chip=>sculpture(m,key+'/gown/'+c+'/'+chip,q=>costume(q,p,s,chip)));
    if(!s.bone&&!p.arm)for(const d of sides){
      for(let j=0;j<3;j++)scroll(m,d*.127,.006-j*.106,.041,d,.66,
        s.oil?0x201e3b:0x7d3498,s.oil?0x6a73a1:0xeb89ed,d*.14);
      if(s.oil){
        scroll(m,d*.104,.346,.071,d,.731,oil,0x725499,d*.684,d*.391);
        for(let i=0;i<3;i++)m.ellipsoid(d*(.219+.062*i),-.241+.046*i,.086,.027,.051,.029,oil,8,6);
      }
    }
    m.group(0,.201,.124,.073*step,()=>{
      sculpture(m,key+'/head/'+c,q=>visage(q,p,s));
      if(!s.oil&&!s.bone)for(const d of sides){
        scroll(m,d*.091,.189,-.069,d,.738,0x5b256d,0xb258c4,d*.349,d*1.029);
        m.curve([[.026*d,-.023,.171,.021,oil],[.094*d,-.054,.2,.033,0x391f58],
         [.147*d,-.028,.177,.017,0x522467],[.189*d,.006,.176,.004,0xa55cba]],7);
      }
      if(s.bone)joint(m,p,2,0,-.061,.157,.069,chip=>{
        if(!chip)grin(m,0,-.053,.157,.059,.482,true);
      });
    },1,.187*drive);
    for(const d of sides){
      const reach=drive*(d<0?1:.569);
      const x=(.322+.061*prep-.142*reach)*d;
      const h=(s.bone?-.074:.021)+.044*d*beat+.114*reach+.115*prep;
      const z=.176+.364*reach;
      const grasp=chip=>{
        m.curve([[.133*d,.069,.062,.074,c],[.261*d,.069,-.013,.07,c],[x,h,z,.039,c]],8);
        m.rod(x,h,z-.081,x,h,z-.046,.077,s.oil?oil:gold,8);
        m.ellipsoid(x,h,z,.076,.066,.074,s.bone?0xb06158:c,10,6);
        if(!chip)for(let j=-1;j<=1;j++){
          const u=x+.043*j;
          m.curve([[u,h,z,.024,c],[u,h+.053,z+.054,.027,c],[x+.053*j,h+.043,z+.127,.018,c],
            [x+.061*j,h-.016,z+.144,.001,s.oil?slate:cream]],6);
        }
      };
      if(d<0)joint(m,p,1,x,h,z,.103,grasp);else grasp(false);
    }
  },1,.188*drive-.079*prep,.049*step);
}
