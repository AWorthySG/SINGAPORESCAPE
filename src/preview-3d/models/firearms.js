// Authored in grip space. The camera can come right up to the cheekpiece,
// while the old shot origins and the wrist pivots stay fixed.
import {finish,piece} from '../surfaces.js';
import {ink,brass,leather,steel,pearl,sides,tau,rigid,stroke} from './figure.js';
import {crest,inlay,ironwork} from './etching.js';
const blue=0x1d2c42,nut=0x953f28,glaze=0x42c7dd;
const service={...ironwork,c:0x516339,edge:0x81965a,gem:0xe4c348,shine:0x72805a};
const wood={...ironwork,c:0x415775,edge:0xeaa040,gem:0x57c8cb};
function rim(m,y,z,h,r,c,n=12){
  m.rod(0,y,z,0,y,z+h,r,c,m.coarse?n:Math.max(16,n));
}
function cheek(m,side,x,y,z,draw,scale=1){
  m.group(x*side,y,z,side*Math.PI/2,draw,scale);
}
function vent(m,y,z,h,r,p,count=3){
  rim(m,y,z,h,r,p.shadow);
  for(const d of sides)for(let i=0;i<count;i++){
    m.box(d*r*.962,y-.002,z+h*(i+.5)/count,.009,r*.568,h*.414/count,ink);
  }
  rim(m,y,z,.021,r*1.044,p.edge);
  rim(m,y,z+h-.008,.008,r*1.01,p.shine);
  rim(m,y,z+h,.003,r*.752,ink);
}
function trigger(m,y,z,size){
  m.group(0,y,z,0,()=>{
    stroke(m,[[0,.013,-.085],[0,-.059,-.082],[0,-.083,-.034],[0,-.083,.046],
      [0,-.061,.084],[0,.012,.085]],.011,blue,6);
    m.curve([[0,.017,-.031,.014,brass],[0,-.025,-.018,.013],[0,-.053,.004,.007]],6);
  },size);
}
function handle(m,p) {
  m.group(0,-.065,-.037,0,()=>{
    m.lathe([[-.12,0,0,p.shadow,-.026],[-.116,.054,.073,p.edge,-.026],[-.09,.054,.074,leather,-.026],
      [.008,.05,.058,nut,.01],[.092,.047,.068,p.shadow,.023],[.124,.041,.051,p.shadow,.016],[.126,0,0]],11,true);
    for(const d of sides)cheek(m,d,.045,-.016,-.001,()=>{
      m.ellipsoid(0,0,0,.041,.078,.011,p.rank>=3?p.shadow:nut,9,5);
      for(let i=0;i<4;i++)m.box(.006*d,-.059+.014*i,.009,.054,.0045,.003,p.rank>1?p.c:leather);
      inlay(m,0,.024,.012,.027,p);
    });
  },1,.32);
}
export const bore={height:.113,length:.512,rifle:1.389};
// Index wind-up, wrist snap and barrel placement share this pose. Query
// the pose again with a level wrist to get a stationary origin for tracers.
export function triggerPose(d,fan,aim,brace,kick,stride,rest,tuck){
  return {hand:[d*(.479-.138*aim-.245*brace),
    .526+.251*aim+.065*kick+.27*brace-(rest&&fan?.049*aim:0),
    .254+.336*aim-.089*kick+.076*stride*(1-aim)+.23*brace],
    yaw:d*(.139-.201*aim+.78*brace),
    pitch:.687*(1-aim)-.376*kick-1.64*brace-.98*tuck,roll:d*(fan?.206:.066)*aim};
}
function point(fan){
  const {hand,yaw,roll}=triggerPose(-1,fan,1,0,0,0,false,0);
  const x=-bore.height*Math.sin(roll);
  return [hand[0]+Math.cos(yaw)*x+Math.sin(yaw)*bore.length,
    hand[1]+bore.height*Math.cos(roll),
    hand[2]+Math.cos(yaw)*bore.length-Math.sin(yaw)*x];
}
export const straightBore=point(false),fannedBore=point(true);

