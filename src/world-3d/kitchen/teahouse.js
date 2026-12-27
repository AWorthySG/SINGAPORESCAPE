import {winterDrink,garnish} from '../winter/cafe.js';
import {plate,herbs,lime,porcelain,coffee,toast,pea} from './table.js';
import {glass} from './coffee.js';
import {collection} from '../items/collections.js';
import {imprint} from '../items/imprints.js';
import {shade,seedOf,tone,leaf,bead,badge,hoop,pearl,teak,sides,tau,gold,jade} from '../items/materials.js';

const ordinary={
  pomelo_tea:[0xe79315,'bud'],barley_tea:[0x677c36,'reed'],straits_chai:[0xb44931,'sail'],
  sapphire_oolong:[0x2b4bb8,'prism'],bilimbi_cooler:[0x76ab45,'leaf'],senduduk_tea:[0x9541bd,'flower'],
  tampoi_punch:[0xef6532,'seeds'],star_anise_tea:[0xaf5428,'compass'],damar_glade_tea:[0xb97219,'spots'],
  mint_tea:[0x278c75,'leaf'],roselle_tea:[0xd53142,'lotus'],coastal_pandan_tea:[0x438738,'reed'],
  golden_jasmine_tea:[0xe88317,'flower'],lemon_myrtle_tea:[0x92a833,'bud'],finger_lime_tea:[0x318649,'fruit'],
  silverleaf_tea:[0x7a909e,'vein'],sunfruit_tea:[0xee8122,'lamp'],dawn_lily_tea:[0xd64863,'lotus'],
  milk_tea:[0xb76c32,'cloud'],honey_ginger_tea:[0xda781d,'comb'],fresh_soya_milk:[0x317b74,'leaf'],
};
export const isBrew=(id,item)=>!!(item.drink||ordinary[id]);

