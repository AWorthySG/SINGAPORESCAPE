import { plate, border, blue, porcelain, red, coffee, toast, coconut, mint, pea, sambal, 
  gold, pearl, bead, shade, sides, tau, lime, herbs, badge } from './table.js';

// Pottery, brew, milk or foam, garnish, form
const brews={
  kopi_o_kosong:[0x255b53,0x341b19,0,'plain','kopi'],
  kopi_o:[border,0x43201d,0,'sugar','kopi'],
  kopi:[pea,0x995131,0xe6b176,'roast','kopi'],
  kopi_gula_melaka:[0xaa5734,0x64311d,0xffd98b,'palm','kopi'],
  soya_kopi:[0x779c50,0xb67844,0xffedcc,'soya','glass'],
  pandan_kopi:[0x12665c,0x643421,0x90cc6e,'pandan','glass'],
  kopi_cacao:[0x864245,0x512324,0xad6d42,'cacao','kopi'],
  rambutan_roselle_tea:[red,0xd72e45,0xf7a677,'rambutan','tea'],
  mangosteen_pea_tea:[0x6e4784,0x6c469a,0xa694cd,'mangosteen','tea'],
  nutmeg_kopi:[0x85422d,0x70391c,0xf4b875,'nutmeg','kopi'],
  kopi_halia:[0xd4803a,0xa04f27,0xefa449,'ginger','kopi'],
  vanilla_kopi:[0xad7a3e,0x874024,0xffedca,'vanilla','glass'],
  cloud_kopi:[0x467ca0,0x3d7f9b,porcelain,'cloud','glass'],
  sunrise_kopi:[0xd84b29,0x993323,0xffb221,'sun','kopi'],
  teh_tarik:[0xa66634,0xc67538,0xffce88,'bubbles','glass'],
};
export function hasBrew(id){return !!brews[id];}

export function glass(m,trim,tea,foam,wide=false) {
  const h=wide?.72:.92,w=wide?.332:.282;
  m.frustum(0,.072,0,w*.8,w*.787,.132,0xb2d9d5,15);
  m.frustum(0,h*.51,0,w*.733,w,h*.883,tea,15);
  for(let i=0;i<10;i++){
    const a=tau*i/10,x=Math.sin(a),z=Math.cos(a);
    m.rod(x*w*.783,.116,z*w*.783,x*w*.986,h*.888,z*w*.986,.011,i%3?shade(tea,1.186):0xffefd0,5);
  }
  m.frustum(0,h*.82,0,w*.963,w*.99,h*.178,foam||tea,16);
  m.frustum(0,h*.944,0,w*1.058,w*1.047,.067,porcelain,18);
  m.frustum(0,h*.981,0,w*.986,w*.982,.034,foam||tea,18);
  m.frustum(0,h*.418,0,w*.879,w*.889,.069,trim,16);
  m.rod(-.281,h*.207,0,-.481,h*.207,0,.043,0xb0dcd6,8);
  m.rod(-.481,h*.207,0,-.491,h*.713,0,.047,0xc5ece0,8);
  m.rod(-.491,h*.713,0,-.279,h*.731,0,.043,porcelain,8);
  for(const d of sides)badge(m,0,h*.414,d*w*.887,.072,gold,5);
}
function china(m,trim,tea,foam) {
  m.lathe([[0,0,0,trim],[.027,.235,.235],[.073,.236,.236,porcelain],[.109,.295,.295],
    [.209,.337,.337],[.451,.371,.371,trim],[.488,.38,.38,porcelain],[.538,.383,.383,trim],
    [.548,.366,.366,porcelain],[.541,.337,.337],[.49,.326,.326],[.48,0,0]],24,true);
  m.frustum(0,.501,0,.329,.332,.028,tea,24);
  m.curve([[-.344,.426,0,.046,trim],[-.538,.447,0,.048],[-.567,.293,0,.048],
    [-.476,.192,0,.047],[-.309,.144,0,.041]],8);
  for(let j=0;j<4;j++){
    m.group(0,0,0,j*1.571,()=>{
      m.group(0,.301,.352,0,()=>{
        for(let i=0;i<5;i++){
          const a=tau*i/5;
          m.ellipsoid(.069*Math.sin(a),.064*Math.cos(a),-.006,.041,.043,.014,i%2?red:trim,7,4);
        }
        bead(m,0,0,.009,.037,gold);
        for(const d of sides)m.sweep([[.087*d,-.029,-.012,.008,pea],[.135*d,-.076,-.025,.032],[.171*d,.009,-.039,.002]],5);
      },1,-.121);
    });
  }
  if(foam) {
    const pts=[];
    for(let i=0;i<23;i++){
      const f=(i+1)/24,a=f*12;
      pts.push([.27*f*Math.cos(a),.518,.27*f*Math.sin(a),.039-.021*f,foam]);
    }
    m.sweep(pts,6);
  }else m.ellipsoid(.142,.521,-.091,.097,.003,.028,0xb67943,8,4);
}

