import {scallops} from '../forms/tidepool.js';
import {sheet,piping} from '../../preview-3d/modelling.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {vaneTip} from './vanes.js';
import {shade,gold,pearl,dark,sides} from './shapes.js';

const tau=Math.PI*2;

// Each valve grows out of one hinge. Corrugations become deeper towards
// the lip, with continuous nacre and a rolled mantle just inside the edge.
export function valve(m,d,p){
  const {stage,habitat}=p.form||{};
  const mature=stage==='elder',ancient=stage==='ancient',fan=mature&&habitat;
  const grooves=fan?9:ancient?8:mature?6:habitat?8:7;
  const point=(u,v,inside=false)=>{
    const a=(u-.5)*(fan?2.771:mature?2.243:2.456);
    const flute=.5+.5*Math.cos((u*grooves+.5)*tau);
    const wave=.039*flute;
    const len=(.829-(fan?.13:.209)*Math.abs(u-.5)*2+(fan?.107:.057)*flute)*v;
    const x=Math.sin(a)*(.064+len*(fan?.947:ancient&&!habitat?.778:.831));
    const z=.017+Math.cos(a)*len;
    const arch=Math.sin(v*Math.PI)*(.107-.051*Math.pow(Math.sin(a),2));
    const y=d*(arch+(wave-.001)*v-.029-.031*Math.cos(a*1.622));
    return [x,y-(inside?.049:0)*d,z];
  };
  const n=(m.coarse?4:6)*grooves;
  const glint=d<0?0x70d4df:0x699de2;
  const paint=(u,v)=>v>.978?pearl:v>.914?0x7774ab:v>.891?0xffdbb8:
    v>.86?0x6767a1:v>.769?0xd0b9b7:v>.717?0x4e528e:0x886da0;
  surface(m,finish.horn,()=>{
    sheet(m,point,n,m.coarse?6:17,(u,v)=>shade(paint(u,v),.967-.177*Math.cos(grooves*tau*u)),d>0);
    sheet(m,(u,v)=>point(u,v,true),n,m.coarse?6:12,(u,v)=>v>.96?pearl:v>.883?0xa4caf1:v>.77?0x32acbe:
      v>.41?shade(glint,.904-.199*Math.cos(grooves*tau*u)):0x285481,d<0);
    sheet(m,(u,v)=>{const [x,y,z]=point(u,1);return [x,y-.049*d*v,z]},n,1,pearl,d>0);
    for(const side of [0,1]){
      sheet(m,(u,v)=>{const [x,y,z]=point(side,u);return [x,y-.049*d*v,z]},10,1,0x937fa1);
    }
    if(!m.coarse)for(let i=0;i<grooves;i++){
      const u=(i+.5)/grooves;
      piping(m,v=>point(u,.166+.791*v),9,v=>.004+.007*v,0xffcda2,5);
      piping(m,v=>point(u,.21+.646*v,true),9,v=>.003+.006*v,0x75f6e6,5);
    }
  });
  scallops(m,p,d,point,grooves);
  piping(m,u=>point(u,.896,true),n,.022,0x5fc6c9,7);
  piping(m,u=>point(u,1,true),n,.011,pearl,7);
  // Raised cushion over the adductor. It carries both eyes as one mass.
  m.lathe([[-.112,.017,.012,0x103a78,.394],[-.071,.217,.19,0x2365b4,.389],
    [-.023,.304,.257,0x37abbf,.372],[.016,.317,.252,0x5087b8,.373],
    [.054,.196,.156,0x334c8a,.393],[.069,.003,.004,0x5e5899,.388]],14,true);
}

