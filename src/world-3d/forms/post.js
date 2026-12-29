import {vane,vaneTip} from '../creatures/vanes.js';
import {iris,cheek,gold,pearl,sides} from '../creatures/shapes.js';
import {bead,rigid} from '../../preview-3d/models/figure.js';
import {surface,finish} from '../../preview-3d/surfaces.js';

const cream=0xfff7df,icing=0xfffafa,red=0xcb283d,cranberry=0x92203a,
  blue=0x18427b,ink=0x1b233d,shadow=0xadc2e6,brown=0x774027,leather=0xaa5933,orange=0xe47624;

function bill(m,z,open){
  m.sweep([[0,0,z-.034,.061,orange],[0,.017,z+.026,.064,gold],
    [0,.002,z+.091,.029,gold],[0,-.01,z+.108,0,orange]],9,true);
  m.group(0,-.019,z,0,()=>{
    m.sweep([[0,0,-.016,.049,cranberry],[0,-.009,.027,.039,orange],[0,.023,.087,.006,orange]],8,true);
    m.ellipsoid(0,.012,.031,.042,.019,.051,cranberry,8,5);
  },1,.079+.501*open);
}
function face(m,eyes,head){
  for(const d of sides){
    m.group(eyes*d,.019,head,d*.459,()=>{
      m.ellipsoid(0,0,0,.051,.064,.017,ink,12,6);
      iris(m,-.007*d,.007,.009,.046,brown,icing,.838);
      cheek(m,.024*d,-.069,-.006,.039);
    });
  }
}

function mail(m){
  m.block(0,0,0,.218,.139,.029,cream,.011);
  for(const d of sides){
    m.rod(d*.098,.062,.018,0,-.009,.018,.008,leather,6);
    m.rod(d*.094,-.059,.018,d*.032,.027,.018,.003,gold,5);
  }
  bead(m,0,-.007,.026,.022,red);
}

function postBag(m){
  m.block(0,0,0,.221,.193,.129,brown,.047);
  m.block(0,.023,.033,.218,.157,.093,leather,.032);
  m.block(0,.034,.078,.061,.097,.024,brown,.012);
  m.block(0,.017,.091,.071,.043,.019,gold,.008);
  m.block(0,.017,.101,.039,.026,.009,leather,.003);
  for(const d of sides)for(let i=0;i<4;i++)bead(m,.087*d,.059-.027*i,.077,.005,gold);
}

function postCap(m){
  m.lathe([[.11,.229,.174,ink],[.139,.257,.217,ink],[.164,.262,.219,gold],
    [.174,.266,.224,ink],[.204,.317,.263,blue],[.252,.289,.231,blue],
    [.271,.149,.137,blue],[.27,0,0,blue]],18,true,true);
  m.ellipsoid(0,.127,.187,.231,.024,.159,ink,16,5);
  m.group(0,.21,.261,0,()=>{
    m.block(0,0,0,.123,.077,.021,gold,.011);
    for(const d of sides)m.rod(d*.054,.033,.011,0,-.003,.016,.006,brown,6);
  });
}

export function penguin(m,p){
  const {hit,step}=p;
  const sway=.129*step;
  for(const d of sides){
    const v=step*d;
    m.group(.121*d,.057+.091*Math.max(0,v),.033+.146*v,d*.239,()=>{
      m.ellipsoid(0,0,.041,.086,.049,.134,gold,10,6);
      for(let j=-1;j<=1;j++)m.ellipsoid(j*.056,-.019,.117,.037,.029,.066,orange,8,5);
    },1,-.243*v);
  }
  m.group(0,.343+.044*Math.abs(step),.039*hit,-sway,()=>{
    m.lathe([[-.299,0,0,blue],[-.252,.158,.146,ink],[-.163,.222,.212,blue],
      [-.038,.261,.227,blue],[.087,.218,.21,blue],[.197,.166,.148,ink],[.217,0,0,blue]],
      18,true,true);
    m.ellipsoid(0,-.054,.127,.187,.209,.119,cream,15,9);
    for(let j=-1;j<=1;j++){
      vaneTip(m,[0,-.103,-.083],[.049*j,-.127,-.227],[.143*j,-.216,-.367],
        [.089,.029,.013],blue,ink,[0,1,0]);
    }
    m.group(0,.229,.022,0,()=>{
      m.ellipsoid(0,0,-.011,.231,.214,.211,blue,17,9);
      for(const d of sides)m.ellipsoid(.073*d,-.02,.117,.132,.147,.099,icing,12,8);
      face(m,.109,.207);
      bill(m,.229,hit);
      surface(m,finish.cloth,()=>rigid(m,'postman hat',postCap,m.coarse));
    },1,-.029-.207*hit,sway);
    // Right flipper supports the envelope. Its two faces taper into
    // one another at the shoulder and at the tip.
    const v=.167+.184*hit;
    vane(m,[[[.126,.024,-.094],[.116,.109,.073]],[[.216,-.02,-.093],[.226,.158,.091]],
      [[.312,.029,.04],[.341,.177,.133]],[[.303,v-.062,.136],[.414,v+.101,.184]],
      [[.351,v+.022,.22],[.364,v+.041,.234]]],ink,blue,{camber:.051});
    m.group(.393,v+.061,.226,.216,()=>rigid(m,'wax seal',mail,m.coarse),1,-.129,.494-.371*hit);
    m.group(-.171,.099,-.019,-.211,()=>{
      m.sweep([[0,0,0,.084,blue],[-.108,-.037,-.054,.091,blue],
        [-.221,-.084,-.173,.059,ink],[-.271,-.136,-.247,.003,blue]],9,true);
    },1,.221*hit,-.436*step);
    m.curve([[-.243,-.114,.139,.032,leather],[-.087,-.071,.241,.031,leather],
      [.091,.037,.241,.033,brown],[.167,.159,.107,.029,brown],
      [.159,.146,-.131,.032,leather],[-.054,.023,-.229,.032,leather],
      [-.237,-.111,-.083,.031,leather],[-.237,-.133,.089,.026,brown]],8);
    m.group(-.246,-.127+.031*step,.126,-.639,()=>rigid(m,'post bag',postBag,m.coarse),1,.271*hit,.214*step);
  },1,.237*hit,.143*step);
}

