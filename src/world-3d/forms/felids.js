import {sides,lock,pearl,shade} from '../creatures/shapes.js';
import {marking,rosette} from '../creatures/contour.js';

// Rest poses are authored against the same pelvis and moving shoulder
// used in the run cycle. The final column selects the lifted front paw.
const stances={
  // hip, shoulder, head, reach, fore, rear, breast, paw, skull, turn, pitch, lift
  elder_clouded_leopard:       [-.201,.035,.085,-.052,-.048,.196,1.181,1.126,1.047,.289,-.076,.03],
  ancient_clouded_leopard:     [.041,-.186,-.014,.053,.167,.033,1.027,1.26,1.079,-.126,.066,.008],
  wildform_clouded_leopard:    [-.136,-.193,-.079,.117,.172,.122,1.008,1.06,1.01,.248,-.168,.019],
  wildform_elder_clouded_leopard:[-.01,.012,.044,-.023,-.066,.024,1.15,1.26,1.148,.419,.127,.068],
  wildform_ancient_clouded_leopard:[-.226,-.012,.173,-.071,-.062,.199,1.073,1.11,1.123,-.326,-.227,.017],
  elder_tiger_cub:             [.089,-.122,.013,.104,.138,.088,1.14,1.106,1.109,.264,.021,.036],
  ancient_tiger_cub:           [-.176,.061,.037,-.078,-.045,.139,1.19,1.13,1.04,-.083,-.157,.176],
  wildform_tiger_cub:          [-.19,.024,.051,-.061,-.023,.183,1.102,1.16,1.014,-.197,.096,.018],
  wildform_elder_tiger_cub:    [-.043,-.042,-.066,.077,.113,.048,1.03,1.12,.986,.372,.041,.064],
  wildform_ancient_tiger_cub:  [.021,-.166,-.061,.134,.183,-.008,1.113,1.22,.986,.008,-.209,.026],
  elder_black_panther:         [-.035,.047,.116,-.044,-.041,.054,1.143,1.093,1.071,-.113,-.216,.131],
  ancient_black_panther:       [-.215,.069,.105,-.081,-.039,.179,1.196,1.187,1.1,.326,-.131,.016],
  wildform_black_panther:      [.055,-.075,.021,.082,.052,-.065,1.094,1.07,.98,.288,.054,.104],
  wildform_elder_black_panther:[-.027,-.16,-.051,.083,.211,.017,1.03,1.109,1.063,-.277,-.098,.016],
  wildform_ancient_black_panther:[-.149,-.117,.056,.023,.052,.183,1.06,1.237,1.104,.064,.116,.117],
  wildform_nebula_sunda_cat:   [-.194,.073,.067,-.052,-.036,.169,1.075,1.071,1.061,-.264,-.179,.039],
};
export function crouch(form){
  return stances[form?.id];
}
// Arc points are relative to the rump. After the first bend the swish
// is propagated down the vertebrae, with a smaller independent tip curl.
const sweep={
  elder:[[.03,-.154,-.606],[.231,-.159,-.669],[.473,-.169,-.551],[.471,-.144,-.266],[.351,-.099,-.152],[.275,.017,-.174],[.339,.109,-.216]],
  ancient:[[.137,-.011,-.602],[.347,.094,-.641],[.352,.253,-.539],[.268,.433,-.462],[.327,.549,-.366],[.512,.597,-.294],[.623,.489,-.257]],
  base:[[.089,-.133,-.622],[.253,-.166,-.794],[.487,-.111,-.709],[.613,.034,-.503],[.637,.183,-.247],[.593,.171,-.144],[.519,.128,-.094]],
  low:[[.108,.144,-.546],[.24,.306,-.566],[.458,.373,-.389],[.506,.278,-.272],[.531,.097,-.167],[.626,.038,-.157],[.692,.074,-.192]],
  bow:[[.044,.069,-.586],[.228,.056,-.709],[.513,.076,-.598],[.683,.207,-.427],[.681,.396,-.216],[.574,.479,-.091],[.502,.427,-.028]],
  plume:[[.147,.124,-.577],[.324,.146,-.581],[.49,.209,-.568],[.597,.467,-.454],[.497,.58,-.341],[.369,.521,-.266],[.351,.407,-.185]],
  belly:[[.131,-.074,-.585],[.281,-.14,-.617],[.486,-.131,-.485],[.571,-.123,-.216],[.486,-.134,.03],[.354,-.105,.135],[.293,-.02,.221]],
  lift:[[.013,.112,-.587],[.084,.322,-.614],[.014,.509,-.541],[.099,.583,-.489],[.341,.639,-.451],[.483,.608,-.379],[.526,.505,-.319]],
};
const carriage={
  clouded_leopard:['elder','ancient','base','plume','belly'],
  tiger_cub:['lift','low','bow','base','ancient'],
  black_panther:['belly','bow','low','lift','elder'],
  nebula_sunda_cat:[null,null,'plume'],
};
export function balance(m,p,y,c,trim,ink){
  const {stage,habitat,id,stock}=p.form||{};
  if(!stances[id])return false;
  const col=stage==='elder'?0:stage==='ancient'?1:-1;
  const points=sweep[carriage[stock][col+(habitat?3:0)]];
  const tiger=stock==='tiger_cub',panther=stock==='black_panther';
  const origin=tiger?.051:panther?.044:.063,side=habitat?-1:1;
  const chain=[[0,y,-.361,origin,c]];
  const tempo=3.75*p.t+1.153*p.step;
  for(let j=0;j<points.length;j++){
    const [x,h,z]=points[j],u=(j+1)/points.length;
    const wave=.074*Math.sin(tempo-3.97*u)*u;
    const r=origin*(1-.317*u+.142*u**8);
    const xx=(x*(habitat?1.107:tiger?.846:1)+wave+(habitat?.163*u:0))*side;
    const yy=Math.max(.056,y+h*(tiger?.849:1)+.043*u*Math.sin(tempo+5*u)-.128*p.hit*u);
    const zz=z+(panther?-.124:tiger?.048:0)*u;
    const [a,b,e]=chain.at(-1);
    const base=panther?c:j===6?trim:ink;
    chain.push([.5*(a+xx),.5*(b+yy),.5*(e+zz),r,base],[xx,yy,zz,j===6?.015:r,j===6?base:c]);
  }
  // Smooth the centre line independently of both the coloured rings
  // and the final cap so the joints never kink at a band boundary.
  for(let pass=0;pass<4;pass++){
    const next=chain.map((v,i)=>i===0||i===chain.length-1?v:
      v.map((n,j)=>j<3?.24*(chain[i-1][j]+chain[i+1][j])+.52*n:n));
    for(let i=1;i<chain.length-1;i++)chain[i]=next[i];
  }
  m.curve(chain,m.coarse?7:11);
  return true;
}

