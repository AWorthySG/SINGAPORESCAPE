import {neighbourhood,localCap} from './atelier/neighbourhood.js';
import {tailcoat,studioCap} from './atelier/tailcoats.js';
import {transitCoat,transitCap} from './atelier/transit.js';
import {serviceCoat,serviceCap} from './atelier/service.js';
import {trades,tradesCap} from './atelier/trades.js';
import {ceremony,vesture} from './atelier/festival.js';
import {fieldCap,fieldJacket} from './atelier/field.js';
import {battleDress,parade} from './atelier/armour.js';
import {brush,paintVersion} from './atelier/pigment.js';
import {fitHeadpiece,portraitFit} from './atelier/form.js';
import {hair} from './garland.js';
import {tassel} from './folds.js';
import {streetwear} from './streetwear.js';
import {crown} from './figure.js';
import {turnout,breathingSet} from './turnout.js';
import {settle} from './tresses.js';
import { bib,workCoat } from './workCoats.js';
import { journey } from './travelDress.js';
import { pelt, vestOpening } from './sashes.js';
import {fitJacket,onCollar} from './fitMascot.js';
import {printMotif} from './batik.js';
import {vestments} from './vestments.js';
import {silks,ties} from './silks.js';
import {sheet,piping,tint} from '../modelling.js';
import {regalia,follow} from './regalia.js';
import {utility} from './uniform.js';
import {lapels} from './livery.js';
import {wornPendant} from './jewels.js';
import {fishingPack} from './offhand.js';
import {drape} from './drape.js';
import {surface,finish,tailoring as trimPalette} from '../surfaces.js';
import {overcoat} from './colours.js';
import {jacketShape,hem} from './apparel.js';
import {headpiece} from './hats/gear.js';
import {battleHelmet} from './hats/battle.js';
import {trailingSilk} from './hats/trailing.js';
import {shiftGear} from './hats/shift.js';
import {hatFittings} from './hats/pinions.js';
import {classHeadwear} from '../../data/classRoster.js';
import { tailoring } from './tailoring.js';
import { backQuiver, fieldGear } from './fieldGear.js';
import { hatTrim } from './millinery.js';
import { mantle } from './mantles.js';
import { metal } from './finish.js';
import { bead, gold, gleam, ink, leather, pearl, rigid, sides, stroke } from './figure.js';
import { headwear } from './headwear.js';
import { outfits, wardrobes } from './wardrobe.js';
import { occasion,stockingCap } from './occasion.js';

