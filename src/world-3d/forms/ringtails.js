import {shade,sides,lock} from '../creatures/shapes.js';
import {ruff} from '../creatures/detail.js';
import {leaf} from '../field/details.js';

// The base civets have quite different centres of gravity. Heights apply
// to the spine before the fur, hip sockets and neck are attached.
const stances={
  // hip, shoulder, skull, nose, hands, feet, turn, tilt, head scale
  civet:             [-.151,.039,.129,-.056,-.008,.179,.234,-.134,1.169],
  orchard_civet:     [-.164,.019,.067,-.048,.104,.217,-.071,.058,1.062],
  banded_palm_civet: [ .076,-.069,-.043,.083,.112,-.036,.301,.017,1.064],
  dusktail_civet:    [ .034,-.126,-.068,.121,.156,.086,.247,-.089,1.103],
  wildform_banded_palm_civet:[-.063,.051,.104,-.043,-.046,.079,-.187,-.041,.997],
  wildform_dusktail_civet:   [-.129,.043,.087,-.061,-.028,.183,-.104,-.226,1.051],
};
export function ringPose(p,idle){
  const data=stances[p.form?.id||p.key];
  if(!data)return;
  const [hip,shoulder,head,nose,paw,toe,turn,tilt,scale]=data;
  return {hip:idle*hip,shoulder:idle*shoulder,head:idle*head,nose:idle*nose,
    paw:paw*idle,toe:toe*idle,turn:turn*idle,tilt:tilt*idle,scale};
}

const brushes={
  civet:[[.097,-.03,-.532],[.237,.05,-.586],[.353,.181,-.538],
    [.429,.332,-.497],[.439,.485,-.44],[.374,.591,-.392],[.269,.624,-.343],[.206,.571,-.305]],
  orchard_civet:[[-.099,.013,-.565],[-.314,.071,-.594],[-.426,.185,-.548],
    [-.481,.337,-.502],[-.446,.467,-.437],[-.351,.559,-.39],[-.254,.567,-.365],[-.191,.518,-.349]],
  banded_palm_civet:[[.069,.052,-.572],[.193,.158,-.662],[.329,.261,-.633],
    [.413,.353,-.519],[.403,.431,-.381],[.339,.478,-.246],[.228,.498,-.212],[.143,.472,-.217]],
  dusktail_civet:[[.121,.053,-.558],[.271,.166,-.612],[.335,.299,-.551],
    [.322,.429,-.429],[.259,.512,-.309],[.156,.53,-.233],[.054,.452,-.211],[.044,.387,-.251]],
  wildform_banded_palm_civet:[[-.136,-.013,-.551],[-.29,.067,-.598],[-.417,.157,-.525],
    [-.536,.244,-.417],[-.583,.313,-.279],[-.549,.371,-.173],[-.46,.393,-.116],[-.389,.34,-.114]],
  wildform_dusktail_civet:[[.103,-.023,-.512],[.238,.002,-.557],[.375,.088,-.521],
    [.491,.213,-.488],[.543,.352,-.383],[.512,.485,-.289],[.433,.556,-.293],[.385,.557,-.326]],
};

export function ringBrush(m,p,y,c,k){
  const {stock=p.key,id=p.key}=p.form||{};
  const brush=brushes[id]||brushes[stock]||brushes.civet;
  const dusk=stock==='dusktail_civet',fruit=stock==='orchard_civet';
  const low=shade(c,.48),high=fruit?shade(c,.737):k;
  const path=[[0,y,-.368,dusk?.122:.093,low]];
  for(let i=0;i<brush.length;i++){
    const [x,h,z]=brush[i],u=(i+1)/brush.length;
    const a=3.43*p.t-2.94*u+.47*p.step;
    const r=(dusk?.125+.041*Math.sin(u*3.4):.125-.039*u)*(i===7?.329:i===6?.884:1);
    const dx=.043*Math.sin(a)*u,dy=.039*Math.cos(a)*u-.085*u*p.hit;
    const colour=dusk?(i>4?i===5?k:shade(k,1.246):i%2?low:c):i%2?high:low;
    path.push([x+dx,y+h+dy,z+.037*u*p.step,r,colour]);
    if(dusk&&i<6){
      for(const d of sides)ruff(m,x+dx+d*r*.768,y+h+dy,z,d*1.47,.211,.069,.111,colour,i<4?c:k,4);
    }
  }
  const [x,h,z]=path.at(-1);
  path.push([x*.98,h-.017,z+.015,0,high]);
  m.curve(path,m.coarse?8:13);
}

// Bring the fruit to the muzzle when the forepaws return to the ground.
export function kumquat(m,head,reach,idle){
  const y=head-.187-.103*idle,z=reach+.184-.111*idle;
  m.group(0,y,z,0,()=>{
    m.lathe([[-.141,0,0,0xbc5717],[-.113,.087,.091,0xfd7507],[-.048,.137,.129,0xff9623],
      [.044,.13,.138,0xffb32b],[.099,.089,.096,0xffcd38],[.128,.046,.051,0xffa419],
      [.116,0,0,0x85431a]],14,true,true);
    m.sweep([[0,.104,0,.018,0x613521],[.03,.163,.023,.012,0x7e4e2b]],6);
    leaf(m,.021,.146,.021,1.224,.167,0x73ae38,.518,.616);
    leaf(m,.018,.151,.019,.407,.093,0x3e8433,.341,.522);
  },1,.151,-.291);
  return [y,z];
}

export function facialBrush(m,p,d,c,k){
  const {stock=p.key}=p.form||{};
  const plain=stock==='civet',dusk=stock==='dusktail_civet';
  for(let j=0;j<(plain?2:4);j++){
    const u=j*.032;
    lock(m,.116*d,-.011-u,.102,d*((plain?.101:dusk?.173:.126)-.41*u),
      .063-.053*j,-.127,.039,plain?c:k,shade(k,1.107));
  }
  if(!plain)m.curve([[.058*d,.059,.16,.009,k],[.123*d,.095,.096,.028,k],
    [.166*d,.127,.033,.024,k],[.181*d,.134,-.025,.001,k]],7);
}
