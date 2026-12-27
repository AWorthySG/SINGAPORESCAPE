// A sash, a working apron or a patterned hem belongs to the individual
// portrait. Carry the weave around the back for the street-level camera.
import {badge,bead,brass,gold,gleam,ink,leather,loop,pearl,sides,stroke} from '../../preview-3d/models/figure.js';
import {shade} from '../creatures/shapes.js';

const indigo=0x233653, blue=0x3263b1,red=0xcb303d;
function seam(m,r,h,a,b,c,thick) {
  const at=t=>[Math.sin(t)*r,h(t),Math.cos(t)*r*.918+.012];
  const line=[];
  for (let j=0;j<=9;j++)line.push(at(a+(b-a)*j/9));
  stroke(m,line,thick,c,5);
}
function tabard(m,r,c,trim){
  const point=(j,y,d=0)=>[Math.sin(j*.248)*(r+d),y,Math.cos(j*.248)*(r+d)*.916+.012];
  for(let i=-4;i<4;i++) {
    for(const [t,u,col] of [[.229,.287,trim],[.287,.561,c],[.561,.621,shade(c,1.13)]]) {
      m.quad(point(i,t),point(i+1,t),point(i+1,u),point(i,u),col);
    }
    if(i%2===0) badge(m,...point(i+.5,.259,.008),.021,gold,4);
  }
  for(const d of sides)m.rod(...point(2.3*d,.765,.02),...point(1.73*d,.6,.015),.038,c,7);
}
function sidepack(m,r,col) {
  for(const d of sides) {
    m.group((r+.009)*d,.374,.118,1.213*d,()=>{
      m.block(0,0,0,.169,.152,.049,leather,.012);
      m.box(0,.048,.026,.176,.057,.017,col);
      bead(m,0,.017,.045,.017,gold);
    });
  }
}
const hostAprons={
  melaka_hawker:[0x2b734a,0x214f3b],johor_bahru_hawker:[0xdd6427,0x8c321a],
  george_town_hawker:[0x473039,ink],batam_hawker:[0x45383b,ink],
  pekanbaru_hawker:[0xf2d89d,0xc79462],tanjung_pinang_hawker:[0xe76c65,0xb54147],
  johor_bahru_guide:[0xcd3842,pearl],tanjung_pinang_shop:[0xe8a137,0xb35c20],
  george_town_guide:[0x2d4170,indigo]
};
export function portDress(m,s,r){
  const {id,cloth:c,trim,trade:k}=s;
  const craft=k==='ingot'||k==='parcel'||k==='beam';
  const village=id.startsWith('village_'),watch=id.startsWith('watch_');
  const r1=r+.024;
  if(craft||village||watch){
    const band=watch?0x4d301f:0x493034;
    m.frustum(0,.347,0,r1,r1,.085,band,16);
    m.frustum(0,.308,0,r1+.004,r1,.017,brass,16);
    m.block(0,.349,r1,.12,.078,.027,gold,.011);
    m.box(0,.349,r1+.02,.073,.043,.018,leather);
    if(!watch){
      seam(m,r1,a=>.561+.146*Math.sin(a),-1.232,1.17,leather,.046);
      seam(m,r1+.012,a=>.55+.146*Math.sin(a),-1.192,1.154,0xd1904e,.009);
    }
    sidepack(m,r1,trim);
    for (const d of sides) {
      m.rod(.21*d,.711,-.264,-.191*d,.367,-.313,.026,watch?gold:leather,6);
      m.rod(.13*d,.755,.354,0,.672,.396,.014,gleam,5);
    }
    if(k==='ingot'||id.endsWith('_mechanic')){
      tabard(m,r1,0x55312b,0x8e4431);
      for(const d of sides){
        m.rod(.214*d,.77,.314,.234*d,.552,.325,.031,leather,6);
        bead(m,.225*d,.64,.344,.022,gold);
      }
    }
    if(watch){
      m.frustum(0,.442,0,r1+.002,r1+.005,.042,trim,15);
      for(let j=-2;j<=2;j++) {
        const a=j*.41;
        m.group(Math.sin(a)*r1,.273,.923*r1*Math.cos(a),a,()=>{
          m.box(0,0,0,.149,.067,.03,shade(c,.725));
          m.box(0,-.036,0,.15,.019,.034,gold);
        });
      }
      if(k==='hook')loop(m,.356,.586,.281,.148,.15,.013,gold,12);
    }
  }
  if (hostAprons[id]) {
    tabard(m,r1+.006,...hostAprons[id]);
    if(id==='george_town_guide') {
      for(let i=-3;i<=3;i++)bead(m,i*.059,.349+(i%3)*.041,.394-.008*i*i,.019,[0x3da8c6,red,gleam,pearl][(i+4)%4]);
    }
    if(id==='johor_bahru_guide'){
      for(let i=-3;i<4;i++)m.box(i*.071,.421,.396-i*i*.007,.019,.259,.01,pearl);
      for(let i=0;i<4;i++)seam(m,r1+.028,()=>.309+i*.076,-.72,.72,pearl,.009);
    }
  }
  if(id==='batam_guide'){
    for(const y of [.29,.625])m.frustum(0,y,0,r1-.005,r1,.042,pearl,17);
    sidepack(m,r1,blue);
    m.box(.147,.55,.352,.086,.087,.024,indigo);
    badge(m,.144,.55,.379,.036,gold);
  }
  if(id==='george_town_shop'||id==='melaka_shop'||id==='batam_shop'||id==='johor_bahru_shop'||id==='melaka_guide'){
    const light=id==='johor_bahru_shop'?0xffde93:id==='batam_shop'?0x96b1df:trim;
    for(let j=0;j<13;j++){
      const a=j*2.39996,w=r-.028+.01*(j%4);
      const x=w*Math.sin(a),z=w*.916*Math.cos(a);
      m.group(x,.324+.351*(j%4)/4,z,a,()=>{
        for(const d of sides) {
          m.ellipsoid(.023*d,.014,0,.023,.017,.01,light,6,3);
          m.ellipsoid(.016*d,-.022,0,.015,.019,.009,light,6,3);
        }
        bead(m,0,0,.011,.014,gold,6);
      });
    }
  }
  if(id==='melaka_guide'||id==='pekanbaru_guide'||id==='tanjung_pinang_guide'){
    const color=id==='melaka_guide'?pearl:id==='pekanbaru_guide'?indigo:leather;
    for(const d of sides)m.rod(.214*d,.786,.267,.273*d,.431,.296,.04,color,7);
    m.block(-.227,.458,.286,.132,.11,.051,color,.02);
    bead(m,-.231,.47,.321,.023,gold);
    if(id==='pekanbaru_guide')m.box(0,.594,.386,.059,.276,.025,indigo);
  }
}
