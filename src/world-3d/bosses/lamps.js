import {finish,illuminated,surface} from '../../preview-3d/surfaces.js';
import {invocation,pavilion} from './lairSpirits.js';
import {relics} from './oldTales.js';
import {streamer} from '../creatures/vapours.js';
import {contour,marking} from '../creatures/contour.js';
import {ear} from '../creatures/fiends.js';
import {portrait} from '../creatures/drapery.js';
import {vane,vaneTip} from '../creatures/vanes.js';
import {scroll} from './brush.js';
import {joint,bead,loop,gem,rosette,spike,shade,sides,slate,red,gold,brass,pearl,cream,wood,ice,gleam,pink} from './forms.js';
import {gaze,blush,coronet,frown,ink,sculpture,tau,tuft} from './finish.js';
import {billow} from './gales.js';
import {grin} from './phantoms.js';

const fire=0xff9126,oil=0x191b30;
export function lantern(m,lit=true){
  const n=m.coarse?8:12;
  surface(m,lit?illuminated.lamp:finish.glazing,()=>{
    m.lathe([[-.099,.052,.052,lit?red:slate],[-.078,.077,.077,lit?fire:wood],
      [-.042,.091,.091,lit?0xffbd39:slate],[-.009,.093,.093,lit?0xfff3b3:wood],
      [.024,.092,.092,lit?0xffdd6a:slate],[.068,.084,.084,lit?fire:wood],
      [.09,.054,.054,lit?red:slate]],n,true,true);
  });
  surface(m,finish.metal,()=>{
    m.lathe([[-.114,0,0,brass],[-.108,.059,.059,brass],[-.091,.092,.092,gold],
      [-.081,.09,.09,brass],[-.074,.079,.079,red]],n,true);
    m.lathe([[.069,.081,.081,brass],[.076,.096,.096,gold],[.088,.1,.1,brass],
      [.093,.09,.09,red],[.112,.059,.059,gold],[.126,.036,.036,brass],[.137,0,0,gold]],n,true);
    loop(m,0,.146,0,.033,.039,.007,brass,10);
    const ribs=m.coarse===2?4:6;
    for(let i=0;i<ribs;i++)m.group(0,0,0,tau*(i+.5)/ribs,()=>{
      if(!m.coarse){
        m.sweep([[-.026,-.083,.074,.004,brass],[0,-.041,.093,.003,gold],
          [.026,-.081,.074,.004,brass]],4,true);
        m.sweep([[-.027,.073,.079,.004,brass],[0,.031,.096,.004,gold],
          [.027,.073,.079,.004,brass]],4,true);
      }
      m.sweep([[0,-.085,.076,.007,brass],[0,-.043,.093,.006,gold],
        [0,.011,.097,.005,brass],[0,.078,.083,.007,brass]],4);
    });
  });
  if(lit&&!m.coarse)m.ellipsoid(-.019,.014,.091,.011,.028,.006,cream,7,4);
  surface(m,finish.cloth,()=>{
    m.lathe([[-.226,0,0,0x641629],[-.217,.029,.028,0x9c1728],[-.186,.022,.023,red],
      [-.147,.011,.011,red],[-.137,.016,.016,gold],[-.122,.01,.01,red]],7,true);
    if(!m.coarse)for(const d of sides)m.sweep([[d*.008,-.148,0,.004,gold],
      [d*.024,-.192,0,.006,red],[d*.021,-.232,.009,.001,gold]],4,true);
  });
  bead(m,0,-.116,0,.017,gold);
}

