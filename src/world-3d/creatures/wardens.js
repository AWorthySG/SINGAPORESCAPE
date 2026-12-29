import {scribe as mortar,guardian} from '../forms/tablet.js';
import {courier} from '../forms/courier.js';
import {scarecrow} from '../forms/padi.js';
import {sailor} from '../forms/drift.js';
import {crew} from '../forms/crew.js';
import {pouring,bank,lava,noodles} from '../forms/ooze.js';
import {cairn} from '../forms/pebbles.js';
import {works,hammer} from './earthworks.js';
import {syrup} from '../forms/sprouts.js';
import {builder} from '../forms/strata.js';
import {uniform,plumes} from '../forms/uniforms.js';
import {fittings,spoils} from '../forms/hands.js';
import {blade} from './foliage.js';
import {crag,foundry,strata,fist} from './masonry.js';
import {guardFace,boundShield,tabard} from './masksGuard.js';
import {vaneTip} from './vanes.js';
import {closedHand} from '../../preview-3d/models/hands.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import { stoneDetail, guardDetail } from './armour.js';
import { eye, cheek, pearl, dark, gold, sides, shade } from './shapes.js';
import { bead, badge, loop } from '../../preview-3d/models/figure.js';
import { rosette, leaf } from '../field/details.js';
import { slime } from './wetland.js';

const wood=0x80432a,red=0xbb353e,brass=0xc07635,sand=0xf3c279,steel=0xc3d4e4;
function mask(m,x,y,z,r,angry,glow) {
  for (const d of sides) {
    if(glow) {
      m.ellipsoid(x*d,y,z,r,r*.83,r*.742,glow,7,4);
      m.rod((x-r)*d,y+.023,z+.03,(x+r)*d,y+.089,z,.017,dark,5);
    } else {
      eye(m,x*d,y,z,r,angry);
      cheek(m,x*d*1.38,y-r,z-r*.45,r*.69);
    }
  }
  m.ellipsoid(0,y-.077,z+.021,.083,angry?.023:.053,.021,dark,7,4);
}
function cutlass(m,c) {
  m.frustum(0,.025,0,.029,.024,.201,wood,7);
  m.rod(-.091,.112,0,.084,.112,0,.029,gold,6);
  m.sweep([[0,.091,0,.036,c],[.035,.272,0,.051,c],[.039,.438,0,.054,c],
    [0,.555,0,.039,c],[-.112,.686,.027,.002,pearl]],6);
}
function helmet(m,c,h,crest) {
  m.ellipsoid(0,h,0,.312,.197,.294,c,11,6);
  m.group(0,h,0,0,()=>m.lathe([[-.051,.317,.323,brass],[-.041,.323,.332,gold],
    [-.023,.32,.328,c],[.003,.318,.321,gold],[.02,.314,.314,brass],[.023,.302,.302,c]],22,true));
  for(const d of sides) {
    m.block(.237*d,h-.123,.112,.081,.249,.194,c,.027);
    bead(m,.238*d,h-.097,.212,.039,gold);
  }
  if(crest) m.sweep([[0,h+.134,.087,.061,brass],[0,h+.279,.047,.088,red],[0,h+.284,-.158,.09,red],
    [0,h+.188,-.29,.072,red],[0,h+.161,-.505,.003,red]],8);
}

