// Back and side construction of the crowns. Heights and depths match the
// elliptical profiles in headwear.js. Every piece turns with its wearer.
import { badge, bead, brass, gold, gleam, ink, leather, pearl, sides, silver, stroke, tau } from './figure.js';
import { sheet,piping,tint } from '../modelling.js';
import { finish,surface } from '../surfaces.js';

function nape(m,id,hat,shade,shell,rim) {
  const samurai=hat==='kabuto',solid=hat==='helm',horned=hat==='horns';
  const number=samurai?4:solid?3:horned?1:2;
  const bands=samurai?.105:horned?.119:.097;
  // Overlapping lames splay over the nape, tapering into the cheek pieces.
  for (let j=0;j<number;j++) {
    const y=1.286-j*bands;
    const radius=.392+j*(samurai?.029:.034);
    const point=(i,s)=>{
      const a=i*.1571, r=radius+s*.048;
      return [r*Math.sin(a),y-s*(bands+.011)+.038*(1-Math.cos(a)),-r*.916*Math.cos(a)];
    };
    const steps=[0,.154,.237,.854,1];
    const colour=[shade,samurai?0xff7341:rim,shell,shade];
    for(let i=-10;i<10;i++) for(let k=0;k<4;k++) {
      const a=steps[k],b=steps[k+1];
      m.quad(point(i,a),point(i+1,a),point(i+1,b),point(i,b),colour[k]);
    }
    for (const d of sides) for (const u of [2.37,6.53]) {
      const p=point(u*d,.49);
      if (samurai) for(const e of sides) {
        const v=u*d+e*.309;
        stroke(m,[point(v,.282),point(v,.846),point(v,.978)],.0128,e>0?0xffbf3f:0xe95b2c,5);
      } else bead(m,...p,.017,rim);
    }
  }
  const rows=[[1.32,.398,.363],[1.48,.321,.278],[1.566,.18,.177],[1.594,.019,.02]];
  for(const i of [-2,-1,0,1,2]) {
    const a=i*(samurai?.584:.749);
    if(!i&&hat==='plume')continue;
    const pts=rows.map(([y,r,z])=>[r*Math.sin(a),y,-z*Math.cos(a)]);
    stroke(m,pts,samurai?.009:i?.007:.014,samurai?brass:rim,5);
    bead(m,...pts[0],.018,rim);
  }
  if (samurai) {
    m.frustum(0,1.598,0,.078,.045,.036,gold);
    bead(m,0,1.625,0,.035,shade);
  }
  if (id==='knight'||solid) for(const d of sides) {
    m.group(.381*d,1.262,.045,1.459*d,()=>{
      m.rod(0,0,.021,0,0,.063,.071,shade,10);
      m.rod(0,0,.057,0,0,.077,.052,rim,10);
      m.rod(0,0,.069,0,0,.086,.025,shell,7);
    });
  }
}

