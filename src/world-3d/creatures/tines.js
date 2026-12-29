import {surface,finish} from '../../preview-3d/surfaces.js';
import {undyed} from '../paint/palette.js';
import {shade,pearl,gold} from './shapes.js';
import {bead} from '../../preview-3d/models/figure.js';

// Distinct paths from the burr to the crown. Preserve attachment points
// on the first forks for the flower spray and the Aurora Hart's streamers.
const racks={
  glasshorn_stag:[
    [[.083,.084,.009,.028],[.144,.197,-.025,.043],[.215,.297,-.075,.045],[.316,.339,-.104,.036],
      [.382,.423,-.101,.026],[.39,.492,-.118,.011],[.379,.536,-.162,.002]],
    [[.165,.227,-.044,.026],[.117,.296,.021,.023],[.13,.393,.082,.014],[.162,.439,.11,.002]],
    [[.239,.31,-.084,.031],[.252,.418,-.076,.022],[.278,.488,-.092,.002]],
    [[.318,.354,-.093,.025],[.413,.35,-.044,.021],[.484,.412,-.007,.003]]
  ],
  celestial_qilin:[
    [[.077,.084,.012,.04],[.127,.211,-.062,.044],[.183,.283,-.175,.04],[.241,.289,-.304,.033],
      [.26,.363,-.433,.022],[.211,.421,-.514,.003]],
    [[.17,.255,-.139,.034],[.143,.327,-.148,.022],[.161,.406,-.225,.002]],
    [[.226,.287,-.279,.029],[.305,.326,-.32,.024],[.351,.406,-.316,.003]]
  ],
  parade_jelly:[
    [[.076,.088,0,.035],[.147,.197,-.058,.049],[.196,.293,-.161,.047],[.252,.37,-.209,.035],
      [.299,.431,-.21,.024],[.282,.479,-.183,.009]],
    [[.14,.195,-.065,.034],[.107,.283,-.05,.024],[.104,.328,-.104,.016]],
    [[.19,.283,-.147,.038],[.298,.25,-.186,.034],[.372,.279,-.137,.026],[.393,.32,-.094,.008]],
  ],
  aurora_hart:[
    [[.079,.102,.006,.028],[.127,.236,-.007,.039],[.191,.326,.034,.032],[.28,.351,-.06,.025],
      [.383,.416,-.138,.021],[.396,.518,-.199,.012],[.341,.588,-.27,.001]],
    [[.14,.237,-.013,.017],[.08,.315,.039,.014],[.082,.416,.048,.003]],
    [[.266,.355,-.056,.019],[.311,.437,.037,.016],[.358,.508,.056,.002]],
    [[.357,.404,-.116,.019],[.478,.447,-.019,.015],[.529,.518,-.062,.002]]
  ],
  ginger_grove_stag:[
    [[.086,.077,.013,.037],[.122,.203,-.009,.044],[.231,.269,-.044,.032],
      [.29,.324,-.102,.033],[.297,.411,-.154,.022],[.269,.473,-.177,.007]],
    [[.129,.217,-.029,.032],[.078,.276,.026,.021],[.076,.334,.072,.01]],
    [[.266,.311,-.082,.032],[.373,.32,-.09,.024],[.45,.377,-.062,.009]]
  ]
};
export function tines(m,d,form,bone,base,tip){
  const id=form?.stock,paths=racks[id];
  if(!paths)return false;
  const crystal=id==='glasshorn_stag',jelly=id==='parade_jelly';
  if(id==='celestial_qilin'&&(form?.stage||form?.habitat)){
    const field=!!form.habitat,ancient=form.stage==='ancient';
    const n=ancient?5:form.stage==='elder'?3:2;
    for(let j=0;j<n;j++){
      const u=j/n,w=d*(field?.461:.269)*(1-.462*u),y=.611+.107*form.mane-.331*u;
      m.curve([[.13*d,.196,-.056,.039,base],
        [.16*d,.322,-.132-.026*u,.039,bone],[w*.866,.401-.067*u,-.239+.216*u,.028,bone],
        [w,y-.112,-.265+.317*u,.019,tip],[w*(ancient?.671:.826),y,-.312+.386*u,.001,pearl]],7);
    }
    if(field){
      const start=[d*.199,.338,-.146,.013,gold];
      m.curve([start,[d*.296,.346,-.113,.011,gold],
        [d*.449,.304,.008,.008,pearl],[d*.483,.251,.053,.006,pearl]],6);
      bead(m,.483*d,.229,.053,.043,gold);
    }
  }
  if(jelly){bone=0xe32961;tip=0xfdbcc6;base=0xb02d45;}
  if(crystal){bone=0x8bbed9;tip=0xf3f9ff;base=0x6d638d;}
  for(const row of paths){
    const pts=row.map(([x,y,z,r],j)=>[x*d,y,z,r,j===0?base:j===row.length-1?tip:bone]);
    m.curve(pts,m.coarse?6:crystal?5:9);
    const [x,y,z]=pts.at(-1);
    if(jelly)bead(m,x,y,z,.029,0xf586a4);
    if(id==='aurora_hart')bead(m,x,y,z,.016,0xf99dd9);
    if(crystal)surface(m,finish.crystal,()=>undyed(m,()=>{
      const a=pts.at(-3),b=pts.at(-2),u=x-b[0],v=y-b[1],w=z-b[2];
      const radius=.038+Math.abs(u)*.083;
      m.sweep([[...a.slice(0,3),.012,0x476193],
        [...b.slice(0,3),radius,0x688ac7],[x,y,z,radius*.733,0xaaedff],
        [x+u*.468,y+.042+v*.722,z+w*.821,.001,pearl]],5,false);
      if(!m.coarse)m.sweep(pts.map(([x,y,z,r],i)=>[x,y,z+r*.85,i?.003:.001,pearl]),4,true);
    }));
  }
  return true;
}

export function cloudTail(m,p,h,c){
  const sway=.061*Math.sin(p.t*3.71)+.069*p.step;
  const coils=[[0,h+.014,-.427,.062,c],[.057,h+.143,-.53,.077,c],
    [.171,h+.197,-.621,.101,0xe8a749],[.276+sway*.241,h+.183,-.721,.086,gold],
    [.292+sway*.627,h+.223,-.806,.059,0xfbc87b],
    [.283+sway,h+.319,-.826,.041,pearl],[.231+sway,h+.358,-.754,.002,gold]];
  m.curve(coils,10);
  for(let i=-1;i<=1;i++){
    const x=.11+i*.057,low=h-.184+i*.057;
    m.curve([[.107,h+.126,-.604,.044,gold],[x+sway*.21,h+.132,-.704,.065,c],
      [x+sway*.55,h+.033,-.734,.061,shade(c,1.06)],[x+.033+sway*.851,low+.102,-.704,.054,gold],
      [x+.1+sway,low+.031,-.646,.033,0xffe6a1],[x+.14+sway,low+.072,-.589,.004,pearl]],8);
  }
}
