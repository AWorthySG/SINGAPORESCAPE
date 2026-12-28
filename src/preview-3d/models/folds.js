import { badge, bead, brass, gleam, gold, pearl, sides, stroke, tau } from './figure.js';

// A bias-cut head wrap. The falling edge needs more room at the temple
// than the high edge at the crown, especially viewed from behind.
export function wrap(m,dark,cloth,edge) {
  m.lathe([[1.25,.329,.302,dark],[1.327,.351,.316,cloth],
    [1.427,.324,.296,cloth],[1.527,.246,.235,0xa339a2],
    [1.577,.119,.153,cloth],[1.592,0,0]],24,true,true);
  const seam=[[-.011,-.021],[0,.023],[.029,.035],[.093,.027],[.107,.029],[.118,.024],[.129,-.022]];
  const colours=[dark,0x521465,cloth,0xa641a5,edge,cloth];
  function fold(i,j){
    const a=i*tau/36,s=Math.sin(a),c=Math.cos(a);
    const [dy,extra]=seam[j];
    const y=1.317+.161*s+dy;
    const u=Math.max(0,y-1.287),r=.361+extra-.314*(y-1.287)-.34*u*u;
    return [s*r,y,c*r*.921];
  }
  for(let i=0;i<36;i++)for(let j=0;j<6;j++)
    m.quad(fold(i,j),fold(i+1,j),fold(i+1,j+1),fold(i,j+1),colours[j]);
  // Two folds end in a knot at the low temple.
  m.ellipsoid(-.418,1.221,-.042,.087,.102,.093,cloth,11,7);
  for(const d of sides){
    m.curve([[-.45,1.226,-.051,.039,dark],[-.527,1.226+.073*d,-.114,.07,cloth],
      [-.613,1.24+.117*d,-.199,.052,0x9b3294],[-.644,1.215+.168*d,-.264,0]],8);
    m.rod(-.455,1.201,.015,-.571,1.24+.082*d,-.071,.01,edge,5);
  }
}

// A mitre is folded flat at the crown. The two peaks and curved hollow
// between them stay visible in the usual high, over-the-shoulder view.
export function mitre(m) {
  const rim=(i,j)=>{
    const a=i*tau/32,s=Math.sin(a),c=Math.cos(a),peak=Math.abs(c);
    const [rx,rz,y,raise]=[[.332,.309,1.292,.06],[.353,.325,1.318,.046],
      [.354,.332,1.36,.048],[.337,.314,1.381,.047],[.366,.229,1.506,.165],
      [.357,.227,1.54,.162],[.332,.21,1.543,.145],[.307,.176,1.522,.122],
      [.256,.081,1.472,.089],[0,0,1.495,0]][j];
    return [s*rx*(1+.068*peak),y+raise*peak+(j>3?.083*peak**3:0),c*rz];
  };
  const colours=[brass,gold,gleam,pearl,0xf2ab34,gleam,0xffd58e,0xca863c,0x94532f];
  for(let i=0;i<32;i++)for(let j=0;j<9;j++)
    m.quad(rim(i,j),rim(i+1,j),rim(i+1,j+1),rim(i,j+1),colours[j]);
  for(const d of sides) {
    for(const s of sides){
      const a=d<0?16:0;
      stroke(m,[2,3,4,5,6].map(j=>rim(a+6*s,j)),.011,gold,6);
    }
    m.group(0,1.581,.29*d,d===1?0:Math.PI,()=>{
      if(d<0)return badge(m,0,0,.014,.086,gold,6);
      m.block(0,0,0,.059,.183,.028,brass,.009);
      m.block(0,.021,.003,.159,.053,.033,brass,.007);
      m.block(0,0,.016,.041,.171,.028,gold,.007);
      m.block(0,.022,.019,.145,.038,.028,gold,.007);
      bead(m,0,.02,.038,.024,gleam);
      for(const s of sides){
        m.rod(.095*s,-.098,.005,.115*s,.091,-.059,.011,gold,7);
        bead(m,s*.111,.067,-.033,.021,gleam);
      }
    },1,-.353);
  }
}
