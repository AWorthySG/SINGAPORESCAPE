import {surface,finish as F} from '../../preview-3d/surfaces.js';
import {thatch,guardLantern} from './smallholding.js';
import {wood,slate,teak,gold,jute,cedar,red,lime,jade,pearl,pink,rosette,blossom,sides,plantPot,loop} from './details.js';
import {blades} from './sprays.js';

function coop(m,id,lod){
  const straw=id==='hens'||id==='sheep'||id==='home_pen';
  const c=id==='cows'?red:id==='buffalo'?slate:cedar;
  const w=id==='hens'?.651:.937,h=straw?.606:.699;
  for(const d of sides){
    m.frustum(.46*w*d,h*.5,-.263,.04,.04,h,wood,7);
    m.frustum(.46*w*d,h*.5,-.471,.042,.04,h,teak,7);
  }
  for(let j=0;j<4;j++)m.box(0,.173+.117*j,-.451,w,.113,.048,j%2?wood:cedar);
  for(const d of sides){
    m.rod(.461*w*d,h*.581,-.259,.256*w*d,h-.032,-.259,.025,wood,7);
    m.rod(.458*w*d,h-.018,-.519,.458*w*d,h-.018,-.162,.031,cedar,7);
  }
  m.group(0,h,-.337,0,()=>{
    if(straw)thatch(m,-.051,w+.168,.586,.162,lod);
    else {
      surface(m,F.zinc,()=>{
        m.block(0,0,0,w+.108,.056,.463,c);
        for(let i=0;i<11;i++){
          const x=(i-5)*w/10;
          m.rod(x,.029,-.233,x,.029,.246,.018,i%3?c:0xb28666,7);
        }
      });
      m.rod(-w*.554,-.026,.229,w*.554,-.026,.229,.023,wood,7);
    }
  },1,.172);
  if(id==='hens'){
    m.block(0,.24,-.333,w,.179,.32,wood);
    for(const d of sides)m.box(.237*d,.453,-.187,.177,.231,.071,cedar);
    m.ellipsoid(0,.369,-.222,.149,.191,.035,0x471e1a,9,5);
    m.group(0,.211,-.011,0,()=>{
      m.box(0,0,0,.207,.032,.382,0xd3924b);
      for(let j=-2;j<=2;j++)m.box(0,.021,j*.082,.217,.026,.022,cedar);
    },1,.477);
  }
  if(id==='buffalo'||id==='goats'||id==='cows')for(let i=0;i<3;i++)m.block(-.459,.174+i*.069,-.041,.173,.075,.236,gold);
}
export function enclosure(m,id,home,lod){
  if(home||/^(buffalo|cows|goats|hens|sheep)$/.test(id)){
    coop(m,home?'home_pen':id,lod);return;
  }
  if(id==='ducks'||id==='koi'){
    for(let i=0;i<12;i++){
      const a=i*.524;
      m.ellipsoid(.534*Math.sin(a),.096,.43*Math.cos(a),.101,.092,.079,i%2?0x827262:0xaf976e,6,4);
    }
    blades(m,-.421,.128,-.244,.194,1.09,jade,7,lod,.197);
    if(id==='koi'){
      guardLantern(m,.456,.054,-.177,lod);
      for(const d of sides){
        m.curve([[-.389,.045,-.221,.061,wood],[-.401,.304,-.297,.041,cedar],
          [-.276,.487,-.282,.025,wood],[-.232+.16*d,.551,-.27,.013,wood]],7);
        blades(m,-.244+.159*d,.529,-.249,.223,-.799,0x689421,7,lod,.218);
      }
      m.ellipsoid(.082,.139,-.302,.161,.03,.121,lime,7,4);
      blossom(m,.05,.201,-.32,.096,pink);
    }else for(let j=0;j<3;j++){
      const x=.359+.071*j;
      m.rod(x,.101,-.216,x,.432+.031*j,-.176,.013,lime);
      m.ellipsoid(x,.444+.031*j,-.176,.028,.072,.028,wood,6,3);
    }
  }else if(id==='rabbits'){
    for(const d of sides){
      const x=d*.24;
      m.ellipsoid(x,.312,-.307,.239,.219,.194,jute,11,6);
      m.ellipsoid(x,.261,-.177,.152,.151,.103,teak,8,5);
      loop(m,x,.273,-.125,.164,.161,.038,cedar);
      blossom(m,.468*d,.182,-.076,.097,pearl);
    }
  }else if(id==='qilin'){
    for(let i=-2;i<=2;i++){
      const c=i%2?0xf2dfff:pearl;
      m.ellipsoid(.208*i,.213,-.352,.153,.134,.122,c,7,4);
      if(!lod)m.ellipsoid(.188*i,.296,-.362,.111,.109,.096,c,7,4);
    }
  }else if(id==='phoenix'){
    for(let i=0;i<12;i++){
      const a=i*.524;
      m.ellipsoid(.518*Math.sin(a),.119,.414*Math.cos(a),.116,.113,.087,i%2?slate:0x57393e,7,4);
      if(!lod)m.frustum(.469*Math.sin(a),.233,.38*Math.cos(a),.083,0,.212,i%2?0xff6517:gold,6);
    }
  }else if(id==='peafowl'){
    for(const d of sides){
      plantPot(m,d*.449,.059,-.226,.162);
      rosette(m,d*.449,.259,-.226,.197,lime,6);
      blossom(m,d*.449,.364,-.211,.117,pink);
    }
  }else if(id==='argus'){
    m.curve([[-.432,.1,-.252,.042,wood],[-.476,.611,-.26,.041,cedar],[0,.931,-.361,.043,jute],
      [.461,.571,-.245,.041,cedar],[.459,.097,-.229,.04,wood]]);
    for(const d of sides)blossom(m,.417*d,.592,-.218,.083,pink);
  }
}
