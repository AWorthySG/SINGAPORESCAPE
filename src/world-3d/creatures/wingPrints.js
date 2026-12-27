import { dark, pearl, gold, shade, sides } from './shapes.js';
import { bead, badge } from '../../preview-3d/models/figure.js';

// Colour at wing root, leading edge, spot and lower wing. The smaller
// trailing wing can look quite different, especially on a birdwing.
const wings={
  atlas_moth:[0xbf3915,0x752618,0xffdd97,0xec772e],
  common_birdwing:[0x322438,0x23182b,0xffefb4,0xfdb824],
  lantern_moth:[0xffb335,0x9a411c,0xffffc2,0xf4742d],
  scarlet_darter:[0xc07978,0x8c4152,0xffbf67,0x8587b2],
  emberwing_darter:[0xeb5126,0x992914,0xffd86b,0xff8829],
  wild_hornet:[0xc6ade5,0x654765,0xffebba,0x9c81cc],
  needlewing_moth:[0x688c4c,0x294426,0xe7bb58,0xc58638],
  pineveil_moth:[0x65ad47,0x20574b,0xf3d041,0x81b631],
  wildform_pineveil_moth:[0x80c9de,0x315282,0xffc951,0x5ca4d6],
  kaya_moth:[0xc9d577,0x817c32,0xfff4c4,0xa5b947],
  ribbon_silk_moth:[0xffadc2,0xbe506c,0xffeee0,0xeb6e9f],
  domelight_moth:[0xd5d1ee,0x719ccc,0xfffbdb,0xbce5f7],
  emberdust_moth:[0xb33928,0x5b2336,0xffb623,0x742a31],
  silverscript_moth:[0x995fd4,0x593389,0xffedeb,0xb88dea],
  id_ore_butterfly:[0x3278bd,0x152343,0xff841a,0x2cbfde],
};
export function wingPrint(m,p,d,j,r,h,fast) {
  const {key,art}=p;
  const [fore,edge,spot,hind]=wings[art]||wings[key]||[p.c,shade(p.c,.576),pearl,p.k];
  const c=j>0?fore:hind;
  const feather=key==='needlewing_moth',dragon=key.endsWith('darter');
  if(feather)h*=.761;
  m.ellipsoid(0,0,0,r,h,.042,edge,14,7);
  m.ellipsoid(.004*d,0,0,r*.912,h*.884,.054,c,14,7);
  const fan=(t,b)=>[r*d*t,h*b,.045*Math.sqrt(Math.max(0,1-t*t-b*b))+.012];
  const pale=shade(c,1.486);
  if(!m.coarse||fast)for(let k=-1;k<=1;k++){
    const end=fan(.812-.153*Math.abs(k),.535*k);
    m.curve([[...fan(-.851,0),.011,fast?spot:pale],[...fan(-.064,.277*k),.009],[...end,.003]],5);
  }
  if(fast) {
    if(dragon) m.ellipsoid(d*r*.777,.014,.03,.047,.014,.026,edge,7,4);
    return;
  }
  if(art==='id_ore_butterfly'||key==='common_birdwing'||feather){
    for(let k=-2;k<=2;k++){
      const a=fan(.77-.067*k*k,k*.332);
      m.ellipsoid(...a,.033,.026,.018,key==='common_birdwing'&&j<0?edge:spot,7,4);
    }
    if(art==='id_ore_butterfly')m.ellipsoid(.022*d,.015,.048,.119,.068,.022,0x13d4ed,10,6);
  }else if(key==='ribbon_silk_moth'||key==='emberdust_moth'||key==='silverscript_moth'){
    m.curve([[...fan(-.229,-.426),.01,spot],[...fan(.446,-.484),.013],
      [...fan(.621,.041),.019],[...fan(.253,.336),.016],[...fan(.135,.069),.009]],7);
    if(j<0)m.curve([[r*.438*d,-.041,0,.048,edge],[r*.784*d,-.141,.032,.039,c],
      [r*.993*d,-.236,.014,.031,spot],[r*.659*d,-.287,-.019,.002]],7);
    if(key==='silverscript_moth')badge(m,.049*d,.017,.066,.058,pearl);
  }else{
    const x=d*r*.34;
    m.ellipsoid(x,0,.043,.088,.081,.029,edge,10,5);
    m.ellipsoid(x,0,.058,.074,.064,.031,spot,10,5);
    if(key==='atlas_moth')m.ellipsoid(x,0,.078,.041,.047,.019,0xa33b22,6,4);
    bead(m,x+.026*d,.029,.081,.019,pearl);
    if(!m.coarse)for(const side of sides)for(let k=0;k<3;k++)
      bead(m,(k-1)*r*.396*d,h*(.708-.044*k)*side,.026,.017,spot);
  }
}
export function tuft(m,p,d) {
  const red=p.key==='common_birdwing';
  const c=red?dark:p.key==='kaya_moth'?0x9ea639:p.key==='domelight_moth'?0x64bdd7:gold;
  m.curve([[d*.054,.184,.108,.018,c],[d*.082,.308,.068,.021],
    [d*.192,.403,.061,.018],[d*.205,.353,.088,.009]],7);
  if(red)return;
  for(let i=0;i<5;i++){
    const y=.283+.021*i,x=d*(.082+.021*i);
    m.curve([[x,y,.071,.009,c],[x+.031*d,y+.063,.064,.014,shade(c,1.329)],
      [x+.02*d,y+.083,.06,.002]],5);
  }
}
