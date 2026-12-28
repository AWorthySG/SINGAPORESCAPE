import {badge,bead,brass,gleam,gold,ink,leather,loop,pearl,sides,silver,steel} from '../../preview-3d/models/figure.js';
import {flower,leaves} from '../../preview-3d/models/headwear.js';

const cream=0xffde94,leaf=0x598d26,scarlet=0xe33526,brown=0x743117;
function tray(m,c=brass) {
  m.block(0,-.099,0,.539,.046,.322,c,.018);
  for(const d of sides){
    m.block(0,-.07,d*.159,.532,.059,.021,brown,.009);
    m.block(d*.254,-.067,0,.031,.061,.328,brown,.006);
  }
}
function cakes(m,id) {
  const egg=id==='johor_bahru_guide',c=egg?0xd89537:gold;
  tray(m,egg?steel:cream);
  for(let i=-1;i<=1;i++)for(const d of sides){
    const x=i*.159,z=d*.074;
    if(egg){
      m.ellipsoid(x,-.013,z,.078,.068,.069,c,9,5);
      m.ellipsoid(x,.028,z,.049,.027,.051,gleam,8,4);
      for(let j=-2;j<=2;j++)
        m.rod(x+j*.026,-.034,z+d*.042,x+j*.028,.005,z+d*.058,.006,brass,5);
    }else {
      m.block(x,-.024,z,.139,.104,.134,i===0?0xf5a732:c,.014);
      m.block(x,.021,z,.114,.029,.113,gleam,.009);
    }
  }
}
function folded(m,c,trim) {
  m.block(0,.016,0,.46,.329,.046,c,.012);
  for(const d of sides)m.rod(.209*d,-.142,.026,.209*d,.169,.026,.014,trim,5);
  for(let i=-2;i<3;i++)for(const d of sides)
    m.group(i*.075,.015+.067*d,0,0,()=>flower(m,0,0,.028,.039,trim));
  for(let j=-5;j<6;j++)m.rod(j*.039,-.141,.009,j*.039-.009,-.205,.011,.008,gold,5);
}
function tin(m){
  m.block(0,-.017,0,.473,.173,.286,steel,.022);
  m.block(0,-.002,.107,.424,.113,.079,silver,.013);
  m.group(0,.039,-.133,0,()=>{
    m.block(0,.144,0,.466,.296,.051,steel,.021);
    m.block(0,.144,.024,.405,.25,.02,silver,.009);
  },1,-.731);
  for(let j=-2;j<3;j++){
    m.block(.078*j,.072,0,.068,.123,.156,cream,.006);
    m.box(.078*j,.077,.083,.064,.062,.011,pearl);
    bead(m,.078*j,.075,.088,.014,brass);
  }
}
function flask(m,k){
  const blue=k==='town_ubin_siew';
  m.group(.102,0,0,.25,()=>{
    m.lathe([[-.136,.1,.09,steel],[-.115,.154,.128,blue?0x2c91bd:0xd19534],[.016,.161,.132,blue?0x35bef5:gold],
      [.113,.067,.061,silver],[.169,.064,.056,ink],[.196,.089,.082,silver],[.213,.086,.077]],12,true,true);
    m.rod(.034,.189,0,.171,.183,.021,.027,steel,7);
    loop(m,.081,.155,.081,.053,.042,.011,pearl);
  });
  m.block(-.171,-.068,.024,.152,.336,.096,pearl,.026);
  for(const d of sides)m.box(-.178+.041*d,-.072,.074,.013,.304,.013,0xc9a4bb);
}
function harvest(m){
  tray(m,0x693124);
  for(let j=-2;j<3;j++){
    const x=j*.091;
    m.frustum(x,-.003,.009,.048,.051,.106,0x62352a,6);
    leaves(m,x,.044,.009,.615+.091*Math.sin(2.1*j));
  }
}
export function speciality(m,s) {
  const {id}=s;
  switch(id){
    case 'farmer': {
      m.lathe([[-.133,.124,.104,0xb2612d],[-.097,.177,.131,0xf3b34b],
        [.044,.181,.147,cream],[.148,.084,.067,0xf6be4b],[.193,.146,.098,cream],[.217,0,0]],13,true,true);
      m.frustum(0,.146,0,.107,.104,.032,leather,10);
      leaves(m,0,-.062,.129,.694);break;
    }
    case 'johor_bahru_guide':cakes(m,id);break;
    case 'town_temasek_prakash':{
      tray(m,0x84412c);
      m.block(0,-.057,0,.462,.026,.271,0xdaa969,.009);
      for(const d of sides) {
        m.group(.103*d,-.021,.014,.83*d,()=>{
          m.lathe([[-.039,.066,.051,brown],[-.011,.084,.066,0xd87d42],[.015,.098,.073,cream],
            [.029,.098,.073,0xa64b32],[.03,.083,.061,leather],[.006,.058,.046,brown]],7,true);
          m.rod(-.041,.031,.055,.032,.036,.063,.007,0x87643b,5);
        });
      }
      m.group(.016,.021,.073,.213,()=>{
        m.rod(-.16,0,0,.087,0,0,.013,leather,6);
        m.rod(.076,0,0,.117,0,0,.017,steel,7);
        m.rod(.113,0,0,.178,0,0,.022,pearl,8);
      });
      break;
    }
    case 'town_kampong_salma':case 'homecoming_town_kampong_salma':
      tray(m);
      for(let j=-1;j<=1;j++){
        const c=j===0?0xe86996:j>0?0xfabc32:0x76be54;
        m.block(j*.15,-.009,0,.135,.123,.188,c,.023);
        for(const y of [-.024,.027])m.block(.15*j,y,0,.137,.019,.187,cream,.009);
        m.ellipsoid(.15*j,.061,0,.056,.014,.064,pearl,9,5);
      }
      break;
    case 'town_temasek_meiqi':
      for(const [x,y,r] of [[-.053,.078,.033],[.043,.069,.042],[.012,-.024,.049],[-.112,.002,.031],[.105,-.033,.037],[-.066,-.042,.047]]){
        m.rod(x-.312,y-.069,r,x+.323,y+.079,r-.03,r,brown,8);
        m.rod(x+.296,y+.072,r-.028,x+.33,y+.082,r-.03,r*.837,cream,7);
      }
      for(const d of sides)m.group(.134*d,.031*d,.023,1.571,()=>loop(m,0,0,0,.131,.111,.016,gold,11),1,.216);
      break;
    case 'town_temasek_ming':
      m.lathe([[-.13,.093,.093,brown],[-.112,.116,.116,brass],[-.08,.126,.126,0xb95834],
        [.052,.151,.151,0xd57140],[.102,.154,.154,0xffb967],[.113,.159,.159,brass],
        [.128,.169,.169,0xe49559],[.13,.151,.151,brown],[.097,.138,.138,brown],[-.058,.115,.115,leather]],22,true);
      m.group(.166,.013,0,0,()=>loop(m,0,0,0,.063,.08,.021,brass,12));
      break;
    case 'pekanbaru_shop':case 'rq_zainab':folded(m,0x9d2831,id==='rq_zainab'?0xff7734:cream);break;
    case 'town_kranji_muthu':tin(m);break;
    case 'town_ubin_siew':flask(m,id);break;
    case 'town_kranji_nasreen':case 'town_ubin_aminah':harvest(m);break;
    case 'town_marina_jolene':
      for(let j=0;j<3;j++)m.group(0,-.083+j*.136,0,.134*j,()=>{
        const w=.413-j*.042;
        m.block(0,0,0,w,.137,.238,[0xd87934,leaf,gold][j],.014);
        m.block(0,.044,0,w+.012,.046,.243,[brass,0x729538,cream][j],.009);
        m.block(0,.001,.123,.071,.047,.017,pearl,.008);
      });
      break;
    case 'town_changi_adeline':
      tray(m);
      for(let j=-1;j<=1;j++){
        const x=j*.174;
        m.lathe([[-.067,.078,.071,ink,0,0,x],[-.023,.079,.074,[leaf,gold,scarlet][j+1],0,0,x],
          [.112,.074,.069,silver,0,0,x],[.153,.036,.032,pearl,0,0,x],[.188,.034,.029,ink,0,0,x],[.201,0,0,ink,0,0,x]],9,true);
      }
      break;
    case 'johor_bahru_shop':case 'batam_hawker':
      m.ellipsoid(0,-.079,0,.269,.029,.189,pearl,12,4);
      for(const d of sides)m.group(d*.102,.01,0,.52*d,()=>{
        m.block(0,0,0,.177,.149,.153,leaf,.033);
        m.box(0,0,0,.031,.154,.162,cream);
        m.box(0,.006,0,.187,.026,.161,0xbbe76a);
        leaves(m,0,.074,0,.51);
      },1,0,-.236*d);
      break;
    case 'village_tanjung_pinang_angler':{
      m.ellipsoid(0,.015,0,.228,.124,.103,0x4e93c4,11,6);
      m.ellipsoid(.002,-.029,.007,.217,.087,.112,0xc1dce4,11,5);
      for(const d of sides) {
        m.tri([-.16,.006,0],[-.307,.123*d,0],[-.269,.003,.029],0x3d6386);
        bead(m,.146,.047,d*.086,.029,ink);
        bead(m,.141,.057,d*.11,.009,pearl);
        m.tri([-.037,.027,d*.104],[-.088,-.054,d*.146],[.056,-.024,d*.103],steel);
      }
      break;
    }
    case 'town_chinatown_beng':
      m.block(0,0,0,.432,.343,.229,brown,.021);
      for(let i=-1;i<2;i++){
        m.block(0,.104*i,.11,.388,.087,.03,brass,.009);
        bead(m,0,.104*i,.147,.02,gold);
      }break;
    case 'town_marina_maya':case 'rq_goh':case 'town_transit_suhana':case 'village_melaka_clerk':
      m.block(0,.032,0,.291,.383,.037,leather,.008);
      m.box(0,.037,.024,.252,.332,.018,pearl);
      for(let j=-1;j<3;j++)m.box(-.012,.056*j,.036,.171-.011*j,.009,.009,steel);
      m.block(0,.213,.037,.113,.052,.039,silver,.006);
      m.rod(.083,-.093,.066,.236,.154,.053,.017,gold,6);break;
    case 'town_ubin_hassan':
      m.group(0,0,0,0,()=>{
        m.block(0,0,0,.202,.661,.087,brass,.019);
        for(let i=-2;i<3;i++)m.rod(i*.037,-.301,.046,i*.037,.299,.046,.006,cream,5);
      },1,.084,-.592);break;
    case 'town_punggol_han':
      m.frustum(0,0,0,.118,.166,.181,0xc3743d,11);
      m.frustum(0,.081,0,.181,.178,.051,0xec9c51,11);
      leaves(m,0,.109,.013,1.05);break;
    case 'town_kranji_jit':
      tray(m);
      for(let j=-1;j<=1;j++){
        const x=j*.166;
        m.frustum(x,.018,0,.071,.063,.173,0xb16920,10);
        m.frustum(x,.069,0,.065,.061,.067,pearl,10);
        m.frustum(x,.13,0,.064,.064,.047,steel,10);
        badge(m,x,.004,.076,.037,gold,5);
      }break;
    default:return false;
  }
  return true;
}
