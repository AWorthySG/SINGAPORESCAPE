// A standing corner, the original threshold, broken goods and a fresh
// timber frame tell the history of each lot even after leaving the map.
import { Mesh } from '../../preview-3d/mesh.js';
import { sides, tau, bead, loop, badge, plank, crate, shade, cream, sand, red, clay, brick, ink, steel, slate,
  stone, cedar, wood, teak, navy, gold, brass, glass, white, jade } from './masonry.js';
import { basket, cask, hull } from './trade.js';

const cinder=0x48383e, ash=0x695458, lime=0xe5d4b0;
const substantial=new Set(['hall','centre','inn','street','warehouse','smithy','market','boathouse','watchtower','feature']);
const hearths=new Set(['furnace','range','anvil','smithy']);

// Clip each triangle at the same fracture surface in local space. Cutting
// triangles (rather than dropping faces) keeps the stairs, piers, long
// columns and the original openings intact below the break.
function brokenWall(m,p,draw,w,d,h,scale,large){
  const src=new Mesh();
  src.coarse=m.coarse;
  draw(src,{...p,lod:true});
  const a=src.buffer;
  const k=p.index*1.36+p.role.length*.86;
  // Tall walls keep their rear corner. For open sheds the sill sits
  // below the counter or the original goods would be left in mid-air.
  const low={boathouse:.112,market:.327,smithy:.529,watchtower:.721,feature:.428};
  const cap=large?low[p.role]||Math.min(.884,h*.329):Math.min(.253,h*.239);
  const gaps=new Float32Array(3);
  const point=(i,j,t)=>{
    const x=a[i]+(a[j]-a[i])*t,y=a[i+1]+(a[j+1]-a[i+1])*t,z=a[i+2]+(a[j+2]-a[i+2])*t;
    const f=Math.min(1,y*scale/cap+.084*Math.sin(6*x+3*z));
    const dim=.88-.418*f;
    const col=(Math.min(255,255*dim*a[i+6]+43*f)<<16)|(Math.min(255,255*dim*a[i+7]+26*f)<<8)|(255*dim*a[i+8]+23*f);
    m.vertex(x*scale,y*scale,z*scale,a[i+3],a[i+4],a[i+5],col);
  };
  for(let i=0;i<a.length;i+=27){
    let inside=0;
    for(let j=0;j<3;j++){
      const u=i+9*j,x=a[u]*scale,z=a[u+2]*scale;
      const slant=.519+.516*x/w-.48*z/d;
      const rough=.069*Math.sin(k+7*x-2*z)+.042*Math.sin(k-2*x+7*z);
      const cut=Math.max(.121,Math.min(1.13,slant+rough));
      gaps[j]=.061+cap*cut-a[u+1]*scale;
      if(gaps[j]>=0)inside++;
    }
    if(!inside)continue;
    if(inside===3){
      for(let j=i;j<i+27;j+=9)point(j,j,0);
      continue;
    }
    const ring=[];
    for(let j=0;j<3;j++){
      const u=(j+1)%3;
      if(gaps[j]>=0)ring.push([i+9*j,i+9*j,0]);
      if((gaps[j]<0)!==(gaps[u]<0))ring.push([i+9*j,i+9*u,gaps[j]/(gaps[j]-gaps[u])]);
    }
    for(let j=2;j<ring.length;j++){
      point(...ring[0]);point(...ring[j-1]);point(...ring[j]);
    }
  }
}

// A fragment of roof, with the same edge tiles on the ground and in flight.
export function roofPiece(m,tile,frame,lod){
  m.box(0,0,0,.83,.086,.612,frame);
  for(const d of sides)m.box(.307*d,-.059,.016,.068,.106,.769,teak);
  m.box(0,.067,.254,.936,.106,.063,brass);
  if(lod){m.box(0,.079,-.022,.842,.098,.572,tile);return;}
  for(let i=-2;i<=2;i++)for(let j=0;j<3;j++){
    if(i===2&&j===0||i===-2&&j===2)continue;
    const y=.073+.014*(2-j),x=.177*i,z=.176*(j-1);
    m.box(x,y,z,.165,.054,.193,shade(tile,1.026-(i+j)%3*.124));
    m.rod(x-.065,y+.03,z-.102,x-.065,y+.019,z+.103,.023,shade(tile,1.3),5);
  }
}

