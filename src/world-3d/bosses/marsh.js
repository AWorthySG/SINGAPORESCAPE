import { rig, joint, toe, bead, gem, crown, eyes, spike, shade, arc, badge, bell, rosette, leaf, blossom,
  sides, dark, red, gold, brass, pink, teal, cream, ice, pearl, slate, amethyst, moss, wood } from './forms.js';

function tortoise(m,p) {
  const {key,t,c,k,step,beat,drive,prep}=p;
  const island=key==='kusu_tortoise',lotus=key==='lotus_ferryman',temple=key==='saffron_reliquary';
  const glass=key==='glass_tide';
  const y=.246+.029*beat+.037*Math.abs(step);
  m.ellipsoid(0,y-.044,0,.374,.161,.404,c,10,6);
  for(const d of sides)for(const b of sides) {
    const s=step*b*d;
    const x=d*.319,z=b*.221+.083*s;
    const paddles=chipped=>{
      if(temple) {
        m.ellipsoid(x,.126+.06*Math.max(0,s),z,.116,.121,.166,c,8,5);
        for(let i=-1;i<2;i++)spike(m,x+.049*i,.082,z+.134,.027,.073,pearl,1.938);
      } else m.group(x,y-.116+.061*s,z,.808*d*b,()=>{
        m.ellipsoid(0,0,.129*b,.128,.061,chipped?.137:.237,c,8,5);
        for(let j=-1;j<=1;j++)bead(m,.061*j,.049,.114*b,.034,k);
      },1,b*(.216+Math.sin(t*5)*.144));
    };
    if(lotus&&d===-1&&b===1)joint(m,p,2,x-.101,y-.112,z+.131,.143,paddles);
    else paddles(false);
  }
  m.group(0,y,0,0,()=>{
    joint(m,p,0,-.176,.236,-.106,.191,chipped=>{
      m.lathe([[0,0,0,gold],[.011,.418,.487,p.accent],[.069,.444,.497,k],[.128,.43,.478,k],
        [.254,.313,.361,shade(k,1.217)],[.323,.116,.181,k],[.346,0,0]],glass?7:11,!glass);
      for(let j=0;j<8;j++) {
        if(chipped&&(j===5||j===6))continue;
        const a=j*.785;
        m.group(.353*Math.sin(a),.155,.401*Math.cos(a),a,()=>{
          m.frustum(0,0,0,.126,.108,.092,glass?ice:k,6);
          m.frustum(0,.062,0,.081,.059,.061,temple?gold:shade(k,1.38),6);
        },1,1.053);
      }
      if(lotus) {
        rosette(m,0,.311,0,.368,moss,8,.146,.376);
        for(let j=0;j<6;j++) m.group(0,.339,0,j*1.047,()=>{
          m.ellipsoid(0,.086,.086,.066,.119,.042,pink,7,5);
        },1,.316);
        bead(m,0,.457,0,.089,cream);
      }
    });
    if(island) {
      const palm=(x,z,s)=>{
        m.group(x,.277,z,0,()=>{
          m.curve([[0,0,0,.031,wood],[.051,.159,0,.023,brass],[0,.274,0,.019,wood]],6);
          rosette(m,0,.268,0,.218,moss,7,-.266,.307);
        },s);
      };
      palm(-.137,-.057,1.061);palm(.108,-.174,.88);
      m.box(.084,.389,.074,.174,.116,.141,pearl);
      m.frustum(.084,.491,.074,.186,0,.111,red,4);
    }
    if(!lotus)joint(m,p,2,0,temple?.503:.322,-.009,.128,chipped=>{
      if(temple) {
        for(let j=0;j<(chipped?1:3);j++){
          const r=.224-j*.047;
          m.frustum(0,.373+.126*j,0,r*.631,r*.635,.079,red,6);
          m.frustum(0,.437+.126*j,0,r,r*.36,.081,gold,6);
        }
      } else if(!chipped) for(let j=-2;j<=2;j++) {
        if(glass)spike(m,0,.27-.026*j*j,j*.132,.111,.157-.017*j*j,ice,-.561);
        else if(!island) {
          spike(m,.106*j,.261-.018*j*j,.013,.046,.116,j%2?red:teal,-.386,-j*.35);
          if(j%2)bead(m,.091*j,.343,.021,.039,pink);
        } else bead(m,.12*j,.023,.456-j*j*.017,.047,gold);
      }
    });
    const h=.081+prep*.084;
    m.group(0,h,.457+.216*drive,0,()=>{
      m.ellipsoid(0,.027,.044,.21,.189,.197,c,10,6);
      eyes(m,.11,.084,.194,.048,temple||lotus);
      joint(m,p,1,0,-.046,.214,.079,chipped=>{
        m.ellipsoid(0,-.038,.166,.124,.047,.122,pearl,8,5);
        if(!chipped)spike(m,0,-.026,.209,.065,.113,glass?ice:gold,1.801);
      });
      if(island)crown(m,0,.219,0,.117);
      if(!glass&&!temple&&!lotus&&!island)rosette(m,0,.206,0,.213,red,6,.402);
    },1,drive*.212-.116);
  });
}
function frog(m,p) {
  const {key,c,k,beat,t,hit,step,drive,prep}=p;
  const drum=key==='nipa_drummer',bellFrog=key==='jade_bellkeeper', stone=key==='ubin_stone_frog',forest=key==='kranji_bullfrog_emperor';
  const jump=Math.max(0,step*.141)+Math.sin(p.swing*3.142)*.116;
  const base=.332+.04*beat-.074*prep+jump;
  m.group(0,base,.216*drive,0,()=>{
    for(const d of sides)for(const a of sides) {
      const v=step*d*a,h=-.248+.057*Math.max(0,v);
      const foot=chipped=>{
        if(a<0)m.ellipsoid(d*.292,-.143,-.093,.153,.179,.204,k,9,6);
        m.rod(.171*d,-.062,.113*a,.269*d,h,.177*a,.071,c,6);
        for(let j=-1;j<=1;j++){
          const x=.266*d+.072*j,z=.177*a+.119-.023*j*j;
          m.rod(.269*d,h,.177*a,x,h-.036,z,.027,k,6);
          bead(m,x,h-.036,z,chipped?.016:.036,c);
        }
      };
      if(d<0&&stone&&a<0)joint(m,p,2,-.292,-.12,-.131,.147,foot);
      else if(d<0&&bellFrog&&a>0)joint(m,p,1,-.266,h,.26,.102,foot);
      else foot(false);
    }
    joint(m,p,0,.039,.213,-.093,.191,chipped=>{
      m.ellipsoid(0,.009,-.044,.359,.273,.369,c,11,6);
      if(!chipped&&!bellFrog) rosette(m,0,.231,-.074,.396,moss,9,drum?-.268:.16,.407);
      if(forest&&!chipped) blossom(m,-.147,.271,-.106,.119,pink);
      if(stone) for(let i=-2;i<=2;i++)bead(m,i*.117,.206-.029*i*i,.041,.089,i%2?k:moss);
    });
    const throat=chipped=>m.ellipsoid(0,-.028,.147,.254,.228,chipped?.159:.206+.053*Math.sin(t*5),pearl,10,6);
    if(forest) joint(m,p,2,0,-.046,.35,.157,throat); else throat(false);
    m.ellipsoid(0,.132,.142,.317,.144,.217,c,10,6);
    for(const d of sides)bead(m,.183*d,.215,.188,.128,c);
    eyes(m,.176,.226,.284,.074,!forest);
    m.ellipsoid(0,.106,.352,.138,.031+hit*.051,.026,dark,9,5);
    if(!bellFrog)joint(m,p,1,0,.079,.366+drive*.586,.085,chipped=>{
      if(chipped)return;
      m.curve([[0,.086,.339,.021,pink],[0,.066,.369+drive*.327,.038,red],[.053,.081,.397+drive*.61,.026,pink]],7);
    });
    if(forest)crown(m,0,.302,.103,.107);
    if(drum)joint(m,p,2,0,-.119,.456,.128,chipped=>{
      m.frustum(0,-.141,.396,.153,.183,.164,chipped?wood:red,10);
      m.frustum(0,-.054,.396,.191,.181,.041,gold,10);
      for(const d of sides) {
        m.rod(.225*d,-.176,.273,.11*d,.042+beat*.073*d,.419,.019,wood,6);
        bead(m,.11*d,.042+beat*.073*d,.419,.039,gold);
      }
    });
    if(bellFrog) joint(m,p,2,0,.291,-.208,.176,chipped=>{
      if(chipped)return;
      m.group(0,.146,-.207,.33,()=>bell(m,0,0,0,.229,gold),1,-.383,beat*.269);
      m.frustum(0,.004,.013,.332,.321,.048,red,12);
      gem(m,0,.022,.333,.069,red);
    });
  },1,drive*.142);
}
function monitor(m,p) {
  const {c,k,key,drive,step,beat}=p,white=key==='buaya_putih';
  const y=.257+.033*Math.abs(step);
  joint(m,p,0,.092,y+.212,-.123,.167,chipped=>{
    m.ellipsoid(0,y,0,.309,.218,.453,c,11,6);
    for(let j=-2;j<=2;j++) {
      if(chipped&&j<0)continue;
      spike(m,0,y+.182-.014*j*j,.122*j,.097,.141,k,-.521);
      if(!white)for(const d of sides)bead(m,d*.184,y+.141-.017*j*j,.113*j,.039,gold);
    }
  });
  const end=[-.438+.156*beat,.569-.141*drive,-.293+.418*drive];
  joint(m,p,2,...end,.116,chipped=>{
    const path=[[0,y,-.273,.158,c],[-.106,.173,-.451,.116,k],[-.299,.231,-.446,.099,c],
      [-.426,.422,-.416,.078,k]];
    if(!chipped)path.push([...end,.035,c],[end[0]+.129,end[1]+.057,end[2],.011,k]);
    m.curve(path);
  });
  for(const d of sides)for(const u of sides) {
    const x=.311*d, z=u*.216+.086*d*u*step;
    m.rod(.204*d,.212,z,x,.092,z,.073,c);
    toe(m,x,.078,z,.091,k);
  }
  m.group(0,.326+beat*.028,.416+drive*.269,0,()=>{
    m.ellipsoid(0,0,0,.236,.182,.256,c,10,6);
    eyes(m,.136,.056,.187,.053,false);
    joint(m,p,1,0,0,.303,.126,chipped=>{
      const z=white?.199:.124;
      m.ellipsoid(0,-.066-drive*.097,.171,.182,.078,z,k,9,5);
      m.ellipsoid(0,.012,.156,.177,.082,z,c,9,6);
      if(!chipped) for(let j=-2;j<=2;j++)spike(m,.06*j,-.018,z+.157-j*j*.016,.021,.071,cream,2.85);
    });
    if(white)spike(m,0,.123,.121,.051,.111,gold,.41);
    else rosette(m,0,.132,.011,.151,moss,6,.306);
  });
}

export const marshBosses={
  kusu_tortoise:rig(tortoise,1.217,.936,0x36b9a7,0x689c52,0xfac05c),
  breakwater_terrapin:rig(tortoise,1.121,.856,0x1e8980,0x236980,0xffaf69),
  lotus_ferryman:rig(tortoise,1.188,.917,0x357662,0x9b3565,0xffca65),
  saffron_reliquary:rig(tortoise,1.079,1.021,0xdea445,brass,gold),
  glass_tide:rig(tortoise,1.241,.837,0x54ad9a,0x398ab5,cream),
  ubin_stone_frog:rig(frog,.971,.858,0x959586,0x6d6867,moss),
  kranji_bullfrog_emperor:rig(frog,.978,.929,0x81a634,0x5d7539,pink),
  nipa_drummer:rig(frog,.993,.876,0x86a946,0x345d34,0xd09841),
  jade_bellkeeper:rig(frog,.976,.987,0x64ae89,0x307355,0xf7c35a),
  buaya_putih:rig(monitor,1.213,.813,0xf6e6c8,0xe2ac65,pearl),
  biawak_besar:rig(monitor,1.198,.843,0x2f6b58,0xf5be46,gold),
};
