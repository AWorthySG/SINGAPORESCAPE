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
  // The tail is tied in a single bundle. Spread locks across the comb
  // and taper the outer ones earlier so they separate in profile.
  surface(m,finish.hair,()=>{
    const count=m.coarse?2:4;
    for(let i=-count;i<=count;i++){
      const k=i/count,l=k*k,w=m.coarse?.106:.082;
      const hue=[0x9a1233,0xf72830,0xc9112d,0xec2c2d,0xdd1226][Math.abs(i)];
      const end=1.326+.123*k+.113*l+.048*Math.cos(i*2.34);
      const points=[
        [.022*k,1.712,-.066,.037,0x681332],
        [.068*k,1.823,.021-.039*l,.058,hue],
        [.082+.104*k,1.936-.091*l,-.071,w,tint(hue,1.285)],
        [.174+.134*k,1.877+.078*k-.058*l,-.274,w,lining],
        [.221+.136*k,1.699+.089*k,-.441-.021*l,w*.81,tint(hue,.791)],
        [.279+.146*k,1.499+.111*k+.046*l,-.526+.055*l,w*.641,0x971031],
        [.344+.155*k,end+.044,-.548+.046*l,w*.331,hue],
        [.419+.166*k,end,-.538+.076*l,0,0xff4c30]
      ];
      m.sweep(points,m.coarse?6:9,true);
      if(!m.coarse){
        const light=i%2===0?0xfc5958:0xff8369;
        m.sweep(points.map(([x,y,z,r],j)=>[x-.009*k,
          y+r*(j===2?.94:j===3?.707:j===4?.358:.107),
          z+r*(j<2?.947:j===2?.242:j===3?-.612:-.85),
          r*.129,j<4?light:hue]),5,true);
      }
    }
  });
  socket(m,1.416,.081,edge,lining);
  badge(m,0,1.418,.41,.043,gleam);
}
function wing(m,d,plate){
  // Overlapping white-enamel vanes. The spines, scalloped tips and
  // gilded reverse also give the helmet a readable rear silhouette.
  for(let j=3;j>=0;j--){
    const point=(t,v,o=0)=>{
      const w=4*t*(1-t),h=(2*v-1)*w;
      const span=.263+.042*j;
      return [d*(.352+span*t+.043*w-.064*h),
        1.264-.019*j+(.614-.163*j)*t-.097*w+.053*h,
        .16-(.305+.022*j)*t-.021*j+o+.034*Math.sin(Math.PI*v)*w];
    };
    const n=m.coarse?6:11;
    sheet(m,point,n,4,(u,v)=>tint(pearl,.686+.243*v+.218*u+.13*Math.sin(3.1416*v)),d<0);
    sheet(m,(u,v)=>point(u,v,-.025),n,2,(u,v)=>tint(plate,.744+.28*u+.096*v),d>0);
    for(const k of [0,1])piping(m,t=>point(t,k,-.011),n,t=>.016-.01*t*t,gold,5);
    if(!m.coarse)piping(m,t=>point(t,.5,.004),n,t=>.012*(1-t)+.001,gleam,4);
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