function bell(m,x,y,z,r){
  m.group(x,y,z,0,()=>{
    m.lathe([[-.223,.25,.25,brass],[-.19,.291,.291,gold],[-.133,.265,.265,brass],
      [.036,.175,.175,brass],[.18,.154,.154,gold],[.232,.046,.046,gold]],10);
    loop(m,0,.24,0,.065,.073,.023,gold,7);
    bead(m,0,-.248,0,.069,teak);
  },r,.857,.86);
}
function brokenForge(m,large){
  m.frustum(0,.157,-.101,.354,.391,.318,brick,8);
  for(let i=0;i<8;i++) {
    const a=i*tau/8;
    if(i===1||i===2)continue;
    m.group(.348*Math.sin(a),.354,-.101+.348*Math.cos(a),a,()=>m.box(0,0,0,.25,.146,.129,i%3?clay:ash));
  }
  m.frustum(0,.334,-.108,.293,.28,.053,cinder,9);
  for(let i=0;i<6;i++)bead(m,Math.cos(i*2.399)*.18,.361,-.103+.171*Math.sin(i*2.399),.066,i%3?0xf6652e:0xffb132);
  if(!large)return;
  m.group(.49,.117,.319,.483,()=>{
    m.box(0,.098,0,.371,.167,.289,slate);
    m.box(0,.226,0,.246,.219,.183,steel);
    m.box(0,.392,0,.534,.116,.232,slate);
    m.rod(-.221,.397,0,-.437,.412,0,.071,steel,7);
    m.box(.202,.465,.012,.123,.113,.193,steel);
    m.rod(.205,.489,.021,.612,0,.19,.036,cedar,6);
  },1,0,-.126);
}

function scattered(m,p,large){
  const [tile,flag,frame,accent]=p.paint;
  const role=p.role;
  if(hearths.has(role)){
    brokenForge(m,large);
  } else if(role==='boathouse'||role==='feature'&&p.index===3) {
    m.group(-.052,.287,.339,.28,()=>{
      hull(m,0,0,0,.893,flag,p.lod);
      for(let i=-2;i<=2;i++){
        const r=.29-.031*Math.abs(i);
        m.rod(i*.238,.173,-r,i*.238,.523-.082*(i%2),r,.023,cedar,5);
      }
    },1,.38,.051);
    for(const x of [-.987,.889]){
      m.frustum(x,.33,.412,.093,.068,.66,teak,7);
      for(const y of [.512,.553])m.frustum(x,y,.412,.095,.095,.038,sand,7);
    }
    if(p.index===3)plank(m,-.91,.281,-.523,.974,.923,-.106,.163,.173,0xf38422);
  } else if(role==='watchtower'||role==='rest'||role==='hall'||role==='centre'){
    bell(m,.118,.451,.22,large?1.358:.89);
    if(large){
      const c=role==='watchtower'?frame:stone;
      m.rod(-.561,.218,-.355,.788,.526,.567,.125,c,8);
      m.rod(.636,.487,.465,.721,.506,.516,.151,brass,8);
      m.rod(-.413,.237,-.272,-.312,.267,-.194,.142,lime,8);
      if(role!=='watchtower') {
        m.frustum(.711,.565,-.461,.172,.154,.97,lime,9);
        m.box(.711,1.053,-.461,.407,.096,.409,tile);
      }
    }
  } else if(role==='warehouse'||role==='inn'||role==='bank_booth'){
    m.group(-.146,.169,.067,.487,()=>crate(m,0,0,0,.582,role==='bank_booth'?navy:wood),.93,.064,-.24);
    if(large){
      m.group(.52,.436,.329,.768,()=>cask(m,0,-.281,0,.247,frame),1,1.257);
      if(role==='warehouse')crate(m,.617,.139,-.412,.478,flag);
      else {
        m.rod(.64,.161,-.533,.861,.918,-.402,.049,teak);
        m.group(.782,.717,-.33,.329,()=>{
          m.box(0,0,0,.712,.318,.074,tile);
          for(let i=-1;i<=1;i++)badge(m,i*.201,0,.048,.063,gold);
        },1,0,-.227);
      }
    }
  } else if(role==='market'||role==='street'||role==='surplus_tray'||role==='hawker_counter'){
    m.group(.053,.167,.082,-.418,()=>basket(m,0,0,0,.358,accent,p.lod),1,.145,.274);
    if(large){
      m.group(.436,.212,.312,.467,()=>basket(m,0,0,0,.326,jade,p.lod),1,.778,-.45);
      for(let i=0;i<7;i++)bead(m,Math.sin(i*4.896)*.48,.181+.091*(i%2),.492+.211*Math.cos(i*1.818),.091,i%2?gold:red);
      m.group(.434,.74,-.36,-.462,()=>{
        for(let i=-3;i<=3;i++)m.box(i*.143,0,0,.142,.067,.674,i%2?cream:flag);
        for(const d of sides)m.rod(.49*d,0,0,.49*d,-.54,.161,.031,frame,5);
      },1,.492,-.322);
    }
  } else if(role==='feature'){
    m.group(-.369,.503,0,.376,()=>{
      loop(m,0,0,0,.373,.373,.046,frame,10);
      for(let j=0;j<4;j++){
        const x=.372*Math.cos(j*.7854),y=.372*Math.sin(j*.7854);
        m.rod(-x,-y,0,x,y,0,.026,brass,5);
      }
      bead(m,0,0,.023,.082,gold);
    },1,-.413);
    cask(m,.362,.119,.246,.22,frame);
  } else if(role==='pottery_wheel'||role==='tea_counter'||role==='kopitiam_table'){
    const c=role==='pottery_wheel'?clay:role==='tea_counter'?jade:flag;
    m.group(-.057,.335,.044,.386,()=>{
      m.lathe([[-.25,.136,.136,c],[0,.231,.231,c],[.19,.088,.088,white],[.227,.125,.125,c],
        [.254,.131,.131,cream],[.259,.104,.104,c],[.196,.084,.084,ink]],10);
      loop(m,.207,.068,0,.1,.132,.019,gold,8);
    },1,1.244,.496);
    for(const d of sides)m.frustum(.214*d,.155,.205,.072,.094,.133,white,8);
  } else {
    for(let i=-1;i<=1;i++){
      const x=.189*i;
      if(role==='fletching_bench'){
        m.rod(-.264,.185,x,.248,.279,.148+x,.019,wood,5);
        m.rod(.149,.274,x+.124,.259,.292,x+.148,.044,flag,5);
      } else if(role==='paper_press'){
        m.group(x,.157+.034*i,.025,i*.155,()=>m.box(0,0,0,.376,.084,.473,i?cream:flag));
      } else {
        m.frustum(x,.221,.032,.075,.075,.249,i?flag:accent,8);
        for(const y of [.107,.339])m.frustum(x,y,.032,.088,.088,.026,brass,8);
      }
    }
  }
}

