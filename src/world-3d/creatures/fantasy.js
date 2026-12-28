import {blade} from './foliage.js';
import {cheek,shade,smile,dark,pearl,sides,eye} from './shapes.js';
import {mantle,robe} from './drapery.js';
import {streamer} from './vapours.js';
import {blossom,leaf} from '../field/details.js';
export {brute} from './rivals.js';

export function ghost(m,p){
  const {t,key,hit}=p;
  const forest=key==='jungle_wraith',wisp=key==='will_o_wisp';
  const c=forest?0x459ad8:wisp?0x26b7e5:0x492873;
  const halo=forest?0xb6edfb:wisp?0x8df4fd:0x9b63cb;
  const y=.576+.046*Math.sin(t*4)-.142*hit;
  const wake=Math.sin(t*4.3)*.054;
  m.group(0,y,.241*hit,0,()=>{
    if(wisp){
      m.lathe([[-.317,0,0,c,-.221],[-.204,.182,.181,c,-.124],[-.063,.291,.243,c,-.031],
        [.101,.293,.253,c],[.228,.198,.177,halo,-.034],[.282,.093,.116,halo,-.078],[.29,0,0]],17,true);
      for(const d of sides){
        m.curve([[d*.171,0,-.071,.089,0x268ac4],[d*.186,.149,-.182,.081,c],
          [d*.279,.221,-.199,.039,halo],[d*(.32+wake),.189,-.293,.002]],8);
        m.curve([[d*.07+.035,.024,.218,.014,dark],[d*.122,.064,.232,.018],
          [d*.18,.031,.201,.009]],6);
        cheek(m,.177*d,-.032,.193,.052);
      }
      m.curve([[0,.206,0,.125,c],[-.123,.305,-.089,.107],[-.198,.404,-.128,.062,halo],
        [-.144+wake,.484,-.119,.029],[-.073+wake,.425,-.084,.004]],10);
      const {reach=1}=p.form||{};
      for(const d of sides)streamer(m,p,[[.182*d,-.123,.016,.063],[.295*d,.021,-.067,.043],
        [.262*d,.096,-.151,.052],[.328*d,.204,-.267*reach,.027],[.351*d,.289,-.394*reach,.001]],
        0x346bce,halo,d);
      smile(m,0,-.068,.229,.05,.013);
      return;
    }
    m.group(0,.067,.049,0,()=>{
      robe(m,p,c,halo,{length:.28,width:.217,pleats:forest?5:7,wind:forest?.353:.279,ragged:!forest});
      m.lathe([[-.197,.002,.002,c,.037],[-.148,.135,.126,c,.029],[-.059,.211,.202,c,.05],
        [.034,.229,.209,c,.049],[.151,.171,.142,c,.032],[.227,.004,.004,c,.014]],15,true);
      mantle(m,p,c,halo,{tip:forest?.176:-.203});
      const mask=forest?0xdff9fe:0x201532;
      m.lathe([[-.183,.002,.002,mask,.132],[-.137,.133,.09,mask,.135],
        [-.048,.199,.139,mask,.149],[.061,.209,.127,mask,.135],
        [.145,.161,.078,mask,.152],[.207,.004,.004,mask,.107]],15,true);
    },1.106);
    streamer(m,p,[[-.033,.238,.016,.105],[-.15,.323,-.096,.097],
      [-.219,.312,-.206,.067],[-.283,.388,-.216,.039],[-.369+wake,.441,-.163,.002]],c,halo,0);
    for(const d of sides){
      if(forest)eye(m,.095*d,.056,.316,.043);
      else m.ellipsoid(.094*d,.071,.318,.036,.055,.033,pearl,9,5);
      m.curve([[d*.191,-.063,0,.066,c],[d*.303,-.07,.153,.081],
        [d*.31,-.061+.126*hit,.259+hit*.258,.043,halo]],8);
      for(let j=-1;j<=1;j++)m.curve([[d*.31,-.069+.126*hit,.234+hit*.258,.026,c],
        [d*.32+j*.039,-.042+.126*hit,.296+hit*.258,.023,halo],
        [d*.318+j*.051,-.092+.126*hit,.362+hit*.258,.001,halo]],6);
      if(forest){
        const vine=[];
        for(let i=0;i<9;i++){
          const a=.102+i*.433;
          const x=d*.29*Math.sin(a),y=.314*Math.cos(a)+.044,z=.139+Math.cos(3*a)*.117;
          vine.push([x,y,z,.016,0x486926]);
          if(i%2===0)leaf(m,x,y,z,d*1.232,.129,0x83c732,.684,.346);
        }
        m.curve(vine,6);
      }
    }
    if(forest)smile(m,0,-.019,.331,.048,.011);
  },1,.164*hit);
}

