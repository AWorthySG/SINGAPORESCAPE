import {shade,seedOf,tau,bead,leaf,rosette,stroke,jade,pine,pearl,lime,teak,wood,jute,red,gold} from './materials.js';

// Orchard fruits are modelled around their own stem. Clusters, a split
// mangosteen, and the cut face of a lime can all be seen on the same turntable.
const berries={
  grapes:[0x783782,17,.108],sea_grape:[0x87b847,32,.068],coffee_cherries:[0xc6322e,12,.111],
  liberica_berries:[0x9d1843,9,.126],mistberries:[0x7088f0,16,.097],lantern_fig_cluster:[0xcc4e29,7,.147],
  glow_currant:[0xffb628,21,.072],stormberry:[0x4a387f,17,.096],tampoi_fruit:[0xc47641,6,.158],
  forest_langsat:[0xe2bc67,10,.123],ivory_rambai:[0xffe3a6,13,.106],star_gooseberry:[0xecde6b,9,.124],
  wild_longan:[0xae713a,11,.12],coral_kumquat:[0xfa771d,6,.151],
};
const single={
  golden_kedondong:[0xcfb83b,.231,.337],pearl_kedondong:[0xb0d081,.241,.312],
  lantern_plum:[0xd73a51,.264,.28],bilimbi_fruit:[0x78ac43,.117,.31],
  finger_lime:[0x46792f,.106,.299],
  pink_guava:[0xaacc4b,.241,.29],sand_pear:[0xd99d41,.249,.267],
  river_apple:[0xce3731,.241,.254],
  crimson_nutmeg_apple:[0xea3247,.305,.286],persimmon:[0xfa6b12,.283,.219],
  sunburst_nectarine:[0xff9342,.276,.28],peach_of_immortality:[0xff9d8d,.301,.311],
  monsoon_peach:[0xff7f64,.284,.29],eclipse_fig:[0x674383,.211,.298],
  ripe_chiku:[0xa46b33,.23,.267],sweet_jambu:[0xea3b5b,.249,.29],
  eclipse_tamarillo:[0x672e4c,.197,.317],wild_mangga:[0x77a830,.239,.313],
  harum_manis_mango:[0xffad0c,.227,.357],coconut:[0x865233,.304,.306],
  moon_pomelo:[0xddd271,.31,.317],surplus_pomelo:[0xb7c341,.298,.338],
  sailor_lime:[0x83b92c,.187,.194],calamansi:[0x588f31,.173,.168],
  cape_gooseberry:[0xff7814,.225,.223],sunfruit:[0xfe8016,.297,.307],
  wild_soursop:[0x609a3a,.271,.369],wild_cempedak:[0xb6972d,.271,.381],
  honey_pineapple:[0xda8c23,.234,.292],pandan_jackfruit:[0x8f9730,.277,.39],
  scarlet_salak:[0xa64327,.216,.266],flame_dragonfruit:[0xe52a59,.249,.303],
  cacao_pod:[0x9c3a24,.189,.349],comet_cacao:[0xc35023,.206,.39],
  lantern_melon:[0xfeba30,.319,.264],moon_melon:[0xa4c58e,.305,.288],
  snow_pumpkin:[0xe9d9a6,.312,.237],prism_pumpkin:[0xd58051,.324,.253],
  pumpkin:[0xee7218,.331,.242],crystal_gourd:[0x8ccaa6,.198,.347],
};
function stem(m,y,c=jade) {
  m.curve([[0,y-.049,0,.028,teak],[.012,y+.049,0,.022,wood],[.063,y+.119,0,.016,teak]],6);
  leaf(m,.018,y+.069,0,-1.307,.294,c,.18,.309);
  leaf(m,.029,y+.079,0,1.249,.203,shade(c,1.391),.323,.298);
}
function cluster(m,id) {
  const [c,n,r]=berries[id];
  const pea=id==='sea_grape',legs=/grapes|currant|storm|sea_grape/.test(id);
  const s=seedOf(id);
  const h=legs?.818:.723;
  const col=shade(c,.762);
  stroke(m,[[0,.146,0],[.041,h*.55,.008],[.012,h,0]],.022,pine);
  for(let i=0;i<n;i++){
    const p=i/n,a=i*2.399+s;
    const y=.129+(h-.269)*p;
    const w=(legs?.038+.175*Math.sqrt(p):.174+.049*Math.sin(Math.PI*p));
    const x=w*Math.sin(a),z=w*Math.cos(a);
    const b=shade(c,.81+.081*((s+i*7)%6));
    m.rod(.014,Math.min(h,y+.161),0,x,y,z,.012,pea?lime:jade,5);
    m.group(x,y,z,a,()=>{
      const rx=r*(.911+.064*((s+i)%4));
      if(id==='star_gooseberry'){
        for(let j=0;j<6;j++)m.group(0,0,0,j*tau/6,
          ()=>m.ellipsoid(0,0,.41*rx,.439*rx,.923*rx,.566*rx,b,6,4));
      }else if(id==='lantern_fig_cluster'){
        m.lathe([[-rx,0,0,col],[-.7*rx,.8*rx,.79*rx,b],[.1*rx,rx,rx,b],
          [1.2*rx,.31*rx,.3*rx,gold],[1.31*rx,0,0,col]],8,true);
      }else m.ellipsoid(0,0,0,rx,rx*(id==='liberica_berries'?1.24:1),rx,b,8,5);
      bead(m,0,-.21*rx,.97*rx,rx*.141,col);
      if(!pea)bead(m,-.283*rx,.419*rx,.796*rx,rx*.131,shade(c,1.618));
    },1,.31);
  }
  stem(m,h-.027,pea?lime:jade);
}