// Interleaved headers and stretchers form a broken corner behind
// the remaining counter. Open-sided lots have mortised posts instead.
function remnant(m,p,a,b){
  const [tile,flag,frame]=p.paint;
  const dock=p.role==='boathouse';
  if(dock||p.role==='market'||p.role==='watchtower'||p.role==='feature'||p.village&&p.index!==2){
    for(const side of sides){
      const x=a*.76*side,z=-b*.844,y=side>0?1.293:.832;
      m.box(x,y*.46,z,.148,y,.148,frame);
      for(let i=0;i<3;i++){
        const u=x+(i-1)*.048;
        plank(m,u,y*.89,z,u+.034,y*(i===1?.997:1.064),z+.017,.039,.074,cedar);
        if(!p.lod)m.box(x,y*.591+.044*i,z,.181,.028,.182,brass);
      }
      if(!p.lod)plank(m,x,y*.543,z,x-side*.34,y*.86,z,.07,.08,wood);
      m.box(x,.125,z,.304,.257,.305,slate);
    }
    plank(m,-a*.804,.694,-b*.858,a*.881,1.122,-b*.858,.119,.126,frame);
    if(dock){
      for(let i=-3;i<4;i++){
        const top=.621+.048*i-.126*Math.sin(4*i);
        m.box(i*.179,top*.5,-.738*b,.163,top,.067,i%2?tile:navy);
      }
    }
    return;
  }
  const col=p.role==='street'?p.index===1?brick:p.index>2?frame:sand:p.role==='smithy'?slate:tile;
  const n=p.index%3+6;
  for(let i=0;i<n;i++){
    const x=a*.873,z=-b*.807,y=.164+i*.143;
    const count=Math.floor((n-i)*.746);
    if(p.lod){
      const w=count*.321+.186;
      m.box(x-w*.5+.127,y,z,w,.138,.227,i%2?col:shade(col,.855));
      m.box(x,y,z+w*.26,.217,.139,w*.531,col);continue;
    }
    for(let j=0;j<count+1;j++){
      const k=j===0&&i%2===1;
      const u=x-.321*j+(i%2?.144:0);
      const c=(i+j)%3?col:(j%2?shade(col,.745):shade(col,1.225));
      if(!k)m.block(u,y,z,.313,.137,.189,c,.009);
      if(j<count*.56||k)m.block(x-.067,y,z+.157+.286*j-(k?.067:0),.184,.136,k?.421:.275,c,.008);
    }
    if(count>1)m.box(x-.321*count/2,y-.07,z,count*.32,.023,.165,ash);
  }
  if(!p.lod){
    const x=a*.754;
    m.rod(x,.386,-b*.136,x*.834,.94,-b*.4,.044,frame,6);
    m.box(x,.483,-b*.272,.19,.45,.179,flag);
  }
}
function rebuild(m,w,d,h,p){
  const a=w*.406,b=d*.372;
  for(const side of sides){
    for(const x of [-a,a]){
      m.rod(x,.052,side*b,x,h+.176,side*b,.043,cedar,6);
      if(p.lod)continue;
      for(const r of [.664,.938])m.frustum(x,h*r,side*b,.057,.057,.102,sand,6);
    }
    for(const n of [.662,.941])m.rod(-a-.096,h*n,side*b,a+.101,h*n,side*b,.036,wood,6);
    m.rod(side*a,.219,-b,side*a,h*.943,b,.034,cedar,5);
    m.rod(side*a,h*.958,-b,side*a,h*.958,b,.059,cedar,6);
    if(side>0)continue;
    m.rod(-a,.197,-b,a,h*.923,-b,.036,cedar,6);
    m.rod(a,.194,-b,-a,h*.92,-b,.036,cedar,6);
    m.box(0,h*.704,-b+.049,w*.879,.058,.323,sand);
  }
  for(const side of sides){
    const x=a*.493+side*.129;
    m.rod(x,.026,b+.274,x,h*.77,b,.022,teak,5);
  }
  const n=Math.max(4,Math.floor(h/.163));
  for(let j=1;j<=n;j++){
    const t=j/(n+1);
    m.box(a*.493,h*.76*t,b+.274*(1-t),.326,.038,.038,sand);
  }
  for(let i=0;i<4;i++)m.box(0,h*.755+i*.083,-b+.061,.57-i*.037,.078,.168,p.paint[0]);
  const x=-a*.444;
  m.box(x,h*.844,b+.017,Math.min(.633,a*.841),h*.236,.048,p.paint[1]);
  badge(m,x,h*.848,b+.046,Math.min(.107,a*.165),gold);
}

