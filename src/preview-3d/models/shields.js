// Origin at the gripping hand. The strap is behind the dome and the
// escutcheon faces +Z. Keep a physical edge when the face turns away.
import {badge,bead,brass,gleam,gold,ink,leather,loop,pearl,rigid,sides,stroke,tau} from './figure.js';
import {inlay,petal} from './etching.js';
import {stitch} from './apparel.js';
import {holly,snowCrystal} from '../../world-3d/winter/figures.js';
import {sheet,piping,tint} from '../modelling.js';
import {finish,piece,surface} from '../surfaces.js';

function grip(m,p){
  surface(m,finish.leather,()=>{
    // A curved forearm strap and turned edge, left open for the hand.
    for(const d of sides){
      const strap=(u,v)=>{
        const a=(u-.5)*Math.PI;
        return [d*(.071+.069*v),.107*Math.sin(a),.121-.112*Math.cos(a)];
      };
      sheet(m,strap,12,2,(_,v)=>v===0?brass:leather);
      for(const v of [0,1])piping(m,t=>strap(t,v),10,.004,brass,5);
    }
  });
  for(const d of sides) {
    m.rod(.095*d,0,.008,.095*d,0,.146,.026,p.shadow,8);
    m.ellipsoid(.095*d,0,.108,.053,.083,.019,leather,10,5);
    for(const f of sides)bead(m,.095*d,.056*f,.093,.013,p.edge);
  }
  m.rod(-.109,0,0,.109,0,0,.023,leather,8);
  for(let i=-2;i<=2;i++)m.rod(.039*i-.006,0,0,.039*i+.006,0,0,.025,brass,8);
}
function boss(m,p,r,h){
  m.group(0,.018,h,0,()=>{
    m.lathe([[-.014,0,0,p.shadow],[-.012,r*1.17,r*1.17,p.shadow],
      [.004,r*1.15,r*1.15,p.edge],[.018,r*1.085,r*1.085,p.shine],
      [.021,r*1.047,r*1.047,p.edge],[.019,r*.969,r*.969,p.shadow],
      [.023,r*.902,r*.902,p.shadow],[.032,r*.836,r*.836,p.c],
      [.039,r*.659,r*.659,p.shadow],[.041,0,0,p.shadow]],28,true,true);
  },1,Math.PI/2);
  for(let i=0;i<8;i++){
    const a=(i+.5)*Math.PI/4;
    bead(m,r*1.047*Math.sin(a),.018+r*1.047*Math.cos(a),h+.021,.008,p.shine);
  }
  stitch(m,p,0,.018,h+.042,r*.849);
}

