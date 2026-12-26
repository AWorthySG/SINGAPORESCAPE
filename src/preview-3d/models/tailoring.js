import { badge, bead, brass, gold, gleam, ink, leather, loop, pearl, silver, sides, steel, stroke, tau } from './figure.js';
import { satchel } from './fieldGear.js';
import { flower, leaves } from './headwear.js';

const thread=0xfff2cd, coral=0xf24755, navy=0x19334a,grass=0x61982b,leaf=0xb4de37, aqua=0x68e7da;
const rows=[[.24,.291,.27],[.333,.385,.336],[.485,.435,.393],[.66,.473,.418],[.738,.471,.422],[.812,.465,.417]];
function cloth(a,y,bias=.003) {
  const k=rows.findIndex(([top])=>top>y);
  const [v,x,z]=rows[k-1],[b,r,d]=rows[k],f=(y-v)/(b-v);
  return [(x+(r-x)*f+bias)*Math.sin(a),y,(z+(d-z)*f+bias)*Math.cos(a)];
}

// A small continuous diamond knit wraps around the Teacher's cardigan,
// with crossing diagonal threads picked out over the two wool colours.
function argyle(m) {
  const pt=(i,j,h)=>cloth(i*tau/32,.306+.096*j,h);
  for(let i=0;i<32;i+=2) {
    for(let j=0;j<3;j++){
      const u=i+j;
      m.quad(pt(u,j,.007),pt(u+1,j+1,.007),pt(u,j+2,.007),pt(u-1,j+1,.007),
        j%2?0x9752b9:0xc08cde);
    }
    for(let k=0;k<4;k++)for(const d of sides) {
      const v=i+k*.95*d+.95;
      m.rod(...pt(v,k,.01),...pt(v+.95*d,k+1,.01),.0046,0xe4b5eb,4);
    }
  }
  for (const d of sides) {
    const path=[[.319*d,.774,.337],[.205*d,.69,.389],[.095*d,.574,.441],[0,.531,.464]];
    stroke(m,path,.025,0x4d2162,6);
    stroke(m,path.map(([x,y,z])=>[x,y,z+.016]),.013,thread,5);
  }
  m.rod(0,.536,.442,0,.31,.35,.029,0x77358c,7);
  for(let i=0;i<2;i++)bead(m,0,.387+.087*i,.414+.029*i,.023,thread);
}
function pinstripes(m,dark,edge,wide=false) {
  for(let i=0;i<28;i+=wide?2:1) {
    const a=tau*(i+.25)/28;
    if(Math.cos(a)>.716)continue;
    stroke(m,[.315,.376,.482,.659,.739].map(y=>cloth(a,y,.007)),.0058,Math.cos(a)<-.248?dark:edge,4);
  }
}
function quilting(m,c) {
  for(let y=.375;y<.66;y+=.113) {
    const p=i=>cloth(i*tau/32,y,.009);
    for(let i=1;i<31;i++) m.rod(...p(i),...p(i+1),.009,c,5);
  }
}
function tie(m,c,trim,large=false) {
  for(const d of sides) {
    m.group(0,0,0,0,()=>{
      m.ellipsoid(d*.085,0,0,.084,.048,.024,c,7,4);
      m.ellipsoid(d*.08,0,.012,.044,.021,.017,trim,7,4);
      stroke(m,[[0,0,.022],[d*.057,-.072,.012],[d*.099,-.139,-.029]],.017,c,5);
    },large?1.16:.87,0,.276*d);
  }
  bead(m,0,0,.027,.041,c);
}
function toolbelt(m,c) {
  m.lathe([[.362,.416,.371,ink],[.379,.423,.38,c],[.452,.442,.404,ink],[.466,.442,.4]],24);
  m.block(0,.412,.411,.124,.094,.027,silver,.009);
  m.box(0,.411,.426,.076,.051,.013,ink);
}

function badgeReel(m,x,y,col) {
  m.group(x,y,.419,.394,()=>{
    m.rod(0,0,0,0,0,.039,.039,col,10);
    m.rod(0,-.053,.028,0,.006,.028,.012,ink,5);
    m.block(0,-.077,.031,.117,.082,.019,pearl,.008);
    m.box(-.023,-.078,.044,.043,.04,.011,col);
    for(const i of [-1,1])m.box(.025,-.077+.011*i,.044,.03,.008,.009,ink);
  });
}

