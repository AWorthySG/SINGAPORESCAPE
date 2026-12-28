// Christmas parade. Keep the original confection, instrument or ornament
// as the dominant shape so silhouettes survive at the game's normal zoom.
import {contour,marking} from './contour.js';
import {vane,vaneTip} from './vanes.js';
import { gold, pearl, dark, eye, cheek, shade, wing, sides } from './shapes.js';
import { bead, badge, loop } from '../../preview-3d/models/figure.js';
import { rosette, leaf } from '../field/details.js';
import { groveMammal, pasture, prowler } from './forest.js';
import { avian } from './aviary.js';
import { mammal, bat } from './mammals.js';
import { jelly } from './wetland.js';
import { snake, terrapin } from './river.js';
import { drake } from './drakes.js';
import { shellback } from './littoral.js';
import { spectre } from './spirits.js';
import { boar } from '../../preview-3d/actors.js';
const red=0xcb283d, cranberry=0x92203a, pine=0x23704a, leafC=0x54a234, toffee=0xd8863b,
  blue=0x18427b, pink=0xfc88ad, cream=0xfff7df, icing=0xfffafa;
function face(m,z,r=.054) {
  for(const d of sides) {
    eye(m,.119*d,.028,z,r);
    cheek(m,.167*d,-.039,z-.027,r*.743);
  }
  m.ellipsoid(0,-.052,z+.021,.053,.048,.016,dark,7,4);
  bead(m,0,-.074,z+.026,.025,red);
}
function bow(m,x,y,z,c=red) {
  for(const d of sides) {
    m.group(x+.084*d,y,z,0,()=>{
      m.ellipsoid(0,0,0,.103,.067,.049,c,7,4);
      m.tri([0,0,0],[-.041,-.148,.013],[d*.081,-.119,.001],c);
    },1,0,d*.332);
  }
  bead(m,x,y,z+.017,.059,gold);
}
function santa(m,y,z,r) {
  m.group(0,y,z,0,()=>{
    m.sweep([[0,0,0,.246,red],[0,.113,-.063,.176,red],[-.087,.173,-.119,.111,cranberry],
      [-.242,.186,-.126,.052,red],[-.324,.102,-.078,.02,red]],10);
    for(let i=0;i<11;i++) bead(m,.237*Math.sin(.571*i),0,.236*Math.cos(.571*i),.084,icing);
    bead(m,-.343,.083,-.031,.104,icing);
  },r);
}
function berries(m,x,y,z) {
  for(const d of sides) leaf(m,x,y,z,d*1.481,.192,pine,.51,.461);
  for(let i=-1;i<2;i++) bead(m,x+.062*i,y+.031*(1-i*i),z+.029,.049,i%2?red:cranberry);
}

