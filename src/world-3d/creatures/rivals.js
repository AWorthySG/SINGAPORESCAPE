// The wandering band, not the town guard. Their gear is attached to the
// striking hand so a flintlock, a dagger and a polearm have different reach.
import {eye,cheek,shade,smile,lock,dark,rose,pearl,gold,sides} from './shapes.js';
import {membrane} from './flight.js';
import {goblin} from './goblin.js';
import {bead,loop,badge} from '../../preview-3d/models/figure.js';
import {leaf,rosette} from '../field/details.js';

const wine=0x982734,red=0xdd3941,brass=0xc4782d,leather=0x73402d,cloth=0xa9602d;
const ink=0x2b2038,bone=0xffe4b6,silver=0xb8cfe4,steel=0x5c7291;
function buckler(m,skeleton){
  m.group(0,0,0,.274,()=>{
    const c=skeleton?0x345b9a:leather;
    m.frustum(0,0,0,.229,.239,.073,brass,16);
    m.frustum(0,.034,0,.211,.209,.054,c,16);
    m.frustum(0,.046,0,.214,.207,.016,gold,16);
    for(let i=0;i<8;i++){
      const a=i*.7854,x=.185*Math.sin(a),z=.185*Math.cos(a);
      if(skeleton)m.rod(0,.072,0,x,.065,z,.009,gold,5);
      else if(!m.coarse&&i<5)m.rod((i-2)*.069,.061,-.137,(i-2)*.069,.061,.137,.007,0x492624,4);
      bead(m,x,.071,z,.015,gold);
    }
    m.frustum(0,.089,0,.087,.079,.049,gold,11);
    m.ellipsoid(0,.119,0,.067,.034,.067,skeleton?brass:0x38d9ca,10,6);
  },1,1.571);
}
function weapon(m,key,hit){
  if(key==='outlaw'){
    m.rod(0,-.096,-.037,0,.11,.032,.039,leather,8);
    m.rod(0,.069,-.117,0,.078,.34,.048,ink,8);
    m.rod(0,.082,.036,0,.083,.268,.052,brass,9);
    m.rod(0,.078,.296,0,.078,.346,.063,gold,9);
    m.rod(0,.078,.347,0,.078,.356,.037,ink,9);
    bead(m,0,.132,-.039,.037,gold);
    if(hit>.746)badge(m,0,.079,.428,.083*(hit-.746)*4,0xffec8e,5);
    return;
  }
  const spear=key==='goblin',fork=key==='imp',tall=spear||fork;
  const length=tall?.478:.354;
  m.rod(0,tall?-.373:-.131,0,0,tall?.336:.137,0,.031,fork?wine:leather,8);
  if(fork) {
    m.curve([[-.148,.466,0,.023,wine],[-.12,.293,0,.023,red],[0,.274,0,.033,red],
      [.125,.301,0,.022,red],[.148,.466,0,.023,wine]],8);
    for(let i=-1;i<=1;i++){
      m.rod(.146*i,.339,0,.146*i,.482,0,.02,wine,6);
      const y=.524-.046*i*i;
      m.frustum(.146*i,y,0,.056,0,.144,0xe84434,6);
    }
  }else{
    const h=spear?.298:.115;
    if(!spear)m.rod(-.097,h,.005,.097,h,.005,.029,brass,7);
    m.frustum(0,h,0,.053,.035,.083,gold,8);
    const point=key==='bandit'?-.088:0;
    m.group(0,h+.029,0,0,()=>{
      m.lathe([[0,.048,.018,steel],[.041,.063,.027,silver],[length*.68,.055,.023],
        [length,.002,.002,pearl,0,0,point]],4);
      m.rod(-.019,.02,.016,point*.386,length*.753,.019,.01,pearl,5);
    },spear?.67:1);
  }
}
function cloak(m,t,hit,c,trim){
  const flap=.088*Math.sin(t*6);
  m.lathe([[.109,.359,.135,trim,-.296+flap-hit*.211],[.146,.35,.134,c,-.288+flap-hit*.211],
    [.341,.305,.149,c,-.207-hit*.145],[.599,.207,.074,c,-.132]],12,true);
  for(const d of sides)m.sweep([[d*.142,.601,-.065,.084,trim],[d*.256,.374,-.213,.087,c],
    [d*.339,.122,-.327-hit*.186,.024]],7);
}
function hat(m){
  m.lathe([[.089,0,0,leather],[.131,.395,.361,brass],[.151,.409,.386,leather],
    [.174,.324,.313,ink],[.216,.278,.251,brass],[.246,.268,.254,leather],
    [.336,.212,.21,leather],[.352,.146,.166],[.337,0,0]],18,true);
  m.curve([[-.145,.201,.221,.019,wine],[-.243,.374,.144,.076,red],[-.419,.456,.112,.059],
    [-.546,.421,.077,.004]],9);
  bead(m,-.141,.206,.216,.043,gold);
}
function head(m,p,c){
  const {key}=p,bandit=key==='bandit',outlaw=key==='outlaw',skeleton=key==='skeleton',toy=key==='toyol';
  if(skeleton){
    m.lathe([[-.226,0,0,bone],[-.213,.132,.144,bone,.069],[-.101,.159,.171,,.076],
      [-.07,.262,.221],[.066,.267,.242],[.183,.217,.206],[.249,.112,.111],[.268,0,0]],15,true);
    for(const d of sides){
      m.ellipsoid(d*.109,.018,.209,.081,.086,.041,dark,11,6);
      m.ellipsoid(d*.093,.008,.249,.028,.034,.013,0x68dae0,6,4);
    }
    m.frustum(0,-.05,.244,.039,0,.062,dark,6);
    m.ellipsoid(0,-.138,.216,.136,.033,.032,dark,8,5);
    for(let j=-2;j<=2;j++)m.block(j*.042,-.123,.241,.037,.042,.029,pearl,.007);
    return;
  }
  if(bandit){
    m.ellipsoid(0,.021,-.03,.317,.308,.302,cloth,13,8);
    m.curve([[0,.178,-.039,.244,cloth],[-.142,.151,-.19,.173,leather],[-.246,.106,-.267,.089],
      [-.308,.031,-.196,.008]],11);
    m.ellipsoid(0,-.012,.169,.246,.228,.117,0xf8ad57,14,7);
    m.ellipsoid(0,-.012,.189,.221,.208,.124,0xffefca,14,8);
    for(const d of sides){
      const a=d*.096;
      m.curve([[a-.041,-.031,.299,.013,ink],[a,.006,.311,.016],[a+.041,-.031,.301,.012]],7);
      cheek(m,d*.144,-.056,.279,.045);
    }
    smile(m,0,-.104,.302,.054,.018);
    badge(m,0,.097,.299,.042,brass);
    return;
  }
  const imp=key==='imp';
  m.ellipsoid(0,0,0,.291,.261,.255,c,15,9);
  for(const d of sides){
    if(!outlaw){
      m.group(d*.207,.017,.025,d*.284,()=>{
        const length=toy?.341:.256;
        m.sweep([[0,0,0,.086,c],[d*.112,.034,0,.098],[d*length,.153,-.031,.003]],9);
        m.tri([0,-.041,.073],[d*.074,.102,.067],[d*length*.856,.123,-.002],toy?0xfa9a52:shade(c,.787));
        if(d>0&&!toy)loop(m,.096,-.06,.045,.024,.036,.01,gold,8);
      });
    }
    if(imp)m.curve([[d*.134,.147,-.009,.091,0x812437],[d*.196,.266,-.052,.056],
      [d*.162,.398,.037,.003]],8);
    if(outlaw){
      const x=.125*d;
      m.curve([[x-.046,0,.236,.016,dark],[x,.043,.251,.019],[x+.046,0,.237,.014]],6);
      lock(m,d*.224,.036,.03,.093*d,-.182,-.042,.102,ink,0x51324b);
    }else{
      eye(m,d*.117,.029,.228,.056,!toy);
      if(!toy)m.frustum(d*.092,-.081,.247,.032,0,.097,bone,6);
      else cheek(m,d*.166,-.026,.21,.049);
    }
  }
  if(outlaw){
    hat(m);
    m.ellipsoid(0,-.109,.096,.286,.128,.166,wine,12,6);
    m.curve([[-.204,-.056,.168,.027,red],[0,-.07,.259,.034],[.226,-.053,.144,.028]],8);
  }else{
    if(!imp&&!p.unarmed)for(let i=-2;i<3;i++){
      lock(m,.069*i,.192,-.011,.032-.014*i,.155-.018*i*i,-.064,.074,
        toy?0xc8cf33:0x453044,toy?0x91ab35:ink);
    }
    if(toy){
      m.ellipsoid(0,-.08,.239,.075,.052,.021,ink,10,6);
      m.ellipsoid(0,-.106,.254,.041,.016,.012,rose,7,4);
    }else smile(m,0,-.096,.247,.077);
  }
}