function plate(m,p){
  const {base,edge,rank,season,theme}=p;
  const wooden=base==='wooden_shield',granite=base==='granite_shield';
  const square=wooden||granite||base.includes('_sq_')||season==='post';
  const house=season==='gingerbread'||theme==='shophouse';
  const beast=theme==='fox'||theme==='qilin';
  const top=square?.28:house?.351:beast?.31:.292;
  // One side of each cut runs from the crown to the bottom point.
  const side=square?[[0,top],[.156,top],[.216,.265],[.243,.193],[.243,-.193],[.212,-.261],[.153,-.282],[0,-.282]]:
    house?[[0,top],[.11,.274],[.247,.18],[.222,.161],[.222,-.228],[.192,-.277],[0,-.277]]:
    beast?[[0,.245],[.133,.224],[.241,top],[.217,.125],[.274,.022],[.222,-.018],[.159,-.183],[0,-.295]]:
    [[0,top],[.113,.236],[.226,.218],[.256,.133],[.229,-.031],[.168,-.182],[.081,-.274],[0,-.334]];
  const contour=side.concat(side.slice(1,-1).reverse().map(([x,y])=>[-x,y]));
  const n=contour.length;
  const at=(i,s,h)=>{
    const [x,y]=contour[i%n];
    return [s*x,s*y,h-.058*(x*s/.26)**2];
  };
  const roll=!wooden&&!granite&&!house&&!m.coarse;
  const edgeAt=(i,t,r,h)=>{
    const a=at(i,r,h),b=at(i+1,r,h);
    return a.map((k,j)=>k+(b[j]-k)*t);
  };
  for(let i=0;i<n;i++){
    const j=i+1;
    m.tri(at(i,1,.132),at(j,1,.132),[0,0,.13],p.shadow);
    m.quad(at(i,1,.132),at(i,1,.175),at(j,1,.175),at(j,1,.132),p.shadow);
    m.quad(at(i,1,.175),at(i,.926,.192),at(j,.926,.192),at(j,1,.175),i%4?edge:gleam);
    m.quad(at(i,.926,.192),at(i,.828,.185),at(j,.828,.185),at(j,.926,.192),i%3?edge:p.shadow);
    if(roll){
      const rim=(u,v)=>edgeAt(i,u,.828-.822*v,.185+.032*v*(2-v));
      sheet(m,rim,3,4,(u,v)=>v===0?p.shadow:v===1?p.c:i<n/2?p.c:tint(p.c,1.12));
      piping(m,u=>edgeAt(i,u,.953,.19),3,.006,p.shine,5);
      piping(m,u=>edgeAt(i,u,.804,.192),3,.004,p.edge,5);
      piping(m,u=>edgeAt(i,u,.689,.201),3,.003,p.shadow,4);
    }else m.tri(at(i,.828,.185),[0,0,.209],at(j,.828,.185),i<n/2?p.c:p.shine);
    if(!house&&!(i%2))bead(m,...at(i,.902,.192),.013,granite?ink:gold);
  }
  if(wooden){
    for(let i=-2;i<=2;i++)m.block(i*.075,0,.194-.009*i*i,.069,.469,.029,i%2?p.c:p.shadow,.008);
    for(const d of sides){
      stroke(m,[[-.205,.156*d,.175],[0,.155*d,.224],[.205,.156*d,.175]],.02,brass);
      for(const f of sides)bead(m,.153*f,.155*d,.198,.017,gold);
    }
    inlay(m,0,0,.225,.061,p);
  }else if(house){
    const ice=season?pearl:p.gem;
    stroke(m,[[-.257,.165,.155],[0,.348,.213],[.257,.165,.155]],.027,ice);
    for(const d of sides){
      m.group(.122*d,.063,.188,d*.255,()=>{
        m.block(0,0,0,.082,.119,.024,ice,.006);
        m.box(0,0,.016,.059,.092,.014,p.gem===ice?pearl:p.gem);
        m.box(0,0,.025,.011,.089,.007,ice);
        m.box(0,0,.025,.066,.011,.007,ice);
      });
      for(let i=0;i<4;i++)bead(m,.185*d,-.051-i*.051,.169,.024,i%2?pearl:p.gem);
    }
    m.block(0,-.142,.211,.124,.181,.031,p.shadow,.019);
    loop(m,0,-.14,.227,.044,.073,.009,ice,10);
    bead(m,.031,-.133,.243,.016,p.edge);
    inlay(m,0,.194,.214,.061,p);
  }else if(season==='post'){
    m.block(0,.149,.206,.274,.075,.032,p.edge,.012);
    m.box(0,.149,.222,.22,.037,.021,ink);
    m.block(0,-.048,.223,.255,.159,.026,pearl,.012);
    stroke(m,[[-.12,.027,.244],[0,-.047,.244],[.12,.027,.244]],.008,p.gem);
    bead(m,0,-.046,.247,.02,p.c);
    holly(m,.083,-.173,.214,.241);
  }else{
    if(rank>=2)for(const d of sides)for(let j=0;j<(rank>=4?3:2);j++){
      const y=.086-.069*j;
      m.group(d*.136,y,.192,d*.329,()=>petal(m,0,0,0,.025,.115-.014*j,j===1?p.gem:p.edge,-d*.691));
    }
    if(granite)for(const d of sides)for(let i=0;i<5;i++)m.block(.174*d,.159-.077*i,.168,.057,.069,.048,i%2?p.c:p.shadow,.009);
    if(!square)for(const d of sides)stroke(m,[[0,-.273,.199],[d*.106,-.142,.186],[d*.137,-.062,.186]],.012,edge,6);
    boss(m,p,beast?.165:granite?.1:.124,.205);
  }
}
function round(m,p){
  const shell=p.base==='pistol_shell_buckler',tree=p.base==='treant_shield';
  const globe=p.season==='globe',snow=p.season==='snowflake';
  const large=snow||globe||tree||p.base.endsWith('aegis');
  const n=large?24:18,r=large?.279:.218;
  m.ellipsoid(0,0,.133,r,r,.064,p.edge,n,7);
  m.ellipsoid(0,0,.152,r*.918,r*.918,.072,p.c,n,7);
  loop(m,0,0,.159,r*.955,r*.955,.018,tree?leather:p.edge,n);
  if(tree){
    for(let i=0;i<13;i++)m.group(0,0,.208,0,()=>{
      petal(m,0,.098,.009,.052,.214,i%2?0x86c237:p.gem,.182);
      m.rod(0,.119,.01,0,.204,.016,.011,leather);
    },1,0,tau*i/13);
    boss(m,p,.115,.226);
  }else if(globe){
    m.ellipsoid(0,0,.207,.227,.231,.058,0x39ace5,16,7);
    for(let j=0;j<11;j++){
      const a=tau*j/11;
      bead(m,.164*Math.sin(a),.164*Math.cos(a),.259,j%2?.013:.022,pearl);
    }
    m.ellipsoid(0,-.141,.262,.146,.043,.029,pearl,9,5);
    for(let i=0;i<3;i++)m.frustum(0,-.054+.066*i,.275,.111-i*.017,.009,.122,i%2?0x106353:0x28835a,8);
    badge(m,0,.148,.29,.045,gold,5);
    m.block(0,-.233,.196,.315,.081,.163,p.c,.017);
  }else if(p.theme==='windmill'){
    for(let j=0;j<4;j++)m.group(0,0,.231,0,()=>{
      m.tri([0,0,0],[.107,.107,.011],[-.105,.179,.01],j%2?p.gem:pearl);
      m.tri([0,0,.006],[-.099,.179,.019],[-.09,.069,.036],j%2?pearl:p.gem);
    },1,0,tau*j/4);
    bead(m,0,0,.241,.043,gold);
  }else if(snow){
    for(let i=0;i<6;i++)petal(m,0,0,.209,.085,.337,p.gem,i*tau/6);
    snowCrystal(m,0,0,.228,.312,pearl);
    inlay(m,0,0,.241,.063,p);
  }else{
    const count=shell?6:large?12:8;
    for(let i=0;i<count;i++)m.group(0,0,0,0,()=>{
      if(shell){
        // Overlapping cast-off tiger pistol shrimp plates and the
        // pointed, serrated outer edge described by the armourer.
        for(let j=0;j<3;j++){
          m.ellipsoid(0,.105+j*.036,.221-j*.003,.056+j*.008,.034,.026,j===1?0xffd19d:0xe76f51,9,5);
        }
        petal(m,0,.169,.234,.048,.106,0xd14e2f,-.244);
        m.rod(-.068,.173,.21,-.001,.191,.243,.008,pearl,5);
      }else{
        if(p.rank>1||large)petal(m,0,r*.434,.222,.027,r*.38,i%2?p.shadow:p.gem,.09);
        bead(m,0,r*.83,.191,.014,i%2?gleam:p.edge);
      }
    },1,0,tau*i/count);
    if(large)boss(m,p,.137,.223);
    else{
      m.ellipsoid(0,0,.222,.083,.083,.038,p.shadow,11,5);
      inlay(m,0,0,.262,.078,p);
    }
  }
}
export function shield(m,p){
  piece(m,p,p.base==='treant_shield'?finish.wood:finish.metal,()=>shieldShell(m,p));
}
function shieldShell(m,p){
  rigid(m,'shield/'+p.id,part=>{
    grip(part,p);
    if(p.base.endsWith('buckler')||p.base.endsWith('aegis')||p.base==='treant_shield'||
      p.season==='globe'||p.season==='snowflake'||p.theme==='windmill')round(part,p);
    else plate(part,p);
  });
}
export function carryGuard(m,kit,hand,yaw,pitch=0,scale=1){
  if(!kit?.shield||!kit.guardPattern)return false;
  m.group(...hand,yaw,()=>shield(m,kit.guardPattern),scale,pitch);
  return true;
}

