import { plate, dip, mat, border, mint, red, sambal, shade, sides, coconut, coffee, bead, pea, pearl, 
  gold, orange, toast, rice, mango, soy, herbs, mound, tau } from './table.js';
import { glass } from './coffee.js';

const layers={
  kueh_lapis:[0xf44f74,0xffe0ac,0x7ab245,0xfff0cc,0xff9243,0xffe8bb,0x62b7a3,0xdaa1d5,0xf55667],
  kueh_salat:[rice,0xc8d4bb,0x4ea256,0x75bd68],
  kueh_ubi_kayu:[0xd28130,0xffdb79,0xfdad30,0xd68c28],
  roselle_honey_cake:[0xbd6a2a,0xf7b34e,0x991e4d,0xffdfa0,0xf99844],
  pumpkin_kueh:[0xffa531,0xffc852,0xff9f21,0xf17621],
  violet_orh_kueh:[0x6e579a,0xae83c6,0xc9aedf,0x9d7bb9],
  sunrise_salat:[0xffdb62,0xf47845,0x8f4264,0x843682,0xe45862,0xffb92f],
};
const steamed=['kueh_tutu','ondeh_ondeh','pulut_kelapa','pulut_durian','sweet_potato_ang_ku','jade_ang_ku_kueh'];
const sets=['sugarcane_snack_set','pandan_soya_set','mint_chilli_burger_set'];
export function hasSnack(id){
  return id in layers||steamed.includes(id)||sets.includes(id)||id==='kaya_toast'||id==='roti_prata';
}
function bread(m,n=2) {
  for(let i=0;i<n;i++){
    m.group(0,.159*i,0,i*.209,()=>{
      m.block(0,.045,0,.355,.091,.541,0xa05221,.029);
      m.block(0,.086,0,.338,.037,.529,0xf3bf64,.016);
      m.block(0,.117,0,.349,.047,.514,0x8d9e39,.019);
      m.box(.014,.144,.003,.333,.016,.501,0xffe788);
      if(i===n-1){
        m.block(0,.185,0,.364,.083,.549,0xa05221,.027);
        m.block(0,.222,0,.343,.021,.532,toast,.009);
        for(let j=-2;j<=2;j++)m.group(0,.235,.084*j,.389,()=>m.box(0,0,0,.304,.007,.026,0xc57931));
        m.block(.018,.258,.061,.146,.052,.119,0xffea85,.024);
      }
    });
  }
}
function scattering(m,c,r,h,n=26) {
  for(let i=0;i<n;i++){
    const u=Math.sqrt((i+.5)/n),a=i*2.399963;
    m.group(r*u*Math.sin(a),h-.037*u,h*.014+r*u*Math.cos(a),a,()=>{
      m.block(0,0,0,.015,.019,.047,i%4?c:shade(c,.856),.006);
    });
  }
}

