import { rig, joint, bead, gem, crown, eyes, spike, shade, arc, badge, bell, rosette, leaf, flame,
  sides, dark, red, gold, brass, pink, teal, cream, ice, pearl, slate, amethyst, moss, wood } from './forms.js';
function scimitar(m,c,chipped) {
  m.frustum(0,.004,0,.031,.029,.214,wood,8);
  m.rod(-.106,.094,0,.111,.094,0,.027,gold);
  const edge=[[-.038,.116,0,.041,c],[-.023,.236,.037,.049,c],[.024,.336,.068,.05,c]];
  if(!chipped)edge.push([.093,.414,.067,.046,cream],[.218,.463,.025,.004,cream]);
  m.curve(edge,6);
}
function book(m,c,k,mark=true) {
  for(const d of sides)m.group(.107*d,0,0,-d*.424,()=>{
    m.block(0,0,0,.212,.261,.053,c,.013);
    m.box(0,.014,-.023,.191,.268,.043,pearl);
    if(mark)badge(m,0,0,.031,.071,k,5);
  });
}
function crew(m,p) {
  const {key,c,k,accent,beat,t,step,drive,prep}=p;
  const band=key==='bedok_bandit_lord',bear=key==='bandit_kingpin',goblin=key==='goblin_warchief';
  const blue=key==='drowned_admiral',reef=key==='sunken_crown',navy=blue||reef;
  const war=key==='wilderness_warlord',bake=key==='parade_marzipan',mage=key==='last_astrologer';
  const black=key==='keeper_of_midnight';
  const y=.484+.043*Math.abs(step)+beat*.017-.056*prep;
  for(const d of sides) {
    const x=d*.137,z=.153*step*d,h=.093+Math.max(0,d*step)*.094;
    m.rod(x,y-.121,0,x,h,z,.081,bake?c:k,7);
    m.block(x,h,z+.047,.206,.171,.253,bake?c:dark,.044);
    m.frustum(x,h+.046,z,.117,.119,.046,bake?cream:brass,8);
  }
  m.group(0,y,.112*drive,0,()=>{
    const vest=chipped=>{
      m.lathe([[-.26,0,0,k],[-.227,.281,.203,accent],[-.197,.277,.211,k],[-.087,.191,.159,brass],
        [-.021,.197,.166,bake?c:k],[.088,.244,.179,k],[.188,.193,.154,accent],[.21,0,0]],11);
      if(!chipped) {
        m.rod(-.163,.121,.123,.106,-.187,.199,.023,accent);
        m.rod(.163,.121,.123,-.106,-.187,.199,.023,accent);
        if(black||mage||band||war) m.lathe([[-.327,0,0,k,-.296],[-.258,.361,.157,k,-.236],[.127,.224,.081,k,-.179],[.149,0,0]],8);
        if(mage)m.group(-.097,.011,.201,0,()=>book(m,k,gold),.89);
      }
      if(!mage)gem(m,0,-.054,.161,.073,bake?red:gold);
      if(bake)for(const d of sides)m.ellipsoid(.124*d,.084,.164,.127,.064,.054,red,7,4);
    };
    if(band||goblin)vest(false); else joint(m,p,0,0,.026,.142,.151,vest);
    for(const d of sides) {
      const right=d>0, lift=right?.069*beat:prep*.221;
      const hand=[(right?.318:.414)*d,lift-.01+.044*step*d,.113+(right?.073:.279)*drive];
      m.rod(d*.193,.114,0,...hand,.077,k,8);
      m.ellipsoid(.213*d,.111,.011,.136,.094,.138,war?brass:k,9,5);
      if (band) joint(m,p,right?-1:0,.267*d,.046,.076,.082,chipped=>{
        if(!chipped)m.frustum(.267*d,.038,.081,.101,.094,.105,brass,9);
      });
      m.group(...hand,d*.249,()=>{
        const swing=chipped=>{
          bead(m,0,0,0,.091,c);
          m.frustum(0,.049,0,.094,.097,.038,bake?pearl:accent,8);
          if(black||war) {
            m.block(0,0,.043,.213,.193,.167,black?k:slate,.042);
            if(!chipped)for(let j=-1;j<2;j++)spike(m,j*.069,.073,.082,.04,.136,black?amethyst:gold,.217);
          } else if(mage) {
            arc(m,0,.224,0,.151,gold);
            m.rod(0,.039,0,0,.207,0,.023,brass);
            if(!chipped)for(const a of sides) m.group(0,.224,0,a*.821,()=>arc(m,0,0,0,.119,brass));
          } else if(!bake)scimitar(m,reef?ice:0xc4dbdf,chipped);
        };
        if(!right||bear)joint(m,p,right?2:1,0,war||bake?.021:.218,.031,.12,swing);
        else {
          bead(m,0,0,0,.084,c);
          if(!war&&!black&&!mage)joint(m,p,2,0,.142,.112,.106,chipped=>{
            if(bake) {
              m.frustum(0,.161,.029,.104,.021,.266,cream,8);
              m.frustum(0,.257,.029,.042,.022,.081,chipped?wood:red,7);
            } else if(goblin) {
              m.curve([[0,0,0,.061,wood],[.066,.147,.083,.067,gold],[.009,.224,.182,.101,brass]],7);
              if(!chipped) m.ellipsoid(.009,.224,.192,.073,.063,.019,dark,7,5);
            } else if(navy) {
              m.rod(0,0,-.092,0,.187,.291,.092,brass,8);
              if(!chipped)flame(m,.029,.107,.089,.167,0xff8421,t);
            } else {
              m.ellipsoid(0,.049,.074,.092,.128,.103,wood,7,5);
              if(!chipped)for(let i=0;i<3;i++)bead(m,.042*Math.sin(t*5+i),.163+i*.062,.084,.054,pearl);
            }
          });
          if (black)m.group(0,-.217,.031,0,()=>bell(m,0,0,0,.099,gold));
        }
      },1,right?.367:.247+drive*1.247-prep*.494,-d*.697);
    }
    m.group(0,.368+.016*beat,.044+drive*.031,step*.106,()=>{
      m.ellipsoid(0,0,0,.264,.22,.239,c,11,7);
      if(bear||band) {
        for(const d of sides)bead(m,d*.211,.113,.017,.089,wood);
        m.ellipsoid(0,-.073,.187,.153,.089,.091,0xffc888,8,5);
        bead(m,0,-.044,.274,.038,dark);
      }
      if(goblin) for(const d of sides) {
        spike(m,.194*d,.02,.009,.111,.264,c,0,-d*1.289);
        spike(m,.068*d,-.117,.164,.032,.111,cream,.426);
      }
      if(navy||mage) for(let j=-2;j<=2;j++){
        const x=j*.071;
        m.curve([[x,-.037,.183,.068,navy?reef?teal:ice:pearl],[x*1.046,-.162,.238,.055,navy?c:cream],
          [x*1.343+.021*beat,-.298+.029*j*j,.219,.011,navy?reef?teal:ice:pearl]],7);
      }
      const cap=chipped=>{
        if(navy||band) {
          m.frustum(0,.137,0,.277,.401,.124,k,5);
          m.frustum(0,.208,0,.409,.397,.027,accent,5);
          if(blue) m.group(-.227,.164,.033,0,()=>{
            m.ellipsoid(0,.149,0,.069,.183,.054,ice,8,6);
          },1,-.231,.631);
          m.ellipsoid(0,.216,-.03,.279,.147,.258,k,8,6);
          if(reef) for(let j=-2;j<=2;j++)spike(m,j*.083,.261,.067,.043,.216-.014*j*j,red,-.103,-.216*j);
          badge(m,0,.204,.359,.078,pearl,5);
        } else if(black||war) {
          m.ellipsoid(0,.096,-.029,.298,.243,.268,k,11,6);
          if(!chipped)for(const d of sides) {
            m.ellipsoid(.206*d,-.019,.042,.077,.211,.104,k,8,5);
            m.curve([[.193*d,.086,-.021,.081,brass],[.334*d,.244,-.035,.061,gold],[.281*d,.368,.009,.013,pearl]],8);
          }
          m.frustum(0,.117,0,.31,.228,.079,dark,11);
          if(black&&!chipped)gem(m,0,.168,.248,.069,amethyst);
        } else if(mage) {
          m.ellipsoid(0,.164,-.03,.242,.171,.224,k,10,6);
          m.frustum(0,.161,0,.31,.264,.052,brass,11);
          if(!chipped)for(let i=-1;i<=1;i++)badge(m,i*.109,.193,.187,.048,gold,5);
        } else if(!chipped)crown(m,0,.218,.011,bake?.241:.167,gold,bake?teal:red);
      };
      if(war||black||mage||goblin)joint(m,p,goblin?0:2,0,.188,.111,.179,cap);
      else cap(false);
      eyes(m,.116,.031,.214,.046,!bake&&!mage,black||war?gold:null);
      if(bake) {
        for(const d of sides)m.rod(0,-.104,.213,.078*d,-.07,.212,.016,cream);
        bead(m,0,-.022,.246,.041,red);
      }
    });
  },1,.151*drive);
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
