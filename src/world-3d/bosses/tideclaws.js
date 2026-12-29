import {surface,finish} from '../../preview-3d/surfaces.js';
import {undyed} from '../paint/palette.js';
import {sides,gold,gleam,brass,cream,bead,shade,blossom,loop} from './forms.js';

const ink=0x163071,blue=0x2e5cae,sand=0xfdbf40,scarlet=0xc92a26,bark=0x793621;
// Each carpus has its own resting pose, palm and cutting edge. The
// moving jaw meets the fixed one at the end of the same attack window.
export const tidePosture={
  chilli_crab:         [.547,.194,.231,.292,.781,.673,1.182,.506],
  kelong_king_crab:    [.499,.115,.259,.311,-.39,.69,1.132,.552],
  sand_scorpion_king:  [.517,.144,.336,.149,.424,.52,1.155,.558],
  bakau_mud_lobster:   [.434,.094,.406,.786,-.423,.453,1.064,.564],
  sergeant_ketam:      [.559,.155,.224,.176,.089,.241,1.231,.582],
  porcelain_tide_queen:[.469,.13,.259,.424,.388,.567,1.079,.466],
};
function shell(m,d,s,w,l,c,tip,chip){
  const low=shade(c,.593);
  m.lathe([[-.128,0,0,low,-.023],[-.103,.63*w,.056,low,-.019],
    [-.044,w,.106,c,-.016,0,.027*d],[.031,.96*w,.117,c,.014,0,.046*d],
    [.081,.719*w,.083,c,.015,0,.064*d],[.137,.416*w,.063,c,.027,0,.082*d],
    [.162,0,0,low,.024,0,.106*d]],12,true,true);
  const x=(s.sand?.109:.088)+w*.36;
  const path=[[d*.061,.066,.017,w*.438,c],[d*x,.148,.023,w*.351,c],
    [d*x*.984,l*.677,.024,w*.254,c],[d*(s.sand?.63:.681)*x,l*.871,.039,w*.189,tip],
    [d*.034,l*.989,.056,.017,tip],[.006*d,l,.064,.001,low]];
  m.curve(chip?path.slice(0,2):path,9);
  if(chip)return;
  for(let j=0;j<4;j++){
    const z=l*(.352+.107*j),h=x*(.846-.021*j);
    m.sweep([[h*d,z,.031,.019,c],[(h-.054)*d,z+.024,.036,.001,cream]],5);
  }
  if(s.sand||s.mud||s.hot)for(let j=0;j<4;j++){
    const u=.004+.054*j,h=j*.003;
    m.curve([[.121*d,u,.002,.038,c],[(.203-h)*d,u+.061,.018,.019,tip],
      [(.222-h)*d,u+.087,.029,.001,cream]],6);
  }
}
export function intertidalClip(m,p,s,d,c,broken,snap){
  const w=s.hot?.179:s.sand?.137:s.net?.14:s.mud?.12:.167;
  const l=s.queen?.396:s.cap?.304:s.sand?.432:s.mud?.413:s.hot?.325:.372;
  const tip=s.queen?blue:s.net?cream:s.sand?sand:s.hot?scarlet:s.mud?bark:gold;
  const hue=s.queen?cream:c;
  surface(m,finish.horn,()=>shell(m,d,s,w,l,hue,tip,broken));
  if(broken)return;
  m.group(-.061*d,.047,.049,0,()=>{
    const r=l-.045;
    m.curve([[0,-.027,-.021,.054,hue],[-.03*d,.071,-.003,.049,hue],
      [-.042*d,r*.553,.003,.036,hue],[-.012*d,r*.854,.005,.023,tip],
      [.053*d,r,.011,.001,tip]],8);
    if(!m.coarse)for(let i=1;i<=3;i++){
      const y=r*(.21+.129*i);
      m.sweep([[-.019*d,y,.009,.014,hue],[.017*d,y+.014,.011,.001,tip]],5);
    }
  },1,0,d*(snap+.172*p.prep));
  if(s.queen)undyed(m,()=>{
    m.group(.044*d,.031,.131,0,()=>blossom(m,0,0,0,.103,blue,ink),1,1.314);
    for(let i=-2;i<=2;i++)bead(m,.037*d+i*.049,-.051+.011*i*i,.103-.01*i*i,.019,gold);
    m.curve([[d*.177,.031,.067,.013,ink],[d*.196,.107,.036,.021,blue],
      [.174*d,.192,.017,.007,ink]],6);
  });
  if(s.cap){
    for(let i=0;i<3;i++){
      const y=-.047+i*.039;
      for(const a of sides)m.rod(.043*d,y+.036,.133-i*i*.004,
        .043*d+a*.079,y,.111,.009,i===1?gleam:brass,6);
    }
  }
  if(s.net){
    loop(m,.044*d,0,.117,.083,.077,.017,brass,10);
    for(let i=-1;i<=1;i++){
      const x=.046*d+.041*i;
      m.rod(x,-.061,.127,x,.062,.127,.008,cream,5);
      m.rod(x-.044,-.052,.12,x+.044,.053,.129,.008,gold,5);
    }
  }
  if(s.hot)undyed(m,()=>{
    m.curve([[-d*.038,-.047,.091,.032,scarlet],[d*.082,.018,.116,.051,0xf23316],
      [d*.139,.113,.077,.031,scarlet],[d*.106,.195,.071,.001,gold]],7);
    bead(m,-d*.04,-.051,.084,.04,0x46852e);
  });
}
