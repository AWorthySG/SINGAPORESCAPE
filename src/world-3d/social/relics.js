// Island raid keepsakes have separate silhouettes from field drops. Each
// hangs on a transparent pivot so the reverse and setting can be examined.
import { rigid } from '../../preview-3d/models/figure.js';
import { gold, brass, ink, pearl, silver, jade, pink, grape, sky as ice,
  slate, glass, loop, shade, hoop, leaf, badge, stroke, bead, sides, tau } from '../items/materials.js';

function fang(m){
  const bone=0xffebbe,fire=0xfa7024;
  m.curve([[-.132,.274,0,.142,0xc5a170],[-.155,.167,0,.164,bone],
    [-.141,.023,0,.147,pearl],[-.069,-.163,.003,.116,0xfff0cd],
    [.042,-.291,.008,.076,bone],[.189,-.401,.029,.038,0xffeba5],
    [.32,-.451,.087,.003,0xf6c383]],15);
  m.group(-.144,.192,0,0,()=>{
    m.lathe([[-.107,.156,.164,brass],[-.079,.18,.179,gold],[-.051,.181,.179,ink],
      [.032,.187,.19,fire],[.076,.175,.178,brass],[.108,.164,.171,gold],
      [.122,.139,.14,0xfe9e38],[.14,.019,.019,brass]],16,true);
    for(let j=0;j<10;j++){
      m.group(0,0,0,tau*j/10,()=>{
        if(j%5)m.group(0,.021,.181,.05,()=>m.ellipsoid(0,0,0,.022,.054,.011,ink,7,4),1,0,.37);
        bead(m,0,-.079,.173,.016,pearl);
      });
    }
    for(const d of sides)m.group(0,.021,.19*d,d===1?0:Math.PI,()=>{
      m.ellipsoid(0,0,0,.098,.104,.034,brass,9,5);
      loop(m,0,0,.023,.088,.093,.014,gold,11);
      m.ellipsoid(0,0,.029,.073,.079,.046,0x913232,10,5);
      badge(m,0,0,.069,.062,0xff843a);
    });
    loop(m,0,.184,0,.075,.087,.021,gold,16);
  },1,0,-.137);
  stroke(m,[[-.212,.041,.113],[-.189,-.056,.099],[-.116,-.189,.074],[-.048,-.256,.066]],.006,0xecba7b,5);
  for(const d of sides)for(let i=0;i<3;i++){
    const x=-.24+.017*i;
    m.sweep([[x,.109,.13*d,.014,0xbd7f38],[x+.017,.088,.139*d,.011],[x+.042,.071,.147*d,.002]],6);
  }
}

function scale(m){
  const edge=0x0a5267,light=0x65ebcc;
  const rim=[[-.337,.172],[-.21,.303],[0,.392],[.21,.303],[.337,.172],[.314,-.033],[.227,-.236],[0,-.467],[-.227,-.236],[-.314,-.033]];
  for(let i=0;i<rim.length;i++){
    const a=rim[i],b=rim[(i+1)%rim.length];
    const inner=[a[0]*.9,a[1]*.9,.063],next=[b[0]*.9,b[1]*.9,.063];
    m.quad([...a,0],[...b,0],next,inner,i<4?gold:brass);
    m.tri(inner,next,[0,.034,.178],i<4?shade(light,.801+i*.05):edge);
    m.tri([...b,0],[...a,0],[0,.032,-.133],i%2?0x258593:edge);
    bead(m,a[0],a[1],0,.024,gold);
  }
  for(let r=0;r<4;r++)for(let i=-2;i<=2;i++){
    if(Math.abs(i)>Math.min(r+1,3-r))continue;
    const x=i*.093,y=.179-r*.115,z=.164-Math.abs(i)*.018-Math.abs(r-1.27)*.024;
    const col=(r+i)%2?0x14878c:0x13768a;
    const left=[x-.071,y+.049,z],right=[x+.071,y+.049,z],root=[x,y-.086,z+.019],tip=[x,y+.031,z+.043];
    m.tri(left,tip,root,col);
    m.tri(root,tip,right,shade(col,1.226));
    stroke(m,[left,root,right],.009,r%2?light:glass,5);
  }
  for(const d of sides)m.curve([[d*.271,.11,.096,.041,gold],
    [d*.314,.285,.085,.032],[d*.253,.358,.049,.019],[d*.238,.423,.027,.003,pearl]],7);
  loop(m,0,.394,0,.067,.072,.016,gold);
  badge(m,0,.237,.172,.072,pearl);
  for(const d of sides){
    m.group(0,0,0,d>0?0:Math.PI,()=>{
      m.rod(0,.297,-.026,0,-.406,-.016,.01,brass);
      if(d<0)badge(m,0,.016,.151,.145,0x3dd3b9,7);
    });
  }
}

