// Back and side construction of the crowns. Heights and depths match the
// elliptical profiles in headwear.js. Every piece turns with its wearer.
import { badge, bead, brass, gold, gleam, ink, leather, pearl, sides, silver, stroke, tau } from './figure.js';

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

function lining(m,id,shade,cloth,edge) {
  // Find the actual elliptical intersection of each stitched meridian.
  const pt=(a,t,z=.004)=>[.446*Math.sin(a)*Math.sin(t),
    1.127+.43*Math.cos(t),-.189-(.26+z)*Math.cos(a)*Math.sin(t)];
  for(const d of sides) {
    const points=Array.from({length:12},(_,j)=>pt(d*(.165+.56*j/11),.04+j*.208));
    stroke(m,points,.009,shade,5);
    for(let i=1;i<9;i+=2)m.rod(...points[i],...points[i+1],.0096,edge,4);
    // Turned edge along the side of the face.
    stroke(m,[[.402*d,.857,-.229],[.427*d,1.006,-.295],[.389*d,1.147,-.287],
      [.348*d,1.303,-.239],[.266*d,1.44,-.162]],.012,cloth,5);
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
  const cycle=hat==='cycle',brim=hat==='western',green=hat==='boonie',service=hat==='officer';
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
  if(!brim&&!green&&!service)return;
  const c=brim?leather:green?0x485725:dark;
  m.lathe([[1.368,.383,.348,c],[1.38,.38,.347,brim?0xce7d35:c],
    [1.392,.369,.34,c],[1.447,.351,.317,brim?gold:edge],[1.457,.344,.311]],24,true);
  for(let i=-3;i<=3;i++){
    const a=Math.PI+i*.47;
    m.group(.361*Math.sin(a),1.411,.328*Math.cos(a),a,()=>{
      if(green) m.block(0,0,0,.039,.101,.03,cloth,.006);
      else if(brim) badge(m,0,0,.011,.031,gold);
      else if(Math.abs(i)===3) bead(m,0,0,.017,.031,gleam);
    });
  }
  if(brim) {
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
  } else if(hat==='fez'||hat==='mitre') {
    for(const d of sides){
      const c=hat==='fez'?gold:brass;
      stroke(m,[[d*.142,1.392,-.292],[d*.136,1.509,-.247],[0,1.547,-.271]],.012,c,5);
    }
    if(hat==='mitre')badge(m,0,1.464,-.304,.048,gold,6);
    else {
      stroke(m,[[0,1.696,0],[-.163,1.62,-.135],[-.243,1.551,-.189],[-.296,1.411,-.309]],.012,gold);
      m.frustum(-.295,1.356,-.303,.045,.016,.12,gold);
    }
  } else sportsCap(m,hat,shade,cloth,edge);
}
