import {toyol} from '../forms/toyols.js';
import {mossCover,cobble,boulderFist} from '../forms/pebbles.js';
import {overburden} from '../forms/strata.js';
import {uniform,helm,plumes} from '../forms/uniforms.js';
import {fittings} from '../forms/hands.js';
// The wandering band, not the town guard. Their gear is attached to the
// striking hand so a flintlock, a dagger and a polearm have different reach.
import {deathMask} from './bone.js';
import {mischief,browLocks} from './fiends.js';
import {contour} from './contour.js';
import {crag} from './masonry.js';
import {closedHand} from '../../preview-3d/models/hands.js';
import {eye,cheek,shade,smile,lock,dark,rose,pearl,gold,sides} from './shapes.js';
import {membrane} from './flight.js';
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
    deathMask(m,p,bone,0x68dae0,.108+p.hit*.463);
    return helm(m,p);
  }
  if(outlaw)plumes(m,p,.189);
  if(bandit&&p.form?.rank>1){
    const {stage,mane,rays}=p.form;
    const fox=stage==='feral'||stage==='wild';
    for(const d of sides){
      if(fox)m.curve([[.139*d,.116,-.016,.092,leather],[.187*d,.231,-.104,.077,cloth],
        [.264*d,.389,-.096,.011,leather]],8);
      else for(let i=0;i<rays;i++)lock(m,.194*d,.137-.049*i,.098,.154*d,.132*mane-.027*i,-.097,
        .054,stage==='elder'?bone:leather,cloth);
    }
  }
  if(bandit){
    m.lathe([[-.268,0,0,leather],[-.222,.214,.223,cloth],
      [-.094,.319,.272,cloth],[.044,.308,.246,cloth,-.023],
      [.193,.246,.201,cloth,-.059,0,-.031],[.274,.161,.169,leather,-.079,0,-.094],
      [.317,.073,.098,cloth,-.11,0,-.18],[.33,0,0,cloth,-.131,0,-.238]],16,true,true);
    for(const d of sides)m.curve([[0,.228,.138,.017,brass],
      [d*.138,.177,.192,.039,cloth],[d*.231,.007,.187,.042,cloth],
      [d*.231,-.111,.156,.029,leather],[d*.084,-.219,.211,.001,brass]],8);
    m.curve([[-.056,.161,-.07,.174,cloth],[-.157,.211,-.163,.131,cloth],
      [-.303,.179,-.217,.086,leather],[-.367,.104,-.203,.033,cloth],
      [-.331,.009,-.164,.001,brass]],10);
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
  if(outlaw){
    contour(m,[[-.281,0,0,0],[-.187,.197,-.146,.171],[-.041,.243,-.203,.231],
      [.127,.219,-.187,.209],[.233,.153,-.128,.073],[.273,0,-.011,-.011]],
      c,{n:16,belly:pearl});
    for(const d of sides){
      const x=.106*d;
      m.curve([[x-.046,0,.236,.013,dark],[x,.043,.251,.017],[x+.046,0,.237,.012]],6);
      for(let i=0;i<3;i++)lock(m,d*.191,.061,.073-i*.084,.078*d,-.192-.039*i,-.06,.076,ink,0x51324b);
    }
    hat(m);
    m.lathe([[-.223,.064,.091,wine,.017],[-.169,.173,.219,wine,.064],
      [-.083,.237,.264,wine,.009],[-.041,.237,.247,red,.018],[-.029,.141,.206,wine,.012]],14,true,true);
    m.curve([[-.22,-.031,.123,.017,red],[0,-.071,.269,.021],[.223,-.039,.118,.016]],8);
  }else{
    mischief(m,p,c,toy,imp);
    if(!imp&&!p.unarmed)browLocks(m,toy?0x91ab35:ink,toy?0xcecf44:0x684029,
      3+Math.floor((p.form?.rays||3)*.43),toy?.106:.051);
  }
}

