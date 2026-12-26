import { sides,tau,base,plaster,white,cream,teak,wood,sand,brick,gold,glass,sea,
  steel,slate,red,jade,navy,clay,cedar,pillar,roof,dial,lantern,bead,archWindow } from '../ports/masonry.js';
import { awning,basket } from '../ports/trade.js';
import { noodles,fish } from '../city/market.js';
import { cup } from '../city/shops.js';
import { bank } from '../city/vistas.js';
import { court,floors,gable,gateway,sign,pastelRow,sky,teal,peach,blue,pink,lime,orange } from './common.js';

const halls={
  // roof form, trim, upper offices and signature food or detail
  newton:['clerestory',clay,0,'NEWTON'],
  boon_keng:['hip',teal,4,'tea'],
  kovan:['clerestory',teal,0,'KOVAN 209'],
  dakota:['hip',clay,0,'stripes'],
  marymount:['truss',gold,3,'SHUNFU'],
  farrer_road:['gable',clay,0,'fruit'],
  mattar:['triple',jade,0,'coffee'],
  sungei_bedok:['double',brick,0,'seafood'],
  bedok:['hip',orange,3,'satay'],
  mayflower:['gable',teal,4,'MAYFLOWER'],
  maxwell:['gable',red,2,'MAXWELL'],
  jurong_west:['gable',slate,3,'produce'],
  teck_ghee:['hip',clay,4,'tea']
};
function table(m,lod,x,z,serve,trim) {
  m.frustum(x,.327,z,.051,.051,.413,steel,7);
  m.frustum(x,.519,z,.318,.32,.068,trim,10);
  if(!lod){
    for(const s of sides) {
      m.frustum(x+s*.35,.263,z+.115,.046,.039,.212,steel,6);
      m.frustum(x+s*.35,.389,z+.115,.112,.113,.049,red,8);
    }
    if(serve==='coffee'||serve==='tea')cup(m,x,.549,z,cream);
    else if(serve==='seafood')fish(m,x,.608,z,gold,.877);
    else noodles(m,x,.572,z,.642);
  }
}

export function centre(m,lod,id){
  const [shape,tile,offices,food]=halls[id];
  const fruit=['KOVAN 209','fruit','produce'].includes(food);
  court(m,lod,3.677,2.55,sand);
  if(offices){
    floors(m,lod,id==='marymount'?.543:0,1.292,-.718,id==='marymount'?1.676:2.416,.779,offices,5,
      id==='boon_keng'?plaster:white,glass,.421);
  }
  m.group(0,0,-.176,0,()=>{
    m.box(0,.864,-.485,2.989,1.448,.326,wood);
    for(let i=-2;i<=2;i++){
      const x=.589*i;
      m.box(x,.779,-.261,.516,.987,.083,i%2?0xe4712f:brassWall);
      m.box(x,1.257,-.203,.486,.273,.052,i%2?cream:red);
      m.box(x,.387,.067,.557,.424,.472,i%2?brick:clay);
      m.box(x,.607,.071,.568,.047,.493,cream);
      if(!lod) {
        if(fruit)basket(m,x,.633,.071,.221,[red,lime,orange,gold,pink][i+2],lod);
        else noodles(m,x,.636,.078,.591);
      }
    }
    for(let j=-1;j<=1;j++)for(const s of sides){
      if(j===0)continue;
      const x=s*(j>0?1.454:.744);
      pillar(m,x,.421,.158,1.379,.053,brick,gold,false);
      if(!lod)lantern(m,x,1.313,.593,.102,red);
    }
    if(shape==='hip'||shape==='clerestory'){
      roof(m,1.58,3.357,1.564,.486,tile,brick,.312,lod);
      if(shape==='clerestory'){
        m.box(0,2.049,0,1.788,.332,.73,wood);
        roof(m,2.152,2.169,1.102,.34,tile,brick,.349,lod);
      }
    }else if(shape==='truss'){
      m.box(0,1.773,0,3.034,.661,1.395,teal);
      for(let i=-4;i<=4;i++)for(const s of sides)m.rod(.316*i-s*.173,1.481,.723,
        .316*i+s*.172,2.073,.722,.041,gold,5);
      roof(m,2.147,3.317,1.566,.219,0xe89c3e,teak,.272,lod);
    }else{
      const count=shape==='double'?2:shape==='triple'?3:1;
      const w=3.157/count;
      for(let j=0;j<count;j++) {
        const x=(j-(count-1)/2)*w;
        gable(m,lod,x,1.596,-.012,w,1.731,count===1?.873:.59,tile,cream,wood);
        for(let r=0;r<3;r++)m.box(x,1.701+r*.103,.87,(.56-r*.122)*w,.048,.053,teal);
      }
    }
    if(food.length>5&&food===food.toUpperCase())sign(m,0,1.734,.856,food.length>7?1.936:1.604,.436,food,teal);
    if(food==='stripes'||food==='produce'||food==='fruit')awning(m,0,1.591,.692,2.982,.43,fruit?jade:red,lod);
  });
  if(fruit){
    for(let j=-2;j<=2;j++)basket(m,j*.491,.138,.848,.255,[lime,gold,red,orange,jade][j+2],lod);
  }else for(let j=-1;j<=1;j++)table(m,lod,.846*j,.815+.102*(1-j*j),food,j===0?white:gold);
}
const brassWall=0xae632c;