function youngFruit(m,id){
  const rambutan=id==='rambutan',lychee=id==='aurora_lychee',mango=!rambutan&&!lychee;
  const skin=rambutan?0xd12930:lychee?0xe75162:id==='mangosteen'?0x592041:0x8d2347;
  for(let i=0;i<(mango?2:3);i++){
    m.group(i===0?-.165:i===1?.184:.033,i===2?.486:.24,i===0?-.132:i===1?.087:-.066,-.23+.293*i,()=>{
      if(i===1&&mango){
        m.lathe([[-.22,0,0,skin],[-.174,.152,.143,skin],[-.086,.218,.21,skin],
          [.01,.224,.222,0xb52151],[.028,.171,.171,0xff6886],[0,.142,.141,0x96284c],
          [-.017,0,0,skin]],14,true);
        for(let j=0;j<6;j++)m.group(0,0,0,tau*j/6,()=>{
          m.ellipsoid(0,.041,.061,.06,.111,.097,j===0?0xffe8bc:pearl,9,6);
        });
      }else{
        m.ellipsoid(0,0,0,.207,.216,.203,skin,14,8);
        if(mango){
          rosette(m,0,.171,0,.263,0x74983c,5,-.08,.368);
          m.rod(0,.205,0,.048,.308,.025,.029,0x70772c,6);
          for(let j=0;j<5;j++)m.group(0,-.205,0,tau*j/5,()=>{
            m.ellipsoid(0,0,.042,.029,.014,.052,0xc67937,6,4);
          });
        }else for(let j=0;j<97;j++){
          const pitch=Math.asin(2*(j+.5)/97-1);
          m.group(0,0,0,j*2.399,()=>{
            if(rambutan){
              m.sweep([[0,0,.189,.012,0xa21438],[.006,.008,.242,.009,0xf95e32],
                [.025,.032,.281,.005,j%3?0xfaa52f:lime],[.038,.051,.264,0]],4);
            }else bead(m,0,0,.199,.027,shade(skin,.753+.128*(j%5)));
          },1,pitch);
        }
      }
    },mango?1:.832,i===1?.931:.101,(i-.387)*.473);
  }
  if(!mango)stem(m,.646);
}
function citrus(m,r,skin,pulp,n) {
  m.ellipsoid(0,0,-.01,r,r,.113,skin,18,8);
  m.ellipsoid(0,0,.045,r*.934,r*.934,.085,0xfff2ca,18,8);
  for(let j=0;j<n;j++){
    m.group(0,0,.11,tau,()=>{
      const dx=r*Math.sin(2.963/n)*.787;
      m.tri([0,.081*r,.022],[dx,.803*r,-.018],[-dx,.803*r,-.018],pulp);
      m.ellipsoid(0,.57*r,.002,dx*.569,.248*r,.014,shade(pulp,1.135),7,4);
    },1,0,j*tau/n);
  }
}
function oval(m,id) {
  const [hue,w,h]=single[id];
  const size=/finger|bilimbi/.test(id)?3:/calamansi|sailor_lime|scarlet_salak/.test(id)?2:1;
  for(let i=0;i<size;i++)m.group((i-(size-1)/2)*w*1.661,h+.052,(i%2)*.148-.069,i*.497,()=>{
    const c=shade(hue,1-i*.061);
    if(/melon|pumpkin|cacao/.test(id)){
      const n=id==='moon_melon'?13:id==='cacao_pod'?9:10,rough=/cacao|pumpkin/.test(id);
      for(let j=0;j<n;j++)m.group(0,0,0,j*tau/n,()=>{
        const t=id==='prism_pumpkin'?[0xfdbd37,0xe26b49,0xb04486,0x8769c3,0x36bfba][j%5]:shade(c,.893+.048*(j%4));
        m.ellipsoid(0,0,w*.54,w*(rough?.276:.242),h,w*.526,t,10,8);
        if(!rough)m.curve([[0,h*.85,w*.237,.019,shade(t,.667)],[0,h*.61,w*.86,.012],
          [0,0,w*1.064,.014],[0,-h*.61,w*.861,.013],[0,-h*.859,w*.258,.017]],5);
      });
      m.curve([[0,h*.72,0,.065,pine],[.015,h+.078,0,.045,jade],[.095,h+.141,.012,.027,pine]]);
      leaf(m,.009,h+.048,.026,-.917,.296,0x639941,.019,.336);
    }else if(id==='crystal_gourd'){
      m.lathe([[-h,0,0,jade],[-h*.79,w*.816,w*.815,c],[-.072,w,w,c],[.116,w*.381,w*.391,c],
        [.21,w*.624,w*.614,shade(c,1.12)],[.305,w*.266,w*.251,c],[h,0,0,pine]],12,true);
      stem(m,h);
    }else{
      const mango=/mango|mangga/.test(id),jambu=id==='sweet_jambu';
      const top=/fig|salak|guava|soursop|pear/.test(id)||jambu;
      const deep=shade(c,.758);
      m.lathe([[-h,0,0,deep],[-h*.867,w*(jambu?.976:.544),w*.521,c,0,0,mango?-.071:0],
        [-h*.378,w,w*.959,c],[-h*.011,w*(jambu?.717:1.016),w*(jambu?.771:1.002),shade(c,1.056)],
        [h*.522,w*(top?.637:.907),w*(top?.633:.888),shade(c,1.109),0,0,mango?.066:0],
        [h*.881,w*(top?.217:.584),w*(top?.236:.581),c,0,0,mango?.068:0],
        [h,0,0,deep,0,0,mango?.063:0]],15,true);
      if(/soursop|cempedak|jackfruit|pineapple|salak|dragonfruit/.test(id)){
        const dragon=/dragonfruit/.test(id),pineapple=id==='honey_pineapple',soursop=id==='wild_soursop';
        const n=dragon?26:pineapple?94:soursop?85:151;
        for(let j=0;j<n;j++){
          const u=2*(j+.5)/n-1;
          const rad=w*(top&&u>0?1-.751*u:Math.max(.181,1-.834*Math.pow(Math.abs(u),3.49)));
          m.group(0,u*h*.91,0,j*2.399,()=>{
            if(dragon){
              m.sweep([[0,0,rad-.034,.056,red],[0,.056,rad+.024,.037,0xfe4677],
                [0,.111,rad+.062,.022,lime],[0,.174,rad+.057,0]],5);
            }else if(soursop){
              m.sweep([[0,0,rad-.047,.028,pine],[0,.006,rad+.021,.013,c],[.026,.032,rad+.056,0]],5);
            }else{
              const d=pineapple?.049:.034;
              m.ellipsoid(0,0,rad-d*.27,d,d*(top?1.328:1),d*.797,shade(c,.728+.126*(j%5)),pineapple?5:6,4);
              if(pineapple)bead(m,0,0,rad+.026,.012,teak);
            }
          });
        }
        if(pineapple)for(let j=0;j<3;j++)rosette(m,0,h*.76+j*.077,0,.269-.034*j,
          j===0?jade:j===1?0x79a630:lime,8-j,1.027+.199*j,.192);
        else if(id!=='scarlet_salak')stem(m,h);
      }else if(id==='cape_gooseberry'){
        for(let j=0;j<7;j++)m.group(0,0,0,j*tau/7,()=>{
          m.tri([-.096,.17,.194],[.086,.178,.184],[0,.43,.297],jute);
          m.tri([.093,.17,.184],[-.096,.17,.194],[0,-.192,.132],0xe6a64e);
        });
      }else if(id==='persimmon'){
        rosette(m,0,h*.912,0,.239,pine,4,.011,.387);
        m.frustum(0,h+.031,0,.046,.026,.109,teak,6);
      }else if(id==='coconut'){
        for(let j=0;j<3;j++)m.group(0,.279,0,tau*j/3,()=>bead(m,0,0,.083,.037,teak));
        for(let j=0;j<29;j++)m.group(0,0,0,tau*j/29,
          ()=>stroke(m,[[0,.231,.167],[0,.113,.295],[0,-.032,.311],[0,-.122,.296],[0,-.242,.18]],.007,j%3?wood:teak,4));
      }else {
        stem(m,h);
        if(/peach|nectarine/.test(id)){
          stroke(m,[[0,h*.963,.054],[.019,h*.713,w*.766],[.038,h*.315,w*.976],
            [.037,0,w*1.014],[.01,-.38*h,w*.961],[0,-.791*h,w*.627]],.008,0xe6535b,5);
          m.ellipsoid(-.12,.059,w*.879,.083,.058,.016,0xffad91,8,4);
        }
        if(/sunfruit/.test(id))for(let j=0;j<10;j++)m.group(0,0,0,j*tau/10,()=>{
          leaf(m,0,-.143,.21,0,.226,gold,1.26,.317);
        });
      }
    }
  },1,0,(i-(size-1)/2)*-.314-.12);
  if(/lime|calamansi|pomelo|pink_guava/.test(id)){
    const pulp=id==='pink_guava'||id==='surplus_pomelo'?0xfa7873:id==='calamansi'?0xffaf19:0xbdcc40;
    m.group(.142,.137,.197,.162,()=>citrus(m,w*.831,hue,pulp,id==='pink_guava'?5:9),1,-.637);
  }
}
export function fromOrchard(m,id) {
  if(berries[id])return cluster(m,id);
  if(single[id])return oval(m,id);
  return youngFruit(m,id);
}
export function orchardFruit(id){
  return Object.hasOwn(single,id)||Object.hasOwn(berries,id)||
    /^(rambutan|aurora_lychee|mangosteen|ember_mangosteen)$/.test(id);
}
