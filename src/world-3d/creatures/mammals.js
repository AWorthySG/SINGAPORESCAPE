import { eye, shade, cheek, swoop, wing, pearl, dark, gold, rose, sides, beak } from './shapes.js';

function ears(m,x,y,z,r,c,inside) {
  for (const d of sides) {
    m.ellipsoid(x*d,y,z,r,r*.959,r*.44,c,8,5);
    m.ellipsoid(x*d,y,z+.026,r*.689,r*.68,r*.382,inside,7,4);
  }
}
export function bat(m,p) {
  const {c,k,t,hit}=p;
  const up=.76+.062*Math.sin(t*8)-hit*.23;
  m.ellipsoid(0,up,.015,.239,.274,.216,c,10,6);
  m.ellipsoid(0,up-.093,.1,.151,.165,.13,k,8,5);
  wing(m,.11,up,.04,.56,.76*Math.sin(t*15),shade(c,1.28));
  for (const d of sides) {
    m.group(d*.155,up+.216,0,0,()=>m.frustum(0,.066,0,.112,.009,.287,c,6),1,0,-d*.32);
    eye(m,d*.098,up+.06,.194,.051,true);
    m.frustum(d*.053,up-.049,.211,0,.027,.085,pearl,5);
  }
  m.ellipsoid(0,up+.008,.232,.053,.036,.033,rose,7,4);
}

export function monkey(m,p) {
  const {c,k,t,step,hit}=p;
  const y=.67+.034*Math.sin(t*4)-.046*hit;
  m.ellipsoid(0,.358,.014,.261,.287,.224,c,10,6);
  m.ellipsoid(0,.335,.107,.19,.233,.158,k,9,6);
  ears(m,.305,y,.034,.135,c,rose);
  m.ellipsoid(0,y,.015,.341,.312,.27,c,11,7);
  for (const d of sides) {
    const a=d*.121;
    m.ellipsoid(a,y,.189,.147,.187,.086,k,8,5);
    eye(m,a,y+.029,.251,.047);
    const fist=[d*(.27+.15*hit),.269+.13*d*step+.23*hit,.22+.281*hit];
    m.rod(d*.169,.482,.053,...fist,.066,c,7);
    m.ellipsoid(...fist,.089,.085,.093,k,7,4);
    m.ellipsoid(d*.136,.083,.134-d*.112*step,.102,.092,.182,c,8,4);
  }
  m.ellipsoid(0,y-.117,.234,.178,.104,.088,0xffc390,8,5);
  m.ellipsoid(0,y-.069,.317,.047,.027,.017,dark,6,4);
  m.rod(-.059,y-.133,.321,.055,y-.16,.32,.013,dark,5);
  m.frustum(.055,y+.291,0,.131,.016,.181,c,7);
  const w=Math.sin(t*3)*.066;
  swoop(m,[[0,.308,-.117],[.157,.081,-.32],[.439,.112,-.45],[.489+w,.386,-.389],[.38+w,.453,-.299]],.065,c);
}

export function mammal(m,p) {
  const {c,k,t,step,hit,key}=p;
  const rat=key.endsWith('rat'),otter=key.endsWith('otter'),hound=key.includes('dog'),deer=key==='sambar_deer';
  const long=otter||rat||key.endsWith('civet'),h=deer?.478:long?.281:.397;
  const head=h+(deer?.483:long?.15:.254)-hit*.131;
  const reach=.35+.106*hit;
  const tail=.171*Math.sin(t*5);
  m.ellipsoid(0,h,-.071,.251,.245,long?.481:.418,c,11,7);
  m.ellipsoid(0,h-.055,.07,.202,.208,.315,k,10,6);
  if (rat) swoop(m,[[0,h,-.419],[tail,.102,-.653],[.31,.045,-.727],[.531,.05,-.679],[.601,.075,-.592]],.034,0xea918b);
  else if (otter) swoop(m,[[0,h,-.371],[.051,.168,-.511],[.157+tail,.087,-.713],[.301+tail,.1,-.84]],.114,c);
  else {
    m.rod(0,h,-.424,tail,h+.246,-.602,.073,c,7);
    m.ellipsoid(tail,h+.245,-.603,.073,.116,.089,pearl,7,4);
  }
  if (deer) m.rod(0,h,.242,0,head,.318,.14,c,8);
  m.ellipsoid(0,head,reach,.274,.256,.241,c,11,6);
  if (rat||otter) ears(m,.218,head+.18,reach-.046,rat?.146:.071,c,rat?rose:k);
  for (const d of sides) {
    if (hound||deer||key.endsWith('civet')) {
      m.group(d*.2,head+.168,reach-.066,0,()=>{
        m.frustum(0,0,0,.123,.026,.269,c,6);
        m.tri([-.079,-.047,.076],[.071,-.047,.076],[0,.112,.034],rose);
      },1,0,-d*.472);
    }
    if (deer) {
      m.rod(d*.085,head+.157,reach,d*.218,head+.44,reach,.024,0xb47341,6);
      m.rod(d*.144,head+.25,reach,d*.308,head+.345,reach,.019,0xb47341,6);
    }
    for (const a of sides) {
      const x=d*.158,z=a*.238-.037;
      const foot=z+step*a*d*.093;
      m.rod(x,h,z,x,.096,foot,long?.066:.071,c,6);
      m.ellipsoid(x,.068,foot+.029,.085,.063,.104,deer?dark:rat?rose:k,7,4);
    }
    if (key.endsWith('civet')) m.ellipsoid(.119*d,head+.025,reach+.178,.123,.099,.061,dark,7,4);
    eye(m,.119*d,head+.03,reach+.216,.046,hound);
    if (!hound) cheek(m,d*.186,head-.034,reach+.162,.045);
    m.ellipsoid(.055*d,head-.076,reach+.205,.111,.096,.115,k,8,4);
    if (otter||rat) for (const q of sides) m.rod(d*.083,head-.09,reach+.291,d*.27,head-.081+.047*q,reach+.33,.007,pearl,4);
  }
  m.ellipsoid(0,head-.031,reach+.304,.057,.033,.039,rat?rose:dark,8,5);
  if (hound) m.ellipsoid(0,head-.165,reach+.272,.054,.056+hit*.057,.024,rose,6,4);
}
export function bird(m,p) {
  const {c,k,t,hit,step,key}=p;
  const bill=key==='hornbill'||key==='dawncarver',y=.558+.092*Math.sin(t*5)-.19*hit;
  m.ellipsoid(0,y,0,.224,.208,.29,c,9,6);
  m.ellipsoid(0,y-.061,.107,.179,.163,.238,bill?pearl:0xf89e4d,8,6);
  m.ellipsoid(0,y+.126,.203,.205,.204,.189,c,9,6);
  m.rod(0,y,-.2,0,y+.034,-.484,.059,c,6);
  for (const d of sides) {
    eye(m,.098*d,y+.163,.342,.039);
    m.rod(.071*d,y-.11,-.005,.062*d,y-.227,.034+step*.038*d,.022,gold,5);
  }
  wing(m,.081,y+.054,.039,.462,.806*Math.sin(t*12),shade(c,1.213));
  beak(m,y+.081,.333,bill?gold:dark,bill?.136:.079);
  if (bill) m.ellipsoid(0,y+.188,.471,.074,.072,.108,0xe7653a,7,5);
}
