import {vapour} from '../hearthLight.js';
import { base, sides, tau, gold, brass, cream, wood, teak, jade, sea, red, white, glass, plank,
  sand, navy, brick, clay, steel, stone, slate, shade, roof, bead, badge, lantern, loop, crate } from '../ports/masonry.js';
import { awning, basket, hull, cask } from '../ports/trade.js';
import { courses } from '../../preview-3d/carpentry.js';
import { surface,finish as F } from '../../preview-3d/surfaces.js';
import { chest } from './home.js';
import {kioskTrim,stockpot} from './stallFittings.js';
import { letters } from './letters.js';
import { shutterAt } from '../../game/townlife.js';
import { cup } from './shops.js';
const purple=0x6e4185,pear=0x95c743,blue=0x2680aa,orange=0xfb8523;
const counters={
  stall_food:[red,'meal'],stall_market:[jade,'market'],stall_gem:[0x8f54bc,'gem'],stall_spice:[0xeb471e,'spices'],
  stall_textile:[0x3e4275,'cloth'],stall_produce:[pear,'fruit'],stall_seafood:[sea,'fish'],stall_goldsmith:[sea,'gold'],
  hawker_counter:[clay,'hawker'],hawker_stall_noodle:[sea,'noodles'],hawker_stall_satay:[orange,'satay'],
  hawker_stall_drinks:[gold,'drinks'],hawker_stall_fruit:[jade,'fruit'],fish_stall:[red,'fish']
};

export function fish(m,x,y,z,c,scale) {
  m.group(x,y,z,0,()=>{
    surface(m,F.wet,()=>{
      // A silvery belly, paired lobes of the tail, gill slit and eye.
      m.group(0,0,0,0,()=>m.lathe([[-.249,0,0,white],[-.203,.053,.087,c],
        [-.111,.068,.114,c],[.034,.062,.098,shade(c,1.24)],
        [.132,.035,.054,c],[.195,.015,.032,shade(c,.692)]],9,true,true),1,0,-Math.PI/2);
      for(const d of sides){
        m.tri([.145,.019,.02*d],[.303,.008,.103*d],[.267,.022,0],shade(c,.771));
        m.tri([.145,.019,.02*d],[.267,.022,0],[.226,.017,-.013*d],c);
      }
      m.tri([-.086,.058,.043],[.047,.079,.105],[.008,.074,.012],shade(c,.643));
      m.ellipsoid(-.177,.068,.011,.023,.016,.024,navy,7,4);
      m.rod(-.117,.067,-.067,-.124,.07,.081,.009,white,4);
    });
  },scale);
}
export function noodles(m,x,y,z,r=1) {
  m.group(x,y,z,0,()=>{
    surface(m,F.glaze,()=>m.lathe([[0,.093,.093,blue],[.026,.097,.097,cream],
      [.069,.166,.166,white],[.102,.196,.196,blue],[.13,.202,.202,white],
      [.162,.209,.209,white],[.161,.192,.192,0xbb4520],[.139,.183,.183,orange],
      [.14,0,0,orange]],m.coarse===2?8:14,true));
    if(m.coarse!==2)for(let i=0;i<3;i++){
      const row=Array.from({length:11},(_,j)=>{
        const a=i*1.87+j*.613;
        return [.031*i+.113*Math.sin(a),.147+.017*Math.cos(a*2.1),.013*i+.094*Math.cos(a),.012,0xffdb88];
      });
      m.sweep(row,5,true);
    }
    m.ellipsoid(-.077,.166,.039,.079,.031,.063,cream,8,4);
    m.ellipsoid(-.073,.191,.037,.041,.021,.038,gold,7,4);
    for(const d of sides){
      m.ellipsoid(.067*d,.154,-.086,.051,.032,.044,d===1?jade:red,7,4);
      m.rod(.058+.041*d,.143,-.047,.123+.067*d,.47,-.128,.012,teak,6);
    }
  },r);
}