// Cloth, a straw cloak or a bronze breastplate over the same leg rig.
export function sentry(m,p) {
  if(p.key==='mortar_scribe')return mortar(m,p);
  if(p.key==='temasek_guardian')return guardian(m,p);
  if(p.key==='smuggler')return courier(m,p);
  if(p.key==='scarecrow')return scarecrow(m,p);
  if(p.key==='drowned_sailor')return sailor(m,p);
  if(p.key==='cursed_pirate')return crew(m,p);
  const {t,key,step,hit}=p;
  const pirate=key==='cursed_pirate',smuggle=key==='smuggler',wet=key==='drowned_sailor',straw=key==='scarecrow';
  const temple=key==='temasek_guardian',scribe=key==='mortar_scribe',maj=/majapahit|bronze_oath/.test(key);
  const armoured=!pirate&&!wet&&!smuggle&&!straw, bones=pirate||wet||maj;
  const c=temple?0xedac45:scribe?0xc6a071:armoured?brass:pirate?0x794231:smuggle?0x30334b:wet?0x458780:0xe39b38;
  const trim=straw?0xffcf80:smuggle?0x7a4331:armoured?gold:wet?0x66c5b1:red;
  const oath=key==='bronze_oath';
  const y=(temple?.527:smuggle?.454:straw?.536:oath?.512:.481)+.037*Math.abs(step)-.05*hit;
  for (const d of sides) {
    const foot=[d*.152,.073+Math.max(0,step*d)*.103,d*step*.181];
    const boot=armoured?c:wood;
    m.curve([[d*.127,y-.061,0,.092,bones?pearl:c],[d*.152,.206,foot[2]+.052,.085,c],
      [...foot,.061,boot]],9);
    m.group(...foot,.113*d,()=>surface(m,armoured?finish.metal:finish.leather,()=>{
      m.lathe([[-.073,0,0,dark],[-.063,.093,.131,dark,.043],[-.043,.096,.134,boot,.047],
        [.003,.096,.126,boot,.039],[.043,.086,.093,boot,.012],[.087,.083,.076,trim],
        [.109,.089,.08,trim],[.119,0,0,boot]],13,true);
    }));
  }
  m.group(0,y,.101*hit,0,()=>{
    m.lathe([[-.219,0,0,c],[-.211,.266,.201,trim],[-.149,.258,.193,c],[-.07,.183,.157,wood],
      [-.014,.212,.187,c],[.123,.244,.193,trim],[.17,.173,.111,c],[.172,0,0]],18,true);
    m.box(0,-.061,.18,.093,.078,.04,gold);
    tabard(m,p,c,armoured);
    uniform(m,p,c);
    for(const d of sides) {
      const hand=[d*(smuggle||scribe?.211:.326),-.052+.059*d*step+.134*hit,.133+hit*.254+(smuggle||scribe?.2:0)];
      m.curve([[d*.187,.102,0,.081,c],[d*.278,.048,.011,.073,c],
        [d*.321,-.054,.078+.126*hit,.068,bones?pearl:c],[...hand,.052,bones?pearl:c]],9);
      m.group(d*.221,.084,.022,-.081*d,()=>{
        m.lathe([[-.108,0,0,c],[-.084,.093,.118,trim],[-.067,.103,.124,c],
          [.011,.092,.109,c],[.089,.079,.081,trim],[.107,0,0,c]],10,true,true);
      },1,.203,.544*d);
      m.group(...hand,-d*.283,()=>closedHand(m,d,bones?pearl:c,bones?pearl:shade(c,1.157),
        !bones),.823,.049,d*.146);
      if(pirate&&d>0)m.group(...hand,0,()=>spoils(m,p));
      if ((pirate||maj||key==='bronze_warrior')&&d<0) {
        m.group(...hand,.324,()=>surface(m,finish.metal,()=>{cutlass(m,steel);fittings(m,p);}),.451+.549*(p.form?.reach??1),.17+hit*1.117,.497);
      } else if(d>0&&armoured&&!scribe&&!temple) {
        m.group(...hand,.463-.279*hit,()=>boundShield(m,p,c),.49+.51*(p.form?.fan??1));
      } else if(d>0&&(temple||straw)) {
        m.group(...hand,0,()=>{
          m.rod(0,-.372,0,0,.599,0,.026,temple?brass:wood,6);
          if(temple)m.frustum(0,.682,0,.078,0,.244,gold,5);
          else m.rod(0,.421,0,.109,.54,.02,.024,wood);
        },1,.183+hit*.97);
      }
    }
    if(smuggle||scribe) {
      m.block(0,-.034,.333,.417,.254,.201,scribe?sand:wood,.019);
      if(smuggle) for(const d of sides) m.box(.112*d,-.034,.332,.046,.244,.232,brass);
      else for(let i=0;i<3;i++) m.box(0,-.084+.063*i,.447,.196+.031*i,.021,.022,wood);
    }
    guardDetail(m,p,c);
    guardFace(m,p,c);
    if (straw) {
      m.frustum(0,.59,0,.453,.053,.271,trim,13);
      m.frustum(0,.481,0,.411,.375,.047,wood,13);
      for(let j=-3;j<=3;j++) m.frustum(.095*j,.452,.303-j*j*.014,0,.063,.131,c,6);
    } else if(pirate) {
      plumes(m,p,.602,true);
      m.ellipsoid(0,.523,.043,.321,.174,.278,wood,10,5);
      m.lathe([[.458,.244,.237,wood],[.519,.372,.315,0x643224],[.592,.431,.361,wood],
        [.619,.438,.374,gold],[.627,.406,.343,wood],[.641,.291,.249,wood]],9,true,true);
      m.frustum(0,.461,0,.304,.304,.043,red,11);
      badge(m,0,.542,.348,.061,pearl,5);
    } else if(smuggle||wet) {
      m.ellipsoid(0,.496,.055,.336,.141,.268,wet?pearl:0x464052,11,6);
      m.ellipsoid(0,.48,.241,.302,.047,.153,c,9,4);
      if(wet) for(const d of sides) leaf(m,.221*d,.521,.072,d*1.43,.224,0x64963a,-1.421);
      else {
        m.frustum(0,.258,.054,.251,.286,.091,0x272337,10);
        m.sweep([[0,-.124,-.084,.106,0x36304a],[.147,-.081,-.238,.094,0x433852],[.247,.028,-.32,.076,c],
          [.279,.156,-.536,.049,c],[.188,.129,-.657,.016,0x645678]],7);
      }
    } else {
      surface(m,finish.metal,()=>helmet(m,c,.487,!temple&&!scribe&&!maj));
      if(temple||scribe||maj) {
        const h=oath?.703:temple?.814:scribe?.681:.788;
        m.lathe([[.577,.23,.211,brass],[.615,.251,.219,gold],[.653,.171,.193,c],
          [h,.113,.104,brass],[h+.033,.127,.123,gold],[h+.142,0,0,c]],oath?6:9,true,true);
        if(maj)for(const d of sides){
          for(let j=0;j<(oath?2:4);j++){
            const g=(oath?.394:.436)-j*.029;
            vaneTip(m,[d*.107,.538,.121],[d*.241,.586-.044*j,.064],
              [d*g,h+.012-.094*j,-.094],[.014*d,.048,.017],
              oath?0x488f8d:gold,oath?0x194e61:brass);
          }
        }
        badge(m,0,.536,.329,.082,scribe?0x438c74:gold,6);
      }
    }
  },1,hit*.216);
}

