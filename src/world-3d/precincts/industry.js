import { sides,base,cream,white,plaster,stone,slate,steel,navy,glass,teak,wood,sand,cedar,sea,
  jade,brick,red,clay,gold,ink,bead,loop,roof,plank,panes,stairs,crate,lantern } from '../ports/masonry.js';
import { hull,rail } from '../ports/trade.js';
import { train } from '../rail/platform.js';
import { vehicle,freightTruck } from '../city/estates.js';
import { workshop } from '../city/attractions.js';
import { bank } from '../city/vistas.js';
import { dock,crane,ripple,container } from '../city/shore.js';
import { court,sign,floors,gable,gateway,teal,orange,lime,sky,blue,fern } from './common.js';

function warehouse(m,lod,kind) {
  const defu=kind==='defu',logs=kind==='logs',smoke=kind==='chimneys',store=kind==='store';
  if(logs||smoke) {
    m.group(0,.006,-.326,0,()=>workshop(m,lod,smoke?teal:clay),.962);
    if(logs) {
      for(let k=0;k<3;k++)for(let j=0;j<3-k;j++){
        const x=1.097-(j+.5*k)*.456,y=.299+k*.361;
        m.rod(x,y,.467,x,y,1.427,.212,wood,9);
        m.rod(x,y,1.417,x,y,1.462,.181,sand,9);
        if(!lod)loop(m,x,y,1.464,.106,.107,.013,cedar,10);
      }
    }else for(let j=0;j<2;j++){
      const x=.652+.626*j;
      m.frustum(x,1.64,-.177,.206,.154,3.051,steel,9);
      m.frustum(x,2.862,-.181,.197,.192,.388,brick,9);
      m.frustum(x,3.116,-.18,.214,.219,.157,plaster,9);
      m.frustum(x,3.206,-.18,.137,.136,.031,slate,9);
    }
    return;
  }
  court(m,lod);
  if(store) {
    for(let j=-1;j<=1;j++){
      const x=j*1.067;
      m.box(x,.873,-.262,1.038,1.513,1.146,plaster);
      m.box(x,.812,.327,.826,1.166,.062,teal);
      gable(m,lod,x,1.611,-.248,1.057,1.387,.51,orange,cream,teak);
      if(!lod)for(const s of sides)m.rod(x+.347*s,.237,.389,x-.347*s,1.378,.388,.036,cream,6);
    }
    container(m,1.034,.171,.682,1.193,.654,.65,red,lod);
    container(m,1.092,.846,.68,.96,.524,.653,gold,lod);
    m.group(-.787,.075,.687,0,()=>freightTruck(m,lod),.561);
    return;
  }
  floors(m,lod,0,.135,-.18,3.258,1.541,defu?4:3,5,defu?steel:plaster,teal,.659,'curtain');
  if(defu){
    for(const d of sides){
      m.box(d*.728,1.539,.714,.209,2.837,.477,sea);
      m.box(d*.729,2.941,.714,.238,.17,.481,white);
    }
    m.box(0,1.199,.914,.993,1.836,.471,teak);
    for(let j=0;j<2;j++)for(const d of sides)m.box(d*.218,.753+j*.756,1.169,.353,.641,.133,gold);
    container(m,1.223,.182,.748,.789,.638,.696,clay,lod);
  }else if(kind==='ramp') {
    m.group(-.142,1.164,.773,0,()=>m.box(0,0,0,3.228,.197,.681,sand),1,0,.436);
    m.group(.656,.061,.744,0,()=>freightTruck(m,lod),.597);
    for(let i=0;i<6;i++)m.box(i*.486-1.29,.929+i*.221,1.041,.126,.388,.061,orange);
  }else{
    for(let j=-1;j<=1;j++){
      m.box(j, .789,.613,.829,1.127,.033,slate);
      if(!lod)for(let i=0;i<4;i++)m.box(j,.434+.209*i,.643,.738,.036,.028,white);
    }
    m.group(-.039,.058,.893,-.267,()=>vehicle(m,lod,true,red),.761);
  }
}
function exhaust(m,t) {
  for(const x of [.651,1.275])for(let j=0;j<5;j++){
    const u=(j*.2+t*.712)%1;
    bead(m,x-.212*u*u,3.236+u*.614,-.176,.106-.056*u,0xd2d5de);
  }
}