// The free edge hangs between the elbow and wrist. As the hand
// comes forward the pleats stretch, the gilt border stays sewn on.
export function goldenSleeve(m,p,d,elbow,x,y,z){
  const wrist=x-d*.039,sway=.033*Math.sin(3.62*p.t+.273*d)-.068*p.drive;
  surface(m,finish.cloth,()=>{
    const rows=[
      [[d*.13,.017,.082],[d*.157,-.071,.079]],
      [[d*.217,-.013,.139],[d*.201,-.192,.11]],
      [[elbow,-.013,.15],[elbow+sway,-.27,.109+sway]],
      [[(elbow+wrist)*.5,(y+.049)*.5,(z+.227)*.5],[wrist-.072*d+sway,-.343+y*.434,z-.117]],
      [[wrist,y+.053,z+.016],[wrist-.021*d+sway,-.289+y*.614,z-.072]],
      [[x,y+.038,z-.031],[x-.014*d,y-.083,z-.011]]
    ];
    const drape=vane(m,rows,0xa1281c,gold,{camber:.036,vein:0xe57120});
    m.sweep(rows.map(([,a])=>[...a,.009,gold]),5);
    if(!m.coarse)for(const v of [.351,.784]){
      const edge=Array.from({length:11},(_,i)=>[...drape(.1+.08*i,v,.003),i%2?.004:.002,gleam]);
      m.sweep(edge,4);
    }
  });
  surface(m,finish.metal,()=>{
    m.sweep([[wrist-.022*d,y-.015,z-.069,.073,brass],[wrist,y,z-.05,.078,gold],
      [wrist+.017*d,y+.006,z-.032,.063,gleam],[x,y,z-.017,.038,0xb53621]],9,true);
    m.sweep([[d*.123,.027,.022,.039,brass],[d*.175,.026,.066,.067,gold],
      [d*.217,-.002,.091,.047,0xf79524],[d*.243,-.024,.093,.003,gold]],8,true);
  });
}

