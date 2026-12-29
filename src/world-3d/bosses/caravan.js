// Cross-border encounters. These pieces sit in body space on the moving
// saddle, so an animal turning to charge never leaves its cargo behind.
import {sides,shade,bead,gold,gleam,cream,brass,red,dark,gem,bell} from './forms.js';
import {vane,vaneTip} from '../creatures/vanes.js';
import {blade} from '../creatures/foliage.js';
import {contour} from '../creatures/contour.js';
import {surface,finish} from '../../preview-3d/surfaces.js';

function orchid(m,c){
  for(let j=0;j<5;j++){
    m.group(0,0,0,0,()=>{
      const h=j===1||j===4?.151:.113,w=j===1||j===4?.078:.049;
      vane(m,[
        [[-.008,-.006,0],[.008,-.006,0]],
        [[-w*.617,h*.292,.014],[w*.617,h*.292,.014]],
        [[-w,h*.629,.017],[w,h*.629,.017]],
        [[-w*.739,h*.921,-.003],[w*.739,h*.921,-.003]],
        [[-.001,h,-.019],[.001,h,-.019]]
      ],j%2?c:shade(c,1.181),0xffbbe2,{camber:.021,vein:0x9a2c89});
    },1,-.213,j*1.257);
  }
  m.sweep([[0,0,0,.026,cream],[0,-.024,.047,.037,0xffd0c2],[0,-.048,.056,.027,gold],
    [0,-.071,.09,.008,0xf26d21]],7,true);
  bead(m,0,.011,.034,.023,gleam);
}
export function orchidTrain(m){
  for(const d of sides){
    const high=d<0?.069:.013;
    m.curve([[0,.201,-.118,.043,0x39733a],[d*.106,.353,-.271,.026,0x32713f],
      [d*.225,.491+high,-.221,.017,0x668c49],[.442*d,.458+high,-.081,.011,0x36592f]],8);
    for(let j=0;j<4;j++){
      const x=d*(.084+.106*j),h=.397+.074*Math.sin(.933*j)+high,z=-.288+.057*j;
      m.group(x,h,z,d*(.456+.237*j),()=>orchid(m,j%2?0xe858ba:0x99329e),j===3?.921:1.116,-.281,.239*d*j);
      m.group(.182*d,.321,-.218+.043*j,d*(1.593+.371*j),()=>{
        blade(m,.343+.024*j,.071,.518,0x47914c,.048*d);
      },1,-.532+.271*j);
    }
    // Two sprays lean over the hips so that the saddle reads from behind.
    for(let j=0;j<2;j++)m.group(.143*d,.362+.022*j,-.432-.056*j,d*(2.376+.357*j),
      ()=>orchid(m,j?0xda54ab:0xaa328e),.936,-.241,-.517*j);
    m.curve([[.11*d,.307,-.298,.019,0x465d2b],[.141*d,.372,-.394,.013,0x488237],
      [.139*d,.378,-.506,.008,0x8f9e36]],6);
  }
}
export function proboscis(m,p){
  const lift=.146*p.drive-.091*p.prep;
  const x=.063*p.beat+.069*p.drive;
  const tip=[x,-.201+lift,.436+.057*p.drive];
  m.sweep([[0,.031,.116,.126,p.c],[0,-.004,.182,.113,shade(p.c,1.091)],
    [x*.143,-.077,.261,.096,p.c],[x*.476,-.169+lift*.371,.319,.079,p.c],
    [x*.778,-.217+lift*.799,.376,.066,0x59364e],[...tip,.062,0x845565]],13,true);
  m.group(...tip,.181*p.beat,()=>{
    m.ellipsoid(0,0,0,.072,.062,.03,0x906370,11,7);
    for(const d of sides)m.ellipsoid(d*.031,0,.026,.018,.029,.009,dark,8,5);
  },1,-.267-lift);
}

