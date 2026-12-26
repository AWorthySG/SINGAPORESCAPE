import { bead, badge, brass, gold, gleam, ink, leather, loop, pearl, sides, silver, steel, stroke } from './figure.js';
import { flower, leaves } from './headwear.js';

const red=0xeb4141, mint=0x25c498, cyan=0x57d8ee, violet=0x9d54cb, black=0x182233;
function handle(m,tip,c=leather,w=.037) {
  m.frustum(0,(tip-.137)/2,0,w,w,tip+.137,c,9);
  m.frustum(0,-.117,0,w+.014,w+.014,.042,gold,9);
  m.frustum(0,.116,0,w+.014,w+.014,.029,gold,9);
}
function slab(m,w,h,d,c) {
  m.block(0,.118,0,w,h,d,c,.018);
}
export function durian(m,r=.121) {
  m.group(0,0,0,0,()=>{
    m.ellipsoid(0,0,0,.116,.132,.116,0x9dba2e,10,6);
    for (let i=0;i<9;i++) for (const j of [-1,0,1]) m.group(0,0,0,i*.698+.283*j,()=>{
      m.frustum(0,.122,0,.044,0,.082,i%2?0xa3b72a:0xcbd637,5);
    },1,1.571+j*.713);
    m.rod(0,.11,0,.04,.201,0,.023,leather);
  },r/.121);
}
export function drink(m,tea=false) {
  m.frustum(0,.107,0,.088,.119,.278,tea?0xe6a66c:0xfff6e8,12);
  m.frustum(0,.251,0,.126,.125,.036,tea?0xbd4697:0x4387c8,12);
  if (tea) {
    for (let i=0;i<9;i++) bead(m,.09*Math.cos(i*.689),i%2*.042+.017,.09*Math.sin(i*.689),.026,ink);
    m.rod(0,.261,0,.042,.409,0,.023,red);
  } else {
    m.frustum(0,.269,0,.093,.096,.009,leather,12);
    loop(m,.102,.105,0,.068,.084,.018,pearl,8);
  }
}
function screen(m,c=cyan) {
  m.block(0,.116,0,.173,.29,.046,ink,.018);
  m.block(0,.131,.026,.135,.216,.016,c,.007);
  m.rod(-.054,.086,.04,.036,.208,.04,.009,pearl,5);
  bead(m,0,.006,.024,.014,silver);
}
function caseHandle(m,x,y,z,r,c) {
  stroke(m,[[x-r,y,z],[x-r,y+r,z],[x+r,y+r,z],[x+r,y,z]],.022,c);
}
export function basket(m) {
  m.lathe([[-.086,.147,.129,brass],[-.038,.174,.157,0xe8a441],[.116,.204,.184,leather],[.152,.206,.187]],12);
  for (let i=-2;i<=2;i++) {
    leaves(m,.064*i,.161,.023,.886);
    flower(m,.072*i,.217+(i%2?.046:0),.121,.078,i%2?0xffb640:0xfd5993);
  }
}
function book(m,open,c) {
  for (const d of sides) m.group(0,.136,.026,-d*(open?.441:1.224),()=>{
    m.block(.121*d,0,0,.241,.314,.056,c,.018);
    m.block(.121*d,.003,.032,.211,.286,.026,pearl,.011);
    for (let i=-1;i<=2;i++) m.box(.12*d,.05*i,.049,i===-1?.085:.159,.009,.009,0x467491);
  });
}
function reel(m) {
  m.rod(-.068,.119,.036,.078,.119,.036,.074,steel,10);
  m.rod(-.079,.119,.037,-.093,.119,.037,.059,gold,9);
}
function lamp(m) {
  m.rod(0,.131,0,0,.31,0,.043,brass);
  m.frustum(0,.32,0,.106,.166,.134,gold,9);
  m.frustum(0,.443,0,.166,.052,.14,leather,9);
  for (let i=0;i<7;i++) bead(m,Math.sin(i*.898)*.139,.386,Math.cos(i*.898)*.139,.037,0xff8939);
}

