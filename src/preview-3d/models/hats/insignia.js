// Large recognisable silhouettes first, then fittings which survive a close
// camera. Scale down the engraved detail independently on a crowded street.
import {piping,sheet,tint} from '../../modelling.js';
import {finish,surface} from '../../surfaces.js';
import {badge,bead,brass,gleam,gold,leather,pearl,sides,tau} from '../figure.js';
import {tricorn} from '../finials.js';

function socket(m,y,r,metal,gem){
  m.ellipsoid(0,y,.365,r,r,.033,metal,14,6);
  m.ellipsoid(0,y,.389,r*.78,r*.78,.019,gem,14,6);
}

function swordComb(m,edge,lining){
  // A narrow swept comb over the ridge. Only the silk tail bends down
  // behind the shell. The riveted foot follows the curve of the plate.
  const arc=(u,v,d)=>{
    const a=.84-2.293*u,r=.325+.047*v*Math.sin(u*Math.PI);
    return [d*(.03-.013*v),1.317+r*Math.cos(a),.374*Math.sin(a)];
  };
  for(const d of sides){
    sheet(m,(u,v)=>arc(u,v,d),16,4,tint(edge,.762),d<0);
    piping(m,t=>arc(t,1,d),16,.012,edge,5);
  }
  m.frustum(0,1.683,-.061,.062,.048,.075,brass,10);
  m.frustum(0,1.716,-.061,.066,.066,.02,gold,10);
  surface(m,finish.cloth,()=>{
    for(const d of [-1,0,1]){
      const r=.065+d*.009;
      m.curve([[0,1.703,-.061,.038,lining],[d*.043,1.81,-.112,r,0xf33c41],
        [.114+d*.054,1.827+.027*d,-.279,.075,lining],
        [.258+d*.063,1.718+.037*d,-.43,.066,0xae193c],
        [.353+d*.053,1.53+.084*d,-.458,.049,lining],
        [.412+d*.052,1.49+.091*d,-.442,0,0x78173a]],m.coarse?6:10);
    }
  });
  socket(m,1.416,.081,edge,lining);
  badge(m,0,1.418,.41,.043,gleam);
}
function wing(m,d,plate){
  const x=d*.328;
  for(let j=0;j<4;j++){
    const size=1-j*.143;
    const point=(u,v,o=0)=>{
      const width=.039*Math.sin(Math.PI*u)*(2*v-1);
      return [x+d*(.216*size*u+.08*Math.sin(u*2.891)-width),
        1.29-.048*j+.409*size*u*u+width,.181-.173*u-.024*j+o+.028*Math.sin(Math.PI*v)];
    };
    const n=m.coarse?7:13;
    sheet(m,point,n,5,(u,v)=>tint(pearl,.807+.19*v+.17*u),d<0);
    sheet(m,(u,v)=>point(u,v,-.023),n,3,plate,d>0);
    for(const k of [0,1])piping(m,t=>point(t,k),n,.01,gold,5);
    if(!m.coarse)piping(m,t=>point(t,.5,.004),n,t=>.008*(1-t)+.001,gleam,4);
  }
  m.group(d*.366,1.273,.191,d*1.047,()=>{
    m.ellipsoid(0,0,0,.073,.082,.038,brass);
    m.ellipsoid(0,0,.023,.062,.071,.036,gold);
    m.ellipsoid(0,0,.047,.041,.046,.026,0x2ca8dd);
  });
}

export function battleCrest(m,id,plate,edge,lining){
  if(id==='swordsman')swordComb(m,edge,lining);
  else if(id==='paladin'){
    for(const d of sides)wing(m,d,plate);
    socket(m,1.429,.099,brass,pearl);
    m.block(0,1.438,.421,.042,.19,.032,gold,.008);
    m.block(0,1.454,.423,.147,.041,.033,gold,.007);
    bead(m,0,1.453,.453,.029,0x167dcb);
    for(const d of sides)m.curve([[0,1.332,.379,.018,gold],[d*.171,1.389,.342,.024,brass],
      [d*.277,1.462,.186,.019,gold],[d*.236,1.553,.084,.003,gleam]],8);
  }else if(id==='corsair'){
    // A folded seafarer's brim around a blue steel skull and side plates.
    tricorn(m);
  }else if(id==='rogue'){
    const gem=0xfd82bd;
    for(const d of sides){
      m.curve([[0,1.313,.385,.021,edge],[d*.154,1.407,.336,.036,plate],
        [d*.293,1.515,.188,.038,edge],[d*.418,1.638,.013,.002,edge]],8);
      m.curve([[.361*d,1.238,.073,.029,lining],[.389*d,1.302,-.135,.069,0x682369],
        [.326*d,1.27,-.367,.087,lining],[.203*d,1.217,-.51,.01,plate]],9);
    }
    socket(m,1.402,.077,tint(plate,.473),lining);
    badge(m,0,1.403,.419,.083,gem,4);
  }else if(id==='brawler'){
    for(const d of sides){
      m.curve([[d*.026,1.324,.396,.027,lining],[d*.168,1.341,.362,.054,lining],
        [d*.315,1.335,.234,.054,lining],[d*.382,1.287,.105,.037,leather]],9);
      for(let j=0;j<3;j++)bead(m,d*(.082+j*.079),1.35,.427-j*j*.019,.021,edge);
    }
    for(let j=-1;j<=1;j++)piping(m,t=>{
      const a=.727-2.682*t;
      return [.079*j,1.309+.262*Math.cos(a),.372*Math.sin(a)];
    },17,.022,edge,7);
  }else if(id==='monk'){
    for(let j=-2;j<=2;j++)m.group(.071*j,1.423-.014*Math.abs(j),.345-.008*j*j,.191*j,()=>{
      m.ellipsoid(0,0,0,.043,.105-.013*Math.abs(j),.036,gold,11,6);
      m.ellipsoid(0,0,.018,.03,.084-.014*Math.abs(j),.026,0xffca70,10,5);
    },1,.299,-j*.407);
    for(let j=0;j<18;j++){
      const a=j*tau/18;
      bead(m,.396*Math.sin(a),1.301+.035*Math.cos(a),.374*Math.cos(a),.031,j?leather:0x1c947b);
    }
  }
}