// Continuous turned hem from one collarbone around the brow to the
// other. A shallow crease holds the piping and a second crease folds
// back towards the lining. Both follow the fabric around the temples.
export function hood(m,id,dark,cloth,edge) {
  const rogue=id==='rogue',ranger=id==='ranger',zealot=id==='zealot';
  const thread=rogue?0xffb1bc:ranger?gold:edge;
  const rise=zealot?.079:ranger?.049:rogue?.029:.006;
  const lip=(u,r,h,z)=>{
    const a=(u-.5)*4.42,s=Math.sin(a),c=Math.cos(a),l=Math.abs(s);
    const brow=Math.max(0,c);
    const pinch=1-.167*Math.max(0,-c);
    const dip=.138*brow*l;
    const flare=.006*Math.sin(4*a)*s;
    return [(r+flare)*s*pinch,1.054+h*c-dip+rise*brow**6,
      z+.047*l+.054*Math.max(0,-c)];
  };
  const ring=[
    [.306,.414,-.155],[.341,.448,.035],[.362,.457,.136],
    [.378,.465,.209],[.393,.478,.233],[.409,.498,.234],
    [.423,.511,.223],[.446,.526,.203],[.46,.535,.167],
    [.468,.542,.086],[.469,.544,-.052],[.44,.49,-.186],
    [.399,.417,-.268],[.297,.355,-.27]
  ];
  const seam=[dark,dark,dark,thread,rogue?0xd65391:ranger?0x84a335:tint(cloth,1.31),
    dark,cloth,cloth,cloth,cloth,cloth,dark,dark];
  const band=(u,t)=>{
    const j=Math.min(ring.length-2,Math.floor(t)),a=ring[j],b=ring[j+1];
    const at=k=>a[k]+(t-j)*(b[k]-a[k]);
    return lip(u,at(0),at(1),at(2));
  };
  sheet(m,(u,v)=>band(u,v*13),48,13,(u,v)=>tint(seam[Math.min(12,Math.round(v*13))],
    .974+.026*Math.cos(21*u)*Math.cos(6*v)));
  piping(m,t=>band(t,4.34),50,.009,thread,7);
  piping(m,t=>band(t,2.61),50,.006,tint(dark,.74),6);
  m.ellipsoid(0,1.127,-.189,.445,.429,.26,cloth,24,15);
  for (const d of sides){
    m.curve([[d*.26,.716,.025,.062,dark],[d*.309,.801,-.071,.116,cloth],
      [d*.319,.93,-.112,.106,cloth],[d*.334,1.143,-.109,.085,cloth],
      [d*.312,1.268,-.107,.055,dark]],10);
  }
  if(zealot)m.group(...band(.634,6.5),.385,()=>{
    m.ellipsoid(0,-.011,0,.066,.072,.041,brass,13,7);
    m.curve([[0,-.062,.012,.009,0xe6390c],[0,-.012,.031,.061,0xff600c],
      [-.014,.027,.031,.046,0xffac16],[.003,.088,.029,.019,gold],
      [.026,.126,.028,0,gleam]],10);
    m.curve([[0,-.055,.067,0,gold],[0,-.022,.079,.024,gleam],
      [-.007,.001,.081,.017,gleam],[.004,.046,.07,0,gold]],7);
  },1,-.12,-.364);
}
function lining(m,id,shade,cloth,edge) {
  // Find the actual elliptical intersection of each stitched meridian.
  const pt=(a,t,z=.004)=>[.446*Math.sin(a)*Math.sin(t),
    1.127+.43*Math.cos(t),-.189-(.26+z)*Math.cos(a)*Math.sin(t)];
  for(const d of sides) {
    const curve=(v,h)=>pt(d*(.165+.56*v),.082+v*2.232,h);
    piping(m,t=>curve(t,.003),25,.0086,shade);
    for(let i=0;i<12;i++)piping(m,t=>curve((i+.24+.54*t)/12,.009),3,.0047,edge,5);
  }
  const rogue=id==='rogue';
  const archer=id==='archer'||id==='ranger';
  m.group(0,1.115,-.449,Math.PI,()=>{
    if(archer){
      const green=id==='archer'?0xc9eb48:0x8dbc3e;
      for(const d of sides) {
        m.tri([0,-.125,0],[0,.129,-.005],[d*.09,.016,.007],d===1?green:edge);
        for(let i=0;i<2;i++)m.rod(0,-.07+.062*i,.018,.072*d,-.006+i*.053,.01,.005,shade,4);
      }
      m.rod(0,-.145,.01,0,.119,.014,.008,gleam,5);
    } else {
      badge(m,0,0,.009,.098,rogue?edge:gold,rogue?4:6);
      badge(m,0,0,.029,.034,shade);
    }
  });
}

function sportsCap(m,hat,dark,cloth,edge) {
  const cycle=hat==='cycle',brim=hat==='western',green=hat==='boonie';
  const club=hat==='cap'||cycle||hat==='marshal';
  if (club) {
    for(let i=0;i<6;i++){
      const a=(i+.5)*Math.PI/3;
      const guide=[[.36,1.426,.323],[.288,1.554,.248],[.089,1.604,.076],[0,1.612,0]];
      stroke(m,guide.map(([x,y,z])=>[x*Math.sin(a),y,z*Math.cos(a)]),.007,cycle?edge:dark,5);
    }
    if(!cycle) {
      bead(m,0,1.617,0,.033,edge);
      m.ellipsoid(0,1.368,-.333,.119,.073,.028,dark,11,5);
      m.block(0,1.339,-.357,.254,.055,.017,edge,.008);
      m.block(-.065,1.34,-.373,.061,.055,.021,brass,.005);
    } else {
      for(let i=-2;i<=2;i++)m.group(0,1.468,0,Math.PI+i*.421,()=>{
        m.ellipsoid(0,0,.304,.034,.084,.016,dark,7,4);
      },1,-.297);
      m.block(0,1.334,-.361,.241,.044,.026,pearl,.01);
      m.block(0,1.333,-.382,.124,.031,.017,0xff4733,.006);
    }
    return;
  }
  if(!brim&&!green)return;
  const c=brim?leather:green?0x485725:dark;
  if(!green)m.lathe([[1.368,.383,.348,c],[1.38,.38,.347,brim?0xce7d35:c],
    [1.392,.369,.34,c],[1.447,.351,.317,brim?gold:edge],[1.457,.344,.311]],24,true);
  for(let i=-3;i<=3;i++){
    const a=Math.PI+i*.47;
    m.group(.361*Math.sin(a),1.411,.328*Math.cos(a),a,()=>{
      if(green) m.block(0,0,0,.039,.101,.03,cloth,.006);
      else if(brim) badge(m,0,0,.011,.031,gold);
    });
  }
  if(brim) {
    if(!m.coarse)surface(m,finish.metal,()=>{
      for(const d of sides)for(const a of [.476,.905,1.289]){
        m.group(Math.sin(a)*.368*d,1.412,Math.cos(a)*.34,d*a,()=>{
          m.ellipsoid(0,0,0,.025,.029,.011,brass,10,5);
          m.ellipsoid(0,0,.006,.017,.019,.011,gold,10,5);
          bead(m,0,0,.015,.009,0x32bab1);
        },1,-.31);
      }
    });
    m.block(.325,1.411,-.149,.055,.096,.123,gold,.019);
    m.block(.344,1.411,-.158,.042,.061,.071,leather,.012);
  }
}

