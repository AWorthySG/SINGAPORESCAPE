import { rig, joint, bead, gem, crown, eyes, spike, shade, arc, badge, bell, rosette, leaf, blossom,
  sides, dark, red, gold, brass, pink, teal, cream, ice, pearl, slate, amethyst, moss, wood } from './forms.js';

function root(m,x,z,r,c,raise=0,reach=0) {
  m.curve([[x*.38,.427,z*.33,r,c],[x*.409,.226,z*.67,r*.91,c],[x*.789,.079+raise*.3,z*.736+reach*.433,r*.78,shade(c,1.181)],
    [x,.059+raise,z+reach,r*.536,c],[x*1.137,.038+raise*.69,z*1.076+reach,.016,c]],7);
}
function canopy(m,p,x,y,z,r,j) {
  const {key,k}=p;
  m.ellipsoid(x,y,z,r,r*.68,r*.957,k,9,6);
  for(let i=0;i<4;i++){
    const a=i*1.571+j;
    m.ellipsoid(x+r*.537*Math.sin(a),y+.081*r,z+r*.498*Math.cos(a),.578*r,.572*r,.549*r,i%2?shade(k,1.202):k,7,5);
  }
  m.ellipsoid(x,y+.457*r,z,.596*r,.406*r,.704*r,shade(k,1.332),7,5);
  if (key==='ancient_tembusu')blossom(m,x,y+.074*r,z+r*.926,r*.467,cream);
  if (key==='strangler_fig_mother')for(let u=-1;u<=1;u++)bead(m,x+.057*u,y-r*.43,z+r*.752,.036,red);
}
function tree(m,p) {
  const {key,k,c,t,accent,drive,beat,prep,step}=p;
  const haunting=key==='banyan_wraith', star=key==='banyan_matriarch', oak=key==='twelve_oaks',pinkTree=key==='supertree_guardian';
  const bellTree=key==='bellroot_warden', figs=key==='strangler_fig_mother',hive=key==='tualang_treant';
  const high=.632+.027*beat-.112*drive;
  const large=star||oak;
  const y=haunting?.137+.069*beat:0;
  m.group(0,y,.071*drive,0,()=>{
    const arms=bellTree||oak;
    joint(m,p,arms?1:haunting?0:2,-.216,.126,.197,.139,chipped=>{
      for(let i=0;i<9;i++) {
        const a=i*.698;
        if(chipped&&i===8)continue;
        const w=i%2?.37:.419;
        root(m,Math.sin(a)*w,Math.cos(a)*w,oak?.061:.092,i%2?c:shade(c,.81),
          Math.max(0,step*Math.sin(a)*.136)+(i===8?.139*prep:0),arms&&i===8?.346*drive:0);
      }
    });
    const trunk=chipped=>{
      m.lathe([[.051,0,0,c],[.142,.332,.287,c],[.301,.234,.197,c],[high,.201,.176,c],[high+.176,.261,.211,c],[high+.212,0,0]],11,true);
      for(let j=0;j<(oak?8:4);j++) {
        const a=j*1.571+(j>3?.785:0),x=Math.sin(a),z=Math.cos(a);
        if(chipped&&j===1)continue;
        m.curve([[x*.239,.162,z*.243,.069,c],[x*.171,.347,z*.163,.043,shade(c,1.163)],
          [x*.193-.044*z,high-.036,z*.16+.073*x,.05,c],[x*.279,high+.186,z*.216,.068,c]],7);
      }
      if(star)badge(m,0,.286,.239,.098,gold,6);
    };
    if(!haunting)joint(m,p,0,0,.423,.201,.149,trunk);else trunk(false);
    const face=chipped=>{
      if(haunting) {
        m.ellipsoid(0,.47,.194,.171,.199,.066,chipped?slate:pearl,8,6);
        for(const d of sides)spike(m,.116*d,.537,.166,.043,.177,cream,-.037,-.367*d);
      }
      if(!bellTree) {
        const z=haunting?.243:oak?.303:.247;
        if(oak) {
          m.ellipsoid(0,.469,.222,.177,.193,.111,shade(c,1.24),8,5);
          for(const d of sides)spike(m,.162*d,.516,.202,.039,.223,c,-.178,-d*.923);
        }
        eyes(m,.097,.472,z,.046,large||haunting,large?gold:haunting?amethyst:null);
        m.ellipsoid(0,.388,z+.018,.059,.027,.023,dark,7,4);
      }
    };
    if(haunting)joint(m,p,2,0,.471,.206,.136,face);else face(false);
    for (const d of sides) {
      m.group(.172*d,high-.171,.031,-.33*d,()=>{
        const x=d*(large?.313:.252),h=.207+d*.077*beat+prep*.187,z=.046+(d<0?drive*.514:0);
        const out=chipped=>{
          m.curve([[0,0,0,.079,c],[d*.132,.109,.068,.071,c],[x,h,z,chipped?.027:.061,c]],7);
          if(!chipped)for(let i=-1;i<=1;i++) {
            m.curve([[x,h,z,.044,c],[x+.061*d,h+.086+.041*i,z+.027*i,.024,c],
              [x+.076*d+.037*i,h+.143+.019*i,z+.052+i*.071,.006,k]],6);
          }
          if(figs||star||haunting)for(let i=0;i<3;i++) {
            const u=x+.077*d*i;
            m.curve([[u,h+.211,-.056*i,.023,c],[u+.03,h-.117,-.041,.016,c],
              [u+.03*beat,h-.379+.073*i,.076,.004,c]],5);
          }
        };
        if(d<0&&!arms)joint(m,p,1,x,h,z,.129,out);else out(false);
        if(hive&&d>0) joint(m,p,2,x,h-.016,z+.101,.109,chipped=>{
          if(chipped)return;
          for(let j=-2;j<=2;j++)m.frustum(x,h-.051+.049*j,z+.117,.091-.008*j*j,.091-.01*j*j,.046,j%2?gold:brass,9);
          bead(m,x,h-.058,z+.206,.031,dark);
        });
      });
    }
    if(bellTree)joint(m,p,2,0,.281,.239,.128,chipped=>{
      if(!chipped) m.group(0,.237,.204,0,()=>bell(m,0,0,0,.152,gold),1,0,.246*beat);
    });
    const cap=chipped=>{
      if(pinkTree) {
        m.lathe([[high-.064,.177,.177,c],[high+.098,.237,.237,k],[high+.293,.429,.429,accent],[high+.367,.457,.457,k],[high+.391,.407,.407,c],[high+.233,.162,.162,accent],[high+.209,0,0]],12);
        for(let i=0;i<12;i++){
          const a=i*.5236;
          m.curve([[0,high+.233,0,.022,accent],[.25*Math.sin(a),high+.313,.25*Math.cos(a),.024,pink],
            [.38*Math.sin(a),high+.39,.38*Math.cos(a),.041,k],[.457*Math.sin(a),high+.394,.457*Math.cos(a),.032,pink]],6);
          if(chipped&&i%2)continue;
          m.group(.26*Math.sin(a),high+.237,.26*Math.cos(a),a,()=>{
            m.ellipsoid(0,0,0,.091,.182,.09,k,8,5);
          },1,.733);
        }
      } else if(bellTree||haunting) {
        for(let i=-2;i<=2;i++){
          m.curve([[0,high-.139,0,.087,c],[i*.143,high+.091,-.039,.059,c],[i*.157,high+.308,-.089,.013,c]],7);
          rosette(m,.166*i,high+.201,-.081,.158,k,5,.134);
        }
      } else {
        for(let i=0;i<(large?6:4);i++) {
          if(chipped&&i===1)continue;
          const a=i*(large?1.047:1.571),r=large?.33:.241;
          canopy(m,p,Math.sin(a)*r,high+.171+.043*Math.cos(a*2),Math.cos(a)*r-.048,.216,i);
        }
        canopy(m,p,.061*beat,high+.322,-.053,large?.293:.231,0);
      }
    };
    if(oak||pinkTree)joint(m,p,2,0,high+.303,-.033,.208,cap);
    else cap(false);
  });
}
function oracle(m,p) {
  const {key,c,k,t,drive,step,beat}=p,sun=key==='sundial_bloom';
  const h=.547+.083*beat;
  joint(m,p,0,0,.273,0,.112,chipped=>m.rod(0,.034,0,0,h,.063,chipped?.051:.104,moss,7));
  joint(m,p,1,-.188,.073,.123,.126,chipped=>{
    rosette(m,0,.061,0,.439,k,7,.219,.397);
    if(!chipped)for(const d of sides)root(m,.223*d,.227,.046,k,.036,.223*drive);
  });
  m.group(0,h,.121+drive*.17,0,()=>{
    joint(m,p,2,-.257,.179,.037,.137,chipped=>{
      for(let i=0;i<14;i++) {
        if(chipped&&i%3===0)continue;
        m.group(0,0,0,0,()=>{
          m.ellipsoid(0,.288,0,.123,.188,.079,i%2?c:k,8,5);
          if(sun)spike(m,0,.376,.014,.037,.141,brass);
          else bead(m,0,.341,.073,.037,cream);
        },1,-.291,i*.449+.122*beat);
      }
    });
    m.ellipsoid(0,0,0,.244,.245,.184,cream,10,6);
    eyes(m,.11,.017,.161,.049,false);
    crown(m,0,.239,.054,.107,gold,red);
    if(!sun)leaf(m,.127,-.073,.191,.821,.13,red,.167);
    else for(const d of sides)m.rod(0,-.043,.167,.07*d,-.026,.167,.012,dark);
  },1,-.246+drive*.291,step*.093);
}

export const woodlandBosses={
  ancient_tembusu:rig(tree,1.164,1.226,0x994d2c,0x65a636,cream),
  tualang_treant:rig(tree,1.196,1.24,0xb97846,0x7ca72c,gold),
  supertree_guardian:rig(tree,1.163,1.201,0xc35690,0xf680ba,pink),
  strangler_fig_mother:rig(tree,1.21,1.225,0x8c5131,0x548729,red),
  bellroot_warden:rig(tree,1.124,1.042,0x603523,0x5e882f,gold),
  banyan_matriarch:rig(tree,1.374,1.289,0x7d4f27,0x487a2a,gold),
  twelve_oaks:rig(tree,1.37,1.319,0x6e3b20,0x397739,0xf4a341),
  banyan_wraith:rig(tree,1.19,1.239,0x694270,0x50522a,0xfdd9e5),
  laksa_leaf_oracle:rig(oracle,1.032,1.127,0x3f804e,0x81a52a,0xfe7543),
  sundial_bloom:rig(oracle,1.121,1.201,0xe46e26,0xffcc36,gold),
};