export function golem(m,p) {
  const {t,step,hit,key}=p;
  const brick=key==='brickclay_golem',mud=key==='mud_golem',tower=key==='sandcastle_golem',deck=key==='rust_golem';
  const pebble=key==='gravel_greeter',salt=key==='saltbolt_golem',iron=key==='rebar_golem',fire=key==='kiln_sentinel';
  const c=tower?0xf39943:deck?0xa54d28:fire?0x68423d:mud?0xb37241:brick?0xce5c37:salt?0x456581:p.c;
  const detail=fire?0xff6d28:tower?sand:deck?0x6a3933:pebble?0xb4b0a8:iron?gold:shade(c,1.277);
  const h=.471+.043*Math.abs(step)+.013*Math.sin(t*4)-.057*hit;
  if(key==='summit_cairn')return cairn(m,p,h,c,detail,mask);
  for(const d of sides) {
    const z=d*step*.114,y=.098+.088*Math.max(0,step*d);
    m.group(.175*d,y,z,d*.124,()=>{
      m.lathe([[-.094,0,0,detail],[-.084,.128,.15,shade(c,.762),.019],[-.052,.136,.179,c,.024],
        [.011,.128,.166,c,.027],[.049,.112,.139,c,.009],[.104,.087,.094,detail],[.126,0,0]],11,true);
      if(!m.coarse)for(let j=-1;j<=1;j++)m.ellipsoid(j*.072,-.028,.154-j*j*.024,.051,.057,.066,c,7,4);
    });
    m.curve([[d*.168,y,z,.085,detail],[d*.171,y+.104,z+.036,.092,c],[d*.159,h-.027,0,.108,detail]],8);
  }
  m.group(0,h,hit*.156,0,()=>{
    builder(m,p,c,detail);
    if(!fire&&!salt)stoneDetail(m,p,c);
    const rounded=pebble||mud;
    works(m,p,c,detail);
    if(fire||salt)foundry(m,p,c,detail);
    else if(rounded||brick)strata(m,p,c,detail,mud,pebble);
    else if(!deck){
      m.lathe([[-.223,0,0,c],[-.179,.207,.174,shade(c,.75)],[-.061,.24,.212,c],
        [.061,.292,.216,c],[.145,.251,.199,c],[.175,.167,.152,detail],[.209,0,0]],11,true,true);
      if(tower){
        m.lathe([[.064,0,0,c],[.086,.267,.218,shade(c,.833)],
          [.169,.273,.243,c,.047],[.416,.248,.202,detail,.039],
          [.429,.269,.222,c,.031],[.469,.271,.219,detail,.031],[.47,0,0,c]],10,true,true);
        m.block(0,.431,.034,.481,.06,.383,sand,.011);
      }else if(iron){
        m.lathe([[.094,.107,.088,dark],[.116,.208,.164,steel,.063],
          [.194,.228,.188,c,.062],[.316,.241,.209,c,.039],
          [.416,.218,.201,detail,.031],[.484,.211,.162,c],[.492,0,0]],9,true,true);
        m.block(0,.398,.136,.574,.053,.372,gold,.023);
        for(const d of sides)m.group(.174*d,.496,.017,.067*d,()=>{
          m.block(0,0,0,.033,.143,.196,gold,.011);
        },1,0,-.344*d);
      }else{
        m.block(0,.289,.011,.49,.369,.401,c,.063);
        m.curve([[.04,.469,.157,.004,steel],[.094,.403,.204,.009,dark],
          [.053,.374,.218,.008,dark],[.104,.308,.206,.001,dark]],5);
      }
    }
    for(const d of sides) {
      const slam=d<0?hit:.047;
      const lift=pebble&&d>0?.311:brick?.062:tower?-.046:iron&&d<0?.12:deck?-.085:fire?.102:-.021;
      const arm=pebble&&d>0?.492:deck||iron||tower?.477:mud?.357:.411;
      const hand=[d*(arm-.071*slam),lift+slam*(.148-lift)+step*.047*d,.114+.353*slam];
      fist(m,p,d,hand,c,detail);
      if(deck||salt||pebble)hammer(m,p,d,hand,c,detail);
      if(iron) {
        m.frustum(.346*d,.228,0,.091,.09,.113,iron?gold:detail,7);
        m.rod(.346*d,.267,0,.344*d,.402,.009,.051,steel,6);
      }
      if(tower||deck||brick) for (let j=0;j<2;j++) m.box(.147*d,.183+.135*j,-.17,.184,.028,.057,shade(c,.76));
      if(tower)for(let j=-1;j<=1;j++)m.block(.332*d,.29,.071*j,.074,.097,.049,sand,.009);
    }
    if (!deck&&!salt&&!fire) mask(m,brick?.119:.126,.291,pebble?.263:mud?.274:brick?.248:key==='concrete_golem'?.209:tower?.248:.231,
      brick?.042:.046,!pebble&&!mud);
    if(tower) {
      for(let i=-1;i<=1;i++) for(const d of sides) m.box(.171*i,.492,.129*d,.117,.124,.117,sand);
      m.rod(.089,.471,0,.089,.718,0,.017,wood);
      m.tri([.089,.705,0],[.089,.596,0],[.298,.674,.074*Math.sin(4*t)],red);
      badge(m,0,.036,.222,.068,0xed5943,5);
    }
    if(mud||pebble) rosette(m,0,.487,0,pebble?.167:.216,0x639b38,5,.698);
    if(iron) {
      for (const d of sides) {
        m.group(.263*d,-.071,0,0,()=>m.box(0,0,0,.039,.293,.448,dark),1,.489);
        for(let j=-1;j<=1;j++) m.box(.161*d,-.098+.064*j,.221,.171,.04,.042,j%2?gold:dark);
      }
      m.frustum(0,.467,0,.32,.266,.067,gold,9);
      m.ellipsoid(0,.493,0,.239,.131,.192,gold,9,6);
    }
    if(salt){
      loop(m,0,.038,.256,.11,.106,.017,steel,10);
      m.frustum(0,.044,.254,.071,.071,.103,0x97eef7,6);
    }
  },1,hit*.137);
}