function strap(m,side,c,quiver=false) {
  // A broad strap goes under the back-mounted case and turns around
  // the coat towards the front strap at each shoulder.
  const at=(t,k=0,r=0)=>{
    const a=(t-.5)*2.68;
    const lift=(quiver?.094:.046)-.016*Math.abs(a)-(quiver?.114:.062)*(a/1.34)**8;
    return follow(Math.PI+side*a,.553-.177*a+k*.048,lift+r);
  };
  surface(m,finish.leather,()=>{
    sheet(m,(t,v)=>at(t,2*v-1,.008*Math.sin(v*Math.PI)),32,5,
      (t,v)=>v===0||v===1?tint(c,.69):tint(c,1.104+.129*v),side<0);
    for(const d of sides) {
      piping(m,u=>at(u,d),27,.007,tint(c,.629),5);
      for(let j=0;j<14;j++)piping(m,t=>at((j+.183+t*.593)/14,.701*d,.007),2,.004,0xe6924a,4);
    }
  });
  const t=quiver?.23:.497;
  m.group(...at(t,0,.014),Math.PI+side*(t-.5)*2.68,()=>{
    m.block(0,0,0,.139,.116,.031,gold,.009);
    m.block(0,0,.019,.089,.067,.017,leather,.006);
    m.block(.029,0,.029,.049,.018,.012,gleam,.005);
  },1,0,-side*.414);
}
function pass(m,strap,colour) {
  // The lanyard rests on top of the lapels. A short brass clasp joins
  // both halves just above the tilted card and below the tie knot.
  for (const d of sides) m.curve([[.262*d,.76,.384,.013,strap],
    [.187*d,.667,.474,.013],[.116*d,.548,.522,.014],[.007*d,.464,.503,.013]],8);
  m.group(0,.4,.457,0,()=>{
    m.block(0,0,0,.176,.128,.023,ink,.011);
    m.block(0,0,.014,.157,.106,.016,pearl,.007);
    m.ellipsoid(-.038,.008,.033,.022,.031,.006,0xffdb9b,10,6);
    for(const d of sides)bead(m,-.038+d*.009,.012,.04,.0038,ink);
    m.ellipsoid(-.038,-.014,.038,.023,.012,.004,colour,9,4);
    for (const i of [-1,1])m.box(.034,.007+i*.014,.027,.053,.01,.007,ink);
    m.block(0,.06,.021,.033,.044,.014,gold,.006);
  },1,.311);
}
function jacket(m,id,palette) {
  const [dark,main,edge,,cut,detail]=palette;
  const long=cut==='robe'||cut==='mantle'&&id!=='ranger',waist=cut==='wrap'||cut==='sash';
  const seam=long?gold:edge;
  // Close short uniforms over the lower curve. Keep the cream at the
  // bottom visible under open wraps. Armour has a fitted lining below.
  const closed=detail==='hydra'||['jersey','batik','winter','field','zip','tunic','suit','reflector','apron'].includes(cut);
  const lower=detail==='lions'||detail==='hydra'||cut==='winter'||detail==='school';
  const hem=closed?[[.111,0,0,dark],[.12,.111,.103,dark],[.137,.164,.146,dark],
    [.169,.228,.201,lower?dark:main],[.208,.275,.253,lower?dark:main],[.27,.332,.292,lower?dark:main]]:
    long?[[.155,.263,.246,ink],[.159,.338,.319,dark],[.182,.387,.354,gold],
      [.201,.397,.359,dark],[.258,.392,.357,main]]:
    [[.229,.274,.265,ink],[.248,.306,.284,dark],[.27,.333,.301,main]];
  m.lathe([...hem,[.333,.385,.336,main],
    [.392,.41,.365,main],[.448,.426,.382,main],[.485,.435,.393,main],
    [.534,.451,.404,main],[.587,.464,.413,main],[.631,.471,.418,main],
    [.66,.473,.418,main],[.738,.471,.422,dark,0,.072],
    [.777,.477,.426,seam,0,.093],[.812,.465,.417,dark,0,.099],
    [.812,.371,.338,dark,0,.099]],32,true);
  if (['school','lions','shorts','batik','fir','hydra'].includes(detail))return occasion(m,palette);
  if (cut==='cuirass'||cut==='plates'||cut==='coat'||cut==='vest') {
    regalia(m,id,palette);
    if (detail==='bandolier')for(const d of sides)strap(m,d,leather);
  }
  if (waist||id==='ranger') silks(m,id,palette);
  else if (long) vestments(m,id,palette);
  if(id==='brawler') for(const d of sides)vestOpening(m,d,dark,edge);
  if (cut==='fur') {
    pelt(m);
    for (const d of sides) for (const y of [.37,.489]) m.rod(.096*d,y,.419,-.095*d,y+.112,.419,.019,gold);
  }
  if(cut==='apron')bib(m,id,dark);
  if(cut==='zip')streetwear(m,id,dark,main,edge);
  if (cut==='field') {
    utility(m,id,palette);
    if (detail==='lens'||detail==='bobber') strap(m,1,leather);
  }
  if (cut==='tunic'||cut==='suit') {
    lapels(m,id,palette);
    if (detail==='pass') pass(m,dark,main);
  }
  if (cut==='reflector') {
    turnout(m,id,dark,main,edge);
  }
  workCoat(m,id,palette);
  journey(m,id);
  if (detail==='quiver') strap(m,-1,leather,true);
}

