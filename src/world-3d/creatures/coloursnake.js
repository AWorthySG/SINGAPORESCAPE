import {shade,sides} from './shapes.js';
import {vaneTip} from './vanes.js';

// Mass at midbody, height of the alert neck, amount of resting coil,
// eccentricity, side-to-side curvature of the neck, snout and jaw.
const snakes={
  ancient_naga:        [.122,.906,8.66,.773,.091,'viper'],
  pepper_vine_snake:   [.084,.814,7.24,.868,.156,'paradise'],
  cloudscale_viper:    [.143,.733,8.73,.841,.166,'viper'],
  shore_pit_viper:     [.132,.679,9.32,.889,.129,'viper'],
  spitting_cobra:      [.099,.959,8.56,.823,.134,'cobra'],
  cinnamon_kukri:      [.087,.756,9.72,.742,.202,'kukri'],
  sunlit_bronzeback:   [.077,.893,7.04,.654,.164,'bronzeback'],
  paradise_tree_snake: [.079,.829,7.53,.821,.196,'paradise'],
  banded_krait:        [.097,.769,8.25,.852,.161,'krait'],
  ember_thread:        [.074,.92,8.67,.642,.174,'krait'],
  porcelain_krait:     [.116,.742,9.18,.791,.085,'krait'],
  oriental_whip_snake: [.057,.933,6.68,.786,.189,'whip'],
};

// Pigment follows the scale rings, so a saddle or the long eye stripe
// stays on the outside of a moving animal even in a very tight turn.
export function snakeCoat(key,c,k,belly){
  return (i,ink)=>{
    const under=ink(belly),low=shade(ink(c),.511),gold=ink(k);
    if(key==='reticulated_python'||key==='cinnamon_kukri'){
      const saddle=ink(key==='cinnamon_kukri'?0xd38d43:0xffde91);
      const f=key==='cinnamon_kukri'?6:5;
      const p=Math.abs(i%(f*2)-f)/f;
      return (s,h)=>h<-.27?null:p+s*.822<.58?low:p+s*.822<.929?saddle:
        h<.463&&p>.754?low:null;
    }
    if(key==='paradise_tree_snake')return (s,h)=>h<0?null:h>.757&&i%6<3?gold:
      (i+Math.round(s*4))%3===1?low:null;
    if(key==='sunlit_bronzeback'||key==='oriental_whip_snake')
      return (s,h)=>h<-.25?null:h<.12?under:h<.57?low:h<.8?gold:null;
    if(key==='shore_pit_viper')return (s,h)=>h<-.23?null:h<.21?gold:i%8===1?low:null;
    if(key==='king_cobra')return (s,h)=>h>.1&&i%7===0?gold:null;
    return null;
  };
}

export function ready(p){
  const [mass,height,turn,depth,bend,kind]=snakes[p.key]||snakes.shore_pit_viper;
  const {mane=1,reach=1,fan=1}=p.form||{};
  // Wind each shoreline variety around the hind third. Keep the end of
  // the spiral fixed where the neck takes off for the strike.
  const field=p.form?.habitat,adder=p.key==='shore_pit_viper',rings=p.key==='banded_krait';
  const [girth,up,loops,spread,neck]=field&&adder?
    (field==='russet'?[.863,.217,-1.16,.769,1.124]:field==='dusky'?[1.049,.03,.369,.877,1.339]:[.938,.087,-.41,1,1.078]):
    field&&rings?(field==='russet'?[1.137,-.132,1.145,1.061,.814]:
      field==='dusky'?[.891,.142,.92,.821,1.214]:[.909,.071,-.7,.92,.97]):[1,0,0,1,1];
  return {r:mass*girth*(.81+.19*mane),height:height*(.75+.25*reach)+up,
    turn:turn+loops+.401*(fan-1),depth:depth*spread,bend:bend*fan*neck,kind};
}

export function superciliary(m,p,c,k,sharp){
  if(!sharp)return;
  const n=p.key==='cloudscale_viper'?2:1;
  const size=.047*(p.form?.fan??1);
  for(const d of sides)for(let j=0;j<n;j++){
    const z=.071-.057*j;
    vaneTip(m,[.089*d,.067,z],[.119*d,.081+size*.448,z-.006],
      [d*(.117+size*.679),.091+size*(1+j*.392),z-.068],
      [d*.014,0,.042],j?k:c,shade(c,.634),[0,1,0]);
  }
}