function food(m,kind,lod) {
  switch(kind) {
    case 'fish':
      m.box(0,.846,.109,1.489,.119,.703,0xc3edee);
      for(let j=-1;j<=1;j++){
        fish(m,-.315,.918,.111+j*.191,j?glass:blue,.841);
        if(!lod)for(let k=0;k<4;k++)bead(m,.165+.138*k,.961,.094+j*.153,(k%2?.081:.068),j%2?orange:clay);
      }
      m.rod(.577,1.184,-.163,.577,1.709,-.163,.021,steel,5);
      loop(m,.578,1.181,-.139,.125,.127,.032,white,9);
      break;
    case 'fruit':
    case 'market':
    case 'spices': {
      const spice=kind==='spices';
      for(let i=-1;i<=1;i++){
        const c=(spice?[brick,orange,sand]:kind==='fruit'?[pear,red,gold]:[sea,red,jade])[i+1];
        basket(m,.466*i,.805,.197,.208,c,lod);
        if(spice)m.frustum(.469*i,1.072,.193,.171,.021,.199,c,10);
        else if(i!==0)basket(m,.451*i,.967,-.173,.179,i<0?jade:orange,lod);
      }
      if(kind==='market')m.frustum(.126,1.267,-.173,.091,.133,.209,sea,7);
      break;
    }
    case 'cloth':
      for(let i=-3;i<=3;i++){
        m.group(i*.197,.797,.175,0,()=>{
          m.frustum(0,.218,0,.089,.091,.494,[gold,blue,clay,red][Math.abs(i)],9);
          m.frustum(0,.487,0,.046,.046,.054,white,7);
          m.frustum(0,.237,0,.094,.094,.081,cream,9);
        },1,-.31,0);
      }
      break;
    case 'gold': case 'gem':
      for(let i=-1;i<=1;i++){
        const x=.451*i;
        m.block(x,.853,.196,.401,.143,.403,brick,.025);
        if(kind==='gold') {
          m.group(x,.948,.182,0,()=>loop(m,0,0,0,.146,.134,.023,gold,12),1,-1.42);
          bead(m,x,.984,.316,.049,i===0?white:gold);
        } else {
          const c=i===0?red:i===1?jade:blue;
          m.frustum(x,1.009,.208,.034,.179,.183,c,6);
          m.frustum(x,1.141,.208,.179,.104,.096,shade(c,1.721),6);
        }
      }
      break;
    case 'drinks':
      for(let i=-2;i<=2;i++){
        const x=i*.263,c=[glass,red,gold,pear,white][i+2];
        m.frustum(x,1.015,.125,.118,.11,.381,c,9);
        m.frustum(x,1.184,.125,.117,.115,.076,white,9);
        m.frustum(x,1.31,.125,.048,.048,.217,c,7);
      }
      cup(m,-.571,.814,.406,cream);
      break;
    case 'satay':
      m.box(0,.879,.131,1.312,.152,.562,slate);
      for(let i=-4;i<=4;i++){
        const x=i*.133;
        m.rod(x,.98,-.213,x,.942,.496,.014,sand,5);
        for(let j=0;j<3;j++)m.block(x,1,-.052+j*.141,.097,.099,.114,(i+j)%2?clay:brick,.016);
      }
      break;
    default:
      stockpot(m,-.414,.103,kind==='hawker'?navy:steel,lod);
      noodles(m,.171,.816,.297,.951);noodles(m,.529,.817,.028,.879);
      if(kind==='meal')cup(m,.009,.819,-.113,red,true);
  }
}
function kiosk(m,kind,c,lod,empty,stars,active,slats) {
  const hawk=kind==='hawker',iron=kind==='fish'||kind==='satay';
  const body=iron?steel:teak;
  surface(m,iron?F.zinc:F.timber,()=>{
    courses(m,0,0,[[.083,1.55,.698,.054,body],[.113,1.617,.786,.071,body],
      [.166,1.592,.756,.062,body],[.693,1.572,.721,.053,wood]],2);
    courses(m,0,.052,[[.693,1.624,.856,.039,iron?steel:wood],[.721,1.691,.938,.038,iron?steel:clay],
      [.776,1.688,.941,.042,iron?white:sand],[.805,1.647,.892,.048,iron?glass:sand]],3);
    if(!lod)for(const d of sides){
      for(let i=-1;i<=1;i++)m.box(.793*d,.42,.23*i,.039,.426,.183,shade(c,.674));
      m.rod(.739*d,.491,-.188,.739*d,.206,.239,.031,sand,6);
      m.rod(.72*d,1.351,-.173,.72*d,1.471,.326,.022,iron?steel:wood,6);
    }
  });
  for(const d of sides) {
    m.box(d*.749,.91,-.186,.074,1.723,.079,body);
    m.box(d*.77,.112,.02,.078,.203,.791,body);
    m.box(0,.427,.369*d,1.481,.502,.052,empty?stone:hawk?jade:shade(c,.793));
    for(let j=-3;j<=3;j++)m.box(j*.197,.429,.396*d,.026,.491,.034,body);
  }
  kioskTrim(m,kind,c,lod,empty);
  if(!empty){
    food(m,kind,lod);
    if(!lod)for(const d of sides){
      m.rod(.724*d,.263,.409,.724*d,.807,.409,.033,brass,6);
      if(kind==='market'||kind==='fruit')basket(m,d*.544,.079,.531,.19,d>0?pear:orange,lod);
      if(kind==='fish')fish(m,d*.378,.935,.386,d>0?orange:glass,.671);
      if(kind==='cloth')m.rod(d*.61,.167,.47,d*.61,.731,.423,.094,d>0?purple:brick,8);
      if(kind==='spices')m.frustum(d*.43,.989,.317,.133,0,.28,d>0?gold:red,9);
      if(kind==='gold')loop(m,.267*d,1.01,.274,.141,.139,.022,gold,12);
      if(kind==='gem'){
        m.frustum(d*.347,.371,.428,.012,.144,.221,d<0?glass:purple,5);
        m.frustum(d*.347,.543,.428,.144,0,.126,d<0?sea:0xcc7ffb,5);
      }
    }
  }
  if(slats) {
    for(let i=0;i<slats;i++) {
      m.box(0,1.337-.059*i,.355,1.394,.059,.057,0xc3cdd9);
      m.box(0,1.361-.059*i,.389,1.392,.011,.01,steel);
    }
    m.box(0,1.348-.059*slats,.366,1.398,.043,.072,navy);
  }
  if(hawk){
    m.box(0,1.105,-.396,1.444,1.194,.069,wood);
    roof(m,1.755,1.972,1.093,.257,clay,brick,.287,lod);
    m.block(0,1.856,.531,1.278,.364,.103,sea,.031);
    if(!lod)letters(m,0,1.906,.594,1.146,.157,active?'SERVING':'HAWKER',white);
    for(let j=0;j<5;j++)badge(m,(j-2)*.172,1.762,.593,.06,j<stars?gold:steel,5);
    m.group(.927,0,.558,0,()=>{
      for(const d of sides)for(const k of sides)m.rod(d*.149,.034,k*.149,d*.109,.591,k*.109,.028,red,6);
      m.lathe([[.553,.177,.177,brick],[.579,.239,.239,red],[.619,.244,.244,red],
        [.652,.206,.206,red],[.652,0,0,red]],14,true);
    });
  }
  awning(m,0,hawk?1.663:1.828,-.291,1.847,hawk?.656:.835,empty?stone:c,lod);
  if(!lod)for(const d of sides) {
    if(iron)loop(m,d*.509,.214,.424,.197,.197,.032,navy,9);
    else if(hawk||!['drinks','noodles'].includes(kind))lantern(m,d*.78,1.209,.312,.101,c);
  }
  if(empty)for(let j=0;j<3;j++)m.box(0,.854+j*.071,.081,1.134,.063,.411,j%2?teak:wood);
}
function steam(m,t) {
  vapour(m,-.437,1.145,.147,.302,.114,t);
  vapour(m,.203,.964,.274,.246,.067,t+.791);
}
function grill(m,t){
  vapour(m,-.338,1.045,.12,.369,.117,t,true);
  vapour(m,.227,1.03,.036,.383,.129,t+2.437,true);
}