function apron(m,id,dark,cloth,edge) {
  const piping=id==='tailor'?pearl:id==='barber'?0x752739:edge;
  m.lathe([[.324,.393,.353,dark],[.343,.4,.364,piping],[.36,.404,.367,dark],[.373,.391,.35]],24);
  for(const d of sides) {
    for(let i=0;i<6;i++) m.box(d*.151,.349+.046*i,.43,.008,.027,.012,piping);
  }
  m.group(0,.529,-.446,Math.PI,()=>tie(m,id==='hawker'?pearl:piping,dark,true));
  if(id==='hawker'){
    for(const d of sides)stroke(m,[[.265*d,.773,.381],[.196*d,.732,.418],[0,.704,.438]],.038,pearl);
    m.group(.172,.676,.455,0,()=>tie(m,coral,0x9b1732),.739);
  } else if(id==='kopitiam_barista') {
    m.ellipsoid(0,.46,.467,.062,.053,.018,0x5f3424,9,4);
    stroke(m,[[-.032,.498,.483],[.006,.452,.493],[.023,.428,.484]],.008,0xf1be78);
  } else if(id==='florist') {
    m.group(.235,.719,.421,.411,()=>leaves(m,0,0,0,.573));
  } else if(id==='bubble_tea_barista') {
    for(let i=-1;i<=0;i++)bead(m,.035+i*.07,.489,.479,.021,ink);
  } else if(id==='barber') {
    for(let i=-1;i<=1;i++)m.rod(.022+i*.052,.411,.471,i*.052-.018,.476,.471,.015,i?pearl:0x6bc1f5,6);
  }
}

function uniforms(m,id,[shade,main,edge,,cut]) {
  if(cut==='apron')apron(m,id,shade,main,edge);
  if(cut==='zip'&&id!=='delivery_rider')quilting(m,shade);
  if(id==='tuition_teacher')argyle(m);
  if(['property_agent','middle_manager','wedding_emcee','financial_advisor'].includes(id))
    pinstripes(m,shade,edge,id==='property_agent');
  if(['policeman','ns_regular','mrt_controller','wildlife_rescuer'].includes(id))toolbelt(m,shade);
  if(id==='firefighter'||id==='estate_technician') {
    for (const d of sides){
      stroke(m,[[.223*d,.802,.392],[.239*d,.644,.414],[.23*d,.416,.376]],.029,shade);
      m.block(.23*d,.616,.43,.071,.042,.028,silver,.006);
    }
  }
  if (id==='staff_nurse') {
    m.block(.195,.616,.427,.139,.105,.039,pearl,.013);
    m.box(.195,.617,.453,.026,.071,.012,0xf44453);
    m.box(.195,.617,.454,.069,.026,.012,0xf44453);
  }
  if(id==='property_agent'||id==='middle_manager') {
    m.block(.217,.543,.402,.134,.1,.017,shade,.008);
    for (const d of sides) m.rod(.213+d*.02,.595,.416,.221+d*.022,.67,.422,.011,d===1?gold:ink);
  }
  if(id==='financial_advisor')badge(m,.222,.635,.419,.041,gold,6);
  if(id==='tuition_teacher'||id==='wedding_emcee') {
    for (const d of sides) m.ellipsoid(.092*d,.712,.468,.068,.055,.022,id==='wedding_emcee'?ink:shade,9,4);
    bead(m,0,.715,.489,.034,ink);
  }
  if(id==='bus_captain'||id==='civil_servant'||id==='grab_driver') badgeReel(m,.199,.665,shade);
  if(id==='startup_founder'||id==='unemployed')
    m.tri([-.131,.805,.439],[.131,.805,.439],[0,.641,.463],0xe9a035);
  if(id==='karung_guni'){
    m.group(-.241,.636,.396,-.481,()=>{
      m.block(0,0,0,.157,.122,.034,0xffa54a,.012);
      for(let i=-1;i<=1;i++)m.box(i*.044,-.044,.02,.029,.009,.009,ink);
    });
  }
}

