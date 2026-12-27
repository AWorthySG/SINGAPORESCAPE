import {bead,gold,ink,leather,pearl,sides,stroke} from '../../preview-3d/models/figure.js';

// The Ubin dog has the same smile as the other life-skill tutors.
export function lucky(m,p) {
  const wag=Math.sin(p.t*9)*.57,ear=Math.cos(p.t*6)*.066;
  const honey=0xf09b26;
  for(const d of sides) for(const k of sides){
    const step=d*k*p.step;
    m.ellipsoid(.186*d,.088+Math.max(0,step)*.061,.283*k+.103*step,.109,.096,.113,0xffda91,8,5);
  }
  m.group(0,.037*Math.abs(p.step),0,0,()=>{
    m.ellipsoid(0,.326,0,.304,.266,.507,pearl,15,8);
    m.ellipsoid(-.091,.398,-.189,.24,.187,.206,honey,11,6);
    m.group(0,.36,-.426,wag,()=>{
      stroke(m,[[0,0,0],[0,.115,-.153],[0,.218,-.184],[0,.284,-.119],[0,.233,-.056]],.055,honey,7,true);
    });
    m.group(0,.452,.285,.154*Math.sin(p.t*2.1),()=>{
      m.frustum(0,-.129,0,.301,.332,.095,0xc02136,15);
      bead(m,0,-.194,.321,.081,gold);
      m.box(0,-.217,.399,.044,.014,.01,leather);
      m.ellipsoid(0,.073,0,.36,.278,.336,pearl,16,9);
      m.ellipsoid(-.212,.151,.056,.159,.179,.174,honey,11,6);
      for(const d of sides) {
        m.group(d*.272,.25,.01,0,()=>{
          m.ellipsoid(d*.111,-.024,0,.21,.096,.121,d<0?honey:0xebaf65,10,5);
        },1,0,d*(-.341+ear));
        stroke(m,[[d*.068,.079,.341],[d*.131,.129,.321],[d*.189,.082,.293]],.019,ink,6,true);
        m.ellipsoid(.208*d,-.002,.275,.059,.04,.023,0xff9192,8,4);
      }
      m.ellipsoid(0,-.014,.329,.077,.066,.025,ink,10,6);
      m.ellipsoid(0,-.043,.346,.054,.034,.014,0xfb775d,9,5);
    },1,-.091,.058*Math.sin(p.t*1.8));
  });
}
