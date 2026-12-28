import {throat} from '../bosses/belly.js';
import {claw} from './detail.js';
import {eye,shade,smile,cheek,dark,sides,pearl,rose} from './shapes.js';
import {bead} from '../../preview-3d/models/figure.js';
import {scales,brows} from './hide.js';

function tongue(m,y,z,length) {
  const r=0xec4167;
  m.curve([[0,y,z,.019,r],[0,y+.004,z+length*.423,.016],[0,y-.047,z+length*.778,.013]],6);
  for(const d of sides)m.rod(0,y-.047,z+length*.778,.046*d,y-.063,z+length,.009,r,5);
}

// One continuous coil leads into the neck. The hood rises with the cobra,
// and the python keeps its diamond pattern along the outside of the coil.
export function serpent(m,p) {
  const {t,hit,step,key}=p;
  const cobra=key==='king_cobra',sea=key==='sea_snake';
  const c=cobra?0x767b24:sea?0x1468a7:0xeaa342;
  const k=cobra?0xffcd52:sea?0xffbf36:0xffd786;
  const belly=cobra?0xfddb80:sea?0xffef98:0xffe9ab;
  const wiggle=.085*Math.sin(t*4.5);
  const path=[];
  const count=m.coarse?19:34;
  for(let i=0;i<=count;i++){
    const f=i/count,a=f*7.22-1.385,r=.374-f*.119;
    const size=(sea?.095:.118)*Math.min(1,7.5*f);
    const x=Math.sin(a)*r,z=Math.cos(a)*r-.037;
    const y=.026+size+.047*f;
    const tip=sea&&f*16%2>=1;
    path.push([x,y,z,size,tip?k:c]);
    if(!m.coarse&&!sea&&i%2===1&&i>3){
      m.group(x,y,z,a,()=>{
        m.group(0,.057,size*.681,0,()=>{
          m.block(0,0,0,.108,.121,.038,cobra?shade(c,.807):0x985321,.018);
        },1,-.577,.79);
      });
    }
  }
  const x=wiggle+.067*step,z=.116+.498*hit,y=.808+.036*Math.sin(t*4)-.312*hit;
  const neck=[[-.164,.293,.045,.111,k],[-.173,.377,.027,.107,c],
    [-.122,.488-hit*.078,.013,.106,k],[-.057,.577-hit*.162,z*.33,.111,c],
    [x*.411,.69-hit*.241,z*.677,.108,k],[x,y,z,.117,c]];
  if(sea)m.curve(path.concat(neck),m.coarse?8:14);
  else{
    m.curve([...path,neck[0],neck[1]],12);
    throat(m,neck,belly);
  }
  m.group(x,y,z,-.131*Math.sin(t*3),()=>{
    if(cobra){
      for(const d of sides){
        m.group(d*.158,-.125,-.054,d*.198,()=>{
          m.ellipsoid(0,0,0,.166,.249,.071,shade(c,.65),12,8);
          m.ellipsoid(0,0,.019,.146,.226,.068,k,11,7);
          m.ellipsoid(-.025*d,-.021,.034,.123,.208,.06,c,9,6);
        },1,.171,-d*.229);
      }
    }
    m.ellipsoid(0,0,.062,.229,.17,.217,c,15,9);
    m.ellipsoid(0,-.076,.162,.181,.087,.148,belly,11,6);
    for (const d of sides) {
      eye(m,.131*d,.024,.229,.046,cobra||sea);
      cheek(m,d*.163,-.029,.206,.047);
      bead(m,.039*d,.003,.282,.012,shade(c,.449));
      if(cobra||sea)m.frustum(.076*d,-.117,.29,0,.023,.094,pearl,6);
    }
    smile(m,0,-.07,.313,.082,.01);
    if(sea||hit>.001)tongue(m,-.082,.302,.119+.072*hit);
  },1,hit*.147);
}