function mossStone(m,p){
  const {hit,t,step}=p;
  const granite=0x676272,growth=0x779e38,clay=0x99846d;
  const y=.41+.028*Math.abs(step)-hit*.061;
  m.group(0,y,0,0,()=>overburden(m,p));
  for(const d of sides){
    const z=d*.156*step,b=.078+.096*Math.max(0,d*step);
    m.rod(d*.161,y,0,d*.183,b,z,.116,granite,8);
    cobble(m,d*.183,b+.007,z+.048,.143,.101,.163,clay,d);
    if(!m.coarse)for(let j=-1;j<=1;j++)cobble(m,d*.183+.071*j,b-.011,z+.161,.051,.056,.069,granite,j);
    const punch=d===-1?hit:0;
    const hand=[d*(.412-.112*punch),.239+.209*punch+.082*d*step,.18+.389*punch];
    m.sweep([[d*.251,y+.188,.015,.156,granite],[d*.409,y+.051,.057,.17,clay],[...hand,.111]],7);
    boulderFist(m,d,hand,granite,clay,punch);
    crag(m,d*.353,y+.201,.039,.203,.179,.197,clay,.476*d);
    if(!m.coarse)for(let j=0;j<3;j++)crag(m,d*(.249+.076*j),y+.247,.176-.014*j,
      .056,.067,.053,granite,.302*j);
    m.ellipsoid(d*.342,y+.324,.052,.167,.069,.157,growth,9,5);
    if(!m.coarse)mossCover(m,.357*d,y+.353,.053,d===1?.82:.657);
  }
  m.lathe([[y-.216,.17,.111,granite],[y-.138,.244,.192],[y+.109,.347,.249,clay],[y+.216,.211,.163],[y+.24,0,0]],8);
  for(const d of sides){
    cobble(m,d*.134,y+.071,.139,.163,.108,.112,granite,d);
    crag(m,.106*d,y-.064,.121,.105,.089,.101,clay,-.471*d);
  }
  m.group(0,y+.419+.015*Math.sin(4*t),.063+.157*hit,0,()=>{
    crag(m,0,0,-.017,.274,.207,.221,granite,.128);
    crag(m,0,-.131,.109,.224,.104,.151,clay,-.069);
    m.curve([[-.132,-.119,.204,.008,dark],[-.051,-.092,.252,.016,dark],[.081,-.093,.252,.017,dark],[.148,-.121,.19,.006,dark]],6);
    for(const d of sides) {
      m.ellipsoid(d*.108,.014,.204,.071,.04,.037,0xffa833,8,5);
      m.group(d*.124,.086,.197,-d*.231,()=>crag(m,0,0,0,.127,.051,.073,clay,.167*d),1,0,d*.403);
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
  if(key==='toyol'&&!unarmed)return toyol(m,p);
  const skel=key==='skeleton',imp=key==='imp',toy=key==='toyol',guard=key==='goblin';
  const outlaw=key==='outlaw',bandit=key==='bandit';
  const skin=p.art==='wildform_goblin'?0xf97d23:outlaw?pearl:bandit?0xffd88e:imp?0xcc3830:skel?bone:guard?0x88bb36:unarmed?p.c:0xbdc637;
  const dress=outlaw?0x46303d:bandit?0x9e562b:imp||toy?skin:leather;
  const y=(toy?.478:imp?.461:skel?.522:guard?.479:.448)+.038*Math.abs(step)+.016*Math.sin(t*4)-.031*hit;
  for(const d of sides){
    const z=d*step*.14+.048+d*.038;
    const h=.079+Math.max(0,d*step*.105);
    m.sweep([[.089*d,y-.033,0,.081,skin],[.144*d,.234+.026*d*step,z+.039,skel?.04:.061],
      [.151*d,h,z,skel?.034:.056]],7);
    const barefoot=skel||toy||imp;
    m.group(.15*d,h,z,.246*d,()=>{
      if(skel)m.curve([[0,.197,.027,.034,bone],[.016*d,.114,.019,.018,bone],
        [0,.026,.016,.029,bone]],6);
      const boot=barefoot?skin:leather;
      contour(m,[[-.093,0,0,0],[-.062,.057,-.052,.061],
        [.013,.082,-.064,.093],[.081,.096,-.064,.042],[.147,.077,-.049,.027],
        [.191,0,-.028,-.028]],boot,{n:10,belly:barefoot?shade(boot,.841):ink});
      if(barefoot)for(let i=-1;i<=1;i++)m.sweep([[i*.041,-.007,.079,.027,skin],
        [i*.053,-.026,.146,.026,skin],[i*.061,-.031,.201-i*i*.027,.021,imp?bone:skin],
        [i*.064,-.059,.222-i*i*.025,imp?.001:.011,bone]],6,true);
      else m.lathe([[.006,.069,.074,dark],[.078,.087,.068,leather],
        [.112,.102,.086,dark],[.132,.101,.085,brass],[.141,.074,.066,leather]],11,true,true);
    });
  }
  if(outlaw||bandit)cloak(m,t,hit,outlaw?ink:cloth,outlaw?wine:leather);
  m.group(0,y,.071*hit,0,()=>{
    p.bodyTrim?.();
    if(!unarmed&&key!=='toyol')uniform(m,p,dress);
    if(p.art==='wildform_goblin') {
      for(let i=0;i<7;i++)leaf(m,0,.572,0,i*.897,.417,0x6b9424,.083,.354);
      bead(m,0,.624,0,.081,0x7dbd43);
    }
    if(skel){
      m.curve([[0,-.139,0,.04,bone],[0,-.031,-.037,.031,bone],
        [0,.154,-.048,.037,bone],[0,.24,.047,.042,bone]],7);
      for(let j=0;j<6;j++)m.frustum(0,-.104+j*.053,-.031,.053,.046,.026,bone,7);
      for(const d of sides)m.curve([[0,.143,.091,.019,bone],[d*.082,.161,.042,.024,bone],
        [d*.179,.128,.011,.036,bone]],6);
      for(let j=-1;j<=1;j++)m.curve([[-.186,.104*j+.072,.029,.028,bone],
        [-.127,.077*j+.057,.131,.029],[0,.069*j+.053,.156,.027],[.136,.077*j+.067,.128,.03],
        [.191,.099*j+.074,.03,.026]],7);
      m.ellipsoid(0,-.12,0,.168,.063,.106,bone,11,6);
    }else{
      const waist=toy?.151:guard?.186:imp?.124:.203;
      m.lathe([[-.191,0,0,leather],[-.134,waist*.93,.151,dress,.02],
        [-.078,waist,.143,dress,.026],[.003,waist*.904,.136,dress,.014],
        [.098,waist+.044,.163,dress],[.161,waist+.021,.123,dress,.017],
        [.226,.089,.079,skin,.031],[.261,0,0,skin,.031]],14,true,true);
      if(!imp) {
        if(guard||outlaw||bandit)m.rod(-.131,.177,.123,.145,-.053,.162,.041,brass,8);
        m.frustum(0,-.093,.014,.219,.221,.067,leather,12);
        m.block(0,-.096,.226,.089,.068,.026,gold,.012);
        if(toy&&!unarmed)for(let j=0;j<9;j++)leaf(m,0,-.122,.019,j*.698,.269,0x788333,-.477,.278);
      }
      if(imp)for(const d of sides)membrane(m,d,t*8,0x6a1b37,0xdf433a,0x992331,p.form);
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
      m.group(...hand,-d*.24,()=>closedHand(m,d,skin,shade(skin,1.143),!skel),skel?.719:.89);
      if(p.handTrim)m.group(...hand,0,()=>p.handTrim(d));
      if(hold)m.group(hand[0],hand[1],hand[2]+.064,0,()=>buckler(m,skel),.434+.566*(p.form?.fan??1));
      if(leading&&!toy){
        const angle=outlaw?-.013-.278*draw:guard?.83+draw*.814-prep*.76:.386+draw*1.313-prep*.771;
        m.group(...hand,.157,()=>{weapon(m,key,hit);fittings(m,p);},.431+.569*(p.form?.reach??1),angle,(outlaw?0:.27)*(1-draw));
      }
    }
    m.group(0,(skel?.453:.383)-.057*hit,.049+.083*hit,0,()=>{head(m,p,skin);p.headTrim?.();},guard?.936:bandit?.913:1,.146*hit,.045*step);
  },1,.125*hit);
}
