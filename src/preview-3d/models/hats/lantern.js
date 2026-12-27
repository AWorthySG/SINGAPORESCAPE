import {badge,bead,ink,brass,pearl,gold,gleam,sides,tau,loop,stroke} from '../figure.js';
import {flower,leaves} from '../headwear.js';
import {crest,inlay,petal} from '../etching.js';
import {band,dome,hood,halo,plume,peaked,antlers} from './bases.js';
import {imprint} from '../../../world-3d/items/imprints.js';

function drop(m,x,y,z,p){
  m.rod(x,y,z,x,y-.117,z,.011,p.edge,6);
  bead(m,x,y-.129,z,.03,p.gem);
  m.frustum(x,y-.209,z,.034,.017,.103,p.c,8);
}
function wings(m,p,outer,high){
  for(const d of sides)m.group(.247*d,.057,.193,.744*d,()=>{
    for(let i=0;i<5;i++){
      const a=(.199+i*.307)*-d;
      const c=i%2===0?p.c:outer;
      petal(m,0,0,.004*i,.043,(high?.442:.257)-i*.029,c,a,.035*d);
      petal(m,0,0,.028+i*.002,.019,(high?.327:.156)-i*.021,p.edge,a,.021*d);
    }
    inlay(m,0,.017,.036,.046,p);
  });
}
function lamp(m,x,y,z,p,s){
  m.group(x,y,z,0,()=>{
    m.ellipsoid(0,0,0,.147,.159,.147,p.c,12,7);
    for(const d of sides)m.frustum(0,d*.136,0,.093,.093,.043,p.edge,11);
    for(let i=0;i<8;i++)m.group(0,0,0,i*tau/8,()=>{
      m.curve([[0,-.144,.062,.008,p.gem],[0,0,.148,.009],[0,.144,.062,.008]],5);
    });
    drop(m,0,-.156,0,p);
  },s);
}
function brooch(m,p,x=0,y=.089,z=.347,size=.084){
  m.ellipsoid(x,y,z,size,size,.022,p.edge,10,5);
  m.ellipsoid(x,y,z+.021,size*.854,size*.851,.011,pearl,10,4);
  imprint(m,{motif:p.mark,c:p.c,accent:p.gem},x,y,z+.032,size*.773);
}
function ears(m,p,bunny){
  for(const d of sides)m.group(.214*d,.144,.009,0,()=>{
    if(bunny){
      m.ellipsoid(0,.174,0,.074,.248,.06,pearl,10,7);
      m.ellipsoid(0,.199,.046,.044,.169,.018,0xff859b,9,6);
    }else{
      m.sweep([[0,-.041,0,.092,p.c],[0,.083,0,.117],[0,.254,0,.006]],5);
      m.tri([-.074,.071,.096],[.062,.067,.099],[.005,.201,.044],pearl);
    }
  },1,d*.137,-d*(bunny?.291:.472));
}
export function lanternCrown(m,p) {
  const {c,gem:g}=p;
  switch(p.theme){
    case 'lantern':
      dome(m,p);
      band(m,p,g);
      for(const d of sides)lamp(m,d*.412,.017,.019,p,.644);
      lamp(m,0,.302,0,p,.741);
      brooch(m,p);
      break;
    case 'kingfisher':
      band(m,p);
      wings(m,p,g,true);
      for(let i=-1;i<=1;i++)petal(m,0,.057,.342,.057,.272-.063*Math.abs(i),i?g:c,-i*.562);
      inlay(m,0,.091,.361,.069,p);
      break;
    case 'kite':
      hood(m,p);
      for(const d of sides) {
        m.tri([0,.406,.197],[.187*d,.194,.26],[0,.161,.341],d===1?c:g);
        m.tri([0,.161,.341],[.187*d,.194,.26],[.137*d,.001,.346],d===1?g:c);
        stroke(m,[[0,.406,.197],[.187*d,.194,.26],[.137*d,.001,.346],[0,.16,.341]],.009,gleam,5);
        m.curve([[d*.138,0,.345,.017,g],[d*.23,-.016,.326,.016],[d*.398,-.101,.213,.014],[d*.453,-.181,.169,.011]],6);
      }
      break;
    case 'koi':
      dome(m,p,pearl);band(m,p);
      for(let j=0;j<6;j++)m.group(0,.214-j*.016,.127-j*.058,0,()=>{
        m.frustum(0,.083,0,.054,.006,.182-j*.009,j%2?g:c,6);
      },1,-.377);
      for(const d of sides){
        m.ellipsoid(.217*d,.113,.238,.074,.074,.037,c,8,5);
        m.group(.329*d,.016,0,d*Math.PI*.5,()=>{
          for(let j=0;j<3;j++)petal(m,0,0,0,.039,.134+j*.017,j===1?g:c,d*(1.126+j*.368));
        });
      }
      brooch(m,p);
      break;
    case 'orchid':
      band(m,p,0x227459);
      leaves(m,-.264,.089,.243,.939);
      for(let i=0;i<3;i++){
        const a=.646-i*.826;
        flower(m,-.19+.125*Math.sin(a),.144+.114*Math.cos(a*2),.328,.113,i===0?p.shine:c);
      }
      drop(m,-.303,.104,.253,p);
      break;
    case 'windmill':
      dome(m,p);band(m,p);
      m.rod(0,.187,0,0,.371,.192,.024,p.edge,6);
      for(let i=0;i<5;i++)m.group(0,.376,.194,0,()=>{
        m.tri([0,0,0],[.103,.162,0],[.011,.202,.019],i%2?c:g);
        m.tri([0,0,.019],[.011,.202,.019],[-.061,.156,.061],p.edge);
      },1,0,i*tau/5);
      bead(m,0,.376,.207,.043,pearl);break;
    case 'bamboo':
      m.lathe([[.018,.494,.494,p.shadow],[.054,.505,.505,c],[.072,.492,.492,p.shine],[.309,.053,.053,c],
        [.318,0,0]],20);
      for(let j=0;j<16;j++)m.group(0,0,0,tau*j/16,()=>m.rod(0,.082,.494,0,.333,.039,.009,g,5));
      m.frustum(0,.305,0,.098,.061,.059,p.edge,9);
      for(const d of sides)drop(m,d*.429,.056,.163,p);
      break;
    case 'ferry':
      peaked(m,p);
      m.ellipsoid(0,.187,.027,.364,.081,.336,pearl,14,6);
      brooch(m,p,0,.129,.373,.096);
      break;
    case 'butterfly':
      hood(m,p,p.shadow);
      for(const d of sides)m.group(d*.278,.121,.194,d*.416,()=>{
        for(const i of [-1,1])m.group(0,0,0,0,()=>{
          m.ellipsoid(0,.108,0,.077,.156,.036,i<0?g:c,10,5);
          m.ellipsoid(0,.127,.021,.054,.103,.021,i<0?p.edge:g,8,5);
          bead(m,0,.189,.034,.021,pearl);
        },1,0,-d*(1.026+.517*i));
        m.ellipsoid(0,0,.023,.029,.084,.034,gold,7,5);
      });
      brooch(m,p);break;
    case 'pineapple':
      dome(m,p,c);band(m,p,g);
      for(let i=0;i<10;i++)m.group(0,0,0,i*tau/10,()=>{
        petal(m,0,.141,.136,.081,i%2?.394:.282,i%2?g:0x5a9134,0);
        m.rod(-.116,.075,.329,.061,.213,.176,.009,p.edge,5);
        m.rod(.116,.075,.329,-.061,.213,.176,.009,p.edge,5);
      },1,.344);
      break;
    case 'shophouse':
      dome(m,p);band(m,p,p.shadow);
      for(let j=-1;j<=1;j++)m.group(0,0,0,j*.591,()=>{
        const h=j?.109:.173;
        m.block(0,.078+.5*h,.328,.196,h,.072,j?c:g,.014);
        m.block(0,.09+h,.341,.207,.033,.101,pearl,.006);
        for(const d of sides){
          m.box(.042*d,.078+h*.415,.368,.042,h*.547,.009,p.shadow);
          m.ellipsoid(.042*d,.083+h*.652,.37,.021,.019,.008,p.shadow,7,4);
          m.box(.042*d,.078+h*.423,.373,.007,h*.54,.004,pearl);
          m.group(d*.051,.124+h,.343,0,()=>m.box(0,0,0,.132,.035,.093,brass),1,0,-.422*d);
        }
      });
      break;
    case 'hornbill':
      hood(m,p,c);
      m.lathe([[.027,.13,.104,g,.266],[.08,.098,.196,g,.304],[.133,.082,.119,pearl,.282],
        [.142,0,0,g,.281]],11,true);
      m.curve([[0,.126,.269,.079,g],[0,.215,.272,.062],[0,.241,.211,.053],[0,.209,.142,.029]],7);
      for(const d of sides)for(let j=0;j<3;j++)m.group(.422*d,.021,-.045+.056*j,d*1.341,()=>{
        petal(m,0,0,0,.052,.24-j*.023,j%2?pearl:g,d*(.824+.222*j));
      });
      break;
    case 'lotus':
      band(m,p,g);
      for(let j=0;j<12;j++)m.group(0,0,0,j*tau/12,()=>{
        petal(m,0,.03,.326,.104,j%2?.166:.281,j%2?p.shine:c,0);
        petal(m,0,.03,.354,.055,.148,j%2?c:p.shine,0);
        bead(m,0,.067,.391,.021,gold);
      });
      inlay(m,0,.094,.396,.061,p);break;
    case 'thunder':
      dome(m,p);band(m,p,gold);
      for(const d of sides)m.group(.261*d,.096,.24,d*.71,()=>{
        m.tri([-.036*d,.044,0],[.036*d,.278,0],[.072*d,.053,.04],g);
        m.tri([.104*d,.137,.026],[-.064*d,-.043,.019],[.102*d,.023,.014],g);
        m.tri([.101*d,.023,.014],[.042*d,.032,.023],[.201*d,-.128,.041],g);
      });
      brooch(m,p);
      break;
    case 'seashell':
      band(m,p);flutedShell(m,p);
      for(let i=-5;i<=5;i++)bead(m,Math.sin(.273*i)*.36,.056,Math.cos(.273*i)*.357,.03,pearl);
      drop(m,.36,.046,.106,p);break;
    case 'otter':
      hood(m,p);
      for(const d of sides){
        bead(m,d*.252,.17,.093,.083,c);
        m.ellipsoid(.258*d,.178,.153,.058,.054,.029,p.shadow,7,4);
        m.ellipsoid(.066*d,.061,.342,.096,.062,.039,0xffda99,9,5);
        for(let j=0;j<3;j++)m.rod(d*.094,.054,.384,d*.219,.006+.046*j,.388,.006,ink,5);
      }
      bead(m,0,.087,.387,.034,ink);break;
    case 'compass':
      band(m,p,p.edge);
      brooch(m,p,0,.122,.346,.136);
      for(let j=-2;j<=2;j++)if(j)m.group(0,0,0,j*.536,()=>inlay(m,0,.056,.371,.044,p));
      break;
    case 'fox':
      band(m,p,p.shadow);
      // A festival mask worn high on the forehead keeps the face readable.
      m.group(.051,.102,.204,.115,()=>{
        m.ellipsoid(0,0,0,.281,.177,.164,c,13,6);
        ears(m,p,false);
        for(const d of sides){
          m.ellipsoid(.091*d,-.044,.119,.124,.068,.043,pearl,9,5);
          m.curve([[.046*d,-.003,.171,.008,ink],[.102*d,.033,.167,.012],[.147*d,.026,.144,.008]],6);
        }
        bead(m,0,-.078,.174,.031,ink);
      },.907);
      break;
    case 'rabbit':
      dome(m,p,c);band(m,p,g);
      ears(m,p,true);
      brooch(m,p);
      break;
    case 'sunbird':
      band(m,p,c);wings(m,p,g,false);
      for(let j=-3;j<=3;j++)m.group(0,0,0,j*.293,()=>{
        petal(m,0,.05,.358,.038,.227-.021*Math.abs(j),g,-.196*j);
      });
      brooch(m,p,0,.101,.361,.071);break;
    case 'firefly':
      hood(m,p);
      for(const d of sides){
        m.curve([[.111*d,.167,.021,.024,c],[.189*d,.275,.044,.017],[.171*d,.377,.106,.013]],6);
        bead(m,.172*d,.386,.109,.056,g);bead(m,.155*d,.409,.142,.012,pearl);
      }
      brooch(m,p);
      break;
    case 'phoenix':
      band(m,p,g);wings(m,p,g,true);
      plume(m,p,.047,c);
      for(const d of sides)m.curve([[0,.071,.321,.036,c],[.032*d,.269,.203,.047],
        [.073*d,.408,.072,.029],[.016*d,.513,.011,.004]],6);
      inlay(m,0,.094,.363,.069,p);
      break;
    case 'qilin':
      dome(m,p,g);band(m,p);
      antlers(m,p,true);
      m.curve([[0,.183,.272,.063,c],[0,.309,.183,.061],[0,.455,.13,.031],[0,.539,.177,.007]],7);
      brooch(m,p);break;
    case 'eclipse':
      halo(m,p,.282,1.041);
      m.ellipsoid(0,.309,.357,.163,.163,.039,gold,16,5);
      m.ellipsoid(.041,.351,.389,.147,.147,.029,p.shadow,16,5);
      badge(m,-.124,.394,.412,.054,gleam);
      break;
    default:band(m,p);
  }
}
function flutedShell(m,p){
  for(let i=-3;i<=3;i++)m.group(.073,.041,.311,.128,()=>{
    m.ellipsoid(0,.131,0,.042,.151,.035,i%2?pearl:p.gem,9,5);
    m.rod(0,.017,.021,0,.242,.033,.007,p.edge,5);
  },1,0,i*.297);
  bead(m,.072,.052,.352,.069,p.shine);
}