export function mane(m,p,c,k,ink){
  const {stage,id,habitat,stock}=p.form||{};
  if(!stances[id])return;
  const old=stage==='ancient',cub=stock==='tiger_cub',plum=stock==='nebula_sunda_cat';
  const top=plum?0xccaeff:old?k:c;
  for(const d of sides){
    const spread=old?.111:cub?.079:.087;
    for(let i=0;i<5;i++){
      const q=i/4,w=Math.sin(q*2.47);
      lock(m,.138*d,.068-.121*q,.024+.035*q,
        d*(spread*(.893+.412*w)),-.049-.128*q,-.097+.059*q,
        .038+.014*w, i%2&&!cub?shade(c,.82):c, i%2||!old?top:shade(c,1.173));
    }
    if(old||plum)for(let i=0;i<3;i++){
      lock(m,(.037+.036*i)*d,.126-.019*i,-.028,.049*d,.073-.017*i,-.137,.034,c,i%2?top:ink);
    }
    if(habitat&&!plum){
      m.curve([[d*.088,-.052,.167,.019,k],[d*.087,-.109,.191,.016,pearl],
        [d*.081,old?-.193:-.153,.173,.002,pearl]],7);
    }
  }
}

// Broken dark-edged "clouds" along a leopard's flank, in place of the
// small round rosettes characteristic of the other patterned cats.
export function clouds(m,skin,c,ink){
  for(const d of sides)for(let i=0;i<4;i++){
    const z=-.323+i*.147;
    const theta=d*(1.309+.141*Math.sin(i*2.781));
    rosette(m,skin,z,theta,.066,.507,ink,shade(c,.768));
    marking(m,skin,[[z-.057,theta-.411*d,.01],[z-.023,theta-.631*d,.018],
      [z+.023,theta-.574*d,.016],[z+.059,theta-.427*d,.002]],ink);
    if(!m.coarse)rosette(m,skin,z+.032,d*.434,.024,.128,ink);
  }
}
