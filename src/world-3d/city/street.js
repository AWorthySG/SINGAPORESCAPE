import {
  badge,bead,blossom,brass,brick,cedar,clay,cream,crate,glass,gold,ink,jade,
  loop,navy,paver,plank,plaster,red,roof,rosette,
  sand,sea,sides,slate,steel,stone,tau,teak,white,wood,
} from '../ports/masonry.js';
import { durian } from '../../preview-3d/models/tools.js';
import { cycle,wheel } from '../ports/quarters.js';
import { basket } from '../ports/trade.js';
import { umbrella } from './shore.js';

const yellow=0xfdb34a,rose=0xf24c87,pink=0xff9cd5,leaf=0x89c343;

function moss(m,x,y,z,lod,c=leaf){
  for(let j=0;j<(lod?2:4);j++)
    m.ellipsoid(x+.057*j,y+.027*Math.sin(j*2),z+.033*Math.cos(j),.078,.059,.067,j%2?jade:c,6,4);
}
function dryWall(m,lod,old=false) {
  for(let j=0;j<3;j++)for(const d of sides){
    const v=j%2?.051:-.043;
    const w=.489-v*d;
    const y=.151+j*.279;
    if(old&&j===2&&d<0)continue;
    const c=[0xab9180,0x95776a,0xb69987,0xddb582][(j+(d>0?1:0))%4];
    m.group(.499*d-w*d*.5,y,0,0,()=>m.block(0,0,0,w,.296,.46,c,.05),1,0,old?d*.067:0);
  }
  moss(m,-.026,.84,.089,lod);
  if(!lod)for(let i=0;i<5;i++)
    moss(m,-.179+.15*Math.sin(i),.821-.16*i,.237,lod);
}
function plankFence(m,lod) {
  for(const x of [-.411,.409]){
    m.box(x,.426,.049,.131,.841,.143,cedar);
    m.frustum(x,.932,.049,.108,0,.188,wood,4);
    if(!lod)for(const h of [.292,.623])bead(m,x,h,.124,.031,steel);
  }
  for(const y of [.284,.607])m.block(0,y,-.04,1,.141,.123,wood,.019);
  moss(m,-.47,.046,.149,lod);
}
function railing(m,lod,corner=false) {
  const piece=()=>{
    m.box(0,.363,0,.994,.512,.032,0x59aeb9);
    for(const h of [.087,.674])m.box(0,h,0,1.027,.061,.082,h<.31?steel:cedar);
    if(!lod)for(const x of [-.321,.132])plank(m,x,.15,.021,x+.241,.548,.021,.048,.017,0xa5ecf1);
    for(const d of sides){
      m.frustum(d*.469,.357,0,.046,.054,.69,slate,7);
      for(const h of [.081,.701])m.frustum(d*.469,h,0,.076,.076,.062,cream,7);
    }
  };
  if(corner){
    m.group(0,0,.436,0,piece);
    m.group(.436,0,0,1.571,piece);
  }else piece();
}
function guide(m,lod,trail=false) {
  m.frustum(0,.684,0,.071,.057,1.379,wood,7);
  for(let j=0;j<3;j++){
    const h=.585+.309*j;
    m.group(.039,h,.087,0,()=>{
      m.block(0,0,0,.613,.225,.097,cedar,.029);
      for(const s of sides)m.tri([.293,.116,.051*s],[.451,0,.051*s],[.293,-.116,.051*s],sand);
      if(!lod){
        for(const d of sides)bead(m,d*.248,0,.047,.019,steel);
        if(trail&&j!==2){
          const col=j?glass:jade;
          m.tri([-.172,-.051,.056],[-.028,.077,.056],[.062,-.051,.056],col);
          m.tri([.012,-.051,.056],[.077,.031,.056],[.157,-.051,.056],col);
        }else badge(m,0,0,.068,.094,jade,5);
      }
    },1,0,j%2&&!trail?3.228:.059);
  }
  rosette(m,0,.031,0,.307,leaf,6,.811);
}
export function stool(m,c=red) {
  m.frustum(0,.409,0,.244,.231,.078,c,10);
  m.frustum(0,.453,0,.091,.074,.016,c===red?brick:sand,8);
  for(const i of sides)for(const j of sides){
    m.rod(.172*i,.038,.177*j,.111*i,.397,.121*j,.043,c,5);
    m.rod(.144*i,.17,.143*j,-.143*i,.17,.143*j,.023,c,4);
    if(i===1)m.rod(.143*j,.17,-.145,.143*j,.17,.142,.025,c,5);
  }
}
function signboard(m,lod) {
  m.frustum(-.298,.801,0,.054,.045,1.62,navy,7);
  m.rod(-.298,1.543,0,.494,1.543,0,.043,navy,7);
  m.rod(-.303,1.25,0,.041,1.551,0,.024,sea,5);
  for(const x of [-.12,.348])m.rod(x,1.548,0,x,1.38,0,.024,gold,6);
  m.block(.112,1.033,0,.62,.781,.111,gold,.051);
  m.block(.112,1.034,0,.571,.712,.139,brick,.055);
  if(!lod)for(const s of sides){
    badge(m,.108,1.02,.072*s,.168,gold,4);
    for (const j of sides)m.box(.112,1.303,.081*j,.413,.028,.019,plaster);
  }
}
function boxBank(m,lod) {
  for(const s of sides){
    m.box(.359*s,.292,0,.091,.577,.103,sea);
    m.block(.359*s,.049,0,.161,.092,.189,slate);
  }
  m.block(0,.776,0,1.064,.577,.346,0x236049);
  m.block(0,1.043,0,1.138,.102,.415,0x478652);
  for(let j=-1;j<=1;j++)for(let h=0;h<2;h++){
    const x=j*.329,y=.629+h*.239;
    m.box(x,y,.187,.306,.211,.047,0x51934b);
    m.box(x,y+.054,.216,.194,.026,.026,ink);
    if(!lod)bead(m,x-.086,y-.047,.211,.024,gold);
  }
}
function vehicle(m,lod,sell=false) {
  const c=sell?wood:0xffcc84;
  for(const d of sides){
    wheel(m,.064,.28,.319*d,.249,ink);
    m.rod(-.433,.116,.196*d,-.395,.473,.193*d,.039,c,5);
    m.rod(.455,.526,.211*d,.893,.726,.207*d,.035,teak,6);
  }
  m.block(0,.534,0,1.037,.376,.533,c,.053);
  for(const y of [.382,.688])m.box(0,y,0,1.086,.079,.571,sell?cedar:sea);
  if(sell){
    for(let j=0;j<6;j++){
      const x=(j%3-1)*.306,y=j>2?.966:.781,z=j>2?-.112:.117;
      if(lod)m.ellipsoid(x,y,z,.168,.173,.187,leaf,7,4);
      else m.group(x,y,z,0,()=>durian(m,.168),1,.14,j*.534);
    }
    m.ellipsoid(.163,.862,.203,.189,.139,.145,cream,9,5);
    m.ellipsoid(.168,.857,.301,.137,.088,.094,yellow,8,5);
  }else{
    m.group(-.14,.614,0,0,()=>umbrella(m,rose,lod),.899);
    m.rod(.122,.697,.177,.189,.887,.174,.016,navy,5);
    for(let j=-1;j<=1;j++)bead(m,j*.096,.559,.281,.091,j===1?rose:j?jade:white);
    for(const d of sides)m.box(.863,.583,.22*d,.117,.259,.093,d===1?pink:cream);
  }
}

