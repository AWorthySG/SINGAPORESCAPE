import {winterCoat} from '../forms/coat.js';
// Two low, four-footed silhouettes. The binturong's prehensile tail
// and branch move as a unit. The jackal leads its bite with its front paws.
import {paddedFoot} from './paws.js';
import {ruff,haunch} from './detail.js';
import {eye,dark,sides,rose,pearl,cheek,lock} from './shapes.js';
import {rigid,bead} from '../../preview-3d/models/figure.js';
import {blossom,leaf} from '../field/details.js';
const ash=0x805e68,smoke=0x553d4e,ember=0xff7627,rust=0xaf5a31,cream=0xffd8b4;
const ink=0x271b31,coal=0x493e4a,haze=0x716174,fluff=0x92848b,tip=0x968089;

function ear(m,d){
  m.group(d*.142,.115,-.042,-d*.188,()=>{
    m.curve([[0,-.041,0,.087,smoke],[0,.089,0,.103,smoke],
      [.023*d,.182,-.049,.077,ink],[.033*d,.391,-.104,.001,smoke]],10);
    m.curve([[0,.042,.079,.051,rust],[.029*d,.113,.067,.058,rose],
      [.037*d,.203,.022,.031,0xe29389],[.033*d,.309,-.057,.002,0xe5636b]],8);
    for(let i=0;i<2;i++)lock(m,d*.027,.063,.091,d*(.061-.039*i),.082+.057*i,.012,.024,cream,pearl);
  },1,-.138,-d*.22);
}
function brow(m,d,wolf){
  m.group(d*.108,.018,.181,d*.39,()=>{
    m.ellipsoid(0,0,.007,.061,.059,.032,ink,10,7);
    m.ellipsoid(0,.003,.017,.056,.051,.031,0xfffbf2,10,6);
    if(wolf)m.ellipsoid(-d*.011,.014,.039,.043,.043,.013,0xd94219,10,6);
    eye(m,-.011*d,.014,.046,wolf?.031:.037);
    m.curve([[-.064*d,.007,.046,.012,dark],[.002*d,.036,.064,.021,dark],
      [.061*d,.079,.023,.029,dark],[.109*d,.125,-.039,.001,smoke]],7);
    if(wolf)m.curve([[-.042*d,.029,.041,.017,ash],[0,.074,.038,.036,ash],
      [d*.093,.128,-.036,.031,tip],[.109*d,.17,-.109,.001,cream]],7);
    else cheek(m,d*.038,-.064,.008,.045);
  });
}
function jackal(m){
  m.ellipsoid(0,.032,-.008,.236,.201,.228,ash,15,9);
  for(const d of sides) {
    ear(m,d);
    for(let j=0;j<4;j++) {
      const y=.023-.044*j;
      m.curve([[d*.084,y,.139,.033,cream],[d*.182,y+.023,.117,.057,cream],
        [d*.244,y+.053,.036,.042,j===1?pearl:cream],[d*(.369-.028*j),y+.106,-.117,.002,pearl]],8);
    }
    brow(m,d,true);
    lock(m,d*.161,.04,.071,.122*d,.077,-.083,.064,ash,tip);
    lock(m,d*.037,.192,-.007,.033*d,.092,-.131,.043,ash,tip);
  }
  m.curve([[0,-.106,.071,.078,rust],[0,-.063,.172,.098,cream],
    [0,-.037,.283,.078,cream],[0,-.017,.333,.043,cream]],11);
  m.ellipsoid(0,-.002,.329,.057,.04,.046,dark,12,7);
  m.ellipsoid(-.012,.014,.365,.019,.007,.008,tip,7,5);
}
function jaws(m){
  m.curve([[0,0,.006,.061,ash],[0,-.032,.084,.07,cream],
    [0,-.018,.15,.054,cream],[0,.013,.161,.036,cream]],9);
  m.ellipsoid(0,.031,.084,.069,.057,.098,0x711632,10,7);
  m.ellipsoid(0,.021,.136,.062,.031,.056,0xf76478,9,5);
}
function bearcat(m){
  m.ellipsoid(0,.018,-.018,.268,.22,.234,coal,14,8);
  for(const d of sides){
    m.group(d*.177,.163,-.033,0,()=>{
      m.ellipsoid(0,.01,0,.092,.102,.064,haze,10,7);
      m.ellipsoid(0,.008,.022,.069,.083,.059,cream,10,6);
      m.ellipsoid(0,.008,.041,.044,.059,.045,rose,9,5);
    },1,-.179,-.52*d);
    for(let j=0;j<5;j++){
      const y=.091-.048*j;
      lock(m,.161*d,y,.038,.136*d,.069-.048*j,-.07,.069,coal,j%2?fluff:haze);
      if(!m.coarse)lock(m,d*.143,y-.041,.119,d*.121,-.031*j,.018,.041,coal,haze);
    }
    for(let i=0;i<3;i++)lock(m,d*(.066+i*.042),.153-.023*i,.112,.098*d,.136,-.104,.065,haze,i%2?tip:coal);
    brow(m,d,false);
    m.ellipsoid(.046*d,-.078,.21,.076,.069,.063,0xdca999,10,6);
    for(let j=0;j<3;j++)m.curve([[.088*d,-.068,.244,.009,0xfffee8],
      [.156*d,-.027-.022*j,.264,.012,0xfff9df],[.241*d,-.023-.033*j,.282,.01,pearl],
      [.346*d,-.064-.059*j,.249,.004,pearl]],6);
    m.rod(0,-.081,.274,d*.059,-.115,.267,.009,ink,6);
  }
  m.ellipsoid(0,-.044,.254,.052,.037,.031,ink,10,6);
  bead(m,-.016,-.033,.28,.009,tip);
}
function thicketTail(m){
  m.curve([[0,.012,-.219,.091,haze],[-.146,.111,-.354,.113,coal],
    [-.234,.212,-.38,.102,haze],[-.206,.38,-.347,.088,coal],
    [-.143,.542,-.251,.074,haze],[-.132,.585,-.17,.069,coal]],9);
  m.curve([[-.446,.529,-.142,.033,0xbe754a],[-.303,.587,-.166,.046,0x894825],
    [.053,.592,-.172,.039,0xb77235],[.243,.619,-.165,.014,0x804223]],9);
  for(let i=0;i<3;i++){
    const x=.096+.046*i;
    leaf(m,x,.591+.011*i,-.165,1.363+i*.461,.156,0x83bc23,i===0?.983:i===1?.352:-.454,.388);
  }
  // Wrap the tail over the wood, so there is always a visible grip.
  m.curve(Array.from({length:12},(_,i)=>{
    const a=i*.79;
    return [-.179+i*.019,.592+.074*Math.cos(a),-.161+.081*Math.sin(a),.079-i*.003,i%3?haze:coal];
  }),9);
}
function foxTail(m){
  m.curve([[0,0,-.236,.092,smoke],[.109,-.018,-.497,.089,rust],[.223,.101,-.579,.122,ash],
    [.239,.236,-.558,.151,ash],[.211,.357,-.452,.108,tip],[.141,.432,-.331,.062,ash],
    [.131,.489,-.316,.031,ash],[.126,.541,-.382,.001,smoke]],11);
  for(const d of sides){
    m.curve([[.134,.003,-.561,.013,rust],[.209+.079*d,.076,-.627,.043,ember],
      [.231+.101*d,.176,-.655,.036,ember],[.219+.094*d,.263,-.662,.014,0xffb134],
      [.223+.074*d,.331,-.586,.002,ember]],7);
    m.curve([[.21+.06*d,.038,-.476,.01,rust],[.223+.11*d,.121,-.528,.044,ember],
      [.24+.147*d,.197,-.537,.028,0xffa935],[.23+.111*d,.267,-.534,.002,ember]],7);
  }
}
function coat(m,wolf){
  m.ellipsoid(0,0,-.041,wolf?.22:.282,wolf?.198:.239,.401,wolf?ash:coal,15,8);
  if(wolf){
    m.ellipsoid(0,-.067,.141,.173,.144,.227,cream,12,7);
    for(const d of sides)for(let j=0;j<2;j++){
      const z=-.219+.119*j;
      m.curve([[.176*d,-.051,z,.019,rust],[d*(.207+j*.01),.003,z-.009,.023,ember],
        [.193*d,.071,z+.049,.023,0xff9243],[.144*d,.117,z+.044,.001,ember]],7);
    }
  } else {
    for(const d of sides)for(let j=0;j<4;j++){
      const z=.126-j*.1;
      lock(m,.226*d,.023,z,d*.054,-.158,-.088,.079,haze,coal);
      lock(m,.17*d,.101,z,d*.098,.014,-.167,.069,coal,haze);
      lock(m,.068*d,.162,z,d*.099,.038,-.121,.064,haze,fluff);
    }
    for(const d of sides)m.group(d*.237,.14,.038,d*.995,()=>blossom(m,0,0,0,.094,0xffca1e,0xde6711));
  }
}
export function thicket(m,p,wolf){
  const {step,hit,t}=p;
  const rise=(wolf?.36:.302)+.029*Math.abs(step)+Math.sin(t*4)*.013-.047*Number(p.windup);
  const c=wolf?ash:coal;
  for(const d of sides)for(const a of sides){
    const lead=a>0,walk=d*a*step,x=d*(wolf?.157:.162),h=.066+.076*Math.max(0,walk)+(lead?.079*hit:0);
    const z=a*(wolf?.314:.212)+walk*.131+(lead?.177*hit:0);
    haunch(m,x*.821,rise,a*.211,x*1.19,h,z,wolf?.081:.087,c,lead,d,!wolf);
    paddedFoot(m,x*1.19,h,z,.087,wolf?smoke:haze,wolf?.354:.121);
  }
  const {stage,habitat}=p.form||{};
  const sway=wolf?0:stage==='elder'?.521:stage==='ancient'?-.437:habitat?-.219:0;
  m.group(0,rise,wolf?0:-.219,-.109*Math.sin(3*t),()=>{
    const tail=wolf?foxTail:thicketTail;
    m.group(0,0,wolf?0:.219,0,()=>{
      if(m.coarse)tail(m);else rigid(m,wolf?'ash/tail':'bearcat/tail',tail);
      if(!wolf&&habitat){
        blossom(m,.146,.627,-.144,.136,stage==='ancient'?0xec7952:0xd39531);
        leaf(m,-.386,.558,-.133,-1.273,.268,0x9cc142,.724);
      }
    });
  },1,.139*hit+(wolf?0:habitat?-.419:0),sway);
  m.group(0,rise,0,0,()=>{
    if(m.coarse)coat(m,wolf);else rigid(m,wolf?'ash/coat':'bearcat/coat',q=>coat(q,wolf));
  },1,wolf?.144+.061*hit:0);
  m.group(0,rise+(wolf?.099:.123)+.061*Number(p.windup)-.072*hit,(wolf?.302:.232)+.172*hit,.091*Math.sin(t*2.36),()=>{
    for(const d of sides)ruff(m,d*.186,-.037,.039,d*.654,.313,.103,.131,c,wolf?cream:fluff,7);
    if(!wolf)winterCoat(m,p,c,pearl);
    const draw=wolf?jackal:bearcat;
    if(m.coarse)draw(m);else rigid(m,wolf?'ash/head':'bearcat/head',draw);
    if(wolf){
      m.group(0,-.089,.129,0,()=>m.coarse?jaws(m):rigid(m,'ash/bite',jaws),1,.504+.196*hit);
      for(const d of sides)m.frustum(.049*d,-.093,.265,.001,.022,.061,pearl,7);
    }
  },1,.093-.131*hit,.026*step);
}