function steamCake(m,id){
  if(id==='pulut_kelapa'||id==='pulut_durian'){
    const durian=id==='pulut_durian';
    mound(m,0,0,0,durian?rice:0xc2d1a2,.206,.124);
    m.ellipsoid(0,.122,0,.182,.064,.153,durian?mango:0x996035,12,6);
    if(durian){
      for(const d of sides)m.ellipsoid(.062*d,.148,.017,.081,.068,.118,0xffde75,10,6);
    }else scattering(m,0xf5bc75,.129,.199);
    return;
  }
  if(id==='ondeh_ondeh'){
    m.ellipsoid(0,.108,0,.153,.149,.149,0x77b340,16,8);
    for(let i=0;i<49;i++){
      const u=(i+.5)/49,a=2.39996*i,r=Math.sqrt(1-u*u)*.148;
      m.group(Math.sin(a)*r,.113+.147*u,Math.cos(a)*r,a*1.618,()=>m.box(0,0,0,.023,.012,.048,coconut),1,a,a*.41);
    }
    return;
  }
  const tutu=id==='kueh_tutu';
  const c=tutu?coconut:id==='sweet_potato_ang_ku'?0xe64927:0x198e65;
  if(tutu){
    m.ellipsoid(0,.082,0,.165,.097,.165,c,12,6);
    for(let i=0;i<14;i++){
      m.group(0,.081,0,tau*i/14,()=>m.ellipsoid(0,.009,.103,.045,.062,.096,i%2?pearl:coconut,9,5));
    }
    m.ellipsoid(0,.161,0,.047,.021,.047,mango,9,5);
  }else{
    m.ellipsoid(0,.063,0,.189,.091,.148,c,16,7);
    m.ellipsoid(0,.019,0,.198,.052,.163,shade(c,.864),16,6);
    for(let i=0;i<9;i++) {
      const a=i*tau/9;
      m.ellipsoid(Math.sin(a)*.137,.087,Math.cos(a)*.105,.046,.047,.039,shade(c,1.131),7,4);
    }
    m.frustum(0,.141,0,.096,.071,.041,shade(c,.837),6);
    m.frustum(0,.162,0,.068,.058,.013,shade(c,1.187),6);
    m.box(0,.173,0,.019,.011,.071,c);
    m.box(0,.173,0,.063,.011,.018,c);
  }
}
function cake(m,id){
  const cols=layers[id],height=.259/cols.length;
  for(let i=0;i<cols.length;i++)m.block(0,(i+.5)*height,0,.328,height+.002,.357,cols[i],.011);
  if(id==='violet_orh_kueh'||id==='kueh_ubi_kayu')scattering(m,id==='violet_orh_kueh'?toast:0xb76021,.148,.287,17);
  if(id==='roselle_honey_cake')for(let i=0;i<5;i++)m.group(0,.277,0,tau*i/5,()=>m.ellipsoid(0,0,.03,.038,.018,.072,red,7,4));
  if(id==='pumpkin_kueh')m.group(0,.261,0,0,()=>{
    for(let i=0;i<9;i++)m.group(0,.04,0,tau*i/9,()=>m.ellipsoid(0,0,.041,.031,.046,.048,orange,7,4));
    m.frustum(0,.093,0,.013,.012,.042,pea,6);
  });
  if(id==='sunrise_salat')m.frustum(0,.267,0,.085,.068,.019,coconut,10);
}
function snackSet(m,id){
  const burger=id==='mint_chilli_burger_set',soya=id==='pandan_soya_set';
  const c=burger?red:soya?0x3b9b66:0xd3b74a;
  m.group(-.267,.142,-.147,.332,()=>{
    glass(m,c,burger?0xb8de73:soya?0xffebbc:0x95c349,soya?coconut:mint);
    m.rod(-.072,.889,0,-.198,1.267,0,.025,red,7);
    m.rod(-.198,1.267,0,-.266,1.266,0,.026,red,7);
    if(!soya)herbs(m,.041,.944,.046);
  },.789);
  if(burger){
    m.group(.159,.163,.162,0,()=>{
      m.frustum(0,.047,0,.221,.233,.096,toast,16);
      for(let i=0;i<9;i++)m.group(0,.106,0,tau*i/9,()=>m.ellipsoid(0,0,.198,.102,.024,.072,i%3?pea:mint,7,3));
      m.frustum(0,.172,0,.226,.228,.089,coffee,14);
      m.box(0,.218,0,.389,.024,.389,mango);
      m.frustum(0,.259,0,.194,.195,.063,sambal,14);
      m.ellipsoid(0,.323,0,.242,.119,.242,toast,15,8);
      scattering(m,pearl,.153,.445,13);
    });
  }else for(const d of sides)m.group(.18,.182,.102+d*.192,.123*d,()=>soya?cake(m,'kueh_salat'):steamCake(m,'kueh_tutu'),.9);
}

export function snack(m,id) {
  plate(m,id==='roti_prata'?red:sets.includes(id)?border:pea,false);
  if(id==='kaya_toast'){
    for(const d of sides)m.group(d*.189,.125,-.097,.087*d,()=>bread(m));
    dip(m,-.177,.353,0xffad39,.151);
    dip(m,.163,.346,soy,.151);
  }else if(id==='roti_prata'){
    for(let i=0;i<4;i++){
      m.group(-.104,.158+i*.062,-.081,.496*i,()=>{
        m.frustum(0,.027,0,.393,.351,.059,toast,16);
        m.frustum(0,.055,0,.341,.338,.01,rice,15);
        for(let j=0;j<9;j++)m.ellipsoid(Math.sin(j)*.258,.062,.24*Math.cos(j*2.703),.036,.006,.055,j%2?0xb96926:toast,6,3);
      });
    }
    dip(m,.275,.323,0xcc5427);
  }else if(sets.includes(id))snackSet(m,id);
  else{
    mat(m);
    if(id in layers)for(const x of sides)for(const z of sides){
      m.group(x*.183,.171,z*.188,x*z*.038,()=>cake(m,id));
    }else{
      for(let i=0;i<3;i++){
        const a=i*tau/3+.14;
        m.group(.244*Math.sin(a),.175,.237*Math.cos(a),a*.84,()=>steamCake(m,id));
      }
      if(id==='ondeh_ondeh')m.group(0,.352,0,0,()=>steamCake(m,id));
    }
  }
}