function harness(m,c,deployed=false) {
  for(const d of sides) {
    const x=deployed?.167:.212;
    const path=[[d*.275,.227,-.075],[d*x,.114,-.016],[d*(x-.022),-.123,-.059],[d*.152,-.21,-.085]];
    stroke(m,path,.029,c,6);
    m.block(d*x,.167,-.035,.071,.039,.046,brass,.007);
  }
}
function pack(m,cloth,shade,edge) {
  harness(m,shade,true);
  m.block(0,.023,.041,.352,.352,.173,shade,.036);
  m.block(0,.013,.072,.321,.305,.167,cloth,.032);
  m.block(0,.126,.137,.337,.117,.075,shade,.021);
  m.block(0,.132,.158,.317,.092,.058,cloth,.017);
  for(const d of sides) {
    m.block(d*.088,.042,.168,.028,.227,.022,shade,.006);
    m.block(d*.088,.065,.181,.052,.047,.014,edge,.006);
  }
}
function radio(m,x,y,z) {
  m.group(x,y,z,x*1.51,()=>{
    m.block(0,0,0,.129,.213,.078,ink,.021);
    m.rod(.042,.078,0,.059,.233,0,.012,ink,6);
    m.block(0,.052,.041,.082,.033,.012,aqua,.004);
    for(let i=0;i<3;i++)m.box(0,-.014-i*.023,.045,.091,.009,.009,steel);
    m.rod(-.043,.093,0,-.043,.122,0,.016,coral,7);
  });
}

function paper(m,x,y,z,col,w=.198,h=.238,tilt=0) {
  m.group(x,y,z,0,()=>{
    m.block(0,0,0,w,h,.046,col,.009);
    m.box(.008,.001,.023,w-.034,h-.031,.009,pearl);
    for(const i of [-1,0,1])m.box(.018,.026*i+.014,.031,w*(i?.403:.553),.01,.008,ink);
    m.block(0,h*.476,.028,.076,.034,.029,silver,.006);
    bead(m,w*.228,-h*.27,.036,.017,coral);
  },1,0,tilt);
}
function pencil(m,x,y,z,col) {
  m.rod(x,y-.067,z,x+.021,y+.092,z,.021,col,6);
  m.rod(x+.02,y+.074,z,x+.026,y+.105,z,.021,coral,6);
  m.rod(x+.023,y+.057,z,x+.022,y+.075,z,.023,silver,6);
}
function bento(m) {
  const c=0x973c2d;
  m.rod(-.175,.021,.058,.175,.021,.058,.031,leather,7);
  for(const d of sides){
    m.group(d*.137,.001,.051,0,()=>{
      stroke(m,[[-.079,.011,0],[0,.154,0],[.079,.011,0]],.012,brass,5);
      m.frustum(0,-.044,0,.092,.099,.117,c,12);
      for(const y of [-.104,-.049,.003])m.frustum(0,y,0,.101,.103,.019,gold,12);
      m.frustum(0,.021,0,.101,.064,.036,pearl,12);
    });
  }
}