// Each jaw is a half pod on a rear hinge. The teeth grow from the flat
// lip, travel with that hinge and interleave when the trap snaps shut.
function jaw(m,upper){
  const c=upper?0x6b9d25:0xbacc40;
  m.group(0,0,.205,0,()=>{
    m.lathe([[0,.271,.291,0x7d2248],[.019,.294,.319,0xee6048],[.047,.286,.31,0xeecf47],
      [.063,.282,.3,c],[.116,.238,.266,c,-.018],[.166,.173,.197,c,-.049],
      [.209,.092,.128,shade(c,1.146),-.091],[.221,0,0,c,-.116]],18,true,true);
    for(let i=0;i<12;i++){
      const a=.524*i;
      m.curve([[.274*Math.sin(a),.046,.301*Math.cos(a),.006,0xf5df72],
        [.218*Math.sin(a),.134,.247*Math.cos(a)-.018,.008,shade(c,1.36)],
        [.09*Math.sin(a),.206,.132*Math.cos(a)-.091,.003,c]],5);
    }
    m.ellipsoid(0,.001,0,.246,.009,.258,0x90203e,16,5);
    const n=upper?7:6;
    for(let j=0;j<n;j++){
      const a=(j-(n-1)/2)*.452;
      const x=Math.sin(a)*.238,z=Math.cos(a)*.236;
      m.curve([[x,.014,z,.033,0xdcc88c],[x*.971,-.03,z*.971,.022,pearl],
        [x*.879,-(j%2?.071:.097),z*.879,.002,pearl]],7);
      if(!m.coarse) {
        const u=a+.176;
        m.ellipsoid(Math.sin(u)*.255,.084,Math.cos(u)*.278,
          .024,.028,.026,j%2?0xf58333:0xc73929,7,4);
      }
    }
    if(!upper)m.ellipsoid(0,-.024,.041,.119,.03,.108,0xef6d6c,9,5);
  },1,0,upper?0:Math.PI);
}
export function pitcher(m,p) {
  const {t,hit,step}=p,y=.649+.039*Math.sin(t*4)-.153*hit;
  const reach=-.117+.311*hit;
  const green=0x538525,light=0x85c134;
  for(let i=0;i<7;i++){
    const a=i*.898,z=Math.cos(a),x=Math.sin(a),wave=step*(i%2?1:-1);
    m.curve([[0,.194,0,.121,green],[x*.162,.175,z*.149,.089],
      [x*.269,.066,z*.273,.053,light],[x*.399,.061+.041*wave,z*.379,.028],
      [x*.422,.133+.047*wave,z*.375,.004]],7);
    m.group(0,.126,0,a,()=>blade(m,.473,.123,.394,i%2?green:light,.035*wave),1,-.259-.114*(i%3));
  }
  if(!m.coarse)blossom(m,-.251,.204,.168,.126,0xffad43);
  m.curve([[0,.082,0,.108,green],[-.071,.294,-.086,.097],
    [-.106,.418,-.157,.083,light],[0,y,reach,.072]],10);
  for(let i=-1;i<=1;i++)m.group(0,y-.053,reach-.063,Math.PI+.402*i,
    ()=>blade(m,.378,.123,.467,green,i*.053),1,-.738+.191*i);
  for(const d of sides)m.group(.087*d,y-.113,reach-.088,2.57*d,()=>blade(m,.357,.1,.311,light,.012),1,-1.068);
  const gape=.425+.063*Math.sin(t*3)-hit*.338;
  for(const d of sides)m.group(0,y,reach,0,()=>jaw(m,d===1),1,-d*gape);
}