function bike(m,lod,cab=false){
  m.group(0,0,cab?-.236:0,0,()=>cycle(m,0,0,0,true,jade),1);
  basket(m,.576,.64,cab?-.293:-.058,.171,leaf,lod);
  if(!lod)for(let j=-1;j<=1;j++)blossom(m,.57+j*.114,.858+.052*Math.cos(j*3),cab?-.232:.02,.084,j?rose:gold);
  if(!cab)return;
  const x=-.263;
  wheel(m,x,.294,.573,.272,ink);
  m.block(x,.428,.268,.673,.136,.613,jade);
  m.block(x,.604,.261,.571,.154,.563,red);
  m.block(x-.272,.773,.255,.123,.391,.504,red);
  for(const d of sides){
    m.box(x,.756,.271+d*.282,.576,.053,.037,brass);
    m.rod(x,.467,.24*d,x,.481,-.248,.044,navy,5);
    m.rod(x+.337,.512,.259*d,x+.337,.467,-.235,.039,navy,6);
  }
  for(const d of sides)m.rod(x-.279,.691,.26+.244*d,x-.371,1.206,.26+.301*d,.034,wood,5);
  m.group(x-.124,1.214,.261,0,()=>umbrella(m,gold,lod),.565);
  m.rod(x-.399,1.19,.246,x-.126,1.94,.251,.044,wood,5);
  if(!lod)for(let i=0;i<6;i++){
    const a=tau*i/6;
    blossom(m,x-.112+.329*Math.sin(a),1.986,.262+.318*Math.cos(a),.089,i%2?jade:rose);
  }
}