// The knot and both tails sit to one side of the quiver and the backpack.
// Curve the hem away from the coat as the hero picks up speed.
function scarf(m,[cloth,resist,print],time,walk) {
  rigid(m,'batik/'+cloth+'/'+print,part=>{
    part.lathe([[.715,.451,.426,cloth,0,.096],[.73,.496,.477,resist,0,.099],
      [.747,.511,.49,cloth,0,.095],[.828,.498,.477,cloth,0,.041],
      [.849,.481,.453,resist,0,.028],[.86,.471,.447,cloth,0,.031],[.851,.422,.384,cloth,0,.031]],24,true);
    part.ellipsoid(-.368,.778,-.293,.124,.084,.098,cloth,10,6);
    for(const side of [-2,-1,0,1,2]) {
      const a=side*.368;
      part.group(.507*Math.sin(a),.733+Math.abs(side)*.015,.486*Math.cos(a),a,()=>{
        part.group(0,0,.006,0,()=>printMotif(part,print,cloth,resist,gold,true),side?.05:.065,-.12);
      });
    }
  });
  for(const d of sides) {
    const length=d===1?.465:.35;
    const edge=(t,side)=>{
      const wind=Math.sin(time*5.13-4*t+d)*(.019+.035*walk);
      return [-.341+.084*d*t+.059*side+wind*t,.766-length*t+walk*.177*t*t+.021*side*d*t,
        -.313-(.165+walk*.264)*t+.035*side*t-.036*Math.sin(t*4)];
    };
    const rows=[0,.33,.63,.77,.853,.908,1];
    for(let i=1;i<rows.length;i++){
      const a=rows[i-1],b=rows[i];
      m.quad(edge(a,-1),edge(a,1),edge(b,1),edge(b,-1),i===4||i===6?resist:cloth);
    }
  }
}

