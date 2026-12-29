import {piping} from '../modelling.js';
import {surface,finish} from '../surfaces.js';
import {microphone} from './microphone.js';
import {instrument,phone} from './instruments.js';
import {civic} from './civicTools.js';
import {wardrobes} from './wardrobe.js';
import {orb,censer} from './foci.js';
import {serviceCarbine} from './firearms.js';
import {bead,badge,brass,gold,ink,leather,loop,pearl,silver,steel,sides} from './figure.js';
import {vendor} from './vendors.js';
export {basket,durian} from './vendors.js';

const red=0xeb4141;
function handle(m,tip,c=leather,w=.037) {
  m.frustum(0,(tip-.137)/2,0,w,w,tip+.137,c,9);
  m.frustum(0,-.117,0,w+.014,w+.014,.042,gold,9);
  m.frustum(0,.116,0,w+.014,w+.014,.029,gold,9);
}
export function shaker(m) {
  m.lathe([[-.099,0,0,steel],[-.088,.079,.079,steel],[-.061,.094,.094,pearl],
    [.124,.113,.113,silver],[.181,.116,.116,ink],[.199,.102,.102,steel],
    [.228,.062,.062,red],[.239,0,0]],12,true);
  m.frustum(0,.151,0,.117,.117,.063,red,12);
  m.frustum(0,.249,.044,.043,.046,.061,ink,9);
  m.box(0,.28,-.013,.058,.022,.166,red);
  for(const d of sides){
    m.box(0,.029,d*.101,.111,.036,.017,red);
    m.box(0,.029,d*.105,.036,.114,.017,red);
  }
}
export function drink(m,tea=false) {
  m.frustum(0,.107,0,.088,.119,.278,tea?0xe6a66c:0xfff6e8,12);
  m.frustum(0,.251,0,.126,.125,.036,tea?0xbd4697:0x4387c8,12);
  if (tea) {
    for (let i=0;i<9;i++) bead(m,.09*Math.cos(i*.689),i%2*.042+.017,.09*Math.sin(i*.689),.026,ink);
    m.rod(0,.261,0,.042,.409,0,.023,red);
  } else {
    surface(m,finish.glaze,()=>{
      const ring=t=>t*2*Math.PI;
      piping(m,t=>[.121*Math.sin(ring(t)),.266,.121*Math.cos(ring(t))],24,.009,0x225387);
      m.frustum(0,.219,0,.117,.119,.009,0x448fba,21);
      m.frustum(0,-.027,0,.087,.091,.016,0x5187b1,18);
      m.frustum(0,.269,0,.109,.111,.009,leather,20);
      piping(m,t=>[.102+.067*Math.cos(ring(t)),.105+.084*Math.sin(ring(t)),0],18,.018,pearl);
      for(const i of [-1,0,1]){
        const a=i*.256;
        m.group(.109*Math.sin(a),.121,.109*Math.cos(a),a,()=>{
          m.group(0,0,0,0,()=>m.ellipsoid(0,0,0,.012,.024,.006,0x33699e,8,4),1,0,i*-.573);
        });
      }
    });
  }
}
// Tools are modelled around the palm, with +Y along a shaft and +Z
// facing out of a camera, book or display.
export function implementInHand(m,id,p) {
  const {t,release:k,ready:r,slot,active,time}=p;
  const [shadow,c,edge]=wardrobes[id]||wardrobes.novice;
  const pat=p.kit?.pattern||{id,c,shadow,shine:silver,gem:0xffcf58,edge,rank:1,mark:'stars'};
  switch (id) {
    case 'priest':return orb(m,time,active,p.kit?.pattern);
    case 'zealot':return censer(m,time,active,p.kit?.pattern);
    case 'tuition_teacher':case 'startup_founder':case 'event_photographer':case 'financial_advisor':
    case 'social_influencer':case 'middle_manager':case 'karaoke_host':case 'wedding_emcee':
      return instrument(m,id,pat,k,r);
    case 'civil_servant':case 'policeman':case 'unemployed':case 'firefighter':case 'staff_nurse':case 'estate_technician':
    case 'wildlife_rescuer':case 'mrt_controller':case 'property_agent':case 'queue_marshal':case 'carpark_attendant':
      return civic(m,id,pat,k,active,slot);
    case 'ns_regular':return serviceCarbine(m,p.kit?.pattern);
    default:return vendor(m,id,pat,p);
  }
}

export function otherTool(m,id) {
  switch (id) {
    case 'civil_servant':
      // A file with a tab, memo paper, a signed bottom line and a clip.
      m.block(0,.119,0,.303,.372,.041,0xce863d,.013);
      m.block(-.066,.3,0,.138,.054,.036,0xf7b655,.007);
      m.block(0,.12,.021,.267,.337,.017,pearl,.005);
      m.block(0,.265,.046,.108,.046,.018,steel,.01);
      m.box(-.035,.191,.035,.128,.018,.006,ink);
      for(let i=0;i<4;i++)m.box(-.003,.148-i*.032,.035,.194,.008,.007,steel);
      m.curve([[-.082,.019,.034,.008,ink],[-.044,.042,.034,.008],[-.031,.012,.034,.008],[.027,.027,.034,.008]],5);
      return;
    case 'hawker':
      handle(m,.351,steel,.028);
      m.block(0,.413,0,.16,.177,.03,silver,.012);
      return;
    case 'fisher': return; // The second hand turns the reel.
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
    case 'kopitiam_barista': drink(m); return;
    case 'personal_trainer': shaker(m); return;
    case 'social_influencer': case 'property_agent': phone(m); return;
    case 'estate_technician':
      handle(m,.141,red,.044);
      m.frustum(0,.241,0,.013,.013,.224,silver,7);
      m.box(0,.36,0,.041,.049,.007,steel);
      return;
    case 'staff_nurse':
      m.frustum(0,.089,0,.053,.052,.204,pearl,11);
      m.frustum(0,.193,0,.058,.058,.031,0x30a67d,10);
      m.frustum(0,.118,0,.054,.054,.062,red,10);
      m.box(0,.118,.054,.041,.014,.009,pearl);
      m.box(0,.118,.054,.014,.041,.009,pearl);
      return;
    case 'unemployed':
      m.block(0,.039,0,.241,.321,.023,pearl,.007);
      m.box(-.06,.135,.013,.064,.069,.007,steel);
      m.box(.041,.154,.013,.081,.017,.007,ink);
      for(let j=0;j<4;j++)m.box(0,.064-j*.032,.014,.177,.009,.007,steel);
      return;
    case 'karaoke_host': m.group(0,-.01,0,0,()=>microphone(m),.795); return;
    case 'tailor': m.rod(0,-.073,0,0,.356,0,.014,silver,5); return;
    case 'carpark_attendant':
      m.lathe([[-.172,0,0,steel],[-.161,.018,.018,silver],[-.139,.02,.02,0xc73224],
        [-.117,.026,.026,ink],[.123,.026,.026,0x1b344e],[.197,.023,.023,silver],
        [.205,.024,.024,gold],[.211,.023,.023,steel],[.244,.006,.006,ink],[.247,0,0]],10,true);
      m.rod(-.025,-.12,0,-.024,-.049,0,.007,silver,6);
      return;
  }
}