export function overpass(m,lod,id) {
  const stacked=id==='gul_circle',dual=id==='tuas_west_road';
  base(m,3.807,2.147,slate);
  for(const d of sides) {
    const x=1.019*d;
    m.box(x,.801,-.125,.232,1.339,.691,stone);
    m.box(x,1.349,-.128,.419,.183,1.165,cream);
    if(stacked) {
      m.box(x,1.897,-.125,.165,1.18,.699,steel);
      m.box(x,2.315,-.121,.419,.238,1.216,cream);
    }
    m.box(.466*d,.168,.759,.421,.038,.081,white);
  }
  m.box(0,1.552,-.137,3.714,.302,1.219,steel);
  m.box(0,1.663,-.133,3.759,.109,1.26,white);
  if(stacked) {
    for(let j=0;j<8;j++){
      const x=j*.427-1.686;
      m.rod(x,1.664,.441,x+.421,2.247,.441,.046,cream,6);
      m.rod(x,2.244,.441,x+.419,1.665,.441,.044,plaster,6);
    }
    m.box(0,2.339,-.131,3.723,.163,1.253,steel);
    m.frustum(0,3.045,-.138,.463,.416,.171,cream,10);
    roof(m,3.109,3.793,1.478,.286,teal,navy,.277,lod);
  }else if(dual) {
    m.group(-.277,.056,.413,-.153,()=>freightTruck(m,lod),.754);
  }else m.group(-.121,.003,.517,.071,()=>vehicle(m,lod,false,jade,'97'),.853);
}
function factoryOffice(m,lod,id) {
  const paper=id==='braddell',green=id==='tawas',tech=id==='tukang';
  court(m,lod);
  if(green) {
    for(const d of sides)m.group(d*.723,0,-.217,-.341*d,()=>{
      floors(m,lod,0,.148,0,1.478,1.276,d<0?5:4,3,plaster,teal,.588,'balcony');
      for(let j=0;j<4;j++)m.ellipsoid(.358*d,.816+j*.593,.733,.326,.143,.219,fern,8,4);
    });
    bank(m,0,.607,.481,lod);
  }else if(tech){
    floors(m,lod,0,.158,0,2.844,1.331,4,5,steel,blue,.59,'curtain');
    m.group(0,2.638,0,0,()=>m.box(0,0,0,3.18,.139,1.776,cream),1,0,.174);
    m.rod(-.889,.328,.832,-.577,1.141,.833,.144,gold,7);
    m.rod(-.57,1.136,.835,.128,.649,.844,.119,orange,7);
    bead(m,-.569,1.157,.841,.184,slate);
    crate(m,.806,.177,.917,.638,red);
  }else if(paper) {
    floors(m,lod,0,.117,-.249,3.269,1.245,5,5,cream,glass,.514);
    floors(m,lod,-.506,.198,.253,1.329,1.102,6,3,gold,teal,.521,'curtain');
    sign(m,-.496,1.657,.859,1.493,.577,'NEWS');
    gateway(m,lod,-.483,.794);
    m.group(.848,.561,.817,-.306,()=>{
      m.box(0,0,0,1.198,.814,.096,cream);
      for(let i=-1;i<=1;i++)m.box(0,i*.214,.059,.959,i?.062:.136,.051,steel);
    },1,-.478);
  }else{
    floors(m,lod,.173,.115,-.364,2.324,1.185,6,4,cream,glass,.494);
    for(const s of sides)m.group(s*.79,0,.214,.388*s,()=>floors(m,lod,0,.184,0,1.71,.944,3,4,plaster,teal,.574,'curtain'));
    sign(m,.96,.961,.836,.849,.661,'18',red,cream);
  }
}

export function viaduct(m,t,stacked=false,colour=jade){
  m.group(0,stacked?1.588:.884,-.128,0,()=>train(m,{kind:'passing',lod:false,line:colour,seed:4},t),.951);
}
export const works={
  sungei_kadut:[(m,l)=>warehouse(m,l,'logs'),3.711,2.337],
  kaki_bukit:[(m,l)=>warehouse(m,l,'autobay'),3.854,2.256],
  enterprise:[(m,l)=>warehouse(m,l,'store'),3.852,2.239],
  toh_guan:[(m,l)=>warehouse(m,l,'ramp'),3.864,2.286],
  defu:[(m,l)=>warehouse(m,l,'defu'),3.928,3.078],
  gul_circle_east:[(m,l)=>warehouse(m,l,'chimneys'),3.951,3.926,1,exhaust],
  ...Object.fromEntries(['braddell','tai_seng','tukang','tawas'].map(id=>
    [id,[(m,l)=>factoryOffice(m,l,id),3.844,id==='braddell'?3.512:3.29]])),
  ...Object.fromEntries(['gul_circle','tuas_west_road','corporation'].map(id=>
    [id,[(m,l)=>overpass(m,l,id),3.868,id==='gul_circle'?3.469:2.452,1,
      (m,t)=>viaduct(m,t,id==='gul_circle',id==='corporation'?sea:jade)]]))
};