function goods(m,lod,rice=false) {
  if(rice)for(let i=-2;i<=2;i++)m.box(i*.212,.06,0,.203,.106,.928,cedar);
  for(let i=0;i<3;i++){
    const x=i===2?0:i?-.256:.256,z=i===2?-.177:.193;
    if(rice){
      const y=i===2?.568:.312;
      m.ellipsoid(x,y,z,.257,.208,.26,sand,9,5);
      m.frustum(x,y+.182,z,.177,.229,.119,cedar,9);
      m.ellipsoid(x,y+.217,z,.173,.052,.176,white,8,4);
      if(!lod)for(let j=0;j<7;j++)bead(m,x+.125*Math.cos(j),y+.247,z+.106*Math.sin(j),.029,cream);
    }else{
      crate(m,x,.044,z,.433);
      if(i===2){
        rosette(m,x,.421,z,.413,leaf,8,.674);
        rosette(m,x,.467,z,.246,jade,8,.947);
      }else{
        for(let j=0;j<(lod?2:5);j++) {
          const ax=x-.139+(lod?.213:.064)*j;
          if(i)m.rod(ax,.441,z+.131,ax-.036,.554,z-.094,.04,red,5);
          else m.ellipsoid(ax,.497,z,.053,.068,.158,yellow,7,4);
        }
      }
    }
  }
}
function dried(m,lod) {
  for(let j=0;j<3;j++) {
    const x=j===2?0:j?.281:-.281,z=j===2?-.214:.212;
    basket(m,x,0,z,.237,[clay,glass,teak][j],lod);
    if(lod)continue;
    for(let i=-1;i<=1;i++){
      if(j===2)badge(m,x+.114*i,.331,z+.081,.05,cream,4);
      else if(j)m.ellipsoid(x+.114*i,.322,z,.04,.041,.158,steel,6,3);
      else loop(m,x+.115*i,.306,z+.106,.046,.072,.021,red,8);
    }
  }
}
function seat(m,lod){
  m.group(0,0,0,.24,()=>{
    for(const d of sides){
      m.rod(.253*d,.463,-.141,.307*d,.983,-.267,.039,cedar,6);
      for(const q of sides)m.rod(.273*d,.025,.218*q,.226*d,.456,.187*q,.042,wood,6);
      m.curve([[.227*d,.446,.188,.035,cedar],[.262*d,.647,.233,.039,cedar],
        [.285*d,.726,-.072,.041,cedar],[.262*d,.711,-.256,.038]],6);
    }
    m.group(0,.792,-.237,0,()=>{
      m.ellipsoid(0,0,0,.357,.42,.054,0xc5893e,11,6);
      loop(m,0,0,.024,.351,.416,.047,wood,16);
      if(!lod)for(let j=-2;j<=2;j++)m.rod(.094*j,-.232,.063,.103*j,.314,.064,.019,plaster,5);
    },1,-.185);
    m.block(0,.433,0,.561,.104,.547,wood);
    m.block(0,.509,.018,.518,.124,.51,cream,.061);
    blossom(m,0,.557,.264,.098,rose);
  });
}

