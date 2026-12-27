import { letters } from '../city/letters.js';
import { ink, navy, glass, slate, sea, red, clay, brick, cream, wood, stone, white,
  gold, brass, jade, steel, sides, bead, badge, plantPot, leaf, blossom, plank, loop } from './masonry.js';

export function jardiniere(m,x,y,z,r,col){
  plantPot(m,x,y,z,r,col);
  m.frustum(x,y+.612*r,z,.842*r,.871*r,.134*r,gold,9);
  for(let i=0;i<8;i++){
    const a=2.4*i;
    leaf(m,x,y+1.026*r,z,a,r*(1.636+(i%3)*.261),i%2?jade:0x65ab45,.626+(i%2)*.311);
    if(i%2)blossom(m,x+.797*r*Math.cos(a),y+2.053*r,z+.641*r*Math.sin(a),r*.473,i%3?red:0xfa91a2);
  }
}
export function churchDetails(m){
  // Relief lettering on the red gable and the date on the course below.
  m.box(0,2.215,1.18,2.266,.169,.082,clay);
  letters(m,0,2.218,1.228,2.137,.139,'CHRIST CHURCH MELAKA',cream);
  m.box(0,1.149,1.181,.674,.16,.042,clay);
  letters(m,0,1.151,1.216,.592,.126,'1753',white);
  m.box(0,.464,1.172,.64,.592,.023,wood);
  for(let i=-4;i<=4;i++)m.box(i*.07,.462,1.19,.053,.572,.014,i%2?0x833b2a:0x642727);
  for(const d of sides){
    bead(m,.063*d,.496,1.221,.029,gold);
    jardiniere(m,d*1.597,.139,1.291,.142,stone);
    for(let j=0;j<7;j++)m.box(d*1.858,.419+.243*j,1.13,.131,.128,.067,brick);
    m.group(1.89*d,0,-.079,Math.PI*.5*d,()=>{
      for(const y of [.255,1.924,2.084])m.box(.02,y,.022,2.036,.052,.077,y===.255?brick:clay);
      for(let i=-1;i<=1;i++)for(let j=0;j<7;j++){
        m.box(i*.58+.112*d,.571+j*.104,.055,.276,.029,.031,0x9fadaa);
      }
    });
  }
  for(let j=-8;j<=8;j++)m.box(j*.218,.141,1.327,.199,.018,.158,j%2?0xb97955:0xe8b979);
}
export function fortDetails(m){
  for(const d of sides){
    const x=1.48*d;
    m.group(x,0,1.098,d*.237,()=>{
      m.rod(0,.511,.343,0,.55,.438,.153,slate,10);
      m.rod(0,.541,.411,0,.56,.453,.106,ink,10);
      m.rod(0,.36,-.032,0,.382,.021,.141,brass,10);
      for(const s of sides)bead(m,.304*s,.195,0,.058,brass);
    });
    for(let i=0;i<8;i++)for(let j=-2;j<=2;j++){
      const a=.981-i*.029;
      const c=[0xb08863,0x805f56,0xa57057,0xc39873][(i-j*7+18)%4];
      m.box(d*(.686+a),.203+i*.287,j*.286+.062*(i%2),.061,.173,.269,c);
    }
    for(let k=0;k<4;k++)m.box(.956*d,.415+.557*k,1.069,.373,.082,.076,0xccaa83);
    m.box(.943*d,2.54,.924,.536,.073,.449,0xc9a488);
    m.box(.94*d,.162,.922,.471,.318,.463,stone);
    m.rod(.553*d,2.17,.913,0,2.43,.937,.037,0xdcae87,5);
  }
  m.box(0,2.168,.887,.738,.219,.11,0x805f56);
  letters(m,0,2.167,.956,.614,.137,'1670',cream);
  for(let j=-2;j<=2;j++)m.box(j*.281,.021,1.094,.25,.042,.118,stone);
}

