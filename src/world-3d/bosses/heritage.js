import {bead,loop,shade,blossom,badge,sides,spike,brass,gold,red,pearl,cream,pink,slate} from './forms.js';
import {sculpture,tau,ink,gaze,blush} from './finish.js';
const brick=0xa1846d, tan=0xf9bd78;
export function prison(m,p,chip,hat=false){
  const r=hat?.149:.198,h=hat?.117:.169;
  m.group(0,hat?.221:.246,hat?-.041:-.224,0,()=>{
    m.frustum(0,0,0,r,r*.898,h,0x342435,11);
    for(const d of sides)m.frustum(0,d*h*.5,0,r*1.119,r*1.109,.033,brass,12);
    if(!chip)for(let j=0;j<10;j++){
      const a=tau*j/10;
      m.group(0,0,0,a,()=>{
        m.rod(0,-h*.5,r,0,.5*h,r*.974,.014,tan,6);
        if(j%2===0)bead(m,0,h*.456,r*1.11,.017,gold);
      });
    }
  });
  if(hat||chip)return;
  for(const d of sides){
    m.group(d*.27,.046,-.061,d*1.276,()=>{
      m.lathe([[-.221,.186,.083,brass],[-.194,.177,.081,red],[.039,.211,.119,0x8b2241],[.109,.18,.073,gold],[.135,0,0]],9);
      loop(m,0,.061,.094,.069,.069,.016,brass,13);
      for(let j=0;j<2;j++)m.group(.041*j,.052,.131,0,()=>{
        m.rod(0,0,0,0,-.138,0,.012,gold,7);
        loop(m,0,.011,0,.027,.029,.011,gold,11);
        for(let l=0;l<2;l++)m.box(.016,-.108+l*.03,0,.04,.017,.016,gold);
      },1,0,j?.37:-.39);
    });
  }
}
export function lotus(m,p,chip){
  if(chip)return;
  for(let i=0;i<8;i++){
    m.group(0,.206,-.169,tau*i/8,()=>{
      m.group(0,0,.234,0,()=>{
        m.ellipsoid(0,-.011,0,.143,.044,.197,0x406e37,13,6);
        m.ellipsoid(0,.009,0,.131,.039,.185,0x82ae34,13,6);
        m.rod(0,.037,-.089,0,.052,.179,.006,0xc4ca44,5);
        if(i%2===0){
          m.rod(0,-.017,.133,0,-.143,.14,.011,gold,6);
          bead(m,0,-.151,.14,.029,brass);
          bead(m,0,-.193,.14,.018,gold);
        }
      },1,.281);
    });
  }
}
export function bloom(m,x,y,z,tone,r,prep,open){
  m.group(x,y,z,0,()=>{
    for(let i=0;i<7;i++){
      const a=tau*i/7;
      m.group(0,0,0,a,()=>{
        m.group(0,.011,.02,0,()=>{
          m.ellipsoid(0,.025,.031,.032,.021,.059,tone,9,6);
          m.curve([[0,.011,.02,.012,0xa92a59],[0,.041,.071,.009,pink],[0,.043,.09,.002,cream]],5);
        },1,-.066-open*.379+prep*.383);
      });
    }
    m.ellipsoid(0,.049,0,.041,.036,.041,gold,10,7);
  },r/.104,-.369);
}
export function battlements(m,chip){
  m.group(0,.337,-.126,0,()=>{
    m.block(0,0,0,.443,.192,.303,brick,.023);
    for(const d of sides){
      for(let i=0;i<4;i++){
        const h=-.09+i*.067;
        m.frustum(.217*d,h,0,.09,.086,.065,i===3?0x775642:brick,9);
        if(!chip||d>0)m.frustum(.217*d,h+.031,0,.091,.092,.008,0x63413a,9);
      }
      if(!chip){
        for(let j=0;j<6;j++)m.group(.217*d,.161,0,j*tau/6,()=>m.block(0,0,.074,.041,.049,.037,brick,.009));
        m.block(d*.149,.062,.157,.067,.036,.016,tan,.005);
      }
    }
    if(!chip) {
      m.ellipsoid(0,.044,.131,.141,.128,.057,brick,12,7);
      m.ellipsoid(0,.024,.154,.108,.096,.051,ink,12,7);
      for(let j=-2;j<=2;j++)m.rod(j*.035,-.071,.201,j*.035,.104-.012*j*j,.201,.009,slate,6);
      m.block(0,.159,.116,.091,.084,.046,brass,.011);
      badge(m,0,.159,.144,.036,gold,5);
    }
  });
}
export function barding(m,p,s,chip){
  const {c,k}=p;
  if(s.ant||s.ore)return;
  for(const d of sides){
    if(chip&&d>0)continue;
    const hue=s.bull?0xa42c31:s.rhino?0x9a2129:k;
    m.group(.328*d,.114,-.042,d*1.571,()=>{
      m.sweep([[0,-.26,.061,.003,gold],[0,-.159,.047,.102,gold],[0,.056,0,.142,gold]],4);
      m.sweep([[0,-.239,.074,.003,hue],[0,-.153,.063,.086,hue],[0,.062,.013,.134,hue]],4);
      m.group(0,-.063,.138,0,()=>badge(m,0,0,0,.047,gold,5));
      if(s.tapir){
        m.curve([[-.193,.179,-.102,.014,gold],[-.161,.096,.061,.017,gold],[0,.048,.129,.016,gold],
          [.183,.064,.081,.019,brass],[.221,.073,.006,.018,gold]],6);
        for(const i of sides){
          bead(m,.111*i,.046,.127,.027,gold);
          m.frustum(.111*i,-.017,.128,.026,.009,.103,0xe27739,7);
        }
      }
    });
  }
}
export function muzzle(m,p,s){
  const {c}=p;
  for(const d of sides){
    const x=s.ant?.096:s.rhino?.145:.13;
    const y=s.bull?.005:.036,z=s.ant?.184:s.rhino?.231:.22;
    gaze(m,d*x,y,z,.044,1.13,ink,.564);
    blush(m,d*(x+.028),y-.064,z-.027,.037);
    if(s.bull||s.rhino){
      m.rod(d*.076,.071,.208,d*.218,.149,.084,.046,s.bull?0x3d263a:slate,8);
      m.rod(d*.085,.113,.208,d*.181,.151,.112,.013,s.bull?brick:gold,7);
    }
    if(s.tapir) {
      loop(m,d*.201,.129,-.013,.074,.083,.016,cream,14);
      m.ellipsoid(.114*d,-.117,.134,.071,.069,.059,0xa8414e,9,6);
      bead(m,.128*d,-.139,.186,.026,pink);
    }
  }
}
function tile(m,c,high){
  m.sweep([[0,.013,-.194,.001,gold],[0,.058,-.074,.109,0xe67936],
    [0,.036,.044,.098,0x8c152e],[0,.018,.113,.081,0x632243]],6);
  m.sweep([[0,.027,-.182,.001,gold],[0,.076,-.066,.101,c],[0,.057,.033,.097,high],
    [0,.027,.102,.064,c]],6);
  m.curve([[0,.035,-.176,.003,gold],[0,.116,-.117,.009,0xffbb7f],[.01,.147,-.031,.004,0xf69664]],5);
}
export function coat(m,p,s,chip){
  if(s.ant){
    for(let i=-2;i<=2;i++)for(let j=0;j<4;j++){
      if(i>0&&chip&&j<3)continue;
      const u=.6*i,y=.236*Math.cos(u)-j*j*.009;
      const z=.14-.159*j-.05*(i%2);
      m.group(.296*Math.sin(u),y,z,0,()=>tile(m,(i+j)%2?p.c:0xce3a39,j%2?0xf15335:0xb12934),1.083,.21-.159*j,-u);
    }
    return;
  }
  for(let d=-1;d<=1;d++)for(let j=0;j<4;j++){
    if(d===1&&chip&&j<3)continue;
    const z=.139-.169*j,h=.217-.07*d*d-.007*j*j;
    if(s.bull){
      m.group(.251*d,h,z,0,()=>{
        m.block(0,0,0,.173,.136,.16,j%2?0xa9816d:0xb09175,.028);
        m.box(0,.046,0,.181,.012,.164,0x7e5f54);
      },1,.19-.128*j,-.716*d);
    }else m.group(.271*d,h,z,0,()=>{
      m.frustum(0,.029,0,.176,.153,.111,0xf75c1a,7);
      m.frustum(0,.071,0,.164,.123,.116,0x493347,7);
      m.frustum(0,.116,0,.143,.091,.057,slate,7);
      if(j%2===0)spike(m,0,.126,-.014,.047,.096,gold,-.48);
      for(let i=-1;i<=1;i++)bead(m,.109*i,.131,.06,.013,gold);
    },1,.253-.147*j,-.883*d);
  }
}
export function festival(m,p){
  m.rod(0,.119,0,0,.177,0,.019,brass,8);
  m.ellipsoid(0,0,0,.135,.126,.133,0xff7721,15,10);
  for(let i=0;i<8;i++)m.group(0,0,0,i*.7854,()=>{
    m.curve([[0,-.12,.066,.01,red],[0,0,.137,.008,red],[0,.12,.066,.011,red]],6);
    if(i%2===0)return;
    m.group(0,0,.143,0,()=>blossom(m,0,0,0,.031,cream,gold,5));
  });
  for(const d of sides)m.frustum(0,.114*d,0,.076,.076,.039,gold,11);
  m.group(0,-.137,0,0,()=>{
    bead(m,0,-.026,0,.03,red);
    m.frustum(0,-.094,0,.034,.017,.081,red,9);
    for(let i=-1;i<=1;i++)m.rod(i*.011,-.069,0,i*.019,-.137,0,.006,gold,5);
  },1,-.083*p.drive,.446*p.beat);
}