function fieldPacks(m,id,shade,main,rim) {
  switch (id) {
    case 'ns_regular':
      pack(m,main,shade,rim);
      m.rod(-.209,.183,.131,.209,.183,.131,.066,0x4e6427,10);
      for (const d of sides) {
        m.rod(.113*d,.183,.131,.143*d,.183,.131,.071,0x303b21,8);
        satchel(m,d*.191,-.079,.066,.103,.13,main,rim,shade);
      }
      m.rod(-.092,.034,.198,-.081,-.053,.193,.019,shade,5);
      m.rod(.079,.018,.189,-.048,-.049,.19,.022,rim,5);
      break;
    case 'policeman':
      harness(m,shade);
      radio(m,.197,.011,.014);
      for (const d of sides) {
        loop(m,-.122+d*.063,-.032+.041*d,.064,.053,.059,.012,silver,9);
        m.rod(-.122,.006,.061,-.122+d*.072,.063+.047*d,.064,.012,steel,6);
      }
      m.rod(-.192,.104,.053,-.064,.104,.053,.021,ink,7);
      break;
    case 'wildlife_rescuer':
      pack(m,0xa8944c,shade,0xffcf71);
      for(let j=-1;j<=1;j++)bead(m,j*.034,.144-.021*Math.abs(j),.189,.016,ink);
      m.ellipsoid(0,.092,.192,.039,.024,.016,ink,8,4);
      for(const d of sides) m.group(.197*d,.029,.041,0,()=>{
        m.frustum(0,-.044,0,.053,.057,.161,0x196e72,8);
        m.frustum(0,.045,0,.047,.033,.035,silver,8);
      });
      break;
    case 'staff_nurse':
      pack(m,pearl,0x399781,0xffeded);
      m.block(0,.035,.197,.045,.134,.016,coral,.006);
      m.block(0,.035,.199,.126,.045,.017,coral,.006);
      break;
    case 'estate_technician':
      harness(m,shade);
      satchel(m,0,-.055,.046,.349,.181,0x935130,gleam);
      m.rod(-.058,-.016,.096,-.116,.156,.067,.021,silver,7);
      m.rod(-.214,.196,.063,-.052,.129,.063,.04,steel,7);
      m.rod(.095,-.048,.088,.136,.121,.057,.017,brass,6);
      m.rod(.135,.086,.054,.161,.19,.047,.029,coral,8);
      break;
    case 'firefighter':
      for(const d of sides) {
        const x=.127*d;
        m.frustum(x,.335,.026,.106,.056,.051,brass,10);
        m.frustum(x,.369,.026,.046,.047,.062,silver,8);
        m.rod(x-.047,.387,.029,x+.047,.387,.029,.015,coral,7);
        stroke(m,[[x,.392,.009],[d*.21,.347,.038],[d*.247,.277,.021],[d*.245,.137,-.012],[d*.23,.005,-.006]],.016,ink);
      }
      m.block(0,-.048,.134,.441,.041,.034,ink,.008);
      m.block(0,-.047,.151,.091,.074,.021,silver,.009);
      break;
    case 'mrt_controller':
      radio(m,-.217,-.012,.012);
      satchel(m,.104,-.036,.021,.218,.206,main,rim,shade);
      m.group(.119,.091,.045,0,()=>{
        m.rod(0,-.109,0,0,.148,0,.031,pearl,7);
        for(const y of [-.037,.089])m.frustum(0,y,0,.036,.036,.028,coral,7);
      },1,0,-.301);
      break;
    case 'queue_marshal':
      radio(m,.206,-.016,.012);
      m.rod(-.11,-.159,.057,-.11,.12,.057,.019,ink,6);
      m.quad([-.113,.121,.057],[-.276,.093,0],[-.281,.001,0],[-.113,.036,.057],aqua);
      m.box(-.154,.063,.059,.052,.024,.013,pearl);
      break;
    case 'event_photographer':
      for(const d of sides) m.group(.154*d,-.003,.041,.251*d,()=>{
        m.frustum(0,.001,.013,.081,.089,.229,navy,12);
        for(let i=-1;i<=1;i++) m.frustum(0,i*.079,.011,.087,.089,.019,i?steel:coral,11);
        m.frustum(0,.123,.011,.066,.068,.021,0x168494,10);
        bead(m,-.022,.131,.009,.022,aqua);
      });
      break;
    case 'fisher':
      // Woven creel with two cork floats clipped to the shoulder strap.
      m.ellipsoid(0,-.035,.067,.17,.12,.1,0xa46225,12,6);
      for(let i=-2;i<=2;i++)m.rod(.048*i,-.121,.131,.046*i,.047,.135,.008,0xf9c662,5);
      for(let i=-1;i<=1;i++)m.rod(-.111,i*.043-.037,.149,.111,i*.043-.037,.149,.008,0xffe997,5);
      m.block(0,.053,.083,.318,.065,.137,0xcb8626,.027);
      for(const d of sides) {
        const x=.186*d;
        m.rod(.091*d,.016,.021,x,.122,0,.013,ink,5);
        bead(m,x,.141,.028,.049,pearl);
        m.frustum(x,.157,.028,.053,.036,.038,coral,10);
        m.rod(x,.175,.029,x,.212,.029,.011,ink,5);
      }
      break;
    case 'carpark_attendant':
      harness(m,shade);
      paper(m,-.049,.031,.064,shade,.23,.273,.204);
      m.rod(.141,-.143,.062,.167,.021,.062,.038,ink,7);
      m.rod(.163,.003,.062,.18,.117,.062,.039,coral,7);
      break;
  }
}

