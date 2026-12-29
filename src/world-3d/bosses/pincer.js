import {tidePosture,intertidalClip} from './tideclaws.js';
import {sheet} from '../../preview-3d/modelling.js';
import {finish,surface} from '../../preview-3d/surfaces.js';
import {joint,shade,bead,cream,gleam,gold,brass,ice,dark,teal,gem} from './forms.js';
import {sculpture} from './finish.js';
import {spottedClaw} from './estuary.js';
import {palm,finger} from '../creatures/carapace.js';
import {branch,pearlDrop,glaze,juice,stripes,cobalt} from './reef.js';

// Wrist span, height above the leg sockets, forward extension, pitch,
// roll, resting aperture, palm scale and the turning point of the elbow.
// Values are in body space. Pincers converge as the strike lands.
const cast={
  my_slipway_lobster:[.546,.079,.344,.51,.391,.42,1.108,.476],
  my_tidal_admiral:  [.516,.104,.206,.143,.106,0,1.174,.465],
  id_ropecutter:     [.527,.081,.377,.431,.281,.571,1.254,.536],
  chilli_crab:       [.553,.161,.21,.04,.213,.52,1.181,.557],
  kelong_king_crab:  [.536,.169,.213,.171,-.178,.394,1.137,.496],
  sand_scorpion_king:[.495,.014,.392,.239,-.567,.507,1.161,.612],
  bakau_mud_lobster: [.497,-.042,.449,1.084,-.157,.561,1.069,.574],
  sergeant_ketam:    [.529,.125,.194,.129,.339,.153,1.077,.504],
  porcelain_tide_queen:[.49,-.031,.425,1.024,.137,.513,1.021,.587],
  pearl_pincer:      [.547,.143,.233,.058,-.151,.438,1.166,.489],
  coral_outrigger:   [.558,.194,.248,.104,-.096,.698,1.223,.546],
  kelp_cavalier:     [.489,.008,.419,2.018,.161,.585,1.139,.578]
};
function cannon(m,cracked,kick){
  m.group(0,.057,0,0,()=>{
    m.lathe([[-.047,0,0,0x26314a],[-.035,.086,.086,gold],[.014,.126,.126,0x333353],
      [.093,.108,.108,0x2b4364],[.216,.089,.089,brass],[.231,.112,.112,gold],
      [.264,.106,.106,brass],[.287,.074,.074,dark],[.223,.066,.066,dark],[.217,0,0]],13,true);
    if(kick>.41&&!cracked){
      m.ellipsoid(0,.293,0,.07,.044,.068,ice,8,5);
      m.frustum(0,.356,0,.069,.019,.111,cream,7);
    }
    if(!cracked)for(let j=0;j<6;j++){
      const a=j*Math.PI/3;
      m.group(0,0,0,a,()=>{
        bead(m,0,.041,.113,.016,gold);
        m.sweep([[0,.067,.112,.018,brass],[0,.157,.103,.012,0xcf8c46],
          [0,.217,.091,.014,gold]],5,true);
        if(!m.coarse)bead(m,0,.25,.113,.011,cream);
      });
    }
    m.frustum(0,.157,0,.105,.103,.024,0x2a90a7,13);
  },1,1.237-.591*kick);
}
function softened(m,x,y,z,col){
  m.ellipsoid(x,y,z,.093,.099,.091,col,11,6);
  if(!m.coarse)m.ellipsoid(x-.019,y+.046,z+.078,.036,.01,.015,gleam,6,4);
}
function grip(m,s,d,c,chip) {
  const tip=s.kelp?gold:s.queen?glaze:shade(c,1.279);
  palm(m,d,c,tip,chip);
  if(s.mud)spottedClaw(m,d,chip);
  if(s.coral||s.pearls){
    const main=s.coral?gold:teal,rim=s.coral?brass:0x1d727e;
    m.curve([[-.096*d,-.018,.079,.031,rim],[-.028*d,-.046,.108,.047,rim],
      [.043*d,-.073,.09,.042,rim],[.113*d,-.056,.047,.023,rim]],8);
    m.curve([[-.097*d,-.012,.084,.026,main],[-.031*d,-.044,.123,.042,main],
      [.053*d,-.071,.11,.033,main],[.121*d,-.046,.052,.011,main]],9);
    if(!m.coarse)for(let i=0;i<4;i++)
      bead(m,(.098+i%2*.033)*d,.039+.024*i,.088-i%2*.015,.011,i%2?shade(c,1.288):0xfc8c55);
  }
  if(s.kelp){
    m.ellipsoid(-.014*d,-.053,.017,.13,.077,.112,brass,11,6);
    m.ellipsoid(-.009*d,-.034,.025,.133,.067,.111,gold,11,6);
    m.curve([[-.097*d,.013,-.078,.026,brass],[-.048*d,-.021,-.114,.027,gold],
      [.058*d,-.007,-.11,.029,gold],[.106*d,.028,-.081,.017,gleam]],8);
  }

  if(s.shear&&!chip){
    for(let i=0;i<4;i++){
      m.ellipsoid(d*(.08+.009*Math.sin(i)),.044+.042*i,.032,.085-.009*i,.049,.073,stripes[i],10,6);
      m.frustum(.019*d,.079+.038*i,.067,.038,.003,.056,cream,6);
    }
  }
  if(s.hot&&d<0&&!chip){
    m.curve([[.062,.148,.064,.018,juice],[.093,.087,.084,.021,juice],
      [.108,.077,.103,.021,juice],[.121,.018,.104,.012,juice]],6);
    bead(m,.123,.007,.103,.024,juice);
  }
  if(s.hot&&d<0&&!chip)m.curve([[-.098,.102,.052,.014,juice],
    [-.061,.042,.104,.017,juice],[-.037,.032,.114,.012,juice],[-.013,-.044,.129,.009,gold]],6);
  if(s.sand&&!chip)for(let j=0;j<3;j++){
    const x=d*(.076+.025*j),z=.093-j*.017;
    m.sweep([[x,.014,z,.027,brass],[x+d*.027,.079,z+.014,.017,0xd56317],
      [x+d*.011,.125+j*.011,z+.017,.001,0x9b3012]],6,true);
  }
  if(s.kelp&&!chip)for(let j=0;j<3;j++){
    const x=(.043+j*.046)*d;
    m.curve([[x,.011,.014,.042,0x13735b],[x+.034*d,.093,.071,.044,0x32833f],
      [x+.083*d,.175-j*.023,.066,.019,gold],[x+.094*d,.218-j*.033,.019,.001,gleam]],7);
  }
  if(s.queen){
    m.ellipsoid(.041*d,.071,.043,.122,.141,.092,glaze,12,7);
    for(let j=0;j<5;j++) {
      m.ellipsoid(.041*d+.044*Math.sin(j*1.257),.072+.046*Math.cos(j*1.257),.127,.025,.024,.013,cobalt,7,4);
    }
    gem(m,.041*d,.071,.139,.023,gold);
  }
  if(s.pearls&&!chip)pearlDrop(m,.011*d,.143,.067,.067);
  if(s.coral&&!chip)branch(m,d*.081,.126,.066,d,.784);
}

