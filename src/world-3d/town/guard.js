import {badge,bead,brass,gold,gleam,ink,leather,pearl,rigid,sides,silver,steel,tau} from '../../preview-3d/models/figure.js';
import {finish,surface} from '../../preview-3d/surfaces.js';
import {piping} from '../../preview-3d/modelling.js';
import {track} from '../../preview-3d/models/leverage.js';
import {ease} from '../../preview-3d/models/joints.js';
import {shade} from '../creatures/shapes.js';
import {badgePin} from './headpieces.js';

export function shield(m,s) {
  const v=[[0,.265],[.162,.213],[.241,.172],[.231,.015],[.204,-.088],[.153,-.155],[0,-.263],
    [-.153,-.155],[-.204,-.088],[-.231,.015],[-.241,.172],[-.162,.213]];
  const pts=(size,z)=>v.map(([x,y])=>[x*size,y*size,z-.052*x*x*16]);
  const plate=shade(s.cloth,.942);
  // A dished back and raised rolled rim are visible as the shield turns.
  const back=pts(.981,.115);
  const rows=[back,pts(1,.142),pts(.974,.169),pts(.84,.168),pts(.797,.162),pts(.253,.207)];
  const colours=[ink,brass,gold,ink,plate];
  const watch=s.id.startsWith('watch_');
  for(let j=0;j<v.length;j++){
    const k=(j+1)%v.length;
    m.tri([0,0,.127],back[j],back[k],0x472922);
    for(let h=0;h<rows.length-1;h++){
      const a=rows[h],b=rows[h+1];
      m.quad(a[k],a[j],b[j],b[k],colours[h]);
    }
    m.tri(rows[5][k],rows[5][j],[0,0,.214],plate);
    if(j%2===0)bead(m,...rows[3][j],.014,gleam);
    if(!m.coarse){
      for(const h of [2,4])m.rod(...rows[h][j],...rows[h][k],.006,h===2?gleam:brass,6);
      m.rod(...back[j],...back[k],.01,leather,6);
    }
  }
  if(!m.coarse)surface(m,finish.leather,()=>{
    for(const d of sides)m.curve([[.125*d,.139,.105,.023,leather],[.151*d,.056,.064,.022],
      [.17*d,-.012,.072,.019],[.116*d,-.084,.097,.016]],7);
  });
  for(const d of sides)m.rod(0,.102*d,.119,0,.097*d,0,.022,brass,7);
  m.rod(0,-.114,0,0,.114,0,.034,leather,7);
  if(watch)m.group(0,.019,.205,0,()=>badgePin(m,s,.163));
  else badge(m,0,.012,.21,.12,gold,7);
}
function steelEdge(m,kind) {
  const dagger=kind==='knife',rapier=kind==='foil',bend=kind==='blade'?.154:0;
  const reach=dagger?.396:rapier?.804:.694;
  const width=dagger?.069:rapier?.024:.061;
  const ring=(v,k,d)=>{
    const t=v/10;
    const w=Math.min(1,(1-t)*(bend?3.18:4.5));
    return [bend*t*t+k*width*w*(1-.316*t*t),.124+t*reach,d*.024*w*(1-Math.abs(k))];
  };
  if(bend&&!m.coarse){
    for(const d of sides){
      const fuller=(t,r=0)=>{
        const [x,y,z]=ring(.53+7.96*t,-.31,d);
        return [x+r,y,z];
      };
      piping(m,t=>fuller(t),18,t=>.0051-.002*t,shade(steel,.715),5);
      piping(m,t=>fuller(t,.008),18,.0027,silver,4);
    }
  }
  for(const d of sides)for(let j=0;j<10;j++)for(const k of sides){
    const a=ring(j,k,d),b=ring(j+1,k,d),p=ring(j,0,d),q=ring(j+1,0,d);
    const c=d===k?silver:steel;
    if(k*d===1)m.quad(p,a,b,q,c);
    else m.quad(q,b,a,p,c);
    if(d===1&&!m.coarse)m.rod(...a,...b,.005,k===-1?pearl:steel,4);
  }
}
export function guardWeapon(m,kind) {
  const spear=kind==='spear',pike=kind==='hook';
  if(!spear&&!pike) {
    m.frustum(0,0,0,.034,.035,.257,leather,9);
    for(let j=0;j<6;j++)m.frustum(0,-.08+j*.032,0,.037,.037,.009,brass,9);
    surface(m,finish.metal,()=>{
      m.curve([[-.132,.095,0,.012,gold],[-.102,.116,0,.024],
        [0,.124,0,.033],[.102,.116,0,.024],[.133,.155,0,.011]],7);
      if(kind==='foil'){
        m.lathe([[.062,.116,.096,brass],[.082,.106,.087,gold],[.112,.081,.068,brass],
          [.137,.047,.041,gleam],[.15,.017,.015,steel]],15,true);
        m.curve([[0,-.12,0,.016,gold],[.115,-.061,.013,.018],[.131,.035,0,.014],[.091,.102,0,.011]],7);
      }
      bead(m,0,-.122,0,.047,brass);
      bead(m,0,-.127,.034,.026,gleam);
      steelEdge(m,kind);
    });
    return;
  }
  surface(m,finish.wood,()=>{
    m.lathe([[-.535,.019,.019,ink],[-.519,.041,.041,brass],[-.488,.04,.04,gold],
      [-.483,.031,.031,0x6e3123],[.528,.028,.028,0x9f5532],[.574,.036,.036,brass],
      [.701,.039,.039,0x5b352e]],10,true);
  });
  if(!m.coarse)surface(m,finish.leather,()=>{
    const grip=(t,o=0)=>[.031*Math.sin(9*tau*t),-.136+.272*t+o,.031*Math.cos(9*tau*t)];
    piping(m,t=>grip(t),88,.007,0x512920,5);
    piping(m,t=>grip(t,.01),88,.004,0xbd7335,4);
  });
  for(const y of [-.132,.128,.508,.653])m.frustum(0,y,0,.038,.038,.021,gold,8);
  surface(m,finish.metal,()=>{
    if(spear) {
      m.frustum(0,.717,0,.043,.059,.166,steel,9);
      m.frustum(0,.776,0,.069,.071,.026,gleam,9);
      for(const d of sides)for(const sign of sides){
        const l=[0,.78,.028*d],a=[.109*sign,.878,0],b=[0,.887,.063*d],top=[0,1.182,0];
        const col=d===sign?silver:steel;
        if(d===sign){m.tri(l,a,b,col);m.tri(b,a,top,col);}
        else{m.tri(l,b,a,col);m.tri(b,top,a,col);}
      }
      m.rod(0,.883,.061,0,1.174,0,.009,pearl,4);
    }else{
      m.lathe([[.591,.047,.047,ink],[.624,.059,.059,silver],
        [.661,.063,.063,steel],[.684,.065,.065,ink],[.801,.063,.063,0x3e495b],
        [.824,.076,.076,silver],[.841,.069,.069,steel],[.924,.029,.029,ink],[.968,0,0]],9,true);
      m.curve([[.038,.819,0,.035,steel],[.107,.776,0,.03],[.127,.711,0,.023],[.119,.653,0,.004]],7);
    }
  });
}

