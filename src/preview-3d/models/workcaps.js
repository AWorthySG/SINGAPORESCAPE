import {costumeFinish,finish,surface,tailoring} from '../surfaces.js';
import {piping,sheet,tint} from '../modelling.js';
import {badge,bead,brass,gold,gleam,ink,silver,pearl,sides,tau,stroke} from './figure.js';

function bill(m,c,edge,width=.357) {
  // The glossy visor has a rounded lip that curves down at the temples.
  const peak=(t,v,k=0)=>{
    const a=(t-.5)*Math.PI,run=Math.cos(a);
    const z=.242+(.063+.227*v)*run;
    return [width*Math.sin(a)*(.809+.191*Math.sin(v*2.46)),1.329+.075*run-.042*v-.014*v*v+.009*Math.sin(v*Math.PI)+k,z];
  };
  surface(m,finish.leather,()=>{
    sheet(m,peak,24,5,(u,v)=>tint(c,.817+.255*v),true);
    sheet(m,(u,v)=>peak(u,v,-.023),18,3,ink);
    sheet(m,(u,v)=>peak(u,1,-.024*(1-v)),23,3,c);
    piping(m,u=>peak(u,1,-.009),24,.011,c);
    piping(m,u=>peak(u,.864,.004),24,.005,edge,5);
  });
}
export function peakCap(m,id,shade,main,edge) {
  const bus=id==='bus_captain',transit=id==='mrt_controller',police=id==='policeman';
  const shell=police?0x192d50:bus?0x843159:main;
  const trim=police?silver:transit?gold:pearl;
  const lip=police?0x58708c:bus?0xd892aa:transit?0xfead2d:0xce651b;
  m.lathe([[1.257,.327,.303,ink,0,-.069],[1.29,.386,.353,shade,0,-.06],
    [1.369,.381,.35,lip,0,-.047],[1.394,.396,.366,shell,0,-.053],
    [1.42,.433,.391,shell,0,-.063],[1.48,.428,.379,shell,.008,-.075],
    [1.551,.348,.32,shell,.016,-.052],[1.596,.182,.19,shell,.031,-.043],[1.632,0,0]],28,true);
  bill(m,0x26314c,lip,.333);
  const seam=t=>[.433*Math.sin(t*tau),1.467+.074*Math.max(0,Math.cos(t*tau)),.384*Math.cos(t*tau)+.008];
  piping(m,seam,38,.009,police?0x304472:shade);
  for(const d of sides)for(const i of [0,1]){
    const a=d*(1.838+i*.235);
    m.group(.425*Math.sin(a),1.442,.387*Math.cos(a)+.009,a,()=>{
      m.ellipsoid(0,0,.006,.023,.019,.01,shade,10,5);
      m.ellipsoid(0,0,.014,.014,.012,.006,ink,9,5);
    });
  }
  // The cord hangs from brass buttons at the temples and curves around
  // the cap band. Leave an opening in front only for the transit badge.
  const cord=(t,lift=0)=>{
    const a=(t-.5)*2.756,u=Math.cos(a);
    return [(.408+.022*u)*Math.sin(a),1.364+.054*u-.027*u*u+lift,
      (.38+.022*u)*u];
  };
  surface(m,finish.metal,()=>{
    piping(m,cord,26,.012,trim,6);
    if(!m.coarse)piping(m,t=>cord(t,.009),24,.0037,police?gleam:gold,4);
    for(const d of sides){
      const [x,y,z]=cord(d===1?1:0);
      m.group(x,y,z,d*1.342,()=>{
        m.ellipsoid(0,0,0,.034,.034,.019,shade,12,5);
        m.ellipsoid(0,0,.013,.027,.027,.017,police?silver:gold,11,5);
        if(!m.coarse)bead(m,-.006,.009,.028,.007,gleam);
      });
    }
  });
  if(bus){
    // A front-on windscreen, split destination board and two headlamps.
    m.group(0,1.519,.394,0,()=>{
      m.block(0,0,0,.163,.145,.035,ink,.018);
      m.block(0,.002,.019,.152,.133,.022,gold,.013);
      m.block(0,.009,.034,.121,.061,.013,shade,.007);
      m.box(0,.004,.043,.009,.062,.01,gleam);
      m.block(0,.053,.038,.08,.009,.01,gleam,.004);
      for(const d of sides){
        bead(m,.049*d,-.037,.036,.014,pearl);
        m.block(.048*d,-.072,.014,.031,.026,.017,ink,.006);
      }
    },1.17,-.2);
  }else if(police) {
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
  // A felt beret hangs to the left. Rotate the crown with the slouch
  // and keep the narrow bound edge tight around the head.
  m.lathe([[1.25,.34,.309,ink,0,-.068],[1.268,.378,.347,0x243421,0,-.068],
    [1.335,.375,.336,0x405121,0,-.061],[1.36,.37,.342,0x344321,0,-.059],
    [1.414,.358,.331,0x445722,0,-.044],[1.493,.321,.296,0x526820,0,-.034],[1.527,.224,.197,0x526820],[1.545,0,0]],31,true);
  const angle=t=>t*tau;
  const brim=t=>[.379*Math.sin(angle(t)),1.272+.067*Math.max(Math.cos(angle(t)),0),.347*Math.cos(angle(t))];
  piping(m,brim,29,.009,ink);
  const dome=(t,v)=>{
    const a=angle(t),x=Math.sin(a),z=Math.cos(a);
    const s=Math.sin(Math.PI*v),lip=Math.cos(v*.5*Math.PI);
    const over=Math.max(0,-x);
    const bias=-.109*(1-lip)-.093*s;
    const r=lip*(.36+.162*s+.019*Math.sin(9*a-v)*Math.exp(-v*6));
    const y=1.319+.284*Math.sin(.5*Math.PI*v)+lip*((.069+.036*s)*x+.042*z-.097*over**3*s)+.01*Math.sin(5*a)*s;
    return [r*x+bias,y,.937*r*z];
  };
  sheet(m,dome,42,14,(t,v)=>tint(0x6d812e,.79+.327*v+.061*Math.sin(26*t+6*v)));
  piping(m,t=>dome(t,.116),37,.008,0x53672b);
  for(const d of sides){
    const a=.479+.049*d;
    const p=dome(a,.245);
    m.group(...p,a*tau,()=>{
      m.ellipsoid(0,0,.005,.026,.023,.009,0x30351e,9,4);
      m.ellipsoid(0,0,.014,.016,.014,.005,ink,9,4);
    });
  }
  m.group(.182,1.481,.326,.513,()=>{
    surface(m,finish.metal,()=>{
      m.rod(0,0,-.018,0,0,.027,.091,0x26331f,19);
      m.rod(0,0,.026,0,0,.04,.077,gold,19);
      m.rod(0,0,.039,0,0,.048,.059,0xab5a24,16);
      m.rod(0,0,.047,0,0,.052,.046,0x354726,13);
      badge(m,0,0,.053,.045,pearl,6);
      if(!m.coarse)for(let j=0;j<14;j++)
        bead(m,.069*Math.sin(tau*j/14),.069*Math.cos(tau*j/14),.039,.009,gleam);
    });
  },1,-.161,.05);
  for(const d of sides)m.curve([[0,1.301,-.339,.013,ink],
    [d*.043,1.265,-.359,.014],[d*.038,1.186+d*.022,-.376,.011]],7);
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
function ridingShell(m,dark,main,edge) {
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
  const rows=[[1.242,.338,.291,dark,0,-.069],[1.272,.393,.363,ink,0,-.076],
    [1.291,.404,.367,main,0,-.071],[1.367,.416,.371,main,0,-.062],
    [1.486,.384,.346,main,0,-.051],[1.578,.303,.293,main,0,-.01],
    [1.635,.165,.159,main],[1.646,0,0]];
  m.lathe(rows,m.coarse?24:44,true);
  // Set the intake openings into the curved shell. Their rims follow
  // the same rise over the forehead as the surrounding green panels.
  const at=(a,f,offset)=>{
    const k=Math.floor(f),lo=rows[k],hi=rows[k+1];
    const lerp=j=>(lo[j]||0)*(k+1-f)+(hi[j]||0)*(f-k);
    const front=Math.max(0,1-Math.abs(a)*2/Math.PI);
    return [(lerp(1)+offset)*Math.sin(a),lerp(0)-lerp(5)*front+offset*.5,
      (lerp(2)+offset)*Math.cos(a)];
  };
  for(let i=-2;i<=2;i++){
    const vent=(u,v,k=.005)=>{
      const t=u*tau;
      return at(i*.419+Math.sin(t)*v*.139,4.334+Math.cos(t)*v*.976,k);
    };
    surface(m,finish.matte,()=>sheet(m,vent,m.coarse?12:20,4,(u,v)=>v<.83?ink:dark));
    piping(m,t=>vent(t,1,.009),m.coarse?12:20,.007,edge,5);
  }
  for(const d of sides){
    const stripe=t=>at(d*(.424+.831*t),2.76,.004);
    piping(m,stripe,11,.018,pearl,6);
  }
}

export function bikeHelmet(m,dark,main,edge) {
  surface(m,costumeFinish.shell,()=>ridingShell(m,dark,main,edge),tailoring);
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
