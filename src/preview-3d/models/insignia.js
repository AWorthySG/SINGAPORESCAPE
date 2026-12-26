// The job pieces have proper working shapes, e.g. a stop watch for the
// trainer and a pair of keys for the agent. The same fitting, centred in
// the XY plane, hangs on a character or sits in the collection viewer.
import {bead,badge,gold,gleam,ink,loop,pearl,sides,silver,stroke,tau} from './figure.js';
import {inlay,petal} from './etching.js';
import {bell,bow} from '../../world-3d/winter/figures.js';
import {imprint} from '../../world-3d/items/imprints.js';

function token(m,p,n=12){
  m.rod(0,0,-.021,0,0,.019,.151,p.edge,n);
  m.rod(0,0,.02,0,0,.029,.13,p.c,n);
  loop(m,0,0,.031,.113,.113,.008,p.shadow,n);
}
function pass(m,p,h,kind){
  m.block(0,0,0,.244,h,.047,p.c,.018);
  m.block(0,-.011,.021,.223,h-.058,.026,pearl,.011);
  m.block(0,h*.5-.032,.033,.103,.058,.026,p.edge,.009);
  if(kind==='route'){
    m.box(0,.034,.041,.183,.061,.009,ink);
    for(const d of sides)bead(m,.07*d,-.028,.042,.019,p.gem);
    m.box(0,-.065,.042,.103,.013,.008,p.c);
  }else if(kind==='founder'){
    for(let i=-1;i<=1;i++)m.box(.041*i,-.022+.021*i,.041,.027,.083+i*.043,.009,i?p.c:p.gem);
    stroke(m,[[-.075,-.008,.052],[-.014,.039,.052],[.019,.024,.052],[.079,.073,.052]],.007,p.edge);
  }else{
    bead(m,-.052,.023,.045,.034,p.gem);
    m.ellipsoid(-.052,-.027,.046,.047,.023,.009,p.gem,8,4);
    for(let j=0;j<3;j++)m.box(.049,.029-.027*j,.043,j?.068:.079,.014,.013,j?p.c:p.shadow);
    m.box(0,-.081,.044,.163,.018,.009,kind==='patrol'?0xe4663d:p.c);
  }
}
function watch(m,p){
  m.rod(0,.128,0,0,.171,0,.027,p.shadow,7);
  m.rod(-.101,.092,0,-.132,.124,0,.023,p.edge,7);
  token(m,p,18);
  m.rod(0,0,.031,0,0,.038,.119,pearl,18);
  for(let i=0;i<12;i++)m.group(0,0,.042,0,()=>m.box(0,.094,0,.011,.023,.009,i%3?ink:p.c),1,0,tau*i/12);
  stroke(m,[[-.051,.031,.049],[0,0,.052],[.04,.075,.049]],.011,p.shadow);
  bead(m,0,0,.051,.014,p.gem);
}
function cup(m,p,manager){
  loop(m,.129,0,0,.052,.053,.017,p.edge,10);
  m.lathe([[-.113,.088,.088,p.edge],[-.09,.096,.096,pearl],[.091,.115,.115,p.c],
    [.104,.118,.118,p.edge],[.114,.108,.108,pearl],[.083,.095,.095,manager?ink:0x501b18],[.082,0,0]],14,true);
  if(manager){
    // The tiny three bars are the engraved name plate.
    m.block(0,.007,.11,.139,.096,.019,p.c,.014);
    for(let j=-1;j<=1;j++)m.box(0,j*.022+.009,.121,j?.071:.105,.012,.009,pearl);
  }else{
    for(let j=0;j<5;j++)petal(m,0,.002,.115,.022,.069,p.c,j*tau/5);
    bead(m,0,.001,.124,.022,p.gem);
    m.frustum(0,-.118,0,.094,.168,.031,p.c,14);
  }
}
export function jobCharm(m,p){
  switch(p.job){
    case 'civil_servant':pass(m,p,.285,'staff');break;
    case 'carpark_attendant':pass(m,p,.281,'patrol');break;
    case 'bus_captain':pass(m,p,.241,'route');break;
    case 'startup_founder':pass(m,p,.264,'founder');break;
    case 'property_agent':
      loop(m,0,.108,0,.073,.064,.014,p.edge,12);
      for(const d of sides)m.group(d*.044,.063,d*.017,0,()=>{
        loop(m,0,0,0,.049,.049,.013,d>0?gold:silver,10);
        m.box(0,-.123,0,.035,.176,.026,d>0?gold:silver);
        for(let j=0;j<2;j++)m.box(.024*d,-.197+.042*j,0,.045,.024,.021,p.edge);
      },1,0,d*.366);break;
    case 'personal_trainer':watch(m,p);break;
    case 'wedding_emcee':bow(m,0,.037,0,.748,p.c);inlay(m,0,.039,.081,.044,p);break;
    case 'middle_manager':case 'kopitiam_barista':cup(m,p,p.job==='middle_manager');break;
    case 'policeman':
      token(m,p,7);
      badge(m,0,0,.038,.137,p.edge,7);
      inlay(m,0,0,.081,.064,p);
      m.block(0,-.089,.056,.226,.049,.021,p.edge,.008);
      for(let j=-1;j<2;j++)m.box(.044*j,-.09,.071,.031,.016,.011,p.shadow);
      break;
    case 'financial_advisor':
      for(let j=-1;j<=1;j++)m.group(0,.01+j*.019,j*.022,0,()=>{
        m.block(0,0,0,.287,.17,.02,j===1?pearl:j?p.edge:p.shadow,.008);
        for(let k=0;k<3;k++)m.box(-.037,.027-k*.028,.013,.163-k*.018,.011,.006,k===1?p.shadow:p.c);
        inlay(m,.087,.014,.018,.044,p);
      },1,0,-j*.159);
      break;
    case 'social_influencer':
      m.block(0,0,0,.181,.307,.043,p.edge,.021);
      m.block(0,.004,.023,.159,.262,.023,ink,.014);
      m.block(0,.009,.036,.137,.22,.012,p.c,.006);
      m.tri([-.031,.057,.046],[-.031,-.044,.046],[.048,.009,.046],pearl);
      bead(m,0,-.12,.038,.009,p.gem);
      break;
    case 'merchant':case 'tuition_teacher':
      m.block(0,0,0,.217,.249,.059,pearl,.009);
      for(const d of sides)m.block(0,0,.041*d,.241,.271,.022,p.c,.009);
      m.block(-.116,0,0,.047,.266,.101,p.edge,.009);
      if(p.job==='merchant'){
        for(let j=-1;j<=1;j++)m.box(.014,.053*j,.058,.157,.019,.011,p.edge);
        m.box(.016,0,.058,.02,.194,.014,p.edge);
        bead(m,.093,-.041,.071,.039,gold);
      }else{
        badge(m,.014,.043,.059,.059,p.gem,5);
        m.box(.014,-.064,.063,.125,.019,.016,pearl);
        m.rod(.139,-.101,.086,.054,.144,.093,.013,gold);
      }break;
    case 'mrt_controller':
      m.block(0,0,0,.136,.316,.066,p.shadow,.022);
      for(const j of [-1,0,1]){
        m.rod(0,j*.097,.031,0,j*.097,.045,.046,p.edge,9);
        bead(m,0,j*.097,.047,.038,[0x39da91,0xffbd2c,0xeb4a3a][j+1]);
      }
      break;
    case 'grab_driver':
      m.block(0,-.028,0,.304,.176,.042,p.c,.017);
      m.block(0,.016,.021,.198,.079,.021,p.shadow,.012);
      for(const d of sides)bead(m,d*.104,-.067,.031,.027,p.gem);
      m.block(0,.091,0,.343,.069,.029,p.shadow,.013);
      for(let j=-2;j<=2;j++)badge(m,.066*j,.099,.022,.031,gold,5);
      break;
    case 'samurai':case 'florist':
      token(m,p);
      imprint(m,{motif:p.job==='samurai'?'bird':'flower',c:pearl,accent:p.gem},0,0,.047,.112);
      break;
    case 'paladin':
      badge(m,0,0,0,.169,p.edge,10);
      m.ellipsoid(0,0,.045,.089,.089,.029,p.c,11,5);
      for(const d of sides)for(let i=0;i<3;i++)petal(m,d*.047,.014,.018,.029,.143-i*.029,
        i%2?p.edge:pearl,-d*(1.049+i*.383));
      inlay(m,0,0,.076,.068,p);break;
    case 'wizard':
      token(m,p,9);
      for(let j=0;j<3;j++)m.group(0,0,0,0,()=>{
        stroke(m,[[0,.145,.035],[.052,.061,.045],[.016,.077,.05],[0,0,.06]],.016,p.edge);
      },1,0,j*tau/3);
      inlay(m,0,0,.064,.053,p);break;
    case 'priest':bell(m,0,-.133,0,.543,p.edge);break;
    default:return false;
  }
  return true;
}