// Side curl and a low front, so the Pistoler has clear sightlines when
// both arms come up. A piping strip follows the outer curve of the brim.
export function stetson(m) {
  const brim=(i,k)=>{
    const a=i*tau/36, s=Math.sin(a),c=Math.cos(a);
    const [x,z,lip]=[[.321,.29,0],[.579,.512,-.021],[.586,.515,0],
      [.565,.503,.017],[.373,.336,.056]][k];
    return [s*x,1.321+lip+(k>0&&k<4?.122*Math.pow(s,6)+.013*c:0),c*z];
  };
  const c=[0x6a2f22,0x713429,0xf2b457,0xa6502d];
  for(let i=0;i<36;i++)for(let j=0;j<4;j++)
    m.quad(brim(i,j),brim(i+1,j),brim(i+1,j+1),brim(i,j+1),c[j]);
  if(!m.coarse){
    // A blocked felt crown pinched in at the front and hollowed across
    // the top. The valleys end above the headband, following its ellipse.
    const rows=[[.379,.346,1.357],[.355,.329,1.459],[.344,.303,1.541],
      [.324,.281,1.597],[.278,.248,1.624],[.196,.212,1.594],
      [.129,.174,1.519],[.036,.083,1.499],[.001,.001,1.497]];
    const crown=(u,v)=>{
      const a=u*tau,s=Math.sin(a),f=Math.cos(a);
      const j=v*(rows.length-1),i=Math.min(rows.length-2,Math.floor(j));
      const [w,l,y]=rows[i].map((x,k)=>x+(rows[i+1][k]-x)*(j-i));
      const press=.21*Math.exp(-6*(Math.abs(s)-.602)**2)*Math.max(f,0)**1.7;
      const t=Math.sin(v*Math.PI);
      return [s*w*(1-press*t),y+t*(.041*s*s-.023*f),f*l*(1-t*press)];
    };
    sheet(m,crown,36,12,(u,v)=>tint(0xbe6235,.87+.184*Math.sin(4.6*v)+.061*Math.sin(18.85*u)));
    for(const h of [1.382,1.441])piping(m,t=>[Math.sin(t*tau)*(h<1.4?.381:.36),h,
      Math.cos(t*tau)*(h<1.4?.35:.331)],36,.0064,h<1.4?0xeea65b:0xffcb76,5);
    for(let i=0;i<54;i++){
      const seam=t=>{
        const j=36*(i+t*.61)/54;
        const a=brim(j,3),b=brim(j,4);
        return a.map((c,k)=>c*.834+b[k]*.166+(k===1?.002:0));
      };
      m.rod(...seam(0),...seam(1),.0033,0xfdd187,4);
    }
    return;
  }
  // The crown is pinched lengthwise instead of rounded like a helmet.
  m.lathe([[1.359,.379,.345,0x8f4226],[1.432,.348,.322,0xa84f28],
    [1.562,.277,.278,0xc7743a],[1.598,.227,.23,0xa85327],
    [1.582,.118,.207,0x773524],[1.535,.037,.136,0x793724],[1.529,0,0]],24,true);
}

export function hatTrim(m,id,[shade,cloth,edge,hat]) {
  if(hat==='hood') lining(m,id,shade,cloth,edge);
  else if(['visor','helm','plume','horns','kabuto'].includes(hat)){
    const warm=hat==='horns'||id==='gladiator',red=hat==='kabuto'||id==='halberdier';
    nape(m,id,hat,red?0x651329:warm?0x963f22:0x314563,
      red?cloth:warm?0xe99017:0x607da6,warm?gold:red?edge:silver);
  } else if(hat==='wizard'||hat==='witch') {
    const d=hat==='wizard'?1:-1;
    m.group(0,1.366,0,0,()=>{
      for(const [x,y,z,r] of [[-.217,.143,-.224,.031],[-.065,.19,-.266,.057],[.044,.251,-.224,.032],[.213,.173,-.21,.034]]){
        m.group(x*d,y,z,Math.PI-.83*x*d,()=>badge(m,0,0,.007,r,gold,5),1,-.54);
      }
      for(const i of [-3,-2,-1,0,1,2,3]){
        const a=i*.489;
        m.group(.356*Math.sin(a),.095,-.342*Math.cos(a),Math.PI-a,()=>{
          m.block(0,0,0,.057,.046,.016,shade,.006);
          bead(m,0,0,.017,.014,i?gleam:0x5fefed);
        },1,-.52);
      }
    },1,0,-.067*d);
  } else if(hat==='fez') {
    for(const d of sides){
      const c=gold;
      stroke(m,[[d*.142,1.392,-.292],[d*.136,1.509,-.247],[0,1.547,-.271]],.012,c,5);
    }
    stroke(m,[[0,1.696,0],[-.163,1.62,-.135],[-.243,1.551,-.189],[-.296,1.411,-.309]],.012,gold);
    m.frustum(-.295,1.356,-.303,.045,.016,.12,gold);
  } else sportsCap(m,hat,shade,cloth,edge);
}
