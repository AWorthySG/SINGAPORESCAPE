import { plate, bowl, mat, lime, egg, chilli, dip, herbs, mound, prawnCurl, cucumber, bead, sides, shade, 
  border, soy, pea, mint, coffee, toast, orange, fish, mango, ink, gold, coconut, rice, sambal, prawn } from './table.js';

const pots={
  sea_lettuce_broth:[0x307e85,0xabc957],
  seafood_stew:[0x994524,0xda5125],
  kombu_fish_soup:[border,0xf8d7a3],
  fish_head_curry:[0x9d4232,0xf67929],
  moonfish_curry:[0x415aa0,0xffae32],
  rift_eel_claypot:[0x683852,0xa94922],
};
const roasts={
  calamansi_trout:[0x289976,0xe88157,0xf8c974],
  sambal_rabbitfish:[0x396b98,0x995132,0xf65931],
  ubin_grunter_rice:[0x39776d,0x754d3a,0xe8ab51],
  grilled_dorado:[border,0xcd8124,0xfee26e],
  sambal_sailfish:[0x376690,0x506696,0xbfc3ba],
  arowana_feast:[0x9d303b,0xe37622,0xffc02f],
};
export function isSoup(id){return id in pots;}

function squid(m,grilled){
  const c=grilled?0xcb6d47:0xc66067;
  m.sweep([[0,0,-.389,.021,c],[0,0,-.247,.143],[0,.013,-.113,.176],[0,0,.079,.151],[0,0,.15,.087]],12);
  for(let i=0;i<4;i++){
    const z=-.232+i*.081,y=.143+i*.008;
    m.sweep([[-.119,y*.621,z,.009,grilled?soy:coconut],[0,y,z,.016],[.119,y*.65,z,.007]],5);
  }
  for(const d of sides){
    m.ellipsoid(.099*d,0,-.236,.146,.038,.131,c,9,5);
    for(let i=0;i<4;i++)m.curve([[.046*d,.051*i-.062,.101,.038,c],[.053*d*i,.017,.219,.032],
      [(.079+.06*i)*d,.026*i,.28+i*.036,.02],[.088*d*i,.037*i,.326+i*.025,.005]],6);
  }
}
function shell(m,c=0x392945) {
  m.ellipsoid(0,0,0,.114,.035,.139,c,9,5);
  m.ellipsoid(0,.026,0,.081,.032,.088,orange,9,5);
  m.group(0,.092,-.07,0,()=>m.ellipsoid(0,0,0,.107,.021,.125,shade(c,1.231),9,4),1,-.978);
}
function crab(m,n=4) {
  m.ellipsoid(0,0,0,.23,.139,.168,orange,14,7);
  m.ellipsoid(0,-.077,0,.202,.073,.16,fish,12,5);
  for(const d of sides) {
    for(let i=0;i<n;i++){
      const x=.364+.042*Math.sin(i),z=-.264+i*.102;
      m.sweep([[.119*d,0,z*.434,.04,sambal],[x*d,.025,z,.039,orange],[(x+.036)*d,-.117,z-.03,.013]],7);
    }
    m.sweep([[.148*d,0,.035,.065,orange],[.287*d,-.02,.124,.052],[.279*d,.081,.251,.077,sambal]],7);
    m.ellipsoid(.277*d,.082,.273,.103,.096,.092,orange,9,5);
    for(const k of sides)m.sweep([[.274*d,.088+.042*k,.278,.054,sambal],[.229*d,.105+.061*k,.341,.035],[.158*d,.119+.043*k,.379,.004]],7);
    for(let i=0;i<4;i++)bead(m,(.068+i*.026)*d,.134-i*.009,.042*Math.sin(i*3.42),.019,fish);
  }
}
function fillet(m,c,x,z,y,angle,skin=0xf3aa91) {
  m.group(x,y,z,angle,()=>{
    m.block(0,0,0,.187,.117,.317,c,.04);
    m.block(0,.055,0,.19,.028,.305,skin,.013);
    for(let j=-1;j<=1;j++)m.rod(-.065,.071,j*.076-.02,.064,.071,j*.076+.032,.009,shade(c,1.375),5);
  },1,0,-.244);
}

