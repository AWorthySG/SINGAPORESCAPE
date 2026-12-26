import { catchModel } from './catches.js';
import { obstacleHands, tradeHands } from './activities.js';
import { arm } from './joints.js';
import { loop, steel, silver, ink, gold, pearl, leather, brass, sides, stroke } from './figure.js';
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
function fishing(m,p) {
  const {work:id,release:q,ready:a,phase:t}=p;
  const c=p.implement?.colour;
  const caught=(x,y,z,size,pitch=0)=>{
    if(!p.caught)return;
    m.group(x,y,z,-1.12,()=>catchModel(m,p.caught,t*2.06,true),size,pitch,.19*Math.sin(t*12));
  };
  const throwing=id.endsWith('cast')||id.endsWith('throw');
  const haul=/reel|raise|haul/.test(id);
  const y=.565+.289*a*(throwing||haul?1:.11)+.16*q*(haul?1:.09);
  const root=hand(m,p,-1,[-.244,y,.482+a*.102]);
  hand(m,p,1,[.16,.571+.078*Math.sin(t*12),.475+.066*q]);
  const down=throwing?.79-.524*a+.683*q:.924-q*.447*(haul?1:0);
  if (id.includes('harpoon')) {
    m.group(...root,0,()=>{
      m.frustum(0,.318,0,.034,.029,1.421,leather,7);
      m.frustum(0,1.138,0,.064,.001,.291,c||silver,6);
      for(const d of sides)m.sweep([[0,1.147,0,.034,c||steel],[.081*d,1.044,0,.029],[.119*d,.994,0,.003]]);
      if(t>.49)caught(0,1.192,0,.378);
    },1,down+.47);
    return;
  }
  if (id.includes('cage')) {
    const d=Math.max(.706,p.reach||.912)*(1-(haul?.48*t:0));
    const lift=haul?.294*t:0;
    m.group(0,lift,0,0,()=>{
      if(haul)caught(0,.195,d,.281);
      m.rod(root[0],root[1]-lift,root[2],0,.241,d,.013,leather,5);
      for (let i=0;i<3;i++) m.frustum(0,.095+.107*i,d,.242,.208,.029,c||brass,9);
      for (let i=0;i<7;i++) {
        const x=Math.sin(.898*i)*.216,z=Math.cos(.898*i)*.216;
        m.rod(x,.086,d+z,x,.328,d+z,.022,0x4a575c,5);
      }
    });
    return;
  }
  if (id.includes('net')) {
    m.group(...root,0,()=>{
      m.frustum(0,.163,0,.034,.033,.632,leather,7);
      loop(m,0,.753,0,.309,.312,.026,c||gold,12);
      if(haul)caught(0,.756,-.133,.329);
      for (let i=-2;i<=2;i++) {
        const a=i*.113,b=Math.sqrt(.31*.31-a*a);
        m.rod(a,.755-b,0,0,.75,-.291,.009,pearl,4);
        m.rod(a,.755+b,0,0,.75,-.291,.009,pearl,4);
      }
    },1,down+.688);
    return;
  }
  const flex=p.bend||.072*Math.sin(t*6.28);
  const z=Math.sin(down),h=Math.cos(down);
  const a1=[root[0],y+.794*h,root[2]+.794*z];
  const tip=[root[0],a1[1]+.588*h-.178*flex,a1[2]+.588*z-.042*flex];
  m.rod(...root,...a1,.026,leather,7);
  m.rod(...a1,...tip,.021,c||steel,6);
  m.rod(...a1,a1[0],a1[1]+.052*h,a1[2]+.052*z,.03,gold,7);
  m.rod(-.239,y+.014,.538,-.117,y+.014,.538,.089,ink,9);
  const distance=Math.max(.671,p.reach||1.626);
  const k=throwing?Math.min(1,t*1.61):haul?1-t:1;
  const end=[root[0]*(1-k),.071+(p.bank||0)*k+(1-k)*(.478+Math.sin(t*3.14)*.13),tip[2]*(1-k)+distance*k];
  stroke(m,[tip,[(tip[0]+end[0])/2,(tip[1]+end[1])*.468,(tip[2]+end[2])/2],end],.008,0xd2ebe4,4);
  m.ellipsoid(...end,.051,.081,.048,0xea4741,7,4);
  m.frustum(end[0],end[1]-.038,end[2],.047,.056,.054,pearl,7);
  if(p.implement?.hook&&(!haul||!p.caught)&&k<.917){
    m.rod(...end,end[0],end[1]-.16,end[2],.009,steel,4);
    m.group(end[0],end[1]-.211,end[2],1.387+.491*Math.cos(t*8),()=>m.append(p.implement.hook),.217,0,-.79);
  }
  if(haul)caught(end[0],end[1]-.226,end[2],.372,-1.534+.263*Math.sin(t*12));
}

export function work(m,p) {
  const {work:id,t,ready:a,release:q}=p;
  if (id.startsWith('fish_')) return fishing(m,p);
  if (id.startsWith('agility_')) return obstacleHands(m,p);
  if (tradeHands(m,p)) return;
  if (/mine|smith|build|farm_dig|excavate/.test(id)) {
    const high=/mine|farm_dig|excavate/.test(id);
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
