import { helm } from './helm.js';
import { swingTool } from './swingTool.js';
import { fishing } from './angling.js';
import { obstacleHands, tradeHands } from './activities.js';
import { arm } from './joints.js';
import { loop, steel, silver, ink, gold, pearl, leather, brass, sides } from './figure.js';
import { basket } from './tools.js';

function hand(m,p,side,at) { arm(m,side,at,p.trim); return at; }
function pick(m,kind,edge) {
  m.frustum(0,.291,0,.044,.032,.918,leather,8);
  m.frustum(0,.661,0,.058,.056,.14,gold,8);
  if (kind==='mine'||kind==='excavate'||kind==='farm_dig') {
    for (const d of sides) {
      m.rod(0,.718,0,0,.681,d*.194,.058,edge||steel,7);
      m.group(0,.642,.251*d,0,()=>m.frustum(0,0,0,.063,.009,.187,silver,6),1,1.996*d);
    }
  } else {
    m.block(0,.7,0,.154,.169,.332,steel,.03);
    m.block(0,.696,.168,.159,.157,.079,silver,.019);
    m.block(0,.698,-.16,.146,.127,.056,silver,.021);
  }
}
export function work(m,p) {
  const {work:id,t,ready:a,release:q}=p;
  if (id==='helm') return helm(m,p);
  if (id.startsWith('fish_')) return fishing(m,p);
  if (id.startsWith('agility_')) return obstacleHands(m,p);
  if (tradeHands(m,p)) return;
  if (id==='mine') return swingTool(m,p,()=>pick(m,id,p.implement?.colour));
  if (/smith|build|farm_dig|excavate/.test(id)) {
    const high=/farm_dig|excavate/.test(id);
    const pos=hand(m,p,-1,[-.421+.254*q,.586+.523*a-.077*q,.276+.259*q]);
    hand(m,p,1,[.41-.264*q,.519+.073*a,.366+.061*q]);
    m.group(...pos,.04,()=>pick(m,id,p.implement?.colour),1,.758-1.022*a+q*(high?1.313:.947));
  } else if (id==='saw'||id==='fletch'||id==='craft'||id==='restore') {
    hand(m,p,1,[.181,.562,.595]);
    m.rod(.354,.56,.615,-.241,.56,.55,.061,brass,7);
    const at=hand(m,p,-1,[-.212+.071*q,.692+.083*a,.517+.233*Math.sin(6.28*t)]);
    m.group(...at,.068,()=>{
      m.block(0,0,0,.082,.117,.179,leather,.028);
      m.box(0,0,.226,.022,.097,.351,silver);
      if (id==='saw') for (let i=0;i<6;i++) m.frustum(0,-.058,.128+.05*i,.004,.032,.044,steel,4);
    },1,.157);
  } else if (id==='pray'||id==='rest'||id==='offer'||id==='bury') {
    for (const d of sides) hand(m,p,d,[d*(.292-.181*q),.568+.176*q,.427]);
  } else if (id==='cook'||id==='stir'||id==='herb'||id==='smelt'||id==='kiln'||id==='firemake') {
    const pot=hand(m,p,1,[.27,.448,.482]);
    m.group(...pot,0,()=>{
      m.frustum(-.182,.022,.106,.151,.246,.171,id==='kiln'?0xbb5f34:ink,10);
      m.frustum(-.182,.114,.106,.214,.214,.021,id==='herb'?0x8ace5a:0xf38b33,10);
      for (let i=0;i<3;i++) m.ellipsoid(-.231+.047*i,.163,.092*i,.046,.054,.047,i===1?0xe55229:gold,6,4);
    });
    const end=hand(m,p,-1,[-.223+.118*Math.cos(t*6.28),.813+.105*a,.476+.125*Math.sin(t*6.28)]);
    m.rod(...end,.087+.061*Math.cos(t*6.28),.57,.594+.081*Math.sin(t*6.28),.024,leather,6);
  } else if (id==='dive'||id==='dive_surface') {
    for (const d of sides) hand(m,p,d,[d*(.642-.434*q),.6+.171*a,.211+.447*q]);
    const gear=p.implement?.id||'',c=p.implement?.colour||0x2776ab;
    const visor=gear.includes('helm')||gear.includes('rebreather');
    m.frustum(0,.893,-.421,.141,.12,.712,visor?c:steel,10);
    m.frustum(0,1.223,-.421,.125,.097,.096,gold,8);
    for (const d of sides) {
      loop(m,.166*d,1.052,.372,.154,.123,visor?.034:.024,c,12);
      m.rod(.313*d,1.059,.362,.417*d,1.041,-.041,.019,ink);
      const fin=gear==='swim_fins'?gold:c;
      m.ellipsoid(.144*d,.082,.211,.15,.058,.246,fin,9,5);
      m.rod(.189*d,.118,.161,.233*d,.109,.425,.012,pearl,5);
      if(visor)m.curve([[.217*d,.928,.361,.031,c],[.446*d,.821,.208,.035,ink],[.489*d,.843,-.151,.041],[.09*d,.993,-.416,.032]]);
      if(gear.includes('suit'))m.ellipsoid(.419*d,.662,.03,.087,.129,.108,c,8,4);
    }
    if(gear==='snorkel'){
      m.curve([[.177,.838,.328,.033,c],[.387,.902,.291,.031],[.451,1.348,.122,.031],[.434,1.671,-.056,.036]]);
      m.frustum(.434,1.684,-.056,.044,.041,.072,0xff5c36);
    }
  } else if (id==='photo_frame'||id==='photo_snap') {
    const grade={fine_camera_rig:1,master_camera_rig:2,grand_camera_rig:3}[p.prop]||0;
    const trim=[steel,0x418c91,0x8556b9,gold][grade];
    const hold=id==='photo_frame'?Math.min(1,p.phase*1.54):1;
    const low=.57+.259*hold;
    const press=id==='photo_snap'?.033*q:0;
    for (const d of sides) {
      hand(m,p,d,[d*.216,low+(d>0?.062-press:-.043),.454]);
      m.rod(.24*d,.74,.286,.202*d,low+.021,.474,.018,leather,6);
    }
    m.block(0,low,.528,.434,.223,.198,ink,.028);
    m.block(0,low+.086,.524,.429,.061,.203,trim,.017);
    m.block(-.021,low+.125,.535,.128,.056,.093,steel,.015);
    m.rod(.166,low+.074,.482,.166,low+.135-press,.482,.032,0xe5553d,9);
    const end=.734+.034*grade;
    m.rod(0,low,.604,0,low,end,.113,steel,12);
    m.rod(0,low,end-.03,0,low,end,.121,trim,12);
    m.rod(0,low,end,0,low,end+.018,.092,ink,12);
    m.rod(0,low,end+.018,0,low,end+.021,.068,0x266f86,12);
    m.ellipsoid(-.022,low+.025,end+.021,.021,.017,.009,0x9ef3ff,7,4);
    m.block(.15,low+.047,.634,.067,.051,.026,pearl);
    if(grade>=2) {
      m.block(0,low+.101,end-.021,.208,.024,.147,ink);
      for(const d of sides)m.rod(0,low-.079,.522,d*.255,.031,.735,.022,steel,6);
      m.rod(0,low-.079,.522,0,.031,.314,.019,steel,6);
    }
    if (press>.021)m.ellipsoid(.15,low+.047,.68,.072,.083,.074,pearl,7,4);
  } else {
    const pt=hand(m,p,1,[.361,.434,.352]);
    m.group(...pt,0,()=>basket(m),.767);
    hand(m,p,-1,[-.344+.252*q,.492-.221*q+.144*a,.322+.359*q]);
  }
}