function orchid(m,t){
  const purple=0x6d448c,lavender=0xcea4ff;
  m.group(-.011,.015,-.134,0,()=>{
    const arc=[];
    for(let j=0;j<19;j++){
      const u=j/18,a=(u-.5)*4.839-.36;
      arc.push([-.373*Math.cos(a),.393*Math.sin(a),0,.008+.05*Math.sin(Math.PI*u),j<9?silver:ice]);
    }
    m.sweep(arc,8);
    for(const i of [4,8,12,15])bead(m,arc[i][0]-.023,arc[i][1],.039,.024,gold);
  });
  m.curve([[-.172,-.384,0,.021,jade],[.081,-.253,-.066,.024],[.1,-.069,-.034,.017],[.021,.052,.052,.008]],7);
  for(const d of sides){
    leaf(m,.032,-.25,-.039,d*1.513,.291,d<0?0x30ac94:jade,.476,.255);
    m.curve([[.023,-.268,-.017,.013,gold],[d*.103,-.218,.016,.016],[d*.198,-.172,.033,.005]],6);
  }
  m.group(.019,.068,.059,0,()=>{
    for(let j=0;j<5;j++){
      const broad=j===1||j===4;
      const c=broad?pearl:lavender;
      const l=broad?.174:.133,h=broad?.223:.257;
      const a=j*tau/5;
      m.group(0,0,broad?.044:0,0,()=>{
        m.ellipsoid(0,h*.544,.012,l,h*.641,.042,c,11,6);
        for(const d of sides){
          for(const f of [.286,.593]){
            m.curve([[0,.026,.038,.008,purple],[d*l*f*.731,.11,.054,.006,lavender],
              [d*l*f,h*.878,.048,.003,0xa886ea]],5);
          }
        }
        m.ellipsoid(0,.056,.036,l*.354,.098,.027,broad?pink:grape,9,5);
      },1,.089*Math.sin(t*2.4+j)-.158,a);
    }
    m.ellipsoid(0,0,.095,.105,.092,.06,purple,11,6);
    for(const d of sides)m.ellipsoid(.042*d,-.051,.147,.069,.049,.046,pink,10,5);
    m.ellipsoid(0,.023,.167,.043,.056,.046,gold,9,5);
    bead(m,-.017,.041,.202,.018,pearl);
  },1,0,-.213);
  for(let j=0;j<3;j++){
    const a=.675+j*2.018;
    badge(m,Math.sin(a)*.396,Math.cos(a)*.342+.041,.076,.043+.019*Math.cos(3*t+j),j===1?gold:ice,4);
  }
}

function token(m){
  const navy=0x284965;
  m.group(0,0,0,0,()=>{
    m.frustum(0,0,0,.395,.395,.088,slate,32);
    for(let j=0;j<32;j++)m.group(0,0,0,tau*j/32,()=>m.box(0,0,.396,.037,.081,.01,silver));
  },1,Math.PI/2);
  for(const d of sides)m.group(0,0,.045*d,d===1?0:Math.PI,()=>{
    m.ellipsoid(0,0,0,.388,.388,.018,navy,26,4);
    loop(m,0,0,.002,.372,.372,.026,silver,32);
    loop(m,0,0,.018,.287,.287,.014,gold,22);
    for(let j=0;j<16;j++){
      const a=tau*j/16;
      bead(m,.328*Math.sin(a),.328*Math.cos(a),.015,.014,j%4?silver:gold);
    }
    if(d===1){
      m.ellipsoid(0,.014,.043,.165,.201,.039,pearl,16,6);
      for(const side of sides)stroke(m,[[.129*side,.014,.078],[.101*side,.043,.081],[.07*side,.051,.085],[.049*side,.014,.081]],.011,ink,6,true);
      stroke(m,[[-.061,-.026,.086],[0,-.067,.088],[.06,-.026,.086]],.014,brass,7,true);
      m.rod(0,.09,.082,0,.17,.073,.016,navy,7);
      m.rod(-.042,.139,.075,.042,.139,.075,.016,navy,7);
      for(const x of sides)badge(m,x*.207,-.113,.047,.043,gold);
    }else{
      badge(m,0,0,.038,.274,0x72cbe5,8);
      loop(m,0,0,.089,.115,.115,.013,pearl);
      badge(m,0,0,.124,.103,0xffb731,4);
    }
  });
}
const carvings={fang,scale,token};
const finishes={fang:0xc63b2a,scale:0x159497,token:0x356a9c,orchid:0x9a68d4};

export function raidRelic(m,id,t){
  if(!Object.hasOwn(finishes,id))return;
  const col=finishes[id];
  m.frustum(0,.021,0,.421,.473,.06,shade(col,.416),26);
  m.frustum(0,.063,0,.48,.463,.035,gold,26);
  m.frustum(0,.101,0,.468,.412,.048,col,26);
  m.frustum(0,.133,0,.414,.392,.016,shade(col,.578),26);
  hoop(m,0,.145,0,.369,.011,gold,22);
  m.ellipsoid(0,.143,0,.237,.017,.141,shade(col,.386),16,4);
  m.group(0,.726+.028*Math.sin(t*3.411),0,.197*Math.sin(t*2.127),()=>{
    if(id==='orchid')orchid(m,t);
    else rigid(m,'island/token/'+id,b=>carvings[id](b));
  },1,0,id==='fang'?-.126:.044*Math.sin(t*3.37));
}