export function morsel(m,p) {
  const soot=p.key==='slag_slime',mud=p.key==='lumpur_slime';
  const c=mud?0x985f3c:soot?0xd34a19:0xe67923;
  const edge=slime(m,{...p,c,k:shade(c,1.373)});
  const {body,mode,lean}=pouring(p);
  const y=body-.056;
  syrup(m,p,y,edge);
  if(mud) {
    m.curve([[.013,y-.076,-.017,.036,wood],[.079,y+.151,0,.028,wood],[.043,y+.237,-.016,.016,wood]],6);
    for(const d of sides)m.group(.074,y+.126,0,d*1.359,()=>blade(m,.247,.094,.317,green,.016*d,true),1,-.414*d-.418);
    bank(m,p,edge,y,mode);
    for(let j=0;j<6;j++){
      const a=1.078*j+.737;
      crag(m,...edge(a,.087,-.022),.081,.062,.054,j%2?0xf7c566:0xd18c41,.261*j);
    }
  }else if(soot){
    lava(m,p,edge,y,mode);
    for(let j=0;j<8;j++){
      const a=2.397*j+.636,v=j%2;
      if(Math.cos(a)>.802&&!v)continue;
      crag(m,...edge(a,v?y-.093:.113,-.043),.116,.102,.098,j%2?0x45333f:0x46424e,.417*j);
    }
    m.group(lean-.067,y+.023,-.031,0,()=>{
      m.lathe([[-.084,.116,.106,steel],[.027,.111,.11,0x544147],[.122,.116,.116,brass],
        [.149,.125,.125,0x634544],[.164,.088,.088,0x472f34],[.086,.082,.082,0xfe9e26],[.064,0,0]],12);
      m.curve([[0,.083,0,.066,0xf98719],[.016,.159,-.039,.051,0xffb327],
        [-.062+.023*Math.sin(p.t*5),.251,-.028,.003,0xff5831]],7);
    },1,-.107,.389);
    m.group(...edge(.731,.106,-.039),.731,()=>{
      m.lathe([[-.073,.104,.104,0x34243c],[.029,.116,.116,steel],[.051,.127,.127,brass],
        [.071,.104,.103,steel],[.076,.069,.069,0x352937],[.022,.064,.064,dark],[0,0,0]],10);
    },1,Math.PI/2);
  }else{
    noodles(m,p,edge,y,mode);
    for(let j=0;j<3;j++){
      const line=[];
      for(let i=0;i<=18;i++){
        const a=2*Math.PI*i/18+.106*j;
        const level=Math.min(body*.211,.157);
        line.push([...edge(a,level*(.421+.252*j+.106*Math.sin(5*a+j*.59)),.012),.019,j%2?0xffc047:0xffdd88]);
      }
      m.curve(line,6);
    }
    for(let j=0;j<3;j++)m.group(.268*(j===0?1:-1),y-.149*j*.759,j===1?.193:-.119,1.861*j,
      ()=>m.block(0,0,0,.163,.147,.156,0xe59629,.033),1,.437,.449);
    m.group(.111,y+.067,.071,.297,()=>{
      m.ellipsoid(0,0,0,.119,.124,.058,pearl,12,8);
      m.ellipsoid(.007,-.014,.049,.063,.063,.027,0xffaf1d,9,6);
    },1,-.378);
    for(let j=-1;j<=1;j++) m.group(0,y+.092,0,Math.PI+.586*j,()=>blade(m,.207,.056,.247,green,.021*j),1,-.97);
    m.curve([[-.242,y+.02,.069,.029,0xe95118],[-.251,y+.094,.037,.056,0xff793c],[-.187,y+.151,.039,.062,0xffcca8],
      [-.081,y+.152,.066,.054,0xff8c47],[-.037,y+.092,.153,.027,0xef5222]],9);
    for(const d of sides)vaneTip(m,[-.23,y+.061,.054],[-.289,y+.122,.075+d*.036],
      [-.32+d*.021,y+.178,.084+d*.063],[.018*d,.006,-.022],0xff652c,0xc73a2c);
  }
}
const green=0x438a32;
