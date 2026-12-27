import {rig,joint,sides,dark,cream,brass,gold,gleam,red,gem,loop} from './forms.js';
import {sculpture,coronet,frown,gaze,tuft,rouge,ink} from './finish.js';

const fur=0xa8582a,tan=0xcf7531,tip=0xe59a45,chin=0xffdda3;
const paw=0xf9b17f,fold=0x81412b,cut=0xf69381;
const straps=0x273150,canvas=0x374f5e,buckle=0x6c4537;
function satchel(m,bare) {
  // Staggered pockets of scavenged supplies are tucked inside a rounded
  // canvas holdall, with the flask and fruit hanging from its handles.
  m.block(0,0,0,.418,.284,.246,canvas,.067);
  m.block(0,.121,0,.443,.089,.27,straps,.035);
  if(!bare){
    m.group(-.06,.175,.016,.313,()=>{
      m.ellipsoid(-.063,.039,0,.087,.079,.081,red,11,6);
      m.ellipsoid(-.082,.074,.052,.021,.017,.01,0xf58168,6,4);
      m.rod(-.064,.084,0,-.036,.144,0,.01,buckle,6);
      m.ellipsoid(0,.105,.007,.053,.017,.031,0x6ca938,8,5);
    },1,0,.19);
    for(let j=0;j<3;j++)m.group(.035+j*.044,.182,.037-j*.057,0,()=>{
      m.curve([[-.009,-.032,.024,.026,brass],[.018,.007,.012,.034,gold],
        [.098,.033,.011,.028,gleam],[.124,.075,.008,.014,0xd3812e]],8);
    },1,.157*j,.132*j);
  }
  for(const d of sides){
    m.block(d*.089,-.031,.143,.145,.132,.038,buckle,.015);
    m.block(d*.089,.014,.171,.158,.048,.028,fur,.01);
    m.block(d*.089,-.015,.194,.046,.061,.018,gold,.006);
    m.block(d*.089,-.008,.209,.019,.024,.008,brass,.002);
    m.curve([[.173*d,.122,-.113,.018,brass],[.164*d,.211,-.011,.023,tan],
      [.149*d,.146,.088,.021,brass],[.16*d,.113,.139,.019,tan]],8);
    if(!m.coarse)for(let i=-3;i<=3;i++) m.rod(.054*i,.093,.138,.054*i+.023,.093,.138,.004,gold,4);
  }
  m.group(-.211,-.008,.052,.1,()=>{
    m.lathe([[-.104,.031,.031,straps],[-.087,.046,.046,0x3975ae],[.047,.047,.047,0x82dafa],
      [.064,.032,.032,straps],[.084,.032,.032,gold],[.094,.036,.036,gold],[.117,.033,.033,gold],[.119,0,0]],10);
    m.frustum(0,-.014,0,.048,.048,.046,cream,10);
  },1,.33,-.258);
  loop(m,0,.133,.141,.167,.036,.013,buckle,14);
}
function head(m,p){
  for(const d of sides)for(let j=0;j<4;j++){
    tuft(m,d*.204,.112-.056*j,.044,.767,d,fur,tip,-d*(1.126+.307*j));
  }
  sculpture(m,'macaque/head',q=>{
    q.ellipsoid(0,.002,-.009,.242,.22,.236,fur,15,9);
    for(const d of sides) {
      q.group(.222*d,.05,-.036,d*.6,()=>{
        q.ellipsoid(0,0,0,.107,.127,.063,tip,12,6);
        q.ellipsoid(0,.007,.036,.084,.096,.036,paw,11,7);
        q.ellipsoid(0,.014,.057,.062,.078,.024,cut,10,6);
        q.ellipsoid(-.021*d,-.023,.083,.041,.042,.016,paw,7,5);
      });
      for(let j=0;j<4;j++)q.curve([[.159*d,.117-j*.061,-.066,.066,fur],
        [.186*d,.098-j*.066,-.141,.072,tan],[.19*d,.096-j*.056,-.203,.051,tip],
        [.216*d,.091-j*.049,-.314,.007,fur]],8);
      q.ellipsoid(.091*d,.009,.142,.139,.164,.089,chin,13,8);
      gaze(q,d*.104,.027,.221,.039,1.17,ink,.329);
      q.curve([[.024*d,.063,.245,.014,fold],[.094*d,.082,.241,.027,tan],
        [.155*d,.128,.188,.029,tip],[.192*d,.153,.124,.004,fur]],7);
    }
    q.ellipsoid(0,-.069,.202,.172,.109,.114,chin,15,9);
    for(const d of sides){
      q.ellipsoid(d*.021,-.034,.316,.012,.009,.005,ink,6,4);
    }
    for(let i=-2;i<=2;i++)tuft(q,.053*i,.122,.076-.021*i*i,.536,Math.sign(i)||1,tan,tip,-.286*i);
    q.group(0,.217,.011,0,()=>coronet(q,.105,red),1,-.071,-.106);
  });
  const open=p.drive;
  if(open<.096)frown(m,0,-.102,.296,.071);
  else {
    m.ellipsoid(0,-.111,.295,.076,.018+open*.043,.033,dark,11,7);
    for(const d of sides)m.frustum(d*.051,-.096,.319,.001,.014,.047,cream,6);
    m.ellipsoid(0,-.151,.313,.047,.017,.013,rouge,10,6);
  }
  joint(m,p,2,.169,-.067,.198,.093,chipped=>{
    for(const d of sides) {
      const bulge=chipped?.61:1;
      m.ellipsoid(d*.137,-.073,.176,.083,.076*bulge,.083*bulge,chipped?chin:paw,10,6);
      if(!chipped)m.ellipsoid(d*.171,-.077,.237,.029,.023,.013,cut,8,4);
    }
  });
}
function arm(m,p,d,y){
  const forward=d===1;
  const jab=forward?p.drive:0,brace=forward?p.prep:0;
  const px=d*(.164+brace*.167+jab*.066),py=y-.087+.037*d+.128*jab+.172*brace;
  const pz=.389+(forward?.065:0)+.332*jab-brace*.261;
  const ox=d*(.282+.044*brace),oy=y+.059;
  joint(m,p,0,ox,oy,.061,.166,hurt=>{
    const radius=hurt?.113:.141;
    m.ellipsoid(ox,oy,.041,radius,.147,radius,tan,12,8);
    for(let j=0;j<(hurt?2:4);j++){
      const a=.074-j*.058;
      m.curve([[d*.247,oy+a,.061,.069,fur],[d*.353,oy+a-.03,.05,.061,tan],
        [d*(hurt?.365:.424),oy+a-.056-j*.011,-.042,.004,tip]],7);
    }
  });
  const ex=d*(.321+.051*brace-.033*jab),ey=y-.097+.075*jab;
  m.curve([[ox,oy,.054,.109,tan],[ex,ey,.147+2*jab*.088,.116,fur],
    [px+d*.061,(ey+py)*.53,pz-.108,.102,tan],[px,py,pz,.074,tip]],11);
  joint(m,p,1,px,py,pz,.112,broken=>{
    m.group(px,py,pz,.566*d,()=>{
      m.ellipsoid(0,0,0,.099,.086,.076,paw,11,7);
      for(let i=0;i<4;i++){
        const x=-.06+i*.038;
        m.ellipsoid(x,.005+.012*Math.sin(i),.056,.028,.052,.034,chin,9,5);
      }
      m.ellipsoid(-d*.061,.052,.022,.052,.043,.062,paw,10,6);
    },broken?.684:1,jab*1.1,.625*d);
  });
}
function monkey(m,p){
  const {beat,drive,step,t,prep}=p;
  const y=.488+.016*beat-.071*prep+.039*Math.abs(step);
  const sway=.103*Math.sin(2.93*t);
  const end=-.41+sway;
  m.curve([[0,.343,-.202,.098,fold],[-.211,.266,-.416,.088,fur],
    [-.453,.216,-.375,.078,tan],[-.529,.331,-.264,.068,tip],
    [-.51,.476,-.243,.069,tan],[end,.674,-.356,.064,tan],
    [end-.043,.847,-.309,.066,tip],[end-.164,.887,-.247,.068,tan],
    [end-.203,.801,-.203,.056,fur],[end-.169,.769,-.17,.016,fold]],11);
  m.ellipsoid(0,y-.129,-.076,.274,.309,.278,fur,14,9);
  m.ellipsoid(0,y+.026,-.02,.306,.227,.267,tan,14,8);
  m.ellipsoid(0,y-.089,.112,.207,.233,.161,chin,11,7);
  for(const d of sides){
    const stepY=.086*Math.max(0,d*step);
    const x=.247*d,z=.019+.104*d*step-.073*d*drive;
    m.ellipsoid(.198*d,y-.222,-.102,.129,.178,.145,tan,11,6);
    m.curve([[.182*d,y-.139,-.127,.116,tan],[.235*d,y-.208,z,.106,tan],
      [x,.149+stepY,z-.051,.079,fur],[x,.066+stepY,z,.065,paw]],10);
    m.ellipsoid(x,.057+stepY,z,.106,.058,.123,paw,10,6);
    for(let j=0;j<4;j++){
      const u=d*(.044*j-.061),height=.051-.003*j;
      m.ellipsoid(x+u,height+stepY,z+.075-.017*j,.031,height,.106-.011*j,chin,8,5);
    }
  }
  m.group(-.057*drive,y-.126+.035*drive,.281,p.step*.12-.174*drive,()=>{
    sculpture(m,'macaque/bag/'+p.spent,q=>satchel(q,p.spent));
  },1,-.051-.208*prep,-.068-.225*drive);
  arm(m,p,-1,y);arm(m,p,1,y);
  m.group(.038*drive,y+.283+.014*beat+.044*prep,.07+.131*drive,.09*step-.172*drive,
    ()=>head(m,p),1,-.099-.063*drive+.219*prep,-.056*beat);
}
export const alpha=rig(monkey,1.213,1.12,fur,tan,gold);