// The nutcracker ballet squirrel winds up on a key through the back of
// the bodice. The satin hem billows as she pivots into the strike.
function ballet(m,p){
  const {t,step,hit}=p;
  const angle=.174*Math.sin(3.67*t)+step*.217+hit*.518;
  m.group(0,.033+.03*Math.abs(step),0,angle,()=>{
    groveMammal(m,{...p,key:'dancer',c:0xd0844a,k:pearl});
    m.group(0,.303,-.085,-.153,()=>{
      m.lathe([[-.169,.357,.325,cream],[-.139,.354,.331,0xe65281],
        [-.047,.275,.237,pink],[.033,.165,.154,0xb53260],[.096,.182,.163,pink]],
        18,true,true);
      const folds=m.coarse?9:16;
      for(let i=0;i<folds;i++)m.group(0,0,0,i*6.283/folds,()=>{
        const w=1.39/folds,dy=.033*Math.cos(i*2.25+t*7),r=.382+.008*Math.cos(i);
        const pleat=[
          [[-w*.5,.048,.146],[w*.5,.048,.146]],
          [[-w,.019,.21],[w,.019,.21]],
          [[-w*1.32,-.069,.326],[w*1.32,-.069,.326]],
          [[-w*1.28,-.109+dy,r],[w*1.28,-.109+dy,r]]
        ];
        vane(m,pleat,i%2?pink:0xffbbcb,cream,{camber:.027,axis:[0,1,0]});
        m.curve([[-w*1.28,-.109+dy,r,.014,cream],[0,-.118+dy,r+.009,.026,icing],
          [w*1.28,-.109+dy,r,.014,cream]],6);
        if(i%2)bead(m,0,.017,.228,.021,gold);
      });
    },1,.118+.07*Math.sin(4.62*t),.117*step+.079*hit);
    for(const d of sides)m.group(.146*d,.364,.079,d*.313,()=>{
      const v=.056*Math.sin(4.39*t+d);
      m.curve([[0,0,0,.072,toffee],[d*.136,.026,.033,.062,0xf59d53],
        [d*.223,.112+v,.083,.051,0xed9f5b],[d*.284,.191+v,.111,.038,pearl]],9);
      for(let i=-1;i<2;i++)m.curve([[d*.269,.188+v,.112,.024,cream],
        [d*(.303+.019*i),.238+v-.019*i,.127,.012,pearl]],6);
    });
    m.rod(-.108,.375,-.163,-.381,.514,-.29,.026,gold,9);
    for(const d of sides)loop(m,-.386+.041*d,.522+.083*d,-.29,.064,.067,.019,gold,12);
    bow(m,.02,.695,.11+.201*hit,pink);
  });
}
function festiveFauna(m,p) {
  const {t,hit,step,key}=p;
  switch(key) {
    case 'parade_crumb': {
      mammal(m,{...p,key:'biscuit_rat',c:0xc67431,k:pearl});
      for(let j=0;j<3;j++) bead(m,0,.143+j*.051,.341,.033,j%2?red:icing);
      for(let j=0;j<9;j++) bead(m,-.304,.213+j*.068,-.337,.045,j%2?red:cream);
      m.sweep([[-.302,.753,-.337,.044,red],[-.226,.824,-.341,.052,cream],[-.111,.818,-.338,.046,red],[-.069,.739,-.321,.043,cream]],7);
      break;
    }
    case 'parade_truffle':
      boar(m,{...p,furColour:0x71352f,maneColour:0xe7c29d,backDetail:flank=>{
        for(const d of sides)for(let j=0;j<5;j++){
          const z=.222-.136*j;
          marking(m,flank,[[z+.03,.046*d,.001],[z-.019,d*.55,.016],
            [z-.031,d*.887,.018],[z-.087,1.28*d,.004]],0xffdfb7);
          const [x,y,h]=flank(z,.426*d);
          m.curve([[x,y-.016,h,.034,0xeac69b],[x+d*.031,y+.062,h-.061,.049,cream],
            [x+d*.058,y+.081,h-.132,.027,0xe0aa73],[x+d*.079,y+.043,h-.189,.001,cream]],8);
        }
      }});
      break;
    case 'parade_holly':
      prowler(m,{...p,key:'holly_fox',c:0xf1873b,k:pearl});
      berries(m,0,.312,.402+.111*hit);
      break;
    case 'parade_waffle':
      bat(m,{...p,c:0x9b5280,k:toffee});
      badge(m,0,.911+.061*Math.sin(t*8)-hit*.23,.217,.088,gold,5);
      break;
    case 'parade_wreath':
      avian(m,{...p,c:0x8c744a,k:pearl,key:'wreath_owl'});
      for(let j=0;j<13;j++) {
        const x=.369*Math.sin(j*.483),y=.481+.364*Math.cos(j*.483);
        m.ellipsoid(x,y,.182,.099,.124,.093,j%2?pine:leafC,7,4);
        leaf(m,x,y,.22,1.5*Math.sin(j*.483),.158,j%2?0x54a32f:0x2c8245,Math.cos(j*.483),.434);
        if(j%3===0)bead(m,x,y,.287,.034,red);
      }
      for(const d of sides){
        const y=.734+d*.038;
        m.group(.261*d,y,.283,.317*d,()=>{
          for(let i=0;i<4;i++){
            const n=m.coarse?4:7;
            for(let j=0;j<n;j++)m.group(0,0,0,j*6.283/n+.47*i,()=>{
              const w=.047-.006*i,h=.047-.035*i;
              m.curve([[0,h,0,.021,toffee],[0,h-.021,w,.027,0x74391f],
                [0,h-.047,w+.009,.008,0xffc483]],6);
            });
          }
        },1,.161,.729*d);
        berries(m,.334*d,.421,.267);
      }
      berries(m,-.054,.856,.256);
      bow(m,0,.149,.317);
      break;
    case 'parade_jelly':
      pasture(m,{...p,key:'jelly_deer',c:0xea4057,k:0xfc9298});
      for(const d of sides) for(let j=-1;j<=1;j++)bead(m,.205*d,.524,j*.11-.093,.035,pearl);
      break;
    case 'parade_tinsel':
      snake(m,{...p,key:'tinsel',c:0xd39524,k:pearl});
      for(let i=0;i<21;i++) {
        const a=.2992*i,x=.313*Math.sin(a),z=.323*Math.cos(a)-.079;
        m.frustum(x,.232,z,.087,.009,.151,i%2?gold:toffee,5);
      }
      bow(m,.13*Math.sin(t*3),.607-hit*.258,.333+hit*.307);
      break;
    case 'parade_bauble':
      shellback(m,{...p,key:'sampan_fiddler',c:0xe45b2a});
      m.ellipsoid(0,.495,-.127,.338,.31,.33,cranberry,11,7);
      for(let j=-1;j<=1;j++) badge(m,.18*j,.68,-.093+.202*Math.cos(j),.077,gold,5);
      loop(m,0,.809,-.129,.081,.078,.025,gold,9);
      break;
    case 'parade_globe':
      terrapin(m,{...p,key:'snow_turtle',c:0x62a294});
      m.ellipsoid(0,.573,-.064,.31,.323,.312,0x4792c1,12,7);
      m.frustum(0,.406,0,.338,.321,.071,gold,12);
      m.box(.043,.608,.195,.208,.146,.091,red);
      m.frustum(.043,.716,.195,.198,0,.149,icing,4);
      m.box(.032,.603,.249,.063,.071,.036,gold);
      for(let j=0;j<5;j++) bead(m,-.232+.041*j,.633+j*.034,.171,.021,icing);
      berries(m,0,.453,.262);
      santa(m,.419,.524,.571);
      break;
    case 'parade_lantern':
      jelly(m,{...p,c:0xda4331,k:gold});
      loop(m,0,1.134+.073*Math.sin(t*4)-.194*hit,-.031,.06,.074,.021,gold,10);
      break;
    case 'parade_choir':
      spectre(m,{...p,key:'violet_whisper'});
      santa(m,.943+.07*Math.sin(t*3),.091,.99);
      for(const d of sides) m.group(d*.111,.492,.28+hit*.225,-.37*d,()=>{
        m.block(0,0,0,.213,.239,.052,pine,.017);
        badge(m,0,0,.034,.079,gold);
      });
      break;
    case 'parade_comet':
      drake(m,{...p,key:'moonwake_drake',c:0x52c8d6,k:ice});
      badge(m,0,.979-.069*Math.sin(t*6.2)-.147*hit,.518+.166*hit,.101,gold,5);
      break;
    case 'parade_dancer':
      ballet(m,p);
      break;
  }
}
const ice=0xcdf8ff;