function beanie(m){
  m.lathe([[.077,.213,.199,blue],[.122,.242,.213,blue],[.164,.247,.226,cream],
    [.204,.246,.226,red],[.244,.211,.187,red,-.018,0,-.031],
    [.298,.116,.117,cranberry,-.031,0,-.097],[.333,0,0,red,-.054,0,-.139]],19,true,true);
  for(let j=0;j<18;j++){
    const a=j*.349;
    m.curve([[.231*Math.sin(a),.203,.212*Math.cos(a),.009,j%3?0xe95453:cream],
      [.179*Math.sin(a)-.046,.269,.171*Math.cos(a)-.019,.009,j%3?red:cream],
      [.039*Math.sin(a)-.114,.321,.041*Math.cos(a)-.041,.004,cranberry]],5);
  }
  for(let i=0;i<12;i++)bead(m,-.167+.063*Math.sin(2.4*i),.325+.074*Math.cos(i*1.67),
    -.054+.062*Math.cos(i*2.4),.057,cream);
  for(let i=0;i<6;i++)m.group(0,.171,.234,0,()=>{
    m.rod(0,0,0,0,.056,0,.008,icing,5);
    for(const d of sides)m.rod(0,.03,0,.016*d,.044,0,.005,icing,5);
  },1,0,i*1.047);
}

function feather(m,d){
  for(let k=0;k<5;k++){
    const f=k/4,w=.352-.094*f,y=.264-.34*f;
    const rows=[[[0,-.031,0],[0,.044,0]],[[.153*d,.061-.171*f,-.029],[.132*d,.197-.214*f,0]],
      [[(w-.086)*d,y-.048,-.063],[(w-.101)*d,y+.069,-.064]],
      [[(w-.008)*d,y-.01,-.083],[(w-.027)*d,y+.084,-.106]],
      [[w*d,y+.043,-.111],[w*d,y+.06,-.111]]];
    vane(m,rows,icing,shadow,{camber:.037,vein:cream,band:.137});
  }
}

export function puff(m,p){
  const {t,step,hit}=p,wave=Math.sin(t*9.233);
  m.group(0,.379+.044*Math.cos(9.233*t)+.119*hit,.171*hit,.103*step,()=>{
    m.lathe([[-.23,0,0,shadow],[-.187,.177,.156,shadow],[-.122,.238,.207,icing],
      [.036,.267,.253,icing],[.171,.227,.209,cream],[.213,.16,.131,shadow],[.244,0,0,icing]],
      17,true,true);
    for(const d of sides){
      m.group(.133*d,-.246+.093*d*wave,.049+.136*d*step,d*.289,()=>{
        m.rod(0,0,0,0,.169,-.053,.023,orange,7);
        m.ellipsoid(0,-.036,.037,.074,.063,.084,gold,11,6);
        for(let j=-1;j<=1;j++)m.ellipsoid(j*.051,-.051,.094,.03,.033,.058,gold,7,5);
      },1,.506*wave*d);
      m.group(.173*d,.057,.041,d*.369,()=>{
        rigid(m,'snow wing '+d,q=>feather(q,d),m.coarse);
      },1,.389*wave,d*(.61*wave-.334*hit));
      for(let j=0;j<4;j++)vaneTip(m,[d*.039,-.041,.172],
        [d*(.076+.029*j),-.132,.169-.014*j],
        [d*(.109+.044*j),-.173+.017*j,.139-.039*j],[.051,.016,0],icing,shadow);
    }
    for(let j=-1;j<=1;j++)vaneTip(m,[0,-.111,-.089],[j*.059,-.047,-.197],
      [.117*j,.119,-.298],[.089,.017,0],cream,shadow,[0,1,0]);
    m.group(0,.187,.031,0,()=>{
      m.ellipsoid(0,-.019,.024,.226,.172,.201,icing,14,8);
      face(m,.109,.186);
      bill(m,.216,.649+.24*wave);
      surface(m,finish.cloth,()=>rigid(m,'snow beanie',beanie,m.coarse));
    },1,-.049*wave+.159*hit,.086*step);
  },1,.279*hit,.13*step);
}
