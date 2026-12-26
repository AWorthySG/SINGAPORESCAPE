// Tucked coverts, long primaries and the tail are separate from the breast.
// Walking species can raise their wings without lifting off the floor.
import { eye, cheek, swoop, shade, pearl, dark, gold, sides } from './shapes.js';
import { bead } from '../../preview-3d/models/figure.js';

const obsidian=0x40354f;
function plume(m,x,y,z,a,b,length,w,c,tip,eyeSpot=false) {
  m.group(x,y,z,0,()=>{
    m.ellipsoid(0,length*.494,0,w,length*.527,w*.464,c,8,4);
    m.rod(0,.021,.013,0,length*.786,.023,.012,tip,5);
    m.ellipsoid(0,length*.834,.02,w*.761,length*.154,w*.377,tip,7,4);
    if (eyeSpot) {
      m.ellipsoid(0,length*.833,.039,w*.485,length*.111,.025,0xf0c22c,7,4);
      for (const d of sides) {
        m.ellipsoid(0,length*.842,.043*d,w*.31,length*.071,.028,0x124b86,7,4);
        bead(m,.006,length*.856,.066*d,.017,0x8ce4e9);
      }
    }
  },1,b,a);
}

function fannedTail(m,key,y,hit,t) {
  const fancy=key.includes('peafowl');
  const tilt=-.26+.062*Math.sin(t*3)-hit*.47;
  m.group(0,y,-.2,0,()=>{
    for (let i=-6;i<=6;i++) {
      const col=fancy?0x289e94:0xd66736;
      plume(m,0,0,-.056+.004*i*i,i*.218,0,.753+.087*Math.cos(i*.46),.119,
        i%2?col:shade(col,.759),fancy?0x71bd42:0xffb52e,true);
    }
  },1,tilt);
}

