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
  m.group(0,h,-.337,0,()=>{
    m.block(0,0,0,w+.107,.082,.437,c);
    for(let i=0;i<8;i++){
      const x=(i-3.5)*w/7;
      m.rod(x,.057,-.223,x,.037,.221,.072,straw?0xeaaa48:c,7);
      if(straw&&!lod)for(const d of sides)m.rod(x,.017,.152,x+d*.026,-.063,.246,.021,jute,5);
    }
  },1,.162);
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
      m.frustum(.453,.287,-.179,.036,.033,.417,wood,7);
      m.ellipsoid(.45,.477,-.179,.097,.123,.101,red,8,5);
      m.frustum(.45,.602,-.179,.096,.073,.046,gold,8);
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
