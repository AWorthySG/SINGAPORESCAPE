import {shade,pearl,gold,dark,sides} from './shapes.js';
import {bead,loop} from '../../preview-3d/models/figure.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {vaneTip} from './vanes.js';

// Broken basalt, laterite and river gravel. Each ledge has an offset
// joint. The tip and foot are flat so these also work in a stacked cairn.
export function crag(m,x,y,z,w,h,l,c,tilt=0){
  const n=m.coarse?6:8;
  m.group(x,y,z,tilt,()=>{
    let last;
    for(const [r,b,twist,dx] of [[.54,-.91,-.16,-.03],[.966,-.61,-.08,-.062],
      [1,.3,.146,.023],[.722,.853,.226,.104]]){
      const ring=[];
      for(let j=0;j<n;j++){
        const a=(j+.5)*Math.PI*2/n+twist;
        const d=r+.067*Math.sin(3*a+tilt);
        ring.push([w*(dx+d*Math.sin(a)),h*(b+.093*Math.cos(2*a-.52)),l*d*Math.cos(a)]);
      }
      for(let j=0;j<n;j++){
        const k=(j+1)%n,tone=shade(c,.929+.094*Math.cos(j*3.12+tilt));
        if(last)m.quad(last[j],last[k],ring[k],ring[j],tone);
        else m.tri(ring[k],ring[j],[0,-h,0],shade(c,.718));
        if(b>.81)m.tri(ring[j],ring[k],[0,h,0],shade(tone,1.159));
      }
      last=ring;
    }
  },1,tilt*.19,tilt*.12);
}

export function strata(m,p,c,k,earth,river){
  const base=shade(c,.762);
  if(earth){
    m.lathe([[-.251,0,0,base],[-.202,.237,.217,base],[-.073,.331,.251,c],
      [.021,.304,.232,c],[.091,.274,.186,c],[.154,.249,.207,k],
      [.271,.314,.289,c,.028],[.371,.281,.257,k,.014],[.473,.151,.137,c],
      [.492,0,0,k]],14,true,true);
    for(let i=0;i<8;i++){
      const a=(i+.5)*.7854;
      m.group(0,0,0,a,()=>{
        const h=.157+.041*(i%3)+.029*Math.sin(i*2.015+3*p.t);
        const r=i%2?.056:.043;
        m.curve([[0,.147,.181,r,c],[0,.079,.209,r,k],[.008,h*.43-.121,.245,.032,c],
          [-.011,-h,.263,.004,base]],7);
        if(i%2===0)vaneTip(m,[.009,.03,.202],[-.021,.087,.321],
          [-.079,.179,.346],[.061,.017,0],0x7cb136,0x3e712d);
      });
    }
  }else if(river){
    crag(m,0,-.039,0,.281,.196,.219,c,.096);
    crag(m,0,.272,.012,.324,.239,.285,k,-.164);
    for(const d of sides){
      crag(m,.236*d,.086,-.068,.159,.125,.117,c,.47*d);
      crag(m,.131*d,-.153,.141,.116,.081,.093,base,.24*d);
    }
  }else{
    for(let j=0;j<3;j++){
      const y=-.142+.107*j;
      m.block(0,y,-.013,.439+.031*j,.11,.331,base,.026);
      const n=j%2?2:3;
      for(let i=0;i<n;i++){
        const x=(i-(n-1)*.5)*.548/n;
        m.block(x,y,.101-.018*Math.abs(x),.539/n,.099,.231,(i+j)%2?c:k,.014);
      }
    }
    m.block(0,.266,.032,.491,.287,.439,c,.058);
    for(const d of sides){
      m.block(.133*d,.423,.017,.243,.093,.394,k,.021);
      m.group(.111*d,.354,.259,0,()=>m.block(0,0,0,.17,.047,.041,k,.014),1,0,.206*d);
    }
  }
}