// The gilt border lies on the domed face. The knight has a laurel,
// the swordsman a simple key fret and the paladin a narrow sun ring.
function chasedRim(m,w,h,knight,cross){
  const at=(a,r)=>[w*r*Math.sin(a),h*r*Math.cos(a),.224-.122*r*r];
  for(const r of [.774,.799])piping(m,t=>at(t*tau,r),44,.004,r>.783?gold:brass,5);
  if(cross){
    for(let i=0;i<12;i++){
      const a=tau*i/12;
      m.curve([[...at(a-.117,.702),.002,gold],[...at(a,.622),.006,gleam],
        [...at(a+.117,.702),.002,gold]],5);
    }
  }else if(knight){
    for(const d of sides){
      const arc=t=>d*(2.997-t*2.259);
      piping(m,t=>at(arc(t),.632),22,.0052,brass,4);
      for(let i=0;i<7;i++){
        const a=arc(i/7);
        for(const j of [-1,1]){
          const tip=at(a-.203*d,.633+j*.092);
          const heel=at(a,.631);
          const outer=at(a-.113*d,.638+j*.081);
          const inner=at(a-.11*d,.632+j*.009);
          const centre=at(a-.108*d,.632+j*.046);
          centre[2]+=.007;
          m.tri(heel,outer,centre,gold);m.tri(outer,tip,centre,gleam);
          m.tri(heel,inner,centre,brass);m.tri(inner,tip,centre,gold);
        }
      }
    }
    for(const a of [0,Math.PI])bead(m,...at(a,.648),.014,gleam);
  }
}
// Keep the starter shields on the same grip as a shield equipped later.
// The rolled metal wraps around the wood, with visible returns on both sides.
export function starterShield(m,id,field,glint=gleam){
  const cross=id==='swordsman',sun=id==='paladin',knight=id==='knight';
  const w=cross?.235:knight||sun?.254:.242,h=cross?.264:knight||sun?.314:.277;
  const c=field||(cross?0x315478:knight?0x2e5caa:sun?pearl:0x344881);
  const trim=knight||sun||cross?gold:pearl;
  piece(m,null,finish.metal,()=>rigid(m,'buckler/'+[id,c,glint].join('/'),b=>{
    grip(b,{shadow:leather,edge:brass});
    b.group(0,0,0,0,()=>{
      b.lathe([[.111,0,0,leather],[.105,w*.48,h*.48,leather],
        [.087,w*.836,h*.836,brass],[.073,w*.91,h*.91,brass],
        [.071,w*.967,h*.967,brass],[.083,w,h,brass],[.096,w,h,gold],
        [.117,w*.986,h*.986,gold],[.129,w*.955,h*.955,gleam],
        [.138,w*.89,h*.89,gold],[.135,w*.847,h*.847,brass],
        [.146,w*.796,h*.796,c],[.171,w*.661,h*.661,c],
        [.189,w*.489,h*.489,c],[.202,w*.291,h*.291,c],[.208,0,0]],30,true);
    },1,Math.PI*.5);
    for(let i=0;i<12;i++){
      const a=i*tau/12,x=Math.sin(a),y=Math.cos(a);
      b.ellipsoid(x*w*.924,y*h*.924,.136,.013,.013,.012,brass,7,4);
      b.ellipsoid(x*w*.924,y*h*.924,.141,.01,.01,.009,gleam,7,4);
      if(i%3===0||!sun)continue;
      b.curve([[x*w*.375,y*h*.375,.199,.003,brass],
        [x*w*.559,y*h*.559,.185,.011,gold],[x*w*.741,y*h*.741,.159,.001,gleam]],6);
    }
    if((knight||sun||cross)&&!b.coarse)chasedRim(b,w,h,knight,cross);
    if(cross){
      for(const d of sides)b.curve([[0,0,.208,.023,glint],
        [0,d*.072,.203,.024,glint],[0,d*.143,.188,.019,gold]],9);
      b.curve([[-.092,.046,.198,.019,gold],[0,.046,.216,.023,glint],
        [.092,.046,.198,.019,gold]],9);
      bead(b,0,.046,.232,.02,gleam);
    }else{
      b.ellipsoid(0,0,.202,.127,.127,.022,brass,18,6);
      b.ellipsoid(0,0,.207,.116,.116,.026,c,18,6);
      badge(b,0,0,.228,.121,trim,sun?8:6);
      b.ellipsoid(0,0,.264,.028,.028,.014,knight?0x6cddff:gleam,10,6);
    }
  },m.coarse));
}