function bench(m,lod,board=false) {
  if(board){
    m.frustum(0,.329,0,.174,.131,.632,steel,10);
    m.frustum(0,.647,0,.427,.42,.085,paver,16);
    for(const d of sides)m.group(0,0,0,d*1.571,()=>{
      for(let i=-2;i<=2;i++)m.group(0,0,0,.25*i,()=>{
        m.box(0,.217,.682,.216,.398,.241,stone);
        m.block(0,.427,.701,.237,.079,.268,cream);
      });
    });
    if(lod)return;
    for(let x=-3;x<3;x++)for(let z=-3;z<3;z++)
      m.box(.076*(x+.5),.692,.076*(z+.5),.077,.012,.077,(x+z)%2?slate:white);
    for(const s of sides)for(let j=-1;j<=1;j++)m.frustum(j*.152+.038*s,.711,s*.187,.028,.027,.033,s>0?red:ink,7);
    return;
  }
  for(const d of sides){
    m.block(.614*d,.211,0,.161,.428,.54,stone);
    m.group(.611*d,.584,-.194,0,()=>m.block(0,0,0,.143,.645,.145,cream),1,-.17);
  }
  for(let j=-1;j<=1;j++){
    m.block(0,.398,j*.141,1.456,.089,.126,cedar,.018);
    m.block(0,.671+.118*j,-.201-j*.028,1.461,.115,.083,j===1?cedar:wood,.018);
  }
}
function truss(m,lod) {
  for(const s of sides){
    m.box(s*.388,.714,0,.093,1.391,.089,wood);
    m.box(s*.368,.959,0,.062,.077,.746,teak);
    m.rod(s*.388,.436,0,s*.381,.88,.29,.042,cedar,6);
    m.rod(s*.388,.449,0,s*.388,.88,-.29,.042,cedar,6);
  }
  m.block(0,.961,0,1.022,.114,.75,wood);
  m.box(0,1.293,-.251,.756,.63,.059,teak);
  m.box(0,1.342,-.201,.548,.258,.064,ink);
  roof(m,1.583,1.192,1.083,.343,cedar,wood,.209,lod);
  if(!lod)for(let j=-2;j<=2;j++)m.box(j*.17,.897,.334,.152,.099,.046,cedar);
}
function bale(m,lod){
  m.group(0,.433,0,.259,()=>{
    m.frustum(0,0,0,.421,.414,.589,yellow,15);
    for(const d of sides){
      m.frustum(0,.147*d,0,.438,.443,.054,brass,15);
      for(let j=0;j<(lod?2:4);j++){
        m.frustum(0,.303*d+j*.006*d,0,.382-.088*j,.386-.088*j,.022,j%2?0xfcd365:0xda841c,14);
      }
    }
  },1,1.571);
}
function trough(m,lod){
  m.block(0,.193,0,1.059,.362,.769,stone,.084);
  m.block(0,.367,0,.871,.037,.617,0x39a8c8,.018);
  for(const d of sides){
    m.box(0,.376,d*.327,1.043,.092,.083,paver);
    m.box(d*.497,.376,0,.094,.09,.725,paver);
  }
  m.block(.324,.465,-.319,.254,.872,.198,stone);
  m.curve([[.324,.801,-.28,.044,brass],[.325,.782,-.041,.042,brass],[.326,.652,.042,.048,brass],[.324,.606,.042,.038]],8);
  if(!lod){
    m.box(.324,.852,-.081,.171,.046,.041,gold);
    m.rod(.327,.641,.038,.326,.391,.034,.028,glass,5);
  }
  moss(m,-.489,.041,.317,lod);
}
function log(m,lod) {
  m.group(0,.264,0,.465,()=>{
    m.frustum(0,0,0,.271,.234,1.154,wood,10);
    for(const s of sides){
      m.frustum(0,s*.58,0,.212,.212,.026,sand,10);
      m.frustum(0,s*.595,0,.123,.123,.022,cedar,10);
    }
  },1,0,1.57);
  for(let j=-2;j<=2;j++)moss(m,j*.15-.064,.492,-j*.061,lod);
  if(!lod)for(const s of sides){
    m.frustum(s*.236,.152,.274,.029,.024,.183,cream,6);
    m.ellipsoid(s*.236,.268,.277,.092,.067,.093,red,7,4);
  }
}
function troughPost(m) {
  for(const [y,r,h,c] of [[.093,.214,.143,slate],[.469,.143,.624,cedar],[.521,.152,.296,jade],
    [.829,.143,.147,sand]])m.frustum(0,y,0,r,r,h,c,8);
  badge(m,0,.513,.159,.086,cream,4);
}
function wayLight(m) {
  m.frustum(0,.097,0,.197,.197,.141,slate,10);
  m.frustum(0,.379,0,.139,.131,.491,0xffec9e,10);
  for(const h of [.184,.592,.65])m.frustum(0,h,0,.167,.167,.07,h>.61?steel:sea,10);
}
function undergrowth(m,lod,orchid=false) {
  rosette(m,0,.073,0,.499,jade,lod?5:9,.318,.345);
  rosette(m,0,.119,0,.414,leaf,6,.716,.316);
  for(let i=0;i<(lod?2:4);i++){
    const x=.193*Math.sin(i*1.682),z=.143*Math.cos(i*1.682);
    const y=orchid?.608-.067*i:.296+.104*Math.sin(i);
    if(orchid)m.rod(.012,.119,.034,x,y,z,.017,jade,5);
    blossom(m,x,y,z,orchid?.163:.087,orchid?i%2?rose:pink:white);
  }
}
export const street={
  wall:[dryWall,1,.918],ruin:[(m,l)=>dryWall(m,l,true),1,.881],fence:[plankFence,1,1.041],
  bush:[undergrowth,1,.54],flower:[(m,l)=>undergrowth(m,l,true),.826,.773],
  sign:[guide,.91,1.37],signboard:[signboard,.912,1.618],
  kopitiam_stool:[m=>{m.group(-.226,0,.076,0,()=>stool(m));m.group(.218,0,-.096,0,()=>stool(m,wood));},1,.469],
  trishaw:[(m,l)=>bike(m,l,true),1.58,1.87,.878],bicycle:[bike,1.407,.816,.881],
  push_cart:[vehicle,1.84,2.067],durian_cart:[(m,l)=>vehicle(m,l,true),1.384,1.214],
  letterbox_bank:[boxBank,1.161,1.104],rattan_chair:[seat,.777,1.233],
  vegetable_crates:[goods,1,.795],rice_sacks:[(m,l)=>goods(m,l,true),1,.908],
  dried_goods:[dried,1.12,.467],promenade_rail:[railing,1,.771],
  promenade_rail_corner:[(m,l)=>railing(m,l,true),1,.765],bay_bench:[bench,1.482,.968],
  void_deck_bench:[(m,l)=>bench(m,l,true),1.56,.752],bollard_light:[wayLight,.417,.711],
  fallen_log:[log,1.233,.618],bird_hide:[truss,1.241,1.963],hay_bale:[bale,.947,.91],
  water_trough:[trough,1.09,.936],trail_signpost:[(m,l)=>guide(m,l,true),.879,1.409],
  trail_marker:[troughPost,.448,.898],
};