export function foundry(m,p,c,k){
  const salt=p.key==='saltbolt_golem',fired=p.key==='kiln_sentinel';
  const edge=salt?0xbbf3f6:fired?0xf58539:0xe78537;
  const low=shade(c,.541);
  if(fired){
    m.lathe([[-.229,0,0,low],[-.186,.216,.191,c],[.067,.318,.249,low],
      [.122,.339,.257,c],[.274,.309,.225,c],[.358,.225,.191,k],
      [.401,.171,.161,low],[.492,.162,.157,c],[.514,.189,.174,low],
      [.527,.174,.163,c],[.531,.104,.093,low],[.492,.083,.074,dark],
      [.448,0,0,edge]],12,true,true);
    m.group(0,.071,.221,0,()=>{
      m.ellipsoid(0,0,0,.146,.131,.041,low,10,6);
      m.ellipsoid(0,.002,.024,.123,.109,.038,edge,10,6);
      for(let j=-2;j<=2;j++)m.rod(j*.042,-.109+.007*j*j,.048,j*.042,.103-.007*j*j,.057,.012,low,6);
    });
    for(let i=-1;i<=1;i++){
      const h=.161+.041*Math.sin(7*p.t+i*2)+.119*p.hit;
      const x=.062*i;
      vaneTip(m,[x,.421,.042],[x+.043,.496+h*.473,.019],
        [x+.063*Math.sin(5*p.t+i),.51+h-.042*i*i,-.068],[.039,.014,0],0xffbd3e,0xd33721);
    }
  }else if(salt){
    m.lathe([[-.239,0,0,low],[-.209,.211,.16,low],[-.12,.264,.231,c],
      [.008,.336,.253,c],[.097,.351,.237,k],[.149,.318,.221,c],
      [.197,.196,.154,low],[.261,0,0,c]],10,true,true);
    m.lathe([[.132,0,0,low],[.174,.191,.181,low,.052],[.231,.22,.202,c,.051],
      [.351,.207,.187,c,.023],[.419,.158,.163,k],[.451,.119,.113,low],[.452,0,0,low]],12,true,true);
    m.frustum(0,.48,0,.107,.117,.071,edge,6);
    m.frustum(0,.517,0,.077,.074,.006,low,6);
    for(const d of sides)for(let j=0;j<3;j++)m.group(.293*d,.159,-.064*j,0,()=>{
      m.lathe([[0,.077,.084,c],[.138,.061,.052,0x7dacc1],[.207+.052*j,0,0,edge]],5);
    },1,-.251*j,-d*(.347+.294*j));
  }else{
    m.block(0,-.083,0,.429,.27,.344,low,.062);
    m.block(0,.089,0,.576,.262,.419,c,.049);
    m.block(0,.298,.011,.468,.264,.387,low,.041);
    m.block(0,.331,.049,.497,.216,.361,c,.026);
    m.block(0,.444,.033,.439,.067,.392,shade(c,1.207),.018);
    for(let i=0;i<5;i++){
      m.block(-.139+.069*i,.213,.248,.028,.066,.022,edge,.006);
      m.rod(-.136+.068*i,-.171,.168,-.136+.068*i,.163,.237,.019,c,6);
    }
  }
  for(const d of sides)m.group((salt?.094:.112)*d,fired?.274:.302,salt?.211:fired?.201:.258,d*(fired?.346:.164),()=>{
    m.block(0,0,0,.168,.074,.06,low,.016);
    m.block(0,-.003,.033,.109,.024,.019,salt||fired?edge:0xffdf58,.005);
  },1,0,d*(fired?.331:.143));
}

export function fist(m,p,d,hand,c,k){
  const {key,hit}=p;
  const earth=key==='mud_golem',river=key==='gravel_greeter',brick=key==='brickclay_golem';
  const kiln=key==='kiln_sentinel',salt=key==='saltbolt_golem',rust=key==='rust_golem',iron=key==='rebar_golem';
  const edge=salt?0xaadbe4:kiln?0xfd7b24:iron?gold:k;
  const low=shade(c,.586);
  m.curve([[d*.217,.103,-.036,.105,c],[d*.361,.114,-.051,.116,k],
    [.446*d,.029,.003,.074,low],[...hand,.079,c]],8);
  surface(m,iron||rust||salt?finish.metal:finish.stone,()=>{
    if(earth||river||kiln){
      crag(m,.317*d,.131,0,.152,.134,.153,earth?c:k,.46*d);
      crag(m,.422*d,.047,.03,.095,.117,.109,c,-.31*d);
    }else{
      m.group(.334*d,.129,0,.233*d,()=>{
        m.block(0,0,0,.217,.233,.278,c,.044);
        if(!brick)m.frustum(0,.112,0,.131,.114,.079,k,8);
      },1,0,.216*d);
    }
    m.group(...hand,d*.223,()=>{
      if(earth||river||kiln){
        crag(m,0,0,0,.153,.137,.141,c,.28*d);
        for(let i=-1;i<=1;i++)crag(m,i*.077,-.013,.102,.049,.093,.068,
          i===1||kiln?edge:shade(c,1.123),.294*i);
      }else if(salt||iron){
        const r=salt?.146:.122;
        m.group(0,0,-.024,0,()=>{
          m.lathe([[-.124,.101,.096,low],[-.084,r,r,c],[-.011,r*1.019,r*1.019,edge],
            [.046,r*.981,r*.981,low],[.096,r*1.017,r*1.017,c],
            [.129,r*.798,r*.798,edge],[.137,0,0,c]],9,true,true);
        },1,1.57);
        for(let j=0;j<3;j++)m.frustum(0,-.07+j*.064,.144,.064,.068,.043,c,7);
        if(salt){
          loop(m,0,0,.122,.081,.081,.014,edge,9);
          for(let i=0;i<6;i++)bead(m,.107*Math.sin(1.047*i),.107*Math.cos(1.047*i),.103,.019,pearl);
        }
      }else{
        m.block(0,0,-.009,.247,.216,.209,c,.041);
        for(let j=-1;j<=1;j++)m.block(j*.077,-.023,.111,.069,.139,.086,brick?k:c,.017);
        m.block(-.116*d,.039,.093,.078,.127,.091,k,.023);
      }
    },1,-.109+.344*hit,.113*d);
  });
}