// A tapered whorl, from the large opening beside the shoulder up to the
// tip of the spire. Use the very same spiral for the cream growth line.
export function conch(m,p){
  const {stage,habitat}=p.form||{};
  const mature=stage==='elder',spire=stage==='ancient',knob=spire&&habitat;
  const turns=(knob?4.847:spire?3.996:mature?2.479:2.89)+.19*(p.form?.reach??1);
  const rise=knob?.766:spire?.554:mature&&habitat?.594:.411;
  const lean=knob?.226:spire?-.371:mature?habitat?-.046:.187:habitat?-.279:-.177;
  const along=(t,angle)=>{
    const a=t*tau*turns+.421,b=(1-t)**1.377;
    const r=.198*b+.033*t;
    const w=.19*b+.02*Math.sin(t*Math.PI);
    const rib=.014*Math.cos(87*t)*b;
    const z=-.198-.084*t;
    const x=lean*t;
    return [x+(w+(r+rib)*Math.cos(angle))*Math.sin(a),
      .072+rise*t+r*Math.sin(angle),
      z+(w+(r+rib)*Math.cos(angle))*Math.cos(a)];
  };
  const n=m.coarse?41:94;
  sheet(m,(u,v)=>along(u,tau*v),n,m.coarse?7:14,(u,v)=>{
    const c=v<.13?0xffdf9e:v<.35?0xd18146:v<.49?0x853522:v>.916?0xefad63:0xa14923;
    return shade(c,1+.169*Math.cos(87*u));
  });
  for(const a of [.166,.746])piping(m,t=>along(t,a),n,t=>.019*(1-t)+.004,a<.5?0x904225:0xffd683,6);
  m.ellipsoid(lean,.072+rise,-.282,.039,.041,.041,0xffdc88,8,5);
  if(mature||spire)for(let i=0;i<(knob?9:mature?5:7);i++){
    const u=.065+.8*i/(knob?9:mature?5:7),a=u*tau*turns+.421;
    const [x,y,z]=along(u,.28);
    const dx=Math.sin(a),dz=Math.cos(a),r=.053*(1-u*.55);
    m.sweep([[x-.033*dx,y-.02,z-.033*dz,r,0xa6401b],
      [x+.046*dx,y+.017,z+.046*dz,r*.767,0xe68137],
      [x+.114*dx,y+.081,z+.114*dz,.001,0xffeaa6]],6,true);
  }
  for(let i=0;i<20;i++)m.tri(along(0,i*tau/20),along(0,(i+1)*tau/20),[.067,.056,-.024],0x582c22);
  piping(m,t=>along(0,t*tau),21,.021,0xffdba3,7);
}

// Lateral spines are broad at the gill cover, narrow at the tip.
export function sideRidge(m,p,d,c,k,n,spread,low=0){
  const fan=p.form?.fan??1;
  for(let j=0;j<n;j++){
    const u=(j+.5)/n,z=.174-u*.421;
    const x=d*(.367-.07*u*u-.037*Math.cos(6*u)),y=.086+low+.041*Math.sin(3*u);
    vaneTip(m,[x*.791,y+.039,z],[x*1.09,y+.014,z-.016],
      [x+d*(.094+spread*(.611+.382*Math.sin(u*6)))*fan,y+spread*.277,z-.094-u*.094],
      [.017*d,.031,.058],j%2?c:shade(c,1.131),k,[.471*d,.791,-.16]);
  }
}

// Enamel flowers and sun rays follow the angled shell plate rather than
// sitting on separate, axis-aligned square blocks.
export function mosaic(m,c,tile,sun,wave,iron){
  const edge=tile?0x3275a5:wave?0xffe3ae:iron?0x928881:0xdc7324;
  for(let i=0;i<9;i++){
    const a=i*tau/9;
    m.group(0,0,0,a,()=>{
      if(tile) {
        m.group(0,.228,.36,0,()=>{
          m.block(0,0,0,.164,.153,.034,pearl,.014);
          for(let j=0;j<5;j++){
            const t=j*tau/5;
            m.group(0,0,.018,0,()=>m.ellipsoid(0,.037,0,.014,.026,.008,edge,6,4),1,0,t);
          }
          m.ellipsoid(0,0,.02,.017,.017,.009,gold,6,4);
        },1,-.711);
      }else if(sun) {
        vaneTip(m,[0,.331,.069],[0,.346,.21],[0,.173,.397],[.051,0,0],0xffdc33,edge,[0,.713,.704]);
      }else if(wave){
        m.curve([[-.091,.221,.331,.008,0x7beddd],[-.041,.231,.362,.018,pearl],
          [-.006,.254,.332,.021,pearl],[.041,.229,.354,.007,edge]],6);
      }else if(iron){
        m.rod(0,.121,.411,0,.224,.341,.022,dark,5);
        m.frustum(0,.152,.404,.035,.031,.039,edge,6);
        m.rod(0,.151,.365,0,.173,.423,.019,gold,7);
      }
    });
  }
  if(sun||tile)m.lathe([[.276,.129,.126,edge],[.312,.142,.137,edge],
    [.323,.133,.122,sun?0xffef83:pearl],[.348,.115,.103,sun?0xfffcac:0x3675a9],[.362,.002,.003,c]],13,true);
}
