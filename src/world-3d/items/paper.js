import {shade,bead,loop,hoop,seedOf,tone,sides,gold,brass,teak,wood,pearl,jute,jade} from './materials.js';
import {collection} from './collections.js';
import {imprint} from './imprints.js';
import {stems} from './botany.js';
import {bark} from './timber.js';
import {tuft,fibres} from './wilds.js';

const strands=new Set(('kenaf_ribbon nipah_strips ramie_tow moonvine_silk saltgrass_fibre paper_reed '+
  'rattan_fibre rush_fibre silverreed star_sedge dawn_silk pandan_strips josapine_fibre manau_cane '+
  'rattan_splint silk_offcut rice_straw sailcloth_offcut weathered_net_cord woollen_blanket angora_shawl cloud_quilt').split(' '));
export function paperKind(id){
  const line=collection(id);
  if(line?.role==='paper')return line.series==='lantern'?'fold':'sheet';
  if(line?.role==='fibre'||strands.has(id))return 'thread';
  if(id.endsWith('_paper'))return 'sheet';
  return '';
}
const bindings={
  reed:0x609f5b,kenaf:0xb87336,nipah:0x407350,ramie:0x995f63,moonvine:0x874c97,changi:0x136c9d,
  mulberry:0xcd527f,indigo:0x4946a1,gilt:0xf3a417,rattan:0xbb7221,rush:0x5a8435,silverreed:0x6299ac,
  star:0x497ab9,dawn:0xe36f3d,
};
const details=['wave','bud','reed','comb','rain','lotus','compass','flower','kite','seeds','scales','prism','shell'];
const colour=id=>bindings[id.split('_')[0]]||tone(id);
function design(id) {
  const q=collection(id);
  if(q)return q;
  const s=seedOf(id);
  return {c:colour(id),accent:shade(colour(id),1.384),motif:details[s%details.length]};
}
function spool(m,c,dark,s){
  m.frustum(0,.366,0,.117,.117,.612,dark,16);
  for(const y of [.049,.657]){
    m.frustum(0,y,0,.239,.237,.063,wood,15);
    m.frustum(0,y+.036,0,.218,.218,.014,jute,15);
    m.frustum(0,y+.047,0,.091,.091,.019,teak,13);
  }
  m.frustum(0,.356,0,.196,.199,.533,c,14);
  for(let i=0;i<14;i++)hoop(m,0,.113+.036*i,0,.191+.004*Math.sin(i),.022,shade(c,.869+.076*((i+s)%4)),12);
  m.curve([[.194,.434,0,.013,c],[.226,.141,.077,.016],[.314,.045,.233,.019],
    [.237,.041,.317,.017],[.114,.044,.298,.012],[.062,.041,.372,.007]],5);
}
function coil(m,c,s){
  const n=3+s%3;
  for(let j=0;j<n;j++){
    const r=.251+.012*Math.sin(j*2.331);
    m.group(0,.366,0,0,()=>{
      loop(m,0,0,(j-n*.5)*.071,r,.296,.041,shade(c,.851+.092*(j%3)),16);
    },1,-.088*j,.123);
  }
  for(const d of sides)for(let i=0;i<2;i++)m.group(.259*d,.362+.039*i,0,0,
    ()=>loop(m,0,0,0,.064,.179,.018,shade(c,.52),12),1,Math.PI*.5);
  m.curve([[-.232,.207,.037,.036,c],[-.376,.13,.071,.035],[-.212,.044,.216,.031],[.151,.036,.307,.027]],7);
}
function folded(m,id,c,a) {
  const quilt=id.endsWith('quilt'),lacy=/lace|net|gauze|shawl/.test(id);
  const w=quilt?.838:.677,h=quilt?.129:.087;
  for(let i=0;i<4;i++){
    const y=.025+h*(i+.5);
    m.block((i%2)*.021,y,0,w,h,.497,i%2?c:shade(c,.836),h*.329);
    for(const d of sides){
      m.block(d*w*.354,y,0,.035,h+.005,.503,i%2?a:pearl,.008);
      for(let j=-2;j<=2;j++)m.box(.066*j,y,d*.251,.038,.012,.009,a);
    }
  }
  const y=h*4+.035;
  if(quilt){
    for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)
      m.block(.136*i,y+.022,.136*j,.123,.077,.126,(i+j)%2?pearl:a,.027);
  }else{
    for(let i=-2;i<=2;i++)m.box(0,y,i*.076,.664,.008,.016,i%2?a:pearl);
    if(lacy)for(let i=-5;i<=5;i++){
      m.box(i*.054,y+.004,0,.013,.009,.473,pearl);
      m.sweep([[i*.054,y,.219,.014,a],[i*.056,y-.046,.287,.017],[i*.062,y-.157,.311,.006]],5);
    }
  }
}
function ribbon(m,c,a,s) {
  const lengths=.582+.03*(s%5);
  for(let i=-2;i<=2;i++)m.group(.074*i,.367,0,i*.129,()=>{
    const point=(k,j)=>[j*.052+.031*Math.sin(k*.462),lengths*(k/11-.5),.077*Math.cos(k*.618+i)];
    for(let k=0;k<11;k++){
      m.quad(point(k,-1),point(k,1),point(k+1,1),point(k+1,-1),shade(c,1.07-.093*Math.abs(i)));
      m.rod(...point(k,1),...point(k+1,1),.007,a,4);
    }
  },1,0,-.163*i+.112);
  m.block(-.002,.288,.018,.403,.089,.193,a,.029);
  bead(m,0,.297,.126,.039,gold);
}
export function fibre(m,id,item){
  const name=item.name.toLowerCase(),s=seedOf(id);
  const {c,accent:a}=design(id);
  const col=id==='moonvine_silk'?0xb29ee7:/cotton|down|kapok|wool/.test(name)?pearl:
    /straw|hemp|ramie|flax|sugar palm|manau|rattan|raffia|pineapple fibre/.test(name)?0xd1a45c:
    /bamboo|pandan|nipah|grass|fern rachis/.test(name)&&!/(silver|twilight|flame)/.test(name)?0x839d45:
    /hibiscus|bast|nutmeg|fig bark/.test(name)?0xa56539:/vine|leaf|leaves/.test(name)?jade:
    /silver/.test(name)?0x9cd9d8:c;
  if(/silk|thread|braid|twine/.test(name)&&!/offcut|grass/.test(name))return spool(m,col,a,s);
  if(/paper|vellum|foil/.test(name))return sheet(m,id);
  if(/cotton|down|floss|pulp|pith/.test(name))return tuft(m,id,col);
  if(/cord|rope|wicker|vine/.test(name))return coil(m,col,s);
  if(/cloth|blanket|shawl|felt|net|gauze|offcut|lace|quilt/.test(name))return folded(m,id,col,a);
  if(/bark|rind|shavings|husk|bast/.test(name))return bark(m,id,col);
  if(/reed|sedge|straw|cane|sisal|grass|rush/.test(name))return stems(m,id+'_reed',false,col);
  if(/ribbon|strips|splint|rachis/.test(name))return ribbon(m,col,a,s);
  fibres(m,id,col);
}
export function sheet(m,id){
  const s=seedOf(id),profile=design(id),{c,accent:a}=profile;
  const deep=/indigo|twilight|ink|firefly|silverreed/.test(id);
  const paper=deep?shade(c,.811):/gilt|foil|pineapple|sugar|straw/.test(id)?0xffdf8c:0xffefd5;
  const scroll=/scroll|parchment|chart|calligraphy|changi/.test(id);
  m.group(0,.371,0,0,()=>{
    for(let i=0;i<(scroll?1:4);i++)m.group(i*.009,.011*i,.021*i,0,()=>{
      m.block(0,0,0,.558,.711,.018,i===3||scroll?paper:i%2?shade(c,1.249):a,.006);
    },1,0,(scroll?0:3-i)*.068);
    m.group(scroll?0:.027,scroll?0:.033,scroll?.014:.074,0,()=>{
      if(scroll)for(const d of sides){
        m.rod(-.351,d*.34,0,.351,d*.34,0,.027,wood,8);
        m.rod(-.286,d*.34,.011,.286,d*.34,.011,.058,paper,11);
        for(const k of sides)bead(m,k*.352,d*.34,0,.039,brass);
      }
      for(const d of sides){
        m.box(0,d*.289,.002,.49,.013,.01,deep?gold:c);
        m.box(d*.234,0,.003,.013,.552,.01,a);
        for(const k of sides)bead(m,k*.235,d*.29,.009,.019,gold);
        for(let j=-2;j<=2;j++)m.box(j*.074,d*.219,.013,.041,.014,.008,deep?pearl:c);
      }
      m.ellipsoid(0,0,.008,.177,.178,.014,pearl,16,6);
      loop(m,0,0,.015,.18,.18,.012,deep?gold:a,17);
      imprint(m,profile,0,0,.025,.159,-.086);
      if(!scroll){
        for(let j=0;j<6;j++){
          const x=-.143+j*.047;
          m.box(x,.251,.009,.024,.004+(s+j)%5*.003,.007,a);
        }
      }
    });
  },1,-.469,-.081);
}
