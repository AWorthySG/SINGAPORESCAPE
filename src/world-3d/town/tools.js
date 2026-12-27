import { bead, badge, gold, gleam, ink, brass, leather, loop, pearl, silver, steel, sides, stroke } from '../../preview-3d/models/figure.js';
import { flower, leaves } from '../../preview-3d/models/headwear.js';
import { keepsake } from './keepsakes.js';
import { guardWeapon } from './guard.js';

const leaf=0x66b440,sky=0x2393c0,red=0xd63445,wood=0xc68647;
export function tool(m,s) {
  if(keepsake(m,s))return;
  const {trade:k,cloth:c,trim}=s;
  const stick=(a,b,col=leather,r=.027)=>m.rod(0,a,0,0,b,0,r,col,7);
  if (k==='greeting'||k==='fists'||k==='salute'||k==='blessing') return;
  if (k==='sword'||k==='blade'||k==='spear') return guardWeapon(m,k);
  if (['stick','broom','rake','paddle','rod','pump'].includes(k)) {
    stick(-.464,k==='rod'?.929:.617,wood);
    if (k==='broom') {
      m.frustum(0,-.383,0,.176,.057,.234,gold,9);
      for (let i=0;i<4;i++) m.rod((i-1.5)*.085,-.487,.06,(i-1.5)*.026,-.308,.029,.012,brass,4);
    } else if (k==='rake') {
      m.box(0,.579,0,.359,.04,.052,wood);
      for (let i=-2;i<=2;i++) m.rod(i*.077,.566,0,i*.082,.692,.047,.017,steel,5);
    } else if (k==='paddle') {
      m.ellipsoid(0,-.314,0,.108,.261,.034,wood,9,4);
      m.box(0,.608,0,.137,.043,.063,leather);
    } else if (k==='rod') {
      stroke(m,[[0,.925,0],[.093,.983,0],[.181,.824,0],[.203,.213,0]],.008,ink,4);
      bead(m,.201,.218,0,.042,red);
    } else if (k==='pump') {
      m.frustum(0,-.286,0,.065,.064,.381,red,9);
      m.box(0,.168,0,.191,.062,.043,ink);
    } else m.ellipsoid(0,.56,0,.069,.102,.061,leather,7,4);
  } else if (['bell','staff','torch','lamp','lantern','spray'].includes(k)) {
    stick(-.107,.274,brass);
    if (k==='bell') {
      m.frustum(0,.172,0,.135,.046,.192,gold,9);
      bead(m,0,.07,0,.041,brass);
    } else if (k==='staff') {
      stick(-.53,.641);
      bead(m,0,.661,0,.135,sky);
      badge(m,0,.674,.136,.065,gleam);
    } else if (k==='spray') {
      m.frustum(0,.157,0,.102,.098,.241,gold,9);
      m.box(.031,.301,0,.124,.071,.063,red);
    } else {
      const x=k==='torch',a=x?.478:.211;
      if (x) stick(-.436,.493,wood,.042);
      m.ellipsoid(0,a,0,.154,.191,.15,k==='lantern'?red:x?0xa870fa:gold,10,6);
      for (const d of sides) m.frustum(0,a+.154*d,0,.126,.125,.056,brass,9);
      badge(m,0,a,.163,.094,gleam,5);
    }
  } else if (k==='spatula'||k==='trowel'||k==='hammer'||k==='ladle'||k==='wrench'||k==='skewers') {
    stick(-.153,.336,k==='wrench'?steel:wood,.036);
    if (k==='hammer') m.block(0,.346,0,.32,.135,.144,steel);
    else if (k==='ladle') m.ellipsoid(0,.361,0,.097,.116,.053,silver,9,5);
    else if (k==='skewers') {
      for (const d of sides) {
        m.rod(0,.057,0,d*.079,.434,0,.013,wood,5);
        for (let i=0;i<3;i++) bead(m,d*(.024+i*.018),.194+.077*i,0,.039,i===1?red:brass);
      }
    } else if (k==='wrench') {
      stroke(m,[[-.085,.419,0],[-.084,.341,0],[0,.299,0],[.084,.341,0],[.085,.419,0]],.041,silver,6);
    } else {
      m.block(0,.371,0,.187,.176,.026,silver,.01);
      if (k==='trowel') m.tri([-.092,.443,0],[0,.544,0],[.092,.443,0],steel);
      else for (let i=-1;i<=1;i++) m.box(i*.047,.379,.016,.019,.102,.011,ink);
    }
  } else if (k==='tarik') {
    m.frustum(0,.123,0,.113,.137,.236,silver,11);
    loop(m,.137,.112,0,.073,.089,.021,steel,9);
    m.frustum(0,.245,0,.118,.118,.016,brass,11);
  } else if (k==='bag') {
    loop(m,0,.009,0,.084,.111,.019,leather,9);
    m.block(0,-.211,0,.331,.276,.198,wood,.044);
    m.block(0,-.137,.091,.316,.071,.046,leather,.013);
    badge(m,0,-.16,.126,.055,gold);
  } else if (k==='rope'||k==='tape'||k==='beads') {
    const col=k==='rope'?brass:k==='tape'?gold:leather;
    for (let j=0;j<3;j++) loop(m,0,-.076,.035*j,.124,.198,.022,col,12);
    if (k==='beads') for (let i=0;i<9;i++) bead(m,.123*Math.cos(i*.698),-.076+.191*Math.sin(i*.698),.071,.036,brass);
    else m.box(.115,-.134,.097,.044,.236,.024,trim);
  } else if (k==='violin') {
    stick(-.348,.235,leather);
    for (const d of sides) m.ellipsoid(0,-.232+d*.09,0,.133,.139,.053,brass,9,5);
    m.box(0,-.031,.05,.054,.412,.016,ink);
  } else if (k==='telescope'||k==='lens') {
    if (k==='lens') {
      stick(-.071,.204);
      loop(m,0,.326,0,.129,.13,.027,gold,12);
      m.ellipsoid(0,.326,0,.133,.13,.019,sky,11,5);
      badge(m,-.026,.328,.037,.054,pearl);
    } else {
      m.rod(0,.07,-.186,.121,.181,.314,.082,brass);
      m.rod(.094,.156,.209,.15,.197,.384,.123,gold);
      m.rod(.15,.197,.389,.152,.198,.402,.101,sky);
    }
  } else if (k==='palette') {
    m.ellipsoid(0,.097,0,.198,.133,.031,wood,11,5);
    for (const [i,col] of [red,sky,leaf,gold,ink].entries()) bead(m,.134*Math.cos(i*1.257),.097+.083*Math.sin(i*1.257),.037,.029,col);
  } else if (k==='scroll') {
    m.frustum(0,.064,0,.073,.071,.409,pearl,10);
    m.frustum(0,.06,0,.076,.077,.068,red,10);
    loop(m,0,.271,0,.044,.027,.013,brass);
  } else if (k==='key'||k==='whistle'||k==='medal') {
    stick(-.088,.197,gold);
    loop(m,0,.233,0,.078,.078,.03,gold,12);
    if (k==='key') m.box(.052,-.071,0,.094,.059,.041,gold);
    else badge(m,0,.233,.036,.087,red,5);
  } else if (k==='cards'||k==='fan') {
    for (let i=-2;i<=2;i++) m.group(0,0,0,0,()=>{
      m.block(0,.138,0,.116,.218,.019,i%2?red:pearl,.008);
      badge(m,0,.197,.016,.029,k==='cards'?ink:gold);
    },1,-.12*i,i*.376);
  } else if (k==='seedling'||k==='coral') {
    m.frustum(0,.014,0,.063,.107,.132,brass,9);
    leaves(m,0,.09,0,1.19);
    if (k==='coral') flower(m,0,.23,.027,.084,red);
  } else if (k==='bow') {
    stroke(m,[[0,-.412,0],[0,-.263,.093],[0,0,.071],[0,.25,.105],[0,.457,0]],.031,leather);
    stick(-.412,.457,whiteThread,.007);
  } else if (k==='bird') {
    m.ellipsoid(0,.134,0,.096,.166,.105,sky);
    bead(m,0,.256,.01,.105,red);
    bead(m,.022,.272,.118,.036,ink);
    m.frustum(0,.203,.124,.016,.046,.078,gold,6);
  } else {
    bead(m,0,.153,0,.126,k==='jade'?leaf:c);
    badge(m,0,.158,.138,.065,gleam);
  }
}
const whiteThread=0xffe9a2;
