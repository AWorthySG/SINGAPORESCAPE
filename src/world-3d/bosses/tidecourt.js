import {scroll,cresting} from './brush.js';
import {joint,bead,loop,gem,blossom,leaf,shade,sides,slate,red,gold,brass,pearl,cream,wood,ice,gleam,pink} from './forms.js';
import {gaze,blush,frown,ink,sculpture,tau,tuft} from './finish.js';
import {billow} from './gales.js';
import {grin,smile} from './phantoms.js';
import {lantern} from './lamps.js';
import {fin} from './fins.js';

const shell=0xffb5a6,navy=0x312049,plum=0x8f4bc7;
function scallop(m,r,chip){
  m.group(0,0,0,0,()=>{
    for(let i=-5;i<=5;i++) {
      if(chip&&i>1)continue;
      m.group(0,0,0,0,()=>{
        const len=.481-.0029*i*i;
        m.ellipsoid(0,len*.5,.002,.076,len*.537,.053,shell,11,6);
        m.ellipsoid(0,len*.536,.016,.061,len*.448,.058,i%2?pearl:0xffd5bf,11,6);
        m.ellipsoid(0,len,.012,.069,.036,.041,gold,9,6);
      },1,.092+i*i*.006,i*.228);
    }
  },r/.481);
}
function tide(m,p,chip){
  m.group(0,-.303,-.161,0,()=>{
    scallop(m,.463,chip);
    m.group(0,0,0,0,()=>scallop(m,.518,chip),1,1.413);
  });
}
function band(m,x,y,z,r,c){
  m.group(x,y,z,0,()=>{
    for(let i=0;i<9;i++)m.group(0,0,0,i*.276-1.104,()=>bead(m,0,-.037+.001*(i-4)**2,.173,.026,c));
  },r/.173);
}
function tresses(m,p,s,chip){
  const hair=s.sun?0x642927:s.leaf?0xffedc5:s.blue?0x16adab:s.moon?0xa878cb:p.k;
  m.ellipsoid(0,.122,-.026,.277,.243,.204,hair,15,9);
  if(s.sun&&!chip)m.ellipsoid(-.087,.292,-.052,.193,.162,.163,hair,13,8);
  if(chip)return;
  for(const d of sides){
    for(let i=0;i<4;i++){
      const x=(.174+.013*i)*d,y=.208-.031*i,z=.104-.086*i;
      const u=.297+.051*Math.sin(i*2.35);
      const high=s.moon||s.blue;
      if(high||s.leaf||s.bride){
        const light=s.moon?0xe9c1ff:s.blue?0x59ede3:s.leaf?cream:0x785f88;
        scroll(m,d*(u-.07),.091-.067*i,-.023,d,high?.826:.689,hair,light,d*(.183-.389*i),d*.413);
      }
      m.curve([[.048*d,.297,z-.079,.067,hair],[x,y+.061,z+.047,.087,shade(hair,1.127)],
        [x+.062*d,y-.011,z,.074,hair],[d*u,.076,z-.022,.082,hair],[d*(u-.043),-.033,z,.068,hair],
        [d*(u+.061),-.141,z-.023,.071,hair],[d*(u+.047),high?-.16:-.259,z,.043,hair],
        [d*(u+.107),high?-.087:-.312,z,.006,shade(hair,1.336)]],9);
      m.ellipsoid(x,y+.051,z+.043,.083,.083,.089,shade(hair,1.113),11,7);
      m.ellipsoid(d*u,.081,z-.017,.08,.087,.08,hair,11,7);
      if(!m.coarse)m.curve([[.051*d,.291,z-.024,.009,pearl],[x,.262-i*.031,z+.132,.014,shade(hair,1.487)],
        [x+.072*d,y-.019,z+.067,.007,shade(hair,1.417)]],5);
    }
    if(s.moon){
      m.curve([[.053*d,.302,.046,.083,hair],[.159*d,.237,.189,.053,hair],[.218*d,.343,.109,.001,pearl]],8);
    }
  }
}
function head(m,p,s,skin){
  m.ellipsoid(0,.151,.052,.203,.183,.186,skin,16,10);
  for(const d of sides){
    if(s.sun||s.moon||s.diver||s.blue)gaze(m,.087*d,.153,.221,.038,s.blue?0:1,ink,.333);
    else smile(m,.087*d,.156,.222,.046,d);
    if(!s.diver)blush(m,.134*d,.1,.179,.046);
    if(s.leaf){
      m.sweep([[.137*d,.146,.108,.051,skin],[.216*d,.137,.107,.068,skin],[.306*d,.22,.059,.002,skin]],7);
    }
    if(s.diver||s.sun)loop(m,d*.217,.088,.067,.043,.049,.012,gold,11);
    if(s.diver){
      m.curve([[0,.111,.242,.02,navy],[.058*d,.119,.25,.028,navy],[.113*d,.084,.23,.021,navy],
        [.17*d,.11,.196,.001,navy]],7);
    }
  }
  if(s.sun||s.moon)frown(m,0,.099,.236,.031);
  else if(!s.diver)grin(m,0,.087,.233,.051,.786);
  if(s.diver) {
    for(let j=-1;j<=1;j++)m.group(0,.291,-.013,0,()=>{
      m.ellipsoid(0,.041*j,.021,.248,.101,.216,j===0?pearl:cream,15,9);
    },1,0,j*.356);
    gem(m,0,.306,.216,.078,red);
    m.sweep([[0,.091,.197,.063,ink],[0,.049,.221,.071,navy],[0,-.047,.254,.002,ink]],8);
  }
}
function adorn(m,p,s){
  if(s.moon){
    m.group(-.179,.292,.233,0,()=>scallop(m,.139,false),1,0,.579);
    bead(m,-.176,.299,.261,.043,pearl);
  }else if(s.blue){
    for(const d of sides){
      m.curve([[0,.297,.123,.023,pink],[.063*d,.366,.189,.029,pink],[.126*d,.383,.193,.026,pink],
        [.21*d,.42,.154,.009,red]],7);
      for(let j=0;j<3;j++){
        const x=d*(.046+.061*j);
        m.rod(x,.352,.193,x+.022*d,.449-.008*j,.181,.014,pink,7);
        bead(m,x+.022*d,.449-.008*j,.181,.021,pink);
      }
      blossom(m,d*.183,.272,.233,.073,gold,pearl);
    }
    gem(m,0,.331,.211,.059,pearl);
  }else{
    for(let j=-2;j<=2;j++){
      const x=.098*j,y=.378-.017*j*j,z=.187-.007*j*j;
      if(!s.bride)m.group(x,y,.071,0,()=>leaf(m,0,0,0,0,.135,s.sun?0xba6618:0x6ea738,.714,.339),1,-.412,-.452*j);
      blossom(m,x,y,z,.061+(j===0?.031:0),s.sun?gold:j===0&&s.leaf?0xff5276:cream,gold,6);
    }
  }
}
function dress(m,p,s,chip){
  const {c,k}=p;
  if(s.siren||s.diver){
    m.ellipsoid(0,-.119,0,.194,.18,.156,c,14,8);
    m.frustum(0,-.099,0,.178,.174,.074,s.diver?0x284680:k,13);
    for(const d of sides){
      m.ellipsoid(d*.071,-.078,.147,.084,.074,.054,s.moon?0x88c6e8:s.blue?0xb9efb3:0x28538e,12,7);
    }
    if(!chip)band(m,0,-.169,0,.146,cream);
    return;
  }
  const trim=s.bride?pearl:s.leaf?0x558625:gold;
  m.lathe([[-.426,.381,.313,trim],[-.391,.337,.288,c],[-.276,.243,.218,k],
    [-.139,.14,.131,c],[-.056,.189,.149,c],[.023,.131,.094,c],[.031,0,0]],18,true);
  if(s.leaf&&!chip){
    for(let j=0;j<3;j++)for(let i=0;i<11;i++)m.group(0,-.269+j*.125,0,i*tau/11+.22*j,()=>{
      m.group(0,0,.197-j*.029,0,()=>leaf(m,0,0,0,0,.197,i%2?k:c,.693,.41),1,1.611);
    });
  }
  if(!chip&&(s.sun||s.leaf||s.mask)){
    for(let i=0;i<12;i++){
      const dye=s.leaf?i%2?0x3b681a:0x67a22a:s.mask?i%2?0x712caa:0x491676:i%2?0xd07b24:0xefaa30;
      const base=s.mask?.383:.324;
      m.group(0,0,0,i*tau/12,()=>{
        m.curve([[0,-.076,.103,.042,c],[.023,-.194,.176,.063,dye],[.041,-.312,base-.056,.079,dye],
          [.052,-.38,base,.038,shade(dye,1.214)],[.091,-.358,base+.108,.003,s.leaf?0xb9d835:gleam]],9);
        if(!m.coarse)m.curve([[.013,-.224,.244,.004,gold],[.036,-.314,base+.014,.009,gleam],
          [.054,-.376,base+.054,.006,gold]],6);
      });
    }
  }
  if(s.sun||s.mask)for(let i=0;i<10;i++){
    m.group(0,0,0,i*tau/10,()=>{
      m.curve([[0,-.036,.147,.011,trim],[.031,-.129,.166,.013,trim],[.081,-.301,.253,.014,trim],
        [.126,-.411,.324,.018,trim]],6);
      if(!chip)m.ellipsoid(.082,-.32,.265,.019,.028,.016,gold,8,5);
    });
  }
  if(s.bride&&!chip)for(let j=-3;j<=3;j++){
    const x=j*.106;
    if(Math.abs(j)%2===0)scroll(m,x,-.369,.264-j*j*.019,j>0?1:-1,.52,0xe4d9e7,pearl,-.126);
    m.curve([[.119*j/3,-.029,.084,.044,pearl],[.067*j,-.239,.168,.063,c],[x,-.416,.287-j*j*.017,.055,c]],8);
  }
}
function flukes(m,p,s,chip){
  const {c,k,beat}=p;
  const tip=s.moon?0xaf8efa:0x25d3c9;
  m.curve([[0,0,0,.149,c],[.071,-.108,.057,.186,k],[-.019,-.211,.13,.153,c],
    [-.193,-.239,.176,.087,k],[-.318,-.122,.186,.047,c]],12);
  if(!m.coarse)for(let j=0;j<3;j++)for(let i=-1;i<=1;i++){
    const x=-.041*j+.081*i;
    m.ellipsoid(x,-.067-j*.068,.224+j*.019-i*i*.017,.05,.045,.021,(i+j)%2?tip:0x93dbf2,8,5);
  }
  if(chip)return;
  for(let i=0;i<6;i++){
    const dye=i%2?s.moon?0x9356b8:0x209d82:tip;
    m.ellipsoid(-.03-.041*i,-.183+.008*i,.226+.016*Math.sin(i),.044,.057,.027,dye,8,5);
  }
  for(const d of sides) {
    const curl=[];
    for(let j=0;j<=5;j++) {
      const u=j/5;
      curl.push([[-.312,-.126,.186],[-.402-.157*(1-u),-.103+.159*u+.061*Math.sin(3.14*u)+.044*d,
        .186+d*(.176*u+.055*Math.sin(u*3.1415))+.028*beat]]);
    }
    fin(m,curl,tip,k,.009,s.moon?pink:ice);
  }
}
function chart(m,chip){
  if(chip)return;
  m.group(0,.329,0,0,()=>{
    for(const d of sides){
      m.group(0,.031,0,0,()=>loop(m,0,0,0,.453,.199,.012,gold,24),1,.627,d*.292);
      m.ellipsoid(.398*d,.119*d,.078,.042,.043,.043,gold,10,7);
    }
    gem(m,0,.241,.107,.061,gold);
  });
}
function book(m,chip){
  for(const d of sides){
    m.group(.067*d,0,0,0,()=>{
      m.block(0,0,0,.143,.038,.173,chip?slate:plum,.008);
      if(!chip){
        m.block(0,.022,0,.132,.026,.161,pearl,.004);
        for(let j=-1;j<=1;j++)m.box(.014*j,.037,0,.005,.004,.084,brass);
      }
    },1,0,d*.274);
  }
}
function mystery(m,p,chip){
  m.ellipsoid(0,.167,0,.249,.238,.212,p.k,14,9);
  m.ellipsoid(0,.139,.092,.203,.177,.161,navy,14,8);
  if(!chip){
    loop(m,0,.155,.151,.194,.172,.023,gold,21);
    m.curve([[-.22,.163,.122,.021,gold],[-.091,.31,.139,.064,p.k],[-.046,.39,.094,.084,p.c],
      [.057,.435,-.096,.059,p.k],[.039,.41,-.204,.009,p.c]],9);
    for(const d of sides){
      smile(m,.083*d,.141,.246,.044,d,0xff8dfe);
      m.group(d*.178,.201,.167,0,()=>blossom(m,0,0,0,.032,gold));
    }
  }
}
function arms(m,p,s,d,skin){
  const {drive,prep,beat}=p;
  const reach=drive*(d<0?1:.548);
  const x=d*((s.sun?.413:s.mask?.184:s.bride?.116:.267)+.047*prep-.087*reach);
  const y=(s.sun?.071:s.bride?-.047:s.diver?.023:-.066)+.043*d*beat+.087*prep+.032*reach;
  const z=(s.mask||s.bride?.244:.164)+.331*reach;
  const hand=chip=>{
    m.curve([[.126*d,.008,.052,.068,p.c],[d*.237,-.087,.084,.072,p.c],
      [x,y,z-.061,s.sun||s.mask?.089:.043,s.siren||s.diver?skin:p.c]],8);
    m.ellipsoid(x,y,z,.051,.056,.06,skin,10,7);
    if(chip)return;
    if(s.sun)for(let j=-1;j<=1;j++)m.group(x+.071*j,y-.201,z+.048*j,-.22*d,()=>{
      m.rod(0,.161,0,-.101*j,.29,-.066*j,.009,brass,6);
      lantern(m);
    },.669,-.416*reach,.246*beat);
    if(s.diver&&d>0) {
      m.ellipsoid(x,y+.123,z,.091,.091,.091,0xf9c4dc,14,8);
      m.ellipsoid(x-.031,y+.153,z+.081,.023,.021,.013,cream,10,6);
    }
    if(s.mask&&d<0)m.group(x,y,z,0,()=>{
      m.rod(0,-.071,0,0,.136,0,.013,gold,7);
      tuft(m,0,.087,0,.629,1,pink,pearl,-.092);
    },1,-.241+1.017*reach,.624);
    if((s.leaf||s.siren)&&d===(s.leaf?-1:1))m.group(x,y,z,0,()=>{
      m.rod(0,-.196,0,0,.164,0,.018,gold,9);
      if(s.leaf)blossom(m,0,.179,0,.096,pink,gold,7);
      else {
        for(let i=0;i<5;i++){
          const r=.076-i*.012;
          m.ellipsoid(.018*i,.137+i*.04,0,r,r*.749,r*.876,i%2?shell:cream,12,7);
        }
      }
    },1,.051+reach*.827,-d*.357);
    if(s.bride)for(let i=-1;i<=1;i++)m.sweep([[x+.024*i,y,z+.016,.024,pearl],
      [x+.028*i,y-.041,z+.054,.019,skin],[x+.028*i,y-.106,z+.059,.002,cream]],6);
  };
  if(d<0&&!s.siren)joint(m,p,1,x,y,z,.1,hand);
  else if(d>0&&s.diver)joint(m,p,2,x,y+.123,z,.091,hand);
  else hand(false);
}
export function sovereign(m,p){
  const {key,c,beat,step,drive,prep}=p;
  const s={leaf:key==='bunian_queen',sun:key==='thousand_lamps',bride:key==='langsuir_matriarch',
    moon:key==='moonlit_siren',blue:key==='duyung_queen',diver:key==='pearl_diviner',mask:key==='eclipse_archivist'};
  s.siren=s.moon||s.blue;
  const skin=s.mask?plum:s.bride?pearl:s.diver?c:s.blue?0xb9e4ef:0xffd4ab;
  const y=(s.diver?.522:s.siren?.594:s.mask?.564:.47)+.026*beat-.033*prep;
  m.group(0,y,.082*drive,.109*step,()=>{
    joint(m,p,0,-.184,s.diver?-.119:.036,-.09,.153,chip=>sculpture(m,key+'/coat/'+c+'/'+chip,q=>{
      if(s.diver)tide(q,p,chip);
      else if(s.mask)mystery(q,p,chip);
      else tresses(q,p,s,chip);
      dress(q,p,s,chip);
      if(!s.mask)head(q,p,s,skin);
    }));
    if(s.diver){
      if(!p.arm)for(const d of sides)m.group(d*.219,-.406,.16,d*.712,()=>cresting(m,0,0,0,.707,0x269696,0x8ce4db),1,0,d*.163);
      for(let i=-1;i<=1;i++)billow(m,.143*i,-.211+.042*i*beat,.067-.103*i,.126,0x78d4c4,i+.079*beat);
    }else if(s.siren) {
      m.group(0,-.177,.043,0,()=>{
        joint(m,p,1,-.347,-.151,.174,.124,chip=>flukes(m,p,s,chip));
      },1,.371*drive,.261*beat-.642*drive);
    }
    if(s.siren||s.bride){
      if(!p.arm)adorn(m,p,s);
      joint(m,p,2,0,-.006,.177,.083,chip=>{
        if(chip)return;
        band(m,0,.009,.027,.152,pearl);
        gem(m,0,-.031,.201,.054,s.moon?pink:gold);
      });
    }else if(s.mask){
      joint(m,p,2,0,.506,.061,.136,chip=>chart(m,chip));
      m.group(0,-.058+.027*beat,.287+.236*drive,0,()=>book(m,p.arm),1,-.442+.518*drive);
    }else if(!s.diver)joint(m,p,2,0,.33,.121,.119,chip=>{if(!chip)adorn(m,p,s);});
    for(const d of sides)arms(m,p,s,d,skin);
  },1,.119*drive-.096*prep,.046*step);
}