export function jobSignet(m,p){
  switch(p.job){
    case 'sniper':
      token(m,p,16);
      for(const d of sides)for(const k of [0,1])m.rod(k?d*.061:0,k?0:d*.061,.051,k?d*.145:0,k?0:d*.145,.051,.011,pearl);
      bead(m,0,0,.066,.023,p.gem);break;
    case 'swordsman':
      token(m,p,6);
      petal(m,0,-.052,.041,.044,.2,pearl);
      m.box(0,-.065,.052,.17,.023,.029,p.edge);
      inlay(m,0,-.077,.069,.04,p);break;
    case 'berserker':
      token(m,p,7);
      for(const d of sides){
        m.sweep([[d*.07,.02,.029,.044,p.edge],[d*.127,.032,.033,.032],[d*.178,.15,.041,0]],6);
        m.rod(.03*d,.007,.058,.077*d,.042,.058,.016,pearl);
      }
      m.ellipsoid(0,-.062,.049,.063,.044,.019,ink,9,4);
      bead(m,0,-.081,.067,.024,p.gem);break;
    case 'halberdier':
      token(m,p,8);
      for(const d of sides){
        m.rod(.087*d,-.112,.045,.069*d,.071,.046,.012,p.edge);
        m.tri([.067*d,.116,.049],[.132*d,.03,.052],[.077*d,.007,.047],silver);
      }
      petal(m,0,-.063,.062,.046,.218,p.gem);break;
    case 'tailor':
      m.lathe([[-.126,.136,.136,p.edge],[-.093,.129,.129,silver],[.092,.105,.105,silver],
        [.12,.091,.091,p.edge],[.129,0,0]],13,true);
      for(let i=0;i<10;i++)for(let j=-1;j<=1;j++)m.group(0,.046*j,0,tau*(i+.33*j)/10,
        ()=>bead(m,0,0,.114-.005*j,.014,p.shadow));
      inlay(m,0,.124,0,.03,p);break;
    case 'middle_manager':cup(m,p,true);break;
    case 'queue_marshal':
      m.block(0,0,0,.276,.186,.057,p.shadow,.023);
      for(const d of sides)m.box(0,d*.066,.032,.26,.022,.011,p.edge);
      for(let i=-1;i<=1;i++)stroke(m,[[.074*i-.016,.044,.037],[.074*i+.025,0,.039],[.074*i-.016,-.041,.037]],.013,pearl);
      break;
    case 'event_photographer':
      m.block(0,0,0,.288,.174,.071,p.shadow,.02);
      m.block(-.042,.052,0,.152,.14,.066,p.c,.012);
      m.rod(0,0,.031,0,0,.063,.097,p.edge,12);
      m.rod(0,0,.066,0,0,.089,.074,ink,12);
      bead(m,0,0,.079,.045,p.gem);
      bead(m,-.015,.009,.118,.011,pearl);
      bead(m,.113,.046,.042,.014,gleam);break;
    case 'bubble_tea_barista':
      m.frustum(0,-.02,0,.081,.113,.198,0xffc783,10);
      for(let i=0;i<8;i++)bead(m,Math.sin(tau*i/8)*.079,-.083,.079*Math.cos(tau*i/8),.022,ink);
      m.frustum(0,.088,0,.119,.12,.033,p.c,10);
      m.rod(0,.096,0,.069,.176,0,.019,p.edge);
      inlay(m,0,.002,.101,.049,p);break;
    case 'karaoke_host':
      token(m,p,15);
      for(let i=-1;i<=1;i++){
        m.rod(.063*i+.013,-.066,.038,.063*i+.013,.061+.028*i,.046,.012,pearl);
        bead(m,.063*i-.011,-.064,.039,.034,p.gem);
      }
      m.rod(-.052,.033,.041,.075,.093,.047,.016,p.edge);break;
    default:return false;
  }
  return true;
}