function mossStone(m,p){
  const {hit,t,step}=p;
  const granite=0x676272,growth=0x779e38,clay=0x99846d;
  const y=.41+.028*Math.abs(step)-hit*.061;
  for(const d of sides){
    const z=d*.156*step,b=.078+.096*Math.max(0,d*step);
    m.rod(d*.161,y,0,d*.183,b,z,.116,granite,8);
    m.block(d*.183,b,z+.069,.241,.169,.255,clay,.049);
    const punch=d===-1?hit:0;
    const hand=[d*(.412-.112*punch),.239+.209*punch+.082*d*step,.18+.389*punch];
    m.sweep([[d*.251,y+.188,.015,.156,granite],[d*.409,y+.051,.057,.17,clay],[...hand,.111]],7);
    m.block(...hand,.275,.232,.263,granite,.077);
    for(let j=-1;j<2;j++)m.block(hand[0]+j*.08,hand[1]-.037,hand[2]+.099,.081,.141,.091,clay,.023);
    m.ellipsoid(d*.353,y+.201,.039,.191,.176,.196,clay,8,5);
    m.ellipsoid(d*.342,y+.324,.052,.167,.069,.157,growth,9,5);
    if(!m.coarse)rosette(m,d*.376,y+.38,.081,.086,growth,5,.79);
  }
  m.lathe([[y-.216,.17,.111,granite],[y-.138,.244,.192],[y+.109,.347,.249,clay],[y+.216,.211,.163],[y+.24,0,0]],8);
  m.group(0,y+.419+.015*Math.sin(4*t),.063+.157*hit,0,()=>{
    m.block(0,0,0,.497,.412,.429,granite,.117);
    m.block(0,-.132,.108,.397,.181,.272,clay,.061);
    m.box(0,-.104,.248,.231,.022,.022,dark);
    for(const d of sides) {
      m.ellipsoid(d*.108,.014,.204,.071,.04,.037,0xffa833,8,5);
      m.group(d*.124,.086,.197,0,()=>m.block(0,0,0,.223,.118,.131,clay,.029),1,0,d*.413);
    }
    m.ellipsoid(-.051,.19,0,.226,.073,.164,growth,9,5);
    rosette(m,.021,.214,0,.142,0x469347,5,.66);
    rosette(m,-.079,.272,.039,.109,gold,6,.345);
    bead(m,-.079,.297,.039,.031,brass);
  },1,.144*hit);
}