function staffPacks(m,id,shade,main,rim) {
  switch(id) {
    case 'hawker':m.group(0,-.066,.057,0,()=>bento(m),.814);break;
    case 'tailor':
      m.group(.232,.083,-.016,.5,()=>{
        m.frustum(0,0,0,.054,.054,.129,coral,9);
        for(const d of sides)m.frustum(0,d*.069,0,.068,.068,.019,gleam,9);
        stroke(m,[[.031,.021,.052],[.071,-.038,.056],[.038,-.097,.043],[.062,-.166,.029]],.008,0xfb98b8);
      });
      break;
    case 'tuition_teacher':
      m.group(.194,-.009,.023,.438,()=>{
        for(let i=-1;i<=1;i++)pencil(m,i*.05,.102,.001,i===0?0x57aff4:i===-1?gold:0x65dc71);
        satchel(m,0,-.037,.012,.2,.145,shade,gleam,0x542e66);
      });
      break;
    case 'civil_servant':
      paper(m,-.13,.016,.037,shade,.202,.24,.315);
      paper(m,.103,.021,.072,0x652f40,.207,.259,-.227);
      satchel(m,0,-.074,.093,.335,.143,0x6d3e25,gold);
      break;
    case 'unemployed':
      m.group(.006,.147,.081,0,()=>{
        m.rod(-.092,0,.013,.092,0,.013,.025,shade,7);
        for(const d of sides) m.rod(d*.075,-.004,.022,d*.11,-.142,.019,.012,gleam,6);
        for(const d of sides)bead(m,.113*d,-.147,.018,.024,pearl);
      });
      break;
    case 'florist':
      m.group(-.226,.041,-.018,-.428,()=>{
        for(let i=-1;i<=1;i++) {
          const x=i*.067,y=.18-.049*Math.abs(i);
          m.rod(0,-.123,0,x,y,0,.009,grass,5);
          flower(m,x,y,.019,.079,i?i>0?coral:0xffecb6:0xff94ad);
        }
        leaves(m,-.033,.02,.009,.68);
        m.frustum(0,-.037,.011,.048,.093,.126,0xe49f46,8);
      });
      break;
    case 'barber':
      m.group(.205,.025,.013,.41,()=>{
        m.block(0,0,0,.126,.214,.031,pearl,.011);
        for(let i=-1;i<=1;i++)m.rod(-.056,.056*i+.021,.021,.056,.056*i-.022,.021,.016,i?coral:0x3581c8,5);
        for(const d of sides)m.rod(-.076,d*.114,.009,.076,d*.114,.009,.014,gold,6);
      });
      break;
    case 'middle_manager':case 'financial_advisor':
      harness(m,shade);
      m.group(.021,-.046,.065,0,()=>{
        stroke(m,[[-.072,.095,0],[-.065,.141,0],[.065,.141,0],[.072,.095,0]],.016,ink);
        m.block(0,0,0,.318,.201,.114,shade,.021);
        m.block(0,.043,.054,.307,.107,.037,main,.014);
        for(const d of sides)m.box(.104*d,.006,.08,.038,.046,.013,rim);
        if(id==='financial_advisor') {
          const line=[[-.097,-.067,.068],[-.028,-.016,.067],[.023,-.045,.068],[.091,.019,.08]];
          stroke(m,line,.008,rim,5);
        } else m.rod(-.053,.009,.084,.053,.009,.084,.015,silver,6);
      },1,0,.093);
      break;
    case 'property_agent':
      m.rod(-.194,.08,.014,.194,.08,.014,.016,leather,7);
      for(const d of sides) {
        m.rod(.156*d,.113,.011,.267*d,.219,-.079,.021,shade,5);
        loop(m,d*.076,.046,.03,.061,.062,.012,gold,11);
        m.rod(.076*d,-.004,.038,d*.145,-.143,.012,.015,gold,6);
        for(const i of [0,1])m.rod((.127+.017*i)*d,-.109-i*.034,.014,(.167+.019*i)*d,-.092-i*.035,.014,.011,gleam);
      }
      break;
    case 'startup_founder':
      m.group(0,.101,.099,0,()=>{
        m.frustum(0,.013,0,.065,.037,.151,pearl,8);
        m.frustum(0,.11,0,.041,0,.059,coral,8);
        m.rod(0,.041,.052,0,.041,.079,.031,0x249caa,9);
        for(const d of sides)m.tri([.035*d,.037,.076],[.091*d,-.08,.05],[.04*d,-.047,.068],coral);
        badge(m,0,-.108,.061,.042,gold);
      });
      break;
    case 'personal_trainer':
      m.group(.006,.037,.072,0,()=>{
        m.rod(-.177,0,0,.177,0,0,.026,silver,7);
        for(const d of sides) {
          m.rod(.104*d,0,0,.164*d,0,0,.085,ink,9);
          m.rod(.166*d,0,0,.19*d,0,0,.069,gold,8);
        }
      },1,0,.34);
      break;
  }
}

