import {finish,surface} from '../../preview-3d/surfaces.js';
import {sheet,piping} from '../../preview-3d/modelling.js';
import {TOOL_TIERS} from '../../data/tooltiers.js';
import {brass,gold,pearl,glass,steel,silver,slate,ink,wood,cedar,teak,jute,red,berry,night,
  sides,tau,shade,loop,stroke,badge,bead,hoop,tone} from './materials.js';

// The colour of the forged component, inlaid bands and individual fittings
// follow the smithing ladder. Shafts, cord, cutting edges and grips stay legible.
function trim(m,tier,metal,y,r){
  const inlay=tier>6?gold:tier>2?silver:jute;
  m.frustum(0,y,0,r*1.224,r,.146,metal,9);
  for(let i=0;i<1+tier%4;i++)m.frustum(0,y-.055+i*.035,0,r*1.253,r*1.224,.013,inlay,9);
  if(tier>7)badge(m,0,y+.018,r*1.23,r*.986,pearl,4+tier%3);
}
function handle(m,h,t,c){
  const dy=t>6?teak:wood;
  surface(m,finish.wood,()=>{
    m.lathe([[.037,.041,.041,dy],[.24,.048,.046,dy],[h*.486,.041,.04,dy],
      [h*.751,.039,.038,dy],[h,.044,.041]],15,true);
    for(const d of sides){
      m.sweep([[d*.012,.249,.044,.0031,shade(dy,.77)],[d*.022,.361,.038,.0031],
        [d*.011,h*.514,.039,.0024],[d*.015,h*.614,.036,.0005]],5);
    }
  });
  surface(m,finish.leather,()=>{
    m.lathe([[.021,.067,.071,cedar],[.06,.071,.072,t>3?shade(c,.692):cedar],
      [.229,.062,.067,cedar],[.255,.061,.062]],14,true);
    for(let i=1;i<6;i++)m.group(0,i*.035+.028,0,0,()=>{
      const r=.074-i*.001;
      m.lathe([[-.009,r*.96,r*.96,dy],[-.002,r,r,dy],[.006,r*.94,r*.94]],14,true);
    },1,0,-.15);
    if(!m.coarse){
      const wrap=(u,h)=>{
        const r=.074-.01*u,a=u*tau*5.6;
        return [r*Math.sin(a),.045+.188*u+h,r*Math.cos(a)];
      };
      piping(m,u=>wrap(u,0),94,.0045,shade(cedar,.65),5);
      piping(m,u=>wrap(u,.005),94,.0025,shade(cedar,1.43),4);
    }
  });
  m.frustum(0,.025,0,.056,.079,.05,c,9);
  trim(m,t,c,.278,.061);
}
function rod(m,c,t) {
  handle(m,.478,t,c);
  const u=(x,y,z,r)=>[x,y,z,r,c];
  m.curve([u(0,.319,0,.044),u(0,.611,0,.036),u(.05,.853,0,.031),u(.187,1.095,0,.019),u(.339,1.189,0,.015)]);
  const cord=[[.106,.353,.039],[.072,.586,.04],[.124,.85,.034],[.248,1.066,.032],[.341,1.16,.026],[.492,.465,.018]];
  stroke(m,cord,.009,teak,5);
  for(const [x,y,z] of cord.slice(1,-1))loop(m,x-.022,y,z,.043,.034,.014,t>6?gold:steel,8);
  m.rod(.082,.357,-.081,.082,.357,.037,.101,slate,10);
  m.rod(.082,.357,.031,.082,.357,.092,.079,c,10);
  loop(m,.082,.357,.101,.066,.066,.015,gold,10);
  m.rod(.082,.357,.101,.209,.364,.102,.02,teak,6);
  m.rod(.21,.364,.092,.21,.364,.173,.032,jute,6);
  m.group(.477,.548,.018,-.1,()=>{
    m.lathe([[-.107,0,0,ink],[-.077,.042,.042,pearl],[.003,.058,.058,pearl],[.059,.046,.046,red],[.087,0,0,red]],8);
    m.frustum(0,.093,0,.011,.01,.117,red);
  },1,0,.178);
  m.curve([[.492,.49,.018,.012,steel],[.528,.357,.04,.014],[.456,.347,.057,.015],[.443,.412,.068,.002]]);
}
function net(m,c,t){
  handle(m,.484,t,c);
  m.group(0,.769,0,0,()=>{
    const n=12+(t%3)*2,rows=5;
    const point=(i,j)=>{
      const a=tau*(i+j*.5)/n,q=1-.074*j-.019*j*j;
      return [.324*Math.sin(a)*q,.339*Math.cos(a)*q-.019*j,-j*.089];
    };
    const cord=t>3?shade(c,1.397):jute;
    for(let i=0;i<n;i++){
      m.rod(...point(i,0),...point(i+1,0),.033,c,7);
      if(i%2===0)bead(m,...point(i,0),.042,t>6?gold:steel);
      for(let j=0;j<rows;j++)for(const k of [0,1])
        m.rod(...point(i,j),...point(i-k,j+1),.011,j%2?cord:shade(c,.795),4);
      m.rod(...point(i,rows),0,-.121,-.509,.012,c,4);
    }
    bead(m,0,-.125,-.521,.046,slate);
  },1,-.131);
}
function harpoon(m,c,t) {
  handle(m,.855,t,c);
  trim(m,t,c,.776,.064);
  m.frustum(0,1.029,0,.104,.004,.388,c,6);
  for(const d of sides){
    const edge=[d*.172,.751,0],ridge=[0,.973,.064];
    m.tri(edge,[0,.832,.094],ridge,shade(c,d>0?.713:1.192));
    m.tri(edge,ridge,[0,1.221,0],d>0?c:pearl);
    m.tri(edge,[0,.832,-.09],[0,1.221,0],c);
    if(t>3)m.sweep([[0,.821,0,.047,c],[d*.127,.932,0,.039],
      [d*(.189+(t%3)*.025),1.101,0,.006,t>7?gold:silver]]);
  }
  m.curve([[-.046,.726,.039,.036,red],[-.225,.64,.052,.046],
    [-.156,.523,.057,.031],[-.252,.457,.067,.003]]);
}
function spade(m,c,t){
  handle(m,.556,t,c);
  for(const d of sides){
    const e=[d*.209,.67,.023],f=[d*.176,.884,.019],tip=[0,1.079,-.038];
    const heel=[0,.491,.017],ridge=[0,.807,.139];
    m.tri(heel,ridge,e,shade(c,d>0?.746:1.117));
    m.tri(ridge,e,f,c);
    m.tri(ridge,f,tip,shade(c,d>0?.917:1.249));
    m.tri([0,.712,-.031],e,heel,c);
    m.quad([0,.712,-.031],e,f,tip,shade(c,.878));
    stroke(m,[heel,e,f,tip],.015,t>6?gold:silver);
  }
  m.sweep([[0,.459,0,.065,c],[0,.604,.064,.048],[0,.818,.14,.021],[0,.951,.056,.004]]);
  if(t>4)badge(m,0,.657,.118,.067,pearl,5);
}
function handTool(m,kind){
  const brush=kind==='brush';
  handle(m,.528,1,brush?brass:steel);
  if(kind==='hammer'){
    m.block(.02,.571,0,.403,.204,.194,slate);
    m.block(-.201,.571,0,.107,.235,.239,silver);
    m.rod(.196,.581,0,.365,.54,0,.077,steel,6);
    for(const d of sides)m.sweep([[.191,.631,d*.052,.046,steel],[.32,.609,d*.053,.04],[.458,.507,d*.058,.013]]);
    bead(m,0,.569,.082,.047,brass);
  }else if(brush){
    m.frustum(0,.506,0,.066,.099,.166,brass,10);
    m.frustum(0,.679,0,.095,.177,.225,jute,10);
    for(let j=0;j<9;j++)m.group(0,.571,0,j*tau/9,()=>{
      m.sweep([[0,0,.069,.033,j%2?wood:cedar],[0,.148,.126,.051],[0,.217+.026*(j%3),.163,.018,jute]],5);
    });
  }else if(kind==='chisel'){
    m.frustum(0,.574,0,.069,.059,.276,steel,6);
    m.block(0,.747,0,.155,.173,.074,slate);
    for(const d of sides)m.quad([-.075,.788,.04*d],[.075,.788,.04*d],[.091,.901,0],[-.091,.901,0],silver);
  }else {
    m.block(0,.36,0,.258,.054,.122,brass);
    for(const d of sides){
      m.quad([-.083,.382,d*.033],[.133,.382,d*.026],[.134,.809,d*.026],[-.089,.823,d*.032],steel);
      m.tri([-.089,.823,d*.032],[.134,.809,d*.026],[-.061,1.064,0],silver);
    }
    stroke(m,[[.129,.398,0],[.143,.802,0],[-.061,1.064,0]],.021,pearl);
    stroke(m,[[-.085,.395,0],[-.085,.843,0],[-.061,1.064,0]],.031,slate);
  }
}
function pot(m,c,t){
  const rope=t>5?gold:jute;
  const count=11+t%4;
  for(let i=0;i<count;i++)m.group(0,0,0,tau*i/count,()=>{
    m.sweep([[0,.054,.349,.021,wood],[0,.372,.373,.022],[0,.547,.294,.026,c],[0,.633,.157,.019]]);
    m.rod(0,.641,.154,0,.414,.106,.016,rope);
    m.rod(0,.058,0,0,.061,.359,.024,teak);
    m.rod(0,.072,.352,.166,.341,.338,.012,c,4);
    m.rod(0,.072,.352,-.166,.341,.338,.012,c,4);
  });
  for(const [y,r,band] of [[.057,.359,c],[.217,.368,rope],[.355,.373,c],[.523,.307,rope],[.629,.147,c],[.432,.106,teak]])
    hoop(m,0,y,0,r,.022,band,count);
  stroke(m,[[.024,.572,.239],[.063,.604,.411],[-.134,.258,.422],[-.202,.134,.425]],.021,rope,5,true);
  m.ellipsoid(-.201,.127,.427,.089,.128,.091,red,7,4);
  m.frustum(-.201,.141,.427,.092,.092,.05,pearl);
}
function snare(m,c,t){
  for(const d of sides){
    m.block(.282*d,.051,0,.091,.109,.611,teak);
    m.block(0,.099,.251*d,.741,.091,.087,cedar);
    m.frustum(.239*d,.238,-.157,.051,.026,.469,c,7);
    m.frustum(.239*d,.441,-.157,.058,.043,.094,t>7?gold:brass,7);
    m.rod(.23*d,.397,-.164,0,.139,.081,.036,wood);
  }
  m.frustum(0,.165,.064,.14,.115,.051,c);
  m.frustum(0,.196,.064,.086,.074,.019,t>5?gold:brass);
  const cord=t>5?silver:jute;
  m.group(0,.489,-.042,0,()=>{
    loop(m,0,0,0,.302,.354,.027,c,20);
    loop(m,0,0,.024,.273,.341,.016,cord,20);
    m.sweep([[0,-.35,0,.029,cord],[.113,-.293,.031,.031],[.248,-.251,.014,.019],[.267,-.045,-.064,.014]]);
  },1,-.232);
}
function smoker(m){
  m.frustum(0,.293,0,.21,.212,.511,slate,12);
  for(let j=0;j<9;j++)m.group(0,0,0,j*tau/9,()=>m.box(0,.326,.215,.043,.524,.025,brass));
  for(const y of [.081,.242,.416,.56])m.frustum(0,y,0,.24,.241,.04,gold,12);
  m.frustum(0,.674,0,.235,.073,.219,steel,10);
  m.sweep([[0,.729,0,.081,steel],[-.04,.829,0,.071],[-.224,.902,0,.086]]);
  m.rod(-.225,.904,0,-.231,.907,0,.062,night,8);
  m.block(.254,.286,0,.072,.448,.377,cedar);
  m.group(.381,.289,0,0,()=>{
    m.block(0,0,0,.071,.479,.378,wood);
  },1,0,-.336);
  for(let j=0;j<3;j++){
    const y=.152+j*.131;
    m.block(.295+y*.152,y,0,.044+y*.285,.124,.291,j%2?berry:red,.023);
  }
  loop(m,-.231,.322,0,.114,.198,.031,brass,10);
}
function tinder(m){
  m.block(0,.182,0,.678,.342,.465,wood,.039);
  for(const d of sides)m.block(d*.251,.184,0,.068,.36,.486,brass);
  m.block(0,.351,0,.553,.052,.358,teak);
  for(let i=0;i<7;i++){
    m.group(0,.381,.086*Math.sin(1.4*i),.656*Math.cos(i*2.134),()=>{
      m.rod(-.228,0,0,.202,.069*Math.sin(i),0,.026,i%2?cedar:jute,5);
    });
  }
  m.group(0,.515,-.202,0,()=>{
    m.block(0,0,0,.682,.079,.459,cedar);
    m.block(0,0,.19,.611,.082,.057,brass);
  },1,-1.01);
  m.ellipsoid(.096,.441,.084,.104,.086,.073,slate,6,4);
  m.block(0,.174,.245,.146,.118,.033,brass);
  badge(m,0,.177,.274,.061,red);
}
function axe(m,c,t,pick){
  handle(m,.896,t,c);
  m.frustum(0,.771,0,.077,.094,.214,shade(c,.82),9);
  trim(m,t,c,.594,.069);
  if(!m.coarse)surface(m,finish.metal,()=>{
    // An exposed wedge through the eye and two pinned cheeks securing
    // the striking head. Keep the blade separate from its socket.
    m.frustum(0,.892,0,.075,.067,.034,shade(c,.712),16);
    m.ellipsoid(0,.907,0,.052,.006,.046,wood,14,4);
    m.block(0,.914,0,.089,.01,.014,silver);
    for(const d of sides){
      const cheek=(u,v)=>{
        const w=.084*Math.sin(Math.PI*(.048+.79*v))+.015;
        return [(2*u-1)*w,.61+.265*v,d*(.092+.018*v-.02*(2*u-1)**2)];
      };
      sheet(m,cheek,5,8,shade(c,1.063),d<0);
      for(const edge of [0,1])piping(m,u=>cheek(edge,u),8,.006,shade(c,.71),5);
      for(const h of [.19,.753]){
        const [x,y,z]=cheek(.5,h);
        m.ellipsoid(x,y,z,.022,.022,.01,shade(c,.43),9,4);
        m.ellipsoid(x,y,z+d*.006,.015,.015,.013,h>.5?silver:brass,9,4);
      }
    }
  });
  if(pick){
    for(const d of sides){
      m.curve([[0,.819,0,.089,c],[.141*d,.822,0,.076],[.258*d,.799,0,.067],
        [.319*d,.756,0,.057],[.393*d,.678,0,.038,silver],[.475*d,.553,0,.002]],12);
      m.curve([[.075*d,.839,.081,.006,silver],[.166*d,.835,.074,.005],
        [.231*d,.818,.069,.001]],6);
    }
    return;
  }
  m.block(-.074,.8,0,.264,.186,.155,shade(c,.841));
  for(const d of sides){
    const a=[0,.718,.071*d],b=[0,.891,.073*d],r=[.232,.979,.046*d],l=[.225,.606,.051*d],e=[.281,.792,.064*d];
    m.quad(a,b,r,l,c);
    m.tri(l,r,e,shade(c,.879));
    m.quad(l,e,[.373,.796,0],[.298,.557,0],silver);
    m.quad(e,r,[.319,1.021,0],[.373,.796,0],pearl);
    stroke(m,[a,l,[.298,.557,0]],.018,c);
    stroke(m,[b,r,[.319,1.021,0]],.018,c);
    badge(m,.134,.809,.081*d,.071,t>6?gold:brass,4+t%3);
  }
}
export function toolArt(m,id,item){
  const t=Math.max(0,TOOL_TIERS.findIndex(row=>id.startsWith(row.metal+'_')));
  const c=tone(TOOL_TIERS[t].metal);
  const kind=item.tool;
  if(kind==='smoker')return smoker(m);
  if(kind==='tinderbox')return tinder(m);
  if(kind==='snare')return snare(m,c,t);
  if(kind==='lobster_pot')return pot(m,c,t);
  const angle=kind==='rod'?.348:-.49;
  m.group(kind==='rod'?.052:-.213,.026,0,-.106,()=>{
    if(kind==='axe'||kind==='pickaxe')axe(m,c,t,kind==='pickaxe');
    else if(kind==='rod')rod(m,c,t);
    else if(kind==='net')net(m,c,t);
    else if(kind==='harpoon')harpoon(m,c,t);
    else if(kind==='trowel')spade(m,c,t);
    else handTool(m,kind);
  },kind==='rod'?.806:.898,0,angle);
}
