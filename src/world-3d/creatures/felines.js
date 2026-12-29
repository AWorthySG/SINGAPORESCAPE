import {balance,crouch} from '../forms/felids.js';

// Heights and reaches at rest are offsets from the running stance. Draw
// the shoulder down for a stalk or stretch, the pelvis down for a sit.
// The paws return to the gait as the animal moves or commits to a pounce.
const pose={
  // hip, shoulder, head, muzzle reach, front foot, rear foot, chest, paw, skull, yaw, pitch
  clouded_leopard:[-.024,-.057,.006,.018, .03, .056,1.13,1.11,1.08,.076,-.047],
  sundrop_leopard:[-.226, .022,.147,-.065,-.033,.194,1.06,1.04,1.09,.204,-.25],
  nightjar_lynx:  [.041, .004,.049, .012,.066, .016,1.04,1.14,1.06,.123,-.09],
  black_panther:  [-.096,-.066,.006,-.022,.014,.073,1.05,1.11,1.045,.138,.012],
  onyx_stalker:   [-.022,-.143,-.049,.074,.141,-.058,.968,1.07,.979,.038,-.043],
  nebula_sunda_cat:[-.034,-.192,-.046,.052,.106,.052,.962,1.12,1.05,.21,.023],
  kelong_mouser:  [-.165,-.172,-.049,.087,.174, .107,1.12,1.13,1.056,-.02,.008],
  void_deck_tabby:[.056,-.212,-.052,.095,.207,.043,1.087,1.132,1.069,.158,-.161],
  tiger_cub:      [-.037,.024,.071,.021,.046,.068,1.119,1.067,1.061,.091,-.174],
  mirror_fox:     [.012,.058,.047,.016,.045,-.062,.939,.96,1.031,.206,-.162],
  tail_light_fox: [-.04,-.184,-.07,.093,.137,-.012,1,.984,1.087,.047,.086],
  copperbrush_fox:[.027,-.037,.063,.059,.102,-.093,.929,1.035,1.056,.14,-.17],
  bajang_fox:     [-.023,-.045,.107,.027,.067,-.076,.947,1.078,1.061,.123,-.02],
  holly_fox:      [.038,-.076,.016,.036,.087,.024,1.127,1.085,1.029,.154,-.086],
  riverbend_fox:  [-.197,-.053,.061,-.034,-.011,.151,1.057,1,1.042,.143,-.139],
};
export function bearing({form,key,hit,walk,t,windup}){
  const [hip,shoulder,head,nose,front,rear,breadth,paw,skull,turn,pitch,raised]=crouch(form)||pose[form?.stock]||pose[key]||pose.clouded_leopard;
  const rest=(1-.95*(walk||0))*(1-hit)*(windup?.72:1);
  const lift=raised??(key==='tiger_cub'?.133:key==='mirror_fox'?.191:key==='copperbrush_fox'?.082:0);
  return {rump:hip*rest,withers:shoulder*rest,head:head*rest,nose:nose*rest,
    front:front*rest,rear:rear*rest,raise:lift*rest*(1+.168*Math.sin(3.745*t)),
    turn:turn*rest,pitch:pitch*rest,breadth,paw,skull};
}

// Each tail leaves the sacrum rearwards. Angular travel determines the
// curl of its tip, and its first bend stays anchored as the animal walks.
const tails={
  // sweep across the back, length, rise, sag, tip curl, thickness
  clouded_leopard:[.86,.337,.381,.091,.156,1.214],
  sundrop_leopard:[1.38,.329,.261,.106,.228,1.19],
  tiger_cub:      [.985,.312,.481,.059,.136,1.17],
  void_deck_tabby:[1.18,.224,.419,.025,.112,1.21],
  kelong_mouser:  [.88,.343,.319,.103,.121,1.05],
  nebula_sunda_cat:[.81,.347,.478,.074,.164,1.33],
  onyx_stalker:   [.973,.371,.311,.123,.069,.926],
  black_panther:  [1.142,.326,.323,.117,.167,1.093]
};

export function catTail(m,p,y,c,trim,ink){
  if(balance(m,p,y,c,trim,ink))return;
  const [curl,length,rise,sag,end,width]=tails[p.key]||tails.clouded_leopard;
  const pale=p.art==='wildform_nebula_sunda_cat'?0xfff2d6:c;
  const banded=/cub|tabby|mouser|leopard|sunda/.test(p.key);
  const sway=Math.sin(2.81*p.t)+.413*p.step;
  const flick=.068*Math.cos(4.26*p.t);
  const rows=[];
  for(let i=0;i<=30;i++){
    const u=i/30,t=Math.PI*u,s=u*u*(3-2*u);
    const x=.156*(1-Math.cos(curl*t))+.077*sway*s+.089*Math.sin(2*t)*s;
    const z=-.409-length*Math.sin(.826*t)-.041*Math.sin(2*t)+end*Math.pow(u,6);
    const lift=(rise+.062*sway-.135*p.hit)*s-sag*Math.sin(t*1.72)-(end-flick)*Math.pow(u,8);
    const r=width*(.053-.015*u+.009*Math.pow(u,3))*(i===30?.012:i===29?.807:1);
    const colour=banded?i>25?trim:(i>>1)%2?pale:ink:i>25?ink:c;
    if(i===30){
      const [a,b,d]=rows.at(-1);
      rows.push([(a+x)*.5,y+lift*.5+(b-y)*.5,(d+z)*.5,.029*width,colour]);
      rows.push([.132*a+.868*x,.132*b+.868*(y+lift),d*.132+z*.868,.017*width,colour]);
    }
    rows.push([x,y+lift,z,r,colour]);
  }
  m.sweep(rows,m.coarse?7:11);
}
