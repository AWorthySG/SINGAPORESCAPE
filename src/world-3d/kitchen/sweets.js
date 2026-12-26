import {plate,mat,toast,coffee,mango,pea,mint,coconut,rice,red,orange} from './table.js';
import {collection} from '../items/collections.js';
import {imprint} from '../items/imprints.js';
import {bead,badge,shade,leaf,rosette,hoop,jade,pearl,pink,grape,sky,teak,gold,sides,tau} from '../items/materials.js';

// Form, dough, filling, topping, optional layer count. Keep the recipe
// legible without the plate or label. Colours come from the named fruit,
// seeds, syrup and glutinous rice even within one craft collection.
const recipes={
  lantern:['press',0xf38423,0xa62824,gold],kingfisher:['layer',0x317cca,rice,sky,2],
  kite:['layer',0x7bc350,pearl,0xffeb62,7],koi:['fish',0xff9833,pearl,red],
  orchid:['putu',pearl,toast,grape],windmill:['roll',0xc83461,pearl,pink],
  bamboo:['well',pearl,0xad5a22,pea],ferry:['boat',0xbacc44,pearl,0xfad548],
  butterfly:['wings',0x8755b5,toast,coconut],pineapple:['tart',0xffce82,0xd67618,gold],
  shophouse:['layer',0xe3557e,0xfff0d6,pea,3],hornbill:['flower',toast,0xa66239,coffee],
  lotus:['flower',pink,pearl,gold],thunder:['layer',0x6746b0,0xcac0f3,0x553777,6],
  seashell:['shell',0x56bba1,pearl,mint],otter:['ondeh',pea,teak,pearl],
  compass:['flower',0x73813c,mango,teak],fox:['animal',0xf67225,pearl,teak],
  rabbit:['press',pearl,sky,0xdba4df],sunbird:['roll',0xeb9932,0xffe892,0xa75625],
  firefly:['pearls',mango,0xa15c32,0xffedd2],phoenix:['well',0xda245e,pearl,mango],
  qilin:['layer',0xd0d959,pearl,jade,2],eclipse:['press',0xfff3d1,0xcb954d,grape],
  peanut_coconut_bites:['ondeh',toast,coffee,pearl],sesame_mochi_buns:['bun',0xffead5,teak,coffee],
  red_bean_pillow_kueh:['pillow',0xfbafa0,0x813044,pearl],sago_rose_kueh:['pearls',0xf46f93,0xc5306a,pearl],
  black_rice_kueh_talam:['layer',0x362442,pearl,0x3e2243,2],brittle_peanut_roll:['roll',toast,coffee,0xc98537],
  lotus_paste_dumpling:['dumpling',pearl,0xc9822c,jade],ube_coconut_parcel:['parcel',0x7841a1,pearl,gold],
  snow_coconut_cloud:['cloud',pearl,sky,coconut],mango_sticky_squares:['layer',rice,mango,0xf39317,2],
  rose_yam_ang_ku:['press',pink,0x9e1947,pearl],salted_bean_cake:['press',toast,teak,pearl],
  breadfruit_steam_cake:['bun',0xffc784,0xb67236,coffee],golden_pineapple_parcels:['parcel',mango,0xea8412,pearl],
  melon_crystal_kueh:['jelly',0x83c94b,0xff9827,pearl],jackfruit_rice_rolls:['roll',rice,mango,0xee9908],
  snow_pumpkin_dumplings:['dumpling',pearl,0xffbe39,0x6e8431],wolfberry_rice_jewels:['pearls',rice,red,red],
  purple_corn_talam:['layer',0x69378a,0xe9c3ef,0xffd575,3],gourd_jelly_stars:['star',0x52c8a3,mint,gold],
  sesame_butter_spiral:['roll',0x46333b,0xf1cb91,pearl],lava_yam_bun:['bun',0xc15130,0xff963a,gold],
  pearl_taro_moon:['press',0xb298c5,grape,pearl],honeycomb_rice_slab:['layer',rice,gold,0xc47824,4],
  melon_lantern_dumpling:['dumpling',0xff9236,pearl,pea],frost_rice_layer_cake:['layer',sky,pearl,0xbcd2fc,6],
  phoenix_praline_kueh:['tart',red,coffee,gold],prism_pumpkin_ribbons:['ribbon',orange,grape,0x3cc3aa],
  night_lotus_kueh:['flower',0x573483,pearl,pink],starfruit_crown_kueh:['star',gold,0xdd772d,pearl],
  tampoi_kueh:['layer',0xe9ac55,0xffecd1,0x93662c,4],tualang_honey_cake:['layer',0xd48119,0xffdaa1,0xab5514,3],
};
const recipe=id=>recipes[collection(id)?.def.key||id.replace(/^monsoon_/,'')];
export const hasSweet=id=>id==='tampoi_kueh'||id==='tualang_honey_cake'||collection(id)?.role==='kueh';
function crumbs(m,h,r,c,n){
  for(let j=0;j<n;j++){
    const a=j*2.399,w=r*Math.sqrt((j+.5)/n);
    m.ellipsoid(w*Math.sin(a),h,w*Math.cos(a),.011,.012,.023,c,6,4);
  }
}
function form(m,id,line,def) {
  const [kind,c,f,t,count]=def;
  if(kind==='layer'||kind==='pillow'){
    const n=count||3,h=.266/n,w=kind==='pillow'?.291:.324;
    for(let i=0;i<n;i++){
      const col=i%2===0?c:f;
      m.block(0,(i+.5)*h,0,w,h+.003,w*1.034,col,Math.min(h*.279,.023));
    }
    if(id.includes('honey')||id.includes('mango')){
      for(let i=0;i<3;i++)m.group(-.091+.087*i,.293,0,.13,()=>{
        m.block(0,0,0,.078,.062,.229,i%2?t:mango,.024);
      });
    }else if(n<=3)crumbs(m,.271,.119,t,15);
    else m.group(0,.268,0,0,()=>imprint(m,{...line,c:t,accent:f},0,0,0,.117),1,-1.571);
    return;
  }
  if(kind==='roll'||kind==='ribbon'){
    const n=kind==='ribbon'?6:2;
    for(let j=0;j<n;j++)m.group(0,.091+j*.069,(j%2-.5)*.148,.161*j,()=>{
      if(kind==='ribbon'){
        m.sweep([[-.198,0,0,.071,j%3===0?c:j%3===1?f:t],[-.053,.044,.02,.065],
          [.042,-.017,.049,.064],[.186,0,0,.069]],5);
      }else{
        m.rod(0,0,-.174,0,0,.174,.091,c,13);
        const p=[];
        for(let j=0;j<23;j++){
          const a=j*.479,r=.012+.003*j;
          p.push([Math.cos(a)*r,Math.sin(a)*r,.177,.011,f]);
        }
        m.sweep(p,5);
        m.rod(.009,.081,-.148,.009,.086,.163,.014,t,5);
      }
    },1,0,-.083*j);
    return;
  }
  if(kind==='well'||kind==='tart'||kind==='putu'||kind==='jelly'||kind==='shell'){
    const ring=kind==='tart'||kind==='putu'||kind==='shell';
    const height=kind==='jelly'?.246:kind==='well'?.131:.167;
    const n=kind==='shell'?9:14;
    m.frustum(0,.5*height,0,.189,.149,height,c,16);
    if(ring)for(let j=0;j<n;j++)m.group(0,0,0,j*tau/n,()=>{
      m.ellipsoid(0,height*.51,.154,.039,height*.529,.052,j%2?c:shade(c,.918),7,4);
    });
    m.frustum(0,height,0,.138,.107,.043,f,14);
    if(kind==='well'||kind==='putu')crumbs(m,height+.029,.106,kind==='putu'?pearl:f,24);
    else if(kind==='tart')for(const d of sides)for(let i=-1;i<=1;i++)
      m.group(0,height+.029,0,d*.733,()=>m.box(.055*i,0,0,.016,.017,.201,t));
    else bead(m,0,height+.038,0,.053,t);
    return;
  }
  if(kind==='press'||kind==='bun'||kind==='dumpling'){
    const bun=kind==='bun',d=kind==='dumpling';
    m.lathe([[.011,0,0,c],[.012,.137,.12,c],[.067,.191,.171,c],[.138,.18,.149,c],
      [.179,.143,.121,c],[bun?.237:.206,.086,.075,c],[bun?.252:.216,0,0,c]],14,true);
    if(d){
      for(let j=0;j<10;j++)m.group(0,0,0,tau*j/10,()=>{
        m.sweep([[0,.081,.137,.032,c],[.016,.162,.121,.044,shade(c,1.098)],
          [.058,.244,.036,.021,f],[.062,.262,.023,.008]],5);
      });
      leaf(m,0,.219,0,.86,.112,t,.571,.234);
    }else if(bun){
      crumbs(m,.245,.088,t,15);
      for(let i=-1;i<=1;i++)m.group(0,.184,i*.048,0,()=>m.box(.095,0,0,.082,.021,.019,f),1,0,-.389);
    }else {
      hoop(m,0,.189,0,.109,.011,f,14);
      m.group(0,.218,0,0,()=>imprint(m,{...line,c:f,accent:t},0,0,0,.094),1,-1.571);
    }
    return;
  }
  if(kind==='flower'||kind==='star'||kind==='wings'){
    const n=kind==='wings'?4:kind==='flower'?8:5;
    for(let j=0;j<n;j++)m.group(0,.083,0,(j+.5)*tau/n,()=>{
      if(kind==='star')m.sweep([[0,0,0,.123,c],[0,.028,.118,.064,c],[0,.014,.229,.008]],6);
      else m.ellipsoid(0,0,.104,.074,.079,.109,j%2?c:shade(c,1.156),9,5);
    });
    m.frustum(0,.108,0,.079,.062,.134,f,9);
    if(kind==='star')m.group(0,.174,0,0,()=>badge(m,0,0,0,.114,t,5),1,-1.571);
    else bead(m,0,.169,0,.046,t);
    return;
  }
  if(kind==='boat'){
    m.lathe([[0,0,0,jade],[.039,.159,.079,jade],[.134,.219,.125,pea,0,.032],
      [.143,.201,.117,c],[.142,.167,.089,f],[.153,0,0,f]],10,true);
    for(const d of sides){
      m.tri([d*.155,.056,0],[d*.274,.246,.036],[d*.109,.102,.09],jade);
    }
    m.ellipsoid(0,.154,0,.086,.025,.052,t,8,4);
    return;
  }
  if(kind==='fish'||kind==='animal'){
    m.ellipsoid(0,.1,0,.213,.101,.156,c,10,6);
    if(kind==='fish'){
      for(const d of sides) m.sweep([[-.134,.077,0,.053,c],[-.181,.08,.061*d,.041,f],[-.241,.061,.133*d,.019]],6);
      bead(m,.122,.181,.041,.021,teak);
      for(let i=-1;i<=1;i++)m.ellipsoid(.017+i*.047,.196,0,.012,.011,.072,t,6,4);
    }else{
      for(const d of sides){
        m.tri([.155*d,.167,0],[.101*d,.242,-.139],[.026*d,.184,-.051],f);
        bead(m,.067*d,.191,.059,.019,teak);
      }
      m.ellipsoid(0,.164,.091,.042,.036,.051,f,7,4);
      bead(m,0,.185,.107,.023,teak);
    }
    return;
  }
  if(kind==='parcel'){
    m.block(0,.115,0,.279,.226,.261,c,.037);
    for(let j=0;j<4;j++)m.group(0,.012,0,tau*j/4,()=>{
      m.tri([-.193,0,.163],[.155,0,.168],[.023,.282,.091],j%2?jade:pea);
      m.rod(0,0,.179,0,.208,.143,.008,f);
    });
    m.box(0,.242,0,.031,.012,.269,t);m.box(0,.237,0,.277,.014,.031,t);
    return;
  }
  m.ellipsoid(0,.129,0,.163,.151,.155,c,12,8);
  const cloud=kind==='cloud',pearls=kind==='pearls';
  const n=cloud?18:42;
  for(let j=0;j<n;j++){
    const a=2.399*j,y=j/(n-1)*1.551-.558,r=.147*Math.sqrt(1-y*y);
    const rad=cloud?.061:pearls?.039:.022;
    m.ellipsoid(r*Math.sin(a),.132+y*.144,r*Math.cos(a),rad,rad,rad,
      j%7===0?f:pearls&&j%3===0?c:t,6,4);
  }
}
export function sweet(m,id) {
  const def=recipe(id);
  const line=collection(id)||{motif:'comb',c:0xa2722c,accent:gold};
  plate(m,line.c,false);mat(m);
  const square=def[0]==='layer'||def[0]==='pillow'||def[0]==='parcel';
  const n=def[0]==='ribbon'?2:square?4:3;
  for(let i=0;i<n;i++){
    const a=.179+i*tau/n;
    const x=square?(i%2-.5)*.353:.27*Math.sin(a),z=square?(i<2?-.18:.18):.257*Math.cos(a);
    m.group(x,.176,z,square?.026*i-.036:i*.47-.34,()=>form(m,id,line,def),n===2?.947:.926);
  }
  if(def[0]==='ondeh'||def[0]==='pearls')m.group(0,.411,0,0,()=>form(m,id,line,def),.929);
  if(def[0]==='dumpling'||def[0]==='star')rosette(m,0,.176,0,.219,jade,4,.497,.247);
}