export function brute(m,p){
  const {step,hit,key,t,unarmed}=p;
  if(key==='stone_golem')return mossStone(m,p);
  if(key==='goblin'&&p.art!=='wildform_goblin')return goblin(m,p);
  const skel=key==='skeleton',imp=key==='imp',toy=key==='toyol',guard=key==='goblin';
  const outlaw=key==='outlaw',bandit=key==='bandit';
  const skin=p.art==='wildform_goblin'?0xf97d23:outlaw?pearl:bandit?0xffd88e:imp?0xcc3830:skel?bone:guard?0x88bb36:unarmed?p.c:0xbdc637;
  const dress=outlaw?0x46303d:bandit?0x9e562b:imp||toy?skin:leather;
  const y=.442+.038*Math.abs(step)+.016*Math.sin(t*4)-.031*hit;
  for(const d of sides){
    const z=d*step*.14+.048+d*.038;
    const h=.079+Math.max(0,d*step*.105);
    m.sweep([[.089*d,y-.033,0,.081,skin],[.144*d,.234+.026*d*step,z+.039,skel?.04:.061],
      [.151*d,h,z,skel?.034:.056]],7);
    m.ellipsoid(.151*d,h,z+.041,.103,.071,.137,imp||toy||skel?skin:leather,10,6);
    if(skel||toy)for(let i=-1;i<2;i++)m.ellipsoid(.15*d+i*.041,h-.016,z+.149,.026,.032,.061,skin,6,4);
    else m.frustum(.15*d,h+.066,z,.092,.097,.083,dark,9);
  }
  if(outlaw||bandit)cloak(m,t,hit,outlaw?ink:cloth,outlaw?wine:leather);
  m.group(0,y,.071*hit,0,()=>{
    if(p.art==='wildform_goblin') {
      for(let i=0;i<7;i++)leaf(m,0,.572,0,i*.897,.417,0x6b9424,.083,.354);
      bead(m,0,.624,0,.081,0x7dbd43);
    }
    if(skel){
      m.rod(0,-.134,0,0,.242,.061,.051,bone,7);
      for(let j=-1;j<=1;j++)m.curve([[-.186,.104*j+.072,.029,.028,bone],
        [-.127,.077*j+.057,.131,.029],[0,.069*j+.053,.156,.027],[.136,.077*j+.067,.128,.03],
        [.191,.099*j+.074,.03,.026]],7);
      m.ellipsoid(0,-.12,0,.168,.063,.106,bone,11,6);
    }else{
      m.ellipsoid(0,0,.017,.213,.238,.178,dress,12,7);
      if(!imp) {
        if(guard||outlaw||bandit)m.rod(-.131,.177,.123,.145,-.053,.162,.041,brass,8);
        m.frustum(0,-.093,.014,.219,.221,.067,leather,12);
        m.block(0,-.096,.226,.089,.068,.026,gold,.012);
        if(toy&&!unarmed)for(let j=0;j<9;j++)leaf(m,0,-.122,.019,j*.698,.269,0x788333,-.477,.278);
      }
      if(imp)for(const d of sides)membrane(m,d,t*8,0x6a1b37,0xdf433a,0x992331);
      if(outlaw){
        for(const d of sides)m.curve([[0,.133,-.132,.051,red],[-.156,.143,-.267,.056],
          [-.307,.156+.046*d*Math.sin(t*6),-.356,.049,wine],[-.445,.145+.102*d,-.483,.007]],7);
      }
    }
    for(const d of sides) {
      const leading=d<0;
      const prep=p.windup?1:Math.max(0,1-Math.abs((p.swing||0)-.24)*4.11);
      const draw=leading?hit:0;
      const hold=!leading&&(guard||skel);
      const hand=[d*(.304+.057*prep-.084*draw),
        -.017+.061*d*step+(outlaw&&leading?.116:0)+.067*draw+.068*prep,
        (hold?.221:.147)+draw*(guard?.361:.178)+(leading&&guard?-.113*prep:0)];
      const elbow=[.306*d,.06-.071*prep,.016+.051*draw];
      m.curve([[d*.148,.128,0,skel?.034:.083,dress],[...elbow,skel?.031:.068,skin],
        [...hand,skel?.026:.049]],8);
      if(skel)bead(m,...elbow,.048,bone);
      m.ellipsoid(...hand,.084,.079,.079,skin,9,5);
      if(hold)m.group(hand[0],hand[1],hand[2]+.064,0,()=>buckler(m,skel));
      if(leading&&!toy){
        const angle=outlaw?-.013-.278*draw:guard?.83+draw*.814-prep*.76:.386+draw*1.313-prep*.771;
        m.group(...hand,.157,()=>weapon(m,key,hit),1,angle,(outlaw?0:.27)*(1-draw));
      }
    }
    m.group(0,.383-.057*hit,.049+.083*hit,0,()=>head(m,p,skin),1,.146*hit,.045*step);
  },1,.125*hit);
}
