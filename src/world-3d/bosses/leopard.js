// A rosette follows the curve of a shoulder or cheek. A few dark plates
// stay solid so the pattern still reads in the distance.
import {sides,cream,gleam} from './forms.js';

const soot=0x42202a,amber=0xc4681f,fog=0xbcc8e1;
function spot(m,x,y,z,yaw,pitch,w,h,ring=false) {
  m.group(x,y,z,yaw,()=>{
    m.ellipsoid(0,0,0,w,h,.016,soot,8,5);
    if(ring&&!m.coarse) {
      m.ellipsoid(0,-.004,.005,w*.654,h*.592,.014,amber,8,5);
      m.ellipsoid(-w*.213,h*.029,.017,w*.179,h*.196,.006,soot,7,4);
    }
  },1,pitch,-.127);
}
export function cloudCoat(m,r) {
  for(const d of sides) {
    for(let i=0;i<6;i++) {
      const z=.267-.118*i;
      for(let j=0;j<3;j++){
        const a=.449+.576*j+.089*Math.sin(i*1.487+j);
        const q=z+(j%2?-.059:0);
        const radial=Math.sqrt(1-(q/.43)**2);
        const big=(i+j)%2===0||j===1;
        const w=big?.057:.034,h=big?.074:.038;
        spot(m,d*r*radial*Math.sin(a),.254*radial*Math.cos(a),q,Math.atan2(d*Math.sin(a)*radial,q/.47),
          a-1.571,w,h,big);
      }
    }
    // A ribbon of mist curls in on itself, with a thin silver leading edge.
    m.group(d*.192,.186,-.126,1.14*d,()=>{
      vapour(m,-d,.911);
    },1,0,.19*d);
  }
}
export function leopardFace(m,c) {
  for(const d of sides) {
    for(let j=0;j<4;j++){
      const up=j===2?.051:.109;
      const x=[.177,.221,.264,.21][j],z=.248*Math.sqrt(1-(x/.298)**2-(up/.249)**2);
      spot(m,d*x,up,z,d*(.71+j*.19),-.39,j===3?.025:.019,.031,j===1);
    }
    for(let j=0;j<3;j++)for(let i=0;i<(j===2?2:4);i++){
      const a=.213+i*.375+j*.096,h=.127+.048*j;
      const v=Math.sqrt(1-(h/.249)**2);
      spot(m,d*.298*v*Math.sin(a),h,.25*v*Math.cos(a),d*a,-.64-j*.191,.02,.027);
    }
    for(let i=0;i<4;i++){
      const a=1.82+i*.355;
      spot(m,d*.298*Math.sin(a),.03,.244*Math.cos(a),d*a,-.072,.036,.049,true);
      spot(m,d*.267*Math.sin(a+.17),.111,.219*Math.cos(a+.17),d*(a+.17),-.48,.026,.032);
    }
    m.curve([[.151*d,.154,-.012,.083,soot],[.21*d,.228,-.009,.063,soot],
      [.268*d,.281,-.041,.003,soot]],8);
    m.curve([[.161*d,.147,.029,.067,c],[.208*d,.214,.043,.058,cream],
      [.26*d,.268,-.011,.002,gleam]],8);
    m.curve([[.01*d,.051,.217,.016,cream],[.122*d,.088,.216,.036,cream],
      [.201*d,.146,.131,.012,soot]],8);
    for(let j=0;j<2;j++){
      const y=-.029-.057*j;
      m.curve([[.116*d,y,.211,.017,soot],[.197*d,y+.018,.19,.021,soot],
        [.249*d,y+.042,.111,.019,soot],[.312*d,y+.077,-.004,.001,soot]],7);
      m.curve([[.127*d,y-.035,.184,.041,cream],[.206*d,y-.022,.161,.039,cream],
        [.255*d,y-.009,.093,.024,cream],[.318*d,y+.044,.017,.002,cream]],7);
    }
  }
}
export function vapour(m,d,r) {
  m.group(0,0,0,0,()=>{
    const rows=[[0,0,-.014,.011,fog],[.153,.007,.043,.038,0x8793ba],[.272,.067,.077,.067,fog],
      [.393,.116,.047,.047,cream],[.472,.101,-.023,.024,fog],[.511,.04,-.096,.002,cream]];
    m.curve(rows.map(([x,...a])=>[x*d,...a]),9);
    m.curve([[.146*d,.029,.036,.023,fog],[.202*d,.083,.056,.046,fog],[.189*d,.153,.054,.027,cream],
      [.139*d,.149,.05,.019,fog],[.156*d,.113,.079,.004,cream]],7);
    if(!m.coarse)m.curve(rows.map(([x,y,z,w])=>[x*d,y+w*.144,z+w,w*.206,cream]),5);
  },r);
}
export function spottedPaw(m,x,y,z,d,b) {
  for(let j=-1;j<=1;j++){
    m.ellipsoid(x+j*.066,y+.046,z+.068,.056,.041,.071,cream,8,5);
    m.ellipsoid(x+j*.047,y+.091,z+.033,.02,.012,.025,soot,7,5);
    if(j<1)spot(m,x+d*.079,y+.098+.043*j,z-.049-.033*j,d*1.58,-.09,.023,.018);
  }
  if(b>0)m.group(x,y+.092,z-.059,d*.491,()=>vapour(m,d,.736),1,-.167,d*.231);
}