function fishSoup(m,id) {
  const [trim,liquid]=pots[id];
  const clay=id==='rift_eel_claypot'||id==='fish_head_curry';
  bowl(m,trim,liquid,clay);
  for(let i=0;i<18;i++){
    const a=i*2.3999,r=.44-.064*(i%3);
    const x=r*Math.cos(a),z=r*Math.sin(a);
    m.group(x,.432,z,a,()=>{
      if(i%4===0)m.block(0,.012,0,.125,.065,.086,i%3?orange:fish,.027);
      else if(i%4===1)m.ellipsoid(0,.004,0,.078,.023,.053,pea,7,4);
      else bead(m,0,0,0,.032,i%2?mint:gold);
    });
  }
  switch(id){
    case 'sea_lettuce_broth':
      for(let i=0;i<5;i++) {
        const a=i*2.3999;
        herbs(m,Math.cos(a)*.261,.442,Math.sin(a)*.261,i%2?0x3e8845:0x56a76e);
      }
      egg(m,0,.456,0);
      break;
    case 'seafood_stew':
      for(const d of sides){
        prawnCurl(m,d*.211,.517,.183,d*.741);
        m.group(d*.169,.464,-.211,d*.965,()=>shell(m));
      }
      m.group(0,.553,0,-.148,()=>crab(m,2),.424);
      break;
    case 'kombu_fish_soup':
      for(const d of sides){
        fillet(m,coconut,.176*d,.057*d,.479,.166*d,0x6c8581);
        for(let j=0;j<3;j++)m.group((j*.092+.058)*d,.476,-.246*d,j*.371,()=>{
          m.sweep([[-.099,.029,0,.036,0x205745],[0,-.017,.042,.037],[.077,.036,.073,.029]],6);
        });
      }
      herbs(m,0,.54,0);
      break;
    case 'fish_head_curry':
      m.group(-.061,.491,.035,-.197,()=>{
        m.ellipsoid(0,0,0,.234,.219,.304,0xe97f56,14,8);
        m.ellipsoid(0,-.011,.214,.142,.067,.119,fish,9,5);
        for(const d of sides){
          m.ellipsoid(.148*d,.102,.132,.071,.067,.058,coconut,9,5);
          bead(m,.158*d,.124,.155,.044,coffee);
        }
        m.tri([0,.169,-.023],[.034,.313,-.217],[0,.066,-.273],sambal);
      });
      chilli(m,.35,.468,.04,-1.563);
      herbs(m,-.287,.473,-.107);
      break;
    case 'moonfish_curry':
      for(const d of sides)fillet(m,fish,d*.157,-.008,.492,-.584,0xb7cdfe);
      m.ellipsoid(.175,.577,-.109,.071,.02,.066,coconut,13,4);
      lime(m,-.211,.496,-.234);
      chilli(m,-.03,.61,.05);
      break;
    case 'rift_eel_claypot':
      for(let i=0;i<8;i++){
        const a=i*.785;
        m.group(Math.cos(a)*.266,.488,Math.sin(a)*.266,-a,()=>{
          m.frustum(0,0,0,.105,.101,.125,0x59324d,11);
          m.frustum(0,.061,0,.084,.087,.016,prawn,11);
          bead(m,0,.074,0,.032,toast);
        });
      }
      herbs(m,0,.537,0);
      chilli(m,0,.576,.08,.257);
      break;
  }
}

