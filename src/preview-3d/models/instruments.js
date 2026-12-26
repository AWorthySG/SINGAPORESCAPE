// Hinges, keys and screens are part of the model, so their angles follow
// the palms on quiz, stamp, flash and presentation skills.
import {ink,pearl,gold,gleam,steel,silver,sides,stroke,loop,bead,rigid} from './figure.js';
import {crest,inlay} from './etching.js';
const slate=0x213149,red=0xe94842,mint=0x35d5a6,blue=0x3583bc,navy=0x214475,green=0x287753;

// Both covers and the open paper stack have their own front and reverse.
function workbook(m,p,k,r){
  m.block(0,.138,-.013,.042,.355,.076,p.shadow,.012);
  for(const d of sides)m.group(0,.138,.009,-d*(.401+.311*r-.201*k),()=>{
    rigid(m,'page:'+p.id+':'+d,m=>{
      m.block(.122*d,0,-.017,.247,.344,.055,p.c,.011);
      m.block(.121*d,0,.012,.226,.322,.039,pearl,.009);
      m.box(.121*d,0,.004,.227,.323,.005,0xe1c994);
      for(const i of [-1,1])m.box(.121*d,i*.127,-.046,.239,.017,.011,p.edge);
      if(d<0){
        m.box(-.141,.112,.036,.119,.034,.006,green);
        // A sketched graph on the facing page.
        stroke(m,[[-.183,.065,.037],[-.183,-.045,.037],[-.04,-.045,.037]],.006,slate,5);
        stroke(m,[[-.169,-.026,.037],[-.127,.004,.037],[-.069,.059,.037]],.007,blue,5);
        stroke(m,[[-.159,.048,.039],[-.088,-.027,.039]],.006,red,5);
        m.box(-.12,-.088,.036,.159,.011,.006,slate);
        m.box(-.141,-.119,.036,.117,.011,.006,slate);
      }else{
        for(let i=0;i<4;i++){
          const y=.103-i*.065;
          m.box(.053,y,.036,.024,.024,.007,i===2?red:blue);
          m.box(.141,y,.037,i===3?.091:.117,.012,.007,slate);
          m.box(.129,y-.022,.037,.094,.008,.007,steel);
        }
        stroke(m,[[.112,.063,.046],[.141,.026,.047],[.206,.128,.047]],.009,red,5);
      }
      m.group(.122*d,0,-.05,Math.PI,()=>crest(m,0,0,0,.061,p));
    });
  });
  for(let j=0;j<6;j++)m.group(0,.013+j*.051,.024,0,()=>loop(m,0,0,0,.031,.029,.0045,p.edge,7),1,Math.PI/2);
}
function laptop(m,p,k,r){
  rigid(m,'keyboard:'+p.id,m=>{
    m.block(0,0,.101,.516,.039,.314,p.c,.014);
    m.block(0,.022,.111,.458,.017,.181,slate,.005);
    for(let j=0;j<3;j++)for(let i=-4;i<=4;i++)
      m.box(i*.049,.032,.062+.047*j,.038,.009,.032,i===4&&j===2?p.gem:steel);
    m.box(0,.034,.192,.199,.007,.021,p.edge);
    m.block(0,.019,.233,.164,.011,.037,p.shadow,.005);
    for(const d of sides)m.rod(.168*d,.009,-.041,.226*d,.009,-.041,.03,p.edge,6);
  });
  m.group(0,.009,-.049,0,()=>{
    rigid(m,'deck:'+p.id,m=>{
      m.block(0,.179,0,.507,.367,.044,p.shadow,.018);
      m.block(0,.179,.024,.466,.331,.019,slate,.006);
      m.block(0,.179,.041,.442,.307,.017,navy,.004);
      m.box(0,.308,.051,.419,.026,.004,steel);
      for(let i=0;i<3;i++)bead(m,.137+.024*i,.306,.054,.008,[mint,gold,red][i]);
      for(let i=0;i<5;i++){
        const h=[.081,.134,.112,.164,.197][i];
        m.box(-.158+i*.077,.05+h*.5,.049,.052,h,.008,blue);
      }
      stroke(m,[[-.181,.091,.058],[-.079,.159,.058],[.032,.137,.058],[.18,.267,.058]],.009,mint);
      m.group(0,.187,-.024,Math.PI,()=>crest(m,0,0,0,.094,p));
    });
    bead(m,.18,.267,.068,.014+.01*k,gleam);
  },1,-.156-.219*r+.116*k);
}
function camera(m,p,k){
  rigid(m,'camera:'+p.id,m=>{
    m.block(0,0,0,.406,.229,.149,slate,.022);
    m.block(0,.082,0,.409,.068,.16,p.c,.018);
    m.block(-.159,-.006,.039,.103,.221,.15,p.shadow,.033);
    for(let i=0;i<5;i++)m.box(-.163,-.064+i*.027,.115,.065,.007,.009,p.c);
    m.block(0,.133,0,.146,.093,.092,ink,.012);
    m.block(0,.141,.051,.121,.066,.019,pearl,.006);
    m.frustum(-.147,.127,.036,.033,.033,.027,p.edge,11);
    m.frustum(.151,.126,0,.042,.043,.037,p.c,11);
    for(const d of sides)m.block(.159*d,.011,-.073,.059,.081,.026,p.c,.011);
    m.block(0,-.006,-.079,.232,.151,.027,steel,.007);
    m.block(0,-.006,-.095,.217,.136,.012,blue,.006);
    m.ellipsoid(.032,-.009,-.104,.056,.052,.006,p.gem,7,4);
    m.rod(0,0,.058,0,0,.198,.104,p.shadow,14);
    for(let i=0;i<4;i++)m.rod(0,0,.087+i*.027,0,0,.097+i*.027,.108,i===1?p.edge:p.c,14);
    inlay(m,.154,.055,.083,.023,p);
  });
  m.group(0,0,.046*k,0,()=>{
    m.rod(0,0,.152,0,0,.273,.116,ink,14);
    for(const z of [.163,.245])m.rod(0,0,z,0,0,z+.013,.118,p.edge,14);
    m.rod(0,0,.265,0,0,.281,.085,0x215396,14);
    m.ellipsoid(0,0,.278,.064,.064,.016,0x2783bc,12,5);
    m.ellipsoid(-.026,.024,.294,.022,.023,.007,0x78f4ef,7,4);
    bead(m,-.032,.031,.301,.009,pearl);
  });
}

