// Stroke plane, wrist x/y, span, little finger, outer finger, sweep,
// height/width/rake/taper of the pinna and edge pigment.
// These affect the armature before the membranes are stretched across it.
import {undyed} from '../paint/palette.js';
import {vaneTip} from '../creatures/vanes.js';
import {sides} from '../creatures/shapes.js';

export const handwing={
  wild_vampire_bat:             [-.315,.338,.191,1.24,.067,-.139,-.211,.174,.082,.782,.849,0xfabba2],
  feral_vampire_bat:            [.068,.294,.438,.814,-.058,.064,.084,.228,.091,.034,1.303,0xfb5157],
  wildform_wild_vampire_bat:    [-.484,.316,.363,1.114,-.082,.099,-.223,.221,.153,.018,.619,0xffb245],
  wildform_feral_vampire_bat:   [-.12,.171,.317,1.153,-.043,.169,-.093,.109,.132,.783,.324,0xfb7f57],
  wild_fruit_bat:               [-.391,.289,.328,1.143,-.042,-.108,-.173,.135,.128,.29,.63,0xf6ce47],
  feral_fruit_bat:              [.186,.199,.276,.884,.053,.058,.119,.227,.092,.104,1.068,0xffbd4e],
  wildform_wild_fruit_bat:      [-.231,.333,.274,1.064,.144,-.231,-.163,.096,.099,.471,.452,0xeef363],
  wildform_feral_fruit_bat:     [-.042,.232,.215,.817,-.046,.193,.079,.202,.099,.74,1.323,0xd66721],
  wild_flying_fox:              [.128,.291,.371,1.115,-.058,.149,-.154,.159,.111,.451,.936,0xf5bb58],
  feral_flying_fox:             [-.176,.291,.214,.892,.123,.079,.106,.109,.095,.127,.459,0xf1ca8e],
  dire_flying_fox:              [.568,.387,.318,1.124,.069,.132,-.082,.229,.128,.283,1.187,0xff762d],
  wildform_wild_flying_fox:     [.301,.286,.267,.852,.038,.105,.127,.119,.107,.727,.339,0xe68c42],
  wildform_feral_flying_fox:    [.643,.233,.418,1.071,.03,.204,-.041,.218,.084,.201,1.272,0xf55934],
  wildform_dire_flying_fox:     [-.112,.317,.249,1.154,.186,-.094,-.243,.142,.166,.174,.548,0xffb64b],
};

export function wingPlane(p,plan,d,wrist,fingers,lift){
  const [roll,x,y,reach,little,index,sweep]=plan;
  let slope=lift+roll;
  const floor=p.hit*.184-.538;
  wrist[0]=x*d;
  wrist[1]+=y-.252;
  for(let j=1;j<4;j++){
    const tip=fingers[j];
    tip[0]*=reach;
    tip[1]+=little+(index-little)*(j-1)*.5;
    tip[2]+=sweep*j/3;
    // Keep the lowest finger clear of the ground and let the wing
    // fold behind the head instead of passing through the ears.
    const u=Math.abs(tip[0]),h=tip[1],r=Math.hypot(u,h);
    const a=Math.atan2(h,u);
    if(r>-floor)slope=Math.max(slope,Math.asin(floor/r)-a);
    slope=Math.min(slope,1.414-a);
  }
  return Math.min(slope,1.487-Math.atan2(wrist[1],x));
}

// The crop is held by the stem. As the jaw opens, the upper teeth
// retain the branch and the fruit swings back under the chin.
export function lychees(m,p,z){
  undyed(m,()=>m.group(0,-.068,z-.026,0,()=>{
    m.curve([[-.087,-.006,.023,.008,0x664221],[0,.011,0,.012,0x764321],
      [.079,-.006,.021,.009,0x809229]],6);
    for(const d of sides){
      const y=d===1?-.217:-.143;
      m.rod(.045*d,.002,.018,d*.073,y,.067,.009,0x775726,5);
      vaneTip(m,[d*.052,-.014,.027],[d*.149,-.042,.063],
        [d*.244,-.102,.084],[.026,.045,.015],0x83ba32,0x306d34);
      m.group(.073*d,y,.067,0,()=>{
        m.lathe([[-.094,0,0,0x922038],[-.066,.071,.064,0xb02d25],
          [-.017,.089,.087,0xe0342b],[.047,.081,.079,0xf35624],
          [.081,.039,.037,0xfb8445],[.083,0,0,0xe7a654]],11,true,true);
        if(!m.coarse)for(let j=0;j<13;j++){
          const u=j/13,a=2.4*j,r=.081*Math.sin(u*2.312+.44);
          m.ellipsoid(r*Math.sin(a),.062-.122*u,r*Math.cos(a),
            .014,.013,.013,0xff8e51,5,3);
        }
      });
    }
  },1,.096-.241*p.hit,.171*Math.sin(7.58*p.t)));
}
