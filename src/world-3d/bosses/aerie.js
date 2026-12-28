import {vane,vaneTip} from '../creatures/vanes.js';
import {contour,marking} from '../creatures/contour.js';
import {shade,sides,cream,brass} from './forms.js';

// Reach, primary count, leading edge upsweep, profile of the crown,
// length of the upper mandible and stance. Idle and attack reuse these
// dimensions and pivot around the shoulders of the original combat rig.
const birds={
  id_barelang_kite:   [1.01,8,.234,.927,1.134,.921],
  my_perak_hornbill:  [1.03,7,.191,.939,1,.942],
  the_garuda:         [1.11,8,-.075,1.08,1.252,1.024],
  celestial_garuda:   [1.14,9,.137,.934,1.14,.944],
  sea_eagle_sovereign:[1.16,9,-.092,.876,1.262,1.108],
  great_argus_monarch:[.936,6,.121,.859,.973,1.158],
  fenghuang:          [1.181,8,.193,.994,1.084,1.076],
  jago_rooster_king:  [1.047,5,-.032,.931,.886,1.103],
  kenyalang_ubin:     [1.16,8,-.168,1.017,.924,.931],
  gagak_hawker_boss:  [1.191,6,.026,.963,1.063,.988],
  monsoon_kite:       [1.147,7,-.199,.924,1.233,1.027],
  ubin_bellbird:      [.981,6,.174,.881,1.124,.886],
  reedlight_owl:      [1.089,6,.009,.976,1.122,.948],
  typhoon_swallow:    [1.283,6,.268,.843,1.403,.811],
  cloister_sentinel:  [1.149,7,.147,1.113,1.148,1.01],
  monsoon_herald:     [1.162,7,.097,1.144,1.123,1.061],
  ruby_garuda:        [1.069,7,.031,.967,1.195,1.02],
  seven_suns:         [1.157,8,.144,.919,1.293,1.067],
  orchid_duchess:     [1.096,6,.073,.924,1.048,.948],
};
export function flightPlan(p){
  const [wing,n,a,skull,bill,stride]=birds[p.key];
  const lair=p.form?.lair;
  return {wing:wing*(lair?.947:1),n:n+(lair?2:0),a:a+(lair?.098:0),skull,bill,stride};
}

export function cape(m,p,throat,owl){
  const {key,c,k}=p;
  const w=owl?.284:key.includes('garuda')?.266:.246;
  const h=key==='jago_rooster_king'?.305:owl?.281:.263;
  const breast=contour(m,[[-.37,0,.397,.397],[-.289,w*.647,.301,.591],
    [-.144,w*.884,.217,.703],[0,w,.45-h,.742,.048],
    [.12,w*.943,.453-h,.707],[.211,w*.786,.522-h,.674],
    [.271,w*.511,.369,.631],[.308,0,.503,.503]],c,
    {belly:throat,back:shade(c,.856),bib:.238,n:16});
  for(const d of sides){
    if(!m.coarse)marking(m,breast,[[-.266,d*1.662,.002],[-.149,d*1.729,.017],
      [.066,d*1.506,.027],[.184,d*1.417,.012],[.236,d*1.21,.002]],k);
    for(let i=0;i<4;i++){
      const z=i*.078-.131;
      vaneTip(m,[w*.62*d,.518,z],[w*.941*d,.379,z-.026],
        [w*.877*d,.261-.032*(i%2),z-.114],[.018*d,.004,.057],
        i===3?throat:c,shade(c,.778),[d,0,0]);
    }
  }
}

export function train(m,p,i,h,orchid){
  const width=orchid?.134:.121;
  const gold=orchid?0xffc45d:0xf5b535;
  const edge=orchid?0xaf5484:0x9e4a18;
  const hue=orchid?0xdf61b2:i%2?p.k:0xcc7e2d;
  const at=vane(m,[[[-.012,0,0],[.012,0,0]],
    [[-.029,.199*h,.013],[.032,h*.211,.013]],
    [[-.097,h*.591,.028],[.089,h*.547,.029]],
    [[-width,h*.932,.034],[width,h*.941,.035]],
    [[-.086,h+.108,.011],[.082,h+.11,.012]],
    [[-.001,h+.164,-.027],[.001,h+.164,-.027]]],hue,edge,{camber:.031,vein:gold});
  m.sweep([0,.311,.5,.728,.819].map(t=>[...at(t,.46,.003),.011,brass]),5,true);
  const [x,y,z]=at(.639,.5,.013);
  // Thin ocelli lie over the vane instead of floating in front of it.
  m.ellipsoid(x,y,z,.093,.113,.017,gold,9,6);
  m.ellipsoid(x,y+.011,z+.011,.074,.094,.016,orchid?0x1f9897:0x953a23,9,6);
  m.ellipsoid(x,y+.027,z+.024,.044,.061,.011,orchid?0x3550a0:0x432734,8,5);
  m.ellipsoid(x-.017,y+.054,z+.037,.013,.016,.005,cream,6,4);
  if(!orchid&&!m.coarse)for(let j=0;j<2;j++){
    const [x,y,z]=at(.319+j*.142,.49,.016);
    m.ellipsoid(x,y,z,.061,.067,.011,gold,9,5);
    m.ellipsoid(x,y+.016,z+.011,.037,.042,.009,edge,7,4);
  }
}