function safe(m,id,lod,empty) {
  const arcane=id==='rift_treasury',sky=id==='observatory_chest';
  const c=arcane?0x6a3377:sky?navy:stone;
  if(id==='smugglers_hold'){
    crate(m,-.169,0,-.048,.769,teak);
    cask(m,.461,0,.208,.191);
    if(!empty){
      m.block(-.169,.795,-.043,.799,.064,.819,jade);
      m.box(-.424,.739,.338,.317,.137,.054,jade);
      m.rod(-.519,.839,-.44,-.191,.839,.338,.036,brass);
      if(!lod)lantern(m,.422,.559,.239,.106,gold);
    }
  } else {
    chest(m,c,empty?slate:sky?gold:brass,empty?steel:gold,false);
    if(id==='temple_vault'){
      for(const s of sides)m.box(.574*s,.42,0,.115,.791,.77,stone);
      roof(m,.796,1.384,1.055,.213,brick,brass,.5,lod);
    }
    if(!empty&&sky){
      m.rod(0,.96,-.141,.26,1.162,.122,.063,gold,9);
      loop(m,0,.446,.412,.156,.156,.026,gold,14);
      badge(m,0,.45,.431,.113,gold,6);
    }
    if(!empty&&sky)for(let j=0;j<5;j++)badge(m,j*.191-.382,.952+.116*Math.sin(j*.886),0,.112,gold,4);
    if(arcane&&!empty){
      m.frustum(0,1.093,0,.199,0,.352,0xc978fa,5);
      m.frustum(0,.863,0,.134,.199,.109,0x863ad4,5);
      badge(m,0,.478,.466,.201,0xf794ff,4);
    }
    if(arcane)for(const d of sides){
      m.frustum(.457*d,.895,-.18,.109,.006,.431,empty?stone:0xd169ef,5);
      m.frustum(.55*d,.771,.142,.109,.006,.659,empty?stone:0x702dce,6);
    }
  }
}
export function marketplace(o,lod,game){
  const id=o.objId,empty=!!o.depleted;
  if(id==='seal_cargo_crate')return [m=>{
    crate(m,0,0,0,.912);
    m.box(0,.423,.537,.481,.314,.052,navy);
    letters(m,0,.429,.571,.372,.264,'XII',white);
  },1,.892];
  if(counters[id]){
    const [c,kind]=counters[id],hawk=kind==='hawker';
    const active=hawk&&game?.player?.action?.obj===o&&!!game?.hawker?.isOpen();
    const stars=hawk?game?.hawker?.stars()||0:0;
    const scale=hawk?1.075:o.def.type==='scenery'?.76:.886;
    const smoke=!lod&&!empty&&(kind==='noodles'||kind==='satay'||active);
    const slats=o.def.type==='stall'&&game?.gameHour?Math.round(5*shutterAt(game.gameHour())):0;
    return [m=>kiosk(m,kind,c,lod,empty,stars,active,slats),1.914*scale,(hawk?2.073:1.885)*scale,scale,
      [id,Number(lod),Number(empty),stars,Number(active),slats].join('/'),smoke?kind==='satay'?grill:steam:null];
  }
  if(o.def.type==='stall')return [m=>safe(m,id,lod,empty),1.379,1.1,1,[id,Number(lod),Number(empty)].join('/')];
  return null;
}
