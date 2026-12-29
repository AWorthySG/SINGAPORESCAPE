import {superstructure} from './worksYard.js';
import {sides,shade,gold,pearl} from '../creatures/shapes.js';
import {blade} from '../creatures/foliage.js';
import {crag} from '../creatures/masonry.js';
import {loop} from '../../preview-3d/models/figure.js';
import {vaneTip} from '../creatures/vanes.js';

const granite=0x665c65,loam=0x67412f,flare=0xdf9331,metal=0x515761;
function druse(m,d,h,s,tone){
  m.group(.319*d,.281,-.026,0,()=>{
    m.lathe([[0,.069,.07,shade(tone,.45)],[h*.126,.084,.091,tone],
      [.79*h,.062,.071,shade(tone,1.234)],[h,0,0,pearl]],6);
    if(!m.coarse)m.sweep([[.012,.104,.072,.001,pearl],[.02,.176,.068,.007,pearl],
      [.014,h*.78,.067,.001,pearl]],5);
  },s,-.023,-d*.716);
}

function thicket(m,p,d,c,y){
  const {rays,reach,fan,stage}=p.form;
  const wood=stage==='ancient'||stage==='primordial';
  m.group(.306*d,y,-.038,0,()=>{
    const x=d*(wood?.232:.147)*fan;
    const h=(wood?.324:.172)*reach;
    const bent=h*.663;
    m.curve([[0,-.061,0,.039,loam],[d*.037,h*.392,-.054,.033,loam],
      [x*.803,bent,-.053,.024,loam],[x,h,-.107,.013,c]],7);
    if(wood)for(const e of sides)m.curve([[d*.052,.112,-.041,.022,loam],
      [.158*d,.183,.079*e,.016,loam],[.264*d,.239,.152*e,.003,gold]],6);
    for(let i=0;i<(m.coarse?3:rays);i++)m.group(x*.868,h*.836,-.086,1.591*i+d*.571,
      ()=>blade(m,.108*fan+.024*(i%3),.051,.621,i%2?c:shade(c,1.419),.027*d,false),1,-.12-.267*(i%4));
  });
}
function outcrops(m,p,d,tone){
  const {stage,habitat,reach}=p.form;
  const young=stage==='young',feral=stage==='feral';
  if(young||feral){
    const x=d*(young?.369:.421);
    const y=young?.336:.324;
    crag(m,x,y,.063,.139,.126,.119,tone,.483*d);
    if(feral)m.sweep([[x,y-.114,0,.12,granite],[x+.14*d,y+.045,-.01,.097,granite],
      [x+.27*d,y+.083,-.127,.003,tone]],6);
  }
  if(stage==='wild'||stage==='elder'||young){
    const rise=young?.111:stage==='wild'?.386:.307;
    const dir=stage==='wild'?1:stage==='elder'?-1:d;
    if(dir===d||young){
      const x=.309*d;
      m.curve([[x,.287,-.073,.066,loam],[x+.114*d,.441,-.128,.056,loam],
        [x+.169*d,.41+rise,-.179,.027,0x4f8131]],8);
      const n=young?2:stage==='elder'?4:5;
      for(let i=0;i<n;i++)m.group(x+.169*d,.39+rise,-.18,i*6.283/n,
        ()=>blade(m,young?.102:.22,.067,.741,i%2?0x97b154:0x6f9828,.03*d,false),1,-.626+.16*i);
    }
  }
  if(stage==='elder'||stage==='primordial'){
    for(let i=0;i<3;i++){
      const x=d*(.265+.033*i);
      crag(m,x,.376+.077*i,-.139,.163-i*.018,.076,.124,shade(granite,1.422-.112*i),.469*d*i);
    }
  }
  if(stage==='dire'){
    // Exposed seam on the striking arm, and a tall split basalt crag
    // on the other shoulder. A Dusky Dire has a second, lower crag.
    if(d>0||habitat)m.group(.332*d,.32,-.026,0,()=>{
      for(let j=0;j<3;j++){
        const h=.63-.093*j;
        m.group(.059*j*d,0,-.061*j,0,()=>{
          m.lathe([[0,.064,.077,loam],[.093,.093,.103,granite],[h-.201,.081,.071,granite],
            [h-.07,.074,.042,shade(tone,1.273)],[h,0,0,tone]],6);
          m.frustum(0,h*.57,0,.09,.089,.027,tone,7);
        },1,-.149,-d*(.026+.389*j));
      }
    },d>0?1.097:.541);
  }
  if(stage==='divine'&&habitat){
    // A high cathedral geode, open at its centre.
    for(let i=0;i<4;i++){
      const x=.183+.109*i,h=.834-i*.098;
      m.group(x*d,.239,-.201,0,()=>{
        m.lathe([[-.079,.08,.101,granite],[.017,.119,.098,granite],
          [h*.56,.079,.068,shade(tone,.712)],[h*.774,.072,.079,tone],
          [h-.167,.083,.076,0xadefff],[h,0,0,pearl]],6);
      },1,-.084,-d*(.021+.105*i));
    }
    return;
  }
  if(stage==='divine'){
    for(let i=0;i<3;i++){
      const x=.176-.058*i;
      m.sweep([[x*d,.433,-.189,.079,granite],[x*d,.681,-.171,.084,tone],
        [(x+.059)*d,.911+.069*i,-.225,.001,pearl]],6,false);
    }
  }
  if(stage==='celestial'){
    for(let j=-2;j<=2;j++){
      const f=j*.451,h=.761-.043*j*j;
      m.group(.357*d,.364,-.149,0,()=>{
        m.lathe([[-.112,0,0,granite],[.022,.086,.072,granite],[h*.61,.047,.031,tone],
          [h*.793,.087,.047,shade(tone,1.193)],[h,0,0,pearl]],6);
        m.rod(0,h*.451,.039,0,h*.871,.038,.012,pearl,5);
      },habitat&&d<0?.641:1,-.187-.091*j,-d*(.854+f));
    }
    return;
  }
  if(stage==='mythic'||stage==='divine'){
    const n=stage==='mythic'?3:5;
    for(let i=0;i<n;i++){
      const x=.167+.037*i;
      m.group(x*d,.226,-.168,0,()=>{
        m.lathe([[-.138,0,0,granite],[-.064,.071,.081,granite],[.319,.076,.069,tone],
          [.483,.049,.051,shade(tone,1.253)],[.562,0,0,pearl]],6);
      },(stage==='mythic'&&habitat?.541+.23*i:.868+.17*i),-.377,-d*(.167+.153*i));
    }
  }
  if(!habitat)return;
  // Each hillside has its own outcrop type. Fan-folded shale, chalk
  // stacks or a rust-coloured arch. Keep the approach to both fists clear.
  if(habitat==='pale'){
    for(let i=0;i<3;i++){
      const x=d*(.346+.069*i);
      crag(m,x,.29+i*.076,-.133,.113,.144,.142,shade(tone,1.317),.281*i);
      crag(m,x,.427+i*.076,-.126,.092,.057,.108,0xe9d9be,-.211*d);
    }
  }else if(habitat==='russet'){
    m.curve([[d*.274,.254,-.137,.081,tone],[d*.407,.535,-.271,.092,granite],
      [d*.207,.839,-.286,.071,0xcb7837],[0,.883,-.268,.079,tone]],6);
  }else if(stage==='elder'||stage==='wild'){
    for(let i=0;i<3;i++){
      const x=(.314+.079*i)*d,h=.211+.071*i;
      crag(m,x,h,.055-.09*i,.139,.126,.102,shade(tone,1.144),i*.771*d);
    }
    if(d===(stage==='elder'?1:-1))thicket(m,p,d,0x9bbf38,.549);
  }else if(stage==='feral'){
    for(let j=0;j<3;j++)m.curve([[.279*d,.253-j*.05,-.162,.114,granite],
      [.471*d,.186-j*.052,-.133,.093,tone],[d*.609,.084-j*.081,-.061,.066,granite],
      [(.767-.041*j)*d,.04-j*.063,-.034,.003,tone]],6);
  }else{
    for(let i=0;i<(young?2:4);i++){
      const x=.421*d,y=.204-.051*i,z=-.132+i*.067;
      m.sweep([[x*.631,y,z,.069,granite],[x,y+.071,z,.086,tone],
        [x+.247*d*reach,y+.164-.068*i,z-.145,.021,0x928478]],5,false);
    }
  }
}
export function overburden(m,p){
  const {stage,rays,habitat,rank,mane,reach}=p.form||{};
  if(!stage&&!habitat)return;
  const blue=stage==='mythic'||stage==='eternal',high=stage==='celestial'||stage==='divine';
  const seam=blue?0x399dac:high?0xeaaa3b:stage==='dire'?0xcf4429:0x9b895c;
  for(const d of sides){
    outcrops(m,p,d,seam);
    if(habitat||stage==='wild'||stage==='elder'||stage==='primordial'){
      thicket(m,p,d,habitat?0x527532:0x83a32b,.361);
    }
    if(rank>2||!stage){
      const n=Math.min(m.coarse?3:6,rays);
      for(let j=0;j<n;j++){
        const x=(.297+.071*Math.cos(j*2.44))*d,h=.102+.037*(j%2);
        crag(m,x,.33-.038*j,.122-.069*j,.086,h,.099,j%2?granite:seam,.454*d*j);
        if(!m.coarse&&rank>=5)crag(m,x+.052*d,.316-.027*j,.166-.069*j,.054,.04,.062,seam,-.532*d);
      }
    }
    if(high||blue||stage==='feral'||stage==='dire'){
      druse(m,d,.315*mane,reach,seam);
      if(high||blue)m.group(.032*d,-.053,-.149,0,()=>druse(m,d,.328,1.239,seam),1,-.544);
    }
    if(stage==='divine'&&!habitat||stage==='eternal')m.group(.231*d,.203,-.146,d*.1,()=>{
      for(let j=0;j<3;j++)vaneTip(m,[0,0,0],[.174*d,.293,-.083],
        [d*(.372+j*.084),.583-.157*j,-.362],[.081,.014,.024],seam,pearl);
    });
  }
}