function vendorPacks(m,id,shade,main,rim) {
  switch(id) {
    case 'kopitiam_barista':
      m.group(.219,.013,.032,.441,()=>{
        m.frustum(0,0,0,.063,.087,.152,pearl,11);
        m.frustum(0,.077,0,.073,.073,.012,leather,11);
        loop(m,.074,0,0,.045,.049,.013,pearl,9);
        m.frustum(0,-.026,0,.078,.079,.033,grass,11);
      });
      break;
    case 'durian_seller':
      harness(m,shade);
      m.ellipsoid(0,0,.073,.156,.164,.113,grass,10,6);
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
        m.group(.074*i,.069*j,.176-.024*(i*i+j*j),.419*i,()=>{
          m.frustum(0,.014,0,.046,0,.068,i===j?0xe5d943:leaf,6);
        },1,1.57-.438*j);
      m.rod(0,.123,.072,.054,.219,.053,.021,leather,6);
      break;
    case 'karung_guni':
      m.ellipsoid(0,-.033,.073,.168,.166,.116,0xc38a57,11,6);
      m.frustum(0,.127,.074,.057,.09,.099,0xf1bc73,8);
      m.frustum(0,.104,.074,.075,.075,.035,shade,8);
      for(let i=0;i<2;i++)m.rod(-.129,.144+i*.044,.082,.115,.188+i*.043,.082,.034,pearl,8);
      m.block(0,-.057,.188,.149,.103,.019,0xf2be74,.009);
      for(const d of sides)m.rod(-.047,d*.039-.057,.201,.047,-.057-d*.039,.201,.006,leather,5);
      break;
    case 'wedding_emcee':
      flower(m,.143,.087,.044,.091,pearl);
      flower(m,.045,.046,.064,.071,coral);
      leaves(m,.173,.126,.021,.523);
      m.group(.117,.003,.056,0,()=>tie(m,0xefa1b4,pearl),.697);
      break;
    case 'social_influencer': case 'karaoke_host':
      m.group(0,.057,id==='karaoke_host'?.066:.126,0,()=>{
        m.block(0,0,0,.289,.186,.101,shade,.021);
        m.block(0,.002,.046,.261,.159,.03,main,.014);
        if (id==='karaoke_host') {
          for(let i=-3;i<=3;i++)m.box(.031*i,0,.065,.015,[.087,.044,.104,.069][Math.abs(i)],.014,i%2?0xff6899:aqua);
        } else {
          for(const d of sides)m.ellipsoid(d*.036,.022,.062,.045,.043,.012,pearl,8,4);
          m.tri([-.081,.026,.067],[0,-.067,.065],[.081,.026,.067],pearl);
        }
      });
      break;
    case 'bubble_tea_barista':
      m.group(.208,.04,.027,.422,()=>{
        m.frustum(0,0,0,.061,.087,.184,0xffc092,12);
        m.frustum(0,.096,0,.093,.093,.031,0xfff5e8,12);
        m.rod(0,.103,0,.04,.205,0,.015,0x289994,6);
        for(let i=-1;i<=1;i++)bead(m,.034*i,-.042,.065-.007*Math.abs(i),.016,ink);
      });
      break;
    case 'delivery_rider':
      m.group(0,.033,.222,0,()=>{
        m.rod(-.155,-.03,0,.155,-.03,0,.026,pearl,6);
        m.ellipsoid(0,-.051,0,.123,.081,.014,pearl,11,6);
        for(let i=-1;i<=1;i++)stroke(m,[[.069*i,0,0],[.069*i-.018,.036,0],[.069*i,.081,0]],.011,pearl,6);
        for(const d of sides)m.rod(.204*d,-.147,0,.204*d,.127,0,.016,shade,5);
      });
      break;
  }
}

export function tailoring(m,id,palette,covered) {
  const [shade,main,rim,,cut]=palette;
  if(!['suit','apron','tunic','zip','field','reflector','sash'].includes(cut))return;
  uniforms(m,id,palette);
  if(covered)return;
  m.group(0,.552,-.412,Math.PI,()=>{
    fieldPacks(m,id,shade,main,rim);
    staffPacks(m,id,shade,main,rim);
    vendorPacks(m,id,shade,main,rim);
  });
}
