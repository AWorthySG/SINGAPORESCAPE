import { sides, corners, roof, templeRoof, archWindow, lantern, bench, badge, bead, loop, blossom,
  cream, white, sand, brick, clay, red, wood, teak, jade, slate, navy, steel, gold, brass, glass, ink } from './masonry.js';
import { awning, basket } from './trade.js';
import { facing, mix } from '../../preview-3d/carpentry.js';
import { letters } from '../city/letters.js';

function mug(m,x,y,z,c) {
  m.frustum(x,y+.1,z,.081,.099,.197,c,9);
  m.frustum(x,y+.194,z,.078,.087,.017,teak,9);
  loop(m,x+.094,y+.119,z,.056,.06,.014,c,8);
}
function dish(m,x,y,z,c,kind) {
  m.frustum(x,y+.046,z,.122,.212,.094,c,10);
  m.frustum(x,y+.099,z,.189,.189,.024,kind===3?clay:cream,10);
  for(let j=-1;j<=1;j++){
    m.ellipsoid(x+.085*j,y+.144,z,.046,.051,kind===4?.063:.122,kind===5?jade:kind%2?brick:gold,7,4);
    if(kind===3)m.rod(x+.085*j,y+.166,z-.144,x+.085*j,y+.161,z+.166,.011,sand,6);
  }
}

function table(m,p) {
  const {paint:[tile,flag],index}=p;
  if(index===3||index===4) bench(m,0,.582,0,1.109,.768,wood);
  else {
    m.frustum(0,.109,0,.352,.148,.167,tile,10);
    m.frustum(0,.361,0,.142,.103,.47,flag,8);
    m.frustum(0,.568,0,.548,.561,.107,teak,12);
    m.frustum(0,.624,0,.56,.541,.054,tile,12);
  }
  mug(m,-.263,.646,.081,cream);
  dish(m,.216,.661,.023,cream,index);
}

function hawker(m,p) {
  const {index,lod,paint:[tile,flag,frame]}=p;
  const wheel=index===0||index===2||index===4;
  const stripe=index===0||index===2;
  corners(1.422,.722,(x,z)=>{
    const y=stripe?z>0?1.413:1.822:1.534;
    m.rod(x,.09,z,x,y,z,.042,teak,7);
    if(!lod)m.rod(x,.965,z,x*.748,y-.086,z,.029,frame,6);
  });
  m.block(0,.521,0,1.528,.489,.918,frame,.035);
  m.box(0,.768,0,1.669,.103,1.046,sand);
  m.box(0,.474,.461,1.423,.279,.042,flag);
  if(!lod) {
    const x=wheel?.332:0;
    m.block(x,.487,.507,.741,.212,.051,mix(flag,ink,.47),.022);
    letters(m,x,.487,.539,.663,.131,['BEE HOON','TEH TARIK','KWAY TEOW','TENGGIRI','KERABU','LAKSA'][index],cream);
    m.box(0,.308,0,1.575,.046,.978,brass);
    m.box(0,1.336,-.368,1.462,.081,.116,frame);
    for(const s of sides) {
      m.box(s*.679,.448,.497,.027,.307,.023,gold);
      if(!wheel)m.frustum(s*.608,.148,.35,.063,.054,.278,teak,8);
      if(!wheel)m.frustum(s*.608,.149,-.34,.061,.053,.278,teak,8);
    }
  }
  if(wheel)for(const d of sides) {
    loop(m,-.26,.274,.5*d,.253,.253,.039,teak,12);
    for(let i=0;i<4;i++)m.group(-.26,.274,.5*d,0,()=>m.box(0,0,0,.031,.499,.032,gold),1,0,i*.785);
    bead(m,-.26,.274,.506*d,.067,brass);
  }
  if(stripe)awning(m,0,1.853,-.533,1.833,1.087,index===0?jade:red,lod);
  else roof(m,1.531,1.842,1.113,.371,index===3?glass:index===5?gold:tile,frame,.192,lod);
  if(index===1){
    for(let j=-1;j<=1;j++)mug(m,j*.246-.193,.833,.207,steel);
    m.group(-.275,1.291,.042,0,()=>{
      m.frustum(0,0,0,.093,.115,.22,steel,9);
    },1,.171,-1.197);
    m.rod(-.208,1.244,.081,-.187,1.015,.177,.022,sand,6);
  }else if(index===3) {
    m.box(-.238,.866,.079,.811,.167,.619,slate);
    for(let j=0;j<5;j++) {
      m.rod(-.556+.151*j,.96,-.226,-.556+.151*j,.958,.419,.033,teak,7);
      m.ellipsoid(-.556+.151*j,.966,.031,.064,.056,.241,j%2?jade:clay,7,4);
    }
  }else {
    m.frustum(-.331,.947,.091,.221,.254,.206,index===0?steel:slate,9);
    m.frustum(-.331,1.062,.091,.228,.228,.025,index===5?clay:gold,9);
    m.rod(-.309,1.048,.113,-.582,1.357,.064,.027,wood,5);
  }
  if(index===4)basket(m,.317,.831,.104,.283,cream,lod);
  else dish(m,.36,.833,.127,cream,index);
  if(index===0||index===2)for(let i=-2;i<=2;i++) m.frustum(i*.173,1.466,-.315,.075,.096,.087,cream,8);
}