export function kiln(m,chip){
  // Recess the middle of the flue and introduce air through the slots.
  m.lathe([[.228,.173,.17,brass,-.176],[.302,.161,.159,0xa63e2c,-.171],
    [.379,.112,.121,dark,-.183],[.507,.123,.128,0x5e3d4c,-.204],
    [.548,.167,.177,brass,-.204],[.587,.167,.172,gold,-.204],
    [.603,.132,.141,0xb34e29,-.204],[.577,.103,.108,0x421d2b,-.204],
    [.442,.084,.085,chip?dark:0xfd5c14,-.187],[.437,0,0,red,-.184]],9);
  if(chip)return;
  for(let i=0;i<9;i++)m.group(0,.457,-.194,i*.698,()=>{
    m.sweep([[0,-.079,.119,.014,red],[0,.007,.121,.024,0xff9c11],
      [0,.066,.13,.008,0xffd040]],5);
  });
  for(const d of sides){
    for(let j=0;j<3;j++){
      const x=d*(.269-.026*j),h=.133+.047*j,z=.106-.167*j;
      m.group(x,h,z,0,()=>{
        m.lathe([[-.089,.099,.109,dark],[.047,.156,.141,brass],
          [.076,.164,.143,0xff5b13],[.109,.132,.121,0x372539],[.203,.117,.095,0x57424e],
          [.217,.082,.073,0x342337],[.219,.032,.04,red]],8);
        m.sweep([[0,.182,.012,.074,0x602434],[0,.244,-.019,.059,0xff6927],
          [0,.33,-.066,.042,gold],[0,.407,-.122,.002,gleam]],7);
        m.group(0,.116,.12,0,()=>gem(m,0,0,0,.043,red));
      },1,-.271,-d*(.769-.212*j));
    }
  }
}

function ore(m,r,h){
  const facet=0x821e38;
  m.lathe([[-.061,r*.52,r*.63,facet],[0,r,r,0x901b34],[h*.417,r*.93,r*.812,0xb73449,-.018],
    [h*.718,r*.745,r*.778,0xd31632,-.052,0,r*.15],[h,r*.031,r*.024,0xff8f8f,-.088,0,r*.396]],5,false,true);
  const glint=[r*.437,h*.653,r*.631-.046];
  m.tri([r*.079,.017,r*.847],glint,[r*.026,h*.51,r*.831-.029],0xe9464c);
  m.sweep([[...glint,.012,0xff8d85],[r*.379,h-.019,-.072,.002,0xffd0bc]],4);
}
export function geode(m,chip){
  surface(m,finish.crystal,()=>{
    for(let j=0;j<3;j++)for(let i=-2;i<=2;i++){
      if((chip&&j<2)||j===2&&Math.abs(i)===2)continue;
      const a=Math.abs(i),r=.128-.016*j,h=.481-a*.096+(j===1?.067:-.036*j)-.058*(i===1);
      m.group(i*.137,.275-.078*a,-.312+.208*j,.431*i-.392*j,()=>ore(m,r,h),
        1,-.524+.431*j,-.433*i);
    }
  });
}
export function carmineJaw(m,p,chip){
  const open=.091*p.drive+.011*p.beat;
  contour(m,[[.029,0,-.037,-.037],[.126,.193,-.108,.039],[.211,.174,-.051,.031],
    [.291,.126,-.061,.001],[.347,.072,-.093,-.024],[.384,0,-.101,-.101]],0xb33d26,
    {belly:0x621d2c,n:14,back:0xcf653d});
  m.group(0,-.073,.118,0,()=>{
    contour(m,[[-.057,0,-.04,-.04],[.011,.174,-.114,-.03],[.116,.158,-.109,-.051],
      [.204,.09,-.113,-.057],[.251,0,-.084,-.084]],0xc57747,{n:13,belly:0x682432,back:0x52152a});
    if(!chip)for(const d of sides)for(let i=0;i<3;i++){
      const x=d*(.047+.041*i);
      m.sweep([[x,-.091,.193-.047*i,.026,brass],[x,-.052,.188-.047*i,.024,cream],
        [x,-.017,.177-.047*i,.002,cream]],6);
    }
  },1,open*4.853);
  for(const d of sides){
    m.ellipsoid(.054*d,-.019,.307,.017,.011,.024,0x671828,7,5);
    vaneTip(m,[d*.037,.112,.142],[d*.148,.113,.201],
      [d*.241,.177,.018],[d*.022,.061,.017],0xd5502a,0x822133);
  }
}