// The portable yoke moves with the wrist. Suspend each lamp from its
// own hook so the glass swings behind a thrust without leaving the chain.
export function procession(m,p,d,reach){
  m.group(0,0,.005,.113*d,()=>{
    m.curve([[-.148,-.044,0,.014,gold],[-.094,-.014,0,.018,wood],
      [0,.008,0,.014,brass],[.094,-.014,0,.018,wood],[.148,-.044,0,.014,gold]],7);
    for(let i=-1;i<=1;i++){
      const chain=i?.063:.181;
      const sway=Math.sin(p.t*3.5+.61*i+.52*d);
      const size=i?.63:.737;
      m.group(.147*i,i?-.043:0,0,.093*i,()=>{
        m.rod(0,0,0,0,-chain,0,.007,brass,5);
        if(!m.coarse)bead(m,0,-chain*.56,0,.013,gold);
        m.group(0,-chain-.184*size,0,0,()=>{
          sculpture(m,'lamp/portable',q=>lantern(q));
        },size);
      },1,.39*reach+.111*sway,.087*sway-.049*i);
    }
  });
}
function headdress(m,p,chip){
  const {c,k}=p;
  m.lathe([[-.063,0,0,ink],[-.037,.227,.127,0x271d42,-.071],[.09,.279,.172,0x271d42,-.047],
    [.207,.298,.162,ink,-.051],[.324,.194,.128,0x382044,-.041],[.347,0,0,ink]],16,true);
  for(const d of sides)for(let j=0;j<3;j++){
    m.curve([[.037*d,.166,.054,.049,oil],[.117*d,.179,.141,.057,0x30254e],
      [.207*d,.123,.137-.042*j,.05,oil],[.22*d,.067,.121-.041*j,.023,0x57408a],
      [.167*d,.024,.126-.041*j,.002,oil]],8);
  }
  if(chip)return;
  m.group(0,.186,0,0,()=>{
    m.lathe([[0,.306,.209,brass],[.023,.341,.224,gold],[.046,.328,.219,red],[.136,.299,.207,red],
      [.22,.239,.157,0xdc351c],[.251,.177,.126,gold],[.276,0,0]],17,true);
    for(let j=-2;j<=2;j++)m.group(0,0,0,j*.511,()=>{
      gem(m,0,.123,.207,.047,gold);
      bead(m,0,.199,.168,.017,cream);
    });
    for(let j=-3;j<=3;j++)m.group(0,0,0,j*.424,()=>{
      m.curve([[0,.007,.226,.006,brass],[0,.078,.219,.011,0xf68a35],[0,.153,.195,.01,gold],
        [0,.223,.131,.004,brass]],6);
    });
    if(!p.form?.lair)for(const d of sides){
      for(let i=0;i<3;i++){
        const shift=.147*d*i;
        const arc=[];
        for(let j=0;j<=10;j++){
          const a=j/10*Math.PI*1.844;
          const x=shift+d*(.018+.054*j/10)*Math.sin(a),y=.101+.051*Math.cos(a);
          const z=(.227-.122*y)*Math.sqrt(Math.max(.012,1-(x/.328)**2));
          arc.push([x,y,z+.01,.007,gold]);
        }
        m.sweep(arc,5);
      }
      m.curve([[.219*d,.188,0,.037,0x30254e],[.341*d,.147,0,.041,oil],
        [.426*d,.197,-.011,.026,0x30254e],[.439*d,.267,0,.008,0x67497b]],7);
    }
    m.frustum(0,.268,0,.091,.044,.049,red,10);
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
  for(const d of sides)for(let i=0;i<3;i++){
    const y=.308+.05*i;
    streamer(m,p,[[.039*d,y+.089,.062,.098],[.202*d,y,.156-.053*i,.102],
      [.347*d,y+.008,.09-.089*i,.06],[.441*d,y+.05,-.067-.077*i,.037],
      [.409*d,y+.156,-.129-.087*i,.024],[.482*d,y+.21,-.208-.035*i,.002]],
      i%2?0x1b66ae:k,ice,d+2*i);
  }
  m.group(0,.61+.031*beat,.097*drive,.176*step,()=>{
    relics(m,p);
    if(p.form?.lair)pavilion(m,p);
    joint(m,p,0,-.149,.27,.048,.154,chip=>sculpture(m,(p.form?.id||p.key)+'/veil/'+c+'/'+chip,q=>headdress(q,p,chip)));
    m.group(0,.071,.057,0,()=>portrait(m,c,.014),.842);
    for(const d of sides){
      gaze(m,.073*d,.068,.226,.034,1.37,ink,.359);
      blush(m,.118*d,.02,.191,.031);
      const wide=!p.form?.lair;
      const x=d*(wide?.491-.194*drive:.368-.136*drive),y=.076+.041*d*beat+.091*prep,z=.126+.297*drive;
      if(wide&&!(d<0?p.maim:p.spent)){
        const b=.033*Math.sin(p.t*4+d);
        m.curve([[x,y,z,.022,gold],[x+.081*d,y+.109,z,.031,0x2068cf],
          [x-.028*d,y+.179,z-.028,.037,0x218be4],[x-.036*d,y+.242,z,.022,ice],
          [x+.03*d,y+.314+b,z+.011,.001,cream]],8);
        scroll(m,x+.028*d,y+.111,z+.011,d,.491,0x387cd9,ice,.119);
      }
      m.curve([[d*.128,.111,.041,.03,brass],[d*.256,.124,.082,.024,red],[x,y,z,.017,gold]],7);
      m.group(x,y,z,-d*.141,()=>{
        joint(m,p,d<0?1:2,0,-.179,0,.119,chip=>{
          m.group(0,-.173,0,0,()=>lantern(m,!chip),wide?1.17:1);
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
    for(let i=0;i<4;i++) {
      const d=i%2?1:-1;
      const x=(i-1.5)*.033;
      streamer(m,p,[[-.245,.141,.163,.016],[-.203,.242,.124,.062],
        [x,.286,.08+.043*i,.079],[d*.143,.358,.053*i,.069],[d*.094,.461,.041*i,.112],
        [d*.211,.573,-.106,.057],[d*.332,.613,-.194,.003]],i<2?k:c,0xe681ff,beat+i);
    }
  }else{
    for(const d of sides){
      const z=.127*d*p.step;
      m.curve([[.072*d,.445,0,.09,oil],[d*.146,.317,z+.033,.07,c],[d*.148,.248,z-.023,.081,c],
        [d*.162,.178,z-.017,.062,oil],[d*.171,.046,z,.044,c]],9);
      m.group(d*.166,.056,z,.174*d,()=>contour(m,[[-.101,0,0,0],[-.046,.066,-.047,.049],
        [.056,.09,-.049,.044],[.168,.077,-.044,.029],[.211,0,-.011,-.011]],c,{back:0x3d3762,n:10}));
    }
    if(!chip)for(let i=0;i<4;i++) {
      const y=.278+.086*i,x=-.066*i,a=.687*i;
      streamer(m,p,[[0,y+.118,.009,.074],[x-.066,y,-.061,.091],
        [x-.098,y-.059,-.197,.043],[x+.024,y-.103,-.279,.064],
        [x+.041,y-.089,-.383,.032],[x-.112,y-.047,-.494,.013],
        [x-.174,y+.073,-.527,.002]],i%2?oil:c,0x594784,a,[.61,0,.824]);
    }
  }
}
function throne(m,chip,lair){
  const bone=0xeac898;
  m.ellipsoid(0,.096,-.077,.327,.393,.113,ink,13,8);
  m.block(0,-.219,-.057,.547,.179,.334,0x66183e,.049);
  m.block(0,-.262,-.121,.581,.043,.267,brass,.014);
  if(!chip){
    loop(m,0,.123,-.173,.227,.296,.016,brass,20);
    loop(m,0,.117,-.189,.117,.128,.012,gold,18);
    gem(m,0,.12,-.217,.091,red);
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4,x=Math.sin(a),y=Math.cos(a);
      m.curve([[x*.069,.118+y*.073,-.207,.026,bone],[x*.13,.118+y*.167,-.189,.014,brass],
        [x*.216,.118+y*.28,-.174,.004,gold]],6);
      bead(m,x*.216,.118+y*.28,-.184,.024,cream);
    }
  }
  for(const d of sides){
    m.curve([[d*.178,-.221,-.093,.061,brass],[d*.247,-.269,-.161,.041,bone],
      [d*.239,-.357,-.209,.047,brass],[d*.311,-.377,-.234,.022,gold]],7);
  }
  for(const d of sides){
    if(!lair&&(!chip||d>0)){
      // Split the crest above the throne and continue down to carved feet.
      m.curve([[.164*d,.346,-.156,.044,bone],[.308*d,.476,-.188,.039,cream],
        [.269*d,.611,-.121,.019,gold],[.208*d,.639,-.044,.003,gleam]],8);
      m.curve([[.11*d,.365,-.129,.054,brass],[.16*d,.529,-.141,.041,gold],
        [.113*d,.641,-.084,.026,bone],[.081*d,.701,-.013,.003,cream]],8);
      m.curve([[d*.291,-.353,.15,.063,brass],[.37*d,-.203,.172,.043,bone],
        [d*.397,-.147,.163,.056,cream],[d*.373,-.053,.094,.033,brass]],7);
      m.ellipsoid(.399*d,-.146,.18,.074,.064,.061,bone,10,6);
      gem(m,.402*d,-.139,.239,.036,red);
      m.rod(d*.329,.207,-.153,d*.313,.451,-.161,.026,bone,8);
      for(let i=0;i<4;i++){
        const y=.183+i*.081;
        m.curve([[.302*d,y,-.151,.024,bone],[.409*d,y+.051,-.176,.034,brass],
          [.477*d,y+.152,-.16,.002,cream]],6);
      }
    }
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
    throne(m,chip,p.form?.lair);
    for(const d of sides)for(let i=0;i<4;i++){
      const x=(.127+.028*i)*d;
      m.curve([[.101*d,.339,.129,.069,oil],[x,.173,.172-.047*i,.071,0x441e33],
        [x+.089*d,.058,.205-.033*i,.057,0x31142e],[x,-.077,.214-.051*i,.031,0x622247],
        [x+.087*d,-.251,.28-.058*i,.006,0x941f32]],7);
    }
    for(const d of sides)for(let j=0;j<3;j++){
      const x=.106+.038*j;
      vane(m,[[[.088*d,.012,.074],[.139*d,.019,.107]],
        [[d*x,-.112,.186],[d*(x+.071),-.137,.123]],
        [[d*(x+.023),-.218,.257],[d*(x+.104),-.239,.169]],
        [[d*(x+.038),-.342,.296],[d*(x+.139),-.307,.219]],
        [[d*(x+.041),-.396,.361],[d*(x+.151),-.39,.263]]],
        j%2?0x811035:0x85184a,j?0x490f34:gold,{camber:.047});
    }
    m.lathe([[-.369,.286,.14,0x711241,.212],[-.337,.263,.147,gold,.211],[-.309,.243,.136,0x911848,.206],
      [-.172,.224,.159,0x781346,.173],[-.111,.131,.107,0x9c1a43,.117],[.043,.149,.106,0x932357,.081]],13,true);
    for(const d of sides){
      if(!chip)m.sweep([[0,-.03,.204,.014,gold],[.101*d,-.144,.301,.013,brass],[.117*d,-.322,.357,.011,gold]],6);
    }
    return;
  }
  m.lathe([[-.226,0,0,k],[-.184,.103,.073,c,-.039],[-.104,.147,.124,c],
    [-.039,.14,.122,c],[.052,.219,.141,c],[.111,.198,.119,c],[.169,.082,.069,c],
    [.229,0,0,k]],16,true,true);
  for(const d of sides){
    m.curve([[.05*d,.077,.018,.081,c],[.141*d,.072,.027,.102,c],
      [.203*d,.074,.029,.08,c],[.262*d,.033,.017,.048,c]],10);
  }
  m.frustum(0,-.103,0,.159,.157,.053,s.oil?oil:red,11);
  if(chip)return;
  if(s.oil)for(let j=-3;j<=3;j++)m.group(0,0,0,j*.481,()=>{
    for(let i=0;i<2;i++)vaneTip(m,[.037*i,.108,.087],[.012,.129,.183+i*.021],
      [.05-.118*i,.081+i*.09,.244],[.066,.036,.017],pearl,0xb3a3b7,[0,.76,.649]);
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
  if(s.oil){
    const brow=contour(m,[[-.296,0,.013,.013],[-.184,.132,-.046,.18],
      [-.076,.19,-.121,.204],[.029,.206,-.148,.142],[.124,.149,-.108,.112],
      [.168,.071,-.079,.069],[.212,0,-.037,-.037]],skin,{n:16,back:0x423865});
    for(const d of sides)marking(m,brow,[[-.17,.41*d,.004],[-.112,.632*d,.019],
      [-.023,1.036*d,.031],[.091,1.19*d,.023],[.151,1.454*d,.001]],0x5b5586);
  }else m.group(0,.009,0,0,()=>portrait(m,skin,.014),.858);
  if(s.bone){
    m.lathe([[-.057,0,0,ink,-.084],[.027,.207,.116,ink,-.067],
      [.128,.216,.171,k,-.079],[.187,.166,.144,ink,-.046],[.218,0,0,ink]],14,true,true);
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
      m.group(.139*d,.044,.02,d*.51,()=>ear(m,d,.193,c,k,-.092),.826);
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
  for(const d of sides) {
    if(s.oil){
      m.group(.087*d,.019,.151,.388*d,()=>{
        m.ellipsoid(0,0,0,.059,.031,.018,0x130d24,9,4);
        m.ellipsoid(0,.003,.012,.049,.014,.012,gold,10,5);
        m.curve([[-.061*d,.008,.009,.004,oil],[-.011*d,.032,.019,.016,c],
          [.067*d,.059,-.017,.013,0x574584],[.114*d,.064,-.071,.002,oil]],6);
      },1,0,.294*d);
    }else gaze(m,.074*d,.019,.167,.038,1.32,s.bone?red:ink,.347);
  }
}
export function spirit(m,p){
  const {key,c,k,beat,step,prep,drive}=p;
  if(key==='punggol_lantern_spirit')return lampSpirit(m,p);
  const s={oil:key==='orang_minyak',bone:key==='jenglot_sovereign'};
  // Bank the hovering throne on an upward arc to clear the feet
  // of the chair and the front of the gown on opposite beats.
  const y=s.bone ? .445+.019*beat+.054*prep+.063*drive:
    (s.oil?.512:.629)+.037*beat-.064*prep;
  if(!s.bone)joint(m,p,2,s.oil?-.104:-.217,s.oil?.301:.173,s.oil?-.214:.137,.128,chip=>trail(m,p,s,chip));
  m.group(0,y,s.bone?.049*drive:.119*drive,.182*step,()=>{
    relics(m,p);
    if(p.form?.lair)invocation(m,p,s);
    joint(m,p,0,-.196,.029,.052,.149,chip=>sculpture(m,(p.form?.id||key)+'/gown/'+c+'/'+chip,q=>costume(q,p,s,chip)));
    if(!s.bone&&!p.arm)for(const d of sides){
      for(let j=0;j<3;j++)scroll(m,d*.127,.006-j*.106,.041,d,.66,
        s.oil?0x201e3b:0x7d3498,s.oil?0x6a73a1:0xeb89ed,d*.14);
      if(s.oil){
        scroll(m,d*.104,.346,.071,d,.731,oil,0x725499,d*.684,d*.391);
        for(let i=0;i<3;i++)m.ellipsoid(d*(.219+.062*i),-.241+.046*i,.086,.027,.051,.029,oil,8,6);
      }
    }
    if(s.bone&&!p.arm)for(const d of sides)for(let j=0;j<3;j++){
      const x=d*(.131+j*.048);
      streamer(m,p,[[x,.413,.124,.052],[x+.061*d,.327,.149-.071*j,.069],
        [x+.103*d,.134,.147-.066*j,.056],[x+.086*d,-.008,.154-.067*j,.045],
        [x+.049*d,-.104,.138-.054*j,.024],[x+.097*d,-.203,.16-.048*j,.002]],
        j%2?k:ink,0x912442,j+d*.43);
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
