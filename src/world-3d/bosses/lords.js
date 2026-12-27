import {scroll} from './brush.js';
import {rig,joint,bead,gem,badge,loop,shade,sides,gold,brass,red,teal,cream,ice,gleam,slate} from './forms.js';
import {ink,pad,sculpture,tau} from './finish.js';
import {captain,house} from './tricorn.js';
import {atlas,sleeve} from './regalia.js';

function cape(m,p,s){
  const {beat,drive,prep,k}=p;
  const hue=s.war||s.bake?0xaf223a:s.navy?0x185779:s.goblin?red:k;
  for(const d of sides){
    const edges=[];
    for(let i=0;i<=7;i++){
      const a=(i*.279+.27)*d,f=.311+.042*Math.sin(i*4.134+beat);
      const x=f*Math.sin(a),z=-f*Math.cos(a);
      const sweep=.141*drive+.049*beat;
      edges.push([[.184*Math.sin(a),.165,-.167*Math.cos(a)],
        [x,-.047,z-.054],[x*1.266,-.324-.027*(i%2)+.059*prep,z*1.19-.083-sweep]]);
      if(!i)continue;
      const [u,v,w]=edges[i-1],[a1,b,c]=edges[i];
      const pigment=i%2?hue:shade(hue,1.218);
      m.quad(u,a1,b,v,pigment);m.quad(v,b,c,w,pigment);
      m.rod(...w,...c,.013,s.navy?ice:s.bake?cream:gold,6);
      if(i===7){
        m.rod(...a1,...b,.017,gold,6);m.rod(...b,...c,.014,brass,6);
      }
    }
  }
}
function vest(m,p,s,chip){
  const {c,k}=p;
  const bright=s.bake?cream:s.war?brass:gold;
  const fabric=s.war?slate:s.bake?c:s.band?0x65352c:s.bear?0x5a2944:k;
  const wide=s.mage||s.black?.351:s.war?.314:.269;
  m.lathe([[-.266,0,0,fabric],[-.223,wide,.217,bright],[-.198,wide,.213,fabric],[-.129,.242,.193,fabric],
    [-.074,.217,.184,brass],[-.019,.217,.184,fabric],[.097,.253,.193,shade(fabric,1.236)],
    [.169,.218,.162,fabric],[.189,.178,.127,fabric],[.207,0,0]],15,true);
  m.frustum(0,-.061,0,.229,.224,.047,s.band?red:s.bake?cream:ink,13);
  if(chip)return;
  for(const d of sides){
    if(s.bake){
      m.ellipsoid(.091*d,.056,.181,.109,.057,.053,teal,11,7);
      m.curve([[0,-.121,.204,.008,cream],[d*.071,-.156,.202,.013,cream],[d*.128,-.129,.177,.013,cream],
        [.196*d,-.166,.153,.011,cream],[d*.233,-.136,.087,.009,cream]],6);
      continue;
    }
    const trim=s.goblin?red:s.black?0xe9a2ff:s.bear?0xef5846:bright;
    m.curve([[.184*d,.181,.108,.033,trim],[d*.137,.096,.169,.028,trim],[.077*d,-.031,.19,.014,trim],
      [d*.139,-.198,.194,.018,trim]],8);
    for(let i=0;i<3;i++){
      const x=d*(.063+.033*i);
      if(s.mage||s.black)badge(m,d*.199,-.186+.074*i,.144,.028,gleam,4);
      if(s.navy||s.band)bead(m,d*.112,.103-.056*i,.166,.016,gold);
      if(s.war||s.bear)m.block(x,-.149,.177-.019*i,.049,.121,.033,i%2?brass:slate,.007);
    }
  }
  if(s.goblin||s.war){
    m.ellipsoid(0,.012,.207,.066,.063,.034,cream,10,6);
    for(const d of sides)bead(m,.021*d,.011,.236,.015,ink);
    m.block(0,-.036,.211,.073,.039,.041,cream,.007);
  }else gem(m,0,s.bake?.062:-.057,.204,s.bake?.063:.056,s.bake||s.band?red:s.reef?ice:gold);
}
function boots(m,p,s,d,y){
  const {c,k,step,drive,prep}=p;
  const x=d*(.136+.043*drive),z=d*(.142*step-.076*drive);
  const h=.086+.089*Math.max(0,d*step)+Math.max(0,-d)*.042*prep;
  m.curve([[d*.116,y-.136,0,.093,k],[d*.156,.186,z+.026,.099,s.bake?c:slate],[x,h,z,.079,c]],8);
  if(s.bake||s.goblin||s.bear)pad(m,x,h,z,.109,c,s.bake?null:cream);
  else{
    m.group(x,h,z,d*.127,()=>m.lathe([[-.078,0,0,ink],[-.069,.112,.139,0x28152a,.046],
      [-.042,.117,.142,brass,.043],[-.029,.108,.139,ink,.042],[.016,.106,.136,ink,.039],
      [.063,.093,.116,ink,.011],[.107,.086,.079,ink],[.116,0,0]],14,true));
    m.ellipsoid(x,h-.009,z+.111,.106,.064,.099,s.war?slate:0x5c3742,10,7);
    if(s.war||s.band||s.navy)gem(m,x,h+.041,z+.146,.036,gold);
  }
  m.frustum(x,h+.069,z,.118,.119,.043,s.bake?cream:brass,10);
}
function crew(m,p) {
  const {key,c,beat,step,drive,prep}=p,s=house(key);
  const y=.462+.036*Math.abs(step)+beat*.012-.048*prep;
  for(const d of sides)boots(m,p,s,d,y);
  m.group(0,y,.101*drive-.026*prep,.216*drive-.171*prep,()=>{
    cape(m,p,s);
    if(s.goblin&&!p.arm){
      m.rod(-.265,-.248,-.12,-.411,.749,-.136,.019,brass,7);
      const top=[-.404,.681,-.142],tip=[-.653,.604+.027*beat,-.166];
      m.quad(top,tip,[-.686,.203,-.192],[-.362,.302,-.147],red);
      m.quad([-.362,.302,-.147],[-.686,.203,-.192],tip,top,red);
      m.rod(...top,...tip,.012,gold,5);
      m.ellipsoid(-.518,.471,-.143,.069,.076,.038,cream,8,6);
      for(const d of sides)bead(m,-.518+d*.031,.48,-.104,.016,ink);
      m.rod(-.587,.326,-.131,-.466,.401,-.121,.011,cream,5);
      m.rod(-.594,.392,-.129,-.466,.313,-.108,.011,cream,5);
    }
    if(!p.arm)for(const d of sides){
      if(s.navy||s.black)for(let i=0;i<3;i++){
        const tint=s.black?0x502276:s.reef?0x128886:0x23677d;
        scroll(m,.204*d,-.069-.083*i,.077-.061*i,d,.763,tint,s.black?0xd686ff:0x64ebd9,d*.331,d*.513);
      }
      if(s.bear||s.war||s.mage||s.band||s.bake){
        const trim=s.mage?0xc99f5f:s.bake?cream:s.war?0x67414d:s.bear?0xe6a467:0x753320;
        for(let i=0;i<5;i++){
          const x=.126+.041*i;
          m.ellipsoid(x*d,.134-.016*i,.174-.031*i,.066,.067,.069,trim,9,6);
          if(i%2===0)m.frustum(d*x,.077-.016*i,.206-.031*i,.005,.037,.101,shade(trim,1.131),7);
        }
      }
    }
    const body=chip=>sculpture(m,key+'/coat/'+c+'/'+chip,q=>vest(q,p,s,chip));
    if(s.goblin||s.band||s.mage)body(false);
    else joint(m,p,0,0,.031,.167,.163,body);
    if(s.mage){
      m.group(.068,.039+.043*beat,.319,.07,()=>{
        joint(m,p,0,0,-.014,.021,.123,chip=>atlas(m,p,s,chip));
        joint(m,p,2,.097,.058,.066,.089,chip=>{
          if(!chip)m.group(.108,0,.067,0,()=>{
            loop(m,0,0,0,.064,.064,.005,gold,13);
            badge(m,0,0,.009,.041,gleam,5);
          },1,.033,p.t*.319);
        });
      },1,.403-.312*prep,.14*beat);
    }
    for(const d of sides)sleeve(m,p,s,d);
    m.group(0,.347+.015*beat,.039+.047*drive,step*.109-.215*drive,()=>captain(m,p,s),
      s.bake?1.172:1.042,.046*drive-.141*prep,s.black?.123*beat:0);
  },1,.132*drive);
}
export const lordsBosses={
  goblin_warchief:rig(crew,1.097,1.241,0x8abb3d,0x5b3131,red),
  bandit_kingpin:rig(crew,1.193,1.217,0xaf633a,0x8b2731,gold),
  bedok_bandit_lord:rig(crew,1.141,1.234,0xb97434,0x874231,red),
  wilderness_warlord:rig(crew,1.204,1.266,0x462532,0x643442,0xf1a02b),
  drowned_admiral:rig(crew,1.202,1.233,0x46ac9f,0x1e4969,gold),
  sunken_crown:rig(crew,1.196,1.289,0x53b6b0,0x236563,0xb87847),
  last_astrologer:rig(crew,1.172,1.238,0xffd699,0x52336c,gold),
  keeper_of_midnight:rig(crew,1.203,1.272,0x251636,0x6e418e,0xdd8dff),
  parade_marzipan:rig(crew,1.091,1.253,0xd1783a,0xbf6625,cream),
};