export function drinkWare(m,id,item,custom){
  const info=collection(id),s=seedOf(id),name=item.name.toLowerCase();
  const line=info||custom||{motif:ordinary[id]?.[1]||'flower',c:ordinary[id]?.[0]||tone(id),accent:gold};
  const {c,accent}=line;
  const festive=info?.series==='christmas'?info.def.key:null;
  const bubble=/pearl|bubble|sago/.test(name),iced=/cooler|chilled|iced|spritz|slush|punch|fizz|bandung|shake|soda|float/.test(name);
  const brew=/kopi|coffee|latte|mocha|cocoa/.test(name);
  const cream=/milk|latte|tarik|cream|chai|bandung|milkshake|bubble/.test(name)||brew&&!/dark|kopi o|sock/.test(name);
  const herb=/mint|leaf|pandan|shoot|screw pine|bilimbi|citron|starfruit|bamboo/.test(name);
  const citrus=/lime|pineapple|citron|pomelo|lemon|kumquat/.test(name);
  const blossom=/lotus|blossom|rose|jasmine|cornflower|senduduk|lily|champaca/.test(name);
  const fruit=/berry|currant|lychee|pear|peach|melon|plum|jambu|longan|guava|persimmon|apple|fig/.test(name);
  const pale=/white|soya|moon|silver|cloud/.test(name);
  const coldbrew=iced||bubble||/milk tea|soya|tarik/.test(name);
  const spice=/anise|masala|cinnamon|kayu manis|tamarind|ginger|cassia|nutmeg|chai/.test(name);
  const layered=brew&&/cloud|pandan|screw pine|silk|palm caramel|kopi c|ginger|sock|kopi o|almond|blue hazel/.test(name);
  const cup=!coldbrew&&!layered&&(brew||s%3===0||spice);
  const hue=/blue|butterfly|cornflower|sapphire/.test(name)?0x4f62c3:
    /eclipse|storm|misty/.test(name)?0x522964:
    /nectarine|persimmon|anise|star gooseberry|kumquat|nutmeg|chai|sailor|fig|sunfruit/.test(name)?0xdf802c:
    /jasmine|honey|lotus|lychee|melon|kaffir|almond/.test(name)?0xf1bb52:/roselle|crimson|berry|plum|dragonfruit/.test(name)?0xc73040:
    /rose|pink|jambu|guava|peach/.test(name)?0xf0717d:herb?0x6e9b39:citrus?0xf39a21:shade(c,.923);
  const tea=festive?winterDrink[festive]:brew?(cream?shade(0x945028,.871+.047*(s%9)):0x3e231c):
    cream?(herb?0x96b55a:pale?0xffedba:blossom?0xec8588:0xb76537):hue;
  const foam=festive&&/milk|white|vanilla|float|snow/.test(name)?0xffefcb:cream?(herb?0xbede7e:0xffdfb2):pale?0xfff4c9:shade(tea,1.181);
  const r=cup?.33:.273;
  const h=cup?.514:coldbrew?.916:.719;
  plate(m,c,false);
  m.group(0,.124,-.036,0,()=>{
    if(!cup)glass(m,c,tea,foam,!coldbrew);
    else{
      const shape=(s%3)*.019;
      m.lathe([[0,0,0,c],[.028,.229,.229,c],[.059,.218,.218,porcelain],
        [.115,.28,.28,porcelain],[.242,.314+shape,.314+shape,porcelain],
        [.413,.361,.361,c],[.478,.357,.357,porcelain],[.542,.363,.363,c],
        [.559,.355,.355,c],[.558,.335,.335,porcelain],[.502,r,r,porcelain],[.453,0,0,porcelain]],20,true);
      m.frustum(0,.498,0,r,r,.037,tea,20);
      hoop(m,0,.519,0,r-.039,.012,foam,21);
      m.curve([[-.318,.42,0,.031,c],[-.523,.411,.008,.041],[-.546,.253,.011,.034],
        [-.422,.154,.008,.031],[-.241,.143,0,.038]],10);
      for(let i=0;i<7;i++){
        const a=tau*i/7;
        m.ellipsoid(.285*Math.sin(a),.523,.285*Math.cos(a),.032,.012,.021,foam,6,4);
      }
    }
    // A glazed or paper medallion with the same stamp as the pot.
    const z=cup?.339:h>.8?.253:.294;
    m.group(0,h*.483,z,0,()=>{
      m.ellipsoid(0,0,0,.151,.147,.022,c,13,5);
      m.ellipsoid(0,0,.019,.132,.131,.017,pearl,14,6);
      imprint(m,line,0,0,.04,.129);
    },1,cup?.091:.063);
    if(bubble){
      for(let j=0;j<35;j++)m.group(0,.087+(j%3)*.059,0,j*2.399,()=>{
        bead(m,0,0,.217+(j%3)*.009,.039,/golden/.test(name)?gold:teak);
      });
    }
    if(iced||bubble){
      const straw=bubble?.023:.015;
      m.rod(.071,h-.007,-.104,.204,h+.309,-.176,straw,accent,8);
      for(let j=0;j<4;j++)m.rod(.119+j*.023,h+.107+j*.052,-.129-j*.013,
        .126+j*.023,h+.124+j*.052,-.133-j*.013,straw+.003,pearl,6);
      for(let j=0;j<6;j++)m.group(.167*Math.sin(2.4*j),h+.016,.164*Math.cos(2.4*j),j*2.417,()=>{
        m.block(0,0,0,.111,.067,.076,j%2?0xb9d6db:0xffe9d0,.013);
      },1,-.18,.128);
    }
    if(citrus){
      m.group(-.204,h+.062,.021,.1,()=>lime(m,0,0,0,.126),1,1.112,.53);
    }else if(herb){
      for(let i=0;i<4;i++)leaf(m,.113,h,.027,i*1.463,.152,i%2?jade:pea,.754+i*.097,.339);
    }else if(spice){
      for(const d of sides)m.rod(.071*d,h-.008,-.106,d*.16,h+.192,-.174,.022,toast,8);
      m.group(-.106,h+.017,.106,0,()=>imprint(m,{motif:'spinner',c:teak,accent:coffee},0,0,0,.095),1,-1.569);
    }else if(fruit&&!brew){
      for(let j=0;j<5;j++){
        const x=.092*Math.sin(j*2.416),z=.118*Math.cos(j*2.416);
        bead(m,x,h+.047,z,.058,j%2?accent:shade(tea,1.342));
      }
      herbs(m,.126,h+.057,.048);
    }else if(blossom&&!brew){
      m.group(0,h+.029,0,0,()=>imprint(m,line,0,0,0,.185),1,-1.569);
    }else if(cream||brew){
      // Latte art sits just above the milk. A spiral catches the light
      // when the rim is at eye level.
      m.frustum(0,h+.005,0,.249,.249,.018,foam,22);
      m.group(0,h+.021,0,0,()=>imprint(m,{...line,c:coffee,accent:tea},0,0,0,.216),1,-1.571);
    }else for(let j=0;j<3;j++)leaf(m,-.038,h+.018,0,2.14*j,.183,jade,.037,.202);
    if(festive)garnish(m,festive,h);
  });
  if(!coldbrew){
    if(brew&&/cloud|cream|latte|mocha/.test(name)){
      for(let j=0;j<16;j++){
        const r=.186*(1-j/18),angle=j*.791;
        m.ellipsoid(r*Math.sin(angle),h+.176+.014*j,r*Math.cos(angle),.089,.069,.084,
          j%2?porcelain:0xffedc8,9,4);
      }
      m.rod(.104,h+.117,.086,.235,h+.548,.127,.014,teak,6);
      badge(m,.23,h+.522,.126,.114,c,6);
    }
    if(brew&&/kopi|latte|mocha/.test(name)){
      if(/ginger|cassia|cinnamon|kayu manis|pandan|screw pine/.test(name)){
        for(const d of sides) m.rod(.429,.217,.276+.061*d,.236,.22,.422+.061*d,
          .032,herb?jade:toast,8);
      }else if(/nut|almond|pistachio|hazel/.test(name)){
        for(let i=0;i<3;i++)m.group(.241+.079*i,.224,.359-.071*i,-.689,()=>{
          m.ellipsoid(0,0,0,.076,.053,.045,/pistachio/.test(name)?0xb0c755:0xb87435,9,5);
          m.rod(-.059,.034,0,.041,.041,.022,.007,teak,5);
        });
      }else if(/caramel|crunch|salt|brulee|sugar/.test(name)){
        for(let j=0;j<3;j++)m.group(.35+j*.043,.23+j*.068,.274,-j*.397,()=>
          m.block(0,0,0,.148,.068,.139,j===1?0xc18552:0xf8c67c,.014));
      }else if(/rose|constellation|golden pearl|comet/.test(name)){
        for(let j=0;j<3;j++)m.group(.321+.06*j,.246,.216-.074*j,j*.339,()=>
          badge(m,0,0,0,.081,accent,5),1,-1.21);
      }else coffeeBeans(m);
    }else if(brew)coffeeBeans(m);
    else m.group(.343,.172,.23,.497,()=>m.block(0,0,0,.229,.079,.126,toast,.021));
    m.rod(-.241,.193,.457,.269,.172,.323,.018,0xb1cedd,6);
    m.ellipsoid(-.261,.199,.459,.089,.023,.061,0xd4e5eb,10,5);
  }
}
function coffeeBeans(m){
  for(let i=0;i<3;i++)m.group(.312+i*.069,.197,.223-i*.065,i*.824,()=>{
    m.ellipsoid(0,0,0,.064,.037,.04,coffee,10,5);
    m.rod(-.041,.031,0,.036,.031,0,.006,toast,4);
  });
}
