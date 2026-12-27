// Species details follow local pose axes, including the animal's head or
// shoulder when it dips to attack. Distant herds retain the main silhouettes.
import {dark,pearl,rose,gold,shade,lock,sides} from './shapes.js';
import {bead,badge} from '../../preview-3d/models/figure.js';
import {blossom,leaf} from '../field/details.js';

export function brushTail(m,p,h,c,trim,fox){
  const {key,t,hit}=p;
  const light=key==='tail_light_fox',mirror=key==='mirror_fox';
  const back=shade(c,.594),sway=Math.sin(t*3.8)*.096;
  const curl=(sign,high,reach,tone)=>{
    const x=sign*(.354+reach+.13*hit);
    const tip=h+high+.048*Math.sin(t*4);
    const r=fox?.126:key==='black_panther'?.064:.078;
    const dark=fox?tone:back;
    const path=[[0,h,-.311,.076,tone],[x*.611,h+.024,-.482,r,dark],
      [x,h+.117,-.504,r,tone],[x+sway,h+.256,-.494,r*(fox?1.23:.98),dark],
      [x*1.043+sway,tip-.149,-.418,r*(fox?1.168:1),light?0xff384a:fox?trim:tone],
      [x*.888+sway,tip-.044,-.361,r*.799,fox?trim:back],[x*.697+sway,tip,-.325,r*.571],[x*.623+sway,tip-.019,-.303,.01]];
    m.curve(path,9);
    if(p.art==='wildform_nebula_sunda_cat'||key==='tiger_cub'||key==='kelong_mouser'){
      const moon=p.art==='wildform_nebula_sunda_cat';
      for(let i=0;i<3;i++)m.curve([[x-.067,h+.171+i*.109,-.497,.023,moon?0xffedbb:dark],
        [x+sway*.519,h+.137+i*.117,-.398,.029],[x+.072+sway,h+.19+i*.116,-.462,.009]],6);
    }
    if(light||mirror)badge(m,x+sway,tip-.19,-.281,.063,light?gold:pearl);
  };
  curl(1,.525,fox?.127:.066,c);
  if(mirror)curl(-1,.613,.151,shade(c,1.188));
}
export function prowlerMarks(m,p,h){
  const {key,t}=p;
  const mirror=key==='mirror_fox',nebula=key==='nebula_sunda_cat';
  const onyx=key==='onyx_stalker';
  if(nebula||onyx||mirror) {
    for(const d of sides)for(let j=0;j<4;j++){
      const y=h+.085+.079*Math.sin(j*4.39);
      m.group(d*(.229-.018*(j-2)**2),y,-.298+j*.139,d*1.57,()=>{
        badge(m,0,0,0,(onyx?.026:.042)+.009*Math.sin(t*2+j),mirror||nebula?0xcbf5ff:0xba7bff);
      });
    }
  }
  if(key==='tail_light_fox'||key==='ashpit_jackal'||key==='copperbrush_fox'||key==='tiger_cub'){
    for(let j=-2;j<=2;j++){
      lock(m,.056*j,h+.076,.252,.074*j,-.221+.013*j*j,.062,.061,pearl,shade(pearl,.863));
    }
  }
}
export function antlerOrnament(m,key,d,t){
  if(key==='ginger_grove_stag'){
    leaf(m,.195*d,.292,.013,d*1.371,.182,0x699e24,.741);
    blossom(m,.199*d,.253,.038,.121,0xf34945);
  }else if(key==='celestial_qilin'){
    m.curve([[d*.143,.037,.162,.027,pearl],[d*.193,-.062,.275,.019],
      [d*.288,-.073,.35,.014],[d*.355,.042,.341,.009],[d*.305,.061,.29,.004]],7);
  }else if(key==='aurora_hart'){
    for(let j=0;j<2;j++){
      const x=(.337+.056*j)*d,y=.244-.048*j;
      m.curve([[.196*d,.328,.036,.039,j?0xcf75e4:0x6bdda7],[x,y,.009,.047],
        [x+.095*d,y-.072,.014,.021,j?0x5aa6eb:pearl],[x+.053*d,.066+.055*Math.sin(t*4),-.079,.004]],8);
    }
  }
  if(key==='rainforest_brocket')m.curve([[d*.112,.133,0,.048,0x7e472f],[d*.116,.23,-.046,.032],
    [d*.098,.335,-.162,.004]],7);
  if(key==='peppercorn_fawn'&&d<0) {
    leaf(m,-.14,.143,.12,-1.699,.179,0x699e2e,.036);
    blossom(m,-.184,.181,.082,.094,0xffc33e);
  }
}
export function flank(m,p,d,h){
  const {key}=p;
  if(key==='thunder_tapir'){
    const pts=[[.264,.194,.066],[.318,.1,.16],[.289,.088,.064],[.293,-.056,.146],[.284,-.028,.08],[.188,-.204,.187]];
    const points=pts.map(([x,y,z])=>[x*d,y+h,z]);
    for(let i=0;i<points.length-1;i++)m.rod(...points[i],...points[i+1],.016,0x61dafa,6);
  }
  if(key==='pine_shadow_hind'||key==='ginger_mouse_deer'){
    const stripe=key==='pine_shadow_hind'?0x422437:pearl;
    for(let i=0;i<2;i++){
      const y=h+.087*i;
      m.curve([[.216*d,y,-.27,.011,stripe],[.237*d,y+.016,-.16,.028],
        [.246*d,y-.005,-.044,.022],[.219*d,y+.064,.106,.007]],6);
    }
  }
  if(key==='celestial_qilin'||key==='ginger_grove_stag'||key==='aurora_hart'){
    for(let i=0;i<4;i++){
      const warm=key==='celestial_qilin';
      lock(m,d*.062,h+.096*i,.272+.038*i,.073*d,-.142,.099,.055,pearl,warm?gold:0xffebcf);
    }
  }
}
export function groveHead(m,p,c){
  const {key}=p;
  if(key==='plantain_squirrel'){
    for(const d of sides)m.ellipsoid(.023*d,-.13,.263,.019,.034,.015,pearl,7,5);
  }else if(key==='cloud_dome_bunny'){
    blossom(m,.148,.156,.08,.124,0x524cde);
    for(const d of sides)leaf(m,.133,.137,.076,d,.115,0x419955,.74);
  }else if(key==='coastal_cottontail')blossom(m,-.136,.131,.113,.113,0xf87396);
  else if(key==='fernfoot_hare'){
    for(const d of sides)leaf(m,d*.13,.117,0,d*1.951,.479,0x59982a,.267,.197);
  }else if(key==='sun_bear'){
    for(const d of sides)m.ellipsoid(.148*d,.084,.133,.045,.019,.029,0xfd9d34,8,5);
  }else if(key==='binturong'){
    for(const d of sides)lock(m,.18*d,.139,-.017,.084*d,.173,-.099,.071,c,dark);
    blossom(m,.181,.114,.096,.11,0xfabb3b);
  }else if(key==='lychee_glider'){
    for(const d of sides){
      m.group(.16*d,.019,-.006,0,()=>{
        m.ellipsoid(0,.097,0,.121,.229,.066,c,10,6);
        m.ellipsoid(0,.11,.035,.086,.188,.047,rose,9,6);
      },1,-.219,-d*.422);
    }
  }
}
export function snack(m,p,h) {
  const {key,hit}=p;
  if(!/treeshrew|squirrel|lychee|mochi|jade_hare/.test(key))return;
  m.group(0,h-.058+.036*hit,.304+.176*hit,0,()=>{
    if(key==='jade_hare') {
      m.lathe([[-.126,.121,.091,0x167359],[-.082,.14,.102,0x42b377],[.045,.166,.123,0x15785e],
        [.069,.164,.122],[.071,.123,.088,0x77c550],[.013,.071,.046],[.013,0,0]],12);
      m.rod(0,.027,0,.114,.167,0,.027,0x479343,7);
    }else if(key==='dawn_mochi_hare')bead(m,0,0,0,.106,0xff92be);
    else if(key==='lychee_glider'){
      bead(m,0,.027,0,.106,0xe83548);
      leaf(m,0,.113,0,-1.173,.146,0x72ad2b,.251);
      if(!m.coarse)for(let i=0;i<9;i++)bead(m,.088*Math.sin(i*2.4),-.014+.036*(i%3),.058,.018,0xff5a48);
    }else{
      const nut=key==='nutmeg_treeshrew',rambutan=p.art==='wildform_nutmeg_treeshrew';
      if(rambutan) {
        bead(m,0,0,0,.12,0xef4931);
        for(let i=0;i<13;i++) {
          const a=i*2.4;
          m.rod(.091*Math.sin(a),.091*Math.cos(a),.046,.147*Math.sin(a),.147*Math.cos(a),.074,.012,0xffbe48,5);
        }
        return;
      }
      m.ellipsoid(0,0,0,.106,.091,.092,nut?0xbe3432:0x97552e,10,6);
      m.frustum(0,.052,0,.107,.078,.042,nut?0xffac3b:0x723723,8);
      m.rod(0,.076,0,-.021,.138,0,.014,0x643727,6);
      if(nut)for(const d of sides)m.ellipsoid(.063*d,-.017,.037,.062,.093,.069,0xd68845,9,6);
    }
  },1,.13);
}