export function rope(m) {
  surface(m,finish.cane,()=>{
    if(m.coarse){
      const coil=[];
      for(let j=0;j<=13;j++)coil.push([.15*Math.sin(j*tau/13),
        .176*Math.cos(j*tau/13)-.146,0,.037,0xcd8541]);
      m.sweep(coil,6);
      m.rod(0,.026,-.057,0,.026,.056,.023,leather,5);
      return;
    }
    for(let j=0;j<3;j++){
      const ring=[];
      for(let i=0;i<=19;i++)ring.push([(.144+.004*j)*Math.sin(tau*i/19),.176*Math.cos(tau*i/19)-.146,
        .041*j-.051,.021,j===1?0xf2ba5b:0xc47b38]);
      m.sweep(ring,7);
    }
    for(let i=-1;i<2;i++)m.rod(.012*i,.031,-.072,.012*i,.031,.059,.017,leather,5);
    m.curve([[0,0,.04,.016,brass],[-.084,-.13,.059,.017],[-.107,-.334,.043,.017],[-.143,-.402,.097,.012]],6);
  });
}

const idle={
  spear:[-.48,.612,.246,-.028,.164,.071],
  hook:[-.476,.583,.268,.017,.209,.154],
  blade:[-.529,.614,.299,-.221,.599,.313],
  foil:[-.498,.616,.374,.256,1.058,.011],
  knife:[-.488,.601,.337,-.11,.532,.208],
  fists:[-.456,.642,.286,0,0,0]
};
// Wrist position, yaw, pitch and roll. Anticipation, passing contact,
// follow-through and recovery all share the same clock as the target.
const forms={
  spear:[[.18,[-.531,.602,.126,-.006,.657,.099]],[.337,[-.489,.589,-.06,.156,1.473,.017]],
    [.542,[-.289,.69,.618,.059,1.391,.023]],[.598,[-.263,.687,.67,.051,1.393,.047]],
    [.779,[-.48,.566,.244,.198,1.339,.051]]],
  hook:[[.168,[-.547,.675,.183,-.596,.337,.449]],[.319,[-.562,1.022,.084,-1.066,.201,.538]],
    [.445,[-.518,.957,.413,-.378,.886,.173]],[.541,[-.302,.713,.568,.066,1.491,-.067]],
    [.678,[-.181,.486,.528,.43,1.943,-.216]],[.827,[-.429,.611,.413,.211,1.445,.21]]],
  blade:[[.165,[-.607,.627,.244,-1.032,.508,.237]],[.319,[-.627,.891,.091,-1.272,.83,.392]],
    [.451,[-.526,.799,.535,-.511,1.241,.183]],[.54,[-.248,.672,.692,-.168,1.363,.012]],
    [.672,[.131,.539,.553,.941,1.592,-.18]],[.802,[-.213,.476,.546,.914,1.493,-.014]]],
  foil:[[.221,[-.524,.666,.221,.351,1.073,.166]],[.403,[-.47,.651,.255,.412,1.476,.091]],
    [.55,[-.264,.691,.686,.105,1.406,.023]],[.614,[-.234,.686,.714,.113,1.418,.019]],
    [.795,[-.413,.539,.402,.148,1.354,.146]]],
  knife:[[.194,[-.533,.485,.236,-.517,1.135,.173]],[.352,[-.533,.414,.132,-.116,1.173,.126]],
    [.555,[-.23,.589,.604,.311,1.101,.139]],[.656,[-.111,.699,.568,.634,.937,.13]],
    [.778,[-.38,.698,.369,.973,.905,.118]]],
  fists:[[.235,[-.529,.604,.194,0,0,0]],[.359,[-.496,.544,.194,0,0,0]],
    [.551,[-.147,.706,.671,0,0,0]],[.613,[-.149,.715,.692,0,0,0]],
    [.736,[-.335,.656,.459,0,0,0]]]
};
for(const k of Object.keys(forms)){
  forms[k].unshift([0,idle[k]]);forms[k].push([1,idle[k]]);
}
function weapon(s) {
  return s.id==='mercenary_duellist'?'foil':s.trade==='sword'?'knife':s.trade;
}

