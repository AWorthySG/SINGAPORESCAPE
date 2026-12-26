import {bead,loop,shade,hoop,ink,slate,pearl,silver,steel,glass,sky,
  pine,jade,red,jute,wood,teak,cedar,brass,gold,sides,tau} from './materials.js';

function loaf(m,pack,bun){
  if(pack){
    const i=bun?0xf5cf72:0xc08443;
    m.lathe([[.036,0,0,teak],[.039,.294,.187,wood],[.077,.327,.209,i],
      [.336,.408,.259,shade(i,1.092)],[.397,.423,.274,jute],[.446,.404,.26,i],
      [.409,.389,.247,wood],[.061,.26,.177,teak]],8);
    for(const d of sides)m.group(.34*d,.272,0,0,()=>{
      m.box(0,0,0,.017,.318,.143,shade(i,.8));
    },1,0,-.191*d);
    m.ellipsoid(0,.234,.238,.122,.128,.031,pearl,11,5);
    for(let j=-1;j<=1;j++)m.group(0,.223,.271,0,()=>m.ellipsoid(0,.012,0,.022,.069,.007,pine,8,5),1,0,.792*j);
  }
  const y=pack?.451:.266;
  m.group(0,y,0,0,()=>{
    const w=bun?.285:.402;
    m.lathe([[-.172,0,0,teak],[-.161,w*.764,.203,wood],[-.084,w,.25,0xb9541c],
      [.081,w,.243,0xce6824],[.17,w*.786,.184,0xe98935],[.234,w*.464,.126,0xf09a42],[.258,0,0,jute]],15,true);
    if(bun){
      for(let j=0;j<31;j++){
        const a=j*2.4,r=.211*Math.sqrt(j/31);
        m.ellipsoid(r*Math.sin(a),.266-r*r*2.597,r*Math.cos(a),.009,.008,.022,pearl,6,3);
      }
    }else for(let j=-1;j<=1;j++)m.group(j*.144,.239-j*j*.008,0,.414,()=>{
      m.curve([[0,-.142,-.227,.009,0xf9c671],[0,-.046,-.137,.028],[0,0,.013,.037],[0,-.04,.129,.03],[0,-.123,.231,.008]],7);
    });
  },1,pack?.376:.061,-.072);
}
function pantry(m,noodles){
  if(noodles){
    m.block(0,.356,0,.515,.562,.207,0xe74922,.056);
    for(const d of sides){
      m.box(0,.356+d*.291,0,.54,.079,.041,gold);
      for(let j=-5;j<=5;j++)m.box(j*.046,.356+d*.302,.001,.017,.047,.051,0xf78f18);
      m.box(0,.507,d*.106,.439,.053,.013,jute);
      m.box(0,.434,d*.106,.244,.011,.013,pearl);
    }
    m.ellipsoid(0,.211,.107,.168,.072,.013,pearl,12,6);
    m.ellipsoid(0,.256,.122,.169,.031,.009,teak,12,5);
    for(let i=-3;i<=3;i++)m.curve([[.034*i,.264,.138,.009,gold],[.034*i-.027,.302,.145,.009],
      [.034*i+.011,.36,.153,.009],[.034*i-.018,.397,.157,.007]],5);
    m.rod(-.132,.378,.154,.231,.438,.169,.009,teak,5);
    m.rod(-.133,.398,.153,.222,.481,.169,.009,teak,5);
    for(let i=0;i<5;i++)m.box(-.19,.171+.041*i,.087,.026,.019,.069,pine);
  }else{
    m.frustum(0,.335,0,.243,.243,.601,0x308aa2,20);
    for(const y of [.063,.551])m.frustum(0,y,0,.249,.249,.078,red,20);
    m.frustum(0,.641,0,.24,.24,.028,steel,20);
    for(const y of [.046,.642])hoop(m,0,y,0,.241,.016,silver,18);
    hoop(m,0,.663,0,.181,.006,slate,18);
    m.group(0,.667,0,0,()=>loop(m,0,0,0,.038,.08,.013,silver,10),1,1.548);
    m.ellipsoid(0,.301,.224,.207,.183,.039,0x23324f,12,6);
    for(let j=0;j<8;j++)m.group(0,.299,.266,0,()=>{
      m.ellipsoid(0,.098,0,.023,.051,.014,j%2?0xf37633:0xe99241,8,4);
    },1,0,j*tau/8);
    m.box(0,.293,.281,.179,.019,.018,pearl);
    m.box(0,.452,.238,.248,.019,.028,jute);
  }
}
function apparel(m,id) {
  if(id==='rescue_shirt'){
    m.group(0,.252,0,0,()=>{
      m.block(0,0,0,.593,.783,.14,0x4e92c7,.037);
      for(const d of sides){
        m.block(.235*d,-.017,-.049,.291,.521,.131,0x3276a6,.036);
        m.block(.269*d,-.078,.017,.106,.179,.112,0x77c1df,.018);
        m.tri([0,.212,.129],[d*.17,.187,.083],[d*.153,.367,.081],pearl);
        m.tri([0,.212,.129],[d*.153,.367,.081],[0,.392,.121],0xb4deee);
      }
      m.box(0,-.077,.075,.033,.601,.016,0x87cee3);
      m.block(.137,.031,.081,.155,.146,.019,0x68a9cf,.009);
      m.box(.136,.103,.096,.155,.024,.014,pearl);
      for(let j=-2;j<=2;j++)bead(m,0,j*.117+.017,.096,.016,pearl);
      m.ellipsoid(0,.357,.076,.133,.058,.034,0x2b5d87,12,5);
    },1,-1.018);
  }else if(id==='rescue_bag'){
    m.curve([[-.331,.341,-.034,.032,teak],[-.357,.672,.009,.03],
      [-.188,.848,.044,.037],[.177,.817,.027,.033],[.361,.612,.023,.027],[.327,.346,-.017,.034]]);
    m.block(0,.293,0,.683,.491,.263,teak,.042);
    m.block(0,.262,.059,.63,.392,.278,cedar,.034);
    m.block(0,.4,.107,.677,.297,.244,wood,.036);
    m.box(0,.271,.233,.624,.022,.023,jute);
    for(const d of sides){
      m.block(.221*d,.285,.234,.073,.349,.038,teak,.015);
      loop(m,.221*d,.221,.259,.052,.061,.013,gold,8);
      m.box(.221*d,.199,.264,.018,.065,.016,brass);
      for(let j=0;j<4;j++)bead(m,d*(.038+.043*j),.462,.236,.008,jute);
    }
  }else{
    for(const d of sides)m.group(.161*d,0,d*.076,.186*d,()=>{
      m.ellipsoid(0,.065,.013,.139,.049,.367,ink,13,5);
      m.ellipsoid(0,.098,.016,.149,.059,.373,pearl,12,6);
      m.ellipsoid(0,.151,.037,.141,.098,.337,0x217277,12,6);
      m.ellipsoid(0,.221,-.142,.127,.106,.166,pine,10,5);
      m.ellipsoid(0,.301,-.158,.095,.036,.114,ink,10,5);
      m.ellipsoid(0,.148,.272,.123,.063,.103,0x337484,9,5);
      for(let i=-1;i<=1;i++)m.group(i*.132,.144,.052,0,()=>m.box(0,0,0,.021,.101,.06,gold),1,-.46);
      for(let i=0;i<4;i++){
        for(const k of sides)m.rod(k*.077,.257-.012*i,-.033+i*.051,0,.277-.011*i,-.033+(i+.554)*.051,.009,pearl,5);
      }
    });
  }
}
function cooker(m,open){
  m.lathe([[0,0,0,ink],[.027,.268,.268,ink],[.093,.278,.278,silver],[.139,.347,.347,pearl],
    [.423,.351,.351,0x2f8a8c],[.472,.35,.35,ink],[.493,.32,.32,steel],[.493,.302,.302,ink],
    [.244,.284,.284,slate],[.184,.17,.17,ink],[.181,0,0,ink]],22,true);
  for(const d of sides)m.block(.354*d,.429,0,.177,.066,.204,ink,.03);
  m.block(0,.283,.348,.232,.196,.061,0x408f99,.024);
  m.block(0,.244,.386,.107,.073,.042,ink,.013);
  m.block(0,.247,.413,.092,.054,.074,pearl,.011);
  for(let i=-1;i<=1;i+=2)bead(m,i*.042,.328,.382,.018,i<0?red:limeIndicator);
  m.group(0,.498,-.309,0,()=>{
    m.ellipsoid(0,.016,.309,.339,.047,.339,silver,18,6);
    hoop(m,0,.009,.309,.336,.018,ink,20);
    m.frustum(0,.062,.309,.149,.094,.067,ink,12);
    m.block(0,.126,.313,.207,.079,.102,0x2a8a84,.03);
    m.frustum(0,-.031,.309,.109,.099,.043,slate,11);
  },1,open?-1.7:0);
}
const limeIndicator=0x8bdf57;
function punnet(m){
  m.block(0,.069,0,.601,.073,.391,0xb3d4dc,.024);
  for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){
    const x=i*.109,z=j*.118;
    const c=shade(0x823285,.84+.109*((i+j+3)%4));
    bead(m,x,.184,z,.088,c);
    if((i+j)%2===0)bead(m,x*.846,.298,z*.794,.087,shade(c,.901));
    else bead(m,x+.037,.241,z+.056,.016,0xc379c6);
  }
  // The ridged lower tray and clear lid are outlined, keeping the
  // individual loose grapes visible on small low-effects screens.
  for(const d of sides){
    m.box(.316*d,.124,0,.014,.094,.424,0xc9dbe2);
    m.box(0,.124,.213*d,.627,.094,.014,0x93c2cf);
    m.box(.348*d,.242,0,.031,.031,.506,sky);
    m.box(0,.242,.246*d,.706,.031,.031,sky);
    m.box(.307*d,.416,0,.013,.018,.411,pearl);
    m.box(0,.416,.207*d,.607,.018,.013,pearl);
    for(const j of sides){
      m.rod(d*.296,.115,j*.199,d*.351,.246,j*.251,.014,silver,5);
      m.rod(d*.351,.246,j*.251,d*.306,.423,j*.206,.011,pearl,5);
    }
    for(let i=-3;i<=3;i++)m.rod(.078*i,.123,.213*d,.078*i,.239,.242*d,.008,sky,4);
  }
  m.box(-.078,.418,0,.169,.011,.417,0xffdda1);
  m.ellipsoid(-.078,.429,.044,.113,.012,.113,pine,10,3);
  for(let j=0;j<3;j++)bead(m,-.078+.046*Math.sin(j*tau/3),.434,.042+.046*Math.cos(j*tau/3),.032,pearl);
}
function screen(m,lit,evening=false){
  m.block(0,0,0,.941,.57,.074,ink,.021);
  m.box(0,0,.037,.879,.499,.012,lit?evening?0x474884:0x2e94bb:0x243149);
  if(lit){
    m.box(0,-.161,.047,.871,.169,.007,0x165173);
    m.ellipsoid(.211,.093,.048,.079,.079,.009,evening?pearl:0xffcc43,13,6);
    if(evening){
      m.ellipsoid(.235,.107,.058,.069,.069,.009,0x474884,13,6);
      for(let i=0;i<14;i++)bead(m,.032*i-.209,.159+.045*Math.cos(i*3.86),.058,.007,pearl);
    }
    for(let i=0;i<15;i++){
      const h=.051+((i*7+3)%9)*.019;
      m.box(-.376+.053*i,h*.5-.118,.057,.054,h,.009,i%3?0x174760:0x343e62);
      for(let k=0;k<h/.058;k++)m.box(-.37+i*.053,k*.053-.082,.064,.014,.017,.006,k%2?sky:gold);
    }
    for(let j=0;j<7;j++)m.box(.221+.021*Math.cos(2*j),-.126-.017*j,.057,.095-.009*j,.009,.01,j%2?gold:glass);
    for(let i=-1;i<2;i++)m.box(i*.057-.232,.019,.066,.032,.211,.013,pearl);
    m.ellipsoid(-.229,.126,.078,.132,.021,.027,jute,12,5);
  }else m.quad([-.397,.234,.044],[-.228,-.236,.044],[-.091,-.236,.044],[-.259,.234,.044],0x35415a);
  m.box(.365,-.262,.041,.046,.008,.011,lit?glass:red);
  for(const d of sides)m.box(d*.128,0,-.046,.034,.251,.032,slate);
}
function computer(m,id,on) {
  if(id==='rescue_tv'){
    m.group(0,.403,0,0,()=>screen(m,on,true));
    for(const d of sides)m.rod(d*.286,.161,0,d*.378,.038,.062,.022,ink);
    m.group(.266,.041,.26,.669,()=>{
      m.block(0,0,0,.109,.06,.346,ink,.015);
      for(let i=0;i<7;i++)for(const d of sides)m.box(.021*d,.031,-.129+.041*i,.022,.012,.017,i?pearl:red);
    });
  }else if(id==='rescue_laptop'){
    m.block(0,.053,0,.934,.073,.624,slate,.017);
    m.box(0,.08,0,.903,.028,.61,silver);
    for(let i=0;i<5;i++)for(let j=0;j<13;j++)
      m.box((j-6)*.061,.103,-.205+i*.063,.054,.023,.053,i===4&&j>3&&j<9?0x394353:ink);
    m.block(0,.093,.211,.288,.019,.134,steel,.01);
    m.group(0,.16,-.267,0,()=>m.group(0,.287,0,0,()=>screen(m,on)),1,on?-.267:1.553);
  }else if(id==='rescue_power_bank'){
    m.group(0,.374,0,.06,()=>{
      m.block(0,0,0,.417,.713,.124,0x298f9d,.034);
      m.block(0,.293,0,.396,.116,.128,ink,.024);
      for(let j=-1;j<2;j++)m.box(.115*j,.352,0,.086,.012,.045,slate);
      for(let j=0;j<4;j++)bead(m,j*.049-.071,.293,.066,.012,on?limeIndicator:slate);
      m.tri([.011,.186,.066],[-.082,-.012,.066],[.039,.024,.067],gold);
      m.tri([-.029,.076,.066],[.082,.077,.066],[-.031,-.133,.066],gold);
    },1,-.322);
    m.curve([[.201,.131,.208,.012,ink],[.409,.182,.109,.021],[.44,.223,-.227,.023],[.129,.437,-.293,.021]],7);
    m.box(.199,.143,.227,.066,.031,.101,silver);
  }else{
    m.block(0,.161,-.117,.846,.226,.402,ink,.03);
    m.block(0,.222,-.114,.864,.062,.426,slate,.019);
    m.box(-.099,.153,.094,.48,.037,.016,0x0d1421);
    m.box(.31,.183,.092,.103,.018,.017,on?glass:slate);
    m.group(.047,.234,.234,0,()=>{
      m.ellipsoid(0,0,0,.279,.142,.091,silver,14,6);
      for(const d of sides){
        m.sweep([[d*.188,.059,0,.107,steel],[d*.221,-.041,.011,.104],[d*.273,-.191,.071,.056]],9);
        m.ellipsoid(d*.077,-.037,.075,.058,.054,.038,ink,10,5);
      }
      for(let i=0;i<4;i++)bead(m,.18+.043*Math.sin(i*tau/4),.021+.041*Math.cos(i*tau/4),.091,.022,[jade,red,gold,glass][i]);
      for(let i=0;i<2;i++)m.box(-.173,.017,.097,i?.12:.034,i?.034:.114,.022,ink);
    },1,-.553);
  }
}
export function reclaimed(m,id,active=true) {
  switch(id){
    case 'bread':case 'rescue_bread':case 'rescue_bun':return loaf(m,id!=='bread',id==='rescue_bun');
    case 'rescue_grapes':return punnet(m);
    case 'rescue_beans':case 'rescue_noodles':return pantry(m,id==='rescue_noodles');
    case 'rescue_shirt':case 'rescue_shoes':case 'rescue_bag':return apparel(m,id);
    case 'rescue_rice_cooker':return cooker(m,!active);
    default:return computer(m,id,active);
  }
}
