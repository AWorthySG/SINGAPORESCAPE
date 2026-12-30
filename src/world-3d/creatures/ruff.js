import {contour,marking,rosette} from './contour.js';
import {tuft} from './tufts.js';
import {sides,shade,pearl} from './shapes.js';
import {mix} from '../../preview-3d/carpentry.js';

// Keep the withers planted as the head stretches to graze or rushes
// forward. The pale throat is part of the neck, even in a running pose.
export function ruff(m,h,z,high,r,w,c,small){
  const start=.149,rise=high-h+.024,run=z-start;
  const span=Math.hypot(rise,run);
  const bib=mix(c,pearl,small?.79:.707),shadow=shade(c,.762);
  m.group(0,h-.024,start,0,()=>{
    const skin=contour(m,[
      [-.084,0,0,0],[-.017,r*.744,-r*.844,r*.735],
      [span*.175,r*.833,-r*1.019,r*.85,-.048],
      [span*.385,w*1.247,-w*1.497,w*1.244,-.07],
      [span*.598,w*1.048,-w*1.289,w*1.12],
      [span*.828,w*.972,-w*.973,w*.966],
      [span,w*.891,-w*.909,w*.741],[span+.081,0,0,0]
    ],c,{n:15,belly:bib,side:shade(c,1.159),back:shadow,bib:-.497});
    for(const d of sides){
      if(m.coarse<2)marking(m,skin,[
        [span*.151,1.822*d,.003],[span*.411,1.912*d,.016],
        [span*.745,2.194*d,.012],[span*.911,2.49*d,.002]],shade(c,1.361));
      if(!small){
        // Comb the dorsal fringe backwards from the poll.
        const n=m.coarse?3:6;
        for(let j=0;j<n;j++){
          const u=j/n,z=span*(.342+.539*u);
          const [x,y,t]=skin(z,d*(.196+.283*(j%2)),-.013);
          tuft(m,x,y,t,d*.032,.036+.014*u,-span*.239,.031,c,shadow,[.34*d,1,0]);
        }
      }
      if(!m.coarse)for(let i=0;i<3;i++){
        const [x,y,t]=skin(span*(.677-i*.108),d*(2.373+.109*i),-.014);
        tuft(m,x,y,t,.026*d,-.043,-.097,.026,bib,pearl,[.37*d,-1,0]);
      }
    }
  },1,-Math.atan2(rise,run));
}

export function brow(m,c,mask,skin,d,small) {
  const tip=shade(c,1.28);
  marking(m,skin,[[-.053,.37*d,.003],[.019,.568*d,.014],
    [.078,.834*d,.017],[.116,1.096*d,.004]],tip);
  if(m.coarse<2){
    marking(m,skin,[[.114,.278*d,.003],[.152,1.315*d,.027],
      [.181,1.812*d,.021],[.206,2.01*d,.003]],shade(c,1.211));
    const light=small?0xfbb18e:shade(c,1.377);
    rosette(m,skin,.099,d*1.773,.021,.116,light);
    if(!m.coarse)for(let i=0;i<3;i++)
      rosette(m,skin,.099-.033*i,d*(1.983+.233*(i%2)),.009,.063,pearl);
  }
  if(d>0)return;
  for(let i=-1;i<=1;i++){
    tuft(m,i*.037,.115,-.011,.026+i*.018,.015-.015*i,.124-.023*i*i,.035,
      mask,tip,[0,1,0],.281);
  }
}
