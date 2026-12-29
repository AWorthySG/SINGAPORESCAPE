import {heliotrope,sunHands} from './clockwork.js';
import {laksa} from './raincrowns.js';
import {lanternOak} from './lanternOak.js';
import {tree} from './heartwood.js';
import {rig,joint,gem,loop,shade,rosette,sides,gold,brass,red,pink,cream,moss} from './forms.js';
import {plume} from './flight.js';
import {coronet,sculpture,blush,gaze,tau,ink} from './finish.js';

function root(m,x,z,r,c,raise=0,reach=0) {
  m.curve([[x*.38,.427,z*.33,r,c],[x*.409,.226,z*.67,r*.91,c],[x*.789,.079+raise*.3,z*.736+reach*.433,r*.78,shade(c,1.181)],
    [x,.059+raise,z+reach,r*.536,c],[x*1.137,.038+raise*.69,z*1.076+reach,.016,c]],7);
}
function sundial(m,p,chip){
  loop(m,0,0,-.041,.44,.44,.019,brass,28);
  for(let i=0;i<16;i++){
    if(chip&&i%3===0)continue;
    m.group(0,0,0,0,()=>{
      plume(m,0,.122,-.059,.113,.384,0xce4919,.041,.263,0xffc324,.127);
      plume(m,0,.122,.011,.091,.296,i%2?p.c:p.k,.156,.194,0xffc324,.092);
      m.tri([-.067,.439,-.041],[.067,.439,-.041],[0,.569,-.041],gold);
      m.sweep([[-.067,.438,-.041,.011,ink],[0,.569,-.041,.009,ink],[.067,.438,-.041,.011,ink]],6);
    },1,0,i*tau/16);
  }
}

function oracle(m,p){
  const {key,c,k,t,drive,step,beat,prep}=p,sun=key==='sundial_bloom';
  const h=.568+.039*beat+.053*prep-.087*drive;
  joint(m,p,0,0,.241,0,.108,chip=>{
    m.curve([[0,.043,0,.117,moss],[beat*.059,.286,-.027,.092,moss],
      [0,h,.07+.247*drive,chip?.047:.123,k]],10);
    if(!chip)rosette(m,0,.134,0,.36,moss,6,.137);
  });
  joint(m,p,1,-.19,.081,.207,.133,chip=>{
    rosette(m,0,.067,0,.477,k,9,.136,.368);
    if(!chip&&sun&&!p.form?.lair)sculpture(m,'bloom/dial',heliotrope);
    if(!chip)for(const d of sides)root(m,.223*d,.227,.052,sun?brass:k,.053,.218*drive);
  });
  m.group(0,h,.096+.271*drive-.132*prep,0,()=>{
    m.group(0,0,0,0,()=>{
      joint(m,p,2,-.264,.187,.033,.173,chip=>sculpture(m,'head/'+key+'/'+c+'/'+chip,q=>(sun?sundial:laksa)(q,p,chip)));
    },1,0,(sun?.181*t:.12*beat)+drive*.677);
    if(sun&&!p.spent&&!p.form?.lair)sunHands(m,p);
    m.ellipsoid(0,0,0,.244,.234,.169,cream,15,10);
    loop(m,0,0,.073,.237,.233,.021,gold,21);
    for(const d of sides) {
      gaze(m,d*.11,.024,.144,.048,1.318,ink,.448);
      blush(m,d*.151,-.027,.128,.042,.671);
      gem(m,d*.197,.043,.131,.054,sun?gold:red);
      m.curve([[0,-.048,.174,.012,ink],[.034*d,-.064,.172,.011,ink],[.067*d,-.037,.166,.006,ink]],6);
    }
    m.group(0,.189,.144,0,()=>coronet(m,.099,sun?gold:red),1,.181);
  },1,-.211+drive*.412,step*.093);
}

export const woodlandBosses={
  ancient_tembusu:rig(tree,1.164,1.226,0x994d2c,0x65a636,cream),
  tualang_treant:rig(tree,1.196,1.24,0xb97846,0x7ca72c,gold),
  supertree_guardian:rig(tree,1.163,1.201,0xc35690,0xf680ba,pink),
  strangler_fig_mother:rig(tree,1.21,1.225,0x8c5131,0x548729,red),
  bellroot_warden:rig(tree,1.232,1.104,0x9d461e,0x92af2e,gold),
  banyan_matriarch:rig(tree,1.374,1.289,0x7d4f27,0x487a2a,gold),
  twelve_oaks:rig(lanternOak,1.37,1.319,0x6e3b20,0x397739,0xf4a341),
  banyan_wraith:rig(tree,1.19,1.239,0x694270,0x50522a,0xfdd9e5),
  laksa_leaf_oracle:rig(oracle,1.032,1.127,0x3f804e,0x81a52a,0xfe7543),
  sundial_bloom:rig(oracle,1.121,1.201,0xe46e26,0xffcc36,gold),
};