function confections(m,p) {
  const {key,t,hit}=p;
  const c=key==='parade_mint'?0xf8d6a4:key==='parade_pandan'?0x8dbe35:0x186367;
  if (key==='parade_cocoa') {
    m.lathe([[0,0,0,c],[.043,.263,.264,c],[.139,.347,.347,c],[.399,.38,.38,gold],
      [.458,.391,.391,gold],[.458,.339,.339,0x5c2c29],[.416,0,0]],12,true);
    loop(m,-.387,.277,0,.141,.116,.037,gold,11);
    for(let i=0;i<6;i++)m.group(0,.231,.371,0,()=>{
      m.rod(0,0,0,0,.147,0,.012,gold,6);
      for(const d of sides)m.rod(0,.073,0,.036*d,.102,0,.011,gold,5);
    },1,0,i*1.0472);
    m.lathe([[.324,0,0,toffee],[.397,.149,.167,0x6f3621],[.491,.159,.146,0x923f26,.039],[.638,.128,.109,pearl,.05],[.656,0,0]],14,true,true);
    m.group(0,.603+.071*Math.sin(t*4),.048+.18*hit,0,()=>{
      contour(m,[[-.232,0,0,0],[-.153,.167,-.134,.146],[-.048,.237,-.159,.207],
        [.039,.241,-.177,.212],[.121,.207,-.158,.146],[.186,.164,-.126,.061],
        [.231,.083,-.106,.019],[.243,0,-.019,-.019]],0x904a31,{n:16,belly:pearl});
      for(const d of sides){
        eye(m,d*.104,.037,.199,.044);
        m.ellipsoid(.054*d,-.042,.211,.076,.049,.041,pearl,10,5);
        m.group(.183*d,.124,-.041,d*.313,()=>{
          m.ellipsoid(0,0,0,.063,.069,.04,0x783622,9,5);
          m.ellipsoid(0,0,.026,.042,.042,.017,0xd58261,7,4);
        });
        m.curve([[.181*d,-.187,.106,.064,0x743329],[.178*d,-.116,.179,.059,0x873527],
          [.134*d,-.116,.247,.034,pearl]],7);
        for(let j=0;j<3;j++){
          m.curve([[d*.063,-.021-j*.015,.226,.004,dark],[d*.163,-.011-j*.03,.253,.004,dark],
            [d*.267,.029-j*.052,.241,.001,dark]],5);
          bead(m,.135*d+.013*(j-1),-.114,.246+.012*j,.018,0xf4c7ab);
        }
      }
      m.ellipsoid(0,-.012,.251,.042,.027,.024,dark,8,6);
      m.curve([[-.044,-.076,.235,.005,dark],[0,-.088,.238,.011,dark],[.044,-.076,.235,.005,dark]],6);
      m.block(-.142,-.167,.261,.113,.093,.102,cream,.024);
    });
  } else if(key==='parade_mint') {
    const y=.356+.046*Math.sin(t*5),z=.367+.227*hit;
    const body=contour(m,[[-.61,0,.051,.051],[-.416,.137,.023,.187],
      [-.228,.226,.019,.226],[.016,.221,.012,.251],[.171,.158,.042,.246,-.193],
      [z-.068,.131,.094,y+.081],[z,.176,y-.174,y+.128],
      [z+.088,.13,y-.111,y+.082],[z+.147,0,y-.018,y-.018]],c,
      {n:14,back:0x75bf73,belly:pearl,bib:-.301});
    for(const d of sides){
      const z0=z+.05;
      m.curve([[.071*d,y+.056,z,.053,0x75bf73],[.127*d,y+.177,z0,.031,0x73bf7b],
        [.151*d,y+.239,z0+.012,.061,0x9bc87d]],8);
      eye(m,.151*d,y+.239,z0+.061,.052);
      cheek(m,d*.109,y-.041,z+.101,.044);
      const edge=[];
      for(let j=0;j<9;j++){
        const [x,h,v]=body(-.489+.083*j,d*1.959);
        edge.push([x,h,v,.019,0x80b56b]);
      }
      m.curve(edge,6);
    }
    m.ellipsoid(0,y-.036,z+.148,.041,.047,.018,cranberry,8,6);
    // A continuous spiral of candy, with matching twists on the far face.
    for(const d of sides){
      const outer=[],inlay=[];
      for(let j=0;j<=54;j++){
        const f=j/54,a=f*12.891+.146,r=.013+.271*f;
        const radius=.046+.061*f;
        const h=.453+r*Math.sin(a),u=-.147+r*Math.cos(a);
        const x=d*(.153-.05*f*f);
        const hue=(j%18<9)?cream:red;
        outer.push([x,h,u,radius,hue]);
        inlay.push([x+d*radius*.944,h+.024*Math.sin(a+.71),u+.024*Math.cos(a+.71),.011,shade(hue,.781)]);
      }
      m.sweep(outer,10);
      m.sweep(inlay,5);
    }
    m.group(0,.455,-.146,0,()=>{
      m.lathe([[-.164,0,0,red],[-.151,.26,.26,cream],[-.12,.344,.344,red],
        [.12,.342,.342,red],[.154,.274,.274,cream],[.164,0,0,red]],20,true);
      for(let j=0;j<7;j++) m.group(0,0,0,.8976*j,()=>{
        vane(m,[-1,-.5,0,.5,1].map(v=>[-1,1].map(d=>{
          const a=v*.218+.181*d;
          return [.351*Math.sin(a),v*.116,.351*Math.cos(a)];
        })),cream,0xffe9bc,{axis:[0,0,1],camber:.003});
      });
    },1,0,Math.PI/2);
  } else {
    // Rounded layers leave room for the scalloped edge of the frosting.
    const rim=.437;
    for(let j=0;j<4;j++){
      const h=.061+.13*j;
      m.lathe([[h,0,0,c],[h+.014,rim-.024,.367,j%2?cream:shade(c,.76)],
        [h+.039,rim,.387,j%2?pearl:c],[h+.116,rim,.387,j%2?pearl:c],
        [h+.147,rim-.029,.353,pearl],[h+.151,0,0]],18,true,true);
    }
    m.lathe([[.551,.418,.361,cream],[.609,.442,.387,icing],[.666,.401,.359,icing],
      [.69,.29,.287,cream],[.691,0,0]],18,true);
    for(let i=0;i<12;i++){
      const a=i*.5236;
      const v=.031*Math.sin(7.87*i);
      m.group(0,.603,0,a,()=>{
        m.curve([[0,.014,.398,.043,icing],[0,-.042,.379,.036,cream],
          [.011,-.052+v,.371,.032,icing],[.008,-.086+v,.364,.004,cream]],7);
      });
    }
    for(let j=-1;j<=1;j++) {
      m.frustum(j*.201,.783,0,.046,.043,.231,red,7);
      m.frustum(j*.201,.817,0,.047,.048,.045,pearl,7);
      m.curve([[j*.201,.904,0,.016,red],[j*.201,.942,0,.041,0xf67315],
        [j*.201,.993,-.017,.028,gold],[j*.201+.024*Math.cos(6*t+j),1.061,.004,.002,cream]],7);
    }
    m.group(0,.351,0,0,()=>face(m,.377));
    for(const d of sides) bead(m,.346*d,.116,.241+hit*.183,.101,c);
  }
}
function couriers(m,p) {
  const {t,hit,key,step}=p;
  const bird=key==='parade_post',redcoat=key==='parade_drum';
  const drop=.061*Math.abs(step),c=bird?blue:redcoat?red:cream;
  for(const d of sides) {
    const ankle=.077+.121*Math.max(0,d*step),foot=.099+d*step*.138;
    m.curve([[.108*d,.26+drop,.011,.058,redcoat?dark:pearl],[.133*d,.143+drop,foot*.688,.047,redcoat?cream:gold],
      [.139*d,ankle,foot,.042,redcoat?dark:gold]],7);
    m.ellipsoid(.139*d,ankle,foot,.104,.054,.137,redcoat?dark:gold,10,5);
    if(!redcoat)for(let j=-1;j<=1;j++)
      m.curve([[.139*d,ankle,foot+.023,.033,gold],[.139*d+j*.051,ankle-.014,foot+.122,.031,gold],
        [.139*d+j*.072,ankle-.011,foot+.165-.016*j*j,.009,toffee]],6);
    const z=.041+hit*.167;
    if(redcoat){
      m.curve([[.171*d,.483,.046,.086,red],[.276*d,.388,.082,.079,red],
        [.276*d,.364,.161,.056,gold],[.272*d,.362,.203,.044,cream]],9);
      m.ellipsoid(.233*d,.474,.044,.091,.057,.104,gold,9,5);
      for(let j=-2;j<=2;j++)m.rod(.289*d,.473,.042+.029*j,.311*d,.406,.046+.033*j,.009,gold,5);
    }else{
      m.group(.151*d,.414+.031*step*d,z,-d*(bird?.236:-.236),()=>{
        const angle=.241*Math.sin(6*t+d);
        for(let j=0;j<6;j++){
          const h=.107-.044*j,w=.136+.017*j;
          vaneTip(m,[0,h-.011,-.019],[d*.112,h-.056,.036-j*.02],
            [d*(w+.089),h-.026+angle*w,-.017-.038*j],[d*.012,.049,0],c,bird?0x11244f:0x8eacd6);
        }
      },1,.41,d*(bird?-.789:-.444+.433*Math.sin(t*8.1)));
    }
  }
  m.group(0,.592+drop,.116*hit,0,()=>{
    if(redcoat){
      m.lathe([[-.431,0,0,red],[-.393,.241,.202,cranberry],[-.351,.229,.207,red],
        [-.316,.2,.186,dark],[-.269,.188,.168,red],[-.166,.208,.203,red],
        [-.098,.229,.207,gold],[-.079,.186,.164,red],[.037,0,0,red]],14,true);
      m.lathe([[-.149,0,0,0xb06237],[-.123,.163,.147,toffee],
        [-.062,.201,.192,pearl],[.096,.224,.218,0xfcbd7b],[.189,.206,.201,0xf8b768],[.191,0,0,pearl]],16,true);
      for(const d of sides){
        eye(m,d*.094,.04,.196,.042,true);
        cheek(m,d*.129,-.011,.158,.038);
        m.curve([[d*.009,-.023,.218,.018,cream],[d*.088,-.048,.229,.046,pearl],
          [d*.159,-.016,.196,.029,icing],[d*.182,.013,.164,.005,cream]],7);
        for(let j=0;j<3;j++){
          const z=.074-.077*j;
          m.curve([[.17*d,.104,z,.049,pearl],[.239*d,.034,z,.061,icing],
            [.236*d,-.036,z,.049,cream],[.319*d,-.052,z,.007,cream]],8);
        }
      }
      m.block(0,-.091,.193,.197,.052,.036,cream,.007);
      for(let i=-2;i<=2;i++)m.rod(.031*i,-.079,.212,.031*i,-.117,.213,.003,0x81543b,4);
      m.ellipsoid(0,.004,.227,.032,.034,.031,red,8,5);
    }else{
      const coat=bird?blue:0xe7f2fe;
      m.lathe([[-.461,0,0,pearl],[-.437,.116,.131,cream],[-.34,.201,.198,coat],
        [-.221,.244,.222,coat],[-.066,.229,.206,coat],[.013,.134,.14,coat],[.072,0,0,coat]],16,true,true);
      m.lathe([[-.364,0,0,cream,.143],[-.284,.161,.087,cream,.142],[-.151,.172,.107,cream,.127],
        [-.06,.122,.079,icing,.128],[-.011,0,0,icing,.112]],12,true,true);
      contour(m,[[-.221,0,0,0],[-.119,.192,-.094,.149],[-.017,.241,-.143,.201],
        [.074,.23,-.151,.184],[.153,.193,-.117,.153,.039,cream],
        [.208,.137,-.092,.098,0,cream],[.259,0,-.031,-.031]],coat,{n:16,belly:pearl});
      for(const d of sides){
        eye(m,.106*d,.033,.217,.048);
        cheek(m,.15*d,-.026,.181,.038);
      }
      contour(m,[[.191,0,0,0],[.239,.069,-.076,.003],[.294,.061,-.069,-.011],
        [.339,0,-.059,-.059]],gold,{n:10,belly:toffee});
      m.curve([[-.055,-.044,.272,.004,cranberry],[0,-.054,.333,.007,cranberry],[.055,-.044,.272,.004,cranberry]],5);
    }
    if (bird) {
      m.block(-.219,-.266,.169,.216,.186,.157,0x874122,.047);
      m.block(-.219,-.21,.218,.207,.076,.097,toffee,.031);
      bead(m,-.217,-.239,.267,.021,gold);
      m.ellipsoid(0,.167,0,.312,.127,.251,blue,11,6);
      m.ellipsoid(0,.139,.204,.282,.039,.157,0x182839,8,5);
      badge(m,0,.208,.237,.068,gold);
      m.curve([[-.207,-.311,.154,.031,0x794225],[-.04,-.213,.249,.032,toffee],
        [.117,-.136,.226,.033,0x794225],[.191,-.07,.097,.031,0x76452c]],7);
      m.block(.208,-.241,.247,.226,.138,.034,cream,.013);
      m.rod(.099,-.169,.269,.203,-.246,.269,.009,toffee);
      m.rod(.31,-.169,.269,.203,-.246,.269,.009,toffee);
      bead(m,.207,-.245,.271,.026,red);
    } else if(redcoat) {
      m.frustum(0,.266,0,.236,.266,.248,red,10);
      m.frustum(0,.162,0,.268,.263,.041,gold,10);
      m.frustum(0,.388,0,.271,.269,.041,gold,10);
      badge(m,0,.277,.262,.087,gold);
      m.frustum(0,-.338,.282,.217,.224,.211,red,10);
      m.frustum(0,-.225,.282,.237,.231,.036,gold,10);
      for(let i=0;i<12;i++){
        const a=.5236*i,b=.5236*(i+1),s=i%2?-.078:.078;
        m.rod(.216*Math.sin(a),-.341-s,.282+.216*Math.cos(a),
          .216*Math.sin(b),-.341+s,.282+.216*Math.cos(b),.012,gold,5);
      }
      m.frustum(0,-.196,.282,.217,.211,.012,pearl,10);
      for(const d of sides) {
        const y=-.078+.091*d*Math.sin(t*6)-hit*.111;
        m.rod(.273*d,-.231,.196,.119*d,y,.374,.017,toffee,6);
        bead(m,.119*d,y,.374,.035,gold);
      }
    } else {
      m.lathe([[.089,.225,.194,blue],[.104,.249,.223,blue],[.164,.251,.224,cream],
        [.174,.239,.214,red],[.216,.195,.188,red,-.011,0,-.016],
        [.282,.108,.123,cranberry,-.041,0,-.092],[.33,0,0,red,-.051,0,-.128]],18,true,true);
      for(let j=0;j<12;j++){
        const a=j*.5236;
        m.curve([[.219*Math.sin(a),.173,.21*Math.cos(a),.008,cream],
          [.176*Math.sin(a)-.041,.245,.172*Math.cos(a)-.019,.011,0xff9d91],
          [.039*Math.sin(a)-.117,.312,.041*Math.cos(a)-.041,.006,cream]],5);
      }
      for(let i=0;i<11;i++)bead(m,-.149+.069*Math.sin(2.4*i),.321+.074*Math.cos(i*1.67),
        -.054+.066*Math.cos(i*2.4),.057,cream);
    }
  },1,.107*hit);
}
function gemOnSaddle(m,d){
  m.group(0,.501,-.024,0,()=>{
    const rows=[0,.043,.123,.157,.172,.191].map((x,i)=>sides.map(s=>[
      d*x,-.007*i*i,s*(.129-.006*i)]));
    vane(m,rows,blue,gold,{axis:[d,1,0],camber:.03});
    m.group(.181*d,-.09,.018,d*Math.PI/2,()=>badge(m,0,0,0,.041,gold,6));
  });
}