function pier(m,lod) {
  ripple(m,0,0,1.851,1.143,lod);
  dock(m,0,.457,-.396,3.127,.931,lod);
  for(let i=-2;i<=2;i++)m.box(.674*i,1.068,-.243,.092,1.219,.148,cream);
  m.box(0,1.29,-.427,2.568,.646,.238,glass);
  m.box(0,1.919,-.4,3.429,.147,1.437,sky);
  sign(m,0,1.613,.191,3.241,.397,'MARINA SOUTH PIER');
}
function ferry(m,t) {
  m.group(0,.109+.04*Math.sin(t*1.34),.667,.127,()=>{
    hull(m,0,0,0,1.034,red,false);
    m.box(0,.511,.018,1.168,.307,.515,cream);
    m.box(0,.532,.017,1.029,.213,.543,navy);
    for(let i=-2;i<=2;i++)m.box(.211*i,.511,.301,.051,.32,.073,white);
    m.box(0,.709,.022,1.318,.083,.678,cream);
  },1,0,.033*Math.cos(t*1.274));
}
function lighthouse(m,lod) {
  ripple(m,0,0,1.864,1.242,lod);
  dock(m,0,.273,0,.876,1.984,lod);
  m.frustum(0,1.292,-.144,.533,.316,2.073,cream,12);
  m.frustum(0,1.383,-.144,.441,.423,.236,blue,12);
  m.frustum(0,2.221,-.144,.569,.628,.158,red,12);
  m.frustum(0,2.596,-.144,.37,.372,.611,gold,10);
  m.frustum(0,3.038,-.144,.631,.109,.331,brick,12);
  bead(m,0,3.284,-.142,.122,gold);
  for(let j=0;j<8;j++)m.group(0,0,-.144,j*.7854,()=>m.box(0,2.617,.362,.066,.647,.066,teak));
  m.box(0,.682,.337,.337,.754,.064,teak);
  for(const s of sides)m.group(s*1.087,.111,.114*s,.251,()=>{
    hull(m,0,0,0,.577,teal,lod);
    m.box(0,.854,0,.028,1.332,.039,teak);
    m.tri([0,.286,0],[0,1.47,0],[.569*s,.311,0],white);
  });
}
function port(m,lod,id) {
  const yard=id==='pasir_panjang',ships=id==='keppel',works=id==='tuas_crescent',rig=id==='loyang';
  ripple(m,0,0,1.984,1.271,lod);
  dock(m,0,.292,-.614,3.531,.723,lod);
  if(ships||works) {
    floors(m,lod,.341,.312,-.602,1.994,.859,works?3:4,4,ships?orange:white,glass,.507);
  }
  const sx=yard?.679:rig?.827:.883;
  m.group(-.718,.179,-.451,0,()=>crane(m,lod),sx);
  if(yard||rig)m.group(.783,.173,-.536,Math.PI,()=>crane(m,lod),.668);
  if(ships) {
    for(let i=0;i<3;i++)bead(m,.418*i-.357,1.137,.021,.169,cream);
  }
  if(works||rig)container(m,1.059,.322,-.319,1.08,.669,.787,rig?jade:red,lod);
  m.group(0,.112,.643,0,()=>{
    hull(m,0,0,0,1.388,yard?teal:works?navy:rig?red:blue,lod);
    m.box(0,.538,0,2.584,.211,.578,navy);
    for(let j=-3;j<=3;j++) {
      if(yard)container(m,.356*j,.635,0,.338,.373,.553,[clay,blue,orange][(j+3)%3],true);
      else {
        bead(m,j*.355,.488,.433,.063,plaster);
        if(j<=0)continue;
        m.box(j*.326-.122,.716,0,.323,.384,.518,cream);
        m.box(j*.326-.122,.773,0,.327,.147,.537,glass);
      }
    }
    if(!yard){
      m.box(.514,.944,0,1.148,.081,.621,brick);
      m.rod(-.616,.532,0,-.611,1.196,.031,.029,teak,5);
      m.tri([-.612,1.062,0],[-.613,1.212,0],[-.864,1.171,.061],red);
    }
  });
}
export const ports={
  marina_south_pier:[pier,3.793,2.074,1,ferry],tuas_link:[lighthouse,3.83,3.486],
  ...Object.fromEntries(['keppel','tuas_crescent','pasir_panjang','loyang','jurong_pier'].map(id=>
    [id,[(m,l)=>port(m,l,id),4.026,id==='pasir_panjang'?2.427:3.012]]))
};
