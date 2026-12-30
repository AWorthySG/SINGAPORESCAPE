// Features that read from the raised game camera even when the concourse is
// on the far side of the tracks. The moving carriages stay below these parts.
import { sides, white, glass, navy, steel, brick, cream, brass, gold, stone, jade, loop, shade,
  pillar, archWindow, lantern, panes, blossom, plank, dial, badge, bead } from '../ports/masonry.js';
import {border} from '../city/borders.js';
import { courses, windowLight } from '../../preview-3d/carpentry.js';
import { surface,finish } from '../../preview-3d/surfaces.js';
const sky=0x9ddde1, pink=0xe3769c;
function daylight(m,x,y,z,w,d,edge=steel) {
  m.box(x,y,z,w,.195,d,edge);
  m.box(x,y+.088,z,w-.085,.049,d-.091,glass);
  m.box(x,y,z+d*.5,w-.081,.129,.052,navy);
  const n=Math.ceil(w/.222);
  for(let j=0;j<n;j++){
    m.box(x+w*((j+.5)/n-.5),y+.119,z,w*.87/n,.028,d-.129,j%2?sky:0x74c7d9);
    m.box(x+w*((j+.5)/n-.5),y+.004,z+d*.5+.025,.018,.151,.028,white);
  }
}
function planting(m,c,s,h=.29) {
  const x=1.19*s,z=.763;
  courses(m,x,z,[[.143,.569,.325,.129,stone],[.275,.67,.376,.155,cream],
    [.308,.68,.394,.153,0x5a5837]],2);
  border(m,x,h,z,.624,.281,false,c,s>0?0x42843c:jade);
}
function cycleDeck(m,lod) {
  courses(m,-.221,-.086,[[1.923,1.892,.693,.066,navy],[1.953,1.973,.781,.1,0x4b7777],
    [1.993,1.918,.741,.114,0x689894]],2);
  m.group(-.225,1.732,-.501,Math.PI,()=>{
    for(let j=-3;j<=3;j++)windowLight(m,.241*j,0,.017,.22,.269,j%2?0x589293:glass,false,false);
    m.box(0,.077,.026,1.749,.021,.021,cream);
  });
  if(lod)return;
  for(const a of sides){
    m.rod(-.22+a*.919,1.598,.172,-.22+a*.896,1.948,.193,.021,cream,5);
    m.rod(-.22+a*.916,1.817,.185,-.22+a*.765,1.945,.191,.019,white,5);
    m.rod(-.22+a*.915,1.596,-.278,-.22+a*.915,1.944,-.282,.019,steel,5);
  }
  m.box(-.215,1.659,.261,1.911,.032,.061,0xc6d7c5);
  m.rod(-1.142,1.738,.293,.699,1.738,.293,.009,steel,5);
  surface(m,finish.zinc,()=>{
    for(let j=-5;j<=5;j++)m.box(-.221+j*.161,1.998,-.08,.016,.018,.644,0x98bdb7);
    for(let j=-3;j<=3;j++)m.rod(-.221+j*.291,1.65,.291,-.221+j*.291,1.742,.291,.009,steel,5);
  });
  for(let j=-1;j<=1;j++) {
    const x=-.202+j*.585;
    m.group(x,1.783,.209,0,()=>{
      for(const s of sides){
        loop(m,s*.16,0,0,.102,.101,.019,cream,9);
        for(let k=0;k<4;k++){
          const dx=.095*Math.cos(k*.785),dy=.095*Math.sin(k*.785);
          m.rod(s*.16-dx,-dy,0,s*.16+dx,dy,0,.004,steel,4);
        }
        m.rod(.151*s,.002,0,.084*s,.133,0,.018,gold,5);
        m.rod(.161*s,0,0,0,.02,0,.018,sky,5);
      }
      m.rod(.076,.113,0,0,.023,0,.02,sky,5);
      m.rod(-.097,.137,0,.074,.126,0,.024,white,5);
    });
  }
}