export function stance(p,s) {
  const kind=weapon(s);
  const u=p.swing||0;
  const charge=p.windup&&!u?.71:0;
  const pull=charge+ease(u,.004,.285)-ease(u,.302,.503);
  const hit=ease(u,.273,.532)-ease(u,.606,.932);
  const step=ease(u,.242,.505)-ease(u,.701,.972);
  const follow=ease(u,.476,.672)-ease(u,.735,.985);
  const reach=kind==='foil'||kind==='spear',side=kind==='hook'||kind==='blade';
  const hip=.026*pull+.068*hit-.015*follow;
  const twist=-(side?.36:.231)*pull+(side?.312:.18)*hit+(side?.153:.028)*follow;
  const foot=(reach?.209:.137)*step;
  return {kind,u,pull,hit,follow,hip,twist,foot,charge,lift:(ease(u,.243,.346)-ease(u,.351,.491)
    +ease(u,.732,.816)-ease(u,.832,.958))*.064};
}

// Work in hilt space. The palm follows the angle of the weapon and the
// thumb crosses the index finger, even through an overhead hook strike.
function hold(m,d,s){
  surface(m,finish.skin,()=>{
    const c=s.skin,warm=shade(c,.812),light=shade(c,1.067),n=m.coarse?7:12;
    m.ellipsoid(.039*d,-.002,-.031,.062,.083,.061,warm,n,m.coarse?4:7);
    m.ellipsoid(.009*d,.023,-.048,.078,.064,.046,c,n,m.coarse?4:7);
    if(m.coarse===2){
      m.ellipsoid(0,0,.027,.088,.092,.057,c,8,5);
      return;
    }
    const pt=(x,y,z,r,col)=>[x*d,y,z,r,col];
    for(let j=0;j<4;j++){
      const y=.057-.04*j,r=.0255-.0008*j,h=.078-.004*Math.abs(j-1);
      m.sweep([pt(h*.93,y,-.047,r,warm),pt(h,y+.003,.003,r*1.19,c),
        pt(.054,y+.002,.049,r,light),pt(.022,y+.002,.066,r,light),
        pt(-.013,y,.064,r,c),pt(-.041,y-.006,.04,r*.883,c),
        pt(-.047,y-.008,.022,r*.41,warm)],m.coarse?5:8,true);
    }
    m.sweep([pt(.012,.042,-.054,.026,warm),pt(-.039,.04,-.052,.041,c),
      pt(-.067,.032,-.02,.038,c),pt(-.077,.021,.018,.034,light),
      pt(-.069,.009,.056,.031,light),pt(-.046,-.002,.071,.024,c),
      pt(-.037,-.007,.075,.009,warm)],m.coarse?6:10,true);
    if(!m.coarse)m.group(-.062*d,.005,.08,-.702*d,()=>{
      m.ellipsoid(0,0,0,.016,.018,.006,shade(light,1.127),9,5);
    });
  });
}
export function defend(m,s,arm,p,pose) {
  const {kind,u,pull,hit,follow,charge}=pose;
  const {step,t}=p;
  const [x,y,z,yaw,pitch,roll]=track(charge?.263:u,forms[kind]);
  const grip=[x,y+.047*step+.012*Math.sin(t*2.9),z];
  const wrap=!!s.skin&&kind!=='fists';
  arm(-1,grip,false,wrap);
  if(kind!=='fists')m.group(...grip,yaw,()=>{
    if(wrap)rigid(m,'sentry/grip/'+s.skin,b=>hold(b,-1,s),m.coarse);
    rigid(m,'sentry/weapon/'+kind,b=>guardWeapon(b,kind),m.coarse);
  },1,pitch-.057*step,roll);
  const brace=.642+.077*pull+.019*Math.cos(t*3.01);
  if(kind==='spear'&&s.id!=='mercenary_spear_guard'){
    const left=[.436-.247*pull+.052*hit,brace,.358+.167*pull-.14*hit];
    arm(1,left,false,wrap);
    m.group(...left,.48-.383*pull+.454*hit,()=>rigid(m,'sentry/shield/'+s.id,b=>{
      if(wrap)hold(b,1,s);
      surface(b,finish.metal,()=>shield(b,s));
    },m.coarse),
      1,.067-.142*pull,.043*step-.113*hit);
  }else if(kind==='hook'){
    const left=[.474+.057*hit,.617+.11*pull+.083*follow-.053*step,.287-.101*hit];
    arm(1,left,false,wrap);
    m.group(...left,.398,()=>{
      if(wrap)m.group(0,.02,0,0,()=>rigid(m,'sentry/coilHand/'+s.skin,g=>hold(g,1,s),m.coarse),
        1,.078,-1.312);
      rigid(m,'sentry/coil',rope,m.coarse);
    },1,.097*step-.17*hit,.122*step);
  }else if(kind==='fists'){
    arm(1,[.366-.078*hit,brace+.09*hit,.319+.156*hit]);
  }else{
    arm(1,[.446+.094*hit,brace-.094+.137*pull,.19-.261*hit+.143*pull]);
  }
}
