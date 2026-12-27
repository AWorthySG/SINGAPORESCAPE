import { dark, gold, pearl, sides, lock, shade } from './shapes.js';
import { bead, badge } from '../../preview-3d/models/figure.js';
import { blossom, leaf } from '../field/details.js';

export function bib(m,p,d,c,trim) {
  const {key,art}=p;
  const long=/fox|jackal|bajang/.test(key),snow=art==='wildform_nebula_sunda_cat';
  const fringe=key==='mirror_fox'||key==='bajang_fox';
  if(long||snow||key==='black_panther'||key==='tiger_cub'){
    for(let i=0;i<4;i++){
      const tone=i%2||!long?c:trim;
      lock(m,d*(.146+.033*i),-.081+.042*i,.129,d*(.179-.021*i),-.107-.028*i,-.056,.063,tone,shade(tone,1.183));
    }
    if(long)m.curve([[d*.017,.028,.205,.013,trim],[d*.137,.077,.196,.022],
      [d*.231,.133,.084,.01]],6);
  }
  if(/leopard|lynx|sunda/.test(key)) {
    for(let i=0;i<4;i++){
      const x=d*(.044+i*.044),y=.211-.027*i,z=.108+.011*i;
      m.ellipsoid(x,y,z,.028,.033,.029,snow?0xffda8a:shade(c,.438),8,4);
    }
  }
  if(fringe||key==='onyx_stalker')for(let j=0;j<3;j++){
    const frost=key==='mirror_fox';
    lock(m,d*(.061+j*.061),.147,-.023,d*.044,.119+j*.016,-.169,.054,c,frost?0xa7e6ed:0xd64bba);
  }
  if(key==='bajang_fox'){
    for(let j=0;j<4;j++)bead(m,d*.046*j,-.241+.017*j,.09-.019*j*j,.034,0xdd2149);
    if(d>0)badge(m,0,-.287,.126,.061,gold,6);
  }
  if(key==='mirror_fox'||key==='riverbend_fox'){
    m.curve([[.083*d,.096,.209,.011,trim],[.188*d,.074,.177,.017],
      [.245*d,.111,.112,.011],[.257*d,.146,.076,.003]],6);
  }
}
export function pastureTrim(m,p,h,d,c) {
  const {key,art,t}=p;
  if(art==='wildform_thunder_tapir'){
    for(let i=0;i<4;i++){
      const x=d*(.161+.034*Math.sin(i*3.14)),y=h+.243+.044*Math.sin(i*2.05),z=-.113+i*.127;
      m.ellipsoid(x,y,z,.14,.123,.153,i%2?0x544255:0x726276,10,6);
      if(i===2)m.curve([[x,y+.131,z,.012,0xffc641],[x+.07*d,y+.089,z+.048,.034],[x+.14*d,y+.059,z-.012,.001]],6);
    }
  }
  if(art==='wildform_ginger_mouse_deer'||key==='rainforest_brocket'){
    for(let i=0;i<6;i++)bead(m,d*(.167+.044*(i%2)),h+.139-.072*(i%2),-.306+i*.083,.025,pearl);
  }
  if(key!=='celestial_qilin'&&key!=='aurora_hart'&&key!=='glasshorn_stag')return;
  const flame=key==='celestial_qilin',k=flame?0xffe6a4:0x84e9df;
  for(let j=0;j<5;j++){
    const y=h+.384-.084*j,dx=.059*(j%2)+.084;
    m.curve([[.093*d,y,.236,.064,shade(c,1.42)],[.131*d,y+.033,.039,.079,k],
      [d*(.172+dx),y+.027-.018*j,-.107,.041,j%2?pearl:k],
      [d*(.131+dx),y+.094+.021*Math.sin(t*5),-.177,.012]],8);
  }
  m.curve([[0,h+.107,-.339,.074,c],[.14*d,h+.296,-.423,.103,k],
    [.273*d,h+.215,-.561,.087,pearl],[.327*d,h+.114,-.604,.062,k],
    [.434*d,h+.17+.074*Math.sin(t*5),-.632,.006]],9);
}
export function earsAndHorns(m,p,d) {
  const {key,art}=p;
  if(art==='wildform_ginger_mouse_deer'&&d===1){
    leaf(m,.144,.139,.037,1.206,.176,0x4f9b32,.318);
    blossom(m,.161,.176,.149,.093,0xeb5881);
  }
  if(key==='celestial_qilin') {
    for(let j=0;j<3;j++)lock(m,.023*d,.173,.097-.082*j,.09*d,.123,-.232,.086,0xffedb3,0xffb334);
  }
  if(key==='dairy_goat') {
    m.ellipsoid(.092*d,.191,.109,.103,.084,.095,pearl,9,6);
    if(d===1)m.group(.104,-.104,.409,-.42,()=>{
      m.block(0,0,0,.229,.174,.039,0xfacd73,.02);
      for(const q of sides)m.rod(q*.122,-.106,0,q*.122,.108,0,.026,0xc37f36,7);
      badge(m,0,0,.026,.074,0xce4c31,5);
    },1,.084,-.28);
  }
  if(key==='coney_island_cow'&&d===1)leaf(m,0,-.138,.303,1.24,.297,0x66af38,-.327);
}
export function treeTrim(m,p,h,c) {
  const {key,art}=p;
  const snow=key==='cloud_dome_bunny',mochi=key==='dawn_mochi_hare';
  if(snow||mochi)for(let i=0;i<9;i++){
    const a=i*.6981;
    m.ellipsoid(.264*Math.sin(a),h-.044+.03*Math.cos(a*3),.228*Math.cos(a)-.067,
      .153,.142,.154,i%2?(mochi?0xffdaed:0xb0cefa):0xfffdff,10,6);
  }
  if(key==='binturong') {
    m.curve([[.16,.793,-.208,.023,0x855325],[.297,.866,-.232,.024],[.476,.907,-.177,.013]],6);
    for(let i=0;i<3;i++)leaf(m,.319+.045*i,.873,-.192,1+i,.169,0x8ec726,1-i*.33);
  }
  if(art==='wildform_nutmeg_treeshrew'||key==='plantain_squirrel'){
    for(const d of sides)m.curve([[.04*d,h+.183,-.129,.022,pearl],[.107*d,h+.162,-.23,.026],
      [.135*d,h+.082,-.306,.006]],7);
    if(art==='wildform_plantain_squirrel')leaf(m,.06,h+.101,.324,1,.196,0x5c9a25,.112);
  }
  if(key==='fernfoot_hare')for(const d of sides){
    leaf(m,d*.143,.045,.064,d*.857,.227,0x7ca634,.357,.393);
    m.curve([[.127*d,.069,.103,.016,0x90c12a],[.217*d,.121,.147,.022],
      [.239*d,.068,.211,.014],[.203*d,.054,.189,.006]],6);
  }
  if(key==='sun_bear')m.curve([[-.124,h+.093,.219,.019,gold],[0,h+.032,.271,.051],
    [.124,h+.093,.219,.018]],8);
}