// Align solid walls and the promenade with their immediate neighbours.
// Extend only the joining half of each side branch at a T-junction.
export function streetFit(o,world) {
  const id=o.objId;
  if(!world||!['wall','ruin','fence','promenade_rail','promenade_rail_corner'].includes(id))return;
  const rail=id.startsWith('promenade'),wall=id==='wall'||id==='ruin';
  const same=(dx,dz)=>{
    const near=world.objectAt(o.x+dx,o.y+dz)?.objId;
    return rail?near?.startsWith('promenade_rail'):wall?near==='wall'||near==='ruin':near===id;
  };
  const mask=(same(1,0)?1:0)|(same(0,-1)?2:0)|(same(-1,0)?4:0)|(same(0,1)?8:0);
  if(!mask||!(mask&10))return;
  if(!(mask&5))return [1.5708];
  return [0,(m,lod)=>{
    for(let i=0;i<4;i++){
      if(!(mask&(1<<i)))continue;
      m.group(0,0,0,i*1.570796,()=>{
        if(rail){
          m.box(.253,.355,0,.512,.53,.036,0x59aeb9);
          m.box(.251,.66,0,.509,.069,.081,cedar);
        }else if(wall) {
          for(let j=0;j<3;j++)m.block(.331,.153+.283*j,0,.341,.289,.429,j===1?stone:paver,.025);
        }else{
          for(const y of [.277,.616])m.box(.247,y,0,.506,.144,.078,wood);
        }
      });
    }
    if(wall){
      m.block(0,.419,0,.429,.836,.464,stone);
      if(!lod)moss(m,-.144,.856,0,lod);
    }else m.box(0,rail?.354:.446,0,.131,rail?.691:.879,.132,rail?slate:cedar);
  },mask];
}