function lau(m,lod) {
  m.frustum(0,.112,0,1.764,1.773,.187,wood,8);
  m.frustum(0,.207,0,1.759,1.753,.075,plaster,8);
  for(let i=0;i<8;i++)m.group(0,0,0,(i+.5)*tau/8,()=>{
    m.box(0,.839,.959,.844,1.241,.133,plaster);
    archWindow(m,0,.246,1.032,.675,1.136,brick,white,true,lod);
    pillar(m,.526,1.274,.144,1.256,.046,teal,gold);
    if(!lod)lantern(m,0,1.202,1.228,.126,gold);
  });
  m.frustum(0,1.439,0,1.756,1.758,.113,teak,8);
  m.frustum(0,1.842,0,1.759,.398,.747,sea,8);
  for(let i=0;i<16;i++)m.group(0,0,0,i*tau/16,()=>{
    const k=i%2?.926:1;
    m.rod(0,1.499,1.754*k,0,2.206,.417*k,.031,cream,5);
  });
  m.box(0,2.413,0,.779,.739,.766,teak);
  for(let j=0;j<4;j++)m.group(0,0,0,j*1.571,()=>dial(m,0,2.419,.387,.242));
  roof(m,2.806,1.076,1.048,.511,sea,teak,.998,lod);
  bead(m,0,3.394,0,.096,gold);
}
function tiered(m,lod) {
  court(m,lod);
  floors(m,lod,0,.154,-.219,3.234,1.436,3,5,plaster,sea,.691,'balcony');
  roof(m,2.298,3.611,1.853,.427,clay,brick,.171,lod);
  for(let j=0;j<3;j++){
    const d=j%2?1:-1;
    for(let i=0;i<=6;i++){
      const x=d*(.601-i*.172)-.671;
      m.box(x,.157+j*.689+i*.114,.746,.195,.126,.469,white);
    }
    m.rod(d*.623-.671,.366+j*.689,.963,-d*.592-.671,1.133+j*.689,.963,.036,wood,6);
  }
  for(let j=0;j<2;j++)basket(m,.629+j*.504,.14,.83,.281,j?gold:orange,lod);
}

function aquarium(m,lod,birds=false) {
  court(m,lod);
  floors(m,lod,0,1.453,-.189,3.109,1.385,2,4,cream,glass,.489);
  m.box(0,.816,-.178,3.051,1.326,1.299,teak);
  for(let j=-1;j<=1;j++) {
    if(birds&&j===1)continue;
    for(let i=0;i<=1;i++){
      const x=j*.883,y=.496+.562*i;
      m.box(x,y,.539,.819,.519,.23,j?blue:sea);
      m.box(x,y-.233,.557,.836,.06,.29,sky);
      m.group(x,y,.679,0,()=>fish(m,0,0,0,i?orange:gold,1.138),1,-1.57);
    }
  }
  if(birds) {
    m.group(.948,.218,.69,0,()=>{
      m.frustum(0,.666,0,.372,.381,1.153,teal,9);
      m.frustum(0,1.352,0,.441,.077,.423,gold,9);
      m.ellipsoid(0,.569,.436,.188,.371,.092,red,9,6);
      bead(m,.061,.864,.458,.177,blue);
      bead(m,.106,.911,.601,.034,navy);
      m.rod(.171,.854,.548,.297,.802,.596,.042,gold,7);
    });
  }
  awning(m,0,1.596,.551,3.051,.489,birds?jade:red,lod);
  if(!birds)sign(m,0,1.629,.957,1.119,.519,'328');
}
function windmill(m,lod) {
  court(m,lod);
  floors(m,lod,.583,.143,-.416,1.946,1.058,3,4,cream,glass,.623);
  awning(m,.523,1.221,.173,1.918,.566,red,lod);
  m.frustum(-.769,1.067,.166,.798,.441,1.935,plaster,10);
  m.frustum(-.762,2.266,.166,.612,0,.52,clay,10);
  archWindow(m,-.747,.154,.913,.43,.681,teak,white,true,lod);
  if(lod)blades(m,0);
}
function blades(m,t) {
  m.group(-.758,2.197,.849,0,()=>{
    for(let j=0;j<4;j++)m.group(0,0,0,0,()=>{
      m.box(0,.652,0,.168,1.29,.064,brick);
      m.box(.105,.881,0,.174,.791,.066,cream);
      for(let k=0;k<4;k++)m.box(.074,.526+.221*k,.04,.262,.046,.036,wood);
    },1,0,j*1.5708);
    bead(m,0,0,.047,.129,gold);
  },1,0,.75+t*.522);
}

export const highStreet={
  ...Object.fromEntries(Object.entries(halls).map(([id,[,,rows]])=>
    [id,[(m,l)=>centre(m,l,id),3.739,Math.max(2.561,1.443+rows*.421)]])),
  shenton_way:[lau,3.596,3.508],taman_jurong:[tiered,3.831,2.825],
  holland_village:[windmill,4.116,3.518,1,blades],
  jalan_besar:[(m,l)=>pastelRow(m,l,[peach,sky,pink],true,brick,true),3.822,2.896],
  aljunied:[(m,l)=>pastelRow(m,l,[plaster,teal,peach],true),3.813,2.871],
  clementi:[aquarium,3.787,2.657],serangoon_north:[(m,l)=>aquarium(m,l,true),3.823,2.68],
  sixth_avenue:[(m,l)=>{
    court(m,l);floors(m,l,0,.153,0,3.224,1.652,4,6,plaster,glass,.608);
    gateway(m,l,0,.852);sign(m,0,1.272,1.117,2.468,.434,'GUTHRIE HOUSE',teal);
  },3.851,2.794]
};
