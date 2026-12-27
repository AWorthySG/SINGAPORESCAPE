// Tapered locks with a separate ribbon of light following each bend.
// Local +Z is outward. These can turn with a mane or trail a leaping fish.
import {shade,cream} from './forms.js';
export function scroll(m,x,y,z,d,r,coat,tip=cream,angle=0,yaw=0) {
  m.group(x,y,z,yaw,()=>{
    m.curve([[0,0,0,.056,shade(coat,.79)],[d*.107,.052,-.046,.074,coat],
      [d*.201,.043,-.095,.046,coat],[d*.259,.094,-.111,.034,shade(coat,1.19)],
      [d*.241,.151,-.098,.022,tip],[d*.19,.126,-.055,.004,tip]],8);
    if(!m.coarse)m.curve([[d*.013,.021,.066,.004,coat],[d*.102,.068,.023,.013,tip],
      [d*.19,.051,-.046,.007,tip],[d*.246,.104,-.081,.001,tip]],5);
  },r,0,angle);
}
export function cresting(m,x,y,z,r,sea=0x1c78b7,spray=0x9ff1ff) {
  m.group(x,y,z,0,()=>{
    m.curve([[-.27,.008,0,.066,sea],[-.066,.079,.044,.113,sea],
      [.014,.189,.033,.074,sea],[.112,.258,.03,.061,spray],
      [.197,.234,.051,.034,cream],[.19,.168,.119,.004,spray]],9);
    m.curve([[-.24,.041,.067,.008,spray],[-.047,.104,.146,.019,spray],
      [.037,.191,.102,.013,cream],[.167,.261,.084,.004,cream]],6);
    scroll(m,-.016,.061,.102,-1,.719,sea,spray,.08);
    for(let j=0;j<4;j++){
      const a=j*1.117;
      m.ellipsoid(.151+.096*Math.sin(a),.26+.067*Math.cos(a),.104,.016,.022,.015,j%2?spray:cream,6,4);
    }
  },r);
}