function fruit(m,berry){
  const c=berry?0xeb3b4c:0x56254a;
  m.ellipsoid(0,0,0,.116,.115,.115,c,11,7);
  if(berry)for(let i=0;i<27;i++){
    const u=(i/27-.5)*2,phi=i*2.3999,w=Math.sqrt(1-u*u);
    const x=Math.cos(phi)*w,z=Math.sin(phi)*w;
    m.sweep([[x*.103,u*.103,z*.103,.017,c],[x*.137,u*.143,z*.137,.012,sambal],[x*.174-.02,u*.159,z*.149,.003,toast]],5);
  }
  else herbs(m,0,.086,0,pea);
}
export function drink(m,id){
  const [trim,tea,foam,extra,form]=brews[id];
  const tall=form==='glass';
  plate(m,trim,false);
  m.group(0,.121,-.037,-.12,()=>{
    if(tall||form==='tea')glass(m,trim,tea,foam,form==='tea');
    else china(m,trim,tea,foam);
    if(extra==='bubbles'||extra==='cloud')for(let i=0;i<23;i++) {
      const a=i*2.4,r=.217*Math.sqrt(i/23);
      const h=extra==='cloud'?.142:.045;
      m.ellipsoid(r*Math.sin(a),.923+h*(1-r/.22),r*Math.cos(a),h*.797+.021,h*.756,h*.881+.014,i%2?foam:porcelain,8,5);
    }
    if(extra==='sun'||extra==='cloud'){
      badge(m,0,tall?1.144:.69,.093,.126,gold,9);
      m.ellipsoid(0,tall?1.144:.69,.109,.074,.074,.04,0xff8129,10,5);
      m.rod(0,.507,0,0,tall?1.12:.69,.045,.008,toast,5);
    }
    if(extra==='rambutan'||extra==='mangosteen'){
      fruitAt(m,extra==='rambutan',.11,.723,-.104);
      herbs(m,-.086,.722,.087);
    }
    if(extra==='vanilla'||extra==='pandan'||extra==='nutmeg'){
      for(const d of sides)m.sweep([[.108,.487,0,.021,extra==='pandan'?pea:coffee],[.21+d*.064,.817,.042,.03],
        [.247+d*.11,tall?1.161:.876,.144,.008,extra==='pandan'?mint:coffee]],7);
      if(extra==='vanilla')for(let i=0;i<5;i++)bead(m,Math.sin(i*1.257)*.07,.947,Math.cos(i*1.257)*.07,.057,pearl);
    }
    if(extra==='ginger')m.rod(.068,.516,0,.232,.863,0,.039,toast,8);
    if(extra==='cacao')for(let i=0;i<7;i++)bead(m,.091*Math.cos(i*2.11),.538,.166*Math.sin(i*2.31),.029,coffee);
  });
  if(extra==='plain')return;
  if(extra==='rambutan'||extra==='mangosteen')fruitAt(m,extra==='rambutan',.304,.296,.379);
  else if(extra==='ginger'||extra==='sun')lime(m,.32,.222,.331,.115);
  else if(extra==='pandan')herbs(m,.271,.209,.404);
  else if(['palm','sugar','cacao'].includes(extra)){
    for(let i=0;i<2;i++)m.group(.243+i*.125,.223,.416-.081*i,i*.34,()=>{
      m.block(0,0,0,.121,.123,.121,extra==='sugar'?coconut:extra==='palm'?toast:coffee,.027);
    });
  }else for(let i=0;i<3;i++)m.group(.182+.103*i,.212,.434-.073*i,-.664+i*.123,()=>{
    m.ellipsoid(0,0,0,.05,.039,.079,extra==='soya'?riceTone:coffee,8,5);
    m.rod(0,.038,-.046,0,.038,.048,.005,toast,4);
  });
  m.ellipsoid(-.272,.203,.4,.097,.016,.064,0xa4b5c7,9,5);
  m.rod(-.219,.202,.418,.262,.257,.611,.018,0xd7e6f0,7);
}
const riceTone=0xe4c47c;
function fruitAt(m,berry,x,y,z){m.group(x,y,z,0,()=>fruit(m,berry));}
