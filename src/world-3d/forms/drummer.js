import {bead,rigid} from '../../preview-3d/models/figure.js';
import {sides,eye,cheek,dark,gold,pearl} from '../creatures/shapes.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {vaneTip} from '../creatures/vanes.js';

const cream=0xfff7df,icing=0xfffafa,red=0xcb283d,cranberry=0x92203a,
  blue=0x224473,bronze=0xaa5725,toffee=0xc47b39;

function nutcracker(m){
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

  m.lathe([[.129,.211,.217,cranberry],[.153,.249,.238,gold],[.173,.253,.239,red],
    [.331,.274,.249,red],[.359,.279,.257,gold],[.373,.271,.248,bronze],[.378,.224,.195,red],
    [.382,0,0,cranberry]],16,true,true);
  m.ellipsoid(0,.131,.159,.21,.019,.151,dark,15,5);
  for(const d of sides){
    for(let j=0;j<3;j++){
      vaneTip(m,[.001,.239,.247],[d*.069,.249+.023*j,.229],
        [d*(.119-.009*j),.266+j*.034,.217],[.013,.024,0],gold,bronze);
    }
    m.curve([[.123*d,.164,.207,.012,gold],[.214*d,.171,.144,.021,bronze],
      [.231*d,.221,.112,.017,gold]],6);
    m.curve([[.174*d,-.094,.01,.034,blue],[.121*d,-.122,.167,.019,dark],
      [0,-.237,.214,.017,blue]],7);
    m.curve([[.171*d,-.119,.021,.017,bronze],[.148*d,-.133,.137,.016,gold],
      [0,-.219,.219,.009,gold]],6);
    m.ellipsoid(.225*d,-.106,.042,.098,.059,.119,gold,9,5);
    for(let j=-2;j<=2;j++)m.rod(.291*d,-.111,.041+.036*j,.323*d,-.184,.043+.036*j,.011,gold,6);
  }
  m.ellipsoid(0,.241,.249,.047,.068,.023,gold,9,5);
  bead(m,0,.246,.272,.026,blue);
}

function snare(m){
  m.frustum(0,0,0,.223,.227,.177,red,20);
  for(let j=0;j<16;j++){
    const a=j*.392699,b=a+.392699,s=j%2?-.081:.081;
    m.rod(.233*Math.sin(a),-s,.233*Math.cos(a),.233*Math.sin(b),s,.233*Math.cos(b),.011,gold,5);
  }
  for(const d of sides){
    m.frustum(0,.117*d,0,.224,.224,.013,cream,20);
    m.frustum(0,.099*d,0,.239,.239,.036,gold,20);
  }
}

export function drummer(m,p){
  const {t,hit,step}=p;
  const y=.662+.039*Math.abs(step);
  for(const d of sides){
    const v=d*step,h=.076+.137*Math.max(0,v),u=.159*v;
    m.curve([[.112*d,y-.314,.011,.054,dark],[.129*d,.216+.069*v,.064+u*.676,.056,cream],
      [.141*d,h,u,.051,dark]],9);
    m.group(.141*d,h,u,.171*d,()=>{
      m.ellipsoid(0,.003,.044,.089,.074,.141,dark,11,6);
      m.frustum(0,.031,0,.068,.081,.111,dark,10);
      m.frustum(0,.087,0,.083,.085,.021,gold,10);
      m.block(0,.057,.122,.068,.033,.019,bronze,.008);
    },1,-.31*v);
  }
  m.group(0,y,.109*hit,.079*step,()=>{
    surface(m,finish.wood,()=>rigid(m,'parade drummer',nutcracker,m.coarse));
    rigid(m,'snare drum',q=>q.group(0,-.315,.311,0,()=>snare(q)),m.coarse);
    for(const d of sides){
      // The tips meet the drum skin at y = -.191. The sticks pivot
      // in the palms rather than changing length to follow the beat.
      const accent=.5+.5*Math.sin(t*8.25+d*1.571+.764*step);
      const lift=(1-accent**.78)*(1-hit),angle=lift*1.142-.124;
      const wrist=[.278*d,-.132+.061*lift,.203+.013*step*d];
      m.curve([[d*.172,-.102,.037,.076,red],[d*.278,-.199,.06,.072,red],
        [d*.289,-.169,.163,.058,gold],[...wrist,.057,cream]],8);
      m.group(...wrist,-.658*d,()=>{
        m.ellipsoid(0,0,0,.059,.054,.071,cream,11,6);
        m.rod(0,0,-.093,0,0,.243,.014,toffee,6);
        bead(m,0,0,.244,.028,gold);
      },1,-angle);
    }
  },1,.084*hit,.026*step);
}