// Each shingle grows from two points on the hide, lifts over the
// previous row and ends in a pointed, gold-edged keel.
export function scaleMail(m,skin,broken){
  const n=m.coarse?4:5;
  for(let i=-n;i<=n;i++){
    const a=1.967*i/n;
    const count=m.coarse?5:6;
    for(let j=0;j<count;j++){
      if(broken&&i>0&&j>=count-3)continue;
      const z=-.357+j*(.671/(count-1))-.054*(i%2);
      const arc=.539*4/n,l=m.coarse?.149:.126;
      const root=(u,v,h)=>skin(z+l*u,a+arc*v,h).slice(0,3);
      const axis=skin(z,a).slice(3);
      const at=vane(m,[
        [root(.69,-.472,.009),root(.69,.472,.009)],
        [root(.24,-.893,.036),root(.24,.893,.036)],
        [root(-.277,-.932,.063),root(-.277,.932,.063)],
        [root(-.782,-.551,.071),root(-.782,.551,.071)],
        [root(-1.132,-.012,.092),root(-1.132,.012,.092)]
      ],(i+j)%2?0xd32736:0xa9222c,0xe56938,{camber:.019,axis,vein:0xff7640,band:.104});
      if(!m.coarse)m.sweep([.381,.517,.758,.998].map(u=>[...at(u,.511,.003),.006,0xff9963]),4);
    }
  }
}

// The lantern hangs below a raised tail. Move the chain's top and the
// final tail joint together, then swing the weight after the strike.
export function lanternTail(m,p,broken,draw){
  const lift=.041*p.beat+.063*p.prep-.085*p.drive;
  const x=-.532-.096*p.drive+.045*p.step;
  const z=-.014+.181*p.drive;
  const rows=[
    [0,.034,-.396,.136,p.c],[-.106,.028,-.529,.148,p.c],[-.231,.126,-.594,.129,red],
    [-.355,.318,-.557,.107,p.c],[-.397,.563+lift*.45,-.416,.093,red],
    [-.445,.682+lift,-.272,.064,p.c],[x,.664+lift,z-.074,.04,red],[x,.61+lift,z,.022,gold]
  ];
  if(broken)rows.splice(5);
  m.sweep(rows,11,true);
  for(let i=2;i<rows.length-1;i++){
    const [x,y,z,r]=rows[i];
    m.group(x,y,z,0,()=>{
      m.lathe([[-.091,.083,.098,0x79102a],[.011,.144,.151,0xf06b39],
        [.108,.109,.097,red],[.141,0,0,0xab2a28]],8);
    },r*8.403,-.474+.36*(i-2),.464);
  }
  if(!broken){
    m.group(x,.61+lift,z,0,()=>{
      m.rod(0,.007,0,0,-.105,0,.012,brass,7);
      m.group(0,-.271,0,0,draw);
    },1,-.353*p.drive+.091*p.beat,.31*p.step-.103*p.beat);
  }
}

export function standards(m){
  for(const d of sides){
    m.rod(d*.29,.427,-.089,d*.416,.4,.099,.024,brass,8);
    m.group(d*.416,.4,.099,d*.882,()=>{
      m.rod(-.146,0,0,.146,0,0,.019,gold);
      const rows=[];
      for(let j=0;j<5;j++){
        const w=j===4?.003:.097;
        rows.push([[-w,-.09*j,.031*j],[w,-.09*j,.031*j]]);
      }
      vane(m,rows,red,gold,{camber:.033,band:.156});
      gem(m,0,-.149,.084,.059,gold);
      bell(m,0,-.406,.135,.039,gold);
    },1,.053,.241*d);
  }
}
