// Monsoon bosses each carry a specific workshop ingredient. These pieces
// follow the descriptions on the loot cards, including the small details
// visible only when a player turns the drop over in the workshop.
import {bell} from '../winter/figures.js';
import {badge,bead,stroke,loop,hoop,leaf,blossom,rosette,sides,tau,shade,gold,brass,
  pearl,sky,jute,jade,pink,grape,red,ink,silver,slate,pine,wood,teak,glass} from './materials.js';
import {wheel} from './workshop.js';
import {imprint} from './imprints.js';
import {jewel,spike,ore} from './stone.js';
import {wing,quills} from './wilds.js';
import {coral,shell} from './shore.js';

const amber=0xf59636,copper=0xc86a38,mint=0x26b69a,violet=0x633897;
export function coil(m,c,d=0){
  for(let j=0;j<5;j++)m.group(.011*j-.022,.314,.043*j-.092,-d*.128,
    ()=>loop(m,0,0,0,.321,.306,.031,shade(c,.88+.054*j),17),1,0,.12*j);
  for(const f of sides)for(let i=0;i<3;i++)m.group(.327*f,.239+.042*i,0,0,()=>
    hoop(m,0,0,0,.114,.014,teak,9));
  m.curve([[.139,.034,.097,.031,c],[.361,.03,.106,.027],
    [.407,.16,.121,.024],[.557,.104,.176,.023]],6);
}
function prism(m){
  m.group(0,.37,0,0,()=>{
    for(let i=0;i<6;i++){
      const a=i*tau/6,b=(i+1)*tau/6;
      const u=[Math.sin(a)*.273,.035,Math.cos(a)*.272],v=[Math.sin(b)*.27,.035,Math.cos(b)*.272];
      const high=[sky,0xc17aea,0x80f0d7][i%3];
      m.tri([0,.423,0],u,v,high);
      m.tri([0,-.356,0],u,v,shade(high,.624));
      m.rod(...u,...v,.014,pearl);
    }
    for(let i=-1;i<=1;i++)m.rod(.107,.112,.091,.443,.114+i*.156,.095,.017,[0xff6d45,0xffdf61,mint][i+1]);
    badge(m,-.082,.114,.197,.112,pearl,6);
  },1,0,.217);
}
function crop(m){
  for(let i=0;i<8;i++){
    const x=.077*Math.sin(2.44*i),z=.067*Math.cos(2.44*i);
    m.group(x,.292,z,0,()=>{
      const h=.176+.096*(i%3);
      m.rod(0,-.265,0,0,h,0,.018,0xc99a32);
      for(let j=0;j<6;j++)m.group(.023*(j%2?1:-1),h+.041*j,0,0,()=>{
        m.ellipsoid(0,0,0,.031,.059,.041,(i+j)%2?amber:gold,7,4);
      },1,0,j%2?-.561:.537);
      if(i%3===1)leaf(m,0,.076,0,i,.348,0x9da749,1.073,.162);
    },1,Math.sin(i)*.321,Math.cos(i*2.466)*.41);
  }
  for(let j=0;j<3;j++)hoop(m,0,.219+.033*j,0,.11,.018,wood);
  bead(m,0,.253,.108,.043,teak);
}
function drum(m,t){
  m.lathe([[.047,0,0,teak],[.06,.203,.203,wood],[.23,.271,.271,teak],
    [.491,.29,.29,wood],[.59,.261,.261,brass],[.617,.271,.271,jute],[.618,0,0,jute]],15,true);
  for(const y of [.08,.191,.48,.56])hoop(m,0,y,0,y>.4?.289:y>.1?.271:.229,.014,gold,15);
  for(let j=0;j<10;j++)m.group(0,0,0,tau*j/10,()=>{
    for(const d of sides)m.rod(0,.47,.289,.084*d,.211,.25,.012,jute,5);
    m.sweep([[0,.268,.276,.017,mint],[0,.341,.288,.043,jade],[0,.418,.295,.004]],5);
  });
  for(const d of sides){
    const y=.676+.124*(1+Math.sin(4.4*t*d));
    m.rod(.324*d,.309,.317,.131*d,y,.036,.017,teak);
    bead(m,.131*d,y,.036,.061,copper);
  }
}
function dial(m,sun,t){
  m.group(0,.41,0,0,()=>{
    if(!sun){
      m.rod(0,0,-.039,0,0,.04,.289,brass,18);
      m.rod(0,0,.041,0,0,.059,.254,jute,18);
      m.tri([-.022,-.084,.064],[.081,.206,.064],[.027,-.086,.217],copper);
    }else{
      loop(m,0,0,0,.317,.317,.031,amber,18);
      bead(m,0,0,0,.094,brass);
    }
    for(let j=0;j<12;j++)m.group(0,0,0,0,()=>{
      if(sun){
        m.rod(0,.071,0,0,.362,0,.018,brass);
        m.rod(0,.162,0,.074,.244,.011,.016,gold);
        m.rod(0,.271,0,-.05,.307,0,.013,gold);
        bead(m,0,.369,0,.032,gold);
      }else{
        m.rod(0,.183,.061,0,.233,.061,.011,j%3?teak:ink);
        m.ellipsoid(0,.324,0,.06,.119,.039,j%2?copper:amber,7,4);
      }
    },1,0,j*tau/12);
    if(sun)badge(m,0,0,.091,.099,gold,5);
  },1,sun?0:-.711,sun?t*.441:0);
}
function mould(m){
  m.group(0,.345,0,0,()=>{
    m.rod(0,-.516,0,0,-.127,0,.064,wood,10);
    m.block(0,0,0,.558,.539,.164,0xc27437,.061);
    m.rod(0,0,.087,0,0,.114,.241,teak,14);
    imprint(m,{motif:'rabbit',c:0xdb9c54,accent:0xffce7a},0,0,.114,.213);
    for(const d of sides)for(const k of sides)bead(m,.222*d,.217*k,.093,.026,gold);
  },1,-.216,-.442);
}
function token(m){
  for(let j=0;j<12;j++)m.group(0,.067,0,tau*j/12,()=>{
    const high=j%2?.246:.133;
    const root=[0,0,0],tip=[0,high,.34],rib=[0,.062,.196];
    for(const d of sides){
      const wing=[.119*d,.026,.201];
      m.tri(root,wing,rib,d>0?pink:0xffacba);
      m.tri(wing,rib,tip,d<0?0xef5984:0xffa8bd);
    }
  });
  m.frustum(0,.147,0,.172,.173,.064,gold,14);
  m.frustum(0,.179,0,.136,.136,.021,brass,14);
  m.box(0,.196,0,.102,.013,.101,gold);
}
export function wickLamp(m,c,light,t=0,basket=false){
  loop(m,0,.759,0,.141,.133,.019,teak,12);
  m.frustum(0,.058,0,.213,.249,.113,shade(c,.68),11);
  m.frustum(0,.118,0,.263,.194,.039,gold,11);
  m.frustum(0,.348,0,.191,.174,.416,shade(light,1.055+.054*Math.cos(4.117*t)),13);
  m.frustum(0,.573,0,.287,.116,.138,c,11);
  m.frustum(0,.651,0,.128,.064,.067,brass,11);
  for(let j=0;j<(basket?9:5);j++)m.group(0,0,0,j*tau/(basket?9:5),()=>{
    m.rod(0,.089,.219,basket?.059:0,.537,.221,.019,c,6);
    if(basket)m.rod(.051,.118,.221,0,.51,.216,.011,teak,5);
  });
  if(basket)for(let j=0;j<3;j++)hoop(m,0,.18+j*.128,0,.223,.011,wood,11);
}
function plating(m){
  for(let j=0;j<5;j++)m.group((j%2?.111:-.062),.175+j*.101,-.027*j,0,()=>{
    const mid=[0,0,.159],tip=[0,-.148,.048],rim=[0,.199,0];
    for(const d of sides){
      const pt=[.208*d,.069,.038];
      m.tri(tip,pt,mid,d>0?0x18977a:0x53c997);
      m.tri(mid,pt,rim,d>0?0x83eb9b:0x37915d);
      m.rod(...pt,...tip,.012,brass);
    }
  },1,.15,.143*(j%2?1:-1));
}
function cone(m,needle,t){
  if(needle){
    loop(m,0,.363,0,.244,.277,.058,wood,14);
    for(let i=0;i<16;i++)m.group(0,.363,0,0,()=>{
      m.sweep([[0,.236,.022,.035,jade],[.141,.314,.064,.017,pine],[.206,.376,.057,.003]]);
      m.rod(0,.218,-.063,.088,.317,.087,.011,amber);
    },1,0,tau*i/16+t*.213);
  }else{
    for(let j=0;j<6;j++){
      const r=.086+.126*Math.sin(.456+j*.488);
      for(let i=0;i<7;i++)m.group(0,.106+.105*j,0,tau*i/7+j*.421,()=>{
        m.sweep([[0,0,r*.532,.076,violet],[0,.061,r,.107,(i+j)%2?0xad51cf:0x8e43d4],[0,.182,r*1.104,.003,0xd67cf8]],5);
      });
    }
    m.frustum(0,.331,0,.162,.057,.663,violet,7);
  }
}
function kiln(m,t){
  m.frustum(0,.123,0,.254,.307,.234,0x99402b,10);
  m.frustum(0,.237,0,.327,.321,.052,brass,10);
  m.frustum(0,.269,0,.274,.264,.037,0x531c23,10);
  const y=.27+.023*Math.sin(5*t);
  for(let i=0;i<6;i++){
    const a=tau*i/6;
    bead(m,.187*Math.cos(a),.28,.176*Math.sin(a),.07,0x4e302a);
    m.group(0,0,0,a,()=>m.sweep([[0,.213,.235,.092,copper],[0,.318,.269,.093,0xab3226],[0,.413,.26,.006]],7));
  }
  m.group(0,y,0,0,()=>{
    m.sweep([[0,0,0,.127,0xc72c19],[0,.119,0,.159,0xfd6317],[-.031,.251,0,.071,amber],[.068,.411,0,.002,gold]],9);
    m.sweep([[0,.012,.094,.073,gold],[.051,.134,.132,.057,0xffeb85],[.083,.219,.061,.002]],7);
  });
}
function plait(m,c){
  for(let i=0;i<3;i++)m.group(0,.345,0,tau*i/3,()=>{
    for(let j=0;j<3;j++)loop(m,0,j*.026,0,.327-j*.041,.286-j*.033,.021,shade(c,1.004+j*.112),13);
  });
  for(let i=0;i<4;i++)hoop(m,0,.197+i*.074,0,.299,.022,i%2?wood:c,13);
}
function crown(m){
  m.frustum(0,.193,0,.334,.371,.232,violet,12);
  hoop(m,0,.073,0,.342,.026,gold);
  for(let j=0;j<8;j++)m.group(0,0,0,j*tau/8,()=>{
    m.sweep([[0,.271,.333,.139,violet],[0,.342,.354,.117,0xa84aa9],[0,j%2?.47:.543,.381,.009]],6);
    bead(m,0,j%2?.47:.543,.382,.038,gold);
    bead(m,0,.176,.357,.037,pearl);
  });
  badge(m,0,.222,.4,.186,jade,5);
  bead(m,0,.214,.468,.052,0x50c36d);
}
function wingfruit(m,t){
  m.group(0,.363,0,t*2.087,()=>{
    m.ellipsoid(0,-.138,0,.127,.178,.128,0x822e13,11,6);
    for(let i=0;i<5;i++)m.group(0,0,0,tau*i/5,()=>{
      const tip=[.213,.252,.441],base=[0,-.069,0],rib=[.036,.159,.319];
      for(const d of sides){
        const edge=[.063+.109*d,.143-.07*d,.322];
        m.tri(base,edge,rib,d>0?0xeeb953:0xd57623);
        m.tri(edge,rib,tip,d>0?0xfdd48c:0xd39744);
      }
      stroke(m,[base,rib,tip],.009,brass);
    });
  });
}
function mirror(m,t){
  m.rod(0,.04,0,0,.371,0,.043,brass);
  bead(m,0,.059,0,.073,violet);
  m.ellipsoid(0,.641,0,.308,.369,.076,ink,18,7);
  for(const d of sides)loop(m,0,.644,d*.024,.303,.372,.029,gold,21);
  m.ellipsoid(0,.639,.021,.273,.324,.074,0x8561dd,19,8);
  for(const d of sides){
    const x=.037*Math.sin(t)+.081*d;
    m.rod(x-.108,.546,.102,x+.082,.742,.102,.013,0xd4becf,6);
    badge(m,d*.231,.671+.171*d,.083,.046,pearl);
  }
  for(let j=0;j<7;j++)badge(m,.191*Math.cos(j*tau/7),.621+.23*Math.sin(j*tau/7),-.076,.031,gold);
}
function censer(m,t){
  m.lathe([[.064,0,0,brass],[.087,.166,.166,brass],[.233,.293,.293,pine],
    [.354,.259,.259,mint],[.369,.271,.271,brass],[.389,.264,.264,gold],
    [.37,.229,.229,teak],[.28,.224,.224,ink],[.28,0,0,ink]],13,true);
  for(let i=0;i<3;i++)m.group(0,0,0,tau*i/3,()=>m.rod(0,.024,.221,0,.174,.176,.034,brass));
  for(const d of sides)loop(m,d*.289,.242,0,.1,.107,.022,mint,11);
  m.rod(.056,.266,.077,0,.536,0,.016,wood);
  bead(m,0,.53,.001,.022,0xfe661d);
  const rows=Array.from({length:6},(_,j)=>[
    Math.sin(j*1.621+t*2)*.023*j,.531+j*.069,.017*j*Math.sin(t*2+j),.021-.0024*j,j%2?silver:pearl]);
  m.curve(rows,6);
}
export function sampan(m,body=0xbe442e,edge=gold){
  m.lathe([[0,0,0,teak],[.039,.309,.134,body],[.18,.49,.184,body],
    [.216,.542,.211,edge],[.237,.546,.21,edge],[.221,.473,.164,wood],
    [.084,.29,.101,teak],[.081,0,0,teak]],10);
  for(const d of sides){
    m.sweep([[.378*d,.124,0,.101,body],[.506*d,.217,0,.054,edge],[.576*d,.309,0,.009]],7);
    m.box(.253*d,.179,0,.073,.042,.332,edge);
  }
}
export function monsoonRelic(m,id,t=0){
  switch(id.slice(6)){
    case 'ubin_bellbird':
      m.group(0,.547,0,0,()=>bell(m,0,-.444,0,1,0xd49c35),1,0,.165*Math.sin(t*5.918));
      m.rod(0,.538,0,0,.702,0,.016,teak);
      loop(m,0,.759,0,.066,.089,.022,pine,11);break;
    case 'nipa_drummer':drum(m,t);break;
    case 'pearl_pincer':
      m.group(0,.012,-.21,0,()=>shell(m,'shell',0x55c1c7),.859,.162);
      m.group(0,.215,-.18,0,()=>shell(m,'shell',0x72cfba),.874,1.738);
      bead(m,0,.269,.129,.184,0xf8afcd);
      bead(m,-.057,.342,.28,.038,pearl);break;
    case 'prism_keeper':prism(m);break;
    case 'sorghum_tusk':crop(m);break;
    case 'laksa_leaf_oracle':
      m.curve([[-.109,0,0,.019,pine],[0,.336,0,.023],[.03,.741,0,.007]],6);
      for(let i=0;i<7;i++)leaf(m,0,.136+.071*i,0,i*2.426,.381-i*.019,i%2?0x66a52b:jade,.69+.164*Math.cos(2*t),.226);
      for(const d of sides)bead(m,.171*d,.364+.121*d,.131,.034,sky);
      break;
    case 'sunwheel_stag':dial(m,true,t);break;
    case 'ricecake_regent':mould(m);break;
    case 'lotus_ferryman':token(m);break;
    case 'orchid_veil':
      wing(m,id,0xc97ed8);
      blossom(m,0,.461,.067,.169,pearl,gold);
      for(const d of sides)blossom(m,.227*d,.686,.02,.081,pink);
      break;
    case 'reedlight_owl':wickLamp(m,wood,0xffbe46,t,true);break;
    case 'glasshouse_basilisk':plating(m);break;
    case 'iron_dune_jackal':
      ore(m,id,0x853424);
      stroke(m,[[-.276,.087,.317],[-.057,.19,.362],[-.114,.31,.408],[.107,.501,.332],[.077,.556,.147]],.024,copper);
      for(let j=0;j<3;j++)hoop(m,0,.053,.017,.43+.057*j,.012,j%2?copper:teak,13);
      break;
    case 'pinecone_knight':case 'casuarina_coil':cone(m,id.endsWith('coil'),t);break;
    case 'cinder_effigy':kiln(m,t);break;
    case 'sunken_sapphire':
      jewel(m,0x136adb,10);
      m.ellipsoid(.085*Math.sin(t*2),.411,.438,.044,.134,.018,ink,7,4);
      badge(m,.157,.453,.431,.049,sky);
      break;
    case 'rattan_matron':plait(m,0xcf934d);break;
    case 'mangosteen_marshal':crown(m);break;
    case 'coral_outrigger':
      sampan(m,pine,amber);
      m.group(0,.136,0,0,()=>coral(m,id,0xe8494d),.821);
      for(const d of sides)m.rod(-.341,.084,.257*d,.362,.084,.257*d,.026,wood);
      for(const d of sides)m.rod(.209*d,.169,-.268,.209*d,.166,.258,.019,amber);
      break;
    case 'cable_devourer':coil(m,copper,.771);break;
    case 'meranti_monarch':wingfruit(m,t);break;
    case 'typhoon_swallow':
      quills(m,id,0x2573df);
      for(const d of sides)m.group(.218*d,.611+d*.063,.116,0,()=>{
        stroke(m,[[.095,.178,0],[-.051,.033,0],[.046,.034,0],[-.056,-.147,0]],.014,sky);
      });
      break;
    case 'drydock_colossus':
      wheel(m,0,.327,0,.281,brass,12,t*.53,6);
      for(const d of sides){
        m.rod(0,.329,.109*d,0,.609,.093*d,.043,gold);
        m.rod(.281*d,.346,0,.28*d,.007,0,.023,wood);
      }
      loop(m,0,.613,0,.087,.126,.029,slate,12);
      m.rod(0,.32,-.14,0,.32,.142,.054,slate,8);break;
    case 'midnight_mirror':mirror(m,t);break;
    case 'cloister_sentinel':
      m.block(0,.11,0,.777,.219,.327,copper,.037);
      m.ellipsoid(0,.387,0,.244,.259,.153,0xa64625,11,6);
      for(const d of sides){
        m.frustum(d*.153,.586,0,.093,.002,.213,brass,6);
        m.ellipsoid(d*.109,.458,.116,.121,.108,.06,amber,9,4);
        bead(m,.088*d,.46,.171,.041,teak);
      }
      m.sweep([[0,.379,.143,.046,brass],[0,.29,.201,.003]],6);break;
    case 'saffron_reliquary':
      m.block(0,.136,0,.537,.262,.525,0xd73c27,.039);
      m.block(0,.239,0,.546,.081,.548,amber,.018);
      m.group(0,.231,.042,0,()=>shell(m,'shell',gold),.599,-.241);
      imprint(m,{motif:'shell',c:gold,accent:teak},0,.117,.27,.09);
      break;
    case 'censer_wyrm':censer(m,t);break;
    case 'sundial_bloom':dial(m,false,t);break;
    case 'zenith_long':
      for(let j=0;j<10;j++)m.group(0,.127,0,tau*j/10+.283*t,()=>{
        m.ellipsoid(0,.038*Math.sin(j),.23,.149,.106,.152,j%2?0x4b85bc:sky,9,5);
        bead(m,.078,.061,.281,.056,pearl);
      });
      m.group(0,.47+.027*Math.sin(3*t),0,.179*Math.sin(t),()=>{
        for(const d of sides)m.group(0,0,0,d>0?0:Math.PI,()=>{
          badge(m,0,0,0,.373,gold,5);badge(m,0,0,.085,.216,amber,5);
          bead(m,0,0,.163,.036,pearl);
        });
      });break;
  }
}