// Tools are modelled around the palm, with +Y along a shaft and +Z
// facing out of a camera, book or display.
export function implementInHand(m,id,p) {
  const {t,release:k,ready:r,slot,active,time}=p;
  switch (id) {
    case 'merchant':
      handle(m,.512,leather);
      m.frustum(0,.447,0,.041,.087,.152,gold);
      bead(m,0,.567,0,.107,0xe89224);
      badge(m,0,.564,.102,.066,gleam);
      return;
    case 'priest':
      m.ellipsoid(0,.204+.069*active,0,.137,.137,.137,cyan);
      loop(m,0,.205+.069*active,0,.173,.173,.019,gold);
      badge(m,0,.21+.069*active,.142,.079,gleam,6);
      return;
    case 'zealot':
      for (const d of sides) m.rod(0,0,0,d*.107,.344,0,.012,gold,5);
      lamp(m);
      return;
    case 'hawker':
      m.rod(0,0,0,0,0,.25,.045,leather);
      m.group(0,.013,.438,0,()=>{
        m.lathe([[-.108,0,0,ink],[-.086,.167,.166,ink],[.022,.293,.293,steel],
          [.051,.296,.296,silver],[.057,.275,.275,black],[-.06,.15,.15,black],[-.081,0,0]],16,true);
        for (let i=-2;i<=2;i++) bead(m,.073*i,.017+k*(.236+.101*Math.cos(i*3)),.062*(i%2),.045,[red,gleam,mint][Math.abs(i)]);
      },1,-k*.556);
      return;
    case 'fisher': {
      reel(m);
      const pts=[[0,-.213,0],[0,.574,0],[0,.997,.054-.131*r],[0,1.276,.123-.276*r+.104*k]];
      stroke(m,pts,.021,leather,6);
      for (const pt of pts.slice(1)) bead(m,...pt,.033,gold);
      if (t<.53 || t>.976) {
        m.rod(...pts[3],.039,.81,.245,.007,pearl,4);
        bead(m,.039,.81,.245,.062,red);
        m.frustum(.039,.789,.245,.055,.061,.041,pearl,8);
      }
      return;
    }
    case 'tailor':
      m.frustum(0,.173,0,.113,.115,.197,0xf35f8a,12);
      for (const y of [.069,.282]) m.frustum(0,y,0,.135,.132,.028,brass,12);
      m.rod(-.096,.003,.051,.108,.52,0,.013,silver,6);
      m.rod(0,.126,0,-.134,.261,.201,.009,red,5);
      return;
    case 'tuition_teacher': book(m,true,0x29a170); return;
    case 'civil_servant':
      caseHandle(m,0,-.138,0,.086,leather);
      m.block(0,-.257,0,.49,.318,.157,0x5d3028,.039);
      m.block(0,-.238,.073,.46,.098,.027,0x995331);
      m.block(0,-.291,.096,.078,.057,.031,gold,.012);
      return;
    case 'policeman':
      handle(m,.614,black,.044);
      m.rod(0,.201,0,0,.201,-.204,.035,ink);
      m.frustum(0,.648,0,.051,.044,.084,silver);
      return;
    case 'ns_regular':
      m.block(0,.041,-.106,.102,.119,.364,0x495638,.017);
      m.block(0,.076,.179,.117,.134,.359,ink,.02);
      m.block(0,-.067,.206,.079,.184,.086,0x445339,.018);
      m.rod(0,.097,.27,0,.097,.814,.041,black);
      m.rod(0,.097,.334,0,.097,.563,.081,0x4f663b);
      m.block(0,.169,.666,.029,.123,.029,steel);
      m.rod(0,.193,.066,0,.193,.249,.05,steel);
      return;
    case 'unemployed': {
      handle(m,.861,steel,.023);
      const opened=slot==='C'||slot==='B'||slot==='T';
      const width=.102+(opened?.475:.01)*active;
      m.frustum(0,.538+.194*active,0,width,.037,.55-.31*active,0x2782ab,12);
      for (let i=0;i<6;i++) m.rod(Math.cos(i*1.047)*width,.263+.349*active,Math.sin(i*1.047)*width,0,.824,0,.009,pearl,5);
      stroke(m,[[0,-.102,0],[.016,-.207,0],[.074,-.22,0],[.107,-.183,0]],.025,leather);
      return;
    }
    case 'firefighter':
      m.rod(0,0,-.196,0,0,.39,.089,red,10);
      m.rod(0,0,.381,0,0,.619,.059,steel,10);
      for (const z of [.109,.306,.573]) m.rod(0,0,z,0,0,z+.061,.101,gold,10);
      m.rod(0,0,-.218,0,0,-.14,.093,brass,10);
      return;
    case 'staff_nurse':
      caseHandle(m,0,-.06,0,.069,silver);
      m.block(0,-.179,0,.369,.264,.172,pearl,.04);
      m.block(0,-.179,.094,.168,.057,.021,red);
      m.block(0,-.179,.094,.056,.163,.023,red);
      return;
    case 'estate_technician':
      handle(m,.534,steel,.057);
      for (const d of sides) stroke(m,[[0,.501,0],[.104*d,.57,0],[.108*d,.707,0]],.045,silver);
      return;
    case 'barber':
      for (const d of sides) m.group(0,.088,0,0,()=>{
        loop(m,0,-.091,0,.052,.068,.016,ink,8);
        m.frustum(0,.193,.016*d,.035,0,.378,silver,6);
      },1,0,d*(.449+.11*r-.414*k));
      bead(m,0,.088,.022,.029,gold);
      return;
    case 'florist': basket(m); return;
    case 'wildlife_rescuer':
      handle(m,.661,brass);
      loop(m,0,.911,0,.246,.279,.019,mint);
      for (let i=-2;i<=2;i++) {
        const f=i*.073;
        m.rod(f,.697,0,f,1.111,0,.009,pearl,4);
        m.rod(-.202,.911+f,0,.202,.911+f,0,.009,pearl,4);
      }
      return;
    case 'social_influencer':
      handle(m,.519,steel,.022);
      loop(m,0,.636,0,.221,.221,.033,pearl);
      m.group(0,.511,0,0,()=>screen(m,0xf581b3));
      return;
    case 'financial_advisor':
      slab(m,.222,.318,.066,black);
      m.block(0,.212,.039,.168,.079,.018,mint);
      for (const i of [-1,0,1]) for (const j of [-1,0,1]) m.box(.057*i,.063+.054*j,.044,.037,.038,.025,i===1?gold:pearl);
      return;
    case 'property_agent':
      handle(m,.661);
      m.block(0,.58,0,.507,.333,.082,red);
      m.block(0,.58,.042,.457,.271,.024,pearl,.011);
      m.tri([-.13,.584,.064],[.13,.584,.064],[0,.693,.064],red);
      m.block(0,.545,.056,.18,.12,.018,brass);
      m.block(0,.521,.068,.048,.081,.015,gold);
      return;
    case 'middle_manager':
      m.frustum(0,.124,0,.029,.025,.429,ink);
      m.frustum(0,.346,0,.039,.037,.047,silver);
      bead(m,0,.377,0,.029,red);
      return;
    case 'startup_founder':
      m.block(0,0,.101,.516,.039,.314,silver,.014);
      m.block(0,.022,.111,.458,.016,.179,ink,.005);
      m.group(0,.188,-.074,0,()=>{
        m.block(0,0,0,.507,.367,.044,steel);
        m.block(0,0,.024,.466,.331,.019,black);
        m.block(0,0,.041,.442,.307,.017,0x21588c);
        stroke(m,[[-.176,-.086,.056],[-.079,-.019,.056],[.032,-.04,.056],[.181,.093,.056]],.012,mint);
      },1,-.112);
      return;
    case 'personal_trainer':
      loop(m,0,-.097,0,.147,.114,.041,ink);
      m.ellipsoid(0,-.269,0,.199,.19,.165,black);
      badge(m,0,-.244,.168,.069,gold);
      return;
    case 'kopitiam_barista':
      m.rod(0,0,0,.263,.062,0,.029,silver,7);
      m.frustum(.341,-.069,0,.068,.138,.264,pearl,12);
      m.frustum(.341,.077,0,.148,.15,.04,steel,12);
      m.frustum(.341,.094,0,.13,.131,.013,leather,12);
      return;
    case 'mrt_controller':
      handle(m,.286,ink);
      m.rod(0,.41,-.035,0,.41,.035,.183,pearl,16);
      for (const d of sides) m.rod(0,.41,.03*d,0,.41,.041*d,.15,d===1?mint:red,16);
      return;
    case 'queue_marshal':
      handle(m,.882,silver,.048);
      m.frustum(0,-.117,0,.198,.096,.107,ink);
      m.frustum(0,.79,0,.094,.097,.142,ink);
      m.rod(0,.776,0,.122+.369*k,.664,.196,.029,red);
      bead(m,0,.914,0,.097,gold);
      return;
    case 'durian_seller':
      m.block(0,-.041,0,.534,.212,.36,brass);
      for (const d of sides) {
        m.block(0,.056,d*.173,.574,.067,.034,0xffc274);
        m.group(.126*d,.133,0,0,()=>durian(m));
      }
      return;
    case 'wedding_emcee':
      handle(m,.184,ink,.035);
      bead(m,0,.253,0,.091,gold);
      m.frustum(0,.246,0,.096,.097,.019,gleam);
      return;
    case 'carpark_attendant':
      slab(m,.241,.314,.054,0xf39641);
      for (let i=-1;i<2;i++) {
        m.block(0,.126+i*.079,.033,.207,.057,.016,pearl);
        m.box(-.058,.126+i*.079,.051,.037,.046,.012,red);
      }
      return;
    case 'karung_guni':
      m.ellipsoid(0,-.237,0,.194,.253,.171,0xd09450);
      m.frustum(0,.043,0,.057,.117,.173,0xebbc7c,9);
      m.frustum(0,.009,0,.096,.091,.043,leather);
      m.rod(.026,0,0,.122,.231,0,.051,steel,7);
      m.ellipsoid(-.049,.146,0,.066,.084,.073,0x3a996c);
      return;
    case 'event_photographer':
      m.block(0,0,0,.399,.239,.126,black);
      m.block(0,.133,0,.146,.093,.092,ink);
      m.block(0,.141,.051,.121,.066,.019,pearl);
      m.rod(0,0,0,0,0,.251,.094,steel,12);
      m.rod(0,0,.152,0,0,.273,.116,ink,12);
      m.rod(0,0,.265,0,0,.281,.085,0x2177af,12);
      bead(m,-.026,.024,.286,.027,cyan);
      return;
    case 'bubble_tea_barista': drink(m,true); return;
    case 'karaoke_host':
      slab(m,.138,.319,.067,violet);
      bead(m,0,.194,.036,.052,pearl);
      for (const i of [-1,0,1]) m.block(0,.084+i*.042,.044,.09,.025,.023,i===0?mint:gold);
      break;
  }
}