function barbecue(m,id){
  const [rim,skin,c]=roasts[id],sail=id==='sambal_sailfish';
  plate(m,rim,false);mat(m);
  const grunter=id==='ubin_grunter_rice';
  if(grunter)mound(m,.005,.171,-.013,rice,.386,.161);
  const level=grunter?.419:.262;
  m.group(0,level,-.047,-.412,()=>{
    m.sweep([[-.454,0,0,.044,skin],[-.342,.006,0,.127],[-.204,.013,0,.173,c],[.143,.017,0,.159],[.323,.003,0,.047,skin]],13);
    for(const d of sides)m.sweep([[.264,0,0,.037,skin],[.419,0,.071*d,.068,c],[.511,0,.162*d,.004,skin]],7);
    for(let i=-2;i<=2;i++){
      const h=.177-i*i*.011;
      m.sweep([[.073*i-.099,h*.824,.109,.014,soy],[.073*i-.04,h+.026,0,.018],[.073*i+.021,h*.796,-.12,.01]],6);
    }
    if(sail){
      m.tri([.122,.056,-.12],[-.152,.146,-.247],[-.185,.033,-.078],0x49537f);
      m.rod(-.391,.023,0,-.617,.019,-.028,.014,skin,5);
    }
    if(id.startsWith('sambal'))for(let i=0;i<19;i++)bead(m,-.127+.019*i,.172+.014*Math.cos(i),.036*Math.sin(i*2.3999),.035,i%3?sambal:orange);
    if(id==='arowana_feast')for(let i=-3;i<=3;i++)bead(m,.062*i,.114,.101,.024,gold);
    m.ellipsoid(-.332,.102,.062,.038,.027,.037,rice,9,4);
    bead(m,-.332,.12,.071,.026,coffee);
  });
  if(id==='arowana_feast'){
    for(const d of sides)prawnCurl(m,.254*d,.235,-.266*d,d*1.607);
    herbs(m,0,level+.216,.036);
  }else{
    lime(m,.233,.213,-.332,.116);
    if(id==='calamansi_trout')lime(m,-.217,.294,.279,.124);
    else cucumber(m,-.387,.163,2);
    if(sail||id==='sambal_rabbitfish')chilli(m,.125,.236,.332,.046);
    else herbs(m,.042,level+.201,-.037);
  }
}
export function seafood(m,id) {
  if(id in pots)return fishSoup(m,id);
  if(id in roasts)return barbecue(m,id);
  plate(m,id==='chilli_flower_crab'?0xea692f:0x358674);
  switch(id){
    case 'chilli_flower_crab':
      m.frustum(0,.165,0,.461,.497,.045,sambal,24);
      m.group(0,.304,-.025,-.426,()=>crab(m),1.074);
      chilli(m,.095,.457,0);
      herbs(m,-.056,.442,.017);
      break;
    case 'seafood_platter':
      m.group(-.11,.261,-.158,-.379,()=>crab(m),.712);
      for(const d of sides){
        m.group(-.389*d,.178,.056,d*.644,()=>shell(m),.81);
        prawnCurl(m,.137*d,.226,.256,d*.856);
      }
      lime(m,.274,.212,-.249);
      break;
    case 'changi_purslane_squid':case 'grilled_bigfin_reef_squid':{
      const grilled=id==='grilled_bigfin_reef_squid';
      mat(m);
      m.group(.087,.342,-.014,grilled?.614:-.517,()=>squid(m,grilled),.946);
      if(!grilled)for(let i=0;i<4;i++)herbs(m,.21*i-.297,.238,.233+.088*Math.cos(i*2.4));
      else dip(m,-.269,.265,sambal);
      lime(m,.298,.254,-.246);
      break;
    }
    case 'tuna_sashimi':case 'empyrean_voidfin_fillets':{
      const deluxe=id!=='tuna_sashimi';
      mat(m);
      for(let i=0;i<5;i++)fillet(m,deluxe?0x826fc5:0xe44849,-.296+.147*i,-.127+.05*i,.261,-.281,deluxe?0xb3afff:prawn);
      if(deluxe)for(let i=-2;i<=2;i++)bead(m,.147*i,.342,.053*i,.024,gold);
      herbs(m,.133,.213,-.363);
      dip(m,.04,.391,soy);
      lime(m,-.307,.216,.217);
      break;
    }
  }
}
