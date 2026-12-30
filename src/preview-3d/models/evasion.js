import {ease} from './joints.js';

const pulse=(t,a,b,c)=>ease(t,a,b)-ease(t,b,c);

// A quick step travels along the input vector, even during a lock-on.
// Lead with the nearest foot when slipping sideways. A retreat pushes
// off the front leg while both hands stay facing the opponent.
// Only offsets within the character are authored here. The simulation
// already moves the entire actor, including any shortened step at a wall.
export function evade(p,stance,flow){
  const t=p.dodge;
  if(!(t>0&&t<1)||!stance||p.gather||p.obstacle||p.diving)return;
  const {across=0,along=1}=p.evasion||{};
  const weight=flow?.weight??.48;
  const fwd=along>=0;
  const leg=Math.abs(across)>.4?Math.sign(across):fwd?stance.lead:-stance.lead;
  const fold=pulse(t,0,.119,.303);
  const push=pulse(t,.071,.252,.489);
  const coast=pulse(t,.173,.391,.671);
  const reach=pulse(t,.231,.538,.844);
  const catchFoot=pulse(t,.453,.69,.889);
  const land=pulse(t,.557,.738,1);
  const gather=pulse(t,.661,.813,.963);
  const over=pulse(t,.724,.86,1);
  const hold=ease(t,0,.155)-ease(t,.827,1);
  const step=ease(t,.069,.435)-ease(t,.695,.931);
  const lift=(.113-.062*weight)*coast;
  const drive=(.208-.041*weight)*(coast+.344*push);
  const halt=(.132+.033*weight)*land;
  const support=hold*(1-.42*weight);
  // Suppress only the free gait. Both feet leave the ground in sequence,
  // then the lead leg brakes and the trailing toe comes beneath the hips.
  if(!stance.kick){
    stance.lead=leg;
    stance.frontWidth=step;
    stance.backWidth=hold;
    stance.wide=(.061+.103*Math.abs(across))*(1-.319*weight);
    stance.z=(.231*along+.048*leg)*(reach+.376*push);
    stance.rearZ=(.187*along-.063*leg)*(push+.69*coast);
    stance.raise=.109*push+.048*coast+.047*catchFoot+.036*over;
    stance.backLift=.142*coast+.051*reach+.085*gather;
    stance.frontPitch=along*(.198*push-.137*reach);
    stance.pivot=.243*support;
    stance.peel=.104*push+.044*gather;
    stance.toe=.097*support;
    stance.heel=(fwd?.517:.214)*push+.076*coast+.163*gather;
  }
  const x=leg*(.034*catchFoot-.043*fold)+across*(.073*push+.041*reach-.036*land);
  const y=lift-(.049+.019*weight)*fold-(.068+.019*weight)*land+.016*over;
  const z=along*(.087*push-.039*fold-.067*land+.046*over);
  stance.turn+=leg*(.231*push-.187*catchFoot+.038*over);
  stance.hipX=(stance.hipX||0)+x;
  stance.hipY=(stance.hipY||0)+y;
  stance.hipZ=(stance.hipZ||0)+z;
  // Let the head counter the body's pitch, absorb the landing and look
  // forward again just ahead of the last footfall.
  const brace=p.swing>0?.35:1;
  const lean=along*(drive-halt+.058*over)*brace+.079*fold;
  const bank=-across*(drive-halt)*brace+leg*(.065*push-.082*catchFoot);
  return {lean,bank,x,y,z,gait:1-hold,head:-.607*lean+.053*land,
    hem:leg*(.481*push-.793*reach+.327*land)};
}