function branch(m,p) {
  const {paint:[tile,flag,frame],index,lod}=p;
  m.box(0,.36,0,1.496,.726,.82,frame);
  m.box(0,.463,.409,1.241,.32,.104,navy);
  for(let j=-3;j<=3;j++) bead(m,j*.146,.461,.471,.054,gold);
  m.box(0,.726,0,1.552,.087,.836,brass);
  m.box(0,1.024,-.269,1.508,.604,.217,flag);
  corners(1.372,.638,(x,z)=>m.box(x,.989,z,.083,.731,.081,frame));
  if(index%2===0) templeRoof(m,1.295,1.63,.97,.389,tile,brass,lod);
  else roof(m,1.332,1.633,.996,index===3?.634:.358,tile,flag,.429,lod);
  for(let i=-1;i<=1;i++)for(let j=0;j<2+i;j++)m.frustum(.194*i,.811+.051*j,.146,.091,.101,.047,gold,9);
  badge(m,0,1.401,.534,.241,brass,6);
  badge(m,0,1.408,.591,.163,gold);
}

function forge(m,p) {
  const {index,role,paint:[tile,flag,frame]}=p;
  const d=index%2===0?-1:1;
  if(role==='anvil') {
    m.box(0,.236,0,.787,.465,.512,frame);
    m.box(0,.294,.259,.703,.178,.056,flag);
    m.block(0,.489,0,.92,.119,.519,steel);
    m.box(0,.633,0,.433,.221,.378,slate);
    m.block(0,.767,0,.883,.157,.446,steel);
    m.group(.557*d,.784,0,0,()=>m.frustum(0,0,0,.144,.014,.373,steel,7),1,0,-d*1.571);
    m.rod(-.291*d,.871,.013,-.556*d,.529,.238,.039,wood,6);
    m.group(-.291*d,.93,.006,0,()=>m.block(0,0,0,.276,.127,.131,slate),1,0,.523*d);
  } else {
    m.frustum(0,.436,0,.539,.524,.842,index===3?steel:brick,10);
    if(index===1||index===5) {
      m.box(0,.809,0,.994,.337,.816,clay);
      m.box(0,.988,0,.672,.197,.798,tile);
    } else m.ellipsoid(0,.735,0,.526,.414,.525,index===0?jade:tile,11,6);
    m.frustum(0,1.224,0,.196,.179,.401,flag,9);
    m.frustum(0,1.421,0,.226,.236,.093,navy,8);
    archWindow(m,0,.052,.522,.682,.734,ink,gold,true);
    for(let j=-1;j<=1;j++)m.frustum(j*.163,.289,.566,.133,.013,.463-.171*j*j,j?clay:gold,6);
    badge(m,0,.87,.544,.102,gold,4+index%3);
  }
}
function accent(m,p) {
  const {role,paint:[tile,flag,frame],index}=p;
  if(role==='sign') {
    m.frustum(0,.384,0,.072,.071,.784,frame,7);
    m.block(0,.793,0,1.249,.503,.166,gold,.067);
    m.block(0,.794,.021,1.157,.441,.167,flag,.056);
    m.group(0,.801,.118,0,()=>badge(m,0,0,0,.137,cream,4),1,0,.476);
    if(index===4||index===5)roof(m,1.023,1.301,.587,.207,tile,frame,.446,true);
  } else if(role==='bougainvillea_pot') {
    if(index===1||index===4)m.block(0,.207,0,.827,.432,.515,tile);
    else m.frustum(0,.21,0,.23,.426,.422,tile,10);
    badge(m,0,.238,index===1||index===4?.267:.371,.112,gold,5);
    for(let j=-1;j<=1;j++) {
      m.ellipsoid(j*.241,.511,0,.22,.203,.263,jade,7,4);
      blossom(m,j*.219,.664-.063*j*j,.158,.161,j?0xda3178:0xff8682);
    }
  } else {
    m.frustum(0,.17,0,.192,.114,.339,navy,7);
    if(index===3){
      m.frustum(0,.866,0,.149,.081,1.103,clay,8);
      m.frustum(0,.832,0,.153,.122,.248,white,8);
    } else m.frustum(0,.927,0,.062,.048,1.291,frame,7);
    const twin=index===0||index===2;
    for(const d of twin?sides:[1]) {
      const x=twin?.274*d:0;
      if(twin)m.rod(0,1.317,0,x,1.609,0,.041,flag,6);
      if(index===2)lantern(m,x,1.599,0,.122);
      else m.frustum(x,1.661,0,.118,.153,.29,0xffda73,6);
      m.frustum(x,1.879,0,.243,.016,.164,tile,6);
    }
  }
}
export const counterModels={
  bank_booth:[branch,1.672,1.965,.941],hawker_counter:[hawker,1.731,1.734,.88],
  kopitiam_table:[table,1.121,.89],anvil:[forge,1.312,1.034],furnace:[forge,1.163,1.486],
  heritage_lamp:[accent,.86,1.981],bougainvillea_pot:[accent,.938,.861],sign:[accent,1.311,1.294],
};
