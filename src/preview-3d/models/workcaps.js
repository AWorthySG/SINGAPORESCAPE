import {badge,bead,brass,gold,gleam,ink,silver,pearl,sides,tau,stroke} from './figure.js';

function bill(m,c,edge,width=.357) {
  // A visor with a rolled rim and a dark underside under its peak.
  const pt=(i,j)=>{
    const a=i*Math.PI/20,depth=[.076,.291,.29,.276,.078][j],lip=[-.018,-.028,-.009,0,.022][j];
    return [width*Math.sin(a),1.361+lip-.036*Math.sin(a)**2,.248+depth*Math.cos(a)];
  };
  for(let i=-10;i<10;i++)for(let j=0;j<4;j++)
    m.quad(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),[ink,ink,edge,c][j]);
}
export function peakCap(m,id,shade,main,edge) {
  const transit=id==='mrt_controller',police=id==='policeman';
  const shell=police?0x192d50:main;
  const trim=police?silver:transit?gold:pearl;
  const lip=police?0x58708c:transit?0xfead2d:0xce651b;
  m.lathe([[1.257,.327,.303,ink,0,-.069],[1.29,.386,.353,shade,0,-.06],
    [1.369,.381,.35,lip,0,-.047],[1.394,.396,.366,shell,0,-.053],
    [1.42,.433,.391,shell,0,-.063],[1.48,.428,.379,shell,.008,-.075],
    [1.551,.348,.32,shell,.016,-.052],[1.596,.182,.19,shell,.031,-.043],[1.632,0,0]],28,true);
  bill(m,0x26314c,lip,.333);
  const visor=i=>{
    const a=i*.1112;
    return [.409*Math.sin(a),1.368+.061*Math.cos(a),.383*Math.cos(a)];
  };
  for(let i=-12;i<12;i++)m.rod(...visor(i),...visor(i+1),.011,trim,5);
  for(const d of sides)bead(m,...visor(12*d),.026,lip);
  if(police) {
    m.ellipsoid(0,1.516,.401,.057,.078,.018,silver,12,6);
    m.ellipsoid(.003,1.525,.415,.041,.054,.01,0xeff5ff,9,4);
    for(const d of sides){
      stroke(m,[[0,1.433,.389],[.071*d,1.464,.389],[.096*d,1.522,.37]],.008,silver,5);
      for(let j=0;j<4;j++){
        const a=j*.307;
        m.group(.098*d*Math.cos(a),1.534-.088*Math.sin(a),.388+.011*Math.sin(a),d*.202,()=>{
          m.ellipsoid(0,0,0,.011,.024,.009,j%2?silver:pearl,6,4);
        },1,0,.249*d-a*d);
      }
    }
  }else {
    m.ellipsoid(0,1.508,.401,.066,.063,.016,trim,12,5);
    if(transit){
      m.block(0,1.511,.42,.066,.059,.011,shade,.004);
      for(const d of sides)m.box(.014*d,1.52,.427,.018,.019,.006,gleam);
      for(const d of sides)bead(m,.018*d,1.483,.423,.008,shade);
    }else{
      m.block(0,1.508,.422,.061,.062,.012,shade,.005);
      m.block(0,1.509,.43,.028,.019,.008,pearl,.004);
    }
  }
}
export function forageCap(m) {
  m.lathe([[1.266,.347,.294,0x2f3220,0,-.078],[1.306,.373,.344,0x334221,0,-.056],
    [1.354,.366,.337,0x586324,0,-.054,-.01],[1.366,.429,.39,0x627525,0,-.063,-.046],
    [1.472,.411,.368,0x778438,0,-.042,-.066],[1.561,.326,.294,0x838f40,0,-.03,-.073],
    [1.611,.177,.166,0x788037,0,0,-.075],[1.622,0,0]],26,true);
  for(let i=0;i<23;i++){
    const a=i*tau/23;
    m.group(.412*Math.sin(a)-.064,1.441+.073*Math.cos(a),.372*Math.cos(a),a,()=>{
      const c=i%3===1?0x98782d:i%3===2?0xa5a942:0x394821;
      m.ellipsoid(0,.013,0,.042,.02,.009,c,7,4);
      m.ellipsoid(.024,-.006,-.001,.027,.016,.012,c,7,4);
    },1,0,Math.sin(i*13.488)*.82);
  }
  m.group(.181,1.473,.306,.572,()=>{
    m.rod(0,0,0,0,0,.029,.084,0x213925,13);
    m.rod(0,0,.026,0,0,.039,.068,gold,13);
    m.rod(0,0,.038,0,0,.049,.049,0x31462b,13);
    badge(m,0,0,.051,.041,pearl,6);
  });
}
export function weave(m,cone) {
  // The straw lattice adheres to the actual convex crown all the way
  // from eaves to tip, including the changing slope at the headband.
  const rows=cone?[[1.32,.557,.519],[1.36,.414,.38],[1.422,.306,.289],
    [1.485,.221,.209],[1.55,.13,.122],[1.607,.027,.024]]:
    [[1.32,.557,.519],[1.381,.392,.365],[1.428,.359,.319],
      [1.48,.33,.293],[1.55,.274,.248],[1.59,.141,.128]];
  const at=(a,j)=>{
    const [y,x,z]=rows[j];
    return [x*Math.sin(a),y+(j<3?.059*(1-j*.333)*Math.max(0,Math.cos(a)):0),z*Math.cos(a)];
  };
  for(let i=0;i<24;i++){
    const a=i*tau/24;
    for(let j=0;j<rows.length-1;j++){
      const c=(j+i)%2?0xffd576:0xbe7834;
      m.rod(...at(a+.097*j,j),...at(a+.097*(j+1),j+1),.0052,c,4);
      m.rod(...at(a-.097*j,j),...at(a-.097*(j+1),j+1),.0049,0xffd483,4);
    }
    m.rod(...at(a,0),...at(a+tau/24,0),.011,i%2?brass:0xa95c25,5);
  }
  m.frustum(0,1.581,0,cone?.084:.17,cone?.038:.043,.065,0xf4b14e,16);
}
export function bikeHelmet(m,dark,main,edge) {
  // A swept tail with a rear reflector and two ventilation channels.
  m.curve([[0,1.57,-.134,.052,dark],[0,1.531,-.256,.056,main],
    [0,1.402,-.391,.046,main],[0,1.385,-.449,.009,dark]],9);
  for(const d of sides){
    m.curve([[d*.271,1.424,.273,.018,edge],[d*.232,1.591,.122,.021,edge],
      [d*.177,1.607,-.082,.023,edge],[d*.175,1.538,-.29,.028,edge],
      [d*.117,1.407,-.417,.013,edge]],7);
    m.curve([[.33*d,1.402,-.161,.012,dark],[.25*d,1.423,-.301,.036,ink],
      [.121*d,1.413,-.391,0,ink]],7);
  }
  m.lathe([[1.242,.338,.291,dark,0,-.069],[1.272,.393,.363,ink,0,-.076],
    [1.291,.404,.367,main,0,-.071],[1.367,.416,.371,main,0,-.062],
    [1.486,.384,.346,main,0,-.051],[1.578,.303,.293,main,0,-.01],
    [1.635,.165,.159,main],[1.646,0,0]],24,true);
  for(let i=-2;i<3;i++){
    const a=i*.413;
    m.group(0,1.479,0,a,()=>{
      m.ellipsoid(0,0,.36,.057,.094,.012,dark,10,5);
      m.ellipsoid(0,.009,.368,.044,.077,.012,ink,10,5);
      stroke(m,[[-.046,-.048,.37],[0,-.084,.37],[.046,-.048,.37]],.008,edge,4);
    },1,-.315);
  }
  for(const d of sides) {
    // A Y-shaped strap meets just below the temple and runs back into
    // the collar, keeping the face clear through the scooter lean.
    for(const sign of sides){
      m.curve([[.372*d,1.326,.145*sign,.015,dark],
        [.361*d,1.137,.086*sign,.015],[.364*d,1.001,.019,.016],
        [.336*d,.86,.122,.016],[.219*d,.69,.271,.014]],7);
    }
    m.block(.367*d,.991,.02,.036,.062,.069,ink,.012);
    m.block(.381*d,.995,.02,.012,.029,.042,main,.005);
  }
}