export function identity(m,p) {
  const {id,wall,top,has,kind,lod}=p;
  if(kind==='passing')return;
  // Front edging gives the scattered entrances an unbroken landmark colour
  // without adding decorative trees that cannot be harvested.
  if(!lod&&!has('garden')&&!has('trees')&&!has('palms')&&kind!=='cutting'){
    planting(m,id==='bishan'?pink:has('lift')?gold:0xf86f67,has('lift')?1:-1);
    if(!has('lift')&&!has('canopy')&&!has('linkway'))planting(m,0xffac29,1);
  }
  if(id==='mayflower')cycleDeck(m,lod);
  if(id==='ang_mo_kio') {
    courses(m,-.603,-.752,[[2.364,1.218,.605,.119,0xf9bd65],[2.438,1.33,.73,.18,cream],
      [2.485,1.283,.684,.131,0xffdaa1],[2.688,1.048,.474,.08,steel],[2.718,1.13,.526,.111,0x967964]],2);
    for(let i=-2;i<=2;i++)windowLight(m,-.603+i*.194,2.59,-.451,.169,.121,0x5286a5,false);
    if(!lod){
      for(const s of sides){
        m.box(-.603,2.732,-.752+.153*s,.868,.045,.029,cream);
        m.box(-.603+.435*s,2.732,-.752,.033,.045,.332,cream);
      }
      for(let j=-2;j<=2;j++)m.box(-.603+.112*j,2.727,-.752,.071,.031,.244,0x526373);
    }
    if(!lod)for(let i=-1;i<=1;i++) {
      const z=.371*i;
      for(const a of sides){
        m.box(0,1.223,z+.107*a,3.479,.029,.023,navy);
        m.box(0,1.252,z+.107*a,3.47,.017,.032,steel);
      }
      if(i)m.box(0,1.245,.172*i,3.399,.066,.081,cream);
    }
    for(const a of sides)m.box(0,1.102,a*.691,3.533,.129,.064,cream);
    if(!lod)for(const d of sides){
      // Concrete returns and cable conduits below the wide three-track deck.
      const x=1.133*d;
      for(const s of sides){
        const z=.621*s;
        m.curve([[x,.517,z,.055,steel],[x,.773,z,.067,cream],
          [x+.173*d,.894,z,.059,cream],[x+.422*d,1.039,z,.032,steel]],7);
        m.rod(-1.679,1.06,z+ .069*s,1.679,1.06,z+.069*s,.014,steel,6);
      }
      m.rod(x-.018*d,1.164,.749,x+.332*d,1.164,.749,.018,gold,6);
    }
  }
  if(id==='pasir_ris'||id==='bedok'||id==='kembangan'||id==='kallang'||id==='tampines'||id==='woodlands') {
    const tint=id==='pasir_ris'?pink:id==='woodlands'?jade:id==='tampines'?brass:steel;
    for(const a of sides){
      m.box(0,1.216,.7*a,3.435,.093,.056,tint);
      m.box(0,1.962,.676*a,3.259,.117,.069,white);
      for(let i=-3;i<=3;i++) m.rod(.461*i,1.253,.66*a,.461*i,1.924,.66*a,.031,tint,6);
    }
  }
  if(id==='jurong_east'||id==='sembawang'||id==='yew_tee'||id==='choa_chu_kang'||id==='ang_mo_kio'){
    const colour=id==='jurong_east'?brick:id==='sembawang'?jade:top;
    for(const d of sides){
      for(let i=-3;i<=3;i++)for(const a of sides) {
        const x=i*.45;
        m.rod(x-.224*a,.913,.574*d,x+.225*a,1.204,.617*d,.032,colour,5);
      }
      m.box(0,.913,.59*d,3.164,.044,.078,colour);
    }
  }
  if(id==='marina_bay'||id==='bras_basah'||id==='botanic_gardens'){
    const h=id==='botanic_gardens'?1.933:1.672;
    for(const s of sides){
      m.box(.63*s,h,-.112,1.228,.094,.88,steel);
      m.box(.63*s,h+.051,-.112,1.146,.052,.796,0x359bb2);
      for(let i=-1;i<=1;i++)m.box(.63*s+i*.293,h+.091,-.143+i*.201,.291,.013,.038,sky);
    }
    if(id==='botanic_gardens')for(let j=0;j<7;j++) {
      m.group(0,h+.123,-.112,j*.8976,()=>m.ellipsoid(0,0,.282,.128,.063,.314,j%2?cream:pink,7,4));
      bead(m,0,h+.174,-.115,.134,gold);
    }
  }
  if(id==='raffles_place') {
    for(const s of sides){
      m.box(1.161*s,1.071,.55,.5,1.867,.454,white);
      archWindow(m,1.161*s,.356,.791,.355,1.239,glass,cream,false,lod);
      m.box(1.16*s,2.013,.538,.519,.107,.501,cream);
      pillar(m,.778*s,.653,.159,1.637,.103,white,cream);
    }
    for(let j=0;j<3;j++)m.box(0,1.873+j*.143,.628,2.863-.556*j,.18,.247,white);
    dial(m,0,2.033,.797,.201,white,brass);
  }
  if(id==='city_hall'||id==='chinatown'||id==='bugis'||id==='changi_airport'||id==='tanjong_pagar'){
    for(const s of sides){
      const x=s*1.035;
      pillar(m,x,.464,.103,1.271,.082,white,cream);
      if(id==='chinatown'||id==='city_hall'){
        m.rod(x,1.357,.578,0,1.909,.578,.052,cream,6);
        m.rod(x,1.326,.577,x*.647,1.524,.577,.048,steel,6);
      }
      if(id==='changi_airport'){
        panes(m,x,1.501,.511,.524,1.374,glass,steel,lod);
        m.box(x,2.198,.31,.603,.105,.539,white);
      }
    }
    if(id==='changi_airport')daylight(m,0,1.864,.489,1.681,.592);
  }
  if(id==='little_india'||id==='hougang'||id==='chinatown'||id==='chinese_garden'){
    for(const s of sides)lantern(m,.736*s,1.076,.707,.108,id==='little_india'?pink:0xed452a);
  }
  if(id==='redhill'||id==='buona_vista'||id==='clementi'||id==='yishun'||id==='khatib'||id==='dover'||id==='queenstown'){
    const y=2.527;
    const c=id==='redhill'?pink:id==='clementi'?sky:id==='yishun'?brick:top;
    for(const s of sides){
      daylight(m,.624*s,y-.082,-.059,.817,.68,c);
      if(id==='redhill'||id==='clementi')m.box(0,1.132,s*.691,3.456,.091,.063,c);
      if(id==='dover'||id==='queenstown')
        m.rod(s*1.429,1.236,.681,s*1.237,2.526,.691,.047,steel,6);
    }
  }
  if(id==='tampines_east'||id==='bukit_panjang'||id==='hume'||id==='sixth_avenue'||id==='rochor'){
    const c=id==='hume'?navy:id==='rochor'?0x72c398:0x437aab;
    for(let j=0;j<4;j++){
      const x=.236*j;
      m.box(x-.25,1.201+j*.065,.598,1.739-x*.52,.051,.087,j%2?c:shade(c,1.41));
    }
  }
  if(id==='punggol_mrt'||id==='stadium'||id==='king_albert_park'||id==='caldecott') {
    for(const s of sides)for(let j=-1;j<=1;j++) {
      const x=.953*s,z=.611+.078*j;
      m.rod(x-.316*s,.243,z,x+.419*s,1.376,z,.042,j?white:sky,6);
      if(id==='caldecott')m.rod(x+.279*s,.238,z,x-.339*s,1.432,z,.04,navy,6);
    }
  }
  if(id==='kranji_mrt'||id==='boon_lay'||id==='admiralty'||id==='keppel'||id==='cantonment'){
    for(const s of sides){
      const c=id==='cantonment'||id==='keppel'?jade:top;
      plank(m,.76*s,.936,.456,1.679*s,.793,.797,.39,.105,c);
      m.box(1.552*s,.476,.821,.078,.658,.084,steel);
    }
  }
}
