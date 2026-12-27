import {tau,sides,shade,tone,seedOf,pearl,teak,wood,brass,silver,steel,ink,gold,sky,slate,red,
  stroke,loop,bead,badge} from './materials.js';

// A gear is an open, toothed annulus. A pin can run through it, and
// unlike two stacked discs the aperture reads correctly from both sides.
export function wheel(m,x,y,z,r,c,teeth=11,angle=0,spokes=0){
  m.group(x,y,z,0,()=>{
    const pt=(i,rad,d)=>[rad*Math.sin(i*tau/teeth),rad*Math.cos(i*tau/teeth),d*.139];
    const dark=shade(c,.647),rim=shade(c,1.241),inside=spokes?.681:.327;
    for(let i=0;i<teeth;i++){
      for(const d of sides){
        m.quad(pt(i,inside,d),pt(i,.841,d),pt(i+1,.841,d),pt(i+1,inside,d),i%2?c:shade(c,.959));
        m.quad(pt(i+.094,.806,d),pt(i+.87,.806,d),pt(i+.699,1,d),pt(i+.243,1,d),rim);
      }
      const strip=(a,b,c)=>m.quad(pt(...a,1),pt(...b,1),pt(...b,-1),pt(...a,-1),c);
      strip([i,inside],[i+1,inside],dark);
      strip([i+.094,.806],[i+.243,1],dark);
      strip([i+.243,1],[i+.699,1],c);
      strip([i+.699,1],[i+.87,.806],dark);
      strip([i+.87,.806],[i+1.094,.806],dark);
    }
    for(let j=0;j<spokes;j++){
      const a=j*tau/spokes;
      m.rod(0,0,0,.738*Math.sin(a),.738*Math.cos(a),0,.094,c,6);
    }
    if(spokes){
      m.rod(0,0,-.161,0,0,.167,.273,rim,10);
      m.rod(0,0,.156,0,0,.201,.138,ink,8);
    }else loop(m,0,0,.151,.395,.395,.038,rim,teeth);
  },r,0,angle);
}
export function nails(m,id,c=tone(id)){
  for(let j=-1;j<=1;j++){
    const h=j? .649:.809;
    m.group(.102*j,.063,.067*Math.cos(j*3.14),j*.319,()=>{
      m.frustum(0,.071,0,.001,.044,.139,shade(c,.674),7);
      m.frustum(0,h*.5+.064,0,.044,.053,h-.126,c,7);
      m.frustum(0,h,0,.104,.123,.076,shade(c,.894),8);
      m.frustum(0,h+.041,0,.123,.107,.019,shade(c,1.393),8);
      m.box(0,h+.051,0,.164,.016,.027,shade(c,.59));
    },1,.1,-j*.316);
  }
}
export function components(m,id,c=tone(id)){
  const gear=id.endsWith('cogs');
  const boss=id==='boss_parts',fine=id==='fine_parts';
  const hue=gear?c:boss?0x8d58cd:fine?sky:0x8b7991;
  wheel(m,-.106,.371,0,.373,hue,gear?10+seedOf(id)%3:10,.13,boss?5:0);
  m.group(.198,.167,.176,.156,()=>wheel(m,0,0,0,.22,gear?shade(c,1.234):brass,8,.18),1,-.376);
  if(gear)return;
  for(let j=0;j<2;j++){
    m.group(-.22+j*.461,.049,.224,0,()=>{
      m.frustum(0,.15,0,.036,.041,.309,steel,7);
      m.frustum(0,.322,0,.074,.071,.061,fine?pearl:brass,6);
    },1,.014,j?.584:-.326);
  }
  if(boss||fine)badge(m,.015,.538,.199,.084,boss?gold:pearl,boss?6:4);
}
export function fieldBox(m,c,edge=brass,level=0,t=0){
  m.block(0,.206,0,.799,.359,.454,c,.039);
  for(const d of sides)m.block(d*.33,.199,0,.068,.33,.478,shade(c,.702),.017);
  m.box(0,.398,0,.796,.038,.469,edge);
  const lift=.74-.74*Math.cos(t*2.657);
  m.group(0,.411,-.221,0,()=>{
    m.block(0,.091,.219,.797,.186,.474,shade(c,1.173),.034);
    stroke(m,[[-.143,.153,.219],[-.143,.293,.219],[.143,.293,.219],[.143,.153,.219]],.036,ink,6,true);
    for(const d of sides){
      m.block(.241*d,.056,.469,.099,.179,.047,edge,.012);
      m.box(.241*d,.079,.492,.049,.071,.035,teak);
    }
  },1,-lift);
  m.box(0,.409,0,.716,.027,.382,teak);
  for(const d of sides){
    m.rod(-.196,.411,.064*d,.231,.411,.064*d,.036,wood,6);
    m.block(-.211*d,.422,.071*d,.083,.083,.213,silver,.012);
  }
  wheel(m,0,.228,.239,.147,edge,8,t*.697,level?5:0);
}
export function pump(m,c,edge,t) {
  const y=.669-.117*Math.cos(2.913*t);
  m.block(0,.076,0,.599,.126,.396,c);
  m.frustum(0,.341,0,.134,.126,.51,steel,12);
  for(let j=0;j<4;j++)m.frustum(0,.156+.101*j,0,.149,.149,.036,edge,11);
  m.frustum(0,.307+y*.5,0,.066,.069,Math.max(.097,y-.583),silver,8);
  m.rod(-.251,y+.117,0,.25,y+.117,0,.044,c,9);
  m.frustum(0,y+.048,0,.076,.074,.159,c,9);
  for(const d of sides)m.rod(.114*d,y+.117,0,.293*d,y+.117,0,.067,wood,8);
  m.curve([[.086,.182,.014,.029,ink],[.294,.239,0,.029],[.397,.506,.066,.027],
    [.252,.529,.182,.029],[.192,.309,.208,.031],[.34,.129,.203,.044,brass]]);
  m.rod(-.126,.458,0,-.183,.472,.198,.098,brass,9);
  m.rod(-.183,.472,.201,-.185,.472,.216,.084,pearl,9);
  const a=t*3.119;
  m.rod(-.183,.472,.221,-.184+.071*Math.sin(a),.491+.045*Math.cos(a),.23,.01,red);
}
export function clockFace(m,kind,c,edge,t) {
  const clock=kind==='tide_clock';
  const needle=clock?t*.749:.241+.667*Math.sin(t*3.081)*Math.cos(t*1.431);
  m.rod(0,.424,-.112,0,.424,.09,.383,c,16);
  m.rod(0,.424,.089,0,.424,.103,.342,pearl,16);
  loop(m,0,.424,.103,.36,.36,.034,edge,16);
  loop(m,0,.424,.113,.251,.251,.008,shade(c,.713),24);
  loop(m,0,.847,0,.094,.094,.031,brass);
  m.frustum(0,.793,0,.069,.064,.095,c,8);
  for(let i=0;i<(clock?12:8);i++)m.group(0,.424,.127,0,()=>{
    m.block(0,.299,0,.027,i%2?.041:.086,.022,i===0?red:ink,.009);
    if(!clock&&i%2)m.tri([0,.266,0],[-.046,.079,0],[.044,.08,0],gold);
  },1,0,i*tau/(clock?12:8));
  if(clock){
    for(let j=0;j<3;j++)m.curve([[-.15,.302+j*.034,.112,.012,c],[-.081,.337+j*.034,.115,.013],
      [.053,.304+j*.034,.115,.012],[.149,.347+j*.034,.115,.013,sky]],6);
    m.rod(0,.424,.141,.198*Math.sin(needle*.41),.424+.203*Math.cos(needle*.41),.156,.026,ink,5);
  }
  m.group(0,.424,.163,0,()=>{
    m.tri([0,.284,0],[-.052,0,0],[.052,0,0],red);
    m.tri([0,-.231,0],[-.052,0,0],[.052,0,0],clock?brass:ink);
  },1,0,-needle);
  bead(m,0,.424,.182,.043,brass);
  if(clock)for(const d of sides)m.ellipsoid(d*.206,.084,0,.077,.056,.112,edge,7,4);
}