export function batamDeck(m){
  for(const d of sides){
    m.box(0,.723,d*.457,4.849,.021,.033,cream);
    for(let i=-2;i<=2;i++){
      const x=i*.929;
      m.rod(x,.769,d*.514,x,1.078,d*.514,.013,slate,5);
      m.rod(x,1.078,d*.514,x,1.092,d*.391,.013,steel,5);
      m.box(x,1.089,d*.363,.064,.029,.089,gold);
    }
    for(const a of sides) {
      const x=d*1.184;
      m.box(x,.439,a*.603,.628,.061,.214,brass);
      m.frustum(x,2.582,a*.471,.068,.073,.069,slate,7);
      bead(m,x,2.634,a*.471,.041,red);
    }
    for(let i=-7;i<=7;i++){
      const x=.314*i,z=d*(1.095-.068*Math.sin(5*i));
      m.box(x,.075,z,.198,.016,.071,(i%3)?0x6cd6d8:0xf0fff3);
    }
  }
}
function shuttle(m,x,d,col){
  m.group(x,.729,d*.248,Math.PI*.5*d,()=>{
    m.block(0,.099,0,.227,.082,.386,col,.023);
    m.box(0,.162,-.018,.198,.084,.231,navy);
    m.box(0,.211,-.018,.203,.028,.247,col);
    for(const a of sides){
      m.box(a*.061,.101,.194,.051,.036,.023,cream);
      m.box(a*.067,.103,-.196,.04,.029,.017,red);
      for(const c of sides)m.rod(a*.091,.054,c*.123,a*.124,.054,c*.123,.048,ink,7);
    }
  });
}
export function bridgeTraffic(m,t){
  for(const side of sides)for(let j=0;j<2;j++){
    const age=(t*(side<0?.762:1.053)+3.132*j+(side<0?2.47:.978))%6.264;
    if(age>4.392)continue;
    shuttle(m,side*(age-2.196),side,side>0?j?red:gold:j?white:sea);
  }
}
export function gonggongSteps(m){
  for(const side of sides){
    m.box(.211*side,.532,1.104,.397,.646,.037,navy);
    m.box(.211*side,.568,1.135,.352,.463,.034,glass);
    m.box(.062*side,.533,1.156,.019,.14,.019,gold);
    jardiniere(m,.881*side,.153,1.027,.184,sea);
    for(let i=0;i<=5;i++) {
      const a=side*(.576+.377*i);
      const x=1.963*Math.sin(a),z=1.266*Math.cos(a);
      m.frustum(x,.348,z,.029,.035,.408,slate,6);
      bead(m,x,.571,z,.081,cream);
    }
  }
  m.box(0,.922,1.493,1.277,.146,.047,navy);
  letters(m,0,.921,1.522,1.182,.106,'GEDUNG GONGGONG',gold);
}
export function libraryDetails(m){
  for(const d of sides){
    for(let i=-2;i<=2;i++)m.box(d*2.122,1.385,i*.367,.05,1.791,.043,brass);
    m.group(d*2.124,0,0,d*Math.PI*.5,()=>{
      for(const y of [.517,1.094,1.671,2.243])m.box(0,y,.026,1.964,.068,.107,cream);
      for(let i=-1;i<=1;i++)badge(m,.579*i,1.393,.061,.115,gold);
    });
    m.box(d*.327,.493,1.225,.536,.573,.058,navy);
    m.box(d*.327,.518,1.272,.457,.397,.038,glass);
    m.box(d*.093,.517,1.286,.05,.13,.045,gold);
    jardiniere(m,d*1.255,.163,1.196,.179,jade);
    for(let i=0;i<6;i++)plank(m,d*(.271+i*.309),2.772+Math.sin(.319*i)*.485,-.916,d*(.271+i*.309),2.772+Math.sin(.319*i)*.485,.94,.019,.015,0xe6cca2);
  }
  m.box(0,.924,1.424,1.711,.121,.052,sea);
  letters(m,0,.927,1.458,1.531,.094,'PERPUSTAKAAN SOEMAN HS',white);
}
export function dancer(m,side){
  const skirt=side===1;
  m.ellipsoid(.121*side,.044,-.019,.064,.035,.11,0x65412f,7,4);
  m.ellipsoid(.103*side,.139,.131,.053,.034,.098,0x865129,7,4);
  m.frustum(0,.589,0,.119,.124,.064,gold,9);
  for(let i=0;i<8;i++){
    const a=i*.785;
    const r=skirt?.182:.106;
    m.rod(.093*Math.sin(a),.566,.093*Math.cos(a),r*Math.sin(a),.356,r*Math.cos(a),.012,0xedaa42,5);
  }
  m.rod(0,.816,0,-.033*side,.934,.031,.063,brass,8);
  if(skirt){
    m.frustum(-.037,.943,.009,.129,.083,.164,wood,9);
    bead(m,0,.991,-.054,.079,brass);
    for(const d of sides)bead(m,d*.094-.026,.96,.099,.034,gold);
  }else {
    m.frustum(.036,1.038,.03,.112,.117,.112,0x583324,8);
    m.frustum(.036,1.063,.03,.118,.118,.021,gold,8);
  }
  bead(m,.152*side,1.138,.149,.048,0xdca453);
  bead(m,-.064*side,.552,.201,.041,0xd99a41);
  for(const d of sides)m.rod(d*.048,.811,.043,0,.69,.103,.013,gold,5);
  badge(m,0,.671,.109,.036,gold);
}
export function rig(m){
  for(const d of sides){
    m.rod(.284*d,.665,.179,.284*d,d>0?1.285:1.528,0,.009,wood,5);
    m.rod(.638*d,.669,.017,.284*d,d>0?1.278:1.508,0,.009,wood,5);
    m.box(.283*d,d>0?1.261:1.544,.001,.23,.068,.019,red);
    m.box(.281*d,d>0?1.207:1.487,.002,.228,.049,.021,white);
    for(let i=-2;i<=2;i++){
      m.group(.201*i,.531,d*(.228-Math.abs(i)*.026),d>0?0:Math.PI,()=>{
        loop(m,0,0,0,.031,.035,.011,brass,7);
      });
    }
  }
}