function bread(m){
  // Pinched steamed bun. The filling is held between the finger and
  // fixed claw, while the pleats twist into the indentation on top.
  m.group(0,.24,.012,0,()=>surface(m,finish.matte,()=>{
    const profile=[
      [-.099,.002,0xb06537],[-.095,.082,0xc18148],[-.075,.123,0xffcf82],
      [-.021,.144,0xffe2ad],[.043,.143,cream],[.083,.122,0xfff6e1],
      [.118,.081,0xffefd0],[.13,.031,0xffebbf],[.114,.014,0xe5ad64],
      [.109,.001,0xc59055],
    ];
    sheet(m,(u,v)=>{
      const [y,r]=profile[Math.round(v*9)];
      const a=u*6.283185,fold=(.5+.5*Math.cos(8*a))**2;
      const gather=Math.max(0,Math.sin((v-.342)*4.667));
      const w=r-.014*fold*gather;
      return [Math.sin(a+.857*v)*w,y-.016*gather*fold,Math.cos(a+.857*v)*w];
    },m.coarse?16:40,9,(u,v)=>{
      const c=profile[Math.round(v*9)][2];
      return v>.39&&Math.cos(50.2655*u)>.937?shade(c,.867):c;
    });
  }),1,.283,-.238);
}

export function pincer(m,p,s,d,y) {
  const positive=d===1;
  const asset=s.twin&&positive?2:1;
  const broken=asset===2?p.spent:p.maim;
  const c=s.cap?0xf2a11d:s.kelp&&positive?0x297857:s.queen?cobalt:p.c;
  // Stagger near/far claw impacts. A disabled side draws back without
  // reducing the reach of the unaffected pincer.
  const hit=Math.max(0,1-Math.abs(p.swing-(positive?.606:.487))*4.589);
  const tidal=p.form?.lair&&tidePosture[p.key];
  const [span,raise,across,pitch,roll,aperture,scale,bend]=tidal||cast[p.key];
  const low=s.hot&&!positive,small=s.coral&&!positive;
  const reach=(broken?.297:1)*(positive&&s.hot?.017:hit);
  const ready=1-reach;
  const lift=.043*d*p.beat*(s.admiral?.448:1);
  const extension=positive&&s.admiral?.077:0;
  const x=((low?(tidal?.506:.401):span)-reach*.171-.039*p.prep)*d;
  const guard=low?(tidal?.076:-.063):small?.023:raise;
  const h=y+guard*ready+lift+.144*p.prep+.016*reach-(broken?.057:0);
  const z=(low?(tidal?.303:.483):across)+.337*reach-.087*p.prep+extension;
  const elbow=[bend*d,h-.137,.061+.179*reach];
  const tone=s.queen?glaze:s.mud?shade(c,.717):c;
  const inner=shade(tone,.618),shoulder=[d*.264,y-.061,.075];
  const [u,v,w]=elbow;
  // A deliberate bend separates the merus from the carpus. The joint
  // stays on the shoulder during locomotion and follows the fist in a hit.
  m.sweep([[...shoulder,.084,inner],[(shoulder[0]+u)*.5,(shoulder[1]+v)*.5,.049,.099,tone],
    [u,v,w,.062,inner]],9,true);
  m.sweep([[u,v,w,.056,inner],[u,v+.029,w+.034,.081,tone],
    [x*.79+.21*u,h-.034,z-.012,.081,c],[x,h,z,.047,inner]],9,true);
  softened(m,...elbow,s.pearls?teal:s.cap||s.coral?gold:tone);
  const ratio=(low?1.29:small?.847:scale)*(broken?.818:1);
  m.group(x,h,z,-d*(.174+.112*reach),()=>{
    const draw=chip=>{
      if(s.admiral){cannon(m,chip,reach);return;}
      if(tidal&&!(s.hot&&positive)){
        const open=aperture*(.036+.964*ready)+.026*p.beat*d;
        return intertidalClip(m,p,s,d,c,chip,open);
      }
      sculpture(m,p.key+'/pincer/'+c+'/'+d+'/'+chip,q=>grip(q,s,d,s.shear?0xfa9838:c,chip));
      const snap=chip?.146:s.pearls?.314:aperture*(.074+.926*ready)+.043*p.beat*d;
      const hooked=!s.shear&&!s.queen&&!s.mud;
      m.group(-d*.046,hooked?.049:.041,hooked?.045:.036,0,()=>{
        const edge=s.kelp?gleam:s.shear?0xfa9838:shade(c,1.294);
        finger(m,d,s.shear?0xff4c7c:c,edge,chip);
        if(s.shear&&!chip)for(let i=0;i<3;i++)bead(m,.017*d,.119-i*.031,.016,.022,cream);
      },1,0,d*(snap+.179*p.prep));
      if(!chip&&s.shear){
        m.sweep([[.079*d,.053,.083,.037,0x9938ca],[.091*d,.116,.088,.038,0xed356c],
          [.051*d,.198,.08,.029,0xff9819],[.017*d,.241,.069,.004,gold]],6);
      }
      if(s.hot&&positive&&!chip)bread(m);
    };
    if(s.twin||d<0)joint(m,p,asset,0,.081,0,.163,draw);
    else draw(broken);
  },ratio,(low?(tidal?.438:.681):pitch)*ready+1.362*reach-p.prep*.289,
    d*((low?(tidal?.496:1.24):roll)*ready+.181*reach)+.096*p.beat);
}
