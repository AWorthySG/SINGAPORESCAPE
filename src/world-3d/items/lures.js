import {catchModel} from '../../preview-3d/models/catches.js';
import {shade,gold,brass,ink,pearl,steel,silver,amber,red,slate,berry,glass,sky,jade,pink,night,
  sides,tau,loop,stroke,bead} from './materials.js';

export function hook(m,x,y,z,scale=1,prongs=3,bent=false){
  m.group(x,y,z,0,()=>{
    loop(m,0,0,0,.033,.033,.011,steel,8);
    m.rod(0,-.03,0,0,-.196,0,.014,slate,6);
    for(let j=0;j<prongs;j++)m.group(0,-.197,0,j*tau/prongs,()=>{
      const twist=bent&&j===0;
      m.curve([[0,.061,0,.014,slate],[0,0,0,.013],[.038,-.038,0,.015],
        [.082,-.024,0,.013],[twist?.134:.097,twist?-.009:.011,0,.011],
        [twist?.171:.079,twist?.011:.069,0,.001,steel]]);
    });
  },scale);
}
function eye(m,x,y,z,c=ink){
  for(const d of sides){
    m.ellipsoid(x,y,z*d,.053,.054,.019,c,7,4);
    m.ellipsoid(x-.009,y+.011,(z+.009)*d,.038,.039,.021,ink,7,4);
    bead(m,x-.018,y+.021,(z+.029)*d,.013,pearl);
  }
}
function fishShape(m,key,damage){
  const egi=key==='egi',jig=key==='jig',pop=key==='popper',deep=key==='deep';
  const [body,back,stripe]={
    minnow:[0x83cfa9,jade,0xfdd939],popper:[pearl,0xe24c3d,sky],jig:[sky,0x434bb9,pearl],
    deep:[silver,0x375087,glass],egi:[pink,berry,gold]
  }[key];
  const wide=jig?.076:deep?.106:pop?.159:.129;
  const rows=[
    [-.414,pop?.153:.041,0],[-.293,wide,.012],[-.087,wide*(egi?.919:1),egi?.014:.039],
    [.135,wide*(egi?1.101:.818),egi?.109:.047],[.351,wide*.422,egi?.069:.05],[.406,.026,.05]
  ];
  const point=([x,r,y],a)=>[x,y+Math.cos(a*tau/10)*r,Math.sin(a*tau/10)*r*.812];
  for(let i=0;i<rows.length-1;i++)for(let j=0;j<10;j++){
    const a=rows[i],b=rows[i+1],k=Math.min(j,9-j);
    const c=pop&&i===0?red:k===0?back:k===2?stripe:k===4?pearl:body;
    m.quad(point(a,j),point(b,j),point(b,j+1),point(a,j+1),c);
  }
  m.rod(-.418,0,0,-.409,0,0,rows[0][1],pop?red:back,10);
  if(pop){
    m.group(-.417,0,0,-1.571,()=>{
      loop(m,0,0,0,.144,.144,.019,pearl,14);
      m.rod(0,0,.004,0,0,.011,.103,berry,10);
      if(damage)stroke(m,[[.101,.113,.02],[.064,.046,.022],[.109,.011,.022],[damage===2?.024:.103,-.05,.02]],.015,ink,4);
    });
  }
  if(key==='minnow'){
    for(const d of sides){
      const crack=damage*(d>0?.081:.021);
      m.quad([-.333,-.048,0],[-.339,-.043,.057*d],[-.541+crack,-.171+crack,.073*d],[-.539,-.175,.005*d],0xb1f5fe);
      m.rod(-.338,-.053,.053*d,-.541+crack,-.171+crack,.077*d,.008,silver);
    }
  }
  if(egi)for(const d of sides){
    const limit=4-damage;
    for(let j=0;j<limit;j++)m.sweep([[-.248,.001,.071*d,.024,red],[-.158,.017,.152*d,.029,pink],
      [.066-j*.041,.076-.038*j,.287*d,.002,pearl]],5);
    m.ellipsoid(-.229,-.098,0,.051,.066,.058,steel,7,4);
  }
  for(const d of sides){
    if(egi||deep||jig)for(let j=0;j<5;j++) {
      const x=j*.081-.182;
      m.rod(x,.046+(egi?.016*j:.035),wide*.711*d,x+.037,.003+(egi?.014*j:0),wide*.83*d,.017,
        (damage&&j%3===1)||j%2===1?pearl:back,4);
    }
    if((deep||jig)&&damage>0)for(let k=0;k<damage+1;k++)
      m.rod(-.141+.066*k,.052,.854*wide*d,-.081+.066*k,-.031,.793*wide*d,.009,slate,5);
  }
  eye(m,-.293,.02,wide*.776,gold);
  loop(m,-.439,-.023,0,.043,.041,.011,steel,8);
  if(!egi&&!jig)hook(m,-.127,-wide+.01,0,.953);
  if(egi)m.group(.417,.05,0,-.08,()=>hook(m,0,0,0,.879,8,damage===2),1,0,1.571);
  else hook(m,.409,.052,0,1.128,jig?1:3,damage===2);
  if(deep&&damage===2)m.rod(-.433,-.024,0,-.479,-.082,.029,.021,slate,5);
}
export function plumage(m,c,scale=1){
  m.group(0,0,0,0,()=>{
    const quill=[[0,0,0],[.152,.071,0],[.326,.078,0],[.553,-.023,0]];
    stroke(m,quill,.014,pearl);
    for(let j=0;j<8;j++){
      const x=.093+.056*j,y=.07-.231*(x-.21)**2;
      for(const d of sides){
        const fan=.109*(1-(j/8)**2)*d;
        m.tri([x,y,0],[x+.076,y-.007,0],[x+.108,y+fan,.026],shade(c,(d>0?1:.66)+j*.037));
        m.tri([x,y,0],[x+.108,y+fan,.026],[x+.065,y+fan*.961,.018],j%3?c:shade(c,1.116));
      }
    }
  },scale);
}
function flies(m,key,damage){
  const feather=key==='feather',c=feather?red:0xbdd735;
  for(let j=0;j<7;j++){
    const r=.103-.007*j;
    m.ellipsoid(-.231+.057*j,0,0,.064,r,r,j%2?c:shade(c,.891),8,5);
  }
  if(feather){
    const wings=[pearl,amber,pink,red,0x1d839f,berry];
    for(let j=damage;j<6-damage;j++)m.group(-.097,.032,.018*(j-3),.098*j-.304,
      ()=>plumage(m,wings[j],1.11-damage*.175),1,0,(j-2)*.244);
    hook(m,-.114,-.061,0,1.395,1);
  }else{
    if(damage<2)m.curve([[.079,0,0,.064,c],[.211,0,0,.042,c],[.363,.094,.017,.026],
      [.483,.03,.031,.047],[.466,-.164,.016,.063,amber],[.31,-.191,0,damage?.012:.051]]);
    if(!damage)m.curve([[.378,-.181,0,.067,amber],[.235,-.124,.011,.057],[.235,-.049,0,.004]]);
    m.curve([[-.33,.04,0,.017,slate],[-.183,.032,0,.016],[.098,.026,0,.014],[.138,.134,0,.018],
      [.079,.187,0,.015],[.013,.173,0,.004]]);
  }
  bead(m,-.322,.011,0,.128,feather?gold:slate);
  eye(m,-.348,.023,.109,pearl);
  loop(m,-.46,.041,0,.047,.05,.013,steel,8);
}
export function prawn(m,c=0xf17149){
  for(let j=0;j<7;j++) {
    const a=-.55+j*.334;
    const r=.117-j*.008;
    m.ellipsoid(.32*Math.sin(a),.269*Math.cos(a),0,r*1.089,r,r*.826,j%2?c:shade(c,1.227),8,4);
    if(j<5)for(const d of sides)m.sweep([[.32*Math.sin(a),.242*Math.cos(a),.038*d,.014,red],
      [.329*Math.sin(a)+.026,.166*Math.cos(a)-.056,.113*d,.016],[.32*Math.sin(a)+.127,.132*Math.cos(a)-.092,.164*d,.004]]);
  }
  m.ellipsoid(-.247,.197,0,.159,.119,.103,c,10,5);
  eye(m,-.332,.226,.082);
  for(const d of sides){
    m.curve([[-.318,.195,d*.065,.012,red],[-.514,.13,d*.113,.009],[-.597,.305,d*.061,.008],[-.476,.415,d*.062,.003]]);
    m.ellipsoid(.36,-.056,d*.041,.073,.093,.055,red,7,4);
  }
  m.sweep([[-.29,.251,0,.051,c],[-.467,.305,0,.011]]);
}
export function lureArt(m,key,damage=0){
  m.group(0,.462,0,.145,()=>{
    if(key==='grub'||key==='feather')flies(m,key,damage);
    else fishShape(m,key,damage);
  },.928,0,-.327);
}
export function baitArt(m,id){
  if(id==='tamban_bait'){
    m.group(-.014,.404,0,-1.172,()=>catchModel(m,'sardine'),.963);
    return;
  }
  if(id==='prawn_bait')return m.group(.076,.31,0,-.04,()=>prawn(m),.973);
  if(id==='squid_bait'){
    for(let i=-1;i<=1;i++)m.group(0,.211+.152*(i+1),0,i*.426,()=>{
      m.curve([[-.39,.084,0,.068,pink],[-.251,.014,0,.091,pearl],
        [-.053,.063,0,.084,pearl],[.215,-.034,0,.082],[.386,.034,0,.054,pink]]);
      for(let j=0;j<5;j++)bead(m,-.215+.109*j,.016,.079,.026,pink);
    });
    return;
  }
  for(let i=0;i<3;i++)m.group(0,.154+i*.116,0,i*1.093,()=>{
    const c=[0xbe6045,0xe39375,0x9c3044][i];
    const wiggle=j=>[Math.sin(j*.159)*.321,.118*Math.sin(j*.312),Math.cos(j*.159)*.308];
    for(let j=0;j<33;j++){const r=.037+.012*Math.sin(3.14*j/33);m.rod(...wiggle(j),...wiggle(j+1),r,j%4?c:shade(c,.827),6);}
    bead(m,...wiggle(0),.043,c);
  });
}
