import {bead,brass,gold,gleam,ink,leather,pearl,rigid,sides} from '../../preview-3d/models/figure.js';
import {finish,surface} from '../../preview-3d/surfaces.js';
import {lock} from './hair.js';

const chin=0xffe3a4,honey=0xef8f28,sable=0xa45321,white=0xfff4cb;
function dogHead(m,found){
  m.lathe([[-.187,.049,.081,chin,.042],[-.166,.167,.182,white,.049],
    [-.122,.239,.218,white,.044],[-.028,.296,.265,white,.012],
    [.096,.306,.281,white],[.166,.283,.249,white],[.227,.225,.203,white],
    [.275,.126,.132,white],[.287,0,0,honey]],22,true,true);
  m.ellipsoid(-.126,.176,-.027,.134,.109,.186,honey,15,9);
  for(const d of sides){
    const rise=found?.048:.006;
    m.curve([[.068*d,.039,.278,.013,ink],[.094*d,.049+rise*.643,.267,.02],
      [.134*d,.057+rise,.249,.018],[.166*d,.046+rise*.72,.231,.017],[.191*d,.031,.209,.012]],8);
    m.group(.195*d,-.024,.204,.615*d,()=>{
      m.ellipsoid(0,0,0,.058,.036,.014,0xfd9481,11,5);
    });
    m.ellipsoid(.058*d,-.072,.258,.081,.056,.065,pearl,12,7);
    m.curve([[0,-.063,.321,.009,leather],[.03*d,-.097,.313,.01],
      [.059*d,-.103,.306,.011],[.099*d,-.078,.29,.004]],6);
    if(!m.coarse)for(let j=0;j<3;j++){
      const x=d*(.239+.017*j);
      lock(m,[[x,.013,-.039,.06],[x,.014,.063,.053],[x+d*.036,-.049,.106,.032],
        [x+d*.034,-.076-.021*j,.121,.001]],0xffdc95,[d,0,1]);
    }
  }
  m.ellipsoid(0,-.04,.324,.057,.039,.034,ink,13,7);
  m.ellipsoid(-.017,-.022,.349,.017,.009,.009,0x87634b,8,4);
  if(found)m.ellipsoid(0,-.117,.287,.051,.046,.029,0xeb675b,10,6);
}
function dogEar(m,d){
  const brown=d<0?sable:honey;
  lock(m,[[0,0,.008,.066],[.089*d,.052,.017,.113],[.176*d,.018,.023,.118],
    [.237*d,-.042,.073,.081],[.238*d,-.111,.087,.023]],brown,[d*.287,.317,1],.819);
  if(!m.coarse)for(let j=-1;j<=1;j++) {
    const k=j*.032;
    lock(m,[[.017*d,-.025+k,.074,.011],[.105*d,.006+k,.108,.023],
      [.171*d,-.021+k,.107,.014],[(.237+k)*d,-.09,.108,.001]],j===-1?0xcb6a21:0xf49638,[0,0,1]);
  }
}
function pup(m,p,found) {
  const {t,step}=p,wag=Math.sin(t*(found?8.361:3.74)),care=found?0:1;
  const bob=.031*step*step+.008*Math.cos(t*3.271)-.021*care;
  for(const d of sides)for(const k of sides){
    const stepZ=d*k*step;
    const limp=k===1&&d===-1&&!found;
    const lift=limp?.103:.071*Math.max(0,d*k*Math.cos(t*14))*(p.walk||0);
    const x=.157*d,y=.068+lift,z=.263*k+stepZ*.106+.076*Number(limp);
    m.sweep([[x,.311+bob,.242*k,.103,white],[x,.212+lift*.477,.255*k+.061*stepZ,.079,white],
      [x,y+.042,z,.063,chin],[x,y,z,.071]],9,true);
    m.ellipsoid(x,y,z+.041,.079,.065,.108,white,11,6);
    for(const s of [-1,0,1])m.ellipsoid(x+.043*s,y-.014,z+.093,.034,.043,.054,pearl,8,5);
    if(limp){
      m.frustum(x,y+.059,z,.083,.081,.088,pearl,11);
      m.frustum(x,y+.077,z,.084,.084,.012,0xc3a880,11);
    }
  }
  m.group(0,bob,0,.058*step,()=>{
    const rib=found?.264:.226;
    // A continuous back from the shoulder to the tail root, with a taper
    // under the belly and a longer chest on the recovered dog.
    m.group(0,.314,0,0,()=>{
      m.lathe([[-.452,.041,.041,honey],[-.42,.127,.121,honey],[-.349,.213,.195,honey],
        [-.251,rib,.219,white],[-.067,rib*.918,.186,white],[.061,rib*.971,.214,white],
        [.211,rib,.234,white],[.299,rib*.831,.227,white],[.407,.132,.139,chin],[.449,0,0]],19,true,true);
    },1,Math.PI/2);
    m.ellipsoid(-.05,.437,-.167,rib*.801,.089,.208,honey,16,8);
    m.ellipsoid(-.122,.381,-.261,rib*.52,.139,.146,0xe78727,14,8);
    m.ellipsoid(0,.36,-.404,.069,.078,.1,honey,11,6);
    m.group(0,.36,-.404,(found?.711:.222)*wag,()=>{
      m.curve([[0,0,0,.049,sable],[-.021,.061,-.136,.076,honey],
        [-.031,.183,-.192,.081],[.013,.316,-.141,.075],
        [.043,.363,-.032,.051,white],[.051,.345,.042,.003,pearl]],10);
    },1,found?.19-.11*wag:-1.768+.095*wag);
    m.group(.01,.475+.071*found,.302,.211*Math.sin(t*1.69),()=>{
      surface(m,finish.leather,()=>m.lathe([[-.193,.196,.211,leather,.019],
        [-.178,.236,.246,found?0xb51d2a:0x88412c,.026],
        [-.118,.255,.258,found?0xe63437:brass,.018],[-.1,.227,.242,gold,.011]],17,true));
      m.group(0,-.159,.269,0,()=>{
        m.rod(0,.019,0,0,-.049,0,.013,brass,7);
        surface(m,finish.metal,()=>{
          m.ellipsoid(0,-.085,0,.057,.061,.064,found?gold:brass,11,6);
          m.rod(-.028,-.089,.054,.029,-.089,.054,.009,leather,4);
          bead(m,-.018,-.071,.054,.011,gleam);
        });
      },1,-.161,.213*step);
      rigid(m,'dog/portrait/'+Number(found),b=>dogHead(b,found),m.coarse);
      for(const d of sides)m.group(.188*d,.192,.028,0,()=>rigid(m,'dog/ear/'+d,b=>dogEar(b,d),m.coarse),1,
        .096*Math.sin(t*5.13)-.231*step,d*(found?-.221+.089*wag:-.713));
    },1,care*.181-.086+.047*Math.sin(t*3.71),.091*Math.sin(t*1.854));
  });
}

export function lucky(m,p){pup(m,p,true);}
export function stray(m,p){pup(m,p,false);}
