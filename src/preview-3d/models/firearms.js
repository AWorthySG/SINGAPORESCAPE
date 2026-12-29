// Authored in grip space. The camera can come right up to the cheekpiece,
// while the old shot origins and the wrist pivots stay fixed.
import {piping,sheet,tint} from '../modelling.js';
import {finish,piece,surface} from '../surfaces.js';
import {ink,brass,leather,steel,pearl,sides,tau,rigid,stroke} from './figure.js';
import {crest,inlay,ironwork} from './etching.js';
const blue=0x1d2c42,nut=0x953f28;
const service={...ironwork,c:0x516339,edge:0x81965a,gem:0xe4c348,shine:0x72805a};
const wood={...ironwork,c:0x415775,edge:0xeaa040,gem:0x57c8cb};
function rim(m,y,z,h,r,c,n=12){
  m.rod(0,y,z,0,y,z+h,r,c,m.coarse?n:Math.max(16,n));
}
// Model the dark inside and rolled lip. The outer face stays on the
// projectile socket for both the short and long weapons.
function crown(m,y,z,r,p){
  const metal=p.kind==='forge'?0x384353:p.shadow;
  m.group(0,y,z,0,()=>m.lathe([[-r*.49,r*.975,r*.975,blue],
    [-r*.241,r*1.041,r*1.041,metal],[-r*.082,r*1.037,r*1.037,metal],
    [0,r*.946,r*.946,p.shine],[0,r*.742,r*.742,0x698196],
    [-r*.117,r*.659,r*.659,0x182336],[-r*.447,r*.653,r*.653,0x130f1b],
    [-r*.45,0,0]],16,false),1,Math.PI*.5);
  surface(m,finish.matte,()=>rim(m,y,z-r*.282,.002,r*.661,0x0d0e18));
}
function glass(m,y,z,r,back=false){
  m.group(0,y,z,back?Math.PI:0,()=>{
    surface(m,finish.crystal,()=>{
      const lens=(a,t)=>{
        const w=t*r;
        return [w*Math.sin(a),w*Math.cos(a),r*.274*(1-t*t)];
      };
      sheet(m,(u,v)=>lens(tau*u,v),24,8,(u,v)=>{
        const h=v*Math.cos(u*tau),c=h<-.56?0x169cad:h<-.26?0x26628b:
          h<-.04?0x273d62:h<.249?0x418db1:0x88d0d7;
        return tint(c,1.079-.667*v*v*v);
      });
      // A curved, broken reflection on the convex objective.
      sheet(m,(u,v)=>{
        const [x,h,d]=lens((u-.59)*1.867,.691+.194*Math.sin(u*Math.PI)*v);
        return [x,h,d+.001];
      },10,3,(_u,v)=>v>.67?0x85d5ec:0xe6ffff);
      m.ellipsoid(-.353*r,.274*r,.231*r,.091*r,.092*r,.056*r,pearl,9,5);
    });
  });
}
function cheek(m,side,x,y,z,draw,scale=1){
  m.group(x*side,y,z,side*Math.PI/2,draw,scale);
}
function vent(m,y,z,h,r,p,count=3){
  rim(m,y,z,h-r*.46,r,blue,15);
  for(const d of sides)for(let i=0;i<count;i++){
    m.box(d*r*.962,y-.002,z+h*(i+.5)/count,.009,r*.568,h*.414/count,ink);
  }
  rim(m,y,z,.021,r*1.044,p.edge);
  rim(m,y,z+h-r*.55,.006,r*1.014,p.shine);
  crown(m,y,z+h,r,p);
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
    m.block(0,.174,.138,.086,.032,.264,blue,.01);
    m.block(0,.101,.225,.113,.157,.059,p.c,.016);
    // Rib, front sight, ejector housing and the stepped muzzle.
    rim(m,.113,.221,.241,.049,p.c);
    for(let k=0;k<3;k++)rim(m,.113,.256+.013*k,.006,.05,blue);
    for(const d of sides)cheek(m,d,.054,.099,.009,()=>{
      m.ellipsoid(0,0,.006,.023,.023,.007,blue,10,5);
      m.rod(-.012,-.006,.013,.012,.006,.013,.003,p.shine,5);
    });
    m.block(0,.16,.361,.057,.039,.261,p.c,.011);
    m.block(0,.18,.355,.031,.01,.211,p.shine,.004);
    m.box(0,.201,.461,.023,.046,.043,p.shadow);
    m.box(0,.21,.451,.024,.026,.024,p.gem);
    m.block(0,.187,.029,.04,.054,.035,p.shadow,.007);
    rim(m,.048,.239,.159,.024,p.shadow,9);
    rim(m,.048,.366,.037,.028,p.edge,9);
    rim(m,.113,.438,.049,.059,p.edge);
    rim(m,.113,.441,.015,.061,p.shine);
    crown(m,bore.height,bore.length,.059,p);
    for(const d of sides){
      m.box(.048*d,.132,.341,.009,.019,.198,p.rank>1?p.edge:p.shadow);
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
    rim(m,0,-.083,.155,.078,blue);
    rim(m,0,-.078,.009,.081,p.edge);
    rim(m,0,.051,.014,.081,p.edge);
    for(let i=0;i<6;i++)m.group(0,0,0,0,()=>{
      rim(m,.066,-.066,.111,.021,p.c,10);
      rim(m,.083,-.05,.072,.006,p.shine,5);
      rim(m,.078,.019,.027,.01,p.edge,6);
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
  rim(m,.205,.03,.091,.087,blue,15);
  for(let i=0;i<14;i++){
    const a=i*tau/14,x=.087*Math.cos(a),y=.205+.087*Math.sin(a);
    m.rod(x,y,.039,x,y,.081,.0055,0x445369,5);
  }
  rim(m,.205,.022,.013,.068,0x1a5d74,13);
  rim(m,.205,.089,.016,.089,p.edge);
  m.group(0,.205,0,0,()=>m.lathe([
    [.397,.061,.061,blue],[.438,.064,.064,blue],[.454,.073,.073,p.shine],
    [.49,.092,.092,p.c],[.517,.1,.1,p.c],[.52,.104,.104,p.edge],
    [.532,.104,.104,p.c],[.535,.107,.107,p.shine],[.545,.106,.106,p.edge],
    [.552,.104,.104,blue],[.59,.105,.105,0x27313e],[.601,.099,.099,0x445369],
    [.602,.089,.089,blue],[.589,.082,.082,0x122232],[.564,.081,.081,ink],
    [.564,0,0,ink]],22,true),1,Math.PI*.5);
  glass(m,.205,.568,.083);
  glass(m,.205,.022,.064,true);
  for(let j=0;j<3;j++)rim(m,.205,.132+.016*j,.007,.064,p.shadow);
  for(let j=0;j<10;j++){
    const a=tau*j/10;
    m.rod(.04*Math.sin(a),.27,.31+.04*Math.cos(a),.04*Math.sin(a),.299,.31+.04*Math.cos(a),.004,p.shine,5);
  }
  m.frustum(0,.279,.31,.042,.041,.058,p.c,9);
  m.frustum(0,.31,.31,.044,.045,.012,p.edge,12);
  m.frustum(0,.318,.31,.037,.035,.01,blue,12);
  m.rod(-.018,.324,.31,.018,.324,.31,.003,p.shine,5);
  m.rod(0,.325,.294,0,.325,.326,.003,p.shine,5);
  for(const d of sides)cheek(m,d,.055,.205,.311,()=>{
    rim(m,0,0,.031,.039,p.c,9);
    rim(m,0,.029,.009,.033,p.edge,9);
    inlay(m,0,0,.038,.02,p);
  });
}
function stock(m,p){
  const timber=p.rank>=3?p.shadow:leather;
  // A comb under the cheek and a softer raised ridge for the support
  // hand. Finish the walnut panels with checkering and inset screws.
  piece(m,p,finish.wood,()=>{
    m.group(0,0,0,0,()=>{
      m.lathe([[.047,.061,.086,timber,.056],[.082,.07,.094,timber,.046],
        [.129,.07,.081,timber,.039],[.167,.064,.061,timber,.021],
        [.204,.054,.052,timber,.003],[.243,.051,.043,timber,-.001],
        [.351,.055,.051,timber,-.007]],16,true,true);
      m.lathe([[.46,.057,.039,timber,.061],[.524,.067,.05,timber,.057],
        [.576,.072,.059,timber,.05],[.689,.072,.05,timber,.042],
        [.738,.064,.047,timber,.034],[.763,.059,.039,timber,.032],
        [.781,.047,.035,p.shadow,.021]],14,true,true);
    },1,Math.PI/2);
    m.curve([[0,-.019,.226,.047,timber],[0,-.084,.201,.053],
      [0,-.139,.174,.047],[0,-.186,.158,.05]],11);
    for(const d of sides)cheek(m,d,.07,-.047,.625,()=>{
      m.ellipsoid(0,0,.001,.091,.034,.009,tint(timber,1.164),14,7);
      for(let j=-3;j<=3;j++){
        const x=j*.019,r=.025-.0013*j*j;
        for(const k of sides)m.rod(x-.009*k,-r,.008,x+.009*k,r,.008,.0029,tint(timber,.581),4);
      }
    });
  });
  for(let j=0;j<3;j++)rim(m,0,.693+j*.023,.008,.059,j===1?p.c:p.edge,11);
  rim(m,0,.744,.036,.052,blue,14);
}
export function scopeRifle(mesh,pattern,cycle=0){
  return piece(mesh,pattern,finish.metal,()=>scopeRifleFrame(mesh,pattern,cycle));
}
function scopeRifleFrame(mesh,pattern,cycle){
  const p=pattern||wood;
  rigid(mesh,'marksman:'+p.id,m=>{
    m.block(0,-.061,.018,.136,.196,.046,blue,.013);
    m.block(0,-.064,.046,.141,.179,.018,p.edge,.006);
    stock(m,p);
    m.rod(0,-.18,.16,0,-.196,.151,.052,p.edge,9);
    m.block(0,-.006,.431,.127,.127,.502,p.c,.017);
    m.block(0,-.117,.409,.085,.153,.133,blue,.011);
    m.block(0,-.189,.409,.099,.028,.136,p.c,.007);
    trigger(m,-.045,.279,.911);
    m.block(0,.062,.392,.098,.031,.534,p.shadow,.008);
    rim(m,0,.668,.617,.037,blue,13);
    rim(m,0,.753,.049,.051,p.c,14);
    // A narrow wrap just ahead of the wood bed. Leave the tip clear
    // for the coloured bands that show the quality of the equipped kit.
    surface(m,finish.cloth,()=>{
      const at=(u,v,b=0)=>{
        const t=u*4*tau,r=.042+.0018*Math.sin(13*v)+.0012*Math.cos(4*t)+b;
        return [r*Math.sin(t),r*Math.cos(t),.821+.129*u+.038*v];
      };
      sheet(m,at,66,5,(_u,v)=>tint(0x626141,.69+.427*Math.sin(v*3.14)),true);
      piping(m,t=>at(t,.958,.001),62,.0022,0xaba371,4);
    });
    rim(m,0,.786,.034,.055,p.edge,9);
    vent(m,0,1.246,.143,.055,p);
    for(const d of sides){
      cheek(m,d,.063,-.019,.379,()=>{
        m.block(0,0,0,.241,.063,.015,blue,.006);
        m.box(0,0,.009,.183,.024,.005,p.shine);
        m.box(.076*d,0,.012,.031,.026,.006,p.edge);
      });
      for(let j=0;j<3;j++)m.box(.044*d,-.127,.371+j*.035,.008,.079,.007,p.rank>1?p.edge:0x49607a);
      for(const z of [.235,.524])cheek(m,d,.064,.013,z,()=>{
        m.ellipsoid(0,0,0,.015,.015,.006,blue,8,4);
        m.rod(-.005,-.005,.006,.005,.005,.006,.002,p.shine,4);
      });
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
    glass(m,.193,.248,.042);
    vent(m,.097,.724,.09,.046,p,2);
    for(const d of sides)cheek(m,d,.059,.079,.179,()=>{
      m.box(0,0,0,.265,.072,.009,p.c);
      for(let i=0;i<4;i++)m.box(d*(i*.042-.031),0,.007,.019,.053,.009,p.shadow);
      crest(m,-.083*d,0,.006,.033,p);
    });
  });
}
