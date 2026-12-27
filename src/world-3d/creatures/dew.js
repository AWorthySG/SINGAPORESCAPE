// Surface details use the same squash envelope as the main body. The
// moving glints and trapped bubbles follow the jelly even while hopping.
import {sides,cheek} from './shapes.js';
import {bead,badge} from '../../preview-3d/models/figure.js';

const deep=0x008045,malachite=0x13b83e,lime=0x96e82e,lemon=0xe9f969;
const white=0xfaffed,foam=0xa6f6cf,ink=0x102331;

function bud(m,d){
  m.group(.048,.076,-.107,d*1.17,()=>{
    m.curve([[0,-.036,0,.018,deep],[0,.036,.073,.039,malachite],
      [0,.086,.129,.061,0x75c21f],[0,.084,.207,.033,lime],
      [0,.044,.239,.002,0x468900]],9);
    m.curve([[0,-.023,.006,.006,deep],[0,.084,.072,.011,0x76bd1a],
      [0,.139,.12,.009,lemon],[0,.111,.191,.002,deep]],6);
  },d<0?.857:.757,d<0?-.303:.194);
}
function glint(m,x,y,z,r){
  m.ellipsoid(x,y,z,r,r*.94,r*.686,0x29c88e,10,6);
  m.ellipsoid(x,y+.115*r,z+.142*r,r*.924,r*.849,r*.634,0x53edaa,9,5);
  bead(m,x-.258*r,y+.391*r,z+.64*r,r*.25,white);
}
export function dewdrop(m,p,body,r){
  m.lathe([[.007,0,0,deep],[.029,r*.789,r*.79,0x0eba52],
    [body*.139,r*.973,r*.949,lime],[body*.218,r,r,0x339c20],
    [body*.478,r*.916,r*.939,deep],[body*.651,r*.792,r*.793,malachite,-.008],
    [body*.823,r*.592,r*.586,0x66cf24,-.034,0,.036],
    [body*.957,r*.379,r*.371,lime,-.074,0,.044],
    [body+.016,r*.236,r*.246,0x74cc17,-.095,0,.023],
    [body+.064,.053,.053,lime,-.103,0,-.059],
    [body+.102,0,0,0xbcec19,-.108,0,-.131]],24,true,true);
  m.curve([[.132,body-.052,-.064,.074,malachite],[.048,body+.019,-.076,.076,lime],
    [-.082,body+.052,-.101,.069,lime],[-.19,body+.022,-.091,.044,0x88ca0d],
    [-.2,body-.031,-.063,.026,lemon],[-.156,body-.056,-.049,.003,lime]],9);
  m.group(0,body,0,0,()=>{for(const d of sides)bud(m,d);},1,0,.137*Math.sin(p.t*3));
  for(const d of sides){
    m.group(r*.343*d,body*.467,r*.86,d*.328,()=>{
      m.ellipsoid(0,0,0,.073,.082,.05,ink,12,7);
      m.ellipsoid(0,-.031,.021,.056,.044,.036,0x093329,11,6);
      m.ellipsoid(0,-.046,.047,.039,.022,.012,0x3dc751,9,5);
      bead(m,-.017,.029,.045,.023,white);
      bead(m,.027,-.029,.053,.008,foam);
    });
    cheek(m,.218*d,body*.313,r*.86,.051);
  }
  m.ellipsoid(0,body*.344,r*.985,.024,.021,.013,ink,8,5);
  m.ellipsoid(0,body*.329,r*.996,.014,.008,.008,0xff7970,6,4);
  m.group(-.129,body*.794,r*.51,-.469,()=>{
    m.ellipsoid(0,0,0,.07,.03,.048,0xeaff9b,10,5);
    m.ellipsoid(.012,.016,.005,.047,.021,.034,white,9,5);
  },1,-.664,-.254);
  if(m.coarse===2)return;
  for(let i=0;i<(m.coarse?7:13);i++){
    const a=i*2.4+.11,q=i%4;
    const h=[.209,.372,.584,.731][q]+.028*Math.sin(p.t*4+i);
    if(Math.cos(a)>.69&&h>.232&&h<.57)continue;
    const s=r*[.972,.938,.815,.648][q];
    m.group(s*Math.sin(a)+(h>.7?.021:0),body*h,s*Math.cos(a)-.017*q*q*.15,a,()=>{
      glint(m,0,0,0,.023+.013*(i%3));
    });
  }
  if(m.coarse)return;
  for(let i=0;i<6;i++){
    const a=i*1.0472;
    m.group(0,body*.137,0,a,()=>{
      m.curve([[-r*.567,.027,r*.797,.003,malachite],[-r*.217,-.004,r*.934,.009,lemon],
        [0,.018,r*.972,.012,lime],[r*.21,.029,r*.97,.007,lime],[r*.49,-.017,r*.826,.001,malachite]],5);
      badge(m,.049,body*(i%2?.461:.065),r*(i%2?.826:.988),.024+.007*Math.sin(p.t*4+i),white,4);
    });
  }
}