export function otherTool(m,id) {
  switch (id) {
    case 'hawker':
      handle(m,.351,steel,.028);
      m.block(0,.413,0,.16,.177,.03,silver,.012);
      return;
    case 'fisher':
      m.block(0,-.147,0,.301,.198,.164,0x2d757f);
      m.block(0,-.083,0,.313,.042,.174,silver);
      return;
    case 'merchant':
      m.ellipsoid(0,-.111,0,.123,.136,.126,0xb26b32);
      m.frustum(0,.01,0,.072,.099,.087,leather);
      badge(m,0,-.114,.118,.059,gold);
      return;
    case 'barber':
      m.block(0,.093,0,.038,.368,.036,brass);
      for (let i=0;i<8;i++) m.box(.055,.03*i+.071,0,.106,.014,.032,gold);
      return;
    case 'tuition_teacher': handle(m,.261,red,.021); return;
    case 'startup_founder': return;
    case 'kopitiam_barista': case 'personal_trainer': drink(m); return;
    case 'social_influencer': case 'property_agent': screen(m); return;
    case 'estate_technician': case 'staff_nurse': m.block(0,-.116,0,.256,.183,.151,red); return;
    case 'unemployed': m.block(0,.039,0,.277,.307,.039,pearl); return;
    case 'karaoke_host': handle(m,.137,ink); bead(m,0,.191,0,.071,silver); return;
    case 'tailor': m.rod(0,-.073,0,0,.356,0,.014,silver,5); return;
    case 'carpark_attendant': handle(m,.167,ink,.025); return;
  }
}