export function wreckage(m,p,draw,w,h,d,scale,rebuilding){
  const large=substantial.has(p.role);
  const r=large?Math.min(1,w*.387):Math.min(.893,w*.691);
  const [tile,,frame]=p.paint;
  brokenWall(m,p,draw,w,d,h,scale,large);
  const a=large?w*.366:w*.321,b=large?Math.min(1.026,d*.397):.373;
  m.ellipsoid(.009,.108,-.035,a*1.065,.139*r,b*.823,ash,9,4);
  if(large)remnant(m,p,a,b);
  const n=p.lod?6:large?25:11;
  for(let j=0;j<n;j++){
    const k=p.index*2.351+j*2.399+p.role.length;
    const l=.629+.433*(j%4)/3;
    const x=a*Math.sin(k)*l,z=b*Math.cos(k)*l;
    const y=.124+.106*r*(.92-Math.sin(k*2.181)*.881);
    const c=[lime,stone,cinder,brick,tile,ash,brass,wood][j%8];
    m.group(x,y,z,k,()=>{
      if(p.lod)m.box(0,0,0,.31,.207,.293,c);
      else m.block(0,0,0,.329+.086*(j%3),.198,.207,c,.028);
    },r,.392*Math.sin(k*3),.217*j);
  }
  if(large){
    const x=Math.max(.497,.237*w);
    m.group(-x,.37,-b*.4,.597,()=>roofPiece(m,tile,frame,p.lod),r*1.21,.513,-.177);
    plank(m,-a,.239,-b*.669,.214,.734,-b*.591,.107,.112,teak);
    if(!p.lod){
      plank(m,-a*.93,.528,b*.194,-a*.51,.097,b*.909,.125,.086,frame);
      plank(m,-a,.449,-b*.193,-a*.67,.852,-b*.6,.116,.106,teak);
    }
  }
  m.group(0,large&&p.role!=='boathouse'?.159:0,large&&p.role!=='boathouse'?.167:0,0,()=>scattered(m,p,large),r);
  if(rebuilding)rebuild(m,w,d,large?1.735:1.072,p);
}