export function phone(m,p) {
  m.block(0,.116,0,.166,.291,.043,p?.c||slate,.018);
  m.block(0,.121,.024,.148,.253,.016,ink,.007);
  m.block(0,.123,.037,.134,.215,.014,0xec7ba0,.006);
  m.ellipsoid(0,.144,.051,.049,.058,.009,pearl,9,5);
  for(const d of sides)m.ellipsoid(d*.017,.157,.061,.008,.009,.004,ink,5,4);
  m.ellipsoid(0,.125,.061,.013,.009,.004,red,6,4);
  m.box(.018,.048,.048,.071,.012,.007,pearl);
  bead(m,-.046,.048,.049,.016,mint);
  m.box(0,.247,.041,.051,.009,.007,steel);
  for(const d of sides)m.rod(.042*d,.212,-.018,.042*d,.212,-.034,.022,ink,8);
  if(p)m.group(0,.104,-.022,Math.PI,()=>crest(m,0,0,0,.042,p));
}
function keys(m,p,remote,k){
  const w=remote?.164:.237;
  m.block(0,.118,0,w,.322,.067,p.c,.017);
  m.block(0,.118,.031,w-.023,.289,.021,p.shadow,.01);
  if(remote){
    m.rod(0,.181,.04,0,.181,.059,.06,pearl,15);
    m.rod(0,.181,.057,0,.181,.068,.032,slate,12);
    crest(m,0,.181,.069,.028,p);
    for(const d of sides)for(let j=0;j<3;j++)m.block(d*.031,.086-.036*j,.046,.046,.024,.014,
      j===0?d<0?mint:red:j===1?pearl:p.edge,.006);
    bead(m,-.043,.246,.051,.012,red);
    m.box(.023,.246,.051,.047,.012,.008,pearl);
  }else{
    m.block(0,.206,.047,.171,.072,.016,0xabe6cf,.006);
    // Four figures cut into the LCD.
    for(let i=0;i<4;i++) {
      const x=.058-i*.036;
      m.box(x,.206,.057,.024,.045,.006,slate);
      m.box(x,.206,.061,.009,.028,.004,mint);
      if(i!==1)m.box(x,.206,.066,.023,.007,.004,slate);
    }
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      m.block(.047*i-.071,.13-j*.041,.053-(i===1&&j===2?.01*k:0),.036,.031,.023,
        i===3?p.edge:j===0?i===0?red:p.gem:pearl,.005);
    }
  }
  m.group(0,.108,-.037,Math.PI,()=>crest(m,0,0,0,.063,p));
}
export function instrument(m,id,p,k,r){
  switch(id){
    case 'tuition_teacher':return workbook(m,p,k,r);
    case 'startup_founder':return laptop(m,p,k,r);
    case 'event_photographer':return camera(m,p,k);
    case 'financial_advisor':case 'karaoke_host':return keys(m,p,id==='karaoke_host',k);
    case 'social_influencer':
      m.frustum(0,.176,0,.022,.019,.609,p.c,9);
      m.frustum(0,0,0,.033,.033,.201,p.shadow,9);
      for(const y of [-.092,.112,.337,.472])m.frustum(0,y,0,.027,.029,.021,p.edge,9);
      loop(m,0,.637,0,.223,.223,.035,p.c,20);
      loop(m,0,.637,.021,.222,.223,.024,pearl,20);
      m.box(0,.637,0,.219,.047,.046,p.shadow);
      m.group(0,.521,.019,0,()=>phone(m,p));
      return;
    case 'middle_manager':
      m.frustum(0,.124,0,.031,.029,.43,p.shadow,11);
      m.frustum(0,.16,0,.033,.033,.261,p.c,11);
      m.frustum(0,.343,0,.044,.041,.069,p.edge,10);
      for(let i=0;i<4;i++)m.frustum(0,.051+i*.023,0,.035,.035,.008,slate,10);
      m.rod(0,.204,.028,0,.204,.044,.022,red,10);
      m.box(-.033,.233,0,.012,.113,.021,silver);
      bead(m,0,.377,0,.032,red);
      bead(m,0,.405,0,.012,pearl);
      return;
    case 'wedding_emcee':
      m.frustum(0,.027,0,.042,.052,.326,p.shadow,11);
      m.frustum(0,.092,0,.051,.052,.138,p.c,11);
      for(const y of [-.098,.16])m.frustum(0,y,0,.055,.055,.022,p.edge,11);
      m.ellipsoid(0,.25,0,.097,.106,.097,p.c,14,8);
      for(let i=-2;i<=2;i++){
        const radius=.098-.0044*i*i;
        m.frustum(0,.25+i*.031,0,radius,radius,.012,i===0?p.edge:p.shine,13);
      }
      m.block(0,.103,0,.152,.101,.132,p.c,.019);
      for(const d of sides)m.group(0,.101,.067*d,d===1?0:Math.PI,()=>crest(m,0,0,0,.046,p));
      return;
  }
}