function shell(m,y){
  const o=0xd58235;
  m.lathe([[y-.063,0,0,0xffda85],[y,.397,.471,0xf9a840],[y+.06,.418,.487,0x71381d],
    [y+.21,.343,.393,0x945825],[y+.291,.153,.244],[y+.334,0,0]],17,true);
  for(let i=0;i<9;i++){
    const a=i*.7854,r=i===8?0:.276;
    m.group(Math.sin(a)*r,y+(r?.184:.29),Math.cos(a)*r*1.15,a,()=>{
      m.lathe([[-.058,.093,.117,0xffba50],[.029,.134,.162,i%2?o:0xac5826],
        [.073,.106,.122],[.091,0,0]],6,true);
    },r?1:1.31,r?.635:0);
  }
}
function paddle(m,d,j,y,z,t,hit,c,k){
  m.group(d*.212,y-.018,z,d*(j<0?.481:.15),()=>{
    m.group(0,0,0,0,()=>{
      m.lathe([[0,.074,.062,c],[.104,.083,.097,c,-.004,0,-.02*d],
        [.186,.073,.121,k,-.019,0,-.064*d],[.24,.051,.122,c,-.034,0,-.09*d],
        [.319,.034,.094,c,-.059,0,-.123*d],[.376,.022,.054,c,-.106,0,-.16*d],
        [.426,0,0,c,-.154,0,-.183*d]],13,true,true);
      if(!m.coarse)for(let a=1;a<=4;a++)for(const e of sides){
        const s=a*.076;
        m.ellipsoid(d*(.059-.2*s-.366*s*s),s,-.016*a+.032*e,.018,.032,.029,
          e>0?0x247b59:0x309366,8,4);
      }
    },1,0,-d*1.571);
  },j>0?1:.771,-.169,d*(.353*Math.sin(t*6+j)-.396*hit));
}
const tints={
  saltwater_crocodile:[0x6a9635,0xffe08d,0x477231],monitor_lizard:[0xc88a28,0xffdd88,0x986020],
  komodo_dragon:[0x997459,0xeaca99,0x71543b],water_monitor:[0x303b39,0xe4b34c,0x232936],
  sea_turtle:[0x49b36a,0xfadc76,0x277753],forest_drake:[0x299f77,0xb7e766,0x276748],
};
export function reptile(m,p) {
  const {hit,step,t,key}=p;
  const croc=key==='saltwater_crocodile',turtle=key==='sea_turtle',monitor=key==='monitor_lizard';
  const wet=key==='water_monitor',drake=key==='forest_drake';
  const [c,k,rear]=tints[key]||[p.c,p.k,shade(p.c,.716)];
  const y=(turtle?.321:.24)+.021*Math.sin(t*3)+.025*Math.abs(step);
  m.ellipsoid(0,y,0,.272,.209,.476,c,14,8);
  m.ellipsoid(0,y-.048,.121,.233,.163,.387,k,13,7);
  if (turtle) shell(m,y);
  else {
    if(!m.coarse)m.group(0,y,0,0,()=>scales(m,.272,.209,.476,c,8));
    const tail=.126*Math.sin(t*3.7)+.152*step;
    const last=monitor?[[.456+tail,.424,-.447,.061,c],[.36+tail,.548,-.442,.03],[.29+tail,.51,-.473,.005]]:
      [[.384+tail,.117,-.797,.058,wet?k:c],[.445+tail,.189,-.91,.026,c],[.427+tail,.21,-1,.003]];
    m.curve([[0,y,-.173,.18,c],[.032,y*.907,-.415,.133,wet?k:c],[.197,.161,-.597,.113,c],
      [.351+tail*.64,.183,-.618,.085],...last],9);
    if(croc||drake){
      for(let j=-3;j<3;j++){
        const rise=.028*j*j;
        m.ellipsoid(0,y+.202-rise,j*.14,.081,.097,.098,drake?0xffaa2b:rear,9,5);
        if(!m.coarse)m.ellipsoid(0,y+.251-rise,j*.14,.058,.062,.081,k,7,5);
      }
    }
    for(const d of sides)for(let j=-2;j<=2;j++){
      const a=.017*j*j;
      m.ellipsoid(d*(.221-a),y+.096-.26*a,j*.148,.041,.05,.05,monitor||wet?k:rear,8,5);
      if(wet&&!m.coarse)bead(m,d*(.271-a),y+.012,j*.124+.044,.024,k);
    }
  }
  for (const d of sides) for(const j of sides){
    const a=d*j*step,z=.228*j+.116*a;
    if(turtle){paddle(m,d,j,y,z,t,hit,c,k);continue;}
    const lift=.082*Math.max(0,a),x=.349*d;
    m.curve([[d*.152,y,.213*j,.096,c],[x*.891,y*.811+.022,z-.046,.086],
      [x,.093+lift,z,.07],[x,.079+lift,z+.05,.06]],8);
    m.ellipsoid(x,.069+lift,z+.063,.086,.064,.123,c,9,5);
    if(!m.coarse)for(let i=-1;i<2;i++){
      m.ellipsoid(x+i*.045,.045+lift,z+.137-.01*i*i,.028,.039,.059,c,8,5);
      claw(m,x+i*.045,.04+lift,z+.151-.01*i*i,.017,.088,wet?dark:k,i*.016);
    }
  }
  const z=.46+.18*hit;
  m.group(0,y+.103+.031*Math.sin(3.2*t),z,.082*Math.sin(t*2),()=>{
    m.ellipsoid(0,0,0,.203,.171,.226,c,13,8);
    if(!turtle){
      scales(m,.203,.171,.226,c,5);
      brows(m,c,k);
    }
    const length=croc?.209:.109,angry=croc||drake;
    m.ellipsoid(0,-.056,length,.158,.096,croc?.211:.147,k,12,7);
    if(croc||drake){
      m.group(0,-.012,.074,0,()=>{
        m.ellipsoid(0,.019,length*.583,.176,.079,croc?.221:.134,c,12,7);
        for(const d of sides){
          for(let i=0;i<3;i++)m.frustum(.137*d,-.057,.053+i*(croc?.074:.041),.002,.021,.093,pearl,6);
          bead(m,.059*d,.056,croc?.29:.188,.019,rear);
        }
      },1,-.386*hit);
    }else {
      smile(m,0,-.047,.254,.077,.01);
      if(!turtle&&!monitor)tongue(m,-.048,.252,.122+.113*hit+.024*Math.sin(13*t));
    }
    for(const d of sides){
      m.ellipsoid(d*.121,.081,.088,.073,.092,.066,c,9,6);
      eye(m,d*.119,.064,.166,.048,angry,turtle?0x426d6d:0xb06b23);
      if(turtle)cheek(m,d*.124,-.018,.166,.039);
      if(wet)for(let i=0;i<3;i++)bead(m,d*.19,.008,-.102+i*.055,.022,k);
    }
  },1,hit*.142);
}