export function avian(m,p) {
  const {key,t,hit,step}=p;
  const owl=/owl|screech/.test(key),long=/stork|heron|crane|cassowary/.test(key);
  const fan=/peafowl|argus/.test(key),swift=/tern|plover|petrel|eagle|kite|sunbird|firebird|garuda/.test(key);
  const hen=/junglefowl|phoenix|firebird|garuda/.test(key);
  const sun=key.includes('sunbird'),eagle=/eagle|garuda|kite/.test(key);
  const duck=key==='ducks',cassowary=key.includes("cassowary");
  const tuft=hen||fan||owl||cassowary;
  const snow=/heron|stork|eagle|tern/.test(key);
  const mantle=key==='great_argus'?0xac5630:key==='sentosa_peafowl'?0x1574af:
    key==='phoenix_chick'?0xf47a2b:key==='javan_myna'?0x4b425d:p.c;
  const head=owl?shade(mantle,1.126):snow?0xfff3de:cassowary?0x308cd7:mantle;
  const belly=p.belly??(sun?gold:fan?shade(mantle,1.31):pearl);
  const wing=p.plume??(snow?0x475176:fan?0x148275:shade(mantle,.74));
  const h=(long?.493:swift?.576:.32)+Math.abs(step)*.046-.042*hit+(swift?.084*Math.sin(t*6):0);
  const reach=.134*hit;
  const stretch=p.windup?.058:0;
  const tip=hen||fan?gold:snow?0x8ebef4:shade(wing,1.55);
  const bill=long&&!cassowary?.381:sun?.278:eagle?.176:duck?.164:.101;
  if (fan) fannedTail(m,key,h-.142,hit,t);
  else for (let i=-1;i<=1;i++) plume(m,i*.054,h-.053,-.168,.176*i,-(hen?.867:1.744),hen?.437:swift?.479:.328,.077,hen?0xd3412a:wing,tip);
  m.ellipsoid(0,h,-.021,.243,.238,.319,mantle,11,6);
  m.ellipsoid(0,h-.059,.118,.186,.181,.212,belly,10,6);
  for (const d of sides) {
    const stride=d*step;
    const foot=swift?h-.217:.049+Math.max(0,stride)*.121;
    const z=.022+stride*.106;
    const leg=long&&!eagle?0xd25e58:gold;
    m.rod(.094*d,h-.095,-.012,.094*d,foot,z,.027,leg,6);
    for (const n of sides) m.rod(.094*d,foot,z,.094*d+.031*n,foot-.014,z+.098,.026,leg,5);
    const lift=swift?1.432+.928*Math.sin(t*12+hit*2):.105+.054*Math.sin(t*4)+.93*hit+2.8*stretch;
    m.group(.184*d,h+.078,.061,0,()=>{
      const w=swift?.614:.314;
      for (let j=0;j<(swift?5:3);j++) {
        const a=.246+j*.113;
        plume(m,j*.021*d,0,-j*.062,d*a,-2.88+j*.193,w*(1-j*.054),.066,wing,j===1?tip:shade(wing,1.192));
      }
      m.ellipsoid(.049*d,-.032,-.069,.094,.128,.182,shade(wing,1.164),9,5);
      if (owl||fan) for (let i=0;i<3;i++) bead(m,d*.129,-.062,i*.079-.158,.029,tip);
    },1,.222,lift*d);
  }
  const height=h+(long?.407:fan?.344:owl?.227:.193)+stretch-hit*(long?.218:.131);
  const z=(owl?.12:fan||long?.226:.201)+reach;
  const neckColor=fan?mantle:head;
  if (fan||long) {
    m.rod(0,h,.126,0,height,z,.093,neckColor);
    m.ellipsoid(0,h+.136,.181,.129,.224,.126,neckColor,9,6);
    if (cassowary) for (const d of sides) m.ellipsoid(.069*d,h+.169,.292,.049,.096,.046,0xdf3352,8,5);
  }
  const r=owl?.287:long||fan?.163:.204;
  m.group(0,height,z,.062*Math.sin(t*2.358),()=>{
    m.ellipsoid(0,0,0,r,r*.923,r*.933,head,12,7);
    for (const d of sides) {
      if (owl) {
        m.ellipsoid(.101*d,.004,.159,.153,.182,.122,pearl,10,5);
        m.ellipsoid(.103*d,.018,.243,.086,.101,.043,gold,9,6);
        eye(m,.104*d,.025,.274,.067);
        if (key!=="rainbarrel_owlet") m.rod(.005*d,.081,.281,.216*d,.157,.163,.034,wing,6);
        else m.ellipsoid(.247*d,.026,-.045,.072,.106,.111,belly,8,5);
        if (key.includes("screech")||key==="watchtower_owl") plume(m,.146*d,.108,-.014,-.719*d,-.218,.204,.077,head,tip);
      } else {
        if (snow||fan) m.ellipsoid(r*.526*d,.019,r*.687,r*.373,.074,.044,fan?pearl:0xf6c5a5,8,4);
        eye(m,r*.502*d,.024,r*.892,fan?.032:.038,eagle||hen);
        cheek(m,r*.692*d,-.034,r*.668,.037);
      }
    }
    const face=owl?.25:r*.876;
    if (sun||eagle) {
      swoop(m,[[0,-.019,face],[0,0,face+.078],[0,-.041,face+bill*.863],[0,-.089,face+bill]],sun?.025:.062,sun?obsidian:gold);
    } else {
      const w=duck?.1:long?.052:.061;
      m.group(0,-.036,face+.473*bill,0,()=>{
        if (duck) m.ellipsoid(0,0,0,w,.032,bill*.723,gold,8,5);
        else m.frustum(0,0,0,w,.005,bill+.022,owl?0xd77e19:gold,6);
      },1,owl?1.93:1.613);
    }
    if (cassowary) m.ellipsoid(0,.176,.028,.054,.094,.098,0xcc8a49,8,6);
    else if (tuft&&!owl) for (let i=-1;i<=1;i++) {
      const end=[i*.087,r*(fan?1.67:1.296),-.077-i*.041];
      m.rod(0,r*.731,0,...end,fan?.014:.043,fan?dark:0xeb4930,6);
      bead(m,...end,.039,fan?tip:gold);
    }
    if (key==='strawcap_owl') {
      m.frustum(0,.219,0,.264,.252,.032,0xeabc66,13);
      m.frustum(0,.261,0,.181,.025,.12,0xffcc72,12);
    }
    if (key==='reedpipe_owl') m.rod(-.269,-.084,.332,.253,-.057,.351,.021,0xc47838);
  },1,hit*.312,.076*Math.sin(t*3.274));
}
