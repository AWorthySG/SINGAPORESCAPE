import {bead,badge,pearl,ink,brass,gold,gleam,sides,tau,stroke,loop} from '../figure.js';
import {flower} from '../headwear.js';
import {petal} from '../etching.js';
import {band,dome,fluff,peaked,antlers,hood,plume,halo,royal} from './bases.js';
import {bell,bow,bird,cane,cap,cookie,holly,letter,snowCrystal,cranberry,spruce,tree} from '../../../world-3d/winter/figures.js';

function bonnet(m,p,lace){
  hood(m,p);
  for(let j=-6;j<=6;j++){
    const a=j*.269;
    bead(m,.377*Math.sin(a),.014,.344*Math.cos(a),.048,lace);
  }
  bow(m,-.33,-.004,.177,.438,p.gem);
  for(const d of sides)m.curve([[d*.379,-.066,.172,.017,p.gem],[d*.419,-.173,.214,.016],[d*.436,-.351,.248,.009]],6);
}
function festivalBand(m,p){
  band(m,p,p.c);
  for(let i=0;i<12;i++)m.group(0,0,0,i*tau/12,()=>bead(m,0,.029,.37,.022,i%2?p.edge:p.gem));
}
export function holiday(m,p){
  const {c,gem:g}=p;
  switch(p.season){
    case 'santa':
      cap(m,0,.006,0,1.044,c);
      holly(m,-.229,.098,.256,.287);
      break;
    case 'reindeer':
      band(m,p,spruce);antlers(m,p,true);
      holly(m,0,.043,.347,.367);
      for(const d of sides)bell(m,.245*d,-.073,.251,.166,gold,d*.336);
      break;
    case 'elf':
      m.curve([[0,.018,0,.35,c],[-.037,.206,0,.254],[-.019,.419,0,.128],
        [.133,.507,0,.076],[.226,.387,.019,.026]],14);
      band(m,p,cranberry);
      for(let i=0;i<14;i++)m.group(0,0,0,tau*i/14,()=>{
        m.tri([-.093,.066,.351],[0,.167,.299],[.093,.066,.351],i%2?cranberry:g);
        bead(m,0,.158,.301,.016,gold);
      });
      bell(m,.239,.283,.025,.233,gold);
      break;
    case 'snowman':
      m.ellipsoid(0,.011,0,.449,.044,.409,ink,17,5);
      m.lathe([[.026,.274,.254,ink],[.139,.261,.241,ink],[.393,.293,.265,ink],[.434,.274,.246,c],[.457,0,0]],16,true);
      m.frustum(0,.114,0,.277,.269,.096,g,16);
      holly(m,.162,.142,.218,.383);snowCrystal(m,-.123,.265,.269,.19,c);
      break;
    case 'gingerbread':
      bonnet(m,p,pearl);
      m.group(0,.027,.341,0,()=>cookie(m,0,c),.346);
      for(const d of sides)bead(m,d*.224,.152,.236,.037,d>0?g:cranberry);
      break;
    case 'peppermint':
      band(m,p,cranberry);
      for(let i=0;i<10;i++)m.group(0,0,0,tau*i/10,()=>cane(m,.016,.061,.343,i%2?.233:.329,c));
      bow(m,0,.077,.394,.364,g);
      break;
    case 'nutcracker':
      peaked(m,p);
      m.lathe([[.128,.338,.311,p.shadow],[.18,.33,.31,ink],[.364,.303,.284,p.c],
        [.379,.313,.29,gold],[.421,.319,.298,c],[.435,.307,.29,c],[.437,0,0]],16);
      plume(m,p,.317,cranberry);
      for(const d of sides)stroke(m,[[.264*d,.274,.207],[.159*d,.186,.308],[0,.161,.329]],.013,gold,6);
      badge(m,0,.296,.346,.092,gold,6);
      break;
    case 'holly':
      band(m,p,spruce);
      for(let j=0;j<9;j++)m.group(0,0,0,tau*j/9,()=>holly(m,0,.056,.349,.396,c));
      bow(m,0,.044,.411,.344);
      break;
    case 'bauble':
      dome(m,p,c,1.23);
      for(const d of sides)m.group(.019*d,.121,0,0,()=>m.ellipsoid(0,0,0,.379,.141,.351,
        d===1?c:p.shadow,16,6),1,0,d*.289);
      bead(m,0,.219,.29,.121,g);
      m.frustum(0,.341,.291,.041,.041,.047,gold,7);
      loop(m,0,.373,.291,.023,.032,.009,gold,8);
      badge(m,0,.213,.411,.056,gleam);
      break;
    case 'sleigh':
      dome(m,p);band(m,p,p.edge);
      for(const d of sides){
        m.group(.343*d,.084,0,d*Math.PI/2,()=>{
          m.curve([[.182,.089,0,.019,gold],[.241,.054,0,.021],[.206,-.018,0,.022],[-.216,-.073,0,.022]],7);
          for(let j=0;j<3;j++)petal(m,-.057+.052*j,0,0,.042,.14+.024*j,j===1?pearl:g,.61);
        });
      }
      bow(m,0,.101,.351,.301,gold);
      break;
    case 'robin':
      dome(m,p,c,1.148);fluff(m,.021,pearl);
      m.group(0,.259,-.007,.529,()=>bird(m,true),.357);
      holly(m,.184,.081,.293,.281);
      break;
    case 'snowflake':
      band(m,p,g);
      for(let j=-2;j<=2;j++)m.group(0,0,0,j*.529,()=>snowCrystal(m,0,j?.117:.193,.359,j?.303:.456,g,pearl));
      break;
    case 'pudding':
      dome(m,p,c,1.169);
      m.ellipsoid(0,.226,0,.285,.087,.263,pearl,16,6);
      for(let j=0;j<12;j++)m.group(0,0,0,j*tau/12,()=>{
        m.ellipsoid(0,.19,.25,.096,.071+j%3*.017,.064,pearl,8,5);
        bead(m,0,.055,.357,.022,j%2?brass:ink);
      });
      holly(m,0,.319,.039,.481);
      break;
    case 'cracker':
      royal(m,p,9,true);
      for(let i=0;i<9;i++)m.group(0,0,0,i*tau/9,()=>badge(m,0,.102,.365,.044,gleam,5));
      break;
    case 'poinsettia':
      band(m,p,g);
      m.group(-.196,.123,.301,-.349,()=>{
        for(let i=0;i<12;i++)petal(m,0,0,i%2?.019:0,i%2?.064:.084,i%2?.199:.236,
          i%2?c:g,i*tau/12);
        flower(m,0,0,.081,.062,gold);
      });
      for(let j=0;j<3;j++)petal(m,-.113,.096,.321,.041,.307+j*.056,c,-.294*j);
      break;
    case 'carousel':
      festivalBand(m,p);
      m.frustum(0,.109,0,.311,.286,.063,c,14);
      for(let i=0;i<8;i++)m.group(0,0,0,i*tau/8,()=>{
        m.frustum(0,.257,.251,.013,.013,.261,gold,6);
        if(i%2===0){
          m.ellipsoid(0,.254,.244,.071,.036,.023,pearl,7,4);
          m.ellipsoid(.047,.305,.246,.023,.044,.021,pearl,6,4);
          m.box(.061,.334,.246,.046,.026,.04,pearl);
          for(const d of sides)m.rod(.032*d,.237,.246,.062*d,.21,.246,.01,pearl,5);
        }
        m.tri([-.114,.373,.281],[.114,.373,.281],[0,.53,0],i%2?c:g);
        bead(m,0,.369,.296,.023,gold);
      });
      bead(m,0,.535,0,.045,gold);
      break;
    case 'penguin':
      hood(m,p,c);
      for(const d of sides){
        m.ellipsoid(.118*d,.114,.28,.112,.113,.044,pearl,10,5);
        m.curve([[.061*d,.105,.326,.008,ink],[.114*d,.143,.337,.011],[.158*d,.104,.329,.009]],6);
      }
      m.tri([-.085,.084,.326],[.085,.084,.326],[0,-.002,.454],g);
      break;
    case 'post':
      peaked(m,p);
      m.group(0,.071,.356,0,()=>letter(m),.237);
      break;
    case 'choir':
      bonnet(m,p,0xffdda2);
      for(let j=-1;j<=1;j++){
        const x=j*.118,y=.074+j*.037;
        m.ellipsoid(x,y,.344,.038,.022,.016,gold,8,4);
        m.rod(x+.026,y,.348,x+.026,y+.111,.332,.009,gold,6);
        m.rod(x+.026,y+.111,.332,x+.076,y+.089,.319,.01,gold,6);
      }
      break;
    case 'evergreen':
      m.frustum(0,.071,0,.363,.189,.208,c,12);
      tree(m,0,-.113,0,.876,true,c);
      band(m,p,gold);
      break;
    case 'polar':
      hood(m,p,pearl);
      for(const d of sides){
        bead(m,.275*d,.212,.018,.109,pearl);
        m.ellipsoid(.276*d,.219,.091,.056,.052,.023,0xff9782,8,4);
      }
      m.ellipsoid(0,.064,.327,.119,.066,.043,0xf1ddbd,10,5);
      m.ellipsoid(0,.091,.372,.048,.031,.021,ink,8,5);
      break;
    case 'globe':
      dome(m,p);band(m,p,g);
      m.frustum(0,.233,0,.191,.214,.076,gold,15);
      m.ellipsoid(0,.284,0,.198,.035,.181,pearl,15,5);
      tree(m,0,.236,0,.351);
      for(let i=0;i<4;i++)m.group(0,0,0,i*tau/8,()=>{
        m.curve([[-.148,.265,0,.008,g],[-.187,.398,0,.009],[-.13,.537,0,.009],
          [0,.595,0,.009],[.13,.537,0,.009],[.187,.398,0,.009],[.148,.265,0,.008]],6);
        bead(m,.184,.365+i*.032,0,.021,pearl);
      });
      snowCrystal(m,0,.081,.352,.171,g);
      break;
    case 'bells':
      dome(m,p,spruce);festivalBand(m,p);
      for(let i=-2;i<=2;i++)m.group(0,0,0,i*.561,()=>bell(m,0,-.034,.367,.201,c,i*.117));
      bell(m,0,.246,0,.367,c);
      bow(m,0,.391,.032,.291,g);
      break;
    case 'star':
      halo(m,p,.278,1.031);
      for(let i=0;i<8;i++)m.group(0,0,0,i*tau/8,()=>badge(m,0,.297,.36,i?.071:.166,i?g:c,5));
      break;
    default:festivalBand(m,p);
  }
}