export function builder(m,p,c,trim){
  const {stage,rays,habitat,mane,fan}=p.form||{};
  if(!stage&&!habitat)return;
  superstructure(m,p,c,trim);
  const old=stage==='ancient',deck=p.key==='rust_golem',iron=p.key==='rebar_golem';
  for(const d of sides){
    if(p.key==='mud_golem'){
      thicket(m,p,d,0x4b8f26,.137);
      if(old||habitat)for(let j=0;j<3;j++)
        crag(m,d*(.316+.037*j),.119+.059*j,-.021-.044*j,.103,.129,.087,c,.657*j*d);
    }else if(deck||iron){
      // Bent rebar and vent stacks share the torsion of the shoulders.
      for(let j=0;j<Math.min(old?4:2,rays);j++){
        const x=(.19+.052*j)*d,h=(.302+.071*(j%3))*mane;
        if(iron){
          m.curve([[x,.073,-.124,.018,metal],[x,h-.131,-.154,.019,trim],
            [x+.082*d,h,-.262,.017,metal],[x+.169*d,h+.013,-.251,.014,c]],6);
          if(habitat)for(let i=0;i<3;i++)m.frustum(x,.16+i*.046,-.136,.027,.029,.012,flare,7);
        }else if(j<2){
          const z=-.079-.122*j;
          m.frustum(x,h*.55,z,.061,.052,h*.96,c,9);
          m.frustum(x,h,z,.071,.074,.069,trim,9);
          m.frustum(x,h+.043,z,.079,.077,.022,shade(c,1.366),9);
          m.frustum(x,h+.056,z,.058,.057,.006,0x31272c,9);
          if(old&&!habitat){
            m.curve([[x,h+.043,z,.048,metal],[x+.061*d,h+.126,z-.044,.049,trim],
              [x+.161*d,h+.159,z-.079,.047,c],[x+.193*d,h+.22,z-.104,.046,metal]],8);
            m.frustum(x+.193*d,h+.231,z-.104,.066,.067,.035,flare,9);
          }
        }
      }
      if(habitat||old)loop(m,d*.331,.144,.171,.121,.126,.019,deck?flare:c,14);
      if(iron&&(old||habitat))for(let j=0;j<(old?3:1);j++){
        m.rod(d*.196,.284+j*.104,-.15,d*.37,.272+j*.104,-.142,.019,trim,7);
      }
    }else if(p.key==='concrete_golem'){
      const h=(stage==='elder'?.432:.54)*fan;
      m.group(.304*d,.082,-.135,-d*.374,()=>{
        m.block(0,h*.5,0,.123,h,.091,shade(c,.866),.019);
        for(let j=0;j<4;j++)m.block(0,(.175+j*.205)*h,0,.14,.08,.104,
          (j+(d<0))%2===1?0xe84f13:pearl,.014);
        m.frustum(0,h,0,.064,.049,.069,metal,9);
        m.lathe([[h,0,0,flare],[h+.023,.05,.047,0xf48326],[h+.081,.037,.038,gold],[h+.104,0,0,pearl]],8,true);
      },1,-.279,-d*(old?.49:.286));
    }
  }
}