function toys(m,p) {
  const {t,step,hit,key}=p;
  if(key==='parade_kite') {
    const h=.651+.089*Math.sin(t*5)-hit*.061;
    const w=.076*Math.sin(t*5.711);
    const ribbon=[[0,h,0],[-.084,.532,-.051],[-.167,.413,-.131],[-.136+w,.249,-.24],
      [-.239+w,.161,-.337],[-.283,.059,-.398],[-.444+w,.088,-.561]];
    vane(m,ribbon.map(([x,y,z])=>sides.map(d=>[x+d*.042,y,z-d*.023])),red,cranberry);
    bow(m,-.203,.227,-.255,pine);
    m.group(0,h,.061+hit*.221,0,()=>{
      for(let i=0;i<5;i++){
        const a=1.25664*i;
        m.group(0,0,0,0,()=>{
          const base=[0,0,.093],tip=[0,.537,-.018];
          for(const d of sides){
            const edge=[d*.147,.192,.018];
            m.tri(base,edge,tip,d>0?gold:0xffea7a);
            m.tri([0,0,-.049],edge,tip,d>0?red:cranberry);
            m.rod(...tip,...edge,.013,red,6);
            for(let j=0;j<3;j++)bead(m,.067*d*(1-.31*j),.239+.083*j,.059-.019*j,.017,cream);
          }
          m.tri(base,[.147,.192,.018],[.246,.08,.018],0xffb23a);
          m.tri([0,0,-.049],[.147,.192,.018],[.246,.08,.018],cranberry);
        },1,0,a);
      }
      m.ellipsoid(0,0,.072,.211,.189,.102,0xffda54,12,7);
      face(m,.146,.043);
    },1,-.341,.24*Math.cos(t*4));
    return;
  }
  if(key==='parade_parcel') {
    for (const d of sides) {
      m.ellipsoid(.192*d,.099+d*.074*step,.071+.134*d*step,.117,.097,.149,red,7,4);
      m.frustum(.192*d,.164+d*.074*step,.054+.134*d*step,.095,.099,.071,cream,8);
    }
    m.group(0,.419+Math.abs(step)*.054,hit*.183,0,()=>{
      m.block(0,0,0,.628,.474,.519,red,.061);
      m.block(0,.204,0,.697,.137,.564,cranberry,.026);
      m.box(0,.012,0,.093,.538,.569,gold);
      m.box(0,.014,0,.699,.54,.085,gold);
      for(const d of sides){
        const folds=[[[0,.309,.014],[.104*d,.377,.042],[.228*d,.482,.003],
          [.299*d,.452,-.017],[.264*d,.384,-.043],[.157*d,.352,-.053],[0,.306,-.061]],
          [[0,.314,.038],[.069*d,.291,.142],[.139*d,.289,.239],[.186*d,.248,.304],[.19*d,.122,.306]]];
        for(const fold of folds){
          const band=fold.map(([x,y,z],i)=>sides.map(v=>[x+(fold.length<6?.051:.008)*v,y-.013*v,z+(fold.length<6?.011:.074)*v]));
          vane(m,band,gold,0xffec7a,{axis:[0,1,0],camber:.024});
        }
        for(let j=-1;j<=1;j++)badge(m,d*.233,-.022+.106*j,.264,.029,j?0xffae4c:cream,4);
      }
      m.block(0,.332,0,.104,.092,.177,toffee,.017);
      face(m,.274);
    },1,.334*hit,.126*step);
    return;
  }
  if (key==='parade_rocker') {
    m.group(0,.169,0,0,()=>{
      for(const d of sides) m.curve([[-.632,.137,.173*d,.031,gold],[-.519,-.002,.173*d,.048,red],
        [0,-.096,.173*d,.059,red],[.519,-.002,.173*d,.051,gold],[.63,.126,.173*d,.044,red]],7);
      m.group(0,0,0,1.571,()=>{
        contour(m,[[-.372,0,.391,.391],[-.298,.114,.28,.496],
          [-.221,.157,.237,.554],[-.071,.148,.246,.499],[.07,.146,.231,.497],
          [.228,.159,.237,.562],[.291,.121,.296,.534],[.327,0,.419,.419]],
          cream,{n:14,belly:pearl});
        for(const d of sides)for(const j of sides){
          const f=.346*j;
          m.curve([[.104*d,.373,.216*j,.069,cream],[.147*d,.259,.289*j,.058,cream],
            [.167*d,.17,.302*j-.017,.035,pearl],[.174*d,.057,f,.038,toffee],
            [.175*d,.005,f,.042,cranberry]],8);
          m.block(.174*d,.019,f,.104,.083,.123,toffee,.017);
        }
        m.lathe([[.336,0,0,cream,.184],[.417,.133,.153,cream,.17],
          [.572,.112,.121,pearl,.195],[.677,.091,.102,cream,.271],
          [.773,.069,.081,cream,.31],[.789,0,0,cream,.346]],13,true,true);
        contour(m,[[.14,0,.722,.722],[.229,.121,.629,.832],
          [.313,.12,.604,.85],[.407,.087,.61,.78],[.492,.095,.576,.698],
          [.536,.077,.593,.672],[.553,0,.632,.632]],cream,{n:14,belly:pearl});
        for(const d of sides){
          eye(m,.113*d,.721,.367,.029);
          m.ellipsoid(d*.067,.651,.519,.019,.012,.013,toffee,7,4);
          vaneTip(m,[.072*d,.792,.246],[.107*d,.862,.211],[d*.102,.954,.182],
            [.033*d,.008,.013],cream,toffee);
          m.curve([[.075*d,.782,.328,.012,red],[.126*d,.723,.321,.018,red],
            [.124*d,.637,.359,.014,red],[.093*d,.584,.499,.013,red]],6);
          m.curve([[.101*d,.629,.451,.01,toffee],[.174*d,.507,.275,.012,red],
            [.124*d,.512,.059,.009,toffee]],5);
          gemOnSaddle(m,d);
        }
        for(let j=0;j<6;j++){
          const h=.811-.049*j;
          m.curve([[0,h,.261-j*.033,.037,0xe29d49],[.021,h+.041,.153-j*.032,.054,toffee],
            [.063,h,.093-j*.019,.041,0xffcc7e],[.101,h-.059,.053-j*.023,.002,toffee]],8);
        }
        for(let j=-1;j<=1;j++)
          m.curve([[0,.427,-.243,.048,toffee],[j*.059,.447,-.412,.051,0xefad59],
            [j*.08,.321+.025*j,-.539,.035,toffee],[j*.052,.317,-.653,.004,0xf4c47c]],7);
      });
    },1,0,.203*Math.sin(t*4)-hit*.14);
    return;
  }
  const train=key==='parade_train', y=train?.306:.316+.087*Math.sin(t*5);
  m.group(0,y,hit*.291,0,()=>{
    m.block(0,.064,0,.462,.292,.883,red,.073);
    if(train) {
      for(const d of sides) {
        m.group(.239*d,-.129,.017,d*1.571,()=>{
          const phase=t*5*d;
          for(let i=-1;i<=1;i++)m.group(i*.282,0,0,0,()=>{
            m.group(0,0,0,0,()=>{
              m.lathe([[-.044,0,0,dark],[-.042,.13,.13,dark],[-.031,.145,.145,red],
                [.029,.145,.145,cranberry],[.047,.126,.126,gold],[.049,.105,.105,0x612435],
                [.048,0,0,0x612435]],16,true);
            },1,1.57);
            for(let j=0;j<4;j++)m.group(0,0,.054,0,()=>m.rod(-.111,0,0,.11,0,0,.009,red,5),1,0,j*.7854);
            bead(m,0,0,.064,.041,gold);
            bead(m,.058,0,.088,.027,toffee);
          },1,0,phase);
          const a=.058*Math.cos(phase),b=.058*Math.sin(phase);
          m.rod(-.282+a,b,.089,.282+a,b,.089,.021,gold,7);
        });
      }
      m.block(0,.341,-.251,.42,.426,.273,pine);
      m.group(0,.192,.12,0,()=>{
        m.frustum(0,0,0,.185,.19,.568,cranberry,12);
        for(const u of sides)m.frustum(0,.161*u,0,.201,.201,.039,gold,12);
      },1,1.571);
      for(const d of sides)m.block(.127*d,.376,-.113,.125,.166,.046,0x96c8de);
      m.group(0,.524,-.247,0,()=>{
        const rows=[];
        for(let i=-4;i<=4;i++)rows.push(sides.map(d=>[i*.064,.092-.006*i*i,d*.188]));
        vane(m,rows,pine,gold,{camber:.026,axis:[0,1,0]});
      });
      for(const d of sides){
        m.block(.21*d,.376,-.251,.029,.217,.201,gold,.012);
        m.block(.226*d,.379,-.251,.027,.183,.166,0x41708c,.011);
        m.group(.212*d,.195,-.245,1.571*d,()=>badge(m,0,0,.019,.058,gold,6));
      }
      for(let j=-3;j<=3;j++)m.rod(j*.047,-.051,.446,j*.076,-.222,.564,.017,gold,6);
      m.rod(-.249,-.226,.564,.249,-.226,.564,.024,cranberry,8);
      m.frustum(0,.384,.241,.069,.107,.317,red,8);
      m.frustum(0,.547,.241,.137,.146,.051,gold,8);
      for(let i=0;i<3;i++) bead(m,0,.602+.074*i,.226-.066*i,.041+.019*i,pearl);
    } else {
      for(const d of sides)m.group(.171*d,.184,.06,0,()=>{
        for(let i=0;i<7;i++){
          const u=i/6;
          vaneTip(m,[0,0,.017-u*.173],[d*(.152+.057*u),.147-.094*u,-.176*u],
            [d*(.296+.146*u),.391-.417*u,-.477*u],[.024*d,.043,.068],cream,0xb2cdf9,[0,.7,.7]);
        }
      },1,0,d*(.414+.391*Math.sin(t*8)));
      for(const d of sides){
        m.group(.206*d,.146,0,1.571*d,()=>{
          vane(m,[[[-.423,-.084,0],[-.466,.166,0]],[[-.33,-.147,.012],[-.36,.204,.016]],
            [[-.083,-.161,.017],[-.096,.076,.017]],[[.241,-.131,.006],[.302,.196,.016]],
            [[.417,-.021,0],[.421,.289,0]]],red,gold);
        });
      }
      m.block(0,.313,-.164,.314,.273,.281,pine,.016);
      m.box(0,.327,-.164,.054,.312,.293,gold);
      bow(m,0,.446,-.022);
      for(const d of sides) m.sweep([[.188*d,-.164,-.395,.035,gold],[.188*d,-.167,.371,.038,gold],
        [.188*d,-.111,.496,.036,gold],[.188*d,-.034,.428,.021,gold]],6);
    }
    m.group(0,.093,.403,0,()=>{
      m.ellipsoid(0,0,0,.226,.224,.109,gold,10,6);
      face(m,.096,.043);
    });
    if(train) berries(m,0,-.053,.516);
  });
}
export function parade(m,p) {
  if(/cocoa|mint|pandan/.test(p.key)) return confections(m,p);
  if(/_post|_drum|_puff/.test(p.key)) return couriers(m,p);
  if(/_rocker|_kite|_sleigh|_train|_parcel/.test(p.key)) return toys(m,p);
  festiveFauna(m,p);
}