export function revolver(mesh,pattern,turn=0,cock=0){
  return piece(mesh,pattern,finish.metal,()=>revolverFrame(mesh,pattern,turn,cock));
}
function revolverFrame(mesh,pattern,turn,cock){
  const p=pattern||wood;
  rigid(mesh,'revolver:'+p.id,m=>{
    piece(m,p,finish.wood,()=>handle(m,p));
    trigger(m,.038,.105,.91);
    m.block(0,.095,.012,.105,.142,.124,p.c,.021);
    m.block(0,.027,.133,.105,.054,.241,p.shadow,.012);
    m.block(0,.174,.138,.086,.032,.264,p.c,.01);
    m.block(0,.101,.225,.113,.157,.059,p.c,.016);
    // Rib, front sight, ejector housing and the stepped muzzle.
    rim(m,.113,.221,.279,.049,p.c);
    m.block(0,.16,.361,.057,.039,.261,p.c,.011);
    m.block(0,.18,.355,.031,.01,.211,p.shine,.004);
    m.box(0,.201,.461,.023,.046,.043,p.shadow);
    m.box(0,.21,.451,.024,.026,.024,p.gem);
    m.block(0,.187,.029,.04,.054,.035,p.shadow,.007);
    rim(m,.048,.239,.159,.024,p.shadow,9);
    rim(m,.048,.366,.037,.028,p.edge,9);
    rim(m,.113,.438,.072,.059,p.edge);
    rim(m,.113,.497,.013,.063,p.shadow);
    rim(m,.113,.51,.002,.035,ink);
    for(const d of sides){
      m.box(.048*d,.132,.341,.009,.019,.198,p.rank>1?p.edge:p.shadow);
      m.ellipsoid(.052*d,.099,.009,.013,.023,.023,p.edge,7,4);
      if(p.rank>1)cheek(m,d,.054,.111,.318,()=>{
        crest(m,0,0,0,.041,p);
        for(let j=0;j<p.rank-1;j++)m.box(-d*(.064+j*.018),0,0,.007,.038,.006,p.gem);
      });
      if(p.rank>3)stroke(m,[[.042*d,.025,.24],[.047*d,.012,.347],[.037*d,.067,.441]],.008,p.edge,5);
    }
    if(p.kind==='trophy')m.sweep([[0,.195,.121,.005,p.edge],[0,.217,.218,.026],[0,.178,.332,.008]],6);
  });
  // Index one chamber per accepted shot. The lugs rotate with the drum.
  mesh.group(0,.104,.137,0,()=>rigid(mesh,'drum:'+p.id,m=>{
    rim(m,0,-.083,.155,.078,p.rank===0?brass:p.shadow);
    rim(m,0,-.078,.009,.081,p.edge);
    rim(m,0,.051,.014,.081,p.edge);
    for(let i=0;i<6;i++)m.group(0,0,0,0,()=>{
      rim(m,.061,-.065,.111,.024,p.c,8);
      rim(m,.081,-.052,.081,.008,p.shine,5);
      rim(m,.049,.071,.004,.019,ink,8);
    },1,0,i*tau/6);
  }),1,0,turn*tau/6);
  mesh.group(0,.114,-.029,0,()=>{
    stroke(mesh,[[0,0,0],[0,.052,-.028],[0,.066,-.064]],.017,p.shadow,6);
    mesh.block(0,.065,-.069,.047,.023,.037,p.edge,.007);
  },1,-.71*cock);
}
function scope(m,p) {
  for(const z of [.185,.401]) {
    m.block(0,.107,z,.071,.153,.049,p.shadow,.012);
    m.block(0,.086,z,.135,.032,.074,p.edge,.006);
    rim(m,.205,z-.022,.044,.076,p.c);
  }
  rim(m,.205,.055,.473,.061,blue,14);
  rim(m,.205,.03,.091,.087,p.shadow,12);
  rim(m,.205,.022,.013,.068,0x1a5d74,13);
  rim(m,.205,.089,.016,.089,p.edge);
  m.sweep([[0,.205,.423,.062,p.shadow],[0,.205,.517,.102,p.c],[0,.205,.583,.101]],14);
  rim(m,.205,.535,.015,.105,p.edge,14);
  rim(m,.205,.58,.011,.084,0x206687,14);
  piece(m,p,finish.crystal,()=>{
    m.ellipsoid(0,.205,.591,.079,.079,.012,0x194e69,20,7);
    m.ellipsoid(0,.205,.597,.066,.066,.011,glaze,18,7);
    m.ellipsoid(-.027,.229,.609,.017,.012,.004,pearl,10,5);
    m.ellipsoid(-.043,.212,.606,.006,.005,.003,pearl,8,4);
    m.ellipsoid(0,.205,.02,.064,.064,.009,glaze,16,6);
  });
  for(let j=0;j<3;j++)rim(m,.205,.132+.016*j,.007,.064,p.shadow);
  for(let j=0;j<10;j++){
    const a=tau*j/10;
    m.rod(.04*Math.sin(a),.27,.31+.04*Math.cos(a),.04*Math.sin(a),.299,.31+.04*Math.cos(a),.004,p.shine,5);
  }
  m.frustum(0,.279,.31,.042,.041,.058,p.c,9);
  m.frustum(0,.31,.31,.044,.045,.012,p.edge,9);
  for(const d of sides)cheek(m,d,.055,.205,.311,()=>{
    rim(m,0,0,.031,.039,p.c,9);
    rim(m,0,.029,.009,.033,p.edge,9);
    inlay(m,0,0,.038,.02,p);
  });
}
export function scopeRifle(mesh,pattern,cycle=0){
  return piece(mesh,pattern,finish.metal,()=>scopeRifleFrame(mesh,pattern,cycle));
}
function scopeRifleFrame(mesh,pattern,cycle){
  const p=pattern||wood;
  rigid(mesh,'marksman:'+p.id,m=>{
    const timber=p.rank>=3?p.shadow:leather;
    // A shaped comb and toe, with a rubber pad meeting the shoulder.
    m.block(0,-.061,.018,.136,.196,.046,blue,.013);
    m.block(0,-.064,.046,.141,.179,.018,p.edge,.006);
    piece(m,p,finish.wood,()=>m.group(0,0,0,0,()=>{
      m.lathe([[.048,.066,.09,timber,-.056],[.124,.063,.084,timber,-.043],
        [.171,.061,.063,timber,-.022],[.238,.051,.043,timber,.001],[.351,.055,.051,timber,.007]],
        12,true);
    },1,Math.PI/2));
    piece(m,p,finish.wood,()=>m.curve([[0,-.019,.226,.047,timber],
      [0,-.084,.201,.053],[0,-.139,.174,.047],[0,-.186,.158,.05]],11));
    m.rod(0,-.18,.16,0,-.196,.151,.052,p.edge,9);
    m.block(0,-.006,.431,.127,.127,.502,p.c,.017);
    piece(m,p,finish.wood,()=>m.block(0,-.062,.587,.137,.081,.345,timber,.031));
    m.block(0,-.117,.409,.085,.153,.133,p.shadow,.011);
    m.block(0,-.189,.409,.099,.028,.136,p.c,.007);
    trigger(m,-.045,.279,.911);
    m.block(0,.062,.392,.098,.031,.534,p.shadow,.008);
    rim(m,0,.668,.617,.037,p.c,11);
    rim(m,0,.683,.121,.051,p.shadow,9);
    rim(m,0,.786,.034,.055,p.edge,9);
    vent(m,0,1.246,.143,.055,p);
    for(const d of sides){
      cheek(m,d,.063,-.019,.379,()=>{
        m.block(0,0,0,.241,.063,.015,blue,.006);
        m.box(0,0,.009,.183,.024,.005,p.shine);
        m.box(.076*d,0,.012,.031,.026,.006,p.edge);
      });
      for(let j=0;j<4;j++)m.box(.068*d,-.05,.563+j*.053,.008,.055,.015,p.rank>1?p.edge:brass);
      cheek(m,d,.058,-.055,.115,()=>crest(m,0,0,0,.051,p));
      if(p.rank>=2)cheek(m,d,.065,.012,.579,()=>inlay(m,0,0,0,.04,p));
    }
    for(let i=0;i<p.rank;i++)rim(m,0,1.18-i*.066,.019,.041,i%2?p.shine:p.edge);
    if(p.rank>=3){
      m.sweep([[0,-.032,.686,.023,p.edge],[0,-.053,.917,.017],[0,-.034,1.129,.008]],6);
      if(p.kind==='trophy')m.sweep([[0,.035,.881,.005,p.edge],[0,.051,.991,.025],[0,.023,1.112,.006]],6);
    }
    scope(m,p);
  });
  const bolt=.236-.096*cycle;
  mesh.rod(-.045,.019,bolt,-.137,-.023+.061*cycle,bolt,.019,p.c,7);
  mesh.ellipsoid(-.14,-.026+.061*cycle,bolt,.031,.03,.033,blue,8,5);
}
export function serviceCarbine(mesh,pattern){
  return piece(mesh,pattern,finish.metal,()=>serviceCarbineFrame(mesh,pattern));
}
function serviceCarbineFrame(mesh,pattern){
  const p=pattern||service;
  rigid(mesh,'carbine:'+p.id,m=>{
    m.block(0,.041,-.106,.102,.119,.364,p.c,.017);
    m.block(0,.029,-.274,.109,.164,.044,blue,.009);
    m.block(0,-.001,-.081,.07,.067,.234,p.shadow,.011);
    m.block(0,.076,.179,.117,.134,.359,ink,.02);
    m.block(0,-.067,.206,.079,.184,.086,p.c,.018);
    m.block(0,-.145,.206,.082,.045,.099,p.shadow,.007);
    m.rod(0,-.092,-.028,0,.067,.013,.041,blue,8);
    trigger(m,.036,.087,.79);
    rim(m,.097,.27,.506,.036,blue);
    rim(m,.097,.334,.229,.076,p.c,10);
    for(let i=0;i<6;i++)rim(m,.097,.339+i*.039,.012,.08,i===0?p.edge:p.shadow,10);
    m.block(0,.169,.666,.029,.123,.029,steel,.009);
    m.block(0,.147,.195,.073,.041,.244,p.c,.008);
    rim(m,.193,.066,.183,.05,p.shadow);
    rim(m,.193,.217,.031,.054,p.edge);
    rim(m,.193,.248,.007,.042,glaze);
    vent(m,.097,.724,.09,.046,p,2);
    for(const d of sides)cheek(m,d,.059,.079,.179,()=>{
      m.box(0,0,0,.265,.072,.009,p.c);
      for(let i=0;i<4;i++)m.box(d*(i*.042-.031),0,.007,.019,.053,.009,p.shadow);
      crest(m,-.083*d,0,.006,.033,p);
    });
  });
}