// The numbered trims follow OUTFITS in game/personal. The two training
// looks share a base but have different hems, footwear and embroidery.
export function costume(m,id,time,walk,kit,motion={}) {
  // Only simplify the garment. Even at the reduced effects setting the
  // player keeps the same expression, finger placement and silhouette.
  const clothLevel=m.coarse||motion.lightCloth?1:0;
  const look=kit?.costume||0;
  if(kit?.outfit&&wardrobes[kit.outfit])id=kit.outfit;
  const palette=outfits[look]||wardrobes[id];
  const [dark,cloth,edge,,cut,detail]=palette;
  const trailing=cut==='mantle'||cut==='robe'||cut==='cuirass'||detail==='jewel';
  const aux=kit?.guardPattern;
  const covered=!!(kit?.cape||trailing&&!['tank','delivery','quiver'].includes(detail));
  const pack=aux?.box||aux?.quiver;
  const hidePack=!!(covered||pack);
  const study=!look?paintVersion(id):'';
  rigid(m,'suit/'+id+'/'+look+'/'+hidePack+'/'+(!look&&kit?.mail?.id)+(kit?.mail?'':study),part=>{
    if(kit?.mail&&!look){
      jacketShape(part,kit.mail,false,()=>overcoat(part,kit.mail,id,palette));
      if(!hidePack)fieldGear(part,id,palette);
    }else{
      const plate=cut==='cuirass'||cut==='plates';
      surface(part,plate?finish.metal:finish.cloth,()=>jacket(part,id,palette),trimPalette);
      if(!look||look===2||look===4){
        if(!hidePack)fieldGear(part,id,palette);
        tailoring(part,id,palette,hidePack);
        if(!look){
          battleDress(part,id,palette,hidePack);
          fieldJacket(part,id,palette);
          vesture(part,id,palette);
          neighbourhood(part,id,palette,hidePack);
          tailcoat(part,id,palette,hidePack);
          transitCoat(part,id,palette,hidePack);
          serviceCoat(part,id,palette,hidePack);
          trades(part,id,palette,hidePack);
        }
      }
    }
    if(id==='firefighter'&&!look&&!hidePack)breathingSet(part);
    if(!kit?.mail||look)drape(part,0,cut==='cuirass'||cut==='plates'?'mail':'hero');
    fitJacket(part);
    if(study&&!kit?.mail)brush(part,id);
    // Separate the plate skirt from the articulated boots with a soft
    // padded lining. Stop at the lower rim so bright piping stays clear.
    if(!look&&!kit?.mail&&(cut==='cuirass'||cut==='plates'||detail==='quiver')){
      surface(part,finish.cloth,()=>part.lathe([
        [.114,0,0,ink],[.131,.142,.133,tint(dark,.5)],[.163,.195,.181,tint(dark,.87)],
        [.204,.231,.217,dark],[.232,.246,.23,tint(dark,.75)],[.255,.258,.244,tint(dark,.5)]
      ],clothLevel?12:20,true,true));
    }
  },clothLevel);
  // The hems, ribbons and cape move independently of the jacket. Keep
  // their animated surfaces in step with the selected palette.
  const draped=m.sleeve?.dyes||palette;
  if(!look&&!kit?.mail)onCollar(m,()=>ties(m,id,time,walk,motion,draped));
  if(!look&&kit?.greaves)rigid(m,'hem/'+kit.greaves.id,part=>{
    hem(part,kit.greaves);
    fitJacket(part);
  },clothLevel);
  // Job uniforms keep their own headgear even when a helmet is equipped.
  // A chosen costume still owns the whole look. Gear stats are independent.
  const headwearType=!look&&classHeadwear(id);
  const melee=headwearType==='plate', work=headwearType==='work';
  const worn=!look&&!work&&kit?.helmPattern;
  const dye=work?0:kit?.helm;
  const fitted=worn&&(!melee||worn.family==='plate'&&/helm(et)?$/.test(worn.base))?worn:null;
  const broad=portraitFit(m);
  const wreath=fitted&&id==='dancer'&&fitted.base.endsWith('_headdress');
  // Keep the top of a fitted helmet just clear of the crown. Decorations
  // that float above the hairline still sit on their original mount.
  const level=fitted?.family!=='plate'?1.302:
    /helm(?:et)?$/.test(fitted.base)?1.262:1.348;
  crown(m,(motion.look||0)-(motion.turn||0),motion.nod,motion.level,.024,()=>{
    const first=m.count;
    rigid(m,fitted?'hat/'+id+'/'+fitted.id+(wreath?'/hair':''):'cap/'+id+'/'+look+'/'+(dye||0)+(broad?'/portrait':'')+study,part=>{
      if(wreath)surface(part,finish.hair,()=>hair(part));
      if(fitted)return part.group(0,level,0,0,()=>headpiece(part,fitted,id));
      if(look===7)stockingCap(part,dark,cloth);
      else if(!melee||!battleHelmet(part,id)){
        headwear(part,id,palette);
        hatTrim(part,id,palette);
      }
      if(!look){
        if(work)shiftGear(part,id,palette);
        else hatFittings(part,id);
        surface(part,finish.metal,()=>parade(part,id,palette),trimPalette);
        surface(part,finish.cloth,()=>{
          fieldCap(part,id,palette);
          ceremony(part,id,palette);
          localCap(part,id,palette);
          studioCap(part,id,palette);
          transitCap(part,id,palette);
          serviceCap(part,id,palette);
          tradesCap(part,id,palette);
        },trimPalette);
      }
      if(broad)fitHeadpiece(part);
      if(study&&!dye)brush(part,id);
      metal(part,0,dye);
    },clothLevel);
    if(!look&&!fitted){
      if(id==='merchant')tassel(m,time,walk,motion);
      else trailingSilk(m,id,time,walk,motion,clothLevel);
    }
    if(wreath||!fitted&&(!look||look===1)&&(id==='dancer'||id==='tuition_teacher'||id==='florist'))
      settle(m,first,time,walk,motion,id!=='dancer');
  });
  onCollar(m,()=>{
    if (detail==='quiver'||aux?.quiver) backQuiver(m,id,{time,walk,...motion},aux?.quiver?aux:null,covered);
    if(aux?.box)fishingPack(m,aux,motion.stride||0,covered);
    if(!look&&kit?.pendant)wornPendant(m,kit.pendant,{time,walk,...motion});
    if (kit?.scarf) scarf(m,kit.scarf,time,walk);
    if(covered){
      const tones=kit?.cape||kit?.cloak?palette:draped;
      mantle(m,id,{time,walk,...motion},tones[0],kit?.cape||tones[1],cut==='mantle'?gold:tones[2],kit?.cloak);
    }
  });
}
